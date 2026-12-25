/** V24 Rules for mutual funds: the topic pack. Rules as in force in December 2026; the figures stand in V24.rules.ts. */
import { roundTo, toDecimals } from '@/engine/math/round';
import { formatRupees as r } from '@/engine/math/money';
import { slabParts } from '@/engine/investment/fundExpenses';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { slabDrawing } from './V24.drawing';
import { SLABS } from './V24.rules';

const T = 'V24';

const concepts: Concept[] = [
  { id: 'c1', title: 'Who may found and manage', oneLiner: 'A record of sound business, or more capital, before others trust you with their money.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Trustees and their duties', oneLiner: 'Most of them independent, they hold the pool and watch the manager.', links: ['c1', 'c6'] },
  { id: 'c3', title: 'Limits on investments', oneLiner: 'Not too much in one place, no control of companies, hardly any borrowing.', links: ['c5', 'c7'] },
  { id: 'c4', title: 'Expenses and loads', oneLiner: 'A ceiling for running costs, everything else on top in the open.', links: ['c1', 'c8'] },
  { id: 'c5', title: 'Names that must be true', oneLiner: 'Each category of scheme has a least share of what its name promises.', links: ['c3', 'c7'] },
  { id: 'c6', title: 'Rights of unit holders', oneLiner: 'To know, to vote, to be paid in time, and to leave when the scheme changes.', links: ['c2', 'c8'] },
  { id: 'c7', title: 'Liquid and money market schemes', oneLiner: 'Short paper, ready money, and a rule for the right NAV.', links: ['c3', 'c5'] },
  { id: 'c8', title: 'Fair value and the end of a scheme', oneLiner: 'The right value each day, and a fair order of payment at the end.', links: ['c4', 'c6'] },
];

// ---------------------------------------------------------------- the worked example, in ₹ crore

export const ASSETS = 1200;
export const PARTS = slabParts(ASSETS, SLABS.equity);
export const LIMIT = PARTS.reduce((t, p) => t + p.charge, 0);
export const CHARGED = { base: 20.4, brokerage: 0.72, exchange: 0.48, levies: 3.84 } as const;
export const ALL = roundTo(Object.values(CHARGED).reduce((a, b) => a + b, 0), 2);
export const TER = roundTo((100 * ALL) / ASSETS, 2);
const two = (x: number) => toDecimals(x, 2);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const NOW = 'Go by the SEBI rules in force in December 2026.';

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A trustee company has twelve directors. How many of them, at the least, must be independent of the sponsor, the manager and the trustee company?',
    conventions: [NOW],
    hints: ['The rule for the watchers is stricter than the rule for the manager.'],
    working: 'Two-thirds of 12 = 8.',
    explanation: 'Eight. Most of those who watch must be free of the house that they watch. In the asset management company, half of the directors are enough.',
    choices: [
      ['Six', 'Used the rule for the asset management company.', 'There one half is asked for. For the trustees it is two-thirds.', 'key'],
      ['One, if it is the chair', 'Took the rule for the chair for the whole rule.', 'The chair must be independent, but not the chair alone.'],
      'Eight',
      ['Twelve', 'Asked for more than the rule.', 'Up to a third may have ties to the sponsor.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A company pays ₹ 2 crore into a liquid scheme. The money arrives on a Tuesday at 11 am, together with the application. Which NAV does the company get?',
    conventions: [NOW, 'Monday to Wednesday are business days.'],
    hints: ['From which day on does the money earn interest in the scheme?'],
    working: 'The money comes before 1:30 pm, so it works for the scheme from Tuesday on. The NAV is that of Monday evening.',
    explanation: 'The closing NAV of Monday. The money earns the interest of Tuesday, so the units are bought at the worth before this day. In an equity scheme it would be the closing NAV of Tuesday.',
    choices: [
      ['The closing NAV of Tuesday', 'Used the rule for other schemes.', 'In a liquid scheme the money earns the interest of Tuesday, so the NAV before that day is used.', 'key'],
      ['The closing NAV of Wednesday', 'Went on to the next day.', 'The money came before the cut-off time.'],
      'The closing NAV of Monday',
      ['The NAV at 11 am on Tuesday', 'Looked for a price by the hour.', 'A scheme states one NAV a day.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One new rule book**',
      'The **SEBI (Mutual Funds) Regulations, 2026** have been in force since 1 April 2026. They took the place of the rules of 1996, which many older books and papers still follow. A Master Circular of March 2026 adds the details. Limits change often, so learn first what each rule protects.',
      '',
      '**Who may found a fund?**',
      '- The **sponsor** shows five years in financial services, a profit and a positive net worth in each of the last five years, and ₹ 10 crore of profit on average. Its **asset management company** (the manager) needs a net worth of ₹ 50 crore at all times.',
      '- A founder without this record may take a **second route**. Its people need long experience. The manager starts with ₹ 150 crore and must then keep at least ₹ 100 crore, until five years with a profit in a row bring this down to ₹ 50 crore.',
      '- In both cases the sponsor contributes at least **40%** of the net worth of the manager.',
      '',
      '**Who watches?**',
      '- At least **two-thirds** of the directors of the **trustee company** are independent, the chair among them. In the asset management company it is at least **half**. Nobody sits on both boards.',
      '- The trustees appoint the manager with the approval of SEBI. Every quarter they check its net worth and its dealings with firms of its own group. Every half-year they report to SEBI. They cannot shake off liability for negligence.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Older books and the present rules',
      head: ['Point', 'In older books', 'In December 2026'],
      rows: [
        ['Net worth of the manager', '₹ 10 crore', '₹ 50 crore, or ₹ 150 crore at the start on the second route'],
        ['Profits of the sponsor', 'In three of five years', 'In each of five years, ₹ 10 crore on average'],
        ['Cost of launching a scheme', 'Up to 6% of the money raised', 'Borne by the manager, the trustees or the sponsor'],
        ['Entry load', 'Allowed', 'None, since 2009'],
        ['Debt of one borrower', '15% of the NAV, 20% with approval', '10%, 8% or 6% by rating, 2% more with approval'],
        ['Unrated debt', '10% for one borrower, 25% in all', '5% in all, and only kinds that are seldom rated'],
        ['Payout of a distribution', 'Within 42 days', 'Within 7 working days of the record date'],
        ['Redemption money', 'Within 10 working days', 'Within 3 working days for most schemes'],
        ['Expenses', 'One ratio with one limit', 'Limit for the base expense ratio, other costs on top'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**What may a scheme hold?** Securities, money market paper, gold and silver, and little else. For active schemes:',
      '- **One company:** its shares make up at most **10%** of the NAV of a diversified scheme.',
      '- **No control:** all schemes of a fund together hold at most **10%** of the votes of a company.',
      '- **One borrower:** at most 10% of the NAV for AAA paper, 8% for AA, 6% for A and below. Trustees and board together may allow 2% more. These three limits do not hold for a credit risk fund.',
      '- **Own group:** no unlisted and no privately placed securities of the sponsor’s group.',
      '- **Loans:** a scheme gives none. It borrows only for a passing need, such as redemptions, up to **20%** of its net assets and for six months at most. Loans that are paid back on the same day have rules of their own.',
      '',
      '**Is the name true?** Each category has a floor. A **large cap fund** keeps 80% in the first 100 companies by market value. A **mid cap fund** keeps 65% in numbers 101 to 250, and a **small cap fund** 65% in those from 251 on. A **multi cap fund** keeps 25% in each of the three groups. A **flexi cap fund** keeps 65% in shares of any size, and a **focused fund** holds at most 30 shares. A **balanced hybrid fund** keeps 40% to 60% in shares, a **gilt fund** 80% in Government securities, and a **credit risk fund** 65% in company bonds rated AA or lower.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: slabDrawing,
    alt: 'Five bars that fall from left to right: the highest base expense ratio of an active, open-ended equity scheme is 2.10% on the first ₹ 500 crore, 1.90% on the next 250, 1.60% on the next 1,250, 1.50% on the next 3,000 and 1.40% on the next 5,000. Beyond that it falls further.',
  },
  {
    type: 'example',
    title: 'Worked example: what may the scheme charge, and what does it cost?',
    md: [
      `An active, open-ended equity scheme has average daily net assets of ₹ 1,200 crore. In the year it charged ₹ ${two(CHARGED.base)} crore of base expenses. Brokerage came to ₹ ${two(CHARGED.brokerage)} crore, charges of the exchanges to ₹ ${two(CHARGED.exchange)} crore, and GST and other levies to ₹ ${two(CHARGED.levies)} crore. Leaving investors paid ₹ 1.50 crore of exit loads.`,
      '',
      `1. **Limit for the base expenses:** ${PARTS.map((p) => `${p.part} × ${two(p.rate)}%`).join(' + ')} = ${PARTS.map((p) => two(p.charge)).join(' + ')} = **₹ ${two(LIMIT)} crore**. The scheme keeps to it.`,
      `2. **Base expense ratio (BER):** 20.40 ÷ 1,200 = **${two((100 * CHARGED.base) / ASSETS)}%**.`,
      `3. **Total expense ratio (TER):** 20.40 + 0.72 + 0.48 + 3.84 = ₹ ${two(ALL)} crore. ${two(ALL)} ÷ 1,200 = **${two(TER)}%**.`,
      '4. **Exit loads:** they are credited to the scheme. They are no expense, and the manager does not get them.',
      `5. An investor with ${r(200_000)} in the scheme bore about 2.12% of it: **${r((200_000 * TER) / 100)}** in the year. No bill was sent, as the costs are taken out of the NAV day by day.`,
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Schemes for short money**',
      '- An **overnight fund** lends for one day. A **liquid fund** holds paper of up to **91 days**, a **money market fund** of up to one year.',
      '- A liquid fund keeps at least **20%** in cash, Treasury bills and the like. Whoever leaves it within seven days pays a small exit load.',
      '- **Which NAV?** Money that is with the scheme by 3 pm gets the closing NAV of that day. In liquid and overnight funds the hour is 1:30 pm, and the NAV is that of the day before.',
      '',
      '**Rights of unit holders**',
      '- Redemption money comes within **three working days** from most schemes. For a delay the manager pays **15%** a year out of its own pocket.',
      '- Before a **fundamental attribute** is changed, such as type or aim, holders are told and may leave without exit load. The same holds when the control of the manager changes.',
      '- **75%** of the unit holders can end a scheme or the appointment of the manager. No investor may own more than a quarter of a scheme, except in an ETF.',
      '',
      '**Fair value.** A security is shown at what it could be sold for on that day. If the price is too high, those who leave take money from those who stay. The manager answers for the value.',
      '',
      '**Winding up.** The trustees, 75% of the holders, or SEBI can bring a scheme to an early end. If the trustees want it, the holders vote, with one vote a unit. Debts are paid first, then the costs, and the rest goes to the holders by their units.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why not simply trust the manager?**',
      'The manager earns more when the pool is larger, when costs are higher, and when it helps its own group. The investor wants the opposite. Most rules can be read as an answer to one of these conflicts:',
      '- limits for expenses against high costs,',
      '- independent directors against favours for the sponsor,',
      '- floors for each category against a portfolio that does not fit its name,',
      '- the exit load for the scheme against a manager who gains from leaving investors.',
      '',
      '**Why may a scheme borrow at all?** If many holders leave on one day, a forced sale would bring bad prices. A short loan wins time. But a scheme that borrows to buy more shares would double its losses in a crash, so this is not allowed.',
      '',
      '**What the rules cannot do:** they do not make shares safe. A scheme can keep to every rule and still lose a third of its worth.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Test for a sponsor', 'Five years in financial services, a profit and a positive net worth in each of the last five years, ₹ 10 crore of profit on average.', 'Profits of 6, 9, 4, 21 and 15: average 11.', 'Using the old rule of three good years in five.'),
  card('c1', 'Net worth of the manager', '₹ 50 crore at all times, for a sponsor with a record of profits. ₹ 150 crore at the start for one without.', 'Falls to ₹ 43 crore: at least ₹ 7 crore must come in.', 'Mixing it up with the money in the schemes.'),
  card('c1', '40% rule', 'The sponsor contributes at least 40% of the net worth of the manager. Whoever holds 40% counts as a sponsor.', '₹ 28 crore of ₹ 80 crore are 35%: too little.', 'Thinking that the sponsor must own all of it.'),
  card('c2', 'Independent directors', 'Trustee company: at least two-thirds. Asset management company: at least half.', 'Nine trustees: six independent.', 'Exchanging the two fractions.'),
  card('c2', 'Reports of the trustees', 'They check the manager every quarter and report to SEBI every half-year.', 'Net worth, dealings with the own group, complaints.', 'Expecting trustees to choose the securities.'),
  card('c3', 'The two limits of 10%', 'A diversified active scheme: 10% of its NAV in shares of one company. All schemes together: 10% of the votes of a company.', '₹ 2,000 crore: at most ₹ 200 crore in one bank.', 'Checking only one of them.'),
  card('c3', 'Limits for one borrower', 'AAA 10%, AA 8%, A and below 6% of the NAV, in active schemes other than credit risk funds. Trustees and board may allow 2% more.', '₹ 85 crore of AA paper in ₹ 1,000 crore: over the limit.', 'Using 10% for every rating.'),
  card('c3', 'Borrowing by a scheme', 'Only for a passing need such as redemptions, up to 20% of the net assets, for six months at most.', '₹ 1,000 crore: a loan of at most ₹ 200 crore.', 'Allowing a loan to buy shares.'),
  card('c4', 'Base expense ratio (BER)', 'Cost of managing and distributing. Its limit falls in slabs as the scheme grows.', '1,200 crore: 10.50 + 4.75 + 7.20 = ₹ 22.45 crore.', 'Using the last rate for all assets.'),
  card('c4', 'Total expense ratio (TER)', 'Base expense ratio + brokerage + transaction costs + statutory levies, on the average daily net assets.', '25.44 ÷ 1,200 = 2.12%.', 'Setting exit loads off against it.'),
  card('c4', 'Exit load', 'At most 3% of the NAV in an open-ended scheme. It is credited to the scheme.', '1% on ₹ 50,000 redeemed: ₹ 500 stay in the pool.', 'Taking it for income of the manager.'),
  card('c5', 'Large, mid-sized, small', 'By market value: 1 to 100, 101 to 250, from 251 on.', 'Number 180 is a mid-sized company.', 'Judging size by sales or by the price of a share.'),
  card('c5', 'Floors of the categories', 'Large cap 80%. Mid cap and small cap 65%. Flexi cap 65% in shares. Multi cap 25% in each group. Focused: at most 30 shares.', 'A large cap fund with 66% in large companies is not true to its name.', 'Mixing up multi cap and flexi cap.'),
  card('c6', 'Late redemption money', 'After three working days the manager owes 15% a year on the sum.', '₹ 3,65,000 for 10 days: ₹ 1,500.', 'Charging the interest to the scheme.'),
  card('c6', 'Way out on a change', 'New type or aim, or new control of the manager: notice, and exit without load.', 'A debt scheme that turns to shares.', 'Thinking that holders have to stay.'),
  card('c7', 'Liquid fund', 'Paper of up to 91 days, at least 20% in liquid assets, small exit load within seven days.', 'Treasury bills and commercial paper.', 'Taking it for a deposit without any risk.'),
  card('c7', 'Which NAV?', 'Money there by 3 pm: closing NAV of the day. Liquid and overnight funds: by 1:30 pm, NAV of the day before.', 'Liquid fund, Tuesday 11 am: NAV of Monday.', 'Going by the hour of the application instead of the money.'),
  card('c8', 'Fair valuation', 'What a security would bring if it were sold on that day.', 'A bond of a firm in trouble is written down before it fails.', 'Keeping an old price because there has been no trade.'),
  card('c8', 'Winding up', 'Called by trustees (with a vote of the holders), by 75% of the holders, or by SEBI. Debts first, then costs, then the holders.', '330 − 24 − 6 = 300, for 12 crore units ₹ 25 each.', 'Paying the last NAV instead of what the sales brought.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'An active, diversified equity scheme of ₹ 1,500 crore holds shares of one bank for ₹ 135 crore. All its shares then rise by the same part, and the scheme grows to ₹ 1,800 crore. Is the limit for one company broken?',
    conventions: [NOW, 'The scheme holds hardly any cash.'],
    hints: ['Compare percentages before and after.'],
    working: '135 ÷ 1,500 = 9%. After the rise by a fifth: 162 ÷ 1,800 = 9%.',
    explanation: 'No. The holding is 9% of the scheme before and after. A limit in per cent moves with the scheme.',
    choices: [
      ['Yes, as ₹ 162 crore are more than ₹ 150 crore', 'Kept the limit of the old size.', 'The limit is now ₹ 180 crore.', 'key'],
      'No, as the holding is still 9% of the scheme',
      ['No, as limits hold only on the day of purchase', 'Let the limit lapse.', 'A scheme that slips over a limit has to come back within a set time.'],
      ['Yes, as a scheme may not hold banks beyond 5%', 'Used a wrong limit.', 'For one company the limit is 10% of the NAV.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'An investor redeems units worth ₹ 4,00,000 after two months and pays an exit load of 1%. What happens to the ₹ 4,000?',
    conventions: [NOW],
    hints: ['Who has the trouble when somebody leaves early?'],
    working: '₹ 4,00,000 × 1% = ₹ 4,000. It is credited to the scheme.',
    explanation: 'They stay in the scheme and raise the NAV of those who remain, by a tiny part. In the past, the manager could use such loads for commissions.',
    choices: [
      ['The manager keeps them as a part of its fee', 'Took the load for income of the manager.', 'The fee is taken from the assets of the scheme and lies within the expense ratio.', 'key'],
      ['The distributor gets them for the work done', 'Took the load for a commission.', 'A distributor is paid by trail out of the expenses of the regular plan.'],
      'They stay in the scheme for those who remain',
      ['They go to SEBI as a fee of supervision', 'Took the load for a levy.', 'SEBI is paid by other fees.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Which of these three schemes is not true to its category? A: a flexi cap fund with 90% in small companies. B: a multi cap fund with 60% in large, 26% in mid-sized and 10% in small companies. C: a focused fund with 28 shares, 82% of its assets in shares.',
    conventions: [NOW],
    hints: ['What is the floor or ceiling of each category?'],
    working: 'A: 65% in shares of any size, kept. B: 25% in each group, missed for small companies. C: at most 30 shares and 80% in shares, kept.',
    explanation: 'Only B. A flexi cap fund is free in the size of companies, even if 90% in small ones is bold. A multi cap fund owes 25% to each group.',
    choices: [
      ['Only A', 'Asked a flexi cap fund to spread its sizes.', 'It is bound only to 65% in shares.', 'key'],
      'Only B',
      ['A and B', 'Asked a flexi cap fund to spread its sizes too.', 'Only the multi cap fund has a floor for each group.'],
      ['B and C', 'Overlooked that 28 shares are allowed.', 'A focused fund may hold up to 30.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'The trustees of a scheme with 200 crore units ask for consent to wind it up. Holders of 90 crore units vote: 50 crore for it, 40 crore against. What follows?',
    conventions: [NOW],
    hints: ['Which units are counted, and which majority is needed?'],
    working: '50 of 90 crore votes cast are more than half. The 75% belong to another case.',
    explanation: 'The scheme is wound up. When the trustees propose it, a simple majority of the votes cast is enough. The 75% are needed when the unit holders themselves start the winding up.',
    choices: [
      ['It goes on, as 75% of the units did not agree', 'Used the majority of the other case.', 'The 75% are asked for when the holders themselves start it.', 'key'],
      ['It goes on, as only a quarter of all units agreed', 'Counted those who did not vote as votes against.', 'Only votes that are cast count.'],
      'It is wound up, as most votes cast were in favour',
      ['It is wound up, whatever the holders say', 'Overlooked the vote.', 'Without the consent the scheme would have to open again.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'complex',
    text: 'Two firms want to found mutual funds. Kosi Finance has seven years in financial services and profits of ₹ 12 crore to ₹ 20 crore in each of the last five years. Tapti Tech has no record in finance and a loss last year, but large means. Which view is right?',
    conventions: [NOW, 'Both have clean records and a positive net worth.'],
    hints: ['How many ways into the business are there?'],
    working: 'Kosi: first route, ₹ 50 crore. Tapti: second route, experienced people and ₹ 150 crore.',
    explanation: 'Both may apply. The second route puts capital and experienced people in place of a record. Its manager starts with ₹ 150 crore, three times as much.',
    choices: [
      ['Only Kosi may apply, as Tapti has made a loss', 'Knew only the first route.', 'Founders without a record of profits may come in with more capital.', 'key'],
      'Both may apply, but Tapti needs more capital in its manager',
      ['Both may apply, with the same net worth of ₹ 50 crore', 'Overlooked the price of the second route.', 'More capital makes up for the missing record.'],
      ['Neither may apply, as only banks found mutual funds', 'Shut out other firms.', 'The rules do not ask for a bank.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A redemption of ₹ 7,30,000 is paid 12 days late. A holder who stayed in the scheme fears that the interest lowers the NAV. What is right?',
    conventions: [NOW, 'Interest of 15% a year, 365 days.'],
    hints: ['Whose fault is the delay, and who pays for it?'],
    working: '₹ 7,30,000 × 15% × 12 ÷ 365 = ₹ 3,600, paid by the asset management company.',
    explanation: 'The interest is ₹ 3,600, and the asset management company bears it. The scheme pays only the ₹ 7,30,000.',
    choices: [
      ['₹ 3,600 are due, and the scheme bears them', 'Let the other holders pay for the delay.', 'The rules put it on the asset management company.', 'key'],
      ['₹ 1,09,500 are due, and the manager bears them', 'Took interest for a whole year.', 'The delay was 12 days.'],
      ['Nothing is due, as a fund promises no return', 'Took interest on a delay for a return.', 'It is paid because money that was due came late.'],
      '₹ 3,600 are due, and the manager bears them',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: what each rule protects'),
  cardsLevel(T, 2, 'Cards: limits, ratios and rights'),
  questionLevel(T, 3, 'recognition', 'Terms, duties and rights', 10, 0.8, { templateIds: ['V24.match-rule-word-and-meaning', 'V24.whose-duty-or-right-is-this', 'V24.true-of-the-rights-of-holders', 'V24.tf-founding-and-managing'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'Names, short money and first sums', 10, 0.7, { templateIds: ['V24.which-category-fits-the-portfolio', 'V24.which-short-term-scheme-may-buy-it', 'V24.room-left-for-one-share', 'V24.interest-for-a-late-payment'] }),
  questionLevel(T, 5, 'guided', 'Sums with limits', 8, 0.7, { templateIds: ['V24.capital-the-manager-has-to-add', 'V24.securities-that-must-be-sold', 'V24.total-expense-ratio-of-a-scheme', 'V24.liquid-assets-to-be-restored'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Limits and watchers', 10, 0.7, { templateIds: ['V24.which-limit-does-this-step-break', 'V24.three-statements-on-trustees', 'V24.which-borrower-is-over-the-limit'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Costs, prices and time', 10, 0.7, { templateIds: ['V24.tf-expenses-and-loads', 'V24.which-nav-does-the-buyer-get', 'V24.total-expense-ratio-of-a-scheme', 'V24.capital-the-manager-has-to-add'], handwrittenIds: hwIds(T, 2, 6) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'SEBI', definition: 'The Securities and Exchange Board of India, which registers mutual funds and writes the rules for them.' },
  { term: 'SEBI (Mutual Funds) Regulations, 2026', definition: 'The rule book for mutual funds, in force since 1 April 2026 in place of the regulations of 1996.' },
  { term: 'Base expense ratio (BER)', definition: 'Expenses for managing and distributing a scheme in per cent of its daily net assets, before brokerage, transaction costs and levies.' },
  { term: 'Total expense ratio (TER)', definition: 'All expenses of a scheme, levies included, in per cent of its average daily net assets.' },
  { term: 'Exit load', definition: 'A charge on units that are redeemed early. It is credited to the scheme.' },
  { term: 'Entry load', definition: 'A charge on buying units. It has not been allowed since 2009.' },
  { term: 'Trail commission', definition: 'Payment to a distributor for as long as the investor’s money stays in the scheme.' },
  { term: 'Fundamental attribute', definition: 'A basic feature of a scheme, such as its type, its aim or its terms of issue.' },
  { term: 'Risk-o-meter', definition: 'A dial with six levels, from low to very high, that shows the risk of a scheme.' },
  { term: 'Cut-off time', definition: 'The hour by which money or a request must have arrived to get a certain day’s NAV.' },
  { term: 'Liquid assets', definition: 'Cash, Treasury bills, Government securities and lending against them, which can be turned into money at once.' },
  { term: 'Fair valuation', definition: 'Showing a security at the amount that it could be sold for on the given date.' },
  { term: 'Non-traded security', definition: 'A share that has not been traded on any exchange for 30 days. It is valued in good faith by an approved method.' },
  { term: 'Winding up', definition: 'Ending a scheme by selling its assets, paying its debts and sharing the rest among the unit holders.' },
  { term: 'Scheme information document (SID)', definition: 'The paper that tells investors about aim, holdings, risks, loads and expenses of a scheme.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M7',
    unitTitle: 'Mutual funds',
    title: 'Rules for mutual funds',
    summary:
      'The SEBI rules of 2026 and what each one protects: who may found and manage a fund, independent trustees, limits on investments and borrowing, base and total expense ratio with slabs, true names of schemes, rights of unit holders, liquid funds and the right NAV, fair value and winding up. Where older books differ, both rules are named.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
