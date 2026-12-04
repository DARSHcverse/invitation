# Darshan & Vihini · Digital Invitations (v2)

One Astro site that builds all four invitations as static pages:

| Path | Audience | Theme |
|---|---|---|
| `/wedding` | Bride's mother's side, English | red silk |
| `/reception` | Bride's mother's side, English | green brocade |
| `/tamil/wedding` | Tamil side, Tamil + English | red silk |
| `/tamil/reception` | Tamil side, Tamil + English | green brocade |

Personal links: add the guest's name after `#` (or `?to=`): `/wedding#Ahamed-Family` shows "Dear Ahamed Family," and the Tamil pages show "To திரு. திருமதி …". Hyphens become spaces and anything that is not a letter, digit or simple punctuation is stripped.

## Stack

| Tool | Why | Cost |
|---|---|---|
| Astro 7 (static) | One HTML file per invite, so WhatsApp previews read real meta tags; zero JS by default | build only |
| TypeScript | Typed content model (`src/content/invites.ts`) | build only |
| Tailwind CSS 4 | Design tokens + utilities; theme colours switch per invite via `data-theme` | ~9 KB CSS gz |
| GSAP 3 + ScrollTrigger | Envelope opening timeline, hero entrance, scroll reveals | ~45 KB JS gz (whole page) |
| astro-icon + Phosphor | Real icon set, inlined as SVG at build time | 0 runtime |
| Fontsource | Self-hosted Cormorant, Pinyon Script, Noto Serif Tamil (Tamil only loads on Tamil pages) | per-subset |
| sharp (dev) | AVIF/WebP image pipeline, petal cut-outs, OG images | build only |
| playwright-core (dev) | Screenshot QA with your installed Chrome | dev only |

Real photography (Unsplash) supplies every material: silk, brocade, gold leaf, bokeh, rose petals, jasmine and the kuthuvilakku. See `CREDITS.md`.

## Commands

```bash
npm install
npm run dev          # http://localhost:4321/wedding (dev mode is slower; judge smoothness with build + preview)
npm run build        # → dist/
npm run check        # TypeScript / Astro diagnostics
npm run verify       # Tamil text is word-for-word the printed card + event facts + no deity lines on English pages
npx astro preview    # serve dist/ on :4321, then in another terminal:
npm run qa:shots     # 390×844 screenshots of every invite: envelope, opening, every screen; fails on console errors or horizontal overflow
npm run qa:edge      # reduced motion, JS disabled, hostile guest names, Tamil ?to= names
npm run qa:intro     # envelope opening: frames at 0.2–3.2 s in WebKit + Chrome at 375/390/430 px (pocket visible, flap up, no fading, no double text)
npm run qa:music     # music: silent on the envelope, starts on first scroll, plays the configured times then stops, volume, pause button, on all four pages
npm run qa:perf      # frame timing of the opening animation at 4× CPU throttle
npm run og           # re-render public/og/*.jpg link previews (commit them)
npm run emblems      # re-cut the Ganesha / Vel emblems from ../_source/emblems-original.png
```

## Editing content

- Event facts, titles, English copy: `src/content/invites.ts`
- Tamil family text (verbatim from the printed card, **do not paraphrase**): `src/content/tamil.ts`. `npm run verify` compares it with `../_source/gen_tamil.py`.
- Music: `music: { src, plays, volume }` on each invite in `invites.ts`. Tamil wedding: `tamil-wedding.m4a` (16.5 s, from Darshan's video, 3 plays). English pages: `a-thousand-years.m4a` (0:18–1:48, 1 play, volume 0.45). Tamil reception: `tamil-reception.m4a` (Marudhani from 1:24, 115 s, 1 play, volume 0.7). The envelope tap silently unlocks Web Audio (`src/scripts/music.ts`); it starts with sound on the guest's first scroll, plays `plays` times, then stops.
  To recut a clip (start S seconds, length L, fade F):
  `ffmpeg -ss S -t L -i song.mp3 -af "loudnorm=I=-18:TP=-1.5,afade=t=in:d=1.5,afade=t=out:st=$((L-F)):d=F" -ar 44100 clip.wav && afconvert -f m4af -d aac -b 96000 clip.wav public/audio/NAME.m4a`
- Emblems (Tamil pages only): Darshan's artwork in `_source/emblems-original.png`, cut into `src/assets/emblems/` by `npm run emblems`, rendered by `src/components/Emblem.astro` as gold-leaf masks.
- Photos: `src/assets/photos/` (couple photos are `couple-wedding.jpg`, `couple-reception.jpg`). Astro resizes them.
- After changing names, dates or photos, run `npm run og` with the preview server running, and commit `public/og/`.

## Structure

```
src/
  content/       invites.ts (4 invites), tamil.ts (verbatim text), english.ts
  components/    Envelope (intro), Hero, EnglishCard, TamilCard, Countdown, Calendar, Details, Closing
  scripts/       invite.ts (GSAP timeline, countdown, greeting, share), petals.ts (canvas), music.ts (Web Audio)
  pages/         [...slug].astro (the 4 invites), ics/[id].ics.ts, og/[id].astro, index, 404
public/          petals/*.webp, og/*.jpg, favicon.svg
scripts/         verify, shoot, qa-edge, qa-intro, qa-music, qa-perf, ios-record.sh, make-og, cut-petals
```

## Deploy (Vercel): one project, four links

1. Push the `wedding-invitations` folder to a GitHub repo (private is fine).
2. Vercel → Add New Project → import the repo → set **Root Directory = `site`**. Framework preset Astro is detected; no env vars are needed.
3. Deploy. Links: `https://<project>.vercel.app/wedding`, `/reception`, `/tamil/wedding`, `/tamil/reception`.
4. Optional custom domain (e.g. `darshanvihini.com`): Project → Settings → Domains. Absolute OG/calendar URLs follow the production domain automatically (`VERCEL_PROJECT_PRODUCTION_URL`); set `SITE_URL` to override.

CLI alternative: `cd site && npx vercel` (preview), then `npx vercel --prod`.

`vercel.json` adds clean URLs, long-cache headers for hashed assets, `noindex` on every page (private invitations stay out of Google; WhatsApp previews still work), `.ics` content type, and redirects from the old folder names (`/3-tamil-wedding` → `/tamil/wedding`, …).

WhatsApp caches previews per URL. If you change an OG image after sharing, add `?v=2` to new links.
