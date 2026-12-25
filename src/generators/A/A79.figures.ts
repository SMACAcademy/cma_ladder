/**
 * A79 figure templates: interest to recognise and to reverse, provisions on every class of advance with and without a guarantee,
 * net non-performing assets, and capital against risk-weighted assets. Each `check` works the figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { at, doubtfulProvision, riskWeighted, type DoubtfulAge } from '@/engine/accounting/bankAccounts';
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import type { Template } from '../api';
import { COUNT, PERCENT, err, figureTemplate, grab, readNumber, sum, val } from '../C/costing.shared';
import { twoMarks } from './company.shared';
import { NPA_RATES, lakh, lakhs, lk, pickBank } from './A78.shared';

const all = (q: McqQuestion): number[] => [...q.prompt.text.matchAll(/₹ ([\d,]+) lakh/g)].map((m) => readNumber(m[1]));
const rowsOf = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];

// ---------------------------------------------------------------- c2: interest

const recognise = figureTemplate({
  id: 'A79.interest-to-recognise',
  conceptId: 'c2',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const rows = ['Term loans', 'Cash credits and overdrafts', 'Bills purchased and discounted'].map((l) => {
      const due = 10 * rng.int(30, 180);
      const bad = 10 * rng.int(8, 40);
      return [l, due, 10 * Math.round(due * (0.075 + 0.02 * rng.next())), bad, 10 * Math.max(1, Math.round(bad * (0.01 + 0.04 * rng.next())))] as const;
    });
    const s = (i: 1 | 2 | 3 | 4) => sum(rows.map((r) => r[i]));
    return {
      text: `${pickBank(rng)} has these figures of interest on its advances for the year ended 31 March 2026. How much interest does it take to its Profit and Loss Account, in ₹ lakh?`,
      tables: [lakhs(rows, ['Performing: due', 'Performing: received', 'Non-performing: due', 'Non-performing: received'], 'Advances', 'Interest in ₹ lakh')],
      conventions: ['“Due” is the interest accrued for the year. “Received” is the part of it that was collected in cash.'],
      hints: ['One kind of advance goes by what is due, the other by what has been received.'],
      working: [
        { title: 'Performing advances, on accrual', text: `${rows.map((r) => lk(r[1])).join(' + ')} = ${lk(s(1))}` },
        { title: 'Non-performing advances, on receipt', text: `${rows.map((r) => lk(r[4])).join(' + ')} = ${lk(s(4))}` },
        { title: 'Income', text: `${lk(s(1))} + ${lk(s(4))} = ${lk(s(1) + s(4))}` },
      ],
      explanation: 'Interest on a performing advance is income as it accrues. Interest on a non-performing advance is income only when it is received.',
      answer: s(1) + s(4),
      errors: [
        err(s(1) + s(3), 'Took interest on the accrual basis for every advance.', 'On a non-performing advance only what has been received counts.', true),
        err(s(2) + s(4), 'Took interest on the cash basis for every advance.', 'Interest on performing advances counts as it accrues.'),
        err(s(2) + s(3), 'Took the cash basis for performing advances and accrual for the others.', 'It is the other way round.'),
        err(s(1), 'Left out all interest from non-performing advances.', 'What has been received in cash is income.'),
      ],
    };
  },
  check: (q) => sum(rowsOf(q).map((r) => readNumber(r[1]) + readNumber(r[4]))),
});

const reverse = figureTemplate({
  id: 'A79.interest-to-reverse',
  conceptId: 'c2',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const old = 5 * rng.int(4, 20);
    const now = 5 * rng.int(8, 40);
    const paid = 5 * rng.int(1, Math.min(old, now) / 5);
    return {
      text: `A term loan of ${pickBank(rng)} became non-performing on 31 December 2026. Up to that day the bank had charged interest to the account and credited it to income: ${lakh(old)} in 2025-26 and ${lakh(now)} in 2026-27. The borrower has paid only ${lakh(paid)} of all this interest. How much interest does the bank reverse, in ₹ lakh?`,
      hints: ['Does it matter in which year the interest was credited?', 'Interest that has come in stays income.'],
      working: [
        { title: 'Interest credited', text: `${lk(old)} + ${lk(now)} = ${lk(old + now)}` },
        { title: 'Less: collected', text: lk(paid) },
        { title: 'Reversal', text: `${lk(old + now)} - ${lk(paid)} = ${lk(old + now - paid)}` },
      ],
      explanation: 'When an advance becomes non-performing, all interest credited before and not realised is reversed, that of earlier years too.',
      answer: old + now - paid,
      errors: [
        err(now, 'Reversed the interest of the current year only.', 'Uncollected interest of earlier years is reversed as well.', true),
        err(old + now, 'Reversed the interest that had been collected as well.', 'Interest received in cash is good income.'),
        err(old - paid, 'Reversed the interest of the earlier year only.', 'The interest of the current year has not been collected either.'),
        err(now - paid, 'Left out the interest of the earlier year.', 'It was credited to income and never received.'),
        err(old + now + paid, 'Added the sum collected.', 'It lowers what has to be reversed.'),
      ],
    };
  },
  check: (q) => { const [old = NaN, now = NaN, paid = NaN] = all(q); return old + now - paid; },
});

const oneLoan = figureTemplate({
  id: 'A79.income-from-a-loan-gone-bad',
  conceptId: 'c2',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const old = 4 * rng.int(3, 15);
    const credited = 4 * rng.int(10, 40);
    const memo = 4 * rng.int(3, 12);
    const first = old + 4 * rng.int(0, 4);
    const later = 4 * rng.int(4, 20);
    if (first >= credited) return null;
    return {
      text: `On 1 April 2026 a loan account of ${pickBank(rng)} included interest of ${lakh(old)} for 2025-26, credited to income in that year and not yet collected. From April to November 2026 the bank charged ${lakh(credited)} more and credited it to income. In June 2026 the borrower paid ${lakh(first)} towards interest. On 30 November 2026 the loan became non-performing. Interest of ${lakh(memo)} for the rest of the year was noted in a memorandum account only. In March 2027 the borrower paid ${lakh(later)}, which the bank treats as interest. What is the net interest from this loan in the Profit and Loss Account for 2026-27, in ₹ lakh?`,
      hints: ['Work out the reversal first: all interest credited and not collected by 30 November.', 'After that day only cash counts.'],
      working: [
        { title: 'Credited in 2026-27', text: lk(credited) },
        { title: 'Reversed on 30 November', text: `${lk(old)} + ${lk(credited)} - ${lk(first)} = ${lk(old + credited - first)}` },
        { title: 'Received in March', text: lk(later) },
        { title: 'Net interest', text: `${lk(credited)} - ${lk(old + credited - first)} + ${lk(later)} = ${lk(first + later - old)}` },
      ],
      explanation: 'In the end the income of the two years together equals the cash received. The interest of 2025-26 has been income once, so it lowers what 2026-27 may show.',
      answer: first + later - old,
      errors: [
        err(first + later, 'Did not reverse the interest of 2025-26.', 'It was income of that year and had not been collected when the loan became non-performing. Without the reversal it would count twice.', true),
        err(credited + later, 'Did not reverse any interest.', 'All interest credited and not collected is reversed on 30 November.'),
        err(credited + memo, 'Stayed on the accrual basis for the whole year.', 'From 30 November interest is income only when received.'),
        err(later, 'Counted only what came in after the loan had become non-performing.', 'The payment of June matters too.'),
        err(credited - old, 'Reversed the interest of 2025-26 only.', 'The interest of 2026-27 has to be reversed as far as it was not collected.'),
      ],
    };
  },
  check: (q) => { const [old = NaN, , first = NaN, , later = NaN] = all(q); return first + later - old; },
});

const suspense = figureTemplate({
  id: 'A79.bad-debt-with-interest-in-suspense',
  conceptId: 'c2',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const loan = 20 * rng.int(5, 40);
    const interest = 20 * rng.int(1, Math.max(1, Math.round(loan / 100)));
    const paise = rng.pick([40, 45, 55, 60, 65, 70, 75, 80]);
    const lost = (100 - paise) / 100;
    return {
      text: `A borrower of ${pickBank(rng)} owed a loan of ${lakh(loan)} and interest of ${lakh(interest)} on 31 March 2026. The recovery was doubtful, so the bank carried the interest to an Interest Suspense Account. In 2026-27 the borrower paid ${paise} paise in the rupee on the whole debt, in full settlement. How much is written off to Bad Debts Account, in ₹ lakh?`,
      conventions: ['The payment covers loan and interest in the same proportion. No provision had been made.'],
      hints: ['The interest that is lost was never income. Against which account does it go?'],
      working: [
        { title: 'Lost in all', text: `(${lk(loan)} + ${lk(interest)}) × ${100 - paise}% = ${lk(at(loan + interest, 100 - paise))}` },
        { title: 'Interest lost, to Interest Suspense', text: `${lk(interest)} × ${100 - paise}% = ${lk(at(interest, 100 - paise))}` },
        { title: 'Bad debt', text: `${lk(loan)} × ${100 - paise}% = ${lk(at(loan, 100 - paise))}` },
      ],
      explanation: 'The interest lost is set against Interest Suspense Account, as it was never credited to income. The part of the interest that came in goes from Interest Suspense Account to income.',
      answer: at(loan, 100 - paise),
      errors: [
        err((loan + interest) * lost, 'Wrote off the lost interest as a bad debt too.', 'It was never income. It goes against Interest Suspense Account.', true),
        err((loan + interest) * lost - interest, 'Set the whole of Interest Suspense Account against the loss.', 'The part of the interest that was received is income.'),
        err((loan * paise) / 100, 'Took the part of the loan that was received.', 'What is not received is lost.'),
        err(loan * lost + (interest * paise) / 100, 'Added the interest that was received.', 'That interest is income.'),
      ],
    };
  },
  check: (q) => ((all(q)[0] as number) * (100 - grab(q, /paid (\d+) paise/))) / 100,
});

// ---------------------------------------------------------------- c4: provisions

const subStandard = figureTemplate({
  id: 'A79.provision-on-sub-standard-advances',
  conceptId: 'c4',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [secured, bare] = [20 * rng.int(10, 120), 20 * rng.int(4, 60)];
    if (secured === bare) return null;
    const p = (a: number, b: number) => at(secured, a) + at(bare, b);
    return {
      text: `The sub-standard advances of ${pickBank(rng)} on 31 March 2026 are ${lakh(secured)} with security and ${lakh(bare)} that were unsecured from the start. None of them is an infrastructure loan. What provision do they need, in ₹ lakh?`,
      conventions: [NPA_RATES],
      hints: ['The two groups have different rates.'],
      working: [
        { title: 'With security', text: `${lk(secured)} × 15% = ${lk(at(secured, 15))}` },
        { title: 'Unsecured', text: `${lk(bare)} × 25% = ${lk(at(bare, 25))}` },
        { title: 'Provision', text: lk(p(15, 25)) },
      ],
      explanation: 'A sub-standard advance needs 15% of the whole balance, whatever its security is worth. One that was unsecured from the start needs 10% more.',
      answer: p(15, 25),
      errors: [
        err(p(15, 15), 'Used 15% for every advance.', 'Advances that were unsecured from the start need 25%.', true),
        err(p(15, 10), 'Used only the additional 10% for the unsecured advances.', 'The 10% comes on top of the 15%.'),
        err(p(25, 25), 'Used 25% for every advance.', 'With security the rate is 15%.'),
        err(p(25, 15), 'Exchanged the two rates.', 'The higher rate goes with the higher risk.'),
        err(p(15, 100), 'Provided in full for the unsecured advances.', 'That is the rule for doubtful advances.'),
      ],
    };
  },
  check: (q) => { const [a = NaN, b = NaN] = all(q); return 0.15 * a + 0.25 * b; },
});

const AGES: { age: DoubtfulAge; words: string; rate: number }[] = [
  { age: 'upToOne', words: '8 months', rate: 25 },
  { age: 'upToOne', words: '10 months', rate: 25 },
  { age: 'oneToThree', words: '20 months', rate: 40 },
  { age: 'oneToThree', words: '30 months', rate: 40 },
  { age: 'overThree', words: '40 months', rate: 100 },
];
const rateIn = (q: McqQuestion) => AGES.find((a) => q.prompt.text.includes(`been doubtful for ${a.words}`))?.rate ?? NaN;

const doubtful = figureTemplate({
  id: 'A79.provision-on-a-doubtful-advance',
  conceptId: 'c4',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const { age, words, rate } = rng.pick(AGES.filter((a) => a.age !== 'overThree'));
    const loan = 20 * rng.int(10, 60);
    const security = 20 * Math.round((loan * (0.35 + 0.45 * rng.next())) / 20);
    const p = doubtfulProvision({ outstanding: loan, security }, age);
    return {
      text: `An advance of ${lakh(loan)} by ${pickBank(rng)} has been doubtful for ${words} on 31 March 2026. The security would fetch ${lakh(security)}, and there is no guarantee. What provision is needed, in ₹ lakh?`,
      conventions: [NPA_RATES],
      hints: ['Split the advance into the part that the security covers and the rest.', 'Then choose the rate for the secured part by the time in the doubtful class.'],
      working: [
        { title: 'Without security', text: `${lk(loan)} - ${lk(security)} = ${lk(p.uncovered)}, at 100%: ${lk(p.uncovered)}` },
        { title: 'With security', text: `${lk(security)} × ${rate}% = ${lk(p.onSecured)}` },
        { title: 'Provision', text: `${lk(p.uncovered)} + ${lk(p.onSecured)} = ${lk(p.provision)}` },
      ],
      explanation: `The part without security is provided for in full. The secured part of an advance that has been doubtful for ${words} needs ${rate}%.`,
      answer: p.provision,
      errors: [
        err(at(loan, rate), `Used ${rate}% on the whole advance.`, 'That rate is for the secured part. The rest needs 100%.', true),
        err(p.uncovered, 'Provided only for the part without security.', 'The secured part needs a provision too.'),
        err(p.uncovered + at(security, rate === 25 ? 40 : 25), `Used ${rate === 25 ? 40 : 25}% on the secured part.`, `For ${words} the rate is ${rate}%.`),
        err(security + at(p.uncovered, rate), 'Exchanged the secured part and the rest.', 'The part without security is the one provided for in full.'),
        err(p.uncovered + at(security, 15), 'Used the rate for sub-standard advances on the secured part.', 'The advance is doubtful, so a higher rate applies.'),
      ],
    };
  },
  check: (q) => { const [loan = NaN, sec = NaN] = all(q); return loan - sec + (sec * rateIn(q)) / 100; },
});

const CLASSES = [
  { label: 'Standard, other loans', rate: 0.4, base: 500 },
  { label: 'Sub-standard', rate: 15, base: 20 },
  { label: 'Doubtful for up to one year', rate: 25, base: 20 },
  { label: 'Doubtful for one to three years', rate: 40, base: 20 },
  { label: 'Doubtful for more than three years', rate: 100, base: 20 },
  { label: 'Loss', rate: 100, base: 20 },
] as const;

const portfolio = figureTemplate({
  id: 'A79.provision-on-all-advances',
  conceptId: 'c4',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const rows = CLASSES.map((c, i) => ({ ...c, x: c.base * (i === 0 ? rng.int(12, 60) : rng.int(2, i === 1 ? 40 : 20)) }));
    const x = rows.map((r) => r.x) as [number, number, number, number, number, number];
    const part = rows.map((r) => at(r.x, r.rate));
    const answer = sum(part);
    if (x[4] === x[5]) return null;
    return {
      text: `${pickBank(rng)} classifies its advances on 31 March 2026 as below. What is the total provision needed, in ₹ lakh?`,
      tables: [lakhs(rows.map((r) => [r.label, r.x] as const), ['Advances, ₹ lakh'], 'Class')],
      conventions: [`${NPA_RATES} Standard, other loans: 0.40%.`, 'All sub-standard and doubtful advances are fully secured, and none has a guarantee.'],
      hints: ['Six classes, six products. Two of them need a provision in full.'],
      working: rows.map((r, i) => ({ title: r.label as string, text: `${lk(r.x)} × ${r.rate === 0.4 ? '0.40' : r.rate}% = ${lk(part[i] as number)}` })).concat([{ title: 'Total', text: lk(answer) }]),
      explanation: 'The longer an advance has been doubtful, the less its security is trusted. After three years even the secured part is provided for in full.',
      answer,
      errors: [
        err(answer - at(x[4], 60), 'Used 40% for advances that have been doubtful for more than three years.', 'After three years the rate on the secured part is 100%.', true),
        err(answer - (part[0] as number), 'Left out the standard advances.', 'They need a general provision, although they perform well.'),
        err(answer - x[5], 'Left out the loss assets.', 'If they stay in the books, they are provided for in full.'),
        err(answer - at(x[3], 15), 'Used 25% for every advance that has been doubtful for up to three years.', 'After the first year the rate is 40%.'),
        err(answer + at(x[1], 10), 'Used 25% for the sub-standard advances.', 'They are secured, so 15% is enough.'),
        err(answer + at(x[2], 75) + at(x[3], 60), 'Provided for all doubtful advances in full.', 'The security covers them, so up to three years a part is enough.'),
      ],
    };
  },
  check: (q) => sum(CLASSES.map((c) => (val(q, c.label) * c.rate) / 100)),
});

// ---------------------------------------------------------------- c5: guarantees

const guarantee = figureTemplate({
  id: 'A79.provision-with-an-export-guarantee',
  conceptId: 'c5',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const { age, words, rate } = rng.pick(AGES);
    const loan = 20 * rng.int(8, 50);
    const security = 20 * Math.max(1, Math.round((loan * (0.15 + 0.35 * rng.next())) / 20));
    const cover = rng.pick([50, 60, 75]);
    const p = doubtfulProvision({ outstanding: loan, security, cover }, age);
    return {
      text: `An export credit of ${lakh(loan)} given by ${pickBank(rng)} has been doubtful for ${words} on 31 March 2026. The security would fetch ${lakh(security)}. The Export Credit Guarantee Corporation covers ${cover}% of the loss. What provision is needed, in ₹ lakh?`,
      conventions: [NPA_RATES],
      hints: ['Which comes off first, the security or the guarantee?', 'Guarantee is counted on what the security leaves uncovered.'],
      working: [
        { title: 'Not covered by security', text: `${lk(loan)} - ${lk(security)} = ${lk(p.uncovered)}` },
        { title: 'Guarantee', text: `${lk(p.uncovered)} × ${cover}% = ${lk(p.guaranteed)}` },
        { title: 'Left without cover, at 100%', text: lk(p.bare) },
        { title: `Secured part, at ${rate}%`, text: lk(p.onSecured) },
        { title: 'Provision', text: `${lk(p.bare)} + ${lk(p.onSecured)} = ${lk(p.provision)}` },
      ],
      explanation: 'First the value of the security is taken off, then the guarantee on the rest. What remains is provided for in full, and the secured part at the rate for its age.',
      answer: p.provision,
      errors: [
        err(loan - security - at(loan, cover) + p.onSecured, 'Took the guarantee on the whole advance.', 'It is counted on what is left after the security.', loan - security - at(loan, cover) > 0 ? true : undefined),
        err(p.uncovered + p.onSecured, 'Left out the guarantee.', 'The guaranteed part needs no provision.', loan - security - at(loan, cover) > 0 ? undefined : true),
        err(p.bare, 'Left out the secured part.', `It needs ${rate}%.`),
        err(p.guaranteed + p.onSecured, 'Provided for the guaranteed part in place of the rest.', 'The guarantor bears that part.'),
        err(p.bare + at(security, rate === 25 ? 40 : 25), `Used ${rate === 25 ? 40 : 25}% on the secured part.`, `For ${words} the rate is ${rate}%.`),
      ],
    };
  },
  check: (q) => { const [loan = NaN, sec = NaN] = all(q); return (loan - sec) * (1 - grab(q, /covers (\d+)%/) / 100) + (sec * rateIn(q)) / 100; },
});

const capped = figureTemplate({
  id: 'A79.provision-with-a-capped-guarantee',
  conceptId: 'c5',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const { age, words, rate } = rng.pick(AGES);
    const loan = 20 * rng.int(10, 50);
    const security = 20 * Math.max(1, Math.round((loan * (0.1 + 0.3 * rng.next())) / 20));
    const cover = rng.pick([50, 75]);
    const full = at(loan - security, cover);
    const limit = 5 * Math.round((full * (rng.bool() ? 0.5 + 0.35 * rng.next() : 1.15 + 0.3 * rng.next())) / 5);
    const binds = limit < full;
    const p = doubtfulProvision({ outstanding: loan, security, cover, coverLimit: limit }, age);
    const with0 = (g: number) => p.uncovered - g + p.onSecured;
    if (limit >= p.uncovered || limit === full) return null;
    return {
      text: `${pickBank(rng)} lent ${lakh(loan)} to a small enterprise. On 31 March 2026 the loan has been doubtful for ${words}. The security would fetch ${lakh(security)}. A credit guarantee trust covers ${cover}% of the part that the security does not cover, up to a limit of ${lakh(limit)}. What provision is needed, in ₹ lakh?`,
      conventions: [NPA_RATES],
      hints: ['Work out the cover by the percentage, then compare it with the limit.'],
      working: [
        { title: 'Not covered by security', text: `${lk(loan)} - ${lk(security)} = ${lk(p.uncovered)}` },
        { title: 'Guarantee', text: `${lk(p.uncovered)} × ${cover}% = ${lk(full)}; limit ${lk(limit)}; the lower is ${lk(p.guaranteed)}` },
        { title: 'Left without cover, at 100%', text: `${lk(p.uncovered)} - ${lk(p.guaranteed)} = ${lk(p.bare)}` },
        { title: `Secured part, at ${rate}%`, text: lk(p.onSecured) },
        { title: 'Provision', text: lk(p.provision) },
      ],
      explanation: binds ? 'The percentage would give more cover than the trust pays, so the limit decides.' : 'The cover by the percentage is below the limit, so the percentage decides.',
      answer: p.provision,
      errors: [
        binds ? err(with0(full), 'Overlooked the limit of the guarantee.', `The trust pays ${lakh(limit)} at the most.`, true) : err(with0(limit), 'Took the limit as the cover.', `The trust pays only ${cover}% of the uncovered part, which is less than the limit.`, true),
        err(p.bare, 'Left out the secured part.', `It needs ${rate}%.`),
        err(with0(0), 'Left out the guarantee.', 'The guaranteed part needs no provision.'),
        err(p.bare + at(security, rate === 40 ? 25 : 40), `Used ${rate === 40 ? 25 : 40}% on the secured part.`, `For ${words} the rate is ${rate}%.`),
        ...(rate === 100 ? [] : [err(loan - p.guaranteed, 'Provided for the secured part in full.', `Up to three years a part is enough. Here it is ${rate}%.`)]),
      ],
    };
  },
  check: (q) => {
    const [loan = NaN, sec = NaN, limit = NaN] = all(q);
    return loan - sec - Math.min(limit, ((loan - sec) * grab(q, /covers (\d+)%/)) / 100) + (sec * rateIn(q)) / 100;
  },
});

// ---------------------------------------------------------------- c6: standard advances, charge, net NPA

const SECTORS = [
  { label: 'Farm credit, and loans to micro and small enterprises', rate: 0.25 },
  { label: 'Commercial real estate', rate: 1 },
  { label: 'Commercial real estate, residential housing', rate: 0.75 },
  { label: 'All other loans', rate: 0.4 },
] as const;

const standard = figureTemplate({
  id: 'A79.provision-on-standard-advances',
  conceptId: 'c6',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const rows = SECTORS.map((s) => ({ ...s, x: 2000 * rng.int(2, 15) }));
    const x = rows.map((r) => r.x) as [number, number, number, number];
    const total = sum(x);
    const answer = sum(rows.map((r) => at(r.x, r.rate)));
    return {
      text: `These are the standard advances of ${pickBank(rng)} on 31 March 2026. What general provision do they need, in ₹ lakh?`,
      tables: [lakhs(rows.map((r) => [r.label, r.x] as const), ['Advances, ₹ lakh'], 'Sector')],
      conventions: ['Rates: farm credit, micro and small enterprises 0.25%; commercial real estate 1%; its residential housing part 0.75%; all other loans 0.40%.'],
      hints: ['Each sector has its own rate.'],
      working: rows.map((r) => ({ title: r.label as string, text: `${lk(r.x)} × ${r.rate}% = ${lk(at(r.x, r.rate))}` })).concat([{ title: 'Provision', text: lk(answer) }]),
      explanation: 'Even a sound loan can fail, so the bank provides a little on each. More risky sectors need more.',
      answer,
      errors: [
        err(at(total, 0.4), 'Used 0.40% for all advances.', 'That rate is for loans that belong to no other group.', true),
        err(at(x[0], 0.25) + at(x[1] + x[2], 1) + at(x[3], 0.4), 'Used 1% for the residential housing part too.', 'Its rate is 0.75%.'),
        err(at(x[0], 0.4) + at(x[1], 1) + at(x[2], 0.75) + at(x[3], 0.25), 'Exchanged the rates of the first and the last group.', 'Farm credit and small enterprises have the lowest rate.'),
        err(answer - at(x[0], 0.25), 'Left out farm credit and small enterprises.', 'They need 0.25%.'),
        err(at(total, 1), 'Used 1% for all advances.', 'That rate is for commercial real estate.'),
      ],
    };
  },
  check: (q) => sum(SECTORS.map((s) => (val(q, s.label) * s.rate) / 100)),
});

const charge = figureTemplate({
  id: 'A79.charge-for-the-year',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const opening = 10 * rng.int(30, 120);
    const off = 10 * rng.int(5, Math.floor(opening / 12));
    const closing = 10 * rng.int(30, 160);
    const answer = closing - (opening - off);
    if (answer < 40 || closing === opening) return null;
    return {
      text: `${pickBank(rng)} had provisions of ${lakh(opening)} for non-performing advances on 1 April 2025. During the year advances of ${lakh(off)} were written off against them. On 31 March 2026 the advances need provisions of ${lakh(closing)}. How much is charged to the Profit and Loss Account for the year, in ₹ lakh?`,
      hints: ['What was left of the opening provisions after the write-off?'],
      working: [
        { title: 'Left after the write-off', text: `${lk(opening)} - ${lk(off)} = ${lk(opening - off)}` },
        { title: 'Charge', text: `${lk(closing)} - ${lk(opening - off)} = ${lk(answer)}` },
      ],
      explanation: 'The charge brings what is left of the old provisions up to what is needed now. It stands under Provisions and Contingencies.',
      answer,
      errors: [
        closing > opening ? err(closing - opening, 'Overlooked that a part of the provisions was used up.', 'The write-off took a part away, and it has to be made good.', true) : err(closing, 'Charged the whole provision needed.', 'A part of it is there already.', true),
        err(closing, 'Charged the whole provision needed.', 'A part of it is there already.'),
        err(off, 'Charged the advances written off.', 'They were met by the provisions held.'),
        err(closing + off, 'Added the write-off to the provision needed.', 'The provisions left from before have to be deducted.'),
        err(closing - opening - off, 'Deducted the write-off.', 'It lowers the provisions held, so more has to be charged.'),
      ],
    };
  },
  check: (q) => { const [a = NaN, w = NaN, c = NaN] = all(q); return c - a + w; },
});

const netNpa = figureTemplate({
  id: 'A79.net-npa-ratio',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const gross = 500 * rng.int(20, 90);
    const npa = 10 * Math.round((gross * (0.04 + 0.06 * rng.next())) / 10);
    const held = 10 * Math.round((npa * (0.4 + 0.35 * rng.next())) / 10);
    const std = Math.round((gross - npa) * 0.004);
    return {
      text: `What is the ratio of net non-performing assets to net advances of ${pickBank(rng)} on 31 March 2026?`,
      tables: [lakhs([['Gross advances', gross], ['Gross non-performing assets, included above', npa], ['Provisions held on non-performing assets', held], ['Provisions held on standard assets', std]])],
      conventions: ['There are no other deductions. Give the ratio as a percentage to two decimal places.'],
      hints: ['Provisions on non-performing assets come off both figures.', 'Provisions on standard assets stay among the liabilities.'],
      working: [
        { title: 'Net non-performing assets', text: `${lk(npa)} - ${lk(held)} = ${lk(npa - held)}` },
        { title: 'Net advances', text: `${lk(gross)} - ${lk(held)} = ${lk(gross - held)}` },
        { title: 'Ratio', text: `${lk(npa - held)} ÷ ${lk(gross - held)} × 100 = ${toDecimals(((npa - held) / (gross - held)) * 100, 2)}%` },
      ],
      explanation: 'Provisions on standard assets are not deducted from advances. They are a general provision, shown among Other Liabilities and Provisions.',
      answer: ((npa - held) / (gross - held)) * 100,
      errors: [
        err((npa / gross) * 100, 'Worked out the gross ratio.', 'The question asks for both figures after provisions.', true),
        err((npa / (gross - held)) * 100, 'Took the provisions off the advances only.', 'They come off the non-performing assets as well.'),
        err(((npa - held - std) / (gross - held - std)) * 100, 'Deducted the provisions on standard assets too.', 'They do not count for net non-performing assets.'),
        err((held / gross) * 100, 'Divided the provisions by the advances.', 'The upper figure is what the provisions leave uncovered.'),
      ],
    };
  },
  check: (q) => {
    const [g, n, p] = ['Gross advances', 'Gross non-performing assets, included above', 'Provisions held on non-performing assets'].map((l) => val(q, l)) as [number, number, number];
    return (100 * (n - p)) / (g - p);
  },
});

const coverage = figureTemplate({
  id: 'A79.provision-coverage-ratio',
  conceptId: 'c6',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const npa = 50 * rng.int(12, 90);
    const held = 5 * Math.round((npa * (0.45 + 0.35 * rng.next())) / 5);
    const std = 5 * Math.round((npa * (0.04 + 0.1 * rng.next())) / 5);
    const below = rng.bool();
    return {
      text: `${pickBank(rng)} has gross non-performing assets of ${lakh(npa)}. It holds provisions of ${lakh(held)} against them and ${lakh(std)} against its standard assets. What is its provisioning coverage ratio?`,
      conventions: ['The ratio is worked on provisions for non-performing assets, as a percentage to two decimal places.'],
      hints: ['How much of the bad loans is already provided for?'],
      working: [{ title: 'Ratio', text: `${lk(held)} ÷ ${lk(npa)} × 100 = ${toDecimals((held / npa) * 100, 2)}%` }],
      explanation: 'The ratio shows the part of gross non-performing assets that provisions already cover. The rest could still hit profit.',
      answer: (held / npa) * 100,
      errors: [
        err(((held + std) / npa) * 100, 'Added the provisions on standard assets.', 'They cover loans that still perform.', below ? undefined : true),
        err(((npa - held) / npa) * 100, 'Worked out the part not covered.', 'The ratio measures the part that is covered.', below ? true : undefined),
        err((held / (npa - held)) * 100, 'Divided by the net non-performing assets.', 'The ratio is worked on the gross figure.'),
        err((held / (npa + held)) * 100, 'Added the provisions to the non-performing assets.', 'Gross figures are before provisions, so they are used as they stand.'),
        err(((held - std) / npa) * 100, 'Deducted the provisions on standard assets.', 'They have nothing to do with this ratio.'),
      ],
    };
  },
  check: (q) => { const [n = NaN, p = NaN] = all(q); return (100 * p) / n; },
});

// ---------------------------------------------------------------- c7: capital

const ASSETS = [
  { label: 'Cash and balances with the Reserve Bank', w: 0 },
  { label: 'Central Government securities', w: 0 },
  { label: 'Claims on other banks', w: 20 },
  { label: 'Housing loans', w: 50 },
  { label: 'Loans to companies', w: 100 },
  { label: 'Personal loans', w: 125 },
] as const;

const weigh = figureTemplate({
  id: 'A79.risk-weighted-assets',
  conceptId: 'c7',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const some = [ASSETS[rng.int(0, 1)] as (typeof ASSETS)[number], ASSETS[2], ASSETS[3], ASSETS[rng.int(4, 5)] as (typeof ASSETS)[number]];
    const rows = some.map((a) => ({ ...a, x: 200 * rng.int(4, a.w >= 100 ? 40 : 25) }));
    const answer = riskWeighted(rows.map((r) => ({ amount: r.x, weight: r.w })));
    const [zero, banks, homes, loans] = rows as [(typeof rows)[0], (typeof rows)[0], (typeof rows)[0], (typeof rows)[0]];
    return {
      text: `What are the risk-weighted assets of ${pickBank(rng)}, in ₹ lakh?`,
      tables: [table(['Asset', '₹ lakh', 'Risk weight'], rows.map((r) => [r.label, lk(r.x), `${r.w}%`]))],
      hints: ['Multiply each amount by its weight.'],
      working: rows.map((r) => ({ title: r.label as string, text: `${lk(r.x)} × ${r.w}% = ${lk(at(r.x, r.w))}` })).concat([{ title: 'Risk-weighted assets', text: lk(answer) }]),
      explanation: 'An asset with no credit risk needs no capital, so its weight is nil. A risky loan may count for more than its amount.',
      answer,
      errors: [
        err(sum(rows.map((r) => r.x)), 'Added the assets without weights.', 'Each amount has to be multiplied by its risk weight.', true),
        err(answer + zero.x, 'Counted the asset with a weight of nil at its full amount.', 'A weight of 0% leaves nothing.'),
        err(at(banks.x, 80) + at(homes.x, 50) + at(loans.x, loans.w), 'Took the part of the claims on banks that is free of risk.', 'The weight of 20% is the part that counts.'),
        err(at(loans.x, loans.w), 'Counted only the asset with the highest weight.', 'Claims on banks and housing loans count with their weights.'),
        err(at(banks.x, 20) + at(homes.x, 20) + at(loans.x, loans.w), 'Used 20% for the housing loans.', 'Their weight is 50%.'),
      ],
    };
  },
  check: (q) => sum(rowsOf(q).map((r) => (readNumber(r[1]) * readNumber(r[2])) / 100)),
});

const OFF = [
  { label: 'Financial guarantees given', cf: 100 },
  { label: 'Performance guarantees given', cf: 50 },
  { label: 'Letters of credit for goods in transit', cf: 20 },
] as const;
const offSheet = figureTemplate({
  id: 'A79.risk-weight-outside-the-balance-sheet',
  conceptId: 'c7',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const loans = 500 * rng.int(6, 40);
    const [a, b] = rng.shuffle(OFF).slice(0, 2).map((o) => ({ ...o, x: 100 * rng.int(5, 40) })) as [{ label: string; cf: number; x: number }, { label: string; cf: number; x: number }];
    if (a.x === b.x) return null;
    const answer = riskWeighted([{ amount: loans, weight: 100 }, { amount: a.x, weight: 100, conversion: a.cf }, { amount: b.x, weight: 100, conversion: b.cf }]);
    return {
      text: `${pickBank(rng)} has loans to companies and has given undertakings for other companies. All these customers carry a risk weight of 100%. What are the risk-weighted assets, in ₹ lakh?`,
      tables: [table(['Item', '₹ lakh', 'Credit conversion factor'], [['Loans to companies', lk(loans), 'In the Balance Sheet'], ...[a, b].map((o) => [o.label, lk(o.x), `${o.cf}%`])])],
      hints: ['First turn each undertaking into the amount of credit that it may become.', 'Then apply the risk weight of the customer.'],
      working: [
        { title: 'Loans', text: `${lk(loans)} × 100% = ${lk(loans)}` },
        ...[a, b].map((o) => ({ title: o.label, text: `${lk(o.x)} × ${o.cf}% × 100% = ${lk(at(o.x, o.cf))}` })),
        { title: 'Risk-weighted assets', text: lk(answer) },
      ],
      explanation: 'Contingent liabilities can turn into loans. The conversion factor says how much of them counts as credit.',
      answer,
      errors: [
        err(loans, 'Left out the undertakings.', 'They carry credit risk although they are not in the Balance Sheet.', true),
        err(loans + a.x + b.x, 'Counted the undertakings in full.', 'Each is multiplied by its conversion factor first.'),
        err(loans + at(a.x, b.cf) + at(b.x, a.cf), 'Exchanged the two conversion factors.', 'Each undertaking has its own factor.'),
        err(loans + at(a.x, a.cf), `Left out this item: ${b.label.charAt(0).toLowerCase()}${b.label.slice(1)}.`, 'Both undertakings count.'),
        err(loans + at(b.x, b.cf), `Left out this item: ${a.label.charAt(0).toLowerCase()}${a.label.slice(1)}.`, 'Both undertakings count.'),
      ],
    };
  },
  check: (q) => sum(rowsOf(q).map((r, i) => readNumber(r[1]) * (i === 0 ? 1 : readNumber(r[2]) / 100))),
});

const CAP = { eq: 'Paid-up equity capital', res: 'Statutory reserve and other free reserves', at1: 'Perpetual bonds that count as Additional Tier 1', t2: 'Subordinated bonds that count as Tier 2', gen: 'General provisions on standard assets that count as Tier 2', bad: 'Provisions for doubtful advances', rwa: 'Risk-weighted assets' } as const;
const crar = figureTemplate({
  id: 'A79.capital-to-risk-weighted-assets',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const rwa = 1000 * rng.int(20, 80);
    const pct = (lo: number, hi: number) => 10 * Math.round((rwa * (lo + (hi - lo) * rng.next())) / 1000);
    const [eq, res, at1, t2, gen, bad] = [pct(2, 4), pct(4, 7), pct(0.6, 1.5), pct(0.8, 1.6), pct(0.4, 0.9), pct(1.5, 3)] as [number, number, number, number, number, number];
    const total = eq + res + at1 + t2 + gen;
    const ratio = (x: number) => (x / rwa) * 100;
    return {
      text: `What is the capital to risk-weighted assets ratio of ${pickBank(rng)}, on total capital?`,
      tables: [lakhs([[CAP.eq, eq], [CAP.res, res], [CAP.at1, at1], [CAP.t2, t2], [CAP.gen, gen], [CAP.bad, bad], [CAP.rwa, rwa]])],
      conventions: ['Every item within Tier 1 and Tier 2 is within the limits set for it. Give the ratio as a percentage to two decimal places.'],
      hints: ['Total capital is Tier 1 and Tier 2 together.', 'A provision against loans that have already gone bad cannot absorb new losses.'],
      working: [
        { title: 'Tier 1', text: `${lk(eq)} + ${lk(res)} + ${lk(at1)} = ${lk(eq + res + at1)}` },
        { title: 'Tier 2', text: `${lk(t2)} + ${lk(gen)} = ${lk(t2 + gen)}` },
        { title: 'Ratio', text: `${lk(total)} ÷ ${lk(rwa)} × 100 = ${toDecimals(ratio(total), 2)}%` },
      ],
      explanation: 'Provisions for doubtful advances belong to losses that are already known, so they are no capital. General provisions on standard assets may count in Tier 2.',
      answer: ratio(total),
      errors: [
        err(ratio(total + bad), 'Counted the provisions for doubtful advances.', 'They are held for losses that are already known.', true),
        err(ratio(eq + res + at1), 'Took Tier 1 only.', 'Total capital includes Tier 2.'),
        err(ratio(eq + res), 'Took Common Equity Tier 1 only.', 'Additional Tier 1 and Tier 2 count as well.'),
        err(ratio(total - gen), 'Left out the general provisions.', 'Within a limit they count in Tier 2.'),
        err(ratio(total - gen + bad), 'Took the wrong kind of provisions.', 'General provisions count, those for doubtful advances do not.'),
      ],
    };
  },
  check: (q) => (100 * sum([CAP.eq, CAP.res, CAP.at1, CAP.t2, CAP.gen].map((l) => val(q, l)))) / val(q, CAP.rwa),
});

const room = figureTemplate({
  id: 'A79.room-for-new-loans',
  conceptId: 'c7',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const need = rng.pick([10, 11.5, 12]);
    const weight = rng.pick([50, 75, 125, 150]);
    const now = 2000 * rng.int(10, 40);
    const more = 400 * rng.int(5, 40);
    const wide = now + at(more, weight);
    const capital = at(wide, need);
    if (capital % 1 !== 0) return null;
    return {
      text: `${pickBank(rng)} has total capital of ${lakh(capital)} and risk-weighted assets of ${lakh(now)}. Its board wants the ratio of capital to risk-weighted assets to stay at ${need}% or more. All new lending will be in loans with a risk weight of ${weight}%. How much can the bank lend without raising capital, in ₹ lakh?`,
      conventions: ['The loans are paid out of cash, which has a risk weight of nil.'],
      hints: ['How large may risk-weighted assets become with this capital?', 'Then turn the room for weighted assets into an amount of loans.'],
      working: [
        { title: 'Most risk-weighted assets', text: `${lk(capital)} ÷ ${need}% = ${lk(wide)}` },
        { title: 'Room', text: `${lk(wide)} - ${lk(now)} = ${lk(wide - now)}` },
        { title: 'Loans', text: `${lk(wide - now)} ÷ ${weight}% = ${lk(more)}` },
      ],
      explanation: `Each ₹ 100 of such loans adds ${weight} to the risk-weighted assets.`,
      answer: more,
      errors: [
        err(wide - now, 'Took the room for risk-weighted assets as the amount of loans.', `Each ₹ 100 of loans adds ${weight} to them, not 100.`, true),
        err(((wide - now) * weight) / 100, 'Multiplied by the risk weight.', 'The weighted amount is known. To get back to the loans, divide by the weight.'),
        err((capital - at(now, need)) / (weight / 100), 'Divided the spare capital by the risk weight only.', `₹ 1 of capital supports weighted assets of ₹ ${toDecimals(100 / need, 2)}.`),
        err((wide / weight) * 100, 'Forgot the assets that the bank already has.', 'They use up a part of the capital.'),
        err(((capital / 0.09 - now) / weight) * 100, 'Used 9%.', `The board has set ${need}%.`),
      ],
    };
  },
  check: (q) => {
    const [c = NaN, now = NaN] = all(q);
    return ((c * 100) / grab(q, /stay at ([\d.]+)%/) - now) / (grab(q, /risk weight of (\d+)%/) / 100);
  },
});

export const figureTemplates: Template[] = [
  recognise, reverse, oneLoan, suspense, subStandard, doubtful, portfolio, guarantee, capped, standard, charge, netNpa, coverage, weigh, offSheet, crar, room,
].map(twoMarks);
