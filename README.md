# Skoop

Tidligere arbeidsnavn: Løpesko radar. Domene: skooper.no.

Finner laveste pris på løpesko i din størrelse i norske nettbutikker, sortert etter hvor mange kroner du sparer.

Fase 1: motoren. Henter produktfeeds, kjenner igjen løpesko, gjør størrelser like og lagrer pris hver dag.

## Kom i gang

Krever Node 22.5 eller nyere. Ingen andre avhengigheter.

```
npm test                                   # 11 tester, skal være grønne
npm run hent                               # henter feeds og lagrer dagens priser
npm run sok -- 43 44 --kjonn herre         # billigste løpesko i 43 og 44
npm run sok -- 44 --kjonn herre --bredde bred
npm run eksport                           # skriver sok/tilbud.json og modellsidene i sko/
npm run demo                              # søkesiden med eksempeldata
```

Uten ekte feeds bruker den eksempeldata i `test/fixtures`.

## Slik er det bygget

| Fil | Gjør |
|---|---|
| `config/butikker.js` | Listen over butikker og feeds |
| `src/feeds/` | Leser Google Shopping XML og CSV |
| `src/normaliser/` | Størrelse, merke, kjønn, bredde og pris |
| `data/ordlister.js` | Ord som kjenner igjen løpesko, bredde og merker |
| `src/db.js` | SQLite fil med varer og pris per dag |
| `src/hent.js` | Henter alle feeds, én feilende butikk stopper ikke resten |
| `src/sok.js` | Søk i dine størrelser med prishistorikk |

## Legge til en ekte butikk

Feedlenkene inneholder en personlig nøkkel. De legges aldri i koden eller i chatten.

1. Kopier feedlenken fra Adtraction (Products > Feeds) eller Awin.
2. På GitHub: Settings > Secrets and variables > Actions > New repository secret.
3. Navnet står i `config/butikker.js`, for eksempel `FEED_LOPESHOP`. Lim inn lenken som verdi.
4. Gå til Actions > Hent priser > Run workflow for å teste med en gang.

Jobben kjører også av seg selv hver natt. Den lagrer prisene i `data/priser.db` og oppdaterer søkesiden.

Neste steg står i [docs/PLAN.md](docs/PLAN.md).
