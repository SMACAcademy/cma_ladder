/**
 * M06 banks: monitoring and evaluation, types and steps of monitoring, the control process, the timing
 * of control, critical points and exceptions, principles of good control, and techniques of control.
 */
import { claim, kase, scene, type Case, type Claim, type Contrast, type Ideas, type Scene } from './M01.shared';

// ---------------------------------------------------------------- c1: monitoring and evaluation

const MON = 'monitoring';
const EVA = 'evaluation';
export const MONITOR_ROWS: Contrast[] = [
  ['{p} of {co} notes the progress of a well-digging project every week. After two years, an outside expert judges what the project achieved. What is each?', MON, EVA, 'Weekly tracking is monitoring; a judgment at one point in time is evaluation.'],
  ['One is a one-time study at the end of a scheme. Another is a routine that runs all through the scheme. What is each?', EVA, MON, 'Monitoring is ongoing; evaluation is done at certain points.'],
  ['One looks mostly at activities and outputs. Another looks mostly at outcomes and lasting effects. What is each?', MON, EVA, 'Monitoring follows the work as it is done; evaluation asks what changed in the end.'],
  ['By tradition, one is done by outsiders. Another is done by the organisation’s own staff. What is each?', EVA, MON, 'Internal staff usually monitor; evaluators often come from outside.'],
  ['Staff of {co} count the saplings planted each day. Years later, a study asks whether the farmers earn more. What is each?', MON, EVA, 'Daily counting follows outputs; the later study judges outcomes.'],
  ['{co} hires a university to judge whether its three-year health scheme cut disease. During the scheme, its own staff logged clinic visits daily. What is each?', EVA, MON, 'A single outside judgment is evaluation; a daily log by staff is monitoring.'],
  ['One can change this week’s plan at once. Another feeds into plans only at long intervals. What is each?', MON, EVA, 'Monitoring gives quick news for action; evaluation comes from time to time.'],
  ['One gathers facts all along. Another uses such facts later for a formal review of the whole scheme. What is each?', MON, EVA, 'Facts gathered by monitoring are often used in a later evaluation.'],
  ['{co} notes each day how much road it has laid. Five years on, a study asks whether the road brought more trade. What is each?', MON, EVA, 'The daily note follows outputs; the study judges a lasting effect.'],
  ['A team visits once, after the scheme, and gives its verdict. A clerk of {co} fills in a progress sheet every Friday during the scheme. What is each?', EVA, MON, 'A single verdict is evaluation; a weekly sheet is ongoing tracking.'],
];

export const MONITOR_CLAIMS: Claim[] = [
  claim('Monitoring helps to find problems early.', 'Monitoring finds problems only after a project ends.', 'Took it for a final review.', 'It runs along with the work, so trouble shows up while it can still be cured.'),
  claim('Monitoring is a continuous process.', 'Monitoring is done once, at the end.', 'Took it for evaluation.', 'Information is collected all through the work.'),
  claim('Monitoring supports accountability.', 'Monitoring removes the need for accountability.', 'Reversed the link.', 'Records of progress let people show how money and time were used.'),
  claim('Information from monitoring may lead to a change of plan.', 'Information from monitoring must never change a plan.', 'Missed its purpose.', 'The purpose of tracking is to act on what is found.'),
  claim('Monitoring compares progress with plans and targets.', 'Monitoring can be done well without any plans or targets.', 'Left out the yardstick.', 'Without a target, nobody can say whether progress is good.'),
  claim('Monitoring helps to use resources efficiently.', 'Monitoring has nothing to do with the use of resources.', 'Missed one of its gains.', 'Waste seen early can be stopped early.'),
  claim('Monitoring reports should go to those who need them.', 'Monitoring reports should go in full to everyone.', 'Forgot the danger of overload.', 'People who receive facts that they cannot use miss the important ones.'),
  claim('An organisation can learn from its mistakes through monitoring.', 'An organisation learns nothing from mistakes that monitoring reveals.', 'Missed the learning.', 'A recorded mistake teaches what to avoid in later work.'),
];

// ---------------------------------------------------------------- c2: types and steps of monitoring

const PROCESS = 'Process (performance) monitoring';
const RESULTS = 'Results (impact) monitoring';
const BENEFICIARY = 'Beneficiary monitoring';
const SITUATION = 'Situation monitoring';
const FINANCIAL = 'Financial monitoring';
const ADMIN = 'Administrative (logistics) monitoring';
const COMPLIANCE = 'Compliance monitoring';

export const TYPES: Ideas = {
  [PROCESS]: 'tracks whether planned activities are carried out, and how well',
  [RESULTS]: 'tracks the changes brought about by the work',
  [BENEFICIARY]: 'tracks what the people served think of the work',
  [SITUATION]: 'tracks events in the outside world that may affect the work',
  [FINANCIAL]: 'tracks spending against the budget',
  [ADMIN]: 'tracks premises, transport, staff records and stock',
  [COMPLIANCE]: 'tracks whether laws, contracts and ethical rules are obeyed',
};

export const TYPE_SCENES: Scene[] = [
  scene('{p} checks each week whether the training sessions planned by {co} are being held, and how well they are run.', PROCESS, RESULTS, 'The planned activities themselves are being tracked.'),
  scene('{co} plans 40 health camps. {p} tracks how many have been held on time.', PROCESS, ADMIN, 'The carrying out of planned activities is being followed.'),
  scene('All through a literacy scheme of {co}, {p} tracks how many adults have become able to read.', RESULTS, PROCESS, 'A change in people is being tracked, not the holding of classes.'),
  scene('{p} follows, quarter by quarter, whether farmers in the project of {co} are growing more on the same land.', RESULTS, BENEFICIARY, 'The change brought about by the project is being tracked.'),
  scene('{co} sets up a complaint box and regular calls to learn how the villagers it serves feel about its water scheme.', BENEFICIARY, SITUATION, 'The views of the people served are being tracked.', RESULTS),
  scene('{p} asks the users of a free clinic run by {co}, month after month, what they think of it.', BENEFICIARY, PROCESS, 'The opinions of those served are the subject.', RESULTS),
  scene('{p} keeps an eye on elections, prices and the plans of other agencies that might affect the project of {co}.', SITUATION, COMPLIANCE, 'Events outside the project are being watched.'),
  scene('{p} follows news of floods and changes in the economy that could upset the plans of {co}.', SITUATION, RESULTS, 'The outside environment is being watched.'),
  scene('{p} compares what {co} has spent under each head with the amount allowed for that head.', FINANCIAL, ADMIN, 'Costs are being tracked against the budget.'),
  scene('Each month {p} checks how much of its grant {co} has used on wages, fuel and rent.', FINANCIAL, PROCESS, 'Spending is being tracked by category.', COMPLIANCE),
  scene('{p} checks that the vans, store rooms and stock registers of {co} are in good order.', ADMIN, FINANCIAL, 'Upkeep, transport and stock are being tracked.'),
  scene('{p} tracks the repair of the buildings of {co}, its vehicles and its store supplies.', ADMIN, PROCESS, 'The support services of the organisation are being followed.'),
  scene('{p} checks every month that {co} follows labour law and the terms of its contracts.', COMPLIANCE, FINANCIAL, 'Obedience to law and contract is being tracked.'),
  scene('{p} verifies that the project of {co} obeys the safety rules of the government and its own code of ethics.', COMPLIANCE, SITUATION, 'Obedience to rules is the subject.'),
];

export const MONITOR_STEPS = [
  'Plan what to track',
  'Collect information',
  'Record information',
  'Store information',
  'Analyse information',
  'Share and report the findings',
  'Use the findings to improve',
] as const;

export const MONITOR_CASES: Case[] = [
  kase('{co} collects attendance figures every day and files them neatly. Nobody has ever looked at what they show. Which step comes next and is missing?', 'Analysing the information', [
    ['Collecting the information', 'Missed that this is done daily.', 'Figures are collected every day.'],
    ['Storing the information', 'Missed the neat files.', 'The figures are filed.'],
    ['Planning what to track', 'Went back to the start.', 'It has been settled that attendance is tracked.'],
  ], 'Figures in a file tell nothing until someone studies them.'),
  kase('Reports show that morning meetings of {co} are nearly empty. All managers have read the reports, but the meetings go on in the morning. Which step is missing?', 'Using the findings', [
    ['Sharing the findings', 'Missed that the managers have the reports.', 'All managers have read them.'],
    ['Recording the information', 'Missed that reports exist.', 'The facts were recorded.'],
    ['Collecting the information', 'Went back too far.', 'Attendance has been counted.'],
  ], 'The key purpose of monitoring is to act on what it shows.'),
  kase('Half the figures collected by {co} last year are of no use, because nobody decided at the start what needed to be known. Which step was handled badly?', 'Planning what to track', [
    ['Storing the information', 'Looked at the files.', 'The figures were kept; they were the wrong figures.'],
    ['Reporting the findings', 'Looked at the end.', 'No report can cure useless figures.'],
    ['Analysing the information', 'Looked at the study of figures.', 'Even good analysis cannot help if the wrong facts are collected.'],
  ], 'The aims, indicators and targets should be settled before collecting anything.'),
  kase('{p} saw useful things on each visit to the sites of {co} but wrote nothing down, and now remembers little. Which step failed?', 'Recording the information', [
    ['Collecting the information', 'Missed the visits.', 'The facts were seen on each visit.'],
    ['Using the findings', 'Went to the last step.', 'There is nothing left to use, as nothing was written.'],
    ['Planning what to track', 'Went back to the start.', 'The scene shows a loss of facts, not a lack of plan.'],
  ], 'Facts that are not written down cannot be stored, studied or shared.'),
  kase('{co} tracks how many toilets it builds but not whether villagers use them. Which type of monitoring should be added?', RESULTS, [
    [PROCESS, 'Named the type already in use.', 'Counting the toilets built follows the activity.'],
    [FINANCIAL, 'Turned to money.', 'Spending does not show whether people have changed their habits.'],
    [ADMIN, 'Turned to support services.', 'Transport and stock do not show use by villagers.'],
  ], 'Use by villagers is the change that the work was meant to bring about.'),
  kase('The project of {co} was on time and within budget, but a new road law stopped it. Nobody had been following changes outside. Which type of monitoring was missing?', SITUATION, [
    [FINANCIAL, 'Missed that the budget was watched.', 'The project was within its budget.'],
    [PROCESS, 'Missed that activities were watched.', 'The project was on time.'],
    [BENEFICIARY, 'Turned to the people served.', 'Their opinions would not reveal a new law.'],
  ], 'Watching the outside environment is situation monitoring.'),
  kase('{co} sends a 300-page monitoring report to every employee. Few read it. What is the better way?', 'Give each group the facts it needs', [
    ['Stop sharing the findings', 'Went to the other extreme.', 'Findings are of no use if nobody sees them.'],
    ['Make the report longer', 'Added to the overload.', 'More pages would mean fewer readers.'],
    ['Stop collecting information', 'Threw away the whole system.', 'The trouble lies in the sharing, not in the facts.'],
  ], 'Those who share findings should ask who needs which facts, when and where.'),
  kase('A donor asks {co} for proof that its grant was used only as the agreement allows. Which type of monitoring gives this proof most directly?', COMPLIANCE, [
    [SITUATION, 'Turned to outside events.', 'Outside events do not show how the grant was used.'],
    [RESULTS, 'Turned to changes brought about.', 'A good result does not prove that the terms were kept.'],
    [BENEFICIARY, 'Turned to opinions.', 'Happy users do not prove that the terms were kept.'],
  ], 'The question is whether the terms of an agreement were obeyed.'),
];

// ---------------------------------------------------------------- c3: the control process

const SET = 'Setting standards';
const MEASURE = 'Measuring performance';
const COMPARE = 'Comparing with the standard';
const CORRECT = 'Taking corrective action';

export const STEPS: Ideas = {
  [SET]: 'fixing the target or yardstick',
  [MEASURE]: 'finding out what was actually done',
  [COMPARE]: 'finding the gap between actual and target',
  [CORRECT]: 'removing the cause of the gap or revising the target',
};

export const STEP_SCENES: Scene[] = [
  scene('{p} fixes 60 calls a day as the target for each agent of {co}.', SET, MEASURE, 'A yardstick is being fixed.'),
  scene('{p} studies the job and settles that a cup at {co} should weigh 200 grams, give or take 5 grams.', SET, COMPARE, 'An acceptable level is being laid down.'),
  scene('At the end of the shift, {p} counts how many bottles the machine of {co} has filled.', MEASURE, COMPARE, 'Actual output is being found out.'),
  scene('{p} records the time that each order at {co} actually took to reach the buyer.', MEASURE, SET, 'What was actually done is being recorded.'),
  scene('{p} puts the target of 500 and the output of 460 side by side and notes that {co} is 40 short.', COMPARE, CORRECT, 'The gap between target and result is being found.'),
  scene('{p} places actual costs of {co} next to planned costs to see where they differ.', COMPARE, MEASURE, 'Actual and planned figures are being set against each other.'),
  scene('Finding that a worn blade caused the waste at {co}, {p} has it replaced.', CORRECT, COMPARE, 'The cause of the gap is being removed.'),
  scene('Output at {co} is short because operators lack skill, so {p} arranges training for them.', CORRECT, MEASURE, 'Action is being taken to close the gap.'),
  scene('Before the season, {p} lays down that {co} should lose no more than 2% of its fruit.', SET, COMPARE, 'The acceptable level is being fixed.'),
  scene('{p} weighs the fruit that {co} had to throw away this week and writes down the figure.', MEASURE, COMPARE, 'The actual loss is being found out.'),
  scene('{p} sets the 5% of fruit wasted at {co} beside the 2% allowed and sees that the limit was crossed.', COMPARE, MEASURE, 'The actual figure is being held against the standard.'),
  scene('The fruit of {co} rots because the cold room is too warm. {p} has the cooler repaired.', CORRECT, SET, 'The cause of the gap is being removed.'),
];

export const CONTROL_CASES: Case[] = [
  kase('Every worker of {co} beats the target by 60%, week after week. What should {p} look at first?', 'Whether the standard was set too low', [
    ['Nothing, as beating a target needs no study', 'Ignored a positive deviation.', 'A large gap in either direction calls for a look at its cause.'],
    ['Whether the workers should be punished', 'Took a gap for a fault.', 'The workers have done more, not less.'],
    ['Whether output should be measured at all', 'Threw away the yardstick.', 'Without measurement there is no control.'],
  ], 'A very easy standard can produce a large positive deviation, and the standard may need to be revised.'),
  kase('{p} asks the team at {co} to “do your best”. At the end of the month, nobody can say whether the work was good. Which step of control was skipped?', SET, [
    [COMPARE, 'Looked at a later step.', 'There was nothing to compare with.'],
    [CORRECT, 'Looked at the last step.', 'No gap could be found, so nothing could be corrected.'],
    [MEASURE, 'Looked at the second step.', 'Even a count of work done would have no yardstick beside it.'],
  ], '“Do your best” is not a standard; control needs a clear target.'),
  kase('{co} sets targets, counts output and notes each gap in a fine register. The same gap appears every month. Which step is missing?', CORRECT, [
    [SET, 'Missed the targets.', 'Targets have been set.'],
    [MEASURE, 'Missed the count.', 'Output is counted.'],
    [COMPARE, 'Missed the register of gaps.', 'The gaps are noted, so the comparison is made.'],
  ], 'Control is useful only if the cause of the gap is found and removed.'),
  kase('Output at {co} is below target. {p} at once scolds the workers. Later it is found that the power had failed for two days. What should {p} have done first?', 'Found the cause of the gap', [
    ['Raised the target', 'Made the gap larger.', 'A higher target does not bring the power back.'],
    ['Stopped measuring output', 'Hid the gap.', 'Without measurement the trouble goes unseen.'],
    ['Changed the workers', 'Blamed people without checking.', 'New workers would also have had no power.'],
  ], 'The right correction depends on the cause, so the cause comes first.'),
  kase('{co} set a target of 900 units a day before half its machines were sold. It still judges its workers by 900. What is the right correction?', 'Revise the standard', [
    ['Train the workers', 'Looked for a lack of skill.', 'Skill cannot replace machines that have gone.'],
    ['Measure output twice a day', 'Added more counting.', 'Counting more often does not cure an outdated target.'],
    ['Punish the slowest workers', 'Blamed people.', 'The target no longer fits the facts.'],
  ], 'Corrective action may mean resetting a standard that no longer fits.'),
  kase('{p} says: “Planning at {co} is over, so it has nothing to do with control.” What is wrong?', 'Plans give control its standards', [
    ['Control must come before any plan', 'Turned the order around.', 'There must first be something to check against.'],
    ['Control and planning are the same thing', 'Merged the two.', 'One sets the course; the other checks and corrects it.'],
    ['Planning belongs only to supervisors', 'Tied it to one level.', 'All levels plan.'],
  ], 'Without a plan there is no yardstick, and without control a plan is only a hope.'),
  kase('Two units of {co} missed the target. In one, tools were poor; in the other, duties overlapped. Which corrections fit, in that order?', 'Better tools; clearer duties', [
    ['Clearer duties; better tools', 'Swapped the two.', 'Each correction must match its own cause.'],
    ['A lower target for both', 'Removed the yardstick.', 'The targets are not said to be wrong.'],
    ['Stricter supervision for both', 'Used one cure for two causes.', 'Close watch cures neither poor tools nor overlapping duties.'],
  ], 'Correction should remove the cause, and the two causes differ.'),
  kase('The standard at {co} is 100 units, and up to 3 units either way is acceptable. Output is 98. What should {p} do?', 'Nothing special, as it is within the limit', [
    ['Take strong corrective action', 'Ignored the acceptable range.', 'The gap is 2 units and the range allows 3.'],
    ['Change the standard to 98', 'Changed the yardstick for a tiny gap.', 'Small ups and downs are normal.'],
    ['Report it to the board', 'Ignored the acceptable range.', 'Only gaps beyond the limit need attention higher up.'],
  ], 'Actual results rarely match exactly, so a range is allowed. This gap is inside it.'),
];

// ---------------------------------------------------------------- c4: timing of control

const FORWARD = 'Feedforward control';
const CONCURRENT = 'Concurrent control';
const FEEDBACK = 'Feedback control';
const NOT_CONTROL = 'Planning, not control';

export const TIMING: Ideas = {
  [FORWARD]: 'inputs are checked before the work so that trouble does not arise',
  [CONCURRENT]: 'the work is adjusted while it is going on',
  [FEEDBACK]: 'finished results are studied to improve later work',
  [NOT_CONTROL]: 'a goal is being chosen, and nothing is checked against it',
};

export const TIMING_SCENES: Scene[] = [
  scene('{co} tests every sack of flour before baking begins, so that no bad bread is made.', FORWARD, CONCURRENT, 'The input is checked before the work starts.'),
  scene('{co} services its machines on a fixed date, before anything goes wrong.', FORWARD, FEEDBACK, 'Upkeep in advance prevents a breakdown.'),
  scene('Before new drivers of {co} take their first trip, {p} checks their eyesight and licences.', FORWARD, CONCURRENT, 'The check comes before the activity.'),
  scene('{p} watches a gauge at {co} and turns the valve whenever the heat rises during boiling.', CONCURRENT, FORWARD, 'The adjustment is made while the work is going on.'),
  scene('While cloth is being woven at {co}, {p} plots samples on a chart and resets the loom as soon as a line is crossed.', CONCURRENT, FEEDBACK, 'The correction comes during production.'),
  scene('A supervisor of {co} walks the floor and corrects a wrong move as the worker makes it.', CONCURRENT, FORWARD, 'The correction is made at the moment of work.'),
  scene('After the festival sale is over, {p} studies the results of {co} to do better next year.', FEEDBACK, CONCURRENT, 'The results of finished work guide later work.'),
  scene('{p} reads last quarter’s complaints at {co} and changes the packing for the next quarter.', FEEDBACK, FORWARD, 'Information about past performance is used to improve what follows.'),
  scene('Once the tour is complete, {p} asks what went wrong so that {co} can avoid it on the next tour.', FEEDBACK, CONCURRENT, 'The review comes after the activity.'),
  scene('{p} decides that {co} will aim to sell 5,000 lamps next year.', NOT_CONTROL, FORWARD, 'A goal is being set; nothing is checked yet.'),
  scene('{co} compares two towns and settles on one for its next shop.', NOT_CONTROL, CONCURRENT, 'A course of action is being chosen, which is planning.'),
  scene('{p} lists three ways to reach more buyers for {co} and picks one.', NOT_CONTROL, FORWARD, 'A way forward is being chosen, and no check is being made.'),
];

// ---------------------------------------------------------------- c5: critical points and exceptions

const CP = 'critical point control';
const EX = 'control by exception';
export const FOCUS_ROWS: Contrast[] = [
  ['{p} of {co} watches three key areas closely and not all sixty. {q} asks to be told only when costs move more than 8% from plan. What does each use?', CP, EX, 'One chooses key areas; the other waits for large deviations.'],
  ['One idea says, “Report only large gaps.” Another says, “Watch the few points on which success depends.” What is each?', EX, CP, 'Large gaps are exceptions; vital points are critical points.'],
  ['{co} keeps the closest watch on the few costly items of stock. Its director sees only branches that miss the target by a wide margin. What does each show?', CP, EX, 'Costly items are the key points; wide misses are exceptions.'],
  ['For one manager, no news is good news. Another first picks the bottleneck of the factory and controls it. What does each use?', EX, CP, 'Silence means that no large gap exists; the bottleneck is a critical point.'],
  ['One method decides where to look. Another decides which gaps to act on. What is each?', CP, EX, 'Critical points guide attention to areas; exceptions guide it to large deviations.'],
  ['{p} lets small overspending at {co} pass and steps in only if it is beyond the limit. {q} controls only the oven, on which all output depends. What does each use?', EX, CP, 'A limit separates exceptions; the oven is the critical point.'],
  ['A hospital tracks a few vital signs and not every detail. Its head is called only if one crosses a danger line. What does each show?', CP, EX, 'Vital signs are the key points; crossing the line is the exception.'],
  ['{co} leaves normal results to supervisors and sends unusual ones to the manager. It also names delivery time as its key result area. What does each show?', EX, CP, 'Unusual results are exceptions; a key result area is a critical point.'],
  ['{p} checks closely only the valves that could stop the whole plant of {co}. {q} passes over short delays and looks into any delay beyond two days. What does each use?', CP, EX, 'The vital valves are critical points; a long delay is an exception.'],
  ['Heads at {co} send a note only when sales fall 15% below target. The firm also keeps a close watch on the one machine that all its work must pass through. What does each show?', EX, CP, 'A 15% fall is an exception; the one machine is a critical point.'],
];

// ---------------------------------------------------------------- c6: principles of good control

const FUTURE = 'Look ahead';
const ECONOMY = 'Economy';
const FLEX = 'Flexibility';
const SIMPLE = 'Easy to understand';
const OBJECTIVE = 'Objective standards';
const FIT = 'Fit with the structure';
const ACTION = 'Action';

export const RULES: Ideas = {
  [FUTURE]: 'control should warn of trouble before it happens',
  [ECONOMY]: 'control should be worth more than it costs',
  [FLEX]: 'control should adjust when plans or conditions change',
  [SIMPLE]: 'those who use the control should be able to follow it',
  [OBJECTIVE]: 'standards should be fair, exact and open to checking',
  [FIT]: 'control should show who in the structure is responsible for the gap',
  [ACTION]: 'control is worthwhile only if gaps are corrected',
};

export const RULE_SCENES: Scene[] = [
  scene('{p} drops a check at {co} that costs ₹ 5,00,000 a year to save ₹ 40,000 of waste.', ECONOMY, SIMPLE, 'The check costs more than it saves.'),
  scene('A costly tracking system at {co} is replaced by a register that works just as well at a tenth of the cost.', ECONOMY, FLEX, 'The same benefit is gained at a lower cost.'),
  scene('{p} sets up early warning signs at {co} that show trouble weeks before it comes.', FUTURE, ACTION, 'The control looks forward and not back.'),
  scene('{p} prefers forecasts of next month’s stock at {co} to reports of last month’s shortage.', FUTURE, OBJECTIVE, 'Trouble is to be seen before it occurs.'),
  scene('When a flood changes the plans of {co}, {p} changes the targets and checks as well.', FLEX, FUTURE, 'The control is altered to suit new conditions.'),
  scene('The checks at {co} are built so that they still work if output is doubled or halved.', FLEX, ECONOMY, 'The control can adapt to a change of plan.'),
  scene('{p} replaces a page of formulas with a plain chart that the foremen of {co} can read and use.', SIMPLE, ECONOMY, 'Those who use the control must be able to follow it.'),
  scene('Managers of {co} ignored a complex report. {p} rewrites it in terms that they know, and they begin to use it.', SIMPLE, OBJECTIVE, 'A control is used only if it is understood.'),
  scene('In place of “good attitude”, {p} judges clerks of {co} by the number of errors in every 100 bills.', OBJECTIVE, SIMPLE, 'The standard can be counted and checked.'),
  scene('{p} makes sure that two judges at {co}, working apart, would give a worker the same score.', OBJECTIVE, FIT, 'The standard does not depend on personal feeling.'),
  scene('Each cost report at {co} names the post that is responsible for that cost.', FIT, SIMPLE, 'The control follows the lines of responsibility.'),
  scene('{p} designs the controls of {co} department by department, so that a gap points to the person in charge.', FIT, FLEX, 'The control matches the organisation structure.'),
  scene('{p} tells {co}: “A report on gaps is waste paper unless someone removes them.”', ACTION, ECONOMY, 'The control must lead to correction.'),
  scene('Every deviation report at {co} must end with what was done to put the matter right.', ACTION, FIT, 'Correction is the point of the report.'),
];

export const CONTROL_CLAIMS: Claim[] = [
  claim('Control is a means to an end.', 'Control is an end in itself.', 'Lost sight of the goal.', 'Checks exist to help reach goals, not for their own sake.'),
  claim('Every manager, from top to bottom, exercises control.', 'Only the top manager exercises control.', 'Tied it to one level.', 'Each manager is responsible for the plans in that manager’s own charge.'),
  claim('The clearer the plans, the better control can work.', 'Control works best when plans are vague.', 'Left out the yardstick.', 'Standards come from plans, so vague plans give vague standards.'),
  claim('A large positive deviation also deserves attention.', 'Only negative deviations deserve attention.', 'Ignored half the exceptions.', 'It may show a target that is too low or a method worth copying.'),
  claim('Control by exception saves the time of managers.', 'Control by exception makes managers check every item.', 'Reversed the idea.', 'They act only on significant deviations.'),
  claim('Feedback control uses facts about finished work.', 'Feedback control uses facts about work not yet begun.', 'Took feedback for feedforward.', 'Feedback comes after the act and helps later work.'),
  claim('Good control allows for factors that people cannot control.', 'Good control blames people for factors that they cannot control.', 'Missed fairness.', 'A drought is not the fault of the sales team.'),
  claim('Control looks at how results are achieved as well as at the results.', 'Control looks only at results, whatever the means used.', 'Ignored the means.', 'A target met by cheating is not good performance.'),
  claim('Controlling and planning are closely linked.', 'Controlling and planning have no link with each other.', 'Separated the two.', 'Plans give the standards, and control shows whether plans are working.'),
];

// ---------------------------------------------------------------- c7: techniques of control

const BUDGET = 'Budgetary control';
const STATEMENTS = 'Financial statements';
const BREAK_EVEN = 'Break-even analysis';
const MIS = 'Management information system';
const AUDIT = 'Management audit';

export const TECHNIQUES: Ideas = {
  [BUDGET]: 'compares actual figures with planned figures for each unit',
  [STATEMENTS]: 'show the profit of a period and the position on a date',
  [BREAK_EVEN]: 'relates cost, volume and profit to find the level of no profit and no loss',
  [MIS]: 'gathers, stores and turns data into useful information for managers',
  [AUDIT]: 'reviews, through independent people, how well the management itself performs',
};

export const TECHNIQUE_SCENES: Scene[] = [
  scene('Each department of {co} gets a yearly spending plan, and {p} compares actual spending with it every month.', BUDGET, STATEMENTS, 'Actual figures are compared with planned ones for each unit.'),
  scene('{p} splits the sales goal of {co} into planned figures for each branch and studies the gaps every quarter.', BUDGET, BREAK_EVEN, 'Planned figures for units are used as standards.'),
  scene('{p} studies last year’s profit and loss account and balance sheet of {co} for signs of trouble.', STATEMENTS, BUDGET, 'The yearly accounts are the tool.'),
  scene('To see how its assets and debts have changed, {p} compares the balance sheets of {co} for five years.', STATEMENTS, AUDIT, 'The position statement is being studied over time.'),
  scene('{p} works out how many lamps {co} must sell to cover all its costs.', BREAK_EVEN, BUDGET, 'The point of no profit and no loss is being found.'),
  scene('{p} studies how a fall in price would change the volume that {co} needs to earn the same profit.', BREAK_EVEN, STATEMENTS, 'Price, volume and profit are being related.'),
  scene('A computer system at {co} gathers data from all branches and gives each manager only the facts needed for a decision.', MIS, STATEMENTS, 'Data are turned into useful information for managers.'),
  scene('{p} opens a screen at {co} that sums up stock, orders and staff on duty, updated through the day.', MIS, BUDGET, 'Processed and current information is supplied to a manager.'),
  scene('{co} asks an outside firm to judge the quality of its directors’ decisions, its policies and its structure.', AUDIT, MIS, 'The performance of the management is being reviewed.'),
  scene('Independent experts study how well the managers of {co} set goals and use people, and report to the board.', AUDIT, STATEMENTS, 'It is an outside appraisal of the management.'),
  scene('Each branch of {co} has planned figures for sales and costs. {p} asks for reasons whenever the actual figures differ.', BUDGET, MIS, 'Actual figures are checked against planned ones.'),
  scene('{p} divides the fixed cost of {co} by what each unit leaves after its own variable cost.', BREAK_EVEN, BUDGET, 'The volume that just covers all costs is being found.'),
  scene('The system at {co} sorts the day’s figures from every shop and sends each head a short summary.', MIS, STATEMENTS, 'Raw data are turned into useful information.'),
  scene('Outsiders review the structure, policies and decisions of those who run {co} and give their opinion.', AUDIT, BUDGET, 'The management itself is being appraised.'),
];
