/** A49 word templates: sale and conversion of a firm, which books record what, the entries on both sides, and shares for partners. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact } from './A46.shared';

const SALE: Fact[] = [
  fact('When a company buys the whole business of a firm, the books of the firm are closed.', 'When a company buys the whole business of a firm, the books of the firm go on in the company.', 'The company records what it bought in its own books.'),
  fact('Shares received by a firm are recorded at their issue price.', 'Shares received by a firm are recorded at their face value.', 'The firm accepts them for a part of the price, and this part is counted at the issue price.'),
  fact('Without an agreement, the shares received are divided among the partners in the profit-sharing ratio.', 'Without an agreement, the shares received are divided among the partners in the ratio of their capitals.', 'A later rise or fall in the value of the shares is then borne like a profit or a loss.'),
  fact('Assets that the company does not take over are realised by the firm.', 'Assets that the company does not take over are recorded by the company at nothing.', 'They still belong to the firm and its partners.'),
  fact('The profit on the sale of the business belongs to the partners in their profit-sharing ratio.', 'The profit on the sale of the business belongs to the company as a capital reserve.', 'It is what the firm gains on its own net assets.'),
  fact('The purchase consideration is what the firm receives for its partners.', 'The purchase consideration is what the firm receives together with what the company pays to outside creditors.', 'Debts that the company takes over are its own affair from then on.'),
];
const COMPANY: Fact[] = [
  fact('The company records the assets bought at the values it has put on them.', 'The company records the assets bought at the book values of the firm.', 'These values are its cost.'),
  fact('A price above the net assets taken over is recorded by the company as goodwill.', 'A price above the net assets taken over is recorded by the company as a capital reserve.', 'The company has paid for something more than the net assets.'),
  fact('A price below the net assets taken over gives the company a capital reserve.', 'A price below the net assets taken over gives the company a revenue profit.', 'It arises from the purchase of a business and not from trading.'),
  fact('The part of the issue price above the face value is credited to securities premium.', 'The part of the issue price above the face value is credited to share capital.', 'Share capital shows the face value only.'),
  fact('Expenses of forming the company are not shown as an asset under the present standards.', 'Expenses of forming the company are shown as an asset until they are written off in later years.', 'AS 26 lets a company treat preliminary expenses only as an expense.'),
];

const trueOnes = factTemplate({ id: 'A49.true-about-the-sale-of-a-firm', conceptId: 'c1', difficulty: 'easy', about: 'the sale of a firm’s business to a company', facts: [...SALE, ...COMPANY.slice(0, 1)], hints: ['Ask whose gain or whose asset it is: that of the partners or that of the company.'] });
const tfAll = tfTemplate({ id: 'A49.tf-firm-and-company', conceptId: 'c5', difficulty: 'easy', facts: [...COMPANY, ...SALE], hints: ['The company starts with its own cost, and the firm ends with its own profit.'] });
const three = statementsTemplate({ id: 'A49.three-statements-on-firm-and-company', conceptId: 'c5', difficulty: 'complex', about: 'the sale of a firm’s business to a company', facts: [...COMPANY, ...SALE.slice(1)], hints: ['Look at each statement from the side it speaks of: firm or company.'] });

const accounts = classifyTemplate<'dr' | 'cr' | 'cap' | 'co'>({
  id: 'A49.where-does-it-go-on-the-sale',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    dr: { label: 'Realisation Account of the firm, debit side', means: 'The debit side holds the book values of assets, debts paid by the firm, and its expenses.' },
    cr: { label: 'Realisation Account of the firm, credit side', means: 'The credit side holds outside debts, provisions, the price and what other assets bring.' },
    cap: { label: 'Capital accounts of the partners', means: 'Reserves, old losses and what is handed to the partners go to their capitals.' },
    co: { label: 'Books of the company only', means: 'What the company finds by comparing price and net assets concerns its own books alone.' },
  },
  ask: 'A firm sells its business to a company. In which place is this entered?',
  conventions: ['Name the first place where the item is recorded when the books of the firm are closed. Current accounts are not used.'],
  hints: ['Is it an asset given up, something that comes in for it, a matter among the partners, or a finding of the company?'],
  items: [
    item('The book value of the building that the company buys.', 'dr', 'cr', 'The firm gives the building up.'),
    item('The purchase consideration due from the company.', 'cr', 'dr', 'It is what the firm gets for its business.'),
    item('Provision for doubtful debts, as the debtors go to the company.', 'cr', 'dr', 'It has a credit balance and follows the debtors.'),
    item('Creditors that the company takes over.', 'cr', 'co', 'The firm is freed of the debt, so it is closed to its Realisation Account.'),
    item('Expenses of the sale, borne and paid by the firm.', 'dr', 'cap', 'They reduce what the partners gain by the sale.'),
    item('Money paid by the firm to a creditor whom the company did not take over.', 'dr', 'cap', 'The debt itself was credited, and the payment is debited.'),
    item('General reserve in the last balance sheet of the firm.', 'cap', 'cr', 'It is undivided profit of the partners.'),
    item('Debit balance of the Profit and Loss Account of the firm.', 'cap', 'dr', 'It is an old loss of the partners and no asset that can be sold.'),
    item('Shares of the company handed to the partners.', 'cap', 'dr', 'With them the claims of the partners are settled.'),
    item('Goodwill, as the price is higher than the net assets taken over.', 'co', 'dr', 'Only the buyer has paid this amount.'),
    item('Capital reserve, as the price is lower than the net assets taken over.', 'co', 'cr', 'It is the gain of the buyer on the purchase.'),
    item('Securities premium on the shares given to the firm.', 'co', 'cap', 'It arises when the buyer issues shares above face value.'),
  ],
});

const scenes = sceneTemplate({
  id: 'A49.entries-on-the-sale',
  conceptId: 'c4',
  difficulty: 'medium',
  conventions: ['The firm closes its books through a Realisation Account.'],
  hints: ['Say first whose books you are in.'],
  scenes: [
    {
      stem: 'A company has agreed to pay ₹ 4,00,000 for the business of a firm. What does the firm enter when the price becomes due?',
      correct: 'Debit the Company; credit Realisation',
      wrong: [err('Debit Realisation; credit the Company', 'Turned the entry round.', 'The company owes the money, so it is a debtor.', true), err('Debit Shares in the Company; credit Capital Accounts', 'Went on to the settlement.', 'First the claim is recorded, and then the shares that settle it.'), err('Debit the Company; credit Capital Accounts', 'Skipped the Realisation Account.', 'The price belongs there, against the book values.')],
      why: 'The price is what comes in for the business. Until it is paid, the company is a debtor of the firm.',
    },
    {
      stem: 'The firm receives 10,000 equity shares of ₹ 10 each at ₹ 14, and ₹ 60,000 in cash, in full settlement of ₹ 2,00,000. What does the firm debit?',
      correct: 'Shares ₹ 1,40,000 and Bank ₹ 60,000',
      wrong: [err('Shares ₹ 1,00,000 and Bank ₹ 60,000', 'Took the face value.', 'The account of the company would then keep a balance of ₹ 40,000.', true), err('Shares ₹ 1,00,000, Premium ₹ 40,000, Bank ₹ 60,000', 'Used the entry of the company.', 'The firm has shares worth ₹ 14 each. The premium is a matter of the company’s books.'), err('Capital Accounts ₹ 2,00,000', 'Went on to the last step.', 'First the shares and the money come into the books of the firm.')],
      why: '10,000 × ₹ 14 = ₹ 1,40,000. With the cash this closes the account of the company.',
    },
    {
      stem: 'The shares received stand in the books of the firm. Asha receives a part of them. What does the firm enter?',
      correct: 'Debit Asha’s Capital; credit Shares in the Company',
      wrong: [err('Debit Shares in the Company; credit Asha’s Capital', 'Turned the entry round.', 'Asha is paid with the shares, so the claim of Asha falls.', true), err('Debit Asha’s Capital; credit Share Capital', 'Used an account of the company.', 'The firm has no share capital. It holds shares as an asset.'), err('Debit Realisation; credit Shares in the Company', 'Treated it as a cost of the sale.', 'The shares settle the claim of a partner.')],
      why: 'Handing over an asset to a partner reduces the capital and the asset.',
    },
    {
      stem: 'A company issues shares of ₹ 10 each at ₹ 12 to a firm whose business it has bought. The price is already recorded. What does the company credit for these shares?',
      correct: 'Share Capital ₹ 10 and Securities Premium ₹ 2 a share',
      wrong: [err('Share Capital ₹ 12 a share', 'Put the premium into the capital.', 'Share capital shows the face value.', true), err('Securities Premium ₹ 12 a share', 'Put everything into the premium.', 'The face value is share capital.'), err('Share Capital ₹ 10 and Capital Reserve ₹ 2 a share', 'Mixed up two reserves.', 'A capital reserve comes from buying below net assets, and a premium from the issue price.')],
      why: 'The firm is debited with ₹ 12 a share. Face value and premium are credited apart.',
    },
    {
      stem: 'The company agrees to bear the expenses of realisation of the firm and pays them directly. Nothing else was agreed. What does the firm enter?',
      correct: 'No entry in the books of the firm',
      wrong: [err('Debit Realisation; credit Bank', 'Recorded a payment of the firm.', 'The bank account of the firm is not touched.', true), err('Debit Realisation; credit the Company', 'Charged the partners.', 'The company bears the expenses.'), err('Debit Capital Accounts; credit the Company', 'Charged the partners directly.', 'They have nothing to pay.')],
      why: 'The firm neither bears nor pays the expenses. The company treats them as a cost of the purchase.',
    },
    {
      stem: 'Bala, who is solvent, still has a debit balance when all other entries are made. The other partners shall be paid. What happens first?',
      correct: 'Bala pays in the balance: debit Bank, credit Bala’s Capital',
      wrong: [err('The company deducts it: debit Realisation, credit the Company', 'Made it a matter of the company.', 'The company owes the agreed price, whatever the partners owe each other.', true), err('The others bear it: debit their Capitals, credit Bala’s Capital', 'Treated Bala as insolvent.', 'Bala can pay.'), err('Bala receives shares: debit Bala’s Capital, credit Shares', 'Increased the debit balance.', 'Shares are a payment to a partner.')],
      why: 'The debit balance is a debt of Bala to the firm. With the money the others can be paid in full.',
    },
    {
      stem: 'A company buys a firm and pays more than its net assets are worth at the company’s values. How does the company complete the entry for the purchase?',
      correct: 'It debits Goodwill with the difference',
      wrong: [err('It credits Capital Reserve with the difference', 'Exchanged the two cases.', 'A reserve arises when the price is lower than the net assets.', true), err('It debits Profit and Loss with the difference', 'Made it a loss at once.', 'The company pays for expected profits, which is an asset.'), err('It raises the value of the machinery by the difference', 'Hid the goodwill in another asset.', 'Each asset is recorded at the value put on it.')],
      why: 'Debits for the assets are smaller than the credits for debts and price. Goodwill fills the gap.',
    },
    {
      stem: 'Partners turn their firm into a company and paid ₹ 14,000 for its registration. How does the company treat this sum when it repays it?',
      correct: 'As an expense when it is incurred',
      wrong: [err('As an asset, written off over five years', 'Followed an old practice.', 'AS 26 does not allow start-up costs to be carried as an asset.', true), err('As goodwill of the firm that was bought', 'Added it to the price.', 'It was not paid for the business.'), err('As a deduction from the share capital', 'Reduced the capital.', 'Share capital shows the face value of the shares issued.')],
      why: 'Costs of setting up a legal entity give no asset that the company controls, so AS 26 treats them as an expense.',
    },
  ],
});

export const wordTemplates: Template[] = [...[trueOnes, accounts, scenes, three].map((t) => twoMarks(t)), twoMarks(tfAll)];
