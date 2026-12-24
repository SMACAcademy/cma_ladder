/** C41 word templates: which variance an event shows in (c8), meaning of volume (c3), names and formulas (c7), parts (c5, c6), causes (c8). */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from './costing.shared';
import { twoMarks } from './C40.shared';

type Var = 'spend' | 'pace' | 'capacity' | 'calendar';
const shows = classifyTemplate<Var>({
  id: 'C41.which-variance-shows-it',
  conceptId: 'c8',
  difficulty: 'easy',
  cats: {
    spend: { label: 'Expenditure variance', means: 'This shows fixed costs that differ from the budget in rupees.' },
    pace: { label: 'Efficiency variance', means: 'This shows more or less output from the hours that were worked.' },
    capacity: { label: 'Capacity variance', means: 'This shows more or fewer hours worked than were budgeted for the days on which the plant was open.' },
    calendar: { label: 'Calendar variance', means: 'This shows more or fewer working days than budgeted.' },
  },
  ask: 'Fixed overheads are absorbed on standard hours, and the calendar variance is shown apart. In which fixed overhead variance does the event show?',
  hints: ['Did the rupees spent, the days, the hours on those days or the pace of work change?'],
  items: [
    item('The landlord raised the rent of the factory from the first of the month.', 'spend', 'capacity', 'A fixed cost is now higher than its budget.'),
    item('The premium for fire insurance came out lower than expected.', 'spend', 'pace', 'A fixed cost is lower than its budget.'),
    item('A second foreman was appointed on a monthly salary that was not in the budget.', 'spend', 'pace', 'More fixed cost was incurred than planned.'),
    item('Trained workers got more units than standard out of every hour of work.', 'pace', 'capacity', 'The hours worked absorbed more overheads than planned.'),
    item('Poor steel made cutting slow, though the machines ran all the planned hours.', 'pace', 'capacity', 'The hours were there, but less came out of them.'),
    item('A new method cut the time for each unit below the standard.', 'pace', 'calendar', 'Each hour now yields more standard hours of output.'),
    item('A breakdown stopped the main machine for two days while the rest of the plant was open.', 'capacity', 'calendar', 'The working days are as planned, but fewer hours were run on them.'),
    item('Orders were short, so one shift was cancelled for three weeks.', 'capacity', 'pace', 'The plant was open but was used for fewer hours.'),
    item('Overtime was worked on ordinary working days to meet a rush of orders.', 'capacity', 'calendar', 'More hours were run on the same days.'),
    item('The state declared a public holiday that nobody had foreseen.', 'calendar', 'capacity', 'The month had one working day fewer than budgeted.'),
    item('A festival moved to the next month, and the plant was open one day more than budgeted.', 'calendar', 'capacity', 'The extra day absorbs overheads that the budget did not count on.'),
  ],
});

const VOLUME: Fact[] = [
  fact('The volume variance arises because fixed cost a unit was set for one level of output.', 'The volume variance arises because fixed costs grow with every unit that is made.', 'At another output the same total is spread over other units.'),
  fact('An adverse volume variance does not mean that more cash was spent on fixed overheads.', 'An adverse volume variance means that more cash was spent on fixed overheads.', 'Spending shows in the expenditure variance.'),
  fact('The volume variance is nil when the actual output equals the budgeted output.', 'The volume variance is nil when the hours worked equal the budgeted hours.', 'The output is what absorbs the overheads. The hours are only a step on the way.'),
  fact('Overheads absorbed less overheads budgeted give the volume variance.', 'Overheads absorbed less overheads incurred give the volume variance.', 'With the amount incurred, you get the cost variance.'),
  fact('More output than budgeted gives a favourable volume variance.', 'More output than budgeted gives an adverse volume variance.', 'More units carry the same fixed cost, so more is absorbed than budgeted.'),
  fact('Under marginal costing there is no fixed overhead volume variance.', 'Under marginal costing the fixed overhead volume variance is larger.', 'Fixed overheads are not charged to units there, so none can be under-absorbed.'),
  fact('The volume variance measures overheads absorbed, and not the profit lost on units not made.', 'The volume variance is an exact measure of the profit lost on the units not made.', 'A unit that is not made and sold loses its contribution, not its share of the overheads.'),
  fact('Goods made for stock improve the volume variance even if nobody orders them.', 'Goods made for stock have no effect on the volume variance until they are sold.', 'Absorption follows output. That is why a good volume variance needs a second look.'),
];
const volumeFacts = factTemplate({
  id: 'C41.true-volume',
  conceptId: 'c3',
  difficulty: 'medium',
  about: 'the fixed overhead volume variance',
  hints: ['Which two amounts does it compare, and does either of them depend on what was spent?'],
  facts: VOLUME,
});

const NAMES: Fact[] = [
  fact('Expenditure and volume variances add up to the fixed overhead cost variance.', 'Capacity and efficiency variances add up to the fixed overhead cost variance.', 'Capacity and efficiency are only the parts of volume.'),
  fact('Efficiency, capacity and calendar variances add up to the volume variance.', 'Efficiency, capacity and expenditure variances add up to the volume variance.', 'Volume has nothing to do with the amount spent.'),
  fact('The expenditure variance is also called the budget variance.', 'The volume variance is also called the budget variance.', 'It compares the budget with the amount spent.'),
  fact('On hours or on units, the volume variance comes to the same amount.', 'On hours, the volume variance is always larger than on units.', 'Units × standard hours a unit × rate an hour is units × rate a unit.'),
  fact('Budgeted overheads ÷ budgeted hours gives the standard fixed overhead rate.', 'Actual overheads ÷ hours worked gives the standard fixed overhead rate.', 'A standard rate rests on the budget alone.'),
  fact('Recovered overheads are the same as overheads absorbed by the output.', 'Recovered overheads are the same as overheads allowed in the budget.', 'Both words mean what the output has carried at the standard rate.'),
  fact('The efficiency variance uses the hours worked and the standard hours for the output.', 'The efficiency variance uses the hours worked and the hours in the budget.', 'Hours worked against the budget give the capacity variance.'),
  fact('If the calendar variance is not shown apart, the change in days is part of capacity.', 'If the calendar variance is not shown apart, the change in days is part of efficiency.', 'Fewer days mean fewer hours worked than budgeted.'),
  fact('The fixed overhead expenditure variance does not depend on the output.', 'The fixed overhead expenditure variance grows when the output falls.', 'It is budgeted less actual overheads.'),
];
const names = factTemplate({
  id: 'C41.true-names-and-sums',
  conceptId: 'c7',
  difficulty: 'easy',
  about: 'fixed overhead variances',
  hints: ['Write the four totals in order: incurred, budgeted, allowed for the hours, absorbed.'],
  facts: NAMES,
});
const statements = statementsTemplate({
  id: 'C41.three-statements-parts',
  conceptId: 'c7',
  difficulty: 'complex',
  about: 'fixed overhead variances and how they fit together',
  hints: ['Take each statement by itself.', 'Which two totals does each variance compare?'],
  facts: [...NAMES, ...VOLUME],
});

const match = matchTemplate({
  id: 'C41.match-the-totals',
  conceptId: 'c5',
  difficulty: 'medium',
  intro: 'Fixed overheads are absorbed on standard hours, and the calendar variance is shown apart. Match each variance with what it compares.',
  heads: ['Variance', 'Compares'],
  pairs: [
    ['Cost variance', 'Overheads absorbed with overheads incurred'],
    ['Expenditure variance', 'Budgeted overheads with overheads incurred'],
    ['Volume variance', 'Overheads absorbed with budgeted overheads'],
    ['Efficiency variance', 'Standard hours for the output with hours worked'],
    ['Capacity variance', 'Hours worked with the hours budgeted for the days worked'],
    ['Calendar variance', 'Working days in the period with budgeted working days'],
  ],
  hints: ['Start with the ones that use rupees, then those that use hours or days.'],
});

const CAUSES: Fact[] = [
  fact('A lack of orders shows in the capacity variance, and the sales side should explain it.', 'A lack of orders shows in the efficiency variance, and the workers should explain it.', 'The plant could have run but had nothing to make.'),
  fact('A holiday declared by the government gives a calendar variance that no manager controls.', 'A holiday declared by the government gives a capacity variance that the foreman controls.', 'It changes the number of working days.'),
  fact('An adverse expenditure variance may come from a rise in rent or in salaries.', 'An adverse expenditure variance may come from a fall in the number of units made.', 'Fewer units change the volume variance, not the amount spent.'),
  fact('Slow work makes the efficiency variances of labour and of fixed overheads adverse.', 'Slow work makes the labour efficiency variance adverse but helps fixed overheads.', 'The same hours give less output, so less is absorbed as well.'),
  fact('Overtime to make up for a stoppage reduces an adverse capacity variance.', 'Overtime to make up for a stoppage increases an adverse capacity variance.', 'It brings back some of the hours that were lost.'),
  fact('Frequent breakdowns are a matter for the maintenance staff and show in capacity.', 'Frequent breakdowns are a matter for the buyer and show in expenditure.', 'The machines stand still in hours for which they were budgeted.'),
  fact('A plant may have favourable efficiency and adverse capacity in the same month.', 'A plant with favourable efficiency cannot have adverse capacity in the same month.', 'It may run too few hours and use them well.'),
  fact('A saving in fixed overheads may come from putting off repairs that will be needed later.', 'A saving in fixed overheads is always a sign of better control of costs.', 'A favourable figure needs a reason just like an adverse one.'),
];
const causes = factTemplate({
  id: 'C41.true-causes',
  conceptId: 'c8',
  difficulty: 'medium',
  about: 'the causes of fixed overhead variances',
  hints: ['Rupees spent, days, hours or pace: which of them changed?'],
  facts: CAUSES,
});

const tf = tfTemplate({
  id: 'C41.tf-expenditure-and-capacity',
  conceptId: 'c2',
  difficulty: 'medium',
  hints: ['Do fixed overheads change when the hours change?'],
  facts: [
    fact('The allowance for fixed overheads is the budget, however many hours are worked.', 'The allowance for fixed overheads is the hours worked × the standard rate.', 'Fixed overheads do not move with the hours.'),
    fact('For variable overheads the hours worked set the allowance. For fixed ones the budget does.', 'For fixed and for variable overheads the hours worked set the allowance.', 'Only variable overheads grow with the hours.'),
    fact('If the plant works fewer hours, the fixed overhead expenditure variance is not changed by it.', 'If the plant works fewer hours, the fixed overhead expenditure variance turns favourable.', 'The rent is the same in a slack month.'),
    fact('Budgeted overheads less the overheads incurred give the expenditure variance.', 'Overheads absorbed less the overheads incurred give the expenditure variance.', 'Absorbed less incurred is the whole cost variance.'),
    fact('An adverse cost variance is the same as under-absorbed fixed overheads.', 'An adverse cost variance is the same as over-absorbed fixed overheads.', 'Less was charged to the output than was spent.'),
    fact('The cost variance can be nil while expenditure and volume are both large.', 'The cost variance can be nil only if expenditure and volume are nil too.', 'One may be adverse and the other favourable by the same amount.'),
    fact('An expenditure variance can be found without knowing the output.', 'An expenditure variance can be found only if the output is known.', 'It needs the budget and the amount spent.'),
    fact('Fixed overheads may still change for reasons other than output, such as a new salary scale.', 'Fixed overheads cannot differ from the budget, since they are fixed.', 'Fixed means that they do not follow output.'),
  ],
});

export const wordTemplates: Template[] = [...[shows, volumeFacts, names, statements, match, causes].map(twoMarks), twoMarks(tf)];
