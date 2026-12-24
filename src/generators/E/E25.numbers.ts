/**
 * E25 figure templates: the first loan, the credit multiplier, total deposits, credit created, a later round,
 * the ratio worked backwards, a change in the ratio, extra reserves, overdraft interest and a bank's
 * balance sheet. Every wrong option is the exact result of a named slip; each verify reworks the answer
 * from the printed figures by another route.
 */
import { toDecimals } from '@/engine/math/round';
import type { Difficulty, McqQuestion } from '@/content/types';
import { formatRupees, roundTo } from '@/engine/math/money';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { err, numericMcq, readNumber, RUPEES, rupeesIn, shows, withRetries, type McqBody, type OptionFormat } from '../shared/objective';
import { builders } from './E24.builders';
import { creditCreated, loanInRound, totalDeposits } from './E25.math';

const { meta } = builders('E25');
const rs = formatRupees;
const whole = (x: number) => Math.abs(x - Math.round(x)) < 1e-7;
const pc = (r: number) => `${roundTo(r * 100, 2)}%`;

const ALL_BACK = 'Banks keep only the stated reserve and lend the rest. Every loan is deposited again in a bank, and the public holds no extra cash.';
const EXAMPLE = 'The ratio is an example, not the current one.';

const figure = (name: string, conceptId: string, difficulty: Difficulty, build: (rng: Rng) => McqBody | null, verify: (q: McqQuestion) => boolean): Template<McqQuestion> => ({
  ...meta(name, conceptId, difficulty),
  generate: withRetries(build, 40),
  verify,
});
const percentIn = (s: string, n = 0) => Number([...s.matchAll(/([\d.]+)%/g)][n]?.[1]) / 100;
/** Add up the rounds of lending one by one until nothing worth counting is left. */
function byRounds(first: number, held: number): number {
  let total = 0;
  for (let deposit = first; deposit > 1e-7; deposit -= deposit * held) total += deposit;
  return total;
}
const showsNear = (q: McqQuestion, v: number) => shows(q, Math.round(v * 100) / 100);

// ---------------------------------------------------------------- c7: credit creation

export const firstLoanTemplate = figure(
  'first-loan',
  'c7',
  'easy',
  (rng) => {
    const D = rng.step(20000, 500000, 10000);
    const r = rng.pick([0.1, 0.12, 0.15, 0.2, 0.25]);
    const who = rng.pick(['A dairy farmer', 'A pensioner', 'A shopkeeper', 'A doctor', 'A carpenter', 'A florist']);
    return numericMcq(rng, {
      prompt: rich(`${who} deposits ${rs(D)} in cash in a bank. The bank must keep ${pc(r)} of its deposits as reserves. What is the most it can lend out of this deposit?`),
      conventions: ['The bank holds no reserves beyond the required share.', EXAMPLE],
      hints: ['Take away the part that must be kept.'],
      working: [
        { title: 'Reserve kept', text: `${rs(D)} × ${pc(r)} = ${rs(D * r)}` },
        { title: 'Available to lend', text: `${rs(D)} − ${rs(D * r)} = ${rs(D * (1 - r))}` },
      ],
      explanation: `After keeping ${rs(D * r)} as reserve, the bank can lend ${rs(D * (1 - r))}.`,
      answer: D * (1 - r),
      errors: [
        err(D, 'Lent the whole deposit.', 'A share of each deposit must be kept as reserve.', true),
        err(D * r, 'Gave the reserve and not the loan.', 'The question asks for what is left after the reserve is kept.'),
        err(D * (1 + r), 'Added the reserve to the deposit.', 'The reserve is taken out of the deposit.'),
        err(D * (1 - r) ** 2, 'Gave the loan of the next bank in the chain.', 'The first bank keeps its reserve only once.'),
        err(D / r, 'Gave the total deposits of the whole system.', 'One bank can lend only what is left of its own deposit.'),
      ],
      format: RUPEES,
    });
  },
  (q) => {
    const D = rupeesIn(q.prompt.text)[0] ?? NaN;
    return shows(q, Math.round(D - D * percentIn(q.prompt.text)));
  },
);

const TIMES: OptionFormat = { dp: 2, text: (n) => `${toDecimals(n, 2)} times`, roundingNote: 'Figures in the options are rounded to two decimal places.' };

export const multiplierTemplate = figure(
  'multiplier',
  'c7',
  'easy',
  (rng) => {
    const r = rng.pick([0.04, 0.05, 0.08, 0.125, 0.16, 0.2, 0.25, 0.4]);
    const place = rng.pick(['Avantika', 'Suvarna Desh', 'Indravati', 'Tamraparni', 'Charumati', 'Sonbhadra']);
    return numericMcq(rng, {
      prompt: rich(`In the imaginary country of ${place}, banks keep ${pc(r)} of all deposits as reserves. By how many times can a new cash deposit be multiplied into total deposits (the credit multiplier)?`),
      conventions: ['Credit multiplier = 1 ÷ reserve ratio, with total deposits counted together with the first deposit.', ALL_BACK],
      hints: ['Write the ratio as a decimal and divide 1 by it.'],
      working: [{ title: 'Credit multiplier', text: `1 ÷ ${roundTo(r, 3)} = ${toDecimals(1 / r, 2)}` }],
      explanation: `Each rupee of reserve supports ${toDecimals(1 / r, 2)} rupees of deposits.`,
      answer: 1 / r,
      errors: [
        err(1 / r - 1, 'Left out the first deposit.', 'Loans come to that many times, but total deposits include the first deposit.', true),
        err(r * 100, 'Took the percentage itself as the multiplier.', 'The multiplier is 1 divided by the ratio.'),
        err(1 / (1 - r), 'Divided 1 by the share that is lent.', 'The divisor is the share that is kept.'),
        err(1 / r + 1, 'Counted the first deposit twice.', '1 ÷ ratio already includes the first deposit.'),
      ],
      format: TIMES,
    });
  },
  (q) => showsNear(q, byRounds(1000, percentIn(q.prompt.text)) / 1000),
);

const MONEY_R = [0.1, 0.125, 0.2, 0.25, 0.05] as const;

export const totalTemplate = figure(
  'total-deposits',
  'c7',
  'medium',
  (rng) => {
    const D = rng.step(10000, 200000, 10000);
    const r = rng.pick(MONEY_R);
    const total = totalDeposits(D, r);
    if (!whole(total)) return null;
    return numericMcq(rng, {
      prompt: rich(`A new cash deposit of ${rs(D)} is made in a bank. All banks keep ${pc(r)} of deposits as reserves. To what total can deposits in the banking system rise because of it?`),
      conventions: [ALL_BACK, 'The total includes the first deposit.', EXAMPLE],
      hints: ['Total deposits = first deposit ÷ reserve ratio.'],
      working: [
        { title: 'Credit multiplier', text: `1 ÷ ${roundTo(r, 3)} = ${roundTo(1 / r, 2)}` },
        { title: 'Total deposits', text: `${rs(D)} × ${roundTo(1 / r, 2)} = ${rs(total)}` },
      ],
      explanation: `When the whole first deposit has become reserves, it supports ${rs(D)} ÷ ${roundTo(r, 3)} = ${rs(total)} of deposits.`,
      answer: total,
      errors: [
        err(D + D * (1 - r), 'Stopped after the first loan.', 'The loan is deposited again and lent again, round after round.', true),
        err(total - D, 'Left out the first deposit.', 'That is the credit created; the total includes the first deposit.'),
        err(total + D, 'Added the first deposit a second time.', 'First deposit ÷ ratio already includes it.'),
        err(D / (1 - r), 'Divided by the share that is lent.', 'Divide by the share that is kept.'),
      ],
      format: RUPEES,
    });
  },
  (q) => showsNear(q, byRounds(rupeesIn(q.prompt.text)[0] ?? NaN, percentIn(q.prompt.text))),
);

export const createdTemplate = figure(
  'credit-created',
  'c7',
  'medium',
  (rng) => {
    const D = rng.step(10000, 200000, 10000);
    const r = rng.pick(MONEY_R);
    const made = creditCreated(D, r);
    if (!whole(made)) return null;
    return numericMcq(rng, {
      prompt: rich(`Banks keep ${pc(r)} of deposits as reserves. A trader deposits ${rs(D)} in cash. How much credit, over and above this deposit, can the banking system create?`),
      conventions: [ALL_BACK, 'Credit created = total deposits less the first cash deposit.', EXAMPLE],
      hints: ['Find total deposits first.'],
      working: [
        { title: 'Total deposits', text: `${rs(D)} ÷ ${roundTo(r, 3)} = ${rs(D / r)}` },
        { title: 'Credit created', text: `${rs(D / r)} − ${rs(D)} = ${rs(made)}` },
      ],
      explanation: `Deposits rise to ${rs(D / r)}, of which ${rs(D)} was brought in cash. The other ${rs(made)} was created by lending.`,
      answer: made,
      errors: [
        err(D / r, 'Gave total deposits.', 'The first deposit was brought in cash; it was not created by lending.', true),
        err(D * (1 - r), 'Counted the first loan only.', 'Later banks lend as well.'),
        err(D / r + D, 'Added the first deposit instead of taking it away.', 'Credit created is less than total deposits.'),
        err(D * (1 - r) + D * (1 - r) ** 2, 'Counted only two rounds of lending.', 'The rounds go on until no more can be lent.'),
      ],
      format: RUPEES,
    });
  },
  (q) => {
    const D = rupeesIn(q.prompt.text)[0] ?? NaN;
    return showsNear(q, byRounds(D, percentIn(q.prompt.text)) - D);
  },
);

const ORDINAL = ['first', 'second', 'third', 'fourth'] as const;
export const roundTemplate = figure(
  'round',
  'c7',
  'medium',
  (rng) => {
    const D = rng.step(10000, 200000, 10000);
    const r = rng.pick([0.1, 0.2, 0.25, 0.4]);
    const n = rng.pick([2, 3]);
    const answer = loanInRound(D, r, n);
    if (!whole(answer)) return null;
    return numericMcq(rng, {
      prompt: rich(`${rs(D)} in cash is deposited in the first bank of a chain. Each bank keeps ${pc(r)} of what it receives and lends the rest, which is deposited in the next bank. How much does the **${ORDINAL[n - 1]}** bank lend?`),
      conventions: ['Each loan is deposited in full in the next bank.', EXAMPLE],
      hints: [`Each bank lends ${pc(1 - r)} of what it receives.`],
      working: Array.from({ length: n }, (_, i) => ({ title: `Bank ${i + 1} lends`, text: `${rs(loanInRound(D, r, i))} × ${pc(1 - r)} = ${rs(loanInRound(D, r, i + 1))}` })),
      explanation: `The amount shrinks by ${pc(r)} at every bank, so bank ${n} lends ${rs(answer)}.`,
      answer,
      errors: [
        err(loanInRound(D, r, n - 1), `Gave the deposit received by bank ${n}.`, 'The bank keeps its reserve out of that deposit before it lends.', true),
        err(loanInRound(D, r, n + 1), 'Went one bank too far.', `Count the loans: bank ${n} makes loan number ${n}.`),
        err(loanInRound(D, r, n - 1) * r, `Gave the reserve kept by bank ${n}.`, 'The question asks for the loan.'),
        err(D * (1 - n * r), 'Took the reserve on the first deposit each time.', 'Each bank works out its reserve on the smaller sum it receives.'),
        err(D * (1 - r), 'Gave the loan of the first bank.', 'Each later bank lends less.'),
      ],
      format: RUPEES,
    });
  },
  (q) => {
    const n = ORDINAL.findIndex((o) => q.prompt.text.includes(`**${o}**`)) + 1;
    let v = rupeesIn(q.prompt.text)[0] ?? NaN;
    for (let i = 0; i < n; i++) v -= v * percentIn(q.prompt.text);
    return n > 0 && showsNear(q, v);
  },
);

const RATIO: OptionFormat = { dp: 2, text: (n) => `${toDecimals(n, 2)}%`, roundingNote: 'Percentages in the options are rounded to two decimal places.' };

export const ratioTemplate = figure(
  'find-ratio',
  'c7',
  'complex',
  (rng) => {
    const D = rng.step(20000, 200000, 10000);
    const r = rng.pick([0.08, 0.1, 0.125, 0.2, 0.25]);
    const loans = creditCreated(D, r);
    if (!whole(loans)) return null;
    return numericMcq(rng, {
      prompt: rich(`A cash deposit of ${rs(D)} led in the end to loans of ${rs(loans)} by the banking system as a whole. What share of deposits do the banks keep as reserves?`),
      conventions: ['Banks keep the same share of every deposit and lend the rest. Every loan is deposited again in a bank, and the public holds no extra cash.', 'Total deposits = first deposit + loans, as every loan becomes a deposit.'],
      hints: ['First find total deposits. The first deposit ends up as the reserves behind them.'],
      working: [
        { title: 'Total deposits', text: `${rs(D)} + ${rs(loans)} = ${rs(D + loans)}` },
        { title: 'Reserve ratio', text: `${rs(D)} ÷ ${rs(D + loans)} = ${pc(r)}` },
      ],
      explanation: `Reserves of ${rs(D)} support deposits of ${rs(D + loans)}, so the ratio is ${pc(r)}.`,
      answer: r * 100,
      errors: [
        err((100 * D) / loans, 'Divided by loans and not by total deposits.', 'Reserves are a share of all deposits, the first one included.', true),
        err((100 * D) / (loans - D), 'Took the first deposit away from the loans.', 'The first deposit is added to the loans to get total deposits.'),
        err((100 * loans) / (D + loans), 'Gave the share that is lent.', 'The question asks for the share that is kept.'),
        err((D + loans) / D, 'Wrote the multiplier as a percentage.', 'The ratio is 1 divided by the multiplier.'),
      ],
      format: RATIO,
    });
  },
  (q) => {
    const [D, loans] = rupeesIn(q.prompt.text) as [number, number];
    // The ratio at which the rounds of lending add up to the loans in the question.
    const stated = readNumber(q.options.find((o) => o.id === q.answer)?.text) / 100;
    return Math.abs(byRounds(D, stated) - D - loans) < 0.01;
  },
);

export const changeTemplate = figure(
  'ratio-change',
  'c7',
  'complex',
  (rng) => {
    const D = rng.step(10000, 100000, 10000);
    const [low, high] = rng.pick([[0.1, 0.125], [0.1, 0.2], [0.125, 0.2], [0.2, 0.25], [0.125, 0.25], [0.05, 0.1]] as const);
    const fall = D / low - D / high;
    if (!whole(fall)) return null;
    return numericMcq(rng, {
      prompt: rich(`Banks hold cash reserves of ${rs(D)} and have lent as much as the reserve ratio of ${pc(low)} allows. The ratio is raised to ${pc(high)} and reserves stay at ${rs(D)}. By how much must total deposits fall?`),
      conventions: ['Total deposits = reserves ÷ reserve ratio, both before and after the change.', 'The ratios are examples, not the current ones.'],
      hints: ['Work out total deposits at each ratio.'],
      working: [
        { title: `At ${pc(low)}`, text: `${rs(D)} ÷ ${roundTo(low, 3)} = ${rs(D / low)}` },
        { title: `At ${pc(high)}`, text: `${rs(D)} ÷ ${roundTo(high, 3)} = ${rs(D / high)}` },
        { title: 'Fall', text: `${rs(D / low)} − ${rs(D / high)} = ${rs(fall)}` },
      ],
      explanation: `The same reserves support fewer deposits at the higher ratio: a fall of ${rs(fall)}.`,
      answer: fall,
      errors: [
        err(D / high, 'Gave the new total and not the fall.', 'The question asks for the difference between the two totals.', true),
        err(D / low, 'Gave the old total.', 'The new total must be taken away from it.'),
        err((D / low) * (high - low), 'Took the rise in the ratio as a percentage of old deposits.', 'The ratio divides, so both totals must be worked out.'),
        err(D * (1 / low - 1), 'Gave the credit created before the change.', 'The change in the ratio has not been used.'),
      ],
      format: RUPEES,
    });
  },
  (q) => {
    const D = rupeesIn(q.prompt.text)[0] ?? NaN;
    return showsNear(q, byRounds(D, percentIn(q.prompt.text, 0)) - byRounds(D, percentIn(q.prompt.text, 1)));
  },
);

// ---------------------------------------------------------------- c8: extra reserves

export const excessTemplate = figure(
  'extra-reserves',
  'c8',
  'complex',
  (rng) => {
    const D = rng.step(10000, 200000, 10000);
    const [r, e] = rng.pick([[0.05, 0.05], [0.06, 0.04], [0.1, 0.06], [0.1, 0.1], [0.12, 0.08], [0.15, 0.05], [0.2, 0.05], [0.15, 0.1], [0.08, 0.02]] as const);
    const held = r + e;
    if (!whole(D / held)) return null;
    return numericMcq(rng, {
      prompt: rich(`Banks must keep ${pc(r)} of deposits as reserves, but in fear of losses they keep a further ${pc(e)} of deposits idle. A new cash deposit of ${rs(D)} is made. To what total can deposits rise?`),
      conventions: ['Every loan is deposited again in a bank, and the public holds no extra cash.', 'The total includes the first deposit.', 'The ratios are examples, not the current ones.'],
      hints: ['What share of each deposit is not lent at all?'],
      working: [
        { title: 'Share held back', text: `${pc(r)} + ${pc(e)} = ${pc(held)}` },
        { title: 'Total deposits', text: `${rs(D)} ÷ ${roundTo(held, 3)} = ${rs(D / held)}` },
      ],
      explanation: `Idle money is not lent, whether the law requires it or not. With ${pc(held)} held back, deposits can rise to ${rs(D / held)}.`,
      answer: D / held,
      errors: [
        err(D / r, 'Used the required ratio alone.', 'The extra reserves are not lent either, so they lower the multiplier.', true),
        err(D / held - D, 'Left out the first deposit.', 'The total includes the first deposit.'),
        err(D * (2 - held), 'Stopped after the first loan.', 'The loan is deposited and lent again, round after round.'),
        err(D / (1 - held), 'Divided by the share that is lent.', 'Divide by the share that is held back.'),
      ],
      format: RUPEES,
    });
  },
  (q) => showsNear(q, byRounds(rupeesIn(q.prompt.text)[0] ?? NaN, percentIn(q.prompt.text, 0) + percentIn(q.prompt.text, 1))),
);

// ---------------------------------------------------------------- c3: overdraft interest

export const overdraftTemplate = figure(
  'overdraft-interest',
  'c3',
  'medium',
  (rng) => {
    const limit = rng.step(200000, 1000000, 100000);
    const used = rng.step(50000, limit - 50000, 10000);
    const rate = rng.pick([9, 10, 12, 15]);
    const months = rng.pick([2, 3, 4, 6]);
    const interest = (x: number) => (x * rate * months) / 1200;
    if (!whole(interest(used)) || used * 2 === limit) return null;
    return numericMcq(rng, {
      prompt: rich(`A firm has an overdraft limit of ${rs(limit)} at ${rate}% a year. It overdraws ${rs(used)} for ${months} months and then repays it. How much interest does the bank charge?`),
      conventions: ['Simple interest, charged on the amount overdrawn for the months it is used. The rate is an example.'],
      hints: ['Is interest charged on the limit, or on what is used?'],
      working: [{ title: 'Interest', text: `${rs(used)} × ${rate}% × ${months}/12 = ${rs(interest(used))}` }],
      explanation: `Interest runs only on the ${rs(used)} actually overdrawn, for ${months} months: ${rs(interest(used))}.`,
      answer: interest(used),
      errors: [
        err(interest(limit), 'Charged interest on the whole limit.', 'The limit is only the most that may be drawn; interest runs on what is drawn.', true),
        err((used * rate) / 100, 'Charged a full year’s interest.', `The money was used for ${months} months.`),
        err(interest(limit - used), 'Charged interest on the unused part.', 'The unused part has not been borrowed.'),
        err((used * rate) / 1200, 'Charged one month’s interest.', `The money was used for ${months} months.`),
      ],
      format: RUPEES,
    });
  },
  (q) => {
    const used = rupeesIn(q.prompt.text)[1] ?? NaN;
    const months = Number(/for (\d+) months/.exec(q.prompt.text)?.[1]);
    let sum = 0;
    for (let m = 0; m < months; m++) sum += (used * percentIn(q.prompt.text)) / 12;
    return showsNear(q, sum);
  },
);

// ---------------------------------------------------------------- c6: the balance sheet

const CR: OptionFormat = { dp: 0, text: (n) => `${rs(n)} crore`, roundingNote: 'Amounts in the options are rounded to the nearest whole ₹ crore.' };
const cr = (n: number) => CR.text(n);

export const missingTemplate = figure(
  'missing-loans',
  'c6',
  'medium',
  (rng) => {
    const capital = rng.step(40, 120, 10);
    const reserves = rng.step(30, 100, 10);
    const deposits = rng.step(1200, 3000, 100);
    const borrowed = rng.step(50, 200, 10);
    const cash = rng.step(100, 260, 20);
    const securities = rng.step(300, 700, 50);
    const fixed = rng.step(20, 60, 10);
    const total = capital + reserves + deposits + borrowed;
    const answer = total - cash - securities - fixed;
    return numericMcq(rng, {
      prompt: rich(`These are the items in the balance sheet of ${rng.pick(['Godavari Bank', 'Palar Bank', 'Sutlej Bank', 'Mahanadi Bank'])}, except its loans and advances. What amount of loans and advances completes it?`, [
        table(['Item', '₹ crore'], [
          ['Share capital', rs(capital).slice(2)],
          ['Reserves and surplus', rs(reserves).slice(2)],
          ['Deposits', rs(deposits).slice(2)],
          ['Borrowings', rs(borrowed).slice(2)],
          ['Cash and balances with the RBI', rs(cash).slice(2)],
          ['Investments', rs(securities).slice(2)],
          ['Fixed assets', rs(fixed).slice(2)],
        ]),
      ]),
      conventions: ['Total assets = total of capital, reserves, deposits and borrowings. There are no other items.'],
      hints: ['The first four items are sources of funds; the last three are uses.'],
      working: [
        { title: 'Total of the liabilities side', text: `${capital} + ${reserves} + ${rs(deposits).slice(2)} + ${borrowed} = ${cr(total)}` },
        { title: 'Other assets', text: `${cash} + ${securities} + ${fixed} = ${cr(cash + securities + fixed)}` },
        { title: 'Loans and advances', text: `${cr(total)} − ${cr(cash + securities + fixed)} = ${cr(answer)}` },
      ],
      explanation: `Both sides must come to ${cr(total)}, so loans and advances are ${cr(answer)}.`,
      answer,
      errors: [
        err(answer - capital - reserves, 'Left capital and reserves out of the liabilities side.', 'The owners’ funds are also a source of what the bank has lent.', true),
        err(answer - 2 * borrowed, 'Treated borrowings as an asset.', 'Money borrowed has to be repaid, so it is on the liabilities side.'),
        err(answer + 2 * securities, 'Treated investments as a source of funds.', 'Investments are an asset: funds have been put into them.'),
        err(answer + fixed, 'Left out fixed assets.', 'Buildings and equipment also use up funds.'),
        err(total, 'Gave the total of the balance sheet.', 'The other assets must be taken away.'),
      ],
      format: CR,
    });
  },
  (q) => {
    const v = (q.prompt.tables?.[0]?.rows ?? []).map((r) => readNumber(r[1]));
    const loans = readNumber(q.options.find((o) => o.id === q.answer)?.text);
    const [c = NaN, r = NaN, d = NaN, b = NaN, ca = NaN, inv = NaN, fa = NaN] = v;
    return v.length === 7 && c + r + d + b === ca + inv + fa + loans;
  },
);

export const afterTemplate = figure(
  'after-loan',
  'c6',
  'complex',
  (rng) => {
    const total = rng.step(800, 3000, 100);
    const loan = rng.step(100, 400, 20);
    const drawn = rng.step(40, 90, 10);
    return numericMcq(rng, {
      prompt: rich(`A bank’s balance sheet total is ${cr(total)}. It grants a loan of ${cr(loan)} by crediting the borrower’s deposit account. After this, depositors draw out ${cr(drawn)} in cash. What is the balance sheet total now?`),
      conventions: ['Nothing else changes, and the borrower has not yet used the loan.'],
      hints: ['For each step ask what happens to assets and what happens to deposits.'],
      working: [
        { title: 'The loan', text: `Loans rise by ${cr(loan)} and deposits rise by ${cr(loan)}: total ${cr(total + loan)}` },
        { title: 'The withdrawal', text: `Cash falls by ${cr(drawn)} and deposits fall by ${cr(drawn)}: total ${cr(total + loan - drawn)}` },
      ],
      explanation: `Lending by crediting an account enlarges both sides; paying out cash shrinks both. The total is ${cr(total + loan - drawn)}.`,
      answer: total + loan - drawn,
      errors: [
        err(total - drawn, 'Thought that a loan only swaps one asset for another.', 'No cash went out with the loan: a new deposit was created, so both sides grew.', true),
        err(total + loan, 'Ignored the cash drawn out.', 'Paying cash reduces an asset and a liability.'),
        err(total + loan + drawn, 'Added the withdrawal.', 'Cash paid out leaves the bank.'),
        err(total - loan - drawn, 'Treated the loan as money lost.', 'A loan is an asset: the borrower has to repay it.'),
      ],
      format: CR,
    });
  },
  (q) => {
    const [total = NaN, loan = NaN, drawn = NaN] = rupeesIn(q.prompt.text);
    const assets = { cash: 0, loans: 0, rest: total };
    assets.loans += loan;
    assets.cash -= drawn;
    return shows(q, assets.cash + assets.loans + assets.rest);
  },
);
