import { jpegToPdf, canvasBlob } from '../tulostettava-lahjakortti/lahjakortti-export.mjs';
import { suggestions, problemIndex } from './ideat.mjs';
import { loadArt, paint } from './piirra.mjs';

const byId = id => document.getElementById(id);
const form = byId('muokkaa');
const who = byId('saaja');
const budget = byId('summa');
const theme = form.elements.ilme;
const fields = [1, 2, 3].map(i => byId('lahja' + i));
const inputs = () => fields.map(field => field.value);
const presets = () => suggestions(who.value, budget.value);
const paper = byId('paper');
const status = byId('tulos');
const tip = byId('choice-tip');
const apply = byId('kayta');
const controls = ['pdf', 'png', 'tulosta'].map(byId);
let revision = 0;
let ready = false;
let busy = false;
let previous = [];

function setButtons() {
  for (const button of controls) button.disabled = !ready || busy;
}

async function render() {
  const request = ++revision;
  ready = false;
  status.textContent = '';
  setButtons();
  try {
    const current = theme.value;
    const [image] = await Promise.all([loadArt(current), document.fonts.ready]);
    if (request !== revision) return;
    paint(paper, image, {theme: current, names: [byId('nimi').value, byId('antaja').value],
      message: byId('viesti').value, choices: inputs()});
    paper.style.visibility = '';
    ready = true;
  } catch (error) {
    if (request !== revision) return;
    paper.style.visibility = 'hidden';
    status.textContent = error instanceof RangeError ? error.message : 'Kortin piirtäminen epäonnistui. Kokeile vaihtaa kortin ilmettä.';
  }
  setButtons();
}

function useIdeas() {
  previous = presets();
  fields.forEach((field, i) => {
    field.value = previous[i];
    field.setCustomValidity('');
  });
  apply.hidden = true;
  tip.textContent = '';
  render();
}

function loadExample() {
  if (inputs().every((text, i) => text === previous[i])) {
    useIdeas();
    tip.textContent = 'Kaikki kolme ehdotusta vaihtuivat.';
  } else {
    apply.hidden = false;
    tip.textContent = 'Omat muokkauksesi säilyvät, kunnes korvaat ne uusilla ehdotuksilla.';
  }
}

function validate() {
  const pos = problemIndex(inputs());
  if (pos === -1) return true;
  const field = fields[pos];
  const message = field.value.trim() ? 'Kirjoita kolme eri lahjaa.' : 'Kirjoita tähän yksi lahjavaihtoehto.';
  field.setCustomValidity(message);
  field.focus();
  field.reportValidity();
  status.textContent = message;
  return false;
}

async function deliver(type) {
  if (busy || !ready || !validate()) return;
  if (type === 'tulosta') {
    window.print();
    return;
  }
  const current = theme.value;
  const request = revision;
  busy = true;
  setButtons();
  status.textContent = 'Valmistellaan korttia…';
  try {
    const image = await canvasBlob(paper, type === 'png' ? 'image/png' : 'image/jpeg');
    const blob = type === 'png' ? image : new Blob([jpegToPdf(new Uint8Array(await image.arrayBuffer()))], {type:'application/pdf'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'valitse-yksi-' + current + '.' + type;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    if (request === revision) status.textContent = type.toUpperCase() + '-tiedoston lataus käynnistyi.';
  } catch {
    status.textContent = 'Lataus epäonnistui. Yritä uudelleen tai tulosta kortti selaimesta.';
  } finally {
    busy = false;
    setButtons();
  }
}

let titles;
let updateNumber = 0;
async function favorites({ids}) {
  const current = ++updateNumber;
  const note = byId('favorite-note');
  form.querySelectorAll('.from-list').forEach(el => el.remove());
  note.hidden = false;
  if (!ids.length) return;
  try {
    titles ??= await fetch('suosikit.json').then(response => response.json());
    const saved = ids.filter(id => Object.hasOwn(titles, id));
    if (current !== updateNumber || !saved.length) return;
    note.hidden = true;
    fields.forEach((field, i) => {
      const picker = document.createElement('select');
      picker.className = 'from-list';
      picker.setAttribute('aria-label', 'Valitse lahja ' + (i + 1) + ' suosikeista');
      picker.add(new Option('Poimi suosikeista', ''));
      for (const id of saved) picker.add(new Option(titles[id], id));
      picker.addEventListener('change', () => {
        if (!picker.value) return;
        field.value = titles[picker.value];
        picker.value = '';
        field.dispatchEvent(new Event('input', {bubbles:true}));
        field.focus();
      });
      field.before(picker);
    });
  } catch {
    // A missing catalogue must never block editing or downloads.
    if (current === updateNumber) note.textContent = 'Suosikkeja ei saatu ladattua. Voit kirjoittaa lahjat itse.';
  }
}

function init() {
  const params = new URLSearchParams(location.search);
  for (const [select, key] of [[who, 'saaja'], [budget, 'summa']]) {
    if ([...select.options].some(option => option.value === params.get(key))) select.value = params.get(key);
  }
  if (['juhla','retki','taivas'].includes(params.get('ilme'))) theme.value = params.get('ilme');
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', event => {
    fields.forEach(field => field.setCustomValidity(''));
    if (event.target !== who && event.target !== budget) render();
  });
  who.addEventListener('change', loadExample);
  budget.addEventListener('change', loadExample);
  apply.addEventListener('click', () => {
    useIdeas();
    fields[0].focus();
  });
  for (const button of controls) button.addEventListener('click', () => deliver(button.id));
  byId('choice-loading').hidden = true;
  document.querySelector('.choice-studio').hidden = false;
  useIdeas();
  if (window.LahjaFavorites) {
    favorites(window.LahjaFavorites.get());
    window.LahjaFavorites.subscribe(favorites);
  }
  if (location.hash === '#muokkaa' || location.hash === '#kortti') byId(location.hash.slice(1)).scrollIntoView();
}
init();
