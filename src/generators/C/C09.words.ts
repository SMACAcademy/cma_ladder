/**
 * C09 word templates: employee cost (c1), time keeping and booking (c2), time and piece wages (c3), premium plans (c4),
 * task and group schemes (c5), overtime (c6), idle time (c7) and labour turnover (c8). Every question comes from a bank
 * of our own.
 */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from './costing.shared';
import { twoMarks } from './C10.shared';

// ---------------------------------------------------------------- c1

const place = classifyTemplate({
  id: 'C09.place-of-an-employee-cost',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    direct: { label: 'Direct employee cost', means: 'Direct employee cost can be traced to a product or job without much trouble.' },
    works: { label: 'Production overheads', means: 'Pay for work that helps production as a whole is a production overhead.' },
    other: { label: 'Overheads outside production', means: 'Pay for office, selling and delivery work is an overhead outside production.' },
    out: { label: 'Kept out of employee cost', means: 'Penalties, abnormal costs, dues of past years and amounts that come back are no employee cost of the year.' },
  },
  ask: 'Where does this belong?',
  hints: ['Can it be traced to a product? If not, whom does the work serve?'],
  items: [
    item('Wages of a tailor who stitches the uniforms ordered by one school.', 'direct', 'works', 'The work can be traced to the order.'),
    item('Pay of the mason who lays the bricks of a house under contract.', 'direct', 'works', 'The mason works on the house itself.'),
    item('Wages of the operator who shapes each bowl on the machine.', 'direct', 'works', 'The time per bowl is easy to measure.'),
    item('Employer’s provident fund contribution for the welders on a ship.', 'direct', 'works', 'It follows the wages of the welders, which are traced to the ship.'),
    item('Salary of the foreman who watches over four production lines.', 'works', 'direct', 'The work serves all four lines, so no product can be named.'),
    item('Wages of the mechanics who keep all the machines running.', 'works', 'direct', 'They serve the whole workshop.'),
    item('Pay of the time office clerk at the factory gate.', 'works', 'other', 'The time office serves the factory as a whole.'),
    item('Wages of the crane driver who moves goods for every workshop.', 'works', 'direct', 'The time cannot be traced to one product with reasonable effort.'),
    item('Salary of the clerk who writes up the ledgers in the head office.', 'other', 'works', 'This is office work, not production.'),
    item('Pay of the drivers who take finished goods to the shops.', 'other', 'works', 'Delivery comes after production.'),
    item('Commission of the sales staff in the northern region.', 'other', 'direct', 'It belongs to selling, not to making.'),
    item('Extra pay for a night shift that runs because orders are heavy in general.', 'works', 'direct', 'Which job is done at night is chance, so all output shares the extra pay.'),
    item('Pay of the clerk who hires and trains workers for all the workshops.', 'works', 'other', 'Hiring and training serve the workshops as a whole.'),
    item('Wages of an earlier year, paid now because a court settled a dispute.', 'out', 'direct', 'It pays for work of a past year.'),
    item('Penalty for paying the provident fund contribution late.', 'out', 'works', 'A penalty pays for a fault and not for work.'),
    item('A festival advance that the workers will repay in five months.', 'out', 'other', 'It comes back, so it is no cost.'),
    item('Wages paid while a flood kept the factory shut for nine days.', 'out', 'works', 'This cost is abnormal and is written off.'),
  ],
});

const COST_FACTS: Fact[] = [
  fact('Free housing is employee cost, at what it costs the firm.', 'Free housing is left out of employee cost, as no money is paid.', 'A benefit in kind is part of the pay for work, valued at the resources it uses.'),
  fact('Rent recovered from employees lowers employee cost.', 'Rent recovered from employees is shown as other income only.', 'The firm bears only what is left after the recovery.'),
  fact('Pay of contract and part-time staff is employee cost too.', 'Only the pay of permanent staff is employee cost.', 'What counts is that they work for the firm, not how long they stay.'),
  fact('A subsidy received towards wages is taken off employee cost.', 'A subsidy received towards wages leaves employee cost unchanged.', 'It lowers what the work costs the firm.'),
  fact('Compensation for a retirement scheme is spread over the years that gain.', 'Compensation for a retirement scheme is charged to one month’s output.', 'The saving lasts for years, so the cost follows it.'),
  fact('The employees’ own share of the provident fund is part of gross pay.', 'The employees’ own share of the provident fund is added to gross pay.', 'It is held back from the pay, so adding it would count it twice.'),
  fact('High wages can go together with a low labour cost per unit.', 'High wages always lead to a high labour cost per unit.', 'If output rises more than the wage, each unit costs less.'),
  fact('Bonus and ex gratia payments are part of employee cost.', 'Bonus and ex gratia payments are kept out of employee cost.', 'They are paid for the work of the year, whatever they are based on.'),
  fact('Fees of directors who take no part in running the firm are an administrative overhead.', 'Fees of directors who take no part in running the firm are employee cost.', 'They are not employees. The pay of executive directors is employee cost.'),
  fact('With standard wages, a variance from normal causes is part of employee cost.', 'With standard wages, every variance is kept out of employee cost.', 'Only a variance from abnormal causes is kept apart.'),
  fact('No cost is made up for work that nobody is paid for.', 'A fair wage is added for work that nobody is paid for.', 'Employee cost under the cost standard leaves out imputed costs.'),
];
const trueCost = factTemplate({
  id: 'C09.true-employee-cost', conceptId: 'c1', difficulty: 'medium', about: 'employee cost', facts: COST_FACTS,
  hints: ['Ask what the firm bears in the end for the work of its employees.'],
});

// ---------------------------------------------------------------- c2

const TIME_FACTS: Fact[] = [
  fact('Time keeping records when a worker comes and goes.', 'Time keeping records how long each job took.', 'It is a record of attendance. The hours on each job come from time booking.'),
  fact('Time booking shows on which job the hours were spent.', 'Time booking shows only that a worker was present.', 'It splits the day over jobs, so labour can be charged to them.'),
  fact('Piece workers have to record their attendance as well.', 'Piece workers need no record of attendance.', 'It is needed for discipline, for benefits and for a guaranteed wage.'),
  fact('Time paid less time booked is idle time.', 'Time booked less time paid is idle time.', 'These are the hours for which there is a wage but no work.'),
  fact('A fingerprint reader makes it hard to clock in for someone else.', 'A signed register makes it hardest to clock in for someone else.', 'A fingerprint cannot be lent. A name can be signed by a friend.'),
  fact('The payroll should list only people who appear on the staff records.', 'The payroll may be drawn up from the foreman’s memory.', 'The check keeps invented workers off the payroll.'),
  fact('Those who draw up the payroll should not hand out the cash.', 'Those who draw up the payroll are best placed to hand out the cash.', 'Two people make a fraud harder than one.'),
  fact('One labour cost card can follow a job through several workers.', 'One labour cost card belongs to one worker for the whole year.', 'Each worker on the job enters the time, so the card gives its whole labour cost.'),
  fact('Clock cards and job tickets are compared at regular times.', 'Clock cards and job tickets cannot be compared.', 'The comparison brings out idle time and wrong entries.'),
];
const trueTime = factTemplate({
  id: 'C09.true-time-records', conceptId: 'c2', difficulty: 'easy', about: 'time records and payroll', facts: TIME_FACTS,
  hints: ['One record is about being there, the other about what was done.'],
});
const matchRecords = matchTemplate({
  id: 'C09.match-time-records',
  conceptId: 'c2',
  difficulty: 'medium',
  intro: 'Match each record with its main use.',
  heads: ['Record', 'Main use'],
  pairs: [
    ['Clock card', 'Hours at which one worker came and left'],
    ['Job ticket', 'Start and finish of one worker’s time on one job'],
    ['Daily time sheet', 'One worker’s day, split over all jobs'],
    ['Labour cost card', 'Time of all the workers on one job'],
    ['Payroll sheet', 'Gross wages, deductions and net wages of each worker'],
    ['Idle time card', 'Hours paid without work, with the cause'],
    ['Overtime slip', 'Approval of work beyond the normal hours'],
  ],
  hints: ['Is the record about a worker, about a job or about money?'],
});

// ---------------------------------------------------------------- c3

const WAGE_FACTS: Fact[] = [
  fact('A time wage suits work where quality matters more than speed.', 'A piece wage suits work where quality matters more than speed.', 'Under a time wage nobody gains by hurrying.'),
  fact('Under a straight piece rate, labour cost per piece stays the same.', 'Under a straight piece rate, labour cost per piece falls as output rises.', 'Every piece earns the same rate, whoever makes it.'),
  fact('Under a time wage, a slow worker raises the labour cost per piece.', 'Under a time wage, labour cost per piece is the same for all.', 'The same wage is spread over fewer pieces.'),
  fact('A learner is better paid by time than by the piece.', 'A learner is better paid by the piece than by time.', 'Learners make few pieces at first and need time to learn.'),
  fact('A piece rate calls for output that can be counted.', 'A piece rate suits work that cannot be counted.', 'Without a count nobody knows what to pay.'),
  fact('A guaranteed wage protects piece workers when machines stop.', 'A guaranteed wage lowers the pay of piece workers when machines stop.', 'They get at least the time wage for hours lost without their fault.'),
  fact('Piece workers have a reason to waste material in their hurry.', 'Piece workers have no reason to hurry.', 'They are paid by number, so checks on quality and waste are needed.'),
  fact('The standard time for a job rests on time and motion study.', 'The standard time for a job is the time of the slowest worker.', 'The study measures the work and adds an allowance for rest.'),
];
const tfWages = tfTemplate({ id: 'C09.tf-time-and-piece', conceptId: 'c3', difficulty: 'easy', facts: WAGE_FACTS, hints: ['Who gains or loses when the work goes faster or slower?'] });
const threeWages = statementsTemplate({
  id: 'C09.three-statements-wages', conceptId: 'c3', difficulty: 'complex', about: 'time and piece wages', facts: WAGE_FACTS,
  hints: ['Take one hour or one piece and see what is paid for it.'],
});

// ---------------------------------------------------------------- c4

const PLAN_FACTS: Fact[] = [
  fact('Halsey and Rowan pay the same when half the allowed time is saved.', 'Halsey and Rowan pay the same when a third of the allowed time is saved.', 'Both bonuses are then one quarter of the wage for the allowed time.'),
  fact('If less than half the time is saved, Rowan pays more than Halsey.', 'If less than half the time is saved, Halsey pays more than Rowan.', 'The time taken is then more than half the time allowed, so its share is worth more.'),
  fact('Under Rowan, the earnings of an hour never reach twice the wage.', 'Under Rowan, the earnings of an hour can pass three times the wage.', 'The bonus is a share of the time wage, and that share is always below one.'),
  fact('Under both plans a worker who saves no time gets the time wage.', 'Under both plans a worker who saves no time loses part of the wage.', 'The time wage is guaranteed. The bonus only comes on top.'),
  fact('Under Halsey, the firm keeps half the wage of the time saved.', 'Under Halsey, the worker gets the whole wage of the time saved.', 'The saving is shared in halves.'),
  fact('Rowan protects the firm when the time allowed was set too high.', 'Rowan makes the firm pay most when the time allowed was set too high.', 'If nearly all the time is saved, the Rowan bonus becomes small again.'),
  fact('Labour cost of a job falls under both plans as time is saved.', 'Labour cost of a job rises under both plans as time is saved.', 'The bonus is always less than the wage for the hours saved.'),
  fact('Saving time also spreads fixed overheads over more output.', 'Saving time has no effect on overheads per unit.', 'More jobs fit into the same hours, so each bears less.'),
];
const truePlans = factTemplate({
  id: 'C09.true-premium-plans', conceptId: 'c4', difficulty: 'medium', about: 'the Halsey plan (with a 50% bonus) and the Rowan plan', facts: PLAN_FACTS,
  hints: ['Try it with 10 hours allowed and a wage of ₹ 1.'],
});

// ---------------------------------------------------------------- c5

const whichScheme = classifyTemplate({
  id: 'C09.which-incentive-scheme',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    taylor: { label: 'Taylor’s differential piece rate', means: 'Taylor has two piece rates, a low one below the standard and a high one from the standard on.' },
    merrick: { label: 'Merrick’s multiple piece rate', means: 'Merrick has three piece rates and no rate below the normal one.' },
    gantt: { label: 'Gantt task and bonus plan', means: 'Gantt guarantees the time wage below the standard and pays a high piece rate above it.' },
    emerson: { label: 'Emerson’s efficiency plan', means: 'Emerson pays a bonus that grows step by step with efficiency, from two thirds of the standard on.' },
    bedaux: { label: 'Bedaux points plan', means: 'Bedaux measures work in points of one standard minute each.' },
    group: { label: 'Group bonus plan', means: 'A group bonus is earned together and then shared.' },
  },
  ask: 'Which scheme is this?',
  hints: ['How many rates are there? Is a time wage guaranteed? Who earns the bonus?'],
  items: [
    item('A worker who misses the standard by one piece is paid 80% of the normal rate for the whole output.', 'taylor', 'merrick', 'Only this scheme punishes slow work with a rate below the normal one.'),
    item('There are two rates per piece. The whole output is paid at one or the other, and no time wage is guaranteed.', 'taylor', 'gantt', 'Two rates without a guaranteed wage are the mark of this scheme.'),
    item('At 90% of the standard a worker gets 110% of the normal piece rate, and above 100% gets 120%.', 'merrick', 'taylor', 'There is a middle step for those who come close to the standard.'),
    item('Three piece rates are used. Slow workers get the normal rate and are not punished.', 'merrick', 'taylor', 'It softens the two-rate scheme by a middle step.'),
    item('Below the standard the time wage is paid. From the standard on, the whole output earns a high piece rate.', 'gantt', 'taylor', 'It joins a guaranteed time wage with a high piece rate.'),
    item('A worker who just reaches the task gets the time wage and 20% more. Below it there is no bonus at all.', 'gantt', 'emerson', 'The bonus starts only at the full task.'),
    item('A bonus begins at two thirds of the standard and reaches 20% at the standard. After that it grows with each 1%.', 'emerson', 'gantt', 'The bonus climbs with efficiency long before the standard is reached.'),
    item('Beginners get a small bonus well before they reach 100% efficiency, on top of a guaranteed wage.', 'emerson', 'merrick', 'The early, small steps encourage slow workers.'),
    item('Each job is given a number of points, and one point is the work of one standard minute.', 'bedaux', 'emerson', 'Points of a standard minute are the unit of this plan.'),
    item('Work of many kinds is measured in one common unit of a minute, and 75% of the units saved are paid.', 'bedaux', 'group', 'The common unit is the point, and three quarters of the saving go to the worker.'),
    item('Eight workers assemble one bus. The bonus is earned by all and shared in agreed parts.', 'group', 'bedaux', 'Nobody’s own output can be measured, so the team earns it together.'),
    item('If the factory beats its standard output, all workers get a bonus in line with the increase.', 'group', 'gantt', 'It rests on what all of them make together.'),
  ],
});

const groupPlan = classifyTemplate({
  id: 'C09.which-plan-for-many',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    priestman: { label: 'Priestman’s production bonus', means: 'Priestman pays all workers a bonus when the output of the factory passes the standard.' },
    scanlon: { label: 'Scanlon plan', means: 'Scanlon pays the workers a constant share of the value that they add.' },
    towne: { label: 'Towne plan', means: 'Towne shares half of what is saved on the standard labour cost.' },
    profit: { label: 'Profit sharing', means: 'Profit sharing gives workers an agreed part of the profit.' },
    partner: { label: 'Co-partnership', means: 'Under co-partnership the workers own shares of the firm.' },
  },
  ask: 'Which plan is this?',
  hints: ['On what does the reward rest: output, added value, labour cost, profit or ownership?'],
  items: [
    item('The factory made 8% more than its standard output, so every worker gets 8% on top of the wage.', 'priestman', 'towne', 'The bonus follows the output of the whole factory.'),
    item('A standard output for the month is agreed with the workers. A bonus is due only if the whole factory beats it.', 'priestman', 'profit', 'Output against a standard for the factory decides.'),
    item('Workers get a constant share of the sales value less the material bought in.', 'scanlon', 'profit', 'Sales value less what was bought in is the added value.'),
    item('The ratio of wages to added value is fixed. If the workers add more value, their pay rises with it.', 'scanlon', 'priestman', 'A constant share of added value is the mark of this plan.'),
    item('Labour cost ₹ 40,000 less than its standard. Workers and foremen share ₹ 20,000 in line with their wages.', 'towne', 'scanlon', 'Half of the saving in labour cost is shared.'),
    item('Foremen and workers are rewarded only for lowering the labour cost of a piece below its standard.', 'towne', 'priestman', 'The plan looks at labour cost alone.'),
    item('At the year end the workers receive an agreed percentage of what the firm has earned.', 'profit', 'partner', 'The reward rests on the profit of the year.'),
    item('In a good year the staff get a larger yearly bonus, because it is a part of the surplus.', 'profit', 'towne', 'The surplus of the firm decides, not the output of one team.'),
    item('The firm lends its workers money to buy its shares, and they receive dividends.', 'partner', 'profit', 'The workers become owners.'),
    item('Workers hold part of the capital and vote at the yearly meeting.', 'partner', 'scanlon', 'Holding capital goes further than a bonus.'),
  ],
});

// ---------------------------------------------------------------- c6

const premium = classifyTemplate({
  id: 'C09.treatment-of-overtime-premium',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    job: { label: 'Charge it to the job', means: 'If the customer asks for speed, that customer’s job bears the premium.' },
    works: { label: 'Treat it as production overheads', means: 'If work is heavy in general, all output shares the premium.' },
    dept: { label: 'Charge it to the department at fault', means: 'If one department caused the delay, it bears the premium.' },
    loss: { label: 'Charge the Costing Profit and Loss Account', means: 'If the cause is abnormal, the premium is kept out of cost.' },
  },
  ask: 'How is the overtime premium treated?',
  hints: ['Who or what caused the overtime?'],
  items: [
    item('A hotel wants its furniture two weeks early and agrees to pay for the overtime.', 'job', 'works', 'The customer’s wish caused the overtime.'),
    item('A rush order for a hospital is finished at night at the hospital’s request.', 'job', 'loss', 'The premium belongs to this order alone.'),
    item('A client changes the delivery date, and only that client’s boiler is made in overtime.', 'job', 'dept', 'The change came from the client.'),
    item('Orders for coolers rise every summer, and the whole shop works longer.', 'works', 'job', 'Which product is made after hours is a matter of chance, so all share the premium.'),
    item('The plan for the year already counts on six hours of overtime a week in all shops.', 'works', 'loss', 'It is a regular part of production.'),
    item('Demand has grown faster than the staff, and every line runs an extra hour.', 'works', 'dept', 'The pressure is general and belongs to no single job.'),
    item('The cutting shop started late for a week, and it works on to catch up.', 'dept', 'works', 'The delay was its own fault.'),
    item('The tool room forgot to sharpen the dies, so its staff had to stay behind.', 'dept', 'loss', 'One department’s neglect caused the extra hours.'),
    item('A cyclone cut the power for four days, and the lost output is made up at night.', 'loss', 'works', 'The cause is abnormal and beyond control.'),
    item('After a fire in the store, work goes on at weekends to replace burnt goods.', 'loss', 'job', 'A fire is no part of normal working.'),
  ],
});

// ---------------------------------------------------------------- c7

const idle = classifyTemplate({
  id: 'C09.normal-or-abnormal-idle-time',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    rate: { label: 'Normal: recovered through the hourly rate', means: 'Short losses of time that every worker has each day are built into the hourly rate.' },
    works: { label: 'Normal: charged to production overheads', means: 'Usual idle time that arises in running the workshop is an overhead.' },
    loss: { label: 'Abnormal: written off as a loss', means: 'Idle time from strikes, accidents and the like is kept out of cost.' },
    none: { label: 'Not idle time at all', means: 'Time booked to a job or to other work is not idle.' },
  },
  ask: 'How is this time treated?',
  conventions: ['Small losses of time that each worker has every day are recovered through the hourly rate. Other usual waiting time is an overhead.'],
  hints: ['Is work being done? If not, was the loss to be expected?'],
  items: [
    item('The walk from the gate to the machine at the start of each shift.', 'rate', 'none', 'Every worker loses these minutes each day.'),
    item('Short pauses for tea and rest that everyone takes.', 'rate', 'loss', 'They are needed, and every worker has them each day.'),
    item('The few minutes between the end of one job and the start of the next.', 'rate', 'works', 'This gap comes with each change of job and cannot be avoided.'),
    item('Waiting for tools and instructions, about as much as in any other month.', 'works', 'rate', 'It is usual, but it depends on how the workshop is run.'),
    item('The usual stops for setting and small repairs of machines.', 'works', 'loss', 'They come up all the time in running a workshop.'),
    item('Waiting for the next lot from the store, within the hours allowed for this.', 'works', 'loss', 'It lies within the limit that the firm allows.'),
    item('Three weeks without work because of a lockout.', 'loss', 'works', 'A lockout is no part of normal working.'),
    item('Nine days lost after an accident wrecked the main shaft.', 'loss', 'works', 'An accident is abnormal.'),
    item('Workers sent home with pay when a river flooded the plant.', 'loss', 'rate', 'A flood cannot be foreseen in the hourly rate.'),
    item('Two hours in which a machine operator oils and cleans the machine.', 'none', 'rate', 'This is work, booked to a standing order.'),
    item('A morning in which weavers help to count the stock.', 'none', 'works', 'They work, though not on a product. The time is booked to stocktaking.'),
    item('An afternoon of training in the use of a new press.', 'none', 'works', 'The time is spent on training and booked as such.'),
  ],
});

const LOST_FACTS: Fact[] = [
  fact('Overtime premium is the extra pay beyond the normal wage.', 'Overtime premium is the whole pay for the extra hours.', 'The normal part of the pay for these hours is an ordinary wage.'),
  fact('Wages of abnormal idle time are kept out of prime cost.', 'Wages of abnormal idle time are added to prime cost.', 'They tell nothing about the cost of the product, so they are written off.'),
  fact('An inflated hourly rate lets jobs bear normal idle time.', 'An inflated hourly rate lets jobs bear the cost of a strike.', 'The rate is worked out on the hours that are normally spent on work.'),
  fact('Efficiency is measured on hours worked, without idle hours.', 'Efficiency is measured on hours paid, with idle hours.', 'A worker who waits for power is not slow at work.'),
  fact('A cause should be written on every idle time card.', 'Only the hours need be written on an idle time card.', 'The cause decides both the treatment and who has to act.'),
  fact('Extra pay for work on a holiday is treated like an overtime premium.', 'Extra pay for work on a holiday is always written off as a loss.', 'Its cause decides: the wish of a customer, general pressure, a fault or an abnormal event.'),
  fact('Regular overtime may be a sign that too few people are employed.', 'Regular overtime is a sign that too many people are employed.', 'It may be cheaper to hire than to pay the premium every week.'),
  fact('If a customer asks for speed, that job bears the premium.', 'If a customer asks for speed, all jobs share the premium.', 'The cost follows its cause.'),
  fact('Long overtime can lower the output of the normal hours.', 'Long overtime raises the output of the normal hours.', 'Tired workers slow down, and some keep work back for the better-paid hours.'),
  fact('Idle time can arise under piece wages too.', 'Idle time can arise only under time wages.', 'Piece workers also wait for power or material. If a wage is guaranteed, the firm pays for it.'),
];
const threeLost = statementsTemplate({
  id: 'C09.three-statements-idle-and-overtime', conceptId: 'c7', difficulty: 'complex', about: 'idle time and overtime', facts: LOST_FACTS,
  hints: ['Ask what caused the cost, and whether it was to be expected.'],
});
const trueOvertime = factTemplate({
  id: 'C09.true-idle-and-overtime', conceptId: 'c6', difficulty: 'medium', about: 'overtime and idle time', facts: LOST_FACTS,
  hints: ['Cost follows its cause.'],
});

// ---------------------------------------------------------------- c8

const turnoverCost = classifyTemplate({
  id: 'C09.cost-of-turnover',
  conceptId: 'c8',
  difficulty: 'easy',
  cats: {
    prevent: { label: 'Preventive cost of turnover', means: 'Preventive costs keep workers content, so that they stay.' },
    replace: { label: 'Replacement cost of turnover', means: 'Replacement costs arise because someone has left and another is hired.' },
    normal: { label: 'Ordinary wages, not a cost of turnover', means: 'Pay for work done is no cost of turnover.' },
    growth: { label: 'Cost of expansion, not of turnover', means: 'Hiring for new posts comes from growth and not from people leaving.' },
  },
  ask: 'What kind of cost is this?',
  hints: ['Is it spent to keep people, because someone left, or for another reason?'],
  items: [
    item('A crèche and a sports ground for the families of the staff.', 'prevent', 'normal', 'They make people want to stay.'),
    item('A yearly medical check for all workers at the firm’s cost.', 'prevent', 'replace', 'Care of this kind helps to keep the staff.'),
    item('A pension plan above what the law asks for.', 'prevent', 'normal', 'It rewards those who stay for long.'),
    item('Advertising a post that fell vacant when a fitter resigned.', 'replace', 'growth', 'The post is empty because someone left.'),
    item('Cloth spoiled by a new hand who took over from a trained cutter.', 'replace', 'normal', 'The loss comes from filling a vacant place with a beginner.'),
    item('Output lost while the place of a worker who had left stood empty.', 'replace', 'growth', 'The gap arose because someone left.'),
    item('Settlement paid to workers who resign.', 'replace', 'prevent', 'It arises only when people leave.'),
    item('Wages of trained weavers for a full week at the looms.', 'normal', 'prevent', 'It pays for work and has nothing to do with people leaving.'),
    item('Piece wages for boxes made in May.', 'normal', 'replace', 'It pays for output.'),
    item('Interviews for forty posts in a newly built workshop.', 'growth', 'replace', 'Nobody left. The firm is growing.'),
    item('Training a second shift that is added because sales have doubled.', 'growth', 'replace', 'The new shift comes from higher sales.'),
  ],
});

const TURNOVER_FACTS: Fact[] = [
  fact('The separation method counts the workers who left.', 'The separation method counts the workers who joined.', 'Everyone who leaves is a separation, whatever the reason.'),
  fact('The replacement method leaves out workers hired for new posts.', 'The replacement method counts all workers hired in the year.', 'Only those who take the place of someone who left are replacements.'),
  fact('Turnover rates are worked out on the average number of workers.', 'Turnover rates are worked out on the number at the year end.', 'The number changes in the year, so the average is the fair base.'),
  fact('New workers are slower at first, so turnover raises cost per unit.', 'New workers are faster at first, so turnover lowers cost per unit.', 'They have to learn the work, and they spoil more material.'),
  fact('Preventive costs are shared by departments on their number of workers.', 'Preventive costs are shared by departments on their use of material.', 'The money is spent for people, so it follows their number.'),
  fact('A little turnover can bring in new skills.', 'A firm gains most when nobody ever joins or leaves.', 'New people bring new ideas, and some leave through retirement in any case.'),
  fact('Low pay and poor working conditions are avoidable causes.', 'Low pay and poor working conditions are unavoidable causes.', 'The management can change them.'),
  fact('Retirement and illness are causes that a firm can hardly avoid.', 'Retirement and illness are causes that better pay would remove.', 'They come whatever the firm does.'),
  fact('Replacement costs grow with the number of people who leave.', 'Replacement costs grow with the money spent to keep people.', 'Each departure leads to hiring, training and lost output.'),
];
const tfTurnover = tfTemplate({ id: 'C09.tf-labour-turnover', conceptId: 'c8', difficulty: 'medium', facts: TURNOVER_FACTS, hints: ['Which movement of workers is meant, and who can change its cause?'] });
const threeTurnover = statementsTemplate({
  id: 'C09.three-statements-turnover', conceptId: 'c8', difficulty: 'complex', about: 'labour turnover', facts: TURNOVER_FACTS,
  hints: ['Keep apart those who left, those who took their place and those hired for new posts.'],
});

export const wordTemplates: Template[] = [
  ...[place, trueCost, trueTime, matchRecords, threeWages, truePlans, whichScheme, groupPlan, premium, idle, threeLost, trueOvertime, turnoverCost, threeTurnover].map((t) => twoMarks(t)),
  tfWages,
  tfTurnover,
];
