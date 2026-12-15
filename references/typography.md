# Typography

Type is most of a website. If you get the type right, a page with no images can still look designed. If you get it wrong, nothing else will save it.

## Choosing

1. **Look at the lettering in the subject's world.** Railway signage (condensed grotesk), pharmacy labels (clinical grotesk), old book spines (old-style serif), shipping crates (stencil), arcade cabinets (pixel and chrome), fashion magazines (Didone). Choose type that *belongs* there.
2. **Use few families, each in a clear role.** One display face plus one text face is the norm. A single superfamily is often stronger. Add a mono only for data, code or labels.
3. **Contrast, not conflict.** Pair a characterful display face with a quiet text face. Two loud faces fight. Two quiet ones are slop.
4. **Check the character set:** real italics, tabular figures, the weights you need, and language support.

### Free sources with real character

- **Google Fonts.** Huge, but go past the top 50. The verified pairings in `references/library.md` are a good start.
- **Fontshare** (ITF, free for commercial use): Clash Display, Zodiak, Switzer, General Sans, Gambetta, Boska, Cabinet Grotesk, Sentient, Erode, Tanker, Panchang. CSS: `https://api.fontshare.com/v2/css?f[]=clash-display@400,600&display=swap`.
- **Velvetyne** (velvetyne.fr, OFL): experimental faces like Basteleur, Ouroboros, Karrik, Terminal Grotesque, Sligoil, Mess.
- **Collletttivo**, **uncut.wtf**, **usemodify.com**, **Open Foundry**, **Badass Libre Fonts by Womxn**, **The League of Moveable Type**.
- **Fontsource** (`@fontsource/*` on npm) for self-hosting any Google or open font in a bundler.

### Good faces that have become AI tells

These are well designed, which is why models overuse them. Avoid them as defaults: Inter, Space Grotesk, DM Sans, Manrope, Plus Jakarta Sans, Outfit, Sora, Figtree, Poppins, Montserrat, Playfair Display, Bricolage Grotesque, and Instrument Serif used as one italic word. Syne and Fraunces are heading the same way.

## Scale

Use a **fluid scale** with `clamp()` so type grows with the viewport and needs no breakpoints:

```css
:root {
  --step--1: clamp(0.83rem, 0.79rem + 0.2vw, 0.97rem);
  --step-0:  clamp(1rem, 0.95rem + 0.24vw, 1.16rem);    /* body: 16→18.5px */
  --step-1:  clamp(1.25rem, 1.15rem + 0.46vw, 1.56rem);
  --step-2:  clamp(1.56rem, 1.38rem + 0.83vw, 2.11rem);
  --step-3:  clamp(1.95rem, 1.64rem + 1.4vw, 2.85rem);
  --step-4:  clamp(2.44rem, 1.93rem + 2.28vw, 3.84rem);
  --step-5:  clamp(3.05rem, 2.24rem + 3.6vw, 5.18rem);
  --step-display: clamp(3.5rem, 1rem + 11vw, 13rem);    /* the poster size */
}
```

- **Contrast creates hierarchy.** Put tiny captions next to colossal headlines. The middle sizes are where hierarchy goes to die: use few of them.
- **Fit a word to a container's width** with container query units: `.fit { container-type: inline-size } .fit h1 { font-size: 19cqi }`. Tune the number per word, or measure in JS: `scale = container.clientWidth / el.scrollWidth`.

## Setting

| Property | Display (≥ 48px) | Body | Small labels |
|---|---|---|---|
| line-height | 0.85–1.05 | 1.45–1.65 | 1.2–1.4 |
| letter-spacing | −0.02 to −0.05em | 0 | +0.01 to +0.04em (caps: +0.06–0.1em) |
| measure | short: 2–6 words per line | 45–75ch | — |

```css
h1, h2, h3 { text-wrap: balance; font-kerning: normal; }
p, li      { text-wrap: pretty; max-width: 68ch; hanging-punctuation: first last; }
body       { font-synthesis: none; font-optical-sizing: auto; -webkit-font-smoothing: antialiased; }
.num       { font-variant-numeric: tabular-nums lining-nums; }
.prose     { font-variant-numeric: oldstyle-nums proportional-nums; }
abbr, .caps{ font-variant-caps: all-small-caps; letter-spacing: 0.04em; }
.dropcap::first-letter { initial-letter: 3; margin-right: 0.08em; } /* with a float fallback where unsupported */
```

`font-synthesis: none` stops browsers inventing fake bold and italic. Load the real styles instead.

### Microtypography that signals care

- Use real quotes and apostrophes: “ ” ‘ ’, not " '.
- Use an en dash for ranges (9–5) and the multiplication sign for dimensions (1920 × 1080).
- Use a non-breaking space between a number and its unit (`12&nbsp;kg`) and in names you don't want split.
- Use … not ..., and the proper symbols: ° ′ ″ № §.
- Avoid widows in headings (`text-wrap: balance`) and orphans in paragraphs (`pretty`).
- Use small caps for acronyms in running text.
- Use tabular numerals in tables, prices, timers and anything that updates.

## Variable fonts

Axes are a design material, not just a file-size saving.

```css
.wide { font-variation-settings: "wdth" 125, "wght" 900; }
.morph { font-variation-settings: "wdth" var(--w, 100), "wght" var(--g, 400); transition: font-variation-settings .5s cubic-bezier(.2,0,0,1); }
.morph:hover { --w: 62; --g: 900; }
```

- Registered axes have CSS properties of their own: `font-weight` (wght), `font-stretch` (wdth), `font-style: oblique 10deg` (slnt), `font-optical-sizing` (opsz). Prefer them where they exist.
- Custom axes (Fraunces SOFT/WONK, Recursive CASL/MONO) need `font-variation-settings`. Request them in the Google Fonts URL; `references/library.md` has verified URLs.
- Faces worth animating: Anybody (wdth 50–150), Archivo (wdth 62–125), Fraunces (SOFT, WONK, opsz), Recursive (CASL, MONO, slnt), Handjet, Martian Mono (wdth), Big Shoulders (opsz), Mona Sans (wdth 75–125).

## Type as image

- **Crop it:** let the headline bleed off the viewport edge (`margin-left: -0.06em; white-space: nowrap; overflow: clip` on the parent).
- **Set it vertically:** `writing-mode: vertical-rl` (reads top to bottom). For bottom to top: `writing-mode: vertical-rl; rotate: 180deg`.
- **Outline it:** `color: transparent; -webkit-text-stroke: 1.5px currentColor`.
- **Put it on a path:** SVG `<textPath>` along a wave or circle.
- **Fill it with an image:** `background: url(...) center/cover; background-clip: text; color: transparent` (an image or texture, not a purple gradient).
- **Stack and lock it up:** several lines at different weights and widths, aligned to one edge, as a logo-like block.
- **Mix registers:** the same word in two faces, or a giant numeral beside small text.

## Loading

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,200..800;1,6..72,200..800&display=swap">
```

- Use `display=swap` for text and consider `optional` for decorative display faces.
- Self-host with woff2 and `unicode-range` subsets for performance.
- Cut layout shift with a metric-matched fallback: `@font-face { font-family: "Display Fallback"; src: local("Arial"); size-adjust: 96%; ascent-override: 92%; }`. `next/font` does this automatically.
- Preload only the one file needed for the first screen.

## Fallbacks

Always end with a sensible generic family: serif faces → `Georgia, "Times New Roman", serif`; sans → `system-ui, -apple-system, "Segoe UI", sans-serif`; mono → `ui-monospace, "SF Mono", Menlo, Consolas, monospace`.
