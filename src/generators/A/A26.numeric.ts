/** A26 calculations: bad debts, the two provisions and their effect on profit and on debtors. */
import { toDecimals } from '@/engine/math/round';
import type { CommonError, EntryLine } from '@/content/types';
import { debtorsAtYearEnd } from '@/engine/accounting/doubtfulDebts';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { PRACTICE, line, rupees as Rs } from '../shared/accountsBody';
import { asMcq } from '../shared/mcqTwin';
import { err, PERCENT } from '../shared/objective';
import { crRow, drRow, figures, inText, pickCast, rowOf, topicKit, total, type Posed } from './A25.shared';
import { solvers } from './A26.check';

const { calc, typed, entry, format } = topicKit('A26', solvers);

// ---------------------------------------------------------------- labels and conventions

const DEBTORS = 'Sundry debtors';
const BAD = 'Bad debts';
const FURTHER = 'Further bad debts to be written off';
const OPENING = 'Provision for doubtful debts (opening)';
const KEEP = 'Provision for doubtful debts to be kept';
const KEEP_DISCOUNT = 'Provision for discount on debtors to be kept';
const CREDITORS = 'Sundry creditors';
const KEEP_CREDITORS = 'Provision for discount on creditors to be kept';

const BEFORE = 'Sundry debtors are shown before the further bad debts are written off.';
const AFTER = 'All bad debts have already been taken out of sundry debtors.';
const ALREADY = 'Bad debts in the trial balance have already been taken out of sundry debtors.';
const ON_REMAINING = 'The provision for doubtful debts is a percentage of the debtors that remain after bad debts.';
const ON_NET = 'The provision for discount is a percentage of debtors after bad debts and the provision for doubtful debts.';

const pct = (n: number) => `${n}%`;
const ofDebtors = (n: number) => `${n}% of debtors`;
const share = (n: number, rate: number) => (n * rate) / 100;

/** Debtors, further bad debts and a rate that leave whole rupees. */
function debtors(rng: Rng) {
  const furtherBad = rng.step(2000, 9000, 1000);
  const remaining = rng.step(60000, 240000, 10000);
  return { furtherBad, debtors: remaining + furtherBad, remaining, ratePct: rng.pick([4, 5, 8, 10]) };
}

const steps = {
  remaining: (all: number, bad: number): [string, string] => ['Remaining debtors', `${Rs(all)} − ${Rs(bad)} = ${Rs(all - bad)}`],
  provision: (rest: number, rate: number): [string, string] => ['Provision needed', `${Rs(rest)} × ${rate}% = ${Rs(share(rest, rate))}`],
};

// ---------------------------------------------------------------- c2 and c3

const insolvent = calc('insolvent-customer', 'c2', 'easy', (rng): Posed => {
  const { A, F } = pickCast(rng);
  const back = rng.step(2000, 8000, 1000);
  const owed = back + rng.step(10000, 60000, 1000);
  const paise = rng.pick([20, 25, 30, 35, 40, 60, 65, 70, 75]);
  const due = owed - back;
  const paid = share(due, paise);
  return {
    text: `${A} owed ${Rs(owed)} to ${F}. ${A} returned goods worth ${Rs(back)} and was then declared insolvent. ${F} received ${paise} paise in the rupee on the balance as a final payment. What amount is written off as a bad debt?`,
    conventions: ['No provision had been made against this debt.'],
    hints: ['Take off the goods returned first.', `If ${paise} paise in each rupee is received, how much of each rupee is lost?`],
    working: [['Balance due', `${Rs(owed)} − ${Rs(back)} = ${Rs(due)}`], ['Lost', `${Rs(due)} × ${100 - paise}% = ${Rs(due - paid)}`]],
    explanation: `${100 - paise} paise of every rupee of the ${Rs(due)} still due is lost, which is ${Rs(due - paid)}.`,
    answer: due - paid,
    errors: [
      err(paid, 'Gave the amount received.', `${paise} paise in the rupee is what came in; the rest is the bad debt.`, true),
      err(share(owed, 100 - paise), 'Left out the goods returned.', 'The return cut the debt before the insolvency, so it is not a loss from a bad debt.'),
      err(due, 'Wrote off the whole balance.', 'Part of the balance was received.'),
      err(owed - paid, 'Took the goods returned as part of the bad debt.', 'Goods that came back are a sales return and not a bad debt.'),
      err(share(due - back, 100 - paise), 'Took off the goods returned twice.', 'They reduce the balance once.'),
    ],
  };
});

const firstProvision = calc('first-provision', 'c3', 'easy', (rng): Posed => {
  const b = debtors(rng);
  const { F } = pickCast(rng);
  const x = debtorsAtYearEnd(b);
  return {
    text: `${F} makes a provision for doubtful debts for the first time. What is the amount of the provision?`,
    rows: [[DEBTORS, Rs(b.debtors)], [FURTHER, Rs(b.furtherBad)], [KEEP, ofDebtors(b.ratePct)]],
    conventions: [BEFORE, ON_REMAINING],
    hints: ['Can a debt already written off still be doubtful?'],
    working: [steps.remaining(b.debtors, b.furtherBad), steps.provision(x.remaining, b.ratePct)],
    explanation: `Bad debts are taken out first, so the provision is ${b.ratePct}% of ${Rs(x.remaining)}, which is ${Rs(x.provision)}.`,
    answer: x.provision,
    errors: [
      err(share(b.debtors, b.ratePct), 'Took the percentage on debtors before the bad debts.', 'A debt written off is no longer there to be doubtful.', true),
      err(share(b.debtors + b.furtherBad, b.ratePct), 'Added the bad debts to the debtors.', 'Writing off a debt makes debtors smaller.'),
      err(x.provision + b.furtherBad, 'Gave the bad debts and the provision together.', 'Only the provision is asked for; the bad debt is a separate loss.'),
      err(share(x.remaining - b.furtherBad, b.ratePct), 'Took the bad debts off twice.', 'They leave the debtors only once.'),
    ],
  };
});

const provisionRate = calc('provision-rate', 'c3', 'medium', (rng): Posed => {
  // Any two-decimal rate, so that the right option is no rounder than the others. Remaining debtors are in ten thousands.
  const hundredths = rng.step(312, 788, 1);
  const b = debtors(rng);
  const x = { remaining: b.remaining, provision: (b.remaining / 10000) * hundredths };
  const rate = `${toDecimals(hundredths / 100, 2)}%`;
  const { F } = pickCast(rng);
  return {
    text: `${F} fixes the amount of its provision for doubtful debts by looking at each customer. What percentage of the remaining debtors is this provision?`,
    rows: [[DEBTORS, Rs(b.debtors)], [FURTHER, Rs(b.furtherBad)], ['Provision for doubtful debts needed', Rs(x.provision)]],
    conventions: [BEFORE],
    hints: ['Find the debtors that remain after the bad debts.'],
    working: [steps.remaining(b.debtors, b.furtherBad), ['Rate', `${Rs(x.provision)} ÷ ${Rs(x.remaining)} × 100 = ${rate}`]],
    explanation: `${Rs(x.provision)} on the ${Rs(x.remaining)} that remains is ${rate}.`,
    answer: hundredths / 100,
    errors: [
      err((100 * x.provision) / b.debtors, 'Divided by the debtors before the bad debts.', 'The debts written off are no longer part of the debtors.', true),
      err((100 * x.provision) / (b.debtors + b.furtherBad), 'Added the bad debts to the debtors.', 'Writing off a debt makes debtors smaller.'),
      err((100 * x.provision) / (x.remaining - b.furtherBad), 'Took the bad debts off twice.', 'They leave the debtors only once.'),
      err((100 * x.provision) / (x.remaining - x.provision), 'Divided by the debtors after the provision.', 'The provision is measured on the debtors it is made for, before it is deducted.'),
      err((100 * (x.provision + b.furtherBad)) / b.debtors, 'Counted the bad debts as part of the provision.', 'A bad debt is a known loss and not a part of the provision.'),
      err((100 * (x.provision + b.furtherBad)) / x.remaining, 'Added the bad debts to the provision.', 'The provision is only the amount kept for doubtful debts.'),
    ],
  };
}, PERCENT);

// ---------------------------------------------------------------- c4: adjusting the provision

const increase = calc('provision-increase', 'c4', 'easy', (rng): Posed | null => {
  const { F } = pickCast(rng);
  const all = rng.step(60000, 240000, 10000);
  const ratePct = rng.pick([4, 5, 8, 10]);
  const opening = rng.step(1000, 12000, 500);
  const x = debtorsAtYearEnd({ debtors: all, ratePct, opening });
  if (x.change < 500) return null;
  return {
    text: `What amount is debited to the Profit and Loss Account of ${F} to bring the provision for doubtful debts to the level it needs?`,
    rows: [[DEBTORS, Rs(all)], [OPENING, Rs(opening)], [KEEP, ofDebtors(ratePct)]],
    conventions: [AFTER],
    hints: ['Some provision is already there from last year.'],
    working: [steps.provision(all, ratePct), ['Increase', `${Rs(x.provision)} − ${Rs(opening)} = ${Rs(x.change)}`]],
    explanation: `${Rs(x.provision)} is needed and ${Rs(opening)} is already there, so only the increase of ${Rs(x.change)} is charged.`,
    answer: x.change,
    errors: [
      err(x.provision, 'Charged the whole provision again.', 'The opening balance was charged in earlier years; only the increase is needed now.', true),
      err(x.provision + opening, 'Added the opening provision.', 'The opening provision reduces what has to be charged.'),
      err(opening, 'Gave the opening provision.', 'That amount was charged in an earlier year.'),
      err(share(all - opening, ratePct) - opening, 'Took the opening provision off the debtors before using the rate.', 'The percentage is on debtors in full; the opening balance is compared with the provision needed.'),
    ],
  };
});

const decrease = calc('provision-decrease', 'c4', 'medium', (rng): Posed | null => {
  const b = debtors(rng);
  const { F } = pickCast(rng);
  const opening = share(b.remaining, b.ratePct) + rng.step(800, 6000, 400);
  const x = debtorsAtYearEnd({ ...b, opening });
  const back = -x.change;
  return {
    text: `${F} charges bad debts straight to the Profit and Loss Account. What amount of its provision for doubtful debts is no longer needed and is credited to the Profit and Loss Account?`,
    rows: [[DEBTORS, Rs(b.debtors)], [FURTHER, Rs(b.furtherBad)], [OPENING, Rs(opening)], [KEEP, ofDebtors(b.ratePct)]],
    conventions: [BEFORE, ON_REMAINING],
    hints: ['Find the provision needed now, on the remaining debtors.', 'Compare it with the opening balance.'],
    working: [steps.remaining(b.debtors, b.furtherBad), steps.provision(x.remaining, b.ratePct), ['No longer needed', `${Rs(opening)} − ${Rs(x.provision)} = ${Rs(back)}`]],
    explanation: `The opening provision of ${Rs(opening)} is more than the ${Rs(x.provision)} needed, so ${Rs(back)} goes back to profit.`,
    answer: back,
    errors: [
      err(opening - share(b.debtors, b.ratePct), 'Took the percentage on debtors before the bad debts.', 'The debts written off need no provision.', true),
      err(opening - share(b.debtors + b.furtherBad, b.ratePct), 'Added the bad debts to the debtors.', 'Writing off a debt makes debtors smaller.'),
      err(back + share(b.furtherBad, b.ratePct), 'Took the bad debts off debtors twice.', 'They leave the debtors only once.'),
      err(x.provision, 'Gave the new provision.', 'The new provision stays in the books; only the excess is credited.'),
      err(opening, 'Credited the whole opening provision.', 'Part of it is still needed.'),
      err(back + b.furtherBad, 'Added the further bad debts.', 'Bad debts are charged to the Profit and Loss Account separately.'),
      err(opening + x.provision, 'Added the two provisions.', 'The fall is the difference between them.'),
    ],
  };
});

function chargePose(rng: Rng): Posed | null {
  const b = debtors(rng);
  const { F } = pickCast(rng);
  const badInBooks = rng.step(1500, 9000, 500);
  const opening = rng.step(1000, 9000, 500);
  const x = debtorsAtYearEnd({ ...b, badInBooks, opening });
  if (x.charge < 2000) return null;
  return {
    text: `What is the net amount charged to the Profit and Loss Account of ${F} for bad debts and the provision for doubtful debts?`,
    rows: [[DEBTORS, Rs(b.debtors)], [BAD, Rs(badInBooks)], [OPENING, Rs(opening)], [FURTHER, Rs(b.furtherBad)], [KEEP, ofDebtors(b.ratePct)]],
    conventions: [BEFORE, ALREADY, ON_REMAINING],
    hints: ['Find the provision needed on the remaining debtors.', 'All bad debts + provision needed − opening provision.'],
    working: [
      steps.remaining(b.debtors, b.furtherBad),
      steps.provision(x.remaining, b.ratePct),
      ['Net charge', `${Rs(badInBooks)} + ${Rs(b.furtherBad)} + ${Rs(x.provision)} − ${Rs(opening)} = ${Rs(x.charge)}`],
    ],
    explanation: `Bad debts of ${Rs(badInBooks + b.furtherBad)} and a provision of ${Rs(x.provision)} have to be met. The opening provision covers ${Rs(opening)}, so ${Rs(x.charge)} is charged.`,
    answer: x.charge,
    errors: [
      err(x.charge + opening, 'Forgot the opening provision.', 'The provision brought forward was charged in earlier years and covers part of this need.', true),
      err(x.charge + share(b.furtherBad, b.ratePct), 'Took the percentage on debtors before the further bad debts.', 'The provision is made on the debtors that remain.'),
      err(x.charge - badInBooks, 'Left out the bad debts in the trial balance.', 'They are a loss of this year, though already taken out of debtors.'),
      err(x.charge - b.furtherBad, 'Left out the further bad debts.', 'They too are a loss of this year.'),
      err(x.charge + 2 * opening, 'Added the opening provision.', 'It reduces the charge.'),
    ],
  };
}

const netCharge = typed('net-charge', 'c4', 'medium', 3, chargePose);

const openingProvision = calc('opening-provision', 'c4', 'complex', (rng): Posed | null => {
  const b = debtors(rng);
  const { F } = pickCast(rng);
  const badInBooks = rng.step(1500, 9000, 500);
  const opening = rng.step(2500, 9000, 500);
  const x = debtorsAtYearEnd({ ...b, badInBooks, opening });
  if (x.charge < 2000) return null;
  return {
    text: `The opening balance of the provision for doubtful debts of ${F} cannot be read. Find it from these figures.`,
    rows: [[DEBTORS, Rs(b.debtors)], [BAD, Rs(badInBooks)], [FURTHER, Rs(b.furtherBad)], [KEEP, ofDebtors(b.ratePct)], ['Net charge to the Profit and Loss Account', Rs(x.charge)]],
    conventions: [BEFORE, ALREADY, ON_REMAINING, 'The net charge covers all bad debts and the change in the provision.'],
    hints: ['Net charge = all bad debts + provision needed − opening provision.'],
    working: [
      ['Provision needed', `(${Rs(b.debtors)} − ${Rs(b.furtherBad)}) × ${b.ratePct}% = ${Rs(x.provision)}`],
      ['Total to be met', `${Rs(badInBooks)} + ${Rs(b.furtherBad)} + ${Rs(x.provision)} = ${Rs(x.charge + opening)}`],
      ['Opening provision', `${Rs(x.charge + opening)} − ${Rs(x.charge)} = ${Rs(opening)}`],
    ],
    explanation: `Of the ${Rs(x.charge + opening)} to be met, profit bore ${Rs(x.charge)}; the opening provision must have covered the other ${Rs(opening)}.`,
    answer: opening,
    errors: [
      err(opening + share(b.furtherBad, b.ratePct), 'Took the percentage on debtors before the further bad debts.', 'The provision is made on the debtors that remain.', true),
      err(opening - badInBooks, 'Left out the bad debts in the trial balance.', 'The net charge covers them too.'),
      err(opening - b.furtherBad, 'Left out the further bad debts.', 'The net charge covers them too.'),
      err(x.charge + opening, 'Gave the total to be met.', 'Take off the part that was charged to profit.'),
      err(x.provision, 'Gave the closing provision.', 'The question asks for the balance at the start.'),
      err(x.charge, 'Gave the net charge.', 'The opening provision is the part that profit did not have to bear.'),
    ],
  };
});

const secondYear = calc('second-year-charge', 'c4', 'complex', (rng): Posed | null => {
  const { F } = pickCast(rng);
  const first = rng.step(80000, 160000, 10000);
  const second = first + rng.pick([20000, 30000, 40000, 50000, 60000]);
  const ratePct = rng.pick([4, 5, 8, 10]);
  const bad1 = rng.step(1500, 5000, 500);
  const bad2 = rng.step(2000, 6000, 500);
  const opening = rng.step(1000, 3000, 500);
  const rise = share(second - first, ratePct);
  const closing = share(second, ratePct);
  if (bad1 === bad2) return null;
  return {
    text: `${F} keeps a provision for doubtful debts at the same rate every year. What is the net charge to the Profit and Loss Account of the **second** year for bad debts and the provision?`,
    rows: [
      ['Provision at the start of the first year', Rs(opening)],
      ['Bad debts of the first year', Rs(bad1)],
      ['Debtors at the end of the first year', Rs(first)],
      ['Bad debts of the second year', Rs(bad2)],
      ['Debtors at the end of the second year', Rs(second)],
      [KEEP, ofDebtors(ratePct)],
    ],
    conventions: ['Debtors at each year end are shown after the bad debts of that year.'],
    hints: ['The second year opens with the provision made at the end of the first.', 'Only the rise in the provision is charged, with the bad debts of the year.'],
    working: [
      ['End of first year', `${Rs(first)} × ${ratePct}% = ${Rs(share(first, ratePct))}`],
      ['End of second year', `${Rs(second)} × ${ratePct}% = ${Rs(closing)}`],
      ['Net charge', `${Rs(bad2)} + ${Rs(closing)} − ${Rs(share(first, ratePct))} = ${Rs(bad2 + rise)}`],
    ],
    explanation: `The provision rises by ${Rs(rise)} in the second year. With bad debts of ${Rs(bad2)}, the charge is ${Rs(bad2 + rise)}.`,
    answer: bad2 + rise,
    errors: [
      err(bad2 + closing - opening, 'Used the provision at the start of the first year.', 'By the second year the balance brought forward is the one made at the end of the first.', true),
      err(bad2 + closing, 'Charged the whole closing provision.', 'The provision brought forward from the first year covers part of it.'),
      err(bad1 + bad2 + rise, 'Included the bad debts of the first year.', 'Those were charged in the first year.'),
      err(bad1 + rise, 'Used the bad debts of the first year.', 'The charge is for the second year.'),
      err(bad2 - rise, 'Treated the rise in the provision as a gain.', 'A higher provision is a further charge.'),
    ],
  };
});

// ---------------------------------------------------------------- c5: provision for discount

function discountPose(rng: Rng): Posed {
  const b = { ...debtors(rng), discountPct: rng.pick([2, 3, 5]) };
  const { F } = pickCast(rng);
  const x = debtorsAtYearEnd(b);
  const { discountPct: d, ratePct: r } = b;
  return {
    text: `${F} keeps both provisions on its debtors. What is the amount of the provision for **discount** on debtors?`,
    rows: [[DEBTORS, Rs(b.debtors)], [FURTHER, Rs(b.furtherBad)], [KEEP, ofDebtors(r)], [KEEP_DISCOUNT, pct(d)]],
    conventions: [BEFORE, ON_REMAINING, ON_NET],
    hints: ['Which customers will pay in time to earn a discount?', 'Take off the bad debts and the doubtful debts first.'],
    working: [
      steps.remaining(b.debtors, b.furtherBad),
      steps.provision(x.remaining, r),
      ['Provision for discount', `(${Rs(x.remaining)} − ${Rs(x.provision)}) × ${d}% = ${Rs(x.discountProvision)}`],
    ],
    explanation: `Only debtors expected to pay can earn a discount. They are ${Rs(x.remaining - x.provision)}, and ${d}% of that is ${Rs(x.discountProvision)}.`,
    answer: x.discountProvision,
    errors: [
      err(share(x.remaining, d), 'Did not take off the provision for doubtful debts.', 'A customer who may not pay at all will not earn a discount for paying early.', true),
      err(share(b.debtors, d), 'Used the debtors as they stand in the trial balance.', 'Bad and doubtful debts come off first.'),
      err(share(b.debtors - share(b.debtors, r), d), 'Did not take off the further bad debts.', 'A debt written off can earn no discount.'),
      err(share(x.remaining - b.furtherBad - x.provision, d), 'Took off the further bad debts twice.', 'They are deducted once, before the provision for doubtful debts is worked out.'),
      err(share(x.provision, d), 'Took the percentage on the provision for doubtful debts.', 'The discount is expected on the debts that will be paid.'),
    ],
  };
}

const discountProvision = typed('discount-provision', 'c5', 'medium', 3, discountPose);

const bothProvisions = calc('both-provisions', 'c5', 'complex', (rng): Posed => {
  const b = { ...debtors(rng), ratePct: rng.pick([5, 8, 10]), discountPct: rng.pick([2, 3, 5]) };
  const { F } = pickCast(rng);
  const x = debtorsAtYearEnd(b);
  const { ratePct: r, discountPct: d } = b;
  return {
    text: `What is the total of the two provisions that ${F} deducts from its remaining debtors in the Balance Sheet?`,
    rows: [[DEBTORS, Rs(b.debtors)], [FURTHER, Rs(b.furtherBad)], [KEEP, ofDebtors(r)], [KEEP_DISCOUNT, pct(d)]],
    conventions: [BEFORE, ON_REMAINING, ON_NET],
    hints: ['The two percentages are not on the same amount.'],
    working: [
      ['Doubtful debts', `${Rs(x.remaining)} × ${r}% = ${Rs(x.provision)}`],
      ['Discount', `(${Rs(x.remaining)} − ${Rs(x.provision)}) × ${d}% = ${Rs(x.discountProvision)}`],
      ['Total', `${Rs(x.provision)} + ${Rs(x.discountProvision)} = ${Rs(x.provision + x.discountProvision)}`],
    ],
    explanation: `The provision for doubtful debts is ${Rs(x.provision)}. The provision for discount is on what is left after it, ${Rs(x.discountProvision)}. Together they are ${Rs(x.provision + x.discountProvision)}.`,
    answer: x.provision + x.discountProvision,
    errors: [
      err(share(x.remaining, r + d), `Added the rates and took ${r + d}% of the remaining debtors.`, 'The provision for discount is on debtors after the provision for doubtful debts.', true),
      err(share(b.debtors, r) + share(b.debtors - share(b.debtors, r), d), 'Worked both provisions on debtors before the bad debts.', 'The further bad debts come off first.'),
      err(x.provision, 'Left out the provision for discount.', 'Both provisions are deducted.'),
      err(x.provision - x.discountProvision, 'Took one provision from the other.', 'Both reduce the debtors, so they are added.'),
      err(x.provision + x.discountProvision + b.furtherBad, 'Included the further bad debts.', 'Bad debts are written off the debtors; they are not a provision.'),
    ],
  };
});

const creditorsShown = calc('creditors-after-discount', 'c5', 'medium', (rng): Posed => {
  const { F } = pickCast(rng);
  const owed = rng.step(40000, 180000, 5000);
  const all = rng.step(60000, 240000, 10000);
  const [ratePct, d] = [rng.pick([5, 8, 10]), rng.pick([2, 3, 4])];
  const off = share(owed, d);
  return {
    text: `${F} expects to earn cash discount by paying its suppliers in time. At what amount does its Balance Sheet show sundry creditors?`,
    rows: [[DEBTORS, Rs(all)], [KEEP, ofDebtors(ratePct)], [CREDITORS, Rs(owed)], [KEEP_CREDITORS, `${d}% of creditors`]],
    conventions: ['All bad debts have already been taken out of sundry debtors.'],
    hints: ['Will the business pay its suppliers more or less than it owes?', 'Which of these provisions belongs to creditors?'],
    working: [
      ['Provision for discount on creditors', `${Rs(owed)} × ${d}% = ${Rs(off)}`],
      ['Creditors shown', `${Rs(owed)} − ${Rs(off)} = ${Rs(owed - off)}`],
    ],
    explanation: `The discount expected from suppliers, ${Rs(off)}, lowers what will be paid to them, so it is deducted from creditors. The same amount is a gain in the Profit and Loss Account.`,
    answer: owed - off,
    errors: [
      err(owed + off, 'Added the provision to creditors.', 'The discount will be received, so less will be paid; it reduces what is owed.', true),
      err(owed - share(owed, ratePct), `Took ${ratePct}% off creditors.`, 'That is the rate for doubtful debts, which is about customers who may not pay.'),
      err(share(owed - share(owed, ratePct), 100 - d), 'Also took a provision for doubtful debts off creditors.', 'That provision is deducted from debtors. Nothing owed to suppliers is doubtful in this way.'),
      err(owed + share(owed, ratePct), `Added ${ratePct}% to creditors.`, 'That rate belongs to debtors, and a provision for discount reduces creditors.'),
    ],
  };
});

// ---------------------------------------------------------------- c6 and c7

const recoveryEffect = calc('recovery-net-effect', 'c6', 'medium', (rng): Posed | null => {
  const { F } = pickCast(rng);
  const all = rng.step(60000, 200000, 10000);
  const ratePct = rng.pick([4, 5, 10]);
  const badInBooks = rng.step(3000, 9000, 500);
  const recovered = rng.step(1000, 4000, 500);
  const opening = rng.step(1000, 6000, 500);
  const x = debtorsAtYearEnd({ debtors: all, ratePct, badInBooks, opening });
  const net = x.charge - recovered;
  if (net < 1500 || x.change < 500) return null;
  return {
    text: `By how much do these items, taken together, reduce the net profit of ${F}?`,
    rows: [[DEBTORS, Rs(all)], [BAD, Rs(badInBooks)], ['Received from a customer written off last year', Rs(recovered)], [OPENING, Rs(opening)], [KEEP, ofDebtors(ratePct)]],
    conventions: [ALREADY, 'The amount received has been credited to Bad Debts Recovered Account, not to a customer.'],
    hints: ['Bad debts and an increase in the provision reduce profit.', 'What does a recovery do to profit?'],
    working: [
      steps.provision(all, ratePct),
      ['Increase in provision', `${Rs(x.provision)} − ${Rs(opening)} = ${Rs(x.change)}`],
      ['Net effect', `${Rs(badInBooks)} + ${Rs(x.change)} − ${Rs(recovered)} = ${Rs(net)}`],
    ],
    explanation: `Bad debts and the increase in the provision take ${Rs(x.charge)} from profit, and the recovery gives back ${Rs(recovered)}.`,
    answer: net,
    errors: [
      err(x.charge, 'Left out the bad debt recovered.', 'The debt was written off last year, so the money received now is a gain of this year.', true),
      err(x.charge + recovered, 'Treated the recovery as a loss.', 'Money received for a debt already written off adds to profit.'),
      err(net - share(recovered, ratePct), 'Took the recovery off sundry debtors.', 'The customer was removed from debtors last year, so debtors do not change.'),
      err(net + opening, 'Charged the whole provision again.', 'Only the increase in the provision is charged.'),
    ],
  };
});

const netDebtors = calc('net-debtors', 'c7', 'easy', (rng): Posed | null => {
  const { F } = pickCast(rng);
  const all = rng.step(60000, 240000, 5000);
  const ratePct = rng.pick([4, 5, 8, 10]);
  const provision = share(all, ratePct);
  const opening = Math.round((provision * rng.pick([0.5, 0.6, 1.4, 1.5])) / 100) * 100;
  return {
    text: `At what net figure do sundry debtors appear in the Balance Sheet of ${F}?`,
    rows: [[DEBTORS, Rs(all)], [OPENING, Rs(opening)], [KEEP, ofDebtors(ratePct)]],
    conventions: [AFTER, 'No provision is made for discount.'],
    hints: ['Which provision stands in the books at the year end: the old one or the new one?'],
    working: [steps.provision(all, ratePct), ['Net debtors', `${Rs(all)} − ${Rs(provision)} = ${Rs(all - provision)}`]],
    explanation: `The closing provision of ${Rs(provision)} is deducted from debtors, which gives ${Rs(all - provision)}.`,
    answer: all - provision,
    errors: [
      err(all - opening, 'Deducted the opening provision.', 'By the year end the balance has been brought to the new level.', true),
      err(all - opening - provision, 'Deducted both the opening and the closing provision.', 'The closing provision includes what was brought forward.'),
      err(all + provision, 'Added the provision to debtors.', 'The provision is the part that may not be collected, so it is deducted.'),
      err(all, 'Showed debtors in full.', 'The provision is deducted to show what is likely to be collected.'),
    ],
  };
});

const profitAfter = calc('profit-after-adjustments', 'c7', 'complex', (rng): Posed | null => {
  const b = { ...debtors(rng), ratePct: rng.pick([5, 10]) };
  const { F } = pickCast(rng);
  const before = rng.step(90000, 200000, 5000);
  const opening = rng.step(2000, 5000, 500);
  const recovered = rng.step(1500, 5000, 500);
  const x = debtorsAtYearEnd({ ...b, opening });
  if (x.change < 500) return null;
  const answer = before - x.charge + recovered;
  return {
    text: `What is the net profit of ${F} after the adjustments below?`,
    rows: [['Net profit before these adjustments', Rs(before)], [DEBTORS, Rs(b.debtors)], [OPENING, Rs(opening)], [FURTHER, Rs(b.furtherBad)], [KEEP, ofDebtors(b.ratePct)], ['Bad debts recovered, not yet recorded', Rs(recovered)]],
    conventions: [BEFORE, ON_REMAINING],
    hints: ['Find the increase in the provision first.', 'Losses are deducted; a recovery is added.'],
    working: [
      ['Provision needed', `(${Rs(b.debtors)} − ${Rs(b.furtherBad)}) × ${b.ratePct}% = ${Rs(x.provision)}`],
      ['Increase', `${Rs(x.provision)} − ${Rs(opening)} = ${Rs(x.change)}`],
      ['Net profit', `${Rs(before)} − ${Rs(b.furtherBad)} − ${Rs(x.change)} + ${Rs(recovered)} = ${Rs(answer)}`],
    ],
    explanation: `The further bad debts and the increase in the provision take ${Rs(x.charge)} from profit, and the recovery adds ${Rs(recovered)}.`,
    answer,
    errors: [
      err(answer - opening, 'Charged the whole provision.', 'The opening provision was charged in earlier years, so only the increase counts.', true),
      err(answer - 2 * recovered, 'Deducted the bad debts recovered.', 'A recovery is a gain.'),
      err(answer + b.furtherBad, 'Left out the further bad debts.', 'They are a loss of the year as well as a cut in debtors.'),
      err(answer - recovered, 'Left out the recovery.', 'Money received for a debt written off earlier adds to profit.'),
      err(answer + 2 * x.change, 'Added the increase in the provision.', 'A higher provision reduces profit.'),
    ],
  };
});

// ---------------------------------------------------------------- journal entries

const P_AND_L = 'Profit and Loss A/c';
const PROVISION = 'Provision for Doubtful Debts A/c';
const RECOVERED = 'Bad Debts Recovered A/c';
const BAD_AC = 'Bad Debts A/c';
const BANK = 'Bank A/c';
const two = (dr: string, cr: string, n: number): EntryLine[] => [line(dr, 'dr', n), line(cr, 'cr', n)];

const entrySettlement = entry('entry-final-payment', 'c2', 'medium', 3, (rng) => {
  const { A, F } = pickCast(rng);
  const owed = rng.step(10000, 60000, 1000);
  const paise = rng.pick([25, 30, 40, 60, 70, 75]);
  const paid = share(owed, paise);
  const lost = owed - paid;
  const customer = `${A} A/c`;
  const answer = [line(BANK, 'dr', paid), line(BAD_AC, 'dr', lost), line(customer, 'cr', owed)];
  return {
    text: `${A}, who owes ${Rs(owed)}, is insolvent. ${F} receives ${paise} paise in the rupee by cheque as a final payment and banks it. Pass one entry in the books of ${F} for the receipt and the loss.`,
    conventions: ['Amounts are in whole rupees.', 'No provision had been made against this debt.'],
    hints: ['The whole balance of the customer must go.', 'It goes partly into the bank and partly as a loss.'],
    working: [['Received', `${Rs(owed)} × ${paise}% = ${Rs(paid)}`], ['Bad debt', `${Rs(owed)} − ${Rs(paid)} = ${Rs(lost)}`]],
    explanation: `Nothing more will come, so the customer’s account is closed: ${Rs(paid)} into the bank and ${Rs(lost)} as a bad debt.`,
    answer,
    narration: 'Being the final payment received and the balance written off.',
    distractors: [PROVISION, P_AND_L, RECOVERED],
    errors: [
      err(two(BANK, customer, paid), 'Recorded the money and left the loss out.', 'The customer’s account would still show a balance that will never be paid.', true),
      err([line(BANK, 'dr', lost), line(BAD_AC, 'dr', paid), line(customer, 'cr', owed)], 'Changed round the receipt and the loss.', `${paise} paise in the rupee is the part received.`),
      err([line(BANK, 'dr', paid), line(PROVISION, 'dr', lost), line(customer, 'cr', owed)], 'Used a provision that does not exist.', 'No provision had been made, so the loss goes to Bad Debts Account.'),
    ],
  };
}, (q) => {
  const [owed = NaN, paise = NaN] = figures(q.prompt.text);
  const who = /^(\w+), who owes/.exec(q.prompt.text)?.[1] ?? '';
  return [line(BANK, 'dr', (owed * paise) / 100), line(BAD_AC, 'dr', (owed * (100 - paise)) / 100), line(`${who} A/c`, 'cr', owed)];
});

const entryRecovery = entry('entry-recovery', 'c6', 'easy', 2, (rng) => {
  const { A, F } = pickCast(rng);
  const n = rng.step(1500, 20000, 500);
  const customer = `${A} A/c`;
  return {
    text: `Last year ${F} wrote off the whole balance of ${A} as a bad debt. This year ${A} pays ${Rs(n)} by cheque, which is banked. Pass the entry in the books of ${F}.`,
    conventions: ['Amounts are in whole rupees.'],
    hints: [`Does ${A} still have a balance in the books?`],
    working: [['Entry', `${BANK} Dr ${Rs(n)}; ${RECOVERED} Cr ${Rs(n)}`]],
    explanation: `${A}’s account was closed last year, so the receipt is a gain, credited to ${RECOVERED}.`,
    answer: two(BANK, RECOVERED, n),
    narration: 'Being the recovery of a debt written off last year.',
    distractors: [customer, BAD_AC, PROVISION],
    errors: [
      err(two(BANK, customer, n), 'Credited the customer.', 'The balance was written off last year, so a credit would show money owed to the customer.', true),
      err(two(RECOVERED, BANK, n), 'Reversed the entry.', 'Money comes in, so the bank is debited.'),
      err(two(BANK, PROVISION, n), 'Credited the provision.', 'A recovery is a gain of the year and is shown by itself.'),
    ],
  };
}, (q) => two(BANK, RECOVERED, inText(q, /pays ₹ ([\d,]+)/)));

const entryAdjust = entry('entry-provision-change', 'c4', 'medium', 3, (rng) => {
  const { F } = pickCast(rng);
  const all = rng.step(60000, 200000, 10000);
  const rate = rng.pick([4, 5, 10]);
  const provision = share(all, rate);
  const gap = rng.step(500, 2500, 500);
  const up = rng.bool() && provision > gap;
  const opening = up ? provision - gap : provision + gap;
  const answer = up ? two(P_AND_L, PROVISION, gap) : two(PROVISION, P_AND_L, gap);
  return {
    text: `Pass the entry that brings the provision for doubtful debts of ${F} to the level needed at the year end.`,
    rows: [[DEBTORS, Rs(all)], [OPENING, Rs(opening)], [KEEP, ofDebtors(rate)]],
    conventions: [AFTER, 'Bad debts of the year have been charged straight to the Profit and Loss Account.', 'Amounts are in whole rupees.'],
    hints: ['Find the provision needed and compare it with the opening balance.'],
    working: [steps.provision(all, rate), [up ? 'Increase' : 'Decrease', `${Rs(Math.max(provision, opening))} − ${Rs(Math.min(provision, opening))} = ${Rs(gap)}`]],
    explanation: up
      ? `The provision has to rise by ${Rs(gap)}: profit is charged and the provision is credited.`
      : `The provision can fall by ${Rs(gap)}: the provision is debited and profit is credited.`,
    answer,
    narration: up ? 'Being the increase in the provision for doubtful debts.' : 'Being the provision no longer needed, taken back to profit.',
    distractors: [BAD_AC, 'Sundry Debtors A/c', RECOVERED],
    errors: [
      err(up ? two(P_AND_L, PROVISION, provision) : two(P_AND_L, PROVISION, gap), up ? 'Charged the whole provision.' : 'Treated a fall in the provision as a charge.', up ? 'Part of it is there already; only the increase is charged.' : 'The opening balance is more than is needed, so profit gets the excess back.', true),
      err(up ? two(PROVISION, P_AND_L, gap) : two(PROVISION, P_AND_L, opening), up ? 'Reversed the entry.' : 'Took back the whole opening provision.', up ? 'An increase is a charge on profit and a credit to the provision.' : 'Part of it is still needed.'),
      err(two(P_AND_L, 'Sundry Debtors A/c', gap), 'Credited the debtors.', 'No customer’s balance is written off by a provision; it has its own account.'),
    ],
  };
}, (q) => {
  const change = (rowOf(q, DEBTORS) * rowOf(q, KEEP)) / 100 - rowOf(q, OPENING);
  return change > 0 ? two(P_AND_L, PROVISION, change) : two(PROVISION, P_AND_L, -change);
});

// ---------------------------------------------------------------- the provision account

const TO_BAD = 'To Bad Debts A/c';
const TO_PL = 'To Profit and Loss A/c';
const BY_PL = 'By Profit and Loss A/c';
const TO_CD = 'To Balance c/d';
const BY_BD = 'By Balance b/d';
const TITLE = 'Provision for Doubtful Debts Account';
const formErrors = (key: string, mistake: string, why: string): CommonError<string>[] => [{ value: key, mistake, why, key: true }];

const formatDirect = format('format-provision-account', 'c4', 'medium', 4, (rng) => {
  const { F } = pickCast(rng);
  const all = rng.step(60000, 200000, 10000);
  const rate = rng.pick([4, 5, 10]);
  const provision = share(all, rate);
  const gap = rng.step(500, 2500, 500);
  const up = rng.bool() && provision > gap;
  const opening = up ? provision - gap : provision + gap;
  return {
    text: `Prepare the Provision for Doubtful Debts Account of ${F} for the year.`,
    rows: [[DEBTORS, Rs(all)], [OPENING, Rs(opening)], [KEEP, ofDebtors(rate)]],
    conventions: [AFTER, 'Bad debts are charged straight to the Profit and Loss Account, not to the provision.', 'Amounts are in whole rupees.', PRACTICE],
    hints: ['Enter the opening balance and the closing balance first.', 'The Profit and Loss Account supplies or takes the difference.'],
    working: [steps.provision(all, rate), ['Difference', `${Rs(gap)} ${up ? 'charged to' : 'credited to'} the Profit and Loss Account`]],
    explanation: `The provision opens at ${Rs(opening)} and must close at ${Rs(provision)}. The difference of ${Rs(gap)} ${up ? 'comes from' : 'goes back to'} the Profit and Loss Account.`,
    title: TITLE,
    answer: [...(up ? [] : [drRow(TO_PL, gap)]), drRow(TO_CD, provision), crRow(BY_BD, opening), ...(up ? [crRow(BY_PL, gap)] : []), total(Math.max(opening, provision))],
    distractors: [TO_BAD, TO_PL, BY_PL, 'By Sundry Debtors A/c'],
    errors: formErrors(up ? BY_PL : TO_PL, 'Entered the full provision and not the difference.', 'The closing balance is fixed first; the figure from the Profit and Loss Account is what makes the two sides agree.'),
  };
}, (q) => {
  const opening = rowOf(q, OPENING);
  const closing = (rowOf(q, DEBTORS) * rowOf(q, KEEP)) / 100;
  const side = closing > opening ? [crRow(BY_PL, closing - opening)] : [drRow(TO_PL, opening - closing)];
  return [drRow(TO_CD, closing), crRow(BY_BD, opening), ...side, total(Math.max(opening, closing))];
}, 2);

const formatThrough = format('format-provision-with-bad-debts', 'c4', 'complex', 5, (rng) => {
  const b = debtors(rng);
  const { F } = pickCast(rng);
  const badInBooks = rng.step(1500, 6000, 500);
  const opening = rng.step(2000, 9000, 500);
  const x = debtorsAtYearEnd({ ...b, badInBooks, opening });
  if (x.charge < 1000) return null;
  const bad = badInBooks + b.furtherBad;
  return {
    text: `${F} charges all bad debts to the provision. Prepare its Provision for Doubtful Debts Account for the year.`,
    rows: [[DEBTORS, Rs(b.debtors)], [BAD, Rs(badInBooks)], [OPENING, Rs(opening)], [FURTHER, Rs(b.furtherBad)], [KEEP, ofDebtors(b.ratePct)]],
    conventions: [BEFORE, ALREADY, ON_REMAINING, 'Show all bad debts of the year in one figure.', 'Amounts are in whole rupees.', PRACTICE],
    hints: ['The provision meets all the bad debts of the year.', 'It must still close at the level needed.'],
    working: [['Bad debts', `${Rs(badInBooks)} + ${Rs(b.furtherBad)} = ${Rs(bad)}`], steps.provision(x.remaining, b.ratePct), ['From profit', `${Rs(bad)} + ${Rs(x.provision)} − ${Rs(opening)} = ${Rs(x.charge)}`]],
    explanation: `The provision pays for bad debts of ${Rs(bad)} and must close at ${Rs(x.provision)}. It opened with ${Rs(opening)}, so profit supplies ${Rs(x.charge)}.`,
    title: TITLE,
    answer: [drRow(TO_BAD, bad), drRow(TO_CD, x.provision), crRow(BY_BD, opening), crRow(BY_PL, x.charge), total(bad + x.provision)],
    distractors: [TO_PL, 'By Bad Debts A/c', 'To Sundry Debtors A/c'],
    errors: formErrors(TO_BAD, 'Left out one part of the bad debts.', 'The bad debts in the trial balance and the further bad debts are both met from the provision.'),
  };
}, (q) => {
  const bad = rowOf(q, BAD) + rowOf(q, FURTHER);
  const closing = ((rowOf(q, DEBTORS) - rowOf(q, FURTHER)) * rowOf(q, KEEP)) / 100;
  const opening = rowOf(q, OPENING);
  return [drRow(TO_BAD, bad), drRow(TO_CD, closing), crRow(BY_BD, opening), crRow(BY_PL, bad + closing - opening), total(bad + closing)];
}, 2);

export const numericTemplates: Template[] = [
  insolvent, firstProvision, provisionRate,
  increase, decrease, netCharge, asMcq(netCharge), openingProvision, secondYear,
  discountProvision, asMcq(discountProvision), bothProvisions, creditorsShown,
  recoveryEffect, netDebtors, profitAfter,
  entrySettlement, entryRecovery, entryAdjust, formatDirect, formatThrough,
] as Template[];
