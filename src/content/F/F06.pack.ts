/** F06 Capital market: instruments and ways to issue them: the topic pack, a theory topic. */
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F06';

const concepts: Concept[] = [
  { id: 'c1', title: 'Primary and secondary market', oneLiner: 'New securities bring the issuer money. Old ones only change hands.', links: ['c4', 'c3'] },
  { id: 'c2', title: 'Shares, debt and mixtures', oneLiner: 'Convertibles and warrants stand between lending and owning.', links: ['c3', 'c4'] },
  { id: 'c3', title: 'Price and yield of a bond', oneLiner: 'The cash is fixed. So when the market rate rises, the price falls.', links: ['c2', 'c7'] },
  { id: 'c4', title: 'Ways to bring out an issue', oneLiner: 'Public, rights, bonus, preferential, placement, offer for sale.', links: ['c1', 'c5'] },
  { id: 'c5', title: 'Book building', oneLiner: 'Bids within a band show at which price the whole issue can be sold.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Green shoe option', oneLiner: 'Up to 15% extra shares, to soften a fall in the first thirty days.', links: ['c5', 'c4'] },
  { id: 'c7', title: 'Money from abroad', oneLiner: 'Receipts, dollar bonds and rupee bonds. Who bears a fall of the rupee?', links: ['c3', 'c2'] },
];

// ---------------------------------------------------------------- the worked examples

/** A rights issue: one new share for every five held. */
export const RIGHTS = { held: 5, price: 320, offer: 200 };
export const AFTER = (RIGHTS.held * RIGHTS.price + RIGHTS.offer) / (RIGHTS.held + 1);
/** An issue with a green shoe option, shares in lakh. */
export const SHOE = { base: 40, price: 300, extra: 15, bought: 4 };
export const LENT = (SHOE.base * SHOE.extra) / 100;
export const NEW_SHARES = SHOE.base + LENT - SHOE.bought;
/** Money for the company in ₹ crore. */
export const MONEY = (NEW_SHARES * SHOE.price) / 100;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Shares of a listed company worth ₹ 40 crore were traded on the exchange today. How much of this went to the company?',
    hints: ['Who were the sellers?'],
    working: 'The shares were old ones. Holders sold them to other buyers, so the price went to those holders.',
    explanation: 'Nothing. Trading on the exchange is the secondary market. A company gets money only for new shares.',
    choices: [
      ['₹ 40 crore', 'Took each trade for a sale by the company.', 'The company sold its shares once, when they were new.', 'key'],
      'Nothing',
      ['The premium over the face value', 'Thought of the accounts of a new issue.', 'A premium arises for the company only when it issues shares.'],
      ['Half of it, as a fee for listing', 'Invented a fee.', 'A company pays the exchange for being listed, and gets no part of the trades.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A company offers 60 lakh shares by book building. At ₹ 110 there are bids for 25 lakh shares, at ₹ 105 for a further 30 lakh, and at ₹ 100 for a further 45 lakh. Which price sells the whole issue at the best price?',
    hints: ['Who bid ₹ 110 will also buy at ₹ 100. Add up from the top.'],
    working: '₹ 110: 25 lakh. ₹ 105: 25 + 30 = 55 lakh. ₹ 100: 55 + 45 = 100 lakh. Only at ₹ 100 is the demand 60 lakh or more.',
    explanation: '₹ 100. At ₹ 105 the demand of 55 lakh falls short of 60 lakh.',
    choices: [
      ['₹ 105', 'Took the nearest demand to 60 lakh.', 'At ₹ 105 five lakh shares would be left over.', 'key'],
      '₹ 100',
      ['₹ 110', 'Took the best bid.', 'Only 25 lakh shares are wanted at this price.'],
      ['₹ 104', 'Took the average of all bids.', 'The price is set where the demand covers the issue.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      'The **capital market** deals in long-term funds: shares, and debt for more than one year. It has two halves that need one another.',
      '- In the **primary market** new securities are sold. The issuer gets the money.',
      '- In the **secondary market** holders sell to one another, mostly on an exchange. The issuer gets nothing, but its owners can leave when they want.',
      '',
      '**What is sold**',
      '- **Equity shares** carry votes and what is left of the profit. **Preference shares** carry a fixed dividend that comes first.',
      '- **Debentures and bonds** carry interest and are repaid. A **deep discount bond** has no interest. It is sold far below what it pays at the end.',
      '- **Convertible debentures** turn into shares: **compulsorily** on a set date, or **optionally**, if the holder wishes.',
      '- A **warrant** is a right to buy a share later at a set price. Attached to a secured note, it can be sold apart from it.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Price and yield of a bond**',
      'A bond of ₹ 1,000 with a coupon of 8% pays ₹ 80 a year, whatever happens in the market. If new bonds of the same quality pay 10%, nobody will give ₹ 1,000 for ₹ 80 a year. The price falls until the buyer earns 10% as well. So **price and yield move in opposite directions**, and long bonds move more than short ones with the same coupon.',
      '- **Current yield** = interest of one year ÷ price. At ₹ 960 it is 80 ÷ 960 = 8.33%.',
      '- **Yield to maturity** also counts the gain or loss on repayment.',
      '- The quoted price is mostly **clean**. The buyer pays in addition the interest since the last coupon, as the next coupon will be the buyer’s in full.',
      '',
      '**Money from abroad**',
      '- A **depository receipt** stands for shares that lie with a custodian in India. American receipts trade in the United States, global ones elsewhere.',
      '- A **Eurobond** is sold outside the country in whose currency it is written. It need not be in euros.',
      '- A **foreign currency convertible bond** pays low interest and may turn into shares.',
      '- A **masala bond** is written in rupees and sold abroad.',
      '',
      'The question to ask is: **who bears a change in the exchange rate?** With a dollar bond it is the Indian issuer. With a rupee bond it is the investor abroad.',
      '',
      'Example: 6% on a dollar loan, with the dollar rising from ₹ 90 to ₹ 93. In rupees: 1.06 × 93 ÷ 90 − 1 = 9.53%.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Ways to bring securities to buyers',
      head: ['Way', 'Who buys?', 'Who gets the money?'],
      rows: [
        ['Initial public offering', 'The public, for the first time', 'Company for new shares, sellers for old ones'],
        ['Further public offer', 'The public, from a listed company', 'Company, and holders who sell along'],
        ['Rights issue', 'Present holders in proportion', 'Company'],
        ['Bonus issue', 'Present holders, without payment', 'Nobody, as reserves become capital'],
        ['Preferential issue', 'Chosen persons, listed company', 'Company'],
        ['Qualified institutions placement', 'Large institutions, listed company', 'Company'],
        ['Private placement', 'Chosen persons, by an offer letter', 'Company'],
        ['Offer for sale on the exchange', 'Anyone, through a window of the exchange', 'The holders who sell'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: a rights issue',
    md: [
      `A share stands at ₹ ${RIGHTS.price}. Holders may buy one new share at ₹ ${RIGHTS.offer} for every ${RIGHTS.held} held.`,
      '',
      `1. Five old shares: 5 × ₹ ${RIGHTS.price} = ₹ 1,600`,
      `2. With the new one: ₹ 1,600 + ₹ ${RIGHTS.offer} = ₹ 1,800 for 6 shares`,
      `3. Price after the issue: ₹ 1,800 ÷ 6 = **₹ ${AFTER}**`,
      `4. A right to one new share is worth ₹ ${AFTER} − ₹ ${RIGHTS.offer} = **₹ ${AFTER - RIGHTS.offer}**, which is ₹ ${(AFTER - RIGHTS.offer) / RIGHTS.held} for each old share.`,
      '',
      `Who takes up the offer or sells the right loses nothing. Who does neither loses ₹ ${RIGHTS.price - AFTER} on each old share.`,
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Book building**',
      'In a **fixed price issue** the company names the price beforehand. In **book building** it names a **band**, and buyers bid within it. The top may be 5% to 20% above the floor. The bids are added up from the top, and the price at which they first cover the issue is the **cut-off price**. In the usual method all successful bidders pay this one price. Small investors may bid “at cut-off”.',
      'Until the price is known the offer document is a **red herring prospectus**. **Anchor investors** are institutions that commit themselves shortly before the offer opens. **Reverse book building** turns the method round: when promoters want to take a company off the exchange, the other holders name the price at which they would sell.',
      '',
      '**Split of a book-built issue on the main board** (company with the usual record of profits, rules of December 2026):',
      '- at least 35% for retail individual investors, who bid for ₹ 2 lakh or less,',
      '- at least 15% for non-institutional investors,',
      '- at most 50% for qualified institutional buyers. Up to 60% of this part may go to anchor investors.',
      '',
      'If less than 90% of a public issue is subscribed, the money goes back. **Underwriters** can insure the issuer against this.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'example',
    title: 'Worked example: a green shoe option',
    md: [
      `A company issues ${SHOE.base} lakh shares at ₹ ${SHOE.price}. The **stabilising agent**, a lead manager, borrows ${SHOE.extra}% more from the promoters: ${LENT} lakh shares. All ${SHOE.base + LENT} lakh are allotted. The agent keeps the money for the extra shares in a special account.`,
      '',
      `In the first thirty days of trading the price dips, and the agent buys ${SHOE.bought} lakh shares. This supports the price. These shares go back to the promoters.`,
      '',
      `1. Still owed to the promoters: ${LENT} − ${SHOE.bought} = ${LENT - SHOE.bought} lakh shares`,
      `2. The company issues them at ₹ ${SHOE.price}. New shares in all: ${SHOE.base} + ${LENT - SHOE.bought} = **${NEW_SHARES} lakh**`,
      `3. Money for the company: ${NEW_SHARES} lakh × ₹ ${SHOE.price} = **₹ ${MONEY} crore**`,
      '',
      'If the price had only risen, the agent would have bought nothing, and the company would have issued all 6 lakh.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why are holders asked first in a rights issue?**',
      'New shares are mostly sold below the market price. If strangers got them, value would pass from the old holders to the strangers, and the old holders’ share of the votes would shrink too.',
      'Offered in proportion, the gain on the new shares just makes up for the fall in the old ones.',
      'If the holders agree by a special resolution, others may be chosen. Then rules on the price have to protect them.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Primary market', 'New securities are sold and the issuer gets the money.', 'A new issue of bonds by a power company.', 'Thinking that each trade on the exchange pays the company.'),
  card('c1', 'Secondary market', 'Holders sell existing securities to one another.', '100 shares sold on the exchange.', 'Calling it needless. Without it few would buy new shares.'),
  card('c1', 'Merchant banker, underwriter, registrar', 'Manages the issue. Takes unsold shares. Handles applications and lists of holders.', 'Three tasks, three fees.', 'Taking the merchant banker for a guarantor of the price.'),
  card('c2', 'Compulsorily or optionally convertible?', 'By duty on a set date, or by the holder’s choice.', '20 shares after two years; or 10 shares or ₹ 1,000.', 'Giving the choice to the company.'),
  card('c2', 'Deep discount bond', 'No interest. Sold far below face value.', '₹ 20,000 now, ₹ 1,00,000 later.', 'Thinking that its price is steady.'),
  card('c2', 'Warrant', 'A right to buy a share later at a set price.', 'One share at ₹ 200 until March.', 'Taking it for a share.'),
  card('c2', 'Conversion premium', '(Price of debenture − value of its shares) ÷ value of its shares.', '(1,100 − 1,000) ÷ 1,000 = 10%.', 'Dividing by the price of the debenture.'),
  card('c3', 'Price and yield', 'They move in opposite directions.', 'Market rate up from 8% to 10%: an 8% bond falls.', 'Thinking that the coupon changes.'),
  card('c3', 'Current yield', 'Interest of one year ÷ price.', '80 ÷ 960 = 8.33%.', 'Adding the gain on repayment. That belongs to the yield to maturity.'),
  card('c3', 'Clean price and full price', 'Full price = clean price + interest since the last coupon.', 'Quote ₹ 98 + ₹ 1.50 = ₹ 99.50.', 'Letting the seller go without the interest.'),
  card('c4', 'Rights issue', 'New shares for present holders in proportion.', 'One for five at ₹ 200.', 'Letting the right lapse. It can be used or sold.'),
  card('c4', 'Price after a rights issue', '(old shares × price + offer price) ÷ all shares.', '(5 × 320 + 200) ÷ 6 = ₹ 300.', 'Taking the plain average of the two prices.'),
  card('c4', 'Offer for sale', 'Holders sell their own shares. The company gets nothing.', 'The Government sells 4% of a listed company.', 'Counting it as new capital.'),
  card('c4', 'Placement with qualified institutions', 'A listed company sells new shares to large institutions only.', 'Money within days.', 'Mixing it up with a private placement by an unlisted company.'),
  card('c5', 'Cut-off price', 'The highest price at which bids cover the whole issue.', 'Add up the bids from the top.', 'Taking the price with the most bids.'),
  card('c5', 'Red herring prospectus', 'The offer document before the price is known.', 'It names a band or a floor.', 'Thinking that it is a false document.'),
  card('c6', 'Green shoe option', 'Up to 15% extra shares, borrowed first, to support the price for up to thirty days.', '40 lakh + 6 lakh.', 'Taking it for a guarantee of the issue price.'),
  card('c7', 'Masala bond', 'A rupee bond sold abroad.', 'The investor abroad bears a fall of the rupee.', 'Thinking that the issuer owes dollars.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A debenture of ₹ 1,000 may be exchanged for 8 shares or repaid in money. From which share price on does the exchange pay?',
    hints: ['At which price are 8 shares worth ₹ 1,000?'],
    working: '₹ 1,000 ÷ 8 = ₹ 125.',
    explanation: 'Above ₹ 125 the eight shares are worth more than the money.',
    choices: [
      ['Above ₹ 100', 'Assumed ten shares.', 'Eight shares at ₹ 100 are worth only ₹ 800.', 'key'],
      ['Above ₹ 1,000', 'Took the face value for the price of one share.', 'Eight shares would then be worth ₹ 8,000.'],
      'Above ₹ 125',
      ['Above ₹ 80', 'Multiplied by the wrong figure.', 'Eight shares at ₹ 80 are worth ₹ 640.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'Two bonds of ₹ 1,000 each pay 8% a year. Bond S is repaid in one year, and Bond L in ten years. The market rate for both goes from 8% to 9%. The annuity factor for ten years at 9% is 6.418, and the present value factor is 0.422. What happens?',
    hints: ['Work out the value of each at 9%.'],
    working: 'S: 1,080 ÷ 1.09 = ₹ 991. L: 80 × 6.418 + 1,000 × 0.422 = 513 + 422 = ₹ 935.',
    explanation: 'Both fall, S by about ₹ 9 and L by about ₹ 65. The longer the money is tied up below the market rate, the more is lost.',
    choices: [
      ['Both fall by ₹ 10, as the rate rose by 1%', 'Took one year’s difference in interest for both.', 'With L, the difference counts for ten years.', 'key'],
      ['S falls by about ₹ 65 and L by about ₹ 9', 'Exchanged the two.', 'The short bond is repaid soon, so it moves little.'],
      ['Both rise, since the market pays more', 'Turned the effect round.', 'The coupon stays at 8%, below what others now pay.'],
      'S falls by about ₹ 9 and L by about ₹ 65',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'A company with 10,00,000 shares gives one bonus share for every two held. How much money comes in, and how many shares are there afterwards?',
    hints: ['Does anybody pay for a bonus share?'],
    working: 'New shares: 10,00,000 ÷ 2 = 5,00,000. In all: 15,00,000. Nobody pays.',
    explanation: 'No money comes in, and there are 15,00,000 shares. Reserves have become share capital.',
    choices: [
      ['₹ 50,00,000, and 15,00,000 shares', 'Counted the face value of ₹ 10 as cash.', 'The capital rises by this sum, but it comes out of the reserves.', 'key'],
      'No money, and 15,00,000 shares',
      ['No money, and 30,00,000 shares', 'Took two new shares for each old one.', 'It is one new share for two old ones.'],
      ['No money, and 10,00,000 shares', 'Thought that nothing changes.', 'The number of shares does rise.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'An issue of 80 lakh shares at ₹ 250 has a green shoe option of 12 lakh shares. After listing the price stays above ₹ 250 throughout. How much money does the company receive in all, before costs?',
    hints: ['Has the agent any reason to buy in the market?'],
    working: 'The agent buys nothing. The company issues 12 lakh shares more. (80 + 12) lakh × ₹ 250 = ₹ 230 crore.',
    explanation: '₹ 230 crore. With a strong price the option brings the company more capital.',
    choices: [
      ['₹ 200 crore', 'Left out the extra shares.', 'The promoters must get back what they lent, and it comes from new shares.', 'key'],
      ['₹ 170 crore', 'Took the extra shares off.', 'They come on top of the issue.'],
      '₹ 230 crore',
      ['₹ 30 crore', 'Counted the extra shares alone.', 'The issue itself brings in ₹ 200 crore.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'An Indian company without income in dollars can borrow for a year at 5% in dollars or at 8.5% in rupees. By how much may the dollar rise before the dollar loan becomes the dearer one?',
    hints: ['Set 1.05 × (new rate ÷ old rate) equal to 1.085.'],
    working: '1.085 ÷ 1.05 − 1 = 3.33%.',
    explanation: 'By about 3.33%. If the dollar rises more than this, the low rate has been outweighed.',
    choices: [
      ['By 3.50%', 'Took the difference between the two rates.', 'Interest too is paid at the new rate, so divide.', 'key'],
      ['By 13.93%', 'Multiplied the two growth factors.', '1.05 × 1.085 answers no question here.'],
      ['By 8.50%', 'Took the rupee rate alone.', 'The dollar loan also bears 5%.'],
      'By about 3.33%',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from issue to trading'),
  cardsLevel(T, 2, 'Cards: securities and issues'),
  questionLevel(T, 3, 'recognition', 'Name the market, the security, the way', 10, 0.8, {
    templateIds: ['F06.in-which-market-is-this-deal', 'F06.name-the-security', 'F06.match-way-of-issue-and-meaning', 'F06.which-way-of-issue-is-this', 'F06.three-statements-on-the-two-markets'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 8, 0.7, { templateIds: ['F06.current-yield-of-a-bond', 'F06.shares-for-each-group-of-bidders', 'F06.what-the-company-gets-from-an-issue'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Bonds, conversion and rights', 8, 0.7, { templateIds: ['F06.price-with-interest-since-the-last-coupon', 'F06.extra-price-paid-through-a-convertible', 'F06.price-after-a-rights-issue'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Book building and price support', 8, 0.7, { templateIds: ['F06.true-of-book-building', 'F06.price-found-by-book-building', 'F06.cases-of-price-support', 'F06.shares-issued-after-a-green-shoe'] }),
  questionLevel(T, 7, 'medium', 'Bonds and money from abroad', 8, 0.7, { templateIds: ['F06.true-of-prices-of-bonds', 'F06.fair-price-of-a-depository-receipt', 'F06.tf-money-from-abroad', 'F06.cost-of-a-dollar-bond-in-rupees'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Capital market', definition: 'The market for shares and for debt of more than one year.' },
  { term: 'Primary market', definition: 'The market in which new securities are sold.' },
  { term: 'Secondary market', definition: 'The market in which existing securities change hands.' },
  { term: 'Coupon', definition: 'The interest that a bond pays, as a percentage of its face value.' },
  { term: 'Yield to maturity', definition: 'The yearly return of a buyer who holds a bond to the end, with interest and the gain or loss on repayment.' },
  { term: 'Accrued interest', definition: 'Interest that has built up since the last coupon and that the buyer of a bond pays to the seller.' },
  { term: 'Rights issue', definition: 'An offer of new shares to present holders in proportion to what they hold.' },
  { term: 'Offer for sale', definition: 'A sale of shares by present holders. The money goes to them.' },
  { term: 'Price band', definition: 'The range between floor and cap within which bids are made.' },
  { term: 'Cut-off price', definition: 'The highest price at which the bids cover the whole issue.' },
  { term: 'Green shoe option', definition: 'A right to allot extra shares, used to steady the price in the first weeks of trading.' },
  { term: 'Depository receipt', definition: 'A certificate, traded abroad, that stands for shares held by a custodian.' },
  { term: 'Masala bond', definition: 'A bond of an Indian issuer, written in rupees and sold abroad.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M2',
    unitTitle: 'Institutions and instruments in financial markets',
    title: 'Capital market: instruments and ways to issue them',
    summary:
      'The primary and the secondary market, shares, bonds and convertibles, price and yield, the ways to bring out an issue, book building and the green shoe option, and money raised abroad.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
