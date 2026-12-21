// Gjør en rå feedlinje om til en ren vare med felles felter.
// Alle ordlister ligger i data/ordlister.js, så de kan utvides uten å røre koden.

import { tolkStorrelse } from './storrelse.js';
import { STORRELSESTABELLER, BREDDEKODER } from '../../data/storrelsestabeller.js';
import { LOPESKO_ORD, IKKE_LOPESKO_ORD, BRED_ORD, SMAL_ORD, MERKE_ALIAS, KJONN_ORD } from '../../data/ordlister.js';

export function normaliserVare(raa, butikk) {
  const tittel = rydd(raa.tittel);
  const merke = normaliserMerke(raa.merke, tittel);
  const tekst = `${tittel} ${raa.kategori ?? ''}`.toLowerCase();
  // Noen feeds sier selv hvilket system størrelsen er i (Løpeshop: size_system = EU).
  const ikkeEu = raa.storrelsessystem && !/^eu$/i.test(raa.storrelsessystem.trim());
  const { eu, raa: storrelseRaa } = ikkeEu
    ? { eu: null, raa: `${raa.storrelsessystem} ${raa.storrelse ?? ''}`.trim() }
    : tolkStorrelse(raa.storrelse);
  const kjonn = finnKjonn(raa.kjonn, tekst);
  const fraTabell = eu == null ? fraMerketsTabell(merke, raa.storrelse, raa.storrelsessystem, kjonn) : null;

  const pris = tilKroner(raa.salgspris) ?? tilKroner(raa.pris);
  const forpris = tilKroner(raa.pris);
  const frakt = finnFrakt(raa.frakt, pris, butikk);

  return {
    vareId: `${butikk.id}:${raa.id}`,
    butikk: butikk.id,
    gruppe: raa.gruppe ? `${butikk.id}:${raa.gruppe}` : `${butikk.id}:${raa.id}`,
    tittel,
    merke,
    kjonn,
    bredde: finnBredde(tekst, kjonn),
    erLopesko: erLopesko(tekst),
    storrelseEu: eu ?? fraTabell?.eu ?? null,
    storrelseRaa: fraTabell?.raa ?? storrelseRaa,
    pris,
    forpris: forpris && pris && forpris > pris ? forpris : pris,
    frakt,
    lenke: raa.lenke ?? '',
    bilde: raa.bilde ?? '',
  };
}

// Gjør om en bar størrelse som "7.5" med merkets egen tabell, hvis vi har en.
// Står det et annet system i feeden enn tabellen gjelder for, gjør vi ingenting.
// Damesko bruker damerekken. Har merket ingen damerekke, gjetter vi ikke.
export function fraMerketsTabell(merke, storrelse, system, kjonn) {
  const tabell = STORRELSESTABELLER[String(merke ?? '').toLowerCase()];
  if (!tabell) return null;
  if (system && system.trim().toUpperCase() !== tabell.system) return null;
  const s = String(storrelse ?? '').trim().replace(',', '.').replace(new RegExp(`^${tabell.system}\\s*`, 'i'), '');
  if (!/^\d{1,2}(\.5)?$/.test(s)) return null;
  const rekke = kjonn === 'dame' ? tabell.tilEuDame : tabell.tilEu;
  if (!rekke) return null;
  const eu = rekke[Number(s)];
  return eu ? { eu, raa: `${eu} (${tabell.system} ${s})` } : null;
}

// Frakt fra feeden hvis den står der (0 betyr fri frakt). Ellers butikkens egen regel
// i config/butikker.js, for eksempel { frakt: 79, friFraktFra: 1000 }. Ukjent blir null.
export function finnFrakt(verdi, pris, butikk = {}) {
  const tall = String(verdi ?? '').replace(/[^\d.,]/g, '').replace(',', '.');
  if (tall !== '' && Number.isFinite(Number(tall))) return Math.round(Number(tall));
  if (butikk.frakt == null) return null;
  return butikk.friFraktFra != null && pris >= butikk.friFraktFra ? 0 : butikk.frakt;
}

export function erLopesko(tekst) {
  const t = tekst.toLowerCase();
  if (IKKE_LOPESKO_ORD.some((o) => t.includes(o))) return false;
  return LOPESKO_ORD.some((o) => t.includes(o));
}

export function finnBredde(tekst, kjonn) {
  const t = ` ${tekst.toLowerCase()} `;
  // Breddekode i parentes, som «(D)» eller «(2E)». Tolkes etter kjønn, fordi D er bred for dame men normal for herre.
  const kode = t.match(/\((2a|b|d|2e|4e)\)/)?.[1];
  const tabell = BREDDEKODER[kjonn];
  if (kode && tabell?.[kode]) return tabell[kode];
  if (BRED_ORD.some((o) => t.includes(o))) return 'bred';
  if (SMAL_ORD.some((o) => t.includes(o))) return 'smal';
  return 'normal';
}

// Tittel og kategori ("- no-no - barn - sko") er mer til å stole på enn kjønnsfeltet,
// som noen butikker setter til «unisex» på alt. Derfor sjekkes teksten først.
export function finnKjonn(felt, tekst) {
  const rekkefolge = ['barn', 'dame', 'herre', 'unisex'];
  for (const kilde of [` ${tekst} `, ` ${felt ?? ''} `]) {
    const f = kilde.toLowerCase();
    for (const kjonn of rekkefolge) {
      if (KJONN_ORD[kjonn].some((o) => f.includes(o))) return kjonn;
    }
  }
  return 'ukjent';
}

export function normaliserMerke(merke, tittel) {
  const m = rydd(merke) || rydd(tittel).split(' ')[0];
  const nokkel = m.toLowerCase();
  return MERKE_ALIAS[nokkel] ?? m;
}

// "1 299,00 NOK", "1299.00 NOK", "1299" blir 1299. Ukjent blir null.
export function tilKroner(verdi) {
  if (verdi == null || verdi === '') return null;
  const s = String(verdi).replace(/[^\d.,]/g, '').replace(/\s/g, '');
  if (!s) return null;
  const normal = s.includes(',') && !s.includes('.') ? s.replace(',', '.') : s.replace(/,/g, '');
  const n = Math.round(Number(normal));
  return Number.isFinite(n) && n > 0 ? n : null;
}

function rydd(s) {
  return String(s ?? '').replace(/\s+/g, ' ').trim();
}
