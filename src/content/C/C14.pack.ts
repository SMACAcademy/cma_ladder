/**
 * C14 Cost Accounting Standards 13 to 24: the topic pack. Service centres and pollution control, selling
 * cost and revenue, depreciation, interest, research and royalty, joint cost with quality and
 * manufacturing cost, and overburden. All wording is our own.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C14';

const concepts: Concept[] = [
  { id: 'c1', title: 'Standards 13 to 24 at a glance', oneLiner: 'Service, pollution, selling; depreciation, interest, research; joint cost, royalty, quality; manufacturing, overburden, revenue.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Service centres, pollution (CAS 13, 14)', oneLiner: 'Each centre and each kind of pollution is costed by itself; a certain future clean-up is estimated now.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'Selling cost and revenue (CAS 15, 24)', oneLiner: 'Lasting campaigns are spread and warranty is estimated; revenue is net, and other income stays out.', links: ['c5', 'c7'] },
  { id: 'c4', title: 'Depreciation (CAS 16)', oneLiner: 'Cost less residual value over the useful life; no revaluation, no impairment, no idle months.', links: ['c6', 'c8'] },
  { id: 'c5', title: 'Interest and financing (CAS 17)', oneLiner: 'A separate item of cost of sales; interest for a plant being built joins the plant.', links: ['c3', 'c4'] },
  { id: 'c6', title: 'Research and royalty (CAS 18, 20)', oneLiner: 'Improvement of present products goes to production; one-time fees are spread; brands belong to sales.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'Joint cost, quality, making (CAS 19, 21, 22)', oneLiner: 'Joint cost by units, net value or estimate; prevention and appraisal; all resources used in making.', links: ['c2', 'c6'] },
  { id: 'c8', title: 'Overburden (CAS 23)', oneLiner: 'A developed mine charges the ore at the standard stripping ratio, whatever the actual ratio is.', links: ['c4', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

const X = { units: 10_000, works: 9_00_000, machine: 11_00_000, residual: 1_00_000, life: 10, idle: 3, fee: 6_00_000, expected: 1_20_000, quality: 40_000, treat: 30_000, sludge: 20, burial: 500, scrap: 5000, admin: 50_000, campaign: 2_00_000, years: 2, freight: 20_000, interest: 35_000, subsidy: 5000 };
export const YEAR = (() => {
  const perYear = (X.machine - X.residual) / X.life;
  const depreciation = (perYear * (12 - X.idle)) / 12;
  const knowhow = (X.fee / X.expected) * X.units;
  const pollution = X.treat + X.sludge * X.burial;
  const production = X.works + depreciation + knowhow + X.quality + pollution - X.scrap;
  const selling = X.campaign / X.years + X.freight;
  const interest = X.interest - X.subsidy;
  return { depreciation, idle: perYear - depreciation, knowhow, pollution, production, selling, interest, sales: production + X.admin + selling + interest };
})();
const n = (x: number) => r(x).replace('₹ ', '');

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A plant made 400 tonnes of ash this year. Its licence obliges it to bury the ash after three years, at an expected ₹ 150 a tonne. What does CAS 14 want in the cost statement of this year?',
    hints: ['Is the cost certain? Which year caused it?'],
    working: '400 × ₹ 150 = ₹ 60,000. The duty is binding, and the ash of this year is its cause.',
    explanation: 'An estimated cost of ₹ 60,000 is included now, and the basis of the estimate is disclosed.',
    choices: [
      ['Nothing, because no money is paid yet', 'Waited for the payment.', 'A future cost that is certain is estimated by the pollution of each period.', 'key'],
      ['₹ 20,000, a third of the amount', 'Spread the cost over the three years of waiting.', 'All of this ash was made this year.'],
      '₹ 60,000, as an estimate',
      ['₹ 60,000, as an abnormal cost', 'Took the cost for abnormal.', 'Ash comes with every tonne burnt, so its burial is normal.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A machine cost ₹ 5,40,000. Its residual value is ₹ 60,000 and its life is 8 years. In the books it was revalued, and the yearly depreciation rose to ₹ 75,000. Using the straight-line method, what does CAS 16 allow as the charge to products for a full year of use?',
    hints: ['Does a revaluation change what was paid?'],
    working: '(₹ 5,40,000 − ₹ 60,000) ÷ 8 = ₹ 60,000.',
    explanation: 'It is ₹ 60,000. The further ₹ 15,000 comes from the revaluation and is not assigned to products.',
    choices: [
      '₹ 60,000',
      ['₹ 75,000', 'Took the charge from the books.', 'Higher depreciation due to a revaluation stays out of cost.', 'key'],
      ['₹ 67,500', 'Did not deduct the residual value.', 'Only cost less residual value is spread.'],
      ['₹ 15,000', 'Gave the part that is left out.', 'The question asks for the charge.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**From making to selling**',
      'CAS 1 to 12 follow the cost sheet from material to repairs. CAS 13 to 24 take up what is left: the centres that serve others, the environment, selling, assets, borrowed money, knowledge, products born together, quality, mines and, at the end, revenue.',
      '',
      'Their build is the same: scope, terms, measurement, assignment, presentation, disclosure. The common rules are the same too. **Subsidies and recoveries** are deducted. **Abnormal cost, fines, damages and imputed cost** stay out. **Finance cost** stays out of every head but its own. A cost that can be traced goes to its cost object. The rest is shared by **cause and effect** or by **benefits received**.',
      '',
      'So learn for each standard only its special point. The table gives it in one line.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'CAS 13 to 24: subject and the special point',
      head: ['Standard', 'Subject', 'Special point'],
      rows: [
        ['CAS 13', 'Cost of service cost centre', 'Each centre by itself; utilities and repairs are elsewhere'],
        ['CAS 14', 'Pollution control cost', 'Certain future cost is estimated now; social cost stays out'],
        ['CAS 15', 'Selling and distribution overheads', 'Warranty is estimated; campaigns are spread'],
        ['CAS 16', 'Depreciation and amortisation', 'On cost, not on a revalued amount; idle time is abnormal'],
        ['CAS 17', 'Interest and financing charges', 'A separate item of cost of sales'],
        ['CAS 18', 'Research and development costs', 'Unrelated research goes to reconciliation'],
        ['CAS 19', 'Joint costs', 'Units, net realisable value or technical estimate'],
        ['CAS 20', 'Royalty and technical know-how fee', 'Process: production. Brand: sales. Mine: material'],
        ['CAS 21', 'Quality control', 'Prevention and appraisal'],
        ['CAS 22', 'Manufacturing cost', 'Written for goods that bear excise duty'],
        ['CAS 23', 'Overburden removal cost', 'Standard stripping ratio; revised in 2024'],
        ['CAS 24', 'Treatment of revenue', 'Net sales realisation; other income stays out'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'The special points explained',
    steps: [
      { title: 'Service centres and pollution: CAS 13 and 14', md: 'A canteen, a laboratory or a computer cell is a cost object. Its cost follows use. A service to another unit bears distribution cost too. A service to another company adds administrative overheads, and one to outsiders adds marketing overheads. For pollution, record what is spent as it is spent. **Estimate** a future clean-up that is reasonably certain, by the pollution of each period. Do not record what only a future law may ask. Harm to outsiders, called **social cost**, is left out. If the cost can be traced to a process and not to a product, the products share it by the **pollutant** each causes.' },
      { title: 'Selling cost and revenue: CAS 15 and 24', md: 'Distribution begins when the product is ready to leave. It takes in transport, depots and repacking there. Cost after the sale, such as **warranty**, is estimated. Technical help in installing a machine sold is a cost of production. Revenue is **net sales realisation**: after discounts and indirect taxes. By-products and scrap, net of further cost, reduce the cost of the main goods. Subsidies on goods sold are revenue from operations. Dividends, rent and profit on assets are **other income**, and the costing profit leaves them out.' },
      { title: 'Depreciation: CAS 16', md: 'Depreciable amount = cost − residual value. Useful life is a number of years or of units. Depreciation starts when the asset is **available for use**, so a stand-by set is depreciated even if it never runs. If a machine in use has to stop, after a fire or a strike, the charge for those months is an **abnormal cost**. The method follows the pattern of benefit. For a right such as a patent, the residual value is nil unless a buyer or an active market exists, and the life is never more than the contract allows, nor more than 10 years. An addition that becomes a part of the asset shares its **remaining** life. A regulated industry follows the rates of its regulator.' },
      { title: 'Interest: CAS 17', md: 'Include interest, bank fees, the finance part of a finance lease, and exchange loss so far as it replaces interest. Deduct an interest subsidy. Interest on a **qualifying asset** joins the cost of that asset. Penal interest, interest for investments and assumed interest are left out. Interest on a tax paid late is not treated as penal. Hedging by derivatives is outside the standard.' },
      { title: 'Research and royalty: CAS 18 and 20', md: 'Work that improves a present product or process is a cost of production. If it takes several periods and brings a distinctly new product, it is collected and **amortised** once production starts. Research unrelated to such improvement goes to the **reconciliation statement**. A one-time fee for know-how is spread over the expected output. If a royalty cannot be traced, share it by units produced, units sold or sales value.' },
      { title: 'Joint cost, quality and making: CAS 19, 21 and 22', md: 'First deduct the net value of scrap from the joint cost. Then share it by physical units, by **net realisable value at split-off** (sales less later cost), or by technical estimates. Quality control cost is the cost of conformance: **prevention** and **appraisal**. Share it by tests or another measure of benefit. Manufacturing cost counts all the resources in the goods, free inputs from the buyer too, and leaves out interest and a royalty on sales. Few goods still bear excise duty, so CAS 4 is now met far more often than CAS 22.' },
      { title: 'Overburden: CAS 23', md: '**Stripping ratio** = overburden in m³ ÷ ore in tonnes. The **standard** ratio covers the whole life of the mine and is reviewed at least every five years. The **current** ratio covers one year: add advance stripping at the start to the rock removed, and deduct advance stripping at the end. Removal in the development phase is capitalised. Afterwards the ore of each year is charged at the standard ratio, whatever the current ratio may be. The difference from the books goes to the reconciliation statement.' },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: from works cost to cost of sales',
    md: [
      `Rohini Enamels made and sold ${n(X.units)} pans. Material, pay and works overheads came to ${r(X.works)}. Its machine cost ${r(X.machine)}, with a residual value of ${r(X.residual)} and a life of ${X.life} years, and it stood idle for ${X.idle} months after a fire. Know-how was bought once for ${r(X.fee)}, for about ${n(X.expected)} pans. Training and testing cost ${r(X.quality)}. Cleaning waste water cost ${r(X.treat)}, and ${X.sludge} tonnes of sludge must be buried later at ${r(X.burial)} a tonne. Scrap brought ${r(X.scrap)}.`,
      '',
      `Administrative overheads, for the general management of the firm, were ${r(X.admin)}, a campaign for ${X.years} years cost ${r(X.campaign)}, and freight outward ${r(X.freight)}. Interest was ${r(X.interest)}, and a state refunded ${r(X.subsidy)} of it. A dividend of ₹ 12,000 was received.`,
      '',
      `Two items do not appear below: depreciation of ${r(YEAR.idle)} for the idle months, which is abnormal, and the dividend, which is other income.`,
    ].join('\n'),
    table: {
      caption: 'Cost of 10,000 pans (₹)',
      head: ['Item', 'Working', 'Amount', 'Standard'],
      rows: [
        ['Material, pay, overheads', 'As given', n(X.works), 'CAS 3, 6, 7'],
        ['Depreciation', '1,00,000 × 9 ÷ 12', n(YEAR.depreciation), 'CAS 16'],
        ['Know-how', '10,000 × 5', n(YEAR.knowhow), 'CAS 20'],
        ['Quality control', 'As given', n(X.quality), 'CAS 21'],
        ['Pollution control', '30,000 + 20 × 500', n(YEAR.pollution), 'CAS 14'],
        ['Less: Scrap', 'As sold', n(X.scrap), 'CAS 24'],
        ['**Cost of production**', '₹ 110 a pan', `**${n(YEAR.production)}**`, 'CAS 4'],
        ['Administrative overheads', 'General management', n(X.admin), 'CAS 11'],
        ['Selling and distribution', '1,00,000 + 20,000', n(YEAR.selling), 'CAS 15'],
        ['Interest', '35,000 − 5,000', n(YEAR.interest), 'CAS 17'],
        ['**Cost of sales**', '₹ 130 a pan', `**${n(YEAR.sales)}**`, 'All'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Old books and new texts**',
      'Several of these standards were amended after GST came, and the explanation in CAS 23 was changed in 2024. The present text charges the standard ratio in every year, whatever the actual ratio is, and shows the gap in the reconciliation statement. An older answer may treat the gap in another way.',
      '',
      '**CAS 25 on the valuation of inventory** was approved in February 2026. This paper’s syllabus stops at CAS 24, so it is only good to know that it exists.',
      '',
      '**What to disclose.** Beside the common points of CAS 1 to 12, remember these: the basis of an estimate of future clean-up cost; the variation between the standard and the current stripping ratio; the value given to by-products; the cost of abandoned research; and sales to related parties with the basis of the price.',
      '',
      '**In a written answer**, name the head, state the treatment, and give the reason. The number of the standard helps, but the reason matters more.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why charge rock that was not moved this year?**',
      'A mine has to move 3 m³ of rock for each tonne of ore, taken over its whole life. In one year it digs far ahead and moves 5 m³. In the next it raises the ore already uncovered and moves only 1 m³.',
      '',
      'With actual figures, the ore of the first year would look very dear and that of the second very cheap, though the ore and the mine are the same. The standard ratio gives both years 3 m³ a tonne.',
      '',
      'The same idea stands behind the spread campaign, the estimated warranty and the know-how charged by output. **Cost follows the benefit and not the date of payment.**',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'CAS 13 to 18 by number', '13 service centre, 14 pollution control, 15 selling and distribution, 16 depreciation, 17 interest, 18 research and development.', 'Warranty: CAS 15.', 'Exchanging CAS 16 and CAS 17.'),
  card('c1', 'CAS 19 to 24 by number', '19 joint costs, 20 royalty and know-how, 21 quality control, 22 manufacturing cost, 23 overburden, 24 revenue.', 'Stripping ratio: CAS 23.', 'Taking CAS 22 for intangible assets. They belong to CAS 16.'),
  card('c2', 'Cost of a service centre', 'Material, pay, utilities and related overheads, less recoveries and grants. No finance cost, no imputed cost.', 'Workshop cost ₹ 2,00,000 less ₹ 20,000 from outsiders.', 'Putting power or repairs here. CAS 8 and CAS 12 deal with them.'),
  card('c2', 'Service to unit, group company, outsider', 'Another unit: add distribution cost. Another company: add administrative overheads too. Outsider: add marketing overheads as well.', 'Cost 300, sending 20, administration 30, marketing 10: 320, 350, 360.', 'Adding marketing overheads to a transfer within the company.'),
  card('c2', 'Future clean-up cost', 'Reasonably certain, because law or a commitment binds: estimate it now, by the pollution of the period. Only possible: do not record it.', '400 t of ash at ₹ 150: ₹ 60,000 now.', 'Waiting for the payment.'),
  card('c2', 'Social cost of pollution', 'Harm borne by outsiders. It is left out of general purpose cost statements.', 'Lost catch of fishermen downstream.', 'Recording an economist’s estimate as a cost.'),
  card('c3', 'Selling or distribution?', 'Selling: winning orders, collecting money, warranty and service after sale. Distribution: from the time the goods are ready to leave until they reach the buyer.', 'Repacking at a depot: distribution.', 'Adding detention charges on lorries.'),
  card('c3', 'Installing a machine sold', 'If technical help is needed, the expense is a part of the cost of production.', 'Engineers who set up a press at the buyer’s works.', 'Treating it as distribution.'),
  card('c3', 'Net sales realisation', 'Revenue from operations after discounts and indirect taxes.', '₹ 1,180 billed with ₹ 180 tax, rebate ₹ 50: ₹ 950.', 'Including the tax collected.'),
  card('c3', 'Other income', 'Dividends, rent, profit on assets, old provisions written back. Not in the profit as per cost accounts.', 'Dividend ₹ 12,000: reconciliation only.', 'Treating a subsidy on units sold as other income. It is revenue from operations.'),
  card('c4', 'Depreciable amount', 'Cost less residual value, spread over the useful life in years or units.', '(₹ 5,40,000 − ₹ 60,000) ÷ 8 = ₹ 60,000.', 'Spreading the full cost.'),
  card('c4', 'Three things CAS 16 keeps out of product cost', 'Extra depreciation from a revaluation; impairment loss; depreciation while an asset lies idle.', 'Idle 3 months of 12: a quarter is abnormal.', 'Charging the figure from the books without a check.'),
  card('c4', 'Life of a patent or licence', 'Not more than the legal period, not more than 10 years, and shorter if it will be used for less. Residual value is nil unless a buyer or a market exists.', 'Right for 15 years, use for 6: 6 years.', 'Deducting a hoped-for price.'),
  card('c4', 'Addition to a machine', 'If it becomes a part of the machine: remaining life of the machine. If it can be used by itself: its own life.', 'New head fixed to a press with 4 years left: 4 years.', 'Giving every addition a fresh life.'),
  card('c5', 'Where interest is shown', 'As a separate item of cost of sales, net of any subsidy.', '₹ 35,000 − ₹ 5,000 refunded = ₹ 30,000.', 'Putting it in the cost of production.'),
  card('c5', 'Kept out of interest charges', 'Penal interest, damages, interest for investments, imputed interest. Interest for a qualifying asset joins the asset.', 'Interest while a plant is being built: cost of the plant.', 'Including interest assumed on own capital.'),
  card('c6', 'Research and development: where?', 'Improves a present product or process: cost of production. Not related: reconciliation statement. Done for a client: cost of that service.', 'Trials that raise the yield of a kiln: production.', 'Charging unrelated research to products.'),
  card('c6', 'Royalty: where?', 'Process or product know-how: cost of production. Brand or trademark: cost of sales. Mining right: cost of material.', '2% of sales for a name: cost of sales.', 'Placing every royalty under direct expenses of production.'),
  card('c6', 'One-time know-how fee', 'Spread it over the expected output or benefit.', '₹ 6,00,000 for 1,20,000 units: ₹ 5 a unit.', 'Dividing by years when output varies.'),
  card('c7', 'Sharing joint cost', 'Physical units, net realisable value at split-off, or technical estimates. Deduct net scrap first.', 'Sales ₹ 1,00,000 less later cost ₹ 20,000: value ₹ 80,000.', 'Using sales value without deducting the later cost.'),
  card('c7', 'Quality control cost', 'Cost of conformance: prevention and appraisal. Shared by benefits, such as the number of tests.', 'Training and inspection: yes. Rework: no.', 'Adding replacements and rework.'),
  card('c7', 'Rework, reject, spoilage', 'Rework can be brought up to standard. A reject cannot. Spoilage cannot be put right at a sensible cost.', 'Repainted door; cracked glass.', 'Using the three words for the same thing.'),
  card('c8', 'Stripping ratio', 'Overburden in m³ ÷ ore in tonnes. Standard: for the whole life. Current: for one year.', '3:1 means 3 m³ of rock for a tonne of ore.', 'Turning the ratio upside down.'),
  card('c8', 'Overburden charge of a year', 'Ore raised × standard ratio × cost for a m³. The gap from the books goes to reconciliation.', '10,000 t × 3 × ₹ 50 = ₹ 15,00,000.', 'Charging the cost of the rock really moved.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'A firm’s cost sheet shows interest on its cash credit under factory overheads. What does CAS 17 ask for?',
    hints: ['Does interest help to make the goods, or to finance them?'],
    working: 'Interest is a cost of finance. The standard shows it as a separate item of cost of sales.',
    explanation: 'It should be shown separately, as an item of cost of sales.',
    choices: [
      ['Leave it there, but show its rate', 'Accepted interest as a production cost.', 'Finance cost is kept out of overheads.', 'key'],
      ['Move it to administrative overheads', 'Placed it with general management.', 'CAS 11 leaves finance cost out as well.'],
      'Show it as a separate item of cost of sales',
      ['Leave it out of the cost of sales', 'Treated it like a penalty.', 'Interest really paid for operations is a part of cost of sales.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A press has 6 years of life left. A new control unit costing ₹ 1,80,000 is built into it and cannot be used without it. The maker says such a unit could work for 10 years. What is the yearly depreciation of the unit by the straight-line method, with no residual value?',
    hints: ['What happens to the unit when the press is scrapped?'],
    working: 'The unit becomes a part of the press, so it shares the remaining 6 years. ₹ 1,80,000 ÷ 6 = ₹ 30,000.',
    explanation: 'It is ₹ 30,000 a year, over the remaining life of the press.',
    choices: [
      ['₹ 18,000', 'Used the life of the unit by itself.', 'It cannot be used once the press is gone.', 'key'],
      '₹ 30,000',
      ['₹ 22,500', 'Took the average of the two lives.', 'Only the remaining life of the press matters.'],
      ['₹ 45,000', 'Used 4 years, the difference of the two lives.', 'The press will work for 6 more years.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'In one year a paint maker spent ₹ 3,00,000 on trials that cut the drying time of its present paint, ₹ 2,00,000 on a study of rare plants with no link to paint, and ₹ 1,50,000 on a formula developed for a client who pays for it. How much enters the cost of production of its paint under CAS 18?',
    conventions: ['The trials brought only an improvement of the present paint.'],
    hints: ['Ask for each: does the paint of today gain from it?'],
    working: 'Trials: ₹ 3,00,000, charged to production. Study: reconciliation statement. Formula: cost of the service sold.',
    explanation: '₹ 3,00,000 enters the cost of production.',
    choices: [
      ['₹ 5,00,000', 'Included the study.', 'Research with no link to a product or process goes to the reconciliation statement.', 'key'],
      ['₹ 4,50,000', 'Included the formula made for the client.', 'It is the cost of a service sold to the client.'],
      ['₹ 6,50,000', 'Included all three.', 'Only the trials helped the paint.'],
      '₹ 3,00,000',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'Over its life a mine will move 60 lakh m³ of overburden and raise 20 lakh tonnes of ore. This year it raised 1 lakh tonnes and moved 3,60,000 m³ at ₹ 80 for a m³. Which statement describes the cost statement of the year under CAS 23?',
    hints: ['Find the standard ratio, then the rock that belongs to this year’s ore.'],
    working: 'Standard ratio: 60 ÷ 20 = 3. Rock for the ore raised: 3,00,000 m³. Charge: ₹ 2,40,00,000. Spent: ₹ 2,88,00,000. Difference: ₹ 48,00,000.',
    explanation: '₹ 2,40,00,000 is charged, and ₹ 48,00,000 goes to the reconciliation statement.',
    choices: [
      ['It charges ₹ 2,88,00,000, as this was really spent', 'Used the actual ratio of the year.', 'The standard ratio is used in every year.', 'key'],
      ['It charges ₹ 2,88,00,000, and ₹ 48,00,000 is disclosed', 'Charged the actual cost and only mentioned the gap.', 'The charge itself follows the standard ratio.'],
      'It charges ₹ 2,40,00,000, and ₹ 48,00,000 goes to reconciliation',
      ['It charges ₹ 80,00,000, as one m³ belongs to each tonne', 'Left the ratio out.', 'Three cubic metres belong to each tonne.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'The joint cost of two products is ₹ 5,00,000. Product P sells for ₹ 6,00,000 after a further cost of ₹ 2,00,000. Product Q sells for ₹ 4,00,000 at split-off. A by-product brings ₹ 60,000, after a further cost of ₹ 20,000 that is not yet deducted. By net realisable value, what joint cost does P bear?',
    hints: ['Settle the by-product first, then the values at split-off.'],
    working: 'Joint cost: ₹ 5,00,000 − (₹ 60,000 − ₹ 20,000) = ₹ 4,60,000. Values: P ₹ 4,00,000 and Q ₹ 4,00,000. P bears half: ₹ 2,30,000.',
    explanation: 'P bears ₹ 2,30,000.',
    choices: [
      ['₹ 2,76,000', 'Used the sales values without the further cost of P.', 'The value at split-off is ₹ 6,00,000 − ₹ 2,00,000.', 'key'],
      ['₹ 2,50,000', 'Left out the by-product.', 'Its net value reduces the joint cost.'],
      '₹ 2,30,000',
      ['₹ 2,20,000', 'Deducted the by-product before its further cost.', 'Its value is ₹ 60,000 − ₹ 20,000.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from service centres to revenue'),
  cardsLevel(T, 2, 'Cards: numbers, terms and treatments'),
  questionLevel(T, 3, 'recognition', 'Know the standards', 10, 0.8, {
    templateIds: ['C14.which-standard', 'C14.match-number-and-title', 'C14.kind-of-revenue', 'C14.treat-the-interest', 'C14.where-research-and-royalty-go', 'C14.kind-of-quality-cost', 'C14.tf-selling-and-revenue'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First practice', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Rules with the hints open', 8, 0.7, {
    templateIds: ['C14.pollution-cost-now-or-later', 'C14.true-about-selling-and-revenue', 'C14.true-about-depreciation', 'C14.true-about-interest', 'C14.true-about-research-and-royalty', 'C14.true-about-joint-and-manufacturing-cost', 'C14.true-about-overburden'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'From rule to figure', 10, 0.7, {
    templateIds: ['C14.rate-of-a-service-centre', 'C14.effluent-cost-of-a-product', 'C14.profit-as-per-cost-accounts', 'C14.amortisation-of-a-right', 'C14.interest-shared-by-funds-used', 'C14.development-cost-for-a-year', 'C14.quality-control-cost-of-a-product', 'C14.manufacturing-cost', 'C14.overburden-cost-of-the-year', 'C14.current-stripping-ratio'],
  }),
  questionLevel(T, 7, 'medium', 'Rules and figures together', 10, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Service cost centre', definition: 'A centre that works for other centres and not on the product itself, such as a laboratory or a canteen.' },
  { term: 'Social cost', definition: 'Harm from an activity that falls on outsiders and not on the entity.' },
  { term: 'Marketing overheads', definition: 'Selling overheads and distribution overheads together.' },
  { term: 'Net sales realisation', definition: 'Revenue from operations after discounts and indirect taxes.' },
  { term: 'Residual value', definition: 'What an asset is expected to bring at the end of its useful life, less the cost of disposal.' },
  { term: 'Impairment loss', definition: 'The amount by which the book value of an asset is more than can be recovered from it.' },
  { term: 'Qualifying asset', definition: 'An asset that needs a long time to get ready for use or sale.' },
  { term: 'Penal interest', definition: 'Extra interest charged as a penalty for paying late.' },
  { term: 'Split-off point', definition: 'The stage of a process at which joint products can be told apart.' },
  { term: 'Cost of conformance', definition: 'Money spent to prevent defects and to check quality.' },
  { term: 'Overburden', definition: 'Earth and rock that lie over a mineral and have to be moved to reach it.' },
  { term: 'Advance stripping', definition: 'Overburden removed beyond what the mineral raised so far needs.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P08',
    unitId: 'P08-M3',
    unitTitle: 'Cost Accounting Standards (CAS 1 to CAS 24)',
    title: 'Cost Accounting Standards 13 to 24',
    summary:
      'Service cost centres, pollution control, selling and distribution overheads, depreciation and amortisation, interest and financing charges, research and development, joint costs, royalty and know-how, quality control, manufacturing cost, overburden removal and the treatment of revenue: how each is measured, assigned, presented and disclosed, with short computations.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
