// Størrelsesveileder: fra en sko brukeren allerede har til riktig størrelse og passform.
// Brukes både av søkesiden i nettleseren og av testene i Node, så filen har ingen avhengigheter.
//
// Utgangspunktet er skoen som brukeren vet størrelsen på, og hvordan den passer.
// Det er mer treffsikkert enn fotlengde i centimeter, fordi tabellene for fotlengde
// spriker med opptil en centimeter mellom kildene.

// Hvordan skoen brukeren har passer, og hva det betyr for neste kjøp.
export const PASSFORM = [
  ['passe', 'Passer akkurat'],
  ['liten', 'Litt for små'],
  ['stor', 'Litt for store'],
  ['vrist', 'Trange over vristen'],
];
const JUSTERING = { passe: 0, liten: 0.5, stor: -0.5, vrist: 0 };

// Merker som er store eller små i størrelsen, i halve størrelser sammenlignet med normalen.
// Positivt tall: merket er lite, så du trenger en større størrelse der.
// Fylles bare med tall vi kan stå inne for: merkenes egne tabeller og løpernes tilbakemeldinger.
export const MERKEJUSTERING = {};

const halv = (n) => Math.round(n * 2) / 2;

/**
 * Anbefalt EU-størrelse og passform for et nytt kjøp.
 * @param {{merke?: string, str: number, passform: string}} minSko skoen brukeren har
 * @param {string} [malMerke] merket brukeren vurderer å kjøpe
 */
export function anbefaling(minSko, malMerke) {
  if (!minSko || !Number.isFinite(minSko.str)) return null;
  const fra = MERKEJUSTERING[minSko.merke?.toLowerCase()] ?? 0;
  const til = malMerke ? (MERKEJUSTERING[malMerke.toLowerCase()] ?? 0) : fra;
  return {
    str: halv(minSko.str + (JUSTERING[minSko.passform] ?? 0) - fra + til),
    bredde: minSko.passform === 'vrist' ? 'bred' : '',
  };
}

export const visStr = (n) => String(n).replace('.', ',');
