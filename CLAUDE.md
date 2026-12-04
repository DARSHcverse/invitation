# CLAUDE.md — Darshan & Vihini Digital Wedding Invitations

Context for Claude Code (or any developer) picking up this project.

## Owner
Darshan Subramaniam (S. Darshan), full-stack developer. Wife: S. Vihini. Families are Tamil (groom), and Sinhala/Muslim on the bride's mother's side.
Darshan prefers to work in VS Code with Claude Code. He is based in Sri Lanka now and moving to the UK.

## Goal
Make mobile-first digital invitations that guests open from a link on their phones. The style comes from a viral reel: a phone opens an envelope with a wax seal, a ribbon slides away, and the card shows the names, a countdown, a photo, a calendar and the details. Each invitation should feel like a real, precious object, not a template site.

Two families mean two sets of invitations, and each set has a wedding and a reception:

| # | Folder | Audience | Style |
|---|---|---|---|
| 1 | `1-wedding-red-english` | Bride's mother's side (Sinhala / Muslim) | English only, red silk + gold zari, no Hindu deity lines or astrology wording |
| 2 | `2-reception-green-english` | Bride's mother's side | English only, emerald silk + gold |
| 3 | `3-tamil-wedding` | Tamil side | Tamil + English, recreation of the printed Olympic Cards invitation, red accents |
| 4 | `4-tamil-reception` | Tamil side | Tamil + English, same card design, green accents |

Colour rule from Darshan: **wedding = red, reception = green**.

## Event facts (source of truth)
- **Wedding:** Wednesday 10 Feb 2027, 10.00 a.m. – 12.50 p.m. (Mesha Lagnam, Abhijeet Muhurtham), lunch to follow. Mukkulathur Cultural Hall, No. 90, Temple Street, Modara, Colombo 15. Map: https://maps.app.goo.gl/4WYfcpmNu3Qt4xCP6
- **Reception:** Saturday 13 Feb 2027, 6.30 p.m. – 11.00 p.m., dinner. The Kingsbury Colombo, 48 Janadhipathi Mawatha, Colombo 00100. Map: https://maps.app.goo.gl/sjh1LisshUaCaH2o6
- Countdown targets use Asia/Colombo (+05:30).
- **Groom's parents:** Mr. & Mrs. M. Subramaniyam (Pramila), Thalduwa, Avissawella. Tel 077 3521879.
- **Bride's parents:** Mr. & Mrs. Susiri Gurusinghe (Pari), Watford, London, UK.
- **Names:** Selvan S. Darshan, B.I.T. (Dist.) (Aus) and Selvi S. Vihini, B.C.S. (Dist.) (UK).
- The full Tamil text in folder 3 (lineage, hosts, தாய்மாமன்மார்கள், மைத்துனர்கள், மாமன்கள், the தங்கள் நல்வரவை நாடும் list) is transcribed word for word from the physical card. Do not paraphrase it.

## Current version: `site/` (v2, December 2026)
The four invitations are now one **Astro 7 + TypeScript + Tailwind 4 + GSAP** project in `site/`. It builds static pages at `/wedding`, `/reception`, `/tamil/wedding` and `/tamil/reception`. Read `site/README.md` first. The folders `1-…` to `4-…` and `_source/` are the **v1 legacy** pages. (This GitHub repo, `DARSHcverse/invitation`, holds only `site/` and `_source/`; the v1 folders stay in `~/Downloads/wedding-invitations`.) Keep `_source/gen_tamil.py`: `npm run verify` uses it as the reference for the Tamil text.
- Content: `site/src/content/invites.ts` (facts) and `site/src/content/tamil.ts` (verbatim Tamil text).
- Materials are real Unsplash photos (silk, brocade, gold leaf, bokeh, petals, jasmine, kuthuvilakku); see `site/CREDITS.md`. Icons are Phosphor via astro-icon. No hand-drawn SVG art.
- Intro (rebuilt Dec 2026 after Darshan's iPhone recording): silk envelope, gold-foil flap liner, two-half wax seal. Tap → seal cracks and falls → flap hinges up on its top edge (only the flap is 3D) → card rises from behind the front pocket → card centres while the envelope drops away (never faded) → **card rests 5 s so guests can read it (Darshan: at least 5 s; a tap skips; `READ_HOLD` in `invite.ts`)** → card lifts off → page + petals (~8.4 s). Tamil envelope cards use tighter type (`.card-inner.ta`) so the time line stays inside the gold frame. Layer order and the iOS Safari rules are documented at the top of `Envelope.astro`: no preserve-3d on the envelope (Safari then ignores z-index), faces swapped at 90°, clip-path only on leaf children, solid colours under every texture. `npm run qa:intro` checks frames at 0.2–8.2 s and the tap-to-skip in WebKit and Chrome at 375/390/430 px; `scripts/ios-record.sh <slug> <dir>` records the real iOS Simulator (uses `?qa-open=ms`).
- Extras over v1: `.ics` files for Apple Calendar, a share button, OG preview images (`public/og/`), and `?to=` as well as `#Name` personalisation.
- **Tamil pages (3–4) use only Darshan's two emblems as symbols** (Ganesha in a lotus frame; Vel with peacock), from `_source/emblems-original.png`, cut by `npm run emblems`, rendered by `Emblem.astro` as gold-leaf masks. Ganesha: the seal (engraved), the card face and the top of the Tamil card (replacing உ, at Darshan's request, Dec 2026). Vel: the hero ornament, between the two families, and the closing. **Never put them on the English pages 1–2**; `npm run verify` enforces this.
- **Music (all four pages; `music` in `invites.ts` = `{ src, plays, volume }`):** Tamil wedding: `tamil-wedding.m4a`, a 16.5 s clip from Darshan's video, looped 3 times. English wedding + reception: `a-thousand-years.m4a` (Christina Perri, 0:18–1:48, 9 s fade out, volume 0.45 so it stays subtle). Tamil reception: `tamil-reception.m4a` (Marudhani, Sakkarakatti, from 1:24 for 115 s, 10 s fade out, volume 0.7). The long clips are cut to the estimated reading time (~90 s English, ~2 min Tamil), loudness-matched to −18 LUFS with ffmpeg and encoded to 96 kbps AAC with afconvert; fades are baked into the files. Played through Web Audio (`src/scripts/music.ts`). Darshan's rules: **silent on the envelope; it starts by itself with sound (never muted) on the guest's first scroll inside; it plays `plays` times, then stops**. Why Web Audio: a scroll is not a user gesture, and iOS does not treat a muted `<audio>.play()` as an unlock. So the AudioContext is created (suspended) while idle, resumed inside the envelope tap, and the first scroll starts it. Creating it in the tap caused a ~300 ms hitch. A floating gold button pauses, resumes or replays it. `npm run qa:music` checks all of this.
- The date + time plaque (`DatePlaque.astro`) sits on the first screen of every page: Darshan wants the date and time to stand out.
- Opening: one tap anywhere starts a single ~8.4 s timeline (5 s of it is the card resting for reading). Performance rule: no CSS `filter` / `backdrop-filter` on anything that animates; depth comes from layered box-shadows and offset mask copies. `npm run qa:perf` measures the frames.
- QA: `npm run build && npm run verify && npm run check`, then `npx astro preview` with `npm run qa:shots`, `npm run qa:edge`, `npm run qa:intro` and `npm run qa:music`.

## What was built in v1 (legacy folders)
- **All four pages:** single-file static HTML with inline CSS/JS/SVG plus one `photo.jpg`. No framework and no dependencies. Google Fonts used: Great Vibes, Cormorant Garamond, and Noto Sans Tamil for 3–4.
- **Folders 1–2:**
  - Three tap stages: a silk envelope with a wax seal, then a card tied with gold ribbon and a bow, then the content.
  - Petal burst on a canvas when the card opens.
  - Photo in a gold arch, live countdown, February 2027 calendar, details, Google Maps and Google Calendar buttons, zari footer.
- **Folders 3–4:**
  - The cover recreates the printed card: grey sprig border, gold foil frame, ivory ogee trellis, a watercolour-style flower arch (generated SVG), and a baroque gold frame around an enamel oval with a gold உ. The enamel is red for the wedding and green for the reception.
  - A gold "DARSHAN WEDS VIHINI" plate. The cover swings open in 3D like a card.
  - Inside: the Thunai lines, a Vel emblem, the title, Thirukkural 45 with G. U. Pope's English translation, the photo arch, bilingual countdown and Tamil page, the English card page, bilingual details, a call button and a kuthuvilakku closing.
- **Personalised links (all four):** `index.html#Ahamed-Family` shows "Dear Ahamed Family" (1–2) or fills the "To திரு. திருமதி ……" line (3–4).
- **Photos:**
  - 1 and 3: Independence Memorial Hall pavilion photo, cropped to a 3:4.1 portrait. A cropped saree close-up was used earlier and has been replaced.
  - 2 and 4: suit and lehenga photo.
- **Accessibility and motion:** `prefers-reduced-motion` turns off the animations. Buttons are real `<button>`/`<a>` elements, with 44px+ targets.
- **Checks so far:** all four were screenshot-tested in headless Chromium at 390×844 with no console errors. **Not yet tested on a real iPhone or Android.**
- **Hosted:** all four were also published as Claude artifacts for sharing.

## Source / regeneration (`_source/`)
- `t2.html` + `gen2.py` produce folders 1–2. Text lives in the `W` / `R` dicts.
- `t_tamil.html` + `gen_tamil.py` produce folders 3–4. Text lives in the `WED` / `REC` dicts, and SVG art (garland, frame, plate, Vel, kalasam, lamp, sprig/ogee tiles) is generated in Python.
- The generators make SVG gradient ids unique per SVG. This matters: an id defined only inside the hidden cover stops rendering after the cover is set to `display:none`.
- The scripts expect a working folder with the photos (`w_photo.jpg`, `r_photo.jpg`, `wed/photo.jpg`, `rec/photo.jpg`) and write to `wed/ rec/ tw/ tr/`. Either adapt the paths or edit the generated `index.html` files directly. For small edits, editing directly is fine.

## Open items / decisions pending
1. **Proof-read the reception Tamil paragraph in folder 4.** It was written by Claude, not copied from the printed card.
2. **Sister's name:** confirm the spelling ரிசன்தி; the print was hard to read.
3. **"Watford" vs "Waltford":** the English pages use "Watford", while the printed card says "Waltford". Confirm which is right.
4. **Area name:** the Tamil card says முகத்துவாரம் and the English card says "Modara". Both were kept exactly as printed.
5. **Emblems:** resolved in v2 with Darshan's own Ganesha and Vel-with-peacock artwork (Tamil pages only).
6. **Phone number:** 077 3521879 is visible to anyone with the link, the same as on the printed card.
7. **Not done yet (ideas):**
   - RSVP via a WhatsApp button
   - a custom domain (the four paths and OG previews are now done in v2)
   - Grok video prompts were written in chat for a 9:16 envelope-opening reel

## Deploy
One Vercel project with **Root Directory = `site`**. That gives four paths on one domain. Full steps are in `site/README.md`. `site/vercel.json` redirects the old folder names to the new paths.

## Working conventions
- Mobile first (390px). Add a dependency only when it clearly earns its weight. The JS budget is under 70 KB gzipped; the current page is about 46 KB.
- Animate only transform/opacity, and keep the reduced-motion fallbacks.
- Never alter the Tamil family text without Darshan's confirmation.
- Before saying a change is done, test at 390px width: open the cover, scroll to the end, and check the console.
