/** R10.d1: a whole question. Swap, cap or collar for a given borrower: premiums as yearly rates, highest cost, costs at three rates, a payment, and advice under a limit. */
import { annuity, inBand } from '@/engine/markets/capsFloors';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { Checkpoint, DeskSheet } from '../types';
import { BANKS, CRORE, FIRMS, bps, crores, f4, firm } from './R08.kit';
import { amount, grab, near, patient, plainCheck } from './V01.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const IN_POINTS = ', in basis points (1.25% is 125)';
const LIMITS = ['Its bank will call the loan if interest eats up too much of the profit', 'Its prices are fixed by contract', 'Its owners have set this limit after a bad year', 'Its budget leaves no room beyond this'] as const;

function build(rng: Rng): DeskSheet | null {
  const who = rng.pick(FIRMS);
  const bank = rng.pick(BANKS);
  const sum = rng.int(3, 14) * 10 * CRORE;
  const years = rng.int(2, 4);
  const n = 2 * years;
  const i = rng.pick([3, 3.5, 4, 4.5]);
  const factor = roundTo(annuity(i, n), 4);
  const m = rng.int(12, 34) * 5;
  const swap = rng.int(146, 162) * 5;
  const cap = swap + rng.int(3, 9) * 5;
  const floor = swap - rng.int(8, 20) * 5;
  const capPrem = Math.round((sum * years * rng.int(18, 42)) / 1e4 / 1e5) * 1e5;
  const floorPrem = Math.round((capPrem * rng.int(45, 85)) / 100 / 1e5) * 1e5;
  const net = capPrem - floorPrem;
  const [capPart, colPart] = [capPrem / factor, net / factor];
  const rate = (part: number) => (near(part) * 20_000) / sum;
  const [pc, pk] = [Math.round(rate(capPart)), Math.round(rate(colPart))];
  if (![rate(capPart), rate(colPart)].every((x) => firm(x)) || !firm(capPart) || !firm(colPart) || pk < 3 || pc - pk < 8) return null;
  const top = { swap: swap + m, cap: cap + m + pc, collar: cap + m + pk } as const;
  const tight = rng.bool(0.4);
  const limit = Math.ceil((tight ? top.collar : top.cap) / 5) * 5 + (tight ? 0 : rng.int(0, 2) * 5);
  if (tight && (limit >= top.cap || limit < top.collar)) return null;
  const kind = rng.int(0, 2);
  const see = kind === 0 ? floor - rng.int(4, 20) * 5 : kind === 1 ? floor + rng.int(0, 10) * 5 : swap + rng.int(0, 14) * 5;
  const at = (r: number) => ({ swap: swap + m, cap: Math.min(r, cap) + m + pc, collar: inBand(r, floor, cap) + m + pk });
  const cost = at(see);
  const allowed = (['swap', 'cap', 'collar'] as const).filter((k) => top[k] <= limit).sort((x, y) => cost[x] - cost[y]);
  const best = allowed[0] as 'swap' | 'cap' | 'collar';
  if (allowed.length < 2 || cost[allowed[1] as 'swap'] - cost[best] < 6) return null;
  const days = rng.pick([181, 182, 183, 184]);
  const high = rng.bool();
  const ref = high ? cap + rng.int(6, 24) * 5 : floor - rng.int(6, 24) * 5;
  const pay = (sum * (high ? ref - cap : floor - ref) * days) / 3_650_000;
  if (!firm(pay)) return null;
  const turn = swap - pc;
  const words = { swap: 'make the swap', cap: 'buy the cap', collar: 'take the collar' } as const;
  const toBps = (part: number) => (part * 20_000) / sum;
  const checkpoints: Checkpoint[] = [
    amount('capPart', 'Premium of the cap, spread: part for each half-year', near(capPart), 'The premium is paid today. The parts are paid later.', undefined, 0.0002),
    amount('colPart', 'Net premium of the collar, spread: part for each half-year', near(colPart), 'What is paid for the cap, less what comes in for the floor.', undefined, 0.0002),
    plainCheck('capTop', `Highest cost of the loan with the cap, for a year${IN_POINTS}`, top.cap, 'Three items add up.', (own) => cap + m + toBps(own.capPart ?? 0), 1),
    plainCheck('colTop', `Highest cost of the loan with the collar, for a year${IN_POINTS}`, top.collar, 'The same three items, with the other premium.', (own) => cap + m + toBps(own.colPart ?? 0), 1),
    plainCheck('turn', `Reference rate below which the cap is cheaper than the swap${IN_POINTS}`, turn, 'Set both costs equal. Which item is the same on both sides?', (own) => swap - toBps(own.capPart ?? 0), 1),
    amount('pay', 'Payment under the collar for the first half-year', near(pay), 'Which of the two rights is used at this rate?', undefined, 0.0002),
  ];
  const rows = ([['Swap', 'swap'], ['Cap', 'cap'], ['Collar', 'collar']] as const).map(([name, k]) => ({ name, k }));
  const rates = [floor - 50, swap, cap + 50];
  const bad = rows.filter((r) => top[r.k] > limit).map((r) => r.name.toLowerCase());
  return {
    prompt: {
      text: `${who} has taken a loan of ${crores(sum)} for ${years} years at the reference rate + ${bps(m)}, with half-yearly interest. The loan stays at its full size. ${LIMITS[rng.int(0, 3)]}: the loan must never cost more than ${bps(limit)} a year, hedge included. ${bank} offers three tools for the whole time of the loan:\n- a swap in which ${who} pays ${bps(swap)} fixed;\n- a cap at ${bps(cap)} for a premium of ${inr(capPrem)}, paid at once;\n- a collar: this cap, and a floor at ${bps(floor)} that ${who} sells for ${inr(floorPrem)}, received at once.\n\n(a) Spread the premium of the cap and the net premium of the collar over the ${n} half-years as equal payments at the end of each, at ${toDecimals(i, 1)}% for a half-year. The annuity factor is ${f4(factor)}. By which yearly rate does each raise the cost of the loan?\n(b) Find the highest possible cost of the loan with each tool. Which tools keep to the limit?\n(c) Show the cost with each tool if the reference rate stays at ${bps(rates[0] as number)}, ${bps(rates[1] as number)} or ${bps(rates[2] as number)}. Below which reference rate is the cap cheaper than the swap?\n(d) ${who} expects the reference rate to be ${bps(see)} for most of the time. Advise it, with reasons.\n(e) Suppose it has taken the collar. For the first half-year of ${days} days the reference rate is set at ${bps(ref)}. What is paid, by whom and when? What would a zero-cost collar change in the offer?`,
    },
    conventions: [
      'The yearly rate of a premium is twice the rate for a half-year. Round payments to the nearest rupee and yearly rates to two decimal places, and go on with the rounded figures.',
      `In (e), interest is simple, for the exact number of days in a year of 365 days.`,
      'All tools have the sum, the dates and the reference rate of the loan.',
    ],
    checkpoints,
    answer: [
      {
        text: [
          '**(a) Premiums as yearly rates**',
          `Cap: ${inr(capPrem)} ÷ ${f4(factor)} = **${inr(near(capPart))}** each half-year. Of ${crores(sum)} this is ${toDecimals((near(capPart) / sum) * 100, 4)}%, or **${bps(pc)}** a year.`,
          `Collar: ${inr(capPrem)} − ${inr(floorPrem)} = ${inr(net)}. ${inr(net)} ÷ ${f4(factor)} = **${inr(near(colPart))}** each half-year, which is ${toDecimals((near(colPart) / sum) * 100, 4)}%, or **${bps(pk)}** a year.`,
        ].join('\n'),
      },
      {
        text: '**(b) Highest cost**',
        tables: [{
          head: ['Tool', 'Highest rate', 'Margin', 'Premium', 'Highest cost', `Limit of ${bps(limit)}`],
          rows: rows.map((r) => [r.name, bps(r.k === 'swap' ? swap : cap), bps(m), r.k === 'swap' ? '—' : bps(r.k === 'cap' ? pc : pk), `**${bps(top[r.k])}**`, top[r.k] <= limit ? 'kept' : 'broken']),
        }],
      },
      { text: `In basis points: ${num(top.cap)} with the cap and ${num(top.collar)} with the collar. ${bad.length > 0 ? `The **${bad.join(' and the ')}** drops out.` : 'All three tools keep to the limit.'} Without any hedge there would be no highest cost at all.` },
      {
        text: '**(c) Cost at three rates**',
        tables: [{
          caption: 'Cost of the loan a year, if the reference rate stays at',
          head: ['Tool', ...rates.map((r) => bps(r))],
          rows: rows.map((r) => [r.name, ...rates.map((x) => bps(at(x)[r.k]))]),
        }],
      },
      { text: `The margin is the same with both tools. The cap is cheaper if rate + ${bps(pc)} is less than ${bps(swap)}, so below ${bps(swap)} − ${bps(pc)} = ${bps(turn)}, or **${num(turn)}** basis points.` },
      {
        text: [
          `**(d) Advice**`,
          `At ${bps(see)} the loan would cost ${rows.map((r) => `${bps(cost[r.k])} with the ${r.name.toLowerCase()}`).join(', ')}.`,
          `**${who} should ${words[best]}.** ${bad.length > 0 ? `The ${bad.join(' and the ')} can break the limit, and the limit comes first. Among the others, the ${best} is the cheapest at the expected rate.` : `Every tool keeps to the limit, so the expected rate decides, and the ${best} is the cheapest there.`}`,
          best === 'swap'
            ? 'It gives up the gain from a fall. This is right only as long as it expects no deep fall.'
            : best === 'cap'
              ? `If rates turn out high after all, the cap costs ${bps(top.cap - top.swap)} a year more than the swap. This is the price of the choice.`
              : `It gives up the gain below ${bps(floor)}. If rates turn out high, the collar costs ${bps(top.collar - top.swap)} a year more than the swap.`,
        ].join('\n'),
      },
      {
        text: [
          '**(e) A payment under the collar**',
          high
            ? `${bps(ref)} is above the cap. ${crores(sum)} × (${bps(ref)} − ${bps(cap)}) × ${days} ÷ 365 = **${inr(near(pay))}**. **${bank} pays**, at the end of the half-year.`
            : `${bps(ref)} is below the floor, which ${who} has sold. ${crores(sum)} × (${bps(floor)} − ${bps(ref)}) × ${days} ÷ 365 = **${inr(near(pay))}**. **${who} pays**, at the end of the half-year.`,
          `In a zero-cost collar, the floor would have to bring ${inr(capPrem)}. So it needs a higher strike than ${bps(floor)}. ${who} would pay nothing at the start, but give up more of the gain from low rates. Or the cap gets a higher strike and so a lower premium. Then the highest cost goes up.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Premium of the cap spread: ${inr(near(capPart))} each half-year, or ${bps(pc)} a year`),
      step(0.5, `Net premium of the collar spread: ${inr(near(colPart))} each half-year, or ${bps(pk)} a year`),
      step(1, 'Highest cost of all three tools, with margin and premium'),
      step(0.5, 'Limit applied to each tool'),
      step(1, 'Costs at three rates, with the collar held inside its band'),
      step(0.5, `Cap cheaper than the swap below ${bps(turn)}`),
      step(1, `Advice to ${words[best]}: limit first, expected rate second`),
      step(1, `Payment of ${inr(near(pay))}, with payer and date`),
      step(0.5, 'Zero-cost collar: a higher floor and less gain from low rates, or a higher cap and less shelter'),
    ],
    watch: [
      'Do not divide the premium by the number of half-years. It is paid at the start.',
      'The margin of the lender belongs in each cost, even if it cancels out in a comparison.',
      'Take the limit before the forecast. A cheap tool that can break the limit is no choice.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const at = (re: RegExp) => grab(s, re);
  const N = at(/loan of ₹ (\d+) crore/) * CRORE;
  const [m, limit, sw, cap, floor] = [at(/rate \+ ([\d.]+)%/), at(/more than ([\d.]+)% a year/), at(/pays ([\d.]+)% fixed/), at(/a cap at ([\d.]+)% for/), at(/a floor at ([\d.]+)% that/)];
  const [P, F] = [at(/premium of ₹ ([\d,]+\d), paid/), at(/sells for ₹ ([\d,]+\d), rec/)];
  const A = at(/factor is ([\d.]+\d)\./);
  const [see, days, ref] = [at(/reference rate to be ([\d.]+)%/), at(/half-year of (\d+) days/), at(/is set at ([\d.]+)%/)];
  const [a, b] = [near(P / A), near((P - F) / A)];
  const yearly = (x: number) => Math.round((x / N) * 20_000) / 100;
  const [pc, pk] = [yearly(a), yearly(b)];
  const list = [
    { say: 'should make the swap', worst: sw + m, now: sw },
    { say: 'should buy the cap', worst: cap + m + pc, now: Math.min(see, cap) + pc },
    { say: 'should take the collar', worst: cap + m + pk, now: Math.max(floor, Math.min(see, cap)) + pk },
  ];
  const best = list.filter((x) => x.worst <= limit + 1e-9).sort((x, y) => x.now - y.now)[0];
  const outside = ref > cap ? ref - cap : floor - ref;
  const pts = (x: number) => Math.round(x * 100);
  return outside > 0 && (s.answer[5]?.text ?? '').includes(best?.say ?? '-') && (s.answer[6]?.text ?? '').includes(ref > cap ? 'Bank pays**' : 'which')
    && agrees(s, { capPart: a, colPart: b, capTop: pts(cap + m + pc), colTop: pts(cap + m + pk), turn: pts(sw - pc), pay: near((N * outside * days) / 36_500) });
}

export const wholeUnit = wholeQuestion(unitsFor('R10')(1, 'Swap, cap or collar for one loan', 'Premiums as yearly rates, the highest cost with each tool, costs at three rates, and advice under a limit', { build: patient(build, 600), verify }));
