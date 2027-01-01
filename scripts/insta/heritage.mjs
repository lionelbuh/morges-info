/**
 * "Morges, hier et aujourd'hui": the old photographs of the site's photo map. On Instagram, only the photos
 * whose rights allow it are used (socialPhotos):
 *   - public domain;
 *   - a free licence that allows changes and any use (CC BY, CC BY-SA), always credited with the licence;
 *   - CC BY-NC-ND (notreHistoire.ch): accepted for Morges.info's non-commercial account (Lionel's decision,
 *     21 December 2026), on the licence's own terms: credited with the licence, and shown untouched
 *     (no tint, no zoom: untouched(photo));
 *   - any other photo once its holder has said yes in writing: rights.social = { date: 'YYYY-MM-DD', how: '…' }
 *     in src/data/viewpoints.js.
 * The Sunday Reel is the silent film of scripts/reel-film.mjs, which picks the same photo as heritageOfWeek().
 */
import { publishedViewpoints, shownPhotos } from '../../src/data/viewpoints.js';
import { dataUrl, esc, page, renderStill, weekNumber } from './common.mjs';

const FREE_LICENCE = /^CC BY(-SA)? \d/;
const ANY_CC = /^CC BY(-SA|-NC|-NC-SA|-ND|-NC-ND)? \d/;
/** "No derivatives" licence (CC BY-NC-ND): the photo is shown as it is, never tinted or zoomed. */
export const untouched = (photo) => /-ND\b/.test(photo.rights.licence || '') && !(photo.rights.social && photo.rights.social.date);
/** May this photo be used on Instagram? */
export const socialOk = (photo) => !!photo && (photo.rights.status === 'public-domain' || ANY_CC.test(photo.rights.licence || '') || !!(photo.rights.social && photo.rights.social.date));
/** "Michel Bezençon, domaine public" · "Peter Forster, CC BY-SA 2.0" · "Collection Philippe Chappuis, avec son accord" */
export function creditOf(photo, { tinted = false } = {}) {
  const r = photo.rights;
  if (r.status === 'public-domain') return `${r.credit}, domaine public`;
  if (r.social && r.social.date) return `${r.credit}, avec son aimable autorisation`;
  if (FREE_LICENCE.test(r.licence || '')) return `${r.credit}, ${r.licence}${tinted ? ' (teintée sépia)' : ''}`;
  return `${r.credit} (notreHistoire.ch), ${r.licence}`;
}
/** The licence's address, to write under a licensed photo (null otherwise). */
export const licenceUrlOf = (photo) => (photo.rights.status !== 'public-domain' && !(photo.rights.social && photo.rights.social.date) && ANY_CC.test(photo.rights.licence || '') ? photo.rights.licenceUrl : null);

export const FREE = publishedViewpoints()
  .map((vp) => ({ vp, photo: shownPhotos(vp).then, now: shownPhotos(vp).now }))
  .filter(({ photo }) => socialOk(photo));

/** The photos already shown on Instagram before 27 December 2026, the longest ago first: they come last,
 *  after every photo not shown yet (a photo that joins the series is shown before them). */
const SHOWN = ['vue-port-jetee', 'vue-maison-blanchenay', 'vue-gare', 'vue-garage-sama'];
const ROTATION_START = '2026-12-27'; // a Sunday
/** Announced for 27 December 2026: it opens the rotation. */
const FIRST = ['vue-casino'];
const rank = (id) => (FIRST.includes(id) ? -2 : SHOWN.indexOf(id));
const ROTATION = [...FREE].sort((a, b) => rank(a.vp.id) - rank(b.vp.id));

/** The photo of the week (Sunday's Reel, Monday's Story): one after the other, each once before any comes back. */
/** Sundays whose Reel was not published: the rotation waits, and that photo comes the week after. */
export const NOT_PUBLISHED = ['2026-12-27'];

export function heritageOfWeek(iso) {
  const w = weekNumber(iso) - weekNumber(ROTATION_START) - NOT_PUBLISHED.filter((d) => d < iso.slice(0, 10)).length;
  return ROTATION[((w % ROTATION.length) + ROTATION.length) % ROTATION.length];
}

export const whenOf = (photo) => {
  const year = photo.date.value.slice(0, 4);
  return photo.date.precision === 'circa' ? `vers ${year}` : photo.date.precision === 'decade' ? `dans les années ${year}` : `en ${year}`;
};
export const mapUrl = (vp) => `https://morges.info/photos/${vp.id}/`;

const CSS = `
.top{position:absolute;left:34px;right:34px;top:64px}
h1{font:600 42px/1.06 Fraunces,Georgia,serif;margin:14px 0 0}
h1 i{color:var(--accent);font-weight:500}
.ph{position:absolute;left:50%;transform:translateX(-50%) rotate(-1.2deg);background:#efe3c8;padding:10px;box-shadow:0 16px 40px rgba(0,0,0,.5)}
.ph img{display:block;width:100%;height:100%;object-fit:contain;filter:sepia(.25)}
.ph img.raw{filter:none}
.credit{position:absolute;left:34px;right:34px;font:500 11.5px/1.3 Inter,sans-serif;color:var(--soft);text-align:center}
.q{position:absolute;left:34px;right:34px;bottom:150px;text-align:center;font:600 26px/1.2 Fraunces,Georgia,serif}
.q span{display:block;font:500 16px/1.4 Inter,sans-serif;color:var(--soft);margin-top:8px}
`;

/** Monday's Story: last Sunday's photo, the question "and today?", room for the link sticker. */
export async function heritageStory({ vp, photo }, out) {
  const ratio = photo.image.width / photo.image.height;
  let w = 452, h = Math.round(w / ratio);
  if (h > 440) { h = 440; w = Math.round(h * ratio); }
  const body = `<div class="top"><span class="kick">Morges, hier et aujourd’hui</span><h1>${esc(vp.title.fr)}<br><i>${esc(whenOf(photo))}</i></h1></div>
    <div class="ph" style="top:${300}px;width:${w + 20}px;height:${h + 20}px"><img${untouched(photo) ? ' class="raw"' : ''} src="${dataUrl(photo.image.src)}" alt=""></div>
    <div class="credit" style="top:${300 + h + 34}px">Photo : ${esc(creditOf(photo, { tinted: !untouched(photo) }))}</div>
    <div class="q">Et aujourd’hui, ça ressemble à quoi ?<span>Comparez sur la carte des photos anciennes</span></div>`;
  await renderStill(page('hier', body, CSS), out);
}
