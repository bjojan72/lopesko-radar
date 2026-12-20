// Hele flyten: hent to dager, søk, sjekk prishistorikk.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { apneDb } from '../src/db.js';
import { hentAlle } from '../src/hent.js';
import { sok } from '../src/sok.js';
import { butikker } from './fixtures/butikker.js';

const stille = () => {};

test('henter feeds og finner løpesko i 44 for herre', async () => {
  const db = apneDb(':memory:');
  const res = await hentAlle({ db, butikker, dato: '2026-12-01', logg: stille });
  assert.ok(res.every((r) => !r.feil), JSON.stringify(res));

  const treff = sok(db, { storrelser: [44], kjonn: 'herre' });
  const titler = treff.map((t) => t.tittel);

  assert.equal(titler[0], 'HOKA Clifton 9 Herre', 'størst besparelse i kroner først');
  assert.ok(titler.includes('ASICS Gel-Nimbus 26 Wide Herre'));
  assert.ok(!titler.some((t) => t.includes('sokker')), 'sokker er ikke løpesko');
  assert.ok(!titler.some((t) => t.includes('Endorphin')), 'utsolgt skal ikke vises');
  assert.ok(!titler.some((t) => t.includes('Dame')), 'damesko vises ikke for herre');
  assert.ok(!titler.some((t) => t.includes('Pegasus')), 'US størrelse er ukjent i fase 1');

  const clifton = treff[0];
  assert.equal(clifton.spart, 1100);
  assert.equal(clifton.prosent, 46);
  assert.deepEqual(clifton.storrelser, ['44'], '42 2/3 er for langt unna 44');

  const begge = sok(db, { storrelser: [43, 44], kjonn: 'herre' })[0];
  assert.deepEqual(begge.storrelser.sort(), ['42 2/3', '44'], '42 2/3 er nær nok 43');
});

test('bredde kan filtreres', async () => {
  const db = apneDb(':memory:');
  await hentAlle({ db, butikker, dato: '2026-12-01', logg: stille });
  const brede = sok(db, { storrelser: [44], kjonn: 'herre', bredde: 'bred' });
  assert.deepEqual(brede.map((t) => t.tittel), ['ASICS Gel-Nimbus 26 Wide Herre']);
});

test('prishistorikk: prisen falt og lavest på 30 dager', async () => {
  const db = apneDb(':memory:');
  await hentAlle({ db, butikker, dato: '2026-12-01', logg: stille });

  // Dag to: Triumph faller fra 1800 til 1600 kr.
  const mappe = await mkdtemp(join(tmpdir(), 'lopesko-'));
  const csv = (await readFile('test/fixtures/eksempel-b.csv', 'utf8')).replace(',2400,1800,', ',2400,1600,');
  await writeFile(join(mappe, 'b.csv'), csv);
  const dagTo = butikker.map((b) => (b.id === 'eksempel-b' ? { ...b, kilde: join(mappe, 'b.csv') } : b));
  await hentAlle({ db, butikker: dagTo, dato: '2026-12-02', logg: stille });

  const triumph = sok(db, { storrelser: [44], kjonn: 'herre' }).find((t) => t.tittel.includes('Triumph'));
  assert.equal(triumph.pris, 1600);
  assert.ok(triumph.prisenFalt);
  assert.ok(triumph.lavestPaaLenge);
});

test('en butikk som feiler stopper ikke de andre', async () => {
  const db = apneDb(':memory:');
  const med = [...butikker, { id: 'borte', navn: 'Borte', format: 'csv', kilde: 'finnes/ikke.csv' }];
  const res = await hentAlle({ db, butikker: med, dato: '2026-12-01', logg: stille });
  assert.ok(res.find((r) => r.butikk === 'borte').feil);
  assert.ok(sok(db, { storrelser: [44] }).length > 0);
});
