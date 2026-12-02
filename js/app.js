// UI wiring for the Financial Ratio Analyzer.
import { $, pct, num, readForm, onInput, kpis, table, ready } from './ui.js';
import { compare } from './calc.js';

// Input names are prior_<key> and cur_<key>, matching these statement lines.
const KEYS = ['revenue', 'cogs', 'ebit', 'interest', 'netIncome', 'currentAssets', 'inventory', 'cash', 'receivables', 'currentLiabilities', 'totalAssets', 'totalLiabilities', 'equity', 'ocf'];
const form = $('#inputs');

const fmt = (info, v) => (v === null ? 'n/a' : info.fmt === 'pct' ? pct(v, 1) : info.fmt === 'days' ? `${num(v, 1)} days` : `${num(v, 2)}x`);
const delta = (info, d) => {
  const sign = d > 0 ? '+' : '';
  return info.fmt === 'pct' ? `${sign}${(d * 100).toFixed(1)} pts` : info.fmt === 'days' ? `${sign}${num(d, 1)} days` : `${sign}${num(d, 2)}`;
};
const trend = (x) => {
  if (x.change === null) return 'n/a';
  if (x.favourable === null) return 'No change';
  return `${x.change > 0 ? '▲' : '▼'} ${delta(x, x.change)}, ${x.favourable ? 'favourable' : 'unfavourable'}`;
};

function render() {
  const f = readForm(form);
  const year = (pre) => Object.fromEntries(KEYS.map((k) => [k, f[`${pre}_${k}`]]));
  const hasPrior = KEYS.some((k) => f[`prior_${k}`] > 0);
  const rows = compare(hasPrior ? year('prior') : null, year('cur'));
  const get = (key) => rows.find((x) => x.key === key);

  kpis($('#kpis'), [
    { label: 'Current ratio', value: fmt(get('current'), get('current').current), tone: 'main' },
    { label: 'Debt to equity', value: fmt(get('debtToEquity'), get('debtToEquity').current) },
    { label: 'Net margin', value: fmt(get('netMargin'), get('netMargin').current) },
    { label: 'Return on equity', value: fmt(get('roe'), get('roe').current) },
  ]);

  const compared = rows.filter((x) => x.favourable !== null);
  const good = compared.filter((x) => x.favourable).length;
  const cr = get('current').current;
  $('#verdict').textContent = cr === null
    ? 'Enter the current-year figures to see the ratios.'
    : !hasPrior
      ? `Current ratio ${fmt(get('current'), cr)}. Add a prior year to see which ratios moved the right way.`
      : `${good} of ${compared.length} ratios moved the favourable way.${cr < 1 ? ' The current ratio is under 1.0, so short-term bills exceed short-term assets.' : ''}`;

  table($('#table'), ['Ratio', 'Prior year', 'Current year', 'Change', 'What it tells you'],
    rows.map((x) => [x.label, fmt(x, x.prior), fmt(x, x.current), trend(x), x.note]), { num: [1, 2] });
}

onInput(form, render);
render();
ready();
