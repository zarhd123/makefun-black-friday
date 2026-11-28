// DealVerdict's router and filters. The list lives on hash routes so any view
// is linkable, and the controls update the list in place:
//
//   #/                                  the full board, best verdict first
//   #/?q=headphones&cat=Audio&min=50   a filtered board
//   #/?sort=pct                         biggest % off first
//   #/deal/<id>                         one deal, with its facts
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, CHECKED_LABEL } from './data.js';
import { cardGrid, detail, missing, percentOff, saved, verdictRank, esc } from './views.js';

const app = document.getElementById('app');

const CATEGORIES = [...new Set(deals.map((d) => d.category))].sort();
const STORES = [...new Set(deals.map((d) => d.store))].sort();

const SORTS = {
  verdict: {
    label: 'Best verdict first',
    fn: (a, b) => verdictRank[a.verdict] - verdictRank[b.verdict] || percentOff(b) - percentOff(a),
  },
  pct: { label: 'Biggest % off', fn: (a, b) => percentOff(b) - percentOff(a) },
  saved: { label: 'Most dollars saved', fn: (a, b) => saved(b) - saved(a) },
  price: { label: 'Lowest price', fn: (a, b) => a.price - b.price },
};

const MIN_CHOICES = [
  ['0', 'Any discount'],
  ['20', '20% off or more'],
  ['40', '40% off or more'],
  ['50', '50% off or more'],
];

function readState() {
  const [path, query] = location.hash.replace(/^#/, '').split('?');
  const p = new URLSearchParams(query ?? '');
  return {
    path: path || '/',
 
    q: p.get('q') ?? '',
    cat: CATEGORIES.includes(p.get('cat')) ? p.get('cat') : 'All',
    store: STORES.includes(p.get('store')) ? p.get('store') : 'All',
    min: [0, 20, 40, 50].includes(Number(p.get('min'))) ? Number(p.get('min')) : 0,
    sort: SORTS[p.get('sort')] ? p.get('sort') : 'verdict',
  };
}

function filterDeals(s) {
  const q = s.q.trim().toLowerCase();
  return deals
    .filter(
      (d) =>
        (s.cat === 'All' || d.category === s.cat) &&
        (s.store === 'All' || d.store === s.store) &&
        percentOff(d) >= s.min &&
        (q === '' || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)),
    )
    .sort(SORTS[s.sort].fn);
}

function options(values, current) {
  return values.map((v) => `<option${v === current ? ' selected' : ''}>${esc(v)}</option>`).join('');
}

function listPage(s, shown) {
  return `<section class="controls">
  <h1>Black Friday deals, checked</h1>
  <p class="standfirst">${deals.length} real deals — every price verified ${CHECKED_LABEL}. Showing <strong id="count">${shown.length}</strong>.</p>
  <p class="row"><label>Search <input id="q" type="search" value="${esc(s.q)}" placeholder="Try “headphones”"></label></p>
  <p class="row">
    <label>Category <select id="cat">${options(['All', ...CATEGORIES], s.cat)}</select></label>
    <label>Store <select id="store">${options(['All', ...STORES], s.store)}</select></label>
    <label>Discount <select id="min">${MIN_CHOICES.map(([v, l]) => `<option value="${v}"${Number(v) === s.min ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
    <label>Sort <select id="sort">${Object.entries(SORTS).map(([k, v]) => `<option value="${k}"${k === s.sort ? ' selected' : ''}>${v.label}</option>`).join('')}</select></label>
  </p>
  </section>
  <div id="results">${cardGrid(shown)}</div>`;
}

function render() {
  window.__shotReady = false;
  const s = readState();
  const match = s.path.match(/^\/deal\/([^/]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | DealVerdict`;
    app.innerHTML = found ? detail(found) : missing();
  } else {
    document.title = 'DealVerdict — Black Friday deals, checked';
    app.innerHTML = listPage(s, filterDeals(s));
    const sync = () => {
      const next = {
        ...s,
        q: document.getElementById('q').value,
        cat: document.getElementById('cat').value,
        store: document.getElementById('store').value,
        min: Number(document.getElementById('min').value),
        sort: document.getElementById('sort').value,
      };
      const shown = filterDeals(next);
      document.getElementById('results').innerHTML = cardGrid(shown);
      document.getElementById('count').textContent = shown.length;
      const p = new URLSearchParams();
      if (next.q) p.set('q', next.q);
      if (next.cat !== 'All') p.set('cat', next.cat);
      if (next.store !== 'All') p.set('store', next.store);
      if (next.min) p.set('min', String(next.min));
      if (next.sort !== 'verdict') p.set('sort', next.sort);
      const hash = p.toString() ? `#/?${p.toString()}` : '#/';
      history.replaceState(null, '', hash);
    };
    for (const id of ['q', 'cat', 'store', 'min', 'sort']) {
      document.getElementById(id).addEventListener('input', sync);
    }
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
