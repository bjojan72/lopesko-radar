// Størrelsesveileder: fra en sko brukeren allerede har til riktig størrelse og passform.
// Brukes både av søkesiden i nettleseren og av testene i Node, så filen har ingen avhengigheter.
//
// Utgangspunktet er skoen som brukeren vet størrelsen på, og hvordan den passer.
// Det er mer treffsikkert enn fotlengde i centimeter, fordi tabellene for fotlengde
// spriker med opptil en centimeter mellom kildene.

import { FOTLENGDE, MODELLJUSTERING } from '../data/fotlengde.js';

// Hvordan skoen brukeren har passer, og hva det betyr for neste kjøp.
export const PASSFORM = [
  ['passe', 'Passer akkurat'],
  ['liten', 'Litt for små'],
  ['stor', 'Litt for store'],
  ['vrist', 'Trange over vristen'],
];
const JUSTERING = { passe: 0, liten: 0.5, stor: -0.5, vrist: 0 };

// Steg 1: lengden. «Trange over vristen» er flyttet til plagene, men gamle lagrede valg virker fortsatt.
export const LENGDE = PASSFORM.slice(0, 3);

// Steg 2, valgfritt: det som plager selv om lengden stemmer. Flere kan velges.
// Ingen av dem endrer størrelsen. To modeller i samme merke og størrelse kan passe helt ulikt.
export const PLAGER = [
  ['ta', 'Tærne støter foran', 'Blå negler eller negler som faller av er vanlige tegn, ofte kalt løpetå. Det kan komme av både for kort og for løs sko. Sjekk at du har omtrent en tommelbredde foran den lengste tåen, og hold foten på plass med hællåsknyting. Hjelper ikke det, prøv en modell med romsligere tåboks eller en halv størrelse opp.'],
  ['foran', 'Trangt foran', 'Tær som sovner, svie under forfoten, liktorn og gnagsår mellom tærne er vanlige tegn. Velg bred passform i stedet for å gå opp en størrelse. Da blir ikke skoen for lang.'],
  ['vrist', 'Trangt over vristen', 'Trykk eller nummenhet på oversiden av foten er vanlige tegn. Velg bred passform, og prøv å hoppe over ett hullpar når du knyter.'],
  ['hael', 'Hælen glipper', 'Gnagsår bak på hælen er et vanlig tegn. Størrelsen er trolig riktig. Hællåsknyting i de øverste hullene holder foten på plass.'],
  ['ankel', 'Gnager ved ankelen', 'Det skyldes kragen på modellen, ikke størrelsen. Se etter modeller med lavere eller mykere krage.'],
  ['romslig', 'For romslig', 'Glir foten frem i skoen, kan det også gi blå negler. Se etter modeller med smalere lest i samme størrelse, og bruk hællåsknyting.'],
];

// Vises sammen med rådene. Vi gir skoråd, ikke helseråd.
export const LEGERAD = 'Mørk flekk under neglen uten at du har slått tåen, sterk smerte eller nummenhet som ikke gir seg? Snakk med lege.';

/** Plagene som er valgt for skoen, også når et gammelt lagret valg bare sier «vrist». */
// Hjelp til å kjenne seg igjen før man velger.
export const PLAGETIPS = 'Blå negler eller løpetå? Velg «Tærne støter foran». Tær som sovner? Velg «Trangt foran».';

export function plagerFor(minSko) {
  const valgt = new Set(Array.isArray(minSko?.plager) ? minSko.plager : []);
  if (minSko?.passform === 'vrist') valgt.add('vrist');
  return PLAGER.filter(([id]) => valgt.has(id));
}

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
    bredde: plagerFor(minSko).some(([id]) => id === 'vrist' || id === 'foran') ? 'bred' : '',
    rad: plagerFor(minSko).map(([, navn, rad]) => ({ navn, rad })),
  };
}

export const visStr = (n) => String(n).replace('.', ',');

// En halv størrelse er rundt 4 mm fotlengde.
const HALV_MM = 4.2;

/** Fotlengden størrelsen er laget for, eller null hvis vi mangler merkets tabell. */
export function fotlengde(merke, eu, kjonn) {
  const m = FOTLENGDE[merke?.toLowerCase()];
  if (!m) return null;
  if (kjonn === 'dame' && m?.bareHerre) return null; // gjetter ikke dame fra herretabell
  const tabell = (kjonn === 'dame' && m?.dame) || m?.mm;
  if (!tabell) return null;
  const [n, mm] = Object.entries(tabell).map(([k, v]) => [Number(k), v])
    .reduce((best, x) => (Math.abs(x[0] - eu) < Math.abs(best[0] - eu) ? x : best));
  return Math.abs(n - eu) <= 0.34 ? mm : null;
}

/** Hvor mange halve størrelser en modell avviker fra merkets vanlige størrelse. */
export function modellAvvik(merke, modell = '', kjonn) {
  const m = modell.toLowerCase();
  const treff = (MODELLJUSTERING[merke?.toLowerCase()] ?? [])
    .find((j) => m.includes(j.modell) && (!j.kjonn || j.kjonn === kjonn));
  return treff?.halve ?? 0;
}

/**
 * Størrelsen i et annet merke for skoen brukeren har.
 * Fotlengde fra merket brukeren har, justert for hvordan skoen passer og for modeller
 * som er korte eller lange, og så nærmeste størrelse i det nye merkets tabell.
 */
/**
 * Fotlengde regnet fra én eller flere sko brukeren kjenner (minSko og minSko.flere).
 * Hver sko justeres for hvordan den passer. Har minst én sko et merke med offisiell fotlengde,
 * brukes bare de. Sko fra merker vi bare kan anslå teller først når ingenting sikrere finnes.
 */
export function fotFraSko(minSko, kjonn) {
  const alle = [minSko, ...(minSko?.flere ?? [])].map((s) => {
    const mm = fotlengde(s?.merke, s?.str, kjonn);
    if (mm == null) return null;
    const halve = (s.passform === 'liten' ? 1 : s.passform === 'stor' ? -1 : 0) - modellAvvik(s.merke, s.modell, kjonn);
    return { mm: mm + halve * HALV_MM, anslag: Boolean(FOTLENGDE[s.merke.toLowerCase()]?.anslag) };
  }).filter(Boolean);
  if (!alle.length) return null;
  const sikre = alle.filter((x) => !x.anslag);
  const bruk = sikre.length ? sikre : alle;
  return { mm: bruk.reduce((sum, x) => sum + x.mm, 0) / bruk.length, anslag: !sikre.length, antall: alle.length };
}

export function storrelseIMerke(minSko, malMerke, { modell, kjonn } = {}) {
  if (minSko?.fotMm == null && minSko?.flere?.length) {
    const f = fotFraSko(minSko, kjonn);
    if (!f) return null;
    const r = storrelseIMerke({ fotMm: f.mm, passform: 'passe' }, malMerke, { modell, kjonn });
    return r && { ...r, anslag: r.anslag || f.anslag };
  }
  const fot = minSko?.fotMm ?? fotlengde(minSko?.merke, minSko?.str, kjonn);
  const tabell = FOTLENGDE[malMerke?.toLowerCase()];
  if (fot == null || !tabell || (kjonn === 'dame' && tabell.bareHerre)) return null;
  const halve = (minSko.passform === 'liten' ? 1 : minSko.passform === 'stor' ? -1 : 0)
    - modellAvvik(minSko.merke, minSko.modell, kjonn) + modellAvvik(malMerke, modell, kjonn);
  const mal = fot + halve * HALV_MM;
  const [eu, mm] = Object.entries((kjonn === 'dame' && tabell.dame) || tabell.mm).map(([k, v]) => [Number(k), v])
    .reduce((best, x) => (Math.abs(x[1] - mal) < Math.abs(best[1] - mal) - 0.01 ? x : best));
  // Anslag når enten skoen brukeren har eller merket det regnes til mangler offisiell fotlengde.
  const anslag = Boolean(tabell.anslag || (minSko?.fotMm == null && FOTLENGDE[minSko?.merke?.toLowerCase()]?.anslag));
  return { eu: Math.round(eu * 100) / 100, mm, kilde: tabell.kilde, anslag };
}

/** Nærmeste størrelse i et merke for en målt fotlengde i millimeter. */
export function storrelseForFot(mm, malMerke, { modell, kjonn } = {}) {
  if (!Number.isFinite(mm) || mm < 180 || mm > 340) return null;
  return storrelseIMerke({ fotMm: mm, passform: 'passe' }, malMerke, { modell, kjonn });
}

export const MERKER_MED_TABELL = Object.keys(FOTLENGDE).sort();

/** Visningsnavn for merkene i omregneren. */
export const MERKENAVN = { altra: 'Altra', brooks: 'Brooks', mizuno: 'Mizuno', puma: 'Puma', salomon: 'Salomon', adidas: 'adidas', asics: 'Asics', hoka: 'Hoka', 'new balance': 'New Balance', nike: 'Nike' };

/** Viser tredjedeler som 42 2/3, slik merkene selv skriver dem. */
export function visEu(n) {
  const hel = Math.floor(n + 0.01), rest = n - hel;
  if (Math.abs(rest - 1 / 3) < 0.02) return `${hel} 1/3`;
  if (Math.abs(rest - 2 / 3) < 0.02) return `${hel} 2/3`;
  return visStr(Math.round(n * 2) / 2);
}

const BREDDENAVN = ['normal', 'bred', 'ekstra bred'];

/**
 * Hvilken bredde hos merket som passer en målt fotbredde, for en gitt EU-størrelse.
 * Velger bredden som ligger nærmest, og den bredeste ved likt. Null når merket mangler tabell.
 */
export function breddeForFot(merke, eu, breddeMm, kjonn) {
  const m = FOTLENGDE[merke?.toLowerCase()];
  const tabell = (kjonn === 'dame' && m?.breddeDame) || m?.bredde;
  if (!tabell || !Number.isFinite(breddeMm)) return null;
  const [n, rad] = Object.entries(tabell).map(([k, v]) => [Number(k), v])
    .reduce((best, x) => (Math.abs(x[0] - eu) < Math.abs(best[0] - eu) ? x : best));
  if (Math.abs(n - eu) > 0.34) return null;
  let valgt = 0;
  rad.forEach((mm, i) => { if (Math.abs(mm - breddeMm) <= Math.abs(rad[valgt] - breddeMm)) valgt = i; });
  return { bredde: BREDDENAVN[valgt], mm: rad[valgt] };
}

/** Merkene vi har tabell for, som tekst: «adidas, Altra og Nike». */
export function merkeliste(bare = () => true) {
  const n = MERKER_MED_TABELL.filter(bare).map((m) => MERKENAVN[m] ?? m);
  return n.length > 1 ? `${n.slice(0, -1).join(', ')} og ${n.at(-1)}` : (n[0] ?? '');
}
export const MERKER_MED_ANSLAG = MERKER_MED_TABELL.filter((m) => FOTLENGDE[m].anslag);

/** Størrelsene et merke lager, stigende. Merker uten tabell får hele og halve fra 35 til 50. */
export function storrelserFor(merke, kjonn) {
  const t = FOTLENGDE[String(merke || '').toLowerCase()];
  const kilde = t && ((kjonn === 'dame' && t.dame) || t.mm);
  if (kilde) return Object.keys(kilde).map(Number).sort((a, b) => a - b);
  return Array.from({ length: 31 }, (_, i) => 35 + i / 2);
}

/**
 * Størrelsen løperen bør ha i en modell de selv har prøvd: samme når den passer,
 * ett trinn opp når den er for liten, ett trinn ned når den er for stor.
 */
export function storrelseFraSvar({ str, svar }, liste) {
  const i = liste.findIndex((x) => Math.abs(x - str) < 0.05);
  if (i < 0) return null;
  const j = svar === 'liten' ? i + 1 : svar === 'stor' ? i - 1 : i;
  return liste[j] ?? null;
}
