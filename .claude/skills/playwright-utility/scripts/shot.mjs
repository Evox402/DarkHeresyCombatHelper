#!/usr/bin/env node
// Screenshot a page (and optionally an element), report console/page/network errors.
// Usage: node shot.mjs --url <url> --name <name> [--selector <css>] [--wait <css|text=...>]
//                      [--viewport 1280x800] [--out meta/screens]
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';

function arg(name, def) {
  const i = process.argv.indexOf(`--${name}`);
  return i !== -1 && process.argv[i + 1] ? process.argv[i + 1] : def;
}

const url = arg('url');
const name = arg('name', 'shot');
const selector = arg('selector');
const wait = arg('wait');
const out = arg('out', 'meta/screens');
const [vw, vh] = arg('viewport', '1280x800').split('x').map(Number);

if (!url) {
  console.error('shot.mjs: --url is required');
  process.exit(2);
}

const errors = [];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: vw, height: vh } });

page.on('console', (m) => { if (m.type() === 'error') errors.push(`console.error: ${m.text()}`); });
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('requestfailed', (r) => errors.push(`requestfailed: ${r.url()} (${r.failure()?.errorText})`));

try {
  await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
  if (wait) await page.waitForSelector(wait, { timeout: 15000 });

  await mkdir(out, { recursive: true });
  const full = join(out, `${name}.png`);
  await page.screenshot({ path: full, fullPage: true });
  console.log(`page  -> ${full}`);

  if (selector) {
    const el = await page.$(selector);
    if (!el) {
      errors.push(`selector not found: ${selector}`);
    } else {
      const elPath = join(out, `${name}-el.png`);
      await mkdir(dirname(elPath), { recursive: true });
      await el.screenshot({ path: elPath });
      console.log(`elem  -> ${elPath}`);
    }
  }
} catch (e) {
  errors.push(`fatal: ${e.message}`);
} finally {
  await browser.close();
}

if (errors.length) {
  console.error(`\n${errors.length} issue(s):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log('no console/page/network errors');
