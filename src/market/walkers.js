/*
 * WALKERS — the people of the Grand-Rue walk (promenade.js), seen as a walker sees them: from the front
 * when they come towards you, from behind when they walk ahead. Same storybook style as the market's
 * crowd (crowd.js: round, outlined, friendly), same random looks (TH.crowdKit.adult / kid).
 *
 *   TH.walkerKit.group(type, r, facing)  → { svg, minX, maxX, top, bottom }   facing 'front' | 'back'
 *   TH.walkerKit.boardCarrier(text, r, facing), TH.walkerKit.balloonKid(r, facing)
 *     Morges.info's own announcements carried along the street (the calendar of events, the site):
 *     no third-party advertising.
 */
(function () {
  'use strict';
  const TH = (window.TH = window.TH || {});
  const n = (v) => Math.round(v * 10) / 10;
  const O = 'stroke="#33261d" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function darker(hex, amt = 0.2) {
    const c = hex.replace('#', '');
    return '#' + [0, 2, 4].map((i) => Math.round(parseInt(c.substr(i, 2), 16) * (1 - amt)).toString(16).padStart(2, '0')).join('');
  }

  /** One person, square to the street. `o` as crowd.js's adult()/kid(); `back` = seen from behind. */
  function figure(o, back) {
    const k = o.kind === 'child' ? 0.7 : 1;
    const legH = 36 * k, bodyH = 60 * k, bodyW = 40 * k, hr = 19 * k;
    const bodyTop = -legH - bodyH + 8 * k, hy = bodyTop - hr + 6 * k;
    const old = o.cane || o.hair === '#d6d3cc' || o.hair === '#cfcac0';
    let s = `<g transform="translate(${n(o.x)},0)">`;
    // legs: side by side; walking, they lift in turn (.fb-l1 / .fb-l2)
    const leg = (cls, dx) => `<g class="${cls}"><rect x="${n(dx - 5.5 * k)}" y="${n(-legH - 4)}" width="${n(11 * k)}" height="${n(legH)}" rx="${n(5 * k)}" fill="${o.dress ? o.skin : o.bottom}" ${O}/><ellipse cx="${n(dx)}" cy="-3" rx="${n(7.5 * k)}" ry="${n(4.5 * k)}" fill="#3b2f25"/></g>`;
    // long hair: behind the head and shoulders from the front, over the back from behind (drawn later)
    const longHair = `<rect x="${n(-hr * 1.05)}" y="${n(hy - 2)}" width="${n(hr * 2.1)}" height="${n(hr * 1.85)}" rx="${n(hr * 0.7)}" fill="${o.hair}" ${O}/>`;
    if (o.hairStyle === 'long' && !back) s += longHair;
    s += leg('fb-l1', -8 * k) + leg('fb-l2', 8 * k);
    // arms hang by the sides and swing a little
    const arm = (cls, dx) => `<g class="${cls}"><rect x="${n(dx - 5 * k)}" y="${n(bodyTop + 8 * k)}" width="${n(10 * k)}" height="${n(36 * k)}" rx="${n(5 * k)}" fill="${darker(o.top, 0.08)}" ${O}/><circle cx="${n(dx)}" cy="${n(bodyTop + 46 * k)}" r="${n(5.5 * k)}" fill="${o.skin}" ${O}/></g>`;
    s += arm('fb-a1', -bodyW / 2 - 3 * k) + arm('fb-a2', bodyW / 2 + 3 * k);
    if (o.dress) s += `<path d="M${n(-bodyW / 2 + 3 * k)},${n(bodyTop + 6 * k)} Q0,${n(bodyTop - 4 * k)} ${n(bodyW / 2 - 3 * k)},${n(bodyTop + 6 * k)} L${n(bodyW / 2 + 7 * k)},${n(-legH * 0.5)} Q0,${n(-legH * 0.32)} ${n(-bodyW / 2 - 7 * k)},${n(-legH * 0.5)} Z" fill="${o.top}" ${O}/>`;
    else s += `<rect x="${n(-bodyW / 2)}" y="${n(bodyTop)}" width="${n(bodyW)}" height="${n(bodyH)}" rx="${n(bodyW * 0.42)}" fill="${o.top}" ${O}/>`;
    if (o.stripe) s += `<path d="M${n(-bodyW / 2 + 3)},${n(bodyTop + bodyH * 0.45)} H${n(bodyW / 2 - 3)}" stroke="${o.stripe}" stroke-opacity=".75" stroke-width="${n(5 * k)}"/>`;
    // a bag on the shoulder: its strap across the chest from the front, the bag on the other side from behind
    if (o.bag) {
      const bx = back ? bodyW / 2 - 2 * k : -bodyW / 2 - 8 * k;
      s += `<path d="M${n(back ? -bodyW / 4 : bodyW / 4)},${n(bodyTop + 4 * k)} L${n(bx + 6 * k)},${n(bodyTop + 30 * k)}" ${O} fill="none"/>`;
      s += `<path d="M${n(bx)},${n(bodyTop + 30 * k)} h${n(16 * k)} l${n(-2 * k)},${n(22 * k)} h${n(-12 * k)} Z" fill="${o.bag}" ${O}/>`;
    }
    s += `<circle cx="${n(-hr)}" cy="${n(hy + 2 * k)}" r="${n(4 * k)}" fill="${o.skin}" ${O}/><circle cx="${n(hr)}" cy="${n(hy + 2 * k)}" r="${n(4 * k)}" fill="${o.skin}" ${O}/>`;
    if (back) {
      s += `<circle cx="0" cy="${n(hy)}" r="${n(hr)}" fill="${o.hairStyle === 'bald' ? o.skin : o.hair}" ${O}/>`;
      if (o.hairStyle === 'bald') s += `<path d="M${n(-hr * 0.9)},${n(hy + hr * 0.3)} Q0,${n(hy + hr * 0.75)} ${n(hr * 0.9)},${n(hy + hr * 0.3)}" stroke="${o.hair}" stroke-width="${n(4 * k)}" fill="none"/>`;
      if (o.hairStyle === 'long') s += longHair;
      if (o.hairStyle === 'pony') s += `<path d="M0,${n(hy + hr * 0.4)} q${n(-4 * k)},${n(14 * k)} ${n(2 * k)},${n(26 * k)}" stroke="${o.hair}" stroke-width="${n(8 * k)}" fill="none" stroke-linecap="round"/>`;
    } else {
      s += `<circle cx="0" cy="${n(hy)}" r="${n(hr)}" fill="${o.skin}" ${O}/>`;
      if (o.hairStyle !== 'bald') s += `<path d="M${n(-hr - 1)},${n(hy + 3)} A${n(hr + 1)},${n(hr + 1)} 0 0 1 ${n(hr + 1)},${n(hy + 3)} Q${n(hr * 0.5)},${n(hy - hr * 0.55)} 0,${n(hy - hr * 0.4)} Q${n(-hr * 0.5)},${n(hy - hr * 0.55)} ${n(-hr - 1)},${n(hy + 3)} Z" fill="${o.hair}" ${O}/>`;
      else s += `<path d="M${n(-hr * 0.95)},${n(hy)} q0,-6 4,-9 M${n(hr * 0.95)},${n(hy)} q0,-6 -4,-9" stroke="${o.hair}" stroke-width="3" fill="none"/>`;
      const ey = hy + 3 * k, ex = hr * 0.36;
      s += `<circle cx="${n(-ex)}" cy="${n(ey)}" r="${n(2.3 * k)}" fill="#2a2420"/><circle cx="${n(ex)}" cy="${n(ey)}" r="${n(2.3 * k)}" fill="#2a2420"/>`;
      s += `<circle cx="${n(-hr * 0.55)}" cy="${n(hy + hr * 0.45)}" r="${n(4 * k)}" fill="#ec8b7b" opacity=".5"/><circle cx="${n(hr * 0.55)}" cy="${n(hy + hr * 0.45)}" r="${n(4 * k)}" fill="#ec8b7b" opacity=".5"/>`;
      s += `<path d="M${n(-hr * 0.2)},${n(hy + hr * 0.5)} q${n(hr * 0.2)},${n(hr * 0.22)} ${n(hr * 0.4)},0" stroke="#2a2420" stroke-width="${n(1.8 * k)}" fill="none" stroke-linecap="round"/>`;
      if (o.glasses || old) s += `<g fill="none" stroke="#2a2420" stroke-width="1.6"><circle cx="${n(-ex)}" cy="${n(ey)}" r="${n(5 * k)}"/><circle cx="${n(ex)}" cy="${n(ey)}" r="${n(5 * k)}"/><path d="M${n(-ex + 5 * k)},${n(ey)} h${n(2 * ex - 10 * k)}"/></g>`;
    }
    if (o.hairStyle === 'bun') s += `<circle cx="0" cy="${n(hy - hr * 0.95)}" r="${n(hr * 0.4)}" fill="${o.hair}" ${O}/>`;
    // hats, the same from both sides
    if (o.hat === 'sun') s += `<ellipse cx="0" cy="${n(hy - hr * 0.55)}" rx="${n(hr * 1.55)}" ry="${n(4.5 * k)}" fill="${o.hatColor || '#e8d7a8'}" ${O}/><path d="M${n(-hr * 0.75)},${n(hy - hr * 0.55)} Q0,${n(hy - hr * 1.65)} ${n(hr * 0.75)},${n(hy - hr * 0.55)} Z" fill="${o.hatColor || '#e8d7a8'}" ${O}/><path d="M${n(-hr * 0.72)},${n(hy - hr * 0.72)} h${n(hr * 1.44)}" stroke="${o.hatBand || '#c8573f'}" stroke-width="${n(3.5 * k)}"/>`;
    if (o.hat === 'cap') s += `<path d="M${n(-hr)},${n(hy - 3)} A${n(hr)},${n(hr)} 0 0 1 ${n(hr)},${n(hy - 3)} Z" fill="${o.hatColor || '#2f5a4a'}" ${O}/>${back ? '' : `<ellipse cx="0" cy="${n(hy - 3)}" rx="${n(hr * 0.75)}" ry="${n(3.5 * k)}" fill="${darker(o.hatColor || '#2f5a4a', 0.15)}" ${O}/>`}`;
    if (o.hat === 'cowboy') s += `<path d="M${n(-hr * 1.7)},${n(hy - hr * 0.4)} Q0,${n(hy - hr * 0.1)} ${n(hr * 1.7)},${n(hy - hr * 0.4)} Q0,${n(hy - hr * 0.8)} ${n(-hr * 1.7)},${n(hy - hr * 0.4)} Z M${n(-hr * 0.8)},${n(hy - hr * 0.55)} Q${n(-hr * 0.6)},${n(hy - hr * 1.6)} 0,${n(hy - hr * 1.3)} Q${n(hr * 0.6)},${n(hy - hr * 1.6)} ${n(hr * 0.8)},${n(hy - hr * 0.55)} Z" fill="${o.hatColor || '#8a6142'}" ${O}/>`;
    if (o.cane) s += `<path d="M${n(bodyW / 2 + 5 * k)},${n(bodyTop + 46 * k)} L${n(bodyW / 2 + 9 * k)},0" stroke="#5a4130" stroke-width="2.6" fill="none"/>`;
    return s + '</g>';
  }

  function dog(x, r, back) {
    const fur = TH.crowdKit.pick(r, ['#c9a063', '#3a2e28', '#f2efe4', '#8a5a3a']);
    const d = darker(fur, 0.2);
    let s = `<g transform="translate(${x},0)">`;
    s += `<g class="fb-l1"><rect x="-10" y="-20" width="6" height="20" rx="3" fill="${d}" ${O}/></g><g class="fb-l2"><rect x="4" y="-20" width="6" height="20" rx="3" fill="${d}" ${O}/></g>`;
    s += `<ellipse cx="0" cy="-24" rx="14" ry="11" fill="${fur}" ${O}/>`;
    if (back) s += `<path class="fb-tail" d="M0,-30 q-2,-14 6,-20" stroke="${fur}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    else s += `<circle cx="0" cy="-38" r="11" fill="${fur}" ${O}/><path d="M-10,-44 q-8,4 -6,14 M10,-44 q8,4 6,14" stroke="${d}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="-4" cy="-40" r="1.6" fill="#2a2420"/><circle cx="4" cy="-40" r="1.6" fill="#2a2420"/><ellipse cx="0" cy="-34" rx="3" ry="2.2" fill="#2a2420"/>`;
    return s + '</g>';
  }

  /** A group walking side by side, seen from the front or from behind. */
  function group(type, r, facing) {
    const C = TH.crowdKit;
    const back = facing === 'back';
    const parts = [];
    let extra = '';
    if (type === 'single') parts.push(C.adult(r, { x: 0 }));
    if (type === 'couple') parts.push(C.adult(r, { x: 0 }), C.adult(r, { x: 58 }));
    if (type === 'family') {
      const skin = C.pick(r, C.SKIN);
      parts.push(C.adult(r, { x: 0, skin }), C.kid(r, { x: 50, skin }), C.adult(r, { x: 98 }));
    }
    if (type === 'grand') parts.push(C.adult(r, { x: 0, hair: '#d6d3cc', hairStyle: r() < 0.5 ? 'bald' : 'short', cane: true, hat: r() < 0.5 ? 'sun' : null }), C.adult(r, { x: 58, hair: '#cfcac0', hairStyle: 'bun' }));
    if (type === 'dog') {
      parts.push(C.adult(r, { x: 0 }));
      extra = dog(54, r, back) + `<path d="M26,-60 Q44,-40 52,${back ? -36 : -44}" stroke="#3a3632" stroke-width="1.4" fill="none"/>`;
    }
    parts.forEach((p) => { if (p.hat === 'cowboy') p.hat = 'sun'; }); // no cowboys on the Grand-Rue
    const xs = parts.map((p) => p.x);
    return { svg: extra + parts.map((p) => figure(p, back)).join(''), minX: Math.min(...xs) - 36, maxX: Math.max(...xs) + (type === 'dog' ? 76 : 36), top: -170, bottom: 6 };
  }

  /** A juggler walking with Morges.info's board on a pole (the calendar of events), three balls in the air. */
  function boardCarrier(text, r, facing) {
    const C = TH.crowdKit;
    const back = facing === 'back';
    const o = C.adult(r, { x: 0, top: '#b3121a', stripe: '#f4efe4', hat: 'cap', hatColor: '#1c1b19', dress: false, bag: null, hairStyle: 'short' });
    let s = `<rect x="30" y="-330" width="5" height="250" rx="2" fill="#7a5638" ${O} stroke-width="1.4"/>`;
    s += `<g class="pw-board"><rect x="-58" y="-420" width="186" height="104" rx="8" fill="#fbf6ea" stroke="#b3121a" stroke-width="6"/>`;
    s += `<text x="35" y="-382" text-anchor="middle" class="pw-mark">Morges<tspan class="pw-info">.info</tspan></text>`;
    s += `<text x="35" y="-348" text-anchor="middle" class="pw-text">${esc(text)}</text></g>`;
    s += figure(o, back);
    // the hand up on the pole, the other hand juggling
    s += `<path d="M22,-112 L32,-150" stroke="#b3121a" stroke-width="10" stroke-linecap="round"/><circle cx="32" cy="-152" r="5.5" fill="${o.skin}" ${O}/>`;
    s += `<g class="pw-balls"><circle class="pw-b1" cx="-34" cy="-170" r="6" fill="#e9c46a" ${O}/><circle class="pw-b2" cx="-22" cy="-190" r="6" fill="#2a9d8f" ${O}/><circle class="pw-b3" cx="-44" cy="-186" r="6" fill="#e76f51" ${O}/></g>`;
    return { svg: s, minX: -70, maxX: 140, top: -430, bottom: 6 };
  }

  /** A child walking with a big balloon in the colours of Morges. */
  function balloonKid(r, facing) {
    const C = TH.crowdKit;
    const o = C.kid(r, { x: 0, hat: null });
    let s = `<path d="M14,-62 C26,-110 6,-150 22,-200" stroke="#6b6560" stroke-width="1.6" fill="none"/>`;
    s += `<g class="pw-balloon"><g transform="translate(22,-262)"><path d="M0,62 l-6,9 h12 Z" fill="#b3121a"/><ellipse cx="0" cy="0" rx="54" ry="62" fill="#d52b1e" ${O}/>`;
    s += `<path d="M-50,-12 q12,-9 25,0 t25,0 t25,0 t25,0 v18 q-12,-9 -25,0 t-25,0 t-25,0 t-25,0 Z" fill="#fff"/>`;
    s += `<path d="M-48,22 q12,-9 24,0 t24,0 t24,0 t24,0 v14 q-12,-9 -24,0 t-24,0 t-24,0 t-24,0 Z" fill="#fff" opacity=".9"/>`;
    s += `<ellipse cx="-24" cy="-30" rx="8" ry="15" fill="#fff" opacity=".35" transform="rotate(20 -24 -30)"/></g></g>`;
    s += figure(o, facing === 'back');
    s += `<path d="M10,-70 L14,-62" stroke="${o.top}" stroke-width="7" stroke-linecap="round"/>`;
    return { svg: s, minX: -50, maxX: 90, top: -335, bottom: 6 };
  }

  TH.walkerKit = { group, boardCarrier, balloonKid };
})();
