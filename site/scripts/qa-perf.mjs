// Smoothness probe: throttles the CPU 4× (≈ mid-range Android), taps the seal and
// records every animation frame of the opening sequence. Reports frame-time stats.
// Needs a running preview server. Usage: node scripts/qa-perf.mjs [baseUrl] [slug]
import { chromium } from 'playwright-core';

const [base = 'http://localhost:4321', slug = 'tamil/wedding'] = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
const cdp = await page.context().newCDPSession(page);
await page.goto(`${base}/${slug}`, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await page.evaluate(() => {
  window.__frames = [];
  let last = performance.now();
  const loop = (t) => { window.__frames.push(t - last); last = t; if (window.__frames.length < 600) requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
});
await page.tap('#seal', { force: true });
await page.waitForTimeout(9200); // whole intro, including the 5 s reading hold
const f = await page.evaluate(() => window.__frames.slice(2));
f.sort((a, b) => a - b);
const pct = (p) => f[Math.floor(f.length * p)].toFixed(1);
const janky = f.filter((x) => x > 33.4).length;
console.log(`${slug} @4x CPU: frames=${f.length} median=${pct(0.5)}ms p90=${pct(0.9)}ms p99=${pct(0.99)}ms worst=${f.at(-1).toFixed(1)}ms  >33ms(dropped 2+ frames)=${janky} (${((janky / f.length) * 100).toFixed(1)}%)`);
await browser.close();
