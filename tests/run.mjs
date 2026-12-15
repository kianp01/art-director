#!/usr/bin/env node
// slop-scan-ignore-file
// Test suite: node tests/run.mjs   (no dependencies)

import { spawn, execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scanSources, scanText } from '../scripts/lib/scan.mjs';
import { loadLibrary, validateLibrary } from '../scripts/lib/library.mjs';
import { roll, rollMarkdown } from '../scripts/lib/roll.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let pass = 0, fail = 0;
const ok = (cond, name, detail = '') => {
  if (cond) { pass++; console.log(`  ✓ ${name}`); }
  else { fail++; console.log(`  ✗ ${name}${detail ? `  (${detail})` : ''}`); }
};
const ids = (r) => r.findings.map((f) => f.id);

// ------------------------------------------------------------------ library
console.log('library');
const lib = loadLibrary();
ok(validateLibrary(lib).length === 0, 'cross-references and palette contrast valid', validateLibrary(lib).join('; '));
try { execFileSync('node', [join(ROOT, 'scripts/build.mjs'), '--check'], { stdio: 'pipe' }); ok(true, 'generated files are up to date'); }
catch (e) { ok(false, 'generated files are up to date', 'run: node scripts/build.mjs'); }

// ------------------------------------------------------------------ roll
console.log('roll');
const a = rollMarkdown(roll(lib, { seed: 'x1', subject: 'bakery' }));
const b = rollMarkdown(roll(lib, { seed: 'x1', subject: 'bakery' }));
const c = rollMarkdown(roll(lib, { seed: 'x2', subject: 'bakery' }));
ok(a === b, 'same seed gives the same roll');
ok(a !== c, 'different seed gives a different roll');
ok(roll(lib, { direction: 'terminal', seed: 's' }).direction.id === 'terminal', 'direction lock works');
let threw = false; try { roll(lib, { direction: 'nope' }); } catch { threw = true; }
ok(threw, 'unknown direction throws');

// ------------------------------------------------------------------ scanner
console.log('scanner');
const before = scanSources([{ file: 'before.html', text: readFileSync(join(ROOT, 'examples/leadline-before.html'), 'utf8') }]);
const after = scanSources([{ file: 'after.html', text: readFileSync(join(ROOT, 'examples/leadline-after.html'), 'utf8') }]);
ok(before.index >= 80, `generic example scores high (${before.index})`);
ok(after.index <= 10, `directed example scores low (${after.index})`, ids(after).join(','));

const jsx = `
import { Plus_Jakarta_Sans } from 'next/font/google';
import { Zap, Shield, Rocket, BarChart3 } from 'lucide-react';
const font = Plus_Jakarta_Sans({ subsets: ['latin'] });
export default function Hero() {
  return (
    <section className="text-center py-24 bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-500">
      <span className="rounded-full px-3 py-1 text-sm bg-white/10">✨ New: AI-powered workflows</span>
      <h1 className="text-6xl font-bold bg-gradient-to-r from-indigo-400 to-pink-400 bg-clip-text text-transparent">Revolutionize your workflow</h1>
      <p className="text-center">Streamline your team and unlock effortless productivity.</p>
      <div className="grid md:grid-cols-3 gap-6"><div className="rounded-2xl shadow-xl hover:scale-105 transition-all">…</div></div>
      <div className="grid lg:grid-cols-3"><p>Trusted by 50k+ teams</p></div>
    </section>
  );
}`;
const r1 = scanText(jsx, 'Hero.tsx');
ok(r1.index >= 60, `React/Tailwind slop scores high (${r1.index})`);
for (const id of ['font-overused', 'gradient-purple-tw', 'gradient-text', 'generic-icons', 'badge-pill', 'slop-lexicon', 'fake-stats', 'hover-scale'])
  ok(ids(r1).includes(id), `detects ${id} in JSX`);

const inter = scanText(`import { Inter } from 'next/font/google';\nconst inter = Inter({ subsets: ['latin'] });`, 'layout.tsx');
ok(ids(inter).includes('font-inter'), 'detects Inter via next/font');
ok(!ids(scanText(`import { Inter_Tight } from 'next/font/google';`, 'a.tsx')).includes('font-inter'), 'does not flag Inter Tight');
ok(!ids(scanText(`body{font-family:"Roboto Slab",serif}`, 'a.css')).includes('font-overused'), 'does not flag Roboto Slab');

const cssGrad = scanText(`.hero{background:linear-gradient(135deg, oklch(0.62 0.2 285), #ec4899)}`, 'a.css');
ok(ids(cssGrad).includes('gradient-purple-css'), 'detects purple gradient in OKLCH + hex');
const okGrad = scanText(`.sky{background:linear-gradient(#F2803F, #F7C59F)}`, 'a.css');
ok(!ids(okGrad).includes('gradient-purple-css'), 'does not flag a warm two-hue gradient');

const second = scanText(`<link href="https://fonts.googleapis.com/css2?family=Fraunces&display=swap" rel="stylesheet"><style>body{background:#F5EFE4;font-family:"Fraunces",serif}.accent{color:#B5502E}</style><p>Hello</p>`, 'a.html');
ok(ids(second).includes('cream-serif-rust'), 'detects second-order cream + serif + rust');

const nofont = scanText(`<h1>Plain</h1><a href="#">x</a>`, 'a.html');
ok(ids(nofont).includes('no-typeface') && ids(nofont).includes('no-focus-style'), 'flags missing typeface and focus styles');

const motion = scanText(`<style>@keyframes spin{to{rotate:1turn}} .x{animation:spin 1s}</style><p>x</p>`, 'a.html');
ok(ids(motion).includes('no-reduced-motion'), 'flags animation without reduced-motion');

const comment = scanText(`<!-- avoid: unlock, seamless, Inter, ✨ --><p>Bread out at 7:00.</p>`, 'a.html');
ok(!ids(comment).includes('slop-lexicon') && !ids(comment).includes('sparkle-rocket'), 'ignores HTML comments');
ok(scanText('<!-- slop-scan-ignore-file --><p>unlock seamless</p>', 'x.html').files.length === 0, 'respects slop-scan-ignore-file');
const region = scanText('<p>one</p>\n<!-- slop-scan-ignore-start --><q>unlock seamless</q><!-- slop-scan-ignore-end -->\n<p>supercharge</p>', 'x.html');
ok(region.ignored === 1 && ids(region).includes('slop-lexicon') && region.findings.find((f) => f.id === 'slop-lexicon').count === 1 && region.findings.find((f) => f.id === 'slop-lexicon').where[0].line === 3, 'skips ignore regions, keeps line numbers and counts them');

// ------------------------------------------------------------------ CLI
console.log('cli');
const run = (args, input) => { try { return { code: 0, out: execFileSync('node', [join(ROOT, 'scripts/slop-scan.mjs'), ...args], { input, encoding: 'utf8' }) }; } catch (e) { return { code: e.status, out: e.stdout }; } };
ok(run([join(ROOT, 'examples/leadline-before.html'), '--no-color']).code === 1, 'exit 1 above --max');
ok(run([join(ROOT, 'examples/leadline-after.html'), '--no-color']).code === 0, 'exit 0 below --max');
const viaStdin = run(['-', '--json', '--name', 'x.html'], '<p>Unlock seamless synergy</p>');
ok(JSON.parse(viaStdin.out).findings.some((f) => f.id === 'slop-lexicon'), 'stdin + --json works');

// ------------------------------------------------------------------ MCP
console.log('mcp');
const srv = spawn('node', [join(ROOT, 'mcp/server.mjs')], { stdio: ['pipe', 'pipe', 'inherit'] });
const pending = new Map(); let buf = '';
srv.stdout.on('data', (d) => {
  buf += d; let i;
  while ((i = buf.indexOf('\n')) >= 0) { const line = buf.slice(0, i); buf = buf.slice(i + 1); if (!line.trim()) continue; const m = JSON.parse(line); pending.get(m.id)?.(m); pending.delete(m.id); }
});
let nextId = 1;
const rpc = (method, params) => new Promise((res, rej) => {
  const id = nextId++; pending.set(id, res);
  srv.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  setTimeout(() => rej(new Error(`timeout: ${method}`)), 5000);
});
try {
  const init = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '0' } });
  ok(init.result?.serverInfo?.name === 'art-director' && init.result.protocolVersion === '2025-06-18', 'initialize');
  srv.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
  const tl = await rpc('tools/list', {});
  ok(tl.result.tools.length === 7, `tools/list (${tl.result.tools.length} tools)`);
  const call = async (name, args) => (await rpc('tools/call', { name, arguments: args })).result;
  const brief = await call('art_direction_brief', { subject: 'night bus timetable', seed: 'k', options: 3 });
  ok(!brief.isError && (brief.content[0].text.match(/## Direction:/g) || []).length === 3, 'art_direction_brief with 3 options');
  ok(!(await call('get_direction', { id: 'cartographic' })).isError, 'get_direction');
  ok((await call('get_direction', { id: 'nope' })).isError === true, 'get_direction unknown id is a tool error');
  ok((await call('find_technique', { query: 'halftone' })).content[0].text.includes('function halftone'), 'find_technique');
  ok((await call('get_reference', { topic: 'critique' })).content[0].text.includes('Rubric'), 'get_reference');
  const scan = await call('slop_scan', { code: '<h1 class="bg-gradient-to-r from-indigo-500 to-purple-600">Unlock seamless</h1>', filename: 'x.html', format: 'json' });
  ok(JSON.parse(scan.content[0].text).index > 20, 'slop_scan code');
  const scanPath = await call('slop_scan', { path: join(ROOT, 'examples/leadline-after.html') });
  ok(!scanPath.isError && scanPath.content[0].text.includes('Art-directed'), 'slop_scan path');
  const pr = await rpc('prompts/get', { name: 'art-director', arguments: { subject: 'florist' } });
  ok(pr.result.messages[0].content.text.includes('florist'), 'prompts/get');
  const rl = await rpc('resources/list', {});
  const rr = await rpc('resources/read', { uri: rl.result.resources[0].uri });
  ok(rr.result.contents[0].text.length > 100, 'resources/list + read');
  const bad = await rpc('nope/method', {});
  ok(bad.error?.code === -32601, 'unknown method → -32601');
} catch (e) { ok(false, 'mcp session', e.message); }
srv.kill();

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
