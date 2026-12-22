/**
 * Real photographs of Morges for the Instagram posts (Reels and Stories), so that they show the town
 * instead of plain coloured cards. Two sources, and nothing else:
 *   - photos the site already publishes, with their rights (the hero, the "today" photos sent to Morges.info);
 *   - photos of Wikimedia Commons under a licence that allows reuse with changes (public domain, CC0,
 *     CC BY, CC BY-SA), each checked on its Commons page: author, licence and page are recorded below and
 *     written under the photo and in the caption. No generated image, no photo of unknown rights.
 * The files are in assets/insta/ (resized copies, at most 1600 px; the originals stay on Commons).
 * Changes made on Instagram: the photo is cropped to fill the frame and slowly zoomed ("recadrée").
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { LIBRARY } from './photo-library.mjs';
import { ROOT } from './common.mjs';

/** Credit line: "Photo : D. Jaquet, CC BY-SA 4.0, recadrée" (the licence's link goes in the caption). */
export function photoCredit(p) {
  const free = p.licence === 'domaine public' || p.licence === 'CC0';
  return `Photo : ${p.author}${p.licence === 'accord' ? '' : `, ${p.licence}`}${free || p.licence === 'accord' ? '' : ', recadrée'}`;
}
/** Caption lines for the photos used: who took them and under which licence, then each licence's address once. */
export function photoCaptionLines(photos) {
  const list = [...new Map(photos.map((p) => [p.id, p])).values()];
  if (!list.length) return [];
  const who = [...new Set(list.map((p) => (p.licence === 'accord' ? p.author : `${p.author} (${p.licence})`)))];
  const commons = list.some((p) => p.source.startsWith('https://commons.wikimedia.org'));
  const cropped = list.some((p) => !['domaine public', 'CC0', 'accord'].includes(p.licence));
  const urls = [...new Set(list.map((p) => p.licenceUrl).filter(Boolean))];
  return [`📷 Photo${list.length > 1 ? 's' : ''} : ${who.join(', ')}${commons ? ', via Wikimedia Commons' : ''}${cropped ? ` ; recadrée${list.length > 1 ? 's' : ''}` : ''}.`, ...urls.map((u) => `Licence : ${u}`)];
}

/** The photo as a data URL, for the pages rendered by Chromium. */
export const photoDataUrl = (p) => `data:image/jpeg;base64,${readFileSync(path.join(ROOT, p.file)).toString('base64')}`;

export const PHOTOS = LIBRARY.filter((p) => existsSync(path.join(ROOT, p.file)));
/** The photos that suit the day's month (no tulips in December). */
const inSeason = (seed) => {
  const m = Number(String(seed).match(/\d{4}-(\d{2})/)?.[1] || 0);
  return PHOTOS.filter((p) => !p.months || !m || p.months.includes(m));
};
/** Places named in free text (an event's venue) when it has no place id. */
const PLACE_WORDS = [[/centre-ville|vieille ville|grand-rue|place de l.h[ôo]tel-de-ville/i, 'grand-rue'], [/château/i, 'chateau'], [/quai|bord du lac/i, 'quai-lochmann'], [/\bport\b/i, 'port'], [/gare/i, 'gare'], [/temple/i, 'temple']];
const placeOf = (it) => it.placeId || (PLACE_WORDS.find(([re]) => re.test(it.place || '')) || [])[1] || null;

const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
/** Days since 1970 of the date in the seed, so that the next day takes the next photo. */
const dayOf = (seed) => { const m = String(seed).match(/\d{4}-\d{2}-\d{2}/); return m ? Math.floor(Date.parse(`${m[0]}T12:00:00Z`) / 86400000) : 0; };

/**
 * A photo for each item (an event, a place): one of its place if there is one, else a photo of the town,
 * never twice in the same post while others are left. `seed` (the day) changes the choice from week to week.
 */
export function pickPhotos(items, seed = '') {
  const all = inSeason(seed);
  const used = new Set();
  const choose = (list, key) => {
    const fresh = list.filter((p) => !used.has(p.id));
    const pool = fresh.length ? fresh : list;
    if (!pool.length) return null;
    const p = pool[(hash(key) + dayOf(seed)) % pool.length];
    used.add(p.id);
    return p;
  };
  return items.map((it) => {
    const place = placeOf(it);
    const own = place ? all.filter((p) => p.places.includes(place)) : [];
    return choose(own.length ? own : all.filter((p) => p.general), it.id || place || '');
  });
}

/** A general photo of the town (covers, end cards). */
export const townPhoto = (seed, avoid = []) => {
  const pool = inSeason(seed).filter((p) => p.general && !avoid.includes(p.id));
  return pool.length ? pool[(hash(String(seed).replace(/\d{4}-\d{2}-\d{2}/, '')) + dayOf(seed)) % pool.length] : null;
};
