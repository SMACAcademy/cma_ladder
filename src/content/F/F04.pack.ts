/** F04 Reserve Bank, banks, NBFCs, insurers and pension funds: the topic pack, a theory topic. */
import { toDecimals } from '@/engine/math/round';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F04';

const concepts: Concept[] = [
  { id: 'c1', title: 'Between savers and borrowers', oneLiner: 'An intermediary matches size, time and risk, and lives on the margin.', links: ['c4', 'c5'] },
  { id: 'c2', title: 'How the RBI steers money', oneLiner: 'A repo rate in the middle, a floor and a ceiling around it, and ratios for all banks.', links: ['c3', 'c4'] },
  { id: 'c3', title: 'The Reserve Bank at work', oneLiner: 'Rates, notes, public debt, supervision, payments and stability, each with its own body.', links: ['c2', 'c8'] },
  { id: 'c4', title: 'Banks and their products', oneLiner: 'Deposits, credit in several forms, services, and insurance of deposits up to a limit.', links: ['c1', 'c5'] },
  { id: 'c5', title: 'NBFCs', oneLiner: 'They lend like banks, but take no demand deposits and issue no cheques.', links: ['c4', 'c8'] },
  { id: 'c6', title: 'Insurers', oneLiner: 'Many pay a little, so that a few can be paid a lot.', links: ['c7', 'c8'] },
  { id: 'c7', title: 'Pension funds', oneLiner: 'Either the pension is promised, or only the payments in.', links: ['c6', 'c8'] },
  { id: 'c8', title: 'Who watches whom', oneLiner: 'RBI for banks and NBFCs, SEBI for securities, IRDAI for insurance, PFRDA for the NPS.', links: ['c3', 'c5'] },
];

// ---------------------------------------------------------------- the worked example

/** A bank with four hundred savers and one mill. */
export const BANK = { taken: 50_000_000, pays: 7, share: 80, earns: 12, costs: 700_000 };
export const LENT = (BANK.taken * BANK.share) / 100;
export const EARNED = (LENT * BANK.earns) / 100;
export const PAID = (BANK.taken * BANK.pays) / 100;
export const KEPT = EARNED - PAID - BANK.costs;
/** ₹ 100 crore for one night at 6.25%, a year of 365 days. */
export const NIGHT = Math.round((1_000_000_000 * 6.25) / 36_500);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Suppose the repo rate is 6%, the floor of the band 5.75% and the ceiling 6.25%. Overnight loans between banks are at 6.2%. Is money plentiful or short?',
    hints: ['Which end of the band is the rate close to?'],
    working: 'The rate of 6.2% is close to the ceiling of 6.25%. Banks bid high because many need money.',
    explanation: 'Money is short: the rate stands close to the ceiling of the band.',
    choices: [
      ['Plentiful, as the rate is above the repo rate', 'Read a high price as a sign of plenty.', 'A price rises when many want a thing and few have it.', 'key'],
      'Short, as the rate is close to the ceiling',
      ['Plentiful, as the rate is inside the band', 'Looked only at whether the band holds.', 'Where in the band the rate stands tells about money.'],
      ['Neither, as the repo rate alone decides', 'Took the repo rate for the market rate.', 'Banks agree on their own rate, within the band.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Total assets of a company are ₹ 220 crore, of which ₹ 20 crore are intangible. Financial assets are ₹ 104 crore. Financial income is 58% of gross income. Is it an NBFC by the two tests?',
    hints: ['Take the intangible assets off the total first.'],
    working: '104 ÷ (220 − 20) = 52%. Financial income is 58%. Both are above 50%.',
    explanation: 'Yes. The share of assets is 52% and the share of income 58%, and both must be above 50%.',
    choices: [
      ['No, as 104 ÷ 220 is only 47%', 'Left the intangible assets in the total.', 'The share is taken of total assets less intangible assets.', 'key'],
      ['Yes, as one test above 50% is enough', 'Asked for one test only.', 'Both have to be met. Here both are.'],
      ['No, as the two shares are not the same', 'Invented a condition.', 'They need not be equal.'],
      'Yes, as the shares are 52% and 58%',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      'Savers have small sums for a short time. Firms want large sums for a long time. An **intermediary** stands between them and changes three things:',
      '- **Size:** many small deposits become one large loan.',
      '- **Time:** money that may be withdrawn soon is lent for years.',
      '- **Risk:** one bad loan is spread over many.',
      '',
      'The saver has a claim on the **bank**, not on the borrower. If a company sells shares or bonds straight to savers, this is **direct finance**.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: what is left of a margin',
    md: [
      `A bank takes deposits of ${r(BANK.taken)} at ${BANK.pays}%. It lends ${BANK.share}% of them at ${BANK.earns}%. The rest is kept ready and, to keep the example simple, earns nothing. Running costs are ${r(BANK.costs)} a year.`,
      '',
      `Interest earned: ${r(LENT)} × ${BANK.earns}% = ${r(EARNED)}`,
      `Interest paid: ${r(BANK.taken)} × ${BANK.pays}% = ${r(PAID)}`,
      `Left: ${r(EARNED)} − ${r(PAID)} − ${r(BANK.costs)} = **${r(KEPT)}**`,
      '',
      `The rates differ by 5%, but only ${r(KEPT)} is left on ${r(BANK.taken)}, which is ${toDecimals((KEPT / BANK.taken) * 100, 1)}%. A few bad loans would eat it up. This is why banks check borrowers with care.`,
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**How the Reserve Bank of India (RBI) steers money.** Think of a band for overnight rates:',
      '- **Repo rate:** the middle. The RBI lends to banks for a short time against securities.',
      '- **Standing deposit facility (SDF):** the floor. Banks leave spare cash with the RBI and get no security for it.',
      '- **Marginal standing facility (MSF):** the ceiling. Banks may borrow overnight on their own wish, at a higher rate.',
      `Example: one night on ₹ 100 crore at 6.25% costs ${r(NIGHT)} (365 days).`,
      '',
      'Besides, there are rules and trades. The **cash reserve ratio (CRR)** is cash kept with the RBI. The **statutory liquidity ratio (SLR)** is safe assets that a bank holds itself. In **open market operations** the RBI buys or sells Government securities for good.',
      '',
      '**Other work of the RBI:** it issues notes, manages the debt of the Governments, looks after foreign exchange, supervises banks and NBFCs, authorises payment systems and watches the stability of the whole system. Since May 2025 a **Payments Regulatory Board** oversees payment systems.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Bank or NBFC?',
      head: ['Point', 'Bank', 'NBFC'],
      rows: [
        ['Main law', 'Banking Regulation Act, 1949', 'Reserve Bank of India Act, 1934'],
        ['Demand deposits', 'Yes', 'No'],
        ['Fixed deposits from the public', 'Yes', 'Only with a certificate that allows them'],
        ['Cheques drawn on itself', 'Yes', 'No'],
        ['Deposit insurance', 'Yes, up to a limit', 'No'],
        ['Gives loans', 'Yes, but a payments bank may not', 'Yes, most of them'],
        ['Regulator', 'RBI', 'RBI, unless exempt'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Kinds of NBFC.** Most are **investment and credit companies**, which lend or hold securities. Others keep to one field: **microfinance institutions** give small loans without security to poorer households, **factors** buy trade debts, **housing** and **infrastructure finance companies** lend for homes and for roads or power, and **core investment companies** hold shares of their own group. **Account aggregators** and **peer-to-peer platforms** do not lend at all: the first pass on data, the second bring lender and borrower together.',
      '',
      '**When is a company an NBFC?** When finance is its principal business. Two shares must both be **more than 50%**: financial assets of total assets less intangible assets, and income from them of gross income.',
      '**Layers.** The stricter rules are for those that could do more harm. Position in December 2026: without public deposits, a company below ₹ 1,000 crore of assets is in the **base** layer, and from ₹ 1,000 crore in the **middle** layer. Deposit takers are in the middle layer at least. Very large ones, from ₹ 1,00,000 crore and named by the RBI, are in the **upper** layer. A **top** layer is there for special danger and should stay empty.',
      '',
      '**Deposit insurance.** The limit is ₹ 5,00,000 for one depositor in one bank, interest included (December 2026). All accounts in the same name and right in that bank are added up.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Insurers** collect premiums from many and pay for the losses of a few. In **life** insurance the sum is known in advance. In **general** insurance, such as fire or motor, the loss is measured after the event. Premiums come first and claims later, so insurers have large sums to invest. Two dangers: mostly bad risks join (**adverse selection**), or people take less care once insured (**moral hazard**).',
      '',
      '**Pension funds** come in two main forms:',
      '- **Defined benefit:** a formula fixes the pension. The sponsor bears the risk.',
      '- **Defined contribution:** only the payments in are fixed. The member bears the risk. The National Pension System is mainly of this kind.',
      'In a **pay-as-you-go** system there is no fund: workers of today pay the pensioners of today.',
      '',
      '**Regulators:** RBI for banks, NBFCs and payments; SEBI for securities; IRDAI for insurance; PFRDA for the National Pension System.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does the band hold?**',
      'No bank lends to another for less than the floor, as the RBI pays that much without risk.',
      'No bank pays another more than the ceiling, as the RBI lends at that rate against securities.',
      'So overnight rates mostly stay between the two. They may slip out for a while if a bank has no securities left, or if a lender cannot use the deposit window.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Three things that an intermediary changes', 'Size, time and risk.', 'Many deposits of ₹ 5,000 become one loan of ₹ 20 lakh for five years.', 'Thinking that the saver lends to the borrower.'),
  card('c1', 'Direct finance', 'The saver has a claim on the firm itself.', 'Buying a bond of a power company.', 'Calling it indirect because a merchant banker helped with the issue.'),
  card('c1', 'Margin of a lender', 'Interest earned − interest paid − costs − bad loans.', '12% on four fifths of the money against 7% on all of it.', 'Taking the difference of the two rates as profit.'),
  card('c2', 'The band for overnight rates', 'Floor: SDF. Middle: repo rate. Ceiling: MSF.', 'Suppose 5.75%, 6% and 6.25%.', 'Placing the MSF below the repo rate.'),
  card('c2', 'CRR and SLR', 'CRR: cash with the RBI. SLR: safe assets that the bank holds itself.', 'A Government bond counts for the SLR.', 'Exchanging the two.'),
  card('c2', 'Repo or open market sale?', 'A repo is undone after some days. An open market trade is for good.', 'Seven days, or for ever.', 'Taking both for the same because both use Government securities.'),
  card('c3', 'Who sets target and rate?', 'The Central Government sets the inflation target, in consultation with the RBI. The Monetary Policy Committee sets the repo rate.', 'A target in percent a year; a vote on the rate.', 'Letting the committee choose its own target.'),
  card('c3', 'Ways and means advance', 'A short loan of the RBI to a Government between receipts and payments.', 'Salaries are due on the 1st and taxes come on the 15th.', 'Taking it for a source of long-term funds.'),
  card('c4', 'Cash credit, overdraft, term loan', 'Cash credit: against stock and debts. Overdraft: on a current account. Term loan: a fixed sum for years.', 'Interest on cash credit runs on what is drawn.', 'Charging interest on the whole limit.'),
  card('c4', 'Deposit insurance', 'One limit for each depositor in each bank, interest included.', '₹ 5,00,000 in December 2026. Two banks: two limits.', 'Applying the limit to each account.'),
  card('c4', 'Payments bank and small finance bank', 'A payments bank may not lend. A small finance bank lends mainly to small borrowers.', 'Bills paid by phone; a loan for a tea stall.', 'Taking both for NBFCs. Both are banks.'),
  card('c5', 'Three things an NBFC cannot offer', 'Demand deposits, cheques drawn on itself, deposit insurance.', 'No savings account with an NBFC.', 'Thinking that registration is a guarantee.'),
  card('c5', 'The two tests for an NBFC', 'Financial assets above 50% of total assets less intangibles, and financial income above 50% of gross income.', '52% and 58%: yes. 70% and 30%: no.', 'Asking for only one of them.'),
  card('c6', 'Life and general insurance', 'Life: the sum is agreed. General: the loss is measured.', '₹ 20 lakh on death; ₹ 3 lakh of fire damage.', 'Paying the full sum insured for a small fire.'),
  card('c6', 'Adverse selection and moral hazard', 'Bad risks join; the insured take less care.', 'Before the contract, and after it.', 'Exchanging the two.'),
  card('c7', 'Defined benefit or defined contribution?', 'Is the pension promised, or only the payment in?', 'Half of the last pay; 10% of pay each month.', 'Forgetting who bears the risk of the investments.'),
  card('c8', 'Four regulators', 'RBI, SEBI, IRDAI, PFRDA.', 'A mutual fund: SEBI. A housing finance company: RBI.', 'Sending every finance company to SEBI.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Vimala has a cash credit limit of ₹ 10,00,000 at 12% a year. ₹ 4,00,000 is drawn for three months and nothing afterwards. How much interest is due for these three months?',
    hints: ['On what does interest run in a cash credit?'],
    working: '₹ 4,00,000 × 12% × 3/12 = ₹ 12,000.',
    explanation: 'Interest runs on the sum drawn, for the time it is drawn: ₹ 12,000.',
    choices: [
      ['₹ 30,000, on the whole limit', 'Charged the limit in place of the sum drawn.', 'A limit is only a right to draw. (Some banks charge a small fee for the part not used.)', 'key'],
      ['₹ 48,000, for a whole year', 'Left out the time.', 'The money was drawn for three months.'],
      '₹ 12,000, on the sum drawn',
      ['₹ 18,000, on the part not drawn', 'Charged the wrong part.', 'The ₹ 6,00,000 not drawn is no loan.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'The RBI wants to take ₹ 50,000 crore out of the banking system for many months without changing the repo rate. Which step fits best?',
    hints: ['Which of the steps takes money out, and for how long?'],
    working: 'An outright sale of securities takes money out for good. A repo puts money in. A lower CRR sets money free. The SDF takes money in for one night at a time.',
    explanation: 'An outright sale of Government securities takes the money out for long and leaves the repo rate as it is.',
    choices: [
      ['Cut the cash reserve ratio', 'Moved money in the wrong direction.', 'A lower ratio leaves more money with the banks.', 'key'],
      ['Lend by repo for seven days', 'Added money.', 'A repo puts money into the system.'],
      ['Lower the ceiling of the band', 'Changed a price and not the amount.', 'Cheaper emergency loans take no money out.'],
      'Sell Government securities outright',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'easy',
    text: 'People live longer than was expected when a plan was drawn up. In which plan does the sponsor have to find more money?',
    hints: ['Who has promised what?'],
    working: 'In a defined benefit plan the pension is promised for life. A longer life means more payments, and the sponsor owes them.',
    explanation: 'In the defined benefit plan, as the promise runs for as long as the pensioner lives.',
    choices: [
      'In a defined benefit plan',
      ['In a defined contribution plan', 'Exchanged the two plans.', 'Here the sponsor owes only the payments in.', 'key'],
      ['In both of them alike', 'Overlooked the difference between the promises.', 'Only one of them promises a pension.'],
      ['In neither of them', 'Took the time of payment as fixed.', 'A promise for life costs more if life is longer.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'An insurer has 1,000 policies on houses. Would 1,00,000 similar houses in many States make its losses easier to foresee?',
    hints: ['Think of tossing a coin ten times, and ten thousand times.'],
    working: 'With many separate risks the share of houses that burn stays close to its long-run average.',
    explanation: 'Yes. Large numbers of separate risks bring the yearly share of losses close to the average.',
    choices: [
      ['No, as more houses mean more fires', 'Looked at the number of fires.', 'There are more fires, but their share can be foreseen better.', 'key'],
      ['No, as each fire is a matter of chance', 'Looked at one house alone.', 'One fire is chance. The share in a large group is steady.'],
      'Yes, as the share of losses becomes steady',
      ['Yes, as large groups have no losses', 'Expected losses to vanish.', 'Losses go on. They can only be foreseen better.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'One group owns a bank, a mutual fund, a general insurer and a manager of money of the National Pension System. How many of the four regulators RBI, SEBI, IRDAI and PFRDA have to do with it?',
    hints: ['Go through the four businesses one by one.'],
    working: 'Bank: RBI. Mutual fund: SEBI. Insurer: IRDAI. Pension fund: PFRDA.',
    explanation: 'All four. Regulation follows the business, and not the owner.',
    choices: [
      ['One, the RBI, as a bank leads the group', 'Let the bank decide for all.', 'Each business has the regulator of its own field.', 'key'],
      ['Two, the RBI and SEBI', 'Left out insurance and pensions.', 'Both have regulators of their own.'],
      'Four, as each business has its own',
      ['Three, as pensions come under IRDAI', 'Gave pensions to the insurance regulator.', 'The National Pension System is under PFRDA.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: the great houses of finance'),
  cardsLevel(T, 2, 'Cards: RBI, banks, NBFCs, insurers, pensions'),
  questionLevel(T, 3, 'recognition', 'Who does what, and who watches?', 10, 0.8, {
    templateIds: ['F04.who-is-the-regulator', 'F04.match-reserve-bank-and-its-bodies', 'F04.which-pension-plan', 'F04.true-of-nbfcs', 'F04.match-regulator-and-aim'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 8, 0.7, { templateIds: ['F04.what-a-lender-keeps', 'F04.premium-from-shared-losses', 'F04.pension-tied-to-last-pay'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'The band and the ratios', 8, 0.7, {
    templateIds: ['F04.which-tool-of-the-reserve-bank', 'F04.a-few-nights-at-the-standing-facility', 'F04.true-of-the-reserve-bank-at-work', 'F04.what-follows-in-the-money-system'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Banks and NBFCs', 8, 0.7, { templateIds: ['F04.three-statements-on-banks', 'F04.is-it-an-nbfc-by-the-two-tests', 'F04.which-layer-of-nbfcs', 'F04.match-kind-of-nbfc', 'F04.bank-or-nbfc-in-practice'] }),
  questionLevel(T, 7, 'medium', 'Insurers and pension funds', 8, 0.7, { templateIds: ['F04.three-statements-on-insurers', 'F04.cases-of-insurance', 'F04.cases-of-pensions', 'F04.pension-from-a-saved-fund'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Financial intermediary', definition: 'An institution that takes money from savers and passes it on to users in another size, time and risk.' },
  { term: 'Repo rate', definition: 'The rate at which the Reserve Bank lends to banks for a short time against securities.' },
  { term: 'Standing deposit facility', definition: 'The window where banks leave spare cash with the Reserve Bank without getting securities; SDF for short.' },
  { term: 'Marginal standing facility', definition: 'The window where banks borrow overnight above the repo rate; MSF for short.' },
  { term: 'Cash reserve ratio', definition: 'The share of deposits and like dues that a bank keeps as cash with the Reserve Bank.' },
  { term: 'Statutory liquidity ratio', definition: 'The share of deposits and like dues that a bank holds itself in safe, liquid assets.' },
  { term: 'NBFC', definition: 'A non-banking financial company: a company with finance as its main business that is not a bank.' },
  { term: 'Cash credit', definition: 'A bank limit against stock and book debts, with interest on what is drawn.' },
  { term: 'Reinsurance', definition: 'Insurance that an insurer buys for a part of the risks it has taken.' },
  { term: 'Solvency margin', definition: 'The amount by which the assets of an insurer have to be above its liabilities.' },
  { term: 'Annuity', definition: 'An income, mostly for life, bought from an insurer.' },
  { term: 'Defined contribution plan', definition: 'A pension plan in which only the payments in are fixed.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M2',
    unitTitle: 'Institutions and instruments in financial markets',
    title: 'Reserve Bank, banks, NBFCs, insurers and pension funds',
    summary:
      'What stands between savers and borrowers: how the Reserve Bank steers money, what banks and NBFCs may do, how insurers share losses, how pension plans differ, and which regulator watches whom.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
