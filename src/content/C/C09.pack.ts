/**
 * C09 Employee cost: time, wages, incentives and turnover: the topic pack. What employees cost, time keeping and
 * booking, time and piece wages, premium plans, task and group schemes, overtime, idle time and labour turnover.
 */
import { toDecimals } from '@/engine/math/round';
import { halsey, rowan } from '@/engine/costing/wages';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C09';

const concepts: Concept[] = [
  { id: 'c1', title: 'What employees cost', oneLiner: 'Pay, bonus, benefits and the employer’s contributions, less what comes back; penalties and abnormal costs stay out.', links: ['c3', 'c7'] },
  { id: 'c2', title: 'Time keeping, time booking, payroll', oneLiner: 'One record shows who was present, the other what the hours went into; the gap between them is idle time.', links: ['c7', 'c1'] },
  { id: 'c3', title: 'Time rate and piece rate', oneLiner: 'A time wage pays for hours and a piece wage for output; each puts the risk of slow work on another side.', links: ['c4', 'c5'] },
  { id: 'c4', title: 'Halsey and Rowan plans', oneLiner: 'A time wage plus a bonus for time saved: half of the saving, or the share of the allowed time that was saved.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Task schemes and group bonus', oneLiner: 'Taylor, Merrick, Gantt, Emerson and Bedaux pay by efficiency; a group bonus is earned together.', links: ['c3', 'c4'] },
  { id: 'c6', title: 'Overtime', oneLiner: 'The premium follows its cause: the job, overheads, the department at fault, or a loss.', links: ['c7', 'c3'] },
  { id: 'c7', title: 'Idle time and labour ratios', oneLiner: 'Normal idle time is part of cost, abnormal idle time is written off; efficiency is measured on hours worked.', links: ['c2', 'c6'] },
  { id: 'c8', title: 'Labour turnover', oneLiner: 'Workers who left, or were replaced, against the average number; each departure costs money and lost output.', links: ['c1', 'c7'] },
];

/** The boiler door of the example: 40 hours allowed, ₹ 100 an hour, overheads ₹ 60 an hour. */
export const JOB = { allowed: 40, rate: 100, load: 60 };
export const PLANS = [40, 32, 20, 12].map((taken) => {
  const [h, w] = [halsey(JOB.allowed, taken, JOB.rate), rowan(JOB.allowed, taken, JOB.rate)];
  return { taken, halsey: h, rowan: w, halseyHour: h / taken, rowanHour: w / taken, load: taken * JOB.load };
});

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const paise = (x: number) => (x % 1 === 0 ? r(x) : `₹ ${toDecimals(x, 2)}`);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'Look at the row for 20 hours in the example above. If the wage rose from ₹ 100 to ₹ 110 an hour, which plan would pay more for a job done in 20 of the 40 hours?',
    hints: ['Does the wage rate change the share of the time that was saved?'],
    working: 'Halsey: ₹ 2,200 + 50% of ₹ 2,200 = ₹ 3,300. Rowan: ₹ 2,200 + 20/40 of ₹ 2,200 = ₹ 3,300.',
    explanation: 'Neither. At half of the allowed time both plans pay the same, whatever the wage is.',
    choices: [
      ['Rowan, as its bonus rests on the time wage', 'Thought that a higher wage helps one plan only.', 'Both bonuses are worked out at the hourly wage, so both rise alike.', 'key'],
      ['Halsey, as it pays half of the saving', 'Looked at one plan alone.', 'Rowan pays half of the time wage here, which is the same amount.'],
      'Neither, as both would pay ₹ 3,300',
      ['Neither, as both would pay ₹ 3,000', 'Kept the old wage.', 'The new wage raises both to ₹ 3,300.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'easy',
    text: 'A dairy has 250 workers on average. In the year 20 left, and 15 of them were replaced. Nobody else joined. What is its turnover by the replacement method?',
    hints: ['Which number does this method count?'],
    working: '15 ÷ 250 × 100 = 6%.',
    explanation: '6%. The replacement method counts only those who took the place of someone who had left.',
    choices: [
      ['8%', 'Counted the workers who left.', 'That is the separation method: 20 ÷ 250.', 'key'],
      ['2%', 'Counted the places left empty.', 'The method counts the 15 places that were filled.'],
      ['7%', 'Took the middle of those who left and those who joined.', 'That is the flux method.'],
      '6%',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What does an hour of work cost?**',
      'Kiran works at Bhima Boilers for ₹ 26,000 a month. But the firm pays more than that. **Employee cost is all that the firm gives for work**: basic pay and allowances, bonus, paid leave, its own contributions to provident fund and insurance, and benefits such as housing at what they cost. What employees pay back lowers it. The employees’ own contributions are already inside their pay. An advance, a penalty and any abnormal cost stay out.',
      '',
      'Say all this makes ₹ 30,000 a month. Kiran is paid for 208 hours, of which 8 are normal idle time. The firm charges ₹ 30,000 ÷ 200 = ₹ 150 for each hour worked. In this way the jobs bear the normal idle time as well.',
      '',
      '**Direct or indirect?** The pay of a welder can be traced to the boiler and is direct. The foreman, the cleaner and the time office serve all jobs, so their pay is an overhead.',
      '',
      '**By the hour or by the piece?** A **time wage** pays for presence. It suits fine or uneven work, but slow work costs the firm more per piece. A **piece wage** pays for output. The labour cost of a piece then stays the same, but quality and material need watching. Many firms guarantee a time wage below it.',
      '',
      'There are other forms of the time wage. A **high wage plan** pays well above the usual rate, expects a high output and allows no regular overtime. A **graduated time rate** moves with the merit of the worker or with the cost of living.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Who was here, what was done, what is paid',
      head: ['Task', 'Records', 'What to watch'],
      rows: [
        ['Time keeping: arrival and departure', 'Attendance register, tokens, clock cards, fingerprint reader', 'Nobody may clock in for a friend. Piece workers are recorded too'],
        ['Time booking: hours on each job', 'Daily or weekly time sheet, job ticket, labour cost card. A time and job card joins attendance and job times', 'Hours booked are compared with hours paid. The gap is idle time'],
        ['Setting the standard: how long a job should take', 'Method study, time study, work sampling', 'An allowance for rest is added'],
        ['Grading jobs and people', 'Job evaluation ranks the job: by simple ranking, by grades or by points for skill, effort, duty and conditions. Merit rating ranks the worker', 'Do not mix the two: one sets the wage of a post, the other rewards a person'],
        ['Payroll: from gross to net wages', 'Payroll sheet, wage slip, overtime slips', 'Invented workers. Let different people keep time, prepare the payroll and pay out'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: who gains when time is saved?',
    md: [
      `Making a boiler door should take ${JOB.allowed} hours. The wage is ${r(JOB.rate)} an hour, and overheads are ${r(JOB.load)} for each hour worked. Both premium plans guarantee the time wage and add a bonus for the time saved.`,
      '',
      '**Halsey:** bonus = 50% × time saved × hourly wage. If the door takes 32 hours: ₹ 3,200 + 50% × 8 × ₹ 100 = ₹ 3,600.',
      '',
      '**Rowan:** bonus = time saved ÷ time allowed × time wage. For the same 32 hours: ₹ 3,200 + 8 ÷ 40 × ₹ 3,200 = ₹ 3,840.',
      '',
      'Read down the table. **Rowan pays more until half of the time is saved. There the plans meet, and beyond it Halsey pays more.** Under Rowan an hour can never earn twice the wage. This protects the firm if the time allowed was far too generous.',
      '',
      'The firm gains as well. At 40 hours the door costs ₹ 4,000 in wages and ₹ 2,400 in overheads. At 32 hours under Halsey it costs ₹ 3,600 and ₹ 1,920.',
    ].join('\n'),
    table: {
      head: ['Hours taken', 'Halsey pay', 'Halsey, an hour', 'Rowan pay', 'Rowan, an hour', 'Overheads'],
      rows: PLANS.map((p) => [String(p.taken), r(p.halsey), paise(p.halseyHour), r(p.rowan), paise(p.rowanHour), r(p.load)]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Why can a higher wage make a product cheaper?**',
      'Because the firm pays by the hour and sells by the piece. If a wage of ₹ 100 brings 10 pieces, each has ₹ 10 of labour in it. If ₹ 120 brings 15 pieces, each has only ₹ 8. The same rent and power are also spread over more pieces. The wage has to buy more output, though. If the output stays at 10, the rise is a plain extra cost.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Schemes that reward output, savings or profit',
      head: ['Scheme', 'Below the standard', 'From the standard on', 'Mark to know it by'],
      rows: [
        ['Taylor', '80% of the piece rate', '120% of the piece rate', 'Two rates, no guaranteed wage'],
        ['Merrick', 'Normal rate up to 83⅓%, then 110%', '120% above the standard', 'Three rates, no penalty'],
        ['Gantt', 'Time wage, guaranteed', 'High piece rate, often 120%, on the whole output', 'Time wage below, piece wage above'],
        ['Emerson', 'Time wage. From 66⅔% a small bonus that climbs step by step', '20% of the time wage, plus 1% for each 1% above', 'Rewards beginners early'],
        ['Bedaux', 'Time wage', 'Time wage plus 75% of the value of the points saved', 'One point is one standard minute'],
        ['Group bonus', 'Each member’s time wage', 'The bonus of the group, shared by wages or hours', 'Teams whose work cannot be told apart'],
        ['Priestman', 'Time wage', 'A bonus for all, in line with the extra output', 'Output of the whole factory'],
        ['Scanlon', 'No set standard', 'A constant share of the value added', 'Sales value less what was bought in'],
        ['Towne', 'Time wage', 'Half of the saving on standard labour cost, shared by wages', 'Foremen share in it too'],
        ['Profit sharing, co-partnership', 'No set standard', 'A part of the profit, or dividends on shares held', 'The success of the whole firm'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why do some kinds of pay have a rule of their own?**',
      'Because they are not simply wages for hours. Look at what each one is paid for.',
      '',
      '- Extra pay for **night shifts and holidays** goes by its cause, like the overtime premium below.',
      '- The **employer’s contributions, leave pay and travel assistance** follow the wages: direct for direct workers, overhead for the others.',
      '- An **attendance bonus** is an overhead of the department. **Hiring and training** are overheads.',
      '- The **yearly bonus** is part of employee cost under the cost standard, whether law or profit sets it. Some writers keep the part that depends on profit out of cost.',
      '- **Compensation for early retirement or lay-off** is spread over the periods that gain, as an indirect cost.',
      '- **Fees of directors who do not run the firm** are an administrative overhead. **Dues of past years** are kept out of this year’s cost.',
      '- A **variance on standard wages** is part of employee cost if its cause is normal. Otherwise it is an abnormal cost.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Overtime premium and idle time: ask for the cause',
      head: ['Cause', 'Overtime premium', 'Idle time'],
      rows: [
        ['Regular and unavoidable', 'Production overheads, if work is heavy in general', 'Into the hourly rate, so that jobs bear it: walking to the machine, short rests'],
        ['Regular, but depends on how the shop is run', 'Production overheads', 'Production overheads: usual waiting for tools, material or repairs'],
        ['One customer’s wish', 'The job of that customer', 'The job, if the customer caused the wait'],
        ['Fault of one department', 'That department', 'That department, if the loss is within normal limits'],
        ['Abnormal: strike, flood, fire, major breakdown', 'Costing Profit and Loss Account', 'Costing Profit and Loss Account'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why does only the premium move about?**',
      'An overtime hour paid at double the wage of ₹ 100 costs ₹ 200. The first ₹ 100 is the wage for an hour of work, and the job gets that hour like any other. Only the second ₹ 100, the **premium**, exists because the work was done late. So it goes to whoever caused the lateness. If the job was in the evening only by chance, it should not look dearer than the same job done at noon.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Measuring time lost and people lost',
    steps: [
      { title: 'Three labour ratios', md: 'Of 1,000 hours available, 900 were worked and 100 were idle. The output stands for 990 standard hours. **Efficiency** = 990 ÷ 900 = 110%. **Capacity** = 900 ÷ 1,000 = 90%. **Volume** = 990 ÷ 1,000 = 99%, which is 110% × 90%. The **idle time ratio** is 100 ÷ 1,000 = 10%.' },
      { title: 'Why time is lost', md: 'Causes in **production**: breakdown, power failure, waiting for work, tools or material. Causes in **administration**: poor planning, unclear orders, too many workers. **Economic** causes: weak demand, strikes, a season that ends.' },
      { title: 'Four turnover rates', md: 'A firm had 780 workers when the year began and 820 when it ended, so 800 on average. 40 left and 80 joined, 24 of them in vacant places. **Separation:** 40 ÷ 800 = 5%. **Replacement:** 24 ÷ 800 = 3%. **Additions:** 80 ÷ 800 = 10%. **Flux:** half of (40 + 80) ÷ 800 = 7.5%. Some books take the flux rate without halving, or add replacements in place of all who joined. So state your formula.' },
      { title: 'Why people leave', md: 'Some causes can be avoided, such as low pay, poor conditions and unfair treatment. Others can hardly be, such as retirement, illness or a family that moves away.' },
      { title: 'What it costs', md: '**Preventive costs** keep people: welfare, medical care, good conditions. They are shared by departments on the number of workers. **Replacement costs** follow a departure: hiring, training, spoiled work, lost output. They go to the department that caused them, or to all as an overhead.' },
      { title: 'Profit forgone', md: 'Find the output lost while posts stood empty and take its **contribution**, not its sales. Then add what was spent on settlement, hiring and training.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'What makes up employee cost?', 'Pay and allowances, bonus, paid leave, the employer’s contributions and benefits at cost, less recoveries and subsidies.', 'Housing costs ₹ 9,000 and ₹ 2,000 is recovered: ₹ 7,000.', 'Adding the employees’ own contributions to gross pay.'),
  card('c1', 'Direct or indirect employee cost?', 'Direct if it can be traced to a product or job with reasonable effort. Otherwise it is an overhead.', 'Tailor of a uniform: direct. Foreman: indirect.', 'Treating all factory wages as direct.'),
  card('c1', 'What stays out of employee cost?', 'Advances, penalties, abnormal costs, and wages made up for unpaid work.', 'A late fee on provident fund is a penalty.', 'Leaving the bonus out as a share of profit.'),
  card('c1', 'Night shift and holiday allowance', 'Treated like the overtime premium: customer’s wish to the job, general pressure to overheads, a department’s fault to that department.', 'Night shift run for heavy orders: overheads.', 'Charging the job that happened to be done at night.'),
  card('c2', 'Time keeping and time booking', 'Time keeping records presence. Time booking records the hours on each job.', 'Clock card: 8 hours. Job tickets: 7 hours. Idle: 1 hour.', 'Thinking that piece workers need no attendance record.'),
  card('c2', 'How to keep invented workers off the payroll', 'Different people keep time, prepare the payroll and pay out. Names are checked against the staff records.', 'The cashier pays each worker in person, with a witness.', 'Letting the foreman do all three.'),
  card('c2', 'Job evaluation or merit rating?', 'Job evaluation ranks the job. Merit rating ranks the person who does it.', 'Welder above packer: evaluation. A careful welder gets more: merit.', 'Using them as two names for one thing.'),
  card('c3', 'Piece rate from a time wage', 'Hourly wage × standard minutes for a piece ÷ 60.', '₹ 90 × 10 ÷ 60 = ₹ 15 a piece.', 'Dividing by the output of the day and not by the standard.'),
  card('c3', 'Labour cost of a piece when output rises', 'Time wage: it falls. Straight piece wage: it stays the same.', '₹ 800 a day for 80 pieces: ₹ 10. For 100 pieces: ₹ 8.', 'Forgetting that fixed overheads per piece fall in both cases.'),
  card('c4', 'Halsey plan', 'Time wage + 50% × time saved × hourly wage.', '40 allowed, 32 taken, ₹ 100: ₹ 3,200 + ₹ 400.', 'Taking the bonus on the time taken.'),
  card('c4', 'Rowan plan', 'Time wage + time saved ÷ time allowed × time wage.', '₹ 3,200 + 8/40 × ₹ 3,200 = ₹ 3,840.', 'Dividing by the time taken.'),
  card('c4', 'When do Halsey and Rowan pay the same?', 'When half of the allowed time is saved. Before that Rowan pays more, after it Halsey.', '20 of 40 hours: ₹ 3,000 each.', 'Thinking that Rowan always pays more.'),
  card('c4', 'Halsey-Weir and Barth', 'Halsey-Weir pays one third of the time saved. Barth pays the hourly wage × √(time allowed × time taken).', '9 allowed, 4 taken: Barth pays √36 = 6 hours.', 'Using 50% for the Weir form.'),
  card('c5', 'Taylor or Merrick?', 'Taylor: 80% and 120% of the piece rate. Merrick: 100%, 110% and 120%, with steps at 83⅓% and 100%.', '90% efficient: Taylor 80%, Merrick 110%.', 'Applying the high rate only to the extra pieces.'),
  card('c5', 'Gantt task and bonus plan', 'Below the standard the time wage. From the standard on a high piece rate on the whole output.', 'Reach the task: time wage + 20%.', 'Paying a slow worker by the piece.'),
  card('c5', 'Emerson above the standard', 'Bonus of 20% of the time wage, plus 1% for each 1% above 100% efficiency.', '110% efficient: 30% bonus.', 'Multiplying 120% by 110%.'),
  card('c5', 'Bedaux points', 'A point is one standard minute. The worker gets the time wage + 75% of the value of the points saved.', '560 points in 480 minutes: 80 saved, 60 paid.', 'Paying for all the points saved.'),
  card('c5', 'Priestman, Scanlon and Towne', 'Priestman: output above the factory’s standard. Scanlon: a constant share of value added. Towne: half of the saving on standard labour cost.', 'Labour ₹ 40,000 below standard: Towne shares ₹ 20,000.', 'Sharing out the whole saving under Towne.'),
  card('c6', 'What is overtime premium?', 'Only the extra pay beyond the normal wage of the extra hours.', 'Paid double at ₹ 100: the premium is ₹ 100, not ₹ 200.', 'Moving the whole pay of the hour to overheads.'),
  card('c6', 'Who bears the overtime premium?', 'Customer’s wish: the job. General pressure: overheads. A department’s fault: that department. Abnormal cause: written off.', 'Rush order for a hotel: the hotel’s job.', 'Charging the job that happened to be done last.'),
  card('c7', 'Normal and abnormal idle time', 'Normal: in the hourly rate or in overheads. Abnormal: Costing Profit and Loss Account.', 'Tea break: in the rate. Flood: written off.', 'Adding wages of a strike to prime cost.'),
  card('c7', 'Efficiency, capacity and volume', 'Standard hours ÷ hours worked. Hours worked ÷ hours available. Standard hours ÷ hours available.', '110% × 90% = 99%.', 'Measuring efficiency on hours that include idle time.'),
  card('c8', 'Four ways to measure labour turnover', 'Separation: left. Replacement: replaced. Additions: joined. Flux: half of left and joined. Each ÷ average number of workers.', '40, 24, 80 and 60 on 800: 5%, 3%, 10% and 7.5%.', 'Counting people hired for new posts as replacements.'),
  card('c8', 'Preventive or replacement cost?', 'Preventive: spent so that people stay. Replacement: caused by people who left.', 'Crèche: preventive. Training a successor: replacement.', 'Cutting preventive costs and wondering why the others rise.'),
  card('c8', 'Profit forgone through labour turnover', 'Contribution of the lost output + costs of settlement, hiring and training.', 'Lost sales ₹ 5,00,000 at 20% + ₹ 60,000 = ₹ 1,60,000.', 'Taking the lost sales as lost profit.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'A firm rents a flat for a supervisor at ₹ 9,000 a month and spends ₹ 800 on its upkeep. The supervisor pays ₹ 2,000 of this back. A similar flat would cost the supervisor ₹ 12,000. What does the flat add to employee cost?',
    hints: ['Take what the firm spends and what comes back.'],
    working: '₹ 9,000 + ₹ 800 − ₹ 2,000 = ₹ 7,800.',
    explanation: '₹ 7,800 a month. A benefit counts at what it costs the firm, less what is recovered.',
    choices: [
      ['₹ 10,000', 'Used what the flat is worth to the supervisor.', 'Cost is what the firm gives up, not what the employee gains.', 'key'],
      ['₹ 9,800', 'Left out the recovery.', 'The ₹ 2,000 comes back, so the firm does not bear it.'],
      '₹ 7,800',
      ['₹ 7,000', 'Left out the upkeep.', 'It is part of what the housing costs the firm.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A workshop changes from a time wage to a straight piece rate. The rate equals the old labour cost of a piece. Output then rises by a quarter, and rent and other fixed costs stay as they were. What happens to the cost of a piece?',
    hints: ['Take labour and fixed costs one at a time.'],
    working: 'Labour: each piece earns the same rate as before. Fixed costs: the same sum is spread over more pieces.',
    explanation: 'Labour cost of a piece stays the same and its share of fixed costs falls. So the firm gains even though it saves nothing on wages.',
    choices: [
      ['Labour and fixed costs of a piece both fall', 'Treated the piece wage like a time wage.', 'Under a time wage labour cost of a piece would fall. A piece rate pays every piece alike.', 'key'],
      ['Labour cost of a piece rises, fixed costs stay', 'Mixed up total and unit cost.', 'Total wages rise with output, but each piece costs the same.'],
      ['Nothing changes, as the rate equals the old cost', 'Stopped at labour cost.', 'The fixed costs are now spread over more pieces.'],
      'Labour cost of a piece stays, fixed costs fall',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A new plant has many learners. It wants to guarantee them a time wage. It also wants anyone who reaches the full task to earn a clearly higher rate on the whole output. Which scheme fits?',
    hints: ['Look for the guarantee first.'],
    working: 'Taylor and Merrick guarantee no time wage. A straight piece rate has no higher rate. Gantt has both features.',
    explanation: 'The Gantt plan. It protects those below the task and pays a high piece rate from the task on.',
    choices: [
      ['Taylor’s differential piece rate', 'Saw the high rate and missed the guarantee.', 'Below the standard Taylor pays even less than the normal piece rate.', 'key'],
      'Gantt task and bonus plan',
      ['Merrick’s multiple piece rate', 'Took a missing penalty for a guarantee.', 'Merrick pays slow workers by the piece, with no time wage to fall back on.'],
      ['A straight piece rate', 'Chose the simplest link to output.', 'It has neither a guarantee nor a higher rate.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Before a festival a sweet maker works two extra hours every day. Order P is packed at noon, and Order Q, for the same goods, in the evening at double pay. Neither customer asked for speed. Which order bears the premium?',
    hints: ['Would it change anything if Q had been packed first?'],
    working: 'The festival rush caused the overtime, not Order Q. The premium goes to overheads, and all output shares it.',
    explanation: 'Both share it, through production overheads. Q was packed in the evening only by chance.',
    choices: [
      ['Order Q alone, as it was packed in the extra hours', 'Went by the clock and not by the cause.', 'The rush is general. Changing the order of the work would shift the cost, though nothing else had changed.', 'key'],
      ['Neither, as it goes to the Costing Profit and Loss Account', 'Took a yearly rush for something abnormal.', 'A festival season is expected, so its cost is a normal one.'],
      'Both orders, through production overheads',
      ['Order P alone, as it used up the normal hours', 'Looked for one order to blame.', 'No single order caused the overtime.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A firm divides its wages by the hours it expects to be worked, after 8% of the hours paid for normal idle time. Jobs are charged at this rate for each hour worked. In May only 5% of the hours paid were idle. How do the wages charged to jobs compare with the wages paid?',
    conventions: ['Wages and hours paid in May were as expected.'],
    hints: ['Take 100 hours at ₹ 92 an hour paid.'],
    working: 'Say 100 hours at ₹ 92 = ₹ 9,200 paid. Rate: ₹ 9,200 ÷ 92 = ₹ 100. Charged in May: 95 × ₹ 100 = ₹ 9,500.',
    explanation: 'More was charged than paid. The rate allows for 8 idle hours in 100, and only 5 occurred, so three more hours were charged to jobs.',
    choices: [
      ['Less was charged, as fewer hours were idle', 'Took a lower idle time for a lower charge.', 'Fewer idle hours mean more hours worked, and each one is charged.', 'key'],
      ['The same was charged, as the rate did not change', 'Looked at the rate and not at the hours.', 'The charge is rate × hours worked, and more hours were worked.'],
      'More was charged, as more hours were worked',
      ['The same was charged, as idle hours are left out', 'Forgot that the rate already contains idle hours.', 'The rate was raised for 8% of idle time, more than occurred.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'Two mills have the same average number of workers and the same separation rate of 10%. The replacement rate is 9% at Mill A and 2% at Mill B. Neither created new posts. What do the rates tell you?',
    hints: ['What happened to the places of those who left Mill B?'],
    working: 'Of every 10 who left, A filled 9 places and B only 2. B let most of the places go.',
    explanation: 'As many people left both mills, but B is shrinking: it filled only a fifth of the vacant places. One rate alone would hide this.',
    choices: [
      ['Mill B keeps its workers better than Mill A', 'Took a low replacement rate for low turnover.', 'As many left B as left A. The separation rate shows it.', 'key'],
      ['Mill A hired more people than it lost', 'Compared the two mills and not the two rates.', 'A filled 9 places for every 10 who left.'],
      ['Mill B must have made a mistake in its count', 'Expected the two rates to be equal.', 'They differ whenever places are left empty.'],
      'Mill B left most of the vacant places empty',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: what an hour of work costs'),
  cardsLevel(T, 2, 'Cards: wages, schemes and turnover'),
  questionLevel(T, 3, 'recognition', 'Know the terms', 10, 0.8, {
    templateIds: ['C09.place-of-an-employee-cost', 'C09.true-time-records', 'C09.which-incentive-scheme', 'C09.which-plan-for-many', 'C09.normal-or-abnormal-idle-time', 'C09.cost-of-turnover', 'C09.tf-time-and-piece'],
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, {
    templateIds: ['C09.time-not-booked', 'C09.piece-rate-with-guarantee', 'C09.halsey-earnings', 'C09.taylor-earnings', 'C09.week-with-overtime', 'C09.turnover-rate'],
  }),
  questionLevel(T, 5, 'guided', 'Employee cost and premium plans', 8, 0.7, {
    templateIds: ['C09.total-employee-cost', 'C09.unit-cost-after-a-raise', 'C09.rowan-earnings', 'C09.halsey-or-rowan', 'C09.cost-of-an-effective-hour'],
    handwrittenIds: hwIds(T, 1),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Records, wages and schemes', 10, 0.7, {
    templateIds: ['C09.true-employee-cost', 'C09.match-time-records', 'C09.true-premium-plans', 'C09.merrick-earnings', 'C09.emerson-earnings', 'C09.share-of-a-labour-saving'],
    handwrittenIds: hwIds(T, 2, 3),
  }),
  questionLevel(T, 7, 'medium', 'Overtime, idle time and turnover', 10, 0.7, {
    templateIds: ['C09.treatment-of-overtime-premium', 'C09.true-idle-and-overtime', 'C09.abnormal-idle-time', 'C09.joined-for-new-posts', 'C09.tf-labour-turnover'],
    handwrittenIds: hwIds(T, 4, 5, 6),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Employee cost', definition: 'All that a firm gives for the work of its employees, in money or in kind, less what it recovers.' },
  { term: 'Time keeping', definition: 'Recording when each worker comes and goes.' },
  { term: 'Time booking', definition: 'Recording the hours that each worker spends on each job.' },
  { term: 'Job ticket', definition: 'A slip with the start and finish of one worker’s time on one job.' },
  { term: 'Merit rating', definition: 'Judging how well a person does the job, as a basis for pay or promotion.' },
  { term: 'Job evaluation', definition: 'Ranking jobs by what they demand, as a basis for wage grades.' },
  { term: 'Piece rate', definition: 'A wage paid for each piece made.' },
  { term: 'Halsey plan', definition: 'A premium plan that pays the time wage and half the wage of the time saved.' },
  { term: 'Rowan plan', definition: 'A premium plan that raises the time wage by the share of the allowed time that was saved.' },
  { term: 'Differential piece rate', definition: 'Taylor’s scheme with a low piece rate below the standard and a high one from the standard on.' },
  { term: 'Gantt plan', definition: 'A scheme with a guaranteed time wage below the task and a high piece rate from the task on.' },
  { term: 'Bedaux point', definition: 'The work of one standard minute, used to measure work of all kinds.' },
  { term: 'Overtime premium', definition: 'The extra pay for overtime hours beyond the normal wage of these hours.' },
  { term: 'Idle time', definition: 'Time that is paid but not worked: hours paid less hours booked.' },
  { term: 'Labour efficiency ratio', definition: 'Standard hours of the output divided by the hours worked, as a percentage.' },
  { term: 'Labour turnover', definition: 'The movement of workers out of and into a firm, measured against their average number.' },
  { term: 'Replacement cost of turnover', definition: 'Cost that arises because workers have left, such as hiring, training and lost output.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P08',
    unitId: 'P08-M2',
    unitTitle: 'Cost ascertainment: elements of cost',
    title: 'Employee cost: time, wages, incentives and turnover',
    summary:
      'What belongs to employee cost; time keeping, time booking and payroll; time and piece wages; the Halsey and Rowan plans, task schemes such as Taylor, Merrick, Gantt, Emerson and Bedaux, and plans for groups and for the whole workforce; overtime and idle time, normal and abnormal; labour ratios; measuring labour turnover, its costs and the profit forgone.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
