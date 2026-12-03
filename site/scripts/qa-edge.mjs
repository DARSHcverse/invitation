// Edge-case QA: reduced motion, JavaScript off, hostile guest names, Tamil ?to= names.
// Needs a running preview server (npx astro preview).
import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome' });
const base = 'http://localhost:4321';
// 1. reduced motion: one tap opens almost immediately, content visible
let ctx = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', hasTouch: true });
let p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
await p.goto(base + '/tamil/reception', { waitUntil: 'networkidle' });
const t0 = Date.now(); await p.tap('#seal', { force: true });
await p.waitForFunction(() => !document.getElementById('stage'));
const revealOpacity = await p.evaluate(() => getComputedStyle(document.querySelector('[data-reveal]')).opacity);
console.log('reduced-motion: opened in', Date.now() - t0, 'ms; reveal opacity', revealOpacity, 'errors', errs.length);
await ctx.close();
// 2. no JS: stage hidden, content readable, scrollable
ctx = await b.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
p = await ctx.newPage(); await p.goto(base + '/wedding');
console.log('no-js: stage display =', await p.evaluate(() => getComputedStyle(document.getElementById('stage')).display), '| locked =', await p.evaluate(() => document.documentElement.classList.contains('locked')), '| invitation visible =', await p.evaluate(() => getComputedStyle(document.querySelector('[data-reveal]')).opacity));
await ctx.close();
// 3. hostile guest name
ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
p = await ctx.newPage(); let alerted = false; p.on('dialog', d => { alerted = true; d.dismiss(); });
await p.goto(base + '/wedding#%3Cimg%20src=x%20onerror=alert(1)%3E-Perera', { waitUntil: 'networkidle' });
console.log('xss: greeting =', JSON.stringify(await p.textContent('[data-guest-dear]')), '| alert fired =', alerted, '| imgs in greeting =', await p.locator('[data-guest-dear] img').count());
// 4. section hash is not treated as a name; ?to= works with Tamil names
await p.goto(base + '/tamil/wedding?to=%E0%AE%9A%E0%AF%81%E0%AE%AA%E0%AF%8D%E0%AE%AA%E0%AE%BF%E0%AE%B0%E0%AE%AE%E0%AE%A3%E0%AE%BF%E0%AE%AF%E0%AE%AE%E0%AF%8D', { waitUntil: 'networkidle' });
console.log('tamil ?to=:', JSON.stringify(await p.textContent('[data-guest-dear]')));
await p.goto(base + '/wedding#invitation', { waitUntil: 'networkidle' });
console.log('#invitation hidden greeting:', await p.locator('[data-guest-dear]').first().isHidden());
await b.close();
