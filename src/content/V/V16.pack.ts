/**
 * V16 Securitisation: the topic pack. What it is and why lenders do it, the parties, the path of a deal, classes and losses,
 * protections, kinds of certificates, early repayment, and the RBI’s rules in force in December 2026.
 */
import { fill, poolFlows } from '@/engine/investment/securitisation';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { dealPicture } from './V16.drawing';

const T = 'V16';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'What securitisation is, and why', oneLiner: 'Loans are sold as a pool and turned into certificates for investors.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Who takes part', oneLiner: 'Lender, trust, servicer, trustee, rating agency, investors, and the borrowers.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'From loans to certificates', oneLiner: 'True sale to a trust that stands even if the lender falls.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Classes, payments and losses', oneLiner: 'The senior class is paid first. The junior class loses first.', links: ['c5'] },
  { id: 'c5', title: 'Credit enhancement', oneLiner: 'Cushions inside the deal, and promises from outside.', links: ['c4'] },
  { id: 'c6', title: 'Kinds of certificates', oneLiner: 'Pass-through, pay-through, interest only, principal only, and names by the pool.', links: ['c7'] },
  { id: 'c7', title: 'Early repayment', oneLiner: 'Falling rates bring money back when nobody wants it.', links: ['c6'] },
  { id: 'c8', title: 'The RBI’s rules', oneLiner: 'Sound loans only, held for some months, and a part of the risk kept.', links: ['c3', 'c5'] },
];

/** The lesson's deal, in crores of rupees. */
export const [A, B, C] = [160, 24, 16];
const POOL = A + B + C;
export const YEAR = { interest: POOL * 0.12, fee: POOL * 0.005, a: A * 0.08, b: B * 0.1 };
export const LEFT = YEAR.interest - YEAR.fee - YEAR.a - YEAR.b;
const [SPREAD, RESERVE] = [14, 4];
/** Losses of the spread, the reserve, and classes C, B and A. */
export const small = fill(10, [SPREAD, RESERVE, C, B, A]);
export const large = fill(44, [SPREAD, RESERVE, C, B, A]);
export const FLOWS = poolFlows(100, 10, 4, [0.4]);
const crore = (x: number) => `₹ ${x} crore`;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Take the deal of Sarus Auto Credit once more. A deep crisis comes, and ₹ 62 crore are lost over the life of the pool. Spread and reserve are the same as before. How much does class A lose?',
    hints: ['Take off one cushion after the other.'],
    working: '62 − 14 − 4 − 16 − 24 = 4.',
    explanation: '₹ 4 crore, or 2.5% of its ₹ 160 crore. The four cushions in front of it took ₹ 58 crore. Class A is safe, but not safe against everything.',
    choices: [
      ['Nothing', 'Took the senior class for untouchable.', 'All cushions together are ₹ 58 crore, and more is lost here.', 'key'],
      '₹ 4 crore',
      ['₹ 22 crore', 'Left out spread and reserve.', 'They take the first ₹ 18 crore.'],
      ['₹ 49.6 crore', 'Shared the loss by size.', 'Class A bears only what is left after all others.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'The car loans of Sarus Auto Credit run for 60 months, and the pool has a book value of ₹ 200 crore. The RBI’s rules for finance companies are the same as for banks on this point. How much risk must it keep at least, and how long must it have held the loans before the sale?',
    hints: ['Both figures depend on whether the loans run for more than two years.'],
    working: '10% × 200 = 20. Loans of more than two years: 6 months.',
    explanation: '₹ 20 crore and 6 months. Class C of ₹ 16 crore alone is not enough. The lender has to add ₹ 4 crore, for example a cash reserve out of its own money or a part of the other classes.',
    choices: [
      ['₹ 10 crore and 3 months', 'Took the figures for short loans.', '5% and 3 months hold for loans of up to 24 months.', 'key'],
      ['₹ 10 crore and 6 months', 'Took the share for home loans.', '5% is enough for home loans. These are car loans.'],
      ['₹ 40 crore and 6 months', 'Took the upper limit.', '20% is the most that the lender may hold in the deal, not the least.'],
      '₹ 20 crore and 6 months',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**From loans to certificates**',
      'A lender has given thousands of car loans. The money will come back over five years, but it wants to lend again today. In a **securitisation** it sells the loans as a pool to a trust, a **special purpose entity**. The trust pays with money from investors and gives them **certificates**. These are paid out of what the borrowers pay, and out of nothing else.',
      '',
      '**The lender gains** cash before the loans run out, a new source of money, less risk and so less need of capital, and a smaller gap between long loans and short deposits. **Investors gain** a share in loans that they could not make themselves, with a choice between safety and return.',
      '',
      '**The other side:** rating, trust and contracts are dear for a small pool. Much has to be disclosed. A borrower in trouble finds it harder to get new terms. And investors like good loans, so the weaker ones stay with the lender.',
    ].join('\n'),
  },
  { type: 'diagram', svg: dealPicture([crore(A), crore(B), crore(C)]), alt: `The lender sells loans to a trust and gets the price. Borrowers pay instalments to the trust. The trust pays class A of ${crore(A)} first, then class B of ${crore(B)}, and class C of ${crore(C)} last. Losses hit class C first.` },
  {
    type: 'steps',
    title: 'The path of a deal',
    steps: [
      { title: 'Choose and sell', md: 'The **originator** chooses the loans and sells them for good, a **true sale**. If it fails later, its creditors cannot reach the pool. The trust is **bankruptcy remote**.' },
      { title: 'Cut and grade', md: 'The **arranger** plans classes: senior, mezzanine, junior. A **rating agency** judges each one by the expected losses and by the cushions in front of it.' },
      { title: 'Collect', md: 'A **servicer**, often the lender itself, collects from the **obligors** for a fee. An escrow account keeps this money apart from its own.' },
      { title: 'Pay out', md: 'Interest and principal go to the classes in the agreed order: by rank (**sequential**) or in proportion (**pro rata**). A **trustee** watches over this for the investors.' },
      { title: 'Bear losses', md: 'Losses go the other way: junior first, senior last.' },
      { title: 'Close', md: 'When only a small rest is left, the lender may buy it back by a **clean-up call**. What remains in the trust goes to whoever holds the last claim.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: ₹ 200 crore of car loans',
    md: [
      `**Sarus Auto Credit** sells loans of ${crore(POOL)} that bear 12% a year. Class A gets 8% and class B 10%. Class C gets what is left. The servicer takes 0.5% of the pool.`,
      '',
      `**First year, before losses:** 24 − 1 − 12.8 − 2.4 = **₹ ${LEFT.toLocaleString('en-IN')} crore** is left over. This is the **excess spread**.`,
      '',
      `Say ₹ ${SPREAD} crore of it can be used for losses over the life of the pool, and ₹ ${RESERVE} crore lie in a **cash reserve**. The table shows who bears a loss of ₹ 10 crore, and one of ₹ 44 crore.`,
      '',
      'With ₹ 44 crore, class C loses all its money and class B ₹ 10 crore of its 24. Class A is still paid in full.',
      '',
      '**Order of payment.** Say borrowers pay back ₹ 50 crore in the first year. Paid by rank, class A falls to ₹ 110 crore, and classes B and C make up 40 of the 150 crore that are left: 26.7% and no longer 20%. Paid in proportion, class A would stand at ₹ 120 crore, and the share would stay at 20%.',
    ].join('\n'),
    table: {
      head: ['Who bears it (₹ crore)', 'Size', 'Loss of 10', 'Loss of 44'],
      rows: (['Excess spread', 'Cash reserve', 'Class C, junior', 'Class B, mezzanine', 'Class A, senior'] as const).map((n, i) => [n, String([SPREAD, RESERVE, C, B, A][i]), String(small[i]), String(large[i])]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Credit enhancement**',
      'Inside the deal: lower classes (**subordination**), a pool larger than the certificates (**over-collateralisation**), excess spread, a cash reserve. From outside: a guarantee of a bank or an insurer. A **liquidity facility** only bridges late payments.',
      '',
      '**Kinds of certificates**',
      '- **Pass-through:** one kind of holder, and all payments are handed on as they come. The holders bear the risk of early repayment.',
      '- **Pay-through:** debt of the trust in several classes with their own dates. The trust invests what comes too early.',
      '- **Interest only (IO) and principal only (PO):** the two streams are stripped apart. When market rates fall, borrowers repay early. IO loses, as interest stops. PO gains, as its money comes sooner.',
      '- **Preferred stock certificates:** issued by a subsidiary that buys the receivables of its parent. **Asset-backed commercial paper:** short paper that is renewed.',
      '- **By the pool:** mortgage-backed (MBS) for loans on buildings, asset-backed (ABS) for other loans and dues. Collateralised debt obligations (CDO) stand on company debt: loans (CLO) or bonds (CBO).',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Rules in India, as they stand in December 2026**',
      'The RBI’s directions of 28 November 2025 cover banks (but not regional rural banks), public institutions such as NABARD and SIDBI, and finance companies.',
      '- **What:** standard loans only. Not allowed: a second securitisation, synthetic deals, revolving credit such as card dues, loans repaid in one sum, loans with less than 365 days left, and short paper renewed against long loans. Some crop loans and trade bills are excepted.',
      '- **Held first:** 3 months for loans of up to two years, 6 months for longer ones. As a rule, the time runs from the day on which the security is registered, and without security from the first repayment.',
      '- **Risk kept:** 5% of the book value for loans of up to 24 months and for home loans, 10% for longer loans. The lender must bear it itself and may not sell or cover it. Excess spread, extra loans in the pool and a guarantee of a third party do not count. In all, the lender may hold at most 20% of the deal.',
      '- **Sale:** cash in full at the transfer. The trust does not bear the lender’s name. A profit expected from later interest is not booked before it is received.',
      '- **Investors:** at least ₹ 1 crore each. Offers to 50 or more must be listed under SEBI’s regulations.',
      '',
      'Loans in default take another road: they are sold to **asset reconstruction companies**, which issue security receipts. Older books speak of securitising bad loans and of booking all profit at once. This does not fit the present rules.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why must the lender keep a part of the risk?**',
      'Before 2008, lenders in some countries sold nearly all their home loans at once. They earned by the number of loans and not by their quality, so they lent to people who could not pay. Pools of such loans were pooled again, until nobody knew what was inside.',
      '',
      'Whoever keeps the first loss looks at each borrower. This is the reason for the share that must be kept, for the months of holding, and for the ban on pools of pools.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Securitisation', 'Loans are sold as a pool to a trust, which issues certificates paid out of the pool.', 'Car loans of ₹ 200 crore.', 'Taking secured bonds of a company for it.'),
  card('c1', 'Gains of the lender', 'Cash now, a new source of money, less risk and capital, a smaller gap between long loans and short deposits.', 'New loans before the old ones run out.', 'Forgetting the costs of rating and trust.'),
  card('c1', 'Smallest pool that pays', 'One-time costs ÷ years ÷ yearly saving in per cent of the pool.', '0.45 crore ÷ 0.2% = 225 crore.', 'Leaving out yearly fees.'),
  card('c2', 'Originator', 'The lender who made the loans and sells them.', 'Sarus Auto Credit.', 'Mixing it up with the trust.'),
  card('c2', 'Special purpose entity', 'Trust or company that only holds the pool and issues the certificates.', 'No staff, no other business.', 'Thinking that it lends to the borrowers.'),
  card('c2', 'Servicer and trustee', 'The servicer collects for a fee. The trustee guards the rights of the investors.', 'Fee of 0.5% of the pool.', 'Exchanging the two.'),
  card('c2', 'Obligor', 'A borrower whose loan is in the pool.', 'A driver with a car loan.', 'Taking the lender for it.'),
  card('c3', 'True sale', 'A sale that keeps the pool out of reach of the lender’s creditors.', 'The lender fails, and the trust goes on.', 'Pledging the loans instead.'),
  card('c3', 'Clean-up call', 'Right of the lender to buy back the small rest of a pool.', 'When a tenth or less is left.', 'Using it to cover losses.'),
  card('c4', 'Payment by rank', 'All principal goes to class A until it is paid in full, then to B, then to C.', '50 crore: class A falls from 160 to 110.', 'Sharing it by size.'),
  card('c4', 'Order of losses', 'Junior, mezzanine, senior: the reverse of the order of payment.', '26 crore: C bears 16, B 10, A nothing.', 'Starting with the largest class.'),
  card('c5', 'Excess spread', 'Interest of the pool − interest of the certificates − fees.', '24 − 1 − 12.8 − 2.4 = 7.8 crore.', 'Forgetting the servicer.'),
  card('c5', 'Enhancement inside the deal', 'Lower classes, over-collateralisation, excess spread, cash reserve.', 'Loans of 108 behind certificates of 100.', 'Counting a bank’s guarantee here.'),
  card('c5', 'Cushion for the top grade', 'Expected loss × multiple asked by the agency − other protection.', '5% × 50% × 4 − 2% = 8%.', 'Taking each failed loan for a full loss.'),
  card('c6', 'Pass-through and pay-through', 'Pass-through: payments handed on as they come. Pay-through: classes with their own dates.', 'One kind of holder, or several.', 'Expecting fixed dates from a pass-through.'),
  card('c6', 'ABS, MBS, CLO, CBO', 'Backed by car, card or similar loans, by loans on buildings, by company loans, by company bonds.', 'Loans on flats: MBS.', 'Taking CBO for loans.'),
  card('c7', 'IO and PO when rates fall', 'IO loses, PO gains.', 'Loans are repaid early: no more interest, principal sooner.', 'Expecting both to gain like a bond.'),
  card('c7', 'Early repayment and price', 'Bought above face value: a loss. Bought below: a gain.', '108 ÷ 102 − 1 = 5.88%.', 'Taking the coupon for the return.'),
  card('c8', 'Risk that the lender keeps', '5% up to 24 months and for home loans, 10% for longer loans.', '10% of 200 crore of five-year car loans: 20 crore.', 'Reckoning on the price.'),
  card('c8', 'Months of holding before the sale', '3 months for loans of up to two years, 6 months for longer ones.', 'Five-year loans: 6 months.', 'Selling them on the day they are given.'),
  card('c8', 'What may not be securitised', 'Certificates of other deals, revolving credit, bad loans, loans that end within a year.', 'Dues on credit cards.', 'Relying on older books.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A pool of ₹ 100 crore stands behind class A of ₹ 80 crore and class B of ₹ 20 crore. Borrowers pay back ₹ 40 crore, and all of it goes to class A. No loan has failed. How large is the cushion of class A now, as a share of the pool?',
    hints: ['How large are pool and class B now?'],
    working: 'Pool: 100 − 40 = 60. Class B: 20. 20 ÷ 60 = 33.3%.',
    explanation: '33.3%, after 20% at the start. Payment by rank makes the senior class safer as time goes by.',
    choices: [
      ['20%', 'Kept the share of the first day.', 'It would stay at 20% only with payment in proportion.', 'key'],
      ['50%', 'Compared class B with class A.', 'Asked is its share of the whole pool of ₹ 60 crore.'],
      '33.3%',
      ['12%', 'Took class B down as well, but compared it with the old pool.', 'Class B has received nothing.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A trust holds loans of ₹ 110 crore behind certificates of ₹ 100 crore. In a crisis, a quarter of the loans fail, and 60% of each failed loan is recovered. Leave interest out. How much do the holders of the certificates lose?',
    hints: ['A quarter of which sum?'],
    working: 'Failed: 27.5. Lost: 27.5 × 40% = 11. Left: 110 − 11 = 99, against 100.',
    explanation: '₹ 1 crore. The extra loans of ₹ 10 crore take the first part of the loss of ₹ 11 crore.',
    choices: [
      ['Nothing, as the loss is ₹ 10 crore', 'Took a quarter of the certificates.', 'The loans are ₹ 110 crore, so ₹ 27.5 crore fail and ₹ 11 crore are lost.', 'key'],
      ['₹ 11 crore', 'Left out the extra loans.', 'They are there to bear the first loss.'],
      ['₹ 17.5 crore', 'Left out the recovery.', 'Only 40% of the failed loans is lost.'],
      '₹ 1 crore',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'An investor holds pass-through certificates of ₹ 10 crore with a coupon of 10%. Market rates fall to 7%, and borrowers repay early: ₹ 4 crore come back after one year instead of five. The investor can place this money at 7%. How much interest does this cost in each later year?',
    hints: ['Only a part of the money is placed anew.'],
    working: '4 crore × (10% − 7%) = 0.12 crore.',
    explanation: '₹ 12 lakh a year. Early repayment comes when rates are low, which is just when the investor does not want the money back.',
    choices: [
      ['₹ 40 lakh', 'Counted the old interest as lost in full.', 'The money does not lie idle. It earns 7% elsewhere.', 'key'],
      '₹ 12 lakh',
      ['₹ 28 lakh', 'Gave the new interest.', 'Asked is the difference from the old one.'],
      ['₹ 30 lakh', 'Took the gap on the whole ₹ 10 crore.', 'Only ₹ 4 crore have come back.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A lender has sold a pool and collects as servicer. It keeps the instalments for some weeks in its own bank account. Then it fails. The loans belong to the trust without doubt. Still, investors lose money. What would have prevented this?',
    hints: ['Where was the money on the day of the failure?'],
    working: 'The loans were safe. The cash already collected was mixed with the lender’s own.',
    explanation: 'Collections should go at once into an account held apart from the lender’s own money. In a mixed account, the investors’ part is hard to tell from the rest, and other creditors claim it too.',
    choices: [
      'A separate account for the instalments',
      ['A larger junior class held by the lender', 'Thought of failed loans.', 'It covers losses of the pool. Here the loans were good.', 'key'],
      ['A higher coupon for the senior class', 'Paid for the risk instead of removing it.', 'A coupon does not bring back lost cash.'],
      ['A better grade by a second agency', 'Took a judgement for a protection.', 'A grade changes nothing in the flow of money.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'complex',
    text: 'A bank must hold capital of 9% against its loans. It securitises loans of ₹ 500 crore, but keeps class C of ₹ 25 crore. Against class C, it must hold capital equal to the full amount. How much capital does the deal set free?',
    hints: ['Capital before and after.'],
    working: 'Before: 500 × 9% = 45. After: 25. Set free: 20.',
    explanation: '₹ 20 crore. Class C is small, but it holds most of the risk of the pool, so it needs much capital.',
    choices: [
      ['₹ 45 crore', 'Forgot class C.', 'The bank still bears the first ₹ 25 crore of losses.', 'key'],
      ['₹ 42.75 crore', 'Held 9% against class C.', 'It needs capital for its full amount.'],
      '₹ 20 crore',
      ['₹ 25 crore', 'Gave the capital that is still needed.', 'Asked is what is set free: 45 − 25.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: car loans of ₹ 200 crore'),
  cardsLevel(T, 2, 'Cards: parties, classes and rules'),
  questionLevel(T, 3, 'recognition', 'Parties and papers', 10, 0.8, { templateIds: ['V16.who-is-it', 'V16.match-the-words-of-a-deal', 'V16.which-paper-is-it', 'V16.true-of-the-benefits'] }),
  questionLevel(T, 4, 'practice', 'First losses and first spreads', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Down the ranks', 8, 0.7, { templateIds: ['V16.loss-of-one-class', 'V16.still-owed-after-a-payment-in-order', 'V16.excess-spread-of-a-year', 'V16.protection-that-the-senior-class-needs'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Protections, path and rules', 10, 0.7, { templateIds: ['V16.which-protection', 'V16.true-of-the-path', 'V16.may-the-bank-do-this', 'V16.part-that-the-lender-keeps'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 7, 'medium', 'Early repayment', 10, 0.7, { templateIds: ['V16.tf-early-repayment', 'V16.interest-only-after-prepayment', 'V16.return-after-early-repayment'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 8, 'complex', 'Hard cases', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Special purpose entity (SPE, SPV)', definition: 'A trust or company set up only to hold a pool and to issue certificates.' },
  { term: 'Tranche', definition: 'A class of certificates with its own rank in payments and losses.' },
  { term: 'Credit enhancement', definition: 'Anything that covers losses of the pool before they reach a class.' },
  { term: 'Excess spread', definition: 'Interest of the pool left after interest on the certificates and fees.' },
  { term: 'Over-collateralisation', definition: 'A pool that is larger than the certificates issued on it.' },
  { term: 'Bankruptcy remote', definition: 'Out of reach of the creditors if the seller of the pool fails.' },
  { term: 'Pass-through certificate (PTC)', definition: 'A share in a pool whose payments are handed on as they come in.' },
  { term: 'Pay-through certificate', definition: 'Debt of the trust in classes with their own dates, backed by the pool.' },
  { term: 'Stripped certificates', definition: 'Certificates that get only the interest or only the principal of a pool.' },
  { term: 'Prepayment', definition: 'Repayment of a loan before its due dates.' },
  { term: 'Minimum retention', definition: 'The part of the risk that the RBI’s rules make the lender keep.' },
  { term: 'Synthetic securitisation', definition: 'A deal that passes on the risk of loans by a contract, without selling the loans.' },
  { term: 'Asset reconstruction company', definition: 'A company that buys loans in default from lenders and tries to recover them.' },
  { term: 'Clean-up call', definition: 'The right to buy back the last small rest of a pool.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M4',
    unitTitle: 'Securitisation',
    title: 'Securitisation',
    summary: 'How loans become certificates: benefits and limits, the parties, true sale to a trust, senior and junior classes, who is paid and who loses first, credit enhancement, pass-through, pay-through and stripped certificates, early repayment, and the RBI’s rules in force in December 2026.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
