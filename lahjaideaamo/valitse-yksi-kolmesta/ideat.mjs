// The amount is the giver's contribution to one option, never a quoted retail price.
const ideas = {
  13: ['Tarrapaja kotona. Saat valita kynät ja tarra-arkit.', 'Kotileffa kaverin kanssa. Valitkaa elokuva, minä tuon leffaeväät.', 'Saat SUMMA peliin, jonka näytät minulle omalta toivelistaltasi.'],
  14: ['Teetetään lempikuvistasi kuvasarja huoneesi seinälle.', 'Lähdetään keilaamaan. Maksan vuorosta ja kengistä yhteensä SUMMA.', 'Valitset paidan tai asusteen. Minulta saat siihen SUMMA.'],
  15: ['Leffailta kaverin kanssa. Maksan lipuista enintään SUMMA.', 'Sokkomaistelu kotona. Kutsu kaksi kaveria, minä hankin maisteltavat.', 'Saat SUMMA siihen peliin, jota olet odottanut.'],
  16: ['Kuunteluilta meillä. Tee soittolista, minä teen pizzan.', 'Vapaailta bussista. Vien sinut ja kaverisi treeneihin ja haen teidät kotiin.', 'Maksan SUMMA valitsemasi harrastusvälineen hinnasta.'],
  17: ['Kirppiskierros yhdessä. Saat SUMMA löytöihin ja minä kannan kassit.', 'Suunnittele päiväretki kaverin kanssa. Annan matkoihin SUMMA.', 'Siirrän SUMMA säästöön sitä isompaa hankintaa varten.'],
  joulu: ['Joululoman leffailta. Kutsu kaveri, minä hoidan tarjoilun.', 'Käydään lomalla kahvilassa. Saat valita paikan ja päivän.', 'Saat SUMMA siihen, mitä olet toivonut mutta et löytänyt paketista.'],
  raha: ['Keikkakassaan SUMMA. Kerro, kenen keikalle haluaisit.', 'Retkirahaa SUMMA. Sinä päätät, minne lähdet.', 'Saat SUMMA omaan säästöön. Voit päättää käyttökohteen myöhemmin.'],
  ystava: ['Aamiainen luonani. Sinä saat nukkua pitkään, minä katan pöydän.', 'Leivotaan yhdessä jotakin, mitä kumpikaan meistä ei ole ennen kokeillut.', 'Lähdetään kirjakauppaan. Tarjoan SUMMA valitsemaasi kirjaan.'],
  lapsi: ['Rakennetaan olohuoneeseen maja ja syödään siellä iltapala.', 'Pidetään aarteenetsintä. Minä piirrän kartan ja piilotan vihjeet.', 'Lähdetään yhdessä kirjakauppaan. Saat SUMMA uuteen kirjaan.'],
  laheinen: ['Lähdetään kävelylle lempipaikkaasi. Pakkaan meille kahvit ja eväät.', 'Laitan sinulle päivällisen ja hoidan myös tiskit.', 'Käydään yhdessä taimia ostamassa. Saat SUMMA kukkiin ja minut istutusavuksi.']
};

export function suggestions(recipient, budget) {
  const who = Object.hasOwn(ideas, recipient) ? recipient : '15';
  const amount = ['15', '30', '50'].includes(budget) ? budget : '30';
  const choices = ideas[who].map(text => text.replace('SUMMA', amount + ' €'));
  if (amount === '15' && who === '15') choices[0] = 'Kotileffa kaverin kanssa. Valitkaa herkut 15 eurolla, minä petaan sohvan.';
  if (amount === '50' && who === '15') choices[1] = 'Pizzailta meillä. Kutsu kaverit ja valitkaa pizzat yhdessä 50 eurolla.';
  return choices;
}

export function problemIndex(choices) {
  const cleaned = choices.map(text => text.trim().replace(/\s+/gu, ' ').toLowerCase());
  return cleaned.findIndex((text, i) => !text || cleaned.indexOf(text) !== i);
}
