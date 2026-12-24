/**
 * E08 word-option templates: what a market is, how markets are classified, the four
 * market structures, the language of revenue and the behavioural principles. Bank templates are verified from the marker each prompt carries; the
 * custom ones (the sign of MR, a position on a straight-line demand curve, the shut-down decision)
 * recompute their answer from the printed figures.
 */
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import { formatRupees } from '@/engine/math/money';
import type { Template } from '../api';
import { IGNORE_SIGN, MR_RULE, answerText, bankTemplate, err, firm, mcqMeta, rupeesIn, textMcq, w, withRetries, type BankItem, type McqBody, type Wrong } from './E08.shared';

// ---------------------------------------------------------------- c2: what a market is

const MEANING: BankItem[] = [
  {
    marker: 'market in economics',
    stems: ['What does the word market in economics mean?', 'Which statement best describes a market in economics?'],
    correct: 'The buyers and sellers of a good who deal with one another',
    wrong: [
      w('A fixed place where buyers and sellers meet in person', 'Took the everyday meaning of market.', 'A market needs no fixed place: goods sold online or by telephone still have a market.', true),
      w('The shops of one town that sell one kind of good', 'Limited a market to one town.', 'A market extends as far as buyers and sellers can deal with each other.'),
      w('The government office that fixes the price of a good', 'Took a market as a price-fixing authority.', 'In a market, price comes from the dealings of buyers and sellers.'),
    ],
    hint: 'Ask whether a meeting place is really needed.',
    working: 'What makes a market is contact between buyers and sellers, through which goods change hands.',
    explanation: 'A market is defined by buyers and sellers in contact, not by a place.',
  },
  {
    marker: 'must be present',
    stems: ['What must be present for a market to exist?', 'Which of these must be present before we can speak of a market?'],
    correct: 'Contact between buyers and sellers',
    wrong: [
      w('A building in which goods are shown', 'Took a market as a place.', 'Deals can be struck by telephone or online, with no building.', true),
      w('A large number of sellers', 'Took perfect competition for every market.', 'A monopoly has one seller and is a market too.'),
      w('A price fixed by the government', 'Thought a market needs an official price.', 'Buyers and sellers settle prices between them.'),
    ],
    hint: 'What is common to a village fair and a website?',
    working: 'Goods change hands because buyers and sellers are in touch with one another.',
    explanation: 'Contact is enough; the place, the number of sellers and the rules on price can differ.',
  },
  {
    marker: 'sold only on a website',
    stems: ['Second-hand books are sold only on a website, and buyer and seller never meet. Is there a market?', 'Buyers and sellers of used phones, sold only on a website, live in different States. Is there a market?'],
    correct: 'Yes, since buyers and sellers are in contact',
    wrong: [
      w('No, since there is no common meeting place', 'Took a market as a place.', 'No place is needed as long as the two sides can deal with each other.', true),
      w('No, since the goods are not new', 'Thought only new goods have a market.', 'Used goods are bought and sold like any others.'),
      w('Yes, but only if a shop is opened later', 'Thought an online sale does not count.', 'The sale on the website is already an exchange between buyer and seller.'),
    ],
    hint: 'Do buyers and sellers deal with each other?',
    working: 'The website brings the two sides into contact, and goods are exchanged.',
    explanation: 'Contact, not a place, makes a market.',
  },
  {
    marker: 'one firm sells',
    stems: ['In a town, one firm sells piped water to all homes. Which statement is right?', 'Only one firm sells electricity in a region. Which statement is right?'],
    correct: 'It is a market with a single seller',
    wrong: [
      w('It is not a market, as there is no rival', 'Thought a market needs competition.', 'Buyers and a seller are in contact, so there is a market, though not a competitive one.', true),
      w('It is a perfect market, as all pay one price', 'Took one price as proof of perfect competition.', 'Perfect competition needs many sellers.'),
      w('It is a market with a single buyer', 'Swapped seller and buyer.', 'All the homes are buyers.'),
    ],
    hint: 'Count the sellers and the buyers.',
    working: 'There are many buyers and one seller, in contact with each other.',
    explanation: 'A market can have any number of sellers; with one it is a monopoly.',
  },
  {
    marker: 'classified advertisement',
    stems: ['A used tractor changes hands through a classified advertisement, and the two parties settle the price by telephone. Why is this a market?'],
    correct: 'Buyer and seller were in contact',
    wrong: [
      w('The newspaper office served as the meeting place', 'Looked for a place.', 'No meeting place is needed, and nobody met at the newspaper office.', true),
      w('The price was settled without any bargaining', 'Took a fixed price as the test.', 'Whether there is bargaining makes no difference to the meaning of a market.'),
      w('The tractor was of the same kind as all the others', 'Took identical goods as the test.', 'Identical goods mark perfect competition and not every market.'),
    ],
    hint: 'What did the advertisement and the telephone do for the two parties?',
    working: 'They put the buyer and the seller in touch, and the tractor was exchanged at an agreed price.',
    explanation: 'A market exists wherever buyers and sellers are in contact, whatever the means.',
  },
  {
    marker: 'no buyer has any way of learning',
    stems: ['A hermit makes baskets in a forest and would like to sell them, but no buyer has any way of learning about them. Is there a market for these baskets?'],
    correct: 'No, since no buyer can reach the seller',
    wrong: [
      w('No, since a forest is not a place for shops', 'Took a market as a place.', 'If buyers could reach the seller by telephone, a forest would be no bar.', true),
      w('Yes, since there is a seller with goods to sell', 'Counted the seller and forgot the buyers.', 'A market needs both sides, in touch with each other.'),
      w('Yes, since baskets are sold in many other places', 'Took other sellers’ market for this one.', 'The question is about these baskets, which no buyer knows of.'),
    ],
    hint: 'Which half of a market is missing?',
    working: 'There is a seller, but no contact with buyers, so nothing can change hands.',
    explanation: 'Goods alone do not make a market. Buyers and sellers must be able to deal with each other.',
  },
  {
    marker: 'the gold market',
    stems: ['When economists speak of the gold market, what do they mean?'],
    correct: 'The people who buy and sell gold among themselves',
    wrong: [
      w('The street of a city where most gold shops stand', 'Took a market as a place.', 'Gold is also traded by telephone and online, far from any such street.', true),
      w('The total stock of gold that a country possesses', 'Took the goods for the market.', 'A stock of a good is not a market until people deal in it.'),
      w('The office that announces the price of gold daily', 'Took a market as a price-fixing authority.', 'The price comes out of dealings between buyers and sellers.'),
    ],
    hint: 'Is the word about a street, a good or people?',
    working: 'The word covers everybody who buys or sells gold in touch with others.',
    explanation: 'In economics a market is named after the good, and it covers all those who trade in it.',
  },
  {
    marker: 'only goods or services too',
    stems: ['Does a market deal in only goods or services too?'],
    correct: 'In both, as long as buyers and sellers are in contact',
    wrong: [
      w('In goods only, as a service cannot be put on display', 'Took a market as a place where things are shown.', 'Nothing need be shown. Haircuts, transport and advice are all bought and sold.', true),
      w('In goods only, as a service has no price of its own', 'Thought that services have no price.', 'A bus ride and a haircut both have a price.'),
      w('In services only if the State gives a licence for them', 'Brought in a legal rule.', 'Most services are sold without any such licence.'),
    ],
    hint: 'Think of a taxi app.',
    working: 'Riders and drivers are in contact, and a service is sold at a price.',
    explanation: 'Goods and services both have markets.',
  },
];

export const marketMeaningTemplate = bankTemplate('market-meaning', 'c2', 'easy', MEANING, [], 3);

// ---------------------------------------------------------------- c2: classification of markets

const CLASSES: BankItem[] = [
  {
    marker: 'very short period',
    stems: ['In the very short period, what is true of supply?', 'Which statement fits the market in the very short period?'],
    correct: 'Supply is fixed, so price depends on demand',
    wrong: [
      w('Supply can be raised by hiring more variable factors', 'Described the short period.', 'Variable factors can be added only in the short period.', true),
      w('All factors can be changed, so supply fully adjusts', 'Described the long period.', 'All factors vary only in the long period.'),
      w('Supply is fixed, so demand has no effect on price', 'Missed what demand does when supply cannot move.', 'With supply fixed, a change in demand acts fully on price.'),
    ],
    hint: 'Think of today’s catch of fish on a stall.',
    working: 'Supply cannot be raised or lowered in this period, so price moves with demand alone.',
    explanation: 'In the very short period supply is fixed and price is demand-determined.',
  },
  {
    marker: 'short period market',
    stems: ['What can a producer do in the short period market?', 'In the short period market, a producer can:'],
    correct: 'Raise output by employing more variable factors with the fixed factors given',
    wrong: [
      w('Change every factor and the scale of production', 'Described the long period.', 'The scale can change only in the long period.', true),
      w('Do nothing, as supply is fixed', 'Described the very short period.', 'Supply is fixed only in the very short period.'),
      w('Close the plant and build a larger one', 'Described the long period.', 'Changing the size of the plant takes a long period.'),
    ],
    hint: 'Fixed factors stay; variable factors can change.',
    working: 'Short-period supply adjusts moderately through variable factors, with fixed factors and technology given.',
    explanation: 'Because supply adjusts a little, a change in demand moves price less than in the very short period.',
  },
  {
    marker: 'long period market',
    stems: ['What can a producer change in the long period market?', 'In the long period market, which factors can a producer change?'],
    correct: 'All factors, the size of the plant included',
    wrong: [
      w('Only the variable factors, such as labour', 'Described the short period.', 'In the short period the plant stays as it is.', true),
      w('No factor at all, as supply is fixed', 'Described the very short period.', 'Supply is fixed only in the very short period.'),
      w('Only the price, since output cannot move', 'Described the very short period.', 'Output adjusts fully in the long period.'),
    ],
    hint: 'Is any factor still fixed when time is long enough?',
    working: 'Given enough time, every factor can be varied, so supply can adjust fully to demand.',
    explanation: 'The longer the period, the more fully supply can adjust.',
  },
  {
    marker: 'bases for classifying markets',
    stems: ['Which of these is NOT among the bases for classifying markets?', 'Pick the item that is not one of the bases for classifying markets.'],
    correct: 'Colour of the product',
    wrong: [
      w('Area or locality', 'Left out the area basis.', 'Local, national and international markets are classed by area.', true),
      w('Time', 'Left out the time basis.', 'Very short, short and long period markets are classed by time.'),
      w('Competition among sellers', 'Left out the competition basis.', 'Perfect and imperfect markets are classed by competition.'),
    ],
    hint: 'Three bases are used: where, how long, and how much rivalry.',
    working: 'Markets are classed by area, by time and by competition. Colour is not a basis.',
    explanation: 'The three bases are area, time and competition.',
  },
  {
    marker: 'basis of area',
    stems: ['On the basis of area, markets are divided into which types?', 'Which list gives the types of market on the basis of area?'],
    correct: 'Local, national and international',
    wrong: [
      w('Very short, short and long period', 'Gave the types by time.', 'Those three are classed by time.', true),
      w('Perfect and imperfect', 'Gave the types by competition.', 'Those two are classed by competition.'),
      w('Monopoly, duopoly and oligopoly', 'Gave forms of imperfect competition.', 'Those are classed by the number of sellers.'),
    ],
    hint: 'Area is about how far buyers and sellers are spread.',
    working: 'A good may be traded in one locality, all over a country, or between countries.',
    explanation: 'By area, markets are local, national or international.',
  },
  {
    marker: 'basis of competition',
    stems: ['On the basis of competition, markets are divided into which types?', 'Which list gives the types of market on the basis of competition?'],
    correct: 'Perfect and imperfect',
    wrong: [
      w('Local, national and international', 'Gave the types by area.', 'Those three are classed by area.', true),
      w('Very short, short and long period', 'Gave the types by time.', 'Those three are classed by time.'),
      w('Monopoly and duopoly only', 'Gave two forms of one type.', 'Both are forms of imperfect competition.'),
    ],
    hint: 'The question is how much rivalry there is among sellers.',
    working: 'A market is perfect or imperfect; the imperfect type has several forms.',
    explanation: 'Imperfect competition takes in monopoly, duopoly, oligopoly and monopolistic competition.',
  },
  {
    marker: 'basis of time',
    stems: ['On the basis of time, markets are divided into which types?', 'Which list gives the types of market on the basis of time?'],
    correct: 'Very short, short and long period',
    wrong: [
      w('Daily, weekly and yearly', 'Took the days on which a market is held.', 'Time here means how far supply can adjust, not the calendar.', true),
      w('Local, national and international', 'Gave the types by area.', 'Those three are classed by area.'),
      w('Perfect and imperfect', 'Gave the types by competition.', 'Those two are classed by competition.'),
    ],
    hint: 'Time decides how far supply can be changed.',
    working: 'Supply is fixed in the very short period, moves a little in the short period and fully in the long period.',
    explanation: 'By time, markets are very short period, short period and long period.',
  },
  {
    marker: 'imperfect competition',
    stems: ['Which of these is NOT a form of imperfect competition?', 'Pick the market that is not a form of imperfect competition.'],
    correct: 'Many sellers of one identical good',
    wrong: [
      w('A single seller', 'Took monopoly as outside the group.', 'Monopoly is a form of imperfect competition.', true),
      w('Two sellers', 'Took duopoly as outside the group.', 'Duopoly is a form of imperfect competition.'),
      w('A few sellers', 'Took oligopoly as outside the group.', 'Oligopoly is a form of imperfect competition.'),
    ],
    hint: 'Which of these gives a seller no say over price?',
    working: 'Many sellers of an identical good make perfect competition.',
    explanation: 'Monopoly, duopoly, oligopoly and monopolistic competition are the forms of imperfect competition.',
  },
];

export const marketClassesTemplate = bankTemplate('market-classes', 'c2', 'easy', CLASSES, [], 3);

const EXAMPLES: BankItem[] = [
  {
    marker: 'fresh bread',
    stems: ['A village bakery sells fresh bread only to households nearby. On the basis of area, the bakery serves which market?'],
    correct: 'Local market',
    wrong: [
      w('National market', 'Ignored how perishable the good is.', 'Highly perishable goods are not usually carried far.', true),
      w('Very short period market', 'Answered on another basis.', 'That is a class by time; the question asks about area.'),
      w('International market', 'Took a far wider area than the facts give.', 'International trade is typical of high-value goods of small bulk.'),
    ],
    hint: 'How far does a fresh loaf travel?',
    working: 'Buyers and sellers are limited to one locality, so this is a local market.',
    explanation: 'Perishable and bulky goods and locally supplied services usually have local markets.',
  },
  {
    marker: 'caught this morning',
    stems: ['A fish stall in Kochi has only the fish caught this morning, and the stock cannot be added to today. By time, this is which market?'],
    correct: 'Very short period market',
    wrong: [
      w('Short period market', 'Thought more output can be arranged today.', 'No variable factor can add to today’s stock.', true),
      w('Long period market', 'Ignored the fixed stock.', 'In the long period all factors can vary.'),
      w('Local market', 'Answered on another basis.', 'Local is a class by area.'),
    ],
    hint: 'Can supply change today?',
    working: 'Supply cannot be changed, so this is the very short or market period.',
    explanation: 'Perishable goods whose supply cannot change at once fall in the very short period; price then depends on demand.',
  },
  {
    marker: 'polished diamonds',
    stems: ['A firm in Surat ships polished diamonds, of high value and small bulk, to buyers in many countries. By area, this is which market?'],
    correct: 'International market',
    wrong: [
      w('National market', 'Stopped at the border.', 'Buyers are in many countries, so the market crosses national boundaries.', true),
      w('Perfect market', 'Answered on another basis.', 'Perfect is a class by competition.'),
      w('Local market', 'Took a far smaller area than the facts give.', 'A local market is limited to one locality.'),
    ],
    hint: 'How far can goods of high value and small bulk travel?',
    working: 'High-value goods of small bulk that are traded across countries have an international market.',
    explanation: 'Goods of high value and small bulk are the usual case of an international market.',
  },
  {
    marker: 'bars its export',
    stems: ['A trader sells a grain to buyers all over India, and trade policy bars its export. By area, this is which market?'],
    correct: 'National market',
    wrong: [
      w('International market', 'Ignored the bar on export.', 'Trade stops at the border, so the market is national.', true),
      w('Short period market', 'Answered on another basis.', 'That is a class by time.'),
      w('Local market', 'Took a far smaller area than the facts give.', 'A local market is limited to one locality.'),
    ],
    hint: 'Where do the buyers stop?',
    working: 'Demand limited to the boundaries of one country, here by trade policy, makes a national market.',
    explanation: 'A national market reaches the whole country and stops at its boundary.',
  },
  {
    marker: 'adding night shifts',
    stems: ['Demand for umbrellas jumps, and a factory answers by adding night shifts in the same building. By time, this is which market?'],
    correct: 'Short period market',
    wrong: [
      w('Long period market', 'Took any rise in output as the long period.', 'The building is unchanged; only labour has been added.', true),
      w('Very short period market', 'Thought output cannot move at all.', 'Output has gone up, so supply is not fixed.'),
      w('National market', 'Answered on another basis.', 'National is a class by area.'),
    ],
    hint: 'What has changed, and what has stayed the same?',
    working: 'More labour is used with the same building, so only variable factors have changed.',
    explanation: 'In the short period supply adjusts through variable factors.',
  },
  {
    marker: 'builds a second plant',
    stems: ['Demand for tiles has grown for years, so a maker builds a second plant and trains a new workforce. By time, this is which market?'],
    correct: 'Long period market',
    wrong: [
      w('Short period market', 'Missed the change in plant.', 'A plant is a fixed factor in the short period.', true),
      w('Very short period market', 'Thought supply is fixed.', 'Supply is fixed only when there is no time to change output.'),
      w('International market', 'Answered on another basis.', 'International is a class by area.'),
    ],
    hint: 'Can the size of the plant change?',
    working: 'Plant and workforce have both changed, so all factors are variable.',
    explanation: 'In the long period supply can adjust fully.',
  },
  {
    marker: 'two telephone companies',
    stems: ['Only two telephone companies serve an island. By competition, this is which market?'],
    correct: 'Imperfect market',
    wrong: [
      w('Perfect market', 'Took any rivalry as perfect competition.', 'Perfect competition needs a large number of sellers.', true),
      w('Local market', 'Answered on another basis.', 'Local is a class by area.'),
      w('Short period market', 'Answered on another basis.', 'That is a class by time.'),
    ],
    hint: 'Count the sellers.',
    working: 'Two sellers make a duopoly, one of the forms of imperfect competition.',
    explanation: 'With few sellers each can influence the price, so the market is imperfect.',
  },
  {
    marker: 'same grade of rice',
    stems: ['Thousands of farmers bring the same grade of rice, and nobody can get more than the going price. By competition, this is which market?'],
    correct: 'Perfect market',
    wrong: [
      w('Imperfect market', 'Thought each farmer can set a price.', 'A farmer who asks for more finds no buyer.', true),
      w('National market', 'Answered on another basis.', 'National is a class by area.'),
      w('Long period market', 'Answered on another basis.', 'That is a class by time.'),
    ],
    hint: 'Does any seller have a say over the price?',
    working: 'Very many sellers of an identical good, with no power over price, make a perfect market.',
    explanation: 'In a perfect market each seller is a price taker.',
  },
];

export const classifyExampleTemplate = bankTemplate('classify-example', 'c2', 'medium', EXAMPLES, [], 3);

// ---------------------------------------------------------------- c3: market structures

const PERFECT = 'Perfect competition';
const MONOPOLISTIC = 'Monopolistic competition';
const OLIGOPOLY = 'Oligopoly';
const MONOPOLY = 'Monopoly';

/** One line on each structure, used as the plain reason a wrong structure does not fit. */
const PROFILE: Record<string, string> = {
  [PERFECT]: 'Perfect competition has very many sellers of an identical product and no control over price.',
  [MONOPOLISTIC]: 'Monopolistic competition has many sellers of slightly differentiated products and some control over price.',
  [OLIGOPOLY]: 'Oligopoly has a small number of sellers, who watch each other, and some control over price.',
  [MONOPOLY]: 'Monopoly has one seller, no close substitute and very considerable control over price.',
};

/** A structure item: the correct structure, and one tailored key mistake on another structure. */
function structure(marker: string, stems: string[], correct: string, keyName: string, keyMistake: string, keyWhy: string, others: [string, string, string, string], hint: string, working: string): BankItem {
  const wrong: Wrong[] = [w(keyName, keyMistake, keyWhy, true)];
  const [n1, m1, n2, m2] = others;
  wrong.push(w(n1, m1, PROFILE[n1] as string));
  wrong.push(w(n2, m2, PROFILE[n2] as string));
  return { marker, stems, correct, wrong, hint, working, explanation: working };
}

const FEATURES: BankItem[] = [
  structure(
    'identical products',
    ['Which market structure has a very large number of sellers selling identical products?', 'Many sellers offer identical products to many buyers. Which structure is this?'],
    PERFECT,
    MONOPOLISTIC,
    'Missed that the products are identical.',
    'Monopolistic competition also has many sellers, but with differentiated products.',
    [OLIGOPOLY, 'Ignored the number of sellers.', MONOPOLY, 'Ignored the number of sellers.'],
    'Look at the product: is there any difference between sellers?',
    'Very many sellers with identical products make perfect competition; each firm has no control over price.',
  ),
  structure(
    'differentiated products to many buyers',
    ['Which market structure has many sellers offering differentiated products to many buyers?'],
    MONOPOLISTIC,
    PERFECT,
    'Missed that the products differ.',
    'Perfect competition has identical products.',
    [OLIGOPOLY, 'Took differentiated products as enough for oligopoly.', MONOPOLY, 'Ignored the number of sellers.'],
    'Many sellers, but each product is a little different.',
    'Many sellers with slightly differentiated products make monopolistic competition; each firm has some control over price.',
  ),
  structure(
    'single seller',
    ['Which market structure has a single seller with no close substitutes for its product?', 'A single seller faces many buyers and no competing close substitute. Which structure is this?'],
    MONOPOLY,
    OLIGOPOLY,
    'Took one seller for a few sellers.',
    'Oligopoly has a few sellers; here there is exactly one.',
    [PERFECT, 'Ignored the number of sellers.', MONOPOLISTIC, 'Ignored the number of sellers.'],
    'Count the sellers.',
    'One seller with no close substitute is a monopoly, with very considerable control over price.',
  ),
  structure(
    'few sellers',
    ['Which market structure has only a few sellers of competing products?', 'A few sellers supply competing products to many buyers. Which structure is this?'],
    OLIGOPOLY,
    MONOPOLISTIC,
    'Ignored how few the sellers are.',
    'Monopolistic competition has many sellers; here each of a few sellers must watch what its rivals do.',
    [PERFECT, 'Ignored the number of sellers.', MONOPOLY, 'Took a few sellers for one.'],
    'Count the sellers.',
    'A few sellers make an oligopoly; each must be cautious of the reactions of the others.',
  ),
  structure(
    'infinite price elasticity',
    ['Under which market structure does the demand facing a firm have infinite price elasticity?'],
    PERFECT,
    MONOPOLY,
    'Linked market power with high elasticity.',
    'A monopolist faces a downward sloping demand curve; infinite elasticity means no power over price at all.',
    [OLIGOPOLY, 'Took a downward sloping demand as infinitely elastic.', MONOPOLISTIC, 'Took large elasticity for infinite elasticity.'],
    'Which firm cannot change the price at all?',
    'A perfectly competitive firm is a price taker, so its demand curve is a horizontal line at the market price.',
  ),
  structure(
    'very considerable control',
    ['Which market structure gives a firm very considerable control over price?'],
    MONOPOLY,
    OLIGOPOLY,
    'Took some control for very considerable control.',
    'An oligopolist has some control, limited by rivals’ reactions.',
    [PERFECT, 'Reversed the scale of control.', MONOPOLISTIC, 'Took some control for very considerable control.'],
    'Which firm has no competing seller?',
    'With no competing seller, a monopolist has very considerable control over price.',
  ),
];

export const structureFeatureTemplate = bankTemplate('structure-feature', 'c3', 'easy', FEATURES, [], 2);

const TRAITS: BankItem[] = [
  structure(
    'one quality of wheat',
    ['Thousands of farmers sell one quality of wheat, and no farmer can sell above the market rate. Which structure fits best?'],
    PERFECT,
    MONOPOLISTIC,
    'Missed that the product is the same for every seller.',
    'With the same grade from every seller there is no differentiation.',
    [OLIGOPOLY, 'Ignored the thousands of sellers.', MONOPOLY, 'Ignored the thousands of sellers.'],
    'Same product, very many sellers, no power over price.',
    'Very many sellers, an identical product and no control over price mean perfect competition.',
  ),
  structure(
    'own recipes and branding',
    ['Hundreds of restaurants in a city, each with its own recipes and branding, compete for diners. Which structure fits best?'],
    MONOPOLISTIC,
    PERFECT,
    'Ignored the differences between the restaurants.',
    'Own recipes and branding make the products differentiated.',
    [OLIGOPOLY, 'Took branding alone as a sign of oligopoly.', MONOPOLY, 'Took each brand as a separate monopoly.'],
    'Many sellers, each slightly different.',
    'Many sellers with differentiated products mean monopolistic competition.',
  ),
  structure(
    'three cement makers',
    ['Only three cement makers supply a State, and each studies the others’ prices before changing its own. Which structure fits best?'],
    OLIGOPOLY,
    MONOPOLY,
    'Took a small number of sellers as one seller.',
    'Three sellers watching each other are an oligopoly, not a monopoly.',
    [PERFECT, 'Ignored how few the sellers are.', MONOPOLISTIC, 'Ignored how few the sellers are.'],
    'What does each seller watch before acting?',
    'A few sellers whose decisions depend on each other’s reactions mean oligopoly.',
  ),
  structure(
    'sole licensed supplier',
    ['A town’s piped water comes from a sole licensed supplier, and residents have no close substitute. Which structure fits best?'],
    MONOPOLY,
    OLIGOPOLY,
    'Took a licensed seller as one of a few.',
    'There is one supplier here, and no rival to react.',
    [PERFECT, 'Ignored the single seller.', MONOPOLISTIC, 'Took the service as differentiated among many sellers.'],
    'How many sellers are there, and is there a close substitute?',
    'One seller and no close substitute mean monopoly.',
  ),
  structure(
    'elasticity of demand for its own product is large',
    ['A firm is one of many sellers, with slight product differences; the elasticity of demand for its own product is large but not infinite, and it has some control over price. Which structure fits best?'],
    MONOPOLISTIC,
    PERFECT,
    'Took large elasticity as infinite.',
    'Perfect competition gives infinite elasticity and no control over price.',
    [OLIGOPOLY, 'Ignored the many sellers.', MONOPOLY, 'Took some control for very considerable control.'],
    'Large, not infinite, elasticity; some control.',
    'Large elasticity with some control over price and slight differentiation mark monopolistic competition.',
  ),
  structure(
    'the only patent on a medicine',
    ['A company holds the only patent on a medicine, and nothing else treats the illness. Which structure fits best?'],
    MONOPOLY,
    OLIGOPOLY,
    'Took a firm with no rival as one of a few.',
    'A patent on the only treatment leaves the company with no rival at all.',
    [MONOPOLISTIC, 'Took a new medicine for one brand among many.', PERFECT, 'Ignored the single seller.'],
    'How many sellers can a patient turn to?',
    'One seller, no close substitute and a legal barrier mean monopoly.',
  ),
  structure(
    'tailoring shops in a city',
    ['Dozens of tailoring shops in a city each have a style of their own and some regular customers, and a new shop can open at any time. Which structure fits best?'],
    MONOPOLISTIC,
    PERFECT,
    'Ignored the difference in style.',
    'Style and regular customers give each shop a product slightly unlike the rest.',
    [OLIGOPOLY, 'Took many small shops for a few large ones.', MONOPOLY, 'Took each shop’s own style as a separate monopoly.'],
    'Many shops and free entry: but is the product the same?',
    'Many sellers, free entry and differentiated products mean monopolistic competition.',
  ),
  structure(
    'nearly all the large passenger aircraft',
    ['Two firms make nearly all the large passenger aircraft in the world, and each plans its moves with the other in mind. Which structure fits best?'],
    OLIGOPOLY,
    MONOPOLY,
    'Took two sellers as one.',
    'With two sellers, each must think about how the other will react.',
    [MONOPOLISTIC, 'Ignored how few the sellers are.', PERFECT, 'Ignored how few the sellers are.'],
    'What does each firm think about before it acts?',
    'Very few sellers who depend on one another mean oligopoly. With just two it is also called a duopoly.',
  ),
  structure(
    'nothing at even one rupee more',
    ['A maize grower can sell the whole crop at the going price but nothing at even one rupee more. Which structure fits best?'],
    PERFECT,
    MONOPOLISTIC,
    'Missed that the grower has no control over price at all.',
    'With a product that differed a little, some buyers would stay at a higher price.',
    [OLIGOPOLY, 'Took a price taker for one of a few large sellers.', MONOPOLY, 'Reversed the scale of control over price.'],
    'How elastic is the demand for this grower’s crop?',
    'Infinitely elastic demand and no control over price mean perfect competition.',
  ),
  structure(
    'nearly all the steel',
    ['Four firms make nearly all the steel sold in a country. When one of them cuts its price, the others soon do the same. Which structure fits best?'],
    OLIGOPOLY,
    PERFECT,
    'Took equal prices for a market with many price takers.',
    'These prices move together because a few large firms watch one another.',
    [MONOPOLISTIC, 'Ignored how few the sellers are.', MONOPOLY, 'Took four sellers as one.'],
    'How many firms are there, and do they react to one another?',
    'A few large sellers who react to one another mean oligopoly.',
  ),
  structure(
    'land the same kind of fish',
    ['Hundreds of boats land the same kind of fish, every buyer knows the day’s rate, and any boat may join or leave the trade. Which structure fits best?'],
    PERFECT,
    MONOPOLISTIC,
    'Took many sellers alone as the test.',
    'Many sellers are found in both forms. Here the product is the same too.',
    [OLIGOPOLY, 'Ignored the hundreds of sellers.', MONOPOLY, 'Ignored the hundreds of sellers.'],
    'Is one boat’s fish different from another’s?',
    'Many sellers, an identical product, full knowledge and free entry mean perfect competition.',
  ),
];

export const structureTraitsTemplate = bankTemplate('structure-traits', 'c3', 'medium', TRAITS, [], 3);

// ---------------------------------------------------------------- c4: revenue terms

const TERMS: BankItem[] = [
  {
    marker: 'average revenue always equal',
    stems: ['What is average revenue always equal to?', 'In any market, average revenue always equals:'],
    correct: 'The price per unit',
    wrong: [
      w('Marginal revenue', 'Took AR and MR as the same in every market.', 'AR equals MR only when price is constant; a falling price puts MR below AR.', true),
      w('Total revenue × quantity', 'Multiplied where division is needed.', 'AR = TR ÷ Q, not TR × Q.'),
      w('The change in total revenue', 'Gave marginal revenue.', 'The change in total revenue for one more unit is MR.'),
    ],
    hint: 'AR = TR ÷ Q, and TR = P × Q.',
    working: 'AR = TR ÷ Q = (P × Q) ÷ Q = P.',
    explanation: 'Average revenue is the price per unit, which is why the AR curve is the firm’s demand curve.',
  },
  {
    marker: 'slope of the total revenue curve',
    stems: ['What does the slope of the total revenue curve show?', 'The slope of the total revenue curve at any output equals:'],
    correct: 'Marginal revenue',
    wrong: [
      w('Average revenue', 'Took the slope for the height divided by output.', 'AR is TR ÷ Q; the slope of TR is the change in TR for a change in Q, which is MR.', true),
      w('Price elasticity of demand', 'Took the slope for elasticity.', 'Elasticity is a ratio of percentage changes.'),
      w('Total cost', 'Mixed up revenue with cost.', 'The curve is of revenue, not cost.'),
    ],
    hint: 'A slope is a change divided by a change.',
    working: 'MR = dTR/dQ, the slope of TR.',
    explanation: 'Marginal revenue is the rate of change of total revenue, so it is the slope of TR; where MR is zero, the slope is zero and TR is at its highest.',
  },
  {
    marker: 'dding up marginal revenues',
    stems: ['What do you get by adding up marginal revenues up to a given output?', 'Adding up marginal revenues of all units up to n units gives:'],
    correct: 'Total revenue at that output',
    wrong: [
      w('Average revenue at that output', 'Took the sum as an average.', 'Dividing the sum by output would give AR; the sum itself is TR.', true),
      w('Marginal revenue of the last unit', 'Took the sum as the last term.', 'The last term alone is that unit’s MR.'),
      w('Profit at that output', 'Ignored cost.', 'Profit needs cost to be deducted.'),
    ],
    hint: 'Each unit’s MR is what it adds to TR.',
    working: 'TR = ΣMR, since each MR is an addition to TR.',
    explanation: 'Total revenue at any output is the sum of the marginal revenues up to that output.',
  },
  {
    marker: 'horizontal AR curve',
    stems: ['A firm has a horizontal AR curve. What can be said of its MR curve?', 'Which statement fits a firm with a horizontal AR curve?'],
    correct: 'MR coincides with AR, and the firm is a price taker',
    wrong: [
      w('MR lies below AR, and falls twice as fast', 'Applied the falling AR rule to a level AR.', 'MR falls below AR only when price must be cut to sell more.', true),
      w('MR lies above AR throughout', 'Reversed the order.', 'At a constant price the next unit adds exactly its price.'),
      w('MR is zero at every output', 'Took constant price to mean no extra revenue.', 'Each unit adds its price to TR.'),
    ],
    hint: 'If price is constant, what does one more unit add?',
    working: 'With a constant price, each extra unit adds exactly the price to TR, so MR = AR.',
    explanation: 'Perfectly elastic demand makes AR and MR coincide as one horizontal line, and TR a straight line from the origin.',
  },
  {
    marker: 'downward sloping AR',
    stems: ['Why does MR lie below AR for a firm with a downward sloping AR?', 'For a firm with a downward sloping AR, MR is below price. Why?'],
    correct: 'To sell one more unit, price must be cut on all units, so earlier units lose revenue',
    wrong: [
      w('The extra unit costs more to produce', 'Brought cost into a revenue idea.', 'MR depends on the demand side only.', true),
      w('The firm pays tax on the extra unit', 'Brought tax into a revenue idea.', 'No tax is involved in MR.'),
      w('Consumers pay less for the last unit alone', 'Missed the single price.', 'All units sell at the same new price, so the loss is on earlier units too.'),
    ],
    hint: 'Compare the old and new revenue on the units already being sold.',
    working: 'MR = new price − loss on earlier units from the price cut.',
    explanation: 'The cut in price applies to all units sold, so MR is the new price less the loss on earlier units.',
  },
];

export const revenueTermsTemplate = bankTemplate('revenue-terms', 'c4', 'easy', TERMS);

// ---------------------------------------------------------------- c5: the sign of MR

const MR_POSITIVE = 'MR is positive, so selling more raises total revenue';
const MR_ZERO = 'MR is zero, so total revenue is at its maximum';
const MR_NEGATIVE = 'MR is negative, so selling more lowers total revenue';
const MR_EQUALS_AR = 'MR equals AR, so each unit adds its full price to total revenue';

const signOf = (e: number) => (e > 1 ? MR_POSITIVE : e === 1 ? MR_ZERO : MR_NEGATIVE);

export const mrSignTemplate: Template<McqQuestion> = {
  ...mcqMeta('mr-sign-from-elasticity', 'c5', 'easy', 2),
  generate: withRetries((rng): McqBody | null => {
    const e = rng.pick([0.4, 0.5, 0.8, 1, 1.25, 1.5, 2, 3]);
    const f = firm(rng);
    const ar = rng.step(50, 400, 10);
    const correct = signOf(e);
    return textMcq(rng, {
      prompt: rich(`${f} sells at an average revenue of ${formatRupees(ar)}. At this point the price elasticity of demand is ${toDecimals(e, 2)}. What follows?`),
      conventions: [MR_RULE, IGNORE_SIGN],
      hints: ['Compare e with 1, and look at the sign of e − 1.'],
      working: [{ title: 'Sign of e − 1', text: `e − 1 = ${toDecimals(e - 1, 2).replace('-', '−')}, so ${correct}.` }],
      explanation: 'Where e is above 1, MR is positive; at e = 1, MR is zero and total revenue is highest; where e is below 1, MR is negative.',
      correct,
      errors: [
        err(e < 1 ? MR_POSITIVE : MR_NEGATIVE, 'Read the rule the wrong way round.', 'MR takes the sign of e − 1: positive above 1 and negative below 1.', e === 1 ? undefined : true),
        err(e === 1 ? MR_EQUALS_AR : MR_ZERO, e === 1 ? 'Treated AR and MR as equal at any elasticity.' : 'Took any elasticity as unit elasticity.', e === 1 ? 'MR equals AR only when demand is perfectly elastic; with e = 1, MR is zero.' : 'MR is zero only at e = 1.', e === 1 ? true : undefined),
        err(MR_EQUALS_AR, 'Treated AR and MR as equal at any elasticity.', 'MR equals AR only when demand is perfectly elastic, not at this finite elasticity.'),
        err(e < 1 ? MR_NEGATIVE : e === 1 ? MR_POSITIVE : MR_ZERO, 'Picked the wrong side of 1.', 'Only the sign of e − 1 decides this.'),
        err(e === 1 ? MR_NEGATIVE : MR_POSITIVE, 'Picked the wrong side of 1.', 'Only the sign of e − 1 decides this.'),
      ],
    });
  }),
  verify(q) {
    const m = /elasticity of demand is (\d+\.\d+)/.exec(q.prompt.text);
    return m !== null && answerText(q) === signOf(Number(m[1]));
  },
};

// ---------------------------------------------------------------- c5: position on a straight-line demand curve

const UPPER = 'Elasticity is above 1, MR is positive, and selling more raises total revenue';
const MIDDLE = 'Elasticity is 1, MR is zero, and total revenue is at its maximum';
const LOWER = 'Elasticity is below 1, MR is negative, and selling more lowers total revenue';
const MIXED = 'Elasticity is above 1, MR is negative, and selling more lowers total revenue';

export const straightLineTemplate: Template<McqQuestion> = {
  ...mcqMeta('straight-line-position', 'c5', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const b = rng.pick([1, 2, 4, 5]);
    const mid = rng.step(20, 60, 5);
    const a = 2 * b * mid;
    const side = rng.pick(['upper', 'middle', 'lower'] as const);
    const q = side === 'middle' ? mid : side === 'upper' ? mid - rng.step(5, 15, 5) : mid + rng.step(5, 15, 5);
    const correct = side === 'upper' ? UPPER : side === 'middle' ? MIDDLE : LOWER;
    const f = firm(rng);
    return textMcq(rng, {
      prompt: rich(`${f} faces a straight-line demand curve: the price would be ${formatRupees(a)} at zero sales and falls by ${formatRupees(b)} for each extra unit sold. It now sells ${q} units. What is true at this point?`),
      conventions: [IGNORE_SIGN],
      hints: ['Find the middle of the curve: the sales at which the price would reach zero, halved.'],
      working: [
        { title: 'Middle of the curve', text: `Price reaches zero at ${formatRupees(a)} ÷ ${formatRupees(b)} = ${2 * mid} units, so the midpoint is at ${mid} units.` },
        { title: 'Position', text: `${q} units is ${side === 'upper' ? 'to the left of' : side === 'middle' ? 'exactly at' : 'to the right of'} the midpoint.` },
      ],
      explanation: 'On a straight-line demand curve, elasticity is 1 and MR is zero at the middle point. The upper part has elasticity above 1 and positive MR; the lower part has elasticity below 1 and negative MR.',
      correct,
      errors: [
        err(side === 'lower' ? UPPER : LOWER, 'Mixed up the two parts of the curve.', 'The upper part, at low sales and high prices, is the elastic part; the lower part is inelastic.', side === 'middle' ? undefined : true),
        err(side === 'middle' ? UPPER : MIDDLE, side === 'middle' ? 'Missed that this is the exact middle.' : 'Took this point as the middle of the curve.', 'The middle is where sales are half of those at which price reaches zero.', side === 'middle' ? true : undefined),
        err(MIXED, 'Matched elasticity above 1 with negative MR.', 'MR takes the sign of e − 1, so elasticity above 1 goes with positive MR.'),
      ],
    });
  }),
  verify(q) {
    const [a, b] = rupeesIn(q.prompt.text);
    const m = /sells (\d+) units/.exec(q.prompt.text);
    if (a === undefined || b === undefined || !m) return false;
    const mid = a / (2 * b);
    const sold = Number(m[1]);
    const correct = sold < mid ? UPPER : sold === mid ? MIDDLE : LOWER;
    return answerText(q) === correct;
  },
};

// ---------------------------------------------------------------- c6: behavioural principles

const PRINCIPLES: BankItem[] = [
  {
    marker: 'not produce at all',
    stems: ['When should a firm not produce at all?', 'A firm should not produce at all when:'],
    correct: 'Its total revenue does not cover its total variable cost',
    wrong: [
      w('Its total revenue does not cover its total cost', 'Used total cost as the test.', 'Fixed cost has to be paid anyway, so a firm covering variable cost does better by producing.', true),
      w('It is earning only normal profit', 'Took zero economic profit as a reason to stop.', 'Normal profit means all costs are covered.'),
      w('Its marginal revenue is falling', 'Took falling MR as a reason to stop.', 'MR falls for any firm with a downward sloping AR; the firm still gains while MR exceeds MC.'),
    ],
    hint: 'Which cost can be avoided by stopping?',
    working: 'Stopping saves variable cost only, so the test is whether revenue covers variable cost.',
    explanation: 'A firm should shut down if revenue does not cover total variable cost, that is, if price is below AVC.',
  },
  {
    marker: 'level of output maximises profit',
    stems: ['Which level of output maximises profit?', 'By the behavioural principles, which level of output maximises profit?'],
    correct: 'The output at which marginal revenue equals marginal cost',
    wrong: [
      w('The output at which total revenue is highest', 'Maximised revenue instead of profit.', 'At the highest TR, MR is zero, but MC is positive, so the last units lose money.', true),
      w('The output at which average cost is lowest', 'Minimised cost instead of maximising profit.', 'Lowest average cost need not give the largest profit.'),
      w('The output at which average revenue equals marginal cost', 'Used AR in place of MR.', 'The extra unit adds MR to revenue, not AR, when price has to fall.'),
    ],
    hint: 'Compare what one more unit adds to revenue and to cost.',
    working: 'While MR exceeds MC an extra unit adds to profit; beyond MR = MC it subtracts from profit.',
    explanation: 'Profit is greatest where MR = MC.',
  },
  {
    marker: 'shut-down price',
    stems: ['What is the shut-down price?', 'The shut-down price of a competitive firm equals:'],
    correct: 'Minimum average variable cost',
    wrong: [
      w('Minimum average total cost', 'Used average total cost as the test.', 'Minimum ATC is the break-even price; below it, the firm can still gain by covering variable cost.', true),
      w('Average fixed cost', 'Took fixed cost as the test.', 'Fixed cost is the same whether the firm produces or not.'),
      w('Marginal revenue at zero output', 'Took a revenue figure as the test.', 'The test compares price with AVC.'),
    ],
    hint: 'Below this price, not even variable cost is met.',
    working: 'At a price below minimum AVC, the firm loses more by producing than the fixed cost it loses by stopping.',
    explanation: 'Minimum AVC is the price at which the firm ceases production in the short run.',
  },
  {
    marker: 'equals minimum average total cost',
    stems: ['What does a firm earn when price equals minimum average total cost?'],
    correct: 'Normal profit, and no more',
    wrong: [
      w('Supernormal profit', 'Took covering all costs as earning a surplus.', 'At this price, revenue just covers all costs including a normal return.', true),
      w('A loss equal to its fixed cost', 'Applied the shut-down result.', 'That loss arises when the firm stops producing.'),
      w('A loss equal to part of its fixed cost', 'Described a price between minimum AVC and minimum ATC.', 'Here, price covers fixed cost in full.'),
    ],
    hint: 'Does revenue cover both fixed and variable cost?',
    working: 'P = minimum ATC means revenue exactly covers total cost.',
    explanation: 'At P = minimum ATC, the firm covers fixed and variable cost and earns normal profit.',
  },
  {
    marker: 'fixed cost irrelevant',
    stems: ['Why is fixed cost irrelevant to the decision to shut down?', 'Which reason makes fixed cost irrelevant when deciding to shut down?'],
    correct: 'It is borne whether the firm produces or not',
    wrong: [
      w('It is always smaller than variable cost', 'Rested the reason on size.', 'Fixed cost can be large; it is irrelevant because it cannot be avoided by stopping.', true),
      w('It is recovered in full once the firm shuts down', 'Thought that stopping recovers fixed cost.', 'A firm that shuts down loses its fixed cost.'),
      w('It is paid by the buyers and not by the firm', 'Passed the cost on to buyers.', 'The firm bears it.'),
    ],
    hint: 'Does stopping avoid this cost?',
    working: 'Fixed cost does not change with the decision, so it cannot affect it.',
    explanation: 'Fixed cost is the same either way, so only variable cost matters to shutting down.',
  },
  {
    marker: 'shutting down mean',
    stems: ['What does shutting down mean for a firm in the short run?', 'Does shutting down mean going out of business?'],
    correct: 'Production stops for the time being',
    wrong: [
      w('The firm leaves the industry for good', 'Took shutting down as closing for good.', 'Shutting down is temporary and does not necessarily mean going out of business.', true),
      w('The firm stops paying its fixed cost', 'Thought stopping avoids fixed cost.', 'Fixed cost is still borne while production is stopped.'),
      w('The firm cuts its price to clear its stock', 'Took shutting down as a sale.', 'Shutting down means no production at all.'),
    ],
    hint: 'Is the decision for now or for ever?',
    working: 'The firm ceases production in the short run, and shutting down is temporary.',
    explanation: 'A firm that shuts down still bears its fixed cost and may produce again when price recovers.',
  },
];

export const principleTemplate = bankTemplate('behavioural-principle', 'c6', 'easy', PRINCIPLES, [], 3);

const STOP = 'Shut down, as price does not cover AVC; the loss equals fixed cost';
const LOSS = 'Keep producing, covering variable cost and part of fixed cost, at a loss';
const NORMAL = 'Keep producing, covering all costs, at normal profit';
const SUPER = 'Keep producing, covering all costs, at supernormal profit';

const decide = (p: number, avc: number, atc: number) => (p < avc ? STOP : p < atc ? LOSS : p === atc ? NORMAL : SUPER);

export const shutdownDecisionTemplate: Template<McqQuestion> = {
  ...mcqMeta('shutdown-decision', 'c6', 'medium', 2),
  generate: withRetries((rng): McqBody | null => {
    const avc = rng.step(40, 200, 5);
    const atc = avc + rng.step(15, 60, 5);
    const branch = rng.pick(['stop', 'loss', 'normal', 'super'] as const);
    const p = branch === 'stop' ? avc - rng.step(5, 30, 5) : branch === 'loss' ? avc + rng.step(5, atc - avc - 5, 5) : branch === 'normal' ? atc : atc + rng.step(5, 40, 5);
    const f = firm(rng);
    const correct = decide(p, avc, atc);
    const key = branch === 'stop' ? LOSS : branch === 'loss' ? STOP : branch === 'normal' ? SUPER : NORMAL;
    const label = (t: string) => (t === STOP ? 'shut down' : t === LOSS ? 'a loss' : t === NORMAL ? 'normal profit' : 'supernormal profit');
    const needs = (t: string) => (t === STOP ? 'Shutting down needs a price below minimum AVC.' : t === LOSS ? 'A loss while producing needs a price between minimum AVC and minimum ATC.' : t === NORMAL ? 'Normal profit needs a price exactly equal to minimum ATC.' : 'Supernormal profit needs a price above minimum ATC.');
    const others = [STOP, LOSS, NORMAL, SUPER].filter((t) => t !== correct && t !== key);
    return textMcq(rng, {
      prompt: rich(`${f} is a competitive firm. Its minimum average variable cost is ${formatRupees(avc)} and its minimum average total cost is ${formatRupees(atc)}. The market price is ${formatRupees(p)}. What should the firm do in the short run, and with what result?`),
      conventions: ['Costs are the short-run costs of the firm; normal profit is included in average total cost.'],
      hints: ['Compare price first with minimum AVC, then with minimum ATC.'],
      working: [
        { title: 'Against AVC', text: `Price ${formatRupees(p)} is ${p < avc ? 'below' : 'above'} minimum AVC ${formatRupees(avc)}.` },
        { title: 'Against ATC', text: `Price ${formatRupees(p)} is ${p < atc ? 'below' : p === atc ? 'equal to' : 'above'} minimum ATC ${formatRupees(atc)}.` },
      ],
      explanation: 'Below minimum AVC, stop. Between minimum AVC and minimum ATC, produce and cover part of fixed cost. At minimum ATC, earn normal profit. Above it, earn supernormal profit.',
      correct,
      errors: [
        err(key, branch === 'stop' ? 'Kept producing below AVC.' : branch === 'loss' ? 'Compared price with ATC instead of AVC.' : branch === 'normal' ? 'Took covering all costs as a surplus.' : 'Took any price above ATC as normal profit.', branch === 'stop' ? 'A firm that cannot cover variable cost loses more by producing than by stopping.' : branch === 'loss' ? 'Price above AVC pays part of fixed cost, so producing beats stopping.' : branch === 'normal' ? 'At minimum ATC, revenue just covers all costs, so profit is normal, not supernormal.' : 'Normal profit arises only at minimum ATC; above it, the firm earns a surplus.', true),
        ...others.map((t) => err(t, `Took the result as ${label(t)}.`, needs(t))),
      ],
    });
  }),
  verify(q) {
    const [avc, atc, p] = rupeesIn(q.prompt.text);
    if (avc === undefined || atc === undefined || p === undefined) return false;
    return answerText(q) === decide(p, avc, atc);
  },
};
