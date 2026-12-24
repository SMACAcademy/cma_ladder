/** A86.d2: one year with an improved plan, under AS 15 and under Ind AS 19, and why the two totals differ. */
import { pastServiceAs15, pastServiceIndAs } from '@/engine/accounting/employeeBenefits';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { given, grab, money, pickCompany, statement } from './company.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const P = { service: 'Current service cost', interest: 'Interest cost on the obligation', loss: 'Actuarial loss on the obligation', fund: 'Plan assets on 1 April 2026', earned: 'Return that the plan assets earned in 2026-27' } as const;

function build(rng: Rng): DeskSheet | null {
  const who = pickCompany(rng);
  const rate = rng.pick([6, 7, 8]);
  const hope = rate + rng.pick([1, 2]);
  const fund = 100_000 * rng.int(30, 80);
  const interest = 10_000 * Math.round((fund * rate * rng.pick([1.3, 1.4, 1.5])) / 1_000_000);
  const service = 10_000 * rng.int(40, 100);
  const loss = 10_000 * rng.int(8, 30);
  const expected = (fund * hope) / 100;
  const atRate = (fund * rate) / 100;
  const more = rng.bool();
  const earned = expected + 10_000 * rng.int(3, 12) * (more ? 1 : -1);
  const m = rng.pick([3, 4, 5]);
  const vested = 10_000 * rng.int(10, 40);
  const rest = m * 10_000 * rng.int(4, 15);
  const pastOld = pastServiceAs15(vested, rest, m);
  const pastNew = pastServiceIndAs(vested, rest);
  const old = service + interest - expected + loss - (earned - expected) + pastOld;
  const pl = service + interest - atRate + pastNew;
  const oci = loss - (earned - atRate);
  if (!clean(expected, atRate, earned, old, pl, oci) || earned < 50_000 || oci < 20_000) return null;
  return {
    prompt: {
      text: `On 1 April 2026 ${who} improved its pension plan, for past years of service too. This raised the obligation by ${inr(vested + rest)}. Of this, ${inr(vested)} is for vested benefits. The rest vests after ${m} years on average. The discount rate on that day is ${rate}%, and the plan assets were expected to earn ${hope}%. The figures of 2026-27 are below. The interest cost takes the improvement into account.\n\n(a) What is charged to the statement of profit and loss if the company follows AS 15 and is not a small or medium-sized company?\n(b) What goes into profit or loss and into other comprehensive income if it follows Ind AS?\n(c) Why do the totals of the two differ?`,
      tables: [given([[P.service, service], [P.interest, interest], [P.loss, loss], [P.fund, fund], [P.earned, earned]])],
    },
    conventions: ['Contributions and benefits are paid on the last day of the year.', 'Leave out tax. There is no surplus.'],
    checkpoints: [
      money('past', 'Past service cost of 2026-27 under AS 15', pastOld, 'The vested part and the rest are treated in different ways.'),
      money('old', 'Charge under AS 15', old, 'Actuarial gains and losses are in it, on both sides of the plan.', (o) => (o.past ?? 0) + service + interest + loss - earned),
      money('pl', 'Cost in profit or loss under Ind AS 19', pl, 'Interest on the plan assets is worked at the discount rate, and past service cost is not spread.'),
      money('oci', 'Loss in other comprehensive income under Ind AS 19', oci, 'The actuarial loss, and what the plan assets earned above or below the discount rate.'),
      money('gap', 'Total under Ind AS 19 less the charge under AS 15', pl + oci - old, 'Which sum has one of them not charged yet?', (o) => (o.pl ?? 0) + (o.oci ?? 0) - (o.old ?? 0)),
    ],
    answer: [
      {
        text: `**(a) AS 15**\nPast service cost: ${num(vested)} at once, and ${num(rest)} ÷ ${m} = ${num(rest / m)} for the first of ${m} years. Together **${inr(pastOld)}**.\nExpected return: ${num(fund)} × ${hope}% = ${inr(expected)}. The plan assets earned ${inr(earned)}, so there is an actuarial ${more ? 'gain' : 'loss'} of ${inr(Math.abs(earned - expected))}.`,
        tables: [
          statement('Charge to profit and loss under AS 15', [
            ['Current service cost', service],
            ['Interest cost', interest],
            ['Less: expected return on plan assets', -expected],
            ['Actuarial loss on the obligation', loss],
            [`${more ? 'Less: actuarial gain' : 'Actuarial loss'} on plan assets`, expected - earned],
            ['Past service cost', pastOld],
            ['**Charge**', old],
          ]),
        ],
      },
      {
        text: `**(b) Ind AS 19**\nInterest income: ${num(fund)} × ${rate}% = ${inr(atRate)}. The plan assets earned ${inr(earned)}.`,
        tables: [
          statement('Cost of the plan under Ind AS 19', [
            ['Current service cost', service],
            ['Past service cost, in full', pastNew],
            ['Net interest', interest - atRate],
            ['**Profit or loss**', pl],
            ['Actuarial loss on the obligation', loss],
            [`${earned >= atRate ? 'Less: return' : 'Return'} on plan assets ${earned >= atRate ? 'above' : 'below'} the interest income`, atRate - earned],
            ['**Loss in other comprehensive income**', oci],
          ]),
        ],
      },
      {
        text: `**(c) Why the totals differ**\nThe total is ${inr(pl + oci)} under Ind AS 19 and ${inr(old)} under AS 15. The difference of **${inr(pl + oci - old)}** is past service cost that AS 15 has not charged yet: ${num(rest)} × ${m - 1}/${m}. It follows over the next ${m - 1} years. Until then AS 15 deducts it from the obligation in the balance sheet. All other items come to the same sum, and only their place differs.`,
      },
    ],
    guide: [
      step(1, `AS 15: past service cost of ${inr(pastOld)}, vested part at once and the rest spread`),
      step(1, 'AS 15: expected return deducted, and the difference from the return earned shown'),
      step(1, `AS 15: charge of ${inr(old)} with actuarial gains and losses in it`),
      step(1, 'Ind AS 19: past service cost in full'),
      step(1, `Ind AS 19: net interest at ${rate}% on both sides, cost of ${inr(pl)}`),
      step(1, `Ind AS 19: loss of ${inr(oci)} in other comprehensive income`),
      step(1, 'The difference explained as past service cost not yet charged'),
    ],
    watch: [
      'Do not use the expected return under Ind AS 19. It takes the discount rate for the plan assets.',
      'Actuarial gains and losses are a part of the charge under AS 15. They are not spread and not taken to reserves.',
      'Only the part of past service cost that has not vested is spread under AS 15.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string) => figure(s, l);
  const g = (re: RegExp) => grab(s, re);
  const [all, vested, m, d] = [g(/obligation by ₹ ([\d,]+)/), g(/Of this, ₹ ([\d,]+)/), g(/after (\d) years/), g(/that day is (\d+)%/) / 100];
  const past = vested + (all - vested) / m;
  // In the end AS 15 counts the return that was earned, whatever was expected.
  const old = f(P.service) + f(P.interest) + f(P.loss) - f(P.earned) + past;
  const pl = f(P.service) + f(P.interest) - f(P.fund) * d + all;
  const oci = f(P.loss) - f(P.earned) + f(P.fund) * d;
  return agrees(s, { past, old, pl, oci, gap: all - past });
}

export const bothUnit = unitsFor('A86')(2, 'An improved plan under both standards', 'Charge under AS 15, cost under Ind AS 19, and the reason for the difference', { build, verify });
