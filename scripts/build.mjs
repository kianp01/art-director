#!/usr/bin/env node
// Validates the library and regenerates derived files:
//   references/directions.md, references/library.md   (from library/*.json)
//   integrations/*                                    (from PROMPT.md)
// Run after editing library/*.json or PROMPT.md:  node scripts/build.mjs   (or --check)

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { loadLibrary, validateLibrary, directionsDoc, libraryDoc, ROOT } from './lib/library.mjs';

const check = process.argv.includes('--check');
const lib = loadLibrary();
const errs = validateLibrary(lib);
// every signature's technique must have a recipe heading in references/techniques.md
const techMd = readFileSync(join(ROOT, 'references', 'techniques.md'), 'utf8');
for (const sig of lib.signatures) {
  if (sig.technique !== 'none' && !techMd.includes(`## \`${sig.technique}\``)) errs.push(`signature ${sig.id}: no recipe "## \`${sig.technique}\`" in references/techniques.md`);
}
if (errs.length) {
  console.error('Library problems:\n  ' + errs.join('\n  '));
  process.exit(1);
}

// Fill the compact directions table inside PROMPT.md (between markers).
const promptPath = join(ROOT, 'PROMPT.md');
const promptSrc = readFileSync(promptPath, 'utf8');
const table = lib.directions.map((d) => {
  const t = lib.byId.type[d.type[0]], p = lib.byId.palettes[d.palettes[0]];
  const c = p.colors;
  return `- **${d.name}**: ${d.oneLiner} *Touchstones:* ${d.touchstones.slice(0, 3).join(', ')}. *Type:* ${t.display} + ${t.text}. *Palette:* bg ${c.bg}, ink ${c.ink}, accent ${c.accent}${c.accent2 ? `, ${c.accent2}` : ''}. *Avoid:* ${d.avoid[0]}.`;
}).join('\n');
const promptFull = promptSrc.replace(/(<!-- BEGIN:directions -->)[\s\S]*?(<!-- END:directions -->)/, `$1\n${table}\n$2`);

const prompt = promptFull.replace(/^<!--[\s\S]*?-->\s*/, '').replace(/<!-- (?:BEGIN|END):directions -->\n?/g, '');
const note = '<!-- GENERATED from PROMPT.md by scripts/build.mjs -->';

const outputs = {
  'PROMPT.md': promptFull,
  'references/directions.md': directionsDoc(lib),
  'references/library.md': libraryDoc(lib),
  'integrations/cursor/art-director.mdc': `---\ndescription: Art direction for websites and UI. Use when building or styling any web page, landing page, portfolio or front-end component, so it doesn't come out as generic AI output.\nglobs: "**/*.{html,css,scss,jsx,tsx,vue,svelte,astro}"\nalwaysApply: false\n---\n${note}\n\n${prompt}`,
  'integrations/AGENTS.md': `${note}\n<!-- Append this to your repository's AGENTS.md (Codex, Jules, Amp, Zed, Aider and other agents read it). -->\n\n## Web design: Art Director rules\n\n${prompt.replace(/^# /gm, '### ')}`,
  'integrations/copilot-instructions.md': `${note}\n<!-- Save as .github/copilot-instructions.md -->\n\n${prompt}`,
  'integrations/windsurf-rules.md': `${note}\n<!-- Save as .windsurf/rules/art-director.md -->\n\n${prompt}`,
  'integrations/CLAUDE.md': `${note}\n<!-- Append to a project's CLAUDE.md if you prefer a rule over the skill. -->\n\n${prompt}`,
};

let stale = 0;
for (const [rel, content] of Object.entries(outputs)) {
  const path = join(ROOT, rel);
  let prev = null;
  try { prev = readFileSync(path, 'utf8'); } catch {}
  if (prev === content) continue;
  stale++;
  if (check) { console.error(`stale: ${rel}`); continue; }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
  console.log(`wrote ${rel}`);
}
if (check && stale) process.exit(1);
console.log(`library ok: ${lib.directions.length} directions, ${lib.type.length} type pairings, ${lib.palettes.length} palettes, ${lib.layouts.length} layouts, ${lib.signatures.length} signatures, ${lib.motion.length} motion personalities, ${lib.conceits.length} conceits`);
