/**
 * S07 Five forces and the value chain: the topic pack. The five forces and their use, barriers to entry, causes of
 * rivalry, power of buyers and suppliers, substitutes and complements, the value chain, the VRIO questions, and
 * cost leadership, differentiation and focus.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './S01.kit';
import { CHAIN_ALT, FORCES_ALT, chainPicture, forcesPicture } from './S07.drawing';

const T = 'S07';

const concepts: Concept[] = [
  { id: 'c1', title: 'The five forces and their use', oneLiner: 'Entrants, rivals, buyers, suppliers and substitutes press on the profit of a whole industry.', links: ['c2', 'c3', 'c4', 'c5'] },
  { id: 'c2', title: 'New entrants and barriers', oneLiner: 'Scale, loyalty, cost advantages, switching costs and rules keep outsiders out.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Rivalry and its causes', oneLiner: 'Structure of the industry, demand, fixed costs and barriers to exit decide how hard firms fight.', links: ['c1', 'c2'] },
  { id: 'c4', title: 'Power of buyers and suppliers', oneLiner: 'Whoever can walk away more easily is stronger.', links: ['c1', 'c5'] },
  { id: 'c5', title: 'Substitutes and complements', oneLiner: 'A substitute is used in place of the product, a complement together with it.', links: ['c1', 'c4'] },
  { id: 'c6', title: 'The value chain: primary activities', oneLiner: 'Inbound logistics, operations, outbound logistics, marketing and sales, service.', links: ['c7', 'c8'] },
  { id: 'c7', title: 'The value chain: support activities', oneLiner: 'Procurement, technology development, human resource management, infrastructure.', links: ['c6', 'c8'] },
  { id: 'c8', title: 'Strengths and three ways to win', oneLiner: 'VRIO tests a strength. Cost leadership, differentiation and focus are the ways to win with it.', links: ['c6', 'c7'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The juice makers of Tamra fear cold coffee from vending machines. Which force is this for them?',
    hints: ['Is cold coffee juice from another maker, or something else for the same thirst?'],
    working: 'Cold coffee comes from another trade and is drunk in place of juice.',
    explanation: 'A substitute: it meets the same need in another way.',
    choices: [
      ['Rivalry, since both are sold as drinks', 'Took a product of another kind for a rival product.', 'Rivals make the same product. Coffee is another one for the same thirst.', 'key'],
      'A substitute, since it is drunk in place of juice',
      ['A new entrant, since the machines are new', 'Took a new thing for a newcomer to the trade.', 'A new entrant would begin to make juice.'],
      ['Power of buyers, since they now have a choice', 'Named an effect in place of the source.', 'Buyers do gain a choice. The pressure comes from the other product.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'easy',
    text: 'Tamra stores its filled juice boxes in a cool hall and sends them to the shops each night. Which activity of the value chain is this?',
    hints: ['Are the boxes inputs or finished goods?'],
    working: 'The boxes are filled. They are stored and brought to buyers.',
    explanation: 'Outbound logistics: finished goods on their way to the buyer.',
    choices: [
      ['Inbound logistics, since goods are stored', 'Looked at the word “stored” alone.', 'Inbound logistics stores inputs, such as the fruit.', 'key'],
      ['Operations, since the boxes need cooling', 'Took care of goods for the making of them.', 'The juice is finished. Cooling only keeps it fresh.'],
      ['Marketing and sales, since shops are served', 'Took delivery for selling.', 'The shops have ordered already. Now the goods travel.'],
      'Outbound logistics, since finished goods move',
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Why do some trades earn well and others hardly at all?**',
      'Tamra Juices is a well-run firm, yet it earns 6% on its capital. A maker of heart valves earns 25%. The reason is not only the skill of the managers. It is the industry. An **industry** is a group of firms whose products meet the same basic need in a like way. Michael Porter’s framework names **five forces** that press on its profit. The stronger they are, the less is left for the firms.',
    ].join('\n'),
  },
  { type: 'diagram', svg: forcesPicture(), alt: FORCES_ALT },
  {
    type: 'text',
    md: [
      '**When is each force strong?**',
      '- **New entrants**, if it is easy to begin. For Tamra it is: a press, a hall and a permit are enough.',
      '- **Rivalry**, if firms are many or equally strong and fight for each buyer. Eleven juice makers want the same shelves.',
      '- **Buyers**, if they buy much, can change easily, or could make the goods themselves. Two chains of shops take half of Tamra’s output.',
      '- **Suppliers**, if they are few, hard to replace, or do not need the industry. Five hundred growers sell oranges, so they are weak.',
      '- **Substitutes**, if goods of another trade meet the same need well and cheaply: cold coffee, lassi, water. Some books count very close substitutes as part of the industry. Draw the line first: what lies outside the industry is a substitute, and what lies inside is a rival.',
      '',
      '**Barriers to entry**',
      '- **Economies of scale**: the cost of a unit falls with output, so a small newcomer is dearer.',
      '- **Brand loyalty**: buyers prefer the name they know.',
      '- **Absolute cost advantages**: know-how, patents, control of an input or cheaper funds, whatever the size of the newcomer.',
      '- **Switching costs**: a change would cost the customer time, trouble or money.',
      '- **Government regulation**: a licence or a ban. If it falls, newcomers come.',
      '',
      '**Four causes of fierce rivalry**',
      '- **Structure**: a **fragmented** trade has many small firms, and none can set the price. A **consolidated** one has a few large firms that answer each other’s every move.',
      '- **Demand**: in a growing market all can sell more. In a shrinking one, each gain is a rival’s loss.',
      '- **High fixed costs**: they run on in any case, so firms cut prices to fill their plants.',
      '- **Barriers to exit**: machines without another use, payments to workers, pride or dependence keep losing firms in the trade.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**How to use the framework, and what it leaves out**',
      'Use it for **one business unit** at a time: a group that makes juice and runs hotels is in two industries. Ask where the forces are **heading**, not only where they are today. Remember that they act **on one another**: newcomers give buyers more choice. And do not just put up with them. Tamra could sign up growers, build a name, or join hands with a rival.',
      '',
      'Some add a sixth force, **complementors**: firms whose products are used together with ours. More charging points sell more electric cars, and too few of them hold the trade back.',
    ].join('\n'),
  },
  { type: 'diagram', svg: chainPicture(), alt: CHAIN_ALT },
  {
    type: 'text',
    md: [
      '**Now look inside: the value chain**',
      'The same author describes a firm as a chain of activities that turn inputs into something that customers value. **Primary activities** make the product, move it, sell it and look after it:',
      '- **Inbound logistics**: receiving, storing and handing out inputs',
      '- **Operations**: turning them into the product, including tests and packing',
      '- **Outbound logistics**: storing finished goods and bringing them to buyers',
      '- **Marketing and sales**: making the product known and possible to buy',
      '- **Service**: fitting, repairing, training and spare parts after the sale',
      '',
      '**Support activities** help all of these. **Procurement** acquires resources. **Technology development** improves products and methods, and know-how counts too. **Human resource management** finds, trains and rewards people. **Infrastructure** covers planning, finance, quality control and information.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'example',
    title: 'Worked example: where does Tamra lag?',
    md: 'Tamra and its closest rival sell an equal litre of juice at the same price. Tamra earns ₹ 5 less on it. The table looks for the leak. Operations cost most, but nearly as much at the rival. The gap comes from **outbound logistics**: half-empty trucks. A chain can win in two ways: do its steps **at lower cost** than others (**cost leadership**), or do them **in a way that buyers pay more for** (**differentiation**).',
    table: {
      caption: 'Cost per litre (₹)',
      head: ['Activity', 'Tamra', 'Rival', 'Gap'],
      rows: [
        ['Inbound logistics', '4', '4', '0'],
        ['Operations', '31', '30', '1 dearer'],
        ['Outbound logistics', '12', '7', '5 dearer'],
        ['Marketing and sales', '8', '9', '1 cheaper'],
        ['Service', '1', '1', '0'],
        ['Total', '56', '51', '5 dearer'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why is not every strength an advantage?**',
      'Because a strength counts only if it passes four questions, known by their initials as **VRIO**:',
      '- **Value**: does it do something for customers? If not, it does not matter how proud the firm is of it.',
      '- **Rareness**: do rivals have it as well? Then it is a **threshold competence**, needed to stay in the trade but no lead.',
      '- **Imitability**: can others copy it? Machines can be bought. A good name, know-how and habits of work are hard to copy.',
      '- **Organisation**: is the firm set up to use it?',
      '',
      'Four times yes makes a **core competence**, on which a lasting advantage can rest.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Three ways to win, and how the chain serves them**',
      '- **Cost leadership**: serve the whole market at the lowest cost of the trade. Every activity is trimmed. Tamra would make three kinds of juice in long runs and fill its trucks both ways. The leader has the lowest **cost**. It may cut its price, or sell at the usual price and keep more.',
      '- **Differentiation**: serve the whole market with something special that buyers prize. One or more activities are done in a way of their own. Tamra would press at night and sell in the morning. The extra price must be higher than the extra cost.',
      '- **Focus**: serve **one narrow group** better or more cheaply than firms that serve everybody. Tamra would make juice without sugar for hospitals only. Low cost for the group is **cost focus**, something special for it is **differentiation focus**.',
      '',
      'A firm that tries a little of each and is best at nothing is **stuck in the middle**: dearer to run than the cost leader, and not special enough to charge more.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Five forces', 'New entrants, rivalry, buyers, suppliers, substitutes: they press on the profit of an industry.', 'Two chains of shops dictate the price of juice: buyers.', 'Using them to judge how well one firm is run.'),
  card('c1', 'Rules for using the five forces', 'One business unit at a time; look ahead; the forces act on one another; a firm can try to change them.', 'A juice maker signs up a second supplier of boxes.', 'One analysis for a group that makes juice and runs hotels.'),
  card('c2', 'Barriers to entry', 'Economies of scale, brand loyalty, absolute cost advantages, switching costs, government regulation.', 'No new ferry licences are given out: regulation.', 'Thinking that high barriers harm the established firms.'),
  card('c2', 'Economies of scale or absolute cost advantage?', 'Scale: cheaper because of size. Absolute: cheaper because of know-how, inputs or funds, whatever the size.', 'Discount on a trainload: scale. Only salt pans on the coast: absolute.', 'Calling every low cost an economy of scale.'),
  card('c2', 'Brand loyalty or switching cost?', 'Loyalty: buyers do not want to change. Switching cost: a change costs them something.', 'Favourite balm: loyalty. Retraining 400 nurses: switching cost.', 'Mixing up liking and being tied.'),
  card('c3', 'Fragmented and consolidated industry', 'Fragmented: many small firms, none sets the price. Consolidated: a few large firms that react to one another.', '200 brick kilns; three oil companies.', 'Thinking that few firms mean little rivalry.'),
  card('c3', 'Four causes of rivalry', 'Structure of the industry, state of demand, high fixed costs, barriers to exit.', 'An airline sells the last seats for almost nothing: fixed costs.', 'Naming only the number of firms.'),
  card('c3', 'Barriers to exit', 'What keeps a losing firm in its trade: special plant, payments to workers, pride, dependence on one trade.', 'A furnace that can serve no other use.', 'Mixing them up with barriers to entry.'),
  card('c4', 'When are buyers strong?', 'They take a large share, can change at little cost, have a choice, or could make the goods themselves.', 'Two bus builders buy nine tenths of all seats.', 'Taking the only customer of a firm for a weak one.'),
  card('c4', 'When are suppliers strong?', 'Few substitutes for their product, costly to change, industry of little weight to them, or able to enter the trade.', 'One maker of a chip that all laptops need.', 'Forgetting that workers supply labour.'),
  card('c5', 'Substitute', 'A product of another trade that meets the same need. It limits the price an industry can charge.', 'Video meetings in place of business flights.', 'Calling the same product from a rival a substitute.'),
  card('c5', 'Complement', 'A product used together with another. Good complements raise demand; some call complementors a sixth force.', 'Charging points and electric scooters.', 'Counting it among the original five.'),
  card('c6', 'Value chain', 'A firm seen as a chain of activities that turn inputs into something customers value.', 'Farm to bottle to shop to refund.', 'Reading it as a chart of who reports to whom.'),
  card('c6', 'Primary activities', 'Inbound logistics, operations, outbound logistics, marketing and sales, service.', 'Repairing a sold pump: service.', 'Putting service after the sale under support.'),
  card('c6', 'Inbound and outbound logistics', 'Inbound: inputs come in and are stored. Outbound: finished goods are stored and go out.', 'Milk tankers; ice cream trucks.', 'Deciding by the word “store” alone.'),
  card('c7', 'Support activities', 'Procurement, technology development, human resource management, infrastructure.', 'Asking for three offers: procurement.', 'Calling procurement a primary activity.'),
  card('c7', 'Two ways to an advantage in the chain', 'Do activities at lower cost than rivals (cost leadership), or in a way that buyers value more (differentiation).', 'Full trucks; a repair within two hours.', 'Looking for savings only.'),
  card('c8', 'VRIO', 'Four questions to a strength: of value, rare, hard to imitate, organisation able to use it?', 'A patented blue that waits for a second vat fails at organisation.', 'Stopping at “rare”.'),
  card('c8', 'Threshold and core competence', 'Threshold: needed to stay in the trade. Core: distinctly better, and valued by buyers.', 'A clean clinic; the only surgeon for one operation.', 'Praising as a strength what all rivals have.'),
  card('c8', 'Cost leadership', 'Serving the whole market at the lowest cost of the trade, with savings in every activity.', 'Four models of chairs in long runs, sold all over the country.', 'Taking it for the lowest price. The leader may charge the usual one.'),
  card('c8', 'Differentiation', 'Serving the whole market with something special for which buyers pay more than it costs.', 'A cooker with a guarantee of 25 years.', 'Adding extras that buyers neither notice nor pay for.'),
  card('c8', 'Focus', 'Serving one narrow group of buyers better or more cheaply than firms that serve everybody.', 'Shoes for nurses only.', 'Calling any special product a focus. Look at how wide the market is.'),
  card('c8', 'Stuck in the middle', 'A firm with neither the lowest cost, nor something special, nor a group of its own.', 'Fans that cost more to make and look like all others.', 'Thinking that a bit of everything is the safest way.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Himadri Group owns tea gardens, a chain of cinemas and a paper mill. How should it use the five forces?',
    hints: ['Do the three businesses share buyers, suppliers and rivals?'],
    working: 'Cinemas, tea and paper belong to three industries, and each has its own forces.',
    explanation: 'One analysis for each of the three businesses.',
    choices: [
      ['Once for the group, as it has one owner', 'Took the owner for the industry.', 'Buyers of tea and guests of a cinema have nothing in common.', 'key'],
      'Once for each of its three businesses',
      ['Only for the largest of the three', 'Left out two industries.', 'The smaller businesses are under pressure too, and by other forces.'],
      ['Not at all, as it is not a single firm', 'Took a wrong use for no use.', 'The framework serves a group well if each unit is studied by itself.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'Demand for jute sacks has fallen for years. The mills are old, their looms can weave nothing else, and most run at half load. A new manager expects some mills to close soon, “so the rest will earn well”. What speaks against this hope?',
    hints: ['What would an owner get for the looms on closing?'],
    working: 'The looms have no other use, so whoever closes loses their whole value. Many will go on and cut prices to fill their mills.',
    explanation: 'Barriers to exit are high. The mills stay, and the fight for orders goes on.',
    choices: [
      ['New mills will be built as soon as one closes', 'Thought of entry.', 'Nobody enters a trade with falling demand and idle looms.', 'key'],
      ['Falling demand makes firms friendlier to each other', 'Turned the effect of demand round.', 'When the market shrinks, each order is won from another mill.'],
      'Looms without another use keep the mills in the trade',
      ['Mills at half load have hardly any costs to cover', 'Forgot the costs that run on.', 'Fixed costs stay the same at half load. This makes the fight harder.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A newcomer plans a works for soap as large as that of the market leader, so that its unit cost will be equally low. Which danger does the plan overlook?',
    hints: ['What happens to supply, prices and capital if the works is so large?'],
    working: 'The capital needed is large. The additional soap presses on prices, and the old firms may strike back.',
    explanation: 'The large output lowers prices and calls forth an answer from the old firms.',
    choices: [
      ['Large works always have a higher unit cost', 'Turned economies of scale round.', 'Large works are usually cheaper per unit. The danger lies elsewhere.', 'key'],
      ['The leader could refuse to let it enter', 'Gave a rival the power of the state.', 'A firm cannot forbid another to make soap.'],
      ['Buyers will not be able to tell its size', 'Raised a point without effect.', 'Buyers need not know how large a works is.'],
      'More soap presses on prices, and rivals strike back',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'Rukmini Resorts lists four strengths. Which one is the best basis for a **lasting** advantage?',
    hints: ['Put the four questions to each: value, rareness, imitability, organisation.'],
    working: 'New beds can be bought by all. The lift is common. The painting is unseen. Trust that has grown for fifty years cannot be bought.',
    explanation: 'The name among families: valued, rare, hard to copy, and used in each season.',
    choices: [
      ['The newest beds of the whole region', 'Chose something that can be bought.', 'Any rival can order the same beds next month.', 'key'],
      ['A lift, as in all hotels of the valley', 'Chose what everyone has.', 'It is needed to stay in the trade, no more.'],
      'A name that families have trusted for fifty years',
      ['A rare painting in the locked office', 'Took rare for valuable.', 'Guests neither see it nor pay for it.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Pavan Fans buys its motors from one works, as it always has. Six others offer the same motor at the same price. How strong is the supplier?',
    hints: ['Is there a choice, even if it is not used?'],
    working: 'Power comes from the lack of a choice. Pavan has six other sources and could change without cost.',
    explanation: 'It is weak: Pavan could go to any of six others tomorrow.',
    choices: [
      'Weak, as six others offer the same motor',
      ['Strong, as Pavan buys from no one else', 'Took a habit for a dependence.', 'Pavan buys there by choice and could leave at any time.', 'key'],
      ['Strong, as no fan runs without a motor', 'Took the need for the power.', 'The need can be met by seven works.'],
      ['Weak, as a motor is a small part of a fan', 'Reached the right word for a wrong reason.', 'Even a small part can come from a powerful supplier if nobody else makes it.'],
    ],
  },
];
const handwritten = writtenOf(T, written);

const ladder = theoryLadder(T, {
  lesson: 'pressure from outside, value from inside',
  cards: 'five forces, value chain, VRIO',
  know: { title: 'Know the forces and the chain', from: ['which-force', 'true-of-entry', 'substitute-or-complement', 'which-primary-activity', 'pick-primary-or-support', 'match-forces-and-chain'] },
  easy: [1],
  guided: { title: 'Barriers, causes and activities, step by step', from: ['which-barrier', 'why-rivalry-is-fierce', 'which-support-activity', 'true-of-bargaining-power', 'which-way-to-win'], hw: [5] },
  first: { title: 'The five forces', from: ['true-of-the-framework', 'which-barrier', 'why-rivalry-is-fierce', 'true-of-bargaining-power', 'true-of-substitutes', 'tf-rivalry'], hw: [3] },
  second: { title: 'The value chain and strengths', from: ['which-support-activity', 'true-of-the-value-chain', 'true-of-vrio', 'which-way-to-win', 'which-primary-activity'] },
  hard: [2, 4],
});

const glossary = [
  { term: 'Five forces', definition: 'New entrants, rivalry, buyers, suppliers and substitutes: the pressures on the profit of an industry.' },
  { term: 'Barrier to entry', definition: 'Something that makes it hard for outsiders to join an industry.' },
  { term: 'Barrier to exit', definition: 'Something that keeps a losing firm from leaving its industry.' },
  { term: 'Economies of scale', definition: 'A fall in the cost of a unit as output grows.' },
  { term: 'Absolute cost advantage', definition: 'A lower cost that newcomers cannot match, whatever their size.' },
  { term: 'Switching cost', definition: 'The time, trouble and money that a change of supplier costs a customer.' },
  { term: 'Fragmented industry', definition: 'An industry of many small firms, none of which can set the price.' },
  { term: 'Consolidated industry', definition: 'An industry in which a few large firms hold most of the market.' },
  { term: 'Bargaining power', definition: 'The ability of a buyer or supplier to get better terms because it can do without the other side.' },
  { term: 'Substitute', definition: 'A product of another trade that meets the same need.' },
  { term: 'Complementor', definition: 'A firm whose product is used together with that of an industry and makes it more useful.' },
  { term: 'Value chain', definition: 'The activities of a firm seen as a chain that turns inputs into something customers value.' },
  { term: 'Procurement', definition: 'The support activity that acquires resources for all parts of a firm.' },
  { term: 'Threshold competence', definition: 'An ability that a firm needs to stay in its trade and that rivals have too.' },
  { term: 'Core competence', definition: 'An ability in which a firm is distinctly better and which buyers value.' },
  { term: 'Cost leadership', definition: 'Serving the whole market at the lowest cost of the trade.' },
  { term: 'Differentiation', definition: 'Serving the whole market with something special that buyers prize and pay for.' },
  { term: 'Focus', definition: 'Serving one narrow group of buyers better or more cheaply than firms that serve everybody.' },
  { term: 'Stuck in the middle', definition: 'Having neither the lowest cost, nor something special, nor a group of buyers of one’s own.' },
  { term: 'VRIO', definition: 'Four questions to a strength: value, rareness, imitability and organisation.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M9',
    unitTitle: 'Strategic analysis and strategic planning',
    title: 'Five forces and the value chain',
    summary:
      'The five forces that press on the profit of an industry and how to use them; barriers to entry; causes of rivalry; the power of buyers and suppliers; substitutes and complements; primary and support activities of the value chain; the four VRIO questions to a strength; and cost leadership, differentiation and focus.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
