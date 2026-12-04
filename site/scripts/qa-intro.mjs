// Envelope intro QA: taps the seal, pauses the opening timeline (exposed with ?qa) and seeks to fixed moments.
// At each moment it screenshots and checks the rules from Darshan's iPhone bug report:
//  - the front pocket is visible (opaque, on top at its centre) until it leaves
//  - the open flap points UP from the envelope's top edge and is not clipped
//  - no envelope layer is faded while it overlaps the card
//  - card text and page text are never visible at the same time
//  - the music button is never on the envelope
//  - the card rests, readable, for 5 s; a tap then skips the wait
// Runs in WebKit (Safari's engine) and Chrome. Needs a running preview server.
// Usage: node scripts/qa-intro.mjs [baseUrl] [outDir]
import { chromium, webkit } from 'playwright-core';
import { mkdir } from 'node:fs/promises';

const base = process.argv[2] ?? 'http://localhost:4321';
const out = process.argv[3] ?? 'qa-intro';
// 2.6-7.6 s the card rests in the centre for reading; it lifts at 7.6 (label 'lift').
const TIMES = [0.2, 0.6, 1.0, 1.5, 2.2, 2.8, 5.0, 7.8, 8.2];
const SIZES = [[375, 667], [390, 844], [430, 932]];
const SLUGS = ['wedding', 'reception', 'tamil/wedding', 'tamil/reception'];
const ENGINES = [['webkit', webkit, {}], ['chrome', chromium, { channel: 'chrome' }]];

let fails = 0;
await mkdir(out, { recursive: true });

const probe = () => {
  const vis = (el) => {
    if (!el) return false;
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.02) return false;
    }
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && r.width > 0;
  };
  const stage = document.getElementById('stage');
  if (!stage) return { gone: true, hero: vis(document.querySelector('[data-hero-names]')) };
  const env = document.getElementById('env').getBoundingClientRect();
  const pocketEl = stage.querySelector('.env-pocket');
  const pocket = pocketEl.getBoundingClientRect();
  const flap = document.getElementById('env-flap').getBoundingClientRect();
  const card = document.getElementById('env-card');
  // What is on top at the pocket's lower middle (where the card would show through if the pocket vanished)?
  const px = pocket.left + pocket.width / 2, py = pocket.top + pocket.height * 0.8;
  const onScreen = py > 0 && py < innerHeight;
  const top = onScreen ? document.elementFromPoint(px, py) : null;
  const faded = [...stage.querySelectorAll('.env-back, .env-pocket, #env-flap, .env-card')]
    .filter((el) => +getComputedStyle(el).opacity < 0.999).map((el) => el.className.split(' ')[0] || el.id);
  const music = document.getElementById('music-toggle');
  const stageOpacity = +getComputedStyle(stage).opacity;
  return {
    gone: false,
    pocketOnScreen: onScreen,
    pocketOnTop: !onScreen || !!top?.closest('.env-pocket') || !!top?.closest('.env-card') && card.style.zIndex === '10',
    pocketCenterHit: top ? (top.closest('.env-pocket') ? 'pocket' : top.closest('.env-card') ? 'card' : top.className?.toString().slice(0, 20)) : 'off-screen',
    flapTop: Math.round(flap.top), flapBottom: Math.round(flap.bottom), envTop: Math.round(env.top),
    faded,
    cardText: vis(card) && stageOpacity > 0.02,
    hero: vis(document.querySelector('[data-hero-names]')) && stageOpacity < 0.98,
    musicVisible: !!music && !music.hidden,
  };
};

for (const [name, type, opts] of ENGINES) {
  const browser = await type.launch(opts);
  for (const [w, h] of SIZES) {
    for (const slug of SLUGS) {
      // Every size in WebKit; Chrome only at 390×844 (Android emulation) to keep the run short.
      if (name === 'chrome' && w !== 390) continue;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: name === 'chrome', hasTouch: true });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      await page.goto(`${base}/${slug}?qa`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(400);
      await page.locator('#seal').tap({ force: true });
      await page.evaluate(() => { window.__introTl.pause(); });
      // Second tap during the animation must do nothing.
      await page.locator('#stage').tap({ force: true, position: { x: 20, y: 20 } });
      const tag = `${name}-${w}x${h}-${slug.replace('/', '-')}`;
      const issues = [];
      for (const at of TIMES) {
        await page.evaluate((s) => { window.__introTl.seek(s, true); }, at);
        await page.waitForTimeout(80); // let the frame paint
        await page.screenshot({ path: `${out}/${tag}-${at.toFixed(1)}.png` });
        const p = await page.evaluate(probe);
        if (p.gone) {
          if (at < 7.9) issues.push(`${at}s stage already gone`);
          continue;
        }
        if (p.pocketOnScreen && !p.pocketOnTop) issues.push(`${at}s pocket not on top (hit ${p.pocketCenterHit})`);
        if (p.faded.length) issues.push(`${at}s faded layers: ${p.faded}`);
        if (p.cardText && p.hero) issues.push(`${at}s card text AND page text visible`);
        if (p.musicVisible) issues.push(`${at}s music button visible during intro`);
        if (at >= 1.2 && at < 2.0) {
          if (p.flapTop < 0) issues.push(`${at}s open flap clipped at top (${p.flapTop}px)`);
          if (Math.abs(p.flapBottom - p.envTop) > 3) issues.push(`${at}s open flap not hinged upward (flap bottom ${p.flapBottom}, envelope top ${p.envTop})`);
        }
      }
      // A second tap during the animation must do nothing; afterwards the page is open and scrollable.
      const count = await page.evaluate(() => window.__introTl.getChildren(false).length);
      if (count < 20) issues.push('timeline was rebuilt by the second tap');
      const lift = await page.evaluate(() => window.__introTl.labels.lift);
      if (Math.abs(lift - 7.6) > 0.01) issues.push(`reading hold ends at ${lift}s, expected 7.6s`);
      // During the reading hold a tap on the card skips straight to the lift.
      await page.evaluate(() => { window.__introTl.seek(4, true); });
      const before = await page.evaluate(() => window.__introTl.time());
      await page.locator('#stage').tap({ force: true, position: { x: 20, y: 20 } });
      const after = await page.evaluate(() => window.__introTl.time());
      if (!(before < lift && after >= lift)) issues.push(`tap during the hold did not skip (${before} -> ${after})`);
      await page.evaluate(() => { window.__introTl.play(); });
      await page.waitForTimeout(1500);
      const end = await page.evaluate(() => ({ stage: !!document.getElementById('stage'), locked: document.documentElement.classList.contains('locked') }));
      if (end.stage || end.locked) issues.push(`at the end: stage=${end.stage} locked=${end.locked}`);
      if (errors.length) issues.push(`page errors: ${errors}`);
      console.log(`${issues.length ? 'FAIL' : 'PASS'}  ${tag}${issues.length ? '\n      ' + issues.join('\n      ') : ''}`);
      fails += issues.length ? 1 : 0;
      await ctx.close();
    }
  }
  await browser.close();
}
console.log(fails ? `${fails} runs failed` : 'all runs passed');
process.exit(fails ? 1 : 0);
