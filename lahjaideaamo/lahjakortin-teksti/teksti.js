const el = id => document.getElementById(id);
const input = document.querySelector('.studio-controls');
const status = document.querySelector('[role=status]');
const output = el('message'), promise = el('promise');
const options = [
  ['illallinen', 'Minä varaan pöydän. Sinä saat valita ravintolan.', 'Tällä kertaa kumpikaan meistä ei tiskaa. Minä varaan pöydän.'],
  ['hetki', 'Pakkaan eväät ja termarin. Valitaan yhdessä polku, jota emme ole vielä kulkeneet.', 'Minä tuon eväät ja lupaan, että kääntymme takaisin ennen kuin ne loppuvat.'],
  ['klassinen', 'Saat illan kokonaan itsellesi. Minä hoidan sovitut iltapuuhat puolestasi.', 'Illan ainoa tehtäväsi on päättää, mitä teet vapaalla. Minä hoidan loput.'],
  ['kahdelle', 'Sinä valitset elokuvan, minä tuon herkut.', 'Kaukosäädin on sinun. Lupaan olla kyselemättä, kuka tuo nyt olikaan.'],
  ['hetki', 'Minä katan pöydän ja siivoan keittiön. Sinä saat nukkua pitkään.', 'Saat painaa torkkua. Minä hoidan aamupalan ja hävitän paahtoleivän murut.'],
  ['klassinen', 'Minä hoidan järjestelyt.', 'Tähän lupaukseen ei tarvita kuittia. Muistuta vain minua.']
];
let edited = false, started = false;
function track(name) { window.LahjaEvents?.track(name); }
function start() { if (!started) { started = true; track('tool_start'); } }
function compose() {
  const who = el('who').selectedIndex, kind = el('what').selectedIndex, tone = el('tone').selectedIndex;
  el('other').hidden = kind !== 5;
  if (edited) { status.textContent = 'Säilytin muokkauksesi. Valitse Muodosta uusi teksti, jos haluat korvata viestin.'; return; }
  const warm = ['On ollut ikävä meidän juttutuokioita.', 'Ihanaa, että olet siinä.', 'Kiitos, että sinulla on ollut aikaa minulle.', 'Tämä on sinun päiväsi!', 'Olet minulle tärkeä.'];
  promise.value = kind === 5 ? el('other').querySelector('input').value.trim() : el('what').value;
  const when = el('when').value.trim();
  const date = when ? 'Sopisiko ' + when.replace(/[.!?]+$/, '') + '?' : 'Sovitaan päivä yhdessä.';
  output.value = [tone === 0 && warm[who], tone === 2 ? 'Hoidan järjestelyt.' : options[kind][tone + 1],
    el('pay').checked && 'Minä maksan kulut.', date].filter(Boolean).join(' ');
  status.textContent = '';
}
input.addEventListener('input', () => { start(); compose(); });
for (const field of [output, promise]) field.addEventListener('input', () => { start(); edited = true; status.textContent = ''; });
el('fresh').onclick = () => { start(); edited = false; compose(); status.textContent = 'Teksti päivitetty.'; };
function values() {
  start();
  if (!promise.value.trim() || !output.value.trim()) {
    status.textContent = 'Täytä sekä lahja että viesti.';
    (!promise.value.trim() ? promise : output).focus();
    return;
  }
  return {gift: promise.value.trim(), message: output.value.trim(), template: options[el('what').selectedIndex][0]};
}
el('copy').onclick = async () => {
  const v = values();
  if (!v) return;
  try {
    await navigator.clipboard.writeText(v.gift + '\n' + v.message);
    status.textContent = 'Lahja ja viesti kopioitu.';
    track('text_copy');
  } catch {
    output.select();
    status.textContent = 'Kopioi valittu viesti käsin.';
  }
};
el('open').onclick = () => {
  const v = values();
  if (!v) return;
  try {
    sessionStorage.setItem('lahja-siirto', JSON.stringify({...v, expires: Date.now()+60000}));
  } catch { status.textContent = 'Selain esti siirron. Kopioi teksti ja avaa lahjakorttipohja valikosta.'; return; }
  track('text_transfer');
  location.assign('/tulostettava-lahjakortti/?siirto=1#voucher-editor');
};
compose();
