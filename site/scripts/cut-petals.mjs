// Cuts individual rose petals out of the black-background Unsplash photo
// (src/assets/textures/petals.jpg) into transparent PNG sprites in public/petals/.
// Run once: `npm run petals`. Output is committed, so Vercel never runs this.
import sharp from 'sharp';
import { mkdir, rm } from 'node:fs/promises';

const SRC = 'src/assets/textures/petals.jpg';
const OUT = 'public/petals';
const WORK_W = 1000; // analyse at this width
const LUMA_CUT = 38; // background is near-black
const MAX_SPRITES = 10;

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

const base = sharp(SRC).resize({ width: WORK_W });
const { data, info } = await base.clone().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H, channels: C } = info;

const luma = new Uint8Array(W * H);
for (let i = 0; i < W * H; i++) {
  const r = data[i * C], g = data[i * C + 1], b = data[i * C + 2];
  luma[i] = 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Connected components (4-neighbour flood fill) on the thresholded mask.
const label = new Int32Array(W * H);
const comps = [];
for (let s = 0; s < W * H; s++) {
  if (label[s] || luma[s] < LUMA_CUT) continue;
  const id = comps.length + 1;
  let minX = W, minY = H, maxX = 0, maxY = 0, area = 0;
  const stack = [s];
  label[s] = id;
  while (stack.length) {
    const p = stack.pop();
    const x = p % W, y = (p / W) | 0;
    area++;
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
    for (const q of [p - 1, p + 1, p - W, p + W]) {
      if (q < 0 || q >= W * H || label[q] || luma[q] < LUMA_CUT) continue;
      if ((q === p - 1 && x === 0) || (q === p + 1 && x === W - 1)) continue;
      label[q] = id;
      stack.push(q);
    }
  }
  comps.push({ id, minX, minY, maxX, maxY, area });
}

// Whole petals only: decent size, not touching the photo edge.
const petals = comps
  .filter((c) => c.area > 2500 && c.minX > 2 && c.minY > 2 && c.maxX < W - 3 && c.maxY < H - 3)
  .sort((a, b) => b.area - a.area)
  .slice(0, MAX_SPRITES);

const rgba = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) {
  rgba[i * 4] = data[i * C];
  rgba[i * 4 + 1] = data[i * C + 1];
  rgba[i * 4 + 2] = data[i * C + 2];
  // Soft edge: ramp alpha over a small luminance band instead of a hard cut.
  const a = Math.min(1, Math.max(0, (luma[i] - LUMA_CUT * 0.6) / (LUMA_CUT * 0.9)));
  rgba[i * 4 + 3] = Math.round(a * 255);
}

let n = 0;
for (const c of petals) {
  // Keep only this component's pixels (neighbours bleeding into the box are cleared).
  const pad = 3;
  const x0 = Math.max(0, c.minX - pad), y0 = Math.max(0, c.minY - pad);
  const w = Math.min(W, c.maxX + pad + 1) - x0, h = Math.min(H, c.maxY + pad + 1) - y0;
  const buf = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const si = (y0 + y) * W + (x0 + x);
      const di = (y * w + x) * 4;
      const near = label[si] === c.id || (label[si] === 0 && luma[si] > LUMA_CUT * 0.6);
      if (!near) continue;
      rgba.copy(buf, di, si * 4, si * 4 + 4);
    }
  }
  n++;
  await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
    .resize({ width: 72, height: 72, fit: 'inside' })
    .webp({ quality: 82, alphaQuality: 90 })
    .toFile(`${OUT}/petal-${n}.webp`);
}
console.log(`found ${comps.length} blobs, wrote ${n} petal sprites to ${OUT}`);
