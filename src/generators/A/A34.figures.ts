/**
 * A34 figure templates: provisions with a balance brought forward, provisions by age and by name, discounts expected
 * on both sides, recoveries, missing figures, and the effect on profit and on the balance sheet.
 */
import { table } from '@/content/rich';
import { debtorsAtYearEnd } from '@/engine/accounting/doubtfulDebts';
import type { Template } from '../api';
import { RUPEES, amounts, computedTextTemplate, err, figureTemplate, percents, readNumber, rupees as r, val } from '../C/costing.shared';
import { list, pickPeople, pickPerson, pickTrader, twoMarks, whole } from './A29.shared';

const THROUGH = 'Bad debts are charged to the Provision for Doubtful Debts Account.';
const pct = (x: number, rate: number) => (x * rate) / 100;

// ---------------------------------------------------------------- c1: the provision account

const byAge = figureTemplate({
  id: 'A34.provision-by-age',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [a, b, c] = [rng.step(60_000, 1_20_000, 2000), rng.step(20_000, 50_000, 1000), rng.step(5000, 15_000, 500)];
    const [ra, rb, rc] = [rng.pick([1, 2]), rng.pick([5, 6, 8]), rng.pick([20, 25, 30])];
    const [pa, pb, pc] = [pct(a, ra), pct(b, rb), pct(c, rc)];
    const need = pa + pb + pc;
    const open = rng.step(1500, 5000, 100);
    const flat = pct(a + b + c, rb) - open;
    if (need - open < 1000 || !whole(pa, pb, pc, flat)) return null;
    return {
      text: `${pickTrader(rng)} groups its debtors by age on 31 March 2026. Before the entry for the new provision, the Provision for Doubtful Debts Account has a credit balance of ${r(open)}. What amount is charged to the Profit and Loss Account?`,
      tables: [table(['Age of the debt', 'Debtors', 'Rate'], [['Up to 30 days', r(a), `${ra}%`], ['31 to 90 days', r(b), `${rb}%`], ['More than 90 days', r(c), `${rc}%`]])],
      hints: ['Work out the provision that each group needs. Then look at what is there already.'],
      working: [
        { title: 'Provision needed', text: `${r(pa)} + ${r(pb)} + ${r(pc)} = ${r(need)}` },
        { title: 'Charge', text: `${r(need)} − ${r(open)} = ${r(need - open)}` },
      ],
      explanation: 'The older a debt, the less likely its payment. Only the amount that is still missing is charged.',
      answer: need - open,
      errors: [
        err(need, 'Charged the whole provision.', `The account already holds ${r(open)}.`, true),
        err(need - pc - open, 'Left out the oldest group.', 'The oldest debts need the largest share of the provision.'),
        err(flat, `Used ${rb}% for all debtors.`, 'Each group has its own rate.'),
        err(need + open, 'Added the balance that is there.', 'It is a credit balance and reduces the charge.'),
      ],
    };
  },
  check: (q) => (q.prompt.tables?.[0]?.rows ?? []).reduce((s, x) => s + (readNumber(x[1]) * parseFloat(x[2] ?? '')) / 100, 0) - (amounts(q)[0] as number),
});

const byName = figureTemplate({
  id: 'A34.one-customer-and-the-rest',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const who = pickPerson(rng);
    const x = rng.step(10_000, 24_000, 1000);
    const debtors = rng.step(1_20_000, 2_40_000, 2000) + x;
    const paise = rng.pick([25, 30, 40, 60]);
    const rate = rng.pick([4, 5]);
    const bad = rng.step(2000, 7000, 100);
    const open = rng.step(5000, 11_000, 100);
    const [lost, general] = [pct(x, 100 - paise), pct(debtors - x, rate)];
    const ans = bad + lost + general - open;
    if (!whole(lost, general) || ans < 4000) return null;
    return {
      text: `${who}, a customer of ${pickTrader(rng)}, owes ${r(x)} and is insolvent. A payment of ${paise} paise in the rupee is expected. The firm provides for the expected loss on this debt, and ${rate}% on its other debtors. What amount is charged to the Profit and Loss Account for the year 2025-26?`,
      tables: list('Item', [['Debtors on 31 March 2026, with this customer', debtors], ['Provision for doubtful debts, 1 April 2025', open], ['Bad debts written off during the year', bad]]),
      conventions: [THROUGH],
      hints: ['First the debt with a name, then the rate on the rest. The account also has to carry the bad debts of the year.'],
      working: [
        { title: `Loss expected from ${who}`, text: `${r(x)} × ${100 - paise}% = ${r(lost)}` },
        { title: 'Other debtors', text: `(${r(debtors)} − ${r(x)}) × ${rate}% = ${r(general)}` },
        { title: 'Provision needed', text: r(lost + general) },
        { title: 'Charge', text: `${r(bad)} + ${r(lost + general)} − ${r(open)} = ${r(ans)}` },
      ],
      explanation: 'A debt that has its own provision is taken out before the general rate is applied. Otherwise it would be counted twice.',
      answer: ans,
      errors: [
        err(ans + pct(x, rate), 'Applied the general rate to all debtors.', `The debt of ${who} already has a provision of its own.`),
        err(ans - lost + pct(x, paise), 'Provided for the part that is expected to come in.', `${paise} paise are expected. The other ${100 - paise} paise are the loss.`),
        err(ans - bad, 'Left out the bad debts of the year.', 'They were charged to the provision and have to be made good.', true),
        ...(rng.bool() ? [err(ans + open, 'Left out the balance brought forward.', 'It meets a part of the charge.')] : []),
      ],
    };
  },
  check(q) {
    const [x, d] = [amounts(q)[0] as number, val(q, 'Debtors on 31 March 2026, with this customer')];
    const paise = Number(/(\d+) paise/.exec(q.prompt.text)?.[1]);
    const closing = x - (x * paise) / 100 + pct(d - x, percents(q)[0] as number);
    return closing + val(q, 'Bad debts written off during the year') - val(q, 'Provision for doubtful debts, 1 April 2025');
  },
});

const twoYears = figureTemplate({
  id: 'A34.charge-of-two-years-together',
  conceptId: 'c1',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [d1, d2] = [rng.step(80_000, 1_60_000, 2000), rng.step(80_000, 1_60_000, 2000)];
    const [r1, r2] = rng.shuffle([4, 5, 6]) as [number, number, number];
    const [b1, b2] = [rng.step(2000, 6000, 100), rng.step(2000, 6000, 100)];
    const open = rng.step(3000, 7500, 100);
    const [p1, p2] = [pct(d1, r1), pct(d2, r2)];
    const ans = b1 + b2 + p2 - open;
    if (!whole(p1, p2) || p1 + b1 <= open || p2 + b2 <= p1 || p1 === p2 || ans < 3000) return null;
    return {
      text: `${pickTrader(rng)} has a provision for doubtful debts of ${r(open)} on 1 April 2024. What is charged to the Profit and Loss Account in the two years **together**?`,
      tables: [table(['Item', '2024-25', '2025-26'], [['Bad debts written off', r(b1), r(b2)], ['Debtors on 31 March', r(d1), r(d2)], ['Rate of the provision', `${r1}%`, `${r2}%`]])],
      conventions: [THROUGH, 'The bad debts are already deducted from the debtors.'],
      hints: ['What does the first provision do to the charge of the second year?'],
      working: [
        { title: 'First year', text: `${r(b1)} + ${r(p1)} − ${r(open)} = ${r(b1 + p1 - open)}` },
        { title: 'Second year', text: `${r(b2)} + ${r(p2)} − ${r(p1)} = ${r(b2 + p2 - p1)}` },
        { title: 'Together', text: r(ans) },
        { title: 'Shorter', text: `All bad debts + last provision − first balance: ${r(b1 + b2)} + ${r(p2)} − ${r(open)}` },
      ],
      explanation: 'The provision of the first year is charged once and taken back once, so it drops out of the total.',
      answer: ans,
      errors: [
        err(ans + p1, 'Charged both provisions in full.', `The provision of ${r(p1)} is carried into the second year and reduces its charge.`, true),
        err(ans - p2 + p1, 'Took the provision of the first year for the last balance.', `On 31 March 2026 the provision has to be ${r(p2)}.`),
        err(ans + open, 'Left out the first balance.', `The account began with ${r(open)}.`),
        err(p2 - open, 'Left out the bad debts.', 'They use up the provision, and profit has to refill it.'),
        err(b2 + p2 - p1, 'Gave the charge of the second year only.', 'The question asks for both years.'),
      ],
    };
  },
  check(q) {
    const cell = (l: string, c: number) => val(q, l, c);
    const p = (c: number) => pct(cell('Debtors on 31 March', c), cell('Rate of the provision', c));
    const charge = (c: number, before: number) => cell('Bad debts written off', c) + p(c) - before;
    return charge(1, amounts(q)[0] as number) + charge(2, p(1));
  },
});

// ---------------------------------------------------------------- c2: discount on debtors

const beforeNew = computedTextTemplate({
  id: 'A34.balance-before-the-new-provision',
  conceptId: 'c2',
  difficulty: 'easy',
  build(rng) {
    const open = rng.step(1200, 3600, 50);
    const given = open + rng.pick([-1, 1]) * rng.step(200, 900, 50);
    const x = open - given;
    const say = (n: number) => `${n > 0 ? 'Credit' : 'Debit'} balance of ${r(Math.abs(n))}`;
    return {
      text: `The Provision for Discount on Debtors Account of ${pickTrader(rng)} was opened on 1 April 2025 with ${r(open)}. During the year discounts of ${r(given)} were allowed to the customers of last year and charged to this account. What balance does the account show on 31 March 2026, before a new provision is made?`,
      hints: ['On which side does a provision stand? On which side are the discounts entered?'],
      working: [{ title: 'Balance', text: `Credit ${r(open)}, debit ${r(given)}: ${say(x).toLowerCase()}` }],
      explanation: x > 0 ? 'Fewer discounts were taken than expected. The rest reduces the new charge.' : 'More discounts were taken than expected. The shortage is charged with the new provision.',
      correct: say(x),
      errors: [
        err(say(-x), 'Exchanged the sides.', 'A provision against debtors begins with a credit balance, and discounts allowed are debited to it.', true),
        err(say(open + given), 'Added the discounts to the provision.', 'The discounts use the provision up.'),
        err(say(open), 'Left the discounts out.', 'They were charged to this account.'),
      ],
    };
  },
  check(q) {
    const [open, given] = amounts(q) as [number, number];
    return `${open > given ? 'Credit' : 'Debit'} balance of ${r(Math.max(open, given) - Math.min(open, given))}`;
  },
});

const discountTransfer = figureTemplate({
  id: 'A34.transfer-to-the-discount-provision',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const debtors = rng.step(1_00_000, 2_00_000, 5000);
    const [bad, disc] = [rng.pick([4, 5, 10]), rng.pick([2, 3])];
    const res = debtorsAtYearEnd({ debtors, ratePct: bad, discountPct: disc });
    const open = rng.step(1500, 3500, 50);
    const given = rng.step(1200, 3800, 50);
    const ans = given + res.discountProvision - open;
    if (!whole(res.discountProvision, pct(debtors, disc)) || given === open || ans < 1000) return null;
    return {
      text: `${pickTrader(rng)} keeps a provision for doubtful debts of ${bad}% and a provision for discount on debtors of ${disc}%. What amount is transferred from the Profit and Loss Account to the Provision for **Discount** on Debtors Account?`,
      tables: list('Item', [['Provision for discount on debtors, 1 April 2025', open], ['Discount allowed during the year', given], ['Debtors on 31 March 2026, after bad debts', debtors]]),
      conventions: ['Discount allowed is charged to the Provision for Discount on Debtors Account.'],
      hints: ['On which debtors can a discount still be expected?'],
      working: [
        { title: 'Good debtors', text: `${r(debtors)} − ${bad}% = ${r(debtors - res.provision)}` },
        { title: 'Provision needed', text: `${r(debtors - res.provision)} × ${disc}% = ${r(res.discountProvision)}` },
        { title: 'Transfer', text: `${r(given)} + ${r(res.discountProvision)} − ${r(open)} = ${r(ans)}` },
      ],
      explanation: 'The account works like the provision for doubtful debts: it carries the discounts of the year, and profit refills it.',
      answer: ans,
      errors: [
        err(given + pct(debtors, disc) - open, 'Expected discount from doubtful debtors too.', 'Someone who does not pay takes no discount.', true),
        err(res.discountProvision, 'Charged the new provision only.', `The discounts of the year and the balance brought forward count too.`),
        err(res.discountProvision + open - given, 'Exchanged the balance and the discounts.', 'The balance brought forward reduces the charge. The discounts raise it.'),
        err(given + res.discountProvision, 'Left out the balance brought forward.', `The account began with ${r(open)}.`),
      ],
    };
  },
  check(q) {
    const [bad, disc] = percents(q) as [number, number];
    const good = val(q, 'Debtors on 31 March 2026, after bad debts') * (1 - bad / 100);
    return pct(good, disc) + val(q, 'Discount allowed during the year') - val(q, 'Provision for discount on debtors, 1 April 2025');
  },
});

const whoCanTake = figureTemplate({
  id: 'A34.debts-past-the-discount-date',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const late = rng.step(30_000, 60_000, 1000);
    const debtors = late + rng.step(80_000, 1_60_000, 2000);
    const bad = rng.step(2000, 8000, 500);
    const [a, d] = [rng.pick([10, 15, 20]), rng.pick([2, 3])];
    const [doubt, disc] = [pct(late - bad, a), pct(debtors - late, d)];
    const ans = debtors - bad - doubt - disc;
    if (!whole(doubt, disc)) return null;
    const people = pickPerson(rng);
    return {
      text: `The debtors of ${pickTrader(rng)} are ${r(debtors)} on 31 March 2026. Debts of ${r(late)} are past the last day for cash discount. Among these is a balance of ${r(bad)} due from ${people}, which has to be written off. The firm provides ${a}% for doubtful debts on the rest of the late debts and nothing on the others. It expects to allow a discount of ${d}% on all debts that are not late. At what net amount are debtors shown in the Balance Sheet?`,
      hints: ['Divide the debtors into two groups. Each group has one provision.'],
      working: [
        { title: 'Late debts', text: `(${r(late)} − ${r(bad)}) × ${a}% = ${r(doubt)}` },
        { title: 'Other debts', text: `${r(debtors - late)} × ${d}% = ${r(disc)}` },
        { title: 'Net debtors', text: `${r(debtors)} − ${r(bad)} − ${r(doubt)} − ${r(disc)} = ${r(ans)}` },
      ],
      explanation: 'A customer who is late has lost the discount, so no discount is expected on late debts.',
      answer: ans,
      errors: [
        err(ans + disc - pct(debtors - bad - doubt, d), 'Expected discount on late debts too.', 'The last day for their discount has passed.', rng.bool() || undefined),
        err(ans + bad, 'Did not take the lost debt out of debtors.', `The balance of ${people} is written off.`, true),
        err(debtors - bad - pct(debtors - bad, a) - disc, `Applied ${a}% to all debtors.`, 'The firm provides for doubtful debts on the late debts only.'),
        err(ans + doubt + disc, 'Left out both provisions.', 'They are deducted from debtors in the Balance Sheet.'),
      ],
    };
  },
  check(q) {
    const [all, late, bad] = amounts(q) as [number, number, number];
    const [a, d] = percents(q) as [number, number];
    return (late - bad) * (1 - a / 100) + (all - late) * (1 - d / 100);
  },
});

// ---------------------------------------------------------------- c3: recoveries

const finalPayment = figureTemplate({
  id: 'A34.final-payment-after-the-write-off',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const who = pickPerson(rng);
    const owed = rng.step(20_000, 60_000, 1000);
    const [first, last] = [rng.pick([10, 15, 20, 30, 40]), rng.pick([10, 15, 20, 25, 30])];
    const [ans, got, left] = [pct(owed, last), pct(owed, first), pct(owed, 100 - first)];
    if (!whole(ans, got, left, pct(left, last)) || first === last) return null;
    return {
      text: `${who} owed ${r(owed)} and became insolvent in January 2025. The firm received a first payment of ${first} paise in the rupee, and wrote off the rest as a bad debt in the year 2024-25. In August 2025 a second and last payment of ${last} paise in the rupee arrives. How much is credited to the Bad Debts Recovered Account?`,
      conventions: ['Both payments are fixed on the amount owed at the start.'],
      hints: ['On which amount are the paise worked out?'],
      working: [
        { title: 'Written off in 2024-25', text: `${r(owed)} − ${r(got)} = ${r(left)}` },
        { title: 'Recovered in 2025-26', text: `${r(owed)} × ${last}% = ${r(ans)}` },
      ],
      explanation: `The debt has left the books, so the whole of ${r(ans)} is an income of the year 2025-26.`,
      answer: ans,
      errors: [
        err(pct(left, last), 'Worked out the payment on the amount written off.', 'It is fixed on the debt at the start.', rng.bool() || undefined),
        err(got + ans, 'Added the first payment.', 'That was credited to the customer before the rest was written off.', true),
        err(got, 'Took the first payment.', 'Only the last payment comes after the write-off.'),
        err(left - ans, 'Gave the loss that remains.', 'The question asks for the amount received.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] as number) * Number(/last payment of (\d+) paise/.exec(q.prompt.text)?.[1])) / 100,
});

const throughProvision = figureTemplate({
  id: 'A34.recovery-credited-to-the-provision',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const debtors = rng.step(1_00_000, 2_20_000, 2000);
    const rate = rng.pick([4, 5, 6]);
    const need = pct(debtors, rate);
    const [open, bad, back] = [rng.step(2500, 6000, 100), rng.step(3000, 8000, 100), rng.step(800, 2400, 100)];
    const ans = bad + need - open - back;
    const high = rng.bool();
    if (!whole(need) || ans < 2000 || ans - bad < 400) return null;
    return {
      text: `${pickTrader(rng)} charges bad debts to the Provision for Doubtful Debts Account, and credits recoveries of old debts to the same account. A provision of ${rate}% is needed on 31 March 2026. What amount is charged to the Profit and Loss Account?`,
      tables: list('Item', [['Provision, 1 April 2025', open], ['Bad debts of the year', bad], ['Received from a customer written off in 2023-24', back], ['Debtors on 31 March 2026', debtors]]),
      hints: ['Write the account with its two sides. The charge is the missing credit.'],
      working: [
        { title: 'Debit side', text: `Bad debts ${r(bad)} + balance c/d ${r(need)} = ${r(bad + need)}` },
        { title: 'Credit side without the charge', text: `Balance b/d ${r(open)} + recovery ${r(back)} = ${r(open + back)}` },
        { title: 'Charge', text: r(ans) },
      ],
      explanation: 'With a separate Bad Debts Recovered Account the charge would be higher by the recovery, and the income too. Profit is the same.',
      answer: ans,
      errors: [
        err(ans + back, 'Left out the recovery.', 'This firm credits it to the provision, so less has to come from profit.', high || undefined),
        ...(high ? [err(ans + 2 * back, 'Debited the recovery to the provision.', 'Money that comes in for an old debt refills the provision.')] : []),
        err(ans - bad, 'Left out the bad debts of the year.', 'They stand on the debit side.', true),
        err(ans - pct(back, rate), 'Deducted the recovery from the debtors.', 'The old debt is not among the present debtors.'),
      ],
    };
  },
  check: (q) => pct(val(q, 'Debtors on 31 March 2026'), percents(q)[0] as number) + val(q, 'Bad debts of the year') - val(q, 'Provision, 1 April 2025') - val(q, 'Received from a customer written off in 2023-24'),
});

const creditedToCustomer = figureTemplate({
  id: 'A34.recovery-credited-to-the-customer',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const who = pickPerson(rng);
    const debtors = rng.step(1_20_000, 2_40_000, 1000);
    const back = rng.step(1000, 4000, 100);
    const rate = rng.pick([4, 5, 6, 10]);
    const need = pct(debtors + back, rate);
    const open = rng.step(2000, 6000, 100);
    const ans = need - open - back;
    const low = rng.bool();
    if (!whole(need, pct(debtors, rate), pct(debtors - back, rate)) || ans < 1500) return null;
    return {
      text: `The debtors ledger of ${pickTrader(rng)} adds up to ${r(debtors)} on 31 March 2026. ${who} paid ${r(back)} in January for a debt written off two years ago, and the clerk credited the payment to an account of ${who} among the debtors. The provision for doubtful debts was ${r(open)} on 1 April 2025, and no debts were written off since then. It has to be ${rate}% of the correct debtors. After the clerk’s error is put right, by how much do the recovery and the change in the provision **together** reduce the profit?`,
      hints: ['What does the credit of the clerk do to the total of the debtors?'],
      working: [
        { title: 'Correct debtors', text: `${r(debtors)} + ${r(back)} = ${r(debtors + back)}` },
        { title: 'Provision needed', text: `${r(debtors + back)} × ${rate}% = ${r(need)}` },
        { title: 'Increase', text: `${r(need)} − ${r(open)} = ${r(need - open)}` },
        { title: 'Less the recovery', text: `${r(need - open)} − ${r(back)} = ${r(ans)}` },
      ],
      explanation: `The payment is an income. The wrong credit made the debtors ${r(back)} too low, and with them the provision.`,
      answer: ans,
      errors: [
        err(pct(debtors, rate) - open - back, 'Left the debtors as the clerk had them.', `The credit of ${who} hides debts of other customers.`, true),
        ...(low
          ? [err(pct(debtors - back, rate) - open - back, 'Took the payment out of the debtors once more.', 'The clerk has already credited it there by mistake. It has to be added back.')]
          : [
              err(need - open, 'Left out the income.', 'A recovery of an old debt raises the profit.'),
              err(need - open + back, 'Treated the recovery as a loss.', 'Money has come in for a debt that was given up.'),
            ]),
        err(need - back, 'Left out the balance brought forward.', `A provision of ${r(open)} is there already.`),
      ],
    };
  },
  check(q) {
    const [total, back, open] = amounts(q) as [number, number, number];
    return pct(total + back, percents(q)[0] as number) - (open + back);
  },
});

// ---------------------------------------------------------------- c4: creditors

const someCreditors = figureTemplate({
  id: 'A34.creditors-who-give-no-discount',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const none = rng.step(12_000, 40_000, 1000);
    const total = none + rng.step(60_000, 1_40_000, 2000);
    const rate = rng.pick([2, 3, 4]);
    const disc = pct(total - none, rate);
    if (!whole(disc, pct(none, rate))) return null;
    return {
      text: `${pickTrader(rng)} owes its suppliers ${r(total)} on 31 March 2026. Suppliers with balances of ${r(none)} give no cash discount. A discount of ${rate}% is expected from all the others, and a provision is made for it. At what amount are creditors shown in the Balance Sheet?`,
      hints: ['Which part of the debts can be paid with less than its full amount?'],
      working: [
        { title: 'Discount expected', text: `(${r(total)} − ${r(none)}) × ${rate}% = ${r(disc)}` },
        { title: 'Creditors', text: `${r(total)} − ${r(disc)} = ${r(total - disc)}` },
      ],
      explanation: 'The provision for discount on creditors is deducted from creditors.',
      answer: total - disc,
      errors: [
        err(total - pct(total, rate), 'Expected a discount from all suppliers.', `Suppliers with ${r(none)} give none.`, true),
        err(total + disc, 'Added the provision.', 'The firm expects to pay less, not more.'),
        rng.bool() ? err(total - none - disc, 'Left out the suppliers who give no discount.', 'They have to be paid too.') : err(total, 'Left out the provision.', 'It is deducted from creditors in the Balance Sheet.'),
      ],
    };
  },
  check(q) {
    const [total, none] = amounts(q) as [number, number];
    return none + (total - none) * (1 - (percents(q)[0] as number) / 100);
  },
});

const creditorsTransfer = figureTemplate({
  id: 'A34.credit-from-the-creditors-provision',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const creditors = rng.step(80_000, 1_60_000, 2000);
    const rate = rng.pick([2, 2.5, 3]);
    const need = pct(creditors, rate);
    const [open, got] = [rng.step(1000, 3000, 50), rng.step(1400, 4000, 50)];
    const ans = got + need - open;
    if (!whole(need) || got === open || ans < 1500) return null;
    return {
      text: `${pickTrader(rng)} makes a provision for discount on creditors of ${rate}% every year. Discounts received are credited to this provision account. What amount is **credited** to the Profit and Loss Account for the year 2025-26?`,
      tables: list('Item', [['Provision for discount on creditors, 1 April 2025', open], ['Discount received during the year', got], ['Creditors on 31 March 2026', creditors]]),
      hints: ['On which side does this provision start? Write the account, and find the missing debit.'],
      working: [
        { title: 'Provision needed', text: `${r(creditors)} × ${rate}% = ${r(need)}` },
        { title: 'Credit side', text: `Discount received ${r(got)} + balance c/d ${r(need)} = ${r(got + need)}` },
        { title: 'Debit side', text: `Balance b/d ${r(open)}, so ${r(ans)} goes to the Profit and Loss Account` },
      ],
      explanation: 'The account is a mirror of the provision on debtors: the balance is a debit, and the transfer is an income.',
      answer: ans,
      errors: [
        err(got + need, 'Left out the balance brought forward.', `Income of ${r(open)} was already counted last year.`, true),
        ...(rng.bool()
          ? [
              err(got + need + open, 'Added the balance brought forward.', 'It stands on the debit side and reduces the transfer.'),
              err(got, 'Took the discounts received only.', 'The provision has changed too.'),
            ]
          : [
              err(need + open - got, 'Exchanged the balance and the discounts received.', 'The discounts received are the income of the year. The old balance was counted before.'),
              err(Math.abs(need - open), 'Left out the discounts received.', 'They are credited to this account, and reach profit through it.'),
              err(got, 'Took the discounts received only.', 'The provision has changed too.'),
            ]),
      ],
    };
  },
  check: (q) => pct(val(q, 'Creditors on 31 March 2026'), percents(q)[0] as number) + val(q, 'Discount received during the year') - val(q, 'Provision for discount on creditors, 1 April 2025'),
});

const creditorsSheet = figureTemplate({
  id: 'A34.creditors-with-debit-balances',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [advance, goods] = [rng.step(3000, 9000, 500), rng.step(4000, 12_000, 500)];
    const [supplier, other] = pickPeople(rng, 2) as [string, string];
    const none = rng.step(10_000, 20_000, 500);
    const net = none + rng.step(60_000, 1_20_000, 500);
    const rate = rng.pick([2, 4]);
    const total = net + advance + goods;
    const disc = pct(total - none, rate);
    if (!whole(disc) || advance === goods) return null;
    return {
      text: `The suppliers’ ledger of ${pickTrader(rng)} shows a net credit of ${r(net)} on 31 March 2026. This is after an advance of ${r(advance)} paid to ${supplier}, which stands as a debit balance. Goods of ${r(goods)} received on 31 March have not been entered. ${other}, who is owed ${r(none)}, gives no discount. A discount of ${rate}% is expected on the other amounts owed, and a provision is made for it. At what amount are creditors shown among the liabilities?`,
      conventions: [`The goods came from a supplier who allows the discount, and not from ${supplier}.`],
      hints: ['Can money paid in advance to one supplier reduce what is owed to the others?'],
      working: [
        { title: 'Amounts owed', text: `${r(net)} + ${r(advance)} + ${r(goods)} = ${r(total)}` },
        { title: 'Discount expected', text: `(${r(total)} − ${r(none)}) × ${rate}% = ${r(disc)}` },
        { title: 'Creditors', text: r(total - disc) },
      ],
      explanation: `The advance of ${r(advance)} is an asset. It does not reduce the amounts owed to other suppliers.`,
      answer: total - disc,
      errors: [
        err(total - disc - advance + pct(advance, rate), 'Left the advance deducted.', 'It is shown on the assets side.', rng.bool() || undefined),
        ...(rng.bool()
          ? [err(total - pct(total, rate), 'Expected a discount on every balance.', `${other} gives none.`)]
          : [err(total, 'Left out the provision.', 'The expected discount is deducted from the amounts owed.')]),
        err(total - disc - goods + pct(goods, rate), 'Left out the goods received on the last day.', 'They belong to the firm, and have to be paid for.', true),
        err(total + disc, 'Added the provision.', 'It is deducted from the amounts owed.'),
      ],
    };
  },
  check(q) {
    const [net, advance, goods, none] = amounts(q) as [number, number, number, number];
    const others = net + advance + goods - none;
    return none + others - pct(others, percents(q)[0] as number);
  },
});

// ---------------------------------------------------------------- c5: working back

const samePercent = figureTemplate({
  id: 'A34.same-percentage-as-last-year',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([4, 5, 6, 8]);
    const [before, now] = [rng.step(60_000, 1_20_000, 5000), rng.step(80_000, 1_60_000, 5000)];
    const lost = rng.step(5000, 12_000, 500);
    const [old, ans] = [pct(before, rate), pct(now - lost, rate)];
    if (!whole(old, ans) || Math.abs(ans - old) < 300) return null;
    return {
      text: `On 31 March 2025 the debtors of ${pickTrader(rng)} were ${r(before)} and the provision for doubtful debts was ${r(old)}. On 31 March 2026 the debtors in the trial balance are ${r(now)}, and ${r(lost)} of them have still to be written off. The provision is kept at the same percentage. What provision is needed on 31 March 2026?`,
      hints: ['First find the percentage of last year.'],
      working: [
        { title: 'Percentage', text: `${r(old)} ÷ ${r(before)} = ${rate}%` },
        { title: 'Debtors that remain', text: `${r(now)} − ${r(lost)} = ${r(now - lost)}` },
        { title: 'Provision', text: `${r(now - lost)} × ${rate}% = ${r(ans)}` },
      ],
      explanation: 'The percentage stays, and the amount follows the debtors.',
      answer: ans,
      errors: [
        err(pct(now, rate), 'Used the debtors before the further bad debts.', 'A debt that is lost needs no provision.', true),
        err(old, 'Kept the amount and not the percentage.', 'The debtors have changed.'),
        err(ans + old, 'Added the provision of last year.', 'The question asks for the balance needed, not for the movement in the account.'),
        err(pct(now - before, rate) > 0 ? pct(now - before, rate) : pct(now + lost, rate), now > before ? 'Used the growth of the debtors only.' : 'Added the further bad debts to the debtors.', 'The rate applies to the debtors that remain on 31 March 2026.'),
      ],
    };
  },
  check(q) {
    const [before, old, now, lost] = amounts(q) as [number, number, number, number];
    return ((now - lost) * old) / before;
  },
});

const debtorsBehind = figureTemplate({
  id: 'A34.debtors-behind-the-transfer',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([4, 5, 10]);
    const debtors = rng.step(80_000, 1_80_000, 2000);
    const need = pct(debtors, rate);
    const [open, bad] = [rng.step(4000, 9000, 100), rng.step(2000, 6000, 100)];
    const charge = need + bad - open;
    if (!whole(need) || charge < 1500 || charge === open || open === bad) return null;
    return {
      text: `The Provision for Doubtful Debts Account of ${pickTrader(rng)} began the year with ${r(open)}. Bad debts of ${r(bad)} were charged to it, and ${r(charge)} was transferred to it from the Profit and Loss Account. The new provision is ${rate}% of the debtors that remain. How large are these debtors?`,
      hints: ['Find the closing balance of the account first.'],
      working: [
        { title: 'Closing balance', text: `${r(open)} + ${r(charge)} − ${r(bad)} = ${r(need)}` },
        { title: 'Debtors', text: `${r(need)} ÷ ${rate}% = ${r(debtors)}` },
      ],
      explanation: 'The closing balance is the provision needed, so it is the given percentage of the debtors.',
      answer: debtors,
      errors: [
        err((charge * 100) / rate, 'Took the transfer for the whole provision.', 'The account also has a balance brought forward and bad debts.', rng.bool() || undefined),
        err(((open + charge) * 100) / rate, 'Left out the bad debts.', 'They stand on the debit side and use up the provision.', true),
        err(((charge - bad) * 100) / rate, 'Left out the balance brought forward.', `The account began with ${r(open)}.`),
        err(debtors + bad, 'Added the bad debts to the debtors.', 'The rate applies to the debtors that remain.'),
      ],
    };
  },
  check(q) {
    const [open, bad, charge] = amounts(q) as [number, number, number];
    return ((open - bad + charge) / (percents(q)[0] as number)) * 100;
  },
});

const fromDebtors = figureTemplate({
  id: 'A34.bad-debts-from-the-debtors-account',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [start, sales] = [rng.step(60_000, 1_20_000, 1000), rng.step(4_00_000, 7_00_000, 5000)];
    const [disc, back, bad] = [rng.step(3000, 8000, 100), rng.step(5000, 14_000, 100), rng.step(3000, 9000, 100)];
    const end = rng.step(80_000, 1_60_000, 2000);
    const paid = start + sales - disc - back - bad - end;
    const rate = rng.pick([4, 5]);
    const need = pct(end, rate);
    const open = rng.step(3000, 6500, 100);
    const ans = bad + need - open;
    if (!whole(need) || ans < 2500 || new Set([disc, back, bad]).size < 3) return null;
    return {
      text: `${pickTrader(rng)} cannot find the list of the debts it wrote off in 2025-26. All other figures are known. A provision of ${rate}% on the closing debtors is needed. What amount is charged to the Profit and Loss Account for doubtful debts?`,
      tables: list('Item', [['Debtors, 1 April 2025', start], ['Credit sales', sales], ['Received from debtors', paid], ['Discount allowed', disc], ['Returns from customers', back], ['Debtors, 31 March 2026', end], ['Provision for doubtful debts, 1 April 2025', open]]),
      conventions: [THROUGH, 'Discount allowed is charged to profit separately.'],
      hints: ['Write the total of all debtors’ accounts. What is missing on its credit side?'],
      working: [
        { title: 'Bad debts', text: `${r(start)} + ${r(sales)} − ${r(paid)} − ${r(disc)} − ${r(back)} − ${r(end)} = ${r(bad)}` },
        { title: 'Provision needed', text: `${r(end)} × ${rate}% = ${r(need)}` },
        { title: 'Charge', text: `${r(bad)} + ${r(need)} − ${r(open)} = ${r(ans)}` },
      ],
      explanation: 'The accounts of the customers show how much was written off, even without a list.',
      answer: ans,
      errors: [
        err(ans + disc, 'Counted the discounts among the bad debts.', 'Discount allowed is a known credit in the debtors’ accounts.', true),
        err(ans + back, 'Counted the returns among the bad debts.', 'Returns are a known credit in the debtors’ accounts.'),
        err(need - open > 0 ? need - open : need, need > open ? 'Left out the bad debts.' : 'Charged the new provision only.', 'The bad debts of the year are charged to the provision, and profit has to refill it.'),
        err(bad, 'Gave the bad debts only.', 'The provision changes as well.'),
        err(ans + open, 'Left out the balance brought forward.', `The provision began with ${r(open)}.`),
      ],
    };
  },
  check(q) {
    const v = (l: string) => val(q, l);
    const credits = v('Received from debtors') + v('Discount allowed') + v('Returns from customers') + v('Debtors, 31 March 2026');
    return v('Debtors, 1 April 2025') + v('Credit sales') - credits + pct(v('Debtors, 31 March 2026'), percents(q)[0] as number) - v('Provision for doubtful debts, 1 April 2025');
  },
});

// ---------------------------------------------------------------- c6: profit and balance sheet

const setOff = figureTemplate({
  id: 'A34.set-off-before-the-provision',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const who = pickPerson(rng);
    const back = rng.step(4000, 12_000, 500);
    const due = back + rng.step(3000, 9000, 500);
    const debtors = due + rng.step(60_000, 1_20_000, 1000);
    const rate = rng.pick([4, 5, 10]);
    const ans = pct(debtors - back, rate);
    if (!whole(ans, pct(debtors, rate), pct(debtors - due, rate))) return null;
    return {
      text: `The debtors of ${pickTrader(rng)} are ${r(debtors)}. They include ${r(due)} due from ${who}. The firm also owes ${who} ${r(back)} for goods, and both have agreed to set the two amounts off. A provision for doubtful debts of ${rate}% is made on the debtors that remain. What provision is needed?`,
      hints: [`How much will ${who} really pay?`],
      working: [
        { title: 'Debtors after the set-off', text: `${r(debtors)} − ${r(back)} = ${r(debtors - back)}` },
        { title: 'Provision', text: `${r(debtors - back)} × ${rate}% = ${r(ans)}` },
      ],
      explanation: 'The amount set off is as good as paid, so there is no doubt about it. Creditors fall by the same amount.',
      answer: ans,
      errors: [
        err(pct(debtors, rate), 'Left the set-off out.', `${r(back)} will never be collected in money, and is not at risk.`, true),
        err(pct(debtors - due, rate), `Took the whole balance of ${who} out.`, 'The difference is still owed.'),
        rng.bool()
          ? err(pct(debtors - due - back, rate), 'Took both amounts out.', 'Only the amount that is set off leaves the debtors.')
          : err(pct(debtors + back, rate), 'Added the amount that the firm owes.', 'The set-off reduces the debtors.'),
      ],
    };
  },
  check(q) {
    const [all, due, back] = amounts(q) as [number, number, number];
    return pct(all - due + (due - back), percents(q)[0] as number);
  },
});

const lateFacts = figureTemplate({
  id: 'A34.net-debtors-after-late-facts',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a, b, c] = pickPeople(rng, 3) as [string, string, string];
    const debtors = rng.step(1_00_000, 1_80_000, 1000);
    const [back, cheque, bad] = [rng.step(2000, 6000, 500), rng.step(4000, 12_000, 500), rng.step(1500, 5000, 500)];
    const rate = rng.pick([4, 5, 10]);
    const base = debtors - back + cheque - bad;
    const ans = base - pct(base, rate);
    if (!whole(pct(base, rate), pct(cheque, rate), pct(bad, rate), pct(back, rate)) || back === bad) return null;
    return {
      text: `The trial balance of ${pickTrader(rng)} shows debtors of ${r(debtors)} on 31 March 2026. The facts below are not yet entered. A provision for doubtful debts of ${rate}% is made on the correct debtors. At what net amount are debtors shown in the Balance Sheet?`,
      tables: [
        table(['Fact', 'What was found'], [
          ['(a)', `${a} returned goods sold for ${r(back)}.`],
          ['(b)', `A cheque of ${r(cheque)} from ${b}, paid into the bank in March, was returned unpaid.`],
          ['(c)', `${c} cannot pay a balance of ${r(bad)}, which is written off.`],
        ]),
      ],
      conventions: ['The provision covers the debt of the returned cheque like the others.'],
      hints: ['Enter the three facts in the debtors first, each with its sign.'],
      working: [
        { title: 'Correct debtors', text: `${r(debtors)} − ${r(back)} + ${r(cheque)} − ${r(bad)} = ${r(base)}` },
        { title: 'Provision', text: `${r(base)} × ${rate}% = ${r(pct(base, rate))}` },
        { title: 'Net', text: r(ans) },
      ],
      explanation: 'A cheque that comes back brings the debt back. Returns and bad debts reduce the debtors.',
      answer: ans,
      errors: [
        err(ans - 2 * (cheque - pct(cheque, rate)), 'Deducted the returned cheque.', `${b} owes the amount again.`, true),
        err(ans - (cheque - pct(cheque, rate)), 'Left out the returned cheque.', `${b} owes the amount again.`),
        err(ans + bad - pct(bad, rate), 'Left the lost debt among the debtors.', 'It is written off.'),
        err(base, 'Left out the provision.', 'It is deducted from the debtors.'),
      ],
    };
  },
  check(q) {
    const [back, cheque, bad] = (q.prompt.tables?.[0]?.rows ?? []).map((x) => readNumber(/₹ [\d,]*\d/.exec(x[1] ?? '')?.[0])) as [number, number, number];
    return ((amounts(q)[0] as number) + cheque - (back + bad)) * (1 - (percents(q)[0] as number) / 100);
  },
});

const allProvisions = figureTemplate({
  id: 'A34.profit-after-three-provisions',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const draft = rng.step(90_000, 1_80_000, 1000);
    const debtors = rng.step(1_00_000, 1_80_000, 5000);
    const lost = rng.pick([5000, 10_000]);
    const res = debtorsAtYearEnd({ debtors, furtherBad: lost, ratePct: rng.pick([5, 10]), discountPct: 2 });
    const rate = (res.provision / res.remaining) * 100;
    const creditors = rng.step(60_000, 1_20_000, 1000);
    const cred = pct(creditors, 3);
    const [o1, o2, o3] = [rng.step(3000, 8000, 100), rng.step(900, 2500, 50), rng.step(900, 2500, 50)];
    const [up1, up2, up3] = [res.provision - o1, res.discountProvision - o2, cred - o3];
    if (!whole(res.discountProvision, cred, up1) || up2 === 0 || up3 === 0) return null;
    const ans = draft - lost - up1 - up2 + up3;
    return {
      text: `The draft profit of ${pickTrader(rng)} is ${r(draft)}. Bad debts of ${r(lost)} have still to be written off, and the three provisions still stand at their balances of 1 April 2025. On 31 March 2026 the firm provides ${rate}% for doubtful debts, 2% for discount on debtors and 3% for discount on creditors. What is the correct profit?`,
      tables: list('Item', [['Debtors, before the further bad debts', debtors], ['Creditors', creditors], ['Provision for doubtful debts, 1 April 2025', o1], ['Provision for discount on debtors, 1 April 2025', o2], ['Provision for discount on creditors, 1 April 2025', o3]]),
      conventions: ['The bad debts and discounts entered so far were charged or credited straight to profit. The further bad debts are treated in the same way.'],
      hints: ['Compare each provision with its old balance. A larger provision on creditors raises the profit.'],
      working: [
        { title: 'Doubtful debts', text: `(${r(debtors)} − ${r(lost)}) × ${rate}% = ${r(res.provision)}, change ${signed(up1)}` },
        { title: 'Discount on debtors', text: `(${r(res.remaining)} − ${r(res.provision)}) × 2% = ${r(res.discountProvision)}, change ${signed(up2)}` },
        { title: 'Discount on creditors', text: `${r(creditors)} × 3% = ${r(cred)}, change ${signed(up3)}` },
        { title: 'Profit', text: `${r(draft)} − ${r(lost)} ${signed(-up1)} ${signed(-up2)} ${signed(up3)} = ${r(ans)}` },
      ],
      explanation: 'Only changes in the provisions reach the profit. Changes on the side of creditors work the other way round.',
      answer: ans,
      errors: [
        err(ans - 2 * up3, 'Gave the provision on creditors the wrong sign.', 'It is an expected income, so an increase raises the profit.', true),
        err(draft - lost - res.provision - res.discountProvision + cred, 'Took the new provisions in full.', 'The old balances were charged or credited in earlier years.'),
        err(ans + lost, 'Left out the further bad debts.', 'They are a loss of this year.'),
        err(ans + up1, 'Left out the change in the provision for doubtful debts.', `It has to reach ${r(res.provision)}.`),
      ],
    };
  },
  check(q) {
    const [draft, lost] = amounts(q) as [number, number];
    const [a, b, c] = percents(q) as [number, number, number];
    const v = (l: string) => val(q, l);
    const left = v('Debtors, before the further bad debts') - lost;
    const net = (x: number, sign: number, old: number) => sign * (x - old);
    return draft - lost + net(pct(left, a), -1, v('Provision for doubtful debts, 1 April 2025')) + net(pct(left * (1 - a / 100), b), -1, v('Provision for discount on debtors, 1 April 2025')) + net(pct(v('Creditors'), c), 1, v('Provision for discount on creditors, 1 April 2025'));
  },
});

function signed(x: number): string {
  return `${x < 0 ? '−' : '+'} ${r(Math.abs(x))}`;
}

export const figureTemplates: Template[] = [
  byAge, byName, twoYears, beforeNew, discountTransfer, whoCanTake, finalPayment, throughProvision, creditedToCustomer,
  someCreditors, creditorsTransfer, creditorsSheet, samePercent, debtorsBehind, fromDebtors, setOff, lateFacts, allProvisions,
].map((t) => twoMarks(t as Template));
