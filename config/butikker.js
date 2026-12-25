// Ekte butikker. Én linje per feed.
//
// format: "csv" (Adtraction og Awin) eller "google-xml" (Google Shopping)
// kilde:  feedlenken. Den inneholder en personlig nøkkel og ligger derfor
//         ALDRI her, men som en hemmelighet (secret) på GitHub, med navnet i env.
//
// epostLenker: false betyr at butikkens vilkår forbyr lenker i e-post. Prisvarselet
//         lenker da til Skoop sin egen side i stedet for rett til butikken.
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
  // Tradedoubler. Formatet er ikke sett ennå, derfor «auto». Vilkårene forbyr e-postmarkedsføring.
  { id: 'boozt', navn: 'Boozt', format: 'auto', env: 'FEED_BOOZT', epostLenker: false },
  { id: 'booztlet', navn: 'Booztlet', format: 'auto', env: 'FEED_BOOZTLET', epostLenker: false },
  { id: 'viking', navn: 'Viking Footwear', format: 'auto', env: 'FEED_VIKING' },
];

export const butikker = alle
  .map((b) => ({ ...b, kilde: process.env[b.env] }))
  .filter((b) => b.kilde);
