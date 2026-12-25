/** K18.d2: a machine with an uncertain life. Value for each life, expected value, chance of a loss, and a service contract. */
import type { Rng } from '@/generators/rng';
import { f3, factorsAt, sumAt } from '@/generators/K/K18.shared';
import type { DeskSheet } from '../types';
import { grab } from '../P08/C22.kit';
import { amount, near, patient } from './K16.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Pawan Surveys', thing: 'a survey drone', one: 'drone', weak: 'a small firm with one large loan' },
  { firm: 'Chandan Clinic', thing: 'a laser for eye operations', one: 'laser', weak: 'a young clinic with little cash' },
  { firm: 'Malhar Dairy', thing: 'a bottle filler', one: 'filler', weak: 'a village dairy owned by its milkmen' },
  { firm: 'Rohini Labs', thing: 'a blood tester', one: 'tester', weak: 'a family firm that has just paid for a new building' },
  { firm: 'Gagan Films', thing: 'a camera crane', one: 'crane', weak: 'a firm that lives from two customers' },
  { firm: 'Bhoomi Drillers', thing: 'a drilling rig', one: 'rig', weak: 'a firm whose bank allows no further loan' },
] as const;
const at = <T>(xs: readonly T[], i: number): T => xs[i] as T;
const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const r = rng.pick([10, 12, 15]);
  const lives = [3, 4, 5, 6];
  const share = rng.pick([[20, 25, 35, 20], [15, 25, 40, 20], [25, 25, 30, 20], [10, 30, 40, 20], [30, 20, 30, 20]] as const);
  const seen = rng.pick([20, 40, 60, 120, 200]);
  const price = rng.step(10, 40, 2) * 1_00_000;
  const s = lives.map((n) => sumAt(r, n));
  const net = Math.round((price / at(s, rng.pick([0, 1]))) * rng.pick([0.88, 0.92, 1.05, 1.1]) / 10000) * 10000;
  const npv = s.map((x) => near(net * x - price));
  const ev = near(total(npv.map((x, i) => (x * at(share, i)) / 100)));
  const lossP = total(share.filter((_, i) => at(npv, i) < 0));
  const N = 5;
  const worth = near(net * at(s, 2) - price);
  const fee = Math.round(((worth - ev) / at(s, 2)) * rng.pick([0.5, 0.7, 1.5, 2]) / 1000) * 1000;
  const sure = near((net - fee) * at(s, 2) - price);
  const found = share.map((p) => (p * seen) / 100);
  if (!clean(...found, ev, sure, lossP, worth) || fee <= 0 || lossP === 0 || lossP > 60 || Math.abs(sure - ev) < 0.05 * ev || ev < 0.03 * price || sure < 0.65 * ev) return null;
  const f = factorsAt(r, 6);
  const dearer = sure < ev;
  const sg = (x: number) => (x < 0 ? `(${num(-x)})` : num(x));
  const worst = Math.min(...npv);
  return {
    prompt: {
      text: `${c.firm}, ${c.weak}, wants to buy ${c.thing} for ${inr(price)}. After its running cost, the ${c.one} would bring ${inr(net)} at the end of each year in which it works. The trade association has asked the owners of ${num(seen)} such machines how long theirs lasted. The first table gives the replies. At the end the ${c.one} is worth nothing. Money costs ${r}% a year.\n\nThe maker offers a service contract for ${inr(fee)} a year, paid at the end of each year. It repairs or replaces the ${c.one}, so that it surely works for ${N} years, and no longer. With or without the contract, the firm would not buy a second ${c.one} afterwards.\n\n(a) Find the net present value for each possible life, and the expected net present value without the contract.\n(b) What is the chance that the purchase loses money without the contract?\n(c) Find the net present value with the contract, and advise the firm.`,
      tables: [
        { head: ['Life', 'Owners who gave this reply'], rows: lives.map((n, i) => [`${n} years`, num(at(found, i))]) },
        { caption: `Factors at ${r}%`, head: ['End of year', 'Factor', 'Sum up to this year'], rows: f.map((x, i) => [String(i + 1), f3(x), f3(sumAt(r, i + 1))]) },
      ],
    },
    conventions: ['Take the replies as probabilities. Round to whole rupees. Ignore tax.'],
    checkpoints: [
      amount('n4', 'Net present value if it lasts 5 years', worth, 'Yearly money times the sum of the factors for 5 years, less the price.', undefined, 0.0005),
      amount('ev', 'Expected net present value without the contract', ev, 'Weigh the four values with their probabilities. A loss counts as negative.', undefined, 0.002),
      { id: 'loss', label: 'Chance of losing money (%)', unit: 'plain', value: lossP, tolerance: 0, look: 'Which lives have a negative value? Add up their probabilities.' },
      amount('fee', 'Cost of the contract in money of today', near(fee * at(s, 2)), 'It is paid in each of the 5 years.', undefined, 0.0005),
      amount('sure', 'Net present value with the contract', sure, 'The life is 5 years for certain. Take the contract off.', (own) => (own.n4 ?? 0) - (own.fee ?? 0), 0.002),
      amount('diff', 'Difference between the two ways', Math.abs(sure - ev), 'Compare the value with the contract and the expected value without it.', (own) => Math.abs((own.sure ?? 0) - (own.ev ?? 0)), 0.002),
    ],
    answer: [
      {
        text: '**(a) Without the contract**',
        tables: [{
          caption: 'Net present value for each life (₹)',
          head: ['Life', 'Money that comes in, today', 'Less: Price', 'Net present value', 'Probability', 'Weighted'],
          rows: [
            ...lives.map((n, i) => [`${n} years`, `${num(net)} × ${f3(at(s, i))} = ${num(near(net * at(s, i)))}`, num(price), sg(at(npv, i)), `${at(found, i)} ÷ ${seen} = ${at(share, i) / 100}`, sg(near((at(npv, i) * at(share, i)) / 100))]),
            ['**Expected**', '', '', '', '1', `**${num(ev)}**`],
          ],
        }],
      },
      { text: `**(b) Chance of a loss**\n${npv.map((x, i) => (x < 0 ? `A life of ${at(lives, i)} years loses ${inr(-x)}.` : '')).filter(Boolean).join(' ')} The chance is **${lossP}%**.` },
      { text: `**(c) With the contract**\nValue for a life of 5 years: ${inr(worth)}. Contract: ${num(fee)} × ${f3(at(s, 2))} = ${inr(near(fee * at(s, 2)))}. Net present value: **${inr(sure)}**, and it is certain as far as the life goes.` },
      {
        text: [
          '**Advice**',
          dearer
            ? `**Buy the ${c.one}, and take the contract.** On average it costs ${inr(ev - sure)} more than going without. But ${sure > 0 ? 'the purchase then surely earns money' : 'the loss is then limited'}, while without it there is a chance of ${lossP}% to lose up to ${inr(-worst)}. For ${c.weak}, such a loss could be serious, and ${inr(ev - sure)} is a price worth paying for this safety. A large owner with many such machines could go without, since good and bad lives would balance out.`
            : `**Buy the ${c.one}, and take the contract.** It is worth ${inr(sure - ev)} more than the expected value without it, and it takes away the chance of ${lossP}% to lose money. For ${c.weak}, both reasons point the same way.`,
          'Before signing, the firm should check:',
          '- **the maker:** a promise for five years is worth only as much as the firm that gives it;',
          '- **the terms:** what happens to the income of the days in which the machine is being repaired;',
          `- **the survey:** whether the ${seen} owners used their machines as hard as ${c.firm} will.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Net present value for each of the four lives'),
      step(1, `Expected net present value of ${inr(ev)}`),
      step(1, `Chance of a loss: ${lossP}%`),
      step(1, `Net present value with the contract: ${inr(sure)}`),
      step(1, 'Clear advice to take the contract'),
      step(1, dearer ? `Its extra cost of ${inr(ev - sure)} weighed against the chance and size of a loss for this firm` : `Reasons: ${inr(sure - ev)} more, and no chance of a loss`),
      step(1, 'Two points to check, such as the maker, the terms or the survey'),
    ],
    watch: [
      'Work out a value for each life. The value of the average life is not the average value.',
      'An expected value is an average over many machines. This firm buys one.',
      'With the contract the machine works for five years, so the good chance of a sixth year is given up.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [price, net, seen, fee] = [/for ₹ ([\d,]+)\. After/, /would bring ₹ ([\d,]+)/, /owners of ([\d,]+) such/, /contract for ₹ ([\d,]+)/].map((x) => grab(s, x)) as [number, number, number, number];
  const f = (s.prompt.tables?.[1]?.rows ?? []).map((x) => Number(x[1]));
  const value = (n: number, y: number) => f.slice(0, n).reduce((a, x) => a + x * y, -price);
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((x) => [Number(x[0]?.slice(0, 1)), Number(x[1]?.replace(/,/g, '')) / seen] as const);
  const ev = rows.reduce((a, [n, p]) => a + p * near(value(n, net)), 0);
  const loss = 100 * rows.reduce((a, [n, p]) => a + (value(n, net) < 0 ? p : 0), 0);
  const sure = value(5, net - fee);
  return sure > 0 && Math.abs(rows.reduce((a, x) => a + x[1], 0) - 1) < 1e-9 && agrees(s, { n4: near(value(5, net)), ev: near(ev), loss: near(loss), fee: near(value(5, net) - sure), sure: near(sure), diff: Math.abs(near(sure) - near(ev)) });
}

export const surveyUnit = unitsFor('K18')(2, 'A machine with an uncertain life', 'Net present value for each life, chance of a loss, and a service contract that takes the doubt away', { build: patient(build, 300), verify });
