// Butikkene vi henter fra. Én linje per feed.
//
// format: "google-xml" (Google Shopping, vanlig hos Adtraction og mange butikker)
//         "csv"        (Awin og andre CSV feeds, kolonnenavn mappes i src/feeds/csv.js)
// kilde:  en URL (https://...) eller en lokal fil (relativ til prosjektmappen)
//
// Feed URL fra Awin og Adtraction inneholder din personlige nøkkel.
// Legg dem derfor i miljøvariabler, aldri rett i denne filen:
//   kilde: process.env.FEED_OUTNORTH

export const butikker = [
  {
    id: 'eksempel-a',
    navn: 'Eksempelbutikk A',
    format: 'google-xml',
    kilde: 'test/fixtures/eksempel-a.xml',
  },
  {
    id: 'eksempel-b',
    navn: 'Eksempelbutikk B',
    format: 'csv',
    kilde: 'test/fixtures/eksempel-b.csv',
  },
];
