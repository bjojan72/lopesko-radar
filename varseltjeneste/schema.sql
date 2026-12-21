-- Prisvarsler. Én rad per varsel. E-postadressen er den eneste personopplysningen.
CREATE TABLE IF NOT EXISTS varsler (
  id           TEXT PRIMARY KEY,
  epost        TEXT NOT NULL,
  modell       TEXT NOT NULL,      -- nøkkelen fra modellsiden, f.eks. hoka-clifton-10-herre
  tittel       TEXT NOT NULL,
  storrelse    REAL NOT NULL,
  terskel      INTEGER NOT NULL,   -- varsle når prisen er lik eller under dette
  med_frakt    INTEGER NOT NULL DEFAULT 0,
  bekreftet    INTEGER NOT NULL DEFAULT 0,
  under        INTEGER NOT NULL DEFAULT 0,  -- 1 når vi har varslet og prisen fortsatt er under
  token        TEXT NOT NULL UNIQUE,        -- hemmelig nøkkel i bekreft- og avmeldlenkene
  opprettet    TEXT NOT NULL,
  sist_varslet TEXT
);
CREATE INDEX IF NOT EXISTS varsler_epost ON varsler (epost);
