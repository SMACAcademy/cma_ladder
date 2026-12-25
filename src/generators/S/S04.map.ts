/** S04 templates, second half: the strategy map (c5), from objective to measure and target with figures (c6), and the card in use (c7). */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { neededPace, progress } from '@/engine/operations/scorecard';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import { COUNT, PERCENT, figureTemplate, grab, pickFirm } from '../C/costing.shared';
import { atTwoMarks, classifyTemplate, computedTextTemplate, err, fact, factTemplate, item, scene, sceneTemplate, statementsTemplate, type Fact, type Scene } from './S01.kit';

// ---------------------------------------------------------------- c5

export const LINKS: Scene[] = [
  scene('Map of a taxi firm, from the bottom up: drivers learn the city → **?** → guests recommend the firm → more income per car. What belongs in the gap?',
    'Shorter ways and fewer late arrivals', 'It is work done better. It follows from what drivers have learnt, and guests notice it.',
    ['More guests who call the firm again', 'Named another customer aim.', 'It stands on the same level as “guests recommend the firm”.'],
    ['Lower interest on the loans for the cars', 'Named a financial aim.', 'It does not follow from knowing the city.'],
    ['More drivers who take part in lessons', 'Stayed on the lowest level.', 'It is again about learning.']),
  scene('Map of a dentist’s practice, from the bottom up: helpers are trained → instruments are ready at once → **?** → more income per chair. What belongs in the gap?',
    'Patients wait less and come back', 'It is what patients notice of the better work, and it brings income.',
    ['Helpers know more about hygiene', 'Went back to the lowest level.', 'It is about learning, which comes first.'],
    ['Instruments last longer in use', 'Stayed with the work inside.', 'Patients do not notice it, so no income follows through them.'],
    ['Profit is shared among the helpers', 'Went on to the use of profit.', 'It comes after the income and not before it.']),
  scene('Map of a cement works, from the bottom up: **?** → kilns stop less often → builders get cement on the promised day → higher return. What belongs in the gap?',
    'Fitters learn to spot wear early', 'It is learning, and it leads to fewer stops.',
    ['Builders are asked about their wishes', 'Named a matter of customers.', 'Asking builders does not keep a kiln running.'],
    ['Kilns are run at a higher heat', 'Named a matter of the process.', 'It is work and not learning, and it may well cause more stops.'],
    ['The works pays a higher dividend', 'Named a use of profit.', 'It has no bearing on the kilns.']),
  scene('Map of an online bookshop, from the bottom up: staff learn to work with data → suggestions fit each reader → readers buy more often → **?**. What belongs at the top?',
    'Sales grow at little extra cost', 'At the top of a business stands a financial result, which follows from more frequent orders.',
    ['Readers rate the shop more highly', 'Stayed with the customers.', 'It is about readers once more, not about the result for the owners.'],
    ['Staff learn a second program', 'Went back to the bottom.', 'Learning is the start of the chain.'],
    ['Suggestions are worked out faster', 'Went back to the process.', 'It belongs to the second level.']),
  scene('Map of a carpet maker: weavers learn new knots → carpets have fewer faults → **?** → higher margin. The firm sells to hotels. What belongs in the gap?',
    'Hotels pay more for carpets that last', 'It is a reaction of customers to fewer faults, and it raises the margin.',
    ['Looms are cleaned at the end of a shift', 'Named a further process.', 'It may help quality, but it does not follow from fewer faults.'],
    ['Weavers teach the knots to beginners', 'Named learning.', 'It belongs at the bottom of the map.'],
    ['The bank lends at a lower rate', 'Named a matter of finance.', 'It does not come from hotels.']),
  scene('Map of a bus line, from the bottom up: a new system shows where each bus is → **?** → passengers trust the timetable → fuller buses. What belongs in the gap?',
    'Delays are noticed and made up at once', 'It is work done better thanks to the system, and passengers feel it.',
    ['Passengers praise the friendly drivers', 'Named something without a link.', 'The system has no effect on how friendly drivers are.'],
    ['Income per kilometre rises by a tenth', 'Jumped to the top.', 'It comes from fuller buses, at the end.'],
    ['Staff are taught to use the system', 'Went down a level.', 'It comes before the system can be of use.']),
  scene('Map of a public library, whose mission is “knowledge for all”. From the bottom up: staff learn languages → **?** → more people from all groups read. What belongs in the gap?',
    'Books and advice are offered in six languages', 'It is a service that follows from the skill and draws in new readers.',
    ['The library earns a surplus on lending', 'Put profit into the map.', 'The library works for its mission. A surplus does not bring in new readers.'],
    ['More readers come from two of the groups', 'Named a part of the result.', 'It is already the outcome.'],
    ['Staff pass an examination in languages', 'Stayed with learning.', 'It is a proof of learning and not yet a service.']),
  scene('In a strategy map, a cook-shop chain draws an arrow from “lower purchase price of oil” to “guests like our food more”. A director objects. What is the best objection?',
    'Cheaper oil does not make guests like the food more', 'An arrow claims that one thing leads to another. This claim does not hold.',
    ['Arrows may only point from the top to the bottom', 'Turned the direction around.', 'Arrows run from what helps to what is helped.'],
    ['Guests have no place in a strategy map', 'Left out a perspective.', 'The customer perspective is one of the four.'],
    ['Purchase prices are secret and may not be shown', 'Looked at secrecy.', 'The trouble is the wrong link and not the figure.']),
  scene('A box “new office furniture” on a map has no arrow leading out of it. What does this tell the board?',
    'It does not support any aim of the strategy', 'On a map, everything should help something above it. What helps nothing should be questioned.',
    ['It is the highest aim, as nothing stands above it', 'Took a loose end for the top.', 'The top is the final aim of the firm. Furniture is not.'],
    ['It must be the cheapest item on the whole map', 'Read costs into the map.', 'A map shows links and not costs.'],
    ['It has already been completed and paid for', 'Read progress into the map.', 'A map does not show what has been done.']),
  scene('Map of a farm shop, from the bottom up: growers learn to grow without poison → vegetables pass every test → **?** → stable profit. What belongs in the gap?',
    'Families trust the shop and stay loyal', 'Trust follows from tested goods, and loyal buyers bring a stable profit.',
    ['Growers visit a second course on soil', 'Named learning.', 'It stands at the bottom.'],
    ['Tests are carried out twice a week', 'Named a process.', 'It is a part of testing and not its effect on buyers.'],
    ['Profit is put into a second shop', 'Named a use of profit.', 'It comes after the profit.']),
  scene('What does a strategy map show that a plain table of measures does not?',
    'How an aim in one view helps an aim in another', 'The arrows make the chain of cause and effect visible.',
    ['Which level each measure has reached so far', 'Took the map for a report.', 'The table shows levels reached. The map shows links.'],
    ['How much each project will cost in rupees', 'Took the map for a budget.', 'Costs stand in the budget.'],
    ['Which manager earns the largest bonus', 'Took the map for a pay plan.', 'Pay may be tied to the card, but the map does not show it.']),
  scene('Map of a tool maker, from the bottom up: engineers learn from users → **?** → builders see it as the most modern brand → rising sales. What belongs in the gap?',
    'New tools reach the market sooner', 'Innovation is a part of the inner process. It follows from what engineers have learnt.',
    ['Builders ask for the brand by name', 'Named another customer aim.', 'It is on the same level as the way builders see the brand.'],
    ['Engineers read more trade papers', 'Stayed with learning.', 'It is another way to learn and not its effect.'],
    ['Sales abroad grow faster than at home', 'Named a financial result.', 'It would come at the end.']),
];
const link = sceneTemplate({ id: 'S04.missing-link-on-the-map', conceptId: 'c5', difficulty: 'medium', scenes: LINKS, hints: ['From the bottom up: learning, work, customers, money. Which level is missing?'] });

export const MAPS: Fact[] = [
  fact('A strategy map links the four perspectives by cause and effect.', 'A strategy map lists the four perspectives without any link.', 'The arrows between the boxes are its very point.'),
  fact('In the map of a business, learning and growth is usually drawn at the bottom.', 'In the map of a business, learning and growth is usually drawn at the top.', 'It is the ground on which work, customers and money rest.'),
  fact('An arrow on a strategy map is an assumption that should be tested.', 'An arrow on a strategy map is a proven law that needs no test.', 'If fewer faults do not bring loyal buyers, the arrow was wrong.'),
  fact('An activity that supports nothing on the map should be questioned.', 'An activity that supports nothing on the map deserves the most money.', 'Money should go where it helps the strategy.'),
  fact('A map helps to explain the strategy to staff on one page.', 'A map is only of use to the auditors of a firm.', 'People see where their own work fits in.'),
  fact('Building a scorecard starts with vision, mission and strategic intent.', 'Building a scorecard starts with the exact target figures.', 'Exact figures come last. They depend on what the firm wants to be.'),
  fact('Exact metrics are fixed after the strategy has been mapped.', 'Exact metrics are fixed before the vision is known.', 'Otherwise a firm would measure what is easy and not what matters.'),
  fact('Two firms in one trade may need quite different maps.', 'Firms in one trade share the same map.', 'One may win by low prices and the other by service. The links differ.'),
  fact('A measure tells how progress is read, and a target tells how much is wanted.', 'A target tells how progress is read, and a measure tells how much is wanted.', '“Share of parcels on time” is a measure. “97% by March” is a target.'),
  fact('An initiative is a project that moves a measure towards its target.', 'An initiative is the level that a measure has to reach.', 'The level is the target. The initiative is the work that leads there.'),
  fact('On a map, a public body may put its mission above money.', 'On a map, a public body must put its profit above everything.', 'Money is a means there. Service to people is the end.'),
  fact('Each arrow on a map can be read as “if this gets better, then that will too”.', 'Each arrow on a map can be read as “this is more expensive than that”.', 'Arrows stand for cause and effect.'),
];
const maps = factTemplate({ id: 'S04.true-of-strategy-maps', conceptId: 'c5', difficulty: 'medium', about: 'strategy maps and the building of a scorecard', facts: MAPS, hints: ['Read an arrow as “if this, then that”.'] });
const mapStatements = statementsTemplate({ id: 'S04.statements-on-maps-and-steps', conceptId: 'c4', difficulty: 'complex', about: 'strategy maps and the building of a scorecard', facts: MAPS, hints: ['Think of the order: intent, design, map, metrics.'] });

// ---------------------------------------------------------------- c6

type Gap = 'measure' | 'target' | 'initiative' | 'none';
const gaps = classifyTemplate<Gap>({
  id: 'S04.what-the-line-lacks',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    measure: { label: 'The measure', means: 'The measure is missing when the line does not say what will be counted.' },
    target: { label: 'The target', means: 'The target is missing when the line does not say which level is wanted by when.' },
    initiative: { label: 'The initiative', means: 'The initiative is missing when the line names no project that will bring the change.' },
    none: { label: 'Nothing: the line is complete', means: 'A line is complete when it has an objective, a measure, a target and an initiative.' },
  },
  ask: 'A full line on a scorecard has an objective, a measure, a target and an initiative. What does this line lack?',
  hints: ['Look for four things: aim, yardstick, level with a date, and project.'],
  items: [
    item('Objective: friendlier service. Wanted: 9 instead of 7 by March. Project: a course for all waiters.', 'measure', 'target', 'Nine of what? The line does not say what is counted, such as the average mark from guests.'),
    item('Objective: a safer works. Wanted: 3 instead of 8 by June. Project: new rails at all machines.', 'measure', 'target', 'Three of what? A count, such as accidents a year, is not named.'),
    item('Objective: a stronger name among doctors. Wanted: 60 instead of 40 by 2028. Project: ten talks at hospitals.', 'measure', 'initiative', 'It does not say what the 60 stands for, such as doctors in 100 who recommend the firm.'),
    item('Objective: skilled staff. Wanted: 45 instead of 30 this year. Project: evening classes.', 'measure', 'target', 'It does not say what is counted, such as people who have passed a test.'),
    item('Objective: punctual delivery. Counted: share of parcels on time. Project: new route software.', 'target', 'measure', 'It does not say which share is wanted, or by when.'),
    item('Objective: less waste. Counted: kilograms of waste for each tonne. Project: a new cutting plan.', 'target', 'initiative', 'It does not say how far the figure should fall, or by when.'),
    item('Objective: loyal buyers. Counted: share of buyers who order again. Project: a card for regular buyers.', 'target', 'measure', 'The wanted share and the date are missing.'),
    item('Objective: quicker repairs. Counted: hours until a lift runs again. Project: a second store of parts.', 'target', 'measure', 'The line has no level for the hours and no date.'),
    item('Objective: fewer faults. Counted: faults in 1,000 pieces. Wanted: 4 instead of 9 by May.', 'initiative', 'target', 'Nothing says what will be done so that faults fall.'),
    item('Objective: able successors. Counted: posts with a trained deputy. Wanted: 30 of 40 by next April.', 'initiative', 'measure', 'It names no project by which deputies will be trained.'),
    item('Objective: quicker cash. Counted: days until buyers pay. Wanted: 35 instead of 50 by December.', 'initiative', 'target', 'No action is named that would make buyers pay sooner.'),
    item('Objective: contented guests. Counted: average mark from guests. Wanted: 8.5 by the end of the season.', 'initiative', 'measure', 'It does not say what the hotel will do for a better mark.'),
    item('Objective: shorter queues. Counted: minutes of waiting. Wanted: 5 by July. Project: two more counters.', 'none', 'initiative', 'Aim, yardstick, level with date and project are all there.'),
    item('Objective: fewer breakdowns. Counted: hours lost a month. Wanted: 10 by March. Project: weekly checks.', 'none', 'target', 'All four parts are there.'),
    item('Objective: more ideas from staff. Counted: ideas put to use. Wanted: 60 this year. Project: a monthly idea hour.', 'none', 'initiative', 'All four parts are there.'),
  ],
});

export const FITS: Scene[] = [
  scene('A courier’s strategy is “never late”. Which measure for the internal process fits this strategy best?',
    'Vans that leave the depot on the minute', 'Whether parcels arrive in time is decided at the depot.',
    ['Kilometres driven for each litre of fuel', 'Chose a measure of thrift.', 'It fits a strategy of low cost.'],
    ['Average weight of the parcels carried', 'Chose what is easy to count.', 'It says nothing about being on time.'],
    ['Number of colours in which vans are painted', 'Chose something without a link.', 'Colours do not bring parcels sooner.']),
  scene('An airline sells the cheapest seats. Which measure for learning and growth fits this strategy best?',
    'Crew members who can also help on the ground', 'Crews with several skills turn planes round fast and keep costs low.',
    ['Crew members trained to serve fine wines', 'Chose a skill for a costly service.', 'Those who want the cheapest seat do not pay for wine service.'],
    ['Pages in the handbook on table manners', 'Chose what is easy to count.', 'It does nothing for a low price.'],
    ['Crew members who speak five languages', 'Chose a skill that is pleasant to have.', 'It is good to have, but it does not serve the low price.']),
  scene('A hotel wants to win by personal service. Which customer measure fits best?',
    'Guests who are known by name and return', 'It shows whether the service is personal and whether guests value it.',
    ['Guests who paid the lowest price of the year', 'Chose a measure for a cheap hotel.', 'A low price is not what the hotel wants to win by.'],
    ['Guests who arrived by car and not by train', 'Chose something without a link.', 'How guests travel says nothing about the service.'],
    ['Guests for each square metre of the lobby', 'Chose a measure of crowding.', 'A crowded lobby works against personal service.']),
  scene('A maker of heart valves wants to be known for total safety. Which process measure fits best?',
    'Faults found for each 10,000 valves tested', 'Safety shows in how few faults there are.',
    ['Valves made in each hour of machine time', 'Chose speed.', 'Speed may even harm safety.'],
    ['Valves packed in each box for the hospitals', 'Chose a detail of packing.', 'It says nothing about safety.'],
    ['Cost of steel for each valve that is made', 'Chose cost.', 'It matters, but it is not what this firm wants to be known for.']),
  scene('A software firm wants to be first with new ideas. Which measure for the internal process fits best?',
    'Weeks from an idea to a version for users', 'Being first is a matter of time from idea to use.',
    ['Weeks for which old versions are kept', 'Chose a measure of the past.', 'It does not show how quickly new ideas come out.'],
    ['Lines that a programmer types in a day', 'Counted effort.', 'More lines do not mean that an idea reaches users sooner.'],
    ['Share of the staff at their desk by nine', 'Counted presence.', 'Being there does not bring ideas to users.']),
  scene('A discount shop lives on low prices. Which process measure fits best?',
    'Days that goods lie in the store', 'Quick turnover needs little capital and keeps prices low.',
    ['Minutes of advice for each buyer', 'Chose a measure of service.', 'Long advice costs money, which buyers here do not want to pay for.'],
    ['Flowers on display in each hall', 'Chose a measure of comfort.', 'It adds to cost and does not lower prices.'],
    ['Brands on offer for each article', 'Chose a wide range.', 'A wide range slows the turnover and raises cost.']),
  scene('A bank wants to be the adviser of farmers for life. Which customer measure fits best?',
    'Farmers who have stayed for ten years', '“For life” means a long relation. This shows it.',
    ['Accounts opened in the present month', 'Counted new accounts.', 'New accounts say nothing on how long farmers stay.'],
    ['Farmers served at a counter in an hour', 'Chose speed.', 'Advice for life needs time and not haste.'],
    ['Visitors to the bank’s stall at the fair', 'Counted visitors.', 'A visit to a stall is not a relation.']),
  scene('A training trust wants its pupils to find lasting work. Which measure at the top of its card fits best?',
    'Leavers who are still in work after two years', 'It measures the mission itself: lasting work.',
    ['Surplus of fees over the cost of a course', 'Put money at the top.', 'For the trust, money is a means. The mission is work for pupils.'],
    ['Leavers who received a printed certificate', 'Counted paper.', 'A certificate is not yet work.'],
    ['Pupils who enrolled in the past half year', 'Counted entries.', 'Entries do not show what became of the pupils.']),
  scene('A paint maker wants to grow through new colours. For innovation it measures “money spent on the laboratory”. Why is a different measure better, and which?',
    'Sales from colours under three years old, as they show success', 'Spending is an effort. Sales of new colours show whether the effort bears fruit.',
    ['Number of chairs in the laboratory, as it is easy to count', 'Chose what is easy to count.', 'Chairs are an effort at best and show no success.'],
    ['Money spent in the past ten years, as it is the larger sum', 'Took a larger sum for a better measure.', 'It is still an effort and not a result.'],
    ['Sales of the oldest colour, as it is known to everybody', 'Measured the old instead of the new.', 'The strategy is growth through new colours.']),
  scene('A repair service measures “visits per day and fitter”. Its strategy is “right the first time”. Fitters now rush. Which measure should take the place of the old one?',
    'Repairs that hold without a second visit', 'It measures what the strategy promises.',
    ['Visits per hour in place of visits per day', 'Changed the period only.', 'It would drive fitters to rush even more.'],
    ['Kilometres that each fitter drives in a day', 'Chose another measure of effort.', 'It has nothing to do with a sound repair.'],
    ['Fitters who wear the uniform of the firm', 'Chose a measure of looks.', 'It does not show whether a repair holds.']),
  scene('Objective: “Our staff want to stay.” Which measure tells about it most directly?',
    'Able staff who left of their own will', 'If people want to stay, few leave of their own will.',
    ['Hours that the staff worked in the year', 'Counted hours.', 'People may work long hours and still want to go.'],
    ['Number of posts in the plan of the firm', 'Counted posts.', 'It tells what is planned and not what people want.'],
    ['Sum of all wages paid in the whole year', 'Took cost for contentment.', 'A larger sum can also come from more people or more hours.']),
  scene('A dairy wants “the freshest milk in town”. Which measure would warn it earliest?',
    'Hours from milking to cooling', 'It moves at once if something goes wrong and points to what buyers will taste later.',
    ['Buyers lost to other dairies in the year', 'Chose a late sign.', 'When buyers have gone, it is too late.'],
    ['Profit of the year for each litre sold', 'Chose the last sign of all.', 'Profit reacts long after the milk has turned.'],
    ['Share of the market at the end of the year', 'Chose a late sign.', 'It shows the outcome and gives no early warning.']),
];
const fits = sceneTemplate({ id: 'S04.measure-that-fits-the-strategy', conceptId: 'c6', difficulty: 'medium', scenes: FITS, hints: ['What does the firm want to win by? Which figure shows just that?'] });

/** Measures with a start, and whether more or less is better. */
const RISING = ['Buyers who order again', 'Parcels on time', 'Staff with a second skill', 'Repairs that hold at once'] as const;
const FALLING = ['Late deliveries', 'Pieces rejected', 'Staff who leave in a year', 'Orders with a mistake'] as const;
const WAY = 'Progress is the share of the way from the starting level to the target that has been covered.';

const way = figureTemplate({
  id: 'S04.share-of-the-way-to-target',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const up = rng.int(0, 1) === 1;
    const name = rng.pick(up ? RISING : FALLING);
    const dist = rng.pick([10, 20, 25, 40]);
    const done = rng.pick([20, 25, 30, 40, 60, 70, 75, 80]);
    const start = up ? rng.int(30, 90 - dist) : rng.int(dist + 4, dist + 25);
    const moved = (dist * done) / 100;
    const [now, target] = up ? [start + moved, start + dist] : [start - moved, start - dist];
    if (!isWhole(moved)) return null;
    const p = progress({ start, now, target });
    return {
      text: `One line on the scorecard of ${pickFirm(rng)} is shown below. What percentage of the way to its target has the firm covered?`,
      tables: [table(['Measure', 'Start', 'Now', 'Target'], [[name, `${start}%`, `${now}%`, `${target}%`]])],
      conventions: [WAY],
      hints: ['How long is the whole way from start to target?', 'How much of it lies behind the firm?'],
      working: [
        { title: 'Whole way', text: up ? `${target} − ${start} = ${dist} points` : `${start} − ${target} = ${dist} points` },
        { title: 'Covered', text: up ? `${now} − ${start} = ${moved} points` : `${start} − ${now} = ${moved} points` },
        { title: 'Progress', text: `${moved} ÷ ${dist} = ${p}%` },
      ],
      explanation: `The firm has moved ${moved} of ${dist} points, which is ${p}% of the way.`,
      answer: p,
      errors: [
        up
          ? err((100 * now) / target, 'Divided the present level by the target.', 'This gives credit for the level that was there at the start.', true)
          : err((100 * target) / now, 'Divided the target by the present level.', 'The starting level must come in: the way begins there.', true),
        err(100 - p, 'Took the part that is still ahead.', 'The question asks for the part that has been covered.'),
        err((100 * moved) / start, 'Divided by the starting level.', 'The whole way is the distance from start to target.'),
        err(moved, 'Gave the points covered.', 'They must be compared with the whole way.'),
        err((100 * moved) / now, 'Divided by the present level.', 'The whole way is the distance from start to target.'),
      ],
    };
  },
  check(q) {
    const [, s, n, t] = q.prompt.tables?.[0]?.rows[0] ?? [];
    const f = (x?: string) => Number((x ?? '').replace('%', ''));
    return (100 * (f(n) - f(s))) / (f(t) - f(s));
  },
});

const pace = figureTemplate({
  id: 'S04.pace-for-the-rest-of-the-way',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const total = rng.pick([6, 8, 10]);
    const gone = rng.int(2, total - 3);
    const left = total - gone;
    const target = rng.step(20, 60, 10);
    const planned = rng.int(8, 16);
    const start = target + planned * total;
    // Behind the plan, yet lower than at the start.
    const most = Math.ceil((planned * total) / left) - 1;
    if (most < planned + 2) return null;
    const need = rng.int(planned + 2, most);
    const now = target + need * left;
    return {
      text: `${pickFirm(rng)} set itself the target of bringing late deliveries down from ${start} to ${target} in every 1,000 orders within ${total} quarters. After ${gone} quarters the figure stands at ${now}. By how many late deliveries per 1,000 orders must it fall in each of the remaining quarters, if it is to fall evenly and reach the target on time?`,
      hints: ['How far is it from now to the target?', 'How many quarters are left?'],
      working: [
        { title: 'Still to go', text: `${now} − ${target} = ${now - target}` },
        { title: 'Quarters left', text: `${total} − ${gone} = ${left}` },
        { title: 'Needed pace', text: `${now - target} ÷ ${left} = ${need} a quarter` },
      ],
      explanation: `The plan asked for ${planned} a quarter. As the firm is behind, it now needs ${need} a quarter.`,
      answer: neededPace({ now, target, periodsLeft: left }),
      errors: [
        err(planned, 'Took the pace of the first plan.', 'The firm has fallen behind this pace, so the rest must go faster.', true),
        ...rng.shuffle([
          err((start - target) / left, 'Spread the whole way over the quarters left.', 'A part of the way has already been covered.'),
          err(now / left, 'Aimed at nil late deliveries.', `The target is ${target} and not nil.`),
          err((now - target) / total, 'Divided by all the quarters.', `${gone} quarters are over.`),
          err((start - now) / gone, 'Took the pace of the quarters that are over.', 'At this pace the target would be missed.'),
        ]).filter((e) => isWhole(e.value)),
        err(now - target, 'Gave the whole distance.', 'It is spread over the quarters that are left.'),
      ],
    };
  },
  check(q) {
    const [s, t, n, g, now] = [/from (\d+) to/, /from \d+ to (\d+)/, /within (\d+) quarters/, /After (\d+) quarters/, /stands at (\d+)/].map((re) => grab(q, re)) as [number, number, number, number, number];
    return s > now ? (now - t) / (n - g) : NaN;
  },
});

const LINES = [
  { name: 'Return on capital', up: true }, { name: 'Buyers who order again', up: true }, { name: 'Orders with a mistake', up: false }, { name: 'Staff with a second skill', up: true },
] as const;
const behind = computedTextTemplate({
  id: 'S04.line-furthest-behind',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const shares = rng.shuffle([20, 40, 60, 80]);
    const dists = [5, 20, 10, 40];
    const starts = [rng.int(8, 12), rng.int(40, 60), rng.int(14, 24), rng.int(20, 40)];
    const rows = LINES.map((l, i) => {
      const [d, s0, share] = [dists[i] as number, starts[i] as number, shares[i] as number];
      const sign = l.up ? 1 : -1;
      return { name: l.name, start: s0, now: s0 + (sign * d * share) / 100, target: s0 + sign * d, share, gap: (d * (100 - share)) / 100 };
    });
    const worst = rows.find((r) => r.share === 20)!;
    const widest = rows.reduce((a, b) => (b.gap > a.gap ? b : a));
    if (widest === worst) return null;
    return {
      text: `Half of the time for reaching the targets is over. On which line of the scorecard of ${pickFirm(rng)} is the firm **furthest behind**, that is, where has it covered the smallest share of the way?`,
      tables: [table(['Measure', 'Start', 'Now', 'Target'], rows.map((r) => [r.name, `${r.start}%`, `${r.now}%`, `${r.target}%`]))],
      conventions: [WAY],
      hints: ['Work out for each line: distance covered ÷ whole distance.', 'For mistakes, a fall is progress.'],
      working: rows.map((r) => ({ title: r.name, text: `${Math.abs(r.now - r.start)} of ${Math.abs(r.target - r.start)} points = ${progress(r)}%` })),
      explanation: `${worst.name}: only 20% of the way has been covered.`,
      correct: worst.name,
      errors: rows
        .filter((r) => r !== worst)
        .map((r) =>
          r === widest
            ? err(r.name, 'Took the widest gap in points.', `Its way was longer from the start. It has covered ${r.share}% of it.`, true)
            : err(r.name, 'Compared levels instead of ways.', `This line has covered ${r.share}% of its way.`),
        ),
    };
  },
  check(q: McqQuestion) {
    const f = (x?: string) => Number((x ?? '').replace('%', ''));
    const done = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ name: r[0] ?? '', share: (f(r[2]) - f(r[1])) / (f(r[3]) - f(r[1])) }));
    return done.sort((a, b) => a.share - b.share)[0]?.name ?? '';
  },
});

// ---------------------------------------------------------------- c7

type Dept = 'buy' | 'staff' | 'store' | 'sales' | 'works';
const depts = classifyTemplate<Dept>({
  id: 'S04.whose-line-is-it',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    buy: { label: 'Purchase department', means: 'The purchase department can influence prices, suppliers and incoming quality.' },
    staff: { label: 'Staff department', means: 'The staff department can influence hiring, training and why people stay.' },
    store: { label: 'Store and dispatch', means: 'Store and dispatch can influence how fast and how correctly goods go out.' },
    sales: { label: 'Sales department', means: 'The sales department can influence contacts with buyers and orders.' },
    works: { label: 'Production', means: 'Production can influence waste, faults and machine time.' },
  },
  ask: 'The scorecard of a furniture maker is passed down to its departments. On whose card does this line belong first of all?',
  hints: ['A line belongs to those who can influence it most.'],
  items: [
    item('Deliveries of wood accepted at the first check', 'buy', 'works', 'It depends on the choice of suppliers.'),
    item('Share of wood bought from suppliers with a safety seal', 'buy', 'store', 'The buyers choose the suppliers.'),
    item('Price paid for varnish compared with the market price', 'buy', 'sales', 'The buyers bargain over prices.'),
    item('Weeks until a vacant post is filled', 'staff', 'works', 'Hiring is the task of this department.'),
    item('Joiners who pass the course on new machines', 'staff', 'works', 'Training is planned and offered there.'),
    item('Talks held with people who want to leave', 'staff', 'sales', 'It is about keeping able people.'),
    item('Orders sent out on the day they are ready', 'store', 'works', 'It depends on dispatch alone.'),
    item('Tables damaged between store and buyer', 'store', 'works', 'Packing and loading decide it.'),
    item('Picking mistakes in 1,000 parcels', 'store', 'buy', 'The mistakes arise when goods are taken from the shelves.'),
    item('Furniture shops visited that place a first order', 'sales', 'buy', 'Winning new buyers is the task of this department.'),
    item('Offers answered within two days', 'sales', 'store', 'Offers to buyers are written there.'),
    item('Regular buyers who order a second product line', 'sales', 'store', 'It depends on contact with buyers.'),
    item('Wood wasted for each finished chair', 'works', 'buy', 'Waste arises when the wood is cut.'),
    item('Chairs that pass the final check at once', 'works', 'store', 'Quality is made at the bench.'),
    item('Hours lost through machines standing still', 'works', 'staff', 'Care for the machines is a part of production.'),
  ],
});

export const USE: Scene[] = [
  scene('A bank copies the scorecard of the most successful bank in the country, line by line. After a year nothing has improved. What was the basic mistake?',
    'The card did not come from its own strategy', 'A scorecard translates one strategy. That of another bank measures the wrong things.',
    ['The copy should have included more lines', 'Looked at the length.', 'More lines of a foreign strategy do not help either.'],
    ['A year is too long for a scorecard to be used', 'Looked at the time.', 'Many effects take more than a year. The trouble lies deeper.'],
    ['Banks are not allowed to use a scorecard', 'Made up a rule.', 'Any organisation can use one.']),
  scene('The board of a mill draws up a scorecard and keeps it in a safe. The foremen have never seen it. Which benefit is lost first?',
    'People cannot see how their work serves the aims', 'The card is meant to tell everyone what matters. In a safe it guides nobody.',
    ['The board cannot see its own card any more', 'Overlooked who has the key.', 'The board can open the safe. The foremen cannot.'],
    ['The accounts can no longer be audited', 'Mixed up card and accounts.', 'An audit does not need the scorecard.'],
    ['Suppliers will demand higher prices', 'Looked outside the firm.', 'Suppliers have nothing to do with it.']),
  scene('All lines on the card of a phone shop are green, yet the shop has lost a third of its buyers. What should the head conclude?',
    'The card measures things that do not matter to buyers', 'If all lines are green and the result is bad, the chosen measures or links are wrong.',
    ['The loss is not real, as the card would show it', 'Trusted the card more than the facts.', 'The card is only a tool. The lost buyers are a fact.'],
    ['The targets should be lowered so that lines stay green', 'Protected the colour.', 'Lower targets would hide the trouble even better.'],
    ['The card should be read only once in five years', 'Looked away.', 'The trouble would be noticed even later.']),
  scene('A new line on the card asks each clinic to shorten talks with patients. At the same time another line asks for more trust from patients. What should the board do?',
    'Look at the conflict and settle it', 'A scorecard makes conflicts between aims visible. The board has to settle them.',
    ['Leave it to each doctor to find a way out', 'Passed the conflict down.', 'Those at the bottom would have to solve what the board has not.'],
    ['Add a third line that asks for both at once', 'Added words.', 'The conflict would remain.'],
    ['Remove trust, as it is hard to measure', 'Dropped what is hard to count.', 'Trust can be asked about in surveys, and it may matter most.']),
  scene('The sales team is measured by the firm’s total profit only. Its members say: “Whatever we do, we cannot see it in that figure.” What would help?',
    'Lines that the team can influence itself', 'When the card is passed down, each unit gets lines on which its own work shows.',
    ['A larger poster with the profit figure', 'Showed the same figure more clearly.', 'The team would still not see its own part.'],
    ['A threat of lower pay if profit falls', 'Added pressure.', 'Profit depends on many things beyond the team.'],
    ['The profit of the two years before', 'Added more of the same.', 'It is the same kind of figure, only older.']),
  scene('A firm changes its strategy from low price to top quality. The scorecard stays as it was: cost per piece, output per hour, discount given. What will happen?',
    'The old card will pull people back to the old strategy', 'People do what is measured. New aims need new measures.',
    ['The new strategy will work, as measures have no effect', 'Denied the effect of measures.', 'People watch what is counted, all the more if pay depends on it.'],
    ['The old measures will adapt by themselves in time', 'Hoped for the best.', 'Measures do not change until somebody changes them.'],
    ['Quality will rise, as output per hour is measured', 'Took output for quality.', 'A push for output often harms quality.']),
  scene('The head of a works fills in the scorecard each month alone, late at night, and sends it to the head office. Nobody talks about it. What is missing?',
    'A regular talk on causes and next steps', 'The figures are a reason to talk and to learn. Without this, the card is only paper.',
    ['A second person who checks the arithmetic', 'Looked at the sums.', 'Correct sums that nobody discusses change nothing.'],
    ['A form with more space for the figures', 'Looked at the form.', 'More space does not lead to action.'],
    ['A rule that the card is due by the first', 'Looked at the date.', 'It would only be filled in earlier.']),
  scene('Targets on a card were met three years in a row, always by exactly 100%, and always in the last week. What should make the board wary?',
    'Targets may be low, or figures bent to fit', 'Real results scatter. Results that always fit exactly are a reason to look closer.',
    ['Targets are met too early to be of any use', 'Misread the scene.', 'They were met in the last week.'],
    ['Nothing, as a target met is a target met', 'Trusted the figures blindly.', 'The pattern is too regular to be likely.'],
    ['The staff must have been away in that week', 'Guessed at something unlikely.', 'The scene does not point to it.']),
  scene('A hospital has 14 measures for money and one for patients. It says: “We have all four perspectives, so our card is balanced.” Which objections are right?',
    'Weight is uneven, and two perspectives are empty', 'Balance means that each perspective is there with a few measures that matter.',
    ['None, as a card with 15 lines is always balanced', 'Counted lines.', 'The number of lines does not make a balance.'],
    ['Only that money should not be on the card at all', 'Dropped the financial side.', 'A hospital has to pay its bills. Money belongs on the card.'],
    ['Only that patients should not be asked at all', 'Dropped the customer side.', 'Those who are served are at the heart of the mission.']),
  scene('After training, faults fall by half as planned, but loyal buyers do not become more. A manager wants to stop using the scorecard, since “it does not work”. What is a better view?',
    'The card has worked: it has shown a wrong assumption', 'It reveals that fewer faults do not lead to loyalty here. The firm can now look for what does.',
    ['The training was useless, as buyers did not react', 'Blamed the link that held.', 'Faults fell by half, which was its purpose.'],
    ['Loyal buyers should be taken off the card at once', 'Removed the bad news.', 'Then nobody would notice that the plan does not work.'],
    ['Faults must fall to nil before one can judge', 'Went on in the same direction.', 'Halved faults without any effect point to another cause.']),
  scene('Head office sends each of its 40 shops the same card with the same targets. Shops at stations and shops in villages protest. What would you change?',
    'Common aims, but targets that suit each kind of shop', 'All serve the same strategy, but under different conditions.',
    ['Nothing, as the same rule for all is always fair', 'Took sameness for fairness.', 'A village shop cannot reach the sales of a station.'],
    ['Each shop should invent its own strategy', 'Gave up the common aim.', 'Then the 40 shops would run in 40 directions.'],
    ['Shops in villages should have no card at all', 'Left out a part of the firm.', 'They too need to know what matters.']),
  scene('A trust for the blind says: “Scorecards are for firms that want profit.” What is the best answer?',
    'It can use one, with its mission at the top', 'For such a body the mission stands above money, and the other views support it.',
    ['It is right, as a card must have profit at the top', 'Took one form for the only one.', 'The order can be changed to suit the purpose.'],
    ['It should first turn into a firm that seeks profit', 'Changed the body to fit the tool.', 'The tool has to fit the body.'],
    ['It should measure only the gifts that it receives', 'Reduced it to money.', 'Gifts are a means. They do not show what the trust achieves.']),
];
const use = sceneTemplate({ id: 'S04.scorecard-in-use', conceptId: 'c7', difficulty: 'complex', scenes: USE, hints: ['Does the card come from the strategy, do people know it, and is it talked about?'] });

export const mapTemplates: Template[] = atTwoMarks([link, maps, mapStatements, gaps, fits, way, pace, behind, depts, use]);
