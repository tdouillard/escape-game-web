# Contributing

## Workflow

1. Branch from `dev`: `feat/<topic>`, `fix/<topic>` or `docs/<topic>`.
2. Install with `npm install` and copy `escape.example.json` to `public/escape.json` to run the app (`npm run dev`).
3. Before committing: `npm run lint` and `npm run test:run` pass, and `npm run coverage` does not drop.
4. A change players can notice adds a version at the top of `CHANGELOG.md` (feature = minor, fix = patch), set in `package.json` and `package-lock.json`, in the same PR. CI checks it.
5. Commit with Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `ci:`, `test:`), one topic per PR.
6. Open a PR against `dev` with a short description, and a screenshot for UI changes.

## Guidelines

- Use npm: CI runs `npm ci`, so commit `package-lock.json` together with any `package.json` change.
- Add a dependency only with a reason in the PR.
- New `escape.json` fields: handle a missing value in `normalizeConfig` (`src/main.js`), add the field to `escape.example.json` and to the README "Escape configuration" table.
- Changes to the `postMessage` contract (`escape:config`, `escape:completed`) must stay compatible with games already embedded; update the README "Integration contract" section.
- UI changes: refresh the PNGs in `screenshots/` (1280×800, taken from the running app).
- Never commit secrets, `public/escape.json`, `public/embedded/`, `.cache/`, `dist/` or `coverage/`.
