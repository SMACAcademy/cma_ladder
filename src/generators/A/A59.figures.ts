/**
 * A59 figure templates: a cost on the accrual basis, what prudence records, the effect of a new stock formula,
 * and three tests of size: small company, Ind AS, and net worth. Each `check` works the answer again from the question.
 */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { RUPEES, computedTextTemplate, count, err, figureTemplate, rupees as r, val } from '../C/costing.shared';
import { pickCompany, signedErrors, twoMarks } from './A60.shared';

// ---------------------------------------------------------------- c5, c6: accrual and prudence

const PAID = 'Rent paid in the year to 31 March 2027';
const OLD = 'Of this, rent for March 2026';
const AHEAD = 'Of this, rent for April 2027';
const DUE = 'Rent for March 2027, unpaid on 31 March 2027';
const accrual = figureTemplate({
  id: 'A59.cost-on-the-accrual-basis',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const paid = 1000 * rng.int(300, 900);
    const [old, ahead, due] = [1000 * rng.int(15, 60), 1000 * rng.int(15, 60), 1000 * rng.int(15, 60)];
    if (new Set([old, ahead, due]).size < 3 || Math.abs(due - old - ahead) < 3000) return null;
    const answer = paid - old - ahead + due;
    return {
      text: `${pickCompany(rng)} has several rented shops. What is the cost of rent for the year to 31 March 2027 under the accrual assumption?`,
      tables: [table(['Item', 'Amount'], [[PAID, r(paid)], [OLD, r(old)], [AHEAD, r(ahead)], [DUE, r(due)]])],
      hints: ['To which year does each part belong?'],
      working: [{ title: 'Cost of the year', text: `${r(paid)} - ${r(old)} - ${r(ahead)} + ${r(due)} = ${r(answer)}` }],
      explanation: 'A cost belongs to the period to which it relates, and not to the period in which it is paid.',
      answer,
      errors: [
        err(paid, 'Took what was paid.', 'That is the cash basis. Two parts of it belong to other years, and one part is still unpaid.', true),
        err(paid - old - ahead, 'Left out the unpaid rent.', 'The rent for March 2027 belongs to this year.'),
        err(paid - ahead + due, 'Left in the rent of the year before.', 'The rent for March 2026 was a cost of 2025-26.'),
        err(paid - old + due, 'Left in the rent of the next year.', 'The rent for April 2027 is paid in advance.'),
        err(paid + due, 'Only added the unpaid rent.', 'The rents of the other two years have to be taken out as well.'),
        err(paid - old - ahead - due, 'Deducted the unpaid rent.', 'It is a cost of this year, so it is added.'),
      ],
    };
  },
  check: (q) => val(q, PAID) - val(q, OLD) - val(q, AHEAD) + val(q, DUE),
});

const CLAIM = 'Damages for a faulty delivery in January, likely to be paid: best estimate';
const SPOILT = 'Loss on goods damaged by rain in February';
const ORDER = 'Profit hoped for on an order to be signed in May';
const FEAR = 'Loss that a general fall in trade might bring next year';
const prudence = figureTemplate({
  id: 'A59.what-prudence-records',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [claim, spoilt, order, fear] = [5000 * rng.int(10, 60), 5000 * rng.int(8, 50), 5000 * rng.int(10, 70), 5000 * rng.int(10, 60)];
    if (new Set([claim, spoilt, order, fear, claim + spoilt]).size < 5) return null;
    return {
      text: `On 31 March 2027 ${pickCompany(rng)} looks at the matters below. None has been recorded yet. By how much do they reduce the profit of 2026-27?`,
      tables: [table(['Matter', 'Amount'], [[CLAIM, r(claim)], [SPOILT, r(spoilt)], [ORDER, r(order)], [FEAR, r(fear)]])],
      hints: ['Which losses come from something that has already happened?', 'Is a profit recorded before it is earned?'],
      working: [{ title: 'Losses of the year', text: `${r(claim)} + ${r(spoilt)} = ${r(claim + spoilt)}` }],
      explanation: 'Known losses and liabilities are provided for, on a best estimate if need be. Profits are not anticipated. A mere fear about next year is not a loss of this one.',
      answer: claim + spoilt,
      errors: [
        err(spoilt, 'Left out the damages, as the exact sum is not known.', 'A best estimate is enough for a liability that is likely.', true),
        err(claim + spoilt - order, 'Set the hoped-for profit against the losses.', 'A profit is not anticipated.'),
        err(claim + spoilt + fear, 'Added a loss that may come next year.', 'Nothing has happened yet that would make it a loss of this year.'),
        err(claim, 'Left out the damaged goods.', 'The loss has already happened.'),
        err(claim + spoilt + fear - order, 'Recorded everything on the list.', 'The hoped-for profit and the fear of a fall in trade are both left out.'),
      ],
    };
  },
  check: (q) => val(q, CLAIM) + val(q, SPOILT),
});

// ---------------------------------------------------------------- c7: a new stock formula

const effect = (n: number) => `Profit is ${n > 0 ? 'higher' : 'lower'} by ${r(Math.abs(n))}`;
const formula = computedTextTemplate({
  id: 'A59.effect-of-a-new-stock-formula',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const [a, b] = [100 * rng.int(2, 12), 100 * rng.int(2, 12)];
    const p = 5 * rng.int(20, 60);
    const up = 5 * rng.int(2, 12) * (rng.next() < 0.6 ? 1 : -1);
    const q = p + up;
    const left = 100 * rng.int(1, b / 100);
    const mean = (a * p + b * q) / (a + b);
    if (a === b || q < 50 || !Number.isInteger(mean)) return null;
    const answer = left * (mean - q);
    const errors = signedErrors(rng, answer, [
      err(left * ((p + q) / 2 - q), 'Took the plain average of the two prices.', 'The average is weighted by the units of each lot.', true),
      err(left * (p - q), 'Valued the closing stock at the price of the first lot.', 'Weighted average gives one price for all units.'),
      err((a + b - left) * (mean - q), 'Applied the difference to the units sold.', 'It is the closing stock whose value changes.'),
      err((a + b) * (mean - q), 'Applied the difference to all the units bought.', 'Only the units still in hand are valued on 31 March.'),
    ], effect, { mistake: 'Took the direction the wrong way round.', why: 'A lower closing stock means a higher cost of goods sold and a lower profit.' });
    if (errors === null) return null;
    return {
      text: `${pickCompany(rng)} began to trade on 1 April 2026. It bought ${count(a)} units at ${r(p)} and later ${count(b)} units at ${r(q)}. On 31 March 2027, ${count(left)} units were in hand. The draft accounts value them by FIFO. The company now decides on the weighted average for the year. How does this change the profit of 2026-27?`,
      conventions: ['The weighted average is taken over all the units bought in the year.'],
      hints: ['Value the closing stock both ways.', 'Does a higher closing stock raise or lower the profit?'],
      working: [
        { title: 'FIFO', text: `${count(left)} × ${r(q)} = ${r(left * q)}` },
        { title: 'Weighted average', text: `(${count(a)} × ${r(p)} + ${count(b)} × ${r(q)}) ÷ ${count(a + b)} = ${r(mean)}; ${count(left)} × ${r(mean)} = ${r(left * mean)}` },
        { title: 'Effect', text: effect(answer) },
      ],
      explanation: 'The formula for the cost of goods is an accounting policy. When a company replaces a formula that it has used in published accounts, AS 1 asks for the amount of this effect to be disclosed, if it is material.',
      correct: effect(answer),
      errors,
    };
  },
  check: (q) => {
    const [a = NaN, b = NaN, left = NaN] = [...q.prompt.text.matchAll(/([\d,]+) units/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
    const [p = NaN, second = NaN] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
    return effect(Math.round((left * (a * p + b * second)) / (a + b) - left * second));
  },
});

// ---------------------------------------------------------------- c2, c4: tests of size

const cr = (n: number) => `₹ ${n} crore`;
const crore = (s: string | undefined) => Number(/₹ (\d+) crore/.exec(s ?? '')?.[1]);
const NAMES = ['P Ltd', 'Q Ltd', 'R Ltd', 'S Ltd'] as const;
interface Row { cells: string[]; mistake: string; why: string; key?: true }

/** Puts four rows in random order, names them, and makes the first given one the right answer. */
const fourRows = (rng: Rng, rows: readonly Row[]) => {
  const order = rng.shuffle([0, 1, 2, 3]);
  const nameOf = (i: number) => NAMES[order.indexOf(i)] as string;
  return {
    rows: order.map((i, at) => [NAMES[at] as string, ...(rows[i] as Row).cells]),
    correct: nameOf(0),
    errors: rows.slice(1).map((x, i) => (x.key ? err(nameOf(i + 1), x.mistake, x.why, true) : err(nameOf(i + 1), x.mistake, x.why))),
  };
};
/** Every row that passes the test: there has to be exactly one. */
const only = (q: McqQuestion, test: (row: string[]) => boolean) => {
  const hits = (q.prompt.tables?.[0]?.rows ?? []).filter(test);
  return hits.length === 1 ? (hits[0]?.[0] as string) : 'none or several';
};

const smallCompany = computedTextTemplate({
  id: 'A59.which-is-a-small-company',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const t = rng.int(228, 249);
    const other = rng.int(251 - t + 2, 40);
    const f = fourRows(rng, [
      { cells: ['Not listed', cr(t), cr(other), cr(rng.int(36, 50)), cr(rng.int(20, 35))], mistake: '', why: '' },
      { cells: ['Not listed', cr(rng.int(120, 240)), cr(rng.int(1, 9)), cr(rng.int(55, 90)), cr(rng.int(20, 48))], mistake: 'Looked at the borrowings of the last day only.', why: 'The limit of ₹ 50 crore holds for every day of the year before.', key: true },
      { cells: ['Listed', cr(rng.int(40, 150)), cr(rng.int(1, 9)), cr(rng.int(5, 40)), cr(rng.int(1, 4))], mistake: 'Looked at the size only.', why: 'A listed company is not an SMC, however small it is.' },
      { cells: ['Not listed', cr(rng.int(256, 330)), cr(rng.int(1, 9)), cr(rng.int(5, 40)), cr(rng.int(1, 4))], mistake: 'Overlooked the limit on turnover.', why: 'It is above ₹ 250 crore.' },
    ]);
    return {
      text: 'These four manufacturing companies belong to no group. The figures are for 2025-26. Which one meets the definition of a small and medium-sized company (SMC) for 2026-27?',
      tables: [table(['Company', 'Shares', 'Turnover', 'Other income', 'Highest borrowings in the year', 'Borrowings on 31 March 2026'], f.rows)],
      conventions: ['Take the Companies (Accounting Standards) Rules, 2021. Their limits are ₹ 250 crore for turnover and ₹ 50 crore for borrowings.'],
      hints: ['What does turnover leave out? On which day are borrowings tested?'],
      working: [
        { title: 'Turnover', text: `${f.correct}: ${cr(t)}. Other income of ${cr(other)} does not count` },
        { title: 'Borrowings', text: 'Never above ₹ 50 crore in the year' },
      ],
      explanation: `${f.correct} is not listed, and meets both limits. Turnover is taken without other income, and borrowings at their highest.`,
      correct: f.correct,
      errors: f.errors,
    };
  },
  check: (q) => only(q, (x) => x[1] === 'Not listed' && crore(x[2]) <= 250 && crore(x[4]) <= 50),
});

const indAs = computedTextTemplate({
  id: 'A59.which-company-applies-ind-as',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const listed = rng.bool();
    const own = listed ? rng.int(15, 90) : rng.int(251, 320);
    const f = fourRows(rng, [
      { cells: [listed ? 'Main board, since January 2026' : 'Not listed', cr(own), cr(rng.int(60, 220))], mistake: '', why: '' },
      { cells: ['Not listed', cr(rng.int(180, 246)), cr(rng.int(600, 990))], mistake: 'Looked at the turnover.', why: 'The test for an unlisted company is a net worth of ₹ 250 crore, and turnover plays no part.', key: true },
      { cells: ['SME exchange only', cr(rng.int(60, 200)), cr(rng.int(100, 400))], mistake: 'Took every listing alike.', why: 'A listing on an SME exchange does not bring Ind AS by itself.' },
      { cells: ['Not listed', cr(rng.int(95, 170)), cr(rng.int(300, 590))], mistake: 'Used a limit that the rules do not have.', why: 'The net worth is below ₹ 250 crore.' },
    ]);
    return {
      text: 'None of these four companies has applied Ind AS so far. None is a bank, an insurer or an NBFC, and none belongs to a group. The figures are of 31 March 2026 and of the year ended on that day. Which one must apply Ind AS for 2026-27?',
      tables: [table(['Company', 'Shares', 'Net worth', 'Turnover'], f.rows)],
      conventions: ['Take the road map in force since 1 April 2017.'],
      hints: ['Look at the kind of listing first, and then at the net worth.'],
      working: [{ title: f.correct, text: listed ? 'Listed on the main board: covered, whatever its net worth' : `Not listed, with a net worth of ${cr(own)}: at or above ₹ 250 crore` }],
      explanation: 'Companies on the main board are covered at any size. Unlisted companies are covered from a net worth of ₹ 250 crore.',
      correct: f.correct,
      errors: f.errors,
    };
  },
  check: (q) => only(q, (x) => (x[1] ?? '').startsWith('Main board') || (x[1] === 'Not listed' && crore(x[2]) >= 250)),
});

const LINES = ['Paid-up share capital', 'Securities premium', 'General reserve, made out of profits', 'Balance of profit and loss, credit', 'Revaluation reserve', 'Deferred expenditure not written off'] as const;
const netWorth = computedTextTemplate({
  id: 'A59.net-worth-for-the-test',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const x = [rng.int(60, 110), rng.int(20, 60), rng.int(30, 80), rng.int(15, 60), rng.int(12, 55), rng.int(3, 11)] as const;
    const [capital, premium, general, pl, reval, deferred] = x;
    const answer = capital + premium + general + pl - deferred;
    const wrong = [answer + reval, answer + deferred, answer + reval + 2 * deferred, answer - premium, answer - reval];
    if (Math.abs(answer - 250) < 3 || new Set([answer, ...wrong]).size < 6) return null;
    const say = (n: number) => cr(n);
    return {
      text: `The balance sheet of ${pickCompany(rng)} on 31 March 2026 shows the items below, among others. What is its net worth for the test of Ind AS?`,
      tables: [table(['Item', 'Amount'], LINES.map((l, i) => [l, cr(x[i] as number)]))],
      conventions: ['Net worth is taken as defined in section 2(57) of the Companies Act, 2013.'],
      hints: ['Which reserve was not made out of profits or premium?'],
      working: [{ title: 'Net worth', text: `${cr(capital)} + ${cr(premium)} + ${cr(general)} + ${cr(pl)} - ${cr(deferred)} = ${cr(answer)}` }],
      explanation: `The definition leaves out reserves made by revaluing assets, and deducts expenditure not yet written off. The net worth is ${answer >= 250 ? 'at or above' : 'below'} ₹ 250 crore.`,
      correct: say(answer),
      errors: [
        err(say(answer + reval), 'Included the revaluation reserve.', 'A reserve made by revaluing assets is not counted.', true),
        err(say(answer + deferred), 'Did not deduct the deferred expenditure.', 'It is not a real asset, and the definition takes it off.'),
        err(say(answer + reval + 2 * deferred), 'Added every item on the list.', 'The revaluation reserve is left out, and deferred expenditure is deducted.'),
        err(say(answer - premium), 'Left out the securities premium.', 'The definition includes it.'),
        err(say(answer - reval), 'Deducted the revaluation reserve.', 'It is simply left out, and nothing is deducted for it.'),
      ],
    };
  },
  check: (q) => {
    const at = (l: string) => crore((q.prompt.tables?.[0]?.rows ?? []).find((x) => x[0] === l)?.[1]);
    return cr(at(LINES[0]) + at(LINES[1]) + at(LINES[2]) + at(LINES[3]) - at(LINES[5]));
  },
});

export const figureTemplates: Template[] = [accrual, prudence, formula, smallCompany, indAs, netWorth].map((t) => twoMarks(t as Template));
