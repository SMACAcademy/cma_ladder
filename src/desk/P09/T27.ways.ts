/** T27.d1: a record of breakdowns, what they cost now, with a service contract and with an own inspector, and the highest fee. */
import type { Rng } from '@/generators/rng';
import { pickShop, record, recordTable } from '@/generators/T/T27.shared';
import { short, wholeNumber } from '@/generators/T/T28.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, step, unitsFor } from './kit';
import { grab, rowsOf, rupeeCheck } from './T16.kit';

function build(rng: Rng): DeskSheet | null {
  const s = pickShop(rng);
  const r = record(rng);
  if (r === null || r.mean < 1.5) return null;
  const repair = rng.step(800, 3000, 100);
  const hours = rng.int(2, 6);
  const lost = rng.step(400, 1500, 100);
  const each = repair + hours * lost;
  const left = rng.int(3, 7) / 10;
  const own = rng.int(8, 13) / 10;
  if (own >= r.mean - 0.3) return null;
  const pay = 500 * Math.round(((r.mean - own) * each * (0.3 + 0.8 * rng.next())) / 500);
  const fee = 500 * Math.round(((r.mean - left) * each * (0.45 + 0.75 * rng.next())) / 500);
  const now = r.mean * each;
  const [withFee, withOwn] = [fee + left * each, pay + own * each];
  const top = (r.mean - left) * each;
  if (pay < 1000 || fee <= pay || ![now, withFee, withOwn, top].every(wholeNumber)) return null;
  const ways = [
    { cost: now, say: 'go on as now and repair after each breakdown', short: 'going on as now' },
    { cost: withFee, say: 'sign the contract', short: 'the contract' },
    { cost: withOwn, say: 'employ its own inspector', short: 'the own inspector' },
  ];
  const [best, second] = [...ways].sort((a, b) => a.cost - b.cost) as [(typeof ways)[number], (typeof ways)[number]];
  if (second.cost - best.cost < 0.04 * best.cost) return null;
  return {
    prompt: {
      text: `${s.where} repairs its ${s.many} only when they break down. The table shows its record of ${r.months} months. A repair costs ${inr(repair)}. The ${s.one} then stands still for ${hours} hours, and each hour costs ${inr(lost)} of lost contribution.\n\nA service firm offers a contract for ${inr(fee)} a month and expects the average number of breakdowns to fall to ${short(left)} a month. An inspector of its own would cost the firm ${inr(pay)} a month, and the average would then be ${short(own)} a month. In both cases the firm still bears the cost of these breakdowns.\n\n(a) What do breakdowns cost in a month on average at present?\n(b) Find the monthly cost with the contract and with the inspector. What do you advise?\n(c) Up to which monthly fee would the contract cost no more than going on as now?\n(d) Name one thing outside these figures that the firm should think of.`,
      tables: [recordTable(r)],
    },
    conventions: ['Take the record as a fair picture of the months to come.'],
    checkpoints: [
      rupeeCheck('each', 'Cost of one breakdown', each, 'The repair, and the contribution lost in all hours of standstill.', undefined, 0),
      rupeeCheck('now', 'Monthly cost of breakdowns at present', Math.round(now), 'All breakdowns of the record ÷ all months, times the cost of one.', (o) => r.mean * (o.each ?? 0), 1),
      rupeeCheck('contract', 'Monthly cost with the contract', Math.round(withFee), 'The fee and the breakdowns that remain.', (o) => fee + left * (o.each ?? 0), 1),
      rupeeCheck('inspector', 'Monthly cost with the inspector', Math.round(withOwn), 'The pay and the breakdowns that remain.', (o) => pay + own * (o.each ?? 0), 1),
      rupeeCheck('top', 'Highest fee for the contract', Math.round(top), 'What would the avoided breakdowns have cost?', (o) => (o.now ?? 0) - left * (o.each ?? 0), 1),
    ],
    answer: [
      { text: `**(a) At present**\nOne breakdown: ${inr(repair)} + ${hours} × ${inr(lost)} = ${inr(each)}.\nExpected number: (${r.times.map((n, x) => `${x} × ${n}`).slice(1).join(' + ')}) ÷ ${r.months} = ${r.all} ÷ ${r.months} = ${short(r.mean)} a month.\nCost: ${short(r.mean)} × ${inr(each)} = **${inr(Math.round(now))} a month**.` },
      {
        text: '**(b) The three ways**',
        tables: [{
          caption: 'Cost of a month (₹)',
          head: ['Way', 'Prevention', 'Breakdowns', 'Total'],
          rows: [
            ['Go on as now', 'Nil', inr(Math.round(now)), `**${inr(Math.round(now))}**`],
            ['Contract', inr(fee), `${short(left)} × ${inr(each)} = ${inr(Math.round(left * each))}`, `**${inr(Math.round(withFee))}**`],
            ['Own inspector', inr(pay), `${short(own)} × ${inr(each)} = ${inr(Math.round(own * each))}`, `**${inr(Math.round(withOwn))}**`],
          ],
        }],
      },
      { text: `The firm should **${best.say}**. This costs ${inr(Math.round(second.cost - best.cost))} a month less than ${second.short}, the next best way.` },
      { text: `**(c) Highest fee**\nThe contract avoids ${short(r.mean)} − ${short(left)} = ${short(r.mean - left)} ${short(r.mean - left) === '1' ? 'breakdown' : 'breakdowns'} a month. This would cost ${short(r.mean - left)} × ${inr(each)} = **${inr(Math.round(top))}**. This is the highest fee. The offer of ${inr(fee)} is ${fee < top ? 'below' : 'above'} it.` },
      { text: `**(d) Beyond the figures**\nThe averages after the change are estimates. The firm should ask the service firm for a promise on the number of breakdowns, or try each way for some months. It should also look at safety, at the harm to customers, and at whether the lost hours could be made up in spare time.` },
    ],
    guide: [
      step(1, `Cost of one breakdown, ${inr(each)}, with the lost contribution`),
      step(1, `Expected number of ${short(r.mean)} a month`),
      step(1, `Present cost of ${inr(Math.round(now))} a month`),
      step(1, `Contract ${inr(Math.round(withFee))} and inspector ${inr(Math.round(withOwn))} a month`),
      step(1, `Advice: to ${best.say}`),
      step(1, `Highest fee of ${inr(Math.round(top))}`),
      step(1, 'One sensible point beyond the figures'),
    ],
    watch: [
      'Months with no breakdown belong to the record. Divide by all months.',
      'Whoever prevents breakdowns, the ones that remain must still be paid for.',
      'The highest fee is worth the breakdowns that are avoided, not all of them.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const each = grab(s, /repair costs ₹ ([\d,]+)/) + grab(s, /still for (\d+) hours/) * grab(s, /each hour costs ₹ ([\d,]+)/);
  const [fee, pay] = [grab(s, /contract for ₹ ([\d,]+)/), grab(s, /cost the firm ₹ ([\d,]+)/)];
  const [left, own] = [grab(s, /to fall to ([\d.]+) a month/), grab(s, /would then be ([\d.]+) a month/)];
  const t = rowsOf(s).map((r) => r.x[0] as number);
  const now = (t.reduce((a, n, x) => a + n * x, 0) / t.reduce((a, n) => a + n, 0)) * each;
  const [contract, inspector] = [fee + left * each, pay + own * each];
  const low = Math.min(now, contract, inspector);
  const advice = low === now ? 'should **go on as now' : low === contract ? 'should **sign the contract' : 'should **employ its own inspector';
  return (s.answer[2]?.text.includes(advice) ?? false)
    && agrees(s, { each, now: Math.round(now), contract: Math.round(contract), inspector: Math.round(inspector), top: Math.round(now - left * each) });
}

export const waysUnit = unitsFor('T27')(1, 'Three ways of dealing with breakdowns', 'Expected cost from a record, a service contract against an own inspector, and the highest fee', { build, verify });
