// «Har du denne skoen?» på modellsiden. Løperen sier selv hvordan skoen sitter, helt frivillig.
// Svaret lagres bare i nettleseren (skoop:sitter) og brukes til å vise riktig størrelse øverst på siden.
// Ingenting sendes noe sted.
import { storrelserFor, visEu } from '/src/passform.js';

const boks = document.getElementById('sitter');
const hoved = document.querySelector('main[data-slug]');
if (boks && hoved) {
  const slug = hoved.dataset.slug, liste = storrelserFor(hoved.dataset.merke, hoved.dataset.kjonn);
  const SVAR = [['liten', 'For liten'], ['passe', 'Passe'], ['stor', 'For stor']];
  const les = () => { try { return JSON.parse(localStorage.getItem('skoop:sitter')) || {}; } catch { return {}; } };
  const skriv = (alle) => { try { localStorage.setItem('skoop:sitter', JSON.stringify(alle)); } catch {} dispatchEvent(new Event('skoop:sitter')); };
  let apen = false, str = null;

  function tegn() {
    const mitt = les()[slug];
    if (mitt) { apen = true; str = mitt.str; }
    if (!apen) {
      boks.innerHTML = `<h2>Har du denne skoen?</h2><p>Si hvordan den sitter, så viser vi riktig størrelse for deg.</p>
        <button type="button" class="sitter-apne">Ja, jeg har den</button>`;
      boks.querySelector('.sitter-apne').onclick = () => { apen = true; tegn(); boks.querySelector('select').focus(); };
    } else {
      boks.innerHTML = `<h2>Har du denne skoen?</h2>
        <label for="sitter-str">Hvilken størrelse har du?</label>
        <select id="sitter-str"><option value="">Velg størrelse</option>${liste.map((s) => `<option value="${s}"${str === s ? ' selected' : ''}>${visEu(s)}</option>`).join('')}</select>
        <label id="sitter-lbl">Hvordan sitter den?</label>
        <div class="sitter-valg" role="group" aria-labelledby="sitter-lbl">${SVAR.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${mitt?.svar === v}"${str ? '' : ' disabled'}>${t}</button>`).join('')}</div>
        ${mitt ? `<p class="takk">Takk. Størrelsen din øverst på siden bygger nå på svaret ditt.</p>
          <p style="margin:6px 0 0"><button type="button" class="fjern">Fjern svaret</button></p>` : ''}
        <p style="margin:12px 0 0;font-size:14px">Svaret lagres bare i nettleseren din.</p>`;
      boks.querySelector('select').onchange = (e) => {
        str = Number(e.target.value) || null;
        if (mitt && str) skriv({ ...les(), [slug]: { ...mitt, str } }); else if (mitt) { const a = les(); delete a[slug]; skriv(a); }
        tegn();
      };
      boks.querySelectorAll('.sitter-valg button').forEach((b) => b.onclick = () => { skriv({ ...les(), [slug]: { str, svar: b.dataset.v } }); tegn(); });
      const fjern = boks.querySelector('.fjern');
      if (fjern) fjern.onclick = () => { const a = les(); delete a[slug]; skriv(a); apen = false; str = null; tegn(); };
    }
    boks.hidden = false;
  }
  tegn();
}
