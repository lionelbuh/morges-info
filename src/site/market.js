/**
 * The market of Morges.info: an illustrated Rue du Marché with a wooden chalet for each business
 * (/marche/), and its small drawing on the home page. The drawings are original, made for Morges.info;
 * the businesses' own data fill the chalets (src/data/market.js). src/site/client.js opens a chalet.
 */
import { t, getLang, localized } from '../i18n/index.js';
import { escapeHtml as e } from '../ui/dom.js';
import { marketStalls, stallProducts, STALL_COLOURS } from '../data/market.js';
import { pageHref, businessPageHref } from './links.js';
import { businessGallery, textBlock } from './components.js';

const colour = (b) => STALL_COLOURS[b.category] || '#2f5d6e';

/** The houses of the old town behind the stalls, the garland and the cobbles (decor only). */
export function streetBackdrop(id = 'street') {
  const houses = [
    ['#e9d8b4', 150, '#5b7a5e'],
    ['#d9b8a0', 190, '#2f5d6e'],
    ['#c9d6c1', 165, '#7a4e3a'],
    ['#e7c9a9', 205, '#5b7a5e'],
    ['#d2d9e0', 175, '#7a4e3a'],
    ['#ecd9c6', 195, '#2f5d6e'],
    ['#cfb7a5', 160, '#5b7a5e'],
    ['#e3d3a8', 185, '#7a4e3a'],
  ];
  let x = 0;
  const facades = houses
    .map(([fill, h, shutter], i) => {
      const w = 150;
      const top = 300 - h;
      const windows = [0, 1, 2]
        .map((c) =>
          [0, 1]
            .filter((r) => top + 40 + r * 58 < 240)
            .map((r) => {
              const wx = x + 22 + c * 42;
              const wy = top + 40 + r * 58;
              return `<rect x="${wx}" y="${wy}" width="22" height="32" fill="#41505a"/><rect x="${wx - 7}" y="${wy}" width="7" height="32" fill="${shutter}"/><rect x="${wx + 22}" y="${wy}" width="7" height="32" fill="${shutter}"/>`;
            })
            .join(''),
        )
        .join('');
      const roof = i % 3 === 1
        ? `<path d="M${x - 4} ${top} L${x + w / 2} ${top - 46} L${x + w + 4} ${top} Z" fill="#7b4a36"/>`
        : `<path d="M${x - 4} ${top} L${x + 18} ${top - 30} L${x + w - 18} ${top - 30} L${x + w + 4} ${top} Z" fill="#6b3f2e"/>`;
      const arcade = `<path d="M${x + 16} 300 V262 a29 29 0 0 1 58 0 V300 Z M${x + 80} 300 V262 a29 29 0 0 1 58 0 V300 Z" fill="#8f7d66" opacity=".55"/>`;
      const house = `<rect x="${x}" y="${top}" width="${w}" height="${300 - top}" fill="${fill}"/>${roof}${windows}${arcade}`;
      x += w;
      return house;
    })
    .join('');
  // a garland of lights between the houses
  let garland = 'M0 118';
  for (let gx = 0; gx <= 1200; gx += 100) garland += ` Q${gx + 50} 150 ${gx + 100} 118`;
  const bulbs = Array.from({ length: 24 }, (_, i) => {
    const bx = 25 + i * 50;
    const by = 118 + (i % 2 ? 0 : 23);
    return `<circle cx="${bx}" cy="${by}" r="5" fill="${['#f6d27a', '#f2a65a', '#fff4c8'][i % 3]}"/>`;
  }).join('');
  const cobbles = Array.from({ length: 70 }, (_, i) => `<ellipse cx="${(i * 97) % 1200}" cy="${312 + ((i * 37) % 96)}" rx="${14 + (i % 4) * 3}" ry="6" fill="#a8977f" opacity=".45"/>`).join('');
  return `<svg class="street-backdrop" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
    <defs><linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe1ea"/><stop offset="1" stop-color="#f3e6cf"/></linearGradient></defs>
    <rect width="1200" height="420" fill="url(#${id}-sky)"/>
    <path d="M0 150 L120 92 L230 140 L360 70 L470 132 L600 84 L720 140 L850 76 L980 136 L1100 90 L1200 128 V300 H0 Z" fill="#b9cad3" opacity=".7"/>
    ${facades}
    <path d="${garland}" fill="none" stroke="#3a3a3a" stroke-width="2"/>${bulbs}
    <rect y="300" width="1200" height="120" fill="#c9bba4"/>${cobbles}
  </svg>`;
}

/** A wooden chalet (drawing only; the name, the photo and the colour come from the business). */
export function chaletArt(fill = '#2f5d6e') {
  const stripes = Array.from({ length: 8 }, (_, i) => `<path d="M${14 + i * 21.5} 98 h21.5 v18 a10.75 10.75 0 0 1 -21.5 0 Z" fill="${i % 2 ? '#fbf8f2' : fill}"/>`).join('');
  const planks = Array.from({ length: 9 }, (_, i) => `<path d="M${22 + i * 19} 118 V226" stroke="#8a5a32" stroke-width="2" opacity=".45"/>`).join('');
  return `<svg class="chalet-art" viewBox="0 0 200 236" aria-hidden="true" focusable="false">
    <path d="M-2 74 L100 6 L202 74 Z" fill="#6b4426"/>
    <path d="M10 70 L100 14 L190 70 Z" fill="#c8925a"/>
    <path d="M100 14 V70 M70 33 V70 M130 33 V70 M40 52 V70 M160 52 V70" stroke="#8a5a32" stroke-width="2" opacity=".5"/>
    <rect x="14" y="70" width="172" height="156" fill="#b57a45"/>
    ${planks}
    <rect x="24" y="56" width="152" height="40" rx="5" fill="#fbf3e2" stroke="${fill}" stroke-width="4"/>
    ${stripes}
    <rect x="30" y="126" width="140" height="66" rx="3" fill="#3a2a1c"/>
    <rect x="20" y="190" width="160" height="14" rx="3" fill="#7c4f2c"/>
    <rect x="24" y="204" width="10" height="28" fill="#6b4426"/><rect x="166" y="204" width="10" height="28" fill="#6b4426"/>
  </svg>`;
}

/** One chalet in the street: a link to itself (#chalet-<id>), opened in place by client.js. */
function chalet(b) {
  const photo = (b.photos || [])[0];
  return `<li class="chalet-slot">
    <a class="chalet" id="stall-${e(b.id)}" href="#chalet-${e(b.id)}" data-chalet="${e(b.id)}" style="--stall:${colour(b)}" aria-controls="market-stall" aria-label="${e(t('market.visit', { name: b.name }))}">
      ${chaletArt(colour(b))}
      ${photo ? `<img class="chalet-photo" src="${e(photo.src)}" alt="" loading="lazy" decoding="async" />` : ''}
      <span class="chalet-name">${e(b.name)}</span>
    </a>
    <span class="chalet-kind">${e(t(`businesses.categories.${b.category}`))}</span>
  </li>`;
}

/** What a chalet shows once opened: the business's photos and words, its products if it sent any. */
export function marketStall(b) {
  const lang = getLang();
  const products = stallProducts(b);
  const services = (b.services || []).map((sv) => `<li><strong>${e(localized(sv.title))}</strong> ${e(localized(sv.text))}</li>`).join('');
  const goods = products
    .map(
      (item) => `<li class="stall-product">
        ${item.photo ? `<img src="${e(item.photo.src)}" alt="${e(localized(item.photo.alt))}" width="${item.photo.width}" height="${item.photo.height}" loading="lazy" decoding="async" />` : ''}
        <span class="stall-product-name">${e(localized(item.name))}</span>
        ${item.price ? `<span class="stall-product-price">${e(item.price)}</span>` : ''}
      </li>`,
    )
    .join('');
  return `<div class="stall" data-stall="${e(b.id)}" style="--stall:${colour(b)}">
    <div class="stall-gallery">${businessGallery(b)}</div>
    <div class="stall-info">
      <p class="biz-category">${e(t(`businesses.categories.${b.category}`))}</p>
      <h2 class="stall-name">${e(b.name)}</h2>
      ${b.person ? `<p class="biz-person">${e(b.person)}</p>` : ''}
      ${textBlock(b.description, { className: 'biz-lead' })}
      ${goods ? `<h3 class="stall-title">${e(t('market.products'))}</h3><ul class="stall-products">${goods}</ul>` : ''}
      ${services ? `<h3 class="stall-title">${e(t('businesses.services'))}</h3><ul class="stall-services">${services}</ul>` : ''}
      ${b.openingHours ? `<p class="biz-where"><span class="biz-where-label">${e(t('common.hours'))}</span> ${[].concat(localized(b.openingHours.text)).map(e).join('<br />')}</p>` : ''}
      ${b.address ? `<p class="biz-where"><span class="biz-where-label">${e(t('common.address'))}</span> ${e(b.address)}</p>` : ''}
      <p class="stall-actions">
        <a class="btn" href="${businessPageHref(b.id, lang)}">${e(t('market.profile'))}<span aria-hidden="true"> →</span></a>
        <a class="btn btn-ghost" href="#chalet-${e(b.id)}" data-back-to-street>${e(t('market.back'))}</a>
      </p>
    </div>
  </div>`;
}

/** The market page: the street with its chalets, the open chalet below, and the list of all chalets. */
export function renderMarket({ today }) {
  const lang = getLang();
  const stalls = marketStalls(today);
  return `<header class="page-intro">
    <h1>${e(t('market.title'))}</h1>
    <p class="lead">${e(t('market.intro'))}</p>
  </header>
  <section class="section market" aria-label="${e(t('market.street'))}">
    <div class="market-street">
      ${streetBackdrop('market-street')}
      <p class="street-sign"><span>${e(t('market.street'))}</span></p>
      <ul class="market-track" id="market-track">${stalls.map(chalet).join('')}</ul>
      <button type="button" class="market-arrow market-arrow--prev" data-market-step="-1" aria-controls="market-track" hidden><span aria-hidden="true">←</span><span class="visually-hidden">${e(t('market.prev'))}</span></button>
      <button type="button" class="market-arrow market-arrow--next" data-market-step="1" aria-controls="market-track" hidden><span aria-hidden="true">→</span><span class="visually-hidden">${e(t('market.next'))}</span></button>
    </div>
    <p class="market-hint">${e(t('market.scroll'))}</p>
    <article class="card market-stall" id="market-stall" aria-live="polite" tabindex="-1"><p class="market-choose">${e(t('market.choose'))}</p></article>
  </section>
  <section class="section" aria-labelledby="market-list">
    <h2 id="market-list" class="section-title">${e(t('market.listTitle'))}</h2>
    <ul class="market-list">${stalls.map((b) => `<li><a href="${businessPageHref(b.id, lang)}">${e(b.name)}</a> <span>${e(t(`businesses.categories.${b.category}`))}</span></li>`).join('')}</ul>
  </section>`;
}

/** Home page: a small drawing of the street, the whole drawing a link into the market. */
export function marketTeaser(today) {
  const lang = getLang();
  const stalls = marketStalls(today);
  if (!stalls.length) return '';
  const shown = stalls.slice(0, 5);
  const chalets = shown
    .map((b, i) => `<g transform="translate(${80 + i * 216} 196) scale(.9)">${chaletArt(colour(b)).replace('<svg class="chalet-art" viewBox="0 0 200 236" aria-hidden="true" focusable="false">', '<svg width="200" height="236" viewBox="0 0 200 236">')}<text x="100" y="82" text-anchor="middle" font-family="Georgia, serif" font-size="${b.name.length > 16 ? 13 : 16}" font-weight="700" fill="#1c1b19">${e(b.name)}</text></g>`)
    .join('');
  return `<section class="section market-teaser" aria-labelledby="home-market">
    <div class="section-head">
      <h2 id="home-market">${e(t('market.homeTitle'))}</h2>
      <a class="section-link" href="${pageHref('market', lang)}">${e(t('market.homeCta'))}<span aria-hidden="true"> →</span></a>
    </div>
    <p class="section-text">${e(t('market.homeText'))}</p>
    <a class="market-teaser-link" href="${pageHref('market', lang)}" aria-label="${e(t('market.homeCta'))}">
      <svg class="market-teaser-art" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" role="img" aria-hidden="true" focusable="false">
        ${streetBackdrop('teaser').replace(/<svg[^>]*>/, '<svg width="1200" height="420" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice">')}
        <g transform="translate(470 18)"><rect width="260" height="54" rx="6" fill="#1f4f9a" stroke="#fff" stroke-width="4"/><text x="130" y="36" text-anchor="middle" font-family="system-ui, sans-serif" font-size="26" font-weight="700" fill="#fff">${e(t('market.street'))}</text></g>
        ${chalets}
      </svg>
      <span class="market-teaser-cta">${e(t('market.homeCount', { n: stalls.length }))} · ${e(t('market.homeCta'))} →</span>
    </a>
  </section>`;
}
