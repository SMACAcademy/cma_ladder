/** T24 word templates: the parts of a network, the rules of drawing, dummies, the two passes, and what a network tells a manager. */
import type { Template } from '../api';
import { twoMarks } from '../C/C10.shared';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';

type Part = 'activity' | 'event' | 'dummy' | 'path';
const namePart = classifyTemplate<Part>({
  id: 'T24.name-the-part',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    activity: { label: 'An activity', means: 'An activity is a piece of work that takes time. It is drawn as an arrow.' },
    event: { label: 'An event', means: 'An event is a moment at which work is finished or can begin. It takes no time.' },
    dummy: { label: 'A dummy activity', means: 'A dummy is a dashed arrow for an order of work, with no work and no time of its own.' },
    path: { label: 'A path', means: 'A path is a chain of arrows from the first event to the last.' },
  },
  ask: 'What is this in a network drawn with arrows?',
  hints: ['Does it take time? Is it one thing or a whole chain?'],
  items: [
    item('Painters coat the walls of a clinic. It takes them six days.', 'activity', 'event', 'Work is done, and it takes time.'),
    item('Concrete is left to harden for a week. Nobody works on it, but nothing can be built on it before.', 'activity', 'dummy', 'Nobody is busy, but time passes. So it is drawn as an arrow with a time.'),
    item('A supplier needs 20 days to deliver a boiler that has been ordered.', 'activity', 'event', 'Waiting for a delivery takes time, and so it is an activity.'),
    item('A tester checks the new software for four days.', 'activity', 'path', 'It is one piece of work with a time of its own.'),
    item('The licence of a new school has just been granted, and hiring can begin.', 'event', 'activity', 'This is a moment that ends one piece of work and lets another begin.'),
    item('The walls and the wiring are both finished, so plastering may start.', 'event', 'activity', 'It is a point in time at which two arrows meet. No time passes in it.'),
    item('The last guest chair is in place, and the hotel is ready to open.', 'event', 'activity', 'The project ends at this moment. It is the last event.'),
    item('The board has signed the contract, and work on site can begin.', 'event', 'dummy', 'It marks the start and takes no time.'),
    item('A dashed arrow shows that wiring waits for the walls as well as for the cables.', 'dummy', 'activity', 'It passes on a condition and stands for no work.'),
    item('Two activities would have the same start and the same end. One is led to an event of its own, and a line without work joins it on.', 'dummy', 'path', 'The added line only keeps the two activities apart. It takes no time.'),
    item('An arrow has a time of zero and needs neither people nor money.', 'dummy', 'event', 'It is an arrow, but only for the logic of the drawing.'),
    item('Design, then printing, then binding, then delivery: from the first day of a book project to its last.', 'path', 'activity', 'It is a chain of activities that runs through the whole project.'),
    item('A planner follows the arrows 1–3, 3–4 and 4–7 from the first event to the last, and adds up their times.', 'path', 'dummy', 'Arrows that lead one after the other from start to end make a path.'),
    item('Of all the chains of work through a project, this one takes 41 days.', 'path', 'event', 'A chain of work from start to end is a path. The longest is the critical one.'),
  ],
});

const RULE_FACTS: Fact[] = [
  fact('A network has one first event and one last event.', 'A network has a first event for each activity that can start at once.', 'All activities that wait for nothing start from the same event, and all paths meet in the last one.'),
  fact('An arrow runs from an event with a lower number to one with a higher number.', 'An arrow may run from an event with a higher number to one with a lower number.', 'Numbered in this way, the events show the direction of the work, and no loop can arise.'),
  fact('The length of an arrow says nothing about the time of its activity.', 'The length of an arrow is drawn in proportion to the time of its activity.', 'A network is not drawn to scale. A Gantt chart is.'),
  fact('An activity is drawn by one arrow only.', 'An activity is drawn by as many arrows as there are activities before it.', 'What comes before is shown by the event from which its one arrow starts.'),
  fact('No two activities may have both the same first event and the same last event.', 'Two activities that run side by side must have the same first event and the same last event.', 'They could not be told apart by their event numbers. A dummy keeps them separate.'),
  fact('A network must not have a loop.', 'A network has a loop when a piece of work has to be done twice.', 'In a loop each activity waits for the others, and none can start. Work done twice is drawn as two activities.'),
  fact('An event is reached only when all activities that lead to it are finished.', 'An event is reached as soon as the first activity that leads to it is finished.', 'What follows needs all of them, and so it waits for the last.'),
  fact('Arrows may start from the same event if their activities wait for the same things.', 'Arrows may start from the same event only if their activities take the same time.', 'What counts is what an activity waits for, and not how long it takes.'),
  fact('An event other than the last must have an arrow going out.', 'An event other than the last may be left without an arrow going out if its activity is short.', 'Without one, the drawing has a dead end, and it is not clear how that work belongs to the project.'),
  fact('An event gets its number only when all arrows coming into it start from events that have theirs.', 'Events are numbered from the top of the page to the bottom, wherever the arrows run.', 'Done in this order, the numbers rise along every arrow.'),
  fact('In a network with activities in boxes, an arrow shows only which work comes first.', 'In a network with activities in boxes, an arrow stands for a piece of work and carries its time.', 'The work and its time are written in the box.'),
  fact('A project comes out with the same length, whether its activities are drawn on arrows or in boxes.', 'A project comes out shorter if its activities are drawn in boxes, as there are no dummies.', 'Dummies take no time, and the order of the work is the same in both drawings.'),
  fact('Work is broken down into activities before the network is drawn.', 'The network is drawn first, and its activities are found from it.', 'The drawing needs a list of activities, what each waits for, and how long it takes.'),
];

const DUMMY_FACTS: Fact[] = [
  fact('A dummy activity takes no time.', 'A dummy activity takes as long as the shorter of the activities it joins.', 'It only shows an order of work.'),
  fact('A dummy activity uses no money, people or material.', 'A dummy activity uses money but no time.', 'No work is done in it.'),
  fact('A dummy may lie on the critical path.', 'A dummy can never lie on the critical path, as it takes no time.', 'The critical path is the longest one, and it may lead through a dummy like through any other arrow.'),
  fact('A dummy is needed when C waits for A alone, and D waits for both A and B.', 'A dummy is needed whenever two activities start from the same event.', 'C and D share only a part of what they wait for, so they cannot start from one event.'),
  fact('A dummy keeps apart two activities that have the same start and the same end.', 'A dummy joins two activities that are done one after the other.', 'With a dummy, each of the two has its own pair of event numbers.'),
  fact('A dummy is drawn as a dashed arrow.', 'A dummy is drawn as a double arrow.', 'The dashes tell the reader that no work is done.'),
  fact('An activity that starts at the end of a dummy waits for the activities before the dummy too.', 'An activity that starts at the end of a dummy need not wait for the activities before the dummy.', 'Passing on that condition is what the dummy is there for.'),
  fact('Activities shown in the boxes of a network, and not on its arrows, need no dummies to show who waits for whom.', 'Activities shown in the boxes of a network, and not on its arrows, need more dummies than arrows do.', 'Each condition then has an arrow of its own from box to box.'),
  fact('A dummy points from the work that must be finished to the work that waits for it.', 'A dummy may point either way, since it takes no time.', 'Turned round, it would make the wrong activity wait.'),
];

const PASS_FACTS: Fact[] = [
  fact('In the forward pass, the highest figure is taken where several arrows come in.', 'In the forward pass, the lowest figure is taken where several arrows come in.', 'The next activity waits for the last of those before it.'),
  fact('In the backward pass, the lowest figure is taken where several arrows go out.', 'In the backward pass, the highest figure is taken where several arrows go out.', 'The event must be reached in time for the activity that has to start first.'),
  fact('The earliest finish of an activity is its earliest start plus its time.', 'The earliest finish of an activity is its latest finish less its time.', 'Work back from the latest finish, and you get the latest start.'),
  fact('The latest start of an activity is its latest finish less its time.', 'The latest start of an activity is its earliest start plus its time.', 'Add the time to the earliest start, and you get the earliest finish instead.'),
  fact('The time of the project is the earliest time of the last event.', 'The time of the project is the sum of the times of all activities.', 'Activities on different paths run side by side.'),
  fact('An event on the critical path has the same earliest and latest time.', 'An event on the critical path has a latest time of zero.', 'There is no time to spare there, so the two figures agree.'),
  fact('The backward pass starts from the time of the last event.', 'The backward pass starts from the time of the first event.', 'It works from the end to the start, taking off the times of the activities.'),
  fact('The latest time of an event is never below its earliest time if the project may take its full length.', 'The latest time of an event is below its earliest time whenever the event is not critical.', 'Off the critical path the latest time is the higher of the two.'),
  fact('An activity is critical if its earliest and its latest start are the same.', 'An activity is critical if its earliest start and its earliest finish are the same.', 'Nothing can then be put off without delaying the project.'),
];

const PATH_FACTS: Fact[] = [
  fact('The critical path is the longest path through the network.', 'The critical path is the shortest path through the network.', 'The project is not finished until its longest path is.'),
  fact('The time of the critical path is the shortest time in which the project can be finished.', 'The time of the critical path is the longest time that the project may take.', 'With the given times, it cannot be done faster. It can always take longer.'),
  fact('A project may have more than one critical path.', 'A project has exactly one critical path.', 'Two or more paths may share the longest time.'),
  fact('A delay in a critical activity delays the project, unless time is made up on the same path later.', 'A delay in a critical activity delays the project only if it is longer than a week.', 'There is no spare time on the critical path.'),
  fact('The critical path can change when an activity off the path takes much longer than planned.', 'The critical path stays the same when the times of the activities change.', 'Another path may become the longest.'),
  fact('The critical path need not be the path with the most activities.', 'The critical path is always the path with the most activities.', 'What counts is the sum of the times.'),
  fact('An activity off the critical path has some time to spare.', 'An activity off the critical path need not be done at all.', 'It must be done like every other, only its timing is freer.'),
  fact('Speeding up an activity off the critical path does not shorten the project.', 'Speeding up any activity shortens the project.', 'The longest path stays as long as it was.'),
  fact('A critical activity need not be the hardest or the dearest one.', 'A critical activity is one that costs more than the others.', 'It is critical because of its place in time, and not because of its cost or difficulty.'),
];

const SCENES: Scene[] = [
  {
    stem: 'The critical path of a hotel project has 60 days. The garden work is not critical. The builder offers to finish the garden five days sooner for an extra ₹ 40,000, “so that the hotel opens five days sooner”. What should the owner reply?',
    correct: 'Decline, since the opening waits for the critical path and not for the garden',
    wrong: [
      err('Accept, since every day saved on site brings the opening forward by a day', 'Took each activity as critical.', 'The longest path stays at 60 days, whatever is saved in the garden.', true),
      err('Accept, provided that five days in the garden cost less than five days of profit', 'Weighed a gain that does not arise.', 'The hotel would open on the same day, so there is no profit to set against the cost.'),
      err('Decline, since work that is not critical should be done as late as possible', 'Gave a rule that does not exist.', 'Work that is not critical may be done early or late. It is just not worth paying to hurry it.'),
    ],
    why: 'Only a cut on the critical path can shorten the project.',
  },
  {
    stem: 'Two paths of a project take 45 days each, and a third takes 38. The manager cuts an activity that lies on the first path only by four days. How long does the project take now?',
    correct: '45 days, since the second path still takes 45 days',
    wrong: [
      err('41 days, since a critical path has been cut by four days', 'Forgot the second critical path.', 'All paths have to be finished, and one of them still takes 45 days.', true),
      err('38 days, since the third path is now the one that counts', 'Took the shortest path.', 'The project waits for the longest path.'),
      err('43 days, since the cut is shared by the two longest paths', 'Took an average of the two paths.', 'A path that is not touched keeps its length.'),
    ],
    why: 'With two critical paths, both must be shortened before the project gets shorter.',
  },
  {
    stem: 'An activity off the critical path has a latest start of day 12 and an earliest start of day 7. Its team is needed elsewhere until day 10. What follows for the project?',
    correct: 'It can start after day 10 without any delay to the project',
    wrong: [
      err('It must start on day 7, or else the project will be three days late', 'Took the earliest start as a duty.', 'The earliest start is only what is possible. The latest start, day 12, is the limit.', true),
      err('It will be three days late, and the project will be three days late too', 'Added the delay to the project.', 'The three days lie within the time to spare.'),
      err('It should wait until day 12, as starting sooner brings a delay', 'Took the latest start as a fixed date.', 'Any start from day 7 to day 12 will do.'),
    ],
    why: 'Between its earliest and its latest start an activity can be moved without harm to the end date.',
  },
  {
    stem: 'A trainee works out the time of a project by adding the times of all its activities. The network has four paths. What is wrong with that?',
    correct: 'It counts work that is done side by side as if it were done in turn',
    wrong: [
      err('It leaves out the dummies, which have to be added as well', 'Took a dummy for something that takes time.', 'A dummy has a time of zero.', true),
      err('It is right for the time, but it gives a wrong critical path', 'Accepted the sum as the project time.', 'The sum is the time that one team alone would need, doing one thing after another.'),
      err('It should use the average of the four paths and not their sum', 'Brought in an average.', 'The project waits for its longest path.'),
    ],
    why: 'Paths run side by side, so only the times along the longest one are added.',
  },
  {
    stem: 'In a project, cabling comes right after the walls. Painting comes right after both the walls and the ceiling. How is this drawn with arrows?',
    correct: 'With a dummy from the end of the walls to the start of painting',
    wrong: [
      err('With cabling and painting starting from the same event', 'Made cabling wait for the ceiling.', 'If they share an event, both wait for the walls and the ceiling. Cabling needs only the walls.', true),
      err('With two arrows for painting, one after the walls and one after the ceiling', 'Drew one activity twice.', 'Each activity has one arrow only.'),
      err('With a dummy from the end of the ceiling to the start of cabling', 'Turned the condition round.', 'That would make cabling wait for the ceiling.'),
    ],
    why: 'Cabling and painting share only a part of what they wait for. The dummy passes the condition “walls finished” on to painting.',
  },
  {
    stem: 'The manager of a project says: “We are on the 20th day. The only critical activity under way is two days behind. But the project has 14 more activities, so we will make it up without doing anything.” What is the best answer?',
    correct: 'The end moves by two days, unless later work on that path is done faster',
    wrong: [
      err('The delay disappears, since most of the 14 activities are not critical', 'Set the spare time of other paths against the delay.', 'Spare time on another path does not shorten this one.', true),
      err('The end moves by two days, and nothing can be done about it', 'Took the plan as fixed.', 'More people or a better method on later critical work can win back the days.'),
      err('The delay does not count until the next activity has started late', 'Waited for the harm to show.', 'The network tells already now that the end is in danger.'),
    ],
    why: 'On a critical path there is nothing to spare. Lost days come back only if later critical work is shortened.',
  },
  {
    stem: 'A plan says that a cold store is ready in 90 days. After the start, permits off the critical path take 15 days longer than planned, and the path with the permits had 9 days to spare. What does the manager have to do first?',
    correct: 'Find the critical path again, as the path with the permits is now the longest',
    wrong: [
      err('Watch the old critical path even more closely, as it decides the end date', 'Took the critical path as fixed.', 'The path with the permits is now six days longer than the old one.', true),
      err('Tell the client that the store will be ready 15 days late', 'Counted the whole delay.', 'Nine of the 15 days are taken up by the time to spare.'),
      err('Nothing, as the permits were not on the critical path of the plan', 'Took non-critical work as harmless.', 'Its delay is longer than its time to spare.'),
    ],
    why: 'When a delay is longer than the time to spare, the path becomes critical, and the attention of the manager must move there.',
  },
  {
    stem: 'A firm has drawn a network of 40 activities for a new plant. Its directors ask what the network can tell them that a plain list of the 40 activities cannot. Which answer is right?',
    correct: 'Which activities would delay the plant if they were late',
    wrong: [
      err('Which activities will in fact be late when the work is done', 'Took a plan for a forecast of faults.', 'The network shows what a delay would do. It cannot know whether there will be one.', true),
      err('Which workers are best suited to each of the activities', 'Asked the network about people.', 'It holds times and an order of work.'),
      err('Which of the activities could be left out to save money', 'Took non-critical for needless.', 'Every activity of the list has to be done.'),
    ],
    why: 'The network joins the times with the order of the work. So it shows where there is time to spare, and where there is none.',
  },
  {
    stem: 'Plaster takes two days to put on and five days to dry. During the drying the site has nothing to do in those rooms. A planner enters two days only. What is the result?',
    correct: 'The plan comes out too short, since drying takes time like work does',
    wrong: [
      err('The plan is right, since drying needs neither people nor money', 'Took an activity as something that needs people.', 'An activity is whatever takes time. Later work must wait for it.', true),
      err('The plan is right, if a dummy is put in for the drying', 'Used a dummy for a wait.', 'A dummy takes no time, and drying takes five days.'),
      err('The plan comes out too long, since two days would have done for both', 'Read the times wrongly.', 'Seven days pass before the next work can start.'),
    ],
    why: 'Waiting time that holds up later work belongs into the network with its days.',
  },
  {
    stem: 'Three activities can all start on the first day of a project. A trainee draws a separate first event for each. What should be changed?',
    correct: 'All three arrows should start from one common first event',
    wrong: [
      err('A dummy should join the first event to the two others', 'Kept the extra events.', 'No dummy is needed. Arrows for work that waits for nothing start from the same event.', true),
      err('The three activities should be drawn one after another', 'Turned work side by side into work in turn.', 'That would make the project longer than it is.'),
      err('Nothing, as each activity must have events of its own', 'Took shared events as a fault.', 'Activities may share one of their events, but not both.'),
    ],
    why: 'A network has a single start, and all work that waits for nothing leaves from there.',
  },
  {
    stem: 'A consultant draws a project with its activities in boxes. The firm has drawn the same project with arrows and four dummies. A director says: “The consultant has forgotten the dummies.” What is the right answer?',
    correct: 'Nothing is missing, as each condition has an arrow of its own from box to box',
    wrong: [
      err('Four dummy boxes must be added, or the project will come out too short', 'Carried the dummies over to the other kind of drawing.', 'A dummy has no time, and in a drawing with boxes it has no task either.', true),
      err('The drawing with boxes can be used only if no activity waits for two others', 'Limited the drawing with boxes.', 'Any number of arrows may lead to a box.'),
      err('The two drawings will give different critical paths, so one must be dropped', 'Took two drawings for two projects.', 'Activities, times and order are the same, and so are the paths.'),
    ],
    why: 'Dummies are a device of the drawing with arrows. Boxes are joined directly by the conditions.',
  },
  {
    stem: 'A planner finds two critical paths in a project. The manager says: “Then we have two activities at each moment to choose from, so a delay in one of them does no harm.” Is that right?',
    correct: 'No, a delay on either of the two paths delays the project',
    wrong: [
      err('Yes, as long as the other critical path is on time', 'Took the second path for a reserve.', 'The project waits for both. If one of them is late, so is the project.', true),
      err('Yes, since each of the two paths has the other one to spare', 'Counted one path as the float of the other.', 'Neither of them has any time to spare.'),
      err('No, since a project cannot have more than one critical path', 'Denied that two paths can be equally long.', 'It can, if the longest time comes up twice.'),
    ],
    why: 'More critical paths mean more work that must not be late. The plan is then more at risk, not less.',
  },
  {
    stem: 'In a plan, “order the lift” has a latest start of day 5. On day 9, nobody has ordered it. All other work is on time. What does this mean, if nothing is done faster?',
    correct: 'The project will end four days late, or later if the order waits any longer',
    wrong: [
      err('The project is safe, as ordering a lift is only a small task', 'Judged by the size of the task.', 'What counts is the chain of work that waits for it.', true),
      err('Nothing can be said before the critical path has been drawn again from the start', 'Asked for more work than is needed.', 'The latest start already holds the answer: it is the last moment that does no harm.'),
      err('The project will end nine days late, as nine days have passed', 'Counted from the start of the project.', 'Up to day 5 there was no harm in waiting.'),
    ],
    why: 'Each day after the latest start is a day by which the project gets longer.',
  },
];

export const wordTemplates: Template[] = [
  ...([
    namePart,
    matchTemplate({
      id: 'T24.terms-and-meanings',
      conceptId: 'c1',
      difficulty: 'easy',
      intro: 'Match each term with its meaning.',
      heads: ['Term', 'Meaning'],
      pairs: [
        ['Merge event', 'A point at which two or more arrows arrive'],
        ['Burst event', 'A point from which two or more arrows leave'],
        ['Predecessor', 'Work that must be finished before this work can start'],
        ['Successor', 'Work that can start only after this work is finished'],
        ['Concurrent activities', 'Pieces of work that may go on at the same time'],
        ['Critical path', 'The chain of work that takes the longest'],
        ['Tail event', 'The point from which an arrow starts'],
        ['Head event', 'The point at which an arrow ends'],
        ['Dummy activity', 'A dashed arrow without work or time'],
        ['Forward pass', 'Adding up times from the start to the end'],
        ['Backward pass', 'Taking off times from the end to the start'],
      ],
      hints: ['Think of roads: they merge where they come together.'],
    }),
    factTemplate({ id: 'T24.true-rules-of-drawing', conceptId: 'c2', difficulty: 'easy', about: 'drawing a network with arrows', facts: RULE_FACTS, hints: ['Would the drawing still show clearly who waits for whom?'] }),
    factTemplate({ id: 'T24.true-dummies', conceptId: 'c3', difficulty: 'easy', about: 'dummy activities', facts: DUMMY_FACTS, hints: ['A dummy is there for the logic of the drawing only.'] }),
    factTemplate({ id: 'T24.true-two-passes', conceptId: 'c6', difficulty: 'medium', about: 'earliest and latest times', facts: PASS_FACTS, hints: ['Forward: wait for the last. Backward: be ready for the first.'] }),
    statementsTemplate({ id: 'T24.three-statements-networks', conceptId: 'c4', difficulty: 'complex', about: 'networks and critical paths', facts: [...RULE_FACTS, ...PASS_FACTS, ...PATH_FACTS], hints: ['Test each statement on a small network with two paths.'] }),
    sceneTemplate({ id: 'T24.advice-on-a-plan', conceptId: 'c7', difficulty: 'complex', scenes: SCENES, hints: ['Which path does it touch, and is that path the longest?'] }),
  ] as Template[]).map(twoMarks as (t: Template) => Template),
  tfTemplate({ id: 'T24.tf-critical-path', conceptId: 'c4', difficulty: 'medium', facts: PATH_FACTS, hints: ['Think of two paths, one of 10 days and one of 14.'] }) as unknown as Template,
];
