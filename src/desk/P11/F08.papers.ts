/** F08.d1: theory. Loans between banks and repo, or the four short papers, in four points; bills and notes, Government securities or a choice in three. */
import { theoryUnit } from './F01.kit';

interface Story { firm: string; tells: string; spare: string; goods: string }

const STORIES: Story[] = [
  { firm: 'Godavari Sugars Ltd', tells: 'Godavari Sugars Ltd sells most of its sugar in winter. In spring it has more cash than it needs, and in autumn too little.', spare: '₹ 60 crore for three months', goods: 'sugar worth ₹ 40 lakh' },
  { firm: 'Meridian Cooperative Bank', tells: 'Meridian Cooperative Bank has a new treasury desk. Its manager wants every member of the staff to know the short-term markets.', spare: '₹ 25 crore until next week', goods: 'office furniture worth ₹ 12 lakh' },
  { firm: 'Silverline Mutual Fund', tells: 'Silverline Mutual Fund plans a scheme that will hold nothing but short papers. The trustees ask what these papers are.', spare: '₹ 300 crore for up to a year', goods: 'computers worth ₹ 18 lakh' },
  { firm: 'Narmada Engineering Ltd', tells: 'Narmada Engineering Ltd has been paid in advance for a large order. The money will be needed step by step over the next year.', spare: '₹ 110 crore, falling month by month', goods: 'castings worth ₹ 55 lakh' },
  { firm: 'the Coral Trust', tells: 'The Coral Trust runs schools. Fees come in twice a year, and salaries go out each month. Its treasurer has only used a savings account so far.', spare: '₹ 14 crore for five months', goods: 'uniforms worth ₹ 9 lakh' },
  { firm: 'Himgiri Airports Ltd', tells: 'Himgiri Airports Ltd will pay for a new terminal in nine months and has just sold bonds for it. Until then the money lies idle.', spare: '₹ 450 crore for nine months', goods: 'baggage belts worth ₹ 70 lakh' },
];

export const papersUnit = theoryUnit('F08', 1, 'Theory: the money market and its papers', 'Four points on loans between banks or on the four short papers, then three on trade bills, Government bonds or a choice', {
  stories: STORIES,
  conventions: ['Use the rules in force in December 2026.'],
  first: (x) => [
    {
      ask: `Explain to ${x.firm} what the money market is, how call, notice and term money differ, and how a repo is different from all three.`,
      title: 'The market, and loans within it',
      points: [
        '**Money market.** It deals in funds for up to one year, in large sums, between banks, funds, companies and the Government. It is a network of dealers and has no fixed place.',
        '**Call and notice money.** Call money is lent overnight, and notice money for up to 14 days. Both are unsecured and are open to banks and primary dealers.',
        '**Term money.** It is unsecured too, but runs for more than 14 days, up to one year. Companies may lend here, and larger finance companies may lend and borrow.',
        '**Repo.** The borrower sells securities and agrees to buy them back at a price fixed now. In substance it is a loan with security, so its rate is mostly lower. For the lender it is a reverse repo.',
      ],
      guide: ['Money market: term, size, parties', 'Call and notice money', 'Term money', 'Repo as a loan with security'],
    },
    {
      ask: `In time ${x.firm} will have cash to place in short papers. Describe treasury bills, commercial paper, certificates of deposit and cash management bills: who issues each, for how long, and how the buyer earns.`,
      title: 'Four short papers',
      points: [
        '**Treasury bills.** The Centre issues them for 91, 182 or 364 days. They pay no interest. The buyer earns the difference between the lower price and the face value.',
        '**Commercial paper.** Large, well-rated companies issue it for seven days to one year. It is unsecured and sold at a discount, which is larger if the rating is weaker.',
        '**Certificates of deposit.** Banks issue them for seven days to one year, at a discount or with interest. Unlike a term deposit they can be sold on.',
        '**Cash management bills.** The Centre uses them for passing gaps of less than 91 days. In all other ways they are like treasury bills.',
      ],
      guide: ['Treasury bills: issuer, term, earning', 'Commercial paper: issuer, term, earning', 'Certificates of deposit: issuer, term, earning', 'Cash management bills: issuer, term, earning'],
    },
  ],
  second: (x) => [
    {
      ask: `A supplier has sold ${x.goods} to ${x.firm} on credit. Compare a bill of exchange with a promissory note for this debt, and say how the supplier could get cash before the due date.`,
      title: 'Bill, note and discounting',
      points: [
        `**Bill of exchange.** The supplier, as drawer, orders ${x.firm}, the drawee, to pay the sum on a date. It binds the buyer once the buyer has accepted it by signing.`,
        `**Promissory note.** Here ${x.firm} itself, as maker, promises in writing and without conditions to pay the sum. It needs no acceptance, as the debtor has signed it from the start.`,
        '**Discounting.** The supplier passes the paper to a bank before the due date. The bank pays the sum less its interest for the days that are left, and collects the full sum later.',
      ],
      guide: ['Bill: an order, drawer and drawee', 'Note: a promise, made by the debtor', 'Discounting before the due date'],
    },
    {
      ask: 'What are Government securities? Name their main kinds, and say from which risk they are regarded as free and which risk remains.',
      title: 'Government securities',
      points: [
        '**Meaning.** They are debts of the Centre or of a State that can be traded. The Reserve Bank sells them by auction and keeps the records.',
        '**Kinds.** Treasury bills and cash management bills are short and come from the Centre alone. Dated securities of the Centre run for years, mostly with a coupon each half-year. The States issue bonds of their own.',
        '**Risk.** In rupees they are regarded as free of the risk of default. Their price still falls when market rates rise, and long bonds fall most. Someone who has to sell early may therefore lose.',
      ],
      guide: ['Meaning, and the part of the Reserve Bank', 'Main kinds', 'No risk of default, but a risk of price'],
    },
    {
      ask: `Assume that ${x.firm} has spare cash of ${x.spare}. Which three questions should it ask before it places the money? Give an example for each.`,
      title: 'Three questions before placing cash',
      points: [
        '**How safe is it?** Spare cash is kept for later payments and not for a large gain. A treasury bill rests on the State, and commercial paper on one company and its rating.',
        '**When is the cash needed?** The paper should fall due just before. If it has to be sold earlier, the price of that day counts, which may be lower.',
        '**What does it bring for each day?** Rates have to be compared on the same basis, such as actual days and a year of 365. A higher rate mostly means more risk, so the sum should be spread.',
      ],
      guide: ['Safety, with an example', 'Time and the chance to sell, with an example', 'Return on a like basis, with an example'],
    },
  ],
  watch: [
    'A repo has the form of a sale but the substance of a **loan with security**.',
    'Treasury bills come from the **Centre** only. States issue bonds.',
    'A bill of exchange is an order. A promissory note is a promise.',
  ],
});
