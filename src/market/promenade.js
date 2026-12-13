/*
 * PROMENADE — a walk down the Grand-Rue of Morges, at a pedestrian's eye level.
 *
 * The town houses stand on both sides of the street; each business presented on Morges.info has its
 * shop on the ground floor of one of them: a painted sign band with its name above the window, an
 * awning in its colour, and a wrought-iron hanging sign facing the passers-by. Other houses, the
 * Hôtel de Ville and a fountain sit between the shops, and the Temple closes the street.
 * The look is an original drawing inspired by the old town of Morges (the houses of scene.js), never
 * a copy of a real shop front, logo or sign.
 *
 * The same light CSS-3D technique as the home page's view (entrance.js): flat SVG planes placed in
 * depth, the browser does the perspective. Only the planes near the walker are shown, so the street can
 * grow to any number of shops.
 *
 *   TH.mountPromenade({ root, stage, shops, text, onFocus, onOpen })
 *     shops     [{ id, name, type, href, color }] in their order along the street
 *     onFocus   (shop | null, index) called when the shop in front of the walker changes
 *     onOpen    (shop) called when a shop already in front of the walker is chosen again
 *   returns { next(), prev(), goTo(i), destroy(), get index() }
 */
(function () {
  'use strict';
  const TH = (window.TH = window.TH || {});
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // street units: the eye 220 above the pavement, the facades 760 left and right of the walker
  const P = 1300, EYE = 220, WALL = 760, VIEW = 7600, BEHIND = 1250; // the eye stands P before the picture plane
  const VB_TOP = -140, VB_H = 630; // a house drawing: its roof above, the pavement at K.BASE
  const SIGN_W = 300, SIGN_H = 190;
  const STOP_BACK = 1050; // how far before a shop the walker stops, looking at it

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

  TH.mountPromenade = function mountPromenade({ root, stage, shops = [], text = {}, onFocus = () => {}, onOpen = () => {} } = {}) {
    if (!root || !stage || !TH.SCENE_KIT) return null;
    const K = TH.SCENE_KIT;
    const { n, rect, line, ell } = K;
    const S = K.SHUTTERS;
    let U = 0.5; // CSS px per street unit, set by fit()
    const u = (v) => Math.round(v * U * 100) / 100 + 'px';

    const defs = `<defs><radialGradient id="pHalo"><stop offset="0" stop-color="#ffd27a" stop-opacity=".75"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient></defs>`;
    const svg = (vb, body) => `<svg viewBox="${vb}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${defs}${body}</svg>`;

    stage.innerHTML = '';
    const world = document.createElement('div');
    world.className = 'ent-world prom-world';
    stage.appendChild(world);

    /* Every piece: a node, its place in street units (built again at each resize, as phones keep each plane
       as one bitmap at its CSS size), and the stretch of street it covers, to show it only when near. */
    const pieces = [];
    function piece(cls, html, box, { s0, s1, tag = 'div', shop = -1 } = {}) {
      const node = document.createElement(tag);
      node.className = cls;
      node.innerHTML = html;
      if (shop >= 0) node.dataset.shop = String(shop);
      world.appendChild(node);
      const p = { node, box, s0, s1, shown: true };
      pieces.push(p);
      return p;
    }
    function place(p) {
      const b = p.box, st = p.node.style;
      st.left = u(b.x);
      st.top = u(b.y);
      st.width = u(b.w);
      st.height = u(b.h);
      if (b.origin) st.transformOrigin = b.origin;
      st.transform = `translateZ(${u(-b.z)})${b.rot ? ` rotateY(${b.rot}deg)` : ''}`;
    }

    /* ---------- the two rows of houses ---------- */
    const side = [{ s: -3300, list: [] }, { s: -2950, list: [] }]; // left, right
    function house(sideIndex, w, o, shopIndex = -1) {
      const row = side[sideIndex];
      K.resetLights();
      const body = (o.kind === 'hall' ? K.hotelDeVille(0, w, { name: text.townHall }) : K.grandRueHouse(0, w, o)) + rect(0, K.BASE, w, 20, 'class="promenade"');
      const len = w * 2, h = VB_H * 2, s0 = row.s;
      const left = sideIndex === 0;
      const box = left
        ? { x: -WALL, y: -h, w: len, h, z: s0, rot: 90, origin: '0 100%' }
        : { x: WALL - len, y: -h, w: len, h, z: s0, rot: -90, origin: '100% 100%' };
      const p = piece(`ent-plane prom-house${shopIndex >= 0 ? ' prom-shop' : ''}`, svg(`0 ${VB_TOP} ${w} ${VB_H}`, body), box, { s0, s1: s0 + len, shop: shopIndex });
      row.s += len;
      row.list.push(p);
      return { s0, s1: s0 + len };
    }
    const filler = (sideIndex, i) => {
      const hsh = hash(`${sideIndex}-${i}`);
      return house(sideIndex, 290 + (hsh % 5) * 14, {
        color: COLORS[hsh % COLORS.length], floors: 3 + (hsh % 2), shutter: S[hsh % S.length],
        arches: hsh % 3 === 0 ? 2 + (hsh % 2) : 0, awning: hsh % 3 === 1 ? [['#7c2d2a', '#2f5d6e', '#5c7f48', '#6b2d45'][hsh % 4], '#efe3c8'] : null,
      });
    };

    // a few houses before the first shop, so that the street surrounds the walker from the start
    [0, 1].forEach((si) => { let k = 0; while (side[si].s < -250 + si * 330) filler(si, -10 - k++); });

    const stops = [];
    shops.forEach((b, i) => {
      const si = i % 2; // left, right, left …
      const row = side[si];
      if (i === 4) house(1 - si, 420, { kind: 'hall' }); // the Hôtel de Ville, across the street from the fifth shop
      const hsh = hash(b.id);
      const w = 330 + (hsh % 3) * 16;
      const { s0, s1 } = house(si, w, {
        color: COLORS[hsh % COLORS.length], floors: 3 + (hsh % 2), shutter: S[hsh % S.length],
        awning: [b.color, '#f4efe4'], trade: esc(b.name.toUpperCase()),
      }, i);
      // the hanging sign, square to the street, near the shop's door
      const sz = s0 + 90, left = si === 0;
      const bx = left ? 12 : SIGN_W - 12, dir = left ? 1 : -1;
      const fs = Math.min(30, 330 / Math.max(6, b.name.length));
      let sign = `<path d="M${bx},14 h${dir * 270} M${bx},44 q${dir * 40},-30 ${dir * 120},-30" stroke="#2a2a2a" stroke-width="5" fill="none"/>`;
      sign += line(bx + dir * 70, 14, bx + dir * 70, 42, 'stroke="#2a2a2a" stroke-width="2.4"') + line(bx + dir * 250, 14, bx + dir * 250, 42, 'stroke="#2a2a2a" stroke-width="2.4"');
      sign += rect(28, 42, SIGN_W - 56, SIGN_H - 52, `rx="10" fill="#fbf6ea" stroke="${b.color}" stroke-width="7"`);
      sign += rect(38, 52, SIGN_W - 76, SIGN_H - 72, 'rx="6" fill="none" stroke="#2a2a2a" stroke-opacity=".25" stroke-width="1.5"');
      sign += `<g transform="translate(${SIGN_W / 2},${n(82)})" style="color:${b.color}">${ICONS[b.category] || ICONS.shops}</g>`;
      sign += `<text x="${SIGN_W / 2}" y="${n(126 + fs * 0.1)}" text-anchor="middle" class="prom-sign-name" font-size="${n(fs)}">${esc(b.name)}</text>`;
      sign += `<text x="${SIGN_W / 2}" y="160" text-anchor="middle" class="prom-sign-type">${esc(b.type)}</text>`;
      const sp = piece('ent-plane prom-sign', svg(`0 0 ${SIGN_W} ${SIGN_H}`, `<g class="prom-swing">${sign}</g>`), {
        x: left ? -WALL : WALL - SIGN_W * 1.25, y: -(K.BASE - (K.BASE - 118 - 10)) * 2 - 60 - SIGN_H * 1.25, w: SIGN_W * 1.25, h: SIGN_H * 1.25, z: sz,
      }, { s0: sz, s1: sz + 10, shop: i });
      stops.push({ shop: b, index: i, side: left ? -1 : 1, mid: (s0 + s1) / 2, at: Math.max(-200, (s0 + s1) / 2 - STOP_BACK), house: row.list[row.list.length - 1], sign: sp });
      // a quiet house after every second shop, so that the shops breathe
      if (i % 2 === 1) filler(si, i);
    });
    // the rows end together
    const streetEnd = Math.max(side[0].s, side[1].s) + 200;
    [0, 1].forEach((si) => { let k = 0; while (side[si].s < streetEnd - 100) filler(si, 100 + k++); });

    /* ---------- the fountain (with Gaston on its rim), lamps, flags and festoons ---------- */
    const fz = stops.length > 2 ? (stops[1].mid + stops[2].mid) / 2 : 600;
    piece('ent-plane', svg(`-110 ${K.BASE - 190} 220 210`, K.fountain(0)), { x: -WALL + 40, y: -420, w: 440, h: 420, z: fz }, { s0: fz, s1: fz + 10 });
    for (let d = -2600, i = 0; d < streetEnd; d += 900, i++) {
      [-1, 1].forEach((sd) => {
        if ((i + (sd > 0 ? 1 : 0)) % 2) return;
        K.resetLights();
        const z = d + (sd > 0 ? 450 : 0);
        piece('ent-plane', svg('0 0 120 430', K.twinLamp(60, 430, 60)), { x: sd * 420 - 78, y: -559, w: 156, h: 559, z }, { s0: z, s1: z + 10 });
      });
    }
    for (let d = -2400, i = 0; d < streetEnd - 300; d += 760, i++) {
      [-1, 1].forEach((sd) => {
        const kind = (i + (sd > 0 ? 1 : 0)) % 2 === 0 ? 'swiss' : 'morges';
        const pole = sd < 0
          ? line(0, 30, 120, 0, 'stroke="#2a2a2a" stroke-width="4"') + `<g transform="translate(96,6) scale(2.1)">${K.flag(kind)}</g>`
          : line(160, 30, 40, 0, 'stroke="#2a2a2a" stroke-width="4"') + `<g transform="translate(-6,6) scale(2.1)">${K.flag(kind)}</g>`;
        const z = d + 380;
        piece('ent-plane ent-flag', svg('0 0 160 110', `<g class="ent-wave">${pole}</g>`), { x: sd < 0 ? -WALL : WALL - 160, y: -(700 + (i % 2) * 60), w: 160, h: 110, z }, { s0: z, s1: z + 10 });
      });
    }
    for (let d = -2000; d < streetEnd - 200; d += 820) {
      let cord = '';
      const sag = 70 + (Math.abs(d) % 3) * 18;
      cord += `<path d="M0,20 Q760,${20 + 2 * sag} 1520,20" stroke="#2d2a26" stroke-width="3" fill="none"/>`;
      for (let i = 1; i < 20; i++) {
        const t = i / 20, bx = 2 * t * (1 - t) * 760 + t * t * 1520, by = (1 - t) * (1 - t) * 20 + 2 * t * (1 - t) * (20 + 2 * sag) + t * t * 20;
        cord += `<path d="M${n(bx)},${n(by)} v10" stroke="#2d2a26" stroke-width="2"/>` + ell(bx, by + 18, 6.5, 9, 'class="bulb"');
      }
      piece('ent-plane', svg('0 0 1520 300', cord), { x: -WALL, y: -900, w: 2 * WALL, h: 300, z: d }, { s0: d, s1: d + 10 });
    }

    /* ---------- the pavement, in short stretches ---------- */
    for (let d = -3300; d < streetEnd + 400; d += 1600) {
      piece('ent-plane ent-floor prom-floor', '', { x: -WALL, y: 0, w: 2 * WALL, h: 1600, z: d, rotX: true }, { s0: d, s1: d + 1600 });
    }

    /* ---------- the Temple closes the street ---------- */
    K.resetLights();
    let ex = 0, eb = '';
    eb += K.grandRueHouse(ex, 210, { color: '#e8c9bf', floors: 4, shutter: S[1], cols: 2 }); ex += 210;
    eb += K.temple(ex, 540, { towerW: 130, towerH: 300, name: text.temple || 'TEMPLE' }); ex += 540;
    eb += K.grandRueHouse(ex, 210, { color: '#ecd59c', floors: 4, shutter: S[0], cols: 2 }); ex += 210;
    eb += rect(0, K.BASE, ex, 30, 'class="promenade"');
    const EVB_TOP = -360, EVB_H = 860, EW = 2 * WALL + 200, ek = EW / ex;
    const end = piece('ent-plane ent-end', svg(`0 ${EVB_TOP} ${ex} ${EVB_H}`, eb), { x: -EW / 2, y: -(K.BASE - EVB_TOP) * ek, w: EW, h: EVB_H * ek, z: streetEnd }, { s0: -1e9, s1: 1e9 });

    /* ---------- strollers ---------- */
    const people = [];
    if (TH.crowdKit) {
      const C = TH.crowdKit, r = C.rng(1291);
      ['couple', 'single', 'family', 'single', 'couple', 'grand', 'dog', 'single'].forEach((type) => {
        const shape = C.makeGroup(type, r), PS = 1.6;
        const w = (shape.maxX - shape.minX) * PS, h = (shape.bottom - shape.top) * PS;
        const p = piece('ent-person walker walking', `<svg viewBox="${shape.minX} ${shape.top} ${shape.maxX - shape.minX} ${shape.bottom - shape.top}" preserveAspectRatio="none" aria-hidden="true" focusable="false"><g class="figure">${shape.svg}</g></svg>`,
          { x: -w / 2, y: -h, w, h, z: 0, person: true }, { s0: -1e9, s1: 1e9 });
        const g = { p, d: 400 + r() * 5000, x: -300 + r() * 600, vd: (r() < 0.5 ? 1 : -1) * (100 + r() * 60), vx: (r() < 0.5 ? -1 : 1) * (10 + r() * 14) };
        p.node.classList.toggle('walker--left', g.vx < 0);
        people.push(g);
      });
    }

    /* ---------- the camera ---------- */
    let cam = stops.length ? stops[0].at - 900 : -400, target = cam, yaw = 0, yawTarget = 0;
    let focus = -1, lastMove = 0, W = 0, H = 0, horizon = 0;
    const camMin = -600, camMax = stops.length ? stops[stops.length - 1].at + 300 : 0;

    function fit() {
      W = root.clientWidth; H = root.clientHeight;
      if (!W || !H) return false;
      // the same width of street on every screen: about 1800 units across at the picture plane (a wide eye)
      const visw = W / H < 1 ? 1150 : 1800;
      U = W / visw;
      horizon = H * (W / H < 1 ? 0.5 : 0.47);
      Object.assign(stage.style, { width: W + 'px', height: H + 'px', perspective: u(P), perspectiveOrigin: `${W / 2}px ${horizon}px` });
      Object.assign(world.style, { left: W / 2 + 'px', top: horizon + EYE * U + 'px' });
      root.style.setProperty('--u', String(U));
      pieces.forEach((p) => {
        if (p.box.rotX) {
          const st = p.node.style;
          st.left = u(p.box.x); st.top = '0'; st.width = u(p.box.w); st.height = u(p.box.h);
          st.transformOrigin = '50% 0';
          st.transform = `translateZ(${u(-p.box.z)}) rotateX(-90deg)`;
        } else if (!p.box.person) place(p);
        else Object.assign(p.node.style, { left: u(p.box.x), top: u(p.box.y), width: u(p.box.w), height: u(p.box.h) });
      });
      return true;
    }

    function cull() {
      pieces.forEach((p) => {
        const show = p.s1 > cam - BEHIND && p.s0 < cam + VIEW;
        if (show !== p.shown) {
          p.shown = show;
          p.node.style.display = show ? '' : 'none';
        }
      });
      // far away, the Temple waits at the end of the view, as a landmark does
      const ez = Math.min(streetEnd, cam + VIEW - 200);
      end.node.style.transform = `translateZ(${u(-ez)})`;
    }

    function render() {
      world.style.transform = `translateZ(${u(P)}) rotateY(${yaw.toFixed(3)}deg) translateZ(${u(-P)}) translateZ(${u(cam)})`;
      cull();
    }

    function nearest() {
      // the shop just ahead of the walker
      let best = -1, bd = Infinity;
      stops.forEach((st, i) => {
        const d = Math.abs(st.at - cam);
        if (d < bd) { bd = d; best = i; }
      });
      return bd < 900 ? best : -1;
    }
    function setFocus(i) {
      if (i === focus) return;
      if (focus >= 0) stops[focus].house.node.classList.remove('is-focus'), stops[focus].sign.node.classList.remove('is-focus');
      focus = i;
      if (focus >= 0) stops[focus].house.node.classList.add('is-focus'), stops[focus].sign.node.classList.add('is-focus');
      onFocus(focus >= 0 ? stops[focus].shop : null, focus);
    }

    function goTo(i) {
      if (!stops.length) return;
      i = Math.max(0, Math.min(stops.length - 1, i));
      target = stops[i].at;
      lastMove = 0;
      setFocus(i);
      if (reduceMotion.matches) { cam = target; yaw = yawTarget = stops[i].side * 24; render(); }
    }
    const current = () => (focus >= 0 ? focus : stops.findIndex((st) => st.at > cam - 50));
    const next = () => goTo(focus >= 0 ? focus + 1 : Math.max(0, stops.findIndex((st) => st.at > cam + 50)));
    const prev = () => goTo(focus >= 0 ? focus - 1 : Math.max(0, stops.findLastIndex ? stops.findLastIndex((st) => st.at < cam - 50) : 0));

    /* ---------- walking: wheel, drag, swipe, keys ---------- */
    function walk(delta) {
      target = Math.max(camMin, Math.min(camMax, target + delta));
      lastMove = performance.now();
      setFocus(-1);
    }
    function onWheel(ev) {
      ev.preventDefault();
      walk((Math.abs(ev.deltaY) > Math.abs(ev.deltaX) ? ev.deltaY : ev.deltaX) * (ev.deltaMode === 1 ? 40 : 1.6));
    }
    let drag = null;
    function onDown(ev) {
      if (ev.button > 0) return;
      drag = { x: ev.clientX, y: ev.clientY, moved: 0, id: ev.pointerId };
    }
    function onMove(ev) {
      if (!drag || ev.pointerId !== drag.id) return;
      const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
      drag.x = ev.clientX; drag.y = ev.clientY;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      if (drag.moved > 8) {
        if (!drag.captured) { try { root.setPointerCapture(ev.pointerId); } catch { /* not supported */ } drag.captured = true; }
        // pushing the street away (up or left) walks forward
        walk((-dy - dx) * (3.2 / Math.max(0.3, U)) * 0.5);
      }
    }
    function onUp(ev) {
      if (!drag || ev.pointerId !== drag.id) return;
      const wasDrag = drag.moved > 8;
      drag = null;
      if (wasDrag) return;
      const hit = ev.target.closest && ev.target.closest('[data-shop]');
      if (!hit) return;
      const i = Number(hit.dataset.shop);
      if (i === focus && Math.abs(cam - stops[i].at) < 120) onOpen(stops[i].shop);
      else goTo(i);
    }
    function onKey(ev) {
      if (ev.target.closest('input,textarea,select')) return;
      const k = ev.key;
      if (k === 'ArrowRight' || k === 'ArrowUp' || k === 'PageDown') { ev.preventDefault(); next(); }
      else if (k === 'ArrowLeft' || k === 'ArrowDown' || k === 'PageUp') { ev.preventDefault(); prev(); }
      else if (k === 'Home') { ev.preventDefault(); goTo(0); }
      else if (k === 'End') { ev.preventDefault(); goTo(stops.length - 1); }
    }
    root.addEventListener('wheel', onWheel, { passive: false });
    root.addEventListener('pointerdown', onDown);
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerup', onUp);
    root.addEventListener('pointercancel', () => { drag = null; });
    root.addEventListener('keydown', onKey);

    /* ---------- the walk itself ---------- */
    let last = performance.now(), alive = true, visible = true;
    const seen = window.IntersectionObserver ? new IntersectionObserver((entries) => { visible = entries.some((e) => e.isIntersecting); }) : null;
    if (seen) seen.observe(root);
    function tick(now) {
      if (!alive || !root.isConnected) return destroy();
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (visible && !document.hidden) {
        // stopped walking: step to the nearest shop and turn towards it
        if (focus < 0 && lastMove && now - lastMove > 650) {
          lastMove = 0;
          const i = nearest();
          if (i >= 0) goTo(i);
        }
        yawTarget = focus >= 0 && Math.abs(cam - stops[focus].at) < 400 ? stops[focus].side * 24 : 0;
        const k = reduceMotion.matches ? 1 : 1 - Math.exp(-dt * 3.2);
        cam += (target - cam) * k;
        yaw += (yawTarget - yaw) * (reduceMotion.matches ? 1 : 1 - Math.exp(-dt * 2.6));
        if (!reduceMotion.matches) {
          people.forEach((g) => {
            g.d += g.vd * dt;
            g.x += g.vx * dt;
            if (Math.abs(g.x) > WALL - 260) { g.vx = -g.vx; g.x = Math.sign(g.x) * (WALL - 260); g.p.node.classList.toggle('walker--left', g.vx < 0); }
            if (g.d > cam + 6000) g.d = cam + 300;
            if (g.d < cam + 200) g.d = cam + 5800;
            g.p.node.style.transform = `translate3d(${u(g.x)},0,${u(-g.d)})`;
          });
        }
        render();
      }
      requestAnimationFrame(tick);
    }

    const resize = window.ResizeObserver ? new ResizeObserver(() => { if (fit()) render(); }) : null;
    if (resize) resize.observe(root);
    fit();
    people.forEach((g) => { g.p.node.style.transform = `translate3d(${u(g.x)},0,${u(-(cam + 300 + g.d))})`; g.d += cam + 300; });
    if (reduceMotion.matches) people.forEach((g) => g.p.node.classList.remove('walking'));
    render();
    requestAnimationFrame(tick);

    function destroy() {
      alive = false;
      if (resize) resize.disconnect();
      if (seen) seen.disconnect();
      root.removeEventListener('wheel', onWheel);
      root.removeEventListener('keydown', onKey);
    }
    return { next, prev, goTo, destroy, get index() { return current(); }, count: stops.length };
  };
})();
