/*
 * PROMENADE — a stroll along the Grand-Rue of Morges, as one long illustrated panorama.
 *
 * The town houses stand side by side, seen from the pavement opposite; each business presented on
 * Morges.info has its shop on the ground floor of one of them: a painted sign band with its name above
 * the window, an awning in its colour, a wrought-iron hanging sign, and its own photos in the window.
 * Other houses, the Hôtel de Ville and a fountain sit between the shops, and the Temple closes the street.
 * The look is an original drawing inspired by the old town of Morges (the houses of scene.js), never
 * a copy of a real shop front, logo or sign.
 *
 * Light 2.5D: the street scrolls sideways (the browser's own scrolling, which stops at each shop), the
 * clouds drift behind more slowly, and the passers-by stand at different depths on the pavement, some of
 * them coming towards you or walking away. Nothing is in 3D, so it stays smooth on any phone; shops, signs,
 * the Morges.info board and the balloon are plain links.
 *
 *   TH.mountPromenade({ root, stage, shops, text, onFocus })
 *     shops     [{ id, name, category, type, href, color, photos }] in their order along the street
 *     text      { temple, townHall, board, links: { board, balloon } }
 *     onFocus   (shop, index) called when the shop in the middle of the view changes
 *   returns { next(), prev(), goTo(i), destroy(), get index(), count }
 */
(function () {
  'use strict';
  const TH = (window.TH = window.TH || {});
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // the panorama, in drawing units: from the sky (Y0) to the front edge of the pavement (Y1)
  const Y0 = -230, Y1 = 700;
  const VB_TOP = -140, VB_H = 630; // a house drawing: its roof above, the pavement at K.BASE
  const SIGN_W = 300, SIGN_H = 190, SIGN_K = 0.46;

  // small original pictograms for the hanging signs, by category
  const ICONS = {
    health: '<path d="M0,-14 C14,-10 16,6 0,14 C-16,6 -14,-10 0,-14 Z M0,-10 V12" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',
    food: '<path d="M-11,-4 h18 l-3,16 h-12 z M7,-1 q8,0 6,7 q-2,4 -7,4" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M-5,-9 q-3,-4 0,-8 M2,-9 q-3,-4 0,-8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    grocery: '<path d="M-14,-2 h28 l-4,15 h-20 z M-8,-2 l5,-11 M8,-2 l-5,-11 M-6,4 v6 M0,4 v6 M6,4 v6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>',
    shops: '<path d="M-12,-5 h24 l-2,19 h-20 z M-6,-5 v-3 q0,-7 6,-7 q6,0 6,7 v3" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',
    services: '<circle cx="-6" cy="0" r="7" fill="none" stroke="currentColor" stroke-width="3"/><path d="M1,0 h14 v6 M10,0 v5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    animals: '<g fill="currentColor"><ellipse cx="0" cy="6" rx="7" ry="6"/><circle cx="-9" cy="-3" r="3.4"/><circle cx="9" cy="-3" r="3.4"/><circle cx="-4" cy="-10" r="3.4"/><circle cx="4" cy="-10" r="3.4"/></g>',
  };

  // the houses' looks, picked from the shop's name so that a shop keeps its house from one visit to the next
  const COLORS = ['#e9d8b0', '#e2b79a', '#cfd6c3', '#f0e3c4', '#e8c9bf', '#ecd59c', '#d9c3a5', '#dfe3df', '#f2e6cf', '#cdd8de'];
  const hash = (str) => { let h = 2166136261; for (const ch of String(str)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };

  TH.mountPromenade = function mountPromenade({ root, stage, shops = [], text = {}, onFocus = () => {} } = {}) {
    if (!root || !stage || !TH.SCENE_KIT) return null;
    const K = TH.SCENE_KIT;
    const { n, rect, line, circ } = K;
    const S = K.SHUTTERS;
    const links = text.links || {};
    const svg = (vb, body) => `<svg viewBox="${vb}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`;
    // every piece of the street is placed in drawing units; CSS turns them into pixels (--k px per unit)
    const at = (x, y, w, h, more = '') => `style="--x:${n(x)};--y:${n(y - Y0)};--w:${n(w)};--h:${n(h)}${more}"`;

    /* ---------- the row of houses ---------- */
    let x = 0, html = '', front = '';
    const stops = [];
    function filler(i) {
      const hsh = hash(`f-${i}`), w = 290 + (hsh % 5) * 14;
      K.resetLights();
      html += `<div class="pano-item pano-house" ${at(x, VB_TOP, w, VB_H)}>${svg(`0 ${VB_TOP} ${w} ${VB_H}`, K.grandRueHouse(0, w, {
        color: COLORS[hsh % COLORS.length], floors: 3 + (hsh % 2), shutter: S[hsh % S.length],
        arches: hsh % 3 === 0 ? 2 + (hsh % 2) : 0, awning: hsh % 3 === 1 ? [['#7c2d2a', '#2f5d6e', '#5c7f48', '#6b2d45'][hsh % 4], '#efe3c8'] : null,
      }) + rect(0, K.BASE, w, 20, 'class="promenade"'))}</div>`;
      x += w;
    }
    /* A shop on the ground floor: a large display window (the business's own photos, see fillWindow),
       a door, an awning in its colour and its name painted above. */
    const SHOP_H = 118, WIN_TOP = 30, WIN_BOTTOM = 20;
    function shopFront(w, o) {
      const top = K.BASE - SHOP_H, b = o.shop;
      const wx = 16, ww = w - 100, wy = top + WIN_TOP, wh = SHOP_H - WIN_TOP - WIN_BOTTOM;
      let f = rect(0, top - 10, w, SHOP_H + 10, `fill="${K.shade(o.color, -0.1)}"`);
      f += rect(0, top - 10, w, 10, `fill="${K.MOLASSE}"`);
      f += rect(wx - 6, wy - 6, ww + 12, wh + 12, `fill="${K.MOLASSE}"`);
      f += rect(wx, wy, ww, wh, 'fill="#3a4448"');
      f += `<g class="vit" data-x="${wx}" data-y="${wy}" data-w="${ww}" data-h="${wh}"></g>`;
      f += `<path d="M${wx + 10},${wy + wh} L${n(wx + ww * 0.42)},${wy} H${n(wx + ww * 0.52)} L${wx + 34},${wy + wh} Z" fill="#fff" opacity=".1"/>`;
      f += rect(wx - 6, K.BASE - WIN_BOTTOM, ww + 12, WIN_BOTTOM, `fill="${K.shade(o.color, -0.28)}"`);
      const dx = w - 72;
      f += rect(dx - 6, top + 18, 60, SHOP_H - 18, `fill="${K.MOLASSE}"`);
      f += rect(dx, top + 24, 48, SHOP_H - 24, `fill="${K.shade(b.color, -0.35)}"`);
      f += rect(dx + 8, top + 32, 32, 40, 'fill="#3a4448"') + circ(dx + 40, top + 84, 2.6, 'fill="#e9c46a"');
      f += K.canvasAwning(8, top + 2, w - 16, [b.color, '#f4efe4']);
      f += K.signBand(n(w * 0.1), top - 50, n(w * 0.8), 30, esc(b.name.toUpperCase()), '#efe3c8', '#3b2f25');
      return f;
    }
    // the wrought-iron hanging sign: its pictogram, its name and its trade
    function hangingSign(b) {
      const fs = Math.min(30, 330 / Math.max(6, b.name.length));
      let g = '<path d="M12,14 h270 M12,44 q40,-30 120,-30" stroke="#2a2a2a" stroke-width="5" fill="none"/>';
      g += line(82, 14, 82, 42, 'stroke="#2a2a2a" stroke-width="2.4"') + line(262, 14, 262, 42, 'stroke="#2a2a2a" stroke-width="2.4"');
      g += rect(28, 42, SIGN_W - 56, SIGN_H - 52, `rx="10" fill="#fbf6ea" stroke="${b.color}" stroke-width="7"`);
      g += rect(38, 52, SIGN_W - 76, SIGN_H - 72, 'rx="6" fill="none" stroke="#2a2a2a" stroke-opacity=".25" stroke-width="1.5"');
      g += `<g transform="translate(${SIGN_W / 2},82)" style="color:${b.color}">${ICONS[b.category] || ICONS.shops}</g>`;
      g += `<text x="${SIGN_W / 2}" y="${n(126 + fs * 0.1)}" text-anchor="middle" class="prom-sign-name" font-size="${n(fs)}">${esc(b.name)}</text>`;
      g += `<text x="${SIGN_W / 2}" y="160" text-anchor="middle" class="prom-sign-type">${esc(b.type)}</text>`;
      return g;
    }

    while (x < 900) filler(-x);
    shops.forEach((b, i) => {
      if (i === 4) { // the Hôtel de Ville, between the fourth and the fifth shop
        K.resetLights();
        html += `<div class="pano-item pano-house" ${at(x, VB_TOP, 420, VB_H)}>${svg(`0 ${VB_TOP} 420 ${VB_H}`, K.hotelDeVille(0, 420, { name: text.townHall }) + rect(0, K.BASE, 420, 20, 'class="promenade"'))}</div>`;
        x += 420;
      }
      const hsh = hash(b.id), w = 330 + (hsh % 3) * 16, color = COLORS[hsh % COLORS.length];
      K.resetLights();
      const body = K.grandRueHouse(0, w, { color, floors: 3 + (hsh % 2), shutter: S[hsh % S.length], shop: b }) + shopFront(w, { color, shop: b }) + rect(0, K.BASE, w, 20, 'class="promenade"');
      html += `<a class="pano-item prom-shop" href="${esc(b.href)}" data-shop="${i}" aria-label="${esc(`${b.name} — ${b.type}`)}" ${at(x, VB_TOP, w, VB_H)}>${svg(`0 ${VB_TOP} ${w} ${VB_H}`, body)}</a>`;
      const sw = SIGN_W * SIGN_K, sh = SIGN_H * SIGN_K;
      html += `<a class="pano-item prom-sign" href="${esc(b.href)}" data-shop="${i}" tabindex="-1" aria-hidden="true" ${at(x + 6, K.BASE - SHOP_H - 62 - sh, sw, sh)}>${svg(`0 0 ${SIGN_W} ${SIGN_H}`, hangingSign(b))}</a>`;
      stops.push({ shop: b, index: i, x, w, mid: x + w / 2 });
      x += w;
      if (i % 2 === 1) filler(i); // a quiet house after every second shop, so that the shops breathe
    });
    filler(1000);
    // the Temple closes the street
    K.resetLights();
    const TW = 620, templeAt = x;
    html += `<div class="pano-item pano-house prom-end" ${at(x, -220, TW, K.BASE + 240)}>${svg(`0 -220 ${TW} ${K.BASE + 240}`, K.temple(40, 540, { towerW: 130, towerH: 300, name: text.temple || 'TEMPLE' }) + rect(0, K.BASE, TW, 20, 'class="promenade"'))}</div>`;
    x += TW;
    while (x < templeAt + TW + 900) filler(2000 + x);
    const total = x;

    /* ---------- on the pavement: lamps, the fountain, people ---------- */
    // pieces on the pavement stand at a depth d: 0 against the houses, 1 at the front edge
    const foot = (d) => K.BASE + 24 + d * 150;
    const scaleAt = (d) => 0.55 + 0.32 * d;
    for (let i = 0; i < stops.length; i += 2) {
      const lx = stops[i].x - 6, lk = 0.74;
      K.resetLights();
      front += `<div class="pano-item pano-deco" ${at(lx - 60 * lk, foot(0.95) - 430 * lk, 120 * lk, 430 * lk)}>${svg('0 0 120 430', K.twinLamp(60, 430, 60))}</div>`;
    }
    if (stops.length > 2) {
      const fx = stops[1].x + stops[1].w + 150, fk = 0.95;
      front += `<div class="pano-item pano-deco" ${at(fx - 110 * fk, foot(0.55) - 205 * fk, 220 * fk, 210 * fk)}>${svg(`-110 ${K.BASE - 190} 220 210`, K.fountain(0))}</div>`;
    }

    const C = TH.crowdKit, WK = TH.walkerKit;
    function person(shape, cx, d, cls, { attrs = '', style = '', figure = true } = {}) {
      const sc = scaleAt(d), w = (shape.maxX - shape.minX) * sc, h = (shape.bottom - shape.top) * sc;
      const tag = attrs.includes('href=') ? 'a' : 'div';
      const inner = figure ? `<g class="figure">${shape.svg}</g>` : shape.svg;
      return `<${tag} class="pano-item ${cls}" ${attrs} ${at(cx - w / 2, foot(d) - h, w, h, style)}>${svg(`${shape.minX} ${shape.top} ${shape.maxX - shape.minX} ${shape.bottom - shape.top}`, inner)}</${tag}>`;
    }
    if (C && WK) {
      const r = C.rng(1291);
      const kinds = ['couple', 'single', 'family', 'grand', 'dog', 'single'];
      stops.forEach((st, i) => {
        // strollers: coming towards you (seen from the front) or walking away (from behind), at a calm pace
        const come = i % 3 !== 1;
        const kind = kinds[(i * 5 + 1) % kinds.length];
        const dur = 22 + r() * 10, delay = -r() * dur, drift = (r() < 0.5 ? -1 : 1) * (18 + r() * 30);
        front += person(WK.group(kind, C.rng(100 + i * 37), come ? 'front' : 'back'), st.x + st.w * (0.2 + r() * 0.6), 0.9,
          `prom-walker walking ${come ? 'pano-come' : 'pano-go'}`, { style: `;--dur:${n(dur)}s;--delay:${n(delay)}s;--dx:${n(drift)}%` });
        // window shoppers, seen from behind, looking at every third display window
        if (i % 3 === 2) front += person(WK.group(r() < 0.5 ? 'single' : 'couple', C.rng(700 + i), 'back'), st.x + (st.w - 100) * 0.45, 0.12, 'prom-walker pano-shopper');
      });
      // Morges.info's own board (the agenda) and balloon (the site): links, no third-party advertising
      // (they stand, as the fountain and the performers do, in front of the quiet house after an odd shop)
      const quiet = (i) => stops[i].x + stops[i].w + 150;
      const board = stops[5] || stops[0], balloon = stops[7] || stops[stops.length - 1];
      if (board && links.board) front += person(WK.boardCarrier(text.board || '', C.rng(77), 'front'), quiet(board.index), 0.62, 'prom-walker pano-link', { attrs: `href="${esc(links.board)}" aria-label="Morges.info — ${esc(text.board || '')}"` });
      if (balloon && links.balloon) front += person(WK.balloonKid(C.rng(78), 'front'), quiet(balloon.index) + 60, 0.55, 'prom-walker pano-link', { attrs: `href="${esc(links.balloon)}" aria-label="Morges.info"` });
      // street performers
      [['band', 3], ['juggler', 9], ['bubbles', 13]].forEach(([kind, i]) => {
        if (stops[i] && i < stops.length - 1) front += person(C.performerShape(kind, C.rng(300 + i)), quiet(i) + (kind === 'band' ? 40 : 0), 0.4, 'prom-performer', { figure: false });
      });
    }

    /* ---------- the scene ---------- */
    stage.innerHTML = `<div class="pano-sky" aria-hidden="true"></div>
      <div class="pano-scroll"><div class="pano-track" style="--tw:${n(total)}">
        <div class="pano-pavement" aria-hidden="true"></div>${html}${front}
      </div></div>`;
    const scroller = stage.querySelector('.pano-scroll');
    stage.querySelectorAll('a').forEach((a) => { a.draggable = false; });
    const sky = stage.querySelector('.pano-sky');
    const shopEls = [...stage.querySelectorAll('.prom-shop')];
    const signEls = [...stage.querySelectorAll('.prom-sign')];
    stops.forEach((st, i) => { st.el = shopEls[i]; st.sign = signEls[i]; });

    let k = 1, W = 0, focus = -1, aim = -1;
    function fit() {
      W = root.clientWidth;
      const H = root.clientHeight;
      if (!W || !H) return false;
      // a shop and a bit of its neighbours across a phone; on wide screens, the whole height of the houses
      k = Math.min(W / 400, H / (Y1 + 170));
      root.style.setProperty('--k', String(k));
      return true;
    }
    const left = (i) => stops[i].mid * k - W / 2;

    /* The display windows: the business's own photos (those of its page, published with its agreement),
       framed and standing in the window; filled when the shop comes near. While a shop is in the middle
       of the view, one of its frames changes every few seconds, gently. */
    function fillWindow(st) {
      st.filled = true;
      const g = st.el.querySelector('.vit');
      const photos = st.shop.photos || [];
      if (!g || !photos.length) return;
      const X = +g.dataset.x, Y = +g.dataset.y, Wd = +g.dataset.w, Hd = +g.dataset.h;
      const F = Math.min(3, photos.length), gap = 8, fw = (Wd - gap * (F + 1)) / F, fh = Hd - 10;
      let out = `<rect x="${X}" y="${Y}" width="${Wd}" height="${Hd}" fill="#f2c879" opacity=".18"/>`;
      for (let j = 0; j < F; j++) {
        const fx = X + gap + j * (fw + gap), fy = Y + 6;
        out += rect(n(fx), fy, n(fw), fh, 'fill="#fbf6ea" stroke="#5e4430" stroke-width="1.4"');
        const list = photos.length > F ? photos.map((_, m) => photos[(j + m) % photos.length]) : [photos[j]];
        out += `<g class="vit-frame">${list.map((src, m) => `<image class="vit-img${m === 0 ? ' on' : ''}" href="${esc(src)}" x="${n(fx + 3.5)}" y="${fy + 3.5}" width="${n(fw - 7)}" height="${fh - 7}" preserveAspectRatio="xMidYMid slice"/>`).join('')}</g>`;
      }
      g.innerHTML = out;
      st.frames = photos.length > F ? [...g.querySelectorAll('.vit-frame')].map((el) => ({ imgs: el.querySelectorAll('.vit-img'), at: 0 })) : [];
    }
    let turn = 0;
    const carousel = reduceMotion.matches ? 0 : setInterval(() => {
      if (document.hidden || focus < 0) return;
      const st = stops[focus];
      if (!st.frames || !st.frames.length) return;
      const fr = st.frames[turn++ % st.frames.length];
      fr.imgs[fr.at].classList.remove('on');
      fr.at = (fr.at + 1) % fr.imgs.length;
      fr.imgs[fr.at].classList.add('on');
    }, 3200);

    function setFocus(i) {
      if (i === focus) return;
      if (focus >= 0) stops[focus].el.classList.remove('is-focus'), stops[focus].sign.classList.remove('is-focus');
      focus = i;
      stops[focus].el.classList.add('is-focus'); stops[focus].sign.classList.add('is-focus');
      onFocus(stops[focus].shop, focus);
    }
    // where the street stands: the shop in the middle of the view, the clouds, the windows coming near
    let frame = 0;
    function update() {
      frame = 0;
      const sl = scroller.scrollLeft, mid = (sl + W / 2) / k;
      sky.style.transform = `translate3d(${-Math.round(sl * 0.25)}px,0,0)`;
      let best = 0, bd = Infinity;
      stops.forEach((st, i) => {
        const dd = Math.abs(st.mid - mid);
        if (dd < bd) { bd = dd; best = i; }
        if (!st.filled && dd < W / k + 900) fillWindow(st);
      });
      if (aim >= 0 && best !== aim) return; // still on the way to the shop asked for
      aim = -1;
      if (stops.length) setFocus(best);
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };

    function goTo(i, instant) {
      if (!stops.length) return;
      i = Math.max(0, Math.min(stops.length - 1, i));
      aim = i;
      setFocus(i);
      scroller.scrollTo({ left: left(i), behavior: instant || reduceMotion.matches ? 'auto' : 'smooth' });
      if (Math.abs(scroller.scrollLeft - left(i)) < 2) aim = -1;
    }
    const next = () => goTo(focus + 1);
    const prev = () => goTo(focus - 1);

    /* ---------- the controls ---------- */
    // a turn of the wheel (or an upward/downward swipe on a trackpad) is one shop; a sideways swipe scrolls
    let gesture = { acc: 0, last: 0, done: false };
    function onWheel(ev) {
      if (Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return;
      ev.preventDefault();
      const now = performance.now();
      if (now - gesture.last > 240) gesture = { acc: 0, last: now, done: false };
      gesture.last = now;
      if (gesture.done) return;
      gesture.acc += ev.deltaY * (ev.deltaMode === 1 ? 40 : 1);
      if (Math.abs(gesture.acc) >= 24) { gesture.done = true; if (gesture.acc > 0) next(); else prev(); }
    }
    // with a mouse, the street can also be dragged; a drag is not a click
    let drag = null;
    const stopClick = (e) => { e.preventDefault(); e.stopPropagation(); };
    function onDown(ev) {
      if (ev.pointerType !== 'mouse' || ev.button > 0) return;
      ev.preventDefault(); // no dragging of the links themselves, no text selection
      drag = { x: ev.clientX, sl: scroller.scrollLeft, moved: false, id: ev.pointerId, from: focus };
    }
    function onMove(ev) {
      if (!drag || ev.pointerId !== drag.id) return;
      const dx = ev.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) < 8) return;
      if (!drag.moved) { drag.moved = true; scroller.classList.add('is-dragging'); }
      ev.preventDefault();
      scroller.scrollLeft = drag.sl - dx;
    }
    function onUp(ev) {
      if (!drag || ev.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      if (!d.moved) return;
      scroller.classList.remove('is-dragging');
      scroller.addEventListener('click', stopClick, { capture: true, once: true });
      setTimeout(() => scroller.removeEventListener('click', stopClick, { capture: true }), 0);
      // on to the next shop in the direction of the drag
      const dx = ev.clientX - d.x;
      update();
      goTo(focus === d.from && Math.abs(dx) > 40 ? focus + (dx < 0 ? 1 : -1) : focus);
    }
    function onKey(ev) {
      if (ev.target.closest('input,textarea,select')) return;
      const key = ev.key;
      if ((key === ' ' || key === 'Enter') && ev.target.closest('a,button')) return; // their own action
      if (key === 'ArrowRight' || key === 'ArrowDown' || key === 'PageDown' || key === ' ') { ev.preventDefault(); next(); }
      else if (key === 'ArrowLeft' || key === 'ArrowUp' || key === 'PageUp') { ev.preventDefault(); prev(); }
      else if (key === 'Home') { ev.preventDefault(); goTo(0); }
      else if (key === 'End') { ev.preventDefault(); goTo(stops.length - 1); }
      else if (key === 'Enter' && focus >= 0) { ev.preventDefault(); stops[focus].el.click(); }
    }
    // a shop reached with Tab comes to the middle
    function onFocusIn(ev) {
      const a = ev.target.closest && ev.target.closest('.prom-shop');
      if (a) goTo(Number(a.dataset.shop));
    }
    scroller.addEventListener('scroll', onScroll, { passive: true });
    root.addEventListener('wheel', onWheel, { passive: false });
    scroller.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    root.addEventListener('keydown', onKey);
    scroller.addEventListener('focusin', onFocusIn);

    // the passers-by move only while they are in view
    const live = window.IntersectionObserver ? new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle('is-live', e.isIntersecting));
    }, { root: scroller, rootMargin: '0px 200px' }) : null;
    if (live && !reduceMotion.matches) stage.querySelectorAll('.prom-walker, .prom-performer').forEach((el) => live.observe(el));

    const resize = window.ResizeObserver ? new ResizeObserver(() => {
      if (!fit()) return;
      if (focus >= 0) scroller.scrollLeft = left(focus);
      update();
    }) : null;
    if (resize) resize.observe(root);
    fit();
    update();

    function destroy() {
      clearInterval(carousel);
      if (frame) cancelAnimationFrame(frame);
      if (resize) resize.disconnect();
      if (live) live.disconnect();
      root.removeEventListener('wheel', onWheel);
      root.removeEventListener('keydown', onKey);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    }
    return { next, prev, goTo, destroy, get index() { return focus; }, count: stops.length };
  };
})();
