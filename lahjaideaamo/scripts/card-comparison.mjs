import {resolveGuidePick} from './guide-picks.mjs';

// Recipient and interest are editorial suggestions. Never infer speed, the
// destination mailbox or a budget from a product's digital format alone.
const shirt = 'musiikki-kiertue-15';
const options = [
  [shirt, 'teini ystava puoliso vanhempi', 'musiikki', 'tavara', 'tanaan itselle tulosta', 'Sähköpostiin tai tulostettavaksi', 'Suunnitelkaa oma kiertuepaita ja painattakaa selkään yhteiset keikkapaikat. Lahjakortti käy viisi vuotta ostopäivästä. Sillä voi maksaa myös osan tilauksesta.', 'Katso kortti · Spreadshirt'],
  ['antikvaari', 'teini ystava vanhempi puoliso', 'kirjat', 'tavara', 'tanaan itselle saajalle', 'Heti maksun jälkeen sinulle tai saajalle', 'Kortti on voimassa vuoden. Jos etsit tiettyä kirjaa, tarkista ensin, että sen myyjä hyväksyy lahjakortin.', 'Katso kortti · Antikvaari'],
  ['kahvi-sahkoinen-kahvikortti', 'ystava vanhempi puoliso', 'kahvi', 'tavara', '', 'Sähköinen · tarkista toimitusaika', 'Kahvin ystävä saa valita paahdon itse. Kortti käy puoli vuotta myös myymälöissä. Tarkista kassalla, kenen sähköpostiin kortti tulee.', 'Katso kortti · KahviKaveri'],
  ['scandic-lahjakortti', 'pari vanhempi puoliso ystava', 'matka', 'elamys', 'itselle saajalle tulosta', 'PDF sinulle tai saajalle', 'Anna osuus hotelliyöstä. Jos varaus pitää maksaa jo varatessa, arvokortti ei käy sen maksamiseen.', 'Katso kortit · Scandic'],
  ['naturelle-lahjakortti', 'ystava puoliso vanhempi teini', 'kauneus', 'tavara', 'tanaan itselle', 'Koodi sinulle maksun jälkeen', 'Anna saajan valita ihonhoitotuotteet itse. Koodi on voimassa vuoden, ja koko summa on käytettävä kerralla.', 'Katso kortti · Naturelle'],
  ['elamykset-2', 'teini ystava puoliso pari vanhempi', 'pelit', 'elamys', 'tanaan itselle tulosta', 'eLahja sinulle maksun jälkeen', 'Hohtominigolf Hyvinkäällä. Hintaan kuuluvat välineet ja 15 väylää kahdelle. Kortti käy kolme vuotta. Rata ei ole esteetön.', 'Katso kierros · Elämyslahjat'],
  ['pelaaminen-lisa-5', 'teini ystava puoliso pari', 'pelit', 'elamys', 'tanaan itselle tulosta', 'eLahja sinulle maksun jälkeen', 'Flippereitä Tampereella. Kortti käy kolme vuotta. Valitse kaksi 12 euron lippua samalle yleisövuorolle ja tarkista ikärajat ennen maksua.', 'Katso liput · Elämyslahjat']
];

export function comparison(slug, selection) {
  if (slug !== 'sahkoinen-lahjakortti') return selection;
  const picks = options.map(([key, who, topic, kind, delivery, badge, text, label]) => {
    const pick = selection.picks.find(p => p.key === key) ||
      resolveGuidePick(slug, (key === 'naturelle-lahjakortti' ? 'x:' : 'c:') + key);
    const price = key === shirt ? '15, 25, 50 tai 100 €' : key === 'scandic-lahjakortti' ? 'Arvokortti alk. 20 €' : pick.price;
    const cost = price?.match(/\d+(?:,\d+)?/)?.[0]?.replace(',', '.') || '';
    const title = key === shirt ? 'Spreadshirtin lahjakortti' : key === 'kahvi-sahkoinen-kahvikortti' ? 'KahviKaverin lahjakortti' : pick.title;
    return {...pick, price, title, text, note: '', label, badge,
      filter: ` data-saaja="${who}" data-aihe="${topic}" data-laji="${kind}" data-toimitus="${delivery}" data-raja="${cost}"`};
  });
  return {...selection, picks, controls: `<div class="compare-start" id="vertaile">
    <h2 id="lahjaehdotukset">Valitse sähköinen lahjakortti</h2>
    <p>Kiire? Tarkista ennen maksua, milloin kortti saapuu ja kenen sähköpostiin.</p>
    <div class="delivery-options" hidden role="group" aria-label="Toimituksen pikavalinnat">
      <button type="button" data-deliver="tanaan">Tänään</button>
      <button type="button" data-deliver="saajalle">Saajalle</button>
      <button type="button" data-deliver="tulosta">Tulostettava</button>
    </div>
    <form class="gift-filters" aria-label="Rajaa lahjakortteja" hidden>
      <label>Kenelle?
        <select name="saaja"><option value="">Kaikille</option><option value="teini">Teinille</option><option value="ystava">Ystävälle</option><option value="puoliso">Puolisolle</option><option value="pari">Parille</option><option value="vanhempi">Vanhemmalle</option></select>
      </label>
      <label>Budjetti
        <select name="raja"><option value="">Ei ylärajaa</option><option value="10">Enintään 10 €</option><option value="20">Enintään 20 €</option><option value="30">Enintään 30 €</option><option value="50">Enintään 50 €</option></select>
      </label>
      <details class="compare-more">
        <summary>Lisää rajauksia<span></span></summary>
        <div class="compare-fields">
      <label>Kiinnostus
        <select name="aihe"><option value="">Kaikki aiheet</option><option value="musiikki">Musiikki ja kiertuepaidat</option><option value="kirjat">Kirjat</option><option value="kahvi">Kahvi</option><option value="matka">Matkailu</option><option value="pelit">Pelit</option><option value="kauneus">Ihonhoito</option></select>
      </label>
      <label>Lahjan tyyppi
        <select name="laji"><option value="">Kaikki tyypit</option><option value="tavara">Tuotteet</option><option value="elamys">Elämykset</option></select>
      </label>
      <label>Toimitus
        <select name="toimitus"><option value="">Kaikki tavat</option><option value="tanaan">Tänään</option><option value="itselle">Minulle</option><option value="saajalle">Suoraan saajalle</option><option value="tulosta">Tulostettava</option></select>
      </label>
        </div>
      </details>
      <div class="compare-result"><output aria-live="polite" aria-atomic="true"></output><button type="reset">Tyhjennä rajaukset</button></div>
      <div class="compare-share"><button type="button">Kopioi vertailulinkki</button>
        <span role="status"></span><input aria-label="Vertailulinkki" readonly hidden></div>
      <small class="compare-hint" hidden>Budjettiraja koskee kortin pienintä summaa. Toimitus tänään voi kestää muutaman tunnin.</small>
    </form>
    <div class="compare-empty" hidden><span>Näillä valinnoilla ei löytynyt korttia.</span>
      <div class="filter-options"></div><a href="#vertailu">Katso muut toimitustavat</a></div>
  </div>`};
}
