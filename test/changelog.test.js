import { describe, it, expect, beforeAll, vi } from "vitest";
import { readFileSync } from "node:fs";

// The version line and the "What's new" panel, on the real start screen (index.html) with the real main.js.
// The expected values are read from package.json and CHANGELOG.md, so the test does not change at a release.
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

const packageVersion = JSON.parse(read("../package.json")).version;
const changelog = read("../CHANGELOG.md");
const topVersion = changelog.match(/^## (\d+\.\d+\.\d+) - /m)[1];

describe("version line and What's new panel", () => {
  beforeAll(async () => {
    const page = new DOMParser().parseFromString(read("../index.html"), "text/html");
    document.body.innerHTML = page.body.innerHTML;

    // The example escape is what the Pages deploy uses when the repo has no escape.json.
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url) => {
        const body = String(url).includes("manifest")
          ? {}
          : JSON.parse(read("../escape.example.json"));
        return { ok: true, json: async () => body };
      }),
    );

    await import("../src/main.js");
    await vi.waitFor(() =>
      expect(document.getElementById("start-btn").onclick).not.toBeNull(),
    );
  });

  it("shows the version of package.json on the line", () => {
    const line = document.querySelector("hub-changelog");
    expect(line.getAttribute("version")).toBe(packageVersion);
    expect(line.querySelector(".hub-changelog-text").textContent).toBe(
      `Version ${packageVersion} · What's new`,
    );
  });

  it("opens the panel with the top entry of CHANGELOG.md", async () => {
    document.querySelector("hub-changelog .hub-changelog-line").click();

    await vi.waitFor(() =>
      expect(document.querySelector(".hub-changelog-heading")).not.toBeNull(),
    );
    const first = document.querySelector(".hub-changelog-heading");
    expect(first.textContent.startsWith(`Version ${topVersion} `)).toBe(true);
    expect(document.querySelector(".hub-changelog-panel")).not.toBeNull();
  });

  it("closes on Escape and gives the focus back to the line", () => {
    window.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );

    expect(document.querySelector(".hub-changelog-backdrop")).toBeNull();
    expect(document.activeElement).toBe(
      document.querySelector("hub-changelog .hub-changelog-line"),
    );
  });
});
