// Finner modellen bak en butikktittel, så samme sko får samme nøkkel i alle butikker.
// «HOKA Clifton 10 Herre», «Hoka Clifton 10 M Black/White» og «Clifton 10, herre»
// blir alle hoka-clifton-10-herre. Modellsidene og prisvarslene bygger på denne nøkkelen.

import { KJONN_ORD, BRED_ORD, SMAL_ORD } from '../../data/ordlister.js';

// Ord som beskriver kjønn eller bredde, ikke modellen. Bredden vises som egen merkelapp.
const STOPPORD = new Set([
  ...Object.values(KJONN_ORD).flat(),
  ...BRED_ORD, ...SMAL_ORD,
  'w', 'm', 'jr', 'løpesko', 'løpesko,', 'running', 'shoe', 'shoes', 'sko',
].map((o) => o.replace(/[()]/g, '').trim().toLowerCase()).filter(Boolean));

export function modellNavn(tittel, merke) {
  let t = String(tittel ?? '').split(/\s[-–|]\s|,/)[0];
  if (merke) t = t.replace(new RegExp(`^\\s*${escape(merke)}\\b`, 'i'), '');
  const ord = [];
  for (const o of t.trim().split(/\s+/)) {
    if (o.includes('/')) break; // fargekoder som «Blck/Turbulence» kommer etter modellen
    const ren = o.replace(/[()]/g, '').toLowerCase();
    if (!ren || STOPPORD.has(ren)) continue;
    ord.push(o.replace(/[()]/g, ''));
  }
  return ord.join(' ');
}

export function modellNokkel(merke, navn, kjonn) {
  const deler = [merke, navn, ['herre', 'dame', 'barn'].includes(kjonn) ? kjonn : ''];
  return slug(deler.filter(Boolean).join(' '));
}

export function slug(s) {
  return String(s).toLowerCase()
    .replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/å/g, 'a')
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function escape(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
