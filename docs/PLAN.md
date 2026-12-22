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
- Følg en vare og få varsel når prisen faller (se «Prisvarsel» under)
- [x] Egen side per skomodell i sko/<modell>/ med laveste pris per størrelse, prisgraf og alle butikker, laget hver natt (`npm run eksport` lager både søkedata og sider). Samme sko fra flere butikker slås sammen med `src/normaliser/modell.js`.
- [x] Søkelisten viser én rad per modell, med laveste pris på tvers av butikker.

## Fase 4: Ut til folk
- Lanseringsdagen: fjern `<meta name="robots" content="noindex, nofollow">` fra index.html og sett `LANSERT = true` i config/side.js, så modellsidene kan indekseres. Søkesiden skal fortsatt ha noindex.
- Løpeklubben og Strava, sider per merke for Google
- Mål klikk videre til butikk

## Senere
- Idé: kosttilskudd og sportsernæring for løpere (MM Sports NO har feed). Ikke før løpeskoene virker.
- «Skoene mine» fra Strava for å følge prisen på favorittmodellene

## Navn (20. desember 2026)
- Favoritt: **Skoop** (sko + scoop, uttales «skup»). Valgt 20. desember 2026, og sidene er oppdatert.
- Adressen er skooper.no (verbet «skooper inn tilbud»).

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

## Prisvarsel (ønsket 20. desember 2026)

Status 21. desember: koden er ferdig og testet (skjema på modellsidene, varseltjeneste, e-poster, personvernside). Gjenstår: kontoer hos Cloudflare og Brevo, se docs/PRISVARSEL.md.


Brukeren velger merke, modell, størrelse og en terskel («under 1 200 kr»), og får e-post når en butikk har skoen i den størrelsen under terskelen.

- Kontrollen kjøres i den nattlige jobben, rett etter at prisene er hentet. Ett varsel per treff, ikke nytt varsel før prisen har vært over terskelen igjen.
- E-postadresser er personopplysninger: de skal aldri ligge i repoet. De lagres i en liten database utenfor GitHub (for eksempel Cloudflare D1 eller Supabase, begge har gratisnivå).
- Utsending via en europeisk e-posttjeneste med gratisnivå (for eksempel Brevo), avsender på skooper.no.
- Krav: dobbel bekreftelse av e-post, avmeldingslenke i hver e-post, personvernerklæring på siden, sletting av varsler som er avmeldt.
- Varselet lenker rett til butikken med sporingslenke, så varsler er også den beste kilden til provisjon.
- Forutsetning: modellsidene, slik at «merke + modell» er en fast identitet på tvers av butikker.

## Butikkvalg og kundetilfredshet (21. desember 2026)

- [x] Fem billigste butikker per sko kan foldes ut i søket, med pris med eller uten frakt.
- [x] «Skjul» på en butikk fjerner den fra alle treff. Huskes bare i nettleseren.
- Senere, etter lansering og med trafikk: søke Trustpilot om tilgang og vise TrustScore per butikk. To veier: Data Solutions (Display API, venteliste, pris avtales) eller Syndication Partner Program for sammenligningstjenester. Krever at scoren vises etter Trustpilots regler med lenke tilbake. Ikke hente data fra Trustpilot-sidene uten avtale.

## Størrelsesveileder (startet 21. desember 2026)

Kjernen i Skoop: brukeren forteller om et par de løper i (merke, størrelse og hvordan de passer),
og får riktig størrelse og passform i søket. Logikken ligger i src/passform.js.

- [x] Versjon 1: passer akkurat, litt for små, litt for store, trange over vristen. Gir størrelse og bred passform.
- [ ] Merker som er store eller små (MERKEJUSTERING), bare fra merkenes offisielle tabeller. Tredjepartstabeller spriker med opptil 1 cm.
- [ ] Modeller med smal eller romslig tåboks.
- [ ] «Passet skoen?» etter kjøp, så tallene blir bedre jo flere som bruker Skoop.

## Prioritert løft av design og funksjon (21. desember 2026)

Mål: siden skal vise tydelig hvorfor Skoop er unik. Skoop finner løpesko som passer foten din, ut fra skoen du allerede har, og bred passform.

Kan gjøres nå, uten produktfeeder:

1. [ ] Ny forside med passform først. Hovedbudskap om sko som passer foten din, et lite «Hvilken sko løper du i nå?»-skjema rett på forsiden, og ut med «44 betyr 44 uansett merke».
2. [ ] Passformsprofil i søket. Spørsmålet om skoen du har blir første steg, ikke en sammenfoldet linje. «Din fot»-merke øverst på alle sider, og hvert resultat viser «Din størrelse her» og bredde.
3. [ ] Enklere filtre på mobil, i et ark som glir opp fra bunnen.
4. [ ] Tillit og rydding: «Oppdatert i natt kl. 04.17», meny på forsiden, alle guidene synlige, «For butikker» på egen side.
5. [ ] Teknisk: skrifter på egen server, kontrastsjekk av hvit tekst på rødt, besøksmåling uten informasjonskapsler.
6. [ ] Installerbar som app på mobil.
7. [ ] Brukertest med fem løpere etter punkt 1 og 2.

Når butikkene er godkjent og feedene er inne:

8. [ ] Produktbilder i kortene, butikklogoer og liten prisgraf i listen.
9. [ ] Flere merker i størrelsesveilederen (adidas og andre fra offisielle tabeller).
10. [ ] Pushvarsel ved prisfall.

## Idébank fra konkurrentskann (22. desember 2026)

Bygger på søketreff, ikke på leste sider. Bruk som idéliste, og kontroller hver kilde før noe hevdes på siden.
Hovedfunn: ingen kobler passform og pris. Det åpne feltet er passform pluss pris, på norsk.

Først:
1. Dom per sko ved prisen: «passer som din X, romsligere foran». Trenger passformdata per modell.
2. Returvilkår per butikk: dager, om skoene kan brukes, returkostnad, gratis bytte. Datostemples.
3. Prishistorikk i din størrelse med merkelapp: god pris, normal, vent. Trenger ekte prisdata.

Senere:
- Varsel på «min størrelse, denne modellen, under X kr» og tilbake på lager i min størrelse.
- Fjorårsmodellen: besparelse og endring i passform. Krever et håndholdt versjonskart.
- Kilometerteller med påminnelse om bytte. Ingen påstander om skader.
- Tåboks og bredde på en femtrinns skala. Ikke kopier labtall fra RunRepeat, Running Warehouse eller RTINGS.
- Sammenlign to sko, med forskjell i passform og pris i din størrelse.
- Delbart fotkort som lenke eller QR-kode, uten konto.
- Hvor sikker anbefalingen er: «merkets tabell pluss N løpere».
- Stemmer fra løpere: liten, passe eller stor, i hvilken størrelse og fra hvilken sko. Krever baktjeneste.
- Rotasjon: hva mangler du, blant sko som passer foten din.
- Produktbilder og butikklogoer, bare fra affiliatefeeder.
- Innhold: årlig norsk prisstudie, salgskalender med modellslipp, breddeguide per merke, lengre levetid for skoene.
- Tillit: siden «Slik regner vi», 30-dagersregelen, annonsemerking, hvem sin fot en passformnote bygger på.
- Vekst: størrelsesomregner som kan bygges inn hos løpeklubber, sider for «[modell] størrelse», ukentlig e-post.

Notater: RunRepeat selger labdata for tåboks («Data licensing»), mulig partner senere. Brooks skriver selv at skoene
«fit slightly shorter».

## Gjenstår etter 22. desember 2026

- Hællåsguiden: skoen i tegningene ligner fortsatt en skatesko. Tegnes om til tydelig løpesko når det er tid.
- Søket, guidene og de andre sidene skal få samme hvite topplinje med logo og menyknapper som forsiden.
- Plagene i steg 2: tåboks og hæl gir foreløpig bare råd i tekst. Filtrering krever data per modell.
