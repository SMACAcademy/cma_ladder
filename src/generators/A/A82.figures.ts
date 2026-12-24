/**
 * A82 figure templates: premium with bonus set against it, benefits, the life fund and its correction, the surplus of a valuation
 * and its split, paid-up value and bonus on a policy. `check` reads the printed question.
 */
import { at } from '@/engine/accounting/bankAccounts';
import { claimsIncurred, surplusSplit } from '@/engine/accounting/insuranceAccounts';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import { COUNT, RUPEES, err, figureTemplate, grab, readNumber, rupees, val } from '../C/costing.shared';
import { twoMarks } from './company.shared';
import { lakh, lakhs, lk } from './A78.shared';
import { pickLifeInsurer } from './A81.shared';

const all = (q: McqQuestion): number[] => [...q.prompt.text.matchAll(/₹ ([\d,]+)(?: lakh)?/g)].map((m) => readNumber(m[1]));
const YEAR = 'for the year ended 31 March 2026';

// ---------------------------------------------------------------- c2: premium

const premium = figureTemplate({
  id: 'A82.premium-of-the-year',
  conceptId: 'c2',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const x = { first: 10 * rng.int(30, 90), renew: 10 * rng.int(80, 200), single: 10 * rng.int(8, 40), ced: 10 * rng.int(4, 20), ann: 10 * rng.int(21, 45) };
    const ans = x.first + x.renew + x.single - x.ced;
    return {
      text: `What is the net premium of ${pickLifeInsurer(rng)} ${YEAR}, in ₹ lakh?`,
      tables: [lakhs([['First year premiums', x.first], ['Renewal premiums', x.renew], ['Single premiums', x.single], ['Premium on reinsurance ceded', x.ced], ['Interest on investments', x.ann]])],
      hints: ['Three kinds of premium come in, and one is passed on.'],
      working: [{ title: 'Net premium', text: `${lk(x.first)} + ${lk(x.renew)} + ${lk(x.single)} − ${lk(x.ced)} = ${lk(ans)}` }],
      explanation: 'A single premium pays for the whole policy at once. It is premium of the year in which the policy is sold.',
      answer: ans,
      errors: [
        err(ans + x.ced, 'Left out the reinsurance ceded.', 'It is deducted to find the net premium.', true),
        err(ans - x.single, 'Left out the single premiums.', 'They are a part of the premium schedule.'),
        err(ans + x.ann, 'Added the interest.', 'It is income from investments, on another line.'),
        err(ans + 2 * x.ced, 'Added the reinsurance ceded.', 'This premium goes out.'),
      ],
    };
  },
  check: (q) => val(q, 'First year premiums') + val(q, 'Renewal premiums') + val(q, 'Single premiums') - val(q, 'Premium on reinsurance ceded'),
});

const inReduction = figureTemplate({
  id: 'A82.premium-with-bonus-in-reduction',
  conceptId: 'c2',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [cash, bonus, open, close] = [10 * rng.int(80, 250), 10 * rng.int(3, 15), 10 * rng.int(3, 15), 10 * rng.int(3, 20)];
    if (Math.abs(open - close) < 20 || bonus + close === open) return null;
    const ans = cash + bonus + close - open;
    return {
      text: `${pickLifeInsurer(rng)} received premiums of ${lakh(cash)} in the year ended 31 March 2026. Policyholders had set bonus of ${lakh(bonus)} against their premiums and paid only the rest. Premiums outstanding were ${lakh(open)} on 1 April 2025 and ${lakh(close)} on 31 March 2026. What premium stands in the Revenue Account, in ₹ lakh?`,
      hints: ['Bonus set against a premium is a bonus paid and a premium received.'],
      working: [
        { title: 'Received, with the bonus', text: `${lk(cash)} + ${lk(bonus)} = ${lk(cash + bonus)}` },
        { title: 'Premium of the year', text: `${lk(cash + bonus)} + ${lk(close)} − ${lk(open)} = ${lk(ans)}` },
      ],
      explanation: 'The premium is shown in full, and the same bonus stands among the benefits paid.',
      answer: ans,
      errors: [
        err(ans - bonus, 'Left out the bonus set against premiums.', 'The policyholders owed the full premium.', true),
        err(ans - 2 * bonus, 'Deducted the bonus.', 'The cash received is already after the bonus, so it is added back.'),
        err(ans - 2 * (close - open), 'Exchanged the outstanding premiums.', 'The closing sum is added, the opening one deducted.'),
        err(cash + bonus, 'Left out the outstanding premiums.', 'The account is kept on the accrual basis.'),
        err(ans + open, 'Left out the opening sum.', 'These premiums were income of last year.'),
      ],
    };
  },
  check: (q) => all(q)[0]! + all(q)[1]! - all(q)[2]! + all(q)[3]!,
});

// ---------------------------------------------------------------- c3: benefits

const claims = figureTemplate({
  id: 'A82.claims-of-the-year',
  conceptId: 'c3',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [death, mat, open, close] = [10 * rng.int(20, 80), 10 * rng.int(40, 120), 10 * rng.int(4, 20), 10 * rng.int(4, 20)];
    if (Math.abs(open - close) < 20) return null;
    const ans = claimsIncurred(death + mat, { opening: open, closing: close });
    return {
      text: `${pickLifeInsurer(rng)} paid claims of ${lakh(death)} by death and ${lakh(mat)} by maturity in the year ended 31 March 2026. Claims outstanding were ${lakh(open)} on 1 April 2025 and ${lakh(close)} on 31 March 2026. What claims does the Revenue Account bear, in ₹ lakh?`,
      hints: ['Which of these claims were charged last year?'],
      working: [{ title: 'Claims', text: `${lk(death)} + ${lk(mat)} + ${lk(close)} − ${lk(open)} = ${lk(ans)}` }],
      explanation: 'A claim belongs to the year in which the policy falls due by death or maturity.',
      answer: ans,
      errors: [
        err(death + mat + open - close, 'Exchanged the outstanding claims.', 'The closing sum is added, the opening one deducted.', true),
        err(death + mat, 'Took the claims paid.', 'Claims outstanding have to be adjusted.'),
        err(death + mat + close, 'Left out the opening claims.', 'They were charged last year.'),
        err(ans - mat, 'Left out the claims by maturity.', 'In life insurance a policy also falls due at the end of its term.'),
      ],
    };
  },
  check: (q) => all(q)[0]! + all(q)[1]! - all(q)[2]! + all(q)[3]!,
});

const benefits = figureTemplate({
  id: 'A82.benefits-paid',
  conceptId: 'c3',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const x = { claims: 10 * rng.int(60, 180), ann: 10 * rng.int(4, 15), sur: 10 * rng.int(6, 25), cash: 10 * rng.int(3, 12), rec: 10 * rng.int(4, 18), cons: 10 * rng.int(16, 40), com: 10 * rng.int(8, 28) };
    const ans = x.claims + x.ann + x.sur + x.cash - x.rec;
    return {
      text: `What is the total of Benefits Paid (net) of ${pickLifeInsurer(rng)} ${YEAR}, in ₹ lakh?`,
      tables: [lakhs([['Claims by death and maturity, adjusted for outstanding claims', x.claims], ['Annuities paid', x.ann], ['Surrenders', x.sur], ['Bonus paid in cash', x.cash], ['Claims recovered from reinsurers', x.rec], ['Consideration received for annuities granted', x.cons], ['Commission to agents', x.com]])],
      hints: ['What do policyholders receive? Two lines are not benefits.'],
      working: [{ title: 'Benefits paid', text: `${lk(x.claims)} + ${lk(x.ann)} + ${lk(x.sur)} + ${lk(x.cash)} − ${lk(x.rec)} = ${lk(ans)}` }],
      explanation: 'Claims, annuities, surrenders and bonuses go to policyholders. What reinsurers bear is deducted.',
      answer: ans,
      errors: [
        err(ans + x.rec, 'Left out what reinsurers bear.', 'Benefits are shown after reinsurance.', true),
        err(ans - x.sur, 'Left out the surrenders.', 'A surrender value is paid to a policyholder who gives up the policy.'),
        err(ans - x.ann + x.cons, 'Took the sum received for annuities in place of the annuities paid.', 'The consideration is income. The yearly payments are the benefit.'),
        err(ans + x.com, 'Added the commission.', 'It goes to agents and has a line of its own.'),
        err(ans - x.cash, 'Left out the bonus paid in cash.', 'It is a benefit of the policyholders.'),
      ],
    };
  },
  check: (q) => val(q, 'Claims by death and maturity, adjusted for outstanding claims') + val(q, 'Annuities paid') + val(q, 'Surrenders') + val(q, 'Bonus paid in cash') - val(q, 'Claims recovered from reinsurers'),
});

const paidUp = figureTemplate({
  id: 'A82.paid-up-value',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const term = rng.pick([15, 16, 20, 25]);
    const done = rng.int(4, term - 3);
    if (done * 2 === term) return null;
    const unit = 5000 * rng.int(2, 12);
    const assured = unit * term;
    const ans = unit * done;
    return {
      text: `A policyholder has a policy for ${rupees(assured)} with ${term} yearly premiums. After ${done} premiums the policyholder stops paying, and the insurer makes the policy paid-up. What is the paid-up value?`,
      conventions: ['No bonus has been added to the policy.'],
      hints: ['The cover shrinks in proportion to the premiums paid.'],
      working: [{ title: 'Paid-up value', text: `${lk(assured)} × ${done} ÷ ${term} = ${lk(ans)}` }],
      explanation: 'The policy goes on for a smaller sum, and no more premiums are due.',
      answer: ans,
      errors: [
        err(assured - ans, 'Took the premiums that were not paid.', 'The value follows the premiums that were paid.', true),
        err(assured, 'Took the full sum assured.', 'It would need all the premiums.'),
        err(assured / 2, 'Took half of the sum assured.', 'The share is worked out from the number of premiums.'),
      ],
    };
  },
  check: (q) => (all(q)[0]! * grab(q, /After (\d+) premiums/)) / grab(q, /with (\d+) yearly/),
});

// ---------------------------------------------------------------- c4, c5: the life fund

const fund = figureTemplate({
  id: 'A82.life-fund-at-the-end',
  conceptId: 'c4',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const x = { open: 100 * rng.int(30, 90), prem: 10 * rng.int(90, 200), inv: 10 * rng.int(20, 60), ben: 10 * rng.int(60, 150), com: 10 * rng.int(5, 15), exp: 10 * rng.int(5, 20), cap: 100 * rng.int(4, 12) };
    const add = x.prem + x.inv - x.ben - x.com - x.exp;
    if (Math.abs(add) < 80) return null;
    const ans = x.open + add;
    return {
      text: `What is the life fund of ${pickLifeInsurer(rng)} on 31 March 2026, before any valuation, in ₹ lakh?`,
      tables: [lakhs([['Life fund on 1 April 2025', x.open], ['Net premium', x.prem], ['Interest, dividend and rent on the policyholders’ investments', x.inv], ['Benefits paid (net)', x.ben], ['Commission', x.com], ['Operating expenses', x.exp], ['Share capital issued during the year', x.cap]])],
      hints: ['Start from the old fund. One line belongs to the shareholders.'],
      working: [{ title: 'Life fund', text: `${lk(x.open)} + ${lk(x.prem)} + ${lk(x.inv)} − ${lk(x.ben)} − ${lk(x.com)} − ${lk(x.exp)} = ${lk(ans)}` }],
      explanation: 'The fund grows by premiums and income and falls by benefits and expenses. Share capital is money of the owners.',
      answer: ans,
      errors: [
        err(ans + x.cap, 'Added the share capital.', 'It belongs to the shareholders’ funds.', true),
        err(ans - x.inv, 'Left out the income on investments.', 'It is earned with the policyholders’ money.'),
        err(ans + x.com + x.exp, 'Left out commission and expenses.', 'The costs of life business are met from the fund.'),
        err(ans + 2 * x.ben, 'Added the benefits.', 'They are paid out of the fund.'),
      ],
    };
  },
  check: (q) => val(q, 'Life fund on 1 April 2025') + val(q, 'Net premium') + val(q, 'Interest, dividend and rent on the policyholders’ investments') - val(q, 'Benefits paid (net)') - val(q, 'Commission') - val(q, 'Operating expenses'),
});

const corrected = figureTemplate({
  id: 'A82.corrected-life-fund',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const t = (a: number, b: number) => 1000 * rng.int(a, b);
    const f = 10_000 * rng.int(60, 180);
    const [int, prem, red, cl, rec] = [t(30, 90), t(20, 80), t(12, 40), t(60, 160), t(10, 50)];
    const ans = f + int + prem - cl + rec;
    if (Math.abs(ans - f) < 15_000 || Math.abs(prem - rec) < 5000) return null;
    return {
      text: `The Revenue Account of ${pickLifeInsurer(rng)} shows a life fund of ${rupees(f)} on 31 March 2026. The five items below have not been entered yet. What is the correct life fund?`,
      tables: [lakhs([['Interest accrued on investments', int], ['Premiums outstanding', prem], ['Bonus used in reduction of premiums', red], ['Claims reported but not yet admitted', cl], ['Share of these claims that reinsurers will bear', rec]], ['₹'])],
      conventions: ['Neither the bonus used in reduction of premiums nor the premium it paid for has been entered.'],
      hints: ['One of the five items has two sides that cancel each other.'],
      working: [
        { title: 'To be added', text: `${lk(int)} + ${lk(prem)} + ${lk(rec)} = ${lk(int + prem + rec)}` },
        { title: 'To be deducted', text: lk(cl) },
        { title: 'Bonus in reduction of premiums', text: `+ ${lk(red)} premium − ${lk(red)} bonus = 0` },
        { title: 'Correct life fund', text: `${lk(f)} + ${lk(int + prem + rec)} − ${lk(cl)} = ${lk(ans)}` },
      ],
      explanation: 'The bonus is a benefit paid, and the same sum is premium received. Together they leave the fund unchanged.',
      answer: ans,
      errors: [
        err(ans - red, 'Deducted the bonus and forgot the premium it paid for.', 'The same sum is premium income.', true),
        err(ans + red, 'Added the premium and forgot the bonus.', 'The same sum is a benefit paid.'),
        err(ans - rec, 'Left out the share of the reinsurers.', 'They bear a part of the claims.'),
        err(ans + cl, 'Left out the claims that are not yet admitted.', 'A claim that has been reported is provided for.'),
        err(ans - 2 * int, 'Deducted the interest accrued.', 'It is income that has been earned.'),
      ],
    };
  },
  check: (q) => all(q)[0]! + val(q, 'Interest accrued on investments') + val(q, 'Premiums outstanding') - val(q, 'Claims reported but not yet admitted') + val(q, 'Share of these claims that reinsurers will bear'),
});

const twoOmissions = figureTemplate({
  id: 'A82.life-fund-with-two-omissions',
  conceptId: 'c5',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const f = 100 * rng.int(20, 80);
    const prem = 20 * rng.int(4, 15);
    const pct = rng.pick([5, 10]);
    const exp = 2 * rng.int(6, 25);
    const net = prem - at(prem, pct);
    const ans = f + net - exp;
    if (Math.abs(net - exp) < 16) return null;
    return {
      text: `The life fund of ${pickLifeInsurer(rng)} stands at ${lakh(f)}. Two things have been left out: premiums outstanding of ${lakh(prem)}, on which agents will receive a commission of ${pct}%, and expenses payable of ${lakh(exp)}. What is the correct fund, in ₹ lakh?`,
      hints: ['The outstanding premium brings a cost with it.'],
      working: [
        { title: 'Premium less commission', text: `${lk(prem)} − ${lk(prem)} × ${pct}% = ${lk(net)}` },
        { title: 'Correct fund', text: `${lk(f)} + ${lk(net)} − ${lk(exp)} = ${lk(ans)}` },
      ],
      explanation: 'Income that was left out raises the fund. The commission on it and the unpaid expenses lower it.',
      answer: ans,
      errors: [
        err(f + prem - exp, 'Left out the commission.', 'It is owed on the premium that is now counted.', true),
        err(f - net + exp, 'Turned both corrections round.', 'Premium raises the fund, expenses lower it.'),
        err(f + net + exp, 'Added the expenses.', 'They have to be paid from the fund.'),
        err(f + net, 'Left out the expenses.', 'They belong to the year although they are unpaid.'),
        err(f - exp, 'Left out the premium.', 'It belongs to the year.'),
      ],
    };
  },
  check: (q) => all(q)[0]! + (all(q)[1]! * (100 - grab(q, /commission of (\d+)%/))) / 100 - all(q)[2]!,
});

// ---------------------------------------------------------------- c6, c7: valuation, surplus and bonus

const liability = figureTemplate({
  id: 'A82.net-liability',
  conceptId: 'c6',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const claimsPv = 100 * rng.int(50, 120);
    const premPv = 100 * Math.round((claimsPv * (0.3 + 0.2 * rng.next())) / 100);
    const cost = 10 * rng.int(20, 60);
    const ans = claimsPv + cost - premPv;
    return {
      text: `The actuary of ${pickLifeInsurer(rng)} puts the present value of all future benefits under its policies at ${lakh(claimsPv)}, that of the costs of running them at ${lakh(cost)}, and that of all premiums still to come at ${lakh(premPv)}. What is the net liability under the policies, in ₹ lakh?`,
      hints: ['What has to be paid, less what will still come in.'],
      working: [{ title: 'Net liability', text: `${lk(claimsPv)} + ${lk(cost)} − ${lk(premPv)} = ${lk(ans)}` }],
      explanation: 'The life fund has to cover this amount. Only what is above it is a surplus.',
      answer: ans,
      errors: [
        err(claimsPv + cost, 'Left out the premiums still to come.', 'They will pay for a part of the benefits.', true),
        err(claimsPv - premPv, 'Left out the costs.', 'The policies have to be looked after until they end.'),
        err(claimsPv - cost - premPv, 'Deducted the costs.', 'They have to be paid too.'),
        err(claimsPv + cost + premPv, 'Added the premiums.', 'They come in and lower the burden.'),
      ],
    };
  },
  check: (q) => all(q)[0]! + all(q)[1]! - all(q)[2]!,
});

const surplus = figureTemplate({
  id: 'A82.surplus-with-interim-bonus',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const liab = 100 * rng.int(40, 120);
    const shown = 20 * rng.int(15, 60);
    const interim = 20 * rng.int(3, 14);
    if (interim > shown / 2) return null;
    const s = surplusSplit({ fund: liab + shown, liability: liab, interimBonus: interim, share: 90 });
    return {
      text: `On 31 March 2026 the life fund of ${pickLifeInsurer(rng)} is ${lakh(liab + shown)}. The actuary values the net liability under the policies at ${lakh(liab)}. During the year an interim bonus of ${lakh(interim)} was paid out of the fund. What is the surplus of the year for distribution, in ₹ lakh?`,
      hints: ['The interim bonus is a part of the surplus that was paid early.'],
      working: [
        { title: 'Surplus in the valuation balance sheet', text: `${lk(liab + shown)} − ${lk(liab)} = ${lk(shown)}` },
        { title: 'With the interim bonus', text: `${lk(shown)} + ${lk(interim)} = ${lk(s.surplus)}` },
      ],
      explanation: 'The interim bonus has left the fund already. It is added back to find what the year has earned.',
      answer: s.surplus,
      errors: [
        err(shown, 'Left out the interim bonus.', 'It has lowered the fund, although it is a share in the surplus.', true),
        err(shown - interim, 'Deducted the interim bonus.', 'The fund is already lower by it.'),
        err(at(s.surplus, 90), 'Took the policyholders’ share.', 'The question asks for the whole surplus.'),
        err(shown + 2 * interim, 'Took the bonus off the net liability as well.', 'The actuary’s figure stays as it is. The bonus is added once.'),
      ],
    };
  },
  check: (q) => all(q)[0]! - all(q)[1]! + all(q)[2]!,
});

const shareholders = figureTemplate({
  id: 'A82.share-of-the-shareholders',
  conceptId: 'c7',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const par = 20 * rng.int(20, 80);
    const non = 10 * rng.int(5, 30);
    const ans = at(par, 10) + non;
    return {
      text: `The valuation of ${pickLifeInsurer(rng)} shows a surplus of ${lakh(par)} on policies with profits and of ${lakh(non)} on policies without profits. The shareholders take the most that the Insurance Act allows. How much goes to them, in ₹ lakh?`,
      conventions: ['Shareholders may take up to 10% of the surplus on policies with profits, and the whole surplus on other policies.'],
      hints: ['Two kinds of policies, two rules.'],
      working: [{ title: 'Shareholders', text: `${lk(par)} × 10% + ${lk(non)} = ${lk(ans)}` }],
      explanation: 'Holders of policies without profits were promised fixed sums. The result of these policies belongs to the owners.',
      answer: ans,
      errors: [
        err(at(par + non, 10), 'Took 10% of both.', 'On policies without profits there is no share for policyholders.', true),
        err(at(par, 10), 'Left out the policies without profits.', 'Their surplus may go to the shareholders in full.'),
        err(at(par, 90), 'Took the share of the policyholders.', 'The shareholders have the other 10%, and the second surplus.'),
        err(par + at(non, 10), 'Exchanged the two rules.', 'The limit of 10% holds for policies with profits.'),
        err(at(par, 10) + at(non, 90), 'Gave 10% of the second surplus to policyholders.', 'They have no share in it.'),
      ],
    };
  },
  check: (q) => all(q)[0]! / 10 + all(q)[1]!,
});

const due = figureTemplate({
  id: 'A82.bonus-due-to-policyholders',
  conceptId: 'c7',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const liab = 100 * rng.int(40, 120);
    const interim = 10 * rng.int(4, 16);
    const keep = 10 * rng.int(4, 20);
    const split = 100 * rng.int(3, 14);
    const shown = split + keep - interim;
    const ans = at(split, 90) - interim;
    if (ans < 100 || shown < 100) return null;
    return {
      text: `On 31 March 2026 ${pickLifeInsurer(rng)} has a life fund of ${lakh(liab + shown)} and a net liability under its policies of ${lakh(liab)}. An interim bonus of ${lakh(interim)} was paid out of the fund during the year. ${lakh(keep)} of the surplus is to be carried forward, and the rest is split between policyholders and shareholders in the ratio 90 : 10. How much bonus is still due to the policyholders, in ₹ lakh?`,
      conventions: ['All policies are with profits.'],
      hints: ['Add the interim bonus back, take off what is carried forward, split, and then deduct what the policyholders have had.'],
      working: [
        { title: 'Surplus', text: `${lk(liab + shown)} − ${lk(liab)} + ${lk(interim)} = ${lk(shown + interim)}` },
        { title: 'To be split', text: `${lk(shown + interim)} − ${lk(keep)} = ${lk(split)}` },
        { title: 'Policyholders’ share', text: `${lk(split)} × 90% = ${lk(at(split, 90))}` },
        { title: 'Still due', text: `${lk(at(split, 90))} − ${lk(interim)} = ${lk(ans)}` },
      ],
      explanation: 'The interim bonus is a part of the policyholders’ 90%, paid early.',
      answer: ans,
      errors: [
        err(at(split, 90), 'Did not deduct the interim bonus.', 'The policyholders have had it already.', true),
        err(at(split + keep, 90) - interim, 'Split the whole surplus.', 'What is carried forward is taken off first.'),
        err(at(split - interim, 90) - interim, 'Did not add the interim bonus back.', 'It was paid out of the fund, so the surplus shown is too low.'),
        err(at(split - interim, 90), 'Split the surplus without the interim bonus, and stopped there.', 'The bonus is a part of the surplus and of the policyholders’ share.'),
      ],
    };
  },
  check: (q) => {
    const [f, l, i, k] = all(q) as [number, number, number, number];
    return (f - l + i - k) * 0.9 - i;
  },
});

const perThousand = figureTemplate({
  id: 'A82.rate-of-bonus',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const rate = rng.int(20, 60);
    const assured = 1000 * rng.int(8, 30);
    const still = (assured * rate) / 1000;
    // The share has to be a multiple of nine, so that the surplus is a whole number.
    const interim = 27 - (still % 9) + 9 * rng.int(1, 9);
    const share = still + interim;
    if (interim > still / 2) return null;
    const s = (share / 9) * 10;
    return {
      text: `${pickLifeInsurer(rng)} has a surplus of ${lakh(s)}, with an interim bonus of ${lakh(interim)} already added back. 90% of it belongs to the policyholders. The sums assured under all policies with profits are ${lakh(assured)}. What reversionary bonus can be declared for each ₹ 1,000 assured?`,
      hints: ['First find what is still due to the policyholders.'],
      working: [
        { title: 'Policyholders’ share', text: `${lk(s)} × 90% = ${lk(share)}` },
        { title: 'Still due', text: `${lk(share)} − ${lk(interim)} = ${lk(still)}` },
        { title: 'For each ₹ 1,000', text: `${lk(still)} ÷ ${lk(assured)} × 1,000 = ${rate}` },
      ],
      explanation: 'A reversionary bonus is added to the policy and paid with it. It is declared as an amount for each ₹ 1,000 of the sum assured.',
      answer: rate,
      errors: [
        err((share / assured) * 1000, 'Did not deduct the interim bonus.', 'It has been paid out of the same share.', true),
        err(((s - interim) / assured) * 1000, 'Left out the split with the shareholders.', 'Only 90% belongs to the policyholders.'),
        err((s / assured) * 1000, 'Divided the whole surplus.', 'Both the split and the interim bonus come first.'),
        err(((share - 2 * interim) / assured) * 1000, 'Deducted the interim bonus twice.', 'It comes off the policyholders’ share once.'),
        err(((still * 0.9) / assured) * 1000, 'Took 90% twice.', 'The shareholders have had their part already.'),
      ],
    };
  },
  check: (q) => {
    const [s, i, a] = all(q) as [number, number, number];
    return ((s * 0.9 - i) * 1000) / a;
  },
});

const maturity = figureTemplate({
  id: 'A82.sum-paid-at-maturity',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const assured = 100_000 * rng.int(2, 15);
    const rate = rng.int(30, 55);
    const years = rng.pick([10, 12, 15, 20]);
    const bonus = (assured * rate * years) / 1000;
    return {
      text: `A policy for ${rupees(assured)} matures after ${years} years. A simple reversionary bonus of ${rupees(rate)} for each ₹ 1,000 of the sum assured was declared in every one of these years. How much does the insurer pay at maturity?`,
      hints: ['The bonus of each year waits until the policy is paid.'],
      working: [
        { title: 'Bonus', text: `${lk(assured)} × ${rate} ÷ 1,000 × ${years} = ${lk(bonus)}` },
        { title: 'Paid at maturity', text: `${lk(assured)} + ${lk(bonus)} = ${lk(assured + bonus)}` },
      ],
      explanation: 'A simple reversionary bonus is worked on the sum assured only. It is added to the policy each year and paid at the end.',
      answer: assured + bonus,
      errors: [
        err(assured + bonus / years, 'Added the bonus of one year.', 'Bonus was declared in every year.', true),
        err(bonus, 'Took the bonus alone.', 'The sum assured is paid as well.'),
        err(assured, 'Left out the bonus.', 'A policy with profits is paid with all its bonuses.'),
        err(Math.round(assured * (1 + rate / 1000) ** years), 'Worked the bonus on earlier bonuses too.', 'A simple bonus is worked on the sum assured only.'),
        err(assured + (bonus * (years + 1)) / years, 'Counted one year too many.', `The bonus was declared in ${years} years.`),
      ],
    };
  },
  check: (q) => {
    const [a, r] = all(q) as [number, number];
    return a * (1 + (r * grab(q, /after (\d+) years/)) / 1000);
  },
});

export const figureTemplates: Template[] = [premium, inReduction, claims, benefits, paidUp, fund, corrected, twoOmissions, liability, surplus, shareholders, due, perThousand, maturity].map(twoMarks);
