import { test } from 'node:test';
import assert from 'node:assert/strict';
import { anbefaling, MERKEJUSTERING, plagerFor, PLAGER, LENGDE } from '../src/passform.js';

test('sko som passer gir samme størrelse', () => {
  assert.deepEqual(anbefaling({ merke: 'adidas', str: 44, passform: 'passe' }), { str: 44, bredde: '', rad: [] });
});

test('for små eller for store flytter en halv størrelse', () => {
  assert.equal(anbefaling({ str: 44, passform: 'liten' }).str, 44.5);
  assert.equal(anbefaling({ str: 44, passform: 'stor' }).str, 43.5);
});

test('trang over vristen gir bred passform, samme lengde', () => {
  { const a = anbefaling({ str: 44, passform: 'vrist' }); assert.deepEqual([a.str, a.bredde], [44, 'bred']); }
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
  assert.equal(fotlengde('Saucony', 44), null);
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
  assert.equal(storrelseIMerke({ merke: 'Saucony', str: 44, passform: 'passe' }, 'Hoka'), null);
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

test('Asics: anslag fra US-størrelsen, ikke fra CM-kolonnen', async () => {
  const { fotlengde, storrelseIMerke } = await import('../src/passform.js');
  // Asics 43,5 er US 9,5, som etter Brannock er laget for 26,7 cm (CM-kolonnen sier 27,5).
  assert.equal(fotlengde('asics', 43.5), 266.7);
  const adidas = storrelseIMerke({ merke: 'Asics', str: 43.5, passform: 'passe' }, 'adidas');
  assert.ok(Math.abs(adidas.eu - (43 + 1 / 3)) < 0.01); // ikke 44 2/3, som CM mot heel-toe ville gitt
  assert.equal(adidas.anslag, true);
  assert.equal(storrelseIMerke({ merke: 'Hoka', str: 44, passform: 'passe' }, 'asics').anslag, true);
  assert.equal(storrelseIMerke({ merke: 'Hoka', str: 44, passform: 'passe' }, 'adidas').anslag, false);
  // Ingen dametabell for Asics ennå, så vi gjetter ikke.
  assert.equal(storrelseIMerke({ merke: 'Hoka', str: 40, passform: 'passe' }, 'asics', { kjonn: 'dame' }), null);
});

test('New Balance: anslag fra US-størrelsen for herre og dame', async () => {
  const { fotlengde, storrelseIMerke } = await import('../src/passform.js');
  assert.equal(fotlengde('New Balance', 42.5), 262.5); // US 9
  assert.equal(fotlengde('New Balance', 40, 'dame'), 245.5); // dame US 8,5 = herre US 7
  const r = storrelseIMerke({ merke: 'Hoka', str: 44, passform: 'passe' }, 'new balance');
  assert.equal(r.eu, 44); // Hoka 44 er 272 mm, New Balance US 10 er 270,9 mm
  assert.equal(r.anslag, true);
});

test('Plager: endrer aldri størrelsen, og bare trangt foran eller over vristen gir bred passform', () => {
  const sko = { merke: 'Asics', str: 43.5, passform: 'passe' };
  for (const [id] of PLAGER) assert.equal(anbefaling({ ...sko, plager: [id] }).str, 43.5);
  assert.equal(anbefaling({ ...sko, plager: ['ta'] }).bredde, '');
  assert.equal(anbefaling({ ...sko, plager: ['foran'] }).bredde, 'bred');
  assert.equal(anbefaling({ ...sko, plager: ['ta', 'hael'] }).rad.length, 2);
  assert.match(anbefaling({ ...sko, plager: ['ta'] }).rad[0].rad, /romsligere tåboks/);
  assert.equal(anbefaling(sko).rad.length, 0);
});

test('Plager: gammelt lagret valg «vrist» gir fortsatt bred passform', () => {
  assert.equal(anbefaling({ str: 44, passform: 'vrist' }).bredde, 'bred');
  assert.deepEqual(plagerFor({ passform: 'vrist' }).map(([id]) => id), ['vrist']);
  assert.equal(LENGDE.length, 3);
});

test('Støtte: stabile og nøytrale modeller kjennes igjen, ukjente gjettes ikke', async () => {
  const { stotteFor, STOTTE_FOR_STEG } = await import('../src/data/modeller.js');
  assert.equal(stotteFor('ASICS Gel-Kayano 32 herre'), 'stabil');
  assert.equal(stotteFor('Brooks Glycerin GTS 22 dame'), 'stabil');
  assert.equal(stotteFor('Brooks Glycerin 22 dame'), 'noytral');
  assert.equal(stotteFor('HOKA Clifton 10 herre'), 'noytral');
  assert.equal(stotteFor('Ukjent Modell 3'), null);
  assert.deepEqual(STOTTE_FOR_STEG, { under: 'noytral', noytral: 'noytral', over: 'stabil' });
});

test('Flere sko: merker med offisiell fotlengde styrer, anslag teller bare alene', async () => {
  const { storrelseIMerke, fotFraSko } = await import('../src/passform.js');
  const asics = { merke: 'Asics', str: 43.5, passform: 'passe' };
  // Alene gir Asics et anslag som havner en halv størrelse lavt.
  assert.equal(storrelseIMerke(asics, 'hoka').anslag, true);
  // Med en adidas 44 som også passer, er det adidas-tabellen som bestemmer.
  const to = { ...asics, flere: [{ merke: 'adidas', str: 44, passform: 'passe' }] };
  assert.deepEqual(fotFraSko(to), { mm: 271, anslag: false, antall: 2 });
  assert.equal(storrelseIMerke(to, 'hoka').eu, 44);
  assert.equal(storrelseIMerke(to, 'hoka').anslag, false);
  assert.equal(storrelseIMerke(to, 'nike').eu, 44);
  // To sikre sko gir snittet, og en sko som er litt for liten trekker opp.
  const snitt = fotFraSko({ merke: 'adidas', str: 44, passform: 'passe', flere: [{ merke: 'Hoka', str: 44, passform: 'passe' }] });
  assert.equal(snitt.mm, 271.5);
  assert.ok(fotFraSko({ merke: 'adidas', str: 44, passform: 'liten' }).mm > 271);
});

test('Forsiden beholder bekreftelsen for Google Search Console', async () => {
  const { readFile } = await import('node:fs/promises');
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  // Fjernes denne linjen, mister Skoop eierskapet i Search Console.
  assert.match(html, /<meta name="google-site-verification" content="[\w-]{20,}">/);
});

test('Brooks og Altra: anslag fra merkenes egne US-størrelser, herre og dame', () => {
  for (const merke of ['Brooks', 'Altra']) {
    const r = storrelseIMerke({ merke, str: 44, passform: 'passe' }, 'adidas', { kjonn: 'herre' });
    assert.equal(r.eu, 44);
    assert.equal(r.anslag, true);
    // EU-nummeret er et lengdemål: herre 40 og dame 40 er laget for samme fot, selv om US-tallene er ulike.
    assert.equal(fotlengde(merke, 40, 'dame'), fotlengde(merke, 40, 'herre'));
  }
  assert.equal(storrelseIMerke({ merke: 'adidas', str: 40, passform: 'passe' }, 'Brooks', { kjonn: 'herre' }).eu, 40);
});

test('Mizuno, Puma og Salomon fra merkenes egne tabeller', () => {
  // Mizuno 43 er US 10, samme fot som adidas 44.
  const m = storrelseIMerke({ merke: 'Mizuno', str: 43, passform: 'passe' }, 'adidas', { kjonn: 'herre' });
  assert.equal(m.eu, 44);
  assert.equal(m.anslag, true);
  // Mizuno har ingen 43,5. Da gjetter vi ikke.
  assert.equal(fotlengde('Mizuno', 43.5, 'herre'), null);
  // Salomon oppgir fotlengde selv: 44 er laget for 27,5 cm.
  assert.equal(fotlengde('Salomon', 44), 275);
  assert.equal(storrelseIMerke({ merke: 'adidas', str: 44, passform: 'passe' }, 'Salomon').anslag, false);
  assert.equal(fotlengde('Puma', 44, 'dame'), null);
});

test('Størrelsesguidene bygges for alle merker med tabell', async () => {
  const { readFile } = await import('node:fs/promises');
  const { MERKER_MED_TABELL } = await import('../src/passform.js');
  for (const m of MERKER_MED_TABELL) {
    const html = await readFile(new URL(`../guide/storrelse/${m.replace(/ /g, '-')}/index.html`, import.meta.url), 'utf8');
    assert.match(html, /størrelsesguide/);
    assert.match(html, /rel="canonical"/);
  }
});

test('Underlag og bruk kommer fra katalogen, og ukjente modeller får ingen merking', async () => {
  const { egenskaperFor, UNDERLAG, BRUK } = await import('../src/data/modeller.js');
  assert.deepEqual(egenskaperFor('HOKA Speedgoat 6 GTX herre').underlag, ['sti', 'fjell']);
  assert.ok(egenskaperFor('ASICS Novablast 5 dame').bruk.includes('tempo'));
  assert.equal(egenskaperFor('Ukjent Modell 3 herre'), null);
  const u = new Set(UNDERLAG.map(([v]) => v)), b = new Set(BRUK.map(([v]) => v));
  for (const tittel of ['HOKA Clifton 10', 'Saucony Endorphin Speed 5', 'Nike Vomero 18', 'New Balance Fresh Foam X 880 v15']) {
    const e = egenskaperFor(tittel);
    assert.ok(e.underlag.every((x) => u.has(x)) && e.bruk.every((x) => b.has(x)), tittel);
  }
});

test('Eget svar om en sko gir samme størrelse, ett trinn opp eller ett trinn ned', async () => {
  const { storrelserFor, storrelseFraSvar } = await import('../src/passform.js');
  const adidas = storrelserFor('adidas', 'herre');
  assert.ok(adidas.includes(44) && adidas.some((x) => Math.abs(x - 44.67) < 0.05));
  assert.equal(storrelseFraSvar({ str: 44, svar: 'passe' }, adidas), 44);
  assert.ok(Math.abs(storrelseFraSvar({ str: 44, svar: 'liten' }, adidas) - 44.67) < 0.05);
  assert.ok(Math.abs(storrelseFraSvar({ str: 44, svar: 'stor' }, adidas) - 43.33) < 0.05);
  assert.deepEqual(storrelserFor('ukjent merke').slice(0, 3), [35, 35.5, 36]);
  assert.equal(storrelseFraSvar({ str: 12, svar: 'passe' }, adidas), null);
});

test('Merkets egen beskrivelse går foran, og lengste modellnavn vinner', async () => {
  const { egenskaperFor, katalograd, UNDERLAG, BRUK } = await import('../src/data/modeller.js');
  const { MODELLKATALOG } = await import('../data/modellkatalog.js');
  assert.equal(katalograd('Nike Pegasus 42 herre').modell, 'Pegasus 42');
  assert.equal(katalograd('Nike Pegasus 41 dame').modell.startsWith('Pegasus'), true);
  assert.equal(katalograd('Ukjent Modell 3 herre'), null);
  assert.deepEqual(egenskaperFor('HOKA Speedgoat 6 GTX herre').underlag, ['sti', 'fjell']);
  const u = new Set(UNDERLAG.map(([v]) => v)), b = new Set(BRUK.map(([v]) => v));
  for (const r of MODELLKATALOG) {
    assert.ok(r.kilde.startsWith('https://'), r.modell);
    assert.ok(r.underlag.every((x) => u.has(x)) && r.bruk.every((x) => b.has(x)), r.modell);
    assert.equal(katalograd(`${r.merke} ${r.modell} herre`).modell, r.modell);
  }
});
