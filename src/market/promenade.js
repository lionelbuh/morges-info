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
 * The street scrolls sideways like any page (finger, wheel, mouse drag, arrows, buttons). When the visitor
 * stops in front of a shop for two seconds, the view leans towards its window (onPeek: the page shows its
 * photos); walking on steps back. Touching a shop walks up to its door and goes in, the view zooming through
 * the door (onOpen); the page then shows the shop's room.
 *
 *   TH.mountPromenade({ root, stage, shops, text, onFocus, onPeek, onDoor, onOpen, onLink })
 *     shops     [{ id, name, category, type, href, color, photos }] in their order along the street
 *     text      { temple, townHall, board, links: { board, balloon } }
 *     onFocus   (shop | null, index) the shop in the middle of the view (null at the Temple or the castle)
 *     onPeek    (shop | null, index) the visitor has been looking in a shop's window for a while (null: walking on)
 *     onDoor    (shop, index) the walker opens a shop's door (the zoom through it begins)
 *     onOpen    (shop, index) the walker went into a shop;  onLink (href) the sign carrier or the balloon
 *   returns { next(), prev(), goTo(i, instant), enter(i), leave(), destroy(), get index(), get peeking(), count }
 */
(function () {
  'use strict';
  const TH = (window.TH = window.TH || {});
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // the drawing: street units, the facades standing on y = BASE (scene.js), the street in front down to BOTTOM
  const TOP = -80, BOTTOM = 660, VH = BOTTOM - TOP;
  const LANE_FAR = 506, LANE_NEAR = 590;


  // the houses' looks, picked from a name so that a shop keeps its house from one visit to the next
  const COLORS = ['#e9d8b0', '#e2b79a', '#cfd6c3', '#f0e3c4', '#e8c9bf', '#ecd59c', '#d9c3a5', '#dfe3df', '#f2e6cf', '#cdd8de', '#f4f0e6', '#e4ddd0', '#d7cfc0'];
  const TILES = ['#9b4a32', '#8a3f2c', '#a65a3a', '#6e5a50', '#7d4634'];
  const hash = (str) => { let h = 2166136261; for (const ch of String(str)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };

  TH.mountPromenade = function mountPromenade({ root, stage, shops = [], text = {}, onFocus = () => {}, onPeek = () => {}, onDoor = () => {}, onOpen = () => {}, onLink = () => {} } = {}) {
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
      f += fascia(w, top, b);
      return { svg: f, frames, door: { x: dx + 24, y: BASE - 50 } };
    }
    /* ---------- the shop signs: each after the shop's activity and its own colours ---------- */
    const lum = (hex) => { const c = hex.replace('#', ''); const [r, g, bl] = [0, 2, 4].map((i) => parseInt(c.substr(i, 2), 16) / 255); return 0.2126 * r + 0.7152 * g + 0.0722 * bl; };
    // the business's own colours (its chalet's): main, light, dark
    const palette = (b) => {
      const [main = b.color, light = '#f4ecd6', dark] = b.palette || [];
      const deep = dark && lum(dark) < 0.3 ? dark : K.shade(main, -0.5);
      return { main, light: lum(light) > 0.7 ? light : '#f4ecd6', deep };
    };
    const SIGN_STYLES = {
      grocery: { bg: () => '#1f4a32', ink: () => '#f4ecd6', accent: '#d9b45a', frame: 'brass', shape: 'chamfer', caps: true, icon: 'basket', lamps: true },
      cafe: { bg: (p) => p.deep, ink: (p) => p.light, accent: '#e2c28a', frame: 'wood', shape: 'arch', italic: true, icon: 'cup' },
      bakery: { bg: () => '#5a3420', ink: () => '#f6e7c8', accent: '#e2c28a', frame: 'wood', shape: 'arch', italic: true, icon: 'wheat', lamps: true },
      jewellery: { bg: () => '#121417', ink: () => 'url(#pr-gold)', accent: '#d9b45a', frame: 'brass', double: true, shape: 'rect', caps: true, spacing: 0.22, icon: 'diamond', lamps: true },
      florist: { bg: (p) => K.shade(p.main, 0.55), ink: (p) => p.deep, accent: '#c96f86', frame: 'wood', shape: 'arch', italic: true, icon: 'flower' },
      fashion: { bg: () => '#f6f3ee', ink: () => '#141414', accent: '#141414', frame: 'iron', shape: 'rect', caps: true, spacing: 0.3, sans: true, icon: null },
      toys: { bg: (p) => p.main, ink: (p) => p.light, accent: '#f2c14e', frame: 'wood', shape: 'round', icon: 'star' },
      gifts: { bg: (p) => p.deep, ink: (p) => p.light, accent: '#d9b45a', frame: 'wood', shape: 'chamfer', caps: true, icon: 'bag' },
      wellness: { bg: (p) => p.deep, ink: (p) => p.light, accent: '#e8d9b0', frame: 'brass', shape: 'pill', icon: 'leaf' },
      pets: { bg: (p) => p.deep, ink: (p) => p.light, accent: '#f2c79a', frame: 'wood', shape: 'round', icon: 'paw' },
    };
    const SIGN_ICONS = {
      basket: '<path d="M-11,-2 h22 l-3,12 h-16 Z M-7,-2 l4,-8 M7,-2 l-4,-8 M-4,2 v5 M0,2 v5 M4,2 v5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>',
      cup: '<path d="M-9,-6 h15 v7 q0,8 -7.5,8 q-7.5,0 -7.5,-8 Z M6,-3 q6,0 5,5 q-1,3 -5,3 M-11,11 h19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M-4,-10 q-2,-3 0,-6 M1,-10 q-2,-3 0,-6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
      wheat: '<path d="M0,12 V-12 M0,-8 q-6,-2 -7,-7 q6,1 7,7 M0,-8 q6,-2 7,-7 q-6,1 -7,7 M0,0 q-6,-2 -7,-7 q6,1 7,7 M0,0 q6,-2 7,-7 q-6,1 -7,7" fill="none" stroke="currentColor" stroke-width="2"/>',
      diamond: '<path d="M-10,-4 l4,-6 h12 l4,6 l-10,13 Z M-10,-4 h20 M-3,-10 l-2,6 l5,13 l5,-13 l-2,-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
      flower: '<g fill="none" stroke="currentColor" stroke-width="2"><circle cx="0" cy="-4" r="3"/><path d="M0,-7 q-3,-6 0,-8 q3,2 0,8 M3,-4 q6,-3 8,0 q-2,3 -8,0 M-3,-4 q-6,-3 -8,0 q2,3 8,0 M0,-1 v13 M0,7 q4,-4 7,-3"/></g>',
      star: '<path d="M0,-11 l3,7 h8 l-6.5,5 l2.5,8 l-7,-5 l-7,5 l2.5,-8 l-6.5,-5 h8 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
      bag: '<path d="M-9,-4 h18 l-2,15 h-14 Z M-5,-4 v-2 q0,-6 5,-6 q5,0 5,6 v2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
      leaf: '<path d="M-9,10 q-2,-18 16,-21 q2,18 -16,21 Z M-9,10 l12,-14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
      paw: '<g fill="currentColor"><ellipse cx="0" cy="5" rx="6" ry="5"/><circle cx="-7.5" cy="-2.5" r="2.8"/><circle cx="7.5" cy="-2.5" r="2.8"/><circle cx="-3.2" cy="-8.5" r="2.8"/><circle cx="3.2" cy="-8.5" r="2.8"/></g>',
    };
    const signLook = (b) => {
      const st = SIGN_STYLES[b.style] || SIGN_STYLES.gifts;
      const p = palette(b);
      return Object.assign({}, st, { bgColor: st.bg(p), inkColor: st.ink(p) });
    };
    // the outline of a sign board of width w, height h at (x, y)
    function boardPath(shape, x, y, w, h) {
      const c = Math.min(10, h * 0.22);
      if (shape === 'chamfer') return `M${x + c},${y} H${x + w - c} L${x + w},${y + c} V${y + h - c} L${x + w - c},${y + h} H${x + c} L${x},${y + h - c} V${y + c} Z`;
      if (shape === 'arch') return `M${x},${y + h} V${y + h * 0.32} Q${x},${y} ${x + h * 0.6},${y} H${x + w - h * 0.6} Q${x + w},${y} ${x + w},${y + h * 0.32} V${y + h} Z`;
      if (shape === 'pill') return `M${x + h / 2},${y} H${x + w - h / 2} A${h / 2},${h / 2} 0 0 1 ${x + w - h / 2},${y + h} H${x + h / 2} A${h / 2},${h / 2} 0 0 1 ${x + h / 2},${y} Z`;
      const r = shape === 'round' ? h * 0.28 : 2;
      return `M${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} H${x + r} Q${x},${y + h} ${x},${y + h - r} V${y + r} Q${x},${y} ${x + r},${y} Z`;
    }
    const FRAME = { brass: 'url(#pr-brass)', wood: '#6b4a33', iron: '#1c1c1c' };
    // a board in relief: its shadow on the wall, the frame, the painted field, a gloss, the lettering in relief
    function board(look, x, y, w, h, name, { icons = true, size = 0.52 } = {}) {
      const pad = look.frame === 'wood' ? 5 : 4;
      let s = `<path d="${boardPath(look.shape, x + 3, y + 5, w, h)}" fill="#000" opacity=".28"/>`;
      s += `<path d="${boardPath(look.shape, x, y, w, h)}" fill="${FRAME[look.frame]}"/>`;
      if (look.frame === 'wood') s += `<path d="${boardPath(look.shape, x, y, w, h)}" fill="none" stroke="#3b2a1e" stroke-width="1.4"/>`;
      s += `<path d="${boardPath(look.shape, x + pad, y + pad, w - pad * 2, h - pad * 2)}" fill="${look.bgColor}"/>`;
      if (look.double) s += `<path d="${boardPath(look.shape, x + pad + 3, y + pad + 3, w - pad * 2 - 6, h - pad * 2 - 6)}" fill="none" stroke="${look.accent}" stroke-width="1" opacity=".8"/>`;
      s += `<path d="${boardPath(look.shape, x + pad, y + pad, w - pad * 2, h - pad * 2)}" fill="url(#pr-gloss)"/>`;
      const text = look.caps ? name.toUpperCase() : name;
      const iconW = icons && look.icon ? h * 0.62 : 0;
      const room = w - pad * 2 - iconW * 2 - 12;
      const em = look.caps ? 0.7 + (look.spacing || 0.08) : 0.56;
      const fs = Math.max(8, Math.min(h * size, room / (Math.max(4, text.length) * em)));
      const cx = x + w / 2, ty = y + h / 2 + fs * 0.35 + (look.shape === 'arch' ? h * 0.05 : 0);
      const font = `class="pr-sign-text${look.italic ? ' is-italic' : ''}${look.sans ? ' is-sans' : ''}" font-size="${n(fs)}" letter-spacing="${n(fs * (look.caps ? look.spacing || 0.08 : 0.01))}" text-anchor="middle" data-fit="${n(room)}"`;
      s += `<text x="${n(cx + 0.8)}" y="${n(ty + 1.2)}" ${font} fill="#000" opacity=".45">${esc(text)}</text>`;
      s += `<text x="${n(cx)}" y="${n(ty)}" ${font} fill="${look.inkColor}">${esc(text)}</text>`;
      if (iconW) {
        const sc = (h * 0.5) / 26;
        [x + pad + 6 + iconW / 2, x + w - pad - 6 - iconW / 2].forEach((ix) => {
          s += `<g transform="translate(${n(ix)},${n(y + h / 2)}) scale(${n(sc)})" style="color:${look.accent}">${SIGN_ICONS[look.icon]}</g>`;
        });
      }
      return s;
    }
    // the fascia over the shop window, lit by two small lamps when it suits the shop
    function fascia(w, top, b) {
      const look = signLook(b);
      const bw = n(w * 0.86), bx = n((w - bw) / 2), bh = 46, by = top - 62;
      let s = board(look, bx, by, bw, bh, b.name);
      if (look.lamps) {
        [bx + bw * 0.22, bx + bw * 0.78].forEach((lx) => {
          s += `<path d="M${n(lx)},${by - 14} q0,-10 10,-10" fill="none" stroke="#2a2420" stroke-width="2.4"/><path d="M${n(lx - 7)},${by - 12} h14 l-3,-6 h-8 Z" fill="#2a2420"/>`;
          s += `<ellipse cx="${n(lx)}" cy="${by + 6}" rx="26" ry="18" fill="url(#pr-glow)"/>`;
        });
      }
      return s;
    }
    // the sign hanging from its wrought-iron arm, across the pavement
    function hangingSign(b) {
      const look = signLook(b);
      let g = '<path d="M6,10 h276 M6,10 q0,46 46,46 M40,10 q30,0 34,30 q2,14 -10,14 q-8,0 -6,-8" stroke="#1f1b18" stroke-width="5" fill="none" stroke-linecap="round"/>';
      g += '<circle cx="282" cy="10" r="6" fill="#1f1b18"/>';
      g += line(96, 10, 96, 44, 'stroke="#1f1b18" stroke-width="2.6"') + line(258, 10, 258, 44, 'stroke="#1f1b18" stroke-width="2.6"');
      g += board(look, 70, 42, 214, 134, b.name, { icons: false, size: 0.3 }).replace(/<text[^>]*>[^<]*<\/text>/g, '');
      // the name over two lines when long, the activity's picture above it
      const text = b.name; // in its own letters: larger on the small hanging board
      const words = text.split(' ');
      const lines = text.length > 12 && words.length > 1 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [text];
      const longest = Math.max(...lines.map((l) => l.length));
      const fs = Math.min(36, 186 / (longest * 0.56));
      const font = `class="pr-sign-text${look.italic ? ' is-italic' : ''}${look.sans ? ' is-sans' : ''}" font-size="${n(fs)}" text-anchor="middle" data-fit="186"`;
      const y0 = (lines.length === 1 ? 128 : 116) + fs * 0.2;
      if (look.icon) g += `<g transform="translate(177,${lines.length === 1 ? 82 : 72}) scale(1.25)" style="color:${look.accent}">${SIGN_ICONS[look.icon]}</g>`;
      lines.forEach((l, k) => {
        g += `<text x="178" y="${n(y0 + k * fs * 1.08 + 1.4)}" ${font} fill="#000" opacity=".45">${esc(l)}</text>`;
        g += `<text x="177" y="${n(y0 + k * fs * 1.08)}" ${font} fill="${look.inkColor}">${esc(l)}</text>`;
      });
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
      if (i < lamps.length - 1) lampsSvg += K.stringLights(lx, BASE - 132, lamps[i + 1], BASE - 132, 10, Math.round((lamps[i + 1] - lx) / 60));
    });
    let flags = '';
    for (let fx = 560, i = 0; fx < W - 600; fx += 520, i++) {
      flags += line(fx, BASE - 300, fx + 46, BASE - 318, 'stroke="#2a2a2a" stroke-width="2.4"') + `<g transform="translate(${fx + 26},${BASE - 330})">${K.flag(['morges', 'vaud', 'swiss'][i % 3])}</g>`;
    }
    const fountainAt = quiet.length > 2 ? quiet[2] : W / 2;

    /* ---------- the night: the windows lit here and there, every shop window and the street lamps ---------- */
    // (the kit collected every light while drawing: the shop fronts of its houses lie under ours, and only
    // some of the rooms upstairs are lit)
    function nightLights() {
      const upstairs = BASE - SHOP_H - 10;
      const kept = K.lights().split(/(?=<)/).filter((el, k) => {
        if (!/class="lit"/.test(el)) return true;
        const y = Number((el.match(/ y="([-\d.]+)"/) || [])[1]);
        return y < upstairs && hash(`${k}`) % 5 < 2;
      });
      // a lit shop window: its photo stays clear in a warm light, an empty one glows; light spills on the pavement
      const windows = places.map((p) => p.frames.map((fr, j) => (p.photos[j]
        ? rect(fr.x - 5, fr.y - 5, fr.w + 10, fr.h + 10, 'fill="#ffd27a" opacity=".55"')
          + `<image href="${esc(p.photos[j])}" x="${n(fr.x)}" y="${n(fr.y)}" width="${n(fr.w)}" height="${n(fr.h)}" preserveAspectRatio="xMidYMid slice"/>`
          + rect(fr.x, fr.y, fr.w, fr.h, 'fill="#ffb653" opacity=".16"')
        : rect(fr.x - 4, fr.y - 4, fr.w + 8, fr.h + 8, 'fill="url(#pr-window-light)"'))
        + `<ellipse cx="${n(fr.x + fr.w / 2)}" cy="${n(BASE + 26)}" rx="${n(fr.w * 0.7)}" ry="22" fill="#ffcf7a" opacity=".22"/>`).join('')).join('');
      return kept.join('') + windows;
    }

    /* ---------- the layers ---------- */
    const scroller = document.createElement('div');
    scroller.className = 'pr-scroll';
    const track = document.createElement('div');
    track.className = 'pr-track';
    const ground = rect(0, BASE, W, 18, 'fill="#b9ae99"') + rect(0, BASE + 16, W, 3, 'fill="#9a8f7b"')
      + rect(0, BASE + 19, W, BOTTOM - BASE - 19, 'class="promenade"')
      + rect(0, BASE + 19, W, BOTTOM - BASE - 19, 'fill="url(#pr-pavers)"');
    track.innerHTML = `<div class="pr-layer"><svg viewBox="0 ${TOP} ${W} ${VH}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="pr-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3dc8a"/><stop offset=".45" stop-color="#b8893a"/><stop offset=".55" stop-color="#8a6526"/><stop offset="1" stop-color="#d9b45a"/></linearGradient>
        <linearGradient id="pr-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe9a6"/><stop offset=".5" stop-color="#d9b45a"/><stop offset="1" stop-color="#a87b2c"/></linearGradient>
        <linearGradient id="pr-gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>
        <radialGradient id="pr-glow"><stop offset="0" stop-color="#ffe3a0" stop-opacity=".55"/><stop offset="1" stop-color="#ffe3a0" stop-opacity="0"/></radialGradient>
        <pattern id="pr-pavers" width="44" height="22" patternUnits="userSpaceOnUse"><path d="M0,0.5 H44 M0,11.5 H44 M0.5,0 V11 M22.5,11 V22" stroke="rgba(70,50,35,.14)" stroke-width="1" fill="none"/></pattern></defs>
      ${ground}${arch}${flags}${furniture}${K.fountain(fountainAt)}${front}${lampsSvg}</svg></div>
      <div class="pr-dusk"></div>
      <div class="pr-night"><svg viewBox="0 ${TOP} ${W} ${VH}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><radialGradient id="halo"><stop offset="0" stop-color="#ffd27a" stop-opacity=".75"/><stop offset=".35" stop-color="#ffb24a" stop-opacity=".25"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient>
        <linearGradient id="pr-window-light" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd98a" stop-opacity=".5"/><stop offset="1" stop-color="#ffb653" stop-opacity=".78"/></linearGradient></defs>
      ${nightLights()}</svg></div>
      <div class="pr-doors"></div><div class="pr-crowd"></div>`;
    scroller.appendChild(track);
    stage.innerHTML = '';
    stage.appendChild(scroller);
    root.dataset.shops = String(places.length);
    // each name fitted to its board from its measured width (never squeezed: a smaller size instead)
    const fitSigns = () => track.querySelectorAll('text[data-fit]').forEach((tx) => {
      if (!tx.dataset.fs) tx.dataset.fs = tx.getAttribute('font-size');
      tx.setAttribute('font-size', tx.dataset.fs);
      if (tx.dataset.y) tx.setAttribute('y', tx.dataset.y);
      const len = tx.getComputedTextLength ? tx.getComputedTextLength() : 0, max = Number(tx.dataset.fit);
      if (len > max) {
        const fs = (Number(tx.dataset.fs) * max) / len;
        tx.setAttribute('font-size', n(fs));
        if (!tx.dataset.y) tx.dataset.y = tx.getAttribute('y');
        tx.setAttribute('y', n(Number(tx.dataset.y) - (Number(tx.dataset.fs) - fs) * 0.35));
      }
    });
    requestAnimationFrame(fitSigns);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (track.isConnected) fitSigns(); });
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

    // the visitor: a figure of their own, at the middle of the view, who walks along with them and
    // turns to face each shop window they stop at (side view when walking, seen from behind when looking)
    function visitorShape() {
      const O = 'stroke="#33261d" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
      const look = { kind: 'adult', x: 0, skin: '#e8b994', hair: '#5a3a24', top: '#2f5a6e', bottom: '#3b3a44', hairStyle: 'short', hat: null, bag: null, dress: false, stripe: null, glasses: false };
      const hx = 3, hy = -101, hr = 20, bodyTop = -88;
      const beanie = (cx) => `<path d="M${cx - hr - 1},${hy - 2} A${hr + 1},${hr + 3} 0 0 1 ${cx + hr + 1},${hy - 2} Z" fill="#b3121a" ${O}/><path d="M${cx - hr - 2},${hy - 2} h${2 * hr + 4}" stroke="#fbf6ea" stroke-width="5"/><circle cx="${cx}" cy="${hy - hr - 6}" r="6.5" fill="#fbf6ea" ${O}/>`;
      const scarf = (cx, w) => `<rect x="${cx - w / 2}" y="${bodyTop - 2}" width="${w}" height="10" rx="5" fill="#b3121a" ${O}/>`;
      let side = C.storyPerson(look);
      side += scarf(hx - 1, 34) + `<path d="M${hx - 10},${bodyTop + 6} l-6,26 h9 l3,-24" fill="#b3121a" ${O}/>` + beanie(hx);
      // from behind: no face, both arms down, the scarf's end hanging on the back
      let back = '';
      [-7, 7].forEach((dx, k) => { back += `<g class="${k ? 'lg1' : 'lg2'}"><rect x="${dx - 5.5}" y="-40" width="11" height="36" rx="5" fill="${look.bottom}" ${O}/><ellipse cx="${dx}" cy="-4" rx="7" ry="5" fill="#3b2f25"/></g>`; });
      [-23, 23].forEach((dx) => { back += `<rect x="${dx - 5.5}" y="${bodyTop + 10}" width="11" height="36" rx="5.5" fill="${look.top}" ${O}/><circle cx="${dx}" cy="${bodyTop + 48}" r="6" fill="${look.skin}" ${O}/>`; });
      back += `<rect x="-21" y="${bodyTop}" width="42" height="60" rx="17" fill="${look.top}" ${O}/>`;
      back += `<circle cx="-19" cy="${hy + 3}" r="4.5" fill="${look.skin}" ${O}/><circle cx="19" cy="${hy + 3}" r="4.5" fill="${look.skin}" ${O}/>`;
      back += `<circle cx="0" cy="${hy}" r="${hr}" fill="${look.hair}" ${O}/>`;
      back += scarf(0, 36) + `<path d="M4,${bodyTop + 6} l2,30 h9 l-3,-30" fill="#b3121a" ${O}/>` + beanie(0);
      const shadow = '<ellipse cx="0" cy="0" rx="30" ry="6" fill="#000" opacity=".18"/>';
      return { svg: `${shadow}<g class="me-side">${side}</g><g class="me-back">${back}</g>`, minX: -45, maxX: 45, top: -136, bottom: 8 };
    }
    let me = null;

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
      addGroup(visitorShape(), { footY: LANE_FAR + 24, depth: 1.12, x: places[0] ? places[0].mid : W / 2, me: true, still: 0 });
      me = groups[groups.length - 1];
      me.el.classList.add('walker--me');
      me.el.style.zIndex = '999'; // never hidden behind a passer-by
      setWalking(me, false);
    }

    /* ---------- moving along the street ---------- */
    let focus = -1, inside = false;
    const view = () => ({ left: scroller.scrollLeft / scale(), width: scroller.clientWidth / scale() });
    function setFocus(i) {
      if (i === focus) return;
      focus = i;
      noPeek = -1;
      onFocus(i >= 0 ? places[i].shop : null, i);
    }
    // a pause in front of a window: the view leans towards it; any step takes it back
    const PEEK_AFTER = 2000;
    let peeking = -1, noPeek = -1;
    // the point of the screen-sized view under a point of the street (the zooms grow from there)
    // (read from the layout, not from the screen: the view may already be leaning towards a window)
    function originAt(x, y) {
      return `${track.offsetLeft - scroller.scrollLeft + x * scale()}px ${track.offsetTop + ((y - TOP) / VH) * track.clientHeight}px`;
    }
    function peek(i) {
      const p = places[i];
      if (!p || peeking === i || inside) return;
      peeking = i;
      const fr = p.frames.length ? p.frames : [{ x: p.x, y: BASE - SHOP_H, w: p.w, h: SHOP_H * 0.6 }];
      const x = (Math.min(...fr.map((f) => f.x)) + Math.max(...fr.map((f) => f.x + f.w))) / 2;
      const y = (Math.min(...fr.map((f) => f.y)) + Math.max(...fr.map((f) => f.y + f.h))) / 2;
      stage.style.transformOrigin = originAt(x, y);
      stage.classList.add('is-peeking');
      onPeek(p.shop, i);
    }
    function unpeek() {
      if (peeking < 0) return;
      peeking = -1;
      stage.classList.remove('is-peeking');
      onPeek(null, -1);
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
      unpeek();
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
      // the zoom through the door is done on the screen-sized view, never on the whole (very wide) street:
      // a phone keeps it in memory; once inside, the street is hidden and stands still
      const go = () => {
        // from the window to the door: the origin glides there while the view goes through it
        if (peeking >= 0) { peeking = -1; onPeek(null, -1); }
        stage.style.transformOrigin = originAt(p.door.x, p.door.y);
        if (me) { me.x = p.door.x; setWalking(me, false); me.el.classList.add('is-back'); me.el.style.transform = `translate3d(${n((me.x + me.shape.minX * me.depth) * scale())}px,0,0)`; }
        stage.classList.add('is-entering');
        stage.classList.remove('is-peeking');
        onDoor(p.shop, i);
        setTimeout(() => {
          if (!inside) return;
          stage.classList.add('is-inside');
          onOpen(p.shop, i);
        }, reduceMotion.matches ? 0 : 750);
      };
      const d = Math.abs(scroller.scrollLeft - centreOn(p));
      if (d > 4 && !reduceMotion.matches) {
        unpeek();
        scroller.scrollTo({ left: centreOn(p), behavior: 'smooth' });
        setTimeout(go, Math.min(900, 250 + d * 0.8));
      } else {
        scroller.scrollLeft = centreOn(p);
        go();
      }
    }
    function leave() {
      inside = false;
      // back on the pavement, in front of the same shop: no new lean towards it until the visitor walks on
      noPeek = focus;
      if (me) me.still = performance.now();
      if (peeking >= 0) { peeking = -1; onPeek(null, -1); }
      stage.classList.remove('is-entering', 'is-inside', 'is-peeking');
      follow();
    }

    const live = () => root.classList.contains('is-open') && !inside;
    // the wheel walks along the street; a mouse drag pans it (fingers scroll it as any page)
    function onWheel(ev) {
      if (!live() || ev.ctrlKey) return;
      ev.preventDefault();
      release();
      unpeek();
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
      if (!moved && Math.abs(dx) > 6) { moved = true; release(); unpeek(); scroller.classList.add('dragging'); }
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
    stage.addEventListener('transitionend', spot);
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
    // the visitor's figure catches up with the middle of the view; at rest in front of a shop, it looks in
    function moveVisitor(now, dt) {
      const v = view(), target = v.left + v.width / 2;
      const gap = target - me.x;
      if (reduceMotion.matches || Math.abs(gap) > v.width * 0.6) me.x = target;
      else me.x += gap * Math.min(1, dt * 5);
      // never left behind at the edge of the screen during a long glide
      me.x = Math.max(target - v.width * 0.3, Math.min(target + v.width * 0.3, me.x));
      const going = Math.abs(target - me.x) > 2;
      if (going) { me.still = now; if (Math.abs(gap) > 2 && Math.sign(gap) !== me.dir) setDir(me, Math.sign(gap)); }
      if (going !== me.walking) setWalking(me, going);
      me.el.classList.toggle('is-back', !going && focus >= 0 && now - me.still > 350);
      // two seconds in front of the same window, the view leans towards it; a step away, it comes back
      if (going || focus < 0) unpeek();
      else if (now - me.still > PEEK_AFTER && focus !== noPeek && !drag && aim < 0 && root.classList.contains('is-open')) peek(focus);
    }
    function tick(now) {
      if (!alive) return;
      if (!root.isConnected) { destroy(); return; }
      const dt = Math.min(0.06, (now - last) / 1000);
      last = now;
      if (visible && !inside && !document.hidden) {
        const sc = scale();
        if (me) moveVisitor(now, dt);
        groups.forEach((g) => {
          if (g.me) { /* moved by moveVisitor */ } else if (!g.performer && !reduceMotion.matches) {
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
      if (document.hidden || inside) return;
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
    return { next, prev, goTo, enter, leave, destroy, get index() { return focus; }, get peeking() { return peeking; }, count: places.length };
  };
})();
