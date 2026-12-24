/** F05.d2: theory. The functions of SEBI, or its main regulations, in four points; funds compared, or venture capital and private equity, in three. */
import { theoryUnit } from './F01.kit';

interface Story { firm: string; tells: string; share: string; buyer: string }

const STORIES: Story[] = [
  { firm: 'Vindhya Paints Ltd', tells: 'Vindhya Paints Ltd was listed a few weeks ago. Its board has never dealt with SEBI before. Two of its owners would also like to place money of their own in funds.', share: 'Vindhya Paints Ltd', buyer: 'a rival paint maker' },
  { firm: 'the pensioners’ circle of Hubli', tells: 'The pensioners’ circle of Hubli meets on Fridays to talk about money. Several members own listed shares, and one has been offered units of a private fund.', share: 'Tawa Ltd', buyer: 'a foreign group' },
  { firm: 'the family office of the Rao family', tells: 'The Rao family has sold a hospital and set up a small office to look after the money. Its first task is a note on the rules of the market and on private funds.', share: 'Penna Ltd', buyer: 'an investor with many companies' },
  { firm: 'Lotus Garments Ltd', tells: 'Lotus Garments Ltd was listed last month. A fine for a late report has shocked its owners, and they ask what else they have to know.', share: 'Lotus Garments Ltd', buyer: 'a chain of clothing shops' },
  { firm: 'the finance club of a college in Kochi', tells: 'The finance club of a college in Kochi prepares a debate: “Does India need SEBI?” Both sides want facts before they start to argue.', share: 'Barak Ltd', buyer: 'its largest supplier' },
  { firm: 'Chambal Engineers Ltd', tells: 'Chambal Engineers Ltd is listed and thinks of new shares. Its founder has also been asked to join a hedge fund and wants to know how that differs from a mutual fund.', share: 'Chambal Engineers Ltd', buyer: 'a maker of pumps' },
];

export const sebiUnit = theoryUnit('F05', 2, 'Theory: what SEBI does, and funds compared', 'Four points on the functions or the main regulations of SEBI, then three on hedge and mutual funds, venture capital and private equity, or private funds and the public', {
  stories: STORIES,
  conventions: ['Use the rules in force in December 2026.'],
  first: (x) => [
    {
      ask: `Explain to ${x.firm} how SEBI protects investors, develops the market and regulates it, and what can be done against an order of SEBI. Give examples.`,
      title: 'Functions of SEBI',
      points: [
        '**Protecting investors.** SEBI bans insider trading, false trades and misleading statements, demands full disclosure in offer documents, and takes up complaints of investors.',
        '**Developing the market.** It teaches investors, trains and tests those who work in the market, and opens the way for new products and quicker methods, such as holding in demat form and settlement after one working day.',
        '**Regulating the market.** It registers exchanges, brokers, mutual funds, rating agencies and others, lays down how they have to act, inspects them and inquires into breaches.',
        '**Orders and appeal.** After a hearing it may impose a penalty, bar a person from the market or take back gains. Whoever is hurt can appeal to the Securities Appellate Tribunal, and from there on a question of law to the Supreme Court.',
      ],
      guide: ['Protection, with an example', 'Development, with an example', 'Regulation, with an example', 'Orders, and the way of appeal'],
    },
    {
      ask: `Four things happen around ${x.share}, a listed company: it offers new shares to its holders; it loses its largest customer; ${x.buyer} buys shares up to 30% of all votes; and an officer who knows of bad news sells shares before it is out. Say which regulations of SEBI speak to each, and what they ask for.`,
      title: 'Four sets of regulations',
      points: [
        '**Issue of capital and disclosure.** They govern the offer of new shares: who may buy, how the price and the terms are made known, and what the offer document has to say.',
        '**Listing obligations and disclosure.** The company must tell the exchange about the loss of the customer without delay, so that all investors have the news at the same time. They also ask for regular results.',
        `**Acquisition of shares and takeovers.** At 30% ${x.buyer} has gone beyond 25% and must make an open offer to the other holders. They get a chance to sell when control may change.`,
        '**Prohibition of insider trading.** The officer used information that was not public and would move the price. This is barred, and so is passing it on. A heavy penalty may follow.',
      ],
      guide: ['New shares: regulations and what they ask for', 'Lost customer: regulations and prompt disclosure', 'Large stake: regulations and open offer', 'Sale before bad news: regulations and the ban'],
    },
  ],
  second: (x) => [
    {
      ask: `Compare hedge funds and mutual funds for ${x.firm} in three points.`,
      title: 'Hedge fund and mutual fund, any three points',
      points: [
        '**Who may join.** A hedge fund is an alternative investment fund for a limited number of investors with large sums. A mutual fund is open to the public, from a few hundred rupees.',
        '**How the money is invested.** A hedge fund may sell short, use derivatives widely and borrow in order to hold more. A mutual fund has to keep to narrower limits, which spread the risk and leave hardly any room for debt.',
        '**Fees and way out.** The manager of a hedge fund mostly gets a share of the gain besides a yearly fee, and units may be hard to give back. A mutual fund charges expenses within a ceiling, and units of an open-ended scheme can be sold back on any working day.',
      ],
      guide: ['Investors and least sum', 'Freedom of strategy and debt', 'Fees or way out, or another point'],
    },
    {
      ask: 'Compare venture capital and private equity in three points.',
      title: 'Venture capital and private equity',
      points: [
        '**Stage of the firm.** Venture capital goes to young firms with a new product and little or no profit. Private equity goes to grown firms with proven sales.',
        '**Size and control.** A venture capital fund takes mostly smaller stakes in many firms and pays in stages. A private equity fund puts large sums into few firms and often takes control.',
        '**Risk and gain.** Many young firms fail, and a few great successes have to pay for them. In grown firms fewer fail, and the gain comes from better management and growth. Both earn mainly when the stake is sold.',
      ],
      guide: ['Stage of the firm', 'Size of the stake and control', 'Risk, and where the gain comes from'],
    },
    {
      ask: `Somebody offers ${x.firm} units of an alternative investment fund and says: “It is registered with SEBI, so it is safe.” What is wrong with this, and which two things should be read in the placement memorandum first?`,
      title: 'Registration and the memorandum',
      points: [
        '**No guarantee.** Registration means that the fund has to keep the rules, on spread and disclosure for example. SEBI does not judge whether the fund will earn anything, and nobody makes good a loss.',
        '**Strategy and risk.** The memorandum says what the fund buys, whether it borrows and for how long the money is tied up. Unlisted shares cannot be sold quickly, and debt makes losses larger.',
        '**Fees and sharing of the gain.** It also names the yearly fee, the hurdle and the manager’s share above it. Two funds with the same gain may leave quite different sums to their investors.',
      ],
      guide: ['Registration is no guarantee', 'Strategy, debt or time, with the reason', 'Fees and share of the gain, or another point, with the reason'],
    },
  ],
  watch: [
    'Name the **subject** of the regulations. The exact year is not needed.',
    'SEBI looks at disclosure. It does not recommend a share or a fund.',
    'In a comparison, say something about **both** sides in each point.',
  ],
});
