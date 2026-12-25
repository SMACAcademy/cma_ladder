/** K08 word templates: words of variation, the steps DMAIC and DMADV, who does what, and what goes wrong in projects. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Category, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './K16.shared';

// ---------------------------------------------------------------- c1, c2

const COUNTING: Fact[] = [
  fact('One form can have several defects.', 'One form can have at most one defect.', 'A wrong name and a wrong date on the same form are two defects.'),
  fact('An opportunity is a point at which a unit can go wrong.', 'An opportunity is a unit that has gone wrong.', 'A form with eight fields that matter has eight opportunities.'),
  fact('Defects per million opportunities help to compare simple work with complex work.', 'Defects per million opportunities can be compared only between equal products.', 'A letter has few points that can go wrong, a car has thousands. The measure takes this into account.'),
  fact('A defect is a failure to meet a specification that matters to the customer.', 'A defect is anything that one worker does in another way than the next.', 'Without a requirement there is nothing to miss.'),
  fact('To add trivial opportunities to the list makes the figure look better without better work.', 'To add trivial opportunities to the list makes the figure look worse without worse work.', 'The defects stay the same and are divided by more.'),
  fact('Defects per unit can be larger than 1.', 'Defects per unit can never be larger than 1.', 'A long contract may have three mistakes on average.'),
  fact('The share of defective units can never be larger than 100%.', 'The share of defective units can be larger than 100%.', 'A unit is counted once here, however many defects it has.'),
  fact('What counts as an opportunity must be laid down before the counting starts.', 'What counts as an opportunity is best decided after the counting.', 'If it were decided later, the result could be shaped at will.'),
  fact('Services can be measured in defects per million opportunities, too.', 'Defects per million opportunities can be measured only for goods.', 'Late calls, wrong bills and lost bags can all be counted.'),
  fact('A figure per million does not need a million units.', 'A figure per million needs at least a million units.', '40 defects in 20,000 opportunities are the same rate as 2,000 in a million.'),
  fact('Two teams must count opportunities in the same way before they are compared.', 'Two teams can be compared however each of them counts opportunities.', 'One team may count 5 fields of a form and the other 50.'),
  fact('With the same number of defects and units, fewer opportunities give a higher figure per million.', 'With the same number of defects and units, fewer opportunities give a lower figure per million.', 'The divisor is smaller.'),
];
const counting = factTemplate({ id: 'K08.true-of-defects-and-opportunities', conceptId: 'c1', difficulty: 'easy', about: 'defects and opportunities', facts: COUNTING, hints: ['Defects ÷ (units × opportunities in each) × 10,00,000.'] });

const WORDS = [
  ['Specification limit', 'the border that the customer or designer sets for a measure'],
  ['Mean', 'the average of all measured values'],
  ['Standard deviation', 'a measure of how far single values lie from their average'],
  ['Sigma level', 'how good a process is, read from its defects per million'],
  ['Critical to quality', 'a feature on which the customer’s judgement hangs'],
  ['Process capability', 'how well the spread of a process fits between the limits'],
  ['Common cause', 'the small, steady noise that is part of the process'],
  ['Special cause', 'a single event, such as a broken tool'],
  ['Tolerance', 'the room between the lower and the upper limit'],
  ['Opportunity', 'a point at which a unit can go wrong'],
] as const;
const words = matchTemplate({
  id: 'K08.match-the-words-of-variation',
  conceptId: 'c2',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: WORDS,
  hints: ['Limits come from outside. Mean and standard deviation come from the process itself.'],
});

// ---------------------------------------------------------------- c4

type D = 'define' | 'measure' | 'analyse' | 'improve' | 'control';
const STEPS: Record<D, Category> = {
  define: { label: 'Define', means: 'This step settles the goal, the customer, the limits of the project and its team.' },
  measure: { label: 'Measure', means: 'This step records how the process works today.' },
  analyse: { label: 'Analyse', means: 'This step proves which causes really matter.' },
  improve: { label: 'Improve', means: 'This step tests and introduces a change.' },
  control: { label: 'Control', means: 'This step keeps the gain after the change.' },
};
const WORK: Item<D>[] = [
  item('A team writes on one sheet: what customers complain about, the goal, the date, and which departments are left out.', 'define', 'measure', 'Goal and limits of the project are set before anything is counted.'),
  item('A bank asks its customers which points of a loan matter most to them, and sets the goal: an answer within five days.', 'define', 'analyse', 'What the customer needs is turned into the goal of the project.'),
  item('The works head and the team agree on the money that the project may cost and on who belongs to the team.', 'define', 'control', 'This is part of setting up the project.'),
  item('For four weeks, a team notes the temperature of each batch and the number of defects, and changes nothing.', 'measure', 'analyse', 'It records the present state, to compare with later.'),
  item('Before the count starts, three testers judge the same 50 lenses, to see whether they agree.', 'measure', 'control', 'The way of measuring is tested. Without this, the data are worth little.'),
  item('A team works out that the process has 9,300 defects per million opportunities today.', 'measure', 'define', 'This is the starting value of the project.'),
  item('A team compares batches of wet and dry days and shows that damp air, and not the shift, goes with the cracks.', 'analyse', 'measure', 'Data are used to separate real causes from supposed ones.'),
  item('From 14 supposed causes, tests leave two that explain most of the late deliveries.', 'analyse', 'improve', 'The vital causes are found. Nothing has been changed yet.'),
  item('A team tries three glues at two temperatures in a planned series of tests and picks the best pair.', 'improve', 'analyse', 'Possible solutions are tested against each other.'),
  item('A new order of work is tried in one shop for two weeks and then introduced in all of them.', 'improve', 'control', 'The change is tested on a small scale and then made.'),
  item('A chart at the machine shows each hour’s sample. If a point leaves the limits, the operator stops and calls for help.', 'control', 'measure', 'The new state is watched, so that it does not slip back.'),
  item('The new way of working is written down, taught to all shifts and handed over to the head of the line.', 'control', 'improve', 'The gain is made permanent and gets an owner.'),
];
const steps = classifyTemplate({
  id: 'K08.step-of-dmaic',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: STEPS,
  items: WORK,
  ask: 'Which step of DMAIC is this?',
  hints: ['Goal, present state, causes, change, keeping the gain.'],
});

const TOOLS = [
  ['Project charter', 'Define: goal, limits, team and date on one sheet'],
  ['Data plan and check sheet', 'Measure: who counts what, where and how often'],
  ['Test of the measuring method', 'Measure: do two testers get the same result?'],
  ['Five whys and fishbone', 'Analyse: collect and follow possible causes'],
  ['Scatter diagram', 'Analyse: do two measures move together?'],
  ['Design of experiments', 'Improve: vary several factors by plan'],
  ['Pilot run', 'Improve: try the change on a small scale'],
  ['Control chart', 'Control: does the process stay within its usual range?'],
  ['Written standard and handover', 'Control: the owner of the process keeps the new way'],
] as const;
const tools = matchTemplate({
  id: 'K08.match-tool-and-step',
  conceptId: 'c4',
  difficulty: 'medium',
  intro: 'Match each tool with the step of DMAIC in which it does its main work, and with its purpose.',
  heads: ['Tool', 'Main step and purpose'],
  pairs: TOOLS,
  hints: ['Ask what the team knows before the tool is used, and what afterwards.'],
});

const FAILS: Scene[] = [
  {
    stem: 'A team at a bottling plant buys a new filling head in the second week, as “everybody knows” that the old one is worn. Bottles are as uneven as before. Later it is found that the pressure of the pump swings. Which step was skipped?',
    correct: 'Analyse: nobody had proved that the filling head was the cause',
    wrong: [
      err('Improve: nobody had carried out a change of the filling line yet', 'Named the step that was done too early.', 'The new head was the change.', true),
      err('Control: nobody had kept the new filling head under observation', 'Looked at the time after the change.', 'The change itself was wrong.'),
      err('Define: nobody had noticed that the bottles were filled unevenly', 'Went back to the start.', 'The problem was known.'),
    ],
    why: 'What everybody knows is an idea to be tested. The data would have shown swings in step with the pump.',
  },
  {
    stem: 'A project at a call centre cuts the wait from 6 minutes to 1. The team is thanked and dissolved. Half a year later the wait is 5 minutes again. New staff have never heard of the new way of working. What was missing?',
    correct: 'Control: a written standard, a measure and an owner',
    wrong: [
      err('Improve: a change that is large enough to be felt by callers', 'Doubted the change.', 'From 6 minutes to 1 is large.', true),
      err('Measure: a record of how long callers had to wait at first', 'Overlooked the figures of the case.', 'The 6 minutes had been measured.'),
      err('Define: a goal that callers themselves would have agreed to', 'Doubted the goal.', 'A shorter wait is just what callers want.'),
    ],
    why: 'A gain without control fades with each new employee. The last letter of DMAIC is there to prevent this.',
  },
  {
    stem: 'A laboratory wants to lower its wrong results. Two testers judge the same 40 samples and disagree on 11 of them. The team goes on and collects data for three months. What should it have done first?',
    correct: 'Make the way of testing reliable, then collect the data',
    wrong: [
      err('Collect data for six months, so that errors even out', 'Took more data for better data.', 'A method that disagrees with itself does not improve with time.', true),
      err('Drop the slower tester, then go on with the other one', 'Assumed that one of them must be right.', 'Nothing shows which of the two is right, or whether either is.'),
      err('Skip the data, as the testers disagree in any case', 'Gave up measuring.', 'Without figures, no cause can be proved.'),
    ],
    why: 'A gauge must be checked before it is used. Otherwise the team studies the errors of its testers and not those of the process.',
  },
  {
    stem: 'A project has the goal “better quality in the whole firm”. After eight months the team is still collecting data in eleven departments. What is the main mistake?',
    correct: 'The project was never given limits and a measurable goal',
    wrong: [
      err('The project was not given data from enough departments', 'Asked for a wider project.', 'Eleven departments are already too many.', true),
      err('The project was given to a team and not to one person', 'Doubted team work.', 'One person would drown in it even sooner.'),
      err('The project was started before all of the staff agreed', 'Waited for everybody.', 'Nobody can get the consent of a whole firm to a vague aim.'),
    ],
    why: 'Define means: this process, this defect, from this value to that one, by this date.',
  },
  {
    stem: 'A maker of screws has a mean of just 10.00 mm, right in the middle of its limits. Still, 2% of the screws fall outside, as many too long as too short. An operator proposes to set the machine to 10.05 mm. What will happen?',
    correct: 'More screws will be too long, as the spread is not changed',
    wrong: [
      err('No screw will be too short, so the defects fall to a half', 'Looked at one side only.', 'What is gained on the short side is less than what is lost on the long one.', true),
      err('Nothing will change, as only the mean moves and not the limits', 'Thought that the place of the mean has no effect.', 'It moves towards the upper limit.'),
      err('The spread will shrink, as the machine works harder at 10.05', 'Mixed up mean and spread.', 'A new setting moves all values. It does not bring them closer together.'),
    ],
    why: 'The mean is right already. What helps is less spread: tighter guides, even wire, a steady temperature.',
  },
  {
    stem: 'After each parcel that arrives late, the head of a depot changes the routes of all drivers. The share of late parcels grows. Records show that the delays had been small, steady and without a single special event. What is going on?',
    correct: 'Steady noise was treated as if each delay had its own cause',
    wrong: [
      err('Special events were treated as if they were steady noise', 'Turned the two kinds of cause round.', 'The records show no special event.', true),
      err('The routes were changed too rarely to have any effect yet', 'Asked for still more changes.', 'They changed after each late parcel, and things got worse.'),
      err('The records must be wrong, as changes always help in time', 'Doubted the data.', 'Changes help if they act on a proven cause.'),
    ],
    why: 'Common causes call for a better system, planned once and with care. To jump at each single value makes things worse.',
  },
  {
    stem: 'A hospital starts 25 projects at once with two trained people. Each project gets some hours a week. After a year none is finished. What would have been better?',
    correct: 'Two or three projects that matter most, with real time for them',
    wrong: [
      err('Fifty projects, so that at least one or two of them are finished', 'Hoped for luck in numbers.', 'Each would have got half as much time.', true),
      err('No projects at all, as a hospital has no process to be improved', 'Kept the method for factories.', 'Waiting times, wrong doses and lost files are defects of processes.'),
      err('The same 25 projects, but with a prize for the team that is first', 'Tried to motivate instead of choosing.', 'A prize does not add hours.'),
    ],
    why: 'Projects are chosen by their effect on customers and on cost. People who lead them need time for them.',
  },
  {
    stem: 'A project lowers the scratches on phone cases from 3% to 0.1%. It cost ₹ 18 lakh. In a survey, buyers say that they had never noticed the scratches. What had been left out?',
    correct: 'The question which features are critical for the customer',
    wrong: [
      err('The question whether scratches can be measured at all', 'Doubted the figures.', 'They fell from 3% to 0.1%, so they were measured.', true),
      err('The question whether the gain was kept after the project', 'Named the last step.', 'The gain may well last. It helps nobody.'),
      err('The question which of the machines had caused the scratches', 'Named the causes.', 'They must have been found, as the scratches are gone.'),
    ],
    why: 'A project starts with the customer. A perfect answer to a question that nobody asked is waste.',
  },
  {
    stem: 'A maker of pumps reports 900 defects per million opportunities, and a year later 300. The number of defects and of pumps is the same. The list of opportunities has grown from 20 to 60 for each pump. How should the board read this?',
    correct: 'Nothing has improved, as only the way of counting has changed',
    wrong: [
      err('Quality is three times better, as 300 is a third of 900', 'Believed the ratio.', 'There are as many defects as before.', true),
      err('Quality is worse, as there are now 60 ways to fail', 'Took a longer list for more risk.', 'The pumps are the same. Only the list is longer.'),
      err('Quality cannot be judged from any count of defects', 'Threw out all figures.', 'Defects for each pump would show at once that nothing has changed.'),
    ],
    why: '900 × 20 ÷ 60 = 300. A fixed list of opportunities belongs to the definition of the project.',
  },
  {
    stem: 'A project leader proves with data that another setting of an oven gives fewer burnt loaves. The bakers were never asked and go back to the old one at night. The leader wants a rule with fines. What is the better way?',
    correct: 'Let the bakers test both settings and see the results',
    wrong: [
      err('Lock the oven, so that nobody can change its setting', 'Used force where trust was missing.', 'The bakers would still not know why, and could not react when they must.', true),
      err('Leave the old setting, as bakers know their oven best', 'Gave up a proven gain.', 'The data show that the new setting is better.'),
      err('Send a guard at night, so that nobody touches the oven', 'Put a guard in place of a reason.', 'The bakers would learn nothing about why.'),
    ],
    why: 'Those who work in a process belong in the team from the start. People keep what they have helped to find.',
  },
  {
    stem: 'A team wants to know whether a new detergent lowers complaints. It uses it in the five best shops of a chain. Complaints there are half as many as in the other shops. The team proposes it for all shops. What is wrong with the proof?',
    correct: 'The five shops may have had fewer complaints before, too',
    wrong: [
      err('The five shops are too many for a test of a detergent', 'Took the size of the test for its fault.', 'More shops would make the test stronger, if chosen fairly.', true),
      err('Complaints cannot be used, as they are only opinions', 'Rejected the measure.', 'They can be counted and matter to the firm.'),
      err('Half as many is too little to be of any use to a chain', 'Asked for a larger effect.', 'Half would be a large effect, if it were real.'),
    ],
    why: 'A fair test compares like with like: shops chosen by lot, or each shop before and after the change.',
  },
  {
    stem: 'A team cuts the time for a loan from 20 days to 6. In the same months, the share of loans that are not paid back doubles. The team reports a full success. What should it have watched as well?',
    correct: 'A second measure that shows harm done by the change',
    wrong: [
      err('A second team that repeats the same change once more', 'Doubled the work.', 'It would find the same 6 days and miss the same harm.', true),
      err('A second goal that cuts the time from 6 days to 3', 'Pushed on in the same direction.', 'The harm might grow still further.'),
      err('A second opinion on whether 6 is less than 20 days', 'Doubted what is plain.', 'The time has fallen. The trouble lies elsewhere.'),
    ],
    why: 'A gain in one measure can be paid for in another. The sheet of the project should name what must not get worse.',
  },
];
const fails = sceneTemplate({ id: 'K08.what-went-wrong-in-the-project', conceptId: 'c4', difficulty: 'complex', scenes: FAILS, hints: ['Go through goal, present state, causes, change and control. Which one is weak?'] });

// ---------------------------------------------------------------- c5

type W = 'improve' | 'design' | 'quick' | 'watch';
const WAYS: Record<W, Category> = {
  improve: { label: 'A DMAIC project', means: 'It improves a process that exists and whose causes of trouble are not known.' },
  design: { label: 'A DMADV project', means: 'It designs a product or process that does not exist yet, or whose old design is at its limit.' },
  quick: { label: 'A repair at once, no project', means: 'It fits when cause and cure are plain.' },
  watch: { label: 'Only watching the process', means: 'It fits when the process is steady and does what customers need.' },
};
const SITES: Item<W>[] = [
  item('A dyeing works has 4% of cloth with stains. It has run for years. Nobody can say where the stains come from.', 'improve', 'design', 'The process exists, and its causes are unknown.'),
  item('An insurance office pays claims after 30 days on average, sometimes after 12 and sometimes after 70. Customers are angry, and the reasons are argued about.', 'improve', 'watch', 'An existing process with a large spread and unknown causes.'),
  item('A maker of glasses loses 6% of its frames at one bend. Five possible reasons have been named, and none has been tested.', 'improve', 'quick', 'Causes must first be proved with data.'),
  item('A hospital wants to offer blood tests at home. It has never done so.', 'design', 'improve', 'There is no process to be improved. A new one must be designed.'),
  item('A maker of mixers plans its first model for small hotels, whose needs differ from those of homes.', 'design', 'improve', 'A new product for a new group of buyers is to be designed.'),
  item('A bank has improved its paper process for loans five times. The last project gained nothing more. Customers want an answer on their phone within an hour.', 'design', 'improve', 'The old design is at its limit. What is wanted needs a new one.'),
  item('A line stops, as a belt has torn. The spare belt is in the store.', 'quick', 'improve', 'Cause and cure are plain.'),
  item('A web page shows the wrong price for one article, as somebody typed 950 in place of 590.', 'quick', 'improve', 'One wrong entry is corrected in a minute.'),
  item('A clock in a waiting room is an hour slow, as its battery is empty.', 'quick', 'watch', 'The cause is known and is quickly put right.'),
  item('A filling line has worked for a year within its limits, far better than customers need. Its chart shows no trend.', 'watch', 'improve', 'There is no trouble to be solved.'),
  item('One sample of today lies slightly above the mean, but well within the usual range. No customer has complained for months.', 'watch', 'quick', 'This is normal noise. To act on it would do harm.'),
  item('A bus line has kept its times on 99.9% of its trips for two years, and riders are content.', 'watch', 'design', 'The process is steady and does what riders need.'),
];
const which = classifyTemplate({
  id: 'K08.improve-design-or-leave',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: WAYS,
  items: SITES,
  ask: 'What fits best?',
  hints: ['Does the process exist? Is the cause known? Is there any trouble at all?'],
});

const DESIGN: Fact[] = [
  fact('DMADV stands for define, measure, analyse, design, verify.', 'DMADV stands for define, measure, analyse, deliver, value.', 'After the analysis of options, a design is worked out and then proved.'),
  fact('DMAIC works on a process that exists already.', 'DMAIC works only on a process that does not exist yet.', 'For new products and processes, DMADV is the usual way.'),
  fact('In DMADV, “measure” is about what customers need and what is critical for quality.', 'In DMADV, “measure” is about the defects of the process that is to be designed.', 'There is no such process yet, so it has no defects to be counted.'),
  fact('In DMADV, “analyse” compares several possible designs.', 'In DMADV, “analyse” looks for the cause of defects in the finished design.', 'The best idea is chosen before the details are worked out.'),
  fact('“Verify” shows by pilot runs that the design does what it should.', '“Verify” shows by a vote of the team that the design does what it should.', 'Facts from trials are needed before the handover.'),
  fact('“Identify” is sometimes written as a step of its own, which gives DMIADV with six letters.', 'DMIADV is a method for cutting the staff of a firm.', 'It is the same way of designing, with one step more on what is critical to quality.'),
  fact('A DMAIC project can end in the finding that a new design is needed.', 'A DMAIC project must never lead to a new design.', 'If the old process is at its limit, the team should say so.'),
  fact('It is usually cheaper to design faults out than to remove them later.', 'It is usually cheaper to remove faults later than to design them out.', 'On paper, a change costs little. In a running plant, it costs much.'),
  fact('Both ways begin with define and with the customer.', 'Only DMAIC begins with the customer. DMADV begins with the technique.', 'A new design that nobody needs is waste.'),
  fact('Both ways ask for data.', 'DMADV can do without data, as nothing exists yet.', 'Needs, trials and similar products give data.'),
  fact('In DMADV, the design is handed over to those who will run the process.', 'In DMADV, the design team runs the process for good.', 'The owner of the process must know it and answer for it.'),
  fact('Six Sigma took much from older ideas, such as plan-do-check-act and statistical control.', 'Six Sigma came into being without any older ideas.', 'It adds fixed roles, projects with figures, and a goal per million.'),
];
const design = statementsTemplate({ id: 'K08.statements-on-dmaic-and-dmadv', conceptId: 'c5', difficulty: 'complex', about: 'DMAIC and DMADV', facts: DESIGN, hints: ['One improves what exists, the other designs what does not.'] });

// ---------------------------------------------------------------- c6

type R = 'lead' | 'champion' | 'master' | 'black' | 'green' | 'yellow';
const ROLES: Record<R, Category> = {
  lead: { label: 'Executive leadership', means: 'It sets the aim for the whole firm and gives freedom and money.' },
  champion: { label: 'Champion', means: 'This is an upper manager who answers for the programme and clears the way for projects.' },
  master: { label: 'Master black belt', means: 'This full-time coach guides black and green belts across the firm.' },
  black: { label: 'Black belt', means: 'This person leads projects full time.' },
  green: { label: 'Green belt', means: 'This person works on projects beside the normal job.' },
  yellow: { label: 'Yellow belt', means: 'This person has basic training and has not yet completed a project.' },
};
const PEOPLE: Item<R>[] = [
  item('The managing director and the other directors declare what the programme is for and set aside money for it for three years.', 'lead', 'champion', 'Aim and means for the whole firm come from the top.'),
  item('The chief executive gives all project leaders the freedom to try new ideas and the money that they need.', 'lead', 'champion', 'Only the top can give such freedom across the firm.'),
  item('An upper manager, chosen by the board, picks the projects of several works and removes obstacles between departments.', 'champion', 'lead', 'An upper manager answers for the programme and backs its projects.'),
  item('A vice-president mentors the project leaders and talks to the sales head, who does not want to release people.', 'champion', 'black', 'To mentor project leaders and to clear the way is the task of this upper manager.'),
  item('A specialist in statistics leads no project and spends the whole week on teaching and advising the project leaders of all works.', 'master', 'black', 'A full-time coach for the whole firm.'),
  item('A full-time coach makes sure that the pay office and the foundry use the same methods, and helps when a team is stuck.', 'master', 'champion', 'Guidance on method across all functions is meant.'),
  item('An engineer has left the normal job and leads three projects a year, from the goal to the handover.', 'black', 'green', 'Projects are the full-time work of this person.'),
  item('A full-time project leader asks the coach for advice on a difficult test and then carries it out with the team.', 'black', 'master', 'This person leads the project and is guided by the coach.'),
  item('A shift head works two afternoons a week on a project and does the normal job for the rest of the time.', 'green', 'yellow', 'Projects are done beside the normal job.'),
  item('A buyer collects the data for a project beside the normal job, guided by its full-time leader. It is the buyer’s third project.', 'green', 'black', 'This person takes part in projects, but not full time.'),
  item('A clerk has done the two-day course that all employees do, knows the basic words, and has not finished a project.', 'yellow', 'green', 'Basic training without a completed project.'),
  item('After a short course for everybody, a packer can read the charts. No project has been asked of the packer.', 'yellow', 'green', 'Basic knowledge for all is meant.'),
];
const roles = classifyTemplate({
  id: 'K08.who-does-what',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: ROLES,
  items: PEOPLE,
  ask: 'Which role of a Six Sigma programme is described?',
  hints: ['Full time or beside the job? Leading a project, or coaching those who lead?'],
});

const BELTS: Fact[] = [
  fact('Black belts lead projects and give their full time to them.', 'Black belts lead projects in the evening, beside their normal job.', 'Green belts are those who work on projects beside their job.'),
  fact('Champions come from upper management.', 'Champions are chosen among the newest employees.', 'They need the power to clear the way and to release people.'),
  fact('Master black belts coach black belts and green belts.', 'Master black belts are coached by green belts.', 'They are the in-house experts on method.'),
  fact('Champions and master black belts help to choose the projects.', 'Yellow belts alone choose the projects.', 'The choice needs a view over the firm and its aims.'),
  fact('Green belts keep their normal job.', 'Green belts must give up their normal job.', 'They bring to the project what they know from their daily work.'),
  fact('The colour of a belt says how much training and project work somebody has.', 'The colour of a belt says how many years somebody has been with the firm.', 'A young employee can be a black belt.'),
  fact('Black belts focus on carrying out projects.', 'Black belts focus on setting the vision of the firm.', 'The vision is the task of executive leadership.'),
  fact('Black belts need backing from the top if a project cuts across departments.', 'Black belts need no backing, as statistics convince everybody.', 'Departments have their own aims and may not want to release people.'),
  fact('The process owner takes over the improved process after the project.', 'The black belt runs the improved process for good after the project.', 'Black belts go on to the next project.'),
  fact('Some groups also have experts who work with suppliers and customers across firms.', 'Work with suppliers is forbidden in a Six Sigma programme.', 'Many defects start at a supplier.'),
  fact('The time of a full-time black belt is a cost of the programme.', 'The time of a full-time black belt costs nothing, as people are paid in any case.', 'The work that this person did before must be done by somebody else.'),
  fact('An accountant can help a project by checking its savings.', 'An accountant has no place in a Six Sigma project.', 'It should be shown which savings are real money.'),
];
const belts = factTemplate({ id: 'K08.true-of-the-belts', conceptId: 'c6', difficulty: 'medium', about: 'the people in a Six Sigma programme', facts: BELTS, hints: ['Top, champion, coach, leader, helper, everybody.'] });

// ---------------------------------------------------------------- c7

const LIMITS: Fact[] = [
  fact('The 3.4 defects per million at level 6 rest on the assumption that the mean drifts by 1.5 standard deviations.', 'The 3.4 defects per million at level 6 are what remains if the mean never moves.', 'With a mean that never moves, six standard deviations on each side would leave only about 0.002 in a million.'),
  fact('Not every process needs level 6.', 'Every process must reach level 6, whatever it costs.', 'The step from one level to the next must be worth its cost, unless safety is at stake.'),
  fact('Six Sigma and total quality management can be used together.', 'A firm that uses Six Sigma must give up total quality management.', 'One gives method and projects, the other the culture around them.'),
  fact('Lean work aims at waste and time, Six Sigma at variation and defects.', 'Lean work and Six Sigma have nothing to do with each other.', 'Many firms join them under the name Lean Six Sigma.'),
  fact('A saving of a project should be confirmed by somebody outside the team.', 'A saving of a project counts as soon as the team has announced it.', 'Free hours, for example, are not always money.'),
  fact('Projects that aim only at cost can harm customers.', 'Projects that aim only at cost always help customers.', 'A thinner box saves money and may break.'),
  fact('With very few cases a year, a figure per million says little.', 'With very few cases a year, a figure per million is most exact.', 'One defect more or less changes it completely.'),
  fact('A firm whose processes hardly vary may still sell something that nobody wants.', 'A firm whose processes hardly vary is sure to sell what people want.', 'The method improves what is done. It does not choose the right product.'),
  fact('Training belts costs money before the first saving comes.', 'Training belts saves money from the first day of the course.', 'The cost of the programme comes first, as with any investment.'),
  fact('Creative work with an open result is hard to press into the method.', 'Creative work with an open result is the best field for the method.', 'The method needs a process that is repeated.'),
  fact('Projects in offices can cut time and errors.', 'Projects in offices are useless, as nothing is made there.', 'Bills, claims and orders are processes too.'),
  fact('A sigma level read from a table says nothing about the cost of a defect.', 'A sigma level read from a table shows which defect costs most.', 'A process at level 4 can do more harm than one at level 3, if its defects are dearer.'),
];
const limits = tfTemplate({ id: 'K08.tf-worth-and-limits', conceptId: 'c7', difficulty: 'medium', facts: LIMITS, hints: ['Ask whether the statement would hold for each process.'] });

export const wordTemplates: Template[] = [counting, words, steps, roles, tools, which, belts, limits, fails, design].map((t) => twoMarks(t as Template));
