/** V06.d2: a bypass without toll. Gains of old and new trips, accidents, lost harvest and upkeep, a trap of double counting, and advice. */
import type { Rng } from '@/generators/rng';
import { annuityFactor } from '@/engine/finance/investment';
import { roadGain } from '@/engine/investment/social';
import type { DeskSheet } from '../types';
import { factorText, grab, signed } from '../P11/finance.kit';
import { amount, near, patient } from '../P16/K16.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const LAKH = 1_00_000;
const TOWNS = [
  { town: 'Chandanpur', what: 'a bypass', who: 'shops and flats near the old main road' }, { town: 'Belgaon Road', what: 'a bridge over the railway', who: 'flats on both sides of the line' }, { town: 'Suryagarh', what: 'a ring road', who: 'land along the ring road' },
  { town: 'Neelampur', what: 'a tunnel under the hill', who: 'houses behind the hill' }, { town: 'Tarakeshwar Ghat', what: 'a river bridge', who: 'land on the far bank' }, { town: 'Phulwari', what: 'a straight road to the port', who: 'plots along the road' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(TOWNS);
  const [s, years] = [rng.pick([8, 9, 10]), rng.pick([20, 25, 30])];
  const f = annuityFactor(s, years, 3);
  const old = rng.step(400, 1200, 50) * 1000;
  const extra = Math.round((old * rng.pick([0.1, 0.15, 0.2, 0.25, 0.3])) / 10_000) * 10_000;
  const running = [rng.step(60, 110, 5), 0] as [number, number];
  running[1] = running[0] - rng.step(5, 25, 5);
  const minutes = [rng.step(35, 60, 5), 0] as [number, number];
  minutes[1] = minutes[0] - rng.pick([10, 15, 20]);
  const hour = rng.pick([60, 90, 120]);
  const time = (m: number) => (m * hour) / 60;
  const [before, after] = [running[0] + time(minutes[0]), running[1] + time(minutes[1])];
  const accidents = rng.step(10, 60, 5) * LAKH;
  const harvest = rng.step(6, 40, 2) * LAKH;
  const upkeep = rng.step(10, 40, 5) * LAKH;
  const [oldGain, newGain] = [(before - after) * old, ((before - after) * extra) / 2];
  if (Math.abs(oldGain + newGain - roadGain(before, after, old, extra)) > 1e-6) return null;
  const net = oldGain + newGain + accidents - harvest - upkeep;
  const outlay = Math.round((net * f * rng.pick([0.75, 0.85, 0.92, 1.08, 1.15])) / (50 * LAKH)) * 50 * LAKH;
  const npv = near(net * f - outlay);
  const land = Math.round((net * rng.pick([2, 2.5, 3])) / (50 * LAKH)) * 50 * LAKH;
  // With the double count, a poor project would look good.
  if (net <= 0 || Math.abs(npv) < 60 * LAKH || (npv < 0 && npv + land <= 0)) return null;
  const need = near(outlay / f);
  if (!clean(oldGain, newGain, net, Math.abs(npv), need)) return null;
  const good = npv > 0;
  return {
    prompt: {
      text: `The State plans ${c.what} at ${c.town}. There will be no toll. Without it, ${num(old)} trips a year would be made on the old way. With it, there would be ${num(old + extra)}. The table shows what a trip costs, without taxes. An hour of travel time is valued at ${inr(hour)}.\n\nThe new link costs ${inr(outlay)} now and lasts for ${years} years. Its upkeep costs ${inr(upkeep)} a year. Fewer accidents save society ${inr(accidents)} a year. Farmland is lost for good, with a harvest worth ${inr(harvest)} a year after all costs of growing it. The State will pay the farmers ${inr(harvest)} a year for this.\n\n(a) Find the yearly gain of the trips that would be made in any case, and of the new trips.\n(b) Draw up the yearly statement for society. Say what you do with the payment to the farmers.\n(c) Find the social net present value.\n(d) A member of the assembly says: “You forgot that ${c.who} will be worth ${inr(land)} more, because people can travel faster.” Should this sum be added?\n(e) What do you advise? Compare the yearly net benefit with the one that is needed to break even.`,
      tables: [{ caption: 'One trip', head: ['Item', 'Old way', 'New link'], rows: [['Fuel and wear (₹)', num(running[0]), num(running[1])], ['Travel time (minutes)', num(minutes[0]), num(minutes[1])]] }],
    },
    conventions: [`Social rate of discount: ${s}%. Annuity factor for ${years} years: ${factorText(f)}. Yearly figures come at the end of each year.`, 'The number of trips rises in a straight line as the cost of a trip falls. Work to the nearest rupee.'],
    checkpoints: [
      amount('old', 'Yearly gain of trips made in any case', oldGain, 'Cost of a trip = fuel and wear + time. The full fall counts.'),
      amount('fresh', 'Yearly gain of the new trips', newGain, 'These people did not find the trip worth the old cost. On the average they gain half of the fall.'),
      amount('net', 'Yearly net benefit for society', net, 'Add the accidents saved. Take off the harvest and the upkeep.', (o) => (o.old ?? 0) + (o.fresh ?? 0) + accidents - harvest - upkeep),
      amount('npv', 'Size of the social net present value (without sign)', Math.abs(npv), 'Yearly net benefit × annuity factor − outlay.', (o) => Math.abs(near((o.net ?? 0) * f - outlay))),
      amount('need', 'Yearly net benefit that is needed to break even', need, 'Spread the outlay over the years with the annuity factor.'),
    ],
    answer: [
      { text: `**(a) Gain of the travellers**\nCost of a trip on the old way: ${running[0]} + ${minutes[0]} ÷ 60 × ${hour} = ${inr(before)}. On the new link: ${running[1]} + ${minutes[1]} ÷ 60 × ${hour} = ${inr(after)}. The fall is ${inr(before - after)}.\n- Trips made in any case: ${num(old)} × ${before - after} = **${inr(oldGain)}**\n- New trips: ${num(extra)} × ${before - after} ÷ 2 = **${inr(newGain)}**\nThe new trips gain half of the fall on the average, as the first of them were nearly worth the old cost and the last are just worth the new one.` },
      {
        text: '**(b) Yearly statement for society**',
        tables: [{ caption: 'Yearly net benefit (₹)', head: ['Item', 'Amount'], rows: [['Trips made in any case', num(oldGain)], ['New trips', num(newGain)], ['Accidents saved', num(accidents)], ['Harvest lost', `(${num(harvest)})`], ['Upkeep', `(${num(upkeep)})`], ['**Net benefit**', `**${num(net)}**`]] }],
      },
      { text: 'The payment to the farmers is a **transfer**. It moves their loss to the taxpayers. The lost harvest itself is the cost, and it is counted once.' },
      { text: `**(c) Social net present value**\n${num(net)} × ${factorText(f)} − ${num(outlay)} = **${signed(npv)}**.` },
      { text: `**(d) Higher prices of land and houses**\n**No.** Buyers pay more because they save time and fuel there. These savings are in the statement already. Adding ${inr(land)} would count them twice.${good ? '' : ` It would also turn the result round, from ${signed(npv)} to ${signed(npv + land)}, and make a poor project look good.`} The rise does tell who gains, so the State could ask these owners for a part of the cost.` },
      {
        text: `**(e) Advice**\nTo break even, the link needs ${num(outlay)} ÷ ${factorText(f)} = **${inr(need)}** a year. It brings ${inr(net)}.\n${good ? `**Build it.** The yearly net benefit may fall by ${inr(net - need)} before the project loses its worth.` : `**Do not build it in this form.** ${inr(need - net)} a year is missing. A cheaper route, or a start in some years when there is more traffic, may change this.`} Most of the gain hangs on the value of an hour and on the number of trips. Both should be checked before the decision.`,
      },
    ],
    guide: [
      step(1, `Fall in the cost of a trip of ${inr(before - after)}, with time valued`),
      step(1, `${inr(oldGain)} for old trips, and half of the fall for new ones: ${inr(newGain)}`),
      step(1, `Yearly net benefit of ${inr(net)}`),
      step(1, 'Payment to the farmers treated as a transfer, the harvest as the cost'),
      step(1, `Social net present value of ${signed(npv)}`),
      step(1, 'Rise in the price of land not added, with the reason'),
      step(1, `Advice ${good ? 'to build' : 'not to build in this form'}, with ${inr(need)} as the yearly sum needed`),
    ],
    watch: [
      'New trips do not gain the full fall in cost.',
      'Turn minutes into rupees with the value of an hour before you add them to the fuel.',
      'Time saved and dearer land are two views of one gain.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [run = [], min = []] = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map(Number));
  const [old, all, hour] = [grab(s, /it, ([\d,]+) trips a year/), grab(s, /there would be ([\d,]+)\./), grab(s, /valued at ₹ (\d+)\./)];
  const [outlay, upkeep, saved, harvest] = [grab(s, /link costs ₹ ([\d,]+) now/), grab(s, /upkeep costs ₹ ([\d,]+) a/), grab(s, /save society ₹ ([\d,]+) a/), grab(s, /harvest worth ₹ ([\d,]+) a/)];
  const f = Number(/years: (\d+\.\d{3})/.exec(s.conventions.join(' '))?.[1]);
  const fall = (run[0] ?? NaN) - (run[1] ?? NaN) + (((min[0] ?? NaN) - (min[1] ?? NaN)) * hour) / 60;
  const net = ((old + all) / 2) * fall + saved - harvest - upkeep;
  const npv = near(net * f - outlay);
  return (s.answer[5]?.text ?? '').includes(npv > 0 ? '**Build it.**' : '**Do not build it') && agrees(s, { old: old * fall, fresh: ((all - old) * fall) / 2, net, npv: Math.abs(npv), need: near(outlay / f) });
}

export const roadUnit = unitsFor('V06')(2, 'A new road without a toll', 'Gains of old and new trips, a yearly statement for society, a trap of double counting, and advice', { build: patient(build, 800), verify });
