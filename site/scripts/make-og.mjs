// Renders the /og/<id> template pages to public/og/<id>.jpg (1200×630) for
// WhatsApp / social link previews. Needs a running preview server:
//   npm run build && npx astro preview   (then, in another terminal)  npm run og
// Commit the JPGs; Vercel only serves them.
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const base = process.argv[2] ?? 'http://localhost:4321';
const ids = ['wedding', 'reception', 'tamil-wedding', 'tamil-reception'];
await mkdir('public/og', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const id of ids) {
  await page.goto(`${base}/og/${id}`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot({ type: 'png' });
  await sharp(png).jpeg({ quality: 84, mozjpeg: true }).toFile(`public/og/${id}.jpg`);
  console.log(`public/og/${id}.jpg`);
}
await browser.close();
