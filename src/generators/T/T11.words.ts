/** T11 word templates: the two halves of work study, the steps and questions of method study, symbols and charts, timing, allowances, sampling. */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
import { METHOD_SCENES, TIMING_SCENES } from './T11.scenes';
import { twoMarks } from './T11.shared';

// ---------------------------------------------------------------- c1: which study is it?

type Study = 'method' | 'time' | 'sample' | 'job';
const nameStudy = classifyTemplate<Study>({
  id: 'T11.name-the-study',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    method: { label: 'Method study', means: 'Method study examines how a job is done and looks for a better way.' },
    time: { label: 'Time study', means: 'Time study times a job with a watch, part by part, and judges the pace of the worker.' },
    sample: { label: 'Work sampling', means: 'Work sampling looks in at random moments and counts what people or machines are doing.' },
    job: { label: 'Job analysis', means: 'Job analysis finds out what a job consists of and what its holder must be able to do.' },
  },
  ask: 'What is this?',
  hints: ['Is it about the way of working, the minutes, moments picked by chance, or the demands of a post?'],
  items: [
    item('A team films how a sari is folded, finds that the folder walks round the table twice, and turns the table instead.', 'method', 'time', 'The way of working is changed. No time is set yet.'),
    item('An engineer lists each movement of a tyre from the lorry to the rack and strikes out two of them.', 'method', 'sample', 'Needless steps are found and removed.'),
    item('In a bakery, trays were carried back empty. Now the oven is loaded from one side and emptied from the other.', 'method', 'time', 'The flow of the work was examined and improved.'),
    item('A planner asks of every step in making a kite: why is it done, why here, and why by this person?', 'method', 'job', 'The questions are put to the way of working, and not to the post of a person.'),
    item('With a stopwatch, a trained observer notes how long a packer needs for each part of the job, over 20 boxes.', 'time', 'sample', 'The same job is timed again and again, part by part.'),
    item('A tailor sews 15 collars. The observer writes down each time and notes that the tailor worked faster than normal.', 'time', 'method', 'Times are taken and the pace is rated.'),
    item('For a new kind of puncture kit, the seconds of each part of the job are measured to find a standard for the wage plan.', 'time', 'job', 'The minutes of a set job are measured with a watch.'),
    item('The observer drops the reading in which a worker had to pick up a fallen screw, and averages the other nine.', 'time', 'sample', 'Readings of one job, taken one after the other, belong to a time study.'),
    item('On 60 random occasions a day, a clerk walks past the looms and notes only whether each is running or still.', 'sample', 'time', 'Many short looks at random moments replace the watch.'),
    item('Of 800 glances into the repair shop, spread over a month by chance, 160 found nobody at work.', 'sample', 'time', 'The share of glances stands for the share of time.'),
    item('To learn how nurses spend their day, 1,000 moments are picked by random numbers, and each time one activity is ticked.', 'sample', 'job', 'What people are doing at random moments is counted.'),
    item('A hotel wants to know for what part of the day its lifts stand empty. Someone looks at them at 40 chance moments a day.', 'sample', 'method', 'The share of time is estimated from moments picked by chance.'),
    item('Before a post is advertised, the firm writes down the duties of a crane driver, and the eyesight and licence needed.', 'job', 'method', 'It is about the demands of a post, not about how a load is lifted.'),
    item('Three storekeepers are asked what they do, whom they report to and what they had to learn for it.', 'job', 'sample', 'Duties and qualifications of the post are collected.'),
    item('For the pay scale, a report describes how much skill, effort and responsibility the work of a dyer asks for.', 'job', 'time', 'The demands of the work are described, not its minutes.'),
    item('A sheet names the tasks of a boiler attendant, the dangers of the work and the training it calls for.', 'job', 'method', 'The sheet describes a post and what it asks of its holder.'),
  ],
});

const WORK_FACTS: Fact[] = [
  fact('Work study is the common name for method study and work measurement.', 'Work study is another name for job evaluation.', 'One half looks for the best way, the other finds the time that this way should take. Job evaluation ranks posts for pay.'),
  fact('Method study should come before work measurement.', 'Work measurement should come before method study.', 'If the method changes afterwards, the measured time no longer fits.'),
  fact('Motion study breaks the work down into the basic movements of the body.', 'Motion study breaks the work down into the departments of a firm.', 'Hands and body are watched so that needless movements can be dropped.'),
  fact('Time study divides a job into elements that can be timed.', 'Time study times only the shift as a whole.', 'Elements show where the time goes, and each can be rated on its own.'),
  fact('Standardising a job means fixing the best known method, tools and conditions, and keeping to them.', 'Standardising a job means letting each worker choose a method and timing the average.', 'A time is only good for one method under fixed conditions.'),
  fact('Operation analysis asks whether an operation can be left out, joined with another or moved.', 'Operation analysis asks only how fast each operation can be done.', 'The largest savings come from work that is not done at all.'),
  fact('A standard time can be used for planning, for costing and for wage plans.', 'A standard time can be used for wage plans only.', 'Whoever knows the minutes of a job can load machines, cost products and quote delivery dates.'),
  fact('Before a time study, tools, materials and working conditions should be settled.', 'Before a time study, tools and materials should vary as much as possible.', 'If they vary, nobody can tell why the times differ.'),
  fact('Ergonomics fits the workplace to the body and mind of the worker.', 'Ergonomics fits the worker to a workplace that must not be changed.', 'Heights, light, noise and handles are arranged so that people work safely and tire less.'),
  fact('Job analysis describes the duties of a post and the abilities that it needs.', 'Job analysis measures the minutes that a product takes.', 'It serves hiring, training and pay. Minutes are found by work measurement.'),
  fact('Method study may save space, material and effort as well as time.', 'Method study can save time only.', 'Shorter ways and better layouts also save floor space, scrap and tired backs.'),
];
const trueWorkStudy = factTemplate({ id: 'T11.true-work-study', conceptId: 'c1', difficulty: 'easy', about: 'work study', facts: WORK_FACTS, hints: ['One half asks how, the other asks how long.'] });

// ---------------------------------------------------------------- c2: steps and questions of method study

type Step = 'record' | 'examine' | 'develop' | 'install' | 'maintain';
const stage = classifyTemplate<Step>({
  id: 'T11.stage-of-method-study',
  conceptId: 'c2',
  difficulty: 'medium',
  cats: {
    record: { label: 'Record', means: 'At this step the present method is put on paper as it really is.' },
    examine: { label: 'Examine', means: 'At this step every part of the present method is questioned.' },
    develop: { label: 'Develop', means: 'At this step a new method is worked out and the choices are compared.' },
    install: { label: 'Install', means: 'At this step the new method is brought into use.' },
    maintain: { label: 'Maintain', means: 'At this step it is checked from time to time that the new method is still followed.' },
  },
  ask: 'To which step of a method study does this belong?',
  conventions: ['The steps are: select the job, record, examine, develop, install, maintain.'],
  hints: ['Is the present way being written down or questioned? Is there a new way yet, and is it in use?'],
  items: [
    item('An observer walks with a file through the office and draws each stop on a plan of the floor.', 'record', 'examine', 'The present way of the file is noted. Nobody has judged it yet.'),
    item('Two cameras film a fitter, and each hand gets its own column on a chart.', 'record', 'develop', 'The present work of both hands is put on paper.'),
    item('The team measures that a pot is carried 140 metres before it reaches the kiln, and enters this on the chart.', 'record', 'examine', 'The distance is a fact about the present method.'),
    item('For each step on the chart, the group asks: what would happen if we did not do this at all?', 'examine', 'develop', 'The steps on the chart are questioned one by one.'),
    item('“Why is the form signed three times, and why by the storekeeper?”, asks the analyst.', 'examine', 'record', 'The purpose of a step and the person who does it are put in question.'),
    item('The group finds no reason why the bolts are counted before and after painting.', 'examine', 'develop', 'A step is challenged. What will take its place is still open.'),
    item('Three layouts for the packing table are drawn, costed and compared.', 'develop', 'examine', 'New ways are worked out and weighed against each other.'),
    item('A model of the new trolley is built, and six workers try it out and suggest changes.', 'develop', 'install', 'The new method is still being shaped. It is not yet in daily use.'),
    item('The engineer joins cutting and marking in one operation and works out what that would save.', 'develop', 'examine', 'A better method takes shape on paper.'),
    item('On Monday the old benches are taken away, and each welder is trained at the new ones.', 'install', 'develop', 'The new method replaces the old one, and people learn it.'),
    item('The foreman explains the new way of loading to both shifts and runs it for a week with help at hand.', 'install', 'maintain', 'The new way is being brought into use.'),
    item('The union, the foreman and the planner agree on the day from which the new method will be used.', 'install', 'develop', 'The method exists. Its start is being arranged.'),
    item('Four months later, an engineer finds that two people have gone back to the old way, and finds out why.', 'maintain', 'install', 'It is checked whether the method is still followed.'),
    item('Every half-year, the work sheet at the press is compared with what is really done there.', 'maintain', 'record', 'The new method is kept alive by regular checks.'),
    item('After a new batch of helpers has started, the firm checks that all of them use the agreed method.', 'maintain', 'install', 'Without such checks a method slips away between orders and people.'),
  ],
});

type Way = 'drop' | 'join' | 'move' | 'ease';
const improve = classifyTemplate<Way>({
  id: 'T11.way-of-improving',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    drop: { label: 'Eliminate', means: 'To eliminate is to leave a step out altogether.' },
    join: { label: 'Combine', means: 'To combine is to do two steps as one.' },
    move: { label: 'Rearrange', means: 'To rearrange is to change the order, the place or the person, with the same steps.' },
    ease: { label: 'Simplify', means: 'To simplify is to make a step itself easier or shorter.' },
  },
  ask: 'In which way was the method improved?',
  hints: ['Is the step gone, joined with another, in a new order or place, or just easier?'],
  items: [
    item('Bags were weighed on arrival and again at the machine. Now the second weighing is no longer done.', 'drop', 'join', 'One step has gone, and no other step has taken it over.'),
    item('The firm found that nobody read the third copy of the bill. It is no longer printed.', 'drop', 'ease', 'The step had no purpose, so it was left out.'),
    item('Boxes used to be stacked in a corner and fetched again. Now they stay on the belt, and there is no stack.', 'drop', 'move', 'The stacking and fetching have disappeared.'),
    item('Parts now come clean from the supplier, and the washing before assembly has stopped.', 'drop', 'join', 'The firm no longer washes at all.'),
    item('Drilling and tapping are now done by one tool in one stroke.', 'join', 'ease', 'Two operations have become one.'),
    item('The clerk who takes the order now checks the stock in the same phone call.', 'join', 'move', 'Two tasks are done at the same moment by the same person.'),
    item('A bottle is now labelled while it is being filled.', 'join', 'move', 'Two steps go on at the same time as one.'),
    item('The worker who fits the lid now also looks at the seam while turning the pot, so that the tester’s station is not needed.', 'join', 'ease', 'Fitting and checking are done together.'),
    item('Shirts are now ironed after the buttons are sewn on, and not before. The steps are the same.', 'move', 'join', 'Only the order has changed.'),
    item('The saw has been placed next to the store, and the paint shop next to the gate. All operations stay.', 'move', 'drop', 'The place of the work has changed, with the same operations.'),
    item('The skilled fitter only adjusts the engines now. A helper bolts them down, as the fitter did before.', 'move', 'ease', 'The same step goes to another person.'),
    item('Faulty tiles are now sorted out before glazing instead of after it.', 'move', 'join', 'The check comes earlier. Its content is the same.'),
    item('Screws now lie in a sloping tray in front of the worker, who used to dig for them in a deep sack.', 'ease', 'move', 'The same step has become easier.'),
    item('A pedal now closes the clamp that was screwed tight by hand.', 'ease', 'drop', 'The clamp is still closed, but with less effort and time.'),
    item('A template with holes shows where to mark the cloth. Before that, each mark was measured.', 'ease', 'join', 'The marking stays and takes less care.'),
    item('Lighter baskets let the pickers use one hand instead of two.', 'ease', 'drop', 'The picking is the same but tires people less.'),
  ],
});

const methodScenes = sceneTemplate({ id: 'T11.advice-on-method-study', conceptId: 'c2', difficulty: 'complex', scenes: METHOD_SCENES, hints: ['Which step of the study was left out or done too early?'] });

// ---------------------------------------------------------------- c3: symbols and charts

type Symbol = 'do' | 'go' | 'check' | 'wait' | 'keep';
const symbol = classifyTemplate<Symbol>({
  id: 'T11.symbol-of-a-step',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    do: { label: 'Operation (circle)', means: 'An operation changes the thing or gets it ready for the next step.' },
    go: { label: 'Transport (arrow)', means: 'A transport moves the thing from one place to another.' },
    check: { label: 'Inspection (square)', means: 'An inspection checks the quality or the number.' },
    wait: { label: 'Delay (letter D)', means: 'A delay is an unplanned or idle wait before the next step.' },
    keep: { label: 'Storage (triangle)', means: 'In a storage the thing is kept under control, and it needs an order to take it out.' },
  },
  ask: 'The chart follows the thing, not the worker. Which symbol does this step get on a flow process chart?',
  hints: ['Is the thing changed, moved, checked, kept waiting, or kept in store?'],
  items: [
    item('A plank is sawn into four legs.', 'do', 'go', 'The plank is changed.'),
    item('Glue is spread on the back of a label.', 'do', 'check', 'Something is done to the label.'),
    item('A clerk fills in the amount on a cheque.', 'do', 'check', 'The cheque is changed by the entry.'),
    item('Dough is kneaded in a machine for ten minutes.', 'do', 'wait', 'The dough is being changed all the time.'),
    item('A trolley takes the castings from the foundry to the lathe.', 'go', 'do', 'Only the place of the castings changes.'),
    item('The file is carried up to the second floor.', 'go', 'do', 'The file is moved and not altered.'),
    item('Milk flows through a pipe from the tank to the filler.', 'go', 'do', 'The milk changes its place only.'),
    item('A crane lifts the engine across the hall to the test bed.', 'go', 'check', 'The engine is moved. The test comes later.'),
    item('The diameter of a shaft is measured with a gauge.', 'check', 'do', 'A quality is checked, and the shaft stays as it is.'),
    item('The parcels on a pallet are counted against the delivery note.', 'check', 'keep', 'A number is checked.'),
    item('A cook tastes the soup before it is served.', 'check', 'do', 'The quality is checked.'),
    item('The seam of a tent is held against the light to find holes.', 'check', 'do', 'Faults are looked for.'),
    item('The castings lie beside the lathe until the operator is free.', 'wait', 'keep', 'They wait for the next step in the shop, without anybody having put them in store.'),
    item('The file lies in the tray of a clerk who is at lunch.', 'wait', 'keep', 'Nothing happens to the file, and nobody planned it.'),
    item('A lorry stands at the gate because the ramp is taken.', 'wait', 'go', 'The movement has stopped, and the goods wait.'),
    item('Ten coats hang in front of the button machine, as it has just broken down.', 'wait', 'keep', 'The coats wait for a machine.'),
    item('Finished fans are entered in the store ledger and given out only against a slip.', 'keep', 'wait', 'They are kept in a controlled way.'),
    item('Steel sheets lie in the stores until a requisition arrives.', 'keep', 'wait', 'An order is needed to take them out.'),
    item('The signed contract is locked away in the archive.', 'keep', 'go', 'It is kept safe under control.'),
    item('Cheese is entered in the cold store and released by the storekeeper alone.', 'keep', 'wait', 'Taking it out needs a permission.'),
  ],
});

type Chart = 'outline' | 'flow' | 'hands' | 'many' | 'string';
const nameChart = classifyTemplate<Chart>({
  id: 'T11.name-the-chart',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    outline: { label: 'Operation process chart', means: 'This chart shows only the operations and inspections of a product, as a first overview.' },
    flow: { label: 'Flow process chart', means: 'This chart follows one thing or person through all five kinds of steps.' },
    hands: { label: 'Two-handed process chart', means: 'This chart sets the work of the left and the right hand side by side.' },
    many: { label: 'Multiple activity chart', means: 'This chart shows people and machines side by side on one scale of time.' },
    string: { label: 'String diagram', means: 'This is a plan of the floor on which a thread is led along the paths that are walked.' },
  },
  ask: 'Which chart or diagram serves this purpose best?',
  hints: ['What is to be seen: an outline, all steps of one thing, two hands, several workers and machines, or paths?'],
  items: [
    item('The board wants a first picture of how a pump is made: only what is done to its parts, where they join, and where they are checked.', 'outline', 'flow', 'Operations and inspections alone are wanted.'),
    item('For a new lamp, the designer needs an overview of all operations and checks, without transports, waits and stores.', 'outline', 'flow', 'Moves, waits and stores are left out on purpose.'),
    item('It is to be shown in which order the parts of a cycle are made, joined and tested, on half a sheet.', 'outline', 'many', 'An outline of operations and inspections does this.'),
    item('A bank wants to see everything that happens to a loan form, with each move, wait and check.', 'flow', 'outline', 'All kinds of steps of one paper are followed.'),
    item('A block of marble spends 11 days in the works, and only 9 hours are spent on it. Where do the 11 days go?', 'flow', 'many', 'Moves, waits and stores must be on the chart too.'),
    item('The path of a guest from the gate to the room is to be shown with every wait and every check.', 'flow', 'string', 'One person is followed through all steps, not only over the floor.'),
    item('The planner wants the distance and the time of each step in the life of a casting on one sheet.', 'flow', 'string', 'Each step gets a line with symbol, distance and time.'),
    item('At a bench for small circuit boards, one hand mostly holds while the other works.', 'hands', 'many', 'The work of both hands has to be compared.'),
    item('A worker at a table joins eight tiny parts of a watch. The movements of the hands are to be balanced.', 'hands', 'flow', 'Short work at one place is studied by hands.'),
    item('It is to be found out whether a foot pedal could free the left hand of a packer.', 'hands', 'string', 'What the left hand does must be seen beside the right one.'),
    item('One worker looks after two moulding machines. How long does each of the three stand idle in a cycle?', 'many', 'hands', 'Worker and machines belong on one scale of time.'),
    item('A gang of four changes a tyre. The chief wants to see who waits for whom.', 'many', 'flow', 'Several people work side by side, second by second.'),
    item('A crane, a driver and two helpers load a wagon. Their waiting times are to be cut.', 'many', 'string', 'Waiting among several people and a machine shows on a common scale of time.'),
    item('A nurse walks many kilometres a day between beds, store and office. Which paths are used most?', 'string', 'flow', 'The threads on the plan show how often each path is walked.'),
    item('In a warehouse, pickers cross each other’s way all day. The shelves are to be arranged anew.', 'string', 'many', 'The paths have to be seen on a plan of the floor.'),
    item('Two layouts of a kitchen are to be compared by the length of the cook’s walk in an hour.', 'string', 'hands', 'The length of the thread gives the distance walked.'),
  ],
});

// ---------------------------------------------------------------- c4: timing and rating

const TIME_FACTS: Fact[] = [
  fact('A rating above 100 says that the worker was faster than normal.', 'A rating above 100 says that the worker was slower than normal.', 'A quick worker needs less time than others. So the observed time is raised to get normal time.'),
  fact('Normal time is observed time multiplied by the rating.', 'Normal time is observed time divided by the rating.', 'A pace of 120% for 50 seconds is as much work as a normal pace for 60 seconds.'),
  fact('A worker for a time study should be trained in the method and work at a steady pace.', 'A worker for a time study should be the fastest one of the works.', 'The rating can put a small difference in pace right, but a rare talent or a beginner uses other movements.'),
  fact('Work by a machine that runs at a fixed speed is not rated.', 'Work by a machine that runs at a fixed speed is rated like work by hand.', 'The worker cannot make it quicker or slower.'),
  fact('A reading spoilt by an accident is left out of the average, with a note why.', 'A reading spoilt by an accident is set to nil and counted in the average.', 'The accident does not belong to the method. A nil would pull the average down.'),
  fact('An element that comes once in ten units adds a tenth of its time to each unit.', 'An element that comes once in ten units is left out, as it is rare.', 'Fetching a box of ten parts is part of the work, shared by the ten units.'),
  fact('Elements of a job should have clear beginnings and ends, so that they can be timed.', 'Elements of a job should be as long as the job, so that fewer times are noted.', 'A click or a touch marks where one element ends and the next begins.'),
  fact('Work by hand and work by machine are timed as separate elements.', 'Work by hand and work by machine are timed together as one element.', 'Only the part done by hand is rated and carries the full allowance for fatigue.'),
  fact('The worker and the foreman should know that a time study is being made.', 'A time study should be made in secret, so that people work as usual.', 'A hidden watch destroys trust, and the times would be disputed.'),
  fact('Rating rests on the judgement of a trained observer.', 'Rating is read from the stopwatch.', 'The watch gives the time. How the pace compares with normal is judged, so observers practise it.'),
  fact('If the method is changed, the time has to be studied again.', 'If the method is changed, the old standard time stays valid.', 'A standard time belongs to one method, with its tools and conditions.'),
];
const trueTimeStudy = factTemplate({ id: 'T11.true-time-study', conceptId: 'c4', difficulty: 'easy', about: 'time study', facts: TIME_FACTS, hints: ['Would a quick worker need more or less than normal time?'] });
const timingScenes = sceneTemplate({ id: 'T11.advice-on-a-time-study', conceptId: 'c4', difficulty: 'complex', scenes: TIMING_SCENES, hints: ['What belongs to the method at a normal pace, and what does not?'] });

// ---------------------------------------------------------------- c5: allowances

const ALLOWANCE_FACTS: Fact[] = [
  fact('Standard time is normal time plus allowances.', 'Standard time is observed time plus allowances.', 'The observed time is first turned into the time at a normal pace.'),
  fact('An allowance for fatigue gives people time to recover from the strain of the work.', 'An allowance for fatigue pays people for days of illness.', 'Heat, heavy loads and monotony call for rest within the shift.'),
  fact('A long stop because the power has failed is not part of the standard time.', 'A long stop because the power has failed is part of the standard time.', 'Such stops do not belong to the job. They are recorded as idle time.'),
  fact('Heavy work in heat needs a larger allowance than light work in a cool room.', 'Every kind of work needs the same allowance.', 'Rest depends on the strain of the job.'),
  fact('An allowance of 10% of the shift is more than 10% of normal time.', 'An allowance of 10% of the shift is the same as 10% of normal time.', 'If 48 of 480 minutes are rest, 432 minutes of work carry 48 minutes of rest, which is 11.1% of the work.'),
  fact('A small allowance may cover brief and regular delays, such as a word with the foreman.', 'No delay, however brief and regular, may be covered by an allowance.', 'Short delays that belong to the day are met by a contingency allowance of a few per cent.'),
  fact('The output that a standard time asks for is found by dividing working time by standard time.', 'The output that a standard time asks for is found by dividing working time by normal time.', 'Standard time already holds the rest that people take in the shift.'),
  fact('The allowance for personal needs is given to everybody, whatever the work.', 'The allowance for personal needs is given only for heavy work.', 'Drinking and washing are needed in each job.'),
];
const tfAllowances = tfTemplate({ id: 'T11.tf-allowances', conceptId: 'c5', difficulty: 'medium', facts: ALLOWANCE_FACTS, hints: ['Does it belong to the job at a normal pace, with fair rest?'] });

// ---------------------------------------------------------------- c6: how many observations

const NUMBER_FACTS: Fact[] = [
  fact('To halve the error of a study, four times as many observations are needed.', 'To halve the error of a study, twice as many observations are needed.', 'The error falls with the square root of the number: the root of four is two.'),
  fact('The more the readings differ from one another, the more of them are needed.', 'The more the readings differ from one another, the fewer of them are needed.', 'An average of widely spread readings is less certain.'),
  fact('A higher confidence level calls for more observations.', 'A higher confidence level calls for fewer observations.', 'Whoever wants to be surer of the same limits must look more often.'),
  fact('A pilot study gives the first idea of the spread that the formula needs.', 'A pilot study makes the formula for the number of readings needless.', 'The formula needs a mean and a deviation, and these come from a few first readings.'),
  fact('The number that the formula gives is rounded up.', 'The number that the formula gives is rounded down.', 'One observation fewer would miss the limits that were asked for.'),
  fact('If the pilot study has 20 readings and 64 are needed, 44 more have to be taken.', 'If the pilot study has 20 readings and 64 are needed, 64 more have to be taken.', 'The first readings count too, as long as the method has not changed.'),
  fact('In work sampling, a share near 50% needs more observations than one near 10%, for the same error in points.', 'In work sampling, a share near 10% needs more observations than one near 50%, for the same error in points.', 'The product of the share and the rest is largest at 50 × 50.'),
  fact('A limit of ±3 percentage points round a share of 20% means 17% to 23%.', 'A limit of ±3 percentage points round a share of 20% means 19.4% to 20.6%.', 'Points are added to and taken off the share itself. Taking 3% of the 20% instead would give only 0.6 points.'),
  fact('Moments for work sampling have to be picked at random.', 'Moments for work sampling have to be one hour apart, on the hour.', 'With a fixed rhythm, things that happen at certain times are seen too often or never.'),
  fact('Results of work sampling always carry some error of chance.', 'Results of work sampling are free of error if the observer is careful.', 'Only a part of all moments is seen, so the true share can differ a little.'),
];
const trueNumbers = factTemplate({ id: 'T11.true-number-of-observations', conceptId: 'c6', difficulty: 'medium', about: 'the number of observations', facts: NUMBER_FACTS, hints: ['The error falls with the square root of the number.'] });

// ---------------------------------------------------------------- c7: which technique

type Tool = 'watch' | 'sampling' | 'motions' | 'data';
const whichTool = classifyTemplate<Tool>({
  id: 'T11.which-technique',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    watch: { label: 'Time study with a stopwatch', means: 'A stopwatch suits short work that repeats itself and can be seen being done.' },
    sampling: { label: 'Work sampling', means: 'Work sampling suits long or irregular work, and questions about how time is shared out.' },
    motions: { label: 'Predetermined motion times', means: 'Tables of times for basic movements suit work by hand that must be timed before it exists.' },
    data: { label: 'Standard data from earlier studies', means: 'Stored times suit new jobs made up of elements that the firm has timed before.' },
  },
  ask: 'Which technique of work measurement suits this case best?',
  hints: ['Can the job be watched? Does it repeat itself? Has it, or have its parts, been timed before?'],
  items: [
    item('A worker fills jars all day, each in about 40 seconds. A standard time for this job is wanted.', 'watch', 'sampling', 'The job is short, is repeated and can be watched.'),
    item('The stitching of a bag handle takes a minute and is done 400 times a day. The firm wants a time for its wage plan.', 'watch', 'data', 'A short, repeated job can be timed over many cycles.'),
    item('At a brick press that has run for years, the wage plan needs a fair time for the 25-second job.', 'watch', 'motions', 'The work exists and repeats itself every 25 seconds.'),
    item('A packing job of three minutes has got a new method. It is running, and nobody has timed it yet.', 'watch', 'data', 'The new job can be seen, and it repeats itself.'),
    item('What share of their day do 30 maintenance fitters spend on waiting for spare parts?', 'sampling', 'watch', 'Irregular work of many people is best seen at random moments.'),
    item('The head of an office wants to know how much time typing, calls and searching take up in all.', 'sampling', 'watch', 'The question is how the time is shared out.'),
    item('For what part of the month do the 12 cranes of a port stand still?', 'sampling', 'data', 'Glances at random moments give the share for many cranes at once.'),
    item('The storekeepers’ work changes from hour to hour. One observer has a month to find out how busy they are.', 'sampling', 'motions', 'Work without a cycle can be sampled over a long time.'),
    item('A bench for a new plug is still on the drawing board. The time for joining the parts by hand is needed for the price.', 'motions', 'watch', 'Nobody can be watched yet. The movements can be listed and their times looked up.'),
    item('Two ways of putting a chip on a board are to be compared, movement by movement, before either is tried out.', 'motions', 'data', 'Times for reach, grasp and place are read from tables.'),
    item('A firm wants a time without judging the pace of any person. The job is a series of small movements of the hands.', 'motions', 'watch', 'The tables hold times at a normal pace, so nobody has to be rated.'),
    item('Before a line for toy cars is set up, the seconds of each hand movement are to be planned, and nothing like it has been timed.', 'motions', 'data', 'There is neither a job to watch nor a stored time.'),
    item('The firm has timed drilling, turning and polishing a thousand times. A new shaft needs just these, in other lengths.', 'data', 'watch', 'The stored times of the elements are added up.'),
    item('For each order, a printer adds up known times for plates, set-up and 1,000 sheets.', 'data', 'motions', 'The times come from the firm’s own earlier studies.'),
    item('A quotation for a wooden gate is due in an hour. The joinery has stored times for each kind of cut and joint.', 'data', 'sampling', 'Stored times give the answer without a new study.'),
    item('Every curtain is of another size, but the steps are always the same, and their times per metre are on file.', 'data', 'watch', 'The time follows from the size and the times on file.'),
  ],
});

const terms = matchTemplate({
  id: 'T11.terms-and-meanings',
  conceptId: 'c5',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  hints: ['Begin with the pair that you are sure of.'],
  pairs: [
    ['Observed time', 'Average of the good readings of the watch'],
    ['Rating', 'Pace of the worker compared with a normal pace of 100'],
    ['Normal time', 'Observed time × rating'],
    ['Allowance', 'Time added for rest, personal needs and small delays'],
    ['Standard time', 'Normal time plus allowances'],
    ['Element', 'Part of a job with a clear beginning and end'],
    ['Cycle', 'All elements that are needed to make one unit'],
    ['Pilot study', 'A few first readings that show how much the times spread'],
    ['Standard output', 'Working time ÷ standard time of a unit'],
  ],
});

const three = statementsTemplate({
  id: 'T11.three-statements-on-measuring',
  conceptId: 'c7',
  difficulty: 'complex',
  about: 'time study and work sampling',
  facts: [...TIME_FACTS.slice(1, 6), ...ALLOWANCE_FACTS.slice(2, 7), ...NUMBER_FACTS.slice(0, 3), ...NUMBER_FACTS.slice(6)],
  hints: ['Judge each statement by itself. The error of a sample falls with the square root of its size.'],
});

export const wordTemplates: Template[] = [
  ...[nameStudy, trueWorkStudy, stage, improve, methodScenes, symbol, nameChart, trueTimeStudy, timingScenes, trueNumbers, whichTool, terms, three].map((t) => twoMarks(t)),
  tfAllowances,
];
