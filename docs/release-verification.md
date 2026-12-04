# Release Verification Playbook (End-to-End Visual Check)

Unit tests mock Obsidian's internal fold manager, so they cannot prove that a real note opens with its Properties folded, without a flash of the expanded block, and with the expected look. This playbook describes the end-to-end check that must pass before a **significant release**. It is designed to be run by a person or by an AI agent using computer use (desktop control), because the pass criteria are visual.

## 1. When to Run It

Run the full check before tagging a release when any of the following changed:

- `src/foldManager.ts` (fold state loading, saving, or reset).
- `styles.css` (animation and layout of the Properties block).
- Settings that change fold behavior (`src/settings.ts`).
- A change that fixes a user-reported bug.
- The supported Obsidian version (`minAppVersion`) or the Obsidian API typings.

Docs-only, CI-only, and metadata-only releases do not need it.

## 2. Order of Work

1. Automated checks pass in Docker (`npm test`, `npm run build`, `npm run lint`) and in CI.
2. Cut a **beta tag** (`X.Y.Z-beta.N`, no `v` prefix). The release workflow publishes it as a pre-release automatically.
3. Install the beta in a test vault (BRAT, or copy `main.js`, `manifest.json`, `styles.css` into `<vault>/.obsidian/plugins/default-fold-properties/`) and **confirm the installed `manifest.json` version equals the beta**. Testing an older build proves nothing about the new one.
4. Run the end-to-end check in section 4, on desktop and in mobile emulation.
5. Optional but recommended for layout or CSS changes: repeat 4.2 to 4.4 on a real phone (iOS or Android) via BRAT.
6. If everything passes, bump to the final version and tag it. Tags must match the `manifest.json` version exactly, with no `v` prefix.
7. After the release, reply to any issue the release fixes (thanks, cause, fix, version, link).

## 3. Test Environment

| Item | Requirement |
|---|---|
| Obsidian | Desktop, plugin installed at the version under test, Settings → Editor → Properties in document set to **Visible** |
| Vault | A dedicated test vault, or a vault where only the temporary notes below are touched |
| Fold mode | Start with the default **Remember state (default folded)** |
| Test notes | Copies of the fixtures in the vault root: `zz-fold-test-props.md` from [`fixtures/fold-with-properties.md`](./fixtures/fold-with-properties.md), `zz-fold-test-plain.md` from [`fixtures/fold-without-properties.md`](./fixtures/fold-without-properties.md) |

## 4. Procedure

### 4.1 Prepare

1. Copy the two fixtures into the vault root under the names above. Do not edit any existing note or setting.
2. Open **Settings → Default Fold Properties** and press **Reset fold states** so earlier runs do not affect the result.
3. Close all tabs showing the test notes.

### 4.2 First open (default folded)

1. Open `zz-fold-test-props.md` in Live Preview.
2. Check the first-open items of the checklist in section 5. Watch the first moment after the note appears: the Properties block must already be folded, with no expanded block that then collapses.
3. Switch to Reading view and check that the Properties block is folded there too. Switch back to Live Preview.
4. Open `zz-fold-test-plain.md` and check that it looks the same as with the plugin disabled (no Properties block, nothing folded).

### 4.3 Remember mode

1. In `zz-fold-test-props.md`, click the Properties heading to expand it.
2. Fold `## Heading two` with its fold arrow.
3. Open `zz-fold-test-plain.md` in the same tab, then reopen `zz-fold-test-props.md`.
4. Check: Properties stay **expanded**, `## Heading two` stays folded.
5. Fold the Properties again, switch notes and reopen. Check: Properties are **folded**, `## Heading two` still folded.
6. Restart Obsidian (or reload without saving) and reopen the note. The state from step 5 must survive.

### 4.4 Always mode

1. In settings, set **Fold behavior** to **Always fold**.
2. Open `zz-fold-test-props.md`, expand the Properties, switch notes and reopen.
3. Check: Properties are **folded** again, and heading folds are unchanged.
4. Set **Fold behavior** back to **Remember state (default folded)**.

### 4.5 Mobile emulation

1. Open the developer console (`cmd+opt+i` on macOS, `ctrl+shift+i` elsewhere) and run `app.emulateMobile(true)`. Obsidian reloads with the mobile layout.
2. Press **Reset fold states**, then repeat 4.2 (Live Preview only), 4.3 steps 1 to 5, and 4.4.
3. Run `app.emulateMobile(false)` to return to the desktop layout.

### 4.6 Reset and uninstall safety

1. Leave the Properties of `zz-fold-test-props.md` expanded and `## Heading two` folded.
2. Press **Reset fold states**. A notice reports the number of reset notes (at least 1).
3. Disable the plugin and reopen the note. Check: Obsidian's default behavior is back (Properties expanded) and `## Heading two` is still folded.
4. Enable the plugin again.

### 4.7 Clean up

1. Close the test note tabs and delete `zz-fold-test-props.md` and `zz-fold-test-plain.md`.
2. Make sure the developer console is closed, mobile emulation is off, and fold mode is back at the default.
3. Confirm the vault has no leftover test files.

## 5. Checklist

**First open**: Properties folded on the first frame; no visible expand-then-collapse animation; no jump of the note body; the folded heading row shows the Properties label and fold indicator with normal spacing; note body text and headings unchanged.

**Notes without frontmatter**: no Properties block, nothing folded, no layout change.

**Remember mode**: an expanded Properties block stays expanded after reopening; a folded one stays folded; heading folds are independent and preserved; state survives a restart.

**Always mode**: Properties folded on every open, regardless of earlier expansion; heading folds preserved.

**Mobile emulation**: the same results as desktop in the mobile layout; Properties heading easy to tap; no overlap with the view header.

**Reset**: notice shows a count; after disabling the plugin, Obsidian's default display returns; heading folds survive.

Pass criteria: every item behaves as described. Any deviation blocks the release until it is understood.

## 6. Safety Rules

- Never modify existing notes, plugins other than the one under test, or vault settings other than the ones this playbook names. Restore them at the end.
- Use only the temporary `zz-fold-test-*` notes.
- Do not record personal data (names, email addresses, local paths, vault names) in reports, issues, PRs, or commit messages. Describe locations generically, for example `<vault>`.
- Crop screenshots to the Obsidian window; exclude other apps, the menu bar, and notifications.

## 7. Notes for Automated (Computer-Use) Runs

- The first-frame check is the reason this check is visual. Take a screenshot immediately after the open action; a second screenshot a moment later must look identical.
- Opening a note by URL (`obsidian://open?vault=<vault>&file=zz-fold-test-props`) is the quickest way to switch the active note. Use the vault name only in the command, never in the report.
- The Properties heading and heading fold arrows are small targets. Zoom into the area before clicking, and confirm the result with a new screenshot.
- Heading fold arrows appear only on hover in Live Preview; hover over the heading line first.
- Typing into the developer console needs keyboard input to Obsidian; check that the console has focus before typing `app.emulateMobile(...)`.
- Restarting Obsidian ends the computer-use session's view of the window; reopen it and take a fresh screenshot before the next click.

## 8. Report Template

Record the result in the release PR or issue, without personal data:

```
Version under test: X.Y.Z-beta.N (confirmed from installed manifest.json)
Obsidian version: X.Y.Z (desktop)
First open (desktop): PASS / FAIL (details)
Remember mode (desktop): PASS / FAIL (details)
Always mode (desktop): PASS / FAIL (details)
Mobile emulation: PASS / FAIL (details)
Real device (optional): PASS / FAIL / NOT RUN (platform)
Reset and uninstall safety: PASS / FAIL (details)
Temporary notes deleted; settings restored.
```
