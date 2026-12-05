/**
 * The market of Morges.info (/marche/): an illustrated Rue du Marché where each business of the site has
 * its own wooden chalet. Nothing is duplicated: a chalet shows the business's own data (name, photos,
 * description, services, hours), and links to its profile (/commerces/<id>/), which links back.
 *
 * Optional, per business, in src/data/businesses.js:
 *   market: {
 *     products: [{ name: { fr, en?, de?, it? }, price?: 'CHF 12.–', photo?: { src, width, height, alt } }],
 *   }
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

/**
 * The chalets standing in the street on a given day (YYYY-MM-DD), in their order along the street.
 * With a rotation, a window of `size` chalets moves on every `days` days.
 */
export function marketStalls(today, list = editorialSelection(), rotation = MARKET_ROTATION) {
  if (!rotation || list.length <= rotation.size) return list;
  const turn = Math.floor(dayNumber(today) / rotation.days);
  const start = ((turn * rotation.size) % list.length + list.length) % list.length;
  return Array.from({ length: rotation.size }, (_, i) => list[(start + i) % list.length]);
}

/** The products of a business's chalet (an empty list when none were sent). */
export const stallProducts = (b) => (b.market && Array.isArray(b.market.products) ? b.market.products : []);
