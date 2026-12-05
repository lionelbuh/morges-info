/**
 * The market of Morges.info (/marche/): the illustrated Grand-Rue with a chalet for each business, and its
 * framed view on the home page. The street itself is drawn in the browser by src/market/ (adapted from the
 * Front Street Makers market, same owner); here are its markup and the panel of an opened chalet.
 */
import { t, getLang, localized } from '../i18n/index.js';
import { escapeHtml as e } from '../ui/dom.js';
import { marketStalls, stallProducts, STALL_COLOURS } from '../data/market.js';
import { pageHref, businessPageHref, chaletHref } from './links.js';
import { businessGallery, textBlock } from './components.js';

const colour = (b) => STALL_COLOURS[b.category] || '#2f5d6e';

/** What a chalet shows once opened: the business's photos and words, its products if it sent any. */
export function marketStall(b) {
  const lang = getLang();
  const products = stallProducts(b);
  const services = (b.services || []).map((sv) => `<li><strong>${e(localized(sv.title))}</strong> ${e(localized(sv.text))}</li>`).join('');
  const goods = products
    .map(
      (item) => `<li class="booth-product">
        ${item.photo ? `<img src="${e(item.photo.src)}" alt="${e(localized(item.photo.alt))}" width="${item.photo.width}" height="${item.photo.height}" loading="lazy" decoding="async" />` : ''}
        <span class="booth-product-name">${e(localized(item.name))}</span>
        ${item.price ? `<span class="booth-product-price">${e(item.price)}</span>` : ''}
      </li>`,
    )
    .join('');
  return `<div class="booth" data-booth="${e(b.id)}" style="--booth:${colour(b)}">
    <div class="booth-gallery">${businessGallery(b)}</div>
    <div class="booth-info">
      <p class="biz-category">${e(t(`businesses.categories.${b.category}`))}</p>
      <h2 class="booth-name">${e(b.name)}</h2>
      ${b.person ? `<p class="biz-person">${e(b.person)}</p>` : ''}
      ${textBlock(b.description, { className: 'biz-lead' })}
      ${goods ? `<h3 class="booth-title">${e(t('market.products'))}</h3><ul class="booth-products">${goods}</ul>` : ''}
      ${services ? `<h3 class="booth-title">${e(t('businesses.services'))}</h3><ul class="booth-services">${services}</ul>` : ''}
      ${b.openingHours ? `<p class="biz-where"><span class="biz-where-label">${e(t('common.hours'))}</span> ${[].concat(localized(b.openingHours.text)).map(e).join('<br />')}</p>` : ''}
      ${b.address ? `<p class="biz-where"><span class="biz-where-label">${e(t('common.address'))}</span> ${e(b.address)}</p>` : ''}
      <p class="booth-actions">
        <a class="btn" href="${businessPageHref(b.id, lang)}">${e(t('market.profile'))}<span aria-hidden="true"> →</span></a>
        <a class="btn btn-ghost" href="#chalet-${e(b.id)}" data-back-to-street>${e(t('market.back'))}</a>
      </p>
    </div>
  </div>`;
}

/** The illustrated street (layers filled in the browser by src/market/), with or without its controls. */
export function streetMarkup({ controls = true } = {}) {
  const street = controls
    ? `tabindex="0" role="region" aria-label="${e(t('market.street'))}" aria-describedby="street-help"`
    : 'aria-hidden="true"';
  return `<div class="market" data-scene="day">
    <div id="street" class="street" ${street}>
      <div id="track" class="track">
        <div id="layer-mountains" class="layer layer-parallax"></div>
        <div id="layer-hills" class="layer layer-parallax"></div>
        <div id="layer-architecture" class="layer"></div>
        <div class="layer tint"></div>
        <div id="layer-lights" class="layer lights"></div>
        <div id="layer-foreground" class="layer foreground"></div>
        <div id="layer-stalls" class="layer stalls"></div>
        <div id="layer-crowd" class="layer crowd"></div>
        <div id="layer-grain" class="layer grain"></div>
      </div>
    </div>
    ${
      controls
        ? `<div class="controls">
      <button id="prev" type="button" class="step" aria-label="${e(t('market.prev'))}">←</button>
      <div class="now"><span class="now-label">${e(t('market.now'))}</span><span id="now-name">${e(t('market.street'))}</span></div>
      <div id="map" class="street-map" aria-hidden="true"><span id="map-window" class="map-window"></span></div>
      <button id="next" type="button" class="step" aria-label="${e(t('market.next'))}">→</button>
    </div>
    <div class="help-row">
      <p id="street-help" class="help">${e(t('market.help'))}</p>
      <div class="scene-switch" role="group" aria-label="${e(t('market.timeOfDay'))}">
        <button type="button" data-scene="day" aria-pressed="true">${e(t('market.day'))}</button>
        <button type="button" data-scene="evening" aria-pressed="false">${e(t('market.evening'))}</button>
      </div>
    </div>`
        : ''
    }
  </div>`;
}

/** The market page: the street, the open chalet below it, and the list of all chalets. */
export function renderMarket({ today }) {
  const lang = getLang();
  const stalls = marketStalls(today);
  return `<header class="page-intro">
    <h1>${e(t('market.title'))}</h1>
    <p class="lead">${e(t('market.intro'))}</p>
  </header>
  <section class="section market-page" aria-label="${e(t('market.street'))}">
    ${streetMarkup()}
    <noscript><p>${e(t('market.noscript'))}</p></noscript>
    <article class="card market-stall" id="market-stall" aria-live="polite" tabindex="-1"><p class="market-choose">${e(t('market.choose'))}</p></article>
  </section>
  <section class="section" aria-labelledby="market-list">
    <h2 id="market-list" class="section-title">${e(t('market.listTitle'))}</h2>
    <ul class="market-list">${stalls.map((b) => `<li><a href="${chaletHref(b.id, lang)}" data-chalet-link="${e(b.id)}">${e(b.name)}</a> <span>${e(t(`businesses.categories.${b.category}`))}</span></li>`).join('')}</ul>
  </section>`;
}

/** Home page: the street in a frame, alive (its crowd walks), the whole frame a link into the market. */
export function marketTeaser(today) {
  const lang = getLang();
  const stalls = marketStalls(today);
  if (!stalls.length) return '';
  return `<section class="section market-teaser" aria-labelledby="home-market">
    <div class="section-head">
      <h2 id="home-market">${e(t('market.homeTitle'))}</h2>
      <a class="section-link" href="${pageHref('market', lang)}">${e(t('market.homeCta'))}<span aria-hidden="true"> →</span></a>
    </div>
    <p class="section-text">${e(t('market.homeText'))}</p>
    <div class="market-preview" id="market-preview">
      ${streetMarkup({ controls: false })}
      <a class="market-preview-link" href="${pageHref('market', lang)}"><span class="market-teaser-cta">${e(t('market.homeCount', { n: stalls.length }))} · ${e(t('market.homeCta'))} →</span></a>
    </div>
  </section>`;
}
