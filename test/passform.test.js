import { test } from 'node:test';
import assert from 'node:assert/strict';
import { anbefaling, MERKEJUSTERING } from '../src/passform.js';

test('sko som passer gir samme størrelse', () => {
  assert.deepEqual(anbefaling({ merke: 'adidas', str: 44, passform: 'passe' }), { str: 44, bredde: '' });
});

test('for små eller for store flytter en halv størrelse', () => {
  assert.equal(anbefaling({ str: 44, passform: 'liten' }).str, 44.5);
  assert.equal(anbefaling({ str: 44, passform: 'stor' }).str, 43.5);
});

test('trang over vristen gir bred passform, samme lengde', () => {
  assert.deepEqual(anbefaling({ str: 44, passform: 'vrist' }), { str: 44, bredde: 'bred' });
});

test('tredjedelsstørrelser rundes til nærmeste halve', () => {
  assert.equal(anbefaling({ str: 42 + 2 / 3, passform: 'passe' }).str, 42.5);
});

test('merkejustering virker mellom merker', () => {
  MERKEJUSTERING.testmerke = 1;
  assert.equal(anbefaling({ merke: 'adidas', str: 44, passform: 'passe' }, 'Testmerke').str, 45);
  delete MERKEJUSTERING.testmerke;
});

test('mangler størrelse gir ingen anbefaling', () => {
  assert.equal(anbefaling({ passform: 'passe' }), null);
});

import { storrelseIMerke, fotlengde, modellAvvik, visEu } from '../src/passform.js';

test('fotlengde fra offisielle tabeller', () => {
  assert.equal(fotlengde('Hoka', 44), 272);
  assert.equal(fotlengde('Hoka', 42 + 2 / 3), 264);
  assert.equal(fotlengde('Nike', 42.5), 261.9);
  assert.equal(fotlengde('Brooks', 44), null);
});

test('Hoka 44 blir Nike 44, og Nike 44 blir Hoka 44', () => {
  assert.equal(storrelseIMerke({ merke: 'Hoka', str: 44, passform: 'passe' }, 'Nike').eu, 44);
  assert.equal(storrelseIMerke({ merke: 'Nike', str: 44, passform: 'passe' }, 'Hoka').eu, 44);
});

test('for små sko gir en størrelse opp i det nye merket', () => {
  const r = storrelseIMerke({ merke: 'Nike', str: 44, passform: 'liten' }, 'Hoka');
  assert.ok(r.eu > 44, `fikk ${r.eu}`);
});

test('Hoka-modeller som er korte gir en halv størrelse opp', () => {
  assert.equal(modellAvvik('Hoka', 'Tecton X 3'), 1);
  assert.equal(modellAvvik('Hoka', 'Clifton 10', 'herre'), 0);
  assert.equal(modellAvvik('Hoka', 'Clifton 10', 'dame'), -1);
  const vanlig = storrelseIMerke({ merke: 'Nike', str: 44, passform: 'passe' }, 'Hoka').eu;
  const tecton = storrelseIMerke({ merke: 'Nike', str: 44, passform: 'passe' }, 'Hoka', { modell: 'Tecton X 3' }).eu;
  assert.ok(tecton > vanlig);
});

test('ukjent merke gir ikke noe svar', () => {
  assert.equal(storrelseIMerke({ merke: 'Brooks', str: 44, passform: 'passe' }, 'Hoka'), null);
});

test('tredjedeler vises som brøk', () => {
  assert.equal(visEu(42 + 2 / 3), '42 2/3');
  assert.equal(visEu(44.5), '44,5');
});

test('Hoka har egen dametabell', () => {
  assert.equal(fotlengde('Hoka', 40, 'dame'), 245);
  assert.equal(fotlengde('Hoka', 40, 'herre'), 247);
  assert.equal(storrelseIMerke({ merke: 'Hoka', str: 40, passform: 'passe' }, 'Hoka', { kjonn: 'dame', modell: 'Clifton 10' }).eu, 39.33);
});

import { storrelseForFot } from '../src/passform.js';
test('målt fotlengde gir størrelse i hvert merke', () => {
  assert.equal(storrelseForFot(272, 'Hoka').eu, 44);
  assert.equal(storrelseForFot(272, 'Nike').eu, 44);
  assert.equal(storrelseForFot(50, 'Hoka'), null);
});

import { breddeForFot } from '../src/passform.js';
test('fotbredde gir riktig bredde hos Hoka', () => {
  assert.equal(breddeForFot('Hoka', 44, 102).bredde, 'normal');
  assert.equal(breddeForFot('Hoka', 44, 108).bredde, 'bred');
  assert.equal(breddeForFot('Hoka', 44, 112).bredde, 'ekstra bred');
  assert.equal(breddeForFot('Hoka', 40, 99, 'dame').bredde, 'bred');
  assert.equal(breddeForFot('Nike', 44, 108), null);
});

test('adidas: offisiell fotlengde, EU 44 er laget for 27,1 cm', async () => {
  const { fotlengde, storrelseForFot, storrelseIMerke } = await import('../src/passform.js');
  assert.equal(fotlengde('adidas', 44), 271);
  assert.equal(storrelseForFot(271, 'adidas').eu, 44);
  // Hoka 44 (272 mm) passer akkurat → adidas 44 (271 mm)
  assert.equal(storrelseIMerke({ merke: 'Hoka', str: 44, passform: 'passe' }, 'adidas').eu, 44);
});

test('Asics holdes utenfor omregneren fordi CM ser ut til å være skolengde', async () => {
  const { fotlengde, storrelseIMerke, MERKER_MED_TABELL } = await import('../src/passform.js');
  assert.equal(MERKER_MED_TABELL.includes('asics'), false);
  assert.equal(fotlengde('asics', 43.5), null);
  assert.equal(storrelseIMerke({ merke: 'Hoka', str: 44, passform: 'passe' }, 'asics'), null);
});

test('New Balance lagres, men er utenfor omregneren', async () => {
  const { MERKER_MED_TABELL, fotlengde } = await import('../src/passform.js');
  assert.equal(MERKER_MED_TABELL.includes('new balance'), false);
  assert.equal(fotlengde('New Balance', 44), null);
});
