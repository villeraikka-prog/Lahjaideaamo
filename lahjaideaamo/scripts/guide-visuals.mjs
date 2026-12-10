// Context photographs for guides that otherwise contain no images. These are
// editorial illustrations of an idea, never substitutes for product photographs.
const guideVisuals = new Map([
  ['aineeton-joululahja', {
    src: '/retkikahvit.webp', width: 640, height: 318,
    alt: 'Kuvituskuva: kaksi kahvikuppia ja korvapuusteja yhteisellä talviretkellä.'
  }],
  ['aineeton-lahja', {
    src: '/kortti-rantapolku.webp', width: 506, height: 506,
    alt: 'Kuvituskuva: reppu järvenrantapolun varrella, ideana yhdessä suunniteltu retki.'
  }],
  ['elakkeelle-jaamislahja', {
    src: '/kortti-keittio.webp', width: 506, height: 506,
    alt: 'Kuvituskuva: kahvin valmistelua ja pullaa ensimmäisen vapaan maanantain kahvihetkeen.'
  }],
  ['haalahja', {
    src: '/artikkeli-kirjekuori.webp', width: 867, height: 1300,
    alt: 'Koristeltu kirjekuori ja täytekynä henkilökohtaista onnittelutervehdystä varten.'
  }],
  ['itse-tehty-joululahja', {
    src: '/kortti-suklaa.webp', width: 412, height: 412,
    alt: 'Kuvituskuva: suklaaherkkuja lahjarasiassa, esimerkki pienestä syötävästä lahjasta.'
  }],
  ['kukat-lahjaksi', {
    src: '/opas-kukat-lahjaksi.webp', width: 960, height: 540,
    sizes: '(max-width: 580px) calc(100vw - 32px), (max-width: 800px) 34vw, (max-width: 1360px) 35vw, 470px',
    alt: 'Kuvituskuva persikanvärisistä ruusuista ja valkoisista kukista sidotussa kimpussa.'
  }],
  ['herkkulahja-jouluksi', {
    src: '/kortti-suklaa.webp', width: 412, height: 412,
    alt: 'Kuvituskuva kolmesta suklaakonvehdista pienessä lahjarasiassa.'
  }],
  ['kiitoslahja', {
    src: '/artikkeli-tuliaisleipa.webp', width: 867, height: 1300,
    alt: 'Leipä pakataan paperipussiin pieneksi viemiseksi.'
  }],
  ['lahja-ystavalle', {
    src: '/artikkeli-korttiteksti.webp', width: 1040, height: 693,
    alt: 'Käsin kirjoitettu tervehdys kortissa.'
  }],
  ['ristiaislahja', {
    src: '/artikkeli-korttiteksti.webp', width: 1040, height: 693,
    alt: 'Kirjeen kirjoittamista käsin, ideana lapselle myöhemmin luettava muisto.'
  }],
  ['sahkoinen-lahjakortti', {
    src: '/artikkeli-kirjekuori.webp', width: 867, height: 1300,
    alt: 'Kuvituskuva henkilökohtaisesta tervehdyksestä sähköisen lahjan rinnalle: kirjekuori ja kynä.'
  }],
  ['viime-hetken-lahja', {
    src: '/kortti-keittio.webp', width: 506, height: 506,
    alt: 'Kuvituskuva: kahvin valmistelua yhteiseen hetkeen, jonka voi sopia lahjaksi heti.'
  }],
  ['ystavanpaivalahja', {
    src: '/kortti-kuppi.webp', width: 412, height: 412,
    alt: 'Kuvituskuva: lämmin juoma kupissa, ideana ystävän kanssa sovittu kahvi- tai teehetki.'
  }]
]);

const escapeAttribute = value => String(value)
  .replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

export function fillGuideVisuals(html, slug) {
  const key = String(slug ?? '').replace(/^\/+|\/+$/g, '').replace(/\/index\.html$/, '');
  const visual = guideVisuals.get(key);
  if (!visual) return html;

  return html.replace(/<header\b([^>]*\bclass=(['"])([^'"]*\bguide-hero\b[^'"]*)\2[^>]*)>([\s\S]*?)<\/header>/i,
    (header, attributes, quote, classes, content) => {
      // Repeated processing and a future hand-authored cover both remain safe.
      if (classes.split(/\s+/).includes('guide-cover') || /<img\b/i.test(content)) return header;
      const coverAttributes = attributes.replace(/\bclass=(['"])(.*?)\1/i,
        (_, delimiter, value) => `class=${delimiter}${value} guide-cover${delimiter}`);
      const sizes = visual.sizes ? ` sizes="${visual.sizes}"` : '';
      const image = `<img class="guide-cover-photo" src="${visual.src}" width="${visual.width}" height="${visual.height}" alt="${escapeAttribute(visual.alt)}"${sizes} fetchpriority="high" decoding="async">`;
      return `<header${coverAttributes}><div>${content}</div>${image}</header>`;
    });
}

const bodyVisuals = new Map([
  ['lahja-kahdelle', {
    anchor: 'kotileffailta', src: '/lehti-ilta.webp', width: 1200, height: 600,
    alt: 'Kotiteatterin kaksipuolisessa kutsulipussa on komedia ja seikkailu.',
    href: '/blog/koti-ilta-lahjaksi/', label: 'Poimi valmis kutsu yhteiseen koti-iltaan'
  }],
  ['joululahja-teinille', {
    anchor: '17-vuotiaalle', src: '/lehti-yllatyslippu.webp', width: 1138, height: 727,
    alt: 'Tulostettava keikkakutsu, jossa on paikka artistin, keikkapaikan ja seuralaisen nimelle.',
    href: '/blog/keikkalippu-lahjaksi/', label: 'Katso kolme tapaa paljastaa keikkayllätys'
  }],
  ['lahja-neulojalle', {
    anchor: 'pieni', src: '/kortti-silmukat.webp', width: 412, height: 412,
    alt: 'Neuletyö, pienet sakset ja erivärisiä silmukkamerkkejä.',
    label: 'Avattava merkki kiinnittyy suoraan silmukkaan. Pienet sakset kulkevat projektipussissa.'
  }],
  ['lahja-opettajalle', {
    anchor: 'kortti', src: '/artikkeli-korttiteksti-720.webp', width: 720, height: 480,
    alt: 'Käsi kirjoittaa tervehdystä avoimeen korttiin.',
    label: 'Jätä tilaa lasten nimille, jos kortti annetaan koko luokalta.'
  }],
  ['lahja-vauvan-vanhemmille', {
    anchor: 'ensimmainen-kaynti', src: '/artikkeli-tuliaisleipa.webp', width: 867, height: 1300,
    alt: 'Tuore leipä pakataan paperipussiin.',
    label: 'Sovi tuomisista etukäteen, jotta ruoka tulee käyttöön.'
  }],
  ['itse-tehty-joululahja', {
    anchor: 'retki', src: '/retkikahvit.webp', width: 640, height: 318,
    alt: 'Kaksi kahvikuppia ja korvapuusteja talviretkellä.',
    label: 'Yhteiseen retkikutsuun riittää tuttu reitti, eväät ja sovittu päivä.'
  }],
  ['aineeton-lahja', {
    anchor: 'toteutus', src: '/artikkeli-korttiteksti-720.webp', width: 720, height: 480,
    alt: 'Käsin kirjoitettu viesti avoimessa kortissa.',
    label: 'Kirjoita korttiin, mitä olet luvannut järjestää ja milloin.'
  }]
]);

export function guideArticleImage(slug) {
  const key = String(slug ?? '').replace(/^\/+|\/+$/g, '');
  return (guideVisuals.get(key) || bodyVisuals.get(key))?.src;
}

export function fillGuideBodyVisuals(html, slug) {
  const key = String(slug ?? '').replace(/^\/+|\/+$/g, '');
  const visual = bodyVisuals.get(key);
  const marker = '<!-- guide-body-visual -->';
  if (!visual) return html;
  if (!html.includes(marker)) {
    if (html.includes('data-guide-visual="' + visual.anchor + '"')) return html;
    throw new Error('Missing guide illustration placement: ' + key);
  }
  const caption = visual.href ? '<a href="' + visual.href + '">' + visual.label + '</a>' : escapeAttribute(visual.label);
  const figure = '<figure class="guide-visual-note" data-guide-visual="' + visual.anchor + '">' +
    '<img' + (visual.href ? '' : ' class="guide-scene-photo"') + ' src="' + visual.src + '" width="' + visual.width + '" height="' + visual.height + '" alt="' +
    escapeAttribute(visual.alt) + '" loading="lazy" decoding="async">' +
    '<figcaption>' + caption + '</figcaption></figure>';
  return html.replace(marker, figure);
}

// Put the guide's existing quick answers inside the text panel, ahead of the decorative cover.
export function prioritizeGuidePicks(html) {
  return html.replace(
    /(<header class="guide-hero guide-cover"><div>[\s\S]*?)(<\/div>\s*<img\b[^>]*>\s*<\/header>)\s*(<section class="guide-picks"[^>]*>[\s\S]*?<\/section>)/i,
    (_, copy, cover, picks) => copy + picks + cover.replace(/<img\b[^>]*>/i, image =>
      image.includes(' loading=') ? image : image.replace('<img', '<img loading="lazy"').replace(/ fetchpriority="high"/, '')
    )
  );
}
