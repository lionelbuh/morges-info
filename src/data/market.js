/**
 * The market of Morges.info (/marche/): an illustrated Rue du Marché where each business of the site has
 * its own wooden chalet. Nothing is duplicated: a chalet shows the business's own data (name, photos,
 * description, services, hours), and links to its profile (/commerces/<id>/), which links back.
 *
 * Per business, in src/data/businesses.js (all optional; a category default is used otherwise):
 *   market: {
 *     display: 'bakery' | 'sweets' | 'honey' | 'candles' | 'soap' | 'jewelry' | 'accessories' | 'drinks' | 'food'
 *              | 'ceramics' | 'art' | 'textiles' | 'leather' | 'plants' | 'services',   // the goods drawn in the window
 *     roof: 'gable' | 'awning',
 *     colors: ['#stripe', '#stripe2', '#counter'],
 *     sign: { fr, en, de, it },          // the word painted on the counter
 *     products: [{ name: { fr, en?, de?, it? }, price?: 'CHF 12.–', photo?: { src, width, height, alt } }],
 *   }
 * The goods in the window are drawings; the businesses' own photos are in the chalet's panel and profile.
 * Products and prices are shown only when the business has sent them (none are made up).
 *
 * Future (not active yet): once there are about 30 businesses, the chalets shown in the street can take
 * turns every 7 days. MARKET_ROTATION then says how many chalets stand at once; `marketStalls` already
 * takes the date, so the market page and the home page will follow without other changes.
 */
import { editorialSelection } from './businesses.js';

/** null = every business has its chalet. Later: { size: 12, days: 7 }. */
export const MARKET_ROTATION = null;

/** Colour of the awning and of the sign, by business category. */
export const STALL_COLOURS = {
  health: '#7f9474',
  food: '#b3121a',
  grocery: '#c08a1e',
  shops: '#2f5d6e',
  services: '#5a4a6b',
  animals: '#c0632b',
};

const dayNumber = (iso) => Math.floor(Date.parse(`${iso}T00:00:00Z`) / 86400000);

/** The same order all day long, a different one the next day (a small seeded shuffle). */
function dailyOrder(list, day) {
  let seed = (day * 2654435761) >>> 0;
  const rand = () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Any list in its order of the day (YYYY-MM-DD): the same all day for everyone, another the next day.
 *  `salt` gives another street its own order (the Grand-Rue does not copy the market's). */
export const inDailyOrder = (list, today, salt = 0) => dailyOrder(list, dayNumber(today) + salt * 7919);

/**
 * The chalets standing in the street on a given day (YYYY-MM-DD), in their order along the street.
 * The order changes every day (the same for everyone that day), so no business always stands first.
 * With a rotation, a window of `size` chalets moves on every `days` days.
 */
export function marketStalls(today, list = editorialSelection(), rotation = MARKET_ROTATION) {
  const day = dayNumber(today);
  if (!rotation || list.length <= rotation.size) return dailyOrder(list, day);
  const turn = Math.floor(day / rotation.days);
  const start = ((turn * rotation.size) % list.length + list.length) % list.length;
  return dailyOrder(Array.from({ length: rotation.size }, (_, i) => list[(start + i) % list.length]), day);
}

/** The products of a business's chalet (an empty list when none were sent). */
export const stallProducts = (b) => (b.market && Array.isArray(b.market.products) ? b.market.products : []);

/** What a chalet looks like when a business has no `market` settings yet. */
const DEFAULT_LOOKS = {
  health: { display: 'soap', roof: 'gable', colors: ['#7f9474', '#f2efe4', '#4f6b45'] },
  food: { display: 'bakery', roof: 'awning', colors: ['#b3121a', '#fbf3e2', '#7c2d2a'] },
  grocery: { display: 'honey', roof: 'awning', colors: ['#c08a1e', '#f6ecd8', '#5e4430'] },
  shops: { display: 'ceramics', roof: 'gable', colors: ['#2f5d6e', '#efe3c8', '#1f3f4a'] },
  services: { display: 'services', roof: 'awning', colors: ['#5a4a6b', '#efe3c8', '#3a2f48'] },
  animals: { display: 'accessories', roof: 'awning', colors: ['#c0632b', '#f6e8d0', '#7a3e1c'] },
};

/**
 * The record the street draws a chalet from (src/market/stall.js): the business's name and look,
 * in the visitor's language. `type` is the category's label, `localize` picks a { fr, en, de, it } text.
 */
export function stallRecord(b, { type, localize }) {
  const look = { ...(DEFAULT_LOOKS[b.category] || DEFAULT_LOOKS.shops), ...(b.market || {}) };
  return {
    id: b.id,
    name: b.name,
    type,
    display: look.display,
    roof: look.roof,
    colors: look.colors,
    valance: 'scallop',
    sign: look.sign ? localize(look.sign).toUpperCase() : type.toUpperCase(),
    flagColor: STALL_COLOURS[b.category] || '#2f5d6e',
    // its own photos, one after the other in the chalet's window (no names or prices on them)
    showcase: (b.photos || []).slice(0, 4).map((photo) => ({ thumb: photo.src })),
  };
}
