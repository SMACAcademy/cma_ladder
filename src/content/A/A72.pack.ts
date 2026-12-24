/** A72 Underwriting of shares and debentures: the topic pack. The promise, marked and unmarked applications, joint, partial and firm underwriting, commission and settlement. */
import { underwrite, underwritingCommission } from '@/engine/accounting/underwriting';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A72';

const concepts: Concept[] = [
  { id: 'c1', title: 'The promise of an underwriter', oneLiner: 'To take up, for a commission, the shares that the public leaves.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Marked and unmarked applications', oneLiner: 'A stamp shows who brought in an application, and so who has the credit.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Joint underwriters', oneLiner: 'Shares promised, less marked, less a share of unmarked. An excess helps the others.', links: ['c2', 'c5'] },
  { id: 'c4', title: 'Underwriting of a part', oneLiner: 'The company answers for the rest. An underwriter never takes more than is left.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Firm underwriting', oneLiner: 'A fixed number is taken whatever happens. The credit for it can be given in two ways.', links: ['c3', 'c4'] },
  { id: 'c6', title: 'Commission and its limits', oneLiner: 'On all shares underwritten, at the issue price: at most 5% on shares and 2.5% on debentures.', links: ['c1', 'c7'] },
  { id: 'c7', title: 'Entries and settlement', oneLiner: 'Debit the underwriter for shares, credit it for commission, and settle the balance.', links: ['c6', 'c3'] },
];

// ---------------------------------------------------------------- the worked examples

/** Three firms underwrite 1,00,000 shares of ₹ 10 at ₹ 15. */
export const NAMES = ['Asmita Capital', 'Bimal Securities', 'Chandra Finance'] as const;
export const FULL = [{ gross: 50_000, marked: 26_000 }, { gross: 30_000, marked: 16_000 }, { gross: 20_000, marked: 19_600 }] as const;
export const RECEIVED = 71_600;
export const PRICE = 15;
export const RATE = 4;
export const full = underwrite(FULL, { received: RECEIVED });
export const fees = FULL.map((u) => underwritingCommission(u.gross, PRICE, RATE));
/** Two firms, each of which takes shares firm. */
export const FIRM = [{ gross: 60_000, marked: 16_000, firm: 8000 }, { gross: 40_000, marked: 20_000, firm: 2000 }] as const;
export const firmOwn = underwrite(FIRM, { received: 76_000, firmCredit: 'own' });
export const firmAll = underwrite(FIRM, { received: 76_000, firmCredit: 'all' });

const n = (x: number) => (x < 0 ? `(${r(-x).replace('₹ ', '')})` : x === 0 ? 'Nil' : r(x).replace('₹ ', ''));
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'In the worked example, suppose 5,000 more unmarked applications had come in, and nothing else had changed. How many shares would the three firms take up in all?',
    hints: ['You need no table for the total.'],
    working: '1,00,000 − 76,600 = 23,400 shares.',
    explanation: 'The whole issue is underwritten, so the firms together take exactly what the public leaves.',
    choices: [
      ['28,400', 'Left the answer of the example unchanged.', 'Each further application is one share less to take up.', 'key'],
      ['33,400', 'Added the new applications to the liability.', 'They reduce it.'],
      '23,400',
      ['25,900', 'Gave credit for only half of the new applications.', 'The three firms have credit for all of them.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A firm underwrites 60% of an issue of 1,00,000 shares. Applications come for 85,000 shares, of which 52,000 are marked. How many shares must the firm take up?',
    conventions: ['Unmarked applications are credited first to the part that is not underwritten.'],
    hints: ['Find its own shortfall, and find what is left. Which is lower?'],
    working: 'Own shortfall: 60,000 − 52,000 = 8,000. Left: 1,00,000 − 85,000 = 15,000. The lower is 8,000.',
    explanation: 'The other 7,000 shares fall in the part that nobody underwrote.',
    choices: [
      ['15,000', 'Charged the firm with all shares that are left.', 'It promised only 60,000 shares and is short by 8,000 of them.', 'key'],
      ['9,000', 'Took 60% of what is left.', 'The liability follows the firm’s own marked applications.'],
      ['7,000', 'Gave the shares that nobody takes up.', 'Those fall in the company’s own part.'],
      '8,000',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const row = (label: string, xs: readonly number[], bold = false) => (bold ? [`**${label}**`, ...xs.map((x) => `**${n(x)}**`)] : [label, ...xs.map(n)]);
const excess = full.map((l) => l.contract - l.before);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A promise for shares that are left**',
      'A company that offers shares to the public cannot know how many will be applied for. So it may pay a firm to promise that it will take up what is left. The firm is the **underwriter**, and its pay is the **underwriting commission**. Debentures can be underwritten in the same way.',
      '',
      '- **Full or partial:** the promise covers the whole issue, or only a part. For the rest of a partial one, the company bears the risk itself.',
      '- **Sole or joint:** one firm promises, or several share the promise.',
      '- **Firm:** the underwriter also agrees to take a fixed number of shares, even if the public applies for all.',
      '- **Sub-underwriting:** the underwriter passes a part of its risk to another firm. The company has no contract with that firm. The company may pay the main underwriter an **over-riding commission** for arranging this.',
      '',
      '**Whose application is it?**',
      'An underwriter puts its stamp on the forms it hands out. A form with a stamp is a **marked application** and is credited to that underwriter. A form without one is **unmarked**. Where several firms underwrite the whole issue, they share the credit for unmarked forms, mostly in the ratio of the shares underwritten. Some agreements use the shares underwritten less marked applications.',
      'If one firm underwrites the whole issue, stamps do not matter: it has credit for every application.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: three underwriters, one with an excess',
    md: [
      `Saveri Ltd offers 1,00,000 shares of ₹ 10 at a premium of ₹ 5. ${NAMES[0]} underwrites 50,000 of them, ${NAMES[1]} 30,000 and ${NAMES[2]} 20,000, for a commission of ${RATE}% of the issue price. Applications arrive for ${n(RECEIVED)} shares. Marked: 26,000, 16,000 and 19,600.`,
      '',
      'Unmarked applications: 71,600 − 61,600 = **10,000**, shared 5 : 3 : 2.',
      `${NAMES[2]} ends 1,600 below zero. It needs no more credit, so its excess goes to the other two in the ratio 5 : 3. If this puts another firm below zero, its excess is passed on in the same way, until none is left.`,
      '',
      `Check: 1,00,000 − 71,600 = 28,400 shares are left, and 18,000 + 10,400 = 28,400 are taken up.`,
      '',
      '**Settlement.** Each firm owes ₹ 15 for each share taken up. Its commission is 4% of ₹ 15 on **all** the shares it underwrote.',
    ].join('\n'),
    table: {
      caption: 'Liability in shares, and settlement',
      head: ['Particulars', 'Asmita', 'Bimal', 'Chandra'],
      rows: [
        row('Shares underwritten', full.map((l) => l.gross)),
        row('Less: Marked applications', full.map((l) => l.own)),
        row('Less: Share of unmarked', full.map((l) => l.unmarked)),
        row('Balance', full.map((l) => l.before)),
        row('Excess of Chandra, passed on 5 : 3', excess),
        row('To be taken up', full.map((l) => l.contract), true),
        row('Price at ₹ 15 a share, ₹', full.map((l) => l.contract * PRICE)),
        row('Less: Commission, ₹', fees),
        row('Paid by the firm (or to it), ₹', full.map((l, i) => l.contract * PRICE - (fees[i] as number)), true),
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**When only a part is underwritten**',
      'The company is treated like an underwriter of the rest. It has no stamp, so unmarked applications are credited to its part first. A single underwriter then compares two numbers:',
      '- its own **shortfall**: shares underwritten less marked applications,',
      '- the shares **unsubscribed**: the issue less all applications.',
      'It takes up the **lower** of the two. Shares that are left in the company’s own part remain unissued.',
      '',
      '**Shares taken firm**',
      'These must be taken in any case, so they are added at the end. Before that, someone has credit for them, as they reduce what is left for others. There are two ways:',
      '- **As marked applications:** the credit goes to the firm that takes the shares.',
      '- **As unmarked applications:** the credit is shared by all underwriters.',
      'The total is the same, but the division is not. If a question does not say which, choose one and state it.',
      '',
      'An agreement for a part of an issue may also say whether firm shares **count towards** the liability under the contract. If they do, the underwriter takes the higher of the two numbers. If they do not, it takes both.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Firm shares: P underwrites 60,000 and Q 40,000; 76,000 applications in all, firm shares included',
      head: ['Particulars', 'P: own credit', 'Q: own credit', 'P: shared credit', 'Q: shared credit'],
      rows: [
        ['Shares underwritten', '60,000', '40,000', '60,000', '40,000'],
        ['Less: Marked applications', '16,000', '20,000', '16,000', '20,000'],
        ['Less: Own firm shares', '8,000', '2,000', '—', '—'],
        ['Less: Shared 3 : 2', n(firmOwn[0]!.unmarked), n(firmOwn[1]!.unmarked), n(firmAll[0]!.unmarked), n(firmAll[1]!.unmarked)],
        ['Under the contract', n(firmOwn[0]!.contract), n(firmOwn[1]!.contract), n(firmAll[0]!.contract), n(firmAll[1]!.contract)],
        ['Add: Firm shares', '8,000', '2,000', '8,000', '2,000'],
        ['**In all**', `**${n(firmOwn[0]!.total)}**`, `**${n(firmOwn[1]!.total)}**`, `**${n(firmAll[0]!.total)}**`, `**${n(firmAll[1]!.total)}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**What the law says of commission**',
      'Section 40(6) of the Companies Act, 2013 and rule 13 of the Prospectus and Allotment Rules, 2014 allow it on these conditions:',
      '- The **articles** authorise it.',
      '- The rate is at most **5% of the issue price on shares** and **2.5% on debentures**, or the rate in the articles if that is lower.',
      '- It is paid out of the proceeds of the issue, or profits, or both.',
      '- The **prospectus** gives the names of the underwriters, the rate and amount, and the number of securities underwritten.',
      '- The securities are **offered to the public**.',
      '- A copy of the contract goes to the Registrar with the prospectus.',
      '',
      '**Entries in the company’s books**',
      '- Shares taken up: debit the Underwriter; credit Share Capital, and Securities Premium if there is a premium.',
      '- Commission: debit Underwriting Commission; credit the Underwriter.',
      '- Balance: debit Bank and credit the Underwriter, or the other way round.',
      '',
      'Underwriting commission is a cost of the issue. Section 52 lets a company write it off against Securities Premium. For companies of a class prescribed under section 52(3), this holds only for equity shares.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why is commission paid on shares that the underwriter never takes up?**',
      `${NAMES[2]} took up nothing and still earned ${r(fees[2] as number)}. Think of insurance. A shop pays the premium though there was no fire. The company bought certainty: on the day the offer opened, it knew that all 1,00,000 shares would be paid for. That was worth something from the first day, whatever the public did later.`,
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Underwriting of shares or debentures', 'A promise to take up what the public does not apply for, given for a commission.', '1,00,000 shares offered, 90,000 applied for: the underwriter takes 10,000.', 'Thinking that the underwriter sells the shares for the company.'),
  card('c1', 'Full and partial underwriting', 'Full: the whole issue is covered. Partial: the company bears the risk on the rest.', '60% underwritten: the other 40% is at the company’s risk.', 'Charging a part underwriter with all unsold shares.'),
  card('c1', 'Sub-underwriting', 'An underwriter passes on a part of its risk. It stays bound to the company for all of it.', 'P underwrites 50,000 shares, and Q takes over the risk on 20,000 from P.', 'Letting the company claim from the sub-underwriter.'),
  card('c2', 'Marked application', 'It bears an underwriter’s stamp and is credited to that underwriter only.', '20,000 forms with P’s stamp reduce P’s liability by 20,000.', 'Sharing it among all underwriters.'),
  card('c2', 'Unmarked application', 'It bears no stamp. Joint underwriters of a whole issue share the credit in the agreed ratio.', '10,000 unmarked, ratio 5 : 3 : 2: 5,000, 3,000 and 2,000.', 'Leaving it out of the liability.'),
  card('c2', 'Sole underwriter of a whole issue', 'Shares offered less all applications. Stamps make no difference.', '1,00,000 − 90,000 = 10,000.', 'Giving credit for marked applications only.'),
  card('c3', 'Net liability of a joint underwriter', 'Shares underwritten − marked applications − share of unmarked applications.', '50,000 − 26,000 − 5,000 = 19,000, before any excess of others.', 'Sharing the unsold shares by the underwriting ratio.'),
  card('c3', 'Excess of a joint underwriter', 'If the balance is below zero, it goes to the others in the ratio of the shares they underwrote.', '1,600 over, passed on 5 : 3 as 1,000 and 600.', 'Dropping the excess, so that too many shares are taken up.'),
  card('c3', 'Check on joint liability', 'With the whole issue underwritten, the net liabilities add up to the shares left by the public.', '18,000 + 10,400 = 1,00,000 − 71,600.', 'Forgetting to test the total.'),
  card('c4', 'Sole underwriter of a part of an issue', 'The lower of its own shortfall and the shares unsubscribed.', 'Shortfall 20,000, unsubscribed 15,000: it takes 15,000.', 'Taking the higher number.'),
  card('c4', 'Unmarked applications in partial underwriting', 'They are credited first to the part that the company did not have underwritten.', '40,000 shares not underwritten, 25,000 unmarked: 15,000 stay unissued.', 'Crediting them to the underwriters.'),
  card('c5', 'Firm underwriting', 'A promise to take a fixed number of shares, even if the issue is over-subscribed.', '5,000 firm shares are allotted though the public wants all.', 'Counting them only when shares are left.'),
  card('c5', 'Credit for firm shares', 'Treated as marked: credit to the taker. Treated as unmarked: credit shared by all. The shares go to the taker either way.', 'P takes 26,000 in all on the first basis and 28,000 on the second.', 'Forgetting to add the firm shares at the end.'),
  card('c5', 'Firm shares that count towards the contract liability', 'The underwriter takes the higher of the two numbers. If they do not count, it takes both.', 'Liability 12,000, firm 5,000: 12,000 or 17,000.', 'Adding them without reading the agreement.'),
  card('c6', 'Underwriting commission: basis', 'Shares underwritten × issue price × rate, whatever number is taken up.', '50,000 × ₹ 15 × 4% = ₹ 30,000.', 'Working on the shares taken up or on the face value.'),
  card('c6', 'Limits of underwriting commission', 'Shares 5%, debentures 2.5% of the issue price, or the rate in the articles if lower.', 'Articles 3% for shares: the limit is 3%.', 'Using the articles when they allow more than the Rules.'),
  card('c6', 'Over-riding commission', 'Extra commission of the main underwriter for arranging sub-underwriting. It is not passed on.', '3% and 1% received, 3% paid to the sub-underwriter.', 'Paying it to the sub-underwriter.'),
  card('c7', 'Underwriter’s account in the company’s books', 'Debit: price of the shares taken up. Credit: commission. The balance is settled in cash.', '₹ 2,70,000 − ₹ 30,000 = ₹ 2,40,000 received.', 'Leaving out the premium on the shares.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'An issue is underwritten in full by one firm. Of 82,000 applications, 50,000 are marked. The issue is for 90,000 shares. How many must the firm take up?',
    hints: ['Who else could have credit for the unmarked ones?'],
    working: '90,000 − 82,000 = 8,000.',
    explanation: 'There is only one underwriter, so every application counts for it.',
    choices: [
      '8,000',
      ['40,000', 'Gave credit for the marked applications only.', 'Unmarked ones have found buyers for shares as well.', 'key'],
      ['32,000', 'Gave the number of unmarked applications.', 'Those shares have been applied for.'],
      ['24,000', 'Gave credit for half of the unmarked applications.', 'No other firm shares them.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Two firms, A and B, underwrite a whole issue equally. A takes 6,000 shares firm and B none. Each would still have shares to take up in either case. By how much does the number that A takes in all go up if the credit for the firm shares is given to both firms instead of to A alone?',
    conventions: ['Credit for both firms is shared equally.'],
    hints: ['How much credit does A lose?'],
    working: 'A’s credit falls from 6,000 to 3,000, so A takes 3,000 shares more, and B 3,000 fewer.',
    explanation: 'The firm shares themselves go to A in both cases. Only the credit is divided.',
    choices: [
      ['By 6,000 shares', 'Thought that A loses the whole credit.', 'A keeps half of it.', 'key'],
      ['Not at all', 'Looked at the total of the two firms.', 'The total stays the same, but its division changes.'],
      'By 3,000 shares',
      ['By 9,000 shares', 'Added the lost credit to the firm shares.', 'The firm shares are taken in both cases.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A company offers 20,000 debentures of ₹ 100 at a discount of 5%. The articles allow a commission of up to 4%. What is the highest commission it may pay for underwriting the whole issue?',
    hints: ['Which limit applies to debentures, and what is the issue price?'],
    working: '20,000 × ₹ 95 × 2.5% = ₹ 47,500.',
    explanation: 'The Rules allow 2.5% of the issue price on debentures, and the articles cannot raise this.',
    choices: [
      ['₹ 76,000', 'Used the 4% in the articles.', 'The lower of the two limits holds.', 'key'],
      ['₹ 50,000', 'Worked on the face value.', 'The issue price is ₹ 95.'],
      ['₹ 95,000', 'Used the limit for shares.', 'It is 5% for shares and 2.5% for debentures.'],
      '₹ 47,500',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A firm underwrote 50,000 shares of ₹ 10, issued at par, for a commission of 4%. It must take up 1,500 shares. How is its account settled?',
    hints: ['Compare the price of 1,500 shares with the commission on 50,000.'],
    working: 'Shares: ₹ 15,000. Commission: 50,000 × ₹ 10 × 4% = ₹ 20,000. Balance: ₹ 5,000 to the firm.',
    explanation: 'The commission is larger than the price of the few shares taken up, so the company pays the balance.',
    choices: [
      ['The firm pays ₹ 14,400', 'Worked the commission on the shares taken up.', 'It is earned on all 50,000 shares.', 'key'],
      ['The firm pays ₹ 5,000', 'Turned the balance round.', 'The company owes more than it is owed.'],
      ['The company pays ₹ 20,000', 'Forgot the price of the shares.', 'The firm owes ₹ 15,000 for them.'],
      'The company pays ₹ 5,000',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Half of an issue of 80,000 shares is underwritten by one firm. Applications come for 70,000 shares, of which 22,000 are marked. How many shares must the firm take up?',
    conventions: ['Unmarked applications are credited first to the part that is not underwritten.'],
    hints: ['48,000 unmarked applications came for a part of 40,000 shares.'],
    working: 'Own shortfall: 40,000 − 22,000 = 18,000. Unsubscribed: 80,000 − 70,000 = 10,000. The lower is 10,000.',
    explanation: 'The unmarked applications fill the company’s own part, and the other 8,000 of them help the firm.',
    choices: [
      ['18,000', 'Stopped at the shortfall of the firm.', 'Only 10,000 shares are left.', 'key'],
      '10,000',
      ['5,000', 'Took half of the shares that are left.', 'The company’s own part has been filled, so all that is left is the firm’s.'],
      ['8,000', 'Gave the unmarked applications that go beyond the company’s part.', 'These are a credit for the firm and not its liability.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'Firms P, Q and R underwrite a whole issue in the ratio 5 : 3 : 2. After credit for marked and unmarked applications, P is 4,000 shares below zero, Q has 1,900 shares to take up, and R has 6,000. How many shares must R take up in the end?',
    conventions: ['An excess is passed to the others in the ratio of the shares they underwrote.'],
    hints: ['Look at Q after the excess of P has been shared. Is that the end?'],
    working: 'P’s 4,000 is shared 3 : 2. Q: 1,900 − 2,400 = −500. R: 6,000 − 1,600 = 4,400. Q’s 500 goes to R: 4,400 − 500 = 3,900.',
    explanation: 'The check is quick: 1,900 + 6,000 − 4,000 = 3,900 shares are left by the public, and only R can take them.',
    choices: [
      ['4,400', 'Stopped after the first round.', 'Q is now 500 below zero, and this excess helps R.', 'key'],
      '3,900',
      ['6,000', 'Left out the excess of P.', 'It is a credit for the firms that still have shares to take up.'],
      ['2,000', 'Gave the whole excess of P to R.', 'Q has a part of it, as far as Q can use it.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: who takes what the public leaves'),
  cardsLevel(T, 2, 'Cards: stamps, credits, firm shares, commission'),
  questionLevel(T, 3, 'recognition', 'Know the ideas', 10, 0.8, { templateIds: ['A72.true-about-underwriting', 'A72.match-term-and-meaning', 'A72.true-about-the-law-of-commission', 'A72.tf-underwriting'] }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A72.commission-of-the-underwriter', 'A72.sole-underwriter-of-the-whole-issue', 'A72.credit-for-unmarked-applications'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Joint underwriters, step by step', 8, 0.7, { templateIds: ['A72.liability-of-a-joint-underwriter', 'A72.unmarked-shared-by-what-is-left', 'A72.statements-on-marked-applications'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'A part of the issue, and firm shares', 10, 0.7, { templateIds: ['A72.sole-underwriter-of-a-part', 'A72.shares-that-remain-unissued', 'A72.firm-shares-and-the-liability-of-a-part-underwriter', 'A72.true-about-firm-underwriting'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 7, 'medium', 'Commission, entries and settlement', 10, 0.7, { templateIds: ['A72.highest-commission-allowed', 'A72.entry-with-the-underwriter', 'A72.cash-paid-by-the-underwriter', 'A72.what-the-principal-underwriter-keeps'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 6) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Underwriter', definition: 'A firm that promises, for a commission, to take up securities that the public does not apply for.' },
  { term: 'Marked application', definition: 'An application that bears the stamp of an underwriter.' },
  { term: 'Unmarked application', definition: 'An application without an underwriter’s stamp.' },
  { term: 'Gross liability', definition: 'All the shares that an underwriter has underwritten, before any credit.' },
  { term: 'Net liability', definition: 'The shares that an underwriter must take up after credit for applications and for the excess of others.' },
  { term: 'Joint underwriting', definition: 'Underwriting of one issue by two or more firms, each for its own part.' },
  { term: 'Partial underwriting', definition: 'Underwriting of only a part of an issue. The company bears the risk on the rest.' },
  { term: 'Firm underwriting', definition: 'An agreement to take a fixed number of securities whatever the response of the public.' },
  { term: 'Underwriting commission', definition: 'The underwriter’s pay, worked on the issue price of all securities underwritten.' },
  { term: 'Sub-underwriter', definition: 'A firm that takes over a part of an underwriter’s risk under a contract with that underwriter.' },
  { term: 'Over-riding commission', definition: 'Extra commission paid to a main underwriter for arranging sub-underwriting.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M1',
    unitTitle: 'Accounting for shares and debentures',
    title: 'Underwriting of shares and debentures',
    summary:
      'What an underwriter promises, and how many shares it must take up when an issue is covered in full or in part, by one firm or several, with marked and unmarked applications and shares taken firm. Then the commission, its limits in law, and the entries that settle the account.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
