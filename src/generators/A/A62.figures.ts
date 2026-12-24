/**
 * A62 figure templates: grants for machines by both methods, straight line and reducing balance, grants for
 * expenses, capital reserve, refunds by each method, and the refund under Ind AS 20.
 * Each `check` works the figure again from the printed question.
 */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import { RUPEES, amounts, err, figureTemplate, grab, percents, rupees as r, val } from '../C/costing.shared';
import { pickCompany, twoMarks, whole } from './A60.shared';

const SLM = 'Straight-line method, with no residual value.';
const life = (q: McqQuestion) => grab(q, /life of (\d+) years/);

// ---------------------------------------------------------------- c2: deducted from cost

const netDepreciation = figureTemplate({
  id: 'A62.depreciation-with-the-grant-deducted',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const n = rng.pick([5, 8, 10]);
    const residual = rng.step(20_000, 1_00_000, 10_000);
    const grant = n * rng.step(20_000, 60_000, 5000);
    const base = n * rng.step(1_00_000, 2_50_000, 10_000);
    const cost = base + grant + residual;
    const answer = base / n;
    return {
      text: `${pickCompany(rng)} bought a machine for ${r(cost)} and received a government grant of ${r(grant)} for it. The machine has a life of ${n} years and a residual value of ${r(residual)}. The company deducts grants from the cost of the asset. What is the depreciation for a full year?`,
      conventions: ['Straight-line method.'],
      hints: ['What has the machine cost the company after the grant?'],
      working: [
        { title: 'Cost after the grant', text: `${r(cost)} - ${r(grant)} = ${r(cost - grant)}` },
        { title: 'Depreciable amount', text: `${r(cost - grant)} - ${r(residual)} = ${r(base)}` },
        { title: 'Depreciation', text: `${r(base)} ÷ ${n} = ${r(answer)}` },
      ],
      explanation: 'The grant reaches the statement of profit and loss as a lower charge for depreciation in each year.',
      answer,
      errors: [
        err((cost - residual) / n, 'Left out the grant.', 'Under this method the grant lowers the cost that is written off.', true),
        err((cost - grant) / n, 'Left out the residual value.', 'It will be recovered at the end, so it is not written off.'),
        err((cost + grant - residual) / n, 'Added the grant to the cost.', 'A grant reduces what the machine has cost.'),
        err((base - grant) / n, 'Deducted the grant twice.', 'It comes off the cost only once.'),
        err((base - residual) / n, 'Deducted the residual value twice.', 'It comes off once.'),
      ],
    };
  },
  check: (q) => {
    const [cost = NaN, grant = NaN, residual = NaN] = amounts(q);
    return (cost - grant - residual) / life(q);
  },
});

const reducing = figureTemplate({
  id: 'A62.book-value-after-two-years',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const pct = rng.pick([10, 15, 20]);
    const cost = rng.step(10_00_000, 30_00_000, 1_00_000);
    const grant = (cost * rng.pick([15, 20, 25, 30])) / 100;
    const keep = 1 - pct / 100;
    const net = cost - grant;
    const answer = net * keep * keep;
    if (!whole(answer)) return null;
    return {
      text: `${pickCompany(rng)} bought a plant for ${r(cost)} on 1 April 2025. A government grant of ${r(grant)} was received on the same day and deducted from the cost. Depreciation is ${pct}% a year by the reducing balance method. At what amount does the plant stand on 31 March 2027?`,
      hints: ['Begin with the cost after the grant. Two years have gone by.'],
      working: [
        { title: 'Cost after the grant', text: `${r(cost)} - ${r(grant)} = ${r(net)}` },
        { title: '31 March 2026', text: `${r(net)} - ${pct}% = ${r(net * keep)}` },
        { title: '31 March 2027', text: `${r(net * keep)} - ${pct}% = ${r(answer)}` },
      ],
      explanation: 'With the deduction method the reducing balance starts from the net cost.',
      answer,
      errors: [
        err(cost * keep * keep, 'Left the grant out.', 'The company deducts grants from the asset.', true),
        err(cost * keep * keep - grant, 'Deducted the grant at the end.', 'It is deducted on the day the plant is bought, before any depreciation.'),
        err(net * (1 - (2 * pct) / 100), 'Charged the second year on the first cost.', 'With a reducing balance the charge of the second year is on what is left.'),
        err(net * keep, 'Charged one year only.', 'Two years have gone by.'),
        err(net * keep * keep * keep, 'Charged three years.', 'From 1 April 2025 to 31 March 2027 is two years.'),
      ],
    };
  },
  check: (q) => {
    const [cost = NaN, grant = NaN] = amounts(q);
    return (cost - grant) * (1 - (percents(q)[0] as number) / 100) ** 2;
  },
});

// ---------------------------------------------------------------- c3: deferred income

const released = figureTemplate({
  id: 'A62.grant-released-in-the-first-year',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const n = rng.pick([5, 8, 10]);
    const months = rng.pick([6, 9]);
    const start = months === 6 ? '1 October 2026' : '1 July 2026';
    const grant = n * rng.step(24_000, 96_000, 4000);
    const cost = grant * rng.pick([3, 4, 5]);
    const answer = ((grant / n) * months) / 12;
    if (!whole(answer)) return null;
    return {
      text: `${pickCompany(rng)} received a government grant of ${r(grant)} for a machine that cost ${r(cost)}. The machine has a life of ${n} years and was ready for use on ${start}. Grants for assets are kept as deferred income. How much of the grant is taken to income in the year ended 31 March 2027?`,
      conventions: [`${SLM} Depreciation is charged by months.`],
      hints: ['The release goes with the depreciation. For how many months is it charged?'],
      working: [
        { title: 'For a full year', text: `${r(grant)} ÷ ${n} = ${r(grant / n)}` },
        { title: 'For this year', text: `${r(grant / n)} × ${months}/12 = ${r(answer)}` },
      ],
      explanation: `Depreciation is charged for ${months} months, and the grant is released in the same proportion. The rest stays as deferred income.`,
      answer,
      errors: [
        err(grant / n, 'Released a full year.', `Depreciation is charged for only ${months} months.`, true),
        err((grant / n) * (1 - months / 12), 'Counted the months before the machine was ready.', `From ${start} to 31 March there are ${months} months.`),
        err(((grant / n) * (months - 1)) / 12, 'Counted one month too few.', `From ${start} to 31 March there are ${months} months.`),
        err(((cost - grant) / n) * (months / 12), 'Found the depreciation under the other method.', 'The question asks for the part of the grant that is released.'),
        err(grant, 'Took the whole grant to income.', 'It is spread over the life of the machine.'),
        err(((cost / n) * months) / 12, 'Found the depreciation on the machine.', 'The question asks for the release of the grant.'),
      ],
    };
  },
  check: (q) => (((amounts(q)[0] as number) / life(q)) * (/October/.test(q.prompt.text) ? 6 : 9)) / 12,
});

const secondYear = figureTemplate({
  id: 'A62.deferred-grant-with-reducing-balance',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const pct = rng.pick([10, 15, 20, 25]);
    const cost = rng.step(12_00_000, 40_00_000, 2_00_000);
    const grant = (cost * rng.pick([15, 20, 25])) / 100;
    const k = pct / 100;
    const answer = grant * (1 - k) * k;
    if (!whole(answer, grant * k)) return null;
    return {
      text: `${pickCompany(rng)} bought a plant for ${r(cost)} on 1 April 2025 and received a government grant of ${r(grant)} for it on that day. The plant is depreciated at ${pct}% a year by the reducing balance method. The grant is kept as deferred income. How much of it is taken to income in the **second** year, 2026-27?`,
      hints: ['The grant is released in the proportion of depreciation. How does depreciation move from year to year?'],
      working: [
        { title: 'Released in 2025-26', text: `${pct}% of ${r(grant)} = ${r(grant * k)}` },
        { title: 'Balance', text: `${r(grant)} - ${r(grant * k)} = ${r(grant * (1 - k))}` },
        { title: 'Released in 2026-27', text: `${pct}% of ${r(grant * (1 - k))} = ${r(answer)}` },
      ],
      explanation: 'Depreciation of the second year is on the reduced balance of the plant. The grant follows it, on its own reduced balance.',
      answer,
      errors: [
        err(grant * k, 'Released the same sum as in the first year.', 'With a reducing balance the depreciation falls, and the release falls with it.', true),
        err(grant * (1 - k), 'Gave the balance that is left after the first year.', 'Only a part of that balance is released.'),
        err(cost * (1 - k) * k, 'Found the depreciation on the plant.', 'The question asks for the release of the grant.'),
        err(grant * (1 - k) * (1 - k) * k, 'Found the release of the third year.', '2026-27 is the second year.'),
        err(grant * k * k, 'Took the rate on the part already released.', 'It is taken on the balance that is left.'),
      ],
    };
  },
  check: (q) => {
    const k = (percents(q)[0] as number) / 100;
    return (amounts(q)[1] as number) * (1 - k) * k;
  },
});

// ---------------------------------------------------------------- c4: expenses

const training = figureTemplate({
  id: 'A62.grant-matched-with-training-cost',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const unit = rng.step(40_000, 90_000, 10_000);
    const [a, b, c] = rng.shuffle([rng.int(2, 4), rng.int(3, 6), rng.int(1, 5)]) as [number, number, number];
    const costs = [a * unit, b * unit, c * unit] as const;
    const total = (a + b + c) * unit;
    const pct = rng.pick([30, 40, 50, 60]);
    const grant = (total * pct) / 100;
    const answer = (costs[1] * pct) / 100;
    if (a === b || b === c || a + b + c === 3 * b) return null;
    return {
      text: `${pickCompany(rng)} received a government grant of ${r(grant)} on 1 April 2025 towards the cost of a training scheme that runs for three years. The cost of the scheme is given below. How much of the grant is income of 2026-27?`,
      tables: [table(['Year', 'Cost of the scheme'], [['2025-26', r(costs[0])], ['2026-27', r(costs[1])], ['2027-28', r(costs[2])]])],
      hints: ['What part of the whole cost falls in this year?'],
      working: [
        { title: 'Total cost', text: `${r(costs[0])} + ${r(costs[1])} + ${r(costs[2])} = ${r(total)}` },
        { title: 'Share of 2026-27', text: `${r(grant)} × ${r(costs[1])} ÷ ${r(total)} = ${r(answer)}` },
      ],
      explanation: 'A grant for expenses is taken to income over the periods in which the related cost is borne, in proportion to that cost.',
      answer,
      errors: [
        err(grant / 3, 'Spread the grant evenly over three years.', 'The cost is not the same in each year.', true),
        err((costs[0] * pct) / 100, 'Took the share of the first year.', 'The question asks for 2026-27.'),
        err((costs[2] * pct) / 100, 'Took the share of the third year.', 'The question asks for 2026-27.'),
        err(grant, 'Took the whole grant.', 'It is matched with the cost of three years.'),
        err(((costs[0] + costs[1]) * pct) / 100, 'Took the shares of two years.', 'The share of 2025-26 was income of that year.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] as number) * val(q, '2026-27')) / (val(q, '2025-26') + val(q, '2026-27') + val(q, '2027-28')),
});

// ---------------------------------------------------------------- c5: capital reserve, land with conditions

const reserve = figureTemplate({
  id: 'A62.credited-to-capital-reserve',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const land = rng.step(6_00_000, 20_00_000, 1_00_000);
    const project = rng.step(8_00_000, 30_00_000, 1_00_000);
    const machine = rng.step(3_00_000, 12_00_000, 50_000);
    const power = rng.step(1_00_000, 6_00_000, 20_000);
    const loan = rng.step(5_00_000, 25_00_000, 1_00_000);
    const answer = land + project;
    if (new Set([land, project, machine, power, loan]).size < 5) return null;
    return {
      text: `${pickCompany(rng)} received these sums from the state in 2026-27. All conditions that go with them have been met. How much is credited to capital reserve under AS 12?`,
      tables: [table(['Received', 'Amount'], [
        ['Grant for a plot of land, with nothing more to be done', r(land)],
        ['Subsidy fixed at 15% of the total investment in a new unit', r(project)],
        ['Grant for a machine that lasts ten years', r(machine)],
        ['Subsidy for electricity used in the year', r(power)],
        ['Loan at a low rate, repayable after five years', r(loan)],
      ])],
      conventions: ['The company does not deduct grants from the cost of assets.'],
      hints: ['Which of these can be matched with a charge to profit? Those do not go to the reserve.'],
      working: [
        { title: 'Land', text: `${r(land)}: the asset is not depreciated, and there is no obligation` },
        { title: 'Subsidy on total investment', text: `${r(project)}: in the nature of promoters’ contribution` },
        { title: 'Capital reserve', text: `${r(land)} + ${r(project)} = ${r(answer)}` },
      ],
      explanation: 'The grant for the machine is kept as deferred income. The electricity subsidy is income of the year. The loan is a liability.',
      answer,
      errors: [
        err(answer + machine, 'Added the grant for the machine.', 'A machine is depreciated, so its grant is deferred and released with depreciation.', true),
        err(project, 'Left out the grant for land.', 'With no obligation attached, a grant for land goes to capital reserve.'),
        err(land, 'Left out the subsidy on total investment.', 'It stands in place of promoters’ contribution.'),
        err(answer + power, 'Added the electricity subsidy.', 'It meets an expense of the year.'),
        err(answer + loan, 'Added the loan.', 'A loan has to be repaid and is a liability.'),
        err(land + machine, 'Took the grants for assets.', 'The kind of asset matters: land is not depreciated, and a machine is.'),
      ],
    };
  },
  check: (q) => val(q, 'Grant for a plot of land, with nothing more to be done') + val(q, 'Subsidy fixed at 15% of the total investment in a new unit'),
});

const landWithDuty = figureTemplate({
  id: 'A62.land-with-a-duty-to-build',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const n = rng.pick([20, 25, 40]);
    const land = n * rng.step(20_000, 60_000, 5000);
    const building = n * rng.step(80_000, 2_00_000, 10_000);
    const wait = rng.pick([2, 3]);
    const answer = land / n;
    return {
      text: `The state gave ${pickCompany(rng)} ${r(land)} to buy a plot of land, on condition that it puts up a hostel for workers on it. The hostel was finished after ${wait} years at a cost of ${r(building)} and has a life of ${n} years. How much of the grant is taken to income in each year of the life of the hostel?`,
      conventions: [SLM],
      hints: ['Land is not depreciated. What cost does the company bear to meet the condition, and when?'],
      working: [
        { title: 'Cost of meeting the condition', text: `The hostel, charged as depreciation over ${n} years` },
        { title: 'Grant for a year', text: `${r(land)} ÷ ${n} = ${r(answer)}` },
      ],
      explanation: 'A grant for a non-depreciable asset that requires an obligation to be met is income over the period in which the cost of meeting it is charged.',
      answer,
      errors: [
        err(building / n, 'Gave the depreciation on the hostel.', 'It sets the period and the proportion, but the grant is what is released.', true),
        err(land / (n + wait), 'Counted the years of building as well.', 'The cost of the hostel is charged only from the time it is ready.'),
        err((land + building) / n, 'Added the cost of the hostel to the grant.', 'Only the grant is released to income.'),
        err(land / (n - wait), 'Took the years of building off the life.', `The hostel lasts ${n} years from the day it is ready.`),
        err((building - land) / n, 'Deducted the grant from the hostel.', 'The grant was given for the land.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] as number) / life(q),
});

// ---------------------------------------------------------------- c6: refund

const refundOfRevenue = figureTemplate({
  id: 'A62.refund-of-a-grant-for-expenses',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = rng.pick([4, 5]);
    const used = rng.int(1, n - 1);
    const grant = n * rng.step(60_000, 2_00_000, 10_000);
    const share = rng.pick([100, 100, 80, 75, 60]);
    const refund = (grant * share) / 100;
    const left = (grant * (n - used)) / n;
    const answer = refund - left;
    if (!whole(answer, refund) || answer === left) return null;
    return {
      text: `${pickCompany(rng)} received ${r(grant)} from the state towards the running cost of a health centre for ${n} years. It took an equal part to income in each year. After ${used} year${used === 1 ? '' : 's'} it failed to meet a condition and has to refund ${r(refund)}. How much of the refund is charged to the statement of profit and loss?`,
      hints: ['What is still left in the deferred grant account?'],
      working: [
        { title: 'Deferred grant left', text: `${r(grant)} × ${n - used}/${n} = ${r(left)}` },
        { title: 'Charge', text: `${r(refund)} - ${r(left)} = ${r(answer)}` },
      ],
      explanation: 'The refund is first set against the unamortised deferred credit. Only the excess is charged to profit and loss, as an extraordinary item.',
      answer,
      errors: [
        err(refund, 'Charged the whole refund.', 'The deferred balance is used first.', true),
        err(left, 'Gave the part that the deferred balance covers.', 'The question asks for the part that goes to profit and loss.'),
        err(refund / n, 'Spread the refund over the years of the scheme.', 'It is charged when it becomes payable.'),
        err((refund * (n - used)) / n, 'Charged the share of the years to come.', 'That is set against the deferred balance.'),
        err((refund * used) / n, 'Set only a part of the deferred balance against the refund.', 'The whole deferred balance is used first, even if only a part of the grant is refunded.'),
      ],
    };
  },
  check: (q) => {
    const [grant = NaN, refund = NaN] = amounts(q);
    return refund - grant * (1 - grab(q, /After (\d) year/) / grab(q, /centre for (\d) years/));
  },
});

const refundOfAsset = figureTemplate({
  id: 'A62.depreciation-after-a-refund',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const n = rng.pick([8, 10, 12]);
    const used = rng.int(2, n - 4);
    const left = n - used;
    const net = n * rng.step(1_00_000, 2_50_000, 10_000);
    const grant = left * rng.step(20_000, 60_000, 5000);
    const cost = net + grant;
    const answer = net / n + grant / left;
    if (!whole(cost / n)) return null;
    return {
      text: `${pickCompany(rng)} bought a machine for ${r(cost)} with a life of ${n} years. A government grant of ${r(grant)} was deducted from its cost. After ${used} years the whole grant became refundable. What is the depreciation for each year after the refund, under AS 12?`,
      conventions: [SLM],
      hints: ['Find what the machine stands at after the refund. Over how many years is this written off?'],
      working: [
        { title: 'Book value before the refund', text: `(${r(cost)} - ${r(grant)}) × ${left}/${n} = ${r((net * left) / n)}` },
        { title: 'After the refund', text: `${r((net * left) / n)} + ${r(grant)} = ${r((net * left) / n + grant)}` },
        { title: 'Depreciation', text: `${r((net * left) / n + grant)} ÷ ${left} = ${r(answer)}` },
      ],
      explanation: 'The refund raises the book value. The revised amount is written off over the residual life, and past years are not touched.',
      answer,
      errors: [
        err(cost / n, 'Went back to the depreciation that would have been charged without a grant.', `The missed depreciation of ${used} years would then never be written off.`, true),
        err(net / n, 'Left depreciation as it was.', 'The refund has raised the book value.'),
        err((net + grant) / left, `Spread the first cost over ${left} years.`, 'A part of it has already been written off.'),
        err(((net * left) / n + grant) / n, `Spread the new book value over ${n} years.`, `Only ${left} years are left.`),
        err(net / n + grant, 'Charged the whole refund to one year.', 'It is spread over the remaining life, through depreciation.'),
      ],
    };
  },
  check: (q) => {
    const [cost = NaN, grant = NaN] = amounts(q);
    const [n, used] = [life(q), grab(q, /After (\d+) years/)];
    return (cost - grant - ((cost - grant) * used) / n + grant) / (n - used);
  },
});

const refundOfDeferred = figureTemplate({
  id: 'A62.refund-under-the-deferred-method',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const pct = rng.pick([10, 20]);
    const k = pct / 100;
    const cost = rng.step(20_00_000, 60_00_000, 5_00_000);
    const grant = (cost * rng.pick([20, 25, 30])) / 100;
    const balance = grant * (1 - k) * (1 - k);
    const answer = grant - balance;
    if (!whole(answer)) return null;
    return {
      text: `${pickCompany(rng)} bought a plant for ${r(cost)} on 1 April 2024 with a government grant of ${r(grant)}. Depreciation is ${pct}% a year by the reducing balance method, and the grant is kept as deferred income. On 1 April 2026 the whole grant became refundable. How much is charged to the statement of profit and loss on the refund?`,
      hints: ['How much of the grant is still in the deferred account after two years?'],
      working: [
        { title: 'Deferred grant on 31 March 2025', text: `${r(grant)} - ${pct}% = ${r(grant * (1 - k))}` },
        { title: 'Deferred grant on 31 March 2026', text: `${r(grant * (1 - k))} - ${pct}% = ${r(balance)}` },
        { title: 'Charge', text: `${r(grant)} - ${r(balance)} = ${r(answer)}` },
      ],
      explanation: 'The refund uses up the balance of deferred income first. What has already been taken to income cannot be found there, so it is charged to profit and loss. The plant itself is not changed.',
      answer,
      errors: [
        err(balance, 'Gave the deferred balance.', 'That part is set against the refund. The rest is charged.', true),
        err(grant, 'Charged the whole refund.', 'The deferred balance is used first.'),
        err(2 * grant * k, 'Released the same sum in both years.', 'With a reducing balance the release falls in the second year.'),
        err(grant * k, 'Counted one year only.', 'Two years have gone by.'),
        err(grant * (1 - k) * k, 'Gave the release of the second year.', 'The releases of both years have to be made good.'),
      ],
    };
  },
  check: (q) => {
    const k = 1 - (percents(q)[0] as number) / 100;
    return (amounts(q)[1] as number) * (1 - k * k);
  },
});

// ---------------------------------------------------------------- c7: the refund under Ind AS 20

const indAsRefund = figureTemplate({
  id: 'A62.refund-under-ind-as',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = rng.pick([8, 10, 12]);
    const used = rng.int(2, n - 3);
    const grant = n * rng.step(30_000, 90_000, 5000);
    const cost = grant * rng.pick([4, 5]);
    const answer = (grant * used) / n;
    if (2 * used === n) return null;
    return {
      text: `${pickCompany(rng)} follows Ind AS. It bought a machine for ${r(cost)} with a life of ${n} years and deducted a government grant of ${r(grant)} from the carrying amount. After ${used} years the whole grant is repaid. How much extra depreciation is charged to profit or loss **at once** because of the repayment?`,
      conventions: [SLM],
      hints: ['What would have been charged up to now if there had never been a grant?'],
      working: [
        { title: 'Extra depreciation for a year', text: `${r(grant)} ÷ ${n} = ${r(grant / n)}` },
        { title: `For the ${used} years gone by`, text: `${r(grant / n)} × ${used} = ${r(answer)}` },
      ],
      explanation: 'Under Ind AS 20 the depreciation that would have been charged to date without the grant is recognised immediately. Under AS 12 the past is not made good at once, and the higher book value is spread over the years left.',
      answer,
      errors: [
        err(grant, 'Charged the whole repayment at once.', 'It raises the carrying amount. Only the missed depreciation of past years is charged at once.', true),
        err(grant / n, 'Took one year only.', `The machine has been used for ${used} years.`),
        err((grant * (n - used)) / n, 'Took the share of the years to come.', 'That part is depreciated later.'),
        err((cost * used) / n, 'Took all the depreciation to date on the full cost.', 'Depreciation on the net cost has been charged already.'),
        err(grant / (n - used), 'Spread the repayment over the years left.', 'That is the way of AS 12.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[1] as number) * grab(q, /After (\d+) years/)) / life(q),
});

const reducingRefund = figureTemplate({
  id: 'A62.book-value-after-a-refund',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([10, 15, 20, 25]);
    const cost = 1_00_000 * rng.int(12, 50);
    const grant = (cost * rng.pick([20, 25, 30])) / 100;
    const keep = 1 - rate / 100;
    const first = (cost - grant) * keep;
    const second = first * keep;
    const answer = second + grant;
    if (!whole(grant, first, second, cost * keep * keep)) return null;
    return {
      text: `${pickCompany(rng)} bought a plant for ${r(cost)} on 1 April 2024 and deducted from it a government grant of ${r(grant)}, received on the same day. Depreciation is ${rate}% a year by the reducing balance method. On 1 April 2026 the whole grant became refundable. Under AS 12, at what amount does the plant stand just after the refund is recorded?`,
      hints: ['Take the net cost through two years of depreciation first.', 'What does the refund do to the book value?'],
      working: [
        { title: '31 March 2025', text: `(${r(cost)} - ${r(grant)}) - ${rate}% = ${r(first)}` },
        { title: '31 March 2026', text: `${r(first)} - ${rate}% = ${r(second)}` },
        { title: 'After the refund', text: `${r(second)} + ${r(grant)} = ${r(answer)}` },
      ],
      explanation: 'The whole refund is added to the book value. Depreciation is then charged on the new amount in the years to come, and past years are left alone.',
      answer,
      errors: [
        err(cost * keep * keep, 'Worked the past two years again as if there had been no grant.', 'AS 12 adds the refund to the book value and leaves past depreciation alone.', true),
        err(second, 'Left the refund out.', 'The help that lowered the cost has gone, so the book value rises.'),
        err(first + grant, 'Charged one year only.', 'From 1 April 2024 to 1 April 2026 is two years.'),
        err(answer * keep, 'Charged a third year.', 'The question asks for the amount on 1 April 2026, just after the refund.'),
        err(second - grant, 'Deducted the refund.', 'The receipt lowered the book value, so the refund raises it.'),
      ],
    };
  },
  check: (q) => {
    const [cost = NaN, grant = NaN] = amounts(q);
    return (cost - grant) * (1 - (percents(q)[0] as number) / 100) ** 2 + grant;
  },
});

export const figureTemplates: Template[] = [netDepreciation, reducing, released, secondYear, training, reserve, landWithDuty, refundOfRevenue, refundOfAsset, reducingRefund, refundOfDeferred, indAsRefund].map((t) => twoMarks(t as Template));
