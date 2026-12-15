#!/usr/bin/env node
// Slop scanner CLI.
//   node scripts/slop-scan.mjs [paths...] [--json] [--max N] [--no-color]
//   cat page.html | node scripts/slop-scan.mjs - --name page.html
// Exit code 1 when the slop index is above --max (default 30). Aim for under 15.

import { readFileSync } from 'node:fs';
import { scanPaths, scanSources, formatReport } from './lib/scan.mjs';

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const opt = (name, d) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : d; };

if (flag('--help') || flag('-h')) {
  console.log(`slop-scan: find the defaults that make AI-built websites look generic.

usage: node scripts/slop-scan.mjs [paths...] [options]
       cat file.html | node scripts/slop-scan.mjs - [--name file.html]

options:
  --json        machine-readable output
  --max N       fail (exit 1) if slop index > N   (default 30; target < 15)
  --no-color    plain output
  --name F      filename to use for stdin (decides css vs markup rules)

Scans .html .css .scss .jsx .tsx .vue .svelte .astro .js .ts .mdx and similar files.
Skips node_modules, dist, build, .next and other build folders.`);
  process.exit(0);
}

const valued = new Set(['--max', '--name']);
const paths = args.filter((a, i) => (!a.startsWith('--') || a === '-') && !valued.has(args[i - 1]));
const max = Number(opt('--max', 30));
let report;

if (paths.includes('-')) {
  const text = readFileSync(0, 'utf8');
  report = scanSources([{ file: opt('--name', 'stdin.html'), text }]);
} else {
  report = scanPaths(paths.length ? paths : ['.']);
  if (!report.files.length) {
    console.error('slop-scan: no scannable files found in', paths.length ? paths.join(' ') : '.');
    process.exit(2);
  }
}

if (flag('--json')) console.log(JSON.stringify(report, null, 2));
else console.log(formatReport(report, { color: !flag('--no-color') && process.stdout.isTTY }));

process.exit(report.index > max ? 1 : 0);
