# Prisvarsel

Brukeren velger størrelse og makspris på en modellside og får e-post når prisen er der.

## Slik henger det sammen

1. Nattjobben i GitHub Actions henter feedene og publiserer `sok/tilbud.json` på skooper.no.
2. Varseltjenesten (`varseltjeneste/worker.js`, en Cloudflare Worker) henter `tilbud.json` hver morgen,
   sjekker alle bekreftede varsler i databasen (Cloudflare D1) og sender e-post via Brevo.
3. Skjemaet på modellsidene sender til varseltjenesten. Er `VARSEL_API` i `config/side.js` tom,
   sier skjemaet at prisvarsel kommer snart.

Logikken ligger i `src/varsel/logikk.js` og testes i Node (`test/varsel.test.js`).
Varseltjenesten sender aldri varsler på eksempeldata.

## Personvern

- Bare e-postadressen er personopplysning. Den lagres aldri i repoet.
- Dobbel bekreftelse: varselet er av til brukeren trykker på lenken i e-posten.
- Ubekreftede varsler slettes etter sju dager. «Stopp varselet» sletter raden med en gang.
- Maks 10 varsler per e-postadresse.
- Personvernerklæringen ligger på `/personvern/`. Kontaktadresse må på plass før lansering.

## Oppsett (gjøres sammen, steg for steg, når vi nærmer oss lansering)

1. Cloudflare-konto (gratis). Lag D1-databasen `skoop-varsel` og kjør `varseltjeneste/schema.sql`.
   Velg Europa som plassering.
2. Brevo-konto (gratis opptil 300 e-poster per dag). Verifiser avsender `varsel@skooper.no`
   med DNS-linjene Brevo gir (SPF, DKIM, DMARC) hos Domeneshop.
3. Lim inn database-ID i `varseltjeneste/wrangler.toml`, og legg Brevo-nøkkelen inn som hemmelighet
   (`npx wrangler secret put BREVO_KEY`), aldri i en fil.
4. Publiser workeren (`npx wrangler deploy` i `varseltjeneste/`), og sett adressen i `API` i wrangler.toml
   og i `VARSEL_API` i `config/side.js`.
5. Test med egen e-post før lansering.

## Hvor ofte prisene sjekkes

Nå: én gang i natt (04:17) og varsler kl 06:30. Butikkenes feeds oppdateres som regel én gang i døgnet,
så det holder til lansering. Når vi ser at feedene oppdateres oftere, eller rundt Black Friday og salg,
kan nattjobben gå flere ganger i døgnet (cron i `.github/workflows/hent.yml`) og varseltjenesten rett etter.
