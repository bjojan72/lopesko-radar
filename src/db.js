// Databasen: én fil, innebygd SQLite i Node. Ingen server å drifte.
//
// varer:  én rad per vare og størrelse, slik butikkene leverer det
// priser: én rad per vare per dag. Dette er prishistorikken.

import { DatabaseSync } from 'node:sqlite';

export function apneDb(fil = 'data/priser.db') {
  const db = new DatabaseSync(fil);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS varer (
      vare_id       TEXT PRIMARY KEY,
      butikk        TEXT NOT NULL,
      gruppe        TEXT NOT NULL,
      tittel        TEXT NOT NULL,
      merke         TEXT,
      kjonn         TEXT,
      bredde        TEXT,
      storrelse_eu  REAL,
      storrelse_raa TEXT,
      lenke         TEXT,
      bilde         TEXT,
      frakt         INTEGER,
      sist_sett     TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS priser (
      vare_id  TEXT NOT NULL,
      dato     TEXT NOT NULL,
      pris     INTEGER NOT NULL,
      forpris  INTEGER NOT NULL,
      PRIMARY KEY (vare_id, dato)
    );
    CREATE INDEX IF NOT EXISTS varer_storrelse ON varer (storrelse_eu);
    CREATE INDEX IF NOT EXISTS varer_gruppe ON varer (gruppe);
  `);
  // Eldre databaser mangler fraktkolonnen.
  try { db.exec('ALTER TABLE varer ADD COLUMN frakt INTEGER'); } catch {}
  return db;
}

export function lagreVarer(db, varer, dato) {
  const vare = db.prepare(`
    INSERT INTO varer (vare_id, butikk, gruppe, tittel, merke, kjonn, bredde, storrelse_eu, storrelse_raa, lenke, bilde, frakt, sist_sett)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (vare_id) DO UPDATE SET
      tittel = excluded.tittel, merke = excluded.merke, kjonn = excluded.kjonn, bredde = excluded.bredde,
      storrelse_eu = excluded.storrelse_eu, storrelse_raa = excluded.storrelse_raa,
      lenke = excluded.lenke, bilde = excluded.bilde, frakt = excluded.frakt, sist_sett = excluded.sist_sett
  `);
  const pris = db.prepare(`
    INSERT INTO priser (vare_id, dato, pris, forpris) VALUES (?, ?, ?, ?)
    ON CONFLICT (vare_id, dato) DO UPDATE SET pris = excluded.pris, forpris = excluded.forpris
  `);
  db.exec('BEGIN');
  try {
    for (const v of varer) {
      vare.run(v.vareId, v.butikk, v.gruppe, v.tittel, v.merke, v.kjonn, v.bredde,
        v.storrelseEu, v.storrelseRaa, v.lenke, v.bilde, v.frakt ?? null, dato);
      pris.run(v.vareId, dato, v.pris, v.forpris);
    }
    db.exec('COMMIT');
  } catch (feil) {
    db.exec('ROLLBACK');
    throw feil;
  }
}
