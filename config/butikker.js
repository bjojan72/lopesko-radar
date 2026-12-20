// Ekte butikker. Én linje per feed.
//
// format: "csv" (Adtraction og Awin) eller "google-xml" (Google Shopping)
// kilde:  feedlenken. Den inneholder en personlig nøkkel og ligger derfor
//         ALDRI her, men som en hemmelighet (secret) på GitHub, med navnet i env.
//
// En butikk uten feedlenke hoppes over. Slik kan listen stå klar før godkjenningen.

const alle = [
  { id: 'lopeshop', navn: 'Løpeshop', format: 'csv', env: 'FEED_LOPESHOP' },
  { id: 'sportshopen', navn: 'Sportshopen', format: 'csv', env: 'FEED_SPORTSHOPEN' },
  { id: 'piggsko', navn: 'Piggsko.no', format: 'csv', env: 'FEED_PIGGSKO' },
  { id: 'icebug', navn: 'Icebug', format: 'csv', env: 'FEED_ICEBUG' },
  { id: 'outnorth', navn: 'Outnorth', format: 'csv', env: 'FEED_OUTNORTH' },
  { id: 'adidas', navn: 'adidas', format: 'csv', env: 'FEED_ADIDAS' },
  { id: 'outdoorexperten', navn: 'Outdoorexperten', format: 'csv', env: 'FEED_OUTDOOREXPERTEN' },
  { id: 'skistart', navn: 'Skistart', format: 'csv', env: 'FEED_SKISTART' },
];

export const butikker = alle
  .map((b) => ({ ...b, kilde: process.env[b.env] }))
  .filter((b) => b.kilde);
