/*
 * PROMENADE — a stroll along the Grand-Rue of Morges, with the Temple at its end.
 *
 * The town houses stand on both sides; each business presented on Morges.info has its shop on the ground
 * floor of a house on the right-hand side: a painted sign band with its name, an awning in its colour, a
 * wrought-iron hanging sign, and its own photos in the window. Other houses, the Hôtel de Ville, lamps,
 * flags, benches, planters, a fountain, street performers and passers-by fill the street. The look is an
 * original drawing inspired by the old town of Morges (the houses of scene.js), never a copy of a real shop
 * front, logo or sign.
 *
 * Light and smooth on any phone: the drawings are turned into pictures once, and the street is painted on
 * a single canvas, column by column for the two rows of facades (as old games did), the rest as flat
 * figures standing in the street. The visitor arrives looking down the street at the Temple, then turns to
 * the shop fronts: the street slides sideways under the finger (or the wheel, the arrows, the buttons).
 * Touching a shop turns the eye down the street once more, to the Temple, and then walks in through its
 * door (onOpen). What is touched is worked out from the same geometry, so a shop, its sign, the Morges.info
 * board and the balloon answer one tap.
 *
 *   TH.mountPromenade({ root, stage, shops, text, onFocus, onOpen, onLink })
 *     shops     [{ id, name, category, type, href, color, photos }] in their order along the street
 *     text      { temple, townHall, board, links: { board, balloon } }
 *     onFocus   (shop | null, index) the shop in the middle of the view (null between shops, or at the start)
 *     onOpen    (shop, index) the walker went into a shop;  onLink (href) the board or the balloon
 *   returns { next(), prev(), goTo(i, instant), enter(i), leave(), destroy(), get index(), count }
 */
(function () {
  'use strict';
  const TH = (window.TH = window.TH || {});
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // street units: the eye 220 above the pavement, the facades 760 left and right of the middle of the street
  const WALL = 760, EYE = 220, NEAR = 40;
  const HK = 2; // a house drawing unit is 2 street units
  const VB_TOP = -140, VB_H = 630; // a house drawing: its roof above, the pavement line at its bottom
  const HOUSE_H = VB_H * HK;
  const SIDE_D = 1250, SIDE_X = WALL - SIDE_D, SIDE = Math.PI / 2; // the shop fronts, seen from across the street
  const LOOK = 0.3; // turned this far from the street's axis, the eye sees the Temple at its end
  const SIGN_W = 300, SIGN_H = 190;
  const SKY = [[0, '#5f9fd6'], [0.55, '#a8cbe4'], [1, '#e6eef0']];
  const FOG = '214,226,232';
  // the drawings' own colours and fonts (as pictures they do not see the page's style sheet)
  const STYLE = '<style>.promenade{fill:#d2c6af}.glass{fill:#4f7380}.shine{fill:#fff;opacity:.13}.lit{fill:#f2b85e;opacity:.5}.bulb{fill:#f4ecd2}.globe{fill:#f8f5ea;stroke:#d6cfbc;stroke-width:1}.banner{fill:#d52b1e}.banner-mark{stroke:#f4f1e8}'
    + 'text{font-family:Georgia,"Times New Roman",serif}.sign-small,.prom-sign-type,.pw-text{font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;font-weight:700}'
    + '.prom-sign-name{font-weight:700;fill:#2a2420}.prom-sign-type{font-size:13px;letter-spacing:1.2px;fill:#6b6157}.pw-mark{font-weight:700;font-size:30px;fill:#1c1b19}.pw-info{fill:#b3121a;font-style:italic}.pw-text{font-size:15px;fill:#3b2f25}</style>';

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
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

  TH.mountPromenade = function mountPromenade({ root, stage, shops = [], text = {}, onFocus = () => {}, onOpen = () => {}, onLink = () => {} } = {}) {
    if (!root || !stage || !TH.SCENE_KIT) return null;
    const K = TH.SCENE_KIT, C = TH.crowdKit, WK = TH.walkerKit;
    const { n, rect, line, circ, ell } = K;
    const S = K.SHUTTERS;
    const links = text.links || {};

    /* ---------- the two rows of houses ---------- */
    const side = [{ s: -3300, list: [] }, { s: -2950, list: [] }]; // left, right
    function house(si, w, body, extra = {}) {
      const row = side[si];
      const h = Object.assign({ si, z0: row.s, z1: row.s + w * HK, w, body, lo: null, hi: null, shop: -1 }, extra);
      row.s = h.z1;
      row.list.push(h);
      return h;
    }
    function houseLook(seed, more = {}) {
      const hsh = hash(seed);
      return Object.assign({
        color: COLORS[hsh % COLORS.length], floors: 3 + (hsh % 3 === 0 ? 2 : hsh % 2), shutter: S[hsh % S.length],
        tile: TILES[(hsh >> 3) % TILES.length], dormers: (hsh >> 5) % 3, chimneyAt: 0.2 + ((hsh >> 7) % 6) / 10,
      }, more);
    }
    function filler(si, seed) {
      const hsh = hash(`f-${si}-${seed}`), w = 270 + (hsh % 6) * 14;
      K.resetLights();
      const o = houseLook(`f-${si}-${seed}`, {
        arches: hsh % 4 === 0 ? 2 + (hsh % 2) : 0,
        awning: hsh % 4 === 1 ? [['#7c2d2a', '#2f5d6e', '#5c7f48', '#6b2d45', '#c27b25'][hsh % 5], '#efe3c8'] : null,
      });
      return house(si, w, K.grandRueHouse(0, w, o) + rect(0, K.BASE, w, 20, 'class="promenade"'), { color: o.color });
    }
    /* A shop on the ground floor: a large display window with the business's own photos (painted in later,
       see compose), a door, an awning in its colour and its name painted above. */
    const SHOP_H = 118, WIN_TOP = 30, WIN_BOTTOM = 20;
    function shopFront(w, color, b) {
      const top = K.BASE - SHOP_H;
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
      f += `<path d="M${wx + 10},${wy + wh} L${n(wx + ww * 0.42)},${wy} H${n(wx + ww * 0.52)} L${wx + 34},${wy + wh} Z" fill="#fff" opacity=".1"/>`;
      f += rect(wx - 6, K.BASE - WIN_BOTTOM, ww + 12, WIN_BOTTOM, `fill="${K.shade(color, -0.28)}"`);
      const dx = w - 72;
      f += rect(dx - 6, top + 18, 60, SHOP_H - 18, `fill="${K.MOLASSE}"`);
      f += rect(dx, top + 24, 48, SHOP_H - 24, `fill="${K.shade(b.color, -0.35)}"`);
      f += rect(dx + 8, top + 32, 32, 40, 'fill="#3a4448"') + circ(dx + 40, top + 84, 2.6, 'fill="#e9c46a"');
      f += K.canvasAwning(8, top + 2, w - 16, [b.color, '#f4efe4']);
      f += K.signBand(n(w * 0.1), top - 50, n(w * 0.8), 30, esc(b.name.toUpperCase()), '#efe3c8', '#3b2f25');
      return { svg: f, frames };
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

    /* Everything else stands in the street as a flat figure facing the walker:
       { x, z, y (its foot above the pavement), w, h (street units), svg: [viewBox, body] } */
    const sprites = [];
    const sprite = (o) => { const sp = Object.assign({ y: 0, tex: null, shop: -1, link: '' }, o); sprites.push(sp); return sp; };

    // a few houses before the first shop, so that the street surrounds the walker from the start
    [0, 1].forEach((si) => { let k = 0; while (side[si].s < -250 + si * 330) filler(si, -10 - k++); });

    /* The shops, in their order, along the right-hand side; a quiet house after every second one. Opposite,
       houses and the Hôtel de Ville, seen when the eye turns down the street. */
    const stops = [];
    shops.forEach((b, i) => {
      const w = 330 + (hash(b.id) % 3) * 16;
      const o = houseLook(b.id, { floors: 3 + (hash(b.id) % 2) });
      K.resetLights();
      const front = shopFront(w, o.color, b);
      const h = house(1, w, K.grandRueHouse(0, w, o) + front.svg + rect(0, K.BASE, w, 20, 'class="promenade"'), { color: o.color, shop: i, frames: front.frames, photos: b.photos || [], turn: front.frames.map(() => 0) });
      // the hanging sign, at the shop's corner, above the passers-by
      const sign = sprite({ x: WALL - 200, z: h.z0 + 120, y: 330, w: SIGN_W * 1.2, h: SIGN_H * 1.2, svg: [`0 0 ${SIGN_W} ${SIGN_H}`, hangingSign(b)], shop: i });
      stops[i] = { shop: b, index: i, side: 1, house: h, sign, mid: (h.z0 + h.z1) / 2 };
      if (i % 2 === 1) filler(1, `1-${i}`);
    });
    const streetEnd = side[1].s + 300;
    {
      let k = 0, townHall = false;
      const at = stops.length > 2 ? stops[2].mid - 300 : 0;
      while (side[0].s < streetEnd) {
        if (!townHall && side[0].s > at) {
          townHall = true;
          K.resetLights();
          house(0, 420, K.hotelDeVille(0, 420, { name: esc(text.townHall || '') }) + rect(0, K.BASE, 420, 20, 'class="promenade"'), { color: '#cfc6ad' });
        } else filler(0, 100 + k++);
      }
      k = 0;
      while (side[1].s < streetEnd) filler(1, 200 + k++);
    }

    // the Temple closes the street, between two houses, larger than the street is wide
    K.resetLights();
    let ex = 0, eb = '';
    eb += K.grandRueHouse(ex, 260, houseLook('end-l', { floors: 4, cols: 2 })); ex += 260;
    eb += K.temple(ex, 560, { towerW: 140, towerH: 330, name: esc(text.temple || 'TEMPLE') }); ex += 560;
    eb += K.grandRueHouse(ex, 260, houseLook('end-r', { floors: 4, cols: 2 })); ex += 260;
    eb += rect(0, K.BASE, ex, 30, 'class="promenade"');
    const EVB_TOP = -420, EVB_H = K.BASE + 30 - EVB_TOP, EK = 3.3;
    const endPlane = { z: streetEnd + 400, w: ex * EK, h: EVB_H * EK, svg: [`0 ${EVB_TOP} ${ex} ${EVB_H}`, eb], tex: null, px: 900 };
    const planes = [endPlane];

    /* ---------- street furniture ---------- */
    const lamp = (x, z) => { K.resetLights(); sprite({ x, z, w: 150, h: 540, svg: ['0 0 120 430', K.twinLamp(60, 430, 60)] }); };
    for (let d = -2600; d < streetEnd; d += 900) lamp(-430, d);
    stops.forEach((st, i) => { if (i % 2 === 0) lamp(WALL - 90, st.house.z0 - 6); });
    for (let d = -2400, i = 0; d < streetEnd - 300; d += 760, i++) {
      [-1, 1].forEach((sd) => {
        const kind = ['swiss', 'morges', 'vaud'][(i + (sd > 0 ? 1 : 0)) % 3];
        const pole = sd < 0
          ? line(0, 30, 120, 0, 'stroke="#2a2a2a" stroke-width="4"') + `<g transform="translate(96,6) scale(2.1)">${K.flag(kind)}</g>`
          : line(160, 30, 40, 0, 'stroke="#2a2a2a" stroke-width="4"') + `<g transform="translate(-6,6) scale(2.1)">${K.flag(kind)}</g>`;
        sprite({ x: sd * (WALL - 80), z: d + 380, y: 720 + (i % 2) * 70, w: 160, h: 110, svg: ['0 0 160 110', pole] });
      });
    }
    const bench = () => {
      let g = rect(10, 40, 220, 16, 'rx="4" fill="#8a5a36"') + rect(10, 14, 220, 14, 'rx="4" fill="#9b6a42"');
      g += rect(28, 56, 12, 44, 'fill="#3a3632"') + rect(200, 56, 12, 44, 'fill="#3a3632"') + rect(28, 24, 8, 30, 'fill="#3a3632"') + rect(204, 24, 8, 30, 'fill="#3a3632"');
      return ['0 0 240 100', g + ell(120, 99, 110, 4, 'fill="rgba(0,0,0,.15)"')];
    };
    const planter = (hue) => ['0 0 140 140', rect(14, 70, 112, 66, `rx="6" fill="${hue}"`) + rect(10, 64, 120, 12, 'rx="4" fill="#5e4a3a"')
      + [[30, 56, '#d23b3b'], [56, 44, '#f2c14e'], [84, 52, '#d23b3b'], [108, 58, '#e98bb0'], [70, 30, '#5c8f45'], [42, 36, '#5c8f45'], [98, 36, '#5c8f45']]
        .map(([cx, cy, c]) => circ(cx, cy, 16, `fill="${c}"`)).join('')];
    const tree = () => ['0 0 260 420', rect(118, 230, 24, 190, 'fill="#6b4a32"') + circ(130, 150, 110, 'fill="#5d8f4a"') + circ(80, 190, 70, 'fill="#6aa052"') + circ(185, 185, 72, 'fill="#4f8040"') + circ(120, 90, 66, 'fill="#74ab5a"')];
    stops.forEach((st, i) => {
      if (i % 3 === 0) sprite({ x: WALL - 170, z: st.house.z1 + 60, w: 300, h: 125, svg: bench() });
      if (i % 3 === 1) sprite({ x: WALL - 100, z: st.house.z0 - 30, w: 150, h: 150, svg: planter(['#b85c38', '#6b7c86', '#8a6d52'][i % 3]) });
    });
    if (stops.length > 2) sprite({ x: -WALL + 300, z: (stops[1].mid + stops[2].mid) / 2, w: 470, h: 450, svg: [`-110 ${K.BASE - 190} 220 210`, K.fountain(0)] });
    [streetEnd - 1300, streetEnd - 600].forEach((z, i) => sprite({ x: (i ? -1 : 1) * (WALL - 160), z, w: 420, h: 680, svg: tree() }));

    // the street performers
    const figureSvg = (shape) => [`${shape.minX} ${shape.top} ${shape.maxX - shape.minX} ${shape.bottom - shape.top}`, shape.svg];
    const PS = 1.45;
    if (C && stops.length > 3) {
      // in front of the quiet houses, so that they do not hide a window
      [['band', 3], ['juggler', 7], ['bubbles', 11]].forEach(([kind, at]) => {
        if (!stops[at]) return;
        const shape = C.performerShape(kind, C.rng(77 + at));
        sprite({ x: WALL - 330, z: stops[at].house.z1 + 290, w: (shape.maxX - shape.minX) * 1.6, h: (shape.bottom - shape.top) * 1.6, svg: figureSvg(shape) });
      });
    }

    /* ---------- passers-by, seen from the front when they come towards you, from behind when they walk ahead ----------
       (with Morges.info's own board, the agenda, and balloon, the site: no third-party advertising) */
    // two steps for each, the legs lifted in turn
    const step = (svg, leg) => svg.replace(`class="fb-l${leg}"`, `class="fb-l${leg}" transform="translate(0,-5)"`).replace(`class="fb-a${leg}"`, `class="fb-a${leg}" transform="translate(0,-2)"`);
    const people = [];
    // the eye: at the start, in the middle of the street looking down it to the Temple
    let view = { z: (stops.length ? stops[0].house.z0 : 0) - 2200, x: 0, yaw: 0 };
    let cam = view.z, yaw = 0, camX = 0;
    // the passers-by walk both ways in front of the shops
    function respawn(g, r, first) {
      const dir = r() < 0.5 ? -1 : 1;
      g.v = dir * ((g.type === 'board' || g.type === 'balloon' ? 42 : 52) + r() * 22);
      g.sp.z = first ? cam - 2500 + r() * 6500 : cam - dir * (1800 + r() * 2000);
      g.sp.x = 230 + r() * 330;
    }
    if (C && WK) {
      const types = ['couple', 'single', 'family', 'grand', 'dog', 'single', 'couple', 'board', 'balloon'];
      const r = C.rng(1291);
      types.forEach((type, i) => {
        const looks = {};
        ['front', 'back'].forEach((facing) => {
          const rr = C.rng(100 + i * 37);
          const shape = type === 'board' ? WK.boardCarrier(text.board || '', rr, facing) : type === 'balloon' ? WK.balloonKid(rr, facing) : WK.group(type, rr, facing);
          const [vb, body] = figureSvg(shape);
          looks[facing] = { w: (shape.maxX - shape.minX) * PS, h: (shape.bottom - shape.top) * PS, frames: [1, 2].map((leg) => ({ svg: [vb, step(body, leg)], tex: null })) };
        });
        const sp = sprite({ x: 0, z: 0, w: 1, h: 1, person: true, link: type === 'board' ? links.board || '' : type === 'balloon' ? links.balloon || '' : '' });
        const g = { sp, looks, type, v: 0, phase: r() };
        sp.walker = g;
        people.push(g);
      });
      people.forEach((g) => respawn(g, r, true));
    }
    const walkRng = C ? C.rng(4242) : Math.random;

    /* ---------- the scene: one canvas, and above it the sideways scrolling (one page per shop) ---------- */
    const canvas = document.createElement('canvas');
    canvas.className = 'prom-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    const ctx = canvas.getContext('2d');
    // the facades are painted on a layer of their own, so that the haze of the distance only touches them
    const layer = document.createElement('canvas'), lctx = layer.getContext('2d');
    stage.innerHTML = '';
    stage.append(canvas);
    root.dataset.shops = String(stops.length);

    /* ---------- the pictures: each drawing becomes a picture once (a sharper one for what is near) ---------- */
    let alive = true, dirty = true;
    function picture([vb, body], pxW, pxH) {
      const svgText = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${pxW}" height="${pxH}" preserveAspectRatio="none">${STYLE}${body}</svg>`;
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText);
      return img.decode().then(() => {
        const c = document.createElement('canvas');
        c.width = pxW; c.height = pxH;
        c.getContext('2d').drawImage(img, 0, 0, pxW, pxH);
        return c;
      });
    }
    const jobs = [];
    let busy = 0;
    function pump() {
      while (alive && busy < 2 && jobs.length) {
        const job = jobs.shift();
        busy++;
        job().catch(() => {}).finally(() => { busy--; dirty = true; pump(); });
      }
    }
    const queue = (job, first) => { if (first) jobs.unshift(job); else jobs.push(job); pump(); };
    const svgOf = (h) => [`0 ${VB_TOP} ${h.w} ${VB_H}`, h.body];

    // the business's own photos (published on its page with its agreement), in its window frames
    const photoCache = new Map();
    function photo(src) {
      if (!photoCache.has(src)) {
        const img = new Image();
        const entry = { img, ok: false };
        img.onload = () => { entry.ok = true; stops.forEach((st) => { if (st.house.photos.includes(src) && st.house.hi) compose(st.house); }); };
        img.src = src;
        photoCache.set(src, entry);
      }
      return photoCache.get(src);
    }
    function compose(h) {
      if (!h.base || !h.hi) return;
      const c = h.hi.getContext('2d');
      c.drawImage(h.base, 0, 0);
      const kx = h.base.width / h.w, ky = h.base.height / VB_H;
      h.frames.forEach((fr, j) => {
        const list = h.photos.length > h.frames.length ? h.photos : h.photos.slice(j, j + 1);
        const p = photo(list[(j + h.turn[j]) % list.length]);
        if (!p.ok) return;
        const dw = fr.w * kx, dh = fr.h * ky, iw = p.img.naturalWidth, ih = p.img.naturalHeight;
        const cover = iw / ih > dw / dh ? [ih * (dw / dh), ih] : [iw, iw / (dw / dh)];
        c.drawImage(p.img, (iw - cover[0]) / 2, (ih - cover[1]) / 2, cover[0], cover[1], fr.x * kx, (fr.y - VB_TOP) * ky, dw, dh);
      });
      dirty = true;
    }
    let HI = 900;
    function wantHi(h) {
      if (h.hi || h.pending) return;
      h.pending = true;
      const pxH = HI, pxW = Math.round((pxH * h.w) / VB_H);
      queue(() => picture(svgOf(h), pxW, pxH).then((c) => {
        h.pending = false;
        if (!alive) return;
        if (h.frames && h.frames.length) {
          h.base = c;
          h.hi = document.createElement('canvas');
          h.hi.width = c.width; h.hi.height = c.height;
          compose(h);
        } else h.hi = c;
      }, () => { h.pending = false; }), true);
    }
    // small pictures first, for the whole street; sharper ones then come around the walker
    queue(() => picture(endPlane.svg, Math.round((endPlane.px * ex) / EVB_H), endPlane.px).then((c) => { endPlane.tex = c; }));
    [0, 1].forEach((si) => side[si].list.forEach((h) => queue(() => picture(svgOf(h), Math.round((170 * h.w) / VB_H), 170).then((c) => { h.lo = c; }))));
    sprites.forEach((sp) => {
      if (sp.person) return;
      const pxH = Math.min(520, Math.round(sp.h * 0.9)), pxW = Math.max(8, Math.round((pxH * sp.w) / sp.h));
      queue(() => picture(sp.svg, pxW, pxH).then((c) => { sp.tex = c; }));
    });
    people.forEach((g) => ['front', 'back'].forEach((facing) => g.looks[facing].frames.forEach((fr) => {
      const look = g.looks[facing], pxH = Math.round(look.h * 0.9), pxW = Math.round((pxH * look.w) / look.h);
      queue(() => picture(fr.svg, pxW, pxH).then((c) => { fr.tex = c; }));
    })));

    /* ---------- the camera: looking down the street (yaw 0) or at the shop fronts (yaw 90°) ---------- */
    let W = 0, H = 0, dpr = 1, f = 400, horizon = 0, focus = -1;
    let fDown = 400, fSide = 400, hDown = 0, hSide = 0;
    function fit() {
      W = root.clientWidth; H = root.clientHeight;
      if (!W || !H) return false;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      layer.width = canvas.width; layer.height = canvas.height;
      // down the street, a wide eye: about 1500 units (portrait) to 1800 (landscape) across, 1300 ahead
      fDown = (W / (W / H < 1 ? 1500 : 1800)) * 1300;
      hDown = H * (W / H < 1 ? 0.52 : 0.47);
      // at the shop fronts: a whole house from its roof to the pavement fills the height
      fSide = (H * SIDE_D) / 1700;
      hSide = H * 0.7;
      HI = Math.min(1500, Math.max(500, Math.round(H * dpr * 1.05)));
      skyFill = null;
      lens();
      dirty = true;
      return true;
    }
    // between the two, the lens follows the turn of the head
    function lens() {
      const k = Math.max(0, Math.min(1, Math.sin(yaw)));
      const nf = fDown + (fSide - fDown) * k, nh = hDown + (hSide - hDown) * k;
      if (nh !== horizon) skyFill = null;
      f = nf; horizon = nh;
    }
    const zMin = stops.length ? stops[0].house.z0 - 400 : 0;
    const zMax = stops.length ? stops[stops.length - 1].house.z1 + 400 : 0;
    const clampZ = (z) => Math.max(zMin, Math.min(zMax, z));
    const front = (z) => ({ z: clampZ(z), x: SIDE_X, yaw: SIDE });
    const atFronts = () => view.yaw > 1.2 && view.x <= SIDE_X + 1;
    // street units for one pixel of the shop fronts
    const unit = () => SIDE_D / fSide;

    /* ---------- painting the street ---------- */
    let hits = []; // what can be touched, where it was painted, nearest last
    const toCam = (x, z) => {
      const rx = x - camX, rz = z - cam, c = Math.cos(yaw), s = Math.sin(yaw);
      return { X: rx * c - rz * s, Z: rx * s + rz * c };
    };
    const sx = (X, Z) => W / 2 + (f * X) / Z;
    const sy = (y, Z) => horizon + (f * (EYE - y)) / Z;
    function find(list, z) {
      let lo = 0, hi = list.length - 1;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1, h = list[mid];
        if (z < h.z0) hi = mid - 1; else if (z >= h.z1) lo = mid + 1; else return h;
      }
      return null;
    }
    // the ray from the eye through column cx meets the left or the right row of facades
    function wallAt(cx) {
      const ang = yaw + Math.atan((cx - W / 2) / f), dx = Math.sin(ang), dz = Math.cos(ang);
      if (Math.abs(dx) < 1e-5) return null;
      const si = dx < 0 ? 0 : 1, t = ((si ? WALL : -WALL) - camX) / dx, z = cam + t * dz;
      if (t <= 0) return null;
      const h = find(side[si].list, z);
      if (!h) return null;
      const depth = t * Math.cos(ang - yaw);
      const u = si === 0 ? (z - h.z0) / (h.z1 - h.z0) : (h.z1 - z) / (h.z1 - h.z0);
      return { h, u, depth, top: sy(HOUSE_H, depth), bottom: sy(0, depth) };
    }
    function clip(a, b) {
      const k = (NEAR - a.Z) / (b.Z - a.Z);
      return { X: a.X + (b.X - a.X) * k, Z: NEAR };
    }
    function groundLine(x1, z1, x2, z2) {
      let a = toCam(x1, z1), b = toCam(x2, z2);
      if (a.Z < NEAR && b.Z < NEAR) return;
      if (a.Z < NEAR) a = clip(a, b);
      if (b.Z < NEAR) b = clip(b, a);
      ctx.moveTo(sx(a.X, a.Z), sy(0, a.Z));
      ctx.lineTo(sx(b.X, b.Z), sy(0, b.Z));
    }
    function groundPolygon(pts) {
      const c = pts.map(([x, z]) => toCam(x, z)), out = [];
      c.forEach((a, i) => {
        const b = c[(i + 1) % c.length];
        if (a.Z >= NEAR) out.push(a);
        if ((a.Z >= NEAR) !== (b.Z >= NEAR)) out.push(clip(a, b));
      });
      if (out.length < 3) return;
      ctx.beginPath();
      out.forEach((p, i) => { if (i) ctx.lineTo(sx(p.X, p.Z), sy(0, p.Z)); else ctx.moveTo(sx(p.X, p.Z), sy(0, p.Z)); });
      ctx.closePath();
      ctx.fill();
    }
    let skyFill = null, floorFill = null;
    function paint(now) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!skyFill) {
        skyFill = ctx.createLinearGradient(0, 0, 0, horizon);
        SKY.forEach(([o, c]) => skyFill.addColorStop(o, c));
        floorFill = ctx.createLinearGradient(0, horizon, 0, H);
        floorFill.addColorStop(0, '#cfc4b0'); floorFill.addColorStop(1, '#b9ab94');
      }
      ctx.fillStyle = skyFill; ctx.fillRect(0, 0, W, horizon + 1);
      // a few clouds, far away: they follow the gaze only
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      [[0.15, 0.12, 70], [0.62, 0.2, 90], [0.9, 0.08, 50], [1.35, 0.16, 80]].forEach(([cx, cy, rw]) => {
        const span = W * 1.6, x = (((cx * W - yaw * W * 0.9 - cam * 0.04) % span) + span) % span - W * 0.3;
        ctx.beginPath();
        ctx.ellipse(x, cy * horizon + 20, rw, rw * 0.28, 0, 0, Math.PI * 2);
        ctx.ellipse(x + rw * 0.35, cy * horizon + 10, rw * 0.55, rw * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = floorFill; ctx.fillRect(0, horizon, W, H - horizon);
      // the pavement: darker cobbles in the middle, joints, gutters along the houses
      ctx.fillStyle = 'rgba(120,100,82,.2)';
      groundPolygon([[-330, cam - 600], [330, cam - 600], [330, streetEnd + 400], [-330, streetEnd + 400]]);
      ctx.strokeStyle = 'rgba(90,72,58,.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let z = Math.floor((cam - 200) / 180) * 180; z < Math.min(streetEnd + 400, cam + 9000); z += 180) groundLine(-WALL, z, WALL, z);
      [-WALL + 40, -330, 330, WALL - 40].forEach((x) => groundLine(x, cam - 600, x, streetEnd + 400));
      ctx.stroke();

      // the Temple at the end of the street, and the other end behind
      planes.forEach((pl) => {
        if (!pl.tex || toCam(0, pl.z).Z <= NEAR) return;
        // far away, the Temple keeps the size it has from 8000 units: it rises above the end of the street
        const strips = 24, tex = pl.tex, k = Math.max(1, (pl.z - cam) / 8000), pw = pl.w * k, ph = pl.h * k;
        for (let i = 0; i < strips; i++) {
          const xa = -pw / 2 + (pw * i) / strips;
          const a = toCam(xa, pl.z), b = toCam(xa + pw / strips, pl.z);
          if (a.Z < NEAR || b.Z < NEAR) continue;
          const zm = (a.Z + b.Z) / 2, x1 = sx(a.X, a.Z), x2 = sx(b.X, b.Z);
          ctx.drawImage(tex, (tex.width * i) / strips, 0, tex.width / strips, tex.height, Math.min(x1, x2), sy(ph, zm), Math.abs(x2 - x1) + 0.6, (f * ph) / zm);
        }
      });

      // the two rows of facades, one column of pixels at a time
      lctx.setTransform(1, 0, 0, 1, 0, 0);
      lctx.clearRect(0, 0, layer.width, layer.height);
      const veil = [];
      for (let px = 0; px < layer.width; px++) {
        const hit = wallAt((px + 0.5) / dpr);
        if (!hit) continue;
        const { h, u, depth } = hit, top = hit.top * dpr, bottom = hit.bottom * dpr;
        const tex = h.hi || h.lo;
        if (tex) lctx.drawImage(tex, Math.min(tex.width - 1, u * tex.width), 0, 1, tex.height, px, top, 1, bottom - top);
        else { lctx.fillStyle = h.color; const tp = sy(HOUSE_H * 0.82, depth) * dpr; lctx.fillRect(px, tp, 1, bottom - tp); }
        // the far end fades into the air; the right-hand row stands a little in the shade
        const fog = Math.min(0.5, depth / 22000);
        if (fog > 0.02 || h.si) veil.push(px, top, bottom - top, fog, h.si);
      }
      lctx.globalCompositeOperation = 'source-atop';
      for (let i = 0; i < veil.length; i += 5) {
        const [px, top, hh, fog, si] = veil.slice(i, i + 5);
        if (fog > 0.02) { lctx.fillStyle = `rgba(${FOG},${fog.toFixed(3)})`; lctx.fillRect(px, top, 1, hh); }
        if (si) { lctx.fillStyle = 'rgba(60,45,35,.06)'; lctx.fillRect(px, top, 1, hh); }
      }
      lctx.globalCompositeOperation = 'source-over';
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(layer, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // what stands in the street, far to near
      const t = now / 1000, list = [];
      sprites.forEach((sp) => {
        const c = toCam(sp.x, sp.z);
        if (c.Z < NEAR * 2 || c.Z > 16000) return;
        const w = (f * sp.w) / c.Z, x = sx(c.X, c.Z);
        if (x + w / 2 < -20 || x - w / 2 > W + 20) return;
        list.push({ sp, Z: c.Z, x, w });
      });
      list.sort((a, b) => b.Z - a.Z);
      hits = [];
      list.forEach(({ sp, Z, x, w }) => {
        let tex = sp.tex;
        if (sp.walker) {
          const g = sp.walker, look = g.looks[g.v < 0 ? 'front' : 'back'];
          sp.w = look.w; sp.h = look.h;
          tex = look.frames[reduceMotion.matches ? 0 : Math.floor(t * 2.6 + g.phase * 2) % 2].tex;
        }
        if (!tex) return;
        const hh = (f * sp.h) / Z, bottom = sy(sp.y, Z);
        ctx.drawImage(tex, x - w / 2, bottom - hh, w, hh);
        if (sp.shop >= 0 || sp.link) hits.push({ sp, x0: x - w / 2, x1: x + w / 2, y0: bottom - hh, y1: bottom });
      });
    }

    // what is under the finger: the nearest sign, board or balloon, else the facade the ray meets
    function pick(cx, cy) {
      for (let i = hits.length - 1; i >= 0; i--) {
        const hh = hits[i];
        if (cx >= hh.x0 && cx <= hh.x1 && cy >= hh.y0 && cy <= hh.y1) return hh.sp.link ? { link: hh.sp.link } : { shop: hh.sp.shop };
      }
      const hit = wallAt(cx);
      if (hit && cy >= hit.top && cy <= hit.bottom && hit.h.shop >= 0) return { shop: hit.h.shop };
      return null;
    }
    // where the window of the shop in front of the walker is on the screen
    function spot() {
      if (focus < 0) return null;
      const h = stops[focus].house, c = toCam(stops[focus].side * WALL, (h.z0 + h.z1) / 2);
      return c.Z > NEAR ? { x: Math.round(sx(c.X, c.Z)), y: Math.round(sy(80, c.Z)) } : null;
    }

    /* ---------- focus, the windows' photos, the pictures to sharpen ---------- */
    function setFocus(i) {
      if (i === focus) return;
      focus = i;
      onFocus(i >= 0 ? stops[i].shop : null, i);
    }
    let lastSharpen = 0;
    function sharpen(now) {
      if (now - lastSharpen < 250) return;
      lastSharpen = now;
      [0, 1].forEach((si) => side[si].list.forEach((h) => {
        const d = (h.z0 + h.z1) / 2 - cam;
        if (d > -2600 && d < 4200) wantHi(h);
        else if (h.hi && (d < -4000 || d > 9000)) { h.hi = null; h.base = null; }
      }));
    }
    let turn = 0;
    const carousel = reduceMotion.matches ? 0 : setInterval(() => {
      if (document.hidden || focus < 0) return;
      const h = stops[focus].house;
      if (!h.frames || !h.frames.length || h.photos.length <= h.frames.length) return;
      const j = turn++ % h.frames.length;
      h.turn[j] = (h.turn[j] + 1) % h.photos.length;
      compose(h);
    }, 3200);

    /* ---------- moving the eye: a short film of poses, or the finger ---------- */
    let film = null, vel = 0;
    function play(poses, then) {
      vel = 0;
      if (reduceMotion.matches) {
        film = null;
        view = Object.assign({}, poses[poses.length - 1]);
        dirty = true;
        if (then) then();
        return;
      }
      film = { from: Object.assign({}, view), poses, i: 0, t0: performance.now(), then };
    }
    function roll(now) {
      const p = film.poses[film.i], k = Math.min(1, (now - film.t0) / p.dur), e = ease(k), a = film.from;
      view = { z: a.z + (p.z - a.z) * e, x: a.x + (p.x - a.x) * e, yaw: a.yaw + (p.yaw - a.yaw) * e };
      if (k < 1) return;
      film.from = { z: p.z, x: p.x, yaw: p.yaw };
      film.i++;
      film.t0 = now;
      if (film.i >= film.poses.length) { const then = film.then; film = null; if (then) then(); }
    }
    function goTo(i, instant) {
      if (!stops.length) return;
      i = Math.max(0, Math.min(stops.length - 1, i));
      const to = front(stops[i].mid);
      aimAt = i;
      setFocus(i);
      if (instant) { film = null; vel = 0; view = to; dirty = true; return; }
      const dur = view.yaw < SIDE - 0.01 ? 1700 : Math.min(1500, 450 + Math.abs(to.z - view.z) * 0.4);
      play([Object.assign({ dur }, to)]);
    }
    // the next shop to the right (or the left): after the one in view, else after the middle of the view
    let aimAt = -1;
    function stepTo(dir) {
      if (!stops.length) return;
      if (!atFronts() && !film) return goTo(0);
      const base = film ? aimAt : focus;
      if (base >= 0) return goTo(base + dir);
      const z = view.z;
      let i = -1;
      if (dir > 0) i = stops.findIndex((st) => st.mid > z + 20);
      else for (let j = stops.length - 1; j >= 0; j--) if (stops[j].mid < z - 20) { i = j; break; }
      if (i >= 0) goTo(i);
    }
    const next = () => stepTo(1);
    const prev = () => stepTo(-1);
    // going in: the eye turns down the street to the Temple, then walks to the shop's door
    let inside = false;
    function enter(i) {
      if (!stops[i] || inside) return;
      inside = true;
      const st = stops[i];
      setFocus(i);
      play([
        { dur: 800, z: st.mid - 500, x: SIDE_X + 200, yaw: LOOK },
        { dur: 700, z: st.mid - 500, x: SIDE_X + 200, yaw: LOOK },
        { dur: 1000, z: st.mid, x: WALL - 380, yaw: SIDE },
      ], () => onOpen(st.shop, i));
    }
    // and back out, in front of the shop
    function leave() {
      inside = false;
      if (focus >= 0) play([Object.assign({ dur: 700 }, front(stops[focus].mid))]);
    }
    let wheelAt = 0;
    const live = () => root.classList.contains('is-open') && !inside; // until the visitor enters, the page scrolls as usual
    function onWheel(ev) {
      if (!live()) return;
      ev.preventDefault();
      if (film && atFronts()) film = null; // a glide along the shops gives way to the wheel
      if (film) return;
      if (!atFronts()) { if (performance.now() - wheelAt > 400) goTo(0); wheelAt = performance.now(); return; }
      const d = (Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? ev.deltaX : ev.deltaY) * (ev.deltaMode === 1 ? 40 : 1);
      view = front(view.z + d * unit() * 1.2);
      vel = 0;
      dirty = true;
    }
    // the street slides under the finger (or the mouse) and glides on a little when let go; a touch that
    // does not move is a tap
    let press = null, hover = 0;
    function onDown(ev) {
      if (ev.button > 0 || !live()) return;
      ev.preventDefault();
      try { stage.setPointerCapture(ev.pointerId); } catch { /* not supported */ }
      if (film && atFronts()) film = null; // and to the finger
      press = { x: ev.clientX, y: ev.clientY, id: ev.pointerId, z0: view.z, moved: false, lx: ev.clientX, lt: performance.now(), v: 0 };
      vel = 0;
    }
    function onMove(ev) {
      if (press && ev.pointerId === press.id) {
        const dx = ev.clientX - press.x, dy = ev.clientY - press.y;
        if (!press.moved && Math.hypot(dx, dy) > 10) press.moved = true;
        if (press.moved && atFronts() && !film) {
          view = front(press.z0 - dx * unit());
          const now = performance.now(), dt = Math.max(1, now - press.lt);
          press.v = 0.7 * press.v + 0.3 * ((-(ev.clientX - press.lx) * unit()) / dt);
          press.lx = ev.clientX; press.lt = now;
          dirty = true;
        }
        return;
      }
      if (ev.pointerType === 'mouse' && !hover) {
        const rb = root.getBoundingClientRect(), x = ev.clientX - rb.left, y = ev.clientY - rb.top;
        hover = requestAnimationFrame(() => { hover = 0; stage.style.cursor = pick(x, y) ? 'pointer' : ''; });
      }
    }
    function onUp(ev) {
      if (!press || ev.pointerId !== press.id) return;
      const pr = press;
      press = null;
      if (!atFronts() && !film) { goTo(0); return; } // the first touch turns to the shops
      if (pr.moved) {
        if (performance.now() - pr.lt < 80) vel = Math.max(-6, Math.min(6, pr.v));
        return;
      }
      if (film) return;
      const rb = root.getBoundingClientRect();
      const hit = pick(ev.clientX - rb.left, ev.clientY - rb.top);
      if (hit && hit.link) onLink(hit.link);
      else if (hit) enter(hit.shop);
    }
    function onKey(ev) {
      if (ev.target.closest('input,textarea,select') || inside) return;
      const key = ev.key;
      if ((key === ' ' || key === 'Enter') && ev.target.closest('a,button')) return; // their own action
      if (key === 'ArrowRight' || key === 'ArrowDown' || key === 'PageDown' || key === ' ') { ev.preventDefault(); next(); }
      else if (key === 'ArrowLeft' || key === 'ArrowUp' || key === 'PageUp') { ev.preventDefault(); prev(); }
      else if (key === 'Home') { ev.preventDefault(); goTo(0); }
      else if (key === 'End') { ev.preventDefault(); goTo(stops.length - 1); }
      else if (key === 'Enter' && focus >= 0) { ev.preventDefault(); enter(focus); }
    }
    const cancel = () => { press = null; };
    root.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', cancel);
    root.addEventListener('keydown', onKey);

    // the shop in the middle of the view
    function track() {
      if (inside || view.yaw < 1.2) return;
      const st = stops.find((s) => view.z >= s.house.z0 - 150 && view.z < s.house.z1 + 150);
      setFocus(st ? st.index : -1);
    }

    /* ---------- the walk itself ---------- */
    let last = performance.now(), lastPaint = 0, visible = true;
    const seen = window.IntersectionObserver ? new IntersectionObserver((entries) => { visible = entries.some((en) => en.isIntersecting); }) : null;
    if (seen) seen.observe(root);
    function tick(now) {
      if (!alive) return;
      if (!root.isConnected) { destroy(); return; }
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (visible && !document.hidden && W) {
        if (film) roll(now);
        else if (vel && !press) {
          // the glide after a flick slows down
          view = front(view.z + vel * dt * 1000);
          vel *= Math.pow(0.05, dt);
          if (Math.abs(vel) < 0.03 || view.z <= zMin || view.z >= zMax) vel = 0;
        }
        if (view.z !== cam || view.yaw !== yaw || view.x !== camX) { cam = view.z; yaw = view.yaw; camX = view.x; lens(); dirty = true; }
        track();
        if (!reduceMotion.matches && people.length) {
          people.forEach((g) => {
            g.sp.z += g.v * dt;
            if (Math.abs(g.sp.z - cam) > 5200) respawn(g, walkRng, false);
          });
          if (now - lastPaint > 33) dirty = true; // the passers-by: about 30 pictures a second is plenty
        }
        sharpen(now);
        if (dirty) {
          dirty = false;
          lastPaint = now;
          paint(now);
          const sp = spot();
          root.dataset.spot = sp ? `${sp.x},${sp.y}` : '';
        }
      }
      requestAnimationFrame(tick);
    }

    const resize = window.ResizeObserver ? new ResizeObserver(() => fit()) : null;
    if (resize) resize.observe(root);
    fit();
    requestAnimationFrame(tick);

    function destroy() {
      alive = false;
      clearInterval(carousel);
      cancelAnimationFrame(hover);
      if (resize) resize.disconnect();
      if (seen) seen.disconnect();
      root.removeEventListener('wheel', onWheel);
      root.removeEventListener('keydown', onKey);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', cancel);
    }
    return { next, prev, goTo, enter, leave, destroy, get index() { return focus; }, count: stops.length };
  };
})();
