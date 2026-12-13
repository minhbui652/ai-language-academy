# Spanish Language Pack v0.1 (draft)

7 lessons; 27 unique knowledge items; 83 exercises. Vietnamese guide, English bridge, broad IPA (Mexican-oriented phonemic notation). No audio files bundled; device TTS optional. The first seven days are a pilot, not A1 certification. All examples are original teaching examples; source references are curricular alignment, not a claim of copying or mapping every example from Trayectos.

## Integration
- `manifest.json` lists lesson order and sources. `lessons/` validates against existing Design v1.1 lesson schema.
- `lesson_extensions.json` is a companion contract draft: choice options, new/review IDs, context, grammar, speaking self-report and time budget. It is necessary because v1.1 schema does not contain these fields. Use a separate adapter; do not merge extra fields into the strict schema. Choice options must be shuffled.
- `knowledge.json` is the canonical item catalogue; duplicate references inside lessons are intentional.
- Typed answers use explicit variants, case/space/punctuation normalization; preserve ñ vs n and do not automatically equate all accents (e.g. sí/si). Allow user to flag valid unlisted alternatives; not proof of a language error. Production here is constrained translation, not open-ended conversation scoring.
- No scored listening until audio quality reviewed. Speaking is self-reported, no pronunciation scoring. Day 7 is cumulative assessment, not D7 delayed recall.
- Session planner must cap duration and prioritize due review; exercise bank is not mandatory in its entirety per session.

## Limits
Draft IPA and language content require independent language review. No browser, FSRS, Android, Google Drive or audio playback testing performed. No deployment.
