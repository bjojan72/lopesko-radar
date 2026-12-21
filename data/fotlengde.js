// Fotlengde i millimeter som hver EU-størrelse er laget for, fra merkenes egne tabeller.
// Bare offisielle tall. Tredjepartstabeller spriker med opptil 1 cm og brukes ikke.
// Brukes av størrelsesomregneren i src/passform.js.

export const FOTLENGDE = {
  'new balance': {
    // Kilde: newbalance.com «Size & Width Guide», «Length (cm)», sjekket 21.12.2026.
    // Lengden følger den japanske størrelsesskalaen (US 9 = 27 cm), slik Asics gjør, og ligger 6–8 mm over
    // fotlengden hos Hoka, Nike og adidas. Lagres, men holdes utenfor omregneren som Asics.
    kilde: 'New Balance sin offisielle størrelsestabell',
    ikkeIOmregner: true,
    mm: {
      36: 220, 37: 225, 37.5: 230, 38: 235, 38.5: 240, 39.5: 245, 40: 250, 40.5: 255, 41.5: 260, 42: 265,
      42.5: 270, 43: 275, 44: 280, 44.5: 285, 45: 290, 45.5: 295, 46.5: 300, 47: 305, 47.5: 310, 48.5: 315, 49: 320,
    },
    // Fotbredde i mm for Standard D, Wide 2E og X-Wide 4E, herre. Samme kilde, «Find your width».
    bredde: {
      38.5: [97, 101, 104], 39.5: [98, 102, 105], 40: [99, 103, 106], 40.5: [100, 104, 107], 41.5: [101, 105, 108],
      42: [102, 106, 109], 42.5: [104, 107, 110], 43: [105, 108, 111], 44: [106, 109, 113], 44.5: [107, 110, 114],
      45: [108, 111, 115], 45.5: [109, 113, 116], 46.5: [110, 114, 117], 47: [111, 115, 118], 47.5: [112, 116, 119],
      48.5: [113, 117, 120], 49: [114, 118, 121], 50: [116, 120, 123], 51: [118, 122, 125],
    },
  },
  asics: {
    // Kilde: asics.com «ASICS Size Guide», Men's Shoes Size Chart, kolonnen CM. Sjekket 21.12.2026.
    // Asics ber kunden måle foten fra hæl til tå og sammenligne målet med denne tabellen,
    // Men andre kilder sier at man skal legge 1–1,5 cm til fotmålet før man leser tabellen,
    // og da er CM skolengde, ikke fotlengde. Gir over en størrelse for mye mot Hoka og adidas.
    // Holdes derfor utenfor omregneren (ikkeIOmregner) til «Passet skoen?»-data viser hvordan den slår ut.
    kilde: 'Asics sin offisielle størrelsestabell',
    bareHerre: true,
    ikkeIOmregner: true,
    mm: {
      36: 225, 37: 230, 37.5: 235, 38: 240, 39: 245, 39.5: 250, 40: 252.5, 40.5: 255, 41.5: 260, 42: 265,
      42.5: 270, 43.5: 275, 44: 280, 44.5: 282.5, 45: 285, 46: 290, 46.5: 295, 47: 300, 48: 305,
      48.5: 307.5, 49: 310, 49.5: 315, 50.5: 320,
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

// Asics er ikke med ennå. Tabellen deres har en CM-kolonne (US 9 = 27 cm), men det ser ut til å være
// den japanske skostørrelsen og ikke fotlengden: Nike har samme tall (US 9 = 27) og skriver at det
// ikke er fotlengden. Hokas fotlengde for US 9 er 26,4 cm. Avklares før Asics legges inn.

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
