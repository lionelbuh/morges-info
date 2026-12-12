/*
 * ENTRANCE — the home page's view of the market: a look down the Grand-Rue,
 * plastered houses with shutters on both sides, Swiss and Morges flags on the
 * facades, festoon lights across the street, today's chalets on either side,
 * strollers, and the Temple with its bell tower and dome at the far end.
 * Adapted from the gateway view of Front Street Makers.
 *
 *   TH.mountEntrance({ root, stage, businesses })
 *     businesses  one entry per chalet: a business record, or null for a free chalet
 *   returns { destroy } (the strollers stop on their own once the frame leaves the page)
 */
(function () {
  'use strict';
  const TH = (window.TH = window.TH || {});
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // the stage is drawn at 2600 x 1000 and scaled to cover the frame
  const SW = 2600, SH = 1000;
  const LANE = 380, WALL = 760, FAR = 4300, NEAR = 1100;
  const CW = 300, CH = 375;

  TH.mountEntrance = function mountEntrance({ root, stage, businesses = [] } = {}) {
    if (!root || !stage || !TH.SCENE_KIT) return null;
    const K = TH.SCENE_KIT;
    const { n, rect, line, circ, ell } = K;
    const evening = root.closest('[data-scene="evening"]') !== null;
    // Every length is built at the size the frame shows (U stage px per CSS px), not at 2600 x 1000 and
    // scaled down: phones keep each 3D plane as one big bitmap, and full-size planes ran them out of memory.
    const U = Math.min(1, Math.max(0.12, Math.max(root.clientWidth / SW, root.clientHeight / SH) || 0.4));
    const u = (v) => Math.round(v * U * 100) / 100 + 'px';
    root.style.setProperty('--u', String(U));

    const defs = `<defs>
      <pattern id="pavers" width="44" height="22" patternUnits="userSpaceOnUse"><path d="M0,0.5 H44 M0,11.5 H44 M0.5,0 V11 M22.5,11 V22" stroke="rgba(70,50,35,.14)" stroke-width="1" fill="none"/></pattern>
      <linearGradient id="porchShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e140c" stop-opacity=".38"/><stop offset="1" stop-color="#1e140c" stop-opacity="0"/></linearGradient>
      <radialGradient id="halo"><stop offset="0" stop-color="#ffd27a" stop-opacity=".75"/><stop offset=".35" stop-color="#ffb24a" stop-opacity=".25"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient></defs>`;
    const svg = (vb, body) => `<svg viewBox="${vb}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${defs}${body}</svg>`;
    const el = (cls, style, html = '') => {
      const d = document.createElement('div');
      d.className = cls;
      Object.assign(d.style, style);
      d.innerHTML = html;
      return d;
    };
    // the lights of a piece, drawn on a plane just in front of it (only lit in the evening)
    const glow = (style, vb, z) => {
      const lights = K.lights();
      if (evening && lights) world.appendChild(el('ent-glow', Object.assign({}, style, { transform: z }), svg(vb, lights)));
    };

    stage.innerHTML = '';
    Object.assign(stage.style, { width: u(SW), height: u(SH), perspective: u(1300), perspectiveOrigin: `${u(1300)} ${u(500)}` });
    const world = el('ent-world', { left: u(1300), top: u(720) });
    stage.appendChild(world);
    const flat = { transformOrigin: '50% 0' };

    /* ---------- the paved street ---------- */
    world.appendChild(el('ent-plane ent-floor', Object.assign({ left: u(-WALL), top: '0', width: u(2 * WALL), height: u(NEAR + FAR), transform: `translateZ(${u(NEAR)}) rotateX(-90deg)` }, flat)));

    /* ---------- the houses on both sides ---------- */
    const S = K.SHUTTERS;
    const LEFT = [
      { color: '#e9d8b0', floors: 3, shutter: S[0], arches: 2 },
      { color: '#e2b79a', floors: 4, shutter: S[2], awning: ['#7c2d2a', '#efe3c8'], cols: 2 },
      { color: '#cfd6c3', floors: 3, shutter: S[1], arches: 3 },
      { color: '#f0e3c4', floors: 4, shutter: S[3], awning: ['#2f5d6e', '#efe3c8'] },
      { color: '#e8c9bf', floors: 3, shutter: S[0], arches: 2 },
      { color: '#ecd59c', floors: 4, shutter: S[1], arches: 2 },
      { color: '#d9c3a5', floors: 3, shutter: S[2], awning: ['#b5302a', '#f4efe4'] },
      { color: '#dfe3df', floors: 4, shutter: S[4], arches: 2 },
      { color: '#f2e6cf', floors: 3, shutter: S[0], awning: ['#5c7f48', '#f2efe4'] },
    ];
    const RIGHT = [
      { color: '#f2e6cf', floors: 4, shutter: S[0], arches: 3 },
      { color: '#cdd8de', floors: 3, shutter: S[3], awning: ['#6b2d45', '#efe3c8'] },
      { color: '#ecd59c', floors: 4, shutter: S[1], arches: 2 },
      { color: '#e8c9bf', floors: 3, shutter: S[2], awning: ['#2f5d6e', '#efe3c8'] },
      { color: '#e9d8b0', floors: 4, shutter: S[4], arches: 2 },
      { color: '#dfe3df', floors: 3, shutter: S[0], awning: ['#b5302a', '#f4efe4'] },
      { color: '#e2b79a', floors: 4, shutter: S[3], arches: 3, cols: 3 },
      { color: '#cfd6c3', floors: 3, shutter: S[1], awning: ['#7c2d2a', '#efe3c8'] },
      { color: '#f0e3c4', floors: 4, shutter: S[2], arches: 2 },
    ];
    const VB_TOP = -140, VB_H = 630; // room above the facades for the roofs and dormers
    function sideWall(row, side) {
      K.resetLights();
      let x = 0, b = '';
      row.forEach((o, i) => {
        const w = 300 + ((i * 37) % 5) * 12;
        b += K.grandRueHouse(x, w, o);
        x += w;
      });
      b += rect(0, K.BASE, x, 20, 'class="promenade"');
      const w = x * 2, h = VB_H * 2;
      const base = side < 0
        ? { left: u(-WALL), top: u(-h), width: u(w), height: u(h), transformOrigin: '0 100%' }
        : { left: u(WALL - w), top: u(-h), width: u(w), height: u(h), transformOrigin: '100% 100%' };
      const rot = side < 0 ? 'rotateY(90deg)' : 'rotateY(-90deg)';
      const vb = `0 ${VB_TOP} ${x} ${VB_H}`;
      world.appendChild(el('ent-plane', Object.assign({}, base, { transform: `translateZ(${u(NEAR)}) ${rot}` }), svg(vb, b)));
      glow(base, vb, `translateX(${u(-side * 3)}) translateZ(${u(NEAR)}) ${rot}`);
    }
    sideWall(LEFT, -1);
    sideWall(RIGHT, 1);

    /* ---------- the far end: the Temple, its bell tower and dome ---------- */
    K.resetLights();
    let ex = 0, eb = '';
    eb += K.grandRueHouse(ex, 210, { color: '#e8c9bf', floors: 4, shutter: S[1], cols: 2 }); ex += 210;
    eb += K.temple(ex, 540, { towerW: 130, towerH: 300, name: (TH.TEXT && TH.TEXT.temple) || 'TEMPLE' }); ex += 540;
    eb += K.grandRueHouse(ex, 210, { color: '#ecd59c', floors: 4, shutter: S[0], cols: 2 }); ex += 210;
    eb += rect(0, K.BASE, ex, 30, 'class="promenade"');
    const EVB_TOP = -360, EVB_H = 860, EW = 2600, ek = EW / ex; // wider than the street: the side houses hide its edges
    const est = { left: u(-EW / 2), top: u(-(K.BASE - EVB_TOP) * ek), width: u(EW), height: u(EVB_H * ek), transform: `translateZ(${u(-FAR)})` };
    world.appendChild(el('ent-plane ent-end', est, svg(`0 ${EVB_TOP} ${ex} ${EVB_H}`, eb)));
    glow(est, `0 ${EVB_TOP} ${ex} ${EVB_H}`, `translateZ(${u(-FAR + 3)})`);

    /* ---------- flags hanging from the facades, as on market days ---------- */
    for (let d = 350, i = 0; d < FAR - 300; d += 520, i++) {
      [-1, 1].forEach((side) => {
        const kind = (i + (side > 0 ? 1 : 0)) % 2 === 0 ? 'swiss' : 'morges';
        // a pole leaving the facade, the flag hanging from its tip
        const pole = side < 0
          ? line(0, 30, 120, 0, 'stroke="#2a2a2a" stroke-width="4"') + `<g transform="translate(96,6) scale(2.1)">${K.flag(kind)}</g>`
          : line(160, 30, 40, 0, 'stroke="#2a2a2a" stroke-width="4"') + `<g transform="translate(-6,6) scale(2.1)">${K.flag(kind)}</g>`;
        world.appendChild(el('ent-plane ent-flag', {
          left: u(side < 0 ? -WALL : WALL - 160), top: u(-(640 + (i % 2) * 60)), width: u(160), height: u(110),
          transform: `translateZ(${u(-d)})`,
        }, svg('0 0 160 110', `<g class="ent-wave">${pole}</g>`)));
      });
    }

    /* ---------- festoon lights across the street ---------- */
    for (let d = 300; d < FAR - 200; d += 650) {
      let cord = '', lit = '';
      const sag = 80 + (d % 3) * 20;
      cord += `<path d="M0,20 Q760,${20 + 2 * sag} 1520,20" stroke="#2d2a26" stroke-width="3" fill="none"/>`;
      for (let i = 1; i < 20; i++) {
        const t = i / 20, bx = 2 * t * (1 - t) * 760 + t * t * 1520, by = (1 - t) * (1 - t) * 20 + 2 * t * (1 - t) * (20 + 2 * sag) + t * t * 20;
        cord += `<path d="M${n(bx)},${n(by)} v10" stroke="#2d2a26" stroke-width="2"/>` + ell(bx, by + 18, 6.5, 9, 'class="bulb"');
        lit += circ(bx, by + 18, 30, 'fill="url(#halo)"') + ell(bx, by + 18, 6, 8.5, 'fill="#fff1c9"');
      }
      const st = { left: u(-WALL), top: u(-860), width: u(2 * WALL), height: u(300), transform: `translateZ(${u(-d)})` };
      world.appendChild(el('ent-plane', st, svg('0 0 1520 300', cord)));
      if (evening) world.appendChild(el('ent-glow', Object.assign({}, st, { transform: `translateZ(${u(-d + 2)})` }), svg('0 0 1520 300', lit)));
    }

    /* ---------- today's chalets, and lamps between them ---------- */
    const perSide = Math.ceil(TH.STREET.slots.length / 2);
    const SP = Math.min(500, 3600 / Math.max(1, perSide - 1)); // the last chalets stay clear of the Temple
    for (let i = 0; i < perSide; i++) {
      [-1, 1].forEach((side) => {
        const b = businesses[side < 0 ? i * 2 : i * 2 + 1];
        const d = (side < 0 ? 0 : 280) + i * SP;
        const k = CW / TH.CHALET.width, BW = TH.CHALET.box * k, BL = TH.CHALET.left * k;
        world.appendChild(el('ent-chalet', {
          // the side wall drawn is the one nearer the viewer
          // the chalets are small: drawn at full size and scaled, their signs stay sharp
          left: side * 540 * U - CW / 2 - BL + 'px', top: -CH + 'px', width: BW + 'px', height: CH + 'px',
          transformOrigin: `${((BL + CW / 2) / BW) * 100}% 100%`, transform: `translateZ(${u(-d)}) rotateY(${-side * 62}deg) scale(${U})`,
        }, b ? TH.renderChalet(b, { left: side < 0 }) : TH.renderEmptyChalet({ left: side < 0 })));
        const ld = d + SP / 2;
        if (ld > FAR - 400 || (i + (side > 0 ? 1 : 0)) % 2) return;
        K.resetLights();
        const lamp = K.twinLamp(60, 430, 60);
        const st = { left: u(side * 400 - 78), top: u(-559), width: u(156), height: u(559), transform: `translateZ(${u(-ld)})` };
        world.appendChild(el('ent-plane', st, svg('0 0 120 430', lamp)));
        glow(st, '0 0 120 430', `translateZ(${u(-ld + 2)})`);
      });
    }

    /* ---------- strollers ---------- */
    const people = [];
    if (TH.crowdKit) {
      const C = TH.crowdKit, r = C.rng(314);
      ['couple', 'single', 'family', 'single', 'couple', 'grand', 'dog', 'single', 'couple'].forEach((type) => {
        const shape = C.makeGroup(type, r), P = 1.6;
        const w = (shape.maxX - shape.minX) * P, h = (shape.bottom - shape.top) * P;
        const node = el('ent-person walker walking', { left: u(-w / 2), top: u(-h), width: u(w), height: u(h) },
          `<svg viewBox="${shape.minX} ${shape.top} ${shape.maxX - shape.minX} ${shape.bottom - shape.top}" preserveAspectRatio="none" aria-hidden="true" focusable="false"><g class="figure">${shape.svg}</g></svg>`);
        world.appendChild(node);
        const g = { node, d: 200 + r() * (FAR - 1000), x: -280 + r() * 560, vd: (r() < 0.5 ? 1 : -1) * (110 + r() * 60), vx: (r() < 0.5 ? -1 : 1) * (12 + r() * 16) };
        node.classList.toggle('walker--left', g.vx < 0);
        node.style.transform = `translate3d(${u(g.x)},0,${u(-g.d)})`;
        people.push(g);
      });
    }

    /* ---------- fit: cover the frame, the Temple a little above the middle ---------- */
    function fit() {
      const W = root.clientWidth, H = root.clientHeight;
      if (!W || !H) return;
      const k = Math.max(W / SW, H / SH); // CSS px per stage px; the stage is already drawn at U
      stage.style.transform = `translate(${n((W - SW * k) / 2)}px,${n((H - SH * k) * 0.62)}px) scale(${(k / U).toFixed(5)})`;
    }
    fit();
    const resize = window.ResizeObserver ? new ResizeObserver(fit) : null;
    if (resize) resize.observe(root);

    /* ---------- the strollers walk while the frame is on screen ---------- */
    let visible = true, last = performance.now();
    const seen = window.IntersectionObserver ? new IntersectionObserver((entries) => { visible = entries.some((e) => e.isIntersecting); }) : null;
    if (seen) seen.observe(root);
    function tick(now) {
      if (!root.isConnected) return destroy();
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      if (visible && !document.hidden) {
        people.forEach((g) => {
          g.d += g.vd * dt;
          g.x += g.vx * dt;
          if (Math.abs(g.x) > LANE - 70) {
            g.vx = -g.vx;
            g.x = Math.sign(g.x) * (LANE - 70);
            g.node.classList.toggle('walker--left', g.vx < 0);
          }
          if (g.d > FAR - 300) g.d = 40;
          if (g.d < 30) g.d = FAR - 400;
          g.node.style.transform = `translate3d(${u(g.x)},0,${u(-g.d)})`;
        });
      }
      requestAnimationFrame(tick);
    }
    if (!reduceMotion.matches) requestAnimationFrame(tick);
    else people.forEach((g) => g.node.classList.remove('walking'));

    function destroy() {
      if (resize) resize.disconnect();
      if (seen) seen.disconnect();
    }
    return { destroy };
  };
})();
