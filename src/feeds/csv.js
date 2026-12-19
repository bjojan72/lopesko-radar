// Leser CSV feeds (Awin og lignende).
// Kolonnenavnene varierer mellom nettverk, så vi prøver flere navn per felt.

const KOLONNER = {
  id: ['aw_product_id', 'merchant_product_id', 'product_id', 'id', 'sku'],
  gruppe: ['item_group_id', 'parent_product_id', 'product_group'],
  tittel: ['product_name', 'title', 'name'],
  merke: ['brand_name', 'brand'],
  kategori: ['merchant_category', 'category_name', 'product_type', 'category'],
  kjonn: ['Fashion:suitable_for', 'gender', 'suitable_for'],
  storrelse: ['Fashion:size', 'size'],
  pris: ['rrp_price', 'product_price_old', 'price', 'search_price'],
  salgspris: ['search_price', 'sale_price', 'store_price'],
  lenke: ['aw_deep_link', 'deep_link', 'tracking_url', 'link', 'url'],
  bilde: ['merchant_image_url', 'aw_image_url', 'image_url', 'image'],
  tilgjengelig: ['in_stock', 'stock_status', 'availability'],
};

export function lesCsv(tekst) {
  const rader = parseCsv(tekst);
  if (rader.length < 2) return [];
  const hode = rader[0].map((h) => h.trim());
  const indeks = {};
  for (const [felt, navn] of Object.entries(KOLONNER)) {
    indeks[felt] = navn.map((n) => hode.indexOf(n)).find((i) => i >= 0);
  }
  return rader
    .slice(1)
    .filter((r) => r.length > 1)
    .map((r) => {
      const v = {};
      for (const [felt, i] of Object.entries(indeks)) v[felt] = i == null ? undefined : r[i];
      return v;
    })
    .filter((v) => v.id && !['0', 'no', 'false', 'out of stock'].includes(String(v.tilgjengelig ?? '').toLowerCase()));
}

// Liten CSV parser som tåler komma og linjeskift inne i anførselstegn.
// Skilletegnet gjettes fra første linje (komma, semikolon eller tab).
export function parseCsv(tekst) {
  const forste = tekst.slice(0, tekst.indexOf('\n'));
  const skille = [',', ';', '\t'].sort((a, b) => forste.split(b).length - forste.split(a).length)[0];
  const rader = [];
  let rad = [];
  let celle = '';
  let iAnf = false;
  for (let i = 0; i < tekst.length; i++) {
    const c = tekst[i];
    if (iAnf) {
      if (c === '"' && tekst[i + 1] === '"') { celle += '"'; i++; }
      else if (c === '"') iAnf = false;
      else celle += c;
    } else if (c === '"') iAnf = true;
    else if (c === skille) { rad.push(celle); celle = ''; }
    else if (c === '\n') { rad.push(celle.replace(/\r$/, '')); rader.push(rad); rad = []; celle = ''; }
    else celle += c;
  }
  if (celle || rad.length) { rad.push(celle); rader.push(rad); }
  return rader;
}
