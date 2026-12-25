/** S14 templates, second half: the operational control cycle (c4), KRA, KPA and KPI (c5), goal congruence and agency (c6). */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import type { McqQuestion } from '@/content/types';
import { RUPEES, computedTextTemplate, figureTemplate, grab, rupees, val } from '../C/costing.shared';
import { atTwoMarks, classifyTemplate, err, fact, factTemplate, item, pickTemplate, scene, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './S01.kit';

// ---------------------------------------------------------------- c4: the operational control cycle

type Step = 'standard' | 'measure' | 'deviation' | 'correct';
const steps = classifyTemplate<Step>({
  id: 'S14.which-step-of-control',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    standard: { label: 'Setting standards', means: 'Setting standards means fixing the level against which results will be judged.' },
    measure: { label: 'Measuring performance', means: 'Measuring performance means finding out what was really achieved.' },
    deviation: { label: 'Identifying deviations', means: 'Identifying deviations means comparing result and standard and looking for the cause of the gap.' },
    correct: { label: 'Taking corrective action', means: 'Taking corrective action means changing something so that the gap closes.' },
  },
  ask: 'Which step of operational control is this?',
  hints: ['Before the work, after the work, the comparison, or the change?'],
  items: [
    item('The bakery decides that a loaf may weigh between 490 and 510 grams.', 'standard', 'measure', 'The level to be reached is fixed.'),
    item('“From now on, a call is to be answered within 20 seconds.”', 'standard', 'correct', 'A target is laid down.'),
    item('The works and the planners agree on 50 minutes for a gearbox.', 'standard', 'measure', 'A time standard is set in advance.'),
    item('The school lays down that no more than 3 lessons in 100 may be cancelled.', 'standard', 'deviation', 'It is a level for later comparison.'),
    item('Every tenth loaf is weighed, and the weights are written down.', 'measure', 'deviation', 'The actual result is recorded, without a judgement yet.'),
    item('The telephone system records how long each caller waits.', 'measure', 'deviation', 'Facts are collected.'),
    item('The store counts at the end of the month what is really on the shelves.', 'measure', 'standard', 'The actual stock is found out.'),
    item('The timekeeper notes when each train has truly left.', 'measure', 'deviation', 'The actual times are recorded.'),
    item('The loaves weigh 470 grams on average, 20 below the lower limit. The baker asks whether flour or oven is the cause.', 'deviation', 'measure', 'Result and limit are compared, and the cause is sought.'),
    item('“Callers wait 45 seconds instead of 20. Is this only so today, or always?”', 'deviation', 'correct', 'The gap is named and examined.'),
    item('A chart shows by how much each department is above or below its budget.', 'deviation', 'measure', 'It sets actual and planned figures against each other.'),
    item('The planner finds that cancelled lessons are at 7 in 100 and that a wave of illness is behind it.', 'deviation', 'correct', 'The gap and its cause are established.'),
    item('The scales of the dough machine are adjusted.', 'correct', 'deviation', 'Something is changed to close the gap.'),
    item('Two more people are put on the phones between nine and eleven.', 'correct', 'standard', 'An action follows from the finding.'),
    item('New drivers get a week of training because their trips take too long.', 'correct', 'deviation', 'A remedy is applied to the cause.'),
    item('Results had missed the limit for weeks because of a blunt cutter. It is replaced today.', 'correct', 'deviation', 'The cause is known, and now something is changed.'),
  ],
});

type Action = 'none' | 'fix' | 'standard' | 'strategy';
const actions = classifyTemplate<Action>({
  id: 'S14.which-corrective-action',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    none: { label: 'Do nothing, as the gap is within the tolerance', means: 'Nothing is done about gaps that lie within the tolerance.' },
    fix: { label: 'Put the performance right', means: 'The performance is put right if the standard is fair and the work falls short of it.' },
    standard: { label: 'Revise the standard', means: 'The standard is revised if it no longer fits what is possible.' },
    strategy: { label: 'Rethink the strategy', means: 'The strategy is rethought if the plan itself has lost its basis.' },
  },
  ask: 'Which reaction is called for?',
  hints: ['Is the gap large enough? If so: does the fault lie in the work, in the standard, or in the plan as a whole?'],
  items: [
    item('Scrap is 2.1%. The standard is 2%, with a tolerance of half a percentage point either way.', 'none', 'fix', 'The gap of 0.1 lies well inside the tolerance.'),
    item('A line makes 498 pieces instead of 500. Between 485 and 515 is regarded as normal.', 'none', 'standard', 'The output lies within the normal range.'),
    item('Trips took 61 minutes this week. Between 55 and 65 is accepted.', 'none', 'fix', 'The value lies within the accepted range.'),
    item('The heating bill is 1% above the budget. Gaps up to 5% are not followed up.', 'none', 'standard', 'Control by exception leaves such a gap alone.'),
    item('Three of four crews reach the fair standard with ease. The fourth falls 20% short, as its members were never trained.', 'fix', 'standard', 'The standard is fair, and the cause lies in missing skill.'),
    item('Output is 15% below a sound standard because one machine is badly set.', 'fix', 'strategy', 'The cause can be removed at the machine.'),
    item('Bills go out nine days late because two clerks each think that the other sends them. Other branches manage in one day.', 'fix', 'standard', 'The work has to be put in order.'),
    item('Complaints have tripled at one hotel since its manager stopped the morning talk with the staff. Other hotels meet the limit.', 'fix', 'strategy', 'The cause lies in the work of one hotel.'),
    item('A new machine doubles the possible output. All crews exceed the old standard by 90% without effort.', 'standard', 'none', 'The standard comes from the time of the old machine.'),
    item('The time for a repair was set for simple phones. The new models take every fitter in every branch twice as long.', 'standard', 'fix', 'The work has changed, so the old time is no longer fair.'),
    item('No crew has ever reached the target. A study shows that it was copied from a works with robots.', 'standard', 'fix', 'The target never fitted this works.'),
    item('Since the road was widened, all buses need 40 minutes instead of the 60 in the plan, at every hour.', 'standard', 'none', 'The gap is large and lasting, and the plan is out of date.'),
    item('A law bans plastic cups from next year. The firm makes nothing but plastic cups.', 'strategy', 'fix', 'No better work can save a product that is banned.'),
    item('The plan was to win by low prices. A rival now sells for good at half of the firm’s cost.', 'strategy', 'fix', 'The way to win has lost its basis.'),
    item('Sales of printed maps have halved each year, though the staff work without fault. Everyone uses the phone.', 'strategy', 'standard', 'The market is vanishing. Neither work nor standard is to blame.'),
    item('The entry into the new country rested on a trade agreement. It has been cancelled for good.', 'strategy', 'none', 'The assumption behind the whole plan is gone.'),
  ],
});

export const CYCLE: Fact[] = [
  fact('Standards can be stated in figures or in words.', 'Standards can be stated only in money.', 'Time, cost and output are figures. Satisfaction or care can be described and judged as well.'),
  fact('Measuring should take place at critical points of a task.', 'Measuring should take place whenever someone happens to have time.', 'Too early or too late, a measure misses its purpose.'),
  fact('How often one measures depends on what is measured.', 'All results should be measured once a year.', 'Output may be looked at daily, and a balance sheet yearly.'),
  fact('A result above the standard may also call for a check.', 'A result above the standard never needs a second look.', 'The standard may be too low, or the measurement may be wrong.'),
  fact('Gaps within the tolerance need no action.', 'Every gap, however small, needs action at once.', 'Small swings are normal, and to chase them wastes time.'),
  fact('Before acting, one should ask for the cause of a gap.', 'Before acting, there is no time to ask for the cause of a gap.', 'It matters whether it comes from inside or outside, and whether it will last.'),
  fact('To revise a standard can be a proper corrective action.', 'To revise a standard is always a sign of weakness.', 'A new machine or a new product can make the old level senseless.'),
  fact('Standards that are too high discourage people.', 'The higher a standard, the harder everyone works.', 'Whoever has no chance to reach it stops trying.'),
  fact('Standards that are too low waste ability.', 'Standards that are too low bring out the best in people.', 'What can be reached without effort gives no spur.'),
  fact('A change of strategy is the rarest and deepest corrective action.', 'A change of strategy is the usual answer to a small gap.', 'It leads back to the very start of planning.'),
  fact('Operational control looks back over a short period.', 'Operational control looks ten years ahead.', 'It compares the results of a day, week or month with standards.'),
  fact('Task control concerns one clearly defined task.', 'Task control concerns the choice of markets.', 'An order that goes out as soon as stock falls below a point is a typical case.'),
  fact('The work of a manager is harder to measure than units of output.', 'The work of a manager is easier to measure than units of output.', 'Aims that can be checked help, whether they are stated in figures or in words.'),
];
const cycleTf = tfTemplate({ id: 'S14.tf-operational-control', conceptId: 'c4', difficulty: 'medium', facts: CYCLE, hints: ['Go through the four steps: standard, measure, compare, act.'] });
const cycle = factTemplate({ id: 'S14.true-of-operational-control', conceptId: 'c4', difficulty: 'medium', about: 'operational and task control', facts: CYCLE, hints: ['Go through the four steps: standard, measure, compare, act.'] });

const WORDS = ['One', 'Two', 'Three', 'Four', 'Five', 'Six'];
const REPORTS = [
  { head: 'Department', unit: 'cost for the month (₹ thousand)', names: ['Cutting', 'Sewing', 'Dyeing', 'Packing', 'Stores', 'Transport'] },
  { head: 'Branch', unit: 'calls answered in the week', names: ['Rewa', 'Satna', 'Katni', 'Sagar', 'Damoh', 'Panna'] },
  { head: 'Line', unit: 'pieces made in the shift', names: ['Line 1', 'Line 2', 'Line 3', 'Line 4', 'Line 5', 'Line 6'] },
  { head: 'Ward', unit: 'meals served in the week', names: ['North', 'South', 'East', 'West', 'Children', 'Surgery'] },
] as const;
const num = (s: string | undefined) => Number((s ?? '').replace(/[^\d.]/g, ''));
const exceptions = computedTextTemplate({
  id: 'S14.how-many-exceptions',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const r = rng.pick(REPORTS);
    const tol = rng.pick([4, 5, 6, 8, 10]);
    const std = r.names.map(() => rng.step(200, 900, 50));
    const small = tol - rng.pick([1, 2]);
    // Gaps in per cent of the standard: some inside, some outside, on both sides.
    const pool = rng.shuffle([tol + 2, -(tol + 2), tol + 4, small, -small, 0, -(tol + 6), tol + 2, -small, tol]).slice(0, 6);
    if (std.some((s, i) => !Number.isInteger((s * (pool[i] as number)) / 100))) return null;
    const act = std.map((s, i) => s + (s * (pool[i] as number)) / 100);
    const out = pool.filter((p) => Math.abs(p) > tol).length;
    const over = pool.filter((p) => p > tol).length;
    const under = pool.filter((p) => p < -tol).length;
    const any = pool.filter((p) => p !== 0).length;
    const units = std.filter((s, i) => Math.abs((act[i] as number) - s) > tol).length;
    if (out < 2 || out > 4 || over === 0 || under === 0) return null;
    const word = (n: number) => WORDS[n - 1] as string;
    const cand = [
      err(word(over), 'Looked only at results above the standard.', 'Results below the standard by more than the tolerance are exceptions as well.', true),
      ...(any !== over && any !== out ? [err(word(any), 'Counted every gap.', `Gaps up to ${tol}% of the standard call for no action.`)] : []),
      ...(under !== over && under !== out ? [err(word(under), 'Looked only at results below the standard.', 'Results above the standard by more than the tolerance are exceptions as well.')] : []),
      ...(units !== over && units !== any && units !== under && units !== out ? [err(word(units), 'Compared the gap itself with the tolerance.', `The tolerance is ${tol}% of the standard and not ${tol} units.`)] : []),
      ...[out + 1, out - 1, out + 2].filter((n) => ![over, any, under, units].includes(n) && n >= 1 && n <= 6).map((n) => err(word(n), n > out ? 'Counted a result that lies within the tolerance.' : 'Overlooked one of the exceptions.', 'Work out the gap in per cent of the standard for each line.')),
    ];
    if (cand.length < 3) return null;
    return {
      text: `Managers want to act only on exceptions. The table shows the ${r.unit}. A result is an exception if it differs from the standard by **more than ${tol}%** of the standard, in either direction. How many exceptions are there?`,
      tables: [table([r.head, 'Standard', 'Actual'], r.names.map((n, i) => [n, String(std[i]), String(act[i])]))],
      conventions: [`A gap of exactly ${tol}% is still within the tolerance.`],
      hints: ['Work out the gap in per cent of the standard for each line.', 'Both directions count.'],
      working: r.names.map((n, i) => ({ title: n, text: `${act[i]} − ${std[i]} = ${String((act[i] as number) - (std[i] as number)).replace('-', '−')}, that is ${String(pool[i]).replace('-', '−')}%${Math.abs(pool[i] as number) > tol ? ': an exception' : ''}` })),
      explanation: `${word(out)} results lie outside the range of ${tol}% above or below. The others need no attention.`,
      correct: word(out),
      errors: cand.slice(0, 3),
    };
  },
  check: (q: McqQuestion) => {
    const tol = grab(q, /more than (\d+)%/);
    return WORDS[(q.prompt.tables?.[0]?.rows ?? []).filter((r) => Math.abs(num(r[2]) - num(r[1])) * 100 > tol * num(r[1])).length - 1] ?? '';
  },
});

// ---------------------------------------------------------------- c5: KRA, KPA and KPI

type Key = 'kra' | 'kpi';
const keys = pickTemplate<Key>({
  id: 'S14.pick-result-area-or-indicator',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    kra: { label: 'Key result area', means: 'It names a field in which results are vital.', chosen: 'Took a field of results for a measure.' },
    kpi: { label: 'Key performance indicator', means: 'It is a figure that can be measured.', chosen: 'Took a measure for a field of results.' },
  },
  asks: { kra: 'Which of these is a **key result area** and not an indicator?', kpi: 'Which of these is a **key performance indicator** and not a result area?' },
  hints: ['Is it a field of results, or a figure by which one can see how things stand?'],
  items: [
    item('Winning and keeping customers', 'kra', 'kpi', 'It names a field in which results are needed.'),
    item('Safety on the building site', 'kra', 'kpi', 'It is a field. An indicator would count the accidents.'),
    item('Growing the next generation of leaders', 'kra', 'kpi', 'It is a vital field and not a figure.'),
    item('Punctual supply to the shops', 'kra', 'kpi', 'The field is named. The share of trips on time would measure it.'),
    item('Sound finances of the branch', 'kra', 'kpi', 'It is a field that can be seen in several figures.'),
    item('Development of new products', 'kra', 'kpi', 'It is a field of results.'),
    item('Quality of the bread', 'kra', 'kpi', 'It is a field. The share of returned loaves would measure it.'),
    item('Accidents for each lakh of hours worked', 'kpi', 'kra', 'It is a figure that shows how safe the work is.'),
    item('Share of orders delivered by the promised day', 'kpi', 'kra', 'It can be measured and compared.'),
    item('Share of customers who order again within a year', 'kpi', 'kra', 'It measures how well customers are kept.'),
    item('Cost of a meal in rupees', 'kpi', 'kra', 'It is a figure.'),
    item('Number of days until a bill is paid', 'kpi', 'kra', 'It is counted in days.'),
    item('Loaves returned for every thousand sold', 'kpi', 'kra', 'It measures the quality of the bread.'),
    item('Percentage of posts filled from within', 'kpi', 'kra', 'It measures how well leaders are grown.'),
  ],
});

export const KEYS: Fact[] = [
  fact('Key result areas name the few fields in which results are vital.', 'Key result areas list every task of a post down to the last detail.', 'A few fields bring most of the value, and attention should go there.'),
  fact('A post should have only a handful of key result areas.', 'A post should have as many key result areas as possible.', 'If everything is key, nothing is. Three to five are often advised, and seven at the most.'),
  fact('A key performance indicator measures how far an aim has been met.', 'A key performance indicator is the name of a department.', 'It is a figure, such as the share of orders delivered on time.'),
  fact('Key performance areas describe broad fields of responsibility.', 'Key performance areas are exact figures for each day.', 'Safety or good use of resources are examples. Unlike result areas, they need not be tied to a measured result.'),
  fact('Staff should have a say in their key result areas.', 'Staff should learn of their key result areas only at the yearly judgement.', 'Areas that are simply imposed often fail, as nobody feels bound by them.'),
  fact('People can be held only to results that they are able to influence.', 'People should be held to results over which they have no influence.', 'Nobody can answer for what others decide.'),
  fact('Key result areas should be put in writing.', 'Key result areas should be kept in the head of the superior.', 'Both sides then know what was agreed and can look it up.'),
  fact('Daily trifles can draw people away from their key results.', 'Daily trifles are the best sign of key results.', 'What seems urgent often adds little to the success of the firm.'),
  fact('Money, customers, market view and productivity are common performance areas.', 'Money is the only performance area that a business needs.', 'Good profits today can hide customers who are about to leave.'),
  fact('One result area can have several indicators.', 'One result area can have only one indicator.', 'Service may show in waiting time, in complaints and in repeat orders.'),
  fact('Unclear result areas leave people unsure what matters.', 'Unclear result areas help people to choose what matters.', 'Superior and staff may then each work for something else.'),
  fact('Key result areas can be set for a person, a department or a firm.', 'Key result areas can be set only for a whole firm.', 'At each level, some results count more than others.'),
];
const keyFacts = factTemplate({ id: 'S14.true-of-key-results', conceptId: 'c5', difficulty: 'medium', about: 'key result areas and key performance indicators', facts: KEYS, hints: ['A field of results, or the figure that measures it?'] });

// ---------------------------------------------------------------- c6: goal congruence and agency

export const CONGRUENCE: Fact[] = [
  fact('Goal congruence means that people who follow their own aims also serve the firm.', 'Goal congruence means that nobody in a firm has aims of their own.', 'Own aims always exist. They should point the same way as those of the firm.'),
  fact('Full goal congruence is seldom reached.', 'Full goal congruence exists in nearly every firm.', 'Everyone brings along personal wishes, and departments have aims of their own.'),
  fact('An agency problem arises when someone decides for another and has other interests.', 'An agency problem arises only in firms that sell travel.', 'Managers decide with the money of the owners. The word agent has this wide meaning here.'),
  fact('Adverse selection means a poor choice because the other side hides what it knows.', 'Adverse selection means that a good choice was made too quickly.', 'The one who chooses knows less than the one who offers.'),
  fact('Moral hazard means that people take risks whose cost falls on others.', 'Moral hazard means that people bear the full cost of their own risks.', 'If the other side cannot see what is done, carelessness and shirking become tempting.'),
  fact('Share options gain in value when the share price rises.', 'Share options gain in value when the share price falls.', 'They give the right to buy at a fixed price, so a higher market price is a gain.'),
  fact('Pay linked to profit can tempt managers to dress up the figures.', 'Pay linked to profit rules out that figures are dressed up.', 'What brings money is likely to be embellished. Audits and reports help against it.'),
  fact('People must know the goals before they can work for them.', 'People work best for goals that are kept from them.', 'Talks and written plans both help, and the message may still be understood in different ways.'),
  fact('Goals, measures and rewards should be linked with one another.', 'Goals, measures and rewards should be set by people who never talk.', 'A reward for something that is not a goal leads people astray.'),
  fact('Not everyone is motivated by the same thing.', 'Everyone is motivated by money alone.', 'Some look for praise or responsibility, others for pay.'),
  fact('Watching managers is another way to deal with the agency problem.', 'Watching managers makes the agency problem worse in every case.', 'Extra reports and a management audit bring to light what owners cannot see.'),
  fact('A manager can reject a good project to protect a high return of the division.', 'A manager judged by return on investment accepts every project that helps the firm.', 'A project below the present average lowers the return of the division, even if the firm would gain.'),
];
const congruence = factTemplate({ id: 'S14.true-of-goal-congruence', conceptId: 'c6', difficulty: 'medium', about: 'goal congruence and the agency problem', facts: CONGRUENCE, hints: ['Whose interest does the person follow, and what can the other side see?'] });
const congruenceStatements = statementsTemplate({ id: 'S14.statements-on-goal-congruence', conceptId: 'c6', difficulty: 'complex', about: 'goal congruence and the agency problem', facts: CONGRUENCE, hints: ['Whose interest does the person follow, and what can the other side see?'] });

export const AGENCY: Scene[] = [
  scene('A division earns 26% on its capital. Its head turns down a project that would earn 19%. The capital costs the firm 12%. The head’s bonus depends on the division’s return. How should the decision be judged?',
    'Good for the head, bad for the firm', 'The project would lower the average of the division, but each rupee in it earns more than it costs.',
    ['Good for the firm, bad for the head', 'Turned it round.', 'The bonus is protected, and the firm loses a gain.'],
    ['Good for both, as 19% is below 26%', 'Compared with the wrong figure.', 'For the firm, 19% has to be compared with the cost of 12%.'],
    ['Bad for both, as every project should be taken', 'Overlooked the bonus.', 'The head keeps a high return and so the bonus.']),
  scene('A firm hires a manager on the strength of brilliant papers. Later it turns out that the applicant had hidden two failures. Which agency problem is this?',
    'Adverse selection', 'The firm chose badly because the other side knew more before the contract.',
    ['Moral hazard', 'Mixed up before and after.', 'Moral hazard concerns conduct after the contract, when the cost falls on others.'],
    ['Goal congruence', 'Named the aim.', 'Here interests did not coincide.'],
    ['Management audit', 'Named a remedy.', 'It is a way to watch managers and not the problem.']),
  scene('Since the firm took over all costs of company cars, the managers drive them carelessly. Nobody can see who caused which damage. Which agency problem is this?',
    'Moral hazard', 'The cost of the careless conduct falls on the firm, and the conduct is hidden.',
    ['Adverse selection', 'Mixed up after and before.', 'Nobody was chosen wrongly here. The conduct changed after the promise.'],
    ['Goal congruence', 'Named the aim.', 'The managers act against the interest of the firm.'],
    ['Premise control', 'Named a type of strategic control.', 'No assumption of a plan is being tested.']),
  scene('A director’s bonus depends on this year’s profit. In December, repairs are put off and next year’s sales are brought forward. Which change of the bonus helps most?',
    'Tie part of it to results over several years', 'What was put off comes to light later and then lowers the bonus.',
    ['Tie all of it to the profit of December', 'Made the span still shorter.', 'The temptation would grow.'],
    ['Pay the same bonus whatever the results', 'Took away every spur.', 'Then nothing would link the director’s interest to the firm.'],
    ['Double the bonus if profit doubles', 'Strengthened the temptation.', 'There would be even more to gain by moving figures.']),
  scene('Machinists get a bonus for each metre of cloth. Output rises by 30%, and so does the share of faulty cloth, from 1% to 20%. What was wrong?',
    'The reward left out what the firm needs', 'The firm needs good cloth and not just metres. People work for what is rewarded.',
    ['The bonus for each metre was too small', 'Strengthened the cause.', 'A larger bonus would lead to still more haste.'],
    ['Rewards never have any effect on people', 'Overlooked the 30%.', 'The bonus worked, only in the wrong direction.'],
    ['The machinists wanted to harm the firm', 'Looked for bad will.', 'They did just what they were paid for.']),
  scene('Owners cannot see how the head of a distant mine spends the money. Pay by results is out of the question, as the price of ore swings wildly. What helps best?',
    'Regular reports and an independent audit', 'If results say little about effort, the owners must be able to see what is done.',
    ['A bonus that follows the price of ore', 'Rewarded luck.', 'The head has no influence on the price.'],
    ['Full trust without any questions', 'Gave up control.', 'Just what is hidden is the problem.'],
    ['A new head for the mine every month', 'Created a new problem.', 'No one would learn to run the mine, and the money would still be out of sight.']),
  scene('Sales is praised for turnover and sells on 180 days’ credit. Accounts is praised for quick payment and turns customers away. How can the goals be brought together?',
    'A common target: sales that have been paid', 'Both can reach it only by working together.',
    ['A higher target for turnover alone', 'Took sides.', 'Sales would give still longer credit.'],
    ['A shorter term of credit set by accounts alone', 'Took sides.', 'Accounts would turn away even more customers.'],
    ['Separate rooms, so that they do not quarrel', 'Silenced the quarrel.', 'The two goals would still pull apart.']),
  scene('The board tells everyone: “We want satisfied guests.” The hotel managers’ bonus depends only on the cost per room. What will most of them do?',
    'Save on cost, even if guests suffer', 'The reward speaks louder than the words.',
    ['Care for the guests, as the board asked', 'Trusted the words.', 'Without a link to measure and reward, words have little force.'],
    ['Do neither, as the aims cancel out', 'Overlooked the bonus.', 'Only one of the aims is paid for.'],
    ['Resign, as two aims are too many', 'Drew an odd conclusion.', 'The bonus shows them a clear, though wrong, way.']),
  scene('Managers receive options to buy shares at ₹ 200 after three years. The price today is ₹ 200. When will the options bring them a gain?',
    'If the price is above ₹ 200 at that time', 'They can then buy for less than the shares are worth, and the shareholders gain as well.',
    ['If the price is below ₹ 200 at that time', 'Turned the direction round.', 'Nobody uses a right to buy at more than the market price.'],
    ['In any case, as options are always worth it', 'Overlooked the fixed price.', 'Below ₹ 200, the right is worth nothing on that day.'],
    ['Only if the firm pays no dividend', 'Named something without a link.', 'What counts is the market price against ₹ 200.']),
  scene('In a talk with the staff it turns out that nine of ten workers have never heard of the firm’s goal for the year. Which condition for goal congruence is missing first?',
    'Communication of the goals', 'Nobody can work for a goal without knowing it.',
    ['A higher basic wage', 'Reached for pay.', 'Pay does not tell anyone where the firm wants to go.'],
    ['A larger number of goals', 'Added to the list.', 'Even the one goal is unknown.'],
    ['An audit of the managers', 'Named a remedy for another fault.', 'Nothing here is hidden from the owners.']),
  scene('A nurse who already loves the work gets ₹ 50 for each patient spoken to for five minutes. Soon the talks last exactly five minutes. What does this show?',
    'A reward can steer people the wrong way', 'People differ in what drives them, and a clumsy reward can crowd out care.',
    ['A reward always makes good work better', 'Trusted in money.', 'The talks have become shorter and more wooden.'],
    ['Five minutes are the best length of a talk', 'Took the result for the aim.', 'The length follows the rule and not the patient.'],
    ['Nurses should not speak with patients', 'Drew an absurd conclusion.', 'The talks are a part of good care.']),
  scene('Two heads each want the only crane on the same day. Each calls it “best for the firm”. What do they lack?',
    'A common goal that ranks the two uses', 'With a shared measure, it can be seen which use helps the firm more.',
    ['A louder voice for one of the two', 'Settled it by force.', 'This says nothing about what helps the firm.'],
    ['A rule that the crane may never be used', 'Threw out the crane with the quarrel.', 'Then neither would be helped.'],
    ['A bonus for the hours that a crane is used', 'Rewarded the wrong thing.', 'Both would want it even more, needed or not.']),
];
const agency = sceneTemplate({ id: 'S14.whose-interest-wins', conceptId: 'c6', difficulty: 'complex', scenes: AGENCY, hints: ['What does the person gain, and what does the firm gain?'] });

const FIRMS = ['Kaveri Steel', 'Anjani Paper', 'Pushkar Glass', 'Meghna Tea', 'Aruna Tyres', 'Satpura Cement'] as const;
const options = figureTemplate({
  id: 'S14.gain-from-share-options',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = rng.step(500, 6000, 500);
    const fixed = rng.step(80, 400, 10);
    const grant = fixed + rng.pick([-20, 10, 20, 30]);
    const now = fixed + rng.step(40, 200, 10);
    if (now <= grant + 10 || now - grant === now - fixed) return null;
    const gain = n * (now - fixed);
    return {
      text: `${rng.pick(FIRMS)} gave a manager options on its shares three years ago. The manager now uses all of them and sells the shares at once. What is the manager’s gain?`,
      tables: [table(['Item', 'Figure'], [['Number of options', n.toLocaleString('en-IN')], ['Market price on the day of the grant', rupees(grant)], ['Fixed price at which shares may be bought', rupees(fixed)], ['Market price today', rupees(now)]])],
      conventions: ['One option gives the right to buy one share at the fixed price. Gain = what the sale brings − what the shares cost.', 'Tax and fees are left out.'],
      hints: ['What does the manager pay for a share, and what does the market pay?'],
      working: [
        { title: 'Gain on each share', text: `${rupees(now)} − ${rupees(fixed)} = ${rupees(now - fixed)}` },
        { title: 'Gain in all', text: `${n.toLocaleString('en-IN')} × ${rupees(now - fixed)} = ${rupees(gain)}` },
      ],
      explanation: 'The higher the share price, the larger the gain. In this way the manager’s interest is tied to that of the shareholders.',
      answer: gain,
      errors: [
        err(n * (now - grant), 'Reckoned from the market price on the day of the grant.', 'The manager buys at the fixed price, so the gain is counted from there.', true),
        err(n * now, 'Left out what the manager has to pay for the shares.', 'An option is a right to buy and not a gift of shares.'),
        err(n * fixed, 'Gave the price paid for the shares.', 'The gain is the difference between market price and fixed price.'),
        err(gain / 2, 'Took half of the gain.', 'All options are used.'),
        err((n * (now - fixed)) / 3, 'Spread the gain over three years.', 'The question asks for the gain in all.'),
      ],
    };
  },
  check: (q) => val(q, 'Number of options') * (val(q, 'Market price today') - val(q, 'Fixed price at which shares may be bought')),
});

const lost = figureTemplate({
  id: 'S14.what-the-firm-loses',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const capital = rng.step(20, 90, 5) * 100_000;
    const now = rng.int(20, 30);
    const cost = rng.int(9, 14);
    const project = rng.int(cost + 2, now - 2);
    const invest = rng.step(5, 25, 1) * 100_000;
    const answer = (invest * (project - cost)) / 100;
    const after = toDecimals((capital * now + invest * project) / (capital + invest), 2);
    return {
      text: `The head of a division of ${rng.pick(FIRMS)} gets a bonus for a high return on capital and therefore rejects a new project. How much does the firm lose each year by this decision, after the cost of capital?`,
      tables: [table(['Item', 'Figure'], [['Capital of the division', rupees(capital)], ['Present return of the division', `${now}%`], ['Investment in the project', rupees(invest)], ['Return of the project', `${project}%`], ['Cost of capital of the firm', `${cost}%`]])],
      conventions: ['Returns are yearly profit in per cent of the capital, before the cost of capital.', 'The firm can raise the money for the project at its cost of capital.'],
      hints: ['What would the project earn, and what would its money cost?'],
      working: [
        { title: 'Profit of the project', text: `${rupees(invest)} × ${project}% = ${rupees((invest * project) / 100)}` },
        { title: 'Cost of its capital', text: `${rupees(invest)} × ${cost}% = ${rupees((invest * cost) / 100)}` },
        { title: 'Lost each year', text: `${rupees((invest * project) / 100)} − ${rupees((invest * cost) / 100)} = ${rupees(answer)}` },
      ],
      explanation: `The project would lower the division’s return from ${now}% to ${after}%, so the head says no. For the firm, ${project}% is more than the cost of ${cost}%. The measure leads the head away from the goal of the firm.`,
      answer,
      errors: [
        err((invest * project) / 100, 'Left out the cost of capital.', 'The money for the project is not free. Only what is earned above its cost is lost.', true),
        err((invest * (now - project)) / 100, 'Compared the project with the present return.', 'This is the view of the head. For the firm, the cost of capital counts.'),
        err((invest * cost) / 100, 'Gave the cost of capital.', 'It has to be taken off the profit of the project.'),
        err((invest * (now - cost)) / 100, 'Used the present return for the project.', `The project earns ${project}% and not ${now}%.`),
        err((invest * now) / 100, 'Used the present return and left out the cost.', 'The project has a return of its own, and its money costs something.'),
        err(answer / 2, 'Took half of the lost gain.', 'The whole surplus over the cost of capital is lost.'),
      ],
    };
  },
  check: (q) => (val(q, 'Investment in the project') * (val(q, 'Return of the project') - val(q, 'Cost of capital of the firm'))) / 100,
});

export const goalTemplates: Template[] = atTwoMarks([steps, keys, actions, cycle, cycleTf, keyFacts, congruence, options, exceptions, lost, agency, congruenceStatements]);
