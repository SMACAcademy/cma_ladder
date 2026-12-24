/** T10.d2: an order that is behind its plan: the gap, the rate needed, the load of the narrowest work centre, and the cost of catching up. */
import { table } from '@/content/rich';
import { loadOf, progressOf } from '@/engine/operations/planning';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, pickFirm, step, unitsFor } from './kit';
import { grab, plainCheck, rowsOf, rupeeCheck } from './T16.kit';

const CASES = [
  { goods: 'stools', centre: 'paint shop', others: ['Shelves', 'Trays'] },
  { goods: 'lamps', centre: 'soldering bench', others: ['Bells', 'Torches'] },
  { goods: 'school bags', centre: 'eyelet machine', others: ['Belts', 'Purses'] },
  { goods: 'brass taps', centre: 'polishing shop', others: ['Handles', 'Hooks'] },
  { goods: 'steel boxes', centre: 'press', others: ['Lids', 'Plates'] },
] as const;

function build(rng: Rng): DeskSheet | null {
  const x = rng.pick(CASES);
  const daily = rng.step(20, 60, 5);
  const days = rng.pick([20, 24, 25]);
  const gone = rng.int(7, days - 8);
  const left = days - gone;
  const more = rng.int(2, 10);
  const made = daily * gone - more * left;
  const p = progressOf(daily * days, days, gone, made);
  if (made < daily * gone * 0.6 || p.rate > daily * 1.4) return null;
  const minutes = rng.int(4, 8);
  const own = { units: p.rate * 6, minutes, setup: rng.step(20, 60, 10) };
  const first = { units: rng.step(50, 200, 10), minutes: rng.int(3, 8), setup: rng.step(20, 60, 10) };
  // The third order fills the week up to a whole number of hours beyond the capacity.
  const over = rng.int(3, 12);
  const free = (48 + over) * 60 - loadOf([own, first]);
  const each = rng.int(3, 8);
  const units = Math.floor((free - 20) / each / 10) * 10;
  if (units < 40 || units > 400) return null;
  const others = [first, { units, minutes: each, setup: free - units * each }];
  const orders = [own, ...others];
  const load = loadOf(orders);
  const capacity = 48;
  const extra = load / 60 - capacity;
  const [rate, away] = [rng.step(240, 480, 20), rng.step(12, 40, 2)];
    const overtime = extra * rate;
  const outUnits = (extra * 60) / minutes;
  if (!Number.isInteger(outUnits) || outUnits >= own.units) return null;
  const outside = outUnits * away;
  if (Math.abs(outside - overtime) < 100) return null;
  const cheaper = Math.min(outside, overtime);
  const names = [`${x.goods.charAt(0).toUpperCase()}${x.goods.slice(1)}`, ...x.others];
  return {
    prompt: {
      text: `${pickFirm(rng)} has an order for ${num(daily * days)} ${x.goods}, planned evenly over ${days} working days. After ${gone} days, ${num(made)} are ready. A week has 6 working days of 8 hours.\n\nThe ${x.centre} is the narrowest work centre. Next week it has to do six days’ output of the ${x.goods} at the new rate found in (b), and the two other orders of the table.\n\n(a) By how many ${x.goods} is the order behind its plan?\n(b) How many have to be made each day from now on, so that the order is ready in time?\n(c) How many hours of work does the ${x.centre} have next week, and how many are too many?\n(d) The hours that are too many can be worked in overtime at ${inr(rate)} an hour. Or ${x.goods} can be given to a workshop that does this step for ${inr(away)} each. Which costs less, and how much is it?\n(e) Name two things to be checked before the choice in (d) is carried out.`,
      tables: [table(['Order', 'Units next week', 'Minutes a unit', 'Set-up (minutes)'], [[names[0] as string, 'see (b)', String(minutes), String(own.setup)], ...others.map((o, i) => [names[i + 1] as string, String(o.units), String(o.minutes), String(o.setup)])], `Work for the ${x.centre}`)],
    },
    conventions: ['Each order is set up once in the week.', `If ${x.goods} are given out, the set-up in the works stays the same.`],
    checkpoints: [
      plainCheck('gap', `Behind the plan (${x.goods})`, p.behind, 'How many should be ready after these days?'),
      plainCheck('rate', `${names[0]} a day from now on`, p.rate, 'Spread what is still missing for the whole order over the days that are left.', (o) => daily + (o.gap ?? 0) / left),
      plainCheck('hours', `Hours of work of the ${x.centre}`, load / 60, 'Six days at the new rate, two other orders, and three set-ups.', (o) => ((o.rate ?? 0) * 6 * minutes + own.setup + loadOf(others)) / 60, 0.1),
      plainCheck('extra', 'Hours that are too many', extra, 'What is the capacity of a week?', (o) => (o.hours ?? 0) - capacity, 0.1),
      rupeeCheck('cost', 'Cost of the cheaper way', cheaper, 'How many units does the workshop have to take over for these hours?', (o) => (o.extra ?? 0) * Math.min(rate, (60 / minutes) * away)),
    ],
    answer: [
      { text: `**(a) The gap**\nPlan: ${num(daily * days)} ÷ ${days} = ${daily} a day. After ${gone} days, ${gone} × ${daily} = ${num(p.due)} are due.\n${num(p.due)} − ${num(made)} = **${num(p.behind)} ${x.goods} behind**.` },
      { text: `**(b) The new rate**\n(${num(daily * days)} − ${num(made)}) ÷ (${days} − ${gone}) = ${num(daily * days - made)} ÷ ${left} = **${p.rate} a day**` },
      {
        text: `**(c) Load of the ${x.centre}**`,
        tables: [table(['Order', 'Units', 'Running time', 'Set-up', 'Minutes'], [
          ...orders.map((o, i) => [names[i] as string, String(o.units), `${o.units} × ${o.minutes} = ${num(o.units * o.minutes)}`, String(o.setup), num(loadOf([o]))]),
          ['**Total**', '', '', '', `**${num(load)}**`],
        ])],
      },
      { text: `${num(load)} ÷ 60 = **${load / 60} hours**. Capacity: 6 × 8 = ${capacity} hours. So **${extra} hours** are too many, and the load is ${Math.round((1000 * load) / 60 / capacity) / 10}%.` },
      { text: `**(d) Overtime or workshop**\nOvertime: ${extra} × ${inr(rate)} = ${inr(overtime)}.\nWorkshop: ${extra} hours are ${extra} × 60 ÷ ${minutes} = ${num(outUnits)} ${x.goods}, at ${inr(away)} each: ${inr(outside)}.\n**${outside < overtime ? 'The workshop' : 'Overtime'} costs less: ${inr(cheaper)}.**` },
      { text: `**(e) Before the choice is carried out**\nAny two of these:\n- Can the workshop deliver the right quality, and by the day needed?\n- Are people willing and allowed to work ${extra} more hours in the week?\n- Do the parts for the higher rate arrive in time?\n- Why did the order fall behind? If the cause is still there, the gap will open again.\n- Can another order wait a week, so that neither way is needed?` },
    ],
    guide: [
      step(1, `Units due after ${gone} days, and a gap of ${num(p.behind)}`),
      step(1, `New rate of ${p.rate} a day over the ${left} days left`),
      step(1, `Running times of the three orders, with ${num(own.units)} ${x.goods} for the week`),
      step(1, `Set-ups added: ${load / 60} hours of work`),
      step(1, `Capacity of ${capacity} hours, and ${extra} hours too many`),
      step(1, `Overtime ${inr(overtime)} against ${inr(outside)} for the workshop, and the choice`),
      step(1, 'Two sensible checks, such as quality, dates, consent, parts or the cause of the delay'),
    ],
    watch: [
      'The gap is measured against what is due by now, and not against the whole order.',
      'For the new rate, divide by the days that are left.',
      'Do not forget the set-ups when you add up the hours.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [total, days, gone, made] = [grab(s, /for ([\d,]+) /), grab(s, /over (\d+) working/), grab(s, /After (\d+) days/), grab(s, /days, ([\d,]+) are ready/)];
  const gap = (gone / days) * total - made;
  const rate = (total - made) / (days - gone);
  const minutes = rowsOf(s).reduce((a, { x: [units = 0, each = 0, setup = 0] }, i) => a + (i === 0 ? rate * 6 : units) * each + setup, 0);
  const extra = minutes / 60 - 48;
  const own = rowsOf(s)[0]?.x[1] ?? NaN;
  const cost = Math.min(extra * grab(s, /overtime at ₹ ([\d,]+)/), ((extra * 60) / own) * grab(s, /step for ₹ ([\d,]+)/));
  return agrees(s, { gap, rate, hours: minutes / 60, extra, cost });
}

export const progressUnit = unitsFor('T10')(2, 'An order that is behind its plan', 'The gap, the new daily rate, the load of the narrowest work centre, and the cheaper way to catch up', { build, verify });
