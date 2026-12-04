# Darshan & Vihini · Digital Wedding Invitations

Four mobile-first invitations, built as one Astro site in [`site/`](site/README.md):

| Link | Audience | Theme |
|---|---|---|
| `/wedding` | Bride's mother's side, English (with music) | red silk |
| `/reception` | Bride's mother's side, English (with music) | green brocade |
| `/tamil/wedding` | Tamil side, Tamil + English (with music) | red silk |
| `/tamil/reception` | Tamil side, Tamil + English (with music) | green brocade |

Personal links: `/wedding#Ahamed-Family` shows "Dear Ahamed Family,"; on the Tamil pages it fills "To திரு. திருமதி …".

## Run locally

```bash
cd site
npm install
npm run dev        # http://localhost:4321/wedding
```

## Deploy (Vercel)

1. Vercel → **Add New → Project** → import this repo.
2. Set **Root Directory = `site`** (important). Astro is detected; no environment variables needed.
3. Deploy. Every push to `main` redeploys.

More detail (commands, QA scripts, content editing): [`site/README.md`](site/README.md).

## Repo layout

- `site/` – the Astro project (all four invitations)
- `_source/` – the original printed-card transcription (`gen_tamil.py`, used by `npm run verify` to prove the Tamil text is word for word) and Darshan's emblem artwork (`emblems-original.png`, used by `npm run emblems`)
- `CLAUDE.md` – project context and decisions

## To verify before sending

- Reception Tamil paragraph was composed, not copied from the printed card – have an elder proof-read.
- Sister's name spelled ரிசன்தி (hard to read on the print).
- English cards use "Watford" (printed card says "Waltford").
- The phone number 077 3521879 is visible to anyone with the link.
- Music: the Tamil wedding clip is from Darshan's own video; the other pages use commercial songs (Christina Perri, "A Thousand Years"; "Marudhani" from Sakkarakatti). Personal invitation links are low risk, but make sure you are comfortable sharing them on a public link.
