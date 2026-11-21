(() => {
  const priceRanges = [[0, 5], [7, 14], [16, 24], [25, 35], [38, 55], [58, 75], [80, 125], [130, 280]];
  const bands = [15, 35, 75, 150];
  const catalog = {
    retkeily: {icon:'⛰', audience:'retkeilijälle', items:[
      ['Itse tehty retkieväsrasia','Pakkaa mukaan pari hyvää evästä ja käsin piirretty kartta teidän seuraavalle retkelle.'],
      ['Lämmin juoma ja uusi lähireitti','Termarikahvit, suklaapatukka ja valmiiksi valittu polku tekevät pienen retken.'],
      ['Retkipyyhe tai istuinalusta','Kevyt pikkuvaruste löytää paikkansa repusta.'],
      ['Kuksa ja makkaratikku','Klassinen retkipari nuotiolle — tällaisia settejä löytyy noin 25 eurolla.'],
      ['Hyvä otsalamppu','Valitse ladattava malli, jossa valo riittää myös pimeälle polulle.'],
      ['Riippumatto päiväretkille','Pakkaa mukaan kevyt malli, joka kulkee helposti repussa.'],
      ['Päiväreppu tunnetulta merkiltä','Noin sadalla eurolla löytyy jo retkikäyttöön tehtyjä, mukavia malleja.'],
      ['Kahden hengen teltta tai laadukas makuupussi','Yhteiseen reissuun tai vuosien käyttöön tarkoitettu varuste on isompi panostus.']
    ]},
    ruoka: {icon:'🍋', audience:'ruoan ystävälle', items:[
      ['Kolme itse tehtyä mausteseosta','Sekoita pieniin purkkeihin hänen lempparimaut ja lisää omat nimet tarroihin.'],
      ['Leipomon aamupala kahdelle','Hae tuoreet pullat, hyvä kahvi ja syy pitää hidas aamu.'],
      ['Chiliöljy tai erikoismauste','Pieni purkki voi muuttaa arkiruoan ihan uudeksi jutuksi.'],
      ['Lähituottajan herkkukassi','Valitse jotain makeaa, suolaista ja sellaista, mitä hän ei ole vielä maistanut.'],
      ['Kokkauskirja ja hyvä raaka-aine','Poimi kirja hänen lempikeittiöstään ja lisää mukaan yksi reseptin erikoisjuttu.'],
      ['Yhteinen kokkausilta','Osta raaka-aineet kunnolliseen menuun ja lupaa hoitaa tiskit.'],
      ['Kokkauskurssi tai maisteluilta','Esimerkiksi pastan, suklaan tai viinin ympärille rakennettu elämys.'],
      ['Illallinen huippuravintolassa','Valitse paikka, josta hän on puhunut — tai anna lahjakortti valittavaksi.']
    ]},
    musiikki: {icon:'♫', audience:'musiikki-ihmiselle', items:[
      ['Oma soittolista ja keikkamuisto','Kokoa biisejä yhteisistä hetkistä ja kirjoita mukaan pieni tarina.'],
      ['Käytetty levy yllätyksenä','Etsi hyväkuntoinen löytö tutulta artistilta tai genrestä.'],
      ['Keikkajuliste tai levypussi','Pieni pala musiikkia kotiin tai levyhyllylle.'],
      ['Vinyylikaupan oma kierros','Lähde mukaan ja anna hänen valita yksi levy itse.'],
      ['Puhdistussetti vinyyleille','Hyödyllinen päivitys levyharrastajalle, jolla on jo soitin.'],
      ['Keikkaliput pienelle klubille','Noin 60–75 eurolla voi löytyä kaksi lippua tai hyvä paikka isommalle keikalle.'],
      ['Laadukkaat kuulokkeet','Valitse käyttötavan mukaan: työmatkalle, kotikuunteluun tai treeniin.'],
      ['Levysoitin tai festaripäivä','Kun musiikki on iso osa arkea, yhteinen festaripäivä tai hyvä soitin jää mieleen.']
    ]},
    kirjat: {icon:'▤', audience:'lukijalle', items:[
      ['Käytetty kirja omistuskirjoituksella','Valitse oma suosikki ja kerro, miksi haluat antaa juuri sen eteenpäin.'],
      ['Itse tehty lukulista ja kirjanmerkki','Kolme kirjaa, yksi hyvä kahvilavinkki ja pahvista leikattu kirjanmerkki.'],
      ['Uutuuskirja tutusta genrestä','Valitse kirjailija, jota hän ei ole vielä kokeillut.'],
      ['Kirjakaupan lahjakortti ja täsmävinkki','Kirjoita korttiin, minkä hyllyn ääreen kannattaa suunnata.'],
      ['Kaunis lukulamppu','Pieni pöytä- tai kirjanlukuvalo helpottaa iltalukemista.'],
      ['Kirjailijatapahtuma kahdelle','Liput keskusteluun tai kirjallisuusfestareille tuovat lukemiseen uuden sävyn.'],
      ['Äänikirja- tai e-kirjalaitteen lahjakortti','Sopii lukijalle, joka kuuntelee tai lukee paljon puhelimella tai lukulaitteella.'],
      ['Lukuloma tai kirjallisuusviikonloppu','Yöpyminen, kirjakauppa ja aikaa lukea — siinäpä kokonainen lahja.']
    ]},
    puutarha: {icon:'✿', audience:'puutarhurille', items:[
      ['Siemenkirje seuraavaa kautta varten','Valitse pari erikoista lajiketta ja lisää mukaan hassut kasvatusnimet.'],
      ['Pistokas kivassa purkissa','Ota kasvi omasta viherkokoelmasta ja kirjoita mukaan sen kasvutarina.'],
      ['Puutarhakäsineet tai siemenet','Pieni hyödyke, jolle löytyy käyttöä seuraavassa kylvössä.'],
      ['Maalaamaton saviruukku ja värit','Järjestä yhteinen ruukun tuunaushetki.'],
      ['Hyvät oksasakset','Valitse harrastuskäyttöön sopiva, kestävä perusmalli.'],
      ['Puutarhamyymälän valintakierros','Anna hänen valita oma kasvi ja tarjoa kahvit päälle.'],
      ['Laadukas istutuslaatikko','Parvekkeelle tai kasvimaalle sopiva, kestävä laatikko tekee tilaa uudelle kasvulle.'],
      ['Puutarhakurssi tai kasvihuonepäivä','Päivä taimistossa, kurssilla tai kasvitieteellisessä puutarhassa.']
    ]},
    korut: {icon:'✧', audience:'korujen ja kivien ystävälle', items:[
      ['Itse tehty kivien löytöretki','Pakkaa mukaan termari ja etsi yhdessä kiinnostavia kiviä rantapolulta.'],
      ['Kaunis mineraali tai korurasia','Pieni löytö kokoelmaan tai korut siististi talteen.'],
      ['Kivinäyte tai siro koru','Valitse materiaali, jota hän keräilee tai käyttää mielellään.'],
      ['Paikallisen tekijän korvakorut','Noin 30 eurolla löytyy jo monenlaisia käsintehtyjä koruja.'],
      ['Korumatka-rasia ja kaulakoru','Yhdistä käytännöllinen säilytys pieneen korulahjaan.'],
      ['Kivien tunnistus- tai korupaja','Yhteinen kurssi, josta lähtee kotiin myös oma luomus.'],
      ['Hopeakoru paikalliselta tekijältä','Valitse hänen tyyliinsä sopiva muoto ja tutustu korun materiaaliin.'],
      ['Jalokivi tai uniikki tilaustyö','Kysy tekijältä aitoustiedot ja valitse kivi tai koru, jolla on oma tarina.']
    ]},
    pelaaminen: {icon:'⌘', audience:'pelaajalle', items:[
      ['Peliaiheinen tarra tai itse tehty lahjakortti','Lupaa yhteinen peli-ilta ja valitse mukaan hänen lempiherkkunsa.'],
      ['Pelipalvelun pieni saldo','Tarkista ensin, mitä alustaa ja aluetta hän käyttää.'],
      ['Uusi peli alelaarista tai käytettynä','Kysy kaverilta tai tarkista, ettei peli ole jo omassa hyllyssä.'],
      ['Pelilahjakortti','Valitse oikea palvelu ja anna saajan poimia seuraava peli itse.'],
      ['Pelihiiri tai ohjaimen lataustelakka','Käytännöllinen päivitys, kun tiedät hänen laitteensa.'],
      ['Mukava kuulokemikrofoni','Noin 60–75 eurolla saa jo peli-iltoihin sopivan headsetin.'],
      ['Mekaaninen näppäimistö','Valitse näppäintuntuma ja koko saajan pöydän mukaan.'],
      ['Konsoli, VR-elämys tai pelituoli','Isompi lahja harrastajalle, jonka laitteista ja toiveista tiedät jo jotain.']
    ]},
    liikunta: {icon:'⚽', audience:'liikkujalle', items:[
      ['Reittikortti ja palautuskahvi','Suunnittele uusi kävely- tai pyöräilyreitti ja hoida eväät.'],
      ['Treenipyyhe tai juoksuvyö','Kevyt ja helppo ottaa käyttöön ilman kokotaulukkoa.'],
      ['Juomapullo tai treenisukat','Arjen varma varuste, jos tiedät lajin ja koon.'],
      ['Kokeilukerta padeliin tai kiipeilyyn','Yksi kerta uutta lajia ja yhteinen jälkipuinti.'],
      ['Lajiin sopiva palautusväline','Esimerkiksi rulla, hierontapallo tai laadukas treenikuminauha.'],
      ['Urheiluhieronta tai lajikokeilu','Anna palautumisaikaa tai uusi taito.'],
      ['Urheilukello tai laadukkaat kengät','Valitse vasta, kun laji, koko ja saajan toive ovat selvillä.'],
      ['Henkilökohtainen valmennus tai viikonloppukurssi','Aikaa treenata ja oppia ohjatusti omassa lajissa.']
    ]},
    kahvi: {icon:'☕', audience:'kahvin ja teen ystävälle', items:[
      ['Teepussit maisteluun','Valitse kolme erilaista makua ja kirjoita oma suosikkijärjestys.'],
      ['Pienpaahtimon kahvipussi','Kokeile paahtoa, jota lähikaupan hyllyltä ei löydy.'],
      ['Kahvila-aamiainen tai teetasting kotona','Pieni herkkuhetki kahdelle, ilman sen kummempaa ohjelmaa.'],
      ['Käsimylly tai kaunis teenhaudutin','Arkinen keittiöväline, joka pääsee heti käyttöön.'],
      ['Käsivaahdotin ja kahvipavut','Pienet päivitykset omaan kahvilaan.'],
      ['Pienpaahtimon kahvitasting','Tilaa muutama erilainen paahto ja maistelkaa sokkona.'],
      ['Laadukas vedenkeitin tai kahvimylly','Harrastajalle, joka huomaa erot kuppiin asti.'],
      ['Kahvikurssi tai espresso-työpiste','Päivä baristan opissa tai kotiin kunnon kahvikone.']
    ]},
    vaatteet: {icon:'✳', audience:'tyyli-ihmiselle', items:[
      ['Kirpparilöytö hänen tyyliinsä','Etsi uniikki huivi, pinssi tai laadukas käytetty asuste.'],
      ['Hauskat sukat tai pipo','Valitse väri, jota hän oikeasti käyttää.'],
      ['Laadukas huivi tai vyö','Ajaton asuste toimii, kun tunnet hänen tyylinsä.'],
      ['Pehmeä merinopipo tai lompakko','Hyvä perusjuttu käyttöön eikä kaappiin.'],
      ['Villapaita tai laadukas yöasu','Valitse materiaali ja koko, jotka sopivat saajalle.'],
      ['Valitse itse -ostospäivä','Kutsu hänet lempiliikkeeseen ja tarjoa ostosbudjetti.'],
      ['Suomalaisen suunnittelijan laukku','Pieni mallisto tai käyttöön tehty nahka-asuste.'],
      ['Mittatilausvaate tai design-takki','Isompi yllätys, kun tiedät koon ja tyylin tarkasti.']
    ]},
    kauneus: {icon:'✿', audience:'kauneusjuttujen ystävälle', items:[
      ['Itse tehty hemmotteluilta','Kasvonaamio, lämmin juoma ja ilta ilman aikataulua.'],
      ['Käsivoide tai kasvonaamio','Valitse tuttu merkki tai hajusteeton vaihtoehto.'],
      ['Korealaisen kosmetiikan kasvonaamiot','Parin tuotteen testipaketti uudesta sarjasta.'],
      ['Tuoksukynttilä ja käsivoide','Pieni rentoutumishetki pakettiin.'],
      ['Suosikkituotteen täydennys','Osta sitä, mitä hän oikeasti käyttää — ei sokkona uutta rutiinia.'],
      ['Manikyyri tai kasvohoito','Varaa hoito paikkaan, josta hän jo pitää.'],
      ['Laadukas hiustenmuotoilija tai ihonhoitosetti','Valitse vain, jos tiedät, mitä hän kaipaa.'],
      ['Kylpyläpäivä tai kauneushoito kahdelle','Yhteinen vapaapäivä tekee lahjasta kokonaisen.']
    ]},
    lautapelit: {icon:'♟', audience:'peliporukan vetäjälle', items:[
      ['Itse tehty pelipäiväkutsu','Kirjoita päivämäärä, kokoa porukka ja lupaa tuoda naposteltavat.'],
      ['Korttipeli tai pieni seurapeli','Taskukokoinen peli sopii mökille ja reissuun.'],
      ['Käytetty lautapeli hyväkuntoisena','Tarkista, että kaikki osat ja säännöt löytyvät.'],
      ['Uusi peli peliporukan makuun','Yhteistyö, bluffaus vai nopea korttipeli? Valitse ryhmän mukaan.'],
      ['Lisäosa tuttuun suosikkiin','Tarkista ensin oikea versio ja se, että peruspeli löytyy.'],
      ['Pakohuone kahdelle tai porukalle','Yhteinen peli-ilta kodin ulkopuolella.'],
      ['Erikoispainos tai pelimatto','Päivitä peli, jota pöydässä jo pelataan.'],
      ['Pelipöytä tai peliviikonloppu','Kokoa porukka, mökki ja pitkä viikonloppu lautapelien ääreen.']
    ]},
    koti: {icon:'⌂', audience:'kodinlaittajalle', items:[
      ['Kirpparin pieni sisustuslöytö','Valitse esine, jolla on tarina eikä vain pölynhyllypaikka.'],
      ['Kiva keittiöpyyhe tai kynttilänjalka','Pieni väripilkku, jonka tyyli sopii kotiin.'],
      ['Kasvi tai persoonallinen muki','Valitse jotain, jolle löytyy käyttöä tai valoa.'],
      ['Keramiikkamuki paikalliselta tekijältä','Käsintehty käyttöesine tuntuu heti omalta.'],
      ['Laadukas viltti tai tarjoilulauta','Valitse väri ja koko kodin mukaan.'],
      ['Keramiikkapaja kahdelle','Tehkää omat mukit, kulhot tai vähän vino maljakko.'],
      ['Design-valaisin tai taideprintti','Valitse tila ja tyyli edellä, ei sokkona trendin perusteella.'],
      ['Taide-esine tai sisustussuunnittelijan tunti','Yhteinen valintahetki vähentää hutiostoksen riskiä.']
    ]},
    lemmikit: {icon:'🐾', audience:'lemmikki-ihmiselle', items:[
      ['Lemmikin suosikkiherkut','Tarkista ensin, mitä eläin saa syödä ja mistä se tykkää.'],
      ['Itse tehty lelu tai nimikyltti','Tee lahja lemmikille, mutta valitse turvalliset materiaalit.'],
      ['Koirametsä- tai kissakahvilaretki','Yhteinen hetki lemmikin ehdoilla.'],
      ['Personoitu muki tai avaimenperä','Lemmikin kuva tai nimi kulkee mukana arjessa.'],
      ['Laadukas talutin tai aktivointilelu','Valitse eläimen koon ja tavan mukaan.'],
      ['Kuvaushetki lemmikistä','Varaa kuvaaja tai järjestä oma pieni potrettisessio.'],
      ['Lemmikin peti tai ulkoiluvaruste','Tarkista koko ja nykyinen varustus ennen hankintaa.'],
      ['Koirakoulutus tai viikonloppu lemmikin kanssa','Yhteistä tekemistä, josta sekä ihminen että eläin hyötyvät.']
    ]},
    elamykset: {icon:'✷', audience:'uusia kokemuksia rakastavalle', items:[
      ['Auringonlaskukävely ja eväät','Valitse paikka, johon ette ole vielä eksyneet.'],
      ['Museo- tai keikkalippu','Pieni irtiotto yhdessä — tarkista päivämäärä ennen ostoa.'],
      ['Karting tai minigolf','Helppo yhteinen elämys, johon ei tarvitse varautua viikkoa.'],
      ['Pakohuone tai brunssi kahdelle','Valitse tekeminen, josta saaja jo innostuu.'],
      ['Maalaus- tai kokkauskurssi','Uusi taito ja oma teos tai herkku mukaan.'],
      ['Lasinpuhalluskurssi kahdelle','Kokemusesimerkki maksaa noin 119 euroa kahdelta.'],
      ['Yö hotellissa omassa kaupungissa','Pieni loma ilman pitkää matkasuunnitelmaa.'],
      ['Lentoelämys tai viikonloppureissu','Esimerkiksi varjoliito on jo usean sadan euron lahja.']
    ]},
    kalastus: {icon:'🎣', audience:'kalastajalle', items:[
      ['Itse tehty viehepurkin etiketti','Koristele pieni rasia lempivieheille ja lisää mukaan eväät retkelle.'],
      ['Kalaretkieväät termariin','Kahvi, lämmin juoma ja jotain hyvää pitkälle päivälle vesillä.'],
      ['Viehe tai perukkeet tuttuun lajiin','Selvitä ensin, kalastaako hän jigillä, pilkillä vai heittovavalla.'],
      ['Fileointiveitsi tai vieherasia','Käyttökelpoinen lahja, kun tiedät mitä kalastaja jo omistaa.'],
      ['Lämpimät kalastussukat tai termospullo','Sopii vesille ja muillekin ulkoilureissuille.'],
      ['Kalastusliikkeen lahjakortti','Anna harrastajan valita juuri oikea viehe tai väline.'],
      ['Laadukas kalastusvaate','Esimerkiksi säänkestävä takki tai lämmin välikerros.'],
      ['Opastettu kalastusretki','Päivä vesillä oppaan kanssa tai uusi kalastuspaikka viikonlopuksi.']
    ]},
    askartelu: {icon:'✂', audience:'käsillä tekijälle', items:[
      ['Itse tehty aloituspakkaus','Pakkaa lankaa, paperia tai helmiä pieneen kokeilusettiin.'],
      ['Erikoiskynät tai paperipakka','Pieni laadukas lisä seuraavaan projektiin.'],
      ['Neulelanka tai maalaustarvikkeet','Valitse materiaali hänen keskeneräiseen tai seuraavaan työhönsä.'],
      ['Aloittelijan kirjonta- tai savisetti','Valmis kokeilupakkaus tekee aloittamisesta helppoa.'],
      ['Hyvät sakset tai sivellinsetti','Yksi laadukas työkalu kestää monta projektia.'],
      ['Keramiikka- tai kirjontakurssi','Kokeilkaa uutta tekniikkaa yhdessä.'],
      ['Kunnon ompelu- tai piirustustarvike','Päivitä väline, jonka hän jo tietää tarvitsevansa.'],
      ['Työpaja tai laadukas ompelukone','Iso harrastuslahja, kun tiedät mitä seuraava projekti vaatii.']
    ]}
  };
  const wildcard = [
    [
      ['Kolme hyvää asiaa kirjeessä','Kirjoita kolme asiaa, joista hänessä tykkäät. Nolla euroa ja iso osuma.'],
      ['Yhteinen kävely ja termarikahvit','Valitse uusi lähireitti ja hoida eväät valmiiksi.'],
      ['Lempikarkki ja sisäpiirivitsi','Pieni herkku, jonka valitsit juuri häntä ajatellen.']
    ],
    [
      ['Kuva yhteisestä hetkestä','Tulosta kuva ja kirjoita taakse, miksi muistat sen.'],
      ['Yllätyspussi hänen lempijutuistaan','Kokoa pieni herkku, hauska löytö ja käsin kirjoitettu viesti.'],
      ['Aamiaistreffit sinun tarjoamanasi','Varaa pöytä tai kata kotona. Tällä kertaa hän saa vain tulla paikalle.']
    ],
    [
      ['Lahjakortti tarkalla ehdotuksella','Kirjoita mukaan mitä toivotte tekevänne sillä yhdessä.'],
      ['Yhteinen retki ja kunnon eväät','Valitse paikka, jossa kumpikaan ei ole vielä käynyt.'],
      ['Liput paikalliseen tapahtumaan','Pieni keikka, näyttely tai peli — valitse saajan maun mukaan.']
    ],
    [
      ['Yllätyspäivä hänen lempijuttujensa ympärillä','Suunnittele päivä hänen kiinnostuksensa mukaan ja hoida järjestelyt.'],
      ['Kahden hengen miniloma','Yksi yö, rauhallinen aamu ja uusi paikka tutkittavaksi.'],
      ['Lahjakortti valittuun elämykseen','Valitse laji tai paikka, josta hän on jo puhunut.']
    ]
  ];
  const ideas = [];
  const rangeByBand = priceRanges.map((range, index) => ({low:range[0], high:range[1], band:bands[Math.floor(index / 2)]}));
  for (const [interest, group] of Object.entries(catalog)) {
    group.items.forEach(([title, text], index) => ideas.push({interest, title, text, low:rangeByBand[index].low, high:rangeByBand[index].high, band:rangeByBand[index].band, kind:index % 2 ? 'PIENI LÖYTÖ' : 'HYVÄ IDEA', icon:group.icon}));
  }
  wildcard.forEach((bandIdeas, bandIndex) => bandIdeas.forEach(([title, text], index) => ideas.push({interest:'yllata', title, text, low:priceRanges[bandIndex * 2 + index % 2][0], high:priceRanges[bandIndex * 2 + index % 2][1], band:bands[bandIndex], kind:'KAUPPIAAN JOKERI', icon:'✳'})));

  const form = document.querySelector('#gift-form');
  const results = document.querySelector('#idea-results');
  const title = document.querySelector('#results-title');
  const kicker = document.querySelector('#results-kicker');
  const copyButton = document.querySelector('#copy-button');
  if (!form || !results) return;
  let lastSelection = [];
  const occasionLabels = {synttärit:'synttäreihin', joulu:'jouluksi', kiitos:'kiitokseksi', valmistuminen:'valmistujaisiin', ihan_muuten:'ihan muuten vaan'};
  const relationshipLabels = {ystävä:'kaverille', kumppani:'puolisolle', vanhempi:'äidille tai isälle', sisarus:'sisarukselle', kollega:'työkaverille', muu:'jollekin tärkeälle'};
  const budgetLabels = {15:'alle 15 €', 35:'15–35 €', 75:'36–75 €', 150:'yli 75 €'};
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
    const band = selection.budget;
    const targeted = ideas.filter(item => item.interest === selection.interest && item.band === band);
    const extras = ideas.filter(item => item.interest === 'yllata' && item.band === band);
    let chosen = selection.interest === 'yllata' ? [...targeted] : [...targeted, extras[Math.floor(Math.random() * extras.length)]];
    if (shuffle) chosen = [...chosen].sort(() => Math.random() - .5);
    lastSelection = chosen;
    title.innerHTML = selection.interest === 'yllata' ? 'Yksi hyvä alku <em>yllätykselle.</em>' : `Ideoita <em>${catalog[selection.interest]?.audience || 'lahjan etsijälle'}.</em>`;
    kicker.textContent = `ETSITÄÄN: ${relationshipLabels[selection.relation]} · ${occasionLabels[selection.occasion]} · ${budgetLabels[band]}`;
    results.innerHTML = chosen.map((idea,index) => `<article class="result-card ${colors[(index + (shuffle ? Math.floor(Math.random()*colors.length) : 0)) % colors.length]}"><span class="result-index">IDEA 0${index+1} · ${idea.kind}</span><h4>${idea.title}</h4><p>${idea.text}</p><div class="result-bottom"><span>${idea.high === 5 ? 'itse tehty · noin 0–5 €' : `noin ${idea.low}–${idea.high} €`}</span><span aria-hidden="true">${idea.icon}</span></div></article>`).join('');
    updateUrl(selection);
    copyButton.textContent = 'Kopioi ideat';
  }
  form.addEventListener('submit', event => {event.preventDefault(); render(); document.querySelector('.results').scrollIntoView({behavior:'smooth',block:'start'});});
  document.querySelector('#shuffle-button')?.addEventListener('click', () => render(true));
  copyButton?.addEventListener('click', async () => {
    const plain = lastSelection.map((idea,index) => `${index+1}. ${idea.title} (${idea.low}–${idea.high} €)\n${idea.text}`).join('\n\n') + `\n\nLöydä omat ideasi: ${location.href}`;
    try { await navigator.clipboard.writeText(plain); copyButton.textContent = 'Kopioitu, anna idean kiertää!'; }
    catch { copyButton.textContent = 'Kopiointi ei onnistunut tällä selaimella'; }
  });
  const query = new URLSearchParams(location.search);
  const queryInterest = query.get('aihe');
  if (queryInterest && form.querySelector(`[name="interest"][value="${queryInterest}"]`)) {
    form.querySelector(`[name="interest"][value="${queryInterest}"]`).checked = true;
    const budget = Number(query.get('budjetti'));
    if (bands.includes(budget) && form.querySelector(`[name="budget"][value="${budget}"]`)) form.querySelector(`[name="budget"][value="${budget}"]`).checked = true;
    const occasion = query.get('tilanne');
    if (occasion && form.querySelector(`[name="occasion"] option[value="${occasion}"]`)) form.querySelector('[name="occasion"]').value = occasion;
  }
  render();
})();
