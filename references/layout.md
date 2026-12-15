# Layout & composition

## Kill the centred stack

The default first screen (pill, centred H1, subtext, two buttons, screenshot) is the most recognisable template on the web. Start from an archetype instead (full list in `references/library.md`):

| Archetype | First screen |
|---|---|
| Type as image | The headline at 14–25vw, bleeding off an edge, and nothing else but a tiny caption in a grid corner |
| Editorial spread | A 7-column image, a 4-column text column offset by one, a caption with a figure number |
| Index list | A typographic table of items; the image follows the cursor on hover |
| Split sticky | A pinned title or image on one side; content scrolls past on the other |
| Specimen / plate | One large object with leader-line callouts and a figure number |
| The page is a document | A ticket, receipt, chart, manual or label as the layout system |
| Live product as hero | The real, working product, interactive, under a modest title |
| Front page | A masthead, dateline and columns with column rules |
| Spatial canvas | A pannable map, desk or wall, with sections as places |
| One-screen object | One interactive toy or instrument and nothing else |

## Grids

Build a real grid and then place things *asymmetrically* on it.

```css
.grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: clamp(1rem, 2vw, 2rem);
  padding-inline: max(1rem, 4vw);
}
.headline { grid-column: 1 / 10; }
.intro    { grid-column: 8 / 13; align-self: end; }
.caption  { grid-column: 1 / 4; }
@media (max-width: 700px) { .grid > * { grid-column: 1 / -1; } }
```

**Breakout grid** (a content column with full-bleed escapes):

```css
.page {
  display: grid;
  grid-template-columns:
    [full-start] minmax(1rem, 1fr)
    [wide-start] minmax(0, 8rem)
    [content-start] minmax(0, 68ch) [content-end]
    minmax(0, 8rem) [wide-end]
    minmax(1rem, 1fr) [full-end];
}
.page > *     { grid-column: content; }
.page > .wide { grid-column: wide; }
.page > .full { grid-column: full; }
```

- `grid-template-areas` makes a composition readable and easy to rearrange per breakpoint.
- `subgrid` keeps nested content (card titles, prices) aligned across siblings.
- `@container` queries let components adapt to their slot instead of the viewport.

## Composition principles

- **Asymmetry creates tension.** Hang content from the top-left of grid fields and leave deliberate voids. Balance a huge element with a small dense one.
- **Scale contrast** applies to elements as well as type: a full-bleed image next to a postage-stamp one.
- **Rhythm:** vary sections in height, density, alignment and colour (dense → airy → full-bleed colour → dense). Identical `py-24` sections in a column are a template.
- **Break the grid once, on purpose:** an image crossing a column rule, a headline overlapping a photo, a rotated sticker. It reads as intentional because everything else is aligned.
- **Edges:** let things touch or crop at the viewport edge. Floating everything in a centred `max-w-7xl` box is the default.
- **Proximity:** related things close together, unrelated things far apart. Spacing carries meaning, so don't apply one gap value everywhere.
- **Squint test:** blur your eyes. You should see one dominant element, a clear path and distinct groups.

## Replace template sections with concept-native ones

| Template section | Ask instead | Examples |
|---|---|---|
| 3 icon feature cards | How would *this world* list capabilities? | An annotated diagram with callouts, a legend, a spec table, a manual's numbered parts list, one feature per screen with a live demo |
| Logo wall | Is anything here true? | Real clients as a typeset list, a press-clippings collage, or omit it |
| 3 testimonials | Do we have one real quote? | One quote set enormous with attribution, a letter, a guestbook |
| 3-tier pricing | What's the native form of a price here? | A receipt, a menu, a tariff table, a dial, one honest price |
| FAQ accordion | Where do these questions arise? | Sidenotes beside the relevant content, a Q&A interview |
| CTA band | How does this world end? | A ticket stub to tear off, the last page of the manual, a signature line |
| 4-column footer | What's a footer in this world? | A colophon (fonts, credits, coordinates), a giant wordmark, a chart's margin data |

## Navigation

- **Alternatives to the standard top bar:** an index list, a vertical edge nav, corner labels (one link in each corner), a transit-line diagram, folder-divider tabs, a table of contents that *is* the homepage.
- Keep it findable: the visitor should locate navigation in under 2 seconds on any screen.
- Use a sticky header only if it earns its space. A thin bar with scroll progress is often enough.

## Mobile is its own composition

- Don't just stack columns. Re-compose: change the type scale, move the signature element, and use horizontal scroll-snap rows for collections.
- Test at 360px: no sideways page scroll, tap targets of at least 44px, inputs at 16px or larger (iOS zooms below that).
- Fix hover-only interactions: `@media (hover: none)` gets a tap or always-visible alternative.
- Use `svh`/`dvh` instead of `vh` for full-height sections.
