/** A49.d1 and A49.d3: the books of a firm that sells its business to a company, or turns into one. */
import { byNetAssets, byPayments, keepOldPosition, resultOfSale } from '@/engine/accounting/firmSale';
import { ratioText, shareOut } from '@/engine/accounting/partnership';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import {
  RATIOS3, account, after, agrees, asked, at, balanceSheet, clean, grab, grid, inr, listed, money, num, only, part, partnersAccount, people, pickFirm, plus, r2, ratioIn, row, rowIf, sheetFigure, step, sum, unitsFor, whole, type Entry,
} from './A46.kit';

const unitOf = unitsFor('A49');
export const COMPANIES = ['Himgiri Ltd.', 'Sagarika Ltd.', 'Udaya Ltd.', 'Nandini Ltd.', 'Meghdoot Ltd.'] as const;

// ---------------------------------------------------------------- d1

function buildSale(rng: Rng): DeskSheet | null {
  const ratio = [...rng.pick(RATIOS3)] as number[];
  const so = sum(ratio);
  const names = people(rng, 3) as [string, string, string];
  const [a, b] = names;
  const buyer = rng.pick(COMPANIES);
  const base = rng.step(40_000, 70_000, 5000);
  const capital = ratio.map((x) => x * base + rng.step(-15_000, 25_000, 5000));
  const reserve = so * rng.step(2000, 6000, 1000);
  const [creditors, loan] = [rng.step(40_000, 80_000, 5000), rng.step(30_000, 70_000, 5000)];
  const [bank, debtors, stock, investments] = [rng.step(10_000, 25_000, 1000), rng.step(60_000, 1_00_000, 5000), rng.step(60_000, 1_10_000, 5000), rng.step(20_000, 40_000, 2000)];
  const machinery = sum(capital) + reserve + creditors + loan - bank - debtors - stock - investments;
  const invAt = investments + rng.pick([-1, 1]) * rng.step(1000, 5000, 1000);
  const cost = rng.step(3000, 8000, 1000);
  const profit = so * rng.step(3000, 9000, 500);
  const assets = machinery + debtors + stock + investments;
  // The price that gives this profit; the number of shares divides by the ratio.
  const price = profit + assets + cost - creditors - invAt;
  const issue = rng.pick([12, 14, 15, 16, 20]);
  const n = so * 100 * Math.round((price * rng.pick([0.5, 0.55, 0.6])) / issue / so / 100);
  const cash = price - n * issue;
  if (byPayments([{ number: n, price: issue }, { number: 1, price: cash }]) !== price || resultOfSale({ assets, liabilities: creditors + loan, consideration: price, otherAssets: invAt, debtsPaid: loan, expenses: cost }) !== profit) return null;
  const [res, gain, given] = [shareOut(reserve, ratio), shareOut(profit, ratio), shareOut(n * issue, ratio)];
  const last = [0, 1, 2].map((i) => at(capital, i) + at(res, i) + at(gain, i) - at(given, i) - (i === 0 ? invAt : 0));
  if (!clean(...res, ...gain, ...given, ...last) || Math.min(...last) < 3000 || machinery < 90_000 || cash < 30_000) return null;
  const bankTotal = bank + cash;
  if (Math.abs(bankTotal - loan - cost - sum(last)) > 1e-6) return null;
  const shown = n.toLocaleString('en-IN');

  return {
    prompt: {
      text: `${listed(names)} are partners in ${pickFirm(rng)} and share profits ${ratioText(ratio)}. On 31 March 2026 ${buyer} buys their business. The balance sheet of that day is given below.\n- ${buyer} takes the machinery, the stock, the debtors and the creditors.\n- It gives ${shown} equity shares of ${inr(10)} each, issued at ${inr(issue)}, and ${inr(cash)} in cash.\n- ${a} takes over the investments at ${inr(invAt)}.\n- The firm repays the bank loan and pays expenses of realisation of ${inr(cost)}.\n- The shares are divided in the profit-sharing ratio.\n\nPrepare (a) the Realisation Account, (b) the account of ${buyer}, (c) the partners’ capital accounts and (d) the Bank Account.`,
      tables: [asked(balanceSheet('Balance sheet on 31 March 2026', [['Creditors', creditors], ['Bank loan', loan], ['General reserve', reserve], ...names.map((x, i): [string, number] => [`Capital: ${x}`, at(capital, i)])], [['Bank', bank], ['Debtors', debtors], ['Stock', stock], ['Investments', investments], ['Machinery', machinery]]))],
    },
    conventions: ['Capitals fluctuate.', 'Shares are recorded at their issue price.'],
    checkpoints: [
      money('price', 'Purchase consideration', price, 'Add up what the firm receives, each part at the price of issue.'),
      money('profit', 'Profit on realisation', profit, 'The bank loan stands on both sides. The investments bring their agreed value.', (o) => (o.price ?? 0) + invAt + creditors - assets - cost),
      money('first', `Cash paid to ${a}`, at(last, 0), 'Two things are taken off the claim before the cash: shares and investments.', (o) => at(capital, 0) + at(res, 0) + part(o.profit ?? 0, ratio, 0) - at(given, 0) - invAt),
      money('second', `Cash paid to ${b}`, at(last, 1), 'The shares count at the issue price.', (o) => at(capital, 1) + at(res, 1) + part(o.profit ?? 0, ratio, 1) - at(given, 1)),
      money('bank', 'Total of the Bank Account', bankTotal, 'The opening balance and the cash part of the price.'),
    ],
    answer: [
      { text: '**(a)**', tables: [account('Realisation Account', ['₹'], [['To Machinery', machinery], ['To Stock', stock], ['To Debtors', debtors], ['To Investments', investments], ['To Bank, loan', loan], ['To Bank, expenses', cost], ...names.map((x, i): Entry => [`To Capital: ${x}, profit`, at(gain, i)])], [['By Creditors', creditors], ['By Bank loan', loan], [`By ${buyer}, price`, price], [`By Capital: ${a}, investments`, invAt]])] },
      { text: '**(b)**', tables: [account(`${buyer} Account`, ['₹'], [['To Realisation', price]], [['By Shares, at issue price', n * issue], ['By Bank', cash]])] },
      {
        text: '**(c)**',
        tables: [partnersAccount('Partners’ Capital Accounts (₹)', names, [
          row('To Realisation, investments', only(0, invAt)), row(`To Shares in ${buyer}`, given), row('To Bank', last),
        ], [row('By Balance b/d', capital), row('By General reserve', res), row('By Realisation, profit', gain)], false)],
      },
      { text: '**(d)**', tables: [account('Bank Account', ['₹'], [['To Balance b/d', bank], [`To ${buyer}`, cash]], [['By Realisation, loan', loan], ['By Realisation, expenses', cost], ...names.map((x, i): Entry => [`By Capital: ${x}`, at(last, i)])])] },
      {
        text: [
          '**Working notes**',
          `1. Price: ${shown} × ${inr(issue)} = ${inr(n * issue)}, and ${inr(cash)} in cash. Together ${inr(price)}.`,
          `2. Profit on realisation: ${inr(profit)}, shared ${ratioText(ratio)}.`,
          `3. Shares: ${names.map((x, i) => `${x} ${part(n, ratio, i).toLocaleString('en-IN')}`).join(', ')}, at ${inr(issue)} each. The investments of ${a} come on top of the shares.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Price of ${inr(price)}, with the shares at the issue price`),
      step(1, 'Assets and both debts moved to the Realisation Account at book value'),
      step(1, 'Bank loan and expenses debited when paid by the firm'),
      step(1, `Investments credited at ${inr(invAt)} against the capital of ${a}`),
      step(1, `Profit of ${inr(profit)} and the reserve divided ${ratioText(ratio)}`),
      step(1, `Account of the company closed with shares of ${inr(n * issue)} and cash`),
      step(1, `Shares divided in the profit-sharing ratio, and the Bank Account closed at ${inr(bankTotal)}`),
    ],
    watch: [
      `The face value of ${inr(10)} plays no part in the books of the firm.`,
      'The bank loan is not taken over by the company. It must not be deducted from the price.',
      'The Bank Account proves the work: after the last payment nothing is left.',
    ],
  };
}

function verifySale(s: DeskSheet): boolean {
  const f = (l: string) => sheetFigure(s, l);
  const names = /^(\w+), (\w+) and (\w+)/.exec(s.prompt.text)?.slice(1) ?? [];
  const o = ratioIn(s);
  const n = grab(s, /gives ([\d,]+) equity/);
  const [issue, cash, inv, cost] = [after(s, 'issued at'), grab(s, /, and ₹ ([\d,]+) in cash/), after(s, 'investments at'), after(s, 'expenses of realisation of')];
  const price = n * issue + cash;
  // The gain is what the partners own at the end, less what they owned before.
  const before = names.reduce((t, x) => t + f(`Capital: ${x}`), 0) + f('General reserve');
  const profit = price + inv + f('Bank') - f('Bank loan') - cost - before;
  const claim = names.map((x, i) => f(`Capital: ${x}`) + part(f('General reserve') + profit - n * issue, o, i));
  return agrees(s, r2({ price, profit, first: at(claim, 0) - inv, second: at(claim, 1), bank: f('Bank') + cash }));
}

export const saleUnit = unitOf(1, 'A company buys the firm', 'Realisation, the account of the company, capital accounts and bank', { build: buildSale, verify: verifySale });

// ---------------------------------------------------------------- d3

function buildKeep(rng: Rng): DeskSheet | null {
  const ratio = [...rng.pick(RATIOS3)] as number[];
  const so = sum(ratio);
  const names = people(rng, 3) as [string, string, string];
  const buyer = rng.pick(COMPANIES);
  const low = rng.step(40_000, 60_000, 2000);
  const units = rng.shuffle([low, low + rng.step(4000, 12_000, 2000), low + rng.step(14_000, 24_000, 2000)]);
  const claim = units.map((u, i) => u * at(ratio, i));
  const kept = keepOldPosition(claim, ratio);
  const [w, t] = [units.indexOf(low), units.indexOf(Math.max(...units))];
  const reserve = so * rng.step(2000, 5000, 500);
  const profit = so * rng.step(5000, 10_000, 500);
  const [res, gain] = [shareOut(reserve, ratio), shareOut(profit, ratio)];
  const capital = plus(plus(claim, res, -1), gain, -1);
  const [creditors, bank, debtors, stock] = [rng.step(40_000, 80_000, 5000), rng.step(10_000, 25_000, 1000), rng.step(50_000, 90_000, 5000), rng.step(60_000, 1_00_000, 5000)];
  const building = sum(capital) + reserve + creditors - bank - debtors - stock;
  // The profit is made of goodwill and a higher building, less a provision and a fall of the stock.
  const [bad, fall] = [debtors * 0.05, rng.step(1000, 4000, 1000)];
  const up = rng.step(10_000, 25_000, 1000);
  const good = profit + bad + fall - up;
  if (!clean(...capital, ...res, ...gain, bad) || !whole(...kept.rest) || building < 1_00_000 || good < 8000) return null;
  const price = byNetAssets([building + up, stock - fall, debtors - bad, bank, good], [creditors]);
  if (Math.abs(price - sum(claim)) > 1e-6 || Math.min(...capital) < 20_000) return null;
  const [equity, debs] = [sum(kept.equity), sum(kept.rest)];

  return {
    prompt: {
      text: `${listed(names)} are partners in ${pickFirm(rng)} and share profits ${ratioText(ratio)}. On 1 April 2026 they turn their firm into a company, ${buyer}, which takes over all assets and the creditors. The balance sheet of the day before is given below.\n- The building is valued ${inr(up)} higher, and the stock ${inr(fall)} lower. A provision of 5% is made on debtors.\n- Goodwill, not recorded so far, is valued at ${inr(good)}.\n- The price is settled at par, in equity shares of ${inr(10)} each and in 12% debentures of ${inr(100)} each.\n- Equity shares are given in the profit-sharing ratio, and as many as possible. What is still due to a partner is settled in debentures.\n\nPrepare (a) the Realisation Account, (b) a statement of the equity shares and debentures for each partner and (c) the partners’ capital accounts.`,
      tables: [asked(balanceSheet('Balance sheet on 31 March 2026', [['Creditors', creditors], ['General reserve', reserve], ...names.map((x, i): [string, number] => [`Capital: ${x}`, at(capital, i)])], [['Bank', bank], ['Debtors', debtors], ['Stock', stock], ['Building', building]]))],
    },
    conventions: ['The bank balance is taken over too, so it goes to the Realisation Account.', 'No partner brings in cash, and there are no expenses.'],
    checkpoints: [
      money('price', 'Purchase consideration', price, 'All assets at their new values, goodwill and bank too, less the creditors.'),
      money('profit', 'Profit on realisation', profit, 'The four changes together, or the price less the net book value.', (o) => (o.price ?? 0) - sum(capital) - reserve),
      money('equity', 'Equity shares in all, at par', equity, 'Find the final claims, and divide each by the partner’s number in the ratio.', (o) => ((at(capital, w) + at(res, w) + part(o.profit ?? 0, ratio, w)) * so) / at(ratio, w)),
      money('top', `Debentures for ${names[t]}`, at(kept.rest, t), 'The final claim less the equity shares.', (o) => at(capital, t) + at(res, t) + part(o.profit ?? 0, ratio, t) - part(o.equity ?? 0, ratio, t)),
      money('debs', 'Debentures in all', debs, 'What the price needs beyond the equity shares.', (o) => (o.price ?? 0) - (o.equity ?? 0)),
    ],
    answer: [
      { text: '**(a)**', tables: [account('Realisation Account', ['₹'], [['To Building', building], ['To Stock', stock], ['To Debtors', debtors], ['To Bank', bank], ...names.map((x, i): Entry => [`To Capital: ${x}, profit`, at(gain, i)])], [['By Creditors', creditors], [`By ${buyer}, price`, price]])] },
      {
        text: '**(b)**',
        tables: [grid('Shares and debentures (₹)', names, [
          ['Capital', ...capital], ['Share of the reserve', ...res], ['Share of the profit', ...gain], ['Final claim', ...claim], ['Claim for one unit of the ratio', ...units],
          [`Equity: ${inr(low)} for each unit`, ...kept.equity], ['Number of equity shares', ...kept.equity.map((x) => num(x / 10))], ['Debentures', ...kept.rest], ['Number of debentures', ...kept.rest.map((x) => (x === 0 ? '—' : num(x / 100)))],
        ])],
      },
      { text: '**(c)**', tables: [partnersAccount('Partners’ Capital Accounts (₹)', names, [row('To Equity shares', kept.equity), ...rowIf('To Debentures', kept.rest)], [row('By Balance b/d', capital), row('By General reserve', res), row('By Realisation, profit', gain)], false)] },
      {
        text: [
          '**Working notes**',
          `1. Price: ${inr(building + up)} + ${inr(stock - fall)} + ${inr(debtors - bad)} + ${inr(bank)} + ${inr(good)} − ${inr(creditors)} = ${inr(price)}.`,
          `2. Profit: ${inr(good)} + ${inr(up)} − ${inr(fall)} − ${inr(bad)} = ${inr(profit)}, shared ${ratioText(ratio)}.`,
          `3. ${names[w]} has the lowest claim for one unit, so this partner sets the limit and receives equity shares only.`,
          `4. Equity ${inr(equity)} and debentures ${inr(debs)} together make the price.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Price of ${inr(price)} from the new values, goodwill included`),
      step(1, 'Realisation Account with all assets at book value, the bank balance too'),
      step(1, `Profit of ${inr(profit)} and the reserve divided ${ratioText(ratio)}`),
      step(1, 'Final claims compared for one unit of the ratio'),
      step(1, `${names[w]} taken as the limit, with ${inr(low)} for one unit`),
      step(1, `Equity shares of ${inr(equity)} divided in the profit-sharing ratio`),
      step(1, `Debentures of ${inr(debs)} for the rest, and all capital accounts closed`),
    ],
    watch: [
      'The limit is the lowest claim for one unit of the ratio. It need not belong to the smallest claim.',
      'Dividends follow the shares held, so the shares have to stand in the old profit-sharing ratio.',
      'The interest on the debentures takes the place of the interest on capital that a firm may allow.',
    ],
  };
}

function verifyKeep(s: DeskSheet): boolean {
  const f = (l: string) => sheetFigure(s, l);
  const names = /^(\w+), (\w+) and (\w+)/.exec(s.prompt.text)?.slice(1) ?? [];
  const o = ratioIn(s);
  const profit = after(s, 'building is valued') - grab(s, /the stock ₹ ([\d,]+) lower/) - f('Debtors') / 20 + after(s, 'so far, is valued at');
  const claim = names.map((x, i) => f(`Capital: ${x}`) + part(f('General reserve') + profit, o, i));
  const units = claim.map((x, i) => x / at(o, i));
  const low = Math.min(...units);
  const t = units.indexOf(Math.max(...units));
  const price = f('Bank') + f('Debtors') + f('Stock') + f('Building') - f('Creditors') + profit;
  return Math.abs(price - sum(claim)) < 1e-6 && agrees(s, r2({ price, profit, equity: low * sum(o), top: at(claim, t) - low * at(o, t), debs: price - low * sum(o) }));
}

export const keepUnit = unitOf(3, 'A firm turns into a company', 'Equity shares in the old ratio, and debentures for the rest', { build: buildKeep, verify: verifyKeep });
