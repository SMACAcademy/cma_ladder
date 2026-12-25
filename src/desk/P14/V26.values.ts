/** V26.d3: four holdings on one evening, a stale price, and what it does to the NAV. */
import { fairValue } from '@/engine/investment/schemes';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, amount, grab, inr, near, num, paise, patient, plainCheck, step, unitsFor } from './V25.kit';

const FUNDS = ['Vindhya Opportunities Fund', 'Aravali Opportunities Fund', 'Nilgiri Special Shares Fund', 'Satpura Special Shares Fund'] as const;
const lakh = (x: number) => roundTo(x, 2).toLocaleString('en-IN', { maximumFractionDigits: 2 });

function build(rng: Rng): DeskSheet | null {
  const fund = rng.pick(FUNDS);
  const [nx, ny, nz] = [rng.int(5, 20), rng.int(4, 15), rng.int(2, 9)];
  const [px, py] = [rng.int(100, 400), rng.int(60, 300)];
  const old = rng.int(60, 200);
  const [daysY, daysZ] = [rng.int(5, 26), rng.int(38, 85)];
  const worth = rng.int(20, 70) * 2;
  const loss = rng.bool(0.35);
  const eps = loss ? rng.int(2, 9) : rng.int(3, 12);
  const pe = rng.pick([12, 16, 20, 24]);
  const fair = roundTo(fairValue(worth, loss ? -eps : eps, pe), 2);
  const face = rng.int(3, 12) * 100;
  const g = rng.int(960, 1020) / 10;
  const second = roundTo(g + rng.pick([-0.6, -0.4, 0.4, 0.6]), 1);
  const bonds = (face * (g + second)) / 200;
  // No holding of a scheme may exceed a tenth of it, so most of the assets lie in other shares.
  const rest = near((Math.max(nx * px, ny * py, bonds) * rng.int(95, 150)) / 100) * 10;
  const units = near((rest / rng.int(90, 260)) * 1.1);
  const net = nx * px + ny * py + nz * fair + bonds + rest;
  const wrong = net + nz * (old - fair);
  const nav = roundTo(net / units, 2);
  const false_ = roundTo(wrong / units, 2);
  const part = ((nz * fair) / net) * 100;
  if (fair > 0.8 * old || part < 2 || part > 9 || nz * old > 0.12 * net || units < 25 || Math.abs(part - 5) < 0.4 || Math.abs((nz * old) / wrong * 100 - 5) < 0.2 || eps * pe * 0.25 > 1.2 * worth) return null;
  const valuer = part > 5;
  const over = near(nz * (old - fair) * 100_000);
  const earn = eps * pe * 0.25;
  const leaving = rng.int(2, 9);
  const lost = near(leaving * 100_000 * roundTo(false_ - nav, 2));
  return {
    prompt: {
      text: `${fund} works out its NAV. It has ${units} lakh units. Other shares, all traded today, net cash and everything else come to ₹ ${num(rest)} lakh. Its accountant has used the last price of share Z.\n\n(a) At which value does each share of Z have to enter the NAV?\n(b) Find the net assets and the NAV of a unit.\n(c) By how much did the accountant overstate the net assets? One holder redeems ${leaving} lakh units tonight. How much too much would this holder get at the accountant’s NAV, and who would bear it?\n(d) Do the rules ask for an independent valuer here? Say what the trustees should watch in the future.`,
      tables: [{
        head: ['Holding', 'Size (lakh)', 'Last price (₹)', 'Last trade', 'Further facts'],
        rows: [
          ['Share X', String(nx), String(px), 'today', '—'],
          ['Share Y', String(ny), String(py), `${daysY} days ago`, '—'],
          ['Share Z', String(nz), String(old), `${daysZ} days ago`, `net worth ₹ ${worth} a share; ${loss ? 'loss' : 'earnings'} ₹ ${eps} a share; P/E of the industry ${pe}`],
          ['Bonds', `face value ₹ ${num(face)} lakh`, '—', '—', `agencies: ₹ ${toDecimals(g, 1)} and ₹ ${toDecimals(second, 1)} for each ₹ 100, interest due counted elsewhere`],
        ],
      }],
    },
    conventions: [
      'A last price may be used for 30 calendar days. After that: (net worth per share + earnings per share × a quarter of the P/E of the industry) ÷ 2, less 10%. A loss counts as earnings of nil.',
      'An independent valuer is needed if a share valued in this way makes up more than 5% of the scheme. Take the part of net assets.',
      'Round the value of a share and the NAV to paise.',
    ],
    checkpoints: [
      plainCheck('fair', 'Value of one share of Z, in paise (₹ 12.50 is 1,250)', near(fair * 100), 'Net worth and earnings are averaged. What happens to a loss?', undefined, 1),
      amount('net', 'Net assets', near(net * 100_000), 'Two shares at their prices, one at its fair value, bonds at the average of the agencies, and the rest.', (o) => (net - nz * fair) * 100_000 + nz * 1000 * (o.fair ?? 0), 0.0005),
      plainCheck('nav', 'NAV of a unit, in paise', near(nav * 100), 'Net assets by the units.', (o) => (o.net ?? 0) / (units * 1000), 1),
      amount('over', 'Amount by which the accountant overstated the net assets', over, 'Only one holding was wrong.', (o) => nz * 100_000 * (old - (o.fair ?? 0) / 100), 0.0005),
    ],
    answer: [
      { text: `**(a) Share Z**\nThe last trade was ${daysZ} days ago, so the price of ₹ ${old} may not be used any more.\nValue by earnings: ${loss ? 'the company made a loss, so this is nil' : `${eps} × ${pe} × 25% = ${paise(earn)}`}.\nFair value: (${worth} + ${loss ? '0' : lakh(earn)}) ÷ 2 × 90% = ${paise(fair)}, or **${num(near(fair * 100))}** paise.` },
      {
        text: '**(b) Net assets**',
        tables: [{
          caption: 'Net assets (₹ lakh)',
          head: ['Holding', 'Working', 'Worth'],
          rows: [
            ['Share X', `${nx} × ${px}, traded today`, lakh(nx * px)],
            ['Share Y', `${ny} × ${py}, price ${daysY} days old`, lakh(ny * py)],
            ['Share Z', `${nz} × ${toDecimals(fair, 2)}`, lakh(nz * fair)],
            ['Bonds', `${num(face)} × ${toDecimals((g + second) / 2, 2)} ÷ 100`, lakh(bonds)],
            ['Other shares, cash and the rest', '', lakh(rest)],
            ['**Net assets**', '', `**${lakh(net)}**`],
          ],
        }],
      },
      { text: `In rupees **${inr(near(net * 100_000))}**. NAV: ${lakh(net)} ÷ ${units} = ${paise(nav)}, or **${num(near(nav * 100))}** paise.` },
      { text: `**(c) The accountant’s mistake**\n${nz} lakh × (${old} − ${toDecimals(fair, 2)}) = **${inr(over)}** too much. The NAV would be ${paise(false_)} instead of ${paise(nav)}. The leaving holder would get ${leaving} lakh × ${paise(false_ - nav)} = ${inr(lost)} too much. Those who stay would bear it, since the money comes out of their assets.` },
      {
        text: [
          `**(d) Valuer and trustees**`,
          `Share Z makes up ${lakh(nz * fair)} ÷ ${lakh(net)} = ${toDecimals(part, 2)}% of net assets. ${valuer ? '**This is more than 5%, so an independent valuer has to look at it.**' : '**This is not more than 5%, so no independent valuer is needed yet.** The value must still be found by the rule and put on record.'}`,
          'The trustees should ask for a daily list of shares whose last trade is close to 30 days old, for a cap on such holdings, and for a plan how they can be sold. A share that nobody trades cannot be turned into money when many holders leave at once.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Price of Z refused, as it is ${daysZ} days old`),
      step(1, `Fair value of ${paise(fair)}, with the 10% off`),
      step(1, 'Share Y at its last price, bonds at the average of the agencies'),
      step(1, `Net assets of ${inr(near(net * 100_000))} and NAV of ${paise(nav)}`),
      step(1, `Net assets overstated by ${inr(over)}`),
      step(1, `The leaving holder would get ${inr(lost)} too much, at the cost of those who stay`),
      step(1, `Part of ${toDecimals(part, 2)}%: ${valuer ? 'a valuer is needed' : 'no valuer is needed yet'}, and one point for the trustees`),
    ],
    watch: ['Count the days since the last trade before you use a price.', 'A loss counts as nil in the value by earnings. It is not taken off.', 'Too high a NAV harms those who stay, too low a NAV those who leave.'],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const cell = (i: number, k: number) => Number((rows[i]?.[k] ?? '').replace(/[^\d.]/g, ''));
  const facts = [...(rows[2]?.[4] ?? '').matchAll(/\d+/g)].map((m) => Number(m[0])) as [number, number, number];
  const earned = (rows[2]?.[4] ?? '').includes('loss') ? 0 : (facts[1] * facts[2]) / 4;
  const fair = roundTo(0.45 * (facts[0] + earned), 2);
  const quotes = [...(rows[3]?.[4] ?? '').matchAll(/₹ ([\d.]+)/g)].map((m) => Number(m[1])) as [number, number, number];
  const known = cell(0, 1) * cell(0, 2) + cell(1, 1) * cell(1, 2) + (cell(3, 1) / 100) * ((quotes[0] + quotes[1]) / 2) + grab(s, /everything else come to ₹ ([\d,]+) lakh/);
  const net = known + cell(2, 1) * fair;
  const units = grab(s, /It has (\d+) lakh units/);
  const old = /^\d+/.exec(rows[2]?.[3] ?? '');
  return Number(old?.[0]) > 30 && (s.answer[4]?.text ?? '').includes((cell(2, 1) * fair) / net > 0.05 ? 'has to look at it' : 'no independent valuer is needed')
    && agrees(s, { fair: near(fair * 100), net: near(net * 100_000), nav: near(roundTo(net / units, 2) * 100), over: near(cell(2, 1) * (cell(2, 2) - fair) * 100_000) });
}

export const valuesUnit = unitsFor('V26')(3, 'A price that is too old', 'Four holdings valued for the NAV, a share without trades, what a stale price costs those who stay, and the call for a valuer', { build: patient(build, 600), verify });
