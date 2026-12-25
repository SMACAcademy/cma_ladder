/** K22.d3: two teams over their budget, two offices that caused it, and a director who wants to give the bonus to the wrong people. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, allText, at, grab, inr, num, patient, pickFirm, rupeeCheck, statement, step, unitsFor } from './K21.kit';

const STUFF = [
  { what: 'sheet steel', fault: 'rust spots' }, { what: 'yarn', fault: 'thin places' }, { what: 'plywood', fault: 'loose layers' }, { what: 'copper wire', fault: 'cracks' }, { what: 'leather', fault: 'small holes' }, { what: 'glass jars', fault: 'chips at the rim' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const g = rng.pick(STUFF);
  const set = { fixed: rng.step(240_000, 480_000, 20_000), each: rng.step(400, 1200, 50), plan: rng.step(200, 500, 20), more: rng.step(40, 120, 10) };
  const look = { fixed: rng.step(180_000, 360_000, 20_000), each: rng.step(100, 400, 20), plan: rng.step(600, 1500, 50), more: rng.step(150, 500, 50) };
  const flex = (x: typeof set) => x.fixed + (x.plan + x.more) * x.each;
  const [under, above] = [rng.step(5000, 0.8 * set.more * set.each, 1000), rng.step(6000, 30_000, 1000)];
  const [spentS, spentL] = [flex(set) - under, flex(look) + above];
  const [costS, costL] = [set.more * set.each, look.more * look.each];
  const salesGood = rng.bool();
  const gainSales = Math.round((costS * (salesGood ? rng.pick([1.4, 1.7, 2.1]) : rng.pick([0.4, 0.6, 0.7]))) / 1000) * 1000;
  const saved = Math.round((costL * (salesGood ? rng.pick([0.4, 0.6, 0.7]) : rng.pick([1.4, 1.7, 2.1]))) / 1000) * 1000;
  const [netS, netP] = [gainSales - costS, saved - costL];
  const orig = (x: typeof set) => x.fixed + x.plan * x.each;
  const overS = spentS - orig(set);
  if (Math.abs(netS) < 5000 || Math.abs(netP) < 5000 || overS < 4000 || costS === costL || Math.abs(netS) === Math.abs(netP)) return null;
  const gain = (x: number) => `${x > 0 ? 'a gain' : 'a loss'} of ${inr(Math.abs(x))}`;

  return {
    prompt: {
      text: `At the end of the year the director of ${pickFirm(rng)} looks at the two teams in the table. Both have spent more than their budget, and the director wants to refuse them the yearly bonus. The purchase office is to get one, since it bought ${g.what} for ${inr(saved)} less than planned.\n\nThe cost accountant has found the following:\n- All ${set.more} additional set-ups come from rush orders that the sales office accepted. These orders brought ${inr(gainSales)} after all cost except set-ups.\n- All ${look.more} additional inspections come from the cheaper ${g.what}, which often had ${g.fault}.\n\nBoth teams did the additional work in the hours for which they are paid.\n\n(a) Work out the budget of each team for the work that it did, and compare it with what was spent.\n(b) What did the rush orders and the cheaper ${g.what} really bring the firm?\n(c) Advise the director on the bonus of the two teams and of the purchase office, and on the report for next year.`,
      tables: [
        {
          head: ['Team', 'Yearly pay', 'Other cost for each', 'Planned number', 'Actual number', 'Spent'],
          rows: [
            ['Set-ups', inr(set.fixed), inr(set.each), num(set.plan), num(set.plan + set.more), inr(spentS)],
            ['Inspections', inr(look.fixed), inr(look.each), num(look.plan), num(look.plan + look.more), inr(spentL)],
          ],
        },
      ],
    },
    conventions: ['Pay does not change with the number of jobs. An office that causes more jobs answers for their other cost at the budgeted rate.'],
    checkpoints: [
      rupeeCheck('flexS', 'Set-ups: budget for the work done', flex(set), 'Yearly pay, plus the actual number at the budgeted rate.'),
      rupeeCheck('varS', 'Set-ups: spent less than this budget', under, 'Compare it with the last column.', (own) => (own.flexS ?? 0) - spentS),
      rupeeCheck('varL', 'Inspections: spent more than the budget for the work done', above, 'Work out this budget in the same way.'),
      rupeeCheck('costS', 'Cost of the additional set-ups', costS, 'The additional number at the budgeted rate.'),
      rupeeCheck('netS', `${netS > 0 ? 'Gain' : 'Loss'} from the rush orders`, Math.abs(netS), 'What the orders brought, against the set-ups that they caused.', (own) => Math.abs(gainSales - (own.costS ?? 0))),
      rupeeCheck('netP', `${netP > 0 ? 'Gain' : 'Loss'} from the cheaper ${g.what}`, Math.abs(netP), 'The lower price, against the inspections that it caused.'),
    ],
    answer: [
      {
        text: '**(a) The two teams**',
        tables: [
          statement('Budget for the work done (₹)', ['Set-ups', 'Inspections'], [
            ['Yearly pay', set.fixed, look.fixed],
            [`${num(set.plan + set.more)} × ${inr(set.each)} and ${num(look.plan + look.more)} × ${inr(look.each)}`, (set.plan + set.more) * set.each, (look.plan + look.more) * look.each],
            ['**Budget for the work done**', flex(set), flex(look)],
            ['Spent', spentS, spentL],
            ['**Saved or (spent too much)**', under, -above],
          ]),
        ],
      },
      { text: `The first budget for set-ups was ${inr(orig(set))}. Against this sum the team seems to have spent ${inr(overS)} too much. In truth it spent ${inr(under)} less than its work allowed.` },
      {
        text: '**(b) What the two choices brought**',
        tables: [
          statement('Result for the firm (₹)', ['Rush orders', `Cheaper ${g.what}`], [
            ['Gained before the additional work', gainSales, saved],
            [`Less: ${set.more} × ${inr(set.each)} and ${look.more} × ${inr(look.each)}`, costS, costL],
            ['**Gain or (loss)**', netS, netP],
          ]),
        ],
      },
      {
        text: [
          '**(c) Advice to the director**',
          `1. **Set-up team: pay the bonus.** The team did ${set.more} set-ups more than planned, which it had not chosen, and saved ${inr(under)} on them all.`,
          `2. **Inspection team: talk first.** The larger number is not its fault, but it spent ${inr(above)} more than ${num(look.plan + look.more)} inspections should cost. The reason may be in the inspections or in the ${g.fault}, so ask before the bonus is decided.`,
          netP > 0
            ? `3. **Purchase office: a bonus is right, but on ${inr(netP)} and not on ${inr(saved)}.** The cheaper ${g.what} caused inspections for ${inr(costL)}. It was still a gain for the firm.`
            : `3. **Purchase office: no bonus.** The lower price brought ${inr(saved)}, but the inspections cost ${inr(costL)}. The firm lost ${inr(-netP)}, and it should go back to the former quality or claim the cost from the supplier.`,
          `4. **Next year’s report** should show each office the work that it causes. The sales office will then see that the rush orders brought ${gain(netS)}${netS > 0 ? ', and can go on with them.' : ', and should ask a higher price for such orders.'} Number and cost of each job stand in separate lines, as different people decide on them.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Set-ups: budget for the work done ${inr(flex(set))}`),
      step(1, `Inspections: budget for the work done ${inr(flex(look))}`),
      step(1, `Set-ups ${inr(under)} saved, inspections ${inr(above)} spent too much`),
      step(1, `Rush orders: ${gain(netS)} after ${inr(costS)} for set-ups`),
      step(1, `Cheaper ${g.what}: ${gain(netP)} after ${inr(costL)} for inspections`),
      step(1, 'Advice on the bonus of all three, each with its reason'),
      step(1, 'A report that shows number and cost of a job apart, to those who decide on them'),
    ],
    watch: [
      'Pay is not part of the cost that an additional job causes here.',
      'A team may be over its first budget and still have worked well.',
      'Give advice on each of the three bonuses, not on one of them.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const row = (r: number) => ({ fixed: at(s, 0, r, 1), each: at(s, 0, r, 2), plan: at(s, 0, r, 3), did: at(s, 0, r, 4), spent: at(s, 0, r, 5) });
  const [a, b] = [row(0), row(1)];
  const [gain, saved] = [grab(s, /orders brought ₹ ([\d,]+) after/), grab(s, /for ₹ ([\d,]+) less than planned/)];
  const costS = (a.did - a.plan) * a.each;
  const [netS, netP] = [gain - costS, saved - (b.did - b.plan) * b.each];
  const text = allText(s);
  if (grab(s, /All (\d+) additional set-ups/) !== a.did - a.plan || grab(s, /All (\d+) additional inspections/) !== b.did - b.plan) return false;
  if (/Purchase office: a bonus is right/.test(text) !== netP > 0 || /can go on with them/.test(text) !== netS > 0) return false;
  return agrees(s, { flexS: a.fixed + a.did * a.each, varS: a.fixed + a.did * a.each - a.spent, varL: b.spent - b.fixed - b.did * b.each, costS, netS: Math.abs(netS), netP: Math.abs(netP) });
}

export const reportUnit = unitsFor('K22')(3, 'Who has earned the bonus?', 'Budgets for the work done, the offices that caused more of it, and fair advice on three bonuses', { build: patient(build, 2000), verify });
