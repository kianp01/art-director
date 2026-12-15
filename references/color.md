# Colour

## Source the palette

Palettes invented from nothing drift toward the average: indigo, slate and a gradient. Take colour from somewhere real:

- **Materials in the subject's world:** anodised aluminium, jute, enamel, terrazzo, kraft paper, copper patina, safety vinyl.
- **Print processes:** risograph inks (Fluorescent Pink #FF48B0, Blue #0078BF), cyanotype Prussian blue, thermal receipt, two-colour letterpress, CMYK misregistration, the teletext 8-colour set.
- **Places and hours:** a specific sky at a specific time, a station's tiled wall, a lido, a forest floor.
- **Period references:** Bauhaus primaries, 70s sun-faded packaging, Memphis, art-deco jade and gold.
- **A photograph:** sample 5–7 colours from one strong image from the subject's world, then cut it down to 3.

`references/library.md` has 22 sourced palettes with roles and contrast already checked.

## Structure: dominant, support, accent

- **Dominant (60–75% of the area):** the ground. Commit to white, a deep tone or a *real colour*. A full-bleed orange, green or Klein blue page is the fastest way out of slop.
- **Support (20–35%):** a second field for bands, panels and images.
- **Accent (≤ 5%):** one sharp colour with a **written rule** for where it may appear ("only the live value and the primary button", "only hazards"). An accent used everywhere stops being an accent.
- **Neutrals:** tint them toward the dominant hue. Pure grey (#888) on a warm page looks dead.

**Colour fields reach the edges.** Full-width bands of flat colour feel designed; small coloured cards floating on grey feel templated.

## Write it in tokens, with OKLCH where it helps

```css
:root {
  color-scheme: light dark;
  --bg:     light-dark(#F5F3EE, #0E1A2B);
  --ink:    light-dark(#0A0A0A, #EDEAE3);
  --accent: light-dark(#002FA7, #6C8CFF);
  --muted:  color-mix(in oklch, var(--ink) 60%, var(--bg));
  --line:   color-mix(in oklch, var(--ink) 18%, var(--bg));
  --accent-ink: oklch(from var(--accent) calc(l - 0.25) c h);   /* relative colour syntax */
}
```

- OKLCH is perceptually even: changing L at a fixed C and H gives honest tints and shades. HSL lies, because `hsl(60 100% 50%)` (yellow) is far brighter than `hsl(240 100% 50%)` (blue).
- Use `color-mix(in oklch, …)` for tints, hover states and lines derived from the palette, so everything stays in family.
- `light-dark()` plus `color-scheme` gives both themes from one declaration.

## Dark mode is the same idea at night

- Don't just invert. Choose a **dark colour with a hue** from the concept: forest #11281C, oxblood #2A0E10, ink blue #0E1A2B, jade #0E3B36. Avoid slate-900.
- Lower the chroma of accents slightly; saturated colours vibrate on dark grounds.
- Ink is off-white (#EDEAE3), not #FFF. Use less contrast for large areas of text.
- Images may need a dimming grade (`filter: brightness(.9) contrast(1.05)`).
- Shadows don't read on dark grounds, so use lighter surface steps or hairlines.

## Contrast

- Body text needs ≥ 4.5:1 (WCAG AA) and large text (≥ 24px, or 18.5px bold) needs ≥ 3:1. Aim for 7:1 on body.
- Check the accent *as text*. Many brand oranges and yellows fail on white, so use them as fields with dark text on top instead.
- APCA (WCAG 3 draft) is a better model for dark mode and thin fonts: target Lc 75+ for body text.
- Never put body text over an image without a solid scrim or a solid text block.

## Grading images

Mixed stock photos ruin a palette. Grade everything the same way:

```css
.bw     { filter: grayscale(1) contrast(1.1); }
.duo    { filter: url(#duotone); }                      /* SVG filter: see techniques.md#duotone-halftone */
.tinted { background: var(--accent); }                   /* wrapper */
.tinted img { mix-blend-mode: multiply; filter: grayscale(1) contrast(1.2); }
```

A halftone or dither treatment (canvas) turns any image into part of a print system.

## Gradients done right

Gradients aren't banned. *Default* gradients are. If you use one:

- Make it a **real phenomenon**: a sky at a specific hour, heat (blackbody), depth (bathymetry), metal (hard-stop bands).
- Use **neighbouring hues**, or one hue across lightness. Distant hues go muddy in sRGB, so interpolate in OKLCH: `linear-gradient(in oklch, …)`.
- Use **hard stops** for print and metal effects: `linear-gradient(#C8D0D9 0 48%, #8A96A3 48% 52%, #E6EBF0 52%)`.
- Add **grain** on top to kill banding (techniques.md#grain).
- Never use it as the brand colour, on text, or blurred behind the hero as atmosphere.

## Anti-patterns

- An indigo, violet or purple gradient as the brand.
- Tailwind default colours as brand colours.
- Neon glows on dark slate.
- Pastel everything with no anchor colour.
- Accent sprinkled on icons, links, borders, badges and buttons all at once.
- Second-order: cream + rust + serif; black + neon green; Swiss white + a timid red.
