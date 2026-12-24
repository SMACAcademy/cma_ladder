/** N09 word templates: kinds of models, what the number of runs means, and how results are read. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './N09.shared';

const kinds = classifyTemplate({
  id: 'N09.kind-of-trial',
  conceptId: 'c1',
  difficulty: 'easy',
  ask: 'What is this?',
  hints: ['Is there a model at all? If so, is it built of things or of figures, and does chance play a part?'],
  cats: {
    analogue: { label: 'Analogue simulation', means: 'In an analogue simulation, a physical model takes the place of the real thing.' },
    chance: { label: 'Monte Carlo simulation', means: 'A Monte Carlo simulation is a model in figures whose events are drawn with random numbers.' },
    fixed: { label: 'Deterministic model', means: 'A deterministic model is a model in figures with fixed relations and no chance.' },
    real: { label: 'Real trial', means: 'In a real trial, the real thing itself is tried on a small scale.' },
  },
  items: [
    item('Children steer pedal cars through a park with small roads, signs and signals.', 'analogue', 'real', 'The park is a physical model of town traffic. Nobody is on a real road.'),
    item('A wooden model of a harbour is set in a water tank to watch how waves run into it.', 'analogue', 'chance', 'Real water and a small harbour take the place of the coast. No figures are drawn.'),
    item('A dome with moving lights shows how the planets travel over a year.', 'analogue', 'fixed', 'The lights are a physical model of the sky.'),
    item('An airline blows air over a small copy of a wing before the wing is built.', 'analogue', 'real', 'The small copy stands for the real wing.'),
    item('A bank draws the arrival of customers with random numbers and counts how long they queue on the screen.', 'chance', 'real', 'The customers exist in figures only, and random numbers decide when they come.'),
    item('A builder lets a computer draw the days of each activity a thousand times and notes the end date of each run.', 'chance', 'fixed', 'The durations are drawn from tables of chances, run by run.'),
    item('A laundry works out weekly profit from demand and price of soap, both drawn with random numbers.', 'chance', 'fixed', 'Two uncertain figures are drawn anew for each week.'),
    item('A sheet works out next year’s cost of wages as heads times hours times rate.', 'fixed', 'chance', 'The same inputs always give the same result. Nothing is left to chance.'),
    item('A formula gives the loan balance at the end of each month for a fixed instalment.', 'fixed', 'chance', 'The balance follows exactly from loan, rate and instalment.'),
    item('A planner works out the longest path of a project from one fixed duration for each activity.', 'fixed', 'chance', 'With fixed durations, the end date is fixed too.'),
    item('A shop sells a new snack in one town for a month before it goes to all towns.', 'real', 'analogue', 'Real buyers in a real town are asked to pay. This is a test market and no model.'),
    item('A bus firm runs one electric bus on one route for eight weeks.', 'real', 'chance', 'The bus itself is tried on the road.'),
    item('A factory lets one line work with the new shift plan for two weeks.', 'real', 'fixed', 'The plan is tried on real people and machines.'),
  ],
});

const MODELS: Fact[] = [
  fact('A static model describes a moment and leaves time out.', 'A static model follows a system from day to day.', 'If things are carried from one period to the next, the model is dynamic.'),
  fact('A dynamic model follows how a system changes over time.', 'A dynamic model is any model that runs on a computer.', 'What counts is that time is part of the model, for example a stock that is carried forward.'),
  fact('A probabilistic model has at least one figure that depends on chance.', 'A probabilistic model has results that cannot be measured.', 'Random numbers draw the uncertain figures. The results are plain numbers.'),
  fact('A simulation evaluates the policies that somebody has thought of.', 'A simulation finds the best of all possible policies by itself.', 'Only what is put into the model can come out of it. A better policy that nobody tried stays unknown.'),
  fact('Validating a simulation model means comparing its results with what is known about the real system.', 'Validating a simulation model means running it once more with the same random numbers.', 'The same numbers give the same results, right or wrong. Only a look at reality can show a wrong model.'),
  fact('A simulation can pack the events of a year into minutes.', 'A simulation of a year takes a year.', 'The clock of the model is a number in a table. It can be moved on as fast as the computer works.'),
  fact('Pseudo-random numbers are made by a fixed rule, but pass the tests for chance.', 'Pseudo-random numbers are made by throwing a die many times.', 'Computers use a rule and a first number, the seed. The same seed gives the same string.'),
  fact('A simulation model may be costly and slow to build.', 'A simulation model costs nothing, as no real thing is touched.', 'Data must be collected, and the model must be written and tested, before the first useful run.'),
];
const models = factTemplate({ id: 'N09.true-about-models', conceptId: 'c1', difficulty: 'easy', about: 'simulation models', facts: MODELS, hints: ['What can a model know, and what can it not know?'] });

const RUNS: Fact[] = [
  fact('Four times as many runs of a simulation halve the error of the average.', 'Twice as many runs of a simulation halve the error of the average.', 'The error falls with the square root of the number of runs, and the square root of 4 is 2.'),
  fact('More runs of a simulation cannot mend wrong chances in the model.', 'With enough runs, a simulation corrects wrong chances in the model.', 'More runs only bring the result nearer to what the model says. If the model is wrong, so is the result.'),
  fact('Two policies should be compared on the same random numbers.', 'Two policies should be compared on different random numbers, to be fair.', 'With the same numbers, both meet the same good and bad days. Then the difference comes from the policies and not from luck.'),
  fact('The average of many runs comes near the expected value but seldom hits it exactly.', 'The average of many runs is always equal to the expected value.', 'Chance leaves a small error even in a long simulation. It shrinks but does not vanish.'),
  fact('The spread of single results does not shrink when more runs are made.', 'With more runs, the single results of a simulation move closer together.', 'More runs make the average more certain. A single day or project stays as uncertain as before.'),
  fact('A simulation shows how often a loss occurs and not only the average profit.', 'A simulation shows the average profit and nothing else.', 'Each run gives one result. Counting them shows the whole range, from the worst to the best.'),
  fact('The first days of a run may be left out if the start of the model is not typical.', 'The first days of a run count double, as they are nearest to the start.', 'A shop that starts with an empty queue needs some time to reach its usual state.'),
  fact('If two events depend on each other, they must not be drawn as if they were independent.', 'Two events may always be drawn separately, even if one causes the other.', 'If rain lowers sales and raises transport cost, both must follow from the same draw, or the bad days are shown too mild.'),
];
const tfRuns = tfTemplate({ id: 'N09.tf-runs', conceptId: 'c7', difficulty: 'medium', facts: RUNS, hints: ['Think of a coin. What do 10 throws tell, and what do 1,000?'] });
const runRules = statementsTemplate({ id: 'N09.three-statements-on-runs', conceptId: 'c7', difficulty: 'complex', about: 'the number of runs and the use of random numbers', facts: RUNS, hints: ['Separate the error of the average from the spread of single results.'] });

const terms = matchTemplate({
  id: 'N09.match-terms',
  conceptId: 'c2',
  difficulty: 'medium',
  intro: 'Match each term of simulation with its meaning.',
  heads: ['Term', 'Meaning'],
  hints: ['Three of the terms belong to the making of random numbers.'],
  pairs: [
    ['Seed', 'The number with which a string of random numbers begins'],
    ['Residue', 'What is left over after a division by the modulus'],
    ['Cycle', 'The numbers that come before a string repeats itself'],
    ['Mixed type', 'A rule that multiplies the last number and adds a constant'],
    ['Additive type', 'A rule that only adds a constant to the last number'],
    ['Multiplicative type', 'A rule that only multiplies the last number'],
    ['Validation', 'The comparison of a model with the real system'],
    ['Run', 'One pass through the model with its own random numbers'],
  ],
});

const READING: Scene[] = [
  {
    stem: 'A simulation of a new clinic is run for 5 days. The average wait is 11 minutes. The manager wants to promise “11 minutes” on a poster. What is the best answer?',
    correct: 'Five days are too few to promise an average',
    why: 'The average of five days still depends strongly on luck. Another five days may bring 7 or 16 minutes.',
    wrong: [err('The promise is safe, as chance was built in', 'Took random numbers for a proof.', 'Chance is built in, and so each short run gives another average.', true), err('The promise is safe if the same numbers are run again', 'Expected news from the same numbers.', 'The same random numbers give the same 11 minutes, true or not.'), err('A simulation may never be used for a promise', 'Threw the method away.', 'With many runs and a tested model, it is a good basis.')],
  },
  {
    stem: 'Policy A was simulated in May with one set of random numbers, policy B in June with another. A shows a profit that is 2% higher. What should be done before A is chosen?',
    correct: 'Run both policies again on the same numbers',
    why: 'A gap of 2% may come from kinder numbers in May. On the same numbers, both policies meet the same days.',
    wrong: [err('Nothing, as A has the higher profit', 'Took a small gap for a sure one.', 'With different numbers, part of the gap is luck, and nobody knows how much.', true), err('Take the average of both results', 'Mixed the two policies.', 'An average of A and B describes neither of them.'), err('Run B once more with the numbers of June', 'Repeated what was known.', 'The same numbers give the same result for B again.')],
  },
  {
    stem: 'A model of a depot shows an average of 3 trucks waiting. In reality, 9 trucks wait on most days. More runs do not change the 3. What does this mean?',
    correct: 'The model or its chances are wrong',
    why: 'A result that stays the same with more runs is what the model says. If reality differs so much, the model has missed something.',
    wrong: [err('Still more runs are needed', 'Expected more runs to mend the model.', 'The average has settled at 3 already. More runs would confirm it.', true), err('The real days were unlucky', 'Trusted the model more than the facts.', 'Nine trucks on most days are no accident.'), err('The seed should be changed until 9 comes out', 'Bent the numbers to the wish.', 'This hides the mistake and does not find it.')],
  },
  {
    stem: 'In 1,000 runs, a project earns ₹ 8 lakh on average, but 230 runs end in a loss. The report shows only the average. What does the board miss?',
    correct: 'The chance of a loss of about 23%',
    why: '230 of 1,000 runs are 23%. For a small firm, this may matter more than the average.',
    wrong: [err('Nothing, as the losses are part of the average', 'Took the average for the whole picture.', 'They are part of it, but the average does not show how often they come.', true), err('That the project loses money', 'Took some runs for all of them.', 'On average it earns ₹ 8 lakh, and 77% of the runs end without a loss.'), err('That 230 runs were done wrongly', 'Took a loss for a mistake of the model.', 'Bad outcomes are what the simulation is meant to show.')],
  },
  {
    stem: 'For an outdoor café, rain lowers the number of guests and raises the cost of tents. A trainee draws guests and tent cost with two separate random numbers. What goes wrong?',
    correct: 'Bad days look milder than they are',
    why: 'In reality, few guests and high cost come together. Drawn separately, they often fall on different days, and the worst results become too rare.',
    wrong: [err('Nothing, as each event needs its own number', 'Used the rule for independent events.', 'The rule holds only if one event says nothing about the other.', true), err('The average number of guests becomes too low', 'Looked at one event alone.', 'Each event keeps its own average. Their joint days are wrong.'), err('The random numbers are used up too fast', 'Worried about the supply of numbers.', 'There are as many random numbers as one likes.')],
  },
  {
    stem: 'A plan for a tea stall is best in a simulation of three plans: 20, 30 and 40 litres a day. The owner says that 30 litres is now proved to be the best quantity. What is right?',
    correct: 'It is the best of the three that were tried',
    why: 'The simulation compared 20, 30 and 40 litres. Whether 27 or 34 litres would be better, it does not say.',
    wrong: [err('It is the best quantity of all', 'Took the best of the tried plans for the best plan.', 'A simulation evaluates what it is given. It does not search by itself.', true), err('Nothing at all is known now', 'Threw the result away.', 'With enough runs on the same numbers, 30 is known to beat 20 and 40.'), err('35 litres must be better still', 'Guessed beyond the trials.', 'This was not tried. It may be better or worse.')],
  },
  {
    stem: 'The average cost of a repair plan is ₹ 4,000 with an error of ₹ 200, after 100 runs. The manager wants an error of ₹ 100 and asks for 200 runs. What do you say?',
    correct: '400 runs are needed for this',
    why: 'The error falls with the square root of the number of runs. Half the error needs four times the runs.',
    wrong: [err('200 runs are right', 'Took error and runs for a simple proportion.', 'With 200 runs, the error falls only to about ₹ 141.', true), err('100 more runs are too many', 'Expected less work for more certainty.', 'A smaller error always needs more runs.'), err('The error cannot be made smaller', 'Took the error for a feature of the plan.', 'The error belongs to the average of the runs, and it shrinks with more of them.')],
  },
  {
    stem: 'A simulation of a workshop begins with no job in hand. In the first days, all jobs are done at once. Then jobs begin to pile up, and the queue settles at about six. Which days should be used for the average queue?',
    correct: 'The days after the queue has settled',
    why: 'The empty start is not typical of a workshop that has run for years. Its first days would pull the average down.',
    wrong: [err('All days, as none may be left out', 'Kept an untypical start.', 'The first days show the start of the model and not the workshop.', true), err('The first days, as they are least disturbed', 'Took the empty start for the usual state.', 'The real workshop does not start empty each morning.'), err('Only the day with the longest queue', 'Took the worst day for the average.', 'One day is no average.')],
  },
  {
    stem: 'A project has two paths that take nearly the same time on average. The planner works out the end date from the average durations only. How does this date compare with a simulation?',
    correct: 'It is too early on average',
    why: 'In each run, the longer of the two paths counts. Sometimes it is one, sometimes the other, so the average of the longer one lies above both averages.',
    wrong: [err('It is the same, as averages are kept', 'Took the average of the longest path for the longest average path.', 'The rule holds for sums but not for “the longer of the two”.', true), err('It is too late on average', 'Turned the effect round.', 'A delay on one path is not made good by an early end on the other.'), err('The two cannot be compared', 'Gave up too early.', 'Both give a number of days for the same project.')],
  },
  {
    stem: 'Two simulated plans for a petrol pump differ by ₹ 50 a day after 20 days on the same numbers. In 11 days plan A is better, in 9 days plan B. What follows?',
    correct: 'The runs do not yet show which plan is better',
    why: 'The lead changes nearly as often as it stays. A few more days could turn the small gap round.',
    wrong: [err('Plan A is better by ₹ 50 a day', 'Took a gap of 20 days for the truth.', 'With 11 days against 9, the gap may well be luck.', true), err('Both plans are exactly equal', 'Took an unclear result for a tie.', 'They may differ. More runs are needed to see it.'), err('Plan B needs other random numbers', 'Looked for kinder numbers.', 'Both plans must stay on the same numbers.')],
  },
  {
    stem: 'A cash model of a toy maker shows a positive balance at the end of each of 12 months. In some runs the balance falls below nil in the third week of a month. The model prints only month ends. What should be changed?',
    correct: 'The model should follow the balance week by week',
    why: 'Cash can run out inside a month although the end looks fine. The step of the model must be as short as the danger.',
    wrong: [err('Nothing, as each month ends well', 'Looked at the ends only.', 'A bill in the third week must be paid in the third week.', true), err('More runs with month ends are needed', 'Expected more runs to show what the model leaves out.', 'A month-end model cannot show a gap in the third week, however often it runs.'), err('The opening balance should be left out', 'Changed the wrong figure.', 'The opening balance is needed to follow the cash.')],
  },
  {
    stem: 'A random number list gives 00 to 99. An event has chances of 12.5%, 62.5% and 25%. How can it be drawn exactly?',
    correct: 'With three digits, 000 to 999',
    why: 'With 1,000 numbers, 12.5% are exactly 125 of them, 62.5% are 625 and 25% are 250.',
    wrong: [err('With two digits, 12.5% rounded to 13 numbers', 'Rounded a chance that can be kept exact.', 'The chances would no longer be those of the records.', true), err('With one digit, 0 to 9', 'Went the wrong way.', 'One digit can show steps of 10% only.'), err('It cannot be drawn with random numbers', 'Took two digits for the only choice.', 'Two or more digits can be joined to longer numbers.')],
  },
];
const reading = sceneTemplate({ id: 'N09.reading-the-results', conceptId: 'c7', difficulty: 'medium', scenes: READING, hints: ['Ask whether luck, the model or the policy explains the result.'] });

export const wordTemplates: Template[] = [kinds, models, tfRuns, runRules, terms, reading].map((t) => twoMarks(t as Template));
