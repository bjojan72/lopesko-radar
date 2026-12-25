// Prisvarsel: ren logikk uten database eller nettverk, så den kan testes i Node
// og brukes av varseltjenesten (varseltjeneste/worker.js) uten endringer.
//
// Et varsel er { modell, storrelse, terskel, medFrakt, under }.
// «under» husker om vi allerede har varslet: brukeren får ikke samme varsel hver natt,
// bare på nytt når prisen først har vært over terskelen og så faller under igjen.

import { passer } from '../normaliser/storrelse.js';

export const MAKS_VARSLER_PER_EPOST = 10;

// Beste tilbud for én modell i én størrelse, på tvers av butikkene i tilbud.json.
export function besteTilbud(tilbud, modell, storrelse, medFrakt = false) {
  const sko = tilbud.find((t) => t.side === modell);
  if (!sko) return null;
  let best = null;
  for (const b of sko.butikker ?? []) {
    for (const s of b.str) {
      if (!passer(s.eu, [storrelse])) continue;
      const total = s.pris + (medFrakt ? (s.frakt ?? 0) : 0);
      if (!best || total < best.total) {
        best = { total, pris: s.pris, frakt: s.frakt ?? null, butikk: b.navn, lenke: s.lenke ?? b.lenke, str: s.t, tittel: sko.tittel, epostLenke: b.epost !== false };
      }
    }
  }
  return best;
}

// Går gjennom alle bekreftede varsler mot nattens priser.
// Returnerer hvem som skal få e-post, og hvilke varsler som må oppdatere «under».
export function sjekkVarsler(varsler, tilbud) {
  const send = [];
  const oppdater = [];
  for (const v of varsler) {
    const best = besteTilbud(tilbud, v.modell, v.storrelse, v.medFrakt);
    const erUnder = Boolean(best && best.total <= v.terskel);
    if (erUnder && !v.under) send.push({ varsel: v, tilbud: best });
    if (erUnder !== Boolean(v.under)) oppdater.push({ id: v.id, under: erUnder });
  }
  return { send, oppdater };
}

// Kontroll av det brukeren sender inn fra skjemaet. Returnerer feilmelding eller null.
export function sjekkSkjema({ epost, modell, storrelse, terskel, samtykke }) {
  if (!samtykke) return 'Du må godta at vi lagrer e-postadressen din.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(epost ?? '')) || String(epost).length > 200) return 'Sjekk e-postadressen.';
  if (!/^[a-z0-9-]{3,120}$/.test(String(modell ?? ''))) return 'Ukjent skomodell.';
  const s = Number(storrelse);
  if (!(s >= 30 && s <= 52)) return 'Velg en størrelse mellom 30 og 52.';
  const t = Number(terskel);
  if (!(Number.isInteger(t) && t >= 100 && t <= 20000)) return 'Skriv en pris mellom 100 og 20 000 kroner.';
  return null;
}

// ---------- E-postene ----------

const kr = (n) => `${Number(n).toLocaleString('nb-NO')} kr`;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function bekreftEpost({ tittel, storrelse, terskel, lenke }) {
  return {
    emne: `Bekreft prisvarselet for ${tittel}`,
    tekst: `Hei!\n\nDu har bedt Skoop si fra når ${tittel} i størrelse ${storrelse} koster ${kr(terskel)} eller mindre.\n\nBekreft varselet her:\n${lenke}\n\nHar du ikke bedt om dette, kan du se bort fra e-posten. Da sletter vi adressen etter sju dager.\n\nSkoop`,
    html: `<p>Hei!</p><p>Du har bedt Skoop si fra når <b>${esc(tittel)}</b> i størrelse ${esc(storrelse)} koster <b>${kr(terskel)}</b> eller mindre.</p>
<p><a href="${esc(lenke)}" style="display:inline-block;background:#C9432A;color:#fff;padding:12px 18px;border-radius:4px;text-decoration:none;font-weight:600">Bekreft prisvarselet</a></p>
<p style="color:#5B5F66;font-size:13px">Har du ikke bedt om dette, kan du se bort fra e-posten. Da sletter vi adressen etter sju dager.</p><p>Skoop</p>`,
  };
}

export function varselEpost({ varsel, tilbud, avmeld, side }) {
  // Noen butikker forbyr lenker i e-post. Da går knappen til Skoop sin side, og kunden går videre derfra.
  const direkte = tilbud.epostLenke !== false;
  const mal = direkte ? tilbud.lenke : side;
  const knapp = direkte ? 'Til butikken' : 'Se tilbudet hos Skoop';
  const frakt = varsel.medFrakt ? (tilbud.frakt === 0 ? ', fri frakt' : tilbud.frakt ? `, inkludert ${kr(tilbud.frakt)} frakt` : ', frakt ukjent') : '';
  return {
    emne: `${tilbud.tittel} i ${tilbud.str}: ${kr(tilbud.total)}`,
    tekst: `Hei!\n\n${tilbud.tittel} i størrelse ${tilbud.str} koster nå ${kr(tilbud.total)}${frakt} hos ${tilbud.butikk}. Varselet ditt var ${kr(varsel.terskel)}.\n\n${direkte ? `Til butikken:\n${tilbud.lenke}\n\nAlle butikker og prisutvikling:\n${side}` : `Se tilbudet og alle butikker hos Skoop:\n${side}`}\n\nPrisen kan endre seg raskt. Du får ikke nytt varsel før prisen har vært over ${kr(varsel.terskel)} og falt igjen.\n\nStopp dette varselet:\n${avmeld}\n\nSkoop`,
    html: `<p>Hei!</p><p><b>${esc(tilbud.tittel)}</b> i størrelse ${esc(tilbud.str)} koster nå <b>${kr(tilbud.total)}</b>${esc(frakt)} hos ${esc(tilbud.butikk)}. Varselet ditt var ${kr(varsel.terskel)}.</p>
<p><a href="${esc(mal)}" style="display:inline-block;background:#16181D;color:#fff;padding:12px 18px;border-radius:4px;text-decoration:none;font-weight:600">${knapp}</a></p>
${direkte ? `<p><a href="${esc(side)}">Se alle butikker og prisutviklingen</a></p>` : ''}
<p style="color:#5B5F66;font-size:13px">Prisen kan endre seg raskt. Du får ikke nytt varsel før prisen har vært over ${kr(varsel.terskel)} og falt igjen.<br><a href="${esc(avmeld)}">Stopp dette varselet</a></p><p>Skoop</p>`,
  };
}
