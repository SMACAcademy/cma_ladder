/**
 * K18 Asset life cycle costing: the topic pack. What an asset costs from choice to removal, in money of today; cost of a
 * year of service; the old machine against the new; uncertain lives; how far an estimate may move; data and limits.
 */
import { toDecimals } from '@/engine/math/round';
import { factorTable } from '@/engine/operations/replacement';
import { costOfKeeping, costToday, equalYearly, factorSum } from '@/engine/strategic/assetLife';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';

const T = 'K18';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'What belongs to the life cost', oneLiner: 'Acquisition, operation, maintenance and disposal, each payment counted once.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Life cost in money of today', oneLiner: 'Yearly sums take the sum of the factors, single sums the factor of their year.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Cost of a year, cost of an hour', oneLiner: 'Life cost ÷ sum of the factors makes machines with unequal lives comparable.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Keep the old machine or replace it', oneLiner: 'Set the cost of its next year against a year with the new one.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'When the life is uncertain', oneLiner: 'Weigh the value of each possible life with its chance, and price a longer life.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'How far may an estimate move?', oneLiner: 'Find the hours, the power price or the rate at which the choice turns.', links: ['c3', 'c5'] },
  { id: 'c7', title: 'Data, last bill and limits', oneLiner: 'Costs kept for each machine, money for its removal, and points without a figure.', links: ['c1', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Two ice machines for Machli Bazaar, money at 10%. */
export const FACTORS = factorTable(10, 8);
export const PLAIN = { price: 8_00_000, running: Array.from({ length: 4 }, () => 3_00_000), end: 80_000 };
export const SOLID = { price: 14_00_000, running: Array.from({ length: 8 }, () => 2_20_000), single: { 4: 1_50_000 }, end: 1_00_000 };
export const COSTS = [costToday(PLAIN, FACTORS), costToday(SOLID, FACTORS)] as const;
export const YEARLY = [equalYearly(PLAIN, FACTORS), equalYearly(SOLID, FACTORS)].map(Math.round) as [number, number];
export const SUMS = [factorSum(FACTORS, 4), factorSum(FACTORS, 8)] as const;
/** The old machine: 1,20,000 today, 60,000 a year later, 4,10,000 to run. */
export const OLD_YEAR = Math.round(costOfKeeping(1_20_000, 60_000, 4_10_000, 10));
const r = (x: number) => `₹ ${Math.round(x).toLocaleString('en-IN')}`;
const f = (n: number) => toDecimals(FACTORS[n - 1] ?? 0, 3);

const iceberg =
  '<svg viewBox="0 0 360 200" role="img" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="currentColor"><path d="M10 62H350" stroke-width="1.5" stroke-dasharray="6 4"/><path d="M150 62L178 20L212 62" stroke-width="2.5"/><path d="M150 62L80 120L120 185H250L300 115L212 62" stroke-width="2.5"/></g><g fill="currentColor" font-size="11"><text x="220" y="40">Price</text><text x="18" y="56">What the buyer sees</text><text x="128" y="96">Power and operators</text><text x="112" y="122">Care, repairs, spare parts</text><text x="134" y="148">Days without work</text><text x="150" y="174">Removal</text></g></svg>';

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: `The manager of the fish market, Machli Bazaar, looks at the two life costs, ${r(COSTS[0])} and ${r(COSTS[1])}, and wants the plain machine. Why is this a mistake?`,
    hints: ['How long does each machine give ice?'],
    working: `Plain: ${r(YEARLY[0])} for each of 4 years. Solid: ${r(YEARLY[1])} for each of 8 years.`,
    explanation: `The first sum buys four years of ice, the second eight. For a single year the solid machine is cheaper by ${r(YEARLY[0] - YEARLY[1])}.`,
    choices: [
      ['It is no mistake: the lower life cost is always the better one', 'Compared unequal lives.', 'After four years a second plain machine would have to be bought.', 'key'],
      'The sums cover 4 and 8 years, so a cost for each year is needed',
      ['The sums hold no depreciation, which is higher for the solid machine', 'Wanted to count the price twice.', 'The price is in both sums already.'],
      ['The sums are discounted, but the prices of the machines are not', 'Took this for a fault.', 'The price is paid today. Its factor is 1.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: `The market still has an old ice machine. It could be sold today for ₹ 1,20,000, or for ₹ 60,000 in a year. Running it for the year costs ₹ 4,10,000, paid at the end. Money costs 10%. A year with the solid machine costs ${r(YEARLY[1])}. What should be done?`,
    hints: ['Bring the ₹ 1,20,000 to the end of the year.'],
    working: `1,20,000 × 1.10 + 4,10,000 − 60,000 = ${r(OLD_YEAR)}, less than ${r(YEARLY[1])}.`,
    explanation: `Keep it for the year: it costs ${r(OLD_YEAR)}. Before the next year, the same question is asked again with new figures.`,
    choices: [
      ['Replace it now, since its running cost is much higher', 'Compared only the running cost.', 'The new machine also has a price that must be earned.', 'key'],
      ['Replace it now, since the old machine costs ₹ 5,42,000', 'Left out the ₹ 60,000 of next year.', 'The old machine can still be sold after the year.'],
      'Keep it for a year and then ask again',
      ['Keep it for all the years that it still runs', 'Drew more from one year than it shows.', 'Next year its cost will be higher.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A cheap scooter can be dear**',
      'Two scooters stand in the shop. One costs ₹ 15,000 less. But it burns more fuel, needs a new belt each year and will be hard to sell. After five years its owner has paid more. A firm that buys a press, a boiler or a scanner faces the same trap, with more zeros.',
      '',
      '**Asset life cycle costing** adds up all that an asset causes to its owner, from choice to removal:',
      '- **Acquisition:** search, price, freight, foundation, trials, training.',
      '- **Operation:** power, operators, material that is wasted.',
      '- **Maintenance:** care, repairs, spare parts in stock, output lost by standstill.',
      '- **Disposal:** taking down and cleaning up, less what a sale brings.',
      '',
      'Two lines do **not** belong on top. **Depreciation** is the price once more, spread over the years. **Interest** is already in the rate if payments are discounted.',
    ].join('\n'),
  },
  { type: 'diagram', svg: iceberg, alt: 'An iceberg. The small tip above the water is the price. The large part below holds power and operators, care and repairs, days without work, and removal.' },
  {
    type: 'example',
    title: 'Worked example: two ice machines',
    md: [
      `Machli Bazaar needs an ice machine for many years. Money costs 10%. The sum of the factors is ${toDecimals(SUMS[0], 3)} for 4 years and ${toDecimals(SUMS[1], 3)} for 8 years. The factor is ${f(4)} for year 4 and ${f(8)} for year 8.`,
      '',
      `**Plain machine:** 8,00,000 + 3,00,000 × ${toDecimals(SUMS[0], 3)} − 80,000 × ${f(4)} = **${r(COSTS[0])}** in money of today.`,
      `**Solid machine:** 14,00,000 + 2,20,000 × ${toDecimals(SUMS[1], 3)} + 1,50,000 × ${f(4)} − 1,00,000 × ${f(8)} = **${r(COSTS[1])}**.`,
      '',
      `**Cost for each year:** ${r(COSTS[0])} ÷ ${toDecimals(SUMS[0], 3)} = ${r(YEARLY[0])} and ${r(COSTS[1])} ÷ ${toDecimals(SUMS[1], 3)} = ${r(YEARLY[1])}. The solid machine is cheaper by ${r(YEARLY[0] - YEARLY[1])} a year, although its price is ₹ 6 lakh higher.`,
    ].join('\n'),
    table: {
      caption: 'The two machines (₹)',
      head: ['Figure', 'Plain', 'Solid'],
      rows: [['Price', '8,00,000', '14,00,000'], ['Running cost a year', '3,00,000', '2,20,000'], ['Overhaul, end of year 4', '—', '1,50,000'], ['Sale at the end', '80,000', '1,00,000'], ['Life', '4 years', '8 years']],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Why divide by the sum of the factors, and not by the years?**',
      'Because the yearly sums are paid later and must carry interest. ₹ 1 paid at the end of each of 4 years is worth ₹ 3.169 today at 10%, not ₹ 4. So a life cost of ₹ 3.169 is the same as ₹ 1 a year. This **equal yearly cost** is the price of one year of service.',
      '',
      'It rests on one assumption: the work goes on, and each machine can be bought again on the same terms. If the need ends after three years, judge each machine over three years, with its sale value then.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Keep or replace?',
    steps: [
      { title: 'Cost of a year with the new machine', md: 'Its life cost ÷ the sum of the factors. This sum belongs to the end of each year.' },
      { title: 'Cost of the next year with the old one', md: 'Sale value of today × (1 + rate) + running cost of the year − sale value a year later. This too belongs to the end of the year.' },
      { title: 'Leave the past alone', md: 'Neither the first price nor the book value matters. By keeping the machine you give up only what a buyer pays today.' },
      { title: 'Compare year by year', md: 'Keep the old machine as long as its next year is cheaper. Rising costs make this turn at some point. If one dear year is followed by cheap ones, as after an overhaul, look at these years together.' },
      { title: 'Compare at the same date', md: 'A sum of today and a sum at the end of the year differ by a year of interest. Mixing them can turn the answer round.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'Which test for which doubt?',
      head: ['Doubt', 'What to work out'],
      rows: [
        ['How long will it last?', 'Value for each life × its chance, added up. A survey of such machines gives the chances.'],
        ['How many hours will it run?', 'Extra fixed cost a year ÷ saving for each hour = hours at which both cost the same'],
        ['What will power cost?', 'Extra cost a year ÷ units of power saved = price at which the choice turns'],
        ['Is the rate right?', 'Both machines at two rates. A high rate favours a low price with high running cost.'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Making it work**',
      'Life costing needs records **for each machine**: hours, power, repairs, days of standstill. With them, the next machine can be specified better, and a seller can be asked to **guarantee** power use and repair times. The purchase budget and the running budget should be judged together. This joint view of buying, caring and replacing is called **terotechnology**.',
      '',
      '**Limits.** Prices and hours of later years are guesses. A new technique may make the machine out of date before it is worn out. The study itself costs money, so it is for a boiler and not for a chair. Safety, noise and the trust of customers have no line in the table. Name them beside the figure.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Asset life cycle costing', 'Adding up all that an asset costs its owner, from choice to removal.', 'Price, power, repairs and removal of a boiler.', 'Comparing prices only.'),
  card('c1', 'Four blocks of the life cost', 'Acquisition, operation, maintenance, disposal.', 'Foundation, fuel, oil change, scrapping.', 'Forgetting training and removal.'),
  card('c1', 'Depreciation in a life cost', 'Left out. The price is counted already.', '₹ 10 lakh price, or ₹ 2 lakh for 5 years, never both.', 'Adding it as a yearly cost.'),
  card('c1', 'Interest in a life cost', 'Left out if payments are discounted. The rate already charges for it.', 'At 12%, no loan interest on top.', 'Charging for money twice.'),
  card('c2', 'Life cost in money of today', 'Price + yearly cost × sum of factors + single sums × their factors − sale × last factor.', '8,00,000 + 3,00,000 × 3.169 − 80,000 × 0.683.', 'Adding the sale value.'),
  card('c2', 'Cost that changes half-way', 'Take the sum of the factors to the end, less the sum up to the change.', 'Years 4 to 6 at 10%: 4.354 − 2.486 = 1.868.', 'Taking the sum for three years.'),
  card('c2', 'Highest price for a better machine', 'Price of the other + saving × sum of factors + better sale × factor.', 'A saving of ₹ 50,000 for 5 years at 10% is worth ₹ 1,89,500.', 'Multiplying the saving by the years.'),
  card('c3', 'Equal yearly cost', 'Life cost ÷ sum of the factors for the life.', '₹ 16,96,060 ÷ 3.169 = ₹ 5,35,204.', 'Dividing by the years.'),
  card('c3', 'When yearly costs mislead', 'If the need ends before the machine does.', 'A contract of three years and a machine for eight.', 'Comparing them all the same.'),
  card('c3', 'Cost of one hour', '(Price ÷ sum of factors + running cost a year) ÷ hours a year.', '(2,40,000 + 1,20,000) ÷ 1,800 = ₹ 200.', 'Leaving out the interest.'),
  card('c4', 'Cost of keeping it a year', 'Sale value today × (1 + rate) + running cost − sale value in a year.', '1,20,000 × 1.10 + 4,10,000 − 60,000.', 'Using the book value.'),
  card('c4', 'When to replace', 'When the next year of the old machine costs more than a year with the new one.', '₹ 4,82,000 against ₹ 4,92,919: keep.', 'Waiting until it breaks down.'),
  card('c4', 'Book value', 'What is left of an old price in the books. It plays no part in the choice.', 'Books ₹ 6 lakh, buyer pays ₹ 2 lakh: use 2.', 'Charging the book loss to the new machine.'),
  card('c5', 'Survey of lives', 'How long similar machines lasted. It gives a chance for each life.', '20 of 80 lasted 4 years: 0.25.', 'Using the average life as if it were certain.'),
  card('c5', 'Value of a longer life', 'Earnings of the extra years, with the later sale, in money of today.', 'Spread over all years, it is the most to pay for a service contract.', 'Spreading it over the extra years only.'),
  card('c6', 'Turning point', 'The value of an estimate at which two machines cost the same.', '1,600 hours a year, or ₹ 8.20 for a unit of power.', 'Giving it without saying where the estimate lies.'),
  card('c6', 'Rate and choice', 'A high rate favours a low price with high running cost.', 'Best at 10%: the solid machine. Best at 20%: perhaps the plain one.', 'Believing that a high rate is always the safe one.'),
  card('c7', 'Saving for the last bill', 'Bill × factor of its year ÷ sum of the factors.', '₹ 50 lakh in year 5 at 10%: 50,00,000 × 0.621 ÷ 3.790 = ₹ 8,19,261 a year.', 'Dividing the bill by the years.'),
  card('c7', 'Terotechnology', 'One view of buying, caring for and replacing assets, for the lowest cost over their life.', 'Buyers and fitters choose a pump together.', 'Taking it for a kind of repair.'),
  card('c7', 'Points without a figure', 'Safety, noise, service nearby, trust. Name them beside the life cost.', 'A second brake for ₹ 2 lakh more.', 'Leaving them out, or hiding what they cost.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A printer costs ₹ 30,000. Ink costs ₹ 12,000 a year and care ₹ 3,000 a year for four years. Depreciation is ₹ 7,500 a year. The shop takes the printer back at the end for nothing. What is its life cost, without interest?',
    hints: ['Which figure repeats another one?'],
    working: '30,000 + 4 × (12,000 + 3,000) = ₹ 90,000. Depreciation of 4 × 7,500 is the price again.',
    explanation: '₹ 90,000. The price is one third of it.',
    choices: [
      ['₹ 1,20,000', 'Added the depreciation.', 'It is the price of ₹ 30,000 once more.', 'key'],
      '₹ 90,000',
      ['₹ 45,000', 'Took ink and care for one year.', 'They are paid for four years.'],
      ['₹ 60,000', 'Left out the price.', 'If depreciation is left out, the price has to stay in.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A roof needs no care for two years and then ₹ 40,000 a year from the end of year 3 to the end of year 5. At 10% the sum of the factors is 1.735 for two years, 2.486 for three and 3.790 for five. What is this care worth today?',
    hints: ['Years 3 to 5 are years 1 to 5 without years 1 and 2.'],
    working: '40,000 × (3.790 − 1.735) = 40,000 × 2.055 = ₹ 82,200.',
    explanation: '₹ 82,200. The three payments start late, so they weigh less than three payments from year 1.',
    choices: [
      ['₹ 99,440', 'Used the sum for three years.', 'It belongs to payments at the end of years 1, 2 and 3.', 'key'],
      ['₹ 1,20,000', 'Did not discount.', 'The first payment is three years away.'],
      ['₹ 52,160', 'Took off the sum for three years.', 'Year 3 has a payment, so only the first two years are taken off.'],
      '₹ 82,200',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'An old loom costs ₹ 90,000 for the coming year, measured at its end, and ₹ 1,30,000 for the year after. A new loom costs ₹ 1,05,000 a year. The new loom would have to be ordered today at a price that rises by 2% if the firm waits a year. Then a year with it would cost ₹ 1,07,000. Money costs 10%, and the new loom would run for 8 years (sum of the factors 5.334). What should the firm do?',
    hints: ['Waiting saves something once and costs something in each later year.'],
    working: 'Saved in year 1: 1,05,000 − 90,000 = ₹ 15,000. Later cost: ₹ 2,000 a year for 8 years, starting a year later: 2,000 × 5.334 = ₹ 10,668, measured at the end of year 1.',
    explanation: 'Wait one year. At the end of year 1, the saving of ₹ 15,000 is more than ₹ 10,668, the worth of eight higher payments.',
    choices: [
      'Wait a year: ₹ 15,000 saved outweighs a dearer loom',
      ['Order now: waiting costs ₹ 2,000 in each of 8 years, or ₹ 16,000', 'Did not discount the later payments.', 'At 10% they are worth ₹ 10,668 at the end of year 1.', 'key'],
      ['Order now: ₹ 1,05,000 is less than ₹ 1,07,000', 'Compared the two new looms only.', 'Waiting also saves ₹ 15,000 in the first year.'],
      ['Wait two years: the average of the old loom is ₹ 1,10,000', 'Averaged a cheap and a dear year.', 'The second year alone costs ₹ 1,30,000, more than a new loom.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Two pumps last equally long. Pump A costs ₹ 48,000 a year in fixed cost and ₹ 65 an hour. Pump B costs ₹ 90,000 a year and ₹ 37 an hour. The farm expects 1,000 hours in a wet year and 2,200 in a dry one. Three years in five are dry. Which pump has the lower expected cost, and by how much a year?',
    hints: ['Expected hours first.'],
    working: 'Expected hours: 0.4 × 1,000 + 0.6 × 2,200 = 1,720. A: 48,000 + 1,11,800 = ₹ 1,59,800. B: 90,000 + 63,640 = ₹ 1,53,640.',
    explanation: 'Pump B, by ₹ 6,160. Both cost the same at 1,500 hours. The expected 1,720 lie above this point.',
    choices: [
      ['Pump A, by ₹ 14,000', 'Took the wet year for certain.', 'Only two years in five are wet.', 'key'],
      ['Pump B, by ₹ 19,600', 'Took the dry year for certain.', 'Two years in five are wet, and then pump A is cheaper.'],
      ['Pump B, by ₹ 2,800', 'Gave both kinds of year the same weight.', '1,600 hours would be the plain average. Dry years are more frequent.'],
      'Pump B, by ₹ 6,160',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A drone costs ₹ 5,00,000 and brings ₹ 2,00,000 a year. It lasts 2 years with a chance of 0.3 and 4 years with a chance of 0.7. At 10% the sums of the factors are 1.735 and 3.169. What is its expected net present value?',
    hints: ['Find the expected sum of the factors.'],
    working: '0.3 × 1.735 + 0.7 × 3.169 = 2.7388. 2,00,000 × 2.7388 − 5,00,000 = ₹ 47,760.',
    explanation: '₹ 47,760. But with a chance of 30%, the drone lasts two years and loses ₹ 1,53,000.',
    choices: [
      ['₹ 1,33,800', 'Took the longer life for certain.', 'It has a chance of 0.7 only.', 'key'],
      '₹ 47,760',
      ['₹ 1,80,000', 'Did not discount.', 'The expected life of 3.4 years gives ₹ 6,80,000 only in plain sums.'],
      ['−₹ 9,600', 'Gave both lives the same weight.', 'The longer life is more likely.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: what a machine really costs'),
  cardsLevel(T, 2, 'Cards: life cost, yearly cost, turning points'),
  questionLevel(T, 3, 'recognition', 'Which cost belongs where', 10, 0.8, { templateIds: ['K18.block-of-the-life-cost', 'K18.match-asset-terms', 'K18.true-of-life-cost', 'K18.life-cost-without-counting-twice'] }),
  questionLevel(T, 4, 'practice', 'First life costs', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Overhauls, prices and one more year', 8, 0.7, { templateIds: ['K18.life-cost-with-an-overhaul', 'K18.highest-price-for-the-better-machine', 'K18.cost-of-keeping-it-one-more-year', 'K18.full-cost-of-one-hour'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Uncertain lives and dearer power', 10, 0.7, { templateIds: ['K18.value-of-a-machine-with-an-uncertain-life', 'K18.life-cost-if-power-gets-dearer', 'K18.yearly-sum-for-the-last-bill', 'K18.tf-data-and-care'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 7, 'medium', 'What the buyer overlooked', 10, 0.7, { templateIds: ['K18.what-the-buyer-overlooked', 'K18.three-statements-on-comparing', 'K18.highest-price-for-the-better-machine', 'K18.cost-of-keeping-it-one-more-year', 'K18.life-cost-with-an-overhaul'] }),
  questionLevel(T, 8, 'complex', 'Unequal lives and turning points', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Asset life cycle costing', definition: 'Adding up all costs of an asset for its owner, from choice to removal, usually in money of today.' },
  { term: 'Acquisition cost', definition: 'What it takes to choose an asset, buy it and make it ready for use.' },
  { term: 'Disposal cost', definition: 'What is paid to give an asset up: taking down, transport, cleaning the site.' },
  { term: 'Residual value', definition: 'What an asset still brings when its owner gives it up.' },
  { term: 'Equal yearly cost', definition: 'The same sum in each year of the life that is worth as much today as the life cost. Also called equivalent annual cost.' },
  { term: 'Sum of the factors', definition: 'The worth today of ₹ 1 paid at the end of each year of a period. Also called annuity factor.' },
  { term: 'Downtime', definition: 'Time in which an asset that is needed stands still.' },
  { term: 'Terotechnology', definition: 'One joint view of buying, caring for and replacing assets, for the lowest cost over their life.' },
  { term: 'Turning point', definition: 'The value of an estimate at which two choices are equally good.' },
  { term: 'Overhaul', definition: 'A large repair that comes once in several years and renews an asset.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M3',
    unitTitle: 'Decision making techniques',
    title: 'Asset life cycle costing',
    summary: 'All that a machine costs its owner, each payment once and in money of today; cost of a year and of an hour for machines with unequal lives; the old machine against the new one; uncertain lives; the hours or the power price at which a choice turns; records, last bills and limits.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
