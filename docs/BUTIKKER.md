# Butikker med produktfeed

Kandidater funnet i Adtraction (Products > Feeds, Norway). Ikke søkt ennå: kanalen venter på godkjenning.

## Aktuelle

| Butikk | Nettverk | Produkter i feed | Løpesko | Status |
|---|---|---|---|---|
| Løpeshop NO | Adtraction | 729 | Ja, ren løpebutikk | Ikke søkt |
| Piggsko.no | Adtraction | 133 | Ja, vinterløpesko med pigger | Ikke søkt |
| Icebug NO | Adtraction | 3 130 | Ja, merkets egen butikk, løpesko med pigger | Ikke søkt |
| Sportshopen NO | Adtraction | 102 427 | Trolig, stor sportsbutikk | Ikke søkt |
| Outdoorexperten NO | Adtraction | 25 325 | Ja, mange treff på «løpesko» | Ikke søkt |
| Skistart NO | Adtraction | 10 016 | Ja, mange treff på «løpesko» | Ikke søkt |
| Sportproffen NO | Adtraction | 887 | Nei, null treff på løpesko og Hoka | Droppet |
| Sporttema NO | Adtraction | 789 | Nei, null treff på løpesko | Droppet |
| Skogstad Sport NO | Adtraction | 5 feeds, 5 460 totalt | Nei, null treff på løpesko | Droppet |
| Outnorth NO | Awin | ja | Ja, stor friluftsbutikk | Søkt 20. desember 2026, venter |
| adidas NO | Awin | ja | Ja, merkets egen butikk | Søkt 20. desember 2026, venter |

Awin-ID: Outnorth NO 18620, adidas NO 77032. Awin MCP er koblet til Claude, så status kan sjekkes direkte.
Awin: konto registrert 20. desember 2026 som Comparison Engine, sektorene Shoes, Sportswear og Sports Equipment, region Norge. Outnorth NO: EPC 4,72 kr, konvertering 4,2 prosent, utbetaling etter cirka 90 dager. adidas NO: EPC 1,04 kr, utbetaling etter cirka 61 dager.
Søk hos Awin Norge på sport, sko, Zalando, Boozt og Nike ga ingen andre løpeskobutikker (Zalando og Boozt finnes ikke der).

Adtraction-ID (program / feed): Outdoorexperten NO 1960533206 / 2746, Skistart NO 1960529392 / 2747, Løpeshop NO 1850136226 / 2072, Piggsko.no 2013255713 / 3110, Icebug NO 1963337007 / 2919, Sportshopen NO 1954030623 / 2646. Kanalen «Løpesko radar» har ID 2145082715 og venter (20. desember 2026). Adtraction MCP er koblet til Claude.

## Funn fra forhåndsvisning av feed (20. desember 2026)
- Sportshopen NO: forhåndsvisningen viser bare et utdrag (søk på Nike, ASICS og Hoka ga null treff).
  Formatet er kjent og støttet (se test/fixtures/adtraction.csv). Voksenstørrelser sjekkes når hele feeden kan lastes ned.

## Store kjeder uten åpent affiliateprogram (søk 20. desember 2026)
XXL, Anton Sport, Platou Sport og Milrab ble ikke funnet hos Adtraction, og et nettsøk fant
ingen norske programmer for dem hos Awin eller Tradedoubler. Outnorth NO finnes hos Awin.
Andre nettverk å sjekke: Awin, Daisycon, Adrecord, Tradedoubler.

## Skanning med MCP (20. desember 2026)
Adtraction Norge, kategoriene Sport & Outdoors og Fashion med feed, ble søkt gjennom på «løpesko» og «Hoka». Sportshopen har Hoka i feeden (forhåndsvisningen viste bare et utdrag). Jakt & Friluft hadde null treff. Awin Norge (55 programmer vi ikke er med i) har ingen flere med løpesko.

## Ekte feedformat (sett via Adtraction MCP 20. desember 2026)
- Kolonner: SKU, Name, Description, Category, Price, Shipping, Currency, Instock, ProductUrl, ImageUrl, TrackingUrl, Brand, OriginalPrice, Ean, ManufacturerArticleNumber, Extras.
- Extras holder resten som `{gender#male}{size#44,5}{size_system#EU}{item_group_id#9001}`. Koden pakker dette ut (src/feeds/csv.js, lesExtras).
- Price er salgspris, OriginalPrice er førpris.
- Outdoorexperten: løpesko ligger i kategorien «Løping - Sko», størrelser i EU med komma (44,5), kjønn male/female.
- Løpeshop: kategorier på dansk («apparel - løbe t-shirts»), size_system EU.
- Skistart: size_system står som EU på alt, også ski i cm. Løpeskoenes kategori er ikke sett ennå.
- Sportshopen: eksempel på løpesko er ikke sett ennå (søket ga for mange treff).
