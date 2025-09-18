/**
 * Build-time fetcher to pull external projects and mount them locally under /public/embedded/<projectId>/.
 *
 * It reads /public/escape.json, inspects steps[].project.link:
 * - If link starts with http(s), it is external (no local build).
 * - If link looks like "@owner/repo" or "github:owner/repo[#branch]", it will clone, install, and build.
 *   - If a Vite project, it attempts to set base to /embedded/<projectId>/ for correct asset paths.
 *   - Otherwise it runs the project's "build" script and copies its dist/build folder.
 *
 * Produces /public/embedded/manifest.json mapping project.id -> local URL for embedding.
 */

import { readFile, writeFile, stat } from "node:fs/promises";
import path from "node:path";
import fs from "fs-extra";
import { execa } from "execa";

const root = process.cwd();
const publicDir = path.join(root, "public");
const configPath = path.join(publicDir, "escape.json");
const embeddedDir = path.join(publicDir, "embedded");
const cacheDir = path.join(root, ".cache");

async function exists(p) {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}

function parseLink(link) {
  // Returns {type: 'external'|'github', owner, repo, branch}
  if (!link || typeof link !== "string") return { type: "unknown" };
  if (/^https?:\/\//i.test(link)) return { type: "external", url: link };

  const at = link.match(/^@([^/]+)\/([^#]+)(?:#(.+))?$/);
  if (at) {
    return {
      type: "github",
      owner: at[1],
      repo: at[2],
      branch: at[3] || "dev",
    };
  }
  const gh = link.match(/^github:([^/]+)\/([^#]+)(?:#(.+))?$/i);
  if (gh) {
    return {
      type: "github",
      owner: gh[1],
      repo: gh[2],
      branch: gh[3] || "gh-pages",
    };
  }
  return { type: "unknown" };
}

async function readJSON(p) {
  return JSON.parse(await readFile(p, "utf8"));
}

async function writeJSON(p, data) {
  await fs.ensureDir(path.dirname(p));
  await writeFile(p, JSON.stringify(data, null, 2), "utf8");
}

async function cloneOrUpdate(repoUrl, branch, dest) {
  if (await exists(dest)) {
    // Update
    await execa("git", ["-C", dest, "fetch", "origin", branch], {
      stdio: "inherit",
    });
    await execa("git", ["-C", dest, "checkout", branch], { stdio: "inherit" });
    await execa("git", ["-C", dest, "pull", "origin", branch], {
      stdio: "inherit",
    });
    return;
  }
  await fs.ensureDir(path.dirname(dest));
  await execa(
    "git",
    ["clone", "--depth", "1", "--branch", branch, repoUrl, dest],
    {
      stdio: "inherit",
    },
  );
}

async function detectBuildOutputDir(projectDir) {
  // Common defaults: dist, build
  const candidates = ["dist", "build"];
  for (const c of candidates) {
    if (await exists(path.join(projectDir, c))) return c;
  }
  // Try to guess by reading package.json
  try {
    const pkg = await readJSON(path.join(projectDir, "package.json"));
    if (
      pkg?.buildOptions?.outDir &&
      (await exists(path.join(projectDir, pkg.buildOptions.outDir)))
    ) {
      return pkg.buildOptions.outDir;
    }
  } catch {
    // ignore
  }
  return null;
}

async function runBuild(projectDir, projectId) {
  const pkgPath = path.join(projectDir, "package.json");
  let pkg = null;
  if (await exists(pkgPath)) {
    pkg = await readJSON(pkgPath);
  }

  const has = (scriptName) => Boolean(pkg?.scripts?.[scriptName]);

  // Install dependencies if package.json exists
  if (pkg) {
    // Prefer npm ci for reproducibility
    await execa("npm", ["ci"], { cwd: projectDir, stdio: "inherit" }).catch(
      async () => {
        // Fallback to npm install
        await execa("npm", ["install"], { cwd: projectDir, stdio: "inherit" });
      },
    );
  }

  const viteInUse =
    !!pkg?.devDependencies?.vite ||
    !!pkg?.dependencies?.vite ||
    has("vite") ||
    (has("build") && /vite/.test(String(pkg.scripts.build)));

  if (viteInUse) {
    // Try to enforce base to serve from /embedded/<projectId>/
    const base = `/embedded/${encodeURIComponent(projectId)}/`;
    try {
      await execa("npx", ["vite", "build", "--base", base], {
        cwd: projectDir,
        stdio: "inherit",
        env: { ...process.env },
      });
    } catch (e) {
      // fallback to npm run build
      if (has("build")) {
        await execa("npm", ["run", "build"], {
          cwd: projectDir,
          stdio: "inherit",
        });
      } else {
        throw e;
      }
    }
  } else if (has("build")) {
    await execa("npm", ["run", "build"], { cwd: projectDir, stdio: "inherit" });
  } else {
    // No build, assume static files already present, do nothing
  }

  // Detect output
  const out = (await detectBuildOutputDir(projectDir)) || "dist";
  return path.join(projectDir, out);
}

async function main() {
  if (!(await exists(configPath))) {
    console.log(
      "No public/escape.json found. Skipping external project builds.",
    );
    return;
  }

  const cfg = await readJSON(configPath);
  const steps = Array.isArray(cfg.steps) ? cfg.steps : [];
  if (steps.length === 0) {
    console.log("No steps defined in escape.json. Nothing to build.");
    return;
  }

  const manifest = {};
  await fs.ensureDir(embeddedDir);
  await fs.ensureDir(cacheDir);

  for (const step of steps) {
    const proj = step.project || {};
    const id = proj.id || step.id;
    if (!id) continue;

    const link = proj.link || proj.url;
    const parsed = parseLink(link);

    if (parsed.type === "external") {
      // External URL will be used directly at runtime; do not build
      console.log(`Skipping build for ${id} (external): ${parsed.url}`);
      continue;
    }

    if (parsed.type === "github") {
      const { owner, repo, branch } = parsed;
      const repoUrl = `https://github.com/${owner}/${repo}.git`;
      const dest = path.join(cacheDir, `${owner}__${repo}`);
      console.log(`Fetching ${repoUrl}#${branch} -> ${dest}`);
      await cloneOrUpdate(repoUrl, branch, dest);

      console.log(`Building ${owner}/${repo} (${id})...`);
      const outDir = await runBuild(dest, id);

      const targetDir = path.join(embeddedDir, id);
      await fs.emptyDir(targetDir);
      await fs.copy(outDir, targetDir, { recursive: true });

      manifest[id] = `/embedded/${encodeURIComponent(id)}/index.html`;
      console.log(`Embedded ${id} at ${manifest[id]}`);
      continue;
    }

    // If no link provided, check if files already exist under /public/embedded/<id>
    const localIndex = path.join(embeddedDir, id, "index.html");
    if (await exists(localIndex)) {
      manifest[id] = `/embedded/${encodeURIComponent(id)}/index.html`;
      console.log(`Using existing embedded content for ${id}: ${manifest[id]}`);
    } else {
      console.warn(
        `No link/build configured for ${id}, and no local embed found.`,
      );
    }
  }

  await writeJSON(path.join(embeddedDir, "manifest.json"), manifest);
  console.log(
    "Wrote embedded manifest:",
    path.join(embeddedDir, "manifest.json"),
  );
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
