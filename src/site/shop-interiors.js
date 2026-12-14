/**
 * The interiors of the Grand-Rue's shops (/grand-rue/): each shop keeps the same room (awning, walls, floor,
 * ceiling, counter, shopkeeper, its name on the counter), furnished after its activity.
 *
 * The style is chosen automatically from the business's own record: words in its name, description and
 * services first (a jeweller, a café, a grocery…), its category otherwise. Each style is a reusable
 * configuration: wall finish, floor, lamps, the furniture on the back wall, what stands on the counter and
 * on the floor, and how the photos hang. A shop only adds its colour, its photos and its service titles
 * (on a café's chalkboard). Everything is drawn: no picture of a real shop, no invented product or price.
 */
import { localized } from '../i18n/index.js';
import { escapeHtml as e } from '../ui/dom.js';

/** Words that say what a shop is, in the order they are tried (a "coffee shop … boutique" is a café). */
const RULES = [
  ['jewellery', /bijout|bijoux|horlog|joaill|jewel/i],
  ['cafe', /\bcafé|coffee|restaurant|tea[- ]room|salon de thé|\bbar\b|brasserie|pizz|trattoria|lunch/i],
  ['bakery', /boulang|pâtiss|patiss|bakery|confiser/i],
  ['florist', /fleuris|fleurs|florist/i],
  ['grocery', /épicerie|epicerie|grocer|alimentation|terroir/i],
  ['fashion', /vêtement|prêt-à-porter|habill|fashion|mode femme|mode homme/i],
  ['toys', /jouet|toys?\b/i],
];
const BY_CATEGORY = { food: 'cafe', grocery: 'grocery', shops: 'gifts', services: 'gifts', health: 'wellness', animals: 'pets' };

/** The styles drawn so far; the others keep the current room until they are ready. */
export const STYLES_READY = new Set(['cafe', 'jewellery', 'grocery']);
/** The first shops furnished this way, to be looked at before all shops follow. */
export const PILOT_SHOPS = new Set(['lykke', 'bijouterie-golaz', 'lauthentique']);

export function interiorStyle(b) {
  const words = [b.name, localized(b.description), ...(b.services || []).map((sv) => localized(sv.title))].join(' ');
  for (const [style, re] of RULES) if (re.test(words)) return style;
  return BY_CATEGORY[b.category] || 'gifts';
}

/** The style a shop is furnished in, or null for the current room. */
export function furnishedStyle(b) {
  if (!PILOT_SHOPS.has(b.id)) return null;
  const style = interiorStyle(b);
  return STYLES_READY.has(style) ? style : null;
}

/* ---------- small drawings ---------- */
const INK = '#3b2a1e';
const hash = (s) => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
const rng = (seed) => { let a = seed || 1; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const pick = (r, list) => list[Math.floor(r() * list.length)];

// goods standing on a shelf at (x, y = the board), drawn small and simple
const GOODS = {
  jar: (x, y, c) => `<rect x="${x}" y="${y - 22}" width="14" height="22" rx="3" fill="${c}" stroke="${INK}" stroke-width="1.4"/><rect x="${x - 1}" y="${y - 26}" width="16" height="5" rx="1.5" fill="#c9a24a" stroke="${INK}" stroke-width="1.2"/><rect x="${x + 3}" y="${y - 15}" width="8" height="7" fill="#f6efdf" opacity=".85"/>`,
  bottle: (x, y, c) => `<path d="M${x + 3},${y} v-22 q0,-6 4,-8 v-8 h4 v8 q4,2 4,8 v22 Z" fill="${c}" stroke="${INK}" stroke-width="1.4"/><rect x="${x + 4}" y="${y - 16}" width="10" height="8" fill="#f6efdf" opacity=".85"/>`,
  cup: (x, y, c) => `<path d="M${x},${y - 12} h14 v6 q0,6 -7,6 q-7,0 -7,-6 Z" fill="${c}" stroke="${INK}" stroke-width="1.3"/><path d="M${x + 14},${y - 9} q5,0 4,4 q-1,3 -4,2" fill="none" stroke="${INK}" stroke-width="1.3"/><path d="M${x - 3},${y} h20" stroke="${INK}" stroke-width="1.6"/>`,
  bag: (x, y) => `<path d="M${x},${y} v-24 l3,-4 h12 l3,4 v24 Z" fill="#b98a5a" stroke="${INK}" stroke-width="1.3"/><rect x="${x + 4}" y="${y - 17}" width="10" height="8" fill="#f2e6cf"/>`,
  cheese: (x, y) => `<path d="M${x},${y} v-10 q0,-4 14,-4 q14,0 14,4 v10 Z" fill="#f0c75a" stroke="${INK}" stroke-width="1.3"/><ellipse cx="${x + 14}" cy="${y - 10}" rx="14" ry="3.5" fill="#f6d77c" stroke="${INK}" stroke-width="1.1"/>`,
  loaf: (x, y) => `<path d="M${x},${y} q0,-14 15,-14 q15,0 15,14 Z" fill="#c98a4a" stroke="${INK}" stroke-width="1.3"/><path d="M${x + 8},${y - 9} l4,-3 M${x + 14},${y - 10} l4,-3 M${x + 20},${y - 9} l4,-3" stroke="#f4dcb0" stroke-width="1.6"/>`,
  basket: (x, y, c) => `<path d="M${x},${y - 12} h26 l-3,12 h-20 Z" fill="#b98a5a" stroke="${INK}" stroke-width="1.3"/><circle cx="${x + 7}" cy="${y - 14}" r="4.5" fill="${c}" stroke="${INK}" stroke-width="1"/><circle cx="${x + 14}" cy="${y - 16}" r="4.5" fill="${c}" stroke="${INK}" stroke-width="1"/><circle cx="${x + 20}" cy="${y - 14}" r="4.5" fill="${c}" stroke="${INK}" stroke-width="1"/>`,
  plant: (x, y) => `<path d="M${x + 2},${y} l-2,-12 h18 l-2,12 Z" fill="#b8643f" stroke="${INK}" stroke-width="1.2"/><path d="M${x + 9},${y - 12} q-10,-6 -8,-18 q8,4 8,18 Z M${x + 9},${y - 12} q10,-6 8,-18 q-8,4 -8,18 Z" fill="#6f9a5a" stroke="#3f5b33" stroke-width="1.1"/>`,
  books: (x, y, c) => `<rect x="${x}" y="${y - 20}" width="6" height="20" fill="${c}" stroke="${INK}" stroke-width="1.1"/><rect x="${x + 6}" y="${y - 24}" width="6" height="24" fill="#efe3c8" stroke="${INK}" stroke-width="1.1"/><rect x="${x + 12}" y="${y - 18}" width="6" height="18" fill="#6f8f9a" stroke="${INK}" stroke-width="1.1"/>`,
  ringbox: (x, y, c) => `<rect x="${x}" y="${y - 9}" width="14" height="9" rx="2" fill="${c}" stroke="#2a1f18" stroke-width="1.1"/><path d="M${x},${y - 9} l2,-7 h10 l2,7" fill="${c}" stroke="#2a1f18" stroke-width="1.1"/><circle cx="${x + 7}" cy="${y - 11}" r="3" fill="none" stroke="#e8c66a" stroke-width="1.6"/><circle cx="${x + 7}" cy="${y - 14}" r="1.4" fill="#eaf6ff"/>`,
  bust: (x, y) => `<path d="M${x},${y} h18 l-2,-6 q-1,-8 -5,-10 v-8 q4,-1 4,-5 q0,-5 -6,-5 q-6,0 -6,5 q0,4 4,5 v8 q-4,2 -5,10 Z" fill="#2c2a3a" stroke="#14121c" stroke-width="1"/><path d="M${x + 4},${y - 14} q5,7 10,0" fill="none" stroke="#e8c66a" stroke-width="1.6"/><circle cx="${x + 9}" cy="${y - 10}" r="2" fill="#e8c66a"/>`,
  watch: (x, y) => `<rect x="${x + 4}" y="${y - 20}" width="6" height="20" rx="2" fill="#6b4a33"/><circle cx="${x + 7}" cy="${y - 10}" r="6" fill="#f6efe0" stroke="#c9a24a" stroke-width="2"/><path d="M${x + 7},${y - 10} v-3.5 M${x + 7},${y - 10} h3" stroke="#2a1f18" stroke-width="1"/>`,
};
const draw = (kind, x, y, c) => GOODS[kind](x, y, c);

/** A wall of shelves (3 boards) filled with goods of the style, varied by the shop. */
function shelfUnit(r, kinds, colours, { wood = '#7a5638', back = '#5a3e2a', glass = false } = {}) {
  let s = `<rect x="2" y="2" width="196" height="296" rx="3" fill="${back}" stroke="${INK}" stroke-width="3"/>`;
  if (glass) s += '<rect x="10" y="10" width="180" height="280" fill="#fff3d0" opacity=".14"/>';
  [92, 186, 280].forEach((y) => {
    let x = 14;
    while (x < 172) {
      const kind = pick(r, kinds);
      s += draw(kind, x, y, pick(r, colours));
      x += kind === 'cheese' || kind === 'loaf' || kind === 'basket' ? 34 : 22;
    }
    s += `<rect x="4" y="${y}" width="192" height="7" fill="${wood}" stroke="${INK}" stroke-width="1.6"/>`;
    if (glass) s += `<rect x="10" y="${y - 70}" width="180" height="8" fill="#fff1b8" opacity=".35"/>`;
  });
  if (glass) s += '<path d="M10,10 l40,280 M60,10 l30,280" stroke="#fff" stroke-width="5" opacity=".12"/><rect x="2" y="2" width="196" height="296" rx="3" fill="none" stroke="#c9a24a" stroke-width="4"/>';
  return `<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${s}</svg>`;
}

/* things standing on the counter, in a 100-unit box resting on it */
const ESPRESSO = '<svg viewBox="0 0 110 90" aria-hidden="true"><rect x="10" y="16" width="90" height="52" rx="6" fill="#c8c3bb" stroke="#3b2a1e" stroke-width="3"/><rect x="10" y="10" width="90" height="10" rx="3" fill="#8f8a83" stroke="#3b2a1e" stroke-width="3"/><path d="M28,68 v8 h14 v-8 M68,68 v8 h14 v-8" stroke="#3b2a1e" stroke-width="3" fill="#5a5550"/><path d="M30,82 h10 v6 h-10 Z M70,82 h10 v6 h-10 Z" fill="#f4efe4" stroke="#3b2a1e" stroke-width="2"/><circle cx="55" cy="40" r="10" fill="#f4efe4" stroke="#3b2a1e" stroke-width="2.4"/><path d="M55,40 l5,-4" stroke="#b3121a" stroke-width="2"/><path d="M4,88 h102" stroke="#3b2a1e" stroke-width="3"/><path d="M44,6 q2,-4 0,-6 M60,6 q2,-4 0,-6" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/></svg>';
const CAKE_DOME = '<svg viewBox="0 0 90 80" aria-hidden="true"><path d="M10,74 h70" stroke="#3b2a1e" stroke-width="3"/><path d="M42,74 v-6 h6 v6" fill="#d9c7a5" stroke="#3b2a1e" stroke-width="2"/><ellipse cx="45" cy="66" rx="34" ry="4" fill="#efe6d2" stroke="#3b2a1e" stroke-width="2"/><path d="M22,64 q0,-12 10,-12 q4,-6 12,-6 q8,0 12,6 q10,0 10,12 Z" fill="#c98a4a" stroke="#3b2a1e" stroke-width="2"/><path d="M28,58 q4,-3 8,0 M44,54 q4,-3 8,0 M56,58 q4,-3 6,0" stroke="#f4e2c0" stroke-width="2" fill="none"/><path d="M12,66 q0,-54 33,-54 q33,0 33,54" fill="#dff2ff" fill-opacity=".25" stroke="#3b2a1e" stroke-width="2.4"/><circle cx="45" cy="9" r="4" fill="#d9c7a5" stroke="#3b2a1e" stroke-width="2"/><path d="M24,46 q2,-20 14,-26" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/></svg>';
const SCALE = '<svg viewBox="0 0 90 80" aria-hidden="true"><path d="M8,78 h74" stroke="#3b2a1e" stroke-width="3"/><path d="M22,76 l6,-26 h34 l6,26 Z" fill="#b3121a" stroke="#3b2a1e" stroke-width="2.4"/><circle cx="45" cy="56" r="9" fill="#f4efe4" stroke="#3b2a1e" stroke-width="2"/><path d="M45,56 l4,-5" stroke="#3b2a1e" stroke-width="1.6"/><path d="M45,50 v-26" stroke="#3b2a1e" stroke-width="3"/><path d="M14,24 h62 q-4,10 -31,10 q-27,0 -31,-10 Z" fill="#c9a24a" stroke="#3b2a1e" stroke-width="2.2"/><circle cx="34" cy="18" r="6" fill="#d8572a" stroke="#3b2a1e" stroke-width="1.6"/><circle cx="48" cy="17" r="6" fill="#e8a33a" stroke="#3b2a1e" stroke-width="1.6"/><circle cx="58" cy="20" r="5" fill="#6f9a5a" stroke="#3b2a1e" stroke-width="1.6"/></svg>';
const BREAD_BASKET = '<svg viewBox="0 0 110 70" aria-hidden="true"><path d="M8,68 h94" stroke="#3b2a1e" stroke-width="3"/><path d="M22,36 q-6,-22 12,-24 q16,-2 18,20 Z" fill="#c98a4a" stroke="#3b2a1e" stroke-width="2"/><path d="M48,34 q2,-24 22,-22 q18,4 10,26 Z" fill="#b8763a" stroke="#3b2a1e" stroke-width="2"/><path d="M30,22 l6,-4 M64,22 l6,-2" stroke="#f4dcb0" stroke-width="2.2"/><path d="M10,34 h90 l-8,32 h-74 Z" fill="#b98a5a" stroke="#3b2a1e" stroke-width="2.4"/><path d="M16,44 h78 M19,54 h72 M30,34 v32 M46,34 v32 M62,34 v32 M78,34 v32" stroke="#7a5638" stroke-width="1.6" opacity=".8"/></svg>';
const MIRROR = '<svg viewBox="0 0 70 90" aria-hidden="true"><path d="M8,88 h54" stroke="#3b2a1e" stroke-width="3"/><path d="M28,86 l7,-20 l7,20 Z" fill="#c9a24a" stroke="#3b2a1e" stroke-width="2"/><ellipse cx="35" cy="38" rx="22" ry="28" fill="#c9a24a" stroke="#3b2a1e" stroke-width="2.4"/><ellipse cx="35" cy="38" rx="16" ry="22" fill="#dfeef4" stroke="#8a6a2a" stroke-width="1.6"/><path d="M26,26 q4,-8 10,-10" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/></svg>';
const VELVET_TRAY = '<svg viewBox="0 0 110 40" aria-hidden="true"><path d="M6,38 h98" stroke="#3b2a1e" stroke-width="3"/><path d="M12,36 l6,-14 h74 l6,14 Z" fill="#1f3a4a" stroke="#14121c" stroke-width="2"/><circle cx="30" cy="27" r="5" fill="none" stroke="#e8c66a" stroke-width="2.2"/><circle cx="48" cy="27" r="5" fill="none" stroke="#e8c66a" stroke-width="2.2"/><circle cx="48" cy="22" r="2" fill="#eaf6ff"/><circle cx="66" cy="27" r="5" fill="none" stroke="#d9d4cf" stroke-width="2.2"/><circle cx="84" cy="27" r="5" fill="none" stroke="#e8c66a" stroke-width="2.2"/><circle cx="84" cy="22" r="2" fill="#c8102e"/></svg>';

/* furniture standing on the floor (a 100 × 100 box, feet on the floor) */
const BISTRO = (c) => `<svg viewBox="0 0 160 110" aria-hidden="true"><ellipse cx="80" cy="106" rx="70" ry="5" fill="#000" opacity=".22"/><path d="M80,44 v58 M64,104 h32" stroke="#2a2420" stroke-width="5" stroke-linecap="round"/><ellipse cx="80" cy="42" rx="44" ry="7" fill="#e9dcc0" stroke="#3b2a1e" stroke-width="3"/><path d="M70,36 h12 v-6 q0,-4 -6,-4 q-6,0 -6,4 Z" fill="#f4efe4" stroke="#3b2a1e" stroke-width="2"/><path d="M90,38 v-14 M86,24 h8" stroke="#3b2a1e" stroke-width="2"/><circle cx="90" cy="20" r="5" style="fill:${c}" stroke="#3b2a1e" stroke-width="1.6"/>
  <g stroke="#2a2420" stroke-width="4" fill="none" stroke-linecap="round"><path d="M14,104 l6,-40 M34,104 l-4,-40 M12,64 h26 M14,64 q-6,-30 4,-34 h16"/><path d="M146,104 l-6,-40 M126,104 l4,-40 M148,64 h-26 M146,64 q6,-30 -4,-34 h-16"/></g><path d="M10,64 h30 v-6 h-30 Z M120,64 h30 v-6 h-30 Z" fill="#8a5a3a" stroke="#3b2a1e" stroke-width="2"/></svg>`;
const ARMCHAIR = '<svg viewBox="0 0 110 100" aria-hidden="true"><ellipse cx="55" cy="96" rx="48" ry="4" fill="#000" opacity=".22"/><path d="M20,94 v-8 M90,94 v-8" stroke="#8a6a2a" stroke-width="5" stroke-linecap="round"/><path d="M18,60 q-2,-44 37,-46 q39,2 37,46 Z" fill="#1f4a5a" stroke="#14121c" stroke-width="2.4"/><path d="M8,58 q0,-10 12,-10 q8,0 8,10 v28 h-20 Z M102,58 q0,-10 -12,-10 q-8,0 -8,10 v28 h20 Z" fill="#245566" stroke="#14121c" stroke-width="2.4"/><rect x="24" y="62" width="62" height="24" rx="8" fill="#2a6276" stroke="#14121c" stroke-width="2.4"/><path d="M36,30 q19,-10 38,0" stroke="#fff" stroke-width="3" fill="none" opacity=".18"/></svg>';
const PEDESTAL = '<svg viewBox="0 0 70 150" aria-hidden="true"><ellipse cx="35" cy="146" rx="30" ry="4" fill="#000" opacity=".25"/><path d="M14,144 h42 v-6 h-42 Z" fill="#c9a24a" stroke="#3b2a1e" stroke-width="2"/><rect x="18" y="62" width="34" height="76" fill="#efe6d2" stroke="#3b2a1e" stroke-width="2.4"/><path d="M18,74 h34" stroke="#c9a24a" stroke-width="2"/><rect x="12" y="56" width="46" height="8" fill="#c9a24a" stroke="#3b2a1e" stroke-width="2"/><path d="M14,56 v-40 q0,-12 21,-12 q21,0 21,12 v40 Z" fill="#fff5d8" fill-opacity=".28" stroke="#3b2a1e" stroke-width="2"/><path d="M22,56 h26 l-2,-6 q-2,-8 -6,-10 v-8 q4,-2 4,-6 q0,-5 -5,-5 q-5,0 -5,5 q0,4 4,6 v8 q-4,2 -6,10 Z" fill="#2c2a3a"/><path d="M28,40 q7,8 14,0" fill="none" stroke="#e8c66a" stroke-width="2"/><circle cx="35" cy="45" r="2.6" fill="#e8c66a"/><path d="M20,20 q4,-8 10,-10" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/><circle cx="35" cy="30" r="22" fill="#ffe9a8" opacity=".18"/></svg>';
const CRATES = '<svg viewBox="0 0 130 100" aria-hidden="true"><ellipse cx="65" cy="96" rx="60" ry="4" fill="#000" opacity=".22"/><rect x="6" y="58" width="56" height="36" fill="#b98a5a" stroke="#3b2a1e" stroke-width="2.4"/><rect x="66" y="58" width="56" height="36" fill="#a9794e" stroke="#3b2a1e" stroke-width="2.4"/><path d="M6,70 h56 M6,82 h56 M66,70 h56 M66,82 h56" stroke="#7a5638" stroke-width="1.6"/><rect x="34" y="24" width="56" height="34" fill="#c59b6a" stroke="#3b2a1e" stroke-width="2.4"/><path d="M34,36 h56 M34,46 h56" stroke="#7a5638" stroke-width="1.6"/><g stroke="#3b2a1e" stroke-width="1.4"><circle cx="16" cy="56" r="7" fill="#c8102e"/><circle cx="29" cy="54" r="7" fill="#d8572a"/><circle cx="42" cy="56" r="7" fill="#c8102e"/><circle cx="54" cy="55" r="6" fill="#e8a33a"/><circle cx="44" cy="22" r="7" fill="#6f9a5a"/><circle cx="58" cy="20" r="7" fill="#8bb36a"/><circle cx="72" cy="22" r="7" fill="#6f9a5a"/><circle cx="84" cy="21" r="6" fill="#8bb36a"/><path d="M74,56 q6,-12 14,-2 q6,-10 14,0 q6,-8 12,2 Z" fill="#e8c66a"/></g></svg>';
const BARREL = '<svg viewBox="0 0 70 100" aria-hidden="true"><ellipse cx="35" cy="96" rx="32" ry="4" fill="#000" opacity=".22"/><path d="M8,40 q-4,28 2,54 h50 q6,-26 2,-54 Z" fill="#8a5a3a" stroke="#3b2a1e" stroke-width="2.4"/><path d="M7,52 h56 M7,82 h56" stroke="#3b2a1e" stroke-width="3"/><path d="M22,40 q-2,28 0,54 M48,40 q2,28 0,54" stroke="#6b4228" stroke-width="1.6"/><ellipse cx="35" cy="40" rx="27" ry="5" fill="#a9794e" stroke="#3b2a1e" stroke-width="2"/><g stroke="#3b2a1e" stroke-width="1.4"><path d="M18,38 v-18 q0,-5 3,-6 v-8 h3 v8 q3,1 3,6 v18 Z" fill="#5a2a3a"/><path d="M30,38 v-20 q0,-5 3,-6 v-8 h3 v8 q3,1 3,6 v20 Z" fill="#2f5a37"/><path d="M42,38 v-18 q0,-5 3,-6 v-8 h3 v8 q3,1 3,6 v18 Z" fill="#c9a24a"/></g></svg>';
const EASEL = '<svg class="ri-easel-legs" viewBox="0 0 100 160" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="50" cy="157" rx="40" ry="3" fill="#000" opacity=".22"/><path d="M50,4 L16,156 M50,4 L84,156 M50,4 L56,150" stroke="#6b4a33" stroke-width="6" stroke-linecap="round"/><path d="M12,96 h76" stroke="#6b4a33" stroke-width="7" stroke-linecap="round"/></svg>';

/* pendant lamps under the ceiling */
const LAMP = {
  enamel: '<svg viewBox="0 0 60 40" aria-hidden="true"><path d="M26,2 h8 v6 h-8 Z" fill="#2a2420"/><path d="M4,34 q2,-24 26,-26 q24,2 26,26 Z" fill="#2f5d4a" stroke="#1c2a22" stroke-width="2"/><ellipse cx="30" cy="34" rx="26" ry="4" fill="#fff3c8"/></svg>',
  brass: '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M27,0 h6 v10 h-6 Z" fill="#8a6a2a"/><circle cx="30" cy="34" r="22" fill="#fff1c4" stroke="#c9a24a" stroke-width="4"/><circle cx="30" cy="34" r="12" fill="#fff9e6"/><path d="M14,22 q6,-8 14,-10" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/></svg>',
  lantern: '<svg viewBox="0 0 40 56" aria-hidden="true"><path d="M12,8 h16 l4,8 h-24 Z" fill="#3a3632"/><rect x="9" y="16" width="22" height="30" rx="4" fill="#ffe2a3" stroke="#3a3632" stroke-width="3"/><path d="M20,16 v30 M9,31 h22" stroke="#3a3632" stroke-width="2"/><path d="M10,46 h20 l-3,6 h-14 Z" fill="#3a3632"/></svg>',
};

/**
 * The styles. Positions on the floor: x from the room's middle and z into the room, both as a share of
 * the room's width and depth; w and h as a share of the width.
 */
const STYLES = {
  cafe: {
    lamps: [['enamel', -0.24, 0.35], ['enamel', 0.24, 0.35]],
    backLeft: 'menu',
    backRight: { kinds: ['cup', 'cup', 'jar', 'bag', 'bottle', 'plant'], colours: ['#f4efe4', '#2f5d4a', '#c98a4a', '#b3121a', '#efe3c8'] },
    counterTop: [['cake', 0.05, 0.15], ['espresso', 0.27, 0.17]],
    props: [['bistro', -0.34, 0.2, 0.26, 0.18], ['bistro', 0.36, 0.16, 0.24, 0.17]],
    frame: 'thin',
  },
  jewellery: {
    lamps: [['brass', -0.22, 0.3], ['brass', 0, 0.42], ['brass', 0.22, 0.3]],
    backLeft: { kinds: ['bust', 'ringbox', 'watch', 'ringbox'], colours: ['#1f3a4a', '#6b2d45', '#2c2a3a'], glass: true, wood: '#c9a24a', back: '#1c2c36' },
    backRight: { kinds: ['ringbox', 'watch', 'bust', 'ringbox'], colours: ['#1f3a4a', '#6b2d45', '#2c2a3a'], glass: true, wood: '#c9a24a', back: '#1c2c36' },
    counterTop: [['tray', 0.06, 0.2], ['mirror', 0.34, 0.08]],
    props: [['pedestal', -0.38, 0.2, 0.1, 0.22], ['armchair', 0.37, 0.18, 0.16, 0.145]],
    rug: true,
    frame: 'gold',
  },
  grocery: {
    lamps: [['lantern', -0.2, 0.32], ['lantern', 0.2, 0.32]],
    backLeft: { kinds: ['jar', 'jar', 'bottle', 'cheese', 'bag'], colours: ['#c8102e', '#e8a33a', '#6f9a5a', '#8a5a8f', '#f0c75a', '#5a2a3a'] },
    backRight: { kinds: ['loaf', 'bottle', 'jar', 'basket', 'cheese'], colours: ['#c8102e', '#e8a33a', '#6f9a5a', '#5a2a3a', '#d8572a'] },
    counterTop: [['bread', 0.04, 0.2], ['scale', 0.3, 0.14]],
    props: [['crates', -0.36, 0.18, 0.22, 0.17], ['barrel', 0.36, 0.18, 0.1, 0.14]],
    frame: 'kraft',
  },
};
const COUNTER_THINGS = { espresso: ESPRESSO, cake: CAKE_DOME, scale: SCALE, bread: BREAD_BASKET, mirror: MIRROR, tray: VELVET_TRAY };
const FLOOR_THINGS = { pedestal: PEDESTAL, armchair: ARMCHAIR, crates: CRATES, barrel: BARREL };

/** A café's chalkboard: its own service titles (from its record), never an invented menu. */
function menuBoard(b) {
  const lines = (b.services || []).slice(0, 4).map((sv) => `<li>${e(localized(sv.title))}</li>`).join('');
  return `<div class="ri-menu" aria-hidden="true"><p class="ri-menu-name">${e(b.name)}</p>${lines ? `<ul>${lines}</ul>` : ''}</div>`;
}

/**
 * Which wall each photo hangs on: the finest look inside the shop large on the back wall, the others on
 * the side walls, one on an easel when there are five or more. Indices stay those of the photo viewer.
 */
export function hangPhotos(photos) {
  const outside = /façade|facade|logo|devanture|enseigne|vaches?\b/i;
  const inside = /intérieur|salle|comptoir|rayon|salon|magasin|atelier|boutique|table/i;
  const alt = (p) => String(localized(p.alt) || '');
  const order = photos.map((p, i) => i);
  const main = order.find((i) => inside.test(alt(photos[i])) && !outside.test(alt(photos[i]))) ??
    order.find((i) => !outside.test(alt(photos[i]))) ?? 0;
  const rest = order.filter((i) => i !== main);
  const plan = { main: photos.length ? [main] : [], L: [], R: [], easel: [] };
  const slots = rest.length >= 4 ? ['R', 'L', 'R', 'easel'] : rest.length === 3 ? ['R', 'L', 'R'] : rest.length === 2 ? ['R', 'L'] : ['R'];
  rest.slice(0, slots.length).forEach((i, k) => plan[slots[k]].push(i));
  return plan;
}

/**
 * The furnished room of a shop. `photo(i)` draws the clickable photo i (as in every room); keeper and
 * the shop's name sign come from the room in src/site/market.js.
 */
export function furnishedRoom(b, style, { photos, photo, keeper, label, windowSvg, lantern }) {
  const s = STYLES[style];
  const r = rng(hash(b.id));
  const plan = hangPhotos(photos);
  const shelf = (o) => (o === 'menu' ? menuBoard(b) : `<div class="ri-shelf">${shelfUnit(r, o.kinds, o.colours, o)}</div>`);
  const counterTop = s.counterTop.map(([k, x, w]) => `<span class="ri-on-counter" style="--x:${x};--cw:${w}">${COUNTER_THINGS[k]}</span>`).join('');
  const lamps = s.lamps.map(([k, x, z]) => `<div class="ri-lamp ri-lamp--${k}" style="--x:${x};--z:${z}" aria-hidden="true"><span class="rl-cord"></span>${LAMP[k]}<span class="rl-glow"></span></div>`).join('');
  const props = s.props
    .map(([k, x, z, w, h]) => `<div class="ri-prop" style="--x:${x};--z:${z};--pw:${w};--ph:${h}" aria-hidden="true">${k === 'bistro' ? BISTRO(`var(--c0)`) : FLOOR_THINGS[k]}</div>`)
    .join('');
  const easel = plan.easel.length
    ? `<div class="ri-prop ri-easel" style="--x:0.2;--z:0.06;--pw:0.12;--ph:0.21">${EASEL}<div class="ri-easel-photo">${photo(plan.easel[0])}</div></div>`
    : '';
  return `<div class="room is-shop is-furnished" data-style="${style}" data-depth="0.6" aria-label="${e(label)}" role="group">
      <div class="room-box">
        <div class="room-wall room-back">
          <div class="ri-back-l">${shelf(s.backLeft)}</div><div class="ri-back-r">${shelf(s.backRight)}</div>
          <div class="ri-main">${plan.main.map(photo).join('')}<span class="ri-picture-light" aria-hidden="true"></span></div>
          ${keeper}
          <div class="room-counter ri-counter"><span class="room-sign">${e(b.name)}</span>${counterTop}</div>
        </div>
        <div class="room-wall room-left">${windowSvg}<div class="room-hang">${plan.L.map(photo).join('')}</div></div>
        <div class="room-wall room-right"><div class="room-hang">${plan.R.map(photo).join('')}</div></div>
        <div class="room-floor"></div>${s.rug ? '<div class="ri-rug" aria-hidden="true"></div>' : ''}<div class="room-ceiling"></div>
        ${lamps || lantern}${props}${easel}
      </div>
      <div class="ri-light" aria-hidden="true"></div>
    </div>`;
}
