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

import { readFileSync } from 'node:fs';
import { lesCsv } from '../src/feeds/csv.js';
import { normaliserVare } from '../src/normaliser/vare.js';

test('Adtraction feed (format fra Sportshopen NO) leses riktig', () => {
  const varer = lesCsv(readFileSync('test/fixtures/adtraction.csv', 'utf8'));
  assert.equal(varer.length, 2, 'utsolgt størrelse (Instock=no) hoppes over');

  const clifton = normaliserVare(varer[1], { id: 'ad' });
  assert.equal(clifton.pris, 1499);
  assert.equal(clifton.forpris, 2199);
  assert.equal(clifton.merke, 'HOKA');
  assert.equal(clifton.storrelseEu, 44);
  assert.equal(clifton.kjonn, 'herre', 'kjønn fra kategorien slår feltet «unisex»');
  assert.ok(clifton.erLopesko);
  assert.equal(clifton.lenke, 'https://spor.eksempel.no/t?x=1', 'sporingslenken brukes når den finnes');

  const barnesko = normaliserVare(varer[0], { id: 'ad' });
  assert.equal(barnesko.storrelseEu, null, 'amerikanske barnestørrelser som 11C gjettes ikke');
  assert.equal(barnesko.kjonn, 'barn');
  assert.ok(!barnesko.erLopesko);
});

test('Løpeshop: size_system avgjør om størrelsen er EU', () => {
  const eu = normaliserVare({ id: '1', tittel: 'ASICS Novablast 5', storrelse: '44', storrelsessystem: 'EU', pris: '1999' }, { id: 'l' });
  const us = normaliserVare({ id: '2', tittel: 'ASICS Novablast 5', storrelse: '10', storrelsessystem: 'US', pris: '1999' }, { id: 'l' });
  assert.equal(eu.storrelseEu, 44);
  assert.equal(us.storrelseEu, null);
  assert.equal(us.storrelseRaa, 'US 10');
  assert.equal(finnKjonn('female', 'lipati tee'), 'dame');
  assert.equal(finnKjonn('male', 'lipati tee'), 'herre');
  assert.ok(erLopesko('sko - løbesko - herre'));
});

test('Icebug: UK størrelser gjøres om med merkets tabell', () => {
  const v = (storrelse, system) => normaliserVare({ id: 'x', tittel: 'Icebug Pytho 6', merke: 'Icebug', storrelse, storrelsessystem: system, pris: '1799' }, { id: 'i' });
  assert.equal(v('9.5').storrelseEu, 44);
  assert.equal(v('9.5').storrelseRaa, '44 (UK 9.5)');
  assert.equal(v('5.5').storrelseEu, 39, 'tabellen hopper fra 38 til 39');
  assert.equal(v('13').storrelseEu, 48);
  assert.equal(v('UK 10').storrelseEu, 45);
  assert.equal(v('44').storrelseEu, 44, 'EU størrelser rører vi ikke');
  assert.equal(v('9', 'US').storrelseEu, null, 'tabellen gjelder UK, ikke US');
  assert.equal(v('12.5').storrelseEu, null, 'finnes ikke i tabellen, gjettes ikke');
  const annet = normaliserVare({ id: 'y', tittel: 'Ukjent sko', merke: 'Annet', storrelse: '9.5', pris: '1' }, { id: 'i' });
  assert.equal(annet.storrelseEu, null, 'merker uten tabell gjettes ikke');
});
