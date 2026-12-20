# Overlevering fra første økt (19. og 20. desember 2026)

Les denne først hvis du starter en ny samtale om prosjektet.

## Hvordan det startet
Jan Rune så Ånden (norwaydeals.no) via en Facebook annonse og spurte hvordan den var laget.
Vi undersøkte den offentlige siden, personvernsiden, «For butikker» og robots.txt.

Det vi lærte av Ånden:
- Laget av én person. Kjører på Google Cloud i Finland. Server rendret HTML og én stor JavaScript fil.
- Leser offentlige priser fra 115 butikker hver dag, uten avtaler og uten provisjon.
- Profilen (størrelser, «Skoene mine», passform) ligger bare i nettleseren. Ingen konto.
- «Skoene mine»: merke og størrelse du har, regnes om til andre merker med størrelsestabeller.
- Bredde gjettes fra modellnavnet («Wide», «2E»).
- Prishistorikk gir «Lavest på 30 dager» og «Prisen falt».
- Siste 30 dager: 12 500 besøk, 1 100 klikk til butikk, 10 som følger en pris.

## Beslutninger
- Nisje: løpesko. Ånden dekker alt, vi skal være best på én ting.
- Feeds fra affiliatenettverk (Adtraction, Awin) før skraping. Lovlig, stabilt og gir provisjon.
- Strava er en bonus, ikke fundamentet. Kilometer per sko er upålitelig fordi folk glemmer å bytte sko,
  og Strava API er begrenset (10 brukere uten godkjenning, data kan bare vises til brukeren selv,
  forbudt å bruke dataene i KI modeller). Merke og modell fra Strava kan brukes til å følge prisen
  på favorittskoene.
- Prosjektet holdes helt atskilt fra Leave Only Bubbles og Idétanken.
- «Løpesko radar» er et arbeidsnavn.

## Status
- Fase 1 motor ferdig med eksempeldata og 11 grønne tester (se README).
- Ingen ekte butikker koblet til ennå.

## Neste steg
Konto hos Adtraction og Awin er laget. Adtraction-kanalen venter på godkjenning, og deretter søkes Løpeshop, Sportshopen, Piggsko og Icebug. Hos Awin er det søkt om Outnorth NO. Neste: se gjennom Awin-lista (Norge, Product Feed: Yes) etter flere butikker med løpesko.
Feed URL med nøkkel limes aldri inn i chat eller kode, de legges i miljøvariabler.
