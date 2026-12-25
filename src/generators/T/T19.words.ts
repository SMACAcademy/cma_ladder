/** T19 word templates: the terms of a line, what balancing can do, and what improves a line. */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
import { twoMarks } from './T19.shared';

type Term = 'cycle' | 'content' | 'order' | 'idle';
const term = classifyTemplate<Term>({
  id: 'T19.name-the-term',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    cycle: { label: 'Cycle time', means: 'Cycle time is the time from one finished unit to the next.' },
    content: { label: 'Work content', means: 'Work content is all the work that one unit needs, from the first task to the last.' },
    order: { label: 'Precedence', means: 'Precedence says which task must be done before another.' },
    idle: { label: 'Idle time', means: 'Idle time is the part of the cycle in which a station has no work.' },
  },
  ask: 'Which term of line balancing is this about?',
  hints: ['Is it a rhythm, a sum of tasks, an order, or time without work?'],
  items: [
    item('Every 50 seconds, one more cooker leaves the line.', 'cycle', 'content', 'This is the rhythm in which finished units come out.'),
    item('The belt moves on after 40 seconds, whether a worker is ready or not.', 'cycle', 'idle', 'The time that each station has for one unit is the cycle time.'),
    item('A shift of 27,000 seconds must bring 450 units, so a unit is due every minute.', 'cycle', 'content', 'Working time divided by output gives the time between two units.'),
    item('No station may be given tasks for more than 72 seconds.', 'cycle', 'content', 'The upper limit for a station is the cycle time.'),
    item('All eleven tasks on one lamp take 260 seconds together.', 'content', 'cycle', 'This is the sum of all tasks on one unit.'),
    item('One skilled worker alone would need four and a half minutes for a whole toy.', 'content', 'cycle', 'All tasks on one unit are meant. The line itself may bring out a toy much more often.'),
    item('The times of all tasks are added up before the number of stations is worked out.', 'content', 'idle', 'The sum of the tasks is what must be shared out among the stations.'),
    item('The seconds needed for cutting, fitting, testing and packing one radio come to 190.', 'content', 'order', 'It is the total of the task times for one unit.'),
    item('The wheel cannot be fitted before the axle is in place.', 'order', 'content', 'One task has to wait for another.'),
    item('Painting comes after welding, but the label may be printed at any moment.', 'order', 'cycle', 'It says which tasks are bound to an order and which are free.'),
    item('In the drawing, an arrow runs from task C to task F.', 'order', 'cycle', 'An arrow shows that C must be done before F.'),
    item('The cover is closed only when both the motor and the switch are inside.', 'order', 'idle', 'One task has two others before it.'),
    item('The third worker has tasks for 52 seconds and then waits for 8 seconds.', 'idle', 'cycle', 'The station has no work for a part of each cycle.'),
    item('At station 2, the hands rest for 5 seconds in every minute.', 'idle', 'cycle', 'This is time paid for in which nothing is done.'),
    item('Four stations together lose 24 seconds on every unit.', 'idle', 'content', 'It is the part of the paid time that the tasks do not fill.'),
    item('The last station is done early and looks on until the next unit comes.', 'idle', 'order', 'Its tasks take less than the cycle.'),
  ],
});

const LINE: Fact[] = [
  fact('Line balancing shares out the tasks so that all stations have nearly the same work.', 'Line balancing shares out the tasks so that all stations have the same number of tasks.', 'What counts is the time of the tasks. One station may have one long task and another four short ones.'),
  fact('The slowest station sets the pace of the whole line.', 'The fastest station sets the pace of the whole line.', 'No unit can leave the line more often than it leaves the slowest station.'),
  fact('A line suits a product that is made in large numbers in the same way.', 'A line suits single pieces made to order.', 'The tasks are fixed for each station, so the product should hardly change.'),
  fact('Tasks that depend on each other must stay in their order along the line.', 'Tasks can be moved freely along the line, as long as the times fit.', 'The unit passes the stations in one direction. What comes first must not lie behind.'),
  fact('Two tasks that do not depend on each other may be done in either order.', 'Two tasks that do not depend on each other must be done at the same station.', 'They may be placed wherever they fit.'),
  fact('A shorter cycle time means a higher output.', 'A shorter cycle time means a lower output.', 'Units leave the line more often.'),
  fact('The cycle time cannot be shorter than the longest task, if each station has one worker.', 'The cycle time can be shorter than the longest task, if the other tasks are short.', 'The longest task needs its full time at one station, and short tasks elsewhere do not help.'),
  fact('One worker who does all tasks alone has no idle time from an uneven line.', 'One worker who does all tasks alone has the most idle time.', 'All work is at one station. But then the cycle is as long as the whole work.'),
  fact('One finished unit leaves a full line in every cycle.', 'One finished unit leaves a full line only when all task times have passed again.', 'All stations work at the same time, each on another unit.'),
  fact('A task may have to wait for more than one other task.', 'A task has to wait for one other task at most.', 'The case of a radio is closed only when both the board and the speaker are inside.'),
  fact('A line can be planned well only if the task times are known and fairly steady.', 'A line can be planned well even if nobody knows the task times.', 'The tasks are shared out by their times. If these change a lot, some stations wait and others fall behind.'),
  fact('One worker on a line repeats a few tasks on every unit.', 'One worker on a line does all tasks on every unit.', 'The unit then moves on to the next station, where the next tasks are done.'),
];
const trueLine = factTemplate({
  id: 'T19.true-about-a-line',
  conceptId: 'c1',
  difficulty: 'easy',
  about: 'an assembly line',
  facts: LINE,
  hints: ['Think of a row of people who pass plates along.'],
});

const MEASURES: Fact[] = [
  fact('The lowest number of stations is the work content divided by the cycle time, rounded up.', 'The lowest number of stations is the work content divided by the cycle time, rounded to the nearest whole number.', 'With 3.2, three stations are not enough. The rest of the work also needs a place.'),
  fact('The real plan may need more stations than the lowest number.', 'The real plan always gets by with the lowest number of stations.', 'Whole tasks and their order may leave gaps that cannot be filled.'),
  fact('Efficiency and balance delay add up to 100%.', 'Efficiency and balance delay are always equal.', 'One is the share of the paid time that is used, the other the share that is lost.'),
  fact('Efficiency is the work content divided by the number of stations times the cycle time.', 'Efficiency is the work content divided by the number of tasks times the cycle time.', 'Paid time is the time at the stations. The number of tasks does not matter.'),
  fact('With the same number of stations, a shorter cycle time raises the efficiency.', 'With the same number of stations, a longer cycle time raises the efficiency.', 'The work is the same, and the paid time for each unit falls.'),
  fact('One more station with the same cycle time lowers the efficiency.', 'One more station with the same cycle time raises the efficiency.', 'The work is the same, but more time is paid for.'),
  fact('A balance delay of nil means that each station is busy for the whole cycle.', 'A balance delay of nil means that each station has just one task.', 'It says that no time is lost, whatever the number of tasks.'),
  fact('Two rules for placing tasks can lead to different plans for the same line.', 'All rules for placing tasks lead to the same plan.', 'The rules only help to find a good plan. None of them assures the best one.'),
  fact('Breaks are taken off the shift before the cycle time is worked out.', 'Breaks are added to the shift before the cycle time is worked out.', 'Only the time in which the line runs can bring output.'),
  fact('If the wanted output rises, the cycle time must fall.', 'If the wanted output rises, the cycle time must rise.', 'The same working time is shared among more units.'),
];
const trueMeasures = factTemplate({
  id: 'T19.true-about-the-measures',
  conceptId: 'c5',
  difficulty: 'medium',
  about: 'the measures of a line',
  facts: MEASURES,
  hints: ['Try the statement on 3 stations, a cycle of 60 seconds and 150 seconds of work.'],
});
const tfMeasures = tfTemplate({ id: 'T19.tf-measures', conceptId: 'c3', difficulty: 'medium', facts: MEASURES, hints: ['Work out a small example with three stations.'] });

const BETTER: Fact[] = [
  fact('A second worker at the slowest station can raise the output of the line.', 'A second worker at the fastest station can raise the output of the line.', 'The output hangs on the slowest station.'),
  fact('A task longer than the cycle time needs two places side by side, or must be split or speeded up.', 'A task longer than the cycle time can be moved to a station with idle time.', 'It does not fit into any station, not even an empty one.'),
  fact('Moving a task from the slowest station to one with idle time can shorten the cycle.', 'Moving a task from the fastest station to the slowest one can shorten the cycle.', 'The cycle follows the station with the most work.'),
  fact('More output than can be sold only fills the store.', 'More output is always better, even if it cannot be sold.', 'The cycle time should follow the demand.'),
  fact('Workers who know several tasks make it easier to balance the line anew.', 'Workers who know just one task make it easier to balance the line anew.', 'When the output changes, tasks move to other stations.'),
  fact('A small gap in each cycle helps the line if task times vary a little.', 'A small gap in each cycle does harm in every case.', 'Without any reserve, each small delay stops the whole line.'),
  fact('Idle time at a station costs wages without any output.', 'Idle time at a station costs nothing, as no material is used.', 'The worker is paid for the full cycle.'),
  fact('If one station breaks down, the whole line soon stops.', 'If one station breaks down, only its own output is lost.', 'The stations after it get no work, and those before it cannot pass theirs on.'),
  fact('Very short tasks that repeat all day can tire people and cause mistakes.', 'Very short tasks that repeat all day keep people fresh and careful.', 'Changing places from time to time helps.'),
  fact('Saving time at a station that is not the slowest leaves the output as it is.', 'Saving time at any station raises the output.', 'It only adds idle time there.'),
];
const threeBetter = statementsTemplate({
  id: 'T19.three-statements-on-improving',
  conceptId: 'c7',
  difficulty: 'complex',
  about: 'improving a line',
  facts: BETTER,
  hints: ['Which station limits the output? Does the change reach it?'],
});

export const wordTemplates: Template[] = [term, trueLine, trueMeasures, tfMeasures, threeBetter].map((t) => twoMarks(t as Template));
