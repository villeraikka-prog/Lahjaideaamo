import catalog from '../idea-affiliate-links.js';
import {pickFavoriteId} from './guide-favorites.mjs';

// Each entry is reviewed for teens. The preferred age is an editorial ranking
// signal, never permission to bypass the catalogue's minimum age or budget.
const topics = {
  yllata: 'En tiedä vielä',
  pelaaminen: 'Videopelit',
  musiikki: 'Musiikki',
  kauneus: 'Kauneus ja tyyli',
  liikunta: 'Liikunta ja urheilu',
  askartelu: 'Luova tekeminen',
  lautapelit: 'Kavereiden kanssa'
};
const choices = [
  ['c:kahvi-kaakaotikut', 13, 'lautapelit', 'Kutsu kaverit kaakaolle. Jokainen saa sekoittaa oman suklaatikkunsa kuumaan maitoon.'],
  ['c:lautapelit-1', 14, 'lautapelit', 'Kolmen suora kahdelle. Isolla nappulalla voi peittää pienemmän, joten peli kääntyy yhdellä siirrolla.'],
  ['c:kirjat-pakohuonekirja', 13, 'askartelu lautapelit', 'Käytetystä kirjasta saa ohjeet oman pakohuoneen rakentamiseen. Sopii arvoitusten keksijälle.'],
  ['c:kauneus-kasvomaalaus', 15, 'kauneus askartelu', 'Piirtäkää paperille kaksi hahmoa ja kokeilkaa, miten ne saa loihdittua kaverin kasvoille.'],
  ['x:sol-de-janeiro-cheirosa', 15, 'kauneus', 'Kolme pientä vartalosuihketta. Valitse tämä, jos nuori on toivonut juuri Cheirosan tuoksuja.'],
  ['c:pelaaminen-minecraft-vihko', 13, 'pelaaminen', 'Minecraftin rakentajalle vihko, johon voi luonnostella seuraavan tukikohdan.'],
  ['c:pelaaminen-yoshi-pehmo', 14, 'pelaaminen', 'Pehmolelu Mario- ja Yoshi-pelien ystävälle. Konsolin mallia ei tarvitse tietää.'],
  ['c:pelaaminen-1', 15, 'pelaaminen', 'Hiiri ja näppäimistö mahtuvat samalle alustalle. Mittaa pöydältä ensin 90 × 40 cm.'],
  ['c:pelaaminen-3', 15, 'pelaaminen', 'Star Wars -fanille paikka ohjaimelle tai puhelimelle pelien välissä.'],
  ['c:pelaaminen-snes-muki', 16, 'pelaaminen', 'Retropelien ystävä tunnistaa mukin kyljestä Super Nintendon ohjaimen.'],
  ['t:pelit', 17, 'pelaaminen', 'Määräaikainen lahjatilaus hänelle, joka seuraa peliuutisia ja lukee arvosteluja.'],
  ['x:pelaaminen-lisa-5', 17, 'pelaaminen lautapelit', 'Kaksi 12 euron pääsylippua samalle yleisövuorolle Tampereella. Tarkista sopiva päivä ennen ostoa.'],
  ['t:biisivihko', 13, 'musiikki', 'HUNTR/X-fanille viivoitettu A4-vihko laulunsanoja ja omia luonnoksia varten.'],
  ['c:musiikki-kiertue-15', 14, 'musiikki askartelu', '15 euroa oman kiertuepaidan tekoon. Painattakaa selkään teidän tärkeät paikkanne. Kortti maksaa osan paidasta.'],
  ['c:musiikki-5', 15, 'musiikki lautapelit', 'Kuka tunnistaa elokuvan musiikista? Peliin mahtuu 2–8 pelaajaa.'],
  ['c:musiikki-3', 16, 'musiikki askartelu', 'Soittajalle, joka haluaa myös rakentaa. Ukulelen puupinnan voi koristella itse.'],
  ['c:kirjat-lisa-5', 17, 'musiikki askartelu', 'Kolme taskukokoista vihkoa omille biiseille, piirroksille tai tarinoille.'],
  ['c:korut-0', 13, 'kauneus', 'Luonnonkivihelmien värit mukailevat aurinkokunnan planeettoja. Tarkista rannekorun koko.'],
  ['c:kauneus-lisa-1', 14, 'kauneus', 'Kolme kiiltävää hiusdonitsia. Pujota yksi paketin ympärille lahjanaruksi.'],
  ['c:kauneus-maskipaja', 15, 'kauneus', 'Viisi meikkivälinettä, joista kolme on siveltimiä. Meikit hankitaan erikseen.'],
  ['c:korut-perhoskaulakoru', 16, 'kauneus', 'Hopeinen perhonen hänelle, joka käyttää siroja riipuksia. Tarkista ketjun pituus.'],
  ['c:kauneus-kampaus', 17, 'kauneus', 'Kuumailmaharja hiusten kuivaamiseen ja muotoiluun. Kysy ensin, millaista harjaa hän on toivonut.'],
  ['t:puistokiekko', 13, 'liikunta', 'Kevyt lahja puistopeleihin. Kiekon heittelyyn riittää avoin nurmikenttä.'],
  ['c:liikunta-siirrettava-frisbeekori', 14, 'liikunta', 'Siirrettävä kori ja kiekot oman pihan puttauskisoihin.'],
  ['t:goal-suomi', 15, 'liikunta', 'Puolen vuoden määräaikainen Goal Suomi -lahjatilaus jalkapallon seuraajalle.'],
  ['c:liikunta-lisa-0', 16, 'liikunta', 'Kolmemetrinen hyppynaru kotitreeniin tai lämmittelyyn. Tarkista, että pituus sopii.'],
  ['c:liikunta-lisa-5', 17, 'liikunta', 'Luisteluliikkeiden harjoitteluun kotona. Varmista, että lattialla on tarpeeksi vapaata tilaa.'],
  ['c:liikunta-lisa-3', 15, 'liikunta lautapelit', 'Kaksi mailaa ja kolme palloa. Hyvä valinta, jos koulussa tai lähistöllä on pingispöytä.'],
  ['c:elamykset-2', 16, 'liikunta lautapelit', 'Kaverukset pääsevät pelaamaan 15 väylää Hyvinkäällä. Välineet kuuluvat hintaan.'],
  ['t:astro', 13, 'askartelu', 'LEGO Creator -rakentajalle kolme eri mallia samasta sarjasta. Yksi malli kerrallaan.'],
  ['c:askartelu-glow-kristallit', 14, 'askartelu', 'Kasvata oma kide ja kokeile pimeässä, miltä se näyttää. Jätä projektille rauhallinen paikka.'],
  ['c:askartelu-premium-2', 15, 'askartelu', 'Vesivärit ja lehtiö samassa paketissa. Sopii oman maalausharrastuksen alkuun.'],
  ['c:lautapelit-pelipoyta', 16, 'lautapelit', 'Peli-iltaan, jossa on aikaa rakentaa oma korttipakka ja kilpailla matkasta El Doradoon.'],
  ['c:pelaaminen-laser', 16, 'liikunta lautapelit', 'Kaksi paikkaa lasersotaan Keravalle. Selvitä, milloin kaveri pääsee mukaan.']
];

export function teenSelection(slug, picks, resolve, parsePrice) {
  const defaults = new Map(picks.map(item => [item.reference, item]));
  const keys = new Set();
  const items = choices.map(([ref, preferred, groups, text]) => {
    const item = defaults.get(ref) || resolve(slug, ref);
    const id = pickFavoriteId(item);
    const source = catalog[id];
    const cents = parsePrice(item.price);
    const min = Math.max(13, source?.minAge || 0);
    if (!id || keys.has(item.key) || !cents || !item.priceDate || /^alkaen/.test(item.price)
        || (source?.recipients && !source.recipients.includes('teini'))
        || source?.priceFrom || source?.priceScope === 'component' || min > preferred
        || !groups.split(' ').every(group => Object.hasOwn(topics, group))) {
      throw Error('Unsupported teen choice: ' + ref);
    }
    keys.add(item.key);
    const filter = ' data-cents="' + cents + '" data-min="' + min + '" data-best="' + preferred +
      '" data-topics="' + groups + '"' + (defaults.has(ref) ? ' data-default' : ' hidden');
    const expires = Date.parse(source?.saleEnds);
    const sale = Number.isFinite(expires) && source.regularPrice * 100 > cents
      ? ' data-expiry="' + expires + '" data-regular="' + Math.round(source.regularPrice * 100) + '"' : '';
    return {...item, filter: filter + sale, text, note: null};
  });
  const ordered = picks.map(item => items.find(entry => entry.reference === item.reference));
  if (ordered.some(item => !item)) throw Error('Missing teen default');
  const controls = `<h2 id="lahjaehdotukset">Lahjaehdotukset</h2>
    <form class="teen-picker" hidden aria-labelledby="lahjaehdotukset">
      <fieldset><legend>Minkä ikäiselle?</legend><div class="teen-years">${[13,14,15,16,17].map(n =>
        '<label><input type="radio" name="age" value="' + n + '"><span>' + n + ' v</span></label>').join('')}</div></fieldset>
      <label>Kiinnostus<select name="topic">${Object.entries(topics).map(([key,label]) =>
        '<option value="' + key + '">' + label + '</option>').join('')}</select></label>
      <label>Enimmäishinta<select name="limit"><option value="">Ei rajaa</option>${[20,30,50,100].map(n =>
        '<option value="' + n + '">' + n + ' €</option>').join('')}</select></label>
      <div class="teen-actions"><output aria-live="polite"></output>
      <a data-age-article hidden></a>
      <button type="button" data-next hidden>Vaihda ideoita</button>
      <button type="reset" hidden>Tyhjennä</button></div>
    </form>
    <script defer src="/teen-picker.js"></script>`;
  return {controls, items: [...ordered, ...items.filter(item => !defaults.has(item.reference))]};
}
