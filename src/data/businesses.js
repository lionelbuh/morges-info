import { validateText, validateSources, validatePhoto, validateOpeningHours, validateCommercial, isIsoDate } from './schema.js';

/**
 * Independent businesses in the commune of Morges, listed free of charge.
 *
 * Add an entry only after verifying it — never from guesswork or scraped
 * directories — and publish photos only with the business's agreement.
 *
 * Shape of an entry (see docs/CONTENT.md for a full example):
 * {
 *   id: 'kebab-case-id',
 *   name: 'Nom officiel',
 *   category: 'health' | 'food' | 'grocery' | 'shops' | 'services' | 'animals',
 *   person?: 'Prénom Nom',                          // who runs it, when it is one person
 *   address: 'Rue …, 1110 Morges',                  // or, for home visits only, serviceArea instead
 *   serviceArea?: { fr, en, de, it },              // where they come to you (based in Morges)
 *   phone?: '+41 xx xxx xx xx',
 *   email?: 'name@domain.ch',                       // shown entity-encoded
 *   coordinates: { lat, lng } | null,
 *   description: { fr: '…', en?, de?, it? },     // written by the editors: one or two sentences
 *   services?: [{ title: {…}, text: {…} }],       // what they offer, summarised by the editors
 *   about?: {…},                                     // background, training, labels
 *   note?: {…},                                      // e.g. "does not replace medical advice"
 *   notice?: { text: {…}, until: 'YYYY-MM-DD' },     // temporary notice, hidden after `until`
 *   website: 'https://…' | null,
 *   instagram?: 'https://www.instagram.com/…/',
 *   facebook?: 'https://www.facebook.com/…',
 *   openingHours: null | { text: { fr }, sources, lastVerified },
 *   photos: [],                                     // Photo, see schema.js; several → gallery
 *   sources: [{ label, url }],
 *   lastVerified: 'YYYY-MM-DD',
 *   editorial: { selected: true },                  // editors' choice — cannot be bought
 *   commercial: { status: 'none' },                 // future: 'enhanced' | 'sponsored'
 *   market?: { display, roof, colors, sign, products? }, // its chalet at the market, see src/data/market.js
 * }
 */
export const BUSINESS_CATEGORIES = ['health', 'food', 'grocery', 'shops', 'services', 'animals'];

export const BUSINESSES = [
  {
    id: 'amandine-reflexologie',
    name: 'Amandine Réflexologie',
    category: 'health',
    address: 'Rue Louis-de-Savoie 29, 1110 Morges',
    addressNote: 'Espace Anahata',
    phone: '+41 78 606 20 81',
    email: 'info@amandinereflexologie.ch',
    coordinates: null,
    description: {
      fr: 'Thérapeute en réflexologie à l’Espace Anahata : réflexologie thérapeutique et préventive (diverses méthodes), drainage lymphatique et massage métamorphique par voies réflexes, massage du visage et Reiki. Reconnue ASCA et RME, certificat de branche OrTra TC.',
      en: 'Reflexology therapist at Espace Anahata: therapeutic and preventive reflexology (various methods), lymphatic drainage and metamorphic massage through reflex zones, facial massage and Reiki. Recognised by ASCA and RME, OrTra TC branch certificate.',
      de: 'Reflexologie-Therapeutin im Espace Anahata: therapeutische und präventive Reflexzonentherapie (verschiedene Methoden), Lymphdrainage und Metamorphose-Massage über Reflexzonen, Gesichtsmassage und Reiki. Von ASCA und EMR anerkannt, Branchenzertifikat OdA KT.',
      it: 'Terapeuta di riflessologia all’Espace Anahata: riflessologia terapeutica e preventiva (diversi metodi), linfodrenaggio e massaggio metamorfico per vie riflesse, massaggio del viso e Reiki. Riconosciuta ASCA e RME, certificato di settore OrTra TC.',
    },
    services: [
      {
        title: {
          fr: 'Réflexologie',
          en: 'Reflexology',
          de: 'Reflexzonentherapie',
          it: 'Riflessologia',
        },
        text: {
          fr: 'Un massage par pressions sur des zones réflexes des pieds, des mains ou du visage, chacune associée à une partie du corps. Les zones sont choisies selon votre demande, à but thérapeutique ou préventif.',
          en: 'A massage using pressure on reflex zones of the feet, hands or face, each linked to a part of the body. The zones are chosen according to your needs, for therapeutic or preventive purposes.',
          de: 'Eine Massage mit gezieltem Druck auf Reflexzonen an Füssen, Händen oder Gesicht, die jeweils einem Körperteil zugeordnet sind. Die Zonen werden nach Ihrem Anliegen gewählt, therapeutisch oder vorbeugend.',
          it: 'Un massaggio con pressioni su zone riflesse dei piedi, delle mani o del viso, ognuna collegata a una parte del corpo. Le zone sono scelte secondo la vostra richiesta, a scopo terapeutico o preventivo.',
        },
      },
      {
        title: {
          fr: 'Reiki',
          en: 'Reiki',
          de: 'Reiki',
          it: 'Reiki',
        },
        text: {
          fr: 'Une méthode japonaise de soin énergétique par imposition des mains (« rei » : universel, « ki » : énergie vitale), pour favoriser le bien-être. Elle peut compléter d’autres approches, conventionnelles ou alternatives.',
          en: 'A Japanese method of energy healing by laying on of hands (“rei”: universal, “ki”: life energy), to promote well-being. It can complement other approaches, conventional or alternative.',
          de: 'Eine japanische Methode der Energiearbeit durch Handauflegen («Rei»: universell, «Ki»: Lebensenergie), die das Wohlbefinden fördern soll. Sie kann andere, schulmedizinische oder alternative Ansätze ergänzen.',
          it: 'Un metodo giapponese di trattamento energetico con l’imposizione delle mani («rei»: universale, «ki»: energia vitale), per favorire il benessere. Può completare altri approcci, convenzionali o alternativi.',
        },
      },
      {
        title: {
          fr: 'Autres soins',
          en: 'Other treatments',
          de: 'Weitere Behandlungen',
          it: 'Altri trattamenti',
        },
        text: {
          fr: 'Drainage lymphatique et massage métamorphique par voies réflexes, massage du visage.',
          en: 'Lymphatic drainage and metamorphic massage through reflex zones, facial massage.',
          de: 'Lymphdrainage und Metamorphose-Massage über Reflexzonen, Gesichtsmassage.',
          it: 'Linfodrenaggio e massaggio metamorfico per vie riflesse, massaggio del viso.',
        },
      },
    ],
    note: {
      fr: 'Ces soins ne remplacent en aucun cas un avis ni un traitement médical.',
      en: 'These treatments never replace medical advice or treatment.',
      de: 'Diese Behandlungen ersetzen in keinem Fall eine ärztliche Beratung oder Behandlung.',
      it: 'Questi trattamenti non sostituiscono in alcun caso un parere né un trattamento medico.',
    },
    website: 'https://amandinereflexologie.ch/',
    instagram: 'https://www.instagram.com/amandinereflexologie/',
    openingHours: null,
    photos: [
      {
        src: '/images/businesses/amandine-reflexologie-pied.webp',
        width: 1200,
        height: 1600,
        alt: {
          fr: 'Réflexologie plantaire : les mains de la thérapeute sur le pied d’une personne, posé sur une serviette bleue',
          en: 'Foot reflexology: the therapist’s hands on a person’s foot, resting on a blue towel',
          de: 'Fussreflexzonenmassage: die Hände der Therapeutin am Fuss einer Person, auf einem blauen Tuch',
          it: 'Riflessologia plantare: le mani della terapeuta sul piede di una persona, appoggiato su un asciugamano blu',
        },
        credit: 'Amandine Réflexologie',
        licence: 'Tous droits réservés, publié avec l’accord d’Amandine Réflexologie (02.11.2026)',
      },
      {
        src: '/images/businesses/amandine-reflexologie-salle-de-soins.webp',
        width: 1200,
        height: 900,
        alt: {
          fr: 'Salle de soins d’Amandine Réflexologie : table de soins, attrape-rêves, plantes et fenêtre aux voilages blancs',
          en: 'Amandine Réflexologie’s treatment room: treatment table, dreamcatchers, plants and a window with white curtains',
          de: 'Behandlungsraum von Amandine Réflexologie: Behandlungsliege, Traumfänger, Pflanzen und Fenster mit weissen Vorhängen',
          it: 'Sala trattamenti di Amandine Réflexologie: lettino, acchiappasogni, piante e finestra con tende bianche',
        },
        credit: 'Amandine Réflexologie',
        licence: 'Tous droits réservés, publié avec l’accord d’Amandine Réflexologie (28.10.2026)',
      },
      {
        src: '/images/businesses/amandine-reflexologie-flyer.webp',
        width: 901,
        height: 714,
        alt: {
          fr: 'Flyer d’Amandine Réflexologie : réflexologie, drainage lymphatique, massage métamorphique, massage du visage, Reiki',
          en: 'Amandine Réflexologie flyer: reflexology, lymphatic drainage, metamorphic massage, facial massage, Reiki',
          de: 'Flyer von Amandine Réflexologie: Reflexzonentherapie, Lymphdrainage, Metamorphose-Massage, Gesichtsmassage, Reiki',
          it: 'Volantino di Amandine Réflexologie: riflessologia, linfodrenaggio, massaggio metamorfico, massaggio del viso, Reiki',
        },
        credit: 'Amandine Réflexologie',
        licence: 'Tous droits réservés, publié avec l’accord d’Amandine Réflexologie (28.10.2026)',
      },
      {
        src: '/images/businesses/amandine-reflexologie-cabinet.webp',
        width: 1200,
        height: 900,
        alt: {
          fr: 'Le cabinet en soirée : table de soins, bureau et chaises, miroirs dorés au mur',
          en: 'The practice in the evening: treatment table, desk and chairs, golden mirrors on the wall',
          de: 'Die Praxis am Abend: Behandlungsliege, Schreibtisch und Stühle, goldene Spiegel an der Wand',
          it: 'Lo studio la sera: lettino, scrivania e sedie, specchi dorati alla parete',
        },
        credit: 'Amandine Réflexologie',
        licence: 'Tous droits réservés, publié avec l’accord d’Amandine Réflexologie (28.10.2026)',
      },
      {
        src: '/images/businesses/amandine-reflexologie-salle-attente.webp',
        width: 900,
        height: 1200,
        alt: {
          fr: 'Salle d’attente sous les toits, avec fauteuils en rotin et fenêtre donnant sur le lac',
          en: 'Waiting room under the roof, with rattan chairs and a window overlooking the lake',
          de: 'Wartezimmer unter dem Dach, mit Rattanstühlen und Fenster mit Blick auf den See',
          it: 'Sala d’attesa sotto il tetto, con poltrone in rattan e finestra sul lago',
        },
        credit: 'Amandine Réflexologie',
        licence: 'Tous droits réservés, publié avec l’accord d’Amandine Réflexologie (28.10.2026)',
      },
    ],
    sources: [
      { label: 'Amandine Réflexologie — site web', url: 'https://amandinereflexologie.ch/' },
      { label: 'Morges.info — informations et flyer transmis par Amandine Réflexologie (28.10.2026), présentation des soins (02.11.2026)' },
    ],
    lastVerified: '2026-11-02',
    editorial: { selected: true },
    commercial: { status: 'none' },
    market: {
      display: 'soap',
      roof: 'gable',
      colors: ['#7f9474', '#f2efe4', '#4f6b45'],
      sign: { fr: 'RÉFLEXOLOGIE', en: 'REFLEXOLOGY', de: 'REFLEXOLOGIE', it: 'RIFLESSOLOGIA' },
    },
  },
  {
    id: 'luckycats',
    name: 'Luckycats',
    person: 'Estelle Franzone',
    category: 'animals',
    serviceArea: {
      fr: 'À domicile : Morges et environs (Etoy, Buchillon, Apples, Préverenges, Lonay…). Demandez si votre région est desservie.',
      en: 'At your home: Morges and surroundings (Etoy, Buchillon, Apples, Préverenges, Lonay…). Ask whether your area is covered.',
      de: 'Bei Ihnen zu Hause: Morges und Umgebung (Etoy, Buchillon, Apples, Préverenges, Lonay…). Fragen Sie, ob Ihre Gegend abgedeckt ist.',
      it: 'A domicilio: Morges e dintorni (Etoy, Buchillon, Apples, Préverenges, Lonay…). Chiedete se la vostra zona è servita.',
    },
    phone: '+41 76 384 01 37',
    email: 'contact@luckycats.ch',
    coordinates: null,
    description: {
      fr: 'Cat sitter et comportementaliste chat (non vétérinaire) basée à Morges. Estelle Franzone s’occupe de chats depuis plus de 30 ans et vient chez vous.',
      en: 'Cat sitter and cat behaviourist (non-veterinary) based in Morges. Estelle Franzone has been caring for cats for over 30 years and comes to your home.',
      de: 'Katzensitterin und Katzenverhaltensberaterin (keine Tierärztin) mit Sitz in Morges. Estelle Franzone betreut seit über 30 Jahren Katzen und kommt zu Ihnen nach Hause.',
      it: 'Cat sitter e comportamentalista felina (non veterinaria) con sede a Morges. Estelle Franzone si occupa di gatti da oltre 30 anni e viene a casa vostra.',
    },
    services: [
      {
        title: {
          fr: 'Cat sitting',
          en: 'Cat sitting',
          de: 'Katzensitting',
          it: 'Cat sitting',
        },
        text: {
          fr: 'Des visites à domicile pendant votre absence : soins quotidiens, câlins et, si besoin, médicaments, brossage ou trajet d’urgence chez votre vétérinaire. Les habitudes de votre chat sont respectées et vous recevez régulièrement de ses nouvelles par message. Les autres petits compagnons (poissons, rongeurs, oiseaux…) sont aussi pris en charge.',
          en: 'Home visits while you are away: daily care, cuddles and, if needed, medication, brushing or an emergency trip to your vet. Your cat’s routine is respected and you regularly get news by message. Other small companions (fish, rodents, birds…) are looked after too.',
          de: 'Hausbesuche während Ihrer Abwesenheit: tägliche Pflege, Streicheleinheiten und bei Bedarf Medikamente, Bürsten oder eine Notfallfahrt zu Ihrer Tierärztin oder Ihrem Tierarzt. Die Gewohnheiten Ihrer Katze werden respektiert, und Sie erhalten regelmässig Nachrichten. Auch andere kleine Mitbewohner (Fische, Nager, Vögel…) werden versorgt.',
          it: 'Visite a domicilio durante la vostra assenza: cure quotidiane, coccole e, se necessario, medicine, spazzolatura o un trasporto urgente dal vostro veterinario. Le abitudini del gatto vengono rispettate e ricevete regolarmente sue notizie per messaggio. Anche gli altri piccoli compagni (pesci, roditori, uccelli…) vengono accuditi.',
        },
      },
      {
        title: {
          fr: 'Comportementaliste chat (non vétérinaire)',
          en: 'Cat behaviourist (non-veterinary)',
          de: 'Katzenverhaltensberaterin (keine Tierärztin)',
          it: 'Comportamentalista felina (non veterinaria)',
        },
        text: {
          fr: 'Une consultation à domicile d’environ 2 h 30, si possible avec toutes les personnes du foyer : observation du lieu de vie et conseils pour comprendre votre chat, apaiser les comportements gênants (besoins hors bac, agressivité, cohabitation difficile) ou préparer un changement (bébé, nouveau conjoint, déménagement). Elle ne remplace pas un vétérinaire.',
          en: 'A home consultation of about 2½ hours, ideally with everyone in the household: a look at the cat’s surroundings and advice to understand your cat, calm troublesome behaviour (soiling outside the litter box, aggression, difficult cohabitation) or prepare for a change (a baby, a new partner, a move). It does not replace a vet.',
          de: 'Eine Beratung bei Ihnen zu Hause von etwa 2½ Stunden, wenn möglich mit allen Personen im Haushalt: Beobachtung des Lebensraums und Ratschläge, um Ihre Katze zu verstehen, störendes Verhalten zu beruhigen (Unsauberkeit, Aggressivität, schwieriges Zusammenleben) oder eine Veränderung vorzubereiten (Baby, neue Partnerin oder neuer Partner, Umzug). Sie ersetzt keinen Tierarzt.',
          it: 'Una consulenza a domicilio di circa 2 ore e mezza, se possibile con tutte le persone della casa: osservazione dell’ambiente e consigli per capire il vostro gatto, calmare i comportamenti fastidiosi (bisogni fuori dalla lettiera, aggressività, convivenza difficile) o preparare un cambiamento (un bebè, un nuovo partner, un trasloco). Non sostituisce il veterinario.',
        },
      },
    ],
    about: {
      fr: 'Passionnée par le monde félin, Estelle garde des chats depuis plus de 30 ans. Diplômée comportementaliste chat (non vétérinaire) en 2018, elle a aussi formé des cat sitters professionnels de 2021 à 2026. Luckycats est membre du collectif Catus (consultants en comportement) depuis 2020 et labellisé pour le cat sitting par Qualipet Sitting depuis 2023.',
      en: 'Passionate about cats, Estelle has been looking after them for over 30 years. She qualified as a cat behaviourist (non-veterinary) in 2018 and trained professional cat sitters from 2021 to 2026. Luckycats has been a member of the Catus collective (behaviour consultants) since 2020 and holds the Qualipet Sitting label for cat sitting since 2023.',
      de: 'Estelle ist eine leidenschaftliche Katzenfreundin und betreut seit über 30 Jahren Katzen. 2018 erhielt sie ihr Diplom als Katzenverhaltensberaterin (keine Tierärztin), und von 2021 bis 2026 bildete sie professionelle Katzensitter aus. Luckycats ist seit 2020 Mitglied des Kollektivs Catus (Verhaltensberatung) und seit 2023 von Qualipet Sitting für das Katzensitting zertifiziert.',
      it: 'Appassionata del mondo felino, Estelle si occupa di gatti da oltre 30 anni. Diplomata comportamentalista felina (non veterinaria) nel 2018, ha anche formato cat sitter professionisti dal 2021 al 2026. Luckycats è membro del collettivo Catus (consulenti del comportamento) dal 2020 ed è certificata per il cat sitting da Qualipet Sitting dal 2023.',
    },
    website: 'https://www.luckycats.ch/',
    instagram: 'https://www.instagram.com/luckycatslesheureuxchats/',
    facebook: 'https://www.facebook.com/profile.php?id=100039481723383',
    openingHours: null,
    photos: [
      {
        src: '/images/businesses/luckycats-estelle-franzone.webp',
        width: 450,
        height: 675,
        alt: {
          fr: 'Estelle Franzone, de Luckycats, souriante, avec des lunettes roses',
          en: 'Estelle Franzone of Luckycats, smiling, wearing pink glasses',
          de: 'Estelle Franzone von Luckycats, lächelnd, mit rosa Brille',
          it: 'Estelle Franzone di Luckycats, sorridente, con occhiali rosa',
        },
        credit: 'Luckycats',
        licence: 'Tous droits réservés, publié avec l’accord de Luckycats (02.11.2026)',
      },
      {
        src: '/images/businesses/luckycats-chat-bengal.webp',
        width: 828,
        height: 1600,
        alt: {
          fr: 'Un chat bengal tacheté assis sur un arbre à chat, qui regarde l’objectif',
          en: 'A spotted Bengal cat sitting on a cat tree, looking at the camera',
          de: 'Eine gefleckte Bengalkatze sitzt auf einem Kratzbaum und blickt in die Kamera',
          it: 'Un gatto bengala maculato seduto su un tiragraffi, che guarda l’obiettivo',
        },
        credit: 'Luckycats',
        licence: 'Tous droits réservés, publié avec l’accord de Luckycats (03.11.2026)',
      },
      {
        src: '/images/businesses/luckycats-chat-blanc.webp',
        width: 1200,
        height: 1561,
        alt: {
          fr: 'Un chat blanc à poils longs dressé sur ses pattes arrière, jouant avec un jouet vert',
          en: 'A long-haired white cat standing on its hind legs, playing with a green toy',
          de: 'Eine weisse Langhaarkatze steht auf den Hinterbeinen und spielt mit einem grünen Spielzeug',
          it: 'Un gatto bianco a pelo lungo in piedi sulle zampe posteriori, che gioca con un giocattolo verde',
        },
        credit: 'Luckycats',
        licence: 'Tous droits réservés, publié avec l’accord de Luckycats (03.11.2026)',
      },
      {
        src: '/images/businesses/luckycats-deux-chats.webp',
        width: 1200,
        height: 1313,
        alt: {
          fr: 'Deux chats sur un rebord de fenêtre : un tigré gris devant, un chat noir derrière',
          en: 'Two cats on a windowsill: a grey tabby in front, a black cat behind',
          de: 'Zwei Katzen auf einem Fenstersims: vorne eine graue Tigerkatze, dahinter eine schwarze Katze',
          it: 'Due gatti sul davanzale: un tigrato grigio davanti, un gatto nero dietro',
        },
        credit: 'Luckycats',
        licence: 'Tous droits réservés, publié avec l’accord de Luckycats (03.11.2026)',
      },
      {
        src: '/images/businesses/luckycats-chat-tigre.webp',
        width: 1200,
        height: 800,
        alt: {
          fr: 'Gros plan sur le visage d’un chat tigré aux yeux verts',
          en: 'Close-up of the face of a tabby cat with green eyes',
          de: 'Nahaufnahme des Gesichts einer Tigerkatze mit grünen Augen',
          it: 'Primo piano del muso di un gatto tigrato dagli occhi verdi',
        },
        credit: 'Luckycats',
        licence: 'Tous droits réservés, publié avec l’accord de Luckycats (03.11.2026)',
      },
      {
        src: '/images/businesses/luckycats-annonce.webp',
        width: 1167,
        height: 603,
        alt: {
          fr: 'Annonce Luckycats, avec les yeux d’un chat tigré : « Comportementaliste félin. Votre chat présente des comportements gênants ou inhabituels ? Conduites agressives, élimination hors bac, cohabitation, stress, etc. Solutions adaptées pour un chat serein et un foyer apaisé. Estelle Franzone, 076 384 01 37, www.luckycats.ch. Cat sitter (plus de 30 ans d’expérience). Partez l’esprit tranquille ! Visites à domicile pour chats et petits animaux. Bien-être animal, confiance, professionnalisme. »',
          en: 'Luckycats advertisement, with the eyes of a tabby cat (in French): “Cat behaviourist. Is your cat showing troublesome or unusual behaviour? Aggression, soiling outside the litter box, cohabitation, stress, etc. Tailored solutions for a serene cat and a peaceful home. Estelle Franzone, 076 384 01 37, www.luckycats.ch. Cat sitter (over 30 years of experience). Leave with peace of mind! Home visits for cats and small animals. Animal welfare, trust, professionalism.”',
          de: 'Anzeige von Luckycats mit den Augen einer Tigerkatze (auf Französisch): «Katzenverhaltensberaterin. Zeigt Ihre Katze störendes oder ungewöhnliches Verhalten? Aggressivität, Unsauberkeit, Zusammenleben, Stress usw. Passende Lösungen für eine gelassene Katze und ein ruhiges Zuhause. Estelle Franzone, 076 384 01 37, www.luckycats.ch. Katzensitterin (über 30 Jahre Erfahrung). Verreisen Sie beruhigt! Besuche zu Hause für Katzen und Kleintiere. Tierwohl, Vertrauen, Professionalität.»',
          it: 'Annuncio di Luckycats, con gli occhi di un gatto tigrato (in francese): «Comportamentalista felina. Il vostro gatto ha comportamenti fastidiosi o insoliti? Aggressività, bisogni fuori dalla lettiera, convivenza, stress, ecc. Soluzioni su misura per un gatto sereno e una casa tranquilla. Estelle Franzone, 076 384 01 37, www.luckycats.ch. Cat sitter (oltre 30 anni di esperienza). Partite tranquilli! Visite a domicilio per gatti e piccoli animali. Benessere animale, fiducia, professionalità.»',
        },
        credit: 'Luckycats',
        licence: 'Tous droits réservés, publié avec l’accord de Luckycats (03.11.2026)',
      },
    ],
    sources: [
      { label: 'Luckycats — site web', url: 'https://www.luckycats.ch/' },
      { label: 'Morges.info — informations et photos transmises par Luckycats, avec son accord (02–03.11.2026)' },
    ],
    lastVerified: '2026-11-03',
    editorial: { selected: true },
    commercial: { status: 'none' },
    market: {
      display: 'accessories',
      roof: 'awning',
      colors: ['#c0632b', '#f6e8d0', '#7a3e1c'],
      sign: { fr: 'CHATS', en: 'CATS', de: 'KATZEN', it: 'GATTI' },
    },
  },
  {
    id: 'chez-loubna',
    name: 'Chez Loubna',
    category: 'food',
    address: 'Grand-Rue 31, 1110 Morges',
    phone: '+41 79 959 68 92',
    email: 'chezloubna3@gmail.com',
    coordinates: null,
    description: {
      fr: 'Cuisine marocaine maison au cœur de Morges, sur place ou à emporter : couscous, tajines, pastillas, harira, pâtisseries marocaines et thé marocain.',
      en: 'Home-made Moroccan cooking in the heart of Morges, to eat in or take away: couscous, tagines, pastillas, harira, Moroccan pastries and Moroccan tea.',
      de: 'Hausgemachte marokkanische Küche im Herzen von Morges, vor Ort oder zum Mitnehmen: Couscous, Tajines, Pastillas, Harira, marokkanisches Gebäck und marokkanischer Tee.',
      it: 'Cucina marocchina fatta in casa nel cuore di Morges, sul posto o da asporto: cuscus, tajine, pastille, harira, dolci marocchini e tè marocchino.',
    },
    services: [
      {
        title: { fr: 'Sur place ou à emporter', en: 'Eat in or take away', de: 'Vor Ort oder zum Mitnehmen', it: 'Sul posto o da asporto' },
        text: {
          fr: 'Couscous, tajines, pastillas et autres spécialités marocaines, avec une cuisine ouverte en continu aux heures d’ouverture.',
          en: 'Couscous, tagines, pastillas and other Moroccan specialities, with the kitchen open throughout opening hours.',
          de: 'Couscous, Tajines, Pastillas und weitere marokkanische Spezialitäten, mit durchgehend warmer Küche während der Öffnungszeiten.',
          it: 'Cuscus, tajine, pastille e altre specialità marocchine, con la cucina aperta senza interruzione durante l’orario di apertura.',
        },
      },
      {
        title: { fr: 'Douceurs et thé', en: 'Sweets and tea', de: 'Süsses und Tee', it: 'Dolci e tè' },
        text: {
          fr: 'Pâtisseries marocaines et thé marocain, à déguster sur place ou à emporter.',
          en: 'Moroccan pastries and Moroccan tea, to enjoy on the spot or take away.',
          de: 'Marokkanisches Gebäck und marokkanischer Tee, vor Ort oder zum Mitnehmen.',
          it: 'Dolci marocchini e tè marocchino, da gustare sul posto o da portare via.',
        },
      },
    ],
    about: {
      fr: 'Une cuisine familiale, généreuse et préparée avec soin, aux saveurs traditionnelles et aux épices parfumées, servie avec le sourire dans une adresse conviviale de la Grand-Rue.',
      en: 'Generous family cooking, carefully prepared, with traditional flavours and fragrant spices, served with a smile at a friendly address on the Grand-Rue.',
      de: 'Grosszügige, sorgfältig zubereitete Familienküche mit traditionellen Aromen und duftenden Gewürzen, mit einem Lächeln serviert an einer gemütlichen Adresse an der Grand-Rue.',
      it: 'Una cucina di famiglia generosa e preparata con cura, dai sapori tradizionali e dalle spezie profumate, servita con il sorriso in un indirizzo accogliente della Grand-Rue.',
    },
    website: 'https://chezloubna.ch/',
    instagram: 'https://www.instagram.com/chezloubna2/',
    facebook: 'https://www.facebook.com/profile.php?id=61576461120789',
    openingHours: {
      text: {
        fr: ['Lundi : 10 h 30 – 18 h 30', 'Mardi, mercredi, jeudi et samedi : 9 h 30 – 18 h 30', 'Vendredi : 9 h 30 – 14 h 30 et 18 h – 22 h', 'Dimanche : fermé'],
        en: ['Monday: 10:30–18:30', 'Tuesday, Wednesday, Thursday and Saturday: 9:30–18:30', 'Friday: 9:30–14:30 and 18:00–22:00', 'Sunday: closed'],
        de: ['Montag: 10.30–18.30 Uhr', 'Dienstag, Mittwoch, Donnerstag und Samstag: 9.30–18.30 Uhr', 'Freitag: 9.30–14.30 und 18–22 Uhr', 'Sonntag: geschlossen'],
        it: ['Lunedì: 10.30–18.30', 'Martedì, mercoledì, giovedì e sabato: 9.30–18.30', 'Venerdì: 9.30–14.30 e 18–22', 'Domenica: chiuso'],
      },
      sources: [{ label: 'Morges.info — horaires transmis par Chez Loubna (06.11.2026)' }],
      lastVerified: '2026-11-06',
    },
    photos: [
      {
        src: '/images/businesses/chez-loubna-vitrine.webp',
        width: 1200,
        height: 675,
        alt: {
          fr: 'La vitrine de Chez Loubna, avec des lanternes, des plats en céramique peints et l’inscription « Cuisine marocaine sur place ou à emporter »',
          en: 'The window of Chez Loubna, with lanterns, painted ceramic plates and the words “Moroccan cooking, eat in or take away”',
          de: 'Das Schaufenster von Chez Loubna mit Laternen, bemalten Keramiktellern und der Aufschrift «Marokkanische Küche, vor Ort oder zum Mitnehmen»',
          it: 'La vetrina di Chez Loubna, con lanterne, piatti di ceramica dipinti e la scritta «Cucina marocchina sul posto o da asporto»',
        },
        credit: 'Chez Loubna',
        licence: 'Tous droits réservés, publié avec l’accord de Chez Loubna (06.11.2026)',
      },
      {
        src: '/images/businesses/chez-loubna-tajine.webp',
        width: 1086,
        height: 1448,
        alt: {
          fr: 'Un tajine aux pruneaux, abricots secs et graines de sésame, dans un plat en terre peint en bleu',
          en: 'A tagine with prunes, dried apricots and sesame seeds, in a blue painted earthenware dish',
          de: 'Eine Tajine mit Dörrpflaumen, getrockneten Aprikosen und Sesam in einer blau bemalten Tonschale',
          it: 'Un tajine con prugne secche, albicocche secche e semi di sesamo, in un piatto di terracotta dipinto di blu',
        },
        credit: 'Chez Loubna',
        licence: 'Tous droits réservés, publié avec l’accord de Chez Loubna (06.11.2026)',
      },
      {
        src: '/images/businesses/chez-loubna-couscous.webp',
        width: 901,
        height: 1600,
        alt: {
          fr: 'Deux grands plats de couscous aux légumes, pois chiches et oignons caramélisés aux raisins secs, en cuisine',
          en: 'Two large dishes of couscous with vegetables, chickpeas and caramelised onions with raisins, in the kitchen',
          de: 'Zwei grosse Platten Couscous mit Gemüse, Kichererbsen und karamellisierten Zwiebeln mit Rosinen, in der Küche',
          it: 'Due grandi piatti di cuscus con verdure, ceci e cipolle caramellate con uvetta, in cucina',
        },
        credit: 'Chez Loubna',
        licence: 'Tous droits réservés, publié avec l’accord de Chez Loubna (06.11.2026)',
      },
      {
        src: '/images/businesses/chez-loubna-logo.webp',
        width: 720,
        height: 720,
        alt: {
          fr: 'Le logo de Chez Loubna, cuisine marocaine, Grande Rue 31 à Morges',
          en: 'The logo of Chez Loubna, Moroccan cooking, Grande Rue 31 in Morges',
          de: 'Das Logo von Chez Loubna, marokkanische Küche, Grande Rue 31 in Morges',
          it: 'Il logo di Chez Loubna, cucina marocchina, Grande Rue 31 a Morges',
        },
        credit: 'Chez Loubna',
        licence: 'Tous droits réservés, publié avec l’accord de Chez Loubna (06.11.2026)',
      },
    ],
    sources: [
      { label: 'Chez Loubna — site web', url: 'https://chezloubna.ch/' },
      { label: 'Morges.info — informations et photos transmises par Chez Loubna, avec son accord (06.11.2026)' },
    ],
    lastVerified: '2026-11-06',
    editorial: { selected: true },
    commercial: { status: 'none' },
    market: {
      display: 'sweets',
      roof: 'awning',
      colors: ['#b3121a', '#fbf3e2', '#7c2d2a'],
      sign: { fr: 'PÂTISSERIE', en: 'PASTRIES', de: 'GEBÄCK', it: 'PASTICCERIA' },
    },
  },
  {
    id: 'lykke',
    name: 'lykke',
    category: 'food',
    person: 'Anne',
    address: 'Grand-Rue 89, 1110 Morges',
    email: 'info@lykke-conceptstore.ch',
    coordinates: null,
    description: {
      fr: 'Coffee shop, bar, boutique pop-up et lieu d’événements à l’ambiance scandinave, sur la Grand-Rue : café et pâtisseries maison le matin, lunch de saison à midi, cocktails, concerts et soirées humour le soir.',
      en: 'A coffee shop, bar, pop-up shop and events venue with a Scandinavian feel, on the Grand-Rue: coffee and home-made pastries in the morning, a seasonal lunch at midday, cocktails, concerts and comedy nights in the evening.',
      de: 'Coffee Shop, Bar, Pop-up-Laden und Veranstaltungsort mit skandinavischem Flair an der Grand-Rue: morgens Kaffee und hausgemachtes Gebäck, mittags ein saisonales Mittagessen, abends Cocktails, Konzerte und Comedy-Abende.',
      it: 'Coffee shop, bar, negozio pop-up e luogo di eventi dall’atmosfera scandinava, sulla Grand-Rue: caffè e dolci fatti in casa al mattino, pranzo di stagione a mezzogiorno, cocktail, concerti e serate comiche la sera.',
    },
    services: [
      {
        title: { fr: 'Le matin : coffee shop', en: 'Mornings: coffee shop', de: 'Morgens: Coffee Shop', it: 'Al mattino: coffee shop' },
        text: {
          fr: 'Cafés de spécialité, thés et boissons chaudes, avec des pâtisseries maison : roulés à la cannelle, cookies aux pépites de chocolat et autres douceurs. Un endroit pour bien commencer la journée, lire ou travailler au calme.',
          en: 'Speciality coffees, teas and hot drinks, with home-made pastries: cinnamon rolls, chocolate chip cookies and other treats. A place to start the day well, read or work in peace.',
          de: 'Spezialitätenkaffee, Tee und warme Getränke, dazu hausgemachtes Gebäck: Zimtschnecken, Schokoladen-Cookies und anderes Süsses. Ein Ort, um gut in den Tag zu starten, zu lesen oder in Ruhe zu arbeiten.',
          it: 'Caffè speciali, tè e bevande calde, con dolci fatti in casa: girelle alla cannella, biscotti con gocce di cioccolato e altre golosità. Un luogo per iniziare bene la giornata, leggere o lavorare in tranquillità.',
        },
      },
      {
        title: { fr: 'Midi et après-midi', en: 'Lunch and afternoon', de: 'Mittag und Nachmittag', it: 'Pranzo e pomeriggio' },
        text: {
          fr: 'Un lunch frais et de saison : selon la période, salades et soupes maison, quiches artisanales, tartare ou pinsa. L’après-midi, boissons chaudes et froides, bières scandinaves et vins locaux.',
          en: 'A fresh, seasonal lunch: depending on the time of year, home-made salads and soups, artisan quiches, tartare or pinsa. In the afternoon, hot and cold drinks, Scandinavian beers and local wines.',
          de: 'Ein frisches, saisonales Mittagessen: je nach Jahreszeit hausgemachte Salate und Suppen, handgemachte Quiches, Tatar oder Pinsa. Am Nachmittag warme und kalte Getränke, skandinavische Biere und lokale Weine.',
          it: 'Un pranzo fresco e di stagione: a seconda del periodo, insalate e zuppe fatte in casa, quiche artigianali, tartare o pinsa. Il pomeriggio, bevande calde e fredde, birre scandinave e vini locali.',
        },
      },
      {
        title: { fr: 'Le soir : bar et événements', en: 'Evenings: bar and events', de: 'Abends: Bar und Veranstaltungen', it: 'La sera: bar ed eventi' },
        text: {
          fr: 'Cocktails maison et planchettes à partager. Afterwork avec concert ou DJ le jeudi, soirées humour le vendredi, et régulièrement stand-up, théâtre d’improvisation, concerts ou conférences. Lors des événements, les planchettes se réservent à l’avance.',
          en: 'Home-made cocktails and boards to share. Afterwork with a concert or DJ on Thursdays, comedy nights on Fridays, and regular stand-up, improv theatre, concerts or talks. At events, boards should be booked in advance.',
          de: 'Hausgemachte Cocktails und Brettchen zum Teilen. Afterwork mit Konzert oder DJ am Donnerstag, Comedy-Abende am Freitag und regelmässig Stand-up, Improvisationstheater, Konzerte oder Vorträge. Bei Veranstaltungen werden die Brettchen im Voraus reserviert.',
          it: 'Cocktail della casa e taglieri da condividere. Afterwork con concerto o DJ il giovedì, serate comiche il venerdì e regolarmente stand-up, teatro d’improvvisazione, concerti o conferenze. Durante gli eventi, i taglieri si prenotano in anticipo.',
        },
      },
      {
        title: { fr: 'Boutique pop-up', en: 'Pop-up shop', de: 'Pop-up-Laden', it: 'Negozio pop-up' },
        text: {
          fr: 'Des objets de créatrices et créateurs scandinaves, à découvrir sur place.',
          en: 'Objects by Scandinavian designers, to discover on the spot.',
          de: 'Objekte von skandinavischen Designerinnen und Designern, vor Ort zu entdecken.',
          it: 'Oggetti di designer scandinavi, da scoprire sul posto.',
        },
      },
    ],
    about: {
      fr: 'Anne a ouvert le lykke en novembre 2023, après une reconversion professionnelle. Inspirée par ses voyages dans les pays scandinaves, elle a voulu y créer l’ambiance « hygge », cet art de vivre danois fait de bien-être, de réconfort et de plaisirs simples. Un lieu de partage et d’échanges, qui met à l’honneur des produits de qualité et locaux.',
      en: 'Anne opened the lykke in November 2023, after a career change. Inspired by her travels in the Scandinavian countries, she set out to create the “hygge” atmosphere, the Danish art of living made of well-being, comfort and simple pleasures. A place for sharing and meeting people, which puts quality, local products first.',
      de: 'Anne hat das lykke im November 2023 nach einer beruflichen Neuorientierung eröffnet. Inspiriert von ihren Reisen in die skandinavischen Länder wollte sie hier die «Hygge»-Stimmung schaffen, die dänische Lebenskunst aus Wohlbefinden, Geborgenheit und einfachen Freuden. Ein Ort zum Teilen und für Begegnungen, mit hochwertigen und lokalen Produkten.',
      it: 'Anne ha aperto il lykke nel novembre 2023, dopo una riconversione professionale. Ispirata dai suoi viaggi nei paesi scandinavi, ha voluto creare l’atmosfera «hygge», l’arte di vivere danese fatta di benessere, conforto e piaceri semplici. Un luogo di condivisione e di incontro, che mette in primo piano prodotti di qualità e locali.',
    },
    website: 'https://lykke-conceptstore.ch/',
    instagram: 'https://www.instagram.com/lykke_morges/',
    facebook: 'https://www.facebook.com/lykkemorges',
    openingHours: {
      text: {
        fr: ['Mardi et mercredi : 9 h – 19 h', 'Jeudi et vendredi : 9 h – 21 h', 'Samedi : 8 h – 19 h', 'Dimanche et lundi : fermé'],
        en: ['Tuesday and Wednesday: 9:00–19:00', 'Thursday and Friday: 9:00–21:00', 'Saturday: 8:00–19:00', 'Sunday and Monday: closed'],
        de: ['Dienstag und Mittwoch: 9–19 Uhr', 'Donnerstag und Freitag: 9–21 Uhr', 'Samstag: 8–19 Uhr', 'Sonntag und Montag: geschlossen'],
        it: ['Martedì e mercoledì: 9–19', 'Giovedì e venerdì: 9–21', 'Sabato: 8–19', 'Domenica e lunedì: chiuso'],
      },
      sources: [{ label: 'Morges.info — horaires transmis par le lykke (10.11.2026)' }],
      lastVerified: '2026-11-10',
    },
    photos: [
      {
        src: '/images/businesses/lykke-coin-hygge.webp',
        width: 900,
        height: 1200,
        alt: {
          fr: 'Un coin salon du lykke : deux fauteuils en bois avec des peaux de mouton, une cheminée décorative, des livres et les affiches « lykke » et « Hygge »',
          en: 'A sitting corner at the lykke: two wooden armchairs with sheepskins, a decorative fireplace, books and the “lykke” and “Hygge” posters',
          de: 'Eine Sitzecke im lykke: zwei Holzsessel mit Schaffellen, ein dekorativer Kamin, Bücher und die Plakate «lykke» und «Hygge»',
          it: 'Un angolo salotto del lykke: due poltrone di legno con pelli di montone, un camino decorativo, libri e i manifesti «lykke» e «Hygge»',
        },
        credit: 'lykke',
        licence: 'Tous droits réservés, publié avec l’accord du lykke (10.11.2026)',
      },
      {
        src: '/images/businesses/lykke-salle.webp',
        width: 1200,
        height: 900,
        alt: {
          fr: 'La salle du lykke côté rue : tables rondes, banquettes en cuir, carrelage en damier vert et blanc et plantes devant la vitrine',
          en: 'The street side of the lykke: round tables, leather benches, a green-and-white chequered floor and plants in front of the window',
          de: 'Der Raum des lykke zur Strasse hin: runde Tische, Lederbänke, grün-weiss karierter Boden und Pflanzen vor dem Schaufenster',
          it: 'La sala del lykke lato strada: tavoli rotondi, panche di pelle, pavimento a scacchi verde e bianco e piante davanti alla vetrina',
        },
        credit: 'lykke',
        licence: 'Tous droits réservés, publié avec l’accord du lykke (10.11.2026)',
      },
      {
        src: '/images/businesses/lykke-comptoir.webp',
        width: 1067,
        height: 1600,
        alt: {
          fr: 'Anne, qui a fondé le lykke, assise sur le comptoir en bois, devant les verres et les plantes du bar',
          en: 'Anne, who founded the lykke, sitting on the wooden counter, in front of the bar’s glasses and plants',
          de: 'Anne, die Gründerin des lykke, sitzt auf der Holztheke, vor den Gläsern und Pflanzen der Bar',
          it: 'Anne, che ha fondato il lykke, seduta sul bancone di legno, davanti ai bicchieri e alle piante del bar',
        },
        credit: 'lykke',
        licence: 'Tous droits réservés, publié avec l’accord du lykke (10.11.2026)',
      },
      {
        src: '/images/businesses/lykke-roules-cannelle.webp',
        width: 900,
        height: 1200,
        alt: {
          fr: 'Des roulés à la cannelle et des brioches sous des cloches en verre, devant la vitrine du café',
          en: 'Cinnamon rolls and buns under glass domes, in front of the café window',
          de: 'Zimtschnecken und Brioches unter Glasglocken, vor dem Fenster des Cafés',
          it: 'Girelle alla cannella e brioche sotto campane di vetro, davanti alla vetrina del caffè',
        },
        credit: 'lykke',
        licence: 'Tous droits réservés, publié avec l’accord du lykke (10.11.2026)',
      },
      {
        src: '/images/businesses/lykke-cocktails.webp',
        width: 1200,
        height: 1600,
        alt: {
          fr: 'Deux cocktails dans de grands verres ballon et une planchette avec rillettes, pain et cornichons, devant le comptoir marqué « lykke »',
          en: 'Two cocktails in large balloon glasses and a board with rillettes, bread and gherkins, in front of the counter marked “lykke”',
          de: 'Zwei Cocktails in grossen Ballongläsern und ein Brettchen mit Rillettes, Brot und Cornichons vor der Theke mit der Aufschrift «lykke»',
          it: 'Due cocktail in grandi bicchieri a palloncino e un tagliere con rillettes, pane e cetriolini, davanti al bancone con la scritta «lykke»',
        },
        credit: 'lykke',
        licence: 'Tous droits réservés, publié avec l’accord du lykke (10.11.2026)',
      },
      {
        src: '/images/businesses/lykke-planchette.webp',
        width: 900,
        height: 1200,
        alt: {
          fr: 'Une planchette de saucisson, pain et cornichons sur une table ronde, à côté d’un bouquet de fleurs séchées',
          en: 'A board of dried sausage, bread and gherkins on a round table, next to a bunch of dried flowers',
          de: 'Ein Brettchen mit Trockenwurst, Brot und Cornichons auf einem runden Tisch neben einem Strauss Trockenblumen',
          it: 'Un tagliere di salame, pane e cetriolini su un tavolo rotondo, accanto a un mazzo di fiori secchi',
        },
        credit: 'lykke',
        licence: 'Tous droits réservés, publié avec l’accord du lykke (10.11.2026)',
      },
      {
        src: '/images/businesses/lykke-grande-table.webp',
        width: 1200,
        height: 900,
        alt: {
          fr: 'Une grande table en bois entourée de chaises dépareillées, sous des suspensions bleues, dans une salle aux murs blancs et lambris verts',
          en: 'A long wooden table with mismatched chairs, under blue pendant lamps, in a room with white walls and green panelling',
          de: 'Ein langer Holztisch mit verschiedenen Stühlen unter blauen Hängelampen, in einem Raum mit weissen Wänden und grüner Täfelung',
          it: 'Un lungo tavolo di legno con sedie spaiate, sotto lampade a sospensione blu, in una sala con pareti bianche e rivestimenti verdi',
        },
        credit: 'lykke',
        licence: 'Tous droits réservés, publié avec l’accord du lykke (10.11.2026)',
      },
      {
        src: '/images/businesses/lykke-logo.webp',
        width: 1200,
        height: 1200,
        alt: {
          fr: 'Le logo du lykke : le mot « lykke » en blanc sous deux chevrons, dans un cercle vert sauge',
          en: 'The lykke logo: the word “lykke” in white under two chevrons, in a sage-green circle',
          de: 'Das Logo des lykke: das Wort «lykke» in Weiss unter zwei Winkeln, in einem salbeigrünen Kreis',
          it: 'Il logo del lykke: la parola «lykke» in bianco sotto due chevron, in un cerchio verde salvia',
        },
        credit: 'lykke',
        licence: 'Tous droits réservés, publié avec l’accord du lykke (10.11.2026)',
      },
    ],
    sources: [
      { label: 'lykke — site web', url: 'https://lykke-conceptstore.ch/' },
      { label: 'Morges.info — informations et photos transmises par le lykke, avec son accord (10.11.2026)' },
    ],
    lastVerified: '2026-11-10',
    editorial: { selected: true },
    commercial: { status: 'none' },
    market: {
      display: 'drinks',
      roof: 'gable',
      colors: ['#2f5d6e', '#efe3c8', '#1f3f4a'],
      sign: { fr: 'CAFÉ', en: 'CAFÉ', de: 'CAFÉ', it: 'CAFFÈ' },
    },
  },
  {
    id: 'bijouterie-golaz',
    name: 'Bijouterie Golaz',
    category: 'shops',
    address: 'Grand-Rue 57, 1110 Morges',
    phone: '+41 21 801 12 41',
    email: 'info@bijouteriegolaz.com',
    coordinates: null,
    description: {
      fr: 'Horloger, bijoutier et maison créatrice fondée en 1910 à Morges, sur la Grand-Rue depuis 1914. Son atelier crée bijoux, bagues de fiançailles et alliances sur mesure, en or écologique et pierres de source éthique.',
      en: 'Watchmaker, jeweller and creative house founded in Morges in 1910, on the Grand-Rue since 1914. Its workshop makes jewellery, engagement rings and wedding bands to measure, in ecological gold with ethically sourced stones.',
      de: 'Uhrmacher, Juwelier und Kreativhaus, 1910 in Morges gegründet, seit 1914 an der Grand-Rue. Die Werkstatt fertigt Schmuck, Verlobungsringe und Eheringe nach Mass, aus ökologischem Gold und Steinen aus ethischer Herkunft.',
      it: 'Orologeria, gioielleria e maison creativa fondata a Morges nel 1910, sulla Grand-Rue dal 1914. Il suo laboratorio crea gioielli, anelli di fidanzamento e fedi su misura, in oro ecologico e pietre di provenienza etica.',
    },
    services: [
      {
        title: { fr: 'Création sur mesure', en: 'Made to measure', de: 'Massanfertigung', it: 'Creazione su misura' },
        text: {
          fr: 'Bijoux, bagues de fiançailles et alliances imaginés et fabriqués dans l’atelier, avec plus de 3000 modèles d’alliances. Chaque pièce est unique, avec devis et prototype 3D offerts.',
          en: 'Jewellery, engagement rings and wedding bands designed and made in the workshop, with more than 3,000 wedding band designs. Each piece is unique, with a free quote and 3D prototype.',
          de: 'Schmuck, Verlobungs- und Eheringe, in der Werkstatt entworfen und gefertigt, mit über 3000 Ehering-Modellen. Jedes Stück ist ein Unikat; Offerte und 3D-Prototyp sind kostenlos.',
          it: 'Gioielli, anelli di fidanzamento e fedi ideati e realizzati nel laboratorio, con oltre 3000 modelli di fedi. Ogni pezzo è unico, con preventivo e prototipo 3D gratuiti.',
        },
      },
      {
        title: { fr: 'Atelier et services', en: 'Workshop and services', de: 'Werkstatt und Dienstleistungen', it: 'Laboratorio e servizi' },
        text: {
          fr: 'Réparation et transformation de bijoux, sertissage, gravure, gemmologie et expertise, réparation de montres.',
          en: 'Jewellery repair and remodelling, stone setting, engraving, gemmology and valuations, watch repair.',
          de: 'Reparatur und Umarbeitung von Schmuck, Fassen von Steinen, Gravur, Gemmologie und Expertisen, Uhrenreparatur.',
          it: 'Riparazione e trasformazione di gioielli, incastonatura, incisione, gemmologia e perizie, riparazione di orologi.',
        },
      },
    ],
    about: {
      fr: 'Une histoire de famille : depuis 1910, la passion du fondateur se transmet de génération en génération. Cinq générations plus tard, la maison allie l’artisanat, la technologie et l’émotion, sur la Grand-Rue où elle est installée depuis 1914.',
      en: 'A family story: since 1910, the founder’s passion has been handed down from generation to generation. Five generations later, the house combines craftsmanship, technology and emotion, on the Grand-Rue where it has been since 1914.',
      de: 'Eine Familiengeschichte: Seit 1910 wird die Leidenschaft des Gründers von Generation zu Generation weitergegeben. Fünf Generationen später verbindet das Haus Handwerk, Technologie und Emotion, an der Grand-Rue, wo es seit 1914 zu Hause ist.',
      it: 'Una storia di famiglia: dal 1910 la passione del fondatore si tramanda di generazione in generazione. Cinque generazioni dopo, la maison unisce artigianato, tecnologia ed emozione, sulla Grand-Rue dove si trova dal 1914.',
    },
    website: 'https://bijouteriegolaz.com/',
    instagram: 'https://www.instagram.com/golaz1910/',
    openingHours: {
      text: {
        fr: ['Lundi : fermé', 'Mardi à vendredi : 9 h – 12 h 30 et 13 h 45 – 18 h 30', 'Samedi : 9 h – 17 h'],
        en: ['Monday: closed', 'Tuesday to Friday: 9:00–12:30 and 13:45–18:30', 'Saturday: 9:00–17:00'],
        de: ['Montag: geschlossen', 'Dienstag bis Freitag: 9–12.30 und 13.45–18.30 Uhr', 'Samstag: 9–17 Uhr'],
        it: ['Lunedì: chiuso', 'Da martedì a venerdì: 9–12.30 e 13.45–18.30', 'Sabato: 9–17'],
      },
      sources: [{ label: 'Morges.info — horaires transmis par la Bijouterie Golaz (18.11.2026)' }],
      lastVerified: '2026-11-18',
    },
    photos: [
      {
        src: '/images/businesses/golaz-facade.webp',
        width: 905,
        height: 1200,
        alt: {
        fr: 'La façade de la Bijouterie Golaz sur la Grand-Rue : volets bleus, enseigne en fer forgé « Golaz » et bandeau « Horloger, bijoutier, Golaz 1910, maison créatrice » au-dessus des vitrines',
        en: 'The front of the Bijouterie Golaz on the Grand-Rue: blue shutters, a wrought-iron “Golaz” sign and the band “Horloger, bijoutier, Golaz 1910, maison créatrice” above the windows',
        de: 'Die Fassade der Bijouterie Golaz an der Grand-Rue: blaue Fensterläden, ein schmiedeeisernes Schild «Golaz» und der Schriftzug «Horloger, bijoutier, Golaz 1910, maison créatrice» über den Schaufenstern',
        it: 'La facciata della Bijouterie Golaz sulla Grand-Rue: persiane blu, un’insegna in ferro battuto «Golaz» e la scritta «Horloger, bijoutier, Golaz 1910, maison créatrice» sopra le vetrine',
      },
        credit: 'Bijouterie Golaz',
        licence: 'Tous droits réservés, publié avec l’accord de la Bijouterie Golaz (18.11.2026)',
      },
      {
        src: '/images/businesses/golaz-salon.webp',
        width: 1200,
        height: 675,
        alt: {
        fr: 'L’intérieur de la bijouterie : un canapé et des poufs en velours bleu canard autour d’une table ronde, des vitrines éclairées et le comptoir au diamant doré',
        en: 'Inside the shop: a sofa and poufs in teal velvet around a round table, lit display cases and the counter with its golden diamond',
        de: 'Im Geschäft: ein Sofa und Hocker aus petrolblauem Samt um einen runden Tisch, beleuchtete Vitrinen und die Theke mit dem goldenen Diamanten',
        it: 'L’interno della gioielleria: un divano e pouf in velluto blu petrolio attorno a un tavolo rotondo, vetrine illuminate e il bancone con il diamante dorato',
      },
        credit: 'Bijouterie Golaz',
        licence: 'Tous droits réservés, publié avec l’accord de la Bijouterie Golaz (18.11.2026)',
      },
      {
        src: '/images/businesses/golaz-comptoir.webp',
        width: 1181,
        height: 1200,
        alt: {
        fr: 'Le comptoir de la bijouterie, sous des suspensions dorées, avec une horloge murale et des niches éclairées où sont exposés des bijoux',
        en: 'The shop counter, under golden pendant lights, with a wall clock and lit niches displaying jewellery',
        de: 'Die Theke des Geschäfts unter goldenen Hängeleuchten, mit einer Wanduhr und beleuchteten Nischen mit Schmuck',
        it: 'Il bancone della gioielleria, sotto lampade a sospensione dorate, con un orologio a muro e nicchie illuminate con gioielli',
      },
        credit: 'Bijouterie Golaz',
        licence: 'Tous droits réservés, publié avec l’accord de la Bijouterie Golaz (18.11.2026)',
      },
      {
        src: '/images/businesses/golaz-table-conseil.webp',
        width: 675,
        height: 1200,
        alt: {
        fr: 'Une table de conseil en bois avec deux chaises en velours bleu canard, entre deux vitrines de verre, devant des niches éclairées',
        en: 'A wooden consultation table with two teal velvet chairs, between two glass display cases, in front of lit niches',
        de: 'Ein Beratungstisch aus Holz mit zwei petrolblauen Samtstühlen zwischen zwei Glasvitrinen, vor beleuchteten Nischen',
        it: 'Un tavolo di consulenza in legno con due sedie di velluto blu petrolio, tra due vetrine di vetro, davanti a nicchie illuminate',
      },
        credit: 'Bijouterie Golaz',
        licence: 'Tous droits réservés, publié avec l’accord de la Bijouterie Golaz (18.11.2026)',
      },
      {
        src: '/images/businesses/golaz-bijoux-emailles.webp',
        width: 1012,
        height: 1200,
        alt: {
        fr: 'Un bracelet, une bague et des pendentifs ronds émaillés, noir et or à motifs de spirales, présentés sur des supports blancs',
        en: 'An enamelled bangle, ring and round pendants in black and gold with spiral patterns, on white stands',
        de: 'Ein emaillierter Armreif, ein Ring und runde Anhänger in Schwarz und Gold mit Spiralmustern auf weissen Ständern',
        it: 'Un bracciale, un anello e pendenti rotondi smaltati, neri e oro con motivi a spirale, su supporti bianchi',
      },
        credit: 'Bijouterie Golaz',
        licence: 'Tous droits réservés, publié avec l’accord de la Bijouterie Golaz (18.11.2026)',
      },
    ],
    sources: [
      { label: 'Bijouterie Golaz — site web', url: 'https://bijouteriegolaz.com/' },
      { label: 'Morges.info — informations et photos transmises par la Bijouterie Golaz, avec son accord (18.11.2026)' },
    ],
    lastVerified: '2026-11-18',
    editorial: { selected: true },
    commercial: { status: 'none' },
    market: {
      display: 'jewelry',
      roof: 'gable',
      colors: ['#1f3f6e', '#f2e6cc', '#14264a'],
      sign: { fr: 'BIJOUX', en: 'JEWELLERY', de: 'SCHMUCK', it: 'GIOIELLI' },
    },
  },
  {
    id: 'vitalyfit',
    name: 'VitalyFit',
    category: 'health',
    address: 'Promenade de l’Eglantine 3, 1110 Morges',
    phone: '+41 79 327 55 37',
    email: 'contact@vitalyfit.ch',
    coordinates: null,
    description: {
      fr: 'Studio de fitness intimiste réservé aux femmes : au plus quatre personnes à la fois, un programme défini ensemble au départ, un accès 7 jours sur 7 et 24 heures sur 24 sur réservation, du coaching personnalisé et des massages.',
      en: 'An intimate fitness studio for women only: no more than four people at a time, a programme set up together at the start, access 7 days a week, 24 hours a day by booking, personal coaching and massages.',
      de: 'Ein intimes Fitnessstudio nur für Frauen: höchstens vier Personen gleichzeitig, ein zu Beginn gemeinsam erstelltes Programm, Zugang an 7 Tagen und rund um die Uhr nach Reservation, persönliches Coaching und Massagen.',
      it: 'Uno studio fitness intimo riservato alle donne: al massimo quattro persone alla volta, un programma definito insieme all’inizio, accesso 7 giorni su 7 e 24 ore su 24 su prenotazione, coaching personalizzato e massaggi.',
    },
    services: [
      {
        title: { fr: 'Le studio, 24 h/24', en: 'The studio, 24/7', de: 'Das Studio, rund um die Uhr', it: 'Lo studio, 24 ore su 24' },
        text: {
          fr: 'Un espace féminin, calme et discret, limité à quatre personnes en même temps. Après le choix de l’abonnement, le programme d’entraînement est défini lors des séances de départ ; ensuite, on vient librement, en réservant son créneau.',
          en: 'A calm, discreet space for women, limited to four people at a time. After choosing a membership, the training programme is set up in the first sessions; then members come when they like, booking their slot.',
          de: 'Ein ruhiger, diskreter Raum für Frauen, auf vier Personen gleichzeitig beschränkt. Nach der Wahl des Abos wird das Trainingsprogramm in den ersten Sitzungen festgelegt; danach kommt man frei und reserviert seinen Zeitraum.',
          it: 'Uno spazio femminile, calmo e discreto, limitato a quattro persone alla volta. Dopo la scelta dell’abbonamento, il programma di allenamento viene definito nelle prime sedute; poi si viene liberamente, prenotando la propria fascia oraria.',
        },
      },
      {
        title: { fr: 'Coaching personnalisé', en: 'Personal coaching', de: 'Persönliches Coaching', it: 'Coaching personalizzato' },
        text: {
          fr: 'Remise en forme, débuter une activité physique, perte de poids, force et tonicité, confiance et estime de soi. Les programmes reposent sur une régularité hebdomadaire.',
          en: 'Getting back in shape, starting physical activity, weight loss, strength and tone, confidence and self-esteem. The programmes are based on a weekly routine.',
          de: 'Wieder fit werden, mit Bewegung beginnen, Gewicht verlieren, Kraft und Straffheit, Selbstvertrauen und Selbstwertgefühl. Die Programme beruhen auf wöchentlicher Regelmässigkeit.',
          it: 'Rimettersi in forma, iniziare un’attività fisica, perdere peso, forza e tonicità, fiducia e autostima. I programmi si basano su una regolarità settimanale.',
        },
      },
      {
        title: { fr: 'Massages', en: 'Massages', de: 'Massagen', it: 'Massaggi' },
        text: {
          fr: 'Des massages pour femmes, dans un espace calme et chaleureux, pour relâcher les tensions et retrouver de l’équilibre.',
          en: 'Massages for women, in a calm and warm space, to release tension and find balance again.',
          de: 'Massagen für Frauen in einem ruhigen, warmen Raum, um Verspannungen zu lösen und wieder ins Gleichgewicht zu finden.',
          it: 'Massaggi per donne, in uno spazio calmo e accogliente, per sciogliere le tensioni e ritrovare l’equilibrio.',
        },
      },
    ],
    website: 'https://vitalyfit.ch/',
    openingHours: {
      text: {
        fr: ['Studio : accès 7 jours sur 7, 24 h sur 24 pour les abonnées, sur réservation du créneau'],
        en: ['Studio: access 7 days a week, 24 hours a day for members, by booking a slot'],
        de: ['Studio: Zugang an 7 Tagen, rund um die Uhr für Abonnentinnen, mit Reservation des Zeitraums'],
        it: ['Studio: accesso 7 giorni su 7, 24 ore su 24 per le abbonate, prenotando la fascia oraria'],
      },
      sources: [{ label: 'VitalyFit — site web', url: 'https://vitalyfit.ch/' }],
      lastVerified: '2026-11-18',
    },
    photos: [
      {
        src: '/images/businesses/vitalyfit-accueil.webp',
        width: 1200,
        height: 674,
        alt: {
        fr: 'L’accueil du studio VitalyFit : un comptoir en bois clair et verre blanc avec une orchidée, et derrière, la salle d’entraînement',
        en: 'The VitalyFit studio’s reception: a light wood and white glass counter with an orchid, and the training room behind it',
        de: 'Der Empfang des Studios VitalyFit: eine Theke aus hellem Holz und weissem Glas mit einer Orchidee, dahinter der Trainingsraum',
        it: 'L’accoglienza dello studio VitalyFit: un bancone in legno chiaro e vetro bianco con un’orchidea, e dietro la sala di allenamento',
      },
        credit: 'VitalyFit',
        licence: 'Tous droits réservés, publié avec l’accord de VitalyFit (18.11.2026)',
      },
      {
        src: '/images/businesses/vitalyfit-coach.webp',
        width: 675,
        height: 1200,
        alt: {
          fr: 'Une coach de VitalyFit, souriante, appuyée sur une barre de musculation, devant les appareils et un grand miroir',
          en: 'A VitalyFit coach, smiling, leaning on a barbell in front of the machines and a large mirror',
          de: 'Eine Trainerin von VitalyFit, lächelnd, auf eine Langhantel gestützt, vor den Geräten und einem grossen Spiegel',
          it: 'Una coach di VitalyFit, sorridente, appoggiata a un bilanciere, davanti alle macchine e a un grande specchio',
        },
        credit: 'VitalyFit',
        licence: 'Tous droits réservés, publié avec l’accord de VitalyFit (18.11.2026)',
      },
      {
        src: '/images/businesses/vitalyfit-cardio.webp',
        width: 1200,
        height: 560,
        alt: {
        fr: 'L’espace cardio : vélos d’appartement, tapis de course incurvé et machine elliptique devant un mur à lames de bois et un grand miroir',
        en: 'The cardio area: exercise bikes, a curved treadmill and an elliptical machine in front of a wood-slat wall and a large mirror',
        de: 'Der Cardiobereich: Heimtrainer, ein gebogenes Laufband und ein Crosstrainer vor einer Holzlamellenwand und einem grossen Spiegel',
        it: 'La zona cardio: cyclette, tapis roulant curvo e macchina ellittica davanti a una parete a listelli di legno e a un grande specchio',
      },
        credit: 'VitalyFit',
        licence: 'Tous droits réservés, publié avec l’accord de VitalyFit (18.11.2026)',
      },
      {
        src: '/images/businesses/vitalyfit-musculation.webp',
        width: 1200,
        height: 560,
        alt: {
        fr: 'Les appareils de musculation : une station multifonction et une presse à cuisses, entre des miroirs et un mur à lames de bois',
        en: 'The strength machines: a multi-station and a leg press, between mirrors and a wood-slat wall',
        de: 'Die Kraftgeräte: eine Multistation und eine Beinpresse zwischen Spiegeln und einer Holzlamellenwand',
        it: 'Le macchine per la muscolazione: una stazione multifunzione e una pressa per le gambe, tra specchi e una parete a listelli di legno',
      },
        credit: 'VitalyFit',
        licence: 'Tous droits réservés, publié avec l’accord de VitalyFit (18.11.2026)',
      },
      {
        src: '/images/businesses/vitalyfit-accueil-orchidee.webp',
        width: 900,
        height: 1200,
        alt: {
        fr: 'Une orchidée blanche dans une coupe de marbre sur le comptoir d’accueil, avec un écran et des cartes de visite',
        en: 'A white orchid in a marble bowl on the reception counter, with a screen and business cards',
        de: 'Eine weisse Orchidee in einer Marmorschale auf der Empfangstheke, mit einem Bildschirm und Visitenkarten',
        it: 'Un’orchidea bianca in una ciotola di marmo sul bancone dell’accoglienza, con uno schermo e biglietti da visita',
      },
        credit: 'VitalyFit',
        licence: 'Tous droits réservés, publié avec l’accord de VitalyFit (18.11.2026)',
      },
    ],
    sources: [
      { label: 'VitalyFit — site web', url: 'https://vitalyfit.ch/' },
      { label: 'Morges.info — informations et photos transmises par VitalyFit, avec son accord (18.11.2026)' },
    ],
    lastVerified: '2026-11-18',
    editorial: { selected: true },
    commercial: { status: 'none' },
    market: {
      display: 'services',
      roof: 'awning',
      colors: ['#5c7f48', '#f2efe4', '#3b5530'],
      sign: { fr: 'FITNESS', en: 'FITNESS', de: 'FITNESS', it: 'FITNESS' },
    },
  },
  {
    id: 'mon-petit-bali',
    name: 'Mon Petit Bali',
    category: 'health',
    person: 'Adeline',
    address: '1110 Morges',
    coordinates: null,
    description: {
      fr: 'Espace de bien-être holistique au cœur de Morges, à deux minutes à pied de la gare de Morges-Saint-Jean : un studio pour les cours et les ateliers, un cabinet pour les séances individuelles. Un refuge pour ralentir et revenir à soi.',
      en: 'A holistic well-being space in the heart of Morges, a two-minute walk from Morges-Saint-Jean station: a studio for classes and workshops, a treatment room for one-to-one sessions. A refuge for slowing down and coming back to yourself.',
      de: 'Ein ganzheitlicher Wohlfühlort im Herzen von Morges, zwei Gehminuten vom Bahnhof Morges-Saint-Jean: ein Studio für Kurse und Workshops, ein Praxisraum für Einzelsitzungen. Ein Rückzugsort, um langsamer zu werden und zu sich zurückzufinden.',
      it: 'Uno spazio di benessere olistico nel cuore di Morges, a due minuti a piedi dalla stazione di Morges-Saint-Jean: uno studio per corsi e laboratori, uno studio privato per le sedute individuali. Un rifugio per rallentare e ritornare a sé.',
    },
    services: [
      {
        title: { fr: 'Au studio', en: 'In the studio', de: 'Im Studio', it: 'Nello studio' },
        text: {
          fr: 'Méditation, bain sonore et rituel du matin ; danse (cours collectifs et privés), yoga et mouvement ; cercles de parole et cercles de femmes ; ateliers autour de l’intuition (oracles…) et soirées à thème, comme une soirée Harry Potter.',
          en: 'Meditation, sound baths and a morning ritual; dance (group and private classes), yoga and movement; talking circles and women’s circles; workshops on intuition (oracles…) and themed evenings, such as a Harry Potter night.',
          de: 'Meditation, Klangbad und Morgenritual; Tanz (Gruppen- und Privatstunden), Yoga und Bewegung; Gesprächs- und Frauenkreise; Workshops rund um die Intuition (Orakel…) und Themenabende, etwa ein Harry-Potter-Abend.',
          it: 'Meditazione, bagno sonoro e rituale del mattino; danza (corsi collettivi e privati), yoga e movimento; cerchi di parola e cerchi di donne; laboratori sull’intuizione (oracoli…) e serate a tema, come una serata Harry Potter.',
        },
      },
      {
        title: { fr: 'Au cabinet', en: 'In the treatment room', de: 'Im Praxisraum', it: 'Nello studio privato' },
        text: {
          fr: 'Des séances individuelles : thérapie, guidances, soins énergétiques et libérations émotionnelles (Adeline), massages (Lanka), kinésiologie (Timéa), coaching et autres accompagnements holistiques.',
          en: 'One-to-one sessions: therapy, guidance, energy work and emotional release (Adeline), massages (Lanka), kinesiology (Timéa), coaching and other holistic support.',
          de: 'Einzelsitzungen: Therapie, Begleitung, Energiearbeit und emotionale Befreiung (Adeline), Massagen (Lanka), Kinesiologie (Timéa), Coaching und weitere ganzheitliche Begleitung.',
          it: 'Sedute individuali: terapia, guida, trattamenti energetici e liberazione emotiva (Adeline), massaggi (Lanka), kinesiologia (Timéa), coaching e altri accompagnamenti olistici.',
        },
      },
    ],
    about: {
      fr: 'Créé par Adeline, Mon Petit Bali est avant tout une aventure humaine : un lieu sans jugement où l’on vient tel que l’on est, et où plusieurs intervenants passionnés font se rencontrer leurs pratiques, entre expériences collectives et accompagnements individuels.',
      en: 'Created by Adeline, Mon Petit Bali is above all a human adventure: a place free of judgement where people come as they are, and where several passionate practitioners bring their practices together, between group experiences and one-to-one support.',
      de: 'Mon Petit Bali, gegründet von Adeline, ist vor allem ein menschliches Abenteuer: ein Ort ohne Urteil, an den man kommt, wie man ist, und an dem mehrere engagierte Fachleute ihre Praktiken zusammenbringen, zwischen Gruppenerlebnissen und Einzelbegleitung.',
      it: 'Creato da Adeline, Mon Petit Bali è prima di tutto un’avventura umana: un luogo senza giudizio dove si viene come si è, e dove diversi operatori appassionati fanno incontrare le loro pratiche, tra esperienze collettive e accompagnamenti individuali.',
    },
    website: 'https://www.monpetitbali.com/',
    instagram: 'https://www.instagram.com/monpetitbali.ch/',
    openingHours: null,
    photos: [
      {
        src: '/images/businesses/mon-petit-bali-studio.webp',
        width: 1200,
        height: 1001,
        alt: {
          fr: 'Le studio de Mon Petit Bali à la lumière des bougies : des tapis, des coussins et des peaux sur le parquet, une guirlande lumineuse et des plantes séchées au mur',
          en: 'The Mon Petit Bali studio by candlelight: mats, cushions and sheepskins on the wooden floor, fairy lights and dried plants on the wall',
          de: 'Das Studio von Mon Petit Bali im Kerzenlicht: Matten, Kissen und Felle auf dem Parkett, eine Lichterkette und getrocknete Pflanzen an der Wand',
          it: 'Lo studio di Mon Petit Bali a lume di candela: tappetini, cuscini e pelli sul parquet, una ghirlanda luminosa e piante secche alla parete',
        },
        credit: 'Mon Petit Bali',
        licence: 'Tous droits réservés, publié avec l’accord de Mon Petit Bali (21.11.2026)',
      },
    ],
    sources: [
      { label: 'Mon Petit Bali — site web', url: 'https://www.monpetitbali.com/' },
      { label: 'Morges.info — informations et photo transmises par Mon Petit Bali, avec son accord (21.11.2026)' },
    ],
    lastVerified: '2026-11-21',
    editorial: { selected: true },
    commercial: { status: 'none' },
    market: {
      display: 'candles',
      roof: 'gable',
      colors: ['#a7864f', '#f6ecd8', '#6b4f2a'],
      sign: { fr: 'BIEN-ÊTRE', en: 'WELL-BEING', de: 'WELLNESS', it: 'BENESSERE' },
    },
  },
  {
    id: 'boutique-for-ever',
    name: 'Boutique For Ever',
    category: 'shops',
    address: 'Rue Centrale 1, 1110 Morges',
    phone: '+41 21 803 31 32',
    email: 'info@boutiqueforever.ch',
    coordinates: null,
    description: {
      fr: 'Boutique de robes de mariée et concept store au cœur de Morges. Depuis 2002, l’équipe accompagne les futures mariées, du premier essayage aux retouches réalisées dans son propre atelier de couture.',
      en: 'A bridal boutique and concept store in the heart of Morges. Since 2002, the team has been helping brides-to-be, from the first fitting to the alterations made in its own sewing workshop.',
      de: 'Brautmodengeschäft und Concept Store im Herzen von Morges. Seit 2002 begleitet das Team zukünftige Bräute, von der ersten Anprobe bis zu den Änderungen in der eigenen Schneiderwerkstatt.',
      it: 'Boutique di abiti da sposa e concept store nel cuore di Morges. Dal 2002 il team accompagna le future spose, dalla prima prova alle modifiche realizzate nel proprio laboratorio di sartoria.',
    },
    services: [
      {
        title: { fr: 'Robes de mariée', en: 'Wedding dresses', de: 'Brautkleider', it: 'Abiti da sposa' },
        text: {
          fr: 'Un accompagnement personnalisé pour trouver la tenue du grand jour, avec un large choix de robes de mariée et de tenues pour le cortège.',
          en: 'Personal guidance to find the outfit for the big day, with a wide choice of wedding dresses and outfits for the wedding party.',
          de: 'Persönliche Beratung, um das Outfit für den grossen Tag zu finden, mit einer grossen Auswahl an Brautkleidern und Outfits für die Hochzeitsgesellschaft.',
          it: 'Un accompagnamento personalizzato per trovare l’abito del grande giorno, con un’ampia scelta di abiti da sposa e di abiti per il corteo.',
        },
      },
      {
        title: { fr: 'L’atelier de couture', en: 'The sewing workshop', de: 'Die Schneiderwerkstatt', it: 'Il laboratorio di sartoria' },
        text: {
          fr: 'Au cœur de la boutique, les couturières réalisent les retouches. De l’essayage aux derniers réglages, la même équipe suit chaque mariée.',
          en: 'In the heart of the shop, the seamstresses make the alterations. From the fitting to the final adjustments, the same team follows each bride.',
          de: 'Mitten im Geschäft nehmen die Schneiderinnen die Änderungen vor. Von der Anprobe bis zu den letzten Anpassungen begleitet dasselbe Team jede Braut.',
          it: 'Nel cuore della boutique, le sarte realizzano le modifiche. Dalla prova agli ultimi ritocchi, lo stesso team segue ogni sposa.',
        },
      },
      {
        title: { fr: 'Le concept store', en: 'The concept store', de: 'Der Concept Store', it: 'Il concept store' },
        text: {
          fr: 'Un espace ouvert à toutes et à tous, où l’on entre librement pour flâner et découvrir des créations, des pièces mode, des accessoires ou un cadeau original.',
          en: 'A space open to everyone, where you can walk in freely to browse and discover new creations, fashion pieces, accessories or an original gift.',
          de: 'Ein Ort, der allen offensteht und den man frei betreten kann, um zu stöbern und neue Kreationen, Modestücke, Accessoires oder ein originelles Geschenk zu entdecken.',
          it: 'Uno spazio aperto a tutti, dove si entra liberamente per curiosare e scoprire nuove creazioni, capi di moda, accessori o un regalo originale.',
        },
      },
    ],
    about: {
      fr: 'Une maison familiale, installée à Morges depuis 2002, où l’on prend le temps de découvrir, d’échanger et de s’inspirer.',
      en: 'A family business, in Morges since 2002, where people take the time to discover, talk and find inspiration.',
      de: 'Ein Familienbetrieb, seit 2002 in Morges, wo man sich Zeit nimmt, um zu entdecken, sich auszutauschen und sich inspirieren zu lassen.',
      it: 'Un’attività di famiglia, a Morges dal 2002, dove ci si prende il tempo di scoprire, scambiare e lasciarsi ispirare.',
    },
    website: 'https://boutiqueforever.ch/',
    instagram: 'https://www.instagram.com/boutique8forever/',
    openingHours: {
      text: {
        fr: ['Lundi à vendredi : 9 h 30 – 12 h 30 et 14 h – 18 h 30', 'Samedi : 9 h – 12 h 30 et 13 h 30 – 17 h', 'Dimanche : fermé'],
        en: ['Monday to Friday: 9:30–12:30 and 14:00–18:30', 'Saturday: 9:00–12:30 and 13:30–17:00', 'Sunday: closed'],
        de: ['Montag bis Freitag: 9.30–12.30 und 14–18.30 Uhr', 'Samstag: 9–12.30 und 13.30–17 Uhr', 'Sonntag: geschlossen'],
        it: ['Da lunedì a venerdì: 9.30–12.30 e 14–18.30', 'Sabato: 9–12.30 e 13.30–17', 'Domenica: chiuso'],
      },
      sources: [{ label: 'Morges.info — horaires transmis par Boutique For Ever (28.11.2026)' }],
      lastVerified: '2026-11-28',
    },
    photos: [
      {
        src: '/images/businesses/boutique-for-ever-boutique.webp',
        width: 1024,
        height: 768,
        alt: {
          fr: 'L’intérieur de Boutique For Ever : un canapé et un fauteuil rose, des tables basses fleuries, des claustras en bois et, à droite, une rangée de robes de mariée',
          en: 'Inside Boutique For Ever: a sofa and a pink armchair, coffee tables with flowers, wooden screens and, on the right, a row of wedding dresses',
          de: 'Im Inneren von Boutique For Ever: ein Sofa und ein rosa Sessel, Beistelltische mit Blumen, Holzparavents und rechts eine Reihe Brautkleider',
          it: 'L’interno di Boutique For Ever: un divano e una poltrona rosa, tavolini con fiori, paraventi in legno e, a destra, una fila di abiti da sposa',
        },
        credit: 'Boutique For Ever',
        licence: 'Tous droits réservés, publié avec l’accord de Boutique For Ever (28.11.2026)',
      },
      {
        src: '/images/businesses/boutique-for-ever-equipe.webp',
        width: 1024,
        height: 768,
        alt: {
          fr: 'L’équipe de Boutique For Ever, quatre femmes souriantes assises sur un canapé devant les robes de mariée',
          en: 'The Boutique For Ever team, four smiling women sitting on a sofa in front of the wedding dresses',
          de: 'Das Team von Boutique For Ever, vier lächelnde Frauen auf einem Sofa vor den Brautkleidern',
          it: 'Il team di Boutique For Ever, quattro donne sorridenti sedute su un divano davanti agli abiti da sposa',
        },
        credit: 'Boutique For Ever',
        licence: 'Tous droits réservés, publié avec l’accord de Boutique For Ever (28.11.2026)',
      },
      {
        src: '/images/businesses/boutique-for-ever-robes.webp',
        width: 1024,
        height: 683,
        alt: {
          fr: 'Huit jeunes femmes dans la boutique, sept en robe de mariée et une en robe longue bleue',
          en: 'Eight young women in the shop, seven in wedding dresses and one in a long blue dress',
          de: 'Acht junge Frauen im Geschäft, sieben in Brautkleidern und eine in einem langen blauen Kleid',
          it: 'Otto giovani donne nella boutique, sette in abito da sposa e una in un lungo abito blu',
        },
        credit: 'Boutique For Ever',
        licence: 'Tous droits réservés, publié avec l’accord de Boutique For Ever (28.11.2026)',
      },
      {
        src: '/images/businesses/boutique-for-ever-demoiselle.webp',
        width: 683,
        height: 1024,
        alt: {
          fr: 'Une demoiselle d’honneur en robe longue vert sauge, un coussin d’alliances à la main, devant les robes de mariée',
          en: 'A bridesmaid in a long sage-green dress, holding a ring cushion, in front of the wedding dresses',
          de: 'Eine Brautjungfer in einem langen salbeigrünen Kleid mit einem Ringkissen in der Hand vor den Brautkleidern',
          it: 'Una damigella in un lungo abito verde salvia, con un cuscino portafedi in mano, davanti agli abiti da sposa',
        },
        credit: 'Boutique For Ever',
        licence: 'Tous droits réservés, publié avec l’accord de Boutique For Ever (28.11.2026)',
      },
    ],
    sources: [
      { label: 'Boutique For Ever — site web', url: 'https://boutiqueforever.ch/' },
      { label: 'Morges.info — informations et photos transmises par Boutique For Ever, avec son accord (28.11.2026)' },
    ],
    lastVerified: '2026-11-28',
    editorial: { selected: true },
    commercial: { status: 'none' },
    market: {
      display: 'textiles',
      roof: 'awning',
      colors: ['#d98b97', '#fbf3ef', '#8c4a5a'],
      sign: { fr: 'MARIAGE', en: 'BRIDAL', de: 'BRAUTMODE', it: 'SPOSA' },
    },
  },
  {
    id: 'magasin-du-monde',
    name: 'Magasin du Monde de Morges',
    category: 'shops',
    address: 'Rue des Fossés 51, 1110 Morges',
    addressNote: 'Derrière la poste',
    coordinates: null,
    description: {
      fr: 'Boutique de commerce équitable tenue par une vingtaine de bénévoles, derrière la poste : produits alimentaires et artisanat venus principalement de pays émergents, avec les projets qu’il y a derrière.',
      en: 'A fair-trade shop run by some twenty volunteers, behind the post office: food and crafts mainly from emerging countries, with the projects behind them.',
      de: 'Ein Fair-Trade-Laden hinter der Post, geführt von rund zwanzig Freiwilligen: Lebensmittel und Kunsthandwerk vor allem aus Schwellenländern, mit den Projekten, die dahinterstehen.',
      it: 'Un negozio di commercio equo gestito da una ventina di volontari, dietro la posta: prodotti alimentari e artigianato provenienti soprattutto da Paesi emergenti, con i progetti che ci sono dietro.',
    },
    services: [
      {
        title: { fr: 'Épicerie équitable', en: 'Fair-trade grocery', de: 'Fairer Lebensmittelladen', it: 'Alimentari equi' },
        text: {
          fr: 'Cafés, thés, tisanes et autres produits alimentaires du commerce équitable, souvent biologiques.',
          en: 'Fair-trade coffees, teas, herbal teas and other foods, often organic.',
          de: 'Kaffee, Tee, Kräutertee und weitere Lebensmittel aus fairem Handel, oft biologisch.',
          it: 'Caffè, tè, tisane e altri prodotti alimentari del commercio equo, spesso biologici.',
        },
      },
      {
        title: { fr: 'Artisanat et cadeaux', en: 'Crafts and gifts', de: 'Kunsthandwerk und Geschenke', it: 'Artigianato e regali' },
        text: {
          fr: 'Sculptures, vaisselle, sacs, accessoires et idées cadeaux, avec des informations sur les artisans et les projets soutenus.',
          en: 'Sculptures, tableware, bags, accessories and gift ideas, with information on the craftspeople and the projects supported.',
          de: 'Skulpturen, Geschirr, Taschen, Accessoires und Geschenkideen, mit Informationen zu den Kunsthandwerkern und den unterstützten Projekten.',
          it: 'Sculture, stoviglie, borse, accessori e idee regalo, con informazioni sugli artigiani e sui progetti sostenuti.',
        },
      },
    ],
    about: {
      fr: 'Membre de l’Association romande des Magasins du Monde, le magasin est né à Morges vers 1979 : les marchandises étaient alors vendues sur une charrette tirée jusqu’au marché, une fois par mois. Après la salle de paroisse, la rue de la Gare et la rue des Charpentiers, il est installé depuis juin 2016 à la rue des Fossés, dans des locaux de la Ville de Morges.',
      en: 'A member of the Association romande des Magasins du Monde, the shop began in Morges around 1979, when goods were sold from a cart pulled to the market once a month. After the parish hall, the Rue de la Gare and the Rue des Charpentiers, it has been on the Rue des Fossés since June 2016, in premises owned by the Town of Morges.',
      de: 'Der Laden, Mitglied der Association romande des Magasins du Monde, entstand um 1979 in Morges: Damals wurden die Waren einmal im Monat von einem Handwagen auf dem Markt verkauft. Nach dem Kirchgemeindesaal, der Rue de la Gare und der Rue des Charpentiers befindet er sich seit Juni 2016 an der Rue des Fossés, in Räumen der Stadt Morges.',
      it: 'Membro dell’Association romande des Magasins du Monde, il negozio è nato a Morges verso il 1979, quando la merce veniva venduta da un carretto portato al mercato una volta al mese. Dopo la sala parrocchiale, la Rue de la Gare e la Rue des Charpentiers, dal giugno 2016 si trova in Rue des Fossés, in locali della Città di Morges.',
    },
    website: 'https://mdm.ch/magasins/morges/',
    instagram: 'https://www.instagram.com/mdm_morges/',
    facebook: 'https://www.facebook.com/mdmmorges/',
    openingHours: {
      text: {
        fr: ['Lundi : 12 h – 18 h', 'Mardi à vendredi : 9 h – 18 h non-stop', 'Samedi : 9 h – 15 h', 'Horaires adaptés lors des manifestations de la Ville (nocturnes)'],
        en: ['Monday: 12:00–18:00', 'Tuesday to Friday: 9:00–18:00, open all day', 'Saturday: 9:00–15:00', 'Hours adapted during town events (late openings)'],
        de: ['Montag: 12–18 Uhr', 'Dienstag bis Freitag: 9–18 Uhr durchgehend', 'Samstag: 9–15 Uhr', 'Angepasste Öffnungszeiten bei Anlässen der Stadt (Abendverkauf)'],
        it: ['Lunedì: 12–18', 'Da martedì a venerdì: 9–18 orario continuato', 'Sabato: 9–15', 'Orari adattati durante le manifestazioni della Città (aperture serali)'],
      },
      sources: [{ label: 'Morges.info — horaires transmis par le Magasin du Monde de Morges (28.11.2026)' }],
      lastVerified: '2026-11-28',
    },
    photos: [
      {
        src: '/images/businesses/magasin-du-monde-artisanat.webp',
        width: 971,
        height: 1200,
        alt: {
          fr: 'L’artisanat du Magasin du Monde de Morges : statuettes en bronze et figurines perlées sur des étagères en bambou, bols bleus et blancs, sacs suspendus au mur',
          en: 'Crafts at the Magasin du Monde de Morges: bronze statuettes and beaded figures on bamboo shelves, blue and white bowls, bags hanging on the wall',
          de: 'Kunsthandwerk im Magasin du Monde de Morges: Bronzestatuetten und Perlenfiguren auf Bambusregalen, blau-weisse Schalen, Taschen an der Wand',
          it: 'L’artigianato del Magasin du Monde de Morges: statuette in bronzo e figurine di perline su scaffali di bambù, ciotole bianche e blu, borse appese al muro',
        },
        credit: 'Magasin du Monde de Morges',
        licence: 'Tous droits réservés, publié avec l’accord du Magasin du Monde de Morges (28.11.2026)',
      },
      {
        src: '/images/businesses/magasin-du-monde-cafe-the.webp',
        width: 906,
        height: 1200,
        alt: {
          fr: 'Le rayon cafés et thés équitables du Magasin du Monde de Morges, à côté de théières, de tasses et de gourdes',
          en: 'The fair-trade coffee and tea shelves of the Magasin du Monde de Morges, next to teapots, cups and bottles',
          de: 'Das Regal mit fairem Kaffee und Tee im Magasin du Monde de Morges, neben Teekannen, Tassen und Trinkflaschen',
          it: 'Lo scaffale di caffè e tè equi del Magasin du Monde de Morges, accanto a teiere, tazze e borracce',
        },
        credit: 'Magasin du Monde de Morges',
        licence: 'Tous droits réservés, publié avec l’accord du Magasin du Monde de Morges (28.11.2026)',
      },
    ],
    sources: [
      { label: 'Magasins du Monde — page du magasin de Morges', url: 'https://mdm.ch/magasins/morges/' },
      { label: 'Morges.info — informations et photos transmises par le Magasin du Monde de Morges, avec son accord (28.11.2026)' },
    ],
    lastVerified: '2026-11-28',
    editorial: { selected: true },
    commercial: { status: 'none' },
    market: {
      display: 'ceramics',
      roof: 'awning',
      colors: ['#c08a1e', '#f6ecd8', '#6b4a1a'],
      sign: { fr: 'ÉQUITABLE', en: 'FAIR TRADE', de: 'FAIR TRADE', it: 'EQUO' },
    },
  },
  {
    id: 'aux-petits-soi',
    name: 'Aux Petits Soi',
    category: 'health',
    address: 'Chemin de la Brume 2, 1110 Morges',
    addressNote: '2e étage',
    email: 'auxpetits-soi@hotmail.com',
    coordinates: null,
    description: {
      fr: 'Un cabinet de bien-être au cœur de Morges, dédié à la reconnexion à soi : soins holistiques, soins énergétiques et coaching PNL, pour les adultes et les enfants dès 7 ans.',
      en: 'A well-being practice in the heart of Morges, devoted to reconnecting with yourself: holistic care, energy work and NLP coaching, for adults and children from the age of 7.',
      de: 'Eine Wohlfühlpraxis im Herzen von Morges, die der Wiederverbindung mit sich selbst gewidmet ist: ganzheitliche Behandlungen, Energiearbeit und NLP-Coaching, für Erwachsene und Kinder ab 7 Jahren.',
      it: 'Uno studio di benessere nel cuore di Morges, dedicato a ritrovare il contatto con sé: trattamenti olistici, trattamenti energetici e coaching PNL, per adulti e bambini dai 7 anni.',
    },
    services: [
      {
        title: { fr: 'Soins holistiques et énergétiques', en: 'Holistic care and energy work', de: 'Ganzheitliche Behandlungen und Energiearbeit', it: 'Trattamenti olistici ed energetici' },
        text: {
          fr: 'Un accompagnement qui prend en compte le corps, les émotions, l’énergie et l’histoire de chacun : enfant intérieur, mémoires familiales ou exploration symbolique des vies antérieures.',
          en: 'Support that takes into account each person’s body, emotions, energy and story: the inner child, family memories or a symbolic exploration of past lives.',
          de: 'Eine Begleitung, die Körper, Gefühle, Energie und die eigene Geschichte berücksichtigt: inneres Kind, Familienerinnerungen oder eine symbolische Erkundung früherer Leben.',
          it: 'Un accompagnamento che tiene conto del corpo, delle emozioni, dell’energia e della storia di ciascuno: bambino interiore, memorie familiari o esplorazione simbolica delle vite passate.',
        },
      },
      {
        title: { fr: 'Coaching PNL', en: 'NLP coaching', de: 'NLP-Coaching', it: 'Coaching PNL' },
        text: {
          fr: 'Un accompagnement personnalisé, à son rythme, pour explorer ses ressources et retrouver son équilibre intérieur.',
          en: 'Personal support, at your own pace, to explore your resources and find your inner balance again.',
          de: 'Eine persönliche Begleitung im eigenen Tempo, um die eigenen Ressourcen zu entdecken und das innere Gleichgewicht wiederzufinden.',
          it: 'Un accompagnamento personalizzato, al proprio ritmo, per esplorare le proprie risorse e ritrovare l’equilibrio interiore.',
        },
      },
      {
        title: { fr: 'Bijoux', en: 'Jewellery', de: 'Schmuck', it: 'Gioielli' },
        text: {
          fr: 'Des bracelets et des bagues en pierres et en perles, créés par Aux Petits Soi.',
          en: 'Bracelets and rings made of stones and beads, created by Aux Petits Soi.',
          de: 'Armbänder und Ringe aus Steinen und Perlen, von Aux Petits Soi gestaltet.',
          it: 'Braccialetti e anelli di pietre e perle, creati da Aux Petits Soi.',
        },
      },
    ],
    note: {
      fr: 'Ces soins ne remplacent en aucun cas un avis ni un traitement médical.',
      en: 'These treatments never replace medical advice or treatment.',
      de: 'Diese Behandlungen ersetzen in keinem Fall eine ärztliche Beratung oder Behandlung.',
      it: 'Questi trattamenti non sostituiscono in alcun caso un parere né un trattamento medico.',
    },
    website: 'https://www.auxpetits-soi.ch/',
    instagram: 'https://www.instagram.com/aux_petits_soi/',
    openingHours: null,
    photos: [
      {
        src: '/images/businesses/aux-petits-soi-lac.webp',
        width: 1080,
        height: 1080,
        alt: {
          fr: 'Une femme de dos au bord du Léman, une chemise blanche brodée d’un œil, un panier à pompons à ses pieds ; au loin, une barque à voiles latines et les montagnes',
          en: 'A woman seen from behind by Lake Geneva, in a white shirt embroidered with an eye, a basket with pompoms at her feet; in the distance, a lateen-sailed boat and the mountains',
          de: 'Eine Frau von hinten am Genfersee, in einem weissen Hemd mit gesticktem Auge, ein Korb mit Bommeln zu ihren Füssen; in der Ferne ein Lastsegelschiff und die Berge',
          it: 'Una donna di spalle sulla riva del Lemano, con una camicia bianca ricamata con un occhio e un cesto con pompon ai suoi piedi; in lontananza, una barca a vela latina e le montagne',
        },
        credit: 'Aux Petits Soi',
        licence: 'Tous droits réservés, publié avec l’accord d’Aux Petits Soi (28.11.2026)',
      },
      {
        src: '/images/businesses/aux-petits-soi-bracelet.webp',
        width: 1080,
        height: 1080,
        alt: {
          fr: 'Une main tenant une tasse, au poignet un bracelet de chaînes dorées et de pierres blanches d’Aux Petits Soi',
          en: 'A hand holding a mug, with an Aux Petits Soi bracelet of gold chains and white stones on the wrist',
          de: 'Eine Hand, die eine Tasse hält, am Handgelenk ein Armband von Aux Petits Soi aus goldenen Ketten und weissen Steinen',
          it: 'Una mano che regge una tazza, al polso un braccialetto di catenine dorate e pietre bianche di Aux Petits Soi',
        },
        credit: 'Aux Petits Soi',
        licence: 'Tous droits réservés, publié avec l’accord d’Aux Petits Soi (28.11.2026)',
      },
      {
        src: '/images/businesses/aux-petits-soi-bagues.webp',
        width: 967,
        height: 1080,
        alt: {
          fr: 'Une main portant des bagues de perles et des bracelets de pierres violettes et de chaînes argentées d’Aux Petits Soi',
          en: 'A hand wearing Aux Petits Soi rings of beads and bracelets of purple stones and silver chains',
          de: 'Eine Hand mit Perlenringen und Armbändern aus violetten Steinen und silbernen Ketten von Aux Petits Soi',
          it: 'Una mano con anelli di perle e braccialetti di pietre viola e catenine argentate di Aux Petits Soi',
        },
        credit: 'Aux Petits Soi',
        licence: 'Tous droits réservés, publié avec l’accord d’Aux Petits Soi (28.11.2026)',
      },
    ],
    sources: [
      { label: 'Aux Petits Soi — site web', url: 'https://www.auxpetits-soi.ch/' },
      { label: 'Morges.info — informations et photos transmises par Aux Petits Soi, avec son accord (28.11.2026)' },
    ],
    lastVerified: '2026-11-28',
    editorial: { selected: true },
    commercial: { status: 'none' },
    market: {
      display: 'soap',
      roof: 'gable',
      colors: ['#9a6f95', '#f6eef4', '#5e3f5a'],
      sign: { fr: 'SOINS', en: 'CARE', de: 'PFLEGE', it: 'CURA' },
    },
  },
  {
    id: 'phenix-en-soi',
    name: 'Phénix en soi',
    category: 'health',
    person: 'Maude',
    address: '1110 Morges',
    addressNote: 'Séances à Morges ou en ligne',
    email: 'phenixensoi.info@gmail.com',
    coordinates: null,
    description: {
      fr: 'Constellations familiales et systémiques, coaching holistique et Human Design, thérapie psycho-spirituelle, Psycho-Tarot : Maude accompagne en séances individuelles à Morges ou en ligne, et en ateliers de groupe.',
      en: 'Family and systemic constellations, holistic coaching and Human Design, psycho-spiritual therapy, Psycho-Tarot: Maude offers one-to-one sessions in Morges or online, and group workshops.',
      de: 'Familien- und Systemaufstellungen, ganzheitliches Coaching und Human Design, psycho-spirituelle Therapie, Psycho-Tarot: Maude begleitet in Einzelsitzungen in Morges oder online sowie in Gruppenworkshops.',
      it: 'Costellazioni familiari e sistemiche, coaching olistico e Human Design, terapia psico-spirituale, Psycho-Tarot: Maude accompagna con sedute individuali a Morges o online e con laboratori di gruppo.',
    },
    services: [
      {
        title: { fr: 'Constellations familiales et systémiques', en: 'Family and systemic constellations', de: 'Familien- und Systemaufstellungen', it: 'Costellazioni familiari e sistemiche' },
        text: {
          fr: 'En tête-à-tête ou en atelier de groupe, pour retrouver sa juste place, déposer ses fardeaux et dépasser ses blocages, sur tous les thèmes : amour, famille, travail, développement personnel.',
          en: 'One to one or in a group workshop, to find your rightful place, lay down your burdens and move past your blocks, on any theme: love, family, work, personal growth.',
          de: 'Einzeln oder im Gruppenworkshop, um den eigenen Platz zu finden, Lasten abzulegen und Blockaden zu überwinden, zu allen Themen: Liebe, Familie, Beruf, persönliche Entwicklung.',
          it: 'A tu per tu o in laboratorio di gruppo, per ritrovare il proprio posto, deporre i propri fardelli e superare i blocchi, su ogni tema: amore, famiglia, lavoro, crescita personale.',
        },
      },
      {
        title: { fr: 'Coaching holistique et Human Design', en: 'Holistic coaching and Human Design', de: 'Ganzheitliches Coaching und Human Design', it: 'Coaching olistico e Human Design' },
        text: {
          fr: 'Une séance personnalisée pour mieux se connaître, se réaligner sur son fonctionnement énergétique et avancer avec des ressources concrètes.',
          en: 'A personal session to know yourself better, realign with how your energy works and move forward with concrete resources.',
          de: 'Eine persönliche Sitzung, um sich besser kennenzulernen, sich auf die eigene energetische Funktionsweise neu auszurichten und mit konkreten Ressourcen weiterzugehen.',
          it: 'Una seduta personalizzata per conoscersi meglio, riallinearsi al proprio funzionamento energetico e andare avanti con risorse concrete.',
        },
      },
      {
        title: { fr: 'Thérapie psycho-spirituelle', en: 'Psycho-spiritual therapy', de: 'Psycho-spirituelle Therapie', it: 'Terapia psico-spirituale' },
        text: {
          fr: 'Sous la forme d’un voyage intérieur, pour aller à la rencontre de l’origine de ses difficultés ou de ses blocages, les dépasser et réactiver ses ressources.',
          en: 'An inner journey to meet the origin of your difficulties or blocks, move past them and reawaken your resources.',
          de: 'Als innere Reise, um dem Ursprung der eigenen Schwierigkeiten oder Blockaden zu begegnen, sie zu überwinden und die eigenen Ressourcen wieder zu wecken.',
          it: 'Sotto forma di viaggio interiore, per andare all’origine delle proprie difficoltà o dei propri blocchi, superarli e riattivare le proprie risorse.',
        },
      },
      {
        title: { fr: 'Psycho-Tarot', en: 'Psycho-Tarot', de: 'Psycho-Tarot', it: 'Psycho-Tarot' },
        text: {
          fr: 'Le tarot utilisé comme outil projectif, dans la lignée de Carl Gustav Jung et de Denise Roussel : un miroir de soi qui aide à exprimer ce qui se joue en soi et à faire émerger des prises de conscience. Pas de prédictions : on parle de sa vie ici et maintenant (travail, relations, projets) et de ce qui peut changer pour avancer.',
          en: 'Tarot used as a projective tool, in the line of Carl Gustav Jung and Denise Roussel: a mirror of oneself that helps express what is going on inside and bring new insights. No predictions: the session is about your life here and now (work, relationships, plans) and what can change to move forward.',
          de: 'Tarot als projektives Werkzeug, in der Tradition von Carl Gustav Jung und Denise Roussel: ein Spiegel seiner selbst, der hilft auszudrücken, was in einem vorgeht, und neue Erkenntnisse zu gewinnen. Keine Vorhersagen: Es geht um das eigene Leben im Hier und Jetzt (Beruf, Beziehungen, Projekte) und darum, was sich ändern kann, um weiterzukommen.',
          it: 'I tarocchi usati come strumento proiettivo, sulla scia di Carl Gustav Jung e di Denise Roussel: uno specchio di sé che aiuta a esprimere ciò che accade dentro di sé e a far emergere nuove consapevolezze. Nessuna predizione: si parla della propria vita qui e ora (lavoro, relazioni, progetti) e di ciò che può cambiare per andare avanti.',
        },
      },
    ],
    about: {
      fr: 'Maude se présente comme thérapeute psycho-spirituelle, coach holistique et facilitatrice en constellations systémiques, multi-certifiée et agréée ASCA. Son accompagnement s’appuie sur deux axes : la psychologie et la psychopratique d’un côté, l’énergétique et l’intuition de l’autre.',
      en: 'Maude describes herself as a psycho-spiritual therapist, holistic coach and systemic constellations facilitator, with several certifications and ASCA approval. Her support rests on two pillars: psychology and psychopractice on one side, energy work and intuition on the other.',
      de: 'Maude stellt sich als psycho-spirituelle Therapeutin, ganzheitlicher Coach und Leiterin von Systemaufstellungen vor, mehrfach zertifiziert und ASCA-anerkannt. Ihre Begleitung stützt sich auf zwei Achsen: Psychologie und Psychopraxis einerseits, Energiearbeit und Intuition andererseits.',
      it: 'Maude si presenta come terapeuta psico-spirituale, coach olistica e facilitatrice di costellazioni sistemiche, con più certificazioni e il riconoscimento ASCA. Il suo accompagnamento poggia su due assi: la psicologia e la psicopratica da un lato, l’energetica e l’intuizione dall’altro.',
    },
    note: {
      fr: 'Ces soins ne remplacent en aucun cas un avis ni un traitement médical.',
      en: 'These treatments never replace medical advice or treatment.',
      de: 'Diese Behandlungen ersetzen in keinem Fall eine ärztliche Beratung oder Behandlung.',
      it: 'Questi trattamenti non sostituiscono in alcun caso un parere né un trattamento medico.',
    },
    website: 'https://phenixensoi.com/',
    instagram: 'https://www.instagram.com/phenix.en.soi/',
    facebook: 'https://www.facebook.com/profile.php?id=100078941645095',
    openingHours: null,
    photos: [
      {
        src: '/images/businesses/phenix-en-soi-tambour-champ.webp',
        width: 1200,
        height: 800,
        alt: {
          fr: 'Maude dans un champ de blé au soleil, un tambour levé au-dessus de la tête',
          en: 'Maude in a wheat field in the sun, holding a drum above her head',
          de: 'Maude in einem sonnigen Weizenfeld, eine Trommel über den Kopf gehoben',
          it: 'Maude in un campo di grano al sole, con un tamburo alzato sopra la testa',
        },
        credit: 'Phénix en soi',
        licence: 'Tous droits réservés, publié avec l’accord de Phénix en soi (30.11.2026)',
      },
      {
        src: '/images/businesses/phenix-en-soi-tambour-cabinet.webp',
        width: 1024,
        height: 683,
        alt: {
          fr: 'Maude jouant du tambour dans son cabinet',
          en: 'Maude playing the drum in her practice room',
          de: 'Maude spielt in ihrer Praxis Trommel',
          it: 'Maude suona il tamburo nel suo studio',
        },
        credit: 'Phénix en soi',
        licence: 'Tous droits réservés, publié avec l’accord de Phénix en soi (30.11.2026)',
      },
      {
        src: '/images/businesses/phenix-en-soi-tarot.webp',
        width: 800,
        height: 1200,
        alt: {
          fr: 'Maude étalant un jeu de tarot sur une table, dans son cabinet',
          en: 'Maude spreading out a tarot deck on a table in her practice room',
          de: 'Maude legt in ihrer Praxis ein Tarotdeck auf einem Tisch aus',
          it: 'Maude stende un mazzo di tarocchi su un tavolo, nel suo studio',
        },
        credit: 'Phénix en soi',
        licence: 'Tous droits réservés, publié avec l’accord de Phénix en soi (30.11.2026)',
      },
      {
        src: '/images/businesses/phenix-en-soi-constellation.webp',
        width: 800,
        height: 1200,
        alt: {
          fr: 'Maude, les yeux fermés, tenant une figurine de constellation dans ses mains',
          en: 'Maude, eyes closed, holding a constellation figurine in her hands',
          de: 'Maude mit geschlossenen Augen, eine Aufstellungsfigur in den Händen',
          it: 'Maude, a occhi chiusi, tiene in mano una figurina per le costellazioni',
        },
        credit: 'Phénix en soi',
        licence: 'Tous droits réservés, publié avec l’accord de Phénix en soi (30.11.2026)',
      },
      {
        src: '/images/businesses/phenix-en-soi-coucher-soleil.webp',
        width: 800,
        height: 1200,
        alt: {
          fr: 'Maude, les mains jointes, dans un champ au coucher du soleil',
          en: 'Maude, hands joined, in a field at sunset',
          de: 'Maude mit gefalteten Händen in einem Feld bei Sonnenuntergang',
          it: 'Maude, a mani giunte, in un campo al tramonto',
        },
        credit: 'Phénix en soi',
        licence: 'Tous droits réservés, publié avec l’accord de Phénix en soi (30.11.2026)',
      },
      {
        src: '/images/businesses/phenix-en-soi-foret.webp',
        width: 1200,
        height: 800,
        alt: {
          fr: 'Portrait de Maude en forêt',
          en: 'Portrait of Maude in the forest',
          de: 'Porträt von Maude im Wald',
          it: 'Ritratto di Maude nel bosco',
        },
        credit: 'Phénix en soi',
        licence: 'Tous droits réservés, publié avec l’accord de Phénix en soi (30.11.2026)',
      },
    ],
    sources: [
      { label: 'Phénix en soi — site web (dont la présentation du Psycho-Tarot)', url: 'https://phenixensoi.com/' },
      { label: 'Morges.info — informations et photos transmises par Phénix en soi, avec son accord (30.11.2026)' },
    ],
    lastVerified: '2026-11-30',
    editorial: { selected: true },
    commercial: { status: 'none' },
    market: {
      display: 'candles',
      roof: 'awning',
      colors: ['#6b2d45', '#f2e6d8', '#4a1d2f'],
      sign: { fr: 'COACHING', en: 'COACHING', de: 'COACHING', it: 'COACHING' },
    },
  },
  {
    id: 'recyclage-market',
    name: 'Recyclage Market',
    category: 'shops',
    address: 'Avenue de Riond-Bosson 12, 1110 Morges',
    phone: '+41 76 741 30 66',
    email: 'info@recyclage-market.ch',
    coordinates: null,
    description: {
      fr: 'Brocante de meubles d’occasion et d’objets de seconde main, en magasin à Morges et en ligne. Les objets en bon état récupérés lors de débarras sont triés, nettoyés, réparés si besoin et remis en vente.',
      en: 'A second-hand shop for used furniture and objects, in store in Morges and online. Items in good condition collected during house clearances are sorted, cleaned, repaired if needed and put back on sale.',
      de: 'Ein Brockenhaus für gebrauchte Möbel und Second-Hand-Gegenstände, im Laden in Morges und online. Gut erhaltene Stücke aus Räumungen werden sortiert, gereinigt, wenn nötig repariert und wieder verkauft.',
      it: 'Un mercatino dell’usato per mobili e oggetti di seconda mano, in negozio a Morges e online. Gli oggetti in buono stato recuperati durante gli sgomberi vengono selezionati, puliti, riparati se necessario e rimessi in vendita.',
    },
    services: [
      {
        title: { fr: 'Meubles et objets d’occasion', en: 'Used furniture and objects', de: 'Gebrauchte Möbel und Gegenstände', it: 'Mobili e oggetti usati' },
        text: {
          fr: 'Meubles, électroménager, décoration, vêtements et objets de toutes sortes, à petits prix. Les prix baissent un peu chaque jour, et un objet peut même devenir gratuit.',
          en: 'Furniture, household appliances, decoration, clothes and all sorts of objects at low prices. Prices drop a little every day, and an item can even become free.',
          de: 'Möbel, Haushaltsgeräte, Dekoration, Kleider und allerlei Gegenstände zu kleinen Preisen. Die Preise sinken jeden Tag ein wenig, und ein Stück kann sogar gratis werden.',
          it: 'Mobili, elettrodomestici, decorazioni, vestiti e oggetti di ogni tipo a piccoli prezzi. I prezzi scendono un po’ ogni giorno e un oggetto può persino diventare gratuito.',
        },
      },
      {
        title: { fr: 'Retrait ou livraison', en: 'Collection or delivery', de: 'Abholung oder Lieferung', it: 'Ritiro o consegna' },
        text: {
          fr: 'Les objets se retirent au magasin de Morges ou sont livrés sur rendez-vous dans toute la Suisse romande, par les équipes du partenaire Recyclage Express.',
          en: 'Items can be collected at the Morges shop or delivered by appointment anywhere in French-speaking Switzerland, by the teams of its partner Recyclage Express.',
          de: 'Die Stücke werden im Laden in Morges abgeholt oder auf Termin in der ganzen Romandie geliefert, durch die Teams des Partners Recyclage Express.',
          it: 'Gli oggetti si ritirano nel negozio di Morges o vengono consegnati su appuntamento in tutta la Svizzera romanda, dalle squadre del partner Recyclage Express.',
        },
      },
    ],
    about: {
      fr: 'Une entreprise romande de l’économie circulaire : en donnant une seconde vie aux objets destinés à la déchetterie, elle veut réduire les déchets et l’empreinte carbone, rendre la consommation responsable accessible à tous et créer des emplois locaux.',
      en: 'A French-speaking Swiss circular-economy business: by giving a second life to objects headed for the tip, it aims to reduce waste and carbon footprint, make responsible consumption affordable for all and create local jobs.',
      de: 'Ein Westschweizer Unternehmen der Kreislaufwirtschaft: Indem es Gegenständen, die im Abfall landen würden, ein zweites Leben gibt, will es Abfall und CO₂-Fussabdruck verringern, verantwortungsvollen Konsum für alle erschwinglich machen und lokale Arbeitsplätze schaffen.',
      it: 'Un’azienda romanda dell’economia circolare: dando una seconda vita agli oggetti destinati alla discarica, vuole ridurre i rifiuti e l’impronta di carbonio, rendere il consumo responsabile accessibile a tutti e creare posti di lavoro locali.',
    },
    website: 'https://recyclage-market.ch/',
    instagram: 'https://www.instagram.com/recyclagemarket/',
    facebook: 'https://www.facebook.com/RecyclageMarket/',
    openingHours: {
      text: {
        fr: ['Lundi à samedi : 9 h – 18 h', 'Dimanche : fermé'],
        en: ['Monday to Saturday: 9:00–18:00', 'Sunday: closed'],
        de: ['Montag bis Samstag: 9–18 Uhr', 'Sonntag: geschlossen'],
        it: ['Da lunedì a sabato: 9–18', 'Domenica: chiuso'],
      },
      sources: [{ label: 'Morges.info — horaires transmis par Recyclage Market (29.11.2026)' }],
      lastVerified: '2026-11-29',
    },
    photos: [
      {
        src: '/images/businesses/recyclage-market-salon.webp',
        width: 900,
        height: 1200,
        alt: {
          fr: 'Le magasin Recyclage Market : un canapé et des fauteuils cannés en velours vert au premier plan, et derrière, des canapés, des étagères d’objets et des murs colorés',
          en: 'The Recyclage Market shop: a sofa and caned armchairs in green velvet in the foreground, and behind them sofas, shelves of objects and colourful walls',
          de: 'Der Laden Recyclage Market: vorne ein Sofa und Sessel mit Rohrgeflecht und grünem Samt, dahinter Sofas, Regale mit Gegenständen und farbige Wände',
          it: 'Il negozio Recyclage Market: in primo piano un divano e poltrone in velluto verde con schienali in paglia di Vienna, dietro divani, scaffali di oggetti e pareti colorate',
        },
        credit: 'Recyclage Market',
        licence: 'Tous droits réservés, publié avec l’accord de Recyclage Market (29.11.2026)',
      },
      {
        src: '/images/businesses/recyclage-market-table.webp',
        width: 720,
        height: 960,
        alt: {
          fr: 'Une table basse au plateau de verre posé sur une sculpture de dauphins et de vagues, sur un tapis, parmi d’autres meubles',
          en: 'A coffee table with a glass top resting on a sculpture of dolphins and waves, on a rug, among other furniture',
          de: 'Ein Couchtisch mit Glasplatte auf einer Skulptur aus Delfinen und Wellen, auf einem Teppich, zwischen anderen Möbeln',
          it: 'Un tavolino con piano in vetro poggiato su una scultura di delfini e onde, su un tappeto, tra altri mobili',
        },
        credit: 'Recyclage Market',
        licence: 'Tous droits réservés, publié avec l’accord de Recyclage Market (29.11.2026)',
      },
      {
        src: '/images/businesses/recyclage-market-berceau.webp',
        width: 900,
        height: 1200,
        alt: {
          fr: 'Un ancien berceau en bois posé sur une table, devant une lampe, une chaise en bois et d’autres objets',
          en: 'An old wooden cradle on a table, in front of a lamp, a wooden chair and other objects',
          de: 'Eine alte Holzwiege auf einem Tisch, vor einer Lampe, einem Holzstuhl und weiteren Gegenständen',
          it: 'Un’antica culla di legno su un tavolo, davanti a una lampada, una sedia di legno e altri oggetti',
        },
        credit: 'Recyclage Market',
        licence: 'Tous droits réservés, publié avec l’accord de Recyclage Market (29.11.2026)',
      },
    ],
    sources: [
      { label: 'Recyclage Market — site web', url: 'https://recyclage-market.ch/' },
      { label: 'Morges.info — informations et photos transmises par Recyclage Market, avec son accord (29.11.2026)' },
    ],
    lastVerified: '2026-11-29',
    editorial: { selected: true },
    commercial: { status: 'none' },
    market: {
      display: 'leather',
      roof: 'gable',
      colors: ['#5a4a6b', '#efe3c8', '#3a2f48'],
      sign: { fr: 'SECONDE MAIN', en: 'SECOND-HAND', de: 'SECOND-HAND', it: 'USATO' },
    },
  },
  {
    id: 'lauthentique',
    name: 'L’Authentique',
    category: 'grocery',
    address: 'Rue Louis-de-Savoie 54, 1110 Morges',
    phone: '+41 21 801 08 22',
    email: 'info@lauthentique-morges.ch',
    coordinates: null,
    description: {
      fr: 'Épicerie en circuit court tenue par Karine et Gérald, paysans, viticulteurs et éleveurs à Aubonne : plus de 2000 références, dont plus de 200 produits vaudois, venus des fermes et des artisans de la région.',
      en: 'A short-supply-chain grocery run by Karine and Gérald, farmers, winegrowers and livestock breeders in Aubonne: more than 2,000 products, over 200 of them from the canton of Vaud, from the farms and craftspeople of the region.',
      de: 'Ein Lebensmittelladen mit kurzen Lieferwegen, geführt von Karine und Gérald, Bauern, Winzer und Viehzüchter in Aubonne: über 2000 Produkte, davon mehr als 200 aus dem Kanton Waadt, von den Höfen und Handwerksbetrieben der Region.',
      it: 'Una drogheria a filiera corta gestita da Karine e Gérald, contadini, viticoltori e allevatori ad Aubonne: oltre 2000 referenze, di cui più di 200 prodotti vodesi, provenienti dalle fattorie e dagli artigiani della regione.',
    },
    services: [
      {
        title: { fr: 'L’épicerie', en: 'The grocery', de: 'Der Laden', it: 'La drogheria' },
        text: {
          fr: 'Des produits de qualité à des prix justes, du producteur au consommateur : pain, farine, bière, viande, pâtes et bien d’autres, faits par des dizaines d’artisans et d’agriculteurs de la région.',
          en: 'Quality products at fair prices, from producer to consumer: bread, flour, beer, meat, pasta and much more, made by dozens of craftspeople and farmers from the region.',
          de: 'Qualitätsprodukte zu fairen Preisen, vom Produzenten bis zur Kundschaft: Brot, Mehl, Bier, Fleisch, Teigwaren und vieles mehr, hergestellt von Dutzenden Handwerkern und Bauern aus der Region.',
          it: 'Prodotti di qualità a prezzi giusti, dal produttore al consumatore: pane, farina, birra, carne, pasta e molto altro, fatti da decine di artigiani e agricoltori della regione.',
        },
      },
      {
        title: { fr: 'Dégustations et rencontres', en: 'Tastings and meetings', de: 'Degustationen und Begegnungen', it: 'Degustazioni e incontri' },
        text: {
          fr: 'Des dégustations et des rencontres avec les producteurs tout au long de l’année au magasin, et des moments festifs pour animer la vie morgienne.',
          en: 'Tastings and meetings with the producers throughout the year in the shop, and festive events to liven up life in Morges.',
          de: 'Das ganze Jahr über Degustationen und Begegnungen mit den Produzenten im Laden sowie festliche Anlässe, die das Leben in Morges beleben.',
          it: 'Degustazioni e incontri con i produttori durante tutto l’anno in negozio, ed eventi festivi per animare la vita di Morges.',
        },
      },
    ],
    about: {
      fr: 'Pour Karine et Gérald, l’Authentique est une déclaration d’amour à leur région : un commerce de proximité, lieu de rencontres et de transmission, qui rapproche les gens du monde paysan. Sur leurs terres, ils pratiquent une agriculture de conservation favorable à la biodiversité, d’où leur emblème, la huppe fasciée, oiseau signe d’une bonne santé écologique.',
      en: 'For Karine and Gérald, l’Authentique is a declaration of love to their region: a neighbourhood shop, a place to meet and to pass things on, which brings people closer to farming. On their land they practise conservation agriculture that supports biodiversity, hence their emblem, the hoopoe, a bird that signals good ecological health.',
      de: 'Für Karine und Gérald ist l’Authentique eine Liebeserklärung an ihre Region: ein Quartierladen, ein Ort der Begegnung und Weitergabe, der die Menschen der Landwirtschaft näherbringt. Auf ihrem Land betreiben sie eine biodiversitätsfreundliche konservierende Landwirtschaft, daher ihr Wahrzeichen, der Wiedehopf, ein Vogel, der für eine gute ökologische Gesundheit steht.',
      it: 'Per Karine e Gérald, l’Authentique è una dichiarazione d’amore alla loro regione: un negozio di prossimità, luogo di incontri e di trasmissione, che avvicina le persone al mondo contadino. Sulle loro terre praticano un’agricoltura conservativa favorevole alla biodiversità, da cui il loro emblema, l’upupa, uccello segno di buona salute ecologica.',
    },
    website: 'https://lauthentique-morges.ch/',
    openingHours: {
      text: {
        fr: ['Lundi : 14 h – 18 h 30', 'Mardi, jeudi et vendredi : 9 h – 12 h 30 et 13 h 30 – 18 h 30', 'Mercredi : 9 h – 18 h 30', 'Samedi : 9 h – 17 h', 'Dimanche : fermé'],
        en: ['Monday: 14:00–18:30', 'Tuesday, Thursday and Friday: 9:00–12:30 and 13:30–18:30', 'Wednesday: 9:00–18:30', 'Saturday: 9:00–17:00', 'Sunday: closed'],
        de: ['Montag: 14–18.30 Uhr', 'Dienstag, Donnerstag und Freitag: 9–12.30 und 13.30–18.30 Uhr', 'Mittwoch: 9–18.30 Uhr', 'Samstag: 9–17 Uhr', 'Sonntag: geschlossen'],
        it: ['Lunedì: 14–18.30', 'Martedì, giovedì e venerdì: 9–12.30 e 13.30–18.30', 'Mercoledì: 9–18.30', 'Sabato: 9–17', 'Domenica: chiuso'],
      },
      sources: [{ label: 'Morges.info — horaires transmis par L’Authentique (30.11.2026)' }],
      lastVerified: '2026-11-30',
    },
    photos: [
      {
        src: '/images/businesses/lauthentique-vitrine.webp',
        width: 906,
        height: 1200,
        alt: {
          fr: 'Karine et Gérald devant la vitrine de L’Authentique, au-dessus de bacs de fleurs',
          en: 'Karine and Gérald in front of the L’Authentique shop window, above flower boxes',
          de: 'Karine und Gérald vor dem Schaufenster von L’Authentique, über Blumenkästen',
          it: 'Karine e Gérald davanti alla vetrina de L’Authentique, sopra fioriere',
        },
        credit: 'L’Authentique',
        licence: 'Tous droits réservés, publié avec l’accord de L’Authentique (30.11.2026)',
      },
      {
        src: '/images/businesses/lauthentique-magasin.webp',
        width: 702,
        height: 1200,
        alt: {
          fr: 'Karine dans les rayons de L’Authentique, un sac en papier au bras',
          en: 'Karine among the shelves of L’Authentique, with a paper bag on her arm',
          de: 'Karine zwischen den Regalen von L’Authentique, eine Papiertasche am Arm',
          it: 'Karine tra gli scaffali de L’Authentique, con un sacchetto di carta al braccio',
        },
        credit: 'L’Authentique',
        licence: 'Tous droits réservés, publié avec l’accord de L’Authentique (30.11.2026)',
      },
      {
        src: '/images/businesses/lauthentique-pains.webp',
        width: 634,
        height: 640,
        alt: {
          fr: 'Des miches de pain de campagne dans un présentoir en bois',
          en: 'Country loaves in a wooden display',
          de: 'Bauernbrote in einer Holzauslage',
          it: 'Pagnotte di pane casereccio in un espositore di legno',
        },
        credit: 'L’Authentique',
        licence: 'Tous droits réservés, publié avec l’accord de L’Authentique (30.11.2026)',
      },
      {
        src: '/images/businesses/lauthentique-produits.webp',
        width: 634,
        height: 640,
        alt: {
          fr: 'Un sac L’Authentique et des produits régionaux posés dans l’herbe : vins, jus, bocaux et paquets',
          en: 'An L’Authentique bag and regional products laid out on the grass: wines, juices, jars and packets',
          de: 'Eine Tasche von L’Authentique und regionale Produkte im Gras: Weine, Säfte, Gläser und Packungen',
          it: 'Una borsa de L’Authentique e prodotti regionali sull’erba: vini, succhi, vasetti e confezioni',
        },
        credit: 'L’Authentique',
        licence: 'Tous droits réservés, publié avec l’accord de L’Authentique (30.11.2026)',
      },
      {
        src: '/images/businesses/lauthentique-vaches.webp',
        width: 1200,
        height: 1062,
        alt: {
          fr: 'Des vaches curieuses au pré, l’une tirant la langue',
          en: 'Curious cows in a meadow, one sticking out its tongue',
          de: 'Neugierige Kühe auf der Weide, eine streckt die Zunge heraus',
          it: 'Mucche curiose al pascolo, una tira fuori la lingua',
        },
        credit: 'L’Authentique',
        licence: 'Tous droits réservés, publié avec l’accord de L’Authentique (30.11.2026)',
      },
    ],
    sources: [
      { label: 'L’Authentique — site web', url: 'https://lauthentique-morges.ch/' },
      { label: 'Morges.info — informations et photos transmises par L’Authentique, avec son accord (30.11.2026)' },
    ],
    lastVerified: '2026-11-30',
    editorial: { selected: true },
    commercial: { status: 'none' },
    market: {
      display: 'honey',
      roof: 'awning',
      colors: ['#c08a1e', '#f6ecd8', '#5e4430'],
      sign: { fr: 'ÉPICERIE', en: 'GROCERY', de: 'LEBENSMITTEL', it: 'ALIMENTARI' },
    },
  },
  {
    id: 'nomade-brew',
    name: 'Nomade Brew',
    category: 'food',
    address: 'Place Charles-Dufour 2, 1110 Morges',
    email: 'miam@lohman.ch',
    coordinates: null,
    description: {
      fr: 'Coffee shop et boulangerie, et le seul bar à cold brew de Morges, ouvert 7 jours sur 7. Le cold brew est produit sur place, en petites séries, et des viennoiseries locales arrivent fraîches chaque matin.',
      en: 'A coffee shop and bakery, and the only cold brew bar in Morges, open 7 days a week. The cold brew is made on site in small batches, and local pastries arrive fresh every morning.',
      de: 'Coffee Shop und Bäckerei und die einzige Cold-Brew-Bar in Morges, 7 Tage die Woche geöffnet. Der Cold Brew wird vor Ort in kleinen Mengen hergestellt, und jeden Morgen kommen frische lokale Viennoiserien.',
      it: 'Coffee shop e panetteria, e l’unico bar di cold brew di Morges, aperto 7 giorni su 7. Il cold brew è prodotto sul posto in piccoli lotti e ogni mattina arrivano viennoiseries locali fresche.',
    },
    services: [
      {
        title: { fr: 'Bar à cold brew', en: 'Cold brew bar', de: 'Cold-Brew-Bar', it: 'Bar di cold brew' },
        text: {
          fr: 'Un espace pour découvrir différentes extractions, recettes et formats de café infusé à froid : nature, avec des glaçons, ou en base de latte. Pour comprendre, ou juste goûter.',
          en: 'A space to discover different extractions, recipes and formats of cold-brewed coffee: plain, over ice, or as the base of a latte. To understand it, or just to taste it.',
          de: 'Ein Ort, um verschiedene Extraktionen, Rezepte und Formate von kalt aufgebrühtem Kaffee zu entdecken: pur, mit Eiswürfeln oder als Basis für einen Latte. Zum Verstehen – oder einfach zum Probieren.',
          it: 'Uno spazio per scoprire diverse estrazioni, ricette e formati di caffè infuso a freddo: liscio, con ghiaccio o come base per un latte. Per capire, o solo per assaggiare.',
        },
      },
      {
        title: { fr: 'Coffee shop et boulangerie', en: 'Coffee shop and bakery', de: 'Coffee Shop und Bäckerei', it: 'Coffee shop e panetteria' },
        text: {
          fr: 'Cafés et viennoiseries locales fraîches chaque matin, sur place ou à emporter.',
          en: 'Coffee and fresh local pastries every morning, to have in or take away.',
          de: 'Kaffee und frische lokale Viennoiserien jeden Morgen, vor Ort oder zum Mitnehmen.',
          it: 'Caffè e viennoiseries locali fresche ogni mattina, sul posto o da asporto.',
        },
      },
    ],
    about: {
      fr: 'Le cold brew est un café infusé à froid pendant 12 à 48 heures : contrairement au café glacé, qui est un café chaud refroidi, il est extrait à froid, ce qui le rend plus doux, moins acide et plus équilibré. Nomade Brew le développe et le produit dans son propre laboratoire à Morges.',
      en: 'Cold brew is coffee steeped cold for 12 to 48 hours: unlike iced coffee, which is hot coffee cooled down, it is extracted cold, which makes it smoother, less acidic and more balanced. Nomade Brew develops and makes it in its own lab in Morges.',
      de: 'Cold Brew ist Kaffee, der 12 bis 48 Stunden kalt ziehen gelassen wird: Anders als Eiskaffee, also abgekühlter heisser Kaffee, wird er kalt extrahiert und ist dadurch milder, weniger sauer und ausgewogener. Nomade Brew entwickelt und produziert ihn im eigenen Labor in Morges.',
      it: 'Il cold brew è un caffè infuso a freddo per 12–48 ore: a differenza del caffè freddo, che è un caffè caldo raffreddato, viene estratto a freddo, il che lo rende più morbido, meno acido e più equilibrato. Nomade Brew lo sviluppa e lo produce nel proprio laboratorio a Morges.',
    },
    website: 'https://cafelocal.ch/',
    instagram: 'https://www.instagram.com/nomade.brew/',
    facebook: 'https://www.facebook.com/profile.php?id=61576946915926',
    openingHours: {
      text: {
        fr: ['Lundi à vendredi : 7 h – 14 h 30', 'Samedi : 9 h – 16 h', 'Dimanche : 8 h 30 – 14 h 30'],
        en: ['Monday to Friday: 7:00–14:30', 'Saturday: 9:00–16:00', 'Sunday: 8:30–14:30'],
        de: ['Montag bis Freitag: 7–14.30 Uhr', 'Samstag: 9–16 Uhr', 'Sonntag: 8.30–14.30 Uhr'],
        it: ['Da lunedì a venerdì: 7–14.30', 'Sabato: 9–16', 'Domenica: 8.30–14.30'],
      },
      sources: [{ label: 'Morges.info — horaires transmis pour Nomade Brew (06.12.2026)' }],
      lastVerified: '2026-12-06',
    },
    photos: [
      {
        src: '/images/businesses/nomade-brew-vitrine.webp',
        width: 1200,
        height: 900,
        alt: {
          fr: 'La vitrine de Nomade Brew sous l’enseigne « Boulangerie pâtisserie artisanale », avec le logo du café itinérant et l’inscription « Bar à cold brew et café, boulangerie et viennoiseries »',
          en: 'The Nomade Brew shop window under the “Boulangerie pâtisserie artisanale” sign, with the travelling café’s logo and the words “Cold brew bar and café, bakery and pastries”',
          de: 'Das Schaufenster von Nomade Brew unter dem Schild «Boulangerie pâtisserie artisanale», mit dem Logo des Wandercafés und der Aufschrift «Cold-Brew-Bar und Café, Bäckerei und Viennoiserien»',
          it: 'La vetrina di Nomade Brew sotto l’insegna «Boulangerie pâtisserie artisanale», con il logo del caffè itinerante e la scritta «Bar di cold brew e caffè, panetteria e viennoiseries»',
        },
        credit: 'Nomade Brew',
        licence: 'Tous droits réservés, publié avec l’accord de Nomade Brew (06.12.2026)',
      },
      {
        src: '/images/businesses/nomade-brew-cold-brew.webp',
        width: 1126,
        height: 1500,
        alt: {
          fr: 'Une bouteille de cold brew Nomade Brew « Classic », un verre de cold brew sur glace et une petite tresse sur une table jaune',
          en: 'A bottle of Nomade Brew “Classic” cold brew, a glass of cold brew over ice and a small plaited bun on a yellow table',
          de: 'Eine Flasche Nomade Brew Cold Brew «Classic», ein Glas Cold Brew auf Eis und ein kleiner Zopf auf einem gelben Tisch',
          it: 'Una bottiglia di cold brew Nomade Brew «Classic», un bicchiere di cold brew con ghiaccio e una piccola treccia su un tavolo giallo',
        },
        credit: 'Nomade Brew',
        licence: 'Tous droits réservés, publié avec l’accord de Nomade Brew (06.12.2026)',
      },
      {
        src: '/images/businesses/nomade-brew-comptoir.webp',
        width: 1126,
        height: 1500,
        alt: {
          fr: 'Derrière la vitrine, le boulanger de Nomade Brew, en casquette et tablier, sourit en disposant les viennoiseries',
          en: 'Behind the window, the Nomade Brew baker, in a flat cap and apron, smiles as he sets out the pastries',
          de: 'Hinter dem Schaufenster legt der Bäcker von Nomade Brew mit Schiebermütze und Schürze lächelnd die Viennoiserien aus',
          it: 'Dietro la vetrina, il panettiere di Nomade Brew, con coppola e grembiule, sorride mentre dispone le viennoiseries',
        },
        credit: 'Nomade Brew',
        licence: 'Tous droits réservés, publié avec l’accord de Nomade Brew (06.12.2026)',
      },
      {
        src: '/images/businesses/nomade-brew-table.webp',
        width: 1200,
        height: 900,
        alt: {
          fr: 'Vue d’en haut sur une table jaune : croissant et pain au chocolat dans une corbeille, pain aux raisins, tresse, cappuccino, cold brew sur glace et jus de pomme',
          en: 'Seen from above on a yellow table: a croissant and a pain au chocolat in a basket, a raisin swirl, a plaited bun, a cappuccino, cold brew over ice and apple juice',
          de: 'Von oben auf einem gelben Tisch: Gipfeli und Schoggibrötli im Korb, Rosinenschnecke, Zopf, Cappuccino, Cold Brew auf Eis und Apfelsaft',
          it: 'Visto dall’alto su un tavolo giallo: croissant e pain au chocolat in un cestino, girella all’uvetta, treccia, cappuccino, cold brew con ghiaccio e succo di mela',
        },
        credit: 'Nomade Brew',
        licence: 'Tous droits réservés, publié avec l’accord de Nomade Brew (06.12.2026)',
      },
      {
        src: '/images/businesses/nomade-brew-viennoiseries.webp',
        width: 1126,
        height: 1500,
        alt: {
          fr: 'Des plateaux de viennoiseries fraîches dans la vitrine : pains au chocolat, chaussons et pains aux raisins',
          en: 'Trays of fresh pastries in the window: pains au chocolat, turnovers and raisin swirls',
          de: 'Bleche mit frischen Viennoiserien im Schaufenster: Schoggibrötli, Taschen und Rosinenschnecken',
          it: 'Vassoi di viennoiseries fresche in vetrina: pain au chocolat, sfogliatine e girelle all’uvetta',
        },
        credit: 'Nomade Brew',
        licence: 'Tous droits réservés, publié avec l’accord de Nomade Brew (06.12.2026)',
      },
      {
        src: '/images/businesses/nomade-brew-gobelet.webp',
        width: 1126,
        height: 1500,
        alt: {
          fr: 'Un gobelet de café à emporter avec l’autocollant « Nomade Brew, café itinérant », tenu à deux mains gantées',
          en: 'A takeaway coffee cup with the “Nomade Brew, café itinérant” sticker, held in two gloved hands',
          de: 'Ein Kaffeebecher zum Mitnehmen mit dem Aufkleber «Nomade Brew, café itinérant», in zwei behandschuhten Händen',
          it: 'Un bicchiere di caffè da asporto con l’adesivo «Nomade Brew, café itinérant», tenuto da due mani guantate',
        },
        credit: 'Nomade Brew',
        licence: 'Tous droits réservés, publié avec l’accord de Nomade Brew (06.12.2026)',
      },
      {
        src: '/images/businesses/nomade-brew-cookie.webp',
        width: 1200,
        height: 900,
        alt: {
          fr: 'Un cappuccino et un grand cookie aux pépites de chocolat sur une table jaune',
          en: 'A cappuccino and a large chocolate-chunk cookie on a yellow table',
          de: 'Ein Cappuccino und ein grosses Cookie mit Schokoladenstücken auf einem gelben Tisch',
          it: 'Un cappuccino e un grande cookie con gocce di cioccolato su un tavolo giallo',
        },
        credit: 'Nomade Brew',
        licence: 'Tous droits réservés, publié avec l’accord de Nomade Brew (06.12.2026)',
      },
    ],
    sources: [
      { label: 'Nomade Brew — site web', url: 'https://cafelocal.ch/' },
      { label: 'Nomade Brew — Instagram', url: 'https://www.instagram.com/nomade.brew/' },
      { label: 'Morges.info — informations et photos transmises par Nomade Brew, avec son accord (06.12.2026)' },
    ],
    lastVerified: '2026-12-06',
    editorial: { selected: true },
    commercial: { status: 'none' },
    market: {
      display: 'drinks',
      roof: 'awning',
      colors: ['#5b3a29', '#f3e7d3', '#3b2619'],
      sign: { fr: 'COLD BREW', en: 'COLD BREW', de: 'COLD BREW', it: 'COLD BREW' },
    },
  },
  {
    id: 'anamnua',
    name: 'AnamNua',
    category: 'health',
    person: 'Christelle',
    address: 'Rue de Couvaloup 24, 1110 Morges',
    addressNote: '3e étage',
    phone: '+41 78 881 57 86',
    email: 'christelle@anamnua.ch',
    coordinates: null,
    description: {
      fr: 'Un lieu pour ralentir et respirer, au cœur de Morges : Christelle, masso-thérapeute agréée ASCA, y compose des soins sur mesure entre massages, bains sonores, breathwork et soins holistiques. « Anam Nua » signifie « âme nouvelle » en gaélique.',
      en: 'A place to slow down and breathe in the heart of Morges: Christelle, an ASCA-approved massage therapist, puts together tailor-made treatments combining massage, sound baths, breathwork and holistic care. “Anam Nua” means “new soul” in Gaelic.',
      de: 'Ein Ort zum Entschleunigen und Durchatmen im Herzen von Morges: Christelle, ASCA-anerkannte Massagetherapeutin, stellt hier massgeschneiderte Behandlungen aus Massagen, Klangbädern, Breathwork und ganzheitlichen Anwendungen zusammen. «Anam Nua» bedeutet auf Gälisch «neue Seele».',
      it: 'Un luogo per rallentare e respirare nel cuore di Morges: Christelle, massoterapista riconosciuta ASCA, compone trattamenti su misura tra massaggi, bagni sonori, breathwork e cure olistiche. «Anam Nua» significa «anima nuova» in gaelico.',
    },
    services: [
      {
        title: { fr: 'Massages et soins visage et corps', en: 'Massages, face and body treatments', de: 'Massagen, Gesichts- und Körperbehandlungen', it: 'Massaggi e trattamenti viso e corpo' },
        text: {
          fr: 'Le massage Salutem, agréé ASCA, pour relâcher les tensions en profondeur, et des soins doux du visage et du corps pour prolonger la détente.',
          en: 'The ASCA-approved Salutem massage to release deep tension, and gentle face and body treatments to make the relaxation last.',
          de: 'Die ASCA-anerkannte Salutem-Massage, um tiefe Verspannungen zu lösen, und sanfte Gesichts- und Körperbehandlungen, die die Entspannung verlängern.',
          it: 'Il massaggio Salutem, riconosciuto ASCA, per sciogliere le tensioni in profondità, e delicati trattamenti viso e corpo per prolungare il relax.',
        },
      },
      {
        title: { fr: 'Bains sonores et sonothérapie', en: 'Sound baths and sound therapy', de: 'Klangbäder und Klangtherapie', it: 'Bagni sonori e sonoterapia' },
        text: {
          fr: 'Bols tibétains, gongs et diapasons pour un voyage vibratoire qui régénère.',
          en: 'Tibetan bowls, gongs and tuning forks for a restoring journey in vibration.',
          de: 'Klangschalen, Gongs und Stimmgabeln für eine regenerierende Reise in Schwingung.',
          it: 'Campane tibetane, gong e diapason per un viaggio vibrazionale rigenerante.',
        },
      },
      {
        title: { fr: 'Breathwork', en: 'Breathwork', de: 'Breathwork', it: 'Breathwork' },
        text: {
          fr: 'Respiration consciente et techniques de souffle guidées pour libérer les tensions, apaiser le mental et raviver l’énergie.',
          en: 'Conscious breathing and guided breath techniques to release tension, calm the mind and restore energy.',
          de: 'Bewusstes Atmen und angeleitete Atemtechniken, um Spannungen zu lösen, den Geist zu beruhigen und neue Energie zu schöpfen.',
          it: 'Respirazione consapevole e tecniche di respiro guidate per sciogliere le tensioni, calmare la mente e ravvivare l’energia.',
        },
      },
      {
        title: { fr: 'Soins holistiques', en: 'Holistic care', de: 'Ganzheitliche Behandlungen', it: 'Cure olistiche' },
        text: {
          fr: 'Une approche globale qui relie le corps, le souffle et l’énergie pour retrouver l’équilibre.',
          en: 'An all-round approach linking body, breath and energy to find balance again.',
          de: 'Ein ganzheitlicher Ansatz, der Körper, Atem und Energie verbindet, um ins Gleichgewicht zurückzufinden.',
          it: 'Un approccio globale che unisce corpo, respiro ed energia per ritrovare l’equilibrio.',
        },
      },
      {
        title: { fr: 'Ateliers en groupe', en: 'Group workshops', de: 'Gruppen-Workshops', it: 'Laboratori di gruppo' },
        text: {
          fr: 'De temps à autre, des rendez-vous en petit comité : respiration consciente et bains sonores à plusieurs.',
          en: 'From time to time, small-group sessions: conscious breathing and sound baths together.',
          de: 'Von Zeit zu Zeit Treffen in kleiner Runde: bewusstes Atmen und Klangbäder in der Gruppe.',
          it: 'Di tanto in tanto, incontri in piccoli gruppi: respirazione consapevole e bagni sonori insieme.',
        },
      },
    ],
    about: {
      fr: 'Masso-thérapeute agréée ASCA depuis six ans, Christelle a fondé AnamNua pour réunir en un même lieu les approches qui l’ont transformée. Formée au breathwork et à la sonothérapie, elle associe massage, bols chantants, soins énergétiques et accompagnement par le souffle. Chaque séance commence par l’écoute de votre histoire et de vos besoins du moment. Réservation en ligne sur Salonkee.',
      en: 'An ASCA-approved massage therapist for six years, Christelle founded AnamNua to bring together in one place the approaches that transformed her. Trained in breathwork and sound therapy, she combines massage, singing bowls, energy work and breath coaching. Each session starts by listening to your story and what you need right now. Online booking on Salonkee.',
      de: 'Christelle ist seit sechs Jahren ASCA-anerkannte Massagetherapeutin und hat AnamNua gegründet, um die Ansätze, die sie selbst verändert haben, an einem Ort zu vereinen. Ausgebildet in Breathwork und Klangtherapie, verbindet sie Massage, Klangschalen, Energiearbeit und Atembegleitung. Jede Sitzung beginnt damit, Ihrer Geschichte und Ihren aktuellen Bedürfnissen zuzuhören. Online-Buchung über Salonkee.',
      it: 'Massoterapista riconosciuta ASCA da sei anni, Christelle ha fondato AnamNua per riunire in un solo luogo gli approcci che l’hanno trasformata. Formata in breathwork e sonoterapia, unisce massaggio, campane tibetane, trattamenti energetici e accompagnamento con il respiro. Ogni seduta inizia ascoltando la vostra storia e i vostri bisogni del momento. Prenotazione online su Salonkee.',
    },
    website: 'https://anamnua.ch/',
    instagram: 'https://www.instagram.com/anamnua.ch/',
    openingHours: {
      text: {
        fr: ['Lundi et jeudi : 10 h – 18 h', 'Mardi et vendredi : 10 h – 19 h', 'Mercredi : 9 h 30 – 18 h', 'Samedi : 9 h – 13 h', 'Dimanche : fermé'],
        en: ['Monday and Thursday: 10:00–18:00', 'Tuesday and Friday: 10:00–19:00', 'Wednesday: 9:30–18:00', 'Saturday: 9:00–13:00', 'Sunday: closed'],
        de: ['Montag und Donnerstag: 10–18 Uhr', 'Dienstag und Freitag: 10–19 Uhr', 'Mittwoch: 9.30–18 Uhr', 'Samstag: 9–13 Uhr', 'Sonntag: geschlossen'],
        it: ['Lunedì e giovedì: 10–18', 'Martedì e venerdì: 10–19', 'Mercoledì: 9.30–18', 'Sabato: 9–13', 'Domenica: chiuso'],
      },
      sources: [{ label: 'AnamNua — horaires (Salonkee)', url: 'https://salonkee.ch/salon/anamnua?lang=fr' }],
      lastVerified: '2026-12-06',
    },
    photos: [
      {
        src: '/images/businesses/anamnua-bol.webp',
        width: 1200,
        height: 923,
        alt: {
          fr: 'Un bol chantant en bronze, gravé d’un symbole au fond, posé sur une fourrure grise entre deux quartz roses',
          en: 'A bronze singing bowl, engraved with a symbol at the bottom, resting on grey fur between two rose quartz crystals',
          de: 'Eine Klangschale aus Bronze mit einem eingravierten Symbol am Boden, auf grauem Fell zwischen zwei Rosenquarzen',
          it: 'Una campana tibetana in bronzo, con un simbolo inciso sul fondo, su una pelliccia grigia tra due quarzi rosa',
        },
        credit: 'AnamNua',
        licence: 'Tous droits réservés, publié avec l’accord d’AnamNua (06.12.2026)',
      },
      {
        src: '/images/businesses/anamnua-etagere.webp',
        width: 1200,
        height: 923,
        alt: {
          fr: 'Une étagère en rotin avec des fleurs séchées et de la sauge, des clochettes suspendues et la lumière du soleil qui danse sur le mur',
          en: 'A rattan shelf with dried flowers and sage, hanging bells and sunlight dancing on the wall',
          de: 'Ein Rattanregal mit Trockenblumen und Salbei, hängenden Glöckchen und Sonnenlicht, das an der Wand tanzt',
          it: 'Una mensola di rattan con fiori secchi e salvia, campanelli appesi e la luce del sole che danza sul muro',
        },
        credit: 'AnamNua',
        licence: 'Tous droits réservés, publié avec l’accord d’AnamNua (06.12.2026)',
      },
      {
        src: '/images/businesses/anamnua-bol-fourrure.webp',
        width: 1200,
        height: 923,
        alt: {
          fr: 'Un bol chantant sur une fourrure blanche, sur un tissu bordeaux, à côté d’une fleur de vie en bois et d’un hochet de graines',
          en: 'A singing bowl on white fur over a burgundy cloth, next to a wooden flower of life and a seed-pod rattle',
          de: 'Eine Klangschale auf weissem Fell über einem bordeauxroten Tuch, neben einer hölzernen Blume des Lebens und einer Samenrassel',
          it: 'Una campana tibetana su una pelliccia bianca sopra un tessuto bordeaux, accanto a un fiore della vita in legno e a un sonaglio di semi',
        },
        credit: 'AnamNua',
        licence: 'Tous droits réservés, publié avec l’accord d’AnamNua (06.12.2026)',
      },
      {
        src: '/images/businesses/anamnua-logo.webp',
        width: 1200,
        height: 923,
        alt: {
          fr: 'Le logo d’AnamNua : des rayons qui jaillissent d’un œil, dans un cercle, sur un fond vert tendre',
          en: 'The AnamNua logo: rays bursting from an eye inside a circle, on a soft green background',
          de: 'Das Logo von AnamNua: Strahlen, die aus einem Auge in einem Kreis hervorgehen, auf zartgrünem Hintergrund',
          it: 'Il logo di AnamNua: raggi che scaturiscono da un occhio dentro un cerchio, su uno sfondo verde tenue',
        },
        credit: 'AnamNua',
        licence: 'Tous droits réservés, publié avec l’accord d’AnamNua (06.12.2026)',
      },
    ],
    sources: [
      { label: 'AnamNua — site web', url: 'https://anamnua.ch/' },
      { label: 'AnamNua — réservation (Salonkee)', url: 'https://salonkee.ch/salon/anamnua?lang=fr' },
      { label: 'ASCA — fiche de la thérapeute', url: 'https://asca.ch/therapeutes-asca/detail-du-therapeute/th_621978/' },
      { label: 'Morges.info — informations et photos transmises pour AnamNua (06.12.2026)' },
    ],
    lastVerified: '2026-12-06',
    editorial: { selected: true },
    commercial: { status: 'none' },
    market: {
      display: 'candles',
      roof: 'gable',
      colors: ['#8fa58a', '#eef0e2', '#4d5f4a'],
      sign: { fr: 'MASSAGES', en: 'MASSAGES', de: 'MASSAGEN', it: 'MASSAGGI' },
    },
  },
  {
    id: 'matignon-morges',
    name: 'Matignon Morges',
    category: 'health',
    address: 'Promenade de la Castellane 7, 1110 Morges',
    phone: '+41 21 900 04 82',
    email: 'morges@cliniquematignon.ch',
    coordinates: null,
    description: {
      fr: 'La clinique de médecine esthétique Matignon, dans le nouveau quartier de la gare, à quelques pas du centre-ville. Une équipe de médecins y reçoit sur rendez-vous, après une première consultation pour définir ensemble les besoins, les traitements possibles et le budget.',
      en: 'Matignon’s aesthetic medicine clinic, in the new station district, a few steps from the town centre. A team of doctors sees clients by appointment, after a first consultation to agree together on needs, possible treatments and budget.',
      de: 'Die Klinik für ästhetische Medizin von Matignon im neuen Bahnhofsquartier, wenige Schritte vom Stadtzentrum. Ein Ärzteteam empfängt nach Vereinbarung, nach einer ersten Konsultation, in der Bedürfnisse, mögliche Behandlungen und Budget gemeinsam festgelegt werden.',
      it: 'La clinica di medicina estetica Matignon, nel nuovo quartiere della stazione, a pochi passi dal centro. Un’équipe di medici riceve su appuntamento, dopo una prima consultazione per definire insieme le esigenze, i trattamenti possibili e il budget.',
    },
    services: [
      {
        title: { fr: 'Première consultation médicale', en: 'First medical consultation', de: 'Erste ärztliche Konsultation', it: 'Prima consultazione medica' },
        text: {
          fr: 'Indispensable avant tout traitement : le médecin écoute vos attentes, présente les traitements possibles et établit un budget.',
          en: 'Required before any treatment: the doctor listens to what you hope for, presents the possible treatments and draws up a budget.',
          de: 'Vor jeder Behandlung nötig: Die Ärztin oder der Arzt hört sich Ihre Wünsche an, stellt die möglichen Behandlungen vor und erstellt ein Budget.',
          it: 'Indispensabile prima di ogni trattamento: il medico ascolta le vostre attese, presenta i trattamenti possibili e stabilisce un budget.',
        },
      },
      {
        title: { fr: 'Médecine esthétique', en: 'Aesthetic medicine', de: 'Ästhetische Medizin', it: 'Medicina estetica' },
        text: {
          fr: 'Les traitements sont personnalisés après la première consultation et réalisés par les équipes spécialisées de Matignon.',
          en: 'Treatments are tailored after the first consultation and carried out by Matignon’s specialised teams.',
          de: 'Die Behandlungen werden nach der ersten Konsultation individuell angepasst und von den spezialisierten Teams von Matignon durchgeführt.',
          it: 'I trattamenti sono personalizzati dopo la prima consultazione ed eseguiti dalle équipe specializzate di Matignon.',
        },
      },
      {
        title: { fr: 'Épilation permanente', en: 'Permanent hair removal', de: 'Dauerhafte Haarentfernung', it: 'Epilazione permanente' },
        text: {
          fr: 'Les paramètres sont adaptés à chacun. Pour s’y préparer, il est conseillé d’éviter d’arracher les poils pendant les deux semaines qui précèdent la première consultation, et de raser la zone pendant les cinq derniers jours.',
          en: 'The settings are tailored to each person. To prepare, avoid pulling out the hair (waxing, plucking) during the two weeks before the first consultation, and shave the area during the last five days.',
          de: 'Die Einstellungen werden individuell angepasst. Zur Vorbereitung wird empfohlen, die Haare in den zwei Wochen vor der ersten Konsultation nicht auszureissen (Wachs, Pinzette) und die Zone in den letzten fünf Tagen zu rasieren.',
          it: 'I parametri sono adattati a ciascuno. Per prepararsi, si consiglia di non strappare i peli (ceretta, pinzetta) nelle due settimane che precedono la prima consultazione e di radere la zona negli ultimi cinque giorni.',
        },
      },
    ],
    about: {
      fr: 'À son ouverture, Matignon Morges est devenue la 13ᵉ clinique du réseau Matignon et la 6ᵉ dans le canton de Vaud. Elle a choisi la Promenade de la Castellane, au cœur du nouveau quartier de la gare, pour rapprocher ses soins des habitants de La Côte. Rendez-vous par téléphone, par e-mail ou en ligne sur agenda.ch.',
      en: 'When it opened, Matignon Morges became the 13th clinic in the Matignon network and the 6th in the canton of Vaud. It chose the Promenade de la Castellane, at the heart of the new station district, to bring its care closer to the people of La Côte. Appointments by phone, e-mail or online on agenda.ch.',
      de: 'Bei ihrer Eröffnung wurde Matignon Morges die 13. Klinik des Matignon-Netzes und die 6. im Kanton Waadt. Sie liegt an der Promenade de la Castellane, mitten im neuen Bahnhofsquartier, um näher bei den Menschen der La Côte zu sein. Termine per Telefon, E-Mail oder online über agenda.ch.',
      it: 'Alla sua apertura, Matignon Morges è diventata la 13ª clinica della rete Matignon e la 6ª nel Canton Vaud. Ha scelto la Promenade de la Castellane, nel cuore del nuovo quartiere della stazione, per avvicinare le sue cure agli abitanti della La Côte. Appuntamenti per telefono, e-mail oppure online su agenda.ch.',
    },
    website: 'https://book.agenda.ch/?companyId=8197',
    openingHours: {
      text: {
        fr: ['Lundi, mardi et jeudi : 8 h 30 – 18 h', 'Mercredi : fermé', 'Vendredi : 8 h 30 – 17 h'],
        en: ['Monday, Tuesday and Thursday: 8:30–18:00', 'Wednesday: closed', 'Friday: 8:30–17:00'],
        de: ['Montag, Dienstag und Donnerstag: 8.30–18 Uhr', 'Mittwoch: geschlossen', 'Freitag: 8.30–17 Uhr'],
        it: ['Lunedì, martedì e giovedì: 8.30–18', 'Mercoledì: chiuso', 'Venerdì: 8.30–17'],
      },
      sources: [{ label: 'Matignon Morges — prise de rendez-vous (agenda.ch)', url: 'https://book.agenda.ch/?companyId=8197' }],
      lastVerified: '2026-12-07',
    },
    photos: [
      {
        src: '/images/businesses/matignon-accueil.webp',
        width: 1200,
        height: 1200,
        alt: {
          fr: 'L’accueil de la clinique : un comptoir blanc devant un mur gris où brille un grand M en néon turquoise',
          en: 'The clinic’s reception: a white counter in front of a grey wall with a large turquoise neon M',
          de: 'Der Empfang der Klinik: eine weisse Theke vor einer grauen Wand mit einem grossen türkisfarbenen Neon-M',
          it: 'La reception della clinica: un bancone bianco davanti a una parete grigia con una grande M al neon turchese',
        },
        credit: 'Matignon',
        licence: 'Tous droits réservés, publié avec l’accord de Matignon (07.12.2026)',
      },
      {
        src: '/images/businesses/matignon-equipe.webp',
        width: 880,
        height: 590,
        alt: {
          fr: 'Trois médecins de Matignon en blouse blanche, souriants, qui discutent ensemble',
          en: 'Three Matignon doctors in white coats, smiling and chatting together',
          de: 'Drei Ärztinnen und Ärzte von Matignon in weissen Kitteln, die lächelnd miteinander sprechen',
          it: 'Tre medici di Matignon in camice bianco, sorridenti, che chiacchierano insieme',
        },
        credit: 'Matignon',
        licence: 'Tous droits réservés, publié avec l’accord de Matignon (07.12.2026)',
      },
      {
        src: '/images/businesses/matignon-regard.webp',
        width: 1200,
        height: 1145,
        alt: {
          fr: 'Gros plan sur un œil vert, ses cils et son sourcil',
          en: 'Close-up of a green eye, its lashes and eyebrow',
          de: 'Nahaufnahme eines grünen Auges mit Wimpern und Augenbraue',
          it: 'Primo piano di un occhio verde, con ciglia e sopracciglio',
        },
        credit: 'Matignon',
        licence: 'Tous droits réservés, publié avec l’accord de Matignon (07.12.2026)',
      },
    ],
    sources: [
      { label: 'Matignon Morges — prise de rendez-vous (agenda.ch)', url: 'https://book.agenda.ch/?companyId=8197' },
      { label: 'Morges.info — informations et photos transmises pour Matignon (07.12.2026)' },
      { label: 'Morges.info — corrections transmises par Matignon Morges (15.12.2026)' },
    ],
    lastVerified: '2026-12-15',
    editorial: { selected: true },
    commercial: { status: 'none' },
    market: {
      display: 'soap',
      roof: 'gable',
      colors: ['#2fb3c4', '#f3f5f6', '#33404a'],
      sign: { fr: 'ESTHÉTIQUE', en: 'AESTHETICS', de: 'ÄSTHETIK', it: 'ESTETICA' },
    },
  },
  {
    id: 'jouets-au-petit-bois',
    name: 'Jouets au petit bois',
    category: 'shops',
    address: 'Grand-Rue 26, 1110 Morges',
    phone: '+41 21 888 94 43',
    email: 'info@jouetsaupetitbois.ch',
    coordinates: null,
    description: {
      fr: 'Une boutique de jouets, de jeux et de loisirs créatifs pour les bébés et les enfants, à la Grand-Rue : jouets en bois, jeux de société, puzzles, peluches, marionnettes, boîtes à musique et les petites souris Maileg.',
      en: 'A shop for toys, games and creative activities for babies and children on the Grand-Rue: wooden toys, board games, puzzles, soft toys, puppets, music boxes and the little Maileg mice.',
      de: 'Ein Laden für Spielzeug, Spiele und kreatives Gestalten für Babys und Kinder an der Grand-Rue: Holzspielzeug, Gesellschaftsspiele, Puzzles, Plüschtiere, Handpuppen, Spieldosen und die kleinen Mäuse von Maileg.',
      it: 'Un negozio di giocattoli, giochi e attività creative per neonati e bambini sulla Grand-Rue: giocattoli in legno, giochi di società, puzzle, peluche, marionette, carillon e i topolini Maileg.',
    },
    services: [
      {
        title: { fr: 'Jouets pour bébés et cadeaux de naissance', en: 'Baby toys and birth gifts', de: 'Babyspielzeug und Geburtsgeschenke', it: 'Giocattoli per neonati e regali di nascita' },
        text: {
          fr: 'Jouets du 1er âge, peluches, boîtes à musique et jolies idées pour accueillir un bébé.',
          en: 'First toys, soft toys, music boxes and pretty ideas to welcome a baby.',
          de: 'Erstes Spielzeug, Plüschtiere, Spieldosen und schöne Ideen, um ein Baby willkommen zu heissen.',
          it: 'Giocattoli per la prima infanzia, peluche, carillon e belle idee per accogliere un neonato.',
        },
      },
      {
        title: { fr: 'Jouets en bois et jeux d’imitation', en: 'Wooden toys and pretend play', de: 'Holzspielzeug und Rollenspiele', it: 'Giocattoli in legno e giochi d’imitazione' },
        text: {
          fr: 'Camions, trains, garages, fermes, poupées et marionnettes pour inventer des histoires.',
          en: 'Lorries, trains, garages, farms, dolls and puppets to make up stories.',
          de: 'Lastwagen, Züge, Garagen, Bauernhöfe, Puppen und Handpuppen, um Geschichten zu erfinden.',
          it: 'Camion, trenini, garage, fattorie, bambole e marionette per inventare storie.',
        },
      },
      {
        title: { fr: 'Jeux, puzzles et loisirs créatifs', en: 'Games, puzzles and crafts', de: 'Spiele, Puzzles und Basteln', it: 'Giochi, puzzle e attività creative' },
        text: {
          fr: 'Jeux éducatifs et de société, puzzles et coffrets de bricolage, pour chaque anniversaire et chaque fête.',
          en: 'Educational and board games, puzzles and craft kits, for every birthday and celebration.',
          de: 'Lern- und Gesellschaftsspiele, Puzzles und Bastelsets für jeden Geburtstag und jedes Fest.',
          it: 'Giochi educativi e di società, puzzle e kit creativi, per ogni compleanno e ogni festa.',
        },
      },
    ],
    about: {
      fr: 'Dans une boutique aux murs de pierre de la Grand-Rue, un univers dédié aux bébés et aux enfants : jouets, jeux, activités créatives et les adorables petites souris de la marque Maileg. Une bonne adresse pour les idées cadeaux de Noël, d’anniversaire et de naissance.',
      en: 'In a stone-walled shop on the Grand-Rue, a world devoted to babies and children: toys, games, creative activities and the adorable little Maileg mice. A good address for Christmas, birthday and birth gift ideas.',
      de: 'In einem Laden mit Steinmauern an der Grand-Rue eine Welt für Babys und Kinder: Spielzeug, Spiele, kreative Beschäftigungen und die bezaubernden kleinen Mäuse von Maileg. Eine gute Adresse für Geschenkideen zu Weihnachten, zum Geburtstag und zur Geburt.',
      it: 'In un negozio dai muri di pietra sulla Grand-Rue, un mondo dedicato ai neonati e ai bambini: giocattoli, giochi, attività creative e gli adorabili topolini Maileg. Un buon indirizzo per idee regalo di Natale, di compleanno e di nascita.',
    },
    website: 'https://jouetsaupetitbois.ch/',
    openingHours: {
      text: {
        fr: ['Lundi : 14 h – 18 h', 'Mardi à vendredi : 9 h 30 – 12 h, 14 h – 18 h', 'Samedi : 9 h 30 – 17 h', 'Dimanche : 10 h – 17 h'],
        en: ['Monday: 14:00–18:00', 'Tuesday to Friday: 9:30–12:00, 14:00–18:00', 'Saturday: 9:30–17:00', 'Sunday: 10:00–17:00'],
        de: ['Montag: 14–18 Uhr', 'Dienstag bis Freitag: 9.30–12 Uhr, 14–18 Uhr', 'Samstag: 9.30–17 Uhr', 'Sonntag: 10–17 Uhr'],
        it: ['Lunedì: 14–18', 'Da martedì a venerdì: 9.30–12, 14–18', 'Sabato: 9.30–17', 'Domenica: 10–17'],
      },
      sources: [{ label: 'Jouets au petit bois — site web', url: 'https://jouetsaupetitbois.ch/' }],
      lastVerified: '2026-12-07',
    },
    photos: [
      {
        src: '/images/businesses/jouets-au-petit-bois-devanture.webp',
        width: 421,
        height: 368,
        alt: {
          fr: 'La devanture de Jouets au petit bois à la Grand-Rue, son store blanc et sa vitrine illuminée pour Noël',
          en: 'The front of Jouets au petit bois on the Grand-Rue, with its white awning and its window lit up for Christmas',
          de: 'Die Fassade von Jouets au petit bois an der Grand-Rue mit weisser Markise und weihnachtlich beleuchtetem Schaufenster',
          it: 'La facciata di Jouets au petit bois sulla Grand-Rue, con la tenda bianca e la vetrina illuminata per Natale',
        },
        credit: 'Jouets au petit bois',
        licence: 'Tous droits réservés, publié avec l’accord de Jouets au petit bois (07.12.2026)',
      },
      {
        src: '/images/businesses/jouets-au-petit-bois-vitrine.webp',
        width: 391,
        height: 525,
        alt: {
          fr: 'La vitrine de Noël : jeux, livres et jouets sur des étagères, entourés de guirlandes lumineuses et d’un père Noël dessiné',
          en: 'The Christmas window: games, books and toys on shelves, framed by fairy lights and a drawn Father Christmas',
          de: 'Das Weihnachtsschaufenster: Spiele, Bücher und Spielzeug auf Regalen, umrahmt von Lichterketten und einem gezeichneten Weihnachtsmann',
          it: 'La vetrina di Natale: giochi, libri e giocattoli sugli scaffali, circondati da luci e da un Babbo Natale disegnato',
        },
        credit: 'Jouets au petit bois',
        licence: 'Tous droits réservés, publié avec l’accord de Jouets au petit bois (07.12.2026)',
      },
      {
        src: '/images/businesses/jouets-au-petit-bois-boites-a-musique.webp',
        width: 412,
        height: 550,
        alt: {
          fr: 'Trois boîtes à musique ouvertes sur une table en bois, avec une danseuse, une fée et un oiseau, devant un mur en pierre',
          en: 'Three open music boxes on a wooden table, with a dancer, a fairy and a bird, in front of a stone wall',
          de: 'Drei offene Spieldosen auf einem Holztisch, mit einer Tänzerin, einer Fee und einem Vogel, vor einer Steinmauer',
          it: 'Tre carillon aperti su un tavolo di legno, con una ballerina, una fata e un uccellino, davanti a un muro di pietra',
        },
        credit: 'Jouets au petit bois',
        licence: 'Tous droits réservés, publié avec l’accord de Jouets au petit bois (07.12.2026)',
      },
      {
        src: '/images/businesses/jouets-au-petit-bois-puzzle-chat.webp',
        width: 418,
        height: 549,
        alt: {
          fr: 'Une boîte de puzzle en forme de chat bleu avec un nœud jaune, posée sur une table de la boutique',
          en: 'A puzzle box shaped like a blue cat with a yellow bow, on a table in the shop',
          de: 'Eine Puzzleschachtel in Form einer blauen Katze mit gelber Schleife auf einem Tisch im Laden',
          it: 'Una scatola di puzzle a forma di gatto blu con un fiocco giallo, su un tavolo del negozio',
        },
        credit: 'Jouets au petit bois',
        licence: 'Tous droits réservés, publié avec l’accord de Jouets au petit bois (07.12.2026)',
      },
    ],
    sources: [
      { label: 'Jouets au petit bois — site web', url: 'https://jouetsaupetitbois.ch/' },
      { label: 'Morges.info — informations et photos transmises pour Jouets au petit bois (07.12.2026)' },
    ],
    lastVerified: '2026-12-07',
    editorial: { selected: true },
    commercial: { status: 'none' },
    market: {
      display: 'art',
      roof: 'awning',
      colors: ['#c9302c', '#f7f3ea', '#2f2a26'],
      sign: { fr: 'JOUETS', en: 'TOYS', de: 'SPIELZEUG', it: 'GIOCATTOLI' },
    },
  },
  {
    id: 'le-petit-manoir',
    name: 'Le Petit Manoir',
    category: 'food',
    address: 'Avenue Ignace-Paderewski 8, 1110 Morges',
    phone: '+41 21 804 12 00',
    email: 'info@lepetitmanoir.ch',
    coordinates: null,
    description: {
      fr: 'Une hostellerie de 25 chambres, avec le restaurant La Table des Écrivains, un bar, un spa privé et un jardin à la française, à 200 m du lac et du centre-ville. Le restaurant est ouvert 7 jours sur 7, à midi et le soir.',
      en: 'A 25-room country inn with the restaurant La Table des Écrivains, a bar, a private spa and a French-style garden, 200 m from the lake and the town centre. The restaurant is open 7 days a week, for lunch and dinner.',
      de: 'Ein Hotel mit 25 Zimmern, dem Restaurant La Table des Écrivains, einer Bar, einem privaten Spa und einem französischen Garten, 200 m vom See und vom Stadtzentrum. Das Restaurant ist an 7 Tagen pro Woche mittags und abends geöffnet.',
      it: 'Un albergo di 25 camere con il ristorante La Table des Écrivains, un bar, una spa privata e un giardino alla francese, a 200 m dal lago e dal centro. Il ristorante è aperto 7 giorni su 7, a pranzo e a cena.',
    },
    services: [
      {
        title: { fr: 'Restaurant La Table des Écrivains', en: 'La Table des Écrivains restaurant', de: 'Restaurant La Table des Écrivains', it: 'Ristorante La Table des Écrivains' },
        text: {
          fr: 'Une carte créative qui change chaque mois, au fil des saisons. À midi, du lundi au samedi, le Menu du Marché servi en 45 minutes et le plat du jour en 15 minutes ; le soir, une carte de saison.',
          en: 'A creative menu that changes every month with the seasons. At lunchtime, Monday to Saturday, the Menu du Marché served in 45 minutes and the dish of the day in 15 minutes; in the evening, a seasonal menu.',
          de: 'Eine kreative Karte, die jeden Monat mit den Jahreszeiten wechselt. Mittags von Montag bis Samstag das Menu du Marché in 45 Minuten und der Tagesteller in 15 Minuten; abends eine saisonale Karte.',
          it: 'Un menù creativo che cambia ogni mese, seguendo le stagioni. A pranzo, dal lunedì al sabato, il Menu du Marché servito in 45 minuti e il piatto del giorno in 15 minuti; la sera, un menù di stagione.',
        },
      },
      {
        title: { fr: 'Bar des Philosophes', en: 'Bar des Philosophes', de: 'Bar des Philosophes', it: 'Bar des Philosophes' },
        text: {
          fr: 'Une ambiance lounge et jazzy pour l’apéritif ou le digestif.',
          en: 'A lounge, jazzy atmosphere for an aperitif or an after-dinner drink.',
          de: 'Lounge- und Jazz-Atmosphäre für den Apéro oder den Digestif.',
          it: 'Un’atmosfera lounge e jazz per l’aperitivo o il digestivo.',
        },
      },
      {
        title: { fr: 'Hôtel de 25 chambres', en: '25-room hotel', de: 'Hotel mit 25 Zimmern', it: 'Albergo di 25 camere' },
        text: {
          fr: 'Onze chambres aux poutres apparentes dans la maison historique, et quatorze chambres lumineuses avec balcon ou terrasse dans l’extension moderne, au cœur du jardin.',
          en: 'Eleven rooms with exposed beams in the historic house, and fourteen bright rooms with a balcony or terrace in the modern extension, in the heart of the garden.',
          de: 'Elf Zimmer mit sichtbaren Balken im historischen Haus und vierzehn helle Zimmer mit Balkon oder Terrasse im modernen Anbau mitten im Garten.',
          it: 'Undici camere con travi a vista nella casa storica e quattordici camere luminose con balcone o terrazza nell’ampliamento moderno, nel cuore del giardino.',
        },
      },
      {
        title: { fr: 'Spa privé, fitness et séminaires', en: 'Private spa, gym and seminars', de: 'Privates Spa, Fitness und Seminare', it: 'Spa privata, fitness e seminari' },
        text: {
          fr: 'Un espace bien-être à réserver en privé, une salle de fitness et une salle de séminaire ; de mai à septembre, des événements d’affaires ou privés dans le jardin.',
          en: 'A wellness area to book privately, a gym and a seminar room; from May to September, business or private events in the garden.',
          de: 'Ein privat buchbarer Wellnessbereich, ein Fitnessraum und ein Seminarraum; von Mai bis September Geschäfts- oder Privatanlässe im Garten.',
          it: 'Uno spazio benessere da prenotare in privato, una sala fitness e una sala seminari; da maggio a settembre, eventi aziendali o privati in giardino.',
        },
      },
    ],
    about: {
      fr: 'Maison emblématique de Morges, Le Petit Manoir est un boutique-hôtel dont la bâtisse principale est classée monument historique. Tout le lieu a pour thème la culture : bibliothèque des gastronomes et portraits d’artistes au restaurant, expositions de peinture, concerts et rencontres littéraires. Derrière la maison, le jardin à la française accueille les repas dès les beaux jours. Réservation de table conseillée.',
      en: 'A landmark of Morges, Le Petit Manoir is a boutique hotel whose main building is a listed historic monument. The whole place is themed around culture: a gourmets’ library and portraits of artists in the restaurant, painting exhibitions, concerts and literary meetings. Behind the house, the French-style garden hosts meals once the fine weather comes. Booking a table is advised.',
      de: 'Le Petit Manoir, ein Wahrzeichen von Morges, ist ein Boutique-Hotel, dessen Hauptgebäude unter Denkmalschutz steht. Das ganze Haus steht im Zeichen der Kultur: eine Bibliothek der Feinschmecker und Künstlerporträts im Restaurant, Gemäldeausstellungen, Konzerte und Lesungen. Hinter dem Haus werden im französischen Garten bei schönem Wetter Mahlzeiten serviert. Tischreservation empfohlen.',
      it: 'Casa emblematica di Morges, Le Petit Manoir è un boutique hotel il cui edificio principale è un monumento storico protetto. Tutto il luogo ha come tema la cultura: biblioteca dei gastronomi e ritratti di artisti al ristorante, mostre di pittura, concerti e incontri letterari. Dietro la casa, il giardino alla francese accoglie i pasti con la bella stagione. Si consiglia di prenotare il tavolo.',
    },
    website: 'https://www.lepetitmanoir.ch/',
    openingHours: {
      text: {
        fr: ['Restaurant, 7 jours sur 7 :', 'Midi : 12 h – 13 h 30 (dernière commande)', 'Soir : 18 h 30 – 21 h (dernière commande)'],
        en: ['Restaurant, 7 days a week:', 'Lunch: 12:00–13:30 (last orders)', 'Dinner: 18:30–21:00 (last orders)'],
        de: ['Restaurant, 7 Tage pro Woche:', 'Mittags: 12–13.30 Uhr (letzte Bestellung)', 'Abends: 18.30–21 Uhr (letzte Bestellung)'],
        it: ['Ristorante, 7 giorni su 7:', 'Pranzo: 12–13.30 (ultima ordinazione)', 'Cena: 18.30–21 (ultima ordinazione)'],
      },
      sources: [{ label: 'Le Petit Manoir — La Table des Écrivains', url: 'https://www.lepetitmanoir.ch/restaurant-terrasse/le-restaurant-la-table-des-ecrivains/' }],
      lastVerified: '2026-12-08',
    },
    photos: [
      {
        src: '/images/businesses/le-petit-manoir-facade.webp',
        width: 1026,
        height: 526,
        alt: {
          fr: 'La maison du Petit Manoir à la tombée de la nuit, fenêtres éclairées, avec son jardin à la française et ses parasols fermés',
          en: 'The Petit Manoir house at nightfall, its windows lit, with its French-style garden and closed parasols',
          de: 'Das Haus des Petit Manoir bei Einbruch der Nacht, mit erleuchteten Fenstern, französischem Garten und geschlossenen Sonnenschirmen',
          it: 'La casa del Petit Manoir al calar della sera, con le finestre illuminate, il giardino alla francese e gli ombrelloni chiusi',
        },
        credit: 'Le Petit Manoir',
        licence: 'Tous droits réservés, publié avec l’accord du Petit Manoir (08.12.2026)',
      },
      {
        src: '/images/businesses/le-petit-manoir-salle-ecrivains.webp',
        width: 1200,
        height: 812,
        alt: {
          fr: 'Une salle de La Table des Écrivains : tables dressées, parquet à étoiles, bibliothèque et portraits d’artistes en noir et blanc aux murs',
          en: 'A room of La Table des Écrivains: laid tables, a star-patterned parquet, a bookcase and black-and-white portraits of artists on the walls',
          de: 'Ein Raum von La Table des Écrivains: gedeckte Tische, Sternparkett, ein Bücherregal und Schwarz-Weiss-Porträts von Künstlern an den Wänden',
          it: 'Una sala de La Table des Écrivains: tavole apparecchiate, parquet a stelle, una libreria e ritratti di artisti in bianco e nero alle pareti',
        },
        credit: 'Le Petit Manoir',
        licence: 'Tous droits réservés, publié avec l’accord du Petit Manoir (08.12.2026)',
      },
      {
        src: '/images/businesses/le-petit-manoir-cheminee.webp',
        width: 1200,
        height: 525,
        alt: {
          fr: 'La salle du restaurant avec un feu dans la cheminée, des tables dressées et une citation de Maupassant sur la gourmandise au mur',
          en: 'The restaurant room with a fire in the fireplace, laid tables and a Maupassant quote about gourmandise on the wall',
          de: 'Der Restaurantsaal mit Feuer im Kamin, gedeckten Tischen und einem Zitat von Maupassant über die Genusssucht an der Wand',
          it: 'La sala del ristorante con il fuoco nel camino, tavole apparecchiate e una citazione di Maupassant sulla gola alla parete',
        },
        credit: 'Le Petit Manoir',
        licence: 'Tous droits réservés, publié avec l’accord du Petit Manoir (08.12.2026)',
      },
      {
        src: '/images/businesses/le-petit-manoir-chambre.webp',
        width: 1200,
        height: 525,
        alt: {
          fr: 'Une chambre sous les toits, avec ses poutres apparentes, un lit aux tons crème et un bureau',
          en: 'An attic room with exposed beams, a cream-toned bed and a desk',
          de: 'Ein Zimmer unter dem Dach mit sichtbaren Balken, einem Bett in Cremetönen und einem Schreibtisch',
          it: 'Una camera sotto il tetto, con travi a vista, un letto nei toni crema e una scrivania',
        },
        credit: 'Le Petit Manoir',
        licence: 'Tous droits réservés, publié avec l’accord du Petit Manoir (08.12.2026)',
      },
      {
        src: '/images/businesses/le-petit-manoir-spa.webp',
        width: 1200,
        height: 525,
        alt: {
          fr: 'Le spa privé : une piscine intérieure éclairée en vert, un coin détente habillé de bois et des orchidées',
          en: 'The private spa: an indoor pool lit in green, a wood-panelled relaxation corner and orchids',
          de: 'Das private Spa: ein grün beleuchtetes Hallenbad, eine holzverkleidete Ruheecke und Orchideen',
          it: 'La spa privata: una piscina interna illuminata di verde, un angolo relax rivestito di legno e orchidee',
        },
        credit: 'Le Petit Manoir',
        licence: 'Tous droits réservés, publié avec l’accord du Petit Manoir (08.12.2026)',
      },
      {
        src: '/images/businesses/le-petit-manoir-enseigne.webp',
        width: 487,
        height: 325,
        alt: {
          fr: 'L’enseigne en fer forgé « Hostellerie Le Petit Manoir, Morges » sur la façade blanche',
          en: 'The wrought-iron sign “Hostellerie Le Petit Manoir, Morges” on the white facade',
          de: 'Das schmiedeeiserne Schild «Hostellerie Le Petit Manoir, Morges» an der weissen Fassade',
          it: 'L’insegna in ferro battuto «Hostellerie Le Petit Manoir, Morges» sulla facciata bianca',
        },
        credit: 'Le Petit Manoir',
        licence: 'Tous droits réservés, publié avec l’accord du Petit Manoir (08.12.2026)',
      },
    ],
    sources: [
      { label: 'Le Petit Manoir — site web', url: 'https://www.lepetitmanoir.ch/' },
      { label: 'Le Petit Manoir — La Table des Écrivains', url: 'https://www.lepetitmanoir.ch/restaurant-terrasse/le-restaurant-la-table-des-ecrivains/' },
      { label: 'Morges.info — informations et photos transmises pour Le Petit Manoir (08.12.2026)' },
    ],
    lastVerified: '2026-12-08',
    editorial: { selected: true },
    commercial: { status: 'none' },
    market: {
      display: 'food',
      roof: 'gable',
      colors: ['#7a1f2b', '#f6f1e6', '#b08d57'],
      sign: { fr: 'HOSTELLERIE', en: 'INN', de: 'HOTEL', it: 'ALBERGO' },
    },
  },
  {
    id: 'flair-and-co',
    name: 'Flair & Co',
    category: 'animals',
    person: 'Justine',
    address: 'Place de l’Église 6, 1110 Morges',
    phone: '+41 78 916 40 46',
    email: 'info@flairandco.ch',
    coordinates: null,
    description: {
      fr: 'Un concept store dédié au bien-être des chiens, place de l’Église : un salon de toilettage professionnel et une sélection d’accessoires, de jouets et de produits choisis avec soin, dans un décor bohème chic.',
      en: 'A concept store devoted to dogs’ well-being on the Place de l’Église: a professional grooming salon and a careful selection of accessories, toys and products, in a boho-chic setting.',
      de: 'Ein Concept Store für das Wohlbefinden von Hunden an der Place de l’Église: ein professioneller Hundesalon und eine sorgfältige Auswahl an Accessoires, Spielzeug und Produkten, in einem Boho-Chic-Ambiente.',
      it: 'Un concept store dedicato al benessere dei cani, in Place de l’Église: un salone di toelettatura professionale e una selezione curata di accessori, giocattoli e prodotti, in un ambiente bohémien chic.',
    },
    services: [
      {
        title: { fr: 'Toilettage professionnel', en: 'Professional grooming', de: 'Professionelle Fellpflege', it: 'Toelettatura professionale' },
        text: {
          fr: 'Chaque séance est adaptée à la race, à l’âge, à la texture du pelage et aux besoins de la peau, avec des cosmétiques naturels.',
          en: 'Each session is tailored to the breed, age, coat texture and skin needs, with natural cosmetics.',
          de: 'Jede Sitzung wird auf Rasse, Alter, Fellstruktur und Hautbedürfnisse abgestimmt, mit natürlicher Pflegekosmetik.',
          it: 'Ogni seduta è adattata alla razza, all’età, alla consistenza del pelo e alle esigenze della pelle, con cosmetici naturali.',
        },
      },
      {
        title: { fr: 'Accessoires et jouets', en: 'Accessories and toys', de: 'Accessoires und Spielzeug', it: 'Accessori e giocattoli' },
        text: {
          fr: 'Colliers, laisses, paniers et jouets en peluche, une sélection tendance choisie avec soin.',
          en: 'Collars, leads, beds and plush toys: a stylish selection chosen with care.',
          de: 'Halsbänder, Leinen, Körbchen und Plüschspielzeug: eine trendige, sorgfältig ausgewählte Auswahl.',
          it: 'Collari, guinzagli, cucce e peluche: una selezione di tendenza scelta con cura.',
        },
      },
      {
        title: { fr: 'Conseils personnalisés', en: 'Personal advice', de: 'Persönliche Beratung', it: 'Consigli personalizzati' },
        text: {
          fr: 'Des conseils pour les soins et le confort de votre compagnon, au salon comme à la maison.',
          en: 'Advice on caring for your companion and keeping them comfortable, at the salon and at home.',
          de: 'Tipps für Pflege und Wohlbefinden Ihres Vierbeiners, im Salon wie zu Hause.',
          it: 'Consigli per la cura e il comfort del vostro compagno, al salone come a casa.',
        },
      },
    ],
    about: {
      fr: 'Justine a imaginé Flair & Co avec la conviction que chaque animal mérite des soins de qualité et des produits adaptés à ses besoins. Son concept store mêle modernité et accents bohème chic, pour que chaque « Flair pet » s’y sente comme à la maison.',
      en: 'Justine created Flair & Co in the belief that every animal deserves quality care and products suited to its needs. Her concept store blends a modern look with boho-chic touches, so that every “Flair pet” feels at home.',
      de: 'Justine hat Flair & Co in der Überzeugung gegründet, dass jedes Tier hochwertige Pflege und passende Produkte verdient. Ihr Concept Store verbindet Modernes mit Boho-Chic-Akzenten, damit sich jedes «Flair Pet» wie zu Hause fühlt.',
      it: 'Justine ha ideato Flair & Co con la convinzione che ogni animale meriti cure di qualità e prodotti adatti alle sue esigenze. Il suo concept store unisce modernità e tocchi bohémien chic, perché ogni «Flair pet» si senta come a casa.',
    },
    website: 'https://www.flairandco.ch/',
    instagram: 'https://www.instagram.com/flairandco_/',
    facebook: 'https://www.facebook.com/Flairandc/',
    openingHours: {
      text: {
        fr: ['Mardi à vendredi : 9 h – 13 h, 14 h – 18 h', 'Samedi : 9 h – 14 h non-stop', 'Dimanche et lundi : fermé'],
        en: ['Tuesday to Friday: 9:00–13:00, 14:00–18:00', 'Saturday: 9:00–14:00 non-stop', 'Sunday and Monday: closed'],
        de: ['Dienstag bis Freitag: 9–13 Uhr, 14–18 Uhr', 'Samstag: 9–14 Uhr durchgehend', 'Sonntag und Montag: geschlossen'],
        it: ['Da martedì a venerdì: 9–13, 14–18', 'Sabato: 9–14 orario continuato', 'Domenica e lunedì: chiuso'],
      },
      sources: [{ label: 'Flair & Co — Instagram', url: 'https://www.instagram.com/flairandco_/' }],
      lastVerified: '2026-12-08',
    },
    photos: [
      {
        src: '/images/businesses/flair-and-co-bichon.webp',
        width: 1200,
        height: 900,
        alt: {
          fr: 'Un bichon tout blanc fraîchement toiletté sur la table de toilettage, la boutique et ses accessoires en arrière-plan',
          en: 'A snow-white bichon, freshly groomed, on the grooming table, with the shop and its accessories behind',
          de: 'Ein schneeweisser, frisch getrimmter Bichon auf dem Trimmtisch, im Hintergrund der Laden mit seinen Accessoires',
          it: 'Un bichon tutto bianco appena toelettato sul tavolo da toelettatura, con il negozio e i suoi accessori sullo sfondo',
        },
        credit: 'Flair & Co',
        licence: 'Tous droits réservés, publié avec l’accord de Flair & Co (08.12.2026)',
      },
      {
        src: '/images/businesses/flair-and-co-jouets.webp',
        width: 1125,
        height: 1500,
        alt: {
          fr: 'Un étal « Toy’s Party » débordant de jouets en peluche pour chiens, devant un grand miroir et des herbes de la pampa',
          en: 'A “Toy’s Party” stand overflowing with plush dog toys, in front of a large mirror and pampas grass',
          de: 'Ein «Toy’s Party»-Stand voller Plüschspielzeug für Hunde, vor einem grossen Spiegel und Pampasgras',
          it: 'Un banco «Toy’s Party» pieno di peluche per cani, davanti a un grande specchio e a erba della pampa',
        },
        credit: 'Flair & Co',
        licence: 'Tous droits réservés, publié avec l’accord de Flair & Co (08.12.2026)',
      },
      {
        src: '/images/businesses/flair-and-co-beagle.webp',
        width: 1125,
        height: 1500,
        alt: {
          fr: 'Un beagle tout content, la langue sortie, assis sur la table de toilettage',
          en: 'A happy beagle with its tongue out, sitting on the grooming table',
          de: 'Ein fröhlicher Beagle mit herausgestreckter Zunge auf dem Trimmtisch',
          it: 'Un beagle felice, con la lingua di fuori, seduto sul tavolo da toelettatura',
        },
        credit: 'Flair & Co',
        licence: 'Tous droits réservés, publié avec l’accord de Flair & Co (08.12.2026)',
      },
      {
        src: '/images/businesses/flair-and-co-yorkshire.webp',
        width: 1125,
        height: 1500,
        alt: {
          fr: 'Un yorkshire assis sur un banc en corde tressée, à côté d’un chapeau, avec des laisses en cuir au mur',
          en: 'A Yorkshire terrier sitting on a woven rope bench next to a hat, with leather leads on the wall',
          de: 'Ein Yorkshire Terrier auf einer Bank aus geflochtenem Seil neben einem Hut, mit Lederleinen an der Wand',
          it: 'Uno yorkshire seduto su una panca di corda intrecciata accanto a un cappello, con guinzagli di cuoio alla parete',
        },
        credit: 'Flair & Co',
        licence: 'Tous droits réservés, publié avec l’accord de Flair & Co (08.12.2026)',
      },
      {
        src: '/images/businesses/flair-and-co-cocker.webp',
        width: 1041,
        height: 394,
        alt: {
          fr: 'Un cocker roux avec un collier et une laisse tissés rouge et blanc',
          en: 'A red cocker spaniel with a woven red and white collar and lead',
          de: 'Ein rotbrauner Cocker Spaniel mit gewebtem rot-weissem Halsband und Leine',
          it: 'Un cocker rosso con collare e guinzaglio intrecciati bianchi e rossi',
        },
        credit: 'Flair & Co',
        licence: 'Tous droits réservés, publié avec l’accord de Flair & Co (08.12.2026)',
      },
      {
        src: '/images/businesses/flair-and-co-bain.webp',
        width: 1125,
        height: 1500,
        alt: {
          fr: 'Un cocker noir et blanc tout mouillé, la tête pleine de mousse, pendant son bain',
          en: 'A soaking-wet black and white cocker spaniel, its head covered in foam, during its bath',
          de: 'Ein klatschnasser schwarz-weisser Cocker Spaniel mit Schaum auf dem Kopf beim Baden',
          it: 'Un cocker bianco e nero tutto bagnato, con la testa piena di schiuma, durante il bagno',
        },
        credit: 'Flair & Co',
        licence: 'Tous droits réservés, publié avec l’accord de Flair & Co (08.12.2026)',
      },
    ],
    sources: [
      { label: 'Flair & Co — site web', url: 'https://www.flairandco.ch/' },
      { label: 'Flair & Co — Instagram', url: 'https://www.instagram.com/flairandco_/' },
      { label: 'Flair & Co — Facebook', url: 'https://www.facebook.com/Flairandc/' },
      { label: 'Flair & Co — TikTok', url: 'https://www.tiktok.com/@flairandco' },
      { label: 'Morges.info — informations et photos transmises pour Flair & Co (08.12.2026)' },
    ],
    lastVerified: '2026-12-08',
    editorial: { selected: true },
    commercial: { status: 'none' },
    market: {
      display: 'accessories',
      roof: 'awning',
      colors: ['#8fa98a', '#f4ede2', '#9a6b47'],
      sign: { fr: 'TOILETTAGE', en: 'GROOMING', de: 'HUNDESALON', it: 'TOELETTATURA' },
    },
  },
  {
    id: 'dolce-italia',
    name: 'Dolce Italia',
    category: 'food',
    address: 'Rue Louis-de-Savoie 48, 1110 Morges',
    phone: '+41 76 444 20 09',
    email: 'info@dolceitalia.ch',
    coordinates: null,
    description: {
      fr: 'Une gelateria artisanale rue Louis-de-Savoie : la vraie glace italienne, faite chaque jour sur place avec des produits suisses de qualité, et même fabriquée sous vos yeux en un quart d’heure.',
      en: 'An artisan gelateria on Rue Louis-de-Savoie: real Italian ice cream, made fresh on site every day with quality Swiss ingredients, and even churned before your eyes in a quarter of an hour.',
      de: 'Eine handwerkliche Gelateria an der Rue Louis-de-Savoie: echtes italienisches Eis, täglich vor Ort mit hochwertigen Schweizer Zutaten hergestellt, und sogar in einer Viertelstunde vor Ihren Augen zubereitet.',
      it: 'Una gelateria artigianale in Rue Louis-de-Savoie: il vero gelato italiano, preparato ogni giorno sul posto con prodotti svizzeri di qualità, e persino mantecato davanti ai vostri occhi in un quarto d’ora.',
    },
    services: [
      {
        title: { fr: 'Glaces et sorbets', en: 'Ice creams and sorbets', de: 'Glace und Sorbets', it: 'Gelati e sorbetti' },
        text: {
          fr: 'Des glaces artisanales aux ingrédients choisis : produits locaux dès que possible, noisette IGP du Piémont ou citron de Sicile quand le goût l’exige.',
          en: 'Artisan ice creams with carefully chosen ingredients: local produce whenever possible, PGI Piedmont hazelnuts or Sicilian lemons when the flavour calls for them.',
          de: 'Handwerkliche Glace aus ausgewählten Zutaten: wenn möglich aus der Region, Piemonteser IGP-Haselnüsse oder Zitronen aus Sizilien, wenn der Geschmack es verlangt.',
          it: 'Gelati artigianali con ingredienti scelti: prodotti locali quando possibile, nocciola IGP del Piemonte o limone di Sicilia quando il gusto lo richiede.',
        },
      },
      {
        title: { fr: 'Granitas et frozen yogurt', en: 'Granitas and frozen yogurt', de: 'Granitas und Frozen Yogurt', it: 'Granite e frozen yogurt' },
        text: {
          fr: 'Des granitas et du frozen yogurt, en plus des coupes, des affogati et des sucettes glacées.',
          en: 'Granitas and frozen yogurt, as well as sundaes, affogati and ice lollies.',
          de: 'Granitas und Frozen Yogurt, dazu Coupes, Affogati und Glace am Stiel.',
          it: 'Granite e frozen yogurt, oltre a coppe, affogati e ghiaccioli.',
        },
      },
      {
        title: { fr: 'Pâtisserie glacée', en: 'Ice cream cakes', de: 'Glacetorten', it: 'Pasticceria gelata' },
        text: {
          fr: 'Des tourtes et biscuits glacés, et pour les fêtes des créations de saison.',
          en: 'Ice cream cakes and ice cream sandwiches, with seasonal creations for the holidays.',
          de: 'Glacetorten und Glace-Biscuits, zu den Festtagen auch saisonale Kreationen.',
          it: 'Torte e biscotti gelato, e per le feste creazioni di stagione.',
        },
      },
      {
        title: { fr: 'Pour toutes les envies', en: 'Something for everyone', de: 'Für alle Bedürfnisse', it: 'Per tutti' },
        text: {
          fr: 'Une large sélection sans lactose, sans gluten ou naturellement sans produits laitiers (les sorbets), et des emballages en papier ou recyclables.',
          en: 'A wide choice of lactose-free, gluten-free or naturally dairy-free options (the sorbets), with paper or recyclable packaging.',
          de: 'Eine grosse Auswahl laktosefrei, glutenfrei oder von Natur aus ohne Milchprodukte (die Sorbets), in Papier- oder recycelbaren Verpackungen.',
          it: 'Un’ampia scelta senza lattosio, senza glutine o naturalmente senza latticini (i sorbetti), con confezioni in carta o riciclabili.',
        },
      },
    ],
    about: {
      fr: 'Dolce Italia est née de deux jeunes passionnés de glace sous toutes ses formes. Leur passion : la glace « faite sur le moment ». Avec des machines d’un grand fabricant italien, ils préparent environ 3 kg de glace fraîche en une quinzaine de minutes, directement sous les yeux des clients, petits et grands. Leurs cookies viennent de Cooms Cookies, à Genève.',
      en: 'Dolce Italia was started by two young people with a passion for ice cream in all its forms, above all ice cream “made on the spot”. With machines from a leading Italian maker, they churn about 3 kg of fresh ice cream in some fifteen minutes, right before their customers’ eyes, young and old. Their cookies come from Cooms Cookies in Geneva.',
      de: 'Dolce Italia wurde von zwei jungen Leuten gegründet, die Glace in all ihren Formen lieben, vor allem frisch «im Moment» gemachte. Mit Maschinen eines grossen italienischen Herstellers bereiten sie rund 3 kg frische Glace in etwa einer Viertelstunde zu, direkt vor den Augen der Kundschaft, ob gross oder klein. Ihre Cookies stammen von Cooms Cookies in Genf.',
      it: 'Dolce Italia è nata da due giovani appassionati di gelato in tutte le sue forme, soprattutto del gelato «fatto al momento». Con le macchine di un grande produttore italiano preparano circa 3 kg di gelato fresco in una quindicina di minuti, proprio davanti ai clienti, piccoli e grandi. I loro biscotti arrivano da Cooms Cookies, a Ginevra.',
    },
    website: 'https://www.dolceitalia.ch/',
    instagram: 'https://www.instagram.com/gelateriadolceitalia/',
    facebook: 'https://www.facebook.com/gelateriadolceitalia/',
    openingHours: {
      text: {
        fr: ['Tous les jours : 13 h – 18 h 30'],
        en: ['Every day: 13:00–18:30'],
        de: ['Täglich: 13–18.30 Uhr'],
        it: ['Tutti i giorni: 13–18.30'],
      },
      sources: [{ label: 'Dolce Italia — informations transmises à Morges.info (10.12.2026)', url: 'https://www.dolceitalia.ch/' }],
      lastVerified: '2026-12-10',
    },
    photos: [
      {
        src: '/images/businesses/dolce-italia-comptoir.webp',
        width: 792,
        height: 595,
        alt: {
          fr: 'Le long comptoir de la gelateria, ses vitrines à glaces, ses carreaux noirs et blancs et ses lampes suspendues',
          en: 'The gelateria’s long counter, with its ice cream display cases, black-and-white tiles and hanging lamps',
          de: 'Die lange Theke der Gelateria mit ihren Glacevitrinen, schwarz-weissen Fliesen und Hängelampen',
          it: 'Il lungo bancone della gelateria, con le vetrine dei gelati, le piastrelle bianche e nere e le lampade a sospensione',
        },
        credit: 'Dolce Italia',
        licence: 'Tous droits réservés, publié avec l’accord de Dolce Italia (10.12.2026)',
      },
      {
        src: '/images/businesses/dolce-italia-tourte-fruits-rouges.webp',
        width: 598,
        height: 601,
        alt: {
          fr: 'Une tourte glacée aux fruits rouges, sorbet rose et crème blanche, couverte de framboises et de mûres givrées',
          en: 'An ice cream cake with red berries, pink sorbet and white cream, topped with frosted raspberries and blackberries',
          de: 'Eine Glacetorte mit roten Beeren, rosa Sorbet und weisser Creme, mit gefrorenen Himbeeren und Brombeeren',
          it: 'Una torta gelato ai frutti rossi, sorbetto rosa e crema bianca, ricoperta di lamponi e more brinati',
        },
        credit: 'Dolce Italia',
        licence: 'Tous droits réservés, publié avec l’accord de Dolce Italia (10.12.2026)',
      },
      {
        src: '/images/businesses/dolce-italia-sucettes.webp',
        width: 445,
        height: 603,
        alt: {
          fr: 'Deux sucettes glacées enrobées, l’une à la pistache, l’autre au chocolat, décorées de filets de chocolat',
          en: 'Two coated ice lollies, one pistachio and one chocolate, drizzled with chocolate',
          de: 'Zwei überzogene Glace am Stiel, eine mit Pistazie, eine mit Schokolade, mit Schokoladenstreifen verziert',
          it: 'Due ghiaccioli ricoperti, uno al pistacchio e uno al cioccolato, decorati con fili di cioccolato',
        },
        credit: 'Dolce Italia',
        licence: 'Tous droits réservés, publié avec l’accord de Dolce Italia (10.12.2026)',
      },
      {
        src: '/images/businesses/dolce-italia-tourte-noel.webp',
        width: 444,
        height: 592,
        alt: {
          fr: 'Une tourte glacée de Noël décorée de tranches d’orange séchées et de petites étoiles en sucre',
          en: 'A Christmas ice cream cake decorated with dried orange slices and little sugar stars',
          de: 'Eine weihnachtliche Glacetorte mit getrockneten Orangenscheiben und kleinen Zuckersternen',
          it: 'Una torta gelato di Natale decorata con fette d’arancia essiccate e stelline di zucchero',
        },
        credit: 'Dolce Italia',
        licence: 'Tous droits réservés, publié avec l’accord de Dolce Italia (10.12.2026)',
      },
      {
        src: '/images/businesses/dolce-italia-sorbet-framboise.webp',
        width: 501,
        height: 601,
        alt: {
          fr: 'Un bac de sorbet à la framboise travaillé en vagues, avec trois framboises fraîches',
          en: 'A tub of raspberry sorbet swirled into waves, with three fresh raspberries',
          de: 'Ein Behälter Himbeersorbet in Wellen, mit drei frischen Himbeeren',
          it: 'Una vaschetta di sorbetto al lampone lavorato a onde, con tre lamponi freschi',
        },
        credit: 'Dolce Italia',
        licence: 'Tous droits réservés, publié avec l’accord de Dolce Italia (10.12.2026)',
      },
    ],
    sources: [
      { label: 'Dolce Italia — site web', url: 'https://www.dolceitalia.ch/' },
      { label: 'Dolce Italia — Instagram', url: 'https://www.instagram.com/gelateriadolceitalia/' },
      { label: 'Dolce Italia — Facebook', url: 'https://www.facebook.com/gelateriadolceitalia/' },
      { label: 'Morges.info — informations et photos transmises pour Dolce Italia (10.12.2026)' },
    ],
    lastVerified: '2026-12-10',
    editorial: { selected: true },
    commercial: { status: 'none' },
    market: {
      display: 'sweets',
      roof: 'awning',
      colors: ['#3f8f5a', '#fbf6ea', '#b3262e'],
      sign: { fr: 'GLACES', en: 'GELATO', de: 'GLACE', it: 'GELATERIA' },
    },
  },
];

/** Bounding box of the commune (generous): businesses must be inside Morges. */
const MORGES_BBOX = { minLat: 46.495, maxLat: 46.53, minLng: 6.46, maxLng: 6.53 };

export function validateBusiness(b, opts = {}) {
  const p = `business(${b && b.id})`;
  const errors = [];
  if (!b || typeof b.id !== 'string' || !/^[a-z0-9-]+$/.test(b.id)) errors.push(`${p}.id must be kebab-case`);
  if (!b || typeof b.name !== 'string' || !b.name.trim()) errors.push(`${p}.name is required`);
  if (!b || !BUSINESS_CATEGORIES.includes(b.category)) errors.push(`${p}.category is invalid`);
  if (b && b.serviceArea !== undefined) {
    // home visits only: no public address, but the business is based in Morges
    if (b.address !== undefined) errors.push(`${p}: give either an address or a serviceArea, not both`);
    errors.push(...validateText(b.serviceArea, `${p}.serviceArea`, { allLanguages: true }));
  } else if (!b || typeof b.address !== 'string' || !/1110 Morges/.test(b.address)) errors.push(`${p}.address must be in 1110 Morges`);
  if (b && b.person !== undefined && (typeof b.person !== 'string' || !b.person.trim())) errors.push(`${p}.person must be a name`);
  (b && b.services ? b.services : []).forEach((sv, i) => {
    errors.push(...validateText(sv && sv.title, `${p}.services[${i}].title`, { allLanguages: true }));
    errors.push(...validateText(sv && sv.text, `${p}.services[${i}].text`, { allLanguages: true }));
  });
  for (const key of ['about', 'note']) if (b && b[key] !== undefined) errors.push(...validateText(b[key], `${p}.${key}`, { allLanguages: true }));
  if (b && b.notice !== undefined) {
    errors.push(...validateText(b.notice.text, `${p}.notice.text`, { allLanguages: true }));
    if (!isIsoDate(b.notice.until)) errors.push(`${p}.notice.until must be YYYY-MM-DD`);
  }
  if (b && b.phone !== undefined && !/^\+41 \d{2} \d{3} \d{2} \d{2}$/.test(b.phone)) errors.push(`${p}.phone must look like +41 21 123 45 67`);
  if (b && b.email !== undefined && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(b.email)) errors.push(`${p}.email is invalid`);
  if (b && b.coordinates) {
    const { lat, lng } = b.coordinates;
    if (!(lat > MORGES_BBOX.minLat && lat < MORGES_BBOX.maxLat && lng > MORGES_BBOX.minLng && lng < MORGES_BBOX.maxLng)) {
      errors.push(`${p}.coordinates are outside Morges`);
    }
  }
  errors.push(...validateText(b && b.description, `${p}.description`));
  if (b && b.website !== null && !/^https:\/\//.test(b.website || '')) errors.push(`${p}.website must be https or null`);
  if (b && b.instagram !== undefined && !/^https:\/\/www\.instagram\.com\/[\w.]+\/?$/.test(b.instagram)) errors.push(`${p}.instagram must be an instagram.com profile address`);
  if (b && b.facebook !== undefined && !/^https:\/\/www\.facebook\.com\/(profile\.php\?id=\d+|[\w.-]+\/?)$/.test(b.facebook)) errors.push(`${p}.facebook must be a facebook.com page address`);
  errors.push(...validateOpeningHours(b && b.openingHours, `${p}.openingHours`));
  (b && b.photos ? b.photos : []).forEach((photo, i) => errors.push(...validatePhoto(photo, `${p}.photos[${i}]`)));
  if (b && b.market !== undefined) {
    // the chalet of the market (/marche/): products and prices only when the business sent them
    const DISPLAYS = ['sweets', 'bakery', 'honey', 'candles', 'soap', 'jewelry', 'accessories', 'drinks', 'food', 'ceramics', 'art', 'textiles', 'leather', 'plants', 'services'];
    if (b.market.display !== undefined && !DISPLAYS.includes(b.market.display)) errors.push(`${p}.market.display must be one of ${DISPLAYS.join(', ')}`);
    if (b.market.roof !== undefined && !['gable', 'awning'].includes(b.market.roof)) errors.push(`${p}.market.roof must be gable or awning`);
    if (b.market.colors !== undefined && !(Array.isArray(b.market.colors) && b.market.colors.length === 3 && b.market.colors.every((c) => /^#[0-9a-f]{6}$/i.test(c)))) errors.push(`${p}.market.colors must be three #rrggbb colours`);
    if (b.market.sign !== undefined) errors.push(...validateText(b.market.sign, `${p}.market.sign`, { allLanguages: true }));
    (Array.isArray(b.market.products) ? b.market.products : []).forEach((item, i) => {
      errors.push(...validateText(item && item.name, `${p}.market.products[${i}].name`, { allLanguages: true }));
      if (item && item.price !== undefined && !/^CHF \d/.test(item.price)) errors.push(`${p}.market.products[${i}].price must start with "CHF "`);
      if (item && item.photo !== undefined) errors.push(...validatePhoto(item.photo, `${p}.market.products[${i}].photo`));
    });
  }
  errors.push(...validateSources(b && b.sources, `${p}.sources`));
  if (!b || !isIsoDate(b.lastVerified)) errors.push(`${p}.lastVerified must be YYYY-MM-DD`);
  if (!b || !b.editorial || typeof b.editorial.selected !== 'boolean') errors.push(`${p}.editorial.selected is required`);
  errors.push(...validateCommercial(b && b.commercial, `${p}.commercial`, opts));
  return errors;
}

/** The temporary notice of a business, while it is current (today = YYYY-MM-DD in Morges). */
export function activeNotice(b, today) {
  return b.notice && today <= b.notice.until ? b.notice : null;
}

/** Entries shown in the editorial selection (sponsored entries are never part of it). */
/**
 * The list turned so that a different business comes first each day (YYYY-MM-DD in Morges), the
 * others following in the same order: no business is always at the top.
 */
export function rotateByDay(list, today) {
  if (!list.length) return [];
  const start = Math.floor(Date.parse(`${today}T00:00:00Z`) / 86400000) % list.length;
  return [...list.slice(start), ...list.slice(0, start)];
}

export function editorialSelection(list = BUSINESSES) {
  return list.filter((b) => b.editorial && b.editorial.selected && b.commercial.status !== 'sponsored');
}
