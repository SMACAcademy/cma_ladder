/** V17.d3: from reported to lasting earnings: a one-off gain and loss and a softer depreciation are cleared, new shares are counted, and the estimate is set beside the price. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, cr, crore, grab, inCrore, near, patient, side, tidy } from './V17.kit';
import { agrees, inr, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Sagarika Shipping Ltd', gain: 'the sale of an old office building', loss: 'a storm that damaged a pier', kit: 'ships' },
  { firm: 'Kalpataru Paper Ltd', gain: 'a claim won against a former supplier', loss: 'a flood in one mill', kit: 'paper machines' },
  { firm: 'Mudrika Printers Ltd', gain: 'the sale of land beside the works', loss: 'the closure of a branch abroad', kit: 'printing machines' },
  { firm: 'Rasayan Dyes Ltd', gain: 'the sale of its shares in another company', loss: 'a fire in a store', kit: 'boilers and mixers' },
  { firm: 'Tantuja Fabrics Ltd', gain: 'a refund of duty for six earlier years', loss: 'a payment to end an old lawsuit', kit: 'looms' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const shares = rng.pick([4, 5, 8, 10]);
  const fresh = shares / rng.pick([5, 8, 10, 20]);
  const [gain, loss, soft] = [rng.step(40, 160, 4), rng.step(12, 48, 4), rng.step(8, 40, 4)];
  const eps = rng.int(12, 48);
  const lasting = eps * shares;
  const cut = (x: number) => tidy(x * 0.75);
  const reported = tidy(lasting + cut(gain) - cut(loss) + cut(soft));
  const growth = rng.pick([10, 12, 15, 20, 25]);
  const next = tidy((lasting * (1 + growth / 100)) / (shares + fresh));
  const multiple = rng.int(11, 22);
  const old = tidy(reported / shares);
  const value = next * multiple;
  const naive = near(tidy(old * (1 + growth / 100) * multiple));
  const quote = near((rng.pick([value * 0.88, value * 0.92, value + (naive - value) * 0.4, value + (naive - value) * 0.6]) / 5)) * 5;
  if (next % 1 !== 0 || old % 1 !== 0 || next <= eps || gain <= loss || reported < lasting * 1.1 || reported > lasting * 1.7 || Math.abs(quote - value) < 15 || naive - quote < 15 || fresh % 0.5 !== 0) return null;
  const where = side(quote, value);
  return {
    prompt: {
      text: `${c.firm} reports a profit after tax of ${crore(reported)} for ${shares} crore shares. A broker writes: “Earnings are ${inr(old)} a share and will grow by ${growth}%. At ${multiple} times expected earnings, the share is worth ${inr(naive)}. It trades at ${inr(quote)}.”\n\nThe notes to the accounts show the following, all before tax:\n- Profit includes a gain of ${crore(gain)} from ${c.gain}.\n- Profit is after a loss of ${crore(loss)} from ${c.loss}.\n- The company has lengthened the life of its ${c.kit}. This cut the depreciation of the year by ${crore(soft)}. All its rivals use the old, shorter life.\n- On the first day of next year, the company will issue ${cr(fresh)} crore new shares at the market price to pay for the planned growth.\n\n(a) Work out a profit after tax that can be compared with that of the rivals and is likely to last. Give the reason for each change.\n(b) Forecast earnings per share for next year. The lasting profit after tax is expected to grow by ${growth}%.\n(c) Estimate the value of a share with the broker’s multiple.\n(d) What is wrong with the broker’s note, and how does the price of ${inr(quote)} look now?`,
    },
    conventions: ['Tax is 25% of profit and applies to each of the items.', 'The multiple comes from rivals and belongs to the earnings of next year.'],
    checkpoints: [
      inCrore('pat', 'Lasting profit after tax', lasting, 'Clear three items, each after tax. One of them goes the other way.'),
      amount('eps', 'Lasting earnings per share of this year', eps, 'Divide by the shares of this year.', (o) => (o.pat ?? 0) / shares),
      amount('next', 'Expected earnings per share of next year', next, 'The profit grows, and so does the number of shares.', (o) => ((o.pat ?? 0) * (1 + growth / 100)) / (shares + fresh)),
      amount('value', 'Estimated value of a share', value, 'Put the multiple on the earnings to which it belongs.', (o) => (o.next ?? 0) * multiple),
      amount('gap', 'Gap between the price and your estimate', Math.abs(quote - value), 'Compare the price with your estimate.', (o) => Math.abs(quote - (o.value ?? 0))),
    ],
    answer: [
      {
        text: '**(a) Profit that lasts**',
        tables: [{
          head: ['₹ crore', 'Before tax', 'After tax'],
          rows: [
            ['Reported profit after tax', '', cr(reported)],
            [`Less: Gain from ${c.gain}`, cr(gain), `(${cr(cut(gain))})`],
            [`Add: Loss from ${c.loss}`, cr(loss), cr(cut(loss))],
            ['Less: Depreciation saved by the longer life', cr(soft), `(${cr(cut(soft))})`],
            ['**Lasting profit after tax**', '', `**${cr(lasting)}**`],
          ],
        }],
      },
      { text: `Gain and loss will not come again, so neither says anything on the years to come. The longer life will go on, but it is a choice of the accounts and not better work. As the multiple comes from rivals, the profit must be measured as they measure theirs.\nEarnings per share: ${cr(lasting)} ÷ ${shares} = **${inr(eps)}**, and not ${inr(old)}.` },
      { text: `**(b) Next year**\n${cr(lasting)} × ${cr(1 + growth / 100)} = ${crore(tidy(lasting * (1 + growth / 100)))}. Shares: ${shares} + ${cr(fresh)} = ${cr(shares + fresh)} crore.\nEarnings per share: **${inr(next)}**. Profit grows by ${growth}%, but earnings per share only by ${cr((next / eps - 1) * 100, 1)}%, as new holders share in it.` },
      { text: `**(c) Value**\n${inr(next)} × ${multiple} = **${inr(value)}**.` },
      {
        text: [
          '**(d) The broker’s note**',
          `The note makes three mistakes. It treats a gain of a single year as if it came every year. It compares profits measured in different ways. And it lets earnings per share grow as fast as profit, though new shares are issued. Together they lift the value from ${inr(value)} to ${inr(naive)}.`,
          where === 'above'
            ? `The broker sees the price ${inr(naive - quote)} below the value. On lasting earnings, it lies **${inr(quote - value)} above** it. The verdict turns round.`
            : `The price still lies below the estimate, but by **${inr(value - quote)}** and not by ${inr(naive - quote)}. Most of the gap that the broker sees comes from the mistakes.`,
          `The new estimate is no certainty either. With a multiple of ${multiple - 1}, it would be ${inr(next)} lower.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Gain and loss cleared after tax, each in the right direction`),
      step(1, `Depreciation put on the life that rivals use, lasting profit of ${crore(lasting)}`),
      step(1, 'Reasons: one-off items do not come again, and profits must be measured alike'),
      step(1, `Expected earnings per share of ${inr(next)} with the new shares counted`),
      step(1, `Estimated value of ${inr(value)}`),
      step(1, 'Three mistakes of the note named'),
      step(1, `Price found to be ${inr(Math.abs(quote - value))} ${where} the estimate, with a word on how sure it is`),
    ],
    watch: [
      'The items are given before tax, and the profit after tax. Take each item after tax.',
      'A loss that will not come again is added back.',
      'New shares are there for the whole of next year, so they count in full.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = (re: RegExp) => grab(s, re);
  const keep = (n: number) => n - n / 4;
  const pat = tidy(x(/tax of ₹ ([\d,.]+) crore/) - keep(x(/gain of ₹ ([\d,.]+) crore/)) + keep(x(/loss of ₹ ([\d,.]+) crore/)) - keep(x(/year by ₹ ([\d,.]+) crore/)));
  const shares = x(/for (\d+) crore shares/);
  const next = tidy((pat * (100 + x(/grow by (\d+)%/))) / 100 / (shares + x(/issue ([\d.]+) crore new/)));
  const value = tidy(next * x(/At (\d+) times/));
  const quote = x(/trades at ₹ ([\d,]+)/);
  return (s.answer[4]?.text ?? '').includes('turns round') === quote > value
    && agrees(s, { pat, eps: tidy(pat / shares), next, value, gap: Math.abs(quote - value) });
}

export const lastingUnit = unitsFor('V17')(3, 'What the company really earns', 'Reported profit cleared of one-off items and a soft policy, earnings per share with new shares, an estimate and a broker’s note', { build: patient(build, 4000), verify });
