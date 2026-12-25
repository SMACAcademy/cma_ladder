/** S08.d3: the four middle steps of a SWOTC analysis carried out for a firm, then the steps before and after them, or the limits of the tool itself. */
import { OWN_FIGURES, sceneUnit, type Part } from './S01.kit';

interface Firm {
  name: string;
  opening: string;
  /** What the firm does with each cell, as clauses after "could". */
  build: string;
  reduce: string;
  use: string;
  guard: string;
  aim: string;
  group: string;
  advice: string;
  /** Limits: a point that is both, a reason that the chart does not give, a strength that is still to be built. */
  both: string;
  reason: string;
  fresh: string;
}

const FIRMS: Firm[] = [
  {
    name: 'Tarang Radios', opening: 'Tarang Radios wants to grow. Its SWOTC chart holds four main points. Its repair teams are the quickest in the trade. Its radios look old-fashioned. More and more villages want their own small radio station. Phones play music for nothing.',
    build: 'print the promise of a repair within a day on every radio and train more teams', reduce: 'hire a young designer and give the radios a new look within a year', use: 'offer villages a complete small station with a transmitter, radios and repairs', guard: 'build radios that work for a month on one battery, where phones are soon empty',
    aim: 'to equip 200 village stations within three years', group: 'repairers, designers, sellers and two village teachers', advice: 'to offer village stations with a promise of quick repair, and to leave cheap music radios to others',
    both: 'the phone takes listeners away from radios, but it can also carry the programme of a village station', reason: 'its repair teams are quick, but not whether this comes from training, pay or a good store of parts', fresh: 'learn to make programmes, which no department can do today but which every new station needs',
  },
  {
    name: 'Parvat Shoes', opening: 'Parvat Shoes makes boots in the hills and wants to earn more. Its SWOTC chart holds four main points. Its soles last twice as long as those of others. It sells through a single dealer. Many young people have begun to walk in the mountains. Cheap boots from abroad fill the markets.',
    build: 'use the long-lasting sole in every model and show it in tests that buyers can watch', reduce: 'win ten more dealers and open a page on the internet', use: 'make a light boot for young walkers and lend pairs at the start of the trails', guard: 'offer new soles for old boots, which makers from abroad cannot do from far away',
    aim: 'to double the sales of walking boots in four years', group: 'shoemakers, the dealer, a mountain guide and the bookkeeper', advice: 'to sell a lasting boot to walkers through several channels, and not to fight for the cheapest market',
    both: 'more walkers bring buyers, but they also draw large sports brands into the hills', reason: 'its soles last long, but not whether the rubber, the glue or the hands of the shoemakers are the cause', fresh: 'learn to sell on the internet, which it cannot do today but which reaches walkers in every city',
  },
  {
    name: 'Annapurna Mess', opening: 'Annapurna Mess cooks lunches for office workers and wants to become larger. Its SWOTC chart holds four main points. Guests love its home-style food. Its kitchen is too small. A new business park for 6,000 people opens next year. The price of cooking gas goes up each quarter.',
    build: 'keep its recipes, name the cooks on the menu and let new cooks learn beside the old ones', reduce: 'rent a second kitchen and move the cutting of vegetables there', use: 'sign a contract with the business park before it opens', guard: 'cook with steam from a solar roof, so that dearer gas does less harm',
    aim: 'to serve 2,000 lunches a day within two years', group: 'cooks, carriers, the cashier and a few regular guests', advice: 'to rent the second kitchen now and to win the business park with home-style food',
    both: 'the business park brings guests, but it may also bring a large canteen company next door', reason: 'guests love the food, but not whether it is the taste, the price or the friendly service that brings them back', fresh: 'learn to plan meals for people with an illness, which it does not offer today but which many companies ask for',
  },
  {
    name: 'Safar Coaches', opening: 'Safar Coaches runs night buses and wants to be safe in ten years’ time. Its SWOTC chart holds four main points. It has not had an accident in twelve years. Its ticket office works with paper only. Women who travel alone look for a coach that they can trust. A new railway line will take passengers from two of its routes.',
    build: 'make safety its promise, with two drivers on each trip and an open report each year', reduce: 'sell tickets by phone and teach the clerks how to use the new system', use: 'offer seats for women with a guard on board and a stop at a lit station', guard: 'move coaches from the two routes to towns that the railway does not reach',
    aim: 'to fill four seats out of five on all routes within three years', group: 'drivers, clerks, mechanics and some passengers', advice: 'to become the safest coach line for women who travel alone, on routes without a railway',
    both: 'the railway takes passengers away, but it also brings travellers who need a coach for the last part of the way', reason: 'it has had no accident, but not whether good drivers, careful mechanics or short hours are the reason', fresh: 'learn to run small electric buses, which it has never done but which new towns will ask for',
  },
  {
    name: 'Kusum Gardens', opening: 'Kusum Gardens grows roses for temples and hotels and wants a steadier income. Its SWOTC chart holds four main points. Its roses keep fresh for nine days, and those of others for five. It has no cold store. Families in the city now order flowers for every feast. Water becomes scarcer each summer.',
    build: 'print the promise of nine fresh days on every bunch', reduce: 'share a cold store with a fruit dealer nearby', use: 'let families order flowers a week before each feast and bring them to the door', guard: 'lay drip pipes and collect the rain of the monsoon in a pond',
    aim: 'to earn half of its income from regular orders within two years', group: 'gardeners, drivers, the person who takes orders and a hotel guest', advice: 'to sell long-lasting roses to families by regular order, and to secure its water first',
    both: 'scarce water harms the gardens, but it also drives careless growers out of the market', reason: 'its roses keep fresh for nine days, but not whether the plant, the soil or the hour of cutting is the cause', fresh: 'learn to press oil from roses, which it cannot do today but for which makers of perfume would pay',
  },
];

const middle = (f: Firm): Part => ({
  ask: `(a) The four cells of the chart are filled. Explain the four steps by which ${f.name} should now deal with them, and suggest an action for each. (4 marks)`,
  title: '(a) Four steps from the cells to action',
  points: [
    `**Build on the strengths.** What the firm does better than others should be protected and made as large as possible. ${f.name} could ${f.build}.`,
    `**Reduce the weaknesses.** A weakness lies inside the firm, so the firm can work on it by its own decision. ${f.name} could ${f.reduce}.`,
    `**Use the opportunities.** A change outside helps only the firm that acts on it in time. ${f.name} could ${f.use}.`,
    `**Guard against the threats.** The firm cannot stop the change outside, but it can limit the harm. ${f.name} could ${f.guard}.`,
  ],
  guide: ['Strengths are built up and used, with an action', 'Weaknesses are reduced, with an action', 'Opportunities are used, with an action', 'Protection against threats, with an action'],
});

const frame = (f: Firm): Part => ({
  ask: `(b) Two steps come before these four and one comes after them. Explain the three steps for ${f.name}. (3 marks)`,
  title: '(b) The steps before and after',
  points: [
    `**Set the objective.** The analysis needs an aim for the firm or its unit, since only the aim shows what helps and what harms. Here it could be ${f.aim}.`,
    `**Identify the points.** A group collects strengths, weaknesses, opportunities and threats, for example by brainstorming in a workshop, and picks out what matters. Here it could consist of ${f.group}.`,
    `**Recommend strategies.** The ideas are compared with the objective and joined to a plan that makes the firm more competitive. Here the advice could be ${f.advice}.`,
  ],
  guide: ['Objective first, with an example', 'Points identified by a group and weighed, with an example', 'Strategies recommended at the end, with an example'],
});

const limits = (f: Firm): Part => ({
  ask: `(b) Even a careful SWOTC chart has limits. Explain three limits of the tool itself, with examples from ${f.name}. (3 marks)`,
  title: '(b) Three limits of the tool itself',
  points: [
    `**Opportunity and threat are not always apart.** One change can be both, but the chart asks for one cell. Here ${f.both}.`,
    `**It does not give the reasons.** The chart is simple, while the truth behind a point may be complex. Here it says that ${f.reason}. The value chain or a study of core competences must find out.`,
    `**It looks at the strengths of today.** Firms search for chances that fit what they can do already and forget to build new strengths. ${f.name} could ${f.fresh}.`,
  ],
  guide: ['One change can be opportunity and threat, with an example', 'Simple picture without reasons, deeper tools needed, with an example', 'Present strengths are matched, new ones are not built, with an example'],
});

export const stepsUnit = sceneUnit<Firm>('S08', 3, {
  title: 'The steps of a SWOTC analysis',
  asks: 'Four steps from the filled cells to action, then the steps before and after them, or three limits of the tool',
  scenes: FIRMS,
  opening: (f) => f.opening,
  first: middle,
  seconds: [frame, limits],
  own: (f) => [f.build, f.reduce, f.use, f.guard],
  watch: [
    'Your actions may differ from ours. Each must be something that the firm **does**, and it must deal with the point of the case.',
    'A list of seven steps without the case earns half. Name the step, give the reason, apply it.',
    'A long or vague chart is a mistake of its writer. A limit of the tool stays even if the writer is careful.',
  ],
  convention: OWN_FIGURES,
});
