/**
 * V06 Social cost benefit analysis: the topic pack. The view of the firm and the view of society, transfers, shadow prices,
 * the UNIDO and the Little-Mirrlees approach, the social rate of discount, and a statement with external effects.
 */
import { annuityFactor } from '@/engine/finance/investment';
import { incomeWeight, socialRate, valueOfSaving } from '@/engine/investment/social';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { bridge } from './V06.drawing';

const T = 'V06';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Two views of one project', oneLiner: 'The firm counts rupees paid and received. Society counts what is won and what is given up.', links: ['c2', 'c8'] },
  { id: 'c2', title: 'Transfers', oneLiner: 'Taxes, duties, subsidies and interest move money inside the country and use up nothing.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Shadow prices of goods', oneLiner: 'Ask where the extra quantity comes from: other users, new output, imports or lost exports.', links: ['c2', 'c4', 'c6'] },
  { id: 'c4', title: 'The shadow wage', oneLiner: 'What the country gives up when a worker joins the project, not what is paid.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'The UNIDO approach', oneLiner: 'Five stages, from the financial result to merit goods, measured in consumption.', links: ['c6', 'c7'] },
  { id: 'c6', title: 'The Little-Mirrlees approach', oneLiner: 'All goods at border prices, measured in free income of the State.', links: ['c3', 'c5'] },
  { id: 'c7', title: 'The social rate of discount', oneLiner: 'Time preference plus growth, or what the money would earn for society elsewhere.', links: ['c5', 'c8'] },
  { id: 'c8', title: 'External effects and the statement', oneLiner: 'Harm and help to others get a line, and the result is tested where values are rough.', links: ['c1', 'c7'] },
];

// ---------------------------------------------------------------- the worked example, in ₹ lakh

export const FIRM = { sales: 300, materials: 90, skilled: 40, unskilled: 60, taxes: 30, outlay: 500 };
export const SOCIETY = { sales: 300, materials: 90, skilled: 40, unskilled: 36, dust: 15, ash: 9, outlay: 460 };
export const RATE = socialRate(2, 1.6, 5);
export const FACTORS = { firm: annuityFactor(14, 10, 3), society: annuityFactor(RATE, 10, 3) };
const one = (x: number): number => Math.round(x * 10) / 10;
export const FLOWS = {
  firm: FIRM.sales - FIRM.materials - FIRM.skilled - FIRM.unskilled - FIRM.taxes,
  society: SOCIETY.sales - SOCIETY.materials - SOCIETY.skilled - SOCIETY.unskilled - SOCIETY.dust + SOCIETY.ash,
};
export const NPV = { firm: one(FLOWS.firm * FACTORS.firm - FIRM.outlay), society: one(FLOWS.society * FACTORS.society - SOCIETY.outlay) };
export const GRANT = one((FIRM.outlay - FLOWS.firm * FACTORS.firm) / FACTORS.firm / 0.75);
export const SAVED = valueOfSaving(15, 0.4, 10);
export const WEIGHT = incomeWeight(60, 40);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A firm pays ₹ 5 lakh a year to the State: ₹ 3 lakh are a tax on its land, and ₹ 2 lakh are a fee for lifting its waste, which costs the State ₹ 2 lakh. How much of this belongs in the social statement?',
    hints: ['For which of the two payments does somebody do work?'],
    working: 'The tax is a transfer. The fee stands for lorries, fuel and work that are used up.',
    explanation: '₹ 2 lakh. It is not the receiver that matters, but whether anything is used up.',
    choices: [
      ['Nothing, as both go to the State', 'Took every payment to the State for a transfer.', 'Lifting waste uses up real things.', 'key'],
      ['₹ 5 lakh', 'Counted all that the firm pays.', 'The tax on land uses up nothing.'],
      ['₹ 3 lakh', 'Counted the wrong part.', 'The tax is the transfer.'],
      '₹ 2 lakh',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'In the example, what would change in the **social** statement if the State paid the firm a grant of ₹ 25 lakh a year?',
    hints: ['Who pays the grant?'],
    working: 'The firm gets 25 more, taxpayers have 25 less. No brick more is made, and no dust less.',
    explanation: 'Nothing. A grant changes who gains. It can still be worth paying, because without it the plant is not built.',
    choices: [
      ['The yearly benefit would rise by ₹ 25 lakh', 'Counted a transfer as a benefit.', 'The money comes from other people in the country.', 'key'],
      'Nothing, as a grant is a transfer',
      ['The yearly benefit would fall by ₹ 25 lakh', 'Saw only those who pay.', 'The firm receives what they pay.'],
      ['The outlay would fall by the present value of the grant', 'Took the grant off the outlay.', 'The plant uses up the same things as before.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The same project, seen by two pairs of eyes**',
      'The topics before this one ask: is the project good for the owners? **Social cost benefit analysis** (SCBA) asks: is it good for the country? It does not replace the financial result. It starts from it and corrects it where rupees paid and received give a wrong picture:',
      '- **Transfers.** Taxes, customs duty, subsidies and interest paid inside the country move money from one pocket to another. Nothing is used up, so they are left out.',
      '- **Prices that mislead.** With idle labour, scarce foreign exchange or a powerful seller, the market price does not show what society gives up. It is replaced by a **shadow price**.',
      '- **External effects.** Dust, noise or a better road touch people who are no party to the project. They get a line of their own.',
      '- **Who gains, and when.** A rupee may count more for poor families, or if it is saved. Later rupees are discounted at a **social rate**.',
      '',
      'Private firms use SCBA too. It shows early where protest or new rules may come from, and it is a good basis when they ask the State for land or support.',
      '',
      '**When does a tax stay in?** If the project takes a **fixed** supply of a taxed good from other users, these users were ready to pay the price **with** tax. That price is what society gives up. If more of the good is produced or imported, the tax comes out. Sales are seen in the same way: goods that **add** to the supply at home count at what buyers pay for them, with tax.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: bricks from fly ash (₹ lakh)',
    md: [
      'Rakh Bricks Ltd can build a plant that turns the ash of a power station into bricks. It would run for 10 years. The firm discounts at 14%, society at 10%.',
      '',
      '**What society sees differently**',
      '- The outlay of 500 holds customs duty of 40.',
      '- Taxes and royalty of 30 a year are transfers.',
      '- Unskilled workers get 60. Before, they produced only 36 on small farms.',
      '- Dust harms the harvest next to the plant: 15 a year.',
      '- The power station needs fewer ash ponds. This saves it 9 a year.',
      '',
      '**Annuity factors:** 5.216 at 14%, 6.145 at 10%.',
      '**Firm:** 80 × 5.216 − 500 = **−₹ 82.7 lakh**. It will not build.',
      '**Society:** 128 × 6.145 − 460 = **₹ 326.6 lakh**. The country would gain, and even at 14% it would.',
      '',
      '**What to do about the gap.** The firm is short of 82.7 ÷ 5.216 = 15.9 a year after tax. With tax at 25%, a yearly grant of about ₹ 21.1 lakh would close the gap. A part of it could come from the power station, which saves 9.',
    ].join('\n'),
    table: {
      caption: 'Yearly figures and outlay in both statements',
      head: ['Item', 'Firm', 'Society', 'Reason'],
      rows: [
        ['Sales', '300', '300', 'Buyers pay what the bricks are worth to them'],
        ['Materials', '−90', '−90', 'Free of tax, at fair prices'],
        ['Skilled wages', '−40', '−40', 'Taken from other work'],
        ['Unskilled wages', '−60', '−36', 'Shadow wage'],
        ['Taxes and royalty', '−30', 'none', 'Transfer'],
        ['Dust', 'none', '−15', 'External harm'],
        ['Fewer ash ponds', 'none', '9', 'External help'],
        ['**Yearly surplus**', '**80**', '**128**', 'Sum of the lines above'],
        ['Outlay', '500', '460', 'Without customs duty'],
      ],
    },
  },
  { type: 'diagram', svg: bridge, alt: 'Six bars for the yearly surplus in ₹ lakh. The firm has 80. Taxes add 30, the lower cost of labour adds 24, the ash ponds saved add 9, and the dust takes away 15. The last bar shows 128 for society.' },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Shadow prices: ask where it comes from**',
      '- **Taken from other users** (fixed supply): what they would have paid, with tax.',
      '- **Produced in addition at home:** what it costs society to make, without tax.',
      '- **Imported in addition:** the price at the port with freight and insurance (**CIF**), and the way to the site.',
      '- **Exported less:** the price at the port of loading (**FOB**), less the way to the port that is saved.',
      'The same questions work for an output: does it add to supply, replace other producers, replace imports, or go abroad?',
      '',
      '**Foreign exchange.** If it is scarce, the market rate is too low. A **premium** raises all flows in foreign exchange, those that come in and those that go out.',
      '',
      '**Labour.** The **shadow wage** is the output given up elsewhere, on the average of all sources of workers, and what the move to the site costs. A low shadow wage is how new jobs enter the sum. Wages are never a benefit on top of the output.',
      '',
      '**The social rate of discount.** One way starts from **time preference**: impatience + elasticity × growth of consumption per head. With 2%, 1.6 and 5%, this gives 2 + 8 = 10%. The other way asks what the money would earn for society in other projects. Flows at constant prices need a rate in real terms.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'The UNIDO approach: five stages, one figure after the other',
    steps: [
      { title: 'Financial profitability', md: 'The net present value of the project at market prices, as the firm sees it.' },
      { title: 'Economic (shadow) prices', md: 'Transfers go out, shadow prices and external effects come in. The result is the net benefit in domestic currency, with **consumption** as the yardstick.' },
      { title: 'Savings and investment', md: 'Where a country saves too little, a rupee saved is worth more than one consumed. If it yields 15% for good, 40% of each yield is invested again, and the social rate is 10%, then ₹ 1 saved = 0.6 × 15 ÷ (10 − 0.4 × 15) = **₹ 2.25**. Add only the premium: 1.25 for each rupee that the project adds to savings. The formula takes all three rates as fixed for good, and a small change in one of them moves the result a lot. So test it with other values.' },
      { title: 'Distribution of income', md: 'Each group’s gain gets a weight, for instance (base income ÷ its income) to the power of an elasticity. With a base of ₹ 60,000, an income of ₹ 40,000 and an elasticity of 1, the weight is 1.5. Add gain × (weight − 1).' },
      { title: 'Merit and demerit goods', md: 'Vaccines are worth more to society than buyers pay, cigarettes less. Add value of the output × (social value ÷ economic value − 1).' },
    ],
  },
  {
    type: 'text',
    md: [
      '**The Little-Mirrlees approach**',
      'It has the same aim and also uses a shadow wage. Its yardstick is different: **uncommitted income of the State, in free foreign exchange**. So every item is brought to **border prices**:',
      '- **Traded goods** stand at their CIF or FOB price.',
      '- **Non-traded goods**, such as transport or building work, are split into traded goods, labour, taxes and a rest. A **conversion factor** brings each part to border prices. Taxes get nil.',
      '- **Labour** gets a shadow wage, also at border prices. If wages are consumed and the State is short of savings, a part of this consumption is added as a cost.',
      '- The rate of discount is called the **accounting rate of interest**. It is set so that the projects that pass just use up the money for public investment.',
      '',
      '**The two side by side.** UNIDO works in home prices, so it **raises** foreign exchange with a shadow exchange rate. Little-Mirrlees works in border prices, so it **lowers** home goods with conversion factors. UNIDO treats savings and distribution in stages of their own. Little-Mirrlees builds them into its shadow wage and its yardstick. With the same assumptions, both call the same projects good.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why show the financial result at all, if the social one decides?**',
      'Because somebody has to run the project. A plant that is good for the country but loses money will close, unless someone fills the gap. The two results together say what to do:',
      '- both above nil: let it be built;',
      '- only the social one above nil: look for support, or put the wrong price right;',
      '- only the private one above nil: a tax, a filter or a refusal may be needed;',
      '- both below nil: leave it.',
      'And if the result hangs on one rough value, say so. Show how large the harm may become before the project fails. This helps more than a figure that looks exact.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'What does SCBA ask?', 'Is the country better off with the project than without it?', 'Bricks from ash: firm −82.7, society 326.6 (₹ lakh).', 'Asking how much the firm gives to good causes.'),
  card('c1', 'Why do private and social results differ?', 'Transfers, prices that mislead, external effects, and views on who gains and when.', 'Idle labour: wage 60, output given up 36.', 'Naming only pollution.'),
  card('c1', 'Social NPV above nil, private NPV below nil', 'Worth having, but no one will run it without support or a better price.', 'A bus line to hill villages.', 'Dropping the project.'),
  card('c2', 'Transfer payment', 'Money moves inside the country, and nothing is used up. It is left out.', 'Income tax, customs duty, subsidy.', 'Counting a subsidy as a benefit.'),
  card('c2', 'When does a tax stay in the price of an input?', 'When a fixed supply is taken from other users. They would have paid the price with tax.', 'Power taken from small workshops.', 'Taking out the tax in every case.'),
  card('c2', 'Interest in the social statement', 'To lenders at home: left out, as discounting covers the waiting. Sent abroad: a cost to the country.', 'A loan from an Indian bank: no line.', 'Charging interest and discounting too.'),
  card('c2', 'Compensation for a loss', 'The loss is the cost. The payment only shifts it.', 'Lost harvest 30, paid 30: enter 30 once.', 'Entering both.'),
  card('c3', 'Shadow price', 'Worth of a good to society, used where the market price misleads.', 'Foreign exchange with a premium of 10%.', 'Taking it for a price that someone pays.'),
  card('c3', 'Input taken from other users', 'Value it at what they would have paid.', 'Water of a dry river.', 'Using the cost of making it.'),
  card('c3', 'Input imported in addition', 'CIF price and transport to the site, without duty.', 'CIF 200, transport 10: 210.', 'Adding the customs duty.'),
  card('c3', 'Input that would have been exported', 'FOB price less the way to the port that is saved.', '61,000 − 2,000 = ₹ 59,000 a tonne.', 'Using the lower price at home.'),
  card('c3', 'Premium on foreign exchange', 'Applies to all flows in foreign exchange, in and out.', '(Exports − imported inputs) × 1.10.', 'Raising the exports only.'),
  card('c4', 'Shadow wage', 'Output given up elsewhere, averaged over all sources, and the cost of the move.', '60% × 200 + 40% × 0 + 30 = ₹ 150 a day.', 'Leaving out those who had no work.'),
  card('c4', 'How do new jobs enter SCBA?', 'Through a low shadow wage, that is, a low cost.', 'Wage 60, shadow wage 36: 24 more for society.', 'Adding the wages to the benefits.'),
  card('c5', 'Five stages of the UNIDO approach', 'Financial result, shadow prices, savings, income distribution, merit and demerit goods.', 'Cigarettes are marked down in the last stage.', 'Starting with the weights.'),
  card('c5', 'Worth of a rupee saved', 'Part consumed × yield ÷ (social rate − part invested again × yield).', '0.6 × 15 ÷ (10 − 6) = 2.25.', 'Adding 2.25 instead of the premium of 1.25.'),
  card('c5', 'Income weight', '(Base income ÷ income of the group) to the power of the elasticity.', '60 ÷ 40 = 1.5 at an elasticity of 1.', 'Turning the fraction round.'),
  card('c6', 'Yardsticks (numeraires) of the two approaches', 'UNIDO: present consumption, in home prices. Little-Mirrlees: uncommitted income of the State, at border prices.', 'UNIDO raises exchange, Little-Mirrlees lowers home goods.', 'Mixing the two price levels.'),
  card('c6', 'Conversion factor', 'Accounting (border) price for ₹ 1 of the home price. Nil for taxes.', 'Transport 50 at 0.8: 40.', 'Leaving local goods at market prices.'),
  card('c7', 'Social rate from time preference', 'Impatience + elasticity × growth of consumption per head.', '2 + 1.6 × 5 = 10%.', 'Taking the rate of the firm’s bank.'),
  card('c7', 'Effect of a low social rate', 'Late benefits count for more: dams, forests, schools.', '₹ 60 crore in 40 years: 1.9 today at 9%, 8.5 at 5%.', 'Hiding the rate in the report.'),
  card('c8', 'External effect', 'Harm or help to people who are no party to the project.', 'Dust on fields, bees in an orchard.', 'Entering nil because there is no bill.'),
  card('c8', 'Rule of half', 'Old trips gain the full fall in cost, new trips half of it on the average.', '₹ 40 × (1,000 + 400 ÷ 2) = ₹ 48,000.', 'Giving new trips the full gain.'),
  card('c8', 'Harm that is hard to value', 'Work out how large it may be before the social NPV falls to nil.', '₹ 900 a family and year: likely to be more?', 'Leaving the line empty.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A project has a private NPV of ₹ 8 crore. It pays taxes with a present value of ₹ 3 crore and harms a lake by ₹ 12 crore. All else is priced rightly, and both NPVs use the same rate. What is the social NPV?',
    hints: ['Add back what is a transfer. Take off what others lose.'],
    working: '8 + 3 − 12 = −1.',
    explanation: '−₹ 1 crore. The project pays for its owners, but the country loses by it.',
    choices: [
      ['−₹ 4 crore', 'Left out the taxes.', 'They have lowered the private NPV, but they stay in the country.', 'key'],
      '−₹ 1 crore',
      ['₹ 11 crore', 'Left out the lake.', 'Harm to others is a cost to society.'],
      ['−₹ 7 crore', 'Took the taxes off a second time.', 'The private NPV is after tax already.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A plant will use 1,000 tonnes of steel a year. The home price is ₹ 60,000 a tonne, including tax of ₹ 8,000. Home mills are fully used, and each extra tonne in the country is imported at ₹ 48,000 (CIF). Transport from the port to the plant costs ₹ 3,000 a tonne. What is the yearly cost to society?',
    hints: ['Where does the extra tonne come from?'],
    conventions: ['Foreign exchange has no premium. Transport is free of tax.'],
    working: '1,000 × (48,000 + 3,000) = ₹ 5,10,00,000.',
    explanation: '₹ 510 lakh. No matter which mill sells to the plant, the country imports 1,000 tonnes more.',
    choices: [
      ['₹ 520 lakh', 'Took the home price without tax.', 'That would fit if home mills produced more.', 'key'],
      ['₹ 600 lakh', 'Took the price that the plant pays.', 'It holds a transfer, and the steel comes from abroad.'],
      ['₹ 480 lakh', 'Left out the way from the port.', 'Transport uses up fuel and work.'],
      '₹ 510 lakh',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'The market rate is ₹ 80 for US $ 1. Planners hold that a dollar is really worth ₹ 100. A project earns US $ 2,00,000 net a year and uses home goods worth ₹ 1,20,00,000. UNIDO: 2,00,000 × 100 − 1,20,00,000 = ₹ 80,00,000. In the Little-Mirrlees approach, all home goods get the conversion factor 80 ÷ 100 = 0.8. What does this approach show?',
    hints: ['Which side is changed now, the dollars or the home goods?'],
    working: '2,00,000 × 80 − 1,20,00,000 × 0.8 = 1,60,00,000 − 96,00,000 = ₹ 64,00,000.',
    explanation: '₹ 64,00,000 at border prices. This is 0.8 × ₹ 80,00,000: the same project on another scale, with the same sign.',
    choices: [
      ['₹ 40,00,000', 'Changed neither side.', '1,60,00,000 − 1,20,00,000 leaves the scarcity of exchange out.', 'key'],
      '₹ 64,00,000',
      ['₹ 1,04,00,000', 'Changed both sides.', 'With dollars at ₹ 100 and home goods at 0.8, the scarcity is counted twice.'],
      ['₹ 80,00,000', 'Expected the same figure.', 'The yardsticks differ, so the figures do too.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A country expects its consumption per head to grow by 5% a year. Its planners use an impatience of 1% and an elasticity of 1.4. A new forecast says that consumption will grow by 2% only. What does this mean for a reservoir with benefits that come late?',
    hints: ['Work out the social rate before and after.'],
    working: 'Before: 1 + 1.4 × 5 = 8%. After: 1 + 1.4 × 2 = 3.8%.',
    explanation: 'The rate falls to 3.8%. Later generations will be less rich than was thought, so a benefit for them weighs more.',
    choices: [
      ['It looks worse, as slower growth means less money for reservoirs', 'Mixed up the budget and the rate.', 'The question is what later benefits are worth.', 'key'],
      ['Nothing, as growth of consumption is no part of the project', 'Overlooked the link to the rate.', 'Growth is a part of the social rate.'],
      'It looks better, as the social rate falls from 8% to 3.8%',
      ['It looks better, as the social rate rises from 3.8% to 8%', 'Took the change the wrong way round.', 'A rise would hurt late benefits.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'After the second UNIDO stage, a project shows ₹ 50 lakh. It moves ₹ 40 lakh of income (present value) from a rich group, which saves 50% of it, to a poor group, which saves 10%. A rupee saved is worth ₹ 1.50 of consumption. The weights for income are 0.8 for the rich and 1.4 for the poor. What is the value after the fourth stage?',
    conventions: ['Third stage: change in savings × premium. Fourth stage: change of each group’s income × (weight − 1).'],
    hints: ['Savings fall. By how much?', 'The rich lose 40, the poor gain 40.'],
    working: 'Savings: 40 × (0.10 − 0.50) = −16, × 0.50 = −8. Distribution: 40 × 0.4 − 40 × (−0.2) = 16 + 8 = 24. 50 − 8 + 24 = 66.',
    explanation: '₹ 66 lakh. Help for the poor lowers savings here, so the two stages pull in different directions. Showing them one by one makes this plain.',
    choices: [
      ['₹ 74 lakh', 'Left out the fall in savings.', 'The rich would have saved more of this money.', 'key'],
      ['₹ 82 lakh', 'Added the effect on savings.', 'Savings fall, so this stage takes value away.'],
      '₹ 66 lakh',
      ['₹ 50 lakh', 'Took a shift of income for no effect.', 'That holds in the second stage only. Savings and weights change the picture.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: a project in the eyes of the country'),
  cardsLevel(T, 2, 'Cards: transfers, shadow prices and stages'),
  questionLevel(T, 3, 'recognition', 'What counts, and at which stage?', 10, 0.8, { templateIds: ['V06.does-it-count-for-society', 'V06.match-social-terms', 'V06.true-of-the-social-view', 'V06.stage-of-the-unido-approach'] }),
  questionLevel(T, 4, 'practice', 'First shadow prices and the social rate', 10, 0.7, { templateIds: ['V06.import-at-its-border-price', 'V06.wage-bill-at-shadow-wages', 'V06.social-rate-of-discount', 'V06.does-it-count-for-society'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Where does it come from?', 8, 0.7, { templateIds: ['V06.value-by-its-source', 'V06.foreign-exchange-at-a-premium', 'V06.shadow-wage-from-its-sources', 'V06.from-private-to-social-profit'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Two approaches, transfers and weights', 10, 0.7, { templateIds: ['V06.which-approach-says-so', 'V06.home-good-at-border-prices', 'V06.gain-with-income-weights', 'V06.tf-transfers'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Rates, statements and slips', 10, 0.7, { templateIds: ['V06.three-statements-on-rates-and-weights', 'V06.what-is-wrong-in-the-statement', 'V06.from-private-to-social-profit', 'V06.shadow-wage-from-its-sources'] }),
  questionLevel(T, 8, 'complex', 'Whole projects, support and advice', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 230 }),
];

const glossary = [
  { term: 'Social cost benefit analysis', definition: 'Appraisal of a project by what the whole country gains and gives up because of it. Short: SCBA.' },
  { term: 'Transfer payment', definition: 'A payment inside the country for which nothing is used up or made, such as a tax or a subsidy.' },
  { term: 'Shadow price', definition: 'Worth of a good or service to society, used where the market price misleads. In the Little-Mirrlees approach it is called accounting price.' },
  { term: 'Shadow wage', definition: 'What society gives up when a worker joins a project: output lost elsewhere and the cost of the move.' },
  { term: 'Border price', definition: 'Price of a traded good at the port: CIF for imports, FOB for exports.' },
  { term: 'Shadow exchange rate', definition: 'Worth of a unit of foreign exchange to the country in home prices. It is above the market rate when foreign exchange is scarce.' },
  { term: 'UNIDO approach', definition: 'Method of the United Nations Industrial Development Organization: five stages, in domestic currency, with consumption as the yardstick.' },
  { term: 'Little-Mirrlees approach', definition: 'Method that states all costs and benefits at border prices, with uncommitted income of the State as the yardstick.' },
  { term: 'Numeraire', definition: 'The yardstick in which all costs and benefits of an appraisal are stated.' },
  { term: 'Conversion factor', definition: 'Border price of a good for each rupee of its home price.' },
  { term: 'Accounting rate of interest', definition: 'Rate of discount in the Little-Mirrlees approach. It shows how fast the value of the State’s free income falls over time, and is set so that the projects that pass just use up the money for public investment.' },
  { term: 'Social rate of discount', definition: 'Rate at which society weighs later benefits and costs against earlier ones.' },
  { term: 'External effect', definition: 'Gain or harm for people who are no party to a project. Also called externality.' },
  { term: 'Merit good', definition: 'A good that is worth more to society than its buyers would pay, such as a vaccine. A demerit good, such as a cigarette, is worth less.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M1',
    unitTitle: 'Investment decisions, project planning and control',
    title: 'Social cost benefit analysis',
    summary: 'A project in the eyes of the country: why private and social results differ, transfers such as taxes and subsidies, shadow prices for goods, foreign exchange and labour, the five stages of the UNIDO approach, the Little-Mirrlees approach, the social rate of discount, external effects, and a social cost benefit statement with advice.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
