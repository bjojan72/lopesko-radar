import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apneDb } from '../src/db.js';
import { hentAlle } from '../src/hent.js';
import { lagTilbud } from '../src/eksport.js';

const butikker = [{ id: 'demo', navn: 'Demobutikk', format: 'google-xml', kilde: 'test/fixtures/demo.xml' }];

test('eksport grupperer per modell med størrelser og butikknavn', async () => {
  const db = apneDb(':memory:');
  await hentAlle({ db, butikker, dato: '2026-12-01', logg: () => {} });
  const { dato, tilbud } = lagTilbud(db, { butikker });
  assert.equal(dato, '2026-12-01');
  const clifton = tilbud.find((t) => t.tittel === 'HOKA Clifton 10 herre');
  assert.deepEqual(clifton.str.map((s) => s.t), ['43 1/3', '44', '45 1/3']);
  assert.equal(clifton.butikk, 'Demobutikk');
  assert.equal(clifton.lavest30, false, 'ingen «lavest på 30 dager» uten historikk');
});
