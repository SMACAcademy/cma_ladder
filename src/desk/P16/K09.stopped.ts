/** K09.d2: a machine half made when its buyer fails. Finish, convert or sell as it stands. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, rupeeCheck, statement } from './K09.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const firm = rng.pick(['Girija Machines', 'Vanshika Engineers', 'Tejasvi Machines', 'Udyama Engineers']);
  const spent = 1000 * rng.int(320, 560);
  const advance = 1000 * rng.int(60, 120);
  const [wage, plus] = [10 * rng.int(14, 22), 10 * rng.int(5, 14)];
  const earn = wage + plus;
  const [h1, h2] = [rng.step(160, 320, 20), rng.step(60, 140, 20)];
  const [book, stock] = [1000 * rng.int(50, 80), 1000 * rng.int(18, 45)];
  const parts = 1000 * rng.int(15, 45);
  const [n1, n2, n3] = [100 * rng.int(900, 1700), 100 * rng.int(900, 1700), 1000 * rng.int(90, 165)];
  const [p1, p2] = [n1 + stock + h1 * earn, n2 + parts + h2 * earn];
  const nets = [n1, n2];
  const best = Math.max(...nets);
  const second = Math.min(...nets);
  // The choice lies between finishing and converting. Selling as it stands comes third or second.
  if (Math.abs(n1 - n2) < 5000 || n3 >= best - 4000 || Math.abs(n3 - second) < 3000 || book - stock < 8000 || spent - advance <= Math.max(p1, p2, n3) + 5000) return null;
  const first = n1 > n2;
  const gap = best - Math.max(second, n3);
  const match = first ? p2 + (n1 - n2) : p1 + (n2 - n1);
  const name = first ? 'Finish it' : 'Convert it';
  const nextName = n3 > second ? 'selling it as it stands' : first ? 'converting it' : 'finishing it';

  return {
    prompt: {
      text: [
        `${firm} was making a wrapping machine for a biscuit maker, who has now closed down and will pay nothing more. The firm has spent ${inr(spent)} on the machine so far and has received an advance of ${inr(advance)}, which it may keep. There are three ways to go on:`,
        '',
        `1. **Finish it** as planned, and sell it to a maker of soap for ${inr(p1)}. This needs ${num(h1)} hours of fitters and material that is in the store. The material cost ${inr(book)} and has no other use, but a dealer would pay ${inr(stock)} for it.`,
        `2. **Convert it** for a tea packer, who would pay ${inr(p2)}. This needs ${num(h2)} hours of fitters and new parts for ${inr(parts)}. The material in the store would not be used.`,
        `3. **Sell it as it stands** for ${inr(n3)}.`,
        '',
        `The fitters are permanent and are paid ${inr(wage)} an hour. Work on repairs is waiting for them, and an hour of repairs earns ${inr(earn)} before their pay.`,
        '',
        '(a) Show what each choice adds to the firm’s money, by relevant cost. Which one is best, and by how much?',
        `(b) At what price from the ${first ? 'tea packer would converting' : 'maker of soap would finishing'} be just as good as the best choice?`,
        `(c) The owner says: “We still have ${inr(spent - advance)} to get back on this machine. We should not take any offer below that.” Comment.`,
        '(d) Name one thing that the firm should settle before it goes ahead with the best choice.',
      ].join('\n'),
    },
    conventions: ['If the material in the store is not used, it is sold to the dealer. Take this as a cost of the choice that uses it.', 'The fitters are paid the same in every case.'],
    checkpoints: [
      rupeeCheck('n1', 'Finish it: net gain from now on', n1, 'Price less what the material and the hours would bring elsewhere.'),
      rupeeCheck('n2', 'Convert it: net gain from now on', n2, 'Price less the new parts and what the hours would bring elsewhere.'),
      rupeeCheck('gap', 'Best choice: ahead of the next best by', gap, 'Rank all three choices, and compare the first two.', (o) => {
        const [a, b] = [o.n1 ?? 0, o.n2 ?? 0, n3].sort((x, y) => y - x) as [number, number];
        return a - b;
      }),
      rupeeCheck('match', `Price from the ${first ? 'tea packer' : 'maker of soap'} that would be as good`, match, 'Add the difference between these two choices to the price now offered.', (o) => (first ? p2 + (o.n1 ?? 0) - (o.n2 ?? 0) : p1 + (o.n2 ?? 0) - (o.n1 ?? 0))),
    ],
    answer: [
      {
        text: '**(a) The three choices**',
        tables: [statement('What each choice adds from now on (₹)', ['Finish it', 'Convert it', 'Sell as it stands'], [
          ['Price', p1, p2, n3],
          ['Less: Material, sale to the dealer lost', stock, null, null],
          ['Less: New parts', null, parts, null],
          [`Less: Fitters’ hours at ${inr(earn)}`, h1 * earn, h2 * earn, null],
          ['**Net gain**', n1, n2, n3],
        ])],
      },
      { text: `**${name}.** It is ${inr(gap)} better than ${nextName}, the next best choice. The hours are charged at what repairs would earn, ${inr(earn)}, because repairs are lost while the pay goes on.` },
      { text: `**(b) Price that would be as good**\n${first ? 'Converting' : 'Finishing'} is behind by ${inr(best)} − ${inr(second)} = ${inr(best - second)}. The price must rise from ${inr(first ? p2 : p1)} to **${inr(match)}**.` },
      { text: `**(c) The owner’s view**\nThe ${inr(spent)} is spent and the advance is received, whichever way the firm goes on. Neither can help to choose. No choice brings back ${inr(spent - advance)}. If the firm waited for such an offer, it would lose the ${inr(best)} that it can still have. The loss was made when the buyer failed, not by the choice made now.` },
      { text: `**(d) Before going ahead**\n${first ? 'The maker of soap should confirm in writing that the machine, built for biscuits, will suit its soap.' : 'The tea packer should confirm the changes in writing, as a converted machine may be of no use to anyone else.'} An advance should be taken as well, since the first buyer’s failure has shown the risk.` },
    ],
    guide: [
      step(1, `Finish it: ${inr(n1)}, with the material at the dealer’s price`),
      step(1, `Convert it: ${inr(n2)}, with new parts and hours charged`),
      step(1, `Hours charged at ${inr(earn)}, what repairs earn before pay, and the reason`),
      step(1, `Best choice named, ahead by ${inr(gap)}`),
      step(1, `Price that would be as good: ${inr(match)}`),
      step(1, 'Comment: money spent and advance received are the same in every choice'),
      step(0.5, 'Comment: waiting for such an offer would lose what can still be had'),
      step(0.5, 'One thing to settle, such as an advance or written approval'),
    ],
    watch: [
      `Leave the ${inr(spent)} and the advance out of the table.`,
      'The material is charged at what the dealer would pay, not at its cost.',
      'The hours have a cost although the fitters’ pay does not change.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const earn = g(/repairs earns ₹ ([\d,]+)/);
  const [p1, p2, n3] = [g(/maker of soap for ₹ ([\d,]+)/), g(/who would pay ₹ ([\d,]+)/), g(/stands\*\* for ₹ ([\d,]+)/)];
  const stock = g(/dealer would pay ₹ ([\d,]+)/);
  // Money of the firm after each choice, with the stock sold where it is not used and the repairs that can still be done.
  const all = (g(/planned[^]*?needs ([\d,]+) hours/) + g(/tea packer[^]*?needs ([\d,]+) hours/)) * earn;
  const money = [p1 + all - g(/planned[^]*?needs ([\d,]+) hours/) * earn, p2 - g(/new parts for ₹ ([\d,]+)/) + stock + all - g(/tea packer[^]*?needs ([\d,]+) hours/) * earn, n3 + stock + all] as [number, number, number];
  const nets = money.map((m) => m - stock - all) as [number, number, number];
  const [top, next] = [...nets].sort((a, b) => b - a) as [number, number, number];
  const first = nets[0] > nets[1];
  return top !== nets[2] && agrees(s, { n1: nets[0], n2: nets[1], gap: top - next, match: first ? p2 + nets[0] - nets[1] : p1 + nets[1] - nets[0] });
}

export const stoppedUnit = unitsFor('K09')(2, 'A machine half made when its buyer fails', 'Net gain of three choices, a price that would change the answer, and a view about money already spent', { build, verify });
