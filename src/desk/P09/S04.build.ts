/** S04.d1: a scorecard is built for a firm: the four steps, then the map, a full line, or the two kinds of objectives. */
import { OWN_FIGURES, sceneUnit, type Part } from './S01.kit';

interface Firm {
  name: string;
  opening: string;
  vision: string;
  strategy: string;
  /** One aim for each perspective, from learning up to the owners. */
  learn: string;
  process: string;
  customer: string;
  money: string;
  /** A full line. */
  lineAim: string;
  measure: string;
  target: string;
  project: string;
  /** A measure that would fit another strategy, and why not this one. */
  misfit: string;
  misWhy: string;
  /** The financial and the strategic aim in the case, and how one can harm the other. */
  fin: string;
  strat: string;
  harm: string;
}

const FIRMS: Firm[] = [
  {
    name: 'Arjun Courier', opening: 'Arjun Courier carries medicines between hospitals. It does not want to be the cheapest courier but the one that is never late. The owner has two aims for the coming year: a margin of 10%, and to win more hospitals than any rival. An adviser suggests a balanced scorecard, and the owner asks how to build it.',
    vision: 'no patient shall wait for a medicine that is on the road', strategy: 'win by being never late', learn: 'drivers know each hospital and its gates', process: 'vans leave the depot on the minute', customer: 'hospitals trust the promised time', money: 'income per tour grows',
    lineAim: 'vans leave on the minute', measure: 'share of vans that leave within two minutes of the plan', target: '95% by the end of March, if it is 80% today', project: 'packing the vans on the evening before',
    misfit: 'litres of fuel per 100 kilometres', misWhy: 'it would lead drivers to save fuel, although hospitals pay for punctual delivery', fin: 'a margin of 10%', strat: 'winning more hospitals than any rival', harm: 'the margin could be reached by cutting the reserve van, and then deliveries would be late',
  },
  {
    name: 'Bina Bakes', opening: 'Bina Bakes sells bread in eight shops. Supermarkets are cheaper. Bina Bakes wants to be the baker with the freshest bread in town. Its aims for the year are a cash surplus of ₹ 20 lakh and the first place in the yearly vote of the town’s newspaper. The head baker has heard of the balanced scorecard and asks how it is made.',
    vision: 'nobody in our town shall have to eat yesterday’s bread', strategy: 'win by freshness and not by price', learn: 'every baker masters the small ovens in the shops', process: 'bread comes out of the oven every two hours', customer: 'families come daily, as the bread is warm', money: 'sales per shop rise',
    lineAim: 'bread is sold warm', measure: 'hours between oven and sale', target: 'two hours on average by the end of June, if it is five today', project: 'small ovens in all eight shops',
    misfit: 'loaves baked in one batch', misWhy: 'large batches are cheap, but the bread lies on the shelf and gets old', fin: 'a cash surplus of ₹ 20 lakh', strat: 'the first place in the vote of the town’s newspaper', harm: 'the surplus could be reached by baking once a day, and then the bread would no longer be fresh',
  },
  {
    name: 'Chitra Airlines', opening: 'Chitra Airlines flies between small towns and wants to offer the lowest fares. It aims at earnings of ₹ 6 per share and at having flights from more small towns than any other airline. So far each department measures what it likes. The new head wants one balanced scorecard for all and asks for a plan.',
    vision: 'everyone in the small towns can afford to fly', strategy: 'win by the lowest cost for each seat', learn: 'crews can help with loading as well', process: 'planes are back in the air within 25 minutes', customer: 'people who used to take the bus now fly', money: 'cost per seat falls and profit rises',
    lineAim: 'planes are back in the air quickly', measure: 'minutes that a plane stands between two flights', target: '25 minutes by next January, if it is 45 today', project: 'training crews to load luggage',
    misfit: 'number of warm dishes on the menu', misWhy: 'warm dishes cost money and time, and passengers here pay for a cheap seat', fin: 'earnings of ₹ 6 per share', strat: 'flights from more small towns than any rival', harm: 'earnings could be raised by dropping the smallest towns, and then the lead would be lost',
  },
  {
    name: 'Dhara Tools', opening: 'Dhara Tools makes drills. Cheap drills from abroad press on the price. The firm wants to be first with new ideas. The board has set a return on capital of 14% and wants to bring out new tools a year before others. A young engineer proposes a balanced scorecard, and the board asks how one goes about it.',
    vision: 'each hard job on a building site shall become an easy one', strategy: 'win by being first with new tools', learn: 'engineers work on building sites for one week a year', process: 'a new idea becomes a finished tool in nine months', customer: 'builders ask for our newest tool by name', money: 'margin on new tools stays high',
    lineAim: 'new tools come out sooner', measure: 'months from the first sketch to the first sale', target: '9 months by the end of next year, if it is 16 today', project: 'one team for each new tool, from sketch to sale',
    misfit: 'drills made per worker and hour', misWhy: 'it rewards more of the old drills, while the firm lives on new ones', fin: 'a return on capital of 14%', strat: 'new tools a year before others', harm: 'the return could be raised at once by closing the laboratory, and then new tools would stop',
  },
  {
    name: 'Esha Hotels', opening: 'Esha Hotels owns five small hotels and wants to win guests by personal service. Two large chains have opened next door and offer lower prices. The aims for the year are a profit of ₹ 1.5 crore and the best name for service in the region. The family that owns the hotels wants to use a balanced scorecard and asks for the way to it.',
    vision: 'whoever stays with us shall feel like a friend of the house', strategy: 'win by personal service', learn: 'staff stay for years and may decide on small matters alone', process: 'every wish is met or answered within ten minutes', customer: 'guests come again and bring friends', money: 'rooms are full at a good price',
    lineAim: 'guests come again', measure: 'share of guests who have stayed with us before', target: '45% by the end of the season, if it is 30% today', project: 'a card for each guest with wishes and habits',
    misfit: 'rooms cleaned per hour', misWhy: 'it rewards haste, while guests here pay for attention', fin: 'a profit of ₹ 1.5 crore', strat: 'the best name for service in the region', harm: 'the profit could be reached by cutting staff, and then the service would suffer',
  },
  {
    name: 'the Falgu Training Trust', opening: 'The Falgu Training Trust teaches trades to young people without a school certificate. It lives on gifts and fees. It wants its pupils to find lasting work, and not merely to finish a course. Its aims for the year are cash for four months in reserve and to be the first choice of local employers. The trustees ask how a balanced scorecard is built for a body like theirs.',
    vision: 'no young person in our district shall be without a trade', strategy: 'teach what local employers need', learn: 'teachers work in a local firm for two weeks a year', process: 'each course is planned together with employers', customer: 'pupils find work and stay in it', money: 'gifts and fees cover the cost and a small reserve',
    lineAim: 'pupils find lasting work', measure: 'share of leavers who are in work after two years', target: '80% within three years, if it is 55% today', project: 'a mentor for each leaver during the first year of work',
    misfit: 'number of certificates printed', misWhy: 'a certificate is not yet work, and the number could be raised by easier tests', fin: 'cash for four months in reserve', strat: 'being the first choice of local employers', harm: 'the reserve could be built up by larger classes, and then pupils would learn less',
  },
];

const steps = (f: Firm): Part => ({
  ask: `(a) Explain the four steps in building a balanced scorecard, and carry each of them out for ${f.name}. (4 marks)`,
  title: '(a) Four steps to the scorecard',
  points: [
    `**Settle the strategic intent.** Vision and mission come first, as all the rest is derived from them. For example: ${f.vision}.`,
    `**Design the card.** The strategy is chosen, and with it what will be watched in the financial, customer, internal process and learning perspectives. Here the strategy is to ${f.strategy}.`,
    `**Map the strategy.** Activities are derived from the strategy and linked by cause and effect. For example: ${f.learn}; so ${f.process}; so ${f.customer}.`,
    `**Fix the metrics.** Exact measures and levels come last. For example: ${f.measure}. Target: ${f.target}.`,
  ],
  guide: ['Strategic intent, with a vision for the case', 'Design: strategy and the four perspectives, with the case', 'Mapping: linked activities, with the case', 'Metrics: exact measure and target, with the case'],
});

const map = (f: Firm): Part => ({
  ask: '(b) What is a strategy map? Describe one for this case, with one aim in each perspective, and explain how to read its arrows. (3 marks)',
  title: '(b) The strategy map',
  points: [
    '**Meaning.** A strategy map is a picture of the aims of an organisation. It links the four perspectives by arrows of cause and effect, so that everyone can see how their own work serves the strategy.',
    `**The map here.** Learning and growth: ${f.learn}. Internal process: ${f.process}. Customer: ${f.customer}. Financial: ${f.money}.`,
    `**Reading the arrows.** Each arrow says “if this gets better, then that will too”. It is an assumption and must be tested. If the work improves and those who are served do not react, the arrow between the two was wrong, and another cause must be sought.`,
  ],
  guide: ['Meaning: picture of aims linked by cause and effect', 'One aim in each perspective that forms a chain', 'Arrows as assumptions that have to be tested'],
});

const line = (f: Firm): Part => ({
  ask: `(b) Write one full line of the card for this case and explain its parts. Then say why “${f.misfit}” would not suit this strategy, and to whom the line should be passed down. (3 marks)`,
  title: '(b) One line of the card',
  points: [
    `**A full line** has an objective, a measure, a target and an initiative. Objective: ${f.lineAim}. Measure: ${f.measure}. Target: ${f.target}. Initiative: ${f.project}.`,
    `**The measure must fit the strategy.** “${f.misfit.charAt(0).toUpperCase()}${f.misfit.slice(1)}” does not fit here, because ${f.misWhy}.`,
    '**Passing it down.** The line belongs on the card of those who can influence it by their own work. They should help to set it, see the figures often, and talk about causes and next steps.',
  ],
  guide: ['Objective, measure, target and initiative that belong together', 'Why the other measure does not fit the strategy', 'Line given to those who can influence it, with regular talks'],
});

const kinds = (f: Firm): Part => ({
  ask: `(b) Distinguish financial from strategic objectives by the two aims of ${f.name}, and explain why they must be balanced. (3 marks)`,
  title: '(b) Financial and strategic objectives',
  points: [
    `**Financial objective.** It names a result in money that the management wants to reach. Here it is ${f.fin}. Without enough money no organisation can survive.`,
    `**Strategic objective.** It names a stronger place among others and better prospects. Here it is ${f.strat}. It is an early sign of how the money side will develop.`,
    `**Balance.** If only the money of this year counts, the future may be damaged. Here ${f.harm}. If only the position counts, cash may run out. The scorecard puts both on one page.`,
  ],
  guide: ['Financial objective, with the case and its importance', 'Strategic objective, with the case and its importance', 'Balance: harm if one stands alone, with the case'],
});

export const buildUnit = sceneUnit<Firm>('S04', 1, {
  title: 'Building a balanced scorecard',
  asks: 'The four steps carried out for an organisation, then three points on the strategy map, on one full line or on financial and strategic objectives',
  convention: OWN_FIGURES,
  scenes: FIRMS,
  opening: (f) => f.opening,
  first: steps,
  seconds: [map, line, kinds],
  own: (f) => [f.vision, f.strategy, f.process, f.measure],
  watch: [
    'Do not begin with the figures. Marks are given for the order: intent, design, map, metrics.',
    'Your own aims and measures are welcome if they fit the strategy in the case.',
    'A target without a date, or a measure without a rule for counting, is only half a metric.',
  ],
});
