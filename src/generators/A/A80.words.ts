/** A80 word templates: terms, places in the Balance Sheet, the two charges of a tariff, facts on the law and the regulations, and cases to judge. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './company.shared';

const terms = matchTemplate({
  id: 'A80.match-terms',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Distribution licensee', 'company that supplies electricity to consumers in an area'],
    ['Central Commission', 'body that regulates tariffs of central stations and of supply between states'],
    ['State Commission', 'body that fixes what consumers in a state pay'],
    ['Appellate Tribunal', 'body that hears appeals against orders of the commissions'],
    ['Security deposit', 'money of the consumer held against unpaid bills'],
    ['Service line contribution', 'money of the consumer towards the cost of a line'],
    ['Capacity charge', 'part of a tariff that recovers the fixed cost'],
    ['Energy charge', 'part of a tariff that recovers the cost of fuel'],
    ['Load factor', 'use of electricity as a percentage of the full load'],
  ],
  hints: ['Who pays, who decides, and what is the money for?'],
});

type S = 'res' | 'ncl' | 'cur' | 'ppe';
const sheet = classifyTemplate<S>({
  id: 'A80.place-in-the-balance-sheet',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    res: { label: 'Reserves and Surplus', means: 'This line holds what belongs to the owners beyond the share capital, and contributions that are not to be repaid.' },
    ncl: { label: 'Non-current liabilities', means: 'This line holds what is owed for longer than a year.' },
    cur: { label: 'Current liabilities', means: 'This line holds what is to be settled within a year.' },
    ppe: { label: 'Property, plant and equipment', means: 'This line holds the lasting assets in use.' },
  },
  ask: 'The company treats contributions as capital reserve. Where does this item stand in its Balance Sheet?',
  hints: ['Is it owed, owned, or kept for good? And for how long?'],
  items: [
    item('Balance of contributions of consumers towards service lines, not yet taken to income', 'res', 'ncl', 'The money is not to be repaid.'),
    item('Balance of a government grant for a substation, not yet taken to income', 'res', 'cur', 'It is released over the life of the substation.'),
    item('Profit kept in the business', 'res', 'cur', 'It belongs to the owners.'),
    item('Security deposits of consumers who will go on using electricity for many years', 'ncl', 'res', 'The money belongs to the consumers and is returned when supply ends.'),
    item('Loan from a bank for a new line, to be repaid from 2030', 'ncl', 'cur', 'No part of it is due within a year.'),
    item('Bill for coal, to be paid in 30 days', 'cur', 'ncl', 'It is due soon.'),
    item('Security deposit of a consumer who has left, to be refunded next month', 'cur', 'ncl', 'It is due within a year.'),
    item('Instalment of a loan to be paid in June 2026', 'cur', 'ncl', 'It falls due within twelve months of 31 March 2026.'),
    item('Meters in the houses of consumers, owned by the company', 'ppe', 'cur', 'They are used for many years and belong to the company.'),
    item('Transformers and overhead lines', 'ppe', 'res', 'They are the lasting equipment of the business.'),
    item('Cooling towers of a power station', 'ppe', 'ncl', 'They are a part of the station.'),
  ],
});

type T = 'cap' | 'en' | 'inc' | 'none';
const charge = classifyTemplate<T>({
  id: 'A80.part-of-the-tariff',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    cap: { label: 'Capacity charge', means: 'It recovers costs that do not depend on the units made.' },
    en: { label: 'Energy charge', means: 'It recovers the cost of fuel.' },
    inc: { label: 'Incentive', means: 'It rewards units above the norm.' },
    none: { label: 'No part of the tariff', means: 'It is money or cost outside the tariff of the station.' },
  },
  ask: 'Under the central regulations, through which part of its tariff does a coal-fired power station recover or earn this?',
  hints: ['Does it depend on the units? Is it a cost of the station at all?'],
  items: [
    item('Return on equity', 'cap', 'inc', 'It is one of the five parts of the annual fixed cost.'),
    item('Interest on loan', 'cap', 'none', 'It is one of the five parts of the annual fixed cost.'),
    item('Depreciation', 'cap', 'en', 'It is one of the five parts of the annual fixed cost.'),
    item('Operation and maintenance expenses', 'cap', 'en', 'They are allowed as a fixed sum and not for each unit.'),
    item('Interest on working capital', 'cap', 'en', 'It is one of the five parts of the annual fixed cost.'),
    item('Landed cost of coal', 'en', 'cap', 'It grows with the units made.'),
    item('Secondary fuel oil', 'en', 'cap', 'It is fuel.'),
    item('Reward for units above the normative plant load factor', 'inc', 'cap', 'It is paid in paise for each extra unit.'),
    item('Interest on a loan for another business of the company', 'none', 'cap', 'Users of electricity do not pay for another business.'),
    item('Dividend above the return that is allowed', 'none', 'cap', 'The owners receive the return on equity through the tariff and no more.'),
  ],
});

const law: readonly Fact[] = [
  fact('The Electricity Act, 2003 replaced the Acts of 1910, 1948 and 1998.', 'The Electricity (Supply) Act, 1948 is still in force beside the Act of 2003.', 'Section 185 repealed the Indian Electricity Act, the Electricity (Supply) Act and the Electricity Regulatory Commissions Act.'),
  fact('An electricity company prepares its accounts under the Companies Act, 2013.', 'An electricity company prepares its accounts on the double account system.', 'Splitting the Balance Sheet into a capital and a general part is history. Schedule III gives the form.'),
  fact('An electricity company uses the depreciation rates notified by the Central Commission in its accounts.', 'An electricity company has to use the useful lives of the Companies Act in its accounts.', 'Part B of Schedule II of the Companies Act gives way to what a regulator has notified for accounting.'),
  fact('A distribution licensee keeps separate accounts for any other business.', 'A distribution licensee may mix the accounts of its other business with those of supply.', 'Section 51 asks for it, so that neither business pays for the other.'),
  fact('Supply to consumers through a prepaid meter needs no security for unpaid bills.', 'Supply to consumers through a prepaid meter needs twice the usual security.', 'Section 47 rules it out, as such a consumer pays before using electricity.'),
  fact('The State Commission fixes the tariff for consumers in its state.', 'The Appellate Tribunal fixes the tariff for consumers in each state.', 'The Tribunal hears appeals against the orders of the commissions.'),
  fact('The central tariff regulations now in force cover the years 2024 to 2029.', 'The central tariff regulations now in force cover the years 2019 to 2024.', 'The regulations of 2024 apply from 1 April 2024 to 31 March 2029.'),
  fact('Interest on security deposits is an expense of the electricity company.', 'Interest on security deposits is income of the electricity company.', 'The company holds the money of the consumers and has to pay for it.'),
];
const lawTrue = factTemplate({ id: 'A80.true-on-the-law', conceptId: 'c1', difficulty: 'medium', about: 'the law on electricity companies in December 2026', facts: law, hints: ['Which Act is in force, and who does what under it?'] });

const tariff: readonly Fact[] = [
  fact('Equity above 30% of the capital cost is treated as a loan.', 'Equity above 30% of the capital cost earns the full return on equity.', 'The debt-equity ratio for the tariff is 70 : 30.'),
  fact('If equity is only 20% of the capital cost, the tariff takes 20%.', 'If equity is only 20% of the capital cost, the tariff takes 30%.', 'Actual equity counts when it is below the limit.'),
  fact('The repayment of loan in a year is taken as equal to the depreciation allowed.', 'The repayment of loan in a year is taken from the bank statement.', 'The real dates of repayment do not matter for the tariff.'),
  fact('A grant for a project is left out when equity and loan are split.', 'A grant for a project counts as equity of the company.', 'The owners did not pay for this part, so they earn no return on it.'),
  fact('Depreciation for the tariff stops at 90% of the cost for most assets.', 'Depreciation for the tariff goes on until the full cost of every asset is recovered.', 'A salvage value of 10% is kept. For IT equipment it is nil.'),
  fact('Interest on loan is worked on the average loan of the year.', 'Interest on loan is worked on the loan first taken, for all years.', 'The loan falls with the depreciation of each year.'),
  fact('Working capital for the tariff is worked out from fixed rules.', 'Working capital for the tariff is taken from the last Balance Sheet.', 'It covers, for instance, receivables for 45 days, whatever the real figure is.'),
];
const tariffStatements = statementsTemplate({ id: 'A80.statements-on-the-tariff', conceptId: 'c5', difficulty: 'complex', about: 'a tariff under the central regulations of 2024', facts: tariff, hints: ['The regulations often take a figure by rule and not from the books.'] });
const tariffTrue = factTemplate({ id: 'A80.true-on-equity-and-loan', conceptId: 'c5', difficulty: 'medium', about: 'a tariff under the central regulations of 2024', facts: tariff, hints: ['The regulations often take a figure by rule and not from the books.'] });

const contributions: readonly Fact[] = [
  fact('A contribution of consumers towards a line is released to income over the life of the line.', 'A contribution of consumers towards a line is income of the year in which it is received.', 'It is matched with the depreciation of the line.'),
  fact('A security deposit is a liability of the electricity company.', 'A security deposit is income of the electricity company.', 'The money is returned when the supply ends.'),
  fact('A service line contribution is not refunded.', 'A service line contribution is refunded when the consumer leaves.', 'It pays for a part of the line. The security deposit is what is returned.'),
  fact('A grant for a substation may be deducted from the cost of the substation.', 'A grant for a substation has to be shown as share capital.', 'The other way is to keep it apart and release it with the depreciation. Both give the same profit.'),
  fact('Depreciation is charged on the whole cost of a line when the contribution is kept as capital reserve.', 'No depreciation is charged on a line that consumers helped to pay for.', 'The income released from the reserve then covers the share of the consumers.'),
  fact('The balance of a contribution falls each year.', 'The balance of a contribution stays the same for ever.', 'A part goes to the Statement of Profit and Loss each year.'),
];
const contributionTf = tfTemplate({ id: 'A80.tf-contributions', conceptId: 'c3', difficulty: 'easy', facts: contributions, hints: ['Will the money have to be returned? If not, for how long does it serve?'] });

const scenes: Scene[] = [
  {
    stem: 'A supplier received ₹ 60 lakh in security deposits and ₹ 40 lakh in service line contributions this year. The manager wants to show ₹ 100 lakh as other income. How much of it is income at once?',
    correct: 'None of it',
    wrong: [err('₹ 100 lakh', 'Took receipts for income.', 'One sum has to be returned, and the other belongs to many years.', true), err('₹ 40 lakh', 'Took the contributions as income at once.', 'They are released over the life of the lines.'), err('₹ 60 lakh', 'Took the deposits as income.', 'They belong to the consumers.')],
    why: 'The deposits are a liability. The contributions go to income in step with depreciation, starting when the lines are in use.',
  },
  {
    stem: 'A line cost ₹ 500 lakh, and consumers paid ₹ 200 lakh of it. The line lasts 25 years. The company may deduct the contribution from the cost, or keep it as a reserve and release it. By how much does the yearly profit differ between the two ways?',
    correct: 'There is no difference',
    wrong: [err('₹ 8 lakh', 'Looked at the income released only.', 'With the reserve the depreciation is also higher by ₹ 8 lakh.', true), err('₹ 20 lakh', 'Looked at the depreciation of the whole line.', 'The part of the consumers is met by the income released.'), err('₹ 12 lakh', 'Took the net cost for the difference.', '₹ 12 lakh is the net cost in both cases.')],
    why: 'Deducted: 300 ÷ 25 = 12. As a reserve: 500 ÷ 25 − 200 ÷ 25 = 20 − 8 = 12.',
  },
  {
    stem: 'A new power station costs ₹ 1,000 crore. The owners paid ₹ 500 crore of it in equity, hoping for a higher return on equity in the tariff. How much equity earns that return?',
    correct: '₹ 300 crore',
    wrong: [err('₹ 500 crore', 'Took the equity that was paid in.', 'Equity above 30% counts as a loan.', true), err('₹ 700 crore', 'Took the share of the loan.', 'Equity is the 30, not the 70.'), err('₹ 150 crore', 'Took 30% of the equity paid in.', 'The limit is 30% of the capital cost.')],
    why: '30% of ₹ 1,000 crore. On the other ₹ 200 crore the owners receive the rate of interest on loans.',
  },
  {
    stem: 'A power station has a moratorium: its bank asks for no repayment in the first two years. Depreciation of ₹ 80 lakh a year is allowed. How does the loan for the tariff move in these years?',
    correct: 'It falls by ₹ 80 lakh a year',
    wrong: [err('It does not move until the bank is repaid', 'Followed the bank.', 'The regulations count repayment from the first year of operation.', true), err('It rises by the interest of the two years', 'Added interest to the loan.', 'The tariff pays the interest each year.'), err('It falls to nil at once', 'Took the moratorium for a gift.', 'The loan remains. Only its repayment is put off.')],
    why: 'Repayment is taken as equal to depreciation, whatever the loan agreement says.',
  },
  {
    stem: 'A coal-fired station was ready to work for the whole year at the norm, but the buyers asked for few units. Which charge protects its owners?',
    correct: 'The capacity charge',
    wrong: [err('The energy charge', 'Took the charge for fuel.', 'It falls with the units, as less coal is burnt.', true), err('The incentive', 'Took the reward for extra units.', 'The station made fewer units, not more.'), err('The security deposit', 'Took the money of consumers.', 'It covers unpaid bills.')],
    why: 'The capacity charge depends on the station being available. It recovers the fixed cost, with the return on equity.',
  },
  {
    stem: 'A supplier owes a factory interest of ₹ 9,000 on its security deposit. The next bill is ₹ 80,000. The factory is to pay the difference. What is the supplier’s income from this bill?',
    correct: '₹ 80,000',
    wrong: [err('₹ 71,000', 'Took the money received.', 'The interest settles a part of the bill. It does not lower the sale.', true), err('₹ 89,000', 'Added the interest.', 'The interest is an expense of the supplier.'), err('₹ 9,000', 'Took the interest for income.', 'The supplier owes it.')],
    why: 'Two things are settled together: a sale of ₹ 80,000 and a debt of ₹ 9,000 for interest.',
  },
  {
    stem: 'An old transformer with a value of ₹ 12 lakh in the books is taken out and scrapped for nothing. A new one costs ₹ 50 lakh and does the same work. How much is capital expenditure?',
    correct: '₹ 50 lakh',
    wrong: [err('₹ 38 lakh', 'Deducted the old transformer.', 'The ₹ 12 lakh is a loss. It is not taken off the new asset.', true), err('Nil, as the new one does the same work', 'Took a replacement for a repair.', 'A whole asset with a new life has been bought.'), err('₹ 62 lakh', 'Added the old transformer.', 'It has left the business.')],
    why: 'The new transformer is an asset at its full cost. The old one is written off to the Statement of Profit and Loss.',
  },
  {
    stem: 'A supplier also lets out its poles to cable companies. The rent is put together with the income from electricity, and the costs of the poles are not known. What is missing?',
    correct: 'Separate accounts for the other business',
    wrong: [err('A licence of the bank regulator', 'Took cables for banking.', 'The other business is no financial business.', true), err('A security deposit from the Central Government', 'Mixed up two rules.', 'Deposits secure the bills of consumers.'), err('Nothing, as all of it is income of one company', 'Looked at the company as a whole.', 'Consumers of electricity must not pay for another business, nor lose its share of the income.')],
    why: 'Section 51 of the Electricity Act asks a distribution licensee to keep separate accounts for each other business.',
  },
];
const judged = sceneTemplate({ id: 'A80.judge-the-case', conceptId: 'c3', difficulty: 'complex', scenes, hints: ['Whose money is it, and for how long? What do the rules take, and what do the books show?'] });

export const wordTemplates: Template[] = [terms, sheet, charge, lawTrue, tariffTrue, tariffStatements, judged].map(twoMarks);
export const tfTemplates: Template[] = [contributionTf].map(twoMarks);
