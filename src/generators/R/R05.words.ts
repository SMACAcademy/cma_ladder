/** R05 word templates: names of mixtures, the view behind each one, facts on losses and break-even prices, and advice. */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item } from './R04.shared';
import { ADVICE, REMARKS } from './R05.scenes';

type Swing = 'straddle' | 'strangle' | 'strip' | 'strap';
const SWINGS: Record<Swing, Category> = {
  straddle: { label: 'Straddle', means: 'A straddle is one call and one put with the same exercise price.', chosen: 'Took the mixture for a straddle.' },
  strangle: { label: 'Strangle', means: 'A strangle is a call and a put with different exercise prices.', chosen: 'Took the mixture for a strangle.' },
  strip: { label: 'Strip', means: 'A strip is one call and two puts with the same exercise price.', chosen: 'Took the mixture for a strip.' },
  strap: { label: 'Strap', means: 'A strap is two calls and one put with the same exercise price.', chosen: 'Took the mixture for a strap.' },
};
const SWING_ITEMS: Item<Swing>[] = [
  item('Buy a call at ₹ 500 for ₹ 21 and a put at ₹ 500 for ₹ 17.', 'straddle', 'strangle', 'One call, one put, one exercise price.'),
  item('An investor buys the right to buy 100 shares at ₹ 260 and the right to sell 100 shares at ₹ 260.', 'straddle', 'strap', 'Both rights are for the same number of shares at the same price.'),
  item('The largest loss occurs at one single price, and gains grow equally fast on both sides of it.', 'straddle', 'strangle', 'One lowest point and equal slopes belong to a straddle.'),
  item('A trader writes one call and one put, both at ₹ 740.', 'straddle', 'strangle', 'It is the same mixture, seen from the side of the writer.'),
  item('Buy a put at ₹ 480 for ₹ 9 and a call at ₹ 520 for ₹ 12, while the share costs ₹ 500.', 'strangle', 'straddle', 'Two exercise prices, both options out of the money.'),
  item('An investor may sell at ₹ 310 and may buy at ₹ 350. In between, neither right is worth using.', 'strangle', 'straddle', 'The zone in which nothing is used shows two exercise prices.'),
  item('The largest loss occurs over a whole range of prices, and gains lie far outside on both sides.', 'strangle', 'strip', 'A flat bottom lies between two exercise prices.'),
  item('It costs less than one call and one put at the money, but the share has to move further.', 'strangle', 'straddle', 'Options out of the money are cheaper and pay later.'),
  item('Buy one call at ₹ 600 and two puts at ₹ 600.', 'strip', 'strap', 'More puts than calls at one exercise price.'),
  item('An investor expects a large move and thinks a fall more likely. All options bought have the same exercise price.', 'strip', 'strap', 'A second put doubles the gain from a fall.'),
  item('Below the exercise price the gain grows by ₹ 2 for each rupee of the share, above it by ₹ 1.', 'strip', 'strap', 'Two puts work below, one call works above.'),
  item('Rights to sell 200 shares and to buy 100 shares, all at ₹ 415.', 'strip', 'strap', 'Twice as many rights to sell as to buy.'),
  item('Buy two calls at ₹ 380 and one put at ₹ 380.', 'strap', 'strip', 'More calls than puts at one exercise price.'),
  item('An investor expects a large move and thinks a rise more likely. All options bought have the same exercise price.', 'strap', 'strip', 'A second call doubles the gain from a rise.'),
  item('Above the exercise price the gain grows by ₹ 2 for each rupee of the share, below it by ₹ 1.', 'strap', 'strip', 'Two calls work above, one put works below.'),
  item('Rights to buy 500 shares and to sell 250 shares, all at ₹ 820.', 'strap', 'strip', 'Twice as many rights to buy as to sell.'),
];

type View = 'swing' | 'up' | 'down' | 'calm';
const VIEWS: Record<View, Category> = {
  swing: { label: 'Buy a straddle', means: 'This fits a large move whose direction is not known.', chosen: 'Chose the mixture for a large move in either direction.' },
  up: { label: 'Buy a bull spread', means: 'This fits a moderate rise.', chosen: 'Chose the mixture for a moderate rise.' },
  down: { label: 'Buy a bear spread', means: 'This fits a moderate fall.', chosen: 'Chose the mixture for a moderate fall.' },
  calm: { label: 'Buy a butterfly around the price of today', means: 'This fits a share that hardly moves.', chosen: 'Chose the mixture for a calm share.' },
};
const VIEW_ITEMS: Item<View>[] = [
  item('A court will rule next week on the main patent of a drug maker. The share will jump or crash. Few others seem to expect this.', 'swing', 'up', 'The size of the move is foreseen, but not its direction.'),
  item('Two firms bid for the same mining licence. Whoever wins gains a lot, whoever loses falls hard. An investor studies one of them.', 'swing', 'calm', 'Either result moves the share strongly.'),
  item('A new head of the central bank will speak. An analyst expects wild markets but cannot say which way. Premiums are still low.', 'swing', 'down', 'Low premiums and a large move of unknown direction.'),
  item('A maker of vaccines will publish the result of its only trial during the life of the options.', 'swing', 'up', 'Success and failure both move the share a long way.'),
  item('An analyst expects a cement share to rise by about 6% after a good monsoon, and hardly more.', 'up', 'swing', 'A moderate rise. The rise above it can be sold to pay for part of the premium.'),
  item('Orders of a bus maker are a little better than most people think. The share should gain some ground.', 'up', 'calm', 'A small gain is expected.'),
  item('An investor would buy a call but finds it too dear, and does not believe in a rise above ₹ 540 anyway.', 'up', 'swing', 'Writing a call at ₹ 540 makes the bought call cheaper.'),
  item('A hotel share has fallen on a rumour that has been denied. It should win back part of the loss.', 'up', 'down', 'A limited rise is expected.'),
  item('Higher fuel prices will hurt an airline a little. The share could lose about 5%.', 'down', 'swing', 'A moderate fall is expected.'),
  item('An investor would buy a put but finds it dear, and does not believe in a fall below ₹ 300.', 'down', 'swing', 'Writing a put at ₹ 300 makes the bought put cheaper.'),
  item('A retail chain opens fewer shops than planned. The share should slip somewhat, but the firm is sound.', 'down', 'calm', 'A small fall is expected.'),
  item('A share has run ahead of its profits. An analyst expects it to give back part of the rise, not more.', 'down', 'up', 'A limited fall is expected.'),
  item('A power grid company has fixed prices, known costs and no news ahead. Its share has moved within ₹ 10 for months.', 'calm', 'swing', 'The largest gain lies where the share stands.'),
  item('The market expects a storm, and premiums are high. An investor expects nothing at all, but wants a small limited loss.', 'calm', 'swing', 'High premiums are sold in the middle, and the outer options limit the loss.'),
  item('A takeover at ₹ 450 in cash is agreed and approved. The share trades at ₹ 449 and has no reason to move.', 'calm', 'up', 'The share will stay close to its price.'),
  item('An investor expects a dull quarter for a tea share and could bear only a small loss if this is wrong.', 'calm', 'swing', 'A calm share, and a loss with a limit.'),
];

const PAIRS: [string, string][] = [
  ['Straddle bought', 'Call and put bought at the same exercise price'],
  ['Strangle bought', 'Put bought below and call bought above the share price'],
  ['Strip bought', 'One call and two puts bought at the same exercise price'],
  ['Strap bought', 'Two calls and one put bought at the same exercise price'],
  ['Bull spread with calls', 'Call bought at the lower and call written at the higher price'],
  ['Bear spread with puts', 'Put bought at the higher and put written at the lower price'],
  ['Butterfly with calls', 'Two calls written in the middle, one bought on each side'],
  ['Condor with calls', 'Four calls at four exercise prices, the two inner ones written'],
  ['Collar', 'Shares held, put bought below, call written above'],
  ['Box spread', 'Bull spread with calls and bear spread with puts at the same two prices'],
  ['Calendar spread', 'Two options with the same exercise price and different last days'],
  ['Diagonal spread', 'Two options with different exercise prices and different last days'],
];

const FACTS: Fact[] = [
  fact('The largest loss of a bought straddle is the sum of both premiums.', 'The largest loss of a bought straddle is the dearer of both premiums.', 'It occurs when the share ends exactly at the exercise price, and both options lapse.'),
  fact('A bought straddle has two break-even prices.', 'A bought straddle has one break-even price.', 'They lie above and below the exercise price, each at the distance of both premiums together.'),
  fact('The writer of a straddle gains most if the share ends at the exercise price.', 'The writer of a straddle gains most if the share makes a large move.', 'Then neither option is used, and both premiums are kept.'),
  fact('The loss of someone who writes a straddle has no limit.', 'The loss of someone who writes a straddle ends at both premiums.', 'It holds a written call without shares, and the share can rise to any price.'),
  fact('A bull spread with calls has its largest loss when the share ends at or below the lower exercise price.', 'A bull spread with calls has its largest loss when the share ends above the higher exercise price.', 'Then both calls lapse, and the net premium is lost.'),
  fact('A bull spread with puts brings in money at the start.', 'A bull spread with puts costs money at the start.', 'The put that is written has the higher exercise price and so the higher premium.'),
  fact('A bear spread with calls brings in money at the start.', 'A bear spread with calls costs money at the start.', 'The call that is written has the lower exercise price and so the higher premium.'),
  fact('In a vertical spread, largest gain and largest loss add up to the difference of the exercise prices.', 'In a vertical spread, largest gain and largest loss add up to the two premiums.', 'The pay-off ranges from nil to this difference, and the net premium shifts it.'),
  fact('A butterfly gains most when the share ends at the middle exercise price.', 'A butterfly gains most when the share ends far away from the middle exercise price.', 'The lower call then pays the full distance, while the two written calls just lapse.'),
  fact('A butterfly limits the loss on both sides.', 'A butterfly limits the loss on the lower side only.', 'Far above, the four calls cancel out. Far below, they all lapse. Only the net premium is lost.'),
  fact('A collar gives a holding of shares both a floor and a cap.', 'A collar gives a holding of shares a floor and leaves the rise open.', 'The bought put sets the floor, the written call sets the cap.'),
  fact('A strangle bought out of the money costs less than a straddle bought at the money.', 'A strangle bought out of the money costs more than a straddle bought at the money.', 'Both of its options are out of the money. So the share has to move further before it pays.'),
  fact('A strip gains more from a fall than from an equal rise.', 'A strip gains more from a rise than from an equal fall.', 'It holds two puts and one call.'),
  fact('With a box spread, the sum received at expiry does not depend on the share price.', 'With a box spread, the sum received at expiry grows with the share price.', 'It is always the difference of the two exercise prices. So it is a loan in other clothes.'),
];

const words: Template[] = [
  classifyTemplate({ id: 'R05.straddle-strangle-strip-or-strap', conceptId: 'c3', difficulty: 'easy', cats: SWINGS, items: SWING_ITEMS, ask: 'Which mixture is this?', conventions: ['A strip is one call and two puts, a strap is two calls and one put.'], hints: ['One exercise price or two? How many calls for each put?'] }) as Template,
  matchTemplate({ id: 'R05.match-names-and-legs', conceptId: 'c1', difficulty: 'easy', intro: 'Match each strategy with the way it is built.', heads: ['Strategy', 'How it is built'], pairs: PAIRS, hints: ['Count the options first, then the exercise prices.'] }) as Template,
  factTemplate({ id: 'R05.true-of-mixtures', conceptId: 'c1', difficulty: 'easy', about: 'option strategies', facts: FACTS, hints: ['Think of the result at a very low, a middle and a very high share price.'] }) as Template,
  classifyTemplate({ id: 'R05.which-strategy-fits-the-view', conceptId: 'c8', difficulty: 'easy', cats: VIEWS, items: VIEW_ITEMS, ask: 'Which of these strategies fits the view?', conventions: ['Judge only by the view that is described. No strategy is sure to gain.'], hints: ['Is a large or a small move expected, and is its direction known?'] }) as Template,
  statementsTemplate({ id: 'R05.three-statements-on-mixtures', conceptId: 'c6', difficulty: 'medium', about: 'option strategies at expiry', facts: FACTS, hints: ['Take a low, a middle and a high share price for each statement.'] }) as Template,
  tfTemplate({ id: 'R05.tf-on-mixtures', conceptId: 'c4', difficulty: 'medium', facts: FACTS, hints: ['Put the options together one by one.'] }) as Template,
  sceneTemplate({ id: 'R05.what-is-wrong-with-the-plan', conceptId: 'c8', difficulty: 'complex', scenes: REMARKS, hints: ['Work out the result at the price that the speaker does not mention.'] }) as Template,
  sceneTemplate({ id: 'R05.advice-on-a-mixture', conceptId: 'c7', difficulty: 'complex', scenes: ADVICE, hints: ['What does the person hold, expect, and want to avoid?'] }) as Template,
];
export const wordTemplates: Template[] = words.map(twoMarks);
