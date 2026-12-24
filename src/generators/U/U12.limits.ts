/** U12 templates, first half: what a cost audit is (c1), who keeps cost records (c2), when the audit is due (c3), who may do it (c4). */
import {
  asTwoMarks, classifyTemplate, computedTextTemplate, err, fact, factTemplate, grab, item, scene, sceneTemplate,
  AS_IN_FORCE, type Fact, type Scene,
} from './U08.shared';

/** Rules 3 and 4 of the Companies (Cost Records and Audit) Rules, 2014, in crore of rupees, as in December 2026. */
export const COSTRULE = { records: 35, regulated: { overall: 50, covered: 25 }, other: { overall: 100, covered: 35 }, export: 75 } as const;
export const YEAR = 'The financial year runs from 1 April to 31 March.';

// ---------------------------------------------------------------- c1

const kinds = classifyTemplate({
  id: 'U12.which-audit-asks-this',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    cost: { label: 'The cost audit under section 148', means: 'It examines the cost records and the cost of each product or service.' },
    fin: { label: 'The financial audit under section 143', means: 'It ends in an opinion on the yearly accounts of the whole company.' },
    sec: { label: 'The secretarial audit under section 204', means: 'It asks whether the company has followed company law and similar laws.' },
    none: { label: 'None of these three audits', means: 'Such tasks belong to the management or to the State.' },
  },
  ask: 'Which audit answers this question in the first place?',
  hints: ['Cost of a product, accounts of the company, or company law?'],
  items: [
    item('What did one bag of cement cost to make in this plant, and is the figure right?', 'cost', 'fin', 'The cost of a single product is found in the cost records.'),
    item('Were overheads shared out among the four products in a proper way?', 'cost', 'fin', 'Sharing out overheads is a matter of cost accounting.'),
    item('How much of the capacity of the mill stood idle, and what did that cost?', 'cost', 'sec', 'Use of capacity is part of the cost data.'),
    item('Do the balance sheet and the profit and loss account show a true and fair view?', 'fin', 'cost', 'The auditor of the accounts gives this opinion.'),
    item('Are the trade receivables of the whole company stated at the right amount?', 'fin', 'cost', 'Receivables are an item of the balance sheet.'),
    item('Were the board meetings held as often as the law asks, and are their minutes in order?', 'sec', 'fin', 'Meetings and minutes are matters of company law.'),
    item('Were the returns to the Registrar filed, and are the registers of the company kept?', 'sec', 'cost', 'Filing and registers are matters of company law.'),
    item('Which price should the company ask for its new product next year?', 'none', 'cost', 'Prices are decided by the management. An audit can only supply dependable figures.'),
    item('How much income tax does the managing director owe on a private house?', 'none', 'fin', 'The private tax of a person is no matter for an audit of the company.'),
  ],
});

const CA: Fact[] = [
  fact('Cost audit examines cost records and gives an opinion on them.', 'Cost audit writes up the cost records for the company.', 'The company keeps the records, and the auditor examines them.'),
  fact('A cost audit comes in addition to the audit of the yearly accounts.', 'A cost audit replaces the audit of the yearly accounts.', 'Section 148(4) says that it is an additional audit.'),
  fact('Cost auditing standards are issued by the Institute of Cost Accountants of India.', 'Cost auditing standards are issued by the Reserve Bank of India.', 'The Institute issues them with the approval of the Central Government.'),
  fact('Cost audit looks at the cost of single products or services.', 'Cost audit looks only at the profit of the whole company.', 'This is its great difference from the audit of the accounts.'),
  fact('Cost audit is required from some companies by rules of the Central Government.', 'Cost audit is required from every company in India.', 'Section 148 leaves the choice of companies to rules and orders.'),
  fact('Audited cost data can help the State to judge prices and tariffs.', 'Audited cost data are printed on the package of each product.', 'Dependable cost data help to decide on protection, prices and subsidies.'),
];
const trueCost = factTemplate({ id: 'U12.true-of-cost-audit', conceptId: 'c1', difficulty: 'easy', about: 'cost audit in India', facts: CA, hints: ['Who keeps the records, and who examines them?', 'Does it replace something, or come on top?'] });

const USE: Scene[] = [
  scene('A company sells four products and makes a profit as a whole. The cost audit shows that product D has cost more than its price for two years. Why did the financial audit not say so?', 'It looks at the company as a whole and not at each product', 'The yearly accounts can be true and fair while one product loses money. The cost audit makes such a loss visible.', ['It was done badly, as each loss must be found', 'Blamed the wrong audit.', 'The opinion covers the accounts as a whole.'], ['It is not allowed to look at the cost of goods', 'Invented a ban.', 'It looks at cost as far as the accounts need it.'], ['It was made in the wrong month of the year', 'Looked for the reason in the date.', 'The aim of the audit differs.']),
  scene('Makers of a chemical ask the government for a higher duty on imports, as “our costs are high”. Why does it help that their cost records are audited?', 'The figures were examined by somebody independent', 'Audited cost data are a dependable basis for a decision on protection.', ['The auditor decides on the duty in place of the State', 'Gave the auditor the power of the State.', 'The auditor only examines figures.'], ['The audit lowers the costs of all makers by law', 'Expected too much of an audit.', 'It shows costs and may point to waste.'], ['The makers need no other papers after an audit', 'Went too far.', 'The State can ask for more information.']),
  scene('The managing director says, “We have an internal auditor, so the cost audit under the Act is not needed.” What is right?', 'One does not replace the other, if the rules apply', 'The duty under section 148 depends on product and turnover. An internal audit has another task.', ['The managing director is right in every case', 'Let one audit replace another.', 'The Act knows no such exchange.'], ['The internal auditor signs the cost audit report', 'Mixed up two roles.', 'An internal auditor cannot be the cost auditor of the company.'], ['The internal audit has to be ended first', 'Invented a condition.', 'Both can exist side by side.']),
  scene('A cost audit finds that one furnace burns much more coal than the other for the same output. What can the company do with this?', 'Look for the reason and save cost', 'Cost audit points to inefficiency. The management then acts on it.', ['Nothing, as the report is for the State only', 'Overlooked the use for the company itself.', 'The report goes to the board first.'], ['Ask the auditor to repair the furnace', 'Gave the auditor the work of the management.', 'The auditor examines and reports.'], ['Hide it in the overheads of the year', 'Buried the finding.', 'Then the waste would go on.']),
  scene('A company below all limits has its cost records examined by a cost accountant because the board wishes it. What is this?', 'A voluntary audit, open to every company', 'Nothing stops a company from having its records examined without a duty to do so.', ['A breach of section 148, as no limit was reached', 'Took a missing duty for a ban.', 'The limits say who must, and not who may.'], ['A financial audit, as the board has asked for it', 'Let the client’s wish change the kind of audit.', 'Its object is the cost records.'], ['A cost audit that must be filed in Form CRA-4', 'Carried the statutory duties over.', 'Without a duty to be audited there is no such filing.']),
  scene('Two mills make the same yarn. Audited cost sheets show ₹ 212 and ₹ 236 a kilogram. What is the best first use of these figures?', 'Compare them item by item to see where they differ', 'The comparison of material, labour, power and overheads shows where the second mill spends more.', ['Close the second mill, as it costs more', 'Decided before looking for the reason.', 'The quality or the age of the machines may explain it.'], ['Take the average and forget the difference', 'Threw the information away.', 'The difference is the useful part.'], ['Use the lower figure for both in the accounts', 'Changed the records.', 'Each mill has its own cost.']),
  scene('A tender for school buses asks the winner for “cost plus 8%”. Why does the buyer ask for a cost audit of the contract?', 'The price depends on the cost, so the cost must be right', 'In a cost-plus contract each rupee of cost that is wrongly charged is paid by the buyer, with 8% on top.', ['The audit fee of the buyer is lower than that of the maker', 'Looked at the fee only.', 'The aim is a dependable cost.'], ['The audit guarantees that the buses never break down', 'Mixed up cost and quality.', 'A cost audit looks at cost records.'], ['The law forbids each contract without a cost audit', 'Invented a ban.', 'The buyer has asked for it in the contract.']),
  scene('The union asks for higher pay. The management shows cost sheets in which wages are far higher than last year. How can a cost audit help the talks?', 'Both sides get figures that an independent person has checked', 'The audit can show how many hours and what rates stand behind the wages of each product.', ['The auditor fixes the pay of the workers for the year', 'Gave the auditor the power to decide.', 'The two sides agree on the pay.'], ['The audit ends the right of the union to ask for more', 'Turned an examination into a verdict.', 'It only makes the figures dependable.'], ['The auditor speaks for the management in the talks', 'Made the auditor a helper of one side.', 'An auditor is independent.']),
  scene('At the annual general meeting a member asks for a copy of the cost audit report. To whom does this report go under section 148?', 'To the board, and then to the Central Government', 'The cost auditor gives it to the board, and the company files it. It is not laid before the members like the audit report on the accounts.', ['To the members, with the audit report on the accounts', 'Treated both reports alike.', 'Only the report on the accounts goes to the members.'], ['To the stock exchange, and then to the members', 'Named the wrong receivers.', 'The Act names the board and the Central Government.'], ['To the board only, where it stays', 'Left out the filing.', 'The company sends it to the Central Government.']),
  scene('A bank is asked for a loan for a second line of the same product. The accounts show a profit for the company as a whole. What does an audited cost sheet add?', 'Whether this product earns more than it costs', 'The cost sheet shows cost and margin of the single product, and somebody independent has examined it.', ['Whether the company has paid its loans on time', 'Asked the cost sheet for a matter of the accounts.', 'It deals with cost and margin.'], ['Whether the directors have been appointed lawfully', 'Took a matter of the secretarial audit.', 'It has nothing to do with cost.'], ['Whether the bank will earn enough interest', 'Looked at the bank’s own business.', 'The cost sheet is about the product.']),
  scene('The auditor of the accounts has to check the value of stock that the company made itself. How do audited cost records help?', 'They give a tested cost for each unit in stock', 'Goods made by the company are valued from their cost of production. Audited records make this cost dependable.', ['They count the units that are lying in the store', 'Mixed up quantity and cost.', 'The count is a separate step.'], ['They replace the audit of the stock altogether', 'Went too far.', 'The auditor of the accounts still forms an opinion.'], ['They show the price at which the stock will be sold', 'Mixed up cost and selling price.', 'The market tells the price.']),
  scene('A cost audit shows that a plant works at 40% of its capacity. A director says, “Then the cost auditor must now close it.” Who decides on the plant?', 'The management, with the help of the report', 'The cost auditor examines and reports. What follows from the report is a decision of the management.', ['The cost auditor, as the fault was found in the audit', 'Gave the auditor the management.', 'The auditor decides nothing in the business.'], ['The Central Government, as it gets the report', 'Gave the State the management.', 'It receives the report as information.'], ['Nobody, as idle capacity is no matter for a report', 'Overlooked a use of the audit.', 'Idle capacity raises the cost of each unit.']),
];
const use = sceneTemplate({ id: 'U12.uses-of-a-cost-audit', conceptId: 'c1', difficulty: 'medium', scenes: USE, hints: ['The auditor examines and reports. Who decides?'] });

// ---------------------------------------------------------------- c2

const list = classifyTemplate({
  id: 'U12.which-list',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    reg: { label: 'The list of regulated sectors', means: 'Telecom, electricity, petroleum, drugs, fertilisers, and sugar with industrial alcohol.' },
    non: { label: 'The list of non-regulated sectors', means: 'More than thirty groups of goods and services, such as cement, steel, tyres, paper and construction.' },
    no: { label: 'Neither of the two lists', means: 'Goods and services outside both lists need no cost records under these rules.' },
    small: { label: 'None, as the enterprise is too small', means: 'Micro and small enterprises are left out, whatever they make.' },
  },
  ask: 'Rule 3 of the cost records rules has two lists, as in December 2026. Where does this company belong?',
  hints: ['Is there an authority that watches over the prices or the trade?', 'Is it a micro or small enterprise?'],
  items: [
    item('A large maker of medicines.', 'reg', 'non', 'Drugs and pharmaceuticals are among the regulated sectors.'),
    item('A large sugar mill.', 'reg', 'non', 'Sugar and industrial alcohol are on the first list.'),
    item('A large maker of urea and other fertilisers.', 'reg', 'non', 'Fertilisers are on the first list.'),
    item('A large mobile phone network.', 'reg', 'no', 'Telecommunication services are on the first list.'),
    item('A large refinery of petroleum.', 'reg', 'non', 'Petroleum products are on the first list.'),
    item('A large cement works.', 'non', 'reg', 'Cement is on the second list.'),
    item('A large maker of tyres.', 'non', 'reg', 'Tyres and tubes are on the second list.'),
    item('A large chain of hospitals.', 'non', 'no', 'Health services are on the second list.'),
    item('A large builder of roads.', 'non', 'reg', 'Roads and other infrastructure are on the second list.'),
    item('A large steel plant.', 'non', 'reg', 'Iron and steel are on the second list.'),
    item('A large chain of hotels.', 'no', 'non', 'Hotels are on neither list.'),
    item('A large producer of films.', 'no', 'non', 'Film production is on neither list.'),
    item('A large travel agency.', 'no', 'non', 'Travel services are on neither list.'),
    item('A small enterprise under the law on such enterprises, which makes medicines.', 'small', 'reg', 'Micro and small enterprises are left out of rule 3.'),
    item('A micro enterprise under the law on such enterprises, which makes paper.', 'small', 'non', 'Micro and small enterprises are left out of rule 3.'),
  ],
});

const RECORD: Scene[] = [
  scene('A tyre maker, no micro or small enterprise, had a turnover of ₹ 41 crore in the last financial year. The rules, as in December 2026, set ₹ 35 crore for cost records. What follows?', 'It has to keep cost records this year', 'Tyres are on the list, and the turnover of the year before reaches ₹ 35 crore.', ['It has to keep them from the next year on', 'Took the wrong year.', 'The turnover of the year before decides on this year.'], ['It may choose, as tyres are not regulated', 'Overlooked the second list.', 'Both lists carry the duty to keep records.'], ['It has to keep them for exports only', 'Limited the duty.', 'The duty covers its listed products.']),
  scene('A company with cost records under the rules writes them up once, in the last week of the year, from memory. What is wrong with this?', 'Cost records have to be kept on a regular basis', 'The records have to allow the cost of each unit to be worked out for the period, such as each month or quarter.', ['Cost records may not be written in the last week', 'Looked at the week only.', 'The fault is that the records were not kept during the year.'], ['Cost records have to be written by the auditor', 'Gave the records to the auditor.', 'The company keeps them.'], ['Nothing, as they are needed only at the year end', 'Took a yearly date for a yearly task.', 'Regular records are asked for.']),
  scene('What should proper cost records allow a company to work out for each of its listed products?', 'Cost of a unit, cost of sales, and margin', 'Rule 5 asks for records that allow this calculation for each product and activity.', ['Income tax, interest, and dividend', 'Named items of the whole company.', 'Cost records are about products.'], ['Market price of the shares, and bonus', 'Named matters of the shareholders.', 'Cost records are about products.'], ['Salary of each director, and travel costs', 'Named single expenses.', 'The aim is the cost of the product.']),
  scene('A company keeps its cost records at the head office, but nothing for a plant in another state that makes the same listed product. Is that enough?', 'No, all units and branches are covered', 'Rule 5 covers the company with all its units and branches.', ['Yes, as one plant shows the cost of the others', 'Took one plant for all.', 'Each plant can have other costs.'], ['Yes, as each state has cost rules of its own', 'Invented a rule.', 'The rules are made by the Central Government.'], ['No, but only from a third plant on', 'Invented a number.', 'Every unit is covered.']),
  scene('In which form are cost records kept under the rules?', 'In Form CRA-1', 'CRA-1 says how the records are kept: material, labour, power, overheads and other heads.', ['In Form CRA-3', 'Named the form of the audit report.', 'CRA-3 is the cost audit report.'], ['In Form AOC-4', 'Named the form for the yearly accounts.', 'It is used for filing the financial statements.'], ['In Form ADT-1', 'Named the form for the auditor of the accounts.', 'It is the notice of an appointment under section 139.']),
  scene('A company makes cement (turnover ₹ 20 crore) and runs hotels (turnover ₹ 60 crore). For cost records the rules, as in December 2026, set an overall turnover of ₹ 35 crore. It is no micro or small enterprise. What is right?', 'Cost records are needed for the cement', 'The overall turnover of ₹ 80 crore reaches ₹ 35 crore. The duty is then tied to the listed product, which is cement.', ['No cost records are needed, as cement is below ₹ 35 crore', 'Took the turnover of the product.', 'For the records the overall turnover counts.'], ['Cost records are needed for hotels only', 'Took the larger business.', 'Hotels are on neither list.'], ['Cost records are needed for both businesses', 'Extended the duty to all products.', 'Only listed goods and services are covered.']),
  scene('A company has reached ₹ 35 crore, makes a listed product and keeps cost records. Must these records be audited as well?', 'Only if the higher limits for the audit are reached', 'The rules have two steps. More companies keep records than need an audit.', ['Yes, as records without an audit are not allowed', 'Joined two separate duties.', 'The limits for the audit are higher.'], ['No, as an audit is always voluntary', 'Dropped the second duty.', 'Above the higher limits the audit is a duty.'], ['Only if the members ask for it', 'Named the wrong condition.', 'The limits of turnover decide.']),
  scene('A foreign company has only a liaison office in India, which sells nothing. Medical devices of its group are on the list. What do the rules say?', 'A company with a liaison office only is left out for these', 'The rules leave out foreign companies that have only liaison offices, for the group of medical devices.', ['The office keeps cost records for the whole world', 'Went far beyond the office.', 'A mere liaison office is left out.'], ['The office needs a cost audit, but no records', 'Asked for an audit of nothing.', 'An audit examines records.'], ['The office has to be closed within 180 days', 'Invented a punishment.', 'The rules only leave it out.']),
  scene('A maker of tyres is classified as a small enterprise under the law on such enterprises. Its turnover last year was ₹ 38 crore. The rules set ₹ 35 crore for cost records, as in December 2026. What is right?', 'No cost records, as small enterprises are left out', 'Rule 3 leaves out companies that are classified as micro or small enterprises, whatever their turnover.', ['Cost records are needed, as ₹ 35 crore are reached', 'Overlooked the exception.', 'Micro and small enterprises are left out.'], ['Cost records are needed, as tyres are on the list', 'Looked at the product only.', 'The kind of enterprise counts as well.'], ['No cost records, as tyres are not on the list', 'Reached the right end by a wrong road.', 'Tyres are on the list.']),
  scene('A sugar company, no micro or small enterprise, had a turnover of ₹ 50 crore last year. This year it will fall to ₹ 30 crore. The rules, as in December 2026, set ₹ 35 crore for cost records. Does it keep them this year?', 'Yes, as last year’s turnover decides', 'The rule looks at the overall turnover of the financial year just before.', ['No, as this year’s turnover is below the limit', 'Took the wrong year.', 'The year before is the test.'], ['No, as the average of both years counts', 'Worked out an average.', 'The rule names one year only.'], ['Yes, as sugar companies always need them', 'Reached the right end by a wrong road.', 'The turnover has to reach the limit.']),
  scene('A company makes wooden furniture and nothing else. Its turnover is ₹ 900 crore. Wooden furniture is not on the list of the cost rules. Does it have to keep cost records under them?', 'No, as its product is not on the list', 'Two tests have to be met: a product or service on the list, and the turnover.', ['Yes, as ₹ 900 crore are far above ₹ 35 crore', 'Looked at the turnover only.', 'Without a listed product the rules do not apply.'], ['Yes, but without an audit of the records', 'Mixed up the two steps.', 'The rules do not apply at all.'], ['No, as makers of goods are left out', 'Reached the right end by a wrong road.', 'Many goods are on the list.']),
  scene('The cost records of a company show a profit of ₹ 7.2 crore, the financial accounts ₹ 6.5 crore. What belongs in the cost records?', 'A reconciliation that explains the ₹ 70 lakh', 'Cost and financial results can differ, such as by income from investments or by stock values. The difference has to be explained item by item.', ['A correction that makes both profits equal', 'Forced the figures.', 'Both can be right for their own purpose.'], ['Nothing, as the two have nothing in common', 'Overlooked that both come from the same business.', 'The two have to be reconciled.'], ['The higher profit, as costs are more exact', 'Chose one figure.', 'The difference has to be explained.']),
];
const record = sceneTemplate({ id: 'U12.cost-record-cases', conceptId: 'c2', difficulty: 'medium', scenes: RECORD, hints: ['Records come first, and the audit is a second step.'] });

// ---------------------------------------------------------------- c3

const DUTY = {
  none: 'Neither cost records nor a cost audit',
  records: 'Cost records, but no cost audit',
  both: 'Cost records and a cost audit',
  odd: 'A cost audit, but no cost records',
} as const;
type Duty = 'none' | 'records' | 'both';
export const dutyOf = (regulated: boolean, overall: number, covered: number): Duty => {
  const r = regulated ? COSTRULE.regulated : COSTRULE.other;
  return overall < COSTRULE.records ? 'none' : overall >= r.overall && covered >= r.covered ? 'both' : 'records';
};
export const LIMITS_GIVEN = 'Limits as in December 2026, for the financial year before. Cost records: overall turnover of ₹ 35 crore or more. Cost audit in the regulated sectors: overall turnover of ₹ 50 crore or more, and ₹ 25 crore or more from the listed products. Cost audit in the other listed sectors: ₹ 100 crore or more, and ₹ 35 crore or more.';
/** Names that do not tell what the company makes. */
const MAKERS = ['Mandovi Industries', 'Kalindi Products', 'Tamasa Industries', 'Rohini Products', 'Sabari Enterprises', 'Champa Industries'] as const;
const SECTORS = [['medicines', true], ['sugar', true], ['fertilisers', true], ['petroleum products', true], ['cement', false], ['tyres', false], ['paper', false], ['steel', false]] as const;

const duty = computedTextTemplate({
  id: 'U12.records-or-audit',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const [goods, regulated] = rng.pick(SECTORS);
    const r = regulated ? COSTRULE.regulated : COSTRULE.other;
    const kind = rng.pick(['none', 'small', 'covered', 'covered', 'both', 'both'] as const);
    const overall = kind === 'none' ? rng.pick([24, 28, 31, 34]) : kind === 'small' ? (regulated ? rng.pick([36, 42, 48]) : rng.pick([52, 70, 95])) : r.overall + rng.pick([0, 10, 25, 60]);
    const covered = kind === 'none' ? overall - rng.pick([4, 9]) : kind === 'small' ? r.covered + rng.pick([1, 5, 8]) : kind === 'covered' ? r.covered - rng.pick([2, 5, 9]) : r.covered + rng.pick([0, 4, 12]);
    const right = dutyOf(regulated, overall, covered);
    const records = `The overall turnover of ₹ ${overall} crore ${overall >= COSTRULE.records ? 'reaches' : 'is below'} the ₹ 35 crore for cost records.`;
    const where = regulated ? 'a regulated sector' : 'a sector on the second list';
    const audit = overall < r.overall
      ? `In ${where} an overall turnover of ₹ ${r.overall} crore is needed for the audit, and there are ₹ ${overall} crore.`
      : covered < r.covered
        ? `In ${where} the listed products need a turnover of ₹ ${r.covered} crore for the audit, and there are ₹ ${covered} crore.`
        : `In ${where} the limits for the audit are ₹ ${r.overall} crore and ₹ ${r.covered} crore, and both are reached.`;
    const wrong = (['none', 'records', 'both'] as const).filter((x) => x !== right);
    const keyed: Duty = right === 'records' ? 'both' : 'records';
    return {
      text: `${rng.pick(MAKERS)} Ltd. makes ${goods}, a listed item, and also runs hotels. It is no micro or small enterprise, exports nothing and is outside every special economic zone. In the financial year before, its overall turnover was ₹ ${overall} crore, of which ₹ ${covered} crore came from ${goods}. What does it need for this year?`,
      conventions: [LIMITS_GIVEN],
      hints: ['On which of the two lists are the goods?', 'For the audit two limits have to be reached together.'],
      working: [{ title: 'Cost records', text: records }, { title: 'Cost audit', text: audit }],
      explanation: right === 'none' ? records : `${records} ${audit}`,
      correct: DUTY[right],
      errors: [
        ...wrong.map((x) => (x === 'none'
          ? err(DUTY.none, 'Overlooked the duty to keep records.', records)
          : x === 'both'
            ? err(DUTY.both, 'Asked for an audit below the limits.', right === 'none' ? records : audit, x === keyed || undefined)
            : err(DUTY.records, right === 'both' ? 'Overlooked the duty to be audited.' : 'Asked for records below the limit.', right === 'both' ? audit : records, x === keyed || undefined))),
        err(DUTY.odd, 'Separated the audit from the records.', 'A cost audit examines cost records, so there is none without them.'),
      ],
    };
  },
  check(q) {
    const t = q.prompt.text;
    const regulated = SECTORS.find(([g]) => t.includes(`makes ${g},`))?.[1] ?? false;
    return DUTY[dutyOf(regulated, grab(q, /overall turnover was ₹ ([\d,]+) crore/), grab(q, /of which ₹ ([\d,]+) crore/))];
  },
});

const share = computedTextTemplate({
  id: 'U12.share-of-exports',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const total = rng.pick([160, 200, 240, 300, 400]);
    const pct = rng.pick([64, 68, 70, 72, 75, 78, 80, 84, 88]);
    const extra = rng.pick([8, 10, 12]);
    const abroad = (total * pct) / 100;
    const rupees = (total * extra) / 100;
    if (!Number.isInteger(abroad) || !Number.isInteger(rupees)) return null;
    const free = pct > COSTRULE.export;
    const yes = (n: number) => `The audit is due, as the share is ${n}%`;
    const no = (n: number) => `No audit is due, as the share is ${n}%`;
    const line = `₹ ${abroad} crore of ₹ ${total} crore are ${pct}%, which ${free ? 'exceeds' : 'does not exceed'} 75%.`;
    return {
      text: `${rng.pick(MAKERS)} Ltd. reaches the limits of turnover for a cost audit. Its total revenue was ₹ ${total} crore. Exports paid in foreign exchange were ₹ ${abroad} crore, and exports paid in rupees were ₹ ${rupees} crore. Is a cost audit due under the rules?`,
      conventions: ['No cost audit is due if revenue from exports in foreign exchange exceeds 75% of the total revenue.', AS_IN_FORCE],
      hints: ['Which exports count for the share?', 'The share has to exceed 75%.'],
      working: [{ title: 'Share of exports in foreign exchange', text: `${abroad} ÷ ${total} = ${pct}%` }, { title: 'Compared with 75%', text: line }],
      explanation: `${line} ${free ? 'So no cost audit is due. The cost records are still kept.' : 'So the cost audit is due.'}`,
      correct: free ? no(pct) : yes(pct),
      errors: free
        ? [err(yes(pct), 'Turned the rule round.', 'A share above 75% frees the company from the audit.', true), err(no(pct + extra), 'Added exports paid in rupees.', 'Only exports in foreign exchange count.'), err(yes(100 - pct), 'Took the share of the other revenue.', 'The rule looks at the exports in foreign exchange.')]
        : pct + extra > COSTRULE.export
          ? [err(no(pct + extra), 'Added exports paid in rupees.', 'Only exports in foreign exchange count.', true), err(no(pct), 'Took the share for large enough.', 'The share has to exceed 75%.'), err(yes(100 - pct), 'Took the share of the other revenue.', 'The rule looks at the exports in foreign exchange.')]
          : [err(no(pct), 'Took the share for large enough.', 'The share has to exceed 75%.', true), err(yes(pct + extra), 'Added exports paid in rupees.', 'Only exports in foreign exchange count.'), err(yes(100 - pct), 'Took the share of the other revenue.', 'The rule looks at the exports in foreign exchange.')],
    };
  },
  check(q) {
    const pct = Math.round((100 * grab(q, /foreign exchange were ₹ ([\d,]+) crore/)) / grab(q, /total revenue was ₹ ([\d,]+) crore/));
    return pct > COSTRULE.export ? `No audit is due, as the share is ${pct}%` : `The audit is due, as the share is ${pct}%`;
  },
});

// ---------------------------------------------------------------- c4

const may = classifyTemplate({
  id: 'U12.may-this-person-be-cost-auditor',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    yes: { label: 'Yes, nothing stands against it', means: 'A cost accountant in practice, or a firm of them, without ties to the company can be appointed.' },
    paper: { label: 'No, as the right qualification is missing', means: 'Only a cost accountant who holds a valid certificate of practice can be cost auditor.' },
    stat: { label: 'No, as this is the auditor of the accounts', means: 'The auditor under section 139 cannot be the cost auditor of the same company.' },
    tie: { label: 'No, as a tie to the company is in the way', means: 'The bars of section 141 hold for a cost auditor too, and an internal auditor is barred.' },
  },
  ask: 'Can this person or firm be appointed as cost auditor of Company X?',
  hints: ['Is this a cost accountant in practice?', 'Is there another office in, or a debt to, the company?'],
  items: [
    item('A cost accountant with a valid certificate of practice, who has never dealt with Company X.', 'yes', 'tie', 'Qualification and independence are both given.'),
    item('A firm of three cost accountants in practice, without ties to Company X.', 'yes', 'paper', 'A firm of cost accountants can be appointed too.'),
    item('A cost accountant in practice, who was the cost auditor of Company X in the last year as well.', 'yes', 'tie', 'The rules do not bar a new appointment for the next year.'),
    item('A chartered accountant in practice, who knows factories well but is no cost accountant.', 'paper', 'yes', 'Section 148(3) asks for a cost accountant.'),
    item('A member of the Institute of Cost Accountants who works in a bank and holds no certificate of practice.', 'paper', 'yes', 'A cost accountant under the Act holds a valid certificate of practice.'),
    item('An engineer who has run a cost office for twenty years.', 'paper', 'yes', 'Experience does not replace the qualification.'),
    item('A member who is both a chartered and a cost accountant in practice, and is the auditor of the accounts of Company X.', 'stat', 'yes', 'Section 148(3) bars the auditor appointed under section 139.'),
    item('A person in practice with both qualifications, whom the members of Company X appointed under section 139 for five years.', 'stat', 'tie', 'The auditor of the accounts cannot audit the cost records as well.'),
    item('A cost accountant in practice, who is the internal auditor of Company X.', 'tie', 'yes', 'Nobody should judge their own work. Section 144 names internal audit among the barred services.'),
    item('A cost accountant in practice, whose spouse is the finance head of Company X, a key managerial person.', 'tie', 'yes', 'A relative who is a director or key managerial person is a bar under section 141.'),
    item('A cost accountant in practice, who owns shares of Company X.', 'tie', 'yes', 'An auditor may hold no share of the company.'),
    item('A cost accountant in practice, who owes Company X ₹ 12 lakh.', 'tie', 'yes', 'A debt above ₹ 5 lakh is a bar under section 141.'),
  ],
});

const CHOOSE: Scene[] = [
  scene('The same firm has chartered and cost accountants as partners. It is the auditor of the accounts of a company. The board wants it as cost auditor too, “as other partners would do the work”. What is right?', 'Not possible, as the firm is the auditor under section 139', 'The bar is tied to the person or firm that was appointed under section 139. Other partners of the same firm do not change this.', ['Possible, as other partners do the work', 'Looked at the partners and not at the firm.', 'The firm holds the office.'], ['Possible, if the fee is paid to another bank', 'Invented a condition.', 'The way of payment plays no part.'], ['Not possible, as a firm is never a cost auditor', 'Reached the right end by a wrong road.', 'A firm of cost accountants can be appointed.']),
  scene('Before the appointment, the board asks a cost accountant for the consent only. What is missing under rule 6?', 'A certificate on eligibility, limits and pending cases', 'The cost auditor also certifies that there is no disqualification, that the criteria of section 141 are met, that the limits are kept, and that the list of pending proceedings is right.', ['A bank guarantee for the fee of the first year', 'Invented a security.', 'The rule asks for a certificate.'], ['A list of the costs of all other clients', 'Asked for secrets of other clients.', 'Such a list would break secrecy.'], ['An order of the Tribunal on the choice of person', 'Invented an authority.', 'The Tribunal has no part in the appointment.']),
  scene('A cost auditor accepts, during the year, to keep the cost records of the same company against a fee. What follows?', 'It is not allowed, as the auditor would audit work of the same person', 'Section 144 bars the keeping of books and records by the auditor, and it applies to the cost auditor as far as it fits.', ['It is allowed, as cost records are not accounts', 'Looked for a gap in the words.', 'The danger is the same: nobody can judge their own work.'], ['It is allowed, if the board agrees in writing', 'Let the board waive the bar.', 'The barred services cannot be approved.'], ['It is a duty, as nobody knows the records better', 'Turned the bar into a duty.', 'The company keeps the records.']),
  scene('Company X has an audit committee. The board appoints a cost auditor without asking the committee. What is wrong?', 'The recommendation of the committee is missing', 'Where there is an audit committee, the board appoints the cost auditor on its recommendation, and the committee also recommends the fee.', ['The members had to appoint the cost auditor', 'Named the body for the auditor of the accounts.', 'The cost auditor is appointed by the board.'], ['The Central Government had to appoint the cost auditor', 'Named the receiver of the notice.', 'The Central Government is told of it.'], ['Nothing, as the committee deals with accounts only', 'Overlooked the rule on the fee and appointment.', 'Rule 14 of the audit rules gives the committee this part.']),
  scene('A cost auditor was in order at the start. In August this person becomes a director of the audited company. What happens to the office?', 'It falls vacant, and the board fills the vacancy', 'The rules on disqualification apply to the cost auditor too. A bar that arises later makes the office fall vacant.', ['It goes on till the report has been given', 'Let the disqualification wait.', 'The auditor has to vacate the office.'], ['It passes to the auditor of the accounts', 'Named somebody who is barred.', 'The auditor under section 139 cannot be cost auditor.'], ['It ends only if the members vote on it', 'Added a step.', 'The office falls vacant by law.']),
  scene('Two sisters are cost accountants in practice. One of them is cost auditor of Company X. The other is offered the post of financial controller there, below the key managerial persons. Does section 141 bar the first one for this reason?', 'No, as the bar names directors and key managerial persons', 'The bar on relatives in the service of the company covers directors and key managerial personnel. Good practice still asks for a talk on independence.', ['Yes, as no relative may work in the company at all', 'Went beyond the section.', 'It names two groups only.'], ['Yes, as sisters count as one and the same person', 'Mixed up relative and person.', 'A sister is a relative, and the section says when that matters.'], ['No, as section 141 is never used for cost auditors', 'Reached the right end by a wrong road.', 'Section 148(5) applies it as far as it fits.']),
  scene('A company has two plants and appoints one cost auditor for each of them. The two reports use different units. Which rule helps the two auditors most?', 'The cost auditing standards, which both have to follow', 'Section 148(3) binds each cost auditor to the cost auditing standards.', ['The rules of a stock exchange, which set the units', 'Named rules with another aim.', 'They do not deal with cost records.'], ['The wishes of the larger plant, which go first', 'Let a plant set the standard.', 'Both auditors follow the same standards.'], ['The rules on joint auditors, with one chief for both', 'Invented a chief.', 'No joint auditor is the chief of another.']),
  scene('A firm of cost accountants has a partner who is a director of Company X. Another partner without any tie to Company X shall sign the cost audit report. Can the firm be appointed as cost auditor of Company X?', 'No, as a partner of an officer is barred too', 'Section 141 bars an officer of the company, and also a person who is a partner of an officer. All partners of this firm are in that position.', ['Yes, as the partner who signs has no tie', 'Looked at one partner only.', 'The tie of one partner bars the others.'], ['Yes, if the director stays away from the audit', 'Tried to cure a bar by staying away.', 'The section makes no such exception.'], ['No, as only single persons can be cost auditors', 'Reached the right end by a wrong road.', 'Firms of cost accountants can be appointed.']),
  scene('A chartered accountant offers to make the cost audit, “as I know accounts better than anybody”. This person is not a cost accountant. What does section 148(3) say?', 'Not possible, as a cost accountant is needed', 'The audit of cost records is made by a cost accountant in practice.', ['Possible, as both professions audit companies', 'Treated the professions as one.', 'Each audit asks for its own qualification.'], ['Possible, if the cost auditing standards are followed', 'Let the standards replace the qualification.', 'Both are needed.'], ['Not possible, as only the CAG makes cost audits', 'Named the wrong person.', 'A cost accountant makes the audit.']),
  scene('At the annual general meeting the members want to elect the cost auditor by a vote of their own. Who appoints the cost auditor under section 148(3)?', 'The board, and the members ratify the fee', 'The Act gives the appointment to the board. The members come in when the remuneration is ratified.', ['The members, as for the auditor of the accounts', 'Used the rule of section 139.', 'Section 148 has a rule of its own.'], ['The Central Government, as it gets the report', 'Took the receiver for the appointer.', 'It is only told of the appointment.'], ['The auditor of the accounts, as a colleague', 'Gave a colleague the choice.', 'The board appoints.']),
  scene('A cost accountant works full time as plant controller of Company Y. Company X would like this person as cost auditor for work at weekends. What is right?', 'Not possible, because of the full-time employment', 'The bars of section 141 apply to the cost auditor as far as they fit. Full-time employment elsewhere is one of them.', ['Possible, as Company Y is not Company X', 'Looked for a tie to the client only.', 'The clause speaks of employment elsewhere.'], ['Possible, as weekends are free time', 'Looked at the hours.', 'The employment itself is the bar.'], ['Not possible, as plant controllers know too much', 'Reached the right end by a wrong road.', 'Knowledge is no bar.']),
  scene('The spouse of a cost accountant in practice holds shares of Company X with a face value of ₹ 60,000. There is no other tie. Can Company X appoint this cost accountant as cost auditor?', 'Yes, as a relative may hold up to ₹ 1 lakh', 'The limit for relatives in the audit rules is ₹ 1 lakh of face value, and it applies here as well.', ['No, as a spouse may hold no share', 'Used the rule for the auditor.', 'For relatives there is a limit.'], ['No, as the limit for shares is ₹ 50,000', 'Made up a limit.', 'It is ₹ 1 lakh of face value.'], ['Yes, as bars on shares do not reach cost auditors', 'Reached the right end by a wrong road.', 'They do, as far as they fit.']),
];
const choose = sceneTemplate({ id: 'U12.choosing-a-cost-auditor', conceptId: 'c4', difficulty: 'complex', scenes: CHOOSE, conventions: [AS_IN_FORCE], hints: ['Qualification, independence, and the right body for the appointment.'] });

export const limitTemplates = asTwoMarks(kinds, trueCost, use, list, record, duty, share, may, choose);
