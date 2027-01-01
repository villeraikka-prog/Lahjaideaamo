import {resolveGuidePick} from './guide-picks.mjs';
import {favoriteControl} from './guide-favorites.mjs';
import titles from '../app.js';

const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

// Only editorial copy lives here. The item, price, image and exact purchase link
// are resolved together from the same checked catalogue entry as the finder.
const choices = {
  'lahja-teinille': {
    loppu: [
      ['lautapelit-kuvapakka', 'Kaveriporukan peli-iltaan', 'Pelikortit omilla kuvilla', 'Kuka porukasta sopisi jokeriksi? Teetä pakka yhteisistä kuvista ja jaa ensimmäinen käsi jo synttäreillä.'],
      ['askartelu-revontulet', 'Kun tekee mieli maalata', 'Revontulet numeroiden mukaan', 'Taivas syntyy väri kerrallaan. Pieni 20 × 20 cm:n taulu mahtuu kuivumaan kirjahyllyyn, vaikka kirjoituspöydällä olisi jo tungosta.']
    ],
    14: [
      ['kirjat-lisa-5', 'Omille tarinoille', 'Kolme Moleskine-vihkoa', 'Kirjoita ensimmäiselle sivulle teidän oma sisäpiirivitsinne. Jätä kaksi muuta vihkoa nuoren omille jutuille.'],
      ['kahvi-lisa-0', 'Kuvaajalle', 'Suklaakamera', 'Jos nuori kuvaa kaiken ennen kuin syö, tässä on hänelle sopiva herkku. Tästä kamerasta ei jää edes muistikorttia.']
    ],
    15: [
      ['elamykset-2', 'Kaverin kanssa Hyvinkäällä', 'Hohtominigolf kahdelle', 'Kumpi selviää 15 väylästä vähemmillä lyönneillä? Välineet kuuluvat hintaan. Rata ei ole esteetön.'],
      ['liikunta-lisa-3', 'Pingikseen', 'Stiga Sonic V2 kahdelle', 'Kaksi mailaa ja kolme palloa riittävät, jos pingispöytä löytyy jo koululta tai lähipuistosta. Häviäjä hakee pallot.']
    ],
    17: [
      ['musiikki-5', 'Leffailtaan', 'Tiskijukka Leffamusaa', 'Tunnistaako hän elokuvan jo alkumusiikista? Tässä pelissä kaverit arvaavat kappaleita vuorotellen. Mukaan mahtuu 2–8 pelaajaa.'],
      ['pelaaminen-lisa-5', 'Kaverin kanssa', 'Pelihalli-ilta Tampereella', 'Osta Ikuri Arcadeen kaksi 12 euron lippua samalle yleisövuorolle. Varmista ennen ostoa, että molemmat pääsevät paikalle.'],
      ['retkeily-retkikassi', 'Yökylään', 'Viikonloppulaukku', '40 litran kassiin mahtuvat vaihtovaatteet ja yöpuku. Tyhjänä sen saa taiteltua omaan taskuunsa.']
    ]
  },
  'joululahja-tyokaverille': {
    kahvi: [['kahvi-sahkoinen-kahvikortti', 'Kahvin ystävälle', 'KahviKaverin sähköinen lahjakortti', 'Kortti käy puoli vuotta verkkokaupassa ja myymälöissä. Tarkista lähetysaika kassalla, jos annatte lahjan jo tänään.']]
  },
  'lahja-teinipojalle': {
    14: [['lautapelit-1', 'Kaksinpeliin', 'Gobblet', 'Kolmen suora näyttää helpolta, kunnes vastustaja piilottaa nappulasi isomman alle. Sopikaa heti alkuun, että uusintaottelun saa pyytää.']],
    17: [
      ['retkeily-retkikassi', 'Viikonloppureissulle', 'Taittuva matkakassi', 'Pakkaa mukaan käsin kirjoitettu matkalupaus. Kerro, mille välille ostat lipun ja saako hän valita päivän.'],
      ['kirjat-pakohuonekirja', 'Pulmien tekijälle', 'Oma pakohuone', 'Anna kirja ja lupaa toimia ensimmäisenä koekaniinina. Nuori saa suunnitella pulmat ja sinä tuot eväät.']
    ]
  },
  'lahja-teinitytolle': {
    15: [['askartelu-2', 'Omille kuville', 'Faber-Castellin 24 vesiväriä', 'Ehdota yhteistä maalausiltaa. Valitkaa sama kuva malliksi ja näyttäkää lopputulos toisillenne vasta lopussa.']],
    17: [
      ['elamykset-2', 'Kahdelle Hyvinkäällä', 'Hohtominigolf kaverin kanssa', 'Kierrokseen kuuluu 15 väylää ja pelivälineet kummallekin. Rata ei ole esteetön.'],
      ['korut-1', 'Lempikoruille', 'Simiu-matkakorurasia', 'Pieneen rasiaan voi sujauttaa kirppisrahan. Jos reissulla löytyy korvakorut, niille on jo kotimatkaksi paikka.']
    ]
  },
  'joululahja-teinille': {
    loppu: [['askartelu-hedelmasaippua', 'Joululoman askarteluun', 'Hedelmäsaippuat omin käsin', 'Pakkauksessa on saippuamassaa, väriä ja muotteja. Ensimmäisen onnistuneen saippuan voi pujauttaa mukana tulevaan lahjapussiin.']],
    16: [['musiikki-5', 'Loman peli-iltaan', 'Tiskijukka Leffamusaa', 'Kuka perheessä tunnistaa eniten elokuvasävelmiä? Musiikkipeliä voi pelata kaksin tai jopa kahdeksan hengen porukalla.']],
    17: [
      ['retkeily-retkikassi', 'Lomamatkalle', 'Viikonloppulaukku', 'Pakkaa laukkuun itse tehty retkikutsu. Nuori voi päättää kohteen, kun sovitte ensin matkabudjetin.'],
      ['musiikki-4', 'Soittamisesta innostuneelle', 'Kahdeksan sävelen kielirumpu', 'Montako säveltä joululaulusta pitää soittaa ennen kuin joku tunnistaa sen? Rummun mukana saat kapulat ja sävelmävihkon.']
    ]
  },
  '18-vuotislahja': {
    matka: [['retkeily-retkikassi', 'Ensimmäiselle omalle reissulle', 'Viikonloppulaukku', 'Anna laukun mukana lupaus ensimmäisestä junalipusta. Kirjoita korttiin, paljonko osallistut matkaan.']],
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
      if (section === 'loppu') {
        return `<article class="teen-pick" data-guide-offer="${id}" data-idea-id="${id}" data-favorite-id="${id}">
          <img class="teen-pick-photo" src="${escape(offer.image)}" loading="lazy" decoding="async" alt="${escape(offer.imageAlt || title)}">
          <div class="teen-pick-heading"><p class="teen-pick-context">${escape(context)}</p><h3>${escape(title)}</h3><p class="teen-pick-price">${escape(offer.price)}</p></div>
          <p class="teen-pick-reason">${escape(copy)}</p>
          <div class="teen-pick-action"><a href="${escape(offer.href)}" rel="sponsored" referrerpolicy="origin" aria-label="${escape(title + ' – ' + offer.shop + ' (mainoslinkki)')}">Katso · ${escape(offer.shop)}</a><span>Mainoslinkki · Hinta ${escape(offer.priceDate)}</span></div>
          ${favoriteControl(id, title)}
        </article>`;
      }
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
    html = html.replace(marker, () => section === 'loppu' ? cards.join('\n') : '<div class="shop-choices" data-guide-placement="' + placement + '">' + cards.join('\n') + '</div>');
  }
  if (html.includes('<!-- gift-choice:')) throw new Error('Unused choice slot: ' + slug);
  return html;
}
