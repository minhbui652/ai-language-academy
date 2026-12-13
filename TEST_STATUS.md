# Verification — 2026-12-13

Linux, Node 24.22.3, Chromium 156.0.8078.79 headless, Playwright touch emulation.
Synthetic data in a fresh context per run. Commands from repository root.

| Command | Result |
|---|---|
| `npm test` | PASS 7/7 including ñ, missing stress marks, variants, provisional schedule, metrics and update checks |
| `for file in *.js; do node --check "$file"; done` | PASS |
| `python docs/design-v1.1/validate.py` | PASS 8 design fixture checks including invalid data |
| `python tests/pack_test.py` | PASS runtime/reference parity, 7 lesson schemas, 27 items with IPA and locale, 83 unique exercises, references and choices |
| `WIDTH=360 CHROMIUM_PATH=/usr/bin/chromium python tests/browser_test.py` | PASS 360 × 844 |
| `WIDTH=390 CHROMIUM_PATH=/usr/bin/chromium python tests/browser_test.py` | PASS 390 × 844 |

Both browser runs served the project at /ai-language-academy/ over local HTTP.
- PASS day 1, touch submit, synthetic composing Enter followed by touch, regular Enter, reload and resume from IndexedDB, speaking self-report, 9/9 scripted answers. No page exceptions or horizontal overflow at checked screens.
- PASS downloaded report validates v1.0 with nine attempts and null listening accuracy. Wrong pack rejected. Confirmed update changes next lesson and persists on reload. Backup restored over same history without duplicating attempts.
- PASS actual no-Spanish-voice notice. Simulated late voice list, es-MX preference, synthesis error and quota write warning passed.
- BLOCKED audible playback in this environment because Chromium exposed no Spanish voice.
- NOT RUN physical Android, real IME, audible quality, live Pages, long-term retention and independent language review. No FSRS or Drive tests.

Only schema and synthetic examples are tracked for reports and updates. The staging review checked filenames, common secret patterns and ignore rules for local downloads.

## Issue #4 pilot gate

Both widths passed on 1be942a with Python 3.12, Playwright 1.62.0 and jsonschema 4.26.0. Each width used an additional clean context for the full pilot.

- PASS days 1–7, reload during each applicable intro, question, feedback and speaking checkpoint, revisit after completion. Export matched all 83 expected exercise IDs in order, 83 unique attempt IDs and seven sessions. Scripted answers are test fixtures.
- PASS paired click events, paired Enter events and navigation dispatched before IndexedDB completion. These simulate races and do not establish physical touchscreen behavior.
- PASS all 27 IPA strings visible, no extra attempts after missing voice. Unlisted answer flagged ungraded in a repeat session.
- PASS invalid pack, language, attempt, session, exercise, knowledge, review, completion and checkpoint rejected. Simulated quota failure preserved the full prior snapshot in memory and after reload. Successful restore switched between completed and in-progress snapshots.
- PASS simulated eight-day clock advance, first action opens due cards, lesson list remains enabled, paired rating records one review. Accuracy unchanged and delayed recall remains null.
- CI runs the same suites using Playwright-managed Chromium. See the latest Pilot QA check on PR #3 for hosted results.

## Issue #2 regression

- PASS original E2E on 68cdd92 with `CHROMIUM_PATH=/usr/bin/chromium python tests/browser_test.py`.
- FAIL before fix with the extended 360 px command above. After a simulated IndexedDB read exception, starting a lesson replaced the saved next lesson with a new session on reload.
- PASS after fix at both widths. A session started after the read exception leaves the previously saved lesson order and completion intact.

## Device handoff — 2026-12-13

- PASS `npm test` 8/8 including Unicode round trip, randomized encryption, wrong password, minimum length and tamper rejection.
- PASS `WIDTH=360 CHROMIUM_PATH=/usr/bin/chromium python tests/browser_test.py` and `WIDTH=390 CHROMIUM_PATH=/usr/bin/chromium python tests/browser_test.py`. Both include isolated 1200 px and 360 px contexts. Test a link after one answer, wrong password, receive, reload, submit on phone, paste back, confirm two attempts, undo and reload to one attempt.
- NOT RUN physical devices, third-party messenger URL limits or native clipboard permissions.

## Drive synchronization — 2026-12-13

- PASS `npm test` (9/9) and `for file in *.js; do node --check "$file"; done`.
- PASS `WIDTH=360 CHROMIUM_PATH=/usr/bin/chromium python tests/browser_test.py` and `WIDTH=390 CHROMIUM_PATH=/usr/bin/chromium python tests/browser_test.py`. Each runs the full pilot, encrypted handoff and additional desktop/mobile contexts with mocked Identity Services and Drive HTTP responses.
- PASS simulated Drive appDataFolder create, update, download after source closed, return to original browser, HTTP 503 and conflicting offline work, explicit resolution and HTTP 401 with local data retained.
- BLOCKED real Google authorization and storage round trip until a dedicated OAuth Web client and user consent are available. No Google credentials or personal history entered in tests. Android hardware NOT RUN.

## FSI library

- PASS `npm test` 10/10 including catalogue bounds, distinct recent positions, per-volume resume and invalid backup rejection. PASS `sha256sum -c books/fsi/SHA256SUMS` for all four originals.
- PASS `WIDTH=360 CHROMIUM_PATH=/usr/bin/chromium python tests/browser_test.py` and `WIDTH=390 CHROMIUM_PATH=/usr/bin/chromium python tests/browser_test.py`. Local reader checks at 360 px rendered sample pages with nonblank canvas output in all four volumes, checked zoom, forward/back, direct jump, reload at page 44 and recent-page navigation. CI uses the matrix width for the reader and opens #books directly.
- PASS simulated Drive handoff from a desktop on page 16 to a phone with a lesson in progress. No real account data used. Physical Android and exhaustive visual review of all pages remain untested.

## Whole-page reader

10 unit tests passed. Local Chromium reader E2E passed with touch emulation, 360×800, 800×360 and 1280×720 layout checks, edge and centre taps, fullscreen and fallback, keyboard navigation, all four volumes, history and resume. Physical mobile devices and Safari unverified.
