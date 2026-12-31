# Changelog

## [0.4.0] — 2026-12-31
### Added
- Indonesian interface, lesson content, and kanji meanings (draft); English stays available
- Flashcards with spaced repetition (Again / Hard / Good / Easy), 10 new cards a day
- Study stats: reviews, streak, minutes, cards learned, 7-day history and forecast
- Progress backup now includes flashcards; 0.3.0 backups still load

### Fixed
- The quiz "Next" button was visible before an answer was chosen (0.3.0)

## [0.3.0] — 2026-12-31
### Added
- Learn domain: 10 draft N5 lessons (100 words with examples, 20 grammar points)
- Quizzes (meaning, reading, word, fill-the-blank), pass mark 80%, mistake practice
- Local progress with JSON backup and restore
- Listen buttons using the device's Japanese voice, when one exists

## [0.2.0] — 2026-12-31
### Added
- Explore tools: kana library, starter kanji explorer (draft data), romaji converter,
  furigana helper, typography lab with TXT/HTML/CSS/PNG export, text lab, symbol library
- HIKARI `▸_` logo and favicon
- Hikari Dark (new default) and Hikari Light themes
- Unit tests (`node --test tests/*.test.js`)

### Changed
- Night Bloom and Soft Sakura are now optional themes; a saved 0.1.0 choice is kept
- ES modules replaced by ordinary deferred scripts

### Fixed
- Navigation and theme toggle did not work when `index.html` was opened from disk
- Settings button in the sidebar did not navigate
## [0.1.0] — 2026-12-31
### Added
- Initial HIKARI ./MIRAI foundation
- Responsive dashboard and domain navigation
- Light and Dark theme switch
- Modular project structure and planning documentation
