// Visual QA: opens each invite at iPhone size, screenshots the envelope,
// taps the seal, captures mid-animation and every screen of the page, and
// reports console errors. Usage: node scripts/shoot.mjs <baseUrl> <outDir> [slug...]
import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';

const [base = 'http://localhost:4321', out = 'shots', ...only] = process.argv.slice(2);
const slugs = only.length ? only : ['wedding', 'reception', 'tamil/wedding', 'tamil/reception'];
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
let failed = false;
for (const slug of slugs) {
  const tag = slug.replace('/', '-');
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('requestfailed', (r) => errors.push(`requestfailed ${r.url()}`));
  await page.goto(`${base}/${slug}#Ahamed-Family`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: `${out}/${tag}-0-envelope.png` });
  await page.tap('#seal', { force: true }); // the envelope floats, so it is never 'stable'
  await page.waitForTimeout(1250);
  await page.screenshot({ path: `${out}/${tag}-1-opening.png` });
  await page.waitForTimeout(1700);
  await page.screenshot({ path: `${out}/${tag}-2-card.png` });
  await page.waitForFunction(() => !document.getElementById('stage'), null, { timeout: 10000 });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${out}/${tag}-3-hero.png` });
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  let i = 4;
  for (let y = 844; y < h; y += 760) {
    await page.evaluate((yy) => scrollTo(0, yy), y);
    await page.waitForTimeout(1300);
    await page.screenshot({ path: `${out}/${tag}-${String(i++).padStart(2, '0')}.png` });
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  console.log(`${slug}: height=${h} screens=${i - 4} hOverflow=${overflow} errors=${errors.length}`);
  errors.forEach((e) => console.log('   ', e));
  if (errors.length || overflow) failed = true;
  await ctx.close();
}
await browser.close();
process.exit(failed ? 1 : 0);
