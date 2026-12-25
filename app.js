import { bloomStatus, barSegments, yearPosition, describeBloom, firstStart } from './bloom.js';

const COLORS = {
  paars: '#7a68c4', lichtpaars: '#a98fd0', lila: '#b7a3dd', lavendel: '#b3a0dc', blauwlila: '#8b8fd6',
  blauw: '#4a80c4', roze: '#dc7fa0', lichtroze: '#efb6c8', rood: '#c23b3b', oranje: '#e0812f',
  geel: '#e8bd3a', 'crème': '#f3e6b8', wit: '#ffffff', groen: '#7ba65a', geelgroen: '#b9c256', bruin: '#8a6242',
};
const NO_COLOR = '#8fa1ab';

const params = new URLSearchParams(location.search);
const isSample = params.get('sample') === '1';
const previewDate = readPreviewDate(params.get('date'));
const main = document.getElementById('main');
let data;
let lastTab = 'now';

function readPreviewDate(text) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text || '');
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return date.getMonth() === Number(match[2]) - 1 ? date : null;
}

const today = () => previewDate || new Date();

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === 'class') node.className = value;
    else if (value !== null) node.setAttribute(key, value);
  }
  node.append(...children.filter((child) => child !== null));
  return node;
}

function heading(text) {
  return el('h1', { tabindex: '-1' }, text);
}

function symbol(plant, large = false) {
  const node = el('div', { class: large ? 'symbol large' : 'symbol', 'aria-hidden': 'true' });
  const url = new URL(plant.art.symbol, document.baseURI).href;
  node.style.setProperty('--art', `url("${url}")`);
  return node;
}

// Small picture for the lists. A plant without an illustration shows its symbol.
function thumbnail(plant) {
  if (!plant.art.illustration) return symbol(plant);
  return el('img', { class: 'thumb', src: plant.art.illustration, width: '320', height: '260', alt: '', loading: 'lazy' });
}

function barFill(colors) {
  const [first, second] = (colors || []).map((name) => COLORS[name.toLowerCase()] || NO_COLOR);
  if (!first) return NO_COLOR;
  return second ? `linear-gradient(${first} 50%, ${second} 50%)` : first;
}

function bar(plant, date) {
  const node = el('div', { class: 'bar', 'aria-hidden': 'true' });
  for (const { left, width } of barSegments(plant.bloom.value)) {
    const piece = el('span');
    piece.style.left = `${left}%`;
    piece.style.width = `${width}%`;
    piece.style.background = barFill(plant.flowerColors.value);
    node.append(piece);
  }
  const line = el('span', { class: 'today' });
  line.style.left = `${yearPosition(date)}%`;
  node.append(line);
  return node;
}

const STATE_WORDS = {
  now: 'nu meestal in bloei', next: 'bloeit binnenkort', finished: 'net uitgebloeid', later: 'nu niet in bloei',
};

function rowLabel(plant, state) {
  const colors = plant.flowerColors.value;
  const parts = [plant.commonName];
  if (state !== 'none') parts.push(colors ? colors.join(' en ') : 'kleur niet bekend');
  if (state === 'unknown') parts.push('bloeitijd niet bekend');
  else if (state === 'none') parts.push('bloeit niet');
  else parts.push(`bloeit meestal ${describeBloom(plant.bloom.value).toLowerCase()}`, STATE_WORDS[state]);
  return parts.join(', ');
}

function plantRow(plant, date) {
  const { state } = bloomStatus(plant.bloom.value, date);
  const colors = plant.flowerColors.value;
  const when = [state === 'unknown' ? 'Bloeitijd niet bekend' : describeBloom(plant.bloom.value)];
  if (colors) when.push(colors.join(' en '));
  return el('li', {}, el('a', {
    class: 'row', href: `#/plant/${plant.id}`, 'aria-label': rowLabel(plant, state),
  },
  thumbnail(plant),
  el('div', {},
    el('div', { class: 'name' }, plant.commonName),
    plant.bloom.value?.length ? bar(plant, date) : null,
    el('div', { class: 'when' }, when.join(' · ')))));
}

const rows = (plants, date) => el('ul', { class: 'rows', role: 'list' }, ...plants.map((p) => plantRow(p, date)));

const monthLetters = () => el('div', { class: 'months', 'aria-hidden': 'true' },
  ...'JFMAMJJASOND'.split('').map((m) => el('span', {}, m)));

const months = () => el('div', { class: 'year-head' }, monthLetters());

const longDate = (date) => date.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' });

const noPlants = () => el('p', { class: 'message' }, 'Nog geen planten. Voeg ze toe aan plants.json.');

function nowScreen() {
  const date = today();
  const groups = { now: [], next: [], finished: [], later: [], unknown: [], none: [] };
  for (const plant of data.plants) {
    const status = bloomStatus(plant.bloom.value, date);
    groups[status.state].push({ plant, wait: status.slotsUntil });
  }
  const count = groups.now.length;
  const title = count ? `Nu meestal in bloei: ${count}` : 'Nu bloeit er meestal niets';
  const nodes = [el('p', { class: 'soft' }, capital(longDate(date))), heading(data.plants.length ? title : 'Tuin')];
  if (!data.plants.length) return [...nodes, noPlants()];

  if (!count) {
    const upcoming = [...groups.next, ...groups.finished, ...groups.later].sort((a, b) => a.wait - b.wait)[0];
    if (upcoming) {
      nodes.push(el('p', { class: 'message' },
        `Als eerste aan de beurt: ${upcoming.plant.commonName}. Gewone bloeitijd: ${describeBloom(upcoming.plant.bloom.value).toLowerCase()}.`));
    }
  } else {
    nodes.push(months(), rows(groups.now.map((g) => g.plant), date));
  }
  groups.next.sort((a, b) => a.wait - b.wait);
  for (const [key, label] of [['next', 'Bloeit binnenkort'], ['finished', 'Net uitgebloeid'], ['unknown', 'Bloeitijd niet bekend']]) {
    if (groups[key].length) nodes.push(el('h2', {}, label), rows(groups[key].map((g) => g.plant), date));
  }
  return nodes;
}

function yearScreen() {
  const date = today();
  const nodes = [heading('Het jaar in bloei'), el('p', { class: 'soft' }, 'Op volgorde van eerste bloei. De streep is vandaag.')];
  if (!data.plants.length) return [...nodes, noPlants()];
  const start = (plant) => firstStart(plant.bloom.value);
  const sorted = [...data.plants].sort((a, b) => (
    start(a) === start(b) ? a.commonName.localeCompare(b.commonName, 'nl') : start(a) - start(b)
  ));
  return [...nodes, months(), rows(sorted, date)];
}

function sourceLine(fact) {
  if (fact.status === 'unknown') return null;
  if (fact.status === 'owner') return el('dd', { class: 'source' }, 'Van de tuineigenaar');
  const node = el('dd', { class: 'source' });
  for (const id of fact.sourceIds) {
    const source = data.sources[id];
    if (!source || !source.url.startsWith('https://')) continue;
    node.append(el('div', {}, el('a', { href: source.url, target: '_blank', rel: 'noopener noreferrer' },
      `Bron: ${source.title}, ${source.publisher}`)));
  }
  return node;
}

function factRow(label, fact, format = String) {
  const text = fact.status === 'unknown' ? 'Niet bekend' : format(fact.value);
  return el('div', {}, el('dt', {}, label), el('dd', {}, text), sourceLine(fact));
}

const capital = (text) => text[0].toUpperCase() + text.slice(1);
function height(value) {
  const { min, max } = typeof value === 'number' ? { min: value, max: value } : value;
  const [size, unit] = max > 200 ? [100, 'm'] : [1, 'cm'];
  const text = (cm) => (cm / size).toLocaleString('nl-NL');
  return min === max ? `${text(max)} ${unit}` : `${text(min)} tot ${text(max)} ${unit}`;
}

function plantScreen(id) {
  const plant = data.plants.find((p) => p.id === id);
  const back = el('a', { class: 'back', href: `#/${lastTab}` }, `‹ ${lastTab === 'year' ? 'Jaar' : 'Nu'}`);
  if (!plant) return [back, heading('Plant niet gevonden')];
  const facts = el('dl', { class: 'facts' },
    factRow('Bloeit meestal', plant.bloom, describeBloom),
    ...(plant.bloom.value?.length === 0 ? [] : [
      factRow('Bloemkleur', plant.flowerColors, (v) => capital(v.join(' en '))),
      factRow('Bloemvorm', plant.flowerForm, capital),
    ]),
    factRow('Hoogte', plant.heightCm, height),
    factRow('Botanische naam', plant.botanicalName),
    el('div', {}, el('dt', {}, 'Plek in de tuin'), el('dd', {}, plant.location || 'Niet ingevuld')),
    plant.notes ? el('div', {}, el('dt', {}, 'Opmerkingen'), el('dd', {}, plant.notes)) : null);
  const art = plant.art.illustration
    ? el('img', { class: 'art', src: plant.art.illustration, width: '320', height: '260', alt: `Gestileerde tekening van ${plant.commonName}` })
    : symbol(plant, true);
  const colors = plant.flowerColors.value;
  const example = plant.art.illustration && plant.flowerForm.value && (!colors || !COLORS[colors[0]])
    ? el('p', { class: 'caption' }, 'De kleur in de tekening is een voorbeeld.') : null;
  return [back, heading(plant.commonName), art, example, ...(plant.bloom.value?.length ? [monthLetters(), bar(plant, today())] : []), facts]
    .filter((node) => node !== null);
}

function render(moveFocus) {
  const [, screen, id] = location.hash.split('/');
  if (screen === 'plant') main.replaceChildren(...plantScreen(id));
  else {
    lastTab = screen === 'year' ? 'year' : 'now';
    main.replaceChildren(...(lastTab === 'year' ? yearScreen() : nowScreen()));
  }
  for (const link of document.querySelectorAll('[data-tab]')) {
    if (link.dataset.tab === lastTab) link.setAttribute('aria-current', screen === 'plant' ? 'true' : 'page');
    else link.removeAttribute('aria-current');
  }
  const title = main.querySelector('h1');
  document.title = `${title.textContent} · Tuin`;
  if (moveFocus) {
    window.scrollTo(0, 0);
    title.focus({ preventScroll: true });
  }
}

async function loadPlants() {
  const response = await fetch(isSample ? 'tests/sample-plants.json' : 'plants.json');
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function start() {
  const notes = [];
  if (isSample) notes.push('Verzonnen voorbeeldplanten');
  if (previewDate) notes.push(`Voorbeeld voor ${longDate(previewDate)}`);
  const banner = document.getElementById('banner');
  banner.textContent = notes.join(' · ');
  banner.hidden = notes.length === 0;
  try {
    data = await loadPlants();
    render(false);
  } catch (error) {
    console.error(error);
    main.replaceChildren(heading('De planten konden niet worden geladen'),
      el('p', { class: 'message' }, 'Controleer je verbinding en open de app opnieuw.'));
    return;
  }
  window.addEventListener('hashchange', () => render(true));
  // An app left open overnight should show the new day and any new plant data.
  let shownDay = today().toDateString();
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden || today().toDateString() === shownDay) return;
    shownDay = today().toDateString();
    render(false);
    try {
      data = await loadPlants();
      render(false);
    } catch (error) {
      console.error(error);
    }
  });
}

start();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(console.error);
}
