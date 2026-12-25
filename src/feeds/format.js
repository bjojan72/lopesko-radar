// Gjetter hvilket format en feed har, og gjør ukjente feeds lesbare for feedsjekken.

export function gjettFormat(tekst) {
  const start = tekst.slice(0, 2000).replace(/^\uFEFF/, '').trimStart();
  if (start.startsWith('{') || start.startsWith('[')) return 'json';
  if (start.startsWith('<')) return /<rss[\s>]|xmlns:g=|<g:id>/.test(tekst.slice(0, 5000)) ? 'google-xml' : 'xml';
  return 'csv';
}

// Flater ut JSON til «sti: antall» så vi ser hvilke felter en ukjent feed har.
// Tall i stien byttes med [] slik at alle varene teller på samme felt.
export function feltIJson(data, maks = 2000) {
  const felt = new Map();
  let sett = 0;
  const gaa = (v, sti) => {
    if (sett > maks * 200) return;
    if (Array.isArray(v)) v.slice(0, maks).forEach((x) => gaa(x, `${sti}[]`));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) gaa(x, sti ? `${sti}.${k}` : k);
    else if (v != null && v !== '') { sett++; const f = felt.get(sti) ?? { antall: 0, eksempel: String(v).slice(0, 60) }; f.antall++; felt.set(sti, f); }
  };
  gaa(data, '');
  return felt;
}

// Samme for XML: teller elementer med tekst i, med stien som nøkkel.
export function feltIXml(xml, maksTegn = 3_000_000) {
  const felt = new Map();
  const stabel = [];
  const re = /<(\/?)([A-Za-z_][\w:.-]*)((?:\s[^<>]*?)?)(\/?)>|([^<]+)/g;
  let tekst = '';
  for (const m of xml.slice(0, maksTegn).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, (_, t) => t.replace(/</g, '&lt;')).matchAll(re)) {
    if (m[5] != null) { tekst += m[5]; continue; }
    const [, slutt, navn, attr, selvlukk] = m;
    if (!slutt) {
      stabel.push(navn);
      for (const [, a, v] of attr.matchAll(/([\w:.-]+)\s*=\s*"([^"]*)"/g)) tell(felt, `${stabel.join('.')}@${a}`, v);
      if (selvlukk) stabel.pop();
      tekst = '';
    } else {
      if (tekst.trim()) tell(felt, stabel.join('.'), tekst.trim());
      stabel.pop();
      tekst = '';
    }
  }
  return felt;
}

function tell(felt, sti, verdi) {
  const f = felt.get(sti) ?? { antall: 0, eksempel: String(verdi).slice(0, 60) };
  f.antall++;
  felt.set(sti, f);
}
