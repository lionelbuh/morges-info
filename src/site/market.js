/**
 * The market of Morges.info (/marche/): the illustrated Grand-Rue with a chalet for each business, and its
 * framed view on the home page. The street itself is drawn in the browser by src/market/ (adapted from the
 * Front Street Makers market, same owner); here are its markup and the panel of an opened chalet.
 */
import { t, getLang, localized } from '../i18n/index.js';
import { escapeHtml as e } from '../ui/dom.js';
import { marketStalls, stallProducts } from '../data/market.js';
import { pageHref, businessPageHref } from './links.js';
import { businessActions, textBlock } from './components.js';
import { furnishedStyle, furnishedRoom } from './shop-interiors.js';
import { streetShops } from './grandrue.js';

/** The frames that hang on the walls of a chalet: back, left, right (as on Front Street Makers). */
const WALLS_FOR = { 1: 'B', 2: 'BB', 3: 'BLR', 4: 'BBLR', 5: 'BBLLR', 6: 'BBLLRR' };

/** The shopkeeper behind the counter: a drawing, never a portrait of the real person. */
const KEEPER = `<svg class="room-maker" viewBox="0 0 100 150" aria-hidden="true"><path d="M22,150 v-46 q0,-22 28,-24 q28,2 28,24 v46 Z" fill="#f4efe4" stroke="#33261d" stroke-width="2.4"/><path d="M34,150 v-50 h32 v50 Z" fill="var(--c0)" stroke="#33261d" stroke-width="2.4"/><path d="M38,88 q12,10 24,0" fill="none" stroke="#33261d" stroke-width="2.2"/><path d="M24,104 q-8,18 -2,34" fill="none" stroke="#f4efe4" stroke-width="11" stroke-linecap="round"/><path d="M24,104 q-8,18 -2,34" fill="none" stroke="#33261d" stroke-width="2.4" stroke-linecap="round" opacity=".55"/><g class="room-wave"><path d="M76,102 q14,-14 12,-34" fill="none" stroke="#f4efe4" stroke-width="11" stroke-linecap="round"/><circle cx="88" cy="64" r="7" fill="#d9a27a" stroke="#33261d" stroke-width="2.2"/></g><circle cx="50" cy="50" r="24" fill="#d9a27a" stroke="#33261d" stroke-width="2.4"/><path d="M26,48 q0,-26 24,-26 q24,0 24,24 q-6,-8 -14,-8 q-4,-6 -10,-4 q-6,-4 -12,2 q-6,0 -12,12 Z" fill="#5a3d29" stroke="#33261d" stroke-width="2.2"/><circle cx="41" cy="52" r="2.6" fill="#2a2420"/><circle cx="59" cy="52" r="2.6" fill="#2a2420"/><circle cx="36" cy="60" r="4.2" fill="#ec8b7b" opacity=".5"/><circle cx="64" cy="60" r="4.2" fill="#ec8b7b" opacity=".5"/><path d="M43,62 q7,7 14,0" fill="none" stroke="#2a2420" stroke-width="2.2" stroke-linecap="round"/></svg>`;
const PLANT = (side) =>
  `<svg class="room-plant ${side}" viewBox="0 0 60 70" aria-hidden="true"><path d="M14,40 h32 l-4,28 h-24 Z" fill="#b8643f" stroke="#5e4430" stroke-width="2"/><path d="M30,40 q-18,-10 -16,-30 q14,6 16,30 Z M30,40 q18,-10 16,-30 q-14,6 -16,30 Z M30,40 q-2,-22 0,-36 q4,16 0,36 Z" fill="#6f9a5a" stroke="#3f5b33" stroke-width="1.6"/></svg>`;
const LANTERN = `<div class="room-lantern" aria-hidden="true"><span class="rl-cord"></span><svg viewBox="0 0 40 56"><path d="M12,8 h16 l4,8 h-24 Z" fill="#3a3632"/><rect x="9" y="16" width="22" height="30" rx="4" fill="#ffe2a3" stroke="#3a3632" stroke-width="3"/><path d="M20,16 v30 M9,31 h22" stroke="#3a3632" stroke-width="2"/><path d="M10,46 h20 l-3,6 h-14 Z" fill="#3a3632"/></svg><span class="rl-glow"></span></div>`;
const CRATE = `<svg class="room-crate" viewBox="0 0 80 70" aria-hidden="true"><rect x="4" y="20" width="72" height="48" fill="#a9794e" stroke="#5e4430" stroke-width="3"/><path d="M4,36 h72 M4,52 h72" stroke="#5e4430" stroke-width="2"/><rect x="14" y="4" width="52" height="18" fill="#c59b6a" stroke="#5e4430" stroke-width="3"/></svg>`;

/* Inside a shop of the Grand-Rue (/grand-rue/): plastered walls on a wooden panelling, shelves, a till on
   the counter, an old tiled floor, a window on the street with the Temple at its end. Drawings, never a
   picture of the real shop. */
const TILL = `<svg class="room-till" viewBox="0 0 90 80" aria-hidden="true"><path d="M10,76 h70 l-6,-30 h-58 Z" fill="#7a5638" stroke="#3b2a1e" stroke-width="3"/><rect x="18" y="18" width="54" height="30" rx="4" fill="#c9a24a" stroke="#3b2a1e" stroke-width="3"/><rect x="26" y="4" width="38" height="16" rx="3" fill="#2f3431" stroke="#3b2a1e" stroke-width="3"/><path d="M32,12 h8 M46,12 h12" stroke="#ffd27a" stroke-width="3"/><path d="M24,28 h42 M24,38 h42 M36,22 v22 M52,22 v22" stroke="#3b2a1e" stroke-width="2" opacity=".55"/></svg>`;
const SHELVES = `<div class="room-shelves" aria-hidden="true">${[0, 1, 2]
  .map((r) => `<span class="rs-row">${[0, 1, 2, 3, 4, 5].map((i) => `<i class="rs-item k${(r * 7 + i * 3) % 5}"></i>`).join('')}</span>`)
  .join('')}</div>`;
const STREET_WINDOW = `<svg class="room-window" viewBox="0 0 120 150" aria-hidden="true"><rect x="4" y="4" width="112" height="142" rx="4" fill="#d9e8f0" stroke="#5e4430" stroke-width="8"/><path d="M8,96 L46,74 V20 L56,14 V74 L64,74 V14 L74,20 V74 L112,96 Z" fill="#e9dcc0" opacity=".9"/><path d="M50,74 V40 l5,-14 5,14 V74 Z" fill="#efe6d2" stroke="#8a7a62" stroke-width="1.4"/><circle cx="55" cy="46" r="3" fill="#8a7a62"/><path d="M8,96 L46,74 H64 L112,96 V142 H8 Z" fill="#cbbda3"/><path d="M60,4 V146 M4,78 H116" stroke="#5e4430" stroke-width="5"/></svg>`;

/** One photo in its frame; a click shows it full size (src/site/client.js). */
function framedPhoto(photo, i, total) {
  return `<figure class="photo"><button type="button" class="photo-open" data-photo="${i}" aria-label="${e(t('businesses.showPhoto', { n: i + 1, total }))}"><img src="${e(photo.src)}" alt="${e(localized(photo.alt))}" loading="lazy" decoding="async" /></button></figure>`;
}

/**
 * Inside a chalet, as on Front Street Makers: a little wooden room with the business's photos framed on
 * its walls, the shopkeeper behind the counter, the story pinned on a note, what it offers on a
 * chalkboard and the ways to reach it on the counter. Everything comes from the business's own data.
 */
export function chaletInside(b, { shop = false } = {}) {
  const lang = getLang();
  const photos = (b.photos || []).slice(0, 6);
  const plan = WALLS_FOR[photos.length] || '';
  const wall = { B: [], L: [], R: [] };
  photos.forEach((photo, i) => wall[plan[i]].push(framedPhoto(photo, i, photos.length)));
  const credits = [...new Set(photos.map((photo) => photo.credit).filter(Boolean))];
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
  const hours = b.openingHours ? [].concat(localized(b.openingHours.text)).map(e).join('<br />') : '';
  const board = [
    services ? `<div><h3 class="board-title">${e(t('businesses.services'))}</h3><ul class="board-list">${services}</ul></div>` : '',
    hours ? `<div><h3 class="board-title">${e(t('common.hours'))}</h3><p>${hours}</p></div>` : '',
    b.address ? `<div><h3 class="board-title">${e(t('common.address'))}</h3><p>${e(b.address)}</p></div>` : '',
  ].join('');
  // the shop's own links (call, e-mail, website, Instagram, directions): in a shop, right under its name
  const counter = `<div class="inside-counter">
      ${businessActions(b, { chalet: false })}
      <p class="booth-actions"><a class="btn" href="${businessPageHref(b.id, lang)}">${e(t('market.profile'))}<span aria-hidden="true"> →</span></a></p>
    </div>`;
  const style = shop && photos.length ? furnishedStyle(b) : null;
  const room = style
    ? furnishedRoom(b, style, {
        photos,
        photo: (i) => framedPhoto(photos[i], i, photos.length),
        keeper: KEEPER,
        label: t('businesses.photosOf', { name: b.name }),
        windowSvg: STREET_WINDOW,
        lantern: LANTERN,
      })
    : '';
  return `<div class="booth" data-booth="${e(b.id)}">
    ${
      photos.length
        ? `${room || `<div class="room${shop ? ' is-shop' : ''}" aria-label="${e(t('businesses.photosOf', { name: b.name }))}" role="group">
      <div class="room-box">
        <div class="room-wall room-back">${shop ? SHELVES : ''}<div class="room-hang">${wall.B.join('')}</div>${KEEPER}<div class="room-counter"><span class="room-sign">${e(b.name)}</span>${shop ? TILL : ''}</div>${PLANT('l')}${PLANT('r')}</div>
        <div class="room-wall room-left">${shop ? STREET_WINDOW : ''}<div class="room-hang">${wall.L.join('')}</div></div>
        <div class="room-wall room-right"><div class="room-hang">${wall.R.join('')}</div></div>
        <div class="room-floor"></div><div class="room-ceiling"></div>${LANTERN}${shop ? '' : CRATE}
      </div>
    </div>`}
    <p class="inside-hint">${e(t('market.photoHint'))}${credits.length ? ` · ${e(t('common.photoCredit', { credit: credits.map((c) => `© ${c}`).join(', ') }))}` : ''}</p>`
        : ''
    }
    <div class="inside-head">
      <p class="inside-type">${e(t(`businesses.categories.${b.category}`))}</p>
      <h2 id="chalet-title" class="booth-name">${e(b.name)}</h2>
      ${b.person ? `<p class="inside-type">${e(b.person)}</p>` : ''}
    </div>
    ${shop ? counter : ''}
    <div class="inside-note">${textBlock(b.description, { className: 'inside-story' })}</div>
    ${goods ? `<section class="inside-shelf"><h3>${e(t(shop ? 'promenade.products' : 'market.products'))}</h3><ul class="booth-products">${goods}</ul></section>` : ''}
    ${board ? `<div class="inside-board">${board}</div>` : ''}
    ${shop ? '' : counter}
  </div>`;
}

/** The chalet's room opens as a dialog over the street; its address is #chalet-<id>. The way back stays in view while the room scrolls. */
function chaletDialog() {
  return `<dialog id="chalet" class="chalet-room" aria-labelledby="chalet-title">
    <button type="button" class="chalet-close" data-chalet-close>${e(t('market.back'))}</button>
    <div class="dialog-inner">
      <div class="inside-awning" aria-hidden="true"></div>
      <div id="chalet-body"></div>
      <nav class="chalet-nav" aria-label="${e(t('market.browse'))}">
        <button type="button" data-chalet-step="-1">← ${e(t('market.prevChalet'))}</button>
        <span id="chalet-pos"></span>
        <button type="button" data-chalet-step="1">${e(t('market.nextChalet'))} →</button>
      </nav>
    </div>
  </dialog>`;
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

/** The market page: the street and the room of a chalet (opened over it); the profiles follow (pages.js). */
export function renderMarket() {
  return `<header class="page-intro">
    <h1>${e(t('market.title'))}</h1>
    <p class="lead">${e(t('market.intro'))}</p>
  </header>
  <section class="section market-page" aria-label="${e(t('market.street'))}">
    ${streetMarkup()}
    <noscript><p>${e(t('market.noscript'))}</p></noscript>
    ${chaletDialog()}
  </section>`;
}

/** Home page: the Grand-Rue's shop fronts, alive (passers-by, musicians); a touch anywhere on the
 *  picture opens the walk along the Grand-Rue's shops at once. */
export function marketTeaser(today) {
  const lang = getLang();
  const stalls = marketStalls(today);
  if (!stalls.length) return '';
  return `<section class="section market-teaser" aria-labelledby="home-market">
    <div class="section-head">
      <h2 id="home-market">${e(t('market.homeTitle'))}</h2>
      <a class="section-link" href="${pageHref('grandrue', lang)}#promenade">${e(t('market.homeCta'))}<span aria-hidden="true"> →</span></a>
    </div>
    <p class="section-text">${e(t('market.homeText'))} <strong>${e(t('market.homeCount', { n: streetShops().length }))}.</strong></p>
    <a class="market-preview" id="market-preview" href="${pageHref('grandrue', lang)}#promenade" aria-label="${e(t('promenade.enter'))}">
      <span class="market home-street" id="home-street" data-scene="day" aria-hidden="true">
        <span class="prom-view"><span class="prom-stage" id="home-street-stage"></span></span>
      </span>
      <span class="market-walkin">${e(t('market.walkIn'))} <span aria-hidden="true">→</span></span>
    </a>
  </section>`;
}
