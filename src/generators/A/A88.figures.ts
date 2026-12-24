/**
 * A88 figure templates: expected value and mid-point, provision and contingent liability, discounting and unwinding, reimbursement,
 * onerous contracts, restructuring, and the charge of a year. Each `check` works from the printed question.
 */
import { chargeOfYear, expectedValue, onerousProvision } from '@/engine/accounting/provisions';
import type { Template } from '../api';
import { RUPEES, amounts, err, figureTemplate, money, percents, rupees, val } from '../C/costing.shared';
import { IND_AS, ONLY_AS, pickCompany, twoMarks, whole } from './A84.shared';

const BOTH = 'Ind AS 37 and AS 29 give the same answer here.';
const L = 100_000;

// ---------------------------------------------------------------- c3: best estimate

const warranty = figureTemplate({
  id: 'A88.expected-cost-of-warranties',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const minor = 20_000 * rng.int(20, 80);
    const major = minor * rng.pick([3, 4, 5]);
    const [a, b] = [rng.pick([10, 12, 15, 20, 25]), rng.pick([2, 3, 4, 5, 8])];
    const answer = expectedValue([{ chance: a, cost: minor }, { chance: b, cost: major }]);
    if (!whole(answer)) return null;
    return {
      text: `${pickCompany(rng)} sells pumps with a warranty for one year. If all pumps sold had small defects, repairs would cost ${rupees(minor)}. If all had large defects, repairs would cost ${rupees(major)}. From experience, ${100 - a - b}% of the pumps will have no defect, ${a}% a small one and ${b}% a large one. No repairs have been made yet. What provision is needed under Ind AS 37?`,
      hints: ['There are many pumps, so weigh each outcome by its share.'],
      working: [
        { title: 'Small defects', text: `${rupees(minor)} × ${a}% = ${rupees((minor * a) / 100)}` },
        { title: 'Large defects', text: `${rupees(major)} × ${b}% = ${rupees((major * b) / 100)}` },
        { title: 'Expected cost', text: `${rupees((minor * a) / 100)} + ${rupees((major * b) / 100)} = ${rupees(answer)}` },
      ],
      explanation: 'For a large number of like items all outcomes are weighed by their chances. This is the expected value.',
      answer,
      errors: [
        err((minor * a) / 100, 'Left out the large defects.', 'They are few, but each costs much more.', true),
        err((major * b) / 100, 'Left out the small defects.', 'Both kinds of repair will have to be paid for.'),
        err(((minor + major) * (a + b)) / 100, 'Applied the share of all defects to both costs.', 'Each cost has a share of its own.'),
        err((major * (a + b)) / 100, 'Took every defect as a large one.', 'Most of the defects are small.'),
        err((minor * (a + b)) / 100, 'Took every defect as a small one.', 'Some of the defects are large.'),
        err((minor * b + major * a) / 100, 'Exchanged the two shares.', 'Small defects are the more frequent ones.'),
      ],
    };
  },
  check(q) {
    const [minor, major] = amounts(q) as [number, number];
    const [, a, b] = percents(q) as [number, number, number];
    return (minor / 100) * a + (major / 100) * b;
  },
});

const range = figureTemplate({
  id: 'A88.middle-of-a-range',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const low = 2 * L * rng.int(4, 20);
    const high = low + 2 * L * rng.int(3, 12);
    const claim = high + L * rng.int(4, 20);
    const fee = 20_000 * rng.int(2, 9);
    const answer = (low + high) / 2;
    return {
      text: `${pickCompany(rng)} has admitted that waste from its plant polluted a well. The villagers claim ${rupees(claim)}. The court will fix the sum. Lawyers expect it to lie between ${rupees(low)} and ${rupees(high)}, and every sum in that range is as likely as any other. The company has paid the lawyers ${rupees(fee)}. What provision does Ind AS 37 ask for?`,
      conventions: ['The effect of discounting is not material.'],
      hints: ['No sum in the range is more likely than the rest.'],
      working: [{ title: 'Middle of the range', text: `(${rupees(low)} + ${rupees(high)}) ÷ 2 = ${rupees(answer)}` }],
      explanation: 'The duty to pay is present and an outflow is probable. If every sum in a range is equally likely, the middle of the range is the best estimate.',
      answer,
      errors: [
        err(high, 'Took the highest sum.', 'Caution does not allow a provision above the best estimate.', true),
        err(low, 'Took the lowest sum.', 'This would hold only if it were the best estimate.'),
        err(claim, 'Took the sum claimed.', 'The best estimate counts, and not the claim.'),
        err(answer + fee, 'Added the fee that has been paid.', 'It is an expense already, and nothing more is owed for it.'),
        err((low + claim) / 2, 'Took the middle between the lowest sum and the claim.', 'The range ends at the highest sum that the court may award.'),
      ],
    };
  },
  check: (q) => amounts(q)[1]! + (amounts(q)[2]! - amounts(q)[1]!) / 2,
});

const twoYears = figureTemplate({
  id: 'A88.warranties-of-two-years',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const s1 = 10 * L * rng.int(20, 60);
    const s2 = 10 * L * rng.int(20, 60);
    const [x, y] = [rng.pick([1, 1.5, 2]), rng.pick([2.5, 3, 4])];
    const paidNow = Math.round(((s2 * x) / 100) * rng.pick([0.6, 0.7, 0.8]));
    const answer = (s2 * (x + y)) / 100 - paidNow;
    if (s1 === s2 || !whole(answer)) return null;
    return {
      text: `${pickCompany(rng)} gives a warranty that covers the year of sale and the year after it. From experience, claims come to ${x}% of sales in the year of sale and ${y}% in the year after. Sales were ${rupees(s1)} in 2025-26 and ${rupees(s2)} in 2026-27. All claims on the sales of 2025-26 have been settled. Of the claims on the sales of 2026-27, ${rupees(paidNow)} has been paid. What provision is needed on 31 March 2027?`,
      conventions: ['The experience still holds. Claims not yet paid will have to be paid. Leave out discounting.'],
      hints: ['On which sales can claims still come?', 'Take the whole expected cost of those sales, less what has been paid.'],
      working: [
        { title: 'Expected claims on sales of 2026-27', text: `${rupees(s2)} × (${x}% + ${y}%) = ${rupees((s2 * (x + y)) / 100)}` },
        { title: 'Still to be paid', text: `${rupees((s2 * (x + y)) / 100)} − ${rupees(paidNow)} = ${rupees(answer)}` },
      ],
      explanation: 'The sale is the event that creates the duty. So claims of both years on the goods sold are owed on 31 March, less what has been paid. The warranty on the sales of 2025-26 has run out.',
      answer,
      errors: [
        err((s2 * y) / 100, 'Took the claims of the next year only.', 'Some claims of the year of sale are unpaid as well.', true),
        err((s2 * (x + y)) / 100, 'Did not deduct the claims paid.', 'What has been settled is no longer owed.'),
        err((s1 * y) / 100 + answer, 'Added claims on the sales of 2025-26.', 'That warranty ended on 31 March 2027, and its claims are settled.'),
        err((s2 * x) / 100 - paidNow, 'Took the claims of the year of sale only.', 'The duty to repair next year was created by the sale of this year.'),
        err((s1 * (x + y)) / 100 - paidNow, 'Used the sales of the wrong year.', 'Only the sales of 2026-27 are still under warranty.'),
      ],
    };
  },
  check(q) {
    const [, s2, paid] = amounts(q) as [number, number, number];
    const [x, y] = percents(q) as [number, number];
    return ((s2 * x) / 100 - paid) + (s2 * y) / 100;
  },
});

// ---------------------------------------------------------------- c1: provide or disclose

const demand = figureTemplate({
  id: 'A88.demand-under-appeal',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const accepted = 20_000 * rng.int(10, 60);
    const lose = 20_000 * rng.int(10, 60);
    const win = 20_000 * rng.int(20, 90);
    const total = accepted + lose + win;
    const paid = 20_000 * rng.int(3, 9);
    if (new Set([accepted, lose, win]).size < 3 || paid >= accepted) return null;
    const provide = rng.bool();
    const answer = provide ? accepted + lose : win;
    return {
      text: `${pickCompany(rng)} got a tax demand of ${rupees(total)} for earlier years. It accepts ${rupees(accepted)} of it, and has appealed against the rest. On ${rupees(lose)} of the disputed sum its advisers think that it is more likely to lose than to win. On the balance they think that it is more likely to win, though a loss is not remote. Nothing has been paid. ${provide ? 'What provision is needed?' : 'What sum is disclosed as a contingent liability?'}`,
      conventions: [BOTH],
      hints: ['Split the demand into three parts. For which of them is a payment probable?'],
      working: [
        { title: 'Payment probable', text: `${rupees(accepted)} + ${rupees(lose)} = ${rupees(accepted + lose)}: a provision` },
        { title: 'Payment possible, but not probable', text: `${rupees(total)} − ${rupees(accepted + lose)} = ${rupees(win)}: disclosed` },
      ],
      explanation: 'Probable means more likely than not. What will probably be paid is provided. What may have to be paid, but probably will not, is disclosed, unless the chance is remote.',
      answer,
      errors: provide
        ? [
            err(accepted, 'Provided only for what was accepted.', 'A loss is probable on a part of the disputed sum as well.', true),
            err(total, 'Provided for the whole demand.', 'On the balance a payment is not probable.'),
            err(lose, 'Left out the sum that was accepted.', 'It is owed without any doubt.'),
            err(accepted + win, 'Provided for the part that will probably be won.', 'That part is disclosed. The part that will probably be lost is provided.'),
          ]
        : [
            err(lose + win, 'Took the whole of the disputed sum.', 'On a part of it a loss is probable, and that part is provided.', true),
            err(total, 'Took the whole demand.', 'A part is accepted, and on another part a loss is probable.'),
            err(lose, 'Took the part that will probably be lost.', 'That part is provided. The other part is disclosed.'),
            err(accepted + lose, 'Gave the provision.', 'The question asks for the sum that is only disclosed.'),
          ],
    };
  },
  check(q) {
    const [total, accepted, lose] = amounts(q) as [number, number, number];
    return q.prompt.text.includes('What provision') ? accepted + lose : total - accepted - lose;
  },
});

const joint = figureTemplate({
  id: 'A88.liable-with-others',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const total = 12 * 10_000 * rng.int(10, 60);
    const [own, second] = rng.pick([[50, 30], [40, 35], [25, 45], [30, 50], [40, 25], [20, 45], [60, 25]] as const);
    const third = 100 - own - second;
    const broke = rng.bool();
    const answer = (total * (broke ? own + third : own)) / 100;
    if (new Set([own, second, third]).size < 3 || !whole(answer)) return null;
    const who = pickCompany(rng);
    return {
      text: `${who} and two partners, X and Y, are together liable for the clean-up of a site, and the State may ask any one of them for the whole cost of ${rupees(total)}. Among themselves they have agreed to bear ${own}% (${who}), ${second}% (X) and ${third}% (Y). ${broke ? 'X is sound. Y has become insolvent and will pay nothing, and X has no duty to bear more than its share.' : 'X and Y are both sound and will pay their shares.'} What provision does ${who} make?`,
      conventions: [BOTH],
      hints: ['Which part of the cost will the company probably have to pay itself?'],
      working: [
        ...(broke ? [{ title: 'Own share and the share of Y', text: `${own}% + ${third}% = ${own + third}%` }] : [{ title: 'Own share', text: `${own}%` }]),
        { title: 'Provision', text: `${rupees(total)} × ${broke ? own + third : own}% = ${rupees(answer)}` },
        { title: 'Contingent liability', text: `${rupees(total)} − ${rupees(answer)} = ${rupees(total - answer)}` },
      ],
      explanation: 'A company that is liable together with others provides for the part that it will probably pay. The part that the others are expected to pay is a contingent liability.',
      answer,
      errors: [
        err(total, 'Provided for the whole cost.', 'The part that others will pay is only disclosed.', true),
        broke
          ? err((total * own) / 100, 'Provided for its own share only.', 'Y will pay nothing, and the State can turn to the company for that part.')
          : err((total * (own + third)) / 100, 'Added the share of Y.', 'Y is sound and is expected to pay.'),
        err(total / 3, 'Shared the cost equally.', 'The partners have agreed on their shares.'),
        err(total - answer, 'Gave the contingent liability.', 'This is the part that others are expected to pay.'),
        ...(broke ? [err((total * (own + third / 2)) / 100, 'Shared the part of Y with X.', 'X has no duty to bear more than its share.')] : [err((total * (own + second)) / 100, 'Added the share of X.', 'X is sound and is expected to pay.')]),
      ],
    };
  },
  check(q) {
    const [own, second] = percents(q) as [number, number];
    const others = q.prompt.text.includes('insolvent') ? second : 100 - own;
    return amounts(q)[0]! * (1 - others / 100);
  },
});

const rig = figureTemplate({
  id: 'A88.damage-done-so-far',
  conceptId: 'c1',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const total = 10 * L * rng.int(20, 90);
    const build = rng.pick([60, 70, 75, 80, 90]);
    const used = rng.pick([20, 25, 30, 40]);
    const answer = (total * (build + ((100 - build) * used) / 100)) / 100;
    if (!whole(answer)) return null;
    return {
      text: `${pickCompany(rng)} runs a quarry under a licence that asks it to restore the land at the end. Restoring will cost ${rupees(total)} in all. Of this, ${build}% is for removing the plant and roads that were built at the start, and the rest is for filling the pits, in proportion to the stone taken out. By 31 March 2027 the company has taken out ${used}% of the stone. What provision is needed on that date?`,
      conventions: ['Leave out discounting.', BOTH],
      hints: ['Which damage has been done by 31 March 2027?'],
      working: [
        { title: 'Plant and roads', text: `${rupees(total)} × ${build}% = ${rupees((total * build) / 100)}` },
        { title: 'Pits so far', text: `${rupees(total)} × ${100 - build}% × ${used}% = ${rupees((total * (100 - build) * used) / 10_000)}` },
        { title: 'Provision', text: `${rupees((total * build) / 100)} + ${rupees((total * (100 - build) * used) / 10_000)} = ${rupees(answer)}` },
      ],
      explanation: 'A provision covers damage already done. Building the plant created the duty to remove it. The duty to fill the pits grows with the stone that is taken out.',
      answer,
      errors: [
        err(total, 'Provided for the whole cost.', 'Pits not yet dug are damage of the future, and the company can stop digging.', true),
        err((total * build) / 100, 'Left out the pits.', 'A part of the stone has been taken out, and that damage is done.'),
        err((total * used) / 100, 'Took the share of stone for the whole cost.', 'The plant and roads are there in full, whatever is taken out.'),
        err((total * (build + ((100 - build) * (100 - used)) / 100)) / 100, 'Took the stone still in the ground.', 'The duty to fill the pits grows with the stone that has been taken out.'),
        err((total * ((build * used) / 100 + (100 - build))) / 100, 'Applied the share of stone to the plant and not to the pits.', 'The pits grow with the stone taken out.'),
      ],
    };
  },
  check(q) {
    const [build, used] = percents(q) as [number, number];
    const total = amounts(q)[0]!;
    // The whole cost less the pits not yet dug.
    return total - (total * (100 - build) * (100 - used)) / 10_000;
  },
});

// ---------------------------------------------------------------- c4: discounting

const FACTORS = [[8, 2, 0.8573], [8, 3, 0.7938], [9, 3, 0.7722], [10, 2, 0.8264], [10, 3, 0.7513], [10, 4, 0.683], [12, 2, 0.7972], [12, 3, 0.7118]] as const;

const claimPv = figureTemplate({
  id: 'A88.claim-payable-after-years',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [r, t, f] = rng.pick(FACTORS);
    const amount = L * rng.int(20, 90);
    const ind = rng.next() < 0.6;
    const pv = amount * f;
    const answer = ind ? pv : amount;
    const simple = amount / (1 + (r * t) / 100);
    if (!whole(pv)) return null;
    return {
      text: `${pickCompany(rng)} will probably have to pay damages of ${rupees(amount)} to a customer ${t} years after the year-end. The pre-tax discount rate for the risks of this debt is ${r}%, and the effect of time is material. The present value of ₹ 1 due in ${t} years at ${r}% is ${f}. What provision is made at the year-end?`,
      conventions: [ind ? IND_AS : ONLY_AS],
      hints: ['Which set of standards applies, and what does it say about discounting a claim for damages?'],
      working: ind
        ? [{ title: 'Present value', text: `${rupees(amount)} × ${f} = ${rupees(pv)}` }]
        : [{ title: 'Rule of AS 29', text: 'No discounting, except for decommissioning, restoration and similar liabilities in the cost of an asset' }, { title: 'Provision', text: rupees(amount) }],
      explanation: ind
        ? 'Ind AS 37 asks for the present value if the effect of time is material.'
        : 'AS 29 does not allow a provision to be discounted. Its only exception is for decommissioning, restoration and similar liabilities that are part of the cost of property, plant and equipment.',
      answer,
      errors: ind
        ? [
            err(amount, 'Did not discount the sum.', 'Under Ind AS 37 a provision is at present value if the effect of time is material.', true),
            err(simple, 'Discounted with simple interest.', 'Present value uses compound interest, as the factor given does.'),
            err(amount - pv, 'Took the discount.', 'The provision is the present value. The discount is charged over the years to come.'),
            err(amount * (1 - (r * t) / 100), `Took off ${r}% of the sum for each year.`, 'Present value divides by the growth, and does not deduct a share of the sum.'),
            err(amount * (2 - f), 'Added the discount.', 'Money due later is worth less today.'),
          ]
        : [
            err(pv, 'Discounted the sum.', 'That is the rule of Ind AS 37. A claim for damages is not discounted under AS 29.', true),
            err(amount - pv, 'Took the discount.', 'AS 29 allows no discount here, and the discount would not be the provision.'),
            err(amount * (2 - f), 'Added interest for the years to come.', 'The provision is the best estimate of the payment.'),
            err(simple, 'Discounted with simple interest.', 'AS 29 allows no discounting of such a claim.'),
          ],
    };
  },
  check(q) {
    const f = Number(q.prompt.text.match(/at \d+% is (0\.\d+)/)![1]);
    return amounts(q)[0]! * (q.conventions.includes(IND_AS) ? f : 1);
  },
});

const unwinding = figureTemplate({
  id: 'A88.interest-on-a-provision',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const r = rng.pick([8, 10, 12]);
    const pv = 25_000 * rng.int(20, 90);
    const second = rng.bool();
    const i1 = (pv * r) / 100;
    const i2 = ((pv + i1) * r) / 100;
    const t = rng.int(3, 5);
    const due = Math.round(pv * (1 + r / 100) ** t);
    const answer = second ? i2 : i1;
    if (!whole(i1, i2)) return null;
    return {
      text: `On 31 March 2026 ${pickCompany(rng)} made a provision under Ind AS 37 for a payment of ${rupees(due)} due after ${t} years. Discounted at ${r}%, the provision was ${rupees(pv)}. The estimate and the rate have not changed. What does the passage of time cost in the year ${second ? '2027-28, the second year' : '2026-27, the first year'}?`,
      hints: ['The provision grows each year towards the sum to be paid.', ...(second ? ['Interest of the second year is on the provision at its start.'] : [])],
      working: [
        { title: 'First year', text: `${rupees(pv)} × ${r}% = ${rupees(i1)}` },
        ...(second ? [{ title: 'Second year', text: `(${rupees(pv)} + ${rupees(i1)}) × ${r}% = ${rupees(i2)}` }] : []),
      ],
      explanation: 'A discounted provision is raised each year by interest on its opening amount. The increase is a finance cost.',
      answer,
      errors: [
        second
          ? err(i1, 'Took interest on the first amount again.', 'In the second year the provision is larger by the interest of the first.', true)
          : err((due * r) / 100, 'Took interest on the sum to be paid.', 'Interest runs on the present value.', true),
        err((due - pv) / t, 'Spread the discount evenly over the years.', 'The cost grows with the provision.'),
        err(due - pv, 'Took the whole discount in one year.', `It is charged over ${t} years.`),
        second ? err(i1 + i2, 'Took the interest of both years.', 'The question asks for the second year.') : err(i2, 'Took the interest of the second year.', 'The question asks for the first year.'),
        ...(second ? [err((due * r) / 100, 'Took interest on the sum to be paid.', 'Interest runs on the present value.')] : []),
      ],
    };
  },
  check(q) {
    const r = percents(q)[0]! / 100;
    const pv = amounts(q)[1]!;
    return q.prompt.text.includes('second year') ? pv * (1 + r) ** 2 - pv * (1 + r) : pv * r;
  },
});

const newEstimate = figureTemplate({
  id: 'A88.new-estimate-of-a-discounted-provision',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    // Factors for two years and for one, at the same rate.
    const [r, f2, f1] = rng.pick([[8, 0.8573, 0.9259], [10, 0.8264, 0.9091], [12, 0.7972, 0.8929]] as const);
    const old = L * rng.int(20, 80);
    const now = old + L * rng.int(3, 15);
    const open = old * f2;
    const interest = (open * r) / 100;
    const close = now * f1;
    const answer = close - open - interest;
    if (!whole(open, close, answer * 100) || answer < 20_000) return null;
    return {
      text: `${pickCompany(rng)} follows Ind AS. On 31 March 2026 it expected to pay ${rupees(old)} for a claim after two years, and made a provision of ${rupees(open)}. On 31 March 2027 it expects to pay ${rupees(now)}, still on the same date. The discount rate stays at ${r}%, and the present value of ₹ 1 due in one year is ${f1}. How much is charged to profit or loss in 2026-27 for the change in the estimate, apart from interest?`,
      hints: ['What does the provision have to be on 31 March 2027?', 'Raise the opening provision by interest first. What is still missing?'],
      working: [
        { title: 'Provision needed', text: `${rupees(now)} × ${f1} = ${rupees(close)}` },
        { title: 'Opening provision with interest', text: `${rupees(open)} + ${r}% = ${rupees(open + interest)}` },
        { title: 'Change in the estimate', text: `${rupees(close)} − ${rupees(open + interest)} = ${rupees(answer)}` },
      ],
      explanation: 'The provision grows by interest first. What is then missing to reach the new best estimate is a change in the estimate. The two are charged as different kinds of cost.',
      answer,
      errors: [
        err(close - open, 'Did not take out the interest.', 'A part of the increase comes from the passage of time and is a finance cost.', true),
        err(now - old, 'Compared the sums to be paid.', 'The new sum is discounted for the year that is left.'),
        err(interest, 'Gave the interest.', 'The question asks for the change in the estimate.'),
        err(close, 'Gave the closing provision.', 'Most of it was provided a year ago.'),
        err(now - open, 'Did not discount the new sum.', 'It is due only after another year.'),
      ],
    };
  },
  check(q) {
    const [, open, now] = amounts(q) as [number, number, number];
    const f1 = Number(q.prompt.text.match(/one year is (0\.\d+)/)![1]);
    return now * f1 - open * (1 + percents(q)[0]! / 100);
  },
});

// ---------------------------------------------------------------- c5: reimbursement, and the charge of a year

const insurer = figureTemplate({
  id: 'A88.claim-with-an-insurer',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const p = 20_000 * rng.int(30, 90);
    const back = (p * rng.pick([30, 40, 60, 75, 80])) / 100;
    const sure = rng.next() < 0.6;
    const answer = sure ? p - back : p;
    const premium = 10_000 * rng.int(2, 6);
    if (back === p / 2) return null;
    return {
      text: `${pickCompany(rng)} will probably have to pay ${rupees(p)} to a customer hurt by its product. It expects ${rupees(back)} back from its insurer. ${sure ? 'The insurer has confirmed in writing that it will pay as soon as the company settles, so the money is virtually certain.' : 'The insurer disputes the cover, but the company thinks that it will probably get the money.'} Insurance premium of the year was ${rupees(premium)}. What net expense does this claim cause in profit or loss?`,
      conventions: [BOTH],
      hints: ['How sure must the money from the insurer be before it is recorded?'],
      working: [
        { title: 'Provision', text: rupees(p) },
        { title: 'Asset for the insurance money', text: sure ? `${rupees(back)}, as it is virtually certain` : 'None, as it is only probable' },
        { title: 'Net expense', text: sure ? `${rupees(p)} − ${rupees(back)} = ${rupees(answer)}` : rupees(p) },
      ],
      explanation: sure
        ? 'Money to be got back is recorded if it is virtually certain. It is an asset of its own in the balance sheet, and only the expense may be shown net.'
        : 'Money to be got back is recorded only if it is virtually certain. Probable is not enough, so the whole provision is an expense.',
      answer,
      errors: [
        sure
          ? err(p, 'Left out the money from the insurer.', 'It is virtually certain, so it is recorded.', true)
          : err(p - back, 'Deducted the money from the insurer.', 'It is only probable. It has to be virtually certain.', true),
        err(back, 'Took the money from the insurer.', 'The question asks for the expense.'),
        err(p - back / 2, 'Counted half of the money from the insurer.', 'It is recorded in full or not at all.'),
        err(p + premium, 'Added the premium.', 'It is paid for cover and is not caused by this claim.'),
        err(p + back, 'Added the money from the insurer.', 'It would lower the expense.'),
      ],
    };
  },
  check: (q) => amounts(q)[0]! - (q.prompt.text.includes('virtually certain') ? amounts(q)[1]! : 0),
});

const M = { open: 'Provision on 1 April 2026', paid: 'Claims paid in the year', close: 'Provision needed on 31 March 2027', back: 'Money received from suppliers for parts that failed' } as const;
const charge = figureTemplate({
  id: 'A88.charge-of-the-year',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const open = 10_000 * rng.int(20, 70);
    const paid = Math.round((open * rng.pick([0.5, 0.6, 0.8, 0.9])) / 1000) * 1000;
    const close = 10_000 * rng.int(20, 80);
    const back = 5000 * rng.int(4, 14);
    const gross = chargeOfYear(open, paid, close);
    const answer = gross - back;
    if (answer < 40_000 || back >= paid) return null;
    return {
      text: `${pickCompany(rng)} keeps a provision for warranties. What is charged to profit and loss for warranties in 2026-27, net of the money from suppliers?`,
      tables: [money([[M.open, open], [M.paid, paid], [M.close, close], [M.back, back]])],
      conventions: ['Claims are paid out of the provision. Suppliers have a duty to pay for parts that failed. Leave out discounting.'],
      hints: ['How much of the opening provision is left after the claims are paid?'],
      working: [
        { title: 'Left of the opening provision', text: `${rupees(open)} − ${rupees(paid)} = ${rupees(open - paid)}` },
        { title: 'Added to reach the closing one', text: `${rupees(close)} − ${rupees(open - paid)} = ${rupees(gross)}` },
        { title: 'Net of the money from suppliers', text: `${rupees(gross)} − ${rupees(back)} = ${rupees(answer)}` },
      ],
      explanation: 'The charge of a year is what brings the provision to its closing amount after payments. In profit and loss the expense may be shown net of a reimbursement.',
      answer,
      errors: [
        err(gross, 'Left out the money from suppliers.', 'The question asks for the net charge.', true),
        err(close, 'Took the closing provision.', 'A part of it was there already.'),
        err(paid, 'Took the claims paid.', 'They are met out of the provision.'),
        err(gross + back, 'Added the money from suppliers.', 'It lowers the cost.'),
        err(paid + close, 'Added the claims paid to the closing provision.', 'The opening provision has been charged in earlier years.'),
        err(paid - back, 'Took the claims paid less the money from suppliers.', 'The change in the provision is a part of the charge.'),
      ],
    };
  },
  check: (q) => val(q, M.close) - val(q, M.open) + val(q, M.paid) - val(q, M.back),
});

// ---------------------------------------------------------------- c6: onerous contracts

const onerous = figureTemplate({
  id: 'A88.loss-making-contract',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const price = 20_000 * rng.int(40, 150);
    const loss = 20_000 * rng.int(5, 20);
    const cost = price + loss;
    const penalty = 20_000 * rng.int(4, 24);
    if (Math.abs(penalty - loss) < 20_000 || loss > price / 3 || (Math.max(loss, penalty) > 1.9 * Math.min(loss, penalty) && rng.next() < 0.7)) return null;
    const answer = onerousProvision({ benefit: price, cost, penalty });
    const other = Math.max(loss, penalty);
    return {
      text: `${pickCompany(rng)} has a contract to supply machines for ${rupees(price)}. Prices of materials have risen, and it will cost ${rupees(cost)} to make them. Nothing has been made yet. If the company does not supply the machines, it has to pay a penalty of ${rupees(penalty)}. What provision is needed at the year-end?`,
      conventions: [BOTH],
      hints: ['There are two ways out. What does each of them cost?'],
      working: [
        { title: 'If the contract is kept', text: `${rupees(cost)} − ${rupees(price)} = ${rupees(loss)}` },
        { title: 'If it is broken', text: rupees(penalty) },
        { title: 'Provision', text: `The lower: ${rupees(answer)}` },
      ],
      explanation: 'The contract costs more than it brings, so it is onerous. The provision is the least that the company cannot avoid: the lower of the loss in keeping it and the penalty for breaking it.',
      answer,
      errors: [
        err(other, penalty < loss ? 'Took the loss in keeping the contract.' : 'Took the penalty.', 'The company can choose the cheaper way out.', true),
        err(loss + penalty, 'Added the loss and the penalty.', 'It is one or the other.'),
        err((loss + penalty) / 2, 'Took the middle of the two.', 'The company will take the cheaper way out.'),
        err(Math.abs(loss - penalty), 'Took the difference between the loss and the penalty.', 'The provision is one of the two sums.'),
      ],
    };
  },
  check(q) {
    const [price, cost, penalty] = amounts(q) as [number, number, number];
    return cost - price < penalty ? cost - price : penalty;
  },
});

const C = { mat: 'Materials still to be used', lab: 'Wages still to be paid for the contract', dep: 'Share in depreciation of the machine used for this and other contracts', admin: 'Share in the pay of the head office', left: 'Price still to be received', pen: 'Penalty if the contract is given up' } as const;
const fulfil = figureTemplate({
  id: 'A88.cost-of-fulfilling-a-contract',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const mat = 10_000 * rng.int(30, 80);
    const lab = 10_000 * rng.int(20, 60);
    const dep = 10_000 * rng.int(5, 18);
    const admin = 10_000 * rng.int(4, 15);
    const loss = dep + 10_000 * rng.int(-3, 14);
    const left = mat + lab + dep - loss;
    const pen = loss + 10_000 * rng.int(14, 40);
    if (loss < 30_000 || dep === admin || loss === dep) return null;
    return {
      text: `${pickCompany(rng)} follows Ind AS and has begun a contract that will bring a loss. What provision for an onerous contract is needed?`,
      tables: [money([[C.left, left], [C.mat, mat], [C.lab, lab], [C.dep, dep], [C.admin, admin], [C.pen, pen]])],
      conventions: ['The machine itself is not impaired.'],
      hints: ['Which costs relate directly to fulfilling contracts?', 'Compare the loss with the penalty.'],
      working: [
        { title: 'Cost of fulfilling', text: `${rupees(mat)} + ${rupees(lab)} + ${rupees(dep)} = ${rupees(mat + lab + dep)}` },
        { title: 'Loss in keeping the contract', text: `${rupees(mat + lab + dep)} − ${rupees(left)} = ${rupees(loss)}` },
        { title: 'Provision', text: `${rupees(loss)}, below the penalty of ${rupees(pen)}` },
      ],
      explanation: 'Under Ind AS 37 the cost of fulfilling a contract holds all costs that relate directly to it: extra costs such as materials and wages, and a share in other direct costs, such as the depreciation of a machine used for several contracts. General administration stays out.',
      answer: loss,
      errors: [
        err(loss + admin, 'Added the share in the pay of the head office.', 'It does not relate directly to fulfilling contracts.', true),
        ...(loss > dep ? [err(loss - dep, 'Left out the depreciation.', 'A share in costs that relate directly to contracts is included, though the contract does not cause them.')] : []),
        err(pen, 'Took the penalty.', 'It costs less to finish the contract.'),
        err(mat + lab + dep, 'Did not deduct the price still to come.', 'The contract also brings in money.'),
        err(loss + pen, 'Added the penalty.', 'It is owed only if the contract is given up.'),
        err(pen - loss, 'Took the penalty less the loss.', 'The provision is the lower of the two sums.'),
      ],
    };
  },
  check: (q) => Math.min(val(q, C.mat) + val(q, C.lab) + val(q, C.dep) - val(q, C.left), val(q, C.pen)),
});

// ---------------------------------------------------------------- c7: restructuring

const R = { pay: 'Payments to staff who have to leave', rent: 'Compensation for ending the lease of the plant', train: 'Training of staff who move to another plant', sys: 'New software for the other plant', loss: 'Expected losses of the plant until it closes', gain: 'Expected gain on the sale of its land', ads: 'Advertising to win back customers' } as const;
const restructure = figureTemplate({
  id: 'A88.cost-of-closing-a-plant',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const v = () => 10_000 * rng.int(10, 60);
    const [pay, rent, train, sys, loss, gain] = [2 * v(), v(), v(), v(), v(), v()];
    if (new Set([pay, rent, train, sys, loss, gain]).size < 6 || gain >= pay) return null;
    const soft = rng.pick(['sys', 'ads'] as const);
    const answer = pay + rent;
    return {
      text: `In February 2027 ${pickCompany(rng)} announced to its staff a detailed plan to close one of its plants by June 2027. What provision for restructuring is needed on 31 March 2027?`,
      tables: [money([[R.pay, pay], [R.train, train], [R.rent, rent], [R[soft], sys], [R.loss, loss], [R.gain, gain]])],
      conventions: ['The plan meets the conditions of Ind AS 37.', 'The compensation is not part of a lease liability yet.'],
      hints: ['Which costs are caused by the closing itself, and not by the business that goes on?'],
      working: [{ title: 'Costs of the closing itself', text: `${rupees(pay)} + ${rupees(rent)} = ${rupees(answer)}` }],
      explanation: 'The provision holds only direct costs that the restructuring makes necessary and that do not serve the business that goes on. Training, new systems, advertising and future losses belong to later periods. A gain on selling an asset is recorded when it is sold.',
      answer,
      errors: [
        err(answer + train, 'Added the training of staff who stay.', 'It serves the business that goes on.', true),
        err(answer - gain, 'Deducted the gain on the land.', 'A gain is recorded when the asset is sold.'),
        err(answer + loss, 'Added losses until the plant closes.', 'Losses of the future are not provided for.'),
        err(answer + train + sys, `Added training and ${soft === 'sys' ? 'software' : 'advertising'}.`, 'Both serve the business that goes on.'),
        err(pay, 'Left out the compensation for the lease.', 'It is a direct cost of the closing.'),
        err(answer + train + sys + loss - gain, 'Took every line of the plan.', 'Only direct costs of the closing are provided for.'),
      ],
    };
  },
  check: (q) => val(q, R.pay) + val(q, R.rent),
});

export const figureTemplates: Template[] = [
  warranty, range, demand, insurer, onerous,
  joint, claimPv, unwinding, charge, restructure,
  twoYears, rig, newEstimate, fulfil,
].map(twoMarks);
