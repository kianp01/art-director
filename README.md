# Art Director

**A design brain you plug into AI models, so the websites they build stop looking AI-built.**

Ask any model for a landing page and you get the same one: Inter, a purple gradient, a centred hero with a "✨ New" pill, three emoji feature cards, fake testimonials from Sarah Chen, and "Unlock seamless productivity". That isn't a taste problem. It's **unmade decisions**: everything the model isn't told collapses to the statistical average of the web.

Art Director makes the model decide. It forces a concept and a committed art direction *before code*, supplies a library of real design material to decide *with*, and finishes with an automated slop scan and a scored critique.

| Same product, same model | Slop index |
|---|---|
| ![before](examples/screenshots/before.png) "Make a landing page for Leadline" | **99 / 100** |
| ![after](examples/screenshots/after.png) The same request through the Art Director loop | **0 / 100** |

Open `examples/leadline-after.html` in a browser and hover over the chart.

## Made with it

| [![Heavy Crust: score the dough, then bake it](assets/pro/heavy-crust.gif)](https://heavy-crust-kit.netlify.app) | [![Clocked: punch the card at the time clock](assets/pro/clocked.gif)](https://clocked-kit.netlify.app) |
|---|---|
| **[Heavy Crust](https://heavy-crust-kit.netlify.app)**: a bakery, designed as its printed bread bag. Score the dough, then bake it. | **[Clocked](https://clocked-kit.netlify.app)**: a cron monitor, designed as a factory time clock. Late jobs print in red. |

Both are sample businesses, and both are kits in **[Art Director Pro](https://artdirectorkits.gumroad.com/l/art-director-pro?utm_source=github&utm_medium=readme)**, the paid pack, now in early access: each finished site with its full brief, a paste-in prompt for Lovable, v0 and Bolt, and Tailwind and shadcn themes. Everything in this repo stays free and MIT-licensed.

The toolkit's homepage, **[art-director-woad.vercel.app](https://art-director-woad.vercel.app)**, was made with the skill. Its source is in `site/`. Its numbers, palettes and scanner printout are generated from the toolkit by `npm run site`.

---

## What's inside

```
SKILL.md                 Agent Skill entry point (Claude Code, claude.ai, any Agent Skills host)
PROMPT.md                Standalone system prompt for ChatGPT, Gemini, API calls or any model
references/
  process.md             subject → nouns → concept → direction → brief, with worked examples
  directions.md          18 art directions with real touchstones, rules and pitfalls
  library.md             24 verified type pairings, 22 sourced palettes, 16 layouts, 26 signature moves…
  slop-catalog.md        every AI tell (first- and second-order), why it reads as AI, what to do instead
  typography.md  color.md  layout.md  motion.md  copy.md
  techniques.md          25 copy-paste recipes: grain, scroll-driven, clip wipes, halftone, WebGL contours…
  critique.md            8-dimension rubric, the tests, and a craft checklist
library/*.json           the structured design data (single source of truth)
assets/base.css          modern reset + fluid type scale + craft defaults, deliberately unstyled
scripts/
  slop-scan.mjs          the scanner: 40+ rules, a slop index from 0 to 100, file:line, fixes; CI-ready exit codes
  roll.mjs               seeded constraint roller that breaks the model's habits
  build.mjs              validates the library, regenerates docs and integrations
mcp/server.mjs           MCP server: 7 tools, 2 prompts, 14 resources, zero dependencies
.claude-plugin/          plugin and marketplace manifests, so Claude Code can install it with /plugin
integrations/            Cursor, Windsurf, Copilot, AGENTS.md and CLAUDE.md versions (generated)
examples/                the before/after pair, with the brief
site/                    the toolkit's homepage, built with its own loop (npm run site regenerates its data)
tests/run.mjs            43 tests
```

No dependencies. Node 18+ for the scripts and server; the docs work anywhere.

## Plug it in

In Claude Code you don't need to clone anything. Run these two commands, and it loads automatically on web-design tasks:

```
/plugin marketplace add kianp01/art-director
/plugin install art-director@art-director
```

For everything else, get the files first, then run any of these from inside the folder:

```bash
git clone https://github.com/kianp01/art-director
cd art-director
```

| Where | How |
|---|---|
| **Claude Code** (skill, from a clone) | `./install.sh claude-code` |
| **Claude Code** (MCP) | `./install.sh claude-code-mcp` |
| **claude.ai / Claude Desktop** (skill) | `./install.sh zip`, then upload `art-director-skill.zip` in Settings → Capabilities → Skills |
| **Claude Desktop, Cursor, Windsurf, VS Code** (MCP) | `./install.sh mcp-config` prints the JSON to paste |
| **Cursor rules** | `./install.sh cursor ~/code/my-site` |
| **Windsurf rules** | `./install.sh windsurf ~/code/my-site` |
| **Codex, Jules, Amp, Zed, Aider** (AGENTS.md) | `./install.sh agents ~/code/my-site` |
| **GitHub Copilot** | `./install.sh copilot ~/code/my-site` |
| **ChatGPT, Gemini, a custom GPT or Gem, any API** | Paste `PROMPT.md` as the system prompt or instructions |
| **CI** | `node scripts/slop-scan.mjs src --max 30` (exits 1 above the threshold) |

## How it works

**1. The loop.** Interrogate the subject → harvest 10–15 nouns from its world → write a one-sentence concept that passes the swap test → pick a direction → write the brief → build → scan → critique and revise.

**2. The brief.** Nine lines the model must write before any code:

```
CONCEPT · DIRECTION · TYPE · COLOR · LAYOUT · SIGNATURE · MOTION · VOICE · REFUSE
```

The `REFUSE` line, which names three defaults this design won't use, is cheap and surprisingly effective.

**3. The library.** Real material to decide with, not adjectives:
- **18 directions:** Swiss International, editorial, brutalist, luxury, riso zine, terminal-native, Bauhaus, scientific plate, Y2K chrome, Japanese minimal, seventies, industrial, deco, cartographic, desktop OS, organic, maximalist, data instrument. Each has touchstones, rules and pitfalls.
- **24 type pairings** with Google Fonts and Fontshare URLs. All of them were checked to load.
- **22 palettes** with a source story and role tokens. Body contrast is validated at build time.
- **Second-order slop** is covered too: cream + serif + rust, black + neon, neo-brutalism, tracked mono eyebrows, 01/02/03. These are what models fall into once you ban purple gradients.

**4. The roller.** Models collapse to the same few outputs. Seeded, coherent random constraints knock them out of that rut:

```bash
node scripts/roll.mjs --subject "independent bike repair shop"      # one constraint set + starter tokens
node scripts/roll.mjs --subject "..." --count 3                     # three contrasting directions to offer
node scripts/roll.mjs --wild                                        # cross-direction collisions
```

**5. The scanner.** It catches what models can't see in their own output:

```bash
node scripts/slop-scan.mjs ./src
node scripts/slop-scan.mjs page.html --json
cat page.html | node scripts/slop-scan.mjs - --name page.html
```

It covers type (Inter and the overused set), colour (purple gradients parsed in hex, rgb, hsl *and* OKLCH; gradient text; Tailwind defaults; neon glows), layout (centred everything, 3-up grids, pill badges, card soup, glass, blobs), motion (scale-105, transition-all, fade-ups), decoration (✨🚀, emoji icons, stock icon grids, five stars), copy (60+ filler phrases, "not just X, it's Y", invented stats, LLM placeholder names), second-order palettes and missing craft (no reduced-motion, no focus styles). Taste signals (fluid type, OKLCH, OpenType features, `text-wrap`, scroll-driven animation…) earn a small bonus. To skip a file, put `slop-scan-ignore-file` in a comment. To quote slop on purpose (a critique, a before/after), wrap just that part in comments marked `slop-scan-ignore-start` and `slop-scan-ignore-end`; the report says how many regions it skipped.

**6. The MCP tools.**

| Tool | Does |
|---|---|
| `art_direction_brief` | Start here: the process, 1–5 constraint sets for the subject, and the brief template |
| `list_directions` / `get_direction` | Browse the 18 directions |
| `roll_constraints` | Seeded or wild constraint sets |
| `get_reference` | Any reference doc |
| `find_technique` | Search the recipes (for example "halftone", "scroll progress") |
| `slop_scan` | Scan code or a local path |

Prompts: `art-director` (the full system prompt, with an optional subject) and `critique`.

## Customise

The library is plain JSON. Add your studio's palettes, your licensed fonts or a house direction to `library/*.json`, then run:

```bash
npm run build    # validates references and contrast, regenerates references/*.md, PROMPT.md and integrations/
npm test
```

## Notes

- **Fonts:** the Google Fonts faces are under the OFL; the Fontshare faces are under the ITF Free Font License. The Velvetyne faces are OFL and self-hosted.
- **Touchstones** (designers, publications, movements) are references for *understanding* a direction. The rules ask for work in a genre, not copies of anyone's work.
- **The site** deploys to Vercel from `site/` on every push to `main` (see `vercel.json`). There is no build step on Vercel: run `npm run site` locally and commit the result.
- **Honesty rules are built in:** no invented testimonials, logos, reviews or statistics, and sample content is marked once.
