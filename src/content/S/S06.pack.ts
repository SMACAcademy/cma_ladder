/**
 * S06 The business environment and PESTEL: the topic pack. What the environment is and what marks it, its layers, the six
 * factors, economic forces, key drivers and scenarios, and strategic groups, segments and critical success factors.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './S01.kit';
import { LAYERS_ALT, layersPicture } from './S06.drawing';

const T = 'S06';

const concepts: Concept[] = [
  { id: 'c1', title: 'The environment and its marks', oneLiner: 'Everything around a firm that acts on it: complex, dynamic, multi-faceted and far-reaching.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Layers of the environment', oneLiner: 'From outside to inside: macro-environment, industry, competitors and markets.', links: ['c1', 'c3', 'c7'] },
  { id: 'c3', title: 'The six factors of PESTEL', oneLiner: 'Political, economic, social, technological, environmental (green) and legal: sort by what has changed first.', links: ['c2', 'c4', 'c5'] },
  { id: 'c4', title: 'Economic forces', oneLiner: 'Growth, interest, exchange rates and prices: who pays, who earns, and in which money?', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Key drivers of change', oneLiner: 'The few factors that can decide whether a strategy succeeds or fails.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'From drivers to scenarios', oneLiner: 'Build pictures of the future on what is both important and uncertain.', links: ['c5'] },
  { id: 'c7', title: 'Close rivals and groups of buyers', oneLiner: 'Strategic groups sort rivals, segments sort buyers, critical success factors say where to excel.', links: ['c2', 'c5'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The city promises in a speech to ban petrol scooters from its centre “some day”. Under which factor should Kosi Cycles enter this today?',
    conventions: ['Classify the change itself, not its later effects.'],
    hints: ['Is there a rule yet that somebody could break?'],
    working: 'A speech shows what those in power want. No rule is in force.',
    explanation: 'Political. It moves to the legal heading once the ban is in force.',
    choices: [
      ['Legal, since a ban is a rule', 'Took a wish of those in power for a rule in force.', 'So far nobody can be fined for riding a scooter in the centre.', 'key'],
      'Political, since it shows what those in power want',
      ['Environmental, since the air will get cleaner', 'Went on to a later effect.', 'Cleaner air may follow. What has changed so far is the attitude of the city.'],
      ['Economic, since scooters will lose value', 'Went on to a later effect.', 'Prices of scooters may fall later. They are not the change itself.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Which change on the list of Kosi Cycles is its key driver?',
    hints: ['Which one can bring or take away the most buyers?'],
    working: 'Cycle lanes on all main roads decide how many people dare to ride. The other three change a cost or a detail.',
    explanation: 'The cycle lanes. If they come, the number of riders can grow many times over.',
    choices: [
      ['The price of saddles goes up by 4%', 'Took a cost for a decisive change.', 'A saddle is a small part of the cost of a bicycle.', 'key'],
      ['Invoices must show one more number', 'Took a duty for a decisive change.', 'It is a small change in the office.'],
      ['Buyers like darker colours this year', 'Took a fashion for a decisive change.', 'The paint can be changed within a week.'],
      'The city builds cycle lanes on all main roads',
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A good firm in the wrong weather**',
      'Kosi Cycles builds sturdy bicycles in Bhagalpur. Its workers are skilled, its books are in order, and yet sales have fallen for three years. The reasons lie outside the gate: scooters on easy loans, imported bicycles and a new road without a cycle lane. The **business environment** is the sum of all conditions, events and influences in and around a firm that affect it. Four words describe it:',
      '',
      '- **Complex**: many influences from many sources act on one another.',
      '- **Dynamic**: it keeps changing, so a study of it grows old.',
      '- **Multi-faceted**: the same change is a chance for one firm and a danger for another. It depends on who looks.',
      '- **Far-reaching**: growth, profit and even survival depend on it.',
      '',
      'Managers cannot stop the weather, but they can see it coming. Sometimes they can even influence it, for example when a trade body speaks up for cycle lanes.',
    ].join('\n'),
  },
  { type: 'diagram', svg: layersPicture(), alt: LAYERS_ALT },
  {
    type: 'table',
    table: {
      caption: 'Each layer has its own question and its own tool',
      head: ['Layer', 'Question', 'Tool'],
      rows: [
        ['Macro-environment', 'Which broad forces touch nearly all firms?', 'PESTEL analysis, scenarios'],
        ['Industry', 'How strongly is the profit of the whole trade pressed?', 'Five forces: newcomers, rivals, buyers, suppliers, substitutes'],
        ['Competitors and markets', 'Who competes like us, and what do which buyers want?', 'Strategic groups, segments, critical success factors'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**PESTEL: six headings for the outermost layer**',
      '- **Political**: who governs, how stable they are, how they stand towards business. Turmoil keeps investors away.',
      '- **Economic**: growth, interest, exchange rates and prices.',
      '- **Social**: how many people there are, how old they are, how they live and what they believe.',
      '- **Technological**: inventions, new materials, new methods.',
      '- **Environmental**: “green” matters only, such as climate, waste and pollution.',
      '- **Legal**: Acts and rules in force, and what courts and regulators decide.',
      '',
      'One change often sets off others. So enter it **by what has changed first**, not by its later effects.',
      '',
      '**The four economic forces, one by one**',
      '- **Growth**: when all buyers spend more, rivals leave one another in peace. In a recession they fight over fewer orders.',
      '- **Interest**: it decides how many people buy on credit, and what the firm’s own funds cost.',
      '- **Exchange rate**: a weaker rupee helps those who earn dollars and hurts those who pay in dollars.',
      '- **Prices**: unsteady **inflation** turns plans into guesses. **Deflation** (falling prices) makes fixed debts heavier.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: the dollar and Kosi Cycles',
    md: 'Each month Kosi sells bicycles abroad for $ 30,000 and buys gears abroad for $ 18,000. The dollar moves from ₹ 84 to ₹ 87. Is that good or bad? The table shows that only the **net** amount of dollars counts. If Kosi bought gears for $ 40,000 instead, it would have to find $ 10,000 more than it earns, and the same change would cost it ₹ 30,000 a month.',
    table: {
      caption: 'Effect on the profit of a month',
      head: ['Step', 'Working', 'Result'],
      rows: [
        ['Dollars left over', '$ 30,000 − $ 18,000', '$ 12,000'],
        ['Gain on each dollar', '₹ 87 − ₹ 84', '₹ 3'],
        ['Effect on profit', '12,000 × ₹ 3', '₹ 36,000 more'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'From a long list to a plan',
    steps: [
      { title: 'Collect', md: 'Note the changes under the six headings, with an eye on where they are going and not only on where they stand.' },
      { title: 'Pick the key drivers', md: 'Most entries hardly matter. **Key drivers of change** are the few with a high impact on success or failure. They differ by industry: chips for a computer maker, an ageing population or public funds for a hospital.' },
      { title: 'Sort by certainty', md: 'If the course of a key driver is fairly sure, plan for it. If it may go one way or another, build **scenarios** on it: two or more pictures of possible futures, each free of contradictions.' },
      { title: 'Test the strategy', md: 'Ask of each scenario: would our strategy still work? What would we have to change? Which early sign would tell us that this future is on its way?' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why look at close rivals and groups of buyers as well?**',
      'Forty firms sell bicycles, but Kosi does not meet them all. Firms with a similar approach, for example the same price level, range and region, form a **strategic group**. Within the group rivalry is direct; a maker of racing machines for ₹ 3 lakh is in another world. Buyers differ too. A **market segment** is a group with similar needs: farmers want a strong carrier, students a low price.',
      '',
      'What a segment prizes, and where a firm must therefore excel to beat its rivals, is a **critical success factor**. For farmers it is a frame that does not break under a sack of rice. The finest gears will not win them.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Business environment', 'All conditions, events and influences in and around a firm that affect it.', 'Loans for scooters hurt a maker of bicycles.', 'Thinking of nature and pollution only.'),
  card('c1', 'Four marks of the environment', 'Complex, dynamic, multi-faceted, far-reaching in its impact.', 'A dry summer pleases one firm and ruins another: multi-faceted.', 'Mixing up complex (many influences) and dynamic (always changing).'),
  card('c1', 'Opportunity or threat?', 'The same change can be either. It depends on the firm that looks at it.', 'Solar panels: good for the fitter, bad for the seller of diesel generators.', 'Calling a change good or bad without naming the firm.'),
  card('c2', 'Three layers of the environment', 'Macro-environment, industry, competitors and markets.', 'Climate; power of the steel mills; the rival next door.', 'Entering a single rival under the macro-environment.'),
  card('c2', 'Industry and sector', 'Industry: firms with the same main product or close substitutes. Sector: a group of related industries.', 'Soap is an industry; daily goods are a sector.', 'Using both words for the same thing.'),
  card('c2', 'Tools for the layers', 'PESTEL and scenarios for the macro-environment; five forces for the industry; strategic groups and segments for rivals and buyers.', 'To compare two rivals, do not reach for PESTEL.', 'Using one tool for all questions.'),
  card('c3', 'PESTEL', 'Political, economic, social, technological, environmental (green) and legal factors.', 'New chips: technological. Later monsoon: environmental.', 'Entering a change by its later effects.'),
  card('c3', 'Political or legal?', 'Political: attitude and stability of those who govern. Legal: rules in force and decisions of courts and regulators.', 'A minister announces a ban: political. The ban comes into force: legal.', 'Entering every act of a government as legal.'),
  card('c3', 'Economic or social?', 'Economic: money, prices, growth. Social: numbers, ages, habits and beliefs of people.', 'Wages fall: economic. Couples prefer small weddings: social.', 'Calling a new habit economic because it changes sales.'),
  card('c4', 'Growth and rivalry', 'Growth eases rivalry, as all can sell more. Decline sharpens it, as each can grow only at the cost of others.', 'Car makers cut prices in a recession.', 'Thinking that weak demand makes rivals tired.'),
  card('c4', 'Interest rates', 'They act on purchases on credit and on the cost of capital.', 'Dearer home loans, fewer orders for a builder.', 'Seeing the loan of the firm only and not the loans of its buyers.'),
  card('c4', 'Weaker rupee', 'Helps those who earn foreign money and hurts those who pay in it. What counts is the net amount.', 'Net $ 12,000 a month at ₹ 3 more: ₹ 36,000 gain.', 'Counting the sales abroad and forgetting the purchases abroad.'),
  card('c4', 'Inflation and deflation', 'Inflation: prices rise; if it is unsteady, planning becomes a guess. Deflation: prices fall; fixed debts become heavier.', 'Prices down 5%, instalment unchanged.', 'Calling slower inflation deflation.'),
  card('c5', 'Key drivers of change', 'The few factors with a high impact on the success or failure of a strategy.', 'Schools change to tablets: key driver for a maker of notebooks.', 'Giving every entry on the list the same weight.'),
  card('c6', 'Scenario', 'A picture of one possible future, free of contradictions, built on key drivers whose course is uncertain.', 'Lanes for cycles on all roads, or on none.', 'Taking a scenario for a forecast of what will come.'),
  card('c6', 'Important and certain, important and uncertain', 'Plan directly for what is important and fairly sure. Build scenarios on what is important and uncertain.', 'Age of the population: sure. Result of trade talks: uncertain.', 'Building scenarios on what is uncertain but hardly matters.'),
  card('c7', 'Strategic group', 'Firms of one industry with a similar approach, such as price level, range and reach.', 'Cheap hotels for students in one hill town.', 'Grouping rivals by their size.'),
  card('c7', 'Market segment and critical success factor', 'Segment: buyers with similar needs. Critical success factor: what they prize and where a firm must excel.', 'Farmers want a frame that carries a sack.', 'Excelling in something that buyers do not ask for.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Mahua Soaps studies its surroundings. Which of its four notes belongs to the **macro-environment**?',
    hints: ['Which one touches firms of nearly every trade?'],
    working: 'Three notes speak of soap. One speaks of the whole country.',
    explanation: 'An ageing population touches banks, builders and schools as much as a soap maker.',
    choices: [
      ['Two large mills supply oil to all soap makers', 'Stopped at the layer of the industry.', 'It presses on every soap maker, but not on other trades.', 'key'],
      ['Hotels want small soaps, families large ones', 'Took groups of buyers for a broad force.', 'It tells two segments of the soap market apart.'],
      'The share of people above sixty is growing',
      ['One rival sells the same soaps in the same towns', 'Took a single rival for a broad force.', 'A close rival belongs to the innermost layer around the firm.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Pinaka Tools buys steel abroad for $ 50,000 a month and sells tools abroad for $ 20,000. A director says: “We export. So a weaker rupee is good for us.” What is right?',
    conventions: ['The dollar amounts stay as they are.'],
    hints: ['How many dollars does the firm have to buy each month?'],
    working: 'Paid 50,000 less earned 20,000: Pinaka must buy $ 30,000 a month. With a weaker rupee each of these dollars costs more.',
    explanation: 'It is bad for Pinaka, as the firm pays more dollars than it earns.',
    choices: [
      ['It is good, as each dollar earned brings more', 'Counted the exports and forgot the steel.', 'The gain on 20,000 dollars is smaller than the loss on 50,000.', 'key'],
      'It is bad, as the firm pays more dollars than it earns',
      ['It makes no difference, as both sides rise', 'Took both sides for equal.', 'Both rise in rupees, but one side is more than twice as large.'],
      ['It is good, as steel from abroad becomes cheaper', 'Turned the effect of a weaker rupee round.', 'A weaker rupee makes purchases abroad dearer.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Tarang Boats has written one scenario: tourism doubles and the firm sells twice as many boats. The board calls this “our scenario planning”. What is the main weakness?',
    hints: ['What are scenarios for?'],
    working: 'One picture that the board likes is a hope or a forecast. It does not ask what happens if tourism falls.',
    explanation: 'There is only one future. Without a second one the board never tests whether its strategy could stand a bad turn.',
    choices: [
      ['The figures should be worked out to the rupee', 'Took a scenario for a budget.', 'Exact figures would not make the single picture more likely.', 'key'],
      ['Tourism is no matter for a maker of boats', 'Denied a main driver.', 'Tourists hire boats, so the matter is important.'],
      ['The board should have left it to a bank', 'Asked who instead of what.', 'Those who will act on the plan should think it through.'],
      'With one future only, the strategy is never tested',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Guests of cheap station hotels were asked what they value. A clean bed got 9 points out of 10, a safe locker 8, a view 2 and a swimming pool 1. Hotel Rahi has a fine pool and old mattresses. What follows?',
    hints: ['In what must a hotel for these guests excel?'],
    working: 'Bed and locker are critical success factors here. The pool gets 1 point out of 10.',
    explanation: 'New mattresses come first. The hotel is strong where its guests do not look, and weak where they do.',
    choices: [
      ['It should advertise its pool, as no rival has one', 'Took anything special for an advantage.', 'These guests give a pool 1 point out of 10. It will not bring them in.', 'key'],
      'It should first renew the mattresses in its rooms',
      ['It should build a terrace, so that all four are met', 'Gave all wishes the same weight.', 'A view gets 2 points. The money is better spent on the bed.'],
      ['It is well placed, as strong and weak points cancel', 'Added up points that do not weigh the same.', 'A clean bed counts nine times as much as a pool for these guests.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'Last year Lohit Umbrellas paid for a thorough study of its environment. The managing director wants to use it for the next ten years. Which mark of the environment has been overlooked?',
    hints: ['What happens to the study as time goes by?'],
    working: 'Buyers, rivals, laws and weather go on changing. A study describes them at one time.',
    explanation: 'The environment is dynamic. The study has to be renewed.',
    choices: [
      ['It is complex, so ten studies are needed at once', 'Mixed up many influences and constant change.', 'A thorough study can deal with many influences. It cannot stop time.', 'key'],
      ['It is far-reaching, so the study was too expensive', 'Turned the meaning round.', 'The larger the impact, the more a study is worth.'],
      ['It is multi-faceted, so no study can be of any use', 'Went from different views to no view at all.', 'Different views call for a discussion, not for an end to it.'],
      'It is dynamic, so the study will soon be out of date',
    ],
  },
];
const handwritten = writtenOf(T, written);

const ladder = theoryLadder(T, {
  lesson: 'the world around the firm',
  cards: 'layers, factors and drivers',
  know: { title: 'Know the layers and factors', from: ['true-of-the-environment', 'which-layer', 'which-factor', 'true-of-key-drivers', 'match-environment-words'] },
  easy: [1],
  guided: { title: 'Sort and choose, step by step', from: ['which-characteristic', 'which-tool', 'pick-the-factor', 'find-the-key-driver'], hw: [5] },
  first: { title: 'Environment, layers and factors', from: ['which-characteristic', 'true-of-the-layers', 'which-tool', 'pick-the-factor', 'tf-pestel'] },
  second: { title: 'Economy, drivers, rivals and buyers', from: ['true-of-economic-forces', 'economic-shock-scenes', 'find-the-key-driver', 'true-of-scenarios', 'true-of-groups-and-segments'], hw: [4] },
  hard: [2, 3],
});

const glossary = [
  { term: 'Business environment', definition: 'All conditions, events and influences in and around a firm that affect it.' },
  { term: 'Macro-environment', definition: 'The outermost layer: broad forces that touch firms of nearly every trade.' },
  { term: 'Industry', definition: 'Firms that offer the same main product or close substitutes for it.' },
  { term: 'Sector', definition: 'A group of closely related industries.' },
  { term: 'PESTEL', definition: 'Six headings for the macro-environment: political, economic, social, technological, environmental and legal.' },
  { term: 'Demography', definition: 'The size and make-up of a population, for example by age.' },
  { term: 'Inflation', definition: 'A rise of the general level of prices.' },
  { term: 'Deflation', definition: 'A fall of the general level of prices.' },
  { term: 'Recession', definition: 'A time in which the output of an economy shrinks.' },
  { term: 'Key driver of change', definition: 'A factor with a high impact on the success or failure of a strategy.' },
  { term: 'Scenario', definition: 'A picture of one possible future, used to test a strategy.' },
  { term: 'Strategic group', definition: 'Firms of one industry that compete in a similar way.' },
  { term: 'Market segment', definition: 'A group of buyers with similar needs.' },
  { term: 'Critical success factor', definition: 'A feature that a group of buyers prizes and in which a firm must therefore excel.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M9',
    unitTitle: 'Strategic analysis and strategic planning',
    title: 'The business environment and PESTEL',
    summary:
      'What the business environment is and the four marks that describe it; its layers and the tool for each; the six factors of PESTEL; growth, interest, exchange rates and prices; key drivers of change and scenarios; and strategic groups, market segments and critical success factors.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
