/**
 * The interiors of the Grand-Rue's shops (/grand-rue/): each shop keeps the same room (awning, walls, floor,
 * ceiling, counter, shopkeeper, its name on the counter), furnished after its activity.
 *
 * The style is chosen automatically from the business's own record: words in its name and description
 * (a jeweller, a cold-brew bar, a gelateria, a massage practice…), allowed only when they fit the
 * business's category, and its category otherwise. Each style is a reusable configuration: wall finish,
 * floor, counter, lamps, the furniture on the back wall, what stands on the counter and on the floor, and
 * how the photos hang. A shop adds its own colour (towels, cushions, the lower walls of a calm practice),
 * its photos, a few objects named by its own record (a massage table where it offers massages, singing
 * bowls for sound baths, cards for tarot) and its service titles (on a chalkboard). Everything is drawn: no
 * picture of a real shop, no invented product or price.
 */
import { localized } from '../i18n/index.js';
import { escapeHtml as e } from '../ui/dom.js';

/** Words that say what a shop is, in the order they are tried, each allowed only in some categories. */
const RULES = [
  ['jewellery', /bijout|horlog|joaill|jewel/i, ['shops']],
  ['bridal', /mariée|mariage|wedding|bridal/i, ['shops']],
  ['brocante', /brocante|seconde main|d’occasion|d'occasion|antiquit|vintage/i, ['shops']],
  ['toys', /jouet|\btoys?\b/i, ['shops']],
  ['fairtrade', /équitable|equitable|fair ?trade/i, ['shops', 'grocery']],
  ['grocery', /épicerie|epicerie|grocer|alimentation|terroir/i, ['grocery', 'shops', 'food']],
  ['coldbrew', /cold brew/i, ['food']],
  ['icecream', /gelat|glacier|\bglaces?\b|sorbet|ice cream/i, ['food']],
  ['moroccan', /marocain|tajine|couscous|oriental/i, ['food']],
  ['cafe', /\bcafé|coffee|tea[- ]room|salon de thé/i, ['food']],
  ['restaurant', /restaurant|hostellerie|brasserie|trattoria|bistrot/i, ['food']],
  ['fitness', /fitness|musculation|coaching sportif|pilates/i, ['health']],
  ['clinic', /clinique|médecin|médecine|dermatolog|cabinet médical/i, ['health']],
  ['cats', /\bchats?\b|\bcats?\b/i, ['animals']],
  ['dogs', /\bchiens?\b|\bdogs?\b|toilettage/i, ['animals']],
];
const BY_CATEGORY = { food: 'cafe', grocery: 'grocery', shops: 'gifts', services: 'gifts', health: 'holistic', animals: 'dogs' };

export function interiorStyle(b) {
  const words = `${b.name} ${localized(b.description) || ''}`;
  for (const [style, re, cats] of RULES) if (cats.includes(b.category) && re.test(words)) return style;
  return BY_CATEGORY[b.category] || 'gifts';
}

/** The style a shop is furnished in (every shop of the Grand-Rue). */
export function furnishedStyle(b) {
  return interiorStyle(b);
}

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
      x += WIDE[kind] || 22;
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
/* more goods for the shelves, in the same simple drawing */
const O = `stroke="${INK}" stroke-width="1.3"`;
Object.assign(GOODS, {
  towel: (x, y, c) => `<rect x="${x}" y="${y - 8}" width="28" height="8" rx="3" fill="${c}" ${O}/><rect x="${x + 2}" y="${y - 16}" width="26" height="8" rx="3" fill="#f4efe4" ${O}/><path d="M${x + 6},${y - 4} h16" stroke="#fff" stroke-width="1.4" opacity=".6"/>`,
  candle: (x, y, c) => `<rect x="${x + 3}" y="${y - 16}" width="11" height="16" rx="1.5" fill="${c}" ${O}/><path d="M${x + 8.5},${y - 16} v-3" stroke="${INK}" stroke-width="1.2"/><path d="M${x + 8.5},${y - 26} q4,5 0,7 q-4,-2 0,-7 Z" fill="#ffcf5a"/>`,
  crystal: (x, y, c) => `<path d="M${x},${y} l3,-12 l4,-4 l4,6 l3,-12 l4,-4 l4,6 l1,20 Z" fill="${c}" fill-opacity=".85" ${O}/><path d="M${x + 7},${y - 16} v14 M${x + 18},${y - 26} v22" stroke="#fff" stroke-width="1.2" opacity=".7"/>`,
  oil: (x, y, c) => `<rect x="${x + 3}" y="${y - 18}" width="11" height="18" rx="2" fill="${c}" ${O}/><rect x="${x + 5}" y="${y - 23}" width="7" height="5" fill="${INK}"/><path d="M${x + 6.5},${y - 23} q2,-6 4,0" fill="#efe3c8" ${O}/><rect x="${x + 4}" y="${y - 13}" width="9" height="6" fill="#f6efdf" opacity=".85"/>`,
  bowl: (x, y) => `<path d="M${x},${y - 12} h20 q0,12 -10,12 q-10,0 -10,-12 Z" fill="#c9a24a" ${O}/><ellipse cx="${x + 10}" cy="${y - 12}" rx="10" ry="2.5" fill="#e3c46e" ${O}/>`,
  mat: (x, y, c) => `<rect x="${x}" y="${y - 11}" width="26" height="11" rx="5.5" fill="${c}" ${O}/><ellipse cx="${x + 26}" cy="${y - 5.5}" rx="3.5" ry="5.5" fill="${c}" ${O}/><path d="M${x + 26},${y - 5.5} m-1.5,0 a1.5,1.5 0 1 0 3,0" stroke="${INK}" stroke-width="1" fill="none"/>`,
  teddy: (x, y, c) => `<g fill="${c}" ${O}><circle cx="${x + 4}" cy="${y - 24}" r="3.5"/><circle cx="${x + 16}" cy="${y - 24}" r="3.5"/><ellipse cx="${x + 10}" cy="${y - 8}" rx="9" ry="8"/><circle cx="${x + 10}" cy="${y - 20}" r="7"/></g><ellipse cx="${x + 10}" cy="${y - 17}" rx="3" ry="2.2" fill="#f2e2c4"/><circle cx="${x + 7.5}" cy="${y - 21}" r="1" fill="${INK}"/><circle cx="${x + 12.5}" cy="${y - 21}" r="1" fill="${INK}"/>`,
  blocks: (x, y, c) => `<rect x="${x}" y="${y - 10}" width="10" height="10" fill="${c}" ${O}/><rect x="${x + 10}" y="${y - 10}" width="10" height="10" fill="#e8c66a" ${O}/><rect x="${x + 5}" y="${y - 20}" width="10" height="10" fill="#6f9ab3" ${O}/>`,
  ball: (x, y, c) => `<circle cx="${x + 9}" cy="${y - 9}" r="9" fill="${c}" ${O}/><path d="M${x + 1},${y - 12} q8,6 16,0" stroke="#f4efe4" stroke-width="2.4" fill="none"/>`,
  car: (x, y, c) => `<path d="M${x},${y - 5} v-7 h6 l4,-6 h9 l4,6 h3 v7 Z" fill="${c}" ${O}/><circle cx="${x + 6}" cy="${y - 4}" r="4" fill="#c9a27a" ${O}/><circle cx="${x + 20}" cy="${y - 4}" r="4" fill="#c9a27a" ${O}/>`,
  collar: (x, y, c) => `<path d="M${x + 2},${y - 22} h14" stroke="#7a5638" stroke-width="2"/><ellipse cx="${x + 9}" cy="${y - 12}" rx="8" ry="10" fill="none" stroke="${c}" stroke-width="3.4"/><rect x="${x + 6}" y="${y - 4}" width="6" height="4" fill="#c9a24a"/>`,
  bone: (x, y) => `<path d="M${x + 4},${y - 8} h14 a3,3 0 1 1 3,-3 a3,3 0 1 1 0,6 a3,3 0 1 1 -3,3 h-14 a3,3 0 1 1 -3,-3 a3,3 0 1 1 0,-6 a3,3 0 1 1 3,3 Z" fill="#f2e6cf" ${O}/>`,
  tin: (x, y, c) => `<rect x="${x}" y="${y - 20}" width="16" height="20" rx="2" fill="${c}" ${O}/><rect x="${x - 1}" y="${y - 23}" width="18" height="4" rx="1.5" fill="#c9c3b8" ${O}/><path d="M${x + 3},${y - 14} h10 M${x + 3},${y - 10} h10" stroke="#f4efe4" stroke-width="1.4"/>`,
  vase: (x, y, c) => `<path d="M${x + 4},${y} q-5,-8 0,-16 q2,-3 1,-8 h8 q-1,5 1,8 q5,8 0,16 Z" fill="${c}" ${O}/><path d="M${x + 6},${y - 12} q3,-2 6,0" stroke="#f4efe4" stroke-width="1.2" fill="none"/>`,
  clock: (x, y) => `<path d="M${x},${y} v-16 q0,-10 10,-10 q10,0 10,10 v16 Z" fill="#7a5638" ${O}/><circle cx="${x + 10}" cy="${y - 14}" r="6" fill="#f6efe0" stroke="#c9a24a" stroke-width="1.6"/><path d="M${x + 10},${y - 14} v-4 M${x + 10},${y - 14} h3" stroke="${INK}" stroke-width="1"/>`,
  glass: (x, y, c) => `<path d="M${x + 2},${y - 14} h10 l-1.5,14 h-7 Z" fill="${c}" fill-opacity=".7" ${O}/><path d="M${x + 2},${y - 14} h10" stroke="#e8c66a" stroke-width="2"/>`,
  plate: (x, y, c) => `<path d="M${x + 6},${y} l4,-4 h6 l4,4" stroke="${INK}" stroke-width="1.4" fill="none"/><circle cx="${x + 13}" cy="${y - 14}" r="12" fill="#f4efe4" ${O}/><circle cx="${x + 13}" cy="${y - 14}" r="8" fill="none" stroke="${c}" stroke-width="2.2" stroke-dasharray="3 2"/><circle cx="${x + 13}" cy="${y - 14}" r="3" fill="${c}"/>`,
  hatbox: (x, y, c) => `<path d="M${x},${y} v-16 h28 v16 Z" fill="${c}" ${O}/><ellipse cx="${x + 14}" cy="${y - 16}" rx="14" ry="3.5" fill="${c}" ${O}/><path d="M${x + 14},${y} v-19" stroke="#f4efe4" stroke-width="2.4"/><path d="M${x + 14},${y - 19} q-6,-6 -6,0 M${x + 14},${y - 19} q6,-6 6,0" stroke="#f4efe4" stroke-width="2" fill="none"/>`,
  cone: (x, y, c) => `<path d="M${x + 3},${y - 14} h12 l-6,14 Z" fill="#d9a45a" ${O}/><path d="M${x + 5},${y - 10} l6,4 M${x + 12},${y - 11} l-5,6" stroke="#a8743a" stroke-width="1"/><circle cx="${x + 9}" cy="${y - 18}" r="6.5" fill="${c}" ${O}/>`,
});
const WIDE = { cheese: 34, loaf: 34, basket: 34, towel: 34, hatbox: 34, mat: 36, plate: 30, car: 30, bone: 28, crystal: 26, teddy: 24 };

/* the same drawings, also as small stands on a floating wall shelf when a side wall has no photo */
function wallShelf(r, kinds, colours) {
  let s = '';
  let x = 8;
  while (x < 120) {
    const kind = pick(r, kinds);
    s += draw(kind, x, 40, pick(r, colours));
    x += WIDE[kind] || 22;
  }
  return `<svg viewBox="0 0 150 60" aria-hidden="true">${s}<rect x="2" y="40" width="146" height="7" rx="1" fill="#7a5638" stroke="${INK}" stroke-width="1.6"/><path d="M20,47 l8,10 M130,47 l-8,10" stroke="${INK}" stroke-width="3"/></svg>`;
}

/* ---------- more furniture: a(ccent) is the shop's own colour ---------- */
const K = 'stroke="#3b2a1e" stroke-width="2.4"';
const k = 'stroke="#3b2a1e" stroke-width="1.8"';
const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`;
const shadow = (w, h) => `<ellipse cx="${w / 2}" cy="${h - 4}" rx="${w / 2 - 6}" ry="4" fill="#000" opacity=".22"/>`;

/* on the counter */
const ON_COUNTER = {
  espresso: () => ESPRESSO,
  cake: () => CAKE_DOME,
  scale: () => SCALE,
  bread: () => BREAD_BASKET,
  mirror: () => MIRROR,
  tray: () => VELVET_TRAY,
  taps: () => svg(110, 80, `<path d="M4,78 h102" stroke="#3b2a1e" stroke-width="3"/><rect x="10" y="22" width="90" height="12" rx="3" fill="#c8c3bb" ${K}/><g ${k}><path d="M26,34 v14 h6" fill="none"/><path d="M54,34 v14 h6" fill="none"/><path d="M82,34 v14 h6" fill="none"/><rect x="22" y="2" width="8" height="20" rx="3" fill="#1f1a17"/><rect x="50" y="2" width="8" height="20" rx="3" fill="#c98a4a"/><rect x="78" y="2" width="8" height="20" rx="3" fill="#1f1a17"/></g><path d="M56,58 h18 l-2,20 h-14 Z" fill="#3a2414" fill-opacity=".85" ${k}/><path d="M56,58 h18 v4 h-18 Z" fill="#efe3c8"/><path d="M84,62 h14 l-2,16 h-10 Z" fill="#dff2ff" fill-opacity=".4" ${k}/>`),
  tajine: () => svg(100, 70, `<path d="M4,68 h92" stroke="#3b2a1e" stroke-width="3"/><ellipse cx="50" cy="62" rx="40" ry="6" fill="#c8502a" ${K}/><path d="M20,60 q4,-26 26,-46 h8 q22,20 26,46 Z" fill="#d86a3a" ${K}/><circle cx="50" cy="12" r="5" fill="#e8a33a" ${k}/><path d="M28,48 q22,8 44,0" stroke="#f4efe4" stroke-width="2" fill="none" stroke-dasharray="4 3"/>`),
  teapot: () => svg(110, 70, `<path d="M4,68 h102" stroke="#3b2a1e" stroke-width="3"/><ellipse cx="55" cy="64" rx="50" ry="5" fill="#c9a24a" ${k}/><path d="M22,60 q-10,-20 6,-30 h20 q16,10 6,30 Z" fill="#d9d4cf" ${K}/><path d="M50,40 q12,-6 14,-16" stroke="#3b2a1e" stroke-width="3" fill="none"/><path d="M20,44 q-10,-2 -8,-12" stroke="#3b2a1e" stroke-width="3" fill="none"/><path d="M28,30 l10,-12 l10,12" fill="#d9d4cf" ${k}/><g ${k}><path d="M72,60 l-2,-18 h12 l-2,18 Z" fill="#c8502a" fill-opacity=".8"/><path d="M88,60 l-2,-18 h12 l-2,18 Z" fill="#1f6f78" fill-opacity=".8"/></g><path d="M70,42 h12 M86,42 h12" stroke="#e8c66a" stroke-width="2.4"/>`),
  cones: () => svg(100, 80, `<path d="M4,78 h92" stroke="#3b2a1e" stroke-width="3"/><rect x="14" y="46" width="72" height="30" rx="4" fill="#f4efe4" ${K}/><g ${k} fill="#d9a45a"><path d="M24,46 l7,-30 l7,30"/><path d="M42,46 l7,-34 l7,34"/><path d="M60,46 l7,-30 l7,30"/></g><path d="M28,30 l8,6 M46,26 l8,6 M64,30 l8,6" stroke="#a8743a" stroke-width="1.4"/><circle cx="31" cy="60" r="4" fill="#f2a7b5"/><circle cx="50" cy="60" r="4" fill="#9fcfc0"/><circle cx="69" cy="60" r="4" fill="#f6dfa0"/>`),
  wine: () => svg(100, 90, `<path d="M4,88 h92" stroke="#3b2a1e" stroke-width="3"/><path d="M14,86 v-44 q0,-10 8,-14 v-22 h8 v22 q8,4 8,14 v44 Z" fill="#5a1f2a" ${K}/><rect x="16" y="54" width="20" height="16" fill="#f6efdf"/><g ${k}><path d="M50,46 q0,18 12,18 q12,0 12,-18 Z" fill="#dff2ff" fill-opacity=".35"/><path d="M62,64 v20 M54,86 h16" fill="none"/><path d="M76,46 q0,18 12,18 q12,0 12,-18 Z" fill="#dff2ff" fill-opacity=".35"/><path d="M88,64 v20 M80,86 h16" fill="none"/></g><path d="M52,54 q10,6 20,0 v2 q-10,8 -20,0 Z" fill="#7a2232"/>`),
  bell: () => svg(60, 44, `<path d="M4,42 h52" stroke="#3b2a1e" stroke-width="3"/><rect x="10" y="34" width="40" height="6" rx="2" fill="#3a3632"/><path d="M14,34 q0,-22 16,-22 q16,0 16,22 Z" fill="#e3c46e" ${K}/><path d="M30,12 v-6" stroke="#3b2a1e" stroke-width="3"/><path d="M20,24 q4,-8 10,-8" stroke="#fff" stroke-width="2.4" fill="none" opacity=".7"/>`),
  books: () => svg(100, 64, `<path d="M4,62 h92" stroke="#3b2a1e" stroke-width="3"/><g ${k}><rect x="12" y="48" width="56" height="12" fill="#5a1f2a"/><rect x="16" y="36" width="50" height="12" fill="#2f4a3e"/><rect x="10" y="24" width="54" height="12" fill="#c9a24a"/></g><path d="M18,42 h40 M14,30 h44" stroke="#f4efe4" stroke-width="1.4" opacity=".6"/><path d="M76,60 l10,-52 q8,10 -6,30 Z" fill="#f4efe4" ${k}/><rect x="72" y="52" width="16" height="8" rx="2" fill="#2a2420"/>`),
  candles: () => svg(100, 70, `<path d="M4,68 h92" stroke="#3b2a1e" stroke-width="3"/><ellipse cx="44" cy="64" rx="38" ry="5" fill="#c9a24a" ${k}/><g ${k}><rect x="16" y="34" width="14" height="28" rx="2" fill="#f4efe4"/><rect x="36" y="24" width="14" height="38" rx="2" fill="#efe3c8"/><rect x="56" y="40" width="14" height="22" rx="2" fill="#f4efe4"/></g><g fill="#ffcf5a"><path d="M23,22 q6,6 0,10 q-6,-4 0,-10 Z"/><path d="M43,12 q6,6 0,10 q-6,-4 0,-10 Z"/><path d="M63,28 q6,6 0,10 q-6,-4 0,-10 Z"/></g><path d="M80,66 l3,-16 l6,-8 l6,8 l1,16 Z" fill="#b9a2d6" fill-opacity=".9" ${k}/><circle cx="43" cy="18" r="14" fill="#ffe9a8" opacity=".25"/>`),
  tarot: () => svg(110, 54, `<path d="M4,52 h102" stroke="#3b2a1e" stroke-width="3"/><rect x="8" y="44" width="94" height="6" rx="2" fill="#4a2d5a"/><g ${k}>${[-24, -12, 0, 12, 24].map((d, i) => `<rect x="47" y="6" width="18" height="30" rx="2" fill="#2c2a4a" transform="rotate(${d} 56 46) translate(${(i - 2) * 6} 0)"/>`).join('')}</g><g fill="#e8c66a">${[-24, -12, 0, 12, 24].map((d, i) => `<circle cx="56" cy="20" r="2.6" transform="rotate(${d} 56 46) translate(${(i - 2) * 6} 0)"/>`).join('')}</g>`),
  bowl: () => svg(80, 60, `<path d="M4,58 h72" stroke="#3b2a1e" stroke-width="3"/><ellipse cx="40" cy="52" rx="30" ry="6" fill="#7a2e3a" ${k}/><path d="M16,30 h48 q0,20 -24,20 q-24,0 -24,-20 Z" fill="#c9a24a" ${K}/><ellipse cx="40" cy="30" rx="24" ry="5" fill="#e3c46e" ${k}/><path d="M60,20 l14,-14" stroke="#7a5638" stroke-width="4" stroke-linecap="round"/>`),
  sewing: () => svg(110, 80, `<path d="M4,78 h102" stroke="#3b2a1e" stroke-width="3"/><rect x="8" y="64" width="94" height="12" rx="3" fill="#7a5638" ${k}/><path d="M18,64 v-40 q0,-12 12,-12 h52 q12,0 12,12 v10 h-14 v-6 h-46 v36 Z" fill="#1f1a17" ${K}/><path d="M80,34 v22 h-6" stroke="#3b2a1e" stroke-width="3" fill="none"/><circle cx="94" cy="26" r="9" fill="#c9c3b8" ${k}/><path d="M28,20 q20,-6 40,0" stroke="#e8c66a" stroke-width="2" fill="none"/><rect x="42" y="2" width="8" height="10" fill="#f4efe4" ${k}/>`),
  flowers: (a) => svg(70, 100, `<path d="M4,98 h62" stroke="#3b2a1e" stroke-width="3"/><path d="M24,96 q-8,-16 2,-34 h18 q10,18 2,34 Z" fill="#dff2ff" fill-opacity=".45" ${K}/><path d="M35,62 q-10,-24 -18,-36 M35,62 q0,-30 0,-44 M35,62 q10,-22 20,-32" stroke="#4f7a43" stroke-width="2.4" fill="none"/><g ${k}><circle cx="16" cy="24" r="8" fill="#f4efe4"/><circle cx="35" cy="16" r="9" fill="${a}"/><circle cx="56" cy="28" r="8" fill="#f2a7b5"/></g><g fill="#e8c66a"><circle cx="16" cy="24" r="3"/><circle cx="56" cy="28" r="3"/></g>`),
  treats: () => svg(70, 84, `<path d="M4,82 h62" stroke="#3b2a1e" stroke-width="3"/><rect x="14" y="26" width="42" height="54" rx="10" fill="#dff2ff" fill-opacity=".45" ${K}/><rect x="12" y="16" width="46" height="12" rx="4" fill="#c9c3b8" ${K}/><g fill="#d9a45a" ${k}><path d="M20,70 h14 a3,3 0 1 1 3,-3 a3,3 0 1 1 0,6 h-14 a3,3 0 1 1 -3,-3 Z"/><path d="M30,56 h14 a3,3 0 1 1 3,-3 a3,3 0 1 1 0,6 h-14 a3,3 0 1 1 -3,-3 Z"/></g><rect x="22" y="36" width="26" height="10" fill="#f4efe4"/>`),
  sleepcat: (a) => svg(100, 54, `<path d="M4,52 h92" stroke="#3b2a1e" stroke-width="3"/><ellipse cx="50" cy="46" rx="40" ry="6" fill="${a}" ${k}/><path d="M22,44 q-4,-26 28,-28 q30,0 30,22 q0,8 -10,8 Z" fill="#d9883a" ${K}/><path d="M66,30 l4,-12 l6,10 M78,28 l6,-10 l2,12" fill="#d9883a" ${k}/><path d="M68,36 q3,2 6,0 M78,36 q3,2 6,0" stroke="#3b2a1e" stroke-width="1.6" fill="none"/><path d="M24,44 q-12,0 -8,-8 q4,-4 10,0" stroke="#3b2a1e" stroke-width="2" fill="#d9883a"/><path d="M36,26 q6,-4 12,0 M44,22 q6,-4 12,0" stroke="#a85f22" stroke-width="2" fill="none"/>`),
  musicbox: () => svg(90, 70, `<path d="M4,68 h82" stroke="#3b2a1e" stroke-width="3"/><rect x="12" y="34" width="60" height="32" rx="3" fill="#a9794e" ${K}/><path d="M12,34 l8,-14 h60 l-8,14" fill="#c59b6a" ${K}/><path d="M72,50 h10 v-8 h4" stroke="#3b2a1e" stroke-width="3" fill="none"/><g ${k}><rect x="22" y="42" width="12" height="12" fill="#c8502a"/><rect x="36" y="42" width="12" height="12" fill="#6f9ab3"/><rect x="50" y="42" width="12" height="12" fill="#e8c66a"/></g>`),
  till: () => svg(100, 84, `<path d="M4,82 h92" stroke="#3b2a1e" stroke-width="3"/><path d="M12,80 v-22 h76 v22 Z" fill="#a8803a" ${K}/><path d="M18,58 l6,-30 h52 l6,30 Z" fill="#c9a24a" ${K}/><rect x="32" y="6" width="36" height="16" rx="3" fill="#c9a24a" ${K}/><g fill="#f4efe4" ${k}><circle cx="30" cy="40" r="3.5"/><circle cx="40" cy="40" r="3.5"/><circle cx="50" cy="40" r="3.5"/><circle cx="60" cy="40" r="3.5"/><circle cx="70" cy="40" r="3.5"/><circle cx="35" cy="50" r="3.5"/><circle cx="45" cy="50" r="3.5"/><circle cx="55" cy="50" r="3.5"/><circle cx="65" cy="50" r="3.5"/></g><path d="M36,70 h28" stroke="#5a3e2a" stroke-width="3"/>`),
  orchid: () => svg(70, 100, `<path d="M4,98 h62" stroke="#3b2a1e" stroke-width="3"/><path d="M22,96 l-2,-22 h30 l-2,22 Z" fill="#f4efe4" ${K}/><path d="M24,74 q-8,-6 -10,-2 q8,6 18,4 M46,74 q8,-6 10,-2 q-8,6 -18,4" fill="#5f8a4a" ${k}/><path d="M35,74 q-2,-40 16,-58" stroke="#6b4a33" stroke-width="2" fill="none"/><g fill="#f4e6f2" ${k}>${[[38, 50], [42, 36], [48, 24]].map(([x, y]) => `<path d="M${x},${y} q-8,-8 0,-8 q8,0 0,8 q8,-4 8,4 q-8,4 -8,-4 q-8,4 -8,-4 q0,-8 8,4 Z"/>`).join('')}</g>`),
  towels: (a) => svg(100, 60, `<path d="M4,58 h92" stroke="#3b2a1e" stroke-width="3"/><g ${k}><rect x="10" y="44" width="50" height="12" rx="5" fill="${a}"/><rect x="12" y="32" width="48" height="12" rx="5" fill="#f4efe4"/><rect x="10" y="20" width="50" height="12" rx="5" fill="${a}"/></g><path d="M70,56 v-30 q0,-6 6,-8 v-8 h8 v8 q6,2 6,8 v30 Z" fill="#dff2ff" fill-opacity=".6" ${K}/><rect x="74" y="4" width="12" height="6" rx="2" fill="${a}"/>`),
  abc: () => svg(90, 70, `<path d="M4,68 h82" stroke="#3b2a1e" stroke-width="3"/><g ${K}><rect x="10" y="42" width="24" height="24" fill="#c8502a"/><rect x="36" y="42" width="24" height="24" fill="#6f9ab3"/><rect x="23" y="18" width="24" height="24" fill="#e8c66a"/><rect x="62" y="42" width="22" height="24" fill="#6f9a5a"/></g><g fill="#f4efe4"><circle cx="22" cy="54" r="5"/><path d="M42,48 h12 v12 h-12 Z"/><path d="M35,24 l7,12 h-14 Z"/></g>`),
};

/* on the floor */
const ON_FLOOR = {
  bistro: (a) => BISTRO(a),
  pastel: () => BISTRO('#f2a7b5'),
  pedestal: () => PEDESTAL,
  armchair: () => ARMCHAIR,
  crates: () => CRATES,
  barrel: () => BARREL,
  massage: (a) => svg(180, 90, `${shadow(180, 90)}<g stroke="#8a6a4a" stroke-width="5" stroke-linecap="round"><path d="M26,50 l-6,34 M154,50 l6,34 M44,50 l-3,34 M136,50 l3,34"/></g><path d="M30,70 h120" stroke="#8a6a4a" stroke-width="3"/><rect x="8" y="36" width="164" height="16" rx="6" fill="#f4efe4" ${K}/><path d="M10,44 h160" stroke="#ddd3c1" stroke-width="2"/><ellipse cx="24" cy="36" rx="13" ry="5" fill="#e9dfcb" ${k}/><rect x="96" y="28" width="56" height="10" rx="4" fill="${a}" ${k}/><path d="M100,33 h48" stroke="#fff" stroke-width="1.4" opacity=".5"/>`),
  bowls: (a) => svg(130, 62, `${shadow(130, 62)}<ellipse cx="65" cy="52" rx="58" ry="8" fill="${a}" ${K}/><g ${k}><path d="M14,34 h40 q0,16 -20,16 q-20,0 -20,-16 Z" fill="#c9a24a"/><ellipse cx="34" cy="34" rx="20" ry="4" fill="#e3c46e"/><path d="M60,38 h30 q0,12 -15,12 q-15,0 -15,-12 Z" fill="#b8913a"/><ellipse cx="75" cy="38" rx="15" ry="3" fill="#e3c46e"/><path d="M94,42 h24 q0,8 -12,8 q-12,0 -12,-8 Z" fill="#c9a24a"/><ellipse cx="106" cy="42" rx="12" ry="2.5" fill="#e3c46e"/></g><path d="M20,26 q14,-12 28,0" stroke="#fff" stroke-width="2" fill="none" opacity=".35"/>`),
  mats: (a) => svg(80, 120, `${shadow(80, 120)}<g ${k}><rect x="18" y="8" width="14" height="80" rx="7" fill="${a}"/><rect x="32" y="14" width="14" height="74" rx="7" fill="#9fb59a"/><rect x="46" y="4" width="14" height="84" rx="7" fill="#c9b8d6"/></g><path d="M8,70 h64 l-6,44 h-52 Z" fill="#b98a5a" ${K}/><path d="M10,82 h60 M12,96 h56 M22,70 v44 M40,70 v44 M58,70 v44" stroke="#7a5638" stroke-width="1.6" opacity=".8"/>`),
  dumbbells: (a) => svg(140, 110, `${shadow(140, 110)}<path d="M16,104 l10,-80 M124,104 l-10,-80" stroke="#2a2420" stroke-width="6" stroke-linecap="round"/><path d="M22,50 h96 M18,84 h104" stroke="#2a2420" stroke-width="5"/><g ${k}>${[30, 58, 86].map((x) => `<rect x="${x}" y="38" width="6" height="12" rx="1" fill="#3a3632"/><rect x="${x + 18}" y="38" width="6" height="12" rx="1" fill="#3a3632"/><path d="M${x + 6},44 h12" stroke="#9a948c" stroke-width="3"/>`).join('')}${[26, 60, 94].map((x) => `<rect x="${x}" y="68" width="8" height="16" rx="2" fill="${a}"/><rect x="${x + 22}" y="68" width="8" height="16" rx="2" fill="${a}"/><path d="M${x + 8},76 h14" stroke="#9a948c" stroke-width="3.4"/>`).join('')}</g>`),
  fitball: (a) => svg(90, 90, `${shadow(90, 90)}<circle cx="45" cy="46" r="38" fill="${a}" ${K}/><path d="M14,36 q31,18 62,0 M10,52 q35,18 70,0" stroke="#fff" stroke-width="2" fill="none" opacity=".35"/><path d="M26,22 q10,-8 22,-8" stroke="#fff" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round"/>`),
  clinic: () => svg(160, 116, `${shadow(160, 116)}<path d="M70,110 h40 l-6,-22 h-28 Z" fill="#c9c3b8" ${K}/><path d="M24,72 q-2,-10 8,-12 l90,0 q10,0 14,-12 l10,-26 q4,-6 10,-2 l-12,40 q-4,14 -20,14 h-90 q-10,0 -10,-2 Z" fill="#f4f1ec" ${K}/><path d="M30,70 h92" stroke="#ddd6cb" stroke-width="3"/><path d="M16,74 h16 v10 h-16 Z" fill="#f4f1ec" ${k}/><path d="M138,6 h18 M147,6 v30" stroke="#9a948c" stroke-width="3"/>`),
  fig: () => svg(80, 180, `${shadow(80, 180)}<path d="M22,176 l-4,-36 h44 l-4,36 Z" fill="#efe6d2" ${K}/><path d="M18,140 h44" stroke="#c9a24a" stroke-width="3"/><path d="M40,140 q-2,-60 4,-110" stroke="#6b4a33" stroke-width="4" fill="none"/><g fill="#5f8a4a" stroke="#3f5b33" stroke-width="1.6">${[[24, 40, -30], [56, 32, 30], [22, 74, -40], [58, 66, 40], [30, 104, -30], [52, 98, 30], [42, 16, 0], [36, 56, -10]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="17" transform="rotate(${r} ${x} ${y})"/>`).join('')}</g>`),
  cattree: (a) => svg(100, 180, `${shadow(100, 180)}<rect x="8" y="160" width="84" height="14" rx="4" fill="${a}" ${K}/><g ${k}><rect x="22" y="70" width="14" height="90" fill="#d9c49a"/><rect x="64" y="110" width="14" height="50" fill="#d9c49a"/></g><path d="M22,80 h14 M22,92 h14 M22,104 h14 M22,116 h14 M22,128 h14 M22,140 h14 M64,122 h14 M64,134 h14 M64,146 h14" stroke="#b8a070" stroke-width="2"/><rect x="50" y="98" width="44" height="12" rx="4" fill="${a}" ${K}/><rect x="6" y="58" width="50" height="14" rx="4" fill="${a}" ${K}/><path d="M12,58 q-2,-24 22,-26 q20,0 20,18 q0,8 -8,8 Z" fill="#6b6a70" ${K}/><path d="M40,34 l2,-10 l6,8 M48,32 l6,-8 l1,10" fill="#6b6a70" ${k}/><path d="M42,42 q3,2 6,0" stroke="#3b2a1e" stroke-width="1.6" fill="none"/><path d="M14,58 q-10,8 -4,18" stroke="#6b6a70" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  dogbed: (a) => svg(130, 64, `${shadow(130, 64)}<ellipse cx="65" cy="44" rx="58" ry="16" fill="${a}" ${K}/><ellipse cx="65" cy="40" rx="44" ry="10" fill="#f2e6cf" ${k}/><path d="M34,42 q-2,-20 26,-20 q26,0 28,16 q0,6 -8,6 Z" fill="#c98a4a" ${K}/><path d="M84,32 q14,-8 16,6 q-6,6 -14,2 Z" fill="#c98a4a" ${k}/><path d="M86,30 q-4,10 4,14" fill="#8a5a3a" stroke="#3b2a1e" stroke-width="1.6"/><path d="M92,40 q3,2 5,0" stroke="#3b2a1e" stroke-width="1.6" fill="none"/>`),
  grooming: (a) => svg(140, 130, `${shadow(140, 130)}<path d="M30,124 v-58 M110,124 v-58" stroke="#9a948c" stroke-width="5"/><path d="M24,124 h22 M94,124 h22" stroke="#3a3632" stroke-width="5" stroke-linecap="round"/><rect x="14" y="56" width="112" height="12" rx="3" fill="#3a3632" ${K}/><path d="M120,56 v-50 h-40 v20" stroke="#9a948c" stroke-width="5" fill="none"/><path d="M80,26 q-6,14 0,22" stroke="${a}" stroke-width="3" fill="none"/><path d="M40,56 q-4,-14 6,-20 q16,-8 34,-2 q12,4 14,18" fill="#f4efe4" ${K}/><path d="M78,40 q10,-18 22,-10 q4,10 -6,16" fill="#f4efe4" ${K}/><circle cx="92" cy="34" r="2" fill="#3b2a1e"/><path d="M88,22 q-6,-6 -2,10" fill="#e6d9c3" stroke="#3b2a1e" stroke-width="1.6"/>`),
  horse: (a) => svg(140, 116, `${shadow(140, 116)}<path d="M10,104 q60,20 120,0" stroke="#7a5638" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M34,106 l10,-40 M104,106 l-8,-40 M50,108 l4,-40 M90,108 l-2,-40" stroke="#a9794e" stroke-width="6" stroke-linecap="round"/><path d="M36,70 q0,-20 30,-20 h28 q12,0 14,10 l4,10 Z" fill="#d9b98a" ${K}/><path d="M96,52 q2,-26 14,-36 q14,-6 20,6 l-4,10 q-10,0 -12,4 l-6,18 Z" fill="#d9b98a" ${K}/><path d="M108,14 q-10,6 -14,22 q-2,10 -4,16" stroke="${a}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="120" cy="22" r="2.4" fill="#3b2a1e"/><rect x="56" y="46" width="24" height="8" rx="3" fill="${a}" ${k}/><path d="M36,66 q-14,2 -18,16" stroke="${a}" stroke-width="5" fill="none" stroke-linecap="round"/>`),
  toychest: (a) => svg(130, 90, `${shadow(130, 90)}<circle cx="38" cy="30" r="12" fill="#c98a4a" ${k}/><circle cx="28" cy="20" r="5" fill="#c98a4a" ${k}/><circle cx="48" cy="20" r="5" fill="#c98a4a" ${k}/><circle cx="34" cy="28" r="1.6" fill="#3b2a1e"/><circle cx="42" cy="28" r="1.6" fill="#3b2a1e"/><circle cx="88" cy="30" r="12" fill="#6f9ab3" ${k}/><path d="M76,30 q12,8 24,0" stroke="#f4efe4" stroke-width="3" fill="none"/><rect x="10" y="38" width="110" height="46" rx="4" fill="${a}" ${K}/><path d="M10,50 h110" stroke="#3b2a1e" stroke-width="2"/><path d="M22,62 h86" stroke="#f4efe4" stroke-width="2" stroke-dasharray="6 6" opacity=".7"/><rect x="58" y="44" width="14" height="10" rx="2" fill="#c9a24a" ${k}/>`),
  dress: () => svg(90, 190, `${shadow(90, 190)}<path d="M45,186 v-16 M33,186 h24" stroke="#6b4a33" stroke-width="4" stroke-linecap="round"/><path d="M45,18 q-3,-12 0,-14 q3,2 0,14" fill="#6b4a33"/><path d="M33,24 q12,-10 24,0 l-2,26 q-10,6 -20,0 Z" fill="#fbf8f2" ${K}/><path d="M35,50 q10,6 20,0 l28,116 q-38,14 -76,0 Z" fill="#fbf8f2" ${K}/><path d="M35,50 q10,6 20,0" stroke="#c9a24a" stroke-width="3" fill="none"/><path d="M45,58 q-6,50 -24,104 M45,58 q6,50 24,104 M45,58 v108" stroke="#e6ddd0" stroke-width="2" fill="none"/><path d="M12,160 q33,12 66,0" stroke="#e6ddd0" stroke-width="2" fill="none" stroke-dasharray="3 3"/>`),
  rail: () => svg(150, 150, `${shadow(150, 150)}<path d="M14,146 v-136 M136,146 v-136 M10,10 h130 M6,146 h20 M124,146 h20" stroke="#c9a24a" stroke-width="4" stroke-linecap="round"/><g ${k}>${[['#fbf8f2', 24], ['#f2dcd5', 50], ['#fbf8f2', 76], ['#efe6d2', 102]].map(([c, x]) => `<path d="M${x + 12},10 q-4,-8 4,-6" fill="none"/><path d="M${x},18 l8,-6 h8 l8,6 l4,30 l8,80 h-48 l8,-80 Z" fill="${c}"/>`).join('')}</g>`),
  armoire: () => svg(110, 180, `${shadow(110, 180)}<path d="M14,176 v-8 M96,176 v-8" stroke="#5a3e2a" stroke-width="6"/><rect x="10" y="22" width="90" height="148" fill="#8a5a3a" ${K}/><path d="M6,22 h98 l-4,-14 h-90 Z" fill="#7a4e30" ${K}/><path d="M55,26 v120" stroke="#3b2a1e" stroke-width="2.4"/><g fill="none" stroke="#5a3e2a" stroke-width="2.4"><rect x="18" y="32" width="30" height="104" rx="6"/><rect x="62" y="32" width="30" height="104" rx="6"/></g><rect x="14" y="146" width="82" height="20" fill="#7a4e30" ${k}/><circle cx="50" cy="86" r="2.6" fill="#c9a24a"/><circle cx="60" cy="86" r="2.6" fill="#c9a24a"/><circle cx="55" cy="156" r="2.4" fill="#c9a24a"/>`),
  floorlamp: () => svg(60, 180, `${shadow(60, 180)}<path d="M30,174 v-120 M16,176 h28" stroke="#3a3632" stroke-width="4" stroke-linecap="round"/><path d="M10,54 l8,-40 h24 l8,40 Z" fill="#e8c88a" ${K}/><path d="M10,54 h40" stroke="#c9a24a" stroke-width="3" stroke-dasharray="2 2"/><circle cx="30" cy="40" r="26" fill="#ffe9a8" opacity=".25"/>`),
  dining: (a) => svg(180, 120, `${shadow(180, 120)}<g stroke="#5a3e2a" stroke-width="5" stroke-linecap="round" fill="none"><path d="M14,116 l4,-44 M34,116 l-2,-44 M12,74 h24 M16,74 q-6,-30 4,-40 h14"/><path d="M166,116 l-4,-44 M146,116 l2,-44 M168,74 h-24 M164,74 q6,-30 -4,-40 h-14"/></g><path d="M60,116 l4,-56 M120,116 l-4,-56" stroke="#5a3e2a" stroke-width="5"/><path d="M40,56 h100 l6,30 h-112 Z" fill="#fbf8f2" ${K}/><path d="M38,56 h104" stroke="#3b2a1e" stroke-width="2"/><rect x="86" y="38" width="8" height="18" fill="#f4efe4" ${k}/><path d="M90,28 q5,5 0,9 q-5,-4 0,-9 Z" fill="#ffcf5a"/><g ${k}><path d="M60,40 q0,10 7,10 q7,0 7,-10 Z" fill="#dff2ff" fill-opacity=".4"/><path d="M67,50 v6" /><path d="M106,40 q0,10 7,10 q7,0 7,-10 Z" fill="#dff2ff" fill-opacity=".4"/><path d="M113,50 v6"/></g><path d="M50,70 h80" stroke="${a}" stroke-width="3" opacity=".7"/>`),
  pouf: (a) => svg(160, 90, `${shadow(160, 90)}<path d="M84,86 l20,-40 M124,86 l-20,-40 M86,86 l38,-40 M122,86 l-38,-40" stroke="#5a3e2a" stroke-width="3.4"/><ellipse cx="104" cy="44" rx="34" ry="7" fill="#c9a24a" ${K}/><ellipse cx="104" cy="42" rx="26" ry="4" fill="#e3c46e"/><path d="M96,40 l-2,-10 h8 l-2,10 Z M108,40 l-2,-10 h8 l-2,10 Z" fill="#1f6f78" fill-opacity=".8" ${k}/><path d="M8,78 q-4,-32 30,-34 q34,2 30,34 q-30,10 -60,0 Z" fill="#a8643a" ${K}/><path d="M12,64 q26,8 52,0" stroke="${a}" stroke-width="3" fill="none"/><path d="M22,52 l8,8 l8,-8 l8,8 l8,-8" stroke="#e8a33a" stroke-width="2" fill="none"/>`),
  kegs: () => svg(130, 100, `${shadow(130, 100)}<g ${K}><rect x="10" y="50" width="50" height="44" rx="6" fill="#b8bcbf"/><rect x="66" y="50" width="50" height="44" rx="6" fill="#a8acaf"/><rect x="38" y="6" width="50" height="44" rx="6" fill="#c3c7ca"/></g><path d="M10,62 h50 M10,82 h50 M66,62 h50 M66,82 h50 M38,18 h50 M38,38 h50" stroke="#6b6f72" stroke-width="2.4"/><path d="M60,4 h6" stroke="#3b2a1e" stroke-width="4"/>`),
  chair: () => svg(70, 110, `${shadow(70, 110)}<path d="M14,106 l2,-44 M56,106 l-2,-44 M14,106 l4,-30" stroke="#6b4228" stroke-width="5" stroke-linecap="round"/><rect x="10" y="56" width="50" height="10" rx="3" fill="#5a6e8a" ${K}/><path d="M14,56 v-46 q20,-10 42,0 v46" fill="none" stroke="#6b4228" stroke-width="5"/><rect x="20" y="18" width="30" height="30" rx="6" fill="#5a6e8a" ${k}/>`),
  baskets: (a) => svg(130, 90, `${shadow(130, 90)}<path d="M8,48 h56 l-6,38 h-44 Z" fill="#c59b6a" ${K}/><path d="M10,60 h52 M12,72 h48" stroke="#8a6444" stroke-width="2"/><path d="M14,48 q4,-20 18,-16 q14,-10 26,16" fill="${a}" ${k}/><path d="M68,40 h56 l-4,46 h-48 Z" fill="#b98a5a" ${K}/><path d="M70,52 h52 M70,64 h50 M72,76 h46" stroke="#7a5638" stroke-width="2"/><path d="M72,40 q10,-14 22,-4 q10,-12 26,4" fill="#e8a33a" ${k}/><path d="M78,26 l14,-14 l14,14" stroke="#c8502a" stroke-width="3" fill="none"/>`),
  hatboxes: (a) => svg(90, 110, `${shadow(90, 110)}<g ${K}><path d="M8,104 v-34 h74 v34 Z" fill="${a}"/><ellipse cx="45" cy="70" rx="37" ry="7" fill="${a}"/><path d="M16,62 v-26 h58 v26 Z" fill="#f2dcd5"/><ellipse cx="45" cy="36" rx="29" ry="6" fill="#f2dcd5"/></g><path d="M45,104 v-34 M45,62 v-26" stroke="#c9a24a" stroke-width="3"/><path d="M45,30 q-12,-14 -12,0 M45,30 q12,-14 12,0" stroke="#c9a24a" stroke-width="3" fill="none"/>`),
};

/* pendant lamps under the ceiling */
const LAMP = {
  enamel: '<svg viewBox="0 0 60 40" aria-hidden="true"><path d="M26,2 h8 v6 h-8 Z" fill="#2a2420"/><path d="M4,34 q2,-24 26,-26 q24,2 26,26 Z" fill="#2f5d4a" stroke="#1c2a22" stroke-width="2"/><ellipse cx="30" cy="34" rx="26" ry="4" fill="#fff3c8"/></svg>',
  brass: '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M27,0 h6 v10 h-6 Z" fill="#8a6a2a"/><circle cx="30" cy="34" r="22" fill="#fff1c4" stroke="#c9a24a" stroke-width="4"/><circle cx="30" cy="34" r="12" fill="#fff9e6"/><path d="M14,22 q6,-8 14,-10" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/></svg>',
  lantern: '<svg viewBox="0 0 40 56" aria-hidden="true"><path d="M12,8 h16 l4,8 h-24 Z" fill="#3a3632"/><rect x="9" y="16" width="22" height="30" rx="4" fill="#ffe2a3" stroke="#3a3632" stroke-width="3"/><path d="M20,16 v30 M9,31 h22" stroke="#3a3632" stroke-width="2"/><path d="M10,46 h20 l-3,6 h-14 Z" fill="#3a3632"/></svg>',
  paper: '<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="32" r="26" fill="#fbf6ea" stroke="#d9cfbd" stroke-width="2"/><path d="M6,26 q24,6 48,0 M5,34 q25,6 50,0 M8,42 q22,6 44,0" stroke="#e6dccb" stroke-width="1.6" fill="none"/><circle cx="30" cy="32" r="14" fill="#fff6d8" opacity=".8"/></svg>',
  globe: '<svg viewBox="0 0 50 56" aria-hidden="true"><rect x="19" y="0" width="12" height="10" rx="2" fill="#2a2420"/><circle cx="25" cy="32" r="22" fill="#fbf3dc" stroke="#d9cfbd" stroke-width="2"/><circle cx="25" cy="32" r="12" fill="#fffaf0"/><path d="M12,24 q4,-8 12,-10" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/></svg>',
  cone: '<svg viewBox="0 0 50 50" aria-hidden="true"><path d="M21,0 h8 v8 h-8 Z" fill="#c9a24a"/><path d="M4,44 l14,-36 h14 l14,36 Z" fill="#9fcfc0" stroke="#3b2a1e" stroke-width="2"/><ellipse cx="25" cy="44" rx="21" ry="4" fill="#fff3c8"/></svg>',
  moroccan: '<svg viewBox="0 0 44 70" aria-hidden="true"><path d="M20,0 h4 v8 h-4 Z" fill="#8a6a2a"/><path d="M22,8 l-8,8 h16 Z" fill="#c9a24a" stroke="#5a3e2a" stroke-width="1.6"/><path d="M22,16 q-20,14 -14,30 q6,12 14,14 q8,-2 14,-14 q6,-16 -14,-30 Z" fill="#ffd88a" stroke="#8a6a2a" stroke-width="3"/><g fill="#8a6a2a" opacity=".85"><circle cx="16" cy="32" r="2"/><circle cx="28" cy="32" r="2"/><circle cx="22" cy="40" r="2"/><circle cx="14" cy="44" r="2"/><circle cx="30" cy="44" r="2"/><circle cx="22" cy="52" r="2"/><circle cx="22" cy="26" r="2"/></g><path d="M16,60 h12 l-6,8 Z" fill="#c9a24a"/></svg>',
  chandelier: '<svg viewBox="0 0 90 60" aria-hidden="true"><path d="M43,0 h4 v14 h-4 Z" fill="#8a6a2a"/><path d="M10,34 q35,16 70,0" stroke="#c9a24a" stroke-width="4" fill="none"/><path d="M45,14 v30 M26,40 q-6,-18 19,-22 M64,40 q6,-18 -19,-22" stroke="#c9a24a" stroke-width="3" fill="none"/><g fill="#f4efe4" stroke="#8a6a2a" stroke-width="1.4"><rect x="7" y="24" width="6" height="10"/><rect x="42" y="34" width="6" height="10"/><rect x="77" y="24" width="6" height="10"/><rect x="24" y="30" width="5" height="9"/><rect x="61" y="30" width="5" height="9"/></g><g fill="#ffcf5a"><circle cx="10" cy="20" r="3"/><circle cx="45" cy="30" r="3"/><circle cx="80" cy="20" r="3"/><circle cx="26.5" cy="26" r="2.6"/><circle cx="63.5" cy="26" r="2.6"/></g><g fill="#dff2ff" opacity=".9"><path d="M20,44 l2,6 l-2,4 l-2,-4 Z"/><path d="M45,50 l2,6 l-2,4 l-2,-4 Z"/><path d="M70,44 l2,6 l-2,4 l-2,-4 Z"/></g></svg>',
};

/* a big mirror on the back wall (a fitting room, a studio) */
const BIG_MIRROR = (frame) => `<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path d="M20,296 q0,-280 80,-290 q80,10 80,290 Z" fill="${frame}" stroke="${INK}" stroke-width="3"/><path d="M34,290 q0,-262 66,-270 q66,8 66,270 Z" fill="#dfeef4" stroke="${INK}" stroke-width="2"/><path d="M60,90 q10,-40 30,-52 M58,150 q4,-40 14,-60" stroke="#fff" stroke-width="7" fill="none" opacity=".55" stroke-linecap="round"/><path d="M34,290 q66,-30 132,0" fill="#c8dde6" opacity=".6"/></svg>`;

/** Mixes two #rrggbb colours (t of the first). */
function mix(c1, c2, t) {
  const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const [a, b] = [p(c1), p(c2)];
  return `#${a.map((v, i) => Math.round(v * t + b[i] * (1 - t)).toString(16).padStart(2, '0')).join('')}`;
}
const hex = (c) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : null);

/**
 * The styles: functions of the shop's colour (a) and its own words, returning the room's configuration.
 * Positions on the floor: x from the room's middle and z into the room, both as a share of the room's
 * width and depth; w and h as a share of the width. On the counter: x and w as a share of its width.
 */
const STYLES = {
  cafe: () => ({
    lamps: [['enamel', -0.24, 0.35], ['enamel', 0.24, 0.35]],
    backLeft: 'menu',
    backRight: { kinds: ['cup', 'cup', 'jar', 'bag', 'bottle', 'plant'], colours: ['#f4efe4', '#2f5d4a', '#c98a4a', '#b3121a', '#efe3c8'] },
    counterTop: [['cake', 0.05, 0.15], ['espresso', 0.27, 0.17]],
    props: [['bistro', -0.34, 0.2, 0.26, 0.18], ['bistro', 0.36, 0.16, 0.24, 0.17]],
  }),
  jewellery: () => ({
    lamps: [['brass', -0.22, 0.3], ['brass', 0, 0.42], ['brass', 0.22, 0.3]],
    backLeft: { kinds: ['bust', 'ringbox', 'watch', 'ringbox'], colours: ['#1f3a4a', '#6b2d45', '#2c2a3a'], glass: true, wood: '#c9a24a', back: '#1c2c36' },
    backRight: { kinds: ['ringbox', 'watch', 'bust', 'ringbox'], colours: ['#1f3a4a', '#6b2d45', '#2c2a3a'], glass: true, wood: '#c9a24a', back: '#1c2c36' },
    counterTop: [['tray', 0.06, 0.2], ['mirror', 0.34, 0.08]],
    props: [['pedestal', -0.38, 0.2, 0.1, 0.22], ['armchair', 0.37, 0.18, 0.16, 0.145]],
    rug: '#5a1f2a',
  }),
  grocery: () => ({
    lamps: [['lantern', -0.2, 0.32], ['lantern', 0.2, 0.32]],
    backLeft: { kinds: ['jar', 'jar', 'bottle', 'cheese', 'bag'], colours: ['#c8102e', '#e8a33a', '#6f9a5a', '#8a5a8f', '#f0c75a', '#5a2a3a'] },
    backRight: { kinds: ['loaf', 'bottle', 'jar', 'basket', 'cheese'], colours: ['#c8102e', '#e8a33a', '#6f9a5a', '#5a2a3a', '#d8572a'] },
    counterTop: [['bread', 0.04, 0.2], ['scale', 0.3, 0.14]],
    props: [['crates', -0.36, 0.18, 0.22, 0.17], ['barrel', 0.36, 0.18, 0.1, 0.14]],
  }),
  /* a cold-brew bar: white tiles under a charcoal wall, concrete, taps and kegs */
  coldbrew: () => ({
    wall: { kind: 'tiles', top: '#34393b', low: '#f2efe8', rail: '#1d2224' },
    floor: { kind: 'concrete', a: '#9c9890', b: '#8a867e' },
    counter: { kind: 'wood', top: '#c8c3bb', body: '#6b4a33' },
    frame: 'black',
    lamps: [['globe', -0.26, 0.34], ['globe', 0, 0.46], ['globe', 0.26, 0.34]],
    backLeft: 'menu',
    backRight: { kinds: ['bottle', 'bottle', 'bag', 'cup', 'jar'], colours: ['#1f1a17', '#3a2414', '#c98a4a', '#f4efe4'], wood: '#2a2420', back: '#454b4d' },
    counterTop: [['taps', 0.04, 0.17], ['bread', 0.25, 0.16]],
    props: [['kegs', -0.36, 0.18, 0.18, 0.14], ['bistro', 0.36, 0.16, 0.24, 0.17]],
    deco: { kinds: ['bottle', 'bag', 'cup'], colours: ['#1f1a17', '#c98a4a', '#f4efe4'] },
  }),
  /* a gelateria: pastel stripes, a lit glass counter of colours, cones */
  icecream: () => ({
    wall: { kind: 'stripes', top: '#fbe9ec', low: '#f6d3da', rail: '#f4efe4', base: '#9fcfc0' },
    floor: { kind: 'checker', a: '#f4efe4', b: '#9fcfc0' },
    counter: { kind: 'gelato', top: '#f4efe4', body: '#9fcfc0' },
    frame: 'white',
    lamps: [['cone', -0.24, 0.34], ['cone', 0.24, 0.34]],
    backLeft: 'menu',
    backRight: { kinds: ['cone', 'cone', 'cup', 'glass'], colours: ['#f2a7b5', '#9fcfc0', '#f6dfa0', '#c98a4a', '#f4efe4'], wood: '#f4efe4', back: '#f2c4cc' },
    counterTop: [['cones', 0.04, 0.14]],
    props: [['pastel', -0.35, 0.18, 0.24, 0.17], ['pastel', 0.36, 0.14, 0.22, 0.155]],
    deco: { kinds: ['cone', 'cup', 'glass'], colours: ['#f2a7b5', '#9fcfc0', '#f6dfa0'] },
  }),
  /* a Moroccan kitchen: zellige tiles, pierced lanterns, a tajine and tea */
  moroccan: () => ({
    wall: { kind: 'zellige', top: '#f1e2c6', low: '#1f6f78', alt: '#f4efe4', rail: '#8a5a3a' },
    floor: { kind: 'terracotta', a: '#b8643f', b: '#a35633' },
    counter: { kind: 'zellige', top: '#e9dcc0', body: '#1f6f78' },
    frame: 'wood',
    lamps: [['moroccan', -0.24, 0.34], ['moroccan', 0.24, 0.34]],
    backLeft: 'menu',
    backRight: { kinds: ['plate', 'glass', 'jar', 'plate', 'tin'], colours: ['#1f6f78', '#c8502a', '#e8a33a', '#7a2e3a'], wood: '#8a5a3a', back: '#6b3e2a' },
    counterTop: [['tajine', 0.04, 0.13], ['teapot', 0.21, 0.15]],
    props: [['pouf', -0.33, 0.18, 0.24, 0.135], ['fig', 0.39, 0.2, 0.1, 0.225]],
    rug: '#7a2e3a',
    deco: { kinds: ['plate', 'glass', 'plate'], colours: ['#1f6f78', '#c8502a', '#e8a33a'] },
  }),
  /* a writers' dining room: library green, gold, a chandelier, a laid table */
  restaurant: () => ({
    wall: { kind: 'paper', top: '#2f4a3e', low: '#5a3e2a', rail: '#c9a24a', dots: '#c9a24a' },
    floor: { kind: 'herring', a: '#8a5e3a', b: '#6e4a2e' },
    counter: { kind: 'wood', top: '#e9e2d6', body: '#4a2e1e' },
    frame: 'gold',
    lamps: [['chandelier', 0, 0.42]],
    backLeft: { kinds: ['books', 'books', 'books', 'vase'], colours: ['#5a1f2a', '#c9a24a', '#2f4a3e', '#1f3a4a'], wood: '#5a3e2a', back: '#2a1f18' },
    backRight: { kinds: ['bottle', 'bottle', 'books', 'bottle'], colours: ['#5a1f2a', '#2f5a37', '#c9a24a'], wood: '#5a3e2a', back: '#2a1f18' },
    counterTop: [['wine', 0.03, 0.12], ['books', 0.19, 0.14], ['bell', 0.84, 0.07]],
    props: [['dining', -0.3, 0.2, 0.28, 0.19], ['armchair', 0.38, 0.18, 0.15, 0.135]],
    rug: '#5a1f2a',
    deco: { kinds: ['books', 'vase', 'clock'], colours: ['#5a1f2a', '#c9a24a', '#2f4a3e'] },
  }),
  /* a fair-trade shop: warm plaster, baskets, crates and colours */
  fairtrade: (a) => ({
    wall: { kind: 'panel', top: '#f1e4cc', low: mix(a, '#8a6444', 0.4), rail: '#6e4e36' },
    floor: { kind: 'planks', a: '#a26f45', b: '#8a5a36' },
    counter: { kind: 'planks', top: '#d9c7a5', body: '#a9794e' },
    frame: 'kraft',
    lamps: [['paper', -0.22, 0.34], ['paper', 0.22, 0.34]],
    backLeft: { kinds: ['jar', 'bag', 'basket', 'tin', 'vase'], colours: ['#c8502a', '#e8a33a', '#6f9a5a', '#1f6f78', '#8a5a8f'] },
    backRight: { kinds: ['basket', 'bag', 'jar', 'plate', 'vase'], colours: ['#c8502a', '#e8a33a', '#6f9a5a', '#1f6f78'] },
    counterTop: [['scale', 0.04, 0.14], ['till', 0.82, 0.13]],
    props: [['baskets', -0.35, 0.18, 0.2, 0.14], ['crates', 0.36, 0.18, 0.2, 0.155]],
    deco: { kinds: ['vase', 'basket', 'plate'], colours: ['#c8502a', '#e8a33a', '#1f6f78'] },
  }),
  /* a bridal boutique: blush wallpaper, gold, a gown, a fitting-room mirror */
  bridal: (a) => ({
    wall: { kind: 'paper', top: '#f6e6e1', low: '#efd6cf', rail: '#c9a24a', dots: '#d8b866' },
    floor: { kind: 'herring', a: '#c9a27a', b: '#b48a62' },
    counter: { kind: 'panel', top: '#fbf8f2', body: '#efe6da' },
    frame: 'gold',
    lamps: [['chandelier', 0, 0.42]],
    backLeft: 'mirror:#c9a24a',
    backRight: { kinds: ['hatbox', 'vase', 'candle', 'hatbox'], colours: [mix(a, '#f2dcd5', 0.5), '#f2dcd5', '#fbf8f2', '#c9a24a'], glass: true, wood: '#c9a24a', back: '#e9cfc8' },
    counterTop: [['sewing', 0.03, 0.16], ['flowers', 0.22, 0.08]],
    props: [['dress', -0.38, 0.2, 0.12, 0.26], ['rail', 0.35, 0.2, 0.2, 0.2]],
    rug: '#d8b2aa',
    deco: { kinds: ['hatbox', 'vase', 'candle'], colours: ['#f2dcd5', '#fbf8f2', '#c9a24a'] },
  }),
  /* a second-hand shop: old wallpaper, an armoire, a floor lamp, a bit of everything */
  brocante: () => ({
    wall: { kind: 'paper', top: '#e9dcc3', low: '#6b4a33', rail: '#4a3222', dots: '#b89a6a' },
    floor: { kind: 'planks', a: '#7a5234', b: '#634228' },
    counter: { kind: 'wood', top: '#c59b6a', body: '#6b4228' },
    frame: 'wood',
    lamps: [['lantern', -0.22, 0.32], ['chandelier', 0.14, 0.44]],
    backLeft: { kinds: ['clock', 'vase', 'books', 'plate', 'vase'], colours: ['#5a6e8a', '#c8502a', '#6f9a5a', '#c9a24a', '#5a1f2a'] },
    backRight: { kinds: ['books', 'clock', 'plate', 'vase', 'tin'], colours: ['#5a6e8a', '#c8502a', '#6f9a5a', '#c9a24a'] },
    counterTop: [['till', 0.03, 0.14], ['musicbox', 0.84, 0.1]],
    props: [['armoire', -0.37, 0.2, 0.14, 0.23], ['chair', 0.3, 0.14, 0.09, 0.14], ['floorlamp', 0.42, 0.22, 0.06, 0.2]],
    rug: '#5a3e6a',
    deco: { kinds: ['clock', 'vase', 'plate'], colours: ['#5a6e8a', '#c8502a', '#c9a24a'] },
  }),
  /* a toy shop: soft colours, wooden toys, a rocking horse */
  toys: (a) => ({
    wall: { kind: 'panel', top: '#f6ecd9', low: mix(a, '#8fb3c9', 0.35), rail: '#c9a27a' },
    floor: { kind: 'planks', a: '#c9a27a', b: '#b48a62' },
    counter: { kind: 'planks', top: '#efe3c8', body: '#c9a27a' },
    frame: 'wood',
    lamps: [['paper', -0.22, 0.34], ['paper', 0.22, 0.34]],
    backLeft: { kinds: ['teddy', 'blocks', 'car', 'ball'], colours: ['#c98a4a', '#c8502a', '#6f9ab3', '#6f9a5a', '#e8c66a'], wood: '#c9a27a', back: '#e9dcc0' },
    backRight: { kinds: ['blocks', 'teddy', 'books', 'ball', 'car'], colours: ['#c98a4a', '#c8502a', '#6f9ab3', '#6f9a5a', '#e8c66a'], wood: '#c9a27a', back: '#e9dcc0' },
    counterTop: [['musicbox', 0.03, 0.12], ['abc', 0.2, 0.11]],
    props: [['horse', -0.34, 0.18, 0.18, 0.15], ['toychest', 0.36, 0.18, 0.17, 0.12]],
    rug: mix(a, '#6f9ab3', 0.5),
    deco: { kinds: ['teddy', 'blocks', 'car'], colours: ['#c98a4a', '#c8502a', '#6f9ab3'] },
  }),
  /* any other shop: a small boutique of objects */
  gifts: (a) => ({
    wall: { kind: 'panel', top: '#f1e7d6', low: mix(a, '#7a5638', 0.45), rail: '#5a3e2a' },
    floor: { kind: 'planks', a: '#a26f45', b: '#8a5a36' },
    counter: { kind: 'wood', top: '#d9c7a5', body: '#7a5638' },
    frame: 'wood',
    lamps: [['brass', -0.22, 0.32], ['brass', 0.22, 0.32]],
    backLeft: { kinds: ['vase', 'candle', 'books', 'plant'], colours: [a, '#c9a24a', '#6f9a5a', '#efe3c8'] },
    backRight: { kinds: ['vase', 'plate', 'candle', 'books'], colours: [a, '#c9a24a', '#6f9a5a', '#efe3c8'] },
    counterTop: [['flowers', 0.04, 0.08], ['till', 0.82, 0.13]],
    props: [['armchair', -0.37, 0.18, 0.15, 0.135], ['fig', 0.39, 0.2, 0.1, 0.225]],
    deco: { kinds: ['vase', 'candle', 'plant'], colours: [a, '#c9a24a', '#efe3c8'] },
  }),
  /* a calm practice: a soft wall in the practice's own colour, light wood, paper lamps, and what it offers */
  holistic: (a, w, seed) => {
    const massage = /massag|réflexolog|reflexolog|drainage/i.test(w);
    const sound = /sonore|sonothérap|bols?\b|bain de son/i.test(w);
    const classes = /\bcours\b|studio|yoga|méditation|atelier/i.test(w);
    const tarot = /tarot/i.test(w);
    const props = [];
    if (massage) props.push(['massage', -0.3, 0.2, 0.26, 0.13]);
    else if (classes) props.push(['mats', -0.38, 0.18, 0.09, 0.135]);
    else props.push(['armchair', -0.37, 0.18, 0.15, 0.135]);
    if (sound) props.push(['bowls', 0.34, 0.14, 0.17, 0.08]);
    if (massage && classes) props.push(['mats', 0.42, 0.24, 0.08, 0.12]);
    else props.push(['fig', 0.4, 0.22, 0.1, 0.225]);
    return {
      wall: { kind: 'plain', top: '#f1e9dd', low: mix(a, '#e6dccb', 0.4), rail: '#a08a6a' },
      floor: { kind: 'planks', a: '#c9a77e', b: '#b8936a' },
      counter: { kind: 'wood', top: '#efe6d2', body: '#b8936a' },
      frame: 'wood',
      lamps: [[['paper', 'globe', 'brass'][seed % 3], -0.22, 0.34], [['paper', 'globe', 'brass'][seed % 3], 0.22, 0.34]],
      backLeft: { kinds: ['candle', 'crystal', 'oil', 'plant', 'towel'], colours: [a, '#b9a2d6', '#f4efe4', '#9fb59a'], wood: '#c9a77e', back: '#e2d6c2' },
      backRight: { kinds: [sound ? 'bowl' : 'candle', 'plant', 'books', 'crystal', 'oil'], colours: [a, '#b9a2d6', '#f4efe4', '#9fb59a'], wood: '#c9a77e', back: '#e2d6c2' },
      counterTop: [['candles', 0.03, 0.13], tarot ? ['tarot', 0.19, 0.15] : sound ? ['bowl', 0.2, 0.09] : ['flowers', 0.2, 0.07]],
      props,
      rug: mix(a, '#c9b8a0', 0.6),
      deco: { kinds: ['candle', 'plant', 'crystal'], colours: [a, '#b9a2d6', '#f4efe4'] },
    };
  },
  /* a small fitness studio: bright walls, a rubber floor, a big mirror, weights */
  fitness: (a) => ({
    wall: { kind: 'plain', top: '#f6f3ee', low: mix(a, '#f6f3ee', 0.55), rail: mix(a, '#3b2a1e', 0.7) },
    floor: { kind: 'rubber', a: '#55565a', b: '#48494d' },
    counter: { kind: 'panel', top: '#f4f1ec', body: mix(a, '#ffffff', 0.8) },
    frame: 'black',
    ceiling: 'white',
    lamps: [['globe', -0.24, 0.34], ['globe', 0.24, 0.34]],
    backLeft: 'mirror:#2a2420',
    backRight: { kinds: ['towel', 'bottle', 'mat', 'towel'], colours: [a, '#f4efe4', '#9fb59a', '#3a3632'], wood: '#c9c3b8', back: '#e9e4dc' },
    counterTop: [['towels', 0.03, 0.13], ['flowers', 0.84, 0.07]],
    props: [['dumbbells', -0.35, 0.18, 0.2, 0.155], ['fitball', 0.36, 0.16, 0.11, 0.11], ['mats', 0.44, 0.24, 0.07, 0.105]],
    deco: { kinds: ['towel', 'bottle', 'plant'], colours: [a, '#f4efe4', '#9fb59a'] },
  }),
  /* a medical-aesthetic clinic: white and gold, terrazzo, a treatment chair, an orchid */
  clinic: () => ({
    wall: { kind: 'plain', top: '#f8f6f2', low: '#ece6dc', rail: '#c9a24a' },
    floor: { kind: 'terrazzo', a: '#ece8e1', b: '#cfc8bd' },
    counter: { kind: 'panel', top: '#fbfaf7', body: '#f1ede6' },
    frame: 'white',
    ceiling: 'white',
    lamps: [['globe', -0.24, 0.34], ['globe', 0.24, 0.34]],
    backLeft: { kinds: ['oil', 'jar', 'plant', 'oil'], colours: ['#f4efe4', '#e9dcc8', '#c9a24a'], glass: true, wood: '#c9a24a', back: '#efe9e0' },
    backRight: { kinds: ['books', 'oil', 'plant', 'jar'], colours: ['#f4efe4', '#e9dcc8', '#c9a24a'], glass: true, wood: '#c9a24a', back: '#efe9e0' },
    counterTop: [['orchid', 0.03, 0.08], ['bell', 0.85, 0.06]],
    props: [['clinic', -0.32, 0.2, 0.24, 0.175], ['fig', 0.4, 0.2, 0.1, 0.225]],
    deco: { kinds: ['oil', 'plant', 'jar'], colours: ['#f4efe4', '#c9a24a', '#e9dcc8'] },
  }),
  /* a cat-sitter's corner: cosy wallpaper, a cat tree, a cat asleep on the counter */
  cats: (a) => ({
    wall: { kind: 'paper', top: '#f3e6cc', low: mix(a, '#7a5638', 0.5), rail: '#5a3e2a', dots: mix(a, '#f3e6cc', 0.5) },
    floor: { kind: 'planks', a: '#a26f45', b: '#8a5a36' },
    counter: { kind: 'wood', top: '#d9c7a5', body: '#7a5638' },
    frame: 'wood',
    lamps: [['brass', -0.22, 0.32], ['brass', 0.22, 0.32]],
    backLeft: { kinds: ['books', 'tin', 'plant', 'books', 'jar'], colours: [a, '#c98a4a', '#6f9a5a', '#efe3c8'] },
    backRight: { kinds: ['books', 'tin', 'ball', 'plant'], colours: [a, '#c98a4a', '#6f9a5a', '#efe3c8'] },
    counterTop: [['sleepcat', 0.03, 0.15], ['treats', 0.84, 0.08]],
    props: [['cattree', -0.37, 0.2, 0.13, 0.23], ['armchair', 0.37, 0.18, 0.15, 0.135]],
    rug: mix(a, '#8a5a3a', 0.6),
    deco: { kinds: ['books', 'plant', 'tin'], colours: [a, '#6f9a5a', '#c98a4a'] },
  }),
  /* a dog salon: tiles, a grooming table, a dog in its basket, collars on the wall */
  dogs: (a) => ({
    wall: { kind: 'tiles', top: mix(a, '#eef0ec', 0.25), low: '#f6f3ee', rail: mix(a, '#3b2a1e', 0.75) },
    floor: { kind: 'checker', a: '#e9e4dc', b: '#9a948c' },
    counter: { kind: 'panel', top: '#f4efe4', body: a },
    frame: 'black',
    lamps: [['enamel', -0.24, 0.34], ['enamel', 0.24, 0.34]],
    backLeft: { kinds: ['collar', 'bone', 'tin', 'ball', 'collar'], colours: [a, '#c8502a', '#6f9ab3', '#e8c66a'], wood: '#9a948c', back: '#e2ddd4' },
    backRight: { kinds: ['tin', 'collar', 'bottle', 'bone', 'ball'], colours: [a, '#c8502a', '#6f9ab3', '#e8c66a'], wood: '#9a948c', back: '#e2ddd4' },
    counterTop: [['treats', 0.03, 0.08], ['flowers', 0.85, 0.07]],
    props: [['grooming', -0.34, 0.2, 0.2, 0.185], ['dogbed', 0.36, 0.14, 0.17, 0.085]],
    deco: { kinds: ['collar', 'bone', 'ball'], colours: [a, '#c8502a', '#6f9ab3'] },
  }),
};
/** Every style a shop can be furnished in. */
export const INTERIOR_STYLES = Object.keys(STYLES);

/** A chalkboard: the shop's own service titles (from its record), never an invented menu. */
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
  const inside = /intérieur|salle|comptoir|rayon|salon|magasin|atelier|boutique|table|studio|cabinet/i;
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

/** The room's look as CSS variables and data attributes (walls, floor, counter, frames, ceiling). */
function finish(s) {
  const vars = [];
  const data = [];
  if (s.wall) {
    data.push(`data-wall="${s.wall.kind}"`);
    vars.push(`--wt:${s.wall.top}`, `--wl:${s.wall.low}`, `--wr:${s.wall.rail}`);
    if (s.wall.dots) vars.push(`--wd:${s.wall.dots}`);
    if (s.wall.alt) vars.push(`--wa:${s.wall.alt}`);
    if (s.wall.base) vars.push(`--wb:${s.wall.base}`);
  }
  if (s.floor) data.push(`data-floor="${s.floor.kind}"`), vars.push(`--fa:${s.floor.a}`, `--fb:${s.floor.b}`);
  if (s.counter) data.push(`data-counter="${s.counter.kind}"`), vars.push(`--kt:${s.counter.top}`, `--kb:${s.counter.body}`);
  if (s.frame) data.push(`data-frame="${s.frame}"`);
  if (s.ceiling) data.push(`data-ceiling="${s.ceiling}"`);
  if (s.rug) vars.push(`--rug:${s.rug}`);
  return { data: data.join(' '), vars: vars.join(';') };
}

/**
 * The furnished room of a shop. `photo(i)` draws the clickable photo i (as in every room); keeper and
 * the shop's name sign come from the room in src/site/market.js.
 */
export function furnishedRoom(b, style, { photos, photo, keeper, label, windowSvg, lantern }) {
  const accent = hex(b.market?.colors?.[0]) || hex(b.palette?.[0]) || '#8a5a3a';
  const words = [b.name, localized(b.description), ...(b.services || []).map((sv) => localized(sv.title))].join(' ');
  const seed = hash(b.id);
  const s = (STYLES[style] || STYLES.gifts)(accent, words, seed);
  const r = rng(seed);
  const plan = hangPhotos(photos);
  const shelf = (o) => {
    if (o === 'menu') return menuBoard(b);
    if (typeof o === 'string' && o.startsWith('mirror:')) return `<div class="ri-shelf">${BIG_MIRROR(o.slice(7))}</div>`;
    return `<div class="ri-shelf">${shelfUnit(r, o.kinds, o.colours, o)}</div>`;
  };
  const counterTop = s.counterTop.map(([kind, x, w]) => `<span class="ri-on-counter" style="--x:${x};--cw:${w}">${ON_COUNTER[kind](accent)}</span>`).join('');
  const lamps = s.lamps.map(([kind, x, z]) => `<div class="ri-lamp ri-lamp--${kind}" style="--x:${x};--z:${z}" aria-hidden="true"><span class="rl-cord"></span>${LAMP[kind]}<span class="rl-glow"></span></div>`).join('');
  const props = s.props
    .map(([kind, x, z, w, h]) => `<div class="ri-prop" style="--x:${x};--z:${z};--pw:${w};--ph:${h}" aria-hidden="true">${ON_FLOOR[kind](accent)}</div>`)
    .join('');
  const easel = plan.easel.length
    ? `<div class="ri-prop ri-easel" style="--x:0.2;--z:0.06;--pw:0.12;--ph:0.21">${EASEL}<div class="ri-easel-photo">${photo(plan.easel[0])}</div></div>`
    : '';
  const deco = s.deco || { kinds: ['plant', 'jar', 'books'], colours: [accent, '#c9a24a', '#efe3c8'] };
  const side = (list) => `<div class="room-hang${list.length ? '' : ' is-bare'}">${list.length ? list.map(photo).join('') : `<div class="ri-wall-shelf" aria-hidden="true">${wallShelf(r, deco.kinds, deco.colours)}</div>`}</div>`;
  const look = finish(s);
  return `<div class="room is-shop is-furnished" data-style="${style}" ${look.data} data-depth="0.6" style="${look.vars}" aria-label="${e(label)}" role="group">
      <div class="room-box">
        <div class="room-wall room-back">
          <div class="ri-back-l">${shelf(s.backLeft)}</div><div class="ri-back-r">${shelf(s.backRight)}</div>
          <div class="ri-main">${plan.main.map(photo).join('')}<span class="ri-picture-light" aria-hidden="true"></span></div>
          ${keeper}
          <div class="room-counter ri-counter"><span class="room-sign">${e(b.name)}</span>${counterTop}</div>
        </div>
        <div class="room-wall room-left">${windowSvg}${side(plan.L)}</div>
        <div class="room-wall room-right">${side(plan.R)}</div>
        <div class="room-floor"></div>${s.rug ? '<div class="ri-rug" aria-hidden="true"></div>' : ''}<div class="room-ceiling"></div>
        ${lamps || lantern}${props}${easel}
      </div>
      <div class="ri-light" aria-hidden="true"></div>
    </div>`;
}
