# Product Specification — HIKARI ./MIRAI

## Identity
- Product: HIKARI ./MIRAI
- Tagline: Words. Knowledge. Imagination.
- Description: Japanese Language & Creative Workspace
- Platform: responsive static web application / PWA direction
- Baseline: 0.1.0

## Product concept
One unified workspace with three connected domains:
1. **EXPLORE** — Japanese language and typography utilities.
2. **LEARN** — Japanese learning from beginner to advanced JLPT-oriented levels.
3. **CREATE** — character design, relationship development, and worldbuilding.

## EXPLORE
- Kana library: Hiragana, Katakana, voiced/semi-voiced kana, yōon, small kana.
- Kanji explorer: readings, meanings, stroke count, and curated level metadata.
- Romaji conversion: kana ↔ romaji with ambiguity notes.
- Furigana helper and Japanese reference dictionary.
- Typography lab: specimen, size, weight, line height, letter spacing, vertical/horizontal writing.
- Text lab: normalization, punctuation, statistics, whitespace cleanup.
- Symbol library and export targets such as TXT, HTML, CSS, PNG.

## LEARN
- JLPT-oriented N5–N1 learning structure.
- Vocabulary, grammar, kanji, reading/listening, lessons, examples, quizzes.
- Flashcards with Again / Hard / Good / Easy and spaced repetition.
- Progress metrics: accuracy, completed lessons, review queue, study time.
- Curriculum content must be sourced, licensed, and editorially validated. Do not imply that a curated list is an official exhaustive JLPT list.

## CREATE
- Character profile builder: identity, name/reading, appearance, personality, background, lifestyle, wardrobe, relationships, timeline, references.
- Advanced tools: personality matrix, wardrobe manager, relationship graph, timeline, worldbuilding, reference board.
- Consistency checks: age/timeline, appearance changes, contradictory attributes, relationship synchronization, duplicates.
- Export targets: Markdown, JSON, HTML, PNG reference sheet, printable profile.

## Shared capabilities
- Shared routing, theme engine, local database, global search, import/export, backup/restore, favorites, recent activity.
- Cross-domain links: check Japanese character names in EXPLORE; use LEARN vocabulary as CREATE inspiration.
- Unique IDs and versioned data schemas.

## v1 boundaries
No mandatory cloud account, cloud sync, collaboration, AI generation, AI tutor, social network, marketplace, or backend service in the initial release.
