/** A49.d4: theory. Entries of the firm, two contrasts, and a claim to be answered. */
import { buildTheory, verifyTheory, type TheoryBank } from './A42.points';
import { unitsFor } from './kit';

const BANK: TheoryBank = {
  first: {
    ask: 'A company buys the business of a firm. Explain three entries by which the firm closes its books.',
    heading: 'Entries in the books of the firm',
    points: [
      { short: 'closing assets and outside debts to realisation', point: '**Closing assets and outside debts.** Realisation is debited with the assets at book value, and credited with provisions and outside debts. The bank balance is moved only if the company takes it.', guide: 'assets and outside debts moved to realisation at book value' },
      { short: 'recording the price', point: '**Recording the price.** The company is debited and realisation is credited with the purchase consideration. The company is now a debtor of the firm.', guide: 'company debited and realisation credited with the price' },
      { short: 'receiving shares and cash', point: '**Receiving the settlement.** Shares, debentures and bank are debited, and the company is credited. The shares are entered at the issue price.', guide: 'shares at issue price, debentures and bank debited, company credited' },
      { short: 'transferring the result', point: '**Transferring the result.** The balance of the Realisation Account is moved to the capitals in the profit-sharing ratio, and so are reserves and old losses.', guide: 'result and reserves to the capitals in the profit ratio' },
      { short: 'paying the partners', point: '**Paying the partners.** The capitals are debited, and shares, debentures and bank are credited. With this entry no balance is left in the books.', guide: 'capitals debited; shares, debentures and bank credited' },
    ],
  },
  contrasts: [
    {
      ask: 'finding the purchase consideration by net assets and by payments',
      points: [
        { point: '**What is added.** By net assets one adds the agreed values of the assets taken over and deducts the debts taken over. By payments one adds the shares, debentures and cash that the firm receives.', guide: 'values taken over less debts against what the firm receives' },
        { point: '**When it is used.** The first is used when the values are agreed and the price has to be found. The second is used when the terms of settlement are given. Then the difference from the net assets shows goodwill or a capital reserve.', guide: 'values agreed against terms of settlement given' },
      ],
      watch: 'Payments of the company to creditors belong to neither of the two ways.',
    },
    {
      ask: 'a profit on realisation and a capital reserve when a firm is sold to a company',
      points: [
        { point: '**Whose books.** The profit on realisation arises in the books of the firm and goes to the partners. The capital reserve arises in the books of the company.', guide: 'books of the firm against books of the company' },
        { point: '**With what the price is compared.** The firm compares the price with its net book values. The company compares it with the net assets at its own values, and has a reserve if the price is lower.', guide: 'price against book values, and price against the values of the company' },
      ],
      watch: 'Both can arise from the same sale, as the two sides use different values.',
    },
  ],
  claims: [
    {
      say: 'The shares of ₹ 10 were issued to our firm at ₹ 14. We should enter them at ₹ 10, as this is printed on them.',
      points: [
        { point: '**What a share settles.** The firm accepted each share for ₹ 14 of the price. At ₹ 10 the account of the company would keep a balance that nobody owes.', guide: 'each share settles its issue price' },
        { point: '**Where the face value matters.** The company credits ₹ 10 to share capital and ₹ 4 to securities premium. For the partners the shares are an asset that cost ₹ 14 each.', guide: 'face value and premium matter only in the books of the company' },
      ],
    },
    {
      say: 'I have the largest capital. When the shares are divided I must get the largest number, whatever our profit-sharing ratio is.',
      points: [
        { point: '**The rule.** If the partners have agreed nothing, shares are divided in the profit-sharing ratio. Then a later rise or fall in their value is borne like a profit or a loss.', guide: 'without an agreement, the profit-sharing ratio' },
        { point: '**Is the larger capital lost?** No. After the shares the partner with the larger claim receives more cash or debentures. The partners may also agree on another division.', guide: 'the rest of the claim is settled in cash or debentures' },
      ],
    },
  ],
  watch: 'Name for each entry the account that is debited and the one that is credited.',
};

export const theoryUnit = unitsFor('A49')(4, 'Theory: from firm to company', 'Seven separate points in three parts, with reasons', { build: (rng) => buildTheory(BANK, rng), verify: (s) => verifyTheory(BANK, s) });
