/**
 * Advent calendar 2026 (/calendrier-avent/): one door a day from 1 to 24 December, each opening on
 * something already published and verified on the site (an old photo, a place, a story, a business,
 * the Christmas market). Only the short hook of each door is written here; titles, texts, photos and
 * credits come from the site's data, so they stay in step with it and with its sources.
 *
 * kind: open | event | photo | place | story | business | discover | christmas
 * ref:  the id of the event, viewpoint, place, story, business or Découvrir theme
 */
import { getPlace } from './places.js';
import { getViewpoint, shownPhotos } from './viewpoints.js';
import { STORIES } from './stories.js';
import { editorialSelection } from './businesses.js';
import { EVENTS } from './events.js';
import { DISCOVER_THEMES } from './discover.js';

export const ADVENT_YEAR = 2026;

/** The home page announces the calendar from this day, and until Christmas. */
export const ADVENT_TEASER_FROM = `${ADVENT_YEAR}-11-25`;
export const ADVENT_LAST = `${ADVENT_YEAR}-12-24`;

/** Businesses that joined the site once every door was taken: they wait for next year's calendar. */
export const ADVENT_LATE_ARRIVALS = ['matignon-morges', 'jouets-au-petit-bois', 'le-petit-manoir', 'flair-and-co', 'dolce-italia'];

export const ADVENT_DOORS = [
  {
    day: 1,
    kind: 'open',
    hook: {
      fr: 'Coucou, c’est Gaston ! Jusqu’à Noël, une case s’ouvre chaque jour : photos d’autrefois, lieux, histoires et bonnes adresses de Morges.',
      en: 'Hello, it’s Gaston! Until Christmas, a door opens every day: old photos, places, stories and good addresses in Morges.',
      de: 'Hallo, hier ist Gaston! Bis Weihnachten öffnet sich jeden Tag ein Türchen: alte Fotos, Orte, Geschichten und gute Adressen in Morges.',
      it: 'Ciao, sono Gaston! Fino a Natale si apre una casella al giorno: foto d’epoca, luoghi, storie e buoni indirizzi di Morges.',
    },
  },
  {
    day: 2,
    kind: 'event',
    ref: 'marche-de-noel-2026',
    hook: {
      fr: 'C’est parti : le Marché de Noël ouvre aujourd’hui autour du Château !',
      en: 'Here we go: the Christmas Market opens today around the Castle!',
      de: 'Es geht los: Heute öffnet der Weihnachtsmarkt rund um das Schloss!',
      it: 'Si comincia: oggi apre il Mercatino di Natale intorno al Castello!',
    },
  },
  {
    day: 3,
    kind: 'photo',
    ref: 'vue-port-jetee',
    hook: {
      fr: 'Une carte de vœux de 1898 : déjà, on se souhaitait une bonne année depuis Morges.',
      en: 'A greetings card from 1898: people were already sending New Year wishes from Morges.',
      de: 'Eine Glückwunschkarte von 1898: Schon damals schickte man Neujahrsgrüsse aus Morges.',
      it: 'Una cartolina d’auguri del 1898: già allora si mandavano gli auguri di buon anno da Morges.',
    },
  },
  {
    day: 4,
    kind: 'place',
    ref: 'chateau',
    hook: {
      fr: 'Le saviez-vous ? Le château veille sur le lac depuis plus de 700 ans.',
      en: 'Did you know? The castle has watched over the lake for more than 700 years.',
      de: 'Schon gewusst? Das Schloss wacht seit über 700 Jahren über den See.',
      it: 'Lo sapevate? Il castello veglia sul lago da più di 700 anni.',
    },
  },
  {
    day: 5,
    kind: 'business',
    ref: 'lykke',
    hook: {
      fr: 'Une pause au chaud ? Direction le lykke.',
      en: 'Time to warm up? Head for the lykke.',
      de: 'Lust auf eine warme Pause? Ab ins lykke.',
      it: 'Una pausa al caldo? Si va al lykke.',
    },
  },
  {
    day: 6,
    kind: 'photo',
    ref: 'vue-parc-independance-kiosque',
    hook: {
      fr: 'Vers 1902, la musique se jouait au kiosque du parc de l’Indépendance.',
      en: 'Around 1902, music was played at the bandstand of the Parc de l’Indépendance.',
      de: 'Um 1902 spielte die Musik im Pavillon des Parc de l’Indépendance.',
      it: 'Intorno al 1902 la musica si suonava al chiosco del parco dell’Indépendance.',
    },
  },
  {
    day: 7,
    kind: 'story',
    ref: 'stravinsky-morges',
    hook: {
      fr: 'Un grand compositeur a vécu cinq ans à Morges. Devinez qui !',
      en: 'A great composer lived in Morges for five years. Guess who!',
      de: 'Ein grosser Komponist lebte fünf Jahre in Morges. Raten Sie, wer!',
      it: 'Un grande compositore ha vissuto cinque anni a Morges. Indovinate chi!',
    },
  },
  {
    day: 8,
    kind: 'business',
    ref: 'bijouterie-golaz',
    hook: {
      fr: 'Un bijou sous le sapin ? La Bijouterie Golaz crée sur la Grand-Rue depuis plus d’un siècle.',
      en: 'A jewel under the tree? The Bijouterie Golaz has been creating on the Grand-Rue for more than a century.',
      de: 'Ein Schmuckstück unter dem Baum? Die Bijouterie Golaz gestaltet seit über einem Jahrhundert an der Grand-Rue.',
      it: 'Un gioiello sotto l’albero? La Bijouterie Golaz crea sulla Grand-Rue da più di un secolo.',
    },
  },
  {
    day: 9,
    kind: 'business',
    ref: 'vitalyfit',
    hook: {
      fr: 'Avant les repas de fêtes, un peu de sport ? VitalyFit vous accompagne.',
      en: 'A little exercise before the festive meals? VitalyFit is there to help.',
      de: 'Vor den Festessen ein bisschen Sport? VitalyFit begleitet Sie.',
      it: 'Un po’ di sport prima dei pranzi delle feste? VitalyFit vi accompagna.',
    },
  },
  {
    day: 10,
    kind: 'business',
    ref: 'chez-loubna',
    hook: {
      fr: 'Une douceur pour la saison : les pâtisseries de Chez Loubna.',
      en: 'A sweet treat for the season: the pastries at Chez Loubna.',
      de: 'Etwas Süsses für die Jahreszeit: das Gebäck von Chez Loubna.',
      it: 'Una dolcezza di stagione: i dolci di Chez Loubna.',
    },
  },
  {
    day: 11,
    kind: 'business',
    ref: 'mon-petit-bali',
    hook: {
      fr: 'Ralentir en plein mois de décembre : Mon Petit Bali, un refuge pour revenir à soi.',
      en: 'Slowing down in the middle of December: Mon Petit Bali, a refuge to come back to yourself.',
      de: 'Mitten im Dezember zur Ruhe kommen: Mon Petit Bali, ein Rückzugsort, um zu sich zurückzufinden.',
      it: 'Rallentare in pieno dicembre: Mon Petit Bali, un rifugio per ritornare a sé.',
    },
  },
  {
    day: 12,
    kind: 'business',
    ref: 'anamnua',
    hook: {
      fr: 'Respirer un grand coup avant les fêtes : massages, bains sonores et breathwork chez AnamNua.',
      en: 'Take a deep breath before the holidays: massages, sound baths and breathwork at AnamNua.',
      de: 'Vor den Festtagen tief durchatmen: Massagen, Klangbäder und Breathwork bei AnamNua.',
      it: 'Un bel respiro prima delle feste: massaggi, bagni sonori e breathwork da AnamNua.',
    },
  },
  {
    day: 13,
    kind: 'business',
    ref: 'recyclage-market',
    hook: {
      fr: 'Un cadeau qui a déjà une histoire ? Les trouvailles de seconde main de Recyclage Market.',
      en: 'A present that already has a story? The second-hand finds of Recyclage Market.',
      de: 'Ein Geschenk mit Geschichte? Die Second-Hand-Fundstücke von Recyclage Market.',
      it: 'Un regalo che ha già una storia? Le scoperte di seconda mano di Recyclage Market.',
    },
  },
  {
    day: 14,
    kind: 'business',
    ref: 'magasin-du-monde',
    hook: {
      fr: 'Des cadeaux équitables : cafés, thés et artisanat au Magasin du Monde.',
      en: 'Fair-trade presents: coffees, teas and crafts at the Magasin du Monde.',
      de: 'Faire Geschenke: Kaffee, Tee und Kunsthandwerk im Magasin du Monde.',
      it: 'Regali equi: caffè, tè e artigianato al Magasin du Monde.',
    },
  },
  {
    day: 15,
    kind: 'story',
    ref: 'port-bernois',
    hook: {
      fr: 'Pourquoi Berne, si loin du Léman, a-t-elle construit un port à Morges ?',
      en: 'Why did Bern, so far from Lake Geneva, build a harbour in Morges?',
      de: 'Warum baute Bern, so weit vom Genfersee entfernt, einen Hafen in Morges?',
      it: 'Perché Berna, così lontana dal Lemano, costruì un porto a Morges?',
    },
  },
  {
    day: 16,
    kind: 'business',
    ref: 'luckycats',
    hook: {
      fr: 'Et pour nos amis à quatre pattes ? Luckycats.',
      en: 'And for our four-legged friends? Luckycats.',
      de: 'Und für unsere vierbeinigen Freunde? Luckycats.',
      it: 'E per i nostri amici a quattro zampe? Luckycats.',
    },
  },
  {
    day: 17,
    kind: 'business',
    ref: 'aux-petits-soi',
    hook: {
      fr: 'Une bulle de douceur avant Noël : Aux Petits Soi.',
      en: 'A gentle bubble before Christmas: Aux Petits Soi.',
      de: 'Eine Wohlfühlpause vor Weihnachten: Aux Petits Soi.',
      it: 'Una bolla di dolcezza prima di Natale: Aux Petits Soi.',
    },
  },
  {
    day: 18,
    kind: 'business',
    ref: 'lauthentique',
    hook: {
      fr: 'Pour le repas de fête, des produits de la région : direction L’Authentique.',
      en: 'Regional produce for the festive meal: head for L’Authentique.',
      de: 'Für das Festessen Produkte aus der Region: ab zu L’Authentique.',
      it: 'Per il pranzo di festa, prodotti della regione: si va a L’Authentique.',
    },
  },
  {
    day: 19,
    kind: 'business',
    ref: 'boutique-for-ever',
    hook: {
      fr: 'Une idée cadeau originale ? Le concept store de Boutique For Ever.',
      en: 'Looking for an original gift? The concept store of Boutique For Ever.',
      de: 'Eine originelle Geschenkidee? Der Concept Store von Boutique For Ever.',
      it: 'Un’idea regalo originale? Il concept store di Boutique For Ever.',
    },
  },
  {
    day: 20,
    kind: 'event',
    ref: 'marche-de-noel-2026',
    hook: {
      fr: 'Dernier jour du Marché de Noël : c’est le moment d’y faire un tour !',
      en: 'Last day of the Christmas Market: time to pay it a visit!',
      de: 'Letzter Tag des Weihnachtsmarkts: Jetzt noch vorbeischauen!',
      it: 'Ultimo giorno del Mercatino di Natale: è il momento di farci un giro!',
    },
  },
  {
    day: 21,
    kind: 'business',
    ref: 'amandine-reflexologie',
    hook: {
      fr: 'Un moment de calme avant les fêtes : Amandine Réflexologie.',
      en: 'A calm moment before the holidays: Amandine Réflexologie.',
      de: 'Ein ruhiger Moment vor den Festtagen: Amandine Réflexologie.',
      it: 'Un momento di calma prima delle feste: Amandine Réflexologie.',
    },
  },
  {
    day: 22,
    kind: 'business',
    ref: 'nomade-brew',
    hook: {
      fr: 'Un café pour tenir jusqu’à Noël ? Le cold brew de Nomade Brew, infusé à froid à Morges.',
      en: 'A coffee to last until Christmas? Nomade Brew’s cold brew, steeped cold in Morges.',
      de: 'Ein Kaffee, um bis Weihnachten durchzuhalten? Der Cold Brew von Nomade Brew, kalt aufgebrüht in Morges.',
      it: 'Un caffè per resistere fino a Natale? Il cold brew di Nomade Brew, infuso a freddo a Morges.',
    },
  },
  {
    day: 23,
    kind: 'business',
    ref: 'phenix-en-soi',
    hook: {
      fr: 'Faire le point avant la nouvelle année : Phénix en soi.',
      en: 'Taking stock before the new year: Phénix en soi.',
      de: 'Vor dem neuen Jahr Bilanz ziehen: Phénix en soi.',
      it: 'Fare il punto prima del nuovo anno: Phénix en soi.',
    },
  },
  {
    day: 24,
    kind: 'christmas',
    ref: 'beaux-endroits',
    hook: {
      fr: 'Joyeux Noël de la part de Gaston et de Morges.info ! Pour les fêtes, une balade vers les plus beaux endroits de Morges.',
      en: 'Merry Christmas from Gaston and Morges.info! For the holidays, a walk to the most beautiful spots in Morges.',
      de: 'Frohe Weihnachten von Gaston und Morges.info! Für die Festtage ein Spaziergang zu den schönsten Orten von Morges.',
      it: 'Buon Natale da Gaston e da Morges.info! Per le feste, una passeggiata verso i luoghi più belli di Morges.',
    },
  },
];

/** The order of the doors on the page, mixed as on a real Advent calendar (always the same). */
export const ADVENT_GRID = [13, 4, 21, 9, 17, 1, 24, 7, 15, 2, 19, 11, 6, 22, 3, 16, 10, 23, 5, 14, 20, 8, 18, 12];

export const adventDate = (day) => `${ADVENT_YEAR}-12-${String(day).padStart(2, '0')}`;

/** Whether a door may be opened on `today` (YYYY-MM-DD, in Morges). */
export const isOpenable = (day, today) => today >= adventDate(day);

/** The site's item a door points to (throws if it no longer exists, so the build catches it). */
export function adventTarget(door) {
  switch (door.kind) {
    case 'open':
      return null;
    case 'event': {
      const ev = EVENTS.find((x) => x.id === door.ref);
      if (!ev) throw new Error(`Advent ${door.day}: unknown event ${door.ref}`);
      return ev;
    }
    case 'photo': {
      const vp = getViewpoint(door.ref);
      if (!vp || !shownPhotos(vp).then) throw new Error(`Advent ${door.day}: no published photo for ${door.ref}`);
      return vp;
    }
    case 'place': {
      const place = getPlace(door.ref);
      if (!place) throw new Error(`Advent ${door.day}: unknown place ${door.ref}`);
      return place;
    }
    case 'story': {
      const story = STORIES.find((s) => s.id === door.ref);
      if (!story) throw new Error(`Advent ${door.day}: unknown story ${door.ref}`);
      return story;
    }
    case 'business': {
      const b = editorialSelection().find((x) => x.id === door.ref);
      if (!b) throw new Error(`Advent ${door.day}: unknown business ${door.ref}`);
      return b;
    }
    case 'christmas':
    case 'discover': {
      const theme = DISCOVER_THEMES.find((x) => x.id === door.ref);
      if (!theme) throw new Error(`Advent ${door.day}: unknown theme ${door.ref}`);
      return theme;
    }
    default:
      throw new Error(`Advent ${door.day}: unknown kind ${door.kind}`);
  }
}
