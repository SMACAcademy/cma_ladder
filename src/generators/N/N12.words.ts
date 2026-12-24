/** N12 word templates: how costs behave when a project gets shorter, facts on critical paths and on the two lengths, terms, and scenes in which a manager needs advice. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './N12.shared';

const costs = classifyTemplate({
  id: 'N12.cost-when-a-project-ends-sooner',
  conceptId: 'c7',
  difficulty: 'easy',
  ask: 'The project is made shorter by crashing. What happens to this amount?',
  hints: ['Is the amount caused by doing an activity faster, by the length of the project, by the agreed date, or by none of them?'],
  cats: {
    up: { label: 'It rises', means: 'Costs rise if they are the price of doing an activity faster.' },
    down: { label: 'It falls with every day saved', means: 'Costs fall with every day if they are paid for each day that the project lasts.' },
    date: { label: 'It falls only until the agreed date is met', means: 'Amounts that depend on days after the agreed date end when this date is met.' },
    same: { label: 'It stays as it is', means: 'Amounts stay if they depend neither on speed nor on time.' },
  },
  items: [
    item('Pay of the painters by the square metre, at a higher rate because they now work at night', 'up', 'same', 'The walls are the same, but the night rate is the price of speed.'),
    item('Extra price for windows that the maker puts ahead of other orders', 'up', 'same', 'The firm pays for being served first, so that an activity takes less time.'),
    item('Cost of a second set of moulds, bought so that two floors can be cast at once', 'up', 'down', 'One set would do at normal speed. The second is there for the sake of time.'),
    item('Weekend bonus for a painting team', 'up', 'same', 'Work at weekends is paid better and saves days.'),
    item('Daily hire of the generator that feeds the whole site', 'down', 'same', 'The site needs power until the project ends.'),
    item('Daily rent for the rooms of workers from far away, who stay until the project ends', 'down', 'same', 'The rooms are needed as long as the project lasts.'),
    item('Watch and ward of the whole site, paid by the day', 'down', 'same', 'Guards are paid until the project ends.'),
    item('Interest on a loan that is paid back on the day the project ends', 'down', 'same', 'The loan runs for fewer days.'),
    item('Penalty for each day after the agreed date', 'date', 'down', 'Before the agreed date there is no penalty, so nothing more can be saved.'),
    item('Rent of a hall that must be used for each day by which the new hall is later than agreed', 'date', 'down', 'Once the new hall is ready on the agreed day, this rent does not arise.'),
    item('Payment to tenants for each day that they wait beyond the agreed date', 'date', 'down', 'Tenants are paid for late days only.'),
    item('Daily hire of a crane for one activity, which keeps its normal time', 'same', 'down', 'The crane stays for the days of its own activity, and these are as many as before.'),
    item('Bricks for a wall of a given size', 'same', 'up', 'The wall needs the same bricks at any speed.'),
    item('Pay of the tilers by the square metre, at the usual rate', 'same', 'down', 'The tilers are paid for the floor, and not for the days.'),
  ],
});

const PATHS: readonly Fact[] = [
  fact('When two paths are critical, both must get shorter to win a day.', 'When two paths are critical, it is enough to shorten one of them to win a day.', 'The project ends with the longer of the two, and the uncut path would stay as long as it is.'),
  fact('An activity that lies on all critical paths shortens them all at once.', 'An activity that lies on all critical paths has to be paid for once for each path.', 'It is one piece of work, so its day is bought once.'),
  fact('A shared activity can be the best choice although it is dearer than any other single one.', 'A shared activity is a good choice only if it is the cheapest activity of all.', 'Set its cost against the sum of the separate cuts that would be needed instead.'),
  fact('After each day saved, the critical paths have to be looked for again.', 'The critical paths found at the start stay the only ones.', 'A path that is not cut can catch up and become critical too.'),
  fact('A day on each of two activities of the same path makes this path two days shorter.', 'A day on each of two activities of the same path makes this path one day shorter.', 'If the project ends only one day sooner, a third activity of this path may take back a day that was bought before.'),
  fact('Cutting an activity with float leaves the length of the project as it is.', 'Cutting an activity with float makes the project shorter.', 'It is not on the longest path.'),
  fact('An activity that has reached its crash time cannot take part in the next cut.', 'An activity that has reached its crash time can still take part in the next cut.', 'Another activity of the same path must then be found.'),
  fact('If one critical path has no activity left to cut, the project cannot get shorter.', 'If one critical path has no activity left to cut, the other paths can still make the project shorter.', 'The project is never shorter than its longest path.'),
  fact('With more critical paths, a day saved tends to cost more.', 'With more critical paths, a day saved tends to cost less.', 'More activities must be cut at the same time, and the cheap ones are used up first.'),
  fact('The cheapest cut may consist of three activities.', 'The cheapest cut never consists of more than one activity.', 'Three cheap cuts on three paths can cost less than one dear cut on a shared step.'),
  fact('The number of days that a cut can go on is also limited by the next longest path.', 'The number of days that a cut can go on is limited by the crash time alone.', 'Once that path is critical too, it has to be cut as well.'),
  fact('Two activities one after the other on the same path need not both be cut to win one day.', 'Two activities one after the other on the same path must both be cut to win one day.', 'A path gets a day shorter as soon as any of its activities does.'),
];
const paths = factTemplate({ id: 'N12.true-about-several-critical-paths', conceptId: 'c2', difficulty: 'easy', about: 'shortening a project with several paths', facts: PATHS, hints: ['Picture two teams on two roads to the same place. When does the later one arrive?'] });

const LENGTHS: readonly Fact[] = [
  fact('The cheapest length is often longer than the shortest one.', 'The cheapest length and the shortest one are always the same.', 'The last days are the dearest, and at some point they cost more than they save.'),
  fact('The shortest length can be found by putting every activity on its crash time.', 'The shortest length is the sum of all crash times.', 'It is the longest path that is left at these times. Work on other paths goes on side by side.'),
  fact('To reach the shortest length, some activities can often stay below full speed.', 'To reach the shortest length, every activity must run at full speed.', 'Activities with float at that length have days to give back.'),
  fact('At the shortest length, at least one critical path consists only of activities that cannot be cut further.', 'At the shortest length, no activity in the whole network can be cut further.', 'One such path is enough to stop the project from getting shorter.'),
  fact('If no indirect cost, penalty or bonus depends on time, the normal length is the cheapest.', 'If no indirect cost, penalty or bonus depends on time, the shortest length is the cheapest.', 'Then a day saved costs money and brings none.'),
  fact('A higher indirect cost for each day makes a shorter project more attractive.', 'A higher indirect cost for each day makes a longer project more attractive.', 'Each day saved then brings more.'),
  fact('The cheapest plan for a given length has no day bought on an activity with float left.', 'The cheapest plan for a given length has float on some activities that were shortened.', 'Such a day could be given back, and the project would be no longer.'),
  fact('As a rule, days are given back to the dearest activity with float first.', 'As a rule, days are given back to the cheapest activity with float first.', 'Each day given back saves its cost. Only a step that uses the float of several paths needs a closer look.'),
  fact('After some days are given back, the floats of other activities can shrink.', 'Days given back to one activity never change the float of another.', 'Activities on the same path share their float.'),
  fact('A customer who wants the shortest length should pay at least the extra cost over the cheapest one.', 'A customer who wants the shortest length should pay less, as the work is over sooner.', 'Otherwise the firm bears the price of a hurry that it does not need.'),
  fact('An activity on the critical path of the normal plan can still be critical at the shortest length.', 'An activity on the critical path of the normal plan always has float at the shortest length.', 'Its path is cut a day at a time, and often it is still one of the longest at the end.'),
  fact('A firm may stop between the cheapest and the shortest length to meet a promised date.', 'A firm must choose either the cheapest or the shortest length.', 'Every whole number of days in between can be had, at a price.'),
];
const lengths = factTemplate({ id: 'N12.true-about-cheapest-and-shortest', conceptId: 'c4', difficulty: 'easy', about: 'the cheapest and the shortest length of a project', facts: LENGTHS, hints: ['What does the last day cost, and what does it bring?'] });

const BACK: readonly Fact[] = [
  fact('Work from full speed backwards starts with the length that all crash times give.', 'Work from full speed backwards starts with the length that all normal times give.', 'This length is found at once, and it is kept while days are given back.'),
  fact('A day can go back only to an activity that has float.', 'A day can go back only to an activity without float.', 'Without float, a slower activity would delay the end.'),
  fact('An activity can take back no more days than were bought for it.', 'An activity can take back as many days as it has float, however few were bought.', 'At its normal time, it costs no extra, and nothing more can be saved.'),
  fact('The least cost for the shortest length is the same, whether it is looked for forwards or backwards.', 'The least cost for the shortest length is lower if it is looked for backwards.', 'There is one least cost for each length. The two ways are a check on each other.'),
  fact('To go on from the shortest length to a longer one, take the cut that saves the most when it is given up.', 'To go on from the shortest length to a longer one, give up the cut that saves the least.', 'The dearest day should be the first to go.'),
  fact('To let the project take a day more, each critical path may get a day longer.', 'To let the project take a day more, only one critical path may get a day longer.', 'All of them can use the later end, and each day given back saves money.'),
  fact('Working backwards is quick if the firm wants a length near the shortest one.', 'Working backwards is quick if the firm wants a length near the normal one.', 'Then only a few days have to be given back.'),
  fact('Crashing everything and stopping there usually wastes money.', 'Crashing everything and stopping there is the cheapest way to the shortest length.', 'Days bought on paths with float bring nothing.'),
  fact('After each day given back, the floats must be worked out again.', 'The floats found at full speed hold until the last day is given back.', 'Activities on the same path use the same float.'),
  fact('An activity on every path has no float, so it keeps its crash time at the shortest length.', 'An activity on every path is the first to get days back at the shortest length.', 'A slower step on every path makes the longest path longer.'),
  fact('It is worth giving up the last day if it costs more than a day of the project does.', 'It is worth giving up the last day only if the penalty is higher than its cost.', 'What a day costs and what it saves are compared, just as on the way down.'),
  fact('Two activities with float on the same path may not both take back the whole float.', 'Two activities with float on the same path may both take back the whole float.', 'Together they would use it twice and delay the end.'),
];
const back = statementsTemplate({ id: 'N12.three-statements-on-the-way-back', conceptId: 'c5', difficulty: 'complex', about: 'finding a plan by starting from full speed', facts: BACK, hints: ['Start with a project in which every activity runs at full speed. What may slow down?'] });

const tf = tfTemplate({
  id: 'N12.tf-time-and-money',
  conceptId: 'c3',
  difficulty: 'medium',
  hints: ['Compare what the next day costs with what it brings.'],
  facts: [
    fact('While a project is late, a day saved brings the indirect cost and the penalty of a day.', 'While a project is late, a day saved brings only the penalty of a day.', 'Both are paid for each of these days.'),
    fact('A bonus for each early day raises the value of days before the agreed date.', 'A bonus for each early day raises the value of days after the agreed date.', 'It is paid only for days by which the project ends early.'),
    fact('A penalty lost and a bonus missed count alike when a day is weighed.', 'A penalty counts when a day is weighed, but a bonus missed does not.', 'In both cases, the firm is worse off by the amount.'),
    fact('If every day saved brings the same, the project is cheapest where the next day would cost more than that.', 'If every day saved brings the same, the project is cheapest where the extra direct cost is lowest.', 'The extra direct cost is lowest at normal speed, but the indirect cost is highest there.'),
    fact('A fixed penalty can make it worth saving several dear days at once.', 'With a fixed penalty, each day must pay for itself.', 'The penalty falls away only when the date is met, so all days up to it are weighed together.'),
    fact('The value of a day saved can fall when the agreed date is reached.', 'The value of a day saved is the same at any length.', 'From then on, no penalty is saved any more.'),
    fact('The direct cost at normal speed has no part in the choice of the length.', 'The higher the direct cost at normal speed, the more days should be saved.', 'It has to be paid at any length.'),
    fact('If each day saved costs more than it brings, the normal length is the best.', 'If each day saved costs more than it brings, the shortest length is the best.', 'Then crashing raises the total cost from the first day on.'),
    fact('In the usual drawing, the total cost first falls and then rises as the project gets shorter.', 'In the usual drawing, the total cost falls all the way as the project gets shorter.', 'The first days are cheap, and the last ones dear. The curve has the shape of a U.'),
    fact('A bonus from the client can move the cheapest length to an earlier date.', 'A bonus from the client leaves the cheapest length where it is.', 'With the bonus, days that were too dear before can be worth their cost.'),
    fact('Two lengths can have the same lowest total cost.', 'Only one length can ever have the lowest total cost.', 'This is so when a day costs just what it brings.'),
    fact('Rent for the site office belongs to the indirect cost if it is paid for each day of the project.', 'Rent for the site office belongs to the direct cost of the last activity.', 'It goes on for as long as the project lasts, whatever is being done.'),
  ],
});

const terms = matchTemplate({
  id: 'N12.match-terms',
  conceptId: 'c7',
  difficulty: 'medium',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  hints: ['Some terms belong to one activity, and some to the whole project.'],
  pairs: [
    ['Cost slope', 'Extra cost of one day saved on an activity'],
    ['Crash time', 'Shortest time in which an activity can be done'],
    ['Crash cost', 'Cost of an activity at full speed'],
    ['Normal cost', 'Cost of an activity without any hurry'],
    ['Direct cost', 'Cost that belongs to single activities and rises with speed'],
    ['Indirect cost', 'Cost that goes on for each day of the whole project'],
    ['Optimum duration', 'Length with the lowest total cost'],
    ['Shortest length', 'Longest path when all activities run at full speed'],
    ['Bonus', 'Payment by the client for an early end'],
    ['Penalty', 'Payment by the firm for a late end'],
    ['Parallel crashing', 'Cutting several critical paths by a day each'],
  ],
});

const scene = (stem: string, correct: string, wrong: Scene['wrong'], why: string): Scene => ({ stem, correct, wrong, why });
const board = sceneTemplate({
  id: 'N12.advice-to-a-hurried-manager',
  conceptId: 'c6',
  difficulty: 'complex',
  hints: ['Which paths are critical, what does the next day cost, and what does it bring?'],
  scenes: [
    scene('Two paths of a bridge project are critical. The manager pays for a faster crew on one of them, and the end does not move. What should the manager have done?', 'Cut the other critical path by the same days as well', [err('Hired an even faster crew for the same path', 'Put more money on the path that is already cut.', 'The other critical path still sets the end.', true), err('Waited, as the end moves only after some weeks', 'Hoped for an effect that cannot come.', 'The end depends on the longest path, and this path is unchanged.'), err('Cut an activity with a lot of float instead', 'Chose an activity that is not critical.', 'Float means that this activity does not hold up the end.')], 'With two critical paths, a day is won only if both get shorter. A step that both share would do as well.'),
    scene('A shed can be finished in 40 days at the lowest total cost, or in 33 days at the most. Finishing in 33 days costs ₹ 90,000 more. The client asks for 33 days and offers ₹ 60,000 on top of the price. What should the builder answer?', 'Ask for more than ₹ 90,000, or stay with 40 days', [err('Accept, as the site is free seven days sooner', 'Took free days for money.', 'The figures already hold what a day brings. ₹ 30,000 would be lost.', true), err('Accept, as ₹ 60,000 comes on top of the price', 'Looked at the extra income only.', 'It is lower than the extra cost of ₹ 90,000.'), err('Refuse any end before day 40, as it costs more', 'Refused without a price.', 'For enough money, a shorter project is good business.')], 'The hurry is the client’s wish, so its extra cost sets the lowest price for it.'),
    scene('A supplier would deliver a turbine 6 days sooner for ₹ 50,000. Waiting for it is critical, but a second path is only 2 days shorter. A day less saves ₹ 15,000. Is the offer good?', 'No, for only 2 days count, and they save ₹ 30,000', [err('Yes, for 6 days count, and they save ₹ 90,000', 'Counted all days bought.', 'After 2 days, the second path is the longest.', true), err('No, for critical activities should be left alone', 'Turned a rule around.', 'Only critical activities can make the project shorter.'), err('Yes, for 4 days count, and they save ₹ 60,000', 'Counted the days that are lost.', '6 − 2 = 4 days bring nothing.')], 'A lump sum pays for all 6 days, but the project uses only 2 of them.'),
    scene('The indirect cost of a fair is ₹ 8,000 a day. The planner has shortened the project until the last day cost ₹ 7,500. The next one would cost ₹ 9,000. The director says: “Go on, we have money left.” What is the right reply?', 'Stop, as the next day costs ₹ 1,000 more than it saves', [err('Go on, as long as the budget is not used up', 'Took a budget for a reason to spend.', 'Money left over is worth more than a day that costs too much.', true), err('Go back a day, as ₹ 7,500 is close to ₹ 8,000', 'Gave up a day that pays.', 'That day saved ₹ 500 more than it cost.'), err('Go on, as a shorter fair project is always better', 'Took the shortest length for the best one.', 'Each further day raises the total cost.')], 'A day is worth saving only while it costs less than what it brings.'),
    scene('To meet a date, a site office put all 12 activities on full speed. The project now ends at the shortest possible length. The accountant wants to save money and keep this end. What should be looked for?', 'Activities on full speed that have float now', [err('Activities on the critical paths with a high cost', 'Wanted to slow down critical activities.', 'Any day given back there makes the project longer.', true), err('Activities with the lowest cost for a day saved', 'Began with the wrong end of the list.', 'If two activities have float, the dearer one saves more.'), err('Activities that were never on full speed at all', 'Looked where nothing was spent.', 'Only days that were bought can be given back.')], 'Days bought on paths that are not the longest have no effect. They go back, the dearest first.'),
    scene('A contractor pays a fixed penalty of ₹ 80,000 if a hall is not ready by day 50. It would be ready on day 53. The next three days cost ₹ 20,000, ₹ 25,000 and ₹ 30,000. There is no other cost of time. What is best?', 'Save all three days, for ₹ 75,000', [err('Save no day, as each would bring nothing by itself', 'Weighed each day alone.', 'The penalty falls away when all three are saved, and then ₹ 5,000 is gained.', true), err('Save one day, as it is the cheapest one', 'Bought a day without any effect.', 'On day 52, the full penalty is still due.'), err('Save two days, for ₹ 45,000', 'Stopped before the date is met.', 'On day 51, the full penalty is due on top.')], 'A fixed penalty is saved only by meeting the date. So the whole price of three days is set against ₹ 80,000.'),
    scene('A road project has one critical path. The planner cuts its cheapest activity by 5 days at once, as its limit allows. Afterwards, the project is only 3 days shorter. What went wrong?', 'Another path became the longest after 3 days', [err('The activity was not critical at the beginning', 'Doubted the start.', 'Then the project would not have become shorter at all.', true), err('The activity could be cut by 3 days at the most', 'Blamed the crash time.', 'Its limit allows 5 days.'), err('The cheapest activity was the wrong one to begin with', 'Doubted the rule.', 'With one critical path, the cheapest activity on it comes first. It was cut too far.')], 'Look at all paths before each cut. The distance to the next longest path is a limit, too.'),
    scene('Activity B can be cut for ₹ 4,000 a day, C for ₹ 5,000 and F for ₹ 8,000. B lies on one critical path, C on the other, and F on both. Which cut should the manager choose for the next day?', 'F alone, for ₹ 8,000', [err('B alone, for ₹ 4,000', 'Took the cheapest activity of all.', 'The path with C would stay as long as it is.', true), err('B and C together, for ₹ 9,000', 'Did not compare with the shared step.', 'It works, but it costs ₹ 1,000 more.'), err('All three, for ₹ 17,000', 'Cut more than is needed.', 'One cut on each path is enough.')], 'F takes a day off both paths at once, and it is cheaper than the two separate cuts.'),
    scene('Extra workers could halve the time of an activity. The manager counts on them, but the room is too small for more than one team. What does this mean for the plan?', 'The crash time is longer than the manager thinks', [err('The normal time is shorter than the manager thinks', 'Changed the wrong figure.', 'At normal speed, one team works in the room, and nothing changes.', true), err('The cost of a day saved is lower than planned', 'Took a limit for a saving.', 'If a day can be saved at all, it needs a different and perhaps dearer way.'), err('The activity must be taken off the critical path', 'Took paths for a matter of choice.', 'A path is critical because of its length.')], 'Money cannot buy every day. Space, drying times and the law set limits to speed.'),
    scene('A firm has two offers for the same critical week: overtime at ₹ 6,000 a day for as many days as it likes, or a crane for ₹ 25,000 that saves 5 days in any case. A second path is 3 days shorter. A day less saves ₹ 9,000. Which is best?', 'Overtime for 3 days, for a gain of ₹ 9,000', [err('The crane, for a gain of ₹ 20,000', 'Counted all five days of the crane.', 'Only 3 days count. ₹ 27,000 − ₹ 25,000 leaves ₹ 2,000.', true), err('Overtime for 5 days, for a gain of ₹ 15,000', 'Went beyond the second path.', 'Days 4 and 5 bring nothing, but they would cost ₹ 12,000.'), err('Neither, as a second path is close behind', 'Gave up too early.', 'The first 3 days still pay.')], '3 × (₹ 9,000 − ₹ 6,000) = ₹ 9,000. The crane costs less for each day saved, but two of its days have no effect.'),
    scene('A client offers a bonus of ₹ 10,000 for each day before day 60. The project is planned for day 60. Indirect cost is ₹ 6,000 a day, and the next day costs ₹ 14,000 to save. What should the firm do?', 'Save the day, for a gain of ₹ 2,000', [err('Leave it, as ₹ 14,000 is more than the bonus', 'Left out the indirect cost.', 'The day brings ₹ 10,000 and ₹ 6,000 together.', true), err('Leave it, as the agreed date is met already', 'Took the agreed date for the best one.', 'With a bonus, earlier days have a value.'), err('Save the day, for a gain of ₹ 16,000', 'Left out the cost of the day.', '₹ 14,000 has to be paid for it.')], 'The day brings ₹ 16,000 in all and costs ₹ 14,000.'),
    scene('Halfway through a project, the firm learns that its site office costs twice as much for each day as planned. The remaining work can still be crashed. What follows?', 'More days may be worth saving than were planned', [err('Fewer days may be worth saving than were planned', 'Turned the effect around.', 'A day saved now brings more than before.', true), err('Nothing changes, as the critical path is the same', 'Looked at time only.', 'The best length depends on what a day costs.'), err('The project should now run at its shortest length', 'Went from more to most.', 'The last days may still cost more than they bring.')], 'The best length lies where the next day costs more than it brings. With a higher indirect cost, this point moves to a shorter project.'),
  ],
});

export const wordTemplates: readonly Template[] = [costs, paths, lengths, tf, terms, back, board].map((t) => twoMarks(t as Template));
