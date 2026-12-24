/**
 * K27 Cost variances in depth, and their investigation: the topic pack. Mix and yield of three materials and of a gang
 * with idle time, reports on the wrong budget, overheads that follow batches, which variances to look into, what a look
 * is worth, and control limits.
 */
import { costVariances, revisedStandard } from '@/engine/costing/variances';
import { formatRupees as r } from '@/engine/math/money';
import { investigation } from '@/engine/strategic/investigation';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'K27';

const concepts: Concept[] = [
  { id: 'c1', title: 'Several materials: did the new mix pay?', oneLiner: 'Set the mix variance against the yield variance of the same decision.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Several grades, overtime and idle time', oneLiner: 'Split rate, idle time, mix and yield, and find who decided each.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Reports that mislead', oneLiner: 'Move the budget to the actual output first, and read a trend against the output.', links: ['c4', 'c7'] },
  { id: 'c4', title: 'Which variances to look into', oneLiner: 'Size, trend, control, links, the nature of the cost and the quality of the figures.', links: ['c3', 'c5', 'c6'] },
  { id: 'c5', title: 'When a look pays', oneLiner: 'Compare the expected cost of looking with that of leaving the variance alone.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Control limits', oneLiner: 'Limits drawn from the normal swings of a process tell chance from change.', links: ['c4', 'c5'] },
  { id: 'c7', title: 'Overheads that follow batches', oneLiner: 'Measure a cost on what drives it, or the report blames the wrong person.', links: ['c3'] },
];

// ---------------------------------------------------------------- the worked example

/** Tamra Adhesives, one month: 4,500 kg of tile adhesive; a tenth of the input is normally lost. */
export const OUTPUT = 4500;
const NEED = OUTPUT / 0.9;
export const INPUTS = [
  { name: 'Resin', share: 0.5, standardPrice: 40, actual: 2400, actualPrice: 42 },
  { name: 'Filler', share: 0.3, standardPrice: 10, actual: 1800, actualPrice: 9 },
  { name: 'Hardener', share: 0.2, standardPrice: 60, actual: 900, actualPrice: 60 },
].map((i) => ({ ...i, standard: Math.round(NEED * i.share) }));
const lines = INPUTS.map(({ standard, standardPrice, actual, actualPrice }) => ({ standard, standardPrice, actual, actualPrice }));
export const M = costVariances(lines);
const RSQ = revisedStandard(lines).map(Math.round);

/** The gang of the same month: 100 kg a gang hour. */
const [PAID, LOST] = [50, 4];
export const GANG = [
  { name: 'Skilled', planned: 4, sent: 3, standardPrice: 100, actualPrice: 104 },
  { name: 'Semi-skilled', planned: 4, sent: 4, standardPrice: 80, actualPrice: 80 },
  { name: 'Helpers', planned: 2, sent: 3, standardPrice: 60, actualPrice: 60 },
] as const;
export const L = costVariances(GANG.map((g) => ({ standard: (g.planned * OUTPUT) / 100, standardPrice: g.standardPrice, actual: g.sent * PAID, actualPrice: g.actualPrice, idle: g.sent * LOST })));

/** The yield variance comes up again: is it worth a look? */
export const CASE = { chance: 0.2, look: 4000, repair: 6000, loss: 46_000 } as const;
export const SURE = investigation(CASE);
export const UNSURE = investigation({ ...CASE, found: 0.8 });

const n = (x: number) => r(x).replace('₹ ', '');
const way = (x: number) => `${r(Math.abs(x))} ${x > 0 ? 'favourable' : 'adverse'}`;
const col = (x: number) => (x === 0 ? 'Nil' : `${n(Math.abs(x))} ${x > 0 ? 'favourable' : 'adverse'}`);
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'Suppose the poor mix of Tamra Adhesives had cost 500 kg of output and not 90 kg, at the same total input. Would the change of mix still have paid? A kilogram of output has a standard material cost of ₹ 350 ÷ 9.',
    hints: ['Value 500 kg of output, and set it against the mix variance of ₹ 10,500.'],
    working: '500 × ₹ 350 ÷ 9 = about ₹ 19,444 adverse. Mix ₹ 10,500 favourable. Together about ₹ 8,944 adverse.',
    explanation: 'No. The mix variance would still be favourable, but the lost output would cost nearly twice as much. The point of balance is 270 kg: ₹ 10,500 ÷ ₹ 38.89.',
    choices: [
      ['Yes, as the mix variance is still favourable', 'Read the mix variance by itself.', 'The lost output comes from the same change.', 'key'],
      ['Yes: it saves ₹ 10,500 against ₹ 5,000 of lost output', 'Valued the output at ₹ 10, the price of filler.', 'Output carries the cost of the whole mix and of the normal loss.'],
      'No: the lost output costs more than the mix saves',
      ['No: any loss of output makes a new mix a mistake', 'Took output as the only aim.', 'A small loss may be worth a much cheaper mix.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The look would cost Tamra Adhesives ₹ 4,000 and is sure to find a fault that is there. The repair costs ₹ 6,000, and a fault that goes on ₹ 46,000. The process engineer now puts the chance of a fault at 8%, not 20%. What follows?',
    hints: ['At which chance do the two actions cost the same?'],
    working: 'Break-even chance: ₹ 4,000 ÷ (₹ 46,000 − ₹ 6,000) = 10%. At 8%, looking costs ₹ 4,480 and leaving alone ₹ 3,680.',
    explanation: 'Leave it alone, and watch it. At 8% the chance is below the break-even chance of 10%. But the margin is small, so the estimate deserves a second thought.',
    choices: [
      ['Look, since ₹ 46,000 is far more than ₹ 4,000', 'Compared the full loss with the cost of the look.', 'The loss comes in 8% of the cases only.', 'key'],
      ['Look, since the break-even chance is 8.7%', 'Left the repair out of the saving.', '₹ 4,000 ÷ ₹ 46,000 is 8.7%, but finding the fault saves only ₹ 40,000. And 8% is below 8.7% too.'],
      ['Change the standard, as faults are rare', 'Mixed up two steps.', 'A rare fault does not make the standard wrong.'],
      'Leave it alone, since the chance is below 10%',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Twenty variances and one free hour**',
      'You can work out variances of material (Standard costing and material variances), of wages (Labour variances) and of overheads (Variable and Fixed overhead variances). A controller has another problem. The report shows twenty of them, and there is time for one or two. This topic goes further in both directions: several materials and grades at once, and the choice of what to look into.',
      '',
      '**The same names and signs as before.** Favourable raises the profit, and adverse lowers it. In exam papers you may also meet these names: **sub-usage** or **revised usage** variance for yield, **gang** or **composition** variance for labour mix, **sub-efficiency** for labour yield, and **budget** or **spending** variance for overhead expenditure. RSQ is the actual total in the standard mix.',
      '',
      '**First, the right budget.** A cost variance compares the actual cost with the standard cost of the **output that was made**. If a report sets this month’s 1,285 kg against the quantity for the planned output, it mixes two things: care in the use of material, and a change in output. Move the budget to the actual output, and only then speak of usage.',
      '',
      '**A trend needs the output beside it.** A variance of ₹ 6,000 adverse in every month looks steady. If output has fallen by a third meanwhile, each unit now wastes half as much again. If output is steady too, the standard itself may be wrong.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: three materials and a gang',
    md: [
      'Tamra Adhesives mixes tile adhesive from 50% resin at ₹ 40 a kg, 30% filler at ₹ 10 and 20% hardener at ₹ 60. A tenth of the input is lost. In June 4,500 kg were made, so the standard input is 5,000 kg. Resin was short, and the foreman put in more filler: 2,400 kg of resin (at ₹ 42), 1,800 kg of filler (at ₹ 9) and 900 kg of hardener (at ₹ 60), or 5,100 kg in all.',
      '',
      `A gang should make 100 kg an hour with 4 skilled workers at ₹ 100, 4 semi-skilled at ₹ 80 and 2 helpers at ₹ 60. In June 3, 4 and 3 came. Each was paid for ${PAID} hours, and for ${LOST} of them the mixer stood still. Skilled workers got ₹ 104.`,
      '',
      `**Material.** The input in the standard mix is ${RSQ.map(n).join(', ')} kg. Mix: 150 × ₹ 40 − 270 × ₹ 10 + 120 × ₹ 60. Yield: 100 kg too many at ₹ 35, the cost of a kg of the standard mix.`,
      `**Labour.** An hour of the standard gang costs ₹ 840, and an hour of the gang that came ₹ 800. Mix: 46 hours × ₹ 40. Yield: (45 − 46) × ₹ 840. Idle time: 4 hours × ₹ 800.`,
    ].join('\n'),
    table: {
      caption: 'Variances of June, and who can explain them',
      head: ['Variance', 'Material (₹)', 'Labour (₹)', 'First person to ask'],
      rows: [
        ['Price or rate', col(M.price), col(L.price), 'Buyer; whoever agreed the pay'],
        ['Idle time', 'None', col(L.idle), 'Maintenance'],
        ['Mix', col(M.mix), col(L.mix), 'Foreman, who chose mix and gang'],
        ['Yield', col(M.yield), col(L.yield), 'Foreman, for the same choices'],
        ['Cost variance', col(M.cost), col(L.cost), 'Standard cost − actual cost'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Reading the table**',
      `The change of materials saved ${r(M.mix)} in the mix and lost ${r(-M.yield)} in the yield, so it paid: ${way(M.usage)}. That is not the end. Less resin may mean tiles that fall off the wall. No cost variance shows this, so ask for the test results before you make the new mix the standard.`,
      `The cheaper gang did the same on a small scale: ${way(L.mix)} and ${way(L.yield)}. The largest labour item is the ${r(-L.idle)} of idle time, and no worker can do anything about it.`,
      '',
      '**Overheads that follow batches.** Suppose machine setting is budgeted at ₹ 90,000 for 30 batches of 400 units. In a month 10,000 units are made in 28 batches, and ₹ 80,000 is spent. Charged on **units** (₹ 7.50 each), the report shows ₹ 10,000 favourable for expenditure and ₹ 15,000 adverse for volume, as if too few orders were the trouble. Charged on **batches** (₹ 3,000 each), it says something else. 10,000 units need 25 batches. Expenditure: 28 × ₹ 3,000 − ₹ 80,000 = ₹ 4,000 favourable. Efficiency: (25 − 28) × ₹ 3,000 = ₹ 9,000 adverse. The batches were too small. Both ways end at ₹ 5,000 adverse, but only one shows what to change.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Which variances deserve a look?',
    steps: [
      { title: 'Size, in both directions', md: 'Judge the sum in rupees and in per cent of the standard. A large favourable variance may hide a loose standard or poor quality, and it may also be a success to learn from.' },
      { title: 'Trend', md: 'One bad month may be chance. A rising line is not, even if every month is within the limit.' },
      { title: 'Control', md: 'If the world price has changed, a look is of no use. Change the plan.' },
      { title: 'Links', md: 'Look at variances of one cause together, or you will praise one half of a decision.' },
      { title: 'The nature of the cost', md: 'The price of oil swings every week, so a large variance says little. A wage rate does not, so even a small one asks for an answer.' },
      { title: 'The figures', md: 'First rule out a wrong budget, a slip booked in the wrong month or a bad count.' },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'When a look pays: chance of a fault 20%, look ₹ 4,000, repair ₹ 6,000, loss if left ₹ 46,000',
      head: ['Action', 'Nothing wrong (80%)', 'Fault (20%)', 'Expected cost'],
      rows: [
        ['Look into it', '₹ 4,000', '₹ 4,000 + ₹ 6,000 = ₹ 10,000', r(SURE.looking)],
        ['Leave it alone', 'Nil', '₹ 46,000', r(SURE.leaving)],
        ['Look, but the fault is found in 80% of the cases only', '₹ 4,000', '₹ 10,000 if found, ₹ 50,000 if missed', r(UNSURE.looking)],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**The break-even chance** is the cost of the look ÷ what finding the fault saves: ₹ 4,000 ÷ (₹ 46,000 − ₹ 6,000) = 10%. If the look finds only 80% of the faults, it saves 80% × ₹ 40,000 = ₹ 32,000 on average, and the break-even chance rises to 12.5%. The weak spots are the chance itself and the loss from a fault that goes on: both are estimates, so try the answer with other values.',
      '',
      '**Control limits** answer another question: is this result just a normal swing? Suppose a batch takes 50 hours on average, with a standard deviation of 2 hours, while all runs well. Limits at two standard deviations are 46 and 54 hours, and about 95% of normal batches fall between them. At three they are 44 and 56, and about 99.7% do.',
      '- **Narrow limits** bring more **false alarms**: looks into a process that runs well.',
      '- **Wide limits** let more **faults** pass. Choose narrow ones if a look is cheap and a fault is dear.',
      '- If you plot the **average of n batches**, divide the standard deviation by √n. With 4 batches, three standard deviations are 3 hours: 47 and 53.',
      '- A long run on one side of the average is a signal too, even within the limits.',
      '',
      'Firms use three methods, then: **judgement** (a fixed limit in rupees or per cent), **expected values**, and **statistical control charts**. The first is cheap and rough. The other two need data.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why not look into everything?**',
      'Because a look takes the time of people who have other work, and most small variances are only the normal swing of a process around its average. Changing a machine after every small swing can even make it worse. Good control means few looks, at the right places, and early.',
      '',
      'And the look is not a hunt for somebody to blame. If people fear the report, they will ask for loose standards and hide what they know. Ask what has happened, what it will cost if it goes on, and who can change it.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Did a new mix of materials pay?', 'Add its mix variance and its yield variance. The sum, the usage variance, is the answer in rupees. Then ask about quality.', 'Mix ₹ 10,500 favourable, yield ₹ 3,500 adverse: it saved ₹ 7,000.', 'Praising the mix variance alone.'),
  card('c1', 'Standard cost of a kilogram of output', 'Cost of a kilogram of the standard mix ÷ (1 − normal loss). Lost output is valued at it.', '₹ 36 ÷ 90% = ₹ 40.', 'Valuing lost output at the cost of input.'),
  card('c1', 'Lowest yield for a cheaper mix', 'Present yield × cost of the new input ÷ cost of the present input.', '90% × ₹ 28 ÷ ₹ 35 = 72%.', 'Changing the loss, and not the yield, in proportion.'),
  card('c2', 'Overtime inside the labour rate variance', 'Overtime hours × the extra pay of such an hour. Show it apart, and ask whoever caused the overtime.', '200 hours × half of ₹ 90 = ₹ 9,000 adverse.', 'Blaming it on the pay agreement.'),
  card('c2', 'Labour variances of a gang with idle time', 'Rate on hours paid; idle time at the rates of the gang sent; mix and yield on hours worked.', '4 lost hours × ₹ 800 = ₹ 3,200 adverse.', 'Working mix and yield on the hours paid.'),
  card('c2', 'Hours a cheaper gang may take', 'Standard cost of the job ÷ cost of an hour of the cheaper gang, less the idle hours that are paid.', '40 × ₹ 840 ÷ ₹ 800 = 42; less 2 idle = 40.', 'Keeping the standard hours of the other gang.'),
  card('c3', 'The budget behind a cost variance', 'The standard cost of the output that was made. The change in output is not a cost variance.', '900 units made of 1,000 planned: allow for 900.', 'Comparing the month with the original budget.'),
  card('c3', 'The same variance every month', 'With steady output, the standard may be wrong. With falling output, each unit is getting worse.', '₹ 6,000 on 1,000 units, then on 750: ₹ 6 and ₹ 8 a unit.', 'Reading “steady” as “nothing has changed”.'),
  card('c4', 'Six points before a variance is looked into', 'Size, trend, control, links with other variances, the nature of the cost, and the reliability of the figures.', 'A 1% change in a wage rate says more than 5% in the price of oil.', 'Looking at size only.'),
  card('c4', 'Many variances and few hours', 'Rank them by expected saving for each hour of the person who looks.', '₹ 12,000 in 2 hours comes before ₹ 20,000 in 5 hours.', 'Starting with the largest variance.'),
  card('c5', 'Expected cost of looking, and of leaving alone', 'Looking: cost of the look + chance × repair. Leaving: chance × loss. Take the lower one.', '4,000 + 20% × 6,000 = ₹ 5,200, against 20% × 46,000 = ₹ 9,200.', 'Taking the look as uncertain.'),
  card('c5', 'Break-even chance of a fault', 'Cost of the look ÷ (loss if left − cost of repair). Above it, a look pays.', '₹ 4,000 ÷ ₹ 40,000 = 10%.', 'Leaving out the cost of repair.'),
  card('c5', 'When a look may miss the fault', 'Multiply what is saved by the chance of finding the fault. The break-even chance then rises.', '₹ 4,000 ÷ (80% × ₹ 40,000) = 12.5%.', 'Taking success for certain.'),
  card('c6', 'Control limits', 'Average ± k standard deviations of the normal process. For a normal curve about 95% lie within two, and about 99.7% within three.', '50 ± 3 × 2 hours: 44 and 56.', 'Drawing the limits from what is wished for.'),
  card('c6', 'False alarm or missed fault', 'Narrow limits bring false alarms, and wide ones let faults pass. A cheap look and a dear fault call for narrow limits.', 'Medicines: narrow. Packing straw: wide.', 'Thinking that narrow limits are always safer and cost nothing.'),
  card('c6', 'Limits for the average of a sample', 'Use the standard deviation ÷ √n, as averages swing less than single results.', '2 hours ÷ √4 = 1 hour: 50 ± 3.', 'Using the limits for single units.'),
  card('c7', 'Variances of a cost that follows batches', 'Expenditure = batches run × rate − actual. Efficiency = (standard batches for the output − batches run) × rate.', '84,000 − 80,000 = ₹ 4,000 favourable; (25 − 28) × 3,000 = ₹ 9,000 adverse.', 'Charging the cost on units.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'Two variances are each 4% of their standard. One is in the wage rate of permanent staff, fixed by contract. The other is in the price of fresh fish, which changes daily. Which one says more, and why?',
    hints: ['How much does each of them swing in a normal month?'],
    working: 'A contract rate should not swing at all. The price of fish swings by more than 4% in most weeks.',
    explanation: 'The wage rate. Nothing about it should vary, so even 4% must have a cause. For the fish, 4% may be a normal day.',
    choices: [
      ['Both say the same, as both are 4%', 'Looked at size only.', 'What is normal for one cost is not normal for the other.', 'key'],
      'The wage rate, since it should hardly vary at all',
      ['The fish, since its price can move by much more', 'Took a wild price as a sign of trouble.', 'For a cost that swings by nature, a variance of 4% is no surprise.'],
      ['Neither, since prices are outside control', 'Took pay by contract for a market price.', 'A rate that differs from the contract points to an error or to other grades.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A gang had one skilled worker fewer and two helpers more than the standard. Its mix variance is ₹ 6,000 adverse and its yield variance ₹ 9,000 favourable. The foreman is told to go back to the standard gang, “since the mix was wrong”. Is that good advice?',
    hints: ['What did the choice of the gang do in all?'],
    working: 'The larger gang cost more an hour, but it finished sooner: 9,000 − 6,000 = ₹ 3,000 favourable.',
    explanation: 'No. The gang saved ₹ 3,000 in all. If it does so again, the standard gang is what should be changed.',
    choices: [
      ['Yes, as an adverse mix variance has to be avoided', 'Judged one half of the decision.', 'The dearer gang needed fewer hours, and these are worth more.', 'key'],
      ['Yes, as the yield variance belongs to the workers alone', 'Gave the two halves to different people.', 'The quicker work came from the gang that the foreman chose.'],
      ['No, as mix variances of labour mean nothing', 'Threw the figure away.', 'It means what it says. It has to be read beside the yield.'],
      'No, as the gang saved ₹ 3,000 in all',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A filling line has limits of 495 g and 505 g for the average of its samples, set around 500 g. The last eight samples were 501, 502, 501, 503, 502, 503, 503 and 504 g. What should the line manager do?',
    hints: ['How often would chance alone put eight samples on the same side?'],
    working: 'All eight lie above 500 g, and they are rising. The chance of eight in a row on one side is about 1 in 128 for a normal process.',
    explanation: 'Look into it now. No single sample is outside the limits, but the run shows that the average has moved. Waiting would give away more product.',
    choices: [
      ['Nothing, as every sample is within the limits', 'Used the limits only.', 'The limits judge one sample at a time. The run tells more.', 'key'],
      ['Set the limits to 498 g and 508 g', 'Moved the limits to fit the fault.', 'The limits belong to the process as it should run.'],
      'Look into it now, as the average seems to have moved',
      ['Wait for a sample above 505 g to be sure', 'Asked for proof before a look.', 'The signal is clear enough, and each day of waiting costs product.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Setting-up is charged on units at ₹ 4, on a budget of 50 batches of 500 units. In a month 20,000 units were made in 40 batches for ₹ 80,000. A second plant with the same budget made 20,000 units in 50 smaller batches for ₹ 80,000. Which statement about the two plants is right?',
    conventions: ['The cost of setting-up rises and falls with the number of batches.'],
    hints: ['What does a batch cost in the budget, and in each plant?'],
    working: 'Budget: 50 × 500 × ₹ 4 = ₹ 1,00,000, or ₹ 2,000 a batch. On units both plants show ₹ 80,000 allowed and spent: nil. On batches the first is at standard. The second ran 10 batches too many (₹ 20,000 adverse) at ₹ 1,600 each (₹ 20,000 favourable).',
    explanation: 'On units both show a nil variance. On batches the second plant hides two large variances that cancel: too many batches, each set up cheaply. If the cheap way of setting-up were used with full batches, 40 batches would cost only ₹ 64,000.',
    choices: [
      ['Both are at standard, as both variances are nil', 'Trusted the total.', 'In the second plant two variances of ₹ 20,000 cancel.', 'key'],
      ['The second is better, as its batches were cheaper', 'Looked at the cost of a batch only.', 'It also ran 10 batches more than the output needed.'],
      ['The first is better, as it ran fewer batches', 'Looked at the number of batches only.', 'Each of its batches cost ₹ 400 more than in the other plant.'],
      'The second hides two variances of ₹ 20,000 each',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A look costs ₹ 9,000 and finds every fault. A repair costs ₹ 10,000, and a fault that goes on ₹ 40,000. The chance of a fault is 25%. A quick test for ₹ 1,000 can first tell for certain whether there is a fault, but not where. What is the best plan?',
    hints: ['Work out the expected cost of three plans: leave, look, or test first.'],
    working: 'Leave: 25% × 40,000 = ₹ 10,000. Look: 9,000 + 25% × 10,000 = ₹ 11,500. Test first, and look only if there is a fault: 1,000 + 25% × (9,000 + 10,000) = ₹ 5,750.',
    explanation: 'Test first. By itself the look does not pay, but the test saves its cost in the 75% of the cases in which nothing is wrong.',
    choices: [
      ['Leave it alone, as a look costs more than it saves', 'Compared two plans only.', '₹ 11,500 is indeed more than ₹ 10,000, but the test makes a third plan possible.', 'key'],
      'Test first, and look only if there is a fault',
      ['Look at once, as the test cannot say where the fault is', 'Saw no use in half an answer.', 'To know that nothing is wrong saves ₹ 9,000.'],
      ['Test and look in every case, to be sure', 'Paid for a look when the test finds nothing.', 'That costs ₹ 12,500, more than any other plan.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: twenty variances and one free hour'),
  cardsLevel(T, 2, 'Cards: variances in depth'),
  questionLevel(T, 3, 'recognition', 'Know what to look at', 10, 0.8, {
    templateIds: ['K27.which-point-decides', 'K27.true-control-limits', 'K27.match-the-term', 'K27.what-to-do-next'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Batches, hours and reports', 8, 0.7, {
    templateIds: ['K27.month-against-the-wrong-budget', 'K27.overrun-behind-a-steady-variance', 'K27.cost-variance-by-batches', 'K27.effect-of-the-batch-size', 'K27.overtime-in-the-rate-variance'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Mixes and gangs', 10, 0.7, {
    templateIds: ['K27.cost-of-a-substitution', 'K27.overtime-in-the-rate-variance', 'K27.true-mix-gang-and-yield', 'K27.effect-of-the-batch-size', 'K27.tf-reports-and-batches'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 7, 'medium', 'Is it worth a look?', 10, 0.7, {
    templateIds: ['K27.expected-cost-of-looking', 'K27.cost-of-false-alarms', 'K27.true-is-it-worth-a-look', 'K27.what-to-do-next', 'K27.match-the-term'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Investigation of variances', definition: 'Finding out why a result differs from the standard, so that something can be done about it.' },
  { term: 'Materiality', definition: 'Whether a sum is large enough to matter for a decision.' },
  { term: 'In-control state', definition: 'A process in which only normal chance swings are at work.' },
  { term: 'Out-of-control state', definition: 'A process in which something has changed and will go on until it is put right.' },
  { term: 'Pay-off table', definition: 'A table of the cost or gain of each action under each state of things.' },
  { term: 'Break-even chance', definition: 'The chance of a fault at which looking and leaving alone have the same expected cost.' },
  { term: 'Control limits', definition: 'Lines at a stated number of standard deviations on both sides of the average of a normal process.' },
  { term: 'Control chart', definition: 'A chart on which results are plotted in order of time between control limits.' },
  { term: 'False alarm', definition: 'A result outside the limits although the process runs normally.' },
  { term: 'Sub-usage variance', definition: 'Another name for the material yield variance; also called the revised usage variance.' },
  { term: 'Flexed budget', definition: 'The budget moved to the output that was really reached.' },
  { term: 'Cost driver', definition: 'What makes a cost rise or fall, such as the number of batches for setting-up.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M5',
    unitTitle: 'Evaluating performance',
    title: 'Cost variances in depth, and their investigation',
    summary:
      'Variances of several materials and grades of labour with idle time and overtime, whether a new mix or gang paid, reports on the wrong budget, overheads that follow batches, and which variances to look into: size, trend, control and links, expected values with a break-even chance, and control limits.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
