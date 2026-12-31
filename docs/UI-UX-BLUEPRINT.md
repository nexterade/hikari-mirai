# UI/UX Blueprint

## Direction
Modern Japanese Creative Workspace × restrained anime aesthetic. It should feel like professional creative software, not an anime game.

## Themes
Default: Hikari Dark / Hikari Light (HIKARI green). Optional:

### Night Bloom
- Background: `#17151F`
- Surface: `#24202E`
- Primary: `#D6A4E8`
- Sakura: `#F1A6C5`
- Mint: `#A8D5C5`
- Text: `#F7F3FA`
- Muted: `#BFB5C9`
- Border: `#3B3445`

### Soft Sakura
- Background: `#F8F5FA`
- Surface: `#FFFFFF`
- Primary: `#A66BC5`
- Sakura: `#E99AB9`
- Mint: `#82B9AA`
- Text: `#292333`
- Muted: `#766C7E`
- Border: `#E8E0EF`

## Typography
- Roboto: interface and headings.
- Noto Sans JP: Japanese glyphs and Japanese content.
- Fira Mono: technical labels, metadata, and versioning.
- Optional Japanese display face can be introduced later with performance and licensing review.

## Layout
- Desktop: collapsible sidebar, sticky header, flexible content, split-panel editors.
- Mobile: compact top bar, drawer navigation, full-screen editor, touch-friendly controls.
- Navigation domains: Overview, Explore, Learn, Create, Settings.

## Visual rules
- Domain-specific accents; consistent contrast.
- Anime artwork limited to mascot, onboarding, empty states, and about surfaces.
- Avoid full-page image backgrounds.
- Respect reduced-motion preferences.
- Use consistent spacing, radii, borders, and restrained transitions.

## Core screens
- Dashboard: quick access, learning progress, due reviews, recent characters/activity.
- Explore: category navigation, search, grid, detail inspector, copy and preview.
- Learn: level selector, lesson cards, progress, practice, review queue.
- Create: project selector, character list, structured editor, reference area.
- Character editor: Overview, Identity, Appearance, Personality, Background, Wardrobe, Relationships, Timeline, References.
- Settings: theme and data management.

## Interaction
- Navigation updates the active route and page.
- Theme preference persists locally.
- Domain cards navigate to their workspace.
- Future data editors should autosave safely and provide explicit export/backup actions.
