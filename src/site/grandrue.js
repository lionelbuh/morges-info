/**
 * "Promenez-vous dans la Grand-Rue" (/grand-rue/): a stroll along an illustrated panorama of the Grand-Rue,
 * where each business presented on Morges.info has its shop on the ground floor of a town house.
 * The street is drawn in the browser by src/market/promenade.js; here are its frame and its plain list
 * (the same shops, for everyone who prefers a list, for search engines and without JavaScript).
 * A shop opens on this page as a room, like a chalet of the market (chaletInside), drawn from the same
 * business record; its page stays the full reference.
 */
import { interiorStyle } from './shop-interiors.js';
import { t, getLang } from '../i18n/index.js';
import { escapeHtml as e } from '../ui/dom.js';
import { editorialSelection } from '../data/businesses.js';
import { STALL_COLOURS, inDailyOrder } from '../data/market.js';
import { todayInMorges } from '../data/events.js';
import { pageHref, businessPageHref } from './links.js';

/** The shops along the street: they move to other houses every day (the same order all day, for everyone),
 *  so that no business always stands first. */
export function streetShops(list = inDailyOrder(editorialSelection(), todayInMorges(), 1)) {
  const lang = getLang();
  return list.map((b) => ({
    id: b.id,
    name: b.name,
    category: b.category,
    type: t(`businesses.categories.${b.category}`),
    href: businessPageHref(b.id, lang),
    color: STALL_COLOURS[b.category] || '#2f5d6e',
    // its sign: after its activity (read from its record) and its own colours
    style: interiorStyle(b),
    palette: (b.market && b.market.colors) || null,
    // its own photos (published on its page with its agreement), shown in its display window
    photos: (b.photos || []).slice(0, 6).map((photo) => photo.src),
  }));
}

// sunrise and sunset in Morges through the year (hours, local summer or winter time, month by month)
const SUNRISE = [8.1, 7.6, 6.9, 6.9, 6.1, 5.8, 6, 6.5, 7.2, 7.9, 7.4, 8];
const SUNSET = [17.2, 18, 18.7, 20.3, 21, 21.5, 21.4, 20.8, 19.8, 18.8, 17.1, 16.8];
/** night falls on the street half an hour after sunset (on the visitor's clock) and ends at sunrise */
export function isNightAt(date = new Date()) {
  const h = date.getHours() + date.getMinutes() / 60, m = date.getMonth();
  return h >= SUNSET[m] + 0.5 || h < SUNRISE[m];
}

export function renderGrandRue() {
  const lang = getLang();
  const shops = streetShops();
  const arrow = '<span aria-hidden="true"> →</span>';
  return `<header class="page-intro">
    <h1>${e(t('promenade.title'))}</h1>
    <p class="lead">${e(t('promenade.intro'))}</p>
  </header>
  <section class="section promenade-section" aria-label="${e(t('promenade.label'))}">
    <div class="market prom-frame" id="promenade" data-scene="day" tabindex="-1">
      <div class="prom-view" aria-hidden="true"><div class="prom-stage" id="prom-stage"></div></div>
      <div class="prom-start">
        <button type="button" class="btn prom-enter" id="prom-enter">${e(t('promenade.enter'))}${arrow}</button>
      </div>
      <div class="prom-ui" id="prom-ui" hidden>
        <button type="button" class="prom-exit" id="prom-exit"><span aria-hidden="true">× </span>${e(t('promenade.exit'))}</button>
        <select class="prom-jump" id="prom-jump" aria-label="${e(t('promenade.jump'))}">
          <option value="" disabled selected>${e(t('promenade.jump'))}</option>
          ${shops.map((s, i) => `<option value="${i}">${e(s.name)}</option>`).join('')}
        </select>
        <div class="prom-card" id="prom-card" aria-live="polite">
          <p class="prom-card-walk">${e(t('promenade.walking'))}</p>
        </div>
        <div class="prom-nav">
          <button type="button" class="prom-step" id="prom-prev" aria-label="${e(t('promenade.prev'))}">‹</button>
          <button type="button" class="prom-step" id="prom-next" aria-label="${e(t('promenade.next'))}">›</button>
        </div>
        <div class="prom-tools">
          <button type="button" class="prom-tool" id="prom-night" aria-pressed="false" aria-label="${e(t('promenade.night'))}" title="${e(t('promenade.night'))}"><span aria-hidden="true">☾</span></button>
          <button type="button" class="prom-tool" id="prom-sound" aria-pressed="true" aria-label="${e(t('promenade.sound'))}" title="${e(t('promenade.sound'))}"><span aria-hidden="true">🔔</span></button>
        </div>
        <p class="prom-help">${e(t('promenade.help'))}</p>
        <div class="prom-peek" id="prom-peek" hidden></div>
      </div>
    </div>
    <dialog id="shop-room" class="chalet-room shop-room" aria-labelledby="chalet-title">
      <button type="button" class="chalet-close" data-shop-close>${e(t('market.back'))}</button>
      <div class="dialog-inner">
        <div class="inside-awning" aria-hidden="true"></div>
        <div id="shop-body"></div>
        <nav class="chalet-nav" aria-label="${e(t('promenade.browse'))}">
          <button type="button" data-shop-step="-1">← ${e(t('promenade.prev'))}</button>
          <span id="shop-pos"></span>
          <button type="button" data-shop-step="1">${e(t('promenade.next'))} →</button>
        </nav>
      </div>
    </dialog>
    <noscript><p>${e(t('promenade.noscript'))}</p></noscript>
    <p class="prom-note">${e(t('promenade.note'))}</p>
  </section>
  <section class="section" aria-labelledby="prom-list-title">
    <h2 id="prom-list-title">${e(t('promenade.listTitle'))}</h2>
    <p class="section-text">${e(t('promenade.listText'))}</p>
    <ol class="prom-list">${shops
      .map((s) => `<li><a href="${e(s.href)}"><span class="prom-dot" style="background:${e(s.color)}"></span><strong>${e(s.name)}</strong> <span>${e(s.type)}</span></a></li>`)
      .join('')}</ol>
    <p><a class="section-link" href="${pageHref('businesses', lang)}">${e(t('promenade.allLink'))}${arrow}</a></p>
  </section>`;
}

/** The invitation on the businesses page: the classic list stays, the walk is another way in. */
export function grandRueTeaser() {
  const lang = getLang();
  return `<section class="section prom-teaser">
    <div>
      <h2>${e(t('promenade.title'))}</h2>
      <p>${e(t('promenade.intro'))}</p>
    </div>
    <p><a class="btn" href="${pageHref('grandrue', lang)}">${e(t('promenade.enter'))}<span aria-hidden="true"> →</span></a></p>
  </section>`;
}
