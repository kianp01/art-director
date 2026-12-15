# The slop catalogue

Each tell lists why it reads as machine-made and what to do instead. The scanner's rule ids are in `code` so you can look up a finding from `scripts/slop-scan.mjs`.

A tell is not a sin. It is a choice that nobody made. Any of these can be used *deliberately* if the brief names it and says why.

---

## Typography

| Tell | Why it reads as AI | Instead |
|---|---|---|
| Inter as the only face `font-inter` | It is the default of every UI kit and every model, so it signals that no one chose. | Choose type from the subject's world (signage, packaging, documents). Inter is fine for dense UI text *if* a characterful display face carries the brand. |
| Poppins, Montserrat, Space Grotesk, DM Sans, Manrope, Plus Jakarta Sans, Outfit, Sora, Figtree `font-overused` | The "pick a nice modern font" set. | `references/library.md` has 24 verified pairings. |
| No typeface loaded `no-typeface` | The system stack says "unstyled". | Load at least a display face. |
| Playfair Display for "elegance" `font-fancy-default` | The template-luxury serif. | Bodoni Moda (opsz), Newsreader, Literata, Zodiak. |
| Timid scale: h1 at 48px and body at 16px | No contrast means no hierarchy, and no hierarchy means no design. | Make at least one display size ≥ 5× body. Push the headline until it feels slightly too big, then go a bit further. |
| Default tracking on big type | Large type set at 0 letter-spacing looks loose and amateur. | −0.02 to −0.05em at display sizes; line-height 0.85–1.0. |
| Everything in Title Case | A marketing-copy reflex. | Sentence case. |
| One italic serif word inside a sans headline | The 2024–25 "designer-y" AI move. | Set the whole headline in one voice, or design a real typographic contrast with a reason. |

## Colour

| Tell | Why | Instead |
|---|---|---|
| Purple/indigo/violet/blue→purple gradients `gradient-purple-tw` `gradient-purple-css` | The single most recognisable AI-site signal. | Flat colour fields from a sourced palette. |
| Gradient text `gradient-text` | "Make it pop" by reflex. | Scale, weight and one solid colour. |
| Tailwind `indigo-600` / `violet-500` as the brand `tw-default-accent` `tw-default-hex` | Autocomplete as colour strategy. | Brand tokens from a palette with a source. |
| slate-900 + neon glows `slate-dark` `neon-glow` | The default "futuristic" look. | A dark *colour* (forest, oxblood, ink blue, jade) and depth from layering, not glow. |
| Cream + serif + rust `cream-serif-rust` | Second-order slop: the "tasteful" fallback when purple is banned. | Commit to a real colour field from the subject. |
| Black + neon green/amber `black-neon` | Second-order "terminal". | If it really is a terminal, use a real system (teletext, ANSI, man page). |
| Pale blue-grey everything | A safe, sterile, corporate default. | White, a deep tone or a real colour. Commit. |
| Accent used everywhere | When everything is highlighted, nothing is. | Write a rule: "accent only on the live value and the primary action". |
| Untinted greys (#888 on cream) | The greys fight the palette. | Tint neutrals toward the dominant hue (`color-mix(in oklch, var(--ink) 55%, var(--bg))`). |

## Layout & components

| Tell | Why | Instead |
|---|---|---|
| Centred hero stack: pill → H1 → sub → two buttons → screenshot | The SaaS template's first screen. | One of 16 layout archetypes (`references/layout.md`). |
| "✨ New" pill badge `badge-pill` | The template's opening line. | Delete it, or make news part of the concept (a dateline, a stamp, a ticker). |
| Everything centred `centered-everything` | No tension and no reading path. | Asymmetric grid, flush-left. Centre only as a decision. |
| Three-up icon feature cards `three-col-grid` | The template's middle. | An index list, annotated diagram, comparison table, or one feature per screen with a live demo. |
| Card soup: rounded-2xl + shadow-lg everywhere `card-soup` | No container language was chosen. | Pick one: hairlines, hard edges, flat colour blocks, or no containers. |
| Glassmorphism `glassmorphism` | A 2021 trend now used as a default. | Opaque surfaces. |
| Blurred gradient blobs `blur-blobs` | Atmosphere with no source. | Atmosphere from the subject: photography, texture, generated patterns from real data. |
| "Trusted by" logo wall `logo-wall` | Usually fake logos. | Real names, set typographically, or nothing. |
| Testimonial ×3 with avatars and ★★★★★ `five-stars` | Social-proof theatre, usually invented. | One real quote set large, or no section. |
| 3-tier pricing with "Most popular" `most-popular` | Template pricing. | A table, a receipt, a dial, or a single honest price. |
| FAQ accordion | A filler section. | Answer the real questions in the body copy where they come up, or use sidenotes. |
| "Ready to get started?" CTA band | Template ending. | End inside the concept (the last page of the manual, the ticket's tear-off stub). |
| Uniform section rhythm (`py-24` everywhere) | Monotony. | Vary density, height and colour: dense → airy → dense, plus a full-bleed colour field. |
| Mono uppercase eyebrows on every section `tracked-eyebrow` | Second-order "designer" slop. | Once, motivated by a label system. |
| 01 / 02 / 03 numbering `numbered-eyebrows` | Decorative order where there is no order. | Number only real sequences. |
| Coloured left-border cards `accent-border-card` | A callout reflex. | Position, type or a full colour field. |
| Bento grid by default | The 2024 default. | Only if cell sizes encode real importance. |
| Browser-frame screenshot mockup | A fake product shot. | Show the real product, interactive, or a crisp crop of the real UI. |

## Motion

| Tell | Why | Instead |
|---|---|---|
| Everything fades up on scroll `fade-up-everything` | Motion as filler, and content hidden until it animates. | One choreographed moment; everything else visible at load. |
| `hover:scale-105` / lift cards `hover-scale` `hover-lift` | The default "interactive" gesture. | Hover states native to the direction: invert, underline-draw, reveal, press, shift. |
| `transition: all` with default ease `transition-all` | Undesigned motion. | Specific properties with easing tokens. |
| Bouncy everything | No personality. | Pick one personality (`references/motion.md`). |
| No `prefers-reduced-motion` `no-reduced-motion` | Exclusionary and careless. | Respect it everywhere. |
| Smooth-scroll hijacking (by default) | Fights the user. | Native scroll; scroll-driven animations instead of hijacking. |

## Decoration & imagery

| Tell | Why | Instead |
|---|---|---|
| ✨ 🚀 `sparkle-rocket`, emoji icons `emoji-icons` | AI-marketing emoji. | Type, numbers, real images or a bespoke SVG icon set. |
| Zap / Shield / Rocket / BarChart icons `generic-icons` | Stock icons of the feature grid. | Show the feature itself. |
| Abstract 3D blobs, isometric illustrations, network globes | Stock "tech" imagery. | Imagery from the subject, consistently graded, or drawn. |
| Random Unsplash photos `placeholder-images` | Ungraded stock that clashes. | Art-direct: one grade for all images (duotone, B&W, halftone). |
| Dot-grid / grid-line backgrounds | The 2024 dev-tool default. | Texture with meaning (contours, ruled paper, a real map grid). |

## Copy

| Tell | Why | Instead |
|---|---|---|
| unlock, elevate, seamless, supercharge, empower, effortless, revolutionise, next-gen, cutting-edge `slop-lexicon` | LLM filler. | The specific thing, with a number. |
| "It's not just X, it's Y" `not-just` | The signature LLM sentence. | Say what it is. |
| "Fast. Simple. Powerful." triads | Rhythm without content. | One concrete claim. |
| "Tired of…?" / "Say goodbye to…" / "Meet X" / "Introducing X" | Template openers. | Start with the thing itself. |
| 10k+ users, 99.9% uptime, 10x faster `fake-stats` | Almost always invented. | Real figures with sources, or none. |
| Sarah Chen, Marcus Johnson, Priya Patel `llm-names` | The placeholder people every model invents. | Never invent testimonials. |
| Acme Corp, lorem ipsum `placeholder-companies` `lorem` | Unfinished. | Write the real content first. |
| "Get started", "Learn more", "Book a demo" `cta-cliche` | Buttons that don't say what happens. | "Download the 14-page spec", "See tonight's lineup". |
| Em-dash in every sentence | A recognisable LLM rhythm. | Use full stops. Vary sentence length. |

## The tests that catch what scanners can't

- **Swap test:** replace the logo with a competitor's. If the page still works, it isn't designed for this subject.
- **Thumbnail test:** shrink the screenshot to 200px wide. Is it still recognisable and distinct from a template?
- **Mute test:** delete all the copy. Can you still tell what the subject is from the type, colour and imagery alone?
- **Studio test:** would a good design studio post this on its own site?
