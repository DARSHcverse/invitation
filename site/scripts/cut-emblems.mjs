// Splits Darshan's two-emblem artwork (Ganesha frame + Vel with peacock) into
// separate, tightly cropped alpha masks in src/assets/emblems/.
// The pages fill these masks with the gold-leaf photo, so only the alpha matters.
// Usage: node scripts/cut-emblems.mjs <path-to-png>
import sharp from 'sharp';

const src = process.argv[2];
if (!src) throw new Error('usage: node scripts/cut-emblems.mjs <png>');
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const alphaAt = (x, y) => data[(y * W + x) * 4 + 3];

// Columns that contain any ink; the widest empty run near the middle splits the two emblems.
const ink = Array.from({ length: W }, (_, x) => { for (let y = 0; y < H; y++) if (alphaAt(x, y) > 40) return true; return false; });
let best = { start: 0, len: 0 };
for (let x = Math.floor(W * 0.3), run = 0; x < W * 0.7; x++) {
  run = ink[x] ? 0 : run + 1;
  if (run > best.len) best = { start: x - run + 1, len: run };
}
const split = best.start + Math.floor(best.len / 2);

async function cut(name, x0, x1) {
  let minX = W, minY = H, maxX = 0, maxY = 0;
  for (let y = 0; y < H; y++) for (let x = x0; x < x1; x++) if (alphaAt(x, y) > 40) {
    if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
  const pad = 4;
  const left = Math.max(0, minX - pad), top = Math.max(0, minY - pad);
  const w = Math.min(W, maxX + pad + 1) - left, h = Math.min(H, maxY + pad + 1) - top;
  const side = Math.max(w, h); // square canvas, centred
  await sharp(src)
    .extract({ left, top, width: w, height: h })
    .extend({ top: Math.floor((side - h) / 2), bottom: Math.ceil((side - h) / 2), left: Math.floor((side - w) / 2), right: Math.ceil((side - w) / 2), background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .resize(640, 640)
    .png({ compressionLevel: 9 })
    .toFile(`src/assets/emblems/${name}.png`);
  console.log(`${name}: ${w}x${h} at ${left},${top}`);
}
console.log('split at x =', split, '(gap', best.len, 'px)');
await cut('ganesha', 0, split);
await cut('vel-peacock', split, W);
