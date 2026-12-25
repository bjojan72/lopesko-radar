import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gjettFormat, feltIJson, feltIXml } from '../src/feeds/format.js';
import { sjekkFeed } from '../src/feedsjekk.js';
import { besteTilbud, varselEpost } from '../src/varsel/logikk.js';

test('formatet gjettes fra innholdet', () => {
  assert.equal(gjettFormat(readFileSync('test/fixtures/eksempel-a.xml', 'utf8')), 'google-xml');
  assert.equal(gjettFormat(readFileSync('test/fixtures/adtraction.csv', 'utf8')), 'csv');
  assert.equal(gjettFormat('  {"products":[]}'), 'json');
  assert.equal(gjettFormat('<?xml version="1.0"?><result><products/></result>'), 'xml');
});

test('ukjente formater listes felt for felt', () => {
  const j = feltIJson({ products: [{ name: 'A', offers: [{ price: 1 }] }, { name: 'B', offers: [{ price: 2 }, { price: 3 }] }] });
  assert.equal(j.get('products[].name').antall, 2);
  assert.equal(j.get('products[].offers[].price').antall, 3);
  const x = feltIXml('<r><p id="1"><n>A</n><d><![CDATA[x < y]]></d></p><p id="2"><n>B</n></p></r>');
  assert.equal(x.get('r.p.n').antall, 2);
  assert.equal(x.get('r.p@id').antall, 2);
  assert.equal(x.get('r.p.d').antall, 1);
  assert.equal(sjekkFeed('{"products":[{"name":"A"}]}').trengerLeser, true);
});

test('feedsjekken teller løpesko og viser størrelser den ikke forstår', () => {
  const r = sjekkFeed(readFileSync('test/fixtures/adtraction.csv', 'utf8'));
  assert.equal(r.format, 'csv');
  assert.ok(r.kolonner.some((k) => k.felt === 'TrackingUrl'));
  assert.ok(r.lopesko >= 1);
  assert.ok(r.medEu <= r.lopesko);
  assert.ok(!r.manglerFelt.includes('pris'));
});

test('varsel om butikk som forbyr e-postlenker peker til Skoop, ikke til butikken', () => {
  const tilbud = [{ side: 'm', tittel: 'M', butikker: [{ navn: 'B', lenke: 'https://butikk.example/x', epost: false, str: [{ eu: 44, t: '44', pris: 900 }] }] }];
  const best = besteTilbud(tilbud, 'm', 44);
  assert.equal(best.epostLenke, false);
  const e = varselEpost({ varsel: { terskel: 1000 }, tilbud: best, avmeld: 'https://skooper.no/av', side: 'https://skooper.no/sko/m/' });
  assert.ok(!e.tekst.includes('butikk.example') && !e.html.includes('butikk.example'));
  assert.ok(e.html.includes('Se tilbudet hos Skoop') && e.tekst.includes('https://skooper.no/sko/m/'));
});
