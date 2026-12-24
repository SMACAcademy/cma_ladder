/** F04.d1: theory. Banks against NBFCs, or the tools of the Reserve Bank, in four points; insurers, pensions or intermediaries in three. */
import { theoryUnit } from './F01.kit';

interface Story { firm: string; tells: string; trade: string; saver: string }

const STORIES: Story[] = [
  { firm: 'Sahyadri Finance', tells: 'Sahyadri Finance Ltd lends for used trucks. Its owners wonder whether to stay a finance company or to ask for a licence as a small finance bank. Its 600 workers also ask for a pension plan.', trade: 'loans for used trucks', saver: 'a truck driver with ₹ 3,000 to spare each month' },
  { firm: 'Kosi Credit', tells: 'Kosi Credit Ltd lends to small shops in forty towns. It borrows from banks for a year at a time. A new director comes from a bank and asks many questions. The staff would like a pension plan.', trade: 'loans to small shops', saver: 'a shopkeeper with ₹ 5,000 to spare each month' },
  { firm: 'Periyar Housing Finance', tells: 'Periyar Housing Finance Ltd gives home loans for twenty years. Overnight rates have risen, and its bankers want more interest. The board asks for a short note on the financial system.', trade: 'home loans', saver: 'a nurse who puts aside ₹ 8,000 a month' },
  { firm: 'Teesta Farm Credit', tells: 'Teesta Farm Credit Ltd lends for tractors and pumps. A flood has hit two districts, and many borrowers cannot pay. The company thinks about insurance, and about where its own money comes from.', trade: 'loans for tractors and pumps', saver: 'a tea grower who saves after each harvest' },
  { firm: 'Hooghly Leasing', tells: 'Hooghly Leasing Ltd buys machines and leases them to printers. It has never taken deposits. A customer asks to open a savings account with it. The staff handbook has to explain why this cannot be done.', trade: 'the leasing of machines', saver: 'a printer who saves ₹ 10,000 a month' },
  { firm: 'Vembanad Microfinance', tells: 'Vembanad Microfinance Ltd gives small loans to groups of women who run stalls. It wants to grow, and it prepares a talk for new members of its board who come from other trades.', trade: 'small loans to groups', saver: 'a stall owner who can spare ₹ 500 a week' },
];

export const housesUnit = theoryUnit('F04', 1, 'Theory: banks, NBFCs and the Reserve Bank', 'Four points on banks and NBFCs or on the tools of the Reserve Bank, then three on insurance, pensions or intermediaries', {
  stories: STORIES,
  conventions: ['Use the rules in force in December 2026.'],
  first: (x) => [
    {
      ask: `${x.firm} is a non-banking financial company (NBFC). Explain when a company is an NBFC, and give three things that a bank may offer but an NBFC may not.`,
      title: 'NBFC and bank',
      points: [
        `**Principal business.** A company is an NBFC if finance is its main business: financial assets are more than 50% of total assets less intangible assets, and income from them is more than 50% of gross income. For ${x.firm} the business is ${x.trade}.`,
        '**Demand deposits.** A bank opens savings and current accounts from which money can be drawn at any time. An NBFC may not. If its certificate allows public deposits at all, they are for a fixed time.',
        '**Cheques.** A bank is a part of the payment system, and its customers write cheques on it. An NBFC cannot issue cheques drawn on itself.',
        '**Deposit insurance.** Deposits in a bank are insured up to a limit for each depositor. Deposits with an NBFC have no such cover, and registration with the Reserve Bank is no guarantee.',
      ],
      guide: ['Both tests of more than 50% stated', 'Demand deposits: banks only', 'Cheques drawn on itself: banks only', 'Deposit insurance: banks only'],
    },
    {
      ask: `The lenders of ${x.firm} say that “the Reserve Bank has made money dear”. Explain four tools with which the Reserve Bank can make money dearer or scarcer, and say in which direction each is moved.`,
      title: 'Four tools of the Reserve Bank',
      points: [
        '**Repo rate.** The Reserve Bank lends to banks for a short time against securities. A **higher** rate makes this money dearer, and banks pass the cost on to those who borrow from them.',
        '**Cash reserve ratio.** Banks keep a share of their deposits as cash with the Reserve Bank. A **higher** ratio leaves them less to lend.',
        '**Open market operations.** The Reserve Bank **sells** Government securities outright. Buyers pay with money, which leaves the system for long.',
        '**Standing facilities.** The deposit window forms the floor and the emergency loan window the ceiling of overnight rates. If both are **raised** with the repo rate, the whole band moves up.',
      ],
      guide: ['Repo rate: raised', 'Cash reserve ratio: raised', 'Open market operations: securities sold', 'Floor and ceiling of the band: raised'],
    },
  ],
  second: (x) => [
    {
      ask: `Show with the example of ${x.saver} which three things an intermediary changes between a saver and a borrower.`,
      title: 'What an intermediary changes',
      points: [
        `**Size.** The savings of ${x.saver} are small. Together with those of many others they make up a large loan.`,
        '**Time.** The saver wants to reach the money soon, while a borrower needs it for years. The intermediary keeps some cash ready and lends the rest for longer.',
        '**Risk.** A saver who lends to one borrower may lose everything. The intermediary checks its borrowers, spreads the loans and bears the first losses itself.',
      ],
      guide: ['Size: small savings pooled', 'Time: short savings, long loans', 'Risk: checked, spread and borne'],
    },
    {
      ask: 'Distinguish defined benefit, defined contribution and pay-as-you-go pensions. Say in each case who bears the risk.',
      title: 'Three kinds of pension',
      points: [
        '**Defined benefit.** A formula with pay and years of service fixes the pension. The sponsor must find the money, so the sponsor bears the risk of poor returns and of long lives.',
        '**Defined contribution.** Only the payments in are fixed. The pension depends on what the fund grows to, so the member bears the risk of the investments.',
        '**Pay-as-you-go.** No fund is built up. Those who work pay the pensions of the same year, so workers and the State bear the risk that there are more pensioners for each worker.',
      ],
      guide: ['Defined benefit: formula, risk on the sponsor', 'Defined contribution: payments fixed, risk on the member', 'Pay-as-you-go: no fund, risk on workers and the State'],
    },
    {
      ask: `Fire, flood and illness can hurt the borrowers of ${x.firm}. Explain how insurance works, and name two dangers that an insurer must guard against.`,
      title: 'How insurance works',
      points: [
        '**Sharing of losses.** Many people pay a small premium, and those few who suffer a loss are paid from it. With large numbers the losses of a year can be foreseen well.',
        '**Adverse selection.** If all pay the same, mostly those with a high chance of loss will join. The insurer asks questions and charges by risk.',
        '**Moral hazard.** Those who are fully covered may take less care. The insurer lets them bear a part of each loss.',
      ],
      guide: ['Many share the losses of a few', 'Adverse selection, with a remedy', 'Moral hazard, with a remedy'],
    },
  ],
  watch: [
    'More than 50% is asked for **both** assets and income, and intangible assets come off first.',
    'Do not say that an NBFC takes no deposits at all. Some may take them, for a fixed time.',
    'Say **who bears the risk** wherever you describe a plan or a loan.',
  ],
});
