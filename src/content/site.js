/* ============================================================================
   MITSU — centrale content
   Alles wat je wilt vervangen staat hier: copy, beeld-URL's, bronvermelding.
   Items met `demo: true` zijn voorbeeldcontent en worden zo in de UI getoond
   ("Voorbeeld"). Zet `demo` op false zodra je echte gegevens invult.
   ========================================================================== */

/* ---------------------------------------------------------------------------
   Beeld — één plek voor de vaste Unsplash-parameters
   --------------------------------------------------------------------------- */
export const imageConfig = {
  base: 'https://images.unsplash.com',
  format: 'webp',
  quality: 70,
  fit: 'crop',
  /* srcset-breedtes; de browser kiest op basis van `sizes` */
  widths: [480, 800, 1200, 1800, 2400]
};

/**
 * Alle foto's komen van Unsplash (Unsplash License).
 * `id`    = het deel van de CDN-URL na "photo-"
 * `focus` = CSS object-position, zodat de crop op het onderwerp blijft
 */
export const photos = {
  /* eigen foto's en projectbeelden (public/): geen Unsplash, geen bronvermelding nodig */
  zayd: {
    src: '/makers/zayd.jpg',
    alt: 'Portret van Zayd: krullend haar, baard, lichte overhemd en gekruiste armen in een ruimte met planten',
    focus: '50% 22%'
  },
  haider: {
    src: '/makers/haider.jpg',
    alt: 'Portret van Haider: donker haar, snor en sik, zwart poloshirt tegen een grijze achtergrond',
    focus: '50% 30%'
  },
  amine: {
    src: '/makers/amine.jpg',
    alt: 'Amine in de boksring, in profiel, met een gouden hoofdband en zwart-oranje boksvest',
    focus: '38% 40%'
  },
};

/* ---------------------------------------------------------------------------
   Merk en navigatie
   --------------------------------------------------------------------------- */
export const brand = {
  name: 'mitsu',
  kanji: '三つ',
  kanjiLight: '光',
  email: 'mitsu.site@outlook.com',
  /* sociale kanalen: naam zoals getoond + link */
  socials: [
    { id: 'instagram', label: 'Instagram', handle: '@mitsu.site', href: 'https://www.instagram.com/mitsu.site/' },
    { id: 'tiktok', label: 'TikTok', handle: '@mitsu.site', href: 'https://www.tiktok.com/@mitsu.site' }
  ]
};

export const cta = {
  header: { label: 'Plan een kennismaking', href: '#contact' },
  primary: { label: 'Bekijk ons werk', href: '#werk' },
  secondary: { label: 'Plan een kennismaking', href: '#contact' }
};

/* ---------------------------------------------------------------------------
   Hero
   --------------------------------------------------------------------------- */
export const hero = {
  /* wat we doen, in één zin: het eerste dat een bezoeker moet kunnen lezen */
  offer: { before: 'Websites voor', em: 'lokale zaken', after: '.' },
  /* Naam van een foto uit `photos` voor een fotoachtergrond; leeg = alleen de blauwe lucht. */
  image: ''
};

/* ---------------------------------------------------------------------------
   01 Manifest
   --------------------------------------------------------------------------- */
export const manifest = {
  label: 'Wie we zijn',
  title: { strong: 'Drie makers.' },
  ghost: 'Websites die bij je zaak passen.',
  /* geen beloftes die we niet altijd waarmaken: zie PRODUCT.md */
  intro: 'Je spreekt altijd met de mensen die je site bouwen. Eerst bekijken we samen wat je nodig hebt, daarna krijg je een vaste prijs. Na de lancering onderhouden we je site.',
};

/* ---------------------------------------------------------------------------
   02 Werkwijze: drie stappen (sectie-id blijft #idee)
   --------------------------------------------------------------------------- */
export const idea = {
  label: 'Werkwijze',
  title: { before: 'Van gesprek tot', em: 'lancering', after: '.' },
  ghost: 'lancering',
  points: [
    {
      n: '01',
      name: 'Kennismaken',
      /* kaart en woordkleur: van donker naar licht */
      surface: 'paper',
      word: 'var(--ref-blue-600)',
      text: 'We luisteren naar wat je zaak nodig heeft en maken een duidelijk voorstel.'
    },
    {
      n: '02',
      name: 'Ontwerpen & bouwen',
      surface: 'deep',
      word: 'var(--ref-blue-300)',
      text: 'Je kijkt mee terwijl je site vorm krijgt, en stuurt bij waar nodig.'
    },
    {
      n: '03',
      name: 'Lanceren',
      surface: 'night',
      word: 'var(--ref-blue-100)',
      text: 'Je site gaat live, en we blijven betrokken bij wat volgt.'
    }
  ]
};

/* ---------------------------------------------------------------------------
   03 Geselecteerd werk — echte projecten
   --------------------------------------------------------------------------- */
export const work = {
  label: 'Geselecteerd werk',
  title: { before: 'Ons', em: 'werk', after: '' },
  intro: 'Wat we als Mitsu bouwden, van website tot webshop.',
  /* knop op home naar de projectenpagina */
  cta: 'Bekijk alle projecten',
  /* labels van de projectpagina */
  facts: { kind: 'Wat', tags: 'Onderdelen', status: 'Status' },
  back: 'Alle projecten',
  /* projectenpagina (/projecten) */
  pageTitle: 'Projecten',
  home: 'Home',
  all: 'Alle projecten',
  /* Elk project heeft een eigen pagina op /projecten/<id>. `href` alleen als de site echt live staat
     (een Vercel-demo kan verdwijnen). `shots`: screenshots in public/projects/<id>/, de eerste is ook de cover.
     `device: 'gsm'` = staand beeld van een telefoon. */
  items: [
    {
      id: 'foodplug',
      title: 'FoodPlug',
      kind: 'Website en bestellen',
      status: 'Live',
      href: 'https://www.foodplug.be/',
      cta: 'Bezoek foodplug.be',
      tags: ['Webdesign', 'Online bestellen', 'Afhalen'],
      text: 'Halal burgerzaak in Antwerpen. Website met menu, online bestellen en afhalen, gebouwd en gelanceerd door Mitsu.',
      shots: [
        { src: 'home', alt: 'FoodPlug: de homepagina met “Eat & plug in”, een bakje cheesefries en de knop naar het menu' },
        { src: 'bestellen', alt: 'FoodPlug: “Zo bestel je” in drie stappen, met daaronder het begin van de menukaart' },
        { src: 'menu', alt: 'FoodPlug: de menukaart met loaded fries, elk met prijs en een plusknop' },
        { src: 'reviews', alt: 'FoodPlug: reviews van klanten met de Google-score' },
        { src: 'gsm', alt: 'FoodPlug op gsm: de homepagina met de knop naar het menu', device: 'gsm' }
      ]
    },
    {
      id: 'crousty-district',
      title: 'Crousty District',
      kind: 'Website en bestellen',
      status: 'Live',
      href: 'https://www.croustydistrict.be/',
      cta: 'Bezoek croustydistrict.be',
      tags: ['Webdesign', 'Online bestellen', 'Afhalen'],
      text: 'Crousty-zaak in ’t Kiel, Antwerpen. Website met menu, openingsuren en online bestellen om af te halen.',
      shots: [
        { src: 'home', alt: 'Crousty District: het logo op een paarse stadskaart met de knop naar het menu' },
        { src: 'menu', alt: 'Crousty District: “Kies je crousty”, drie gerechten met prijs en de extra’s' },
        { src: 'bestellen', alt: 'Crousty District: afhalen of laten leveren via Uber Eats en Takeaway' },
        { src: 'locatie', alt: 'Crousty District: het adres en de openingsuren' },
        { src: 'gsm', alt: 'Crousty District op gsm: het logo en de knop naar het menu', device: 'gsm' }
      ]
    },
    {
      id: 'ak-zonen',
      title: 'AK & Zonen',
      kind: 'Website',
      tags: ['Webdesign', 'Offerteaanvraag', 'Google-reviews'],
      text: 'Familiebedrijf voor verwarming in Boom. Website met hun diensten, Google-reviews en een offerteaanvraag.',
      shots: [
        { src: 'home', alt: 'AK & Zonen: “Verwarming in Boom waar je op kunt vertrouwen” met een foto van een vakman aan het werk' },
        { src: 'diensten', alt: 'AK & Zonen: de drie diensten, installatie, onderhoud en reparatie' },
        { src: 'reviews', alt: 'AK & Zonen: een Google-review in een donkere kaart, 5,0 op 33 reviews' },
        { src: 'onderhoud', alt: 'AK & Zonen: de aparte pagina over het onderhoud van een cv-ketel' },
        { src: 'gsm', alt: 'AK & Zonen op gsm: de homepagina met de knoppen om te bellen of een offerte te vragen', device: 'gsm' }
      ]
    },
    {
      id: 'nachtwinkel',
      title: 'Nachtwinkel Qalandar',
      kind: 'Webshop',
      tags: ['Webshop', 'Online betalen', 'Dashboard'],
      text: 'Nachtwinkel in Boom die ’s nachts aan huis levert. Webshop met online betalen en een dashboard voor de eigenaar.',
      shots: [
        { src: 'home', alt: 'Qalandar: “Nachtwinkel Boom. Tot aan je deur.” boven een nachtelijke skyline met de maan' },
        { src: 'populair', alt: 'Qalandar: de categorieën met productfoto’s en de rij “Populair vannacht”' },
        { src: 'producten', alt: 'Qalandar: alle producten met een zijbalk per categorie, zoeken en sorteren' },
        { src: 'levering', alt: 'Qalandar: levering elke nacht van 22:00 tot 03:00, met de prijzen per zone' },
        { src: 'gsm', alt: 'Qalandar op gsm: de homepagina met de knoppen om te bestellen of te bellen', device: 'gsm' }
      ]
    }
  ]
};

/* ---------------------------------------------------------------------------
   04 Diensten
   --------------------------------------------------------------------------- */
export const services = {
  label: 'Diensten',
  title: { before: 'Wat we', em: 'doen', after: '' },
  intro: '',
  cta: { label: 'Bespreek je project', href: '#contact' },
  items: [
    {
      n: '01',
      title: 'Website',
      text: 'Een snelle, toegankelijke site die klopt op elk scherm. Jij levert tekst en foto’s, wij doen de rest: van ontwerp tot lancering.',
      tags: ['Ontwerp', 'Bouw', 'Mobiel', 'Toegankelijk']
    },
    {
      n: '02',
      title: 'Bestellen & webshop',
      text: 'Klanten bestellen rechtstreeks bij jou, zonder dat een platform meeverdient.',
      tags: ['Bestellen', 'Betalen', 'Menu', 'Webshop']
    },
    {
      n: '03',
      title: 'Onderhoud & hosting',
      text: 'We houden je site online, veilig en up-to-date, en passen kleine dingen aan als dat nodig is.',
      tags: ['Hosting', 'Updates', 'Domein', 'Support']
    }
  ]
};

/* ---------------------------------------------------------------------------
   05 Makers: wij zijn met z'n drieën — daarom ook de naam (三つ = drie)
   `photo`: sleutel uit `photos` (echte foto). De hero toont ter sfeer drie wazige silhouetten (`figure`).
   --------------------------------------------------------------------------- */
export const makers = {
  label: 'Makers',
  title: { before: 'Drie makers,', em: 'één', after: 'licht' },
  intro: 'Mitsu is drie in het Japans, en zo zijn we ook begonnen: met z’n drieën.',
  link: { label: 'Kom met ons werken', href: '#contact' },
  items: [
    { name: 'Amine', figure: 'a', photo: 'amine' },
    { name: 'Zayd', figure: 'b', photo: 'zayd' },
    { name: 'Haider', figure: 'c', photo: 'haider' }
  ]
};

/* ---------------------------------------------------------------------------
   06 Verhalen: testimonials + kerncijfers (voorbeeldcontent)
   --------------------------------------------------------------------------- */
export const stories = {
  label: 'Verhalen',
  title: { before: 'Wat klanten', em: 'zeggen', after: '' },
  demoNote: 'Voorbeeldcitaten en -cijfers, bedoeld om de opmaak te tonen.',
  quotes: [
    {
      demo: true,
      text: 'Ze luisterden langer dan we gewend waren en stelden daarna precies één vraag. Die vraag veranderde ons hele plan.',
      who: 'Voorbeeldklant',
      role: 'Oprichter, creatieve studio'
    },
    {
      demo: true,
      text: 'De nieuwe site voelt rustig en snel. Onze bezoekers vinden wat ze zoeken zonder dat we iets hoeven uit te leggen.',
      who: 'Voorbeeldklant',
      role: 'Marketingverantwoordelijke, platform'
    },
    {
      demo: true,
      text: 'Eindelijk een bureau dat durft weg te laten. Het resultaat is kleiner dan we dachten en veel sterker.',
      who: 'Voorbeeldklant',
      role: 'Directeur, productbedrijf'
    }
  ],
  stats: [
    { value: 48, suffix: '%', decimals: 0, label: 'meer aanvragen na de lancering' },
    { value: 12, suffix: ' weken', decimals: 0, label: 'van eerste gesprek tot live' },
    { value: 9.4, suffix: '/10', decimals: 1, label: 'gemiddelde klantwaardering' }
  ]
};

/* ---------------------------------------------------------------------------
   07 Citaat
   --------------------------------------------------------------------------- */
export const quote = {
  label: 'Uitgangspunt',
  text: { before: 'Een merk hoeft niet harder te roepen. Het moet', em: 'helderder', after: 'schijnen.' },
  by: 'Het uitgangspunt van Mitsu'
};

/* ---------------------------------------------------------------------------
   Ronde carrousel: de merken en producten waaraan we bouwden
   Logo's staan in public/logos/ (PNG met transparante achtergrond).
   --------------------------------------------------------------------------- */
export const clients = {
  label: 'Projecten',
  title: 'Merken waar we aan bouwden',
  /* `shape`: 'mark' = (bijna) vierkant logo, 'wide' = breed woordmerk, 'wordmark' = lang en laag woordmerk (krijgt meer breedte). `invert`: wit logo dat zwart getoond wordt.
     `logoDark`: aparte versie voor het donkere thema (donkere tekst valt weg op de nacht). */
  items: [
    { name: 'FoodPlug', logo: '/logos/foodplug.png', shape: 'wide' },
    { name: 'Crousty District', logo: '/logos/crousty-district.webp', shape: 'mark' },
    { name: 'Nachtwinkel Qalandar', logo: '/logos/qalandar.svg', logoDark: '/logos/qalandar-donker.svg', shape: 'wordmark' },
    { name: 'AK & Zonen', logo: '/logos/ak-zonen.svg', logoDark: '/logos/ak-zonen-donker.svg', shape: 'mark' }
  ]
};

/* ---------------------------------------------------------------------------
   08 Contact
   --------------------------------------------------------------------------- */
export const contact = {
  label: 'Kennismaking',
  title: { before: 'Laten we', em: 'praten', after: '.' },
  text: 'Vertel kort waar je mee bezig bent. We lezen elk bericht zelf en sturen je snel een eerlijk antwoord.',
  topics: ['Website', 'Bestellen', 'Onderhoud', 'Iets anders'],
  fields: {
    name: 'Naam',
    email: 'E-mailadres',
    topic: 'Waarover gaat het?',
    message: 'Je bericht'
  },
  submit: 'Stuur je aanvraag',
  requiredNote: 'Velden met * zijn verplicht',
  privacy: 'We gebruiken je gegevens alleen om te antwoorden.',
  sent: 'Bedankt, je aanvraag is goed aangekomen. We nemen ze grondig door en antwoorden je per mail.',
  /* de mail staat erbij, zodat niemand vastzit als het versturen mislukt */
  failed: 'Versturen lukte niet. Probeer het zo opnieuw, of mail ons op',
  errors: {
    name: 'Vul je naam in.',
    email: 'Vul een geldig e-mailadres in.',
    message: 'Vertel kort waar het over gaat.'
  }
};

/* contactformulier in stappen.
   Begint met de keuze; elke keuze heeft eigen vragen. {naam} wordt de ingevulde naam. */
export const contactSteps = {
  summaryTitle: 'Je antwoorden',
  step: 'Stap',
  empty: '—',
  next: 'Volgende',
  back: 'Terug',
  edit: 'Aanpassen',
  kinds: { site: 'Informatieve website', order: 'Website met bestellen', other: 'Iets anders' },
  /* korte uitleg onder elke keuzekaart */
  choiceText: {
    'Informatieve website': 'Wie je bent, wat je aanbiedt, openingsuren en contact.',
    'Website met bestellen': 'Klanten bestellen online bij je zaak.',
    'Iets anders': 'Een vraag of iets kleiners? Vertel het ons.',
    'Enkel afhalen': 'Klanten bestellen en halen op in je zaak.',
    'Enkel levering': 'Je brengt de bestelling zelf of laat ze bezorgen.',
    Allebei: 'De klant kiest zelf: afhalen of laten leveren.',
    'Nog niet': 'We beginnen van nul.',
    'Ja, maar ze moet beter': 'We kijken eerst naar wat er nu staat.'
  },
  progress: 'Voortgang',
  questions: {
    kind: { title: 'Waarmee kunnen we je helpen?', summary: 'Wat' },
    delivery: { title: 'Hoe krijgen je klanten hun bestelling?', options: ['Enkel afhalen', 'Enkel levering', 'Allebei'], summary: 'Bestellen' },
    business: { title: 'Hoe heet je zaak?', label: 'Naam van je zaak', placeholder: 'Bv. Bakkerij Sara', summary: 'Zaak' },
    hasSite: { title: 'Heb je al een website?', options: ['Nog niet', 'Ja, maar ze moet beter'], summary: 'Huidige site' },
    extra: { title: 'Nog iets dat we moeten weten?', hint: 'Mag leeg blijven.', label: 'Extra uitleg', placeholder: 'Bv. tegen wanneer je het nodig hebt', summary: 'Extra' },
    other: { title: 'Vertel kort waar het over gaat.', label: 'Je vraag', placeholder: 'Waar kunnen we je mee helpen?', summary: 'Vraag' },
    name: { title: 'Hoe mogen we je noemen?', label: 'Je naam', placeholder: 'Typ je naam', summary: 'Naam' },
    email: { title: 'Waar kunnen we je bereiken, {naam}?', label: 'Je e-mailadres', placeholder: 'naam@voorbeeld.be', summary: 'E-mail' },
    check: { title: 'Dat is alles, {naam}. Kijk je antwoorden na en stuur ze door.', summary: 'Versturen' }
  },
  errors: {
    business: 'Vul de naam van je zaak in.',
    other: 'Vertel kort waar het over gaat.'
  },
  sentTitle: 'Bedankt, {naam}. We hebben je bericht.',
  sentText: 'We lezen het zelf en antwoorden je per mail.',
  again: 'Nog een bericht sturen'
};

/* ---------------------------------------------------------------------------
   Footer
   --------------------------------------------------------------------------- */
export const footer = {
  blurb: '',
  links: {
    title: 'Snel naar',
    items: [
      { label: 'Werkwijze', href: '#idee' },
      { label: 'Diensten', href: '#diensten' },
      { label: 'Projecten', href: '/projecten' },
      { label: 'Plan een kennismaking', href: '#contact' }
    ]
  },
  contactTitle: 'Contact',
  socialsTitle: 'Volg ons',
  toTop: 'Naar boven',
  creditsTitle: 'Fotoverantwoording',
  creditsText: 'Foto’s via Unsplash, onder de Unsplash License. Met dank aan:',
  themeLabel: 'Thema',
  copyright: 'Mitsu. Alle rechten voorbehouden.'
};