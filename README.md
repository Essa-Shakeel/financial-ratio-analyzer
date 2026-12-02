# Financial Ratio Analyzer

Enter a few statement lines and get liquidity, leverage, efficiency and profitability ratios explained.

**Live demo: [essa-shakeel.github.io/financial-ratio-analyzer/](https://essa-shakeel.github.io/financial-ratio-analyzer/)**

[![Financial Ratio Analyzer screenshot](assets/preview.png)](https://essa-shakeel.github.io/financial-ratio-analyzer/)

[![tests](https://github.com/Essa-Shakeel/financial-ratio-analyzer/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/financial-ratio-analyzer/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #79 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Business & Freelance.

## Features

- Fifteen ratios across liquidity, leverage, coverage, profitability and efficiency
- Current year against an optional prior year, with a favourable or unfavourable flag
- Plain-English note beside every ratio
- Uses a realistic two-year manufacturer as the starting example
- Runs in the browser, with nothing sent anywhere

## How it works

Liquidity is `current assets / current liabilities` (quick removes inventory). Leverage is `total liabilities / equity`. Margins divide each profit line by revenue. ROA and ROE use year-end assets and equity. A rise is favourable for most ratios, but a rise in debt to equity or DSO is not.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/financial-ratio-analyzer.git
cd financial-ratio-analyzer
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
