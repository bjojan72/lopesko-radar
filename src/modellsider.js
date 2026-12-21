// Lager én side per skomodell i sko/<modell>/index.html, og en oversikt i sko/index.html.
// Hver side viser laveste pris i hver størrelse på tvers av butikker, alle butikkene
// og en prisgraf. Sidene er statiske, så de lastes raskt og kan leses av søkemotorer.
// Kjør: npm run sider   (etter npm run hent)

import { writeFile, mkdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { apneDb } from './db.js';
import { modellNavn, modellNokkel } from './normaliser/modell.js';
import { butikker as alleButikker } from '../config/butikker.js';
import { LANSERT, ADRESSE, HISTORIKK_DAGER } from '../config/side.js';

export function lagModeller(db, { butikker = alleButikker, dager = HISTORIKK_DAGER } = {}) {
  const dato = db.prepare('SELECT MAX(dato) AS d FROM priser').get().d;
  if (!dato) return { dato: null, modeller: [] };
  const navn = Object.fromEntries(butikker.map((b) => [b.id, b.navn]));

  const idag = db.prepare(`
    SELECT v.*, p.pris, p.forpris FROM varer v
    JOIN priser p ON p.vare_id = v.vare_id AND p.dato = ?
    WHERE v.storrelse_eu IS NOT NULL
  `).all(dato);
  const historikk = db.prepare(`
    SELECT v.vare_id, p.dato, p.pris FROM priser p JOIN varer v ON v.vare_id = p.vare_id
    WHERE p.dato >= date(?, '-' || ? || ' days')
  `).all(dato, dager);

  const modeller = new Map();
  const vareTilModell = new Map();
  for (const r of idag) {
    const mNavn = modellNavn(r.tittel, r.merke);
    if (!mNavn) continue;
    const nokkel = modellNokkel(r.merke, mNavn, r.kjonn);
    vareTilModell.set(r.vare_id, nokkel);
    let m = modeller.get(nokkel);
    if (!m) {
      m = { nokkel, merke: r.merke, navn: mNavn, kjonn: r.kjonn, bilde: r.bilde, tilbud: [], historikk: new Map() };
      modeller.set(nokkel, m);
    }
    if (!m.bilde && r.bilde) m.bilde = r.bilde;
    m.tilbud.push({
      butikk: navn[r.butikk] ?? r.butikk, eu: r.storrelse_eu, t: r.storrelse_raa,
      pris: r.pris, forpris: r.forpris, frakt: r.frakt, bredde: r.bredde, lenke: r.lenke,
    });
  }
  // Prisgrafen: laveste pris for modellen hver dag, uansett butikk og størrelse.
  for (const h of historikk) {
    const m = modeller.get(vareTilModell.get(h.vare_id));
    if (!m) continue;
    const før = m.historikk.get(h.dato);
    if (før == null || h.pris < før) m.historikk.set(h.dato, h.pris);
  }

  const ut = [...modeller.values()].map((m) => {
    const storrelser = new Map();
    for (const t of m.tilbud) {
      const s = storrelser.get(t.eu);
      if (!s || t.pris < s.pris) storrelser.set(t.eu, t);
    }
    const perButikk = new Map();
    for (const t of m.tilbud) {
      const b = perButikk.get(t.butikk);
      if (!b || t.pris < b.pris) perButikk.set(t.butikk, { ...t, antall: 0 });
    }
    for (const t of m.tilbud) perButikk.get(t.butikk).antall += 1;
    const priser = m.tilbud.map((t) => t.pris);
    const historikk = [...m.historikk].sort(([a], [b]) => a.localeCompare(b)).map(([d, pris]) => ({ d, pris }));
    return {
      nokkel: m.nokkel, merke: m.merke, navn: m.navn, kjonn: m.kjonn, bilde: m.bilde,
      lavest: Math.min(...priser), hoyest: Math.max(...priser),
      forpris: Math.max(...m.tilbud.map((t) => t.forpris)),
      bred: m.tilbud.some((t) => t.bredde === 'bred'),
      storrelser: [...storrelser.values()].sort((a, b) => a.eu - b.eu),
      butikker: [...perButikk.values()].sort((a, b) => a.pris - b.pris),
      historikk,
      lavestPeriode: historikk.length ? Math.min(...historikk.map((h) => h.pris)) : null,
    };
  }).sort((a, b) => a.merke.localeCompare(b.merke) || a.navn.localeCompare(b.navn));
  return { dato, modeller: ut };
}

export async function skrivSider(db, { mappe = 'sko', ...valg } = {}) {
  const { dato, modeller } = lagModeller(db, valg);
  await rm(mappe, { recursive: true, force: true });
  await mkdir(mappe, { recursive: true });
  for (const m of modeller) {
    await mkdir(`${mappe}/${m.nokkel}`, { recursive: true });
    await writeFile(`${mappe}/${m.nokkel}/index.html`, modellside(m, dato, valg));
  }
  await writeFile(`${mappe}/index.html`, oversikt(modeller, dato, valg));
  return { dato, antall: modeller.length };
}

// ---------- HTML ----------

const kr = (n) => `${n.toLocaleString('nb-NO').replace(/\s/g, '\u00a0')}\u00a0kr`;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const frakt = (f) => (f == null ? '' : `<span class="frakt">${f === 0 ? 'Fri frakt' : `+ ${kr(f)} frakt`}</span>`);
const KJONN = { herre: 'herre', dame: 'dame', barn: 'barn' };
const tittelFor = (m) => `${m.merke} ${m.navn}${KJONN[m.kjonn] ? ` ${KJONN[m.kjonn]}` : ''}`;
const datoTekst = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('nb-NO', { day: 'numeric', month: 'long', year: 'numeric' });

export function modellside(m, dato, { demo = false } = {}) {
  const tittel = tittelFor(m);
  const spart = m.forpris - m.lavest;
  const url = `${ADRESSE}/sko/${m.nokkel}/`;
  const ld = {
    '@context': 'https://schema.org', '@type': 'Product', name: tittel, brand: { '@type': 'Brand', name: m.merke },
    ...(m.bilde ? { image: m.bilde } : {}),
    offers: { '@type': 'AggregateOffer', priceCurrency: 'NOK', lowPrice: m.lavest, highPrice: m.hoyest, offerCount: m.butikker.length },
  };
  return `<!DOCTYPE html>
<html lang="nb">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(tittel)}: laveste pris i din størrelse · Skoop</title>
<meta name="description" content="${esc(`${tittel} fra ${kr(m.lavest)}. Se laveste pris i hver størrelse hos ${m.butikker.length} norske nettbutikker${m.historikk.length > 1 ? ', og hvordan prisen har utviklet seg' : ''}.`)}">
${LANSERT && !demo ? `<link rel="canonical" href="${url}">` : '<meta name="robots" content="noindex, nofollow">'}
${STIL}
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body>
${topp(demo, '../../', `<h1>${esc(tittel)}</h1>
    <p>Fra <b>${kr(m.lavest)}</b>${spart > 0 ? ` · spar opptil ${kr(spart)}` : ''} · ${m.butikker.length} ${m.butikker.length === 1 ? 'butikk' : 'butikker'}</p>`)}
<main class="inn2">
  <section class="boks">
    <h2>Laveste pris i hver størrelse</h2>
    <table class="tabell">
      <thead><tr><th>Str.</th><th>Pris</th><th>Butikk</th><th></th></tr></thead>
      <tbody>${m.storrelser.map((s) => `
        <tr><td class="nr">${esc(s.t)}</td>
          <td><b>${kr(s.pris)}</b>${s.forpris > s.pris ? ` <s>${kr(s.forpris)}</s>` : ''}${s.bredde === 'bred' ? ' <span class="tag">Bred</span>' : ''}${frakt(s.frakt)}</td>
          <td>${esc(s.butikk)}</td>
          <td><a class="til" href="${esc(s.lenke)}" target="_blank" rel="noopener sponsored">Til butikk</a></td></tr>`).join('')}
      </tbody>
    </table>
  </section>
  ${m.historikk.length > 1 ? `<section class="boks">
    <h2>Prisutvikling</h2>
    <p class="liten">Laveste pris hver dag de siste ${m.historikk.length} dagene, uansett størrelse og butikk.${m.lavestPeriode != null && m.lavest <= m.lavestPeriode ? ' <b class="rod">Prisen er den laveste i perioden.</b>' : ''}</p>
    ${graf(m.historikk)}
  </section>` : ''}
  <section class="boks">
    <h2>Butikker</h2>
    <ul class="butikker">${m.butikker.map((b) => `
      <li><span><b>${esc(b.butikk)}</b><br><span class="liten">${b.antall} ${b.antall === 1 ? 'størrelse' : 'størrelser'} på lager${b.frakt == null ? '' : b.frakt === 0 ? ' · fri frakt' : ` · frakt ${kr(b.frakt)}`}</span></span>
        <a class="til" href="${esc(b.lenke)}" target="_blank" rel="noopener sponsored">Fra ${kr(b.pris)}</a></li>`).join('')}
    </ul>
  </section>
  <footer>Prisene er hentet ${datoTekst(dato)} og kan ha endret seg. Lenkene kan være affiliatelenker. Kjøper du noe, kan Skoop få en liten provisjon. Det koster deg ingenting og påvirker aldri rekkefølgen.</footer>
</main>
</body>
</html>
`;
}

export function oversikt(modeller, dato, { demo = false } = {}) {
  const perMerke = new Map();
  for (const m of modeller) perMerke.set(m.merke, [...(perMerke.get(m.merke) ?? []), m]);
  return `<!DOCTYPE html>
<html lang="nb">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Alle løpesko · Skoop</title>
<meta name="description" content="Alle løpeskoene Skoop følger, med laveste pris i dag.">
${LANSERT && !demo ? `<link rel="canonical" href="${ADRESSE}/sko/">` : '<meta name="robots" content="noindex, nofollow">'}
${STIL}
</head>
<body>
${topp(demo, '../', `<h1>Alle løpesko</h1><p>${modeller.length} modeller · priser fra ${datoTekst(dato)}</p>`)}
<main class="inn2">
  ${[...perMerke].map(([merke, liste]) => `<section class="boks">
    <h2>${esc(merke)}</h2>
    <ul class="butikker">${liste.map((m) => `
      <li><a class="modell" href="${m.nokkel}/">${esc(tittelFor(m))}</a><span class="fra">fra <b>${kr(m.lavest)}</b></span></li>`).join('')}
    </ul>
  </section>`).join('\n  ')}
</main>
</body>
</html>
`;
}

// Enkel trappegraf i SVG: ingen skript, virker overalt.
export function graf(punkter) {
  const B = 320, H = 110, P = 8;
  const priser = punkter.map((p) => p.pris);
  const min = Math.min(...priser), max = Math.max(...priser);
  const y = (pris) => max === min ? H / 2 : P + (H - 2 * P) * (1 - (pris - min) / (max - min));
  const x = (i) => (B * i) / Math.max(punkter.length - 1, 1);
  let d = `M0 ${y(priser[0]).toFixed(1)}`;
  priser.forEach((pris, i) => { if (i) d += ` H${x(i).toFixed(1)} V${y(pris).toFixed(1)}`; });
  return `<figure class="graf">
      <svg viewBox="0 0 ${B} ${H}" preserveAspectRatio="none" role="img" aria-label="Prisen gikk fra ${kr(priser[0])} til ${kr(priser.at(-1))}">
        <path d="${d}" fill="none" stroke="var(--bane)" stroke-width="2.5" vector-effect="non-scaling-stroke"/>
      </svg>
      <figcaption><span>${datoTekst(punkter[0].d)}</span><span>Høyest ${kr(max)} · lavest ${kr(min)}</span><span>${datoTekst(punkter.at(-1).d)}</span></figcaption>
    </figure>`;
}

function topp(demo, rot, innhold) {
  return `<header class="bane">
  <svg class="linjer" viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">
    <g fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.6">
      <path d="M-10 60 C 140 60, 260 80, 420 150"/><path d="M-10 90 C 140 90, 250 110, 420 185"/>
      <path d="M-10 120 C 140 120, 240 140, 420 220"/><path d="M-10 150 C 140 150, 230 170, 420 255"/>
    </g>
  </svg>
  <div class="inn">
    <div class="topplinje"><a class="logo" href="${rot}">Skoop</a>
      <span class="lenker">${demo ? '<span class="demo">Eksempeldata</span>' : ''}<a href="${rot}sok/">Søk i din størrelse</a></span></div>
    ${innhold}
  </div>
</header>`;
}

const STIL = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;800&family=Barlow:wght@400;500;600&display=swap" rel="stylesheet">
<style>
  :root {
    color-scheme: light dark;
    --bane: #C9432A; --bane-mork: #A63520;
    --bg: light-dark(#F3F1EC, #121315); --kort: light-dark(#FFFFFF, #1C1E21);
    --ink: light-dark(#16181D, #F1F0EC); --soft: light-dark(#5B5F66, #A7AAB0);
    --linje: light-dark(#E2DFD8, #2C2F33);
    --tall: "Barlow Condensed", "Arial Narrow", sans-serif;
  }
  * { box-sizing: border-box; min-width: 0; }
  body { margin: 0; background: var(--bg); color: var(--ink); font: 16px/1.5 Barlow, system-ui, sans-serif; overflow-x: clip; }
  a { color: inherit; }
  .bane { background: var(--bane); color: #fff; position: relative; overflow: hidden; }
  .bane svg.linjer { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
  .bane .inn { position: relative; max-width: 900px; margin: 0 auto; padding: 14px 16px 22px; }
  .topplinje { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
  .logo { font: 800 24px/1 var(--tall); text-decoration: none; }
  .lenker { display: flex; gap: 12px; align-items: center; font-weight: 600; font-size: 14px; }
  .demo { background: #fff; color: var(--bane-mork); padding: 5px 9px; border-radius: 4px; font-size: 13px; }
  .bane h1 { font: 800 clamp(32px, 8vw, 52px)/1.02 var(--tall); margin: 22px 0 6px; }
  .bane p { margin: 0; opacity: .95; }
  .inn2 { max-width: 900px; margin: 0 auto; padding: 12px 16px 0; }
  .boks { background: var(--kort); border-radius: 6px; padding: 16px; margin-bottom: 12px; }
  .boks h2 { font: 800 24px/1.1 var(--tall); margin: 0 0 10px; }
  .liten { color: var(--soft); font-size: 14px; margin: 0 0 10px; }
  .rod { color: var(--bane); }
  .tabell { width: 100%; border-collapse: collapse; font-size: 15px; }
  .tabell th { text-align: left; color: var(--soft); font-weight: 600; font-size: 13px; padding: 0 6px 6px 0; }
  .tabell td { border-top: 1px solid var(--linje); padding: 9px 6px 9px 0; vertical-align: middle; }
  .tabell .nr { font: 800 20px/1 var(--tall); white-space: nowrap; }
  .tabell s { color: var(--soft); font-size: 13px; }
  .frakt { display: block; color: var(--soft); font-size: 12px; }
  .tag { font-size: 12px; font-weight: 600; color: var(--bane); }
  .til { display: inline-block; white-space: nowrap; background: var(--ink); color: var(--kort); text-decoration: none;
    font: 800 15px/1 var(--tall); padding: 8px 10px; border-radius: 3px; }
  .til:focus-visible, a:focus-visible { outline: 3px solid var(--bane); outline-offset: 2px; }
  .butikker { list-style: none; margin: 0; padding: 0; }
  .butikker li { display: flex; justify-content: space-between; align-items: center; gap: 10px; border-top: 1px solid var(--linje); padding: 10px 0; }
  .butikker li:first-child { border-top: 0; }
  .modell { font-weight: 600; }
  .fra { white-space: nowrap; color: var(--soft); }
  .fra b { color: var(--ink); font: 800 18px/1 var(--tall); }
  .graf { margin: 0; }
  .graf svg { width: 100%; height: 110px; display: block; background: linear-gradient(var(--linje) 1px, transparent 1px) 0 0 / 100% 25%; }
  .graf figcaption { display: flex; justify-content: space-between; gap: 8px; color: var(--soft); font-size: 12px; margin-top: 6px; flex-wrap: wrap; }
  footer { color: var(--soft); font-size: 13px; padding: 4px 2px 40px; max-width: 70ch; }
</style>`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!alleButikker.length) {
    console.log('Ingen feeds er satt opp ennå. Modellsidene beholder eksempeldataene.');
  } else {
    const { antall, dato } = await skrivSider(apneDb());
    console.log(`${antall} modellsider skrevet til sko/ (${dato})`);
  }
}
