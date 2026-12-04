// Music QA with the strict mobile autoplay rule (sound only after a user gesture).
// Records every Web Audio start/stop so we can prove: silent on the envelope,
// starts on the first scroll inside, scheduled to stop after the configured plays
// (Tamil wedding: 16.5 s clip x3; the other pages: one long clip once, quieter).
// Needs a running preview server. Usage: node scripts/qa-music.mjs [baseUrl]
import { chromium } from 'playwright-core';
const base = process.argv[2] ?? 'http://localhost:4321';
const browser = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=user-gesture-required'] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await ctx.addInitScript(() => {
  const log = (window.__audio = { ctxs: [], srcs: [] });
  const AC = window.AudioContext;
  window.AudioContext = class extends AC {
    constructor(...a) { super(...a); log.ctxs.push(this); }
  };
  const P = AudioBufferSourceNode.prototype;
  const start = P.start, stop = P.stop;
  P.start = function (when = 0, ...r) {
    log.srcs.push({ node: this, dur: this.buffer?.duration ?? 0, loop: this.loop, startAt: when || this.context.currentTime, stopAt: null });
    return start.call(this, when, ...r);
  };
  const ramp = AudioParam.prototype.linearRampToValueAtTime;
  AudioParam.prototype.linearRampToValueAtTime = function (v, t) { log.volume = v; return ramp.call(this, v, t); };
  P.stop = function (when = 0) {
    const rec = log.srcs.find((s) => s.node === this);
    if (rec && rec.stopAt === null) rec.stopAt = when;
    return stop.call(this, when);
  };
});
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
const state = () => page.evaluate(() => {
  const b = document.getElementById('music-toggle');
  if (!b) return null;
  const a = window.__audio, c = a.ctxs[0];
  const music = a.srcs.filter((s) => s.dur > 1); // ignore the 1-sample unlock buffer
  const m = music.at(-1);
  return {
    btn: b.hidden ? 'hidden' : b.dataset.state, pressed: b.getAttribute('aria-pressed'),
    ctx: c ? c.state : 'none', musicStarts: music.length,
    loop: m?.loop, volume: a.volume, dur: m ? +m.dur.toFixed(1) : null, plays: m && m.stopAt ? +((m.stopAt - m.startAt) / m.dur).toFixed(2) : null,
  };
});
let ok = true;
const expect = (label, cond, got) => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}  ${JSON.stringify(got)}`); ok &&= cond; };

await page.goto(`${base}/tamil/wedding`, { waitUntil: 'networkidle' });
await page.waitForTimeout(2500); // the audio context is created (silent) while idle
let s = await state(); expect('before tap: nothing playing, button hidden', s.musicStarts === 0 && s.btn === 'hidden', s);
await page.tap('#seal', { force: true });
await page.waitForFunction(() => !document.getElementById('stage'), null, { timeout: 10000 });
await page.waitForTimeout(1500);
s = await state();
expect('inside, before scroll: unlocked but silent; button shows sound ON (not muted)', s.ctx === 'running' && s.musicStarts === 0 && s.btn === 'armed' && s.pressed === 'true', s);
await page.mouse.wheel(0, 600); await page.waitForTimeout(800);
s = await state(); expect('first scroll: music playing', s.ctx === 'running' && s.musicStarts === 1 && s.btn === 'playing', s);
expect('loops, scheduled to stop after exactly 3 plays', s.loop === true && s.plays === 3, s);
await page.mouse.wheel(0, 600); await page.waitForTimeout(300);
s = await state(); expect('more scrolling does not restart it', s.musicStarts === 1, s);
await page.tap('#music-toggle'); await page.waitForTimeout(300);
s = await state(); expect('button: pause', s.ctx === 'suspended' && s.btn === 'paused' && s.pressed === 'false', s);
await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
await page.waitForTimeout(300);
s = await state(); expect('returning to the tab does not resume paused music', s.ctx === 'suspended', s);
await page.tap('#music-toggle'); await page.waitForTimeout(300);
s = await state(); expect('button again: resumes (same play-through, no restart)', s.ctx === 'running' && s.btn === 'playing' && s.musicStarts === 1, s);
// Fast-forward to the end of the 3rd play.
await page.evaluate(() => window.__audio.srcs.filter((x) => x.dur > 1).at(-1).node.stop());
await page.waitForTimeout(400);
s = await state(); expect('after 3 plays: stops by itself, button shows play', s.btn === 'done' && s.pressed === 'false', s);
await page.mouse.wheel(0, 600); await page.waitForTimeout(400);
s = await state(); expect('scrolling after it finished does not start it again', s.musicStarts === 1, s);
await page.tap('#music-toggle'); await page.waitForTimeout(500);
s = await state(); expect('guest can replay it with the button', s.btn === 'playing' && s.musicStarts === 2 && s.plays === 3, s);
// The other three: same rules; one long clip played once, faded out in the file.
for (const [slug, dur, volume] of [['wedding', 90, 0.45], ['reception', 90, 0.45], ['tamil/reception', 115, 0.7]]) {
  await page.goto(`${base}/${slug}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  s = await state(); expect(`/${slug} before tap: nothing playing`, s.musicStarts === 0 && s.btn === 'hidden', s);
  await page.tap('#seal', { force: true });
  await page.waitForFunction(() => !document.getElementById('stage'), null, { timeout: 12000 });
  await page.waitForTimeout(1500);
  s = await state(); expect(`/${slug} inside, before scroll: silent, armed`, s.musicStarts === 0 && s.btn === 'armed', s);
  await page.mouse.wheel(0, 600); await page.waitForTimeout(800);
  s = await state();
  expect(`/${slug} first scroll: plays the ${dur} s clip once, no loop, volume ${volume}`, s.btn === 'playing' && s.musicStarts === 1 && s.loop === false && s.plays === 1 && Math.round(s.dur) === dur && s.volume === volume, s);
  await page.evaluate(() => window.__audio.srcs.filter((x) => x.dur > 1).at(-1).node.stop());
  await page.waitForTimeout(400);
  s = await state(); expect(`/${slug} at the end: stops, button shows play`, s.btn === 'done', s);
}
expect('no page errors', errors.length === 0, errors);
await browser.close();
process.exit(ok ? 0 : 1);
