/**
 * "Morges aujourd'hui": the coming events, taken only from the site's calendar (src/data/events.js,
 * each event with its sources and verification date). Nothing is invented: titles, dates, places and
 * summaries are the site's own.
 */
import { EVENTS, upcomingEvents } from '../../src/data/events.js';
import { PLACES } from '../../src/data/places.js';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { esc, frDate, frPeriod, page, renderStill, renderVideo, ROOT, short, timeline, SCENE_JS, weekdayOf } from './common.mjs';
import { seriesMusic } from './music.mjs';
import { photoCredit, pickPhotos, townPhoto } from './photos.mjs';

const fileUrl = (file) => `data:image/jpeg;base64,${readFileSync(path.join(ROOT, file)).toString('base64')}`;
/** A real photo filling a box, with its credit in the corner (scripts/insta/photos.mjs). */
const photoBox = (p, cls = 'pbox') => (p ? `<div class="${cls}"><img src="${fileUrl(p.file)}" alt="" style="object-position:${p.focus || '50% 50%'}"><span class="pc">${esc(photoCredit(p))}</span></div>` : '');

const placeName = (e) => {
  if (e.placeId) { const p = PLACES.find((x) => x.id === e.placeId); if (p) return p.name.fr; }
  if (e.venue) return typeof e.venue.name === 'string' ? e.venue.name : e.venue.name && e.venue.name.fr;
  return '';
};
const hourLabel = (hhmm) => (hhmm ? hhmm.replace(/^0/, '').replace(':00', ' h').replace(':', ' h ') : '');

/** The events between two dates: those that start in the period first, then one or two that run through it. */
export function selectEvents(from, to, max = 5) {
  const list = upcomingEvents(EVENTS, from).filter((e) => e.startDate <= to && e.lastVerified);
  const starting = list.filter((e) => e.startDate >= from);
  const ongoing = list.filter((e) => e.startDate < from);
  const keepOngoing = Math.min(ongoing.length, starting.length >= max ? 1 : max - starting.length, 2);
  const picked = [...starting.slice(0, max - keepOngoing), ...ongoing.slice(0, keepOngoing)];
  return picked.sort((a, b) => a.startDate.localeCompare(b.startDate)).map((e) => describe(e, from));
}

/** What a post says about an event, with its link and sources (for checking). */
export function describe(e, from) {
  const single = e.startDate === e.endDate;
  const running = e.startDate < from;
  const when = single
    ? `${frDate(e.startDate)}${e.startTime ? ` · ${hourLabel(e.startTime)}` : ''}`
    : running ? `jusqu’au ${frDate(e.endDate, { weekday: false })}` : frPeriod(e.startDate, e.endDate);
  return {
    id: e.id,
    placeId: e.placeId || null,
    title: e.title.fr,
    when,
    whenShort: single ? frDate(e.startDate) : running ? `jusqu’au ${frDate(e.endDate, { weekday: false })}` : frPeriod(e.startDate, e.endDate),
    time: single && e.startTime ? hourLabel(e.startTime) : '',
    place: placeName(e),
    line: short(e.summary.fr, 120),
    hours: e.hours ? e.hours.fr : '',
    url: `https://morges.info/vie-locale/#event-${e.id}`,
    sources: e.sources || [],
    lastVerified: e.lastVerified,
  };
}

/** Days of the period with a one-off event (long runs such as an exhibition would fill every day). */
function busyDays(from, days) {
  const out = new Set();
  const span = (e) => (Date.parse(e.endDate) - Date.parse(e.startDate)) / 86400000;
  for (let i = 0; i < days; i++) {
    const d = new Date(Date.parse(`${from}T12:00:00Z`) + i * 86400000).toISOString().slice(0, 10);
    if (EVENTS.some((e) => span(e) <= 2 && e.startDate <= d && e.endDate >= d)) out.add(d);
  }
  return out;
}

const PIN = '<svg width="14" height="18" viewBox="0 0 14 18" style="vertical-align:-3px;margin-right:6px"><path d="M7 0C3 0 0 3 0 7c0 5 7 11 7 11s7-6 7-11c0-4-3-7-7-7zm0 10a3 3 0 110-6 3 3 0 010 6z" fill="currentColor"/></svg>';

const CSS = `
.wrap{position:absolute;left:34px;right:34px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center}
h1{font:600 46px/1.06 Fraunces,Georgia,serif;margin:18px 0 0}
h1 i{color:var(--accent);font-weight:500}
.sub{font-size:19px;line-height:1.4;color:var(--soft);margin-top:16px}
.ev{background:var(--card);color:var(--card-ink);border-radius:18px;padding:26px 26px 28px;box-shadow:0 18px 40px rgba(0,0,0,.35);transform:translateY(calc((1 - var(--in,1)) * 26px))}
.ev .d{display:inline-block;background:var(--bg);color:var(--accent);font:800 14px/1 Inter,sans-serif;letter-spacing:1.5px;text-transform:uppercase;padding:8px 11px;border-radius:5px}
.ev h2{font:600 33px/1.1 Fraunces,Georgia,serif;margin:16px 0 10px}
.ev .pl{font:600 16px/1.3 Inter,sans-serif;color:#57524a}
.ev p{font-size:17px;line-height:1.42;margin:12px 0 0;color:#2c2a26}
.num{position:absolute;top:84px;left:34px;font:800 13px/1 Inter,sans-serif;letter-spacing:2px;color:var(--soft)}
.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:8px;margin-top:24px}
.cal b{font:700 12px/1 Inter,sans-serif;color:var(--soft);text-align:center;letter-spacing:1px}
.cal span{aspect-ratio:1;border-radius:10px;background:rgba(255,255,255,.07);display:flex;align-items:center;justify-content:center;font:600 18px/1 Inter,sans-serif;position:relative}
.cal span.on{background:var(--accent);color:#1c1b19}
.cal span.off{opacity:.25}
.url{display:inline-block;background:#fff;color:#1c1b19;font:800 22px/1 Inter,sans-serif;padding:15px 22px;border-radius:40px;margin-top:26px}
.list{margin-top:26px;display:flex;flex-direction:column;gap:14px}
.li{background:var(--card);color:var(--card-ink);border-radius:14px;padding:14px 18px}
.li .d{font:800 12.5px/1 Inter,sans-serif;letter-spacing:1.4px;text-transform:uppercase;color:#b3121a}
.li h3{font:600 22px/1.15 Fraunces,Georgia,serif;margin:6px 0 4px}
.li .pl{font:500 14px/1.3 Inter,sans-serif;color:#57524a}
.pbox{position:absolute;left:0;right:0;top:0;height:560px;overflow:hidden;background:#0b1424}
.pbox img{width:100%;height:100%;object-fit:cover;display:block;transform:scale(calc(1.02 + var(--p,0) * .07));transform-origin:50% 60%}
.pbox::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(18,32,58,.55) 0,rgba(18,32,58,0) 22%,rgba(18,32,58,0) 62%,var(--bg) 100%)}
.pc{position:absolute;right:12px;top:30px;z-index:2;font:500 10.5px/1.25 Inter,sans-serif;color:rgba(255,255,255,.88);text-shadow:0 1px 3px rgba(0,0,0,.8);max-width:70%;text-align:right}
.pbox.full{height:960px}
.pbox.full::after{background:linear-gradient(180deg,rgba(18,32,58,.35) 0,rgba(18,32,58,0) 30%,rgba(18,32,58,.25) 50%,rgba(18,32,58,.96) 80%)}
.pbox.band{height:330px}
.pbox.band img{transform:none}
.pbox.band::after{background:linear-gradient(180deg,rgba(18,32,58,.25) 0,rgba(18,32,58,0) 40%,var(--bg) 100%)}
.pbox.band .pc{top:12px}
.photo .num{top:30px;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.6);z-index:3}
.photo .wrap{justify-content:flex-end;padding-bottom:110px}
.coverw{position:absolute;left:34px;right:34px;bottom:120px}
.coverw .sub{color:#e6ebf3}
`;

const evCard = (e, i, n) => `<div class="num">${i + 1} / ${n}</div><div class="wrap"><div class="ev">
  <span class="d">${esc(e.whenShort)}${e.time ? ` · ${esc(e.time)}` : ''}</span>
  <h2>${esc(e.title)}</h2>
  ${e.place ? `<div class="pl">${PIN}${esc(e.place)}</div>` : ''}
  <p>${esc(e.line)}</p></div></div>`;

/** Tuesday's Reel: the coming events one by one, the calendar, the link. */
export async function agendaReel({ from, to, events, out }) {
  const days = 14;
  const busy = busyDays(from, days);
  const first = new Date(`${from}T12:00:00Z`);
  const lead = (first.getUTCDay() + 6) % 7; // Monday first
  const cells = [];
  for (let i = -lead; i < days; i++) {
    const d = new Date(first.getTime() + i * 86400000);
    const iso = d.toISOString().slice(0, 10);
    cells.push(`<span class="${i < 0 ? 'off' : busy.has(iso) ? 'on' : ''}">${d.getUTCDate()}</span>`);
  }
  const photos = pickPhotos(events, from);
  const used = photos.filter(Boolean).map((p) => p.id);
  const cover = townPhoto(from, used) || townPhoto(from);
  const endPhoto = townPhoto(`${from}|end`, [...used, cover && cover.id]);
  const SC = [
    { id: 'cover', d: 3 },
    ...events.map((e, i) => ({ id: `ev${i}`, d: Math.max(3.6, 2.2 + e.line.length * 0.022) })),
    { id: 'cal', d: 3.6 },
    { id: 'end', d: 3.8 },
  ];
  const total = timeline(SC);
  const body = `
  <div class="scene" id="cover">${cover ? `${photoBox(cover, 'pbox full')}<div class="coverw">` : '<div class="wrap"><div>'}<span class="kick">Morges aujourd’hui</span>${cover ? '' : '</div>'}
    <h1>À Morges<br><i>ces prochains jours</i></h1><div class="sub">${esc(frPeriod(from, to).replace(/^du/, 'Du'))} : ${events.length} rendez-vous choisis dans le calendrier de Morges.info</div></div></div>
  ${events.map((e, i) => `<div class="scene${photos[i] ? ' photo' : ''}" id="ev${i}">${photoBox(photos[i])}${evCard(e, i, events.length)}</div>`).join('')}
  <div class="scene" id="cal"><div class="wrap"><div><span class="kick">Le calendrier</span></div>
    <h1>Et bien d’autres<br><i>rendez-vous</i></h1><div class="sub">Jour par jour, vérifiés et sourcés. En or : les jours avec un concert, un spectacle ou une fête.</div>
    <div class="cal">${['LU', 'MA', 'ME', 'JE', 'VE', 'SA', 'DI'].map((x) => `<b>${x}</b>`).join('')}${cells.join('')}</div></div></div>
  <div class="scene" id="end">${photoBox(endPhoto, 'pbox band')}<div class="wrap" style="align-items:center;text-align:center${endPhoto ? ';justify-content:flex-end;padding-bottom:150px' : ''}"><span class="kick">Tout le calendrier</span>
    <h1 style="font-size:44px">Que faire<br>à <i>Morges</i> ?</h1><div class="sub">Concerts, marchés, expositions,<br>fêtes et ateliers</div>
    <div class="url">morges.info/vie-locale</div></div></div>
  <script>const SCENES=${JSON.stringify(SC)};${SCENE_JS}
  window.frame=(t)=>showScenes(t);window.frame(0);</script>`;
  const wav = out.replace(/\.mp4$/, '.wav');
  seriesMusic('modern', total, wav);
  await renderVideo(page('aujourdhui', body, CSS), { duration: total, out, music: wav, stills: SC.map((s) => s.start + s.d * 0.7) });
  return { scenes: SC, total, photos: [cover, ...photos, endPhoto].filter(Boolean) };
}

/** A Story listing events (Tuesday "cette semaine", Wednesday, Friday "ce week-end"), with room for the link sticker. */
export async function agendaStory({ kicker, title, events, out, seed = '' }) {
  const shown = events.slice(0, 5);
  const p = pickPhotos(shown.slice(0, 1), `story|${seed}`)[0];
  const body = `${photoBox(p, 'pbox band')}<div style="position:absolute;left:34px;right:34px;top:${p ? 200 : 70}px">
    <span class="kick">${esc(kicker)}</span><h1>${title}</h1>
    <div class="list"${p ? ' style="margin-top:20px;gap:10px"' : ''}>${shown.map((e) => `<div class="li"><div class="d">${esc(e.whenShort)}${e.time ? ` · ${esc(e.time)}` : ''}</div><h3>${esc(e.title)}</h3>${e.place ? `<div class="pl">${esc(e.place)}</div>` : ''}</div>`).join('')}</div></div>
    <div style="position:absolute;left:0;right:0;bottom:120px;text-align:center;font:600 17px/1.3 Inter,sans-serif;color:var(--soft)">Tout le calendrier sur morges.info ↓</div>`;
  await renderStill(page('aujourdhui', body, CSS), out);
  return { photos: p ? [p] : [] };
}

export const isWeekend = (iso) => [0, 6].includes(weekdayOf(iso));
