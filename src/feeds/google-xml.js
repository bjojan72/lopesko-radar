// Leser Google Shopping XML (RSS 2.0 med g: felter).
// Dette er formatet de fleste butikker og Adtraction leverer.
// Bevisst uten XML bibliotek: feedene er flate, og vi trenger bare noen felter.

export function lesGoogleXml(xml) {
  const varer = [];
  for (const [, item] of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const f = (navn) => felt(item, navn);
    varer.push({
      id: f('g:id') ?? f('id'),
      gruppe: f('g:item_group_id'),
      tittel: f('g:title') ?? f('title'),
      merke: f('g:brand'),
      kategori: [f('g:product_type'), f('g:google_product_category')].filter(Boolean).join(' '),
      kjonn: f('g:gender'),
      storrelse: f('g:size'),
      pris: f('g:price'),
      salgspris: f('g:sale_price'),
      lenke: f('g:link') ?? f('link'),
      bilde: f('g:image_link'),
      tilgjengelig: f('g:availability'),
      // <g:shipping><g:price>49 NOK</g:price></g:shipping>
      frakt: felt(f('g:shipping') ?? '', 'g:price'),
    });
  }
  return varer.filter((v) => v.id && (v.tilgjengelig ?? 'in stock') !== 'out of stock');
}

function felt(xml, navn) {
  const m = xml.match(new RegExp(`<${navn}>([\\s\\S]*?)</${navn}>`));
  if (!m) return undefined;
  return dekod(m[1].replace(/^<!\[CDATA\[|\]\]>$/g, '').trim());
}

function dekod(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");
}
