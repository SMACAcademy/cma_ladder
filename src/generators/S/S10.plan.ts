/** S10 templates, first half: the five steps (c1), planned and unplanned strategies (c2), scenario planning (c3), ways to find alternatives (c4). */
import { table } from '@/content/rich';
import type { Template } from '../api';
import { pickFirm } from '../C/costing.shared';
import { atTwoMarks, classifyTemplate, computedTextTemplate, err, fact, factTemplate, item, missingTemplate, pickTemplate, placed, scene, sceneTemplate, sortTemplate, sorted, statementsTemplate, type Category, type Fact, type Scene, type Sorted } from './S06.kit';

// ---------------------------------------------------------------- c1

export type Stage = 'mission' | 'outer' | 'inner' | 'choice' | 'action';
export const STAGES: Record<Stage, Category> = {
  mission: { label: 'Mission and major goals', means: 'This step settles why the firm exists and what it wants to reach.' },
  outer: { label: 'External analysis', means: 'External analysis looks for opportunities and threats around the firm.' },
  inner: { label: 'Internal analysis', means: 'Internal analysis looks for strengths and weaknesses of the firm itself.' },
  choice: { label: 'Choice of strategies', means: 'Here several possible strategies are compared, and the best set is chosen.' },
  action: { label: 'Implementation', means: 'Implementation puts the chosen strategy into action.' },
};
export const STAGE_ITEMS: Sorted<Stage>[] = [
  sorted('mission', 'choice', 'The founders write down for whom the clinic is there', 'The founders of a clinic write down for whom it is there and what it holds dear.', 'They settle the reason for its existence and its values.'),
  sorted('mission', 'choice', 'The board agrees to be the leader in clean stoves by 2035', 'The board of a stove maker agrees: “By 2035 we want to be the leader in clean stoves.”', 'A state that is wished for in the future is being fixed. How to get there is still open.'),
  sorted('mission', 'action', 'A school states what it wants to be in ten years', 'A school states what it wants to be in ten years, before anyone speaks of ways to get there.', 'The aim comes first and guides all that follows.'),
  sorted('outer', 'inner', 'A team studies new laws and the plans of rivals', 'A team at a dye works studies new laws and the plans of rivals.', 'Laws and rivals lie outside the firm.'),
  sorted('outer', 'mission', 'Managers ask how the ageing of the country will change demand', 'Managers of a bus firm ask how the ageing of the country will change demand.', 'They look at a force around the firm.'),
  sorted('outer', 'inner', 'The firm finds out who might enter its trade next year', 'A courier finds out which firms might enter its trade next year.', 'Possible newcomers are a part of the surroundings.'),
  sorted('inner', 'outer', 'Each department lists what it does better than others', 'Each department of a hotel lists what it does better and worse than other hotels.', 'The firm looks at its own abilities.'),
  sorted('inner', 'outer', 'A press compares its cost per book with that of others', 'A press compares its cost per book and the age of its machines with those of other presses.', 'It wants to know how strong it is itself.'),
  sorted('inner', 'action', 'The firm checks whether its people have the skills it needs', 'A software firm checks which skills its people have and which are lacking.', 'Skills of its own people are strengths or weaknesses.'),
  sorted('choice', 'action', 'The board weighs three ways to grow and settles on one', 'The board of a dairy weighs three ways to grow against one another and settles on one.', 'Possible strategies are compared, and one is picked.'),
  sorted('choice', 'mission', 'Managers ask which plan uses the skill and the new demand best', 'Managers of a weaver ask which of four plans makes the best use of its skill and of the new demand.', 'They match what is inside with what is outside, in order to pick a plan.'),
  sorted('choice', 'inner', 'Two plans are dropped because they do not fit the mission', 'Two out of five plans of a book shop are dropped because they do not fit its mission.', 'The list of possible strategies is being narrowed down.'),
  sorted('action', 'choice', 'The firm hires staff and opens the branches it has decided on', 'A bank hires staff and opens the twelve branches on which it has decided.', 'The decision has been made. Now it is carried out.'),
  sorted('action', 'choice', 'New reporting lines are set up to suit the strategy', 'A tile maker sets up new departments and reports, so that the chosen strategy can work.', 'Structure and control are arranged for the strategy.'),
  sorted('action', 'inner', 'The weak unit is sold, as the plan demands', 'A group sells a weak unit, as its new plan demands.', 'The sale carries out what has been decided.'),
];
const which = sortTemplate<Stage>({
  id: 'S10.which-step', conceptId: 'c1', difficulty: 'easy', cats: STAGES, items: STAGE_ITEMS,
  ask: 'To which step of formal strategic planning does this belong?',
  hints: ['Aim, look outside, look inside, choose, act: which of them is going on?'],
});
const missing = missingTemplate<Stage>({
  id: 'S10.missing-step', conceptId: 'c1', difficulty: 'medium', cats: STAGES, items: STAGE_ITEMS,
  intro: () => 'Four firms are at work on their strategic plans, each at another step:',
  ask: 'Which of the five steps of formal strategic planning does none of them show?',
  hints: ['Write the name of the step beside each line. One of the five is left.'],
});

export const PROCESS: Fact[] = [
  fact('Formal strategic planning begins with the mission and the major goals.', 'Formal strategic planning begins with the sale of weak units.', 'Only when the aim is clear can opportunities and threats be recognised as such.'),
  fact('External analysis looks for opportunities and threats.', 'External analysis looks for strengths and weaknesses.', 'It covers the industry, the country and the wider world.'),
  fact('Internal analysis looks at resources, abilities and skills of the firm.', 'Internal analysis looks at laws, rivals and buyers.', 'It shows what the firm is good at and what it lacks.'),
  fact('The strategies chosen must be in line with the mission and the major goals.', 'The strategies chosen replace the mission and the major goals.', 'A profitable plan that leads away from the aim of the firm is the wrong plan.'),
  fact('Several possible strategies are compared before some are chosen.', 'The first strategy that comes to mind is chosen, to save time.', 'Without a comparison nobody can know whether a better one was at hand.'),
  fact('The strategies of a firm must fit together.', 'The strategies of a firm should work against one another.', 'Low prices and a costly service for each buyer, for example, are hard to join.'),
  fact('Implementation includes a structure and controls that suit the strategy.', 'Implementation ends with the printing of the plan.', 'People, reports, rewards and departments must help to carry out the plan.'),
  fact('Results are reported back and used for the next round of planning.', 'Results are kept from the planners so that the plan stays as it is.', 'This is the feedback loop. It makes planning a continuous process.'),
  fact('The feedback may show that goals or strategies have to be changed.', 'The feedback may be used only to praise the plan.', 'Top managers can confirm the present way or choose another.'),
  fact('Strategic planning never really ends.', 'Strategic planning ends once a strategy has been put into action.', 'The world and the firm go on changing, and so must the plan.'),
  fact('A look at strengths, weaknesses, opportunities and threats prepares the choice of strategies.', 'A look at strengths, weaknesses, opportunities and threats follows the implementation.', 'The choice tries to match the firm with its surroundings.'),
  fact('To implement a strategy may mean to buy another firm or to give up a part of its own business.', 'To implement a strategy means only to change the advertising.', 'Quality programmes, new prices, new products and new structures are other examples.'),
];
const process = factTemplate({ id: 'S10.true-of-the-steps', conceptId: 'c1', difficulty: 'easy', about: 'formal strategic planning', facts: PROCESS, hints: ['Aim, outside, inside, choice, action, and back to the beginning.'] });
const processStatements = statementsTemplate({ id: 'S10.statements-on-the-steps', conceptId: 'c1', difficulty: 'complex', about: 'formal strategic planning', facts: PROCESS, hints: ['Which step comes when, and what does it look for?'] });

// ---------------------------------------------------------------- c2

type Origin = 'plan' | 'below' | 'luck' | 'event';
export const ORIGIN_ITEMS = [
  item<Origin>('For two years the board of a cement firm studied markets and its own strengths. It then chose to enter Nepal, and did so on the day that the plan had set.', 'plan', 'event', 'Analysis, choice and action follow one another as the plan demands.'),
  item<Origin>('Top management of a hotel chain compared six ways to grow, chose hill towns, and has now built the ten hotels foreseen for this year.', 'plan', 'below', 'The top decided after a comparison, and the decision was carried out.'),
  item<Origin>('A bank’s five-year plan foresaw branches in villages. All forty have been opened on time and work as expected.', 'plan', 'luck', 'What was planned has been done.'),
  item<Origin>('A dairy’s directors set the aim “cheese by 2028”, tested three products and launched the best one in 2028.', 'plan', 'below', 'The way from the aim to the product was laid out beforehand.'),
  item<Origin>('A counter clerk of a bus firm began to hold seats for hospital patients. Others copied it, and today such trips bring a third of the sales.', 'below', 'luck', 'The idea came from a clerk and spread upwards. No director had planned it.'),
  item<Origin>('Engineers of a pump maker built a small pump for gardens in their spare hours, against the wish of the top. Now it is the main product.', 'below', 'plan', 'The initiative came from people in the middle of the firm.'),
  item<Origin>('A branch of a grocer brought orders to old people’s homes without asking anyone. The board noticed the good figures and told all branches to do the same.', 'below', 'event', 'The branch acted first, and the board followed.'),
  item<Origin>('The night shift of a bakery sold leftover dough to cafés. Head office heard of it a year later and made it a business of its own.', 'below', 'luck', 'The people of the night shift had the idea and carried it out themselves.'),
  item<Origin>('While looking for a stronger glue, a chemist mixed one that hardly sticks. It turned out to be perfect for notes that can be taken off again.', 'luck', 'below', 'Nobody had looked for this. A mishap turned out to be useful.'),
  item<Origin>('A batch of soap was stirred too long by mistake and floated. Buyers loved it, and floating soap became the main product.', 'luck', 'event', 'A mistake brought about a success.'),
  item<Origin>('A dye for cloth was spilt on a plate and showed cracks in the metal. The firm now lives on testing metals.', 'luck', 'plan', 'The use was found by accident.'),
  item<Origin>('A tea seller sent out samples in small silk bags. Buyers misunderstood and dipped the bags in hot water. The seller made a business of it.', 'luck', 'below', 'A misunderstanding by buyers opened a business for which nobody had looked.'),
  item<Origin>('A flood cut the only road overnight. The plan for the year was void, and the firm began to deliver by boat. It still does so today.', 'event', 'plan', 'Something that no plan had foreseen forced a new way.'),
  item<Origin>('An illness closed all cinemas in a week. The chain dropped its plan and began to show films in open fields.', 'event', 'luck', 'A sudden event in the surroundings made the plan useless.'),
  item<Origin>('The state changed the tax overnight, and the product that the plan was built on no longer paid. The board had to choose a new one within days.', 'event', 'plan', 'The world had changed in a way that nobody could foresee.'),
  item<Origin>('War closed the port through which a spice firm sold everything. Within a month it had to find buyers at home.', 'event', 'below', 'The plan was overtaken by an event outside the firm.'),
];
const origin = classifyTemplate<Origin>({
  id: 'S10.how-the-strategy-arose', conceptId: 'c2', difficulty: 'medium', items: ORIGIN_ITEMS,
  cats: {
    plan: { label: 'A formal plan of the top', means: 'In a formal plan, the top analyses, chooses, and has the choice carried out.' },
    below: { label: 'An idea from lower levels', means: 'Here people below the top have the idea and start it on their own.' },
    luck: { label: 'A lucky find', means: 'In a lucky find, also called serendipity, something useful turns up that nobody was looking for.' },
    event: { label: 'An answer to an unforeseen event', means: 'Here a sudden change around the firm makes the plan useless and forces a new way.' },
  },
  ask: 'How did this strategy come about?',
  hints: ['Who or what gave the push: the board, people below it, an accident in the work, or an event outside?'],
});

type Planner = 'tower' | 'spread';
export const PLANNERS = [
  item<Planner>('Six people at head office write the plan and send it to all units on 1 April', 'tower', 'spread', 'The units learn of the plan only when it is finished.'),
  item<Planner>('The planners have not visited a plant for five years', 'tower', 'spread', 'The plan is made far from the work.'),
  item<Planner>('A unit head hears from the newspaper that the unit is to double its output', 'tower', 'spread', 'Those who must act have not been asked.'),
  item<Planner>('Questions of the works about the plan are answered with “It has been decided”', 'tower', 'spread', 'Knowledge from below finds no way to the top.'),
  item<Planner>('Only directors may speak of strategy; for all others it is “not their business”', 'tower', 'spread', 'Planning is treated as a matter for the top alone.'),
  item<Planner>('The plan names prices for villages in which none of its writers has ever been', 'tower', 'spread', 'The writers do not know the market for which they plan.'),
  item<Planner>('Each unit writes its own plan within the broad goals of the board', 'spread', 'tower', 'Those near the market do the planning, and the top sets the frame.'),
  item<Planner>('Planners of head office help the unit heads with figures and methods', 'spread', 'tower', 'Head office supports the units and does not plan in their place.'),
  item<Planner>('Heads of sales and production bring their own proposals to the yearly round', 'spread', 'tower', 'Managers of the functions take part.'),
  item<Planner>('The board sets the goals and the funds, and the regions work out how to get there', 'spread', 'tower', 'The way is planned where the facts are known.'),
  item<Planner>('The plan is changed after shop managers show that it would drive away regular buyers', 'spread', 'tower', 'Knowledge from below shapes the plan.'),
  item<Planner>('Foremen and engineers sit in the group that draws up the plan for the plant', 'spread', 'tower', 'People from several levels plan together.'),
];
const planners = pickTemplate<Planner>({
  id: 'S10.pick-who-plans', conceptId: 'c2', difficulty: 'easy', items: PLANNERS,
  cats: {
    tower: { label: 'Ivory tower', means: 'The top plans alone, far from the facts.', chosen: 'Took planning on many levels for planning in an ivory tower.' },
    spread: { label: 'Decentralised planning', means: 'Managers of all levels take part, and the top sets the frame.', chosen: 'Took planning in an ivory tower for decentralised planning.' },
  },
  asks: { tower: 'Which of these is a sign of planning in an **ivory tower**?', spread: 'Which of these is a sign of **decentralised** planning?' },
  hints: ['Do those who know the work take part, or do they only receive the plan?'],
});

export const CRITICS: Fact[] = [
  fact('Even a careful plan can be upset by events that nobody foresaw.', 'A careful plan makes sure that nothing unforeseen will happen.', 'The world cannot be fully predicted. This is one objection to the formal model.'),
  fact('Many good strategies begin with people below the top.', 'Good strategies can begin only with the board.', 'Those who meet buyers and machines every day often see chances first.'),
  fact('Some successful strategies come from a lucky find.', 'No successful strategy has ever come from a lucky find.', 'The art is to notice that something unplanned is useful, and to act on it.'),
  fact('A plan made far from daily work may do more harm than good.', 'A plan is better the less its writers know of daily work.', 'In an ivory tower, planners miss what everyone in the works could have told them.'),
  fact('In decentralised planning the top sets broad goals and provides means.', 'In decentralised planning the top has nothing to say.', 'It helps the units to plan and sees to it that the parts fit together.'),
  fact('Managers of units and functions are closest to the facts.', 'Head office is always closest to the facts.', 'For this reason a good part of the planning should be done by them.'),
  fact('Planners at head office can act as helpers of those who plan in the units.', 'Planners at head office should write the plans of the units in secret.', 'They bring methods, figures and time. The units bring their knowledge of the work.'),
  fact('The criticism of formal planning does not mean that a firm should do without plans.', 'The criticism of formal planning means that a firm should do without plans.', 'It means that plans should leave room for surprises and for ideas from below.'),
  fact('The formal model takes planning to be rational and well ordered.', 'The formal model takes planning to be a matter of luck.', 'It goes from the aim through analysis to choice and action.'),
  fact('A strategy that was never planned can still become the strategy of a firm.', 'Only what stands in the plan can become the strategy of a firm.', 'A pattern that works is often recognised and taken up afterwards.'),
  fact('People carry out a plan more willingly if they have helped to make it.', 'People carry out a plan more willingly if it comes as a surprise.', 'They understand the reasons and see their own knowledge in it.'),
  fact('An unforeseen event can open a chance as well as close one.', 'An unforeseen event can only do harm.', 'Whoever reacts quickly may find a business that was not there before.'),
];
const critics = factTemplate({ id: 'S10.true-of-planning-and-its-critics', conceptId: 'c2', difficulty: 'medium', about: 'formal planning and its critics', facts: CRITICS, hints: ['Three objections: surprises, ideas from below, and luck.'] });

// ---------------------------------------------------------------- c3

export const SIGNPOSTS: Scene[] = [
  scene('A maker of petrol scooters has written a scenario “Within six years most new scooters are electric”. Which figure is the best **signpost** for it?',
    'Share of electric ones among new scooters each month', 'It shows early and directly whether the world is moving towards this scenario.',
    ['Its own sales of petrol scooters in each month of the year', 'Looked at the firm instead of the scenario.', 'Its own sales can fall for many reasons. They do not show what buyers choose instead.'],
    ['Number of scooters of all kinds on the road today', 'Took the total for the change.', 'The total says nothing about the kind that is newly bought.'],
    ['Profit per scooter that the board has set as a goal', 'Took a goal for a sign.', 'A goal says what the firm wants, not what is happening.']),
  scene('A chain of coaching halls has a scenario “Pupils learn mainly at home by phone”. Which figure is the best **signpost**?',
    'Hours a week that pupils learn by phone', 'The figure moves as soon as the habit changes, long before the halls are empty.',
    ['Seats in all of the halls that belong to the chain', 'Counted what the firm owns.', 'The number of seats changes only when the chain builds or closes halls.'],
    ['Pass marks of last year’s pupils', 'Chose a figure on quality.', 'Marks do not show where and how pupils learn.'],
    ['Price of chalk and boards this year', 'Chose a cost of the firm.', 'It does not depend on how pupils learn.']),
  scene('A resort in the hills has a pessimistic scenario “Hardly any snow by 2035”. Which figure is the best **signpost**?',
    'Days with snow on the slopes each winter', 'It shows step by step whether the feared future is coming.',
    ['Guests in the summer of this year', 'Chose the wrong season.', 'Summer guests come whether there will be snow or not.'],
    ['Rooms that were painted since last winter', 'Counted the firm’s own work.', 'It has nothing to do with the weather to come.'],
    ['Wages of ski teachers in other countries', 'Chose a figure from elsewhere.', 'It does not tell what happens on these slopes.']),
  scene('A bank fears a scenario “Shops take payment only by phone”. Which figure is the best **signpost**?',
    'Part of all shop payments made by phone', 'It measures the change on which the scenario rests.',
    ['Number of branches that the bank runs', 'Looked at its own buildings.', 'The bank decides on them itself.'],
    ['Interest paid on deposits for ten years', 'Chose a figure on another subject.', 'Interest does not show how people pay in shops.'],
    ['Age of the bank’s own cash machines', 'Looked at its own equipment.', 'Old machines do not show what customers do in shops.']),
  scene('A maker of diesel pumps has a scenario “Farmers pump with sunlight”. Which figure is the best **signpost**?',
    'New solar pumps put up in the state each quarter', 'It rises early if the scenario is on its way.',
    ['Rain that fell in the state during each of the last years', 'Chose what moves demand for all pumps.', 'Little rain sells pumps of every kind. It does not show which kind.'],
    ['Diesel pumps that the firm holds in stock', 'Looked into its own store.', 'Stock also depends on how much the firm has made.'],
    ['Farms that the state had at the last census', 'Chose a figure that hardly moves.', 'The number of farms does not show how they pump.']),
  scene('A publisher has an optimistic scenario “Parents return to printed books”. Which figure is the best **signpost**?',
    'Printed children’s books sold in all shops a month', 'If parents return, this figure rises first.',
    ['Titles that the publisher plans to bring out next year', 'Took its own plan for a sign from outside.', 'The plan shows what the publisher hopes.'],
    ['Children who were born in the country last year', 'Chose the number of possible readers.', 'More children do not mean more printed books.'],
    ['Price that the publisher pays for its paper', 'Chose a cost.', 'Paper can become dearer for many other reasons.']),
  scene('A tiffin service has a scenario “Offices close, people work from home”. Which figure is the best **signpost**?',
    'Desks in the city’s offices that are used on a weekday', 'Empty desks show the change before orders fall.',
    ['Dishes that stand on the menu of the service this month', 'Looked at its own offer.', 'The menu does not show where people work.'],
    ['Price of vegetables at the city’s main market', 'Chose a cost.', 'It moves with the harvest and not with the place of work.'],
    ['Tiffin boxes that the service owns altogether', 'Counted its equipment.', 'The boxes say nothing about where customers will be.']),
  scene('A sugar mill has a scenario “A heavy tax on sweet drinks cuts demand”. Which is the best **signpost**?',
    'Steps that lawmakers take towards such a tax', 'Drafts, debates and dates show how near the scenario is.',
    ['Tonnes of cane that the mill can crush a day', 'Looked at its own plant.', 'The plant does not influence whether the tax will come.'],
    ['Sugar that a cook needs for a kilo of sweets', 'Chose a figure that does not change.', 'A recipe does not show what lawmakers plan.'],
    ['Profit of the mill in the last three years', 'Looked back at the firm.', 'Past profit does not tell of a tax to come.']),
  scene('A wedding hall has a pessimistic scenario “Families hold much smaller weddings”. Which figure is the best **signpost**?',
    'Guests per wedding in the town, year by year', 'It shows directly whether the feared habit spreads.',
    ['Weddings held in the town, year by year', 'Took the number for the size.', 'There may be as many weddings as before, each with fewer guests.'],
    ['Chairs that the hall has bought this year', 'Looked at its own purchases.', 'The hall buys chairs by its own decision.'],
    ['Price of flowers in the wedding season', 'Chose a cost.', 'Flowers can become dearer although weddings stay large.']),
  scene('A furniture maker has an optimistic scenario “A wave of new flats brings buyers”. Which figure is the best **signpost**?',
    'Permits for new flats given out each month', 'Permits come a year or two before people move in and buy furniture.',
    ['Furniture that the firm sold last month', 'Chose a figure that comes too late.', 'When its own sales rise, the wave is already there. A signpost should warn earlier.'],
    ['Flats that were built in the past century', 'Looked back.', 'Old flats do not announce new buyers.'],
    ['Sorts of wood that the firm has in stock', 'Looked into its own store.', 'It has nothing to do with new flats.']),
  scene('A private hospital has a scenario “The state pays for treatment in every hospital”. Which is the best **signpost**?',
    'Money that the state sets aside for such a scheme', 'Without funds in the budget the scenario is far off. With them it is near.',
    ['Beds that are free in the hospital tonight', 'Looked at its own beds.', 'They change every day, whatever the state plans.'],
    ['Doctors who left the hospital this year', 'Chose a figure on its own staff.', 'It does not show what the state will do.'],
    ['Letters of thanks that patients have sent', 'Chose a figure on quality.', 'They are pleasant, but tell nothing about the scheme.']),
  scene('A maker of glass bottles has a scenario “Plastic bottles are banned”. Its team watches the price of sand, as glass is made of it. What is wrong with this signpost?',
    'It does not show whether the ban is coming', 'A signpost must follow the scenario. Here, drafts of the law would do.',
    ['It is a figure from outside the firm', 'Wanted a figure of the firm itself.', 'A signpost for a change outside must come from outside.'],
    ['It can be looked up without any effort', 'Took “easy” for “useless”.', 'That a figure is easy to find is good. It must also fit.'],
    ['It has a bearing on the cost of its glass', 'Took a true remark for the fault.', 'It matters for costs, but the question is whether plastic will be banned.']),
];
const signpost = sceneTemplate({ id: 'S10.signpost', conceptId: 'c3', difficulty: 'medium', scenes: SIGNPOSTS, hints: ['Which figure would move first if this future were on its way?'] });

const PLANS = ['Buy a rival', 'Open small shops', 'Sell by phone', 'Build a second plant', 'Rent machines out', 'Enter a new state', 'Make parts for others', 'Join hands with a chain', 'Launch a cheap line', 'Train and sell service'] as const;
const robust = computedTextTemplate({
  id: 'S10.plan-for-every-scenario', conceptId: 'c3', difficulty: 'complex',
  build(rng) {
    const [safe, bold, close, bad] = rng.shuffle(PLANS).slice(0, 4) as [string, string, string, string];
    const floor = rng.step(20, 40, 5);
    // Profit in the optimistic, the middle and the pessimistic scenario.
    const rows: Record<string, [number, number, number]> = {
      [safe]: [floor + rng.int(20, 34), floor + rng.int(8, 16), floor + rng.int(1, 6)],
      [bold]: [floor + rng.int(130, 170), floor + rng.int(28, 45), -rng.int(10, 30)],
      [close]: [floor + rng.int(45, 60), floor + rng.int(18, 26), floor - rng.int(3, 9)],
      [bad]: [floor + rng.int(2, 10), floor - rng.int(2, 8), floor + rng.int(8, 14)],
    };
    const order = rng.shuffle(Object.keys(rows));
    const row = (x: string) => rows[x] as [number, number, number];
    const shown = (n: number) => (n < 0 ? `−${-n}` : String(n));
    return {
      text: `${pickFirm(rng)} has tested four strategies in three scenarios. The table shows the yearly profit in ₹ crore. The board will accept only a strategy that brings at least **₹ ${floor} crore in every scenario**. Which one is it?`,
      tables: [table(['Strategy', 'Optimistic', 'Middle', 'Pessimistic'], order.map((x) => [x, ...row(x).map(shown)]))],
      conventions: ['The board does not know which scenario will come.'],
      hints: ['Look at the lowest figure of each row, wherever it stands.'],
      working: order.map((x) => ({ title: x, text: `Lowest profit ${shown(Math.min(...row(x)))}: ${Math.min(...row(x)) >= floor ? 'accepted' : 'not accepted'}` })),
      explanation: `${safe}. Its lowest profit is ₹ ${Math.min(...row(safe))} crore. A strategy that does fairly well in all futures can be better than one that shines in a single one.`,
      correct: safe,
      errors: [
        err(bold, 'Went by the best case, or by the total.', `It is splendid in the optimistic scenario but loses ₹ ${-row(bold)[2]} crore in the pessimistic one.`, true),
        err(close, 'Overlooked the pessimistic scenario.', `It brings only ₹ ${row(close)[2]} crore there, less than ₹ ${floor} crore.`),
        err(bad, 'Looked only at the pessimistic scenario.', `It is best there, but in the middle scenario it brings only ₹ ${row(bad)[1]} crore.`),
      ],
    };
  },
  check(q) {
    const floor = Number(/at least \*\*₹ (\d+) crore/.exec(q.prompt.text)?.[1]);
    const hits = (q.prompt.tables?.[0]?.rows ?? []).filter((r) => r.slice(1).every((x) => Number(x.replace('−', '-')) >= floor));
    return hits.length === 1 ? (hits[0]?.[0] ?? '') : '';
  },
});

// ---------------------------------------------------------------- c4

export type Way = 'owner' | 'storm' | 'retreat' | 'consultant' | 'joint';
export const WAY_ITEMS: Sorted<Way>[] = [
  placed('owner', 'storm', 'A shop with four helpers wants to grow. The person who founded it thinks it over on Sunday and has made up a list of three ways by evening.', 'In a small firm one person does this work.'),
  placed('owner', 'consultant', 'In a small bakery nobody holds meetings. Whether it should add cakes or open a second shop is settled by the person to whom it belongs.', 'The person at the head of a small firm finds and weighs the options alone.'),
  placed('owner', 'storm', 'A workshop with six people looks for new products. Its head notes the ideas in a small book and speaks to no one about them.', 'One person looks for the alternatives.'),
  placed('storm', 'retreat', 'Eight managers sit in the meeting room and call out ideas as fast as they come. All are written on the board, and nobody may judge them yet.', 'First collect without judging, then sift: this is how the method works.'),
  placed('storm', 'joint', 'After an hour the managers have 45 ideas on the wall, some of them mad. Only now do they begin to cross out and to compare.', 'Collecting and judging are kept apart.'),
  placed('storm', 'retreat', '“No criticism before lunch!”, says the chair. The managers throw in whatever comes to mind.', 'Free flow of ideas comes first, criticism later.'),
  placed('retreat', 'storm', 'The directors leave the office for three days and discuss the future of the firm in a quiet guest house, with phones switched off.', 'They go away so that daily work does not disturb their thoughts.', 'joint'),
  placed('retreat', 'joint', 'Once a year the top team drives to a hill resort. Each member presents a picture of the future and a course of action for it.', 'The meeting takes place away from work, among the executives.', 'storm'),
  placed('retreat', 'consultant', 'Because the office kept interrupting them, the executives now hold their talks on strategy in a hotel by a lake.', 'The place away from work is what matters.', 'joint'),
  placed('consultant', 'joint', 'A firm that advises others gets the order to work out possible strategies on its own. It hands over its report after two months.', 'An outsider does the whole work and brings a fresh view.'),
  placed('consultant', 'joint', 'The board feels blind to its own habits. It asks an adviser who has never worked in this trade to draw up new directions alone.', 'The view from outside is wanted.'),
  placed('consultant', 'retreat', 'The managers take no part. An expert from another city studies the firm and lists five courses of action.', 'The expert works without the people of the firm.'),
  placed('joint', 'consultant', 'An adviser from outside and five managers of the firm work side by side for a month and present their alternatives together.', 'New ideas from outside meet knowledge from inside.'),
  placed('joint', 'consultant', 'The adviser brings bold ideas. The engineers of the firm, who sit in the same team, say at once what would work here.', 'Outsider and insiders form one team.'),
  placed('joint', 'consultant', 'The last report of an adviser was brilliant, but nothing in it could be done. This time three of the firm’s own managers are put into the adviser’s team.', 'The mixture should give new and workable solutions.'),
];
const way = sortTemplate<Way>({
  id: 'S10.which-way-to-alternatives', conceptId: 'c4', difficulty: 'medium', items: WAY_ITEMS,
  cats: {
    owner: { label: 'The owner alone', means: 'In small firms the owner or head finds and weighs the options without a set procedure.' },
    storm: { label: 'Brainstorming session', means: 'In brainstorming, a group first collects ideas freely and judges them later.' },
    retreat: { label: 'Special meeting away from work', means: 'For a special meeting the top people leave the office, so that nothing disturbs them.' },
    consultant: { label: 'Outside consultant', means: 'An outside consultant works out the options alone and brings a fresh view.' },
    joint: { label: 'Joint meeting with a consultant', means: 'In joint meetings a consultant and people of the firm work out the options together.' },
  },
  ask: 'Which way of finding strategic alternatives is this?',
  hints: ['Who takes part, and what is special about it: the place, the rule, or the mixture?'],
});

export const OPTIONS: Fact[] = [
  fact('Strategic alternatives are different courses of action by which a firm can reach its aims.', 'Strategic alternatives are different aims among which a firm can choose.', 'The aim stays the same. The ways to it differ.'),
  fact('How alternatives are found depends on the size of the firm.', 'How alternatives are found is the same in every firm.', 'It also depends on the style of its managers and on its industry.'),
  fact('In a small firm the owner often decides alone on new businesses.', 'In a small firm a planning department decides on new businesses.', 'There is one person who knows the whole firm and carries the risk.'),
  fact('In brainstorming, ideas are first collected without judging them.', 'In brainstorming, each idea is judged before the next one is heard.', 'Early criticism would silence people, and good ideas would be lost.'),
  fact('After brainstorming, each idea is looked at closely.', 'After brainstorming, all ideas are carried out.', 'Those that seem promising are studied further, the others are dropped.'),
  fact('A meeting away from the office protects thinking from daily interruptions.', 'A meeting away from the office is held so that daily work goes on there.', 'Strategy needs time without phone calls and visitors.'),
  fact('An outside consultant may see what people in the firm no longer notice.', 'An outside consultant knows the firm better than its own people.', 'A stranger is not bound by its habits, but has to learn how it works.'),
  fact('Joint meetings mix new ideas from outside with knowledge from inside.', 'Joint meetings keep the people of the firm away from the consultant.', 'So the ideas are fresh and can still be carried out.'),
  fact('A choice needs at least two real alternatives.', 'A choice is best if only one alternative is known.', 'With a single plan on the table, there is nothing with which it could be compared.'),
  fact('To give up a business can be one of the alternatives.', 'To give up a business is never a strategic alternative.', 'So can new markets, new products, a merger or simply going on as before.'),
  fact('Alternatives must be feasible for the firm.', 'Alternatives must be out of reach, so that they inspire people.', 'What it cannot pay for or carry out is no course of action for it.'),
  fact('The results of outside and inside analysis supply material for alternatives.', 'The search for alternatives should ignore outside and inside analysis.', 'A new chance outside or a strength inside suggests what might be done.'),
];
const options = factTemplate({ id: 'S10.true-of-alternatives', conceptId: 'c4', difficulty: 'easy', about: 'strategic alternatives', facts: OPTIONS, hints: ['Different ways to the same aim. Who finds them, and how?'] });

export const planTemplates: Template[] = atTwoMarks([which, missing, process, processStatements, origin, planners, critics, signpost, robust, way, options]);
