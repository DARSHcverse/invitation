// Content guard: proves the Tamil family text in the built pages is word for
// word the same as the original printed-card transcription (_source/gen_tamil.py),
// that the event facts are on every page, and that the English pages carry no
// deity lines or astrology wording. Run after `npm run build`.
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';

const SRC = '../_source/gen_tamil.py';
const PAGES = {
  wedding: 'dist/wedding/index.html',
  reception: 'dist/reception/index.html',
  'tamil-wedding': 'dist/tamil/wedding/index.html',
  'tamil-reception': 'dist/tamil/reception/index.html',
};
const textOf = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/g, ' ')
    .replace(/<\/?(?:span|b|i|a)\b[^>]*>/g, '') // inline tags add no space (e.g. the .reading degree line)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&#39;/g, "'").replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

const src = await readFile(SRC, 'utf8');
const pages = Object.fromEntries(
  await Promise.all(Object.entries(PAGES).map(async ([k, f]) => [k, textOf(await readFile(f, 'utf8'))])),
);

// Each Tamil text run in the source, tagged with the variant block it sits in.
const TAMIL = /[஀-௿]/;
const CODE = /'''|=|dict\(|\bfor\b|\)\]|[<>]/;
const wedAt = src.indexOf('WED = dict(');
const recAt = src.indexOf('REC = dict(');
const endAt = src.indexOf('T = open(');
const scope = (i) =>
  i > wedAt && i < recAt ? ['tamil-wedding'] : i > recAt && i < endAt ? ['tamil-reception'] : ['tamil-wedding', 'tamil-reception'];

const segments = new Map();
const add = (raw, i) => {
  const t = raw.replace(/\s+/g, ' ').trim();
  if (TAMIL.test(t) && !CODE.test(t)) segments.set(`${t}@${i}`, { t, targets: scope(i) });
};
for (const m of src.matchAll(/>([^<>{}]+)</g)) add(m[1], m.index);
for (const m of src.matchAll(/"([^"\n]*[஀-௿][^"\n]*)"/g)) m[1].split('<br>').forEach((p) => add(p, m.index));

// Old page chrome (cover, button captions) that is intentionally rendered differently now.
// 'உ' (pillaiyar suzhi) is shown as Darshan's Ganesha emblem since Dec 2026, at his request; checked below.
const CHROME_ONLY = new Set(['To திரு. திருமதி', 'திறக்கத் தொடவும்', '· வழி', '· நாட்காட்டி', 'உ']);

let fail = 0;
let checked = 0;
for (const { t: seg, targets } of segments.values()) {
  if (CHROME_ONLY.has(seg)) continue;
  for (const p of targets) {
    checked++;
    if (!pages[p].includes(seg)) {
      fail++;
      console.log(`MISSING on ${p}: ${seg}`);
    }
  }
}

// The emblems must be on both Tamil pages and on neither English page.
const raw = Object.fromEntries(await Promise.all(Object.entries(PAGES).map(async ([k, f]) => [k, await readFile(f, 'utf8')])));
for (const [k, html] of Object.entries(raw)) {
  const tamil = k.startsWith('tamil');
  for (const name of ['ganesha', 'vel-peacock']) {
    checked++;
    if (html.includes(name) !== tamil) { fail++; console.log(`${tamil ? 'MISSING' : 'FORBIDDEN'} emblem ${name} on ${k}`); }
  }
}

// Background music on every page, each with its own file (Darshan, Dec 2026); the file must exist.
const MUSIC = {
  wedding: '/audio/a-thousand-years.m4a',
  reception: '/audio/a-thousand-years.m4a',
  'tamil-wedding': '/audio/tamil-wedding.m4a',
  'tamil-reception': '/audio/tamil-reception.m4a',
};
for (const [k, html] of Object.entries(raw)) {
  checked++;
  const src = html.match(/data-music-src="([^"]+)"/)?.[1];
  if (src !== MUSIC[k]) { fail++; console.log(`music on ${k}: expected ${MUSIC[k]}, got ${src ?? 'none'}`); }
  else if (!existsSync(new URL(`../dist${src}`, import.meta.url))) { fail++; console.log(`music file missing: ${src}`); }
}

const FACTS = {
  wedding: ['10 February 2027', '10.00 a.m. – 12.50 p.m.', 'Mukkulathur Cultural Hall', 'No. 90, Temple Street, Modara, Colombo 15'],
  reception: ['13 February 2027', '6.30 p.m. – 11.00 p.m.', 'The Kingsbury Colombo', '48 Janadhipathi Mawatha, Colombo 00100'],
};
for (const [k, text] of Object.entries(pages)) {
  const facts = FACTS[k.endsWith('wedding') ? 'wedding' : 'reception'];
  // The English wedding ends at 3.00 p.m.; the Tamil wedding keeps the muhurtham 10.00 a.m. – 12.50 p.m.
  for (const f of k === 'wedding' ? facts.map((x) => x.replace('12.50 p.m.', '3.00 p.m.')) : facts) {
    checked++;
    if (!text.includes(f)) {
      fail++;
      console.log(`MISSING fact on ${k}: ${f}`);
    }
  }
}

for (const k of ['wedding', 'reception']) {
  for (const banned of ['Thunai', 'துணை', 'Lagnam', 'Muhurtham', 'உ']) {
    checked++;
    if (pages[k].includes(banned)) {
      fail++;
      console.log(`FORBIDDEN on ${k}: ${banned}`);
    }
  }
}

console.log(`${segments.size} Tamil source segments, ${checked} checks, ${fail} failures`);
process.exit(fail ? 1 : 0);
