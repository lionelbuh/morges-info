/**
 * Reel « La Grand-Rue de Morges » (1080×1920, with the Morges.info music of "Les commerces de Morges"):
 * the real /grand-rue/ page, filmed frame by frame in a phone-sized window. The visitor's figure walks
 * along the shop windows, stops in front of a few, then goes into a shop; a title card opens the video,
 * an invitation to the page closes it. Nothing is drawn for the video: everything is the site itself
 * (illustrated façades, and in the windows the businesses' own photos, published with their agreement).
 *
 * Usage: npm run build && node scripts/reel-grandrue.mjs [YYYY-MM-DD]
 *   (the date gives the shops' order of that day; default: today in Morges)
 * Output in reels/out/grand-rue/<date>/: reel-grand-rue-<date>.mp4, couverture-grand-rue-<date>.png,
 * legende.txt and a few stills for checking. Needs ffmpeg.
 *
 * Time is under control: Playwright's clock drives the page's timers and animation frames, and every CSS
 * animation is set to the frame's time, so the walk is smooth whatever the speed of the machine.
 */
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { ROOT, page as cardPage, renderStill, esc } from './insta/common.mjs';
import { seriesMusic } from './insta/music.mjs';
import { todayInMorges } from '../src/data/events.js';

const day = process.argv[2] || todayInMorges();
const OUT = path.join(ROOT, 'reels', 'out', 'grand-rue', day);
mkdirSync(OUT, { recursive: true });
const FPS = 25;
const PORT = 4319;
const STOPS = 5; // shop windows the visitor stops at before going into the last one

// the site, as built
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { cwd: ROOT, stdio: 'ignore', detached: true });
const stop = () => { try { process.kill(-server.pid); } catch { /* already gone */ } };
process.on('exit', stop);
for (let i = 0; i < 60; i++) {
  try { await fetch(`http://localhost:${PORT}/grand-rue/`); break; } catch { await new Promise((r) => setTimeout(r, 250)); }
}

const { chromium } = await import('playwright');
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH || (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
const browser = await chromium.launch(executablePath ? { executablePath } : {});
const ctx = await browser.newContext({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2, reducedMotion: 'no-preference' });
const p = await ctx.newPage();
const start = new Date(`${day}T10:00:00+01:00`);
await p.clock.install({ time: start });
await p.goto(`http://localhost:${PORT}/grand-rue/`, { waitUntil: 'load' });
await p.evaluate(() => document.fonts.ready);
await p.clock.pauseAt(new Date(start.getTime() + 5000));
await p.click('#prom-enter');
await p.clock.runFor(200);
// the help bubble and the browser's own smooth glide stay out of the film
await p.addStyleTag({ content: '.prom-help{display:none!important} .pr-scroll{scroll-behavior:auto!important}' });

// where each shop stands (scroll position that puts its middle in the middle of the screen)
const shops = await p.evaluate(() => {
  const sc = document.querySelector('#promenade .pr-scroll');
  return [...document.querySelectorAll('#promenade .pr-shop')].map((b) => {
    const r = b.getBoundingClientRect(), s = sc.getBoundingClientRect();
    return { at: Math.round(sc.scrollLeft + r.left - s.left + r.width / 2 - sc.clientWidth / 2), name: b.getAttribute('aria-label').split(',')[0] };
  });
});

// the script: title card, the walk (glide, look), the last shop's door, its room, the invitation
const INTRO = 3.2, GLIDE = 1.7, LOOK = 1.25, ROOM = 4.6, END = 3.8;
const legs = [];
let t = INTRO;
for (let i = 0; i < STOPS; i++) {
  legs.push({ from: shops[i].at, to: shops[i + 1].at, t0: t, t1: t + GLIDE });
  t += GLIDE + LOOK;
}
const enterAt = t - LOOK * 0.4;
const roomAt = enterAt + 0.9;
const endAt = roomAt + ROOM;
const total = endAt + END;
const inside = shops[STOPS];
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const scrollAt = (s) => {
  let x = shops[0].at;
  for (const l of legs) if (s >= l.t0) x = s >= l.t1 ? l.to : l.from + (l.to - l.from) * ease((s - l.t0) / (l.t1 - l.t0));
  return Math.round(x);
};

// the cards over the page (Fraunces from the site's own fonts)
await p.evaluate(({ title, sub, end, url }) => {
  const box = document.createElement('div');
  box.innerHTML = `<style>
  .rl{position:fixed;inset:0;z-index:5000;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 34px;pointer-events:none;opacity:0}
  .rl-in{background:linear-gradient(180deg,rgba(20,24,30,.78),rgba(20,24,30,.35) 60%,rgba(20,24,30,0))}
  .rl-end{background:#f3eee4;color:#1c1b19}
  .rl .k{display:inline-block;background:#b3121a;color:#fff;font:800 13px/1 Inter,system-ui,sans-serif;letter-spacing:2px;text-transform:uppercase;padding:7px 11px;border-radius:4px}
  .rl h1{font:600 48px/1.04 Fraunces,Georgia,serif;margin:18px 0 0;color:#fbf6ea}
  .rl h1 i{color:#f2c14e;font-weight:500}
  .rl-end h1{color:#1c1b19}.rl-end h1 i{color:#b3121a}
  .rl p{font:600 19px/1.4 Inter,system-ui,sans-serif;margin:14px 0 0;color:#efe6d2}
  .rl-end p{color:#57524a}
  .rl .u{display:inline-block;background:#1c1b19;color:#fff;font:800 19px/1 Inter,system-ui,sans-serif;padding:15px 20px;border-radius:40px;margin-top:26px}
  .rl .m{position:absolute;bottom:34px;left:0;right:0;font:600 22px/1 Fraunces,Georgia,serif}.rl .m i{color:#b3121a;font-weight:500}
  .rl-in{justify-content:flex-start;padding-top:120px}
  </style>
  <div class="rl rl-in" id="rl-in"><span class="k">Nouveau sur Morges.info</span><h1>${title}</h1><p>${sub}</p></div>
  <div class="rl rl-end" id="rl-end"><span class="k">Les commerces de Morges</span><h1>${end}</h1><div class="u">${url}</div><div class="m">Morges<i>.info</i></div></div>`;
  document.body.appendChild(box);
}, {
  title: 'Promenez-vous dans<br><i>la Grand-Rue</i>',
  sub: 'Les commerces de Morges, vitrine après vitrine',
  end: 'Entrez dans<br><i>les boutiques</i>',
  url: 'morges.info/grand-rue',
});

// every CSS animation follows the film's clock, from the frame it appeared in
const silent = path.join(OUT, 'silent.mp4');
const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(FPS), '-i', '-',
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '19', '-r', String(FPS), '-movflags', '+faststart', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
const closed = new Promise((resolve, reject) => ff.on('close', (c) => (c ? reject(new Error(`ffmpeg exited with ${c}`)) : resolve())));
const stills = new Map([[1.5, 'titre'], [legs[1].t1 + 0.6, 'rue'], [legs[3].t0 + 0.8, 'marche'], [roomAt + 2.5, 'boutique'], [endAt + 2, 'fin']].map(([s, n]) => [Math.round(s * FPS), n]));
const n = Math.round(total * FPS);
let entered = false, left = false;
for (let i = 0; i < n; i++) {
  const s = i / FPS;
  if (!left && s >= endAt) {
    left = true; // back in the street, under the invitation (an open room would stay above every card)
    await p.evaluate(() => document.getElementById('shop-room').close());
  }
  if (!entered && s >= enterAt) {
    entered = true;
    await p.click('#prom-card [data-shop]'); // the card's « Entrer dans la boutique »: through the door
  }
  await p.evaluate(({ x, s, intro, end }) => {
    const sc = document.querySelector('#promenade .pr-scroll');
    if (x != null) sc.scrollLeft = x;
    window.__seen = window.__seen || new WeakMap();
    for (const a of document.getAnimations()) {
      if (!window.__seen.has(a)) window.__seen.set(a, s);
      a.pause();
      a.currentTime = (s - window.__seen.get(a)) * 1000;
    }
    document.getElementById('rl-in').style.opacity = intro;
    document.getElementById('rl-end').style.opacity = end;
  }, {
    x: entered ? null : scrollAt(s),
    s,
    intro: Math.max(0, Math.min(1, (INTRO - s) / 0.5)),
    end: Math.max(0, Math.min(1, (s - endAt) / 0.5)),
  });
  await p.clock.runFor(1000 / FPS);
  const name = stills.get(i);
  if (name) await p.screenshot({ path: path.join(OUT, `image-${name}.png`) });
  const buf = await p.screenshot({ type: 'jpeg', quality: 90 });
  if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
}
ff.stdin.end();
await closed;

// the cover: the street seen in the film, whole, under the title
const still = readFileSync(path.join(OUT, 'image-rue.png')).toString('base64');
const coverCss = `.cv{position:absolute;left:34px;right:34px;top:150px;bottom:150px;display:flex;flex-direction:column;align-items:center;text-align:center}
.cv h1{font:600 44px/1.05 Fraunces,Georgia,serif;margin:16px 0 0}.cv h1 i{color:var(--accent);font-weight:500}
.cv .sub{font:600 17px/1.35 Inter,sans-serif;color:var(--soft);margin-top:10px}
.cv .ph{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;margin:18px 0 22px}
.cv .ph img{max-width:96%;max-height:100%;object-fit:contain;background:#fbf8f2;padding:8px;box-shadow:0 14px 34px rgba(0,0,0,.35);transform:rotate(-1.5deg)}
.cv .mark{font:600 24px/1 Fraunces,Georgia,serif}.cv .mark i{color:var(--accent);font-weight:500}.sig{display:none}`;
const cover = path.join(OUT, `couverture-grand-rue-${day}.png`);
await renderStill(cardPage('commerces', `<div class="cv"><span class="kick">Nouveau sur Morges.info</span><h1>La Grand-Rue<br><i>de Morges</i></h1>
  <div class="sub">${esc('Promenez-vous de vitrine en vitrine')}</div><div class="ph"><img src="data:image/png;base64,${still}" alt=""></div>
  <div class="mark">Morges<i>.info</i></div></div>`, coverCss), cover);

await browser.close();
stop();

const wav = path.join(OUT, 'musique.wav');
seriesMusic('warm', total, wav);
const mp4 = path.join(OUT, `reel-grand-rue-${day}.mp4`);
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', silent, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', mp4]);
rmSync(silent);
rmSync(wav);

const caption = [
  'Nouveau sur Morges.info : la Grand-Rue 🏡',
  '',
  'Promenez-vous dans une Grand-Rue dessinée, inspirée du centre historique de Morges : chaque commerce présenté sur Morges.info y a sa vitrine, avec ses propres photos.',
  '',
  'Touchez une vitrine pour entrer dans la boutique : ses services, ses horaires, ses contacts. Et chaque jour, les commerces changent de maison 😉',
  '',
  '👉 morges.info/grand-rue',
  '',
  'Vous avez un commerce à Morges ? La fiche est gratuite : écrivez-nous.',
  '',
  '#Morges #MorgesInfo #GrandRue #CommercesDeMorges #CommerceLocal #Vaud #LacLéman #Suisse',
].join('\n');
writeFileSync(path.join(OUT, 'legende.txt'), `${caption}\n`);
console.log(mp4);
console.log(`${total.toFixed(1)} s · ${STOPS} vitrines (${shops.slice(1, STOPS + 1).map((x) => x.name).join(', ')}), puis entrée chez ${inside.name}`);
