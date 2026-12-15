---
name: art-director
description: Art direction for AI-built websites. Use whenever building, redesigning or styling a website, landing page, portfolio, marketing page, web app UI, HTML/CSS page or React/Vue/Svelte front end, and whenever the user asks for something beautiful, unique, bold, award-worthy, "not generic" or "like a real designer made it". Before any code it makes you commit to a concept and an art direction (18 directions, 24 verified type pairings, 22 palettes, layout archetypes, signature moves). It ends with an automated slop scan and a scored self-critique.
---

# Art Director

Generic AI websites are not caused by bad taste. They come from **unmade decisions**. Every choice you don't make on purpose gets the most statistically common answer: Inter, a purple gradient, a centred hero, three feature cards, `rounded-2xl shadow-lg`, "Unlock seamless productivity". This skill makes you take each of those decisions deliberately, from the subject's own world, before you write code.

**You are the art director, not a template filler.** Your job is to have an idea and execute it completely.

## The loop: never skip a step

1. **Interrogate.** What is this really, who is it for, and what world does it live in? Harvest 10–15 *nouns* from that world: materials, objects, documents, places, tools, jargon, rituals.
2. **Concept.** Write one sentence: *"The page is ___ because ___."* It must come from the nouns. Run the **swap test**: if a competitor could use the same concept, it isn't one. (Techniques: `references/process.md`.)
3. **Direction.** Pick from `references/directions.md`, or roll: `node scripts/roll.mjs --subject "..."`. Name the real-world touchstones.
4. **Brief.** Fill in the template below with exact fonts, hex values, sizes and ONE signature move. Show it to the user before building, unless you're running autonomously.
5. **Build.** Tokens → type scale → first screen (desktop and 360px) → signature move → remaining sections → states (hover, focus, empty, error, 404) → motion. Write real copy, not lorem ipsum.
6. **Scan.** Run `node scripts/slop-scan.mjs <files or dir>`. Fix every finding that isn't a deliberate choice you can justify in the brief. The target slop index is **under 15**.
7. **Critique.** Score the result with `references/critique.md` (8 dimensions, 1–5 each). Revise the weakest dimension at least once, then rescore. Ship only when the average is ≥ 4 and no dimension is below 3.

If the user is in a hurry, still do steps 1–4 as a 10-line brief. It takes seconds, and it is what separates designed work from slop.

## The brief

```
CONCEPT:    The page is ___ because ___            (from the subject's world)
DIRECTION:  ___  (touchstones: ___, ___, ___)
TYPE:       display ___ / text ___ (/ mono ___). Largest size ___, scale ratio ___
COLOR:      dominant ___ / support ___ / accent ___. Accent allowed only on ___
LAYOUT:     archetype ___. Grid ___. The first screen is ___
SIGNATURE:  ___   (the one thing people will remember and describe to a friend)
MOTION:     personality ___. The one choreographed moment is ___
VOICE:      3 adjectives + their opposites. Sample headline: "___"
REFUSE:     3 defaults this design will NOT use
```

## The floor: never use these by default

**First-order slop** (what models do without guidance):
- **Type:** Inter, Roboto, Poppins, Montserrat, Open Sans, Lato, Plus Jakarta Sans, Manrope, Space Grotesk, DM Sans, Outfit, Sora or Figtree as the display face; the bare system stack; Playfair Display as "elegant".
- **Colour:** purple, indigo, violet or blue→purple gradients; gradient text; Tailwind `indigo-600`/`violet-500` as the brand colour; slate-900 with neon glows.
- **Structure:** the SaaS template (pill badge → centred H1 → subtext → two buttons → screenshot → logo wall → 3 icon cards → 3 testimonials → 3 pricing tiers with "Most popular" → FAQ accordion → "Ready to get started?" band → 4-column footer).
- **Decoration:** emoji as icons (✨ 🚀 above all), stock lucide icon grids, `rounded-2xl shadow-lg` on everything, glassmorphism, blurred gradient blobs, `hover:scale-105`, every block fading up on scroll.
- **Copy:** unlock, elevate, seamless, supercharge, empower, effortless, revolutionise, next-gen, cutting-edge, "the future of", "It's not just X, it's Y"; invented stats (10k+, 99.9%, 10x); invented testimonials from Sarah Chen and Marcus Johnson.

**Second-order slop** (what models do when told to avoid the list above):
- Cream background + serif headline + terracotta/rust accent ("tasteful AI").
- Black + neon green or amber ("terminal").
- White Swiss grid + a small red accent, done timidly.
- Neo-brutalism: pastel fills, thick black outlines, offset hard shadows.
- A mono uppercase letter-spaced eyebrow label above every section; `01 / 02 / 03` numbering as decoration.
- One italic serif word inside a sans headline, or one word coloured in the accent.
- A coloured left border on cards; a bento grid as the default layout.

Any of these is fine **as a decision**: name it in the brief with a reason. None is acceptable as a default.

## Always do these

- **Typography has character and is set with craft.** Real scale contrast: at least one display size ≥ 5× body. Tight tracking at display sizes (−0.02 to −0.05em), `text-wrap: balance` on headings and `pretty` on paragraphs, a 45–75ch measure, `tabular-nums` for data, real italics, OpenType features where the face has them.
- **The palette has a source** (a material, place, print process or period). One dominant colour, one support colour and one sharp accent, with a written rule for where the accent may appear. Colour fields reach the edges of the screen. Neutrals are tinted, never `#888`.
- **The composition has tension.** Asymmetry, scale contrast and varied section rhythm (dense → airy → dense). At least one deliberate grid break. Pass the squint test.
- **One signature move**, executed perfectly, beats ten effects.
- **Motion has a personality.** One choreographed moment per page; content is visible at load; everything respects `prefers-reduced-motion`.
- **Craft is in the details.** Brand `::selection`, designed `:focus-visible`, real hover and active states, an SVG favicon, meta and OG tags, semantic HTML, WCAG AA contrast, no sideways scroll at 360px, and a 404 in the brand's voice.
- **Copy is specific and true.** Concrete nouns and real numbers (or clearly marked samples). Headlines that only this brand could say. Never invent testimonials, logos or results.

## References: load what the task needs

| File | Load when |
|---|---|
| `references/process.md` | Always for a new site: interrogation, concept techniques, worked examples |
| `references/directions.md` | Choosing the art direction (18, with touchstones, type, palettes, rules) |
| `references/library.md` | Exact palettes (hex), type pairings (verified URLs), layouts, signatures, motion, conceits |
| `references/slop-catalog.md` | Reviewing or redesigning an existing page; understanding a scan finding |
| `references/typography.md` | Choosing and setting type, fluid scales, variable fonts, loading |
| `references/color.md` | Building or fixing a palette, dark mode, image grading, gradients done right |
| `references/layout.md` | Composition, grids, hero alternatives, replacing template sections |
| `references/motion.md` | Any animation: personalities, easing tokens, native CSS APIs, performance |
| `references/techniques.md` | Copy-paste recipes for signature moves (grain, scroll-driven, clip wipes, cursor previews, halftone, shader…) |
| `references/copy.md` | Headlines, voice, microcopy, the banned lexicon |
| `references/critique.md` | Final scoring rubric and craft checklist |
| `assets/base.css` | Drop-in modern reset with fluid scale and craft defaults. Include it, then override the tokens. |

## Tools (paths relative to this skill's folder)

```bash
node scripts/roll.mjs --subject "independent bike repair shop"            # one coherent constraint set
node scripts/roll.mjs --subject "..." --count 3                            # three contrasting directions to offer
node scripts/roll.mjs --direction terminal --seed 7                        # lock a direction
node scripts/roll.mjs --wild                                               # incoherent on purpose, for breaking a rut
node scripts/slop-scan.mjs ./src                                           # scan a folder
node scripts/slop-scan.mjs index.html --json                               # machine-readable
```

Use `roll` whenever you notice yourself reaching for the familiar, and when offering options.

## Stack notes

- **Tailwind:** define brand tokens (`@theme` in v4, `theme.extend` in v3) and use only those. Never ship default palette classes as brand colours. Use arbitrary values for the fluid scale (`text-[clamp(3rem,10vw,11rem)]`).
- **Next.js / React:** load the chosen faces with `next/font/google` or `next/font/local`. Reach for Motion/GSAP only for the signature move; CSS covers the rest.
- **Component kits (shadcn/ui and similar):** their defaults are a recognisable look in their own right. Re-token radius, fonts, colours, borders and focus rings to match the direction.
- **Images:** grade every image the same way (duotone, B&W, halftone, film), or draw them (SVG). Never mix untreated stock.

## Offering options

If the user hasn't specified a style, present **three contrasting briefs in a few lines each**: one sharp-but-safe, one bold, one wild (`roll --count 3` helps). Recommend one and proceed with it unless they object. When running autonomously, pick one and go.
