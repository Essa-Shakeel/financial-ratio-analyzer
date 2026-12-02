import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ratios, compare } from '../js/calc.js';

const near = (a, b, tol = 0.0001) => assert.ok(a !== null && Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);
const ZERO = { revenue: 0, cogs: 0, ebit: 0, interest: 0, netIncome: 0, currentAssets: 0, inventory: 0, cash: 0, receivables: 0, currentLiabilities: 0, totalAssets: 0, totalLiabilities: 0, equity: 0, ocf: 0 };
const year = (o) => ({ ...ZERO, ...o });

// Hand-worked: 200 / 100 = 2.0.
test('current ratio: current assets 200 over current liabilities 100 is 2.0', () => {
  near(ratios(year({ currentAssets: 200, currentLiabilities: 100 })).current, 2.0);
});

// Hand-worked: (200 - 80) / 100 = 1.2. Cash ratio: 50 / 100 = 0.5. OCF ratio: 150 / 100 = 1.5.
test('quick, cash and operating cash flow ratios over current liabilities', () => {
  const r = ratios(year({ currentAssets: 200, inventory: 80, cash: 50, ocf: 150, currentLiabilities: 100 }));
  near(r.quick, 1.2);
  near(r.cash, 0.5);
  near(r.ocf, 1.5);
});

// Hand-worked: liabilities 600 / equity 400 = 1.5. Debt ratio: 600 / assets 1,000 = 0.6.
test('debt to equity and debt ratio', () => {
  const r = ratios(year({ totalLiabilities: 600, equity: 400, totalAssets: 1000 }));
  near(r.debtToEquity, 1.5);
  near(r.debtRatio, 0.6);
});

// Hand-worked: EBIT 500 / interest 100 = 5.0 times. With no interest the ratio is not meaningful: null.
test('interest coverage is 5.0, and null with no interest', () => {
  near(ratios(year({ ebit: 500, interest: 100 })).interestCover, 5);
  assert.equal(ratios(year({ ebit: 500, interest: 0 })).interestCover, null);
});

// Hand-worked on revenue 1,000: gross (1,000 - 600) = 40%; operating 150 = 15%; net 90 = 9%.
test('gross, operating and net margins on revenue 1,000', () => {
  const r = ratios(year({ revenue: 1000, cogs: 600, ebit: 150, netIncome: 90 }));
  near(r.grossMargin, 0.4);
  near(r.operatingMargin, 0.15);
  near(r.netMargin, 0.09);
});

// Hand-worked: ROA 90 / 1,000 = 9%. ROE 90 / 400 = 22.5%.
test('return on assets and return on equity', () => {
  const r = ratios(year({ netIncome: 90, totalAssets: 1000, equity: 400 }));
  near(r.roa, 0.09);
  near(r.roe, 0.225);
});

// Hand-worked: asset turnover 1,000 / 500 = 2.0. Inventory turnover COGS 600 / inventory 120 = 5.0.
test('asset turnover and inventory turnover', () => {
  const r = ratios(year({ revenue: 1000, totalAssets: 500, cogs: 600, inventory: 120 }));
  near(r.assetTurnover, 2);
  near(r.inventoryTurnover, 5);
});

// Hand-worked: receivables 100 / revenue 1,000 = 0.1 of a year, x 365 = 36.5 days.
test('days sales outstanding uses revenue as the sales base', () => {
  near(ratios(year({ receivables: 100, revenue: 1000 })).dso, 36.5);
});

// Realistic Essex-style book. Current ratio 1,236,800 / 812,600 = 1.5220.
// Debt to equity 1,612,300 / 1,219,600 = 1.3220. Prior year: current 1,142,500 / 808,700 = 1.4128,
// debt to equity 1,520,800 / 1,133,500 = 1.3417. Both moved the favourable way.
const prior = year({ revenue: 3920000, cogs: 2861600, ebit: 286400, interest: 41200, netIncome: 178300, currentAssets: 1142500, inventory: 486200, cash: 96400, receivables: 531900, currentLiabilities: 808700, totalAssets: 2654300, totalLiabilities: 1520800, equity: 1133500, ocf: 302600 });
const current = year({ revenue: 4286400, cogs: 3088700, ebit: 301900, interest: 47600, netIncome: 201450, currentAssets: 1236800, inventory: 531300, cash: 118750, receivables: 571200, currentLiabilities: 812600, totalAssets: 2831900, totalLiabilities: 1612300, equity: 1219600, ocf: 264800 });

test('realistic two-year comparison: liquidity and leverage both improve', () => {
  const rows = compare(prior, current);
  const cr = rows.find((x) => x.key === 'current');
  near(cr.current, 1.5220, 0.00005);
  near(cr.prior, 1.4128, 0.00005);
  assert.equal(cr.favourable, true);
  const de = rows.find((x) => x.key === 'debtToEquity');
  near(de.current, 1.3220, 0.00005);
  assert.equal(de.favourable, true); // lower leverage is favourable
  near(rows.find((x) => x.key === 'dso').current, 48.64, 0.01); // 571,200 / 4,286,400 x 365
});

test('no prior year, or all zeros: nulls, not NaN or Infinity', () => {
  const rows = compare(null, year({}));
  assert.ok(rows.every((x) => x.prior === null && x.current === null && x.favourable === null));
  assert.equal(ratios(year({ equity: -50, totalLiabilities: 200 })).debtToEquity, null);
  assert.equal(ratios(year({ equity: -50, netIncome: 10 })).roe, null);
});
