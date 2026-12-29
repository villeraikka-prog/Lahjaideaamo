import {resolveGuidePick} from './guide-picks.mjs';
import {favoriteControl} from './guide-favorites.mjs';
import titles from '../app.js';

const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

// Only editorial copy lives here. The item, price, image and exact purchase link
// are resolved together from the same checked catalogue entry as the finder.
const choices = {
  'lahja-teinille': {
    14: [
      ['kirjat-lisa-5', 'Omille tarinoille', 'Kolme Moleskine-vihkoa', 'Kirjoita ensimmäiselle sivulle teidän oma sisäpiirivitsinne. Jätä kaksi muuta vihkoa nuoren omille jutuille.'],
      ['kahvi-lisa-0', 'Kuvaajalle', 'Suklaakamera', 'Jos nuori kuvaa kaiken ennen kuin syö, tässä on hänelle sopiva herkku. Tästä kamerasta ei jää edes muistikorttia.']
    ],
    15: [
      ['elamykset-2', 'Kaverin kanssa Hyvinkäällä', 'Hohtominigolf kahdelle', 'Kumpi selviää 15 väylästä vähemmillä lyönneillä? Välineet kuuluvat hintaan. Rata ei ole esteetön.'],
      ['askartelu-3', 'Käsillä tekijälle', 'Kirjottava kangaskassi', 'Kassiin saa tehdä oman kuvion. Pakkauksessa on myös neula, langat ja kehys, joten työn voi aloittaa heti.']
    ],
    17: [
      ['musiikki-5', 'Leffailtaan', 'Tiskijukka Leffamusaa', 'Tunnistaako hän elokuvan jo alkumusiikista? Tässä pelissä kaverit arvaavat kappaleita vuorotellen. Mukaan mahtuu 2–8 pelaajaa.'],
      ['pelaaminen-lisa-5', 'Kaverin kanssa', 'Pelihalli-ilta Tampereella', 'Osta Ikuri Arcadeen kaksi 12 euron lippua samalle yleisövuorolle. Varmista ennen ostoa, että molemmat pääsevät paikalle.'],
      ['vaatteet-farkkupaja', 'Yökylään', 'Viikonloppulaukku', 'Jos nuori kuljettaa vaihtovaatteita kauppakassissa, vetoketjullinen laukku helpottaa lähtöä. Avaimet saa sisätaskuun.']
    ]
  },
  'joululahja-tyokaverille': {
    kahvi: [['kahvi-sahkoinen-kahvikortti', 'Kahvin ystävälle', 'KahviKaverin sähköinen lahjakortti', 'Kortti käy puoli vuotta verkkokaupassa ja myymälöissä. Tarkista lähetysaika kassalla, jos annatte lahjan jo tänään.']]
  },
  'lahja-teinipojalle': {
    14: [['lautapelit-1', 'Kaksinpeliin', 'Gobblet', 'Kolmen suora näyttää helpolta, kunnes vastustaja piilottaa nappulasi isomman alle. Sopikaa heti alkuun, että uusintaottelun saa pyytää.']],
    17: [
      ['vaatteet-farkkupaja', 'Viikonloppureissulle', 'Vetoketjullinen matkakassi', 'Pakkaa mukaan käsin kirjoitettu matkalupaus. Kerro, mille välille ostat lipun ja saako hän valita päivän.'],
      ['kirjat-pakohuonekirja', 'Pulmien tekijälle', 'Oma pakohuone', 'Anna kirja ja lupaa toimia ensimmäisenä koekaniinina. Nuori saa suunnitella pulmat ja sinä tuot eväät.']
    ]
  },
  'lahja-teinitytolle': {
    15: [['askartelu-3', 'Käsitöistä pitävälle', 'Kirjontapakkaus ja kangaskassi', 'Mukana on neula, lankaa ja kirjontakehys. Harjoitelkaa ensin pienellä kuviolla kassin kulmassa.']],
    17: [
      ['elamykset-2', 'Kahdelle Hyvinkäällä', 'Hohtominigolf kaverin kanssa', 'Kierrokseen kuuluu 15 väylää ja pelivälineet kummallekin. Rata ei ole esteetön.'],
      ['korut-lisa-4', 'Lempikoruille', 'Kikkerlandin korupuu', 'Jos korut jäävät yöksi pöydän reunalle, anna niille oma paikka. Korujen kokoa tai tyyliä ei tarvitse arvata.']
    ]
  },
  'joululahja-teinille': {
    16: [['musiikki-5', 'Loman peli-iltaan', 'Tiskijukka Leffamusaa', 'Kuka perheessä tunnistaa eniten elokuvasävelmiä? Musiikkipeliä voi pelata kaksin tai jopa kahdeksan hengen porukalla.']],
    17: [
      ['vaatteet-farkkupaja', 'Lomamatkalle', 'Viikonloppulaukku', 'Pakkaa laukkuun itse tehty retkikutsu. Nuori voi päättää kohteen, kun sovitte ensin matkabudjetin.'],
      ['musiikki-3', 'Soittajalle', 'Itse koottava ukulele', 'Kootkaa soitin joululomalla ja opetelkaa yhdessä ensimmäinen sointu. Puupintaan voi maalata oman kuvion.']
    ]
  },
  '18-vuotislahja': {
    matka: [['vaatteet-farkkupaja', 'Ensimmäiselle omalle reissulle', 'Viikonloppulaukku', 'Anna laukun mukana lupaus ensimmäisestä junalipusta. Kirjoita korttiin, paljonko osallistut matkaan.']],
    koti: [['kahvi-2', 'Omaan keittiöön', 'Bialetti Smart Black, 1 l', 'Jos asunnossa on jo vedenkeitin, pressopannulla saa aamukahvit ilman erillistä kahvinkeitintä. Kysy ensin, juoko hän kahvia.']]
  },
  'lahja-pelaajalle': {
    budjetti: [
      ['lautapelit-1', 'Kaksinpeliin', 'Gobblet', 'Kolmen suora näyttää helpolta, kunnes vastustaja piilottaa nappulasi isomman alle. Sopikaa heti alkuun, että uusintaottelun saa pyytää.'],
      ['pelaaminen-3', 'Ohjaimelle', 'Boba Fett -ohjainteline', 'Star Wars -fanille, jonka ohjain katoaa aina sohvatyynyjen väliin. Telineeseen voi nostaa myös puhelimen.']
    ]
  },
  'lahja-kahvin-ystavalle': {
    vertailu: [
      ['kahvi-paahtimot', 'Kun hän kokeilee mielellään uusia makuja', 'Kuukauden kahvit pienpaahtimoilta', 'Valitse SLURPin kuukauden lahja. Postiluukusta kolahtaa kahden viikon välein 200 grammaa kahvia, yhteensä kaksi pussia. Saaja valitsee itse pavut tai jauhatuksen.'],
      ['kahvi-sahkoinen-kahvikortti', 'Kun et tunne keitintä', 'KahviKaverin lahjakortti', 'Saaja voi valita oman paahtonsa ja sopivan jauhatuksen. Valitse sähköinen 20 euron kortti ja tarkista toimitusaika kassalla.']
    ]
  }
};

export function insertChoices(html, slug) {
  const groups = choices[slug] || {};
  for (const [section, items] of Object.entries(groups)) {
    const marker = '<!-- gift-choice:' + section + ' -->';
    if (html.split(marker).length !== 2) throw new Error('Missing or repeated choice slot: ' + slug + '/' + section);
    const placement = /^1[3-7]$/.test(section) ? 'age-' + section : 'guide-body';
    const cards = items.map(([id, context, title, copy]) => {
      const offer = resolveGuidePick(slug, 'c:' + id);
      if (!titles[id] || !offer.shop || !offer.priceDate) throw new Error('Incomplete shop choice: ' + id);
      return `<article class="shop-choice" data-guide-offer="${id}" data-idea-id="${id}" data-favorite-id="${id}">
        <div class="shop-photo"><img loading="lazy" decoding="async" sizes="(max-width: 640px) 100px, 160px" src="${escape(offer.image)}" alt="${escape(offer.imageAlt || title)}"></div>
        <div class="shop-title"><span>${escape(context)}</span><h3>${escape(title)}</h3>
          <strong>${escape(offer.price)}</strong></div>
        <p class="shop-reason">${escape(copy)}</p>
        <div class="shop-buy"><a href="${escape(offer.href)}" rel="sponsored" referrerpolicy="origin" aria-label="${escape(title + ' – ' + offer.shop + ' (mainoslinkki)')}">Katso kaupasta · ${escape(offer.shop)} <span aria-hidden="true">↗</span></a>
          <small>Mainoslinkki · Hinta tarkistettu ${escape(offer.priceDate)}</small></div>
        ${favoriteControl(id, title)}
      </article>`;
    });
    html = html.replace(marker, () => '<div class="shop-choices" data-guide-placement="' + placement + '">' + cards.join('\n') + '</div>');
  }
  if (html.includes('<!-- gift-choice:')) throw new Error('Unused choice slot: ' + slug);
  return html;
}
