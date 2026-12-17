/**
 * Single source of truth for the four invitations.
 * Event facts follow CLAUDE.md. Edit text here; components only handle layout.
 */

export type InviteId = 'wedding' | 'reception' | 'tamil-wedding' | 'tamil-reception';
export type Lang = 'en' | 'ta';
export type Theme = 'red' | 'green';
export type Kind = 'wedding' | 'reception';

export interface EventInfo {
  /** Start, with the Asia/Colombo offset. Drives the countdown. */
  startIso: string;
  /** UTC start/end for calendar files, e.g. 20270210T043000Z */
  startUtc: string;
  endUtc: string;
  dayNumber: number;
  weekday: string;
  date: string;
  time: string;
  timeNote: string;
  venue: string;
  address: string;
  mapUrl: string;
  calendarTitle: string;
  calendarDetails: string;
  /** Tamil labels used on the bilingual pages */
  ta?: { weekdayDate: string; venue: string; timeNote?: string };
}

export interface Invite {
  id: InviteId;
  /** URL path without leading slash */
  slug: string;
  lang: Lang;
  theme: Theme;
  kind: Kind;
  pageTitle: string;
  description: string;
  photo: 'wedding' | 'reception';
  photoFocus: string;
  closing: 'jasmine' | 'bokeh' | 'kuthuvilakku';
  envelopeKicker: string;
  envelopeKickerTa?: string;
  heroKicker: string;
  heroDate: string;
  heroDateTa?: string;
  heroPlace: string;
  countdownTitle: string;
  countdownTitleTa?: string;
  closingLine: string;
  /** Optional background music. Starts on the first scroll inside; guests can pause or replay it. */
  music?: Music;
  event: EventInfo;
}

const WEDDING_EVENT: EventInfo = {
  startIso: '2027-02-10T10:00:00+05:30',
  startUtc: '20270210T043000Z',
  endUtc: '20270210T072000Z',
  dayNumber: 10,
  weekday: 'Wednesday',
  date: '10 February 2027',
  time: '10.00 a.m. – 12.50 p.m.',
  timeNote: 'Followed by lunch',
  venue: 'Mukkulathur Cultural Hall',
  address: 'No. 90, Temple Street, Modara, Colombo 15',
  mapUrl: 'https://maps.app.goo.gl/4WYfcpmNu3Qt4xCP6',
  calendarTitle: 'Wedding of Darshan & Vihini',
  calendarDetails: 'Ceremony 10.00 a.m. - 12.50 p.m., followed by lunch.',
};

const RECEPTION_EVENT: EventInfo = {
  startIso: '2027-02-13T18:30:00+05:30',
  startUtc: '20270213T130000Z',
  endUtc: '20270213T173000Z',
  dayNumber: 13,
  weekday: 'Saturday',
  date: '13 February 2027',
  time: '6.30 p.m. – 11.00 p.m.',
  timeNote: 'Dinner and celebrations',
  venue: 'The Kingsbury Colombo',
  address: '48 Janadhipathi Mawatha, Colombo 00100',
  mapUrl: 'https://maps.app.goo.gl/sjh1LisshUaCaH2o6',
  calendarTitle: 'Wedding Reception of Darshan & Vihini',
  calendarDetails: 'Reception 6.30 p.m. - 11.00 p.m.',
};

/**
 * Background music. Each file is cut, loudness-matched and faded in advance (see site/README.md).
 * plays: how many times the clip plays back to back. volume: 0-1, kept low on the English pages.
 * The long clips last about as long as a guest takes to read the page (~90 s English, ~2 min Tamil).
 */
export interface Music { src: string; plays: number; volume: number }
const THOUSAND_YEARS: Music = { src: '/audio/a-thousand-years.m4a', plays: 1, volume: 0.45 }; // 0:18-1:48, 9 s fade out

export const invites: Invite[] = [
  {
    id: 'wedding',
    slug: 'wedding',
    lang: 'en',
    theme: 'red',
    kind: 'wedding',
    pageTitle: 'Darshan & Vihini · Wedding Invitation',
    description: 'You are invited to the wedding of Darshan & Vihini · Wednesday 10 February 2027 · Mukkulathur Cultural Hall, Colombo.',
    photo: 'wedding',
    photoFocus: '46% 55%',
    closing: 'jasmine',
    envelopeKicker: 'Wedding Invitation',
    heroKicker: 'Together with their families, we invite you to our wedding',
    heroDate: 'Wednesday · 10 February 2027',
    heroPlace: 'Mukkulathur Cultural Hall, Colombo',
    countdownTitle: 'Counting down to our wedding day',
    closingLine: 'We hope to see you there',
    music: THOUSAND_YEARS,
    // English wedding runs to 3.00 p.m. (Darshan, Dec 2026); the Tamil page keeps the muhurtham times.
    event: {
      ...WEDDING_EVENT,
      endUtc: '20270210T093000Z',
      time: '10.00 a.m. – 3.00 p.m.',
      calendarDetails: 'Wedding 10.00 a.m. - 3.00 p.m., followed by lunch.',
    },
  },
  {
    id: 'reception',
    slug: 'reception',
    lang: 'en',
    theme: 'green',
    kind: 'reception',
    pageTitle: 'Darshan & Vihini · Wedding Reception',
    description: 'You are invited to the wedding reception of Darshan & Vihini · Saturday 13 February 2027 · The Kingsbury Colombo.',
    photo: 'reception',
    photoFocus: '50% 30%',
    closing: 'bokeh',
    envelopeKicker: 'Wedding Reception',
    heroKicker: 'Together with their families, we invite you to our wedding reception',
    heroDate: 'Saturday · 13 February 2027',
    heroPlace: 'The Kingsbury, Colombo',
    countdownTitle: 'Counting down to our reception',
    closingLine: 'Join us for an evening to remember',
    music: THOUSAND_YEARS,
    event: RECEPTION_EVENT,
  },
  {
    id: 'tamil-wedding',
    slug: 'tamil/wedding',
    lang: 'ta',
    theme: 'red',
    kind: 'wedding',
    pageTitle: 'தர்ஷன் ♥ விகினி · திருமண அழைப்பிதழ்',
    description: 'திருமண அழைப்பிதழ் · Wedding of Darshan & Vihini · 10-02-2027 · முக்குலத்தோர் கலாச்சார மண்டபம், கொழும்பு-15.',
    photo: 'wedding',
    photoFocus: '46% 55%',
    closing: 'kuthuvilakku',
    envelopeKicker: 'Wedding Invitation',
    envelopeKickerTa: 'திருமண அழைப்பிதழ்',
    heroKicker: 'Wedding Invitation',
    heroDate: 'Wednesday · 10 February 2027',
    heroDateTa: '10-02-2027, புதன்கிழமை',
    heroPlace: 'Mukkulathur Cultural Hall, Colombo',
    countdownTitle: 'until our wedding day',
    countdownTitleTa: 'திருமணத்திற்கு இன்னும்',
    closingLine: 'நன்றி',
    music: { src: '/audio/tamil-wedding.m4a', plays: 3, volume: 1 }, // 16.5 s clip from Darshan's video
    event: {
      ...WEDDING_EVENT,
      timeNote: 'Mesha Lagnam · Abhijeet Muhurtham, followed by lunch',
      calendarDetails: 'Muhurtham 10.00 a.m. - 12.50 p.m., followed by lunch.',
      ta: { weekdayDate: '10 February 2027 · புதன்கிழமை', venue: 'முக்குலத்தோர் கலாச்சார மண்டபம், கொழும்பு-15' },
    },
  },
  {
    id: 'tamil-reception',
    slug: 'tamil/reception',
    lang: 'ta',
    theme: 'green',
    kind: 'reception',
    pageTitle: 'தர்ஷன் ♥ விகினி · திருமண வரவேற்பு',
    description: 'திருமண வரவேற்பு அழைப்பிதழ் · Wedding Reception of Darshan & Vihini · 13-02-2027 · The Kingsbury Colombo.',
    photo: 'reception',
    photoFocus: '50% 30%',
    closing: 'kuthuvilakku',
    envelopeKicker: 'Wedding Reception',
    envelopeKickerTa: 'திருமண வரவேற்பு',
    heroKicker: 'Wedding Reception',
    heroDate: 'Saturday · 13 February 2027',
    heroDateTa: '13-02-2027, சனிக்கிழமை',
    heroPlace: 'The Kingsbury, Colombo',
    countdownTitle: 'until our reception',
    countdownTitleTa: 'வரவேற்பு விழாவிற்கு இன்னும்',
    closingLine: 'நன்றி',
    music: { src: '/audio/tamil-reception.m4a', plays: 1, volume: 0.7 }, // Marudhani from 1:24, 115 s, 10 s fade out
    event: {
      ...RECEPTION_EVENT,
      ta: { weekdayDate: '13 February 2027 · சனிக்கிழமை', venue: 'தி கிங்ஸ்பரி, கொழும்பு' },
    },
  },
];

export const getInvite = (id: InviteId): Invite => {
  const found = invites.find((i) => i.id === id);
  if (!found) throw new Error(`Unknown invite ${id}`);
  return found;
};

export function googleCalendarUrl(e: EventInfo): string {
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: e.calendarTitle,
    dates: `${e.startUtc}/${e.endUtc}`,
    location: `${e.venue}, ${e.address}`,
    details: e.calendarDetails,
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

export const PHONE = { display: '077 3521879', tel: '+94773521879' };
