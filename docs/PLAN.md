# Plan

## Fase 1: Motoren (nå)
- [x] Lese Google Shopping XML og CSV
- [x] Kjenne igjen løpesko, bredde, kjønn og merke
- [x] EU størrelser, også 42 2/3
- [x] Pris per dag og søk sortert etter kroner spart
- [ ] Publisherkonto hos Awin og Adtraction
- [ ] Fem ekte butikker inn i `config/butikker.js`
- [ ] Kjøre i en uke og se hva som feiler

## Fase 2: Siden
- [x] Søkeside i sok/ med eksempeldata (npm run demo), valg lagres i nettleseren
- Enkel side: velg størrelse, se treff, trykk videre til butikken
- Størrelser lagres bare i nettleseren, ingen konto
- GitHub Actions kjører `npm run hent` hver natt
- US og UK størrelser via merkenes egne tabeller

## Fase 3: Prishistorikk og varsler
- «Lavest på 30 dager» og «Prisen falt» på kortene (motoren har det allerede)
- Følg en vare og få varsel når prisen faller

## Fase 4: Ut til folk
- Løpeklubben og Strava, sider per merke for Google
- Mål klikk videre til butikk

## Senere
- Idé: kosttilskudd og sportsernæring for løpere (MM Sports NO har feed). Ikke før løpeskoene virker.
- «Skoene mine» fra Strava for å følge prisen på favorittmodellene

## Navn (20. desember 2026)
- Favoritt: **Skoop** (sko + scoop, uttales «skup»). Valgt 20. desember 2026, og sidene er oppdatert.
- skoop.no er registrert av et annet firma og ikke i bruk. Tilbud om kjøp er sendt, venter på svar.
- Reserve: skoopet.no var ledig hos Domeneshop. skooper.no er kjøpt (ordre 1204108) (verbet «skooper inn tilbud»).

## Senere: KI-agenten «Skoop»
En agent på siden eller i en app som heter Skoop, og som svarer på vanlig språk:
«finn en stabil løpesko i 44 under 1 500 kr», «si fra når Clifton 10 faller under 1 200 kr i min størrelse»,
«hva ligner på skoene jeg har nå, men bredere?». Vent til vi har ekte priser, prishistorikk og trafikk, fordi hvert spørsmål koster penger.

## Retning: løping er nisjen (20. desember 2026)

Vi lanserer med løpesko, fordi størrelsesfilteret og rabatten i kroner er der vi slår de brede prisjegerne. Løping er nisjen hele veien. Utvidelser i rekkefølge når skosiden har trafikk:

1. Løpeklær (samme størrelseslogikk, nye ordlister).
2. Løpeutstyr: klokker, hodelykter, vester, broddsko.
3. Sportsernæring, kosttilskudd og vitaminer for løpere. Krever egne regler i ordlistene, og ingen helsepåstander på siden.

Navnet tåler dette: Skoop skooper inn alt en løper trenger. Mottoet nevner drømmeskoene og kan byttes når klær kommer.
