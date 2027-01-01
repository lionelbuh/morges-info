/**
 * "Les commerces de Morges": one listed business a week, in turn, so that each one gets the same
 * visibility. The business's own photos (published on its Morges.info page with its agreement) and the
 * texts of its page, plus a photo of its street or of the town (scripts/insta/photos.mjs, credited) for the
 * address and end cards: no generated images, nothing invented.
 */
import { BUSINESSES } from '../../src/data/businesses.js';
import { setLang, t } from '../../src/i18n/index.js';
import { dataUrl, esc, page, renderStill, renderVideo, short, timeline, SCENE_JS } from './common.mjs';
import { photoCredit, photoDataUrl, pickPhotos } from './photos.mjs';

/** Photos of the business's street (from its address) and of the town, for the address and end cards. */
export function streetPhotos(b, seed) {
  const [street] = pickPhotos([{ id: b.id, place: b.address || '' }], seed);
  const [town] = pickPhotos([{ id: `${b.id}|town` }], `${seed}|town`).filter((p) => !street || p.id !== street.id);
  return { street, town: town || null };
}
const band = (p, h = 430, cls = '') => (p ? `<div class="band${cls}" style="height:${h}px"><img src="${photoDataUrl(p)}" alt="" style="object-position:${p.focus || '50% 50%'}"><span class="bc">${esc(photoCredit(p))}</span></div>` : '');

setLang('fr', { persist: false });

/** Businesses in the order they joined Morges.info (first come, first shown). */
export const ROTATION = BUSINESSES.filter((b) => !b.isDemo && (b.photos || []).length);
/** The first Thursday of the series: the rotation starts there and moves on by one each week. */
export const FIRST_THURSDAY = '2026-12-17';

/** Thursdays whose Reel was not published: the rotation waits, and that business comes the week after. */
export const NOT_PUBLISHED = ['2026-12-31'];

export function businessOfWeek(iso) {
  const weeks = Math.floor((Date.parse(`${iso}T12:00:00Z`) - Date.parse(`${FIRST_THURSDAY}T12:00:00Z`)) / (7 * 86400000))
    - NOT_PUBLISHED.filter((d) => d < iso.slice(0, 10)).length;
  const n = ROTATION.length;
  return ROTATION[((weeks % n) + n) % n];
}

/** The Instagram account written on the business's page, or null (never guessed). */
export function instagramOf(b) {
  const m = b.instagram && b.instagram.match(/instagram\.com\/([A-Za-z0-9._]+)/);
  return m ? { handle: `@${m[1]}`, url: `https://www.instagram.com/${m[1]}/` } : null;
}

export const ficheUrl = (b) => `https://morges.info/commerces/${b.id}/`;
export const categoryLabel = (b) => t(`businesses.categories.${b.category}`);

const CSS = `
.top{position:absolute;left:34px;right:34px;top:64px}
h1{font:600 46px/1.04 Fraunces,Georgia,serif;margin:14px 0 0;color:var(--ink)}
.cat{font:700 13px/1 Inter,sans-serif;letter-spacing:2px;text-transform:uppercase;color:var(--soft);margin-top:14px}
.ph{position:absolute;left:50%;top:var(--top,300px);width:var(--w);height:var(--h);margin-left:calc(var(--w) / -2);background:#fff;padding:9px;box-shadow:0 14px 34px rgba(31,43,45,.22);transform:rotate(var(--r,0deg)) scale(calc(.96 + var(--p,0) * .05))}
.ph img{width:100%;height:100%;display:block;object-fit:contain;background:#fff}
.cap{position:absolute;left:34px;right:34px;bottom:84px}
.cap h2{font:600 30px/1.12 Fraunces,Georgia,serif;margin:0 0 8px}
.cap p{font-size:17px;line-height:1.42;margin:0;color:var(--soft)}
.cap .bar{width:44px;height:4px;background:var(--accent);margin-bottom:14px}
.credit{position:absolute;right:34px;font:500 11px/1 Inter,sans-serif;color:var(--soft);opacity:.8}
.info{position:absolute;left:34px;right:34px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center}
.row{display:flex;gap:14px;align-items:flex-start;margin-top:22px;font-size:19px;line-height:1.4}
.row b{display:block;font:800 12px/1 Inter,sans-serif;letter-spacing:2px;text-transform:uppercase;color:var(--accent);margin-bottom:6px}
.url{display:inline-block;background:var(--ink);color:#fff;font:800 19px/1 Inter,sans-serif;padding:15px 20px;border-radius:40px;margin-top:24px}
.handle{font:700 24px/1 Inter,sans-serif;color:var(--accent);margin-top:18px}
.band{position:absolute;left:0;right:0;top:0;overflow:hidden}
.band img{width:100%;height:100%;object-fit:cover;display:block;transform:scale(calc(1.02 + var(--p,0) * .06))}
.band::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(28,27,25,.35) 0,rgba(28,27,25,0) 25%,rgba(243,238,228,0) 55%,var(--bg) 100%)}
.bc{position:absolute;right:12px;top:14px;z-index:2;font:500 10.5px/1.25 Inter,sans-serif;color:rgba(255,255,255,.9);text-shadow:0 1px 3px rgba(0,0,0,.8);max-width:75%;text-align:right}
.band.soft::after{background:linear-gradient(180deg,rgba(28,27,25,.3) 0,rgba(243,238,228,0) 22%,rgba(243,238,228,.55) 42%,rgba(243,238,228,.92) 58%,var(--bg) 72%)}
.info.low{justify-content:flex-end;padding-bottom:120px}
`;

/** A photo fitted whole into a box (never cropped), as a print with a white border. */
function photoBox(photo, { top, maxW, maxH, rot }) {
  const ratio = photo.width / photo.height;
  let w = maxW, h = Math.round(maxW / ratio);
  if (h > maxH) { h = maxH; w = Math.round(maxH * ratio); }
  return `<div class="ph" style="--top:${top}px;--w:${w + 18}px;--h:${h + 18}px;--r:${rot}deg"><img src="${dataUrl(photo.src)}" alt=""></div>`;
}

/** The texts of the Reel, from the business's page. */
export function businessScript(b) {
  const photos = b.photos.slice(0, 4);
  const services = (b.services || []).slice(0, photos.length - 1);
  const lines = [
    { title: 'Bienvenue', text: short(b.description.fr, 125) },
    ...services.map((s) => ({ title: s.title.fr, text: short(s.text.fr, 105) })),
  ];
  return { photos, lines: lines.slice(0, Math.max(1, photos.length - 1)) };
}

/** Thursday's Reel. */
export async function businessReel(b, out, seed = '') {
  const ig = instagramOf(b);
  const { street, town } = streetPhotos(b, seed);
  const { photos, lines } = businessScript(b);
  const hours = b.openingHours && b.openingHours.text ? b.openingHours.text.fr.slice(0, 2) : [];
  const SC = [
    { id: 'cover', d: 3.4 },
    ...photos.slice(1).map((_, i) => ({ id: `p${i}`, d: Math.max(3.6, 2 + (lines[i] || lines[0]).text.length * 0.028) })),
    { id: 'info', d: 4 },
    { id: 'end', d: 3.8 },
  ];
  if (photos.length === 1) SC.splice(1, 0, { id: 'p0', d: 4 });
  const total = timeline(SC);
  const credit = `Photo : ${esc(photos[0].credit || b.name)}`;
  const shots = photos.length > 1 ? photos.slice(1) : photos;
  const body = `
  <div class="scene" id="cover"><div class="top"><span class="kick">Les commerces de Morges</span><h1>${esc(b.name)}</h1><div class="cat">${esc(categoryLabel(b))}</div></div>
    ${photoBox(photos[0], { top: 300, maxW: 452, maxH: 520, rot: -1.5 })}<div class="credit" style="bottom:62px">${credit}</div></div>
  ${shots.map((ph, i) => `<div class="scene" id="p${i}">${photoBox(ph, { top: 70, maxW: 452, maxH: 560, rot: i % 2 ? 1.5 : -1.5 })}
    <div class="cap"><div class="bar"></div><h2>${esc((lines[i] || lines[0]).title)}</h2><p>${esc((lines[i] || lines[0]).text)}</p></div>
    <div class="credit" style="bottom:62px">${credit}</div></div>`).join('')}
  <div class="scene" id="info">${band(street)}<div class="info${street ? ' low' : ''}"><span class="kick" style="align-self:flex-start">Où ${b.category === 'health' || b.category === 'services' ? 'le trouver' : 'les trouver'} ?</span>
    <h1 style="font-size:40px">${esc(b.name)}</h1>
    ${b.address ? `<div class="row"><div><b>Adresse</b>${esc(b.address.replace(', 1110 Morges', ''))}<br>Morges</div></div>` : ''}
    ${hours.length ? `<div class="row"><div><b>Horaires</b>${hours.map(esc).join('<br>')}</div></div>` : ''}
    ${ig ? `<div class="handle">${esc(ig.handle)}</div>` : ''}</div></div>
  <div class="scene" id="end">${band(town, 400)}<div class="info${town ? ' low' : ''}" style="align-items:center;text-align:center"><span class="kick">Sa fiche sur Morges.info</span>
    <h1 style="font-size:40px">Allez découvrir<br><i style="color:var(--accent);font-weight:500">${esc(b.name)}</i></h1>
    <div class="url">morges.info/commerces/${esc(b.id)}</div>${ig ? `<div class="handle">${esc(ig.handle)}</div>` : ''}</div></div>
  <script>const SCENES=${JSON.stringify(SC)};${SCENE_JS}
  window.frame=(t)=>showScenes(t);window.frame(0);</script>`;
  // no music: Lionel picks a sound from Instagram's library when he publishes it
  await renderVideo(page('commerces', body, CSS), { duration: total, out, stills: SC.map((s) => s.start + s.d * 0.7) });
  return { scenes: SC, total, photos, lines, places: [street, town].filter(Boolean) };
}

/** Saturday's Story: a reminder of the week's business, with room for the mention and link stickers. */
export async function businessStory(b, out, seed = '') {
  const ig = instagramOf(b);
  const ph = b.photos[0];
  const { street } = streetPhotos(b, seed);
  const long = b.name.length > 15; // the name takes a second line
  const body = `${band(street, 420, ' soft')}<div class="top"${street ? ' style="top:170px"' : ''}><span class="kick">Les commerces de Morges</span><h1>Vous connaissez<br><i style="color:var(--accent);font-weight:500">${esc(b.name)}</i>&nbsp;?</h1></div>
    ${photoBox(ph, street ? (long ? { top: 400, maxW: 452, maxH: 300, rot: -1.5 } : { top: 350, maxW: 452, maxH: 350, rot: -1.5 }) : { top: 250, maxW: 452, maxH: 470, rot: -1.5 })}
    <div style="position:absolute;left:34px;right:34px;bottom:150px;font:500 17px/1.4 Inter,sans-serif;color:var(--soft)">${esc(short(b.description.fr, 110))}</div>
    <div class="credit" style="bottom:62px">Photo : ${esc(ph.credit || b.name)}${ig ? ` · ${esc(ig.handle)}` : ''}</div>`;
  await renderStill(page('commerces', body, CSS), out);
  return { places: street ? [street] : [] };
}

/** The direct message to send to the business owner. */
export function dm(b, publishDay) {
  return [
    `Bonjour ${b.name} 👋`,
    '',
    `${publishDay[0].toUpperCase()}${publishDay.slice(1)}, Morges.info consacre son Reel « Les commerces de Morges » à ${b.name} : vos photos, votre activité et votre fiche sur Morges.info.`,
    '',
    'Nous vous envoyons une invitation à collaborer sur ce Reel : si vous l’acceptez, il apparaîtra aussi sur votre profil, et vos abonnés le verront.',
    '',
    'N’hésitez pas à le partager en story 🙂',
    '',
    `Votre fiche : ${ficheUrl(b)}`,
    '',
    'Si vous préférez d’autres photos ou souhaitez corriger quelque chose, dites-le-nous simplement avant la publication.',
    '',
    'Belle journée,',
    'L’équipe Morges.info',
  ].join('\n');
}
