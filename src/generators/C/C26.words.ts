/** C26 word templates: which hours a figure needs (c1), rates and pace (c2), idle time (c4), gangs (c5, c6), and the causes behind labour variances (c7). */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, statementsTemplate, tfTemplate, type Fact } from './costing.shared';
import { twoMarks } from './C22.shared';

type Hours = 'standard' | 'paid' | 'worked' | 'idle';
const whichHours = classifyTemplate<Hours>({
  id: 'C26.which-hours',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    standard: { label: 'Standard hours for the output', means: 'This is the time that the output made should have taken.' },
    paid: { label: 'Hours paid', means: 'This is all the time for which wages were paid, idle time included.' },
    worked: { label: 'Hours worked', means: 'This is the time paid less the time in which no work could be done.' },
    idle: { label: 'Idle hours', means: 'This is time paid in which no work could be done.' },
  },
  ask: 'Idle time is reported apart from efficiency. Which hours are meant?',
  hints: ['Is it time allowed, time paid, time used or time lost?'],
  items: [
    item('Units made × the time allowed for each.', 'standard', 'worked', 'It measures the output in time.'),
    item('The figure that lets a firm add up beds and tables as one output.', 'standard', 'paid', 'Unlike goods can be added once each is turned into the time allowed for it.'),
    item('Of all the hours in a labour report, this figure rises only if more is produced.', 'standard', 'worked', 'It depends on the output and on nothing else.'),
    item('The hours that are set against the standard hours in the efficiency variance.', 'worked', 'paid', 'The pace of work can be judged only for the time in which work was possible.'),
    item('The total hours that are split in the standard mix for the labour mix variance.', 'worked', 'paid', 'The time lost has a variance of its own, so the mix starts from the time worked.'),
    item('The clock shows 48 hours for each worker, less 3 hours when the power was off.', 'worked', 'idle', 'What is left after the stop is the time worked.'),
    item('The hours to which the rate variance applies.', 'paid', 'worked', 'The rate was paid for idle time too.'),
    item('Total wages ÷ the rate paid an hour.', 'paid', 'worked', 'Wages cover all the hours paid.'),
    item('The hours on the payroll, whether or not there was work to do.', 'paid', 'standard', 'The payroll shows what was paid for.'),
    item('Workers waited two hours for material to arrive and were paid for them.', 'idle', 'worked', 'They were paid, but no work could be done.'),
    item('Hours paid less hours worked.', 'idle', 'standard', 'The gap between the two is the time lost.'),
    item('Time lost in a breakdown beyond what the standard allows for.', 'idle', 'paid', 'It was paid for, and nothing could be made in it.'),
  ],
});

type Var = 'rate' | 'efficiency' | 'idle' | 'mix';
const whichVariance = classifyTemplate<Var>({
  id: 'C26.which-variance-shows-it',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    rate: { label: 'Labour rate variance', means: 'This shows pay an hour that differs from the standard for the grade.' },
    efficiency: { label: 'Labour efficiency variance, apart from any mix', means: 'This shows a pace of work that differs from the standard.' },
    idle: { label: 'Idle time variance', means: 'This shows paid time in which no work could be done.' },
    mix: { label: 'Labour mix (gang composition) variance', means: 'This shows another make-up of the gang than planned.' },
  },
  ask: 'In which labour variance does this show most directly?',
  hints: ['Did the pay, the pace, the make-up of the gang or the time available change?'],
  items: [
    item('The union won a rise of ₹ 6 an hour in the middle of the year.', 'rate', 'mix', 'The same workers now cost more an hour.'),
    item('An urgent order was finished at night, with extra pay for overtime.', 'rate', 'efficiency', 'The extra pay raises the rate for the hours. The pace is another matter.'),
    item('New workers were hired at less than the standard rate for their grade.', 'rate', 'mix', 'The grade is as planned, but its pay is lower.'),
    item('After a course, fitters needed 5 hours for a job that is allowed 6.', 'efficiency', 'rate', 'The same work took less time.'),
    item('Workers new to the job needed far longer for each unit than the standard time.', 'efficiency', 'idle', 'They worked all the time, but slowly.'),
    item('Hard, badly rolled sheets made each piece slower to cut.', 'efficiency', 'idle', 'Work went on, at a lower pace, through no fault of the workers.'),
    item('Power failed for four hours, and nobody could work.', 'idle', 'efficiency', 'Time was paid in which nothing could be done.'),
    item('The team waited for half a day because the drawings had not come.', 'idle', 'efficiency', 'The time was lost before any work could begin.'),
    item('A machine broke down, and its crew was paid while it was repaired.', 'idle', 'rate', 'The time was paid but not worked.'),
    item('Two skilled masons were away, and two helpers took their places in the gang.', 'mix', 'rate', 'The gang had other grades than planned. Each was paid its own rate.'),
    item('The foreman put in more skilled workers than planned, so as to finish sooner.', 'mix', 'rate', 'The make-up of the gang changed.'),
    item('A gang of 6 skilled and 10 unskilled workers was planned. 8 and 8 were sent.', 'mix', 'efficiency', 'The number is the same, but the grades are not.'),
  ],
});

const IDLE: Fact[] = [
  fact('The idle time variance is always adverse.', 'The idle time variance may be adverse or favourable.', 'It is time paid for nothing. At best there is none.'),
  fact('Idle time is valued at the standard rate.', 'Idle time is valued at the rate paid.', 'The difference in rate is in the rate variance already.'),
  fact('Showing idle time apart keeps the efficiency variance fair to the workers.', 'Showing idle time apart makes the efficiency variance larger in every case.', 'A power cut says nothing about their pace of work.'),
  fact('The normal time for rest and setting up is allowed for in the standard time.', 'The normal time for rest and setting up is part of the idle time variance.', 'The variance is for time lost beyond what the standard allows.'),
  fact('A power cut that stops all work leads to an idle time variance.', 'A power cut that stops all work leads to a rate variance.', 'Wages go on although no work can be done.'),
  fact('Hours paid less idle hours give the hours worked.', 'Hours paid plus idle hours give the hours worked.', 'Idle hours are a part of the hours paid.'),
  fact('Idle time and efficiency together equal (standard hours − hours paid) × standard rate.', 'Rate and idle time together equal (standard hours − hours paid) × standard rate.', 'If idle time is not split off, it lies hidden in the efficiency variance.'),
  fact('Late material can cause an idle time variance.', 'Late material can cause only a material variance.', 'Workers who wait for material are still paid.'),
];
const idleFacts = factTemplate({
  id: 'C26.true-idle-time',
  conceptId: 'c4',
  difficulty: 'easy',
  about: 'idle time',
  hints: ['Which hours are paid, and which are worked?'],
  facts: IDLE,
});

const RATE: Fact[] = [
  fact('The labour rate variance is worked on the hours paid.', 'The labour rate variance is worked on the standard hours.', 'The difference in rate was met on every hour that was paid.'),
  fact('The labour efficiency variance is valued at the standard rate.', 'The labour efficiency variance is valued at the rate paid.', 'A change in pay must not move it, as that belongs to the rate variance.'),
  fact('Rate, idle time and efficiency variances add up to the labour cost variance.', 'Rate and mix variances add up to the labour cost variance.', 'Mix is only a part of efficiency.'),
  fact('Better paid workers may bring an adverse rate and a favourable efficiency variance.', 'An adverse rate variance shows that efficiency is adverse too.', 'Skilled hands cost more an hour but may need fewer hours.'),
  fact('Standard hours for the output depend on the units made.', 'Standard hours for the output depend on the hours paid.', 'They are the units made × the time allowed.'),
  fact('With no idle time, hours paid and hours worked are the same.', 'With no idle time, hours worked and standard hours are the same.', 'The pace of work may still differ from the standard.'),
  fact('The personnel department usually helps to set the standard rate of each grade.', 'The purchase department usually sets the standard rate of each grade.', 'It knows the agreements on pay and the rates that will apply.'),
  fact('An efficiency variance may come from poor material and not from the workers.', 'An efficiency variance always comes from the workers.', 'Bad material or worn machines slow the work down.'),
];
const rateFacts = factTemplate({
  id: 'C26.true-rate-and-efficiency',
  conceptId: 'c2',
  difficulty: 'medium',
  about: 'the labour rate and efficiency variances',
  hints: ['Which hours and which rate does each of them use?'],
  facts: RATE,
});

const GANG: Fact[] = [
  fact('The labour mix variance is also called the gang composition variance.', 'The labour yield variance is also called the gang composition variance.', 'It shows the effect of a gang made up of other grades than planned.'),
  fact('The labour yield variance is also called the sub-efficiency variance.', 'The idle time variance is also called the sub-efficiency variance.', 'It is a part of efficiency: hours worked against output.'),
  fact('A gang with more low-paid workers than planned gives a favourable mix variance.', 'A gang with more low-paid workers than planned gives a favourable rate variance.', 'The rate of each grade is unchanged. The gang as a whole is cheaper.'),
  fact('A cheap gang that works slowly gives a favourable mix and an adverse yield variance.', 'A cheap gang that works slowly gives an adverse mix variance.', 'Mix looks only at the grades, and yield at the output.'),
  fact('The labour mix variance uses standard rates.', 'The labour mix variance uses the rates paid.', 'The effect of the rates paid is in the rate variance.'),
  fact('Mix and yield variances of labour add up to the efficiency variance.', 'Mix and yield variances of labour add up to the rate variance.', 'Both deal with hours at standard rates.'),
  fact('A mix variance makes sense only if one grade can do the work of another.', 'A mix variance makes sense for any two grades of workers.', 'A driver and an accountant are no gang.'),
  fact('If the gang has its standard make-up, the mix variance is nil.', 'If the gang has its standard make-up, the yield variance is nil.', 'The gang may still work faster or slower than planned.'),
  fact('The mix variance starts from the total hours actually worked.', 'The mix variance starts from the standard hours for the output.', 'Keeping the total the same leaves only the make-up to compare.'),
];
const gangFacts = factTemplate({
  id: 'C26.true-gangs',
  conceptId: 'c5',
  difficulty: 'medium',
  about: 'the labour mix and yield variances',
  hints: ['Mix is about who worked, and yield about what came out.'],
  facts: GANG,
});
const gangStatements = statementsTemplate({
  id: 'C26.three-statements-gangs',
  conceptId: 'c6',
  difficulty: 'complex',
  about: 'the variances of a gang',
  hints: ['Take each statement by itself.', 'Which total is kept the same, and which rates are used?'],
  facts: GANG,
});

const CAUSES: Fact[] = [
  fact('Cheap material that is hard to work may cause a favourable price and an adverse labour efficiency variance.', 'Material has no bearing on labour variances.', 'The workers need more time with poor material.'),
  fact('An adverse efficiency variance caused by worn machines is not the fault of the workers.', 'An adverse efficiency variance is by itself proof of poor work.', 'A figure shows what happened, not why.'),
  fact('The total cost variance of a product is the sum of its material and labour cost variances, if no other cost is considered.', 'The total cost variance of a product is the larger of its material and labour cost variances.', 'Each explains its own part of the difference.'),
  fact('A rate variance due to a general rise in wages is mostly outside the control of the foreman.', 'A rate variance due to a general rise in wages is the fault of the foreman.', 'The rise was agreed for the whole firm.'),
  fact('Using a higher grade than the job needs may show up as an adverse mix variance.', 'Using a higher grade than the job needs shows up as idle time.', 'The gang is dearer than planned, though everybody works.'),
  fact('Standards that no longer fit the method of work give variances that explain nothing.', 'A variance stays useful however old the standard is.', 'The standard must be right before the gap means anything.'),
  fact('A saving in one variance may be the cause of a loss in another.', 'Each variance has a cause of its own, apart from the others.', 'A cheaper gang may work more slowly or waste material.'),
  fact('Idle time through late delivery of material is a matter for the buyers or the stores.', 'Idle time through late delivery of material is a matter for the workers.', 'The workers could do nothing about it.'),
  fact('A small variance within the limit set may be left alone.', 'Every labour variance must be explained in writing.', 'Studying it would cost more than it could save.'),
];
const causeStatements = statementsTemplate({
  id: 'C26.three-statements-causes',
  conceptId: 'c7',
  difficulty: 'complex',
  about: 'the causes of material and labour variances',
  hints: ['Could the person named have done anything about it?', 'Can one decision move two variances?'],
  facts: CAUSES,
});

const idleTf = tfTemplate({
  id: 'C26.tf-hours-and-idle-time',
  conceptId: 'c4',
  difficulty: 'medium',
  hints: ['Write down hours paid, hours worked and standard hours. Which ones does the statement compare?'],
  facts: [
    fact('If idle time is not shown apart, the efficiency variance looks worse than the pace of work was.', 'If idle time is not shown apart, the rate variance looks worse than it was.', 'The lost hours are then counted as slow work.'),
    fact('A gang can have a favourable efficiency variance and an idle time variance in the same week.', 'A gang with an idle time variance cannot have a favourable efficiency variance in the same week.', 'It may lose hours to a breakdown and work fast in the rest.'),
    fact('For several grades, the idle hours of each are valued at its own standard rate.', 'For several grades, all idle hours are valued at the average rate paid.', 'An idle hour of a skilled worker costs more than one of a helper.'),
    fact('Overtime pay at a higher rate affects the rate variance.', 'Overtime pay at a higher rate affects the idle time variance.', 'The hours were worked, but at a higher price.'),
    fact('Hours worked can never be more than hours paid, if all time worked is paid.', 'Hours worked are always more than hours paid when efficiency is good.', 'Good efficiency means more output in an hour, not more hours.'),
    fact('Idle time that no one could avoid still gives an idle time variance if the standard does not allow for it.', 'Idle time that no one could avoid never gives a variance.', 'A variance shows a gap from the standard. Blame is another question.'),
    fact('The idle time variance does not depend on the number of units made.', 'The idle time variance falls when more units are made.', 'It is idle hours × standard rate.'),
    fact('Standard hours produced can be more than the hours worked.', 'Standard hours produced can never be more than the hours worked.', 'They are more whenever the work goes faster than standard.'),
  ],
});

export const wordTemplates: Template[] = [...[whichHours, whichVariance, idleFacts, rateFacts, gangFacts, gangStatements, causeStatements].map(twoMarks), twoMarks(idleTf)];
