/**
 * E08 Markets, revenue concepts and pricing strategies: the topic pack (concepts, lesson, cards,
 * hand-written questions, ladder and glossary). Paper 4 conventions: elasticity is stated as a
 * positive number; MR = AR × (e − 1) ÷ e; curves are given in words, schedules or straight-line
 * equations, never as a picture to read. No dated figure is used, so nothing here goes through facts.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, McqQuestion, OptionId, Question } from '../types';

const T = 'E08';
const HW = 'hw';

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  {
    id: 'c2',
    title: 'What a market is, and its types',
    oneLiner: 'A market is buyers and sellers in contact with one another; markets are classed by area, by time and by competition.',
    links: ['c3', 'c10'],
  },
  {
    id: 'c3',
    title: 'The four market structures',
    oneLiner: 'Perfect competition, monopolistic competition, oligopoly and monopoly differ in sellers, product differentiation, elasticity and control over price.',
    links: ['c2', 'c4'],
  },
  {
    id: 'c4',
    title: 'Total, average and marginal revenue',
    oneLiner: 'TR = P × Q, AR = TR ÷ Q = P, and MR is the change in TR from one more unit; with a falling price MR lies below AR.',
    links: ['c3', 'c5'],
  },
  {
    id: 'c5',
    title: 'Revenue and price elasticity',
    oneLiner: 'MR = AR × (e − 1) ÷ e: MR is positive above unit elasticity, zero at it, where TR peaks, and negative below it.',
    links: ['c4', 'c6'],
  },
  {
    id: 'c6',
    title: 'Behavioural principles of a firm',
    oneLiner: 'A firm shuts down if revenue does not cover variable cost, and otherwise maximises profit by producing where MR = MC.',
    links: ['c4', 'c5'],
  },
  {
    id: 'c10',
    title: 'Pricing strategies and aims of a firm',
    oneLiner: 'A firm may aim at sales, steady prices, market share, a set return or keeping rivals out, and it picks a pricing strategy to match.',
    links: ['c2', 'c6'],
  },
];

// ---------------------------------------------------------------- lesson

const lessonChecks: McqQuestion[] = [
  {
    id: 'lesson:E08:01',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c4',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: 'A firm sells 20 units at ₹ 60 each. To sell 21 units, it must cut the price of all units to ₹ 59. What is the marginal revenue of the 21st unit?' },
    conventions: ['One price applies to all units sold.'],
    hints: ['Compare total revenue before and after.'],
    working: [{ title: 'Marginal revenue', text: '21 × ₹ 59 − 20 × ₹ 60 = ₹ 1,239 − ₹ 1,200 = ₹ 39' }],
    explanation: 'The extra unit brings in ₹ 59, but the 20 earlier units each lose ₹ 1, so MR is ₹ 39.',
    options: [
      { id: 'a', text: '₹ 59' },
      { id: 'b', text: '₹ 39' },
      { id: 'c', text: '₹ 1,239' },
      { id: 'd', text: '₹ 79' },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Took the new price as MR.', why: 'The price cut also hits the 20 earlier units, so ₹ 20 must come off.', key: true },
      { value: 'c', mistake: 'Stopped at the new total revenue.', why: 'MR is the change in total revenue.' },
      { value: 'd', mistake: 'Added the loss on earlier units.', why: 'The loss reduces revenue, so it is deducted.' },
    ],
  },
  {
    id: 'lesson:E08:02',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c10',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: 'A new brand of noodles is sold at a very low price for six months to win buyers, and the price is raised after that. Which pricing strategy is this?' },
    conventions: [],
    hints: ['Why is the price low at the start, and what happens to it later?'],
    working: [{ title: 'Reading the case', text: 'The low price is there to gain a share of the market, and it ends once the share is won.' }],
    explanation: 'Starting low to win a share of the market and raising the price later is penetration pricing.',
    options: [
      { id: 'a', text: 'Cost-plus pricing' },
      { id: 'b', text: 'Psychological pricing' },
      { id: 'c', text: 'Limit pricing' },
      { id: 'd', text: 'Penetration pricing' },
    ],
    answer: 'd',
    errors: [
      { value: 'c', mistake: 'Took a low opening price as a bar to entry.', why: 'A limit price is set by a firm already in the market to keep others out; here the firm is the newcomer.', key: true },
      { value: 'a', mistake: 'Took any price as cost plus profit.', why: 'Nothing in the case is about adding a percentage to cost.' },
      { value: 'b', mistake: 'Took a low price as a trick of figures.', why: 'Psychological pricing is about figures such as ₹ 99, not about a low price that ends.' },
    ],
  },
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What a market really is**',
      'Rekha sells a used scooter through a classified advertisement to a buyer in another town. They never stand in the same shop, yet there is a market, because buyer and seller are in contact and agree on a price.',
      '',
      '• **Market**: buyers and sellers in contact with one another, through which goods and services change hands. No fixed place is needed.',
      '• **Types**: markets are classed by area, by time and by competition.',
      '',
      'What a seller can charge depends on the type of market. That is why the form of the market comes first, revenue next, and the choice of a price last.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'How markets are classified',
      head: ['Basis', 'Types', 'What decides it'],
      rows: [
        ['Area', 'Local, national, international', 'How far buyers and sellers are spread: flowers in one town, sugar across the country, gold across the world'],
        ['Time', 'Very short period, short period, long period', 'How far supply can adjust: not at all; through variable factors; through all factors'],
        ['Competition', 'Perfect; imperfect (monopoly, duopoly, oligopoly, monopolistic competition)', 'How many sellers there are and whether their goods are alike'],
      ],
    },
  },
  {
    type: 'table',
    table: {
      caption: 'The four market structures',
      head: ['Feature', 'Perfect competition', 'Monopolistic competition', 'Oligopoly', 'Monopoly'],
      rows: [
        ['Number of sellers', 'Very large', 'Large', 'Small', 'One'],
        ['Product differentiation', 'None', 'Slight', 'None to substantial', 'Extreme: no close substitute'],
        ['Price elasticity of demand of a firm', 'Infinite', 'Large', 'Small', 'Small'],
        ['Control over price', 'None', 'Some', 'Some', 'Very considerable'],
        ['Example', 'One grade of wheat from thousands of farmers', 'Restaurants of a city, each with its own recipes', 'Three cement makers in a State', 'A sole licensed supplier of piped water'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Worked example: revenue from a price schedule',
    steps: [
      { title: 'The schedule', md: 'A firm can sell 1 unit at ₹ 22, and each further unit needs the price cut by ₹ 2 on all units. Total revenue is P × Q: ₹ 22, ₹ 40, ₹ 54, ₹ 64, ₹ 70, ₹ 72, ₹ 70, ₹ 64 for 1 to 8 units.' },
      { title: 'Average revenue', md: 'AR = TR ÷ Q. At 4 units it is ₹ 64 ÷ 4 = ₹ 16, the price. So the AR curve is the firm’s demand curve.' },
      { title: 'Marginal revenue', md: 'MR = TR now − TR before: ₹ 22, ₹ 18, ₹ 14, ₹ 10, ₹ 6, ₹ 2, −₹ 2, −₹ 6. At the 4th unit, the unit sells for ₹ 16, but the 3 earlier units each lose ₹ 2, so MR = ₹ 16 − ₹ 6 = ₹ 10.' },
      { title: 'Adding up', md: 'The MRs up to 4 units add to ₹ 22 + ₹ 18 + ₹ 14 + ₹ 10 = ₹ 64, the TR at 4 units: TR = ΣMR.' },
      { title: 'The peak', md: 'TR rises while MR is positive, and falls once MR is negative. It peaks at 6 units, at ₹ 72, which is the middle of this straight-line demand curve.' },
    ],
  },
  { type: 'check', question: lessonChecks[0] as Question },
  {
    type: 'why',
    md: [
      '**Why MR, AR and elasticity are tied together**',
      'MR = AR × (e − 1) ÷ e, with e stated as a positive number.',
      'Where **e is above 1**, a price cut raises spending, so MR is positive and TR rises. At **e = 1**, MR is zero and TR is at its peak. Where **e is below 1**, a price cut lowers spending, so MR is negative and TR falls.',
      'On a straight-line demand curve, e = 1 at the middle point; the upper part is elastic and the lower part inelastic. Under perfect competition, price is given, so AR and MR are one horizontal line and TR is a straight line from the origin.',
      'For a straight line AR = a − bQ, MR = a − 2bQ: MR falls twice as fast as AR.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why two behavioural principles guide any firm**',
      '• **Principle 1, when not to produce.** A firm should not produce at all if total revenue does not cover total variable cost, that is, if price is below AVC. It then loses only its fixed cost. Fixed cost is already incurred, so it plays no part in this decision. Minimum AVC is the shut-down price, and shutting down is temporary: the firm need not go out of business.',
      '• **What the price covers.** Between minimum AVC and minimum ATC, the firm covers variable cost and part of fixed cost. At minimum ATC, it covers all cost and earns normal profit, that is, zero economic profit. Above it, the firm earns supernormal profit.',
      '• **Principle 2, how much to produce.** Keep adding output while MR exceeds MC, because each unit adds more to revenue than to cost. Profit is greatest where MR = MC; beyond that point, each unit adds more to cost than to revenue.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Aims other than the highest profit**',
      'A firm may put something else first: the largest sales, steady prices that make planning possible, a bigger share of the market, a target return above the cost of its capital, keeping new firms out, or moderate prices that earn a good name. The aim decides the pricing strategy.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Pricing strategies',
      head: ['Strategy', 'How the price is set', 'Example'],
      rows: [
        ['Cost-plus', 'Cost and a percentage for profit', 'Cost ₹ 800, plus 25%: ₹ 1,000'],
        ['Absorption', 'Variable cost, a share of fixed cost, and profit; a form of cost-plus', 'Each table carries its share of the rent'],
        ['Marginal-cost', 'Equal to the extra cost of one more unit', 'An extra seat costs ₹ 60 and is sold at ₹ 60'],
        ['Target', 'Worked back from the return wanted on investment', 'A power tariff that earns 12% on capital'],
        ['Limit', 'Kept low so that new firms do not enter', 'A sole maker gives up some profit to stay alone'],
        ['Penetration', 'Low at first to win buyers, raised later', 'A new telecom plan'],
        ['Skimming', 'High at first, lowered later', 'A new games console'],
        ['Price discrimination', 'Different prices to different buyers of the same thing', 'Student tickets at a museum'],
        ['Psychological', 'A figure that seems smaller', '₹ 999 in place of ₹ 1,000'],
        ['Dynamic', 'Moves all the time with demand, mostly online', 'Taxi app fares'],
        ['Price leadership', 'One dominant firm leads and others follow', 'The biggest steel maker moves first'],
        ['High-low', 'Regular prices high, a few items cut through offers', 'Weekly coupons for rice and oil'],
      ],
    },
  },
  { type: 'check', question: lessonChecks[1] as Question },
];

// ---------------------------------------------------------------- cards

const card = (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({
  id: `E08.card-${String(n).padStart(2, '0')}`,
  conceptId,
  front,
  back,
  example,
  usualMistake,
});

const cards: Card[] = [
  card(1, 'c2', 'Meaning of a market', 'Buyers and sellers in contact with one another, so that goods and services change hands. A market needs no fixed place.', 'A used scooter sold through a classified advertisement is sold in a market, with no shop involved.', 'Thinking a market is a place where people meet.'),
  card(6, 'c2', 'Markets classified by time', 'Very short period: supply is fixed, so demand decides the price. Short period: supply adjusts through variable factors. Long period: all factors can change, so supply adjusts fully.', 'Fish on a stall this morning is a very short period market; a new plant belongs to the long period.', 'Counting the days on a calendar. What matters is how far supply can adjust.'),
  card(7, 'c2', 'Markets classified by area and competition', 'Area: local, national, international. Competition: perfect, or imperfect, which takes in monopoly, duopoly, oligopoly and monopolistic competition.', 'Flowers often have a local market, sugar a national one and gold an international one.', 'Taking duopoly or monopoly as a type by area or time.'),
  card(8, 'c3', 'Perfect competition and monopolistic competition', 'Perfect competition: very many sellers, identical products, no control over price, infinite elasticity for the firm. Monopolistic competition: many sellers, slightly differentiated products, some control, large elasticity.', 'Wheat of one quality from thousands of farmers, against hundreds of restaurants with their own recipes.', 'Missing that the two differ in only one respect: the product.'),
  card(9, 'c3', 'Oligopoly and monopoly', 'Oligopoly: a few sellers, product differentiation from none to substantial, some control, each firm watching its rivals. Monopoly: one seller, no close substitute, very considerable control over price.', 'Three cement makers in a State are an oligopoly; one licensed water supplier is a monopoly.', 'Calling a market of two or three firms a monopoly.'),
  card(10, 'c4', 'Total and average revenue', 'TR = P × Q, the money a firm realises from sales. AR = TR ÷ Q = P, so the AR curve is the firm’s demand curve.', '100 units at ₹ 15 give TR of ₹ 1,500 and AR of ₹ 15.', 'Reading AR as anything other than price.'),
  card(11, 'c4', 'Marginal revenue', 'MR is the change in TR from one more unit: MRₙ = TRₙ − TRₙ₋₁, or ΔTR ÷ ΔQ. It is the slope of TR, and TR = ΣMR.', 'TR rises from ₹ 1,200 at 20 units to ₹ 1,239 at 21 units, so MR is ₹ 39.', 'Taking the price of the extra unit as its MR.'),
  card(12, 'c4', 'Why MR lies below a falling AR', 'To sell more, the firm cuts price on all units. MR = new price − loss on earlier units. With a constant price, as under perfect competition, MR = AR.', 'At ₹ 60 for 20 units and ₹ 59 for 21, MR = ₹ 59 − ₹ 20 = ₹ 39.', 'Forgetting that earlier units also sell for less.'),
  card(13, 'c5', 'MR, AR and elasticity', 'MR = AR × (e − 1) ÷ e. Where e is above 1, MR is positive; at e = 1, MR is zero and TR is highest; where e is below 1, MR is negative.', 'AR ₹ 90 and e = 3 give MR = ₹ 90 × 2 ÷ 3 = ₹ 60.', 'Writing the fraction upside down as e ÷ (e − 1).'),
  card(14, 'c5', 'Straight-line demand curve and revenue', 'At the middle point, e = 1, MR = 0 and TR is highest. Above it, demand is elastic and MR positive; below it, demand is inelastic and MR negative. For AR = a − bQ, MR = a − 2bQ.', 'With P = 24 − 2Q, MR = 24 − 4Q = 0 at Q = 6, where TR is ₹ 72.', 'Placing the elastic part on the lower half of the curve.'),
  card(15, 'c6', 'When to shut down', 'A firm should not produce if revenue does not cover total variable cost, that is, if price is below AVC. Minimum AVC is the shut-down price. Fixed cost is there either way, and shutting down is temporary.', 'With AVC ₹ 50 and a price of ₹ 45, stopping limits the loss to fixed cost.', 'Using ATC as the test, and closing a firm that covers its variable cost.'),
  card(16, 'c6', 'What a price covers', 'Price below minimum AVC: shut down. Between minimum AVC and minimum ATC: variable cost and part of fixed cost. At minimum ATC: normal profit. Above minimum ATC: supernormal profit.', 'With minimum AVC ₹ 40 and minimum ATC ₹ 55, a price of ₹ 48 gives a loss, but the firm produces.', 'Treating normal profit as a loss, or as a surplus.'),
  card(17, 'c6', 'Profit-maximising output', 'A firm expands while MR exceeds MC and stops where MR = MC. Beyond it, each unit adds more to cost than to revenue.', 'With MR = 150 − 6Q and MC = 30 + 2Q, 120 = 8Q and Q = 15.', 'Setting AR = MC, or stopping at the highest TR.'),
  card(24, 'c10', 'Aims other than the highest profit', 'Largest sales, steady prices, a bigger market share, a target return on capital, keeping competitors out, and ethical prices that build a good name.', 'A cement firm changes its price only once a year so that it can plan stock and finance: it wants steady prices.', 'Taking the highest profit as the only aim a firm can have.'),
  card(25, 'c10', 'Prices built on cost or return', 'Cost-plus: cost and a percentage for profit. Absorption: the full cost, with a share of fixed cost, and profit. Marginal-cost: equal to the extra cost of one more unit. Target: worked back from the return wanted on investment.', 'A chair costs ₹ 800; with 25% added the price is ₹ 1,000.', 'Mixing up cost-plus and target pricing: one starts from cost, the other from the return on capital.'),
  card(26, 'c10', 'Limit, penetration and skimming pricing', 'A limit price is kept low by a firm in the market to stop others from entering. A penetration price is low at first to win buyers and is raised later. A skimming price does the opposite: it is high at first and comes down later.', 'A sole maker holds its price down so that no rival starts; a new tea brand sells cheaply in its first months.', 'Calling every low price a penetration price.'),
  card(27, 'c10', 'Prices aimed at buyers', 'Psychological: a figure such as ₹ 999 that seems smaller. High-low: regular prices high, a few items cut through offers. Dynamic: changes all the time with demand, mostly online. Price discrimination: different buyers pay different prices for the same thing.', 'A taxi app raises its fare at rush hour: dynamic pricing.', 'Taking a price of ₹ 999 as a real discount.'),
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
  options: [string, string, string, string];
  answer: OptionId;
  errors: Partial<Record<OptionId, { mistake: string; why: string; key?: true }>>;
}

const IDS: OptionId[] = ['a', 'b', 'c', 'd'];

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

const MR_RULE = 'MR = AR × (e − 1) ÷ e, where e is the price elasticity of demand.';
const IGNORE_SIGN = 'Elasticity is stated as a positive number (ignore the minus sign).';
const handwritten: Question[] = [
  hw({
    n: 2,
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'In which period can a firm change all its factors and the scale of production?',
    conventions: [],
    hints: ['No factor stays fixed.'],
    working: [['Reasoning', 'All factors can be varied only in the long period, so supply can fully adjust to demand.']],
    explanation: 'In the long period every factor can be changed, the size of the plant included, so supply can adjust fully.',
    options: ['The very short period', 'The short period', 'The long period', 'No period at all'],
    answer: 'c',
    errors: {
      a: { mistake: 'Described a period of fixed supply as flexible.', why: 'In the very short period supply cannot change.' },
      b: { mistake: 'Took the short period as enough.', why: 'In the short period, some factors remain fixed.', key: true },
      d: { mistake: 'Thought factors can never all change.', why: 'They can change in the long period.' },
    },
  }),
  hw({
    n: 3,
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'What is a perfectly competitive firm’s degree of control over price?',
    conventions: [],
    hints: ['Such a firm is one of very many sellers of an identical product.'],
    working: [['Reasoning', 'The firm sells at the market price and cannot change it, so it has no control.']],
    explanation: 'A perfectly competitive firm is a price taker, with infinite elasticity of demand for its product.',
    options: ['Very considerable', 'Some', 'Complete, within its own area', 'None'],
    answer: 'd',
    errors: {
      a: { mistake: 'Gave the monopoly result.', why: 'Very considerable control belongs to a monopolist.' },
      b: { mistake: 'Gave the result for imperfect markets.', why: 'Some control belongs to monopolistic competition and oligopoly; identical products with very many sellers leave none.', key: true },
      c: { mistake: 'Gave a firm power that the market denies it.', why: 'With identical products, buyers go elsewhere if a firm charges more.' },
    },
  }),
  hw({
    n: 4,
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'A firm’s total revenue is ₹ 2,400 on 40 units and ₹ 2,419 on 41 units. What is the marginal revenue of the 41st unit?',
    conventions: ['Marginal revenue is the change in total revenue from one more unit.'],
    hints: ['Subtract one total from the other.'],
    working: [['Marginal revenue', '₹ 2,419 − ₹ 2,400 = ₹ 19']],
    explanation: 'The 41st unit adds ₹ 19 to total revenue, even though AR at 41 units is ₹ 59.',
    options: ['₹ 59', '₹ 60', '₹ 19', '₹ 2,419'],
    answer: 'c',
    errors: {
      a: { mistake: 'Found average revenue at 41 units.', why: 'TR ÷ Q gives AR; MR is the change in TR.', key: true },
      b: { mistake: 'Found average revenue at 40 units.', why: 'MR is the change in TR, not the old price.' },
      d: { mistake: 'Stopped at total revenue.', why: 'Total revenue is not the addition from the last unit.' },
    },
  }),
  hw({
    n: 5,
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A firm’s price is ₹ 90 and the price elasticity of demand at that price is 3. What is its marginal revenue?',
    conventions: [MR_RULE, IGNORE_SIGN],
    hints: ['AR is the price.'],
    working: [['Marginal revenue', '₹ 90 × (3 − 1) ÷ 3 = ₹ 60']],
    explanation: 'With e above 1, MR is positive and below AR.',
    options: ['₹ 135', '₹ 60', '₹ 30', '₹ 180'],
    answer: 'b',
    errors: {
      a: { mistake: 'Turned the fraction upside down.', why: 'The rule is AR × (e − 1) ÷ e.', key: true },
      c: { mistake: 'Dropped the −1.', why: 'The top of the fraction is e − 1, not 1.' },
      d: { mistake: 'Did not divide by e.', why: 'The rule divides by e as well.' },
    },
  }),
  hw({
    n: 6,
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A firm’s price is ₹ 40 and the price elasticity of demand at that price is 0.50. What is its marginal revenue?',
    conventions: [MR_RULE, IGNORE_SIGN],
    hints: ['With e below 1, watch the sign.'],
    working: [['Marginal revenue', '₹ 40 × (0.50 − 1) ÷ 0.50 = −₹ 40']],
    explanation: 'Demand is inelastic here, so one more unit lowers total revenue.',
    options: ['₹ 40', '−₹ 20', '₹ 120', '−₹ 40'],
    answer: 'd',
    errors: {
      a: { mistake: 'Dropped the minus sign.', why: 'With e below 1, e − 1 is negative, so MR is negative.', key: true },
      b: { mistake: 'Did not divide by e.', why: 'The rule divides by e as well.' },
      c: { mistake: 'Used e + 1.', why: 'The top of the fraction is e − 1.' },
    },
  }),
  hw({
    n: 7,
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A competitive firm’s minimum AVC is ₹ 70 and its minimum ATC is ₹ 95. The market price is ₹ 80. What should it do in the short run, and with what result?',
    conventions: ['Costs are the short-run costs of the firm.'],
    hints: ['Compare price with minimum AVC first.'],
    working: [['Comparison', '₹ 80 is above minimum AVC of ₹ 70 and below minimum ATC of ₹ 95.']],
    explanation: 'The firm covers variable cost and part of fixed cost, so producing beats stopping.',
    options: ['Shut down, as price is below ATC', 'Produce, at a loss smaller than fixed cost', 'Produce, at normal profit', 'Produce, at supernormal profit'],
    answer: 'b',
    errors: {
      a: { mistake: 'Used ATC as the test for shutting down.', why: 'The test is AVC; ₹ 10 a unit is left over towards fixed cost.', key: true },
      c: { mistake: 'Took covering AVC as covering all cost.', why: 'Normal profit needs price to reach minimum ATC.' },
      d: { mistake: 'Took any price above AVC as a surplus.', why: 'Supernormal profit needs price above minimum ATC.' },
    },
  }),
  hw({
    n: 11,
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A firm has AR = 150 − 3Q and MC = 30 + 2Q, in rupees. What output maximises its profit?',
    conventions: ['For a straight-line AR = a − bQ, MR = a − 2bQ.'],
    hints: ['Write MR first, then set MR = MC.'],
    working: [['MR = MC', '150 − 6Q = 30 + 2Q, so 120 = 8Q and Q = 15']],
    explanation: 'Profit is greatest where MR = MC, at 15 units.',
    options: ['24 units', '25 units', '15 units', '20 units'],
    answer: 'c',
    errors: {
      a: { mistake: 'Set AR = MC.', why: 'An extra unit adds MR to revenue, not AR.', key: true },
      b: { mistake: 'Set MR = 0.', why: 'That output gives highest revenue, not highest profit.' },
      d: { mistake: 'Ignored the rise in MC.', why: 'The Q term in MC must be kept.' },
    },
  }),
  hw({
    n: 12,
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'The marginal revenues of a firm’s first four units are ₹ 50, ₹ 40, ₹ 30 and ₹ 20. What is its average revenue at four units?',
    conventions: ['Total revenue is the sum of marginal revenues.'],
    hints: ['Find total revenue first.'],
    working: [
      ['Total revenue', '₹ 50 + ₹ 40 + ₹ 30 + ₹ 20 = ₹ 140'],
      ['Average revenue', '₹ 140 ÷ 4 = ₹ 35'],
    ],
    explanation: 'TR = ΣMR, and AR = TR ÷ Q, so AR stays above the last unit’s MR.',
    options: ['₹ 20', '₹ 35', '₹ 140', '₹ 50'],
    answer: 'b',
    errors: {
      a: { mistake: 'Took the last MR as AR.', why: 'With a falling price, MR lies below AR.', key: true },
      c: { mistake: 'Stopped at total revenue.', why: 'AR is total revenue ÷ units.' },
      d: { mistake: 'Took the first unit’s MR.', why: 'That is AR at one unit; at four units the price is lower.' },
    },
  }),
  hw({
    n: 13,
    conceptId: 'c10',
    difficulty: 'medium',
    text: 'A lamp costs ₹ 640 to make. The maker follows cost-plus pricing and adds 25% of cost. What is the selling price?',
    conventions: ['The percentage is taken on cost.'],
    hints: ['Find 25% of the cost, then add it to the cost.'],
    working: [
      ['Profit added', '25% of ₹ 640 = ₹ 160'],
      ['Selling price', '₹ 640 + ₹ 160 = ₹ 800'],
    ],
    explanation: 'Cost-plus pricing adds a percentage of cost to the cost itself, which gives ₹ 800.',
    options: ['₹ 800', '₹ 665', '₹ 160', '₹ 853'],
    answer: 'a',
    errors: {
      b: { mistake: 'Added 25 rupees in place of 25%.', why: 'The addition is 25% of ₹ 640, which is ₹ 160.' },
      c: { mistake: 'Stopped at the profit added.', why: 'The selling price is the cost and the profit together.' },
      d: { mistake: 'Took the 25% on the selling price.', why: 'That needs ₹ 640 ÷ 0.75; here the percentage is on cost.', key: true },
    },
  }),
  hw({
    n: 14,
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A flower seller has 60 garlands for a festival evening, and no more can be made that day. Many more buyers than usual come. What happens?',
    conventions: ['Garlands left over at night have no value.'],
    hints: ['Can supply change that evening?'],
    working: [['Reasoning', 'Supply is fixed at 60, so the rise in demand can only push up the price.']],
    explanation: 'This is a very short period market: supply cannot move, so demand decides the price.',
    options: ['Supply rises and the price stays the same', 'The price rises and supply rises too', 'The price rises while supply stays at 60', 'The price falls, as many buyers have come'],
    answer: 'c',
    errors: {
      a: { mistake: 'Treated it as a long period market.', why: 'There is no time to make more garlands.' },
      b: { mistake: 'Treated it as a short period market.', why: 'Even variable factors cannot add to the stock that evening.', key: true },
      d: { mistake: 'Reversed the effect of demand on price.', why: 'More buyers for the same stock push the price up.' },
    },
  }),
];

// ---------------------------------------------------------------- ladder

const hwIds = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

const ladder = [
  lessonLevel(T, 1, 'Lesson: what a market really is'),
  cardsLevel(T, 2, 'Cards: markets, revenue and pricing'),
  questionLevel(T, 3, 'recognition', 'Spot the idea', 10, 0.8, {
    templateIds: ['E08.market-meaning', 'E08.market-classes', 'E08.structure-feature', 'E08.revenue-terms', 'E08.behavioural-principle', 'E08.pricing-strategy-in-a-scene'],
    handwrittenIds: hwIds(2, 3),
  }),
  questionLevel(T, 4, 'practice', 'First calculations and effects', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(2, 3, 4) }),
  questionLevel(T, 5, 'guided', 'Guided practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(5) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Revenue, elasticity and shutting down', 10, 0.7, {
    templateIds: ['E08.structure-traits', 'E08.mr-from-price-schedule', 'E08.highest-revenue-output', 'E08.mr-from-ar-elasticity', 'E08.shutdown-decision'],
    handwrittenIds: hwIds(6, 7),
  }),
  questionLevel(T, 7, 'medium', 'Markets, aims and pricing', 10, 0.7, {
    templateIds: ['E08.classify-example', 'E08.structure-traits', 'E08.pricing-two-statements', 'E08.aim-behind-a-price'],
    handwrittenIds: hwIds(13, 14),
  }),
  questionLevel(T, 8, 'complex', 'Harder problems', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(11, 12) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium', 'complex'], handwrittenIds: hwIds(5) }),
  questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 20, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Market', definition: 'Buyers and sellers in contact with one another, through which goods and services change hands.' },
  { term: 'Perfect competition', definition: 'Very many buyers and sellers of an identical good, with no control over price.' },
  { term: 'Imperfect competition', definition: 'Monopoly, duopoly, oligopoly and monopolistic competition.' },
  { term: 'Cost-plus pricing', definition: 'Adding a percentage for profit to the cost of the product.' },
  { term: 'Limit pricing', definition: 'Keeping the price low so that new firms do not enter.' },
  { term: 'Penetration pricing', definition: 'Starting with a low price to win a share of the market, and raising it later.' },
  { term: 'Target pricing', definition: 'Setting the price that earns a chosen return on the money invested.' },
  { term: 'Total revenue', definition: 'The money a firm realises from its sales: P × Q.' },
  { term: 'Average revenue', definition: 'Revenue per unit: TR ÷ Q, which equals price.' },
  { term: 'Marginal revenue', definition: 'The change in total revenue from selling one more unit.' },
  { term: 'Shut-down price', definition: 'Minimum average variable cost; below it a firm stops production in the short run.' },
  { term: 'Normal profit', definition: 'Zero economic profit: revenue just covers all costs.' },
  { term: 'Supernormal profit', definition: 'Positive economic profit: revenue above all costs.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P04',
    unitId: 'P04-M2',
    unitTitle: 'Forms of market',
    title: 'Forms of market and revenue',
    summary:
      'What a market is and how markets are classified, the four market structures, total, average and marginal revenue and their link with elasticity, when a firm produces and how much, the aims of a firm, and its pricing strategies.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
