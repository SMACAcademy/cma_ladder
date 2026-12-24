/** K06.d2: sort out faults at the end, or avoid them at the start? Two plans over their life, and advice. */
import type { Rng } from '@/generators/rng';
import { f3, factorsAt } from '@/generators/K/K18.shared';
import type { DeskSheet } from '../types';
import { grab, statement } from '../P08/C22.kit';
import { amount, at, near, patient, rowsOf, total } from './K06.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Mandara Bottles', many: 'steel bottles', camera: 'a pressure test at the end of the line', mould: 'a new welding machine that closes the seam in one pass', fault: 'seams that leak', soft: 'Two sports clubs have said that they will leave after one more bottle that leaks.' },
  { firm: 'Shalaka Kettles', many: 'kettles', camera: 'a camera that sees each spout before packing', mould: 'a new press that shapes the spout without a crack', fault: 'cracked spouts', soft: 'A chain of shops counts returns and drops the worst supplier each year.' },
  { firm: 'Bhuvana Tiles', many: 'floor tiles', camera: 'a scanner that measures each tile after the kiln', mould: 'a new control that keeps the kiln at an even heat', fault: 'tiles that are bent', soft: 'Builders talk to each other, and one bent floor is seen by many of them.' },
  { firm: 'Ekaksha Lenses', many: 'reading glasses', camera: 'a bench on which each lens is checked before packing', mould: 'a new grinder that sets itself after each lens', fault: 'lenses with the wrong strength', soft: 'Opticians pass on a wrong lens only once before they change the maker.' },
  { firm: 'Tarunya Shoes', many: 'school shoes', camera: 'a machine that pulls at each sole before packing', mould: 'a new gluing line that dries each sole for the same time', fault: 'soles that come off', soft: 'Parents of one school tell each other which shoes last.' },
] as const;
const N = 5;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const r = rng.pick([10, 12, 15]);
  const f = factorsAt(r, N);
  const s = Math.round(total(f) * 1000) / 1000;
  const unit = rng.pick([20_000, 40_000, 50_000]);
  const [inside, outside] = [rng.int(20, 35) * unit, rng.int(40, 60) * unit];
  // Sorting: almost no fault gets out, more are thrown away.
  const sortIn = inside + rng.int(8, 14) * unit;
  const sortOut = rng.int(3, 6) * unit;
  const care = rng.int(3, 6) * unit;
  const sort = inside + outside - sortIn - sortOut - care;
  // Avoiding: both fall, year by year.
  const inY = [0.85, 0.6, 0.35].map((x) => Math.round((inside * x) / unit) * unit);
  const outY = [0.85, 0.55, rng.pick([0.2, 0.25, 0.3])].map((x) => Math.round((outside * x) / unit) * unit);
  const upkeep = rng.int(1, 3) * unit;
  const avoid = Array.from({ length: N }, (_, i) => inside + outside - at(inY, Math.min(i, 2)) - at(outY, Math.min(i, 2)) - upkeep);
  const pvS = near(sort * s);
  const each = avoid.map((x, i) => near(x * at(f, i)));
  const pvA = total(each);
  const step5 = 50_000;
  const priceS = Math.round((pvS * rng.pick([0.4, 0.5, 0.6, 0.7])) / step5) * step5;
  const priceA = Math.round((pvA * rng.pick([0.5, 0.6, 0.7, 0.8, 0.9])) / step5) * step5;
  const [wS, wA] = [pvS - priceS, pvA - priceA];
  const diff = Math.abs(wS - wA);
  if (!clean(sort, wS, wA, diff, ...avoid) || diff < 0.06 * Math.max(wS, wA)) return null;
  const pick = wA > wS;
  return {
    prompt: {
      text: `${c.firm} makes ${c.many}. Its faults are ${c.fault}. Those found in the works cost ${inr(inside)} a year, those found by buyers ${inr(outside)}. Tests done so far cost the same in every plan.\n\n- **Plan S (sort out):** ${c.camera}, for ${inr(priceS)} today and ${inr(care)} a year for its operator and power.\n- **Plan A (avoid):** ${c.mould}, for ${inr(priceA)} today and ${inr(upkeep)} a year for its upkeep. It takes two years until the people have mastered it.\n\nThe table shows what faults would cost with each plan. Both would last ${N} years and then have no value. Money costs ${r}%. The bank will pay for one plan now, and there is no room for a second one within the ${N} years.\n\nThe works manager says: “With plan S, internal failures even rise. So it is the wrong plan.”\n\n(a) Find the net saving of plan S in a year and what the plan adds in money of today.\n(b) Do the same for plan A.\n(c) Is the works manager’s reason a good one?\n(d) Advise the firm. ${c.soft}`,
      tables: [
        { caption: 'Yearly cost of faults with each plan (₹)', head: ['Year', 'S: in the works', 'S: at buyers', 'A: in the works', 'A: at buyers'], rows: ['Year 1', 'Year 2', 'Years 3 to 5, each'].map((y, i) => [y, num(sortIn), num(sortOut), num(at(inY, i)), num(at(outY, i))]) },
        { caption: `Factors at ${r}%`, head: ['Year', 'Factor', 'Sum so far'], rows: f.map((x, i) => [String(i + 1), f3(x), f3(Math.round(total(f.slice(0, i + 1)) * 1000) / 1000)]) },
      ],
    },
    conventions: ['Savings and yearly costs fall at the end of each year. Round each worth of today to whole rupees. Ignore tax.'],
    checkpoints: [
      amount('sort', 'Plan S: net saving in a year', sort, 'Cost of faults now, less cost of faults with the plan, less its yearly cost.'),
      amount('wS', 'Plan S: added in money of today', wS, 'Yearly saving × sum of the factors, less the price.', (own) => near((own.sort ?? 0) * s) - priceS, 0.002),
      amount('a1', 'Plan A: net saving in year 1', at(avoid, 0), 'Use the first line of the table, and take off the upkeep.'),
      amount('a3', 'Plan A: net saving in each of the years 3 to 5', at(avoid, 2), 'Use the last line of the table, and take off the upkeep.'),
      amount('wA', 'Plan A: added in money of today', wA, 'Each year with its own factor, less the price.', (own) => near((own.a1 ?? 0) * at(f, 0)) + at(each, 1) + [2, 3, 4].reduce((a, i) => a + near((own.a3 ?? 0) * at(f, i)), 0) - priceA, 0.002),
    ],
    answer: [
      {
        text: '**(a) Plan S**',
        tables: [statement('Plan S: saving in a year (₹)', ['Now', 'Plan S'], [['Faults found in the works', inside, sortIn], ['Faults found by buyers', outside, sortOut], ['Operator and power', null, care], ['**Total**', inside + outside, sortIn + sortOut + care]])],
      },
      { text: `Net saving: ${num(inside + outside)} − ${num(sortIn + sortOut + care)} = **${inr(sort)}** a year.\nWorth today: ${num(sort)} × ${f3(s)} = ${inr(pvS)}. Less price ${inr(priceS)}: plan S adds **${inr(wS)}**.` },
      {
        text: '**(b) Plan A**',
        tables: [{ caption: 'Plan A over five years (₹)', head: ['Year', 'Faults cost', 'Net saving', 'Factor', 'Today'], rows: [...avoid.map((x, i) => [String(i + 1), num(at(inY, Math.min(i, 2)) + at(outY, Math.min(i, 2))), num(x), f3(at(f, i)), num(at(each, i))]), ['**Sum**', '', '', '', `**${num(pvA)}**`]] }],
      },
      { text: `Net saving of a year = ${num(inside + outside)} − cost of faults − ${num(upkeep)}. Less price ${inr(priceA)}: plan A adds **${inr(wA)}**.` },
      { text: `**(c) The works manager’s reason**\nIt is not a good one. With plan S, internal failures do rise, by ${inr(sortIn - inside)}, because faults are caught that would have gone out. But failures at buyers fall by ${inr(outside - sortOut)}. What counts is the total. The right point behind the remark is another one: plan S does not avoid a single one of the ${c.fault}. Material and work go into goods that are thrown away or repaired.` },
      {
        text: [
          '**(d) Advice**',
          pick
            ? `**Take plan A.** It adds ${inr(diff)} more than plan S, although its savings start slowly. After year ${N}, the people will still know how to work without the fault.`
            : `**Take plan S.** It adds ${inr(diff)} more than plan A. Its savings come from the first year, while plan A needs two years to reach its full saving${priceA > priceS ? ' and costs more at the start' : ''}.`,
          pick
            ? `**The risk lies in the first two years.** ${c.soft} In year 1, faults at buyers still cost ${inr(at(outY, 0))}. The firm should train its people before the start and check more by hand in these years, if a small sum for it can be found. The lead of ${inr(diff)} shows how much this may cost in money of today.`
            : `**It also fits the case.** ${c.soft} With plan S, few faults get out from the first year on. But the cause stays. The firm should use the findings of the test to look for it, so that plan A or something cheaper can follow when the ${N} years are over.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Plan S saves ${inr(sort)} a year, with all three lines counted`),
      step(1, `Plan S adds ${inr(wS)} in money of today`),
      step(1, 'Net savings of plan A year by year, after its upkeep'),
      step(1, `Each year with its own factor; plan A adds ${inr(wA)}`),
      step(1, 'Reason refuted: internal failures rise, but the total falls'),
      step(1, `Clear advice for plan ${pick ? 'A' : 'S'}, better by ${inr(diff)}`),
      step(1, pick ? 'The slow start and the buyers of the case, with a way to bridge the first years' : 'The buyers of the case, and the cause that plan S leaves in place'),
    ],
    watch: [
      'Plan S has equal savings, so the sum of the factors will do. Plan A needs a factor for each year.',
      'The cost of faults with a plan is not the saving. Take it off the cost of today.',
      'A rise in internal failures is no loss if external ones fall by more.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const now = g(/works cost ₹ ([\d,]+)/) + g(/by buyers ₹ ([\d,]+)/);
  const [pS, cS] = [g(/Plan S[^₹]*₹ ([\d,]+) today/), g(/today and ₹ ([\d,]+) a year for its operator/)];
  const [pA, cA] = [g(/Plan A[^₹]*₹ ([\d,]+) today/), g(/today and ₹ ([\d,]+) a year for its upkeep/)];
  const rows = rowsOf(s);
  const f = rowsOf(s, 1).map((r) => at(r, 0));
  const row = (i: number) => at(rows, Math.min(i, 2));
  const net = (a: number, b: number, own: number) => (i: number) => now - at(row(i), a) - at(row(i), b) - own;
  const [sS, sA] = [net(0, 1, cS), net(2, 3, cA)];
  const wS = near(sS(0) * at(rowsOf(s, 1), 4)[1]!) - pS;
  const wA = f.reduce((a, x, i) => a + near(sA(i) * x), 0) - pA;
  return (s.answer[5]?.text ?? '').includes(wA > wS ? '**Take plan A.**' : '**Take plan S.**') && agrees(s, { sort: sS(0), wS, a1: sA(0), a3: sA(2), wA });
}

export const plansUnit = unitsFor('K06')(2, 'Sort out faults or avoid them', 'What two quality plans add over five years, a manager’s reason to be judged, and advice', { build: patient(build, 80), verify });
