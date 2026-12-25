/** K32.d3: the accounts of a month worked back from its variances, and a price fixed by the state judged with them. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, agrees, apart, at, grab, inr, num, nums, pickFirm, pickMonth, rate as money, rupeeCheck, statement, step, unitsFor, way } from './K27.kit';
import type { Checkpoint } from '../types';

const unitOf = unitsFor('K32');
const GOODS = [['school shoes', 'pair'], ['exercise books', 'pack'], ['kerosene lamps', 'lamp'], ['seed bags', 'bag'], ['cooking pots', 'pot']] as const;
const unitsCheck = (value: number, look: string): Checkpoint => ({ id: 'units', label: 'Units made and sold', unit: 'units', value, tolerance: 0, look });

function build(rng: Rng): DeskSheet | null {
  const [goods, one] = rng.pick(GOODS);
  const [kg, kgRate, h, wage] = [rng.int(2, 4), rng.step(30, 60, 5), rng.int(2, 3), rng.step(50, 90, 10)];
  const fixed = rng.step(40, 100, 10);
  const cost = kg * kgRate + h * wage + fixed;
  const margin = rng.step(40, 100, 10);
  const planned = rng.step(1500, 4000, 100);
  const units = planned + rng.pick([-1, 1]) * rng.step(100, 400, 50);
  const [waste, slow] = [rng.step(100, 500, 20), rng.step(200, 700, 20)];
  const [dearer, cheaper] = [rng.pick([1, 2, 3]), rng.pick([2, 3, 4, 5])];
  const [used, worked] = [units * kg + waste, units * h + slow];
  const v = {
    volume: (units - planned) * margin, price: -used * dearer, usage: -waste * kgRate,
    rate: worked * cheaper, pace: -slow * wage, spending: -rng.step(4000, 20_000, 1000), fixedVolume: (units - planned) * fixed,
  };
  const paid = { material: used * (kgRate + dearer), wages: worked * (wage - cheaper), fixed: planned * fixed - v.spending };
  const total = paid.material + paid.wages + paid.fixed;
  const profit = units * (cost + margin) - total;
  // What a unit costs if experienced people work at the standard: only the dearer material and the overheads are left.
  const settled = (units * cost + units * kg * dearer - v.spending - v.fixedVolume) / units;
  const now = total / units;
  // Either a well-run month would bring the cost below the fixed price, or not even that is enough, and the dearer material is the reason.
  const enough = rng.bool();
  const extra = kg * dearer;
  const fixedPrice = enough ? Math.ceil(settled + (now - settled) * rng.pick([0.4, 0.5, 0.6])) : Math.floor(settled - extra * rng.pick([0.3, 0.5, 0.7]));
  const short = Math.abs(settled - fixedPrice);
  if (profit < 10_000 || now - settled < 6 || fixedPrice >= now - 1.5 || short < 0.5 || (!enough && short > extra - 0.5) || fixedPrice <= kg * (kgRate + dearer) + h * wage + 5 || !apart(v.price, v.usage, v.rate, v.pace, v.spending) || -v.pace <= v.rate) return null;
  const lost = -(v.usage + v.pace + v.rate);
  const x = (n: number) => money(n);

  return {
    prompt: {
      text: `A computer of ${pickFirm(rng)}, a maker of ${goods}, broke down. The accounts of ${pickMonth(rng)} are lost, and only the standard cost card and the report on variances are left. The plan was to make and sell ${num(planned)} units. All units were sold at the standard price, and no stock of any kind was kept. In this month many new operators were taken on.\n\nFrom next month the state fixes the price at ${inr(fixedPrice)} a ${one}.\n\n(a) How many units were made and sold?\n(b) Work back to the actual cost of materials, wages and fixed overheads.\n(c) Draw up the account of the month.\n(d) Can the firm live with the fixed price? Base your advice on the cost of a ${one} in this month and on the variances.`,
      tables: [
        {
          caption: `Standard cost card of a ${one}`,
          head: ['Item', 'Standard', 'Amount'],
          rows: [['Material', `${kg} kg at ${inr(kgRate)}`, inr(kg * kgRate)], ['Labour', `${h} hours at ${inr(wage)}`, inr(h * wage)], ['Fixed overheads', `on ${num(planned)} units`, inr(fixed)], ['Profit', 'as planned', inr(margin)], ['Selling price', 'as planned', inr(cost + margin)]],
        },
        {
          caption: 'Report on variances',
          head: ['Variance', 'Amount'],
          rows: [['Sales margin volume', way(v.volume)], ['Material price', way(v.price)], ['Material usage', way(v.usage)], ['Labour rate', way(v.rate)], ['Labour efficiency', way(v.pace)], ['Fixed overhead expenditure', way(v.spending)], ['Fixed overhead volume', way(v.fixedVolume)]],
        },
      ],
    },
    conventions: ['Material was bought as needed, so all that was bought was used.', AMOUNT_ONLY],
    checkpoints: [
      unitsCheck(units, 'Sales margin volume variance ÷ profit a unit shows how far the units were from the plan.'),
      rupeeCheck('material', 'Actual cost of materials', paid.material, 'Standard cost of the units made, with both material variances.', (own) => (own.units ?? 0) * kg * kgRate - v.price - v.usage),
      rupeeCheck('wages', 'Actual wages', paid.wages, 'Standard wages of the units made, with both labour variances.', (own) => (own.units ?? 0) * h * wage - v.rate - v.pace),
      rupeeCheck('fixed', 'Actual fixed overheads', paid.fixed, 'Start from the budgeted sum. One variance is enough.'),
      rupeeCheck('profit', 'Actual profit', profit, 'Sales less the three costs.', (own) => (own.units ?? 0) * (cost + margin) - (own.material ?? 0) - (own.wages ?? 0) - (own.fixed ?? 0)),
    ],
    answer: [
      {
        text: `**(a) Units**\n${inr(Math.abs(v.volume))} ÷ ${inr(margin)} = ${num(Math.abs(units - planned))} units ${units > planned ? 'more' : 'fewer'} than planned: ${num(planned)} ${units > planned ? '+' : '−'} ${num(Math.abs(units - planned))} = ${num(units)}.\nCheck: the fixed overhead volume variance gives the same, ${inr(Math.abs(v.fixedVolume))} ÷ ${inr(fixed)} = ${num(Math.abs(units - planned))}.`,
      },
      {
        text: `**(b) Actual costs**\nFrom standard to actual cost, an adverse variance is added and a favourable one is taken off.\nMaterials: ${num(units)} × ${inr(kg * kgRate)} = ${inr(units * kg * kgRate)}; + ${inr(-v.price)} + ${inr(-v.usage)} = ${inr(paid.material)}.\nWages: ${num(units)} × ${inr(h * wage)} = ${inr(units * h * wage)}; − ${inr(v.rate)} + ${inr(-v.pace)} = ${inr(paid.wages)}.\nFixed overheads: ${num(planned)} × ${inr(fixed)} = ${inr(planned * fixed)}; + ${inr(-v.spending)} = ${inr(paid.fixed)}. The volume variance is not used here, as it changes nothing that was spent.`,
      },
      {
        text: '**(c) Account of the month**',
        tables: [
          statement('Sales, costs and profit (₹)', ['Amount'], [
            [`Sales: ${num(units)} × ${num(cost + margin)}`, units * (cost + margin)],
            ['Less: materials', paid.material],
            ['Less: wages', paid.wages],
            ['Less: fixed overheads', paid.fixed],
            ['**Profit**', profit],
          ]),
        ],
      },
      { text: `Check from the budget: ${inr(planned * margin)} and all seven variances also lead to ${inr(profit)}.` },
      {
        text: [
          '**(d) The fixed price**',
          enough ? '**At this month’s cost, no. If the new operators reach the standard, yes, but narrowly.**' : '**No. At this price even a well-run month would end with a loss, although a small one.**',
          `- A ${one} cost ${inr(total)} ÷ ${num(units)} = ${x(now)} in this month. At ${inr(fixedPrice)} the firm would lose ${x(now - fixedPrice)} on each.`,
          `- The new operators were cheaper by ${inr(v.rate)}. But waste of ${inr(-v.usage)} and slow work of ${inr(-v.pace)} may well come from them. The net cost is ${inr(lost)}, or ${x(lost / units)} a ${one}.`,
          `- With operators who work at the standard and are paid the standard rate, a ${one} would cost about ${x(settled)}, even with the dearer material. ${enough ? `This leaves ${x(short)} at the fixed price` : `This is still ${x(short)} more than the fixed price`}.`,
          `- **So:** train the new operators, or put experienced ones beside them, before anything else. Then ask the buyer for better offers, and look into the fixed overheads, which were ${inr(-v.spending)} above the budget.`,
          enough
            ? '- If the state is asked for a better price, show it the cost of a well-run month, and not of this one. Waste is no reason for a higher price, but dearer material is.'
            : `- **Ask the state for a higher price as well.** Show it the cost of a well-run month, and not of this one. Waste is no reason, but dearer material is: ${kg} kg × ${inr(dearer)} = ${inr(extra)} a ${one}, more than the ${x(short)} that ${short === 1 ? 'is' : 'are'} missing.`,
          ...(enough ? [] : [`- **Do not stop at once.** In a well-run month the price still covers material and wages, ${inr(kg * (kgRate + dearer) + h * wage)} a ${one}, and a part of the fixed overheads.`]),
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `${num(units)} units from the sales margin volume variance`),
      step(1, `Materials of ${inr(paid.material)}`),
      step(1, `Wages of ${inr(paid.wages)}`),
      step(1, `Fixed overheads of ${inr(paid.fixed)}, without the volume variance`),
      step(1, `Account with a profit of ${inr(profit)}`),
      step(0.5, `Cost of ${x(now)} a ${one} against the price of ${inr(fixedPrice)}`),
      step(0.5, 'The new operators linked with rate, usage and efficiency'),
      step(1, enough ? 'Clear advice: the price can be borne only if usage and pace reach the standard' : 'Clear advice: the price is too low even if usage and pace reach the standard, because of the dearer material'),
    ],
    watch: [
      'Find the units first. No actual cost can be worked back without them.',
      'Here you go from standard to actual cost, so adverse variances are added to the cost.',
      'The fixed overhead volume variance changes what is absorbed, and not what was spent.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [kg = NaN, kgRate = NaN] = nums(s, 0, 0, 1);
  const [h = NaN, wage = NaN] = nums(s, 0, 1, 1);
  const [fixed, margin, price] = [2, 3, 4].map((r) => at(s, 0, r, 2)) as [number, number, number];
  const planned = grab(s, /make and sell ([\d,]+) units/);
  const v = [0, 1, 2, 3, 4, 5, 6].map((r) => at(s, 1, r, 1) * (s.prompt.tables![1]!.rows[r]![1]!.includes('favourable') ? 1 : -1)) as [number, number, number, number, number, number, number];
  const units = planned + v[0] / margin;
  if (units !== planned + v[6] / fixed) return false;
  const material = units * kg * kgRate - v[1] - v[2];
  const wages = units * h * wage - v[3] - v[4];
  const profit = planned * margin + v.reduce((a, b) => a + b, 0);
  const state = grab(s, /fixes the price at ₹ ([\d,]+) a/);
  // The fixed price lies below this month's cost
  if (state >= (units * price - profit) / units) return false;
  // The advice follows from the cost of a well-run month: standard use and pace, the material price and the overheads as they are.
  const dear = -v[1] / (units * kg - v[2] / kgRate);
  const well = kg * (kgRate + dear) + h * wage + (planned * fixed - v[5]) / units;
  if (s.answer.some((a) => a.text.includes('**No. At this price even a well-run month')) !== well > state) return false;
  return agrees(s, { units, material, wages, fixed: planned * fixed - v[5], profit });
}
export const backUnit = unitOf(3, 'Lost accounts, and a price fixed by the state', 'Units, costs and profit worked back from seven variances, and advice on a price below this month’s cost', { build, verify });
