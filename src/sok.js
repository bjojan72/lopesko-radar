// Finner billigste løpesko i dine størrelser, sortert etter kroner spart.
// Kjør: npm run sok -- 43 44 --kjonn herre [--bredde bred]

import { fileURLToPath } from 'node:url';
import { apneDb } from './db.js';
import { passer } from './normaliser/storrelse.js';

export function sok(db, { storrelser, kjonn, bredde, dato, dager = 30 }) {
  const dagensDato = dato ?? db.prepare('SELECT MAX(dato) AS d FROM priser').get().d;
  if (!dagensDato) return [];

  const rader = db.prepare(`
    SELECT v.*, p.pris, p.forpris,
      (SELECT MIN(p2.pris) FROM priser p2
        WHERE p2.vare_id = v.vare_id AND p2.dato >= date(?, '-' || ? || ' days')) AS laveste_periode,
      (SELECT p3.pris FROM priser p3
        WHERE p3.vare_id = v.vare_id AND p3.dato < ? ORDER BY p3.dato DESC LIMIT 1) AS forrige_pris
    FROM varer v JOIN priser p ON p.vare_id = v.vare_id AND p.dato = ?
  `).all(dagensDato, dager, dagensDato, dagensDato);

  // Én linje per modell og butikk, med størrelsene som passer.
  const grupper = new Map();
  for (const r of rader) {
    if (!passer(r.storrelse_eu, storrelser)) continue;
    if (kjonn && r.kjonn !== kjonn && r.kjonn !== 'unisex' && r.kjonn !== 'ukjent') continue;
    if (bredde && r.bredde !== bredde) continue;

    const g = grupper.get(r.gruppe);
    if (!g || r.pris < g.pris) {
      grupper.set(r.gruppe, {
        tittel: r.tittel,
        merke: r.merke,
        butikk: r.butikk,
        bredde: r.bredde,
        pris: r.pris,
        forpris: r.forpris,
        spart: r.forpris - r.pris,
        prosent: r.forpris > r.pris ? Math.round((1 - r.pris / r.forpris) * 100) : 0,
        lavestPaaLenge: r.pris <= r.laveste_periode,
        prisenFalt: r.forrige_pris != null && r.pris < r.forrige_pris,
        storrelser: [...(g?.storrelser ?? []), r.storrelse_raa],
        lenke: r.lenke,
        bilde: r.bilde,
      });
    } else {
      g.storrelser.push(r.storrelse_raa);
    }
  }

  return [...grupper.values()].sort((a, b) => b.spart - a.spart || a.pris - b.pris);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const flagg = (navn) => { const i = args.indexOf(`--${navn}`); return i >= 0 ? args[i + 1] : undefined; };
  const storrelser = args.filter((a, i) => /^\d/.test(a) && !args[i - 1]?.startsWith('--')).map(Number);
  if (!storrelser.length) {
    console.log('Bruk: npm run sok -- 43 44 --kjonn herre [--bredde bred]');
    process.exit(1);
  }
  const treff = sok(apneDb(), { storrelser, kjonn: flagg('kjonn'), bredde: flagg('bredde') });
  console.log(`${treff.length} treff i ${storrelser.join(', ')}, størst besparelse først\n`);
  for (const t of treff.slice(0, 20)) {
    const merker = [t.lavestPaaLenge && 'lavest på 30 dager', t.prisenFalt && 'prisen falt', t.bredde !== 'normal' && t.bredde]
      .filter(Boolean).join(' · ');
    console.log(`${String(t.pris).padStart(6)} kr  (${t.forpris} kr, spar ${t.spart} kr, ${t.prosent} %)  ${t.tittel}`);
    console.log(`          ${t.butikk} · str ${t.storrelser.join(' / ')}${merker ? ' · ' + merker : ''}`);
  }
}
