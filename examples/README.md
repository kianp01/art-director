# Before / after

The same fictional product, **Leadline** (a background-job queue monitor), built twice.

| | `leadline-before.html` | `leadline-after.html` |
|---|---|---|
| How it was made | What a model produces from "make a landing page for Leadline" | The Art Director loop: nouns → concept → direction → brief → build → scan → critique |
| Slop index | **99 / 100**, pure slop | **0 / 100**, art-directed (10 taste signals) |

![before](screenshots/before.png)
![after](screenshots/after.png)

## The brief behind the "after"

```
CONCEPT:    The page is a hydrographic chart of your job queues, because "queue depth"
            is the number that matters, and a leadline is how sailors took soundings.
DIRECTION:  Cartographic (Admiralty and NOAA charts, INT 1 chart symbols)
TYPE:       Newsreader italic (hydrographic labels are italic) / Archivo condensed / JetBrains Mono
COLOR:      white deep water, #D3E9F4 shallows, #F1E4BE land, ink #121417,
            magenta #B8146F ONLY for hazards and the primary action
LAYOUT:     The page is a document: graduated chart frame, title cartouche, legend, chart-margin footer
SIGNATURE:  Take a sounding: hover, drag or arrow-key across the profile to drop the lead
MOTION:     Fluid. One choreographed moment: the lead drops to the deepest sounding on load
VOICE:      dry, exact, nautical. "Soundings for your background jobs."
REFUSE:     centred hero, feature cards, testimonials
```

How each template section was replaced:

- **Hero + screenshot** → a working depth-profile chart with a live readout and queue switcher.
- **Three feature cards with emoji** → a chart **Legend**: seven real chart symbols, each one a feature.
- **"How it works"** → **Sailing directions**, with copyable code.
- **Three pricing tiers + "Most popular"** → a **Tariff** table (vessel classes), marked as sample pricing.
- **Testimonials and logo wall** → removed. Nothing true to put there.
- **Footer** → the chart margin: a scale bar, edition, "corrected to" (today's date) and a colophon.

The "before" file is also the scanner's test fixture. Don't fix it.
