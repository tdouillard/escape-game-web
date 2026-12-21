# Escape Game Web

[![Hub](https://img.shields.io/badge/listed%20on-Hub-5b6cff)](https://tdouillard.github.io/hub/)
[![tests](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Ftdouillard%2Fescape-game-web%2Fbadges%2Ftests.json)](https://github.com/tdouillard/escape-game-web/actions/workflows/ci.yml)
[![coverage](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Ftdouillard%2Fescape-game-web%2Fbadges%2Fcoverage.json)](https://github.com/tdouillard/escape-game-web/actions/workflows/ci.yml)
[![CI](https://github.com/tdouillard/escape-game-web/actions/workflows/ci.yml/badge.svg)](https://github.com/tdouillard/escape-game-web/actions/workflows/ci.yml)

<!-- hub: kind=game icon=key en="Chain mini-games into an escape game unlocked by codes" fr="Enchaîne des mini-jeux en un escape game débloqué par des codes" de="Verkettet Minispiele zu einem Escape Game, das sich mit Codes freischaltet" -->

A configurable web escape game that chains existing mini-game projects (quiz, Tetris, crossword, …) into one sequence. The player enters a code to open a step, plays the embedded game, and gets a clue holding the next code. For anyone who wants to build an escape game out of their own web projects.

**Live:** https://tdouillard.github.io/escape-game-web/

## Screenshots

| Intro | Code entry | Clue |
|---|---|---|
| ![Intro](screenshots/home.png) | ![Code entry](screenshots/code.png) | ![Clue](screenshots/clue.png) |

## Features

- Code → play → clue → next code progression, with case-insensitive codes and a progress counter
- Steps, intro text and intro video (`.mp4` or embed URL) come from one JSON file
- Each step embeds a game in an iframe and sends it its configuration via `postMessage`
- A build script clones and builds GitHub projects so they can be served locally under `embedded/<id>/`
- Falls back to a hosted URL, or to the project's GitHub Pages address, when no local build exists

## Getting started

### Prerequisites

- Node 22+ and npm (CI uses `npm ci`; the `yarn.lock` file is not used)
- git (only for the build script that clones projects)

### Setup

```sh
git clone https://github.com/tdouillard/escape-game-web.git
cd escape-game-web
npm install
cp escape.example.json public/escape.json   # then edit it, see "Escape configuration"
```

`public/escape.json` is ignored by git. Without it the app shows an error on load. The Pages deploy uses `escape.example.json` (links pointed at `https://tdouillard.github.io/`) when the repo has no `public/escape.json`, so the live site shows the example escape.

### Run

```sh
npm run prebuild   # optional: clone and build the projects referenced as @owner/repo
npm run dev        # http://localhost:5173/escape-game-web/
```

The path prefix comes from `base` in `vite.config.js`.

Production build and preview (`npm run build` runs `prebuild` first):

```sh
npm run build      # output in dist/
npm run preview
```

### Test

```sh
npm run test:run   # unit tests, single run
npm run coverage   # unit tests with coverage (coverage/lcov.info)
npm run test:ci    # what CI runs: coverage plus junit.xml for the test badges
npm test           # watch mode
npm run lint       # ESLint
```

> Known issue: `test/script.test.js` is left over from the boilerplate and imports a `script.js` file that does not exist, so the test commands currently fail. `npm run lint` passes.

### Configuration

There are no environment variables. Everything is set in `public/escape.json` (see below).

## Project structure

```
index.html               page layout: intro, code entry, step and clue sections
src/main.js              loads escape.json + embedded/manifest.json, state and UI logic
src/styles.css           styles
scripts/build-projects.mjs  prebuild: clones/builds @owner/repo projects into public/embedded/
public/                  static files (escape.json, assets, embedded/ builds)
test/                    Vitest tests (jsdom)
escape.example.json      example configuration with three steps
```

## Escape configuration

The app loads `escape.json` from `public/`. Example:

```json
{
  "title": "Escape Across Projects",
  "intro": {
    "title": "Welcome to the Multi-Project Escape!",
    "description": "Solve each project to reveal the next code.",
    "video": "assets/intro.mp4"
  },
  "steps": [
    {
      "id": "QUIZZ",
      "title": "Quiz Module",
      "description": "Achieve a passing score to continue.",
      "project": {
        "id": "quizz-web-page",
        "link": "@your-username/quizz-web-page#dev",
        "config": { "shuffleQuestions": true, "passScore": 70 }
      },
      "solution": {
        "message": "Next code: CODE_TETRIS",
        "media": "assets/quizz-clue.png"
      }
    }
  ]
}
```

| Field | Description |
|---|---|
| `title` | Page title (default `Escape Game`) |
| `intro.title` | Intro heading (default: `title`) |
| `intro.description` | Intro paragraph |
| `intro.video` | `.mp4` path, or a URL embedded in an iframe (e.g. YouTube embed); optional |
| `steps[]` | Escape steps; any step can be opened with its code |
| `steps[].id` | The code the player enters to open the step (case-insensitive) |
| `steps[].title` | Step title (default: `project.id`) |
| `steps[].description` | Text shown above the embedded game |
| `steps[].project.id` | Identifier used for the local build and completion messages (default: step `id`) |
| `steps[].project.link` | Where the game comes from, see below |
| `steps[].project.config` | Any object, sent to the game when it loads |
| `steps[].solution.message` | Clue shown after completion; put the next code in it |
| `steps[].solution.media` | Optional image shown with the clue |

`project.link` formats:

- `https://…`: the hosted game is embedded as is; the build script skips it.
- `@owner/repo#branch` (branch defaults to `dev`): the build script clones the repo, runs `npm ci` (or `npm install`), builds it (Vite projects with `--base /embedded/<id>/`) and copies `dist/` or `build/` to `public/embedded/<id>/`.
- `github:owner/repo#branch` (branch defaults to `gh-pages`): same as above.

The build script writes `public/embedded/manifest.json` (`project.id` → local URL). At runtime a step loads, in order: the manifest entry, an `http(s)` link, `https://<owner>.github.io/<repo>/` for an `@`/`github:` link, then `/embedded/<id>/index.html`.

## Integration contract for embedded games

Hub → game, when the iframe has loaded:

```js
window.addEventListener("message", (e) => {
  if (e.data?.type === "escape:config") {
    // e.data: { type, projectId, code, config }
    console.log("Config received", e.data.config);
  }
});
```

Game → hub, when the player has finished:

```js
window.parent.postMessage(
  { type: "escape:completed", code: "QUIZZ" }, // or projectId: "quizz-web-page"
  "*",
);
```

The hub accepts the message when `code` (or `projectId`, `id`, `key`, `stepId`) matches the current step code or project id, or when none of them is set. It then removes the iframe and shows the clue.

## Adding a step

1. Add an object to `steps[]` in `public/escape.json` with a unique `id` (the code).
2. Put that code in the `solution.message` of the step that comes before it.
3. Set `project.link` and, if needed, `project.config`; put any clue image in `public/`.
4. Run `npm run prebuild` (for `@owner/repo` links), then `npm run dev`.

## Deployment

Pushes to `dev` build `dist/` and deploy it with GitHub Pages (Actions), at https://tdouillard.github.io/escape-game-web/ (the workflow is `.github/workflows/deploy-gh-pages.yml`, run by hand from the Actions tab too). `dist/` can also be served by any static host, under the `base` set in `vite.config.js`. Rerun `npm run build` when an embedded project changes.

## Contributing

1. Create a branch from `dev`: `feat/<topic>` or `fix/<topic>`. The default branch is `dev`; open PRs into `dev`.
2. `npm run test:run` passes and coverage does not drop.
3. Commits follow Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`).
4. Open a PR with a short description, and a screenshot for UI changes.

Details in [CONTRIBUTING.md](CONTRIBUTING.md). Coding agents: see [AGENTS.md](AGENTS.md).

## License

No license file yet: all rights reserved by default.
