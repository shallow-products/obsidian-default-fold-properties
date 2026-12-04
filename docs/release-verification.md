# Release Verification Playbook

Unit tests mock Obsidian's internal fold manager. The E2E tests in [`e2e/`](../e2e) run the built plugin in a real Obsidian app, on desktop and with mobile emulation, and are the end-to-end check for every release. They run on the host only (they need a GUI) and are not part of CI, so they must be run locally before tagging.

## 1. Order of Work

1. Automated checks pass in Docker and in CI:
   ```bash
   docker compose run --rm obsidian-default-fold-properties npm test
   docker compose run --rm obsidian-default-fold-properties npm run lint
   docker compose run --rm obsidian-default-fold-properties npm run build
   ```
2. Run the E2E tests against the freshly built `main.js`:
   ```bash
   cd e2e
   npm install
   npm test
   ```
   All specs must pass for both the desktop and the `emulate-mobile` runs.
3. Cut a **beta tag** (`X.Y.Z-beta.N`, no `v` prefix). The release workflow publishes it as a pre-release automatically.
4. Install the beta via BRAT and **confirm the installed `manifest.json` version equals the beta**.
5. If everything passes, bump to the final version (`npm run version`) and tag it. Tags must match the `manifest.json` version exactly, with no `v` prefix.
6. After the release, reply to any issue the release fixes (thanks, cause, fix, version, link).

## 2. What the E2E Tests Cover

- A note with frontmatter opens with Properties folded.
- A note without frontmatter is left alone.
- Remember mode: Properties expanded by the user stay expanded after reopening; folding again is remembered.
- Always mode: Properties are folded on every open, even after the user expanded them.

When a change adds or alters behavior, add or update a spec in `e2e/specs/` in the same PR.

## 3. Report Template

Record the result in the release PR, without personal data:

```
Version under test: X.Y.Z-beta.N (confirmed from installed manifest.json)
Unit tests / lint / build: PASS / FAIL
E2E desktop (Obsidian vX.Y.Z): PASS / FAIL (details)
E2E mobile emulation: PASS / FAIL (details)
```
