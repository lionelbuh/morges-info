/**
 * Reel « Morges 2027 : vos photos » (1080×1920, silent: the music is chosen in Instagram): a call for
 * photographs of Morges taken in 2027. It shows the two places of the photo map that already have an old
 * photograph and a photo of today side by side in time: the débarcadère (1909 / 2026) and the collège de
 * Couvaloup (1904 / 2026), then invites everyone to send theirs.
 * Only real photographs, published on the site with their rights:
 *   - the old ones are CC BY-NC-ND 4.0 (notreHistoire.ch): shown whole and untouched (no crop, no tint,
 *     no zoom, no rotation), credited with the licence;
 *   - the photos of today were sent by their photographers for publication, credited by name.
 *
 * Usage: node scripts/reel-appel.mjs
 * Output in reels/out/appel-photos-2027/: reel-appel-photos-2027.mp4, couverture-appel-photos-2027.png,
 * legende.txt and one still per scene.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { publishedViewpoints, shownPhotos } from '../src/data/viewpoints.js';
import { ROOT, dataUrl, esc, page, renderStill, renderVideo, timeline, SCENE_JS } from './insta/common.mjs';

const OUT = path.join(ROOT, 'reels', 'out', 'appel-photos-2027');
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const PAIRS = ['vue-debarcadere', 'vue-college-couvaloup'].map((id) => {
  const vp = publishedViewpoints().find((v) => v.id === id);
  const { then, now } = shownPhotos(vp);
  return { vp, then, now };
});
const year = (p) => p.date.value.slice(0, 4);
const thenCredit = (p) => `${p.rights.credit} (notreHistoire.ch), ${p.rights.licence}`;

const CSS = `
:root{--paper:#f6f1e7}
.rule{width:38px;height:1px;background:var(--accent);margin:0 auto}
.small{font:600 11.5px/1 Inter,sans-serif;letter-spacing:3.2px;text-transform:uppercase;color:var(--accent)}
.center{position:absolute;left:44px;right:44px;top:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.big{font:400 128px/.9 Fraunces,Georgia,serif;letter-spacing:-2px;margin:22px 0 10px}
.lead{font:italic 400 30px/1.2 Fraunces,Georgia,serif;color:var(--ink);opacity:calc(var(--in,1))}
.txt{font:400 17px/1.55 Inter,sans-serif;color:var(--soft);max-width:400px;margin-top:22px}
.pair{position:absolute;left:40px;right:40px;top:70px;bottom:90px;display:flex;flex-direction:column;align-items:center}
.pair h2{font:500 30px/1.1 Fraunces,Georgia,serif;margin:14px 0 18px;text-align:center}
.print{background:var(--paper);padding:7px;box-shadow:0 18px 40px rgba(0,0,0,.45)}
.print img{display:block;width:100%;height:100%;object-fit:contain}
.cap{display:flex;justify-content:space-between;align-items:baseline;width:100%;margin:9px 0 0;gap:12px}
.cap b{font:500 22px/1 Fraunces,Georgia,serif;color:var(--ink)}
.cap span{font:500 9.5px/1.25 Inter,sans-serif;color:var(--soft);text-align:right;opacity:.9}
.then{width:100%}
.now{margin-top:22px;opacity:calc(var(--n,0));transform:translateY(calc((1 - var(--n,0)) * 14px))}
.url{display:inline-block;margin-top:26px;font:500 22px/1 Fraunces,Georgia,serif;color:var(--ink);border-top:1px solid var(--accent);border-bottom:1px solid var(--accent);padding:12px 18px}
`;

// the old photograph first, then today's below it
function pairScene(id, { vp, then, now }) {
  const ratioThen = then.image.width / then.image.height, ratioNow = now.image.width / now.image.height;
  const w = 460;
  const hThen = Math.round(w / ratioThen);
  const hNowMax = 800 - hThen - 200;
  const hNow = Math.min(hNowMax, Math.round(w / ratioNow));
  const wNow = Math.round(hNow * ratioNow);
  return `<div class="scene" id="${id}"><div class="pair">
    <span class="small">Morges, hier et aujourd’hui</span><h2>${esc(vp.title.fr)}</h2>
    <div class="then"><div class="print" style="height:${hThen + 14}px"><img src="${dataUrl(then.image.src)}" alt=""></div>
      <div class="cap"><b>vers ${year(then)}</b><span>${esc(thenCredit(then))}</span></div></div>
    <div class="now" style="width:${wNow + 14}px"><div class="print" style="height:${hNow + 14}px"><img src="${dataUrl(now.image.src)}" alt=""></div>
      <div class="cap"><b>${year(now)}</b><span>Photo : ${esc(now.rights.credit)}</span></div></div>
  </div></div>`;
}

const SC = [
  { id: 'open', d: 3.6 },
  { id: 'p1', d: 6.2 },
  { id: 'p2', d: 6.2 },
  { id: 'ask', d: 4.6 },
  { id: 'how', d: 4.8 },
  { id: 'end', d: 3.2 },
];
const total = timeline(SC);
const body = `
  <div class="scene" id="open"><div class="center"><span class="small">Morges.info</span><div class="big serif">2027</div><div class="lead">commence avec vos photos</div></div></div>
  ${pairScene('p1', PAIRS[0])}
  ${pairScene('p2', PAIRS[1])}
  <div class="scene" id="ask"><div class="center"><div class="rule"></div><div class="lead" style="margin-top:22px;font-size:40px">Et en 2027 ?</div>
    <div class="txt">Une rue, une façade, le lac, un moment de vie : photographiez Morges cette année. Dans cent ans, ce sera l’ancienne photo.</div></div></div>
  <div class="scene" id="how"><div class="center"><span class="small">Envoyez-nous la vôtre</span>
    <div class="url">morges.info/contribuer</div>
    <div class="txt">Par e-mail, avec le lieu et la date. Après vérification et avec votre accord, elle rejoint la carte des photos, avec votre nom.</div></div></div>
  <div class="scene" id="end"><div class="center"><div class="rule"></div><div class="lead" style="margin-top:20px">Merci de faire vivre la mémoire de Morges</div></div></div>
  <script>const SCENES=${JSON.stringify(SC)};${SCENE_JS}
  window.frame=(t)=>{showScenes(t);for(const id of ['p1','p2']){const s=SCENES.find((x)=>x.id===id);const n=Math.min(1,Math.max(0,(t-s.start-1.8)/0.9));document.getElementById(id).style.setProperty('--n',1-Math.pow(1-n,3));}};window.frame(0);</script>`;

const out = path.join(OUT, 'reel-appel-photos-2027.mp4');
// the stills: each scene once everything is in
await renderVideo(page('hier', body, CSS), { duration: total, out, stills: SC.map((s) => s.start + s.d * 0.85) });

// the cover: the two photos of the débarcadère, one above the other, inside the grid's 3:4 area
const [deb] = PAIRS;
const coverCss = `${CSS}
.cv{position:absolute;left:46px;right:46px;top:140px;bottom:140px;display:flex;flex-direction:column;align-items:center;text-align:center}
.cv .big{font-size:96px;margin:14px 0 6px}.cv .lead{font-size:24px}
.cv .ph{width:100%;margin-top:20px}.cv .ph .print{margin-top:10px}
.cv .mark{font:600 20px/1 Fraunces,Georgia,serif;margin-top:auto}.cv .mark i{color:var(--accent);font-weight:500}.sig{display:none}`;
const coverH = (p, w) => Math.round(w / (p.image.width / p.image.height)) + 12;
await renderStill(page('hier', `<div class="cv"><span class="small">Appel à photos</span><div class="big serif">2027</div><div class="lead">vos photos de Morges</div>
  <div class="ph"><div class="print" style="height:${coverH(deb.then, 434)}px"><img src="${dataUrl(deb.then.image.src)}" alt=""></div>
  <div class="print" style="height:${coverH(deb.now, 434)}px"><img src="${dataUrl(deb.now.image.src)}" alt=""></div></div>
  <div class="mark">Morges<i>.info</i></div></div>`, coverCss), path.join(OUT, 'couverture-appel-photos-2027.png'));

const licences = [...new Set(PAIRS.map((p) => p.then.rights.licenceUrl))];
const caption = [
  'Morges en 2027 : et si c’était vous qui la photographiiez ? 📷',
  '',
  'Sur la carte de Morges.info, les photos anciennes retrouvent leur place, à l’endroit exact où elles ont été prises. Pour deux d’entre elles, une photo d’aujourd’hui est déjà venue s’ajouter : le débarcadère (vers 1909 et 2026) et le collège de Couvaloup (vers 1904 et 2026).',
  '',
  'Cette année, on aimerait en ajouter beaucoup d’autres. Une rue, une façade, le lac, un marché, un moment de vie : photographiez Morges en 2027 et envoyez-nous vos images par e-mail, avec le lieu et la date. Après vérification et avec votre accord, elles rejoindront la carte, à côté des photos anciennes du même endroit, avec votre nom. Seulement des photos que vous avez prises vous-même, merci !',
  '',
  '👉 morges.info/contribuer',
  '',
  'Dans cent ans, ce seront les photos anciennes.',
  '',
  `📷 Photos anciennes : ${PAIRS.map((p) => `${p.then.rights.credit} (${year(p.then)})`).join(', ')}, via notreHistoire.ch, CC BY-NC-ND 4.0, montrées telles quelles.`,
  ...licences.map((u) => `Licence : ${u}`),
  `Photos d’aujourd’hui : ${PAIRS.map((p) => p.now.rights.credit).join(', ')}, avec leur accord. Merci !`,
  '',
  '#Morges #MorgesInfo #Morges2027 #PhotoAncienne #Patrimoine #Vaud #AppelAPhotos',
].join('\n');
writeFileSync(path.join(OUT, 'legende.txt'), `${caption}\n`);
console.log(`${total.toFixed(1)} s → ${out}`);
