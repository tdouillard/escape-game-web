import { version } from "../package.json";
import { HubChangelog } from "../vendor/hub-kit/elements/changelog.js";

if (!customElements.get("hub-changelog"))
  customElements.define("hub-changelog", HubChangelog);

// The version line and its "What's new" panel. The changelog is loaded only when the panel opens.
const changelogLine = document.querySelector("hub-changelog");
changelogLine.setAttribute("version", version);
changelogLine.load = () =>
  import("../CHANGELOG.md?raw").then((module) => module.default);

const state = {
  config: null,
  manifest: null, // maps project.id -> local embed url if built
  stepsByCode: new Map(), // code -> step
  completedCodes: new Set(),
  currentStep: null,
};

const $ = (id) => document.getElementById(id);

function setHidden(el, hidden) {
  if (!el) return;
  if (hidden) el.classList.add("hidden");
  else el.classList.remove("hidden");
}

async function loadConfig() {
  // Load the core config
  const res = await fetch("escape.json");
  if (!res.ok) throw new Error("Failed to load escape.json");
  const config = await res.json();
  state.config = normalizeConfig(config);

  // Load the manifest created during prebuild that maps locally embedded projects
  let manifest = {};
  try {
    const m = await fetch("embedded/manifest.json", { cache: "no-store" });
    if (m.ok) manifest = await m.json();
  } catch {
    // ignore
  }
  state.manifest = manifest;

  // Index steps by code (case-insensitive)
  state.stepsByCode.clear();
  for (const step of state.config.steps) {
    state.stepsByCode.set(step.id.toLowerCase(), step);
  }
}

function normalizeConfig(cfg) {
  const normalized = { ...cfg };
  normalized.title = cfg.title || "Escape Game";
  normalized.intro = cfg.intro || {};
  normalized.intro.title = normalized.intro.title ?? cfg.title ?? "Escape Game";
  normalized.intro.description =
    normalized.intro.description ??
    "Welcome to the Escape Game! Watch the intro and enter your first code to begin.";
  normalized.steps = Array.isArray(cfg.steps) ? cfg.steps : [];
  for (const step of normalized.steps) {
    step.title = step.title || step.project?.id || step.id || "Step";
    step.project = step.project || {};
    step.project.id = step.project.id || step.id;
    step.Solution = step.Solution || step.solution || {};
    if (step.solution && !step.Solution.message)
      step.Solution.message = step.solution.message;
    if (step.solution && !step.Solution.media)
      step.Solution.media = step.solution.media;
  }
  return normalized;
}

function initUI() {
  $("app-title").textContent = state.config.title;

  $("intro-title").textContent = state.config.intro.title || state.config.title;
  $("intro-description").textContent = state.config.intro.description || "";
  const videoContainer = $("intro-video-container");
  videoContainer.innerHTML = "";
  if (state.config.intro.video) {
    // Support mp4 or external embed links
    if (/\.mp4($|\?)/i.test(state.config.intro.video)) {
      const video = document.createElement("video");
      video.src = state.config.intro.video;
      video.controls = true;
      videoContainer.appendChild(video);
    } else {
      const iframe = document.createElement("iframe");
      iframe.src = state.config.intro.video;
      iframe.allow =
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      iframe.allowFullscreen = true;
      videoContainer.appendChild(iframe);
    }
  } else {
    const p = document.createElement("p");
    p.className = "muted";
    p.textContent = "No intro video configured.";
    videoContainer.appendChild(p);
  }

  $("start-btn").onclick = () => {
    setHidden($("intro-section"), true);
    setHidden($("input-section"), false);
    $("code-input").focus();
    renderProgress();
  };

  $("code-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const code = $("code-input").value.trim();
    submitCode(code);
  });

  $("back-to-input").onclick = () => {
    // Tear down iframe to stop any running game
    const container = $("embed-container");
    container.innerHTML = "";
    state.currentStep = null;

    setHidden($("step-section"), true);
    setHidden($("solution-section"), true);
    setHidden($("input-section"), false);
    $("code-input").focus();
    renderProgress();
  };

  $("continue-btn").onclick = () => {
    setHidden($("solution-section"), true);
    setHidden($("input-section"), false);
    $("code-input").value = "";
    $("code-input").focus();
    renderProgress();
  };
}

function renderProgress() {
  const total = state.config.steps.length;
  const done = state.completedCodes.size;
  $("progress").textContent =
    total > 0 ? `Progress: ${done} / ${total} steps completed` : "";
}

function showError(msg) {
  const el = $("code-error");
  el.textContent = msg;
  setHidden(el, false);
  setTimeout(() => setHidden(el, true), 3500);
}

function resolveEmbedUrl(step) {
  // If built locally (via prebuild script), we have an entry in manifest
  const local = state.manifest?.[step.project.id];
  if (local) return local;

  // If config provides a direct URL, use it
  if (step.project.url && /^https?:\/\//i.test(step.project.url))
    return step.project.url;
  if (step.project.link && /^https?:\/\//i.test(step.project.link))
    return step.project.link;

  // Fallback: assume it is served from GitHub Pages: https://<owner>.github.io/<repo>/
  // If link is like "@owner/repo" or "github:owner/repo"
  if (typeof step.project.link === "string") {
    const m =
      step.project.link.match(/^@([^/]+)\/([^#]+)(?:#(.+))?/) ||
      step.project.link.match(/^github:([^/]+)\/([^#]+)(?:#(.))?/);
    if (m) {
      const owner = m[1];
      const repo = m[2];
      return `https://${owner}.github.io/${repo}/`;
    }
  }

  // Last resort: local embedded path (if you copied files manually)
  return `/embedded/${encodeURIComponent(step.project.id)}/index.html`;
}

function mountStep(step) {
  state.currentStep = step;

  $("step-title").textContent = step.title || step.project?.id || step.id;
  $("step-description").textContent = step.description || "";

  const src = resolveEmbedUrl(step);

  const container = $("embed-container");
  container.innerHTML = "";

  const iframe = document.createElement("iframe");
  iframe.src = src;
  iframe.name = `embed-${step.project.id}`;
  iframe.loading = "eager";
  container.appendChild(iframe);

  // Note for the user that config will be sent to the iframe
  setHidden(
    $("config-note"),
    !step.project?.config || Object.keys(step.project.config).length === 0,
  );

  // Send configuration to embedded project after it loads
  iframe.addEventListener("load", () => {
    try {
      iframe.contentWindow?.postMessage(
        {
          type: "escape:config",
          projectId: step.project.id,
          code: step.id,
          config: step.project.config || {},
        },
        "*",
      );
    } catch {
      // Cross-origin postMessage is fine; ignore errors
    }
  });

  // Listen for completion message from embedded project
  const onMessage = (ev) => {
    const data = ev?.data;
    if (!data || typeof data !== "object") return;
    if (data.type === "escape:completed") {
      // Validate target
      const completedFor =
        data.code ||
        data.projectId ||
        data.id ||
        data.key ||
        data.stepId ||
        step.id;

      if (
        String(completedFor).toLowerCase() === String(step.id).toLowerCase() ||
        String(completedFor).toLowerCase() ===
          String(step.project.id).toLowerCase()
      ) {
        window.removeEventListener("message", onMessage);
        // Mark as completed and show the solution
        state.completedCodes.add(step.id.toLowerCase());
        showSolution(step);
      }
    }
  };
  window.addEventListener("message", onMessage);

  setHidden($("input-section"), true);
  setHidden($("solution-section"), true);
  setHidden($("step-section"), false);
}

function showSolution(step) {
  renderProgress();
  // Tear down iframe to stop game
  const container = $("embed-container");
  container.innerHTML = "";

  // Render solution
  const msg =
    step.Solution?.message || "Well done! Enter the next code to continue.";
  $("solution-message").textContent = msg;

  const mediaContainer = $("solution-media-container");
  mediaContainer.innerHTML = "";
  if (step.Solution?.media) {
    const img = document.createElement("img");
    img.src = step.Solution.media;
    img.alt = "Clue";
    mediaContainer.appendChild(img);
  }

  setHidden($("step-section"), true);
  setHidden($("solution-section"), false);
}

function submitCode(raw) {
  const code = String(raw || "").trim();
  if (!code) return;
  const step = state.stepsByCode.get(code.toLowerCase());
  if (!step) {
    showError("Unknown code. Check your clue and try again.");
    return;
  }
  mountStep(step);
}

(async function bootstrap() {
  try {
    await loadConfig();
    initUI();
  } catch (e) {
    console.error(e);
    alert("Failed to initialize Escape Game. Check console for details.");
  }
})();
