/** C40 word templates: what the variances are (c2), their basis (c5), pace of work (c4), and causes (c7). */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, statementsTemplate, tfTemplate, type Fact } from './costing.shared';
import { twoMarks } from './C40.shared';

type Var = 'spend' | 'pace' | 'rate' | 'idle';
const shows = classifyTemplate<Var>({
  id: 'C40.which-variance-shows-it',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    spend: { label: 'Variable overhead expenditure variance', means: 'This shows more or less spent on each hour of work than the standard rate allows.' },
    pace: { label: 'Variable overhead efficiency variance', means: 'This shows hours saved or lost for the output, at the variable overhead rate.' },
    rate: { label: 'Labour rate variance', means: 'This shows wages an hour that differ from the standard. Wages of direct workers are not overheads.' },
    idle: { label: 'Labour idle time variance', means: 'This shows wages paid for hours without work. Variable overheads do not arise in such hours.' },
  },
  ask: 'Variable overheads are absorbed on labour hours worked. In which of these variances does the event show?',
  hints: ['Did the price or use of a service for each hour change, or the number of hours for the output?'],
  items: [
    item('The electricity company raised its charge for each unit of power.', 'spend', 'rate', 'Every hour of work now costs more in power.'),
    item('Machines leaked oil, and each running hour used twice the usual quantity.', 'spend', 'pace', 'The hours are the same, but more was spent on each of them.'),
    item('The stores found a cheaper cutting oil of equal quality.', 'spend', 'pace', 'Less is spent on each hour of work.'),
    item('Grinding wheels were bought at a higher price than planned.', 'spend', 'rate', 'They are indirect material, and each hour bears more for them.'),
    item('Trainees needed more hours for each unit, though an hour’s power and stores cost what they should.', 'pace', 'spend', 'Extra hours bring extra variable overheads at the usual rate.'),
    item('A better layout of the shop let the team finish the same output in fewer hours.', 'pace', 'spend', 'Each hour saved also saves its power, oil and stores.'),
    item('Blunt tools slowed the work, so the output took longer than allowed.', 'pace', 'idle', 'Work went on, but at a slow pace.'),
    item('Direct workers got a rise in their basic pay in the middle of the month.', 'rate', 'spend', 'Their pay is direct wages and not an overhead.'),
    item('Skilled workers were hired from an agency at a high hourly wage for direct work.', 'rate', 'spend', 'It is the price of direct labour that changed.'),
    item('Workers were paid for a day on which the shop was flooded and nothing could run.', 'idle', 'pace', 'Wages went on, while power and stores were not used.'),
    item('Material came late, and the whole team waited for three paid hours.', 'idle', 'pace', 'The hours were paid but not worked.'),
  ],
});

const BASICS: Fact[] = [
  fact('Variable overheads absorbed are the standard hours for the output × the standard rate.', 'Variable overheads absorbed are the hours worked × the actual rate.', 'The output is charged with what it should have cost.'),
  fact('Expenditure and efficiency variances add up to the variable overhead cost variance.', 'Expenditure and volume variances add up to the variable overhead cost variance.', 'Variable overheads have no volume variance.'),
  fact('Variable overheads have no volume variance, as their total should change with output.', 'Variable overheads have a volume variance whenever output differs from the budget.', 'If less is made, less should be spent. No fixed sum is left without units to carry it.'),
  fact('The efficiency variance values the hours saved or lost at the standard rate.', 'The efficiency variance values the hours saved or lost at the rate really spent.', 'The effect of spending belongs to the expenditure variance.'),
  fact('An adverse cost variance means that more was spent than the output should have cost.', 'An adverse cost variance means that more was spent than the original budget.', 'The yardstick is the output made and not the output planned.'),
  fact('The expenditure variance is also called the spending variance.', 'The efficiency variance is also called the spending variance.', 'It compares what was spent with what the hours worked should have cost.'),
  fact('With the hours worked equal to the standard hours, the efficiency variance is nil.', 'With the hours worked equal to the standard hours, the expenditure variance is nil.', 'The shop may still spend too much on each hour.'),
  fact('Power for the machines, cutting oil and small stores are usual variable overheads.', 'Factory rent, insurance and the manager’s pay are usual variable overheads.', 'Variable overheads grow and shrink with the work done. Rent does not.'),
  fact('The standard rate is budgeted variable overheads ÷ budgeted hours.', 'The standard rate is actual variable overheads ÷ hours worked.', 'A standard is set before the work begins.'),
];
const basics = factTemplate({
  id: 'C40.true-basics',
  conceptId: 'c2',
  difficulty: 'easy',
  about: 'variable overhead variances',
  hints: ['Which hours, and which rate, does each figure use?'],
  facts: BASICS,
});

const BASIS: Fact[] = [
  fact('If only units are recorded, the efficiency part of the variance cannot be found.', 'If only units are recorded, the expenditure variance is always nil.', 'Efficiency needs the hours taken and the hours allowed.'),
  fact('The base should be the thing that makes the overheads grow, such as machine hours for power.', 'The base should be the one with the largest number of hours, whatever the overheads are.', 'Then hours saved really do save overheads.'),
  fact('Idle hours carry no variable overheads if power and stores are used only during work.', 'Idle hours carry variable overheads at the standard rate, even if nothing runs.', 'A machine at rest uses no power.'),
  fact('A rate an hour × the standard hours of a unit gives the standard rate a unit.', 'A rate an hour ÷ the standard hours of a unit gives the standard rate a unit.', 'At ₹ 12 an hour and 3 hours a unit, a unit bears ₹ 36.'),
  fact('Two kinds of variable overheads may be absorbed on two different bases.', 'All variable overheads of a firm must be absorbed on one common base.', 'Power may follow machine hours, and packing stores the units made.'),
  fact('On a units basis, the whole variance is often reported as expenditure variance.', 'On a units basis, the whole variance is often reported as efficiency variance.', 'Without hours, the allowance for the output is compared with what was spent.'),
  fact('A mixed overhead must be split before its variable part is judged.', 'A mixed overhead can be treated as wholly variable without any error.', 'Its fixed part does not follow the hours.'),
  fact('Expenditure measured on standard hours for the output equals the whole cost variance.', 'Expenditure measured on standard hours for the output equals the efficiency variance.', 'Some books define it that way. A question should say which hours it wants.'),
];
const basisFacts = factTemplate({
  id: 'C40.true-basis',
  conceptId: 'c5',
  difficulty: 'medium',
  about: 'the basis on which variable overheads are absorbed',
  hints: ['Units, labour hours or machine hours: what does each of them tell you?'],
  facts: BASIS,
});

const CAUSES: Fact[] = [
  fact('Labour and variable overhead efficiency variances on the same hours point the same way.', 'Labour and variable overhead efficiency variances on the same hours always cancel out.', 'The same hours are saved or lost, each at its own rate.'),
  fact('An hour lost through slow work costs wages and variable overheads as well.', 'An hour lost through slow work costs wages only, never any overheads.', 'Power, oil and stores are used in the extra hour too.'),
  fact('A rise in the price of power is mostly outside the control of the foreman.', 'A rise in the price of power is a sign of poor work by the foreman.', 'The foreman can save units of power, but does not set their price.'),
  fact('An expenditure variance can come from the price or from the quantity of a service used.', 'An expenditure variance can come only from the price of a service, not from its use.', 'Dearer oil and wasted oil both raise the cost of an hour.'),
  fact('A total expenditure variance of nil may hide large variances that cancel out.', 'A total expenditure variance of nil proves that every item was at standard.', 'Power may be over and stores under. Look at each item.'),
  fact('Delaying the oiling of machines may give a favourable expenditure variance for a while.', 'Delaying the oiling of machines gives an adverse expenditure variance at once.', 'Less is spent now, and breakdowns follow later.'),
  fact('Variable overheads are split item by item so that each can be traced to a person.', 'Variable overheads are kept as one sum so that no person can be asked about them.', 'Power, stores and helpers have different people behind them.'),
  fact('A favourable efficiency variance may come from a standard time that is too generous.', 'A favourable efficiency variance always shows that the workers were unusually quick.', 'The standard itself should be looked at as well.'),
  fact('Old machines may use more power an hour and also need more hours for the output.', 'Old machines may use more power an hour, but never affect the hours needed.', 'Then both variances are adverse from one cause.'),
];
const causes = factTemplate({
  id: 'C40.true-causes',
  conceptId: 'c7',
  difficulty: 'medium',
  about: 'the causes of variable overhead variances',
  hints: ['Does the event change the cost of an hour, or the number of hours?'],
  facts: CAUSES,
});
const statements = statementsTemplate({
  id: 'C40.three-statements',
  conceptId: 'c7',
  difficulty: 'complex',
  about: 'variable overheads and what lies behind their variances',
  hints: ['Take each statement by itself.', 'Could the person or event named really have this effect?'],
  facts: [...CAUSES, ...BASIS.slice(0, 5)],
});

const tf = tfTemplate({
  id: 'C40.tf-hours-and-overheads',
  conceptId: 'c6',
  difficulty: 'medium',
  hints: ['Follow the hours: what does each of them carry?'],
  facts: [
    fact('If labour efficiency is adverse, variable overhead efficiency on the same hours is adverse too.', 'If labour efficiency is adverse, variable overhead efficiency on the same hours may be favourable.', 'One set of hours lies behind both.'),
    fact('Labour efficiency ÷ standard wage rate gives the hours that also explain overhead efficiency.', 'Labour efficiency ÷ actual wage rate gives the hours that also explain overhead efficiency.', 'Both efficiency variances are valued at standard rates.'),
    fact('A wage rise for direct workers leaves the variable overhead variances as they are.', 'A wage rise for direct workers makes the variable overhead expenditure variance adverse.', 'Direct wages are not overheads.'),
    fact('The expenditure variance can be adverse in a month in which efficiency is favourable.', 'The expenditure variance is always favourable in a month in which efficiency is favourable.', 'Quick work and thrifty use of power are different things.'),
    fact('Amount spent + a favourable expenditure variance = allowance for the hours worked.', 'Amount spent − a favourable expenditure variance = allowance for the hours worked.', 'Favourable means that less was spent than allowed.'),
    fact('The time sheets are needed to find the efficiency variance directly.', 'The electricity bill alone is enough to find the efficiency variance directly.', 'Efficiency compares the hours worked with the hours allowed.'),
    fact('Overtime pay of indirect helpers can cause a variable overhead expenditure variance.', 'Overtime pay of indirect helpers can cause a labour rate variance.', 'Their pay is an overhead, and an hour now costs more.'),
    fact('A month with no output for lack of orders should bring hardly any variable overheads.', 'A month with no output for lack of orders should bring the usual variable overheads.', 'What varies with work falls away when there is no work.'),
  ],
});

export const wordTemplates: Template[] = [...[shows, basics, basisFacts, causes, statements].map(twoMarks), twoMarks(tf)];
