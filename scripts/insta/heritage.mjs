/**
 * "Morges, hier et aujourd'hui": the old photographs of the site's photo map. Only public-domain photos
 * are used on Instagram (the others are published on the site under licences that forbid changes, or with
 * their authors' agreement for the site only). The Sunday Reel is the silent film of scripts/reel-film.mjs,
 * which picks the same photo as heritageOfWeek().
 */
import { publishedViewpoints, shownPhotos } from '../../src/data/viewpoints.js';
import { dataUrl, esc, page, renderStill, weekNumber } from './common.mjs';

export const FREE = publishedViewpoints()
  .map((vp) => ({ vp, photo: shownPhotos(vp).then, now: shownPhotos(vp).now }))
  .filter(({ photo }) => photo && photo.rights.status === 'public-domain');

/** The photo of the week (same rule as scripts/reel-film.mjs). */
export function heritageOfWeek(iso) {
  const w = weekNumber(iso);
  return FREE[((w % FREE.length) + FREE.length) % FREE.length];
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
    <div class="ph" style="top:${300}px;width:${w + 20}px;height:${h + 20}px"><img src="${dataUrl(photo.image.src)}" alt=""></div>
    <div class="credit" style="top:${300 + h + 34}px">Photo : ${esc(photo.rights.credit)}, domaine public</div>
    <div class="q">Et aujourd’hui, ça ressemble à quoi ?<span>Comparez sur la carte des photos anciennes</span></div>`;
  await renderStill(page('hier', body, CSS), out);
}
