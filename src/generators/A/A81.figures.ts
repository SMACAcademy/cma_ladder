/**
 * A81 figure templates: net premium and premium earned, reserve for unexpired risk by percentage and by days, claims incurred with
 * reinsurance and from a register, net commission, operating profit and profit after tax. `check` reads the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { at } from '@/engine/accounting/bankAccounts';
import { claimsIncurred, claimsOfYear, netOfReinsurance, premiumEarned, unearnedPremium, type Claim } from '@/engine/accounting/insuranceAccounts';
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, err, figureTemplate, grab, readNumber, sum, val } from '../C/costing.shared';
import { twoMarks } from './company.shared';
import { lakh, lakhs, lk } from './A78.shared';
import { pickInsurer } from './A81.shared';

const all = (q: McqQuestion): number[] => [...q.prompt.text.matchAll(/₹ ([\d,]+)(?: lakh)?/g)].map((m) => readNumber(m[1]));
const rowsOf = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const YEAR = 'for the year ended 31 March 2026';

// ---------------------------------------------------------------- c2: premium

const netPremium = figureTemplate({
  id: 'A81.net-premium',
  conceptId: 'c2',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const f = { direct: 10 * rng.int(80, 300), accepted: 10 * rng.int(10, 50), ceded: 10 * rng.int(15, 70) };
    if (Math.abs(f.accepted - f.ceded) < 40) return null;
    const net = netOfReinsurance(f);
    return {
      text: `The fire department of ${pickInsurer(rng)} has these premiums ${YEAR}. What is its net premium, in ₹ lakh?`,
      tables: [lakhs([['Premium on policies sold to customers', f.direct], ['Premium on reinsurance accepted', f.accepted], ['Premium on reinsurance ceded', f.ceded]])],
      hints: ['“Accepted” brings premium in. “Ceded” passes it on to another insurer.'],
      working: [{ title: 'Net premium', text: `${lk(f.direct)} + ${lk(f.accepted)} − ${lk(f.ceded)} = ${lk(net)}` }],
      explanation: 'Net premium belongs to the risks that stay with the insurer.',
      answer: net,
      errors: [
        err(f.direct - f.accepted + f.ceded, 'Exchanged accepted and ceded.', 'Reinsurance accepted is business of this insurer.', true),
        err(f.direct + f.accepted, 'Left out the reinsurance ceded.', 'That premium was passed on with the risk.'),
        err(f.direct - f.ceded, 'Left out the reinsurance accepted.', 'The insurer has taken over these risks and earns the premium.'),
        err(f.direct + f.accepted + f.ceded, 'Added all three.', 'Premium ceded goes out.'),
      ],
    };
  },
  check: (q) => val(q, 'Premium on policies sold to customers') + val(q, 'Premium on reinsurance accepted') - val(q, 'Premium on reinsurance ceded'),
});

const accrued = figureTemplate({
  id: 'A81.premium-from-cash',
  conceptId: 'c2',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [cash, open, close, ceded] = [10 * rng.int(80, 250), 10 * rng.int(4, 15), 10 * rng.int(16, 30), 10 * rng.int(10, 45)];
    const ans = cash + close - open - ceded;
    if (Math.abs(ans - cash) < 40) return null;
    return {
      text: `In the year ended 31 March 2026 ${pickInsurer(rng)} collected premium of ${lakh(cash)} on its policies. Premium of ${lakh(open)} was outstanding on 1 April 2025 and ${lakh(close)} on 31 March 2026. Premium on reinsurance ceded for the year is ${lakh(ceded)}. What is the net premium of the year, in ₹ lakh?`,
      hints: ['First turn cash into premium of the year.'],
      working: [
        { title: 'Premium of the year', text: `${lk(cash)} + ${lk(close)} − ${lk(open)} = ${lk(cash + close - open)}` },
        { title: 'Net premium', text: `${lk(cash + close - open)} − ${lk(ceded)} = ${lk(ans)}` },
      ],
      explanation: 'Premium still to come from policies of this year counts now. What was outstanding at the start belongs to last year.',
      answer: ans,
      errors: [
        err(cash + open - close - ceded, 'Exchanged the two outstanding sums.', 'The closing sum is added, the opening one deducted.', true),
        err(cash - ceded, 'Took the cash collected.', 'Premium outstanding has to be adjusted.'),
        err(cash + close - open, 'Left out the reinsurance ceded.', 'It lowers the premium kept.'),
        err(cash + close - ceded, 'Left out the opening sum.', 'It was income of last year.'),
      ],
    };
  },
  check: (q) => all(q)[0]! - all(q)[1]! + all(q)[2]! - all(q)[3]!,
});

// ---------------------------------------------------------------- c3: unexpired risk

const byPercent = figureTemplate({
  id: 'A81.reserve-by-percentage',
  conceptId: 'c3',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [fire, marine, misc] = [20 * rng.int(20, 80), 20 * rng.int(10, 40), 20 * rng.int(20, 80)];
    const ans = fire / 2 + marine + misc / 2;
    return {
      text: `${pickInsurer(rng)} has these net premiums ${YEAR}. What reserve for unexpired risk does it need on 31 March 2026, in ₹ lakh?`,
      tables: [lakhs([['Fire', fire], ['Marine hull', marine], ['Miscellaneous', misc]], ['Net premium, ₹ lakh'], 'Class')],
      conventions: ['The reserve is 100% of net premium for marine hull and 50% for the other classes.'],
      hints: ['Two rates are given.'],
      working: [{ title: 'Reserve', text: `${lk(fire)} × 50% + ${lk(marine)} × 100% + ${lk(misc)} × 50% = ${lk(ans)}` }],
      explanation: 'Policies run on after the year end. The reserve keeps back premium for the risk that is still to be carried.',
      answer: ans,
      errors: [
        err((fire + marine + misc) / 2, 'Used 50% for all classes.', 'For marine hull the question gives 100%.', true),
        err(fire + marine / 2 + misc, 'Exchanged the two rates.', '100% goes with marine hull only.'),
        err(marine, 'Took marine hull only.', 'The other classes need 50%.'),
        err(fire + marine + misc / 2, 'Used 100% for fire too.', 'Fire policies need 50% here.'),
      ],
    };
  },
  check: (q) => val(q, 'Fire') * 0.5 + val(q, 'Marine hull') + val(q, 'Miscellaneous') * 0.5,
});

const earned = figureTemplate({
  id: 'A81.premium-earned',
  conceptId: 'c3',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const net = 20 * rng.int(30, 150);
    const open = 10 * Math.round((net * (0.35 + 0.3 * rng.next())) / 10);
    const close = net / 2;
    if (Math.abs(open - close) < 30) return null;
    const ans = premiumEarned(net, { opening: open, closing: close });
    return {
      text: `The fire department of ${pickInsurer(rng)} has a net premium of ${lakh(net)} ${YEAR}. Its reserve for unexpired risk was ${lakh(open)} on 1 April 2025. It keeps a reserve of 50% of the net premium of the year. What is the premium earned, in ₹ lakh?`,
      hints: ['Only the change in the reserve moves the premium.'],
      working: [
        { title: 'Reserve on 31 March 2026', text: `${lk(net)} × 50% = ${lk(close)}` },
        { title: 'Premium earned', text: `${lk(net)} + ${lk(open)} − ${lk(close)} = ${lk(ans)}` },
      ],
      explanation: 'The opening reserve was kept for risks carried this year, so it comes in. The closing reserve is for risks of the next year.',
      answer: ans,
      errors: [
        err(net + close - open, 'Added the closing reserve and deducted the opening one.', 'It is the other way round.', true),
        err(net - close, 'Left out the opening reserve.', 'It is set free in this year.'),
        err(net, 'Left out both reserves.', 'Net premium is not yet premium earned.'),
        err(net + open, 'Left out the closing reserve.', 'Some policies run on into the next year.'),
      ],
    };
  },
  check: (q) => all(q)[0]! * 0.5 + all(q)[1]!,
});

const byDays = figureTemplate({
  id: 'A81.unearned-premium-by-days',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = [0, 1].map(() => {
      const gone = rng.int(40, 325);
      return { premium: 7300 * rng.int(2, 20), gone, left: 365 - gone };
    });
    const ans = sum(p.map((x) => unearnedPremium(x.premium, x.left)));
    const total = sum(p.map((x) => x.premium));
    if (Math.abs(ans / total - 0.5) < 0.04) return null;
    return {
      text: `${pickInsurer(rng)} works out unearned premium policy by policy, by days. Each of these two policies runs for one year of 365 days. What premium is unearned on 31 March 2026?`,
      tables: [table(['Policy', 'Premium, ₹', 'Days that have passed by 31 March 2026'], p.map((x, i) => [String(i + 1), lk(x.premium), String(x.gone)]))],
      hints: ['How many days are still to run?'],
      working: p.map((x, i) => ({ title: `Policy ${i + 1}`, text: `365 − ${x.gone} = ${x.left} days: ${lk(x.premium)} × ${x.left} ÷ 365 = ${lk(unearnedPremium(x.premium, x.left))}` })),
      explanation: 'Premium is earned day by day. What belongs to the days to come is carried to the next year.',
      answer: ans,
      errors: [
        err(total - ans, 'Took the days that have passed.', 'Premium for these days has been earned.', true),
        err(total / 2, 'Used 50% of the premium.', 'The question asks for the method by days.'),
        err(sum(p.map((x) => unearnedPremium(x.premium, x.left, 360))), 'Divided by 360 days.', 'The policies run for 365 days.'),
      ],
    };
  },
  check: (q) => sum(rowsOf(q).map((r) => (readNumber(r[1]) * (365 - readNumber(r[2]))) / 365)),
});

const additional = figureTemplate({
  id: 'A81.premium-earned-with-additional-reserve',
  conceptId: 'c3',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const net = 100 * rng.int(6, 30);
    const extra = rng.pick([5, 10, 15, 20]);
    const [o, oa] = [10 * Math.round((net * (0.35 + 0.2 * rng.next())) / 10), 10 * rng.int(3, 15)];
    const close = at(net, 50 + extra);
    const ans = net + o + oa - close;
    if (Math.abs(o + oa - close) < 30) return null;
    return {
      text: `The fire department of ${pickInsurer(rng)} has a net premium of ${lakh(net)} ${YEAR}. On 1 April 2025 it held a reserve for unexpired risk of ${lakh(o)} and an additional reserve of ${lakh(oa)}. On 31 March 2026 it keeps 50% of the net premium, and another ${extra}% as additional reserve. What is the premium earned, in ₹ lakh?`,
      hints: ['Both parts of the old reserve come in. Both parts of the new one go out.'],
      working: [
        { title: 'Opening reserves', text: `${lk(o)} + ${lk(oa)} = ${lk(o + oa)}` },
        { title: 'Closing reserves', text: `${lk(net)} × ${50 + extra}% = ${lk(close)}` },
        { title: 'Premium earned', text: `${lk(net)} + ${lk(o + oa)} − ${lk(close)} = ${lk(ans)}` },
      ],
      explanation: 'An additional reserve is treated like the normal one. It lowers the income of one year and raises that of the next.',
      answer: ans,
      errors: [
        err(ans + at(net, extra), 'Left out the additional reserve at the end.', 'The insurer wants to keep it as well.', true),
        err(ans - oa, 'Left out the additional reserve at the start.', 'It is set free in this year like the normal one.'),
        err(net - o - oa + close, 'Exchanged the opening and closing reserves.', 'The old reserves come in, the new ones go out.'),
        err(ans + at(net, extra) - oa, 'Left out both additional reserves.', 'They move the premium earned like the normal ones.'),
      ],
    };
  },
  check: (q) => {
    const [net, o, oa] = all(q) as [number, number, number];
    return net + o + oa - (net * (50 + grab(q, /another (\d+)%/))) / 100;
  },
});

// ---------------------------------------------------------------- c4: claims

const claims = figureTemplate({
  id: 'A81.claims-incurred',
  conceptId: 'c4',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [paid, open, close] = [10 * rng.int(40, 200), 10 * rng.int(4, 25), 10 * rng.int(4, 25)];
    if (Math.abs(open - close) < 30) return null;
    const ans = claimsIncurred(paid, { opening: open, closing: close });
    return {
      text: `${pickInsurer(rng)} paid claims of ${lakh(paid)} in the year ended 31 March 2026. Claims outstanding were ${lakh(open)} on 1 April 2025 and ${lakh(close)} on 31 March 2026. What are the claims incurred, in ₹ lakh?`,
      hints: ['Some of the money paid was for losses of last year.'],
      working: [{ title: 'Claims incurred', text: `${lk(paid)} + ${lk(close)} − ${lk(open)} = ${lk(ans)}` }],
      explanation: 'The Revenue Account bears the losses of the year, whether they have been paid or not.',
      answer: ans,
      errors: [
        err(paid + open - close, 'Exchanged the two outstanding sums.', 'The closing sum is added, the opening one deducted.', true),
        err(paid + close, 'Left out the opening sum.', 'These claims were charged last year.'),
        err(paid - open, 'Left out the closing sum.', 'These losses fell in this year.'),
        err(paid, 'Took the claims paid.', 'Payment and loss can fall in different years.'),
      ],
    };
  },
  check: (q) => all(q)[0]! - all(q)[1]! + all(q)[2]!,
});

const reinsured = figureTemplate({
  id: 'A81.claims-with-reinsurance',
  conceptId: 'c4',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [direct, acc, rec, fee, open, close] = [10 * rng.int(60, 200), 10 * rng.int(5, 25), 10 * rng.int(8, 35), 10 * rng.int(2, 6), 10 * rng.int(7, 20), 10 * rng.int(7, 20)];
    if (Math.abs(open - close) < 20 || acc === rec) return null;
    const ans = direct + acc + fee - rec + close - open;
    return {
      text: `What are the claims incurred (net) of the marine department of ${pickInsurer(rng)} ${YEAR}, in ₹ lakh?`,
      tables: [lakhs([['Claims paid on policies sold to customers', direct], ['Claims paid on reinsurance accepted', acc], ['Claims recovered from reinsurers', rec], ['Surveyors’ fees and legal costs of claims', fee], ['Net claims outstanding on 1 April 2025', open], ['Net claims outstanding on 31 March 2026', close]])],
      hints: ['The cost of settling a claim is a part of the claim.'],
      working: [
        { title: 'Net claims paid', text: `${lk(direct)} + ${lk(acc)} + ${lk(fee)} − ${lk(rec)} = ${lk(direct + acc + fee - rec)}` },
        { title: 'Claims incurred', text: `${lk(direct + acc + fee - rec)} + ${lk(close)} − ${lk(open)} = ${lk(ans)}` },
      ],
      explanation: 'What reinsurers pay lowers the claims. The fees of surveyors and lawyers for claims are added to them.',
      answer: ans,
      errors: [
        err(ans - fee, 'Left out the fees.', 'Costs of settling claims belong to claims, not to operating expenses.', true),
        err(ans + rec, 'Left out the recovery from reinsurers.', 'They bear their part of the loss.'),
        err(ans - 2 * (close - open), 'Exchanged the claims outstanding.', 'The closing sum is added, the opening one deducted.'),
        err(ans - acc, 'Left out the reinsurance accepted.', 'The insurer has to pay for risks it has taken over.'),
      ],
    };
  },
  check: (q) => val(q, 'Claims paid on policies sold to customers') + val(q, 'Claims paid on reinsurance accepted') - val(q, 'Claims recovered from reinsurers') + val(q, 'Surveyors’ fees and legal costs of claims') - val(q, 'Net claims outstanding on 1 April 2025') + val(q, 'Net claims outstanding on 31 March 2026'),
});

const Y = (n: number) => `${n}-${String((n + 1) % 100).padStart(2, '0')}`;
const register = figureTemplate({
  id: 'A81.claims-from-a-register',
  conceptId: 'c4',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const t = (a: number, b: number) => 5 * rng.int(a, b);
    const list: Claim[] = [
      { intimated: 2024, paid: 2025, amount: t(3, 14) }, { intimated: 2025, paid: 2025, amount: t(20, 60) }, { intimated: 2025, paid: 2026, amount: t(4, 16) },
      { intimated: 2024, paid: 2024, amount: t(3, 12) }, { intimated: 2023, paid: 2025, amount: t(2, 9) },
    ];
    const rec = t(2, 10);
    const r = claimsOfYear(list, 2025);
    const ans = r.incurred - rec;
    const rows = rng.shuffle(list);
    return {
      text: `The register of ${pickInsurer(rng)} shows the claims below. Reinsurers bear ${lakh(rec)} of the claims reported in 2025-26. What are the net claims incurred in the Revenue Account for 2025-26, in ₹ lakh?`,
      tables: [table(['Reported in', 'Paid in', '₹ lakh'], rows.map((c) => [Y(c.intimated), Y(c.paid), lk(c.amount)]))],
      conventions: ['Years end on 31 March. The insurer provides for a claim in full in the year in which it is reported.'],
      hints: ['Which claims were still open on 1 April 2025, and which on 31 March 2026?'],
      working: [
        { title: 'Paid in 2025-26', text: lk(r.paid) },
        { title: 'Open on 31 March 2026', text: lk(r.closing) },
        { title: 'Open on 1 April 2025', text: lk(r.opening) },
        { title: 'Net claims incurred', text: `${lk(r.paid)} + ${lk(r.closing)} − ${lk(r.opening)} − ${lk(rec)} = ${lk(ans)}` },
      ],
      explanation: 'The result is the sum of all claims reported in the year, less the share of reinsurers. The date of payment does not matter.',
      answer: ans,
      errors: [
        err(r.paid - rec, 'Took the claims paid in the year.', 'Claims open at both ends have to be adjusted.', true),
        err(r.incurred, 'Left out the share of reinsurers.', 'It lowers the loss of the insurer.'),
        err(r.paid + r.closing - rec, 'Left out the claims open at the start.', 'They were charged in the years in which they were reported.'),
        err(r.paid - r.opening - rec, 'Left out the claims open at the end.', 'They were reported in the year.'),
      ],
    };
  },
  check: (q) => sum(rowsOf(q).filter((r) => r[0] === '2025-26').map((r) => readNumber(r[2]))) - all(q)[0]!,
});

// ---------------------------------------------------------------- c5 to c7

const commission = figureTemplate({
  id: 'A81.net-commission',
  conceptId: 'c5',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [direct, acc, ced] = [10 * rng.int(20, 90), 10 * rng.int(3, 14), 10 * rng.int(3, 16)];
    if (Math.abs(acc - ced) < 20) return null;
    const ans = netOfReinsurance({ direct, accepted: acc, ceded: ced });
    return {
      text: `${pickInsurer(rng)} paid commission of ${lakh(direct)} to its agents and ${lakh(acc)} on reinsurance accepted. It received commission of ${lakh(ced)} on reinsurance ceded. What is the net commission in the Revenue Account, in ₹ lakh?`,
      hints: ['Who pays the commission when business is passed on?'],
      working: [{ title: 'Net commission', text: `${lk(direct)} + ${lk(acc)} − ${lk(ced)} = ${lk(ans)}` }],
      explanation: 'An insurer that passes on business is paid commission for it. This lowers its own cost.',
      answer: ans,
      errors: [
        err(direct - acc + ced, 'Exchanged accepted and ceded.', 'Commission on business accepted is a cost.', true),
        err(direct + acc + ced, 'Added all three.', 'Commission on reinsurance ceded comes in.'),
        err(direct + acc, 'Left out the commission received.', 'It is deducted in the same schedule.'),
        err(direct - ced, 'Left out the reinsurance accepted.', 'The other insurer is paid commission for the business it sent.'),
      ],
    };
  },
  check: (q) => all(q)[0]! + all(q)[1]! - all(q)[2]!,
});

const ratio = figureTemplate({
  id: 'A81.claims-ratio',
  conceptId: 'c6',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const net = 20 * rng.int(40, 150);
    const earnedX = 10 * Math.round((net * (rng.bool() ? 0.8 + 0.12 * rng.next() : 1.06 + 0.1 * rng.next())) / 10);
    const incurred = 10 * Math.round((earnedX * (0.55 + 0.35 * rng.next())) / 10);
    const paid = 10 * Math.round((incurred * (rng.bool() ? 0.8 + 0.1 * rng.next() : 1.08 + 0.1 * rng.next())) / 10);
    return {
      text: `What is the incurred claims ratio of ${pickInsurer(rng)} ${YEAR}?`,
      tables: [lakhs([['Net premium', net], ['Premium earned', earnedX], ['Net claims paid', paid], ['Net claims incurred', incurred]])],
      conventions: ['Give the ratio as a percentage to two decimal places.'],
      hints: ['Compare the losses of the year with the premium of the same year.'],
      working: [{ title: 'Ratio', text: `${lk(incurred)} ÷ ${lk(earnedX)} × 100 = ${toDecimals((incurred / earnedX) * 100, 2)}%` }],
      explanation: 'Both figures are on the basis of the year: losses that happened, and premium for risks that were carried.',
      answer: (incurred / earnedX) * 100,
      errors: [
        err((paid / net) * 100, 'Divided claims paid by net premium.', 'Both figures miss the adjustments for the year.', true),
        err((incurred / net) * 100, 'Divided by net premium.', 'Premium earned belongs to the risks of the year.'),
        err((paid / earnedX) * 100, 'Used the claims paid.', 'Claims incurred are the losses of the year.'),
      ],
    };
  },
  check: (q) => (val(q, 'Net claims incurred') / val(q, 'Premium earned')) * 100,
});

const operating = figureTemplate({
  id: 'A81.operating-profit',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const pe = 10 * rng.int(80, 250);
    const inv = 10 * rng.int(6, 25);
    const cl = 10 * Math.round((pe * (0.5 + 0.12 * rng.next())) / 10);
    const com = 10 * Math.round((pe * (0.08 + 0.05 * rng.next())) / 10);
    const op = 10 * Math.round((pe * (0.08 + 0.06 * rng.next())) / 10);
    const div = 10 * rng.int(3, 15);
    const ans = pe + inv - cl - com - op;
    return {
      text: `What is the operating profit in the Fire Revenue Account of ${pickInsurer(rng)} ${YEAR}, in ₹ lakh?`,
      tables: [lakhs([['Premium earned (net)', pe], ['Interest and rent on investments of the policyholders’ funds', inv], ['Claims incurred (net)', cl], ['Commission (net)', com], ['Operating expenses of the insurance business', op], ['Interest on investments of the shareholders’ funds', div]])],
      hints: ['One line belongs to the Profit and Loss Account.'],
      working: [{ title: 'Operating profit', text: `${lk(pe)} + ${lk(inv)} − ${lk(cl)} − ${lk(com)} − ${lk(op)} = ${lk(ans)}` }],
      explanation: 'The Revenue Account takes income on the policyholders’ funds. Income on the shareholders’ funds goes straight to the Profit and Loss Account.',
      answer: ans,
      errors: [
        err(ans + div, 'Added the interest of the shareholders’ funds.', 'It goes to the Profit and Loss Account.', true),
        err(ans - inv, 'Left out the income on the policyholders’ funds.', 'It is a line of the Revenue Account.'),
        err(ans - inv + div, 'Took the wrong investment income.', 'The Revenue Account takes that of the policyholders’ funds.'),
        err(ans + op, 'Left out the operating expenses.', 'Those of the insurance business are charged here.'),
      ],
    };
  },
  check: (q) => val(q, 'Premium earned (net)') + val(q, 'Interest and rent on investments of the policyholders’ funds') - val(q, 'Claims incurred (net)') - val(q, 'Commission (net)') - val(q, 'Operating expenses of the insurance business'),
});

const fromRaw = figureTemplate({
  id: 'A81.operating-profit-from-balances',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const net = 20 * rng.int(50, 130);
    const open = 10 * Math.round((net * (0.4 + 0.2 * rng.next())) / 10);
    const paid = 10 * Math.round((net * (0.35 + 0.1 * rng.next())) / 10);
    const [oc, cc, com, exp] = [10 * rng.int(4, 14), 10 * rng.int(4, 14), 10 * Math.round((net * 0.1) / 10), 10 * Math.round((net * (0.1 + 0.05 * rng.next())) / 10)];
    const ans = net + open - net / 2 - (paid + cc - oc) - com - exp;
    if (ans < 80 || Math.abs(oc - cc) < 20 || Math.abs(open - net / 2) < 30) return null;
    return {
      text: `These figures belong to the fire department of ${pickInsurer(rng)} ${YEAR}. What is its operating profit, in ₹ lakh?`,
      tables: [lakhs([['Net premium', net], ['Reserve for unexpired risk on 1 April 2025', open], ['Net claims paid', paid], ['Claims outstanding on 1 April 2025', oc], ['Claims outstanding on 31 March 2026', cc], ['Net commission', com], ['Operating expenses', exp]])],
      conventions: ['The reserve for unexpired risk on 31 March 2026 is 50% of the net premium.'],
      hints: ['Find premium earned and claims incurred first.'],
      working: [
        { title: 'Premium earned', text: `${lk(net)} + ${lk(open)} − ${lk(net / 2)} = ${lk(net / 2 + open)}` },
        { title: 'Claims incurred', text: `${lk(paid)} + ${lk(cc)} − ${lk(oc)} = ${lk(paid + cc - oc)}` },
        { title: 'Operating profit', text: `${lk(net / 2 + open)} − ${lk(paid + cc - oc)} − ${lk(com)} − ${lk(exp)} = ${lk(ans)}` },
      ],
      explanation: 'Premium and claims are both moved to the year in which the risk was carried and the loss happened.',
      answer: ans,
      errors: [
        err(ans + net / 2 - open, 'Took net premium for premium earned.', 'The change in the reserve for unexpired risk comes first.', true),
        err(ans + 2 * (cc - oc), 'Exchanged the claims outstanding.', 'The closing sum is added to claims, the opening one deducted.'),
        err(ans - open, 'Left out the opening reserve.', 'It is set free in this year.'),
        err(ans + cc, 'Left out the claims open at the end.', 'They are losses of this year.'),
        err(ans - oc, 'Left out the claims open at the start.', 'They were charged last year, so they come off the claims paid.'),
      ],
    };
  },
  check: (q) => val(q, 'Net premium') / 2 + val(q, 'Reserve for unexpired risk on 1 April 2025') - val(q, 'Net claims paid') + val(q, 'Claims outstanding on 1 April 2025') - val(q, 'Claims outstanding on 31 March 2026') - val(q, 'Net commission') - val(q, 'Operating expenses'),
});

const afterTax = figureTemplate({
  id: 'A81.profit-after-tax',
  conceptId: 'c7',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [fire, marine, misc, inv, exp] = [10 * rng.int(20, 70), 10 * rng.int(5, 20), 10 * rng.int(10, 40), 10 * rng.int(8, 30), 10 * rng.int(2, 8)];
    const before = fire - marine + misc + inv - exp;
    if (before < 200 || before % 4) return null;
    const ans = before * 0.75;
    return {
      text: `${pickInsurer(rng)} has these results ${YEAR}. What is its profit after tax, in ₹ lakh?`,
      tables: [lakhs([['Operating profit, fire', fire], ['Operating loss, marine', marine], ['Operating profit, miscellaneous', misc], ['Income on investments of the shareholders’ funds', inv], ['Expenses not related to the insurance business', exp]])],
      conventions: ['Provide for tax at 25% of the profit before tax.'],
      hints: ['One department made a loss.'],
      working: [
        { title: 'Profit before tax', text: `${lk(fire)} − ${lk(marine)} + ${lk(misc)} + ${lk(inv)} − ${lk(exp)} = ${lk(before)}` },
        { title: 'After tax', text: `${lk(before)} × 75% = ${lk(ans)}` },
      ],
      explanation: 'The Profit and Loss Account collects the results of all Revenue Accounts, and adds what belongs to the shareholders’ funds.',
      answer: ans,
      errors: [
        err(before, 'Left out the tax.', 'The question asks for the profit after tax.', true),
        err((before + 2 * marine) * 0.75, 'Added the loss of the marine department.', 'A loss is deducted.'),
        err((before - inv) * 0.75, 'Left out the income of the shareholders’ funds.', 'It is a line of the Profit and Loss Account.'),
        err((before + exp) * 0.75, 'Left out the other expenses.', 'They are charged in the Profit and Loss Account.'),
      ],
    };
  },
  check: (q) => 0.75 * (val(q, 'Operating profit, fire') - val(q, 'Operating loss, marine') + val(q, 'Operating profit, miscellaneous') + val(q, 'Income on investments of the shareholders’ funds') - val(q, 'Expenses not related to the insurance business')),
});

export const figureTemplates: Template[] = [netPremium, accrued, byPercent, earned, byDays, additional, claims, reinsured, register, commission, ratio, operating, fromRaw, afterTax].map(twoMarks);
