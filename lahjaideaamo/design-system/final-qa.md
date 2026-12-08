# Lahjaideaamon viimeinen UI- ja toimintatarkistus

Päivä: 8.12.2026. Vertailun lähtökohta on tuotannon commit `2e6288f4613e10312c3c36624b0b7efb06672cb5`. Arvio koskee tämän PR:n viimeisteltyä versiota, mukaan lukien tuotekuvien ja sisäsivujen jatkokorjaukset.

## Julkaisupäätös

Käyttäjä valtuutti yhdistämään ja julkaisemaan uudistuksen, jos layout, toiminnallisuus ja tyylikkyys saavat kukin vanhaa paremman arvion. Ehto täyttyy. Lopputarkistuksessa ei ole avoimia julkaisun estäviä havaintoja. Julkaisukanava on nykyinen **Cloudflare Workers Builds: lahjaideaamo** päähaaraan yhdistämisen jälkeen.

Nämä pisteet ovat selainhavaintoihin, kuvakaappauksiin ja toimintojen tarkistukseen perustuva asiantuntija-arvio. Ne eivät ole käyttäjätutkimuksen, A/B-testin, konversion tai Core Web Vitals -mittauksen tuloksia.

| Kategoria | Vanha | Uusi | Perustelu |
| --- | ---: | ---: | --- |
| Layout ja selkeys | 7,5/10 | 8,4/10 | Selkeä yhteinen navigaatio, vahvempi otsikkojen ja toimintojen hierarkia, luettavammat kortit sekä yhtenäinen rytmi etusivulta oppaisiin ja työkaluihin. Mobiililomake tulee ennen isoa kuvaa. |
| Toiminnallisuus ja käytettävyys | 8,0/10 | 8,4/10 | Suodatus, suosikit, jakaminen ja työkalut säilyvät. Tuotteiden tunnistaminen paranee 22 oikealla tuotekuvalla, kuvitukset merkitään selkeästi ja näppäimistökohdistus sekä mobiilivalikko toimivat tarkistetuissa poluissa. |
| Tyylikkyys ja yhtenäisyys | 7,0/10 | 8,6/10 | Itsepalveltu Manrope, tumma teksti, koboltti, laventeli, minttu ja keltainen muodostavat modernin ja värikkään pohjoismaisen kokonaisuuden. Kuvakoot ja korttien käsittely ovat yhtenäiset eri sivutyypeissä. |

### Vanhan version vahvuudet ja uuden kompromissit

Vanhassakin versiossa oli kuvia sekä etusivulla että sisäsivuilla. Pelkkää kuvien olemassaoloa ei lasketa uudistuksen ansioksi. Vanhan vihreän, punaisen ja kerman kokonaisuus oli johdonmukainen, lahjakuva lämmin ja serif-otsikointi persoonallinen. Näkyvä sivupalkki tarjosi suorat saaja- ja kiinnostuspikavalinnat. Tiiviin rakenteen ansiosta ensimmäiset ehdotukset tulivat mobiilissa vastaan aikaisemmin.

Uudessa versiossa syvemmät pikavalinnat löytyvät avattavasta Selaa ideoita -valikosta. Tämä lisää yhden avauksen aiempaan näkyvään sivupalkkiin verrattuna. Ilmavampi rakenne vie myös enemmän pystysuuntaista tilaa. Siksi toiminnallisuuden parannus on maltillinen: suodatusalgoritmi ei muuttunut paremmaksi, mutta valinnan tueksi esitetty tieto, tunnistettavuus ja käytön johdonmukaisuus paranivat.

Riippumaton kuvakaappausarvio antoi desktop-layoutille 7,5 → 8,6, mobiililayoutille 7,5 → 8,1 ja tyylikkyydelle 7,0 → 8,6. Yllä layout on yhdistetty kokonaisarvioksi. Riippumaton koodiarvio tuki toimintojen arviota 8,0 → 8,4.

## Kuvien parannukset

- 418 aktiivista lahjaideaa; lisäksi yksi aiemmin loppunut tuote säilyy tunnistettavana vanhoissa jaetuissa listoissa.
- Jokaisella aktiivisella idealla on olemassa oleva kuvatiedosto. Aiempi toistuvan kuvituksen piilottaminen poistettiin, joten myös lisäehdotukset pysyvät kuvallisina.
- 97 aktiivisessa ideassa on kauppaan tai palveluun johtava linkki. Näistä 89 käyttää tuotekuvaa. Aiemmin vastaava luku oli 67; **22 uutta kuvaa** varmennettiin oikean mallin tai variantin mukaan valmistajan tai jälleenmyyjän aineistosta.
- Lähteet ja mallien tarkistukset: [erä 1](product-image-sources-batch1.md), [erä 2](product-image-sources-batch2.md), [erä 3](product-image-sources-batch3.md).
- Kahdeksassa linkillisessä ideassa säilyy kuvitus. Neljä niistä on palveluita/elämyksiä. Loput ovat kaksi käytettyä Muumi-kirjapainosta, retropaitavalikoima ja Rapalan tarkka viehesarjavariantti. Eri kirjapainosta, satunnaista joukkuetta tai väärää pakkauksen varianttia ei esitetä oikeana tuotekuvana.
- Kaikki finder-kuvat merkitään joko **Tuotekuva**- tai **Kuvituskuva**-tekstillä. Suosikit käyttävät samaa kuvalähdettä ja merkintää.
- Lahjavalitsimen ja oppaiden tuotekuvilla on yhtenäinen 4:3-kehys. Tuotekuvat sovitetaan kokonaisina; niitä ei venytetä tai leikata täyttämään kehystä.
- 12 aiemmin kuvattomaan lahjaoppaaseen lisättiin aiheeseen liittyvä avauskuva. Pitkiin oppaisiin Lahja kahdelle ja Joululahja teinille lisättiin sisältöä tukeva ohjekuva. Kuvamoduulit säilyttävät ankkurit ja ovat idempotentteja.
- Blogihakemiston seitsemän ohjekuvitusta näkyvät kokonaan ilman tekstien leikkautumista. Kaikkien 12 artikkelin yläkuvien todelliset leveys- ja korkeusmitat on lisätty HTML:ään.
- Rakennetun sivuston kuvattomat sivut ovat kolme työkalua, kaksi tietosivua ja 404. Työkaluissa toiminnallinen käyttöliittymä ja väripinnat muodostavat visuaalisen sisällön.

## QA:ssa löydetyt ja korjatut ongelmat

1. Avattu mobiilinavigaatio kutistui 320 px kehyksessä liian kapeaksi desktopin flex-säännön vuoksi. Navigaation rivin koko korjattiin; avattu valikko, syvempi selaus ja kohdistus tarkistettiin selaimessa.
2. Rikkinäisen suosikkikuvan varatila jätti tekstin kapeaan palstaan. Teksti käyttää nyt koko riviä. Todellinen kuvan latausvirhe testattiin tilapäisellä QA-versiolla, ja teksti sekä kauppalinkki jäivät käyttökelpoisiksi.
3. Ennen JavaScriptin latautumista näkyvä mobiilinavigaation välähdys poistettiin. Ilman JavaScriptiä navigaatiolinkit pysyvät näkyvissä.
4. Vaalea pienempi teksti ei yltänyt kaikilla väripinnoilla tavoitekontrastiin. Muted-sävy muutettiin `#596175`:ksi; laventelin päällä kontrasti on noin 5,01:1.
5. Pitkät tuotenimet ja kuvat eivät sopineet kapeiden oppaiden rinnakkaiseen rakenteeseen. Tuotekortit pinoutuvat viimeistään 580 px leveydessä, eikä tarkistetussa 320 px näkymässä ollut sivuttaisylivuotoa.
6. Kapean puhelimen logo/valikkorivi sekä lomakkeen kentät tiivistettiin hallitusti. Alle 381 px kentät pinoutuvat. Mobiilin select-teksti on vähintään 16 px.
7. Lahjakorttien varsinainen kuvausteksti on 16 px. Desktopin hero ja mobiilin otsikko lyhennettiin niin, että päätoiminto pysyy aiempaa paremmin saavutettavana.
8. Hero-linkillä oli ilman JavaScriptiä toimimaton kohde. Oletuskohde on nyt toimiva saajan mukaan ryhmitelty opashakemisto; finder vaihtaa linkin kenttään vasta alustuttuaan.

## Varmennukset

| Tarkistus | Tulos |
| --- | --- |
| `npm test` | 21 läpäistyä, 0 epäonnistunutta |
| `node scripts/build.mjs --cloudflare` | Onnistui; tuotantoon tarkoitettu staattinen build |
| `git diff --check` | Läpäisty |
| Rakennetut HTML-sivut | 87; 0 puuttuvaa paikallista href/src-kohdetta ja 0 sivua, joilla olisi toistuvia ID:itä |
| Yhteiset CSS- ja navigaatioassetit | Kukin täsmälleen kerran kaikilla 87 sivulla |
| Katalogin kuvat | Kaikkien 419 idean laskema tiedosto löytyy; 22 uutta WebP:tä mukana buildissa |
| Desktop ja responsiiviset kehykset | Tarkistettu 320, 390, 768, 1051 ja 1440 px kehyksissä tehtävään sopivin otoksin |
| Finder | Suodatus, lisäehdotukset, kuvalliset tulokset, tallennus/poisto ja jaetun linkin palaute tarkistettu |
| Mobiilinavigaatio | Avaus, sulku, Escape, kohdistuksen palautus ja suodatinvalinnan siirtyminen tulosotsikkoon tarkistettu |
| Lahjakorttityökalu | Kenttien muutokset päivittyivät esikatseluun |
| Yhteislahjalaskuri | 100 € / 3 = kaksi 33,33 € osuutta ja yksi 33,34 € osuus |
| Secret Santa | Kolmen nimen arvonta käynnistyi ja paljasti eri vastaanottajan |
| Rikkinäinen kuva | Suosikin teksti ja kauppatoiminto säilyivät; QA-fixture poistettiin lopullisella buildilla |
| Kuva- ja sisältöinjektiot | 12 avauskuvaa + 2 sisältökuvaa; ankkurit säilyvät eikä uusi käsittely monista kuvia |

Järjestelmän tulostusdialogia tai fyysistä puhelinta ei käytetty. Tulostusversioiden säännöt ja olemassa oleva ladattava PDF säilyvät. Yksikkötestien tarkoituksellinen virheskenaario tulostaa rivin `Blog publication failed Error`; testien lopputulos on silti 21/21 läpäistyä.

## Kuvallinen todistusaineisto

- [Vanha desktop](baseline-desktop.jpg) ja [vanha mobiili](baseline-mobile.jpg)
- [Uusi desktop](preview-desktop.jpg) ja [uusi mobiili QA-kehyksessä](preview-mobile.jpg)
- [Opashakemisto](preview-guides.jpg), [kuvallinen opas](preview-inner-guide.jpg) ja [lahjavalitsimen tuotekuvat](preview-products.jpg)

Kuvat on otettu oikeasta toteutuksesta selaimessa. Vanha versio kuvattiin tuotannosta ennen yhdistämistä; uusi versio kuvattiin Cloudflare-buildin paikallisesta esikatselusta.

## Julkaisun varmennus

Päähaaran nykyinen integraatio julkaisee lahjasivuston Cloudflare Workersiin. Repo sisältää myös erillisen sivuston Cloudflare Pages -tarkistuksen sekä vanhan Vercel-integraation; niitä ei tulkita Lahjaideaamon tuotantojulkaisun onnistumiseksi.

Yhdistämisen jälkeen tarkistetaan nimenomaan merge-commitin **Workers Builds: lahjaideaamo** -tulos ja `https://lahjaideaamo.fi/` selaimessa. Julkaisun lopputulos raportoidaan PR:n yhteenvedossa ja käyttäjälle.
