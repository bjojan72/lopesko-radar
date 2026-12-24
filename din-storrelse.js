// Viser brukerens egen størrelse øverst på modellsiden, regnet fra skoen de la inn på forsiden eller i søket.
// Leser bare det som ligger lagret i nettleseren. Ingenting sendes noe sted.
import { storrelseIMerke, storrelseForFot, storrelserFor, storrelseFraSvar, MERKER_MED_TABELL, MERKENAVN, visEu, visStr } from '/src/passform.js';

const boks = document.getElementById('din');
const hoved = document.querySelector('main[data-merke]');
if (boks && hoved) { const tegn = () => {
  document.querySelectorAll('tr.din-rad').forEach((tr) => tr.classList.remove('din-rad'));
  document.querySelectorAll('.din-merke').forEach((x) => x.remove());
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const merke = hoved.dataset.merke, kjonn = hoved.dataset.kjonn, navn = MERKENAVN[hoved.dataset.merke] || hoved.dataset.navn;
  let valg = {};
  try { valg = JSON.parse(localStorage.getItem('skoop:valg')) || {}; } catch {}
  const sko = valg.minSko?.merke && valg.minSko?.str ? valg.minSko : null;
  const rader = [...document.querySelectorAll('tr[data-eu]')].map((tr) => ({ tr, eu: Number(tr.dataset.eu), t: tr.dataset.t, pris: tr.dataset.pris, butikk: tr.dataset.butikk, frakt: tr.dataset.frakt, lenke: tr.querySelector('a.til')?.href }));
  const harTabell = MERKER_MED_TABELL.includes(merke);

  let r = null, grunn = '', etikett = `Din størrelse i ${navn}`;
  // Har løperen selv sagt hvordan akkurat denne skoen sitter, er det det beste vi vet.
  let sitter = null;
  try { sitter = (JSON.parse(localStorage.getItem('skoop:sitter')) || {})[hoved.dataset.slug] || null; } catch {}
  if (sitter) {
    const eu = storrelseFraSvar(sitter, storrelserFor(merke, kjonn));
    if (eu) {
      r = { eu }; etikett = 'Din størrelse i denne skoen';
      grunn = `Du har sagt at denne skoen i ${visEu(sitter.str)} ${{ liten: 'er for liten', stor: 'er for stor' }[sitter.svar] || 'passer'}.`;
    }
  }
  if (!r && harTabell && valg.fotCm) { r = storrelseForFot(valg.fotCm * 10, merke, { kjonn }); grunn = `Regnet fra foten din på ${valg.fotCm.toLocaleString('nb-NO')} cm.`; }
  if (!r && harTabell && sko) {
    r = storrelseIMerke(sko, merke, { kjonn });
    const pass = { liten: 'er litt for liten', stor: 'er litt for stor' }[sko.passform] || 'passer';
    grunn = `Regnet fra ${MERKENAVN[sko.merke.toLowerCase()] || sko.merke} ${visStr(sko.str)}, som du sa ${pass}.`;
  }
  if (!r && Array.isArray(valg.str) && valg.str.length === 1 && !sko && !valg.fotCm) { r = { eu: Number(valg.str[0]) }; grunn = 'Størrelsen du valgte i søket.'; etikett = `Størrelsen du søkte på, i ${navn}`; }

  const endre = sitter && r ? '<a href="#sitter">Endre</a>' : '<a href="/">Endre</a>';
  if (!r && sko && !harTabell) {
    boks.innerHTML = `<p class="din-liten"><b>Vi har ikke størrelsestabellen til ${esc(navn)} ennå,</b> så vi kan ikke regne ut størrelsen din her. Velg størrelse i listen under.</p>`;
  } else if (!r) {
    boks.innerHTML = `<p class="din-etikett">Usikker på størrelsen i ${esc(navn)}?</p><p class="din-liten">Si hvilken løpesko du har i dag, så regner vi ut størrelsen din og viser den øverst her.</p><a class="din-knapp lys" href="/">Finn størrelsen min</a>`;
  } else {
    const ca = r.anslag ? '<small>ca.</small> ' : '', str = visEu(r.eu);
    const treff = rader.find((x) => Math.abs(x.eu - r.eu) < 0.05);
    if (treff) {
      treff.tr.classList.add('din-rad');
      treff.tr.querySelector('.nr').insertAdjacentHTML('beforeend', '<span class="din-merke">Din</span>');
      const frakt = treff.frakt === '' ? '' : treff.frakt === '0' ? ' · fri frakt' : ` · + ${esc(treff.frakt)} kr frakt`;
      boks.innerHTML = `<p class="din-etikett">${esc(etikett)}</p>
        <div class="din-linje"><span class="din-str">${ca}${esc(str)}</span><span class="din-pris"><b>${Number(treff.pris).toLocaleString('nb-NO')} kr</b><small>${esc(treff.butikk)}${frakt}</small></span></div>
        <a class="din-knapp" href="${esc(treff.lenke)}" target="_blank" rel="noopener sponsored">Til butikk</a>
        <p class="din-liten">${esc(grunn)}${r.anslag ? ' «ca.» betyr at svaret kan avvike med en halv størrelse.' : ''} ${endre}</p>`;
    } else {
      const under = rader.filter((x) => x.eu < r.eu).pop(), over = rader.find((x) => x.eu > r.eu);
      const valgknapp = (x) => (x ? `<a class="din-knapp lys" href="#str-${esc(x.tr.id.slice(4))}">${esc(x.t)} · ${Number(x.pris).toLocaleString('nb-NO')} kr</a>` : '');
      boks.innerHTML = `<p class="din-etikett">${esc(etikett)}</p>
        <div class="din-linje"><span class="din-str">${ca}${esc(str)}</span><span class="din-pris"><b>Ikke på lager</b><small>hos butikkene vi følger</small></span></div>
        ${under || over ? `<p class="din-liten">Nærmeste størrelser på lager:</p><div class="din-valg">${valgknapp(under)}${valgknapp(over)}</div>` : ''}
        <p class="din-liten">${esc(grunn)} ${endre}</p>`;
    }
  }
  boks.hidden = false;
}; tegn(); addEventListener('skoop:sitter', tegn); }
