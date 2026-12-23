/**
 * E01 templates on what economics is and how it divides: economics and business economics (c1),
 * microeconomics and macroeconomics (c2), and positive and normative economics (c3). Every wrong
 * option is a named confusion: an industry taken for an aggregate, a disputed claim taken for a value
 * judgement, a recommendation with figures in it taken for a fact.
 */
import { gridTemplate, pickTemplate, statementTemplate } from './E01.shared';
import type { Axis, GridItem, Sided, Statement } from './E01.shared';

// ---------------------------------------------------------------- c2 easy: is it micro or macro?

export const MICRO = 'Microeconomics';
export const MACRO = 'Macroeconomics';

export const MICRO_MACRO_ITEMS: Sided[] = [
  {
    text: 'How the price of onions is set in a wholesale market',
    side: MICRO,
    why: 'It is the price of one commodity in one market, a question about an individual market.',
    mistake: 'Took the price of one commodity for the general price level.',
  },
  {
    text: 'The demand for one company’s scooters',
    side: MICRO,
    why: 'It concerns the product of a single firm.',
    mistake: 'Took one firm’s demand for an economy-wide total.',
  },
  {
    text: 'The output and costs of the cement industry',
    side: MICRO,
    why: 'An industry is a group of firms making one product, and microeconomics studies it as an individual market, not as a total for the whole economy.',
    mistake: 'Thought an industry is large enough to be a macroeconomic total.',
    trap: true,
  },
  {
    text: 'How a household divides its income between food and clothing',
    side: MICRO,
    why: 'It is the choice of one consumer unit.',
    mistake: 'Took the spending of one household for total consumption in the economy.',
  },
  {
    text: 'The wage paid to weavers in the handloom industry',
    side: MICRO,
    why: 'It is the price of one kind of labour in one industry.',
    mistake: 'Took the wage of one group of workers for the level of employment in the economy.',
  },
  {
    text: 'The national income of a country',
    side: MACRO,
    why: 'It is the total income of the whole economy.',
    mistake: 'Took national income for the income of an individual unit.',
  },
  {
    text: 'The general level of prices and the rate of inflation',
    side: MACRO,
    why: 'It is an average of all prices in the economy, a total measure, not the price of one good.',
    mistake: 'Thought inflation is microeconomic because it is about prices.',
    trap: true,
  },
  {
    text: 'The level of unemployment in the whole economy',
    side: MACRO,
    why: 'It is a total for the whole economy.',
    mistake: 'Took unemployment in the economy for the staffing of one firm.',
  },
  {
    text: 'Total saving and investment in the economy',
    side: MACRO,
    why: 'Both are totals for the whole economy.',
    mistake: 'Took economy-wide saving for one household’s saving.',
  },
  {
    text: 'The rate of growth of a country’s output',
    side: MACRO,
    why: 'It measures the change in the output of the whole economy.',
    mistake: 'Took the growth of the whole economy for the growth of one firm.',
  },
];

export const microOrMacroTemplate = pickTemplate({
  name: 'micro-or-macro',
  conceptId: 'c2',
  difficulty: 'easy',
  asks: { [MICRO]: 'Which of these is studied in microeconomics?', [MACRO]: 'Which of these is studied in macroeconomics?' },
  leads: [
    (c) => `${c.who} is sorting topics for an economics revision list.`,
    () => 'Economics is divided into microeconomics and macroeconomics.',
    (c) => `A teacher in ${c.town} writes four topics on the board.`,
  ],
  items: MICRO_MACRO_ITEMS,
  hints: ['Microeconomics looks at one consumer, one firm, one industry or one market; macroeconomics looks at totals and averages for the whole economy.'],
});

// ---------------------------------------------------------------- c2 medium: statements about micro and macro

export const MICRO_MACRO_STATEMENTS: Statement[] = [
  {
    text: 'Microeconomics is often called price theory, because it explains how the prices of goods and factors are determined.',
    truth: true,
    reason: 'Microeconomics explains the price and output of individual goods and the rewards of individual factors, which is why it is called price theory.',
    mistake: 'Did not know that microeconomics is called price theory.',
    why: 'The prices of individual goods and factors are the central questions of microeconomics.',
  },
  {
    text: 'Macroeconomics is often called income theory, because national income and employment are its central questions.',
    truth: true,
    reason: 'Macroeconomics explains the level of national income, output and employment of the whole economy.',
    mistake: 'Did not know that macroeconomics is called income theory.',
    why: 'National income and employment are the central questions of macroeconomics.',
  },
  {
    text: 'An industry, even a very large one, is studied in microeconomics.',
    truth: true,
    reason: 'An industry is the group of firms producing one product, so it is an individual market and not a total for the whole economy.',
    mistake: 'Thought a large industry must be studied in macroeconomics.',
    why: 'Size does not make a unit macroeconomic; only economy-wide totals are.',
  },
  {
    text: 'Micro and macro depend on each other: individual decisions add up to totals, and the totals shape those decisions.',
    truth: true,
    reason: 'National income is the result of what households and firms do, and its level affects what each household and firm can sell and buy.',
    mistake: 'Thought the two branches are independent.',
    why: 'Individual choices add up to the totals, and the totals feed back into individual choices.',
  },
  {
    text: 'Microeconomics explains how one consumer, one firm or one industry reaches its best position.',
    truth: true,
    reason: 'The consumer’s satisfaction, the producer’s output and the firm’s profit are all studied unit by unit in microeconomics.',
    mistake: 'Thought microeconomics studies only prices and never the choices of a unit.',
    why: 'The choices of individual units are the heart of microeconomics.',
  },
  {
    text: 'Macroeconomics studies the price of each good separately, so it is called price theory.',
    truth: false,
    reason: 'Price theory is microeconomics; macroeconomics deals with the general price level, not with the prices of individual goods.',
    mistake: 'Swapped price theory and income theory.',
    why: 'Prices of individual goods are a microeconomic question.',
  },
  {
    text: 'An industry is a macroeconomic unit because it is made up of many firms.',
    truth: false,
    reason: 'An industry is still one market for one product; macroeconomics studies totals for the whole economy.',
    mistake: 'Thought a group of firms is a macroeconomic total.',
    why: 'Grouping firms into an industry does not make it the whole economy.',
  },
  {
    text: 'Microeconomics and macroeconomics are independent, so a student of one never needs the other.',
    truth: false,
    reason: 'The totals of macroeconomics are built from individual choices, and those choices are shaped by economy-wide conditions such as inflation.',
    mistake: 'Thought the two branches have nothing to do with each other.',
    why: 'A slowdown or a rise in interest rates changes what a firm can sell and what it pays.',
  },
  {
    text: 'The general price level is a subject of microeconomics because it is about prices.',
    truth: false,
    reason: 'The general price level is an average of all prices in the economy, a total measure studied in macroeconomics.',
    mistake: 'Thought anything about prices is microeconomic.',
    why: 'One price is micro; the level of all prices together is macro.',
  },
  {
    text: 'Macroeconomics deals only with the government and has nothing to say about households and firms.',
    truth: false,
    reason: 'Macroeconomics studies total consumption, investment and output, which come from households and firms as well as from the government.',
    mistake: 'Thought macroeconomics is only about the government.',
    why: 'Households and firms make up most of the totals that macroeconomics studies.',
  },
];

export const microMacroStatementTemplate = statementTemplate({
  name: 'micro-macro-statements',
  version: 2,
  conceptId: 'c2',
  difficulty: 'medium',
  leads: [
    (c) => `${c.who} is revising the difference between microeconomics and macroeconomics.`,
    () => 'Read these statements about the two branches of economics.',
    (c) => `A study group in ${c.town} is discussing how microeconomics and macroeconomics are related.`,
  ],
  statements: MICRO_MACRO_STATEMENTS,
  hints: ['Micro: individual units, even large ones such as an industry. Macro: totals and averages for the whole economy.'],
  keyTexts: ['An industry is a macroeconomic unit because it is made up of many firms.', 'Macroeconomics studies the price of each good separately, so it is called price theory.'],
});

// ---------------------------------------------------------------- c3 easy: positive or normative?

export const POSITIVE = 'Positive';
export const NORMATIVE = 'Normative';

export const POSITIVE_NORMATIVE_ITEMS: Sided[] = [
  {
    text: 'A rise in the price of petrol reduces the quantity of petrol people buy, other things being equal.',
    side: POSITIVE,
    why: 'It says what happens, and it can be checked against data.',
    mistake: 'Took a statement of cause and effect for a value judgement.',
  },
  {
    text: 'Raising the tax on cigarettes will reduce smoking among the young.',
    side: POSITIVE,
    why: 'It predicts an effect that data can confirm or reject; it does not say whether the tax is good.',
    mistake: 'Thought any statement about a policy is normative.',
    trap: true,
  },
  {
    text: 'If the minimum wage is set above the market wage, some workers will lose their jobs.',
    side: POSITIVE,
    why: 'Whether it proves right or wrong, it is a claim about what happens, which can be tested.',
    mistake: 'Thought a disputed claim must be normative.',
    trap: true,
  },
  {
    text: 'When bus fares in a town rose from ₹ 20 to ₹ 25, the number of daily riders fell.',
    side: POSITIVE,
    why: 'It reports what happened, which records can confirm.',
    mistake: 'Took a report of what happened for a judgement of what should happen.',
  },
  {
    text: 'Higher interest rates make home loans costlier and reduce borrowing for houses.',
    side: POSITIVE,
    why: 'It describes cause and effect that can be checked against data.',
    mistake: 'Took a statement about interest rates for a recommendation.',
  },
  {
    text: 'The government ought to give free school meals to every child.',
    side: NORMATIVE,
    why: 'The word ought shows a judgement of what is desirable, which facts alone cannot settle.',
    mistake: 'Took a value judgement for a statement of fact.',
  },
  {
    text: 'People with higher incomes should pay a larger share of their income as tax.',
    side: NORMATIVE,
    why: 'It says what is fair, which is a value judgement.',
    mistake: 'Took a view about fairness for a statement of fact.',
  },
  {
    text: 'Controlling inflation is more important than reducing unemployment.',
    side: NORMATIVE,
    why: 'Ranking two goals is a value judgement; no data can prove that one goal matters more.',
    mistake: 'Thought a statement without the word should cannot be normative.',
    trap: true,
  },
  {
    text: 'Bus fares should be cut to ₹ 15 so that more people use buses.',
    side: NORMATIVE,
    why: 'It recommends a policy; the figures in it do not make it a statement of fact.',
    mistake: 'Thought a statement with figures in it must be positive.',
    trap: true,
  },
  {
    text: 'It is unfair that a few firms earn very high profits.',
    side: NORMATIVE,
    why: 'Calling something unfair is a value judgement.',
    mistake: 'Took a judgement of fairness for a fact about profits.',
  },
  {
    text: 'Factories that pollute rivers should be shut down.',
    side: NORMATIVE,
    why: 'It says what ought to be done, which rests on values.',
    mistake: 'Took a recommendation for a description.',
  },
];

export const positiveOrNormativeTemplate = pickTemplate({
  name: 'positive-or-normative',
  conceptId: 'c3',
  difficulty: 'easy',
  asks: { [POSITIVE]: 'Which of these is a positive statement?', [NORMATIVE]: 'Which of these is a normative statement?' },
  leads: [
    (c) => `${c.who} is sorting statements heard in a debate on economic policy.`,
    () => 'Economic statements can be positive or normative.',
    (c) => `A newspaper in ${c.town} prints four opinions and claims on its business page.`,
  ],
  items: POSITIVE_NORMATIVE_ITEMS,
  hints: ['A positive statement says what is, was or will be, and can be checked against facts, even if it turns out false. A normative statement says what ought to be.'],
});

// ---------------------------------------------------------------- c3 medium: statements about positive and normative

export const POSITIVE_NORMATIVE_STATEMENTS: Statement[] = [
  {
    text: 'A positive statement can be tested against facts, even if it turns out to be false.',
    truth: true,
    reason: 'Being testable, not being true, is what makes a statement positive.',
    mistake: 'Thought a positive statement must be true.',
    why: 'A false prediction is still a testable claim about what is.',
  },
  {
    text: 'Economists who agree on every fact can still disagree about a normative statement.',
    truth: true,
    reason: 'Normative questions need a view of what is good or fair, which facts alone cannot supply.',
    mistake: 'Thought normative questions can be settled by facts alone.',
    why: 'Values differ between people even when the facts are agreed.',
  },
  {
    text: 'Economics is usually treated as both a positive and a normative science.',
    truth: true,
    reason: 'It explains things as they are, and it is also used to judge what would be better.',
    mistake: 'Thought economics must be only one of the two.',
    why: 'Economists explain facts and also give advice that rests on values.',
  },
  {
    text: 'Sound normative advice is usually built on positive analysis of what each choice would lead to.',
    truth: true,
    reason: 'A recommendation is sound only if the predicted effects behind it are right, and those predictions are positive.',
    mistake: 'Thought positive and normative analysis never work together.',
    why: 'Advice depends on knowing the effects of each choice.',
  },
  {
    text: 'Words such as ought, should and better often signal a normative statement.',
    truth: true,
    reason: 'These words express a judgement of what is desirable, though a statement can be normative without them.',
    mistake: 'Did not recognise the usual signs of a value judgement.',
    why: 'Ought and should express what is desirable, which is the mark of a normative statement.',
  },
  {
    text: 'A statement is positive only if it is true.',
    truth: false,
    reason: 'A positive statement is one that can be checked against facts; a prediction that proves wrong is still positive.',
    mistake: 'Thought positive means true.',
    why: 'Positive means testable; the test may show the statement false.',
  },
  {
    text: 'Normative statements can be proved or disproved by collecting enough data.',
    truth: false,
    reason: 'A normative statement depends on value judgements, which data alone cannot prove or disprove.',
    mistake: 'Thought data can settle a value judgement.',
    why: 'Data tell us what happens, not what ought to happen.',
  },
  {
    text: 'Positive economics tells a firm what it ought to do, and normative economics describes what is.',
    truth: false,
    reason: 'It is the other way round: positive economics describes what is, and normative economics says what ought to be.',
    mistake: 'Swapped positive and normative.',
    why: 'Positive is about what is; normative is about what ought to be.',
  },
  {
    text: 'As a positive science, economics passes judgement on what is right and wrong.',
    truth: false,
    reason: 'A positive science only explains what is; judging right and wrong is the work of a normative science.',
    mistake: 'Gave the positive side the work of the normative side.',
    why: 'Value judgements belong to normative economics.',
  },
  {
    text: 'A statement that contains figures is always a positive statement.',
    truth: false,
    reason: 'A recommendation such as ‘the fare should be cut to ₹ 15’ contains a figure but is still normative.',
    mistake: 'Thought figures make a statement positive.',
    why: 'What matters is whether the statement says what is or what ought to be.',
  },
];

export const positiveNormativeStatementTemplate = statementTemplate({
  name: 'positive-normative-statements',
  version: 2,
  conceptId: 'c3',
  difficulty: 'medium',
  leads: [
    (c) => `${c.who} is revising positive and normative economics.`,
    () => 'Read these statements about positive and normative economics.',
    (c) => `A class in ${c.town} is asked to judge these statements.`,
  ],
  statements: POSITIVE_NORMATIVE_STATEMENTS,
  hints: ['Positive: what is, testable even if false. Normative: what ought to be, resting on values.'],
  keyTexts: ['A statement is positive only if it is true.', 'Positive economics tells a firm what it ought to do, and normative economics describes what is.'],
});

// ---------------------------------------------------------------- c3 complex: both questions at once

const MICRO_ADJ = 'microeconomic';
const MACRO_ADJ = 'macroeconomic';

export const STATEMENT_AXES: [Axis, Axis] = [
  {
    labels: [POSITIVE, NORMATIVE],
    meaning: {
      [POSITIVE]: 'Says what is, was or will be, and can be checked against facts.',
      [NORMATIVE]: 'Says what ought to be, and rests on a value judgement.',
    },
    slip: 'Mixed up a statement of fact with a value judgement.',
  },
  {
    labels: [MICRO_ADJ, MACRO_ADJ],
    meaning: {
      [MICRO_ADJ]: 'Is about an individual consumer, firm, industry or market.',
      [MACRO_ADJ]: 'Is about the economy as a whole: total output, employment, the price level or growth.',
    },
    slip: 'Mixed up an individual market with the economy as a whole.',
  },
];

export const pairLabel = (a: string, b: string) => `${a} and ${b}`;

export const GRID_ITEMS: GridItem[] = [
  {
    text: 'A rise in the price of milk in Pune reduced the quantity of milk bought there.',
    a: POSITIVE,
    b: MICRO_ADJ,
    trap: 'b',
    because: 'It reports what happened in one market for one good, which data can check.',
  },
  {
    text: 'The country’s unemployment rate rose last year as factories cut their output.',
    a: POSITIVE,
    b: MACRO_ADJ,
    trap: 'b',
    because: 'It reports a fact about total unemployment in the economy; the mention of factories does not make it a question about one firm.',
  },
  {
    text: 'The government should aim to keep inflation low and stable.',
    a: NORMATIVE,
    b: MACRO_ADJ,
    trap: 'b',
    because: 'It states a goal, which is a value judgement, about the general price level of the whole economy.',
  },
  {
    text: 'Sugar mills ought to pay cane farmers within two weeks of delivery.',
    a: NORMATIVE,
    b: MICRO_ADJ,
    trap: 'b',
    because: 'It says what one industry ought to do in its dealings with its suppliers, which is a value judgement about an individual market.',
  },
  {
    text: 'If interest rates rise, total investment in the economy falls.',
    a: POSITIVE,
    b: MACRO_ADJ,
    trap: 'a',
    because: 'It predicts an effect on an economy-wide total that data can test; it recommends nothing.',
  },
  {
    text: 'The cinema should lower its ticket price to fill more seats.',
    a: NORMATIVE,
    b: MICRO_ADJ,
    trap: 'a',
    because: 'It is advice to one business, and advice on what ought to be done is normative even when it is practical.',
  },
  {
    text: 'A higher tax on cigarettes will reduce the number of cigarettes a tobacco company sells.',
    a: POSITIVE,
    b: MICRO_ADJ,
    trap: 'a',
    because: 'It predicts the effect of a tax on one firm’s sales, which can be tested; it does not say whether the tax is good.',
  },
  {
    text: 'Reducing unemployment is more important than balancing the government’s budget.',
    a: NORMATIVE,
    b: MACRO_ADJ,
    trap: 'a',
    because: 'Ranking two economy-wide goals is a value judgement, even without the word should.',
  },
  {
    text: 'The output of the cotton textile industry fell after the price of raw cotton went up.',
    a: POSITIVE,
    b: MICRO_ADJ,
    trap: 'b',
    because: 'It reports a fact about one industry, which is an individual market and not the whole economy.',
  },
  {
    text: 'A steel company should install cleaner furnaces even though they cost more.',
    a: NORMATIVE,
    b: MICRO_ADJ,
    trap: 'a',
    because: 'It says what one firm ought to do, weighing cleaner air against cost, which is a value judgement.',
  },
  {
    text: 'When the general price level rises, each rupee buys less.',
    a: POSITIVE,
    b: MACRO_ADJ,
    trap: 'b',
    because: 'It states a fact about the general price level of the whole economy, not about one price.',
  },
  {
    text: 'The country’s national income ought to be shared more equally among its people.',
    a: NORMATIVE,
    b: MACRO_ADJ,
    trap: 'a',
    because: 'It is a judgement of fairness about the economy-wide total of income.',
  },
];

export const gridClassifyTemplate = gridTemplate({
  name: 'positive-normative-micro-macro',
  conceptId: 'c3',
  difficulty: 'complex',
  axes: STATEMENT_AXES,
  pair: pairLabel,
  items: GRID_ITEMS,
  ask: 'How is this statement best classified?',
  hints: [
    'Ask two separate questions: can it be checked against facts, or does it rest on a value judgement? Is it about one unit or market, or about the whole economy?',
    'An industry is one market, and a prediction about a policy is still positive.',
  ],
});
