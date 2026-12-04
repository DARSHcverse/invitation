/**
 * Background music for invites that have it (all four; settings in content/invites.ts).
 *
 * Darshan's rules: no sound on the envelope; it starts by itself as soon as the
 * guest begins scrolling inside; it plays the clip `plays` times and then stops.
 * The Tamil wedding loops a 16.5 s clip 3 times; the others play one long clip
 * once, cut to about the page's reading time with a fade out baked into the file.
 *
 * Why Web Audio and not <audio>: phones only allow sound that starts from a tap,
 * and a scroll is not a tap. iOS Safari does not count a *muted* <audio>.play()
 * as permission for sound later, so that trick fails on iPhones. Resuming an
 * AudioContext inside the envelope tap is a real, lasting unlock on iOS and
 * Android; the first scroll can then start the music.
 */

type State = 'idle' | 'armed' | 'playing' | 'paused' | 'done';
type AudioSessionNavigator = Navigator & { audioSession?: { type: string } };

export interface Music {
  /** Call synchronously inside the envelope tap. Silent. */
  unlock(): void;
  /** Call when the invitation is open: shows the button, starts on first scroll. */
  arm(): void;
}

export function setupMusic(reduced: boolean): Music {
  const btn = document.getElementById('music-toggle') as HTMLButtonElement | null;
  const src = btn?.dataset.musicSrc;
  if (!btn || !src) return { unlock() {}, arm() {} };
  const plays = Math.max(1, Number(btn.dataset.musicPlays) || 1);
  const volume = Math.min(1, Math.max(0, Number(btn.dataset.musicVolume) || 1));

  const AC: typeof AudioContext | undefined =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  let ctx: AudioContext | null = null;
  let buffer: AudioBuffer | null = null;
  let source: AudioBufferSourceNode | null = null;
  let state: State = 'idle';
  let unlocked = false; // true once unlock() ran inside the guest's tap

  // Download (0.3-1.3 MB) once the page is idle, so it never competes with the photos,
  // and is ready before the guest has opened the envelope.
  let bytes: Promise<ArrayBuffer> | null = null;
  const load = () =>
    (bytes ??= fetch(src).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`music ${r.status}`)))));

  // Starting the audio device takes ~250 ms of main thread on a slow phone. Do it
  // while the guest is looking at the envelope, not during the opening animation.
  // It stays suspended (silent) until unlock() resumes it inside the tap.
  if (AC) {
    const early = () => {
      ctx ??= new AC();
      void load().catch(() => {});
    };
    'requestIdleCallback' in window ? requestIdleCallback(early, { timeout: 2000 }) : setTimeout(early, 1200);
  }

  const ui = () => {
    const on = state === 'armed' || state === 'playing';
    btn.dataset.state = state;
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? 'Pause music' : 'Play music');
  };

  async function decoded(): Promise<AudioBuffer> {
    if (buffer) return buffer;
    const ab = await load();
    buffer = await ctx!.decodeAudioData(ab.slice(0));
    return buffer;
  }

  async function play() {
    if (!ctx) return;
    try {
      await ctx.resume();
      const buf = await decoded();
      source?.disconnect();
      const gain = ctx.createGain();
      gain.connect(ctx.destination);
      source = ctx.createBufferSource();
      source.buffer = buf;
      source.loop = plays > 1; // the files have baked-in fades, so a loop point is soft
      source.connect(gain);
      const t = ctx.currentTime;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(volume, t + (plays > 1 ? 0.8 : 2)); // long clips swell in gently
      source.start(t);
      source.stop(t + buf.duration * plays); // exactly `plays` times, then silence
      const mine = source;
      source.onended = () => {
        if (source === mine && state === 'playing') {
          state = 'done';
          ui();
        }
      };
      state = 'playing';
    } catch {
      state = 'paused'; // could not start (no audio support / blocked): show the play button
    }
    ui();
  }

  function onFirstMove() {
    removeEventListener('scroll', onFirstMove);
    removeEventListener('touchmove', onFirstMove);
    if (state === 'armed') void play();
  }

  btn.addEventListener('click', () => {
    if (!ctx && AC) ctx = new AC(); // e.g. no envelope stage (JS fallback paths)
    if (state === 'playing') {
      void ctx?.suspend();
      state = 'paused';
    } else if (state === 'paused' && source) {
      void ctx?.resume();
      state = 'playing';
    } else if (state === 'armed') {
      state = 'paused'; // guest turned it off before it started
      onFirstMove();
    } else {
      void play(); // paused-before-start, or finished: start again
      return;
    }
    ui();
  });

  // Pause when the guest leaves the app or locks the phone; resume on return.
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) void ctx.suspend();
    else if (state === 'playing') void ctx.resume();
  });

  return {
    unlock() {
      if (!AC) return;
      try {
        // Let Web Audio play even with the iPhone silent switch on (Safari 16.4+).
        const nav = navigator as AudioSessionNavigator;
        if (nav.audioSession) nav.audioSession.type = 'playback';
      } catch {
        /* not supported */
      }
      ctx ??= new AC();
      // A one-sample silent buffer started inside the tap fully unlocks older iOS.
      const s = ctx.createBufferSource();
      s.buffer = ctx.createBuffer(1, 1, 22050);
      s.connect(ctx.destination);
      s.start(0);
      void ctx.resume();
      unlocked = true;
      // Decoding is deferred to arm(): doing it here stalled the opening animation.
    },
    arm() {
      state = unlocked ? 'armed' : 'paused'; // no tap = no permission: show the play button
      ui();
      if (unlocked) decoded().catch(() => {}); // envelope animation is over; decode before the first scroll
      btn.hidden = false;
      if (!reduced) btn.animate([{ transform: 'scale(0) rotate(-90deg)' }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      if (state === 'armed') {
        addEventListener('scroll', onFirstMove, { passive: true });
        addEventListener('touchmove', onFirstMove, { passive: true });
      }
    },
  };
}
