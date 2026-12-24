/** A47 word templates: the order of payment, the two methods of sharing cash step by step, and what happens with bills, provisions and assets taken over. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact } from './A46.shared';

const GENERAL: Fact[] = [
  fact('Cash is paid out step by step because the assets are sold over a period of time.', 'Cash is paid out step by step because the law forbids one single payment.', 'Partners do not want to wait until the last asset is sold. No law asks for instalments.'),
  fact('No partner receives capital before the outside debts are paid or fully provided for.', 'Partners may receive capital while outside debts are neither paid nor provided for.', 'Outsiders come first under section 48 of the Partnership Act.'),
  fact('A careful distribution makes sure that no partner has to pay money back later.', 'A careful distribution gives every partner the same amount in each instalment.', 'Each payment is made as if nothing more would come in.'),
  fact('Partners’ loans are repaid in proportion to the loans if the cash is too small for all of them.', 'Partners’ loans are repaid in the profit-sharing ratio if the cash is too small for all of them.', 'A loan is a debt, and equal debts are paid at the same rate.'),
  fact('Money for the expected expenses of realisation is set aside before the first instalment is paid.', 'Money for the expected expenses of realisation is taken from the last instalment only.', 'The expenses come first, and the last instalment may be too small.'),
  fact('A bill that was discounted and is not yet due is a reason to hold money back.', 'A bill that was discounted has been sold for good, so no money needs to be held back.', 'If the customer does not pay, the bank turns to the firm.'),
];
const SURPLUS: Fact[] = [
  fact('Under the surplus capital method, the partner with the highest capital for each unit of profit share is paid first.', 'Under the surplus capital method, the partner with the largest capital is always paid first.', 'A large capital may only match a large share of the profits.'),
  fact('Under the surplus capital method, the base is the lowest capital for one unit of profit share.', 'Under the surplus capital method, the base is the highest capital for one unit of profit share.', 'With the lowest one as the base, no other partner shows a shortage.'),
  fact('Under the surplus capital method, all partners share in the profit ratio once the surplus capitals are repaid.', 'Under the surplus capital method, all partners share equally once the surplus capitals are repaid.', 'The balances then stand in the profit ratio, and so does every later payment.'),
  fact('Under the surplus capital method, reserves and undivided profits are credited to the partners before the capitals are compared.', 'Under the surplus capital method, reserves and undivided profits are left out when the capitals are compared.', 'They belong to the partners and change what each of them may claim.'),
  fact('Under the surplus capital method, the balances that are still unpaid at the end are the losses of the partners.', 'Under the surplus capital method, a loss is written off the capitals after every sale.', 'The loss shows itself in what is still unpaid when all is sold.'),
];
const MAXIMUM: Fact[] = [
  fact('Under the maximum loss method, each payment is worked out as if nothing more would be received.', 'Under the maximum loss method, each payment is worked out from the money expected from later sales.', 'The largest loss that can still happen is assumed, so a payment is never too high.'),
  fact('Under the maximum loss method, the assumed loss is divided in the profit-sharing ratio.', 'Under the maximum loss method, the assumed loss is divided in the ratio of the capitals.', 'It is treated like a real loss on realisation.'),
  fact('Under the maximum loss method, the loss is worked out again for each instalment from the balances still due.', 'Under the maximum loss method, the loss is worked out once, before the first instalment.', 'Each payment lowers the balances, and new cash lowers the possible loss.'),
  fact('Under the maximum loss method, a partner whose balance would turn negative receives nothing in that instalment.', 'Under the maximum loss method, a partner whose balance would turn negative pays money in at once.', 'The debit balance is only assumed. Better sales later may remove it.'),
  fact('Both methods lead to the same total for each solvent partner once everything is sold.', 'The maximum loss method gives a higher total to the partner with the largest capital once everything is sold.', 'In the end each solvent partner bears a share of the real loss in the profit ratio, whatever the order of payments.'),
];

const trueOnes = factTemplate({ id: 'A47.true-about-piecemeal-distribution', conceptId: 'c1', difficulty: 'easy', about: 'paying out the cash of a dissolved firm step by step', facts: [...GENERAL, ...SURPLUS.slice(0, 2), ...MAXIMUM.slice(0, 1)], hints: ['Think of the last asset: it may bring nothing at all.'] });
const tfAll = tfTemplate({ id: 'A47.tf-two-methods', conceptId: 'c3', difficulty: 'easy', facts: [...SURPLUS, ...MAXIMUM], hints: ['Ask what each method compares: capitals for one unit of profit, or a loss that may still come.'] });
const three = statementsTemplate({ id: 'A47.three-statements-on-the-methods', conceptId: 'c5', difficulty: 'complex', about: 'the two methods of paying out cash step by step', facts: [...SURPLUS, ...MAXIMUM, ...GENERAL.slice(3, 6)], hints: ['The first method compares capitals, and the second one assumes a loss.'] });

const RANK = 'Everything of a higher rank has to be paid or provided for first.';
const order = classifyTemplate<'own' | 'first' | 'open' | 'loan' | 'cap'>({
  id: 'A47.rank-of-a-claim',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    own: { label: 'Out of the asset that secures it', means: 'A charge gives the creditor the first right to the money for that asset, and to nothing else.' },
    first: { label: 'Before the unsecured creditors', means: `Expenses and debts that the law prefers come early. ${RANK}` },
    open: { label: 'With the unsecured creditors', means: `Ordinary outside debts share at the same rate. ${RANK}` },
    loan: { label: 'After outsiders, before capital', means: 'Advances of partners rank between outside debts and capitals (section 48).' },
    cap: { label: 'After the partners’ loans', means: 'Capital, with all that is added to it, is repaid last.' },
  },
  ask: 'A dissolved firm pays out its cash as it comes in. When is this claim paid?',
  conventions: ['Debts that the law prefers are paid before the unsecured creditors.'],
  hints: ['Is it an outsider or a partner? Does the outsider have a charge, or a right given by law?'],
  items: [
    item('A bank loan with a charge on the building, up to the price that the building brings.', 'own', 'open', 'The price of the building belongs to the bank up to the debt.'),
    item('A lender who holds stock as security, as far as the stock covers the loan.', 'own', 'first', 'The security pays this loan.'),
    item('The fee of the auctioneer who sells the assets.', 'first', 'open', 'Without the sale there would be no money, so the cost of it comes first.'),
    item('Wages of the staff, as far as the law gives them preference.', 'first', 'open', 'The law puts them before the ordinary debts.'),
    item('Suppliers of goods on open account.', 'open', 'first', 'They have no charge and no preference.'),
    item('The part of a secured bank loan that the security did not cover.', 'open', 'own', 'The security is used up. For the rest the bank is like any other creditor.'),
    item('A loan without security from the sister of a partner, who is not a partner.', 'open', 'loan', 'The family tie does not matter. The lender is an outsider.'),
    item('A loan that a partner gave to the firm in addition to capital.', 'loan', 'open', 'It is an advance of a partner, as distinct from capital.'),
    item('The current account of a partner with a credit balance, where capitals are fixed.', 'cap', 'loan', 'It holds undrawn profits and is treated together with the capital.'),
    item('A partner’s share in the general reserve.', 'cap', 'loan', 'It is added to the capital.'),
    item('The surplus capital of a partner.', 'cap', 'loan', 'It comes before the other capitals, but still after every loan.'),
  ],
});

const scenes = sceneTemplate({
  id: 'A47.what-to-do-with-the-cash',
  conceptId: 'c6',
  difficulty: 'medium',
  conventions: ['The partners pay out cash as early as is safe.'],
  hints: ['Ask what could still go wrong, and who would have to pay then.'],
  scenes: [
    {
      stem: 'A firm in dissolution has discounted a customer’s bill of ₹ 12,000 that falls due in two months. Outside debts are paid. What is done with the cash of this month?',
      correct: '₹ 12,000 is held back until the bill is met',
      wrong: [err('All of it is paid out, as the bank owns the bill', 'Overlooked that the bank can come back.', 'If the customer fails, the firm has to pay the bank.', true), err('₹ 12,000 is paid to the bank now', 'Paid a debt that may never arise.', 'The customer is expected to pay. The money is only kept ready.'), err('Nothing is paid out before the bill is due', 'Held back too much.', 'Only the amount that may be claimed is needed.')],
      why: 'The firm may have to pay the bank. When the customer has paid, the money becomes free for the partners.',
    },
    {
      stem: 'A firm set ₹ 9,000 aside for expenses of realisation. They turn out to be ₹ 7,000. What happens to the difference?',
      correct: 'It is added to the money for the last instalment',
      wrong: [err('It is shared equally as a saving', 'Treated it as a separate gift.', 'It is money of the firm like any other.', true), err('It goes to the creditors as an extra payment', 'Paid creditors more than their claim.', 'They have been paid what is due to them.'), err('It is kept in the firm for good', 'Forgot that the books are closed.', 'After the last payment no cash is left.')],
      why: 'The amount was only held back. What is not needed is paid out like money from a sale.',
    },
    {
      stem: 'During a dissolution in steps, partner Asha takes over a car at ₹ 40,000. How is this treated in the statement of distribution?',
      correct: 'As a receipt of the firm and a payment to Asha',
      wrong: [err('As a payment to Asha only, outside the statement', 'Left the value out of the amount to be shared.', 'The others would then be paid too little for the same share.', true), err('As a loan of the firm to Asha', 'Created a debt that nobody agreed.', 'Asha uses a part of the claim against the firm.'), err('As a loss of the firm', 'Confused a taking over with a loss.', 'The firm receives the agreed value, though not in money.')],
      why: 'The value joins the cash of that date. Asha receives a share of the whole, and the car is a part of it.',
    },
    {
      stem: 'In the statement of distribution, Bala may receive ₹ 15,000 of an instalment but takes over goods of ₹ 21,000 at that date. No other money is due to Bala now. What follows?',
      correct: 'Bala pays in ₹ 6,000, or it is set off later',
      wrong: [err('Bala keeps the goods, and nothing more is done', 'Overlooked the excess.', 'Bala would have more than the share at this date, at the risk of the others.', true), err('Bala receives ₹ 15,000 and the goods', 'Paid the share twice.', 'The goods are a payment themselves.'), err('Bala receives ₹ 6,000 in cash', 'Turned the difference round.', 'Bala has taken too much and not too little.')],
      why: 'The goods are worth ₹ 6,000 more than the share. The partners agree whether Bala pays this in or receives less later.',
    },
    {
      stem: 'A firm in dissolution may lose a court case and would then owe ₹ 20,000. Trade creditors have been paid. What is done before partners are paid?',
      correct: '₹ 20,000 is set aside until the case is decided',
      wrong: [err('The claim is ignored, as nothing is certain', 'Paid partners at the risk of an outsider.', 'If the case is lost, the partners would have to pay the money back.', true), err('₹ 10,000 is set aside, half of the claim', 'Took an average.', 'The money has to be enough for the worst case.'), err('₹ 20,000 is paid to the other side now', 'Paid before anything is owed.', 'The firm may win.')],
      why: 'A safe distribution reckons with the worst case. The amount becomes free if the firm wins.',
    },
    {
      stem: 'All outside debts are paid. The cash of this month is less than the loans of two partners. A third partner has a surplus capital. Who is paid?',
      correct: 'The two lending partners, at the same rate',
      wrong: [err('The partner with the surplus capital', 'Put surplus capital before loans.', 'A surplus capital is still capital.', true), err('All three partners in the profit ratio', 'Skipped the order of payment.', 'The loans come before every capital.'), err('The partner with the larger loan', 'Ranked the loans by size.', 'The two loans have equal rank.')],
      why: 'Advances of partners come before any capital, and equal claims are paid at the same rate.',
    },
    {
      stem: 'In a dissolution in steps, a partner also owes the firm ₹ 8,000 on a loan account. The capital of this partner is ₹ 50,000. How is the partner treated?',
      correct: 'With a capital of ₹ 42,000 in the comparison',
      wrong: [err('With a capital of ₹ 50,000, and the loan is left out', 'Forgot what the partner owes.', 'The debt would then be collected last or never.', true), err('With a capital of ₹ 58,000', 'Added the debt to the capital.', 'A debt to the firm lowers the claim.'), err('The partner is paid ₹ 8,000 first', 'Read the loan as a loan to the firm.', 'Here the partner is the debtor.')],
      why: 'What the partner owes is set off against the capital before the capitals are compared.',
    },
    {
      stem: 'A creditor of the firm accepts ₹ 28,000 in full settlement of ₹ 30,000 during a dissolution in steps. How does this change the money for the partners?',
      correct: 'They have ₹ 2,000 more to share',
      wrong: [err('Nothing changes, as the debt was ₹ 30,000', 'Overlooked the discount.', 'Only ₹ 28,000 leaves the bank.', true), err('The ₹ 2,000 goes to the partner who made the deal', 'Gave a gain of the firm to one person.', 'It belongs to all partners.'), err('They have ₹ 2,000 less to share', 'Turned the effect round.', 'A smaller payment leaves more.')],
      why: 'What creditors do not claim stays in the firm and lowers the loss of all partners.',
    },
  ],
});

export const wordTemplates: Template[] = [...[trueOnes, order, scenes, three].map((t) => twoMarks(t)), twoMarks(tfAll)];
