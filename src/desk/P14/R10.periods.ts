/** R10.d2: a cap on a loan that is repaid in parts. Payments for each period by days, the right setting days, the interest that is left, and what the cap was worth afterwards. */
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { BANKS, CRORE, FIRMS, bps, crores, daysOf, firm, total } from './R08.kit';
import { amount, grab, near, patient } from './V01.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const DATES = [['1 April', '1 October'], ['1 January', '1 July']] as const;

function build(rng: Rng): DeskSheet | null {
  const who = rng.pick(FIRMS);
  const bank = rng.pick(BANKS);
  const part = rng.int(2, 8) * 5 * CRORE;
  const owed = [4, 3, 2, 1].map((k) => k * part);
  const which = rng.int(0, 1);
  const dates = DATES[which] as readonly [string, string];
  const days = which === 0 ? [183, 182, 183, 182] : [181, 184, 181, 184];
  const m = rng.int(12, 34) * 5;
  const cap = rng.int(148, 164) * 5;
  const high = rng.bool(0.55);
  const rates = [cap + rng.int(-14, 8) * 5];
  for (let i = 1; i < 5; i++) rates.push((rates[i - 1] as number) + rng.int(high ? -6 : -12, high ? 18 : 12) * 5);
  const above = rates.map((r) => Math.max(0, r - cap));
  const pays = owed.map((o, i) => near(daysOf(o, above[i] as number, days[i] as number)));
  const all = total(pays);
  const late = total(owed.map((o, i) => near(daysOf(o, above[i + 1] as number, days[i] as number))));
  const toLender = owed.map((o, i) => near(daysOf(o, (rates[i] as number) + m, days[i] as number)));
  const lender = total(toLender);
  const premium = Math.round((part * rng.int(35, 110)) / 1e4 / 1e4) * 1e4;
  const left = lender - all + premium;
  const diff = all - premium;
  if (above.slice(0, 4).filter((x) => x > 0).length < 2 || above.slice(0, 4).every((x) => x > 0) || late === all || rates.some((r) => r === cap || r < 500 || r > 1150) || Math.abs(diff) < premium * 0.08) return null;
  if (!owed.every((o, i) => firm(daysOf(o, above[i] as number, days[i] as number)) && firm(daysOf(o, (rates[i] as number) + m, days[i] as number)) && firm(daysOf(o, above[i + 1] as number, days[i] as number)))) return null;
  const good = diff > 0;
  const day = (i: number) => `${dates[i % 2]}, year ${Math.floor(i / 2) + 1}`;
  const checkpoints: Checkpoint[] = [
    amount('all', 'Payments under the cap in the two years, in all', all, 'Four periods, each with its own sum, rate and days.', undefined, 0.0002),
    amount('lender', 'Interest paid to the lender in the two years', lender, 'The lender takes no notice of the cap.', undefined, 0.0002),
    amount('left', 'Interest cost of the two years, with cap and premium', left, 'Take off what the cap brings, and add what it cost.', (own) => (own.lender ?? 0) - (own.all ?? 0) + premium, 0.0004),
    amount('diff', good ? 'What the cap brought beyond its premium' : 'Part of the premium that the cap did not bring back', Math.abs(diff), 'Compare payments and premium.', (own) => Math.abs((own.all ?? 0) - premium), 0.001),
    amount('late', 'What the assistant would have expected from the cap', late, 'Use the wrong setting days on purpose, with the same sums and days.', undefined, 0.0002),
  ];
  return {
    prompt: {
      text: `On ${dates[0]} of year 1, ${who} took a loan of ${crores(4 * part)} at the reference rate + ${bps(m)}. Interest is paid at the end of each half-year, and ${crores(part)} are repaid at the same time. On the first day it bought a cap at ${bps(cap)} from ${bank} for ${inr(premium)}. The cap covers all four half-years, and its notional amount falls with the loan. The table shows the reference rate on each setting day.\n\n(a) What did the cap pay for each half-year, and when?\n(b) How much interest went to the lender in the two years? What did the loan cost with cap and premium?\n(c) An assistant works out the payments with the reference rate at the **end** of each half-year. Which total would the assistant get, and why is it wrong?\n(d) The owner of ${who} says: “${good ? 'We should have bought a cap on the full loan for all four half-years.' : 'The cap did not even bring back its premium, so buying it was a mistake.'}” Comment on this. Say what the cap has achieved in rupees, and what counts for such a choice.`,
      tables: [{ head: ['Setting day', 'Days in the half-year', 'Owed (₹ crore)', 'Reference rate'], rows: rates.map((r, i) => [i < 4 ? day(i) : `${dates[0]}, year 3`, i < 4 ? String(days[i]) : '—', i < 4 ? num((owed[i] as number) / CRORE) : '—', bps(r)]) }],
    },
    conventions: ['Interest is simple, for the exact number of days in a year of 365 days. The rate of a setting day counts for the half-year that begins on it.', 'Round each payment to the nearest rupee. Leave out interest on the premium and on the payments.'],
    checkpoints,
    answer: [
      {
        text: '**(a) Payments under the cap**',
        tables: [{
          caption: 'Each at the end of its half-year',
          head: ['Half-year', 'Owed (₹)', `Above ${bps(cap)}`, 'Days', 'Payment (₹)'],
          rows: [...owed.map((o, i) => [String(i + 1), num(o), (above[i] as number) > 0 ? bps(above[i] as number) : '—', String(days[i]), (above[i] as number) > 0 ? num(pays[i] as number) : '—']), ['**In all**', '', '', '', `**${num(all)}**`]],
        }],
      },
      {
        text: '**(b) Interest and cost**',
        tables: [{
          caption: 'Interest to the lender',
          head: ['Half-year', 'Rate with margin', 'Interest (₹)'],
          rows: [...owed.map((_, i) => [String(i + 1), bps((rates[i] as number) + m), num(toLender[i] as number)]), ['**In all**', '', `**${num(lender)}**`]],
        }],
      },
      { text: `Cost with the cap: ${inr(lender)} − ${inr(all)} + ${inr(premium)} = **${inr(left)}**.` },
      { text: `**(c) The wrong setting days**\nWith the rates at the end of each half-year, the assistant gets **${inr(late)}**. This is wrong, as the rate is set at the **start** of a half-year, for the loan and for the cap. The rate of ${dates[0]}, year 3, belongs to a half-year that neither of them covers.` },
      {
        text: good
          ? `**(d) The view of the owner**\nThe cap brought ${inr(all)} for a premium of ${inr(premium)}, so **${inr(diff)}** more than it cost. But this was known only afterwards. A cap on the full ${crores(4 * part)} for all four half-years would have been larger than the loan from the second half-year on. This part would protect nothing. It would have been **a bet on rising rates**, with a higher premium.\nWhat counts for the choice is known on the first day: the highest cost that ${who} can bear, the size of the loan in each half-year, and the premium.`
          : `**(d) The view of the owner**\nThe cap brought ${inr(all)} for a premium of ${inr(premium)}. **${inr(-diff)}** did not come back. But this does **not make the purchase a mistake**. In the half-years below ${bps(cap)}, the low rate made the loan itself cheap, and in the others the cap held the rate at ${bps(cap)}. Had rates gone up further, the cap would have paid far more.\nWhat counts for the choice is known on the first day: the highest cost that ${who} can bear, how likely higher rates looked, and the premium. A result that comes later does not judge the decision.`,
      },
    ],
    guide: [
      step(1, 'Right rate, sum and days for each half-year, and nothing where the rate is below the cap'),
      step(1, `Payments of ${inr(all)} in all, each at the end of its half-year`),
      step(1, `Interest of ${inr(lender)} to the lender, with the margin and on the sum still owed`),
      step(1, `Cost of ${inr(left)} with cap and premium`),
      step(0.5, `Total of ${inr(late)} with the wrong days`),
      step(1, 'Reason: rate set at the start, and the last rate not covered at all'),
      step(0.5, `Result of the cap: ${inr(Math.abs(diff))} ${good ? 'beyond' : 'short of'} its premium`),
      step(1, good ? 'A cap larger than the loan is a bet, and a good result later is no reason for it' : 'A premium is the price of shelter, and a later result does not judge the choice'),
    ],
    watch: [
      'The loan becomes smaller. Take the sum that is owed in each half-year.',
      'If the rate is below the cap, write nothing. The buyer never pays.',
      'Add the margin to the interest of the lender, but not to the payment under the cap.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.map((c) => Number(/[\d.]+/.exec(c.replace(/,/g, ''))?.[0])));
  const [m, cap, prem] = [grab(s, /rate \+ ([\d.]+)%/), grab(s, /a cap at ([\d.]+)%/), grab(s, /for ₹ ([\d,]+\d)\. The cap/)];
  const sumOf = (f: (owed: number, days: number, k: number) => number) => rows.slice(0, 4).reduce((t, r, k) => t + near(f((r[2] as number) * CRORE, r[1] as number, k)), 0);
  const rate = (k: number) => rows[k]?.[3] as number;
  const all = sumOf((o, d, k) => (o * Math.max(0, rate(k) - cap) * d) / 36_500);
  const lender = sumOf((o, d, k) => (o * (rate(k) + m) * d) / 36_500);
  const late = sumOf((o, d, k) => (o * Math.max(0, rate(k + 1) - cap) * d) / 36_500);
  return rows.length === 5 && (s.answer[4]?.text ?? '').includes(all > prem ? 'a bet on rising rates' : 'not make the purchase a mistake')
    && agrees(s, { all, lender, left: lender - all + prem, diff: Math.abs(all - prem), late });
}

export const periodsUnit = unitsFor('R10')(2, 'A cap that shrinks with the loan', 'Payments of a cap over four half-years, interest that is left, wrong setting days, and a judgement on the result', { build: patient(build, 600), verify });
