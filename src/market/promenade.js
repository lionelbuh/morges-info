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
 *     onOpen    (shop) called when a shop (its window, door or sign) is touched or clicked
 *     onLink    (href) called when the Morges.info board or balloon is touched (text.links.board / .balloon)
 *   returns { next(), prev(), goTo(i), destroy(), get index() }
 */
(function () {
  'use strict';
  const TH = (window.TH = window.TH || {});
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // street units: the eye 220 above the pavement, the facades 760 left and right of the walker
  const P = 1300, EYE = 220, WALL = 760, VIEW = 6200, BEHIND = 1250; // the eye stands P before the picture plane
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

  TH.mountPromenade = function mountPromenade({ root, stage, shops = [], text = {}, onFocus = () => {}, onOpen = () => {}, onLink = () => {} } = {}) {
    if (!root || !stage || !TH.SCENE_KIT) return null;
    const K = TH.SCENE_KIT;
    const { n, rect, line, ell, circ } = K;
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
      const body = (o.kind === 'hall' ? K.hotelDeVille(0, w, { name: text.townHall }) : K.grandRueHouse(0, w, o)) + (o.shop ? shopFront(w, o) : '') + rect(0, K.BASE, w, 20, 'class="promenade"');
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
    /* A shop on the ground floor: a large display window (the business's own photos come and go in it,
       see fillWindow), a door, an awning in its colour and its name painted above. */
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
        shop: b,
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
      const sp = piece('ent-plane prom-sign', svg(`0 0 ${SIGN_W} ${SIGN_H}`, sign), {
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
        piece('ent-plane ent-flag', svg('0 0 160 110', pole), { x: sd < 0 ? -WALL : WALL - 160, y: -(700 + (i % 2) * 60), w: 160, h: 110, z }, { s0: z, s1: z + 10 });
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

    let cam = stops.length ? stops[0].at - 900 : -400, yaw = 0;

    /* ---------- street performers, standing on the pavement ---------- */
    if (TH.crowdKit && stops.length > 3) {
      const C = TH.crowdKit, r = C.rng(77);
      [['band', 3, -1], ['juggler', 7, 1], ['bubbles', 11, -1]].forEach(([kind, at, sd]) => {
        if (!stops[at]) return;
        const shape = C.performerShape(kind, r), PS = 1.6;
        const w = (shape.maxX - shape.minX) * PS, h = (shape.bottom - shape.top) * PS;
        const z = stops[at].mid - 380;
        piece('ent-person prom-performer', `<svg viewBox="${shape.minX} ${shape.top} ${shape.maxX - shape.minX} ${shape.bottom - shape.top}" preserveAspectRatio="none" aria-hidden="true" focusable="false">${shape.svg}</svg>`,
          { x: sd * (WALL - 230) - w / 2, y: -h, w, h, z }, { s0: z, s1: z + 10 });
      });
    }

    /* ---------- passers-by, seen from the front when they come towards you, from behind when they walk ahead ---------- */
    const people = [];
    const WK = TH.walkerKit;
    if (TH.crowdKit && WK) {
      const C = TH.crowdKit, r = C.rng(1291);
      const types = ['couple', 'single', 'family', 'grand', 'dog', 'single', 'board', 'balloon'];
      types.forEach((type, i) => {
        const p = piece('ent-person walker prom-walker', '', { x: 0, y: 0, w: 1, h: 1, z: 0, person: true }, { s0: -1e9, s1: 1e9 });
        const g = { p, type, seed: 100 + i * 37, d: 0, x: 0, v: 0, facing: '' };
        respawn(g, r, true);
        people.push(g);
      });
    }
    function build(g) {
      const r = TH.crowdKit.rng(g.seed);
      const shape = g.type === 'board' ? WK.boardCarrier(text.board || '', r, g.facing) : g.type === 'balloon' ? WK.balloonKid(r, g.facing) : WK.group(g.type, r, g.facing);
      const PS = 1.45, w = (shape.maxX - shape.minX) * PS, h = (shape.bottom - shape.top) * PS;
      g.p.box = { x: -w / 2, y: -h, w, h, z: 0, person: true };
      g.p.node.innerHTML = `<svg viewBox="${shape.minX} ${shape.top} ${shape.maxX - shape.minX} ${shape.bottom - shape.top}" preserveAspectRatio="none" aria-hidden="true" focusable="false"><g class="figure">${shape.svg}</g></svg>`;
      Object.assign(g.p.node.style, { left: u(g.p.box.x), top: u(g.p.box.y), width: u(w), height: u(h) });
      // the Morges.info board and balloon lead to the site's own pages
      const link = (text.links || {})[g.type];
      if (link) g.p.node.dataset.link = link;
    }
    // a calm pace; people come from the far end towards the walker, or overtake them and walk ahead
    function respawn(g, r, first) {
      const towards = r() < 0.7;
      const speed = (g.type === 'board' || g.type === 'balloon' ? 42 : 50) + r() * 22;
      g.v = towards ? -speed : speed;
      g.d = first ? cam - 300 + r() * 6000 : towards ? cam + 4200 + r() * 1800 : cam - 1250;
      g.x = (r() < 0.5 ? -1 : 1) * (190 + r() * 260);
      const facing = towards ? 'front' : 'back';
      if (facing !== g.facing) { g.facing = facing; build(g); }
    }
    const walkRng = TH.crowdKit ? TH.crowdKit.rng(4242) : Math.random;

    /* ---------- the camera ---------- */
    let focus = -1, W = 0, H = 0, horizon = 0, glide = null, drawn = '';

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
      drawn = '';
      return true;
    }

    /* The display windows: the business's own photos (those of its page, published with its agreement),
       framed and standing in the window. Filled only when the walker comes near; while the walker stands
       before a shop, one of its frames changes every few seconds, gently (only that one: any change in a
       house drawing has it painted again). */
    function fillWindow(st) {
      st.filled = true;
      const g = st.house.node.querySelector('.vit');
      const photos = st.shop.photos || [];
      if (!g || !photos.length) return;
      const X = +g.dataset.x, Y = +g.dataset.y, Wd = +g.dataset.w, Hd = +g.dataset.h;
      const F = Math.min(3, photos.length), gap = 8, fw = (Wd - gap * (F + 1)) / F, fh = Hd - 10;
      let out = `<rect x="${X}" y="${Y}" width="${Wd}" height="${Hd}" fill="#f2c879" opacity=".18"/>`;
      st.frames = [];
      for (let j = 0; j < F; j++) {
        const fx = X + gap + j * (fw + gap), fy = Y + 6;
        out += rect(n(fx), fy, n(fw), fh, 'fill="#fbf6ea" stroke="#5e4430" stroke-width="1.4"');
        const list = photos.length > F ? photos.map((_, m) => photos[(j + m) % photos.length]) : [photos[j]];
        out += `<g class="vit-frame">${list.map((src, m) => `<image class="vit-img${m === 0 ? ' on' : ''}" href="${esc(src)}" x="${n(fx + 3.5)}" y="${fy + 3.5}" width="${n(fw - 7)}" height="${fh - 7}" preserveAspectRatio="xMidYMid slice"/>`).join('')}</g>`;
      }
      g.innerHTML = out;
      if (photos.length > F) st.frames = [...g.querySelectorAll('.vit-frame')].map((el) => ({ imgs: el.querySelectorAll('.vit-img'), at: 0 }));
    }
    let turn = 0;
    const carousel = reduceMotion.matches ? 0 : setInterval(() => {
      if (document.hidden || glide || focus < 0) return;
      const st = stops[focus];
      if (!st.frames || !st.frames.length) return;
      const fr = st.frames[turn++ % st.frames.length];
      fr.imgs[fr.at].classList.remove('on');
      fr.at = (fr.at + 1) % fr.imgs.length;
      fr.imgs[fr.at].classList.add('on');
    }, 3200);

    function cull() {
      stops.forEach((st) => { if (!st.filled && st.mid > cam - 1500 && st.mid < cam + 4200) fillWindow(st); });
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

    // the street is moved only when the walker moves or turns
    function render() {
      const tf = `translateZ(${u(P)}) rotateY(${yaw.toFixed(2)}deg) translateZ(${u(-P)}) translateZ(${u(cam)})`;
      if (tf === drawn) return;
      drawn = tf;
      world.style.transform = tf;
      cull();
    }

    function setFocus(i) {
      if (i === focus) return;
      if (focus >= 0) stops[focus].house.node.classList.remove('is-focus'), stops[focus].sign.node.classList.remove('is-focus');
      focus = i;
      if (focus >= 0) stops[focus].house.node.classList.add('is-focus'), stops[focus].sign.node.classList.add('is-focus');
      onFocus(focus >= 0 ? stops[focus].shop : null, focus);
    }

    /* One step = from one shop to the next: a short glide of fixed length, then the walker turns
       towards the window. Nothing to steer, nothing to stop. */
    const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    function goTo(i) {
      if (!stops.length) return;
      i = Math.max(0, Math.min(stops.length - 1, i));
      setFocus(i);
      const to = stops[i].at, y1 = stops[i].side * 24;
      if (reduceMotion.matches) { glide = null; cam = to; yaw = y1; render(); return; }
      glide = { from: cam, to, y0: yaw, y1, t0: performance.now(), dur: Math.min(1400, 700 + Math.abs(to - cam) * 0.08) };
    }
    const next = () => goTo(focus + 1);
    const prev = () => goTo(Math.max(0, focus - 1));

    /* ---------- the controls: wheel, swipe, tap, keys ---------- */
    // a wheel or trackpad gesture is one step, however long it goes on
    let gesture = { acc: 0, last: 0, done: false };
    function onWheel(ev) {
      ev.preventDefault();
      const now = performance.now();
      if (now - gesture.last > 240) gesture = { acc: 0, last: now, done: false };
      gesture.last = now;
      if (gesture.done) return;
      gesture.acc += (Math.abs(ev.deltaY) > Math.abs(ev.deltaX) ? ev.deltaY : ev.deltaX) * (ev.deltaMode === 1 ? 40 : 1);
      if (Math.abs(gesture.acc) >= 24) { gesture.done = true; if (gesture.acc > 0) next(); else prev(); }
    }
    // a swipe to the left or upwards goes on to the next shop; a tap on a shop (its window, its door, its
    // sign) goes in; a tap on the Morges.info board or balloon goes to the site's page
    let press = null;
    function onDown(ev) {
      if (ev.button > 0) return;
      press = { x: ev.clientX, y: ev.clientY, id: ev.pointerId, swiped: false };
    }
    // with a mouse, the hand shows what can be opened
    let hover = 0;
    function onHover(ev) {
      if (press || ev.pointerType !== 'mouse' || hover) return;
      const { clientX, clientY } = ev;
      hover = requestAnimationFrame(() => { hover = 0; root.style.cursor = pick(clientX, clientY) ? 'pointer' : ''; });
    }
    function onMove(ev) {
      onHover(ev);
      if (!press || ev.pointerId !== press.id || press.swiped) return;
      const dx = ev.clientX - press.x, dy = ev.clientY - press.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 44) return;
      press.swiped = true;
      const d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
      if (d < 0) next(); else prev();
    }
    function onUp(ev) {
      if (!press || ev.pointerId !== press.id) return;
      const tap = !press.swiped && Math.hypot(ev.clientX - press.x, ev.clientY - press.y) < 12;
      press = null;
      if (!tap) return;
      const hit = pick(ev.clientX, ev.clientY);
      if (hit && hit.link) onLink(hit.link);
      else if (hit) onOpen(stops[hit.shop].shop);
    }
    /* What is under the finger. Browsers find planes in depth unreliably, so the street does it itself:
       the board, the balloon and the hanging signs face the walker (their boxes on screen are enough);
       for the houses, a ray from the eye through the point meets the left or the right row of facades. */
    function pick(cx, cy) {
      const inBox = (node) => { const b = node.getBoundingClientRect(); return cx >= b.left && cx <= b.right && cy >= b.top && cy <= b.bottom; };
      for (const g of people) if (g.p.node.dataset.link && g.d > cam && inBox(g.p.node)) return { link: g.p.node.dataset.link };
      for (const st of stops) if (st.sign.shown && st.sign.box.z > cam && inBox(st.sign.node)) return { shop: st.index };
      const rb = root.getBoundingClientRect();
      const a = (yaw * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a);
      // from the camera's space back to the street's (the inverse of render()'s transform)
      const back = (x, y, z) => ({ x: c * x - sn * (z - P), y, z: sn * x + c * (z - P) + P - cam });
      const E = back(0, -EYE, P), Q = back((cx - rb.left - W / 2) / U, (cy - rb.top - horizon) / U - EYE, 0);
      let best = null;
      [-WALL, WALL].forEach((xw, si) => {
        const t = (xw - E.x) / (Q.x - E.x);
        if (!(t > 0) || (best && t > best.t)) return;
        const y = E.y + t * (Q.y - E.y), sAt = -(E.z + t * (Q.z - E.z));
        if (y > 0) return; // the pavement
        const p = side[si].list.find((h) => h.shown && h.box.z <= sAt && h.s1 >= sAt && y >= -h.box.h);
        best = { t, p };
      });
      return best && best.p && best.p.node.dataset.shop ? { shop: Number(best.p.node.dataset.shop) } : null;
    }
    function onKey(ev) {
      if (ev.target.closest('input,textarea,select')) return;
      const k = ev.key;
      if ((k === ' ' || k === 'Enter') && ev.target.closest('a,button')) return; // their own action
      if (k === 'ArrowRight' || k === 'ArrowUp' || k === 'PageDown' || k === ' ') { ev.preventDefault(); next(); }
      else if (k === 'ArrowLeft' || k === 'ArrowDown' || k === 'PageUp') { ev.preventDefault(); prev(); }
      else if (k === 'Home') { ev.preventDefault(); goTo(0); }
      else if (k === 'End') { ev.preventDefault(); goTo(stops.length - 1); }
      else if (k === 'Enter' && focus >= 0) { ev.preventDefault(); onOpen(stops[focus].shop); }
    }
    const cancel = () => { press = null; };
    root.addEventListener('wheel', onWheel, { passive: false });
    root.addEventListener('pointerdown', onDown);
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerup', onUp);
    root.addEventListener('pointercancel', cancel);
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
        if (glide) {
          const x = Math.min(1, (now - glide.t0) / glide.dur), k = ease(x);
          cam = glide.from + (glide.to - glide.from) * k;
          yaw = glide.y0 + (glide.y1 - glide.y0) * k;
          if (x >= 1) glide = null;
          render();
        }
        if (!reduceMotion.matches) {
          people.forEach((g) => {
            g.d += g.v * dt;
            if (g.d < cam - 1150 || g.d > cam + VIEW) respawn(g, walkRng, false);
            g.p.node.style.transform = `translate3d(${u(g.x)},0,${u(-g.d)})`;
          });
        }
      }
      requestAnimationFrame(tick);
    }

    const resize = window.ResizeObserver ? new ResizeObserver(() => { if (fit()) render(); }) : null;
    if (resize) resize.observe(root);
    fit();
    people.forEach((g) => { g.p.node.style.transform = `translate3d(${u(g.x)},0,${u(-g.d)})`; });
    if (!reduceMotion.matches) people.forEach((g) => g.p.node.classList.add('walking'));
    render();
    requestAnimationFrame(tick);

    function destroy() {
      alive = false;
      cancelAnimationFrame(hover);
      clearInterval(carousel);
      if (resize) resize.disconnect();
      if (seen) seen.disconnect();
      root.removeEventListener('wheel', onWheel);
      root.removeEventListener('pointerdown', onDown);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerup', onUp);
      root.removeEventListener('pointercancel', cancel);
      root.removeEventListener('keydown', onKey);
    }
    return { next, prev, goTo, destroy, get index() { return focus; }, count: stops.length };
  };
})();
