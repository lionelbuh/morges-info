import { describe, it, expect, beforeEach } from 'vitest';
import { setLang } from '../../src/i18n/index.js';
import { BUSINESSES } from '../../src/data/businesses.js';
import { interiorStyle, hangPhotos, INTERIOR_STYLES } from '../../src/site/shop-interiors.js';
import { streetShops } from '../../src/site/grandrue.js';
import { chaletInside } from '../../src/site/market.js';
import { inDailyOrder, marketStalls } from '../../src/data/market.js';
import { editorialSelection } from '../../src/data/businesses.js';

const byId = (id) => BUSINESSES.find((b) => b.id === id);

describe('shop interiors', () => {
  beforeEach(() => setLang('fr', { persist: false }));

  it('reads the activity from the business record', () => {
    expect(interiorStyle(byId('lykke'))).toBe('cafe');
    expect(interiorStyle(byId('bijouterie-golaz'))).toBe('jewellery');
    expect(interiorStyle(byId('lauthentique'))).toBe('grocery');
    expect(interiorStyle(byId('nomade-brew'))).toBe('coldbrew');
    expect(interiorStyle(byId('dolce-italia'))).toBe('icecream');
    expect(interiorStyle(byId('chez-loubna'))).toBe('moroccan');
    expect(interiorStyle(byId('le-petit-manoir'))).toBe('restaurant');
    expect(interiorStyle(byId('boutique-for-ever'))).toBe('bridal');
    expect(interiorStyle(byId('recyclage-market'))).toBe('brocante');
    expect(interiorStyle(byId('magasin-du-monde'))).toBe('fairtrade');
    expect(interiorStyle(byId('jouets-au-petit-bois'))).toBe('toys');
    expect(interiorStyle(byId('vitalyfit'))).toBe('fitness');
    expect(interiorStyle(byId('matignon-morges'))).toBe('clinic');
    expect(interiorStyle(byId('luckycats'))).toBe('cats');
    expect(interiorStyle(byId('flair-and-co'))).toBe('dogs');
    // a wellness practice selling a few jewels stays a practice: words count only within the category
    expect(interiorStyle(byId('aux-petits-soi'))).toBe('holistic');
    for (const b of BUSINESSES) expect(INTERIOR_STYLES).toContain(interiorStyle(b));
  });

  it('furnishes every shop of the Grand-Rue after its activity', () => {
    for (const shop of streetShops()) {
      const b = byId(shop.id);
      const html = chaletInside(b, { shop: true });
      if (b.photos?.length) expect(html).toContain(`data-style="${interiorStyle(b)}"`);
    }
    expect(chaletInside(byId('lykke'))).not.toContain('is-furnished'); // the market's chalets stay as they are
  });

  it('hangs every photo once, the finest inside view large on the back wall, with the viewer indices', () => {
    for (const { id } of streetShops()) {
      const b = byId(id);
      if (!b.photos?.length) continue;
      const photos = b.photos.slice(0, 6);
      const plan = hangPhotos(photos);
      const all = [...plan.main, ...plan.L, ...plan.R, ...plan.easel];
      expect(new Set(all).size).toBe(all.length);
      expect(all.length).toBe(Math.min(photos.length, 5));
      if (photos.some((p) => !/façade|facade|logo|devanture|enseigne|vaches?\b/i.test(String(p.alt?.fr)))) expect(String(photos[plan.main[0]].alt?.fr)).not.toMatch(/façade|logo/i);
      const html = chaletInside(b, { shop: true });
      for (const i of all) expect(html).toContain(`data-photo="${i}"`);
    }
  });

  it('writes only the café’s own service titles on its chalkboard', () => {
    const b = byId('lykke');
    const html = chaletInside(b, { shop: true });
    for (const sv of b.services.slice(0, 4)) expect(html).toContain(sv.title.fr.replace(/'/g, '&#39;').slice(0, 10));
  });

  it('moves the Grand-Rue shops to other houses every day, all of them, not in the market order', () => {
    const list = editorialSelection(), ids = (l) => l.map((b) => b.id).join();
    const a = inDailyOrder(list, '2026-12-16', 1), b = inDailyOrder(list, '2026-12-17', 1);
    expect(ids(inDailyOrder(list, '2026-12-16', 1))).toBe(ids(a));
    expect(ids(a)).not.toBe(ids(b));
    expect([...a].map((x) => x.id).sort()).toEqual(list.map((x) => x.id).sort());
    expect(ids(a)).not.toBe(ids(marketStalls('2026-12-16', list, null)));
    expect(streetShops(a).map((s) => s.id)).toEqual(a.map((x) => x.id));
  });
});

describe('Grand-Rue: night falls after sunset', () => {
  it('is night on a December evening and day on a December afternoon', async () => {
    const { isNightAt } = await import('../../src/site/grandrue.js');
    expect(isNightAt(new Date(2026, 11, 22, 18, 0))).toBe(true);
    expect(isNightAt(new Date(2026, 11, 22, 14, 0))).toBe(false);
    expect(isNightAt(new Date(2026, 11, 22, 7, 0))).toBe(true);
  });
  it('is still day at 9 pm in June, night at 11 pm', async () => {
    const { isNightAt } = await import('../../src/site/grandrue.js');
    expect(isNightAt(new Date(2026, 5, 21, 21, 0))).toBe(false);
    expect(isNightAt(new Date(2026, 5, 21, 23, 0))).toBe(true);
  });
});
