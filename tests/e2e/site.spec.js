import { test, expect } from '@playwright/test';
import { mockMapServices } from './fixtures/routes.js';
import { PAGES } from '../../src/site/config.js';
import fr from '../../src/i18n/locales/fr.js';
import de from '../../src/i18n/locales/de.js';
import en from '../../src/i18n/locales/en.js';
import it from '../../src/i18n/locales/it.js';
import { HERO_PHOTOS } from '../../src/data/photos.js';

let errors;
let externalRequests;

test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
  });
  externalRequests = await mockMapServices(page);
});

test.afterEach(async () => {
  expect(externalRequests.filter((u) => u.startsWith('http'))).toEqual([]);
  expect(errors).toEqual([]);
});

const CONTENT_PAGES = PAGES.filter((p) => p.id !== 'map');

/** Main navigation link; opens the mobile menu first when the layout uses it. */
async function navLink(page, name) {
  const toggle = page.locator('.nav-toggle');
  if ((await toggle.isVisible()) && (await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click();
  return page.locator('.site-nav-list').getByRole('link', { name, exact: true });
}

for (const p of CONTENT_PAGES) {
  test(`${p.path} renders in French with its title, h1, navigation and footer`, async ({ page }) => {
    await page.goto(p.path);
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(page).toHaveTitle(fr.pages[p.id].title);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', fr.pages[p.id].description);
    await expect(page.locator('main h1')).toHaveCount(1);
    await expect(page.locator('.site-footer')).toBeVisible();
    if (PAGES.find((x) => x.id === p.id).nav) {
      await expect(page.locator(`.site-nav-list a[aria-current="page"]`)).toHaveAttribute('href', p.path);
    }
  });
}

test('discreet "About us" page: reached from the footer only, in four languages', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.site-nav-list a[href="/qui-sommes-nous/"]')).toHaveCount(0); // not in the main menu
  await page.locator('.site-footer a[href="/qui-sommes-nous/"]').click();
  await expect(page).toHaveURL(/\/qui-sommes-nous\/$/);
  await expect(page.locator('main h1')).toHaveText('Qui sommes-nous');
  await expect(page.locator('.us-closing')).toHaveText('De la Californie et sa côte Pacifique aux rives du Léman.');
  for (const [lang, h1] of [['en', 'About us'], ['de', 'Über uns'], ['it', 'Chi siamo']]) {
    await page.locator(`.lang-btn[data-lang="${lang}"]`).click();
    await expect(page.locator('main h1')).toHaveText(h1);
    await expect(page.locator('.us-contact a')).toHaveAttribute('href', 'mailto:hello@morges.info');
  }
  await page.locator('.us-charter a').click();
  await expect(page).toHaveURL(/\/a-propos\/\?lang=it$/);
});

test('contribute: reachable from the menu, the home page and the footer; writes to hello@morges.info', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.site-footer .footer-contact a')).toHaveAttribute('href', 'mailto:hello@morges.info');
  await page.locator('.contribute-band a').click();
  await expect(page).toHaveURL(/\/contribuer\/$/);
  await expect(page.locator('main h1')).toHaveText(fr.contribute.title);
  const mail = page.locator('.btn-mail');
  await expect(mail).toHaveText('Écrire à hello@morges.info');
  const href = await mail.getAttribute('href');
  expect(href.startsWith('mailto:hello@morges.info?subject=')).toBe(true);
  const url = new URL(href);
  expect(url.searchParams.get('subject')).toBe(fr.contribute.mailSubject);
  expect(url.searchParams.get('body')).toContain('Auteur');
  // in German, the prefilled email is German too
  await page.locator('.lang-btn[data-lang="de"]').click();
  await expect(mail).toHaveText(de.contribute.button.replace('{email}', 'hello@morges.info'));
  expect(new URL(await mail.getAttribute('href')).searchParams.get('subject')).toBe(de.contribute.mailSubject);
  // the privacy page explains what happens to messages and photos
  await page.locator('a[href^="/mentions-legales/"]').first().click();
  await expect(page.locator('main h1')).toHaveText(de.legal.title);
  await expect(page.locator('main a[href="mailto:hello@morges.info"]')).toHaveCount(1);
});

test('the address is not written in plain text in the page source (spam harvesters)', async ({ request }) => {
  for (const path of ['/', '/contribuer/', '/mentions-legales/', '/qui-sommes-nous/']) {
    const html = await (await request.get(path)).text();
    expect(html, path).not.toContain('hello@morges.info');
    expect(html, path).toContain('&#104;&#101;&#108;&#108;&#111;&#64;'); // "hello@" as entities
  }
});

test('shared links show a preview image: the castle, or the page’s own photo', async ({ page, request }) => {
  for (const [path, expected] of [
    ['/histoire/', /^https:\/\/morges\.info\/images\/hero\/chateau-.+-og-1200\.jpg$/],
    ['/', /^https:\/\/morges\.info\/images\/hero\/chateau-.+-og-1200\.jpg$/],
    ['/photos/vue-port-jetee/', /^https:\/\/morges\.info\/images\/share\/port-jetee-1898\.jpg$/],
    ['/commerces/', /^https:\/\/morges\.info\/images\/share\/amandine-reflexologie-.+\.jpg$/],
  ]) {
    await page.goto(path);
    const image = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(image, path).toMatch(expected);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
    const res = await request.get(new URL(image).pathname);
    expect(res.status(), path).toBe(200);
    expect(res.headers()['content-type']).toContain('image/jpeg');
  }
});

test('404 page: translated, not indexed, links back to the site', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.locator('main h1')).toHaveText(fr.notfound.title);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator('.site-footer a[href^="/404"]')).toHaveCount(0);
  await page.locator('.lang-btn[data-lang="de"]').click();
  await expect(page.locator('main h1')).toHaveText(de.notfound.title);
  await page.locator('.not-found .btn').first().click();
  await expect(page).toHaveURL(/\/\?lang=de$/);
});

test('legal page: audience statistics are explained and can be turned off on this device', async ({ page }) => {
  await page.goto('/mentions-legales/');
  await expect(page.locator('#mesure-audience h2')).toHaveText(fr.legal.analyticsTitle);
  await expect(page.locator('#mesure-audience')).toContainText('Cloudflare Web Analytics');
  const button = page.locator('[data-analytics-toggle]');
  await expect(page.locator('.analytics-status')).toHaveText(fr.legal.analyticsStatusOn);
  await button.click();
  await expect(page.locator('.analytics-status')).toHaveText(fr.legal.analyticsStatusOff);
  await expect(button).toHaveText(fr.legal.analyticsTurnOn);
  await page.reload();
  await expect(page.locator('.analytics-status')).toHaveText(fr.legal.analyticsStatusOff);
  await button.click();
  await expect(page.locator('.analytics-status')).toHaveText(fr.legal.analyticsStatusOn);
  // the beacon never loads outside the live domain (afterEach also checks that no external request was made)
  await expect(page.locator('script[src*="cloudflareinsights"]')).toHaveCount(0);
});

test('each place has its own indexable page, linked from the places index and the map', async ({ page }) => {
  await page.goto('/lieux/');
  await expect(page.locator('main h1')).toHaveText(fr.places.title);
  await expect(page.locator('.places-list a[href="/lieux/piscine-du-parc/"]')).toHaveText('Piscine du Parc');
  await page.locator('.places-list a[href="/lieux/piscine-du-parc/"]').click();
  await expect(page).toHaveURL(/\/lieux\/piscine-du-parc\/$/);
  await expect(page).toHaveTitle('Piscine du Parc, Morges — Morges.info');
  await expect(page.locator('main h1')).toHaveText('Piscine du Parc');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://morges.info/lieux/piscine-du-parc/');
  await expect(page.locator('.breadcrumb li')).toHaveCount(3);
  // structured data: valid JSON describing the place and the breadcrumb
  const data = await page.locator('script[type="application/ld+json"]').evaluateAll((els) => els.map((el) => JSON.parse(el.textContent)));
  expect(data.map((d) => d['@type'])).toEqual(['SportsActivityLocation', 'BreadcrumbList']);
  expect(data[0].geo).toEqual({ '@type': 'GeoCoordinates', latitude: 46.504666, longitude: 6.493514 });
  expect(data[0].address.streetAddress).toBe('Promenade Général-Guisan 11');
  // directions in Google Maps and Apple Plans (plain links)
  await expect(page.locator('.place-page a[href^="https://www.google.com/maps/dir/?api=1&destination=46.504666,6.493514"]')).toHaveText(fr.panel.directionsGoogle);
  await expect(page.locator('.place-page a[href^="https://maps.apple.com/?daddr=46.504666,6.493514&q=Piscine%20du%20Parc"]')).toHaveText(fr.panel.directionsApple);
  // translated like every page
  await page.locator('.lang-btn[data-lang="it"]').click();
  await expect(page.locator('main h1')).toHaveText('Piscina del Parco');
  await expect(page).toHaveURL(/\/lieux\/piscine-du-parc\/\?lang=it$/);
  // "View on the map" opens the place on the map, whose panel links back to this page
  await page.locator('.place-page .hero-actions .btn').first().click();
  await expect(page).toHaveURL(/\/carte\/\?lang=it#piscine-du-parc$/);
  await expect(page.locator('#info-panel [data-field="permalink"]')).toHaveAttribute('href', '/lieux/piscine-du-parc/?lang=it');
  await expect(page.locator('#info-panel [data-field="directions-google"]')).toHaveText('Itinerario (Google Maps)');
  await expect(page.locator('#info-panel [data-field="directions-apple"]')).toHaveAttribute('href', /^https:\/\/maps\.apple\.com\/\?daddr=46\.504666,6\.493514&q=Piscina%20del%20Parco$/);
});

test('structured data: site, events and stories are described for search engines', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-01T10:00:00+01:00'));
  const types = async (path) => {
    await page.goto(path);
    return page.locator('script[type="application/ld+json"]').evaluateAll((els) => els.map((el) => JSON.parse(el.textContent)));
  };
  const home = await types('/');
  expect(home[0]['@graph'].map((n) => n['@type'])).toEqual(['Organization', 'WebSite']);
  const life = await types('/vie-locale/');
  const market = life.find((d) => d.name === 'Marché de Noël de Morges');
  expect(market).toMatchObject({ '@type': 'Event', startDate: '2026-12-02', endDate: '2026-12-20' });
  expect(market.location.name).toBe('Château de Morges');
  expect(life.find((d) => d.name === 'Solann')).toMatchObject({ '@type': 'Event', startDate: '2026-11-21', description: expect.stringContaining('Solann') });
  const stories = await types('/recits/?lang=en');
  expect(stories[0]).toMatchObject({ '@type': 'Article', headline: 'December 1918: the pianist of Riond-Bosson goes home to Poland', inLanguage: 'en' });
  expect(stories[1]).toMatchObject({ '@type': 'Article', headline: 'Stravinsky in Morges: five years on the shore of Lake Geneva', inLanguage: 'en' });
  expect(stories[2]).toMatchObject({ '@type': 'Article', headline: 'Why Bern built a harbour in Morges', inLanguage: 'en' });
});

test('sitemap lists the place pages with their verification date; robots allow everything', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('<loc>https://morges.info/lieux/chateau/</loc>\n    <lastmod>');
  expect(sitemap.match(/<loc>/g)).toHaveLength(69); // 17 listed pages + 20 places + 12 photo pages + 20 businesses
  expect(sitemap).toContain('<loc>https://morges.info/commerces/lykke/</loc>\n    <lastmod>');
  // photos listed for image search
  expect(sitemap).toContain('<image:loc>https://morges.info/images/photos/debarcadere-1909.webp</image:loc>');
  expect(await (await request.get('/robots.txt')).text()).toContain('Allow: /');
});

test('home: the sections take turns at the top every 12 hours', async ({ page }) => {
  const first = async (time) => {
    await page.clock.setFixedTime(new Date(time));
    await page.goto('/');
    // the market's drawing stays right under the photo; the other sections take turns below it
    await expect(page.locator('main .section h2').first()).toHaveAttribute('id', 'home-market');
    return page.locator('main .section:not(.market-teaser) h2').first().getAttribute('id');
  };
  expect(await first('2026-11-10T17:00:00+01:00')).toBe('home-discover');
  expect(await first('2026-11-11T09:00:00+01:00')).toBe('home-map');
  expect(await first('2026-11-11T13:00:00+01:00')).toBe('home-life');
});

test('photos page: an old and a recent photo of the same place take turns; not for reduced motion', async ({ browser }) => {
  const page = await browser.newPage();
  await page.clock.install();
  await page.goto('/photos/');
  const card = page.locator('[data-vp-alternate][href="/photos/vue-college-couvaloup/"]');
  await expect(card).toHaveCount(1);
  await expect(card.locator('.vp-alt-label')).toHaveText(fr.photos.then);
  await page.mouse.move(0, 0);
  await page.clock.runFor(5000);
  await expect(card).toHaveClass(/is-now/);
  await expect(card.locator('.vp-alt-label')).toHaveText(fr.photos.now);
  await expect(card.locator('.vp-alt-now')).not.toHaveAttribute('aria-hidden', /.*/);
  await page.close();
  const still = await browser.newPage({ reducedMotion: 'reduce' });
  await still.clock.install();
  await still.goto('/photos/');
  await still.clock.runFor(10000);
  await expect(still.locator('[data-vp-alternate].is-now')).toHaveCount(0);
  await still.close();
});

test('photo map: the map switches between places and photos; a viewpoint shows its photo and asks for today’s view', async ({ page }) => {
  await page.goto('/carte/');
  await expect(page.locator('#map')).toHaveAttribute('data-ready', 'true');
  await page.locator('#mode-toggle [data-mode="photos"]').click();
  await expect(page.locator('#mode-toggle [data-mode="photos"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(/\/carte\/#photos$/);
  await expect(page.locator('.filters-block')).toBeHidden();
  await expect(page.locator('#search-input')).toHaveAttribute('placeholder', fr.photos.searchPlaceholder);
  await expect(page.locator('.poi-marker--photo')).toHaveCount(12);
  // the mode survives a reload (shareable address)
  await page.reload();
  await expect(page.locator('#mode-toggle [data-mode="photos"]')).toHaveAttribute('aria-pressed', 'true');
  // the old photo alone: shown whole with its credit and licence, and today's view is asked for
  if (await page.locator('#place-list').isHidden()) await page.locator('#list-toggle').click();
  await page.locator('#place-list [data-place-id="vue-parc-independance-kiosque"]').click();
  await expect(page).toHaveURL(/#vue-parc-independance-kiosque$/);
  const panel = page.locator('#info-panel');
  await expect(panel.locator('.vp-photo--then img')).toHaveAttribute('src', '/images/photos/parc-independance-kiosque-1902.webp');
  await expect(panel.locator('.vp-credit a[rel~="license"]')).toHaveAttribute('href', /creativecommons\.org\/licenses\/by-nc-nd\/4\.0/);
  await expect(panel.locator('.vp-wanted h3')).toHaveText(fr.photos.wantedNowTitle);
  await panel.locator('[data-action="close"]').first().click();
  await page.locator('#mode-toggle [data-mode="places"]').click();
  await expect(page).toHaveURL(/\/carte\/$/);
  await expect(page.locator('.poi-marker')).toHaveCount(19);

  await page.goto('/photos/');
  await expect(page.locator('main h1')).toHaveText(fr.photos.title);
  await expect(page.locator('.vp-card')).toHaveCount(12);
  await expect(page.locator('.site-footer a[href="/photos/"]')).toHaveText(fr.nav.photos);
  await page.locator('.vp-card .card-title a[href="/photos/vue-parc-independance-kiosque/"]').click();
  await expect(page).toHaveURL(/\/photos\/vue-parc-independance-kiosque\/$/);
  await expect(page.locator('main h1')).toHaveText(/kiosque à musique/);
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.join()).toContain('"license":"https://creativecommons.org/licenses/by-nc-nd/4.0/deed.fr"');

  // the place shows its old photo, on its page and in the map panel
  await page.goto('/lieux/parc-independance/');
  await expect(page.locator('.vp-mini[href="/photos/vue-parc-independance-kiosque/"]')).toHaveCount(1);
  await page.goto('/carte/#parc-independance');
  await page.locator('#info-panel .vp-mini[href$="#vue-parc-independance-kiosque"]').click();
  await expect(page).toHaveURL(/#vue-parc-independance-kiosque$/);
  await expect(page.locator('#info-panel .vp-photo--then img')).toBeVisible();
});

test('Découvrir Morges: six themes with photos and links, in the menu where Parole aux Morgiens was; the old address redirects', async ({ page }) => {
  await page.goto('/');
  await (await navLink(page, fr.nav.discover)).click();
  await expect(page).toHaveURL(/\/decouvrir-morges\/$/);
  await expect(page.locator('main h1')).toHaveText(fr.discover.title);
  await expect(page.locator('.discover-theme')).toHaveCount(6);
  await expect(page.locator('.discover-theme h2').first()).toHaveText('Les incontournables');
  await expect(page.locator('.discover-theme figcaption').first()).toContainText('CC BY-SA 4.0');
  await page.locator('#incontournables a[href="/lieux/chateau/"]').click();
  await expect(page).toHaveURL(/\/lieux\/chateau\/$/);
  // the old address leads here, keeping the language
  await page.goto('/parole-aux-morgiens/?lang=de');
  await expect(page).toHaveURL(/\/decouvrir-morges\/\?lang=de$/);
  await expect(page.locator('main h1')).toHaveText(de.discover.title);
});

test('visiting Morges: frequent questions answered from the site’s data, described for search engines', async ({ page }) => {
  await page.goto('/');
  await page.locator(`a[href="/visiter/"]:has-text("${fr.visit.homeLink}")`).click();
  await expect(page).toHaveURL(/\/visiter\/$/);
  await expect(page.locator('main h1')).toHaveText(fr.visit.title);
  await expect(page.locator('.visit-question h2')).toHaveCount(10);
  await expect(page.locator('.visit-walk li')).toHaveCount(5);
  await expect(page.locator('.visit-walk a[href="/lieux/chateau/"]')).toHaveCount(1);
  await expect(page.locator('.visit-places a[href="/lieux/chateau/"]')).toHaveCount(1);
  await expect(page.locator('.site-footer a[href="/visiter/"]')).toHaveText(fr.nav.visit);
  const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((s) => JSON.parse(s));
  const faq = ld.find((d) => d['@type'] === 'FAQPage');
  expect(faq.mainEntity).toHaveLength(10);
  expect(faq.mainEntity[0].name).toBe(fr.visit.q.see.q);
  await page.goto('/visiter/?lang=en');
  await expect(page.locator('main h1')).toHaveText(en.visit.title);
  await expect(page.locator('#visit-market')).toHaveText(en.visit.q.market.q);
});

test('businesses: free directory with a type filter, a photo gallery and contact buttons', async ({ page }) => {
  await page.goto('/commerces/');
  const profile = page.locator('#business-amandine-reflexologie');
  await expect(profile.locator('.biz-name')).toHaveText('Amandine Réflexologie');
  await expect(profile.locator('[data-gallery-thumb]')).toHaveCount(5);
  await expect(profile.locator('a[href="tel:+41786062081"]')).toContainText('+41 78 606 20 81');
  await expect(profile.locator('a[href="https://www.instagram.com/amandinereflexologie/"]')).toContainText('@amandinereflexologie');
  await expect(profile.locator('a[href^="mailto:"]')).toContainText('info@amandinereflexologie.ch');
  await expect(profile.locator('a[href^="https://www.google.com/maps/dir/"]')).toHaveAttribute('href', /Louis-de-Savoie%2029/);
  await expect(profile.locator('.biz-service h4')).toHaveText(['Réflexologie', 'Reiki', 'Autres soins']);
  // the e-mail addresses are not readable in the page source (harvesters)
  const source = await (await page.request.get('/commerces/')).text();
  expect(source).not.toContain('info@amandinereflexologie.ch');
  expect(source).not.toContain('contact@luckycats.ch');
  // gallery: a thumbnail shows its photo large, with its credit
  const stage = profile.locator('.biz-stage img');
  await expect(stage).toHaveAttribute('src', '/images/businesses/amandine-reflexologie-pied.webp');
  await profile.locator('[data-gallery-thumb]').nth(1).click();
  await expect(stage).toHaveAttribute('src', '/images/businesses/amandine-reflexologie-salle-de-soins.webp');
  await expect(profile.locator('[data-gallery-thumb]').nth(1)).toHaveAttribute('aria-pressed', 'true');
  // a home-visit business: service area, no address or directions
  const lucky = page.locator('#business-luckycats');
  await expect(lucky.locator('.biz-person')).toHaveText('Estelle Franzone');
  await expect(lucky.locator('.biz-where')).toContainText('Morges et environs');
  await expect(lucky.locator('a[href^="https://www.google.com/maps/dir/"]')).toHaveCount(0);
  await expect(lucky.locator('a[href="tel:+41763840137"]')).toBeVisible();
  await expect(lucky.locator('.biz-action[href="https://www.luckycats.ch/"]')).toContainText('luckycats.ch');
  await expect(lucky.locator('.biz-action[href="https://www.instagram.com/luckycatslesheureuxchats/"]')).toContainText('@luckycatslesheureuxchats');
  await expect(lucky.locator('.biz-action[href="https://www.facebook.com/profile.php?id=100039481723383"]')).toContainText('Facebook');
  // type filter: "All" and the categories in use
  const filters = page.locator('.biz-filters');
  await expect(filters).toBeVisible();
  await expect(filters.locator('[data-biz-filter=""]')).toHaveAttribute('aria-pressed', 'true');
  await filters.locator('[data-biz-filter="animals"]').click();
  await expect(filters.locator('[data-biz-filter="animals"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(lucky).toBeVisible();
  await expect(profile).toBeHidden();
  await expect(page.locator('.biz-count')).toHaveText(fr.businesses.countOther.replace('{n}', '2'));
  // described for search engines
  const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((s) => JSON.parse(s));
  expect(ld.find((d) => d.name === 'Amandine Réflexologie')).toMatchObject({ '@type': 'HealthAndBeautyBusiness', telephone: '+41 78 606 20 81' });
  expect(ld.find((d) => d.name === 'Luckycats')).toMatchObject({ '@type': 'LocalBusiness', founder: { name: 'Estelle Franzone' } });
  expect(ld.find((d) => d.name === 'L’Authentique')).toMatchObject({ '@type': 'GroceryStore' });
  await expect(filters.locator('[data-biz-filter="grocery"]')).toContainText(fr.businesses.categories.grocery);
});

test('businesses in four languages: the new category and the profile headings are translated', async ({ page }) => {
  await page.goto('/commerces/?lang=de');
  await expect(page.locator('[data-biz-filter="animals"]')).toContainText(de.businesses.categories.animals);
  await expect(page.locator('#business-luckycats .biz-section-title').first()).toHaveText(de.businesses.services);
  await expect(page.locator('#business-luckycats .biz-action--main')).toContainText(de.businesses.call);
});

test('pages are prerendered: real content without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/histoire/');
  await expect(page.locator('main h1')).toHaveText(fr.history.title);
  await expect(page.locator('.milestone')).not.toHaveCount(0);
  await page.goto('/');
  await expect(page.locator('main h1')).toHaveText(fr.site.tagline);
  await context.close();
});

test('home: the photo of the day stays the same when the language changes', async ({ page }) => {
  await page.goto('/');
  const heroId = await page.locator('.hero-photo').getAttribute('data-hero-id');
  await page.locator('.lang-btn[data-lang="de"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page.locator('.hero-photo')).toHaveAttribute('data-hero-id', heroId);
  await expect(page.locator('.hero-photo img')).toHaveAttribute('alt', HERO_PHOTOS.find((p) => p.id === heroId).alt.de);
});

test('each business has its own page: title, share photo, breadcrumb, the others; linked from the list', async ({ page }) => {
  await page.goto('/commerces/');
  await page.locator('#business-chez-loubna .biz-name a').click();
  await expect(page).toHaveURL(/\/commerces\/chez-loubna\/$/);
  await expect(page).toHaveTitle('Chez Loubna — Restaurants et cafés, Morges — Morges.info');
  await expect(page.locator('main h1')).toHaveText('Chez Loubna');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://morges.info/commerces/chez-loubna/');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/images\/share\/chez-loubna-vitrine\.jpg$/);
  await expect(page.locator('.site-header [aria-current="page"], header nav [aria-current="page"]').first()).toHaveText(fr.nav.market);
  await expect(page.locator('.breadcrumb a[href="/commerces/"]')).toBeVisible();
  await expect(page.locator('section[aria-labelledby="business-others"] .business-card')).toHaveCount(19);
  const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join();
  expect(ld).toContain('"mainEntityOfPage":"https://morges.info/commerces/chez-loubna/"');
  // in German
  await page.goto('/commerces/lykke/?lang=de');
  await expect(page).toHaveTitle('lykke — Restaurants und Cafés, Morges — Morges.info');
});

test('home: map preview with markers, practical info, businesses and featured story', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-10T17:00:00+01:00')); // the afternoon Découvrir Morges leads
  await page.goto('/');
  await expect(page.locator('#home-places')).toHaveCount(0); // replaced by Découvrir Morges
  await expect(page.locator('.feature-story')).toBeVisible();
  await expect(page.locator('#home-businesses')).toHaveCount(0); // the market, higher up, shows the businesses
  // photo of the day: one of the hero photos, loaded, described, credited with its licence
  const heroId = await page.locator('.hero-photo').getAttribute('data-hero-id');
  const photo = HERO_PHOTOS.find((p) => p.id === heroId);
  expect(photo).toBeTruthy();
  const hero = page.locator('.hero-photo img');
  await expect(hero).toHaveAttribute('alt', photo.alt.fr);
  await expect.poll(() => hero.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
  expect(await hero.evaluate((img) => img.currentSrc)).toMatch(/\.avif$/);
  await expect(page.locator(`.hero-credit a[href="${photo.licenceUrl}"]`)).toHaveText(photo.licence);
  await expect(page.locator('.hero-credit')).toContainText(typeof photo.creator === 'string' ? photo.creator : photo.creator.fr);
  // "Explorer la carte": the photo map, with an old photo beside it, highlighted on the map
  await expect(page.locator('.hero-actions .btn').first()).toHaveAttribute('href', '/carte/#photos');
  await expect(page.locator('.hero-actions .btn')).toHaveCount(1);
  // and the two ways into the site: the map (places, history, old photos), the market (shops, chalets)
  await expect(page.locator('.hero-paths a')).toHaveCount(2);
  await expect(page.locator('.hero-paths a').nth(0)).toHaveAttribute('href', '/carte/');
  await expect(page.locator('.hero-paths a').nth(1)).toHaveAttribute('href', '/marche/');
  await expect(page.locator('.hero-paths')).toContainText('Explorer Morges');
  // that afternoon: Découvrir Morges first (its six themes), then the photo map, the calendar, the story
  await expect(page.locator('main .section:not(.market-teaser) h2').nth(0)).toHaveAttribute('id', 'home-discover');
  await expect(page.locator('.home-discover a')).toHaveCount(6);
  await expect(page.locator('.home-discover a').first()).toHaveAttribute('href', '/decouvrir-morges/#incontournables');
  await expect(page.locator('main .section:not(.market-teaser) h2').nth(1)).toHaveAttribute('id', 'home-map');
  await expect(page.locator('main .section:not(.market-teaser) h2').nth(2)).toHaveAttribute('id', 'home-life');
  await expect(page.locator('main .section:not(.market-teaser) h2').nth(3)).toHaveAttribute('id', 'home-story');
  await expect(page.locator('section[aria-labelledby="home-map"] .section-head a')).toHaveAttribute('href', '/carte/#photos');
  await page.locator('#map-preview').scrollIntoViewIfNeeded();
  await expect(page.locator('#map-preview .poi-marker--photo')).toHaveCount(12);
  await expect(page.locator('#map-preview .maplibregl-ctrl-attrib')).toContainText('OpenStreetMap');
  const card = page.locator('#home-photos .home-photo');
  await expect(card).toHaveAttribute('href', '/carte/#vue-parc-independance-kiosque');
  await expect(page.locator('#map-preview .poi-marker[data-place-id="vue-parc-independance-kiosque"]')).toHaveAttribute('aria-pressed', 'true');
  // the photos take turns (every 6 s) and can be paused
  await page.mouse.move(0, 0);
  await expect(card).not.toHaveAttribute('href', '/carte/#vue-parc-independance-kiosque', { timeout: 9000 });
  const pause = page.locator('.home-photos-pause');
  await pause.click();
  await expect(pause).toHaveAttribute('aria-pressed', 'true');
  await expect(pause).toHaveText(fr.home.photosPlay);
  // clicking a preview marker opens that photo on the map page
  // (on a phone the small preview packs the markers; the casino's now sits next to the pier's)
  await page.locator('#map-preview .poi-marker[data-place-id="vue-port-jetee"]').dispatchEvent('click');
  await expect(page).toHaveURL(/\/carte\/#vue-port-jetee$/);
  await expect(page.locator('#info-panel .panel-title')).toHaveText('Le port et le château, depuis la jetée');
});

test('the map opens in 3D by default, and a switch to 2D is remembered', async ({ page }) => {
  await page.goto('/carte/');
  await expect(page.locator('#map')).toHaveAttribute('data-ready', 'true');
  await expect(page.locator('#map')).toHaveAttribute('data-view', '3d');
  await expect(page.locator('#map')).toHaveAttribute('data-pitch', '55');
  await expect(page.locator('#view-toggle [data-view="3d"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#view-toggle [data-view="2d"]').click();
  await expect(page.locator('#map')).toHaveAttribute('data-pitch', '0');
  await page.reload();
  await expect(page.locator('#map')).toHaveAttribute('data-ready', 'true');
  await expect(page.locator('#map')).toHaveAttribute('data-view', '2d');
});

test('old map links (/#place) redirect to the map page', async ({ page }) => {
  await page.goto('/#temple');
  await expect(page).toHaveURL(/\/carte\/#temple$/);
  await expect(page.locator('#info-panel .panel-title')).toHaveText('Temple de Morges');
});

test('navigation links lead to every section', async ({ page }) => {
  await page.goto('/');
  for (const p of PAGES.filter((x) => x.nav && x.id !== 'map')) {
    await (await navLink(page, fr.nav[p.id])).click();
    await expect(page).toHaveURL(new RegExp(`${p.path}$`));
    await expect(page.locator('main h1')).toBeVisible();
  }
});

test('language switch translates the page and carries over to other pages', async ({ page }) => {
  await page.goto('/vie-locale/');
  await page.locator('.lang-btn[data-lang="de"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page).toHaveURL(/\/vie-locale\/\?lang=de$/);
  await expect(page.locator('main h1')).toHaveText(de.life.title);
  await expect(page).toHaveTitle(de.pages.life.title);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://morges.info/vie-locale/?lang=de');
  await expect(await navLink(page, de.nav.history)).toHaveAttribute('href', '/histoire/?lang=de');

  await (await navLink(page, de.nav.map)).click();
  await expect(page).toHaveURL(/\/carte\/\?lang=de$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page.locator('#search-input')).toHaveAttribute('placeholder', de.search.placeholder);

  // remembered without the URL parameter too
  await page.goto('/histoire/');
  await expect(page.locator('main h1')).toHaveText(de.history.title);
});

test('stories are translated: no French-only notice in any language; the older one is archived', async ({ page }) => {
  for (const [lang, featured, title, archived] of [
    ['en', 'December 1918: the pianist of Riond-Bosson goes home to Poland', 'Stravinsky in Morges: five years on the shore of Lake Geneva', 'Why Bern built a harbour in Morges'],
    ['de', 'Dezember 1918: Der Pianist von Riond-Bosson kehrt nach Polen zurück', 'Strawinsky in Morges: fünf Jahre am Ufer des Genfersees', 'Warum Bern in Morges einen Hafen baute'],
    ['it', 'Dicembre 1918: il pianista di Riond-Bosson torna in Polonia', 'Stravinskij a Morges: cinque anni sulle rive del Lemano', 'Perché Berna costruì un porto a Morges'],
  ]) {
    await page.goto(`/recits/?lang=${lang}`);
    await expect(page.locator('.story-title')).toHaveText([featured, title, archived]);
    await expect(page.locator('.stories-archive .story-title')).toHaveText(archived);
    await expect(page.locator('.story .notice-lang')).toHaveCount(0);
    await expect(page.locator('.story-title[lang="fr"]')).toHaveCount(0);
  }
});

test('local life lists upcoming events only', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-04T10:00:00+01:00'));
  await page.goto('/vie-locale/');
  await expect(page.locator('#event-beausobre-zip-zap-circus-2026')).toBeVisible();
  await page.clock.setFixedTime(new Date('2026-11-05T10:00:00+01:00'));
  await page.reload();
  await expect(page.locator('#event-beausobre-zip-zap-circus-2026')).toHaveCount(0);
  await expect(page.locator('#event-marche-de-noel-2026')).toBeVisible();
  await expect(page.locator('#event-marche-de-noel-2026 .event-date')).toContainText('2 décembre 2026');

  await page.clock.setFixedTime(new Date('2026-12-21T10:00:00+01:00'));
  await page.reload();
  await expect(page.locator('#event-marche-de-noel-2026')).toHaveCount(0);
  await expect(page.locator('#event-beausobre-pierre-arditi-2026')).toBeVisible();

  // after the last event (the press-cartoon retrospective, until 7 February)
  await page.clock.setFixedTime(new Date('2027-02-08T10:00:00+01:00'));
  await page.reload();
  await expect(page.locator('.empty-note')).toHaveText(fr.life.agendaEmpty);
});

test('local life: the Christmas market is featured, and the calendar opens the events of a day', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-04T10:00:00+01:00'));
  await page.goto('/vie-locale/');
  const featured = page.locator('.featured-event');
  await expect(featured.locator('h2')).toHaveText('Marché de Noël de Morges');
  await expect(featured.locator('.btn[href="https://www.morgesnoel.ch/"]')).toBeVisible();
  await expect(featured.locator('.week-hours tr')).toHaveCount(7);
  await expect(featured.locator('.week-hours tr').first()).toContainText(fr.life.closed);
  await expect(featured.locator('.week-hours tr').last()).toContainText('10 h – 20 h');
  // the featured event is not listed a second time
  await expect(page.locator('#event-marche-de-noel-2026')).toHaveCount(1);

  const december = page.locator('.cal-month').filter({ has: page.locator('h3', { hasText: 'décembre 2026' }) });
  await expect(december.locator('a.cal-day.is-featured')).toHaveCount(15); // Wednesday to Sunday, three weeks
  await expect(december.locator('[data-day="2026-12-07"].is-featured')).toHaveCount(0); // Monday: the market is closed
  await expect(page.locator('.cal-day.is-today')).toHaveAttribute('data-day', '2026-11-04');
  await december.locator('[data-day="2026-12-05"]').click();
  const panel = december.locator('.cal-panel');
  await expect(panel).toBeVisible();
  await expect(panel.locator('.cal-panel-date')).toHaveText('samedi 5 décembre 2026');
  await expect(panel).toContainText('10 h – 21 h · Château de Morges');
  await expect(page).toHaveURL(/\/vie-locale\/$/); // the click opened the panel, it did not jump
  await panel.locator('.cal-close').click();
  await expect(panel).toBeHidden();

  // in English
  await page.goto('/vie-locale/?lang=en');
  await expect(page.locator('.featured-event .week-hours tr').last()).toContainText('10:00–20:00');
  await expect(page.locator('.cal-month-title').first()).toHaveText('November 2026');
});

test('home: the next five weeks at a glance; a day opens it in the calendar of the local-life page', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-04T10:00:00+01:00'));
  await page.goto('/');
  const mini = page.locator('.mini-cal');
  await expect(mini.locator('.mini-day')).toHaveCount(35);
  await expect(mini.locator('.mini-day.is-today')).toHaveText('4');
  await expect(mini.locator('a.mini-day.is-featured')).toHaveCount(5); // 2–6 December
  await expect(page.locator('.agenda-list li').first()).toContainText('Marché de Noël de Morges');
  await mini.locator('a.mini-day[href$="#jour-2026-12-05"]').click();
  await expect(page).toHaveURL(/\/vie-locale\/#jour-2026-12-05$/);
  await expect(page.locator('.cal-panel-date')).toHaveText('samedi 5 décembre 2026');
});

test('mobile menu opens, closes with Escape and lists all sections', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'mobile layout only');
  await page.goto('/');
  const toggle = page.locator('.nav-toggle');
  await expect(toggle).toBeVisible();
  await expect(page.locator('.site-nav-list')).toBeHidden();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.site-nav-list a')).toHaveCount(PAGES.filter((p) => p.nav).length);
  await page.keyboard.press('Escape');
  await expect(page.locator('.site-nav-list')).toBeHidden();
  const brand = await page.locator('.brand-name').evaluate((el) => el.scrollWidth <= el.clientWidth + 1);
  expect(brand, 'brand name is not truncated').toBe(true);
});

test('no horizontal overflow on any page', async ({ page }) => {
  for (const p of PAGES) {
    await page.goto(p.path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, p.path).toBeLessThanOrEqual(0);
  }
});

test('all internal links resolve (no 404)', async ({ page, request }) => {
  const seen = new Set();
  for (const p of PAGES) {
    await page.goto(p.path);
    const hrefs = await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href')));
    for (const href of hrefs) {
      if (/^(https?:|mailto:)/.test(href) || href.startsWith('#')) continue;
      const path = new URL(href, `http://localhost${p.path}`).pathname;
      seen.add(path);
    }
  }
  for (const path of seen) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
  }
  expect(seen.size).toBeGreaterThanOrEqual(PAGES.length);
});

test('SEO files: sitemap lists every page, robots points to it', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const p of PAGES.filter((x) => x.listed !== false)) expect(sitemap).toContain(`<loc>https://morges.info${p.path}</loc>`);
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Sitemap: https://morges.info/sitemap.xml');
  expect(robots).toContain('User-agent: GPTBot');
  const llms = await request.get('/llms.txt');
  expect(llms.status()).toBe(200);
  expect(await llms.text()).toContain('# Morges.info');
});

test('Advent calendar: doors locked before December', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-20T10:00:00+01:00'));
  await page.goto('/calendrier-avent/');
  await expect(page.locator('main h1')).toHaveText(fr.advent.title);
  await expect(page.locator('.advent-door')).toHaveCount(24);
  await expect(page.locator('.advent-door.is-locked')).toHaveCount(24);
  await page.locator('.advent-door[data-day="1"]').click();
  await expect(page.locator('#advent-panel')).toContainText('Cette case s’ouvre le 1 décembre 2026');
});

test('Advent calendar: today’s door opens, earlier doors too, later ones stay shut', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-05T10:00:00+01:00'));
  await page.goto('/calendrier-avent/');
  await expect(page.locator('.advent-door.is-openable')).toHaveCount(5);
  await expect(page.locator('.advent-door.is-today')).toHaveAttribute('data-day', '5');
  await expect(page.locator('#advent-panel')).toContainText('Direction le lykke');
  await page.locator('.advent-door[data-day="3"]').click();
  await expect(page.locator('#advent-panel')).toContainText('carte de vœux de 1898');
  await expect(page.locator('#advent-panel img').first()).toBeVisible();
  await expect(page.locator('.advent-door[data-day="3"]')).toHaveClass(/is-open/);
  await expect(page).toHaveURL(/#case-3$/);
  await page.locator('.advent-door[data-day="9"]').click();
  await expect(page.locator('#advent-panel')).toContainText('Patience');
  await expect(page.locator('#advent-panel')).not.toContainText('Lochmann');
  // the opened doors are remembered in this browser
  await page.reload();
  await expect(page.locator('.advent-door[data-day="3"]')).toHaveClass(/is-open/);
  await expect(page.locator('#advent-panel')).toContainText('carte de vœux de 1898');
});

test('Advent calendar: announced on the home page, in German too', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-07T10:00:00+01:00'));
  await page.goto('/?lang=de');
  await expect(page.locator('#home-advent')).toHaveText(de.advent.homeTitle);
  await page.locator('.advent-banner a').click();
  await expect(page).toHaveURL(/\/calendrier-avent\/\?lang=de#case-7$/);
  await expect(page.locator('#advent-panel')).toContainText('Strawinsky');
});

test('market: the home street’s picture opens the Grand-Rue walk; a chalet opens inside, linked both ways with the profile', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.site-nav a', { hasText: fr.nav.market })).toHaveAttribute('href', '/marche/');
  await expect(page.locator('.site-nav a', { hasText: fr.nav.businesses })).toHaveCount(0);
  // the Grand-Rue is drawn once its frame comes near: its shops with their signs, passers-by, the Temple
  await page.locator('#market-preview').scrollIntoViewIfNeeded();
  await expect(page.locator('#market-preview .pr-shop').first()).toBeAttached();
  expect(await page.locator('#market-preview .pr-shop').count()).toBeGreaterThan(10);
  await expect(page.locator('#market-preview .ent-chalet')).toHaveCount(0);
  await expect(page.locator('#market-preview .walker').first()).toBeAttached();
  await expect(page.locator('#market-preview .pr-layer')).toContainText(fr.market.temple);
  await expect(page.locator('#market-preview .market-walkin')).toHaveText(`${fr.market.walkIn} →`);
  // a touch anywhere on the picture goes straight into the walk along the Grand-Rue's shops
  await expect(page.locator('#market-preview')).toHaveAttribute('href', '/grand-rue/#promenade');
  const box = await page.locator('#market-preview').boundingBox();
  await page.mouse.click(box.x + box.width / 3, box.y + box.height / 2);
  await expect(page).toHaveURL(/\/grand-rue\/$/);
  await expect(page.locator('#promenade')).toHaveClass(/is-open/);
  await expect(page.locator('#prom-card .prom-card-name')).not.toBeEmpty();
  await page.goto('/marche/');
  await expect(page.locator('main h1')).toHaveText(fr.market.title);
  await expect(page.locator('.site-nav a[aria-current="page"]')).toHaveText(fr.nav.market);
  const chalets = page.locator('#layer-stalls .stall[data-id]');
  await expect(chalets.first()).toBeAttached();
  expect(await chalets.count()).toBeGreaterThan(10);
  // each chalet shows the business's own photo in its window
  await expect(page.locator('#layer-stalls .stall[data-id="lykke"] .cs-item img').first()).toHaveAttribute('src', /\/images\/businesses\//);
  await expect(page.locator('#layer-stalls .stall--open')).toHaveCount(2); // free chalets at the end
  await expect(page.locator('#layer-architecture')).toContainText('GRAND-RUE');
  await expect(page.locator('#layer-architecture')).not.toContainText('CHARPENTIERS');
  const chalet = page.locator('#layer-stalls .stall[data-id="lykke"]');
  await chalet.focus();
  await chalet.press('Enter');
  await expect(page).toHaveURL(/#chalet-lykke$/);
  const room = page.locator('#chalet');
  await expect(room).toBeVisible();
  await expect(room.locator('#chalet-title')).toHaveText('lykke');
  await expect(room.locator('.room .photo').first()).toBeVisible();
  // its photos full size
  await room.locator('[data-photo="0"]').click();
  await expect(page.locator('.lightbox .lb-img')).toBeVisible();
  await page.keyboard.press('Escape');
  // the next chalet
  await room.locator('[data-chalet-step="1"]').click();
  await expect(room.locator('#chalet-title')).not.toHaveText('lykke');
  await room.locator('[data-chalet-step="-1"]').click();
  await expect(room.locator('#chalet-title')).toHaveText('lykke');
  await room.locator('a.btn', { hasText: fr.market.profile }).click();
  await expect(page).toHaveURL(/\/commerces\/lykke\/$/);
  // back from the profile to its chalet
  await page.locator('.biz-action', { hasText: fr.market.fromProfile }).click();
  await expect(page).toHaveURL(/\/marche\/#chalet-lykke$/);
  await expect(page.locator('#chalet #chalet-title')).toHaveText('lykke');
  await page.locator('[data-chalet-close]').click();
  await expect(room).toBeHidden();
});

test('market in German, on a phone width: the street scrolls, evening falls, the profiles follow under it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/marche/?lang=de#chalet-lauthentique');
  await expect(page.locator('main h1')).toHaveText(de.market.title);
  await expect(page.locator('#chalet #chalet-title')).toHaveText('L’Authentique');
  await expect(page.locator('#chalet')).toContainText(de.market.profile);
  await page.locator('[data-chalet-close]').click();
  const street = page.locator('#street');
  expect(await street.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  await expect(page.locator('#layer-architecture')).toContainText(de.market.townHall);
  await page.locator('.scene-switch button', { hasText: de.market.evening }).click();
  await expect(page.locator('.market')).toHaveAttribute('data-scene', 'evening');
  // on the street today: every business, with its full profile and the filters
  await expect(page.locator('#market-today')).toHaveText(de.market.todayTitle);
  const profiles = page.locator('.market-today .biz-profile');
  expect(await profiles.count()).toBeGreaterThan(10);
  await page.locator('.market-today [data-biz-filter="food"]').click();
  await expect(page.locator('.market-today .biz-profile:visible')).toHaveCount(5);
  // a profile's chalet link opens the chalet on this page
  await page.locator('.market-today [data-biz-filter=""]').click();
  await page.locator('#business-lykke .biz-action', { hasText: de.market.fromProfile }).click();
  await expect(page.locator('#chalet #chalet-title')).toHaveText('lykke');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test('Grand-Rue walk: the businesses page invites in; walk from shop to shop and go into a shop', async ({ page }) => {
  await page.goto('/commerces/');
  const invite = page.locator('.prom-teaser a.btn');
  await expect(invite).toHaveText(`${fr.promenade.enter} →`);
  await invite.click();
  await expect(page).toHaveURL(/\/grand-rue\/$/);
  await expect(page.locator('main h1')).toHaveText(fr.promenade.title);
  // the same shops as a plain list, each leading to its page
  const list = page.locator('.prom-list a');
  const total = await list.count();
  expect(total).toBeGreaterThan(10);
  await expect(list.first()).toHaveAttribute('href', /^\/commerces\/[a-z0-9-]+\/$/);
  // the street: a shop for every business in its house, passers-by walking both ways
  await expect(page.locator('#promenade')).toHaveAttribute('data-shops', String(total));
  await expect(page.locator('#promenade .pr-shop')).toHaveCount(total);
  await expect(page.locator('#promenade .walker--left').first()).toBeAttached();
  await expect(page.locator('#promenade .walker:not(.walker--left)').first()).toBeAttached();
  await page.locator('#prom-enter').click();
  await expect(page.locator('#promenade')).toHaveClass(/is-open/);
  const card = page.locator('#prom-card');
  const first = (await list.first().locator('strong').textContent()).trim();
  await expect(card.locator('.prom-card-name')).toHaveText(first);
  await expect(card.locator('.prom-card-type')).toContainText(`1 ${fr.promenade.count.split(' ')[1]} ${total}`);
  await page.locator('#prom-next').click();
  const second = (await list.nth(1).locator('strong').textContent()).trim();
  await expect(card.locator('.prom-card-name')).toHaveText(second);
  await page.keyboard.press('ArrowLeft');
  await expect(card.locator('.prom-card-name')).toHaveText(first);
  // the wheel slides the street along; the list at the top goes straight to any shop
  const frame = await page.locator('#promenade').boundingBox();
  await page.mouse.move(frame.x + frame.width / 2, frame.y + frame.height / 3);
  await page.waitForTimeout(800);
  for (let i = 0; i < 20 && (await card.locator('.prom-card-name').textContent()) === first; i++) {
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(60);
  }
  await expect(card.locator('.prom-card-name')).toHaveText(second);
  const fifth = (await list.nth(4).locator('strong').textContent()).trim();
  await page.locator('#prom-jump').selectOption('4');
  await expect(card.locator('.prom-card-name')).toHaveText(fifth);
  // Escape leaves the street, Enter comes back
  await page.keyboard.press('Escape');
  await expect(page.locator('#promenade')).not.toHaveClass(/is-open/);
  await page.locator('#prom-enter').click();
  // going into the shop: its room, with its page one click away
  const go = card.locator('.prom-card-go');
  await expect(go).toHaveText(`${fr.promenade.discover} →`);
  await go.click();
  const room = page.locator('#shop-room');
  await expect(room.locator('#chalet-title')).toHaveText(fifth);
  await expect(room.locator('.room.is-shop')).toBeVisible();
  // the shop has its own address, as the market's chalets
  await expect(page).toHaveURL(/\/grand-rue\/#boutique-[a-z0-9-]+$/);
  const shopUrl = page.url();
  // a shop furnished after its activity (the jeweller), its photos still open full size
  if (fifth === 'Bijouterie Golaz') {
    await expect(room.locator('.room.is-furnished[data-style="jewellery"]')).toBeVisible();
    await room.locator('.ri-main .photo-open').click();
    await expect(page.locator('dialog.lightbox')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog.lightbox')).not.toBeVisible();
    await expect(room).toBeVisible();
  }
  await room.locator('[data-shop-step="1"]').click();
  const sixth = (await list.nth(5).locator('strong').textContent()).trim();
  await expect(room.locator('#chalet-title')).toHaveText(sixth);
  await room.locator('[data-shop-close]').click();
  await expect(room).not.toBeVisible();
  await expect(card.locator('.prom-card-name')).toHaveText(sixth);
  await expect(page).toHaveURL(/\/grand-rue\/$/);
  // that address, opened again, goes straight into the shop
  const direct = await page.context().newPage();
  await direct.goto(shopUrl);
  await expect(direct.locator('#shop-room #chalet-title')).toHaveText(fifth);
  await direct.close();
  await go.click();
  const href = await list.nth(5).getAttribute('href');
  await room.locator(`a.btn[href="${href}"]`).click();
  await expect(page).toHaveURL(new RegExp(`${href}$`));
});

test('Grand-Rue walk in Italian, on a phone width', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 760 });
  await page.goto('/grand-rue/?lang=it');
  await expect(page.locator('main h1')).toHaveText(it.promenade.title);
  await page.locator('#prom-enter').click();
  await expect(page.locator('#prom-card .prom-card-go')).toHaveText(`${it.promenade.discover} →`);
  await expect(page.locator('#prom-exit')).toContainText(it.promenade.exit);
  const box = await page.locator('#promenade').boundingBox();
  expect(box.width).toBe(390);
  // the street slides under the finger to the next shop
  const card = page.locator('#prom-card .prom-card-name');
  const second = (await page.locator('.prom-list a').nth(1).locator('strong').textContent()).trim();
  await page.waitForTimeout(2000); // the eye has turned from the Temple to the shop fronts
  await page.mouse.move(360, 380);
  await page.mouse.down();
  await page.mouse.move(60, 385, { steps: 20 });
  await page.waitForTimeout(200);
  await page.mouse.up();
  await expect(card).toHaveText(second);
  // touching its window goes into the shop
  await expect(page.locator('#promenade')).not.toHaveAttribute('data-spot', '');
  const [x, y] = (await page.locator('#promenade').getAttribute('data-spot')).split(',').map(Number);
  await page.mouse.click(x, y);
  await expect(page.locator('#shop-room #chalet-title')).toHaveText(second);
  const href = await page.locator('.prom-list a').nth(1).getAttribute('href');
  await page.locator(`#shop-room a.btn[href="${href}"]`).click();
  await expect(page).toHaveURL(new RegExp(`${href.replace('?', '\\?')}$`));
  // back from its page: inside the same shop again (its address was kept)
  await page.goBack();
  await expect(page.locator('#shop-room #chalet-title')).toHaveText(second);
  await page.locator('#shop-room [data-shop-close]').click();
  await page.locator('#prom-exit').click();
  await expect(page.locator('#promenade')).not.toHaveClass(/is-open/);
});

test('Grand-Rue walk: night and day switch, the shop bell can be silenced', async ({ page }) => {
  await page.goto('/grand-rue/');
  await page.locator('#prom-enter').click();
  const street = page.locator('#promenade');
  const night = page.locator('#prom-night');
  const wasNight = (await street.getAttribute('data-scene')) === 'night';
  await night.click();
  await expect(street).toHaveAttribute('data-scene', wasNight ? 'day' : 'night');
  if (wasNight) await night.click();
  await expect(street).toHaveAttribute('data-scene', 'night');
  await expect(page.locator('.pr-night')).toBeVisible();
  await expect(night).toHaveAttribute('aria-label', fr.promenade.day);
  await night.click();
  await expect(street).toHaveAttribute('data-scene', 'day');
  await expect(page.locator('.pr-night')).toBeHidden();
  // the bell: on by default, silenced for the next visits too
  const sound = page.locator('#prom-sound');
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await page.reload();
  await page.locator('#prom-enter').click();
  await expect(page.locator('#prom-sound')).toHaveAttribute('aria-pressed', 'false');
});

test('Grand-Rue walk: a pause in front of a shop leans towards its window and shows its photos', async ({ page }) => {
  await page.goto('/grand-rue/');
  await page.locator('#prom-enter').click();
  const card = page.locator('#prom-card .prom-card-name');
  await page.locator('#prom-next').click();
  await expect(card).not.toBeEmpty();
  const name = (await card.textContent()).trim();
  // two seconds still: the view leans in, the shop's photos come up
  await expect(page.locator('#prom-stage')).toHaveClass(/is-peeking/, { timeout: 6000 });
  const photos = page.locator('#prom-peek .prom-peek-photo');
  await expect(photos.first()).toBeVisible();
  // a step on: back to the street
  await page.locator('#prom-next').click();
  await expect(page.locator('#prom-stage')).not.toHaveClass(/is-peeking/);
  await expect(page.locator('#prom-peek')).toBeHidden();
  await page.locator('#prom-prev').click();
  await expect(card).toHaveText(name);
  // its photo goes into the shop
  await expect(photos.first()).toBeVisible({ timeout: 6000 });
  await photos.first().click();
  await expect(page.locator('#shop-room #chalet-title')).toHaveText(name);
  await expect(page.locator('#prom-peek')).toBeHidden();
});
