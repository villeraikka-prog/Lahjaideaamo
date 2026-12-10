const escapeAttribute = value => String(value)
  .replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

const bodyVisuals = new Map([
  ['lahja-kahdelle', {
    anchor: 'kotileffailta', src: '/lehti-ilta.webp', width: 1200, height: 600,
    alt: 'Kotiteatterin kaksipuolisessa kutsulipussa on komedia ja seikkailu.',
    href: '/blog/koti-ilta-lahjaksi/#kotileffailta', label: 'Tee kotileffailtaan kaksipuolinen lippu'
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
  }],
  ['lahja-tanaan', {
    anchor: 'koti', src: '/lehti-synttaribistro-720.webp', width: 720, height: 360,
    artwork: true,
    alt: 'Kotibistron ruokalista kahdelle. Täytepastaa, yhteinen kävely ja jäätelöä.',
    label: 'Suunnittele ruokalista päivänsankarin lempiruoista ja kirjoita se kutsuun.'
  }],
  ['tuliaiset-kylaan', {
    anchor: 'tanaan', src: '/lehti-kylakassi.webp', width: 1200, height: 600,
    artwork: true,
    alt: 'Paperipussi, jossa lukee Huomisaamuksi, ja kartta rantaan.',
    label: 'Jos kahvipöytä on jo täynnä, jätä leipomopussi seuraavaksi aamuksi.'
  }],
  ['rippilahja', {
    anchor: 'raha', src: '/lehti-rahatasku-720.webp', width: 720, height: 360,
    artwork: true,
    alt: 'Korttiin kiinnitetty paperitasku, jossa lukee Matkakassa.',
    label: 'Jos nuori säästää matkaan, kirjoita korttiin, mihin haluat osallistua.'
  }],
  ['haalahja', {
    anchor: 'raha', src: '/lehti-kortti.webp', width: 1200, height: 600,
    artwork: true,
    alt: 'Onnittelukortti, johon voi kirjoittaa nimen, muiston ja terveiset.',
    label: 'Kirjoittakaa korttiin kaikkien osallistujien nimet ja vaikka yksi yhteinen muisto.'
  }]
]);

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
    '<img' + (visual.href || visual.artwork ? '' : ' class="guide-scene-photo"') + ' src="' + visual.src + '" width="' + visual.width + '" height="' + visual.height + '" alt="' +
    escapeAttribute(visual.alt) + '" loading="lazy" decoding="async">' +
    '<figcaption>' + caption + '</figcaption></figure>';
  return html.replace(marker, figure);
}
