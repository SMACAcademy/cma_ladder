/** V25.d1: a whole question. Units, time and rupee weighted return of a holder, the same payments in an index fund, and advice. */
import { rupeeWeighted, timeWeighted } from '@/engine/investment/navReturns';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { BP, agrees, amount, grab, inPoints, inr, near, num, paise, patient, points, rateCheck, signedRate, step, unitsFor, unitsOf } from './V25.kit';

const HOLDERS = ['Rukmini', 'Aslam', 'Jyotsna', 'Terence', 'Paromita', 'Balbir'] as const;
const FUNDS = ['Aranya Growth Fund', 'Dhruva Equity Fund', 'Saranga Growth Fund', 'Meghdoot Equity Fund', 'Tarini Growth Fund'] as const;
const d2 = (x: number) => toDecimals(x, 2);

function build(rng: Rng): DeskSheet | null {
  const [name, fund] = [rng.pick(HOLDERS), rng.pick(FUNDS)];
  const a = rng.pick([20, 25, 32, 40, 50]);
  const first = a * rng.int(20, 60) * 100;
  const b = roundTo(a * (1 + rng.int(4, 26) / 100), 2);
  const pay = roundTo(a * rng.pick([0.02, 0.03, 0.04, 0.05]), 2);
  const c = roundTo(b * (1 + rng.int(-9, 14) / 100), 2);
  const flow = rng.bool(0.6) ? near((first * rng.pick([1, 1.5, 2])) / 1000) * 1000 : -near((first * rng.pick([0.3, 0.4, 0.5])) / 1000) * 1000;
  const [i1, i2] = [rng.int(6, 30), rng.int(-9, 14)];
  const units = first / a;
  const extra = roundTo((units * pay) / b, 3);
  const moved = roundTo(Math.abs(flow) / b, 3);
  const held = roundTo(units + extra + Math.sign(flow) * moved, 3);
  const worth = near(held * c);
  const g1 = (b + pay) / a;
  const g2 = c / b;
  const time = timeWeighted([{ start: a, end: b + pay }, { start: b, end: c }]);
  const rupee = rupeeWeighted([-first, -flow, worth]);
  const index = timeWeighted([{ start: 100, end: 100 + i1 }, { start: 100, end: 100 + i2 }]);
  const same = near((first * (1 + i1 / 100) + flow) * (1 + i2 / 100));
  if (time < 2.5 || rupee < 2.5 || Math.abs(time - rupee) < 0.4 || Math.abs(time - index) < 0.7 || Math.abs(time - index) > 5 || Math.abs(worth - same) < 0.01 * worth || index < 1 || (time > index) !== (worth > same) || c === b) return null;
  const stay = time > index;
  const luck = rupee > time;
  const act = flow > 0 ? `puts in another ${inr(flow)}` : `takes out ${inr(-flow)}`;
  const sg = flow > 0 ? '+' : '−';
  const root = Math.sqrt(flow * flow + 4 * first * worth);
  return {
    prompt: {
      text: `Two years ago ${name} put ${inr(first)} into ${fund} at a NAV of ${paise(a)}. After one year the scheme paid out ${paise(pay)} for each unit. The money went at once into new units at the NAV after the payout, ${paise(b)}. On the same day and at the same NAV, ${name} ${act.replace('puts', 'put').replace('takes', 'took')}. Today, after two years, the NAV is ${paise(c)}.\n\nAn index fund for the same kind of shares brought ${i1}% in the first year and ${i2 < 0 ? `−${-i2}` : i2}% in the second, after its costs.\n\n(a) How many units does ${name} hold today, and what are they worth?\n(b) Find the time weighted return and the rupee weighted return for one year.\n(c) What would the holding be worth today if all payments had gone into and out of the index fund on the same days?\n(d) “${luck ? 'My own return is the best proof that the fund is good' : 'My own return is so low that the fund must be bad'},” says ${name}. Comment, and advise whether to stay in the scheme or to move to the index fund.`,
    },
    conventions: [
      'Round units to three decimal places, sums of money to the nearest rupee, and returns to two decimal places.',
      'Leave tax and loads out of the figures. Both funds carry about the same risk.',
      BP,
    ],
    checkpoints: [
      amount('worth', 'Worth of the holding today', worth, 'Count units first: bought, added by the payout, and bought or given up after one year.'),
      rateCheck('time', 'Time weighted return for one year', time, 'Follow one unit: NAV and payout after the first year, then the NAV of the second year. Take the square root of the product.'),
      rateCheck('rupee', 'Rupee weighted return for one year', rupee, 'Which rate makes the payments grow to the worth of today?', (own) => points(rupeeWeighted([-first, -flow, own.worth ?? 0]))),
      amount('same', 'Worth today with the index fund instead', same, 'Let the first sum grow for one year, then add or take off the second payment.'),
      amount('gap', 'Gap between the two worths', Math.abs(worth - same), 'Compare the two sums of today.', (own) => Math.abs((own.worth ?? 0) - (own.same ?? 0)), 0.005),
    ],
    answer: [
      {
        text: '**(a) Units and worth**',
        tables: [{
          head: ['Event', 'Working', 'Units'],
          rows: [
            ['First payment', `${num(first)} ÷ ${d2(a)}`, unitsOf(units)],
            ['Payout used for new units', `${unitsOf(units)} × ${d2(pay)} ÷ ${d2(b)}`, unitsOf(extra)],
            [flow > 0 ? 'Second payment' : 'Money taken out', `${num(Math.abs(flow))} ÷ ${d2(b)}`, `${flow > 0 ? '' : '−'}${unitsOf(moved)}`],
            ['**Units today**', '', `**${unitsOf(held)}**`],
          ],
        }],
      },
      { text: `Worth today: ${unitsOf(held)} × ${d2(c)} = **${inr(worth)}**.` },
      {
        text: [
          '**(b) Two returns**',
          `**Time weighted:** in the first year one rupee grew by (${d2(b)} + ${d2(pay)}) ÷ ${d2(a)} = ${toDecimals(g1, 4)}, in the second by ${d2(c)} ÷ ${d2(b)} = ${toDecimals(g2, 4)}. √(${toDecimals(g1, 4)} × ${toDecimals(g2, 4)}) − 1 = ${inPoints(time)} a year.`,
          `**Rupee weighted:** ${num(first)} × (1 + r)² ${sg} ${num(Math.abs(flow))} × (1 + r) = ${num(worth)}. So 1 + r = (${flow > 0 ? '−' : ''}${num(Math.abs(flow))} + ${num(near(root))}) ÷ ${num(2 * first)} = ${toDecimals(1 + rupee / 100, 4)}, which is ${inPoints(rupee)} a year.`,
        ].join('\n'),
      },
      {
        text: [
          '**(c) The same payments in the index fund**',
          `After one year: ${num(first)} × ${d2(1 + i1 / 100)} ${sg} ${num(Math.abs(flow))} = ${inr(near(first * (1 + i1 / 100) + flow))}. After two years: × ${d2(1 + i2 / 100)} = **${inr(same)}**.`,
          `The scheme has brought **${inr(Math.abs(worth - same))}** ${stay ? 'more' : 'less'}. The time weighted return of the index fund is √(${d2(1 + i1 / 100)} × ${d2(1 + i2 / 100)}) − 1 = ${signedRate(index)} a year.`,
        ].join('\n'),
      },
      {
        text: [
          '**(d) What the figures say**',
          `The remark mixes up two things. The own return of ${signedRate(rupee)} depends on when money was moved. ${flow > 0 ? `Here more money was at work in the second year, which was the ${g2 > g1 ? 'better' : 'weaker'} one.` : `Here less money was at work in the second year, which was the ${g2 > g1 ? 'better' : 'weaker'} one.`} So it lies ${luck ? 'above' : 'below'} the time weighted return of ${signedRate(time)}. That was the choice of ${name}, and not of the manager.`,
          `The fund has to be judged by its time weighted return, against the index fund: ${signedRate(time)} against ${signedRate(index)}.`,
          stay
            ? `**${name} should stay.** For the same risk the scheme was ahead by ${d2(time - index)} points a year after all costs. A move would give this up and could cost an exit load and tax.`
            : `**${name} should move to the index fund**, once exit load and tax have been checked. For the same risk the scheme was behind by ${d2(index - time)} points a year.`,
          'Two years are a short time, though. Before acting, look at rolling returns over five years or more, at the costs of both funds, and at whether the manager is still the same.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Units today: ${unitsOf(held)}, with the units from the payout`),
      step(1, `Worth today: ${inr(worth)}`),
      step(1, `Time weighted return of ${signedRate(time)}, with the payout in the first year’s growth`),
      step(1, `Rupee weighted return of ${signedRate(rupee)}, from the equation of all payments`),
      step(1, `Index fund with the same payments: ${inr(same)}`),
      step(1, 'The remark corrected: the own return shows timing, the time weighted return shows the fund'),
      step(1, `Clear advice (${stay ? 'stay' : 'move'}) from a comparison with the index fund, with a caution about the short time`),
    ],
    watch: [
      'The payout belongs to the growth of the first year, even though it was invested again.',
      'New units are bought at the NAV after the payout, not at the first NAV.',
      'A payment changes the units and not the time weighted return.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [first, a, pay, b, c] = [/ago \S+ put ₹ ([\d,]+) into/, /at a NAV of ₹ ([\d.]+\d)\./, /paid out ₹ ([\d.]+) for/, /after the payout, ₹ ([\d.]+\d)\./, /after two years, the NAV is ₹ ([\d.]+\d)\./].map((re) => grab(s, re)) as [number, number, number, number, number];
  const more = s.prompt.text.includes('put in another');
  const flow = more ? grab(s, /put in another ₹ ([\d,]+\d)/) : -grab(s, /took out ₹ ([\d,]+\d)/);
  const [i1, i2] = [grab(s, /brought (\d+)% in the first year/), (s.prompt.text.includes('and −') ? -1 : 1) * grab(s, /and −?(\d+)% in the second/)];
  const held = roundTo(first / a + roundTo((first / a) * (pay / b), 3) + Math.sign(flow) * roundTo(Math.abs(flow) / b, 3), 3);
  const worth = near(held * c);
  const time = (Math.sqrt((((b + pay) / a) * c) / b) - 1) * 100;
  const rupee = ((Math.sqrt(flow * flow + 4 * first * worth) - flow) / (2 * first) - 1) * 100;
  const same = near(((first * (100 + i1)) / 100 + flow) * (1 + i2 / 100));
  const stay = time > (Math.sqrt((1 + i1 / 100) * (1 + i2 / 100)) - 1) * 100;
  return (s.answer[4]?.text ?? '').includes(stay ? 'should stay.**' : 'should move to the index fund**') && agrees(s, { worth, time: points(time), rupee: points(rupee), same, gap: Math.abs(worth - same) });
}

export const wholeUnit = wholeQuestion(unitsFor('V25')(1, 'Is it the fund or the holder?', 'Units with a payout invested again, time and rupee weighted return, the same payments in an index fund, and advice to stay or to move', { build: patient(build, 400), verify }));
