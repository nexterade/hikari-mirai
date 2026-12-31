# ▸_ HIKARI ./MIRAI

**Words. Knowledge. Imagination.**

HIKARI ./MIRAI is a Japanese Language & Creative Workspace that brings language utilities, Japanese learning, and character/worldbuilding creation into one responsive web application.

## v0.4.0 — Review Release

Included:
- Indonesian and English (follows the browser language; switch with the ID/EN button)
- 10 draft N5 lessons, quizzes, mistake practice, and spaced-repetition flashcards
- Study stats and progress backup/restore
- Kana library, starter kanji explorer, romaji, furigana, typography, text lab, symbols

The lesson, kanji, and translation data are drafts that still need a fluent reviewer.

Not yet implemented:
- N4–N1 content and a Japanese dictionary
- Character studio, worldbuilding, full backup, and offline (service worker) support

Listen buttons use the browser's speech voices. Some browsers offer online voices,
which send the spoken text to the voice provider.

## Run locally

Unzip, then open `index.html` in a modern browser. No install or build step.
Web fonts load from Google Fonts when online; system fonts are used otherwise.

Tests (developers only): `node --test tests/*.test.js`

## Hosting

Designed for static hosting, including GitHub Pages. No backend or account is required for this foundation release.

## Project structure

See `docs/ARCHITECTURE.md`.

## License

MIT. See `LICENSE`.
