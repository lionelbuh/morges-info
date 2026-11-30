/**
 * Flag of Morges as used by Morges.info: two red wavy bands on white (the Morges and the Bief rivers).
 * The one source for every flag on the site and in the media: the header brand mark (src/site/layout.js),
 * the favicon and phone icons (scripts/build-icons.mjs) and the Instagram videos and pictures (scripts/reel*.mjs).
 * Drawn in a 100 × 100 box. Flags of communes may be used by anyone when the use is not misleading (LPAP art. 10).
 */
export const FLAG_RED = '#d80a1a';

/** One wavy band: crests at x = 25 and 75, troughs at the edges and in the middle. */
function band(top, thickness, amp = 3.4) {
  const lo = (y) => (y + amp).toFixed(1);
  const hi = (y) => (y - amp).toFixed(1);
  const b = top + thickness;
  return `M0 ${lo(top)}C8.3 ${lo(top)} 16.7 ${hi(top)} 25 ${hi(top)}S41.7 ${lo(top)} 50 ${lo(top)}S66.7 ${hi(top)} 75 ${hi(top)}S91.7 ${lo(top)} 100 ${lo(top)}`
    + `V${lo(b)}C91.7 ${lo(b)} 83.3 ${hi(b)} 75 ${hi(b)}S58.3 ${lo(b)} 50 ${lo(b)}S33.3 ${hi(b)} 25 ${hi(b)}S8.3 ${lo(b)} 0 ${lo(b)}Z`;
}

/** The drawing, without its <svg> wrapper, in a 100 × 100 box. `outline` adds a thin frame (white flag on a light or dark background). */
export function flagShapes({ outline = '', outlineOpacity = 0.35, outlineWidth = 1 } = {}) {
  const frame = outline
    ? `<path d="M${outlineWidth / 2} ${outlineWidth / 2}h${100 - outlineWidth}v${100 - outlineWidth}H${outlineWidth / 2}z" fill="none" stroke="${outline}" stroke-opacity="${outlineOpacity}" stroke-width="${outlineWidth}"/>`
    : '';
  return `<path d="M0 0h100v100H0z" fill="#fff"/><path d="${band(21, 22)}" fill="${FLAG_RED}"/><path d="${band(57, 22)}" fill="${FLAG_RED}"/>${frame}`;
}

/** A standalone SVG of the flag. */
export function flagSvg({ attrs = '', ...opts } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"${attrs ? ` ${attrs}` : ''}>${flagShapes(opts)}</svg>`;
}
