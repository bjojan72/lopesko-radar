# Løpesko radar (arbeidsnavn)

Finner laveste pris på løpesko i din størrelse i norske nettbutikker, sortert etter hvor mange kroner du sparer.

Fase 1: motoren. Henter produktfeeds, kjenner igjen løpesko, gjør størrelser like og lagrer pris hver dag.

## Kom i gang

Krever Node 22.5 eller nyere. Ingen andre avhengigheter.

```
npm test                                   # 11 tester, skal være grønne
npm run hent                               # henter feeds og lagrer dagens priser
npm run sok -- 43 44 --kjonn herre         # billigste løpesko i 43 og 44
npm run sok -- 44 --kjonn herre --bredde bred
npm run eksport                           # skriver sok/tilbud.json til søkesiden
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

1. Hent feed URL fra Awin eller Adtraction.
2. Legg den i en miljøvariabel, aldri i koden: `export FEED_OUTNORTH="https://..."`
3. Legg til en linje i `config/butikker.js` med `kilde: process.env.FEED_OUTNORTH`.
4. Kjør `npm run hent` og se hvor mange løpesko og ukjente størrelser du får.

Neste steg står i [docs/PLAN.md](docs/PLAN.md).
