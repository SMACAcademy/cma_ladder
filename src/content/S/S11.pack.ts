/**
 * S11 Strategies for each function of the business: the topic pack. How a chosen strategy is carried into production,
 * supply chain, marketing and staff, and why the four must pull in one direction.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './S01.kit';

const T = 'S11';

const concepts: Concept[] = [
  { id: 'c1', title: 'From strategy to function', oneLiner: 'Formulating chooses the way; implementing carries it into every department, and all departments must fit.', links: ['c2', 'c4', 'c5', 'c6'] },
  { id: 'c2', title: 'Production strategy', oneLiner: 'Capacity, place, layout, technology and own stages of making; volume and variety decide what fits.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Ways of producing', oneLiner: 'Mass production, continuous improvement, modules and customisation each suit a different aim.', links: ['c2', 'c6'] },
  { id: 'c4', title: 'Supply chain strategy', oneLiner: 'Goods flow from supplier to user with little stock; just-in-time saves money and gives up the buffer.', links: ['c1', 'c3'] },
  { id: 'c5', title: 'Marketing and loyal customers', oneLiner: 'Winning a customer costs money once; every further year of loyalty spreads that cost.', links: ['c1', 'c4'] },
  { id: 'c6', title: 'Productive employees', oneLiner: 'Hire people who fit, train them, trust teams, and pay for what the strategy needs.', links: ['c1', 'c7'] },
  { id: 'c7', title: 'Who manages people', oneLiner: 'Line managers lead daily; the HR department serves, rules, advises or drives change.', links: ['c6'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Surya Lunch wants to win offices by one promise: “Hot food in 20 minutes.” Which step in its supply chain fits this promise?',
    hints: ['What does the promise depend on: distance, variety or price?'],
    working: 'The promise is about time. Time is lost on the way, so the kitchens must be near.',
    explanation: 'Small kitchens close to the offices make 20 minutes possible.',
    choices: [
      ['One huge kitchen far outside, as land is cheap there', 'Chose the lowest cost.', 'The rice is cheaper there, but the way is too long.', 'key'],
      'Small kitchens close to the office districts',
      ['A menu with 200 dishes, all cooked after ordering', 'Chose variety.', 'Cooking so many dishes to order takes more time.'],
      ['One delivery a week with food for five days', 'Chose few trips.', 'The food would be neither hot nor quick.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Winning a customer costs Surya Lunch ₹ 900. Each customer brings a profit of ₹ 600 a year before this cost. Out of 100 customers, 50 leave every year. What does one customer bring over the whole stay?',
    conventions: ['Average stay in years = 1 ÷ yearly defection rate.', 'Interest is left out.'],
    hints: ['How many years does a customer stay on average?'],
    working: 'Stay = 1 ÷ 50% = 2 years. 2 × ₹ 600 − ₹ 900 = ₹ 300.',
    explanation: 'Two years bring ₹ 1,200. The cost of winning, ₹ 900, is taken off once.',
    choices: [
      ['₹ 1,200', 'Forgot the cost of winning.', '₹ 900 were spent before the first lunch was sold.', 'key'],
      ['A loss of ₹ 300', 'Reckoned with one year only.', 'With half of them leaving each year, the average stay is two years.'],
      '₹ 300',
      ['A loss of ₹ 600', 'Took off the cost of winning in both years.', 'It is paid once.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The plan is ready. Who does what on Monday?**',
      'A strategy on paper feeds nobody. It comes to life in departments: in the works, in the store, in the shop and in the training room. Two halves belong together.',
      '',
      '- **Formulating** the strategy: a few people choose the way. They need analysis and intuition. The question is: is this the right aim? (effectiveness)',
      '- **Implementing** the strategy: many people carry it out. They need motivation and leadership. The question is: do we get there without waste? (efficiency)',
      '',
      'A **functional strategy** says how one department helps the business to win. The four most important ones are production, supply chain, marketing and human resources (HR). The golden rule: **they must fit the business strategy, and they must fit one another**.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: Surya Lunch and Meru Lunch',
    md: 'Both cook lunches for offices. Surya wants to be the **quickest**, Meru the **cheapest**. The same four departments now need quite different strategies. Neither column is better. But whoever mixes them, say, cheap staff with a promise of speed, will fail at both.',
    table: {
      caption: 'Two strategies, four functions',
      head: ['Function', 'Surya: quickest', 'Meru: cheapest'],
      rows: [
        ['Production', 'Few dishes, half prepared, small kitchens', 'One large kitchen that runs all day'],
        ['Supply chain', 'Kitchens near the offices, small safety stocks', 'Full loads, few deliveries, long planning'],
        ['Marketing', 'Offices with short breaks; promise of time', 'Large firms with fixed orders; low price'],
        ['Human resources', 'Riders who know the town; bonus for punctual teams', 'Trained cooks for large pans; bonus for little waste'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Production strategy: how, where and how much to make**',
      'It settles capacity, location, layout, technology, the design of work, and how many stages of making a firm keeps in its own hands (**vertical integration**). Such choices bind a firm for years.',
      '',
      'The **life of a product** shapes the choice. At first, sales are small and the design keeps changing, so the works must be **flexible**. When the product has become standard and sells in huge numbers, **efficiency** counts, and a line built for this one product pays.',
      '',
      '**Supply chain strategy: let goods flow**',
      'It covers the whole way: from the supplier through the works to the user. Materials and transport are often the largest part of all cost, so a small saving in percent weighs a lot.',
      '',
      '**Just-in-time** lets parts arrive when they are needed. Stock turns over faster, and less money and room are tied up. The price: there is **no buffer** if a supplier is on strike or demand leaps. Two suppliers for each important part, or a small stock of the critical ones, soften this risk.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Four ways of producing',
      head: ['Way', 'How it works', 'Strength', 'Weak point'],
      rows: [
        ['Traditional mass production', 'One product, long runs, narrow tasks, thinking left to managers', 'Low cost of a unit', 'Quality suffers; hard to change'],
        ['Continuous improvement (approach of W. Edwards Deming)', 'Teams from several departments look for better ways every week; the manager is a coach', 'Low cost and good quality', 'Needs time and trust'],
        ['Modular manufacturing', 'Ready subassemblies arrive and are quickly joined', 'Quick assembly', 'Depends on suppliers'],
        ['Customisation', 'Fitted to one buyer or a small group', 'Buyers pay for the fit', 'Costs more for each unit'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Why loyal customers lower the cost',
    steps: [
      { title: 'Winning costs money once', md: 'Advertising, a new account and an opening gift are paid before the first profit comes in.' },
      { title: 'Staying spreads this cost', md: 'The **defection rate** (or churn rate) is the share of customers who go over to rivals in a year. At 50% a customer stays 2 years on average, at 20% 5 years: 1 ÷ rate.' },
      { title: 'Loyal customers bring others', md: 'They praise the firm for nothing, and friends believe them.' },
      { title: 'So ask those who left', md: 'Find out who has left and why, and change what drove them away.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Human resource strategy: four ways to productive staff**',
      '- **Hire** people whose attitude fits the strategy. Skills can be taught more easily than warmth or care.',
      '- **Train** them, so that they work faster, better and on more complex tasks.',
      '- **Self-managing teams** of about 5 to 15 people plan their own work, rotate through all tasks and need no overseer. This makes the hierarchy flatter. But they need training, time and flexible machines.',
      '- **Pay for performance**, and first ask: which performance? Personal bonuses make rivals of colleagues. A team bonus makes helping pay.',
      '',
      '**Who does it?** Mostly the **line managers**, who see their people daily. They may lack time and knowledge for it, so the HR department can help in four roles: it **serves** (recruits, arranges courses), **regulates** (sets rules), **advises**, or acts as **agent of change**. Not all four go together easily: who trusts an adviser who also checks the rules?',
      '',
      'Next to the **harder** issues (audits of skills, appraisals, pay systems, recruiting) stand the **softer** ones: habits, trust, culture. Systems alone do not change them.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why can a department do well and still harm the firm?**',
      'Buying orders a shipload because it is cheaper by the kilo. The works makes huge lots because changeovers cost time. Dispatch waits until the lorry is full. Each one saves, and yet goods lie idle for weeks between the three. The cost of waiting shows up in no department.',
      '',
      'That is why a functional strategy is not asked “Is it good for the department?” but “Does it help the business to win what it wants to win?”',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Functional strategy', 'The way in which one department helps the business to compete.', 'Kitchens near the offices for a promise of quick lunches.', 'Judging it by the saving of the department alone.'),
  card('c1', 'Formulating and implementing a strategy', 'Formulating: few people choose; effectiveness, analysis. Implementing: many people act; efficiency, leadership.', 'Choosing hotels as buyers; then training sellers for hotels.', 'Thinking that the work is over when the plan is written.'),
  card('c1', 'Fit between functions', 'Production, supply, marketing and staff strategies must support one business strategy and one another.', 'A promise of made-to-measure goods needs a flexible works.', 'Selling variety with a line that makes one model.'),
  card('c2', 'What production strategy settles', 'Capacity, location, layout, design of work, technology and vertical integration.', 'Two small kilns near the markets instead of one large one.', 'Thinking that it is only about machines.'),
  card('c2', 'Vertical integration', 'Taking earlier or later stages of making or selling into one’s own hands.', 'A bakery mills its own flour.', 'Mixing it up with a wider range of goods.'),
  card('c2', 'Product life and production', 'New and uncertain: flexible works. Standard and in great demand: efficient, dedicated line.', 'First 200 lamps by hand, later a line for two lakh.', 'Building a dedicated line for a product that still changes.'),
  card('c3', 'Mass production and continuous improvement', 'Mass production leaves thinking to managers. Continuous improvement relies on the ideas of those who do the work.', '340 small proposals in a year halve the faults.', 'Taking continuous improvement for one great leap.'),
  card('c3', 'Modular manufacturing', 'Ready subassemblies reach the line and are quickly put together.', 'Complete doors and seats for a car.', 'Thinking that each worker builds the whole product from single parts.'),
  card('c4', 'Supply chain management', 'Steering the flow of materials and goods from suppliers through the works to the user.', 'Lorries bring rubber in and take tyres out.', 'Seeing only the store or only transport.'),
  card('c4', 'Just-in-time: gain and price', 'Gain: less stock, less money and room tied up. Price: no buffer if a delivery fails or demand leaps.', 'A strike at the only supplier stops the line.', 'Applying it where a lack would be grave.'),
  card('c5', 'Defection rate', 'Customers lost to rivals in a year as a percentage of those at the beginning.', '300 of 2,000 leave: 15%.', 'Taking the net change, which new customers hide.'),
  card('c5', 'Average stay of a customer', '1 ÷ yearly defection rate.', '25% leave each year: 4 years.', 'Taking off the cost of winning in every year instead of once.'),
  card('c5', 'Why loyalty lowers cost', 'The cost of winning is spread over more sales, and loyal customers bring others.', '₹ 900 over 5 years instead of 2.', 'Spending all on new customers while old ones walk away.'),
  card('c6', 'Four ways to productive staff', 'Hiring that fits, training, self-managing teams, pay for performance.', 'A friendly beginner is hired and trained.', 'Using pay alone.'),
  card('c6', 'Self-managing team', 'About 5 to 15 people who plan and share out their own work and know all tasks.', 'Nine people build a whole pump.', 'Starting it without training.'),
  card('c6', 'Pay for performance', 'First define which performance is wanted. Team bonuses support cooperation.', 'A bonus for good cloth of the whole team.', 'Paying for calls per hour and wondering about unsolved problems.'),
  card('c7', 'Four roles of the HR department', 'Service provider, regulator, adviser, agent of change.', 'It advertises posts; it sets pay bands; it gives its view; it drives a change.', 'Expecting all four at once without conflict.'),
  card('c7', 'Harder and softer issues of managing people', 'Harder: audits, appraisals, pay and recruiting systems. Softer: behaviour, habits, culture.', 'A new pay table is hard; fear of bad news is soft.', 'Believing that a new system changes the culture.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A solar lamp has been changed four times this year, and nobody knows whether 500 or 5,000 will be sold. Which plant fits best at this stage?',
    hints: ['Is the product standard already?'],
    working: 'Design and demand are both uncertain. The plant must be able to change.',
    explanation: 'Flexible equipment can follow each change. A dedicated line would tie money to a design that may be gone in a month.',
    choices: [
      ['A dedicated line for five lakh lamps a year', 'Thought only of a low cost per unit.', 'It pays only with large, steady sales of one design.', 'key'],
      'General machines that can be reset quickly',
      ['No plant at all until the design is ten years old', 'Waited for certainty.', 'By then others would have the market.'],
      ['Five equal works in five states at once', 'Chose size before knowing demand.', 'Even one of them might stand idle.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A gym begins the year with 1,200 members and ends it with 1,300. During the year 460 joined. The owner says: “We lose nobody.” What is the defection rate?',
    conventions: ['Defection rate = members lost during the year as a percentage of members at the beginning. All who left had been members at the beginning.'],
    hints: ['1,200 + 460 = 1,660. How many are there at the end?'],
    working: '1,200 + 460 − 1,300 = 360 left. 360 ÷ 1,200 = 30%.',
    explanation: 'Three members in ten left. The new ones hid it.',
    choices: [
      ['0%, as the number has risen', 'Looked at the total only.', 'The total rose because 460 came, though 360 went.', 'key'],
      ['About 8.3%', 'Took the net change: 100 ÷ 1,200.', 'It mixes those who came with those who left.'],
      '30%',
      ['About 38.3%', 'Took those who joined: 460 ÷ 1,200.', 'These are the new members and not the lost ones.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'The HR head of a cement works says: “I wanted to talk openly with the foremen about their problems. But since I also check whether they keep the overtime rules, they tell me nothing.” Which two roles clash here?',
    hints: ['One role gives counsel, the other checks rules.'],
    working: 'Open talk and counsel: adviser. Checking rules: regulator.',
    explanation: 'The foremen fear the regulator and so do not use the adviser.',
    choices: [
      ['Service provider and agent of change', 'Did not match the scene.', 'Nobody asks for a service here, and no change is being pushed.', 'key'],
      ['Line manager and trade union', 'Named parties outside the HR role.', 'The clash lies within one person’s two tasks.'],
      ['Service provider and adviser', 'Overlooked the checking.', 'Checking overtime rules is not a service to the foremen.'],
      'Adviser and regulator',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A maker of oxygen devices holds 60 days’ stock of all 400 parts. A consultant proposes no stock at all. One valve comes from a single maker overseas and takes 50 days; the other 399 parts can be had in town within a day. What is the best plan?',
    hints: ['Must all 400 parts be treated alike?'],
    working: '399 parts: near, quick, easy to replace, so hardly any stock. One valve: far, slow and from one source, so a buffer, and a second source if one can be found.',
    explanation: 'Stock is worth its cost only where a lack is likely or grave. That is one part in 400.',
    choices: [
      ['No stock of any part, as the consultant says', 'Made just-in-time a rule for all parts.', 'One lorry or ship too late, and no device leaves the works.', 'key'],
      ['Sixty days of all parts, as before', 'Kept the cost of all for the risk of one.', 'For 399 parts the stock only ties up money.'],
      'Deliveries at need for 399 parts, and a buffer of the valve',
      ['Sixty days of 399 parts, and no stock of the valve', 'Turned the case round.', 'The stock would lie where nobody needs it.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A bank wants advisers in its branches to solve the money problems of families over many years. It pays them a commission on each policy sold this month. Sales rise, and after a year complaints and closed accounts rise as well. What should the bank change first?',
    hints: ['What does the strategy ask for, and what is paid for?'],
    working: 'Strategy: trust over years. Pay: sales this month. The advisers follow the pay.',
    explanation: 'The pay must measure what the strategy wants, for example families who stay and are content.',
    choices: [
      'What it pays for: lasting, contented families instead of policies',
      ['How much it pays: a higher commission on each policy', 'Strengthened the wrong pull.', 'Advisers would sell still more policies that do not fit.', 'key'],
      ['Whom it hires: people who have never worked in a bank', 'Blamed the people.', 'New people would follow the same pay.'],
      ['How it advertises: a campaign on trust and family', 'Changed the words only.', 'The promise would clash even more with what happens at the desk.'],
    ],
  },
];
const handwritten = writtenOf(T, written);

const ladder = theoryLadder(T, {
  lesson: 'one strategy, four departments',
  cards: 'production, supply, marketing and people',
  know: { title: 'Know the functions', from: ['which-functional-strategy', 'true-of-functional-strategy', 'match-function-words', 'which-lever-of-productivity', 'true-of-supply-and-marketing'] },
  easy: [1],
  guided: { title: 'Production and supply, step by step', from: ['which-production-approach', 'pick-formulating-or-implementing', 'supply-chain-scenes', 'true-of-production-strategy'] },
  first: { title: 'Customers and the flow of goods', from: ['defection-rate', 'supply-chain-scenes', 'capital-freed-by-faster-turnover', 'gain-from-a-longer-stay', 'tf-functions-and-production'], hw: [2] },
  second: { title: 'People and strategy', from: ['which-role-of-hr', 'pick-hard-or-soft-issue', 'true-of-people-strategy', 'which-lever-of-productivity', 'teams-hiring-and-pay-scenes'], hw: [3] },
  hard: [4, 5],
});

const glossary = [
  { term: 'Functional strategy', definition: 'The way in which one department supports the strategy of the business.' },
  { term: 'Formulation of strategy', definition: 'Analysis and choice of the way ahead, before the action.' },
  { term: 'Implementation of strategy', definition: 'Carrying the chosen strategy out with people, money, structure and processes.' },
  { term: 'Vertical integration', definition: 'Taking earlier or later stages of making or selling into the firm.' },
  { term: 'Continuous improvement', definition: 'A steady search for small betterments by those who do the work.' },
  { term: 'Modular manufacturing', definition: 'Joining ready subassemblies into a finished product.' },
  { term: 'Customisation', definition: 'Fitting a product or service to a single buyer or a small group.' },
  { term: 'Supply chain', definition: 'The way of materials and goods from the first supplier to the final user.' },
  { term: 'Just-in-time', definition: 'Letting goods arrive when they are needed, with hardly any stock.' },
  { term: 'Buffer stock', definition: 'A reserve held against late deliveries or a sudden rise in demand.' },
  { term: 'Defection rate (churn rate)', definition: 'The share of customers who go over to rivals in a year.' },
  { term: 'Self-managing team', definition: 'A small group that plans, shares out and controls its own work.' },
  { term: 'Empowerment', definition: 'Giving employees at lower levels the power to decide.' },
  { term: 'Line manager', definition: 'A manager who leads the people who make, sell or serve.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M10',
    unitTitle: 'Formulation and implementation of strategy',
    title: 'Strategies for each function of the business',
    summary:
      'How a strategy is carried into the departments: production and its ways of making, a supply chain with little stock, marketing that keeps its customers, and staff who are well chosen, trained, trusted and fairly rewarded; the difference between formulating and implementing a strategy.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
