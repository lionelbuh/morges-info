import { describe, it, expect, beforeEach } from 'vitest';
import { setLang } from '../../src/i18n/index.js';
import { BUSINESSES } from '../../src/data/businesses.js';
import { interiorStyle, furnishedStyle, hangPhotos, PILOT_SHOPS } from '../../src/site/shop-interiors.js';
import { chaletInside } from '../../src/site/market.js';

const byId = (id) => BUSINESSES.find((b) => b.id === id);

describe('shop interiors', () => {
  beforeEach(() => setLang('fr', { persist: false }));

  it('reads the activity from the business record', () => {
    expect(interiorStyle(byId('lykke'))).toBe('cafe');
    expect(interiorStyle(byId('bijouterie-golaz'))).toBe('jewellery');
    expect(interiorStyle(byId('lauthentique'))).toBe('grocery');
    for (const b of BUSINESSES) expect(typeof interiorStyle(b)).toBe('string');
  });

  it('furnishes only the pilot shops, the others keep their room', () => {
    for (const b of BUSINESSES) {
      const html = chaletInside(b, { shop: true });
      expect(html.includes('is-furnished')).toBe(PILOT_SHOPS.has(b.id) && Boolean(furnishedStyle(b)));
    }
    expect(chaletInside(byId('lykke'))).not.toContain('is-furnished'); // the market's chalets stay as they are
  });

  it('hangs every photo once, the finest inside view large on the back wall, with the viewer indices', () => {
    for (const id of PILOT_SHOPS) {
      const b = byId(id);
      const photos = b.photos.slice(0, 6);
      const plan = hangPhotos(photos);
      const all = [...plan.main, ...plan.L, ...plan.R, ...plan.easel];
      expect(new Set(all).size).toBe(all.length);
      expect(all.length).toBe(Math.min(photos.length, 5));
      expect(String(photos[plan.main[0]].alt.fr)).not.toMatch(/façade|logo/i);
      const html = chaletInside(b, { shop: true });
      for (const i of all) expect(html).toContain(`data-photo="${i}"`);
    }
  });

  it('writes only the café’s own service titles on its chalkboard', () => {
    const b = byId('lykke');
    const html = chaletInside(b, { shop: true });
    for (const sv of b.services.slice(0, 4)) expect(html).toContain(sv.title.fr.replace(/'/g, '&#39;').slice(0, 10));
  });
});
