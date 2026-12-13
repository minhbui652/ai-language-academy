# Development status — 2026-12-13

PoC 0.1 imported with design 1.1 and the draft Spanish 0.1.0 pilot.
See [test results](../TEST_STATUS.md) for executed checks and limitations.

## Architecture and data review

- Static ES modules. app.js renders screens, handles events, loads relative JSON and calls device speech synthesis. engine.js grades answers, computes metrics, schedules provisional reviews and checks updates. storage.js writes one IndexedDB snapshot including attempts and checkpoint. Keep one active tab to avoid competing snapshot writes.
- Runtime data matches archived lessons, catalogue, UI extensions and Draft 2020-12 contracts. Sources remain in data/manifest.json. Audio candidates are unapproved references only. Pilot content has no independent linguistic sign-off.
- Gated writes on successful initial read and preserved the failure notice when saving lesson order fails. No curriculum changes. Contrastive accents now require an explicit accepted variant.
- Coach JSON is manual. Imports validate the local report ID, pack, order, time and cap. Only order is applied. No automatic planner, rollback or stale-report cutoff check yet. Backup validation checks nested records and session continuity. Restore only trusted backups.
- Review timing uses the last review and misses other exposure events. Delayed recall is therefore unmeasured. The scheduler is provisional. The 15-minute budget is advisory. Day seven and several UI counts still assume this pack.

## Release gates

After review and merge, enable GitHub Pages in Settings → Pages → Deploy from a branch → main → /(root). Keep .nojekyll. No build or backend required. Verify HTTPS, relative assets and day-one flow on the published URL. Localhost progress stays on its own origin. Export a private backup before changing origin.

Prioritize real Android keyboard, audio and reload checks, multi-tab conflict prevention and update rollback. Offline PWA, FSRS and Drive remain outside this PoC. No proficiency claim.

## Issue #2 verification on bootstrap/academy-poc

- PASS `npm test` (5 groups), `node --check app.js && node --check storage.js && node --check engine.js`.
- PASS `python docs/design-v1.1/validate.py` and `python tests/pack_test.py`.
- FAIL before the startup read guard, PASS after it for `WIDTH=360 CHROMIUM_PATH=/usr/bin/chromium python tests/browser_test.py`.
- PASS `WIDTH=390 CHROMIUM_PATH=/usr/bin/chromium python tests/browser_test.py` after fix. Both runs served static assets under /ai-language-academy/.
- BLOCKED audible Spanish playback (no voice). Android hardware and production hosting untested.

## Issue #4 pilot decisions

- Keep the static app and the original seven lessons. Offer due review first without locking lessons. Use self-ratings for scheduling only. Exclude spoken reviews and legacy delayed scores from accuracy because the app lacks complete exposure history.
- Serialize UI actions while writing. Failed writes restore the committed snapshot. Validate backups before asking for replacement and publish the restored state to the UI only after transaction completion. Older v1 backups without a language field rely on pack version and the full lesson, exercise and knowledge references.
- Keep typed variants and a manual ungraded path. Common diacritical pairs use strict spelling. This is a limited rule set, not general Spanish semantic grading.
- PASS `npm test` (7/7), `for file in *.js; do node --check "$file"; done`, `python docs/design-v1.1/validate.py`, `python tests/pack_test.py`.
- PASS `WIDTH=360 CHROMIUM_PATH=/usr/bin/chromium python tests/browser_test.py` and `WIDTH=390 CHROMIUM_PATH=/usr/bin/chromium python tests/browser_test.py`. Both completed the seven lessons. See TEST_STATUS.md for the failure simulations.
- BLOCKED audible Spanish in local Chromium. NOT RUN Android hardware, independent IPA/content review or deployed Pages. Obtain review and approval before merging or publishing.
- First pilot feedback should distinguish independent recall from recognition and contextual production. Use private exports only. Do not infer listening or speaking proficiency from button presses. Prioritize observed friction and missing evidence before adding services.

## Cross-device handoff

Keep IndexedDB as primary storage. Explicit encrypted snapshots work across browsers without a backend or OAuth. The app compresses v1 backups and uses PBKDF2-SHA256 (600,000 rounds, random 16-byte salt) and AES-256-GCM (random 12-byte IV). Only ciphertext and crypto parameters appear in the URL fragment, removed from the current address on import. No key is persisted by the app. A messaging provider may see the encrypted link. Use a strong unique passphrase.

Validate before confirmation. Store one recovery point and replace progress in the same IndexedDB transaction, checking for concurrent changes first. No background sync, history merge or password recovery. Keep one active device and one tab. Cloud authentication remains separate.

## Optional Google Drive synchronization

Use Google Identity Services token flow with drive.appdata only. The Web client ID is supplied in the browser. Load the Google client only after explicit setup. Keep access tokens in memory. Per-account local baselines use the Drive permission ID. No backend, refresh token, client secret, recording or sharing link is required. This supersedes the original Drive deferral.

Save locally first. Debounce pushes after committed progress, check on reconnect, tab visibility and every minute while authorized. No background guarantee after closing the page. One appDataFolder JSON file per browser with version vectors avoids overwriting another device's file. Divergent histories require explicit selection. Do not infer a winner from timestamps. A validated incoming snapshot replaces local progress with one recovery point. The encrypted transfer option is independent and remains available offline from Google.

Limitations include manual reconnection, one active tab per browser, full snapshot reads, no automatic merging of divergent answers, no remote file cleanup, and no live Google account verification yet. Public Pages shares its origin with other projects under the same host. Only use a trusted origin and a dedicated client.

## FSI reference library

Four complete original FSI student texts live under books/fsi alongside provenance and checksums. Use the bundled PDF.js browser worker and codecs only on demand. Pagination follows PDF positions including covers. Read-only scanned pages are supplementary to the pilot, without separate recordings. The reader retains the last successfully rendered page of each volume and 30 distinct recent positions. Opening a page is not evidence of learning or completion. The optional reading field travels in validated private snapshots (including Drive), never in the learning report or source repository. Existing v1 snapshots remain compatible. Reading in an external PDF app cannot update the website.

## Whole-page reading

Fit one PDF page within the available viewport, preserving its aspect ratio. Use outer thirds for page turns and the centre to toggle controls. Request native fullscreen on demand with a viewport fallback. Keep page history and sync formats unchanged.
