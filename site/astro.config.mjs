// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import icon from 'astro-icon';

// Absolute URLs are needed for WhatsApp/Open Graph previews.
// On Vercel the production domain is provided automatically; override with SITE_URL
// once a custom domain is attached.
const site =
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:4321');

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  integrations: [icon({ include: { ph: ['*'] } })],
  vite: { plugins: [tailwindcss()] },
});
