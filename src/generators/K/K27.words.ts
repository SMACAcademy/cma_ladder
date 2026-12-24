/** K27 word templates: which point decides and what to do next (c4), mix, gangs and yield (c1, c2), what a look is worth (c5), control limits (c6), reports (c3) and batches (c7). */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
import { twoMarks } from './K27.shared';

type Point = 'size' | 'trend' | 'control' | 'linked' | 'figures';
const whichPoint = classifyTemplate<Point>({
  id: 'K27.which-point-decides',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    size: { label: 'Its size', means: 'Size speaks if the sum is simply too small or large enough by itself.' },
    trend: { label: 'Its trend', means: 'Trend speaks if several periods, taken together, tell more than one of them.' },
    control: { label: 'Whether it can be controlled', means: 'Control speaks if nobody in the firm could have changed the cause.' },
    linked: { label: 'Its link with another variance', means: 'A link speaks if one decision has moved two or more variances.' },
    figures: { label: 'The reliability of the figures', means: 'Reliability speaks if the budget or the record itself may be wrong.' },
  },
  ask: 'Which point should decide what is done about the variance?',
  hints: ['What is special about this case: the sum, the months, the cause, or the record?'],
  items: [
    item('The stationery of a branch cost ₹ 300 more than the ₹ 9,000 allowed for the month.', 'size', 'trend', 'The sum is too small to pay for anybody’s time.'),
    item('The power bill of a steel plant is ₹ 14,00,000 over the allowance in a single month. The meter was checked, and the tariff is unchanged.', 'size', 'control', 'One such month is reason enough.'),
    item('A press shop is 1% over its standard labour cost of ₹ 40,000 for the month.', 'size', 'linked', 'The sum is ₹ 400.'),
    item('Scrap has been 0.4%, 0.7%, 1.1% and 1.6% above the standard in four months. Each figure is within the limit of 2%.', 'trend', 'size', 'Every month is worse than the one before, although none is beyond the limit.'),
    item('The efficiency variance has been ₹ 5,000 adverse in each of eight months, on the same output. The records have been checked.', 'trend', 'size', 'One such month could be chance. Eight in a row point to a lasting cause.'),
    item('The hours of a machine lie just inside the limits, but for nine days in a row they have been above the average.', 'trend', 'size', 'Chance would put some of the days below the average.'),
    item('The world price of tin rose by 20% overnight. Every buyer in the country pays the same.', 'control', 'size', 'A look cannot change the price. The standard has to be changed.'),
    item('The board agreed on higher pay for all staff, and the rate variance of every department became adverse.', 'control', 'linked', 'A department cannot undo a decision of the board.'),
    item('The state raised the duty on furnace oil in the middle of the year.', 'control', 'trend', 'The plan has to change, not the work.'),
    item('Yarn was bought ₹ 6 a kg below the standard. In the same month the looms stopped far more often than usual.', 'linked', 'control', 'Weak yarn may have caused both. Judge them together.'),
    item('Material usage is favourable by ₹ 30,000 and labour efficiency adverse by ₹ 28,000, since the workers were told to cut with more care.', 'linked', 'size', 'One order moved both variances.'),
    item('A gang with more helpers was sent. Its mix variance is favourable, and its yield variance is adverse.', 'linked', 'control', 'The cheaper gang and the slower work are two sides of one choice.'),
    item('The stores issued 400 kg on the last evening, and the slip was booked in the next month.', 'figures', 'trend', 'The usage of both months is wrong in the books, though not in the works.'),
    item('Usage is 40% favourable. The stock count behind it was made by guess, because the scale was broken.', 'figures', 'size', 'Correct the count first. There may be no variance at all.'),
    item('A standard time of 36 minutes was typed into the system as 63 minutes.', 'figures', 'control', 'The variance comes from the typing error.'),
  ],
});

type Next = 'standard' | 'cause' | 'leave' | 'check';
const nextStep = classifyTemplate<Next>({
  id: 'K27.what-to-do-next',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    standard: { label: 'Change the standard', means: 'The standard is changed if the conditions of work or the market have changed for good.' },
    cause: { label: 'Find and remove the cause', means: 'This pays if something in the work has gone wrong and can be put right.' },
    leave: { label: 'Leave it alone', means: 'This is right for a normal swing, or if a look costs more than it can save.' },
    check: { label: 'Check the figures first', means: 'This comes first if the record or the count is in doubt.' },
  },
  ask: 'What is the best next step?',
  hints: ['Is the plan wrong, the work, the record, or nothing at all?'],
  items: [
    item('New machines have cut the time for a panel from 40 to 30 minutes. Every month shows a large favourable efficiency variance.', 'standard', 'cause', 'The old time no longer fits the work, so the variance says nothing about effort.'),
    item('A long-term contract fixes the price of gas 8% above the standard for the next three years.', 'standard', 'cause', 'The price will not come back, and the firm has signed for it.'),
    item('A product was redesigned and now needs 1.8 kg in place of 2 kg. The usage variance is favourable every month.', 'standard', 'leave', 'The saving comes from the design. The standard still describes the old one.'),
    item('The dose of a filling machine has been creeping up for three weeks and is now beyond the upper control limit.', 'cause', 'leave', 'The process has left its normal range and will get worse.'),
    item('Since a new shift leader came, one of three shifts uses 6% more dye than the others for the same cloth.', 'cause', 'standard', 'The difference lies in one shift, so it can be traced.'),
    item('Idle time has doubled since the works stopped keeping spare belts, and a line stands still for hours each week.', 'cause', 'standard', 'The cause is known in outline and can be removed.'),
    item('A batch took 51 hours. Normal batches take between 44 and 56 hours, and the days before were on both sides of 50.', 'leave', 'cause', 'The result lies well within the usual swings.'),
    item('To look into a variance of ₹ 900 would take a day of two engineers, and it is not expected to come back.', 'leave', 'cause', 'The look would cost more than it can save.'),
    item('Usage in a single week was 0.5% above the standard, after 0.6% below it in the week before.', 'leave', 'standard', 'Small swings to both sides are normal.'),
    item('The usage of sugar is said to be 25% below the standard. No sweet maker can make the goods with so little.', 'check', 'standard', 'The figure cannot be right. An issue may not have been booked.'),
    item('The wages of two departments were exchanged in the ledger. One shows a large adverse rate variance, and the other a favourable one.', 'check', 'cause', 'Once the entry is put right, both variances may be gone.'),
    item('The output of a week was reported in dozens and compared with a standard in single pieces.', 'check', 'cause', 'The variance comes from the units in which the output was written down.'),
  ],
});

const MIX: Fact[] = [
  fact('A favourable mix variance may be dearly bought if the yield falls.', 'A favourable mix variance shows by itself that the new mix is better.', 'Mix and yield come from one decision and have to be read together.'),
  fact('A mix variance needs materials or grades that can stand in for one another.', 'A mix variance can be worked out for any two materials of a product.', 'For parts that cannot replace each other, stop at the usage variance.'),
  fact('Lost output is valued at the standard cost of a unit of output, normal loss included.', 'Lost output is valued at the standard price of a unit of input.', 'A kilogram of output has to carry the cost of the input that is normally lost.'),
  fact('If a scarce material is replaced by order, the person who gave the order should explain the mix variance.', 'If a scarce material is replaced by order, the workers should explain the mix variance.', 'The workers did as they were told.'),
  fact('With three materials, the kilograms of the mix differences add up to nil.', 'With three materials, the rupees of the mix differences add up to nil.', 'The total input is the same on both sides. Only its make-up differs, and so does its cost.'),
  fact('Idle hours are kept out of the mix and yield of a gang and shown apart.', 'Idle hours are put into the yield of a gang, since output is lost in them.', 'The gang could not work in them, so they say nothing about its pace.'),
  fact('Overtime that was ordered for a rush job is explained by whoever promised the job.', 'Overtime that was ordered for a rush job is explained by the workers who did it.', 'The higher pay comes from the promise and not from the work.'),
  fact('A gang with more skilled workers can be cheaper for the job, although each hour is dearer.', 'A gang with more skilled workers is always dearer for the job, as each hour is dearer.', 'If it needs fewer hours, a favourable yield may outweigh the adverse mix.'),
  fact('Yield is worked on the total input in the standard mix.', 'Yield is worked on the total input in the actual mix.', 'The effect of the actual mix is already in the mix variance.'),
  fact('A higher average wage may come from the mix of grades although every grade gets its standard rate.', 'A higher average wage shows that at least one grade was paid above its standard rate.', 'Rates are compared grade by grade. More of a dear grade is a matter of mix.'),
  fact('A loss below the normal loss gives a favourable yield variance.', 'A loss below the normal loss gives no variance, since loss is allowed for.', 'The standard allows for the normal loss. Less loss means more output than expected.'),
  fact('A saving in the mix that harms the quality of the goods does not show in any cost variance.', 'A saving in the mix that harms the quality of the goods shows in the usage variance.', 'Complaints and lost buyers appear later, and in other reports.'),
];
const mixFacts = factTemplate({
  id: 'K27.true-mix-gang-and-yield',
  conceptId: 'c2',
  difficulty: 'medium',
  about: 'mixes of materials and of grades of labour',
  hints: ['Which decision stands behind the figure?', 'Which hours or kilograms are compared?'],
  facts: MIX,
});

const WORTH: Fact[] = [
  fact('The cost of the look is met whether or not a fault is there.', 'The cost of the look is met only if a fault is there.', 'It is the one sum that is certain once the look is decided.'),
  fact('The cost of putting a fault right counts only with the chance that one is found.', 'The cost of putting a fault right counts in full in every case.', 'Without a fault there is nothing to repair.'),
  fact('The higher the loss from a fault, the lower the chance at which a look begins to pay.', 'The higher the loss from a fault, the higher the chance at which a look begins to pay.', 'More is at stake, so even a small chance is worth the cost of a look.'),
  fact('At the break-even chance, looking and leaving alone have the same expected cost.', 'At the break-even chance, a look is sure to find the fault.', 'It is the chance at which the firm may do either.'),
  fact('If a repair costs as much as the fault itself, a look cannot pay.', 'If a repair costs as much as the fault itself, a look pays only for large variances.', 'Nothing is saved when the fault is found, and the look has to be paid for.'),
  fact('If a look may miss the fault, the chance needed for it to pay is higher.', 'If a look may miss the fault, the chance needed for it to pay is lower.', 'The expected saving shrinks, but the cost of the look stays.'),
  fact('The loss from leaving a fault alone runs from now on, and past losses do not count.', 'The loss from leaving a fault alone includes what it has cost up to now.', 'What has been lost cannot be saved by looking.'),
  fact('The chance of a fault is hard to know, so the answer should be tested with other chances.', 'The chance of a fault is known exactly from the size of the variance.', 'It is an estimate. If the choice turns with a small change in it, more facts are needed.'),
  fact('Expected values suit a choice that comes up again and again.', 'Expected values tell what a single look will save.', 'A single look saves either much or nothing. The average holds over many looks.'),
  fact('A cheap check may come first, and the full look only if the check finds something.', 'A cheap check is useless, since only a full look can find a fault.', 'It lowers the cost in all the cases in which nothing is wrong.'),
  fact('A fixed percentage limit is cheap to use, but it does not weigh costs against savings.', 'A fixed percentage limit weighs the cost of a look against its savings.', 'It rests on experience and judgement.'),
  fact('A manager’s time has a cost, even though no bill is paid for it.', 'A manager’s time costs nothing extra, so every variance may be looked into.', 'The time is taken from other work that also has a value.'),
];
const worthFacts = factTemplate({
  id: 'K27.true-is-it-worth-a-look',
  conceptId: 'c5',
  difficulty: 'medium',
  about: 'the cost and the value of looking into a variance',
  hints: ['Which sums are certain, and which depend on a chance?'],
  facts: WORTH,
});

const LIMITS: Fact[] = [
  fact('Control limits are drawn from the swings of the process when it runs normally.', 'Control limits are drawn from the swings that the customer will accept.', 'They tell whether the process has changed, not whether the goods are good enough.'),
  fact('A result outside the limits is a reason to look, not a proof of a fault.', 'A result outside the limits proves that something is wrong.', 'A normal process also gives such a result now and then.'),
  fact('Narrow limits bring more false alarms.', 'Narrow limits bring fewer false alarms.', 'More of the normal results fall outside.'),
  fact('Wide limits let more real faults pass unseen.', 'Wide limits catch more real faults.', 'A process has to move further before a result falls outside.'),
  fact('Where a look is cheap and a fault is dear, narrow limits make sense.', 'Where a look is cheap and a fault is dear, wide limits make sense.', 'A few false alarms cost less than one missed fault.'),
  fact('A result below the lower limit is looked into as well.', 'A result below the lower limit is good news and needs no look.', 'A step may have been left out, or a better way of working may have been found.'),
  fact('A long run on one side of the average is a warning, even within the limits.', 'A long run on one side of the average means nothing, as long as it is within the limits.', 'Chance would put the results on both sides.'),
  fact('For a normal curve, about 95% of the results lie within two standard deviations of the average.', 'For a normal curve, about 68% of the results lie within two standard deviations of the average.', 'About 68% lie within one, and about 99.7% within three.'),
  fact('The averages of samples swing less than single results.', 'The averages of samples swing more than single results.', 'High and low values in a sample partly cancel.'),
  fact('After the process has been changed for good, the limits have to be worked out again.', 'After the process has been changed for good, the old limits should be kept for comparison.', 'They describe the swings of the old process.'),
  fact('An in-control process can still be too costly on average.', 'An in-control process always meets the standard cost.', 'In control means steady. It may be steady at too high a cost.'),
  fact('Control charts suit work that is repeated often.', 'Control charts suit single jobs, each of its own kind.', 'Without many like results there is no normal swing to measure.'),
];
const limitFacts = factTemplate({
  id: 'K27.true-control-limits',
  conceptId: 'c6',
  difficulty: 'easy',
  about: 'control limits for costs and times',
  hints: ['What does a normal process do by itself?'],
  facts: LIMITS,
});

const statements = statementsTemplate({
  id: 'K27.three-statements-investigation',
  conceptId: 'c5',
  difficulty: 'complex',
  about: 'the choice of variances to look into',
  hints: ['Take each statement by itself.', 'Ask what is certain, what is a chance, and what a limit can tell.'],
  facts: [...WORTH, ...LIMITS],
});

const match = matchTemplate({
  id: 'K27.match-the-term',
  conceptId: 'c5',
  difficulty: 'medium',
  intro: 'Match each term on the investigation of variances with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Managerial judgement', 'A limit in rupees or per cent, set from experience'],
    ['Expected value method', 'The costs of two actions, each weighted with its chances'],
    ['Statistical control chart', 'Results plotted between limits drawn from normal swings'],
    ['In-control state', 'Only chance swings are at work'],
    ['Out-of-control state', 'Something has changed and will go on until it is put right'],
    ['Break-even chance', 'Cost of a look ÷ what finding the fault would save'],
    ['False alarm', 'A look into a process that runs normally'],
    ['Materiality', 'Whether the sum is large enough to matter'],
  ],
  hints: ['Start with the pair that you are sure of.'],
});

const tf = tfTemplate({
  id: 'K27.tf-reports-and-batches',
  conceptId: 'c7',
  difficulty: 'medium',
  hints: ['What makes this cost rise or fall?', 'With what should the actual figure be compared?'],
  facts: [
    fact('Where a cost follows the number of batches, small batches raise the cost of a unit.', 'Where a cost follows the number of batches, small batches lower the cost of a unit.', 'The cost of each batch is spread over fewer units.'),
    fact('A nil overhead variance on units may hide a saving in one place and a loss in another.', 'A nil overhead variance on units shows that costs of batches were under control.', 'The basis of units cannot see how many batches were run.'),
    fact('For a cost that follows batches, the standard is the number of batches that the output should have taken.', 'For a cost that follows batches, the standard is the number of batches in the original budget.', 'The budget was made for another output.'),
    fact('The expenditure variance of a batch cost compares the batches that were run at the standard rate with the amount spent.', 'The expenditure variance of a batch cost compares the batches of the budget at the standard rate with the amount spent.', 'It asks what each batch cost, not how many batches there should have been.'),
    fact('A cost variance compares the actual cost with the standard cost of the actual output.', 'A cost variance compares the actual cost with the standard cost of the planned output.', 'Otherwise a change in output would look like good or bad work.'),
    fact('An adverse total of cost against the original budget may go together with good cost control.', 'An adverse total of cost against the original budget shows poor cost control.', 'More units cost more in all. The budget has to be moved to the actual output first.'),
    fact('A variance that stays the same in rupees while output falls is getting worse for each unit.', 'A variance that stays the same in rupees while output falls shows that nothing has changed.', 'The same loss is spread over fewer units.'),
    fact('The expenditure and the efficiency variance of a batch cost add up to its cost variance.', 'The expenditure and the efficiency variance of a batch cost are the same figure.', 'One shows the cost of a batch, and the other the number of batches.'),
    fact('Many small batches for rush orders may be a matter for the sales office.', 'Many small batches for rush orders are always a matter for the machine setters.', 'The setters did not choose the size of the orders.'),
    fact('Trends are read best in units or per cent of the standard, beside the rupees.', 'Trends are read best in rupees alone.', 'Rupees also move with the output.'),
    fact('A favourable expenditure variance on machine setting may come from careless setting.', 'A favourable expenditure variance on machine setting always comes from skilled setting.', 'Work that was skipped is cheap at first. Look at the scrap as well.'),
    fact('Where a cost follows batches, a report on the basis of units may blame the wrong person.', 'Where a cost follows batches, the basis of the report makes no difference.', 'It shows a volume variance, although the cause lies in the size of the batches.'),
  ],
});

export const wordTemplates: Template[] = [...[whichPoint, nextStep, mixFacts, worthFacts, limitFacts, statements, match].map(twoMarks), twoMarks(tf)];
