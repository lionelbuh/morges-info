/**
 * Shared pieces of the Instagram content of Morges.info (scripts/dossier.mjs): the three series' look,
 * fonts, French dates, and rendering of an HTML page into a video (Reel, 1080×1920) or an image (Story).
 *
 * One identity for every post: Fraunces for titles, Inter for text, the discreet signature
 * "Morges.info" at the foot, real photos only (never generated): the old photos and the businesses' photos
 * shown whole, the photos of today's Morges (scripts/insta/photos.mjs) cropped to fill the frame, with credit.
 * Each series has its own colours:
 *   aujourdhui  Morges aujourd'hui   (Tuesday)  night blue and gold
 *   commerces   Les commerces de Morges (Thursday) newsprint paper and editorial red
 *   hier        Morges, hier et aujourd'hui (Sunday) sepia and cream
 */
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, renameSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const W = 1080;
export const H = 1920;

export const SERIES = {
  aujourdhui: { name: 'Morges aujourd’hui', bg: '#12203a', bg2: '#1c3054', ink: '#f4efe4', soft: '#c9d3e4', accent: '#e7b74a', card: '#f4efe4', cardInk: '#1c1b19' },
  commerces: { name: 'Les commerces de Morges', bg: '#f3eee4', bg2: '#e9e2d5', ink: '#1c1b19', soft: '#57524a', accent: '#b3121a', card: '#fbf8f2', cardInk: '#1c1b19' },
  hier: { name: 'Morges, hier et aujourd’hui', bg: '#2a2118', bg2: '#3a2e22', ink: '#efe3c8', soft: '#d9c9a6', accent: '#c9a86a', card: '#efe3c8', cardInk: '#2a2118' },
};

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const utc = (iso) => new Date(`${iso}T12:00:00Z`);
export const weekdayOf = (iso) => utc(iso).getUTCDay();
export const addDays = (iso, n) => new Date(utc(iso).getTime() + n * 86400000).toISOString().slice(0, 10);
const dnum = (d) => (d === 1 ? '1er' : String(d));
/** "mardi 15 décembre" */
export function frDate(iso, { weekday = true } = {}) {
  const d = utc(iso);
  return `${weekday ? `${DAYS[d.getUTCDay()]} ` : ''}${dnum(d.getUTCDate())} ${MONTHS[d.getUTCMonth()]}`;
}
/** "MAR. 15 DÉC." for date chips */
export function chip(iso) {
  const d = utc(iso);
  return `${DAYS[d.getUTCDay()].slice(0, 3)}. ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()].slice(0, 3).replace('déc', 'déc').replace('fév', 'fév')}.`.toUpperCase();
}
/** A period: "du 2 au 20 décembre", "samedi 19 décembre" */
export function frPeriod(start, end) {
  if (!end || end === start) return frDate(start);
  const a = utc(start), b = utc(end);
  if (a.getUTCMonth() === b.getUTCMonth() && a.getUTCFullYear() === b.getUTCFullYear()) return `du ${dnum(a.getUTCDate())} au ${dnum(b.getUTCDate())} ${MONTHS[b.getUTCMonth()]}`;
  return `du ${dnum(a.getUTCDate())} ${MONTHS[a.getUTCMonth()]} au ${dnum(b.getUTCDate())} ${MONTHS[b.getUTCMonth()]}${a.getUTCFullYear() !== b.getUTCFullYear() ? ` ${b.getUTCFullYear()}` : ''}`;
}
/** Monday-based week number since 1970, the same rotation as scripts/reel.mjs */
export const weekNumber = (iso) => Math.floor((Math.floor(Date.parse(`${iso}T00:00:00Z`) / 86400000) + 3) / 7);

/** First sentences of a text, up to about `max` characters. */
export function short(text, max = 150) {
  const sentences = String(text).match(/[^.!?]+[.!?]+(\s|$)/g) || [text];
  let out = '';
  for (const s of sentences) {
    if ((out + s).length > max && out) break;
    out += s;
  }
  out = out.trim();
  if (out.length > max + 40) {
    const cut = out.slice(0, max);
    const at = Math.max(cut.lastIndexOf(', '), cut.lastIndexOf(' : '), cut.lastIndexOf(' ; '));
    out = at > max * 0.5 ? `${cut.slice(0, at).trim()}…` : `${cut.replace(/\s+\S*$/, '')}…`;
  }
  return out;
}

const fontData = (file) => readFileSync(path.join(ROOT, 'node_modules/@fontsource-variable/fraunces/files', file)).toString('base64');
let fontCss;
/** Fraunces (titles), embedded, Latin and Latin Extended (so that "Poznań" keeps its accent). */
export function fonts() {
  if (fontCss) return fontCss;
  const latin = 'U+0000-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2212';
  const ext = 'U+0100-024F,U+1E00-1EFF';
  fontCss = [
    ['normal', 'latin', latin], ['italic', 'latin', latin], ['normal', 'latin-ext', ext], ['italic', 'latin-ext', ext],
  ].map(([style, sub, range]) => `@font-face{font-family:Fraunces;font-style:${style};font-weight:100 900;unicode-range:${range};src:url(data:font/woff2;base64,${fontData(`fraunces-${sub}-opsz-${style}.woff2`)}) format('woff2')}`).join('\n');
  return fontCss;
}

/** A local image as a data URL (for the page rendered by Chromium). */
export function dataUrl(publicPath) {
  // a photo of the site (public/…) or of the Instagram library (assets/insta/…)
  const file = publicPath.startsWith('assets/') ? path.join(ROOT, publicPath) : path.join(ROOT, 'public', publicPath);
  const ext = path.extname(file).slice(1).replace('jpg', 'jpeg');
  return `data:image/${ext};base64,${readFileSync(file).toString('base64')}`;
}

/** The page skeleton every visual shares: 540×960 CSS pixels, rendered at 2× (1080×1920). */
export function page(style, body, css = '') {
  const s = SERIES[style];
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>
${fonts()}
:root{--bg:${s.bg};--bg2:${s.bg2};--ink:${s.ink};--soft:${s.soft};--accent:${s.accent};--card:${s.card};--card-ink:${s.cardInk}}
*{box-sizing:border-box}
html,body{margin:0;width:540px;height:960px;overflow:hidden;background:var(--bg);color:var(--ink);font-family:Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.serif{font-family:Fraunces,Georgia,serif}
.kick{display:inline-block;background:var(--accent);color:${style === 'commerces' ? '#fff' : '#1c1b19'};font:800 13px/1 Inter,sans-serif;letter-spacing:2px;text-transform:uppercase;padding:7px 11px;border-radius:4px}
.sig{position:absolute;left:0;right:0;bottom:26px;text-align:center;font:600 22px/1 Fraunces,Georgia,serif;color:var(--ink);opacity:.92;z-index:20}
.sig i{color:var(--accent);font-weight:500}
.scene{position:absolute;inset:0;opacity:0}
${css}
</style></head><body>${body}<div class="sig">Morges<i>.info</i></div></body></html>`;
}

async function browser() {
  const { chromium } = await import('playwright');
  // the cloud sessions have their Chromium here (as the e2e tests, playwright.config.js)
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH || (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
  return chromium.launch(executablePath ? { executablePath } : {});
}

/** One image (Story or carousel slide), 1080×1920 PNG. */
export async function renderStill(html, out) {
  const b = await browser();
  const p = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  await p.setContent(html, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: out });
  await b.close();
}

/**
 * A video: the page defines window.frame(t) (t in seconds), called before every captured frame.
 * stills: times (s) saved as PNG for checking. Music: a WAV file muxed under the video; without it, the video
 * stays silent (the music is then chosen in Instagram).
 */
export async function renderVideo(html, { duration, out, music, stills = [], fps = 25 }) {
  const b = await browser();
  const p = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  await p.setContent(html, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  const silent = out.replace(/\.mp4$/, '.silent.mp4');
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(fps), '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-r', String(fps), '-movflags', '+faststart', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
  const closed = new Promise((resolve, reject) => ff.on('close', (c) => (c ? reject(new Error(`ffmpeg exited with ${c}`)) : resolve())));
  const n = Math.round(duration * fps);
  const stillFrames = new Map(stills.map((s, i) => [Math.round(s * fps), i + 1]));
  for (let i = 0; i < n; i++) {
    await p.evaluate((t) => window.frame(t), i / fps);
    if (stillFrames.has(i)) await p.screenshot({ path: out.replace(/\.mp4$/, `.slide-${stillFrames.get(i)}.png`) });
    const buf = await p.screenshot({ type: 'jpeg', quality: 90 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await closed;
  await b.close();
  if (music) {
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', silent, '-i', music, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
    rmSync(silent);
  } else renameSync(silent, out);
}

/** Scene timing helper for pages: [{id, d}] → start times; and the JS that fades scenes in and out. */
export function timeline(scenes) {
  let acc = 0;
  for (const s of scenes) { s.start = acc; acc += s.d; }
  return acc;
}
export const SCENE_JS = `
const clamp=(x)=>Math.min(1,Math.max(0,x));
const ease=(x)=>{x=clamp(x);return 1-Math.pow(1-x,3)};
function showScenes(t){
  for(const s of SCENES){
    const el=document.getElementById(s.id); if(!el) continue;
    const a=s.start,z=s.start+s.d,last=s===SCENES[SCENES.length-1];
    const fin=clamp((t-a)/.45),fout=last?1:clamp((z-t)/.35);
    const o=t>=a&&t<z+(last?99:0)?Math.min(fin,fout):0;
    el.style.opacity=o;
    el.style.setProperty('--p',clamp((t-a)/s.d));
    el.style.setProperty('--in',ease(fin));
  }
}`;

/**
 * The Reel's cover (the image chosen as "Couverture" when posting). Everything stays inside the
 * central 3:4 area the profile grid shows (1080×1440), so nothing is cut there.
 */
export async function reelCover({ style, title, sub = '', photo = null, credit = '', extra = '', out }) {
  const css = `
.cv{position:absolute;left:34px;right:34px;top:150px;bottom:150px;display:flex;flex-direction:column;align-items:center;text-align:center}
.cv h1{font:600 44px/1.05 Fraunces,Georgia,serif;margin:16px 0 0}
.cv h1 i{color:var(--accent);font-weight:500}
.cv .sub{font:600 17px/1.35 Inter,sans-serif;color:var(--soft);margin-top:10px}
.cv .ph{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;margin:18px 0 22px}
.cv .ph img{max-width:96%;max-height:100%;object-fit:contain;background:#fbf8f2;padding:8px;box-shadow:0 14px 34px rgba(0,0,0,.35);transform:rotate(-1.5deg)}
.cv .x{flex:1;width:100%;display:flex;flex-direction:column;justify-content:center;gap:10px;margin:18px 0}
.cv .mark{font:600 24px/1 Fraunces,Georgia,serif}
.cv .mark i{color:var(--accent);font-weight:500}
.sig{display:none}`;
  const body = `<div class="cv"><span class="kick">${esc(SERIES[style].name)}</span><h1>${title}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}
    ${photo ? `<div class="ph"><img src="${dataUrl(photo)}" alt=""></div>${credit ? `<div style="font:500 10.5px/1.3 Inter,sans-serif;color:var(--soft);margin:-12px 0 14px">${esc(credit)}</div>` : ''}` : `<div class="x">${extra}</div>`}
    <div class="mark">Morges<i>.info</i></div></div>`;
  await renderStill(page(style, body, css), out);
}
