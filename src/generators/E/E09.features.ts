/** E09 templates on the features of perfect competition (c1): a feature in a scene, and two features at once. */
import { builders, type Label, type Scene } from './E24.builders';

const { classify, pair } = builders('E09');

type Feature = 'many' | 'same' | 'entry' | 'mobile' | 'transport' | 'knowledge';
const FEATURES: Record<Feature, Label> = {
  many: { name: 'Many buyers and sellers', why: 'Many buyers and sellers means that each one is too small to move the price.' },
  same: { name: 'Homogeneous product', why: 'A homogeneous product is alike in every way, whoever sells it.' },
  entry: { name: 'Free entry and exit', why: 'Free entry and exit means that firms may start or stop whenever they like.' },
  mobile: { name: 'Mobility of factors', why: 'Mobility of factors means that labour and capital can move to better-paying work.' },
  transport: { name: 'No transport cost', why: 'With no transport cost, distance does not add to the price.' },
  knowledge: { name: 'Perfect knowledge', why: 'Perfect knowledge means that all buyers and sellers know the going price.' },
};
const f = (is: Feature, near: Feature, text: string, because: string, not?: readonly Feature[]): Scene<Feature> => ({ text, is, near, because, ...(not ? { not } : {}) });
export const FEATURE_SCENES: Scene<Feature>[] = [
  f('many', 'same', 'A farmer doubles the wheat brought to market, and the price does not move at all.', 'One farmer’s output is a tiny part of the total.'),
  f('many', 'knowledge', 'If one of the ten thousand buyers stays at home, nobody in the market notices.', 'Each buyer is a very small part of the whole.'),
  f('same', 'many', 'A buyer cannot tell one seller’s rice from another’s, and does not mind whose sack it is.', 'The goods are alike in every way.'),
  f('same', 'knowledge', 'No seller puts a brand name on the salt, as each packet has exactly what the others have.', 'The product is the same from every seller.'),
  f('entry', 'mobile', 'Seeing high profits in mushrooms, two hundred new firms start growing them, and no licence or patent stops them.', 'New firms can come in as they wish.'),
  f('entry', 'many', 'A grower who has made losses for three years closes the business, and no rule forces the grower to stay.', 'Firms can leave as they wish.'),
  f('mobile', 'entry', 'Workers leave a trade that pays less and soon find work in one that pays more.', 'Labour moves to where it earns more.'),
  f('mobile', 'knowledge', 'Land, labour and machines are shifted from jute to maize as soon as maize pays them better.', 'The factors move from one use to another.', ['entry']),
  f('transport', 'same', 'A sack of wheat costs the same next to the farm and four hundred kilometres away.', 'Distance has added nothing to the price.', ['knowledge']),
  f('transport', 'mobile', 'Two towns far apart show one price, because moving goods between them is taken to cost nothing.', 'The cost of carrying goods is left out.'),
  f('knowledge', 'many', 'A trader who asks one rupee more finds no takers, as all the buyers have seen the going rate.', 'Everybody knows the price.', ['same']),
  f('knowledge', 'transport', 'The latest price appears on every phone in the market the moment a deal is struck.', 'Buyers and sellers are fully informed.'),
];
export const featureSceneTemplate = classify('feature-in-a-scene', 'c1', 'medium', {
  ask: 'Which feature of perfect competition does this show?',
  labels: FEATURES,
  scenes: FEATURE_SCENES,
  hint: 'Is it about numbers, the product, firms coming and going, factors moving, distance, or information?',
});
export const featurePairTemplate = pair('two-features-at-work', 'c1', 'complex', {
  ask: 'Name the feature of perfect competition shown in each case.',
  labels: FEATURES,
  scenes: FEATURE_SCENES,
  hint: 'Settle the case you are surer of first, and strike out the options that do not match it.',
});
