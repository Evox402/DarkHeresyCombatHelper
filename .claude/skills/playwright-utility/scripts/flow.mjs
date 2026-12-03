#!/usr/bin/env node
// Smoke-test a user flow from a JSON spec.
// Usage: node flow.mjs --spec <path.json> [--out meta/screens]
//
// Spec: { name, baseURL, viewport?, steps: [ ... ] }
// Steps (one key each):
//   { "goto": "/path" }
//   { "click": "<selector>" }
//   { "fill": "<selector>", "value": "text" }
//   { "waitFor": "<selector|text=...>" }
//   { "shot": "<name>" }
//   { "expect": "<selector|text=...>", "toBe": "visible" | "hidden" }
import { chromium } from 'playwright';
import { readFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

function arg(name, def) {
  const i = process.argv.indexOf(`--${name}`);
  return i !== -1 && process.argv[i + 1] ? process.argv[i + 1] : def;
}

const specPath = arg('spec');
const out = arg('out', 'meta/screens');
if (!specPath) { console.error('flow.mjs: --spec is required'); process.exit(2); }

const spec = JSON.parse(await readFile(specPath, 'utf8'));
const [vw, vh] = (spec.viewport || '1280x800').split('x').map(Number);
const base = spec.baseURL || '';

const errors = [];
let failures = 0;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: vw, height: vh } });
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console.error: ${m.text()}`); });
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));

await mkdir(out, { recursive: true });

try {
  for (const [i, step] of (spec.steps || []).entries()) {
    const tag = `step ${i + 1}`;
    if (step.goto !== undefined) {
      await page.goto(base + step.goto, { waitUntil: 'networkidle', timeout: 30000 });
    } else if (step.click !== undefined) {
      await page.click(step.click, { timeout: 15000 });
    } else if (step.fill !== undefined) {
      await page.fill(step.fill, step.value ?? '', { timeout: 15000 });
    } else if (step.waitFor !== undefined) {
      await page.waitForSelector(step.waitFor, { timeout: 15000 });
    } else if (step.shot !== undefined) {
      const p = join(out, `${spec.name || 'flow'}-${step.shot}.png`);
      await page.screenshot({ path: p, fullPage: true });
      console.log(`${tag}: shot -> ${p}`);
    } else if (step.expect !== undefined) {
      const want = step.toBe || 'visible';
      let ok = false;
      try {
        await page.waitForSelector(step.expect, { state: want === 'hidden' ? 'hidden' : 'visible', timeout: 10000 });
        ok = true;
      } catch { ok = false; }
      console.log(`${tag}: expect ${step.expect} ${want} -> ${ok ? 'PASS' : 'FAIL'}`);
      if (!ok) failures++;
    } else {
      console.error(`${tag}: unknown step ${JSON.stringify(step)}`);
      failures++;
    }
  }
} catch (e) {
  errors.push(`fatal: ${e.message}`);
  failures++;
} finally {
  await browser.close();
}

if (errors.length) {
  console.error(`\n${errors.length} console/page issue(s):`);
  for (const e of errors) console.error(`  - ${e}`);
}
const bad = failures + errors.length;
console.log(`\n${bad === 0 ? 'PASS' : 'FAIL'} — ${failures} assertion failure(s), ${errors.length} console/page error(s)`);
process.exit(bad === 0 ? 0 : 1);
