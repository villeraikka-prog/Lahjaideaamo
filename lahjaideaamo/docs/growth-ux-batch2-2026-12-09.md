# Kasvu- ja UX-erä 2: enimmäisbudjetti ja oppaiden suosikit

Toteutuspäivä: 9.12.2026. Lähtökohta: erän 1 tuotantoversio `08d1b0eca806501f8405afaa57b8e848624439e3` (PR 30), tiedostopuu `a284d48816cb10a509340316fc165d0247ef49c3`.

## Käyttäjälle näkyvä muutos

Valitsimen pääkysymys on **Paljonko enintään?**. Uusi kävijä valitsee 15, 35, 50, 75, 150 tai 300 euron katon. Mukaan tulevat myös edullisemmat sopivat lahjat. Raja kuuluu mukaan: tasan 50 euroa sopii enintään 50 euron hakuun. Enintään 300 euroa on todellinen yläraja.

Tarkemmat rajaukset -osiossa on edelleen hintaluokkamalli. Vanhasta hakulinkistä tullessa näytetään sen alkuperäinen hintaluokka ja avataan lisärajaukset, jotta rajauksen merkitys näkyy. Pelkät kampanjaparametrit eivät muuta uuden kävijän oletusta.

Kolmen teinioppaan jatkolomakkeet käyttävät samaa enimmäisbudjettia. Oppaiden tuotekortteihin lisätty Tallenna-toiminto kokoaa kiinnostavat vaihtoehdot samaan suosikkilistaan kuin etusivun valitsin. Tilin luomista ei tarvita.

## Budjetin yhteensopivuus

| Tila | Esimerkki | Merkitys |
|---|---|---|
| Uusi enimmäissumma | `?saaja=teini&aihe=pelaaminen&budjetti=75&budjettimalli=max` | Koko lahjan tunnettu hinta tai hinta-arvion yläraja on enintään 75 euroa. |
| Vanha hintaluokkalinkki | `?saaja=teini&aihe=pelaaminen&budjetti=75` | Alkuperäinen 36–75 euron luokka ja järjestys säilyvät. |
| Vanha 50 euron linkki | `?budjetti=50` | Säilyttää alkuperäisen tiukasti alle 50 euron rajauksen. |
| Vanha 300-arvon linkki | `?budjetti=300` | Säilyttää alkuperäisen Yli 150 € -luokan; sen arvo ei tarkoittanut 300 euron kattoa. |

Uusi malli kulkee jakolinkeissä, uudelleenlatauksessa, historianavigoinnissa ja oppaan GET-lomakkeessa. Vanhoista tunnettuja valitsinparametreja sisältävistä linkeistä ei tehdä huomaamatta uusia enimmäisbudjettihakuja.

Budjetti koskee lahjan tai tuotteen hintaa. Toimitusta, matkoja tai vapaaehtoisia lisäosia ei lisätty siihen. Hintoja tai niiden havaintopäiviä ei muutettu. Pelkkä alkaen-hinta tai yhden komponentin hinta ei todista koko lahjan sopivan ylärajaan; tällaiset ideat eivät kuulu uuden enimmäisbudjetin varsinaisiin osumiin. Koko lahjaa koskeva noin X–Y -arvio käyttää ylärajaa Y ja näkyy edelleen arviona.

Jos osumia on vähän, ehdotettu rajauksen muutos säilyttää käyttäjän valitseman enimmäissumman ja vastaanottajan. Muita lahjatyyppejä, toimitusaikoja tai kiinnostuksia voi tarkastella erikseen hyväksytyllä toiminnolla.

## Laajempi valikoima, harkittu kärki

Sisältöpisteet, vastaanottajarajaukset ja lahjaperheiden monipuolisuus säilyvät käytössä. Uuden mallin tasatilanteessa konkreettinen koko lahja voi korvata kärjessä yleisen tarvikkeista tai itse tekemisestä koostuvan idean vain, jos sisältöpisteet ja kuratoitu vastaanottajasopivuus eivät heikkene. Näkyvien kauppojen, lahjaperheiden ja konseptien määrä ei vähene; yleishaussa myös teemojen vaihtelu säilyy.

Tämä ehkäisee halvan yleisidean nostamista kärkeen vain kolmannen lahjatyypin vuoksi. Järjestys ei perustu hintaan eikä tavoitteeseen käyttää koko budjettia. Itse tehdyt ja aineettomat lahjat säilyvät löydettävissä; vahvaa henkilökohtaista lahjaa ei vaihdeta heikompaan tuotteeseen. Vanhan hintaluokkamallin järjestystä tämä sääntö ei muuta.

| Haku | Vanhan hintaluokan osumat | Uuden enimmäissumman osumat |
|---|---:|---:|
| Teini, pelaaminen, 75 € | 7 | 17 |
| Ystävä, retkeily, 75 € | 6 | 13 |
| Lapsi, askartelu, 35 € | 6 | 9 |
| Ystävä, kauneus, 35 € | 5 | 8 |
| Ystävä, vaatteet, 35 € | 7 | 10 |

Retkeilyn 13 poikkeaa alkuarvion hypoteettisesta 14:stä, koska yksi pelkän alkaen-hinnan sisältävä idea ei takaa lahjan sopivan kattoon. Vanha alle 50 euron malli oli jo enimmäisrajaus; sen osumamäärä ei välttämättä kasva, koska uusi malli rajaa epäselviä kokonaishintoja pois.

Teinin 75 euron pelilahjojen alkuun tulevat esimerkiksi pelihalli (24 €), Nintendo Switch Sports (59 €) ja Boba Fett -ohjainteline (16,03 €). Lapsen 35 euron askarteluhaussa alkuun tulevat neulahuovutuspakkaus (16,55 €), vesimaalauskirja (8,90 €) ja POSCA-maalitussit (13,54 €). Molempien kärkikolmikon nykyiset sisältöpisteet ovat 4/4/4. Nämä ovat katalogin vertailuja, eivät havaittua konversiovaikutusta.

## Sama suosikkilista oppaissa ja valitsimessa

| Opas | Tallennettavia kortteja |
|---|---:|
| Lahja teinille | 8 |
| Joululahja teinille | 8 |
| Lahja teinipojalle | 5 |
| Yhteensä | 21 |

Sama tuote käyttää samaa tunnistetta eri oppaissa ja valitsimessa. Kahdesta paikasta tallentaminen ei monista tuotetta. Opaskohtainen kahden henkilön VM Karting -paketti (44 €) käyttää tunnistetta `guide-vm-karting-two`, koska valitsimen yhden henkilön karting-lahja on eri tuote. Opaskohtainen lisäkatalogi palvelee suosikkeja ja jakoa muuttamatta valitsimen hakupoolia.

Build tarkistaa opaskortin affiliate-kohteen, hinnan ja mahdollisen olemassa olevan tunnisteen. Tuotteen tai paketin vaihtuminen pysäyttää buildin, jos tallennustunniste osoittaisi väärään lahjaan. Olemassa olevat kaupalliset linkit säilyvät.

Yhteinen tallennusmoduuli säilyttää vanhan `lahjaideaamo.suosikit.v1`-muodon. Se yhdistää uusimmat muutokset ennen tallentamista ja päivittää näkymät toisen välilehden muutoksesta sekä sivulle palatessa. Jos selaimen tallennus on estetty, opas kertoo siitä ja kuljettaa nykyisen listan Suosikit-linkissä, jotta sen voi avata ja jakaa. Virhetilassa ei luvata pysyvää tallennusta.

Toissijainen Tallenna-painike sisältää näkyvän tekstin, sydänkuvakkeen, 44 pikselin kosketuskohteen ja näppäimistöfokuksen. Tila välittyy `aria-pressed`-arvolla ja yhdellä ymmärrettävällä tilaviestillä; fokus pysyy käytetyssä painikkeessa. Ilman JavaScriptiä tallennuspainiketta ei näytetä, ja oppaan sisältö, lomake sekä kauppalinkit säilyvät toimivina.

## Mittaus

Erän 1 tapahtumavastaanotto jatkuu. Valitsimen tulos- ja näkyvyystapahtumat sekä oppaan lomakkeen lähetys saavat kentän `budget_mode`, jonka arvot ovat `max` ja `band`. Näin vanhan ja uuden mallin käytöstä saatavat havainnot voi erottaa.

Oppaan tallennus ja poisto käyttävät samoja `gift_save`- ja `gift_remove`-tapahtumia kuin valitsin, arvolla `surface: guide`. Myös uusi karting-tunniste kuuluu vastaanottimen sallittuihin tunnisteisiin. Tapahtumiin ei lisätty käyttäjätunnisteita, nimikenttiä, lahjakorttitekstejä tai kokonaisia URL-osoitteita. DNT/GPC-rajaukset ja erän 1 lokituksen rajat säilyvät.

## Automaattinen varmistus

- Cloudflare-tuotantobuild onnistuu.
- Täysi testikomento: 152 hyväksyttyä testiä, ei epäonnistumisia.
- 756 vanhan haun kaikkien pää- ja yllätysehdokkaiden järjestys vastaa täsmälleen ennen muutosta tallennettua vertailutunnistetta.
- Hintarajat, tasan 50 euroa, max 300, alkaen- ja komponenttihinnat, URL-tila, jakaminen, uudelleenlataus, historia ja palautumisehdotusten raja tarkistetaan.
- Suosikkien yhteinen tunniste, opaskohtainen paketti, jakaminen uuteen selainkontekstiin, eri välilehtien muutokset ja estetty tallennus katetaan erikseen.
- Suosikki- ja jaetuissa korteissa näkyy vain pääkuvaus; sisäiset huomautukset ja hintojen tarkistuspäivät jäävät edelleen ylläpitotietoihin.

## Selaintarkistus

- 40/40 kohdennettua tarkistusta hyväksytty. Ei havaittuja JavaScript-virheitä tai paikallisten resurssien HTTP-virheitä.
- Seitsemän vanhaa hakua säilyttivät alkuvalinnan, uudelleenlatauksen sekä koko laajennetun listan tunnisteet, järjestyksen, hinnat ja affiliate-osoitteet täsmälleen.
- Kuusi enimmäisbudjettia tarkistettiin koko näkyvään tulosjoukkoon asti. Yhtään budjetin ylittävää näkyvää hintaa ei löytynyt. Nykyisessä katalogissa tasan 50 euron tuotetta ei ole; sen mukaan kuuluminen varmistettiin erillisellä Node-testitapauksella.
- Opas → tallennus → etusivun suosikit → jaettu lista uudessa selainkontekstissa toimii. Yhteiset tuotetunnisteet, opaskohtainen karting-paketti, ristiinvälilehtimuutokset, fokus, näppäimistö ja estetty tallennus tarkistettiin.
- 320, 390 ja 1366 pikselin näkymät tarkistettiin. Löytynyt mobiilin budjettitekstin katkeaminen korjattiin: kentän otsikko kertoo enimmäissumman merkityksen ja valinta näyttää lyhyen euromäärän. Kaikki kuusi summaa mahtuvat. Korjauksen jälkeen 31 sovelluksen runtime-testiä hyväksyttiin uudelleen.
- Kaikki 145 kerättyä selaintapahtumaa läpäisivät oikean Worker-validaattorin. Cookie- ja Referer-otsakkeita ei lähtenyt. Paikallinen selainvastaanotto oli testissä simuloitu; se ei yksin todista tuotannon lokitallennusta.
- Laajimmassa max 300 € / Yllätä -haussa oli 383 ideaa. Paikallisen selaimen navigointi ja ensimmäiset tulokset valmistuivat 611 ms:ssa, lisätulokset 56 ms:ssa ja vaihto 41 ms:ssa. Nämä eivät ole käyttäjiltä kerättyjä nopeusmittareita.
- Oikea Back-paluu päivitti suosikit, mutta testiselain ei käyttänyt varsinaista BFcachea (`persisted=false`). Erikseen laukaistu persisted-pageshow varmisti päivityskäsittelyn sekä oppaassa että etusivulla.

Testipalvelimen täyttynyt lokiputki aiheutti yhden alustavan latausodotuksen aikakatkaisun; hiljaisella testipalvelimella odotusongelma poistui. Valintalogiikkaa ei muutettu tämän testipalvelinongelman vuoksi.

Käytetyt skillit: ui-ux-pro-max, frontend-design ja webapp-testing. Nykyinen visuaalinen identiteetti säilyy.
