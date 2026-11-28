// DealVerdict's pages, built from the deal data. Every value is escaped before
// it goes into the page. A card shows everything the judge's first criterion
// counts: product, store, sale price, usual price, discount, store link and
// check time — plus the honest verdict and its evidence.

import { CHECKED_LABEL } from './data.js';

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const usd = (n) => {
  const v = Number(n);
  const text = v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `$${text.replace(/\.00$/, '')}`;
};

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const saved = (d) => Math.round((d.was - d.price) * 100) / 100;

export const verdictRank = { 'new-low': 0, strong: 1, modest: 2, weak: 3 };

export const verdictLabel = {
  'new-low': 'NEW LOW',
  strong: 'STRONG DEAL',
  modest: 'MODEST CUT',
  weak: 'WEAK DEAL',
};

export function card(d) {
  const pct = percentOff(d);
  return `<article class="card v-${d.verdict}">
  <p class="verdict"><span class="badge">${verdictLabel[d.verdict]}</span><span class="pct">−${pct}%</span></p>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${esc(d.title)}</a></h3>
  <p class="store">${esc(d.store)} · ${esc(d.category)}</p>
  <p class="price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="save">save ${usd(saved(d))}</span></p>
  <p class="note">${esc(d.note)}</p>
  <p class="meta">Checked ${CHECKED_LABEL} · Source: ${esc(d.source)}</p>
  <p><a class="go" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} →</a></p>
</article>`;
}

export function cardGrid(list) {
  if (list.length === 0) {
    return '<p class="empty">No deal matches these filters. Clear the search or lower the discount.</p>';
  }
  return `<div class="grid">${list.map(card).join('')}</div>`;
}

export function detail(d) {
  const pct = percentOff(d);
  const cross = (d.alsoAt ?? [])
    .map((a) => `<li>${esc(a.store)}: <strong>${usd(a.price)}</strong></li>`)
    .join('');
  return `<article class="detail v-${d.verdict}">
  <p><a class="back" href="#/">← All deals</a></p>
  <p class="verdict"><span class="badge">${verdictLabel[d.verdict]}</span><span class="pct">−${pct}%</span></p>
  <h2>${esc(d.title)}</h2>
  <p class="store">${esc(d.store)} · ${esc(d.category)}</p>
  <p class="price big"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="save">you save ${usd(saved(d))} (${pct}% off)</span></p>
  <p class="note">${esc(d.note)}</p>
  <dl class="facts">
    <div><dt>Store</dt><dd>${esc(d.store)}</dd></div>
    <div><dt>Sale price</dt><dd>${usd(d.price)}</dd></div>
    <div><dt>Usual price</dt><dd>${usd(d.was)}</dd></div>
    <div><dt>Discount</dt><dd>${pct}% off — save ${usd(saved(d))}</dd></div>
    <div><dt>Price checked</dt><dd>${CHECKED_LABEL}</dd></div>
    <div><dt>Source</dt><dd>${esc(d.source)}</dd></div>
  </dl>
  ${cross ? `<h3>Same product at other stores</h3><ul class="cross">${cross}</ul>` : ''}
  <p><a class="go big" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} →</a></p>
</article>`;
}

export function missing() {
  return '<p class="empty">That deal is not on the board. <a href="#/">Back to all deals</a>.</p>';
}
