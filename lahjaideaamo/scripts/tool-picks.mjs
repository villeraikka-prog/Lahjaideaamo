import {resolveGuidePick} from './guide-picks.mjs';
import offers from '../idea-affiliate-links.js';

const santa = ['kirjat-pakohuonekirja', 'pelaaminen-snes-muki', 'kahvi-lisa-0','koti-muurla-emalimuki','ruoka-2'];
const group = ['elamykset-2','musiikki-4','ruoka-hattarakone','kahvi-lisa-5','elamykset-lisa-5','kahvi-7','kauneus-lisa-6','korut-lisa-6','pelaaminen-premium-2','koti-5','musiikki-lisa-6'];
const templates = {
  hetki: ['yleinen-1-4', 'Torstaina pelataan. Minä tuon iltapalan, sinä saat valita pelin.'],
  syntymapaiva: ['lautapelit-kuvamuisti', 'Synttärikahveilla kaivetaan esiin vanhat kuvat. Katsotaan, kumpi muistaa paremmin, missä ne on otettu.'],
  joulu: ['ruoka-muumitalo', 'Yhtenä joulukuun sunnuntaina leivotaan piparitalo. Minä hoidan myös tiskit.'],
  klassinen: ['kirjat-kuvamerkki', 'Käydään lauantaina kirjastossa ja valitaan toisillemme luettavaa.'],
  illallinen: ['ruoka-7', 'Lähdetään perjantaina kahdestaan syömään. Valitse sinä ravintola, minä tarjoan.'],
  elamys: ['elamykset-2', 'Tämä lippu oikeuttaa yhteen minigolfkierrokseen kanssani. Pisteiden laskeminen on vapaaehtoista.'],
  kahdelle: ['koti-5', 'Lähdetään yhdessä savipajalle. Kumpikaan ei saa nauraa toisen mukille.'],
  lapset: ['elamykset-lastenlauantai', 'Lähdetään lauantaina teatteriin. Kotimatkalla saat kertoa, kuka oli suosikkihahmosi.']
};
const pages = {
  'tulostettava-lahjakortti':['Mitä korttiin voisi kirjoittaa?',Object.values(templates).map(([id]) => id)],
  'yhteislahjalaskuri': ['Ideoita yhteiseen pottiin', group],
  'secret-santa-arvonta': ['Mitä salainen joulupukki voisi antaa?', santa]
};
const escape = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');

export function toolPicks(slug) {
  if (!Object.hasOwn(pages,slug)) return '';
  const [heading, ids] = pages[slug];
  const cards = ids.map(id => {
    const pick = resolveGuidePick(slug, (id === 'yleinen-1-4' ? 'x:' : 'c:') + id);
    const location = {'elamykset-2':'Hyvinkää','elamykset-lastenlauantai':'Helsinki','ruoka-7':'Helsinki','elamykset-lisa-5':'Helsinki','kauneus-lisa-6':'Pääkaupunkiseutu','korut-lisa-6':'Helsinki','koti-5':'Espoo','musiikki-lisa-6':'Espoo'}[id];
    const cents = Math.round(offers[id].price * 100);
    const design = slug === 'tulostettava-lahjakortti' ? Object.keys(templates).find(k => templates[k][0] === id) : '';
    return `<a hidden data-design="${design}"${design ? ' data-example="' + escape(templates[design][1]) + '"' : ''} data-guide-offer="${id}" data-cents="${cents}" href="${escape(pick.href)}" rel="sponsored" referrerpolicy="origin">
      <img loading="lazy" src="${escape(pick.image)}" width="80" height="80" alt="">
      <span><strong>${escape(pick.title)}</strong><small>${location ? location + " · " : ""}${escape(pick.shop)} ↗</small></span><b>${escape(pick.price)}</b></a>`;
  }).join('\n');
  const budget = slug === 'secret-santa-arvonta' ? `<label>Lahjan enimmäishinta
    <select id="santa-limit"><option value="1000">10 €</option><option value="1500">15 €</option><option value="2000">20 €</option></select></label>` : '';
  return `<section class="tool-picks" hidden aria-labelledby="pick-title">
    <h2 id="pick-title">${heading}</h2>${budget}
    ${slug === 'tulostettava-lahjakortti' ? '<p class="tool-example"></p><p>Lahjaidea kortin kaveriksi · Mainoslinkki · Hinta ilman toimituskuluja</p>' : '<p>Mainoslinkkejä · Hinnat ilman mahdollisia toimituskuluja.</p>'}
    <div>${cards}</div></section>`;
}
