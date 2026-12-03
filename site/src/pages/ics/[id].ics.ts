import type { APIRoute, GetStaticPaths } from 'astro';
import { invites, type Invite } from '../../content/invites';

export const getStaticPaths = (() =>
  invites.map((invite) => ({ params: { id: invite.id }, props: { invite } }))) satisfies GetStaticPaths;

/** RFC 5545 text escaping */
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

export const GET: APIRoute = ({ props, site }) => {
  const { invite } = props as { invite: Invite };
  const e = invite.event;
  const url = new URL(`/${invite.slug}`, site).href;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Darshan & Vihini//Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${invite.id}-2027@darshan-vihini`,
    'DTSTAMP:20261201T000000Z',
    `DTSTART:${e.startUtc}`,
    `DTEND:${e.endUtc}`,
    `SUMMARY:${esc(e.calendarTitle)}`,
    `LOCATION:${esc(`${e.venue}, ${e.address}`)}`,
    `DESCRIPTION:${esc(`${e.calendarDetails}\nDirections: ${e.mapUrl}\nInvitation: ${url}`)}`,
    `URL:${url}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:${esc(e.calendarTitle)} is tomorrow`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return new Response(lines.join('\r\n') + '\r\n', { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
};
