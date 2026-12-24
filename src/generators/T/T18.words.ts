/** T18 word templates: the steps of a simulation, what it can and cannot do, and how random numbers are used. */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
import { twoMarks } from './T18.shared';

type Step = 'problem' | 'model' | 'run' | 'read';
const step = classifyTemplate<Step>({
  id: 'T18.name-the-step',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    problem: { label: 'Stating the problem', means: 'In this step one says what is to be found out, and which plans are to be compared.' },
    model: { label: 'Building the model', means: 'In this step one fixes the rules, the chances and the ranges of random numbers.' },
    run: { label: 'Running the model', means: 'In this step one takes random numbers and works through day after day.' },
    read: { label: 'Reading and testing the results', means: 'In this step one adds up, compares, and asks how far the results can be trusted.' },
  },
  ask: 'Which step of a simulation is this?',
  hints: ['Is it the question, the rules, the trial itself, or what comes after it?'],
  items: [
    item('A baker wants to know whether 40 or 50 loaves a day bring more profit.', 'problem', 'read', 'It is only being said what is to be found out.'),
    item('The hospital decides to study whether a third ambulance is needed.', 'problem', 'model', 'The question is being fixed. No rules or chances are there yet.'),
    item('A bus company lists the three timetables that it wants to compare.', 'problem', 'run', 'The plans to be compared belong to the statement of the problem.'),
    item('The manager writes down what is to be measured: how long people wait at the counter.', 'problem', 'read', 'What is to be measured is fixed before anything is measured.'),
    item('From the sales of 200 days, the chance of each demand is worked out.', 'model', 'read', 'The chances are part of the model. The past days are the raw material for it.'),
    item('The numbers 00 to 14 are set aside for a demand of 20 papers.', 'model', 'run', 'Sharing out the random numbers belongs to the rules of the model.'),
    item('It is laid down that customers who find no bread go away and do not come back that day.', 'model', 'problem', 'This is a rule by which the trial will work.'),
    item('The team decides that an order always arrives on the third day.', 'model', 'run', 'This is a rule of the model, fixed before the first day is worked out.'),
    item('The first random number is 43, so on day 1 thirty papers are asked for.', 'run', 'model', 'A random number is taken and turned into a demand. The trial is under way.'),
    item('For each of 500 days, stock, sales and shortage are worked out in turn.', 'run', 'read', 'The days are being played through.'),
    item('The computer draws new arrival times and moves the clock on.', 'run', 'model', 'The model is at work.'),
    item('A clerk takes the next number from the list and fills in the row for Friday.', 'run', 'read', 'One more day of the trial is worked out.'),
    item('The averages of the trial are compared with the figures of last year.', 'read', 'model', 'This tests whether the model comes near the real case.'),
    item('It is found that plan B brought ₹ 300 more a day than plan A.', 'read', 'problem', 'The outcomes of the trial are being compared.'),
    item('The trial is judged too short, as a second one of the same length gave quite another average.', 'read', 'run', 'The results are being tested.'),
    item('The team works out the average wait over all simulated customers.', 'read', 'run', 'The trial is over, and its results are summed up.'),
  ],
});

const IDEA: Fact[] = [
  fact('Simulation imitates a real process with a model and watches what happens.', 'Simulation solves an equation and gives the exact answer.', 'It is a trial on paper or on a computer, with results that vary from run to run.'),
  fact('Simulation shows what a plan would lead to, but does not find the best plan by itself.', 'Simulation always finds the best of all possible plans.', 'Only the plans that somebody has put into the model are compared.'),
  fact('Simulation is useful where a trial in real life would be costly or dangerous.', 'Simulation is useful only after a trial in real life.', 'Pilots train in a simulator, so that a mistake costs nothing.'),
  fact('With simulation, years of trade can be played through in a few minutes.', 'With simulation, ten years of trade take ten years to play through.', 'The clock of the model runs as fast as one can calculate.'),
  fact('Simulation helps where a process is too involved for a formula.', 'Simulation can be used only where a formula exists.', 'It needs rules and chances, not a formula for the answer.'),
  fact('A model with wrong chances gives wrong results, however long the run is.', 'A long run makes up for wrong chances in the model.', 'More days only repeat the same mistake more often.'),
  fact('Monte Carlo simulation is used where outcomes depend on chance.', 'Monte Carlo simulation is used where every outcome is certain.', 'It draws outcomes with random numbers, in line with their chances.'),
  fact('Two runs with different random numbers usually give different averages.', 'Two runs of the same model always give the same averages.', 'Other numbers mean other days. Only a very long run settles down.'),
  fact('Simulation lets a manager change one rule and see its effect.', 'Simulation cannot compare two rules.', 'One can play through the same days with the old rule and with the new one.'),
  fact('Before a model is used, its results are compared with what is known of the real case.', 'A model needs no test, as random numbers are always fair.', 'Honest numbers do not help if a rule of the model is wrong.'),
  fact('A simulation can show how often rare events, such as a very long queue, come up.', 'A simulation can show only the average day.', 'Each day is played through one by one, so good and bad days can be counted.'),
  fact('To simulate a new plan, the firm need not buy or build anything first.', 'To simulate a new plan, the firm must carry it out for a while first.', 'The plan exists only in the model until the firm decides.'),
];
const trueIdea = factTemplate({
  id: 'T18.true-about-simulation',
  conceptId: 'c1',
  difficulty: 'easy',
  about: 'simulation',
  facts: IDEA,
  hints: ['Think of a pilot in a simulator. What is learned, and what is not?'],
});

const NUMBERS: Fact[] = [
  fact('A value with a chance of 15% gets 15 of the numbers from 00 to 99.', 'A value with a chance of 15% gets the numbers up to 15, whatever its place in the table.', 'The share of the numbers equals the chance. Where the range begins depends on the values before it.'),
  fact('With two digits, the numbers 00 to 99 are 100 different numbers.', 'With two digits, the numbers 00 to 99 are 99 different numbers.', '00 counts too, so each number stands for a chance of 1%.'),
  fact('If the first value has a chance of 20%, its range is 00 to 19.', 'If the first value has a chance of 20%, its range is 00 to 20.', '00 to 20 would be 21 numbers.'),
  fact('Each random number belongs to just one range.', 'A random number on the border belongs to two ranges.', 'The next range begins one above the end of the last one.'),
  fact('A larger chance gives a wider range.', 'A larger chance gives a range with higher numbers.', 'What counts is how many numbers a value gets. Whether they are high or low makes no difference.'),
  fact('For chances such as 12.5%, three-digit numbers from 000 to 999 can be used.', 'For chances such as 12.5%, no random numbers can be used.', '125 of 1,000 numbers are 12.5%.'),
  fact('The cumulative chance of a value is one more than the last number of its range.', 'The cumulative chance of a value is the first number of its range.', 'With 35% passed, the numbers 00 to 34 are used up, and the next range begins with 35.'),
  fact('The random numbers must have nothing to do with the values they stand for.', 'The random numbers should be chosen so that high demand comes on busy days.', 'If somebody chose them, the outcome would reflect that choice and not chance.'),
  fact('For two uncertain figures, such as demand and supply, two sets of random numbers are used.', 'For two uncertain figures, such as demand and supply, the same random number is used for both.', 'With the same number, high demand would always meet high supply, although the two are independent.'),
  fact('The simulated average comes near the expected value if the run is long.', 'The simulated average equals the expected value after a few days.', 'In a short run, chance plays a large part.'),
];
const trueNumbers = factTemplate({
  id: 'T18.true-about-random-numbers',
  conceptId: 'c2',
  difficulty: 'medium',
  about: 'the use of random numbers from 00 to 99',
  facts: NUMBERS,
  hints: ['Count the numbers from 00 to the end of a range.'],
});
const tfNumbers = tfTemplate({ id: 'T18.tf-random-numbers', conceptId: 'c2', difficulty: 'medium', facts: NUMBERS, hints: ['Try it on a small table with three values.'] });

const CARE: Fact[] = [
  fact('A run of ten days is too short to rely on its average.', 'A run of ten days is long enough if the random numbers are honest.', 'Even with honest numbers, ten days may all be good or all be bad.'),
  fact('Plans should be compared over the same random numbers.', 'Each plan should get random numbers of its own, so that the comparison is fair.', 'With the same days for both, a difference comes from the plans and not from luck.'),
  fact('If demand is higher than the goods on hand, sales equal the goods on hand.', 'If demand is higher than the goods on hand, sales equal the demand.', 'Nobody can buy what is not there. The rest is a shortage.'),
  fact('Goods that spoil overnight cannot be carried into the next day of the model.', 'Goods that spoil overnight are added to the stock of the next day.', 'The model must follow the real rules of the trade.'),
  fact('The opening stock of a day is the closing stock of the day before, plus what is delivered.', 'The opening stock of a day is the same on every day.', 'For goods that keep, each day begins where the last one ended.'),
  fact('An order that is on its way must be kept in mind before a new one is given.', 'A new order is given every evening on which the stock is low.', 'Otherwise the firm orders again and again until the first delivery comes. The rule of the model says when to order.'),
  fact('A customer who comes while the server is busy starts when the server is free.', 'A customer who comes while the server is busy starts at the time of arrival.', 'The start is the later of two times: the arrival, and the end of the service before.'),
  fact('With goodwill counted, each customer who is sent away has a cost.', 'With goodwill counted, only the goods left over have a cost.', 'Those who find nothing may buy elsewhere next time.'),
  fact('The highest expected profit and the highest profit in a short run may belong to different plans.', 'The plan that won in a short run also has the highest expected profit.', 'A short run may favour a plan by luck.'),
  fact('A cash balance in the model may be below nil, and this shows how much credit is needed.', 'A cash balance in the model may not be below nil, so such weeks are left out.', 'To learn of such weeks is the purpose of the trial.'),
];
const threeCare = statementsTemplate({
  id: 'T18.three-statements-on-a-run',
  conceptId: 'c5',
  difficulty: 'complex',
  about: 'working through a simulation',
  facts: CARE,
  hints: ['Test each statement on a shop with a small stock and two days.'],
});

export const wordTemplates: Template[] = [step, trueIdea, trueNumbers, tfNumbers, threeCare].map((t) => twoMarks(t as Template));
