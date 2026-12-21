// Innstillinger for de genererte sidene.

// Til lansering: alle sider har noindex, så Google ikke viser dem.
// Lanseringsdagen settes denne til true (se docs/PLAN.md, Fase 4).
export const LANSERT = false;

export const ADRESSE = 'https://skooper.no';

// Hvor mange dager prisgrafen på modellsidene viser.
export const HISTORIKK_DAGER = 90;

// Adressen til varseltjenesten (Cloudflare Worker, se docs/PRISVARSEL.md).
// Tom til tjenesten er satt opp: da viser skjemaet at prisvarsel kommer snart.
export const VARSEL_API = '';
