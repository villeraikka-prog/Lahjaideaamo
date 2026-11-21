(() => {
  const ideas = [
    {interest:'retkeily', title:'Nuotioretken eväspaketti', kind:'ELÄMYS', text:'Pakkaa mukaan paikallista kahvia, jotain suolaista ja karttaan merkitty uusi taukopaikka.', low:12, high:35, icon:'⛰'},
    {interest:'retkeily', title:'Merinovillasukat omassa lempivärissä', kind:'VARUSTE', text:'Käytännöllinen mukavuus, joka lähtee mielellään jokaiselle reissulle.', low:18, high:40, icon:'⛰'},
    {interest:'retkeily', title:'Retkipäivä sinun tarjoamanasi', kind:'YHTEINEN HETKI', text:'Kirjoita korttiin reitti, päivämäärä ja lupaus hoitaa eväät. Lahja on jo melkein valmis.', low:15, high:60, icon:'⛰'},
    {interest:'retkeily', title:'Kevyt istuinalusta tai retkipyyhe', kind:'PIENI VARUSTE', text:'Pieni, näppärä lisä rinkkaan. Valitse saajan varustetyyliin sopiva koko ja väri.', low:10, high:35, icon:'⛰'},
    {interest:'retkeily', title:'Kartta uudesta lähireitistä', kind:'PAPERILÖYTÖ', text:'Etsi hyvä kartta tai tulosta reittisuunnitelma ja lisää mukaan yhteinen lähtöpäivä.', low:5, high:25, icon:'⛰'},
    {interest:'ruoka', title:'Paikallisten herkkujen maisteluboksi', kind:'MAKUPALA', text:'Kokoa kolme pientä löytöä lähituottajilta: jotain makeaa, suolaista ja yllättävää.', low:18, high:45, icon:'🍋'},
    {interest:'ruoka', title:'Kokkausilta yhden maan keittiössä', kind:'YHTEINEN HETKI', text:'Valitse resepti, hanki hyvät raaka-aineet ja lupaa hoitaa tiskitkin.', low:20, high:65, icon:'🍋'},
    {interest:'ruoka', title:'Erikoismauste, jota ei vielä löydy kaapista', kind:'KEITTIÖN LÖYTÖ', text:'Yksi hyvä mauste tai kastike on hauskempi kuin iso setti tuttuja perusmausteita.', low:7, high:30, icon:'🍋'},
    {interest:'ruoka', title:'Kaiverrettu puinen tarjoilulauta', kind:'KEITTIÖN KESTOHITTI', text:'Pieni nimikirjain tai sisäpiirin vitsi tekee käyttöesineestä juuri hänen näköisensä.', low:25, high:75, icon:'🍋'},
    {interest:'musiikki', title:'Vinyylikaupan löytöretki', kind:'ELÄMYS', text:'Vie saaja selaamaan levyhyllyjä ja anna hänen valita se yksi, jota hän ei raaski ostaa.', low:15, high:60, icon:'♫'},
    {interest:'musiikki', title:'Keikkaliput paikalliseen löytöön', kind:'YHTEINEN HETKI', text:'Tutki pienten keikkapaikkojen ohjelmaa. Uusi suosikki voi löytyä lähempää kuin arvaatte.', low:20, high:75, icon:'♫'},
    {interest:'musiikki', title:'Soittolista yhteisestä vuodesta', kind:'OMATEKOINEN', text:'Tee lista kappaleista, joihin liittyy yhteinen muisto, ja kirjoita tarina muutaman valinnan taakse.', low:0, high:15, icon:'♫'},
    {interest:'musiikki', title:'Levysoitintarvikkeet tai artistijulkaisu', kind:'HARRASTAJALLE', text:'Puhdistusharja, kehystetty keikkajuliste tai suosikkiartistin erikoispainos voi osua nappiin.', low:12, high:70, icon:'♫'},
    {interest:'kirjat', title:'Kirjakaupan oma löytöpaketti', kind:'KIRJAYLLÄTYS', text:'Valitse kirja hänen lempigenrestään, mutta eri kirjailijalta kuin tavallisesti.', low:18, high:35, icon:'▤'},
    {interest:'kirjat', title:'Lukutunti kahvilassa', kind:'YHTEINEN HETKI', text:'Tarjoa kahvit, rauhallinen pöytä ja aikaa lukea. Mukaan voi liittää pienen kirjakauppalahjakortin.', low:10, high:40, icon:'▤'},
    {interest:'kirjat', title:'Kirjankannet esiin -teline', kind:'KÄYTTÖESINE', text:'Lukija voi laittaa kesken olevan kirjan näkyville ja vaihtaa esille aina uuden kannen.', low:15, high:45, icon:'▤'},
    {interest:'kirjat', title:'Käytetty klassikko omistuskirjoituksella', kind:'AJATUKSELLINEN', text:'Etsi hyväkuntoinen painos kirjasta, josta itse pidit, ja kerro miksi se tuli mieleen.', low:5, high:30, icon:'▤'},
    {interest:'puutarha', title:'Siemenkirje seuraavaa vuodenaikaa varten', kind:'PIENI KASVATUS', text:'Valitse muutama helppo tai erikoinen lajike ja kirjoita mukaan, milloin ne kylvetään.', low:8, high:25, icon:'✿'},
    {interest:'puutarha', title:'Puutarhamyymälän yhteinen kierros', kind:'ELÄMYS', text:'Lupaa kantaa mullat ja anna saajan valita kasvi, jolle löytyy oikeasti paikka.', low:20, high:70, icon:'✿'},
    {interest:'puutarha', title:'Hyvät oksasakset tai puutarhakäsineet', kind:'PAREMPI PERUSJUTTU', text:'Harrastaja arvostaa usein yhtä laadukasta työkalua enemmän kuin koriste-esinettä.', low:18, high:60, icon:'✿'},
    {interest:'puutarha', title:'Ruukku, jonka maalaatte yhdessä', kind:'YHTEINEN HETKI', text:'Hanki saviruukku ja maalit. Lahjaan kuuluu iltapäivä ja kasvi, joka muuttaa saman tien uuteen kotiinsa.', low:12, high:40, icon:'✿'},
    {interest:'korut', title:'Pieni koru paikalliselta tekijältä', kind:'KÄSITYÖLÖYTÖ', text:'Etsi tekijä, jonka töissä on saajan tyyliin sopiva muoto tai materiaali. Lisää mukaan tekijän tarina.', low:25, high:100, icon:'✧'},
    {interest:'korut', title:'Kivien tunnistusretki tai korupaja', kind:'YHTEINEN HETKI', text:'Työpaja antaa saajalle myös muiston ja taidon. Sopii erityisesti uteliaalle materiaalien ystävälle.', low:35, high:120, icon:'✧'},
    {interest:'korut', title:'Kivinäyte tai mineraali kokoelmaan', kind:'KOKOELMALÖYTÖ', text:'Selvitä ensin, mitä saajalla jo on. Pieni paikallinen mineraali ja löytöpaikan tiedot tekevät siitä kiinnostavamman.', low:10, high:65, icon:'✧'},
    {interest:'korut', title:'Korujen säilytysrasia matkoille', kind:'ARKINEN APU', text:'Pehmeästi vuorattu matkakotelo pitää suosikkikorut järjestyksessä reissussa ja kotona.', low:12, high:50, icon:'✧'},
    {interest:'pelaaminen', title:'Pelihyllyn seuraava yhteispeli', kind:'YHTEINEN HETKI', text:'Valitse peli, jossa voi pelata yhdessä. Tarkista ensin laite, pelialusta ja pelaajien määrä.', low:15, high:70, icon:'⌘'},
    {interest:'pelaaminen', title:'Pelipaikan pieni mukavuuspäivitys', kind:'KÄYTTÖESINE', text:'Mukava hiirimatto, ohjaimen lataustelakka tai pöydän siistijä toimii, kun tunnet laitteen.', low:12, high:55, icon:'⌘'},
    {interest:'pelaaminen', title:'Pelitauon herkkuboksi', kind:'TAUKOEVÄS', text:'Kokoa helppoja herkkuja seuraavaa pelailuiltaa varten ja lisää mukaan kutsu yhteiseen peliin.', low:10, high:35, icon:'⌘'},
    {interest:'pelaaminen', title:'Lahjakortti oikeaan pelipalveluun', kind:'VARMA VALINTA', text:'Tarkista palvelu ja alue ennen ostoa. Lyhyt viesti siitä, minkä pelin itse valitsisit, tekee siitä henkilökohtaisemman.', low:15, high:75, icon:'⌘'},
    {interest:'liikunta', title:'Uusi reitti ja palauttava kahvi', kind:'YHTEINEN HETKI', text:'Valitse lajille sopiva reitti, varaa aika ja päätä lenkki paikkaan, jossa voi istahtaa.', low:5, high:35, icon:'↗'},
    {interest:'liikunta', title:'Laadukas juomapullo tai treenipyyhe', kind:'KÄYTTÖESINE', text:'Pieni päivitys kulkee mukana viikosta toiseen. Valitse kestävä materiaali ja helposti pestävä malli.', low:15, high:45, icon:'↗'},
    {interest:'liikunta', title:'Kokeilukerta uudessa lajissa', kind:'ELÄMYS', text:'Kiipeily, padel tai tanssitunti voi avata uuden harrastuksen. Valitse saajalle sopiva taso.', low:18, high:65, icon:'↗'},
    {interest:'liikunta', title:'Pieni huoltolahja harrastusvälineelle', kind:'HARRASTAJALLE', text:'Pyörän huolto, suksien voitelu tai varusteen tarkistus on lahja, joka auttaa seuraavaa treeniä.', low:20, high:90, icon:'↗'},
    {interest:'kahvi', title:'Pienpaahtimon kahvitasting kotona', kind:'MAKUPALA', text:'Valitse kolme eri paahtoa, hauduttakaa ne rinnakkain ja arvatkaa suosikki sokkona.', low:18, high:45, icon:'☕'},
    {interest:'kahvi', title:'Kahvila-aamiainen ja hidas aamu', kind:'YHTEINEN HETKI', text:'Kirjoita korttiin aamu, jolloin ei ole kiirettä. Varaa pöytä tai tee tarjottavat itse.', low:15, high:60, icon:'☕'},
    {interest:'kahvi', title:'Käsikäyttöinen maidonvaahdotin tai kaadin', kind:'PIENI PÄIVITYS', text:'Sopii kahvin tai teen tekijälle, joka nauttii myös valmistamisen pienistä vaiheista.', low:12, high:55, icon:'☕'},
    {interest:'kahvi', title:'Teelaatikon maistelusetti', kind:'HETKI HÖYRYÄ', text:'Kokoa muutama laadukas irtotee ja pieni purkki hunajaa. Lisää mukaan oma iltapäivän teehetki.', low:12, high:40, icon:'☕'},
    {interest:'yllata', title:'Kolmen hyvän asian kirje', kind:'OMATEKOINEN', text:'Kirjoita kolme asiaa, joita arvostat saajassa. Pieni, henkilökohtainen viesti voi olla koko lahja.', low:0, high:0, icon:'✳'},
    {interest:'yllata', title:'Lahjakortti yhteiselle kävelylle', kind:'YHTEINEN HETKI', text:'Valitse kiva lähireitti, kirjoita kutsu ja ota mukaan termarikahvit tai saajan lempieväs.', low:0, high:5, icon:'✳'},
    {interest:'yllata', title:'Lempikarkki ja käsin valittu kortti', kind:'PIENI ILO', text:'Tuttu herkku tuntuu lahjalta, kun lisäät mukaan viestin siitä, miksi juuri se tuli mieleen.', low:5, high:15, icon:'✳'},
    {interest:'yllata', title:'Yhteisen muiston valokuva', kind:'PIENI MUISTO', text:'Tulosta yhteinen kuva ja kirjoita taakse pieni tarina hetkestä, jonka haluaisit muistaa.', low:2, high:12, icon:'✳'},
    {interest:'yllata', title:'Yllätyskirje, jossa on kolme yhteistä suunnitelmaa', kind:'OMATEKOINEN', text:'Yksi pieni, yksi vähän isompi ja yksi täysin arkinen juttu, jonka teette yhdessä.', low:0, high:30, icon:'✳'},
    {interest:'yllata', title:'Lähialueen uusi elämys', kind:'ELÄMYS', text:'Etsi paikka tai tekeminen, josta ette ole ennen kuulleet. Anna saajan valita kahdesta vaihtoehdosta.', low:20, high:75, icon:'✳'},
    {interest:'yllata', title:'Pieni kori saajan lempiasioista', kind:'OMAN NÄKÖINEN', text:'Kolme pientä suosikkia, joita hän ei ehkä itse ostaisi: maku, tuoksu, väri tai muisto.', low:15, high:50, icon:'✳'},
    {interest:'yllata', title:'Lahjakortti, jossa on tarkka ehdotus', kind:'VARMA VALINTA', text:'Pelkkä lahjakortti voi tuntua etäiseltä. Kerro kortissa, mihin juuri toivot hänen sen käyttävän.', low:20, high:100, icon:'✳'}
  ];
  const form = document.querySelector('#gift-form');
  const results = document.querySelector('#idea-results');
  const title = document.querySelector('#results-title');
  const kicker = document.querySelector('#results-kicker');
  const copyButton = document.querySelector('#copy-button');
  if (!form || !results) return;
  let lastSelection = [];
  const occasionLabels = {synttärit:'syntymäpäivään', joulu:'jouluun', kiitos:'kiitokseksi', valmistuminen:'valmistujaisiin', ihan_muuten:'ihan muuten vaan'};
  const relationshipLabels = {ystävä:'ystävälle', kumppani:'kumppanille', vanhempi:'vanhemmalle', sisarus:'sisarukselle', kollega:'kollegalle', muu:'tärkeälle ihmiselle'};
  const interestAudiences = {retkeily:'retkeilijälle', ruoka:'kokkaajalle', musiikki:'musiikinystävälle', kirjat:'lukijalle', puutarha:'puutarhurille', korut:'koruista ja kivistä kiinnostuneelle', pelaaminen:'pelaajalle', liikunta:'liikkujalle', kahvi:'kahvin ja teen ystävälle'};
  const colors = ['card-coral','card-lilac','card-yellow','card-green','card-blue','card-pink'];
  function selected() {
    const data = new FormData(form);
    return {interest:data.get('interest') || 'retkeily', occasion:data.get('occasion') || 'synttärit', relation:data.get('relation') || 'ystävä', budget:Number(data.get('budget') || 35)};
  }
  function updateUrl(selection) {
    const url = new URL(location.href);
    url.searchParams.set('aihe', selection.interest);
    url.searchParams.set('tilanne', selection.occasion);
    url.searchParams.set('budjetti', String(selection.budget));
    history.replaceState({}, '', url);
  }
  function render(shuffle = false) {
    const selection = selected();
    let pool = ideas.filter(item => item.interest === selection.interest && item.high <= selection.budget);
    if (selection.interest !== 'yllata' && pool.length < 3) {
      const broad = ideas.filter(item => item.interest === 'yllata' && item.high <= selection.budget);
      pool = [...pool, ...broad];
    }
    if (shuffle) pool = [...pool].sort(() => Math.random() - .5);
    const chosen = pool.slice(0,3);
    lastSelection = chosen;
    title.innerHTML = selection.interest === 'yllata' ? 'Yksi hyvä alku <em>yllätykselle.</em>' : `Ideoita <em>${interestAudiences[selection.interest]}.</em>`;
    kicker.textContent = `PULMA: LAHJA ${relationshipLabels[selection.relation]} · ${occasionLabels[selection.occasion].toUpperCase()}`;
    results.innerHTML = chosen.map((idea,index) => `<article class="result-card ${colors[(index + (shuffle ? Math.floor(Math.random()*colors.length) : 0)) % colors.length]}"><span class="result-index">IDEA 0${index+1} · ${idea.kind}</span><h4>${idea.title}</h4><p>${idea.text}</p><div class="result-bottom"><span>${idea.low === 0 ? 'itse tehty / pieni kulu' : `noin ${idea.low}–${idea.high} €`}</span><span aria-hidden="true">${idea.icon}</span></div></article>`).join('');
    updateUrl(selection);
    copyButton.textContent = 'Kopioi nämä ideat ↗';
  }
  form.addEventListener('submit', event => {event.preventDefault();render();document.querySelector('.results').scrollIntoView({behavior:'smooth',block:'start'});});
  document.querySelector('#shuffle-button')?.addEventListener('click', () => render(true));
  copyButton?.addEventListener('click', async () => {
    const plain = lastSelection.map((idea,index) => `${index+1}. ${idea.title}\n${idea.text}`).join('\n\n') + `\n\nLöydä omat ideasi: ${location.href}`;
    try { await navigator.clipboard.writeText(plain); copyButton.textContent = 'Kopioitu — anna idean kiertää ✳'; }
    catch { copyButton.textContent = 'Kopiointi ei onnistunut tällä selaimella'; }
  });
  const query = new URLSearchParams(location.search);
  const queryInterest = query.get('aihe');
  if (queryInterest && form.querySelector(`[name="interest"][value="${queryInterest}"]`)) {
    form.querySelector(`[name="interest"][value="${queryInterest}"]`).checked = true;
    const budget = query.get('budjetti');
    if (budget && form.querySelector(`[name="budget"][value="${budget}"]`)) form.querySelector(`[name="budget"][value="${budget}"]`).checked = true;
    const occasion = query.get('tilanne');
    if (occasion && form.querySelector(`[name="occasion"] option[value="${occasion}"]`)) form.querySelector('[name="occasion"]').value = occasion;
  }
  render();
})();
