/**
 * The day's Instagram content folder of Morges.info, ready to publish: the Reel or the Story, its
 * caption (real line breaks), hashtags, accounts to mention or invite, the message to the business, the
 * links, and the suggested time. Three Reels a week, Stories on the other days:
 *   Mon  Story   relay of Sunday's old photo, link to the photo map
 *   Tue  Reel    Morges aujourd'hui: the coming events of the site's calendar (+ Story with the link)
 *   Wed  Story   this week in Morges (calendar)
 *   Thu  Reel    Les commerces de Morges: one listed business, in turn (+ DM and collaboration)
 *   Fri  Story   this weekend in Morges (calendar)
 *   Sat  Story   relay of Thursday's business
 *   Sun  Reel    Morges, hier et aujourd'hui: an old public-domain photo (scripts/reel-film.mjs)
 * The Advent calendar Story (scripts/story.mjs) goes on as before, 1–24 December.
 *
 * Usage: node scripts/dossier.mjs [YYYY-MM-DD]  (the publication day; default: tomorrow in Morges)
 * Output in reels/out/dossiers/<date>/ (git-ignored): dossier.md and the media files. Needs ffmpeg and Chromium.
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { todayInMorges } from '../src/data/events.js';
import { ADVENT_DOORS, ADVENT_YEAR } from '../src/data/advent.js';
import { addDays, esc, frDate, frPeriod, reelCover, ROOT, SERIES, short, weekdayOf } from './insta/common.mjs';
import { agendaReel, agendaStory, selectEvents } from './insta/agenda.mjs';
import { photoCaptionLines, photoCredit } from './insta/photos.mjs';
import { businessOfWeek, businessReel, businessStory, categoryLabel, dm, ficheUrl, instagramOf, NOT_PUBLISHED, ROTATION } from './insta/business.mjs';
import { creditOf, heritageOfWeek, heritageStory, licenceUrlOf, mapUrl, untouched, whenOf } from './insta/heritage.mjs';

const day = process.argv[2] || addDays(todayInMorges(), 1);
const wd = weekdayOf(day);
const OUT = path.join(ROOT, 'reels', 'out', 'dossiers', day);
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const DAY = frDate(day);

/** Suggested time in Morges, and the same moment in California (where the account is run from). */
function when(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  // Morges is UTC+1 in winter, UTC+2 in summer; find the UTC instant whose Zurich wall time is hh:mm
  let utc = Date.parse(`${day}T${hhmm}:00Z`) - 3600000;
  const zh = (ms) => new Intl.DateTimeFormat('fr-CH', { timeZone: 'Europe/Zurich', hour: '2-digit', minute: '2-digit', hour12: false }).format(ms);
  if (zh(utc) !== `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`) utc -= 3600000;
  const ca = new Intl.DateTimeFormat('fr-CH', { timeZone: 'America/Los_Angeles', weekday: 'long', hour: '2-digit', minute: '2-digit', hour12: false }).format(utc);
  return `${cap(DAY)} à ${hhmm.replace(':', ' h ')} à Morges (${ca.replace(':', ' h ')} en Californie)`;
}

const block = (text) => `\`\`\`text\n${text}\n\`\`\``;
const md = [];
const files = [];
const add = (...lines) => md.push(...lines);

const HASH = {
  aujourdhui: '#Morges #MorgesInfo #AgendaMorges #Vaud #LacLéman #QueFaireAMorges',
  commerces: '#Morges #MorgesInfo #CommerceLocal #ShopLocal #Vaud #AchetezLocal',
  hier: '#Morges #MorgesInfo #MorgesHier #PhotoAncienne #Patrimoine #Vaud',
};

function header(kind, series, hhmm, goal) {
  add(`# Instagram Morges.info · ${cap(DAY)}`, '', `**${kind}** · série « ${SERIES[series].name} »`, '', `**À publier :** ${when(hhmm)}`, '', `**Objectif :** ${goal}`, '');
}

function eventLines(events) {
  return events.map((e) => `• ${e.title}\n${cap(e.when)}${e.place ? `, ${e.place}` : ''}`).join('\n\n');
}

function checks(events) {
  add('## Vérification des événements', '', 'Tous viennent du calendrier de Morges.info. Revérifiez la source juste avant de publier (date, heure, annulation éventuelle) :', '');
  for (const e of events) add(`- **${e.title}** (${e.when}${e.place ? `, ${e.place}` : ''}) · vérifié le ${e.lastVerified} · ${e.sources.map((s) => `[${s.label}](${s.url})`).join(' · ')} · sur le site : ${e.url}`);
  add('', 'Organisateurs : aucun compte Instagram n’est confirmé dans nos données. Ne taguez un lieu ou un organisateur qu’après avoir vérifié son compte officiel.', '');
}

const adventNote = () => {
  const [y, m, d] = day.split('-').map(Number);
  if (y === ADVENT_YEAR && m === 12 && ADVENT_DOORS.some((x) => x.day === d)) add('', `> Le même jour : la story du calendrier de l’Avent (case ${d}) est envoyée à part, comme d’habitude.`, '');
};

async function tuesday() {
  const to = addDays(day, 6);
  const events = selectEvents(day, to, 5);
  if (!events.length) throw new Error(`No verified event between ${day} and ${to}`);
  header('Reel', 'aujourdhui', '18:30', 'donner envie d’ouvrir le calendrier complet de Morges.info.');
  const reel = path.join(OUT, `reel-morges-aujourdhui-${day}.mp4`);
  const { scenes, total, photos } = await agendaReel({ from: day, to, events, out: reel });
  files.push(reel);
  const cover = path.join(OUT, `couverture-morges-aujourdhui-${day}.png`);
  const items = events.slice(0, 4).map((e) => `<div style="background:var(--card);color:var(--card-ink);border-radius:10px;padding:10px 14px;text-align:left"><div style="font:800 11px/1.2 Inter,sans-serif;letter-spacing:1px;text-transform:uppercase;color:#b3121a">${esc(e.whenShort)}${e.time ? ` · ${esc(e.time)}` : ''}</div><div style="font:600 18px/1.2 Fraunces,Georgia,serif;margin-top:3px">${esc(e.title)}</div></div>`).join('');
  // the cover shows the Reel's first photo, whole (the event list when there is none)
  await reelCover({ style: 'aujourdhui', title: 'Que faire à Morges<br><i>cette semaine ?</i>', sub: esc(frPeriod(day, to)), photo: photos[0] ? photos[0].file : null, credit: photos[0] ? photoCredit(photos[0]).replace(', recadrée', '') : '', extra: items, out: cover });
  files.push(cover);
  const story = path.join(OUT, `story-calendrier-${day}.png`);
  await agendaStory({ kicker: 'Morges aujourd’hui', title: 'Cette semaine<br><i>à Morges</i>', events, out: story, seed: day });
  files.push(story);
  add('## Concept', '', `Les rendez-vous de la semaine (${frPeriod(day, to)}), un par un, puis le calendrier qui se remplit. Tout est tiré du calendrier vérifié de Morges.info : aucun événement inventé.`, '');
  add('## Déroulé scène par scène', '', '| Scène | Durée | Texte à l’écran |', '|---|---|---|');
  add(`| Couverture | ${scenes[0].d.toFixed(1)} s | « Morges aujourd’hui » · **À Morges ces prochains jours** · ${frPeriod(day, to)} : ${events.length} rendez-vous |`);
  events.forEach((e, i) => add(`| ${i + 1}. ${e.title} | ${scenes[i + 1].d.toFixed(1)} s | ${e.whenShort}${e.time ? ` · ${e.time}` : ''} · **${e.title}** · ${e.place} · « ${e.line} » |`));
  add(`| Calendrier | 3.6 s | **Et bien d’autres rendez-vous** · jour par jour, vérifiés et sourcés (grille des 14 prochains jours, jours avec événement en or) |`);
  add(`| Fin | 3.8 s | **Que faire à Morges ?** · morges.info/vie-locale |`, '');
  add('## Montage', '', `Durée ${total.toFixed(1)} s, 1080×1920. Chaque rendez-vous sur une vraie photo de son lieu (ou, à défaut, de Morges), en lent zoom, crédit dans le coin : ${photos.map((p) => p.shows).join(' · ') || 'aucune photo'}. Fondus enchaînés courts, cartes qui montent légèrement. Musique : électro-pop originale de Morges.info (118 BPM, ouverture et fin sur le logo sonore), déjà dans la vidéo. Couverture du Reel : le fichier « couverture ».`, '');
  const caption = [
    'Que faire à Morges ces prochains jours ? 📅',
    '',
    `Voici ${events.length} rendez-vous repérés dans le calendrier de Morges.info :`,
    '',
    eventLines(events),
    '',
    'Et ce n’est qu’une partie : concerts, marchés, expositions, ateliers… tout est dans le calendrier, jour par jour, avec les horaires et les sources.',
    '',
    '👉 morges.info/vie-locale (lien en bio)',
    '',
    'Vous organisez un événement à Morges ? Écrivez-nous, on l’ajoute.',
    '',
    ...(photos.length ? [...photoCaptionLines(photos), ''] : []),
    HASH.aujourdhui,
  ].join('\n');
  add('## Caption (prête à copier)', '', block(caption), '');
  add('## Story du jour', '', `Fichier : \`${path.basename(story)}\`. Publiez-la une heure après le Reel. Ajoutez l’autocollant **Lien** sous la phrase « Tout le calendrier sur morges.info ↓ » :`, '', block('https://morges.info/vie-locale/'), '', 'Texte du lien : « Le calendrier ». Vous pouvez aussi repartager le Reel en story.', '');
  add('## Comptes à mentionner', '', 'Aucun commerce concerné. Ne taguez pas les organisateurs sans avoir vérifié leur compte officiel.', '');
  checks(events);
}

async function thursday() {
  const b = businessOfWeek(day);
  const ig = instagramOf(b);
  header('Reel', 'commerces', '18:30', `faire connaître ${b.name} et amener vers sa fiche Morges.info ; que le commerce le partage.`);
  const reel = path.join(OUT, `reel-commerce-${b.id}-${day}.mp4`);
  const { scenes, total, photos, lines, places } = await businessReel(b, reel, day);
  files.push(reel);
  const cover = path.join(OUT, `couverture-commerce-${b.id}-${day}.png`);
  await reelCover({ style: 'commerces', title: `<i>${esc(b.name)}</i>`, sub: esc(categoryLabel(b)), photo: b.photos[0].src, out: cover });
  files.push(cover);
  add('## Concept', '', `Un commerce de Morges par semaine, à tour de rôle (${ROTATION.indexOf(b) + 1}/${ROTATION.length}). Ses vraies photos, celles de sa fiche, et ses propres mots : sa boutique, ce qu’il propose, où le trouver.`, '');
  add('## Déroulé scène par scène', '', '| Scène | Durée | À l’écran |', '|---|---|---|');
  add(`| Couverture | ${scenes[0].d.toFixed(1)} s | « Les commerces de Morges » · **${b.name}** · ${categoryLabel(b)} · photo 1 |`);
  scenes.slice(1, -2).forEach((s, i) => add(`| Photo ${i + 2} | ${s.d.toFixed(1)} s | **${(lines[i] || lines[0]).title}** · « ${(lines[i] || lines[0]).text} » |`));
  add(`| Où le trouver | 4 s | ${b.address || 'adresse sur la fiche'} · horaires · ${ig ? ig.handle : '(pas de compte Instagram confirmé)'} |`);
  add(`| Fin | 3.8 s | **Allez découvrir ${b.name}** · morges.info/commerces/${b.id} |`, '');
  add('## Montage', '', `Durée ${total.toFixed(1)} s, 1080×1920. Photos entières (jamais recadrées), en tirage blanc légèrement incliné, léger zoom lent ; fondus courts. **Sans musique** : au moment de publier, ajoutez un son de la bibliothèque Instagram (bouton « Musique »).`, '');
  add(`Photos utilisées : ${photos.map((p) => `\`${p.src}\``).join(', ')} · ${photos[0].licence || ''}`, '');
  if (places.length) add(`Photos de Morges (adresse et fin, recadrées, crédit dans le coin) : ${places.map((p) => `${p.shows} (${photoCredit(p).replace('Photo : ', '')})`).join(' · ')}`, '');
  const hooks = [`Connaissez-vous ${b.name} ? ✨`, `Cette semaine, on pousse la porte de ${b.name}.`, `Un commerce de Morges à découvrir : ${b.name} 🛍️`];
  const hook = hooks[ROTATION.indexOf(b) % hooks.length];
  const caption = [
    hook,
    '',
    `${short(b.description.fr, 220)}`,
    ...(b.about && b.about.fr ? ['', short(b.about.fr, 240)] : []),
    '',
    ...(b.address ? [`📍 ${b.address.replace(', 1110 Morges', ', Morges')}`, ''] : []),
    ig ? `Sur Instagram : ${ig.handle}` : '',
    ...(ig ? [''] : []),
    `Photos, horaires et contact sur sa fiche Morges.info 👉 morges.info/commerces/${b.id}`,
    '',
    'Chaque jeudi, un commerce de Morges à l’honneur. Lequel aimeriez-vous voir la semaine prochaine ?',
    '',
    ...(places.length ? [`📷 Photos du commerce : ${photos[0].credit || b.name}. Vues de Morges :`, ...photoCaptionLines(places).map((l, i) => (i ? l : l.replace(/^📷 Photos? : /, ''))), ''] : []),
    HASH.commerces,
  ].filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n');
  add('## Caption (prête à copier)', '', block(caption), '');
  add('## Le commerçant', '', `- **Commerce :** ${b.name}`, `- **Fiche Morges.info :** ${ficheUrl(b)}`);
  if (ig) {
    add(`- **Instagram :** ${ig.url} (compte inscrit sur la fiche, vérifiée le ${b.lastVerified})`, `- **Mention dans la caption :** ${ig.handle}`,
      `- **Collaboration :** invitez ${ig.handle} comme **collaborateur** du Reel (Publier → Taguer des personnes → Inviter un collaborateur). S’il accepte, le Reel paraît aussi sur son profil.`);
  } else {
    add('- **Instagram :** ⚠️ aucun compte confirmé. Ne taguez personne ; demandez-lui son compte (le DM ci-dessous peut partir par e-mail ou Facebook).');
  }
  add(`- **Contact :** ${[b.email, b.phone].filter(Boolean).join(' · ') || 'voir la fiche'}`, '');
  add('**DM prêt à envoyer (la veille ou le matin de la publication) :**', '', block(dm(b, frDate(day))), '');
  add('> Photos : publiées sur Morges.info avec l’accord du commerce. Le DM lui laisse la possibilité d’en changer avant la publication.', '');
  const next = [7, 14, 21].map((n) => businessOfWeek(addDays(day, n)).name);
  add('## Les jeudis suivants', '', `${next.map((n, i) => `${frDate(addDays(day, 7 * (i + 1)), { weekday: false })} : ${n}`).join(' · ')}. Pensez à les prévenir à l’avance.`, '');
}

async function sunday() {
  const { vp, photo } = heritageOfWeek(day);
  header('Reel', 'hier', '10:30', 'faire découvrir une photo ancienne et amener vers la carte des photos ; récolter des photos d’aujourd’hui.');
  execFileSync('node', [path.join(ROOT, 'scripts', 'reel-film.mjs'), day], { stdio: 'inherit' });
  const src = path.join(ROOT, 'reels', 'out', day);
  const reel = path.join(OUT, `reel-hier-${vp.id}-${day}.mp4`);
  copyFileSync(path.join(src, `morges-info-${day}.mp4`), reel);
  files.push(reel);
  const cover = path.join(OUT, `couverture-hier-${vp.id}-${day}.png`);
  await reelCover({ style: 'hier', title: `${esc(vp.title.fr)}<br><i>${esc(whenOf(photo))}</i>`, sub: 'Et aujourd’hui ?', photo: photo.image.src, out: cover });
  files.push(cover);
  for (const f of readdirSync(src).filter((x) => /^slide-\d+\.png$/.test(x))) copyFileSync(path.join(src, f), path.join(OUT, `reel-hier-${f}`));
  add('## Concept', '', `Une photo ancienne de la carte, ${whenOf(photo)} : ${vp.title.fr}. Raconté en petit film muet (amorce, carton-titre, photo entière, intertitres), puis « Et aujourd’hui ? » qui renvoie vers la carte.`, '');
  add('## Déroulé', '', '| Scène | À l’écran |', '|---|---|', '| Amorce et ouverture à l’iris | compte à rebours, Gaston |', `| Carton-titre | **${vp.title.fr}** · ${whenOf(photo)} |`, `| Photo | la photo entière, ${untouched(photo) ? 'telle quelle (ni teinte ni zoom)' : 'lent zoom'} · Photo : ${creditOf(photo, { tinted: !untouched(photo) })} |`, `| Intertitres | « ${(photo.caption || vp.title).fr} » |`, '| Et aujourd’hui ? | passage à la couleur, invitation à comparer sur la carte |', '| Fin | Morges.info |', '');
  add('## Montage', '', 'Environ 25–30 s, 1080×1920. Musique : valse au piano originale avec le cliquetis du projecteur, déjà dans la vidéo.', '');
  const caption = [
    `Morges, ${whenOf(photo)}. 📸`,
    '',
    vp.title.fr,
    '',
    (photo.caption || vp.title).fr,
    '',
    'Et aujourd’hui ? Si vous passez par là, prenez la même vue et envoyez-la-nous : nous la placerons à côté de l’ancienne, sur la carte.',
    '',
    `🗺️ Cette photo et toutes les autres, à l’endroit exact où elles ont été prises : morges.info/carte`,
    '',
    `Photo : ${creditOf(photo, { tinted: !untouched(photo) })}${licenceUrlOf(photo) ? `\n${licenceUrlOf(photo)}` : ''}`,
    '',
    HASH.hier,
  ].join('\n');
  add('## Caption (prête à copier)', '', block(caption), '');
  add('## Liens', '', `- La photo sur la carte : ${mapUrl(vp)}`, '- La carte : https://morges.info/carte/#photos', '- Envoyer une photo : https://morges.info/contribuer/', '');
  const rights = photo.rights.status === 'public-domain' ? `Photo du domaine public (${photo.rights.licence}, ${photo.rights.credit}).`
    : untouched(photo) ? `Photo sous licence ${photo.rights.licence} (${photo.rights.credit}, notreHistoire.ch) : usage non commercial, montrée telle quelle (ni teinte, ni recadrage, ni zoom), avec le crédit et la licence (${photo.rights.licenceUrl}) ; gardez la ligne « Photo » de la légende telle quelle et n’ajoutez ni filtre ni recadrage dans Instagram.`
    : licenceUrlOf(photo) ? `Photo sous licence libre ${photo.rights.licence} (${photo.rights.credit}) : réutilisation permise avec le crédit, la licence (${photo.rights.licenceUrl}) et la mention de la teinte ajoutée ; gardez la ligne « Photo » de la légende telle quelle.`
      : `Photo publiée avec l’accord écrit de ${photo.rights.holder || photo.rights.credit} (${photo.rights.social.date}).`;
  add('## Droits', '', rights, '');
}

async function storyDay() {
  if (wd === 1) {
    const h = heritageOfWeek(addDays(day, -1));
    header('Story', 'hier', '08:30', 'relayer le Reel de dimanche et amener vers la carte des photos.');
    const f = path.join(OUT, `story-hier-${day}.png`);
    await heritageStory(h, f);
    files.push(f);
    add('## Contenu', '', `La photo de dimanche (${h.vp.title.fr}, ${whenOf(h.photo)}) et la question « Et aujourd’hui, ça ressemble à quoi ? ».`, '');
    add('## À ajouter dans Instagram', '', '- Autocollant **Lien** en bas de l’image, vers :', '', block(mapUrl(h.vp)), '', '- Texte du lien : « Voir sur la carte ».', '- Option : un autocollant **Sondage** « Vous reconnaissez l’endroit ? Oui / Pas du tout ».', '');
  } else if (wd === 3 || wd === 5) {
    const weekend = wd === 5;
    const to = weekend ? addDays(day, 2) : addDays(day, 4);
    const events = selectEvents(day, to, 5);
    const title = weekend ? 'Ce week-end<br><i>à Morges</i>' : 'À ne pas manquer<br><i>cette semaine</i>';
    header('Story', 'aujourdhui', weekend ? '17:00' : '08:30', 'rappeler le calendrier et donner une idée de sortie, avec un lien direct.');
    if (!events.length) {
      add('Aucun événement vérifié dans le calendrier pour cette période : pas de story calendrier aujourd’hui. Repartagez plutôt le dernier Reel.', '');
      return;
    }
    const f = path.join(OUT, `story-calendrier-${day}.png`);
    await agendaStory({ kicker: 'Morges aujourd’hui', title, events, out: f, seed: day });
    files.push(f);
    add('## Contenu', '', `${events.length} rendez-vous ${weekend ? 'du week-end' : 'des prochains jours'} (${frPeriod(day, to)}), tirés du calendrier :`, '', ...events.map((e) => `- ${e.title} · ${e.when}${e.place ? ` · ${e.place}` : ''}`), '');
    add('## À ajouter dans Instagram', '', '- Autocollant **Lien** sous « Tout le calendrier sur morges.info ↓ », vers :', '', block('https://morges.info/vie-locale/'), '', '- Texte du lien : « Le calendrier ».', '');
    checks(events);
  } else if (wd === 6 && NOT_PUBLISHED.includes(addDays(day, -2))) {
    // no Reel on Thursday: nothing to relay, the business keeps its place for the next Thursday
    header('Story', 'commerces', '09:30', 'rien à relayer cette semaine.');
    add(`Pas de Reel commerce jeudi ${frDate(addDays(day, -2), { weekday: false })} : **pas de story aujourd’hui**. ${businessOfWeek(addDays(day, 5)).name} passe jeudi prochain.`, '');
  } else if (wd === 6) {
    const b = businessOfWeek(addDays(day, -2));
    const ig = instagramOf(b);
    header('Story', 'commerces', '09:30', `relayer le Reel de jeudi sur ${b.name}.`);
    const f = path.join(OUT, `story-commerce-${b.id}-${day}.png`);
    await businessStory(b, f, day);
    files.push(f);
    add('## À ajouter dans Instagram', '', ig ? `- Autocollant **Mention** : ${ig.handle}` : '- ⚠️ Pas de compte Instagram confirmé : pas de mention.', '- Autocollant **Lien** vers la fiche :', '', block(ficheUrl(b)), '', `- Texte du lien : « ${b.name} »`, '- Ou repartagez directement le Reel de jeudi en story.', '');
  }
}

if (wd === 2) await tuesday();
else if (wd === 4) await thursday();
else if (wd === 0) await sunday();
else await storyDay();
adventNote();

// what comes next, so that nothing is improvised
const ahead = [];
for (let i = 1; i <= 7; i++) {
  const d = addDays(day, i), w = weekdayOf(d);
  const label = cap(frDate(d));
  if (w === 2) ahead.push(`${label} : Reel « Morges aujourd’hui » (${selectEvents(d, addDays(d, 6), 5).length} événements vérifiés dans le calendrier)`);
  if (w === 4) ahead.push(`${label} : Reel « Les commerces de Morges » : ${businessOfWeek(d).name} (${instagramOf(businessOfWeek(d))?.handle || 'pas de compte Instagram confirmé'})`);
  if (w === 0) ahead.push(`${label} : Reel « Morges, hier et aujourd’hui » : ${heritageOfWeek(d).vp.title.fr}, ${whenOf(heritageOfWeek(d).photo)}`);
}
add('## La semaine qui vient', '', ...ahead.map((a) => `- ${a}`), '');
const coverFile = files.find((f) => path.basename(f).startsWith('couverture-'));
if (coverFile) add('## Couverture du Reel', '', `\`${path.basename(coverFile)}\` : au moment de publier, « Modifier la couverture » → « Ajouter depuis la pellicule ». Tout le texte tient dans le cadre 3:4 de la grille du profil.`, '');
add('---', '', `Fichiers : ${files.map((f) => `\`${path.basename(f)}\``).join(', ')}`);

writeFileSync(path.join(OUT, 'dossier.md'), `${md.join('\n')}\n`);
for (const f of files) if (!existsSync(f)) throw new Error(`missing ${f}`);
console.log(path.join(OUT, 'dossier.md'));
for (const f of files) console.log(f);
