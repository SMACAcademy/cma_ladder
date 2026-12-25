/** R01.d2: a lender compares two ways of lending the same sum: without security at a higher rate, or against security at a lower one. */
import { expectedLoss, partLost } from '@/engine/markets/riskMeasures';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, dec, near, patient, tidy } from './V32.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

const L = 1_00_000;
const LENDERS = ['Annapurna Bank', 'Sahakar Bank', 'Gokul Finance', 'Vindhya Bank', 'Palar Bank'] as const;
const GOODS = ['a warehouse', 'a plot of land', 'its machines', 'a shop in the town'] as const;

function build(rng: Rng): DeskSheet | null {
  const [lender, goods] = [rng.pick(LENDERS), rng.pick(GOODS)];
  const loan = rng.step(50, 300, 10) * L;
  const [funds, chance, lost] = [rng.int(12, 15) / 2, rng.pick([3, 4, 5, 6]), rng.pick([50, 60, 70, 75, 80])];
  const cost = rng.pick([10, 15, 20, 25]);
  const worth = Math.round((loan * rng.int(55, 95)) / 100 / L) * L;
  const left = partLost(loan, worth, cost);
  const wants = rng.bool(0.7);
  const [plain, safe] = wants ? [tidy(funds + rng.int(7, 10) / 2), tidy(funds + rng.int(5, 8) / 2)] : [tidy(funds + rng.int(9, 14) / 2), tidy(funds + rng.int(3, 6) / 2)];
  const check = rng.step(20, 120, 10) * 1000;
  const [el1, el2] = [tidy(expectedLoss(loan, chance, lost)), tidy(expectedLoss(loan, chance, left))];
  const [m1, m2] = [tidy((loan * (plain - funds)) / 100), tidy((loan * (safe - funds)) / 100)];
  const [net1, net2] = [tidy(m1 - el1), tidy(m2 - el2 - check)];
  if (left < 5 || left > lost - 10 || plain <= safe || !clean(el1, el2, m1, m2, net1, net2) || net1 <= 0 || net2 <= 0 || net2 > net1 !== wants || Math.abs(net1 - net2) < 15_000) return null;
  const best = net2 > net1 ? 'with' : 'without';
  const [bad1, bad2] = [(loan * lost) / 100, near((loan * left) / 100)];
  return {
    prompt: {
      text: `${lender} can lend ${inr(loan)} to a firm for one year in two ways.\n**Without security:** the firm pays ${plain}% interest. If it fails, ${lost}% of the loan are lost.\n**With security:** the firm pledges ${goods} and pays ${safe}% interest. In a forced sale, the security would bring ${inr(worth)}, less selling costs of ${cost}% of this sum. Nothing else would come back. Valuing and registering the security costs the lender ${inr(check)}.\n\nThe firm fails within the year with a probability of ${chance}%. The money costs the lender ${funds}%.\n\n(a) Find the expected loss of both ways.\n(b) Which way brings more to the lender on average, after the cost of money and the expected loss?\n(c) Compare the loss in the case of failure. What do you recommend, and how does the answer change if the lender has little capital?`,
    },
    conventions: ['On failure, count only the loss of the sum lent. Take the interest as if it were received in full in both ways.', 'The chance of failure is the same in both ways.'],
    checkpoints: [
      amount('el1', 'Expected loss without security', el1, 'Loan × chance × part that is lost.'),
      amount('el2', 'Expected loss with security', el2, 'The loss is what the security does not cover after its selling costs.'),
      amount('net1', 'Average result without security', net1, 'Interest less the cost of money, less the expected loss.', (o) => m1 - (o.el1 ?? 0)),
      amount('net2', 'Average result with security', net2, 'Do not forget the cost of valuing and registering.', (o) => m2 - (o.el2 ?? 0) - check),
    ],
    answer: [
      { text: `**(a) Expected loss**\nWithout security: ${inr(loan)} × ${lost}% × ${chance}% = **${inr(el1)}**.\nWith security: it brings ${inr(worth)} × ${100 - cost}% = ${inr(near(worth * (1 - cost / 100)))}. The loss on failure is ${inr(loan)} − ${inr(near(worth * (1 - cost / 100)))} = ${inr(bad2)}. Times ${chance}% this is **${inr(el2)}**.` },
      {
        text: '**(b) Average result of the year**',
        tables: [{ head: ['', 'Without security', 'With security'], rows: [
          [`Interest less cost of money (${tidy(plain - funds)}% and ${tidy(safe - funds)}%)`, inr(m1), inr(m2)],
          ['Less: expected loss', inr(el1), inr(el2)],
          ['Less: valuing and registering', 'Nil', inr(check)],
          ['**Left on average**', `**${inr(net1)}**`, `**${inr(net2)}**`],
        ] }],
      },
      { text: `On average, the loan **${best} security** brings ${inr(Math.abs(net1 - net2))} more.` },
      {
        text: `**(c) If the firm fails**, the lender loses ${inr(bad1)} without security and ${inr(bad2)} with it.\n${
          best === 'with'
            ? '**Recommendation: lend against security.** It is better on average and in the bad case, so nothing speaks for the other way. With little capital, the choice is clearer still.'
            : `**Recommendation: lend without security, if the lender can bear ${inr(bad1)}** and has many such loans with unrelated borrowers. Only then does the average come true. A lender with little capital should take the security: it gives up ${inr(net1 - net2)} on average and cuts the loss on failure by ${inr(bad1 - bad2)}.`
        }`,
      },
    ],
    guide: [
      step(1, `Expected loss without security: ${inr(el1)}`),
      step(1, `Loss that the security leaves open: ${inr(bad2)}`),
      step(1, `Expected loss with security: ${inr(el2)}`),
      step(1, `Result without security: ${inr(net1)}`),
      step(1, `Result with security: ${inr(net2)}, after the cost of registering`),
      step(1, 'Loss on failure compared for both ways'),
      step(1, `Recommendation: ${best} security, with a word on the capital of the lender`),
    ],
    watch: [
      'The security counts with what is left after the costs of its sale.',
      'The expected loss is a cost of every year, even of years without a failure.',
      'An average suits a lender with many loans. A single loan either pays or fails.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const money = (re: RegExp) => Number((re.exec(s.prompt.text)?.[1] ?? '').replace(/,/g, ''));
  const [loan, worth, check] = [money(/lend ₹ ([\d,]+)/), money(/bring ₹ ([\d,]+)/), money(/costs the lender ₹ ([\d,]+)/)];
  const [plain, safe, lost, cost, p, funds] = [/firm pays ([\d.]+)%/, /and pays ([\d.]+)%/, /fails, (\d+)% of the loan/, /costs of (\d+)%/, /probability of (\d+)%/, /money costs the lender ([\d.]+)%/].map((re) => dec(s, re) / 100) as [number, number, number, number, number, number];
  const el1 = loan * lost * p;
  const el2 = (loan - worth + worth * cost) * p;
  const [net1, net2] = [loan * (plain - funds) - el1, loan * (safe - funds) - el2 - check];
  const words = s.answer.map((x) => x.text).join('\n');
  return words.includes(net2 > net1 ? 'Recommendation: lend against security' : 'Recommendation: lend without security') && agrees(s, { el1: near(el1), el2: near(el2), net1: near(net1), net2: near(net2) });
}

export const loansUnit = unitsFor('R01')(2, 'With or without security?', 'Expected loss of one loan in two forms, the average result after it, the loss in the bad case, and a recommendation', { build: patient(build, 800), verify });
