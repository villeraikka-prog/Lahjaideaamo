# Kasvu- ja UX-erä 3: valmis lahjakortti ja käyttökelpoiset korttitekstit

Toteutuspäivä: 9.12.2026. Lähtökohta on erän 2 tuotantoversio `d1f39f1f8c917fe2e5b9d578b201cc3c3d4243e4` (PR 31), tiedostopuu `8b3e61a360c57d51de65a4d722863eb3fcb34fe8`.

## Miksi muutos tehtiin

Oman lahjakortin tekstit sai aiemmin tiedostoksi vain selaimen tulostusikkunan kautta. Suora PDF-linkki latasi tyhjän pohjan. Nyt täytetyn kortin voi ladata suoraan ja antaa vastaanottajalle myös kuvana. Korttitekstiartikkeleiden valmiit esimerkit saa kopioitua tai tuotua editoriin, joten lukija voi jatkaa suoraan oman kortin tekemiseen.

## Lahjakortin lataaminen

Joulu-, syntymäpäivä- ja yhteinen hetki -pohjat käyttävät samaa nykyistä kuvitusta. Editorin nimet, lahja ja viesti päätyvät suoraan ladattavaan PDF:ään. PDF on yksisivuinen A4-arkki, jonka keskellä on 148 × 210 mm:n kortti ja leikkausmerkit. PNG sisältää pelkän kortin sähköistä lähettämistä varten. Käyttäjä valitsee itse, missä tai kenelle hän tiedoston lähettää.

Tulostaminen säilyy erillisenä toimintona. Myös aiemmat tyhjät PDF-pohjat ja vanhat `malli`- ja `pohja`-linkit säilyvät. Tyhjiä kenttiä ei täytetä kuvitteellisilla nimillä tai lahjalupauksilla. Latauksen epäonnistuessa syötteet säilyvät ja käyttöliittymä kertoo, miten jatkaa.

Esikatselu ja tiedosto käyttävät samaa tekstin asettelua. Pitkät nimet ja lahjan nimi rivitetään käytettävissä olevaan tilaan. Viestin rivinvaihtojen aiempi tiivistyssääntö säilyy; siitä kerrotaan käyttäjälle, eikä muokattavaa kenttää katkaista. Kenttien enimmäispituudet ovat edelleen nimi 48, antaja 48, lahja 64 ja viesti 240 merkkiä.

## Paikallinen tiedoston muodostaminen

Rasterointi ja PDF:n muodostaminen ladataan vasta käyttäjän pyytäessä tiedostoa. Muiden sivujen ei tarvitse ladata vientimoduulia. Kortin kuvitus ja fontti ovat sivuston omia staattisia resursseja. Käyttäjän nimet ja viestit eivät mene PDF-palvelulle, pyyntöosoitteeseen, tapahtumiin tai tiedostonimeen.

Noin 305 dpi:n kuva on 1776 × 2520 pikseliä (4,48 megapikseliä). PDF:n korttipinta on kuva, joten se ei sisällä valittavaa tai haettavaa tekstikerrosta. Tämä säilyttää selaimessa piirretyn ulkoasun ja käytettävissä olevien fonttien merkit. Editorin tekstikentät ja esikatselu säilyvät tavallisena HTML:nä. Selaimen oma tulostustoiminto on edelleen vaihtoehto.

Tiedoston muodostaminen ja latauksen käynnistäminen voidaan havaita. Selain päättää käyttäjän asetusten mukaan, tallentuuko tiedosto suoraan, avautuuko se vai kysytäänkö tallennuspaikkaa. Sivusto ei ilmoita varmana, että tiedosto on lopulta tallennettu laitteelle. Latauskäyttäytymisen tausta: [MDN: linkin download-attribuutti](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a#download).

## Korttitekstit ja jatkolinkit

Toiminnot rajataan kolmeen olemassa olevaan artikkeliin: `50-v-kortti`, `onnittelut-80-vuotiaalle-naiselle` ja `joulurunot-korttiin`. Alkuperäiset tekstit, rivinvaihdot ja ankkurit säilyvät. Kopiointi koskee koko valittua esimerkkiä.

| Artikkeli | Kopioitavia esimerkkejä | Siirrettävissä korttipohjaan |
|---|---:|---:|
| 50-vuotiskortin tekstit | 5 | 5 |
| Onnittelut 80-vuotiaalle naiselle | 5 | 4 |
| Joulurunot korttiin | 28 | 28 |
| Yhteensä | 38 | 37 |

Korttipohjaan siirrettävän tekstin on oltava tarkoitukseen sopiva ja enintään 240 merkkiä. Pidemmän esimerkin saa kopioida kokonaisena, mutta sitä ei lyhennetä hiljaisesti editoriin. Siirto käyttää julkisen esimerkin sallittua tunnistetta (`teksti`), ei käyttäjän tekstiä URL-parametrissa. Tuntematon tunniste ei täytä editoria. Siirto tuo onnittelun ja sopivan pohjan; lahja ja nimet jäävät käyttäjän täytettäviksi.

Nykyisten 12 artikkelin lopun kaksi jatkolinkkiä valitaan lukijan tehtävän mukaan. Esimerkiksi korttiteksti johtaa sopivaan juhlaoppaaseen tai korttipohjaan ja yhteislahjan suunnittelu laskuriin. Kaikki artikkelit -linkki säilyy. Artikkelien rungon olemassa olevia linkkejä ei poisteta.

## Mittaus

| Tapahtuma | Merkitys | Sallitut sisältöä kuvaavat arvot |
|---|---|---|
| `voucher_export` | Tiedosto muodostui ja lataus käynnistettiin. | `format`: pdf/png; `template`: joulu/syntymapaiva/hetki. |
| `card_text_copy` | Julkisen esimerkin kopiointi onnistui. | `snippet_id`: katalogin tunnettu julkinen tunniste. |
| `card_text_open` | Lukija avasi esimerkin korttipohjaan. | `snippet_id`: katalogin tunnettu julkinen tunniste. |

Näissä tapahtumissa sallitaan vain kyseiselle toiminnolle kuuluvat kentät. Vastaanotin tarkistaa, että esimerkin tunniste kuuluu ilmoitettuun artikkeliin. Yksityistä tekstiä, mielivaltaisia tunnisteita, muita tiedostomuotoja, kokonaisia URL-osoitteita tai ylimääräisiä kenttiä ei hyväksytä. Vanhat lahjavalitsimen ja oppaiden tapahtumat toimivat edelleen omilla sivuillaan.

GPC/DNT-estot, evästeettömyys, tunnisteettomuus ja rajattu Cloudflare-lokitus säilyvät. Vastaanotinta ei laajennettu henkilökohtaisen sisällön vastaanottoon. Tietosuojasivun käytön kuvaus päivitettiin vastaamaan uusia toimintoja.

## Varmistus

Cloudflare-tuotantobuild onnistuu. Koko testikomento hyväksyi 177 testiä ilman epäonnistumisia. Mukana ovat aiemmat lahjavalitsimen, budjetin, suosikkien, blogin, julkaisurajausten ja Worker-reitityksen tarkistukset sekä uudet korttitoiminnot.

Uudet testit kattavat julkisen tekstin siirron, tuntemattomat ja liian pitkät esimerkit, muuttumattoman syötesnapshotin, vientimoduulin laiskan latauksen ja uudelleenyrityksen, virhetilan palautumisen, enimmäispituisen tekstin säilymisen, Unicode-ryhmien rivittämisen sekä PDF:n tavusiirtymät ja virrat. Vastaanottimen ja selaimen tapahtumien rajaukset tarkistetaan erikseen.

Vertailutasossa tarkistettiin 22 tapausta, kolme korttipohjaa, puhelin- ja työpöytäleveydet sekä aiemman tulostuspolun kuusi yksisivuista A4-PDF:ää.

Artikkelien ensimmäiset selaintarkistukset hyväksyivät viisi tapausta: kopiointi Enterillä kolmesta artikkelista, 283 merkin tekstin täysi kopiointi ja leikepöydän eston varatoiminto. Fokus säilyi kopiointipainikkeessa onnistumisen jälkeen. Varatoiminto näytti koko tekstin valittuna nimetyssä kentässä 320 pikselin näkymässä. Neljä onnistumisen mittausviestiä läpäisi oikean Worker-validaattorin; epäonnistunutta kopiointia ei merkitty onnistumiseksi.

Kaikkien 12 artikkelin 24 jatkolinkin paikallinen kohdesivu ja käytetty fragmenttiankkuri löytyvät rakennetusta sivustosta. Erillinen koodikatselmointi löysi pitkän lahjanimen CSS-säännön etusijavirheen, joka korjattiin ennen lopullista PDF-tarkistusta. Live-tilaviestit säilyvät saavutettavuuspuussa ja latauksen ajaksi estetty toiminto säilyttää näppäimistöfokuksen.

Lopullinen erä sisälsi **48 hyväksyttyä selaintarkistusta**. Normaalikäytössä ei havaittu JavaScript- tai HTTP-virheitä. Tarkistukset tehtiin Chromiumilla 320, 390 ja 1366 pikselin näkymissä; fyysistä iPhone- tai Android-laitetestiä eikä Safari-/Firefox-testiä tehty tässä ympäristössä.

- Jokaisen kolmen pohjan tyhjä, tavallinen suomenkielinen ja 48/48/64/240 merkin enimmäistapaus ladattiin oikeaksi PDF-tiedostoksi. Lisäksi tarkistettiin Unicode-teksti sekä rivinvaihtojen ääritapaukset. PDF:t ovat yksisivuisia A4-tiedostoja.
- Popplerilla piirretyistä PDF-sivuista tarkistettiin tekstit, nimet, ääkköset, rivittyminen, pohjan kuviot ja leikkausmerkit. Tekstin poimintaa ei käytetty kuvamuotoisen PDF:n visuaalisen toimivuuden todisteena. Kiina, arabia, kreikka, kyrilliset merkit ja emojit näkyivät testiselaimen käytettävissä olevilla fonteilla.
- Kolmen pohjan PNG-lataukset vastasivat PDF:n korttikuvaa. Esikatselun tekstirajat mahtuivat korttiin kaikilla kolmella näkymäleveydellä. Tavallisten testikorttien PDF-koko oli noin 223–239 KiB ja maksimipituisten noin 603–618 KiB.
- Latausmoduuli haetaan vasta vientipainikkeesta. Tarkoituksella estetty moduulilataus antoi virheilmoituksen, säilytti kentät ja palautui onnistuvaan PDF-lataukseen samalla sivulla uudella yrityksellä. Näppäimistöfokus säilyi viennin aikana eikä toistuva aktivointi käynnistänyt rinnakkaisia latauksia.
- Aiemmat neljä staattista PDF-tiedostoa säilyivät muuttumattomina. Tyhjät lataukset toimivat ilman JavaScriptiä. Uuden asettelun varsinainen selaintulostuksen PDF oli yksi A4-sivu; testin kaikki 352 W- ja 48 Ä-merkkiä säilyivät, eikä renderöidyssä tulosteessa näkynyt leikkautumista.
- Kolmen artikkelin esimerkin avaaminen editoriin säilytti koko tekstin, valitsi oikean pohjan ja kohdisti editoriin. Tuntematon tai yli 240 merkin esimerkkitunniste ei täyttänyt eikä katkaissut viestiä.

Paikalliset tapahtumapyynnöt kerättiin testissä simuloidulla 204-vastauksella. Tämä ei yksin todista tuotannon lokitallennusta; tuotannon vastaanotto tarkistetaan julkaisun yhteydessä erikseen.

Käytetyt skillit: frontend-design, ui-ux-pro-max, PDF ja webapp-testing. Nykyinen visuaalinen ilme säilyy.
