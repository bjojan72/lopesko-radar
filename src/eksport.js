// Lager sok/tilbud.json fra databasen: alle dagens tilbud, gruppert per modell og butikk.
// Søkesiden (sok/index.html) leser denne filen og filtrerer i nettleseren.
// Kjør: npm run eksport   (etter npm run hent)
//
// Demo: npm run demo  henter demodata i en midlertidig database og eksporterer den.

import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { apneDb } from './db.js';
import { hentAlle } from './hent.js';
import { butikker as alleButikker } from '../config/butikker.js';

const MIN_DAGER_HISTORIKK = 14;

export function lagTilbud(db, { butikker = alleButikker, dager = 30 } = {}) {
  const dato = db.prepare('SELECT MAX(dato) AS d FROM priser').get().d;
  if (!dato) return { dato: null, tilbud: [] };
  const navn = Object.fromEntries(butikker.map((b) => [b.id, b.navn]));

  const rader = db.prepare(`
    SELECT v.*, p.pris, p.forpris,
      (SELECT MIN(p2.pris) FROM priser p2
        WHERE p2.vare_id = v.vare_id AND p2.dato >= date(?, '-' || ? || ' days')) AS laveste,
      (SELECT p3.pris FROM priser p3
        WHERE p3.vare_id = v.vare_id AND p3.dato < ? ORDER BY p3.dato DESC LIMIT 1) AS forrige,
      (SELECT COUNT(*) FROM priser p4 WHERE p4.vare_id = v.vare_id) AS dager_sett
    FROM varer v JOIN priser p ON p.vare_id = v.vare_id AND p.dato = ?
    WHERE v.storrelse_eu IS NOT NULL
  `).all(dato, dager, dato, dato);

  const grupper = new Map();
  for (const r of rader) {
    let g = grupper.get(r.gruppe);
    if (!g) {
      g = {
        tittel: r.tittel, merke: r.merke, butikk: navn[r.butikk] ?? r.butikk,
        kjonn: r.kjonn, bredde: r.bredde, bilde: r.bilde, lenke: r.lenke,
        pris: r.pris, forpris: r.forpris, lavest30: false, falt: false, str: [],
      };
      grupper.set(r.gruppe, g);
    }
    g.str.push({ eu: r.storrelse_eu, t: r.storrelse_raa, pris: r.pris });
    if (r.pris < g.pris) Object.assign(g, { pris: r.pris, forpris: r.forpris, lenke: r.lenke });
    // «Lavest på 30 dager» betyr bare noe når vi har sett prisen en stund.
    g.lavest30 ||= r.dager_sett >= MIN_DAGER_HISTORIKK && r.pris <= r.laveste;
    g.falt ||= r.forrige != null && r.pris < r.forrige;
  }
  const tilbud = [...grupper.values()].map((g) => ({ ...g, str: g.str.sort((a, b) => a.eu - b.eu) }));
  return { dato, tilbud };
}

export async function eksporter(db, fil = 'sok/tilbud.json', valg = {}) {
  const data = { ...lagTilbud(db, valg), demo: Boolean(valg.demo) };
  await mkdir('sok', { recursive: true });
  await writeFile(fil, JSON.stringify(data));
  return data;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--demo')) {
    const db = apneDb(':memory:');
    const butikker = [{ id: 'demo', navn: 'Demobutikk', format: 'google-xml', kilde: 'test/fixtures/demo.xml' }];
    await hentAlle({ db, butikker });
    const d = await eksporter(db, 'sok/tilbud.json', { butikker, demo: true });
    console.log(`Demo: ${d.tilbud.length} modeller skrevet til sok/tilbud.json`);
  } else if (!alleButikker.length) {
    console.log('Ingen feeds er satt opp ennå. Søkesiden beholder eksempeldataene.');
  } else {
    const d = await eksporter(apneDb());
    console.log(`${d.tilbud.length} modeller skrevet til sok/tilbud.json (${d.dato})`);
  }
}
