/** F06.d1: theory. Markets, or ways to issue shares, in four points; book building, bonds or money from abroad in three. */
import { theoryUnit } from './F01.kit';

interface Story { firm: string; tells: string; need: string; loan: string }

const STORIES: Story[] = [
  { firm: 'Tapti Ceramics Ltd', tells: 'Tapti Ceramics Ltd is not yet listed. It makes tiles, has earned profits for nine years, and its three founders hold all the shares.', need: '₹ 240 crore for a second kiln', loan: 'a kiln from Italy' },
  { firm: 'Nilgiri Diagnostics Ltd', tells: 'Nilgiri Diagnostics Ltd runs forty laboratories. An early investor wants to leave, and the company itself needs new equipment.', need: '₹ 180 crore for new laboratories', loan: 'scanners made in Germany' },
  { firm: 'Hooghly Boats Ltd', tells: 'Hooghly Boats Ltd builds ferries. Its orders have doubled, and its owners have put in all that they have.', need: '₹ 320 crore for a larger yard', loan: 'engines from Finland' },
  { firm: 'Deccan Seeds Ltd', tells: 'Deccan Seeds Ltd breeds seeds for dry land. Its board has never raised money outside the family and asks for a clear introduction.', need: '₹ 150 crore for cold stores and research', loan: 'laboratory machines from Japan' },
  { firm: 'Chambal Kitchens Ltd', tells: 'Chambal Kitchens Ltd makes steel kitchens and wants to grow into the south. Its bankers say that it now needs more owners’ money.', need: '₹ 210 crore for two new plants', loan: 'presses from Korea' },
  { firm: 'Aravalli Textiles Ltd', tells: 'Aravalli Textiles Ltd weaves cloth for uniforms. A new finance director wants the board to understand the capital market before it decides anything.', need: '₹ 275 crore for modern looms', loan: 'looms from Switzerland' },
];

export const issuesUnit = theoryUnit('F06', 1, 'Theory: markets, issues and bonds', 'Four points on the two markets or the ways to issue shares, then three on book building, bonds or money from abroad', {
  stories: STORIES,
  conventions: ['Use the rules in force in December 2026.'],
  first: (x) => [
    {
      ask: `Explain to the board of ${x.firm} the difference between the primary and the secondary market, and show how each needs the other.`,
      title: 'Primary and secondary market',
      points: [
        `**Primary market.** Here new securities are sold for the first time. If ${x.firm} issues shares to raise ${x.need}, this is the market it goes to, and the money goes to the company.`,
        '**Secondary market.** Here holders sell existing securities to one another, mostly on a stock exchange. The company gets nothing, however large the trade is.',
        '**Primary needs secondary.** Few people would pay for a new share if they could never sell it again. The prices on the exchange also show what new shares can cost.',
        '**Secondary needs primary.** Without new issues there would be nothing to trade. New companies bring new choice and more depth to the exchange.',
      ],
      guide: ['Primary market, and who gets the money', 'Secondary market, and who gets the money', 'Why new issues need trading', 'Why trading needs new issues'],
    },
    {
      ask: `${x.firm} needs ${x.need}. Compare an initial public offering, a rights issue, a private placement and an offer for sale. Say which of them can bring this money.`,
      title: 'Ways to issue shares',
      points: [
        '**Initial public offering.** The company offers shares to the public for the first time and is then listed. This can bring large sums from many buyers, but takes time and calls for full disclosure.',
        '**Rights issue.** New shares go to present holders in proportion. Control does not change if all take part. It helps only as far as these holders have money.',
        '**Private placement.** Securities are offered to a small number of chosen persons by an offer letter, without any advertisement. It is quicker and cheaper than a public offer.',
        '**Offer for sale.** Present holders sell their own shares. The money goes to them, so this way alone brings the company nothing. With the other three the company itself receives money.',
      ],
      guide: ['Initial public offering', 'Rights issue', 'Private placement', 'Offer for sale, and that it brings the company nothing'],
    },
  ],
  second: (x) => [
    {
      ask: 'Explain how the price is found in book building, and what the green shoe option is for.',
      title: 'Book building and the green shoe option',
      points: [
        '**Bids in a band.** The company names a price band and not a price. The cap is at most 20% above the floor. Buyers state how many shares they want and at which price.',
        '**Cut-off price.** The bids are added up from the highest price down. The price at which they first cover the whole issue is the cut-off, and in the usual method all successful bidders pay it.',
        '**Green shoe option.** Up to 15% more shares are borrowed from earlier holders and allotted. If the price falls after listing, the stabilising agent buys shares back with the money for up to thirty days. If it does not fall, the company issues the extra shares.',
      ],
      guide: ['Band and bids', 'How the cut-off price is found', 'Green shoe option: extra shares, purchases, end'],
    },
    {
      ask: 'Why does the price of a bond fall when market rates rise? Explain it with an example, and say which bonds fall most.',
      title: 'Rates and prices of bonds',
      points: [
        '**Fixed cash.** A bond pays the same coupon to the end, whatever the market does. An 8% bond of ₹ 1,000 pays ₹ 80 a year.',
        '**Example.** If new bonds of the same quality pay 10%, a buyer can get ₹ 100 for ₹ 1,000 elsewhere. The old bond finds buyers only at a price below ₹ 1,000, at which it too yields 10%.',
        '**Which fall most.** Among bonds with the same coupon and yield, those with more years to run fall more, since the low coupon is suffered for longer. Bonds without a coupon react most strongly for a given life, as all their cash comes at the end.',
      ],
      guide: ['The cash of a bond is fixed', 'An example with figures', 'Long bonds and bonds without a coupon'],
    },
    {
      ask: `To buy ${x.loan}, ${x.firm} could also raise money abroad. Compare a depository receipt, a bond in dollars and a rupee bond sold abroad, above all as to the exchange rate.`,
      title: 'Three ways to money from abroad',
      points: [
        '**Depository receipt.** It stands for shares that lie with a custodian in India. Nothing has to be repaid, so the company bears no exchange risk on a debt. The holders share in its profits.',
        '**Bond in dollars.** The interest rate may be low, but interest and principal are due in dollars. If the rupee falls, the debt grows in rupees. Income in dollars would soften this.',
        '**Rupee bond sold abroad.** This is called a masala bond. The company owes a fixed number of rupees, and the investor bears the risk that the rupee falls. The investor will ask for a higher rate in return.',
      ],
      guide: ['Depository receipt, and that nothing is repaid', 'Dollar bond, and who bears the risk', 'Rupee bond, and who bears the risk'],
    },
  ],
  watch: [
    'Say each time **who gets the money**: the company, or a holder who sells.',
    'A green shoe option can slow a fall. It does not guarantee the price.',
    'A Eurobond need not be in euros. The word means that it is sold outside the home market of its currency.',
  ],
});
