/** S06.d3: the factors of PESTEL explained with own examples for a trade, then the last two factors, or the way from the list to the strategy. */
import { sceneUnit, type Part } from './S01.kit';

interface Trade {
  name: string;
  opening: string;
  political: string;
  economic: string;
  social: string;
  technological: string;
  green: string;
  legal: string;
  /** The few factors that decide, a trend to follow, and one change that sets off another. */
  drivers: string;
  trend: string;
  chain: string;
}

const TRADES: Trade[] = [
  {
    name: 'Kaveri Clinics', opening: 'Kaveri Clinics wants to open twenty small hospitals in country towns. Its board knows the towns well, but it has never studied the wider environment of the country in an orderly way. A member proposes a PESTEL analysis.',
    political: 'a new state government may announce that it wants to work together with private hospitals', economic: 'higher incomes let more families pay for treatment, while dearer loans raise the cost of new buildings', social: 'a larger number of old people needs more care for hearts, eyes and joints', technological: 'a doctor in the city can now see a patient in a village on a screen',
    green: 'used needles and bandages are dangerous waste, and people near a clinic watch what becomes of them', legal: 'an Act may prescribe how many beds a nurse may look after, and a clinic that breaks it can lose its licence',
    drivers: 'the ageing of the population and the treatment of patients by screen', trend: 'how the share of people above sixty will grow in the next ten years', chain: 'an ageing population (social) can lead to public health insurance (political) and so to more paid treatment (economic)',
  },
  {
    name: 'Meghdoot Airways', opening: 'Meghdoot Airways flies between eight Indian cities and thinks of flights abroad. Its managers follow the price of fuel each day, but they have no complete picture of the forces around them. The chair asks for a PESTEL analysis.',
    political: 'a quarrel between two governments may close the sky over a country', economic: 'a weaker rupee makes fuel and leased planes dearer, as both are paid for in dollars', social: 'more families live spread over several countries and fly to see one another', technological: 'video calls replace some business trips, while lighter planes need less fuel',
    green: 'planes add to the warming of the air, and thicker winter fog cancels flights', legal: 'rules in force limit the hours that a pilot may fly, and a court may order payments for late flights',
    drivers: 'the price of fuel and the travel habits of families', trend: 'which share of business meetings will take place on a screen five years from now', chain: 'worry about the climate (environmental) can lead to a tax on flights (legal) and so to dearer tickets (economic)',
  },
  {
    name: 'Tulsi Dairy', opening: 'Tulsi Dairy collects milk from 4,000 farmers and plans a large plant for cheese and yoghurt. The plan rests on last year’s sales alone. An adviser says that the dairy should first look at the broad forces in its surroundings, under the headings of PESTEL.',
    political: 'the government may signal that it will let in cheese from abroad under a trade agreement', economic: 'rising incomes move families from plain milk to cheese, while inflation makes feed for cows dearer', social: 'young people eat pizza more often, and some of them give up milk altogether', technological: 'a new packet keeps yoghurt fresh for weeks without a refrigerator',
    green: 'long droughts leave less green feed, and dirty water from a dairy can spoil a stream', legal: 'food rules in force lay down what may be called cheese and what the label must show',
    drivers: 'the eating habits of young people and imports of cheese', trend: 'how fast the demand for cheese grows compared with that for plain milk', chain: 'a drought (environmental) can make feed dearer (economic) and move the government to help farmers (political)',
  },
  {
    name: 'Rang Garments', opening: 'Rang Garments sews shirts for shops in Europe and India. It has decided to double its works within five years. Before the money is borrowed, the bank wants to see a PESTEL analysis of the environment in which the larger works will have to live.',
    political: 'a change of government in a buying country may cool its ties with India', economic: 'slower growth in Europe cuts orders, while a weaker rupee makes Indian shirts cheaper for buyers there', social: 'office workers dress less formally and buy fewer ironed shirts', technological: 'a sewing robot can finish a whole shirt without a human hand',
    green: 'dyeing uses much water and can poison rivers, and mountains of old clothes grow each year', legal: 'labour laws fix hours and safety at work, and a buying country may forbid certain dyes by law',
    drivers: 'the growth of demand in Europe and the spread of sewing robots', trend: 'how the price of a sewing robot will fall in the years in which the new works must earn its cost', chain: 'poisoned rivers (environmental) can turn buyers against a brand (social) and lead to a ban on some dyes (legal)',
  },
  {
    name: 'Shikhar Homes', opening: 'Shikhar Homes builds flats for families in three cities. It buys land years before the first flat is sold, so a mistake about the future is costly. The new head of planning wants to begin each year with a PESTEL analysis.',
    political: 'a state election may bring in a party that favours cheap homes for workers', economic: 'higher interest rates make home loans dearer, and families put off buying', social: 'more people live alone and look for small flats close to their work', technological: 'walls can be cast in a factory and put together on the site within days',
    green: 'ground water runs low in some districts, and stronger rains flood streets built on old lakes', legal: 'building laws fix the height of a house, and a regulator can punish a builder who hands over late',
    drivers: 'the interest on home loans and the size of families', trend: 'how the number of people who live alone will change until the flats are ready', chain: 'floods (environmental) can lead to stricter building rules (legal) and so to dearer flats (economic)',
  },
];

const four = (t: Trade): Part => ({
  ask: `(a) Explain the political, economic, social and technological factors of PESTEL. Give an example of your own of how each may affect ${t.name}. (4 marks)`,
  title: '(a) Four factors of PESTEL',
  points: [
    `**Political factors.** They come from those who govern: how stable a government is, how it feels about business, and its ties with other countries. For example, ${t.political}.`,
    `**Economic factors.** They are growth, incomes, inflation, interest rates and exchange rates. They decide what buyers can spend and what funds cost. For example, ${t.economic}.`,
    `**Social factors.** They concern the number and age of people, their habits, beliefs and ways of life. For example, ${t.social}.`,
    `**Technological factors.** They are inventions, new materials and new methods. They can create goods and make old ones worthless. For example, ${t.technological}.`,
  ],
  guide: ['Political factors: those who govern, with a fitting example', 'Economic factors: growth, prices, interest, exchange rates, with a fitting example', 'Social factors: people and their ways of life, with a fitting example', 'Technological factors: inventions and methods, with a fitting example'],
});

const last = (t: Trade): Part => ({
  ask: `(b) Explain the other two factors in the same way, and say what ${t.name} should do with the finished list. (3 marks)`,
  title: '(b) The last two factors, and the use of the list',
  points: [
    `**Environmental factors.** The word is used in its narrow, green sense: climate, pollution, waste and natural resources. For example, ${t.green}.`,
    `**Legal factors.** They are Acts and rules in force and the decisions of courts and regulators. Unlike a plan of a government, they can be enforced. For example, ${t.legal}.`,
    `**Use of the list.** The firm picks out the few key drivers of change that may decide about success or failure. Here they could be ${t.drivers}. For these it thinks through more than one future.`,
  ],
  guide: ['Environmental factors: green issues, with a fitting example', 'Legal factors: rules in force, with a fitting example', 'Key drivers are picked from the list and used for scenarios'],
});

const good = (t: Trade): Part => ({
  ask: `(b) “Six headings, thirty entries, and our PESTEL analysis is complete.” Give ${t.name} three rules that turn such a list into a help for its strategy. (3 marks)`,
  title: '(b) Three rules for a useful PESTEL analysis',
  points: [
    `**Find the key drivers.** Most entries have little effect. The firm should pick out the few with a high impact on its success, for example ${t.drivers}.`,
    `**Look ahead.** A strategy is made for years to come, so the change of a factor counts more than its state today. The firm could ask ${t.trend}.`,
    `**Follow the links, and draw conclusions.** Factors act on one another. For example, ${t.chain}. At the end the firm must say what each main change means for it: an opportunity or a threat.`,
  ],
  guide: ['Few key drivers in place of a long list, with an example', 'Trend and future in place of the present state, with an example', 'Links between factors, and the meaning for the firm'],
});

export const pestelUnit = sceneUnit<Trade>('S06', 3, {
  title: 'The factors of PESTEL with own examples',
  asks: 'Four factors explained with examples for a trade, then the last two factors and the use of the list, or three rules for a useful analysis',
  scenes: TRADES,
  opening: (t) => t.opening,
  first: four,
  seconds: [last, good],
  own: (t) => [t.political, t.economic, t.social, t.technological],
  watch: [
    'Your examples may differ from ours. Each must come from **outside** the firm and must touch this trade.',
    'Say what the heading covers before you give the example. An example alone does not explain a factor.',
    'Announcements and attitudes of a government are political. Acts, rules and court rulings are legal.',
  ],
});
