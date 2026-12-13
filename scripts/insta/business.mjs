/**
 * "Les commerces de Morges": one listed business a week, in turn, so that each one gets the same
 * visibility. Only the business's own photos (published on its Morges.info page with its agreement) and
 * the texts of its page are used: no generated images, nothing invented.
 */
import { BUSINESSES } from '../../src/data/businesses.js';
import { setLang, t } from '../../src/i18n/index.js';
import { dataUrl, esc, page, renderStill, renderVideo, short, timeline, SCENE_JS } from './common.mjs';
import { seriesMusic } from './music.mjs';

setLang('fr', { persist: false });

/** Businesses in the order they joined Morges.info (first come, first shown). */
export const ROTATION = BUSINESSES.filter((b) => !b.isDemo && (b.photos || []).length);
/** The first Thursday of the series: the rotation starts there and moves on by one each week. */
export const FIRST_THURSDAY = '2026-12-17';

export function businessOfWeek(iso) {
  const weeks = Math.floor((Date.parse(`${iso}T12:00:00Z`) - Date.parse(`${FIRST_THURSDAY}T12:00:00Z`)) / (7 * 86400000));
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
export async function businessReel(b, out) {
  const ig = instagramOf(b);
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
  <div class="scene" id="info"><div class="info"><span class="kick" style="align-self:flex-start">Où ${b.category === 'health' || b.category === 'services' ? 'le trouver' : 'les trouver'} ?</span>
    <h1 style="font-size:40px">${esc(b.name)}</h1>
    ${b.address ? `<div class="row"><div><b>Adresse</b>${esc(b.address.replace(', 1110 Morges', ''))}<br>Morges</div></div>` : ''}
    ${hours.length ? `<div class="row"><div><b>Horaires</b>${hours.map(esc).join('<br>')}</div></div>` : ''}
    ${ig ? `<div class="handle">${esc(ig.handle)}</div>` : ''}</div></div>
  <div class="scene" id="end"><div class="info" style="align-items:center;text-align:center"><span class="kick">Sa fiche sur Morges.info</span>
    <h1 style="font-size:40px">Allez découvrir<br><i style="color:var(--accent);font-weight:500">${esc(b.name)}</i></h1>
    <div class="url">morges.info/commerces/${esc(b.id)}</div>${ig ? `<div class="handle">${esc(ig.handle)}</div>` : ''}</div></div>
  <script>const SCENES=${JSON.stringify(SC)};${SCENE_JS}
  window.frame=(t)=>showScenes(t);window.frame(0);</script>`;
  const wav = out.replace(/\.mp4$/, '.wav');
  seriesMusic('warm', total, wav);
  await renderVideo(page('commerces', body, CSS), { duration: total, out, music: wav, stills: SC.map((s) => s.start + s.d * 0.7) });
  return { scenes: SC, total, photos, lines };
}

/** Saturday's Story: a reminder of the week's business, with room for the mention and link stickers. */
export async function businessStory(b, out) {
  const ig = instagramOf(b);
  const ph = b.photos[0];
  const body = `<div class="top"><span class="kick">Les commerces de Morges</span><h1>Vous connaissez<br><i style="color:var(--accent);font-weight:500">${esc(b.name)}</i>&nbsp;?</h1></div>
    ${photoBox(ph, { top: 250, maxW: 452, maxH: 470, rot: -1.5 })}
    <div style="position:absolute;left:34px;right:34px;bottom:150px;font:500 17px/1.4 Inter,sans-serif;color:var(--soft)">${esc(short(b.description.fr, 110))}</div>
    <div class="credit" style="bottom:62px">Photo : ${esc(ph.credit || b.name)}${ig ? ` · ${esc(ig.handle)}` : ''}</div>`;
  await renderStill(page('commerces', body, CSS), out);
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
