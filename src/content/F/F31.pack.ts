/** F31 Dividend decisions and theories: the topic pack. One company weighs its payout by each model in turn. */
import { toDecimals } from '@/engine/math/round';
import { gordonPrice, lintnerDividend, mmClosingPrice, mmNewMoney, walterPrice } from '@/engine/finance/capital';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F31';

const concepts: Concept[] = [
  { id: 'c1', title: 'Forms, dates and measures of dividend', oneLiner: 'Cash, shares, assets or a promise; payout is a part of profit, yield a part of the price.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'What the law allows', oneLiner: 'Out of profits after depreciation and old losses, or out of free reserves within limits.', links: ['c1'] },
  { id: 'c3', title: 'Walter’s model', oneLiner: 'Keep profit if the company earns more on it than shareholders ask; else pay it out.', links: ['c4', 'c5'] },
  { id: 'c4', title: 'Gordon and the bird in the hand', oneLiner: 'A share is worth a dividend that grows with what is kept. A sure rupee now is rated higher.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Modigliani and Miller on dividends', oneLiner: 'What is paid out comes back through new shares, so value does not change.', links: ['c3', 'c4'] },
  { id: 'c6', title: 'Policies in practice, and Lintner', oneLiner: 'Steady, in proportion, left over or with an extra. Dividends follow profits slowly.', links: ['c5', 'c2'] },
  { id: 'c7', title: 'Bonus shares and splits', oneLiner: 'More shares of the same company. A bonus moves reserves to capital, and a split does not.', links: ['c1'] },
];

// ---------------------------------------------------------------- the worked example

export const EX = { eps: 20, dps: 8, r: 15, k: 12, price: 100, shares: 1_00_000, profit: 20_00_000, invest: 32_00_000 } as const;
const kept = 100 - (100 * EX.dps) / EX.eps;
const cum = mmClosingPrice(EX.price, EX.k, 0);
const ex = mmClosingPrice(EX.price, EX.k, EX.dps);
export const FIGURES = {
  walter: [0, 8, 20].map((d) => walterPrice(EX.eps, d, EX.r, EX.k)),
  gordon: gordonPrice(EX.eps, kept, EX.r, EX.k),
  growth: (kept * EX.r) / 100,
  mm: {
    p1: [ex, cum],
    money: [mmNewMoney(EX.invest, EX.profit, EX.dps, EX.shares), mmNewMoney(EX.invest, EX.profit, 0, EX.shares)],
  },
  lintner: lintnerDividend(8, 30, 40, 0.5),
} as const;
const F = FIGURES;
const two = (n: number) => toDecimals(n, 2);
/** Worth today of the old shares: (closing worth of all shares − new money + dividend) discounted for a year. */
export const worthToday = (dividend: number): number => {
  const p1 = mmClosingPrice(EX.price, EX.k, dividend);
  return (EX.shares * p1 + EX.shares * dividend) / (1 + EX.k / 100);
};

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The company in the example now finds that it can earn only 9% on what it keeps. Shareholders still ask 12%. By Walter’s model, which dividend gives the highest price?',
    conventions: ['Earnings stay at ₹ 20 a share.'],
    hints: ['What does a kept rupee count for now?'],
    working: 'A kept rupee counts for 9 ÷ 12 = 75 paise. With all paid out: 20 ÷ 12% = ₹ 166.67. With nothing paid out: 15 ÷ 12% = ₹ 125.',
    explanation: 'The full ₹ 20, which gives ₹ 166.67. When the return falls below the cost of equity, the best payout jumps from nil to all.',
    choices: [
      ['Nil, as kept profit makes the company grow', 'Took growth for value.', 'At 9% each kept rupee is worth only 75 paise to the shareholders.', 'key'],
      'The full ₹ 20, as holders can do better elsewhere',
      ['₹ 10, as half and half is a fair balance', 'Chose a middle way.', 'In this model one end is always best, unless both rates are equal.'],
      ['Any amount, as it has no effect on the price', 'Took both rates for equal.', '9% and 12% differ, so the payout matters.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'In the case of Modigliani and Miller in the example, a holder of 100 shares wanted cash, but the company pays no dividend. What can the holder do to be in the same position as with the dividend of ₹ 8?',
    conventions: ['There are no taxes and no costs of dealing.'],
    hints: ['The share is worth ₹ 112 at the end of the year if no dividend is paid.'],
    working: 'The dividend would have been 100 × ₹ 8 = ₹ 800. Selling ₹ 800 of shares at ₹ 112 leaves shares worth 11,200 − 800 = ₹ 10,400, which is 100 × ₹ 104.',
    explanation: 'Sell shares for ₹ 800. The rest is worth ₹ 10,400, exactly as after a dividend. So shareholders can make their own dividend.',
    choices: [
      ['Nothing, as only the board can give cash', 'Forgot the market.', 'Shares can be sold at any time, here without cost.', 'key'],
      ['Sell all shares, as they have lost value', 'Turned the effect round.', 'Without a dividend the price is higher, at ₹ 112.'],
      'Sell shares for ₹ 800 and keep the rest',
      ['Buy shares for ₹ 800 with a new loan', 'Went the wrong way.', 'The holder wants cash, and this would use it up.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The question**',
      'A company has made a profit. The board can pay it out, or keep it for new projects. **Does this choice change what the shares are worth?** Walter and Gordon say yes. Modigliani and Miller say no.',
      '',
      '**Words you need**',
      '- **Payout ratio** = dividend ÷ earnings. The rest is the retention ratio.',
      '- **Dividend yield** = dividend per share ÷ market price. A dividend rate of 50%, by contrast, is a part of the **face value**.',
      '- **Interim dividend**: declared by the board between two yearly meetings. The final dividend is declared in the yearly meeting.',
      '- **Record date**: the day on which the company looks up its holders. Whoever buys on the **ex-dividend date** or later does not get the dividend.',
      '- Forms of dividend that writers on finance name: cash, bonus shares, assets (property dividend), a promise to pay later (scrip dividend), and a return of capital (liquidating dividend). In India the law calls for **cash**.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**What the law allows in India (position in December 2026)**',
      'The Companies Act, 2013 protects lenders. Capital must not leave the company in the form of a dividend.',
      '- A dividend comes out of the profit of the year, after depreciation, or out of undistributed profits of earlier years. Old losses are set off first. Gains that exist only on paper do not count.',
      '- With little or no profit, **free reserves** may be used within limits: the rate may not be above the average of the last three years; at most one-tenth of paid-up capital and free reserves may be drawn, and it first makes good a loss of the year; and the reserves left may not be below 15% of paid-up capital.',
      '- The money goes into a separate bank account within five days, and to the shareholders within thirty days.',
      '- Unclaimed dividends go to an unpaid dividend account, and after seven years there to the Investor Education and Protection Fund.',
      '- Bonus shares may come out of free reserves, securities premium or the capital redemption reserve. They may not take the place of a dividend.',
      '- Dividends are taxed in the hands of the shareholders. The old tax on companies that paid dividends ended in 2020.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: one dividend, three models',
    md: [
      'A company earns ₹ 20 a share and pays a dividend of ₹ 8. It earns 15% on what it keeps. Shareholders ask 12%.',
      '',
      `**Walter.** Price = (dividend + return ÷ cost × kept part) ÷ cost = (8 + 15 ÷ 12 × 12) ÷ 12% = 23 ÷ 12% = **₹ ${two(F.walter[1] as number)}**.`,
      '',
      `**Gordon.** The company keeps ${kept}% of its profit, so growth is ${kept}% × 15% = ${F.growth}%. Price = 8 ÷ (12% − ${F.growth}%) = **₹ ${two(F.gordon)}**.`,
      '',
      'Both say that the share is worth more if the company keeps more, since 15% is above 12%. Gordon’s price is higher because kept profit earns profit that is kept again.',
    ].join('\n'),
    table: {
      caption: 'Walter’s model at three payouts',
      head: ['Dividend', 'Kept', 'Kept part counts for', 'Price'],
      rows: [
        ['₹ 0', '₹ 20', '₹ 25', `₹ ${two(F.walter[0] as number)}`],
        ['₹ 8', '₹ 12', '₹ 15', `₹ ${two(F.walter[1] as number)}`],
        ['₹ 20', '₹ 0', '₹ 0', `₹ ${two(F.walter[2] as number)}`],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**The bird in the hand**',
      'Gordon went one step further. A dividend now is sure, and a gain in ten years is not. The more a company keeps, the later and the less sure is the reward, so shareholders ask for a higher return. A bird in the hand is worth two in the bush. This speaks for paying out more.',
      '',
      'Critics answer that risk comes from the projects, and not from the payout.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Modigliani and Miller: why it may not matter',
    steps: [
      { title: 'The case', md: 'A company has 1,00,000 shares at ₹ 100. Shareholders ask 12%. Profit is ₹ 20 lakh, and projects need ₹ 32 lakh at the end of the year. There are no taxes and no issue costs.' },
      { title: 'Price at the end of the year', md: `Price = 100 × 1.12 − dividend. With a dividend of ₹ 8: **₹ ${F.mm.p1[0]}**. Without: **₹ ${F.mm.p1[1]}**.` },
      { title: 'Money to raise', md: 'With the dividend, 20 − 8 = ₹ 12 lakh is kept, so ₹ 20 lakh is short. Without it, ₹ 12 lakh is short.' },
      { title: 'New shares to issue', md: '₹ 20 lakh ÷ ₹ 104 = 19,231 shares with the dividend. ₹ 12 lakh ÷ ₹ 112 = 10,714 shares without it.' },
      { title: 'Worth of the old shares today', md: `With: (104 + 8) ÷ 1.12 = ₹ 100. Without: 112 ÷ 1.12 = ₹ 100. In all ₹ ${Math.round(worthToday(8) / 1_00_000)} lakh **either way**.` },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**What the models leave out**',
      '- **Walter and Gordon** assume that all projects are paid for out of kept profit, that the return on kept profit and the cost of equity never change, and that the company lives for ever. Gordon also needs a cost of equity above the rate of growth.',
      '- **Modigliani and Miller** assume that there are no taxes and no costs of issue or dealing, that everybody knows the same facts, and that the investment plans are fixed.',
      '',
      '**What a board weighs**',
      '- **Inside the company**: how steady the profit is, how much cash there is, which projects are waiting, and whether the owners fear for their control if new shares are issued later.',
      '- **Outside it**: company law, limits in loan agreements, what shareholders expect, their tax, and how easily the company can raise money.',
      '',
      '**What companies do in practice**',
      '- **Stable dividend per share.** Shareholders can count on it, and a rise is good news.',
      '- **Constant payout ratio.** The dividend swings with profit.',
      '- **Residual dividend.** Good projects come first, and what is left is paid out. This saves issue costs.',
      '- **Low regular dividend plus extra.** It suits companies with uneven profits.',
      '',
      `**Lintner** asked managers and found that they have a target payout, but move towards it slowly. New dividend = old dividend + speed × (target − old dividend). Take an old dividend of ₹ 8, earnings of ₹ 30, a target payout of 40% and a speed of 0.5. The target is ₹ 12, and the new dividend is 8 + 0.5 × 4 = **₹ ${F.lintner}**.`,
      '',
      '**Bonus issue and split**',
      'In a bonus issue of 1 for 4, a holder of 4 shares at ₹ 100 has 5 shares at ₹ 80. Reserves become share capital. In a split, a share of ₹ 10 becomes, say, five shares of ₹ 2. Capital and reserves stay as they were. Neither step makes anybody richer by itself. Both make the share easier to trade, and a bonus issue also tells investors that the board expects to keep up its dividends.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does the return on kept profit decide so much?**',
      'Profit belongs to the shareholders. If the company keeps ₹ 1, it invests that rupee for them. At 15% it earns more than the 12% they could get elsewhere, so they gain. At 9% they lose. The dividend itself is not good or bad. **What counts is who can use the money better.**',
      'Modigliani and Miller agree on this point. In their case the projects are carried out in any event, so the payout only decides where the money for them comes from.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Payout ratio and dividend yield', 'Payout = dividend ÷ earnings. Yield = dividend ÷ market price.', '₹ 8 on earnings of ₹ 20 and a price of ₹ 200: 40% and 4%.', 'Working out the yield on face value.'),
  card('c1', 'Record date and ex-dividend date', 'On the record date the company looks up its holders. From the ex-dividend date on, a buyer does not get the dividend.', 'Buy on the ex-date, and the seller gets the dividend.', 'Thinking that the payment date decides.'),
  card('c2', 'Out of what may a dividend be paid?', 'Profit after depreciation, undistributed past profits, or free reserves within limits. Old losses come off first.', 'Profit ₹ 10 lakh, old loss ₹ 4 lakh: ₹ 6 lakh is open.', 'Counting a revaluation gain.'),
  card('c2', 'Time limits for a declared dividend', 'Five days to a separate bank account, thirty days to the shareholders (December 2026).', 'Declared on 1 August: paid by 31 August.', 'Mixing up the two limits.'),
  card('c2', 'Dividend out of free reserves: three limits', 'Average rate of three years; one-tenth of capital and free reserves; 15% of capital must stay (December 2026).', 'The lowest of the three decides.', 'Checking only one of them.'),
  card('c3', 'Walter’s formula', '(Dividend + return ÷ cost of equity × kept part) ÷ cost of equity.', '(8 + 15 ÷ 12 × 12) ÷ 12% = ₹ 191.67.', 'Turning the two rates round.'),
  card('c3', 'Best payout by Walter', 'Nil if return is above cost of equity, full if below, any if equal.', '15% against 12%: pay nothing.', 'Looking for a middle way.'),
  card('c4', 'Gordon’s formula', 'Earnings × part paid out ÷ (cost of equity − part kept × return).', '20 × 40% ÷ (12% − 9%) = ₹ 266.67.', 'Working out growth from the part paid out.'),
  card('c4', 'Bird in the hand', 'Investors rate a sure dividend now above an unsure gain later, so low payouts raise the cost of equity.', 'Pay ₹ 8 now, or perhaps ₹ 16 in ten years?', 'Using it as a reason to keep more.'),
  card('c5', 'Price at the end of the year', 'Price today × (1 + cost of equity) − dividend.', '100 × 1.12 − 8 = ₹ 104.', 'Adding the dividend.'),
  card('c5', 'Assumptions of Modigliani and Miller on dividends', 'No taxes, no issue or dealing costs, the same facts for all, and fixed investment plans.', 'With an issue cost of 6%, keeping profit is cheaper.', 'Using the result where these costs are large.'),
  card('c5', 'New shares to issue', '(Investment − profit + total dividend) ÷ price at the end of the year.', '₹ 20 lakh ÷ ₹ 104 = 19,231 shares.', 'Dividing by the price of today.'),
  card('c6', 'Lintner’s model', 'Old dividend + speed × (target payout × earnings − old dividend).', '8 + 0.5 × (12 − 8) = ₹ 10.', 'Jumping to the target at once.'),
  card('c6', 'What does a board weigh before it sets a dividend?', 'Steady profit, cash, projects, control, the law, loan agreements, and what shareholders expect.', 'High profit but no cash: a low dividend.', 'Looking at profit alone.'),
  card('c6', 'Residual dividend', 'Profit − equity part of the projects.', 'Profit ₹ 50 lakh, projects ₹ 60 lakh, two-thirds equity: ₹ 10 lakh.', 'Paying for the projects wholly out of profit.'),
  card('c7', 'Price after a bonus issue', 'Old price × old shares ÷ all shares after the issue.', '1 for 4 at ₹ 100: 100 × 4 ÷ 5 = ₹ 80.', 'Taking a quarter off.'),
  card('c7', 'Bonus issue and split compared', 'A bonus moves reserves to capital, and face value stays. A split cuts face value, and capital stays.', '₹ 10 into five shares of ₹ 2 is a split.', 'Saying that a split uses reserves.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A company made a profit of ₹ 12 lakh this year, after depreciation. It has losses of ₹ 9 lakh from earlier years and no reserves. How much is open for a dividend?',
    conventions: ['Go by the Companies Act, 2013, position in December 2026.'],
    hints: ['What must be made good first?'],
    working: '12 − 9 = ₹ 3 lakh.',
    explanation: '₹ 3 lakh. Losses of earlier years are set off against the profit before any dividend.',
    choices: [
      ['₹ 12 lakh', 'Left out the old losses.', 'They must be set off before a dividend is declared.', 'key'],
      '₹ 3 lakh',
      ['Nothing at all', 'Took any old loss as a full bar.', 'What is left after the set-off may be paid out.'],
      ['₹ 21 lakh', 'Added the losses to the profit.', 'Losses take profit away.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'By Walter’s model a share is worth ₹ 100 at every payout, from nil to full. Earnings are ₹ 12 a share. What do you know about the company?',
    hints: ['When does the payout not matter in this model?'],
    working: 'The payout has no effect only if return = cost of equity. Then price = earnings ÷ cost, so the cost is 12 ÷ 100 = 12%.',
    explanation: 'It earns 12% on kept profit, and shareholders ask 12%. A kept rupee is then worth exactly a rupee.',
    choices: [
      ['It earns nothing on the profit that it keeps', 'Took “no effect” for “no return”.', 'Then each rupee kept would be lost, and the price would fall.', 'key'],
      ['It earns more than its shareholders ask for', 'Took the case of a growing company.', 'Then the price would rise with every rupee kept.'],
      'It earns 12%, just what its shareholders ask',
      ['It pays out half, as this is always the best', 'Looked for a middle way.', 'The model never prefers one half.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'By Modigliani and Miller, a company that pays a dividend must issue more new shares, and at a lower price, than one that pays none. Why do the old shareholders not lose by this?',
    hints: ['What do the old shareholders hold, and what have they received?'],
    working: 'With the dividend: ₹ 104 + ₹ 8. Without it: ₹ 112. The sums are the same.',
    explanation: 'The fall in the price equals the dividend that they have received. New holders pay a fair price, so nothing passes from the old to the new.',
    choices: [
      ['Because the new shares bring in more profit later on', 'Looked at the new projects.', 'The projects are the same with or without a dividend.', 'key'],
      'Because the cash received makes up for the lower price',
      ['Because the new shareholders do not get any dividends', 'Mixed up this dividend and later ones.', 'New holders share in all later dividends.'],
      ['Because the company buys the new shares back in time', 'Made up a step.', 'Nothing is bought back in the model.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'By Lintner’s model, a company with a target payout of 50% and a speed of 0.4 paid ₹ 6 last year. Earnings rise to ₹ 20 a share and stay there. What will the dividend do in the coming years?',
    hints: ['What is the target, and how much of the gap is closed each year?'],
    working: 'Target: ₹ 10. First year: 6 + 0.4 × 4 = ₹ 7.60. Second year: 7.60 + 0.4 × 2.40 = ₹ 8.56. And so on.',
    explanation: 'It climbs to ₹ 7.60, then to ₹ 8.56, and comes nearer to ₹ 10 each year by smaller and smaller steps.',
    choices: [
      ['It jumps to ₹ 10 in the first year and stays', 'Took the speed as 1.', 'With 0.4, four-tenths of the gap are closed in a year.', 'key'],
      ['It climbs by ₹ 1.60 a year without any end', 'Repeated the first step.', 'The gap gets smaller, and so do the steps.'],
      ['It stays at ₹ 6, as dividends are kept stable', 'Took slow for never.', 'Dividends do follow profits, only with a delay.'],
      'It nears ₹ 10 by steps that get ever smaller',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A company pays ₹ 6 a share on 5 lakh shares. After a bonus issue of 1 for 2 it goes on paying ₹ 6 a share. What does this mean for the yearly cash paid out?',
    hints: ['How many shares get the ₹ 6 now?'],
    working: 'Before: 5 lakh × ₹ 6 = ₹ 30 lakh. After: 7.5 lakh × ₹ 6 = ₹ 45 lakh.',
    explanation: 'It goes up from ₹ 30 lakh to ₹ 45 lakh, by one half. That is why a bonus issue is read as a sign of trust in future profits.',
    choices: [
      ['It stays at ₹ 30 lakh, as no new money came in', 'Mixed up the bonus issue and the dividend.', 'The bonus costs no cash, but each new share now gets a dividend.', 'key'],
      ['It falls to ₹ 20 lakh, as the shares are cheaper', 'Turned the ratio round.', 'The dividend per share is the same, and there are more shares.'],
      'It rises to ₹ 45 lakh, as there are more shares',
      ['It rises to ₹ 60 lakh, as the shares have doubled', 'Took 1 for 2 as a doubling.', 'One new share for two old ones adds one half.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: pay out or keep?'),
  cardsLevel(T, 2, 'Cards: models, limits and policies'),
  questionLevel(T, 3, 'recognition', 'Terms, law and policies', 10, 0.8, {
    templateIds: ['F31.match-terms', 'F31.true-statements-on-the-law', 'F31.which-dividend-policy'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, {
    templateIds: ['F31.dividend-yield', 'F31.price-by-walter', 'F31.price-after-a-bonus-issue'],
  }),
  questionLevel(T, 5, 'guided', 'Walter and Gordon', 8, 0.7, {
    templateIds: ['F31.best-payout-by-walter', 'F31.price-by-gordon', 'F31.three-statements-on-the-theories'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Policies, bonus shares and splits', 10, 0.7, {
    templateIds: ['F31.dividend-by-lintner', 'F31.residual-dividend', 'F31.reserves-after-a-bonus-issue', 'F31.tf-bonus-and-split'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 7, 'medium', 'Modigliani and Miller step by step', 8, 0.7, {
    templateIds: ['F31.price-at-the-end-of-the-year', 'F31.money-to-raise-by-new-shares', 'F31.new-shares-to-issue'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Dividend', definition: 'The part of the profit that a company pays to its shareholders.' },
  { term: 'Payout ratio', definition: 'Dividend as a part of earnings.' },
  { term: 'Retention ratio', definition: 'The part of earnings that the company keeps; one less the payout ratio.' },
  { term: 'Dividend yield', definition: 'Dividend per share as a part of the market price.' },
  { term: 'Interim dividend', definition: 'A dividend that the board declares between two yearly meetings.' },
  { term: 'Free reserves', definition: 'Reserves that may be used for dividends; paper gains and securities premium are not among them.' },
  { term: 'Residual dividend', definition: 'What is left of the profit once all good projects have been paid for.' },
  { term: 'Bird in the hand', definition: 'The idea that investors rate a sure dividend now above an unsure gain later.' },
  { term: 'Speed of adjustment', definition: 'In Lintner’s model, the part of the gap to the target that is closed in a year.' },
  { term: 'Bonus shares', definition: 'Free shares given to holders in proportion, out of reserves.' },
  { term: 'Share split', definition: 'Cutting each share into several shares of a smaller face value.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M7',
    unitTitle: 'Financing decision of a firm',
    title: 'Dividend decisions and theories',
    summary:
      'Whether to pay out profit or keep it: the models of Walter, Gordon and Modigliani–Miller with new shares to issue, Lintner’s slow steps, policies in practice, bonus issues and splits, and the limits set by company law.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
