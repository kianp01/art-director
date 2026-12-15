# Critique

Score honestly. The goal is not to award yourself a 4. It is to find the weakest dimension and fix it.

## Rubric: 8 dimensions, 1–5 each

| # | Dimension | 1 | 3 | 5 |
|---|---|---|---|---|
| 1 | **Concept** | No idea; a template | A theme applied as decoration (colours and fonts "about" the subject) | An idea that dictates layout, type, interaction and copy; you can state it in one sentence |
| 2 | **Distinctiveness** | Could be any company (fails the swap test) | Recognisable style, but a familiar one | Fails no tests: swap, thumbnail and mute all point to this subject only |
| 3 | **Typography** | Default faces, timid scale | Good faces, competent setting | Type with character, dramatic scale contrast and fine microtypography; type works as image |
| 4 | **Colour** | Default palette or gradient | Coherent but safe | Sourced palette, committed fields, an accent with a rule, a dark mode that's the same idea at night |
| 5 | **Composition** | Centred stack, uniform sections | Grid-aligned, some variety | Tension, asymmetry and rhythm, plus one deliberate grid break; passes the squint test |
| 6 | **Signature & motion** | None, or fade-ups everywhere | Some nice effects, no focus | One memorable signature, executed perfectly; motion with one personality |
| 7 | **Copy** | Banned lexicon, invented claims | Clear but generic | Specific, true and in a distinct voice; headlines only this brand could say |
| 8 | **Craft** | Broken at 360px, no focus states | Works and is accessible | Every state designed: focus, hover, selection, empty, error, 404; AA contrast; reduced motion; fast |

**Ship when** the average is ≥ 4.0, no dimension is below 3, and `slop-scan` is under 15.

## Protocol

1. Run `node scripts/slop-scan.mjs <path>`. Fix findings or justify them in the brief.
2. Write the 8 scores with **one sentence of evidence each**.
3. For every score below 4, write **one concrete fix** (not "improve typography" but "drop the h2 size from step-4 to step-2 so the display size has room to dominate").
4. Implement the two highest-impact fixes.
5. Rescore. Repeat once if needed.

## The tests

- **Swap:** put a competitor's logo on it. Does it still work? (It shouldn't.)
- **Thumbnail:** view a 200px-wide screenshot. Is it distinct and recognisable?
- **Squint:** blur your eyes. Is there one dominant element and a clear path?
- **Mute:** hide all the text. Does the subject still come through?
- **Studio:** would a good studio put this in its portfolio?
- **360px:** no sideways scroll, and readable, deliberate composition.
- **Keyboard:** tab through everything. Is focus always visible, is the order logical, and can you reach the signature interaction?
- **Reduced motion:** turn it on. Does everything still make sense?
- **No JS / slow network:** is the content still there?

## Craft checklist

**Type**
- [ ] A display face with character, loaded properly, with fallbacks
- [ ] One display size ≥ 5× body
- [ ] Display tracking tightened and line-height ≤ 1.05
- [ ] `text-wrap: balance` on headings, `pretty` on paragraphs
- [ ] Measure 45–75ch
- [ ] `tabular-nums` on numbers that align or update
- [ ] Real quotes, dashes and symbols; no faux bold or italic

**Colour**
- [ ] The palette has a named source
- [ ] An accent rule exists and is followed
- [ ] Body contrast ≥ 4.5:1 (aim for 7:1)
- [ ] Dark theme designed, or deliberately single-scheme with `color-scheme` set
- [ ] Neutrals tinted to the palette

**Layout**
- [ ] The first screen is not a centred stack (or the centring is a documented decision)
- [ ] Section rhythm varies
- [ ] At least one deliberate grid break
- [ ] Mobile composed, not just stacked
- [ ] No horizontal page scroll at 360px

**Interaction**
- [ ] `:focus-visible` styled in brand colours
- [ ] `::selection` styled
- [ ] Hover states belong to the direction (not scale-105)
- [ ] Touch alternatives for hover-only features
- [ ] Tap targets ≥ 44px, inputs ≥ 16px

**Motion**
- [ ] One choreographed moment
- [ ] Content visible at load
- [ ] `prefers-reduced-motion` respected, with a still alternative for the signature
- [ ] Infinite loops pause off-screen or when the tab is hidden

**Content & meta**
- [ ] No invented testimonials, stats or logos; sample content marked once
- [ ] No banned lexicon
- [ ] Buttons say what happens
- [ ] `<title>`, meta description, OG image/tags, SVG favicon, `lang` attribute
- [ ] A 404 in the brand's voice (if multi-page)
- [ ] Semantic landmarks (`header`, `main`, `nav`, `footer`), alt text, heading order
