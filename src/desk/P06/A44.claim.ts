/** A44.d2: the claim of a partner who retires, the loan account until it is cleared, and the choice of section 37. */
import { averageProfit, goodwillByAverage, loanInstalments, ratioText, section37 } from '@/engine/accounting/partnership';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, listed, money, people, ratioIn, sum } from './A42.kit';
import { account, agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const L = { capital: 'Capital Account, 1 April 2025 (Cr.)', drawn: 'Drawings of the year', interest: 'Interest on drawings', profit: 'Share of the profit of the year', reserve: 'General reserve of the firm', loss: 'Loss on revaluation, for the firm' } as const;
const at = (xs: readonly number[], i: number) => xs[i] ?? 0;
const END = (i: number) => `31 March ${2027 + i}`;

function build(rng: Rng): DeskSheet | null {
  const names = people(rng, 3) as [string, string, string];
  const old = rng.pick([[5, 3, 2], [3, 2, 1], [2, 2, 1], [4, 3, 1], [2, 1, 1]] as const) as readonly number[];
  const who = rng.int(0, 2);
  const leaver = names[who] as string;
  const stay = names.filter((_, i) => i !== who);
  const s = sum(old);
  const of = (x: number) => (x * at(old, who)) / s;
  const capital = rng.step(1_80_000, 3_20_000, 10_000);
  const [drawn, share] = [rng.step(24_000, 48_000, 6000), rng.step(40_000, 80_000, 2000)];
  const onDrawn = rng.step(600, 2400, 200);
  const [reserve, loss] = [s * rng.step(5000, 12_000, 1000), s * rng.step(1000, 4000, 500)];
  const profits = [0, 1, 2].map(() => rng.step(90_000, 1_80_000, 3000));
  const avg = averageProfit(profits);
  const goodwill = goodwillByAverage(avg, 2);
  const due = capital + share - drawn - onDrawn + of(reserve - loss + goodwill);
  const [years, rate] = [3, rng.pick([8, 9, 10, 12])];
  const loan = 3000 * Math.floor((due * 0.8) / 3000);
  const cash = due - loan;
  const plan = loanInstalments(loan, rate, years);
  const all = 10_000 * Math.round((due * rng.pick([2.6, 3, 3.4, 3.8])) / 10_000);
  const others = all - due;
  const percent = rng.pick([3, 4, 5, 8, 9, 10, 12, 14]);
  const later = (all * percent) / 100;
  const claim = section37({ unpaid: due, months: 12, profitSince: later, othersCapital: others });
  const best = Math.max(claim.interest, claim.profit);
  if (!clean(of(reserve), of(loss), of(goodwill), due, cash, ...plan.map((p) => p.interest), claim.interest, claim.profit, avg) || cash < 20_000) return null;
  const last = plan[years - 1];
  if (!last) return null;

  return {
    prompt: {
      text: `${listed(names)} are partners in ${pickFirm(rng)} and share profits ${ratioText(old)}. ${leaver} retires on 31 March 2026, the last day of the year. The table shows the figures that concern ${leaver}. Goodwill is worth two years’ purchase of the average profit of three years, which were ${inr(at(profits, 0))}, ${inr(at(profits, 1))} and ${inr(at(profits, 2))}.\n\n${inr(cash)} is paid at once. The rest becomes a loan at ${rate}% a year. It is repaid in three equal yearly parts on 31 March of 2027, 2028 and 2029, each with the interest of the year.\n\n(a) Prepare the Capital Account of ${leaver}.\n(b) Prepare the Loan Account for the three years.\n(c) Suppose that nothing had been agreed about payment, and the whole amount due had stayed in the business until 31 March 2027. ${stay[0]} and ${stay[1]} used ${inr(others)} of their own in that year, and the profit after fair pay for their work was ${inr(later)}. What could ${leaver} claim for the year under section 37 of the Indian Partnership Act, 1932?`,
      tables: [{ caption: `Figures on 31 March 2026 that concern ${leaver} (₹)`, head: ['Particulars', 'Amount'], rows: [[L.capital, num(capital)], [L.profit, num(share)], [L.drawn, num(drawn)], [L.interest, num(onDrawn)], [L.reserve, num(reserve)], [L.loss, num(loss)]] }],
    },
    conventions: ['Capitals fluctuate. Goodwill is adjusted through the capital accounts of the other partners and not shown in the books.', 'In (c) the share of profit is taken in the proportion of the unpaid amount to all the capital used, the unpaid amount included.'],
    checkpoints: [
      money('goodwill', `Share of ${leaver} in the goodwill`, of(goodwill), 'Average, then two years, then the share of this partner.'),
      money('due', `Amount due to ${leaver}`, due, 'Two of the figures in the table are for the whole firm.', (o) => capital + share - drawn - onDrawn + of(reserve - loss) + (o.goodwill ?? 0)),
      money('first', 'Payment on 31 March 2027, with interest', at(plan.map((p) => p.paid), 0), 'A third of the loan, and interest on the whole loan.', (o) => (((o.due ?? 0) - cash) * (100 + 3 * rate)) / 300),
      money('last', 'Payment on 31 March 2029, with interest', last.paid, 'In the last year only one part is outstanding.', (o) => (((o.due ?? 0) - cash) * (100 + rate)) / 300),
      money('claim', 'Best claim under section 37 for the year', best, 'Compare interest at the rate of the Act with the share of profit.', (o) => Math.max(((o.due ?? 0) * 6) / 100, (later * (o.due ?? 0)) / ((o.due ?? 0) + others))),
    ],
    answer: [
      {
        text: '**(a)**',
        tables: [
          account(`${leaver}’s Capital Account, year to 31 March 2026`, ['₹'], [
            ['To Drawings', drawn], ['To Interest on drawings', onDrawn], ['To Revaluation A/c, loss', of(loss)], ['To Bank', cash], [`To ${leaver}’s Loan A/c`, loan],
          ], [['By Balance b/d', capital], ['By Share of profit', share], ['By General reserve', of(reserve)], [`By ${stay[0]}’s and ${stay[1]}’s Capital A/c, goodwill`, of(goodwill)]]),
        ],
      },
      {
        text: '**(b)**',
        tables: plan.map((p, i) => account(`${leaver}’s Loan Account, year to ${END(i)}`, ['₹'], [['To Bank', p.paid], ...(p.closing > 0 ? [['To Balance c/d', p.closing] as const] : [])], [[i === 0 ? `By ${leaver}’s Capital A/c` : 'By Balance b/d', p.opening], [`By Interest at ${rate}%`, p.interest]])),
      },
      {
        text: [
          `**(c)** Interest: ${inr(due)} × 6% = ${inr(claim.interest)}. Share of profit: ${inr(later)} × ${inr(due)} ÷ ${inr(all)} = ${inr(claim.profit)}. ${leaver} can choose one of them and will claim **${inr(best)}**, besides the amount due.`,
          '',
          '**Working notes**',
          `1. Average profit: ${inr(sum(profits))} ÷ 3 = ${inr(avg)}. Goodwill: ${inr(avg)} × 2 = ${inr(goodwill)}. Share of ${leaver}: ${at(old, who)}/${s}, or ${inr(of(goodwill))}.`,
          `2. Amount due: ${inr(capital)} + ${inr(share)} + ${inr(of(reserve))} + ${inr(of(goodwill))} − ${inr(drawn)} − ${inr(onDrawn)} − ${inr(of(loss))} = ${inr(due)}. Loan: ${inr(due)} − ${inr(cash)} = ${inr(loan)}.`,
          `3. Equal part of the loan: ${inr(loan)} ÷ 3 = ${inr(loan / 3)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Goodwill valued, with ${inr(of(goodwill))} for ${leaver}`),
      step(1, 'Capital Account: profit, reserve and goodwill credited'),
      step(1, 'Capital Account: drawings, interest on them and the loss debited'),
      step(0.5, `Account closed with the payment and a loan of ${inr(loan)}`),
      step(1, `Loan Account: interest of each year on the amount outstanding`),
      step(1, `Loan Account: payments of ${plan.map((p) => inr(p.paid)).join(', ')}`),
      step(0.5, 'Section 37: both claims worked out'),
      step(1, `Section 37: the choice belongs to ${leaver}, who takes ${inr(best)}`),
    ],
    watch: [
      'The reserve and the loss are for the whole firm. Take the share only.',
      'The interest falls from year to year, because the loan becomes smaller.',
      'The two claims of section 37 are alternatives. Do not add them.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const names = /^(\w+), (\w+) and (\w+)/.exec(s.prompt.text)?.slice(1) ?? [];
  const o = ratioIn(s);
  const part = at(o, names.indexOf(/\. (\w+) retires/.exec(s.prompt.text)?.[1] ?? '')) / sum(o);
  const three = /which were ₹ ([\d,]+), ₹ ([\d,]+) and ₹ ([\d,]+)/.exec(s.prompt.text)?.slice(1).map((x) => Number(x.replace(/,/g, ''))) ?? [];
  const f = (l: string) => figure(s, l, 1);
  const goodwill = ((sum(three) * 2) / 3) * part;
  const due = f(L.capital) + f(L.profit) - f(L.drawn) - f(L.interest) + (f(L.reserve) - f(L.loss)) * part + goodwill;
  const loan = due - g(/₹ ([\d,]+) is paid at once/);
  const rate = g(/loan at (\d+)%/) / 100;
  const claim = Math.max(due * 0.06, g(/their work was ₹ ([\d,]+)/) / (1 + g(/used ₹ ([\d,]+) of their own/) / due));
  return agrees(s, Object.fromEntries(Object.entries({ goodwill, due, first: loan / 3 + loan * rate, last: (loan / 3) * (1 + rate), claim }).map(([k, v]) => [k, Math.round(v * 100) / 100])));
}

export const claimUnit = unitsFor('A44')(2, 'The claim of a retired partner until it is paid', 'A Capital Account, a Loan Account for three years and section 37', { build, verify });
