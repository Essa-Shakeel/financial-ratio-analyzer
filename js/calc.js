// Pure ratio math for the Financial Ratio Analyzer. No DOM access: unit-tested in Node.

/** Ratios in display order. higher: true when a rise is favourable. */
export const RATIO_INFO = [
  { key: 'current', label: 'Current ratio', fmt: 'x', higher: true, note: 'Current assets per dollar of current liabilities. Under 1.0 means short-term bills exceed short-term assets.' },
  { key: 'quick', label: 'Quick ratio', fmt: 'x', higher: true, note: 'Like the current ratio, but without inventory, which can take months to turn into cash.' },
  { key: 'cash', label: 'Cash ratio', fmt: 'x', higher: true, note: 'Cash on hand per dollar of current liabilities. The strictest test of short-term cover.' },
  { key: 'ocf', label: 'Operating cash flow ratio', fmt: 'x', higher: true, note: 'Cash the business generated this year per dollar of current liabilities.' },
  { key: 'debtToEquity', label: 'Debt to equity', fmt: 'x', higher: false, note: 'Total liabilities per dollar of equity. Lower means the owners carry more of the risk.' },
  { key: 'debtRatio', label: 'Debt ratio', fmt: 'pct', higher: false, note: 'Share of total assets financed by liabilities rather than owners.' },
  { key: 'interestCover', label: 'Interest coverage', fmt: 'x', higher: true, note: 'Operating income per dollar of interest. Under 2.0 leaves little room if profit falls.' },
  { key: 'grossMargin', label: 'Gross margin', fmt: 'pct', higher: true, note: 'Share of revenue left after the direct cost of the goods or services sold.' },
  { key: 'operatingMargin', label: 'Operating margin', fmt: 'pct', higher: true, note: 'Share of revenue left after operating costs, before interest and tax.' },
  { key: 'netMargin', label: 'Net margin', fmt: 'pct', higher: true, note: 'Share of revenue that ends up as profit after everything.' },
  { key: 'roa', label: 'Return on assets', fmt: 'pct', higher: true, note: 'Net income per dollar of total assets at year end.' },
  { key: 'roe', label: 'Return on equity', fmt: 'pct', higher: true, note: 'Net income per dollar of owners equity at year end.' },
  { key: 'assetTurnover', label: 'Asset turnover', fmt: 'x', higher: true, note: 'Revenue per dollar of total assets. Shows how hard the assets work.' },
  { key: 'inventoryTurnover', label: 'Inventory turnover', fmt: 'x', higher: true, note: 'Cost of goods sold per dollar of inventory. Higher means stock moves faster.' },
  { key: 'dso', label: 'Days sales outstanding', fmt: 'days', higher: false, note: 'Average days to collect receivables, using revenue as the sales base.' },
];

const div = (a, b) => (b > 0 ? a / b : null); // null when the denominator is missing, so no Infinity or NaN

/** Ratios for one year. s holds the statement lines in dollars; interest and equity may be zero or negative. */
export function ratios(s) {
  return {
    current: div(s.currentAssets, s.currentLiabilities),
    quick: div(s.currentAssets - s.inventory, s.currentLiabilities),
    cash: div(s.cash, s.currentLiabilities),
    ocf: div(s.ocf, s.currentLiabilities),
    debtToEquity: div(s.totalLiabilities, s.equity),
    debtRatio: div(s.totalLiabilities, s.totalAssets),
    interestCover: div(s.ebit, s.interest),
    grossMargin: div(s.revenue - s.cogs, s.revenue),
    operatingMargin: div(s.ebit, s.revenue),
    netMargin: div(s.netIncome, s.revenue),
    roa: div(s.netIncome, s.totalAssets),
    roe: div(s.netIncome, s.equity),
    assetTurnover: div(s.revenue, s.totalAssets),
    inventoryTurnover: div(s.cogs, s.inventory),
    dso: s.revenue > 0 ? (s.receivables / s.revenue) * 365 : null,
  };
}

/**
 * Current year against prior year. prior may be null when no prior year was entered.
 * favourable: true, false, or null when there is no change or nothing to compare.
 */
export function compare(prior, current) {
  const p = prior ? ratios(prior) : null;
  const c = ratios(current);
  return RATIO_INFO.map((info) => {
    const a = p ? p[info.key] : null;
    const b = c[info.key];
    const change = a !== null && b !== null ? b - a : null;
    const favourable = change === null || change === 0 ? null : info.higher ? change > 0 : change < 0;
    return { ...info, prior: a, current: b, change, favourable };
  });
}
