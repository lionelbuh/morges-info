/*
 * PROMENADE — a stroll along the Grand-Rue of Morges, from the Temple to the castle.
 *
 * Drawn like the market street (scene.js, crowd.js): the town houses side by side, seen from across the
 * street, and in front of them the passers-by walking left and right, street musicians, a juggler, a
 * child blowing bubbles, and Morges.info's own sign carrier and balloon (the site's own messages, never
 * third-party advertising). There are no chalets here: each business presented on Morges.info has its
 * shop on the ground floor of a house, with a painted name band, an awning in its colour, a hanging sign
 * and its own photos in the window. The look is an original drawing inspired by the old town of Morges,
 * never a copy of a real shop front, logo or sign.
 *
 * The street scrolls sideways like any page (finger, wheel, mouse drag, arrows, buttons). Touching a
 * shop walks up to its door and goes in (onOpen); the page then shows the shop's room.
 *
 *   TH.mountPromenade({ root, stage, shops, text, onFocus, onOpen, onLink })
 *     shops     [{ id, name, category, type, href, color, photos }] in their order along the street
 *     text      { temple, townHall, board, links: { board, balloon } }
 *     onFocus   (shop | null, index) the shop in the middle of the view (null at the Temple or the castle)
 *     onOpen    (shop, index) the walker went into a shop;  onLink (href) the sign carrier or the balloon
 *   returns { next(), prev(), goTo(i, instant), enter(i), leave(), destroy(), get index(), count }
 */
(function () {
  'use strict';
  const TH = (window.TH = window.TH || {});
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // the drawing: street units, the facades standing on y = BASE (scene.js), the street in front down to BOTTOM
  const TOP = -80, BOTTOM = 660, VH = BOTTOM - TOP;
  const LANE_FAR = 506, LANE_NEAR = 590;
  const SIGN_W = 300, SIGN_H = 190;

  // small original pictograms for the hanging signs, by category
  const ICONS = {
    health: '<path d="M0,-14 C14,-10 16,6 0,14 C-16,6 -14,-10 0,-14 Z M0,-10 V12" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',
    food: '<path d="M-11,-4 h18 l-3,16 h-12 z M7,-1 q8,0 6,7 q-2,4 -7,4" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M-5,-9 q-3,-4 0,-8 M2,-9 q-3,-4 0,-8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    grocery: '<path d="M-14,-2 h28 l-4,15 h-20 z M-8,-2 l5,-11 M8,-2 l-5,-11 M-6,4 v6 M0,4 v6 M6,4 v6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>',
    shops: '<path d="M-12,-5 h24 l-2,19 h-20 z M-6,-5 v-3 q0,-7 6,-7 q6,0 6,7 v3" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',
    services: '<circle cx="-6" cy="0" r="7" fill="none" stroke="currentColor" stroke-width="3"/><path d="M1,0 h14 v6 M10,0 v5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    animals: '<g fill="currentColor"><ellipse cx="0" cy="6" rx="7" ry="6"/><circle cx="-9" cy="-3" r="3.4"/><circle cx="9" cy="-3" r="3.4"/><circle cx="-4" cy="-10" r="3.4"/><circle cx="4" cy="-10" r="3.4"/></g>',
  };

  // the houses' looks, picked from a name so that a shop keeps its house from one visit to the next
  const COLORS = ['#e9d8b0', '#e2b79a', '#cfd6c3', '#f0e3c4', '#e8c9bf', '#ecd59c', '#d9c3a5', '#dfe3df', '#f2e6cf', '#cdd8de', '#f4f0e6', '#e4ddd0', '#d7cfc0'];
  const TILES = ['#9b4a32', '#8a3f2c', '#a65a3a', '#6e5a50', '#7d4634'];
  const hash = (str) => { let h = 2166136261; for (const ch of String(str)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };

  TH.mountPromenade = function mountPromenade({ root, stage, shops = [], text = {}, onFocus = () => {}, onOpen = () => {}, onLink = () => {} } = {}) {
    if (!root || !stage || !TH.SCENE_KIT) return null;
    const K = TH.SCENE_KIT, C = TH.crowdKit;
    const { n, rect, line, circ } = K;
    const S = K.SHUTTERS, BASE = K.BASE, SHOP_H = K.SHOP_H;
    const links = text.links || {};
    const T = TH.TEXT || {};

    function houseLook(seed, more = {}) {
      const hsh = hash(seed);
      return Object.assign({
        color: COLORS[hsh % COLORS.length], floors: 3 + (hsh % 2), shutter: S[hsh % S.length],
        tile: TILES[(hsh >> 3) % TILES.length], dormers: (hsh >> 5) % 3, chimneyAt: 0.2 + ((hsh >> 7) % 6) / 10,
      }, more);
    }

    /* A shop on the ground floor: a large display window with the business's own photos, a door, an awning
       in its colour and its name painted above. Coordinates from the house's left edge. */
    const WIN_TOP = 30, WIN_BOTTOM = 20;
    function shopFront(w, color, b) {
      const top = BASE - SHOP_H;
      const wx = 16, ww = w - 100, wy = top + WIN_TOP, wh = SHOP_H - WIN_TOP - WIN_BOTTOM;
      let f = rect(0, top - 10, w, SHOP_H + 10, `fill="${K.shade(color, -0.1)}"`);
      f += rect(0, top - 10, w, 10, `fill="${K.MOLASSE}"`);
      f += rect(wx - 6, wy - 6, ww + 12, wh + 12, `fill="${K.MOLASSE}"`);
      f += rect(wx, wy, ww, wh, 'fill="#3a4448"');
      const frames = [];
      const F = Math.min(3, (b.photos || []).length);
      if (F) {
        f += rect(wx, wy, ww, wh, 'fill="#f2c879" opacity=".18"');
        const gap = 8, fw = (ww - gap * (F + 1)) / F, fh = wh - 10;
        for (let j = 0; j < F; j++) {
          const fx = wx + gap + j * (fw + gap), fy = wy + 6;
          f += rect(n(fx), fy, n(fw), fh, 'fill="#fbf6ea" stroke="#5e4430" stroke-width="1.4"');
          frames.push({ x: fx + 3.5, y: fy + 3.5, w: fw - 7, h: fh - 7 });
        }
      }
      const dx = w - 72;
      f += rect(dx - 6, top + 18, 60, SHOP_H - 18, `fill="${K.MOLASSE}"`);
      f += rect(dx, top + 24, 48, SHOP_H - 24, `fill="${K.shade(b.color, -0.35)}"`);
      f += rect(dx + 8, top + 32, 32, 40, 'fill="#3a4448"') + circ(dx + 40, top + 84, 2.6, 'fill="#e9c46a"');
      f += rect(wx - 6, BASE - WIN_BOTTOM, ww + 12, WIN_BOTTOM, `fill="${K.shade(color, -0.28)}"`);
      f += K.canvasAwning(8, top + 2, w - 16, [b.color, '#f4efe4']);
      f += K.signBand(n(w * 0.1), top - 50, n(w * 0.8), 30, esc(b.name.toUpperCase()), '#efe3c8', '#3b2f25');
      return { svg: f, frames, door: { x: dx + 24, y: BASE - 50 } };
    }
    function hangingSign(b) {
      const fs = Math.min(30, 330 / Math.max(6, b.name.length));
      let g = '<path d="M12,14 h270 M12,44 q40,-30 120,-30" stroke="#2a2a2a" stroke-width="5" fill="none"/>';
      g += line(82, 14, 82, 42, 'stroke="#2a2a2a" stroke-width="2.4"') + line(262, 14, 262, 42, 'stroke="#2a2a2a" stroke-width="2.4"');
      g += rect(28, 42, SIGN_W - 56, SIGN_H - 52, `rx="10" fill="#fbf6ea" stroke="${b.color}" stroke-width="7"`);
      g += rect(38, 52, SIGN_W - 76, SIGN_H - 72, 'rx="6" fill="none" stroke="#2a2a2a" stroke-opacity=".25" stroke-width="1.5"');
      g += `<g transform="translate(${SIGN_W / 2},82)" style="color:${b.color}">${ICONS[b.category] || ICONS.shops}</g>`;
      g += `<text x="${SIGN_W / 2}" y="${n(126 + fs * 0.1)}" text-anchor="middle" class="prom-sign-name" font-size="${n(fs)}">${esc(b.name)}</text>`;
      g += `<text x="${SIGN_W / 2}" y="160" text-anchor="middle" class="prom-sign-type">${esc(String(b.type).toUpperCase())}</text>`;
      return g;
    }

    /* ---------- the street, from the Temple to the castle ---------- */
    K.resetLights();
    let x = 0, arch = '', front = '';
    const places = []; // the shops, where they stand
    const quiet = []; // the houses without a shop: the performers stand in front of them
    const filler = (seed) => {
      const hsh = hash(`f-${seed}`), w = 270 + (hsh % 6) * 14;
      arch += K.grandRueHouse(x, w, houseLook(`f-${seed}`, {
        arches: hsh % 4 === 0 ? 2 + (hsh % 2) : 0,
        awning: hsh % 4 === 1 ? [['#7c2d2a', '#2f5d6e', '#5c7f48', '#6b2d45', '#c27b25'][hsh % 5], '#efe3c8'] : null,
      }));
      quiet.push(x + w / 2);
      x += w;
    };
    arch += K.temple(x, 480, { towerW: 120, towerH: 280, name: esc(text.temple || T.temple || 'TEMPLE') });
    x += 480;
    filler('start');
    shops.forEach((b, i) => {
      if (i === 3) { arch += K.hotelDeVille(x, 460, { name: esc(text.townHall || T.townHall || '') }); quiet.push(x + 230); x += 460; }
      if (i === 8) { arch += K.sideStreet(x, 200, esc(T.street1 || 'GRAND-RUE')); x += 200; }
      const w = 330 + (hash(b.id) % 3) * 16;
      const o = houseLook(b.id);
      const sf = shopFront(w, o.color, b);
      arch += K.grandRueHouse(x, w, o) + `<g transform="translate(${x},0)">${sf.svg}</g>`;
      // its photos in the window (published on its page with its agreement)
      const frames = sf.frames.map((fr) => ({ x: x + fr.x, y: fr.y, w: fr.w, h: fr.h }));
      const photos = b.photos || [];
      arch += frames.map((fr, j) => (photos[j] ? `<image class="pr-photo" data-shop="${i}" data-frame="${j}" href="${esc(photos[j])}" x="${n(fr.x)}" y="${n(fr.y)}" width="${n(fr.w)}" height="${n(fr.h)}" preserveAspectRatio="xMidYMid slice"/>` : '')).join('');
      // the hanging sign on its iron arm, at the house's corner
      front += `<g transform="translate(${n(x + 6)},${n(BASE - SHOP_H - 178)}) scale(.5)">${hangingSign(b)}</g>`;
      places.push({ shop: b, index: i, x, w, mid: x + w / 2, door: { x: x + sf.door.x, y: sf.door.y }, frames, photos, turn: 0 });
      x += w;
      if (i % 2 === 1) filler(`${i}`);
    });
    filler('end');
    arch += K.castle(x + 80, 420);
    const W = x + 600;

    // flowers and benches along the facades, lamps and garlands, flags at the windows, a fountain
    let furniture = '';
    places.forEach((p, i) => {
      if (i % 2 === 0) furniture += K.planter(p.x + p.w - 12, ['#c8423b', '#e7a1a6', '#f2c14e'][i % 3]);
      if (i % 3 === 1) furniture += K.bench(p.x - 36);
    });
    // the lamps stand in front of the houses without a shop, never before a window or a sign
    const lamps = quiet.filter((q, k) => k !== 2).map((q) => q + 100);
    let lampsSvg = '';
    lamps.forEach((lx, i) => {
      lampsSvg += K.twinLamp(lx, BASE + 56, BASE - 190);
      if (i < lamps.length - 1) lampsSvg += K.stringLights(lx, BASE - 178, lamps[i + 1], BASE - 178, 30, Math.round((lamps[i + 1] - lx) / 60));
    });
    let flags = '';
    for (let fx = 560, i = 0; fx < W - 600; fx += 520, i++) {
      flags += line(fx, BASE - 300, fx + 46, BASE - 318, 'stroke="#2a2a2a" stroke-width="2.4"') + `<g transform="translate(${fx + 26},${BASE - 330})">${K.flag(['morges', 'vaud', 'swiss'][i % 3])}</g>`;
    }
    const fountainAt = quiet.length > 2 ? quiet[2] : W / 2;

    /* ---------- the layers ---------- */
    const scroller = document.createElement('div');
    scroller.className = 'pr-scroll';
    const track = document.createElement('div');
    track.className = 'pr-track';
    const ground = rect(0, BASE, W, 18, 'fill="#b9ae99"') + rect(0, BASE + 16, W, 3, 'fill="#9a8f7b"')
      + rect(0, BASE + 19, W, BOTTOM - BASE - 19, 'class="promenade"')
      + rect(0, BASE + 19, W, BOTTOM - BASE - 19, 'fill="url(#pr-pavers)"');
    track.innerHTML = `<div class="pr-layer"><svg viewBox="0 ${TOP} ${W} ${VH}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><pattern id="pr-pavers" width="44" height="22" patternUnits="userSpaceOnUse"><path d="M0,0.5 H44 M0,11.5 H44 M0.5,0 V11 M22.5,11 V22" stroke="rgba(70,50,35,.14)" stroke-width="1" fill="none"/></pattern></defs>
      ${ground}${arch}${flags}${furniture}${K.fountain(fountainAt)}${front}${lampsSvg}</svg></div>
      <div class="pr-doors"></div><div class="pr-crowd"></div>`;
    scroller.appendChild(track);
    stage.innerHTML = '';
    stage.appendChild(scroller);
    root.dataset.shops = String(places.length);
    const crowd = track.querySelector('.pr-crowd');
    const doorsLayer = track.querySelector('.pr-doors');
    const pct = (v, of) => `${(v / of) * 100}%`;

    // each shop, from its hanging sign to the pavement, answers a touch
    let moved = false;
    places.forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pr-shop';
      btn.setAttribute('aria-label', `${p.shop.name}, ${p.shop.type}`);
      btn.tabIndex = -1;
      const top = BASE - SHOP_H - 180;
      Object.assign(btn.style, { left: pct(p.x, W), width: pct(p.w, W), top: pct(top - TOP, VH), height: pct(BASE + 14 - top, VH) });
      btn.addEventListener('click', () => { if (!moved) enter(p.index); });
      p.el = btn;
      doorsLayer.appendChild(btn);
    });

    /* ---------- the passers-by: side view, walking left and right ---------- */
    const groups = [];
    const scale = () => track.clientWidth / W;
    function setDir(g, dir) { g.dir = dir; g.el.classList.toggle('walker--left', dir < 0); }
    function setWalking(g, on) { g.walking = on; g.el.classList.toggle('walking', on && !reduceMotion.matches); }
    function addGroup(shape, o) {
      const el = document.createElement(o.href ? 'a' : 'div');
      el.className = 'walker' + (o.href ? ' walker--own' : '');
      el.innerHTML = `<svg viewBox="${shape.minX} ${shape.top} ${shape.maxX - shape.minX} ${shape.bottom - shape.top}" preserveAspectRatio="none" aria-hidden="true" focusable="false"><g class="figure">${shape.svg}</g></svg>`;
      if (o.href) {
        el.href = o.href;
        el.setAttribute('aria-label', o.label);
        el.tabIndex = -1;
        el.addEventListener('click', (ev) => { ev.preventDefault(); if (!moved) onLink(o.href); });
      }
      const g = Object.assign({ shape, el, dir: 1, speed: 50, stopUntil: 0, lastShop: -1, walking: false }, o);
      const wU = (shape.maxX - shape.minX) * g.depth, hU = (shape.bottom - shape.top) * g.depth;
      Object.assign(el.style, { width: pct(wU, W), height: pct(hU, VH), top: pct(g.footY + shape.top * g.depth - TOP, VH), zIndex: String(Math.round(g.footY)) });
      crowd.appendChild(el);
      setDir(g, g.dir);
      setWalking(g, !g.performer);
      groups.push(g);
    }

    // Morges.info's own sign carrier (the agenda) and balloon (the site): a passer-by holding them
    const PO = 'stroke="#33261d" stroke-width="2" stroke-linejoin="round"';
    function carrier(kind, r) {
      const me = C.storyPerson(Object.assign(C.adult(r, { x: 0, bag: null }), kind === 'balloon' ? { kind: 'child' } : {}));
      if (kind === 'board') {
        const label = esc(text.board || '');
        const fs = Math.min(15, 290 / Math.max(10, label.length));
        let s = '<path d="M14,-60 V-240" stroke="#7a5638" stroke-width="5" stroke-linecap="round"/>';
        s += `<g transform="translate(14,-292)"><g class="unflip"><rect x="-84" y="-56" width="168" height="104" rx="8" fill="#fbf6ea" ${PO}/><path d="M-84,-48 q0,-8 8,-8 h152 q8,0 8,8 v24 h-168 Z" fill="#b3121a"/>`;
        s += '<text x="0" y="-33" text-anchor="middle" style="font:700 17px Georgia,serif;fill:#fbf6ea">Morges<tspan style="font-style:italic">.info</tspan></text>';
        s += `<text x="0" y="${n(6 + fs * 0.3)}" text-anchor="middle" style="font:700 ${n(fs)}px Helvetica,Arial,sans-serif;fill:#3b2f25">${label}</text>`;
        s += '<text x="0" y="36" text-anchor="middle" style="font:700 18px Helvetica,Arial,sans-serif;fill:#b3121a">→</text></g></g>';
        return { svg: me + s, minX: -90, maxX: 110, top: -360, bottom: 6 };
      }
      let s = '<path d="M10,-48 C24,-100 0,-150 18,-196" stroke="#6b6560" stroke-width="1.6" fill="none"/>';
      s += '<g transform="translate(18,-250)"><g class="unflip"><path d="M0,52 l-6,9 h12 Z" fill="#b3121a"/><ellipse cx="0" cy="0" rx="46" ry="54" fill="#b3121a"/>';
      s += '<path d="M-40,-14 q20,-12 40,0 q20,12 40,0 M-44,8 q22,-12 44,0 q22,12 44,0" stroke="#fbf6ea" stroke-width="7" fill="none"/>';
      s += '<text x="0" y="36" text-anchor="middle" style="font:700 13px Georgia,serif;fill:#fbf6ea">Morges.info</text>';
      s += '<ellipse cx="-20" cy="-26" rx="7" ry="13" fill="#fff" opacity=".35" transform="rotate(20 -20 -26)"/></g></g>';
      return { svg: me + s, minX: -60, maxX: 80, top: -320, bottom: 6 };
    }

    if (C) {
      const r = C.rng(2026);
      const depthAt = (footY) => 0.9 + ((footY - LANE_FAR) / (LANE_NEAR - LANE_FAR)) * 0.2;
      const count = Math.max(10, Math.round(W / 700));
      for (let i = 0; i < count; i++) {
        const type = C.pick(r, ['single', 'single', 'couple', 'couple', 'family', 'family', 'grand', 'dog', 'stroller']);
        const footY = LANE_FAR + r() * (LANE_NEAR - LANE_FAR - 20);
        addGroup(C.makeGroup(type, r), { footY, depth: depthAt(footY), x: 200 + r() * (W - 500), dir: r() < 0.5 ? 1 : -1, speed: (type === 'grand' ? 34 : type === 'family' ? 46 : 52) + r() * 22 });
      }
      // the musicians, the juggler and the bubbles, in front of houses without a shop
      [['band', quiet[1]], ['juggler', quiet[3]], ['bubbles', quiet[5]], ['band', quiet[7]]].forEach(([kind, at], k) => {
        if (at == null) return;
        addGroup(C.performerShape(kind, C.rng(77 + k)), { footY: LANE_FAR + 14, depth: 1.05, x: at - 40, performer: true });
      });
      const boardAt = places[1] ? places[1].mid : W / 3, balloonAt = places[6] ? places[6].mid : W / 2;
      addGroup(carrier('board', C.rng(5)), { footY: LANE_NEAR - 6, depth: 1.08, x: boardAt, dir: 1, speed: 40, href: links.board || '#', label: text.board || 'Morges.info', own: true });
      addGroup(carrier('balloon', C.rng(9)), { footY: LANE_NEAR - 2, depth: 1.1, x: balloonAt, dir: -1, speed: 36, href: links.balloon || '#', label: 'Morges.info', own: true });
    }

    /* ---------- moving along the street ---------- */
    let focus = -1, inside = false;
    const view = () => ({ left: scroller.scrollLeft / scale(), width: scroller.clientWidth / scale() });
    function setFocus(i) {
      if (i === focus) return;
      focus = i;
      onFocus(i >= 0 ? places[i].shop : null, i);
    }
    function follow() {
      if (inside || !track.clientWidth || !root.classList.contains('is-open')) return;
      const v = view(), c = v.left + v.width / 2;
      const p = places.find((q) => c >= q.x - 40 && c < q.x + q.w + 40);
      setFocus(p ? p.index : -1);
    }
    const centreOn = (p) => p.mid * scale() - scroller.clientWidth / 2;
    let aim = -1, aimTimer = 0;
    function goTo(i, instant) {
      if (!places.length) return;
      fit();
      i = Math.max(0, Math.min(places.length - 1, i));
      aim = i;
      clearTimeout(aimTimer);
      aimTimer = setTimeout(() => { aim = -1; follow(); }, 2500); // a fallback: normally released on arrival
      setFocus(i);
      scroller.scrollTo({ left: centreOn(places[i]), behavior: instant || reduceMotion.matches ? 'auto' : 'smooth' });
    }
    function step(dir) {
      const base = aim >= 0 ? aim : focus;
      if (base >= 0) return goTo(base + dir);
      const v = view(), c = v.left + v.width / 2;
      const to = dir > 0 ? places.find((p) => p.mid > c) : [...places].reverse().find((p) => p.mid < c);
      if (to) goTo(to.index);
    }
    const next = () => step(1);
    const prev = () => step(-1);

    // going in: up to the shop, then through its door
    function enter(i) {
      const p = places[i];
      if (!p || inside) return;
      inside = true;
      setFocus(i);
      const go = () => {
        track.style.transformOrigin = `${p.door.x * scale()}px ${((p.door.y - TOP) / VH) * track.clientHeight}px`;
        track.classList.add('is-entering');
        setTimeout(() => onOpen(p.shop, i), reduceMotion.matches ? 0 : 750);
      };
      const d = Math.abs(scroller.scrollLeft - centreOn(p));
      if (d > 4 && !reduceMotion.matches) {
        scroller.scrollTo({ left: centreOn(p), behavior: 'smooth' });
        setTimeout(go, Math.min(900, 250 + d * 0.8));
      } else {
        scroller.scrollLeft = centreOn(p);
        go();
      }
    }
    function leave() {
      inside = false;
      track.classList.remove('is-entering');
      follow();
    }

    const live = () => root.classList.contains('is-open') && !inside;
    // the wheel walks along the street; a mouse drag pans it (fingers scroll it as any page)
    function onWheel(ev) {
      if (!live() || ev.ctrlKey) return;
      ev.preventDefault();
      release();
      scroller.scrollLeft += (Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? ev.deltaX : ev.deltaY) * (ev.deltaMode === 1 ? 32 : 1);
    }
    let drag = null;
    const release = () => { if (aim >= 0) { aim = -1; clearTimeout(aimTimer); } };
    function onDown(ev) {
      moved = false;
      if (ev.pointerType !== 'mouse') release();
      if (ev.pointerType !== 'mouse' || ev.button !== 0 || !live()) return;
      drag = { x: ev.clientX, left: scroller.scrollLeft, id: ev.pointerId };
    }
    function onMove(ev) {
      if (!drag || ev.pointerId !== drag.id) return;
      const dx = ev.clientX - drag.x;
      if (!moved && Math.abs(dx) > 6) { moved = true; release(); scroller.classList.add('dragging'); }
      if (moved) scroller.scrollLeft = drag.left - dx;
    }
    function onUp() {
      if (!drag) return;
      drag = null;
      scroller.classList.remove('dragging');
      setTimeout(() => { moved = false; }, 0);
    }
    function onKey(ev) {
      if (ev.target.closest('input,textarea,select') || inside) return;
      const key = ev.key;
      if ((key === ' ' || key === 'Enter') && ev.target.closest('a,button')) return; // their own action
      if (key === 'ArrowRight' || key === 'PageDown') { ev.preventDefault(); next(); }
      else if (key === 'ArrowLeft' || key === 'PageUp') { ev.preventDefault(); prev(); }
      else if (key === 'Home') { ev.preventDefault(); goTo(0); }
      else if (key === 'End') { ev.preventDefault(); goTo(places.length - 1); }
      else if (key === 'Enter' && focus >= 0) { ev.preventDefault(); enter(focus); }
    }
    // where the focused shop's window is on the screen (for tests)
    function spot() {
      if (focus < 0) { root.dataset.spot = ''; return; }
      const r = places[focus].el.getBoundingClientRect(), rb = root.getBoundingClientRect();
      root.dataset.spot = `${Math.round(r.left - rb.left + r.width * 0.4)},${Math.round(r.bottom - rb.top - r.height * 0.4)}`;
    }
    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        // a glide keeps its shop until it arrives, so that a quick next press counts from there
        if (aim >= 0 && Math.abs(scroller.scrollLeft - Math.max(0, Math.min(centreOn(places[aim]), scroller.scrollWidth - scroller.clientWidth))) < 2) { aim = -1; clearTimeout(aimTimer); }
        if (aim < 0) follow();
        spot();
      });
    }
    scroller.addEventListener('scroll', onScroll, { passive: true });
    root.addEventListener('wheel', onWheel, { passive: false });
    scroller.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    root.addEventListener('keydown', onKey);

    // the track keeps the drawing's proportions; on a new size, the same spot stays in the middle
    // on a phone held upright, the street keeps a landscape-like scale and stands above the card,
    // the pavement continuing below it
    function fit() {
      const H = scroller.clientHeight, w = scroller.clientWidth;
      if (!H) return;
      const c = track.clientWidth ? (scroller.scrollLeft + w / 2) / track.clientWidth : 0;
      const lift = w < 700 && root.classList.contains('is-open') ? Math.min(H * 0.16, 130) : 0;
      const h = Math.min(H - lift, w * 1.7);
      Object.assign(track.style, { width: `${(h * W) / VH}px`, height: `${h}px`, marginTop: `${H - lift - h}px` });
      scroller.style.setProperty('--pr-lift', `${lift}px`);
      if (aim >= 0) scroller.scrollLeft = centreOn(places[aim]);
      else if (c) scroller.scrollLeft = c * track.clientWidth - w / 2;
      spot();
    }

    /* ---------- the loop: the passers-by walk, the windows' photos turn ---------- */
    let alive = true, last = performance.now(), visible = true;
    const seen = window.IntersectionObserver ? new IntersectionObserver((entries) => { visible = entries.some((en) => en.isIntersecting); }) : null;
    if (seen) seen.observe(root);
    function tick(now) {
      if (!alive) return;
      if (!root.isConnected) { destroy(); return; }
      const dt = Math.min(0.06, (now - last) / 1000);
      last = now;
      if (visible && !document.hidden) {
        const sc = scale();
        groups.forEach((g) => {
          if (!g.performer && !reduceMotion.matches) {
            if (!g.walking) { if (now > g.stopUntil) setWalking(g, true); }
            else {
              const was = g.x;
              g.x += g.dir * g.speed * dt;
              // a look in a shop window now and then
              for (const p of places) {
                if (p.index !== g.lastShop && (was - p.mid) * (g.x - p.mid) <= 0) {
                  g.lastShop = p.index;
                  if (Math.random() < (g.own ? 0.25 : 0.35)) { setWalking(g, false); g.stopUntil = now + 2000 + Math.random() * 4500; }
                }
              }
              if (g.x < 300 && g.dir < 0) setDir(g, 1);
              if (g.x > W - 500 && g.dir > 0) setDir(g, -1);
            }
          }
          g.el.style.transform = `translate3d(${n((g.x + g.shape.minX * g.depth) * sc)}px,0,0)`;
        });
      }
      requestAnimationFrame(tick);
    }
    const carousel = reduceMotion.matches ? 0 : setInterval(() => {
      if (document.hidden) return;
      places.forEach((p) => {
        if (p.photos.length <= p.frames.length) return;
        p.turn++;
        const j = p.turn % p.frames.length;
        const img = track.querySelector(`.pr-photo[data-shop="${p.index}"][data-frame="${j}"]`);
        if (img) img.setAttribute('href', p.photos[(j + p.turn) % p.photos.length]);
      });
    }, 3600);
    const resize = window.ResizeObserver ? new ResizeObserver(fit) : null;
    if (resize) resize.observe(scroller);
    fit();
    requestAnimationFrame(tick);

    function destroy() {
      alive = false;
      clearInterval(carousel);
      clearTimeout(aimTimer);
      if (resize) resize.disconnect();
      if (seen) seen.disconnect();
      root.removeEventListener('wheel', onWheel);
      root.removeEventListener('keydown', onKey);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    }
    return { next, prev, goTo, enter, leave, destroy, get index() { return focus; }, count: places.length };
  };
})();
