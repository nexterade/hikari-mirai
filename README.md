# ▸_ HIKARI ./MIRAI

**Words. Knowledge. Imagination.**

HIKARI ./MIRAI is a Japanese Language & Creative Workspace that brings language utilities, Japanese learning, and character/worldbuilding creation into one responsive web application.

## v0.2.0 — Explore Release

Included:
- Kana library, romaji converter, furigana helper, typography lab, text lab, symbols
- Starter kanji explorer (draft data, not yet checked against a dictionary)
- Four themes, saved on this device
- Responsive shell with EXPLORE / LEARN / CREATE navigation

Not yet implemented:
- Japanese dictionary and curated JLPT curriculum
- Lessons, spaced repetition, character studio and worldbuilding
- Full import/export, backup and offline (service worker) support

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
