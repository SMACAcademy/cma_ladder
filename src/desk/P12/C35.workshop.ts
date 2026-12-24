/** C35.d3: a part handed over to an ancillary unit. */
import type { Rng } from '@/generators/rng';
import { grab, rupeeCheck, statement } from '../P08/C22.kit';
import type { DeskSheet } from '../types';
import { pickMaker, read } from './C32.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('C35');

function buildUnit(rng: Rng): DeskSheet | null {
  const units = rng.pick([6000, 7200, 8400, 9600, 12_000]);
  const [m, w, o, f] = [rng.int(40, 110), 10 * rng.int(4, 9), rng.int(8, 24), rng.int(15, 40)];
  const kept = rng.pick([10, 20, 30]);
  const stays = (w * kept) / 100;
  const stops = m + w + o - stays;
  const years = rng.pick([3, 4]);
  const [die, visit] = [rng.int(4, 12), rng.pick([4, 5, 6, 8, 10])];
  const price = stops - rng.int(-12, 8) - rng.int(0, 6);
  const cost = price + die + visit;
  const [h, h2] = rng.pick([[2, 3], [2, 4], [3, 4], [3, 5], [2, 5], [1, 2]] as const);
  const could = (units * h) / h2;
  const sold = Math.floor((could * rng.int(55, 90)) / 100 / 100) * 100;
  const each = rng.int(24, 60);
  // The advertising is what is left over once the gain for a bracket is a whole number of rupees.
  const worth = Math.floor((sold * each - 1000 * rng.int(10, 40)) / units);
  const gain = units * worth;
  const launch = sold * each - gain;
  const change = gain - units * (cost - stops);
  const most = price + change / units;
  if (!clean(stays, could) || cost - stops < 3 || change < 20_000 || sold >= could) return null;
  const firm = pickMaker(rng);

  return {
    prompt: {
      text: `${firm} makes ${num(units)} brackets a year for its own product, at the cost shown below. Each bracket takes ${h} machine hour${h === 1 ? '' : 's'}.\n\nA former foreman wants to set up a small workshop nearby and make the brackets for the firm at ${inr(price)} each. The firm would lend dies that cost ${inr(die * units * years)} and serve for ${num(units * years)} brackets, and would pay an inspector ${inr((units * visit) / 12)} a month to check and guide the workshop. Of the direct wages, ${kept}% would go on, as some workers have to be kept.\n\nThe machine hours set free could make a new hinge. Each hinge takes ${h2} machine hours and gives a contribution of ${inr(each)}. The market would take ${num(sold)} hinges a year, and advertising them would cost ${inr(launch)} a year.\n\n(a) What cost of making a bracket would really stop?\n(b) What would a bracket from the workshop cost the firm?\n(c) Show how the plan changes the profit of a year, first without the hinge and then with it.\n(d) What is the highest price for a bracket that the firm could pay the workshop without losing by the plan?\n(e) What kind of unit would the workshop be? Name one risk for the firm and one for the workshop.`,
      tables: [{
        head: ['Cost of making a bracket', 'Amount'],
        rows: [['Direct material', inr(m)], ['Direct wages', inr(w)], ['Variable overhead', inr(o)], ['Fixed overhead, shared', inr(f)], ['Total', inr(m + w + o + f)]],
      }],
    },
    conventions: ['Total fixed overhead of the works does not change.', 'The dies have no value after use. Interest on the money put into them is left out.'],
    checkpoints: [
      rupeeCheck('stops', 'Cost of a bracket that would stop', stops, 'Leave out what goes on: shared overhead, and part of the wages.', undefined, 0.05),
      rupeeCheck('cost', 'Cost of a bracket from the workshop', cost, 'The price, and the help given to the workshop for each bracket.', undefined, 0.05),
      rupeeCheck('alone', 'Loss of a year if the freed hours stand idle', units * (cost - stops), 'Brackets × the extra cost of each.', (own) => units * ((own.cost ?? 0) - (own.stops ?? 0))),
      rupeeCheck('change', 'Rise in the profit of a year with the hinge', change, 'What the hinges add, less the extra cost of the brackets.', (own) => gain - (own.alone ?? 0)),
      rupeeCheck('most', 'Highest price to the workshop', most, 'The price could rise until the gain is used up.', (own) => price + (own.change ?? 0) / units, 0.05),
    ],
    answer: [
      { text: `**(a) Cost that stops**\nMaterial of ${inr(m)}, ${100 - kept}% of wages, or ${inr(w - stays)}, and variable overhead of ${inr(o)}: ${inr(stops)} in all. Fixed overhead is only shared out to the bracket, so it goes on.` },
      { text: `**(b) Cost from the workshop**\nDies: ${inr(die * units * years)} ÷ ${num(units * years)} = ${inr(die)}.\nInspector: 12 × ${inr((units * visit) / 12)} ÷ ${num(units)} = ${inr(visit)}.\nA bracket: ${inr(price)} + ${inr(die)} + ${inr(visit)} = ${inr(cost)}.` },
      {
        text: `**(c) Profit of a year**\nThe hours set free are ${num(units * h)}, enough for ${num(could)} hinges, but only ${num(sold)} can be sold.`,
        tables: [statement('Change in the profit of a year (₹)', ['Without the hinge', 'With the hinge'], [
          [`Contribution of ${num(sold)} hinges`, null, sold * each],
          ['Less: Advertising', null, launch],
          [`Less: Extra cost of brackets, ${num(units)} × ${inr(cost - stops)}`, units * (cost - stops), units * (cost - stops)],
          ['**Change in profit**', -units * (cost - stops), change],
        ])],
      },
      { text: `By itself the plan loses ${inr(units * (cost - stops))} a year. With the hinge it adds ${inr(change)}. The firm should agree only if it is ready to make and sell the hinge.` },
      { text: `**(d) Highest price**\nThe gain is ${inr(change)} ÷ ${num(units)} = ${inr(change / units)} a bracket. The price could rise to ${inr(price)} + ${inr(change / units)} = ${inr(most)}, as long as the hinge sells as expected.` },
      {
        text: [
          '**(e) The workshop**',
          'It would be an **ancillary unit**: a small separate business that makes a part mainly for one large firm, with lasting help from it.',
          '1. Risk for the firm: it would depend on one small unit for a part that it no longer makes. Late or faulty brackets would hold up its own product.',
          '2. Risk for the workshop: it has one buyer. If the firm cuts its orders or pays late, there is little other work to turn to.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Cost that stops: ${inr(stops)}, with ${kept}% of wages and all shared overhead left out`),
      step(1, `Cost from the workshop: ${inr(cost)}, with dies and inspector added`),
      step(1, `Without the hinge: a loss of ${inr(units * (cost - stops))}`),
      step(0.5, `Hinges limited to ${num(sold)} by the market`),
      step(1, `With the hinge: a rise of ${inr(change)}, and advice that follows`),
      step(1, `Highest price of ${inr(most)}`),
      step(0.5, 'Named as an ancillary unit, with the reason'),
      step(0.5, 'A risk for the firm'),
      step(0.5, 'A risk for the workshop'),
    ],
    watch: [
      `The inspector’s pay is given for a **month** and the brackets for a year.`,
      'Spread the dies over all the brackets they serve for, not over one year.',
      'Do not stop at the loss without the hinge. The free hours are part of the choice.',
    ],
  };
}

function verifyUnit(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const cell = (r: number) => read(s.prompt.tables?.[0]?.rows[r]?.[1]);
  const units = g(/makes ([\d,]+) brackets/);
  const price = g(/for the firm at ₹ ([\d,]+) each/);
  const stops = cell(0) + cell(1) * (1 - g(/wages, (\d+)% would/) / 100) + cell(2);
  const cost = price + g(/dies that cost ₹ ([\d,]+)/) / g(/serve for ([\d,]+) brackets/) + (12 * g(/an inspector ₹ ([\d,]+) a month/)) / units;
  const made = Math.min(g(/would take ([\d,]+) hinges/), (units * g(/Each bracket takes (\d) machine/)) / g(/Each hinge takes (\d) machine/));
  const change = made * g(/contribution of ₹ ([\d,]+)/) - g(/would cost ₹ ([\d,]+) a year/) - units * (cost - stops);
  return agrees(s, { stops, cost, alone: units * (cost - stops), change, most: price + change / units });
}

export const workshopUnit = unitOf(3, 'A part handed over to an ancillary unit', 'Cost that stops, cost from the workshop, a use for the freed hours, the highest price, and the risks', { build: buildUnit, verify: verifyUnit });
