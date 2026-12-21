import { test } from 'node:test';
import assert from 'node:assert/strict';
import { modellNavn, modellNokkel, slug } from '../src/normaliser/modell.js';
import { apneDb } from '../src/db.js';
import { hentAlle } from '../src/hent.js';
import { lagModeller, modellside } from '../src/modellsider.js';

test('samme sko får samme nøkkel uansett hvordan butikken skriver tittelen', () => {
  const nokler = [
    ['HOKA Clifton 10 Herre', 'HOKA'],
    ['Hoka Clifton 10 M Black/White', 'HOKA'],
    ['HOKA Clifton 10 - herre - svart', 'HOKA'],
  ].map(([t, m]) => modellNokkel(m, modellNavn(t, m), 'herre'));
  assert.deepEqual(new Set(nokler), new Set(['hoka-clifton-10-herre']));
});

test('modellnavn fjerner merke, kjønn, bredde og farge, men beholder GTX', () => {
  assert.equal(modellNavn('ASICS Gel-Nimbus 27 Wide Herre', 'ASICS'), 'Gel-Nimbus 27');
  assert.equal(modellNavn('HOKA Speedgoat 6 GTX Herre', 'HOKA'), 'Speedgoat 6 GTX');
  assert.equal(modellNavn('Altra M Timp 6 Blck/Turbulence/Grn Gecko', 'Altra'), 'Timp 6');
  assert.equal(modellNavn('Saucony Triumph 23, herre', 'Saucony'), 'Triumph 23');
});

test('slug gjør norske bokstaver om til trygge adresser', () => {
  assert.equal(slug('Bjørn Løpesko Æ Å'), 'bjorn-lopesko-ae-a');
});

test('modellsidene slår sammen butikker og velger laveste pris per størrelse', async () => {
  const db = apneDb(':memory:');
  const butikker = [
    { id: 'demo', navn: 'A', format: 'google-xml', kilde: 'test/fixtures/demo.xml' },
    { id: 'demob', navn: 'B', format: 'csv', kilde: 'test/fixtures/demo-b.csv' },
  ];
  await hentAlle({ db, butikker, dato: '2026-12-01', logg: () => {} });
  const { modeller } = lagModeller(db, { butikker });
  const clifton = modeller.find((m) => m.nokkel === 'hoka-clifton-10-herre');
  assert.deepEqual(clifton.butikker.map((b) => b.butikk), ['A', 'B']);
  const s44 = clifton.storrelser.find((s) => s.eu === 44);
  assert.equal(s44.pris, 1399);
  assert.equal(s44.butikk, 'A');
  assert.equal(clifton.storrelser.find((s) => s.eu === 46).butikk, 'B');
  const html = modellside(clifton, '2026-12-01');
  assert.match(html, /noindex/, 'ingen indeksering før lansering');
  assert.match(html, /"@type":"AggregateOffer"/);
});
