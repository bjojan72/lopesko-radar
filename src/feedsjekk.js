// Feedsjekk: les en feedfil og vis hva Skoop får ut av den, før butikken kobles på.
// Kjør: npm run feedsjekk -- sti/til/feed.csv [butikk-id]
// Filen skal ligge utenfor kodelageret. Feedlenker har personlig nøkkel og skal aldri lagres her.

import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { gjettFormat, feltIJson, feltIXml } from './feeds/format.js';
import { lesCsv, parseCsv } from './feeds/csv.js';
import { lesGoogleXml } from './feeds/google-xml.js';
import { normaliserVare } from './normaliser/vare.js';

const LESERE = { csv: lesCsv, 'google-xml': lesGoogleXml };

export function sjekkFeed(tekst, butikk = { id: 'sjekk', navn: 'Sjekk' }) {
  const format = gjettFormat(tekst);
  const rapport = { format, kolonner: [], raa: 0, lopesko: 0, medEu: 0, ukjentStr: [], kjonn: {}, merker: {}, utenLenke: 0, utenPris: 0, eksempler: [], manglerFelt: [] };

  if (format === 'json') { rapport.kolonner = liste(feltIJson(JSON.parse(tekst))); rapport.trengerLeser = true; return rapport; }
  if (format === 'xml') { rapport.kolonner = liste(feltIXml(tekst)); rapport.trengerLeser = true; return rapport; }
  if (format === 'csv') rapport.kolonner = (parseCsv(tekst.slice(0, 20000))[0] ?? []).map((k) => ({ felt: k.trim() }));

  const raa = LESERE[format](tekst);
  rapport.raa = raa.length;
  // Felter Skoop bruker, som ingen rad i feeden fyller.
  rapport.manglerFelt = ['tittel', 'merke', 'kjonn', 'storrelse', 'pris', 'salgspris', 'lenke', 'bilde', 'gruppe', 'frakt', 'tilgjengelig']
    .filter((f) => !raa.some((r) => r[f] != null && r[f] !== ''));
  const ukjent = new Map();
  for (const r of raa) {
    const v = normaliserVare(r, butikk);
    if (!v.erLopesko) continue;
    rapport.lopesko++;
    rapport.kjonn[v.kjonn] = (rapport.kjonn[v.kjonn] ?? 0) + 1;
    rapport.merker[v.merke] = (rapport.merker[v.merke] ?? 0) + 1;
    if (!v.lenke) rapport.utenLenke++;
    if (!v.pris) rapport.utenPris++;
    if (v.storrelseEu != null) rapport.medEu++;
    else ukjent.set(`${v.merke}: ${r.storrelse ?? '(tom)'}`, (ukjent.get(`${v.merke}: ${r.storrelse ?? '(tom)'}`) ?? 0) + 1);
    if (rapport.eksempler.length < 3) rapport.eksempler.push({ tittel: v.tittel, merke: v.merke, kjonn: v.kjonn, str: v.storrelseRaa, eu: v.storrelseEu, pris: v.pris, forpris: v.forpris, frakt: v.frakt });
  }
  rapport.ukjentStr = [...ukjent].sort((a, b) => b[1] - a[1]).slice(0, 15);
  return rapport;
}

const liste = (felt) => [...felt].sort((a, b) => b[1].antall - a[1].antall).slice(0, 80).map(([felt, f]) => ({ felt, ...f }));

export function skrivRapport(r, logg = console.log) {
  logg(`Format: ${r.format}`);
  if (r.trengerLeser) {
    logg('Dette formatet har Skoop ingen leser for ennå. Feltene i filen:');
    for (const k of r.kolonner) logg(`  ${String(k.antall).padStart(6)}  ${k.felt}  (f.eks. ${k.eksempel})`);
    return;
  }
  if (r.kolonner.length) logg(`Kolonner: ${r.kolonner.map((k) => k.felt).join(', ')}`);
  logg(`Varer på lager: ${r.raa}. Løpesko: ${r.lopesko}. Med EU-størrelse: ${r.medEu}.`);
  if (r.manglerFelt.length) logg(`Felter vi ikke får ut: ${r.manglerFelt.join(', ')}`);
  if (r.utenLenke || r.utenPris) logg(`Løpesko uten lenke: ${r.utenLenke}, uten pris: ${r.utenPris}`);
  logg(`Kjønn: ${JSON.stringify(r.kjonn)}`);
  logg(`Merker: ${Object.entries(r.merker).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([m, n]) => `${m} ${n}`).join(', ')}`);
  if (r.ukjentStr.length) { logg('Størrelser vi ikke forstår (merke: verdi, antall):'); for (const [k, n] of r.ukjentStr) logg(`  ${k}  ×${n}`); }
  for (const e of r.eksempler) logg(`Eksempel: ${JSON.stringify(e)}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [fil, id = 'sjekk'] = process.argv.slice(2);
  if (!fil || /^https?:/.test(fil)) {
    console.log('Bruk: npm run feedsjekk -- sti/til/nedlastet-feed [butikk-id]. Gi en fil, ikke en lenke.');
    process.exit(1);
  }
  skrivRapport(sjekkFeed(await readFile(fil, 'utf8'), { id, navn: id }));
}
