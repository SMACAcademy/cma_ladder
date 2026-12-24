/** T25 word templates: which float it is, how costs move when a project is shortened, facts on floats and crashing, and advice. */
import type { Template } from '../api';
import { twoMarks } from '../C/C10.shared';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';

type Float = 'total' | 'free' | 'independent' | 'slack';
const whichFloat = classifyTemplate<Float>({
  id: 'T25.which-float-is-it',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    total: { label: 'Total float', means: 'Total float is the delay that leaves the end of the project where it is.' },
    free: { label: 'Free float', means: 'Free float is the delay that leaves the earliest start of the next activities where it is.' },
    independent: { label: 'Independent float', means: 'Independent float is what is left even if earlier work ends as late as it may and later work starts as early as it can.' },
    slack: { label: 'Slack of an event', means: 'Slack belongs to an event: its latest time less its earliest time.' },
  },
  ask: 'Which term fits?',
  hints: ['Is it about a piece of work or a moment? And who must not be disturbed: the end, the next work, or both neighbours?'],
  items: [
    item('The tiling may be five days late. The opening of the hotel would still be on the planned day, but the furniture would come later than planned.', 'total', 'free', 'Only the end of the project is safe. The next activity has to move.'),
    item('The wiring may be three days late, and the plastering that follows can still start on its earliest day.', 'free', 'total', 'The next activity is not touched at all.'),
    item('The survey has two days to spare. They remain even if all work before it is as late as allowed, and all work after it is as early as possible.', 'independent', 'free', 'Neither side can take these days away.'),
    item('Event 6 can be reached on day 14 at the earliest and must be reached by day 17.', 'slack', 'total', 'The three days belong to a moment, not to a piece of work.'),
    item('Latest finish of the painting less its earliest finish.', 'total', 'free', 'The latest finish is set by the end of the project.'),
    item('Earliest start of the next activity less the earliest finish of this one.', 'free', 'independent', 'It is measured up to where the next activity wants to begin.'),
    item('Earliest time of the end event less the latest time of the start event, less the time of the work.', 'independent', 'free', 'It takes the worst case on both sides.'),
    item('Latest time of a circle in the network less its earliest time.', 'slack', 'free', 'A circle is an event.'),
    item('A manager asks: “How late can this work be before I have to ring the client?”', 'total', 'slack', 'The client is interested in the end of the project.'),
    item('A site engineer asks: “How late can my team be before the next team has to change its plans?”', 'free', 'total', 'The next team can start at its earliest date.'),
    item('A planner asks: “How much time can this team be promised, whatever the teams before and after it do within their limits?”', 'independent', 'total', 'The promise must hold in the worst case on both sides.'),
    item('It is shared by all activities on one stretch of a path. When one of them uses it up, the others have none.', 'total', 'independent', 'A delay moves the later activities, and they lose the same time.'),
  ],
});

type Move = 'falls' | 'rises' | 'stays' | 'gone';
const costMove = classifyTemplate<Move>({
  id: 'T25.cost-when-a-project-gets-shorter',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    falls: { label: 'It falls, but some of it is still paid', means: 'A cost falls if it is paid for each day or month of the project.' },
    rises: { label: 'It rises', means: 'A cost rises if it is the price of working faster.' },
    stays: { label: 'It stays the same', means: 'A cost stays the same if it depends neither on the time nor on the speed.' },
    gone: { label: 'It is no longer paid at all', means: 'A cost goes away if it is due only when the work goes beyond a date, and the work now ends before it.' },
  },
  ask: 'The work is to be done in less time than normal. What happens to this cost?',
  hints: ['Is it paid for time, for speed, or for neither?'],
  conventions: ['The project is shortened by paying for faster work. Its scope stays the same.'],
  items: [
    item('Rent of the site office, paid by the month.', 'falls', 'stays', 'Fewer months are paid for.'),
    item('Extra pay for overtime of the masons.', 'rises', 'falls', 'Speed is bought with overtime.'),
    item('Hire of the fence round the site, charged by the day.', 'falls', 'rises', 'The fence is needed for fewer days.'),
    item('Cement that sets faster and costs more a bag.', 'rises', 'stays', 'The dearer cement is a price of speed.'),
    item('Price of the plot of land, paid before the start.', 'stays', 'falls', 'The land costs the same, however fast the work is.'),
    item('Penalty to the client for each day after the agreed date. The normal plan ends 12 days after that date, the faster one five days after it.', 'falls', 'gone', 'With each day saved a day of penalty goes, but five are left.'),
    item('Fee for the building permit, a fixed sum.', 'stays', 'falls', 'The fee is paid once and does not depend on the time.'),
    item('Salary of the site manager, paid by the month and charged to the project.', 'falls', 'rises', 'The site manager is needed for a shorter time.'),
    item('Higher freight for parts that come by air and not by sea.', 'rises', 'stays', 'The parts arrive sooner, for more money.'),
    item('Interest on the money tied up until the plant opens.', 'falls', 'rises', 'The plant opens sooner, so interest runs for a shorter time.'),
    item('Fee of the architect, agreed as one sum for the drawings.', 'stays', 'rises', 'The drawings are the same at any speed.'),
    item('Hire of a second crane, so that two teams can lift at once.', 'rises', 'falls', 'The second crane is hired only for speed.'),
    item('Insurance of the site, with a premium for each week until handover.', 'falls', 'stays', 'There are fewer weeks until handover.'),
    item('Penalty for each day after 30 June. The normal plan ends on 6 July, the faster one on 28 June.', 'gone', 'falls', 'The work now ends before the date, so no penalty is due.'),
    item('Hire of a tent for the rainy season. The faster work ends before the rains begin.', 'gone', 'falls', 'The tent is not needed any more.'),
    item('Fee to renew the road permit, due only if the work lasts longer than 90 days. The time is cut from 97 days to 88.', 'gone', 'stays', 'The work ends before the permit runs out.'),
  ],
});

const FLOAT_FACTS: Fact[] = [
  fact('Total float is latest start less earliest start.', 'Total float is latest start plus earliest start.', 'It tells by how much the start can be moved.'),
  fact('An activity on the critical path has no float when the project is to take its shortest time.', 'An activity on the critical path has the highest float in the project.', 'Any delay there moves the end.'),
  fact('The free float of an activity is never more than its total float.', 'The free float of an activity is never less than its total float.', 'A delay that leaves the next activities alone leaves the end of the project alone too.'),
  fact('The independent float of an activity is never more than its free float.', 'The independent float of an activity is never less than its free float.', 'Independent float reckons with a late start, and so it has the smaller window.'),
  fact('If a delay stays within the free float, no later activity has to start later than its earliest start.', 'If a delay stays within the total float, no later activity has to start later than its earliest start.', 'Up to the free float the next activities are not touched. Between free and total float they are.'),
  fact('An activity with total float may still have a free float of zero.', 'An activity with total float has a free float too.', 'If the next activity waits for this one alone, each day of delay moves it.'),
  fact('Interfering float is the total float less the free float.', 'Interfering float is the total float plus the free float.', 'It is the part of the float whose use disturbs later work.'),
  fact('Total float is shared by the activities that follow each other on a path.', 'Total float belongs to one activity, whatever the others on the path do.', 'What one of them uses is lost for the others.'),
  fact('Slack is a word for events: latest time less earliest time.', 'Slack is a word for costs: crash cost less normal cost.', 'Many people also use it loosely for the float of an activity.'),
  fact('Total float turns negative if a project must end sooner than its critical path allows.', 'Total float turns negative if an activity is started at its latest start.', 'Negative float shows by how much the plan misses the date.'),
];

const CRASH_FACTS: Fact[] = [
  fact('Crashing means paying more to do activities in less time.', 'Crashing means leaving out activities to save time.', 'All the work is still done, only faster.'),
  fact('The cost slope is the extra cost of saving one day on an activity.', 'The cost slope is the cost of an activity divided by its normal time.', 'Only the extra money and the days saved count.'),
  fact('The first activity to cut is the critical one with the lowest cost slope.', 'The first activity to cut is the one with the lowest cost slope in the whole project.', 'A cut off the critical path does not bring the end forward.'),
  fact('With two critical paths, the project gets shorter only if both are cut.', 'With two critical paths, the project gets shorter if either of them is cut.', 'The path that is not cut would still take the old time.'),
  fact('Direct cost goes up when activities are cut below their normal time.', 'Direct cost goes down when activities are cut below their normal time.', 'Overtime, more machines and faster materials cost more.'),
  fact('Indirect cost goes down when the project gets shorter.', 'Indirect cost goes up when the project gets shorter.', 'Rent, supervision and the like are paid for fewer days.'),
  fact('The best duration is the one with the lowest total of direct and indirect cost.', 'The best duration is the shortest one that can be reached.', 'The last days saved may cost more than they bring.'),
  fact('An activity cannot be cut below its crash time, whatever is paid.', 'An activity can be cut to nothing, if enough is paid.', 'The crash time is the shortest time in which the work can be done.'),
  fact('After each cut the critical paths must be found again.', 'After each cut the critical path stays as it was.', 'Another path may have become as long as the one that was cut.'),
  fact('One activity that lies on two critical paths can shorten both with a single cut.', 'One activity that lies on two critical paths must be cut twice to shorten the project by a day.', 'Both paths contain it, so each of them gets a day shorter.'),
];

const LEVEL_FACTS: Fact[] = [
  fact('To level the need for workers, activities with float are moved to quieter days.', 'To level the need for workers, critical activities are moved to quieter days.', 'Moving critical work would delay the project.'),
  fact('If a firm has fewer workers than even the best plan needs, the project may have to take longer.', 'If a firm has fewer workers than even the best plan needs, the project can still keep its time by using float.', 'Float helps only as far as there is work to be moved.'),
  fact('A plan with every activity at its earliest start may need many workers on some days and few on others.', 'A plan with every activity at its earliest start needs the same number of workers on every day.', 'What can go on side by side then does so, whether or not there are enough people.'),
  fact('Moving an activity within its float does not change the number of worker-days in the plan.', 'Moving an activity within its float reduces the number of worker-days in the plan.', 'The same work is done on other days.'),
  fact('If the number of workers cannot go up, the end of the project may have to move.', 'If the number of workers cannot go up, the end of the project cannot move either.', 'Work for which there is nobody has to wait, even if it is critical.'),
  fact('An activity that is moved to its latest start has no float left.', 'An activity that is moved to its latest start keeps its whole float.', 'From there on, any delay in it moves the end of the project.'),
  fact('An even need for workers can save the cost of hiring people for a few days.', 'An even need for workers makes the critical path shorter.', 'The work and the end stay the same. Only the busy days become less busy.'),
  fact('The need on one day is the sum of the workers of all activities that go on that day.', 'The need on one day is the sum of the workers of all activities of the project.', 'Work that is over, or has not begun, needs nobody on that day.'),
];

const SCENES: Scene[] = [
  {
    stem: 'The two critical paths of a project have no activity in common. On the first, a day can be saved for ₹ 900, on the second for ₹ 1,400. Indirect costs are ₹ 2,000 a day. Should a day be saved?',
    correct: 'No, since the day costs ₹ 2,300 on both paths together and saves ₹ 2,000',
    wrong: [
      err('Yes, on the first path only, since ₹ 900 is less than ₹ 2,000', 'Cut only one of two critical paths.', 'The second path would still take the old time, and no day would be saved.', true),
      err('Yes, on both paths, since each of the two costs less than ₹ 2,000', 'Compared each cut by itself.', 'Both cuts are needed for one day, so their costs must be added.'),
      err('No, since a project with two critical paths cannot be shortened', 'Took two critical paths as an obstacle.', 'It can be shortened, if both paths are cut.'),
    ],
    why: 'A day saved needs a cut on every critical path. Add the costs first, and then compare.',
  },
  {
    stem: 'An activity has a total float of eight days and no free float. Its team wants to use five days for other work. What should the manager do?',
    correct: 'Agree only after asking the team that follows, whose start will move by five days',
    wrong: [
      err('Agree without more ado, since five days are less than the total float', 'Looked only at the end of the project.', 'There is no free float. So each day of delay moves the next activity.', true),
      err('Refuse, since an activity without free float is critical', 'Took free float for total float.', 'Critical activities have no total float. This one has eight days.'),
      err('Agree, but tell the client that the project will be five days late', 'Counted a delay within the float.', 'The end of the project is safe up to eight days.'),
    ],
    why: 'Total float protects the end date, free float protects the next activity. Here only the end date is protected.',
  },
  {
    stem: 'A project can be finished in 30 days for the lowest total cost, or in 26 days for ₹ 18,000 more. The client offers a bonus of ₹ 5,000 for each day before day 30. What is best for the firm?',
    correct: 'Finish in 26 days, since the bonus of ₹ 20,000 is more than the extra cost',
    wrong: [
      err('Finish in 30 days, since that is where the total cost is lowest', 'Left the bonus out.', 'The bonus is a reason to go on beyond the point of lowest cost.', true),
      err('Finish in 26 days, since the shortest time is always the best', 'Gave a rule that does not hold.', 'Without the bonus, 30 days would be better. The figures decide.'),
      err('Finish in 30 days, since a bonus of ₹ 5,000 is less than ₹ 18,000', 'Compared the bonus of one day with the cost of four.', 'Four days bring 4 × ₹ 5,000.'),
    ],
    why: 'Extra income for an earlier end counts like a saving: 4 × ₹ 5,000 − ₹ 18,000 = ₹ 2,000 in favour of 26 days.',
  },
  {
    stem: 'The work on a site needs 14 electricians in the third week and three in the fifth. The firm has nine. One of the activities of the third week has a float of three weeks and needs six electricians. What is the first thing to try?',
    correct: 'Move this activity to the fifth week, as nine are then enough in both weeks',
    wrong: [
      err('Hire five electricians for the third week, as the plan cannot be changed', 'Took the plan as fixed.', 'An activity with float can be moved before anyone is hired.', true),
      err('Make the project longer, as nine electricians cannot do the work of 14', 'Gave up the end date too soon.', 'Part of the work can wait without any delay to the project.'),
      err('Move a critical activity of the third week, as it needs the most people', 'Moved work without float.', 'That would delay the project.'),
    ],
    why: 'Use float first. The third week then needs 14 − 6 = 8 electricians, and the fifth 3 + 6 = 9.',
  },
  {
    stem: 'A project was crashed to its shortest time. Now the manager sees that an activity off the critical path was speeded up as well, for ₹ 6,000. What is the best comment?',
    correct: 'The ₹ 6,000 may be saved, as long as its path does not become the longest',
    wrong: [
      err('The ₹ 6,000 were needed, since all activities must be fast in the shortest plan', 'Took “everything fast” for the best way to the shortest time.', 'Work with float can be done at normal speed, as far as its float goes.', true),
      err('The ₹ 6,000 may be saved, but the project then takes longer', 'Expected a delay from work with float.', 'As long as another path is longer, the end does not move.'),
      err('The ₹ 6,000 were well spent, since the activity now has more float', 'Took float for a gain.', 'Float brings no money in itself.'),
    ],
    why: 'The shortest time does not need every activity at its fastest. Slowing down work with float saves money.',
  },
  {
    stem: 'Activities P and Q follow each other. Each is listed with a total float of six days. The leader of P plans to be five days late, and so does the leader of Q. What will happen?',
    correct: 'The project will be four days late, since the six days are there only once',
    wrong: [
      err('The project will end on time, since each stays within its six days', 'Counted the same float twice.', 'Together they are ten days late, on a path with six days to spare.', true),
      err('The project will be ten days late, since both delays count in full', 'Forgot the float.', 'The first six days do no harm.'),
      err('The project will be five days late, since only the later one counts', 'Dropped one of the delays.', 'Both lie on the same path, so they add up.'),
    ],
    why: '5 + 5 − 6 = 4. Float belongs to the path, and whoever uses it first takes it from the others.',
  },
  {
    stem: 'A client wants a project in 40 days, but the critical path takes 46. The software shows a total float of −6 days for the critical activities. What does this mean?',
    correct: 'Six days must be saved on that path, or the date cannot be kept',
    wrong: [
      err('Six days are to spare on that path, so the date is safe', 'Overlooked the minus sign.', 'Negative float is missing time, not spare time.', true),
      err('The network has a fault, since float cannot be below zero', 'Took it for a mistake.', 'It cannot be if the project may take its full time. With an earlier date, it can.'),
      err('The project will end six days sooner than the client wants', 'Read the sign the wrong way round.', 'It ends six days later, if nothing is done.'),
    ],
    why: 'With a date that is too early, the latest start of a critical activity comes before its earliest start.',
  },
  {
    stem: 'The indirect costs of a project are ₹ 700 a day. Among the critical activities, the cheapest way to save a day costs ₹ 950. The client has set no date. What should the firm do?',
    correct: 'Work at normal speed, since each day saved would cost ₹ 250 net',
    wrong: [
      err('Save as many days as it can, since a shorter project has a lower total cost', 'Took shorter for cheaper.', 'Each day saved costs ₹ 950 and brings ₹ 700.', true),
      err('Save one day only, since the first day is the cheapest one', 'Stopped at the cheapest day.', 'Even the cheapest day costs more than it saves.'),
      err('Work more slowly than normal, since a day more saves ₹ 950', 'Turned the cost slope round.', 'Normal cost is the lowest already. Going slower only adds ₹ 700 a day.'),
    ],
    why: 'Shorten only while a day costs less than it saves. Here that is not so even for the first day.',
  },
  {
    stem: 'A shipyard has eight welders and cannot get more. All float has been used, and there are still days on which the plan needs ten. What follows?',
    correct: 'Some work has to wait, and the project will end later than the critical path says',
    wrong: [
      err('The end stays as it is, since the critical path gives the time of the project', 'Overlooked what the critical path takes for granted.', 'It takes for granted that there are enough people for all work that could start.', true),
      err('The float has to be worked out again, as it was too low', 'Looked for the fault in the sums.', 'Float depends on times and order. More of it cannot be made by reckoning.'),
      err('The activities have to be cut to their crash time', 'Took faster work for less work.', 'Faster work usually needs more people on a day, and not fewer.'),
    ],
    why: 'With a fixed number of people, the people and not the network may set the end.',
  },
  {
    stem: 'To even out the need for workers, a planner has moved the fencing to its latest start. The project still ends on the same day. What has changed for the manager?',
    correct: 'The fencing has no time to spare any more, so a delay in it now moves the end',
    wrong: [
      err('Nothing, as the fencing was never on the critical path', 'Took the float as still there.', 'The float has been used up by the later start.', true),
      err('The fencing needs fewer worker-days than before', 'Took a later start for less work.', 'The same work is done, only on other days.'),
      err('The project now has more float than before', 'Turned the effect round.', 'Float has been given away for a more even need.'),
    ],
    why: 'Evening out the need has a price: the plan has less room for bad luck.',
  },
  {
    stem: 'Two critical paths share activity K. A day saved on K costs ₹ 1,900. A day saved on L, which is only on the first path, costs ₹ 800, and on M, which is only on the second, ₹ 900. A day less saves ₹ 2,000. What is best?',
    correct: 'Cut L and M by a day each, for ₹ 1,700 together',
    wrong: [
      err('Cut K by a day, as one cut is cheaper than two', 'Counted the cuts and not the money.', 'K costs ₹ 1,900, and L and M together ₹ 1,700.', true),
      err('Cut L by a day, as it has the lowest cost of all', 'Cut only one of two critical paths.', 'The path with M would still take the old time.'),
      err('Cut nothing, as three activities would have to be paid for', 'Added all three costs.', 'Either K alone will do, or L with M.'),
    ],
    why: 'Compare every way of shortening both paths: one activity on both, or one on each.',
  },
  {
    stem: 'A critical activity can be cut by up to four days, for ₹ 500 a day. The next longest path is two days shorter and does not contain it. A day less saves ₹ 1,200. What do the four days bring?',
    correct: 'Only two days, since the other path is then as long as this one',
    wrong: [
      err('Four days, since the activity is critical and cheap to cut', 'Kept to the old critical path.', 'After two days, the other path is critical too and holds up the end.', true),
      err('No day at all, since the other path does not contain the activity', 'Took the other path as critical from the start.', 'For the first two days, only the path with this activity is the longest.'),
      err('Three days, since the cut is shared between the paths', 'Took an average.', 'A cut on one path does nothing for the other.'),
    ],
    why: 'Before cutting several days at once, look how far the next longest path is away.',
  },
  {
    stem: 'A project will end five days after the agreed date, with a penalty of ₹ 3,000 a day. No other cost depends on the time. The first two days can be saved for ₹ 2,000 each, any further day for ₹ 3,800. How many days should be saved?',
    correct: 'Two days, and the penalty for the other three is paid',
    wrong: [
      err('Five days, since a penalty should always be avoided', 'Gave a rule that does not hold.', 'The third day would cost ₹ 3,800 to avoid ₹ 3,000.', true),
      err('None, since the firm cannot reach the agreed date cheaply', 'Took it for all or nothing.', 'Each of the first two days brings ₹ 1,000 more than it costs.'),
      err('Three days, since the average cost is then below ₹ 3,000', 'Worked with an average.', 'The third day by itself costs more than it saves.'),
    ],
    why: 'Judge each day by itself: what it costs, and what it saves.',
  },
];

export const wordTemplates: Template[] = [
  ...([
    whichFloat,
    costMove,
    matchTemplate({
      id: 'T25.terms-and-meanings',
      conceptId: 'c5',
      difficulty: 'easy',
      intro: 'Match each term with its meaning.',
      heads: ['Term', 'Meaning'],
      pairs: [
        ['Normal time', 'How long the work takes at the lowest direct cost'],
        ['Crash time', 'The shortest time in which the work can be done'],
        ['Crash cost', 'What the work costs when done as fast as possible'],
        ['Cost slope', 'Extra cost for one day saved'],
        ['Indirect cost', 'What is paid for each day of the project, whichever activity goes on'],
        ['Interfering float', 'The part of the float whose use moves later work'],
        ['Levelling', 'Moving work within its float to even out the need for people'],
        ['Total float', 'The delay that leaves the end of the project alone'],
        ['Free float', 'The delay that leaves the next activities alone'],
        ['Best duration', 'The time with the lowest total cost'],
      ],
      hints: ['To crash an activity is to do it as fast as it can be done.'],
    }),
    factTemplate({ id: 'T25.true-floats', conceptId: 'c1', difficulty: 'easy', about: 'floats', facts: FLOAT_FACTS, hints: ['Think of an activity of 4 days in a window of 9.'] }),
    factTemplate({ id: 'T25.true-levelling', conceptId: 'c4', difficulty: 'medium', about: 'people and float', facts: [...LEVEL_FACTS, ...FLOAT_FACTS.slice(4, 8)], hints: ['Which activities can be moved without harm, and which cannot?'] }),
    factTemplate({ id: 'T25.true-crashing', conceptId: 'c5', difficulty: 'medium', about: 'shortening a project', facts: CRASH_FACTS, hints: ['What brings the end forward, and what does it cost?'] }),
    statementsTemplate({ id: 'T25.three-statements-floats-and-crashing', conceptId: 'c3', difficulty: 'complex', about: 'floats and shortening a project', facts: [...FLOAT_FACTS, ...CRASH_FACTS, ...LEVEL_FACTS], hints: ['Test each statement on a small network with two paths.'] }),
    sceneTemplate({ id: 'T25.advice-on-time-and-money', conceptId: 'c7', difficulty: 'complex', scenes: SCENES, hints: ['Which path is touched? And what does a day bring?'] }),
  ] as Template[]).map(twoMarks as (t: Template) => Template),
  tfTemplate({ id: 'T25.tf-crashing', conceptId: 'c6', difficulty: 'medium', facts: CRASH_FACTS, hints: ['Think of two paths, one of 20 days and one of 18.'] }) as unknown as Template,
];
