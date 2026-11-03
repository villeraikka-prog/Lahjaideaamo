# Etusivun suorituskyky- ja HTML-korjausten raportti

Päiväys: 3.11.2026

## Tehdyt korjaukset

- Hero-kuvalle lisättiin WebP-versiot 384 × 256 ja 768 × 512. `<picture>` valitsee koon näyttöleveyden mukaan ja alkuperäinen PNG säilyy fallbackina. Hero-kuvalla on nyt myös kiinteät `width`- ja `height`-arvot. Se pysyy eager-ladattavana ja `fetchpriority="high"` säilyy.
- Nu HTML Checkerin virheellinen nimetty `div.responsible-points` muutettiin kolmen muistutuksen semanttiseksi listaksi (`ul` / `li`). CSS poistaa listamerkit ja säilyttää nykyisen asettelun.
- Google-vahvistuksen meta-elementistä poistettiin tarpeeton sulkeva kauttaviiva.
- Kaikki etusivun kahdeksan `<img>`-elementtiä saivat kiinteät mitat. SpinFeverin ja OlyBetin alempana sivulla olevat logot latautuvat laiskasti; hero-kuvaa tai ensimmäisen tarjousosion logoja ei laiskalata.
- Viisi Lighthouse-kuvaraportissa turhan suurena toimitettua logoa saivat 128 px WebP-versiot. Alkuperäiset logot pysyvät `<img>`-fallbackeina.
- Etusivun pienien tekstien kontrastia parannettiin. CTA-vihreä säilyi vihreänä, mutta sitä tummennettiin luettavuuden vuoksi.

Tarjousdataa, referral-URL-osoitteita, titleä, descriptionia, canonicalia, sivukarttaa tai Pikakasinot-osiota ei muutettu.

## LCP ja kuvat

Tuotannon PageSpeed kuvasi noin 2 MB:n kuvaoptimointimahdollisuuden. Erillisessä Lighthouse-mittauksessa julkiselle tuotantosivulle LCP-elementiksi tunnistettiin `section#top > div.container > div.hero-visual > img`, eli paikallinen `hero-slot-machine.png` (SHA-256 täsmää). Hero on 1 988 127 tavua, ja tuotannon Image Delivery -audit arvioi siitä 1 983 063 tavun säästön. Sama elementti tunnistettiin paikallisen korjauksen jälkeisessä mobiili- ja desktop-ajossa; nyt selain valitsi `<picture>`-elementistä `hero-slot-machine-384.webp`-resurssin.

Ensimmäinen Lighthouse-yritys ei saanut yhteyttä, koska palvelin kuunteli IPv4-loopbackia samalla kun `localhost` ratkesi IPv6-loopbackiin. Palvelimen sitominen `localhost`iin korjasi testiyhteyden; paikallinen mittaus tehtiin sen jälkeen normaalisti osoitteessa `http://localhost:8004/`.

Tuotannon mittaus tunnisti lisäksi Pelikioskin, Pelikaanin, BigWinin, OlyBetin ja Spinokkion logot ylimitoitetuiksi. WebP-versioiden koot:

| Kuva | Alkuperäinen | Etusivun WebP | Säästö |
|---|---:|---:|---:|
| Hero, mobiilivalinta 384 × 256 | 1 988 127 B | 32 112 B | 1 956 015 B |
| Hero, suurempi 768 × 512 | 1 988 127 B | 83 140 B | 1 904 987 B |
| Pelikioski | 47 814 B | 2 648 B | 45 166 B |
| Pelikaani | 13 440 B | 2 128 B | 11 312 B |
| BigWin | 7 399 B | 3 488 B | 3 911 B |
| OlyBet | 6 711 B | 2 678 B | 4 033 B |
| Spinokkio | 5 612 B | 2 416 B | 3 196 B |

Jos kaikki nämä resurssit valitaan samalla sivulatauksella, valittu hero-WebP ja viisi logo-WebP:tä ovat yhteensä noin 45 KB alkuperäisten noin 2,07 MB:n sijaan. Todellinen siirto riippuu viewportista, DPR:stä ja selaimen latausetäisyydestä.

## Renderöintiä estävät resurssit

Paikallisen Lighthouse-ajon mukaan ainoa renderöintiä estävä resurssi on `styles.css` (69 074 tavua). Ulkoisia fontteja tai muita renderöintiä estäviä importteja ei ole. Lighthouse arvioi odotusajan säästöksi noin 160 ms mobiilissa ja 40 ms desktopilla. Tyylitiedosto sisältää koko sivuston kriittisen rakenteen; sen lykkääminen aiheuttaisi tyylittelemättömän välähdyksen, eikä sen jakamista tehty tämän rajatun korjauksen yhteydessä.

## Kontrasti

Tuotannon Lighthouse-mobiiliauditissa havaittiin toistuvia kontrastivirheitä tarjouskorteissa ja pienissä tunnisteissa. Paikallisen CSS:n vastaavissa säännöissä oli samat väriarvot. Korjattuja yhdistelmiä olivat muun muassa `#718197` valkoisella (3,97:1), `#75859a` vaalealla taustalla (3,49–3,50:1), `#688b21` vaaleanvihreällä (3,67:1), `#b65b3a` vaalean korallilla (4,24:1) ja valkoinen tekstinä CTA-vihreällä `#0ba85a` (3,10:1). Lisäksi `#c65b32` vaalean korallilla oli laskennallisesti 3,82:1. Tummin lisämuutos tehtiin footerin 18+ -tekstille.

Etusivun uusilla väreillä vastaavat laskennalliset kontrastit ovat vähintään 5,1:1. Esimerkiksi korosteteksti `#56677e` taustalla `#f4f7fb` on 5,37:1, pääetu-kicker `#4f7016` taustalla `#f2f9e8` on 5,32:1, korallikicker `#9b482b` taustalla `#fff3ec` on 5,75:1, valkoinen CTA-teksti vihreällä `#087a40` on 5,43:1 ja footer-teksti `#aab6c4` tummalla taustalla `#101f34` on 8,04:1. Jälkeinen Lighthouse-audit löysi etusivulta 0 kontrastivirhettä ja antoi Accessibility-pisteiksi 100/100 molemmissa profiileissa.

## Validointi ja mittausten rajat

Nu HTML Checker palautti paikalliselle `index.html`-sisällölle 0 virhettä ja 0 huomautusta. `node --check app.js`, `node tests/validate-offers.mjs` ja `git diff --check` läpäisivät. Uusien seitsemän WebP-resurssin paikalliset HTTP-pyynnöt palauttivat 200 ja `image/webp`; etusivun HTML:ssä kaikki kuvalähteet löytyivät ja kaikilla kahdeksalla `<img>`-elementillä on leveys- ja korkeusattribuutit. Tarjoustestit läpäisivät eikä kasinoiden lähdedataa muutettu.

Alla olevat lähtöarvot ovat käyttäjän 3.11.2026 toimittamat tuotannon PageSpeed-tulokset. Jälkitulokset ovat paikallisen työpuun Lighthouse CLI 13.6.0 -ajoista. Paikallinen labra ja tuotannon PageSpeed eivät ole täysin vertailukelpoisia: tuotantoversio, verkko, laiteprofiili ja testin ajankohta poikkeavat.

| Mittari | Desktop ennen (tuotanto) | Desktop jälkeen (paikallinen) | Mobile ennen (tuotanto) | Mobile jälkeen (paikallinen) |
|---|---:|---:|---:|---:|
| Performance | 92 | 100 | 75 | 99 |
| Accessibility | 95 | 100 | 96 | 100 |
| Best Practices | 100 | 100 | 100 | 100 |
| SEO | 100 | 100 | 100 | 100 |
| FCP | Ei toimitettu | 0,4 s | Ei toimitettu | 1,2 s |
| LCP | 1,8 s | 0,6 s | 10,8 s | 2,1 s |
| TBT | 0 ms | 0 ms | 0 ms | 0 ms |
| CLS | 0,016 | 0,0002 | 0 | 0,0003 |
| Speed Index | Ei toimitettu | 0,5 s | Ei toimitettu | 2,7 s |

Paikallisen ajon suorituskykypisteet olivat desktopilla 100 ja mobiilissa 99. Mobiilin Image Delivery -audit arvioi vielä 26 KiB:n ja desktop-audit 15 KiB:n mahdollisen lisäsäästön hero-WebP:stä. Jätin tämän jäljelle, koska nykyinen versio pienentää raportissa nimetyt kuvat noin 2 MB:stä kymmeniin kilotavuihin ja lisäpakkaus vaatisi laadun lisäheikennystä vähäiseen hyötyyn nähden.

## Muutetut ja lisätyt tiedostot

- Muokattu tässä työssä: `index.html`, `styles.css`.
- Lisätyt kuvat: `assets/hero-slot-machine-384.webp`, `assets/hero-slot-machine-768.webp`, `assets/logos/Pelikioski-128.webp`, `assets/logos/pelikaani-128.webp`, `assets/logos/BigWin-128.webp`, `assets/logos/olybet-128.webp`, `assets/logos/spinokkio-128.webp`.
- Raportti: `HOMEPAGE-PERFORMANCE-FIX-REPORT.md`.

Työpuussa oli ennen tehtävää muitakin keskeneräisiä muutoksia. Ne jätettiin ennalleen. Git ilmoitti `git diff --check` -ajossa joidenkin olemassa olevien LF-tiedostojen mahdollisesta CRLF-muunnoksesta, mutta whitespace-virheitä ei ollut. Commitia, pushia tai deployta ei tehty.
