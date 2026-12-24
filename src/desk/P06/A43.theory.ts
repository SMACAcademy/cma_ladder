/** A43.d4: theory. Methods of valuing goodwill, two contrasts, and a claim to be answered. */
import { buildTheory, verifyTheory, type TheoryBank } from './A42.points';
import { unitsFor } from './kit';

const BANK: TheoryBank = {
  first: {
    ask: 'Explain three methods of valuing the goodwill of a firm.',
    heading: 'Methods of valuing goodwill',
    points: [
      { short: 'average profit', point: '**Average profit.** The profits of some past years are corrected and averaged, and the average is multiplied by an agreed number of years’ purchase. A weighted average may be used when profits rise or fall steadily.', guide: 'average of corrected profits × years’ purchase' },
      { short: 'super profit', point: '**Super profit.** The normal return on capital employed is deducted from the average profit. Only what is left, the super profit, is multiplied by the number of years’ purchase.', guide: 'average profit less normal return, × years’ purchase' },
      { short: 'annuity', point: '**Annuity.** Super profit is expected for some years. Goodwill is the present value of these yearly sums, found with the present value of ₹ 1 a year at the normal rate.', guide: 'present value of the super profits of the agreed years' },
      { short: 'capitalising the average profit', point: '**Capitalising the average profit.** The capital that would normally earn the average profit is worked out. The excess over the net assets is the goodwill.', guide: 'capitalised value of average profit less net assets' },
      { short: 'capitalising the super profit', point: '**Capitalising the super profit.** The super profit is multiplied by 100 and divided by the normal rate of return. The result is the goodwill itself, so no net assets are deducted.', guide: 'super profit × 100 ÷ normal rate' },
    ],
  },
  contrasts: [
    {
      ask: 'a Revaluation Account and a Memorandum Revaluation Account',
      points: [
        { point: '**Values in the books.** After a Revaluation Account the assets and debts stand at the new values. After a Memorandum Revaluation Account they stay at the old ones.', guide: 'new values in the books against old values' },
        { point: '**Who is affected.** The balance of a Revaluation Account goes to the old partners in the old ratio. In the memorandum account the same amount is afterwards written back to all partners, the newcomer included, in the new ratio.', guide: 'one transfer in the old ratio against a second one in the new ratio' },
      ],
      watch: 'A memorandum account has two parts. The second is the reverse of the first, but in the new ratio.',
    },
    {
      ask: 'the sacrificing ratio and the old profit-sharing ratio',
      points: [
        { point: '**Meaning.** The old ratio shows how profits were shared before the admission. The sacrificing ratio shows what each old partner gives up: old share less new share.', guide: 'sharing before the change against the shares given up' },
        { point: '**Use.** Reserves and the result of a revaluation are divided in the old ratio. A premium for goodwill is divided in the sacrificing ratio. The two agree only if the old partners keep their ratio between themselves.', guide: 'reserves and revaluation in the old ratio, premium in the sacrificing ratio' },
      ],
      watch: 'Never take the old ratio for the premium before you have compared the old and the new shares.',
    },
  ],
  claims: [
    {
      say: 'The newcomer brings capital like all of us. To ask for a premium as well is to charge the same thing twice.',
      points: [
        { point: '**Capital is not a price.** It stays the claim of the newcomer on the firm, earns interest if the deed says so, and is paid back on leaving. The old partners receive nothing from it.', guide: 'capital remains the newcomer’s own claim' },
        { point: '**What the premium pays for.** The newcomer will share profits that come from a name and connections built up earlier. The old partners give up a part of these profits, and the premium pays them for it.', guide: 'the premium pays for the share of profits given up' },
      ],
    },
    {
      say: 'We have built a good name over ten years. Let us enter goodwill of ten lakh rupees as an asset, so that the newcomer can see it.',
      points: [
        { point: '**The rule.** Under AS 26 goodwill made by the firm itself is not recorded as an asset, as no price was paid for it and its cost cannot be measured reliably.', guide: 'goodwill made by the firm itself is not recorded under AS 26' },
        { point: '**What is done instead.** The goodwill is valued outside the books. The share of the newcomer is credited to those who give up a share and is paid in cash or debited to the newcomer.', guide: 'the newcomer’s share is settled through the partners’ accounts' },
      ],
    },
  ],
  watch: 'Name the method first and then say how it works. A formula without words earns less.',
};

export const theoryUnit = unitsFor('A43')(4, 'Theory: goodwill and the newcomer', 'Seven separate points in three parts, with reasons', { build: (rng) => buildTheory(BANK, rng), verify: (s) => verifyTheory(BANK, s) });
