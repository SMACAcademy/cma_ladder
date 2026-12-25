/** V17.d2: two companies side by side: what drives the return on equity, the growth that kept profit allows, the money a plan needs from outside, and notes on quality. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { cellNumber, cr, crore, dec, inCrore, patient, percentCheck, tidy } from './V17.kit';
import { agrees, step, unitsFor } from './kit';

const CASTS = [
  { trade: 'make biscuits', a: 'Madhurima Foods Ltd', b: 'Kurkure Bakers Ltd' },
  { trade: 'run hospitals', a: 'Sanjivani Care Ltd', b: 'Nirogya Clinics Ltd' },
  { trade: 'make switches and cables', a: 'Vidyuta Cables Ltd', b: 'Deepshikha Switches Ltd' },
  { trade: 'sell shoes through their own shops', a: 'Padachinha Shoes Ltd', b: 'Charanika Footwear Ltd' },
  { trade: 'make bathroom fittings', a: 'Nirjhar Taps Ltd', b: 'Jaldhara Fittings Ltd' },
] as const;

interface Note { say: string; read: string }
const NOTES: readonly Note[] = [
  { say: 'debtors rose by 45%, while sales rose by 12%', read: 'Sales may have been booked early or on easy terms. The profit needs a check against cash.' },
  { say: 'the finance head has changed three times in four years', read: 'Frequent changes at this post are a warning. An analyst reads the notes to the accounts with more care.' },
  { say: 'one customer takes 48% of its sales', read: 'If this customer leaves, almost half of the sales are gone. No ratio shows this.' },
  { say: 'the main owners have pledged 70% of their shares for private loans', read: 'If the price falls, lenders may sell these shares. Then price and control can change quickly.' },
  { say: 'cash from operations was above profit in each of the last five years', read: 'The profit is backed by cash. This speaks for its quality.' },
  { say: 'the managers have met or beaten their announced targets in five of six years', read: 'They have mostly kept their word, so their plan deserves more trust. It is still a plan.' },
  { say: 'the life of the machines in the accounts has just been lengthened from 10 to 15 years', read: 'This lowers depreciation and lifts profit without any better work. Both firms must be put on the same life first.' },
];

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const plan = rng.pick([10, 12, 14, 15]);
  /** One company whose figures are all whole, or null after many tries. */
  const make = (margins: readonly number[], turns: readonly number[], levers: readonly number[], keeps: readonly number[]) => {
    for (let i = 0; i < 200; i++) {
      const [margin, turn, lever, kept, equity] = [rng.pick(margins), rng.pick(turns), rng.pick(levers), rng.pick(keeps), rng.step(200, 600, 50)];
      const assets = tidy(equity * lever);
      const sales = tidy(assets * turn);
      const profit = tidy((sales * margin) / 100);
      const roe = tidy(margin * turn * lever);
      const x = { margin, turn, lever, kept, equity, assets, sales, profit, roe, growth: tidy((roe * kept) / 100), dividend: tidy(profit * (1 - kept / 100)), onAssets: tidy(margin * turn) };
      if ([x.roe, x.growth, x.sales, x.assets, x.profit, x.dividend, tidy((equity * plan) / 100)].every((v) => v % 1 === 0)) return x;
    }
    return null;
  };
  const a = make([4, 5, 6], [1.2, 1.25, 1.5, 1.6], [2.5, 3, 3.2], [40, 50, 60, 75]);
  const b = make([9, 10, 12], [1, 1.2, 1.25, 1.5], [1.25, 1.4, 1.5], [40, 50, 60, 75, 80, 90]);
  if (!a || !b) return null;
  const both = [a, b];
  const [oa, ob] = both.map((x) => tidy((x.equity * (plan - x.growth)) / 100)) as [number, number];
  if (a.roe - b.roe < 2 || a.roe > 30) return null;
  if (oa <= 0 || oa % 1 !== 0 || ob % 1 !== 0 || Math.abs(plan - b.growth) < 1 || a.sales === b.sales) return null;
  const [na, nb] = rng.shuffle([...NOTES]) as [Note, Note];
  const free = ob < 0;
  const row = (label: string, f: (x: NonNullable<typeof a>) => string) => [label, f(a), f(b)];
  return {
    prompt: {
      text: `${c.a} and ${c.b} both ${c.trade}. Both tell their holders that earnings will grow by ${plan}% next year. The figures of the last year are in the table.\n\nTwo further facts are known. At ${c.a}, ${na.say}. At ${c.b}, ${nb.say}.\n\n(a) Split the return on equity of both companies into its three drivers.\n(b) Which growth can each company pay for from kept profit alone?\n(c) How much equity would ${c.a} need from new shares to grow by ${plan}% with unchanged ratios? And ${c.b}?\n(d) What does each of the two further facts mean for an analyst?\n(e) “${c.a} is the better company, as it earns more on equity.” Do you agree? Whose promise of growth rests on firmer ground?`,
      tables: [{
        head: ['₹ crore', c.a, c.b],
        rows: [row('Sales', (x) => cr(x.sales)), row('Profit after tax', (x) => cr(x.profit)), row('Dividend', (x) => cr(x.dividend)), row('Total assets at the start of the year', (x) => cr(x.assets)), row('Equity at the start of the year', (x) => cr(x.equity))],
      }],
    },
    conventions: ['Work out all ratios on the balances at the start of the year.', `For (c), take growth of ${plan}% to need ${plan}% more equity than at the start of the last year. Kept profit of the year covers a part of it.`],
    checkpoints: [
      percentCheck('ra', `Return on equity of ${c.a}`, a.roe, 'Margin × turnover of assets × assets for each rupee of equity.'),
      percentCheck('rb', `Return on equity of ${c.b}`, b.roe, 'Margin × turnover of assets × assets for each rupee of equity.'),
      percentCheck('ga', `Growth that ${c.a} can pay for`, a.growth, 'Which part of the profit stays in the company?', (o) => ((o.ra ?? 0) * a.kept) / 100),
      percentCheck('gb', `Growth that ${c.b} can pay for`, b.growth, 'Which part of the profit stays in the company?', (o) => ((o.rb ?? 0) * b.kept) / 100),
      inCrore('new', `New equity that ${c.a} needs`, oa, 'Compare the growth of equity that the plan asks for with the profit that is kept.', (o) => (a.equity * (plan - (o.ga ?? 0))) / 100),
    ],
    answer: [
      {
        text: '**(a) and (b) Drivers and growth**',
        tables: [{
          head: ['Line', c.a, c.b],
          rows: [
            row('Margin: profit ÷ sales', (x) => `${x.margin}%`),
            row('Turnover: sales ÷ assets', (x) => cr(x.turn)),
            row('Return on assets', (x) => `${cr(x.onAssets)}%`),
            row('Assets ÷ equity', (x) => cr(x.lever)),
            row('**Return on equity**', (x) => `**${x.roe}%**`),
            row('Share of profit kept', (x) => `${x.kept}%`),
            row('**Growth from kept profit**', (x) => `**${x.growth}%**`),
          ],
        }],
      },
      { text: `**(c) New equity**\n${c.a}: ${plan}% of ${cr(a.equity)} = ${cr(tidy((a.equity * plan) / 100))} is needed, and ${cr(tidy(a.profit - a.dividend))} is kept. The gap is **${crore(oa)}**.\n${c.b}: ${plan}% of ${cr(b.equity)} = ${cr(tidy((b.equity * plan) / 100))} is needed, and ${cr(tidy(b.profit - b.dividend))} is kept. ${free ? `Kept profit is enough, and ${crore(-ob)} is left over.` : `The gap is ${crore(ob)}.`}` },
      { text: `**(d) The two facts**\n**${c.a}**, where ${na.say}: ${na.read}\n**${c.b}**, where ${nb.say}: ${nb.read}` },
      {
        text: [
          '**(e) Judgement**',
          `**No, not on this figure alone.** ${c.a} earns ${a.roe}% on equity against ${b.roe}%. But on its assets it earns only ${cr(a.onAssets)}%, against ${cr(b.onAssets)}% at ${c.b}. Its lead comes from borrowing: it has assets of ₹ ${dec(a.lever, 2)} for each rupee of equity, against ₹ ${dec(b.lever, 2)}. In a bad year, interest has to be paid all the same, and the return falls faster.`,
          free
            ? `**The promise of ${c.b} rests on firmer ground.** It can pay for more than ${plan}% from kept profit. ${c.a} has to find ${crore(oa)} from its holders or borrow still more.`
            : oa / a.equity <= ob / b.equity
              ? `**Neither promise is covered by kept profit.** ${a.growth === b.growth ? `Each can pay for ${a.growth}% itself, but ${c.a} already leans on debt.` : `${c.a} is nearer to it, with ${a.growth}% against ${b.growth}%, but it already leans on debt.`} ${c.b} has more room to borrow. Both have to tell their holders where the money will come from.`
              : `**The promise of ${c.b} rests on firmer ground**, though it is not covered in full. It can pay for ${b.growth}% itself against ${a.growth}% at ${c.a}, and it has more room to borrow.`,
          'Such figures show whether the promise can be paid for. Whether customers will buy more is another question. And none of this says yet if the price of either share is right.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Three drivers of each company, with returns on equity of ${a.roe}% and ${b.roe}%`),
      step(1, `Growth from kept profit of ${a.growth}% and ${b.growth}%`),
      step(1, `New equity of ${crore(oa)} for ${c.a}, and the position of ${c.b}`),
      step(1, `Reading of the fact on ${c.a}`),
      step(1, `Reading of the fact on ${c.b}`),
      step(1, 'Borrowing named as the source of the higher return on equity, with the risk it brings'),
      step(1, 'Clear view on the two promises of growth, drawn from (b) and (c)'),
    ],
    watch: [
      'The dividend is taken off to find what is kept. Do not use the share paid out for the growth.',
      'A higher return on equity can go with a lower return on assets. Always look at both.',
      'A warning sign asks for a closer look. It is not a proof.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const plan = Number(/grow by (\d+)% next/.exec(s.prompt.text)?.[1]);
  const [x, y] = [1, 2].map((i) => {
    const [, profit, dividend, , equity] = rows.map((r) => cellNumber(r[i])) as [number, number, number, number, number];
    return { roe: tidy((profit / equity) * 100), growth: tidy(((profit - dividend) / equity) * 100), gap: tidy((equity * plan) / 100 - (profit - dividend)) };
  }) as [{ roe: number; growth: number; gap: number }, { roe: number; growth: number; gap: number }];
  const last = s.answer[3]?.text ?? '';
  return x.roe > y.roe && last.includes('Neither promise') === (y.gap > 0 && x.growth >= y.growth)
    && agrees(s, { ra: x.roe, rb: y.roe, ga: x.growth, gb: y.growth, new: x.gap });
}

export const pairUnit = unitsFor('V17')(2, 'Two companies, one promise', 'Drivers of the return on equity, growth from kept profit, new equity needed, two notes on quality, and a judgement', { build: patient(build, 3000), verify });
