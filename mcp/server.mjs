#!/usr/bin/env node
// Art Director MCP server. Zero dependencies; speaks MCP (JSON-RPC 2.0) over stdio.
// slop-scan-ignore-file
//   Claude Code:     claude mcp add art-director -- node /ABS/PATH/art-director/mcp/server.mjs
//   Claude Desktop / Cursor / Windsurf / VS Code: see README.md for the JSON config.

import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { createInterface } from 'node:readline';
import { loadLibrary, directionMd, ROOT } from '../scripts/lib/library.mjs';
import { roll, rollMarkdown } from '../scripts/lib/roll.mjs';
import { scanSources, scanPaths, formatReport } from '../scripts/lib/scan.mjs';

const VERSION = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version;
const PROTOCOLS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const REFS = ['process', 'directions', 'library', 'slop-catalog', 'typography', 'color', 'layout', 'motion', 'techniques', 'copy', 'critique'];
const lib = loadLibrary();
const readRef = (name) => readFileSync(join(ROOT, 'references', `${name}.md`), 'utf8');
const readRoot = (name) => readFileSync(join(ROOT, name), 'utf8');

// ------------------------------------------------------------------ tools

const TOOLS = [
  {
    name: 'art_direction_brief',
    description: 'START HERE before building or restyling any website or web UI. Returns the Art Director process, a seeded set of coherent constraints (direction, type with font links, palette hex values, layout archetype, signature move, motion, conceit) and the brief template to fill before writing code. Use it to avoid generic AI-looking design.',
    inputSchema: {
      type: 'object',
      properties: {
        subject: { type: 'string', description: 'What the site is for, as specifically as possible (e.g. "booking site for a 12-seat omakase counter in Lisbon").' },
        direction: { type: 'string', description: 'Optional: lock a direction id (see list_directions).' },
        seed: { type: 'string', description: 'Optional seed; the same seed and subject give the same constraints.' },
        options: { type: 'integer', minimum: 1, maximum: 5, description: 'How many contrasting constraint sets to return (default 1; use 3 to offer the user options).' },
      },
      required: ['subject'],
    },
  },
  {
    name: 'list_directions',
    description: 'List the 18 art directions (id, name, one-liner, best-for).',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'get_direction',
    description: 'Full spec for one art direction: touchstones, type pairings, palettes, layout logic, texture, motion, signature ideas, rules and pitfalls.',
    inputSchema: { type: 'object', properties: { id: { type: 'string', description: 'Direction id from list_directions.' } }, required: ['id'] },
  },
  {
    name: 'roll_constraints',
    description: 'Roll a seeded set of art-direction constraints. Use when the design feels familiar or generic, or to generate alternatives. wild=true deliberately mixes type, palette and motion across directions.',
    inputSchema: {
      type: 'object',
      properties: {
        subject: { type: 'string' }, seed: { type: 'string' }, direction: { type: 'string' },
        wild: { type: 'boolean', description: 'Ignore direction coherence.' },
      },
    },
  },
  {
    name: 'get_reference',
    description: `Read one Art Director reference document. Topics: ${REFS.join(', ')}.`,
    inputSchema: { type: 'object', properties: { topic: { type: 'string', enum: REFS } }, required: ['topic'] },
  },
  {
    name: 'find_technique',
    description: 'Search the copy-paste technique recipes (grain, scroll-driven animation, clip-path wipes, cursor-follow previews, halftone, duotone, misregistration, marquee, sidenotes, view transitions, draggable, ASCII, split-letter headline, WebGL contour field, fit-text and more). Returns matching recipes with code.',
    inputSchema: { type: 'object', properties: { query: { type: 'string', description: 'Technique id or keywords, e.g. "halftone", "scroll progress", "cursor".' } }, required: ['query'] },
  },
  {
    name: 'slop_scan',
    description: 'Scan HTML/CSS/JSX/Vue/Svelte code for generic-AI design tells (default fonts, purple gradients, template sections, card soup, emoji icons, banned marketing words, invented stats, missing craft). Returns a slop index from 0 to 100 (aim for under 15) with findings and fixes. Pass `code` (with `filename` for the extension), or `path` to a local file or directory.',
    inputSchema: {
      type: 'object',
      properties: {
        code: { type: 'string', description: 'Source code to scan.' },
        filename: { type: 'string', description: 'Filename for `code`, which decides CSS vs markup rules (default page.html).' },
        path: { type: 'string', description: 'Absolute path to a file or directory on this machine.' },
        format: { type: 'string', enum: ['text', 'json'], description: 'Output format (default text).' },
      },
    },
  },
];

function techniqueSections() {
  const md = readRef('techniques');
  return md.split(/\n(?=## `)/).filter((s) => s.startsWith('## `'));
}

async function callTool(name, a = {}) {
  switch (name) {
    case 'art_direction_brief': {
      const n = Math.min(5, Math.max(1, a.options || 1));
      const base = a.seed || Math.random().toString(36).slice(2, 8);
      const rolls = [], used = new Set();
      for (let i = 0; rolls.length < n && i < n * 20; i++) {
        const r = roll(lib, { seed: n > 1 ? `${base}-${i}` : base, subject: a.subject, direction: a.direction });
        if (n > 1 && !a.direction && used.has(r.direction.id)) continue;
        used.add(r.direction.id); rolls.push(r);
      }
      const process = readRef('process').split('\n## Worked examples')[0];
      return [
        `# Art Director brief kit for: ${a.subject}`,
        '',
        'Follow this order: interrogate the subject → concept → direction → write the brief → build → slop_scan → critique (get_reference topic "critique").',
        'Never use by default: Inter/Poppins/Space Grotesk-style fonts, purple/indigo gradients, the centred SaaS template, emoji icons, card soup, fade-ups everywhere, marketing filler words, or invented stats and testimonials. (get_reference "slop-catalog" has the full list, including second-order slop.)',
        '',
        n > 1 ? `## ${n} contrasting constraint sets: present these as options (sharp / bold / wild), recommend one` : '## Constraint set (provocations: keep what fits the subject, swap what fights it, say why)',
        '',
        rolls.map(rollMarkdown).join('\n---\n\n'),
        '',
        '---',
        '',
        process,
      ].join('\n');
    }
    case 'list_directions':
      return lib.directions.map((d) => `- \`${d.id}\` **${d.name}**: ${d.oneLiner} (best for: ${d.bestFor.join(', ')})`).join('\n');
    case 'get_direction': {
      const d = lib.byId.directions[a.id];
      if (!d) throw new UserError(`Unknown direction "${a.id}". Options: ${lib.directions.map((x) => x.id).join(', ')}`);
      const pals = d.palettes.map((id) => lib.byId.palettes[id]).map((p) => `- ${p.name} (\`${p.id}\`): ${Object.entries(p.colors).map(([k, v]) => `${k} ${v}`).join(', ')}. ${p.use}`).join('\n');
      return `${directionMd(d, lib)}\n### All palettes for this direction\n${pals}`;
    }
    case 'roll_constraints':
      return rollMarkdown(roll(lib, { seed: a.seed, subject: a.subject, direction: a.direction, wild: !!a.wild }));
    case 'get_reference':
      if (!REFS.includes(a.topic)) throw new UserError(`Unknown topic. Options: ${REFS.join(', ')}`);
      return readRef(a.topic);
    case 'find_technique': {
      const q = String(a.query || '').toLowerCase().split(/\s+/).filter(Boolean);
      const secs = techniqueSections();
      const scored = secs.map((s) => {
        const head = s.split('\n')[0].toLowerCase(), body = s.toLowerCase();
        return { s, score: q.reduce((n, w) => n + (head.includes(w) ? 5 : 0) + (body.includes(w) ? 1 : 0), 0) };
      }).filter((x) => x.score > 0).sort((x, y) => y.score - x.score).slice(0, 3);
      if (!scored.length) return `No match. Available techniques:\n${secs.map((s) => s.split('\n')[0].replace('## ', '- ')).join('\n')}`;
      return scored.map((x) => x.s).join('\n\n---\n\n');
    }
    case 'slop_scan': {
      let report;
      if (a.code) report = scanSources([{ file: a.filename || 'page.html', text: a.code }]);
      else if (a.path) {
        const p = resolve(a.path);
        if (!existsSync(p)) throw new UserError(`Path not found: ${p}`);
        report = scanPaths([p], statSync(p).isDirectory() ? p : dirname(p));
        if (!report.files.length) throw new UserError('No scannable files (.html .css .jsx .tsx .vue .svelte .astro …) at that path.');
      } else throw new UserError('Provide `code` or `path`.');
      return a.format === 'json' ? JSON.stringify(report, null, 2) : formatReport(report) + `\n\nTarget: under 15. Fix findings or justify each one in the brief.`;
    }
    default:
      throw new RpcError(-32602, `Unknown tool: ${name}`);
  }
}

// ------------------------------------------------------------------ prompts & resources

const PROMPTS = [
  { name: 'art-director', description: 'The full Art Director system prompt for designing a website that does not look AI-generated.', arguments: [{ name: 'subject', description: 'What the site is for', required: false }] },
  { name: 'critique', description: 'Critique an existing page with the 8-dimension rubric, then list concrete fixes.', arguments: [{ name: 'target', description: 'File path, URL or a description of the page', required: false }] },
];

function getPrompt(name, args = {}) {
  if (name === 'art-director') {
    const body = readRoot('PROMPT.md').replace(/^<!--[\s\S]*?-->\s*/, '').replace(/<!-- (?:BEGIN|END):directions -->\n?/g, '');
    const text = args.subject ? `${body}\n\n---\n\nThe subject: **${args.subject}**. Start with the interrogation and the noun harvest, then write the brief.` : body;
    return { description: PROMPTS[0].description, messages: [{ role: 'user', content: { type: 'text', text } }] };
  }
  if (name === 'critique') {
    const text = `${readRef('critique')}\n\n---\n\nCritique ${args.target ? `**${args.target}**` : 'the page we are working on'} with this rubric. Run slop_scan on it first. Give each of the 8 scores one sentence of evidence, list a concrete fix for every score below 4, and implement the two highest-impact fixes.`;
    return { description: PROMPTS[1].description, messages: [{ role: 'user', content: { type: 'text', text } }] };
  }
  throw new RpcError(-32602, `Unknown prompt: ${name}`);
}

const RESOURCES = [
  { uri: 'artdirector://skill', name: 'SKILL.md', description: 'Art Director skill overview and loop', mimeType: 'text/markdown', read: () => readRoot('SKILL.md') },
  { uri: 'artdirector://prompt', name: 'PROMPT.md', description: 'Standalone system prompt', mimeType: 'text/markdown', read: () => readRoot('PROMPT.md') },
  { uri: 'artdirector://base.css', name: 'base.css', description: 'Modern reset, fluid type scale and craft defaults', mimeType: 'text/css', read: () => readFileSync(join(ROOT, 'assets', 'base.css'), 'utf8') },
  ...REFS.map((r) => ({ uri: `artdirector://references/${r}`, name: `${r}.md`, description: `Reference: ${r}`, mimeType: 'text/markdown', read: () => readRef(r) })),
];

// ------------------------------------------------------------------ JSON-RPC plumbing

class RpcError extends Error { constructor(code, message) { super(message); this.code = code; } }
class UserError extends Error {}

const send = (msg) => process.stdout.write(JSON.stringify(msg) + '\n');

async function handle(msg) {
  const { id, method, params = {} } = msg;
  const isRequest = id !== undefined && id !== null;
  try {
    let result;
    switch (method) {
      case 'initialize':
        result = {
          protocolVersion: PROTOCOLS.includes(params.protocolVersion) ? params.protocolVersion : PROTOCOLS[1],
          capabilities: { tools: {}, prompts: {}, resources: {} },
          serverInfo: { name: 'art-director', version: VERSION },
          instructions: 'Art Director makes AI-built websites look art-directed instead of generic. Before building or restyling any web page, call art_direction_brief with the subject. Before finishing, call slop_scan on the code and fix the findings.',
        };
        break;
      case 'ping': result = {}; break;
      case 'tools/list': result = { tools: TOOLS }; break;
      case 'tools/call':
        try {
          const text = await callTool(params.name, params.arguments || {});
          result = { content: [{ type: 'text', text }] };
        } catch (e) {
          if (e instanceof RpcError) throw e;
          result = { content: [{ type: 'text', text: `Error: ${e.message}` }], isError: true };
        }
        break;
      case 'prompts/list': result = { prompts: PROMPTS }; break;
      case 'prompts/get': result = getPrompt(params.name, params.arguments || {}); break;
      case 'resources/list': result = { resources: RESOURCES.map(({ read, ...r }) => r) }; break;
      case 'resources/read': {
        const r = RESOURCES.find((x) => x.uri === params.uri);
        if (!r) throw new RpcError(-32002, `Resource not found: ${params.uri}`);
        result = { contents: [{ uri: r.uri, mimeType: r.mimeType, text: r.read() }] };
        break;
      }
      default:
        if (!isRequest) return; // notifications such as notifications/initialized
        throw new RpcError(-32601, `Method not found: ${method}`);
    }
    if (isRequest) send({ jsonrpc: '2.0', id, result });
  } catch (e) {
    if (isRequest) send({ jsonrpc: '2.0', id, error: { code: e.code || -32603, message: e.message } });
  }
}

const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', (line) => {
  if (!line.trim()) return;
  let msg;
  try { msg = JSON.parse(line); } catch { send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }); return; }
  for (const m of Array.isArray(msg) ? msg : [msg]) handle(m);
});
