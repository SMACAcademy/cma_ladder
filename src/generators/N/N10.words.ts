/** N10 word templates: faults in a drawing by their names, what the four floats allow, CPM beside PERT, and scenes from project offices. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './N10.shared';

const faults = classifyTemplate({
  id: 'N10.fault-by-its-name',
  conceptId: 'c7',
  difficulty: 'easy',
  ask: 'Activities are drawn as arrows. Which fault does the drawing have?',
  hints: ['Follow the arrows from the first event to the last. Does each lead on, does one lead back, and does each dummy tell something new?'],
  cats: {
    dangling: { label: 'Dangling', means: 'Dangling means that an activity ends at an event from which nothing leads on to the end of the project.' },
    loop: { label: 'Looping', means: 'Looping means that arrows run in a ring, so that work waits for itself.' },
    redundant: { label: 'Redundancy', means: 'Redundancy means a dummy that tells nothing new.' },
    twins: { label: 'Two activities with the same two events', means: 'Two activities with the same start event and the same end event cannot be told apart by their numbers.' },
  },
  items: [
    item('The project ends at event 9. The arrow of the activity “print the manual” ends at event 6, and no arrow leaves event 6.', 'dangling', 'redundant', 'The manual is finished, but the drawing does not say that the project needs it.'),
    item('Arrows run from event 3 to 4, from 4 to 6 and from 6 back to 3.', 'loop', 'dangling', 'The activity from 3 to 4 would have to wait for the one from 6 to 3, and this one for the other two.'),
    item('Only activity G ends at event 5. A dummy leads from event 5 to event 7, and activity H is the only one that leaves event 7. Nothing else touches the two events.', 'redundant', 'dangling', 'H could leave from event 5 at once. The dummy adds nothing.'),
    item('“Lay cables” and “lay pipes” both run from event 2 to event 5.', 'twins', 'redundant', 'Activity 2–5 would then mean two pieces of work. One of them needs an event of its own and a dummy.'),
    item('The last event is number 11. The tests of the lift end at event 8. There is no arrow and no dummy from 8 to a later event.', 'dangling', 'loop', 'The tests must lead on, for example by a dummy, to the event that waits for them.'),
    item('“Check the drawing” leads from event 5 to event 6, and “correct the drawing” from event 6 back to event 5.', 'loop', 'twins', 'Work that is done again must be drawn as new work: check, correct, check again.'),
    item('Activity K waits for A and B, which both end at event 4. A dummy also runs from the end of A’s own predecessor to event 4.', 'redundant', 'twins', 'The predecessor of A is finished whenever A is finished. The dummy repeats what A already tells.'),
    item('Two suppliers deliver at the same time. Both deliveries are drawn as arrows from event 1 to event 3, one above the other.', 'twins', 'loop', 'In a list by event numbers, both would be called 1–3.'),
    item('Training of the staff ends at event 7. The opening of the shop, event 10, is reached by other arrows only. From event 7, nothing goes on.', 'dangling', 'twins', 'The shop needs trained staff, so an arrow or a dummy must lead from event 7 to the opening.'),
    item('The concrete waits for the steel, the steel for the payment, and the payment for the concrete. Each is an arrow that begins where the one before it ends.', 'loop', 'redundant', 'None of the three could ever begin. The conditions themselves must be looked at.'),
    item('Event 3 leads to event 4 by a dummy, event 4 to event 5 by a second dummy, and event 3 to event 5 by a third one.', 'redundant', 'loop', 'The first two dummies already pass on the condition from event 3 to event 5.'),
    item('Painting and wiring begin when the plaster is dry. The lamps are hung when both are finished. In the drawing, painting and wiring are two arrows from event 6 to event 8.', 'twins', 'dangling', 'The logic is right, but the names are not: both are activity 6–8. A dummy sets them apart.'),
    item('Activity C follows A alone. Still, the drawing has a dummy between the end of A and the start of C, and no other arrow at either event.', 'redundant', 'dangling', 'C can start from the event at which A ends.'),
  ],
});

const RULES: Fact[] = [
  fact('A redundant dummy leaves the times as they are but still counts as an error of drawing.', 'A redundant dummy makes the project longer.', 'A dummy has no time. The fault is that it shows a condition which the drawing holds already.'),
  fact('The number of dummies depends on how the conditions overlap.', 'The number of dummies depends on how many activities there are.', 'A long list may need none, and a list of four activities may need two.'),
  fact('CPM works with one fixed time for each activity.', 'CPM works with three estimates for each activity.', 'Three estimates belong to PERT, which is meant for work whose times are uncertain.'),
  fact('PERT is said to be built round events, and CPM round activities.', 'PERT is said to be built round activities, and CPM round events.', 'PERT asks how likely an event is reached by a date. CPM plans the work itself, with its time and cost.'),
  fact('An event can be a merge event and a burst event at once.', 'An event is either a merge event or a burst event, but never both.', 'Several arrows may come in and several may go out at the same circle.'),
  fact('If the client allows five days more than the plan needs, each total float grows by five days.', 'If the client allows five days more than the plan needs, only the critical path gets float.', 'The latest time of the last event moves by five days, and all latest times before it move with it.'),
  fact('Networks suit work that is done once, with a start and an end.', 'Networks suit goods that are made every day in the same way.', 'A project is a single piece of work. For steady output, other tools such as line balancing are used.'),
  fact('Concurrent activities may differ in length.', 'Concurrent activities always start and end together.', 'They can go on at the same time, and no more than that is meant.'),
  fact('A plain network takes for granted that people and machines are there when they are needed.', 'A plain network shows by itself whether there are enough people and machines.', 'The network knows only the order and the times of the work. The need for people has to be added up day by day.'),
  fact('With too few people, a project can take longer than its critical path.', 'With too few people, a project still takes just as long as its critical path.', 'Work that could go on side by side must then be done one after another, even if it is critical.'),
  fact('An event with negative slack shows that a wanted date cannot be kept by the plan.', 'An event with negative slack shows that the events are numbered wrongly.', 'Counted back from the wanted date, its latest time comes before its earliest time.'),
  fact('A drawing with boxes for the activities needs no dummies.', 'A drawing with boxes for the activities needs more dummies than one with arrows.', 'Each line between two boxes is a condition by itself, so nothing has to be passed on by an empty arrow.'),
];
const rules = factTemplate({ id: 'N10.true-about-networks', conceptId: 'c7', difficulty: 'easy', about: 'networks of projects', facts: RULES, hints: ['Think of an example with three or four activities.'] });

const FLOATS: Fact[] = [
  fact('Interfering float is the same as the slack of the head event.', 'Interfering float is the same as the slack of the tail event.', 'Total float reaches to the latest time of the head event, and free float to its earliest time. What lies between is the slack of that event.'),
  fact('An activity can have total float but no free float.', 'An activity with total float always has free float too.', 'This happens when the next activity could start just when this one ends, and has time to spare itself.'),
  fact('Free float used by one activity takes nothing away from later work.', 'Free float used by one activity shortens the float of later work.', 'Later work can still start at its earliest time. That is how free float is defined.'),
  fact('Total float used early on a path is lost for the rest of the path.', 'Each activity on a path can use its total float in full.', 'The activities of a path share the time that the path has to spare.'),
  fact('Independent float is safe whatever earlier work does within its limits.', 'Independent float is lost as soon as earlier work is late at all.', 'It is counted from the latest time of the tail event, so a delay before it, within the plan, is already allowed for.'),
  fact('Independent float is never above free float.', 'Independent float is often above free float.', 'Both end at the earliest time of the head event, but independent float begins later or at the same time.'),
  fact('A negative total float says that the wanted date is too early for the plan.', 'A negative total float says that an activity can be left out.', 'The path needs more time than there is until the date. That much has to be saved on it.'),
  fact('An activity whose end events both lie on the critical path can still have float.', 'An activity whose end events both lie on the critical path is always critical.', 'It may be a short way beside a longer one between the same two events.'),
  fact('If both end events of an activity have no slack, all its floats but the interfering one are equal.', 'If both end events of an activity have no slack, it has no float at all.', 'Without slack, earliest and latest times agree, so every window has the same length. The work may still be shorter than this window.'),
  fact('Delaying work by its free float can flatten the need for people without harm to later work.', 'Delaying work by its total float never touches later work.', 'Up to the free float, later work keeps its earliest start. Beyond it, later work has to move.'),
  fact('The total float of an activity can never be smaller than its free float.', 'The total float of an activity can be smaller than its free float.', 'Both count from the earliest start. Total float runs to the latest time of the head event, and free float only to its earliest time.'),
  fact('A free float of 0 does not make an activity critical.', 'An activity with a free float of 0 is always critical.', 'Critical work has no total float. Work without free float may still have time that it shares with later work.'),
];
const floatRules = statementsTemplate({ id: 'N10.three-statements-on-floats', conceptId: 'c3', difficulty: 'complex', about: 'floats', facts: FLOATS, hints: ['Draw a window with an earliest and a latest time at both ends.'] });

const LIMITS: Fact[] = [
  fact('Smoothing within the float keeps the end of the project.', 'Smoothing within the float makes the project longer.', 'Only work with float is moved, and only as far as the float goes.'),
  fact('If the number of workers is fixed, even critical work may have to wait.', 'If the number of workers is fixed, critical work never has to wait.', 'If float is not enough to bring the need down, something else must give way: the end date.'),
  fact('Moving work to other days does not change the number of worker-days.', 'Moving work to other days lowers the number of worker-days.', 'The work itself stays the same. Only the days on which it falls change.'),
  fact('Two activities that need the same machine cannot overlap, even if the network allows it.', 'Two activities may overlap whenever the network has no arrow between them.', 'The network shows technical order only. A single machine adds an order of its own.'),
  fact('With one machine for two activities, the plan should be worked out for both orders.', 'With one machine for two activities, the shorter one should always go first.', 'What matters is the length of the paths that follow each of them.'),
  fact('When work is moved from its earliest to its latest start, it has no float left.', 'When work is moved from its earliest to its latest start, its float grows.', 'The whole float has been used, and from then on any delay moves the end.'),
  fact('An early start of all work gives the most safety against delays.', 'A late start of all work gives the most safety against delays.', 'With early starts, the float is still there when something goes wrong. Late starts spend money later but use the float up.'),
  fact('A plan with every activity at its latest start makes all work critical.', 'A plan with every activity at its latest start leaves the floats as they were.', 'Nothing can be late any more without moving the end.'),
  fact('A team as large as the busiest day needs is partly idle on the other days.', 'A team as large as the busiest day needs is busy on all days.', 'The need rises and falls from day to day. Only a flat need keeps a steady team at work all the time.'),
  fact('A second machine can shorten a project even if the network stays as it was.', 'A second machine cannot shorten a project if the network stays as it was.', 'With one machine, work may have to queue. The second one takes this wait away, down to the length of the critical path.'),
  fact('With levelling to a fixed team, the end of the project may move.', 'With levelling to a fixed team, the end of the project never moves.', 'The number of people is given, and the dates have to follow. Smoothing keeps the end and lets the number of people follow.'),
  fact('Work off the critical path is the first to be moved when people are short.', 'Work on the critical path is the first to be moved when people are short.', 'Work with float can wait without moving the end, as long as the float lasts.'),
];
const limits = tfTemplate({ id: 'N10.tf-people-and-machines', conceptId: 'c6', difficulty: 'medium', facts: LIMITS, hints: ['What does the network know, and what does it not know?'] });

const terms = matchTemplate({
  id: 'N10.match-terms',
  conceptId: 'c7',
  difficulty: 'medium',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  hints: ['Tail is where an arrow begins, and head is where it ends.'],
  pairs: [
    ['Merge event', 'Two or more activities end here'],
    ['Burst event', 'Two or more activities begin here'],
    ['Tail event', 'The event from which an activity starts'],
    ['Head event', 'The event at which an activity ends'],
    ['Dummy', 'An arrow without time that passes on a condition'],
    ['Concurrent activities', 'Work that can go on at the same time'],
    ['Forward pass', 'Gives the earliest times of the events'],
    ['Backward pass', 'Gives the latest times of the events'],
    ['Smoothing', 'Moves work within its float to flatten the need for people'],
    ['Negative float', 'Time that a path must save to keep a wanted date'],
  ],
});

const SCENES: Scene[] = [
  {
    stem: 'At a bridge site, activity F has a total float of 6 days and a free float of 0. Its foreman wants to lend the team to another site for 3 days. What should the project manager do?',
    correct: 'Allow it after telling the team that comes next',
    why: 'Three days are within the total float, so the end is safe. But the free float is 0, so the next activity starts three days later and its team must know.',
    wrong: [err('Allow it without telling anybody', 'Took the total float for a private reserve.', 'With no free float, every day of delay moves the next activity.', true), err('Refuse it, since the free float is 0', 'Took free float for the limit of the project.', 'The end of the project is safe for a delay of up to 6 days.'), err('Refuse it, since F is critical', 'Took work without free float for critical work.', 'Critical work has no total float. F has 6 days.')],
  },
  {
    stem: 'Two foremen work on the same path. Each reads “total float 5 days” in the plan, and each takes 4 days more. What happens?',
    correct: 'The project ends 3 days late',
    why: 'The 5 days belong to the path and not to each activity. Together, the two use 8 days, and 8 − 5 = 3.',
    wrong: [err('The project ends on time', 'Let each foreman use the whole float.', 'The second foreman finds only 1 day of the 5 left.', true), err('The project ends 4 days late', 'Took the second delay in full.', 'One day of float was still there for it.'), err('The project ends 8 days late', 'Forgot the float.', 'The path had 5 days to spare.')],
  },
  {
    stem: 'A review shows that all activities off the critical path are ahead of the plan, and one critical activity is 4 days late. The site engineer reports: “On the whole, we are ahead.” What is right?',
    correct: 'The end of the project is 4 days later unless critical work is made up',
    why: 'Work off the critical path only gets more float by being early. The end follows the longest path.',
    wrong: [err('The gains elsewhere make up for the 4 days', 'Added up gains and losses of different paths.', 'Time gained on one path does not shorten another.', true), err('Nobody can say anything before the project ends', 'Gave up on the network.', 'The longest path through the open work gives the new end at once.'), err('The critical activity has to be started again', 'Took a delay for a fault in the work.', 'It is late but not wrong.')],
  },
  {
    stem: 'A planner moves activity K, which has a free float of 4 days, to start 4 days later, so that fewer electricians are needed in week 2. A week later, K takes 2 days longer than planned. What is the result?',
    correct: 'Later work now has to move',
    why: 'The free float was used up by the late start. Any further delay of K reaches the work that comes after it.',
    wrong: [err('Nothing, since K has 4 days of free float', 'Counted the same float twice.', 'The planner has already spent it on the later start.', true), err('More electricians were needed in week 2', 'Mixed up two effects.', 'The later start did bring the need in week 2 down.'), err('K is taken off the plan', 'Took a delay for a reason to drop the work.', 'K is still needed.')],
  },
  {
    stem: 'A hall can be ready in 40 days by the network. Painting and floor polishing are drawn side by side, but both need the empty hall for themselves. The planner did not say so. What is wrong with the 40 days?',
    correct: 'They may be too few, as the two cannot go on together',
    why: 'The empty hall is like a single machine. One of the two has to wait for the other, and if float does not cover this, the end moves.',
    wrong: [err('Nothing, since no arrow joins the two', 'Trusted the drawing more than the site.', 'The arrow is missing. The network shows only the conditions it was told.', true), err('They are too many, as one of the two is a dummy', 'Took real work for a dummy.', 'Both take time and people.'), err('They hold only if both have the same length', 'Looked at the times of the two alone.', 'Even with equal lengths, they cannot share the hall.')],
  },
  {
    stem: 'The network of a new school shows the end on day 90. The state wants to open it on day 84. A clerk works back from day 84 and finds total floats of −6 on one path and +2 on the others. What do these figures say?',
    correct: 'One path must be made 6 days shorter',
    why: 'Counted from the wanted date, the longest path lacks 6 days. The others still have 2 days to spare.',
    wrong: [err('The clerk has made a mistake, as float cannot be negative', 'Took negative float for an error.', 'It appears whenever the wanted date is earlier than the plan allows.', true), err('All paths must be made 6 days shorter', 'Asked the same of every path.', 'The other paths still have 2 days to spare for day 84.'), err('The date can be kept, as +2 and −6 are both small', 'Did not read the sign.', 'By the plan as it stands, the school opens on day 90.')],
  },
  {
    stem: 'For safety, the owner of a boatyard wants every activity to start as late as it can: “Then we pay later and lose nothing.” What is the main objection?',
    correct: 'Every activity becomes critical',
    why: 'At its latest start, an activity has no float left. The first small delay anywhere moves the end. Paying later is a real gain, but it is bought with risk.',
    wrong: [err('The project becomes longer', 'Took late starts for a longer plan.', 'With latest starts, the planned end is still the same.', true), err('The critical path becomes shorter', 'Mixed up float and length.', 'The times of the work do not change.'), err('The work costs more material', 'Named a cost that does not follow.', 'The amount of material does not depend on the starting day.')],
  },
  {
    stem: 'In the network of a film set, a trainee finds that the critical path runs through a dummy and wants to redraw it: “Critical work cannot be a dummy.” What is the best answer?',
    correct: 'The path is right, as a dummy may be a part of it',
    why: 'The dummy tells that one activity waits for another. If this condition lies on the longest path, it belongs to it. It adds no time.',
    wrong: [err('The dummy must be left out of the drawing', 'Changed the logic to please the eye.', 'Then an activity would no longer wait for work it needs.', true), err('The next longest path is the critical one', 'Passed over the longest path.', 'The project cannot end before its longest path is finished.'), err('The dummy must be given a time of one day', 'Gave time to a dummy.', 'A dummy is a condition and no work.')],
  },
  {
    stem: 'Activity M of a cold store has a total, a free and an independent float of 3 days each. The team before M is often late, but always within its float. The manager asks how safe M is. What is right?',
    correct: 'M can lose 3 days even if the team before uses all its float',
    why: 'That is just what independent float says: it counts from the latest time at which the work before may end.',
    wrong: [err('M can lose 3 days only if the team before is on time', 'Took independent float for free float.', 'Free float counts from the earliest start. Here the independent float is 3 days as well.', true), err('M can lose 9 days in all', 'Added the three floats.', 'They are three views of one window and not three reserves.'), err('M can lose no day, as the team before is often late', 'Took any delay before M for a loss.', 'The lateness before M is already allowed for.')],
  },
  {
    stem: 'A town hall is behind its plan. The mayor offers money for a second shift. The engineer puts the second shift on the garden walls, because this work is the cheapest to speed up. The walls have a float of 12 days. What is the effect on the opening?',
    correct: 'None, as the garden walls are not critical',
    why: 'The walls would have been ready in time anyway. The money should go to the work on the longest path.',
    wrong: [err('It comes sooner by the days saved on the walls', 'Took any saving for a saving of the project.', 'The opening waits for the longest path, and the walls are not on it.', true), err('It comes later, as the walls now lack people', 'Turned the effect round.', 'A second shift gives the walls more people.'), err('It depends on what the second shift costs', 'Mixed up cost and time.', 'Even a cheap shift does not move the end if it works on the wrong activity.')],
  },
  {
    stem: 'A plan needs 14 fitters on days 6 to 8 and at most 9 on all other days. The firm has 10. All work on days 6 to 8 is critical except activity H, which needs 5 fitters and can start up to 6 days later. What should be tried first?',
    correct: 'Move H to later days within its float',
    why: 'Without H, days 6 to 8 need 14 − 5 = 9 fitters. If the later days have room for the 5 fitters of H, nobody has to be hired, and the end stays where it is.',
    wrong: [err('Hire 4 fitters from the first to the last day', 'Bought people for all days.', 'They would be needed on three days at most.', true), err('Let a critical activity wait', 'Moved work without float.', 'This would delay the project, and H can move without harm.'), err('Give up the date of the project', 'Took the peak for a reason to end later.', 'First see whether float can take the peak away.')],
  },
  {
    stem: 'Two crane jobs, J and K, could both begin on day 10. J takes 3 days, and after it the project needs 4 more days. K takes 8 days, and after it the project needs 15 more. There is one crane. What is the better order?',
    correct: 'K first, as the longer path follows it',
    why: 'K first: K’s path ends on day 10 + 8 + 15 = 33, and J’s on day 18 + 3 + 4 = 25. J first: K’s path ends on day 13 + 8 + 15 = 36.',
    wrong: [err('J first, as it is over sooner', 'Used the rule of the shortest job.', 'Then all of the long path behind K waits for 3 days: 13 + 8 + 15 = 36.', true), err('J first, as less work follows it', 'Turned the reason round.', 'Work with little behind it can wait more easily.'), err('Either, as both take 11 days on the crane', 'Looked at the crane alone.', 'What follows each of them decides: 33 against 36 days.')],
  },
];
const scenes = sceneTemplate({ id: 'N10.what-to-tell-the-manager', conceptId: 'c4', difficulty: 'complex', scenes: SCENES, hints: ['Ask first whether the end is touched, and then whether later work is touched.'] });

export const wordTemplates: Template[] = [faults, rules, limits, terms, floatRules, scenes].map((t) => twoMarks(t as Template)) as Template[];
