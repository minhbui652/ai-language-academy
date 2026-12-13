# Verification — 2026-12-13

Linux, Node 24.22.3, Chromium 156.0.8078.79 headless, Playwright touch emulation.
Synthetic data in a fresh context per run. Commands from repository root.

| Command | Result |
|---|---|
| `npm test` | PASS 6/6 including ñ, contrastive accents, variants, provisional schedule, metrics and update checks |
| `node --check app.js && node --check storage.js && node --check engine.js` | PASS |
| `python docs/design-v1.1/validate.py` | PASS 8 design fixture checks including invalid data |
| `python tests/pack_test.py` | PASS runtime/reference parity, 7 lesson schemas, 27 items with IPA and locale, 83 unique exercises, references and choices |
| `WIDTH=360 CHROMIUM_PATH=/usr/bin/chromium python tests/browser_test.py` | PASS 360 × 844 |
| `WIDTH=390 CHROMIUM_PATH=/usr/bin/chromium python tests/browser_test.py` | PASS 390 × 844 |

Both browser runs served the project at /ai-language-academy/ over local HTTP.
- PASS day 1, touch submit, synthetic composing Enter followed by touch, regular Enter, reload and resume from IndexedDB, speaking self-report, 9/9 scripted answers. No page exceptions or horizontal overflow at checked screens.
- PASS downloaded report validates v1.0 with nine attempts and null listening accuracy. Wrong pack rejected. Confirmed update changes next lesson and persists on reload. Backup restored over same history without duplicating attempts.
- PASS actual no-Spanish-voice notice. Simulated late voice list, es-MX preference, synthesis error and quota write warning passed.
- BLOCKED audible playback in this environment because Chromium exposed no Spanish voice.
- NOT RUN physical Android, real IME, audible quality, days 2–7 end-to-end, live Pages, long-term retention and independent language review. No FSRS or Drive tests.

Only schema and synthetic examples are tracked for reports and updates. The staging review checked filenames, common secret patterns and ignore rules for local downloads.
