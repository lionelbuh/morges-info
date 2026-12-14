/*
 * STREET SCENE — the illustrated Grand-Rue of Morges (market of Morges.info).
 *
 * Adapted from the Front Street Makers street (same owner): the engine is the
 * same, the architecture is Morges's. This file knows nothing about businesses.
 * It draws:
 *   - two parallax layers: the Alps across the lake, and the lake itself
 *   - the architecture layer: the town houses, the Hôtel de Ville, the Temple,
 *     a fountain and the castle at the end of the street
 *   - a "lights" layer used for the evening scene
 * and it publishes a list of empty stall SLOTS (TH.STREET.slots) where the
 * market places the chalets (stall.js).
 *
 * Everything is drawn in one coordinate space: W x H "street units".
 */
(function () {
  'use strict';
  const TH = (window.TH = window.TH || {});

  const H = 820; // 720 for the street + a 100-unit promenade in front of the stalls
  const BASE = 470; // bottom of building facades / top of boardwalk
  const WALK_H = 18;
  // Two rows of chalets, eleven columns: the front row stands on the promenade,
  // the back row a little further away, offset half a column and never quite
  // aligned (a small fixed jitter), like a real market square.
  const COLS = 11;
  const COL_START = 380;
  const COL_GAP = 640;
  const STALL_W = 328; // front-row chalet
  const STALL_H = 410;
  const STALL_BOTTOM = 706;
  const BACK_W = 260, BACK_H = 325, BACK_BOTTOM = 598;
  const W = COL_START + 320 + (COLS - 1) * COL_GAP + 600; // 7700
  const JIT = [[-18, 4], [22, -6], [-10, 8], [26, 0], [-24, -4], [12, 6], [-6, -8], [20, 3], [-22, 7], [8, -3], [16, 5], [-14, -7], [24, 2], [-8, 6], [-16, 3], [18, -5], [-20, 5], [14, -4], [-12, 6], [20, -2], [-16, 4], [10, -5]];
  const slotsList = [];
  for (let c = 0; c < COLS; c++) {
    [['front', 0, STALL_W, STALL_H, STALL_BOTTOM], ['back', 320, BACK_W, BACK_H, BACK_BOTTOM]].forEach(([row, dx, w, h, bottom]) => {
      const i = slotsList.length, [jx, jy] = JIT[i];
      slotsList.push({ index: i, row, col: c, x: COL_START + c * COL_GAP + dx + jx, bottom: bottom + jy, w, h });
    });
  }

  TH.STREET = { W, H, BASE, STALL_W, STALL_H, STALL_BOTTOM, COL_START, COL_GAP, slots: slotsList };

  /* ---------- tiny SVG helpers ---------- */
  const n = (v) => Math.round(v * 10) / 10;
  const rect = (x, y, w, h, a = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" ${a}/>`;
  const poly = (pts, a = '') => `<polygon points="${pts.map((p) => n(p[0]) + ',' + n(p[1])).join(' ')}" ${a}/>`;
  const line = (x1, y1, x2, y2, a = '') => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" ${a}/>`;
  const circ = (cx, cy, r, a = '') => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" ${a}/>`;
  const ell = (cx, cy, rx, ry, a = '') => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" ${a}/>`;

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const IRON = '#2a2826';
  const IRON_HI = '#4b4640';
  const WOOD = '#7a5a3e';
  const WOOD_DK = '#5a4130';
  const WOOD_LT = '#a07a55';
  const TRIM = '#efe6d2';

  // lights collected while drawing, rendered in the evening layer
  let LIGHTS = [];

  /* =====================================================================
     LANDSCAPE (parallax layers)
     ===================================================================== */
  function ridge(r, y0, amp, step, w) {
    const pts = [];
    const p1 = r() * 6, p2 = r() * 6, p3 = r() * 6;
    for (let x = -20; x <= w + 20; x += step) {
      const y = y0 + Math.sin(x / 520 + p1) * amp + Math.sin(x / 190 + p2) * amp * 0.38 + Math.sin(x / 75 + p3) * amp * 0.08;
      pts.push([x, y]);
    }
    return pts;
  }
  const ridgePath = (pts) => `M${pts.map((p) => n(p[0]) + ',' + n(p[1])).join(' L')} L${W + 20},${H} L-20,${H} Z`;


  // the Alps across the lake: rock, then snow on the high peaks
  function alps(r, y0, w) {
    const pts = [];
    let x = -40;
    while (x < w + 60) {
      const peak = y0 - 40 - r() * 90;
      pts.push([x, y0 + r() * 20], [x + 60 + r() * 50, peak]);
      x += 140 + r() * 120;
    }
    pts.push([x, y0]);
    return pts;
  }
  TH.renderMountains = function (svg) {
    const r = rng(11);
    let s = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <defs><radialGradient id="sunGlow"><stop offset="0" stop-color="#fff6d8" stop-opacity=".9"/><stop offset=".3" stop-color="#fff1c4" stop-opacity=".35"/><stop offset="1" stop-color="#fff1c4" stop-opacity="0"/></radialGradient></defs>`;
    for (let i = 0; i < 90; i++) s += circ(r() * W, r() * 230, r() * 1.4 + 0.4, 'class="star"');
    s += `<circle cx="1560" cy="70" r="150" fill="url(#sunGlow)" class="sun"/><circle cx="1560" cy="70" r="26" class="sun sun-disc"/>`;
    for (let i = 0; i < 5; i++) {
      const cx = 700 + i * 1300 + r() * 300, cy = 50 + r() * 60;
      s += `<g class="cloud">${ell(cx, cy, 70, 10)}${ell(cx - 34, cy - 5, 34, 9)}${ell(cx + 26, cy - 7, 40, 11)}</g>`;
    }
    const range = alps(r, 250, W);
    s += `<path class="mtn-far" d="M${range.map((p) => n(p[0]) + ',' + n(p[1])).join(' L')} L${W + 20},${H} L-20,${H} Z"/>`;
    // snow caps
    for (let i = 1; i < range.length - 1; i += 2) {
      const [px, py] = range[i];
      if (py > 205) continue;
      s += `<path class="snow" d="M${n(px)},${n(py)} L${n(px - 34)},${n(py + 34)} l12,-6 l10,8 l12,-10 l10,8 l12,-6 L${n(px + 30)},${n(py + 30)} Z"/>`;
    }
    s += `<path class="mtn" d="${ridgePath(ridge(r, 300, 18, 20, W))}"/>`;
    // gulls over the lake
    for (let i = 0; i < 8; i++) s += `<path class="gull" d="M${n(300 + i * 640 + r() * 200)},${n(120 + r() * 80)} q8,-7 16,0 q8,-7 16,0" fill="none" stroke-width="2.4"/>`;
    svg.innerHTML = s + '</svg>';
  };

  // Lake Geneva at the foot of the Alps, with a few sails
  TH.renderHills = function (svg) {
    const r = rng(29);
    let s = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">`;
    s += rect(-20, 312, W + 40, H - 312, 'class="lake"');
    for (let i = 0; i < 60; i++) s += rect(r() * W, 318 + r() * 80, 20 + r() * 40, 1.6, 'class="lake-glint"');
    for (let i = 0; i < 9; i++) {
      const x = 200 + i * 580 + r() * 200, y = 330 + r() * 30;
      s += `<g class="sail">${poly([[x, y], [x + 4, y - 34], [x + 22, y]])}${poly([[x - 12, y + 2], [x + 26, y + 2], [x + 20, y + 7], [x - 6, y + 7]])}</g>`;
    }
    svg.innerHTML = s + '</svg>';
  };


  /* =====================================================================
     ELEVATION BUILDING KIT
     ===================================================================== */

  function win(x, y, w, h, o = {}) {
    const t = o.trim || TRIM;
    let s = '';
    if (o.arch) {
      const r = w / 2;
      const outer = `M${n(x - 5)},${n(y + h + 4)} L${n(x - 5)},${n(y + r)} A${n(r + 5)},${n(r + 5)} 0 0 1 ${n(x + w + 5)},${n(y + r)} L${n(x + w + 5)},${n(y + h + 4)} Z`;
      const inner = `M${n(x)},${n(y + h)} L${n(x)},${n(y + r)} A${n(r)},${n(r)} 0 0 1 ${n(x + w)},${n(y + r)} L${n(x + w)},${n(y + h)} Z`;
      s += `<path d="${outer}" fill="${t}"/>`;
      s += `<path d="${inner}" class="glass"/>`;
      s += rect(x + w / 2 - 4, y - 8, 8, 10, `fill="${t}"`); // keystone
      LIGHTS.push(`<path d="${inner}" class="lit"/>`);
    } else {
      s += rect(x - 7, y - 11, w + 14, 7, `fill="${t}"`); // head trim
      s += rect(x - 4, y - 4, w + 8, h + 8, `fill="${t}"`);
      s += rect(x, y, w, h, 'class="glass"');
      LIGHTS.push(rect(x, y, w, h, 'class="lit"'));
    }
    s += poly([[x + w * 0.15, y + h], [x + w * 0.55, y], [x + w * 0.8, y], [x + w * 0.4, y + h]], 'class="shine"');
    s += rect(x + w / 2 - 1.5, y + (o.arch ? w / 2 : 0), 3, h - (o.arch ? w / 2 : 0), `fill="${t}"`);
    s += rect(x, y + h * 0.52, w, 3, `fill="${t}"`);
    s += rect(x - 7, y + h + 3, w + 14, 5, `fill="${t}"`); // sill
    if (o.flowers) s += flowerBox(x - 6, y + h + 8, w + 12, o.flowerColor);
    return s;
  }

  function flowerBox(x, y, w, color) {
    let s = rect(x, y, w, 10, `fill="${WOOD}"`);
    const cols = [color || '#c8423b', '#e7a1a6', '#f2efe4'];
    for (let i = 0; i < w / 7; i++) {
      const fx = x + 3 + i * 7;
      s += ell(fx, y - 1, 5, 4, 'fill="#5b7a43"');
    }
    for (let i = 0; i < w / 6; i++) {
      const fx = x + 3 + i * 6;
      s += circ(fx, y - 3 - (i % 2) * 2, 2.6, `fill="${cols[i % 3]}"`);
    }
    // trailing ivy
    for (let i = 0; i < 3; i++) {
      const fx = x + w * (0.2 + i * 0.3);
      s += `<path d="M${n(fx)},${n(y + 9)} q3,8 -1,16" stroke="#5b7a43" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    }
    return s;
  }

  function door(x, y, w, h, color) {
    let s = rect(x - 4, y - 6, w + 8, h + 6, `fill="${TRIM}"`);
    s += rect(x, y, w, h, `fill="${color || WOOD}"`);
    s += rect(x + 6, y + 6, w - 12, h * 0.46, 'class="glass"');
    LIGHTS.push(rect(x + 6, y + 6, w - 12, h * 0.46, 'class="lit"'));
    s += rect(x + 6, y + h * 0.6, w - 12, h * 0.3, 'fill="rgba(0,0,0,.12)"');
    s += circ(x + w - 7, y + h * 0.56, 2, 'fill="#d9b36a"');
    return s;
  }

  function storefront(x, w, top, color, trim = TRIM) {
    // display windows either side of a recessed door, with kickplates
    const dw = 42;
    const dx = x + w / 2 - dw / 2;
    let s = rect(x + 6, top, w - 12, BASE - top, `fill="${shade(color, -0.08)}"`);
    s += rect(x + 6, top, w - 12, 18, `fill="${trim}"`); // transom bar
    const gl = [[x + 16, dx - 10], [dx + dw + 10, x + w - 16]];
    gl.forEach(([a, b]) => {
      if (b - a < 20) return;
      s += rect(a - 3, top + 22, b - a + 6, BASE - top - 44, `fill="${trim}"`);
      s += rect(a, top + 25, b - a, BASE - top - 52, 'class="glass"');
      LIGHTS.push(rect(a, top + 25, b - a, BASE - top - 52, 'class="lit"'));
      const m = Math.max(1, Math.round((b - a) / 40));
      for (let i = 1; i < m; i++) s += rect(a + ((b - a) / m) * i - 1.5, top + 25, 3, BASE - top - 52, `fill="${trim}"`);
      s += poly([[a + 6, BASE - 27], [a + (b - a) * 0.45, top + 25], [a + (b - a) * 0.6, top + 25], [a + 22, BASE - 27]], 'class="shine"');
      s += rect(a - 3, BASE - 22, b - a + 6, 22, `fill="${shade(color, -0.2)}"`); // kickplate
      s += rect(a + 3, BASE - 18, b - a - 6, 14, `fill="${shade(color, -0.1)}"`);
    });
    s += door(dx, top + 22, dw, BASE - top - 22, shade(color, -0.35));
    return s;
  }

  function signBand(x, y, w, h, text, color, ink) {
    let s = rect(x, y, w, h, `fill="${color}"`);
    s += rect(x + 3, y + 3, w - 6, h - 6, `fill="none" stroke="${ink}" stroke-opacity=".35" stroke-width="1.2"`);
    if (text) {
      const fs = Math.min(h * 0.55, (w * 0.82) / (text.length * 0.66));
      s += `<text x="${n(x + w / 2)}" y="${n(y + h / 2 + fs * 0.36)}" text-anchor="middle" font-size="${n(fs)}" class="sign-paint" fill="${ink}">${text}</text>`;
    }
    return s;
  }

  function shade(hex, amt) {
    const c = hex.replace('#', '');
    const v = [0, 2, 4].map((i) => parseInt(c.substr(i, 2), 16));
    const out = v.map((ch) => {
      const t = amt < 0 ? 0 : 255;
      return Math.round(ch + (t - ch) * Math.abs(amt));
    });
    return '#' + out.map((ch) => ch.toString(16).padStart(2, '0')).join('');
  }

  function canvasAwning(x, y, w, colors) {
    let s = poly([[x, y], [x + w, y], [x + w + 8, y + 34], [x - 8, y + 34]], `fill="${colors[0]}"`);
    const stripes = Math.round(w / 18);
    for (let i = 0; i < stripes; i += 2) {
      const a = i / stripes, b = (i + 1) / stripes;
      s += poly([[x + w * a, y], [x + w * b, y], [x - 8 + (w + 16) * b, y + 34], [x - 8 + (w + 16) * a, y + 34]], `fill="${colors[1]}"`);
    }
    // scalloped valance
    const sw = (w + 16) / stripes;
    for (let i = 0; i < stripes; i++) {
      const sx = x - 8 + sw * i;
      s += `<path d="M${n(sx)},${n(y + 34)} h${n(sw)} v6 q${n(-sw / 2)},12 ${n(-sw)},0 Z" fill="${i % 2 ? colors[1] : colors[0]}"/>`;
    }
    s += rect(x - 8, y + 34, w + 16, 2, 'fill="rgba(0,0,0,.15)"');
    s += rect(x + 2, y + 46, w - 4, 26, 'fill="url(#porchShade)"');
    return s;
  }



  function stringLights(x1, y1, x2, y2, sag, count) {
    const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 + sag;
    let s = `<path d="M${n(x1)},${n(y1)} Q${n(cx)},${n(cy)} ${n(x2)},${n(y2)}" stroke="#2d2a26" stroke-width="1.6" fill="none"/>`;
    for (let i = 1; i < count; i++) {
      const t = i / count;
      const bx = (1 - t) * (1 - t) * x1 + 2 * t * (1 - t) * cx + t * t * x2;
      const by = (1 - t) * (1 - t) * y1 + 2 * t * (1 - t) * cy + t * t * y2;
      s += line(bx, by, bx, by + 6, 'stroke="#2d2a26" stroke-width="1.2"');
      s += ell(bx, by + 10, 3.6, 5, 'class="bulb"');
      LIGHTS.push(circ(bx, by + 10, 15, 'fill="url(#halo)"'));
      LIGHTS.push(ell(bx, by + 10, 3.4, 4.6, 'fill="#fff1c9"'));
    }
    return s;
  }

  function planter(x, color) {
    let s = rect(x - 18, BASE - 2, 36, 22, `fill="${WOOD}"`);
    s += rect(x - 18, BASE + 3, 36, 3, `fill="${IRON_HI}"`);
    s += rect(x - 18, BASE + 13, 36, 3, `fill="${IRON_HI}"`);
    for (let i = 0; i < 7; i++) s += ell(x - 15 + i * 5, BASE - 6 - (i % 2) * 4, 7, 6, 'fill="#5b7a43"');
    for (let i = 0; i < 6; i++) s += circ(x - 13 + i * 5.2, BASE - 10 - (i % 2) * 5, 2.8, `fill="${color}"`);
    return s;
  }

  function bench(x) {
    let s = rect(x, BASE - 22, 70, 5, `fill="${WOOD_LT}"`);
    s += rect(x, BASE - 38, 70, 5, `fill="${WOOD_LT}"`);
    s += rect(x + 4, BASE - 38, 4, 38, `fill="${IRON}"`) + rect(x + 62, BASE - 38, 4, 38, `fill="${IRON}"`);
    return s;
  }

  function plaque(cx, y, text, o = {}) {
    const fs = o.fs || 10;
    const w = text.length * fs * 0.66 + 20;
    let s = rect(cx - w / 2, y, w, fs + 11, `rx="2" fill="${o.bg || '#3d3128'}"`);
    if (o.border) s += rect(cx - w / 2 + 2.5, y + 2.5, w - 5, fs + 6, `rx="1.5" fill="none" stroke="${o.ink || '#efe3c8'}" stroke-opacity=".5"`);
    s += `<text x="${n(cx)}" y="${n(y + fs + 2.5)}" text-anchor="middle" font-size="${fs}" class="sign-small" fill="${o.ink || '#efe3c8'}" letter-spacing="1.3">${text}</text>`;
    return s;
  }


  function twinLamp(x, y, headY, scale = 1) {
    let s = `<g transform="translate(${n(x)},${n(y)}) scale(${scale}) translate(${-x},${-y})">`;
    s += rect(x - 10, y - 26, 20, 26, `fill="${IRON}"`);
    s += rect(x - 6, headY + 18, 12, y - 26 - headY - 18, 'fill="#5d4433"');
    s += rect(x - 6, headY + 18, 3, y - 26 - headY - 18, 'fill="rgba(255,255,255,.14)"');
    s += rect(x - 8, headY + 14, 16, 8, `fill="${IRON}"`);
    // Old Town banner
    s += rect(x + 6, headY + 64, 26, 3, `fill="${IRON}"`);
    s += `<path d="M${x + 9},${headY + 67} h21 v54 l-10.5,-8 l-10.5,8 Z" class="banner"/>`;
    s += `<path d="M${x + 13},${headY + 84} q7,-8 14,0" class="banner-mark" fill="none" stroke-width="2"/>`;
    // cross-arm with scrolls
    s += `<path d="M${x - 26},${headY + 4} Q${x},${headY + 24} ${x + 26},${headY + 4}" stroke="${IRON}" stroke-width="4" fill="none"/>`;
    s += `<path d="M${x},${headY + 18} q-12,-1 -14,-11 q4,-2 6,2 M${x},${headY + 18} q12,-1 14,-11 q-4,-2 -6,2" stroke="${IRON}" stroke-width="2.4" fill="none"/>`;
    s += rect(x - 2.5, headY - 8, 5, 26, `fill="${IRON}"`);
    s += circ(x, headY - 11, 4, `fill="${IRON}"`);
    [x - 26, x + 26].forEach((gx) => {
      s += rect(gx - 6, headY - 2, 12, 8, `fill="${IRON}"`);
      s += circ(gx, headY - 14, 12, 'class="globe"');
      s += ell(gx - 4, headY - 18, 3.5, 5, 'fill="#fff" opacity=".6"');
      s += `<path d="M${gx - 6},${headY - 25} h12 l-2,-4 h-8 Z" fill="${IRON}"/>`;
      if (scale === 1) {
        LIGHTS.push(circ(gx, headY - 14, 46, 'fill="url(#halo)"'));
        LIGHTS.push(circ(gx, headY - 14, 11, 'fill="#fff4d6"'));
      }
    });
    return s + '</g>';
  }

  /* =====================================================================
     THE GRAND-RUE OF MORGES
     An interpretation of the old town's main street, where the Saturday
     market takes place: three- and four-storey houses with plastered facades
     in soft colours, molasse stone frames and painted shutters, broad tiled
     roofs with dormers, shops on the ground floor under wrought-iron signs,
     the Hôtel de Ville with its stair tower, the Temple at one end and the
     castle at the other. Public buildings only are named; no current
     business is shown on the facades.
     ===================================================================== */
  const TILE = '#8e4a34', TILE_DK = '#6b3524', MOLASSE = '#a9a68e', MOLASSE_DK = '#87856f', MOLASSE_LT = '#c4c1a8';
  const SHUTTERS = ['#5f7a5b', '#7d8f86', '#8c4a3a', '#5b6f7e', '#a7864f'];
  const FLOOR_H = 76, SHOP_H = 118;

  // a window with a molasse frame and open louvred shutters
  function shutterWin(x, y, w, h, o = {}) {
    const sh = o.shutter || SHUTTERS[0];
    let s = rect(x - 6, y - 6, w + 12, h + 12, `fill="${MOLASSE}"`);
    s += rect(x - 6, y - 6, w + 12, 4, `fill="${MOLASSE_LT}"`);
    s += rect(x, y, w, h, 'class="glass"');
    LIGHTS.push(rect(x, y, w, h, 'class="lit"'));
    s += poly([[x + w * 0.15, y + h], [x + w * 0.6, y], [x + w * 0.85, y], [x + w * 0.4, y + h]], 'class="shine"');
    s += rect(x + w / 2 - 1.5, y, 3, h, `fill="${TRIM}"`) + rect(x, y + h * 0.36, w, 3, `fill="${TRIM}"`);
    // shutters, folded back against the wall
    [x - 6 - w / 2 - 2, x + w + 8].forEach((sx) => {
      s += rect(sx, y - 4, w / 2, h + 8, `fill="${sh}"`);
      for (let ly = y + 2; ly < y + h + 2; ly += 6) s += rect(sx + 2, ly, w / 2 - 4, 1.6, 'fill="rgba(0,0,0,.22)"');
    });
    s += rect(x - 9, y + h + 6, w + 18, 5, `fill="${MOLASSE_DK}"`); // sill
    if (o.flowers) s += flowerBox(x - 6, y + h + 11, w + 12, o.flowerColor);
    return s;
  }

  // a broad Vaud roof seen from the street: deep eaves, tiles, dormers and a chimney
  function vaudRoof(x, w, top, o = {}) {
    const rh = o.height || 64;
    let s = poly([[x - 16, top + 6], [x + 22, top - rh], [x + w - 22, top - rh], [x + w + 16, top + 6]], `fill="${o.tile || TILE}"`);
    for (let ty = top - rh + 8; ty < top + 4; ty += 8) s += rect(x - 16 + (top + 6 - ty) * 0.5, ty, w + 32 - (top + 6 - ty), 1.4, 'fill="rgba(0,0,0,.14)"');
    s += rect(x - 16, top, w + 32, 7, `fill="${WOOD_DK}"`); // underside of the eaves
    s += rect(x - 16, top + 6, w + 32, 4, 'fill="rgba(0,0,0,.25)"');
    const dormers = o.dormers == null ? Math.max(1, Math.round(w / 170)) : o.dormers;
    for (let i = 0; i < dormers; i++) {
      const dx = x + (w / dormers) * (i + 0.5) - 16;
      const dy = top - rh * 0.62;
      s += rect(dx, dy, 32, 30, `fill="${o.wall || '#ece2cc'}"`);
      s += rect(dx + 7, dy + 6, 18, 20, 'class="glass"');
      LIGHTS.push(rect(dx + 7, dy + 6, 18, 20, 'class="lit"'));
      s += poly([[dx - 6, dy + 2], [dx + 16, dy - 16], [dx + 38, dy + 2]], `fill="${TILE_DK}"`);
    }
    if (o.chimney !== false) {
      const cx = x + w * (o.chimneyAt || 0.78);
      s += rect(cx, top - rh - 22, 18, 30, 'fill="#b0a491"') + rect(cx - 3, top - rh - 26, 24, 6, `fill="${MOLASSE_DK}"`);
    }
    return s;
  }

  // a hanging wrought-iron shop sign with a pictogram (a trade, never a real shop)
  const BLADES = {
    pretzel: '<path d="M-9,4 q-4,-12 6,-12 q6,0 3,8 q-3,8 -9,4 M9,4 q4,-12 -6,-12 q-6,0 -3,8 q3,8 9,4" fill="none" stroke="#c98943" stroke-width="3.4"/>',
    key: '<circle cx="-6" cy="0" r="5" fill="none" stroke="#c9a24a" stroke-width="3"/><path d="M-1,0 h12 v5 M7,0 v4" stroke="#c9a24a" stroke-width="3" fill="none"/>',
    boot: '<path d="M-6,-10 h8 v12 h7 q3,0 3,4 v2 h-18 z" fill="#5a4130"/>',
    cup: '<path d="M-8,-4 h13 l-2,12 h-9 z" fill="#efe6d2"/><path d="M5,-2 q6,0 4,5 q-1,3 -5,3" fill="none" stroke="#efe6d2" stroke-width="2"/>',
    book: '<path d="M-10,-7 h9 q1,0 1,1 v13 q0,-1 -1,-1 h-9 z M10,-7 h-9 q-1,0 -1,1 v13 q0,-1 1,-1 h9 z" fill="#b5302a"/>',
    grapes: '<g fill="#6b2d45"><circle cx="-4" cy="-4" r="3.5"/><circle cx="3" cy="-4" r="3.5"/><circle cx="-1" cy="2" r="3.5"/><circle cx="-7" cy="2" r="3"/><circle cx="5" cy="2" r="3"/><circle cx="-2" cy="8" r="3"/></g><path d="M0,-8 v-4" stroke="#5b7a43" stroke-width="2"/>',
  };
  function hangingSign(x, y, kind, dir = 1) {
    let s = `<path d="M${x},${y} h${dir * 34} M${x + dir * 6},${y} q${dir * 12},12 ${dir * 24},0" stroke="${IRON}" stroke-width="2.6" fill="none"/>`;
    s += line(x + dir * 30, y, x + dir * 30, y + 8, `stroke="${IRON}" stroke-width="1.4"`);
    s += circ(x + dir * 30, y + 26, 17, `fill="#efe3c8" stroke="${IRON}" stroke-width="3"`);
    s += `<g transform="translate(${n(x + dir * 30)},${n(y + 26)})">${BLADES[kind] || BLADES.key}</g>`;
    return s;
  }

  // the ground floor: a shop under a molasse arch or behind a stone-framed window
  function groundShop(x, w, color, o = {}) {
    const top = BASE - SHOP_H;
    let s = rect(x, top, w, SHOP_H, `fill="${shade(color, -0.06)}"`);
    s += rect(x, top - 10, w, 10, `fill="${MOLASSE}"`) + rect(x, top - 10, w, 3, `fill="${MOLASSE_LT}"`); // string course
    if (o.arches) {
      const count = o.arches, aw = Math.min(96, (w - 30) / count - 16);
      for (let i = 0; i < count; i++) {
        const ax = x + (w / count) * (i + 0.5) - aw / 2, ay = top + 16;
        const r = aw / 2;
        s += `<path d="M${n(ax - 8)},${BASE} V${n(ay + r)} A${n(r + 8)},${n(r + 8)} 0 0 1 ${n(ax + aw + 8)},${n(ay + r)} V${BASE} Z" fill="${MOLASSE}"/>`;
        const inner = `M${n(ax)},${BASE} V${n(ay + r)} A${n(r)},${n(r)} 0 0 1 ${n(ax + aw)},${n(ay + r)} V${BASE} Z`;
        s += `<path d="${inner}" class="glass"/>`;
        LIGHTS.push(`<path d="${inner}" class="lit"/>`);
        s += rect(ax + aw / 2 - 1.5, ay + r, 3, BASE - ay - r, `fill="${TRIM}"`);
        s += rect(ax, BASE - 26, aw, 26, `fill="${shade(color, -0.25)}"`);
        s += rect(ax + aw / 2 - 5, ay - 4, 10, 12, `fill="${MOLASSE_LT}"`); // keystone
      }
    } else {
      s += storefront(x + 4, w - 8, top + 6, shade(color, -0.15), MOLASSE_LT);
    }
    if (o.awning) s += canvasAwning(x + 16, top + 4, w - 32, o.awning);
    if (o.trade) s += signBand(x + w * 0.2, top - 44, w * 0.6, 26, o.trade, '#efe3c8', '#3b2f25');
    if (o.blade) s += hangingSign(o.bladeRight ? x + w - 6 : x + 6, top - 4, o.blade, o.bladeRight ? -1 : 1);
    return s;
  }

  // a town house of the Grand-Rue
  function grandRueHouse(x, w, o = {}) {
    const floors = o.floors || 3;
    const top = BASE - SHOP_H - 10 - floors * FLOOR_H;
    const color = o.color || '#e7d3a6';
    let s = vaudRoof(x, w, top, { dormers: o.dormers, chimneyAt: o.chimneyAt, wall: shade(color, 0.3), tile: o.tile });
    s += rect(x, top, w, BASE - top, `fill="${color}"`);
    // corner quoins
    for (let qy = top + 4; qy < BASE - SHOP_H - 10; qy += 22) {
      const long = Math.round((qy - top) / 22) % 2 === 0;
      s += rect(x, qy, long ? 22 : 14, 18, `fill="${MOLASSE}"`) + rect(x + w - (long ? 22 : 14), qy, long ? 22 : 14, 18, `fill="${MOLASSE}"`);
    }
    // a soft cornice under the eaves
    s += rect(x, top, w, 10, `fill="${shade(color, -0.12)}"`);
    const cols = o.cols || Math.max(2, Math.round((w - 40) / 92));
    const ww = 34, wh = 50;
    for (let f = 0; f < floors; f++) {
      const wy = top + 22 + f * FLOOR_H;
      for (let c = 0; c < cols; c++) {
        const wx = x + 24 + ((w - 48) / cols) * (c + 0.5) - ww / 2;
        s += shutterWin(wx, wy, ww, wh, { shutter: o.shutter, flowers: f === floors - 1 ? false : (c + f) % 2 === 0, flowerColor: o.flowerColor });
      }
    }
    if (o.plaque) s += plaque(x + w / 2, BASE - SHOP_H - 52, o.plaque, { fs: 10, border: true });
    s += groundShop(x, w, color, o);
    return s;
  }

  // the Hôtel de Ville: a stone facade with mullioned windows and a polygonal stair tower
  function hotelDeVille(x, w, o = {}) {
    const floors = 3;
    const top = BASE - SHOP_H - 10 - floors * FLOOR_H;
    const stone = '#cfc6ad';
    let s = '';
    // the stair tower rises above the roof
    const tw = 70, tx = x + w * 0.5 - tw / 2, tTop = top - 120;
    s += vaudRoof(x, w, top, { dormers: 2, chimney: false, wall: '#ddd4bd' });
    s += rect(tx, tTop, tw, top - tTop + 4, `fill="${stone}"`);
    s += rect(tx + tw * 0.62, tTop, tw * 0.38, top - tTop + 4, 'fill="rgba(0,0,0,.1)"');
    s += poly([[tx - 8, tTop + 2], [tx + tw / 2, tTop - 92], [tx + tw + 8, tTop + 2]], `fill="${TILE_DK}"`);
    s += line(tx + tw / 2, tTop - 92, tx + tw / 2, tTop - 118, `stroke="${IRON}" stroke-width="2.4"`);
    s += `<path d="M${tx + tw / 2},${tTop - 116} l16,4 l-16,4 Z" fill="#d52b1e"/>`;
    // the clock on the tower
    const cx = tx + tw / 2, cy = tTop + 38;
    s += circ(cx, cy, 22, `fill="${MOLASSE_LT}"`) + circ(cx, cy, 17, 'fill="#f8f4ea" stroke="#3a3632" stroke-width="2"');
    s += line(cx, cy, cx, cy - 12, 'stroke="#3a3632" stroke-width="2.4"') + line(cx, cy, cx + 9, cy + 3, 'stroke="#3a3632" stroke-width="2.4"');
    s += rect(tx + tw / 2 - 8, tTop + 72, 16, 34, 'class="glass"');
    // the main facade
    s += rect(x, top, w, BASE - top, `fill="${stone}"`);
    s += rect(x, top, w, 10, `fill="${MOLASSE_DK}"`);
    const cols = 4;
    for (let f = 0; f < floors; f++) {
      const wy = top + 22 + f * FLOOR_H;
      for (let c = 0; c < cols; c++) {
        if (c === 2 && f < floors) continue;
        const wx = x + 26 + ((w - 52) / cols) * (c + 0.5) - 26;
        // a two-light mullioned window
        s += rect(wx - 6, wy - 6, 64, 60, `fill="${MOLASSE}"`);
        s += rect(wx, wy, 52, 48, 'class="glass"');
        LIGHTS.push(rect(wx, wy, 52, 48, 'class="lit"'));
        s += rect(wx + 24, wy, 4, 48, `fill="${MOLASSE}"`) + rect(wx, wy + 18, 52, 4, `fill="${MOLASSE}"`);
      }
    }
    // the tower's base on the facade, with its pointed doorway
    s += rect(tx, top, tw, BASE - top - SHOP_H, `fill="${shade(stone, -0.06)}"`);
    for (let k = 0; k < 3; k++) s += rect(tx + tw / 2 - 7, top + 18 + k * FLOOR_H, 14, 36, 'class="glass"');
    s += rect(x, BASE - SHOP_H - 10, w, 10, `fill="${MOLASSE}"`);
    s += rect(x, BASE - SHOP_H, w, SHOP_H, `fill="${shade(stone, -0.04)}"`);
    const dx = x + w / 2 - 34, dy = BASE - 104;
    s += `<path d="M${dx},${BASE} V${dy + 30} L${dx + 34},${dy - 6} L${dx + 68},${dy + 30} V${BASE} Z" fill="${MOLASSE}"/>`;
    s += `<path d="M${dx + 8},${BASE} V${dy + 32} L${dx + 34},${dy + 6} L${dx + 60},${dy + 32} V${BASE} Z" fill="#4d3a2c"/>`;
    s += plaque(x + w / 2, BASE - SHOP_H - 46, o.name || 'HÔTEL DE VILLE', { fs: 11, border: true });
    // flags of Morges, Vaud and Switzerland
    [[x + 40, 'morges'], [x + w / 2 + 120, 'vaud'], [x + w - 60, 'swiss']].forEach(([fx, kind]) => {
      s += line(fx, BASE - SHOP_H - 4, fx + 46, BASE - SHOP_H - 60, `stroke="${IRON}" stroke-width="2.4"`);
      s += `<g transform="translate(${fx + 46},${BASE - SHOP_H - 62}) rotate(-12)">${flag(kind)}</g>`;
    });
    return s;
  }

  function flag(kind) {
    if (kind === 'swiss') return rect(0, 0, 34, 34, 'fill="#d52b1e"') + rect(14, 6, 6, 22, 'fill="#fff"') + rect(6, 14, 22, 6, 'fill="#fff"');
    if (kind === 'vaud') return rect(0, 0, 44, 15, 'fill="#fff"') + rect(0, 15, 44, 15, 'fill="#2e8b3a"');
    // Morges: white over red, a wavy red band in the white and a white one in the red
    return rect(0, 0, 44, 15, 'fill="#fff"') + rect(0, 15, 44, 15, 'fill="#d52b1e"') +
      '<path d="M0,5 q5.5,-2 11,0 t11,0 t11,0 t11,0 v4 q-5.5,2 -11,0 t-11,0 t-11,0 t-11,0 Z" fill="#d52b1e"/>' +
      '<path d="M0,20 q5.5,-2 11,0 t11,0 t11,0 t11,0 v4 q-5.5,2 -11,0 t-11,0 t-11,0 t-11,0 Z" fill="#fff"/>';
  }

  // the Temple: a baroque church facade with a pediment, and its bell tower behind
  function temple(x, w, o = {}) {
    const top = BASE - 330;
    const stone = '#e6dcc4';
    let s = '';
    const tw = o.towerW || 96, tx = x + w / 2 - tw / 2, tTop = top - (o.towerH || 170);
    s += rect(tx, tTop, tw, top - tTop + 20, `fill="${stone}"`);
    s += rect(tx + tw * 0.6, tTop, tw * 0.4, top - tTop + 20, 'fill="rgba(0,0,0,.08)"');
    s += rect(tx + tw / 2 - 14, tTop + 26, 28, 52, 'fill="#3d3a36"'); // belfry opening
    const cy = tTop + 110 + (o.towerH ? (o.towerH - 170) * 0.25 : 0);
    s += circ(tx + tw / 2, cy, 20, 'fill="#f8f4ea" stroke="#3a3632" stroke-width="2"');
    s += line(tx + tw / 2, cy, tx + tw / 2, cy - 12, 'stroke="#3a3632" stroke-width="2.2"') + line(tx + tw / 2, cy, tx + tw / 2 + 8, cy + 4, 'stroke="#3a3632" stroke-width="2.2"');
    s += rect(tx - 6, tTop - 8, tw + 12, 10, `fill="${MOLASSE}"`);
    // bell-shaped dome and lantern
    s += `<path d="M${tx - 4},${tTop - 8} Q${tx + tw / 2},${tTop - 90} ${tx + tw + 4},${tTop - 8} Z" fill="#596a6a"/>`;
    s += rect(tx + tw / 2 - 10, tTop - 92, 20, 26, 'fill="#6e7f7e"') + poly([[tx + tw / 2 - 12, tTop - 92], [tx + tw / 2, tTop - 118], [tx + tw / 2 + 12, tTop - 92]], 'fill="#596a6a"');
    s += line(tx + tw / 2, tTop - 118, tx + tw / 2, tTop - 140, `stroke="${IRON}" stroke-width="2"`);
    // the facade
    s += rect(x, top, w, BASE - top, `fill="${stone}"`);
    s += poly([[x - 10, top + 4], [x + w / 2, top - 70], [x + w + 10, top + 4]], `fill="${MOLASSE_LT}"`);
    s += poly([[x + 14, top - 2], [x + w / 2, top - 56], [x + w - 14, top - 2]], `fill="${stone}"`);
    s += circ(x + w / 2, top - 22, 14, 'class="glass"');
    s += rect(x - 10, top, w + 20, 12, `fill="${MOLASSE}"`);
    // pilasters
    [0.08, 0.3, 0.7, 0.92].forEach((p) => {
      const px = x + w * p - 12;
      s += rect(px, top + 12, 24, BASE - top - 12, `fill="${MOLASSE_LT}"`) + rect(px - 4, top + 12, 32, 10, `fill="${MOLASSE}"`);
    });
    // tall arched windows and the great door
    [0.19, 0.81].forEach((p) => (s += win(x + w * p - 22, top + 70, 44, 120, { arch: true, trim: MOLASSE_LT })));
    const dx = x + w / 2 - 40;
    s += `<path d="M${dx - 10},${BASE} V${BASE - 140} A50,50 0 0 1 ${dx + 90},${BASE - 140} V${BASE} Z" fill="${MOLASSE}"/>`;
    s += `<path d="M${dx},${BASE} V${BASE - 136} A40,40 0 0 1 ${dx + 80},${BASE - 136} V${BASE} Z" fill="#4d3a2c"/>`;
    s += rect(dx + 39, BASE - 170, 2, 170, 'fill="rgba(0,0,0,.25)"');
    s += plaque(x + w / 2, top + 26, o.name || 'TEMPLE', { fs: 11, border: true, bg: '#6b5b46' });
    return s;
  }

  // a side street opening between two houses, with its blue street sign
  function sideStreet(x, w, name) {
    let s = rect(x, BASE - 210, w, 210, 'fill="#cbbfa8"');
    // the far houses of the side street
    s += rect(x + 10, BASE - 200, w - 20, 150, 'fill="#d9cdb2"') + rect(x + 10, BASE - 200, w - 20, 150, 'fill="rgba(60,80,100,.12)"');
    for (let i = 0; i < 3; i++) s += rect(x + 22 + i * ((w - 50) / 3), BASE - 180, 16, 22, 'class="glass"');
    s += poly([[x + 4, BASE - 200], [x + w / 2, BASE - 236], [x + w - 4, BASE - 200]], `fill="${TILE}"`);
    s += poly([[x, BASE], [x + w, BASE], [x + w * 0.62, BASE - 50], [x + w * 0.38, BASE - 50]], 'fill="#b5aa95"');
    // the blue enamel street sign on the corner
    const fs = 11, sw = Math.max(110, name.length * fs * 0.66 + 26);
    s += rect(x + w / 2 - sw / 2, BASE - 262, sw, 30, 'rx="3" fill="#1f4f9a" stroke="#f4f1e8" stroke-width="2.4"');
    s += `<text x="${n(x + w / 2)}" y="${BASE - 243}" text-anchor="middle" font-size="${fs}" class="sign-small" fill="#f4f1e8" letter-spacing=".8">${name}</text>`;
    return s;
  }

  // the fountain of the market square, with Gaston, the swan of Morges.info, on its rim
  function fountain(cx) {
    let s = ell(cx, BASE + 8, 96, 12, 'fill="rgba(0,0,0,.12)"');
    s += rect(cx - 92, BASE - 46, 184, 50, 'rx="6" fill="#b9b39b"') + rect(cx - 92, BASE - 46, 184, 8, 'rx="4" fill="#cbc5ac"');
    s += rect(cx - 80, BASE - 38, 160, 8, 'fill="#7fa9bd" opacity=".8"');
    s += rect(cx - 10, BASE - 150, 20, 108, 'fill="#c9c2a8"') + rect(cx - 18, BASE - 156, 36, 10, `fill="${MOLASSE}"`);
    s += circ(cx, BASE - 170, 14, `fill="${MOLASSE}"`);
    [[-1, -120], [1, -120]].forEach(([d, y]) => (s += `<path d="M${cx + d * 10},${BASE + y} q${d * 26},4 ${d * 34},${-y - 42}" stroke="#a9d1e3" stroke-width="3" fill="none" opacity=".9"/>`));
    // Gaston
    const gx = cx + 54, gy = BASE - 46;
    s += `<g transform="translate(${gx},${gy}) scale(.55)"><path d="M-26,0 C-34,-16 -16,-26 6,-22 C20,-20 30,-12 32,0 Z" fill="#fff" stroke="#c9c4ba" stroke-width="2"/>` +
      `<path d="M14,-16 C26,-30 8,-48 16,-66 C20,-76 34,-76 37,-68" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>` +
      `<circle cx="36" cy="-68" r="7.5" fill="#fff"/><path d="M42,-71 l11,3 l-11,3 z" fill="#f08a24"/><circle cx="38" cy="-70" r="1.6" fill="#1c1b19"/>` +
      `<path d="M10,-30 l12,-4 l1,6 l-12,4 z" fill="#d52b1e"/></g>`;
    return s;
  }

  // the castle of Morges, at the end of the street by the lake
  function castle(x, w) {
    const stone = '#cdbf9f';
    let s = '';
    const top = BASE - 250;
    s += rect(x + 40, top, w - 80, BASE - top, `fill="${stone}"`);
    for (let bx = x + 40; bx < x + w - 40; bx += 22) s += rect(bx, top - 14, 12, 16, `fill="${stone}"`);
    [x + 40, x + w - 40].forEach((cx) => {
      s += rect(cx - 36, top - 40, 72, BASE - top + 40, `fill="${shade(stone, -0.06)}"`);
      s += rect(cx - 36, top - 40, 72, BASE - top + 40, 'fill="rgba(0,0,0,.05)"');
      s += poly([[cx - 44, top - 38], [cx, top - 130], [cx + 44, top - 38]], `fill="${TILE_DK}"`);
      for (let k = 0; k < 3; k++) s += rect(cx - 5, top + 10 + k * 70, 10, 24, 'fill="#3d3a36"');
    });
    s += `<path d="M${x + w / 2 - 34},${BASE} V${BASE - 70} A34,34 0 0 1 ${x + w / 2 + 34},${BASE - 70} V${BASE} Z" fill="#4d3a2c"/>`;
    s += line(x + w - 40, top - 130, x + w - 40, top - 170, `stroke="${IRON}" stroke-width="2.4"`);
    s += `<g transform="translate(${x + w - 40},${top - 170})">${flag('morges')}</g>`;
    return s;
  }

  TH.renderStreet = function (archSvg, lightsSvg, fgSvg) {
    LIGHTS = [];
    let s = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <pattern id="clap" width="40" height="10" patternUnits="userSpaceOnUse">
        <rect y="8.6" width="40" height="1.4" fill="rgba(40,25,15,.16)"/><rect y="0" width="40" height="1" fill="rgba(255,255,255,.10)"/>
      </pattern>
      <pattern id="bricks" width="26" height="13" patternUnits="userSpaceOnUse">
        <rect y="5.8" width="26" height="1.2" fill="rgba(235,220,195,.35)"/><rect y="12" width="26" height="1.2" fill="rgba(235,220,195,.35)"/>
        <rect x="0" y="0" width="1.2" height="6" fill="rgba(235,220,195,.35)"/><rect x="13" y="6.5" width="1.2" height="6" fill="rgba(235,220,195,.35)"/>
        <rect x="3" y="1.5" width="8" height="3" fill="rgba(80,30,20,.10)"/><rect x="16" y="8" width="7" height="3" fill="rgba(255,230,200,.07)"/>
      </pattern>
      <pattern id="shingle" width="12" height="8" patternUnits="userSpaceOnUse">
        <path d="M0,8 q6,-6 12,0" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="1"/>
      </pattern>
      <pattern id="planks" width="22" height="${WALK_H}" patternUnits="userSpaceOnUse">
        <rect width="1.5" height="${WALK_H}" fill="rgba(40,25,15,.25)"/>
      </pattern>
      <pattern id="pavers" width="44" height="22" patternUnits="userSpaceOnUse">
        <path d="M0,0.5 H44 M0,11.5 H44 M0.5,0 V11 M22.5,11 V22" stroke="rgba(70,50,35,.14)" stroke-width="1" fill="none"/>
      </pattern>
      <linearGradient id="porchShade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#1e140c" stop-opacity=".38"/><stop offset="1" stop-color="#1e140c" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="streetFade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3a2a1c" stop-opacity=".18"/><stop offset=".4" stop-color="#3a2a1c" stop-opacity="0"/>
      </linearGradient>
    </defs>`;

    /* --- the Grand-Rue --- */
    const T = TH.TEXT || {};
    const x0 = 0;
    // ground: a stone pavement along the facades, then the paved street
    s += rect(x0, BASE, W - x0, WALK_H, 'fill="#b9ae99"');
    s += rect(x0, BASE, W - x0, WALK_H, 'fill="url(#pavers)"');
    s += rect(x0, BASE + WALK_H - 3, W - x0, 3, 'fill="#9a8f7b"');
    s += rect(x0, BASE + WALK_H, W - x0, H - BASE - WALK_H, 'class="promenade"');
    s += rect(x0, BASE + WALK_H, W - x0, H - BASE - WALK_H, 'fill="url(#pavers)"');
    s += rect(x0, BASE + WALK_H, W - x0, H - BASE - WALK_H, 'fill="url(#streetFade)"');
    s += rect(x0, STALL_BOTTOM + 6, W - x0, H - STALL_BOTTOM - 6, 'class="promenade"');
    s += rect(x0, STALL_BOTTOM + 6, W - x0, H - STALL_BOTTOM - 6, 'fill="url(#pavers)"');
    s += rect(x0, STALL_BOTTOM + 4, W - x0, 3, 'fill="rgba(60,45,30,.12)"');

    // the houses along the street, from the Temple to the castle
    const seq = [
      ['temple', 420],
      ['house', 300, { color: '#e9d8b0', floors: 3, shutter: SHUTTERS[0], arches: 2, blade: 'pretzel' }],
      ['house', 260, { color: '#e2b79a', floors: 4, shutter: SHUTTERS[2], awning: ['#7c2d2a', '#efe3c8'], cols: 2 }],
      ['house', 320, { color: '#cfd6c3', floors: 3, shutter: SHUTTERS[1], arches: 3, blade: 'key', bladeRight: true }],
      ['side', 200, T.street1 || 'GRAND-RUE'],
      ['house', 280, { color: '#f0e3c4', floors: 4, shutter: SHUTTERS[3], awning: ['#2f5d6e', '#efe3c8'], plaque: T.museum || 'MUSÉE ALEXIS FOREL' }],
      ['house', 300, { color: '#e8c9bf', floors: 3, shutter: SHUTTERS[0], arches: 2, blade: 'book' }],
      ['hdv', 460],
      ['house', 270, { color: '#dfe3df', floors: 3, shutter: SHUTTERS[4], awning: ['#5c7f48', '#f2efe4'], blade: 'cup', bladeRight: true }],
      ['house', 300, { color: '#ecd59c', floors: 4, shutter: SHUTTERS[1], arches: 2 }],
      ['side', 200, T.street2 || 'GRAND-RUE'],
      ['house', 290, { color: '#d9c3a5', floors: 3, shutter: SHUTTERS[2], awning: ['#b5302a', '#f4efe4'], blade: 'grapes' }],
      ['house', 320, { color: '#f2e6cf', floors: 4, shutter: SHUTTERS[0], arches: 3, blade: 'boot', bladeRight: true }],
      ['house', 280, { color: '#cdd8de', floors: 3, shutter: SHUTTERS[3], awning: ['#6b2d45', '#efe3c8'] }],
      ['house', 310, { color: '#ecd59c', floors: 4, shutter: SHUTTERS[2], arches: 2, blade: 'pretzel' }],
      ['house', 300, { color: '#e8c9bf', floors: 3, shutter: SHUTTERS[1], awning: ['#2f5d6e', '#efe3c8'] }],
      ['house', 320, { color: '#f0e3c4', floors: 4, shutter: SHUTTERS[4], arches: 3, blade: 'grapes' }],
      ['house', 300, { color: '#cfd6c3', floors: 3, shutter: SHUTTERS[0], awning: ['#5c7f48', '#f2efe4'] }],
      ['house', 310, { color: '#e2b79a', floors: 4, shutter: SHUTTERS[3], arches: 2, blade: 'key' }],
      ['house', 320, { color: '#dfe3df', floors: 3, shutter: SHUTTERS[2], awning: ['#7c2d2a', '#efe3c8'] }],
      ['house', 300, { color: '#ecd59c', floors: 4, shutter: SHUTTERS[1], arches: 2, blade: 'cup' }],
      ['house', 300, { color: '#cdd8de', floors: 3, shutter: SHUTTERS[4], awning: ['#3f8f5a', '#f4efe4'] }]
    ];
    let x = 0;
    seq.forEach(([type, w, o]) => {
      if (type === 'temple') s += temple(x, w, { name: T.temple });
      else if (type === 'hdv') s += hotelDeVille(x, w, { name: T.townHall });
      else if (type === 'side') s += sideStreet(x, w, o);
      else s += grandRueHouse(x, w, o);
      x += w;
    });
    // the end of the street: the castle, by the lake
    s += castle(x + 80, 420);

    // the fountain, between two chalets of the back row
    s += fountain(COL_START + 2 * COL_GAP + 480);

    // flower planters and benches along the facades
    for (let c = 0; c < COLS; c++) {
      const gx = COL_START + c * COL_GAP + 160;
      if (c % 2 === 0) s += planter(gx - 40, ['#c8423b', '#e7a1a6', '#f2c14e'][c % 3]);
      if (c % 3 === 1) s += bench(gx - 60);
    }
    s += planter(COL_START - 220, '#c8423b');

    // lamp posts between the front-row chalets, with festoon lights strung high between them
    const lamps = [COL_START - 200];
    for (let c = 0; c < COLS; c++) lamps.push(COL_START + c * COL_GAP + 165);
    lamps.forEach((lx, i) => {
      s += twinLamp(lx, STALL_BOTTOM, 334);
      if (i < lamps.length - 1) s += stringLights(lx, 318, lamps[i + 1], 318, 34, 14);
    });

    // end-of-market signpost
    const ex = W - 330;
    s += rect(ex, 440, 8, 266, `fill="${WOOD_DK}"`);
    s += rect(ex - 140, 460, 290, 76, `rx="4" fill="${WOOD_LT}"`);
    s += rect(ex - 134, 466, 278, 64, `rx="3" fill="#efe3c8"`);
    s += `<text x="${ex + 5}" y="493" text-anchor="middle" class="sign-paint" font-size="17" fill="#3b2f25">${T.endTitle || 'Fin du marché'}</text>`;
    s += `<text x="${ex + 5}" y="516" text-anchor="middle" class="sign-small" font-size="10" fill="#6b4a32" letter-spacing="1.6">${T.endText || 'TOUS LES COMMERCES SUR MORGES.INFO'}</text>`;

    s += '</svg>';
    archSvg.innerHTML = s;

    /* --- foreground: the arch and the seam tree sit above the evening lights --- */
    fgSvg.innerHTML = '';


    lightsSvg.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><radialGradient id="halo"><stop offset="0" stop-color="#ffd27a" stop-opacity=".75"/><stop offset=".35" stop-color="#ffb24a" stop-opacity=".25"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient></defs>
      ${LIGHTS.join('')}</svg>`;
  };

  /* the pieces the entrance view (src/market/entrance.js) builds its Grand-Rue from */
  TH.SCENE_KIT = {
    BASE, SHUTTERS, n, rect, circ, ell, line, poly,
    grandRueHouse, temple, hotelDeVille, twinLamp, flag, plaque, fountain, shade, canvasAwning, signBand, MOLASSE,
    stringLights, planter, bench, sideStreet, castle, SHOP_H,
    resetLights: () => { LIGHTS = []; },
    lights: () => LIGHTS.join('')
  };
})();

