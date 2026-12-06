import { describe, it, expect, beforeEach } from 'vitest';
import { setLang, LANGUAGES } from '../../src/i18n/index.js';
import { marketStalls, stallProducts, stallRecord, STALL_COLOURS } from '../../src/data/market.js';
import { editorialSelection, BUSINESS_CATEGORIES, validateBusiness } from '../../src/data/businesses.js';
import { renderMain } from '../../src/site/pages.js';
import { chaletInside } from '../../src/site/market.js';

describe('Market', () => {
  beforeEach(() => setLang('fr', { persist: false }));

  it('every business of the site has its chalet, and every category its colour', () => {
    const ids = (list) => list.map((b) => b.id);
    expect(ids(marketStalls('2026-12-05')).sort()).toEqual(ids(editorialSelection()).sort());
    for (const c of BUSINESS_CATEGORIES) expect(STALL_COLOURS[c], c).toMatch(/^#/);
  });

  it('a later rotation shows a window of chalets that moves on every 7 days', () => {
    const list = Array.from({ length: 30 }, (_, i) => ({ id: `b${i}` }));
    const week1 = marketStalls('2027-03-01', list, { size: 12, days: 7 });
    const sameWeek = marketStalls('2027-03-03', list, { size: 12, days: 7 });
    const later = marketStalls('2027-03-15', list, { size: 12, days: 7 });
    expect(week1).toHaveLength(12);
    const set = (l) => l.map((b) => b.id).sort();
    expect(set(sameWeek)).toEqual(set(week1));
    expect(set(later)).not.toEqual(set(week1));
  });

  it('the chalets change places every day, the same order all day long', () => {
    const order = (day) => marketStalls(day).map((b) => b.id).join();
    expect(order('2026-12-06')).toEqual(order('2026-12-06'));
    expect(order('2026-12-07')).not.toEqual(order('2026-12-06'));
    expect(order('2026-12-08')).not.toEqual(order('2026-12-07'));
  });

  it('the market page, the home drawing and the profiles link to each other, in every language', () => {
    for (const lang of LANGUAGES) {
      setLang(lang, { persist: false });
      const page = renderMain('market', { today: '2026-12-05' });
      expect(page).toContain('id="street"');
      expect(page).toContain('id="chalet"');
      expect(page).toContain('id="market-today"');
      // under the street, every business standing in it today, with its full profile
      expect(page.match(/<article class="biz-profile/g)).toHaveLength(editorialSelection().length);
      expect(renderMain('home', { today: '2026-12-05' })).toContain('id="home-market"');
      const b = editorialSelection()[0];
      expect(renderMain(`business:${b.id}`, { today: '2026-12-05' })).toContain(`#chalet-${b.id}`);
      expect(chaletInside(b)).toContain(`/commerces/${b.id}/`);
    }
  });

  it('each chalet is drawn from the business’s own look, its sign in the visitor’s language', () => {
    const localize = (text) => text.de || text.fr;
    for (const b of editorialSelection()) {
      const r = stallRecord(b, { type: b.category, localize });
      expect(r.id).toBe(b.id);
      expect(r.colors).toHaveLength(3);
      expect(r.display, b.id).toBeTruthy();
      expect(r.sign).toBe(r.sign.toUpperCase());
    }
    const golaz = editorialSelection().find((b) => b.market && b.market.sign);
    expect(stallRecord(golaz, { type: 'x', localize }).sign).toBe(golaz.market.sign.de.toUpperCase());
  });

  it('products and prices show only when a business sent them', () => {
    const b = editorialSelection()[0];
    expect(stallProducts(b)).toEqual([]);
    const withGoods = { ...b, market: { products: [{ name: { fr: 'Tisane', en: 'Herbal tea', de: 'Kräutertee', it: 'Tisana' }, price: 'CHF 9.50' }] } };
    expect(validateBusiness(withGoods)).toEqual([]);
    expect(chaletInside(withGoods)).toContain('CHF 9.50');
    expect(validateBusiness({ ...b, market: { products: [{ name: { fr: 'x' }, price: '9.50' }] } }).length).toBeGreaterThan(0);
  });
});
