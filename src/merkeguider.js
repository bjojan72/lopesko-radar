// Bygger en størrelsesguide per merke i guide/storrelse/<merke>/ fra de samme tabellene som omregneren bruker.
// Kjør: npm run merkeguider. Sidene skal aldri redigeres for hånd.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { FOTLENGDE } from '../data/fotlengde.js';
import { MERKER_MED_TABELL, MERKENAVN, storrelseIMerke, visEu } from './passform.js';

const ROT = new URL('../', import.meta.url);
const ADRESSE = 'https://skooper.no';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cm = (mm) => (mm / 10).toLocaleString('nb-NO', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const slug = (m) => m.replace(/ /g, '-');
const rader = (tabell) => Object.entries(tabell).map(([eu, mm]) => [Number(eu), mm]).sort((a, b) => a[0] - b[0]);
const genitiv = (navn) => (/s$/i.test(navn) ? `${navn}'` : `${navn}s`);

// Topplinjen og bunnteksten hentes fra en eksisterende guide, så alle guidene ser like ut.
const mal = await readFile(new URL('guide/bred-fot/index.html', ROT), 'utf8');
const topp = mal.slice(mal.indexOf('<div class="toppbar'), mal.indexOf('<main class="inn">'));
const bunn = mal.slice(mal.indexOf('<footer>'), mal.indexOf('</footer>') + '</footer>'.length).replaceAll('href="../../', 'href="/');

function hode({ tittel, beskrivelse, sti, brod }) {
  const url = `${ADRESSE}/guide/storrelse/${sti}`;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: tittel, description: beskrivelse, inLanguage: 'nb', mainEntityOfPage: url,
      image: `${ADRESSE}/delebilde.png`, author: { '@type': 'Organization', name: 'Skoop' },
      publisher: { '@type': 'Organization', name: 'Skoop', logo: { '@type': 'ImageObject', url: `${ADRESSE}/ikon-180.png` } } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: brod.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
  ];
  return `<!DOCTYPE html>
<html lang="nb">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="canonical" href="${url}">
<title>${esc(tittel)} · Skoop</title>
<meta name="description" content="${esc(beskrivelse)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;800&family=Barlow:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/guide/guide.css">
<style>
.rull { overflow-x: auto; margin: 8px 0 20px; }
.tabell { border-collapse: collapse; width: 100%; max-width: 520px; font-variant-numeric: tabular-nums; }
.tabell th, .tabell td { text-align: left; padding: 9px 12px; border-bottom: 1px solid var(--linje); white-space: nowrap; }
.tabell th { font-weight: 600; color: var(--soft); font-size: 15px; }
.tabell td:first-child { font: 800 20px/1 var(--tall); }
.merkevalg { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0 24px; padding: 0; list-style: none; }
.merkevalg a { display: inline-flex; align-items: center; min-height: 44px; padding: 0 14px; border-radius: 12px; background: var(--kort); border: 1.5px solid var(--linje); color: var(--ink); font-weight: 600; text-decoration: none; }
.merkevalg a[aria-current] { background: light-dark(#E4F1EE, #17352F); border: 2px solid light-dark(#1F7A6B, #4CC3AC); color: light-dark(#155C50, #7FDCC8); }
.kildelinje { color: var(--soft); font-size: 15px; }
</style>
<script src="/popup.js"></script>
<link rel="stylesheet" href="/topp.css">
<link rel="icon" href="/ikon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/ikon-180.png">
<meta name="theme-color" content="#C9432A">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Skoop">
<meta property="og:locale" content="nb_NO">
<meta property="og:title" content="${esc(tittel)} · Skoop">
<meta property="og:description" content="${esc(beskrivelse)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ADRESSE}/delebilde.png">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
${topp}`;
}

const merkevalg = (aktiv) => `<ul class="merkevalg" aria-label="Velg merke">${MERKER_MED_TABELL.map((m) => `<li><a href="/guide/storrelse/${slug(m)}/"${m === aktiv ? ' aria-current="page"' : ''}>${esc(MERKENAVN[m])}</a></li>`).join('')}</ul>`;
const teaser = (h, t) => `<aside class="teaser stor skjul-innebygd"><div><h2>${h}</h2><p>${t}</p></div><div class="tk"><a class="tknapp" href="/">Finn størrelsen min</a><a class="tlenke" href="/sok/">Se priser i søket</a></div></aside>`;

function merkeside(m) {
  const t = FOTLENGDE[m], navn = MERKENAVN[m], herre = rader(t.mm);
  const dame = t.dame ? rader(t.dame) : null;
  const likDame = !t.bareHerre && !dame;
  // Tre størrelser merket faktisk lager, nærmest 40, 42 og 44.
  const prover = [...new Set([40, 42, 44].map((mal) => herre.reduce((b, x) => (Math.abs(x[0] - mal) < Math.abs(b[0] - mal) ? x : b))[0]))];
  const andre = MERKER_MED_TABELL.filter((x) => x !== m);
  const sammenlign = andre.map((x) => [x, prover.map((eu) => storrelseIMerke({ merke: m, str: eu, passform: 'passe' }, x, { kjonn: 'herre' }))]);
  const ca = (r) => (r ? `${r.anslag ? 'ca. ' : ''}${visEu(r.eu)}` : 'mangler');
  const tabell = (liste) => `<div class="rull"><table class="tabell"><tr><th>EU-størrelse</th><th>${t.anslag ? 'Laget for fot, ca.' : 'Laget for fot'}</th></tr>${liste.map(([eu, mm]) => `<tr><td>${esc(visEu(eu))}</td><td>${cm(mm)} cm</td></tr>`).join('')}</table></div>`;
  const tittel = `${navn} størrelsesguide for løpesko`;
  const beskrivelse = `Hvilken størrelse skal du ha i ${navn}? Se hvilken fotlengde hver ${navn}-størrelse er laget for, og hva størrelsen din tilsvarer i ${andre.length} andre merker.`;
  return `${hode({ tittel, beskrivelse, sti: `${slug(m)}/`, brod: [['Skoop', `${ADRESSE}/`], ['Guider', `${ADRESSE}/guide/`], ['Størrelsesguider', `${ADRESSE}/guide/storrelse/`], [navn, `${ADRESSE}/guide/storrelse/${slug(m)}/`]] })}
<main class="inn">
<h1>${esc(navn)} størrelsesguide</h1>
<p class="ingress">En 44 er ikke en 44 i alle merker. Her ser du hvilken fot hver ${esc(navn)}-størrelse er laget for, og hva størrelsen din tilsvarer i andre merker.</p>
<a class="teaser skjul-innebygd" href="/"><span><b>Har du en sko som passer?</b> Si hvilken, så regner vi ut størrelsen din i ${esc(navn)}.</span><i>→</i></a>

<h2>${esc(genitiv(navn))} størrelser og fotlengde${t.bareHerre ? ', herre' : ''}</h2>
${t.anslag
    ? `<p>${esc(navn)} oppgir ikke selv hvilken fotlengde hver størrelse er laget for. Tallene under er <b>vårt anslag</b>, regnet fra ${esc(genitiv(navn))} egne amerikanske størrelser. De kan avvike med en halv størrelse.</p>`
    : `<p>${esc(navn)} oppgir selv hvilken fotlengde hver størrelse er laget for. Mål foten din, og velg størrelsen som ligger nærmest.</p>`}
${tabell(herre)}
<p class="kildelinje">Kilde: ${esc(t.kilde)}. <a href="/guide/mal-foten/">Slik måler du foten</a>.</p>
${dame ? `<h2>Dame</h2>\n<p>Damemodellene har egen tabell hos ${esc(navn)}:</p>\n${tabell(dame)}` : ''}
${likDame ? `<p>Tabellen gjelder både herre og dame. ${esc(navn)} bruker samme EU-størrelser og fotlengder for begge.</p>` : ''}
${t.bareHerre ? `<p>Vi har foreløpig bare herretabellen til ${esc(navn)}. Damestørrelsene legger vi inn når vi har dem fra merket selv.</p>` : ''}

<h2>${esc(navn)} mot andre merker</h2>
<p>Passer ${esc(navn)} i størrelsen øverst, er dette størrelsen som ligger nærmest i de andre merkene.${sammenlign.some(([, r]) => r.some((x) => x?.anslag)) ? ' «ca.» betyr at tallet er et anslag.' : ''}</p>
<div class="rull"><table class="tabell"><tr><th>${esc(navn)}</th>${prover.map((eu) => `<th>${esc(visEu(eu))}</th>`).join('')}</tr>
${sammenlign.map(([x, r]) => `<tr><td style="font:600 16px Barlow,sans-serif">${esc(MERKENAVN[x])}</td>${r.map((y) => `<td>${esc(ca(y))}</td>`).join('')}</tr>`).join('\n')}</table></div>
<p>Tabellen forutsetter at skoen din passer akkurat. Er den litt for liten eller litt for stor, regner <a href="/">størrelsesverktøyet</a> med det.</p>

<h2>Tre råd før du bestiller</h2>
<ul>
  <li>Gå ut fra en løpesko du allerede har og vet passer. Det treffer bedre enn å måle foten alene.</li>
  <li>Klemmer skoen på sidene, trenger du bredere passform, ikke større størrelse. Se <a href="/guide/bred-fot/">Løpesko for bred fot</a>.</li>
  <li>To modeller i samme merke og størrelse kan sitte ulikt. Prøv skoene inne først, så kan de returneres.</li>
</ul>

<h2>Andre merker</h2>
${merkevalg(m)}
${teaser(`Finn størrelsen din i ${esc(navn)}`, 'Si hvilken sko du har i dag og hvordan den passer. Skoop regner om og viser laveste pris i din størrelse.')}
${bunn}
</main>
</body>
</html>
`;
}

function oversikt() {
  const tittel = 'Størrelsesguider for løpesko, merke for merke';
  const beskrivelse = `Størrelsesguider for ${MERKER_MED_TABELL.length} løpeskomerker. Se hvilken fotlengde hver størrelse er laget for, og hva størrelsen din tilsvarer i andre merker.`;
  return `${hode({ tittel, beskrivelse, sti: '', brod: [['Skoop', `${ADRESSE}/`], ['Guider', `${ADRESSE}/guide/`], ['Størrelsesguider', `${ADRESSE}/guide/storrelse/`]] })}
<main class="inn">
<h1>Størrelsesguider</h1>
<p class="ingress">Løpesko fra ulike merker er ikke like store, selv med samme nummer. Velg merket ditt og se hva størrelsen betyr.</p>
<a class="teaser skjul-innebygd" href="/"><span><b>Raskeste vei:</b> si hvilken sko du har, så regner vi ut resten.</span><i>→</i></a>
<div class="kort">
${MERKER_MED_TABELL.map((m) => `  <a href="${slug(m)}/"><b>${esc(MERKENAVN[m])} størrelsesguide</b><span>${FOTLENGDE[m].anslag ? 'Anslått fotlengde per størrelse' : 'Offisiell fotlengde per størrelse'}, og størrelsen din i andre merker.</span></a>`).join('\n')}
</div>
${teaser('Finn størrelsen din', 'Si hvilken sko du har i dag og hvordan den passer. Skoop regner om og viser laveste pris i din størrelse.')}
${bunn}
</main>
</body>
</html>
`;
}

await mkdir(new URL('guide/storrelse/', ROT), { recursive: true });
await writeFile(new URL('guide/storrelse/index.html', ROT), oversikt());
for (const m of MERKER_MED_TABELL) {
  await mkdir(new URL(`guide/storrelse/${slug(m)}/`, ROT), { recursive: true });
  await writeFile(new URL(`guide/storrelse/${slug(m)}/index.html`, ROT), merkeside(m));
}
console.log(`Størrelsesguider: ${MERKER_MED_TABELL.length} merker til guide/storrelse/`);
