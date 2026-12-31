# Data Schema — Initial Proposal

All persisted records should carry a stable `id`, `schemaVersion`, `createdAt`, and `updatedAt` where applicable. Use ISO-8601 timestamps.

## Proposed IndexedDB stores
- `settings`
- `lessons`
- `vocabulary`
- `grammar`
- `kanji`
- `flashcards`
- `reviews`
- `progress`
- `characters`
- `relationships`
- `timelines`
- `worlds`
- `locations`
- `references`
- `projects`

## Example records

### Character
```json
{
  "id": "char_<uuid>",
  "schemaVersion": 1,
  "name": "Example Character",
  "nameJa": "",
  "reading": "",
  "identity": {},
  "appearance": {},
  "personality": {},
  "background": {},
  "wardrobe": [],
  "relationshipIds": [],
  "timelineIds": [],
  "referenceIds": [],
  "createdAt": "2026-12-31T00:00:00.000Z",
  "updatedAt": "2026-12-31T00:00:00.000Z"
}
```

### Vocabulary
```json
{
  "id": "vocab_<uuid>",
  "schemaVersion": 1,
  "term": "未来",
  "reading": "みらい",
  "meaning": "future",
  "level": "N4",
  "tags": [],
  "source": "",
  "createdAt": "2026-12-31T00:00:00.000Z",
  "updatedAt": "2026-12-31T00:00:00.000Z"
}
```

## Data integrity
- Never reuse IDs.
- Validate imported JSON before writing.
- Keep schema migrations explicit and versioned.
- Preserve unknown fields during roundtrip where feasible.
- Dataset provenance and licensing must be recorded.
