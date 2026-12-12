import { validateText, validateSources, isIsoDate } from './schema.js';

/**
 * "Récits de Morges" — short stories written only from cited sources.
 * Published stories are complete in fr, en, de and it (checked by the tests).
 * A draft may exist in French only: other languages then show the French text
 * with a notice, until a careful translation is added.
 *
 * Newest first. `featured`: the story shown on the home page and at the top of the
 * stories page. `archived: true`: kept whole, under "Archives" (its link still works).
 */
export const STORIES = [
  {
    id: 'paderewski-decembre-1918',
    title: {
      fr: 'Décembre 1918 : le pianiste de Riond-Bosson rentre en Pologne',
      en: 'December 1918: the pianist of Riond-Bosson goes home to Poland',
      de: 'Dezember 1918: Der Pianist von Riond-Bosson kehrt nach Polen zurück',
      it: 'Dicembre 1918: il pianista di Riond-Bosson torna in Polonia',
    },
    summary: {
      fr: 'Ignacy Jan Paderewski, l’un des pianistes les plus célèbres de son temps, vit à Riond-Bosson, aux portes de Morges. Le 27 décembre 1918, il est à Poznań ; quelques semaines plus tard, il dirige le gouvernement polonais.',
      en: 'Ignacy Jan Paderewski, one of the most famous pianists of his time, lived at Riond-Bosson, on the edge of Morges. On 27 December 1918 he was in Poznań; a few weeks later he was leading the Polish government.',
      de: 'Ignacy Jan Paderewski, einer der berühmtesten Pianisten seiner Zeit, lebte in Riond-Bosson, am Rand von Morges. Am 27. Dezember 1918 war er in Posen; wenige Wochen später führte er die polnische Regierung.',
      it: 'Ignacy Jan Paderewski, uno dei pianisti più celebri del suo tempo, viveva a Riond-Bosson, alle porte di Morges. Il 27 dicembre 1918 era a Poznań; poche settimane dopo guidava il governo polacco.',
    },
    body: {
      fr: [
        'À la fin des années 1890, le pianiste polonais Ignacy Jan Paderewski, né en 1860, s’installe en Suisse : il achète la propriété de Riond-Bosson, juste à côté de Morges, où il revient entre ses tournées de concerts. Il y vit avec Helena Górska, qu’il épouse en 1899, et s’y consacre surtout à la composition.',
        'Riond-Bosson devient une maison ouverte. On y croise les frères Morax, Ernest Ansermet, Émile Jaques-Dalcroze, l’écrivain polonais Henryk Sienkiewicz ou Igor Stravinsky. Helena, elle, crée une école d’aviculture pour jeunes filles polonaises.',
        'Pendant la Première Guerre mondiale, Paderewski met sa célébrité au service de la Pologne, alors partagée entre trois empires. Aux États-Unis, il donne 300 concerts pour mobiliser l’opinion et remet au président Wilson un mémoire sur la nécessité de rétablir l’État polonais.',
        'La guerre finie, il se rend en Pologne. Le 27 décembre 1918, à Poznań, ville encore tenue par l’armée allemande, il parle à la foule ; le jour même commence le soulèvement de Grande-Pologne. Le 16 janvier 1919, le maréchal Piłsudski le nomme à la tête du gouvernement : Premier ministre et ministre des Affaires étrangères, il signe pour la Pologne le traité de Versailles, le 28 juin 1919.',
        'Fin 1919, il quitte le pouvoir et retrouve Riond-Bosson, qui devient dans les années 1930 un lieu de rencontre de l’opposition polonaise, le « Front de Morges ». Bourgeois d’honneur de Morges, il part pour les États-Unis en 1940 et meurt à New York le 29 juin 1941. Depuis 1992, il repose à Varsovie. À Morges, le Musée Paderewski, au château depuis 2016, raconte sa vie.',
      ],
      en: [
        'At the end of the 1890s the Polish pianist Ignacy Jan Paderewski, born in 1860, settled in Switzerland: he bought the Riond-Bosson estate, right next to Morges, where he returned between concert tours. He lived there with Helena Górska, whom he married in 1899, and devoted himself mainly to composing.',
        'Riond-Bosson became an open house. Guests included the Morax brothers, Ernest Ansermet, Émile Jaques-Dalcroze, the Polish writer Henryk Sienkiewicz and Igor Stravinsky. Helena founded a poultry-farming school for young Polish women.',
        'During the First World War, Paderewski put his fame at the service of Poland, then divided between three empires. In the United States he gave 300 concerts to win over public opinion and handed President Wilson a memorandum on the need to restore the Polish state.',
        'When the war ended, he travelled to Poland. On 27 December 1918, in Poznań, a city still held by the German army, he spoke to the crowd; that same day the Greater Poland Uprising began. On 16 January 1919 Marshal Piłsudski appointed him head of government: as Prime Minister and Minister of Foreign Affairs, he signed the Treaty of Versailles for Poland on 28 June 1919.',
        'At the end of 1919 he left office and returned to Riond-Bosson, which in the 1930s became a meeting place for the Polish opposition, the “Front de Morges”. An honorary citizen of Morges, he left for the United States in 1940 and died in New York on 29 June 1941. Since 1992 he has been buried in Warsaw. In Morges, the Paderewski Museum, in the castle since 2016, tells his story.',
      ],
      de: [
        'Ende der 1890er-Jahre liess sich der polnische Pianist Ignacy Jan Paderewski, geboren 1860, in der Schweiz nieder: Er kaufte das Gut Riond-Bosson, gleich neben Morges, wohin er zwischen seinen Konzertreisen zurückkehrte. Dort lebte er mit Helena Górska, die er 1899 heiratete, und widmete sich vor allem dem Komponieren.',
        'Riond-Bosson wurde ein offenes Haus. Zu Gast waren unter anderen die Brüder Morax, Ernest Ansermet, Émile Jaques-Dalcroze, der polnische Schriftsteller Henryk Sienkiewicz und Igor Strawinsky. Helena gründete eine Geflügelzuchtschule für junge Polinnen.',
        'Im Ersten Weltkrieg stellte Paderewski seine Berühmtheit in den Dienst Polens, das damals zwischen drei Kaiserreichen aufgeteilt war. In den Vereinigten Staaten gab er 300 Konzerte, um die öffentliche Meinung zu gewinnen, und überreichte Präsident Wilson eine Denkschrift über die Notwendigkeit, den polnischen Staat wiederherzustellen.',
        'Nach Kriegsende reiste er nach Polen. Am 27. Dezember 1918 sprach er in Posen, das noch von der deutschen Armee gehalten wurde, zur Menge; am selben Tag begann der Grosspolnische Aufstand. Am 16. Januar 1919 ernannte ihn Marschall Piłsudski zum Regierungschef: Als Ministerpräsident und Aussenminister unterzeichnete er am 28. Juni 1919 für Polen den Vertrag von Versailles.',
        'Ende 1919 trat er zurück und kehrte nach Riond-Bosson zurück, das in den 1930er-Jahren zu einem Treffpunkt der polnischen Opposition wurde, der «Front de Morges». Der Ehrenbürger von Morges reiste 1940 in die Vereinigten Staaten und starb am 29. Juni 1941 in New York. Seit 1992 ruht er in Warschau. In Morges erzählt das Paderewski-Museum, seit 2016 im Schloss, sein Leben.',
      ],
      it: [
        'Alla fine degli anni Novanta dell’Ottocento il pianista polacco Ignacy Jan Paderewski, nato nel 1860, si stabilì in Svizzera: acquistò la tenuta di Riond-Bosson, accanto a Morges, dove tornava tra una tournée e l’altra. Vi abitò con Helena Górska, che sposò nel 1899, e vi si dedicò soprattutto alla composizione.',
        'Riond-Bosson divenne una casa aperta. Vi passarono tra gli altri i fratelli Morax, Ernest Ansermet, Émile Jaques-Dalcroze, lo scrittore polacco Henryk Sienkiewicz e Igor Stravinskij. Helena fondò una scuola di avicoltura per giovani polacche.',
        'Durante la Prima guerra mondiale Paderewski mise la sua fama al servizio della Polonia, allora divisa fra tre imperi. Negli Stati Uniti tenne 300 concerti per conquistare l’opinione pubblica e consegnò al presidente Wilson un memorandum sulla necessità di ricostituire lo Stato polacco.',
        'Finita la guerra, partì per la Polonia. Il 27 dicembre 1918 a Poznań, città ancora tenuta dall’esercito tedesco, parlò alla folla; quello stesso giorno cominciò l’insurrezione della Grande Polonia. Il 16 gennaio 1919 il maresciallo Piłsudski lo nominò capo del governo: primo ministro e ministro degli Esteri, firmò per la Polonia il trattato di Versailles il 28 giugno 1919.',
        'Alla fine del 1919 lasciò il governo e tornò a Riond-Bosson, che negli anni Trenta divenne un luogo d’incontro dell’opposizione polacca, il «Front de Morges». Cittadino onorario di Morges, partì per gli Stati Uniti nel 1940 e morì a New York il 29 giugno 1941. Dal 1992 riposa a Varsavia. A Morges il Museo Paderewski, nel castello dal 2016, ne racconta la vita.',
      ],
    },
    placeIds: ['musee-paderewski', 'chateau'],
    sources: [
      { label: 'Dictionnaire historique de la Suisse (DHS), article « Paderewski, Ignacy Jan »', url: 'https://hls-dhs-dss.ch/fr/articles/028488/2010-12-21/' },
      { label: 'Wikipédia — Ignacy Paderewski', url: 'https://fr.wikipedia.org/wiki/Ignacy_Jan_Paderewski' },
      { label: 'État de Vaud — Le château de Morges s’enrichit d’un cinquième musée (Paderewski)', url: 'https://www.vd.ch/actualites/communiques-de-presse-de-letat-de-vaud/detail/communique/le-chateau-de-morges-senrichit-dun-cinquieme-musee-1381336713' },
      { label: 'museums.ch — Musée Paderewski', url: 'https://www.museums.ch/fr/visite-au-musee/musees/musees/musee-paderewski-2165.html' },
    ],
    published: '2026-12-13',
    featured: true,
  },
  {
    id: 'stravinsky-morges',
    title: {
      fr: 'Stravinsky à Morges : cinq ans au bord du Léman',
      en: 'Stravinsky in Morges: five years on the shore of Lake Geneva',
      de: 'Strawinsky in Morges: fünf Jahre am Ufer des Genfersees',
      it: 'Stravinskij a Morges: cinque anni sulle rive del Lemano',
    },
    summary: {
      fr: 'Pendant la Première Guerre mondiale, le compositeur russe Igor Stravinsky vit à Morges avec sa famille, de 1915 à 1920. C’est ici qu’il achève Les Noces et compose L’Histoire du soldat.',
      en: 'During the First World War, the Russian composer Igor Stravinsky lived in Morges with his family, from 1915 to 1920. It was here that he completed Les Noces and composed L’Histoire du soldat.',
      de: 'Während des Ersten Weltkriegs lebte der russische Komponist Igor Strawinsky mit seiner Familie von 1915 bis 1920 in Morges. Hier vollendete er Les Noces und komponierte L’Histoire du soldat.',
      it: 'Durante la Prima guerra mondiale il compositore russo Igor Stravinskij visse a Morges con la famiglia, dal 1915 al 1920. Fu qui che completò Les Noces e compose L’Histoire du soldat.',
    },
    body: {
      fr: [
        'Installé en Suisse romande au début de la Première Guerre mondiale, le compositeur russe Igor Stravinsky s’établit à Morges avec sa famille en 1915.',
        'La famille habite d’abord la villa Rogivue, au bord du lac, devenue aujourd’hui l’hôtel « La Maison d’Igor ». De 1917 à 1920, elle loge au deuxième étage de la grande maison Bornand, place Saint-Louis, face au temple.',
        'À Morges, Stravinsky achève Renard et, le 4 avril 1917, la première partition des Noces. L’écrivain vaudois Charles-Ferdinand Ramuz, que lui a présenté le chef d’orchestre Ernest Ansermet, traduit en français les textes russes de ces deux œuvres.',
        'Avec Ramuz, il compose ensuite L’Histoire du soldat : la partition est datée « Morges, 6 avril – 23 septembre 1918 ». L’œuvre est créée à Lausanne le 28 septembre 1918, sous la direction d’Ansermet, dans des décors du peintre René Auberjonois.',
        'En 1920, peu après avoir terminé le ballet Pulcinella, Stravinsky quitte Morges pour la France. Un quai de la ville, au débarcadère, porte aujourd’hui son nom.',
      ],
      en: [
        'Settled in French-speaking Switzerland when the First World War broke out, the Russian composer Igor Stravinsky moved to Morges with his family in 1915.',
        'The family first lived in the Villa Rogivue, by the lake, which is now the hotel “La Maison d’Igor”. From 1917 to 1920 they lived on the second floor of the large Maison Bornand, on Place Saint-Louis, opposite the temple.',
        'In Morges, Stravinsky completed Renard and, on 4 April 1917, the first score of Les Noces. The Vaud writer Charles-Ferdinand Ramuz, whom the conductor Ernest Ansermet had introduced to him, translated the Russian texts of both works into French.',
        'With Ramuz he then wrote L’Histoire du soldat: the score is dated “Morges, 6 April – 23 September 1918”. The work was first performed in Lausanne on 28 September 1918, conducted by Ansermet, with sets by the painter René Auberjonois.',
        'In 1920, shortly after finishing the ballet Pulcinella, Stravinsky left Morges for France. A quay in the town, at the landing stage, bears his name today.',
      ],
      de: [
        'Der russische Komponist Igor Strawinsky, der sich bei Ausbruch des Ersten Weltkriegs in der Westschweiz aufhielt, liess sich 1915 mit seiner Familie in Morges nieder.',
        'Die Familie wohnte zuerst in der Villa Rogivue am Seeufer, heute das Hotel «La Maison d’Igor». Von 1917 bis 1920 lebte sie im zweiten Stock des grossen Hauses Bornand an der Place Saint-Louis, gegenüber der Kirche.',
        'In Morges vollendete Strawinsky Renard und am 4. April 1917 die erste Partitur von Les Noces. Der Waadtländer Schriftsteller Charles-Ferdinand Ramuz, den ihm der Dirigent Ernest Ansermet vorgestellt hatte, übersetzte die russischen Texte beider Werke ins Französische.',
        'Mit Ramuz schrieb er danach L’Histoire du soldat: Die Partitur ist datiert «Morges, 6. April – 23. September 1918». Das Werk wurde am 28. September 1918 in Lausanne uraufgeführt, unter der Leitung von Ansermet und mit Bühnenbildern des Malers René Auberjonois.',
        '1920, kurz nach der Vollendung des Balletts Pulcinella, verliess Strawinsky Morges in Richtung Frankreich. Ein Quai der Stadt, bei der Schiffsanlegestelle, trägt heute seinen Namen.',
      ],
      it: [
        'Stabilitosi nella Svizzera romanda allo scoppio della Prima guerra mondiale, il compositore russo Igor Stravinskij si trasferì a Morges con la famiglia nel 1915.',
        'La famiglia abitò dapprima nella villa Rogivue, in riva al lago, oggi l’albergo «La Maison d’Igor». Dal 1917 al 1920 visse al secondo piano della grande casa Bornand, in place Saint-Louis, di fronte al tempio.',
        'A Morges Stravinskij completò Renard e, il 4 aprile 1917, la prima partitura di Les Noces. Lo scrittore vodese Charles-Ferdinand Ramuz, che gli era stato presentato dal direttore d’orchestra Ernest Ansermet, tradusse in francese i testi russi delle due opere.',
        'Con Ramuz scrisse poi L’Histoire du soldat: la partitura è datata «Morges, 6 aprile – 23 settembre 1918». L’opera fu rappresentata per la prima volta a Losanna il 28 settembre 1918, diretta da Ansermet, con le scene del pittore René Auberjonois.',
        'Nel 1920, poco dopo aver terminato il balletto Pulcinella, Stravinskij lasciò Morges per la Francia. Una banchina della città, all’imbarcadero, porta oggi il suo nome.',
      ],
    },
    placeIds: ['temple', 'debarcadere-cgn'],
    sources: [
      { label: '24 heures — Et Stravinsky devint Vaudois', url: 'https://www.24heures.ch/et-stravinsky-devint-vaudois-240619274060' },
      { label: 'immobilier.ch — Igor Stravinsky, le Russe qui devint vaudois', url: 'https://www.immobilier.ch/fr/actualite/igor-stravinsky-le-russe-qui-devint-vaudois' },
      { label: '24 heures — Igor Stravinsky est mort il y a 50 ans', url: 'https://www.24heures.ch/igor-stravinsky-est-mort-il-y-a-50-ans-328651569167' },
      { label: 'IRCAM, Brahms — Les Noces', url: 'https://brahms.ircam.fr/en/works/work/12219' },
      { label: 'IRCAM — Histoire du soldat (1918)', url: 'https://ressources.ircam.fr/fr/work/histoire-du-soldat' },
      { label: 'BCU Lausanne — Stravinsky and his “Waldensian” ballets', url: 'https://www.bcu-lausanne.ch/en/selections-en/tour-de-danse-2-5-stravinsky-and-his-waldensian-ballets/' },
    ],
    published: '2026-11-01',
  },
  {
    id: 'port-bernois',
    title: {
      fr: 'Pourquoi Berne a construit un port à Morges',
      en: 'Why Bern built a harbour in Morges',
      de: 'Warum Bern in Morges einen Hafen baute',
      it: 'Perché Berna costruì un porto a Morges',
    },
    summary: {
      fr: 'À la fin du XVIIe siècle, le gouvernement bernois fait de Morges son port sur le Léman. Ses deux jetées incurvées dessinent encore le bord du lac.',
      en: 'At the end of the 17th century, the Bernese government made Morges its harbour on Lake Geneva. Its two curved jetties still shape the lakeshore.',
      de: 'Ende des 17. Jahrhunderts machte die Berner Regierung Morges zu ihrem Hafen am Genfersee. Seine zwei gebogenen Molen prägen bis heute das Seeufer.',
      it: 'Alla fine del XVII secolo il governo bernese fece di Morges il suo porto sul Lemano. I suoi due moli curvi disegnano ancora oggi la riva del lago.',
    },
    body: {
      fr: [
        'Un petit port existe à Morges dès 1536, et un service régulier de bateaux vers Genève en part bientôt.',
        'À cette époque, Berne gouverne le Pays de Vaud : de 1536 à 1798, ses baillis résident au château de Morges. Le gouvernement bernois veut un port de commerce et de guerre sur le Léman, capable d’abriter sa flottille, et le choisit à Morges plutôt qu’à Lausanne-Ouchy.',
        'La jetée sur pieux de bois aménagée en 1664 ne suffit pas à protéger les galères de l’époque. Entre 1691 et 1696, Berne fait donc construire le port actuel, fermé par deux jetées incurvées. Le bâtiment de la douane suit en 1702.',
        'Le port se trouve aujourd’hui entre le château et le quai Lochmann ; il accueille surtout des bateaux de plaisance.',
      ],
      en: [
        'A small harbour existed in Morges as early as 1536, and a regular boat service to Geneva soon left from it.',
        'At that time Bern ruled the Pays de Vaud: from 1536 to 1798 its bailiffs resided in Morges Castle. The Bernese government wanted a commercial and military harbour on Lake Geneva that could shelter its flotilla, and chose Morges rather than Lausanne-Ouchy.',
        'The wooden pile jetty built in 1664 was not enough to protect the galleys of the time. Between 1691 and 1696 Bern therefore had the present harbour built, enclosed by two curved jetties. The customs house followed in 1702.',
        'Today the harbour lies between the castle and the Quai Lochmann; it is used mainly by pleasure boats.',
      ],
      de: [
        'Bereits 1536 gab es in Morges einen kleinen Hafen, von dem bald ein regelmässiger Schiffsverkehr nach Genf ausging.',
        'Damals regierte Bern die Waadt: Von 1536 bis 1798 residierten seine Landvögte im Schloss Morges. Die Berner Regierung wollte am Genfersee einen Handels- und Kriegshafen, der ihre Flotte aufnehmen konnte, und wählte dafür Morges statt Lausanne-Ouchy.',
        'Der 1664 angelegte Steg auf Holzpfählen genügte nicht, um die Galeeren jener Zeit zu schützen. Zwischen 1691 und 1696 liess Bern deshalb den heutigen Hafen bauen, der von zwei gebogenen Molen umschlossen ist. 1702 folgte das Zollgebäude.',
        'Heute liegt der Hafen zwischen dem Schloss und dem Quai Lochmann; er dient vor allem Freizeitbooten.',
      ],
      it: [
        'A Morges esisteva già nel 1536 un piccolo porto, da cui partì presto un servizio regolare di battelli verso Ginevra.',
        'All’epoca Berna governava il Paese di Vaud: dal 1536 al 1798 i suoi balivi risiedettero nel castello di Morges. Il governo bernese voleva sul Lemano un porto commerciale e militare capace di ospitare la sua flottiglia, e scelse Morges anziché Losanna-Ouchy.',
        'Il pontile su pali di legno costruito nel 1664 non bastava a proteggere le galee dell’epoca. Tra il 1691 e il 1696 Berna fece quindi costruire il porto attuale, chiuso da due moli curvi. L’edificio della dogana seguì nel 1702.',
        'Oggi il porto si trova tra il castello e il Quai Lochmann e accoglie soprattutto imbarcazioni da diporto.',
      ],
    },
    placeIds: ['port', 'chateau', 'quai-lochmann'],
    sources: [
      { label: 'Dictionnaire historique de la Suisse (DHS), article « Morges »', url: 'https://hls-dhs-dss.ch/fr/articles/002447/' },
      { label: 'museums.ch — Château de Morges et ses musées', url: 'https://www.museums.ch/fr/visite-au-musee/musees/musees/chateau-de-morges-et-ses-musees-2164.html' },
      { label: 'ADAC Skipper-Portal — Port de Morges', url: 'https://skipper.adac.de/en/marinas/port-de-morges-2/' },
    ],
    published: '2026-10-15',
    archived: true,
  },
];

export function validateStory(story) {
  const p = `story(${story && story.id})`;
  const errors = [];
  if (!story || !/^[a-z0-9-]+$/.test(story.id || '')) errors.push(`${p}.id must be kebab-case`);
  errors.push(...validateText(story && story.title, `${p}.title`));
  errors.push(...validateText(story && story.summary, `${p}.summary`));
  errors.push(...validateText(story && story.body, `${p}.body`));
  errors.push(...validateSources(story && story.sources, `${p}.sources`));
  if (!story || !isIsoDate(story.published)) errors.push(`${p}.published must be YYYY-MM-DD`);
  if (story && story.featured && story.archived) errors.push(`${p}: an archived story cannot be featured`);
  return errors;
}

export function featuredStory(list = STORIES) {
  return list.find((s) => s.featured) || list[0] || null;
}
