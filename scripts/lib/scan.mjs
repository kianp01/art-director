// Slop scanner: finds the statistical defaults that make AI-built sites look generic.
// slop-scan-ignore-file  (this file is full of the patterns it detects)
// Put "slop-scan-ignore-file" in any file's comments to skip it, or wrap quoted
// examples in comments marked slop-scan-ignore-start ... slop-scan-ignore-end.
// No dependencies. Used by scripts/slop-scan.mjs and mcp/server.mjs.

import { readFileSync, statSync, readdirSync } from 'node:fs';
import { join, extname, relative, basename } from 'node:path';
import { findColors, toHsl, parseHex } from './color.mjs';

const STYLE_EXT = new Set(['.css', '.scss', '.sass', '.less', '.pcss', '.styl']);
const MARKUP_EXT = new Set(['.html', '.htm', '.jsx', '.tsx', '.js', '.ts', '.mjs', '.vue', '.svelte', '.astro', '.mdx', '.liquid', '.njk', '.hbs', '.ejs', '.php', '.erb']);
export const SCAN_EXT = new Set([...STYLE_EXT, ...MARKUP_EXT]);
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', '.nuxt', '.svelte-kit', '.output', 'out', 'coverage', 'vendor', '.vercel', '.turbo', '.cache', '.astro']);
const MAX_BYTES = 1_000_000;

// ---------------------------------------------------------------- vocab

const OVERUSED_FONTS = ['Poppins', 'Montserrat', 'Roboto', 'Open Sans', 'Lato', 'Plus Jakarta Sans', 'Manrope', 'Space Grotesk', 'DM Sans', 'Outfit', 'Raleway', 'Nunito', 'Sora', 'Urbanist', 'Figtree'];
const SERIF_FONTS = ['Fraunces', 'Playfair Display', 'Instrument Serif', 'Cormorant', 'Cormorant Garamond', 'Lora', 'Libre Baskerville', 'EB Garamond', 'DM Serif Display', 'DM Serif Text', 'Newsreader', 'Source Serif', 'Merriweather', 'Crimson', 'Gloock', 'Young Serif'];

const LEXICON = [
  'unlock(?:s|ing)?', 'unleash(?:es|ing)?', 'elevate[sd]?', 'seamless(?:ly)?', 'supercharge[sd]?',
  'revolutioni[sz](?:e|es|ing|ed)', 'empower(?:s|ing|ed)?', 'effortless(?:ly)?', 'cutting[- ]edge',
  'next[- ]gen(?:eration)?', 'game[- ]chang(?:er|ing)', 'streamline[sd]?', 'leverag(?:e|es|ing)',
  'harness(?:es|ing)? the power', 'robust', 'world[- ]class', 'best[- ]in[- ]class', 'state[- ]of[- ]the[- ]art',
  'transforms? (?:the way|your)', 'to the next level', 'all[- ]in[- ]one', 'fast[- ]paced', 'delve',
  'tapestry', 'testament to', 'lightning[- ]fast', 'blazing(?:ly)?[- ]fast', 'say goodbye to', 'the future of',
  'reimagin(?:e|ed|ing)', 'powerful yet', 'beautifully (?:designed|crafted|simple)', 'crafted with (?:care|love|precision)',
  'peace of mind', 'innovative', 'synerg(?:y|ies)', 'skyrocket', 'boost (?:your )?productivity', 'ai[- ]powered',
  'powered by ai', 'in (?:just )?seconds', 'with ease', 'like never before', 'endless possibilities', 'one[- ]stop',
  'unparalleled', 'meticulous(?:ly)?', 'holistic', 'embark', 'ever[- ]evolving', "we(?:'|’)ve got you covered",
  'look no further', 'stay ahead of the curve', 'at your fingertips', 'smarter,? faster', 'hassle[- ]free',
  'the (?:ultimate|perfect) (?:solution|platform|tool)', 'built for (?:the )?modern', 'scale with confidence',
  'without the (?:hassle|headache|complexity)', 'take control', 'dive (?:in|into|deeper)', 'navigate the',
  "in today(?:'|’)s", 'unlock the (?:power|potential)',
];
const LEXICON_RE = new RegExp(`\\b(?:${LEXICON.join('|')})\\b`, 'gi');

// ---------------------------------------------------------------- helpers

const blank = (s) => s.replace(/[^\n]/g, ' ');
const stripComments = (t) => t.replace(/<!--[\s\S]*?-->/g, blank).replace(/\/\*[\s\S]*?\*\//g, blank);
const stripStyles = (t) => t.replace(/<style[\s\S]*?<\/style>/gi, blank);
const IGNORE_REGION = /slop-scan-ignore-start[\s\S]*?(?:slop-scan-ignore-end|$)/g;

function newlineIndex(text) {
  const nl = [];
  for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) nl.push(i);
  return nl;
}
function lineAt(nl, idx) {
  let lo = 0, hi = nl.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (nl[m] < idx) lo = m + 1; else hi = m; }
  return lo + 1;
}
function matchAll(text, res) {
  const out = [];
  for (const re of [].concat(res)) {
    const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
    for (const m of text.matchAll(g)) out.push({ index: m.index, text: m[0] });
  }
  return out;
}
function classStrings(text) {
  const re = /(?:class|className)\s*=\s*(?:"([^"]*)"|'([^']*)'|\{\s*`([^`]*)`\s*\}|\{\s*"([^"]*)"\s*\}|\{\s*'([^']*)'\s*\})/g;
  const out = [];
  for (const m of text.matchAll(re)) out.push({ index: m.index, value: m[1] ?? m[2] ?? m[3] ?? m[4] ?? m[5] ?? '' });
  return out;
}
function cssBlocks(text) {
  const out = [];
  for (const m of text.matchAll(/\{[^{}]*\}/g)) out.push({ index: m.index, value: m[0] });
  return out;
}
const fontAlt = (names) => names.map((n) => n.replace(/ /g, '[ +_]')).join('|');
const fontDeclRe = (names) => new RegExp(
  `(?:font-family\\s*:[^;{}]*?|family=|import\\s*\\{[^}]*?|fontFamily[^\\n]{0,80}?|--font[\\w-]*\\s*:[^;{}]*?)['"]?\\b(?:${fontAlt(names)})\\b(?![ +-]?(?:Slab|Serif|Mono|Flex|Condensed|Tight))`, 'g');

// ---------------------------------------------------------------- rules
// Each rule: id, cat, weight (points per hit), cap (max hits counted), free (hits ignored),
// re (regex or array) OR test(ctx) -> [{index,text}], scope ('any' | 'markup' | 'copy'), why, fix.

export const RULES = [
  // TYPE
  {
    id: 'font-inter', cat: 'type', weight: 6, cap: 1,
    re: [/import\s*\{[^}]*\bInter\b(?!_)[^}]*\}\s*from\s*['"]next\/font/, /font-family\s*:\s*['"]?Inter\b(?![ -]?Tight)/i, /family=Inter(?![\w+])/, /\bInter\s*\(\s*\{/, /fontFamily[^\n]{0,80}['"]Inter['"]/, /sans\s*:\s*\[\s*['"]Inter['"]/],
    why: 'Inter as the primary face is the strongest "nobody chose this" signal on the web.',
    fix: 'Choose type from the subject\'s world. See references/typography.md and references/library.md (24 verified pairings).',
  },
  {
    id: 'font-overused', cat: 'type', weight: 4, cap: 2,
    re: fontDeclRe(OVERUSED_FONTS),
    why: 'Poppins, Montserrat, Space Grotesk, DM Sans, Manrope, Plus Jakarta and similar are what models reach for when told to "pick a nice font".',
    fix: 'Pick a face with a point of view, then set it with craft (scale contrast, tracking, OpenType features).',
  },
  {
    id: 'font-fancy-default', cat: 'type', weight: 3, cap: 1,
    re: fontDeclRe(['Playfair Display']),
    why: 'Playfair Display is the default "elegant" serif and reads as template-luxury.',
    fix: 'Try Bodoni Moda (opsz), Newsreader, Literata, EB Garamond or a Fontshare serif such as Zodiak.',
  },
  // COLOUR
  {
    id: 'gradient-purple-tw', cat: 'color', weight: 10, cap: 2,
    re: /\b(?:[\w-]+:)*from-(?:purple|violet|indigo|fuchsia|pink|blue)-\d{2,3}\b[^"'`]{0,80}?\b(?:[\w-]+:)*(?:via|to)-(?:purple|violet|indigo|fuchsia|pink|blue|cyan)-\d{2,3}/,
    why: 'Blue-to-purple or purple-to-pink gradients are the single most recognisable AI-site tell.',
    fix: 'Use flat colour fields from a palette with a source (references/color.md). If you need a gradient: two neighbouring hues from the brand world, hard stops, grain.',
  },
  {
    id: 'gradient-purple-css', cat: 'color', weight: 10, cap: 2,
    test: ({ text }) => {
      const out = [];
      for (const m of text.matchAll(/(?:linear|radial|conic)-gradient\(([^;{}"]*)/g)) {
        const hsl = findColors(m[1]).map(toHsl).filter((c) => c.s > 0.35 && c.l > 0.15 && c.l < 0.85);
        const inBand = hsl.filter((c) => c.h >= 200 && c.h <= 345);
        if (inBand.length >= 2 && inBand.some((c) => c.h >= 235 && c.h <= 335)) out.push({ index: m.index, text: m[0].slice(0, 60) });
      }
      return out;
    },
    why: 'A blue/indigo/violet/pink gradient: the default "tech" look.',
    fix: 'Replace with flat fields or a gradient taken from the subject (a real sky, a material). See references/color.md.',
  },
  {
    id: 'gradient-text', cat: 'color', weight: 6, cap: 2,
    test: ({ text }) => {
      const out = [];
      for (const c of classStrings(text)) if (/\bbg-clip-text\b/.test(c.value) && /\bbg-(?:gradient|linear|radial|conic)-/.test(c.value)) out.push({ index: c.index, text: 'bg-clip-text + gradient' });
      for (const b of cssBlocks(text)) if (/background-clip\s*:\s*text/.test(b.value) && /gradient\(/.test(b.value)) out.push({ index: b.index, text: 'background-clip: text + gradient' });
      return out;
    },
    why: 'Gradient-filled headline text is a reflexive "make it pop" move.',
    fix: 'Let scale, weight and one solid colour carry the headline. Clip text to a real image or texture only if it is part of the concept.',
  },
  {
    id: 'tw-default-accent', cat: 'color', weight: 2, cap: 6,
    re: /\b(?:[\w-]+:)*(?:bg|text|border|ring|from|via|to|fill|stroke|outline|decoration|accent|caret)-(?:indigo|violet|purple)-(?:300|400|500|600|700)\b/,
    why: 'Tailwind indigo, violet or purple used as the brand colour: the default palette showing through.',
    fix: 'Define brand tokens (@theme / theme.extend / CSS variables) from a sourced palette and use only those.',
  },
  {
    id: 'tw-default-hex', cat: 'color', weight: 2, cap: 5,
    re: /#(?:6366f1|4f46e5|8b5cf6|7c3aed|a855f7|9333ea|ec4899|db2777|3b82f6|2563eb|06b6d4|0ea5e9|10b981|f43f5e|d946ef)\b/i,
    why: 'Raw Tailwind default palette hex values: colour picked by autocomplete, not by intent.',
    fix: 'Derive colours from a source (material, place, print process). See references/library.md palettes.',
  },
  {
    id: 'neon-glow', cat: 'color', weight: 4, cap: 3,
    re: [/shadow-(?:purple|violet|indigo|cyan|blue|fuchsia|pink|emerald)-\d{3}\/\d{1,2}/, /(?:drop-)?shadow-\[0_0_\d+px/, /box-shadow\s*:\s*0(?:px)?\s+0(?:px)?\s+\d{2,}px\s+(?:\d+px\s+)?(?:#|rgb|hsl|oklch)/],
    why: 'Coloured glows on dark grounds are the "futuristic" template.',
    fix: 'Use hairline rules, flat colour or a real light source in an image. Depth from layering, not glow.',
  },
  {
    id: 'slate-dark', cat: 'color', weight: 2, cap: 1,
    re: [/#(?:0f172a|020617|030712|09090b)\b/i, /\bbg-(?:slate|gray|zinc)-9(?:00|50)\b/],
    why: 'The default Tailwind dark ground (slate-900 / gray-950).',
    fix: 'If dark, make it a dark *colour* with a hue from the concept (forest, oxblood, ink blue, jade).',
  },
  // LAYOUT / COMPONENTS
  {
    id: 'centered-everything', cat: 'layout', weight: 1, cap: 8, free: 5,
    re: [/\btext-center\b/, /text-align\s*:\s*center/],
    why: 'Everything centred: the composition default of AI pages. No tension, no reading path.',
    fix: 'Compose asymmetrically on a grid; flush-left by default. Centre only as a decision (deco symmetry, a single poster line).',
  },
  {
    id: 'three-col-grid', cat: 'layout', weight: 3, cap: 4, free: 1,
    re: [/\b(?:[\w-]+:)*grid-cols-3\b/, /grid-template-columns\s*:\s*repeat\(\s*3\s*,/],
    why: 'Repeated three-up grids are the feature-card template.',
    fix: 'Replace with an index list, an annotated diagram, a table, or one feature per screen with a real demo (references/layout.md).',
  },
  {
    id: 'badge-pill', cat: 'layout', weight: 3, cap: 2,
    test: ({ text }) => {
      const out = [];
      for (const c of classStrings(text)) {
        const v = c.value;
        if (/\brounded-full\b/.test(v) && /\bpx-(?:2\.5|3|4)\b/.test(v) && /\bpy-(?:0\.5|1|1\.5)\b/.test(v) && /\btext-(?:xs|sm)\b/.test(v)) out.push({ index: c.index, text: 'pill badge' });
      }
      return out.concat(matchAll(text, [/(?:✨|🎉|🚀)\s*(?:New|Introducing|Announcing)\b/, />\s*(?:New|Introducing|Announcing)\s*[:·—–-]/]));
    },
    why: 'A "✨ New:" pill above the hero headline: the opening line of the SaaS template.',
    fix: 'Delete it, or turn real news into part of the concept (a dateline, a stamp, a ticker).',
  },
  {
    id: 'card-soup', cat: 'layout', weight: 4, cap: 1,
    test: ({ text }) => {
      const r = matchAll(text, [/\brounded-(?:xl|2xl|3xl)\b/, /border-radius\s*:\s*(?:1[2-9]|2\d|3\d)px/]);
      const s = matchAll(text, [/\bshadow-(?:md|lg|xl|2xl)\b/, /box-shadow\s*:\s*0\s+(?:[4-9]|\d{2})px/]);
      return r.length >= 4 && s.length >= 3 ? [r[0]] : [];
    },
    why: 'Rounded-2xl + shadow-lg on every container: interchangeable card soup.',
    fix: 'Choose ONE container language from the direction: hairline rules, hard edges, flat colour blocks, or no containers at all.',
  },
  {
    id: 'glassmorphism', cat: 'layout', weight: 3, cap: 2,
    re: [/\bbackdrop-blur(?:-\w+)?\b/, /backdrop-filter\s*:\s*blur/],
    why: 'Frosted-glass panels are a 2021 trend now used as a default.',
    fix: 'Use an opaque surface colour, or a solid nav bar that changes state on scroll.',
  },
  {
    id: 'blur-blobs', cat: 'layout', weight: 5, cap: 2,
    re: [/\bblur-(?:2xl|3xl)\b/, /filter\s*:\s*blur\(\s*(?:[4-9]\d|\d{3,})px\s*\)/],
    why: 'Huge blurred colour blobs behind the hero: atmosphere without a source.',
    fix: 'Atmosphere comes from the subject: a photograph, a texture, a generated pattern made from real data.',
  },
  {
    id: 'logo-wall', cat: 'layout', weight: 3, cap: 1,
    re: /\b(?:trusted by|used by (?:teams|companies|developers|thousands)|loved by|join(?:ed)? (?:over )?[\d,.]+k?\+? (?:teams|developers|users|companies|creators))/i,
    why: 'The "Trusted by" logo strip, usually with logos that are not real.',
    fix: 'Use real names only, set typographically, or drop the section.',
  },
  {
    id: 'numbered-eyebrows', cat: 'layout', weight: 2, cap: 3, free: 1,
    re: [/>\s*0[1-9]\s*(?:[/.·—–-]\s*)?</, /['"`]0[1-9]\s*[/.·—–-]?\s*['"`]/],
    why: '01 / 02 / 03 section numbering used as decoration: the "designer-y" AI tell.',
    fix: 'Number things only when order matters. Otherwise let headings carry structure.',
  },
  {
    id: 'tracked-eyebrow', cat: 'layout', weight: 2, cap: 3, free: 1,
    test: ({ text }) => {
      const out = [];
      for (const c of classStrings(text)) if (/\buppercase\b/.test(c.value) && /\btracking-(?:wide|wider|widest|\[0?\.\d+em\])\b/.test(c.value) && /\btext-(?:xs|sm)\b/.test(c.value)) out.push({ index: c.index, text: 'uppercase tracked eyebrow' });
      for (const b of cssBlocks(text)) if (/text-transform\s*:\s*uppercase/.test(b.value) && /letter-spacing\s*:\s*0?\.(?:0[89]|[1-9])\d*em/.test(b.value)) out.push({ index: b.index, text: 'uppercase tracked label' });
      return out;
    },
    why: 'Small uppercase letter-spaced "eyebrow" labels above every heading.',
    fix: 'Fine once, motivated by the direction (a dateline, a label system). Not above every section.',
  },
  {
    id: 'accent-border-card', cat: 'layout', weight: 2, cap: 3,
    re: [/\bborder-l-(?:2|4|8)\b/, /border-left\s*:\s*[2-6]px\s+solid/],
    why: 'Coloured left-border accent on cards and callouts.',
    fix: 'Differentiate with type, position or a full colour field instead.',
  },
  {
    id: 'hover-scale', cat: 'motion', weight: 2, cap: 3,
    re: [/\bhover:scale-1(?:0[2-9]|10)\b/, /:hover[^{]*\{[^}]*scale\(1\.0[2-9]\)/],
    why: 'hover:scale-105 on cards and buttons: the default "interactive" gesture.',
    fix: 'Design hover states that belong to the direction: invert, underline-draw, reveal, shift, press.',
  },
  {
    id: 'hover-lift', cat: 'motion', weight: 2, cap: 2,
    re: [/\bhover:-translate-y-(?:0\.5|1|2)\b/],
    why: 'Lift-on-hover cards.',
    fix: 'See hover-scale.',
  },
  {
    id: 'transition-all', cat: 'motion', weight: 1, cap: 3,
    re: [/\btransition-all\b/, /transition\s*:\s*all\b/],
    why: 'transition: all with default easing: motion nobody designed.',
    fix: 'Transition specific properties with an easing token from the motion personality (references/motion.md).',
  },
  {
    id: 'fade-up-everything', cat: 'motion', weight: 2, cap: 5, free: 2,
    re: [/data-aos=/, /\banimate-fade-in(?:-up)?\b/, /\bfadeInUp\b/, /initial=\{\{\s*opacity:\s*0\s*,\s*y:\s*\d+/],
    why: 'Every block fades up on scroll: motion as filler, and content hidden until it animates.',
    fix: 'One choreographed moment per page. Everything else is visible at load.',
  },
  // DECORATION
  {
    id: 'sparkle-rocket', cat: 'decoration', weight: 4, cap: 3,
    re: [/✨|🚀/u, /<Sparkles\b/, /\bSparkles\b(?=[^\n]*from ['"]lucide)/],
    why: '✨ and 🚀: the emoji of AI-generated marketing.',
    fix: 'Remove. If you need an icon system, draw one that belongs to the direction.',
  },
  {
    id: 'emoji-icons', cat: 'decoration', weight: 2, cap: 8,
    test: ({ copy }) => {
      const out = [];
      for (const m of copy.matchAll(/\p{Extended_Pictographic}/gu)) {
        const cp = m[0].codePointAt(0);
        if ((cp >= 0x1f300 && cp <= 0x1faff && cp !== 0x1f680) || [0x26a1, 0x2b50, 0x2705, 0x2764].includes(cp)) out.push({ index: m.index, text: m[0] });
      }
      return out;
    },
    why: 'Emoji used as feature icons.',
    fix: 'Use type, numbers, real images or a bespoke SVG icon set in the direction\'s line weight.',
  },
  {
    id: 'generic-icons', cat: 'decoration', weight: 3, cap: 1,
    test: ({ text }) => {
      const m = text.match(/import\s*\{([^}]*)\}\s*from\s*['"](?:lucide-react|@heroicons\/react[^'"]*|react-icons[^'"]*)['"]/);
      if (!m) return [];
      const hits = m[1].split(',').map((s) => s.trim()).filter((n) => /^(?:Zap|Shield|ShieldCheck|Rocket|BarChart3?|TrendingUp|Lock|Globe|Users|Clock|Star|CheckCircle2?|Sparkles|Layers|Cpu|Code2|Bolt|Lightning\w*|ChartBar\w*)(?:Icon)?$/.test(n));
      return hits.length >= 3 ? [{ index: m.index, text: hits.join(', ') }] : [];
    },
    why: 'Zap / Shield / Rocket / BarChart: the stock icons of the feature grid.',
    fix: 'Cut the icon grid. Show the feature itself.',
  },
  {
    id: 'five-stars', cat: 'decoration', weight: 3, cap: 1,
    re: [/★{5}|(?:⭐\uFE0F?){5}/u, /\[\.\.\.Array\(5\)\]/, /Array\.from\(\{\s*length:\s*5\s*\}/],
    why: 'Five-star rows on testimonials: social-proof theatre.',
    fix: 'If you have real reviews, quote one well. Otherwise, no stars.',
  },
  // COPY & CONTENT
  {
    id: 'slop-lexicon', cat: 'copy', weight: 2, cap: 12, scope: 'copy',
    re: LEXICON_RE,
    why: 'Marketing filler words that LLMs overproduce.',
    fix: 'Say the specific thing: what it does, for whom, with a real number. See references/copy.md.',
  },
  {
    id: 'not-just', cat: 'copy', weight: 3, cap: 2, scope: 'copy',
    re: [/\bnot just (?:a|an|another)\b[^.<]{0,60}[,—–-]\s*(?:it(?:'|’)?s|we(?:'|’)?re)/i, /\bmore than just (?:a|an)\b/i],
    why: '"It\'s not just X, it\'s Y": the signature LLM sentence shape.',
    fix: 'State what it is, directly.',
  },
  {
    id: 'fake-stats', cat: 'copy', weight: 3, cap: 3, scope: 'copy',
    re: [/\b\d{1,3}(?:[.,]\d+)?\s?[kKmM]\+/, /\b99\.9+\s?%/, /\b10x\b/i, /\b4\.9\s?\/\s?5\b/],
    why: '10k+ users, 99.9% uptime, 10x faster: numbers that are almost always invented.',
    fix: 'Use real figures with sources, or mark them clearly as samples. Never invent results.',
  },
  {
    id: 'llm-names', cat: 'copy', weight: 4, cap: 3, scope: 'copy',
    re: /\b(?:Sarah (?:Chen|Johnson|Mitchell|Williams|K\.)|Michael (?:Chen|Rodriguez|Torres)|Alex(?:ander)? (?:Rivera|Chen|Thompson|Morgan)|Emily (?:Rodriguez|Chen|Watson)|David (?:Kim|Park|Chen)|Priya (?:Patel|Sharma)|Marcus (?:Johnson|Chen|Williams)|Jessica (?:Lee|Park)|James (?:Wilson|Carter)|Jordan (?:Lee|Smith))\b/,
    why: 'The placeholder people every LLM invents for testimonials.',
    fix: 'No invented testimonials. Use real quotes with permission, or design the section around something true.',
  },
  {
    id: 'placeholder-companies', cat: 'copy', weight: 2, cap: 2, scope: 'copy',
    re: /\b(?:Acme(?: Corp| Inc)?|Globex|Initech|TechCorp|StartupXYZ|Company ?Name|Your ?Company)\b/,
    why: 'Placeholder company names left in the page.',
    fix: 'Use real content or clearly marked sample content written for this subject.',
  },
  {
    id: 'lorem', cat: 'copy', weight: 4, cap: 1, scope: 'copy',
    re: /lorem ipsum/i,
    why: 'Lorem ipsum: design without content is decoration.',
    fix: 'Write the real copy first. Layout follows content.',
  },
  {
    id: 'placeholder-images', cat: 'copy', weight: 2, cap: 2,
    re: /placehold\.co|via\.placeholder\.com|picsum\.photos|placekitten|source\.unsplash\.com/,
    why: 'Random placeholder or stock photography.',
    fix: 'Art-direct imagery: generate, draw (SVG), photograph, or treat images with a consistent grade.',
  },
  {
    id: 'cta-cliche', cat: 'copy', weight: 2, cap: 3, scope: 'copy',
    re: /\b(?:ready to (?:get started|transform|take|level up|supercharge|dive in)|get started (?:for free|today|now)|start your free trial|join (?:thousands|millions|over)|book a demo|see it in action|no credit card required)\b/i,
    why: 'Template call-to-action phrases.',
    fix: 'Buttons say exactly what happens next, in the brand\'s voice.',
  },
  {
    id: 'most-popular', cat: 'copy', weight: 2, cap: 1, scope: 'copy',
    re: /\bmost popular\b/i,
    why: 'Three pricing tiers with a highlighted "Most popular" middle card.',
    fix: 'Present pricing in a form native to the concept: a table, a receipt, a dial, a single honest price.',
  },
];

// ---------------------------------------------------------------- project-level checks

const SIGNALS = [
  ['fluid-type', [/font-size\s*:\s*clamp\(/, /text-\[clamp\(/, /--(?:step|size|fs)[\w-]*\s*:\s*clamp\(/]],
  ['oklch', [/oklch\(/]],
  ['opentype', [/font-feature-settings|font-variant-numeric|font-variation-settings|font-variant-caps|tabular-nums/]],
  ['text-wrap', [/text-wrap\s*:\s*(?:balance|pretty)|\btext-(?:balance|pretty)\b/]],
  ['selection-style', [/::selection|\bselection:/]],
  ['focus-visible', [/:focus-visible|focus-visible:/]],
  ['reduced-motion', [/prefers-reduced-motion|motion-reduce:|motion-safe:|useReducedMotion/]],
  ['scroll-driven', [/animation-timeline/]],
  ['view-transitions', [/view-transition-name|startViewTransition|@view-transition/]],
  ['custom-easing', [/cubic-bezier\(|linear\(\s*0/]],
  ['svg-filters', [/<fe(?:Turbulence|DisplacementMap|ColorMatrix|ComponentTransfer)/]],
  ['blend-clip-mask', [/mix-blend-mode|clip-path|mask-image/]],
  ['grid-craft', [/grid-template-areas|subgrid|grid-column\s*:\s*\d+\s*\/|\bcol-start-\d/]],
  ['container-queries', [/@container/]],
  ['measure', [/max-width\s*:\s*\d{2}ch|max-w-\[\d{2}ch\]|max-inline-size\s*:\s*\d{2}ch/]],
];

function projectChecks(all) {
  const findings = [];
  const signals = [];
  const has = (res) => [].concat(res).some((re) => re.test(all.text));
  for (const [id, res] of SIGNALS) if (has(res)) signals.push(id);

  // custom typeface?
  const loads = /@font-face|fonts\.googleapis\.com|api\.fontshare\.com|use\.typekit\.net|next\/font|@fontsource|fonts\.bunny\.net/.test(all.text);
  if (!loads && all.markup) {
    findings.push({ id: 'no-typeface', cat: 'type', points: 8, count: 1, why: 'No typeface is loaded: the page falls back to the system font stack.', fix: 'Choose and load type that fits the concept (references/typography.md).' });
  } else if (loads) {
    const fams = [...all.text.matchAll(/family=([^&"'\s:)]+)/g)].map((m) => decodeURIComponent(m[1]).replace(/\+/g, ' '))
      .concat([...all.text.matchAll(/font-family\s*:\s*['"]([^'"]+)['"]/g)].map((m) => m[1]))
      .concat([...all.text.matchAll(/f\[\]=([a-z-]+)/g)].map((m) => m[1]));
    const fresh = fams.filter((f) => f !== 'Inter' && !OVERUSED_FONTS.includes(f));
    if (fresh.length) signals.push('chosen-typeface');
  }

  // motion without reduced-motion
  const animates = /@keyframes|animation\s*:|\banimate-|framer-motion|from ['"]motion|gsap|\.animate\(/.test(all.text);
  if (animates && !signals.includes('reduced-motion')) {
    findings.push({ id: 'no-reduced-motion', cat: 'craft', points: 4, count: 1, why: 'The page animates but never checks prefers-reduced-motion.', fix: 'Wrap motion in @media (prefers-reduced-motion: no-preference) or add a reduce override (assets/base.css has one).' });
  }
  if (all.markup && /<a\s|<button|<input|onClick/.test(all.text) && !/:focus-visible|focus-visible:|:focus\b|focus:/.test(all.text)) {
    findings.push({ id: 'no-focus-style', cat: 'craft', points: 2, count: 1, why: 'Interactive elements without designed focus styles.', fix: 'Style :focus-visible in the brand colours.' });
  }

  // second-order palette clichés
  const hexes = [...all.text.matchAll(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi)].map((m) => parseHex(m[0])).filter(Boolean).map(toHsl);
  const cream = hexes.some((c) => c.h >= 30 && c.h <= 55 && c.s >= 0.2 && c.l >= 0.88 && c.l <= 0.97);
  const rust = hexes.some((c) => c.h >= 5 && c.h <= 28 && c.s >= 0.4 && c.l >= 0.3 && c.l <= 0.55);
  const serif = new RegExp(`\\b(?:${fontAlt(SERIF_FONTS)})\\b`).test(all.text);
  if (cream && rust && serif) {
    findings.push({ id: 'cream-serif-rust', cat: 'color', points: 5, count: 1, why: 'Cream ground + serif headline + rust/terracotta accent: the "tasteful AI" default that appears when models are told to avoid purple.', fix: 'Fine as a deliberate choice; as a default it is second-order slop. Try a committed colour field from the subject.' });
  }
  const dark = hexes.some((c) => c.l <= 0.1);
  const neon = hexes.some((c) => c.s >= 0.8 && c.l >= 0.45 && c.l <= 0.65 && ((c.h >= 70 && c.h <= 160) || (c.h >= 35 && c.h <= 50) || (c.h >= 170 && c.h <= 195)));
  if (dark && neon) {
    findings.push({ id: 'black-neon', cat: 'color', points: 4, count: 1, why: 'Near-black ground with neon green, cyan or amber: the "terminal / hacker" default.', fix: 'If the concept truly is a terminal, use a real system (teletext, ANSI, man-page). Otherwise choose a dark colour with a hue.' });
  }
  return { findings, signals };
}

// ---------------------------------------------------------------- scanning

function prepare(text, file) {
  const ext = extname(file).toLowerCase();
  const kind = STYLE_EXT.has(ext) ? 'style' : 'markup';
  let ignored = 0;
  const clean = stripComments(text.replace(IGNORE_REGION, (m) => { ignored++; return blank(m); }));
  return { file, kind, ignored, text: clean, copy: kind === 'style' ? '' : stripStyles(clean), nl: newlineIndex(text) };
}

function runRules(ctx, hits) {
  for (const rule of RULES) {
    const scope = rule.scope === 'copy' ? ctx.copy : ctx.text;
    if (!scope) continue;
    const ms = rule.test ? rule.test({ text: ctx.text, copy: ctx.copy }) : matchAll(scope, rule.re);
    if (!ms.length) continue;
    const h = (hits[rule.id] ||= { rule, matches: [] });
    for (const m of ms) h.matches.push({ file: ctx.file, line: lineAt(ctx.nl, m.index), text: m.text.trim().slice(0, 60) });
  }
}

/** Scan a set of {file, text} sources as one project. */
export function scanSources(sources) {
  sources = sources.filter((s) => !s.text.includes('slop-scan-ignore-file'));
  const hits = {};
  let joined = '', markup = false, ignored = 0;
  for (const s of sources) {
    const ctx = prepare(s.text, s.file);
    ignored += ctx.ignored;
    if (ctx.kind === 'markup') markup = true;
    runRules(ctx, hits);
    joined += '\n' + ctx.text;
  }
  const findings = [];
  for (const { rule, matches } of Object.values(hits)) {
    const counted = Math.max(0, Math.min(matches.length - (rule.free || 0), rule.cap));
    if (!counted) continue;
    const entry = { id: rule.id, cat: rule.cat, points: counted * rule.weight, count: matches.length, why: rule.why, fix: rule.fix, where: matches.slice(0, 5) };
    if (rule.id === 'slop-lexicon') {
      const tally = {};
      for (const m of matches) tally[m.text.toLowerCase()] = (tally[m.text.toLowerCase()] || 0) + 1;
      entry.words = Object.entries(tally).sort((a, b) => b[1] - a[1]).map(([w, n]) => (n > 1 ? `"${w}" ×${n}` : `"${w}"`));
    }
    findings.push(entry);
  }
  const proj = projectChecks({ text: joined, markup });
  findings.push(...proj.findings);
  findings.sort((a, b) => b.points - a.points);

  const raw = findings.reduce((s, f) => s + f.points, 0);
  const bonus = Math.min(12, proj.signals.length * 1.5);
  const net = Math.max(0, raw - bonus);
  const index = Math.round(100 * (1 - Math.exp(-net / 45)));
  return { index, grade: grade(index), raw, bonus, ignored, files: sources.map((s) => s.file), findings, signals: proj.signals };
}

export function grade(i) {
  if (i <= 12) return 'Art-directed';
  if (i <= 30) return 'Minor tells';
  if (i <= 55) return 'Template-y';
  if (i <= 75) return 'Generic AI';
  return 'Pure slop';
}

export function scanText(text, file = 'input.html') {
  return scanSources([{ file, text }]);
}

export function collectFiles(paths, cwd = process.cwd()) {
  const out = [];
  const walk = (p) => {
    let st;
    try { st = statSync(p); } catch { return; }
    if (st.isDirectory()) {
      if (SKIP_DIRS.has(basename(p))) return;
      for (const f of readdirSync(p)) walk(join(p, f));
    } else if (SCAN_EXT.has(extname(p).toLowerCase()) && !/\.min\.(?:js|css)$/.test(p) && st.size <= MAX_BYTES) {
      out.push(p);
    }
  };
  for (const p of paths) walk(p);
  return out.map((f) => ({ file: relative(cwd, f) || f, text: readFileSync(f, 'utf8') }));
}

export function scanPaths(paths, cwd) {
  return scanSources(collectFiles(paths, cwd));
}

// ---------------------------------------------------------------- formatting

export function formatReport(r, { color = false } = {}) {
  const c = (code, s) => (color ? `\x1b[${code}m${s}\x1b[0m` : s);
  const sev = r.index > 55 ? 31 : r.index > 30 ? 33 : 32;
  const lines = [];
  lines.push(c(1, 'ART DIRECTOR · slop scan'));
  lines.push(`files: ${r.files.length}   slop index: ${c(`1;${sev}`, `${r.index}/100`)}  ${c(sev, r.grade)}`);
  lines.push(c(2, `raw ${r.raw} pts, taste bonus -${r.bonus}${r.ignored ? `, ${r.ignored} ignored region${r.ignored > 1 ? 's' : ''} not scanned` : ''}`));
  if (!r.findings.length) lines.push('', c(32, 'No slop tells found.'));
  const cats = ['type', 'color', 'layout', 'motion', 'decoration', 'copy', 'craft'];
  for (const cat of cats) {
    const fs = r.findings.filter((f) => f.cat === cat);
    if (!fs.length) continue;
    lines.push('', c(1, cat.toUpperCase()));
    for (const f of fs) {
      lines.push(`  ${c(sev === 32 ? 33 : 31, '✗')} ${c(1, f.id)} ${f.count > 1 ? `×${f.count} ` : ''}${c(2, `(+${f.points})`)}  ${f.why}`);
      if (f.words) lines.push(`      ${c(2, f.words.slice(0, 10).join(', '))}`);
      if (f.where?.length) lines.push(`      ${c(2, f.where.map((w) => `${w.file}:${w.line}`).join('  '))}`);
      lines.push(`      ${c(36, '→')} ${f.fix}`);
    }
  }
  if (r.signals.length) lines.push('', `${c(32, 'Taste signals')}: ${r.signals.join(', ')}`);
  return lines.join('\n');
}
