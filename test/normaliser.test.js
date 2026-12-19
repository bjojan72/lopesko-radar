import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tolkStorrelse, passer } from '../src/normaliser/storrelse.js';
import { erLopesko, finnBredde, finnKjonn, normaliserMerke, tilKroner } from '../src/normaliser/vare.js';

test('størrelser i EU format blir tall', () => {
  assert.equal(tolkStorrelse('44').eu, 44);
  assert.equal(tolkStorrelse('44,5').eu, 44.5);
  assert.equal(tolkStorrelse('EU 44').eu, 44);
  assert.equal(tolkStorrelse('42 2/3').eu, 42.67);
  assert.equal(tolkStorrelse('43⅓').eu, 43.33);
});

test('US, UK og tull blir ukjent i stedet for en gjetning', () => {
  assert.equal(tolkStorrelse('US 10').eu, null);
  assert.equal(tolkStorrelse('UK 9.5').eu, null);
  assert.equal(tolkStorrelse('M').eu, null);
  assert.equal(tolkStorrelse('').eu, null);
});

test('en tredjedels slingring rundt valgt størrelse', () => {
  assert.ok(passer(43.67, [44]));
  assert.ok(passer(44.33, [44]));
  assert.ok(!passer(44.5, [44]));
  assert.ok(!passer(null, [44]));
});

test('løpesko kjennes igjen, sokker gjør ikke', () => {
  assert.ok(erLopesko('hoka clifton 9 herre'));
  assert.ok(erLopesko('sko > løpesko'));
  assert.ok(!erLopesko('pegasus løpesokker 3-pk'));
  assert.ok(!erLopesko('vintersko med pigger'));
});

test('bredde gjettes fra navnet', () => {
  assert.equal(finnBredde('Gel-Nimbus 26 Wide Herre'), 'bred');
  assert.equal(finnBredde('Fresh Foam 1080 2E'), 'bred');
  assert.equal(finnBredde('Clifton 9'), 'normal');
  assert.equal(finnBredde('Widesole Trainer'), 'normal');
});

test('kjønn og merke ryddes', () => {
  assert.equal(finnKjonn('male', ''), 'herre');
  assert.equal(finnKjonn('', "women's ghost 16"), 'dame');
  assert.equal(normaliserMerke('Hoka One One'), 'HOKA');
  assert.equal(normaliserMerke('adidas Performance'), 'adidas');
});

test('priser i ulike format blir hele kroner', () => {
  assert.equal(tilKroner('1299.00 NOK'), 1299);
  assert.equal(tilKroner('1299,50'), 1300);
  assert.equal(tilKroner('kr 2 399'), 2399);
  assert.equal(tilKroner(''), null);
});
