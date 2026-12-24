/**
 * A43 Goodwill, and admission of a partner: the topic pack. The new ratio, goodwill by each method, the premium and its
 * entries, hidden goodwill, revaluation of assets and debts, and capitals brought into line with the new ratio.
 */
import { capitalsInRatio, changeInShares, hiddenGoodwill, ratioAfterAdmission, revaluationProfit, shareOut } from '@/engine/accounting/partnership';
import { Fraction } from '@/engine/math/fraction';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A43';

const concepts: Concept[] = [
  { id: 'c1', title: 'New ratio and sacrificing ratio', oneLiner: 'The newcomer’s share comes from someone. Old share less new share shows from whom.', links: ['c3', 'c6'] },
  { id: 'c2', title: 'Valuing goodwill', oneLiner: 'Average profit, super profit, capitalisation and annuity: four ways to price extra profits.', links: ['c3', 'c4'] },
  { id: 'c3', title: 'The premium and its entries', oneLiner: 'Those who gain a share pay; those who give one up receive.', links: ['c1', 'c2', 'c4'] },
  { id: 'c4', title: 'Hidden goodwill', oneLiner: 'The capital paid for one share shows what the whole firm is thought to be worth.', links: ['c2', 'c3'] },
  { id: 'c5', title: 'Revaluation and old reserves', oneLiner: 'What arose before the admission belongs to the old partners in the old ratio.', links: ['c1', 'c6'] },
  { id: 'c6', title: 'Capitals in the new ratio', oneLiner: 'One capital is taken as the base; the others are brought into line in cash or through current accounts.', links: ['c1', 'c5'] },
];

// ---------------------------------------------------------------- the worked example

const n = (x: number) => r(Math.abs(x)).replace('₹ ', '');
const at = (xs: readonly number[], i: number) => xs[i] ?? 0;

/** Asha and Bala, 3:2, admit Charu for 1/5; goodwill of the firm 1,50,000; Charu brings 1,20,000 as capital and the premium. */
export const E = { old: [3, 2], capital: [2_60_000, 1_70_000], reserve: 40_000, goodwill: 1_50_000, brings: 1_20_000 } as const;
export const NEW = ratioAfterAdmission(E.old, new Fraction(1, 5));
export const GAIN = revaluationProfit({ assets: [45_000, -12_000], liabilities: [3000] });
const RESERVE = shareOut(E.reserve, E.old);
const REVALUED = shareOut(GAIN, E.old);
export const PREMIUM = changeInShares(E.old, NEW).slice(0, 2).map((c) => (E.goodwill * c.numerator) / c.denominator);
export const CAPITAL = E.capital.map((c, i) => c + at(RESERVE, i) + at(REVALUED, i) + at(PREMIUM, i));
export const LINE = capitalsInRatio(E.brings * 5, NEW, [...CAPITAL, E.brings]);
export const HIDDEN = hiddenGoodwill(1_50_000, new Fraction(1, 4), 3_50_000);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Asha and Bala share profits 3:2. Charu is admitted, and the new ratio is 2:2:1. Who gives up the share of Charu?',
    hints: ['Compare 3/5 with 2/5, and 2/5 with 2/5.'],
    working: 'Asha: 3/5 − 2/5 = 1/5. Bala: 2/5 − 2/5 = nothing.',
    explanation: 'Asha alone gives up 1/5, so the whole premium belongs to Asha.',
    choices: [
      ['Both, in the ratio 3:2', 'Used the old ratio without a check.', 'Bala has 2/5 before and after.', 'key'],
      ['Both, in the ratio 1:1', 'Used the new ratio of the two.', 'What counts is the change in each share.'],
      'Asha alone',
      ['Bala alone', 'Exchanged the two partners.', 'It is the share of Asha that becomes smaller.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A firm has a general reserve of ₹ 60,000. Partners who share 3:2 admit a third partner for 1/4. The reserve is to stay in the books at ₹ 60,000. What is done?',
    hints: ['Who earned the reserve, and who will share it later?'],
    working: 'The newcomer will one day receive 1/4 of the reserve: ₹ 15,000. The old partners give this up, ₹ 9,000 and ₹ 6,000.',
    explanation: 'The new partner is debited with ₹ 15,000, and the old partners are credited in the sacrificing ratio.',
    choices: [
      ['Nothing, as the reserve does not change', 'Overlooked the change of owners.', 'Later the reserve would be shared in the new ratio, and the newcomer would gain a part of old profits.', 'key'],
      'Debit the new partner ₹ 15,000; credit the old partners',
      ['Debit the old partners ₹ 15,000; credit the new partner', 'Turned the entry round.', 'The newcomer gains a part of the reserve and has to pay for it.'],
      ['Credit the old partners with ₹ 60,000 and leave it at that', 'Gave out the reserve and kept it as well.', 'If it stays in the books, the credit has to be matched by a debit in the new ratio.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A share has to come from someone**',
      'A new partner may join only with the consent of all partners, unless they have agreed otherwise (Indian Partnership Act, 1932, section 31). The newcomer gets a share of future profits and of the property of the firm. Three questions follow: who gives up the share, what is it worth, and which old gains and losses must first be settled among the old partners?',
      '',
      '**Sacrificing ratio** = old share − new share, for each old partner.',
      '- Only the share of the newcomer is known: the old partners keep their old ratio between themselves, and give up in that ratio too.',
      '- The new ratio is given: work out each difference. The result may be quite different from the old ratio.',
      '- The sources of the new share are given: deduct from each old partner only what that partner gives, and leave the others as they were.',
      '- An old partner whose share **grows** has a gain, and pays for it like the newcomer.',
      '',
      'If the partners only change their ratio and no one joins, the same comparison shows who gains and who gives up. Goodwill, reserves and changes in value are then adjusted in one entry.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Goodwill of a firm: average profit ₹ 90,000, net assets ₹ 6,00,000, normal return 12%',
      head: ['Method', 'Working', 'Goodwill (₹)'],
      rows: [
        ['Average profit, 2 years’ purchase', '90,000 × 2', '1,80,000'],
        ['Super profit, 3 years’ purchase', '(90,000 − 72,000) × 3', '54,000'],
        ['Annuity of super profit, 3 years', '18,000 × 2.402', '43,236'],
        ['Capitalising the average profit', '90,000 × 100/12 − 6,00,000', '1,50,000'],
        ['Capitalising the super profit', '18,000 × 100/12', '1,50,000'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Before you value goodwill**, clean the profits. Add back losses that will not happen again, take off gains that will not, correct errors, and deduct fair pay for the partners if it is missing. A weighted average gives later years more weight. The methods give different answers, so the partners must agree on one.',
      '',
      '**The premium.** Under AS 26 goodwill that a firm made itself is not an asset in its books. So the share is settled between the partners:',
      '- brought in cash: credit those who give up a share, in the sacrificing ratio',
      '- drawn out again by them: debit them and credit bank',
      '- paid privately: no entry in the books of the firm',
      '- not brought: debit the newcomer, credit those who give up a share',
      '- goodwill already in the books: write it off among the old partners in the **old** ratio, and then deal with the premium. This is the usual answer; state it as your assumption. If the question keeps the old figure in the books, adjust only the value above it.',
      '',
      '**Hidden goodwill.** Sometimes only a capital is named. If ₹ 1,50,000 is paid for 1/4, the whole firm is taken to be worth ₹ 6,00,000. With old capitals of ₹ 3,50,000 and the new ₹ 1,50,000 there is ₹ 5,00,000. The missing ₹ 1,00,000 is goodwill.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: Charu joins Asha and Bala',
    md: [
      'Asha and Bala share 3:2. Their capitals are ₹ 2,60,000 and ₹ 1,70,000, and there is a reserve of ₹ 40,000. On 1 April 2026 Charu joins for 1/5 and brings ₹ 1,20,000 as capital and the share of goodwill in cash. The goodwill of the firm is worth ₹ 1,50,000. Land rises by ₹ 45,000, stock falls by ₹ 12,000, and a bill of ₹ 3,000 was never recorded.',
      '',
      `**New ratio:** 4/5 is left for Asha and Bala. Asha 4/5 × 3/5 = 12/25, Bala 8/25, Charu 5/25: **${NEW.join(':')}**.`,
      `**Revaluation:** 45,000 − 12,000 − 3,000 = ${r(GAIN)}, shared 3:2.`,
      `**Premium:** 1/5 × ₹ 1,50,000 = ₹ 30,000. Asha ${r(at(PREMIUM, 0))}, Bala ${r(at(PREMIUM, 1))}.`,
      '',
      `**Capitals in the new ratio.** The ₹ 1,20,000 of Charu stands for 1/5, so the whole capital is ₹ 6,00,000. Asha needs ${r(at(LINE.wanted, 0))} and has ${r(at(CAPITAL, 0))}, so ${r(-at(LINE.change, 0))} is taken out. Bala needs ${r(at(LINE.wanted, 1))} and has ${r(at(CAPITAL, 1))}, so ${r(-at(LINE.change, 1))} is taken out. If the partners do not want to move cash, the same amounts go to their current accounts.`,
    ].join('\n'),
    table: {
      caption: 'Partners’ Capital Accounts after the admission (₹)',
      head: ['Particulars', 'Asha', 'Bala', 'Charu'],
      rows: [
        ['Balance b/d', '2,60,000', '1,70,000', '—'],
        ['General reserve, 3:2', ...RESERVE.map(n), '—'],
        ['Profit on revaluation, 3:2', ...REVALUED.map(n), '—'],
        ['Premium for goodwill, sacrificing ratio 3:2', ...PREMIUM.map(n), '—'],
        ['Bank', '—', '—', '1,20,000'],
        ['Balance', ...CAPITAL.map(n), '1,20,000'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**New values, or old values with an adjustment?**',
      'In a **Revaluation Account** gains are credited and losses debited. The balance goes to the old partners in the old ratio, and the assets and debts then stand at the new values.',
      '',
      'If the books are to keep the old values, use a **Memorandum Revaluation Account** in two parts. The first part credits the gain to the old partners in the old ratio. The second writes the same gain back to **all** partners in the new ratio. The newcomer is debited with a share of it, and those who gave up a share are left with a credit.',
      '',
      'The same double step serves for a reserve or goodwill that is to stay as it is.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Order of work on an admission',
    steps: [
      { title: 'Ratios', md: 'New shares first, then old share less new share for each old partner.' },
      { title: 'Old balances', md: 'Give reserves and old profits or losses to the old partners in the old ratio. Write off goodwill that stands in the books.' },
      { title: 'New values', md: 'Revaluation Account or memorandum account: read what the partners want.' },
      { title: 'Goodwill', md: 'Value it by the method named, find the newcomer’s share, and credit the sacrificing ratio.' },
      { title: 'Capitals and balance sheet', md: 'Bring in the new capital, adjust the others if asked, and draw up the new balance sheet.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why does a newcomer pay a premium besides the capital?**',
      'Capital is not a price. It stays the newcomer’s own claim on the firm. But the profits of next year also come from customers and a name that the old partners built in earlier years. The newcomer will take a part of them, and each old partner who gives up a share loses that part for good.',
      '',
      'The premium pays for this loss. That is why it follows the shares given up, and not the capitals or the old ratio. And that is why a firm that earns no more than normal can ask for none.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Sacrificing ratio', 'Old share less new share, for each old partner.', '3/5 − 12/25 = 3/25 and 2/5 − 8/25 = 2/25: 3:2.', 'Using the old ratio without checking the new one.'),
  card('c1', 'Newcomer’s share given, nothing else said: how are the new shares found?', 'Take the share from 1 and divide the rest in the old ratio.', '3:2 and 1/5: 12:8:5.', 'Writing 3:2:1.'),
  card('c1', 'A partner gives “1/4 of the own share”', 'Multiply the partner’s share by 1/4; the result is what the newcomer receives.', '3/5 × 1/4 = 3/20.', 'Taking 1/4 of the whole profit.'),
  card('c2', 'Super profit', 'Average maintainable profit less the normal return on capital employed.', '₹ 90,000 − 12% of ₹ 6,00,000 = ₹ 18,000.', 'Taking the normal return on total assets.'),
  card('c2', 'Goodwill by capitalising the average profit', 'Average profit × 100 ÷ normal rate, less net assets.', '₹ 90,000 × 100/12 − ₹ 6,00,000 = ₹ 1,50,000.', 'Stopping at the capitalised value.'),
  card('c2', 'Goodwill by the annuity method', 'Super profit × present value of ₹ 1 a year for the agreed years.', '₹ 18,000 × 2.402 = ₹ 43,236.', 'Multiplying by the number of years.'),
  card('c3', 'Premium brought in cash and kept in the firm', 'Debit Bank, credit Premium for Goodwill; then debit Premium for Goodwill, credit the partners who give up a share.', '₹ 30,000 in 3:2: ₹ 18,000 and ₹ 12,000.', 'Crediting the premium to the newcomer.'),
  card('c3', 'Premium paid privately', 'No entry in the books of the firm.', 'Charu pays Asha and Bala directly.', 'Debiting Bank.'),
  card('c3', 'Goodwill already in the books on an admission', 'Write it off among the old partners in the old ratio, and then record the premium. If the question keeps it, adjust only the value above the book figure.', '₹ 50,000 in 3:2: debit ₹ 30,000 and ₹ 20,000.', 'Charging a part of it to the newcomer.'),
  card('c4', 'Hidden goodwill', 'Capital that the new share points to, less all capitals with the new one.', '₹ 1,50,000 × 4 − ₹ 5,00,000 = ₹ 1,00,000.', 'Leaving out the new capital or the reserves.'),
  card('c5', 'Revaluation Account', 'Gains in value on the credit side, losses on the debit side; the balance goes to the old partners in the old ratio.', '45,000 − 12,000 − 3,000 = ₹ 30,000.', 'Sharing the balance with the newcomer.'),
  card('c5', 'Memorandum Revaluation Account', 'The gain is credited in the old ratio and written back in the new ratio. The books keep the old values.', 'Newcomer with 1/5 of a gain of ₹ 30,000: debit ₹ 6,000.', 'Changing the assets as well.'),
  card('c6', 'Capital to be brought “in proportion”', 'Adjusted capitals of the old partners ÷ their joint share × the newcomer’s share.', '₹ 4,00,000 for 4/5: the newcomer brings ₹ 1,00,000 for 1/5.', 'Taking 1/5 of the old capitals.'),
  card('c6', 'Capitals on the base of the newcomer', 'Whole capital = newcomer’s capital ÷ newcomer’s share. Divide it in the new ratio and compare.', '₹ 1,20,000 ÷ 1/5 = ₹ 6,00,000.', 'Comparing before reserves and revaluation are credited.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A firm earns ₹ 60,000 a year after fair pay for the partners. Its capital employed is ₹ 5,00,000, and 12% is normal in the trade. What is its goodwill by the super profit method?',
    hints: ['What would be a normal profit on this capital?'],
    working: 'Normal profit: ₹ 5,00,000 × 12% = ₹ 60,000. Super profit: nothing.',
    explanation: 'There is no super profit, so this method gives no goodwill.',
    choices: [
      ['₹ 60,000 for each year of purchase', 'Took the whole profit.', 'Only what is above the normal profit counts.', 'key'],
      'Nil, as the profit is only normal',
      ['₹ 5,00,000, the capital employed', 'Mixed up capital and goodwill.', 'The capital earns a normal profit here and no more.'],
      ['It cannot be found without a loss', 'Misread the method.', 'The method compares the profit with the normal profit.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Asha, Bala and Charu share profits 3:2:1. Deepa is admitted for 1/6, and the new ratio is 2:2:1:1. The goodwill of the firm is ₹ 90,000, and Deepa brings the share of it in cash. How is the premium of ₹ 15,000 credited?',
    hints: ['Whose share changes?'],
    working: 'Asha: 3/6 − 2/6 = 1/6. Bala: 2/6 − 2/6 = nothing. Charu: 1/6 − 1/6 = nothing.',
    explanation: 'The whole ₹ 15,000 goes to Asha, who alone gives up a share.',
    choices: [
      ['₹ 7,500, ₹ 5,000 and ₹ 2,500', 'Used the old ratio.', 'Bala and Charu keep their shares, so they give up nothing.', 'key'],
      ['₹ 6,000, ₹ 6,000 and ₹ 3,000', 'Used the new ratio of the old partners.', 'A premium pays for what is given up, not for what is kept.'],
      ['₹ 5,000 to each of the three', 'Divided it equally.', 'Only one partner gives up a share.'],
      '₹ 15,000 to Asha alone',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The adjusted capitals of two partners are ₹ 2,40,000 and ₹ 1,20,000. A third partner brings ₹ 1,20,000 for 1/4 of the profits. What do these figures say about goodwill?',
    hints: ['If 1/4 is worth ₹ 1,20,000, what is the whole firm worth?'],
    working: '₹ 1,20,000 × 4 = ₹ 4,80,000. Capitals: ₹ 2,40,000 + ₹ 1,20,000 + ₹ 1,20,000 = ₹ 4,80,000.',
    explanation: 'The two totals agree, so the figures show no hidden goodwill.',
    choices: [
      ['Hidden goodwill of ₹ 1,20,000', 'Left out the capital of the newcomer.', 'The capital of the newcomer is one of the capitals in the firm.', 'key'],
      'They show no hidden goodwill',
      ['Hidden goodwill of ₹ 4,80,000', 'Took the value of the whole firm.', 'The capitals that are really there have to be deducted.'],
      ['Hidden goodwill of ₹ 30,000', 'Took a quarter of the new capital.', 'Compare the value of the whole firm with all the capitals.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Partners who share 3:2 admit a third for 1/5, keeping their ratio. A net **loss** of ₹ 25,000 is found on revaluation, and the old values are to stay in the books. How is the newcomer’s account affected?',
    hints: ['The loss is debited in the old ratio. What happens in the second half of the memorandum account?'],
    working: 'First the old partners are debited with ₹ 25,000. Then the loss is written back to all partners in the new ratio: the newcomer’s part is ₹ 25,000 × 1/5 = ₹ 5,000.',
    explanation: 'Credited with ₹ 5,000. The assets stand too high in the books, and the newcomer will later bear a part of the fall.',
    choices: [
      ['Debited with ₹ 5,000', 'Treated the loss like a gain.', 'With a loss both halves of the account turn round.', 'key'],
      'Credited with ₹ 5,000',
      ['Not affected, as the loss is an old one', 'Stopped after the first half.', 'As the old values stay in the books, the newcomer will later share the fall.'],
      ['Credited with ₹ 25,000', 'Wrote the whole loss back to one partner.', 'It is written back to all partners in the new ratio.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'After an admission the new ratio is 3:2:1, and the newcomer has a capital of ₹ 80,000. The first partner has ₹ 2,10,000 after all adjustments. Capitals have to follow the ratio, and no cash may move. What is entered for the first partner?',
    hints: ['Find the capital that the first partner needs.', 'Which account takes the place of cash?'],
    working: 'Whole capital: ₹ 80,000 × 6 = ₹ 4,80,000. First partner: 3/6 = ₹ 2,40,000. Missing: ₹ 30,000.',
    explanation: 'Debit the Current Account and credit the Capital Account of the partner with ₹ 30,000.',
    choices: [
      ['Debit Capital, credit Current Account, ₹ 30,000', 'Turned the entry round.', 'The capital has to rise, so it is credited.', 'key'],
      ['Debit Bank, credit Capital Account, ₹ 30,000', 'Moved cash.', 'The question says that no cash may move.'],
      'Debit Current Account, credit Capital, ₹ 30,000',
      ['Debit Current Account, credit Capital, ₹ 2,40,000', 'Entered the whole capital needed.', 'Only the difference is missing.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: a partner joins the firm'),
  cardsLevel(T, 2, 'Cards: ratios, goodwill, entries'),
  questionLevel(T, 3, 'recognition', 'Know the terms and places', 10, 0.8, {
    templateIds: ['A43.match-goodwill-methods', 'A43.true-about-premium-and-goodwill', 'A43.where-is-it-entered-on-admission', 'A43.tf-hidden-goodwill'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Ratios and goodwill, step by step', 8, 0.7, {
    templateIds: ['A43.sacrificing-ratio', 'A43.new-ratio-when-the-sources-are-stated', 'A43.goodwill-by-super-profit', 'A43.goodwill-by-capitalising-profit', 'A43.goodwill-by-weighted-average'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Premium and hidden goodwill', 10, 0.7, {
    templateIds: ['A43.how-is-the-premium-recorded', 'A43.goodwill-credited-in-the-sacrificing-ratio', 'A43.hidden-goodwill', 'A43.who-gains-when-the-ratio-changes'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Capital of the newcomer', 8, 0.7, {
    templateIds: ['A43.capital-the-newcomer-brings', 'A43.hidden-goodwill', 'A43.sacrificing-ratio', 'A43.goodwill-credited-in-the-sacrificing-ratio'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Sacrificing ratio', definition: 'The ratio in which old partners give up shares of profit: old share less new share.' },
  { term: 'Goodwill', definition: 'The value of a firm’s name and connections, seen in profits above the normal.' },
  { term: 'Premium for goodwill', definition: 'What a partner who gains a share pays to those who give it up.' },
  { term: 'Years’ purchase', definition: 'The number of years of profit that the partners agree to pay for.' },
  { term: 'Super profit', definition: 'Maintainable profit less the normal return on capital employed.' },
  { term: 'Capital employed', definition: 'Assets, without goodwill, less outside liabilities.' },
  { term: 'Hidden goodwill', definition: 'Goodwill worked out from the capital that a newcomer brings for a share.' },
  { term: 'Revaluation Account', definition: 'The account that collects gains and losses in the value of assets and debts when partners change.' },
  { term: 'Memorandum Revaluation Account', definition: 'An account that credits a change in value in the old ratio and writes it back in the new one, so that the books keep the old values.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M4',
    unitTitle: 'Partnership accounting',
    title: 'Goodwill, and admission of a partner',
    summary:
      'The new ratio and the sacrificing ratio; goodwill by average profit, super profit, capitalisation and annuity; the premium in cash, paid privately, drawn out or not brought; goodwill already in the books; hidden goodwill; revaluation and memorandum revaluation; reserves; and capitals adjusted to the new ratio.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
