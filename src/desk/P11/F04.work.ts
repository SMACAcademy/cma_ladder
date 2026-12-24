/** F04.d2: theory. The work of the Reserve Bank, or the functions of a bank, in four points; kinds of NBFC, prudential rules or regulators in three. */
import { theoryUnit } from './F01.kit';

interface Story { firm: string; tells: string; client: string; group: string }

const STORIES: Story[] = [
  { firm: 'the editors of a school magazine', tells: 'The editors of a school magazine in Nashik plan a special issue on money. They have visited a bank and a finance company, and now have more questions than before.', client: 'a grower of grapes', group: 'a bank, an insurer and a mutual fund' },
  { firm: 'the trainees of Malabar Bank', tells: 'Forty trainees join Malabar Bank in July. Before they are sent to the branches, they are to learn who does what in the financial system.', client: 'a maker of coir mats', group: 'a bank, a stockbroker and a manager of pension money' },
  { firm: 'the directors of Konkan Foods', tells: 'Konkan Foods Ltd has always lived on its own profits. Its directors want to borrow for the first time and ask for a plain guide to banks, finance companies and those who watch them.', client: 'Konkan Foods Ltd', group: 'an insurer, a finance company and a mutual fund' },
  { firm: 'the members of a farmers’ society', tells: 'A farmers’ society in Bihar keeps its money with a bank and borrows from a finance company. At the yearly meeting its members ask who controls these bodies.', client: 'a dairy with ninety cows', group: 'a bank, an insurer and a manager of pension money' },
  { firm: 'a new member of a town council', tells: 'A new member of a town council has to decide on loans and deposits of the town. The member has been a nurse for twenty years and has never dealt with finance.', client: 'a workshop that repairs buses', group: 'a finance company, a stockbroker and an insurer' },
  { firm: 'the staff of Vaigai Tools', tells: 'Vaigai Tools Ltd explains its yearly accounts to its staff. This year they have asked for an hour on banks and the Reserve Bank, as the company has taken new loans.', client: 'Vaigai Tools Ltd', group: 'a bank, a mutual fund and a manager of pension money' },
];

export const workUnit = theoryUnit('F04', 2, 'Theory: what the Reserve Bank, banks and NBFCs do', 'Four points on the work of the Reserve Bank or of a bank, then three on kinds of NBFC, prudential rules or regulators', {
  stories: STORIES,
  conventions: ['Use the rules in force in December 2026.'],
  first: (x) => [
    {
      ask: `Explain to ${x.firm} four functions of the Reserve Bank of India, with an example of each.`,
      title: 'Functions of the Reserve Bank',
      points: [
        '**Money and prices.** It issues bank notes and steers the amount and the price of money. When prices rise too fast, for example, the repo rate is raised, on a vote of the Monetary Policy Committee.',
        '**Banker to Governments.** It keeps their accounts, bridges short gaps by ways and means advances, and manages their debt. It holds the auctions of Government securities, for example.',
        '**Banker to banks, and their supervisor.** Banks keep reserves with it and can borrow from it when cash runs short. It grants licences, inspects banks and NBFCs and can restrict one that is in trouble.',
        '**Foreign exchange and payments.** It holds the foreign exchange reserves and buys or sells dollars when the rupee swings too much. It also authorises payment systems, such as those for cards.',
      ],
      guide: ['Notes and monetary policy, with an example', 'Banker and debt manager of Governments, with an example', 'Banker to banks and supervisor, with an example', 'Foreign exchange or payments, with an example'],
    },
    {
      ask: `Describe the functions of a commercial bank under the heads of deposits, lending, payments and other services. Show with the example of ${x.client} how each is of use.`,
      title: 'Functions of a commercial bank',
      points: [
        `**Deposits.** A bank takes current, savings and fixed deposits. The takings of ${x.client} are safe in a current account and can be drawn at any time. What is not needed soon earns more in a fixed deposit.`,
        '**Lending.** Cash credit and overdraft pay for daily needs, and interest runs only on what is drawn. A term loan pays for a machine or a building and is repaid over years. Bills can be discounted before they fall due.',
        `**Payments.** Cheques, cards and electronic transfers move money without cash. ${x.client[0]?.toUpperCase()}${x.client.slice(1)} can pay suppliers and wages from the account and be paid by customers far away.`,
        '**Other services.** For a fee the bank gives guarantees, opens letters of credit, collects dues, lets lockers or sells insurance as an agent. In a guarantee it pays only if the customer fails.',
      ],
      guide: ['Deposits: kinds and use', 'Lending: at least two forms, with their use', 'Payments: ways and use', 'Other services: at least two, with their use'],
    },
  ],
  second: (x) => [
    {
      ask: 'Name three different kinds of non-banking financial company (NBFC), and say what each of them does.',
      title: 'Three kinds of NBFC, any that apply',
      points: [
        '**Investment and credit company.** This is the most common kind. It lends, for example for trucks or shops, or holds shares and bonds as its main business.',
        '**Microfinance institution.** It gives small loans without security to households with low incomes, often to members of a group.',
        '**Factor.** It buys the trade debts of firms, pays them at once and collects from their customers. Other kinds are housing finance companies, infrastructure finance companies, core investment companies, account aggregators and platforms for loans between persons.',
      ],
      guide: ['First kind, with its business', 'Second kind, with its business', 'Third kind, with its business'],
    },
    {
      ask: 'Describe three prudential rules that keep a lender such as an NBFC sound, and give the reason for each.',
      title: 'Three prudential rules, any that apply',
      points: [
        '**Enough own money.** Capital must reach a set share of the loans, weighted by their risk, or debt may be only a set multiple of the owners’ funds. Losses then fall on the owners before they reach the lenders.',
        '**Honest accounts of bad loans.** A loan that is overdue for a set time has to be shown as non-performing. Its interest is not booked before it is received, and a provision is made. Otherwise profits would look better than they are.',
        '**Limits for one borrower.** Loans to a single borrower or group may not go beyond a share of the capital. The failure of one customer then cannot bring down the lender.',
      ],
      guide: ['Capital or a limit on debt, with the reason', 'Bad loans shown and provided for, with the reason', 'Limit for one borrower or another rule, with the reason'],
    },
    {
      ask: `One group owns ${x.group}. Explain why there is more than one regulator, which regulators this group has to deal with, and why the Reserve Bank gives no guarantee for a company that it has registered.`,
      title: 'Several regulators, and no guarantee',
      points: [
        '**Why several.** Each kind of business has dangers of its own: withdrawals at a bank, unfair trades in securities, claims many years ahead in insurance. Rules and staff have to fit them. Regulation follows the business and not the owner.',
        `**Who they are.** ${named(x.group)}`,
        '**No guarantee.** A regulator sets rules and watches whether they are kept. It does not run the company and cannot rule out losses. A promise to pay for them would tempt owners and lenders to take less care.',
      ],
      guide: ['Different dangers, rules by the business', 'The right regulator for each of the three', 'Rules and supervision, but no promise to pay'],
    },
  ],
  watch: [
    'Give an **example** for each function. A bare list earns only a part of the marks.',
    'The Central Government sets the inflation target. The Monetary Policy Committee sets the repo rate.',
    'Registration of an NBFC is not a guarantee of its deposits.',
  ],
});

/** The regulator of each member of the group, in the order of the text. */
function named(group: string): string {
  const who: [RegExp, string][] = [
    [/a bank/, 'The bank is under the Reserve Bank of India.'],
    [/a finance company/, 'The finance company is an NBFC and is also under the Reserve Bank of India.'],
    [/an insurer/, 'The insurer is under IRDAI.'],
    [/a mutual fund/, 'The mutual fund is under SEBI.'],
    [/a stockbroker/, 'The stockbroker is under SEBI.'],
    [/a manager of pension money/, 'The manager of pension money is under PFRDA, if the money belongs to the National Pension System.'],
  ];
  return who
    .map(([seen, says]) => ({ at: group.search(seen), says }))
    .filter((r) => r.at >= 0)
    .sort((a, b) => a.at - b.at)
    .map((r) => r.says)
    .join(' ');
}
