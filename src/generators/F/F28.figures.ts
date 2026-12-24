/** F28 figure templates: losses run through the layers of a capital stack, secured claims, covenants with room to spare, and cross default. */
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion } from '@/content/types';
import type { Rng } from '../rng';
import type { Template } from '../api';
import { RUPEES, TWO_PLACES, err, figureTemplate, grab, pct, percents, pickCompany, readNumber, rupees, twoMarks, type OptionFormat } from './F16.shared';

const PERCENT_2: OptionFormat = { dp: 2, text: (n) => `${toDecimals(n, 2)}%`, roundingNote: 'Percentages in the options are rounded to two decimal places.' };
const L = 100_000;
const lakhs = (rng: Rng, lo: number, hi: number, by: number) => rng.step(lo, hi, by) * L;
const half = (n: number) => Math.abs(((n * 100) % 1) - 0.5) < 1e-4;

interface Stack {
  senior: number;
  junior: number;
  equity: number;
  total: number;
}
function stack(rng: Rng): Stack {
  const [senior, junior, equity] = [lakhs(rng, 200, 700, 20), lakhs(rng, 60, 300, 10), lakhs(rng, 80, 400, 10)];
  return { senior, junior, equity, total: senior + junior + equity };
}
const layers = (s: Stack) => ({
  head: ['Layer', 'Amount'],
  rows: [['Senior loan', rupees(s.senior)], ['Mezzanine loan', rupees(s.junior)], ['Equity', rupees(s.equity)]],
});
const amountOf = (q: McqQuestion, name: string) => readNumber(q.prompt.tables?.[0]?.rows.find((r) => r[0] === name)?.[1] ?? '');
const ORDER = 'Each layer is paid in full before the next one gets anything. Interest and costs of the sale are left out.';

const paidToMezzanine = figureTemplate({
  id: 'F28.paid-to-the-mezzanine-lender',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const s = stack(rng);
    const got = Math.round((s.junior * rng.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8])) / 10_000) * 10_000;
    const value = s.senior + got;
    return {
      text: `${pickCompany(rng)} built a hotel with the funds in the table. The business fails, and the hotel is sold for ${rupees(value)}. How much does the mezzanine lender get?`,
      tables: [layers(s)],
      conventions: [ORDER],
      hints: ['Who is paid first, and what is left after that?'],
      working: [
        { title: 'Senior lender', text: `${rupees(s.senior)}, paid in full` },
        { title: 'Mezzanine lender', text: `${rupees(value)} − ${rupees(s.senior)} = ${rupees(got)}` },
        { title: 'Equity', text: 'Nothing is left' },
      ],
      explanation: `The mezzanine lender gets ${rupees(got)} of ${rupees(s.junior)}. The senior lender is paid in full, and the shareholders lose everything.`,
      answer: got,
      errors: [
        err(s.junior, 'Took the mezzanine loan as paid in full.', 'After the senior lender, less than the whole of this loan is left.', true),
        err((value * s.junior) / s.total, 'Shared the money out in proportion to all three layers.', 'The layers are paid one after the other, and not side by side.'),
        err((value * s.junior) / (s.senior + s.junior), 'Shared the money between the two lenders in proportion.', 'The senior lender comes first and is paid in full.'),
        err(s.junior - got, 'Gave the loss of the mezzanine lender.', 'The question asks for what is paid.'),
        err(got / 2, 'Shared the rest equally with the shareholders.', 'Shareholders get nothing until all lenders are paid.'),
      ],
    };
  },
  check: (q) => Math.min(grab(q, /sold for ₹ ([\d,]+)/) - amountOf(q, 'Senior loan'), amountOf(q, 'Mezzanine loan')),
});

const cushion = figureTemplate({
  id: 'F28.fall-in-value-that-the-senior-lender-can-bear',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PERCENT_2,
  build(rng) {
    const s = stack(rng);
    const answer = (100 * (s.junior + s.equity)) / s.total;
    if (half(answer) || answer < 25 || answer > 70) return null;
    return {
      text: `A shopping centre of ${pickCompany(rng)} was built with the funds in the table, and is worth what it cost. By what part can its value fall before the senior lender begins to lose?`,
      tables: [layers(s)],
      conventions: [ORDER, TWO_PLACES],
      hints: ['Which layers take the losses before the senior lender does?'],
      working: [
        { title: 'Layers paid after the senior loan', text: `${rupees(s.junior)} + ${rupees(s.equity)} = ${rupees(s.junior + s.equity)}` },
        { title: 'Value now', text: rupees(s.total) },
        { title: 'Part', text: `${rupees(s.junior + s.equity)} ÷ ${rupees(s.total)} = ${pct(answer)}` },
      ],
      explanation: `The value can fall by ${pct(answer)}. Equity and the mezzanine loan take the first ${rupees(s.junior + s.equity)} of any loss. This is the cushion of the senior loan.`,
      answer,
      errors: [
        err((100 * s.equity) / s.total, 'Counted equity only as a cushion.', 'The mezzanine loan takes losses before the senior loan too.', true),
        err((100 * s.senior) / s.total, 'Gave the part that the senior loan has in the whole.', 'That is what must be left, and not what can be lost.'),
        err((100 * (s.junior + s.equity)) / s.senior, 'Set the cushion against the senior loan.', 'The fall is measured on the value of the whole.'),
        err((100 * s.junior) / s.total, 'Counted the mezzanine loan only.', 'Equity takes the first losses.'),
      ],
    };
  },
  check: (q) => 100 - (100 * amountOf(q, 'Senior loan')) / (amountOf(q, 'Senior loan') + amountOf(q, 'Mezzanine loan') + amountOf(q, 'Equity')),
});

const equityReturn = figureTemplate({
  id: 'F28.return-left-for-equity',
  conceptId: 'c3',
  difficulty: 'complex',
  format: PERCENT_2,
  build(rng) {
    const s = stack(rng);
    const [a, b] = [rng.int(8, 10), rng.int(12, 16)];
    const earned = rng.int(11, 15);
    const income = (s.total * earned) / 100;
    const [ia, ib] = [(s.senior * a) / 100, (s.junior * b) / 100];
    const left = income - ia - ib;
    const answer = (100 * left) / s.equity;
    if (answer < 6 || answer > 40 || half(answer) || Math.abs(answer - earned) < 1) return null;
    return {
      text: `An office block of ${pickCompany(rng)} was built with the funds in the table. It brings in ${rupees(income)} a year after all running costs. Interest is ${a}% on the senior loan and ${b}% on the mezzanine loan. What return does this leave for the equity?`,
      tables: [layers(s)],
      conventions: ['Taxes are left out.', TWO_PLACES],
      hints: ['Pay each lender first. What is left belongs to the shareholders.'],
      working: [
        { title: 'Senior interest', text: `${a}% of ${rupees(s.senior)} = ${rupees(ia)}` },
        { title: 'Mezzanine interest', text: `${b}% of ${rupees(s.junior)} = ${rupees(ib)}` },
        { title: 'Left for equity', text: `${rupees(income)} − ${rupees(ia)} − ${rupees(ib)} = ${rupees(left)}` },
        { title: 'Return', text: `${rupees(left)} ÷ ${rupees(s.equity)} = ${pct(answer)}` },
      ],
      explanation: `The equity earns ${pct(answer)}, while the whole block earns ${earned}% on its cost. The shareholders get what is left, so their return moves the most, both up and down.`,
      answer,
      errors: [
        err((100 * (income - ia)) / s.equity, 'Left out the interest on the mezzanine loan.', 'Both lenders are paid before the shareholders.', true),
        err(earned, 'Gave the return on the whole of the funds.', 'The lenders get fixed rates, and the shareholders get what is left.'),
        err((100 * left) / (s.equity + s.junior), 'Counted the mezzanine loan as equity.', 'It has had its interest already, and is a loan.'),
        err((100 * (income - ((s.senior + s.junior) * a) / 100)) / s.equity, 'Used the senior rate for both loans.', 'The mezzanine lender bears more risk and asks for more.'),
        err((100 * (income - ((s.senior + s.junior) * b) / 100)) / s.equity, 'Used the mezzanine rate for both loans.', 'The senior loan has a lower rate.'),
      ],
    };
  },
  check: (q) => {
    const [a, b] = percents(q) as [number, number];
    const left = grab(q, /brings in ₹ ([\d,]+)/) - (amountOf(q, 'Senior loan') * a + amountOf(q, 'Mezzanine loan') * b) / 100;
    return (100 * left) / amountOf(q, 'Equity');
  },
});

const lossByLayer = figureTemplate({
  id: 'F28.loss-of-the-mezzanine-lender',
  conceptId: 'c3',
  difficulty: 'complex',
  format: PERCENT_2,
  build(rng) {
    const s = stack(rng);
    const fall = rng.step(30, 65, 5);
    const lost = (s.total * fall) / 100;
    const loss = lost - s.equity;
    const answer = (100 * loss) / s.junior;
    if (loss <= 0.12 * s.junior || loss >= 0.88 * s.junior || half(answer)) return null;
    return {
      text: `${pickCompany(rng)} paid for a warehouse with the funds in the table. Its value now falls by ${fall}% of what it cost, and it has to be sold. What part of the mezzanine loan is lost?`,
      tables: [layers(s)],
      conventions: [ORDER, TWO_PLACES],
      hints: ['Which layer bears the first loss, and how much of it can that layer take?'],
      working: [
        { title: 'Loss in all', text: `${fall}% of ${rupees(s.total)} = ${rupees(lost)}` },
        { title: 'Borne by equity', text: rupees(s.equity) },
        { title: 'Borne by the mezzanine loan', text: `${rupees(lost)} − ${rupees(s.equity)} = ${rupees(loss)}` },
        { title: 'Part lost', text: `${rupees(loss)} ÷ ${rupees(s.junior)} = ${pct(answer)}` },
      ],
      explanation: `${pct(answer)} of the mezzanine loan is lost. Equity is wiped out, and the senior lender loses nothing.`,
      answer,
      errors: [
        err(fall, 'Spread the loss evenly over all layers.', 'Equity bears it first, and then the mezzanine loan.', true),
        err(100 - answer, 'Gave the part that is paid back.', 'The question asks for the part that is lost.'),
        err((100 * loss) / (s.junior + s.senior), 'Spread the rest of the loss over both loans.', 'The senior loan loses nothing while any of the mezzanine loan is left.'),
        err((100 * loss) / lost, 'Set the loss of this lender against the loss in all.', 'Compare it with the amount of the loan.'),
        err((100 * loss) / s.equity, 'Set the loss of this lender against the equity.', 'Compare it with the amount of the mezzanine loan.'),
      ],
    };
  },
  check: (q) => {
    const [a, b, c] = [amountOf(q, 'Senior loan'), amountOf(q, 'Mezzanine loan'), amountOf(q, 'Equity')];
    const value = (a + b + c) * (1 - percents(q)[0]! / 100);
    return 100 - (100 * (value - a)) / b;
  },
});

// ---------------------------------------------------------------- c4: collateral

const secondCharge = figureTemplate({
  id: 'F28.loan-against-a-second-charge',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const value = lakhs(rng, 100, 900, 20);
    const margin = rng.pick([20, 25, 30, 35, 40]);
    const first = lakhs(rng, 20, 400, 10);
    const base = (value * (100 - margin)) / 100;
    const answer = base - first;
    if (answer < 0.15 * value || first < 0.15 * value) return null;
    return {
      text: `${pickCompany(rng)} owns a building worth ${rupees(value)}. A bank holds the first charge on it for a loan of ${rupees(first)}. A second lender keeps a margin of ${margin}% on the value of the building and counts the first loan as well. How much will it lend at most?`,
      hints: ['First find how much may be owed on the building in all.'],
      working: [
        { title: 'Loans in all against the building', text: `${100 - margin}% of ${rupees(value)} = ${rupees(base)}` },
        { title: 'Less the first loan', text: `${rupees(base)} − ${rupees(first)} = ${rupees(answer)}` },
      ],
      explanation: `It will lend up to ${rupees(answer)}. If the building has to be sold, the first bank is paid first, so the second lender looks at what is left for it.`,
      answer,
      errors: [
        err(base, 'Overlooked the first charge.', 'The first bank is paid before the second lender.', true),
        err(value - first, 'Left out the margin.', 'The margin guards the lender against a fall in value.'),
        err(((value - first) * (100 - margin)) / 100, 'Took the margin on what the first bank leaves over.', 'The margin is kept on the value of the building.'),
        err((value * margin) / 100, 'Gave the margin itself.', 'The margin is the part against which nobody lends.'),
        err(base - 1.25 * first, 'Added a margin to the first loan too.', 'The first loan counts at its amount.'),
      ],
    };
  },
  check: (q) => grab(q, /worth ₹ ([\d,]+)/) * (1 - percents(q)[0]! / 100) - grab(q, /loan of ₹ ([\d,]+)/),
});

const unsecuredShare = figureTemplate({
  id: 'F28.paid-to-unsecured-creditors',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const loan = lakhs(rng, 100, 500, 10);
    const plant = Math.round((loan * rng.pick([0.6, 0.7, 0.8, 0.9])) / L) * L;
    const short = loan - plant;
    const open = lakhs(rng, 50, 400, 10);
    const rate = rng.pick([20, 25, 30, 40, 50, 60]);
    const other = ((short + open) * rate) / 100;
    const answer = (open * rate) / 100;
    if (short < 10 * L || other % 10_000 !== 0) return null;
    return {
      text: `${pickCompany(rng)} is wound up. A bank lent it ${rupees(loan)} with a fixed charge on the plant, which is sold for ${rupees(plant)}. The other assets, on which there is no charge, bring ${rupees(other)}. Unsecured creditors are owed ${rupees(open)}. What the plant does not cover, the bank claims side by side with them. How much do the unsecured creditors get in all, without the bank?`,
      conventions: ['Costs of the winding-up and all other claims are left out.'],
      hints: ['How large are all the claims on the other assets together?'],
      working: [
        { title: 'Not covered by the plant', text: `${rupees(loan)} − ${rupees(plant)} = ${rupees(short)}` },
        { title: 'Claims on the other assets', text: `${rupees(short)} + ${rupees(open)} = ${rupees(short + open)}` },
        { title: 'Paid on each rupee', text: `${rupees(other)} ÷ ${rupees(short + open)} = ${rate} paise` },
        { title: 'Unsecured creditors', text: `${rupees(open)} × ${rate}% = ${rupees(answer)}` },
      ],
      explanation: `They get ${rupees(answer)}, or ${rate} paise in the rupee. For the part of its loan that the plant does not cover, the bank has no security, and here it shares with the others.`,
      answer,
      errors: [
        err(Math.min(other, open), 'Left out the claim of the bank for the rest of its loan.', 'The bank shares in the other assets for what the plant did not cover.', true),
        err(((plant + other) * open) / (loan + open), 'Shared the price of the plant among all creditors.', 'The plant is charged to the bank, which alone is paid out of it.'),
        err(Math.abs(other - short), 'Paid the rest of the bank’s loan first.', 'Beyond its security, the bank has no priority here.'),
        err((other * open) / (loan + open), 'Let the bank claim its whole loan once more.', 'What the plant brought has been paid already.'),
        err((other * short) / (short + open), 'Gave what the bank gets out of the other assets.', 'The question asks for the unsecured creditors without the bank.'),
      ],
    };
  },
  check: (q) => {
    const [loan, plant, other, open] = [grab(q, /lent it ₹ ([\d,]+)/), grab(q, /sold for ₹ ([\d,]+)/), grab(q, /bring ₹ ([\d,]+)/), grab(q, /are owed ₹ ([\d,]+)/)];
    return (other * open) / (loan - plant + open);
  },
});

// ---------------------------------------------------------------- c6: financial covenants

const coverRoom = figureTemplate({
  id: 'F28.room-under-an-interest-cover-covenant',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [loan, rate, need] = [lakhs(rng, 100, 600, 20), rng.int(8, 12), rng.pick([1.5, 2, 2.5, 3])];
    const interest = (loan * rate) / 100;
    const floor = interest * need;
    const ebit = Math.round((floor * rng.pick([1.2, 1.3, 1.4, 1.5, 1.7])) / 10_000) * 10_000;
    const answer = ebit - floor;
    return {
      text: `${pickCompany(rng)} has a loan of ${rupees(loan)} at ${rate}%. A covenant says that profit before interest and tax must be at least ${need} times the interest. This profit is now ${rupees(ebit)}. By how much can it fall before the covenant is broken?`,
      hints: ['What is the lowest profit that still meets the covenant?'],
      working: [
        { title: 'Interest', text: `${rate}% of ${rupees(loan)} = ${rupees(interest)}` },
        { title: 'Lowest profit allowed', text: `${need} × ${rupees(interest)} = ${rupees(floor)}` },
        { title: 'Room', text: `${rupees(ebit)} − ${rupees(floor)} = ${rupees(answer)}` },
      ],
      explanation: `It can fall by ${rupees(answer)}. Cover is ${toDecimals(ebit / interest, 2)} times now, and ${need} times is the limit.`,
      answer,
      errors: [
        err(ebit - interest, 'Took a cover of once as the limit.', `The covenant asks for ${need} times the interest.`, true),
        err(floor, 'Gave the lowest profit allowed.', 'The question asks how far it is to that level.'),
        err(ebit - floor - interest, 'Took off the interest once more.', 'The covenant looks at profit before interest.'),
        err((ebit - interest) / need, 'Divided the profit after interest by the limit.', 'Multiply the interest by the limit, and compare.'),
        err((ebit * 1) / need - interest, 'Scaled the profit down instead of the interest up.', 'The fall is measured in profit, so work with the lowest profit allowed.'),
      ],
    };
  },
  check: (q) => grab(q, /is now ₹ ([\d,]+)/) - (grab(q, /at least ([\d.]+\d|\d) times/) * grab(q, /loan of ₹ ([\d,]+)/) * percents(q)[0]!) / 100,
});

const dividendRoom = figureTemplate({
  id: 'F28.dividend-under-a-debt-equity-covenant',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const limit = rng.pick([1.25, 1.5, 2, 2.5]);
    const floor = lakhs(rng, 80, 400, 10);
    const debt = floor * limit;
    const answer = lakhs(rng, 10, 120, 5);
    const equity = floor + answer;
    if (answer > 0.5 * floor || debt === equity) return null;
    return {
      text: `${pickCompany(rng)} has loans of ${rupees(debt)} and shareholders’ funds of ${rupees(equity)}. A covenant says that debt may not be more than ${limit} times the shareholders’ funds. The company wants to pay a dividend out of cash in hand. What is the highest dividend that keeps the covenant?`,
      conventions: ['Loans stay as they are.'],
      hints: ['A dividend lowers the shareholders’ funds. How low may they go?'],
      working: [
        { title: 'Lowest shareholders’ funds allowed', text: `${rupees(debt)} ÷ ${limit} = ${rupees(floor)}` },
        { title: 'Highest dividend', text: `${rupees(equity)} − ${rupees(floor)} = ${rupees(answer)}` },
      ],
      explanation: `The dividend may be ${rupees(answer)} at most. Then debt is just ${limit} times the shareholders’ funds.`,
      answer,
      errors: [
        err(equity * limit - debt, 'Worked out the new debt that is allowed.', 'A dividend lowers the lower part of the ratio, and leaves the debt as it is.', true),
        err(Math.abs(equity - debt), 'Set debt and shareholders’ funds level.', `The covenant allows ${limit} times, and not once.`),
        err(answer / limit, 'Divided the room by the limit once more.', 'The room is already in rupees of shareholders’ funds.'),
        err(floor, 'Gave the funds that must stay.', 'The dividend is what may go.'),
        err(equity / limit, 'Divided the wrong figure by the limit.', 'The debt is given, so divide the debt by the limit.'),
      ],
    };
  },
  check: (q) => grab(q, /funds of ₹ ([\d,]+)/) - grab(q, /loans of ₹ ([\d,]+)/) / grab(q, /more than ([\d.]+\d|\d) times/),
});

// ---------------------------------------------------------------- c7: cross default

const crossDefault = figureTemplate({
  id: 'F28.debt-that-falls-due-by-cross-default',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const missed = lakhs(rng, 20, 60, 5);
    const [a, b, c, d] = [lakhs(rng, 100, 400, 20), lakhs(rng, 100, 500, 20), lakhs(rng, 100, 500, 20), lakhs(rng, 60, 400, 20)];
    const [low, high] = [missed - lakhs(rng, 5, 10, 5), missed + lakhs(rng, 10, 50, 10)];
    if (new Set([a, b, c, d]).size < 4 || low <= 0) return null;
    const answer = a + b;
    const rows = rng.shuffle([
      [rupees(b), `Yes, if more than ${rupees(low)} is missed elsewhere`],
      [rupees(c), `Yes, if more than ${rupees(high)} is missed elsewhere`],
      [rupees(d), 'No'],
    ]);
    return {
      text: `${pickCompany(rng)} has four loans. It does not pay an instalment of ${rupees(missed)} on Loan A, and the days of grace run out. All lenders use every right that they have. Loan A may be called back in full. How much debt falls due at once?`,
      tables: [{ head: ['Loan', 'Balance', 'Cross default clause'], rows: [['Loan A', rupees(a), 'No'], ...rows.map((r, i) => [`Loan ${'BCD'.charAt(i)}`, ...r])] }],
      conventions: ['The limits refer to the single payment missed on another loan.', 'The instalment is part of the balance of Loan A.'],
      hints: ['Go through the loans one by one. Is there a clause, and is its limit passed?'],
      working: [
        { title: 'Loan A', text: `${rupees(a)}, called back because of its own default` },
        { title: 'Clause with the lower limit', text: `${rupees(missed)} is more than ${rupees(low)}, so ${rupees(b)} falls due` },
        { title: 'Clause with the higher limit', text: `${rupees(missed)} is not more than ${rupees(high)}, so this loan is not affected` },
        { title: 'Total', text: `${rupees(a)} + ${rupees(b)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)} falls due, although only ${rupees(missed)} was missed. This is how a cross default clause spreads trouble from one loan to others.`,
      answer,
      errors: [
        err(a, 'Counted Loan A only.', 'Another lender has a cross default clause whose limit has been passed.', true),
        err(a + b + c, 'Overlooked the limit in one clause.', `A clause applies only if more than its limit is missed.`),
        err(a + b + c + d, 'Counted all loans.', 'One loan has no such clause, and in another the limit has not been passed.'),
        err(b, 'Left out Loan A itself.', 'The loan in default falls due as well.'),
        err(a + c, 'Exchanged the two limits.', 'The clause with the lower limit applies, and not the one with the higher.'),
      ],
    };
  },
  check: (q) => {
    const missed = grab(q, /instalment of ₹ ([\d,]+)/);
    return (q.prompt.tables?.[0]?.rows ?? []).reduce((sum, r) => {
      const limit = /more than (₹ [\d,]+)/.exec(r[2] ?? '')?.[1];
      return sum + (r[0] === 'Loan A' || (limit !== undefined && missed > readNumber(limit)) ? readNumber(r[1] ?? '') : 0);
    }, 0);
  },
});

export const figureTemplates: Template[] = [
  paidToMezzanine, cushion, secondCharge, coverRoom, equityReturn, lossByLayer, unsecuredShare, dividendRoom, crossDefault,
].map((t) => twoMarks(t));
