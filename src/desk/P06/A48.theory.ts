/** A48.d4: theory. Steps in the old books, two contrasts, and a claim to be answered. */
import { buildTheory, verifyTheory, type TheoryBank } from './A42.points';
import { unitsFor } from './kit';

const BANK: TheoryBank = {
  first: {
    ask: 'Two firms form a new firm. Explain three steps by which an old firm closes its books.',
    heading: 'Steps in the books of an old firm',
    points: [
      { short: 'dividing reserves and old results', point: '**Dividing reserves and old results.** Reserves, undivided profits and old losses are moved to the capital accounts in the old ratio. They belong to the old partners alone.', guide: 'reserves and old results divided in the old ratio' },
      { short: 'moving assets and debts to realisation', point: '**Moving assets and debts to realisation.** Assets go to the debit side at book value, and provisions and outside debts to the credit side. Cash and bank are moved only if the new firm takes them.', guide: 'assets and debts moved to realisation at book value' },
      { short: 'entering the consideration', point: '**Entering the consideration.** The new firm is debited and realisation is credited with the agreed values of what is taken over, less the debts.', guide: 'new firm debited and realisation credited with the consideration' },
      { short: 'dealing with what stays behind', point: '**Dealing with what stays behind.** Assets that the new firm does not want are sold or taken over by a partner. Debts that it does not take are paid.', guide: 'assets and debts left behind settled by the old firm' },
      { short: 'dividing the result and closing the capitals', point: '**Dividing the result and closing the capitals.** Profit or loss on realisation goes to the partners in the old ratio. Then the capital accounts are closed against the account of the new firm.', guide: 'result divided in the old ratio, capitals closed against the new firm' },
    ],
  },
  contrasts: [
    {
      ask: 'forming a new firm and absorbing a business into an existing firm',
      points: [
        { point: '**Books.** When a new firm is formed, all old books are closed. When a firm absorbs a business, only the books of that business are closed, and the firm goes on.', guide: 'all old books closed against only those of the absorbed business' },
        { point: '**Adjustments of values.** In the first case each side brings its new values into the consideration. In the second the existing firm revalues its own assets and goodwill in its own books, as on an admission.', guide: 'values inside the consideration against revaluation in the books of the firm' },
      ],
      watch: 'In both cases gains until the date of the merger belong to the old partners.',
    },
    {
      ask: 'goodwill and a capital reserve in the first books of a merged firm',
      points: [
        { point: '**When it arises.** Goodwill arises when the capitals credited are higher than the net assets taken over. A capital reserve arises when they are lower.', guide: 'capitals above net assets against capitals below net assets' },
        { point: '**What it is.** Goodwill is an asset, and the partners often write it off in the new ratio. A capital reserve belongs to all partners and stands beside the capitals. It is no trading profit.', guide: 'an asset against a reserve that is no trading profit' },
      ],
      watch: 'Compare the capitals with net assets at agreed values and not at book values.',
    },
  ],
  claims: [
    {
      say: 'Our firm had a large general reserve. It should be the reserve of the new firm, so that all of us are safer.',
      points: [
        { point: '**Who owns it.** The reserve is profit that the old partners did not take out. If it were carried over, the partners of the other firm would receive a part of it for nothing.', guide: 'reserve is undivided profit of the old partners' },
        { point: '**What is done.** It is credited to the old partners in the old ratio. It stays in the business as a part of their capitals, so nothing is lost for its safety.', guide: 'credited in the old ratio, and still in the business as capital' },
      ],
    },
    {
      say: 'The other firm owes us ₹ 10,000. The new firm must pay this to us from its bank.',
      points: [
        { point: '**The debt has ended.** The new firm has taken over the claim and the debt. Debtor and creditor are now the same firm, and nobody can owe money to oneself.', guide: 'debtor and creditor have become the same firm' },
        { point: '**What the old partners received.** The claim was one of the assets in their consideration, so it is already in their capitals. In the new books creditors are debited and debtors credited.', guide: 'claim already paid for in the consideration; both balances cancelled' },
      ],
    },
  ],
  watch: 'Say for each step whose books you are in and which ratio you use.',
};

export const theoryUnit = unitsFor('A48')(4, 'Theory: merging two firms', 'Seven separate points in three parts, with reasons', { build: (rng) => buildTheory(BANK, rng), verify: (s) => verifyTheory(BANK, s) });
