/** S07.d1: four of the five forces judged for a trade, then rivalry, barriers to entry, or steps against the forces. */
import { sceneUnit, type Part } from './S01.kit';

interface Trade {
  name: string;
  /** 'dairies' */
  many: string;
  opening: string;
  /** Verdict and reason for each force. */
  entry: string;
  buyers: string;
  suppliers: string;
  substitutes: string;
  /** Rivalry: structure, demand, and costs or exit. */
  structure: string;
  demand: string;
  costs: string;
  /** Barriers that the firm could raise. */
  loyalty: string;
  tie: string;
  input: string;
  /** Steps against buyers, suppliers and substitutes. */
  stepBuyers: string;
  stepSuppliers: string;
  stepSubstitutes: string;
}

const TRADES: Trade[] = [
  {
    name: 'Yamuna Dairies', many: 'dairies', opening: 'Yamuna Dairies fills milk into pouches in a large city. There are forty dairies of about the same size. The plant costs the same each month, whether it is busy or not, and the city hardly drinks more milk than last year. Three chains of shops take most of the pouches and change their dairy whenever another is cheaper. Thousands of farmers sell milk and have no other outlet. A pouching machine is cheap, and a permit is given within a week. More and more young people drink soya and almond milk.',
    entry: 'strong, because a machine is cheap and a permit is quickly given', buyers: 'strong, because three chains take most of the output and can change their dairy without cost', suppliers: 'weak, because thousands of farmers depend on the dairies and no single one counts', substitutes: 'growing, because soya and almond milk meet the same need and win young people',
    structure: 'forty dairies of like size fight, and none can set the price', demand: 'the city hardly drinks more milk, so each new customer is taken from another dairy', costs: 'the plant costs the same whether it is busy or not, so dairies cut prices to fill it',
    loyalty: 'a name for milk that is tested every morning, which families ask for by name', tie: 'free cooling boxes for small shops that hold only its own crates', input: 'long contracts with the farms nearest to the city',
    stepBuyers: 'deliver to homes as well, so that the three chains take a smaller share of the output', stepSuppliers: 'help farmers with fodder and doctors for their animals, so that good milk stays with the firm', stepSubstitutes: 'bring out its own almond drink, or show what fresh milk offers that others lack',
  },
  {
    name: 'Vayu Airways', many: 'airlines', opening: 'Vayu Airways flies between six cities. Three airlines share the routes, and each follows a cut in fares on the same day. A plane costs the same whether it is full or empty. The number of passengers has stood still for two years. Two makers sell all the planes, and one company sells all the fuel at the airports. Passengers compare fares on their phones and book the cheapest. New airlines need a licence, planes and landing rights that are hard to get. Fast trains now link four of the six cities.',
    entry: 'weak, because a newcomer needs a licence, planes and scarce landing rights', buyers: 'fairly strong, because passengers compare all fares and change the airline without cost', suppliers: 'strong, because two makers sell all planes and one company sells all the fuel', substitutes: 'strong on four routes, because fast trains meet the same need to travel',
    structure: 'three large airlines depend on one another, and each move is answered on the same day', demand: 'the number of passengers stands still, so a full plane for one means an empty one for another', costs: 'a flight costs the same whether it is full or empty, so the last seats are sold for very little',
    loyalty: 'a name for flights that leave on time, for which business people choose it first', tie: 'points for regular guests that are lost if they fly with others', input: 'landing rights at the best hours, held by long contracts',
    stepBuyers: 'offer changes without a fee and a quiet cabin, so that not only the fare counts', stepSuppliers: 'buy fuel for a year ahead at a fixed price and order planes together with another airline', stepSubstitutes: 'sell tickets that join a flight and a train, and move planes to routes without a fast train',
  },
  {
    name: 'Karavali Cement', many: 'cement works', opening: 'Karavali Cement sells bags in a coastal state. Four large works make almost all the cement there. Their kilns can burn nothing but cement, and orders for new buildings have fallen for two years. A new works would cost ₹ 2,000 crore. Limestone comes from each firm’s own hills, but coal is sold by one company only. Thousands of small masons buy a few bags at a time. For walls and floors builders now also use boards of steel and gypsum.',
    entry: 'weak, because a new works needs ₹ 2,000 crore and large output', buyers: 'weak, because thousands of masons buy a few bags each and none of them counts', suppliers: 'mixed: weak for limestone, which the works own, but strong for coal, which one company sells', substitutes: 'growing, because boards of steel and gypsum do part of the same work',
    structure: 'four large works watch one another, and one cut in price leads to three more', demand: 'orders have fallen for two years, so a works can grow only at the cost of others', costs: 'the kilns have no other use, so no works leaves the trade even if it loses money',
    loyalty: 'a name for bags of full weight and even quality, which masons trust', tie: 'a program for masons with training and points for each bag', input: 'the best limestone hills near the coast, held by long leases',
    stepBuyers: 'keep in touch with the masons themselves, so that no large dealer can come between', stepSuppliers: 'burn farm waste as well, so that the coal company loses a part of its hold', stepSubstitutes: 'make boards of its own, or show how long a cement wall lasts',
  },
  {
    name: 'Rang Boutiques', many: 'tailors', opening: 'Rang Boutiques sews dresses for weddings. In its town there are some three hundred tailors, and each new wedding season brings fifty more, as a machine and a rented room are enough. The town does not grow, and families hold smaller weddings. Tailors who gave up their trade would have no other income. Brides visit many shops and bargain hard. Fine silk comes from a single weaving village that sells to the whole country. More and more brides hire a dress for a day.',
    entry: 'strong, because a sewing machine and a rented room are enough to begin', buyers: 'strong, because brides have a choice of some three hundred tailors and bargain hard', suppliers: 'strong for fine silk, because it comes from one village that can sell it anywhere', substitutes: 'growing, because a hired dress serves for the same day at a lower price',
    structure: 'some three hundred small tailors fight, and none of them can set the price', demand: 'the town does not grow and weddings become smaller, so orders are won from others only', costs: 'tailors have no other income, so they stay in the trade even if they earn next to nothing',
    loyalty: 'a name for patterns of its own, which mothers recommend to daughters', tie: 'free changes to the dress for five years, which are lost with another tailor', input: 'a yearly contract for the best cloth of the weaving village',
    stepBuyers: 'offer designs that cannot be found elsewhere, so that brides cannot compare prices so easily', stepSuppliers: 'order silk together with other tailors, or work with fine cotton as well', stepSubstitutes: 'let out dresses for hire too, so that these brides come to Rang as well',
  },
  {
    name: 'Netra Labs', many: 'laboratories', opening: 'Netra Labs tests blood in a hill district. There are only two other laboratories. The number of tests grows by a fifth each year, so all three are well filled. Two hospitals send in most of the samples. They could set up a laboratory of their own, but have not done so. The fluid for the main test is made by one firm abroad. To open a laboratory, one needs a doctor with a special licence, and few of them wish to live in the hills. A small device now lets patients measure their sugar at home.',
    entry: 'weak, because a doctor with a special licence is needed and hard to find in the hills', buyers: 'strong, because two hospitals send most samples and could test them on their own', suppliers: 'strong, because one firm abroad makes the fluid for the main test', substitutes: 'present for sugar tests only, because patients can now measure at home',
    structure: 'there are only three laboratories, and each is so busy that it has no reason to attack the others', demand: 'the number of tests grows by a fifth a year, so all can grow without a fight', costs: 'the rooms and machines are well filled, so nobody has to cut prices to spread fixed costs',
    loyalty: 'a name for results without mistakes, on which doctors rely', tie: 'a link to the files of the hospitals, which another laboratory would have to build anew', input: 'contracts with the few doctors who hold the licence',
    stepBuyers: 'win village doctors as clients, so that the two hospitals count for less', stepSuppliers: 'ask a second maker to have its fluid approved for the test', stepSubstitutes: 'offer advice on the values measured at home and tests that no small device can do',
  },
];

const four = (t: Trade): Part => ({
  ask: `(a) Judge four of the five forces for the ${t.many} in this case: new entrants, buyers, suppliers and substitutes. (4 marks)`,
  title: '(a) Four forces and their strength',
  points: [
    `**New entrants.** This force depends on the barriers to entry: the harder it is to begin, the weaker the threat. Here it is ${t.entry}.`,
    `**Buyers.** They are strong if they buy much, can change easily, or could make the goods themselves. Here they are ${t.buyers}.`,
    `**Suppliers.** They are strong if they are few, hard to replace, or do not need the trade. Here they are ${t.suppliers}.`,
    `**Substitutes.** They come from another trade, meet the same need and so limit the price. Here the threat is ${t.substitutes}.`,
  ],
  guide: ['New entrants: barriers named and force judged from the case', 'Buyers: source of their power named and judged from the case', 'Suppliers: source of their power named and judged from the case', 'Substitutes: same need from another trade, judged from the case'],
});

const rivalry = (t: Trade): Part => ({
  ask: `(b) The fifth force is rivalry. Explain three factors on which it depends, and say what they mean for ${t.name}. (3 marks)`,
  title: '(b) Rivalry among established firms',
  points: [
    `**Structure of the industry.** Many small firms, or a few large ones that depend on one another, can both lead to hard competition. Here ${t.structure}.`,
    `**State of demand.** In a growing market all firms can sell more, while in a still or shrinking one they fight for the same buyers. Here ${t.demand}.`,
    `**Fixed costs and barriers to exit.** Costs that run on push firms to fill their plants, and whoever cannot leave fights on. Here ${t.costs}.`,
  ],
  guide: ['Structure of the industry, applied to the case', 'State of demand, applied to the case', 'Fixed costs or barriers to exit, applied to the case'],
});

const barriers = (t: Trade): Part => ({
  ask: `(b) Explain three barriers to entry by which ${t.name} could protect itself against newcomers, with an example of each. (3 marks)`,
  title: '(b) Three barriers to entry',
  points: [
    `**Brand loyalty.** Buyers who prefer a known name are hard to win for a newcomer, who has to spend much on advertising. Example: ${t.loyalty}.`,
    `**Switching costs.** If a change costs customers money, time or trouble, they stay even if a newcomer offers a little more. Example: ${t.tie}.`,
    `**Absolute cost advantage.** Know-how, cheaper funds or the control of a scarce input keep the costs of the firm below those of any newcomer. Example: ${t.input}.`,
  ],
  guide: ['Brand loyalty, with an example for the firm', 'Switching costs, with an example for the firm', 'Absolute cost advantage or control of an input, with an example for the firm'],
});

const steps = (t: Trade): Part => ({
  ask: `(b) A firm need not accept the forces as they are. Suggest one step each for ${t.name} with regard to buyers, suppliers and substitutes. (3 marks)`,
  title: '(b) Three steps to weaken the forces',
  points: [
    `**Buyers.** Their power falls if the firm depends less on single buyers or offers something that they cannot easily compare. ${t.name} could ${t.stepBuyers}.`,
    `**Suppliers.** Their power falls if the firm finds other sources or becomes more important to them. ${t.name} could ${t.stepSuppliers}.`,
    `**Substitutes.** The threat falls if the product offers more for its price, or if the firm takes part in the new trade. ${t.name} could ${t.stepSubstitutes}.`,
  ],
  guide: ['Buyers: a step that lowers their power, with the reason', 'Suppliers: a step that lowers their power, with the reason', 'Substitutes: a step that lowers the threat, with the reason'],
});

export const forcesUnit = sceneUnit<Trade>('S07', 1, {
  title: 'The five forces in a trade',
  asks: 'Four forces judged from a case, then rivalry, barriers to entry, or steps against the forces',
  scenes: TRADES,
  opening: (t) => t.opening,
  first: four,
  seconds: [rivalry, barriers, steps],
  own: (t) => [t.entry, t.buyers, t.suppliers, t.substitutes],
  watch: [
    'Judge the force for the **whole trade**, not for one firm, and give a verdict: strong, weak or growing.',
    'A substitute comes from another trade. The same product from another maker belongs under rivalry.',
    'Do not only name the force. The mark needs the reason, taken from the case.',
  ],
});
