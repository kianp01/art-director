# Process: from subject to concept to brief

## Why AI websites look the same

A language model writes the most probable continuation. The most probable landing page is the average of millions of SaaS templates: a centred hero, an indigo gradient, Inter, three feature cards. Every decision left unspecified collapses to that average. So does every vague instruction ("make it modern", "make it pop").

The fix is not a better adjective. It is **making decisions early, explicitly and specifically**, and deriving them from the subject rather than from the web's average. Specific inputs produce specific outputs.

## Step 1: Interrogate the subject

Answer these in a few words each, even if you have to infer:

1. **What is it, literally?** (Not "a platform": "a queue monitor for Sidekiq and Celery".)
2. **Who is it for, and what else do they look at?** The magazines, tools, places and objects of their daily life. A carpenter looks at tape measures and lumber stamps; a DJ looks at Rekordbox waveforms and flyers.
3. **What world does it live in?** Its materials, documents, tools, places, rituals and jargon.
4. **What is the one thing a visitor must understand or do?**
5. **What's the temperature?** (Dry and exact? Warm and loud? Quiet and expensive?)
6. **What do the competitors look like?** That is what you must not look like.

### The noun harvest

List 10–15 concrete nouns from the subject's world. This is the raw material for the whole design: palette, type, layout, texture, signature and copy all come from here.

> **Subject:** a sourdough bakery that opens at 7am.
> **Nouns:** flour sacks (printed jute), proofing baskets (spiral marks), scoring patterns, crumb structure, oven thermometer, 4am, hydration %, baker's percentages, chalkboard, paper bags with a stamp, scales in grams, the bell over the door, the queue outside.
>
> **What falls out:** a palette from flour, crust and the stamp ink. A layout from a baker's percentage table. A signature from the real "oven's on" status (time-aware: *"Second bake out at 11:40"*). Texture from scoring patterns as section dividers. Copy that uses hydration numbers and real loaf names.

## Step 2: Find the concept

A concept is one sentence that **dictates decisions**. *"Clean and modern"* is not a concept; *"the page is the baker's handwritten order sheet"* is, because it tells you the type, the layout, the texture and the interactions.

### Five ways to generate one

1. **The native object.** The page *is* an object from the subject's world: a ticket, receipt, manual, chart, label, menu, timetable, or specimen sheet. Its conventions become your layout system. (`library/conceits.json` has 36 prompts.)
2. **The exaggerated truth.** Take the product's real core property to an extreme. A fast product: the whole page is visible at once, no scrolling. A precise product: everything is measured and labelled to the pixel. A private product: content is redacted until you hover.
3. **The borrowed medium.** Dress the subject in the medium of an adjacent world. A law firm set like a typeset legal brief with margin numbers. A synth company whose page is a patch bay you can rewire. A queue monitor drawn as a nautical depth chart.
4. **The data as the image.** The subject's own data is the hero artwork: a running club's real route lines, a weather service's live isobars, a bookshop's shelf as spines generated from real titles.
5. **The productive contradiction.** Pair the subject with an unexpected but defensible register: a pension fund as a calm almanac, a hardcore techno label as a Swiss museum catalogue. Use with care: it has to serve the audience.

### The concept tests

- **Specific:** it names a real thing, not a mood.
- **Swap test:** put a competitor's name on it. Does it still work? If yes, start again.
- **Generative:** it implies at least four decisions (type, colour, layout, interaction) without further thought.
- **Buildable:** you can execute it fully in the stack and time available. A modest concept executed completely beats an ambitious one half-built.
- **Serves the reader:** the visitor can still find what they came for in under five seconds.

## Step 3: Choose the direction

Directions (`references/directions.md`) are coherent aesthetic systems with real touchstones. Choose the one whose world overlaps your concept, then **bend it toward the concept**. The concept is the master and the direction is the toolkit.

When you're stuck or keep landing on the same look, roll: `node scripts/roll.mjs --subject "..."`. Treat the roll as provocation. Keep what fits and swap what doesn't. Any swap must be *more* specific than what it replaces.

## Step 4: Write the brief

```
CONCEPT:    The page is ___ because ___
DIRECTION:  ___  (touchstones: ___)
TYPE:       display ___ / text ___ (/ mono ___). Largest size ___, ratio ___
COLOR:      dominant ___ / support ___ / accent ___. Accent allowed only on ___
LAYOUT:     archetype ___. Grid ___. The first screen is ___
SIGNATURE:  ___
MOTION:     personality ___. The one choreographed moment is ___
VOICE:      3 adjectives + opposites. Sample headline: "___"
REFUSE:     3 defaults this design will NOT use
```

The REFUSE line matters. Naming the three defaults you are most likely to fall into (for example "centred hero, card grid, fade-ups") makes you much less likely to produce them.

## Step 5: Build in this order

1. **Tokens:** colours, font stacks, fluid type scale, spacing, easing (start from `assets/base.css`).
2. **Type specimen:** render every text style on one test page and fix the scale before any layout.
3. **First screen at 1440px and at 360px.** It has to work at both before you continue.
4. **The signature move**, built properly with its edge cases and reduced-motion variant.
5. **Remaining sections**, each one asking "what would this be in our concept?" rather than "what's the usual section here?"
6. **States:** hover, active, focus-visible, disabled, empty, loading, error, 404, `::selection`.
7. **Motion pass:** add the one choreographed moment, then remove everything that doesn't earn its place.
8. **Scan and critique** (`scripts/slop-scan.mjs`, `references/critique.md`).

## Worked examples

| Subject | Slop version | Directed version |
|---|---|---|
| AI meeting-notes app | Purple gradient, "Supercharge your meetings with AI", 3 feature cards | **The page is a reporter's notebook.** Spiral-bound page edges, ballpoint-blue single-ink palette, Courier Prime for notes and Literata for the clean output. The hero is a live notebook where a messy shorthand note rewrites itself into clean minutes as you watch. Pricing is written as a margin note. |
| Plumber in Leeds | Stock photo of a smiling plumber, "Reliable plumbing solutions", trust badges | **The page is the side of the van.** Workwear type (Overpass 800 + Zilla Slab), International Orange on concrete grey. The phone number is set at 15vw. A live "next free slot: Thu 2pm" board. Prices as a fittings spec table. |
| Climate-data nonprofit | Earth-from-space hero, green gradients, "Together for a sustainable future" | **The page is a warming-stripes timeline**: scroll is time and the background is the real anomaly for each year. Instrument type and tabular numerals, with the year as a giant readout. |
| Jazz club | Dark page, gold serif, saxophone stock photo, "An unforgettable experience" | **The page is tonight's ticket stub and set list.** Deco-jade palette, Limelight + Josefin Sans, time-aware ("Doors in 2h 14m"). The lineup is a perforated tear-off ticket you can drag. |
| Personal dev portfolio | Dark mode, gradient name, "Hi, I'm Alex 👋", project cards | **The page is a `man` page for the person.** NAME, SYNOPSIS, OPTIONS (skills as flags), EXAMPLES (projects as commands with real output), SEE ALSO (links). Teletext palette, Martian Mono, keyboard-navigable. |

## Offering options

When the style is open, write three briefs of 3–4 lines each:

1. **Sharp:** the direction closest to the subject's world, executed with precision.
2. **Bold:** a stronger concept with a more committed palette or layout.
3. **Wild:** a borrowed medium or productive contradiction (`roll --wild` helps).

Recommend one, say why in a sentence, and proceed unless the user objects.
