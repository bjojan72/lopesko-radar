// Ordlister for å kjenne igjen løpesko, bredde, kjønn og merker.
// Alt med små bokstaver. Utvid fritt, testene viser om noe brekker.

export const LOPESKO_ORD = [
  'løpesko', 'loepesko', 'løbesko', 'loebesko', 'running shoe', 'running shoes', 'trail running', 'terrengløp',
  'løpe sko', 'road running',
  // Kategorier der ordet «løpesko» ikke står (Outdoorexperten: «Løping - Sko»)
  'løping - sko', 'løping > sko', 'running - shoes', 'running > shoes',
  // Kjente løpemodeller, for butikker som ikke skriver "løpesko" i tittelen
  'pegasus', 'vomero', 'invincible', 'clifton', 'bondi', 'mach', 'speedgoat', 'cielo',
  'gel-nimbus', 'gel-kayano', 'novablast', 'superblast', 'sonicblast', 'cumulus',
  'endorphin', 'triumph', 'kinvara', 'ghost', 'glycerin', 'adizero', 'ultraboost',
  'wave rider', 'wave inspire', 'fresh foam', 'fuelcell', 'cloudmonster', 'cloudsurfer',
  'tecton', 'peregrine', 'hyperion',
  'timp', 'lone peak', 'olympus', 'experience flow', 'torin', 'vanish',
  'supernova', 'adistar', 'evo sl', 'agravic', 'duramo', 'runfalcon', 'solarglide', 'solarboost',
];

// Ord som betyr at det ikke er en sko, selv om et modellnavn finnes i tittelen.
export const IKKE_LOPESKO_ORD = [
  'sokk', 'sokker', 'socks', 'jakke', 'jacket', 'tights', 'shorts', 't-skjorte', 'tee',
  'lue', 'caps', 'sekk', 'vest', 'insoles', 'såle',
];

// Bredde gjettes fra produktnavnet. Mellomrom rundt ordet hindrer falske treff.
export const BRED_ORD = [' wide ', ' bred ', ' 2e ', ' 4e ', ' extra wide ', '(wide)', '(2e)', '(4e)'];
export const SMAL_ORD = [' narrow ', ' smal ', '(narrow)'];

export const KJONN_ORD = {
  dame: ['dame', 'women', 'womens', "women's", ' w ', 'kvinne', 'female'],
  herre: ['herre', ' men', 'mens', "men's", ' m ', 'mann', 'male'],
  unisex: ['unisex'],
  barn: ['barn', 'junior', 'kids', ' jr'],
};

export const MERKE_ALIAS = {
  asics: 'ASICS',
  hoka: 'HOKA',
  'hoka one one': 'HOKA',
  nike: 'Nike',
  adidas: 'adidas',
  'adidas performance': 'adidas',
  saucony: 'Saucony',
  brooks: 'Brooks',
  mizuno: 'Mizuno',
  'new balance': 'New Balance',
  on: 'On',
  'on running': 'On',
  salomon: 'Salomon',
};
