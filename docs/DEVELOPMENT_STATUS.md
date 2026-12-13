# Development status — 2026-12-13

PoC 0.1 imported with design 1.1 and the draft Spanish 0.1.0 pilot.
See [test results](../TEST_STATUS.md) for executed checks and limitations.

## Architecture and data review

- Static ES modules. app.js renders screens, handles events, loads relative JSON and calls device speech synthesis. engine.js grades answers, computes metrics, schedules provisional reviews and checks updates. storage.js writes one IndexedDB snapshot including attempts and checkpoint. Keep one active tab to avoid competing snapshot writes.
- Runtime data matches archived lessons, catalogue, UI extensions and Draft 2020-12 contracts. Sources remain in data/manifest.json. Audio candidates are unapproved references only. Pilot content has no independent linguistic sign-off.
- Gated writes on successful initial read and preserved the failure notice when saving lesson order fails. No curriculum changes. The existing stress normalization can accept si for sí. Track QA T05 separately.
- Coach JSON is manual. Imports validate the local report ID, pack, order, time and cap. Only order is applied. No automatic planner, rollback or stale-report cutoff check yet. Backup validation is structural and incomplete. Restore only trusted backups.
- Review timing uses the last review and misses other exposure events. Delayed recall needs stronger evidence before interpretation. The scheduler is provisional. The 15-minute budget is advisory. Day seven and several UI counts still assume this pack.

## Release gates

After review and merge, enable GitHub Pages in Settings → Pages → Deploy from a branch → main → /(root). Keep .nojekyll. No build or backend required. Verify HTTPS, relative assets and day-one flow on the published URL. Localhost progress stays on its own origin. Export a private backup before changing origin.

Prioritize real Android keyboard, audio and reload checks, double-submit coverage, safe restore and update rollback. Offline PWA, FSRS and Drive remain outside this PoC. No proficiency claim.

## Issue #2 verification on bootstrap/academy-poc

- PASS `npm test` (5 groups), `node --check app.js && node --check storage.js && node --check engine.js`.
- PASS `python docs/design-v1.1/validate.py` and `python tests/pack_test.py`.
- FAIL before the startup read guard, PASS after it for `WIDTH=360 CHROMIUM_PATH=/usr/bin/chromium python tests/browser_test.py`.
- PASS `WIDTH=390 CHROMIUM_PATH=/usr/bin/chromium python tests/browser_test.py` after fix. Both runs served static assets under /ai-language-academy/.
- BLOCKED audible Spanish playback (no voice). Android hardware and production hosting untested.
