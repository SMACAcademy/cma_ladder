/** A48 word templates: what a merger of firms changes, which books record what, the entries on both sides, and goodwill. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact } from './A46.shared';

const MERGER: Fact[] = [
  fact('When two firms form a new one, the books of both old firms are closed.', 'When two firms form a new one, the books of the larger firm go on.', 'Both partnerships end. The new firm starts with books of its own.'),
  fact('When a firm absorbs the business of a sole trader, only the books of the sole trader have to be closed.', 'When a firm absorbs the business of a sole trader, the books of the firm have to be closed as well.', 'The firm goes on with one more partner. Its values and capitals are adjusted as on an admission.'),
  fact('The result of the realisation is shared by the partners of that old firm in their old ratio.', 'The result of the realisation is shared by all partners of the new firm in the new ratio.', 'It was earned before the merger.'),
  fact('The new firm records the assets that it takes over at the agreed values.', 'The new firm records the assets that it takes over at the book values of the old firms.', 'It pays the agreed values, and these are its cost.'),
  fact('The bank balance of an old firm goes to its Realisation Account only if the new firm takes it over.', 'The bank balance of an old firm always goes to its Realisation Account.', 'Otherwise the old firm keeps the account open to pay and to receive.'),
  fact('Reserves of the old firms are divided among the old partners before the merger is completed.', 'Reserves of the old firms are carried to the new firm as its reserves.', 'They are undivided profits of the old partners and are paid for through their capitals.'),
];
const VALUES: Fact[] = [
  fact('Goodwill of an old firm is credited to its partners in the old profit-sharing ratio.', 'Goodwill of an old firm is credited to its partners in the new profit-sharing ratio.', 'It was built up while the old ratio was in force.'),
  fact('Goodwill that shall not stay in the books of the new firm is written off in the new profit-sharing ratio.', 'Goodwill that shall not stay in the books of the new firm is written off in the ratio of the capitals.', 'All partners bear it as they will share the future profits.'),
  fact('If the capitals credited are higher than the net assets taken over, the new firm records goodwill.', 'If the capitals credited are higher than the net assets taken over, the new firm records a capital reserve.', 'More was given than the net assets are worth.'),
  fact('A debt that one of the merging firms owes to the other is cancelled in the new firm.', 'A debt that one of the merging firms owes to the other is paid out of the bank of the new firm.', 'Debtor and creditor have become the same firm.'),
  fact('A loss on revaluation in one of the merging firms is borne by the partners of that firm only.', 'A loss on revaluation in one of the merging firms is borne by the partners of both firms.', 'Each side answers for the value of what it brings.'),
  fact('An asset that the new firm does not want is sold by the old firm or taken over by one of its partners.', 'An asset that the new firm does not want is written off against the capital of the new firm.', 'It never comes into the new books.'),
];

const trueOnes = factTemplate({ id: 'A48.true-about-amalgamation', conceptId: 'c1', difficulty: 'easy', about: 'the amalgamation (merger) of firms', facts: [...MERGER, ...VALUES.slice(3, 4), ...VALUES.slice(5)], hints: ['Separate the time before the merger from the time after it.'] });
const tfAll = tfTemplate({ id: 'A48.tf-values-and-goodwill', conceptId: 'c6', difficulty: 'easy', facts: [...VALUES, ...MERGER.slice(3, 6)], hints: ['What was built up before the merger belongs to the old partners.'] });
const three = statementsTemplate({ id: 'A48.three-statements-on-merger-values', conceptId: 'c4', difficulty: 'complex', about: 'values, goodwill and capitals on a merger of firms', facts: [...VALUES, ...MERGER.slice(2, 6)], hints: ['Old ratio for the past, new ratio for the future.'] });

const books = classifyTemplate<'old' | 'neu' | 'both' | 'none'>({
  id: 'A48.which-books-record-it',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    old: { label: 'Books of the old firm only', means: 'The old books record what concerns the old partners alone, until they are closed.' },
    neu: { label: 'Books of the new firm only', means: 'The new books record what happens between all partners after the merger.' },
    both: { label: 'Books of the old and of the new firm', means: 'Whatever passes from one firm to the other leaves one set of books and enters the other.' },
    none: { label: 'No books of either firm', means: 'Some facts are no transaction of a firm at all.' },
  },
  ask: 'Two firms form a new firm. Where is this recorded?',
  conventions: ['Each old firm closes its books through a Realisation Account. The new firm opens new books.'],
  hints: ['Does it concern the old partners, all the partners, or a thing that passes between the firms?'],
  items: [
    item('The general reserve of one firm is divided among its two partners.', 'old', 'both', 'It is settled among the old partners before the merger.'),
    item('One firm sells investments that nobody wants to bring into the merger.', 'old', 'both', 'The investments never reach the new firm.'),
    item('One firm finds its profit on realisation and divides it.', 'old', 'neu', 'The new firm has no part in this profit.'),
    item('One firm pays a lawyer for its own dissolution.', 'old', 'neu', 'It is an expense of its realisation.'),
    item('A debt between the two merging firms is cancelled after both balances have been taken over.', 'neu', 'both', 'Only in the new books do the two balances meet.'),
    item('Goodwill is written off in the ratio of all four partners.', 'neu', 'old', 'This ratio exists only in the new firm.'),
    item('The partners bring in cash so that their capitals reach the agreed amounts.', 'neu', 'both', 'The money is paid to the new firm.'),
    item('Machinery is taken over by the new firm.', 'both', 'neu', 'It leaves one set of books at book value and enters the other at the agreed value.'),
    item('Trade creditors are taken over by the new firm.', 'both', 'old', 'The debt passes from the old firm to the new one.'),
    item('The consideration for the business of one firm is settled by capital accounts.', 'both', 'neu', 'The old firm closes its capital accounts with it, and the new firm opens them.'),
    item('A partner keeps a private car that was never used in the business.', 'none', 'old', 'The car belongs to the partner and not to a firm.'),
    item('Both firms agree on the name and the signboard of the new firm.', 'none', 'neu', 'An agreement on a name is no transaction with an amount.'),
  ],
});

const NEWCO = 'New Firm';
const scenes = sceneTemplate({
  id: 'A48.entries-on-a-merger',
  conceptId: 'c3',
  difficulty: 'medium',
  conventions: ['Each old firm closes its books through a Realisation Account. The consideration is settled by capital accounts in the new firm.'],
  hints: ['Say first whose books you are in.'],
  scenes: [
    {
      stem: 'The consideration for the business has been agreed. What does the old firm enter when it becomes due?',
      correct: `Debit ${NEWCO}; credit Realisation`,
      wrong: [err(`Debit Realisation; credit ${NEWCO}`, 'Turned the entry round.', 'The new firm owes the amount, so it is a debtor.', true), err('Debit Bank; credit Realisation', 'Expected money.', 'Here the partners receive capital in the new firm, and no money.'), err(`Debit ${NEWCO}; credit Capital Accounts`, 'Skipped the Realisation Account.', 'Without the consideration this account would show a wrong result.')],
      why: 'The consideration is what the old firm gets for its business, so it is credited to realisation. The new firm is the debtor.',
    },
    {
      stem: 'All entries but the last have been made in the old firm. The new firm still stands as a debtor, and the partners have credit balances. How are the books closed?',
      correct: `Debit Capital Accounts; credit ${NEWCO}`,
      wrong: [err(`Debit ${NEWCO}; credit Capital Accounts`, 'Turned the entry round.', 'Both balances would double.', true), err('Debit Capital Accounts; credit Realisation', 'Used an account that is closed.', 'The Realisation Account ended with the transfer of its result.'), err('Debit Capital Accounts; credit Bank', 'Paid the partners in money.', 'They receive capital in the new firm.')],
      why: 'The partners receive their claims in the form of capital in the new firm. Both balances disappear.',
    },
    {
      stem: 'The new firm records the machinery, stock and debtors of an old firm, and its creditors. What is credited besides the creditors?',
      correct: 'Capital accounts of the partners of that firm',
      wrong: [err('Realisation Account', 'Stayed in the old books.', 'The new firm has no Realisation Account.', true), err('Bank Account', 'Expected a payment.', 'The partners are paid with capital.'), err('General reserve of that firm', 'Carried the old reserve over.', 'Reserves were divided among the old partners.')],
      why: 'The partners bring these net assets in as their capital.',
    },
    {
      stem: 'The new firm has taken over debtors that include ₹ 7,000 owed by the other merging firm. What is entered in the new books?',
      correct: 'Debit Creditors; credit Debtors, ₹ 7,000',
      wrong: [err('Debit Debtors; credit Creditors, ₹ 7,000', 'Turned the entry round.', 'This would double a debt that has ended.', true), err('Debit Bank; credit Debtors, ₹ 7,000', 'Recorded a payment.', 'Nobody pays. The firm would pay itself.'), err('Debit Capital Accounts; credit Debtors, ₹ 7,000', 'Treated it as a loss.', 'What is lost as a debtor is gained as a creditor.')],
      why: 'The same amount stands among the debtors and among the creditors of the new firm. Both are cancelled.',
    },
    {
      stem: 'Goodwill of both firms was brought into the new firm. The four partners decide that it shall not stay in the books. What is entered?',
      correct: 'Debit all Capital Accounts in the new ratio; credit Goodwill',
      wrong: [err('Debit each pair in the old ratio; credit Goodwill', 'Used the old ratios.', 'They divided the credit in the old books. The writing off is a matter of all four.', true), err('Debit Goodwill; credit all Capital Accounts in the new ratio', 'Turned the entry round.', 'This would raise goodwill a second time.'), err('Debit Profit and Loss; credit Goodwill', 'Charged the first profit of the new firm.', 'The partners settle it through their capitals at once.')],
      why: 'All four share future profits in the new ratio, so all four give up the goodwill in this ratio.',
    },
    {
      stem: 'A partner of an old firm takes over furniture that the new firm does not want. Assets have already been moved to realisation. What does the old firm enter?',
      correct: 'Debit the partner’s Capital; credit Realisation',
      wrong: [err('Debit Realisation; credit the partner’s Capital', 'Turned the entry round.', 'The partner receives something of value, so the claim falls.', true), err('Debit the partner’s Capital; credit Furniture', 'Used an account that is closed.', 'The furniture has already been moved.'), err('Nothing, as the new firm records it', 'Left it to the wrong books.', 'The furniture does not go to the new firm.')],
      why: 'It is an asset realised by a partner, just as in a dissolution.',
    },
    {
      stem: 'The old firm keeps its bank account and pays the expenses of realisation, which it has to bear. What is entered?',
      correct: 'Debit Realisation; credit Bank',
      wrong: [err(`Debit ${NEWCO}; credit Bank`, 'Charged the new firm.', 'The old firm bears these expenses.', true), err('Debit Goodwill; credit Bank', 'Added them to an asset.', 'They are a cost of closing the old business.'), err('No entry in the old books', 'Overlooked that money left the bank.', 'The bank account is still open.')],
      why: 'The expenses lower the result for the old partners.',
    },
    {
      stem: 'The old firm had to pay ₹ 6,000 for realisation, but by agreement the new firm bears and pays it directly. What does the old firm enter?',
      correct: 'No entry, as the new firm bears and pays it',
      wrong: [err('Debit Realisation; credit Bank, ₹ 6,000', 'Recorded a payment of the old firm.', 'Its bank account is not touched.', true), err(`Debit Realisation; credit ${NEWCO}, ₹ 6,000`, 'Charged the old partners.', 'They do not bear the expense.'), err('Debit Capital Accounts; credit Bank, ₹ 6,000', 'Charged the partners directly.', 'Nothing was paid by them or for them.')],
      why: 'The old firm neither bears nor pays it. The new firm treats it as a cost of taking over the business.',
    },
  ],
});

export const wordTemplates: Template[] = [...[trueOnes, books, scenes, three].map((t) => twoMarks(t)), twoMarks(tfAll)];
