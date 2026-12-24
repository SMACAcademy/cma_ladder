/** C43 word templates: who should explain a variance and linked causes (c6), the two statements (c1), totals and parts (c3), which variances to look into (c7). */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from './costing.shared';
import { twoMarks } from './C40.shared';

type Who = 'buyer' | 'works' | 'sales' | 'nobody';
const whoFirst = classifyTemplate<Who>({
  id: 'C43.who-explains-it',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    buyer: { label: 'The buyer', means: 'The buyer answers for prices, terms and the quality of what is bought.' },
    works: { label: 'The works manager', means: 'The works manager answers for the use of material, hours and machines.' },
    sales: { label: 'The sales manager', means: 'The sales manager answers for prices, orders and the mix of sales.' },
    nobody: { label: 'Nobody in the firm', means: 'This would fit a cause that no one in the firm could have changed.' },
  },
  ask: 'Who should be asked first to explain the variance that follows?',
  hints: ['Look for the cause, not for the place in which the variance shows.'],
  items: [
    item('A cheap grade of cloth was chosen to save money, and the workers wasted much of it.', 'buyer', 'works', 'The waste shows in the workshop, but the choice of cloth caused it.'),
    item('Steel was ordered too late and came by air at a high freight charge.', 'buyer', 'nobody', 'Timely orders are a part of buying.'),
    item('A discount for large lots was missed, because many small orders were placed.', 'buyer', 'sales', 'The size of orders is a matter for buying.'),
    item('Machines were not cleaned as planned, and the output of every hour fell.', 'works', 'buyer', 'Care of the machines is a matter for the works.'),
    item('Highly paid workers were put on simple jobs, and the labour rate variance was adverse.', 'works', 'nobody', 'Whoever places the workers decides which rate is paid for a job.'),
    item('Too much material was cut away, since worn tools were not replaced.', 'works', 'buyer', 'The state of the tools is a matter for the works.'),
    item('The plant stood idle for ten days, as too few orders had been won.', 'sales', 'works', 'The capacity variance shows in the works, but the cause lies in selling.'),
    item('Rush jobs were promised to customers, and overtime had to be worked to keep the promise.', 'sales', 'works', 'The promise led to the overtime.'),
    item('Large discounts were given to regular customers, and the sales price variance was adverse.', 'sales', 'buyer', 'Terms for customers are a matter for selling.'),
    item('A new law raised the minimum wage in the middle of the year.', 'nobody', 'works', 'The standard has to be changed. No manager could have prevented it.'),
    item('A flood closed the only road to the factory for a week.', 'nobody', 'works', 'It is reported, and no one is held to account for it.'),
    item('The government raised the duty on an imported material for which there is no substitute.', 'nobody', 'buyer', 'The buyer had no choice.'),
  ],
});

const STATEMENT: Fact[] = [
  fact('Budgeted profit with all variances, each in its direction, gives the actual profit.', 'Budgeted profit with the cost variances alone gives the actual profit.', 'Sales price and sales volume change the profit as well.'),
  fact('A favourable variance is added on the way from budgeted to actual profit.', 'A favourable variance is taken off on the way from budgeted to actual profit.', 'Favourable means that it raises the profit.'),
  fact('The statement uses sales variances by margin.', 'The statement uses sales variances by value.', 'It explains a change in profit, not in turnover.'),
  fact('Cost variances rest on the standard cost of the actual output.', 'Cost variances rest on the budgeted cost of the planned output.', 'The change in output is taken care of by the volume variances.'),
  fact('With absorption costing the statement holds a fixed overhead volume variance.', 'With marginal costing the statement holds a fixed overhead volume variance.', 'Only absorption costing charges fixed overheads to units.'),
  fact('With marginal costing the sales volume variance is valued at contribution.', 'With marginal costing the sales volume variance is valued at profit after fixed costs.', 'Fixed costs do not change with the units sold.'),
  fact('If nothing is left in stock, both costing systems lead to the same actual profit.', 'If nothing is left in stock, marginal costing leads to a higher actual profit.', 'The systems differ only in the fixed overheads that stock carries.'),
  fact('An adverse sales margin volume variance lowers the profit even if costs are at standard.', 'An adverse sales margin volume variance leaves the profit unchanged if costs are at standard.', 'The margin on the unsold units is missing.'),
];
const statementFacts = factTemplate({
  id: 'C43.true-statement-of-profit',
  conceptId: 'c1',
  difficulty: 'easy',
  about: 'a statement that leads from budgeted to actual profit',
  hints: ['Ask what each line does to the profit.'],
  facts: STATEMENT,
});

const LINKS: Fact[] = [
  fact('A favourable price variance and an adverse usage variance may come from one purchase.', 'A favourable price variance and an adverse usage variance cannot come from one purchase.', 'Cheap material is often poor material.'),
  fact('A favourable labour rate and an adverse efficiency variance may point to workers with less skill.', 'A favourable labour rate and an adverse efficiency variance point to workers with more skill.', 'They are paid less and take longer.'),
  fact('Hours lost through poor work show in the labour, variable and fixed overhead efficiency variances.', 'Hours lost through poor work show in the labour efficiency variance only.', 'All three rest on the same hours.'),
  fact('An adverse capacity variance may have its cause in the sales office.', 'An adverse capacity variance always has its cause in the works.', 'Without orders the plant stands idle.'),
  fact('Linked variances should be judged by their net effect.', 'Linked variances should be judged one by one, each by its own manager.', 'One decision can help one line and hurt three others.'),
  fact('A favourable variance may come from a standard that is too loose.', 'A favourable variance proves that work was better than expected.', 'The standard itself has to be looked at too.'),
  fact('The manager in whose department a variance shows is not always the one who caused it.', 'The manager in whose department a variance shows is always the one who caused it.', 'Waste in the works may start with the buyer.'),
  fact('Higher pay may bring an adverse rate and a favourable efficiency variance.', 'Higher pay may bring a favourable rate and an adverse efficiency variance.', 'Better workers cost more and need less time.'),
];
const links = factTemplate({
  id: 'C43.true-linked-causes',
  conceptId: 'c6',
  difficulty: 'medium',
  about: 'variances that hang together',
  hints: ['Follow one decision through the whole firm.'],
  facts: LINKS,
});

const match = matchTemplate({
  id: 'C43.match-the-decision',
  conceptId: 'c6',
  difficulty: 'medium',
  intro: 'Each decision on the left is likely to show in two variances. Match them.',
  heads: ['Decision', 'Likely pair of variances'],
  pairs: [
    ['Cheaper material of a poor grade', 'Material price favourable, material usage adverse'],
    ['Skilled workers in place of beginners', 'Labour rate adverse, labour efficiency favourable'],
    ['A cut in the selling price', 'Sales price adverse, sales volume favourable'],
    ['Oiling of machines put off', 'Overhead expenditure favourable, overhead efficiency adverse'],
    ['A second shift for extra orders, with a supervisor on salary', 'Fixed overhead expenditure adverse, fixed overhead capacity favourable'],
    ['A dearer advertisement that sold more of the best product', 'Selling cost adverse, sales margin mix favourable'],
  ],
  hints: ['First ask what becomes dearer or cheaper. Then ask what it does to quantity, hours or orders.'],
});

const LOOK: Fact[] = [
  fact('A limit in rupees or in per cent keeps small variances off the manager’s desk.', 'A limit in rupees or in per cent makes sure that every variance is looked into.', 'Attention is kept for what matters.'),
  fact('A large favourable variance deserves a look as well.', 'A large favourable variance needs no look, since it raises the profit.', 'The standard may be wrong, or quality may have been cut.'),
  fact('A small variance that grows month after month may be worth a look.', 'A small variance is not worth a look, even if it grows month after month.', 'The trend points to a cause that will not go away by itself.'),
  fact('An investigation pays only if its expected saving exceeds its cost.', 'An investigation pays whenever a variance is adverse.', 'Finding a cause takes time and money.'),
  fact('A variance that no one can control is reported, but there is little to gain from looking into it.', 'A variance that no one can control should be the first to be looked into.', 'Money spent on it cannot change the next month.'),
  fact('Some variation around a standard is due to chance.', 'Every variation from a standard has a cause that can be put right.', 'A standard is an average. Small swings are normal.'),
  fact('Two large variances that cancel out may both need a look.', 'Two large variances that cancel out need no look, since profit is on budget.', 'A total near nil can hide two problems.'),
  fact('A percentage limit alone may let a large sum pass on a costly item.', 'A percentage limit alone catches every large sum.', 'Two per cent of a large cost is a large sum.'),
];
const look = factTemplate({
  id: 'C43.true-which-to-look-into',
  conceptId: 'c7',
  difficulty: 'easy',
  about: 'the choice of variances to look into',
  hints: ['What will be gained by looking, and what will it cost?'],
  facts: LOOK,
});
const statements = statementsTemplate({
  id: 'C43.three-statements-reading',
  conceptId: 'c7',
  difficulty: 'complex',
  about: 'reading a report on variances',
  hints: ['Take each statement by itself.', 'Look for words such as “always”, “only” and “every”.'],
  facts: [...LOOK, ...LINKS],
});

const tf = tfTemplate({
  id: 'C43.tf-totals-and-parts',
  conceptId: 'c3',
  difficulty: 'medium',
  hints: ['Is the smaller variance a part of the larger one?'],
  facts: [
    fact('A statement may show the labour cost variance, or its rate and efficiency parts, but not add both.', 'A statement should add the labour cost variance and its rate and efficiency parts.', 'The parts are already inside the total.'),
    fact('The idle time variance is left out if it is already within the efficiency variance.', 'The idle time variance is added even if it is already within the efficiency variance.', 'The same hours would count twice.'),
    fact('Mix and yield variances may stand in place of the usage variance.', 'Mix and yield variances stand beside the usage variance.', 'Together they are the usage variance.'),
    fact('Capacity and efficiency may stand in place of the fixed overhead volume variance.', 'Capacity and efficiency stand beside the fixed overhead volume variance.', 'They are its parts, with the calendar variance if there is one.'),
    fact('The sales variances by value are left out of a statement that uses margins.', 'The sales variances by value and by margin are both added in the statement.', 'They measure the same events in two ways.'),
    fact('Expenditure and volume of fixed overheads can both be added, as neither holds the other.', 'Expenditure and volume of fixed overheads cannot both be added, as one holds the other.', 'They are two separate parts of the cost variance.'),
    fact('The market size variance is left out if the sales quantity variance is shown.', 'The market size variance is added to the sales quantity variance.', 'It is one of the two parts of quantity.'),
    fact('If a list does not add up to the change in profit, a part may have been counted with its total.', 'If a list does not add up to the change in profit, the standards must be wrong.', 'First look for lines that are counted twice.'),
  ],
});

export const wordTemplates: Template[] = [...[whoFirst, statementFacts, look, links, match, statements].map(twoMarks), twoMarks(tf)];
