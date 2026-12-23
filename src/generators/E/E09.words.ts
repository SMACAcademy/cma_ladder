/**
 * E09 word templates: the features of perfect competition (c1), the price taker (c2), the two
 * equilibrium conditions (c3), reading a price against costs (c5), and the long run (c7). Wrong options are the confusions a learner really makes, usually the feature of
 * another market form or a condition taken for its neighbour.
 */
import type { McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import {
  GOODS,
  LONG_RUN,
  PRICE_TAKER,
  amountsIn,
  answerText,
  columnOf,
  err,
  firm,
  mcqMeta,
  rupees,
  textMcq,
  withRetries,
  wordTemplate,
  type McqBody,
  type WordItem,
} from './E09.shared';

// ---------------------------------------------------------------- c1: features

const FEATURE_WRONG = [
  err('Each seller’s product differs a little from its rivals’ by brand or design', 'Took product differentiation for a feature of perfect competition.', 'Perfect competition has identical products; differences mark monopolistic competition.', true),
  err('A few large sellers watch one another’s prices', 'Described oligopoly.', 'Perfect competition has so many sellers that none affects the market.'),
  err('Legal barriers keep new firms out of the market', 'Took a barrier to entry for a feature of perfect competition.', 'Firms are free to enter and leave; barriers mark monopoly.'),
  err('One seller controls the whole supply of the good', 'Described monopoly.', 'Perfect competition has a large number of sellers.'),
];

export const featureTemplate = wordTemplate('feature-of-perfect-competition', 'c1', 'easy', [
  {
    stem: 'What does perfect knowledge mean in a perfectly competitive market?',
    correct: 'Every buyer and seller knows the going price',
    wrong: FEATURE_WRONG,
    hints: ['Whose knowledge, and of what?'],
    working: 'Buyers and sellers are both fully informed about prices and conditions.',
    explanation: 'Since everybody knows the price, nobody can sell for more or needs to accept less.',
  },
  {
    stem: 'Which of these is a feature of a perfectly competitive market?',
    correct: 'No single buyer or seller is able to affect the price',
    wrong: FEATURE_WRONG,
    hints: ['Think of how much one seller matters to the whole market.'],
    working: 'Each seller’s share of total supply is too small to move the price.',
    explanation: 'With so many buyers and sellers, no one of them can influence the market price.',
  },
  {
    stem: 'A market has identical goods from every seller. Which further feature must it have to be perfectly competitive?',
    correct: 'Firms are free to enter the market and to leave it',
    wrong: FEATURE_WRONG,
    hints: ['Can a new firm come in when it sees a profit?'],
    working: 'Free entry and exit is one of the conditions, alongside many sellers and identical goods.',
    explanation: 'No legal or market barrier stops a firm entering when it sees a profit, or leaving when it cannot make one.',
  },
  {
    stem: 'What must be true of the products sold in a perfectly competitive market?',
    correct: 'They are identical, whichever seller they come from',
    wrong: FEATURE_WRONG,
    hints: ['Would a buyer care which seller’s unit is bought?'],
    working: 'Identical goods mean no buyer prefers one seller to another.',
    explanation: 'Because the goods are perfect substitutes, all of them sell at one market price.',
  },
  {
    stem: 'How many buyers and sellers does a perfectly competitive market have?',
    correct: 'So many that each one’s share is tiny',
    wrong: [
      err('A few sellers, each with a large share', 'Described oligopoly.', 'A seller with a large share could move the price.', true),
      err('One seller and a large number of buyers', 'Described monopoly.', 'A single seller has no competition at all.'),
      err('A large number of sellers, but only one buyer', 'Forgot the buyers’ side.', 'A single buyer could force the price down.'),
    ],
    hints: ['Could any one of them move the price?'],
    working: 'Each is so small that its own buying or selling does not move the price.',
    explanation: 'Buyers and sellers are both numerous and small, so none can influence the price.',
  },
  {
    stem: 'Why does no firm gain by advertising its own product under perfect competition?',
    correct: 'Buyers know that all sellers offer the same product',
    wrong: [
      err('Each seller’s brand is already well known to buyers', 'Took product differentiation for a feature of perfect competition.', 'There are no brands here: the products are identical.', true),
      err('The few sellers have agreed not to advertise', 'Described an agreement among a few sellers.', 'Perfect competition has too many sellers for that.'),
      err('A licence is needed before a firm can advertise', 'Brought in a legal barrier.', 'No such barrier is part of the market.'),
    ],
    hints: ['What could an advertisement say that is not true of every other seller?'],
    working: 'The products are identical, so there is nothing special to advertise.',
    explanation: 'With identical products and full knowledge, spending on advertising wins no buyers.',
  },
  {
    stem: 'What does free entry and exit mean in a perfectly competitive market?',
    correct: 'Firms can join or leave the industry without any barrier',
    wrong: [
      err('Firms can raise or lower their prices as they please', 'Took freedom to enter for freedom to set the price.', 'Each firm must accept the market price.', true),
      err('Firms can enter only when an existing firm has left', 'Limited the number of firms.', 'The number of firms is not fixed.'),
      err('Firms can leave when they like but need a licence to enter', 'Left a barrier in place.', 'The freedom covers entry as well as exit.'),
    ],
    hints: ['Free to do what?'],
    working: 'No legal or other barrier stops a firm from coming in or going out.',
    explanation: 'Free entry and exit is about the number of firms, not about the price they charge.',
  },
  {
    stem: 'Which of these is **not** a feature of perfect competition?',
    correct: 'Sellers build up brands of their own',
    wrong: [
      err('Goods of all sellers are identical', 'Took a true feature for a false one.', 'Identical goods are one of the main features.', true),
      err('Buyers and sellers know the price', 'Took a true feature for a false one.', 'Perfect knowledge is one of the features.'),
      err('Firms enter and leave the industry freely', 'Took a true feature for a false one.', 'Free entry and exit is one of the features.'),
    ],
    hints: ['Which one would make the products differ?'],
    working: 'Brands set one seller’s product apart, and here all products are identical.',
    explanation: 'Brands belong to monopolistic competition, where products differ.',
  },
  {
    stem: 'All sellers in a perfectly competitive market charge one price. Which two features together bring this about?',
    correct: 'Identical goods and full knowledge of prices',
    wrong: [
      err('Identical goods and a few large sellers', 'Got one feature right and took the other from oligopoly.', 'The sellers are many and small.', true),
      err('Branded goods and heavy advertising', 'Described monopolistic competition.', 'Brands allow sellers to charge different prices.'),
      err('A licence for each seller and a fixed price', 'Took the price as fixed by an authority.', 'No authority sets the price in this market.'),
    ],
    hints: ['Why would nobody pay more to one seller than to another?'],
    working: 'The goods are the same, and every buyer knows what the others charge.',
    explanation: 'No buyer will pay more for the same thing once all prices are known.',
  },
  {
    stem: 'In which way does perfect competition differ from monopolistic competition?',
    correct: 'Products are identical only under perfect competition',
    wrong: [
      err('Sellers are many only under perfect competition', 'Took a shared feature for a difference.', 'Both forms have many sellers.', true),
      err('Firms enter freely only under perfect competition', 'Took a shared feature for a difference.', 'Entry is free in both forms.'),
      err('Firms aim at profit only under perfect competition', 'Took a shared aim for a difference.', 'Firms are taken to aim at profit in both forms.'),
    ],
    hints: ['Think of soap brands and of wheat.'],
    working: 'Monopolistic competition has many sellers and free entry too, but each product is a little different.',
    explanation: 'The product is the dividing line: identical in one, differentiated in the other.',
  },
], [], 3);

const MARKET_WRONG = [
  err('Branded soaps and shampoos', 'Chose a market of differentiated brands.', 'Brands make products differ, which marks monopolistic competition.', true),
  err('Passenger aircraft manufacturing', 'Chose a market of a few large firms.', 'A handful of large producers is an oligopoly.'),
  err('Electricity supply by a single licensed company', 'Chose a market with one seller.', 'A single seller is a monopoly.'),
  err('Mobile telephone services', 'Chose a market of a few large firms.', 'A few large operators make an oligopoly.'),
];

export const closestMarketTemplate = wordTemplate('closest-real-market', 'c1', 'easy', [
  {
    stem: 'Perfect competition is hardly ever found in full. Which of these markets comes closest to it?',
    correct: 'Wheat sold by thousands of farmers',
    wrong: MARKET_WRONG,
    hints: ['Look for many sellers of the same thing.'],
    working: 'Farm goods have many sellers and little difference between one seller’s output and another’s.',
    explanation: 'Agricultural goods come close: many sellers, a nearly identical product.',
  },
  {
    stem: 'Which of these comes closest to the conditions of perfect competition?',
    correct: 'Gold of a given purity traded among many dealers',
    wrong: MARKET_WRONG,
    hints: ['Look for an identical good and a price known to all.'],
    working: 'Gold of a given purity is the same whoever sells it, and its price is widely known.',
    explanation: 'Precious metals come close to perfect competition: identical goods and well-known prices.',
  },
  {
    stem: 'Which of these markets comes closest to perfect competition?',
    correct: 'Shares of a listed company traded by many investors',
    wrong: MARKET_WRONG,
    hints: ['Look for a market where each unit is the same and no one trader matters.'],
    working: 'Each share of a company is the same as any other, and no one small trader moves the price.',
    explanation: 'Financial instruments come close to perfect competition: identical units and many traders.',
  },
  {
    stem: 'Hundreds of sellers, one kind of good, and a rate known to everyone: which of these markets is closest to that?',
    correct: 'Onions in a large wholesale yard',
    wrong: MARKET_WRONG,
    hints: ['Look for a good that has no brand.'],
    working: 'A wholesale yard has many sellers of nearly the same onions, and the day’s rate is known to all.',
    explanation: 'Wholesale markets for farm goods come close to perfect competition.',
  },
  {
    stem: 'In which of these markets is a seller closest to being a price taker?',
    correct: 'Raw cotton of one grade sold by many growers',
    wrong: MARKET_WRONG,
    hints: ['In which market can one seller do least about the price?'],
    working: 'Cotton of one grade is alike, and each grower sells a tiny part of the total.',
    explanation: 'Many sellers and a graded, uniform good leave each grower with no power over the price.',
  },
  {
    stem: 'A learner needs a real example that is near to perfect competition. Which one fits best?',
    correct: 'Foreign currency traded among many dealers',
    wrong: MARKET_WRONG,
    hints: ['One dollar is the same as another. Is that true of the other goods?'],
    working: 'A dollar is the same whoever sells it, and dealers are many.',
    explanation: 'Identical units, many dealers and quoted rates bring this market close to perfect competition.',
  },
  {
    stem: 'Which of these markets is furthest from perfect competition?',
    correct: 'Electricity supplied by a single licensed company',
    wrong: [
      err('Branded soaps sold by a large number of firms', 'Took brands to be further away than a single seller.', 'This market still has many sellers and free entry.', true),
      err('Wheat sold by a large number of farmers', 'Reversed the question.', 'This market is one of the closest.'),
      err('Fish of one kind sold by hundreds of boats', 'Reversed the question.', 'Many sellers of the same fish come close to perfect competition.'),
    ],
    hints: ['Which market has no competition at all?'],
    working: 'One seller, protected by a licence, has no rivals.',
    explanation: 'Monopoly stands at the other end from perfect competition.',
  },
  {
    stem: 'Why are farm goods often given as an example close to perfect competition?',
    correct: 'Many growers sell nearly the same product',
    wrong: [
      err('Each grower’s product has a brand of its own', 'Took product differentiation for a feature of perfect competition.', 'Most farm goods are sold without a brand.', true),
      err('A few large growers supply most of the market', 'Described oligopoly.', 'Farm goods usually come from a very large number of growers.'),
      err('Growers can set any price they like', 'Took growers for price makers.', 'One grower has to accept the going rate.'),
    ],
    hints: ['Think of the number of sellers and of the product.'],
    working: 'Growers are many, and one grower’s wheat is much like another’s.',
    explanation: 'Many sellers and a nearly uniform product are two main features of perfect competition.',
  },
  {
    stem: 'Why does the market for toothpaste fall short of perfect competition?',
    correct: 'Buyers see each brand as different',
    wrong: [
      err('Sellers know one another’s prices', 'Took a feature of perfect competition for a failing.', 'Knowledge of prices brings a market closer to perfect competition.', true),
      err('Toothpaste is bought by a large number of people', 'Took a feature of perfect competition for a failing.', 'Many buyers are one of its conditions.'),
      err('Toothpaste is an article of daily use', 'Looked at the kind of want.', 'A daily need can be sold in any kind of market.'),
    ],
    hints: ['Is one maker’s product the same as another’s in the eyes of a buyer?'],
    working: 'Brand, flavour and packing set one toothpaste apart from another.',
    explanation: 'Perfect competition needs identical products, and brands make them differ.',
  },
  {
    stem: 'Even the wheat market is not perfectly competitive in full. Which of these is a likely reason?',
    correct: 'Not every farmer knows the price in every market',
    wrong: [
      err('Wheat is sold by only a few farmers', 'Took a market of many sellers for one of few.', 'Wheat has a very large number of sellers.', true),
      err('Each farmer’s wheat has a brand of its own', 'Took product differentiation for a feature of this market.', 'Wheat of one grade is much the same from any farmer.'),
      err('Each farmer can fix the market price of wheat', 'Took a farmer for a price maker.', 'One farmer’s crop is far too small a part of the total.'),
    ],
    hints: ['Which feature of perfect competition is hardest to find in real life?'],
    working: 'Perfect knowledge would need every buyer and seller to know all prices at all times.',
    explanation: 'Real markets come close to perfect competition but rarely meet every condition.',
  },
], [], 2);

// ---------------------------------------------------------------- c2: the price taker

const CURVE_WRONG = [
  err('Sloping downwards, as more is sold only at a lower price', 'Took the market demand curve for the firm’s.', 'The market’s demand curve slopes down, but one firm can sell any quantity at the market price.', true),
  err('A vertical line at the output the firm makes at present', 'Read perfectly elastic as perfectly inelastic.', 'A vertical curve has zero elasticity; a price taker’s curve is infinitely elastic.'),
  err('Sloping upwards from left to right', 'Mixed the firm’s demand curve with its supply curve.', 'A supply curve slopes upwards; the demand facing the firm does not depend on its output.'),
  err('A rectangular hyperbola', 'Took the curve of unit elasticity.', 'That curve has elasticity of one; the firm’s curve is infinitely elastic.'),
];

export const firmDemandCurveTemplate = wordTemplate('firm-demand-curve', 'c2', 'easy', [
  {
    stem: 'One seller among thousands in a perfectly competitive market plots the demand for its own output against price. How does that curve look?',
    correct: 'A horizontal line at the market price',
    wrong: CURVE_WRONG,
    hints: ['How much can the firm sell at the market price?'],
    working: 'The firm can sell any quantity at the market price and nothing above it.',
    explanation: 'The firm’s demand curve is a horizontal line at the market price: perfectly elastic.',
  },
  {
    stem: 'Under perfect competition, which description fits the average revenue curve of a firm?',
    correct: 'A horizontal line, like its marginal revenue curve',
    wrong: CURVE_WRONG,
    hints: ['Every unit sells at the same price.'],
    working: 'Every unit sells at the market price, so AR = MR = price at every output.',
    explanation: 'Since price stays the same at every output, AR and MR are one horizontal line.',
  },
  {
    stem: 'A firm’s demand curve is perfectly elastic because the firm is a price taker. How would that curve be described?',
    correct: 'Flat, at the one price the firm can get',
    wrong: CURVE_WRONG,
    hints: ['Perfectly elastic means an unlimited response at one price.'],
    working: 'Perfectly elastic demand is drawn as a horizontal line.',
    explanation: 'Infinite elasticity at the market price gives a horizontal line.',
  },
  {
    stem: 'How elastic is the demand for the output of one firm under perfect competition?',
    correct: 'Infinitely: at a slightly higher price it sells nothing',
    wrong: [
      err('Not at all: it sells the same quantity at any price', 'Read perfectly elastic as perfectly inelastic.', 'Buyers leave at once if the firm charges more than the market price.', true),
      err('Unit elastic: its revenue is the same at any price', 'Took the curve of unit elasticity.', 'At a higher price its revenue would be nothing at all.'),
      err('Slightly: it loses only a few buyers at a higher price', 'Took the firm’s product to be special.', 'The same good can be had elsewhere at the market price.'),
    ],
    hints: ['How many buyers stay if the firm charges a little more?'],
    working: 'All its buyers can get the same good at the market price, so all of them leave.',
    explanation: 'Demand for one firm’s output is perfectly elastic.',
  },
  {
    stem: 'The market demand curve for wheat slopes downwards. What does the demand curve facing one small wheat farmer look like under perfect competition?',
    correct: 'Horizontal, at the market price',
    wrong: CURVE_WRONG,
    hints: ['How much of the market is one farmer?'],
    working: 'One farmer can sell the whole crop at the market price and nothing above it.',
    explanation: 'The market’s curve slopes down, while the farmer’s own curve is flat.',
  },
  {
    stem: 'The market price of maize rises. Under perfect competition, what happens to the demand curve facing one small grower?',
    correct: 'It moves up and stays horizontal',
    wrong: [
      err('It stays put, as one grower cannot change the price', 'Mixed up who changes the price.', 'The grower cannot change the price, but the market has, and the curve lies at the market price.', true),
      err('It moves up and begins to slope downwards', 'Took the market demand curve for the firm’s.', 'The grower can still sell any quantity at the new price.'),
      err('It turns into a vertical line at the present output', 'Read perfectly elastic as perfectly inelastic.', 'The curve is flat at every market price.'),
    ],
    hints: ['At what height does the curve lie?'],
    working: 'The curve lies at the market price, so it rises with that price.',
    explanation: 'A new market price gives a new horizontal line at a new height.',
  },
  {
    stem: 'A firm under perfect competition sells ten more units than before. What happens to the price it gets?',
    correct: 'It stays the same, as the firm is too small to matter',
    wrong: [
      err('It falls, as more can be sold only at a lower price', 'Took the market demand curve for the firm’s.', 'That is true of the whole market and not of one small firm.', true),
      err('It rises, as the firm is now a larger seller', 'Gave a small firm power over the price.', 'Ten more units change nothing in so large a market.'),
      err('It falls, as each unit now costs less to make', 'Mixed up price and cost.', 'The price comes from the market and not from the firm’s cost.'),
    ],
    hints: ['Is ten units much in a market with thousands of sellers?'],
    working: 'The market price does not respond to one firm’s output.',
    explanation: 'The firm can sell any quantity at the market price.',
  },
  {
    stem: 'Which relation holds at every output of a firm under perfect competition?',
    correct: 'AR = MR = price',
    wrong: [
      err('AR = price, with MR below AR', 'Took the revenue of a monopolist.', 'MR is below AR only when the price must fall to sell more.', true),
      err('MR = price, with AR above MR', 'Separated two curves that are the same here.', 'If every unit sells at one price, the average is that price too.'),
      err('AR = MR = MC', 'Took the equilibrium for every output.', 'MC equals MR only at the equilibrium output.'),
    ],
    hints: ['Every unit sells at the same price.'],
    working: 'One price for every unit makes the average and the addition both equal to it.',
    explanation: 'AR and MR are one horizontal line at the market price.',
  },
  {
    stem: 'How does the total revenue curve of a firm look under perfect competition?',
    correct: 'A straight line that rises from the origin',
    wrong: [
      err('A horizontal line at the market price', 'Took average revenue for total revenue.', 'That is the AR and MR line. Total revenue grows with every unit sold.', true),
      err('A curve that rises at first and then falls', 'Took the total revenue of a firm that must cut its price.', 'Here the price does not fall, so total revenue never falls.'),
      err('A vertical line at the present output', 'Read revenue as fixed at one output.', 'Total revenue can be found for any output.'),
    ],
    hints: ['Total revenue is price × quantity. What if the price never changes?'],
    working: 'At a price of ₹ 20, revenue is ₹ 20, ₹ 40, ₹ 60 and so on.',
    explanation: 'Each unit adds the same amount, so total revenue rises in a straight line.',
  },
  {
    stem: 'A firm finds that its marginal revenue falls as it sells more. What does this show?',
    correct: 'It is not in a perfectly competitive market',
    wrong: [
      err('It is a price taker with a great many rivals', 'Took a falling MR for a price taker’s.', 'A price taker’s MR stays equal to the market price.', true),
      err('It is selling its output at a loss', 'Mixed up revenue and profit.', 'Falling MR says nothing about cost.'),
      err('It is working beyond its full capacity', 'Mixed up revenue and cost.', 'Capacity affects cost and not marginal revenue.'),
    ],
    hints: ['What does MR look like for a price taker?'],
    working: 'A price taker’s MR is constant, and this firm’s is not.',
    explanation: 'MR falls when a firm must lower its price to sell more, which a price taker never has to do.',
  },
], [], 4);

const TAKER_WRONG = [
  err('Its sales stay the same, because the market demand curve slopes downwards', 'Applied the market’s demand curve to one firm.', 'Buyers can get an identical good elsewhere, so the firm’s own sales are what change.', true),
  err('Its sales fall only a little, because loyal buyers stay', 'Assumed buyers prefer one seller.', 'The goods are identical, so buyers have no preference between sellers.'),
  err('Other firms raise their price to match it', 'Assumed firms watch and follow one another.', 'One small firm has no effect on the market, so others have no reason to react.'),
  err('The market price rises for all firms', 'Thought one firm can move the market price.', 'Each firm’s share of total supply is too small to change the price.'),
];

export const priceTakerReasonTemplate = wordTemplate('price-taker-reason', 'c2', 'medium', [
  {
    stem: 'Kaveri Farms is one of thousands of wheat sellers in a perfectly competitive market. It raises its price a little above the market price. What happens?',
    correct: 'It loses its buyers to other sellers of identical wheat',
    wrong: TAKER_WRONG,
    hints: ['Can buyers get the same wheat from someone else?'],
    working: 'Buyers know the market price and the wheat is identical, so they buy from others.',
    explanation: 'A price above the market price drives all buyers to rival sellers of an identical good.',
  },
  {
    stem: 'Deccan Growers sells maize in a perfectly competitive market and charges more than the going price for a day. What happens to its sales?',
    correct: 'They fall to nothing, because buyers switch to other sellers',
    wrong: TAKER_WRONG,
    hints: ['Are the goods identical, and do buyers know the prices?'],
    working: 'With identical goods and perfect knowledge, no buyer pays more than the going price.',
    explanation: 'The firm’s demand is perfectly elastic: any price above the market price loses all its sales.',
  },
  {
    stem: 'Ganga Produce is a small seller of raw jute in a perfectly competitive market. It charges more than the market price. What follows?',
    correct: 'Buyers go to other sellers, so it must return to the market price',
    wrong: TAKER_WRONG,
    hints: ['Who decides the market price: one firm or the whole market?'],
    working: 'The market price is set by total demand and total supply, and the firm must accept it.',
    explanation: 'A firm in this market is a price taker, so it cannot hold a price above the market price.',
  },
  {
    stem: 'Why does a small onion grower in a perfectly competitive market not charge less than the market price?',
    correct: 'The whole crop can be sold at the market price',
    wrong: [
      err('Rival growers would cut their prices in turn', 'Assumed firms watch and follow one another.', 'One small grower has no effect on the rest, so they do not react.', true),
      err('Buyers would take the onions to be of poor quality', 'Assumed that buyers do not know the good.', 'Buyers know that the onions are the same.'),
      err('Selling below the market price is against the law', 'Brought in a legal rule.', 'No law is needed. A lower price simply brings in less money.'),
    ],
    hints: ['What would the grower gain from a lower price?'],
    working: 'A lower price cannot add to sales that are already as large as the grower wants.',
    explanation: 'A price taker gains nothing from charging less, since it can sell all it has at the market price.',
  },
  {
    stem: 'What does it mean to call a firm a price taker?',
    correct: 'It accepts the market price and chooses only its output',
    wrong: [
      err('It accepts whatever price each of its buyers offers', 'Took it for bargaining with each buyer.', 'There is one market price, and all buyers pay it.', true),
      err('It watches its rivals and then sets its own price', 'Described oligopoly.', 'A price taker does not set a price at all.'),
      err('It sells at a price which the government has fixed', 'Took an administered price for a market price.', 'The market price comes from demand and supply.'),
    ],
    hints: ['Which of the two, price and output, can the firm decide?'],
    working: 'The market gives the price, and the firm adjusts its output to it.',
    explanation: 'A price taker is too small to influence the price, so output is its only decision.',
  },
  {
    stem: 'What decides the price in a perfectly competitive market?',
    correct: 'Total demand and total supply',
    wrong: [
      err('The demand for one firm’s output', 'Took one firm for the market.', 'One firm’s demand curve takes its height from the market price.', true),
      err('The costs of the largest firm', 'Gave one firm the power to set the price.', 'No firm is large enough for that.'),
      err('An agreement among the sellers', 'Described a cartel.', 'There are far too many sellers to agree.'),
    ],
    hints: ['One firm, or all buyers and sellers together?'],
    working: 'The price settles where market demand equals market supply.',
    explanation: 'The industry sets the price, and each firm takes it.',
  },
  {
    stem: 'One farmer among many thousands keeps a whole crop off a perfectly competitive market. What happens to the market price?',
    correct: 'It hardly moves, as one crop is a tiny part of supply',
    wrong: [
      err('It rises, as there is now less of the good for sale', 'Gave one farmer power over the price.', 'The fall in total supply is too small to notice.', true),
      err('It falls, as buyers lose interest in the good', 'Mixed up demand and supply.', 'Buyers still want the good and find it with other farmers.'),
      err('It becomes zero, as the market can no longer work', 'Took one seller for the whole market.', 'Thousands of others go on selling.'),
    ],
    hints: ['How large is one crop beside the whole supply?'],
    working: 'Total supply is almost unchanged, and so is the price.',
    explanation: 'No single seller can influence the price, whether by selling or by not selling.',
  },
  {
    stem: 'Which two features make a firm a price taker?',
    correct: 'Many small sellers and identical goods',
    wrong: [
      err('Many small sellers and branded goods', 'Got one feature right and took the other from monopolistic competition.', 'A brand gives a firm some control over its price.', true),
      err('A few large sellers and identical goods', 'Took the number of sellers from oligopoly.', 'A large seller can affect the price.'),
      err('A single seller and no close substitute', 'Described monopoly.', 'A monopolist sets its own price.'),
    ],
    hints: ['What must be true of the sellers, and of the goods?'],
    working: 'Small size leaves a firm without influence, and identical goods leave it without loyal buyers.',
    explanation: 'A small seller of a good that others also sell must accept the market price.',
  },
  {
    stem: 'No wheat farmer can change the price alone, yet all farmers have a good harvest in the same year. What happens to the price, if demand is unchanged?',
    correct: 'It falls, because total supply is larger',
    wrong: [
      err('It stays the same, because farmers are price takers', 'Applied what is true of one farmer to all of them.', 'One farmer cannot move the price, but all of them together change market supply.', true),
      err('It rises, because farmers have more to sell', 'Reversed the effect of supply.', 'More supply with the same demand lowers the price.'),
      err('It falls only for those farmers with large farms', 'Gave different farmers different prices.', 'There is one price for the same good.'),
    ],
    hints: ['What happens to market supply when everybody has more?'],
    working: 'Market supply shifts to the right, so the price falls.',
    explanation: 'The price is beyond the control of one seller, but it does respond to total supply.',
  },
  {
    stem: 'What can a firm under perfect competition decide for itself?',
    correct: 'Its output, but not its price',
    wrong: [
      err('Its price, but not its output', 'Swapped the two.', 'The market gives the price. The firm chooses how much to sell at it.', true),
      err('Both its output and its price', 'Gave the firm power over the price.', 'Above the market price it would sell nothing.'),
      err('Neither its output nor its price', 'Took the output to be fixed by the market.', 'Each firm chooses the output at which it earns most.'),
    ],
    hints: ['What does a price taker take?'],
    working: 'The price is given, and output is the firm’s own choice.',
    explanation: 'A price taker adjusts its output to the market price.',
  },
], [], 3);

// ---------------------------------------------------------------- c3: the equilibrium conditions

const CONDITION_WRONG = [
  err('MR = MC, with MC cutting MR from above', 'Reversed the second condition.', 'If MC cuts MR from above, MC is falling and the firm gains by producing more.', true),
  err('AR = ATC, with ATC at its lowest', 'Gave the condition for normal profit at the lowest cost.', 'That describes the long-run position, not the rule for choosing output.'),
  err('MR above MC by the largest possible amount', 'Maximised the gap on the last unit, not total profit.', 'While MR exceeds MC, more output still adds to profit.'),
  err('The lowest point of the MC curve', 'Chose the lowest marginal cost.', 'Further output still adds more to revenue than to cost.'),
];

export const equilibriumConditionsTemplate = wordTemplate('equilibrium-conditions', 'c3', 'easy', [
  {
    stem: 'Which pair of conditions puts a firm in equilibrium?',
    correct: 'MR = MC, with MC cutting MR from below',
    wrong: CONDITION_WRONG,
    hints: ['There are two conditions: one about equality, one about the slope of MC.'],
    working: 'Profit is highest where MR = MC, provided MC is rising there.',
    explanation: 'The firm stops where MR = MC, and MC must cut MR from below.',
  },
  {
    stem: 'A perfectly competitive firm wants the highest profit. At which point should it set its output?',
    correct: 'Price = MC, with MC rising',
    wrong: CONDITION_WRONG,
    hints: ['For this firm MR is the same as the price.'],
    working: 'Since MR = price for a price taker, MR = MC becomes price = MC on the rising stretch of MC.',
    explanation: 'A price taker’s rule simplifies to price = MC, with MC rising.',
  },
  {
    stem: 'The MC curve of a firm crosses its horizontal MR line twice. At which crossing is the firm in equilibrium?',
    correct: 'The one where MC is rising, cutting MR from below',
    wrong: [
      err('The one where MC is falling, cutting MR from above', 'Stopped at the first crossing.', 'MC is falling there, so more output still adds to profit.', true),
      err('Either one: both give the same profit', 'Thought MR = MC is enough by itself.', 'Each unit between the crossings earns more than it costs, so the second crossing gives more profit.'),
      err('Neither: two crossings mean the firm has no equilibrium', 'Thought a firm needs a single crossing.', 'The second condition picks out one of the two crossings.'),
    ],
    hints: ['At the first crossing, does one more unit add to profit or cut it?'],
    working: 'At the first crossing MC is falling, so more output still adds to profit. The second is the equilibrium.',
    explanation: 'Only the crossing where MC cuts MR from below gives maximum profit.',
  },
  {
    stem: 'At its present output a firm’s MR is ₹ 50. Its MC is ₹ 42 and rising. What should it do to earn the highest profit?',
    correct: 'Produce more, until MC rises to ₹ 50',
    wrong: [
      err('Stay here, where the last unit earns ₹ 8', 'Maximised the gap on the last unit, not total profit.', 'The next unit also earns more than it costs, so profit can still grow.', true),
      err('Produce less, until MC falls below ₹ 42', 'Moved the wrong way.', 'Units that earn more than they cost would be given up.'),
      err('Stop production, as MR and MC differ', 'Took MR = MC as a test for staying open.', 'A gap between them is a reason to change output, not to close.'),
    ],
    hints: ['Does the next unit add more to revenue or to cost?'],
    working: '₹ 50 is more than ₹ 42, so the next unit adds to profit.',
    explanation: 'While MR is above MC, more output adds to profit. The firm stops where they are equal.',
  },
  {
    stem: 'At a firm’s present output, MC is rising and is already above MR. What would add to its profit?',
    correct: 'Producing less than now',
    wrong: [
      err('Producing more than now', 'Moved the wrong way.', 'Each further unit costs even more than it earns.', true),
      err('Keeping output as it is', 'Took the present output to be the best.', 'The last units cost more than they earn, so dropping them helps.'),
      err('Spending more on fixed factors', 'Looked at a cost that is not in question.', 'The trouble lies in units whose MC is above MR.'),
    ],
    hints: ['Is the last unit worth making?'],
    working: 'The last unit adds more to cost than to revenue.',
    explanation: 'Output has gone past the point where MR = MC, so the firm should cut back.',
  },
  {
    stem: 'Why is MR = MC not enough by itself to show the most profitable output?',
    correct: 'The two can also be equal where MC is falling',
    wrong: [
      err('The price must also be equal to average cost', 'Took the condition for normal profit as the second condition.', 'A firm can be at its best output with a profit or a loss.', true),
      err('The two are equal at every output of a price taker', 'Took MR = price for MR = MC.', 'For a price taker MR equals price at every output, and MC changes with output.'),
      err('The two become equal only when profit is nil', 'Mixed up a marginal and a total.', 'At MR = MC the last unit adds nothing, while total profit is at its highest.'),
    ],
    hints: ['An MC curve can cross MR more than once.'],
    working: 'Where MC is falling through MR, the next units earn more than they cost.',
    explanation: 'The second condition, a rising MC, picks out the right crossing.',
  },
  {
    stem: 'In the short run a firm’s MR equals its rising MC and its price covers average variable cost, yet it makes a loss. What does this tell us?',
    correct: 'This output keeps its loss as small as it can be',
    wrong: [
      err('It cannot be in equilibrium while it makes a loss', 'Thought that equilibrium needs a profit.', 'Equilibrium is the best output there is, and the best may still be a loss.', true),
      err('It should raise its output until the loss is gone', 'Went past MR = MC.', 'Further units would cost more than they earn and add to the loss.'),
      err('It should stop production in the short run', 'Ignored the variable cost.', 'The price covers average variable cost, so closing would lose more.'),
    ],
    hints: ['Would any other output be better?'],
    working: 'More or less output would both make the loss larger.',
    explanation: 'The same two conditions give the highest profit or the lowest loss.',
  },
  {
    stem: 'The last unit made adds ₹ 90 to revenue and ₹ 90 to cost, and MC is rising. What can be said of total profit?',
    correct: 'It is at its highest',
    wrong: [
      err('It is nil', 'Mixed up the profit on one unit with total profit.', 'The last unit adds nothing, but earlier units earned more than they cost.', true),
      err('It is still rising', 'Went past the point of equality.', 'The next unit will cost more than ₹ 90 and cut the profit.'),
      err('It is already falling', 'Placed the firm past its best output.', 'It begins to fall only with the next unit.'),
    ],
    hints: ['What did the units before this one add, and what will the next one do?'],
    working: 'MR = MC = ₹ 90, and MC is rising.',
    explanation: 'Both conditions are met, so no other output gives more profit.',
  },
  {
    stem: 'For a price taker, why can MR = MC also be written as price = MC?',
    correct: 'Each further unit brings in just the market price',
    wrong: [
      err('The firm sets its price equal to its marginal cost', 'Took the firm for a price maker.', 'The market sets the price, and the firm adjusts its output until MC equals it.', true),
      err('Marginal cost is equal to the price at every output', 'Took the equilibrium for every output.', 'MC changes with output and equals the price only at some outputs.'),
      err('Average cost is the same at every level of output', 'Brought in average cost.', 'The reason lies in revenue and not in average cost.'),
    ],
    hints: ['What is MR when the price does not change?'],
    working: 'Selling one more unit adds exactly its price, so MR = price.',
    explanation: 'A constant price makes marginal revenue equal to it.',
  },
  {
    stem: 'In the second condition of equilibrium, what does “MC cuts MR from below” mean?',
    correct: 'MC is below MR before that output and above it after',
    wrong: [
      err('MC is above MR before that output and below it after', 'Reversed the second condition.', 'That is a cut from above, where more output still adds to profit.', true),
      err('MC is below MR at that output and at all the others', 'Took a crossing for a gap.', 'At a crossing the two are equal.'),
      err('MC is at its lowest at that output and rises after', 'Took the lowest MC for the crossing.', 'MC has passed its lowest point well before it cuts MR from below.'),
    ],
    hints: ['Follow the MC curve from left to right.'],
    working: 'MC comes up from under the MR line and goes above it.',
    explanation: 'Before the crossing each unit adds to profit, and after it each unit cuts profit.',
  },
], [], 2);

// ---------------------------------------------------------------- c5: a price against the costs

const SHUT = 'Shut down: the price does not cover variable cost';
const OPEN_LOSS = 'Keep producing at a loss: the price covers variable cost and part of fixed cost';
const NORMAL = 'Keep producing and earn normal profit: the price just covers total cost';
const SUPER = 'Keep producing and earn supernormal profit: the price is above total cost';

function verdict(price: number, avc: number, atc: number): string {
  if (price < avc) return SHUT;
  if (price < atc) return OPEN_LOSS;
  return price === atc ? NORMAL : SUPER;
}

export const priceAgainstCostsTemplate: Template<McqQuestion> = {
  ...mcqMeta('price-against-costs', 'c5', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const good = rng.pick(GOODS);
    const avc = rng.step(200, 800, 10);
    const atc = avc + rng.pick([60, 80, 100, 120]);
    const d = rng.pick([10, 20, 30, 40]);
    const price = rng.pick([avc - d, avc + d, atc, atc + d]);
    const correct = verdict(price, avc, atc);
    const facts = `The price of ${rupees(price)} compares with a lowest AVC of ${rupees(avc)} and a lowest ATC of ${rupees(atc)}.`;
    const pool = [
      err(SHUT, 'Closed the firm although the price covers average variable cost.', facts, correct === OPEN_LOSS ? true : undefined),
      err(OPEN_LOSS, 'Compared the price with the wrong cost.', facts, correct === SHUT ? true : undefined),
      err(NORMAL, 'Took the price to equal average total cost.', facts, correct === SUPER ? true : undefined),
      err(SUPER, 'Took the price to be above average total cost.', facts, correct === NORMAL ? true : undefined),
    ];
    return textMcq(rng, {
      prompt: rich(`The market price and the lowest costs of ${firm(rng)}, a seller of ${good.name}, are shown below. What should the firm do in the short run, and with what result?`, [
        table(['Item', `Per ${good.unit}`], [['Market price', rupees(price)], ['Lowest average variable cost (AVC)', rupees(avc)], ['Lowest average total cost (ATC)', rupees(atc)]]),
      ]),
      conventions: [PRICE_TAKER, 'Average total cost includes normal profit.'],
      hints: ['First compare the price with the lowest AVC.', 'Then compare it with the lowest ATC.'],
      working: [{ title: 'Compare', text: facts }],
      explanation: `${facts} So: ${correct.charAt(0).toLowerCase()}${correct.slice(1)}.`,
      correct,
      errors: pool.filter((e) => e.value !== correct),
    });
  }),
  verify(q) {
    const [price, avc, atc] = columnOf(q, 1);
    if (price === undefined || avc === undefined || atc === undefined) return false;
    return answerText(q) === verdict(price, avc, atc);
  },
};

// ---------------------------------------------------------------- c7: the long run

const LONG_WRONG = [
  err('Firms earn supernormal profit, protected by their size', 'Thought supernormal profit can last.', 'Free entry brings new firms until only normal profit is left.', true),
  err('Plants run below capacity, so resources stand idle', 'Described a market with product differences.', 'Under perfect competition firms produce at the lowest LAC, so plants run at full capacity.'),
  err('Price stays above marginal cost', 'Described a firm with power over its price.', 'In the long run price equals marginal cost.'),
  err('Firms produce where LAC is rising, at the largest possible output', 'Placed the firm past the lowest point of LAC.', 'A firm there could not cover its cost at a price equal to the lowest LAC.'),
];

const LONG_ITEMS: WordItem[] = [
  {
    stem: 'Which of these is true of a perfectly competitive firm in long-run equilibrium?',
    correct: 'It produces at the lowest point of its long-run average cost curve',
    wrong: LONG_WRONG,
    hints: ['Free entry leaves firms with only normal profit.'],
    working: 'Entry and exit bring price to the lowest LAC, so P = LMC = LAC.',
    explanation: 'In the long run each firm works at the lowest point of LAC, as an optimum firm.',
  },
  {
    stem: 'Under perfect competition, which outcome follows in long-run equilibrium?',
    correct: 'Firms earn only normal profit',
    wrong: LONG_WRONG,
    hints: ['What happens to supernormal profit when firms are free to enter?'],
    working: 'New firms enter until price equals the lowest LAC, so AR = AC.',
    explanation: 'Supernormal profit is competed away and losses are removed by exit, so only normal profit remains.',
  },
  {
    stem: 'Which equality holds for a perfectly competitive firm in the long run?',
    correct: 'SMC = LMC = SAC = LAC = P = MR',
    wrong: [
      err('SMC = LMC = P = MR, with P above LAC', 'Left supernormal profit in place.', 'Price above LAC draws in new firms until the two are equal.', true),
      err('SAC = LAC = P, with P above LMC', 'Left the firm short of its best output.', 'With P above LMC the firm gains by producing more.'),
      err('LMC = P, with P below LAC', 'Left the firm making a loss.', 'Firms making a loss leave until the price rises to LAC.'),
    ],
    hints: ['At the lowest point of LAC, short-run and long-run costs meet the price.'],
    working: 'At the lowest LAC the plant in use has its lowest SAC there too, and both MC curves pass through that point.',
    explanation: 'All these measures are equal at the lowest point of LAC.',
  },
  {
    stem: 'What do consumers get from a perfectly competitive market in the long run?',
    correct: 'The lowest possible price, which just covers marginal cost',
    wrong: LONG_WRONG,
    hints: ['Compare the price with cost at the lowest LAC.'],
    working: 'Price settles at the lowest LAC, where it also equals marginal cost.',
    explanation: 'Consumers pay the lowest possible price, P = MC, one of the marks of optimal allocation.',
  },
  {
    stem: 'Why can supernormal profit not last under perfect competition?',
    correct: 'New firms are free to enter',
    wrong: [
      err('Old firms cut prices to win buyers', 'Assumed that firms compete by setting prices.', 'Each firm takes the market price. It is the extra supply of new firms that lowers it.', true),
      err('Buyers move to a better product', 'Took the products to differ.', 'All sellers offer the same product.'),
      err('The State taxes such profit away', 'Brought in the government.', 'No tax is needed for this result.'),
    ],
    hints: ['What does a profit do to firms outside the industry?'],
    working: 'New firms come in, market supply rises and the price falls.',
    explanation: 'Free entry removes supernormal profit in the long run.',
  },
  {
    stem: 'Under perfect competition the price has settled at the lowest LAC of every firm. What happens to the number of firms now?',
    correct: 'It stays the same, as firms earn normal profit',
    wrong: [
      err('It rises, as firms outside still see a profit', 'Took normal profit for supernormal profit.', 'Normal profit is just enough to keep firms in. It does not draw in new ones.', true),
      err('It falls, as firms earn nothing for their owners', 'Forgot that cost includes normal profit.', 'At this price the owners do earn a normal profit.'),
      err('It falls to one, as the strongest firm is left', 'Described the growth of a monopoly.', 'No firm has an advantage that drives out the rest.'),
    ],
    hints: ['Is there any reason to enter or to leave?'],
    working: 'Price = lowest LAC gives normal profit only.',
    explanation: 'With normal profit nobody gains by entering or leaving, so the industry is at rest.',
  },
  {
    stem: 'What is meant by an optimum firm?',
    correct: 'One that produces at its lowest long-run average cost',
    wrong: [
      err('One that earns the largest supernormal profit', 'Took the best size for the highest profit.', 'The word is about cost per unit and not about profit.', true),
      err('One that has the largest output in its industry', 'Took the largest size for the best size.', 'Past a certain size the cost per unit goes up.'),
      err('One that produces where its marginal cost is lowest', 'Took marginal cost for average cost.', 'The lowest marginal cost comes at a smaller output.'),
    ],
    hints: ['Best in what sense? Think of cost per unit.'],
    working: 'At the lowest point of LAC no other size gives a lower cost per unit.',
    explanation: 'Under perfect competition every firm becomes an optimum firm in the long run.',
  },
  {
    stem: 'In the long run the price equals average cost under perfect competition. Why do the owners stay in business?',
    correct: 'Average cost already includes a normal profit',
    wrong: [
      err('Free exit does not apply in the long run', 'Denied a feature of perfect competition.', 'Firms can leave, and in the long run they do so if they make a loss.', true),
      err('They still earn a supernormal profit', 'Left supernormal profit in place.', 'Price equal to average cost leaves none.'),
      err('Their fixed costs must be paid in any case', 'Took a short-run reason.', 'In the long run no cost is fixed.'),
    ],
    hints: ['What is counted in cost when an economist draws LAC?'],
    working: 'LAC covers all costs, with the owner’s normal profit among them.',
    explanation: 'The owners earn as much as they could elsewhere, so they have no reason to leave.',
  },
  {
    stem: 'Under perfect competition, why does no firm settle at an output beyond its lowest LAC in the long run?',
    correct: 'The price would not cover its average cost there',
    wrong: [
      err('Its fixed factors would not allow a larger output', 'Took a short-run limit for a long-run one.', 'In the long run every factor can be changed.', true),
      err('It could not find buyers for the larger output', 'Took the market demand curve for the firm’s.', 'A price taker can sell any quantity at the market price.'),
      err('The law sets a limit on the size of each firm', 'Brought in a legal rule.', 'No such rule is part of the market.'),
    ],
    hints: ['In the long run the price equals the lowest LAC.'],
    working: 'Beyond the lowest point LAC is higher than the price, so the firm would make a loss.',
    explanation: 'Only at the lowest LAC does the price just cover the cost.',
  },
  {
    stem: 'What may a firm under perfect competition earn in the short run but not in long-run equilibrium?',
    correct: 'A supernormal profit or a loss',
    wrong: [
      err('A supernormal profit, but never a loss', 'Forgot that a firm can lose in the short run.', 'In the short run a firm may stay open at a loss if the price covers variable cost.', true),
      err('A loss, but never a supernormal profit', 'Forgot that profit can be high for a time.', 'Before new firms arrive, the price can be above average cost.'),
      err('A normal profit, but nothing else', 'Swapped the short run and the long run.', 'Normal profit is what is left in the long run.'),
    ],
    hints: ['Entry and exit take time. What can happen before that?'],
    working: 'Firms have had no time to enter or leave, so price and average cost can differ.',
    explanation: 'Entry and exit remove both profit above normal and losses in the long run.',
  },
];

export const longRunConditionTemplate = wordTemplate('long-run-condition', 'c7', 'easy', LONG_ITEMS, [], 2);

export const entryExitTemplate: Template<McqQuestion> = {
  ...mcqMeta('entry-exit-adjustment', 'c7', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const good = rng.pick(GOODS);
    const low = rng.step(300, 900, 10);
    const d = rng.pick([20, 30, 40, 50, 60]);
    const profit = rng.bool();
    const price = profit ? low + d : low - d;
    const enter = `New firms enter, market supply rises and the price falls to ${rupees(low)}`;
    const leave = `Firms leave, market supply falls and the price rises to ${rupees(low)}`;
    const stay = `The price stays at ${rupees(price)}, since each firm is a price taker`;
    const wrongWay = profit
      ? `New firms enter, market supply rises and the price rises to ${rupees(price + d)}`
      : `Firms leave, market supply falls and the price falls to ${rupees(price - d)}`;
    return textMcq(rng, {
      prompt: rich(`The market price of ${good.name} is ${rupees(price)} per ${good.unit}, and the lowest long-run average cost of every firm is ${rupees(low)} per ${good.unit}. What will happen in the long run?`),
      conventions: ['The market is perfectly competitive.', LONG_RUN],
      hints: ['Are firms earning more or less than normal profit now?', 'Entry raises market supply; exit reduces it.'],
      working: [
        { title: 'Now', text: profit ? `${rupees(price)} is above ${rupees(low)}: supernormal profit.` : `${rupees(price)} is below ${rupees(low)}: losses.` },
        { title: 'Adjustment', text: profit ? 'New firms enter until the price equals the lowest LAC.' : 'Firms leave until the price equals the lowest LAC.' },
      ],
      explanation: profit
        ? `Supernormal profit draws in new firms. Market supply rises until the price falls to ${rupees(low)} and only normal profit remains.`
        : `Losses drive firms out. Market supply falls until the price rises to ${rupees(low)} and those remaining earn normal profit.`,
      correct: profit ? enter : leave,
      errors: [
        err(profit ? leave : enter, profit ? 'Thought firms leave when they earn supernormal profit.' : 'Thought firms enter when firms are making losses.', 'Firms enter when they expect a profit and leave when they expect a loss.', true),
        err(stay, 'Took the price to be fixed because firms are price takers.', 'One firm cannot change the price, but entry or exit of many firms shifts market supply.'),
        err(wrongWay, 'Got the direction of the price change wrong.', 'More supply lowers the price; less supply raises it.'),
      ],
    });
  }),
  verify(q) {
    const [price, low] = amountsIn(q.prompt.text);
    if (price === undefined || low === undefined || price === low) return false;
    const text = answerText(q);
    return (price > low ? text.startsWith('New firms enter') : text.startsWith('Firms leave')) && text.endsWith(`to ${rupees(low)}`);
  },
};
