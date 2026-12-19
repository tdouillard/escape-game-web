# 🧩 Escape Game Web Hub

[![Hub](https://img.shields.io/badge/listed%20on-Hub-5b6cff)](https://hub.tdouillard.fr/)

A configurable hub that chains multiple mini‑game / puzzle projects (quiz, tetris, crossword, etc.) into a progressive escape sequence. Each module is unlocked by entering a code revealed when the previous module is completed. The hub fetches external repositories, builds them locally, and embeds their static output seamlessly—no iframes required at runtime.

## ✨ Core Features

- 🔗 **Multi‑Module Progression**: Code → Play → Clue → Next Code
- 📦 **Repo Embedding Pipeline**: Clones & builds external projects (Vite or static) into `public/projects/<id>`
- � **Local Shadow Embedding**: Injects built HTML/asset bundle into a Shadow DOM container (no cross‑origin iframe issues)
- 💬 **Messaging Contract**: External project signals completion via `postMessage`
- � **Config Driven**: Add / reorder steps by editing a single JSON file
- � **Responsive UI**: Layout adapts to desktop & mobile
- 🧪 **Testing**: Vitest structure + layout integrity test
- 🔍 **Graceful Fallback**: Falls back to hosted URL if local build missing
- ⚡ **Vite Dev Experience**: Instant reload & modern ES module pipeline

## 🚀 Quick Start

1. Copy the example config to create your working config:

```bash
cp escape.example.json escape.json
# Edit escape.json and set your repo / link fields
```

2. Install dependencies:

```bash
npm install
```

3. Fetch & build external projects locally (must happen BEFORE dev so local embeds exist):

```bash
npm run prebuild
```

4. Start development server:

```bash
npm run dev
```

5. (When ready) Production build (runs prebuild automatically if wired in scripts):

```bash
npm run build
```

6. Preview the built output:

```bash
npm run preview
```

7. Deploy `dist/`.

## 🛠️ Scripts

| Command            | Description                                            |
| ------------------ | ------------------------------------------------------ |
| `npm run dev`      | Start development server                               |
| `npm run build`    | Run prebuild (clone/build projects) + production build |
| `npm run preview`  | Preview production build                               |
| `npm run lint`     | Run ESLint                                             |
| `npm run lint:fix` | Fix ESLint issues                                      |
| `npm run test`     | Run tests in watch mode                                |
| `npm run test:run` | Run tests once                                         |
| `npm run coverage` | Run tests with coverage                                |

## 📁 Project Structure

```
├── public/
│   ├── escape.json             # Runtime config (copied from example)
│   ├── projects/               # Populated by prebuild with external builds
│   └── assets/                 # Static media (video, images)
├── src/
│   ├── layout.html             # Injected root layout template
│   ├── main.js                 # App bootstrap (loads layout + config)
│   ├── state.js                # State machine (intro, code entry, playing, clue, complete)
│   ├── loader.js               # Shadow DOM project loader (local + fallback)
│   ├── ui.js                   # UI view controller (DOM binding)
│   └── style.css               # Core styles
├── scripts/
│   └── fetch-projects.js       # (If present) or build-projects script for cloning & building repos
├── escape.example.json         # Example configuration blueprint
├── vite.config.js
├── eslint.config.js
├── vitest.config.js
└── README.md
```

> NOTE: If you renamed the build script (e.g. `build-projects.mjs`), ensure `prebuild` in `package.json` points to the correct file.

## 🧩 Configuration JSON

The hub reads a JSON config (default expected file now: `public/escape.json`). Example:

```jsonc
{
  "title": "Escape Across Projects",
  "intro": {
    "title": "Welcome to the Multi-Project Escape!",
    "description": "Solve each project to reveal the next code.",
    "video": "assets/intro.mp4",
  },
  "steps": [
    {
      "title": "Quiz Module",
      "project": {
        "id": "quizz-web-page",
        "repo": "your-username/quizz-web-page",
        "link": "https://your-hosted-domain/quizz-web-page/",
        "config": { "shuffleQuestions": true, "passScore": 70 },
      },
      "id": "QUIZZ",
      "description": "Achieve a passing score to continue.",
      "solution": {
        "message": "Next code: CODE_TETRIS",
        "media": "assets/quizz-clue.png",
      },
    },
  ],
}
```

Field reference:

| Field                      | Description                                       |
| -------------------------- | ------------------------------------------------- |
| `title`                    | Title displayed on intro screen                   |
| `intro.title`              | Optional intro heading                            |
| `intro.description`        | Intro paragraph                                   |
| `intro.video`              | Relative path to video asset (optional)           |
| `steps[]`                  | Ordered escape steps                              |
| `steps[].id`               | The code the player must enter to unlock the step |
| `steps[].title`            | Displayed module title                            |
| `steps[].project.id`       | Identifier used for completion messaging          |
| `steps[].project.repo`     | GitHub repo (`owner/name`) to clone/build locally |
| `steps[].project.link`     | Optional remote hosted URL (fallback)             |
| `steps[].project.config`   | Arbitrary config object posted to module          |
| `steps[].description`      | Text shown before launching module                |
| `steps[].solution.message` | Clue + optionally includes next code              |
| `steps[].solution.media`   | Optional image for clue card                      |

See `escape.example.json` for a multi-step example. You MUST create `public/escape.json` (or adjust code if using a different path).

## 🔄 Build & Embed Pipeline

1. Read config
2. For each step with `project.repo`:
   - Clone (shallow) into `.cache/projects/<id>`
   - Run `npm install && npm run build` if build script exists
   - Copy `dist/` or `build/` (fallback: root) to `public/projects/<id>`
3. App loads local `./projects/<id>/index.html` at runtime
4. Fallback: if local load fails, tries `project.link`

## 📨 Integration Contract (External Modules)

Completion event (module -> hub):

```js
window.parent.postMessage(
  {
    type: "gameComplete",
    projectId: "tetris-js",
    payload: {
      /* optional */
    },
  },
  "*",
);
```

Config delivery (hub -> module) after load (two channels):

```js
window.addEventListener("message", (e) => {
  if (e.data?.type === "gameConfig") {
    console.log("Config received", e.data.config);
  }
});

// If using shadow DOM host custom event
hostElement?.addEventListener("escape:gameConfig", (e) => {
  console.log("Config event", e.detail.config);
});
```

## ➕ Adding / Editing Steps

1. Edit `public/escape.json` and add a new object under `steps[]`.
2. Assign a unique `id` (the code user must input). Ensure the previous step's `solution.message` reveals it.
3. Provide `project.repo` (GitHub `owner/name`). Optionally add `project.link` if you have a hosted fallback.
4. Include any step‑specific assets referenced in `solution.media`.
5. Re-run:

```bash
npm run prebuild
npm run dev
```

6. For production:

```bash
npm run build
```

## 🧪 Testing

- `layout.test.js` validates required DOM IDs
- Add additional tests for: state transitions, completion event handling, config parsing

## 🚀 Deployment

1. Ensure `escape.json` is committed (omit secrets).
2. Run build: `npm run build` (includes repo fetch if configured).
3. Deploy `dist/` to static hosting (GitHub Pages, Netlify, etc.).
4. If external repos change, rerun `prebuild` + `build`.

## 🗺 Roadmap Ideas

- LocalStorage progress persistence
- Timer per module & scoring overlay
- Hash/integrity validation + caching manifest
- UI theming / themable embedded wrapper
- Parallel repo fetch with concurrency limit
- Offline support (service worker) for cached modules
- Accessibility refinements (focus trapping, ARIA landmarks)

## 📄 License

MIT – Use, modify, extend.

## � Attribution

Inspired by modular puzzle & ARG progression structures.
