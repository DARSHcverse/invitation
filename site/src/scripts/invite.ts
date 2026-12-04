import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Petals } from './petals';
import { setupMusic } from './music';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lang = root.lang;

/* ---------- Personal greeting: /wedding#Ahamed-Family or ?to=Ahamed-Family ---------- */
const SECTION_IDS = new Set(['invitation', 'details', 'top']);
function guestName(): string | null {
  const raw = new URLSearchParams(location.search).get('to') ?? location.hash.slice(1);
  if (!raw || SECTION_IDS.has(raw)) return null;
  let name: string;
  try {
    name = decodeURIComponent(raw);
  } catch {
    name = raw;
  }
  // Strip anything that is not a letter, mark, number, space or simple punctuation.
  name = name.replace(/[-_+]+/g, ' ').replace(/[^\p{L}\p{M}\p{N} .,'&]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 60);
  return name || null;
}
const guest = guestName();
if (guest) {
  const text = lang === 'ta' ? `To திரு. திருமதி ${guest}` : `Dear ${guest},`;
  document.querySelectorAll<HTMLElement>('[data-guest-dear]').forEach((el) => {
    el.textContent = text; // textContent, never innerHTML: the value comes from the URL
    el.hidden = false;
  });
}

/* ---------- Countdown (target carries the +05:30 offset) ---------- */
const countEl = document.querySelector<HTMLElement>('[data-countdown]');
if (countEl) {
  const target = new Date(countEl.dataset.countdown!).getTime();
  const slots = Object.fromEntries(
    [...countEl.querySelectorAll<HTMLElement>('[data-unit]')].map((el) => [el.dataset.unit!, el]),
  );
  const done = countEl.querySelector<HTMLElement>('[data-count-done]');
  const tick = () => {
    const diff = target - Date.now();
    if (diff <= 0) {
      Object.values(slots).forEach((el) => (el.textContent = '00'));
      done?.classList.remove('hidden');
      return false;
    }
    const s = Math.floor(diff / 1000);
    const vals = { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
    for (const [k, v] of Object.entries(vals)) {
      const next = String(v).padStart(2, '0');
      const el = slots[k];
      if (el && el.textContent !== next) {
        const first = el.textContent === '--';
        el.textContent = next;
        if (!reduced && !first) gsap.fromTo(el, { rotateX: -90, opacity: 0.2 }, { rotateX: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.7)', transformPerspective: 300 });
      }
    }
    return true;
  };
  if (tick()) {
    const id = setInterval(() => !tick() && clearInterval(id), 1000);
  }
}

/* ---------- Share ---------- */
document.querySelectorAll<HTMLButtonElement>('[data-share]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    // Share the clean link, without the guest's name.
    const url = location.origin + location.pathname;
    const label = btn.querySelector<HTMLElement>('[data-share-label]');
    try {
      if (navigator.share) {
        await navigator.share({ title: btn.dataset.shareTitle, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      if (label) label.textContent = 'Link copied';
    } catch {
      /* user cancelled the share sheet */
    }
  });
});

/* ---------- Scroll reveals (with a little 3D) ---------- */
function startReveals() {
  if (reduced) return;
  // Cards tip back in 3D and settle flat; everything else rises gently.
  gsap.set('[data-tilt]', { rotateX: 16, transformPerspective: 900, transformOrigin: '50% 100%' });
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%',
    once: true,
    onEnter: (els) =>
      gsap.to(els, { opacity: 1, y: 0, rotateX: 0, duration: 1.1, ease: 'power3.out', stagger: 0.12, overwrite: true }),
  });
  const tiles = gsap.utils.toArray<HTMLElement>('[data-tile]');
  if (tiles.length) {
    gsap.set(tiles, { rotateX: -85, opacity: 0, transformPerspective: 600, transformOrigin: '50% 0%' });
    ScrollTrigger.create({
      trigger: tiles[0],
      start: 'top 92%',
      once: true,
      onEnter: () => gsap.to(tiles, { rotateX: 0, opacity: 1, duration: 0.9, ease: 'back.out(1.4)', stagger: 0.1 }),
    });
  }
  // Gentle parallax on the hero photo (transform only, composited).
  gsap.to('[data-parallax]', {
    yPercent: 14,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.4 },
  });
}

/* ---------- Hero entrance ---------- */
function heroIntro() {
  if (reduced) return;
  const tl = gsap.timeline();
  tl.from('[data-hero-media]', { scale: 1.16, duration: 3, ease: 'power2.out' }, 0)
    .from('[data-hero-names]', { opacity: 0, y: 30, rotateX: 50, scale: 0.94, transformPerspective: 700, duration: 1.3, ease: 'power3.out' }, 0.2)
    .from('[data-hero-line]', { opacity: 0, y: 18, duration: 0.8, stagger: 0.1, ease: 'power2.out' }, 0.45)
    .from('[data-plaque]', { rotateX: -75, transformPerspective: 800, transformOrigin: '50% 0%', duration: 1.1, ease: 'back.out(1.3)' }, 0.7);
}

/* ---------- Background music (see music.ts) ---------- */
const music = setupMusic(reduced);

/* ---------- Envelope stage ---------- */
/** Seconds the opened card rests in the centre before the page shows: time to read it. */
const READ_HOLD = 5;
const stage = document.getElementById('stage');
const petals = reduced ? null : new Petals(document.getElementById('petals') as HTMLCanvasElement);

function finish() {
  stage?.remove();
  music.arm();
  root.classList.remove('locked');
  document.getElementById('top')?.focus({ preventScroll: true });
  ScrollTrigger.refresh();
}

// Decode the hero photo before the tap so the reveal never waits on it.
document.querySelector<HTMLImageElement>('.hero img')?.decode().catch(() => {});

if (!stage) {
  startReveals();
  music.arm();
} else {
  root.classList.add('locked');
  scrollTo(0, 0);
  startReveals();
  const seal = document.getElementById('seal') as HTMLButtonElement;
  const env = document.getElementById('env')!;
  const wrap = stage.querySelector<HTMLElement>('.env-wrap')!;
  let opened = false;
  const qaParams = new URLSearchParams(location.search);

  // The envelope is flat (no shared 3D context, see Envelope.astro); tilt depth comes from its own perspective.
  gsap.set([env, wrap], { transformPerspective: 1000 });

  // Idle: the envelope floats and turns slowly, like it is being held.
  const float = reduced
    ? null
    : gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: 'sine.inOut', duration: 2.6 } })
        .fromTo(env, { rotateX: 7, rotateY: -9, y: 4 }, { rotateX: -4, rotateY: 8, y: -8 });

  // Tilt toward the finger / mouse, and with the phone on Android (iOS needs a permission prompt, so it just floats).
  const tiltX = gsap.quickTo(wrap, 'rotateX', { duration: 0.6, ease: 'power3.out' });
  const tiltY = gsap.quickTo(wrap, 'rotateY', { duration: 0.6, ease: 'power3.out' });
  const onPointer = (e: PointerEvent) => {
    tiltY(((e.clientX / innerWidth) - 0.5) * 18);
    tiltX(-((e.clientY / innerHeight) - 0.5) * 14);
  };
  const onOrient = (e: DeviceOrientationEvent) => {
    if (e.gamma == null || e.beta == null) return;
    tiltY(gsap.utils.clamp(-14, 14, e.gamma * 0.5));
    tiltX(gsap.utils.clamp(-10, 10, (e.beta - 45) * -0.3));
  };
  if (!reduced) {
    stage.addEventListener('pointermove', onPointer, { passive: true });
    const DOE = window.DeviceOrientationEvent as unknown as { requestPermission?: unknown } | undefined;
    if (DOE && typeof DOE.requestPermission !== 'function') addEventListener('deviceorientation', onOrient, { passive: true });
  }

  const open = () => {
    if (opened) return; // tapping again during the animation does nothing
    opened = true;
    music.unlock(); // inside the tap: silent, but lets the first scroll start the music
    stage.removeEventListener('pointermove', onPointer);
    removeEventListener('deviceorientation', onOrient);
    float?.kill();
    gsap.killTweensOf([env, wrap]);

    if (reduced) {
      finish(); // reduced motion: straight to the open page
      return;
    }
    stage.classList.add('opening');
    seal.blur();

    const $ = <T extends HTMLElement>(sel: string) => stage.querySelector<T>(sel)!;
    const flap = $('#env-flap');
    const card = $('#env-card');
    const fold = $('#env-fold');
    const halves = [$('.seal-half.l'), $('.seal-half.r')];
    const shell = [$('.env-back'), $('.env-pocket'), flap, $('.env-shadow')];

    // Geometry from layout boxes (offset*), which ignore the idle tilt transforms.
    const vh = innerHeight;
    const H = env.offsetHeight;
    const envTop = wrap.offsetTop + env.offsetTop;
    const cardH = card.offsetHeight;
    const gap = 0.1 * H; // card bottom ends 10% of the envelope height above the pocket
    // Rise: from inside the pocket until its bottom edge clears the pocket's top.
    const rise = -(card.offsetTop + cardH + gap);
    // Move the envelope down just enough that the risen card is not clipped at the top.
    const margin = 16 + (parseFloat(getComputedStyle(stage).paddingTop) || 0) * 0.5;
    const room = envTop - cardH - gap - margin;
    const shift = Math.max(0, Math.min(-room, vh - 8 - (envTop + H)));
    // Centre of the screen, then up and off it.
    const risenCenter = envTop + shift + card.offsetTop + rise + cardH / 2;
    const centered = rise + (vh / 2 - risenCenter);
    const away = centered - (vh / 2 + (cardH * 1.05) / 2 + 40);

    gsap.set([card, flap, ...shell, ...halves], { willChange: 'transform' });
    const tl = gsap.timeline({ onComplete: finish });
    tl
      // 0.00 settle the tilt, press the seal, then it cracks and the halves fall away
      .to([env, wrap], { rotateX: 0, rotateY: 0, duration: 0.3, ease: 'power2.out' }, 0)
      .to(env, { y: 0, duration: 0.3, ease: 'power2.out' }, 0)
      .to('.stage-head, #stage-hint', { autoAlpha: 0, y: -12, duration: 0.35, ease: 'power1.out' }, 0)
      .to(seal, { scale: 0.92, duration: 0.12, ease: 'power2.out' }, 0)
      .add(() => petals?.sparkle(seal.getBoundingClientRect()), 0.12)
      .to('.seal-shadow', { opacity: 0, duration: 0.15 }, 0.12)
      .to(halves[0], { x: -24, rotate: -26, duration: 0.45, ease: 'power2.out' }, 0.12)
      .to(halves[1], { x: 24, rotate: 28, duration: 0.45, ease: 'power2.out' }, 0.12)
      .to(halves, { y: 95, duration: 0.45, ease: 'power2.in' }, 0.12) // gravity
      .to(halves, { opacity: 0, duration: 0.3, ease: 'power1.in' }, 0.27)
      .to(wrap, { y: shift, duration: 1.0, ease: 'power2.inOut' }, 0.1)
      // 0.35 the flap lifts on its top hinge; below the back once it passes 90°
      .to(flap, { rotateX: 180, duration: 0.8, ease: 'power2.inOut' }, 0.35)
      // At 90° the flap is edge-on: drop it below the back and swap to the gold inner face.
      .set(flap, { zIndex: 0 }, 0.75)
      .set($('.flap-outer'), { visibility: 'hidden' }, 0.75)
      .set($('.flap-inner'), { visibility: 'visible' }, 0.75)
      .to(fold, { opacity: 0, duration: 0.65, ease: 'power1.out' }, 0.35)
      // 1.10 the card slides up out of the pocket (its lower part stays behind the pocket)
      .to(card, { y: rise, duration: 0.9, ease: 'power3.out' }, 1.1)
      // 2.00 the card comes forward and centres; the envelope drops away, fully opaque
      .set(card, { zIndex: 10 }, 2.0)
      .to(card, { y: centered, scale: 1.05, duration: 0.6, ease: 'power3.inOut' }, 2.0)
      .to(shell, { y: `+=${vh * 1.1}`, duration: 0.7, ease: 'power2.in' }, 2.0)
      // 2.60 the card rests in the centre so guests can read it (Darshan: at least 5 s).
      // A tap on it skips the rest of the wait.
      .addLabel('read', 2.6)
      .addLabel('lift', 2.6 + READ_HOLD)
      // then it lifts off the top; only then does the page show (no two texts at once)
      .to(card, { y: away, rotate: -2, duration: 0.45, ease: 'power2.in' }, 'lift')
      .add(() => petals?.burst(), 'lift+=0.25')
      .add(heroIntro, 'lift+=0.4')
      .to(stage, { opacity: 0, duration: 0.3, ease: 'power1.inOut' }, 'lift+=0.45');
    const skip = () => {
      const t = tl.time();
      if (t >= tl.labels.read && t < tl.labels.lift) tl.seek('lift', false);
    };
    stage.addEventListener('click', skip);
    // QA only (scripts/qa-intro.mjs): ?qa exposes the timeline so frames can be checked at exact times.
    if (qaParams.has('qa')) (window as unknown as { __introTl: gsap.core.Timeline }).__introTl = tl;
  };

  // One tap anywhere opens it; keyboard users can press Enter/Space.
  stage.addEventListener('click', open);
  seal.addEventListener('click', open);
  addEventListener('keydown', (e) => (e.key === 'Enter' || e.key === ' ') && !opened && (e.preventDefault(), open()));
  seal.focus({ preventScroll: true });
  // QA only: ?qa-open=1500 opens by itself after 1.5 s (the iOS Simulator cannot be tapped from a script).
  const qaOpen = qaParams.get('qa-open');
  if (qaOpen) setTimeout(open, Number(qaOpen) || 1500);
}
