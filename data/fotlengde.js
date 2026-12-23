// Fotlengde i millimeter som hver EU-størrelse er laget for, fra merkenes egne tabeller.
// Bare offisielle tall. Tredjepartstabeller spriker med opptil 1 cm og brukes ikke.
// Brukes av størrelsesomregneren i src/passform.js.

import { STORRELSESTABELLER } from './storrelsestabeller.js';

// Anslått fotlengde for merker som ikke oppgir den selv. Amerikanske størrelser bygger på Brannock-standarden:
// herre US = 3 × fotlengde i tommer − 22. Formelen treffer de offisielle fotlengdene til Nike, adidas og Hoka
// innenfor 1,5 mm (US 9: 26,25 cm mot 26,2, 26,3 og 26,4). `dameTillegg` er hvor mye dame-US ligger over herre-US
// hos merket (1,5 hos New Balance). Resultatet er et anslag og merkes slik i omregneren.
function fraUs(tilEu, dameTillegg) {
  return Object.fromEntries(Object.entries(tilEu)
    .map(([us, eu]) => [eu, Math.round(((Number(us) - dameTillegg + 22) / 3) * 254) / 10]));
}

export const FOTLENGDE = {
  'new balance': {
    // New Balance oppgir bare «Length (cm)», som er den japanske størrelsen (US 9 = 27 cm) med tåplass bakt inn,
    // ikke foten skoen er laget for. Fotlengden er derfor et ANSLAG fra merkets egen US-størrelse (se fraUs).
    // Kilde for US og EU: newbalance.com «Size & Width Guide», sjekket 21.12.2026.
    kilde: 'New Balance sin US-størrelse og Brannock-standarden',
    anslag: true,
    mm: fraUs(STORRELSESTABELLER['new balance'].tilEu, 0),
    dame: fraUs(STORRELSESTABELLER['new balance'].tilEuDame, 1.5),
    // Fotbredde i mm for Standard D, Wide 2E og X-Wide 4E, herre. Samme kilde, «Find your width».
    bredde: {
      38.5: [97, 101, 104], 39.5: [98, 102, 105], 40: [99, 103, 106], 40.5: [100, 104, 107], 41.5: [101, 105, 108],
      42: [102, 106, 109], 42.5: [104, 107, 110], 43: [105, 108, 111], 44: [106, 109, 113], 44.5: [107, 110, 114],
      45: [108, 111, 115], 45.5: [109, 113, 116], 46.5: [110, 114, 117], 47: [111, 115, 118], 47.5: [112, 116, 119],
      48.5: [113, 117, 120], 49: [114, 118, 121], 50: [116, 120, 123], 51: [118, 122, 125],
    },
  },
  altra: {
    // Altra oppgir CM, som er den japanske størrelsen (US 9 = 27 cm), ikke foten skoen er laget for.
    // Fotlengden er derfor et ANSLAG fra merkets egen US-størrelse (se fraUs). Dame-US ligger 1,5 over herre-US.
    kilde: 'Altra sin US-størrelse og Brannock-standarden',
    anslag: true,
    mm: fraUs(STORRELSESTABELLER.altra.tilEu, 0),
    dame: fraUs(STORRELSESTABELLER.altra.tilEuDame, 1.5),
  },
  brooks: {
    // Brooks oppgir ikke fotlengde i sin sammenligningstabell. ANSLAG fra merkets egen US-størrelse (se fraUs).
    // Dame-US ligger 1,5 over herre-US hos Brooks (herre 7 og dame 8,5 er begge EU 40).
    kilde: 'Brooks sin US-størrelse og Brannock-standarden',
    anslag: true,
    mm: fraUs(STORRELSESTABELLER.brooks.tilEu, 0),
    dame: fraUs(STORRELSESTABELLER.brooks.tilEuDame, 1.5),
  },
  asics: {
    // Asics oppgir bare kolonnen CM, som er den japanske størrelsen (US 9 = 27 cm). Asics Australia ber kunden
    // legge 1–1,5 cm til fotmålet før tabellen leses, så CM er ikke fotlengden. Fotlengden er derfor et ANSLAG
    // fra merkets egen US-størrelse (se fraUs). Asics sin egen regel gir en fot som er 2–7 mm kortere enn anslaget.
    // Kilde for US og EU: asics.com «ASICS Size Guide», Men's Shoes Size Chart, sjekket 21.12.2026.
    kilde: 'Asics sin US-størrelse og Brannock-standarden',
    anslag: true,
    bareHerre: true,
    mm: fraUs(STORRELSESTABELLER.asics.tilEu, 0),
  },
  mizuno: {
    // Mizuno oppgir «Japan (CM)», som er den japanske størrelsen (US 9 = 27 cm), ikke foten skoen er laget for.
    // Fotlengden er derfor et ANSLAG fra merkets egen US-størrelse (se fraUs). Dame-US ligger 1,5 over herre-US.
    kilde: 'Mizuno sin US-størrelse og Brannock-standarden',
    anslag: true,
    mm: fraUs(STORRELSESTABELLER.mizuno.tilEu, 0),
    dame: fraUs(STORRELSESTABELLER.mizuno.tilEuDame, 1.5),
  },
  puma: {
    // Puma oppgir ikke fotlengde i størrelsesguiden. ANSLAG fra merkets egen US-størrelse (se fraUs). Bare herre.
    kilde: 'Puma sin US-størrelse og Brannock-standarden',
    anslag: true,
    bareHerre: true,
    mm: fraUs(STORRELSESTABELLER.puma.tilEu, 0),
  },
  salomon: {
    // Kilde: Salomons egen «Footwear Sizing Guide» (sg.salomon.com), kolonnen «Foot length (cm)». Sjekket 23.12.2026.
    // Samme EU-størrelse og fotlengde for herre og dame. JP-kolonnen ligger 5 mm over og brukes ikke.
    kilde: 'Salomons offisielle størrelsestabell',
    mm: {
      36: 215, [36 + 2 / 3]: 220, [37 + 1 / 3]: 225, 38: 230, [38 + 2 / 3]: 235, [39 + 1 / 3]: 240, 40: 245,
      [40 + 2 / 3]: 250, [41 + 1 / 3]: 255, 42: 260, [42 + 2 / 3]: 265, [43 + 1 / 3]: 270, 44: 275, [44 + 2 / 3]: 280,
      [45 + 1 / 3]: 285, 46: 290, [46 + 2 / 3]: 295, [47 + 1 / 3]: 300, 48: 305, [48 + 2 / 3]: 310, [49 + 1 / 3]: 315,
      50: 320, [50 + 2 / 3]: 325,
    },
  },
  adidas: {
    // Kilde: adidas.com «Size Guide», Men's and women's adidas footwear sizing, «Heel-toe» i cm. Sjekket 21.12.2026.
    // Samme tabell for herre og dame. JP-raden er skostørrelse, ikke fotlengde, og brukes ikke.
    kilde: 'adidas sin offisielle størrelsestabell',
    mm: {
      36: 221, [36 + 2 / 3]: 225, [37 + 1 / 3]: 229, 38: 233, [38 + 2 / 3]: 238, [39 + 1 / 3]: 242, 40: 246,
      [40 + 2 / 3]: 250, [41 + 1 / 3]: 255, 42: 259, [42 + 2 / 3]: 263, [43 + 1 / 3]: 267, 44: 271, [44 + 2 / 3]: 276,
      [45 + 1 / 3]: 280, 46: 284, [46 + 2 / 3]: 288, [47 + 1 / 3]: 293, 48: 297, [48 + 2 / 3]: 301, [49 + 1 / 3]: 305,
      50: 310, [50 + 2 / 3]: 314,
    },
  },
  nike: {
    // Kilde: nike.com/size-fit/mens-footwear, «Foot Length (in)», omregnet til mm. Sjekket 21.12.2026.
    // Nike skriver selv at CM-tallet på esken ikke er fotlengden.
    kilde: 'Nikes offisielle størrelsestabell',
    mm: {
      36: 220.7, 36.5: 223.8, 37.5: 228.6, 38: 233.4, 38.5: 236.5, 39: 241.3, 40: 246.1, 40.5: 249.2,
      41: 254.0, 42: 258.8, 42.5: 261.9, 43: 266.7, 44: 271.5, 44.5: 274.6, 45: 279.4, 45.5: 284.2,
      46: 287.3, 47: 292.1, 47.5: 296.9, 48: 300.0, 48.5: 304.8, 49: 309.6, 49.5: 312.7, 50: 317.5,
    },
  },
  hoka: {
    // Kilde: hoka.com «Men's Shoes Size Guide», Foot Length (mm). Sjekket 21.12.2026.
    // Bekreftet av Hokas tabell i tommer (US 9 = 10 25/64 in = 264 mm, US 10 = 10 45/64 in = 272 mm).
    kilde: 'Hokas offisielle størrelsestabell',
    mm: {
      [39 + 1 / 3]: 243, 40: 247, [40 + 2 / 3]: 251, [41 + 1 / 3]: 256, 42: 260, [42 + 2 / 3]: 264,
      [43 + 1 / 3]: 268, 44: 272, [44 + 2 / 3]: 277, [45 + 1 / 3]: 281, 46: 285, [46 + 2 / 3]: 289,
      [47 + 1 / 3]: 294, 48: 298, [48 + 2 / 3]: 302, [49 + 1 / 3]: 306, 50: 311,
    },
    // Fotbredde i mm for normal, bred (Wide) og ekstra bred (X-Wide). Kilde: hoka.com «Men's Shoes Size Guide».
    // Bred og ekstra bred bekreftet av Hokas tabell i tommer (US 9: 4 1/4 in = 108 mm, 4 29/64 in = 113 mm).
    bredde: {
      [39 + 1 / 3]: [95, 103, 107], 40: [96, 104, 108], [40 + 2 / 3]: [97, 105, 109], [41 + 1 / 3]: [98, 106, 110],
      42: [99, 107, 111], [42 + 2 / 3]: [100, 108, 112], [43 + 1 / 3]: [101, 109, 113], 44: [102, 110, 114],
      [44 + 2 / 3]: [103, 111, 115], [45 + 1 / 3]: [104, 112, 116], 46: [105, 113, 117], [46 + 2 / 3]: [106, 114, 118],
      [47 + 1 / 3]: [107, 115, 119], 48: [108, 116, 120], [48 + 2 / 3]: [109, 117, 121], [49 + 1 / 3]: [111, 119, 123],
      50: [112, 120, 124],
    },
    // Kilde: hoka.com «Women's Shoes Size Guide». Dame har normal og bred.
    breddeDame: {
      36: [87, 93], [36 + 2 / 3]: [88, 93], [37 + 1 / 3]: [89, 95], 38: [90, 96], [38 + 2 / 3]: [91, 97],
      [39 + 1 / 3]: [92, 98], 40: [93, 99], [40 + 2 / 3]: [94, 100], [41 + 1 / 3]: [95, 101], 42: [96, 102],
      [42 + 2 / 3]: [97, 103], [43 + 1 / 3]: [98, 104], 44: [99, 105], [44 + 2 / 3]: [100, 106], [45 + 1 / 3]: [101, 107],
    },
    // Kilde: hoka.com «Women's Shoes Size Guide», Foot Length (mm). Sjekket 21.12.2026.
    dame: {
      [35 + 1 / 3]: 215, 36: 220, [36 + 2 / 3]: 224, [37 + 1 / 3]: 229, 38: 233, [38 + 2 / 3]: 237,
      [39 + 1 / 3]: 241, 40: 245, [40 + 2 / 3]: 250, [41 + 1 / 3]: 254, 42: 258, [42 + 2 / 3]: 262,
      [43 + 1 / 3]: 267, 44: 271, [44 + 2 / 3]: 275, [45 + 1 / 3]: 279,
    },
  },
};

// Modeller som er kortere eller lengre enn merkets vanlige størrelse, i halve størrelser.
// Positivt tall: modellen er kort, gå opp. Gjelder modellnavn som inneholder teksten.
// Kilder, sjekket 21.12.2026: Framsport (norsk Hoka-forhandler) sin størrelsesguide for de korte
// modellene. Hoka selv for dame Clifton 10, Arahi 8 og Challenger 8: en halv størrelse ned.
export const MODELLJUSTERING = {
  hoka: [
    { modell: 'mach 6', halve: 1 }, { modell: 'mach 7', halve: 1 },
    { modell: 'mach x', halve: 1 }, { modell: 'cielo x1', halve: 1 },
    { modell: 'rocket x 3', halve: 1 }, { modell: 'tecton x', halve: 1 },
    { modell: 'bondi sr', halve: 1 }, { modell: 'skyward x 2', halve: 1 },
    { modell: 'speedgoat 7', halve: 1 }, { modell: 'mafate hike', halve: 1 },
    { modell: 'arahi 8', halve: -1, kjonn: 'dame' }, { modell: 'arahi sr', halve: -1, kjonn: 'dame' },
    { modell: 'challenger 8', halve: -1, kjonn: 'dame' }, { modell: 'clifton 10', halve: -1, kjonn: 'dame' },
  ],
};
