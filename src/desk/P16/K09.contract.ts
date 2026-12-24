/** K09.d1: a contract that the cost sheet would refuse. Eight lines put right, the gain, and hours that run over. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, moves, rupeeCheck, total } from './K09.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const firm = rng.pick(['Pavana Signs', 'Tarangini Signs', 'Disha Rekha Signs', 'Margika Signs']);
  const [kg, paid, now] = [rng.step(600, 1200, 100), rng.int(18, 24) * 10, rng.int(18, 27) * 10];
  const [rolls, book] = [rng.int(20, 40), 100 * rng.int(25, 40)];
  const dealer = 100 * rng.int(8, 18);
  const cut = 1000 * rng.int(2, 8);
  const saves = cut + 1000 * rng.int(16, 60);
  const film = Math.max(rolls * dealer, saves - cut);
  const [ordered, resale] = [1000 * rng.int(60, 90), 1000 * rng.int(25, 50)];
  const [hours, idle, wage] = [rng.step(300, 600, 20), rng.step(60, 160, 20), 10 * rng.int(12, 20)];
  const earn = wage + 10 * rng.int(6, 14);
  const welders = (hours - idle) * earn;
  const third = 1000 * rng.int(8, 18);
  const [dep, fall, power] = [1000 * rng.int(18, 32), 1000 * rng.int(4, 10), 500 * rng.int(4, 12)];
  const [share, guard] = [1000 * rng.int(8, 18), 1000 * rng.int(20, 30)];
  const [overhead, added] = [(hours * wage + 3 * third) / 2, 1000 * rng.int(4, 12)];
  const estimate = [kg * paid, rolls * book, ordered, hours * wage, 3 * third, dep, share, overhead];
  const relevant = [kg * now, film, resale, welders, 2 * third, fall + power, guard, added];
  const cost = total(relevant);
  const gain = 1000 * rng.int(9, 32);
  const price = cost + gain;
  const more = rng.pick([10, 15, 20, 25]);
  const over = (hours * more) / 100;
  const after = gain - over * earn;
  const loss = total(estimate) - price;
  if (now === paid || Math.abs(rolls * dealer - (saves - cut)) < 3000 || loss < 15_000 || !clean(over, overhead) || Math.abs(after) < 1500) return null;
  const safe = cost + over * earn;
  const sells = rolls * dealer > saves - cut;

  return {
    prompt: {
      text: [
        `${firm} is offered ${inr(price)} for a set of road signs for a new highway. The accountant’s estimate is below. It comes to ${inr(total(estimate))}, so the accountant advises the firm to refuse.`,
        '',
        'You find these facts:',
        `1. The ${num(kg)} kg of aluminium sheet are in stock. The sheet is used every week, and it now costs ${inr(now)} a kg.`,
        `2. The ${num(rolls)} rolls of film are left from a failed order. A dealer would pay ${inr(dealer)} a roll for them. Or they could be cut, at a cost of ${inr(cut)}, and used on another order in place of film that would cost ${inr(saves)}.`,
        `3. The posts are on order, and the order cannot be cancelled. Without the contract they would be sold for ${inr(resale)}.`,
        `4. The welders are permanent. The contract needs ${num(hours)} hours, and ${num(idle)} of these would be idle. In the others they would make gates, which earn ${inr(earn)} an hour before the welders’ pay. All gates can be sold.`,
        '5. One-third of the helpers’ pay is for permanent helpers who would have no other work. The rest is for casual helpers.',
        `6. The press is old and stands idle. The charge is a year’s depreciation. The contract would lower its sale value by ${inr(fall)} and use power of ${inr(power)}.`,
        `7. Supervision is a share of present salaries. In fact one more supervisor would be needed, at ${inr(guard)}.`,
        `8. General overhead is charged at 50% of wages. The contract would add ${inr(added)} to it.`,
        '',
        '(a) Prepare a statement of the relevant cost of the contract, with a reason for each line.',
        '(b) What does the contract do to the firm’s profit? Advise the firm.',
        `(c) The foreman has never made signs of this size and thinks that the welders may need ${more}% more hours than planned. What happens to the profit in that case? What is the lowest price that would leave the firm no worse off even then?`,
        '(d) Write a short recommendation to the owner. Use your figures, and name two points that the figures do not show.',
      ].join('\n'),
      tables: [{
        head: ['Accountant’s estimate', 'Amount'],
        rows: [
          [`Aluminium sheet, ${num(kg)} kg at the ${inr(paid)} paid`, inr(estimate[0] as number)],
          [`Reflecting film, ${num(rolls)} rolls at the ${inr(book)} paid`, inr(estimate[1] as number)],
          ['Steel posts, at the contract price', inr(ordered)],
          [`Welders, ${num(hours)} hours at ${inr(wage)}`, inr(hours * wage)],
          ['Helpers', inr(3 * third)],
          ['Press', inr(dep)],
          ['Supervision', inr(share)],
          ['General overhead', inr(overhead)],
          ['Total', inr(total(estimate))],
        ],
      }],
    },
    conventions: ['Permanent workers are paid the same in every case.', 'Any further welding hours are taken from gates.', 'Without the contract the press would be kept, and its sale value would not change.'],
    checkpoints: [
      rupeeCheck('film', 'Relevant cost of the film', film, 'Two other uses are open. Which one is worth more to the firm?'),
      rupeeCheck('welders', 'Relevant cost of the welders', welders, 'Only the hours taken from gates cost anything. Look at what those hours would earn.'),
      rupeeCheck('cost', 'Relevant cost of the contract', cost, 'Add the eight lines, each put right by its fact.', (o) => cost - film - welders + (o.film ?? 0) + (o.welders ?? 0)),
      rupeeCheck('gain', 'Rise or fall in profit: the amount, without a sign', gain, 'Set the price offered against the relevant cost.', (o) => Math.abs(price - (o.cost ?? 0))),
      rupeeCheck('after', 'Rise or fall in profit with the longer hours: the amount, without a sign', Math.abs(after), 'Each further hour is lost to gates.', (o) => Math.abs(price - (o.cost ?? 0) - over * earn)),
      rupeeCheck('safe', 'Lowest price with the longer hours', safe, 'Relevant cost, with the further hours in it.', (o) => (o.cost ?? 0) + over * earn),
    ],
    answer: [
      {
        text: '**(a) Relevant cost of the contract**',
        tables: [{
          caption: 'Relevant cost (₹)',
          head: ['Line', 'Amount', 'Reason'],
          rows: [
            ['Aluminium sheet', num(kg * now), `In regular use, so it is bought again: ${num(kg)} × ${inr(now)}`],
            ['Film', num(film), sells ? `Sale, ${inr(rolls * dealer)}, beats the saving of ${inr(saves - cut)}` : `Saving, ${inr(saves)} − ${inr(cut)}, beats the sale at ${inr(rolls * dealer)}`],
            ['Steel posts', num(resale), 'The order binds the firm. Only the sale is given up'],
            ['Welders', num(welders), `${num(hours)} − ${num(idle)} = ${num(hours - idle)} hours × ${inr(earn)}`],
            ['Helpers', num(2 * third), 'Casual helpers only. The others are paid in any case'],
            ['Press', num(fall + power), 'Fall in sale value and power. Depreciation is left out'],
            ['Supervision', num(guard), 'One more supervisor. Present salaries do not change'],
            ['General overhead', num(added), 'Only what the contract adds'],
            ['**Relevant cost**', `**${num(cost)}**`, `The price offered is ${inr(price)}`],
          ],
        }],
      },
      { text: `**(b) Effect on profit**\n${inr(price)} − ${inr(cost)} = **${inr(gain)}**. The contract raises profit by this sum, so on these figures the firm should take it. The estimate shows a loss of ${inr(loss)}, because it charges sums that are spent or bound already and shares of general cost. It also leaves out what the welders would earn on gates.` },
      { text: `**(c) If the welders need ${more}% more hours**\nFurther hours: ${num(hours)} × ${more}% = ${num(over)}. Lost on gates: ${num(over)} × ${inr(earn)} = ${inr(over * earn)}.\nProfit then ${moves(after)} (${inr(gain)} − ${inr(over * earn)}). ${after > 0 ? 'The contract is still worth taking.' : 'The contract is no longer worth taking at this price.'}\nLowest price with the longer hours: ${inr(cost)} + ${inr(over * earn)} = **${inr(safe)}**.` },
      {
        text: [
          '**(d) Recommendation**',
          after > 0
            ? `Take the contract at ${inr(price)}. It adds ${inr(gain)}, and still ${inr(after)} if the welders run ${more}% over their hours.`
            : `Ask for at least ${inr(safe)}, or for extra pay if the hours run over. At ${inr(price)} the contract adds ${inr(gain)} if all goes to plan, but the firm loses ${inr(-after)} if the welders run ${more}% over.`,
          'Points that the figures do not show:',
          '1. Buyers of gates will have to wait and may go to another maker for good.',
          '2. The highway may bring further orders for signs. If so, later prices must also cover the general costs, which this price does not.',
          'A road authority may also pay late, so the terms of payment should be settled first.',
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Aluminium at today’s price: ${inr(kg * now)}`),
      step(0.5, `Film at the better of its two uses: ${inr(film)}`),
      step(0.5, `Posts at the sale value given up: ${inr(resale)}`),
      step(1, `Welders: ${num(hours - idle)} hours at ${inr(earn)}, ${inr(welders)}, with no pay added`),
      step(0.5, `Helpers ${inr(2 * third)} and press ${inr(fall + power)}`),
      step(0.5, `Supervisor ${inr(guard)} in full, and overhead ${inr(added)}`),
      step(0.5, `Relevant cost of ${inr(cost)}, with reasons for the lines`),
      step(0.5, `Gain of ${inr(gain)}, and advice that follows from it`),
      step(0.5, `Longer hours: ${inr(over * earn)} lost on gates`),
      step(0.5, `Lowest price then: ${inr(safe)}`),
      step(0.5, 'Recommendation that uses the figures of both cases'),
      step(1, 'Two points beyond the figures, tied to this firm'),
    ],
    watch: [
      'The earnings of the gates are given **before** the welders’ pay. Do not add the pay.',
      'A sum still to be paid is not always relevant. The posts must be paid for in any case.',
      'The extra supervisor is charged in full. A step cannot be taken in part.',
      'Say which figure your advice hangs on. A bare “accept” earns little.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const film = Math.max(g(/The ([\d,]+) rolls/) * g(/dealer would pay ₹ ([\d,]+)/), g(/film that would cost ₹ ([\d,]+)/) - g(/at a cost of ₹ ([\d,]+)/));
  const earn = g(/which earn ₹ ([\d,]+) an hour/);
  const hours = g(/contract needs ([\d,]+) hours/);
  const welders = hours * earn - g(/and ([\d,]+) of these would be idle/) * earn;
  const cost = g(/The ([\d,]+) kg of aluminium/) * g(/now costs ₹ ([\d,]+) a kg/) + film + g(/be sold for ₹ ([\d,]+)/) + welders + (figure(s, 'Helpers') * 2) / 3
    + g(/sale value by ₹ ([\d,]+)/) + g(/use power of ₹ ([\d,]+)/) + g(/needed, at ₹ ([\d,]+)/) + g(/would add ₹ ([\d,]+)/);
  const price = g(/is offered ₹ ([\d,]+)/);
  const over = (hours * g(/may need (\d+)% more hours/) * earn) / 100;
  const sheet = rows.slice(0, 8).reduce((t, r) => t + figure(s, r[0] as string), 0);
  return sheet === figure(s, 'Total') && price > cost && agrees(s, { film, welders, cost, gain: price - cost, after: Math.abs(price - cost - over), safe: cost + over });
}

export const contractUnit = unitsFor('K09')(1, 'A contract that the cost sheet would refuse', 'Relevant cost of eight lines, the gain, the effect of longer hours, a safe price and a recommendation', { build, verify });
