/** F02.d2: a pension planned backwards: the fund needed, what present savings become, and the yearly deposit. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { factorNamed, factorTable, factorText, fv, fva, grab, pva, rupeeCheck } from './F02.kit';
import { agrees, inr, step, unitsFor } from './kit';

const unitOf = unitsFor('F02');
const PEOPLE = ['Meenakshi', 'Imran', 'Lakshmi', 'Joseph', 'Harpreet', 'Sunita', 'Arvind', 'Nafisa'] as const;
const WORK = ['a dentist', 'an architect', 'a shop owner', 'a photographer', 'a tax adviser', 'a potter'] as const;

function build(rng: Rng): DeskSheet | null {
  const who = rng.pick(PEOPLE);
  const rate = rng.pick([7, 8, 9, 10]);
  const [n, m] = [rng.int(8, 15), rng.int(10, 20)];
  if (n === m) return null;
  const pension = rng.int(4, 16) * 50_000;
  const saved = rng.int(3, 20) * 50_000;
  const [income, single, series] = [pva(rate, m), fv(rate, n), fva(rate, n)];
  const need = Math.round(pension * income);
  const grown = Math.round(saved * single);
  const gap = need - grown;
  if (gap < 0.35 * need || grown < 0.1 * need) return null;
  const deposit = Math.round(gap / series);
  const early = Math.round(gap / (series * (1 + rate / 100)));
  const text = {
    income: `Present value of ₹ 1 a year for ${m} years`,
    single: `₹ 1 grows in ${n} years to`,
    series: `₹ 1 at the end of each year for ${n} years grows to`,
  };
  return {
    prompt: {
      text: `${who}, ${rng.pick(WORK)}, will stop work exactly ${n} years from today and then wants a pension of ${inr(pension)} at the end of each year for ${m} years. The first payment of the pension comes one year after the last day of work. ${who} has savings of ${inr(saved)} today. All money earns ${rate}% a year, before and after that day.\n\n(a) How large must the fund be on the last day of work?\n(b) How much of it will today’s savings supply?\n(c) What equal sum must be saved at the end of each of the ${n} years to supply the rest?\n(d) How much would each sum be if the ${n} deposits were made at the start of each year, the first of them today?\n(e) Name two other changes to the plan that would lower the yearly saving, and say why each works.`,
      tables: [factorTable(rate, [[text.income, income], [text.single, single], [text.series, series]])],
    },
    conventions: ['Interest is compounded once a year. Nothing is left over at the end of the pension.', 'Use the factors given, and round amounts to the nearest rupee. Ignore income tax and rising prices.'],
    checkpoints: [
      rupeeCheck('need', 'Fund needed on the last day of work', need, 'It is the present value, on that day, of the pension payments.'),
      rupeeCheck('grown', 'What today’s savings will have become', grown, 'One sum grows for all the years of work.'),
      rupeeCheck('gap', 'Still to be supplied by yearly saving', gap, 'Compare the two sums on the same day.', (o) => (o.need ?? 0) - (o.grown ?? 0), 2),
      rupeeCheck('deposit', 'Yearly sum at the end of each year', deposit, 'The deposits have to grow to the gap, so use the future value factor.', (o) => (o.gap ?? 0) / series, 1),
      rupeeCheck('early', 'Yearly sum at the start of each year', early, 'Each deposit earns interest for one year more.', (o) => (o.gap ?? 0) / (series * (1 + rate / 100)), 1),
    ],
    answer: [
      { text: `**(a) Fund needed**\nThe pension is an ordinary annuity seen from the last day of work.\n${inr(pension)} × ${factorText(income)} = **${inr(need)}**.` },
      { text: `**(b) Today’s savings**\n${inr(saved)} × ${factorText(single)} = **${inr(grown)}** on the last day of work.` },
      { text: `**(c) Yearly saving at the end of each year**\nStill needed: ${inr(need)} − ${inr(grown)} = **${inr(gap)}**.\nYearly sum: ${inr(gap)} ÷ ${factorText(series)} = **${inr(deposit)}**.` },
      { text: `**(d) Saving at the start of each year**\nEvery deposit earns interest for one more year, so the factor is ${factorText(series)} × ${toDecimals(1 + rate / 100, 2)} = ${toDecimals(series * (1 + rate / 100), 5)}.\nYearly sum: ${inr(gap)} ÷ ${toDecimals(series * (1 + rate / 100), 5)} = **${inr(early)}**.` },
      {
        text: `**(e) Two other changes** (any two)\n- **Work longer.** There are more deposits, each earns for longer, and today’s savings grow for longer too.\n- **Take a smaller pension, or one for fewer years.** The fund needed on the last day of work becomes smaller.\n- **Let the deposits rise each year with income.** The first ones can then be smaller, though the later ones are larger.\n- **Earn a higher return.** Interest supplies more of the fund, but a higher return usually brings more risk.`,
      },
    ],
    guide: [
      step(1, `Fund needed as a present value on the last day of work: ${inr(need)}`),
      step(1, `Today’s savings grown to the same day: ${inr(grown)}`),
      step(1, `Gap found by comparing the two on one date: ${inr(gap)}`),
      step(1, `Yearly sum at the end of each year: ${inr(deposit)}`),
      step(1, `Yearly sum at the start of each year: ${inr(early)}`),
      step(1, 'One other change to the plan, with the reason why it lowers the saving'),
      step(1, 'A second change, with its reason'),
    ],
    watch: [
      'Work on **one date**: the last day of work. Do not set today’s savings against a sum needed years later.',
      'The pension needs a **present** value factor and the deposits a **future** value factor.',
      'Deposits that start earlier are smaller, and not larger.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [pension, saved, rate] = [grab(s, /pension of ₹ ([\d,]+) at/), grab(s, /savings of ₹ ([\d,]+) today/), grab(s, /earns (\d+)% a year/)];
  const need = Math.round(pension * factorNamed(s, 'Present value'));
  const grown = Math.round(saved * factorNamed(s, 'grows in'));
  const f = factorNamed(s, 'at the end of each year');
  return agrees(s, { need, grown, gap: need - grown, deposit: Math.round((need - grown) / f), early: Math.round((100 * (need - grown)) / (f * (100 + rate))) });
}

export const pensionUnit = unitOf(2, 'Saving for a pension', 'The fund needed, what present savings supply, the yearly deposit in two forms, and ways to lower it', { build, verify });
