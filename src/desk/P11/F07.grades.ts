/** F07.d2: theory. How a rating comes about, or depositories for and against, in four points; users of ratings, rolling settlement or the work of an exchange in three. */
import { theoryUnit } from './F01.kit';

interface Story { firm: string; tells: string; paper: string; good: string; bad: string }

const STORIES: Story[] = [
  { firm: 'Godavari Pipes Ltd', tells: 'Godavari Pipes Ltd wants to sell debentures to the public for the first time. Its shares are listed, but some old holders still have paper certificates.', paper: 'debentures of ₹ 150 crore', good: 'steady orders from towns that need water pipes', bad: 'much debt from the last expansion' },
  { firm: 'Mahanadi Cold Stores Ltd', tells: 'Mahanadi Cold Stores Ltd keeps fish and fruit for traders. It plans to sell bonds in place of a bank loan, and its owners want to understand the market first.', paper: 'bonds of ₹ 90 crore', good: 'long contracts with large traders', bad: 'high bills for power, which change from month to month' },
  { firm: 'Zelam Textiles Ltd', tells: 'Zelam Textiles Ltd exports towels. Its bank has advised it to sell notes in the market. A new director asks how strangers can come to trust the company.', paper: 'notes of ₹ 60 crore', good: 'low debt and careful managers', bad: 'two foreign buyers that take most of its output' },
  { firm: 'Satpura Hospitals Ltd', tells: 'Satpura Hospitals Ltd runs nine hospitals and needs money for a tenth. A listed company since last year, it still explains to its doctors how shares and bonds are traded.', paper: 'debentures of ₹ 220 crore', good: 'full wards and regular income', bad: 'a dispute over the land of one hospital' },
  { firm: 'Kaveri Seafoods Ltd', tells: 'Kaveri Seafoods Ltd freezes and sells prawns. Some of its bonds have been sold to savers, who often write to the company with questions about the market.', paper: 'bonds of ₹ 75 crore', good: 'a well-known brand', bad: 'catches that vary with the weather' },
  { firm: 'Narmada Solar Ltd', tells: 'Narmada Solar Ltd sells power from sunlight to three States. It wants to borrow for fifteen years, and its young finance team has never been through a rating.', paper: 'bonds of ₹ 400 crore', good: 'contracts that fix the price for twenty years', bad: 'one State that often pays late' },
];

export const gradesUnit = theoryUnit('F07', 2, 'Theory: the road to a rating, and the market’s machinery', 'Four points on how a rating is made or on the merits of depositories, then three on the users of ratings, rolling settlement or the stock exchange', {
  stories: STORIES,
  conventions: ['Use the rules in force in December 2026.'],
  first: (x) => [
    {
      ask: `${x.firm} asks an agency to rate its ${x.paper}. The agency finds ${x.good}, but also ${x.bad}. Describe the road to the rating in four steps, and show where these findings come in.`,
      title: 'The road to a rating',
      points: [
        `**Mandate and papers.** ${x.firm} chooses an agency registered with SEBI, agrees on the fee and hands over accounts, plans and the terms of the issue.`,
        `**Study.** Analysts look at the business, the industry, the management and the figures, such as debt against own funds and profit against interest. They also meet the managers. The good point, ${x.good}, speaks for payment in time. The weak one, ${x.bad}, speaks against it.`,
        '**Decision.** A rating committee, and not the single analyst, weighs these points and settles the symbol. The issuer is told and may ask for a review if it brings new facts.',
        '**Publication and watch.** An accepted rating is published with its reasons. Until the debt has been repaid, the agency goes on watching the issuer and may raise or lower the grade.',
      ],
      guide: ['Mandate, fee and papers', 'Study, with both findings in their place', 'Decision by a committee, and review', 'Publication, and watch until repayment'],
    },
    {
      ask: `Some old holders of ${x.firm} do not trust demat accounts. Give them three merits of the depository system and one weak point, each with a reason.`,
      title: 'Depositories: merits and a weak point',
      points: [
        '**Safety.** Entries cannot be torn, lost in the post or forged like certificates, and there are no bad deliveries because of a signature that does not match.',
        '**Speed and cost.** A transfer is made by an instruction, without sending paper to the company. This is what makes settlement after one working day possible.',
        '**Ease.** Shares, bonds and units of funds lie in one account. Bonus shares are credited by themselves, and a new address has to be given only once.',
        '**A weak point.** The system depends on computers and on honest participants. A holder pays yearly charges and must guard passwords and signed instructions, since a false transfer is made just as quickly as a true one.',
      ],
      guide: ['First merit, with the reason', 'Second merit, with the reason', 'Third merit, with the reason', 'A weak point, with the reason'],
    },
  ],
  second: (x) => [
    {
      ask: `Of what use is the rating of its ${x.paper} to ${x.firm}, to a buyer and to the market as a whole?`,
      title: 'Who gains from a rating?',
      points: [
        '**The issuer.** A good grade makes the name known to buyers who have never dealt with the company, and lowers the interest that it has to offer. A weak grade shows where it has to improve.',
        '**The buyer.** A small investor could not study the accounts of each borrower. One symbol sums up the risk that payment is late or fails, and makes different issues easy to compare.',
        '**The market.** Yields can be set by risk, so that weak borrowers pay more than sound ones. Regulators and funds can also tie their limits to grades, for example investment grade only.',
      ],
      guide: ['Use for the issuer', 'Use for the buyer', 'Use for the market'],
    },
    {
      ask: 'What is rolling settlement? State two of its benefits compared with one settlement for all trades of a week.',
      title: 'Rolling settlement and its benefits',
      points: [
        '**Meaning.** The trades of each day are settled apart from those of all other days, a fixed number of working days later. With T+1, trades of Monday are settled on Tuesday and those of Tuesday on Wednesday.',
        '**Less risk.** Between trade and settlement a price may move and one side may fail. With one day in place of up to a week, less can happen, and fewer trades are open at the same time.',
        '**Quicker money and shares.** Sellers have their money and buyers their shares sooner and on every working day. It also leaves less room for bets that are built up over a week without any payment.',
      ],
      guide: ['Meaning, with T+1', 'Less risk, with the reason', 'Quicker money and shares, or fewer bets, with the reason'],
    },
    {
      ask: `Explain three services that a stock exchange gives to ${x.firm} and to those who hold its securities.`,
      title: 'Services of a stock exchange',
      points: [
        '**A ready market.** Holders can sell on any trading day without looking for a buyer themselves. For this reason people are more willing to buy new securities at all.',
        '**Prices for all to see.** Orders of many buyers and sellers meet, and the price shows what they think a security is worth. The company learns from it what new capital would cost.',
        '**Rules and watch.** Listed companies must publish results and important events, and brokers have to keep the rules. The exchange looks out for unusual trades and may stop trading in a security.',
      ],
      guide: ['Ready market', 'Open prices', 'Rules, disclosure and watch'],
    },
  ],
  watch: [
    'A rating is an **opinion**. It is neither a guarantee nor advice to buy.',
    'The committee of the agency decides on the grade, and SEBI has no part in it.',
    'A depository keeps securities. An exchange brings orders together. Do not mix the two.',
  ],
});
