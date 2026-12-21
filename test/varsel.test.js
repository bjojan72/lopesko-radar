import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { besteTilbud, sjekkVarsler, sjekkSkjema, varselEpost } from '../src/varsel/logikk.js';
import { kjorVarsler } from '../varseltjeneste/worker.js';

const tilbud = [{
  side: 'hoka-clifton-10-herre', tittel: 'HOKA Clifton 10 herre',
  butikker: [
    { navn: 'A', lenke: 'https://a', str: [{ eu: 44, t: '44', pris: 1399, frakt: 79 }, { eu: 45, t: '45', pris: 1399, frakt: 79 }] },
    { navn: 'C', lenke: 'https://c', str: [{ eu: 44, t: '44', pris: 1429, frakt: 0 }] },
  ],
}];

test('beste tilbud velger billigste butikk, med eller uten frakt', () => {
  assert.equal(besteTilbud(tilbud, 'hoka-clifton-10-herre', 44).butikk, 'A');
  const medFrakt = besteTilbud(tilbud, 'hoka-clifton-10-herre', 44, true);
  assert.equal(medFrakt.butikk, 'C');
  assert.equal(medFrakt.total, 1429);
  assert.equal(besteTilbud(tilbud, 'finnes-ikke', 44), null);
  assert.equal(besteTilbud(tilbud, 'hoka-clifton-10-herre', 40), null);
});

test('varsler sendes én gang, og på nytt først etter at prisen har vært over', () => {
  const v = { id: '1', modell: 'hoka-clifton-10-herre', storrelse: 44, terskel: 1400, medFrakt: false, under: false };
  let r = sjekkVarsler([v], tilbud);
  assert.equal(r.send.length, 1);
  assert.deepEqual(r.oppdater, [{ id: '1', under: true }]);
  r = sjekkVarsler([{ ...v, under: true }], tilbud);
  assert.equal(r.send.length, 0, 'ikke samme varsel to netter på rad');
  r = sjekkVarsler([{ ...v, under: true, terskel: 1300 }], tilbud);
  assert.deepEqual(r.oppdater, [{ id: '1', under: false }], 'prisen er over igjen, varselet lades på nytt');
});

test('skjemaet krever samtykke, gyldig e-post og fornuftig pris', () => {
  const ok = { epost: 'a@b.no', modell: 'hoka-clifton-10-herre', storrelse: 44, terskel: 1200, samtykke: true };
  assert.equal(sjekkSkjema(ok), null);
  assert.match(sjekkSkjema({ ...ok, samtykke: false }), /godta/);
  assert.match(sjekkSkjema({ ...ok, epost: 'ikke-epost' }), /e-post/);
  assert.match(sjekkSkjema({ ...ok, terskel: 5 }), /pris/);
  assert.match(sjekkSkjema({ ...ok, modell: '../x' }), /modell/);
});

test('e-posten har lenke til butikken og en avmeldlenke', () => {
  const e = varselEpost({ varsel: { terskel: 1400, medFrakt: true }, tilbud: besteTilbud(tilbud, 'hoka-clifton-10-herre', 44, true),
    avmeld: 'https://x/api/avmeld?t=abc', side: 'https://skooper.no/sko/hoka-clifton-10-herre/' });
  assert.match(e.emne, /HOKA Clifton 10 herre i 44/);
  assert.match(e.tekst, /fri frakt/);
  assert.match(e.html, /api\/avmeld\?t=abc/);
});

// En liten etterligning av Cloudflare D1 oppå SQLite i Node.
function falskD1() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync('varseltjeneste/schema.sql', 'utf8'));
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    run: async () => { const r = db.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; },
    first: async () => db.prepare(sql).get(...args),
    all: async () => ({ results: db.prepare(sql).all(...args) }),
  });
  return { prepare: (sql) => stmt(sql), raw: db };
}

test('morgenjobben sender varsel for bekreftede varsler, og aldri på eksempeldata', async () => {
  const DB = falskD1();
  DB.raw.prepare(`INSERT INTO varsler (id, epost, modell, tittel, storrelse, terskel, bekreftet, token, opprettet)
    VALUES ('1', 'a@b.no', 'hoka-clifton-10-herre', 'Clifton', 44, 1400, 1, 'tok', datetime('now'))`).run();
  DB.raw.prepare(`INSERT INTO varsler (id, epost, modell, tittel, storrelse, terskel, bekreftet, token, opprettet)
    VALUES ('2', 'c@d.no', 'hoka-clifton-10-herre', 'Clifton', 44, 1400, 0, 'tok2', datetime('now', '-8 days'))`).run();
  const env = { DB, SIDE: 'https://skooper.no', API: 'https://api' };
  const logg = console.log; console.log = () => {};
  try {
    assert.deepEqual(await kjorVarsler(env, async () => ({ demo: true, tilbud })), { sendt: 0, demo: true });
    assert.deepEqual(await kjorVarsler(env, async () => ({ tilbud })), { sendt: 1 });
    assert.deepEqual(await kjorVarsler(env, async () => ({ tilbud })), { sendt: 0 });
  } finally { console.log = logg; }
  const igjen = DB.raw.prepare('SELECT id, under FROM varsler').all();
  assert.deepEqual(igjen.map((r) => ({ ...r })), [{ id: '1', under: 1 }], 'ubekreftet over sju dager er slettet');
});
