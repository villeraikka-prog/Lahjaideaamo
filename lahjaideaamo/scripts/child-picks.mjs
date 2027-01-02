// Ages describe editorial fit. Each page keeps its own opening and copy.
const pages = ['lahja-lapselle', 'lahja-7-vuotiaalle', 'lahja-10-vuotiaalle'];
const rows = {
  'retkeily-luontoleikki': [2,5,'out','nature','',null,null],
  'pelaaminen-iq': [6,11,'play unsure','logic',
    'Peli yhdelle. Aloita helposta kuviosta ja anna lapsen näyttää, miten viimeinen pala mahtuu mukaan.',
    'Pieni pulmapeli kulkee mukana kylässä. Lapsi voi ratkaista ensimmäisen kuvion jo paluumatkalla.',
    'Kun tasossa ratkottavat pulmat sujuvat, kokeilkaa rakentaa samoista paloista pyramidi.'],
  'pelaaminen-flipperi': [6,11,'play trip','arcade',
    'Tampereella pääsee torstaisin kokeilemaan vanhoja flippereitä. Hinta on yhdelle pelaajalle.',
    'Ikuri Arcadessa Tampereella voi torstaisin kokeilla, kuinka kauan pallo pysyy pelissä. Hinta on yhdelle.',
    'Sopikaa torstai-ilta Tampereen Ikuri Arcadeen. Kuka löytää hallin oudoimman pelin? Hinta on yhdelle.'],
  'askartelu-kuumailmapallot': [6,11,'make unsure','paint',
    'Maalatkaa jokaiselle pallolle oma lippu. Mihin maahan ensimmäinen matkustaja on menossa?',
    'Anna synttärisankarin valita pallojen värit ja ripustuspaikka.',
    'Suunnitelkaa pallojen kylkiin omat tunnukset. Ripustakaa valmis laivue vaikka kirjoituspöydän ylle.'],
  'liikunta-pikkugolf': [6,11,'out trip','golf',
    'Espoon seikkailuminigolfissa reitti kulkee vesiesteiden ohi. Kesäkauden kierros yhdelle lapselle, aikuisen lippu erikseen.',
    'Yksi lasten kierros Espoossa kesäkaudella. Lapsi saa pitää tuloskorttia. Pelaava aikuinen tarvitsee oman lipun.',
    'Millä radalla pallo menee kerralla reikään? Espoossa kesäkaudella, yhdelle lapselle. Aikuisen peli maksaa erikseen.'],
  'liikunta-molkky': [6,11,'out play unsure','yard',
    'Jaa porukka joukkueisiin ja anna lasten keksiä niille nimet. Peliin tarvitaan tasainen heittopaikka.',
    'Aloittakaa läheltä ja laskekaa kaatuneet keilat yhdessä. Kun heitto sujuu, siirtäkää viivaa kauemmas.',
    'Sankari voi järjestää pihalle oman turnauksen. Kirjoittakaa otteluparit valmiiksi paketin päälle.'],
  'askartelu-hedelmasaippua': [7,11,'make','soap',
    'Tehkää yhdessä pieniä hedelmäsaippuoita. Aikuinen hoitaa kuuman saippuamassan käsittelyn.',
    'Lapsi voi avata kylpyhuoneeseen oman hedelmäkojun. Jätä sulatus ja kuuman massan kaataminen aikuiselle.',
    'Keksikää valmiille saippuoille nimet ja piirtäkää käärepaperit. Aikuinen sulattaa ja kaataa saippuamassan.'],
  'askartelu-mustekala': [8,11,'make unsure','robot',
    'Kokoamisen jälkeen alkaa koeajo. Kulkeeko robotti suoraan vai päätyykö se pöydän alle? Paristot tarvitaan erikseen.',
    'Rakentelijalle, joka haluaa nähdä, miten liike syntyy. Varatkaa mukaan myös paristot.',
    'Arvatkaa ennen koeajoa, minne mustekala lähtee.'],
  'pelaaminen-laser': [8,11,'trip play','laser',
    'Keravalla kaksi pelaajaa pääsee samalle kierrokselle. Sopikaa kyyti jo ennen kuin kutsutte kaverin mukaan.',
    'Yksi peli kahdelle Keravalla. Sopii lapselle, joka viihtyy hämärässä pelihallissa.',
    'Kirjoita pakettiin kutsu myös parhaalle kaverille. Hintaan kuuluu yksi 22 minuutin peli kahdelle Keravalla.'],
};
export function childSelection(slug, picks, resolve, parsePrice) {
  const index = pages.indexOf(slug);
  if (index < 0) return null;
  const options = new Map(picks.map(item => [item.key, item]));
  for (const [key, [,max]] of Object.entries(rows)) {
    const age = [0,7,10][index];
    if (age && max < 6) continue;
    if (!options.has(key)) options.set(key, resolve(slug, 'c:' + key));
  }
  const items = [...options.values()].map((item, pos) => {
    const [min,max,topics,family,...copy] = rows[item.key];
    const cents = parsePrice(item.price);
    if (!cents || item.illustration || !item.href) throw Error('Incomplete child gift: '+item.key);
    const filter = ' data-kid="'+topics+'" data-family="'+family+'" data-store="'+new URL(item.href).hostname+
      '" data-cents="'+cents+'" data-min-age="'+min+'" data-max-age="'+max+'"' + (pos < picks.length ? '' : ' hidden');
    return {...item, filter, text:copy[index] || item.text, priceDate:'2.1.2027'};
  });
  const age = [0,7,10][index];
  return {children:true, items, controls: controls(age)};
}

function controls(age) {
  const links = age ? '<a href="/lahja-lapselle/#lahjaehdotukset">Katso muut iät</a>'
    : '<a href="/lahja-7-vuotiaalle/">7-vuotiaan opas</a> · <a href="/lahja-10-vuotiaalle/">10-vuotiaan opas</a>';
  const ages = [6,7,8,9,10,11];
  return '<h2 id="lahjaehdotukset">Lahjaehdotukset lapselle</h2>' +
    '<p>'+(age?'Rajaa lahjoja hinnan ja mielipuuhan mukaan.':'Etsitkö lahjaa 6–11-vuotiaalle? Valitse ikä, hintaraja ja mieluisa puuha.')+' '+links+'</p>' +
    '<form class="kids-picker" hidden data-age="'+(age||'')+'" data-count="Näkyvissä {n} / {all}" data-empty="Näillä valinnoilla ei löytynyt tuotetta. Kokeile yhteistä tekemistä.">'+
    '<label>Ikä<select name="age">'+(age?'':'<option value="">Kaikki iät</option>')+
    ages.map(a=>'<option value="'+a+'"'+(age===a?' selected':'')+'>'+a+' vuotta</option>').join('')+'</select></label>'+
    '<label>Enintään<select name="limit"><option value="">Ei rajaa</option>'+
    [10,15,20,30,50].map(n=>'<option value="'+n*100+'">'+n+' €</option>').join('')+'</select></label>'+
    '<label>Mistä lapsi pitää?<select name="interest"><option value="">Kaikki ideat</option><option value="unsure">En tunne lasta hyvin</option><option value="play">Pelit ja pulmat</option><option value="make">Askartelu ja rakentelu</option><option value="out">Pihaleikit ja liikunta</option><option value="trip">Retket ja elämykset</option></select></label>'+
    '<div><output aria-live="polite"></output><button type="button">Tyhjennä valinnat</button></div></form>';
}
export const childExtras = '<button type="button" class="kids-more" data-more="Näytä lisää lahjoja" data-less="Näytä vähemmän" hidden></button>'+
  '<p class="kids-tip" hidden data-any="Piilota kotiin kolme vihjettä. Viimeisestä selviää, mitä teette yhdessä lauantaina." data-unsure="Anna kaksi vaihtoehtoa, leffailta tai eväsretki. Lapsi saa rastittaa kortista mieleisensä." data-play="Piirtäkää ruutupaperille lautapeli. Lapsi keksii, missä ruudussa pääsee oikaisemaan." data-make="Taitelkaa paperista sarjakuvalehti. Piirrä ensimmäinen ruutu ja anna lapsen keksiä jatko." data-out="Tehkää pihalle tarkkuusrata. Kuka osuu kävyllä ensimmäisenä ämpäriin?" data-trip="Lupaa eväsretki ja piirrä kaksi reittiä. Lapsi valitsee, kumpaa pitkin kuljette."><strong>Idea ilman ostoksia. </strong><span></span> <a href="/tulostettava-lahjakortti/?pohja=lapset#voucher-editor">Tee oma lahjakortti</a></p>';
