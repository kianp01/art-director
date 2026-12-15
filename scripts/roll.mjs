#!/usr/bin/env node
// Roll a coherent set of art-direction constraints.
//   node scripts/roll.mjs --subject "night bus timetable app" [--seed x] [--direction id] [--wild] [--count 3] [--json]

import { loadLibrary } from './lib/library.mjs';
import { roll, rollMarkdown } from './lib/roll.mjs';

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const flag = (n) => args.includes(n);

if (flag('--help') || flag('-h')) {
  console.log(`roll: seeded art-direction constraints that push a model off its defaults.

usage: node scripts/roll.mjs [--subject "..."] [--seed S] [--direction ID] [--wild] [--count N] [--json] [--list]

  --subject     what the site is for (it also seeds the roll)
  --seed        any string; the same seed + subject gives the same roll
  --direction   lock the direction (see --list)
  --wild        ignore direction coherence: mix any type, palette and motion
  --count N     roll N alternatives (for offering options)
  --list        list direction ids`);
  process.exit(0);
}

const lib = loadLibrary();
if (flag('--list')) {
  for (const d of lib.directions) console.log(`${d.id.padEnd(20)} ${d.oneLiner}`);
  process.exit(0);
}

const count = Math.max(1, Number(opt('--count', 1)));
const base = opt('--seed', Math.random().toString(36).slice(2, 8));
const rolls = [];
const used = new Set();
for (let i = 0; rolls.length < count && i < count * 20; i++) {
  const r = roll(lib, { seed: count > 1 ? `${base}-${i}` : base, subject: opt('--subject'), direction: opt('--direction'), wild: flag('--wild') });
  if (count > 1 && !opt('--direction') && used.has(r.direction.id)) continue; // distinct directions when offering options
  used.add(r.direction.id);
  rolls.push(r);
}

if (flag('--json')) {
  console.log(JSON.stringify(rolls.map((r) => ({ ...r, direction: r.direction.id, type: r.type.id, palette: r.palette.id, motion: r.motion.id, layout: r.layout.id, signature: r.signature.id })), null, 2));
} else {
  console.log(rolls.map(rollMarkdown).join('\n---\n\n'));
}
