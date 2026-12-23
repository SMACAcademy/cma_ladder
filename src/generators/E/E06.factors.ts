/**
 * E06 theory banks on production and its factors: the meaning of production (c1), land and labour
 * and the rewards of factors (c2), capital and capital formation (c3), and the entrepreneur and the
 * enterprise (c4). Each scene or statement fits exactly one category.
 */
import { pickTemplate, termTemplate, type Sided, type Term } from './E01.shared';
import { own } from './E06.shared';

// ---------------------------------------------------------------- c1: utilities

export const PRODUCTION = 'Production';
export const NOT_PRODUCTION = 'Not production';

export const PRODUCTION_ITEMS: Sided[] = [
  { text: 'A teacher takes classes at a private school for a salary.', side: PRODUCTION, why: 'A service sold for pay satisfies a want and is meant for exchange, so it is production.', mistake: 'Thought only material goods count as production.', trap: true },
  { text: 'A retailer delivers cloth from a mill to customers’ homes for a margin.', side: PRODUCTION, why: 'Moving goods to buyers adds utility and is done for the market.', mistake: 'Thought selling and delivery add nothing to production.' },
  { text: 'A farmer grows wheat to sell at the local mandi.', side: PRODUCTION, why: 'The crop is grown for sale in the market.', mistake: 'Took a crop for sale as if it were kept for the farm family.' },
  { text: 'A dancer performs on stage for a ticket-paying audience.', side: PRODUCTION, why: 'A paid performance is a service exchanged in the market.', mistake: 'Thought entertainment cannot be production.' },
  { text: 'A clerk in a bank handles customers’ deposits for a salary.', side: PRODUCTION, why: 'The paid service satisfies wants and is exchanged.', mistake: 'Thought an office service produces nothing.' },
  { text: 'A person cooks dinner at home for the family out of affection.', side: NOT_PRODUCTION, why: 'Work done within a household out of love and affection is outside production.', mistake: 'Thought any useful work is production.', trap: true },
  { text: 'A student volunteers without pay to clean a public park.', side: NOT_PRODUCTION, why: 'Voluntary service is not meant for exchange.', mistake: 'Thought unpaid service is production because it helps people.' },
  { text: 'A family grows vegetables in its backyard only for its own meals.', side: NOT_PRODUCTION, why: 'Goods produced for self-consumption are not meant for exchange.', mistake: 'Thought growing anything is production, whoever it is for.' },
  { text: 'A retired engineer sings at home purely for pleasure.', side: NOT_PRODUCTION, why: 'An activity done for its own pleasure is not meant for exchange.', mistake: 'Took singing for pleasure for a paid performance.' },
  { text: 'A neighbour helps to carry an old person’s shopping, with no payment.', side: NOT_PRODUCTION, why: 'A kindness with no intention to exchange is not production.', mistake: 'Thought helping someone is always production.' },
];

export const isItProductionTemplate = own(
  pickTemplate({
    name: 'is-it-production',
    conceptId: 'c1',
    difficulty: 'medium',
    asks: {
      [PRODUCTION]: 'Which of these is production in the economic sense?',
      [NOT_PRODUCTION]: 'Which of these is not production in the economic sense?',
    },
    leads: [
      () => 'Economics uses the word production in a wide sense.',
      (c) => `${c.who} lists four activities seen in ${c.town} one morning.`,
      (c) => `A class in ${c.town} is sorting activities.`,
    ],
    items: PRODUCTION_ITEMS,
    hints: ['Production creates utility and is meant for exchange in the market. Goods or services need not be material.'],
  }),
);

// ---------------------------------------------------------------- c2: rewards of factors

export const REWARDS: Term[] = [
  { term: 'Rent', definition: 'The payment for the use of land or a building.', confused: 'Interest' },
  { term: 'Wages', definition: 'The contracted payment for human effort, of body or of mind.', confused: 'Profit' },
  { term: 'Interest', definition: 'The payment at a fixed rate for the use of capital.', confused: 'Rent' },
  { term: 'Profit', definition: 'The uncertain surplus left to the entrepreneur after all hired factors are paid.', confused: 'Wages' },
];

export const factorRewardTemplate = own(
  termTemplate({
    name: 'factor-reward',
    conceptId: 'c1',
    difficulty: 'easy',
    terms: REWARDS,
    noun: 'reward of a factor',
    hint: 'Land earns rent, labour earns wages, capital earns interest and the entrepreneur earns profit.',
  }),
);

export const LAND = 'land';
export const LABOUR = 'labour';

export const LAND_LABOUR_ITEMS: Sided[] = [
  { text: 'Its total supply to the economy is perfectly inelastic, though one firm can get more of it.', side: LAND, why: 'No change in demand alters the amount that exists, though a single firm can buy or rent more.', mistake: 'Took a fixed total supply for a feature of human effort.', trap: true },
  { text: 'It is a free gift of nature with no supply price to the economy.', side: LAND, why: 'No human effort is needed to make it available.', mistake: 'Thought a free gift of nature describes human effort.' },
  { text: 'It is passive: it yields nothing unless human effort is applied to it.', side: LAND, why: 'This factor does not produce on its own.', mistake: 'Mixed up the passive factor with the active one.' },
  { text: 'It cannot be moved from one place to another.', side: LAND, why: 'Geographical immobility marks this factor.', mistake: 'Took physical immobility for a feature of workers.' },
  { text: 'A day’s supply that is not used is lost for ever, as it cannot be stored.', side: LABOUR, why: 'This factor is perishable: a day lost is not recovered by extra work later.', mistake: 'Took perishability for a feature of the natural factor.', trap: true },
  { text: 'It is inseparable from the person who supplies it.', side: LABOUR, why: 'The seller of the service must be present where it is delivered.', mistake: 'Thought the factor can be supplied apart from the person.' },
  { text: 'At high wages its supply can fall as people choose more leisure, giving a backward-bending supply curve.', side: LABOUR, why: 'The choice between hours of work and hours of leisure causes the backward bend.', mistake: 'Thought supply always rises with the reward.' },
  { text: 'Its sellers have weak bargaining power because they have no reserve price.', side: LABOUR, why: 'Since it cannot be stored, sellers are compelled to accept what is offered.', mistake: 'Took weak bargaining for a feature of the natural factor.' },
];

export const landOrLabourTemplate = own(
  pickTemplate({
    name: 'land-or-labour',
    conceptId: 'c2',
    difficulty: 'medium',
    asks: { [LAND]: 'Which of these is a feature of land as a factor of production?', [LABOUR]: 'Which of these is a feature of labour as a factor of production?' },
    leads: [
      () => 'Each factor of production has its own features.',
      (c) => `${c.who} is comparing the factors of production for a test in ${c.town}.`,
    ],
    items: LAND_LABOUR_ITEMS,
    hints: ['Land is nature’s gift: fixed, passive, immobile. Labour is human effort: perishable, active and tied to the person.'],
  }),
);
