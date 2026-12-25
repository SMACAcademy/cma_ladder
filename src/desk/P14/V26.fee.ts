/** V26.d2: the asset management company thinks of a lower fee. Its profit, the assets it needs, and what a holder gains. */
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, amount, grab, inr, near, num, patient, plainCheck, step, unitsFor } from './V25.kit';

const HOUSES = ['Suryakiran', 'Nilachal', 'Panchavati', 'Himshikhar', 'Sagarmatha'] as const;
const CRORE = 10_000_000;
const d2 = (x: number) => toDecimals(x, 2);
const cr = (x: number) => roundTo(x, 2).toLocaleString('en-IN', { maximumFractionDigits: 2 });

function build(rng: Rng): DeskSheet | null {
  const house = `${rng.pick(HOUSES)} Asset Management`;
  const now = rng.int(8, 40) * 100;
  const fee = rng.pick([0.9, 1, 1.1, 1.2]);
  const cut = rng.pick([0.1, 0.15, 0.2, 0.25]);
  const grow = rng.pick([0.2, 0.25, 0.3]);
  const next = roundTo(fee - cut, 2);
  const fixed = roundTo((now * (fee - grow) * rng.pick([0.4, 0.5, 0.6])) / 100, 1);
  const profit = (now * (fee - grow)) / 100 - fixed;
  const need = (profit + fixed) / ((next - grow) / 100);
  const more = rng.pick([10, 15, 20, 25, 30, 40, 50, 60]);
  const later = now * (1 + more / 100);
  const after = (later * (next - grow)) / 100 - fixed;
  const [sum, years, gross] = [rng.int(2, 10) * 50_000, rng.pick([5, 8, 10]), rng.int(11, 15)];
  const other = rng.pick([0.4, 0.5, 0.6]);
  const [low, high] = [gross - fee - other, gross - next - other];
  const holder = near(sum * (1 + high / 100) ** years - sum * (1 + low / 100) ** years);
  const profitR = near(profit * CRORE);
  const afterR = near(after * CRORE);
  if (profit <= 0.5 || after <= 0.3 || Math.abs(after - profit) < 0.04 * profit || Math.abs(need / later - 1) < 0.03) return null;
  const cutIt = after > profit;
  const reach = near((need / now - 1) * 1000);
  return {
    prompt: {
      text: `${house} gets a fee of ${d2(fee)}% a year on the average net assets of its largest scheme, which are ₹ ${num(now)} crore. Costs that grow with the assets are ${d2(grow)}% of them. Other costs for the scheme are ₹ ${cr(fixed)} crore a year, whatever its size. Rivals have become cheaper, and the board thinks of lowering the fee to ${d2(next)}%. The sales team expects that this would raise average net assets by ${more}% within a year. Without the cut they would stay as they are.\n\n(a) Find the yearly profit of the company on this scheme now, and with the lower fee if the sales team is right.\n(b) Which net assets does the company need with the lower fee to earn as much as now?\n(c) A holder has ${inr(sum)} in the scheme and stays for ${years} years. The portfolio is expected to earn ${gross}% a year before all costs, and further charges of ${d2(other)}% a year fall on the scheme beside the fee. How much more will the holder have at the end with the lower fee?\n(d) Advise the board. Look at the matter from both sides.`,
    },
    conventions: ['Reckon the holder’s yearly rate as the rate of the portfolio less fee and further charges, compounded once a year.', 'Round sums for the company and the holder to the nearest rupee, and net assets to whole crore. ₹ 1 crore is ₹ 1,00,00,000. Leave tax out.'],
    checkpoints: [
      amount('profit', 'Yearly profit of the company now', profitR, 'From the fee, take what grows with the assets, and then the other costs.', undefined, 0.0001),
      amount('after', 'Yearly profit with the lower fee, if the sales team is right', afterR, 'More net assets, but less is left of each rupee. The other costs stay.', undefined, 0.0001),
      plainCheck('need', 'Net assets needed for the same profit, in crore of rupees', near(need), 'Profit and other costs have to come out of the smaller margin.', (o) => ((o.profit ?? 0) / CRORE + fixed) / ((next - grow) / 100), Math.max(1, Math.floor(need * 0.002))),
      amount('holder', 'What the holder has more at the end', holder, 'Let the money grow at both rates.', undefined, 0.002),
      amount('change', 'Change of the company’s yearly profit', Math.abs(afterR - profitR), 'Compare the two profits.', (o) => Math.abs((o.after ?? 0) - (o.profit ?? 0)), 0.002),
    ],
    answer: [
      {
        text: '**(a) Profit of the company**',
        tables: [{
          head: ['Step (₹ crore)', 'Now', 'Lower fee'],
          rows: [
            ['Average net assets', num(now), cr(later)],
            ['Left of each ₹ 100', d2(fee - grow), d2(next - grow)],
            ['Margin in all', cr((now * (fee - grow)) / 100), cr((later * (next - grow)) / 100)],
            ['Less other costs', cr(fixed), cr(fixed)],
            ['**Profit**', `**${toDecimals(profit, 3)}**`, `**${toDecimals(after, 3)}**`],
          ],
        }],
      },
      { text: `Now **${inr(profitR)}**, with the lower fee **${inr(afterR)}**: ${cutIt ? 'a rise' : 'a fall'} of **${inr(Math.abs(afterR - profitR))}**.` },
      { text: `**(b) Net assets needed**\n(${toDecimals(profit, 3)} + ${cr(fixed)}) ÷ ${d2(next - grow)}% = **${num(near(need))}** crore. That is a rise of ${toDecimals(reach / 10, 1)}%, and the sales team expects ${more}%.` },
      { text: `**(c) The holder**\nRates after all costs: ${gross} − ${d2(fee)} − ${d2(other)} = ${d2(low)}% now and ${d2(high)}% with the lower fee.\n${inr(sum)} × (${toDecimals(1 + high / 100, 4)}^${years} − ${toDecimals(1 + low / 100, 4)}^${years}) = **${inr(holder)}** more after ${years} years.` },
      {
        text: [
          cutIt
            ? `**(d) The board should lower the fee.** If the sales team is right, the company earns ${inr(afterR - profitR)} more a year, and every holder gains too. The plan still pays if net assets grow by only ${toDecimals(reach / 10, 1)}%.`
            : `**(d) The board should not lower the fee to ${d2(next)}% on these figures.** Net assets would have to grow by ${toDecimals(reach / 10, 1)}% to make good the smaller margin, and only ${more}% are expected. Profit would fall by ${inr(profitR - afterR)} a year. A smaller cut, or one that sets in above a certain size, could be worked out.`,
          `**The holders** would gain in any case. For them ${d2(cut)} points a year are certain, while a higher return is a hope.`,
          `**Not in the figures:** without a cut, holders may leave for cheaper rivals, so “as they are” may be too bright a view. ${cutIt ? 'And if the money comes too fast, the manager may not find good shares for it.' : 'A cut also protects what the company has.'}`,
          'The guess of the sales team decides the matter, so it should be tested before the vote.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Profit now: ${inr(profitR)}`),
      step(1, `Profit with the lower fee: ${inr(afterR)}, with the fixed costs unchanged`),
      step(1, `Net assets needed: ${num(near(need))} crore`),
      step(1, `Holder: rates of ${d2(low)}% and ${d2(high)}% after all costs`),
      step(1, `Holder: ${inr(holder)} more after ${years} years`),
      step(1, `Advice to the board (${cutIt ? 'cut' : 'no cut'}) that sets the growth needed against the growth expected`),
      step(1, 'The view of the holders, and one risk outside the figures'),
    ],
    watch: ['A lower fee cuts the margin by far more than the fee, since the costs that grow with the assets stay.', 'Ask how sure the expected growth is. Everything hangs on it.'],
  };
}

function verify(s: DeskSheet): boolean {
  const [fee, now, grow, fixed, next, more, sum, years, gross, other] = [/gets a fee of ([\d.]+)%/, /which are ₹ ([\d,]+) crore/, /assets are ([\d.]+)% of them/, /scheme are ₹ ([\d.,]+) crore a year/, /fee to ([\d.]+)%/, /net assets by (\d+)%/, /holder has ₹ ([\d,]+) in/, /stays for (\d+) years/, /to earn (\d+)% a year/, /charges of ([\d.]+)% a year/].map((re) => grab(s, re)) as [number, number, number, number, number, number, number, number, number, number];
  const profit = (now * fee - now * grow) / 100 - fixed;
  const later = now + (now * more) / 100;
  const after = (later * next - later * grow) / 100 - fixed;
  // The margin now, spread over the smaller margin of each rupee.
  const need = (now * (fee - grow)) / (next - grow);
  let [x, y] = [sum, sum];
  for (let i = 0; i < years; i++) { x += (x * (gross - next - other)) / 100; y += (y * (gross - fee - other)) / 100; }
  return (s.answer[4]?.text ?? '').startsWith(after > profit ? '**(d) The board should lower' : '**(d) The board should not lower')
    && agrees(s, { profit: near(profit * CRORE), after: near(after * CRORE), need: near(need), holder: near(x - y), change: Math.abs(near(after * CRORE) - near(profit * CRORE)) });
}

export const feeUnit = unitsFor('V26')(2, 'Should the fee come down?', 'The profit of an asset management company at two fees, the net assets it needs, the gain of a holder, and advice that looks at both sides', { build: patient(build, 600), verify });
