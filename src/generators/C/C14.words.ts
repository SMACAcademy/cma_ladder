/**
 * C14 word templates: standards 13 to 24 as a set (c1), service centres and pollution control (c2), selling
 * cost and revenue (c3), depreciation (c4), interest (c5), research and royalty (c6), joint cost, quality
 * and manufacturing cost (c7) and overburden (c8). Every bank is our own wording of present rules.
 */
import type { Template } from '../api';
import { twoMarks } from './C10.shared';
import { named, pairs } from './C13.shared';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Category, type Fact } from './costing.shared';

// ---------------------------------------------------------------- c1

const std = (n: number, means: string): Category => ({ label: named(n), means });

const which = classifyTemplate({
  id: 'C14.which-standard',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    s13: std(13, 'CAS 13 is about centres that serve others, such as a laboratory, a workshop or a canteen.'),
    s14: std(14, 'CAS 14 is about keeping air, water and soil clean.'),
    s15: std(15, 'CAS 15 is about selling goods and taking them to the buyer.'),
    s16: std(16, 'CAS 16 is about spreading the cost of an asset over its useful life.'),
    s17: std(17, 'CAS 17 is about the cost of borrowed money.'),
    s18: std(18, 'CAS 18 is about seeking new knowledge and turning it into products or processes.'),
    s19: std(19, 'CAS 19 is about costs shared by products that come out of one process.'),
    s20: std(20, 'CAS 20 is about payments for using another’s asset or technical knowledge.'),
    s21: std(21, 'CAS 21 is about preventing defects and testing output.'),
    s22: std(22, 'CAS 22 is about the total cost of making goods for excise purposes.'),
    s23: std(23, 'CAS 23 is about removing the earth and rock that lie over a mineral.'),
    s24: std(24, 'CAS 24 is about sales and other income in a cost statement.'),
  },
  ask: 'Which standard deals with this question first of all?',
  hints: ['Name the kind of cost or income, then the standard.'],
  items: [
    item('A dispensary treats the workers of three plants. What did it cost, and how is it shared?', 's13', 's21', 'A dispensary serves other centres, so it is a service cost centre.'),
    item('The computer cell works for all the shops of a mill. By what measure does each shop bear its cost?', 's13', 's16', 'It is a service cost centre, charged by the use made of it.'),
    item('Dirty water from a dye house is cleaned before it leaves the works. Which products bear the cost?', 's14', 's13', 'Treating waste water is pollution control.'),
    item('Ash must be buried safely two years from now. Is a cost recorded today?', 's14', 's18', 'Certain future disposal cost is estimated for each period.'),
    item('A two-year campaign makes a brand known. How much of it belongs to this year?', 's15', 's20', 'Advertising is a selling overhead, and a lasting benefit is spread.'),
    item('Where does the expected cost of repairs under a warranty appear?', 's15', 's21', 'Warranty is a cost after the sale, so it is a selling overhead.'),
    item('A loom will weave 9 lakh metres before it is sold as scrap. What does one metre bear?', 's16', 's22', 'The cost of the loom is spread over its useful life in units.'),
    item('A press stood idle for five months after a fire. Is its yearly charge a normal cost?', 's16', 's13', 'The charge for an idle asset is treated as abnormal by the standard on depreciation.'),
    item('A bank charges a commitment fee on an unused loan limit. Under what head does it fall?', 's17', 's20', 'A commitment fee is a cost of arranging finance.'),
    item('A state refunds a part of the interest on a term loan. How is the refund shown?', 's17', 's24', 'It reduces interest and financing charges.'),
    item('A team looks for a new dye and may find nothing. Does its cost enter the products of today?', 's18', 's14', 'It is research, and it is not linked with a present product.'),
    item('One crushing gives oil and cake. What part of the crushing cost does the oil bear?', 's19', 's22', 'The cost up to the split-off point is a joint cost.'),
    item('A mine owner is paid ₹ 90 for each tonne taken out. Under which head does this fall?', 's20', 's23', 'It is a royalty for a mining right. It then forms part of the cost of material.'),
    item('Inspectors test every tenth valve. How is their cost shared among five kinds of valve?', 's21', 's19', 'Testing is a quality control cost.'),
    item('Ore lies under 30 metres of rock. How much of the digging does a tonne of ore bear?', 's23', 's14', 'The cost of removing the rock is spread by the standard stripping ratio.'),
    item('A firm sells old machinery at a profit. Does this enter the profit shown by its cost accounts?', 's24', 's16', 'It is other income, which the standard on revenue leaves out.'),
    item('What is the revenue of a product after discounts and indirect taxes?', 's24', 's15', 'It is net sales realisation, which the standard on revenue defines.'),
  ],
});

const numbers = matchTemplate({
  id: 'C14.match-number-and-title', conceptId: 'c1', difficulty: 'easy',
  intro: 'Match each Cost Accounting Standard with its subject.',
  heads: ['Standard', 'Subject'],
  hints: ['CAS 13 to 15: service, pollution, selling. 16 to 18: depreciation, interest, research. 19 to 21: joint, royalty, quality. 22 to 24: manufacturing, overburden, revenue.'],
  pairs: pairs(13, 24),
});

// ---------------------------------------------------------------- c2

const pollution = classifyTemplate({
  id: 'C14.pollution-cost-now-or-later',
  conceptId: 'c2',
  difficulty: 'medium',
  cats: {
    now: { label: 'Pollution control cost, recorded as it is incurred', means: 'What the entity itself spends on control is recorded at the cost of the resources used.' },
    estimate: { label: 'Estimated and recorded now, though it is paid later', means: 'A future cost that is reasonably certain, because law or a commitment binds the firm, is estimated by the pollution caused in each period.' },
    wait: { label: 'Not a cost until it is certain and measurable', means: 'A future cost that only may arise, for instance from a law not yet made, is not recorded.' },
    social: { label: 'Left out, as a social cost borne by outsiders', means: 'Harm borne by outsiders cannot be measured by ordinary costing, so it is left out.' },
    other: { label: 'A cost, but under another head', means: 'Research and finance have standards of their own.' },
    never: { label: 'Left out, as a fine or as damages paid', means: 'Fines, penalties and damages paid by the entity are left out altogether.' },
  },
  ask: 'How does CAS 14 treat this?',
  hints: ['Has it been spent? If not, is it certain and can it be measured? Who bears it?'],
  items: [
    item('Chemicals used this month to clean waste water.', 'now', 'estimate', 'They are resources consumed in the activity now.'),
    item('Bill of a contractor who carried away the sludge of this quarter.', 'now', 'wait', 'Work done by contractors is a part of the cost, with any resources given to them.'),
    item('Yearly fee paid to a control board for registration.', 'now', 'never', 'It is an indirect cost of pollution control. A fee is not a fine.'),
    item('Filling an ash pond that the licence obliges us to restore when it is full.', 'estimate', 'wait', 'The duty is binding, so a cost per tonne of ash is recorded in each period.'),
    item('Burial of this year’s toxic waste two years from now, under a signed contract.', 'estimate', 'now', 'The cost is certain, and it is caused by the waste of this year.'),
    item('Extra filters that may be needed if a bill now under debate becomes law.', 'wait', 'estimate', 'It depends on a law that does not exist yet.'),
    item('A cleaning duty that some experts think a future government might impose.', 'wait', 'social', 'It is neither certain nor measurable today.'),
    item('Loss of catch suffered by fishermen downstream, for which nobody has claimed.', 'social', 'wait', 'It is a social cost, borne by outsiders.'),
    item('Poorer health of people who live near the chimney, valued by an economist’s model.', 'social', 'estimate', 'Models of social cost do not belong in a general purpose cost statement.'),
    item('Pay of scientists who look for a dye that causes no pollution.', 'other', 'now', 'It is a research and development cost.'),
    item('Interest on the loan for a new effluent plant, after the plant has started.', 'other', 'now', 'It goes with interest and financing charges.'),
    item('Fine for letting out untreated water.', 'never', 'now', 'Fines never form part of the cost.'),
    item('Damages paid to a farmer after a leak from a tank.', 'never', 'social', 'Damages paid to third parties are left out.'),
  ],
});

const SERVICE: Fact[] = [
  fact('Each service centre that can be identified is a cost object of its own.', 'All the service centres of an entity form a single cost object.', 'A canteen and a laboratory have different users, so each is costed by itself if it is material.'),
  fact('Utilities and repairs are left to other standards by CAS 13.', 'Utilities and repairs are the main subject of CAS 13.', 'CAS 8 deals with utilities and CAS 12 with repairs and maintenance.'),
  fact('A service given to outsiders also bears marketing overheads.', 'A service given to a sister unit also bears marketing overheads.', 'Units of the entity bear distribution cost. Only outsiders bear marketing overheads as well.'),
  fact('What outsiders pay for a service is deducted from the centre’s cost.', 'What outsiders pay for a service is added to the sales of the products.', 'Recoveries bring down the cost of the service cost centre.'),
  fact('The cost of keeping a stand-by service ready is included.', 'The cost of keeping a stand-by service ready is an abnormal cost.', 'Its committed cost is a part of the cost of the service.'),
  fact('Interest on a loan for the workshop is kept out of its cost.', 'Interest on a loan for the workshop is included in its cost.', 'Finance cost never enters the cost of a service cost centre.'),
  fact('Water, air and soil pollution are treated as distinct activities.', 'Water, air and soil pollution are always treated as one activity.', 'They are kept apart if each is material and can be identified.'),
  fact('Products share a treatment cost by the pollutant each of them causes.', 'Products share a treatment cost by the sales value of each of them.', 'The quantity of pollutant is the cause of the cost.'),
  fact('Research to find a cleaner process is a research and development cost.', 'Research to find a cleaner process is a pollution control cost.', 'Only the later cost of bringing it into commercial use joins pollution control.'),
  fact('A credit from selling recovered waste reduces pollution control cost.', 'A credit from selling recovered waste is shown as other income.', 'Credits and recoveries are deducted to reach the net cost.'),
  fact('The basis of an estimate of future clean-up cost is disclosed.', 'The basis of an estimate of future clean-up cost is kept secret.', 'A reader must be able to judge the estimate.'),
];

const serviceThree = statementsTemplate({
  id: 'C14.statements-service-and-pollution', conceptId: 'c2', difficulty: 'complex', about: 'service cost centres (CAS 13) and pollution control (CAS 14)', facts: SERVICE,
  hints: ['Ask for each: whose cost is it, what caused it, and is it certain?'],
});

// ---------------------------------------------------------------- c3

const revenue = classifyTemplate({
  id: 'C14.kind-of-revenue',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    main: { label: 'Revenue from the main goods or services', means: 'It is earned by selling what the entity mainly makes or does.' },
    operating: { label: 'Other operating revenue', means: 'It arises from ordinary activities, but not from the sale of the main goods or services.' },
    other: { label: 'Other income, left out of the cost accounts’ profit', means: 'It does not come from operations, so it does not enter profit as per cost accounts.' },
    reduce: { label: 'Deducted from a related cost', means: 'What comes in for one input, utility or element of cost reduces that cost.' },
  },
  ask: 'How does CAS 24 treat this receipt of a manufacturing company?',
  hints: ['Does it come from the main trade, beside the trade, from outside it, or in relief of one cost?'],
  items: [
    item('Sale of its pumps to a dealer in another state.', 'main', 'operating', 'Pumps are what the company makes.'),
    item('Export of its main product to a buyer in Nepal.', 'main', 'operating', 'Exports are shown apart from home sales, but they are sales of the main product.'),
    item('Charge for coating customers’ own sheets, which is one of its regular lines.', 'main', 'other', 'It is a service sold in the ordinary course.'),
    item('Incentive received from the government on its exports.', 'operating', 'other', 'It goes with the ordinary activity of selling abroad.'),
    item('Government subsidy for each tonne of its product sold at a controlled price.', 'operating', 'other', 'It is related to the product sold, so it is part of revenue from operations.'),
    item('Dividend on shares held as an investment.', 'other', 'operating', 'The company does not deal in shares.'),
    item('Profit on the sale of an old lorry.', 'other', 'operating', 'Selling an asset is not an operation.'),
    item('Rent from a shop that it owns and has let out.', 'other', 'main', 'Letting property is not its activity.'),
    item('Excess provision of an earlier year written back.', 'other', 'reduce', 'It belongs to an earlier period.'),
    item('Interest on a deposit with a bank.', 'other', 'operating', 'It is earned outside the business operations.'),
    item('Money from surplus steam supplied to a neighbour.', 'reduce', 'operating', 'It is adjusted against the cost of steam.'),
    item('State relief on the power bill of the works.', 'reduce', 'operating', 'It supports one element of cost, so that cost is reduced.'),
    item('Sale of surplus raw cotton to another mill.', 'reduce', 'main', 'It is adjusted against the cost of the material.'),
  ],
});

const SELLING: Fact[] = [
  fact('Cost of installing a machine for a buyer is a cost of production.', 'Cost of installing a machine for a buyer is a distribution cost.', 'The note to the definition says so for machinery that needs technical help.'),
  fact('A campaign with a lasting benefit is spread over the years served.', 'A campaign with a lasting benefit is charged in full at the start.', 'The cost follows the benefit on a rational basis.'),
  fact('Warranty cost is estimated on a reasonable basis.', 'Warranty cost is counted only when a claim comes in.', 'The sale causes the duty, so the cost belongs to the period of the sale.'),
  fact('Detention charges on lorries are left out of distribution cost.', 'Detention charges on lorries are included in distribution cost.', 'Demurrage, detention charges and penalties are excluded.'),
  fact('Repacking at a depot is a distribution overhead.', 'Repacking at a depot is a production overhead.', 'Work at a place of storage on the way to the buyer is a part of distribution.'),
  fact('A statement may use the name marketing overheads for both kinds.', 'A statement may use the name marketing overheads only for adverts.', 'Marketing overheads are selling and distribution overheads together.'),
  fact('Net sales realisation is taken after discounts and indirect taxes.', 'Net sales realisation is taken before discounts and indirect taxes.', 'Only what the entity keeps for its goods is its revenue.'),
  fact('Other income is left out of the profit as per cost accounts.', 'Other income is added to the profit as per cost accounts.', 'It appears only when costing profit is reconciled with financial profit.'),
  fact('Net sales of a by-product are adjusted against the joint cost.', 'Net sales of a by-product are added to the sales of the main goods.', 'Further processing cost is deducted first.'),
  fact('Net sales of scrap and rejects reduce the cost of the goods.', 'Net sales of scrap and rejects are left out of the cost accounts.', 'They are adjusted against the cost of production of the related goods.'),
  fact('Revenue is shown separately for exports and home sales.', 'Revenue is shown as one sum for exports and home sales.', 'Own goods, trading and services are kept apart as well.'),
];

const sellingTrue = factTemplate({
  id: 'C14.true-about-selling-and-revenue', conceptId: 'c3', difficulty: 'medium', about: 'selling cost (CAS 15) and revenue (CAS 24)', facts: SELLING,
  hints: ['When does the product become ready to go out? And what does the entity keep from a sale?'],
});
const tfSelling = tfTemplate({ id: 'C14.tf-selling-and-revenue', conceptId: 'c3', difficulty: 'easy', facts: SELLING, hints: ['Think of what the sale causes, and what the entity really keeps.'] });

// ---------------------------------------------------------------- c4

const DEPRECIATION: Fact[] = [
  fact('The depreciable amount is cost less residual value.', 'The depreciable amount is cost without any deduction.', 'What the asset will fetch at the end is not used up.'),
  fact('Extra depreciation caused by a revaluation is kept out of cost.', 'Extra depreciation caused by a revaluation is charged to cost.', 'A revaluation does not change what was paid for the asset.'),
  fact('Depreciation on a machine lying idle is an abnormal cost.', 'Depreciation on a machine lying idle is charged to the output.', 'The units made on other machines had no benefit from it.'),
  fact('A fire extinguisher is depreciated even if it is never used.', 'A fire extinguisher is depreciated only from its first use.', 'It is always held ready, so it counts as available for use.'),
  fact('An impairment loss is excluded from the cost of production.', 'An impairment loss is included in the cost of production.', 'It is not a part of the ordinary use of the asset.'),
  fact('Land is not depreciated, as its useful life is not limited.', 'Land is depreciated over the life of the building on it.', 'A depreciable asset must have a limited useful life.'),
  fact('A patent has no residual value unless a sale is assured.', 'A patent has a residual value of a tenth of its cost.', 'A buyer’s commitment or an active market is needed for any other figure.'),
  fact('Depreciation starts when the asset is ready for its use.', 'Depreciation starts when the asset is fully paid for.', 'It must be in the place and condition needed for working.'),
  fact('A part joined to an asset for good shares its remaining life.', 'A part joined to an asset for good has a new life of its own.', 'It cannot be used after the main asset ends. A separate part has its own life.'),
  fact('The method should follow the pattern in which benefits are used.', 'The method should give the lowest charge in the present year.', 'Straight line, diminishing balance or units of output may fit.'),
  fact('Methods and rates are reviewed at least once a year.', 'Methods and rates are fixed for good when an asset is bought.', 'If the pattern of use has changed, the method changes too.'),
];

const depreciationTrue = factTemplate({
  id: 'C14.true-about-depreciation', conceptId: 'c4', difficulty: 'medium', about: 'depreciation and amortisation (CAS 16)', facts: DEPRECIATION,
  hints: ['Depreciation spreads what was paid over the use of the asset. Does the statement fit?'],
});
const depreciationThree = statementsTemplate({
  id: 'C14.statements-depreciation', conceptId: 'c4', difficulty: 'complex', about: 'depreciation and amortisation (CAS 16)', facts: DEPRECIATION,
  hints: ['For each: which amount, from when, for how long, and to whom?'],
});

// ---------------------------------------------------------------- c5

const interest = classifyTemplate({
  id: 'C14.treat-the-interest',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    charge: { label: 'Interest and financing charges, a separate item of cost of sales', means: 'The cost of ordinary borrowing is shown by itself in the cost of sales.' },
    asset: { label: 'Added to the cost of the asset', means: 'Interest directly caused by building or buying a qualifying asset joins the asset.' },
    deduct: { label: 'Deducted from interest and financing charges', means: 'A subsidy towards interest reduces the charge.' },
    out: { label: 'Not a cost of operations or of an asset', means: 'Penal interest, damages, imputed interest and interest for investments are left out of the charge, and join no asset either.' },
  },
  ask: 'How does CAS 17 treat this?',
  hints: ['Is it a real cost of borrowing? For operations, or for an asset still being built?'],
  items: [
    item('Interest on a cash credit used for day-to-day purchases.', 'charge', 'out', 'It is the cost of financing ordinary operations.'),
    item('Commitment fee on a bank limit that was not fully drawn.', 'charge', 'out', 'It is a cost of arranging the finance.'),
    item('Finance part of the rentals of a leased machine now in use.', 'charge', 'asset', 'A finance lease is a way of borrowing.'),
    item('Loss on a dollar loan, so far as it takes the place of higher interest.', 'charge', 'out', 'Such an exchange difference is regarded as an adjustment of interest.'),
    item('Interest on a loan for a power plant that is still being built.', 'asset', 'charge', 'A plant that takes long to get ready is a qualifying asset.'),
    item('Interest during the two years in which a ship is under construction.', 'asset', 'out', 'It is directly caused by the construction.'),
    item('Interest relief paid by a state to small food units.', 'deduct', 'charge', 'It lowers the net cost of borrowing.'),
    item('Grant that refunds a part of the interest on a term loan.', 'deduct', 'out', 'The net interest is what the firm bears.'),
    item('Penal interest charged by a supplier for late payment.', 'out', 'charge', 'Penal interest is a kind of penalty.'),
    item('Interest assumed on the owners’ own capital.', 'out', 'charge', 'It is an imputed cost, since nothing is paid.'),
    item('Interest on a loan taken to buy shares as an investment.', 'out', 'charge', 'It has nothing to do with making or selling the goods.'),
    item('Damages paid to a lender for breaking an agreement.', 'out', 'charge', 'Damages to third parties are left out.'),
  ],
});

const INTEREST: Fact[] = [
  fact('Interest is a separate item in the cost of sales.', 'Interest is a separate item in the cost of production.', 'It is a cost of finance, and not of making the goods.'),
  fact('A subsidy on interest is deducted from the charge.', 'A subsidy on interest is added to the sales revenue.', 'The net charge is what the entity bears.'),
  fact('Interest on own capital that is only assumed is left out.', 'Interest on own capital that is only assumed is included.', 'Imputed cost is not a part of the charge.'),
  fact('The cost of hedging by derivatives is outside CAS 17.', 'The cost of hedging by derivatives is covered by CAS 17.', 'The scope leaves out the management of risk through derivatives.'),
  fact('Interest is shared by cause and effect or by benefits received.', 'Interest is shared equally among all the products of the entity.', 'For example, it may follow the funds locked up in each product.'),
  fact('Interest on a plant under construction joins the cost of the plant.', 'Interest on a plant under construction joins the cost of sales.', 'It is directly caused by building a qualifying asset.'),
  fact('Penal interest for late payment to a supplier is left out.', 'Penal interest for late payment to a supplier is included.', 'It is treated like a penalty.'),
  fact('Interest on late payment of a tax due is not penal interest here.', 'Interest on late payment of a tax due is penal interest here.', 'The standard says so for statutory dues, so this interest stays in the charge.'),
  fact('Interest of past years taken to reconciliation is disclosed.', 'Interest of past years is added to the charge of this year.', 'It does not belong to the present period.'),
];

const interestTrue = factTemplate({
  id: 'C14.true-about-interest', conceptId: 'c5', difficulty: 'medium', about: 'interest and financing charges (CAS 17)', facts: INTEREST,
  hints: ['Is money really paid, and for the use of funds in operations?'],
});

// ---------------------------------------------------------------- c6

const royalty = classifyTemplate({
  id: 'C14.where-research-and-royalty-go',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    production: { label: 'Cost of production', means: 'Knowledge used for making the present product or improving its process belongs to production.' },
    material: { label: 'Cost of material', means: 'A royalty for a mining right is a part of the cost of the material.' },
    sales: { label: 'Cost of sales, but not cost of production', means: 'A payment for a brand or trademark serves the sale.' },
    service: { label: 'Cost of a service that is sold', means: 'Development done to sell technical knowledge is the cost of that service.' },
    reconcile: { label: 'Reconciliation statement only', means: 'Research not related to improving present products or processes is no product cost.' },
  },
  ask: 'By CAS 18 and CAS 20, where does this cost belong?',
  hints: ['What does the payment or the work help with: digging, making, selling, a service for others, or nothing present?'],
  items: [
    item('Royalty per unit for a patented way of hardening steel.', 'production', 'sales', 'The process is used in making the goods.'),
    item('Trials that raised the yield of a boiling process now in use.', 'production', 'reconcile', 'They improved an existing process.'),
    item('Fee for technical knowledge used to run a new kiln.', 'production', 'service', 'Know-how for a process is a cost of production.'),
    item('Small changes that improve the quality of a present soap.', 'production', 'reconcile', 'Minor improvements of a present product are charged to production at once.'),
    item('Royalty to a state for each tonne of limestone dug.', 'material', 'production', 'It is paid for a mining right.'),
    item('Payment to a landowner for the right to take out clay.', 'material', 'sales', 'The right to the mineral is a cost of getting the material.'),
    item('Royalty for printing a famous name on school bags.', 'sales', 'production', 'The name helps to sell the bags. It does not help to make them.'),
    item('Payment, as a percentage of sales, for the use of a trademark.', 'sales', 'material', 'A trademark belongs to the selling side.'),
    item('Work on a process that will be licensed to another company for a fee.', 'service', 'production', 'The know-how itself is what is sold.'),
    item('Drawings developed for an outside client who pays for them.', 'service', 'reconcile', 'The cost is collected separately and set against the fee.'),
    item('Study of a subject that no present product or process needs.', 'reconcile', 'production', 'It cannot be linked with any product.'),
    item('General research into sea plants by a maker of ceiling fans.', 'reconcile', 'service', 'It has no link with the improvement of its products.'),
  ],
});

const KNOWHOW: Fact[] = [
  fact('A one-time know-how fee is spread over the expected output.', 'A one-time know-how fee is charged to the first year in full.', 'All units made with the knowledge bear a part of it.'),
  fact('Sale of trial output reduces research and development cost.', 'Sale of trial output is added to the sales of the main product.', 'Credits and recoveries are deducted from the cost.'),
  fact('Depreciation of laboratory equipment is a part of R&D cost.', 'Depreciation of laboratory equipment is left out of R&D cost.', 'It is included so far as the equipment serves research and development.'),
  fact('General administrative cost is left out of R&D cost.', 'General administrative cost is shared with R&D by turnover.', 'Only overheads related to the activity are included.'),
  fact('Development that creates an intangible asset is amortised.', 'Development that creates an intangible asset is never charged.', 'It is spread over its useful life, as CAS 16 lays down.'),
  fact('Development means applying knowledge before commercial output.', 'Development means routine testing after commercial output.', 'It turns findings into a new or much improved product or process.'),
  fact('Cost of an abandoned project may be treated as abnormal.', 'Cost of an abandoned project is charged to the next project.', 'It is left out and disclosed.'),
  fact('A subsidy for a research project is deducted from its cost.', 'A subsidy for a research project is shown as other income.', 'It relates directly to that project.'),
  fact('A royalty that is not traceable may be shared by units sold.', 'A royalty that is not traceable is shared by floor space.', 'Units produced, units sold or sales value are the bases named.'),
  fact('Royalty may be paid for a tangible or an intangible asset.', 'Royalty is paid only for an intangible asset such as a patent.', 'It may be paid for a mine as well as for a patent.'),
];

const knowhowTrue = factTemplate({
  id: 'C14.true-about-research-and-royalty', conceptId: 'c6', difficulty: 'medium', about: 'research (CAS 18) and royalty (CAS 20)', facts: KNOWHOW,
  hints: ['Which units, and which years, have the benefit?'],
});

// ---------------------------------------------------------------- c7

const quality = classifyTemplate({
  id: 'C14.kind-of-quality-cost',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    prevention: { label: 'Prevention cost', means: 'It is spent before the work, so that defects do not arise.' },
    appraisal: { label: 'Appraisal cost', means: 'It is spent on checking whether material and output meet the standard.' },
    failure: { label: 'Cost of a defect, not a cost of conformance', means: 'It arises because the output did not meet the standard.' },
    out: { label: 'Finance cost or a penalty, not a cost of quality', means: 'Finance cost and penalties arise from borrowing and from breaking a rule. They are left out of quality control cost.' },
  },
  ask: 'CAS 21 counts prevention and appraisal cost as the cost of conformance to quality. What is this item?',
  hints: ['Is it spent before the work, on checking, or because something went wrong?'],
  items: [
    item('Training of operators in setting a machine correctly.', 'prevention', 'appraisal', 'Trained operators make fewer defects.'),
    item('Planning the quality system for a new line.', 'prevention', 'out', 'It is done before anything is made.'),
    item('Study of a supplier’s process before the first order is placed.', 'prevention', 'appraisal', 'It keeps poor material from coming in at all.'),
    item('Servicing a mould ahead of time, only so that castings do not crack.', 'prevention', 'failure', 'The aim is to avoid defects.'),
    item('Testing samples of milk that has come in.', 'appraisal', 'prevention', 'It checks whether the material meets the standard.'),
    item('Pay of inspectors at the end of the line.', 'appraisal', 'failure', 'They check the output.'),
    item('Setting the laboratory’s balances against a standard weight.', 'appraisal', 'prevention', 'Test equipment must be right for checking.'),
    item('Bulbs burnt out in a life test.', 'appraisal', 'failure', 'They are used up in checking, and not because they were bad.'),
    item('Wages for repainting doors with a poor finish.', 'failure', 'appraisal', 'It is rework.'),
    item('Free replacement of a pump that failed at the customer’s place.', 'failure', 'prevention', 'The defect was found after the sale.'),
    item('Loss on glasses that broke because they were badly cooled.', 'failure', 'out', 'It is spoilage caused by a fault in the work.'),
    item('Interest on the loan that paid for the test equipment.', 'out', 'appraisal', 'Finance cost is kept apart.'),
    item('Penalty paid to an authority for a wrong label.', 'out', 'failure', 'Penalties never enter the cost.'),
  ],
});

const JOINT: Fact[] = [
  fact('Joint cost may be shared by physical units.', 'Joint cost may be shared by the number of customers.', 'Physical units, net realisable value and technical estimates are the methods named.'),
  fact('Net value at split-off is found after deducting later cost.', 'Net value at split-off is found before deducting later cost.', 'Processing after the split-off point adds value of its own, so its cost is taken off.'),
  fact('The net value of scrap is deducted from the joint cost.', 'The net value of scrap is added to the joint cost.', 'Its disposal cost is taken off first.'),
  fact('A by-product may be valued by a technical estimate.', 'A by-product may be valued only at its full selling price.', 'An estimate helps when it cannot be sold in the state in which it comes out.'),
  fact('Cost after split-off belongs to the product that caused it.', 'Cost after split-off is shared by all the joint products.', 'From that point the products can be told apart.'),
  fact('Quality control cost is shared by benefits, such as tests done.', 'Quality control cost is shared by the selling price of goods.', 'The number of tests shows how far each product was served.'),
  fact('Rejects are defectives that cannot be brought up to standard.', 'Rejects are defectives that are brought up to standard again.', 'Those that can be put right are reworks.'),
  fact('Manufacturing cost includes inputs given free by the buyer.', 'Manufacturing cost leaves out inputs given free by the buyer.', 'All the resources in the goods are counted, whoever paid for them.'),
  fact('CAS 22 was written for goods on which excise duty is charged.', 'CAS 22 was written for goods on which customs duty is charged.', 'Few goods bear excise duty since GST came, so CAS 4 is met far more often.'),
  fact('A royalty paid on sales is kept out of manufacturing cost.', 'A royalty paid on output is kept out of manufacturing cost.', 'A royalty on sales arises after manufacture.'),
  fact('Income from empty containers of material reduces cost.', 'Income from empty containers of material is other income.', 'Income linked with manufacture is adjusted in manufacturing cost.'),
];

const jointTrue = factTemplate({
  id: 'C14.true-about-joint-and-manufacturing-cost', conceptId: 'c7', difficulty: 'medium', about: 'joint cost, quality control and manufacturing cost (CAS 19, 21 and 22)', facts: JOINT,
  hints: ['Before or after the products can be told apart? Which resources went into the goods?'],
});

// ---------------------------------------------------------------- c8

const OVERBURDEN: Fact[] = [
  fact('Overburden removal is charged at the standard stripping ratio.', 'Overburden removal is charged at the actual ratio of each year.', 'Then a tonne of ore bears an even cost over the life of the mine.'),
  fact('The stripping ratio is overburden removed for a tonne of ore.', 'The stripping ratio is ore raised for a cubic metre of rock.', 'Overburden is usually measured in cubic metres and ore in tonnes.'),
  fact('Removal in the development phase of a mine is capitalised.', 'Removal in the development phase of a mine is charged at once.', 'It opens the way to ore that will be raised for years.'),
  fact('The standard ratio is reviewed at least every five years.', 'The standard ratio stays the same for the life of the mine.', 'A large change such as an earthquake calls for a review at once.'),
  fact('Advance stripping is removal beyond what the ore raised needs.', 'Advance stripping is removal that falls short of what is needed.', 'It uncovers ore for a later period.'),
  fact('Each mine is costed by itself for overburden.', 'All the mines of a company are costed as one.', 'Ratios and costs differ from mine to mine.'),
  fact('Clearing a cave-in is not overburden removal cost.', 'Clearing a cave-in is a normal part of removal cost.', 'Fire, flooding and cave-in are abnormal circumstances.'),
  fact('A gap from the books is shown in the reconciliation statement.', 'A gap from the books is added to the cost of ore of that year.', 'The cost statement always charges the standard ratio.'),
  fact('Shared equipment is charged by the machine hours of each use.', 'Shared equipment is charged in full to the raising of ore.', 'The hours show how far it served overburden and how far the mineral.'),
  fact('Overburden is material over the ore, mostly without any value.', 'Overburden is ore of a low grade that is sold at a low price.', 'It is earth and rock that has to be moved to reach the mineral.'),
];

const overburdenTrue = factTemplate({
  id: 'C14.true-about-overburden', conceptId: 'c8', difficulty: 'medium', about: 'overburden removal cost (CAS 23)', facts: OVERBURDEN,
  hints: ['The rock is moved in one year and the ore below it may be raised in another. What would be fair?'],
});

export const wordTemplates: Template[] = [
  ...[which, numbers, pollution, serviceThree, revenue, sellingTrue, depreciationTrue, depreciationThree, interest, interestTrue, royalty, knowhowTrue, quality, jointTrue, overburdenTrue].map((t) => twoMarks(t)),
  tfSelling,
];
