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
