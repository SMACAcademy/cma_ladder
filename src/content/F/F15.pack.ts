/** F15 Sources of finance, and money for a start-up: the topic pack, a theory topic. Rules are those of December 2026. */
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F15';

const concepts: Concept[] = [
  { id: 'c1', title: 'Match the money to the need', oneLiner: 'Lasting needs call for long-term funds, and passing needs for short-term funds.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Shares and kept profit', oneLiner: 'Owners’ money: no fixed charge on equity, but the highest cost. Kept profit is not free.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Loans, debentures and leases', oneLiner: 'Lenders’ money brings fixed charges but no new votes. A lease gives use without ownership.', links: ['c2', 'c1'] },
  { id: 'c4', title: 'Short-term sources', oneLiner: 'Trade credit, unpaid expenses, bank limits, commercial paper and deposits from companies.', links: ['c1', 'c5'] },
  { id: 'c5', title: 'Cash out of receivables', oneLiner: 'Bills, factoring, forfaiting and securitisation turn claims into money before they are due.', links: ['c4'] },
  { id: 'c6', title: 'Money from abroad', oneLiner: 'Receipts for shares, bonds that may become shares, and foreign loans.', links: ['c2', 'c3'] },
  { id: 'c7', title: 'Stages of a start-up', oneLiner: 'Own money first, then incubators and angels, then funds. Each round shrinks the founders’ stake.', links: ['c8'] },
  { id: 'c8', title: 'Funds and crowdfunding in India', oneLiner: 'Registered funds in three categories; gifts, rewards and licensed lending, but no shares by website.', links: ['c7'] },
];

export const EX = { before: 600, angel: 150, vc: 25, fixed: 240, low: 60, peak: 110 } as const;
export const FIGURES = {
  angelShare: (100 * EX.angel) / (EX.before + EX.angel),
  founders: ((100 * EX.before) / (EX.before + EX.angel)) * (1 - EX.vc / 100),
  longTerm: EX.fixed + EX.low,
} as const;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'The company in the example raises only ₹ 240 lakh of long-term funds, and meets all its working capital from 90-day loans. What is the greatest danger?',
    hints: ['Which part of the working capital does not go away after 90 days?'],
    working: '₹ 60 lakh is needed all the year round. It would have to be borrowed anew every 90 days.',
    explanation: 'The ₹ 60 lakh is always needed. If one renewal fails, the company has to sell stock in a hurry or cannot pay.',
    choices: [
      ['Its money lies idle in quiet months', 'Described the opposite policy.', 'That happens if too much is raised for the long term.', 'key'],
      'A lender may refuse to renew the loans',
      ['Its owners lose some of their votes', 'Mixed up lenders and owners.', 'Short loans carry no votes.'],
      ['Its fixed assets must be sold at once', 'Went too far.', 'The fixed assets are paid for by long-term funds.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A friend shows you a website that sells shares of a private company to anybody from ₹ 2,000 on. What should you keep in mind (position in December 2026)?',
    hints: ['Who may be asked to buy the shares of a private company?'],
    working: 'A private company may not invite the public. SEBI has warned that only recognised stock exchanges may run such markets.',
    explanation: 'The site is not recognised, and a buyer would have none of the usual safeguards if things go wrong.',
    choices: [
      ['It is safe, for the sums are too small to matter', 'Took a small sum for a safe one.', 'Many small savers can lose just as well.', 'key'],
      ['It is safe, for every website is checked by SEBI', 'Trusted in a check that does not take place.', 'SEBI has warned against sites that it has not recognised.'],
      'It is not recognised, and buyers lack safeguards',
      ['It is a gift, and nothing can ever be paid back', 'Mixed up two kinds of crowdfunding.', 'Shares are bought in the hope of a gain.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The first question: for how long?**',
      'A business needs money for things that last, such as machines, and for things that come and go, such as stock for a festival. **Match the life of the funds with the life of the need.**',
      '- **Long-term sources**: equity shares, preference shares, kept profit, debentures, term loans, leases, venture capital.',
      '- **Short-term sources** (up to a year): trade credit, unpaid expenses, bank limits, commercial paper, deposits from other companies.',
      '- Working capital has two parts. The lowest level is always needed, so it is **permanent** and calls for long-term funds. What comes on top in busy months is **temporary**.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: how much for the long term?',
    md: [
      'A company needs ₹ 240 lakh for fixed assets. Its working capital moves between ₹ 60 lakh and ₹ 110 lakh over the year.',
      '',
      `- Long-term funds: 240 + 60 = **₹ ${FIGURES.longTerm} lakh**.`,
      '- Short-term funds: up to 110 − 60 = ₹ 50 lakh, in the busy months only.',
      '',
      'With ₹ 350 lakh of long-term funds, money would lie idle for much of the year. With only ₹ 240 lakh, the company would have to renew short loans all the time.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Long-term sources side by side',
      head: ['Source', 'Yearly payment', 'Repayment', 'Votes', 'For tax'],
      rows: [
        ['Equity shares', 'Only if a dividend is declared', 'None', 'Yes', 'Dividend is not an expense'],
        ['Preference shares', 'Fixed rate, out of profit', 'Must be redeemed', 'In special cases only', 'Dividend is not an expense'],
        ['Kept profit', 'None, but it has a cost', 'None', 'No change', 'No effect'],
        ['Debentures and term loans', 'Interest, due in any year', 'On fixed dates', 'No', 'Interest is an expense'],
        ['Finance lease', 'Rent, for most of the asset’s life', 'None, the asset belongs to the lessor', 'No', 'Allowed under the tax rules for leases'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Use without ownership**',
      '- **Operating lease**: short, easy to end, and the lessor sees to repairs. It suits things that go out of date.',
      '- **Finance lease**: runs for most of the life of the asset and cannot be ended early. The lessee normally sees to repairs and insurance. It works much like a loan.',
      '- **Hire purchase**: payment by instalments. The buyer has the goods at once, and becomes the owner with the last instalment.',
      '',
      '**Short-term sources**',
      '- **Trade credit** grows with purchases. It is free only if no cash discount is given up for it.',
      '- **Unpaid expenses**, such as wages due at the end of the month, cost nothing.',
      '- **Overdraft and cash credit**: draw as needed up to a limit, and pay interest on what is drawn.',
      '- **Commercial paper**: an unsecured note of a company with a good rating, sold below its face value. It runs from 7 days to one year (position in December 2026), and is paid on the due date, without extension.',
      '- **Inter-corporate deposits**: short loans from one company to another.',
      '',
      '**Cash out of receivables**',
      '- **Bill discounting**: a bank pays one accepted bill before it is due. If the customer fails, the seller normally makes it good.',
      '- **Factoring**: all trade debts are handed over as they arise, often with ledger and collection. A bad debt falls on the seller with recourse, and on the factor without.',
      '- **Forfaiting**: an export claim over some years, guaranteed by a bank, is sold for good. The forfaiter bears the risk.',
      '- **Securitisation**: many loans are pooled and turned into securities. The risk passes mostly to the investors.',
      '',
      '**Money from abroad**',
      '- **Depository receipts** stand for shares that lie with a custodian in India. American receipts (ADRs) trade in the United States, and global receipts (GDRs) elsewhere.',
      '- **Foreign currency convertible bonds** pay a low interest, as the holder may turn them into shares.',
      '- **External commercial borrowings** are loans from lenders abroad. If the rupee falls, both interest and repayment cost more.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'How a start-up finds its money',
    steps: [
      { title: 'Idea', md: 'The founders use their savings and first sales. This is called **bootstrapping**. Family and friends, and prizes from contests, may help.' },
      { title: 'First model and test', md: '**Incubators** offer space, advice and small grants. Government schemes pass on money through them. **Accelerators** run short, intense programmes.' },
      { title: 'First customers', md: `**Angel investors** put in their own money and advice. Say a firm is worth ₹ 600 lakh, and an angel pays in ₹ 150 lakh. The angel then owns 150 ÷ 750 = **${FIGURES.angelShare}%**, and the founders 80%.` },
      { title: 'Fast growth', md: `**Venture capital funds** invest other people’s money, want a say, and plan their exit. Let a fund get new shares that make up 25% of the firm. The founders then hold 80% × 75% = **${FIGURES.founders}%**. This shrinking is called **dilution**. Some funds also give a **conditional loan**: no fixed interest, but a royalty on sales once there are any.` },
      { title: 'Steady sales', md: 'Banks and **venture debt** funds now lend, for there is income to pay the interest from. Debt does not dilute anybody.' },
      { title: 'Large and known', md: '**Private equity** firms may step in. In the end the shares may be offered to the public, or the firm may be sold.' },
    ],
  },
  {
    type: 'text',
    md: [
      '**Registered funds in India (position in December 2026)**',
      'An **alternative investment fund** (AIF) pools money privately and must be registered with SEBI.',
      '- **Category I**: funds for fields that the state wants to help, such as venture capital, small firms, social ventures and infrastructure. **Angel funds** belong here too, and may take outside money from accredited investors only.',
      '- **Category II**: funds that fit neither of the other two and do not borrow to invest, such as private equity funds.',
      '- **Category III**: funds that trade in complex ways and may borrow for it, such as hedge funds.',
      '',
      '**Crowdfunding**',
      'Many people each give a small sum, mostly through a website.',
      '- **Donation**: a gift, with nothing in return.',
      '- **Reward**: payment in advance for a product or a favour.',
      '- **Peer-to-peer lending**: small loans with interest. In India the platform must be registered with the Reserve Bank, and it does not guarantee the loans.',
      '- **Equity**: a share in the business. **In India a website may not offer such shares to the public.** A private company may not invite the public, and SEBI has warned against platforms that it has not recognised.',
      '',
      'A good campaign also tests the market and wins early customers. On the other side, it takes much time, shows the idea to rivals, and binds the firm to its promises.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why do angel investors and funds want shares and not interest?**',
      'A young firm has no steady income to pay interest from, and little to offer as security. Many such firms fail. A lender who gets 12% at best cannot make up for these losses.',
      'A shareholder can. If one firm out of ten becomes twenty times as large, it pays for the nine others. So risky money comes as equity, and debt comes later, when sales are steady.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'The matching rule', 'Pay for lasting needs with long-term funds, and for passing needs with short-term funds.', 'A term loan for a loom, a bank limit for festival stock.', 'Paying for a machine from an overdraft.'),
  card('c1', 'Permanent and temporary working capital', 'Permanent: the lowest level that is always needed. Temporary: what comes on top in busy months.', 'Between ₹ 60 lakh and ₹ 110 lakh: ₹ 60 lakh and ₹ 50 lakh.', 'Calling all working capital short-term.'),
  card('c2', 'Equity shares: for and against', 'For: no fixed charge, no repayment. Against: highest cost, and new votes.', 'No dividend in a bad year.', 'Calling equity free of cost.'),
  card('c2', 'Preference shares', 'Fixed dividend and return of capital before equity. In India they must be redeemed.', '9% preference shares, repaid after some years.', 'Treating the dividend as an expense.'),
  card('c2', 'Kept profit', 'No issue costs and no new votes, but it costs what holders could earn elsewhere.', 'A new shop paid from last year’s earnings.', 'Saying that it costs nothing.'),
  card('c3', 'Debentures', 'Loans in many small parts, often secured, under a trust deed. Interest is due in any year.', '10% debentures of ₹ 1,000 each.', 'Giving their holders a vote.'),
  card('c3', 'Finance lease and operating lease', 'Finance: most of the asset’s life, no early end. Operating: short and easy to end.', 'A ship against a photocopier.', 'Making the lessee the owner.'),
  card('c3', 'Lease and hire purchase', 'In a lease the user never becomes the owner by paying rent. In a hire purchase the last instalment makes the buyer the owner.', 'A van paid off in 36 instalments.', 'Passing ownership on delivery.'),
  card('c4', 'Commercial paper', 'Unsecured short note of a well-rated company, sold at a discount; 7 days to one year (December 2026).', 'Pay ₹ 97 lakh, get ₹ 100 lakh after four months.', 'Taking it as secured.'),
  card('c4', 'Trade credit: what does it cost?', 'Nothing by itself. If a cash discount is given up, that discount is its price.', '2% given up for 30 more days.', 'Calling it always free.'),
  card('c5', 'Factoring with and without recourse', 'With recourse the seller bears bad debts. Without recourse the factor does.', 'Without recourse costs more.', 'Mixing up the two.'),
  card('c5', 'Factoring and forfaiting', 'Factoring: all short trade debts, with services. Forfaiting: one export claim over some years, without recourse.', 'Forty invoices against one set of four-year notes.', 'Using forfaiting for sales at home.'),
  card('c5', 'Securitisation', 'Many loans are pooled in a trust, which sells securities backed by them.', '5,000 home loans.', 'Mixing it up with secured lending.'),
  card('c6', 'ADR and GDR', 'Receipts for shares held by a custodian. ADRs trade in the United States, GDRs elsewhere.', 'New York against Luxembourg.', 'Taking them for loans.'),
  card('c6', 'FCCB and ECB', 'FCCB: a bond in foreign money that may become shares. ECB: a plain loan from abroad.', 'With both, a fall of the rupee hurts.', 'Forgetting the currency risk.'),
  card('c7', 'Angel investor and venture capital fund', 'An angel invests own money, early. A fund invests other people’s money, later and in larger sums.', '₹ 40 lakh against ₹ 30 crore.', 'Taking either of them for a lender.'),
  card('c7', 'Conditional loan', 'Money from a venture fund without fixed interest. The firm pays a royalty on its sales, and pays nothing while it sells nothing.', 'A royalty of 5% on sales, once the product is on the market.', 'Taking it for a plain bank loan.'),
  card('c7', 'Dilution', 'New shares shrink the part held by the old holders.', '80% × 75% = 60% after a round of 25%.', 'Taking 25 off 80.'),
  card('c8', 'Three categories of AIF', 'I: fields to be helped, with venture capital and angel funds. II: private equity and the like. III: complex trading.', 'A hedge fund is in Category III.', 'Putting private equity into Category I.'),
  card('c8', 'Four kinds of crowdfunding', 'Donation, reward, peer-to-peer lending, equity.', 'In India equity by website is not open to the public.', 'Taking all four as allowed.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'A firm sells its invoices to a factor without recourse. One customer cannot pay. What happens?',
    hints: ['What do the words “without recourse” mean?'],
    working: 'Without recourse, the factor cannot come back to the firm.',
    explanation: 'The factor bears the loss. That is why this service costs more than factoring with recourse.',
    choices: [
      ['The firm pays the factor back', 'Described factoring with recourse.', 'Recourse means the right to come back to the seller, and here there is none.', 'key'],
      'The factor bears the loss itself',
      ['The other customers pay a part', 'Made up a rule.', 'Nobody pays for another customer.'],
      ['The firm’s bank covers the loss', 'Brought in a party without any duty.', 'The bank is not a party to the contract.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'An airline takes an aircraft for 4 of its 25 years, may give it back early, and the owner keeps it in repair. What kind of arrangement is this?',
    hints: ['For how much of its life is the aircraft used, and can the contract be ended?'],
    working: 'Short term, an early end and repairs by the owner all point the same way.',
    explanation: 'An operating lease. The owner will let the aircraft to others afterwards, and bears the risk that it goes out of date.',
    choices: [
      ['A finance lease', 'Mixed up the two leases.', 'A finance lease runs for most of the life of the asset and cannot be ended early.', 'key'],
      ['A hire purchase', 'Overlooked that no ownership passes.', 'The airline never becomes the owner.'],
      'An operating lease',
      ['A deferred credit', 'Took it for a purchase.', 'The airline does not buy the aircraft.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'An investor pays ₹ 90 lakh for new shares that make up 15% of a start-up. What was the start-up worth just before the payment, by this deal?',
    hints: ['Work out the worth with the new money first.'],
    working: 'With the money: 90 ÷ 15% = ₹ 600 lakh. Before it: 600 − 90 = ₹ 510 lakh.',
    explanation: '₹ 510 lakh. The ₹ 600 lakh includes the ₹ 90 lakh that has just come in.',
    choices: [
      ['₹ 600 lakh', 'Gave the worth after the payment.', 'The new ₹ 90 lakh is a part of it.', 'key'],
      '₹ 510 lakh',
      ['₹ 690 lakh', 'Added the money instead of taking it off.', 'Before the payment the firm was worth less, and not more.'],
      ['₹ 77 lakh', 'Took 15% off the payment.', 'The 15% is a part of the firm, and not of the payment.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'An Indian company has issued dollar bonds that holders may turn into shares at ₹ 400. The share now sells at ₹ 250, and the rupee has fallen. What must the company expect?',
    hints: ['Would you pay ₹ 400 for a share that sells at ₹ 250?'],
    working: 'Conversion would mean paying ₹ 400 for a share worth ₹ 250. So holders ask for repayment, in dollars that now cost more rupees.',
    explanation: 'It must repay the bonds, and each dollar costs more rupees than when it borrowed. It loses in two ways at once.',
    choices: [
      ['Holders will convert, and the debt will vanish', 'Turned the choice of the holders round.', 'They convert only if the share is worth more than ₹ 400.', 'key'],
      ['Holders will lose their claim, as the price fell', 'Took a right for a duty.', 'They need not convert. The bond remains a debt.'],
      ['Repayment in dollars, at fewer rupees than before', 'Turned the effect of the currency round.', 'When the rupee falls, a dollar costs more rupees.'],
      'Repayment in dollars, at more rupees than before',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'easy',
    text: 'A pooled fund registered with SEBI buys shares in young firms that are not listed, and does not borrow for this. In which group does a venture capital fund of this kind fall?',
    hints: ['Which group holds the funds for fields that the state wants to help?'],
    working: 'Venture capital funds are named under Category I.',
    explanation: 'It is an alternative investment fund of Category I, next to funds for small firms, social ventures and infrastructure.',
    choices: [
      ['Category II funds', 'Took the group of private equity funds.', 'Category II holds funds that fit neither of the other two groups.', 'key'],
      ['Category III funds', 'Took the group of complex trading.', 'Hedge funds belong there.'],
      ['Mutual funds', 'Took a fund for the general public.', 'An alternative investment fund pools money privately.'],
      'Category I funds',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: where does the money come from?'),
  cardsLevel(T, 2, 'Cards: sources, funds and start-ups'),
  questionLevel(T, 3, 'recognition', 'Shares, loans and leases', 10, 0.8, {
    templateIds: ['F15.true-statements-on-shares-and-kept-profit', 'F15.which-long-term-source', 'F15.match-long-term-sources'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 4, 'practice', 'Short-term funds, funds from abroad and start-ups', 10, 0.7, {
    templateIds: ['F15.which-short-term-source', 'F15.true-statements-on-funds-from-abroad', 'F15.who-funds-this-start-up', 'F15.share-of-an-angel-investor'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 5, 'guided', 'Cash out of receivables, and first figures', 8, 0.7, {
    templateIds: ['F15.which-way-to-turn-receivables-into-cash', 'F15.cash-from-a-factor', 'F15.long-term-funds-to-raise'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Rules, platforms and sources from abroad', 10, 0.7, {
    templateIds: ['F15.which-kind-of-crowdfunding', 'F15.three-statements-on-funds-and-platforms', 'F15.which-source-from-abroad', 'F15.three-statements-on-loans-and-leases', 'F15.tf-short-term-funds'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Choose the right source', 8, 0.7, {
    templateIds: ['F15.match-the-money-to-the-need', 'F15.choose-a-way-to-raise-cash', 'F15.advice-for-a-start-up'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Term loan', definition: 'A loan for some years, mostly repaid in instalments.' },
  { term: 'Debenture', definition: 'A written loan to a company, divided into small parts that can be bought and sold.' },
  { term: 'Finance lease', definition: 'A lease for most of the life of an asset, which cannot be ended early.' },
  { term: 'Operating lease', definition: 'A short lease that is easy to end, with repairs mostly left to the owner.' },
  { term: 'Commercial paper', definition: 'An unsecured short-term note that a well-rated company sells at a discount.' },
  { term: 'Inter-corporate deposit', definition: 'A short loan from one company to another.' },
  { term: 'Factoring', definition: 'Handing over trade debts to a finance company for cash, often with ledger and collection.' },
  { term: 'Forfaiting', definition: 'Selling an export claim over some years for cash, without recourse.' },
  { term: 'Securitisation', definition: 'Pooling loans and selling securities that are paid out of them.' },
  { term: 'Depository receipt', definition: 'A paper traded abroad that stands for shares held by a custodian.' },
  { term: 'Bootstrapping', definition: 'Building a business with the founders’ own money and its first sales.' },
  { term: 'Angel investor', definition: 'A wealthy person who puts own money into a very young firm for shares.' },
  { term: 'Venture capital', definition: 'Pooled money invested for shares in young firms with high risk and fast growth.' },
  { term: 'Dilution', definition: 'The shrinking of a holder’s part in a company when new shares go to others.' },
  { term: 'Alternative investment fund', definition: 'A private pool of money from well-informed investors, registered with SEBI.' },
  { term: 'Crowdfunding', definition: 'Raising small sums from many people, mostly through a website.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M4',
    unitTitle: 'Sources of finance and cost of capital',
    title: 'Sources of finance, and money for a start-up',
    summary:
      'Long-term and short-term sources and how to match them with the need, leases, cash out of receivables, money from abroad, and how a start-up is funded stage by stage: angels, venture capital, registered funds, and what crowdfunding may do in India.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
