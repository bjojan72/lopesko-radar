# Skoop

Domene: skooper.no (registrert 20. desember 2026). Navnet er Skoop overalt. Kodelageret heter bjojan72/skoop (het lopesko-radar frem til 23. desember 2026, GitHub videresender den gamle kodelageradressen, men den gamle sideadressen bjojan72.github.io/lopesko-radar gir 404, så ingen ekstern profil må peke dit).

Prissammenligning for løpesko i din størrelse. Eier: Jan Rune. Navnet er Skoop. Alt innhold og all kommunikasjon er på norsk.

## Kodeord: «Skoop videre»
Skriver Jan Rune «Skoop videre», eller starter en ny samtale uten annen beskjed, gjør du dette uten å spørre:
1. Les `docs/OVERLEVERING.md` og `docs/PLAN.md`.
2. Les Notion-siden «Skoop | Overlevering (privat)» hvis Notion er koblet til.
3. Kjør `npm test`.
4. Svar med tre korte linjer: hva som er ferdig, hva som er neste steg, og ett spørsmål om han vil at du starter på det.
Når noe større er ferdig, oppdaterer du `docs/OVERLEVERING.md` uten å bli bedt om det.

## Arbeidsflyt
- `npm test` etter hver endring. Ingen avhengigheter, bare Node 22.5 eller nyere.
- `npm run hent` og `npm run sok -- 44 --kjonn herre` for å prøve hele flyten.
- `npm run demo` bygger søkedata og sidene i `sko/` fra eksempeldata. Rediger aldri `sko/` for hånd.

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

## Sikkerhet før store endringer
Ingenting som ikke kan angres, skal gjøres uten at Jan Rune har sagt ja til akkurat det.

Før en handling utenfor repoet (kontoer, kanaler, søknader, domene, DNS, e-post, sletting, alt som sendes ut):
1. Sjekk i leverandørens egen dokumentasjon eller i skjermbildet om det kan endres eller angres etterpå. Vet vi ikke, si «jeg vet ikke» og finn ut først.
2. Si rett ut hva som blir låst eller ikke kan angres, for eksempel «navnet kan aldri endres».
3. Vis nøyaktig hva som skal fylles inn, og vent på ja før det sendes.
Eksempel på hvorfor: Adtraction-kanalens navn og adresse kan ikke endres etter at den er opprettet.

Før store endringer på nettsiden (ny forside, ny navigasjon, flytting av sider, endret lagring i nettleseren):
1. `npm run sikring -- <kort-navn>` skriver commit-en vi kan gå tilbake til i `docs/SIKRING.md`, og stopper hvis testene feiler.
2. Bygg endringen, kjør `npm test`, ta skjermbilde på 390 px og vis Jan Rune før publisering.
3. Publiser bare etter ja. Angres med `git revert --no-edit <commit>..HEAD` og push.
Lagrede valg i nettleseren (størrelse, passform) skal aldri slettes av en endring. Nye felter legges til ved siden av de gamle.

Aldri lenker til skooper.no eller private prosjekter som Jan Rune kan komme til å åpne på jobben, uten tydelig merking «mobildata eller hjemme».

## Ny butikkfeed

Last ned feeden til en fil utenfor kodelageret og kjør `npm run feedsjekk -- <fil>`. Den viser format, kolonner, antall løpesko og størrelser vi ikke forstår. Ukjent format (JSON eller annen XML) listes felt for felt, og trenger en ny leser i `src/feeds`. Butikker med `epostLenker: false` i `config/butikker.js` får aldri direkte lenke i prisvarsel på e-post.
