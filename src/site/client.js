/** Entry point of the content pages (home, businesses, history, local life, stories, about). */
import '../styles/main.css';
import '../styles/market.css';
import { detectInitialLang, setLang, onLangChange, getLang, localized, t } from '../i18n/index.js';
import { PLACES, getPlace, MORGES_CENTER } from '../data/places.js';
import { upcomingEvents } from '../data/events.js';
import { calendarDayPanel } from './components.js';
import { initChrome, renderChrome } from './chrome.js';
import { renderMain, homePhotoViewpoints } from './pages.js';
import { placeHref, photoMapHref, pageHref } from './links.js';
import { initCompare, photoMarker, homePhotoCard } from './photos.js';
import { startAnalytics, analyticsOptedOut, setAnalyticsOptOut, browserRefusesTracking } from './analytics.js';
import { ADVENT_DOORS, isOpenable } from '../data/advent.js';
import { todayInMorges } from '../data/events.js';
import { adventDoorContent, adventLockedMessage } from './advent.js';
import { chaletInside } from './market.js';
import { streetShops, isNightAt } from './grandrue.js';
import { ringBell, soundOn, setSound } from './bell.js';
import { editorialSelection } from '../data/businesses.js';
import { escapeHtml } from '../ui/dom.js';
import { marketStalls, stallRecord } from '../data/market.js';

const pageId = document.body.dataset.page;

// Links from the first version pointed to the map at "/#place-id".
if (pageId === 'home' && getPlace(window.location.hash.slice(1))) {
  window.location.replace(placeHref(window.location.hash.slice(1), detectInitialLang(window.location.search)));
}

setLang(detectInitialLang(window.location.search), { persist: false });
initChrome();

/**
 * Inside a shop or a chalet, no pinch-zoom: zooming a 3D room far in makes iPhones (Safari and Chrome)
 * run out of memory and reload the page ("can't open this page"). The photos open full size instead.
 * Only while such a room is open; everywhere else the page zooms as usual.
 */
const roomOpen = () => Boolean(document.querySelector('dialog.chalet-room[open]'));
['gesturestart', 'gesturechange'].forEach((type) =>
  document.addEventListener(type, (event) => { if (roomOpen()) event.preventDefault(); }, { passive: false }),
);
document.addEventListener('touchmove', (event) => { if (event.touches.length > 1 && roomOpen()) event.preventDefault(); }, { passive: false });

let preview = null;
let previewObserver = null;
let photoTimer = null;
let pairTimer = null;

/**
 * Home: the old photos take turns next to the map (every 6 s), each one highlighted on the map.
 * Stops while the pointer or keyboard focus is on it, with the pause button, and never moves for
 * visitors who ask for reduced motion.
 */
function startHomePhotos() {
  const box = document.getElementById('home-photos');
  const viewpoints = homePhotoViewpoints();
  if (!box || viewpoints.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const button = box.querySelector('.home-photos-pause');
  let index = 0;
  let paused = false;
  let hovered = false;
  button.hidden = false;
  const show = (i) => {
    index = (i + viewpoints.length) % viewpoints.length;
    const vp = viewpoints[index];
    box.querySelector('.home-photo').outerHTML = homePhotoCard(vp, photoMapHref(vp.id, getLang()));
    if (preview) preview.select(vp.id);
  };
  // the turns begin once the photos are on screen, so the first one is seen
  const start = () => {
    if (photoTimer) return;
    photoTimer = setInterval(() => {
      if (!paused && !hovered && document.visibilityState === 'visible') show(index + 1);
    }, 6000);
  };
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver((entries) => {
      if (entries.some((en) => en.isIntersecting)) { seen.disconnect(); start(); }
    });
    seen.observe(box);
  } else start();
  box.addEventListener('mouseenter', () => (hovered = true));
  box.addEventListener('mouseleave', () => (hovered = false));
  box.addEventListener('focusin', () => (hovered = true));
  box.addEventListener('focusout', () => (hovered = false));
  button.addEventListener('click', () => {
    paused = !paused;
    button.setAttribute('aria-pressed', String(paused));
    button.textContent = t(paused ? 'home.photosPlay' : 'home.photosPause');
  });
}

/**
 * Photos page: a viewpoint with an old and a recent photo shows them in turn (every 4.5 s, the cards a
 * little apart), with a label. A card waits while the pointer is on it; nothing moves for visitors who
 * ask for reduced motion.
 */
function startPhotoPairs() {
  const cards = [...document.querySelectorAll('[data-vp-alternate]')];
  if (!cards.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const hovered = new Set();
  cards.forEach((card) => {
    card.addEventListener('mouseenter', () => hovered.add(card));
    card.addEventListener('mouseleave', () => hovered.delete(card));
  });
  let tick = 0;
  pairTimer = setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    const card = cards[tick % cards.length];
    tick += 1;
    if (hovered.has(card)) return;
    const now = !card.classList.contains('is-now');
    card.classList.toggle('is-now', now);
    card.querySelector('.vp-alt-then').toggleAttribute('aria-hidden', now);
    card.querySelector('.vp-alt-now').toggleAttribute('aria-hidden', !now);
    const label = card.querySelector('.vp-alt-label');
    label.textContent = now ? label.dataset.now : label.dataset.then;
  }, 4500 / cards.length);
}

/** Home: a small, non-interactive map, loaded only when it scrolls into view. */
function mountMapPreview() {
  const el = document.getElementById('map-preview');
  if (!el) return;
  const start = async () => {
    let mod;
    try {
      mod = await import('../map/map.js');
    } catch (error) {
      console.error('Map preview failed to load', error);
      return;
    }
    if (!mod.isWebGL2Supported() || !document.body.contains(el)) return; // the link to /carte/ stays
    const canvas = document.createElement('div');
    canvas.className = 'map-preview-canvas';
    el.prepend(canvas);
    // the photo map when there are photos, otherwise the places
    const viewpoints = homePhotoViewpoints();
    const items = viewpoints.length ? viewpoints.map(photoMarker) : PLACES;
    const coords = items.filter((p) => p.coordinates).map((p) => p.coordinates);
    preview = mod.createMap(canvas, {
      center: MORGES_CENTER,
      lang: getLang(),
      preview: true,
      bounds: [
        [Math.min(...coords.map((c) => c.lng)), Math.min(...coords.map((c) => c.lat))],
        [Math.max(...coords.map((c) => c.lng)), Math.max(...coords.map((c) => c.lat))],
      ],
      onSelect: (id) => window.location.assign(viewpoints.length ? photoMapHref(id, getLang()) : placeHref(id, getLang())),
      getLabel: (item) => localized(item.name || item.title),
      uiStrings: () => ({}),
    });
    preview.setPlaces(items);
    const shown = document.querySelector('#home-photos .home-photo');
    if (shown) preview.select(shown.dataset.vpId);
    el.classList.add('is-live');
    canvas.dataset.ready = 'true';
  };
  if (!('IntersectionObserver' in window)) {
    start();
    return;
  }
  previewObserver = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        previewObserver.disconnect();
        start();
      }
    },
    { rootMargin: '200px' },
  );
  previewObserver.observe(el);
}

/** Commerces: a thumbnail shows its photo large in the gallery. */
document.addEventListener('click', (event) => {
  const thumb = event.target.closest('[data-gallery-thumb]');
  if (!thumb) return;
  const gallery = thumb.closest('[data-gallery]');
  const img = gallery.querySelector('[data-gallery-stage] img');
  img.src = thumb.dataset.src;
  img.alt = thumb.dataset.alt;
  if (thumb.dataset.width) {
    img.width = Number(thumb.dataset.width);
    img.height = Number(thumb.dataset.height);
  }
  gallery.querySelector('[data-gallery-stage] figcaption').textContent = thumb.dataset.credit;
  gallery.querySelectorAll('[data-gallery-thumb]').forEach((other) => other.setAttribute('aria-pressed', String(other === thumb)));
});

/** Commerces: filter the businesses by type. */
document.addEventListener('click', (event) => {
  const chip = event.target.closest('[data-biz-filter]');
  if (!chip) return;
  const type = chip.dataset.bizFilter;
  document.querySelectorAll('[data-biz-filter]').forEach((c) => {
    c.setAttribute('aria-pressed', String(c === chip));
    c.classList.toggle('is-active', c === chip);
  });
  let shown = 0;
  document.querySelectorAll('.biz-list > .biz-profile').forEach((profile) => {
    const match = !type || profile.dataset.category === type;
    profile.hidden = !match;
    if (match) shown += 1;
  });
  const count = document.querySelector('.biz-count');
  if (count) count.textContent = t(shown === 1 ? 'businesses.countOne' : 'businesses.countOther', { n: shown });
});

/** Legal page: the visitor can turn audience statistics off (or on again) on this device. */
function syncAnalyticsControl() {
  const button = document.querySelector('[data-analytics-toggle]');
  const status = document.querySelector('.analytics-status');
  if (!button || !status) return;
  if (browserRefusesTracking()) {
    button.hidden = true;
    status.textContent = t('legal.analyticsStatusBrowser');
    return;
  }
  const off = analyticsOptedOut();
  button.hidden = false;
  button.textContent = t(off ? 'legal.analyticsTurnOn' : 'legal.analyticsTurnOff');
  status.textContent = t(off ? 'legal.analyticsStatusOff' : 'legal.analyticsStatusOn');
}

/**
 * Local life: a day of the calendar opens the list of its events under its month; again, or "Fermer",
 * closes it. Without JavaScript the day links to its first event.
 */
document.addEventListener('click', (event) => {
  const close = event.target.closest('.cal-close');
  const day = event.target.closest('.cal-day[data-day]');
  if (!close && !day) return;
  const month = (close || day).closest('.cal-month');
  const panel = month && month.querySelector('.cal-panel');
  if (!panel) return;
  const selected = month.querySelector('.cal-day.is-selected');
  const hide = () => {
    panel.hidden = true;
    panel.innerHTML = '';
    if (selected) {
      selected.classList.remove('is-selected');
      selected.removeAttribute('aria-expanded');
    }
  };
  event.preventDefault();
  if (close) {
    hide();
    if (selected) selected.focus();
    return;
  }
  if (day === selected) {
    hide();
    return;
  }
  hide();
  document.querySelectorAll('.cal-day.is-selected').forEach((el) => el.classList.remove('is-selected'));
  document.querySelectorAll('.cal-panel').forEach((el) => {
    el.hidden = true;
    el.innerHTML = '';
  });
  day.classList.add('is-selected');
  day.setAttribute('aria-expanded', 'true');
  panel.innerHTML = calendarDayPanel(day.dataset.day, upcomingEvents());
  panel.hidden = false;
  panel.scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});

document.addEventListener('click', (event) => {
  if (!event.target.closest('[data-analytics-toggle]')) return;
  setAnalyticsOptOut(!analyticsOptedOut());
  syncAnalyticsControl();
});

/** Advent calendar: the doors already opened in this browser (only a look: open doors stay openable anyway). */
const ADVENT_KEY = 'morges-advent-opened';
let adventLinkHandled = false;
function adventOpened() {
  try {
    return JSON.parse(localStorage.getItem(ADVENT_KEY) || '[]').filter(Number.isInteger);
  } catch {
    return [];
  }
}
function rememberOpened(day) {
  try {
    localStorage.setItem(ADVENT_KEY, JSON.stringify([...new Set([...adventOpened(), day])]));
  } catch {
    // private browsing: nothing to remember
  }
}

/** Advent calendar: a door shows its content in the panel below the grid, from its own day only. */
function startAdvent() {
  const grid = document.querySelector('.advent-grid');
  const panel = document.getElementById('advent-panel');
  if (!grid || !panel) return;
  panel.tabIndex = -1;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const open = (day, { scroll = true } = {}) => {
    const door = ADVENT_DOORS.find((d) => d.day === day);
    const button = grid.querySelector(`.advent-door[data-day="${day}"]`);
    if (!door || !button) return;
    grid.querySelectorAll('.advent-door[aria-expanded="true"]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
    if (isOpenable(day, todayInMorges())) {
      panel.innerHTML = adventDoorContent(door);
      panel.dataset.day = String(day);
      button.classList.add('is-open');
      button.setAttribute('aria-expanded', 'true');
      if (!reduced) {
        button.classList.remove('is-opening');
        void button.offsetWidth; // restart the animation
        button.classList.add('is-opening');
      }
      rememberOpened(day);
      history.replaceState(null, '', `#case-${day}`);
    } else {
      panel.innerHTML = adventLockedMessage(day);
      panel.dataset.day = '';
    }
    if (scroll) {
      panel.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      panel.focus({ preventScroll: true });
    }
  };
  grid.addEventListener('click', (event) => {
    const button = event.target.closest('.advent-door');
    if (button) open(Number(button.dataset.day));
  });
  // from a link (Instagram, home page): #case-5 opens door 5, once; after a language change, no scroll
  const fromLink = /^#case-(\d{1,2})$/.exec(window.location.hash);
  if (fromLink) open(Number(fromLink[1]), { scroll: !adventLinkHandled });
  adventLinkHandled = true;
}

/**
 * Market: the illustrated Grand-Rue (src/market/, loaded on demand) with its chalets and its crowd.
 * A chalet opens below the street, with its own address (#chalet-<id>) so a business profile can link
 * to it. On the home page the same street walks by in a frame that leads into the market.
 */
let marketLinkHandled = false;
let marketLoad = null;
const loadMarket = () => (marketLoad ||= import('../market/index.js').then((m) => m.default));

function marketText() {
  const keys = ['openChalet', 'openFree', 'openTitle', 'openSub', 'openBadge', 'endTitle', 'endText', 'temple', 'townHall'];
  return Object.fromEntries(keys.map((k) => [k, t(`market.${k}`)]));
}

/** Draws the street in the current .market; returns the street's handle, or null. */
async function mountMarketStreet({ onOpen = () => {} } = {}) {
  const TH = await loadMarket();
  if (!document.getElementById('street')) return null; // the page changed meanwhile
  TH.TEXT = marketText();
  const stalls = marketStalls(todayInMorges());
  const records = stalls.map((b) => stallRecord(b, { type: t(`businesses.categories.${b.category}`), localize: localized }));
  // the chalets stand in their slots in order; the slots left over stay free ("your business here")
  const plan = TH.STREET.slots.map((_, i) => (i < records.length ? i : null));
  const handle = TH.mountStreet({
    businesses: records,
    plan,
    onOpen: (record) => onOpen(record.id),
    onOpenFree: () => {
      window.location.href = pageHref('contribute', getLang());
    },
  });
  if (handle) TH.mountCrowd({ occupiedSlots: handle.occupiedSlots });
  return handle;
}

/** Sizes the 3D room to its frame: the front opening is the room's own size (as on Front Street Makers). */
function fitRoom(room) {
  const fit = () => {
    const w = room.clientWidth;
    room.style.setProperty('--w', `${w}px`);
    room.style.setProperty('--h', `${room.clientHeight}px`);
    room.style.setProperty('--d', `${Math.round(w * (Number(room.dataset.depth) || 0.95))}px`);
  };
  fit();
  requestAnimationFrame(fit);
  if (window.ResizeObserver) new ResizeObserver(fit).observe(room);
}

/** A chalet's photos, full size, one by one (arrows, keys, swipe). */
let photoViewer = null;
function openPhotoViewer(photos, start) {
  if (!photoViewer) {
    photoViewer = document.createElement('dialog');
    photoViewer.className = 'lightbox';
    document.body.appendChild(photoViewer);
  }
  const box = photoViewer;
  box.setAttribute('aria-label', t('market.photoHint'));
  box.innerHTML = `<button type="button" class="lb-close" aria-label="${t('market.photoClose')}">×</button>
    <figure class="lb-figure"><img class="lb-img" alt="" /><figcaption class="lb-count"></figcaption></figure>
    <button type="button" class="lb-nav lb-prev" aria-label="${t('market.photoPrev')}">‹</button>
    <button type="button" class="lb-nav lb-next" aria-label="${t('market.photoNext')}">›</button>`;
  let index = start;
  const show = (i) => {
    index = (i + photos.length) % photos.length;
    const img = box.querySelector('.lb-img');
    img.src = photos[index].src;
    img.alt = localized(photos[index].alt);
    const credit = photos[index].credit ? ` · © ${photos[index].credit}` : '';
    box.querySelector('.lb-count').textContent = `${index + 1} / ${photos.length}${credit}`;
    box.querySelectorAll('.lb-nav').forEach((btn) => (btn.hidden = photos.length < 2));
  };
  box.querySelector('.lb-close').addEventListener('click', () => box.close());
  box.querySelector('.lb-prev').addEventListener('click', () => show(index - 1));
  box.querySelector('.lb-next').addEventListener('click', () => show(index + 1));
  box.onclick = (event) => event.target === box && box.close();
  box.onkeydown = (event) => {
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  };
  let startX = null;
  box.onpointerdown = (event) => (startX = event.clientX);
  box.onpointerup = (event) => {
    if (startX == null) return;
    const dx = event.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
  };
  show(start);
  if (!box.open) box.showModal();
}

async function startMarket() {
  const dialog = document.getElementById('chalet');
  if (!dialog) return;
  const body = document.getElementById('chalet-body');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stalls = marketStalls(todayInMorges());
  let street = null;
  let current = -1;
  const open = (id) => {
    const index = stalls.findIndex((item) => item.id === id);
    if (index < 0) return;
    const b = stalls[index];
    current = index;
    const look = stallRecord(b, { type: '', localize: localized });
    ['--c0', '--c1', '--c2'].forEach((name, i) => dialog.style.setProperty(name, look.colors[i]));
    body.innerHTML = chaletInside(b);
    dialog.querySelector('#chalet-pos').textContent = `${index + 1} / ${stalls.length}`;
    dialog.querySelector('.chalet-nav').hidden = stalls.length < 2;
    history.replaceState(null, '', `${window.location.search}#chalet-${id}`);
    street?.focusBusiness(id);
    if (!dialog.open) dialog.showModal();
    dialog.querySelector('.dialog-inner').scrollTop = 0;
    const room = body.querySelector('.room');
    if (room) fitRoom(room);
    // the shutters swing open each time a chalet is opened
    dialog.querySelectorAll('.inside-doors').forEach((doors) => doors.remove());
    if (!reduced) {
      dialog.insertAdjacentHTML('beforeend', '<div class="inside-doors" aria-hidden="true"><span class="door l"></span><span class="door r"></span></div>');
      const doors = dialog.querySelector('.inside-doors');
      setTimeout(() => doors.remove(), 1200);
    }
  };
  dialog.querySelector('[data-chalet-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) return dialog.close();
    const step = event.target.closest('[data-chalet-step]');
    if (step) open(stalls[(current + Number(step.dataset.chaletStep) + stalls.length) % stalls.length].id);
    const photo = event.target.closest('[data-photo]');
    if (photo && current >= 0) openPhotoViewer((stalls[current].photos || []).slice(0, 6), Number(photo.dataset.photo));
  });
  dialog.addEventListener('close', () => {
    history.replaceState(null, '', window.location.pathname + window.location.search);
    if (current >= 0) street?.focusBusiness(stalls[current].id);
  });
  // a link to a chalet on this page (the profiles under the street) opens it here
  window.onhashchange = () => {
    const link = /^#chalet-([a-z0-9-]+)$/.exec(window.location.hash);
    if (link && document.getElementById('chalet')) open(link[1]);
  };
  street = await mountMarketStreet({ onOpen: (id) => open(id) });
  const fromLink = /^#chalet-([a-z0-9-]+)$/.exec(window.location.hash);
  if (fromLink && !marketLinkHandled) open(fromLink[1]);
  marketLinkHandled = true;
}

/** Home page: the Grand-Rue's shop fronts (as on /grand-rue/, without its controls), drawn once the frame comes near. */
function startMarketPreview() {
  const frame = document.getElementById('market-preview');
  if (!frame) return;
  const draw = async () => {
    const TH = await loadMarket();
    const root = document.getElementById('home-street');
    if (!root) return; // the page changed meanwhile
    TH.TEXT = marketText();
    const street = TH.mountPromenade({
      root,
      stage: document.getElementById('home-street-stage'),
      shops: streetShops(),
      text: { temple: t('market.temple'), townHall: t('market.townHall'), board: t('promenade.board'), links: {} },
    });
    // the first shops after the Temple, in the middle of the frame
    if (street) street.goTo(0, true);
  };
  const run = () => draw().catch(() => {});
  if (!('IntersectionObserver' in window)) return void run();
  const seen = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    seen.disconnect();
    run();
  }, { rootMargin: '300px' });
  seen.observe(frame);
}

/**
 * "Promenez-vous dans la Grand-Rue": the street is drawn behind the invitation; "Entrer" opens it on the
 * whole screen, where the shop fronts slide along. Going into a shop opens its room (as a chalet of the
 * market), with a link to its page.
 */
let promenade = null;
async function startPromenade() {
  const root = document.getElementById('promenade');
  if (!root) return;
  const TH = await loadMarket();
  if (!root.isConnected) return; // the page changed meanwhile
  TH.TEXT = marketText();
  const shops = streetShops();
  const card = document.getElementById('prom-card');
  const help = root.querySelector('.prom-help');
  const ui = document.getElementById('prom-ui');
  const walkText = card.innerHTML;
  const jump = document.getElementById('prom-jump');
  const peekBox = document.getElementById('prom-peek');
  const lang = getLang();
  // looking in a window: its photos, large, above the street (each one goes into the shop)
  const peekAt = (shop, i) => {
    const photos = shop ? (shop.photos || []).slice(0, 3) : [];
    peekBox.hidden = !photos.length;
    peekBox.innerHTML = photos.map((src, j) => `<button type="button" class="prom-peek-photo" data-shop="${i}" style="--i:${j};--r:${[-3, 2, -1.5][j]}deg" aria-label="${escapeHtml(`${t('promenade.discover')} : ${shop.name}`)}"><img src="${escapeHtml(src)}" alt="" loading="eager" decoding="async"></button>`).join('');
    if (photos.length) help.classList.add('is-gone');
  };
  const show = (shop, i) => {
    card.innerHTML = shop
      ? `<p class="prom-card-type">${escapeHtml(t('promenade.count', { n: i + 1, total: shops.length }))} · ${escapeHtml(shop.type)}</p><p class="prom-card-name">${escapeHtml(shop.name)}</p><button type="button" class="btn prom-card-go" data-shop="${i}">${escapeHtml(t('promenade.discover'))}<span aria-hidden="true"> →</span></button>`
      : walkText;
    card.classList.toggle('is-shop', Boolean(shop));
    if (shop) jump.value = String(i);
  };
  promenade = TH.mountPromenade({
    root,
    stage: document.getElementById('prom-stage'),
    shops,
    text: { temple: t('market.temple'), townHall: t('market.townHall'), board: t('promenade.board'),
      // the Morges.info board announces the agenda; the balloon, the site itself
      links: { board: `${pageHref('life', lang)}#life-agenda`, balloon: pageHref('home', lang) } },
    onFocus: show,
    onPeek: (shop, i) => peekAt(shop, i),
    onDoor: () => ringBell(),
    onOpen: (shop, i) => enterShop(i),
    onLink: (href) => { window.location.href = href; },
  });
  if (!promenade) return;
  // night on the street after sunset (the visitor's clock), or by choice; the shop bell, unless silenced
  const nightBtn = document.getElementById('prom-night'), soundBtn = document.getElementById('prom-sound');
  const setNight = (night) => {
    root.dataset.scene = night ? 'night' : 'day';
    nightBtn.setAttribute('aria-pressed', String(night));
    nightBtn.querySelector('span').textContent = night ? '☀' : '☾';
    const label = t(night ? 'promenade.day' : 'promenade.night');
    nightBtn.setAttribute('aria-label', label);
    nightBtn.title = label;
  };
  let night = isNightAt();
  try { const saved = sessionStorage.getItem('th-street-scene'); if (saved) night = saved === 'night'; } catch { /* the clock decides */ }
  setNight(night);
  nightBtn.addEventListener('click', () => {
    setNight(root.dataset.scene !== 'night');
    try { sessionStorage.setItem('th-street-scene', root.dataset.scene); } catch { /* for this view only */ }
  });
  const showSound = () => {
    const on = soundOn();
    soundBtn.setAttribute('aria-pressed', String(on));
    soundBtn.querySelector('span').textContent = on ? '🔔' : '🔕';
  };
  showSound();
  soundBtn.addEventListener('click', () => { setSound(!soundOn()); showSound(); if (soundOn()) ringBell(); });
  // inside a shop: its room, drawn from the business's own record
  const room = document.getElementById('shop-room');
  const roomBody = document.getElementById('shop-body');
  const records = new Map(editorialSelection().map((b) => [b.id, b]));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let inside = -1;
  const enterShop = (i) => {
    const shop = shops[i], b = shop && records.get(shop.id);
    if (!b) { promenade.leave(); return; }
    inside = i;
    // the shop's own address, as for the market's chalets: it can be copied, shared or bookmarked
    history.replaceState(history.state, '', `${window.location.pathname}${window.location.search}#boutique-${shop.id}`);
    room.style.setProperty('--c0', shop.color);
    roomBody.innerHTML = chaletInside(b, { shop: true });
    room.querySelector('#shop-pos').textContent = `${i + 1} / ${shops.length}`;
    if (!room.open) room.showModal();
    room.querySelector('.dialog-inner').scrollTop = 0;
    const walls = roomBody.querySelector('.room');
    if (walls) fitRoom(walls);
    room.querySelectorAll('.inside-doors').forEach((doors) => doors.remove());
    if (!reduced) {
      room.insertAdjacentHTML('beforeend', '<div class="inside-doors" aria-hidden="true"><span class="door l"></span><span class="door r"></span></div>');
      const doors = room.querySelector('.inside-doors');
      setTimeout(() => doors.remove(), 1200);
    }
  };
  room.querySelector('[data-shop-close]').addEventListener('click', () => room.close());
  room.addEventListener('click', (event) => {
    if (event.target === room) return room.close();
    const stepBtn = event.target.closest('[data-shop-step]');
    if (stepBtn) {
      const j = (inside + Number(stepBtn.dataset.shopStep) + shops.length) % shops.length;
      promenade.goTo(j, true);
      enterShop(j);
    }
    const photo = event.target.closest('[data-photo]');
    if (photo && inside >= 0) openPhotoViewer((records.get(shops[inside].id).photos || []).slice(0, 6), Number(photo.dataset.photo));
  });
  room.addEventListener('close', () => {
    inside = -1;
    if (/^#boutique-/.test(window.location.hash)) history.replaceState(history.state, '', window.location.pathname + window.location.search);
    promenade.leave();
    root.focus({ preventScroll: true });
  });
  card.addEventListener('click', (event) => {
    const go = event.target.closest('[data-shop]');
    if (go) promenade.enter(Number(go.dataset.shop));
  });
  peekBox.addEventListener('click', (event) => {
    const go = event.target.closest('[data-shop]');
    if (go) promenade.enter(Number(go.dataset.shop));
  });
  // the help goes away once the visitor has walked a little
  let helpTimer = 0;
  const hideHelp = () => { clearTimeout(helpTimer); helpTimer = setTimeout(() => help.classList.add('is-gone'), 2500); };
  ['wheel', 'pointerdown', 'keydown'].forEach((type) => root.addEventListener(type, hideHelp, { once: true, passive: true }));
  setTimeout(() => help.classList.add('is-gone'), 9000);
  const open = (on) => {
    root.classList.toggle('is-open', on);
    document.documentElement.classList.toggle('prom-locked', on);
    ui.hidden = !on;
    if (on) {
      root.focus({ preventScroll: true });
      // once the street fills the screen: from its entrance, a first glide to the first shop
      const at = promenade.index;
      requestAnimationFrame(() => requestAnimationFrame(() => promenade.goTo(Math.max(0, at), at >= 0)));
    } else document.getElementById('prom-enter').focus({ preventScroll: true });
  };
  document.getElementById('prom-enter').addEventListener('click', () => open(true));
  document.getElementById('prom-exit').addEventListener('click', () => open(false));
  document.getElementById('prom-prev').addEventListener('click', () => promenade.prev());
  document.getElementById('prom-next').addEventListener('click', () => promenade.next());
  jump.addEventListener('change', () => {
    promenade.goTo(Number(jump.value));
    root.focus({ preventScroll: true });
  });
  root.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && root.classList.contains('is-open')) open(false); });
  // the controls sit above the street: touching them must not walk
  ui.addEventListener('pointerdown', (ev) => ev.stopPropagation());
  // from the home page's picture of the street (…/grand-rue/#promenade): straight into the walk
  if (window.location.hash === '#promenade') {
    history.replaceState(history.state, '', window.location.pathname + window.location.search);
    open(true);
  }
  // a shop's address (…/grand-rue/#boutique-luckycats): the street opens and the visitor goes in
  const goIn = () => {
    const link = /^#boutique-([a-z0-9-]+)$/.exec(window.location.hash);
    const i = link ? shops.findIndex((shop) => shop.id === link[1]) : -1;
    if (i < 0) return;
    if (inside === i) return;
    if (room.open) { promenade.goTo(i, true); enterShop(i); return; }
    promenade.goTo(i, true);
    if (!root.classList.contains('is-open')) open(true); // it keeps the shop just reached
    setTimeout(() => promenade.enter(i), 120);
  };
  window.onhashchange = goIn;
  goIn();
}

function render() {
  if (previewObserver) previewObserver.disconnect();
  clearInterval(photoTimer);
  photoTimer = null;
  clearInterval(pairTimer);
  if (promenade) {
    promenade.destroy();
    promenade = null;
    document.documentElement.classList.remove('prom-locked');
  }
  if (preview) {
    preview.destroy();
    preview = null;
  }
  const heroId = document.querySelector('[data-hero-id]')?.dataset.heroId;
  renderChrome(pageId);
  document.getElementById('main').innerHTML = renderMain(pageId, { heroId, opened: pageId === 'advent' ? adventOpened() : undefined });
  if (pageId === 'home') {
    mountMapPreview();
    startHomePhotos();
  }
  if (pageId === 'photos') startPhotoPairs();
  if (pageId === 'advent') startAdvent();
  if (pageId === 'market') startMarket();
  if (pageId === 'grandrue') startPromenade().catch(() => {});
  if (pageId === 'home') startMarketPreview();
  if (pageId === 'legal') syncAnalyticsControl();
  const filters = document.querySelector('.biz-filters');
  if (filters) filters.hidden = false;
}

onLangChange(render);
render();
initCompare();
startAnalytics();

// Content is re-rendered after load: honour #anchors (e.g. a story) once it is in place.
const anchor = window.location.hash.slice(1);
// from the home page's calendar: #jour-2026-12-05 opens that day
const dayLink = /^jour-(\d{4}-\d{2}-\d{2})$/.exec(anchor);
const dayTile = dayLink && document.querySelector(`.cal-day[data-day="${dayLink[1]}"]`);
if (dayTile) {
  dayTile.click();
  dayTile.scrollIntoView({ block: 'center' });
} else if (anchor) document.getElementById(anchor)?.scrollIntoView();
