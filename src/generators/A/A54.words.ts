/** A54 word templates: departments and their books, bases for sharing expenses, transfers, unrealised profit, commission. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './A54.shared';

const DEPARTMENT_FACTS: Fact[] = [
  fact('Departments of a shop usually work under one roof, while branches are in different places.', 'Branches of a business usually work under one roof, while departments are in different places.', 'A department is a part of one shop or works. A branch is an outpost.'),
  fact('Departmental accounts show which part of a business earns the profit and which part does not.', 'Departmental accounts change the total profit that a business earns.', 'The total is the same as before. It is only shown in parts.'),
  fact('Common expenses have to be shared among departments, as they arise for all of them together.', 'Common expenses arise separately in each department, so there is nothing to be shared.', 'Rent of the whole building is an example. Most expenses of a distant branch arise at the branch alone.'),
  fact('Income that no department has earned goes to the General Profit and Loss Account.', 'Income that no department has earned is shared equally among the departments.', 'A dividend on shares held by the business is an example.'),
  fact('Departmental accounts can be kept in columns within one set of books.', 'Departmental accounts need a separate set of books for each department.', 'Purchase and sales books with a column for each department are enough.'),
  fact('A department with a low profit may still be useful if it brings customers to the others.', 'A department with a low profit has to be closed at once.', 'Departmental figures are a help in judging. They do not show what one department does for another.'),
  fact('An expense that arises for one department alone is charged to that department in full.', 'An expense that arises for one department alone is shared among all departments.', 'Sharing is only for costs that serve several departments.'),
  fact('Interest on a loan taken for the whole business is charged in the General Profit and Loss Account.', 'Interest on a loan taken for the whole business is charged to the largest department.', 'It is a cost of finance, and no department has caused it.'),
];
const departments = factTemplate({ id: 'A54.true-departments-and-their-accounts', conceptId: 'c1', difficulty: 'easy', about: 'departmental accounts', facts: DEPARTMENT_FACTS, hints: ['What are such accounts for, and which costs belong to one department?'] });

type Basis = 'purchases' | 'sales' | 'area' | 'workers';
const bases = classifyTemplate<Basis>({
  id: 'A54.basis-for-an-expense',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    purchases: { label: 'Purchases of each department', chosen: 'Shared it by purchases.', means: 'Purchases fit costs and gains that come with buying goods.' },
    sales: { label: 'Sales of each department', chosen: 'Shared it by sales.', means: 'Sales fit costs that come with selling goods and collecting the money.' },
    area: { label: 'Floor area of each department', chosen: 'Shared it by floor area.', means: 'Floor area fits costs of the building.' },
    workers: { label: 'Number of workers in each department', chosen: 'Shared it by the number of workers.', means: 'The number of workers fits costs that are incurred for the staff.' },
  },
  conventions: ['Each item serves all departments, and no better record is kept.'],
  ask: 'Which basis suits this item best when it is shared among the departments of a shop?',
  hints: ['What makes this item larger: buying, selling, space or people?'],
  items: [
    item('Carriage on goods bought.', 'purchases', 'sales', 'It grows with the goods that come in.'),
    item('Discount received from suppliers.', 'purchases', 'sales', 'It is earned on what is bought.'),
    item('Commission of the manager who buys for all departments.', 'purchases', 'workers', 'It is paid for buying.'),
    item('Discount allowed to customers.', 'sales', 'purchases', 'It is given on what is sold.'),
    item('Bad debts, if no record is kept by department.', 'sales', 'purchases', 'They arise from goods sold.'),
    item('Advertising of the whole shop.', 'sales', 'area', 'It serves the selling of goods.'),
    item('Delivery of goods to customers.', 'sales', 'purchases', 'It is a cost of selling, and not of buying.'),
    item('Rent of the shop building.', 'area', 'sales', 'Each department uses a part of the space.'),
    item('Municipal rates and taxes on the building.', 'area', 'sales', 'They are paid for the building.'),
    item('Repairs to the roof of the shop.', 'area', 'workers', 'It is a cost of the space that is used.'),
    item('Canteen for the staff.', 'workers', 'area', 'It is run for the people who work there.'),
    item('Welfare of the staff: medical care and outings.', 'workers', 'sales', 'It depends on how many people there are.'),
    item('Salary of the officer who recruits and trains the staff.', 'workers', 'sales', 'The work grows with the number of people.'),
  ],
});

type Place = 'direct' | 'share' | 'general' | 'none';
const places = classifyTemplate<Place>({
  id: 'A54.where-does-the-item-go',
  conceptId: 'c1',
  difficulty: 'medium',
  cats: {
    direct: { label: 'Charge it to one department in full', means: 'This is for a cost that can be traced to a single department.' },
    share: { label: 'Share it among the departments on a suitable basis', means: 'This is for a common cost that has a sensible basis.' },
    general: { label: 'Take it to the General Profit and Loss Account', means: 'This is for items of the business as a whole for which no sensible basis exists.' },
    none: { label: 'Leave it out of all these profit accounts', means: 'This is for items that are neither income nor expense of the year.' },
  },
  ask: 'A shop with three departments draws up its accounts for the year. How is this item dealt with?',
  hints: ['Is it an expense or income of the year? If so, who has caused it?'],
  items: [
    item('Wages of the tailors in the clothing department.', 'direct', 'share', 'These people work for one department only.'),
    item('Breakage of goods in the crockery department.', 'direct', 'general', 'The loss arose in one department.'),
    item('Depreciation of an oven that only the bakery uses.', 'direct', 'share', 'The asset serves one department.'),
    item('Rent of the building in which all departments work.', 'share', 'general', 'Floor area is a sensible basis.'),
    item('Lighting of the shop, with the number of light points known.', 'share', 'general', 'The light points show how much each department uses.'),
    item('Insurance of the stock of all departments under one policy.', 'share', 'general', 'The average stock of each department is a sensible basis.'),
    item('Interest on debentures.', 'general', 'share', 'It is a cost of finance for the business as a whole.'),
    item('Profit on the sale of an old office building.', 'general', 'none', 'It is income, but no department has earned it.'),
    item('Remuneration of the managing director.', 'general', 'share', 'The director looks after the whole business.'),
    item('Reserve for unrealised profit in goods passed between departments.', 'general', 'none', 'It corrects the profit of the business and is not a cost of the department that holds the goods.'),
    item('Purchase of new shelves for the toy department.', 'none', 'direct', 'It is an asset. Only its depreciation is an expense.'),
    item('Repayment of a bank loan.', 'none', 'general', 'Paying back a debt is not an expense.'),
    item('Fresh capital brought in by the owner.', 'none', 'general', 'Capital is not income.'),
  ],
});

const matching = matchTemplate({
  id: 'A54.match-expense-and-basis',
  conceptId: 'c2',
  difficulty: 'easy',
  intro: 'A business shares its common expenses among its departments. Match each expense with the basis that suits it best.',
  heads: ['Expense', 'Basis'],
  pairs: [
    ['Power for machines', 'Horsepower of the machines × hours worked'],
    ['Depreciation of machines, all at one rate', 'Value of the machines in each department'],
    ['Insurance of stock', 'Average stock of each department'],
    ['Lighting', 'Number of light points'],
    ['Heating of the building', 'Floor area'],
    ['Employer’s contribution to staff insurance', 'Wages of each department'],
    ['Travelling salesmen’s commission', 'Sales of each department'],
  ],
  hints: ['Look for the figure that makes the expense grow.'],
});

const TRANSFER_FACTS: Fact[] = [
  fact('A transfer is credited to the department that sends the goods.', 'A transfer is debited to the department that sends the goods.', 'The sender has given up goods, as in a sale.'),
  fact('A transfer is debited to the department that receives the goods.', 'A transfer is credited to the department that receives the goods.', 'For the receiver it is like a purchase.'),
  fact('Goods passed on at cost need no reserve if they are unsold at the year-end.', 'Goods passed on at cost need a reserve if they are unsold at the year-end.', 'There is no profit in them.'),
  fact('Transfers at selling price give the sending department a share of the profit.', 'Transfers at selling price leave the sending department without any profit.', 'It is treated as if it had sold the goods to a customer.'),
  fact('Transfers between departments do not appear in the Trading Account of the whole business.', 'Transfers between departments raise the sales of the whole business.', 'Nothing has been sold to an outsider. The debit and the credit cancel out.'),
  fact('Transfers at cost hide what the sending department has earned.', 'Transfers at cost hide what the business as a whole has earned.', 'All the profit on these goods is shown by the department that receives them. The total is right.'),
  fact('With cost plus 25%, the profit is one-fifth of the transfer price.', 'With cost plus 25%, the profit is one-fourth of the transfer price.', 'Cost is 100 and the price is 125, so the profit is 25 out of 125.'),
  fact('Goods sent back to the supplying department undo the transfer at the price that was charged.', 'Goods sent back to the supplying department undo the transfer at cost, whatever was charged.', 'Otherwise a profit or loss would be left on goods that nobody has used.'),
];
const transfers = factTemplate({ id: 'A54.true-transfers-between-departments', conceptId: 'c4', difficulty: 'easy', about: 'goods passed from one department to another', facts: TRANSFER_FACTS, hints: ['Treat the two departments as a seller and a buyer. Then look at the business as a whole.'] });

const RESERVE_FACTS: Fact[] = [
  fact('The profit in unsold transferred goods is found at the margin of the department that sent them.', 'The profit in unsold transferred goods is found at the margin of the department that holds them.', 'The sender put the profit into the price.'),
  fact('The margin of the sender is its gross profit divided by its sales and transfers together.', 'The margin of the sender is its gross profit divided by its sales to outsiders alone.', 'The gross profit was earned on both.'),
  fact('The reserve for unrealised profit in opening stock is credited this year.', 'The reserve for unrealised profit in opening stock is charged again this year.', 'Those goods have now been sold, so the profit has been earned.'),
  fact('The reserve on opening stock is found at last year’s margin of the sender.', 'The reserve on opening stock is found at this year’s margin of the sender.', 'The goods were priced last year.'),
  fact('Wages that the receiving department has added to the goods are left out when the reserve is found.', 'Wages that the receiving department has added to the goods are included when the reserve is found.', 'These were paid to outsiders. Only the transfer price has a profit inside it.'),
  fact('No reserve is needed for transferred goods that have been sold to customers.', 'A reserve is needed for transferred goods that have been sold to customers.', 'A customer has paid for them, so the profit has been earned.'),
  fact('In the Balance Sheet, stock is shown less the reserve for unrealised profit.', 'In the Balance Sheet, stock is shown at the transfer price, without a deduction.', 'The business may not value its own goods above what they cost.'),
];
const reserve = statementsTemplate({ id: 'A54.statements-on-unrealised-profit', conceptId: 'c5', difficulty: 'medium', about: 'unrealised profit in stock that one department has got from another at selling price', facts: RESERVE_FACTS, hints: ['Who put the profit into the price, and has a customer paid it?'] });

const PAY_FACTS: Fact[] = [
  fact('If transfers include a profit, a commission on departmental profit is found after the unrealised part has been taken out.', 'If transfers include a profit, a commission on departmental profit is found before the unrealised part has been taken out.', 'A manager is not to be paid for a profit that nobody has earned yet.'),
  fact('To correct a profit shown after a 10% commission, first bring it back to 100 parts from 90.', 'To correct a profit shown after a 10% commission, first add 10% of that profit.', 'The commission was 10 parts of the profit before it, and 90 parts were left.'),
  fact('Unrealised profit is taken from the department that sent the goods.', 'Unrealised profit is taken from the department that holds the goods.', 'The sender has counted this profit as its own.'),
  fact('A commission on profit after charging the commission is smaller than one on profit before charging it.', 'A commission on profit after charging the commission is larger than one on profit before charging it.', 'At 10% it is 10 parts in 110 of the profit before commission, and not 10 in 100.'),
  fact('A minimum commission is paid even if the department makes a loss.', 'A minimum commission is cancelled if the department makes a loss.', 'This is what a minimum is for. It makes the loss larger.'),
  fact('Partners in charge of departments may be given a share of the profit of their own department first.', 'Partners in charge of departments may take only equal shares of the total profit.', 'The partners may agree on any way of sharing.'),
  fact('A reserve for unrealised profit is deducted before the rest of the profit is shared among partners.', 'A reserve for unrealised profit is deducted after the whole profit has been shared among partners.', 'Partners cannot be credited with a profit that has not been earned.'),
  fact('A corrected commission is worked out separately for each manager, at the rate agreed with that manager.', 'A corrected commission is worked out for all managers together, at one average rate.', 'Rates and unrealised profits differ from one department to the next.'),
];
const pay = factTemplate({ id: 'A54.true-commission-and-shares-of-profit', conceptId: 'c7', difficulty: 'medium', about: 'managers’ commission and partners’ shares in departmental profit', facts: PAY_FACTS, hints: ['Correct the profit first, and share it out afterwards.'] });

const SCENES: Scene[] = [
  {
    stem: 'The Cloth department passes cloth to Tailoring at cost. The manager of Cloth is paid by departmental profit and complains. Which change would show fairly what both departments earn?',
    correct: 'Transfer at the price that outside tailors pay for such cloth',
    wrong: [
      err('Keep the transfers at cost and give both managers the same pay', 'Gave up measuring the result.', 'The accounts would still show nothing earned on these goods by Cloth.', true),
      err('Transfer at cost, and add the transfers to the sales of the business', 'Counted goods as sold that have not left the business.', 'The departmental result of Cloth would not change, and the sales would be overstated.'),
      err('Transfer at the price of the finished clothes', 'Gave the whole profit to the first department.', 'Tailoring would then show a loss of all its own costs.'),
    ],
    why: 'At the outside price, Cloth earns what it could have earned from customers, and Tailoring pays what it would have paid to a supplier.',
  },
  {
    stem: 'A shop pays ₹ 1,20,000 rent. Its ground floor is far better for selling than its upper floor. Both have the same area. How should the rent be shared?',
    correct: 'By floor area, with the ground floor given a greater weight',
    wrong: [
      err('Equally, as the two floors have the same area', 'Looked at the area and not at its value.', 'A shop owner would pay more for the ground floor, so the departments there should bear more.', true),
      err('In the General Profit and Loss Account, as no basis is exact', 'Gave up a cost that can be shared sensibly.', 'A basis need not be exact. It has to be sensible.'),
      err('By the profit of each department', 'Made a cost depend on success.', 'Good departments would be charged for being good.'),
    ],
    why: 'Rent pays for space, and better space is worth more.',
  },
  {
    stem: 'The Toys department shows a net loss of ₹ 20,000 after being charged ₹ 50,000 of rent and office costs. These costs would stay the same if it were closed. What does closing it do to the profit of the business?',
    correct: 'Profit falls by ₹ 30,000',
    wrong: [
      err('Profit rises by ₹ 20,000', 'Took the net loss as saved.', 'The shared costs of ₹ 50,000 would only move to the other departments.', true),
      err('Profit falls by ₹ 50,000', 'Took the shared costs as lost income.', 'What is lost is the margin that Toys earns before these costs.'),
      err('Profit does not change', 'Took the two figures to cancel out.', 'The margin of Toys would be gone, and the costs would remain.'),
    ],
    why: 'Before the shared costs, Toys earns 50,000 − 20,000 = ₹ 30,000. This would be lost.',
  },
  {
    stem: 'Stock of the Furniture department stands at ₹ 1,00,000. It is made up of timber from the Timber department and of wages in equal parts. Timber earns 20% on its transfer price. What reserve is needed?',
    correct: '₹ 10,000',
    wrong: [
      err('₹ 20,000', 'Took 20% of the whole stock.', 'Half of the stock is wages, which were paid to outsiders. There is no internal profit in them.', true),
      err('₹ 8,333', 'Took 20% as a rate on cost.', 'The question gives the rate on the transfer price.'),
      err('Nil, as the stock is with Furniture at its cost', 'Looked only at the department.', 'It is cost to Furniture, but more than cost to the business.'),
    ],
    why: 'Only the timber of ₹ 50,000 has an internal profit: 20% of it is ₹ 10,000.',
  },
  {
    stem: 'Department A passes goods that cost ₹ 40,000 to department B for ₹ 50,000. B sells all of them in the same year for ₹ 62,000. What is the effect of the transfer price on the profit of the business?',
    correct: 'None: the profit on these goods is ₹ 22,000 at any transfer price',
    wrong: [
      err('It adds ₹ 10,000 to the profit of ₹ 22,000', 'Counted the profit of A twice.', 'A’s gain of ₹ 10,000 is already a part of the ₹ 22,000.', true),
      err('A reserve of ₹ 10,000 has to be charged', 'Made a reserve for goods that have been sold.', 'No goods are left, so nothing is unrealised.'),
      err('It cuts the profit to ₹ 12,000, as B paid ₹ 50,000', 'Looked only at department B.', 'A has earned the other ₹ 10,000.'),
    ],
    why: 'The transfer price splits the profit into ₹ 10,000 and ₹ 12,000. The total depends on the outside price and the first cost.',
  },
  {
    stem: 'Two departments use the same lorry. One sells few, heavy goods for large sums. The other sells many light parcels. Which basis would share the cost of the lorry best?',
    correct: 'A record of the trips made for each department',
    wrong: [
      err('Sales of each department', 'Used a rough basis where a better one exists.', 'Large sums can be carried in one trip, and small parcels may need many.', true),
      err('Floor area of each department', 'Used a basis for the cost of a building.', 'The lorry has nothing to do with the space in the shop.'),
      err('Equal shares', 'Used no basis at all.', 'The two departments use the lorry differently.'),
    ],
    why: 'A direct record of use is better than any general basis.',
  },
  {
    stem: 'A department that gets all its goods from another department at selling price makes 5% on its sales, while the other makes 30%. The manager of the first wants to buy from outsiders at the same price. How would this change the profit of the business?',
    correct: 'It would fall, as the 30% margin would go to an outsider',
    wrong: [
      err('It would stay the same, as the buying price is the same', 'Looked only at the department that buys.', 'The business would lose what the supplying department earns on these goods.', true),
      err('It would rise, as no reserve would be needed any more', 'Took a reserve for a cost.', 'A reserve only delays a profit until the goods are sold.'),
      err('It would rise, as the first department would be free of a bad bargain', 'Took the transfer price for a loss.', 'It would pay just the same price to the outsider.'),
    ],
    why: 'Inside the business the margin of both departments stays with the owner.',
  },
  {
    stem: 'At the year-end, department B holds goods from department A in its stock. The accountant leaves out the reserve because A and B will sell the goods next year anyway. What is wrong with this?',
    correct: 'This year’s profit and stock are too high',
    wrong: [
      err('Nothing, as the profit will be earned next year', 'Let next year’s profit into this year.', 'A profit counts when an outsider buys the goods.', true),
      err('This year’s profit is too low, as a cost was left out', 'Turned the effect round.', 'Leaving out a charge makes the profit higher.'),
      err('Only the figures of B are wrong, as B holds the goods', 'Looked for the profit at the wrong place.', 'The profit was counted by A, and the stock of the business is overstated.'),
    ],
    why: 'The profit that A put into the price has not been earned, and the business may not value the goods above cost.',
  },
];
const scenes = sceneTemplate({ id: 'A54.judge-the-case', conceptId: 'c4', difficulty: 'complex', scenes: SCENES, hints: ['Look at the business as a whole first, and then at each department.'] });

const COLUMN_FACTS: Fact[] = [
  fact('A Departmental Trading Account has a column for each department on both sides.', 'A Departmental Trading Account has one column for all departments together.', 'The gross profit of each department can then be read side by side.'),
  fact('The net profits of the departments are taken to the General Profit and Loss Account.', 'The net profits of the departments are taken straight to the Balance Sheet, each on its own.', 'Items of the whole business are still to be entered there.'),
  fact('Depreciation of the machines of a department is charged to that department.', 'Depreciation of the machines of a department is left out of its accounts.', 'The department uses them to earn its profit.'),
  fact('Goods received from another department are a debit in the Departmental Trading Account.', 'Goods received from another department are a credit in the Departmental Trading Account.', 'They are like purchases for the department that receives them.'),
  fact('The total of all departmental transfers debited equals the total credited.', 'The total of all departmental transfers debited exceeds the total credited by the profit on them.', 'Each transfer is entered at one price in two columns.'),
  fact('Closing stock of a department is credited in its own column.', 'Closing stock of all departments is credited in the column of the largest department.', 'It is what is left of the goods of that department.'),
  fact('A department can make a gross profit and still end with a net loss.', 'A department that makes a gross profit cannot end with a net loss.', 'Its share of the expenses may be larger than its gross profit.'),
];

export const wordTemplates: Template[] = [departments, bases, places, matching, transfers, reserve, pay, scenes].map(twoMarks);
export const tfTemplates: Template[] = [tfTemplate({ id: 'A54.tf-accounts-in-columns', conceptId: 'c3', difficulty: 'easy', facts: COLUMN_FACTS, hints: ['Picture the account with a column for each department.'] })].map(twoMarks);
