# Skoop

Tidligere arbeidsnavn: Løpesko radar. Domene: skooper.no (registrert 20. desember 2026). Repoet heter fortsatt lopesko-radar.

Prissammenligning for løpesko i din størrelse. Eier: Jan Rune. Navnet er Skoop. Alt innhold og all kommunikasjon er på norsk.

## Arbeidsflyt
- `npm test` etter hver endring. Ingen avhengigheter, bare Node 22.5 eller nyere.
- `npm run hent` og `npm run sok -- 44 --kjonn herre` for å prøve hele flyten.

## Regler
- Feed URL med nøkler ligger i miljøvariabler, aldri i koden eller i git.
- Ordlister og alias hører hjemme i `data/ordlister.js`, ikke i koden.
- En størrelse vi ikke forstår blir `null`. Vi gjetter aldri.
- En butikk som feiler skal aldri stoppe de andre.
- Respekter robots.txt og bruk feeds før skraping.
- Planen ligger i `docs/PLAN.md`. Hold fase 1 smal.

## Design
- Eget uttrykk fra løpebanen: banerød #C9432A, hvite banelinjer, Barlow Condensed til tall og titler, Barlow til tekst.
- Størrelser vises som startnummer, treff som en resultatliste med plassering.
- Kopier aldri utseendet til andre tjenester (for eksempel Ånden på norwaydeals.no). Like enkelt, men vårt eget.
- Lys og mørk modus, test på 390 px bredde før publisering.
