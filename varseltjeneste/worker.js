// Varseltjenesten for Skoop. Kjører som Cloudflare Worker med en D1-database.
//
//   POST /api/varsel            lagrer et nytt varsel (ubekreftet) og sender bekreftelse på e-post
//   GET  /api/bekreft?t=TOKEN   slår på varselet
//   GET  /api/avmeld?t=TOKEN    sletter varselet for godt
//   hver morgen (cron)          henter sok/tilbud.json fra skooper.no og sender varsler
//
// Logikken ligger i src/varsel/logikk.js og testes i Node. Denne filen er bare limet
// mellom databasen, e-posttjenesten (Brevo) og logikken.

import { sjekkVarsler, sjekkSkjema, bekreftEpost, varselEpost, MAKS_VARSLER_PER_EPOST } from '../src/varsel/logikk.js';

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const cors = {
      'access-control-allow-origin': env.SIDE,
      'access-control-allow-methods': 'POST, OPTIONS',
      'access-control-allow-headers': 'content-type',
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    try {
      if (url.pathname === '/api/varsel' && req.method === 'POST') return await nyttVarsel(req, env, url, cors);
      if (url.pathname === '/api/bekreft') return await bekreft(url, env);
      if (url.pathname === '/api/avmeld') return await avmeld(url, env);
      return new Response('Ikke funnet', { status: 404 });
    } catch (feil) {
      console.error(feil);
      return json({ feil: 'Noe gikk galt. Prøv igjen litt senere.' }, 500, cors);
    }
  },

  async scheduled(_hendelse, env) {
    await kjorVarsler(env);
  },
};

async function nyttVarsel(req, env, url, cors) {
  const inn = await req.json().catch(() => ({}));
  const feil = sjekkSkjema(inn);
  if (feil) return json({ feil }, 400, cors);
  const epost = String(inn.epost).trim().toLowerCase();
  const { antall } = await env.DB.prepare('SELECT COUNT(*) AS antall FROM varsler WHERE epost = ?').bind(epost).first();
  if (antall >= MAKS_VARSLER_PER_EPOST) return json({ feil: `Du kan ha opptil ${MAKS_VARSLER_PER_EPOST} varsler.` }, 400, cors);

  const token = crypto.randomUUID() + crypto.randomUUID().slice(0, 8);
  const tittel = String(inn.tittel ?? inn.modell).slice(0, 120);
  await env.DB.prepare(`INSERT INTO varsler (id, epost, modell, tittel, storrelse, terskel, med_frakt, token, opprettet)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`)
    .bind(crypto.randomUUID(), epost, inn.modell, tittel, Number(inn.storrelse), Number(inn.terskel), inn.medFrakt ? 1 : 0, token).run();

  const lenke = `${url.origin}/api/bekreft?t=${token}`;
  await sendEpost(env, epost, bekreftEpost({ tittel, storrelse: inn.storrelse, terskel: Number(inn.terskel), lenke }));
  return json({ ok: true }, 200, cors);
}

async function bekreft(url, env) {
  const r = await env.DB.prepare('UPDATE varsler SET bekreftet = 1 WHERE token = ?').bind(url.searchParams.get('t') ?? '').run();
  return Response.redirect(`${env.SIDE}/varsel/${r.meta.changes ? 'bekreftet' : 'ukjent'}/`, 302);
}

async function avmeld(url, env) {
  await env.DB.prepare('DELETE FROM varsler WHERE token = ?').bind(url.searchParams.get('t') ?? '').run();
  return Response.redirect(`${env.SIDE}/varsel/avmeldt/`, 302);
}

export async function kjorVarsler(env, hentTilbud = () => fetch(`${env.SIDE}/sok/tilbud.json`).then((r) => r.json())) {
  // Ubekreftede varsler eldre enn sju dager slettes, slik personvernerklæringen lover.
  await env.DB.prepare("DELETE FROM varsler WHERE bekreftet = 0 AND opprettet < datetime('now', '-7 days')").run();
  const data = await hentTilbud();
  if (data.demo) return { sendt: 0, demo: true }; // aldri varsle på eksempeldata
  const { results } = await env.DB.prepare('SELECT * FROM varsler WHERE bekreftet = 1').all();
  const varsler = results.map((r) => ({ ...r, medFrakt: Boolean(r.med_frakt), under: Boolean(r.under) }));
  const { send, oppdater } = sjekkVarsler(varsler, data.tilbud);
  const api = env.API; // adressen til denne workeren, settes i wrangler.toml
  for (const { varsel, tilbud } of send) {
    await sendEpost(env, varsel.epost, varselEpost({
      varsel, tilbud, avmeld: `${api}/api/avmeld?t=${varsel.token}`, side: `${env.SIDE}/sko/${varsel.modell}/`,
    }));
  }
  for (const { id, under } of oppdater) {
    await env.DB.prepare(`UPDATE varsler SET under = ?${under ? ", sist_varslet = datetime('now')" : ''} WHERE id = ?`).bind(under ? 1 : 0, id).run();
  }
  return { sendt: send.length };
}

async function sendEpost(env, til, { emne, tekst, html }) {
  if (!env.BREVO_KEY) { console.log(`(ingen BREVO_KEY) ville sendt «${emne}» til ${til}`); return; }
  const svar = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': env.BREVO_KEY, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ sender: { email: env.AVSENDER, name: env.AVSENDER_NAVN }, to: [{ email: til }], subject: emne, textContent: tekst, htmlContent: html }),
  });
  if (!svar.ok) throw new Error(`Brevo svarte ${svar.status}`);
}

function json(data, status, headers) {
  return new Response(JSON.stringify(data), { status, headers: { ...headers, 'content-type': 'application/json; charset=utf-8' } });
}
