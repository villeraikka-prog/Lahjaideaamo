import {resolveGuidePick} from './guide-picks.mjs';

// Recipient and interest are editorial suggestions. Never infer speed, the
// destination mailbox or a budget from a product's digital format alone.
const options = [
  ['antikvaari', 'teini ystava vanhempi puoliso', 'kirjat', 'tavara', 'tanaan saajalle', 'Saajan sähköpostiin maksun jälkeen', 'Varmista, että haluamasi myyjä hyväksyy kortin. Sopii esimerkiksi puuttuvan kirjasarjan osan metsästykseen.', 'Katso kortti · Antikvaari'],
  ['kahvi-sahkoinen-kahvikortti', 'ystava vanhempi puoliso', 'kahvi', 'tavara', '', 'Sähköinen · tarkista toimitusaika', 'Anna kahvin ystävän valita paahto ja jauhatus itse. Tarkista kassalla, kenen sähköpostiin kortti tulee.', 'Katso kortti · KahviKaveri'],
  ['scandic-lahjakortti', 'pari vanhempi puoliso ystava', 'matka', 'elamys', 'itselle saajalle', 'PDF sinulle tai saajalle', 'Valitse käyttömaa ennen ostoa. Kortti käy paikan päällä maksettavaan yöpymiseen. Tarkista summa ja toimitusaika kaupasta.', 'Katso kortit · Scandic'],
  ['naturelle-lahjakortti', 'ystava puoliso vanhempi teini', 'kauneus', 'tavara', 'tanaan itselle', 'Koodi sinulle maksun jälkeen', 'Kun saaja haluaa valita ihonhoitotuotteensa itse. Kortin koko summa pitää käyttää yhdellä tilauksella.', 'Katso kortti · Naturelle'],
  ['elamykset-2', 'teini ystava puoliso pari vanhempi', 'pelit', 'elamys', 'tanaan itselle', 'eLahja sinulle maksun jälkeen', 'Hohtominigolf Hyvinkäällä. Hintaan kuuluvat välineet ja 15 väylää kahdelle. Rata ei ole esteetön.', 'Katso kierros · Elämyslahjat'],
  ['pelaaminen-lisa-5', 'teini ystava puoliso pari', 'pelit', 'elamys', 'tanaan itselle', 'eLahja sinulle maksun jälkeen', 'Flippereitä Tampereella. Valitse kaksi 12 euron lippua samalle yleisövuorolle ja tarkista ikärajat ennen maksua.', 'Katso liput · Elämyslahjat']
];

export function comparison(slug, selection) {
  if (slug !== 'sahkoinen-lahjakortti') return selection;
  const picks = options.map(([key, who, topic, kind, delivery, badge, text, label]) => {
    const pick = selection.picks.find(p => p.key === key) ||
      resolveGuidePick(slug, (key === 'naturelle-lahjakortti' ? 'x:' : 'c:') + key);
    const cost = pick.price?.match(/\d+(?:,\d+)?/)?.[0]?.replace(',', '.') || '';
    const title = key === 'kahvi-sahkoinen-kahvikortti' ? 'KahviKaverin lahjakortti' : pick.title;
    return {...pick, title, text, note: '', label, badge,
      filter: ` data-saaja="${who}" data-aihe="${topic}" data-laji="${kind}" data-toimitus="${delivery}" data-raja="${cost}"`};
  });
  return {...selection, picks, controls: `<div class="compare-start" id="vertaile">
    <h2 id="lahjaehdotukset">Vertaa sähköisiä lahjakortteja</h2>
    <p>Jos annat kortin tänään, tarkista vielä kassalla, milloin viesti lähtee. Valitse Elämyslahjoissa sähköinen eLahja.</p>
    <form class="gift-filters" aria-label="Rajaa lahjakortteja" hidden>
      <label>Kenelle?
        <select name="saaja"><option value="">Kaikille</option><option value="teini">Teinille</option><option value="ystava">Ystävälle</option><option value="puoliso">Puolisolle</option><option value="pari">Parille</option><option value="vanhempi">Vanhemmalle</option></select>
      </label>
      <label>Budjetti
        <select name="raja"><option value="">Ei ylärajaa</option><option value="10">Enintään 10 €</option><option value="20">Enintään 20 €</option><option value="30">Enintään 30 €</option><option value="50">Enintään 50 €</option></select>
      </label>
      <label>Kiinnostus
        <select name="aihe"><option value="">Kaikki aiheet</option><option value="kirjat">Kirjat</option><option value="kahvi">Kahvi</option><option value="matka">Matkailu</option><option value="pelit">Pelit</option><option value="kauneus">Ihonhoito</option></select>
      </label>
      <label>Lahjan tyyppi
        <select name="laji"><option value="">Kaikki tyypit</option><option value="tavara">Tuotteet</option><option value="elamys">Elämykset</option></select>
      </label>
      <label>Toimitus
        <select name="toimitus"><option value="">Kaikki tavat</option><option value="tanaan">Tänään</option><option value="itselle">Minulle</option><option value="saajalle">Saajalle</option></select>
      </label>
      <div class="compare-result"><output aria-live="polite" aria-atomic="true"></output><button type="reset">Tyhjennä rajaukset</button></div>
      <small>Budjetti rajaa pois kortit, joiden hintaa emme tiedä. Valitse ”Tänään”, jos haluat nähdä vain heti maksun jälkeen lähetettävät kortit.</small>
    </form>
    <p class="compare-empty" hidden>Yksikään näistä kuudesta lahjasta ei täytä kaikkia ehtoja. Poista jokin rajaus tai <a href="#vertailu">katso muut toimitustavat</a>.</p>
  </div>`};
}
