/**
 * Falling real rose petals (sprites cut from a photo by scripts/cut-petals.mjs)
 * plus a quick burst of gold flecks when the seal breaks.
 * Runs on one canvas and stops its animation loop as soon as nothing is moving.
 */
const PETAL_COUNT = 9;

interface Particle {
  x: number; y: number; vx: number; vy: number;
  rot: number; vr: number; size: number; phase: number;
  life: number; img?: HTMLImageElement; gold?: string;
}

export class Petals {
  private ctx: CanvasRenderingContext2D;
  private parts: Particle[] = [];
  private imgs: HTMLImageElement[] = [];
  private raf = 0;
  private last = 0;
  private w = 0;
  private h = 0;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
    for (let i = 1; i <= PETAL_COUNT; i++) {
      const img = new Image();
      img.decoding = 'async';
      img.src = `/petals/petal-${i}.webp`;
      this.imgs.push(img);
    }
    this.resize();
    addEventListener('resize', () => this.resize(), { passive: true });
  }

  private resize() {
    // Petals are soft photos; 1.5× is visually identical on phones and ~45% fewer pixels per frame.
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    this.w = innerWidth;
    this.h = innerHeight;
    this.canvas.width = this.w * dpr;
    this.canvas.height = this.h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /** Gold flecks from the seal. */
  sparkle(r: DOMRect) {
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const golds = ['#f7e6b0', '#d6b162', '#fff4cf', '#b8913f'];
    for (let i = 0; i < 46; i++) {
      const a = Math.random() * Math.PI * 2, sp = 2 + Math.random() * 5;
      this.parts.push({
        x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.5,
        rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, size: 2 + Math.random() * 3.5,
        phase: 0, life: 1, gold: golds[i % golds.length],
      });
    }
    this.start();
  }

  /** A shower of petals from above the viewport, tapering off over several seconds. */
  burst(count = Math.round(Math.min(42, this.w / 9))) {
    const ready = this.imgs.filter((i) => i.complete && i.naturalWidth);
    if (!ready.length) return;
    for (let i = 0; i < count; i++) {
      this.parts.push({
        x: Math.random() * this.w,
        y: -40 - Math.random() * this.h * 0.6,
        vx: (Math.random() - 0.5) * 0.6,
        vy: 1.7 + Math.random() * 1.6,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.05,
        size: 20 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        life: 1,
        img: ready[i % ready.length],
      });
    }
    this.start();
  }

  private start() {
    if (this.raf) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (now: number) => {
    const dt = Math.min(2.5, (now - this.last) / 16.67);
    this.last = now;
    const { ctx } = this;
    ctx.clearRect(0, 0, this.w, this.h);

    this.parts = this.parts.filter((p) => p.life > 0 && p.y < this.h + 60);
    for (const p of this.parts) {
      p.phase += 0.03 * dt;
      p.rot += p.vr * dt;
      if (p.gold) {
        p.vy += 0.12 * dt;
        p.vx *= 0.985;
        p.life -= 0.012 * dt;
      } else {
        p.vx += Math.sin(p.phase) * 0.02 * dt;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      if (p.gold) {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.gold;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      } else if (p.img) {
        // A cosine squash fakes the petal tumbling in 3D.
        ctx.scale(1, 0.55 + 0.45 * Math.cos(p.phase * 1.7));
        const s = p.size, ar = p.img.naturalHeight / p.img.naturalWidth;
        ctx.drawImage(p.img, -s / 2, (-s * ar) / 2, s, s * ar);
      }
      ctx.restore();
    }

    if (this.parts.length) this.raf = requestAnimationFrame(this.frame);
    else {
      this.raf = 0;
      ctx.clearRect(0, 0, this.w, this.h);
    }
  };
}
