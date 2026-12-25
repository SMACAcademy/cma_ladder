/** F10.d2: what six deals do to the current ratio and the quick ratio, one by one and together. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, figure, given, grab, inr, num, pickFirm, rupeeCheck, signed, statement, step, unitsFor } from './F10.kit';

type Deal = readonly [text: string, stock: number, quick: number, owed: number];
const way = (d: number) => (Math.abs(d) < 1e-12 ? 'No change' : d > 0 ? 'Rises' : 'Falls');
const x2 = (n: number) => toDecimals(n, 2);
const RE = [/Suppliers are paid ₹ ([\d,]+)/, /Goods costing ₹ ([\d,]+) are bought/, /Debtors pay ₹ ([\d,]+)/, /for ₹ ([\d,]+) in cash\. Their cost was ₹ ([\d,]+)/, /A machine is bought for ₹ ([\d,]+)/, /new five-year loan of ₹ ([\d,]+)/] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const u = 10_000;
  const [stock, debtors, bank, owed] = [u * rng.int(40, 70), u * rng.int(16, 32), u * rng.int(14, 24), u * rng.int(48, 75)];
  const quick = debtors + bank;
  const [paid, bought, got, cost, machine, loan] = rng.shuffle([3, 4, 5, 6, 7, 8, 9, 10, 11]).slice(0, 6).map((k) => k * u) as [number, number, number, number, number, number];
  const price = cost + u * rng.int(1, 4);
  const [cr, qr] = [(stock + quick) / owed, quick / owed];
  if (cr < 1.25 || cr > 2.2 || qr < 0.5 || qr > 0.85) return null;
  const deals: Deal[] = [
    [`Suppliers are paid ${inr(paid)} by cheque.`, 0, -paid, -paid],
    [`Goods costing ${inr(bought)} are bought on two months’ credit.`, bought, 0, bought],
    [`Debtors pay ${inr(got)}.`, 0, 0, 0],
    [`Goods are sold for ${inr(price)} in cash. Their cost was ${inr(cost)}.`, -cost, price, 0],
    [`A machine is bought for ${inr(machine)} by cheque.`, 0, -machine, 0],
    [`A new five-year loan of ${inr(loan)} is used at once to pay suppliers.`, 0, 0, -loan],
  ];
  const total = (k: 1 | 2 | 3) => deals.reduce((s, d) => s + d[k], 0);
  const [stock2, quick2, owed2] = [stock + total(1), quick + total(2), owed + total(3)];
  const current2 = stock2 + quick2;
  const short = owed2 - quick2;
  if (short < 20_000) return null;
  const alone = (d: Deal) => [way((stock + quick + d[1] + d[2]) / (owed + d[3]) - cr), way((quick + d[2]) / (owed + d[3]) - qr)];

  return {
    prompt: {
      text: `${firm} has these balances on 1 March 2027. During the month it makes six deals:\n${deals.map((d, i) => `${i + 1}. ${d[0]}`).join('\n')}\n\n(a) For each deal by itself, say whether the current ratio and the quick ratio rise, fall or do not change.\n(b) Find both ratios after all six deals.\n(c) How much new share capital, received in cash, would then bring the quick ratio to 1:1?\n(d) Deal 1 moves the two ratios in different directions. Why?`,
      tables: [given('Balances on 1 March 2027', ['₹'], [['Stock', stock], ['Debtors', debtors], ['Bank', bank], ['Current liabilities', owed]])],
    },
    conventions: ['Quick assets are debtors and bank.', 'In (a), compare each deal with the balances of 1 March.', 'Give the ratios to two decimal places.'],
    checkpoints: [
      rupeeCheck('current', 'Current assets after all six deals', current2, 'A sale adds its profit to current assets. Deals 3 and 6 leave them alone.'),
      rupeeCheck('quick', 'Quick assets after all six deals', quick2, 'Goods bought on credit are stock. Goods sold bring in cash at the selling price.'),
      rupeeCheck('owed', 'Current liabilities after all six deals', owed2, 'Three of the deals change what is owed within a year.'),
      rupeeCheck('capital', 'Working capital after all six deals', current2 - owed2, 'Current assets less current liabilities.', (o) => (o.current ?? 0) - (o.owed ?? 0)),
      rupeeCheck('shares', 'New share capital needed', short, 'Quick assets have to grow until they equal the current liabilities.', (o) => (o.owed ?? 0) - (o.quick ?? 0)),
    ],
    answer: [
      { text: `**Starting point**\nCurrent ratio = ${num(stock + quick)} ÷ ${num(owed)} = ${x2(cr)}:1. Quick ratio = ${num(quick)} ÷ ${num(owed)} = ${x2(qr)}:1.\n**(a) Each deal by itself**`, tables: [{ head: ['Deal', 'Current ratio', 'Quick ratio'], rows: deals.map((d, i) => [`${i + 1}. ${d[0]}`, ...alone(d)]) }] },
      { text: '**(b) After all six deals**', tables: [statement('Balances after the deals', ['Current assets', 'Quick assets', 'Current liabilities'], [
        ['Balances on 1 March', stock + quick, quick, owed],
        ...deals.map((d, i) => [`Deal ${i + 1}`, d[1] + d[2], d[2], d[3]] as const),
        ['**Balances after the deals**', current2, quick2, owed2],
      ])] },
      { text: `Current ratio = ${num(current2)} ÷ ${num(owed2)} = **${x2(current2 / owed2)}:1**. Quick ratio = ${num(quick2)} ÷ ${num(owed2)} = **${x2(quick2 / owed2)}:1**.\nWorking capital = ${num(current2)} − ${num(owed2)} = ${inr(current2 - owed2)}.\n**(c) New share capital**\nCash from shares adds to quick assets and leaves current liabilities alone. It must be ${num(owed2)} − ${num(quick2)} = **${inr(short)}**.` },
      { text: `**(d) Deal 1**\nThe payment takes ${inr(paid)} off both figures of each ratio. The current ratio is above 1. Its lower figure is the smaller one, and it loses the larger share of itself, so the ratio rises. The quick ratio is below 1. There the quick assets are the smaller figure and lose the larger share, so the ratio falls.` },
    ],
    guide: [
      step(1, 'Deals 1 and 2 right for both ratios: the current ratio rises and then falls, the quick ratio falls both times'),
      step(0.5, 'Deal 3 leaves both ratios as they were'),
      step(1, 'Deals 4 and 5 right for both ratios'),
      step(0.5, 'Deal 6 lifts both ratios, as the new loan is not a current liability'),
      step(1, `Current assets of ${inr(current2)} and quick assets of ${inr(quick2)} after the deals`),
      step(1, `Current liabilities of ${inr(owed2)}, and both ratios`),
      step(1, `New share capital of ${inr(short)}`),
      step(1, 'Reason in (d): an equal cut takes a larger share of the smaller figure'),
    ],
    watch: [
      `In deal 4 current assets grow by the profit alone, ${signed(price - cost)}. Quick assets grow by the whole price.`,
      'Money collected from debtors changes neither ratio. One quick asset has turned into another.',
      'Do not count the five-year loan among the current liabilities.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (i: number) => grab(s, RE[i] as RegExp);
  const [paid, bought, price, cost, machine, loan] = [g(0), g(1), g(3), Number((RE[3].exec(s.prompt.text)?.[2] ?? '').replace(/,/g, '')), g(4), g(5)];
  let [stock, bank, owed] = [figure(s, 'Stock'), figure(s, 'Bank') + figure(s, 'Debtors'), figure(s, 'Current liabilities')];
  bank += price - paid - machine;
  stock += bought - cost;
  owed += bought - paid - loan;
  return agrees(s, { current: stock + bank, quick: bank, owed, capital: stock + bank - owed, shares: owed - bank });
}

export const dealsUnit = unitsFor('F10')(2, 'Six deals and two ratios', 'The effect of each deal, both ratios at the end, and the capital that brings the quick ratio to 1', { build, verify });
