#!/usr/bin/env node
// slop-scan-ignore-file  (this script writes quoted slop into the page, inside ignore regions)
//
// Builds the generated parts of site/index.html and site/404.html from the toolkit itself, so
// every number on the page is real:
//   - the red-pencil marks and margin notes on the proof (counts come from slop-scan's findings)
//   - the palette deck, directions index and contents slip (from library/)
//   - the scanner printout (real output) and the page's own slop index
//
//   node site/build.mjs

import { readFileSync, writeFileSync, copyFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { scanPaths, scanSources, formatReport, RULES } from '../scripts/lib/scan.mjs';
import { loadLibrary } from '../scripts/lib/library.mjs';

const SITE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(SITE, '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const quoted = (s) => `<!-- slop-scan-ignore-start: quoted examples -->${s}<!-- slop-scan-ignore-end -->`;
const f = (n) => Math.round(n * 10) / 10;
const pct = (n, of) => `${f((n / of) * 1000) / 10}%`;

// ------------------------------------------------------------------ data from the toolkit

const lib = loadLibrary();
const pkg = JSON.parse(read('package.json'));
const before = scanPaths([join(ROOT, 'examples/leadline-before.html')], ROOT);
const after = scanPaths([join(ROOT, 'examples/leadline-after.html')], ROOT);
const hits = (id) => before.findings.find((x) => x.id === id)?.count ?? 0;
const PROJECT_CHECKS = 5; // no-typeface, no-reduced-motion, no-focus-style, cream-serif-rust, black-neon
const checks = RULES.length + PROJECT_CHECKS;
const recipes = (read('references/techniques.md').match(/^## `/gm) || []).length;
const tools = (read('mcp/server.mjs').match(/inputSchema/g) || []).length;
const verifiedType = lib.type.filter((t) => t.google?.length || t.fontshare).length;
const brief = read('examples/README.md').match(/## The brief behind[\s\S]*?```\n([\s\S]*?)```/)[1].trimEnd();
// typed brief as label / value pairs, so wrapped lines keep their hanging indent at any width
const briefRows = [];
for (const ln of brief.split('\n')) {
  const m = ln.match(/^([A-Z]+):\s+(.*)$/);
  if (m) briefRows.push([m[1], m[2]]); else if (briefRows.length) briefRows.at(-1)[1] += ' ' + ln.trim();
}
const briefHtml = briefRows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('\n');

// ------------------------------------------------------------------ the hand (seeded, so builds are stable)

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const R = rng(1440);
const jit = (amt) => (R() - 0.5) * 2 * amt;

function smooth(pts) { // Catmull-Rom through the points, as cubic Béziers
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}
const plen = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

function ellipse(cx, cy, rx, ry) { // a hand circle: overshoots, drifts outward, never quite closes
  const turns = 1.1 + R() * 0.12, start = -Math.PI * (0.6 + R() * 0.3), tilt = jit(0.06), n = 28, pts = [];
  for (let k = 0; k <= n; k++) {
    const t = start + turns * 2 * Math.PI * (k / n), grow = 1 + 0.08 * (k / n) + jit(0.02);
    const x = Math.cos(t) * rx * grow, y = Math.sin(t) * ry * grow;
    pts.push([cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)]);
  }
  return pts;
}
function line(x1, y1, x2, y2, bow = 0, wob = 2.5, n = 7) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / len, ny = (x2 - x1) / len, pts = [];
  for (let k = 0; k <= n; k++) {
    const t = k / n, o = bow * Math.sin(Math.PI * t) + (k && k < n ? jit(wob) : 0);
    pts.push([x1 + (x2 - x1) * t + nx * o, y1 + (y2 - y1) * t + ny * o]);
  }
  return pts;
}
function wave(x1, x2, y, amp = 7, period = 44) {
  const pts = [];
  for (let x = x1; x <= x2 + 0.1; x += period / 4) pts.push([x, y + amp * Math.sin(((x - x1) / period) * 2 * Math.PI) + jit(1.2)]);
  return pts;
}
function curve(x1, y1, cx, cy, x2, y2, n = 14) {
  const pts = [];
  for (let k = 0; k <= n; k++) {
    const t = k / n, u = 1 - t, w = k && k < n ? 1.6 : 0;
    pts.push([u * u * x1 + 2 * u * t * cx + t * t * x2 + jit(w), u * u * y1 + 2 * u * t * cy + t * t * y2 + jit(w)]);
  }
  return pts;
}
function arrow(x1, y1, x2, y2, cx, cy, size = 24) {
  if (cx == null) {
    const len = Math.hypot(x2 - x1, y2 - y1);
    cx = (x1 + x2) / 2 - ((y2 - y1) / len) * len * 0.1;
    cy = (y1 + y2) / 2 + ((x2 - x1) / len) * len * 0.1;
  }
  const body = curve(x1, y1, cx, cy, x2, y2);
  const [ex, ey] = body.at(-1), [px, py] = body.at(-3);
  const a = Math.atan2(ey - py, ex - px);
  const heads = [-1, 1].map((s) => line(ex, ey, ex - size * Math.cos(a + s * 0.5), ey - size * Math.sin(a + s * 0.5), 0, 0.8, 2));
  return [body, ...heads];
}

// ------------------------------------------------------------------ the proof (sheet units: 2000 × 1250)

const W = 2000, H = 1250;
const IMG = { x: 40, y: 150, w: 1300 };
const K = IMG.w / 1440;
IMG.h = 900 * K;
const P = (sx, sy) => [IMG.x + sx * K, IMG.y + sy * K]; // screenshot px → sheet units

const MARKS = [
  { note: { x: 56, y: 22, w: 520, text: 'a rocket. for a job queue.' }, num: [196, 150],
    strokes: [ellipse(...P(114, 34), 32, 27)], arrow: arrow(150, 84, 144, 146) },
  { note: { x: 600, y: 18, w: 700, text: 'Inter. nobody picked a typeface.' }, num: [404, 318],
    strokes: [], arrow: arrow(650, 80, 424, 340, 500, 150) },
  { note: { x: 1400, y: 283, w: 570, text: 'sparkle badge. kill it.' }, num: [854, 282],
    strokes: [ellipse(...P(720, 175), 152, 26)], arrow: arrow(1388, 302, 858, 310) },
  { note: { x: 1400, y: 366, w: 570, text: 'supercharge how, exactly?' }, num: [826, 364],
    strokes: [line(...P(400, 268), ...P(862, 261), 3, 2.5), line(...P(410, 279), ...P(852, 273), -2, 2.5)], arrow: arrow(1388, 385, 836, 389) },
  { note: { x: 1400, y: 449, w: 570, text: 'gradient text. purple. sigh.' }, num: [982, 462],
    strokes: [wave(...[P(418, 380)[0], P(1022, 380)[0]], P(0, 380)[1])], arrow: arrow(1388, 467, 978, 489) },
  { note: { x: 1400, y: 532, w: 570, text: `${hits('slop-lexicon')} filler words on one page` }, num: [1012, 530],
    strokes: [line(...P(416, 418), ...P(614, 419), 2, 1.5, 4), line(...P(934, 418), ...P(1022, 418), 1, 1.5, 3),
      line(...P(946, 446), ...P(1058, 447), 1, 1.5, 3), line(...P(622, 474), ...P(798, 474), 2, 1.5, 4)],
    arrow: arrow(1388, 551, 1004, 552) },
  { note: { x: 1400, y: 615, w: 570, text: "'get started' doing what?" }, num: [736, 598],
    strokes: [ellipse(...P(620, 543), 116, 36)], arrow: arrow(1388, 634, 712, 612, 1060, 560) },
  { note: { x: 1400, y: 712, w: 570, text: `${hits('centered-everything')} things on the centre line` }, num: [712, 262],
    strokes: [line(...P(720, 102), ...P(721, 642), 0, 3, 10)], arrow: arrow(1388, 731, 702, 724) },
  { note: { x: 320, y: 984, w: 800, text: "no product anywhere. a grey box that says 'dashboard screenshot'." }, num: [1084, 784],
    strokes: [line(...P(300, 684), ...P(1140, 896), 6, 4), line(...P(1140, 684), ...P(300, 896), -6, 4)] },
  { note: { x: 1400, y: 810, w: 570, text: `overleaf: ${hits('llm-names')} made-up reviews, ${hits('fake-stats')} made-up stats and a 'most popular' plan. PTO` }, num: [1372, 1000],
    strokes: [], arrow: arrow(1640, 980, 1700, 1210, 1700, 1080), numAt: [1296, 946] },
];
const SCORE = { note: { x: 1430, y: 0, w: 560 }, circle: ellipse(1508, 100, 118, 84) };

// choreography: each group starts on a beat; strokes inside a group are sequential at hand speed
const BEAT = 0.42, START = 0.45;
const path = (pts, d0, cls = '') => {
  const dur = f((0.07 + plen(pts) / 4400) * 100) / 100;
  return { html: `<path${cls ? ` class="${cls}"` : ''} pathLength="1" d="${smooth(pts)}" style="--d:${f(d0 * 100) / 100}s;--dur:${dur}s"/>`, dur };
};
let marksSvg = '', notesLis = '';
MARKS.forEach((m, i) => {
  let t = START + i * BEAT, out = '';
  for (const s of m.strokes) { const p = path(s, t); out += p.html; t += p.dur + 0.02; }
  for (const s of m.arrow || []) { const p = path(s, t, 'arrow'); out += p.html; t += p.dur + 0.02; }
  const [nx, ny] = m.numAt || m.num;
  out += `<text class="num" x="${nx}" y="${ny}">${i + 1}</text>`;
  marksSvg += `<g>${out}</g>\n`;
  m.noteDelay = f((t - 0.12) * 100) / 100;
});
{
  const t = START + MARKS.length * BEAT + 0.2;
  const p = path(SCORE.circle, t, 'heavy');
  marksSvg += `<g>${p.html}</g>\n`;
  SCORE.noteDelay = f((t - 0.25) * 100) / 100;
}
const noteStyle = (n, d) => `--x:${pct(n.x, W)};--y:${pct(n.y, H)};--w:${pct(n.w, W)};--d:${d}s`;
notesLis += `<li class="note score" style="${noteStyle(SCORE.note, SCORE.noteDelay)}"><span class="big">${before.index}</span><span class="sub">/100. send it back.</span></li>\n`;
MARKS.forEach((m) => { notesLis += `<li class="note" style="${noteStyle(m.note, m.noteDelay)}">${esc(m.note.text)}</li>\n`; });
const notesHtml = quoted(`\n<ol class="notes" aria-label="The art director's notes">\n${notesLis}</ol>\n`);

// the print underneath: crop marks and a non-photo-blue dimension line
const crop = (x, y, sx, sy) => `<path d="M${f(x + sx * 14)} ${f(y)}h${sx * 40}M${f(x)} ${f(y + sy * 14)}v${sy * 40}"/>`;
const x2 = IMG.x + IMG.w, y2 = IMG.y + IMG.h;
const baseSvg = `<g class="crop">${crop(IMG.x, IMG.y, -1, -1)}${crop(x2, IMG.y, 1, -1)}${crop(IMG.x, y2, -1, 1)}${crop(x2, y2, 1, 1)}</g>
<g class="dim"><path d="M${IMG.x} 112v24M${x2} 112v24M${IMG.x} 124H${IMG.x + IMG.w / 2 - 92}M${IMG.x + IMG.w / 2 + 92} 124H${x2}"/><text x="${IMG.x + IMG.w / 2}" y="134">1440 px</text></g>`;

// a reusable tick for the job ticket, and the 404's strike
const tickD = smooth([[4, 30], [12, 38], [20, 48], [30, 30], [44, 12], [58, 2]]);
const sprite = `<symbol id="tick" viewBox="0 0 64 52"><path pathLength="1" d="${tickD}"/></symbol>`;
const x404 = [line(40, 60, 960, 330, 14, 6, 9), line(70, 330, 930, 52, -12, 6, 9)].map((p) => `<path d="${smooth(p)}"/>`).join('')
  + `<path d="${smooth(ellipse(500, 196, 470, 170))}"/>`;

// ------------------------------------------------------------------ library blocks

const paletteChips = (c) => [...new Set([c.bg, c.surface, c.wash, c.ink, c.muted, c.accent, c.accent2, c.accent3].filter(Boolean).map((h) => h.toUpperCase()))];
const palettesHtml = lib.palettes.map((p) => {
  const chips = paletteChips(p.colors);
  return `<li class="blade" tabindex="0" data-name="${esc(p.name)}" data-source="${esc(p.source)}" data-hex="${chips.join(' ')}">`
    + `<span class="chips">${chips.map((h) => `<span style="background:${h}"></span>`).join('')}</span>`
    + `<span class="blade-name">${esc(p.name)}</span></li>`;
}).join('\n');
const p0 = lib.palettes[0], c0 = paletteChips(p0.colors);
const readoutHtml = `<p class="r-name">${esc(p0.name)}</p><p class="r-source">${esc(p0.source)}</p><p class="r-hex">${c0.map((h) => `<span><i style="background:${h}"></i>${h}</span>`).join('')}</p>`;

const directionsHtml = lib.directions.map((d) => `<li><span class="d-name">${esc(d.name)}</span> <span class="d-line">${esc(d.oneLiner)}</span></li>`).join('\n');

const contents = [
  ['Art directions, with real touchstones', lib.directions.length],
  [`Type pairings (${verifiedType} with checked font links)`, lib.type.length],
  ['Palettes, contrast-checked', lib.palettes.length],
  ['Layout archetypes', lib.layouts.length],
  ['Signature moves', lib.signatures.length],
  ['Copy-paste code recipes', recipes],
  ['Motion personalities', lib.motion.length],
  ['"The page is…" conceits', lib.conceits.length],
  ['Slop checks in the scanner', checks],
  ['Tools on the MCP server', tools],
];
const contentsHtml = contents.map(([k, v]) => `<li><span>${esc(k)}</span><b>${v}</b></li>`).join('\n');

const report = formatReport(before);
const printoutHtml = quoted(`<pre class="feed" tabindex="0" aria-label="slop-scan report for leadline-before.html">${esc(report)}</pre>`);

// ------------------------------------------------------------------ write

const fill = (html, key, value) => {
  const re = new RegExp(`(<!-- BEGIN:${key} -->)[\\s\\S]*?(<!-- END:${key} -->)`, 'g');
  if (!html.includes(`<!-- BEGIN:${key} -->`)) throw new Error(`missing marker ${key}`);
  return html.replace(re, (_, a, b) => `${a}${value}${b}`);
};
const blocks = {
  marks: `\n${marksSvg}`, base: baseSvg, notes: notesHtml, sprite, palettes: quoted(`\n${palettesHtml}\n`), readout: quoted(readoutHtml),
  directions: `\n${directionsHtml}\n`, contents: `\n${contentsHtml}\n`, printout: printoutHtml, brief: quoted(`\n${briefHtml}\n`),
  'before-index': String(before.index), 'after-index': String(after.index), checks: String(checks),
  lexicon: String(hits('slop-lexicon')), version: esc(pkg.version), x404,
};

let html = readFileSync(join(SITE, 'index.html'), 'utf8');
for (const [k, v] of Object.entries(blocks)) if (html.includes(`<!-- BEGIN:${k} -->`)) html = fill(html, k, v);

// the page's own score, scanned as a project (markup + styles + script), with and without the quoted examples
const siteFiles = (page) => [{ file: 'site/index.html', text: page }, ...['site.css', 'base.css', 'site.js'].map((n) => ({ file: `site/${n}`, text: readFileSync(join(SITE, n), 'utf8') }))];
const own = scanSources(siteFiles(html));
const raw = scanSources(siteFiles(html.replace(/slop-scan-ignore-(start|end)/g, 'quoted')));
html = fill(html, 'self-index', String(own.index));
html = fill(html, 'self-raw', String(raw.index));
writeFileSync(join(SITE, 'index.html'), html);

let nf = readFileSync(join(SITE, '404.html'), 'utf8');
nf = fill(nf, 'x404', x404);
writeFileSync(join(SITE, '404.html'), nf);

mkdirSync(join(SITE, 'img'), { recursive: true });
copyFileSync(join(ROOT, 'assets/base.css'), join(SITE, 'base.css'));
copyFileSync(join(ROOT, 'examples/screenshots/after.png'), join(SITE, 'img/after.png'));
// The two Leadline pages ship with the site so its links work when hosted on their own.
// The copies are marked so a scan of site/ doesn't count the deliberate slop twice.
mkdirSync(join(SITE, 'examples'), { recursive: true });
for (const name of ['leadline-before.html', 'leadline-after.html']) {
  const page = readFileSync(join(ROOT, 'examples', name), 'utf8');
  writeFileSync(join(SITE, 'examples', name), page.replace(/^(<!doctype html>)/i, '$1\n<!-- slop-scan-ignore-file: copied from examples/ by site/build.mjs -->'));
}
const jpg = join(SITE, 'img/before.jpg');
if (!existsSync(jpg)) {
  try { execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '82', join(ROOT, 'examples/screenshots/before.png'), '--out', jpg], { stdio: 'ignore' }); }
  catch { copyFileSync(join(ROOT, 'examples/screenshots/before.png'), jpg); }
}

console.log(`site built: before ${before.index}/100, after ${after.index}/100, this page ${own.index}/100 (${raw.index}/100 counting quoted examples, ${own.ignored} regions)`);
