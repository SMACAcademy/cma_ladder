/**
 * Q26 Index numbers: the topic pack (concepts, lesson, cards, hand-written questions, ladder and
 * glossary). Paper 3 conventions: index numbers are to base 100, the method (Laspeyres, Paasche,
 * Fisher, Bowley, simple aggregate, average of relatives, chain) is always stated, and
 * the rounding of every answer is stated.
 */
import { toDecimals } from '@/engine/math/round';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, McqQuestion, OptionId, Question } from '../types';

const T = 'Q26';
const HW = 'hw';

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  {
    id: 'c1',
    title: 'Relatives, aggregates and the value index',
    oneLiner: 'A relative is current ÷ base × 100 for one item; the simple aggregate and the value index do the same for totals.',
    links: ['c2', 'c3'],
  },
  {
    id: 'c2',
    title: 'Averages of price relatives',
    oneLiner: 'Average the relatives simply or with weights; with base-year spending as the weights it is the family budget method.',
    links: ['c1', 'c7'],
  },
  {
    id: 'c3',
    title: 'Laspeyres’ and Paasche’s indices',
    oneLiner: 'Weight each price by a quantity: base-year quantities for Laspeyres, current-year quantities for Paasche.',
    links: ['c1', 'c4'],
  },
  {
    id: 'c4',
    title: 'Fisher’s and Bowley’s indices',
    oneLiner: 'Both combine Laspeyres’ and Paasche’s: Fisher’s ideal index is their geometric mean, Bowley’s index their arithmetic mean.',
    links: ['c3'],
  },
  {
    id: 'c6',
    title: 'Chain indices and shifting the base',
    oneLiner: 'Link relatives multiply into a chain; to move the base, divide the series by the new base year’s index.',
    links: ['c7'],
  },
  {
    id: 'c7',
    title: 'Cost of living and wages',
    oneLiner: 'Money wage ÷ price index × 100 is the real wage; to keep the same standard of living, a wage must rise in step with the index.',
    links: ['c2', 'c6'],
  },
  {
    id: 'c8',
    title: 'Uses, limits and building an index',
    oneLiner: 'An index is a specialised average of relative changes; its purpose, base, items, prices, average and weights must all be settled first.',
    links: ['c1', 'c7'],
  },
];

// ---------------------------------------------------------------- lesson

/** Shalini's monthly basket in 2020 (base) and 2025. */
const BASKET = [
  { item: 'Rice (kg)', p0: 40, q0: 10, p1: 50, q1: 8 },
  { item: 'Milk (litre)', p0: 50, q0: 30, p1: 60, q1: 30 },
  { item: 'Tea (kg)', p0: 300, q0: 2, p1: 330, q1: 3 },
];
const total = (f: (b: (typeof BASKET)[number]) => number) => BASKET.reduce((s, b) => s + f(b), 0);
const P0Q0 = total((b) => b.p0 * b.q0); // 2500
const P1Q0 = total((b) => b.p1 * b.q0); // 2960
const P0Q1 = total((b) => b.p0 * b.q1); // 2720
const P1Q1 = total((b) => b.p1 * b.q1); // 3190
const two = (n: number) => toDecimals(Math.round(n * 100) / 100, 2);
const LASP = (100 * P1Q0) / P0Q0;
const PAAS = (100 * P1Q1) / P0Q1;
const FISH = Math.sqrt(LASP * PAAS);
const BOW = (LASP + PAAS) / 2;
const VALUE = (100 * P1Q1) / P0Q0;

const lessonChecks: McqQuestion[] = [
  {
    id: 'lesson:Q26:01',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c1',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: `Shalini paid ${r(40)} a kg for rice in 2020 and ${r(50)} a kg in 2025. What is the price relative of rice for 2025 on base 2020 = 100?` },
    conventions: ['Index numbers are to base 100: the base period has an index of 100.', 'Give the index correct to two decimal places.'],
    hints: ['Price relative = current-year price ÷ base-year price × 100.'],
    working: [{ title: 'Price relative', text: `${r(50)} ÷ ${r(40)} × 100 = 125.00` }],
    explanation: 'The 2025 price is 125% of the 2020 price, so the price relative is 125.00.',
    options: [
      { id: 'a', text: '80.00' },
      { id: 'b', text: '125.00' },
      { id: 'c', text: '25.00' },
      { id: 'd', text: '110.00' },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Put the base-year price on top.', why: 'A price relative divides the current-year price by the base-year price.', key: true },
      { value: 'c', mistake: 'Gave the percentage rise instead of the relative.', why: 'The relative counts the base year as 100, so it is 100 plus the rise.' },
      { value: 'd', mistake: `Added the rupee rise of ${r(10)} to 100.`, why: 'A rise in rupees is not a rise in index points; divide by the base-year price first.' },
    ],
  },
  {
    id: 'lesson:Q26:02',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c4',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: `For Shalini’s basket, Laspeyres’ index is ${two(LASP)} and Paasche’s index is ${two(PAAS)}. How is Fisher’s ideal index found from them?` },
    conventions: ['Index numbers are to base 100: the base period has an index of 100.'],
    hints: ['Fisher’s index combines the two by a mean that multiplies.'],
    working: [{ title: 'Fisher', text: `√(${two(LASP)} × ${two(PAAS)}) = ${two(FISH)}` }],
    explanation: `Fisher’s ideal index is the geometric mean of Laspeyres’ and Paasche’s indices: ${two(FISH)}.`,
    options: [
      { id: 'a', text: 'Add the two and divide by 2' },
      { id: 'b', text: 'Multiply the two and divide by 100' },
      { id: 'c', text: 'Take the square root of the product of the two' },
      { id: 'd', text: 'Take the larger of the two' },
    ],
    answer: 'c',
    errors: [
      { value: 'a', mistake: 'Took the arithmetic mean.', why: 'Fisher’s index is the geometric mean, the square root of the product.', key: true },
      { value: 'b', mistake: 'Left out the square root.', why: 'The geometric mean of two figures is the square root of their product.' },
      { value: 'd', mistake: 'Took one of the two indices.', why: 'Fisher’s index lies between the two and uses both.' },
    ],
  },
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Shalini’s shopping basket**',
      `Every month Shalini buys rice, milk and tea for the family. In 2020 rice cost ${r(40)} a kg; in 2025 it costs ${r(50)}. Milk went from ${r(50)} to ${r(60)} a litre, and tea from ${r(300)} to ${r(330)} a kg.`,
      '',
      'Each price rose by a different amount, so Shalini cannot say in one word how much dearer life has become. Rice is up by a quarter, milk by a fifth, tea by a tenth. And the family does not buy the same amount of each: it uses far more milk than tea.',
      '',
      `An index number answers the question in one figure. Shalini takes 2020 as the base year and calls its prices 100. Then Shalini asks what the same basket costs in 2025, on that scale. The basket that cost ${r(P0Q0)} in 2020 costs ${r(P1Q0)} at 2025 prices, so the 2025 index is ${two(LASP)}: prices are up by ${two(LASP - 100)}%.`,
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why weights matter**',
      'If Shalini simply added one kg of rice, one litre of milk and one kg of tea, tea would dominate because it is dear per kg, even though the family spends far more on milk.',
      'Weighting each price by the quantity bought, or each relative by the money spent, lets the items that matter most to the household count for most in the index.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**From the story to the rules**',
      '• **Relatives**: price relative = p₁ ÷ p₀ × 100; quantity relative = q₁ ÷ q₀ × 100. The base period always reads 100.',
      '• **Simple aggregate**: Σp₁ ÷ Σp₀ × 100. **Simple average of relatives**: the mean of the price relatives. **Weighted average of relatives**: ΣRW ÷ ΣW; with W = p₀q₀ this is the family budget method. The relatives may also be averaged by the geometric mean.',
      '• **Laspeyres’**: Σp₁q₀ ÷ Σp₀q₀ × 100 (base-year quantities). **Paasche’s**: Σp₁q₁ ÷ Σp₀q₁ × 100 (current-year quantities).',
      '• **Fisher’s ideal**: √(Laspeyres × Paasche). **Bowley’s**: (Laspeyres + Paasche) ÷ 2. **Value index**: Σp₁q₁ ÷ Σp₀q₀ × 100.',
      '• **Quantity indices** swap the roles: Laspeyres’ quantity index = Σq₁p₀ ÷ Σq₀p₀ × 100.',
      '• **Building an index**: settle its purpose, the base period (a normal year), the items, where and how prices are noted, the kind of average, and the weights.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Shalini’s basket: 2020 is the base year (0), 2025 the current year (1)',
      head: ['Item (unit)', 'p₀', 'q₀', 'p₁', 'q₁', 'p₀q₀', 'p₁q₀', 'p₀q₁', 'p₁q₁'],
      rows: [
        ...BASKET.map((b) => [b.item, r(b.p0), String(b.q0), r(b.p1), String(b.q1), r(b.p0 * b.q0), r(b.p1 * b.q0), r(b.p0 * b.q1), r(b.p1 * b.q1)]),
        ['Total', '—', '—', '—', '—', r(P0Q0), r(P1Q0), r(P0Q1), r(P1Q1)],
      ],
    },
  },
  { type: 'check', question: lessonChecks[0] as Question },
  {
    type: 'steps',
    title: 'Worked example: five indices from one basket',
    steps: [
      { title: 'Laspeyres', md: `${r(P1Q0)} ÷ ${r(P0Q0)} × 100 = ${two(LASP)}` },
      { title: 'Paasche', md: `${r(P1Q1)} ÷ ${r(P0Q1)} × 100 = ${two(PAAS)}` },
      { title: 'Fisher', md: `√(${two(LASP)} × ${two(PAAS)}) = ${two(FISH)}` },
      { title: 'Bowley', md: `(${two(LASP)} + ${two(PAAS)}) ÷ 2 = ${two(BOW)}` },
      {
        title: 'Value index',
        md: `${r(P1Q1)} ÷ ${r(P0Q0)} × 100 = ${two(VALUE)}. Spending rose by ${two(VALUE - 100)}%, more than prices, because the family now buys more tea.`,
      },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why Fisher’s index is called ideal**',
      'Laspeyres’ index keeps the old basket and tends to overstate a rise, because households switch away from items that become dearer. Paasche’s index uses the new basket and tends to understate it.',
      'Fisher’s index sits between them, so the two leanings largely cancel, and it uses the quantities of both years: that is why it is called ideal. Needing quantities for both years is also its practical cost.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Working with index series**',
      '• **Link relatives and chain indices**: a link relative is a year’s figure as a percentage of the year before. Multiply them in turn (dividing by 100 each time) to get a chain index: links 110, 105 and 120 give 100 × 1.10 × 1.05 × 1.20 = 138.60, not 135.',
      '• **Shifting the base**: divide every index by the index of the new base year and multiply by 100.',
      '• **Points and percentages**: a rise from 125 to 150 is 25 points but 20%; points equal percent only when measured from the base year.',
      `• **Wages and prices**: real wage = money wage ÷ price index × 100. A wage of ${r(27000)} with the consumer price index at 135 is worth ${r(20000)} at base-year prices. To keep the same standard of living, new wage = old wage × new index ÷ old index; the rise is what a dearness allowance has to cover.`,
      '• **Limits**: an index is an average, so single items can move differently; the base should be a normal period; no one index suits every purpose.',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[1] as Question },
];

// ---------------------------------------------------------------- cards

const card = (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({
  id: `Q26.card-${String(n).padStart(2, '0')}`,
  conceptId,
  front,
  back,
  example,
  usualMistake,
});

const cards: Card[] = [
  card(1, 'c1', 'Price relative', 'Price relative = p₁ ÷ p₀ × 100. The base period reads 100; above 100 means the price rose.', `Sugar ${r(40)} in the base year, ${r(46)} now: 46 ÷ 40 × 100 = 115.`, 'Putting the base-year price on top, or giving the percentage rise (15) as the relative.'),
  card(2, 'c1', 'Simple aggregative index', 'Σp₁ ÷ Σp₀ × 100: add the prices of each year and compare the totals. It ignores how much of each item is bought, and dear items dominate.', `Prices ${r(40)}, ${r(50)}, ${r(300)} become ${r(50)}, ${r(60)}, ${r(330)}: 440 ÷ 390 × 100 = 112.82.`, 'Averaging the relatives instead of dividing the totals.'),
  card(3, 'c1', 'Value index', 'Σp₁q₁ ÷ Σp₀q₀ × 100. It lets prices and quantities both change, so it measures the change in spending, not in prices alone.', `Spending ${r(2500)} becomes ${r(3190)}: value index 127.60.`, 'Using base-year quantities for both years, which gives Laspeyres’ price index instead.'),
  card(4, 'c2', 'Simple average of relatives', 'Find each price relative, then take their arithmetic mean. Every item counts equally, whatever it costs.', 'Relatives 125, 120 and 110: (125 + 120 + 110) ÷ 3 = 118.33.', 'Dividing the price totals instead, which is the simple aggregate.'),
  card(5, 'c2', 'Weighted average of relatives', 'Index = ΣRW ÷ ΣW. With W = p₀q₀, the base-year spending, it is the family budget method of a cost of living index, and equals Laspeyres’ index.', `Relatives 125, 120, 110 with spending ${r(400)}, ${r(1500)}, ${r(600)}: 296000 ÷ 2500 = 118.40.`, 'Dividing ΣRW by 100 or by the number of items instead of by ΣW.'),
  card(6, 'c3', 'Laspeyres’ price index', 'Σp₁q₀ ÷ Σp₀q₀ × 100: the base-year basket priced at both years’ prices.', `Basket ${r(2500)} at base prices, ${r(2960)} at current prices: 118.40.`, 'Using current-year quantities, which gives Paasche’s index.'),
  card(7, 'c3', 'Paasche’s price index', 'Σp₁q₁ ÷ Σp₀q₁ × 100: the current-year basket priced at both years’ prices.', `Current basket ${r(3190)} at current prices, ${r(2720)} at base prices: 117.28.`, 'Dividing by Σp₀q₀, which gives the value index.'),
  card(8, 'c4', 'Fisher’s ideal index', 'F = √(L × P), the geometric mean of Laspeyres’ and Paasche’s indices. It lies between them.', `L = 144, P = 121: F = √17424 = 132. The arithmetic mean, 132.5, is Bowley’s index.`, 'Taking the arithmetic mean of L and P, or forgetting the square root.'),
  card(12, 'c6', 'Link relatives and chain index', 'A link relative compares each year with the year before. The chain index multiplies the links in turn from the base year.', 'Links 110, 105, 120 from a base of 100: 100 × 1.10 × 1.05 × 1.20 = 138.60.', 'Adding the yearly changes: 100 + 10 + 5 + 20 = 135.'),
  card(13, 'c6', 'Shifting the base', 'New index = old index ÷ old index of the new base year × 100. Every year of the series is divided by the same figure.', 'Base 2015: 2019 = 125 and 2023 = 150. On base 2019, 2023 reads 150 ÷ 125 × 100 = 120.', 'Subtracting the new base year’s index and adding 100 (giving 125).'),
  card(14, 'c7', 'Real wage', 'Real value = money value ÷ price index × 100: the figure stated at base-year prices.', `A wage of ${r(27000)} with the price index at 135: ${r(27000)} ÷ 135 × 100 = ${r(20000)}.`, 'Multiplying by the index, or taking 35% off the wage.'),
  card(17, 'c4', 'Bowley’s index', 'B = (L + P) ÷ 2, the arithmetic mean of Laspeyres’ and Paasche’s indices.', 'L = 144, P = 121: B = 265 ÷ 2 = 132.5, a little above Fisher’s 132.', 'Taking the square root of the product, which gives Fisher’s index.'),
  card(18, 'c2', 'Geometric mean of relatives', 'For two items take √(R₁ × R₂); for n items the nth root of the product. It gives less pull to one very large rise than the arithmetic mean.', 'Relatives 180 and 125: √22500 = 150, while the arithmetic mean is 152.50.', 'Halving the product instead of taking its square root.'),
  card(19, 'c7', 'Wage that keeps the standard of living', 'New wage = old wage × new index ÷ old index. The extra pay needed is the new wage less the old one.', `Wage ${r(20000)} when the index was 125, index now 150: ${r(20000)} × 150 ÷ 125 = ${r(24000)}, a rise of ${r(4000)}.`, 'Raising the wage by the 25 index points as if they were 25%.'),
  card(20, 'c8', 'Choosing the base period', 'Pick a normal, fairly recent period: no war, drought, boom or lockdown. Its index is 100.', 'Against a drought year with vegetables at double their usual price, an ordinary later year would read about 50.', 'Choosing the year with the lowest prices so that the index looks high.'),
  card(21, 'c8', 'Steps in building an index', 'Settle the purpose; choose the base period; select the items; collect the price quotations; choose the kind of average; fix the weights.', 'An index for mill workers’ wages: a normal base year read as 100, the goods they buy, rates from their local shops, and weights of 60 for food and 40 for the rest, as they spend.', 'Fixing the weights before deciding whom the index is for.'),
];

// ---------------------------------------------------------------- hand-written questions

interface HwSpec {
  n: number;
  conceptId: string;
  difficulty: McqQuestion['difficulty'];
  text: string;
  conventions: string[];
  hints: string[];
  working: [string, string][];
  explanation: string;
  /** Options in display order a to d. */
  options: [string, string, string, string];
  answer: OptionId;
  /** Mistakes for the three wrong options, by option id; `key` marks the most important one. */
  errors: Partial<Record<OptionId, { mistake: string; why: string; key?: true }>>;
}

const IDS: OptionId[] = ['a', 'b', 'c', 'd'];
const BASE = 'Index numbers are to base 100: the base period has an index of 100.';
const DP2 = 'Give the index correct to two decimal places.';

function hw(s: HwSpec): McqQuestion {
  return {
    id: `hw:${T}:${String(s.n).padStart(2, '0')}`,
    templateId: HW,
    topicId: T,
    conceptId: s.conceptId,
    kind: 'mcq',
    difficulty: s.difficulty,
    marks: 1,
    prompt: { text: s.text },
    conventions: s.conventions,
    hints: s.hints,
    working: s.working.map(([title, text]) => ({ title, text })),
    explanation: s.explanation,
    options: s.options.map((text, i) => ({ id: IDS[i] as OptionId, text })),
    answer: s.answer,
    errors: IDS.filter((id) => id !== s.answer).map((id) => {
      const e = s.errors[id];
      if (!e) throw new Error(`hw ${s.n}: option ${id} has no mistake`);
      return e.key ? { value: id, mistake: e.mistake, why: e.why, key: true } : { value: id, mistake: e.mistake, why: e.why };
    }),
  };
}

const handwritten: Question[] = [
  hw({
    n: 1,
    conceptId: 'c1',
    difficulty: 'easy',
    text: `Sugar cost ${r(40)} a kg in 2021 and ${r(46)} a kg in 2024. What is the price relative of sugar for 2024 on base 2021 = 100?`,
    conventions: [BASE, DP2],
    hints: ['Price relative = current-year price ÷ base-year price × 100.'],
    working: [['Price relative', `${r(46)} ÷ ${r(40)} × 100 = 115.00`]],
    explanation: 'The 2024 price is 115% of the 2021 price, so the relative is 115.00.',
    options: ['86.96', '15.00', '115.00', '106.00'],
    answer: 'c',
    errors: {
      a: { mistake: 'Put the base-year price on top.', why: 'A price relative divides the current-year price by the base-year price.', key: true },
      b: { mistake: 'Gave the percentage rise instead of the relative.', why: 'The relative counts the base year as 100, so it is 100 plus the rise.' },
      d: { mistake: `Added the rupee rise of ${r(6)} to 100.`, why: 'A rise in rupees is not a rise in index points; divide by the base-year price first.' },
    },
  }),
  hw({
    n: 2,
    conceptId: 'c8',
    difficulty: 'easy',
    text: 'A town council is choosing the base year for a new cost of living index. Which year makes the best base?',
    conventions: [],
    hints: ['Every later year will be compared with the base.'],
    working: [['Rule', 'The base should be a normal year, free of unusual events.']],
    explanation: 'An abnormal base distorts every comparison made against it, so the base should be a normal year.',
    options: [
      'The year of a severe drought, when food prices were at their highest',
      'A normal year with no unusual events affecting prices',
      'The year with the lowest prices, so that every later index is above 100',
      'Any year at all, because the base year does not affect the index',
    ],
    answer: 'b',
    errors: {
      a: { mistake: 'Chose an abnormal year as the base.', why: 'Prices in a drought year are unusual, so later years would look cheaper than they really are.', key: true },
      c: { mistake: 'Chose the base to make the index look a certain way.', why: 'The base should be normal, not picked to push later indices up or down.' },
      d: { mistake: 'Thought the base year makes no difference.', why: 'Every index is a percentage of the base, so an unusual base distorts them all.' },
    },
  }),
  hw({
    n: 3,
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'What weights does Laspeyres’ price index use?',
    conventions: ['p₀, q₀ are base-year prices and quantities; p₁, q₁ are current-year prices and quantities.'],
    hints: ['Laspeyres’ index is Σp₁q₀ ÷ Σp₀q₀ × 100.'],
    working: [['Formula', 'Σp₁q₀ ÷ Σp₀q₀ × 100: the quantities are q₀ in both totals.']],
    explanation: 'Laspeyres’ index prices the base-year basket, so its weights are the base-year quantities q₀.',
    options: ['Current-year quantities', 'Base-year quantities', 'The sum of base-year and current-year quantities', 'No weights at all'],
    answer: 'b',
    errors: {
      a: { mistake: 'Mixed up Laspeyres’ index with Paasche’s.', why: 'Paasche’s index uses current-year quantities; Laspeyres’ uses base-year quantities.', key: true },
      c: { mistake: 'Took the weights to be the quantities of both years.', why: 'Laspeyres’ index uses the base-year quantities alone.' },
      d: { mistake: 'Described the simple aggregative index.', why: 'The simple aggregate adds prices with no weights.' },
    },
  }),
  hw({
    n: 5,
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'On base 2015 = 100, a price index reads 125 in 2019 and 150 in 2023. What is the 2023 index when the base is shifted to 2019 = 100?',
    conventions: [BASE, DP2],
    hints: ['Divide by the index of the new base year and multiply by 100.'],
    working: [['Shift', '150 ÷ 125 × 100 = 120.00']],
    explanation: 'On the new base 2019 reads 100 and 2023 reads 150 ÷ 125 × 100 = 120.00.',
    options: ['125.00', '83.33', '150.00', '120.00'],
    answer: 'd',
    errors: {
      a: { mistake: 'Subtracted the 2019 index and added 100.', why: 'Shifting the base rescales by division; points do not carry across bases.', key: true },
      b: { mistake: 'Divided the 2019 index by the 2023 index.', why: 'The year’s own index goes on top.' },
      c: { mistake: 'Left the index on the old base.', why: 'The question asks for the index with 2019 = 100.' },
    },
  }),
  hw({
    n: 6,
    conceptId: 'c7',
    difficulty: 'medium',
    text: `Ananya earns ${r(27000)} a month in 2025. The consumer price index for 2025 is 135 on base 2019 = 100. What is the real wage at 2019 prices?`,
    conventions: [BASE, 'The real wage is the money wage expressed in base-year prices.'],
    hints: ['Real wage = money wage ÷ price index × 100.'],
    working: [['Real wage', `${r(27000)} ÷ 135 × 100 = ${r(20000)}`]],
    explanation: `Prices are 135% of their 2019 level, so ${r(27000)} buys what ${r(20000)} bought in 2019.`,
    options: [r(36450), r(20000), r(17550), r(27000)],
    answer: 'b',
    errors: {
      a: { mistake: 'Multiplied by the index instead of dividing.', why: 'Higher prices make a wage worth less, so the real wage is smaller.', key: true },
      c: { mistake: 'Took 35% of the money wage off it.', why: 'Prices 35% higher do not cut a wage’s worth by 35%; divide by 1.35.' },
      d: { mistake: 'Gave the money wage.', why: 'The money wage is not adjusted for the rise in prices.' },
    },
  }),
  hw({
    n: 7,
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'For a basket, Laspeyres’ price index is 144 and Paasche’s is 121, both on the same base. What is Fisher’s ideal index?',
    conventions: [BASE, DP2],
    hints: ['Fisher’s index = √(L × P).'],
    working: [
      ['Product', '144 × 121 = 17424'],
      ['Square root', '√17424 = 132.00'],
    ],
    explanation: 'Fisher’s ideal index is the geometric mean of the two: √(144 × 121) = 12 × 11 = 132.00.',
    options: ['132.50', '174.24', '132.00', '131.50'],
    answer: 'c',
    errors: {
      a: { mistake: 'Took the arithmetic mean of the two indices.', why: 'Fisher’s index is the geometric mean, the square root of the product.', key: true },
      b: { mistake: 'Multiplied the indices but did not take the square root.', why: 'The geometric mean of two figures is the square root of their product.' },
      d: { mistake: 'Took the harmonic mean of the two indices.', why: 'Fisher’s index is the geometric mean.' },
    },
  }),
  hw({
    n: 8,
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'A cost of living index uses four groups: Food (index 140, weight 5), Clothing (120, weight 2), Fuel and lighting (150, weight 2) and House rent (110, weight 1). What is the weighted average of the group indices?',
    conventions: [BASE, 'The index is the weighted arithmetic mean of the group indices.', DP2],
    hints: ['Index = ΣIW ÷ ΣW.'],
    working: [
      ['ΣIW', '140 × 5 + 120 × 2 + 150 × 2 + 110 × 1 = 1350'],
      ['Index', '1350 ÷ 10 = 135.00'],
    ],
    explanation: 'Weighting each group by its importance gives 1350 ÷ 10 = 135.00.',
    options: ['130.00', '35.00', '337.50', '135.00'],
    answer: 'd',
    errors: {
      a: { mistake: 'Ignored the weights.', why: 'The simple mean treats rent as if it mattered as much as food.', key: true },
      b: { mistake: 'Gave the average rise instead of the index.', why: 'The index counts the base as 100.' },
      c: { mistake: 'Divided ΣIW by the number of groups instead of by the total weight.', why: 'A weighted mean divides by ΣW = 10.' },
    },
  }),
  hw({
    n: 9,
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'The link relatives of a price index are 110 for 2022, 105 for 2023 and 120 for 2024. What is the chain index for 2024 with 2021 = 100?',
    conventions: [BASE, 'A link relative is the year’s figure as a percentage of the year before.', DP2],
    hints: ['Multiply the link relatives in turn from 2021 = 100.'],
    working: [
      ['2022', '100 × 1.10 = 110.00'],
      ['2023', '110 × 1.05 = 115.50'],
      ['2024', '115.50 × 1.20 = 138.60'],
    ],
    explanation: 'Each year’s change is on the level of the year before, so the links multiply: 138.60.',
    options: ['135.00', '138.60', '111.67', '120.00'],
    answer: 'b',
    errors: {
      a: { mistake: 'Added the yearly percentage changes.', why: 'The changes compound, so the links multiply.', key: true },
      c: { mistake: 'Averaged the link relatives.', why: 'A chain index builds up the changes; it is not their average.' },
      d: { mistake: 'Gave the link relative of 2024.', why: 'That compares 2024 with 2023 only.' },
    },
  }),
];

// ---------------------------------------------------------------- ladder

const hwIds = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

const ladder = [
  lessonLevel(T, 1, 'Lesson: Shalini’s shopping basket'),
  cardsLevel(T, 2, 'Cards: formulas and series'),
  questionLevel(T, 3, 'recognition', 'Spot the idea', 10, 0.8, {
    templateIds: ['Q26.method-from-formula', 'Q26.true-statement', 'Q26.price-relative', 'Q26.quantity-relative'],
    handwrittenIds: hwIds(2, 3),
  }),
  questionLevel(T, 4, 'practice', 'First calculations', 10, 0.7, {
    kinds: ['mcq'],
    difficulty: ['easy'],
    handwrittenIds: hwIds(1),
  }),
  questionLevel(T, 5, 'guided', 'Guided practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(6) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Averages and weighted formulas', 10, 0.7, {
    templateIds: [
      'Q26.simple-mean-of-relatives',
      'Q26.weighted-mean-of-relatives',
      'Q26.family-budget-method',
      'Q26.laspeyres-quantity',
      'Q26.fisher-from-basket',
      'Q26.bowley-from-basket',
      'Q26.geometric-mean-of-relatives',
    ],
    handwrittenIds: hwIds(7),
  }),
  questionLevel(T, 7, 'medium', 'Series, wages and building an index', 10, 0.7, {
    templateIds: [
      'Q26.chain-from-link-relatives',
      'Q26.link-relative-from-fixed-base',
      'Q26.shift-the-base',
      'Q26.wage-to-keep-standard',
      'Q26.choice-in-building-an-index',
    ],
    handwrittenIds: hwIds(5),
  }),
  questionLevel(T, 8, 'complex', 'Harder problems', 8, 0.7, {
    kinds: ['mcq'],
    difficulty: ['complex'],
    handwrittenIds: hwIds(8, 9),
  }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, {
    kinds: ['mcq'],
    difficulty: ['easy', 'medium', 'complex'],
    handwrittenIds: hwIds(9),
  }),
  questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 20, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 60 }),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Index number', definition: 'A figure that shows the level of a variable, or a group of variables, as a percentage of its level in a base period.' },
  { term: 'Base period', definition: 'The period against which others are compared; its index is 100.' },
  { term: 'Price relative', definition: 'An item’s current price as a percentage of its base-period price.' },
  { term: 'Weights', definition: 'Figures that make the more important items count for more in an index: quantities, or the money spent on each item.' },
  { term: 'Laspeyres’ index', definition: 'A weighted aggregative index that uses base-year quantities as weights.' },
  { term: 'Paasche’s index', definition: 'A weighted aggregative index that uses current-year quantities as weights.' },
  { term: 'Fisher’s ideal index', definition: 'The geometric mean of Laspeyres’ and Paasche’s indices.' },
  { term: 'Bowley’s index', definition: 'The arithmetic mean of Laspeyres’ and Paasche’s indices.' },
  { term: 'Link relative', definition: 'A period’s figure as a percentage of the period just before it.' },
  { term: 'Chain index', definition: 'An index built by multiplying link relatives in turn from a base period.' },
  { term: 'Real wage', definition: 'A money wage stated at base-period prices: money wage ÷ price index × 100.' },
  { term: 'Consumer price index', definition: 'An index of the prices of the goods and services a chosen group of people buys; also called a cost of living index.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P03',
    unitId: 'P03-M8',
    unitTitle: 'Index numbers and time series',
    title: 'Index numbers',
    summary:
      'Measuring change with index numbers: price and quantity relatives, simple and weighted aggregates, averages of relatives, Laspeyres’, Paasche’s, Fisher’s and Bowley’s indices, the value index, chain indices and shifting the base, the cost of living and wages, and the uses, limits and building of an index.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
