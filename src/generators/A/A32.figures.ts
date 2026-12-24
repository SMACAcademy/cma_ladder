/**
 * A32 figure templates: compound entries, errors with a double effect, gross and net profit, what is still
 * undetected, errors found in a later year, and corrected assets and capital. Errors come from the bank in
 * A32.errors; each `check` reads them back from the printed question.
 */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { grossProfitChange, openingSuspense, profitChange, suspensePosting, type Posting } from '@/engine/accounting/rectification';
import type { Template } from '../api';
import { RUPEES, amounts, computedTextTemplate, err, figureTemplate, percents, rupees as r } from '../C/costing.shared';
import type { Rng } from '../rng';
import { firstDay, pickPeople, pickTrader, signedErrors, twoMarks, whole } from './A29.shared';
import { ALL_ERRORS, ONE_SIDED, TWO_SIDED, drawError, entryText, parseError, reversed, type ErrorKind, type FoundError } from './A32.errors';

const BEFORE_FINAL = 'The errors are found after the trial balance and before the final accounts.';
const NAMES = ['(a)', '(b)', '(c)', '(d)', '(e)'] as const;
const kinds = (...ids: string[]): ErrorKind[] => ids.map((id) => ALL_ERRORS.find((k) => k.id === id) as ErrorKind);
const errorTable = (errors: readonly FoundError[]) => table(['Error', 'What was done'], errors.map((e, i) => [NAMES[i] as string, e.text]));
const errorsOf = (q: Pick<McqQuestion, 'prompt'>): FoundError[] => (q.prompt.tables?.[0]?.rows ?? []).map((x) => parseError(x[1] ?? '') as FoundError);
const signed = (n: number) => `${n < 0 ? '−' : '+'} ${r(Math.abs(n))}`;
const isNominal = (p: Posting) => p.kind === 'trading' || p.kind === 'income';
const sumOf = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

/** Different kinds of error, each with a different person. */
function drawMany(rng: Rng, pool: readonly ErrorKind[], n: number): FoundError[] {
  const people = pickPeople(rng, n);
  return rng.shuffle(pool).slice(0, n).map((k, i) => drawError(rng, k, people[i]));
}

// ---------------------------------------------------------------- c2: what was posted, what should be

const wrongSide = figureTemplate({
  id: 'A32.wrong-side-and-wrong-amount',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const e = drawError(rng, rng.pick(kinds('receipt-on-wrong-side', 'return-on-wrong-side')));
    const right = e.a + e.b;
    const way = e.kind.id === 'receipt-on-wrong-side' ? 'credit' : 'debit';
    return {
      text: `${e.text} The error is found after the trial balance. What amount does the rectifying entry post to the account of ${e.who}?`,
      conventions: ['One rectifying entry is passed for the whole error.'],
      hints: ['First cancel what is there. Then post what should be there.'],
      working: [
        { title: 'Cancel the wrong posting', text: `${way === 'credit' ? 'Credit' : 'Debit'} ${r(e.b)}` },
        { title: 'Make the right posting', text: `${way === 'credit' ? 'Credit' : 'Debit'} ${r(e.a)}` },
        { title: 'Together', text: `${r(e.b)} + ${r(e.a)} = ${r(right)}, with the other half of the entry in the Suspense Account` },
      ],
      explanation: `The wrong posting of ${r(e.b)} is cancelled and the right one of ${r(e.a)} is made, both on the ${way} side: ${r(right)}.`,
      answer: right,
      errors: [
        err(Math.abs(e.a - e.b), 'Took the difference of the two amounts.', 'That would be right if the posting were on the right side. Here the two amounts add up.', true),
        err(2 * e.a, 'Took twice the right amount.', `What has to be cancelled is ${r(e.b)}, the amount that was posted.`),
        err(2 * e.b, 'Took twice the posted amount.', `What should be there is ${r(e.a)}.`),
        err(e.a, 'Made the right posting only.', `The wrong posting of ${r(e.b)} would still stand on the other side.`),
        err(e.b, 'Cancelled the wrong posting only.', `The right posting of ${r(e.a)} would still be missing.`),
      ],
    };
  },
  check: (q) => sumOf((parseError(q.prompt.text) as FoundError).fix.map((p) => Math.abs(p.dr))),
});

const COMPOUND = kinds('sale-in-purchases-book', 'return-in-wrong-book', 'machine-in-sales-book', 'bill-in-wrong-book', 'furniture-in-purchases-book', 'recovery-credited-to-customer', 'cheque-returned', 'discount-column', 'life-insurance');

const compound = computedTextTemplate({
  id: 'A32.entry-for-a-compound-error',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const e = drawError(rng, rng.pick(COMPOUND));
    return {
      text: `${e.text}\n\nWhich entry puts the error right?`,
      conventions: ['The error is found after the trial balance, before the final accounts. Dr. stands for the accounts debited and Cr. for those credited.'],
      hints: ['Write the entry that should have been made and the entry that was made. The answer is the first less the second.'],
      working: [
        { title: 'Should have been', text: entryText(e.right) },
        { title: 'Was', text: entryText(e.done) },
        { title: 'Puts it right', text: entryText(e.fix) },
      ],
      explanation: `${entryText(e.fix)}. It cancels what was posted wrongly and records what should be there.`,
      correct: entryText(e.fix),
      errors: [
        err(entryText(e.right), 'Passed the right entry as if nothing had been posted.', 'The wrong postings would remain in the books beside it.', true),
        err(entryText(reversed(e.done)), 'Cancelled the wrong entry and stopped there.', 'The transaction itself would then be missing from the books.'),
        err(entryText(reversed(e.fix)), 'Exchanged debit and credit.', 'This doubles the error in place of removing it.'),
      ],
    };
  },
  check: (q) => entryText((parseError(q.prompt.text) as FoundError).fix),
});

// ---------------------------------------------------------------- c4: profit

/** The first nominal line alone; half of it when there is only one. */
const halfEffect = (fix: readonly Posting[]) => {
  const xs = fix.filter(isNominal);
  return -(xs.length === 1 ? (xs[0] as Posting).dr / 2 : (xs[0] as Posting).dr);
};

const DOUBLE = kinds('interest-on-wrong-side', 'discount-column', 'sale-in-purchases-book', 'machine-in-sales-book', 'return-in-wrong-book');

const oneError = figureTemplate({
  id: 'A32.profit-after-one-double-error',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const e = drawError(rng, rng.pick(DOUBLE));
    const draft = rng.step(60_000, 1_80_000, 2000);
    const [change, half] = [profitChange(e.fix), halfEffect(e.fix)];
    const lines = e.fix.filter(isNominal);
    return {
      text: `The draft net profit of ${pickTrader(rng)} is ${r(draft)}. This error is then found:\n\n${e.text}\n\nWhat is the correct net profit?`,
      conventions: [BEFORE_FINAL],
      hints: ['Which income or expense accounts does the correction touch? There may be more than one effect.'],
      working: [
        { title: 'Rectifying entry', text: entryText(e.fix) },
        { title: 'Effect on profit', text: `${lines.map((p) => `${p.account} ${signed(-p.dr)}`).join('; ')}. Together ${signed(change)}` },
        { title: 'Correct profit', text: `${r(draft)} ${signed(change)} = ${r(draft + change)}` },
      ],
      explanation: `A debit to an income or expense account lowers the profit, and a credit raises it. The net effect is ${signed(change)}.`,
      answer: draft + change,
      errors: [
        err(draft + half, 'Corrected only half of the error.', `The correction moves profit by ${r(Math.abs(change))}: ${entryText(e.fix)}.`, true),
        err(draft - change, 'Moved the profit in the wrong direction.', 'Debits to nominal accounts lower the profit; credits raise it.'),
        err(draft - half, 'Took half the error, in the wrong direction.', 'Write the whole rectifying entry first and read the profit from it.'),
        err(draft, 'Left the profit unchanged.', 'The correction touches income or expense accounts.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] as number) + profitChange((parseError(q.prompt.text) as FoundError).fix),
});

const BANDS = { rise: 'Gross profit and net profit both rise', fall: 'Gross profit and net profit both fall', net: 'Net profit changes, but not gross profit', none: 'Neither gross profit nor net profit changes' } as const;
const band = (fix: readonly Posting[]): keyof typeof BANDS => {
  const [g, n] = [grossProfitChange(fix), profitChange(fix)];
  return g === 0 ? (n === 0 ? 'none' : 'net') : g > 0 ? 'rise' : 'fall';
};

const whichProfit = computedTextTemplate({
  id: 'A32.which-profit-changes',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const want = rng.pick(['rise', 'fall', 'net', 'none'] as const);
    const e = drawError(rng, rng.pick(ALL_ERRORS));
    if (band(e.fix) !== want) return null;
    const words = (k: keyof typeof BANDS) =>
      ({
        rise: 'That needs a net credit to an account of the Trading Account, such as Sales, Purchases, Wages or returns.',
        fall: 'That needs a net debit to an account of the Trading Account, such as Sales, Purchases, Wages or returns.',
        net: 'That needs a correction to an account that enters only the Profit and Loss Account, such as Rent, discount or interest.',
        none: 'That needs a correction in which only assets, debts or capital are touched.',
      })[k];
    const others = (Object.keys(BANDS) as (keyof typeof BANDS)[]).filter((k) => k !== want);
    const key = want === 'rise' ? 'fall' : want === 'fall' ? 'rise' : want === 'net' ? 'none' : 'net';
    return {
      text: `${e.text}\n\nWhat happens to the profit when this error is put right before the final accounts?`,
      conventions: ['Wages, purchases, sales and returns go to the Trading Account. Rent, insurance, interest, discounts, recoveries, and profit or loss on sale of machinery go to the Profit and Loss Account.'],
      hints: ['Write the rectifying entry. Then ask in which account each nominal item ends up.'],
      working: [
        { title: 'Rectifying entry', text: entryText(e.fix) },
        { title: 'Gross profit', text: grossProfitChange(e.fix) === 0 ? 'No change' : signed(grossProfitChange(e.fix)) },
        { title: 'Net profit', text: profitChange(e.fix) === 0 ? 'No change' : signed(profitChange(e.fix)) },
      ],
      explanation: `${BANDS[want]}. The entry is: ${entryText(e.fix)}.`,
      correct: BANDS[want],
      errors: others.map((k) => err(BANDS[k], k === key && (want === 'rise' || want === 'fall') ? 'Read the entry the wrong way round.' : 'Placed the accounts of the correction wrongly.', words(k), k === key ? true : undefined)),
    };
  },
  check: (q) => BANDS[band((parseError(q.prompt.text) as FoundError).fix)],
});

const grossAfterMany = figureTemplate({
  id: 'A32.gross-profit-after-four-errors',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const errors = drawMany(rng, ALL_ERRORS, 4);
    const each = errors.map((e) => grossProfitChange(e.fix));
    const [gross, net] = [sumOf(each), sumOf(errors.map((e) => profitChange(e.fix)))];
    const hits = each.filter((x) => x !== 0);
    if (hits.length < 2 || hits.length === 4 || gross === 0 || gross === net) return null;
    const draft = rng.step(1_00_000, 2_40_000, 5000);
    const [first, last] = [hits[0] as number, hits[hits.length - 1] as number];
    return {
      text: `The Trading Account of ${pickTrader(rng)} shows a draft gross profit of ${r(draft)}. The errors below are then found. What is the correct **gross** profit?`,
      tables: [errorTable(errors)],
      conventions: [BEFORE_FINAL, 'Wages, purchases, sales and returns go to the Trading Account.'],
      hints: ['Write the entry for each error, and keep only the accounts of the Trading Account.'],
      working: [
        ...errors.map((e, i) => ({ title: `Error ${NAMES[i]}`, text: `${entryText(e.fix)}. Gross profit: ${each[i] === 0 ? 'no change' : signed(each[i] as number)}` })),
        { title: 'Correct gross profit', text: `${r(draft)} ${signed(gross)} = ${r(draft + gross)}` },
      ],
      explanation: `Putting the errors right moves gross profit by ${signed(gross)} in all, and net profit by ${signed(net)}.`,
      answer: draft + gross,
      errors: [
        err(draft + net, 'Took in errors that change only net profit.', 'Discounts, interest, rent, insurance and gains on machinery come after gross profit.', true),
        err(draft - gross, 'Moved the profit in the wrong direction.', 'A credit to Sales, Purchases or returns raises gross profit.'),
        err(draft + gross - first, 'Left out one of the errors.', 'More than one of the errors reaches the Trading Account in this case.'),
        err(draft + gross - last, 'Overlooked the last error that reaches the Trading Account.', 'Check every line of the list for sales, purchases, wages and returns.'),
        err(draft + gross - 2 * first, 'Turned the first error the wrong way round.', 'Compare what was posted with what should have been posted.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] as number) + sumOf(errorsOf(q).map((e) => grossProfitChange(e.fix))),
});

const withDepreciation = figureTemplate({
  id: 'A32.machine-in-the-wrong-account',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [months, rate] = [rng.pick([3, 6, 9]), rng.pick([10, 15, 20])];
    const cost = rng.step(24_000, 96_000, 4000);
    const draft = rng.step(1_20_000, 2_80_000, 4000);
    const asset = rng.bool();
    const dep = (cost * rate * months) / 1200;
    if (!whole(dep)) return null;
    const change = asset ? cost - dep : dep - cost;
    const day = firstDay(months, 2025);
    const firm = pickTrader(rng);
    return {
      text: asset
        ? `The draft net profit of ${firm} for the year ended 31 March 2026 is ${r(draft)}. A machine bought and put to use on ${day} for ${r(cost)} was debited to Purchases. Machinery is depreciated at ${rate}% a year on cost, from the date of use. What is the correct net profit?`
        : `The draft net profit of ${firm} for the year ended 31 March 2026 is ${r(draft)}. Repairs of ${r(cost)} paid on ${day} were debited to Machinery and depreciated with it at ${rate}% a year on cost, from that date. What is the correct net profit?`,
      hints: ['Two things are wrong: the account that was debited, and the depreciation that follows from it.'],
      working: [
        { title: 'The amount itself', text: `${asset ? 'Taken out of Purchases' : 'Charged to Repairs'}: ${signed(asset ? cost : -cost)}` },
        { title: `Depreciation for ${months} months`, text: `${r(cost)} × ${rate}% × ${months}/12 = ${r(dep)}, which is ${asset ? 'still to be charged' : 'to be taken back'}: ${signed(asset ? -dep : dep)}` },
        { title: 'Correct profit', text: `${r(draft)} ${signed(asset ? cost : -cost)} ${signed(asset ? -dep : dep)} = ${r(draft + change)}` },
      ],
      explanation: asset ? 'The cost of a machine is no expense of the year, but its depreciation is.' : 'Repairs are an expense of the year, and no depreciation is charged on them.',
      answer: draft + change,
      errors: [
        err(draft + (asset ? cost : -cost), 'Forgot the depreciation.', asset ? 'A machine that is in use has to be depreciated.' : 'The depreciation charged on the repairs has to be taken back.', true),
        err(draft - change, 'Moved the profit in the wrong direction.', asset ? 'Taking the machine out of Purchases raises the profit.' : 'Charging the repairs lowers the profit.'),
        err(draft + (asset ? cost + dep : -cost - dep), 'Turned the depreciation the wrong way round.', asset ? 'Depreciation is one more expense.' : 'The depreciation was charged and has to come out again.'),
        err(draft + (asset ? 1 : -1) * (cost - (cost * rate) / 100), 'Took depreciation for the whole year.', asset ? `The machine was in use for only ${months} months of the year.` : `The repairs stood in the machinery account for only ${months} months of the year.`),
        err(draft + (asset ? -dep : dep), 'Corrected the depreciation only.', 'The amount in the wrong account has to be corrected too.'),
      ],
    };
  },
  check: (q) => {
    const [draft, cost] = amounts(q) as [number, number];
    const month = /on 1 (\w+) (\d{4})/.exec(q.prompt.text) as RegExpExecArray;
    const months = { October: 6, July: 9, January: 3 }[month[1] as 'July'] ?? NaN;
    const book = cost - (cost * (percents(q)[0] as number) * months) / 1200;
    return q.prompt.text.includes('Purchases') ? draft + book : draft - book;
  },
});

const commission = figureTemplate({
  id: 'A32.profit-after-commission',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const pct = rng.pick([5, 10, 25]);
    const part = pct === 5 ? 2100 : pct === 10 ? 1100 : 1250;
    const wages = rng.step(3000, 12_000, 500);
    const change = part * rng.int(3, 12) * rng.pick([-1, 1]);
    const stock = change + wages;
    if (stock <= 1000) return null;
    const draft = rng.step(80_000, 2_00_000, 1000);
    const own = change / (1 + pct / 100);
    if (!whole(Math.abs(own))) return null;
    const answer = draft + own;
    return {
      text: `The accounts of ${pickTrader(rng)} show a draft net profit of ${r(draft)}. It is left after charging the manager’s commission of ${pct}% of the net profit that remains after the commission. It is then found that closing stock was undercast by ${r(stock)}, and that wages of ${r(wages)} for March, still unpaid, were not recorded. What is the correct net profit after commission?`,
      hints: ['The manager shares in the correction. How is ₹ 100 of profit after commission related to profit before it?'],
      working: [
        { title: 'Profit before commission changes by', text: `${r(stock)} - ${r(wages)} = ${change < 0 ? '−' : ''}${r(Math.abs(change))}` },
        { title: 'Share left after commission', text: `${r(Math.abs(change))} × 100/${100 + pct} = ${r(Math.abs(own))}` },
        { title: 'Correct profit', text: `${r(draft)} ${signed(own)} = ${r(answer)}` },
      ],
      explanation: `Of the change of ${r(Math.abs(change))}, the manager bears or gets ${r(Math.abs(change - own))}, and ${r(Math.abs(own))} reaches the net profit.`,
      answer,
      errors: [
        err(draft + change, 'Gave the whole correction to the owner.', 'The commission is worked out again on the corrected profit.', true),
        err(draft + change * (1 - pct / 100), 'Took the commission on the profit before commission.', `The rate applies to the profit left after commission, so divide by ${100 + pct}.`),
        err(draft - own, 'Moved the profit in the wrong direction.', 'More closing stock raises the profit; unpaid wages lower it.'),
        err(draft + (stock + wages) / (1 + pct / 100), 'Added the unpaid wages.', 'They are an expense of the year.'),
        err(draft - change, 'Moved the profit the wrong way and left out the commission.', 'More closing stock raises the profit; unpaid wages lower it.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => {
    const [draft, stock, wages] = amounts(q).filter((x) => x !== 100) as [number, number, number];
    const rate = (percents(q)[0] as number) / 100;
    return (draft * (1 + rate) + stock - wages) / (1 + rate);
  },
});

// ---------------------------------------------------------------- c3: suspense

const BOOKS = { sales: 'sales book', purchases: 'purchases book', salesReturns: 'sales returns book', purchasesReturns: 'purchases returns book' } as const;
/** Books whose total is posted to the debit side. */
const DEBITED: readonly string[] = [BOOKS.purchases, BOOKS.salesReturns];
const cast = (n: number) => `It was ${n > 0 ? 'over' : 'under'}cast by ${r(Math.abs(n))}`;

const undetected = computedTextTemplate({
  id: 'A32.error-still-to-be-found',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const book = rng.pick(Object.values(BOOKS));
    const pool = ONE_SIDED.filter((k) => !['sales-page', 'purchases-page', 'returns-total'].includes(k.id));
    const errors = rng.shuffle([...drawMany(rng, pool, 2), drawError(rng, rng.pick(TWO_SIDED), 'Vasant')]);
    const left = rng.step(1200, 9600, 100) * rng.pick([-1, 1]);
    // `left` is the balance that stays: debit above zero. A debit balance is cleared by a debit to the book's account.
    const posted = errors.map((e) => suspensePosting(e.fix));
    const opening = left - sumOf(posted);
    if (Math.abs(opening) < 500 || Math.abs(opening) === Math.abs(left)) return null;
    // Over-adding a debit book needs a credit, hence a debit in suspense.
    const answer = DEBITED.includes(book) ? -left : left;
    const turn = (x: number) => (DEBITED.includes(book) ? -x : x);
    const [one, two] = posted.filter((x) => x !== 0) as [number, number];
    const slips = [
      err(turn(opening), 'Took the whole difference as the last error.', 'The two one-sided errors explain a part of the difference.', true as const),
      err(turn(opening + one), 'Left out one of the one-sided errors.', 'Post both of them to the Suspense Account.'),
      err(turn(opening + two), 'Left out one of the one-sided errors.', 'Post both of them to the Suspense Account.'),
      err(turn(opening - one - two), 'Posted the errors to the wrong side of the Suspense Account.', 'Suspense is debited where the corrected account is credited, and the other way round.'),
    ];
    const wrong = signedErrors(rng, answer, slips, cast, { mistake: 'Read the direction the wrong way round.', why: `A ${left > 0 ? 'debit' : 'credit'} balance in suspense is cleared by a ${left > 0 ? 'credit' : 'debit'} there, and so by a ${left > 0 ? 'debit' : 'credit'} to the account of the book.` });
    if (wrong === null) return null;
    return {
      text: `The trial balance of ${pickTrader(rng)} did not agree, and a Suspense Account was opened with a ${opening > 0 ? 'debit' : 'credit'} balance of ${r(Math.abs(opening))}. The three errors below have been found and put right. The rest of the difference is due to one mistake in adding up the ${book}. What was that mistake?`,
      tables: [errorTable(errors)],
      hints: ['One of the three errors never touches the Suspense Account.', 'Which side must the last entry take to close the account?'],
      working: [
        ...errors.map((e, i) => ({ title: `Error ${NAMES[i]}`, text: suspensePosting(e.fix) === 0 ? 'Two-sided: nothing in suspense' : entryText(e.fix) })),
        { title: 'Balance left in suspense', text: `${left > 0 ? 'Debit' : 'Credit'} ${r(Math.abs(left))}` },
        { title: 'Last entry', text: `The account of the ${book} is ${left > 0 ? 'debited' : 'credited'} with ${r(Math.abs(left))}` },
      ],
      explanation: `${cast(answer)}. The total of the ${book} is posted to the ${DEBITED.includes(book) ? 'debit' : 'credit'} side, and the last entry must ${answer > 0 ? 'take off' : 'add'} ${r(Math.abs(left))}.`,
      correct: cast(answer),
      errors: wrong,
    };
  },
  check: (q) => {
    const m = /with a (debit|credit) balance of ₹ ([\d,]+)/.exec(q.prompt.text) as RegExpExecArray;
    const book = /adding up the ([a-z ]+)\. What/.exec(q.prompt.text)?.[1] ?? '';
    const opening = Number((m[2] as string).replace(/,/g, '')) * (m[1] === 'debit' ? 1 : -1);
    const left = opening - openingSuspense(errorsOf(q).map((e) => e.fix));
    return cast(DEBITED.includes(book) ? -left : left);
  },
});

const clue = computedTextTemplate({
  id: 'A32.clue-in-the-difference',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const n = rng.step(2100, 9900, 300);
    const [customer, supplier, other] = pickPeople(rng, 3) as [string, string, string];
    const high = rng.bool();
    const gap = 2 * n;
    // Debit side higher: a credit put on the debit side. Credit side higher: a debit put on the credit side.
    const cases = high
      ? {
          right: `A receipt of ${r(n)} from ${customer} was posted to the debit of ${customer}`,
          wrong: [
            err(`A receipt of ${r(gap)} from ${customer} was posted to the debit of ${customer}`, 'Took the whole difference as the amount of the wrong posting.', `A posting on the wrong side makes a gap of twice its amount: ${r(2 * gap)}.`, true),
            err(`A payment of ${r(n)} to ${supplier} was posted to the credit of ${supplier}`, 'Chose an error that works the other way.', 'It makes the credit side higher.'),
            err(`A sale of ${r(gap)} to ${other} was not entered in the sales book`, 'Chose an error that cannot be seen in the totals.', 'Both the debit and the credit are missing, so the two sides agree.'),
          ],
        }
      : {
          right: `A payment of ${r(n)} to ${supplier} was posted to the credit of ${supplier}`,
          wrong: [
            err(`A payment of ${r(gap)} to ${supplier} was posted to the credit of ${supplier}`, 'Took the whole difference as the amount of the wrong posting.', `A posting on the wrong side makes a gap of twice its amount: ${r(2 * gap)}.`, true),
            err(`A receipt of ${r(n)} from ${customer} was posted to the debit of ${customer}`, 'Chose an error that works the other way.', 'It makes the debit side higher.'),
            err(`A purchase of ${r(gap)} from ${other} was not entered in the purchases book`, 'Chose an error that cannot be seen in the totals.', 'Both the debit and the credit are missing, so the two sides agree.'),
          ],
        };
    return {
      text: `In the trial balance of ${pickTrader(rng)} the ${high ? 'debit' : 'credit'} total is higher than the ${high ? 'credit' : 'debit'} total by ${r(gap)}. Which of these mistakes, taken alone, would explain the difference?`,
      hints: ['Halve the difference, and look for a posting of that amount on the wrong side.'],
      working: [
        { title: 'Amount', text: `A posting on the wrong side counts twice: ${r(gap)} ÷ 2 = ${r(n)}` },
        { title: 'Side', text: high ? 'The debit side is too high, so a credit was posted as a debit' : 'The credit side is too high, so a debit was posted as a credit' },
      ],
      explanation: `${cases.right}. One side has ${r(n)} too much, and the other ${r(n)} too little.`,
      correct: cases.right,
      errors: cases.wrong,
    };
  },
  check: (q) => {
    const high = q.prompt.text.includes('the debit total is higher');
    const n = (amounts(q)[0] as number) / 2;
    return q.options.find((o) => o.text.startsWith(high ? `A receipt of ${r(n)} from` : `A payment of ${r(n)} to`))?.text ?? '';
  },
});

// ---------------------------------------------------------------- c5: a later year

const twoYears = figureTemplate({
  id: 'A32.stock-wrong-in-two-years',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [first, second] = [rng.step(3000, 15_000, 500), rng.step(3000, 15_000, 500)];
    const [up1, up2] = [rng.bool(), rng.bool()];
    if (Math.abs(first - second) < 1500) return null;
    const draft = rng.step(90_000, 2_20_000, 2000);
    const x = up1 ? first : -first;
    const y = up2 ? -second : second;
    const answer = draft + x + y;
    const word = (up: boolean) => (up ? 'overcast' : 'undercast');
    return {
      text: `${pickTrader(rng)} finds that closing stock was ${word(up1)} by ${r(first)} on 31 March 2025 and ${word(up2)} by ${r(second)} on 31 March 2026. The draft accounts for the year ended 31 March 2026 show a net profit of ${r(draft)}. What is the correct net profit of **that** year?`,
      conventions: ['The accounts of the year before had been closed with the wrong stock.'],
      hints: ['The closing stock of one year is the opening stock of the next.'],
      working: [
        { title: 'Opening stock', text: `${word(up1)} by ${r(first)}, so the profit was too ${up1 ? 'low' : 'high'}: ${signed(x)}` },
        { title: 'Closing stock', text: `${word(up2)} by ${r(second)}, so the profit was too ${up2 ? 'high' : 'low'}: ${signed(y)}` },
        { title: 'Correct profit', text: `${r(draft)} ${signed(x)} ${signed(y)} = ${r(answer)}` },
      ],
      explanation: 'Opening stock is a cost of the year and closing stock reduces that cost, so the two mistakes work in opposite ways.',
      answer,
      errors: [
        err(draft + y, 'Corrected the closing stock only.', 'The wrong stock of 31 March 2025 is the opening stock of this year.', true),
        err(draft - x + y, 'Treated the opening stock like the closing stock.', 'Too much opening stock makes the profit too low, not too high.'),
        err(draft - x - y, 'Moved the profit in the wrong direction.', 'Too much closing stock makes the profit too high.'),
        err(draft + x - y, 'Turned the closing stock the wrong way round.', 'Too much closing stock makes the profit too high.'),
        err(draft + x, 'Corrected the opening stock only.', 'The closing stock of this year is wrong too.'),
      ],
    };
  },
  check: (q) => {
    const [first, second, draft] = amounts(q) as [number, number, number];
    const [w1, w2] = [...q.prompt.text.matchAll(/(over|under)cast/g)].map((m) => (m[1] === 'over' ? 1 : -1)) as [number, number];
    return draft + w1 * first - w2 * second;
  },
});

const thirdYear = figureTemplate({
  id: 'A32.repairs-capitalised-two-years-ago',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([10, 15, 20]);
    const cost = rng.step(20_000, 90_000, 2000);
    const wdv = rng.bool();
    const left = wdv ? cost * (1 - rate / 100) ** 2 : cost * (1 - (2 * rate) / 100);
    if (!whole(left)) return null;
    const other = wdv ? cost * (1 - (2 * rate) / 100) : cost * (1 - rate / 100) ** 2;
    return {
      text: `On 1 April 2023 ${pickTrader(rng)} paid ${r(cost)} for repairs to a machine, and debited the Machinery Account. The amount was depreciated with the machine at ${rate}% a year by the ${wdv ? 'written-down value' : 'straight-line'} method for the years ended 31 March 2024 and 31 March 2025. The mistake is found in June 2025. What amount is debited to the Profit and Loss Adjustment Account?`,
      conventions: ['No residual value was taken for the repairs. Depreciation was credited to the Machinery Account.'],
      hints: ['How much of the repairs has already been charged to profit, though under another name?'],
      working: [
        { title: 'Charged so far as depreciation', text: wdv ? `${r(cost)} × ${rate}% = ${r((cost * rate) / 100)}, and then ${r(cost - (cost * rate) / 100)} × ${rate}% = ${r(((cost - (cost * rate) / 100) * rate) / 100)}` : `2 × ${r(cost)} × ${rate}% = ${r((2 * cost * rate) / 100)}` },
        { title: 'Still in the Machinery Account', text: `${r(cost)} - ${r(cost - left)} = ${r(left)}` },
      ],
      explanation: `Two years of depreciation have charged ${r(cost - left)}. The remaining ${r(left)} leaves the Machinery Account through the Profit and Loss Adjustment Account.`,
      answer: left,
      errors: [
        err(cost, 'Charged the whole of the repairs.', 'A part has been charged already, as depreciation of the two years.', true),
        err(cost - left, 'Took the depreciation charged.', 'That part has reached the profit already. The rest is still in the Machinery Account.'),
        err(cost * (1 - rate / 100), 'Took off one year of depreciation.', 'Two years have passed since the payment.'),
        err(other, `Used the ${wdv ? 'straight-line' : 'written-down value'} method.`, `The question states the ${wdv ? 'written-down value' : 'straight-line'} method.`),
      ],
    };
  },
  check: (q) => {
    const cost = amounts(q)[0] as number;
    const rate = (percents(q)[0] as number) / 100;
    return q.prompt.text.includes('written-down') ? cost - cost * rate - (cost - cost * rate) * rate : cost - 2 * cost * rate;
  },
});

// ---------------------------------------------------------------- c5, c6: capital and assets

const capitalOf = (fix: readonly Posting[]) => -sumOf(fix.filter((p) => isNominal(p) || p.kind === 'capital').map((p) => p.dr));
const assetsOf = (fix: readonly Posting[]) => sumOf(fix.filter((p) => p.kind === 'asset').map((p) => p.dr));

const openingCapital = figureTemplate({
  id: 'A32.corrected-opening-capital',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const owners = drawMany(rng, kinds('goods-taken-home', 'life-insurance'), 1);
    const errors = rng.shuffle([...owners, ...drawMany(rng, ALL_ERRORS.filter((k) => !['goods-taken-home', 'life-insurance'].includes(k.id)), 3)]);
    if (new Set(errors.map((e) => e.who)).size < 4) return null;
    const [profit, change] = [sumOf(errors.map((e) => profitChange(e.fix))), sumOf(errors.map((e) => capitalOf(e.fix)))];
    const drawings = profit - change;
    const capital = rng.step(1_50_000, 4_00_000, 5000);
    const biggest = errors.map((e) => profitChange(e.fix)).sort((a, b) => Math.abs(b) - Math.abs(a))[0] as number;
    if (change === 0) return null;
    return {
      text: `The balance sheet of ${pickTrader(rng)} on 31 March 2026 shows a capital of ${r(capital)}. The errors below, all of the year 2025-26, are found in May 2026. What is the correct capital on 1 April 2026?`,
      tables: [errorTable(errors)],
      conventions: ['A Suspense Account was carried forward for the difference in the trial balance.'],
      hints: ['The balance of the Profit and Loss Adjustment Account goes to capital. So do drawings.'],
      working: [
        ...errors.map((e, i) => ({ title: `Error ${NAMES[i]}`, text: `Profit ${profitChange(e.fix) === 0 ? 'not changed' : signed(profitChange(e.fix))}${capitalOf(e.fix) !== profitChange(e.fix) ? `, and drawings of ${r(profitChange(e.fix) - capitalOf(e.fix))}` : ''}` })),
        { title: 'Correct capital', text: `${r(capital)} ${signed(profit)} − ${r(drawings)} = ${r(capital + change)}` },
      ],
      explanation: `Last year’s profit was wrong by ${r(Math.abs(profit))}, and drawings of ${r(drawings)} were not recorded as such.`,
      answer: capital + change,
      errors: [
        err(capital + profit, 'Forgot the drawings.', 'What the owner takes is no expense of the firm, but it lowers the capital.', true),
        err(capital - change, 'Moved the capital in the wrong direction.', 'A credit balance of the Profit and Loss Adjustment Account raises the capital.'),
        err(capital + profit + drawings, 'Added the drawings.', 'Drawings lower the capital.'),
        err(capital + change - biggest, 'Left out the largest correction of profit.', 'Go through every income and expense account in the list.'),
        err(capital - drawings, 'Corrected the drawings only.', 'The profit of last year changes too, and with it the capital.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] as number) + sumOf(errorsOf(q).map((e) => capitalOf(e.fix))),
});

const totalAssets = figureTemplate({
  id: 'A32.corrected-total-of-assets',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const errors = drawMany(rng, TWO_SIDED, 4);
    const each = errors.map((e) => assetsOf(e.fix));
    const change = sumOf(each);
    const hits = each.filter((x) => x !== 0);
    const profit = sumOf(errors.map((e) => profitChange(e.fix)));
    if (hits.length < 2 || hits.length === 4 || change === 0 || profit === change) return null;
    const total = rng.step(2_00_000, 5_00_000, 10_000);
    const [first, last] = [hits[0] as number, hits[hits.length - 1] as number];
    return {
      text: `The trial balance of ${pickTrader(rng)} agreed, and the draft balance sheet shows total assets of ${r(total)}. The errors below are then found. What is the correct total of the assets?`,
      tables: [errorTable(errors)],
      conventions: ['All customers still owe money after the corrections. Depreciation on any item found is left out.'],
      hints: ['Cash, customers, bills receivable, furniture and machinery are assets. Suppliers and bills payable are not.'],
      working: [
        ...errors.map((e, i) => ({ title: `Error ${NAMES[i]}`, text: `${entryText(e.fix)}. Assets: ${each[i] === 0 ? 'no change' : signed(each[i] as number)}` })),
        { title: 'Correct total', text: `${r(total)} ${signed(change)} = ${r(total + change)}` },
      ],
      explanation: `The assets ${change > 0 ? 'rise' : 'fall'} by ${r(Math.abs(change))}. Capital and liabilities together move by the same amount.`,
      answer: total + change,
      errors: [
        err(total + profit, 'Took the change in profit for the change in assets.', 'Some corrections change profit and drawings, or an asset and a liability.', true),
        err(total - change, 'Moved the total in the wrong direction.', 'A debit to an asset account raises the assets.'),
        err(total + change - first, 'Left out one of the assets.', 'Go through the entries once more and mark every asset.'),
        err(total + change - last, 'Overlooked the last correction of an asset.', 'Go through the entries once more and mark every asset.'),
        err(total + change - 2 * last, 'Turned one of the corrections the wrong way round.', 'Debits raise an asset; credits lower it.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] as number) + sumOf(errorsOf(q).map((e) => assetsOf(e.fix))),
});

const customers = figureTemplate({
  id: 'A32.correct-debtors',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const pool = kinds('sale-in-purchases-book', 'return-in-wrong-book', 'bill-in-wrong-book', 'recovery-credited-to-customer', 'cheque-returned', 'receipt-on-wrong-side');
    const [e1, e2] = drawMany(rng, pool, 2) as [FoundError, FoundError];
    const move = (e: FoundError) => sumOf(e.fix.filter((p) => p.account === e.who).map((p) => p.dr));
    const [x, y] = [move(e1), move(e2)];
    const draft = rng.step(40_000, 90_000, 1000);
    const answer = draft + x + y;
    if (x + y === 0 || Math.abs(x) === Math.abs(y)) return null;
    const single = (e: FoundError, m: number) => Math.sign(m) * (e.b > 0 ? Math.abs(e.a - e.b) : Math.abs(m) === e.a ? 0 : e.a);
    return {
      text: `The total owed by customers of ${pickTrader(rng)} is ${r(draft)} in the draft balance sheet. The errors below are then found. At what total should the customers be shown?`,
      tables: [errorTable([e1, e2])],
      hints: ['Compare, for each customer, what was posted with what should have been posted.'],
      working: [e1, e2].map((e, i) => ({ title: `Error ${NAMES[i]}`, text: `${entryText(e.fix)}. Customers: ${signed(move(e))}` })).concat({ title: 'Correct total', text: `${r(draft)} ${signed(x)} ${signed(y)} = ${r(answer)}` }),
      explanation: `A posting on the wrong side is corrected by both amounts together. The customers come to ${r(answer)}.`,
      answer,
      errors: [
        err(draft + single(e1, x) + single(e2, y), 'Corrected each error by half, or by the difference.', 'Where a customer stands on the wrong side, first cancel the posting, then make the right one.', true),
        err(draft - x - y, 'Moved the total in the wrong direction.', 'A debit raises what a customer owes; a credit lowers it.'),
        err(draft + x - y, 'Turned the second error the wrong way round.', 'Compare what was posted with what should have been posted.'),
        err(draft - x + y, 'Turned the first error the wrong way round.', 'Compare what was posted with what should have been posted.'),
        err(draft + x, 'Corrected the first error only.', 'The second error touches a customer as well.'),
        err(draft + y, 'Corrected the second error only.', 'The first error touches a customer as well.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] as number) + sumOf(errorsOf(q).map((e) => sumOf(e.fix.filter((p) => p.account === e.who).map((p) => p.dr)))),
});

export const figureTemplates: Template[] = [
  wrongSide, compound, oneError, whichProfit, grossAfterMany, withDepreciation, commission, undetected, clue, twoYears, thirdYear, openingCapital, totalAssets, customers,
].map((t) => twoMarks(t as Template));
