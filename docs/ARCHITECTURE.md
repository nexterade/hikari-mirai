# Architecture

## Baseline stack
- Vanilla HTML, CSS, and JavaScript. Ordinary deferred scripts under `window.Mirai`
  (ES modules are blocked when the page is opened from disk).
- Static hosting compatible with GitHub Pages.
- No framework or build step required in the foundation.
- Browser-native APIs.

## Planned storage
- IndexedDB: structured learning, character, project, and relationship data.
- LocalStorage: small preferences such as theme.
- Cache Storage + service worker: offline application assets.
- JSON: portable backup and restore format.

## Planned modules
- `src/core`: router, app lifecycle, events, state, database, services, validators.
- `src/modules/explore`: kana, kanji, romaji, furigana, typography, text tools.
- `src/modules/learn`: curriculum, lessons, vocabulary, grammar, quiz, review.
- `src/modules/create`: character profiles, relationships, timelines, worldbuilding.
- `src/shared`: reusable UI, formatters, search, export/import.
- `src/data`: curated datasets and metadata.

## Release sequence
- 0.1.0 Foundation and UI shell.
- 0.2.0 Explore tools.
- 0.3.0 Learning engine.
- 0.4.0 Spaced repetition and learning analytics.
- 0.5.0 Character Studio.
- 0.6.0 Creative intelligence and worldbuilding.
- 0.7.0 Unified integration, backup, PWA/offline.
- 0.8.0 QA and hardening.
- 1.0.0 stable release.

## Quality gates
Validate navigation, theme persistence, responsive layout, keyboard access, data persistence, export/import roundtrip, offline behavior, and browser compatibility before claiming completion.
