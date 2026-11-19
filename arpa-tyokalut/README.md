# Arpa: suomenkieliset arvontatyökalut

## Strategia ja kilpailijatutkimus (19.11.2026)

### Päätös

Linnan juhlat -bingon tilalle rakennettiin ympärivuotinen selaintyökalujen kokonaisuus: onnenpyörä, nimien arvonta, ryhmäjako ja satunnaislukugeneraattori. Pikavalintoina on kolikonheitto ja noppa. Käyttötilanteita on ympäri vuoden: luokka, harrastusjoukkue, työpaja, arvonta, juhla ja arjen pienet valinnat.

Tämä ei ole hakumäärillä todistettu voittaja. Julkinen SERP-tutkimus kertoo kilpailijoiden tarjonnan, mutta tässä työtilassa ei ollut Google Search Consolen, Google Trendsin tai maksullisen avainsanatyökalun volyymi- ja sijoitusdataa. Ensimmäisen viikon orgaanista liikennettä ei voi taata.

### Kilpailijat

- **EveryRandom** tarjoaa suomeksi 18 satunnaistyökalua, kuten onnenpyörän, nimi- ja joukkuegeneraattorin, nopan ja kolikon. Se on laajin suora kokonaiskilpailija: https://everyrandom.com/fi
- **SpinTheWheels** tarjoaa nimipyörän, ryhmät ja useita voittajia. Suora kilpailija yleiselle onnenpyörälle: https://spinthewheels.online/fi/nimipyora/
- **Laskurit.fi** sisältää arvontakoneen sekä monia muita laskureita: https://www.laskurit.fi/arvontakone/
- **Edform** tarjoaa luokkahuoneeseen nimenvalitsimen, poissaolijoiden hallinnan sekä ryhmäjaon: https://edform.com/fi/classroom-tools/random-name-picker
- **Laskee** yhdistää arvontakoneen, kolikonheiton ja ryhmägeneraattorin: https://laskee.com/hauskat/

### Miksi tämä konsepti

Yksittäinen päivämäärä- tai juhlapyhäsivu saa kysyntäpiikin rajatun ajan. Satunnaisvalintaa, ryhmäjakoa ja nimen valintaa tarvitaan toistuvasti eri tilanteissa. Laajempi, samaan käyttötarpeeseen kuuluva työkalupaketti tarjoaa useita omia hakusivuja ja toistuvia käyttötapoja.

Erotteleva toteutus: suomenkielinen etusivu keskittyy pyörään; jokaisella tärkeällä toiminnolla on oma indeksoitava sivunsa; käyttö ei vaadi tiliä; nimet pysyvät selaimessa; syötteitä ei tallenneta; ryhmät voi kopioida; suuret tulokset on helppo näyttää luokalle.

### Löydettävyys ja rajoitteet

- Hakutuloksissa näkyy useita tuoreita laskuri- ja työkalusivustoja, joten kilpailu on todellinen myös satunnaistyökaluissa.
- Julkisista hakutuloksista ei saa luotettavaa hakumäärää tai liikenne-ennustetta. SERP-havaintoja ei pidä tulkita hakuvolyymiksi.
- Sivusto sisältää canonical-osoitteet, title/description-metatiedot, rakenteisen WebApplication-tiedon, robots.txt:n ja sitemap.xml:n.
- Julkaistu etusivu ilmoitetaan IndexNow-rajapintaan osallistuville hakukoneille. Tämä ei takaa indeksointia eikä ilmoita Googlelle.
- Syötteet ja arvonta käsitellään paikallisesti selaimessa. Sivulla ei ole analytiikkaa; käyntimääriä ei voi tällä hetkellä seurata projektin kautta.
- Satunnaislukugeneraattoria ei markkinoida sertifioituna järjestelmänä virallisiin rahapalkintoarvontoihin.

## Lähteet

- Google: [Crawling and indexing FAQ](https://developers.google.com/search/help/crawling-index-faq) — indeksoinnin ajankohtaa tai lopputulosta ei voi luvata.
- IndexNow: [Documentation](https://www.indexnow.org/documentation?hl=en) — ilmoittaa URL-muutoksista osallistuville hakukoneille, mutta ei takaa indeksointia eikä tavoita Googlea.

## Rakenne

- `dist/index.html`: onnenpyörä
- `dist/nimivalitsin/index.html`: nimiarvonta
- `dist/ryhmajako/index.html`: satunnainen ryhmäjako
- `dist/numerot/index.html`: satunnaisnumerot
- `dist/app.js`: paikallisesti ajettavat työkalut
- `dist/styles.css`: responsiivinen käyttöliittymä
