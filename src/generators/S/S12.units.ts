/** S12 templates, second half: strategic business units (c6) and tests for a structure (c7). */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import { computedTextTemplate } from '../C/costing.shared';
import { atTwoMarks, classifyTemplate, err, fact, factTemplate, item, pickTemplate, scene, sceneTemplate, statementsTemplate, type Fact, type Scene } from './S01.kit';

export const UNITS: Fact[] = [
  fact('A strategic business unit serves a market that differs from those of the other units.', 'A strategic business unit serves the same market as all the other units.', 'A distinct outside market is what makes it a unit for strategy.'),
  fact('Each strategic business unit may need a way of competing of its own.', 'All strategic business units of a firm must compete in the same way.', 'One unit may win by low cost and another by fine quality, as their markets differ.'),
  fact('Too many strategic business units make corporate strategy unwieldy.', 'The more strategic business units a firm forms, the simpler its corporate strategy.', 'The centre has to look at each unit and share out money among all of them.'),
  fact('A strategic business unit is a unit for making strategy.', 'A strategic business unit is always a separate company in law.', 'It can be a company, a division or just a group of products.'),
  fact('Strategic business units need not match the boxes on the organisation chart.', 'Strategic business units always match the boxes on the organisation chart.', 'One division can hold several units. How units and structure fit together has to be thought about.'),
  fact('Like customers, channels and rivals speak for one common unit.', 'Like customers, channels and rivals speak for separate units.', 'Where the market is the same, one strategy can serve it.'),
  fact('Different capabilities speak for separate units even if the customers are the same.', 'Different capabilities do not matter as long as the customers are the same.', 'A brand maker and a maker of a shop’s own label need different strengths, though the same people buy both.'),
  fact('The same goods sold through quite different channels can belong to two units.', 'The same goods always belong to one unit, however they are sold.', 'Selling through shops and selling direct on the internet call for different ways of competing.'),
  fact('Finding the right units helps to make strategies for each business.', 'Finding the right units is of use only for the yearly accounts.', 'A strategy at the level of a business can be made only when it is clear what the businesses are.'),
  fact('Markets can be split in so many ways that judgement is needed.', 'Markets can be split in one way only, so no judgement is needed.', 'By age, place, use or price: not every split is worth a strategy of its own.'),
  fact('A unit for local, tailored service differs from a unit for one world-wide standard product.', 'A unit for local, tailored service is the same as one for a world-wide standard product.', 'They face different wishes and win in different ways.'),
  fact('Grouping small units under one division eases the work of the centre.', 'Grouping small units under one division adds to the work of the centre.', 'The centre then deals with a few divisions and not with every small unit.'),
];
const units = factTemplate({ id: 'S12.true-of-business-units', conceptId: 'c6', difficulty: 'easy', about: 'strategic business units', facts: UNITS, hints: ['A unit has a market of its own and gets a strategy of its own.'] });
const unitStatements = statementsTemplate({ id: 'S12.statements-on-business-units', conceptId: 'c6', difficulty: 'complex', about: 'strategic business units', facts: UNITS, hints: ['Ask whether one strategy could serve both markets.'] });

export const SAME: Scene[] = [
  scene('Pearl Snacks sells the same chips to the same families: under its own brand, and packed in plain bags for a supermarket chain that sells them as its house label. One unit or two?',
    'Two, as they need different capabilities', 'A brand needs advertising and ideas. House labels need the lowest cost and punctual supply.',
    ['One, as the same families eat both kinds', 'Looked at customers only.', 'Customers and channel are alike, but what makes each business succeed is not.'],
    ['One, as the chips come from one machine', 'Looked at the machine.', 'The plant does not decide how the firm competes.'],
    ['Two, as each bag has a different colour', 'Gave a reason that carries no weight.', 'Colour calls for no strategy of its own.']),
  scene('Orchid Sarees sells the same sarees in its shops and on its website. The shops live on personal advice and compete with the shops next door. The website competes with sellers from all over the country on price and speed. One unit or two?',
    'Two, as the rivals differ', 'The same goods must win in two quite different contests.',
    ['One, as the sarees are the same', 'Looked at the goods.', 'Units are formed by market and capability and not by goods alone.'],
    ['One, as both belong to one owner', 'Looked at the owner.', 'All units of a firm have the same owner.'],
    ['Two, as one of them has no rent to pay', 'Named a small difference.', 'Rent alone does not make a market.']),
  scene('Lohit Pens has red, blue and black pens. All go through the same wholesalers to the same shops and meet the same rivals. The product head asks for three strategic business units. What do you say?',
    'One unit, as the market is the same', 'Customers, channel, rivals and skills are alike. Colour calls for no strategy of its own.',
    ['Three units, as there are three products', 'Took products for markets.', 'Three units would mean three plans for one contest.'],
    ['Three units, as more units mean more care', 'Took number for quality.', 'Too many units only make the strategy unwieldy.'],
    ['No unit, as pens are too small for strategy', 'Judged by the size of the goods.', 'The pen business has a market and needs a strategy.']),
  scene('A dairy sells milk to homes and milk powder to makers of chocolate. The buyers, the sellers’ skills and the rivals are different. The accountant wants one unit, “because it all comes from the cow”. What is the best reply?',
    'The market decides, not the raw material', 'Homes and factories choose by different things, so two strategies are needed.',
    ['Right, as units follow the raw material', 'Agreed too quickly.', 'By this rule, a sofa and a rowing boat would be one unit, as both are made of wood.'],
    ['Right, as two units would need two cows', 'Took the picture literally.', 'Units share resources all the time.'],
    ['Wrong, as every customer is a unit', 'Went to the other extreme.', 'With a unit for each customer nobody could steer the firm.']),
  scene('Tulip Hotels has formed 48 strategic business units, one for each house. The board now spends each meeting on 48 plans, most of them alike. What is the best way out?',
    'Join the houses that serve like guests', 'A few units, say business, pilgrim and beach hotels, keep the real differences and drop the rest.',
    ['Form two units for each house, for more detail', 'Made the trouble worse.', 'The board would face 96 plans.'],
    ['Give up all units and all plans at once', 'Threw out the idea.', 'A beach hotel and a hotel for business people still need different strategies.'],
    ['Hold two board meetings instead of one', 'Treated the sign.', 'The alike plans would still take up the time.']),
  scene('Two units of Sona Metals sell the same rods, to the same builders, through the same dealers, with the same skills. They undercut each other. What does this suggest?',
    'They should be treated as one unit', 'By every criterion they are one business, and now they are rivals under one roof.',
    ['They should be split up further', 'Went the wrong way.', 'Three units would undercut each other.'],
    ['They need a secret from each other', 'Kept up the rivalry.', 'The firm loses by each round of undercutting.'],
    ['They show that dealers are a poor channel', 'Blamed the channel.', 'The two would undercut each other in any channel.']),
  scene('Which question helps most to find out whether two businesses of a firm belong to the same strategic business unit?',
    'Could one and the same strategy win in both?', 'Units exist so that each gets the strategy that its market asks for.',
    ['Are both listed under one head on the chart?', 'Went by the chart.', 'The chart may group things that need different strategies.'],
    ['Do both have the same number of workers?', 'Compared the size.', 'Size says nothing about the market.'],
    ['Were both founded in the same year?', 'Compared the age.', 'Age says nothing about how they compete.']),
  scene('The chart of Mrig Leather shows one division called “Shoes”. It makes cheap school shoes for the state and hand-made shoes for wedding guests. How many strategies are needed?',
    'Two, whatever the chart shows', 'Buyers, channels, rivals and skills differ. Units for strategy need not match the chart.',
    ['One, as the chart shows one division', 'Took the chart for the market.', 'One strategy cannot be the cheapest and the finest.'],
    ['One, as both are worn on the feet', 'Went by the use in the widest sense.', 'By this rule skates and slippers would be one market.'],
    ['None, as a division has no strategy', 'Mixed up the terms.', 'Every business needs a way to compete.']),
  scene('Bodhi Books prints the same school book in Hindi and in English. Schools, sellers, rivals and work are the same for both. A consultant wants two units “by language”. What speaks against it?',
    'It is of no use for the strategy', 'Markets can be cut in many ways. A cut counts only if it calls for a different way to compete.',
    ['A split by language is never of any use', 'Made a rule out of one case.', 'Where readers of two languages have different wishes and rivals, it can be of use.'],
    ['Units can be formed only by region', 'Knew one criterion only.', 'Customers, channels, rivals and capabilities all count.'],
    ['A firm may have one unit at most', 'Set a limit that does not exist.', 'Firms with several markets need several units.']),
  scene('Kunal Gears has two units. Unit A makes gears for each customer’s own machine, in close talk with its engineers. Unit B sells one standard gear all over the world by catalogue. Should they be merged because both sell gears?',
    'No, one lives on fit, one on scale', 'Tailored work and a world-wide standard product win in opposite ways.',
    ['Yes, as a gear is a gear in any market', 'Went by the name of the goods.', 'What buyers seek differs widely.'],
    ['Yes, as a catalogue can list both kinds', 'Went by the paper.', 'Work made in talks with engineers cannot be picked from a list.'],
    ['No, as a firm must have two units or more', 'Gave a wrong reason.', 'There is no such rule.']),
  scene('Himal Water sells bottles through shops. Last year it began to deliver large cans to offices by its own vans, against quite different rivals. What does the new business mean for its strategy?',
    'It probably needs a second unit', 'New customers, a new channel, new rivals and a new skill (delivery) come together.',
    ['Nothing, as water is sold in both cases', 'Went by the goods.', 'Offices choose by service and punctual delivery and not at the shelf.'],
    ['The old unit must be closed at once', 'Took “new” for “instead”.', 'Both can go on side by side.'],
    ['The vans form a unit and the cans another', 'Split one business in two.', 'Vans and cans serve the same offices together.']),
  scene('Why does a firm take the trouble to find its strategic business units before it writes any business strategy?',
    'Because each market may need its own strategy', 'Without knowing the units, one plan would be laid over quite different contests.',
    ['Because the law asks for a list of units', 'Took it for a duty of law.', 'It is a tool of strategy.'],
    ['Because the units replace the strategy', 'Took the step for the result.', 'The units tell for what a strategy is needed, not which one.'],
    ['Because units save the firm its head office', 'Named an unlikely effect.', 'The head office still shares out money among the units.']),
];
const same = sceneTemplate({ id: 'S12.one-unit-or-two', conceptId: 'c6', difficulty: 'medium', scenes: SAME, hints: ['Compare customers, channels, rivals and the skills that are needed.'] });

const ground = pickTemplate<'market' | 'skill'>({
  id: 'S12.pick-the-criterion',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    market: { label: 'Market', means: 'It looks outwards: customers, channels, rivals.', chosen: 'Took a point about the market for one about capabilities.' },
    skill: { label: 'Capability', means: 'It looks inwards: what the firm must be good at.', chosen: 'Took a point about capabilities for one about the market.' },
  },
  asks: { market: 'Which of these is a **market-based** reason to put two businesses of a firm into separate strategic business units?', skill: 'Which of these is a **capability-based** reason to put two businesses of a firm into separate strategic business units?' },
  hints: ['Does the reason look out at buyers, channels and rivals, or in at what the firm must be able to do?'],
  items: [
    item('One sells to hospitals, the other to farmers', 'market', 'skill', 'It speaks of customers.'),
    item('One meets ten rivals, the other a single giant', 'market', 'skill', 'It speaks of rivals.'),
    item('One sells through shops, the other by post', 'market', 'skill', 'It speaks of channels.'),
    item('One serves a village, the other three continents', 'market', 'skill', 'It speaks of where the buyers are.'),
    item('Buyers of one seek a bargain, of the other prestige', 'market', 'skill', 'It speaks of what buyers want.'),
    item('One sells to families, the other to the state', 'market', 'skill', 'It speaks of customers.'),
    item('Dealers carry one, the firm’s own vans carry the other', 'market', 'skill', 'It speaks of the way to the customer.'),
    item('One lives on new ideas, the other on low-cost output', 'skill', 'market', 'It speaks of what the firm must be good at.'),
    item('One needs master craftsmen, the other quick machines', 'skill', 'market', 'It speaks of skills and plant.'),
    item('One rests on patents, the other on punctual work', 'skill', 'market', 'It speaks of the source of strength within the firm.'),
    item('One calls for skill in building brands, the other does not', 'skill', 'market', 'It speaks of an ability of the firm.'),
    item('One demands research, the other clever buying', 'skill', 'market', 'It speaks of two different abilities.'),
    item('One needs patient advisers, the other skilled packers', 'skill', 'market', 'It speaks of the skills of the staff.'),
    item('One relies on secret recipes, the other on scale', 'skill', 'market', 'It speaks of strengths within the firm.'),
  ],
});

// ---------------------------------------------------------------- how many units?

const LINES = [
  ['Rice', 'Noodles', 'Spices', 'Pickles', 'Flour', 'Snacks'], ['Taps', 'Pipes', 'Valves', 'Basins', 'Tiles', 'Boilers'],
  ['Desks', 'Shelves', 'Lamps', 'Chairs', 'Beds', 'Doors'], ['Soap', 'Shampoo', 'Candles', 'Polish', 'Incense', 'Starch'],
] as const;
const FEATURES = [['Homes', 'Hotels', 'Schools', 'Hospitals'], ['Shops', 'Own sellers', 'Internet'], ['Local makers', 'One large brand', 'Importers'], ['Low cost', 'Brand building', 'Tailored work']] as const;
const WORDS = ['One', 'Two', 'Three', 'Four', 'Five', 'Six'] as const;
const distinct = (rows: readonly (readonly string[])[]) => new Set(rows.map((r) => r.join('|'))).size;

const howMany = computedTextTemplate({
  id: 'S12.how-many-business-units',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const names = rng.shuffle(rng.pick(LINES)).slice(0, 6);
    // Two to four profiles; some differ in one column only, so that one glance is not enough.
    const n = rng.pick([2, 3, 4]);
    const first = FEATURES.map((f) => rng.pick(f));
    const profiles = [first];
    while (profiles.length < n) {
      const base = [...rng.pick(profiles)];
      const at = rng.int(0, 3);
      base[at] = rng.pick(FEATURES[at as 0].filter((x) => x !== base[at]));
      if (!profiles.some((p) => p.join() === base.join())) profiles.push(base);
    }
    const rows = rng.shuffle([...profiles, ...Array.from({ length: 6 - n }, () => rng.pick(profiles))]);
    const byCustomer = distinct(rows.map((r) => [r[0] as string]));
    const byMarket = distinct(rows.map((r) => r.slice(0, 3)));
    const word = (k: number) => WORDS[k - 1] as string;
    const pool = [
      err(word(6), 'Made each product a unit.', 'Products with the same customers, channel, rivals and capability share one strategy and so one unit.', true),
      ...(byCustomer !== n ? [err(word(byCustomer), 'Went by the customers only.', 'Channel, rivals and capability count as well.')] : []),
      ...(byMarket !== n && byMarket !== byCustomer ? [err(word(byMarket), 'Left out the capability.', 'Two lines that call for different strengths need different strategies, even in the same market.')] : []),
      ...[n + 1, n - 1, n + 2].filter((k) => k >= 1 && k !== byCustomer && k !== byMarket && k !== 6).map((k) => err(word(k), k > n ? 'Counted a line twice that has the same profile as another.' : 'Put two lines together that differ in one point.', 'Compare whole rows: only lines that agree in all four points form one unit.')),
    ];
    if (pool.length < 3) return null;
    const groups = profiles.map((p) => names.filter((_, i) => (rows[i] as string[]).join() === p.join()).join(', '));
    return {
      text: 'A firm has six product lines. How many strategic business units does it have by the rule below?',
      tables: [table(['Product line', 'Customers', 'Channel', 'Main rivals', 'Capability needed'], names.map((x, i) => [x, ...(rows[i] as string[])]))],
      conventions: ['Lines form one unit only if customers, channel, main rivals and the capability needed are all the same.'],
      hints: ['Compare whole rows, not single columns.'],
      working: groups.map((g, i) => ({ title: `Unit ${i + 1}`, text: `${g}: ${(profiles[i] as string[]).join(', ')}` })),
      explanation: `There are ${word(n).toLowerCase()} different rows, so there are ${word(n).toLowerCase()} units.`,
      correct: word(n),
      errors: pool.slice(0, 3),
    };
  },
  check: (q: McqQuestion) => WORDS[distinct((q.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1))) - 1] ?? '',
});

// ---------------------------------------------------------------- c7: tests for a structure

type FitTest = 'market' | 'parent' | 'people' | 'feasible';
const fitTests = classifyTemplate<FitTest>({
  id: 'S12.which-test-of-fit',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    market: { label: 'Market advantage test', means: 'The market advantage test asks whether the structure serves the way in which the firm wants to win in its markets.' },
    parent: { label: 'Parenting advantage test', means: 'The parenting advantage test asks whether the structure helps the corporate centre to add value to its units.' },
    people: { label: 'People test', means: 'The people test asks whether the firm has the people whom the structure calls for.' },
    feasible: { label: 'Feasibility test', means: 'The feasibility test asks whether law, owners, unions or other outside bounds allow the structure.' },
  },
  ask: 'Which test for the design of a structure is applied here?',
  hints: ['Winning in the market, the role of the centre, the people at hand, or bounds from outside?'],
  items: [
    item('“We want to win by speed. Then design and sampling should be in one department.”', 'market', 'parent', 'The chart is held against the way to win.'),
    item('“Buyers choose us for our service. In the new chart, nobody answers for service.”', 'market', 'people', 'The structure must serve what wins buyers.'),
    item('“Our strategy is one offer for each region, but the plan has a single sales office for all.”', 'market', 'feasible', 'The structure does not support the strategy in the market.'),
    item('“Weaving and dyeing must work hand in hand for our colours. So let us put them together.”', 'market', 'people', 'Coordination that matters for the advantage belongs in one unit.'),
    item('“The centre wants to help the units by joint research. So the laboratory belongs to the centre.”', 'parent', 'market', 'The structure is to fit the role of the centre.'),
    item('“What does the head office still do for the five units in this chart? I see nothing.”', 'parent', 'people', 'It asks what the centre adds.'),
    item('“Our centre is good at building brands for all units. This plan scatters the brand team.”', 'parent', 'market', 'The plan would take away the very thing the centre is good at.'),
    item('“If the head office only shares out money, thirty people there are twenty too many.”', 'parent', 'feasible', 'The size of the centre is held against its role.'),
    item('“Eight divisions need eight general managers. We have two.”', 'people', 'market', 'It asks for the people the structure needs.'),
    item('“A matrix calls for managers who can bargain and share. Ours are used to giving orders.”', 'people', 'parent', 'The skills of the managers do not fit.'),
    item('“The chart is fine, but it leaves our best engineer without a task, and the engineer will go.”', 'people', 'market', 'The effect on key people is weighed.'),
    item('“Who among us has ever run a business in a foreign country? Nobody. So not yet.”', 'people', 'feasible', 'The experience at hand decides.'),
    item('“The union contract rules out moving the workshop into another company before 2029.”', 'feasible', 'people', 'It is a bound set from outside.'),
    item('“The supervisor of banks demands that lending and checking be apart.”', 'feasible', 'parent', 'A rule sets the limit.'),
    item('“The founding family will not agree to a sale of the mill, and it holds 60%.”', 'feasible', 'parent', 'The will of an owner limits what can be done.'),
    item('“Under the licence, the power station must remain a unit with accounts of its own.”', 'feasible', 'market', 'The licence sets a condition.'),
  ],
});

type DesignTest = 'links' | 'layers' | 'account' | 'flex';
const designTests = classifyTemplate<DesignTest>({
  id: 'S12.which-test-of-design',
  conceptId: 'c7',
  difficulty: 'complex',
  cats: {
    links: { label: 'Difficult links test', means: 'The difficult links test looks for contacts that are important but bound to be strained by the structure.' },
    layers: { label: 'Redundant hierarchy test', means: 'The redundant hierarchy test looks for levels of management that are not needed.' },
    account: { label: 'Accountability test', means: 'The accountability test asks whether it is clear who answers for which result.' },
    flex: { label: 'Flexibility test', means: 'The flexibility test asks whether the structure leaves room for changes to come.' },
  },
  ask: 'Which test for the design of a structure is applied here?',
  hints: ['Strained contacts, needless levels, blurred responsibility, or room for change?'],
  items: [
    item('“The units live on this quarter’s profit, and the laboratory needs their money for ten years. That will grate.”', 'links', 'account', 'An important contact will be strained by the way the units are led.'),
    item('“Sales in Goa will depend each day on a warehouse that is paid for low stocks. Who smooths that out?”', 'links', 'flex', 'The two need one another and pull in opposite directions.'),
    item('“Design must agree with a works that reports to another division. We should appoint a go-between.”', 'links', 'layers', 'A strained but vital contact gets a remedy.'),
    item('“The hospital’s wards rely on a kitchen that now belongs to a unit with its own profit target.”', 'links', 'account', 'It points to a contact that is likely to suffer.'),
    item('“What does the regional head do that the country head or the branch head does not do already?”', 'layers', 'account', 'A level is asked for its use.'),
    item('“An order for paper passes seven superiors. Four would do.”', 'layers', 'links', 'There are more levels than needed.'),
    item('“Between the plant and the board sit three offices that only pass papers on.”', 'layers', 'links', 'Levels that add nothing cost time and money.'),
    item('“Each deputy has a deputy. Let us see what happens if we leave one row out.”', 'layers', 'flex', 'It is about surplus rows in the chart.'),
    item('“If sales fall in Assam, whom do we ask: the head of the region or the head of the product?”', 'account', 'links', 'It is not clear who answers for the result.'),
    item('“Three committees decide on quality together. So in the end nobody does.”', 'account', 'layers', 'Responsibility is blurred.'),
    item('“With two superiors for each engineer, each can point to the other when a machine is late.”', 'account', 'links', 'Two lines make it hard to hold anyone responsible.'),
    item('“The new chart gives every result one name. That is its strength.”', 'account', 'flex', 'It praises clear responsibility.'),
    item('“The unit is called ‘Petrol Pumps’. What happens when solar pumps come?”', 'flex', 'links', 'The field of the unit is drawn too narrowly for the future.'),
    item('“Every change of the chart needs the consent of 14 offices. In our trade things change every year.”', 'flex', 'layers', 'The structure hinders later change.'),
    item('“The duties are laid down so finely that nobody may take up a new idea.”', 'flex', 'account', 'There is no room for new chances.'),
    item('“Can we add a sixth region next year without turning everything upside down?”', 'flex', 'layers', 'It asks how well the structure copes with growth.'),
  ],
});

export const TESTS: Fact[] = [
  fact('A structure should be tested against the way the firm wants to win in its markets.', 'A structure should be tested only against the charts of its rivals.', 'Rivals may win in another way. The own strategy is the measure.'),
  fact('Specialists who learn from one another should not be torn apart without need.', 'Specialists should be spread evenly over all units in every case.', 'Expert knowledge grows where experts work closely together.'),
  fact('A structure that the available managers cannot run is a poor choice.', 'A structure is chosen first, and the available managers do not matter.', 'Divisions need general managers. If there are none, they have to be trained or hired first.'),
  fact('Laws, licences and unions can rule out a structure.', 'Laws, licences and unions have no bearing on a structure.', 'Banks, for example, may have to keep certain tasks apart.'),
  fact('Each level of management should add something of its own.', 'Each further level of management makes a firm quicker.', 'Levels that only pass papers on cost time and money.'),
  fact('For each result, one name should stand.', 'For each result, several offices should answer together.', 'Where all are responsible, each can point to the others.'),
  fact('Matrix structures often have trouble with clear accountability.', 'Matrix structures are praised above all for clear accountability.', 'Two lines of command make it easy to pass the blame.'),
  fact('The field of a division should be drawn wide enough for new chances.', 'The field of a division should be drawn so narrowly that nothing new fits in.', 'In a changing world, the division must be able to follow its market.'),
  fact('A vital contact that the structure strains needs a remedy.', 'A vital contact that the structure strains will sort itself out.', 'A go-between, a fixed budget or a common target can ease the strain.'),
  fact('What the corporate centre is good at should shape the structure.', 'The corporate centre should look the same in every firm.', 'A centre that spreads a skill needs the experts for it. One that only shares out money does not.'),
  fact('A sound chart still has to fit processes, relations and rewards.', 'A sound chart makes processes, relations and rewards unimportant.', 'These parts must support one another if the structure is to work.'),
  fact('A tailor-made blend of structures can pass the tests better than a pure type.', 'Only a pure type of structure can pass the tests.', 'The nine tests of Michael Goold and Andrew Campbell ask about fit and not about purity.'),
];
const tests = factTemplate({ id: 'S12.true-of-testing-a-structure', conceptId: 'c7', difficulty: 'easy', about: 'testing whether a structure is well designed', facts: TESTS, hints: ['A good structure fits strategy, people and bounds, and stays clear, lean and open to change.'] });

export const unitTemplates: Template[] = atTwoMarks([units, tests, same, ground, fitTests, unitStatements, howMany, designTests]);
