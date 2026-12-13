# AI Language Academy – repository instructions

## Product requirements
- Single learner initially, Spanish (Latin American, es-MX), Vietnamese explanations with English bridge, ~15 minutes/day. Mobile-first, especially Android. Design should support other language packs without hard-coding Spanish into generic engines.
- Independent of AI services: no OpenAI API, MCP, paid TTS, backend or account required. GitHub Pages static hosting. Keep all personal learning progress local and out of git; export reports/backup manually for ChatGPT, import versioned curriculum updates with validation. Drive sync is later, not a prerequisite.
- Curriculum references: CEFR, Instituto Cervantes PCIC, Trayectos. Preserve sources and license metadata; author original content or reuse licensed material under its terms. No unlicensed scraped media. Draft language content needs review; never claim complete A1 coverage.
- Every new word/phrase includes IPA, meaning in Vietnamese and English, and pronunciation help. Device Spanish speech synthesis is an optional basic playback provider; gracefully handle missing voices, never score a learner's pronunciation or count technical failures as wrong answers. Native recordings, microphone and automated pronunciation scoring are out of initial scope.
- Evidence-based learning: Four Strands, active recall, contextual use, delayed recall, spaced repetition. Separate recognition, recall, production and retention; don't infer proficiency from XP or recognition. Unmeasured metrics are null, not zero. Unknown free-form responses can be marked for review, not automatically wrong.

## Sources of truth
- `docs/design-v1.1/` is the design baseline. `docs/spanish-pack-v0.1/` is original content reference; `data/` is the current runtime content. Keep runtime content and docs synchronized when changing content. Existing PoC is JavaScript, not yet React or actual FSRS; do not misrepresent scope.
- Latest user decisions in this file override outdated requirements in archived design documents (especially audio/microphone/Drive). Record new decisions, test results, and remaining work in `TEST_STATUS.md` and `docs/DEVELOPMENT_STATUS.md`.

## Workflow and acceptance
- First task: import existing source, run tests, inspect code, fix launch-blocking bugs only. Do not rewrite or introduce dependencies merely for architecture preferences. Run `npm test`, syntax checks, and browser E2E if possible (`tests/browser_test.py`). Verify relative paths for GitHub Pages. Record exact commands and PASS/FAIL/BLOCKED; do not claim Android/audio tests without actual execution.
- For later work prioritize input/Enter/IME, double submit, reload/resume, persistence, report export/validated import, no-data dashboard metrics, and mobile layout. Use actual pinned FSRS implementation with reference tests before labeling reviews FSRS. Never expose secrets or personal data, force-push, or overwrite user changes. Work in a branch and create a PR for review. Do not auto-merge.
- Deployment: prefer main root GitHub Pages with `.nojekyll` for initial static PoC. Document settings and verify published site after user enables Pages. No paid service or new auth without approval.

## Continuation / single-chat handoff
- Read [docs/CODEX_HANDOFF.md](docs/CODEX_HANDOFF.md) for the full current project decisions, learning context, roadmap and priorities. Codex now owns product design, research, curriculum, engineering, QA and on-demand coaching in one private conversation. GitHub is the public project source of truth, not a place for personal learning data.
- The next task is Issue #4 on bootstrap/academy-poc / draft PR #3; the initial bootstrap task is already executed. Pull latest, inspect actual status, and continue without restarting the project. Preserve no-auto-merge/no-deploy safeguards until review and approval.
