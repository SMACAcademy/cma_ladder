/**
 * Q06 perpetuity templates (c7): the value today of equal payments that never stop, and the payment
 * a fund supports. The verify of the value adds up the discounted payments one by one.
 */
import type { McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import { discount, growth } from '@/engine/finance/annuity';
import { isWhole, roundTo } from '@/engine/math/money';
import type { Template } from '../api';
import {
  ADVERB,
  EVERY,
  FIRMS,
  RUPEES,
  YEARLY,
  answerText,
  compoundedWithPayments,
  err,
  mcqMeta,
  numericMcq,
  person,
  readNumber,
  rowNumbers,
  rupees,
  shows,
  withRetries,
  yearRate,
  type Freq,
  type McqBody,
} from './Q06.shared';

const dec = (x: number) => String(roundTo(x, 6));

/** Present value of `first` growing by g% a period for ever, first payment after `wait` periods: summed term by term. */
function seriesValue(first: number, ratePct: number, growthPct: number, wait = 1): number {
  let total = 0;
  let pay = first;
  let factor = discount(ratePct, wait);
  for (let t = 0; t < 20000; t++) {
    const term = pay * factor;
    total += term;
    if (term < 1e-7) break;
    pay *= 1 + growthPct / 100;
    factor /= 1 + ratePct / 100;
  }
  return total;
}

function freqIn(q: McqQuestion): Freq | null {
  const said = q.conventions.join(' ');
  for (const m of [12, 4, 2, 1] as Freq[]) if (said.includes(`compounded ${ADVERB[m]}`)) return m;
  return null;
}

// ---------------------------------------------------------------- c7: present value of a perpetuity

export const perpetuityTemplate: Template<McqQuestion> = {
  ...mcqMeta('perpetuity-pv', 'c7', 'easy', 2),
  generate: withRetries((rng): McqBody | null => {
    const who = person(rng);
    const m = rng.pick<Freq>([1, 1, 2, 4]);
    const rates: Record<Freq, number[]> = { 1: [8, 10, 12, 15], 2: [6, 8, 10, 12], 4: [8, 10, 12], 12: [12] };
    const r = rng.pick(rates[m]);
    const ip = r / m;
    const a = m === 1 ? rng.step(5000, 200000, 1000) : rng.step(2000, 100000, 500);
    const pv = (a * 100) / ip;
    if (!isWhole(pv)) return null;
    const every = EVERY[m];
    const text = rng.pick([
      `A trust wants to award ${rupees(a)} at the end of every ${every} for ever. How much must it invest now at the rate below?`,
      `${who} wants to endow a prize of ${rupees(a)} to be paid every ${every}, without end, the first one a ${every} from now. What sum is needed today?`,
      `${rng.pick(FIRMS)} will receive ${rupees(a)} every ${every} for ever under a ground-rent agreement. What is the agreement worth today?`,
    ]);
    const i = ip / 100;
    return numericMcq(rng, {
      prompt: rich(text, [table([`Payment each ${every}`, 'Rate'], [[rupees(a), yearRate(r)]])]),
      conventions: [
        m === 1 ? YEARLY : compoundedWithPayments(m),
        `The first payment is made one ${every} from now, and the payments go on for ever.`,
      ],
      hints: ['Present value of a perpetuity = payment ÷ rate per period (as a decimal).', m === 1 ? 'The interest on the sum invested makes each payment, so the sum itself never runs down.' : `The rate per ${every} is ${r}% ÷ ${m} = ${ip}%.`],
      working: [
        { title: 'Rate per period', text: m === 1 ? `i = ${dec(i)}` : `${r}% ÷ ${m} = ${ip}% a ${every}, i = ${dec(i)}` },
        { title: 'Present value', text: `${rupees(a)} ÷ ${dec(i)} = ${rupees(pv)}` },
      ],
      explanation: `At ${ip}% a ${every}, ${rupees(pv)} earns exactly ${rupees(a)} each ${every}, which makes every payment for ever.`,
      answer: pv,
      errors:
        m === 1
          ? [
              err(pv + a, 'Counted a payment today as well.', 'The first payment is a year from now, so the value is payment ÷ i with nothing added.', true),
              err(pv - a, 'Took the first payment off.', 'Payment ÷ i already values every payment from the end of the first year.'),
              err(a * r, `Multiplied the payment by ${r} instead of dividing it by ${dec(i)}.`, `The sum invested must earn the payment, so the sum × ${dec(i)} = the payment.`),
              err(pv / (1 + i), 'Discounted the perpetuity value one more year.', 'Payment ÷ i is already the value today when the first payment is a year away.'),
            ]
          : [
              err((a * 100) / r, `Used the yearly rate with a payment made every ${every}.`, `The payment is made every ${every}, so it is divided by the rate for a ${every}: ${ip}%.`, true),
              err(pv + a, 'Counted a payment today as well.', `The first payment is one ${every} from now.`),
              err(pv * m, `Multiplied the payment by ${m} and divided by the rate for a ${every}.`, `Use the payment for one ${every} with the rate for one ${every}.`),
              err(pv - a, 'Took the first payment off.', 'Payment ÷ i already starts from the end of the first period.'),
            ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const [a, r] = rowNumbers(q);
    const m = freqIn(q);
    if (a === undefined || r === undefined || m === null) return false;
    return shows(q, seriesValue(a, r / m, 0));
  },
};

// ---------------------------------------------------------------- c7: the payment a fund can support for ever

export const perpetuityPaymentTemplate: Template<McqQuestion> = {
  ...mcqMeta('perpetuity-payment', 'c7', 'medium', 2),
  generate: withRetries((rng): McqBody | null => {
    const who = person(rng);
    const m = rng.pick<Freq>([2, 4]);
    const r = rng.pick(m === 2 ? [6, 8, 9, 10, 12] : [6, 8, 10, 12]);
    const ip = r / m;
    const fund = rng.step(500000, 5000000, 50000);
    const pay = (fund * ip) / 100;
    if (!isWhole(pay)) return null;
    const every = EVERY[m];
    const text = rng.pick([
      `A charitable trust set up by ${who} has ${rupees(fund)} invested at ${yearRate(r)}, compounded ${ADVERB[m]}. It will pay a scholarship at the end of every ${every}, for ever, without touching the fund. How much can each payment be?`,
      `${rng.pick(FIRMS)} places ${rupees(fund)} in an endowment earning ${yearRate(r)}, compounded ${ADVERB[m]}, to pay a staff welfare grant at the end of each ${every} for ever. What is the largest equal grant it can pay?`,
    ]);
    return numericMcq(rng, {
      prompt: rich(text),
      conventions: [compoundedWithPayments(m), `The first payment is made at the end of the first ${every}, and the payments go on for ever.`],
      hints: ['The fund is the present value of the payments: fund = payment ÷ rate per period.', `So payment = fund × rate per ${every}.`],
      working: [
        { title: 'Rate per period', text: `${r}% ÷ ${m} = ${ip}% a ${every}` },
        { title: 'Payment', text: `${rupees(fund)} × ${ip}% = ${rupees(pay)}` },
      ],
      explanation: `Each ${every} the fund earns ${rupees(pay)} of interest, which is paid out, so the fund stays whole for ever.`,
      answer: pay,
      errors: [
        err((fund * r) / 100, `Gave a whole year’s interest for each ${every}.`, `A payment is made every ${every}, so it uses the rate for one ${every}: ${r}% ÷ ${m}.`, true),
        err((fund * ip) / 100 / (1 + ip / 100), 'Treated the first payment as made today.', `The first payment is at the end of the first ${every}.`),
        err((fund * (growth(ip, m) - 1)) / m, `Turned the rate into an effective yearly rate and divided by ${m}.`, `The interest is compounded ${ADVERB[m]}, so the fund earns exactly ${ip}% each ${every}.`),
        err(fund * ((1 + r / 100) ** (1 / m) - 1), `Treated ${r}% as an effective yearly rate and took its ${ADVERB[m]} equivalent.`, `${r}% a year compounded ${ADVERB[m]} is a nominal rate: the fund earns exactly ${r}% ÷ ${m} = ${ip}% each ${every}.`),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const t = q.prompt.text;
    const fund = Number((/₹ ([\d,]+)/.exec(t)?.[1] ?? '').replace(/,/g, ''));
    const r = Number(/([\d.]+)% a year/.exec(t)?.[1]);
    const m = freqIn(q);
    if (m === null) return false;
    const pay = readNumber(answerText(q));
    // The shown payment, paid for ever, has a present value equal to the fund.
    return Math.abs(seriesValue(pay, r / m, 0) - fund) <= 1 && pay > 0;
  },
};
