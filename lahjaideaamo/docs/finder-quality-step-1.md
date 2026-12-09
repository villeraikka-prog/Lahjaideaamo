# Lahjavalitsimen laatukorjaus, vaihe 1 — 9.12.2026

Lähtöversio: `5e3264f5d367a52c8e6a141b76cfb5800fd8edec`.

## Muutos

Valitsin käyttää 418 aktiiviselle lahjaidealle tehtyä toimituksellista arviota.
Kolme pääehdotusta valitaan niin, että arkiset perustarvikkeet väistyvät
vahvempien lahjojen tieltä ja saman lahjatyypin toisto vähenee. Arvio koskee
koko lahjaideaa: henkilökohtainen tai itse tehty lahja voi olla vahva,
vaikka affiliate-linkki koskisi vain sen materiaalia.

Järjestys säilyttää aiemman kolmikon kauppa-, lahjaperhe-, konsepti- ja
tyyppivaihtelun. Myös pienin lahja-arvio ja pisteiden summa säilyvät vähintään
aiemmalla tasolla. Neljännen näkyvän kortin valinnassa suositaan vahvaa lahjaa,
kun aiempi näkyvän nelikon vaihtelu voidaan säilyttää. Tasalaatuisia 4–5 pisteen
ideoita ei lukita yhteen suurimman pistesumman ryhmään: vaihtopainike jatkaa
kelvollisen valikoiman kiertämistä. Saajalle erikseen kuratoitu 3/5-idea saa
valinnassa vahvan lahjan painon: arvioinnin edellyttämä konteksti on silloin
tiedossa. Alkuperäinen QA-piste sekä raakapisteiden minimi- ja summarajat
säilyvät. Heikot 1–2/5-ideat eivät saa tätä painotusta. Esimerkiksi teinin
kuulokkeet, päiväreppu ja perheen pakopeli säilyvät yleishaun osuvana kolmikkona.

HAVU ja Havu Watches tunnistetaan yhdeksi kaupaksi. Kaikki 419 katalogitunnistetta,
lahjojen sisällöt, hinnat, affiliate-linkit ja saatavuus säilyvät. Laatukartta
muuttaa vain järjestystä. Puuttuva laatutiedosto palauttaa aiemman valinnan.

## Vertailu ennen ja jälkeen

Luvut koskevat 611 täyttä pääkolmikkoa 756 tavallisesta aihe–saaja–budjettihausta.
Ne kuvaavat testattuja asetuksia, eivät käyttäjäliikennettä tai konversioita.
Heikko tarkoittaa toimituksellisessa QA:ssa 1–2/5 saanutta ideaa.

| Mittari | Ennen | Jälkeen |
|---|---:|---:|
| Vähintään yksi heikko lahja | 159 | 55 |
| Vähintään kaksi heikkoa lahjaa | 25 | 7 |
| Toistuva lahjaperhe | 43 | 19 |
| Kolme eri kauppaa | 495 | 495 |
| Kaikki kolme samasta kaupasta | 9 | 9 |
| Etusivun aloitus, jossa heikko pääehdotus | 3 / 4 | 0 / 4 |

Kaikki 104 QA:ssa todistettua heikon lahjan korvaamismahdollisuutta ja kaikki
24 laatuehdot täyttävää lahjaperheiden monipuolistamista toteutuvat.
Neljä satunnaista aloitustilaa eivät tarkoita neljää erillistä lahjasettiä.
Kaikissa aloituksissa neljä näkyvää korttia ovat nyt 4/5 ja neljästä kaupasta;
vaihtopainike tuo esiin muita lahjoja.

## Tarkistus

- 102 projektin automaattista testiä läpäisty.
- 10 584 suodatinyhdistelmän kaikki aloitukset ja 11 013 Yllätä-kiertotilaa
  verrattu lähtöversioon riippumattomalla, jäädytetyn QA:n pisteitä käyttävällä ajolla.
- Ei muutosta katalogiolioihin, kelpoisiin ID-joukkoihin tai tulosmääriin.
- Ei heikennystä tarkistetuissa pääkolmikon laatu- tai vaihtelumittareissa.
- Suosikit, jaetut listat, URL:n palautuminen, Näytä lisää ja teemahaun neljännen
  kortin vaihtuminen on katettu runtime-testeillä.
- Suurimman yleishaun 223 kiertoarvolle varmistettiin, että suorituskykykarsinta
  säilyttää täsmälleen saman koko tulosjärjestyksen kuin karsimaton valinta.

Vaihe 2 tarvitsee uusia tai uudelleen kirjoitettuja lahjaideoita: jäljelle jäävät
55 heikon lahjan sisältävää peruskolmikkoa ja yhden kaupan rajaukset eivät ratkea
kokonaan nykyisen valikoiman järjestystä muuttamalla.
