// Gjør om størrelser fra butikkene til ett felles EU tall.
//
// Butikkene skriver størrelser på mange måter: "44", "44,5", "42 2/3", "EU 44",
// "44 EU", "US 10", "UK 9.5". I fase 1 forstår vi bare EU. US og UK krever
// merkets egen tabell, og den kommer i fase 2 (se docs/PLAN.md).
//
// Returnerer { eu: Number | null, raa: String }. eu er null når vi ikke vet.

const BROKER = { '1/3': 1 / 3, '2/3': 2 / 3, '1/2': 0.5, '⅓': 1 / 3, '⅔': 2 / 3, '½': 0.5 };

export function tolkStorrelse(input) {
  const raa = String(input ?? '').trim();
  if (!raa) return { eu: null, raa };

  let s = raa.replace(/\s+/g, ' ');

  // US og UK: ikke gjett, merk som ukjent.
  if (/\b(us|uk)\b/i.test(s)) return { eu: null, raa };

  s = s.replace(/\beu\b/i, '').trim();

  // "42 2/3", "42⅔", "42 ½"
  const brok = s.match(/^(\d{2})\s*(1\/3|2\/3|1\/2|⅓|⅔|½)$/);
  if (brok) return { eu: rund(Number(brok[1]) + BROKER[brok[2]]), raa };

  // "44", "44.5", "44,5"
  const tall = s.match(/^(\d{2})(?:[.,](\d))?$/);
  if (tall) {
    const eu = Number(tall[1] + (tall[2] ? '.' + tall[2] : ''));
    if (eu >= 30 && eu <= 52) return { eu, raa };
  }

  return { eu: null, raa };
}

// Treffer en størrelse det brukeren har valgt? Vi godtar en tredjedel opp
// eller ned, fordi 44 hos ett merke ofte er 44 2/3 hos et annet.
export function passer(eu, valgte, slingring = 0.34) {
  if (eu == null) return false;
  return valgte.some((v) => Math.abs(eu - v) <= slingring);
}

function rund(x) {
  return Math.round(x * 100) / 100;
}
