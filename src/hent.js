// Henter alle feeds, beholder bare løpesko og lagrer dagens priser.
// Kjør: npm run hent

import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { butikker as alleButikker } from '../config/butikker.js';
import { lesGoogleXml } from './feeds/google-xml.js';
import { lesCsv } from './feeds/csv.js';
import { gjettFormat } from './feeds/format.js';
import { normaliserVare } from './normaliser/vare.js';
import { apneDb, lagreVarer } from './db.js';

const LESERE = { 'google-xml': lesGoogleXml, csv: lesCsv };

export async function hentAlle({ db, butikker = alleButikker, dato = iDag(), logg = console.log } = {}) {
  const resultat = [];
  for (const butikk of butikker) {
    try {
      const tekst = await lesKilde(butikk.kilde);
      // «auto» lar feeden selv vise formatet. Nyttig før vi har sett en butikks feed.
      const format = butikk.format === 'auto' ? gjettFormat(tekst) : butikk.format;
      if (!LESERE[format]) throw new Error(`formatet ${format} har ingen leser ennå (kjør npm run feedsjekk)`);
      const raa = LESERE[format](tekst);
      const varer = raa
        .map((r) => normaliserVare(r, butikk))
        .filter((v) => v.erLopesko && v.pris);
      lagreVarer(db, varer, dato);
      const ukjentStr = varer.filter((v) => v.storrelseEu == null).length;
      logg(`${butikk.navn}: ${raa.length} varer i feed, ${varer.length} løpesko lagret` +
        (ukjentStr ? `, ${ukjentStr} med ukjent størrelse` : ''));
      resultat.push({ butikk: butikk.id, iFeed: raa.length, lagret: varer.length, ukjentStr });
    } catch (feil) {
      // Én butikk som feiler skal aldri stoppe resten.
      logg(`${butikk.navn}: FEIL ${feil.message}`);
      resultat.push({ butikk: butikk.id, feil: feil.message });
    }
  }
  return resultat;
}

async function lesKilde(kilde) {
  if (!kilde) throw new Error('mangler kilde (sjekk miljøvariabelen)');
  if (/^https?:\/\//.test(kilde)) {
    const svar = await fetch(kilde, { headers: { 'user-agent': 'skoop/0.1' } });
    if (!svar.ok) throw new Error(`HTTP ${svar.status}`);
    return svar.text();
  }
  return readFile(kilde, 'utf8');
}

function iDag() {
  return new Date().toISOString().slice(0, 10);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!alleButikker.length) {
    console.log('Ingen feeds er satt opp ennå (se config/butikker.js). Ingenting å hente.');
  } else {
    await hentAlle({ db: apneDb() });
  }
}
