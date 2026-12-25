# Overlevering for Skoop

Sist oppdatert 23. desember 2026. Les denne først hvis du starter en ny samtale om prosjektet.
Arbeidsform, kontoer og søknadsstatus står ikke her, siden kodelageret er offentlig. Eieren har dem i egne notater.

## Hva Skoop er

Prissammenligning for løpesko på skooper.no. Motto: «Vi skooper inn de beste prisene på drømmeskoene dine.»
Egenarten er passform: brukeren sier hvilken sko de har, og Skoop regner størrelsen i andre merker og viser
laveste pris i den størrelsen. Nisjen er løpesko først. Senere kan den utvides, og «skoope» brukes som verb.

## Teknikk

- Node 22 med `node:sqlite`, ESM, ingen avhengigheter. `npm test` skal være grønn før alt som publiseres (53 tester).
- `npm run demo` bygger `sok/tilbud.json` og modellsidene i `sko/` fra eksempeldata i `test/fixtures`.
  Rediger aldri filene i `sko/` for hånd. Malene ligger i `src/modellsider.js`.
- Publisering: GitHub Pages fra `main`, med `CNAME` skooper.no. Et push er ute etter ett til tre minutter.
- Feed-adresser med nøkler skal bare ligge i GitHub secrets. Aldri i kode.
- Sikringspunkter står i `docs/SIKRING.md`. Hele historikken ligger i git, så alt kan angres.

## Kart over filene

| Sti | Innhold |
| --- | --- |
| `index.html` | Forsiden: størrelsesverktøyet, «Én fot. Tre ulike tall.», feltene nedover |
| `sok/index.html` | Søket med filtre, sortering og «Steget ditt» |
| `sko/` | Bygde modellsider og oversikten Alle sko |
| `guide/` | Sju guider med felles `guide.css` og teasere til verktøyet |
| `butikker/`, `om/`, `personvern/` | Faste sider |
| `eksempelbutikk/` | Dit «Til butikk» fører så lenge prisene er eksempler |
| `topp.css`, `popup.js` | Felles topplinje, og hjelpesider som åpnes i vindu |
| `src/passform.js` | Størrelsesmotoren |
| `src/data/modeller.js` | Hvilke modeller som er stabile og nøytrale |
| `src/eksport.js`, `src/modellsider.js` | Bygger søkedata og modellsider |
| `robots.txt`, `sitemap.xml`, `ikon.svg`, `delebilde.png` | Søkemotorer og deling |

## Regler for innholdet

1. Alt på siden skal være sant. Ingen oppdiktede tall, anmeldelser eller hastverk. Eksempeldata vises, men merkes som eksempel.
2. Tillitslinjen står ordrett: «Laveste pris er faktisk laveste pris. Ingen butikk kan betale seg til høyere plassering.»
   Teksten om angrerett på forsiden endres heller ikke uten eieren.
3. Opplysningen om provisjon skal alltid stå, men kan være kort.
4. Bare skoråd, aldri diagnoser eller medisinske påstander.
5. Ingen butikk navngis på siden før det er avtalt med butikken. Merkenavn skrives som tekst, logoer brukes ikke.
6. Tegninger lages selv. Data kopieres ikke fra andre nettsteder. Respekter robots.txt.
7. Linjen `google-site-verification` på forsiden skal aldri fjernes. En test vokter den.
8. Farger: rød `#C9432A` er handling, blågrønn `#1F7A6B` er valgt og tillit. Radius 12 på kontroller, 14 på hovedknapp, 20 på kort.
9. Hjelpesider (guider, Om, Personvern) åpnes som vindu man lukker. Søk, Alle sko og skosider er vanlige sider.
10. Endringer vises som skjermbilde på mobilbredde og godkjennes av eieren før de publiseres.

## Størrelsesmotoren

- Fotlengde i millimeter hentes fra merkenes egne tabeller. adidas, Hoka, Nike og Salomon er offisielle.
  Altra, Asics, Brooks, Mizuno, New Balance og Puma er anslag fra US-størrelsen og vises med «ca.».
  Saucony og On mangler (Sauconys side stenger roboter ute, On har ingen tabell vi har funnet).
- Asics oppgir en CM-kolonne, men tallene oppfører seg som eskemerking og ikke som fotlengde. Derfor «ca.».
- Brukeren kan legge inn flere sko. Sko fra merker med offisiell fotlengde styrer svaret, anslag teller bare alene.
- Søket bruker brukerens størrelse i hvert merke, ikke samme tall overalt.

## Status 24. desember 2026

Ferdig og ute: forside med tre innganger i skjemaet (en sko jeg har, foten min, vet størrelsen), størrelsesverktøy med
flere sko, fotmåling med varsom kryssjekk mot skoen, søk med filtre for størrelse, passform, steg, underlag og bruk,
sortering og nullstilling, pronasjonsguide, åtte guider med teasere (nyest: «Slik skal en løpesko sitte»), ti
størrelsesguider per merke (bygges med `npm run merkeguider` fra tabellene, aldri for hånd), 40 eksempelsko,
modellsider med egen størrelse og pris øverst og boksen «Har du denne skoen?», eksempelbutikk, siden For butikker,
personvernside og Om-side med ansvarlig person, åpnet for søkemotorer med nettkart, ikon, delingskort og strukturerte data.

Underlag og bruk per modell ligger i `KATALOG` i `src/data/modeller.js`. Modeller som ikke står der, faller ut når
noen filtrerer. Katalogen må gås gjennom mot merkenes egne sider og utvides før ekte butikker kobles på.

Svaret i «Har du denne skoen?» lagres bare i nettleseren (`skoop:sitter`) og styrer størrelsen øverst på samme
modellside. Ingenting sendes. Skal svar samles anonymt senere, må personvernsiden oppdateres først.

Ingen ekte butikker er koblet på ennå. Alle priser er eksempler, og modellsidene i `sko/` er derfor skjult for søkemotorer.

Søknader som venter: Adtraction (kanalen), Awin (adidas og Outnorth), Tradedoubler (fire programmer, se under) og TradeTracker (kontoen).

## Status 25. desember 2026

- **Forsiden:** tre veier inn i skjemaet (en sko jeg har, foten min, vet størrelsen), snarveiene «Se tilbudene» og «Første løpesko?», og skjemaet er fremhevet.
- **Søket:** filtre for underlag og bruk. Merkelappene kommer fra `data/modellkatalog.js` (107 modeller fra merkenes egne sider: Altra, Mizuno, Nike, Saucony, On, Puma). Hoka, Asics, Brooks, adidas, New Balance og Salomon slipper ikke roboter inn og mangler.
- **Modellsidene:** boksen «Har du denne skoen?» (`sitter.js`). Svaret lagres bare i nettleseren.
- **Personvernsiden:** tydeligere om affiliatelenker og informasjonskapsler fra nettverkene. TradeTracker er nevnt. Tradedoubler ba om dette før lenker tas i bruk.
- **E-post:** det finnes nå en ekte postkasse på domenet hos Domeneshop, i tillegg til videresendingen. Den brukes som avsender og kontaktadresse mot nettverkene. Webhotellet som fulgte med skal ikke overta DNS: nettstedet skal fortsatt svare fra GitHub Pages.
- **Tradedoubler:** avslått om morgenen (eierskap ikke bevist), snudd etter e-post fra adressen på domenet. Nettstedet ble godkjent samme dag (id 3516694). Søkt på Boozt (227665), Booztlet (320131), Viking Footwear (336878) og Care of Carl (283499). Puma, Sportamore og XXL finnes ikke blant de 104 norske programmene. Ventende søknader vises ikke under My Programs, bare på programmets egen side. Feltet «username» ved innlogging tar e-postadressen.
- **Vilkår å huske:** Boozt og Booztlet forbyr e-postmarkedsføring, så et prisvarsel på e-post kan ikke inneholde lenker til dem. Care of Carl ønsker ikke aktiv markedsføring av salg og rabatterte varer; spør kontaktpersonen før lenker legges ut, og navnet deres må ikke stå i adressene våre. Feeden deres må bestilles.
- **Adtraction:** e-post om den ventende kanalen sendt fra adressen på domenet til den norske kontaktadressen deres 25. desember.
- **Adtraction:** kontaktadressen er byttet til adressen på domenet. Kanalen venter fortsatt.
- **Awin:** profilen pekte på den gamle github.io-adressen, som ga 404 etter navnebyttet. Rettet til https://skooper.no tre steder (Contact Details, Site Information, Promotional Spaces), ny logo og beskrivelse. adidas NO og Outnorth NO venter fortsatt. Lærdom: ved navne- eller adressebytte må hver nettverksprofil sjekkes med skjermbilde, koblingen kan ikke lese profilen.
- **TradeTracker:** kontoen venter. Melding sendt via kontaktskjemaet med ønske om adressen på domenet som kontakt.
- **MasterTag fra Awin** er valgt bort: den laster skript for alle besøkende og strider mot personvernsiden.

## Neste steg, i rekkefølge

1. Modellkatalogen: kontroller underlag og bruk mot merkenes sider, og utvid den til modellene butikkene fører.
2. Tabeller for Saucony, On og Icebug, og dametabeller for Asics og Puma. Nye merker får guide automatisk.
3. Når butikkene er koblet på: ekte feeds, og modellsidene åpnes for søkemotorer.
4. Anonym innsamling av svar fra «Har du denne skoen?», når det er trafikk og et sted å samle dem.
5. Senere: guide om piggsko, prisvarsel på e-post, hilsen til den som kommer tilbake, delbart størrelseskort,
   tegning med tre størrelser side om side, selvhostede skrifter.
