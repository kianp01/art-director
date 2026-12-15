// Seeded constraint roller. Models collapse to the same few outputs; random but coherent
// constraints break that pattern. The same seed always gives the same roll.

import { fontLinks, tokensCss } from './library.mjs';

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * @param lib  loaded library
 * @param opts { seed?, subject?, direction?, wild? }
 */
export function roll(lib, opts = {}) {
  const seed = String(opts.seed ?? Math.random().toString(36).slice(2, 8));
  const rnd = mulberry32(hashSeed(seed + '|' + (opts.subject || '')));
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];

  const direction = opts.direction ? lib.byId.directions[opts.direction] : pick(lib.directions);
  if (!direction) throw new Error(`Unknown direction "${opts.direction}". Options: ${lib.directions.map((d) => d.id).join(', ')}`);

  const type = opts.wild ? pick(lib.type) : lib.byId.type[pick(direction.type)];
  const palette = opts.wild ? pick(lib.palettes) : lib.byId.palettes[pick(direction.palettes)];
  const motion = opts.wild ? pick(lib.motion) : lib.byId.motion[direction.motion];
  const layout = pick(lib.layouts);
  const signature = pick(lib.signatures);
  const conceit = pick(lib.conceits);
  return { seed, subject: opts.subject || null, wild: !!opts.wild, direction, type, palette, motion, layout, signature, conceit };
}

export function rollMarkdown(r) {
  const d = r.direction;
  return `# Art direction roll · seed \`${r.seed}\`${r.wild ? ' · WILD' : ''}
${r.subject ? `\n**Subject:** ${r.subject}\n` : ''}
> Constraints are provocations, not orders. Keep what fits the subject, swap what fights it,
> and write down why. A swap must be *more* specific than what it replaces, never more generic.

## Direction: ${d.name} (\`${d.id}\`)
${d.oneLiner}
Touchstones: ${d.touchstones.join(', ')}.
Layout logic: ${d.layout}
Texture: ${d.texture}
Rules: ${d.rules.join('; ')}.
Avoid: ${d.avoid.join('; ')}.

## Type: ${r.type.name} (\`${r.type.id}\`)
Display **${r.type.display}**, text **${r.type.text}**${r.type.mono ? `, mono **${r.type.mono}**` : ''}. ${r.type.character}
Moves: ${r.type.moves.join('; ')}.

\`\`\`html
${fontLinks(r.type)}
\`\`\`

## Palette: ${r.palette.name} (\`${r.palette.id}\`)
*${r.palette.source}*
${Object.entries(r.palette.colors).map(([k, v]) => `- \`--${k}\` ${v}`).join('\n')}

Use: ${r.palette.use}

## Layout archetype: ${r.layout.name}
${r.layout.desc}

## Signature move: ${r.signature.name}
${r.signature.desc}${r.signature.technique !== 'none' ? ` Recipe: references/techniques.md → \`${r.signature.technique}\`.` : ''}

## Motion: ${r.motion.name}
${r.motion.feel} ${r.motion.durations} Easing \`${r.motion.easing}\`.

## Conceit prompt
What if the page were **${r.conceit}**? (If the subject's own world has a better object, use that.)

## Starter tokens
\`\`\`css
${tokensCss(r.palette, r.type)}
\`\`\`

## Now write the brief
\`\`\`
CONCEPT:    The page is ___ because ___
DIRECTION:  ${d.name}, bent toward ___
TYPE:       ${r.type.display} / ${r.type.text}. Largest size ___, ratio ___
COLOR:      dominant ___ / support ___ / accent ___, allowed only on ___
LAYOUT:     ${r.layout.name}. First screen = ___
SIGNATURE:  ${r.signature.name}, applied to ___
MOTION:     ${r.motion.name}. The one choreographed moment = ___
VOICE:      ___, ___, ___. Sample headline: "___"
REFUSE:     ___, ___, ___
\`\`\`
`;
}
