#!/usr/bin/env node
// Commit Reel: counts the AI tokens in this computer's Claude Code and Codex logs.
//
// It reads token counts, model names and dates. It never prints or sends your prompts, code or file names.
// It makes no network requests. It prints one link, and the totals sit after the "#", which browsers don't send to servers.
//
// Run: node usage.mjs [year]
import { createReadStream } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';

const now = new Date(), year = process.argv[2] || String(now.getMonth() < 2 ? now.getFullYear() - 1 : now.getFullYear());
const home = homedir(), sum = { total: 0, output: 0 }, models = new Map(), tools = new Set(), seen = new Map();
let since = '';

async function logs(dir) {
  try { return (await readdir(dir, { recursive: true })).filter((f) => f.endsWith('.jsonl')).map((f) => join(dir, f)); } catch { return []; }
}
async function each(file, words, fn) {
  try {
    for await (const line of createInterface({ input: createReadStream(file, { highWaterMark: 1 << 20 }), crlfDelay: Infinity }))
      if (words.some((w) => line.includes(w))) { let row; try { row = JSON.parse(line); } catch { continue; } fn(row); }
  } catch { /* unreadable file, skip it */ }
}
function add(tool, model, time, total, output) {
  if (!(total > 0)) return;
  sum.total += total; sum.output += output || 0; tools.add(tool); models.set(model, (models.get(model) || 0) + total);
  if (!since || time < since) since = time;
}

const n = (x) => Number(x) || 0;
async function claude(file) {
  await each(file, ['"usage"'], (row) => {
    const m = row.message, u = m?.usage;
    if (row.type !== 'assistant' || !u || !row.timestamp?.startsWith(year) || m.model === '<synthetic>') return;
    // One reply is logged several times while it streams, and resumed chats copy it again. Keep its largest count once.
    const id = m.id + ':' + (row.requestId || ''), was = seen.get(id) || [0, 0];
    const total = n(u.input_tokens) + n(u.output_tokens) + n(u.cache_creation_input_tokens) + n(u.cache_read_input_tokens);
    if (total <= was[0]) return;
    seen.set(id, [total, n(u.output_tokens)]);
    add('Claude Code', m.model, row.timestamp, total - was[0], n(u.output_tokens) - was[1]);
  });
}
async function codex(file) {
  let model = 'codex', last = { total: 0, output: 0 };
  await each(file, ['"token_count"', '"turn_context"'], (row) => {
    const p = row.payload;
    if (row.type === 'turn_context') { model = p?.model || model; return; }
    const t = p?.type === 'token_count' && p.info?.total_token_usage;
    if (!t) return;
    // Codex logs a running total, so count only what each step added.
    const next = { total: n(t.total_tokens), output: n(t.output_tokens) };
    if (row.timestamp?.startsWith(year)) add('Codex', model, row.timestamp, next.total - last.total, Math.max(0, next.output - last.output));
    last = next;
  });
}

const config = process.env.CLAUDE_CONFIG_DIR ? [process.env.CLAUDE_CONFIG_DIR] : [join(home, '.claude'), join(home, '.config', 'claude')];
const codexHome = process.env.CODEX_HOME || join(home, '.codex');
const jobs = [];
for (const dir of config) for (const f of await logs(join(dir, 'projects'))) jobs.push(() => claude(f));
for (const dir of ['sessions', 'archived_sessions']) for (const f of await logs(join(codexHome, dir))) jobs.push(() => codex(f));
await Promise.all(Array.from({ length: 6 }, async () => { while (jobs.length) await jobs.pop()(); }));

if (!sum.total) { console.log(`No Claude Code or Codex usage found for ${year} on this computer.`); process.exit(1); }
const top = [...models].sort((a, b) => b[1] - a[1]).slice(0, 5);
const data = { v: 1, year: +year, total: sum.total, output: sum.output, since: since.slice(0, 10), tools: [...tools], models: top };
console.log(`${sum.total.toLocaleString('en-US')} tokens in ${year}, from logs going back to ${data.since} (${data.tools.join(' and ')}).`);
for (const [m, t] of top) console.log(`  ${m}: ${t.toLocaleString('en-US')}`);
console.log(`\nOpen this in the browser where you watch your reel:\nhttps://commitreel.pages.dev/reel#ai=${Buffer.from(JSON.stringify(data)).toString('base64url')}`);
