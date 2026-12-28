# AGENTS.md

## Commands
- Install: `npm install` (CI uses `npm ci`; keep `package-lock.json` in sync, `yarn.lock` is not used)
- Run: `npm run dev` (port 5173, path `/escape-game-web/`; needs `public/escape.json`, copy it from `escape.example.json`)
- Build: `npm run build` (runs `npm run prebuild` first, which clones and builds `@owner/repo` projects into `public/embedded/`)
- Test: `npm run test:run`, coverage with `npm run coverage` (must pass before every commit; currently broken, see README "Known issue")
- Lint / format: `npm run lint`, `npm run lint:fix`

## Stack and layout
- Vanilla JS + Vite 7, Vitest 3 (jsdom, v8 coverage), ESLint 9.
- `index.html`: page sections (intro, code entry, step, clue). `src/main.js`: config loading, state, UI. `src/styles.css`.
- `vendor/hub-kit/`: copies of `changelog.js`, `elements/changelog.js` and `elements/changelog.css` from the Hub's kit-v0.5.0 (the `<hub-changelog>` version line and "What's new" panel). Not edited by hand: copy them again from the Hub's kit to update.
- `scripts/build-projects.mjs`: prebuild fetcher, writes `public/embedded/<id>/` and `public/embedded/manifest.json`.
- Embedded games talk to the hub with `postMessage`: `escape:config` (hub → game) and `escape:completed` (game → hub). Keep this contract backward compatible.
- CI: `.github/workflows/ci.yml` (`npm run test:ci` on pushes to `dev` and PRs, then the Hub test badges action, which publishes `tests.json`/`coverage.json` to the `badges` branch). `.github/workflows/deploy-gh-pages.yml` (builds `dist/` and deploys it with GitHub Pages (Actions) on push to `dev`).

## Conventions
- Default branch is `dev`: branch from `dev`, open PRs into `dev` (there is no `main`).
- Conventional Commits, one topic per PR.
- Every change players can notice adds a version at the top of `CHANGELOG.md` in the same commit or PR (feature = minor, fix = patch; docs, CI and internal changes need none) and sets it in `package.json` and `package-lock.json`.
- No new dependency without a reason in the PR.
- Document new `escape.json` fields in the README "Escape configuration" table.

## Don't
- Don't remove the Hub badge from the README: it lists the repo on the Hub.
- Don't commit secrets.
- Don't commit `public/escape.json`, `public/embedded/`, `.cache/`, `dist/` or `coverage/`.

## Verification
- After a UI change: refresh `screenshots/`.
