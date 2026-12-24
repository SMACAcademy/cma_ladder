/** A49.d2: the books of the company that buys a firm: consideration, journal and the first balance sheet. */
import { byNetAssets, goodwillOrReserve, sharesFor } from '@/engine/accounting/firmSale';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { after, agrees, asked, balanceSheet, clean, grab, inr, journal, money, people, pickFirm, r2, sheetFigure, step, unitsFor } from './A46.kit';
import { COMPANIES } from './A49.sale';

function build(rng: Rng): DeskSheet | null {
  const [a, b] = people(rng, 2) as [string, string];
  const buyer = rng.pick(COMPANIES);
  const [land, plant, stock, debtors, bank, creditors] = [rng.step(1_00_000, 1_80_000, 10_000), rng.step(80_000, 1_40_000, 10_000), rng.step(50_000, 90_000, 5000), rng.step(40_000, 80_000, 10_000), rng.step(8000, 20_000, 1000), rng.step(40_000, 70_000, 5000)];
  const all = land + plant + stock + debtors + bank - creditors;
  const k = Math.round((all * rng.pick([0.5, 0.55, 0.6])) / 5000) * 5000;
  const [up, down, bad] = [rng.pick([20, 25, 30]), rng.pick([10, 15, 20]), rng.pick([5, 10])];
  const [land2, plant2, prov] = [(land * (100 + up)) / 100, (plant * (100 - down)) / 100, (debtors * bad) / 100];
  const net = byNetAssets([land2, plant2, stock, debtors - prov], [creditors]);
  const issue = rng.pick([12, 14, 15, 16]);
  const debs = rng.step(40_000, 90_000, 10_000);
  const cash = rng.step(30_000, 60_000, 5000);
  const aim = net + rng.pick([-1, 1, 1]) * rng.step(8000, 30_000, 1000);
  const n = Math.round((aim - debs - cash) / issue / 500) * 500;
  const price = n * issue + debs + cash;
  const gap = goodwillOrReserve(price, net);
  const [firm, open] = [sharesFor(n * issue, 10, issue), sharesFor(rng.step(4000, 9000, 1000) * issue, 10, issue)];
  if (!clean(land2, plant2, prov, n) || Math.abs(gap) < 4000 || Math.abs(gap) > 40_000 || n < 6000) return null;
  const bankNow = open.number * issue - cash;
  if (bankNow < 10_000) return null;
  const premium = firm.premium + open.premium;
  const total = land2 + plant2 + stock + debtors - prov + bankNow + Math.max(0, gap);
  const [good, reserve] = [Math.max(0, gap), Math.max(0, -gap)];
  const word = gap > 0 ? 'Goodwill' : 'Capital reserve';

  return {
    prompt: {
      text: `${buyer} is formed to buy the business of ${a} and ${b}, partners in ${pickFirm(rng)}. The balance sheet of the firm on 31 March 2026 is given below. On 1 April 2026 the company takes over all assets except the bank balance, and the creditors.\n- It values land ${up}% higher and plant ${down}% lower. It makes a provision of ${bad}% on debtors, and takes stock at book value.\n- The price is ${inr(price)}. It is settled by ${inr(debs)} in 11% debentures at par, ${inr(cash)} in cash, and the rest in equity shares of ${inr(10)} each, issued at ${inr(issue)}.\n- On the same day the company issues ${open.number.toLocaleString('en-IN')} further equity shares to the public at the same price, and all the money is received.\n\nPrepare (a) the journal of the company and (b) its balance sheet after these entries.`,
      tables: [asked(balanceSheet('Balance sheet of the firm on 31 March 2026', [['Creditors', creditors], [`Capital: ${a}`, k], [`Capital: ${b}`, all - k]], [['Bank', bank], ['Debtors', debtors], ['Stock', stock], ['Plant', plant], ['Land', land]]))],
    },
    conventions: ['Use one entry for the application and allotment of the public shares.', 'There are no expenses of issue or of formation.'],
    checkpoints: [
      money('net', 'Net assets taken over, at the values of the company', net, 'Three values change. The bank balance is not taken over.'),
      money('gap', 'Goodwill or capital reserve (amount)', Math.abs(gap), 'Compare the price with the net assets.', (o) => Math.abs(price - (o.net ?? 0))),
      money('capital', 'Equity share capital in all', firm.capital + open.capital, 'Shares for the firm and for the public, both at face value.'),
      money('premium', 'Securities premium in all', premium, 'What each share brings above its face value.', (o) => ((o.capital ?? 0) * (issue - 10)) / 10),
      money('total', 'Total of the balance sheet', total, 'Capital, premium, debentures and creditors, and a capital reserve if there is one.', (o) => (o.capital ?? 0) + (o.premium ?? 0) + debs + creditors + (gap < 0 ? (o.gap ?? 0) : 0)),
    ],
    answer: [
      {
        text: '**(a)**',
        tables: [journal(`Journal of ${buyer}, 1 April 2026`, [
          { dr: [['Land', land2], ['Plant', plant2], ['Stock', stock], ['Debtors', debtors], ['Goodwill', good]], cr: [['Provision for Doubtful Debts', prov], ['Creditors', creditors], ['The Firm', price], ['Capital Reserve', reserve]], why: 'business taken over at the values of the company' },
          { dr: [['The Firm', price]], cr: [['Equity Share Capital', firm.capital], ['Securities Premium', firm.premium], ['11% Debentures', debs], ['Bank', cash]], why: `price settled, with ${n.toLocaleString('en-IN')} shares at ${inr(issue)}` },
          { dr: [['Bank', open.number * issue]], cr: [['Equity Share Capital', open.capital], ['Securities Premium', open.premium]], why: `${open.number.toLocaleString('en-IN')} shares issued to the public at ${inr(issue)}` },
        ])],
      },
      {
        text: '**(b)**',
        tables: [balanceSheet(`Balance sheet of ${buyer} on 1 April 2026`, [
          ['Equity share capital', firm.capital + open.capital], ['Securities premium', premium], ...(reserve > 0 ? [['Capital reserve', reserve] as [string, number]] : []), ['11% Debentures', debs], ['Creditors', creditors],
        ], [...(good > 0 ? [['Goodwill', good] as [string, number]] : []), ['Land', land2], ['Plant', plant2], ['Stock', stock], ['Debtors, less provision', debtors - prov], ['Bank', bankNow]])],
      },
      {
        text: [
          '**Working notes**',
          `1. Net assets: ${inr(land2)} + ${inr(plant2)} + ${inr(stock)} + ${inr(debtors - prov)} − ${inr(creditors)} = ${inr(net)}.`,
          `2. ${word}: ${inr(price)} against ${inr(net)}, a difference of ${inr(Math.abs(gap))}.`,
          `3. Shares for the firm: (${inr(price)} − ${inr(debs)} − ${inr(cash)}) ÷ ${inr(issue)} = ${n.toLocaleString('en-IN')}.`,
          `4. Bank: ${inr(open.number * issue)} − ${inr(cash)} = ${inr(bankNow)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Assets debited at the values of the company, and the provision credited'),
      step(1, `Net assets of ${inr(net)}, without the bank balance of the firm`),
      step(1, `${word} of ${inr(Math.abs(gap))} entered as ${gap > 0 ? 'an asset' : 'a credit'}`),
      step(1, `${n.toLocaleString('en-IN')} shares for the firm, found with the issue price`),
      step(1, `Premium of ${inr(premium)} kept apart from the share capital`),
      step(1, 'Entry for the shares of the public'),
      step(1, `Balance sheet with both sides at ${inr(total)}`),
    ],
    watch: [
      'The capitals of the partners never appear in the books of the company.',
      'A capital reserve and the securities premium are two different things. Show each on a line of its own.',
      'Debentures were given at par, so they bring no premium.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string) => sheetFigure(s, l);
  const p = (re: RegExp) => grab(s, re) / 100;
  const [land, plant] = [f('Land') * (1 + p(/land (\d+)% higher/)), f('Plant') * (1 - p(/plant (\d+)% lower/))];
  const debtors = f('Debtors') * (1 - p(/provision of (\d+)%/));
  const net = land + plant + f('Stock') + debtors - f('Creditors');
  const [price, debs, cash, issue] = [after(s, 'The price is'), after(s, 'settled by'), grab(s, /₹ ([\d,]+) in cash/), after(s, 'issued at')];
  const shares = (price - debs - cash) / issue + grab(s, /issues ([\d,]+) further/);
  const bank = grab(s, /issues ([\d,]+) further/) * issue - cash;
  return agrees(s, r2({ net, gap: Math.abs(price - net), capital: shares * 10, premium: shares * (issue - 10), total: land + plant + f('Stock') + debtors + bank + Math.max(0, price - net) }));
}

export const companyUnit = unitsFor('A49')(2, 'The books of the company', 'Journal entries and the first balance sheet', { build, verify });
