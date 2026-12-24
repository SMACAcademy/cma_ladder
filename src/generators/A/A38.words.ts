/**
 * A38 word templates: one effect or two (c1), goods that leave without a sale (c2), provisions (c4),
 * the manufacturing account (c6), profit inside stock (c7) and errors in the draft (c8). Every bank is
 * our own.
 */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
import { twoMarks } from './A38.shared';

// ---------------------------------------------------------------- c1

const EFFECT_FACTS: Fact[] = [
  fact('“Outstanding wages” in the trial balance goes to the balance sheet only.', '“Outstanding wages” in the trial balance is added to wages, and is a liability too.', 'The adjusting entry was made before the trial balance, so wages contain the amount already.'),
  fact('“Closing stock” in the trial balance is shown in the balance sheet only.', '“Closing stock” in the trial balance is credited to the Trading Account as well.', 'It stands in the trial balance when it has been taken out of purchases already.'),
  fact('An adjustment given outside the trial balance is entered in at least two places.', 'An adjustment given outside the trial balance is entered in the balance sheet only.', 'No part of its double entry has been made yet.'),
  fact('“Depreciation” in the trial balance is charged to profit only.', '“Depreciation” in the trial balance is taken off the asset once more.', 'The entry that charged it has reduced the asset, or raised its provision account, already.'),
  fact('“Adjusted purchases” in a trial balance means that no opening stock goes to the Trading Account.', '“Adjusted purchases” in a trial balance is entered beside the opening and the closing stock.', 'Opening stock has been added to purchases and closing stock deducted from them.'),
  fact('Closing stock is valued at cost or net realisable value, whichever is lower.', 'Closing stock is valued at the selling price of the last day of the year.', 'A likely loss is taken at once, and a profit only when the goods are sold.'),
  fact('Goods bought but still on the way on 31 March are entered in purchases and in the closing stock.', 'Goods bought but still on the way on 31 March are entered in the closing stock only.', 'The buyer owns the goods and owes for them, so both entries are needed.'),
  fact('With “Prepaid insurance” in the trial balance, the insurance beside it is charged as it stands.', 'With “Prepaid insurance” in the trial balance, that amount is still taken off the insurance beside it.', 'The adjusting entry was made before the trial balance was drawn up.'),
];

const trueEffects = factTemplate({
  id: 'A38.true-one-effect-or-two', conceptId: 'c1', difficulty: 'easy', about: 'adjustments in final accounts', facts: EFFECT_FACTS,
  hints: ['Has the double entry been made before the trial balance, or not yet?'],
});

const tfEffects = tfTemplate({ id: 'A38.tf-one-effect-or-two', conceptId: 'c1', difficulty: 'easy', facts: EFFECT_FACTS, hints: ['Ask what the trial balance contains already.'] });

// ---------------------------------------------------------------- c2

const goodsLeft = classifyTemplate<'own' | 'sample' | 'lost' | 'approval'>({
  id: 'A38.goods-that-left-without-a-sale',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    own: { label: 'Deduct from purchases and add to drawings', means: 'This is for goods that the proprietor takes for private use.' },
    sample: { label: 'Deduct from purchases and charge as advertising', means: 'This is for goods given away to win customers.' },
    lost: { label: 'Credit the Trading Account and charge the loss not insured', means: 'This is for goods destroyed, stolen or lost on the way.' },
    approval: { label: 'Take out of sales and add to the closing stock, at cost', means: 'This is for goods that a customer may still send back, when they were entered as sold.' },
  },
  ask: 'How is this treated in the final accounts?',
  conventions: ['No adjustment has been made so far. Goods sent on approval were entered as sold.'],
  hints: ['Who has the goods now, and does anyone owe their price?'],
  items: [
    item('The proprietor sends two carpets from the shop to the family home.', 'own', 'sample', 'The carpets have left the business for private use.'),
    item('The proprietor gives a nephew a watch from the shop as a wedding gift.', 'own', 'sample', 'A family gift is private, so the proprietor bears its cost.'),
    item('Rice from the store is used in the proprietor’s own kitchen all year.', 'own', 'lost', 'The rice went to the household of the proprietor.'),
    item('Small packets of tea are handed to visitors at a trade fair.', 'sample', 'own', 'The packets are given away to bring in orders.'),
    item('A school receives ten free notebooks, so that it may order the rest.', 'sample', 'approval', 'The notebooks are samples. Nobody will send them back or pay for them.'),
    item('Doctors receive free strips of a new medicine from the dealer.', 'sample', 'lost', 'The strips are given away to make the medicine known.'),
    item('Rain comes through the roof and spoils bags of cement in the godown.', 'lost', 'own', 'The bags are lost by accident. Gross profit is freed from the loss, which is then charged as far as it is not insured.'),
    item('Sarees are stolen from the shop at night.', 'lost', 'own', 'The theft is an abnormal loss. The insurer may make good a part.'),
    item('A lorry overturns, and the glassware that was on its way to the shop breaks.', 'lost', 'sample', 'The glassware had been bought, and it was lost on the way.'),
    item('A customer has a sewing machine on trial for fifteen days. The days run out in April.', 'approval', 'sample', 'The customer has not accepted it, so there is no sale yet.'),
    item('A hotel is trying out twenty lamps, and may return them until 10 April.', 'approval', 'lost', 'The lamps still belong to the business on 31 March.'),
    item('A shopkeeper has goods “on sale or return” and has not yet replied on 31 March.', 'approval', 'sample', 'Without an acceptance the goods remain stock of the sender.'),
  ],
});

const matchEntries = matchTemplate({
  id: 'A38.match-adjustment-and-entry',
  conceptId: 'c2',
  difficulty: 'medium',
  intro: 'Match each adjustment on 31 March with its entry.',
  heads: ['Adjustment', 'Entry'],
  pairs: [
    ['Goods used by the proprietor at home', 'Drawings Dr. To Purchases'],
    ['Goods given away as samples', 'Advertising Dr. To Purchases'],
    ['Goods burnt, and not insured', 'Loss by Fire Dr. To Trading'],
    ['Claim admitted by the insurer', 'Insurance Company Dr. To Loss by Fire'],
    ['Goods on approval, at cost', 'Stock with Customers Dr. To Trading'],
    ['Sale on approval, at the selling price', 'Sales Dr. To Debtors'],
    ['Material and wages used to build a shed for the business', 'Buildings Dr. To Purchases, To Wages'],
    ['Interest charged on drawings', 'Drawings Dr. To Interest on Drawings'],
    ['Commission due to the manager', 'Commission Dr. To Commission Outstanding'],
  ],
  hints: ['Look for the account that gains first. The other one follows.'],
});

// ---------------------------------------------------------------- c4

const PROVISION_FACTS: Fact[] = [
  fact('Bad debts found after the trial balance are taken off debtors before the provision is worked.', 'Bad debts found after the trial balance are taken off debtors after the provision is worked.', 'No provision is needed for a debt that is written off.'),
  fact('Bad debts inside the trial balance have been taken off debtors already.', 'Bad debts inside the trial balance are taken off debtors in the balance sheet.', 'The entry that debited Bad Debts credited the debtor.'),
  fact('Provision for discount is worked on debtors less the provision for doubtful debts.', 'Provision for discount is worked on debtors before the provision for doubtful debts.', 'A debtor who does not pay takes no discount.'),
  fact('When the old provision is larger than bad debts and the new provision together, the excess is credited to profit.', 'When the old provision is larger than bad debts and the new provision together, the excess stays a liability.', 'More was set aside in earlier years than turned out to be needed.'),
  fact('A provision for doubtful debts brought forward is used first to meet the bad debts of the year.', 'A provision for doubtful debts brought forward is added to capital at the end of the year.', 'It was charged to profit in the past for this very purpose.'),
  fact('Goods on approval are taken out of debtors before a provision is worked.', 'Goods on approval stay in debtors when a provision is worked.', 'The customer owes nothing before accepting the goods.'),
  fact('A debt that is certain to be lost is written off in full.', 'A debt that is certain to be lost is covered by the percentage provision only.', 'The percentage is for losses that are likely but not yet known by name.'),
  fact('Bad debts recovered are an income of the year in which the money comes in.', 'Bad debts recovered are taken off the debtors of the year in which the money comes in.', 'The debt was written off earlier, so it is not among the debtors any more.'),
];

const threeProvisions = statementsTemplate({
  id: 'A38.three-statements-provisions', conceptId: 'c4', difficulty: 'complex', about: 'bad debts and provisions', facts: PROVISION_FACTS,
  hints: ['Take the statements one at a time. Has the entry been made already?'],
});

// ---------------------------------------------------------------- c6

const FACTORY_FACTS: Fact[] = [
  fact('Work in progress is shown in the Manufacturing Account at the start and at the end.', 'Work in progress is shown in the Trading Account beside finished goods.', 'It belongs to the cost of making. Only finished goods reach the Trading Account.'),
  fact('Opening and closing stocks of finished goods are shown in the Trading Account.', 'Opening and closing stocks of finished goods are shown in the Manufacturing Account.', 'Goods that are finished have left the factory.'),
  fact('Carriage paid to bring raw materials to the factory is debited to the Manufacturing Account.', 'Carriage paid to bring raw materials to the factory is debited to the Profit and Loss Account.', 'It is a part of the cost of the materials.'),
  fact('Depreciation of factory machines is debited to the Manufacturing Account.', 'Depreciation of factory machines is debited to the Trading Account.', 'It is a cost of making the goods.'),
  fact('The sale of factory scrap reduces the cost of the goods manufactured.', 'The sale of factory scrap is added to the sales of the Trading Account.', 'The scrap comes from the materials, and their cost falls by what it fetches.'),
  fact('A Manufacturing Account with goods transferred at cost shows no profit.', 'A Manufacturing Account with goods transferred at cost shows the gross profit.', 'Its balance is the cost of the goods made, which goes to the Trading Account.'),
  fact('Finished goods bought from outside are debited to the Trading Account.', 'Finished goods bought from outside are debited to the Manufacturing Account.', 'They were not made in the factory.'),
  fact('Royalty paid on each article made is debited to the Manufacturing Account.', 'Royalty paid on each article made is debited to the Profit and Loss Account.', 'It is paid for the right to make the goods, so it is a cost of making.'),
  fact('Closing stock of raw materials reduces the cost of materials consumed.', 'Closing stock of raw materials is added to the closing stock in the Trading Account.', 'Materials still in the store have not been used in any goods.'),
];

const trueFactory = factTemplate({
  id: 'A38.true-manufacturing-account', conceptId: 'c6', difficulty: 'medium', about: 'the accounts of a manufacturer', facts: FACTORY_FACTS,
  hints: ['Has the cost arisen before the goods were finished?'],
});

// ---------------------------------------------------------------- c7

const INSIDE_FACTS: Fact[] = [
  fact('Goods sold by the shop need no provision for the factory’s profit.', 'Goods sold by the shop need a provision for the factory’s profit.', 'A customer has paid for them, so the profit is earned.'),
  fact('The provision for unrealised profit is taken off finished goods in the balance sheet.', 'The provision for unrealised profit is shown as money owed to the factory.', 'It brings the stock back to what it cost the firm.'),
  fact('With a transfer above cost, the Manufacturing Account shows a profit.', 'With a transfer above cost, only the Trading Account can show a profit.', 'The account is credited with more than it is debited with.'),
  fact('A fall in the stock of the shop, at the same rate of loading, brings a credit to profit.', 'A fall in the stock of the shop, at the same rate of loading, brings a charge against profit.', 'Less profit is locked up in the stock, so a part of the provision is set free.'),
  fact('A transfer price above cost changes the gross profit of the shop.', 'A transfer price above cost leaves the gross profit of the shop as it was.', 'The shop is charged more for the goods it sells.'),
  fact('With a full provision, the transfer price does not change the net profit of the firm.', 'With a full provision, a higher transfer price raises the net profit of the firm.', 'What the factory gains, the shop is charged with, and the part in stock is provided for.'),
  fact('Work in progress in the factory holds no transfer profit.', 'Work in progress in the factory holds the same transfer profit as finished goods.', 'The profit is added only when finished goods leave the factory.'),
  fact('If the loading is 25% on cost, one-fifth of the transfer price is profit.', 'If the loading is 25% on cost, one-quarter of the transfer price is profit.', 'Goods that cost 100 are transferred at 125, and 25 is one-fifth of 125.'),
];

const trueInside = factTemplate({
  id: 'A38.true-profit-inside-stock', conceptId: 'c7', difficulty: 'complex', about: 'goods transferred from factory to shop above cost', facts: INSIDE_FACTS,
  hints: ['Goods sold carry an earned profit, goods in stock do not.'],
});

// ---------------------------------------------------------------- c8

const whichProfit = classifyTemplate<'both' | 'net' | 'gross' | 'none'>({
  id: 'A38.which-profit-is-wrong',
  conceptId: 'c8',
  difficulty: 'medium',
  cats: {
    both: { label: 'Gross profit and net profit, by the same amount', means: 'Both are wrong by the same amount when a figure of the Trading Account is wrong and nothing makes up for it later.' },
    net: { label: 'Net profit only', means: 'Only the net profit is wrong when the mistake lies among the expenses and incomes of the Profit and Loss Account.' },
    gross: { label: 'Gross profit only', means: 'Only the gross profit is wrong when a right amount stands in the wrong one of the two accounts.' },
    none: { label: 'Neither of the two profits', means: 'Neither is wrong when only items of the balance sheet are concerned.' },
  },
  ask: 'Which profit of this trader is wrong?',
  conventions: ['The mistake is found after the accounts were drawn up. Leave depreciation out of account.'],
  hints: ['Is an amount missing, or does it only stand in the wrong place?'],
  items: [
    item('The closing stock was added up ₹ 9,000 too high.', 'both', 'gross', 'The Trading Account shows too much, and the excess is carried down to the net profit.'),
    item('A steel cupboard for the office was debited to Purchases.', 'both', 'none', 'Purchases are too high, so both profits are too low.'),
    item('Goods taken home by the proprietor were left in purchases.', 'both', 'none', 'Purchases are too high, so both profits are too low.'),
    item('A bill for goods, counted in the closing stock, was not entered.', 'both', 'none', 'The stock is in, but the purchase is not. Both profits are too high.'),
    item('Rent of the proprietor’s flat was debited to the rent of the office.', 'net', 'none', 'A private expense lowers the net profit. It belongs in drawings.'),
    item('Interest due on the bank loan for March was left out.', 'net', 'both', 'An expense of the Profit and Loss Account is missing.'),
    item('Commission earned but not yet received was left out.', 'net', 'none', 'An income of the Profit and Loss Account is missing.'),
    item('The premium for next year was left in the insurance expense.', 'net', 'both', 'The expense is too high, so the net profit is too low.'),
    item('Freight on goods bought was debited to the Profit and Loss Account.', 'gross', 'net', 'The amount is charged, but one account too late.'),
    item('The cost of delivering goods to customers was debited to the Trading Account.', 'gross', 'both', 'It is a selling expense. It was charged one account too early.'),
    item('Goods returned to suppliers were credited to the Profit and Loss Account.', 'gross', 'both', 'They should lower purchases. The net profit has the credit all the same.'),
    item('Discount received was credited to the Trading Account.', 'gross', 'net', 'It is an income of the Profit and Loss Account, and the net profit has it either way.'),
    item('A cheque from a debtor was not entered.', 'none', 'net', 'The bank balance is too low and debtors too high. No income or expense is touched.'),
    item('A loan taken from a cousin was shown under creditors for goods.', 'none', 'net', 'It is a liability in both places.'),
    item('A bill accepted by a customer was left in debtors.', 'none', 'both', 'One asset stands under the name of another.'),
    item('Income tax of the proprietor was debited to the creditors for goods.', 'none', 'net', 'The tax belongs in drawings. Creditors and capital are wrong, and the profit is not.'),
  ],
});

export const wordTemplates: Template[] = [trueEffects, tfEffects, goodsLeft, matchEntries, threeProvisions, trueFactory, trueInside, whichProfit].map((t) => twoMarks(t as Template));
