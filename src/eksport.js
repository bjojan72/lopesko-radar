// Lager sok/tilbud.json fra databasen: alle dagens tilbud, gruppert per modell og butikk.
// Søkesiden (sok/index.html) leser denne filen og filtrerer i nettleseren.
// Kjør: npm run eksport   (etter npm run hent)
//
// Demo: npm run demo  henter demodata i en midlertidig database og eksporterer den.

import { stotteFor, egenskaperFor } from './data/modeller.js';
import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { apneDb } from './db.js';
import { hentAlle } from './hent.js';
import { butikker as alleButikker } from '../config/butikker.js';
import { modellNavn, modellNokkel } from './normaliser/modell.js';
import { skrivSider } from './modellsider.js';

const MIN_DAGER_HISTORIKK = 14;

export function lagTilbud(db, { butikker = alleButikker, dager = 30 } = {}) {
  const dato = db.prepare('SELECT MAX(dato) AS d FROM priser').get().d;
  if (!dato) return { dato: null, tilbud: [] };
  const navn = Object.fromEntries(butikker.map((b) => [b.id, b.navn]));
  // Butikker som ikke tillater lenker i e-post. Merkes i tilbud.json så varseltjenesten ser det.
  const utenEpost = new Set(butikker.filter((b) => b.epostLenker === false).map((b) => b.id));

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

  // Én rad per skomodell, uansett hvor mange butikker som har den.
  // Hver størrelse får laveste pris på tvers av butikkene.
  const grupper = new Map();
  for (const r of rader) {
    const navnModell = modellNavn(r.tittel, r.merke) || r.tittel;
    const side = modellNokkel(r.merke, navnModell, r.kjonn);
    let g = grupper.get(side);
    if (!g) {
      const kj = ['herre', 'dame', 'barn'].includes(r.kjonn) ? ` ${r.kjonn}` : '';
      g = {
        tittel: `${r.merke} ${navnModell}${kj}`, merke: r.merke, side, butikk: navn[r.butikk] ?? r.butikk,
        kjonn: r.kjonn, bredde: r.bredde, bilde: r.bilde, lenke: r.lenke,
        pris: r.pris, forpris: r.forpris, lavest30: false, falt: false, butikker: new Map(), str: new Map(),
      };
      grupper.set(side, g);
    }
    // Alle butikkene med sine priser per størrelse, så brukeren kan velge butikk selv.
    let b = g.butikker.get(r.butikk);
    if (!b) g.butikker.set(r.butikk, b = { navn: navn[r.butikk] ?? r.butikk, lenke: r.lenke, str: [], ...(utenEpost.has(r.butikk) ? { epost: false } : {}) });
    b.str.push({ eu: r.storrelse_eu, t: r.storrelse_raa, pris: r.pris, forpris: r.forpris, frakt: r.frakt, lenke: r.lenke });
    if (r.bredde === 'bred') g.bredde = 'bred';
    const s = g.str.get(r.storrelse_eu);
    if (!s || r.pris < s.pris) g.str.set(r.storrelse_eu, { eu: r.storrelse_eu, t: r.storrelse_raa, pris: r.pris, forpris: r.forpris, frakt: r.frakt, butikk: navn[r.butikk] ?? r.butikk, lenke: r.lenke });
    if (r.pris < g.pris) Object.assign(g, { pris: r.pris, forpris: r.forpris, lenke: r.lenke, butikk: navn[r.butikk] ?? r.butikk });
    // «Lavest på 30 dager» gjelder modellen: dagens beste pris er like lav som den laveste
    // vi har sett på 30 dager, i alle størrelser og butikker. Krever litt historikk først.
    g.laveste = Math.min(g.laveste ?? Infinity, r.laveste);
    g.nokHistorikk ||= r.dager_sett >= MIN_DAGER_HISTORIKK;
    g.falt ||= r.forrige != null && r.pris < r.forrige;
  }
  const tilbud = [...grupper.values()].map(({ butikker: b, str, laveste, nokHistorikk, ...g }) => ({
    ...g, stotte: stotteFor(g.tittel), ...(egenskaperFor(g.tittel) ?? { underlag: null, bruk: null }), lavest30: Boolean(nokHistorikk) && g.pris <= laveste,
    antallButikker: b.size, str: [...str.values()].sort((a, c) => a.eu - c.eu),
    butikker: [...b.values()].map((x) => ({ ...x, str: x.str.sort((a, c) => a.eu - c.eu) })),
  }));
  return { dato, tilbud };
}

export async function eksporter(db, fil = 'sok/tilbud.json', valg = {}) {
  const data = { ...lagTilbud(db, valg), demo: Boolean(valg.demo) };
  await mkdir('sok', { recursive: true });
  await writeFile(fil, JSON.stringify(data));
  return data;
}

// Bare for demo: lager 60 dager oppdiktet prishistorikk, så grafene har noe å vise.
// Prisen sto på førprisen, ble satt ned for 3 uker siden og justert litt underveis.
export function lagDemoHistorikk(db, dato) {
  const varer = db.prepare('SELECT vare_id, pris, forpris FROM priser WHERE dato = ?').all(dato);
  const ins = db.prepare('INSERT OR IGNORE INTO priser (vare_id, dato, pris, forpris) VALUES (?, date(?, ?), ?, ?)');
  db.exec('BEGIN');
  for (const v of varer) {
    const nr = [...v.vare_id].reduce((a, c) => a + c.charCodeAt(0), 0);
    for (let dag = 1; dag <= 60; dag++) {
      let pris = v.forpris;
      if (dag <= 21) pris = v.pris + (dag > 10 ? (nr % 2 ? -100 : 100) : 0); // noen var billigere for to uker siden
      else if (dag <= 35 && nr % 3 === 0) pris = Math.round((v.forpris * 0.85) / 10) * 10 - 1;
      ins.run(v.vare_id, dato, `-${dag} days`, pris, v.forpris);
    }
  }
  db.exec('COMMIT');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--demo')) {
    const db = apneDb(':memory:');
    const butikker = [
      { id: 'demo', navn: 'Eksempelbutikk A', format: 'google-xml', kilde: 'test/fixtures/demo.xml', frakt: 79, friFraktFra: 1500 },
      { id: 'demob', navn: 'Eksempelbutikk B', format: 'csv', kilde: 'test/fixtures/demo-b.csv' },
      { id: 'democ', navn: 'Eksempelbutikk C', format: 'csv', kilde: 'test/fixtures/demo-c.csv' },
    ];
    const dato = new Date().toISOString().slice(0, 10);
    await hentAlle({ db, butikker, dato, logg: () => {} });
    lagDemoHistorikk(db, dato);
    // I eksempeldataene går «Til butikk» til vår egen eksempelbutikk.
    const butikknavn = Object.fromEntries(butikker.map((b) => [b.id, b.navn]));
    const sett = db.prepare('UPDATE varer SET lenke = ? WHERE vare_id = ?');
    for (const v of db.prepare('SELECT v.vare_id, v.tittel, v.storrelse_raa, v.butikk, p.pris FROM varer v JOIN priser p ON p.vare_id = v.vare_id AND p.dato = ?').all(dato)) {
      const q = new URLSearchParams({ sko: v.tittel, str: v.storrelse_raa ?? '', pris: String(v.pris), butikk: butikknavn[v.butikk] ?? '' });
      sett.run(`/eksempelbutikk/?${q}`, v.vare_id);
    }
    const d = await eksporter(db, 'sok/tilbud.json', { butikker, demo: true });
    const s = await skrivSider(db, { butikker, demo: true });
    console.log(`Demo: ${d.tilbud.length} tilbud til sok/tilbud.json og ${s.antall} modellsider til sko/`);
  } else if (!alleButikker.length) {
    console.log('Ingen feeds er satt opp ennå. Søkesiden beholder eksempeldataene.');
  } else {
    const db = apneDb();
    const d = await eksporter(db);
    const s = await skrivSider(db);
    console.log(`${d.tilbud.length} tilbud til sok/tilbud.json og ${s.antall} modellsider til sko/ (${d.dato})`);
  }
}
