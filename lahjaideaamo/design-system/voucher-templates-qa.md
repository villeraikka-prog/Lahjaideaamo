# Lahjakorttipohjat: toteutus ja QA

## Toteutus

Kolme erilaista pohjaa noudattaa sivuston Manrope-kirjasinta ja Nordic-väripalettia:

| Pohja | Ulkoasu | Ladattava PDF | Todellinen esikatselu |
| --- | --- | --- | --- |
| Joulu | Mintunvihreä sivureuna, sininen tähti ja pienet tähdet | `lahjakortti-joulu-a4.pdf` | `esikatselu-joulu.webp` |
| Syntymäpäivä | Voinkeltainen yläosa ja kolme pelkistettyä kynttilää | `lahjakortti-syntymapaiva-a4.pdf` | `esikatselu-syntymapaiva.webp` |
| Yhteinen hetki | Laventelinvärinen yläosa ja toisiinsa liittyvät renkaat | `lahjakortti-yhteinen-hetki-a4.pdf` | `esikatselu-yhteinen-hetki.webp` |

Kaikki tiedostot ovat `tulostettava-lahjakortti/`-hakemistossa. PDF:t ovat yksisivuisia A4-arkkeja. Kortin koko on 148 × 210 mm (A5); se leikataan leikkausmerkkejä pitkin eikä sitä taiteta. Kortti on arkin keskellä. Esikatselut on rajattu oikeista PDF-renderöinneistä, joten ne näyttävät ladattavan tuotoksen.

Sama vektorigrafiikan kuvaus tuottaa PDF:n kuviot ja editorin paikalliset `pohja-*.svg`-tiedostot. Kirjasin upotetaan PDF:iin sivuston omista Manrope-tiedostoista. Tumma teksti, erotettava viivagrafiikka ja valkoinen kirjoitusalue toimivat myös harmaasävyssä.

Vanha suora `lahjakorttipohja-a4.pdf`-lataus, sivun URL, title ja canonical säilyvät. Uudet PDF-lataukset toimivat ilman JavaScriptiä. Sivulla ei ole ulkoista runtime-riippuvuutta.

## Editorin toiminta

Ilme ja tekstimalli ovat erillisiä valintoja. Ilmeen vaihto ei kirjoita nimiä, lahjaa tai viestiä uudelleen. Valmiin tekstin käyttö on tarkoituksellinen lahjan ja viestin vaihto; se säilyttää nimet ja valitun ilmeen. Jokaisen tekstiesimerkin aiempi **Käytä tätä kortissa** -painike säilyy. **Kirjoitan itse** ei poista jo syötettyä tekstiä.

Syöterajat ovat nimet 48 merkkiä, lahja 64 merkkiä ja viesti 240 merkkiä. Pitkä teksti pienenee. Yli viiden rivin viesti käyttää erikseen tiiviimpää 9 pt:n tulostuskokoa. Tarpeettomat tyhjät rivit ja kahdeksannen rivin jälkeiset rivinvaihdot tiivistyvät esikatselussa, mutta kaikki sanat säilyvät eikä alkuperäistä syötettä muuteta. Tästä kerrotaan käyttäjälle. Näkyvä merkkilaskuri auttaa viestin pituudessa.

Teksti viedään esikatseluun `textContent`-arvona. Ulkoasupolut valitaan suljetusta kolmen vaihtoehdon listasta. Käyttäjän tekstiä ei lähetetä palvelimelle eikä säilytetä sivulatauksen yli.

Oman tekstin tallennus PDF:ksi käyttää selaimen tulostusikkunaa. Painike odottaa valitun paikallisen kuvan ja fontin valmistumista ennen tulostusta. Sivun ohjeissa sanotaan tämä suoraan; erillistä personoidun PDF:n suoraa latausta ei luvata. Ohje on A4, pystysuunta, 100 % / todellinen koko ja tarvittaessa selaimen ylä- ja alatunnisteiden poisto.

## Tuetut URL-valinnat

`?malli=...#voucher-editor` esitäyttää tekstin:

- `leffa`, `keilaus`, `keikka`, `yhteislahja`, `joulu`, `syntymapaiva`
- aiemmat `retki`, `illallinen`, `haaillallinen`, `hotellilahja`, `haapaivaaamiainen`

`joulu`- ja `syntymapaiva`-mallit valitsevat myös vastaavan ulkoasun alkuavauksessa. Muut mallit käyttävät oletuksena yhteinen hetki -ulkoasua. `?pohja=joulu`, `?pohja=syntymapaiva` tai `?pohja=hetki` valitsee pelkän ilmeen eikä esitäytä tekstiä. Jos molemmat parametrit annetaan, kelvollinen `pohja` ohittaa mallin ulkoasun. Tuntematon parametri ei muuta tiedostopolkuja.

## Varmistukset

`node --test scripts/voucher.test.mjs`: **12/12 läpi**.

Testit kattavat tavallisen ja monikielisen tekstin säilymisen, rivinvaihtojen tiivistyksen ilman sanojen katoamista, kaikki julkiset mallislugit, galleriasta ja valikosta tehdyt ulkoasun vaihdot, olemassa olevat yhden napin esimerkit, enimmäispituisen ääkköstekstin, monirivisen tiiviin tilan, tulostuksen odotuksen ja painikkeen palautumisen sekä staattisten PDF- ja esikatselulinkkien olemassaolon.

Generointiskripti varmisti kaikista kolmesta PDF:stä pypdf:llä sivumäärän, tarkan A4-mediabox-koon ja tekstipoiminnan (mm. `Viesti ja päiväehdotus`). Fontin merkistö tarkastetaan merkeille `ÄÖÅäöå`. PDF:t renderöitiin Popplerilla. Kaikki kolme korttia tarkastettiin visuaalisesti oikeista renderöinneistä; lisäksi joulupohjan kokonainen A4-arkki, leikkausmerkit ja ohje tarkastettiin harmaasävyisenä.

| Tiedosto | Sivut / koko | Tavut |
| --- | --- | ---: |
| `lahjakortti-joulu-a4.pdf` | 1 × A4 | 19 918 |
| `lahjakortti-syntymapaiva-a4.pdf` | 1 × A4 | 19 936 |
| `lahjakortti-yhteinen-hetki-a4.pdf` | 1 × A4 | 19 809 |
| `esikatselu-joulu.webp` | 360 × 511 px | 5 710 |
| `esikatselu-syntymapaiva.webp` | 360 × 511 px | 5 330 |
| `esikatselu-yhteinen-hetki.webp` | 360 × 511 px | 5 748 |

## Jäljellä oleva selainvarmistus

**Tila: BLOCKED. Selain- ja natiivitulostustarkistusta ei ole hyväksytty.**

Toteuttava aliagentti ei käyttänyt selainta. Pääagentti varmistaa integraation CUA:ssa: desktop ja mobiili, ilmeen vaihto syötön jälkeen, oppaan URL-esitäyttö, pitkän monirivisen viestin mahtuminen ja selaimen tulostus. JS-testit eivät todista selaimen lopullista rivittymistä tai tulostusajurin toimintaa. Eri laitteiden PDF-tallennusvalinnat ja fyysisen tulostimen marginaalit vaihtelevat.

## Uudelleengenerointi

`python scripts/generate-voucher-pdfs.py` tuottaa kolme PDF:ää, kolme SVG:tä ja kolme WebP:tä. Se ei koske vanhaan PDF:ään eikä ole osa sivuston runtimea tai tuotantobuildia. Työkaluriippuvuudet: ReportLab, fontTools ja WOFF2/Brotli-tuki, Pillow, pypdf sekä Popplerin `pdftoppm`. QA-renderöinnit tallentuvat väliaikaiseen `lahjaideaamo-voucher-qa`-hakemistoon.

PDF:n metadata ja fonttien osajoukot luodaan deterministisesti. Valmiit tiedostot toimitetaan repositoriossa; palvelimen ei tarvitse generoida niitä.
