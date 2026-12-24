/** S01 word templates, first half: what a strategy is (c1), what makes one good (c2), and the levels and directions of strategy (c4). */
import type { Template } from '../api';
import { atTwoMarks, classifyTemplate, fact, factTemplate, item, pickTemplate, scene, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './S01.kit';

// ---------------------------------------------------------------- c1

export const NATURE: Fact[] = [
  fact('Strategic decisions shape the direction of a firm for years.', 'Strategic decisions shape the work of a firm for some days.', 'What is settled for some days is a matter of daily operations.'),
  fact('A strategy settles in which markets a firm will work and in which it will not.', 'A strategy leaves open in which markets a firm will work.', 'The scope of the firm, its range of goods, buyers and regions, is one of the main things to be settled.'),
  fact('Strategic decisions are usually made without knowing exactly how things will turn out.', 'Strategic decisions are made only when all their results are known.', 'They look years ahead, and rivals, buyers and laws may change in that time.'),
  fact('A strategic decision usually affects several departments at once.', 'A strategic decision usually stays within one department.', 'A new market, for example, touches buying, production, staff and finance, so their plans must be joined.'),
  fact('Strategic decisions often lead to further decisions in daily work.', 'Strategic decisions leave the decisions of daily work as they were.', 'A choice for low prices, say, changes what is bought, how machines run and how many people serve.'),
  fact('The values of owners and other powerful groups influence a strategy.', 'Only prices and costs influence a strategy, and values play no part.', 'A founding family, for example, may refuse a profitable trade that it thinks harmful.'),
  fact('A strategy tries to match what the firm has with what goes on around it.', 'A strategy looks at what the firm has and leaves its surroundings aside.', 'A strength is worth something only where buyers want it and rivals lack it.'),
  fact('A firm can use its strengths to create openings that did not exist before.', 'A firm can only wait for openings that others have created.', 'This is called stretch: known skills are put to a new use.'),
  fact('Carrying out a strategy may call for large changes in resources.', 'Carrying out a strategy never needs more than the present resources.', 'New plants, new skills or new funds may be needed, and old ones may have to go.'),
  fact('The main purpose of a strategy is to gain an advantage over rivals.', 'The main purpose of a strategy is to fill in the yearly budget.', 'Buyers need a reason to choose this firm and not another. A budget only puts plans into figures.'),
  fact('A strategy and a plan are not the same thing.', 'Any plan for the future is a strategy.', 'A timetable for repainting the works is a plan too, but it gives no advantage and sets no direction.'),
  fact('Middle managers and staff also carry and help to shape a strategy.', 'A strategy concerns the top managers alone.', 'Those who meet buyers and run machines put it into practice, and they often see new openings first.'),
  fact('Strategic decisions often bring change inside the firm and in its ties with others.', 'Strategic decisions leave the firm and its ties with others unchanged.', 'New aims may need new structures, new partners and new habits.'),
];
const nature = factTemplate({ id: 'S01.true-nature-of-strategy', conceptId: 'c1', difficulty: 'easy', about: 'strategy and strategic decisions', facts: NATURE, hints: ['Think of long range, whole firm and uncertain future.'] });

type Kind = 'strategic' | 'daily';
const strategicOrDaily = pickTemplate<Kind>({
  id: 'S01.pick-the-strategic-decision',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    strategic: { label: 'Strategic decision', means: 'A strategic decision binds the whole firm for years.', chosen: 'Took a strategic decision for a daily one.' },
    daily: { label: 'Operational decision', means: 'An operational decision deals with the work at hand.', chosen: 'Took a daily decision for a strategic one.' },
  },
  asks: { strategic: 'Which of these decisions is a **strategic** one?', daily: 'Which of these decisions is an **operational** one, part of the daily running of the firm?' },
  hints: ['Which decision would still matter to the whole firm in five years?'],
  items: [
    item('A hotel group gives up city hotels and turns to hill resorts', 'strategic', 'daily', 'It changes the field in which the whole group works.'),
    item('A maker of petrol pumps puts its future into charging stations', 'strategic', 'daily', 'It sets a new direction for years to come.'),
    item('A family dairy decides to sell abroad for the first time', 'strategic', 'daily', 'A new region widens the scope of the firm.'),
    item('A cement firm buys its largest supplier of limestone', 'strategic', 'daily', 'The firm takes on a further stage of the trade for good.'),
    item('A clothing chain drops low prices and aims at fine tailoring', 'strategic', 'daily', 'It changes the way in which the chain competes.'),
    item('A bus company leaves long routes and serves only school traffic', 'strategic', 'daily', 'It settles what the company will no longer do.'),
    item('A bank decides to close its branches and work only by phone', 'strategic', 'daily', 'The whole way of doing business changes.'),
    item('A toy maker joins hands with a film studio for ten years', 'strategic', 'daily', 'The tie binds the firm for a long time and opens a new market.'),
    item('A hotel changes the turn in which its rooms are cleaned', 'daily', 'strategic', 'It can be changed again tomorrow and touches one task.'),
    item('A store orders more umbrellas because rain is forecast', 'daily', 'strategic', 'It deals with the stock of the next days.'),
    item('A foreman moves two workers from packing to loading', 'daily', 'strategic', 'It is a matter of one shift.'),
    item('A bank opens an extra counter on pension day', 'daily', 'strategic', 'It meets a rush that lasts for one day.'),
    item('A mill brings forward the oiling of a noisy loom', 'daily', 'strategic', 'It concerns one machine for one day.'),
    item('A bakery tells its van drivers which road to avoid today', 'daily', 'strategic', 'It is an instruction for today’s work.'),
    item('A press prints the exam papers before the wedding cards', 'daily', 'strategic', 'It only settles the turn of two jobs.'),
    item('A clinic asks patients who are late to take a new number', 'daily', 'strategic', 'It keeps the day’s queue in order.'),
  ],
});

type Drive = 'fit' | 'stretch' | 'power' | 'rival';
const drivers = classifyTemplate<Drive>({
  id: 'S01.what-drives-the-decision',
  conceptId: 'c1',
  difficulty: 'medium',
  cats: {
    fit: { label: 'Fit with a change outside', means: 'Fit is the driver when a change in law, taste, technology or prices calls for the step.' },
    stretch: { label: 'Stretch of a strength it has', means: 'Stretch is the driver when a skill or resource of the firm is put to a new use.' },
    power: { label: 'Values of those in power', means: 'Values are the driver when owners or other strong groups want the step because of what they believe in.' },
    rival: { label: 'A lead over certain rivals', means: 'A lead over rivals is the driver when the step is meant to do better than certain other firms.' },
  },
  ask: 'What mainly drives this strategic decision, as the scene tells it?',
  hints: ['Look for the reason that the scene itself gives.'],
  items: [
    item('From next April a new law bans thin plastic bags. A bag maker turns to paper bags before that day.', 'fit', 'rival', 'The new law outside the firm calls for the change.'),
    item('Young families in a town now cook less at home. A maker of spices begins to offer ready mixes.', 'fit', 'stretch', 'The habits of buyers have changed, and the firm follows them.'),
    item('The price of diesel has doubled. A transport firm rebuilds its whole network around rail.', 'fit', 'rival', 'A change in prices outside makes the old way too costly.'),
    item('Phones have replaced cameras for most people. A camera shop turns itself into a studio for portraits.', 'fit', 'stretch', 'A new technology took away the old trade.'),
    item('A maker of temple bells knows more about metals than anyone else in the district. It begins to cast parts for ships, for which nobody had asked it.', 'stretch', 'fit', 'A skill that the firm already has is put to a new use.'),
    item('A courier firm has a night network that stands idle by day. It builds a new medicine service on it.', 'stretch', 'fit', 'The firm makes more of a resource that it already owns.'),
    item('For forty years a seed firm has kept notes on the soil of each village. It now sells advice based on them.', 'stretch', 'rival', 'Old knowledge of the firm becomes a new service.'),
    item('The cooks of a hotel are famous for one sauce. The hotel bottles it and sells it across the country.', 'stretch', 'fit', 'A known strength of the hotel opens a market that it created itself.'),
    item('A founding family believes that tobacco does harm. Its stores give up tobacco, though it sold well.', 'power', 'fit', 'The belief of the owners decides, not the market.'),
    item('The members who own a dairy co-operative insist that no village be left out, even where milk is dear to collect.', 'power', 'rival', 'The step follows what the owners hold to be right.'),
    item('The largest shareholder of a mine wants no work in forests. The mine gives up two rich sites.', 'power', 'fit', 'A person with power in the firm sets the limit.'),
    item('The trust that owns a hospital was set up to serve the poor. It builds the new wing in the poorest ward of the city.', 'power', 'stretch', 'The values of the trust explain the choice.'),
    item('Two rivals deliver sofas in three weeks. A furniture maker reorganises its works so as to deliver in one.', 'rival', 'stretch', 'The step is measured against two other firms.'),
    item('A tea brand has lost buyers to one competitor with better packs. It redesigns its whole range to win them back.', 'rival', 'fit', 'The competitor’s success is the reason for the step.'),
    item('A coaching firm sees that its three competitors all teach large groups. It moves to groups of eight to stand out from them.', 'rival', 'power', 'The step is meant to set the firm apart from three others.'),
    item('A paint maker learns that its chief competitor needs five days for a special shade. It builds a plant that needs one.', 'rival', 'stretch', 'The new plant is built to beat a named competitor.'),
  ],
});

const natureTf = tfTemplate({ id: 'S01.tf-nature-of-strategy', conceptId: 'c1', difficulty: 'medium', facts: NATURE, hints: ['Ask whether the statement fits a decision such as “We leave the domestic market”.'] });

// ---------------------------------------------------------------- c2

type Piece = 'diag' | 'policy' | 'action' | 'wish';
const pieces = classifyTemplate<Piece>({
  id: 'S01.part-of-a-strategy',
  conceptId: 'c2',
  difficulty: 'medium',
  cats: {
    diag: { label: 'Diagnosis of the challenge', means: 'A diagnosis explains what stands in the way, and why.' },
    policy: { label: 'Guiding policy', means: 'A guiding policy sets the general approach to the challenge and leaves the single steps open.' },
    action: { label: 'Coherent action', means: 'A coherent action is a concrete step, with a place, people or money, that carries out the approach.' },
    wish: { label: 'Only a wish or slogan', means: 'A wish names something pleasant, but neither the obstacle nor a way past it.' },
  },
  ask: 'A good strategy has a diagnosis, a guiding policy and coherent actions. What is this line from a strategy paper?',
  hints: ['Does the line explain a problem, set an approach, name a step, or do none of these?'],
  items: [
    item('“We lose hotels as customers because our towels wear out after sixty washes and those of others after ninety.”', 'diag', 'policy', 'It says what goes wrong and what causes it.'),
    item('“Online shops take our younger readers, since they deliver in a day and we need five.”', 'diag', 'wish', 'It names the challenge and its cause.'),
    item('“Our costs are not the trouble. Doctors do not prescribe the drug because they have never heard of it.”', 'diag', 'policy', 'It finds the real obstacle among several possible ones.'),
    item('“Farmers buy our pumps once and then never again, as nobody mends them in the villages.”', 'diag', 'action', 'It explains why sales do not repeat.'),
    item('“In all we do, we will put speed of delivery before breadth of choice.”', 'policy', 'wish', 'It sets a priority that guides many later steps.'),
    item('“We will serve only small clinics, and leave large hospitals to others.”', 'policy', 'action', 'It gives the approach and rules something out. The steps are still to come.'),
    item('“We will win by making repairs easy rather than by making pumps cheap.”', 'policy', 'diag', 'It names the way to deal with the challenge in general.'),
    item('“From now on, we grow through partners in each state and not through branches of our own.”', 'policy', 'action', 'It sets the general way of growing.'),
    item('“By June, forty mechanics in twelve districts will be trained and given spare parts.”', 'action', 'policy', 'It is a concrete step with a date, places and people.'),
    item('“The loom shed gets six new looms in August, paid for by the sale of the old dye house.”', 'action', 'policy', 'It says what is done, when, and with which money.'),
    item('“Each small clinic will have one named adviser who calls every Monday.”', 'action', 'policy', 'It is a definite step that people can carry out.'),
    item('“We move the packing hall next to the airport and drop 200 of our 260 articles.”', 'action', 'diag', 'Two concrete steps that both serve quicker delivery.'),
    item('“We will be the best firm in the world in everything we touch.”', 'wish', 'policy', 'It names no obstacle and rules nothing out.'),
    item('“Our strategy is to grow by 40% with passion and team spirit.”', 'wish', 'policy', 'A growth figure with fine words does not say how.'),
    item('“We dream of a tomorrow in which every customer smiles.”', 'wish', 'policy', 'It gives nobody any guidance on what to do or leave.'),
    item('“Excellence is our past, our present and our future.”', 'wish', 'diag', 'It could stand in any paper of any firm.'),
  ],
});

export const WEAK: Scene[] = [
  scene('A grocery chain writes: “We will offer the lowest prices, the widest choice, the finest goods and the best service in every town.” What is the main weakness of this strategy?',
    'It makes no choice between clashing aims', 'Low prices and the best of everything else cost more than such prices bring in. A strategy also says what the firm will not do.',
    ['It leaves out how many towns are to be served', 'Looked for a missing detail.', 'A number of towns would not cure the clash between low prices and costly service.'],
    ['It speaks of customers and not of shareholders', 'Expected a word on returns.', 'Returns follow from a sound position. The statement has none.'],
    ['It is too modest for a firm that wants to grow', 'Took a long list for a bold strategy.', 'It promises too much, not too little.']),
  scene('The board of a school-bag maker sets this strategy: “Sales up by 25%, profit up by 30%.” Nothing more is said. What is missing first of all?',
    'What holds sales back, and a way past it', 'Figures are aims. A strategy begins with a diagnosis of the challenge and an approach to it.',
    ['A split of the figures by month and region', 'Took a budget for a strategy.', 'Finer figures still would not tell anyone how to reach them.'],
    ['Figures for five years instead of one', 'Took length for strategy.', 'Aims for five years without a way to them are no better.'],
    ['A higher figure, so that people are inspired', 'Thought that a harder aim shows the way.', 'The trouble is the missing way, not the size of the aim.']),
  scene('Kiran Cycles wants to be known for sturdy bicycles for villages. In one year it hires a designer of racing bikes, buys cheaper chains that break early, and trains village mechanics. What is the fault?',
    'The steps do not support one another or the aim', 'Only the training of mechanics serves the aim. The racing bikes draw money elsewhere, and weak chains work against sturdiness.',
    ['There are too few steps for one year', 'Counted the steps.', 'More steps of this kind would only add to the confusion.'],
    ['The aim itself is wrong, as villages have little money', 'Judged the market without any facts.', 'The scene gives no sign of that. The fault lies in how the steps fit together.'],
    ['The aim should follow from the steps taken', 'Turned the order round.', 'The aim and the approach come first, and the steps carry them out.']),
  scene('A hospital has long queues. Its strategy paper opens with a plan to buy three scanners. Later it turns out that patients wait for the registration desk, not for scans. Which part of the strategy failed?',
    'The diagnosis', 'Nobody had found out where the queue arises. A good step against the wrong problem does not help.',
    ['The coherent actions', 'Blamed the step itself.', 'The purchase was carried out as planned. It aimed at the wrong problem.'],
    ['The guiding policy', 'Looked one stage too far.', 'An approach can be judged only when the problem is known.'],
    ['The financial control', 'Looked at the money.', 'Nothing in the scene says that the scanners cost more than planned.']),
  scene('A budget airline carries only hand luggage, serves no meals and flies one type of plane. A director wants to add free meals “because the best airlines have them”. What does the strategy call for?',
    'Refuse, as meals clash with the other choices', 'Fast turns, one type of plane and few extras all keep fares low. Meals would add cost and time on the ground.',
    ['Agree, as a good strategy copies the best firms', 'Took copying for strategy.', 'Those airlines sell comfort at high fares. An advantage comes from doing things differently.'],
    ['Agree, as more services always win more passengers', 'Overlooked the trade-off.', 'These passengers come for the fare, and the meals would raise it.'],
    ['Refuse, as a strategy may never be changed', 'Took a strategy as fixed for ever.', 'It may change, but for a reason and as a whole.']),
  scene('A furniture maker’s strategy is a list of 38 projects. Each department has added its own. The staff ask which of them come first, and nobody can tell. What would help most?',
    'One guiding policy for keeping or dropping them', 'A long list shows that no choice was made. An approach to the main challenge tells which projects matter.',
    ['A project leader for each of the 38 projects', 'Tried to carry out everything.', 'With leaders for all of them, the money and effort would still be spread too thin.'],
    ['A larger budget, so that all 38 can be finished', 'Took it for a lack of money.', 'Even with money, the projects would pull in different directions.'],
    ['A vote by the departments on the best project', 'Left the choice to numbers.', 'A vote shows what is popular, not what meets the challenge.']),
  scene('A soap maker improves its machines and now works as cheaply as its rivals. Within a year, the rivals buy the same machines. Why is this not enough as a strategy?',
    'Better working alone can be copied and sets nobody apart', 'Good operations are needed, but if all can do the same, buyers see no difference. A strategy needs a position of its own.',
    ['Cheap working has no value to a firm', 'Went too far.', 'Low cost is valuable. It just does not last as an advantage if everybody can reach it.'],
    ['The machines should have been bought on credit', 'Looked at the way of paying.', 'The way of paying would not have stopped the rivals from buying them.'],
    ['Machines are a matter for engineers and not for strategy', 'Drew the line by department.', 'Production matters to a strategy. It is not enough by itself.']),
  scene('Two owners of a coffee bar argue. One says: “Strategy means deciding what we will offer.” The other says: “It also means deciding what we will not offer.” Who is right?',
    'The second, as limited means force a choice', 'Money, people and room spent on one thing are missing for another. A clear position needs a clear no.',
    ['The first, as every offer brings in some money', 'Forgot the cost of an offer.', 'Each added offer takes room, time and attention from what the bar does best.'],
    ['The first, as a firm should keep all doors open', 'Took indecision for freedom.', 'A firm that tries to please everyone usually pleases nobody in particular.'],
    ['Neither, as strategy is for large firms only', 'Tied strategy to size.', 'A small firm has even less to waste and needs a clear choice as well.']),
  scene('A travel firm writes: “Guests over sixty stop booking because our tours are too hurried. We will sell calm and care, not many sights. From May, each tour has two free afternoons and a nurse.” How do you judge this as a strategy?',
    'Sound: diagnosis, approach and steps fit', 'The first line explains the loss, the second sets the approach, and the third gives steps that serve it.',
    ['Weak: it contains no figure for growth', 'Looked for targets only.', 'Targets can be added. The core, a way past the obstacle, is there.'],
    ['Weak: it gives up guests who want many sights', 'Took a clear choice for a fault.', 'To leave some guests to others is what makes the offer clear to the rest.'],
    ['Weak: free afternoons and a nurse are mere details', 'Overlooked that steps are part of a strategy.', 'Without such steps the approach would remain a fine sentence.']),
  scene('A publisher’s strategy worked well when readers bought paper maps. Now they use phones. The managers work harder than ever at the old plan. What is the first thing to do?',
    'Look anew at the challenge before anything else', 'The world around the firm has changed, so the old diagnosis no longer holds. The rest follows from a new one.',
    ['Set higher targets for the sale of paper maps', 'Answered a new problem with more of the old plan.', 'No target brings back buyers who no longer need the product.'],
    ['Stay with the plan, as strategies are long-term', 'Took long-term for unchangeable.', 'A long view does not mean closing one’s eyes to change.'],
    ['Cut the price of all maps by half', 'Jumped to a step without a diagnosis.', 'The scene does not say that price keeps readers away.']),
  scene('A maker of ceiling fans says: “Our strategy is our internet strategy, our brand strategy and our staff strategy.” What is the best comment?',
    'These are plans of departments, not yet a way to compete', 'They may be useful parts, but none of them says why buyers should choose this fan over another.',
    ['It is complete, as it covers three departments', 'Counted departments.', 'A sum of separate plans does not make one strategy.'],
    ['It lacks only a purchasing strategy', 'Added one more part of the same kind.', 'A fourth plan would leave the main question open as well.'],
    ['It is right, as every plan may be called a strategy', 'Took the word for the thing.', 'People do speak like that, but the way to an advantage is still missing.']),
  scene('Priya and Dev have ₹ 50 lakh for their pickle firm. Priya wants to open in eight cities at once. Dev wants to become the best-known pickle in one city first. Which argument is the soundest from the point of view of strategy?',
    'Limited money works best where it is brought together', 'Spread over eight cities, the money may be too thin to make the pickle known in any of them.',
    ['Eight cities are always safer than one', 'Applied a rule of investing without thought.', 'Eight weak starts may all fail. Spreading helps only if each part is strong enough to stand.'],
    ['A city is chosen by the wish of the elder partner', 'Decided by rank.', 'Rank says nothing about where the money does most.'],
    ['Rivals should be asked where they will go first', 'Left the choice to others.', 'Rivals would hardly tell, and following them sets nobody apart.']),
];
const weak = sceneTemplate({ id: 'S01.judge-the-strategy', conceptId: 'c2', difficulty: 'complex', scenes: WEAK, hints: ['Look for the obstacle, the approach and the steps.', 'Do the parts fit together, and is anything ruled out?'] });

// ---------------------------------------------------------------- c4

type Level = 'corp' | 'bus' | 'func' | 'day';
const level = classifyTemplate<Level>({
  id: 'S01.which-level',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    corp: { label: 'Corporate strategy', means: 'Corporate strategy settles in which businesses the whole group works and how it shares its money among them.' },
    bus: { label: 'Business strategy', means: 'Business strategy settles how one unit competes in its own market.' },
    func: { label: 'Functional strategy', means: 'Functional strategy settles how one department supports the unit with its people, methods and money.' },
    day: { label: 'No strategy: daily operations', means: 'Daily operations are steps that deal with today’s work and can be changed tomorrow.' },
  },
  ask: 'At which level does this decision belong?',
  hints: ['Is it about which businesses to be in, how to compete in one, how a department works, or today’s work?'],
  items: [
    item('A group that makes tiles and runs hotels sells the hotels and puts the money into solar power.', 'corp', 'bus', 'It decides which businesses belong to the group: retrenchment in one field, diversification into another.'),
    item('The head office of a group gives most of next year’s funds to its pharma company and least to its paper mill.', 'corp', 'func', 'Money is shared out among the businesses of the group.'),
    item('A steel group buys an iron-ore mine so as to own the whole chain from ore to sheet.', 'corp', 'bus', 'The group takes on a further business, here an earlier stage of its own chain. This is vertical integration.'),
    item('A group with five companies decides to add no new line and to keep each at its present size for three years.', 'corp', 'bus', 'It is a choice for stability for the group as a whole.'),
    item('The biscuit company of a group will compete by low prices in small towns.', 'bus', 'corp', 'It settles how one company competes in its own market.'),
    item('A watch company decides to stand out by a ten-year guarantee that no competitor gives.', 'bus', 'func', 'It is the way in which the company wants to win its buyers.'),
    item('The hotel company of a group will serve only business travellers and offer them quick check-in and quiet rooms.', 'bus', 'corp', 'It chooses the buyers and the offer of one company.'),
    item('A tyre company agrees with a car maker to develop a tyre together, so as to beat a common rival in its own market.', 'bus', 'corp', 'Working with a partner is one of the ways to compete in a market.'),
    item('To support the ten-year guarantee, the purchase department of a watch company will work with three proven suppliers only.', 'func', 'bus', 'One department shapes its work so that it serves the way of competing.'),
    item('The staff department of a hotel company builds a two-year school for receptionists.', 'func', 'bus', 'A department develops the skills that its company needs.'),
    item('The finance department plans to replace short loans by long ones over the next three years.', 'func', 'corp', 'It is the approach of one department for the coming years.'),
    item('The works of a low-price biscuit company will be laid out anew for long runs of a few kinds.', 'func', 'bus', 'Production is shaped to support low prices.'),
    item('The night manager calls in two more receptionists because a flight is late.', 'day', 'func', 'It deals with one night.'),
    item('A buyer orders 40 cartons of sugar because the store has run low.', 'day', 'func', 'It is a routine order.'),
    item('The biscuit line is stopped for an hour to clean a blocked nozzle.', 'day', 'func', 'It settles today’s work and nothing more.'),
    item('A shop head lowers the price of bread by half at closing time.', 'day', 'bus', 'It clears the day’s stock and can differ tomorrow.'),
  ],
});

export const LEVELS: Fact[] = [
  fact('Corporate strategy asks in which businesses a group should work.', 'Corporate strategy asks how one product should be advertised.', 'It looks at the group as a whole and at the value that the group adds to its parts.'),
  fact('Business strategy asks how a unit can win buyers in its own market.', 'Business strategy asks which companies the group should buy or sell.', 'Buying and selling companies changes the group and belongs to the corporate level.'),
  fact('Functional strategies help the business strategy to succeed.', 'Functional strategies are made without regard to the business strategy.', 'Purchasing, production, staff and finance must work for the way in which the unit competes.'),
  fact('Stability, growth and retrenchment are general directions of corporate strategy.', 'Stability, growth and retrenchment are names for functional strategies.', 'They say whether the group as a whole keeps its size, expands or cuts back.'),
  fact('Diversification takes a group into a new field.', 'Diversification takes a group back to the one field that it knows best.', 'A tea company that builds hotels, for example, gains other products and other buyers.'),
  fact('Vertical integration means taking over an earlier or later stage of the firm’s own trade.', 'Vertical integration means entering a trade that has nothing to do with the firm’s own.', 'A juice maker that buys orchards or opens juice bars stays in one chain from the fruit to the glass.'),
  fact('An acquisition can serve diversification as well as vertical integration.', 'An acquisition is another word for retrenchment.', 'It is the purchase of another firm, and so a means to grow. The firm that is bought may be a supplier or may work in a new field.'),
  fact('Retrenchment may mean closing or selling a part of the group.', 'Retrenchment means buying further firms of the same trade.', 'A group cuts back to stop losses or to free money for better uses.'),
  fact('Stability can be a deliberate choice of a group.', 'Stability means that a group has no strategy.', 'A group may be content with its results, or may wait until the times are clearer.'),
  fact('Sharing out money among the companies of a group is a corporate decision.', 'Sharing out money among the companies of a group is a functional decision.', 'Only the centre can weigh one company of the group against another.'),
  fact('A business strategy may rest on competition or on working with partners.', 'A business strategy leaves no room for working with partners.', 'Firms sometimes gain a stronger place in the market together.'),
  fact('The three levels are used at the same time in a group.', 'A group must choose one of the three levels and leave out the other two.', 'Each level answers a different question, so none of them replaces another.'),
  fact('The hierarchy of strategy means that each level supports the one above it.', 'The hierarchy of strategy means that each level competes with the one above it.', 'Departments serve their unit, and units serve the aims of the group.'),
  fact('In a firm with a single business, corporate and business strategy lie close together.', 'In a firm with a single business, no strategy is needed.', 'There is no group to steer, but the firm must still choose its field and its way to compete.'),
  fact('Getting the most out of resources is a main concern of functional strategies.', 'Choosing new industries is a main concern of functional strategies.', 'A department improves the use of its people, machines and money.'),
  fact('A decision to leave an industry belongs to corporate strategy.', 'A decision to leave an industry belongs to functional strategy.', 'It changes the set of businesses that the group runs.'),
  fact('A functional strategy that does not fit the business strategy weakens it.', 'A functional strategy that is good in itself always strengthens the business strategy.', 'Costly custom work, however good, harms a unit that competes by low prices.'),
];
const levelStatements = statementsTemplate({ id: 'S01.statements-on-levels', conceptId: 'c4', difficulty: 'complex', about: 'the levels of strategy', facts: LEVELS, hints: ['Corporate: which businesses? Business: how to compete? Functional: how does a department help?'] });
const levelFacts = factTemplate({ id: 'S01.true-of-the-levels', conceptId: 'c4', difficulty: 'medium', about: 'corporate, business and functional strategy', facts: LEVELS, hints: ['Which question does each level answer?'] });

type Direction = 'field' | 'chain' | 'keep' | 'cut';
export const DIRECTION_ITEMS = [
  item<Direction>('A cement maker builds and runs four hospitals.', 'field', 'chain', 'Hospitals are a new field with other services and other buyers.'),
  item<Direction>('A tea company starts to make school bags for children.', 'field', 'chain', 'Bags have nothing in common with tea, neither in the making nor in the buyers.'),
  item<Direction>('A shipping group buys a firm that writes computer games.', 'field', 'chain', 'The purchase takes the group into a field far from ships. The acquisition is only the means.'),
  item<Direction>('A bicycle maker founds a company that sells life insurance.', 'field', 'chain', 'Insurance is another trade with other rules and other skills.'),
  item<Direction>('A biscuit maker buys the flour mill that supplies it.', 'chain', 'field', 'It takes over an earlier stage of its own trade: a step backward in the chain, by an acquisition.'),
  item<Direction>('A weaving mill that sold its saris to dealers opens shops of its own for them.', 'chain', 'field', 'It takes over a later stage of its own trade: a step forward, towards the buyer.'),
  item<Direction>('A steel works opens an iron-ore mine to feed its own furnaces.', 'chain', 'field', 'The mine is an earlier stage of the way from ore to steel.'),
  item<Direction>('A dairy takes over the dealer that used to bring its milk to the shops.', 'chain', 'field', 'Bringing the milk to the shops is a later stage of the dairy’s own trade.'),
  item<Direction>('After a good year, a hotel group decides to add no house and to close none until the new tax rules are clear.', 'keep', 'cut', 'The group waits and keeps its size.'),
  item<Direction>('A group will keep its five companies, their markets and their shares of the money as they are for three years.', 'keep', 'cut', 'Fields and size stay the same by choice.'),
  item<Direction>('A printing firm is content with its size. It serves the same buyers with the same goods and replaces machines only as they wear out.', 'keep', 'cut', 'The firm neither enlarges its business nor gives up any of it.'),
  item<Direction>('The owners of a rope works turn down two offers of other firms for sale, as the works runs well and the market is calm.', 'keep', 'field', 'They refuse to grow and go on as before.'),
  item<Direction>('A group sells its airline, which has lost money for six years, and pays back loans with the price.', 'cut', 'keep', 'The group gives up a business to stop a loss. Such a sale is called a divestment.'),
  item<Direction>('A shoe maker closes eleven of its thirty shops and gives up sandals.', 'cut', 'keep', 'The firm becomes smaller on purpose.'),
  item<Direction>('A car group leaves three countries in which it sells too little, and puts nothing in their place.', 'cut', 'keep', 'The group withdraws from a part of its markets.'),
  item<Direction>('A media group closes its two weekly papers and dismisses their staff.', 'cut', 'keep', 'A part of the group is given up.'),
];
const direction = classifyTemplate<Direction>({
  id: 'S01.which-direction', conceptId: 'c4', difficulty: 'medium', items: DIRECTION_ITEMS,
  cats: {
    field: { label: 'Growth by diversification', means: 'Diversification takes a group into a new field, with other products for other buyers.' },
    chain: { label: 'Growth by vertical integration', means: 'Vertical integration takes over an earlier or later stage of the firm’s own trade.' },
    keep: { label: 'Stability', means: 'With stability, a group keeps its fields and its size as they are.' },
    cut: { label: 'Retrenchment', means: 'With retrenchment, a group cuts back by closing or selling something.' },
  },
  ask: 'Which direction of corporate strategy does this show?',
  hints: ['Does the business become larger, stay the same or become smaller? If larger: in a new field, or along its own chain from input to buyer?'],
});

export const natureTemplates: Template[] = atTwoMarks([nature, strategicOrDaily, drivers, natureTf, pieces, weak, level, levelFacts, levelStatements, direction]);
