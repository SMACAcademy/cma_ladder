/** S04.d3: the four perspectives for one organisation; then the benefits of a scorecard, the way from the top down, or measures that lead and lag. */
import { OWN_FIGURES, sceneUnit, type Part } from './S01.kit';

interface Firm {
  name: string;
  opening: string;
  strategy: string;
  /** Aim and measure in each perspective. */
  money: [aim: string, measure: string];
  buyers: [aim: string, measure: string];
  work: [aim: string, measure: string];
  learn: [aim: string, measure: string];
  /** What goes wrong if only profit is watched. */
  narrow: string;
  /** One person at the bottom, the aim of the department above, and what this person does each day. */
  dept: string;
  daily: string;
}

const FIRMS: Firm[] = [
  {
    name: 'Kiran Clinics',
    opening: 'Kiran Clinics treats eyes in ten small towns. It wants to be the clinic that patients recommend to their neighbours. So far the board looks at the profit of each month only. Last year it saved on the training of nurses, and profit rose.',
    strategy: 'win patients by the recommendation of others',
    money: ['steady growth of income in each town', 'income of each clinic compared with last year'], buyers: ['patients who would send a neighbour', 'share of patients who say so when asked a month later'], work: ['operations without a second visit', 'second visits for each 100 operations'], learn: ['nurses who can test eyes on their own', 'share of nurses who have passed the test'],
    narrow: 'profit rose because training was cut, and patients will feel this later', dept: 'the nurses’ department watches how many patients understand how to use their drops', daily: 'a nurse lets each patient show once how the drops are used',
  },
  {
    name: 'Bhima Cycles',
    opening: 'Bhima Cycles makes bicycles for school children. Its strategy is to build the cycle that lasts for the whole of a child’s time at school. The managers get one report a month, on sales and profit. A cheaper chain has just raised the profit.',
    strategy: 'build the cycle that lasts longest',
    money: ['a higher margin through a good name', 'margin on each cycle'], buyers: ['families who buy a second cycle from the firm', 'share of buyers who have bought before'], work: ['frames without a fault', 'faults found in 1,000 frames'], learn: ['welders who master the new steel', 'number of welders with the certificate'],
    narrow: 'the cheaper chain has raised the profit, but such cycles will not last', dept: 'the welding shop watches how many frames need no second weld', daily: 'a welder checks each joint before the frame leaves the bench',
  },
  {
    name: 'Sharada Printers',
    opening: 'Sharada Printers prints exam papers for universities. It wants to be known as the printer that never loses a paper and is never late. The owner knows the bank balance to the rupee, but not how often a parcel was late.',
    strategy: 'be the printer that is never late and loses nothing',
    money: ['steady income from long contracts', 'share of income from contracts of three years or more'], buyers: ['universities that trust the firm', 'share of contracts that are renewed'], work: ['parcels that arrive complete and in time', 'parcels in 1,000 that were late or not complete'], learn: ['staff who know every rule of secrecy', 'share of staff who passed this year’s test on the rules'],
    narrow: 'the balance at the bank is known, but nobody sees that late parcels put contracts at risk', dept: 'the packing room watches how many parcels were counted twice', daily: 'a packer counts each parcel, and a second one signs for it',
  },
  {
    name: 'Manjira Foods',
    opening: 'Manjira Foods makes ready meals. Its strategy is to bring the taste of home cooking to people who live alone. The finance head reports turnover and cost each week. Nobody reports that three good cooks have left.',
    strategy: 'bring the taste of home to people who live alone',
    money: ['growing sales without price cuts', 'sales at the full price'], buyers: ['people who eat the meals each week', 'share of buyers who order again within ten days'], work: ['meals that reach the buyer fresh', 'hours from the kitchen to the door'], learn: ['cooks who stay and create new dishes', 'share of cooks who are still there after two years'],
    narrow: 'turnover looks fine, although three good cooks have left and the taste may suffer', dept: 'the kitchen watches how many dishes pass the tasting at first try', daily: 'a cook tastes each pot with a colleague before it is filled into boxes',
  },
  {
    name: 'Rewa Lifts',
    opening: 'Rewa Lifts repairs lifts in tall houses. Its strategy is to have each lift running again within three hours. The directors judge the branches by profit alone. One branch has cut its store of spare parts and is now first in the list.',
    strategy: 'have every lift running again within three hours',
    money: ['more income from yearly contracts', 'contract income for each fitter'], buyers: ['owners of houses who stay for years', 'share of contracts that are renewed'], work: ['repairs finished at the first visit', 'share of repairs done within three hours'], learn: ['fitters who know all common types of lift', 'types of lift that each fitter can repair'],
    narrow: 'the branch that cut its store is praised, although its repairs will soon take longer', dept: 'the store watches how often a part is missing', daily: 'a store worker refills each van in the evening by the list of the day',
  },
  {
    name: 'Tungabhadra Seeds',
    opening: 'Tungabhadra Seeds sells seed to small farmers. Its strategy is to win them by advice in the field and not by price. Each quarter the board sees sales in tonnes and in rupees. To save money, visits to farms were cut by half, and the profit of the quarter was the best ever.',
    strategy: 'win small farmers by advice in the field',
    money: ['profit that lasts beyond one season', 'profit for each district over three years'], buyers: ['farmers who come back each season', 'share of farmers who buy again next season'], work: ['advice that comes in time for sowing', 'share of farms visited before sowing'], learn: ['advisers who know soil and pests', 'days of field training for each adviser'],
    narrow: 'the best quarter ever was bought by halving the visits on which the strategy rests', dept: 'the advisers’ office watches how many farms were visited before sowing', daily: 'an adviser visits five farms and notes what each soil needs',
  },
];

const four = (f: Firm): Part => ({
  ask: `(a) Explain the four perspectives of the balanced scorecard by the question that each asks. Name one objective and one measure in each for ${f.name}. (4 marks)`,
  title: '(a) Four perspectives',
  points: [
    `**Financial.** How should we look to our owners? Objective: ${f.money[0]}. Measure: ${f.money[1]}.`,
    `**Customer.** How should we look to our customers, if we want to reach our vision? Objective: ${f.buyers[0]}. Measure: ${f.buyers[1]}.`,
    `**Internal process.** At which work must we excel to satisfy owners and customers? Objective: ${f.work[0]}. Measure: ${f.work[1]}.`,
    `**Learning and growth.** How do we keep the power to change and to improve? Objective: ${f.learn[0]}. Measure: ${f.learn[1]}.`,
  ],
  guide: ['Financial: question, objective and measure that fit', 'Customer: question, objective and measure that fit', 'Internal process: question, objective and measure that fit', 'Learning and growth: question, objective and measure that fit'],
});

const gains = (f: Firm): Part => ({
  ask: `(b) The board of ${f.name} asks: “Why do we need a scorecard if we know our profit?” Answer in three points. (3 marks)`,
  title: '(b) Why profit is not enough',
  points: [
    `**It balances money with position.** Profit shows the past and can be raised at the cost of the future. Here ${f.narrow}. The card puts financial and strategic objectives side by side.`,
    `**It turns the strategy into something that can be done.** The strategy here is to ${f.strategy}. The card says what this means in objectives, measures, targets and projects.`,
    '**It gives all the same picture.** Staff can see how their own work serves the strategy. The figures lead to talks about causes, and the board learns early whether its assumptions hold.',
  ],
  guide: ['Limit of profit alone, with the case, and balance with strategic objectives', 'Strategy translated into action, with the case', 'Communication, feedback and learning'],
});

const down = (f: Firm): Part => ({
  ask: `(b) The balanced scorecard follows a top-down approach. Explain this in three stages for ${f.name}, from the top to one person at work. (3 marks)`,
  title: '(b) From the top down',
  points: [
    `**It starts at the top.** Vision and mission come first, and the strategy follows from them. Here the strategy is to ${f.strategy}. Figures that happen to be at hand are not the starting point.`,
    `**Aims are passed to the departments.** Each of them gets lines that it can influence itself and that support the lines above. Here ${f.dept}.`,
    `**They end in daily work.** At each desk the strategy becomes a task for today. Here ${f.daily}. Such results are reported back upwards, so that the top can see whether the strategy works.`,
  ],
  guide: ['Start with vision, mission and strategy, with the case', 'Lines for a department that it can influence, with the case', 'Daily task of one person, with the case'],
});

const signs = (f: Firm): Part => ({
  ask: `(b) Distinguish measures that lead from measures that lag. Give one of each for ${f.name}, and say why a card needs both. (3 marks)`,
  title: '(b) Measures that lead and measures that lag',
  points: [
    `**A lag measure** shows a result after it has come about. It is certain, but it comes late. Example: ${f.money[1]}.`,
    `**A lead measure** shows something that drives later results, so that there is still time to act. Example: ${f.work[1]}.`,
    `**Both are needed.** Lead measures alone do not show whether the effort pays. Lag measures alone say too late that something went wrong. Here a worse figure for “${f.learn[1]}” would warn the board long before the money does.`,
  ],
  guide: ['Lag measure: result, known late, with an example', 'Lead measure: driver of later results, with an example', 'Why both are needed'],
});

export const viewsUnit = sceneUnit<Firm>('S04', 3, {
  title: 'Four perspectives and their purpose',
  asks: 'The four perspectives with an objective and a measure in each, then three points on the benefits, on the way from the top down or on measures that lead and lag',
  convention: OWN_FIGURES,
  scenes: FIRMS,
  opening: (f) => f.opening,
  first: four,
  seconds: [gains, down, signs],
  own: (f) => [f.money[1], f.buyers[1], f.work[1], f.learn[1]],
  watch: [
    'An objective says what is wanted, and a measure says what will be counted. Do not give the one for the other.',
    'Each measure must fit the strategy in the case. “Profit” or “satisfaction” alone would suit any firm.',
    'Training and staff belong to learning and growth, and faults or time at work to the internal process.',
  ],
});
