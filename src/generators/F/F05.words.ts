/** F05 word templates: alternative investment funds and their categories, strategies of hedge funds, and SEBI with its powers and rules. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './finance.shared';

const DATE = 'Rules in force in December 2026.';

// ---------------------------------------------------------------- c1 what an AIF is

const AIF_FACTS: Fact[] = [
  fact('An alternative investment fund pools money privately and invests it by a stated policy.', 'An alternative investment fund offers its units to the public by a prospectus.', 'Its money comes by private placement from a limited circle of investors.'),
  fact('An alternative investment fund must hold a certificate of SEBI.', 'An alternative investment fund needs no certificate, as it does not turn to the public.', 'Private does not mean free of rules. Registration comes before the first investor.'),
  fact('An alternative investment fund may take money from Indian and from foreign investors.', 'An alternative investment fund may take money from Indian investors only.', 'The definition names both. For foreign money the rules on foreign exchange have to be kept as well.'),
  fact('An alternative investment fund can be set up as a trust, a company or a limited liability partnership.', 'An alternative investment fund can be set up as a company only.', 'Most of them in India are trusts.'),
  fact('A mutual fund is not an alternative investment fund.', 'A mutual fund is an alternative investment fund for small investors.', 'Mutual funds have regulations of their own and are open to the public.'),
  fact('A family trust for the benefit of relatives is not an alternative investment fund.', 'A family trust for the benefit of relatives must register as an alternative investment fund.', 'The regulations leave out family trusts, trusts for the welfare of employees and some others.'),
  fact('A large minimum investment keeps most small savers out of alternative investment funds.', 'A small minimum investment makes alternative investment funds a product for every saver.', 'The risks are high and the money is tied up for years, so the rules aim at those who can bear a loss.'),
  fact('Money in a close-ended fund is as a rule tied up until the fund ends.', 'Money in a close-ended fund can be drawn out on any working day.', 'The fund holds assets that cannot be sold quickly.'),
  fact('The placement memorandum tells an investor about strategy, risks and fees.', 'The placement memorandum guarantees a least return to the investor.', 'It is a document of disclosure. No return is guaranteed.'),
];

const FUND_FACTS: Fact[] = [
  fact('A mutual fund may advertise its schemes to the public.', 'An alternative investment fund may advertise its schemes to the public.', 'Alternative funds raise money by private placement only.'),
  fact('An alternative fund of Category III may borrow to invest more, within limits.', 'An alternative fund of Category II may borrow freely to invest more.', 'Only Category III uses borrowing as a part of its strategy. The first two may borrow for short gaps.'),
  fact('An alternative fund often holds shares that are not listed.', 'An alternative fund may hold only shares that are listed.', 'Young firms and private equity deals are its usual field.'),
  fact('The value of an unlisted share in a fund has to be estimated.', 'The value of an unlisted share in a fund can be read from a stock exchange.', 'There is no daily price, so independent valuers have to be used.'),
  fact('A fund for young firms expects many of its investments to fail.', 'A fund for young firms expects each of its investments to bring a small, sure gain.', 'A few great successes have to pay for the failures.'),
  fact('The manager of an alternative fund must keep own money in the fund.', 'The manager of an alternative fund may take fees and need not invest anything.', 'This continuing interest brings the aims of manager and investors closer together.'),
  fact('The money promised to a fund is often called for in parts.', 'The money promised to a fund always has to be paid in full on the first day.', 'The manager calls for money when a deal has been found. Idle money would lower the return.'),
  fact('A venture capital fund mostly earns when it sells its stake.', 'A venture capital fund mostly earns from interest paid each month.', 'Young firms seldom pay out cash. The gain comes with a listing or a sale.'),
];

// ---------------------------------------------------------------- c2 categories

type Cat = 'one' | 'two' | 'three' | 'none';
const categories = classifyTemplate<Cat>({
  id: 'F05.which-category-of-fund',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    one: { label: 'Category I', means: 'Category I holds funds for fields that are thought good for society or the economy, such as young firms, small firms and infrastructure.' },
    two: { label: 'Category II', means: 'Category II holds funds that fit neither of the others, such as private equity and debt funds without borrowing for investment.' },
    three: { label: 'Category III', means: 'Category III holds funds with complex trading strategies, which may use borrowing and derivatives.' },
    none: { label: 'Not such a fund at all', means: 'Mutual funds, family trusts and trusts for employees are left out of these regulations.' },
  },
  ask: 'Under the regulations of SEBI on alternative investment funds, where does it belong?',
  hints: ['Does the fund serve a favoured field, trade with complex strategies, do neither, or fall outside the rules?'],
  items: [
    item('A fund that buys shares of firms in their first years', 'one', 'two', 'Venture capital funds are in Category I.'),
    item('A fund that finances toll roads and power lines', 'one', 'two', 'Infrastructure is a favoured field.'),
    item('A fund that invests in small and medium enterprises', 'one', 'two', 'Funds for such enterprises are in Category I.'),
    item('A fund of angel investors for start-ups', 'one', 'three', 'Angel funds are a part of Category I.'),
    item('A fund with a social aim, such as schools for poor children', 'one', 'none', 'Social impact funds are in Category I.'),
    item('A private equity fund that buys large stakes in grown firms', 'two', 'one', 'No special favour is attached to it, and it does not borrow in order to invest.'),
    item('A fund that lends to companies by buying their unlisted debentures', 'two', 'three', 'Debt funds are in Category II.'),
    item('A hedge fund that buys some shares and sells others short', 'three', 'two', 'A complex trading strategy is described.'),
    item('A fund that borrows to trade in futures for quick gains', 'three', 'two', 'Borrowing and derivatives are the marks of this category.'),
    item('A mutual fund with two lakh small investors', 'none', 'two', 'Mutual funds have regulations of their own.'),
    item('A trust set up by a retired doctor for the grandchildren of the family', 'none', 'two', 'Family trusts are left out.'),
    item('A gratuity trust for the workers of a mill', 'none', 'one', 'Trusts for the benefit of employees are left out.'),
  ],
});

const matchCategories = matchTemplate({
  id: 'F05.match-fund-and-mark',
  conceptId: 'c2',
  difficulty: 'medium',
  intro: 'Match each kind of fund with what marks it out.',
  heads: ['Fund', 'Mark'],
  hints: ['Look at the stage of the firm, the way of earning and the aim.'],
  pairs: [
    ['Venture capital fund', 'New products and business models, mostly in unlisted firms'],
    ['Angel fund', 'Accredited investors choose start-up by start-up'],
    ['Private equity fund', 'Large stakes in firms that are past their first years'],
    ['Hedge fund', 'Long and short positions, often with borrowing'],
    ['Infrastructure fund', 'Roads, ports and power, with a long life'],
    ['Social impact fund', 'A gain for society beside, or in place of, a gain in money'],
    ['Debt fund of Category II', 'Unlisted debentures and similar claims'],
    ['Special situation fund', 'Loans and assets in trouble'],
  ],
});

// ---------------------------------------------------------------- c3 conditions

const RULE_FACTS: Fact[] = [
  fact('A scheme of an alternative investment fund as a rule needs a corpus of ₹ 20 crore.', 'A scheme of an alternative investment fund as a rule needs a corpus of ₹ 2 lakh.', 'The least size keeps out schemes too small to carry their costs. Social impact funds may be smaller, and angel funds have rules of their own.'),
  fact('An ordinary investor must put at least ₹ 1 crore into an alternative investment fund.', 'An ordinary investor may start with ₹ 500 a month in an alternative investment fund.', 'The high entry sum aims at people who can bear a loss. The rule has exceptions, among them accredited investors.'),
  fact('A scheme may have at most 1,000 investors, not counting accredited ones.', 'A scheme may have any number of ordinary investors.', 'A fund with countless investors would no longer be private.'),
  fact('Funds of Category I and II are close-ended.', 'Funds of Category I and II let investors come and go every day.', 'Their assets are hard to sell, so the money must stay for the agreed time.'),
  fact('Funds of Category I and II run for at least three years.', 'Funds of Category I and II must end within one year.', 'Building up a firm takes time.'),
  fact('Funds of Category III may be open-ended or close-ended.', 'Funds of Category III must be close-ended.', 'They often hold listed securities, which can be sold to pay out an investor.'),
  fact('A large majority of the investors by value must agree before a close-ended fund may run longer.', 'The manager alone may let a close-ended fund run longer.', 'Investors who counted on an end must have a say.'),
  fact('A fund of Category I or II may put at most 25% of its investable funds into one company.', 'A fund of Category I or II may put all its investable funds into one company.', 'The limit makes it spread its risk. Some funds for accredited investors may go further.'),
  fact('The continuing interest of the manager must be an investment and not a fee given up.', 'The continuing interest of the manager may be met by giving up a part of the fee.', 'Only money at risk makes the manager share a loss.'),
];

const CONDITIONS = [`${DATE} Usual conditions for a scheme: corpus of at least ₹ 20 crore; at least ₹ 1 crore from each investor, or ₹ 25 lakh from employees and directors of the fund or its manager; at most 1,000 investors; Category I and II for three years or more. In one company: at most 25% of the investable funds in Category I and II, and 10% in Category III. Continuing interest in Category I and II: 2.5% of the corpus or ₹ 5 crore, whichever is lower. Unless stated, no investor is accredited or works for the fund, and no special fund is meant.`];
const RULE_SCENES: Scene[] = [
  { stem: 'A new Category II scheme has 30 investors with ₹ 50 lakh each. What is wrong with it?', correct: 'Each sum is too small, and so is the corpus', wrong: [err('Only the corpus is too small', 'Overlooked the least sum for each investor.', '₹ 50 lakh is below ₹ 1 crore.', true), err('Only each single sum is too small', 'Did not add up the corpus.', '30 × ₹ 50 lakh = ₹ 15 crore, below ₹ 20 crore.'), err('Nothing, as 30 investors are allowed', 'Looked at the number alone.', 'The number is fine. Two other conditions are not met.')], why: '30 × ₹ 50 lakh is ₹ 15 crore. This is less than ₹ 20 crore, and ₹ 50 lakh is less than ₹ 1 crore.' },
  { stem: 'A Category I scheme has 15 investors with ₹ 2 crore each and is to end after two years. What has to change?', correct: 'The time, which must be three years or more', wrong: [err('The corpus, which is below the least sum', 'Did not add up the corpus.', '15 × ₹ 2 crore = ₹ 30 crore, which is enough.', true), err('The number, as 15 investors are too few', 'Took the upper limit for a lower one.', 'The rule names a greatest number, and no least one.'), err('The sums, which are above the limit', 'Took the least sum for a ceiling.', '₹ 1 crore is a minimum. More is welcome.')], why: 'Corpus and sums are fine, but two years is shorter than the least time.' },
  { stem: 'A Category II fund with ₹ 200 crore of investable funds wants to put ₹ 60 crore into one steel company. What should the manager know?', correct: 'The limit is ₹ 50 crore for one company', wrong: [err('The limit is ₹ 20 crore for one company', 'Used the limit of Category III.', '10% holds for Category III. For Category II it is 25%.', true), err('The limit is ₹ 100 crore for one company', 'Used the wider limit of special funds.', 'Half is open only to large funds for accredited investors.'), err('There is no limit if investors agree', 'Took the limit for a matter of taste.', 'The rule binds the manager whatever single investors say.')], why: '25% of ₹ 200 crore is ₹ 50 crore.' },
  { stem: 'The seven years of a Category II fund are over, but two good firms cannot yet be sold. Investors with 95% of the value agree to one more year. May the fund go on?', correct: 'Yes, as a large majority by value has agreed', wrong: [err('No, as every single investor would have to agree', 'Asked for all votes.', 'A large majority by value is enough.', true), err('No, as a close-ended fund must never run on', 'Took the end as fixed for ever.', 'The rules allow a longer time with the consent of investors.'), err('Yes, as the manager may decide this alone', 'Left out the investors.', 'The consent is what makes it possible.')], why: 'The rules let a close-ended fund add up to two years if a large majority of its investors, counted by value, agrees. 95% is far above any such line.' },
  { stem: 'A manager with a corpus of ₹ 100 crore in a Category II fund offers to give up ₹ 2.5 crore of fees as the continuing interest. Is this enough?', correct: 'No, own money has to be invested', wrong: [err('Yes, as 2.5% of the corpus is reached', 'Looked at the amount alone.', 'The amount is right, but the form is not.', true), err('No, as ₹ 5 crore would be needed', 'Took the higher of the two figures.', 'The lower one counts, which is ₹ 2.5 crore here.'), err('Yes, as fees given up are money too', 'Took a fee given up for an investment.', 'The regulations rule this out in so many words.')], why: 'The rule asks for an investment in the fund. A fee given up is not at risk with the fund.' },
  { stem: 'A Category III scheme with a corpus of ₹ 40 crore has 1,150 investors. 200 of them are accredited investors. Is the number allowed?', correct: 'Yes, as 950 of them are counted', wrong: [err('No, as 1,150 is above 1,000', 'Counted the accredited investors.', 'They are left out when the number is counted.', true), err('No, as 200 is the limit for all', 'Used the limit for a private company.', 'A scheme may have up to 1,000 investors.'), err('Yes, as Category III has no limit', 'Invented an exception.', 'The limit holds for each scheme of these funds.')], why: '1,150 − 200 = 950, which is not above 1,000. Accredited investors may also put in less than ₹ 1 crore.' },
  { stem: 'A Category II fund wants to borrow half as much again as its corpus, in order to buy more shares for five years. What do the rules say?', correct: 'It may borrow only for short gaps', wrong: [err('It may borrow, as the plan is long-term', 'Took a long time for a reason.', 'Category II may not use debt in order to invest more.', true), err('It may borrow up to twice its corpus', 'Invented a limit.', 'Debt for investment is not open to Category II at all.'), err('It may never borrow, even for a day', 'Made the rule stricter than it is.', 'A short gap in cash may be bridged within narrow limits.')], why: 'Borrowing as a strategy belongs to Category III. The other two may bridge a temporary need for some days.' },
  { stem: 'A driver employed by the manager of a fund wants to invest ₹ 30 lakh in it. An outside teacher wants to do the same. Whom may the fund accept?', correct: 'The driver only, as an employee', wrong: [err('Both, as ₹ 30 lakh is enough for all', 'Used the lower sum for everybody.', 'The least sum of ₹ 25 lakh is for employees and directors only.', true), err('Neither, as ₹ 1 crore is needed by all', 'Overlooked the lower sum for employees.', 'Employees and directors of the fund or its manager may start with ₹ 25 lakh.'), err('The teacher only, as an outsider', 'Turned the rule round.', 'The lower sum is for insiders of the fund.')], why: 'For employees and directors of the fund or its manager ₹ 25 lakh is enough. An outsider needs ₹ 1 crore.' },
];

// ---------------------------------------------------------------- c4 angel, venture, private equity

type Money = 'angel' | 'venture' | 'equity' | 'hedge';
const stages = classifyTemplate<Money>({
  id: 'F05.which-fund-would-do-this',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    angel: { label: 'Angel fund', means: 'An angel fund lets wealthy, experienced people back start-ups, each choosing the single firms.' },
    venture: { label: 'Venture capital fund', means: 'A venture capital fund builds up a set of young firms with new ideas and helps to run them.' },
    equity: { label: 'Private equity fund', means: 'A private equity fund buys large stakes in grown firms, improves them and sells after some years.' },
    hedge: { label: 'Hedge fund', means: 'A hedge fund trades in the markets with long and short positions and often with borrowing.' },
  },
  ask: 'Which fund would do this most likely?',
  hints: ['Idea, young firm, grown firm, or trading in the market?'],
  items: [
    item('Asks each of its members whether to join in a stake of ₹ 40 lakh in a start-up', 'angel', 'venture', 'Members decide on each single firm.'),
    item('Brings together retired managers who put small parts of their wealth into first ideas', 'angel', 'venture', 'Rich persons with experience back firms at the very start.'),
    item('Buys stakes in twenty young firms with new technology and sits on their boards', 'venture', 'equity', 'A set of young firms, with help in running them.'),
    item('Gives a two-year-old software firm money for growth in three steps, each tied to a goal', 'venture', 'angel', 'Money in stages is usual for young firms with high risk.'),
    item('Expects that out of ten firms six will fail and one will pay for all', 'venture', 'equity', 'Such odds belong to young firms with new ideas.'),
    item('Buys 60% of a family-owned biscuit maker of thirty years, to modernise and sell it', 'equity', 'venture', 'A grown firm is taken over in large part.'),
    item('Takes a listed company private, closes weak branches and lists it again', 'equity', 'hedge', 'It changes the firm itself and stays for years.'),
    item('Puts ₹ 900 crore into a chain of hospitals that already earns well', 'equity', 'venture', 'A large stake in a proven business.'),
    item('Sells shares of one car maker short and buys those of another', 'hedge', 'equity', 'Long and short positions are combined.'),
    item('Buys and sells currencies within days, with borrowed money', 'hedge', 'venture', 'Quick trades with debt are described.'),
  ],
});

const ANGEL_NOTE = [`${DATE} Angel funds: money only from accredited investors, at least five of them before the first close; ₹ 10 lakh to ₹ 25 crore for each company; at least two accredited investors in each investment.`];
const ANGEL_SCENES: Scene[] = [
  { stem: 'An angel fund has signed up four accredited investors with ₹ 3 crore each. May it declare its first close?', correct: 'No, a fifth accredited investor is missing', wrong: [err('Yes, as ₹ 12 crore is more than enough', 'Looked for a least corpus.', 'The number of investors is the condition here.', true), err('No, as the corpus has to be ₹ 20 crore', 'Used the rule for other funds.', 'Angel funds have a chapter of their own.'), err('Yes, as two investors are enough', 'Used the number for a single investment.', 'Two are needed for each investment, and five for the first close.')], why: 'At least five accredited investors must be on board before the first close.' },
  { stem: 'An angel fund finds a start-up that needs ₹ 6 lakh. All its investors are keen. What stands in the way?', correct: 'The sum is below the least investment', wrong: [err('The sum is above the greatest investment', 'Turned the limit round.', '₹ 6 lakh is a small sum here.', true), err('A start-up may not take money from funds', 'Invented a ban.', 'Start-ups are just what angel funds are made for.'), err('All investors may not be of one opinion', 'Invented a rule.', 'At least two must join. More are welcome.')], why: 'For each company ₹ 10 lakh is the least sum.' },
  { stem: 'An angel fund offers its investors a stake in a start-up. Only one of them wants to join, with ₹ 1 crore. May the fund go ahead?', correct: 'No, at least two must take part', wrong: [err('Yes, as ₹ 1 crore is within the limits', 'Looked at the sum alone.', 'The number of investors in the deal counts as well.', true), err('No, as all investors have to join in', 'Asked for everybody.', 'Each investor chooses. Two are enough.'), err('Yes, as angels decide one by one', 'Overlooked the second person.', 'Each one decides alone, but the deal needs two.')], why: 'Each investment needs contributions from at least two accredited investors.' },
  { stem: 'A founder with an idea and no sales asks a private equity fund for ₹ 30 lakh. The fund refuses, although it likes the idea. Why?', correct: 'It wants large stakes in proven firms', wrong: [err('It may lend money, but never buy shares', 'Took it for a bank.', 'Private equity funds buy shares above all.', true), err('It invests only in firms owned by States', 'Invented a rule.', 'Its field is private firms.'), err('It has to share its money among the poor', 'Took it for a charity.', 'The fund works for a return.')], why: 'The cost of checking and guiding a tiny firm is too high for a fund that invests hundreds of crores. Angels fit better.' },
  { stem: 'A venture capital fund gives a young firm ₹ 2 crore now and promises ₹ 5 crore more once 10,000 customers are won. What is the point of the two steps?', correct: 'More money only if the idea proves itself', wrong: [err('The firm pays less interest on two sums', 'Took the stake for a loan.', 'The fund buys shares, and no interest is due.', true), err('The fund may take back the first sum', 'Took it for a deposit.', 'Money paid for shares stays in the firm.'), err('Two sums bring twice the voting rights', 'Tied votes to payments.', 'Votes depend on the shares that are issued.')], why: 'Money in stages limits the loss if the firm fails and gives the founders a clear goal.' },
  { stem: 'A venture capital fund owns 25% of a firm that makes good profits and pays no dividend. How does the fund earn its return?', correct: 'By selling its stake for more than it paid', wrong: [err('By drawing a quarter of the profit each year', 'Took a share in the firm for a right to cash.', 'Profit reaches holders only if a dividend is paid.', true), err('By asking for interest at the agreed rate', 'Took shares for a loan.', 'Shares bear no interest.'), err('By handing the shares back at face value', 'Expected a repayment.', 'The firm does not have to take the shares back.')], why: 'A listing, a sale to another firm or to another fund turns the stake into money. This is called the exit.' },
  { stem: 'Two founders own a firm. An investor puts in ₹ 2 crore and gets new shares that make up 20% of all shares. What was the firm worth before the money came in, by this price?', correct: '₹ 8 crore', wrong: [err('₹ 10 crore', 'Gave the value after the money came in.', '₹ 2 crore ÷ 20% = ₹ 10 crore includes the new money.', true), err('₹ 12 crore', 'Added the new money once more.', 'The value after the investment is ₹ 10 crore.'), err('₹ 4 crore', 'Doubled the sum paid in.', '20% stands against 80%, which is four times as much.')], why: 'After: ₹ 2 crore ÷ 20% = ₹ 10 crore. Before: ₹ 10 crore − ₹ 2 crore = ₹ 8 crore.' },
  { stem: 'The manager of an angel fund proposes a start-up. Later the angels learn that the manager’s brother owns half of it. What should have been done?', correct: 'The tie should have been told beforehand', wrong: [err('Nothing, as angels choose each deal freely', 'Took a free choice for an informed one.', 'Nobody can weigh up a conflict that is kept secret.', true), err('The brother should have run the fund as well', 'Made the conflict larger.', 'Then the same family would sit on both sides openly.'), err('The price should have been set much higher', 'Turned the interest of the angels round.', 'A higher price would favour the brother still more.')], why: 'Whoever stands on both sides may push a deal that is bad for the others. A conflict of interest has to be disclosed before investors decide.' },
];

// ---------------------------------------------------------------- c5 strategies

type Way = 'short' | 'arbitrage' | 'event' | 'lever';
const ways = classifyTemplate<Way>({
  id: 'F05.which-strategy-is-this',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    short: { label: 'Selling short', means: 'Selling short is the sale of borrowed securities in the hope of buying them back at a lower price.' },
    arbitrage: { label: 'Arbitrage', means: 'Arbitrage uses two prices for the same or a closely tied thing, buying at one and selling at the other.' },
    event: { label: 'Trading on an event', means: 'Trading on an event takes a position on a merger, a split or a rescue and its outcome.' },
    lever: { label: 'Leverage', means: 'Leverage uses borrowed money to hold more than the own money would buy.' },
  },
  ask: 'Which strategy of a hedge fund is at work?',
  hints: ['Look for a fall in price, two prices at once, a single event, or a loan.'],
  items: [
    item('A fund borrows shares that it thinks too dear, sells them and waits.', 'short', 'lever', 'Shares, and not money, are borrowed. The fund gains from a fall.'),
    item('A fund sells shares that it does not own, as it expects their price to sink over the year.', 'short', 'event', 'The sale comes first and the purchase later.'),
    item('A share costs ₹ 402 on one exchange and ₹ 405 on another. A fund buys on the first and sells on the second in the same minute.', 'arbitrage', 'short', 'Two prices for the same thing are used.'),
    item('A future is dearer than the share with all costs of holding it. A fund sells the future and buys the share.', 'arbitrage', 'short', 'Two closely tied prices are played against each other.'),
    item('A bid of ₹ 500 a share is announced, and the price is ₹ 480. A fund buys and hopes that the deal goes through.', 'event', 'arbitrage', 'The gain depends on whether the deal happens.'),
    item('A fund buys bonds of a company in insolvency, since it expects the rescue plan to be approved.', 'event', 'short', 'The approval of the plan decides the gain.'),
    item('A fund with ₹ 100 crore of its own borrows ₹ 150 crore and buys bonds for ₹ 250 crore.', 'lever', 'arbitrage', 'Borrowed money makes the position larger.'),
    item('By paying only a margin on futures, a fund holds a position of five times its money.', 'lever', 'short', 'The position is larger than the own money.'),
  ],
});

const WAY_SCENES: Scene[] = [
  { stem: 'A fund sells a share short at ₹ 300. What are the most it can gain and the most it can lose on the share, apart from costs?', correct: 'Gain ₹ 300; loss without a limit', wrong: [err('Gain without a limit; loss ₹ 300', 'Described the buyer of a share.', 'The buyer can lose the price paid. For the short seller it is the other way round.', true), err('Gain ₹ 300; loss ₹ 300', 'Took both sides as equal.', 'A price cannot fall below nil, but it can rise far above ₹ 600.'), err('Gain and loss without a limit', 'Took off both limits.', 'The price can fall by ₹ 300 at most.')], why: 'If the price falls to nil, the fund gains ₹ 300. There is no ceiling for a price, so there is none for the loss.' },
  { stem: 'A fund buys shares of bank A for ₹ 10 crore and sells shares of bank B short for ₹ 10 crore. All bank shares then fall by 15%, both alike. What happens?', correct: 'Gain and loss cancel out', wrong: [err('The fund loses ₹ 3 crore', 'Added a gain to a loss as if both were losses.', 'The short position gains when the price falls.', true), err('The fund gains ₹ 3 crore', 'Took both as gains.', 'The shares of bank A have lost value.'), err('The fund loses ₹ 1.5 crore', 'Looked at bank A alone.', 'The short position in bank B brings ₹ 1.5 crore.')], why: 'Shares of A lose ₹ 1.5 crore and the short sale of B gains ₹ 1.5 crore. The fund earns only if A does better than B.' },
  { stem: 'A brochure says: “Hedge funds are hedged, so they cannot lose money.” What is right?', correct: 'The name promises nothing; many take large risks', wrong: [err('It is true, as hedging removes all the risk', 'Took the name for a fact.', 'Many of these funds use debt and bet on prices.', true), err('It is true for funds that borrow the most', 'Took debt for safety.', 'Debt deepens losses.'), err('It is false, as such funds never use hedges', 'Went too far the other way.', 'Some of their positions do offset risks.')], why: 'Strategies differ widely. Short sales and borrowed money may lead to heavy losses.' },
  { stem: 'The same bond trades at ₹ 98 in one place and ₹ 98.50 in another. The costs of buying and selling come to ₹ 0.70. What should a fund do?', correct: 'Nothing, as costs are above the gap', wrong: [err('Buy at ₹ 98 and sell at ₹ 98.50', 'Left out the costs.', 'A gap of ₹ 0.50 does not pay for costs of ₹ 0.70.', true), err('Buy at ₹ 98.50 and sell at ₹ 98', 'Bought dear and sold cheap.', 'This would lose ₹ 0.50 even before costs.'), err('Buy in both places at the same time', 'Took no selling side.', 'Arbitrage needs a purchase and a sale.')], why: '₹ 0.50 − ₹ 0.70 is a loss of ₹ 0.20 for each bond. Small gaps can stay as long as costs are above them.' },
  { stem: 'A fund has ₹ 50 crore of its own and ₹ 150 crore of loans in shares. The shares fall by 20%. What is left of its own money, before interest?', correct: '₹ 10 crore', wrong: [err('₹ 40 crore', 'Took 20% off the own money.', 'The fall hits all ₹ 200 crore of shares.', true), err('₹ 160 crore', 'Forgot the loans.', '₹ 150 crore of what is left belongs to the lenders.'), err('Nothing at all', 'Thought that the loss was as large as the own money.', 'The loss is ₹ 40 crore, and the own money was ₹ 50 crore.')], why: 'Shares: ₹ 200 crore × 80% = ₹ 160 crore. After repaying ₹ 150 crore, ₹ 10 crore is left. A fall of 25% would have wiped out the fund.' },
  { stem: 'A bidder offers ₹ 400 a share. The price rises to ₹ 385 and stays there. Why not ₹ 400?', correct: 'The deal takes time and may still fail', wrong: [err('Buyers have not yet heard of the offer', 'Took the market for blind.', 'The jump in price shows that the offer is known.', true), err('Shares may not be sold above ₹ 385', 'Invented a limit.', 'No such ceiling has been mentioned.'), err('The bidder will surely lower the offer', 'Took a guess for a fact.', 'If buyers were sure of this, the price would be lower still.')], why: 'The gap pays those who buy now for waiting and for the risk that the deal falls through.' },
  { stem: 'A fund charges 2% a year on its assets and 20% of each year’s gain. After a loss of 30% in one year and a gain of 30% in the next, it asks for 20% of the second gain. What would protect investors?', correct: 'A rule that old losses must be made good first', wrong: [err('A rule that the fund must gain each year', 'Asked for what nobody can promise.', 'No rule can order the market to rise.', true), err('A rule that fees are paid twice a year', 'Changed the date and not the ground.', 'Paying more often does not help investors.'), err('No rule, as the two years cancel out', 'Took −30% and +30% as nil.', '100 falls to 70 and rises only to 91.')], why: 'After both years 91 is left of 100. With a high water mark, a fee on gains is due only above the old peak.' },
  { stem: 'A future on a share stands at ₹ 1,030. The share costs ₹ 1,000. Holding it until the end of the future costs ₹ 18 in interest. No dividend is due. Which trade uses the gap?', correct: 'Buy the share and sell the future', wrong: [err('Sell the share and buy the future', 'Took the trade the wrong way.', 'The future is the dear side, so it is the one to sell.', true), err('Buy the share and buy the future', 'Took no selling side.', 'Both would lose if the price fell.'), err('Nothing, as ₹ 30 is just the interest', 'Misread the interest.', 'Interest is ₹ 18, so ₹ 12 remains.')], why: '₹ 1,000 + ₹ 18 = ₹ 1,018, but the future brings ₹ 1,030. The gain of ₹ 12 before other costs does not depend on where the price goes.' },
];

// ---------------------------------------------------------------- c7 SEBI

const SEBI_FACTS: Fact[] = [
  fact('SEBI was set up in 1988 and got its legal powers by an Act of 1992.', 'SEBI has had its legal powers since the day it was set up in 1988.', 'For its first years it was a body without an Act of its own.'),
  fact('SEBI has three aims: to protect investors, to develop the market and to regulate it.', 'SEBI has one aim: to keep share prices high.', 'A regulator looks after fair rules. Prices are left to buyers and sellers.'),
  fact('SEBI may inspect stock exchanges, brokers and mutual funds.', 'SEBI may inspect companies only after a court has asked for it.', 'Inspection and inquiry are among the powers given by the Act.'),
  fact('Whoever is hurt by an order of SEBI can appeal to the Securities Appellate Tribunal.', 'Whoever is hurt by an order of SEBI has no way to appeal.', 'From the tribunal a further appeal on a question of law goes to the Supreme Court.'),
  fact('SEBI’s observations on an offer document are no recommendation to buy.', 'SEBI’s observations on an offer document mean that the issue is a safe purchase.', 'SEBI looks at whether facts are laid open. The judgement on price and risk is for the buyer.'),
  fact('Mutual funds are set up as trusts and run by an asset management company.', 'Mutual funds are set up as trusts and run by SEBI.', 'Trustees watch over the asset management company for the unit holders, and SEBI regulates both.'),
  fact('A broker must keep the money of clients apart from the broker’s own.', 'A broker may use the money of one client for trades of another.', 'Money kept apart is safe if the broker fails.'),
  fact('SEBI can bar a person from the securities market.', 'SEBI can send a person to prison by its own order.', 'It may bar, fine and call back gains. A prison sentence is a matter for a court.'),
];

type Power = 'rule' | 'judge' | 'act';
const powers = classifyTemplate<Power | 'none'>({
  id: 'F05.which-power-does-sebi-use',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    rule: { label: 'Making rules', means: 'By making rules, such as regulations and circulars, SEBI says what holds for everyone in the market.' },
    judge: { label: 'Deciding a case', means: 'In deciding a case SEBI hears a person and passes an order, much like a court.' },
    act: { label: 'Carrying out the rules', means: 'In carrying out the rules SEBI registers, inspects, searches and collects facts.' },
    none: { label: 'No power of SEBI', means: 'Some matters belong to a company itself, to another regulator or to a court.' },
  },
  ask: 'What is this?',
  hints: ['Does it hold for all, settle one case, gather facts, or lie outside SEBI’s field?'],
  items: [
    item('SEBI issues new regulations on research analysts.', 'rule', 'act', 'The text holds for all who do such work.'),
    item('SEBI lays down what a prospectus has to contain.', 'rule', 'act', 'A general duty is set.'),
    item('After a hearing, SEBI fines a trader for false trades.', 'judge', 'act', 'One case is decided after both sides were heard.'),
    item('SEBI orders a company to pay back money that it had raised against the rules.', 'judge', 'rule', 'The order is addressed to one company.'),
    item('Officers of SEBI go through the books of a broker.', 'act', 'judge', 'Facts are collected. No decision has been taken yet.'),
    item('SEBI grants a certificate of registration to a credit rating agency.', 'act', 'rule', 'An existing rule is applied to one applicant.'),
    item('SEBI calls for phone records in an inquiry into insider trading.', 'act', 'judge', 'It gathers facts for a case.'),
    item('The rate of dividend of a listed company is settled.', 'none', 'judge', 'The board proposes it, and the members decide.'),
    item('The repo rate is raised.', 'none', 'rule', 'The Monetary Policy Committee at the Reserve Bank decides it.'),
    item('The price at which a listed share trades tomorrow is laid down.', 'none', 'rule', 'Buyers and sellers make the price.'),
  ],
});

// ---------------------------------------------------------------- c8 regulations by subject

const matchRules = matchTemplate({
  id: 'F05.match-regulations-and-subject',
  conceptId: 'c8',
  difficulty: 'easy',
  intro: 'Match each set of SEBI regulations with what it governs.',
  heads: ['Regulations on', 'What they govern'],
  hints: ['Each name holds a key word: takeovers, insiders, listing, issue, ratings.'],
  pairs: [
    ['Issue of Capital and Disclosure Requirements', 'Public, rights and preferential issues of shares'],
    ['Listing Obligations and Disclosure Requirements', 'What a listed company must keep telling the market'],
    ['Substantial Acquisition of Shares and Takeovers', 'The duty to make an open offer when a large stake is bought'],
    ['Prohibition of Insider Trading', 'Trades on facts that the public does not know'],
    ['Buy-Back of Securities', 'A company that purchases its own shares'],
    ['Alternative Investment Funds', 'Private pools for venture capital, private equity or hedge strategies'],
    ['Real Estate Investment Trusts', 'Units backed by buildings that bring in rent'],
    ['Delisting of Equity Shares', 'Taking a company’s shares off the exchange'],
  ],
});

type Reg = 'icdr' | 'lodr' | 'sast' | 'pit' | 'aif' | 'mf';
const whichRule = classifyTemplate<Reg>({
  id: 'F05.which-regulations-apply',
  conceptId: 'c8',
  difficulty: 'medium',
  cats: {
    icdr: { label: 'Issue of capital and disclosure', means: 'The regulations on issue of capital and disclosure deal with raising money by shares.' },
    lodr: { label: 'Listing duties and disclosure', means: 'The regulations on listing duties deal with what a listed company does and tells after its listing.' },
    sast: { label: 'Large purchases and takeovers', means: 'The takeover regulations deal with those who buy large stakes in listed companies.' },
    pit: { label: 'Ban on insider trading', means: 'The insider trading regulations deal with trades on facts not yet known to the public.' },
    aif: { label: 'Alternative investment funds', means: 'These regulations deal with private pools of money such as venture capital funds.' },
    mf: { label: 'Mutual funds', means: 'The mutual fund regulations deal with schemes open to the public.' },
  },
  ask: 'Which regulations of SEBI speak to this first of all?',
  hints: ['Is money raised, is news given, is control bought, is a secret used, or is a fund run?'],
  items: [
    item('A cement company plans its first sale of shares to the public.', 'icdr', 'lodr', 'A public issue is planned.'),
    item('A listed company offers new shares to its holders in the ratio of one to five.', 'icdr', 'lodr', 'A rights issue raises capital.'),
    item('A listed company publishes its results for the quarter.', 'lodr', 'icdr', 'It is a regular duty after listing.'),
    item('A listed company tells the exchange that its factory has burnt down.', 'lodr', 'pit', 'An important event has to be made known at once.'),
    item('A rival buys shares until it holds 26% of a listed company and must make an offer to the other holders.', 'sast', 'pit', 'A large stake with control is bought.'),
    item('A bidder must say how an open offer to the holders will be paid.', 'sast', 'icdr', 'Open offers belong to takeovers.'),
    item('A director buys shares a day before a large order becomes public.', 'pit', 'lodr', 'A fact not known to others is used.'),
    item('An auditor tips off a friend about a loss that has not been announced.', 'pit', 'sast', 'Passing on such facts is banned as well.'),
    item('A trust pools ₹ 60 crore from 40 wealthy persons for start-ups.', 'aif', 'mf', 'It is a private pool.'),
    item('A private equity fund asks how much it may put into one company.', 'aif', 'mf', 'Private equity funds are alternative investment funds.'),
    item('An asset management company starts a scheme for savers from ₹ 500.', 'mf', 'aif', 'The scheme is open to the public.'),
    item('Trustees check whether a scheme for the public keeps to its stated aim.', 'mf', 'aif', 'Trustees of a mutual fund are meant.'),
  ],
});

const SEBI_SCENES: Scene[] = [
  { stem: 'A company says in its advertisement: “Our offer document has been cleared by SEBI, so the shares are a safe purchase.” What is wrong?', correct: 'SEBI judges disclosure and not the merits', wrong: [err('SEBI never reads any offer documents', 'Denied its work.', 'It gives observations on many of them.', true), err('Only the stock exchange may call it safe', 'Looked for another guarantor.', 'No body gives such a promise.'), err('Nothing, if SEBI has made no changes', 'Took silence for a guarantee.', 'Even then the risk is for the buyer.')], why: 'SEBI asks whether the buyer is told what matters. Whether the price is good is for the buyer to judge.' },
  { stem: 'A listed company loses its largest customer on Monday. The board wants to tell the exchange only with the results, six weeks later. What is right?', correct: 'It must tell the exchange without delay', wrong: [err('It may wait, as results are published anyway', 'Took regular reports for enough.', 'Important events have to be told promptly by themselves.', true), err('It may tell large investors first, in private', 'Split the market into two classes.', 'All must have the news at the same time.'), err('It need not tell anyone, as sales go on', 'Took the event for unimportant.', 'The loss of the largest customer is of weight for the price.')], why: 'Listed companies must make important events known at once, so that nobody trades with old facts.' },
  { stem: 'A fund collects ₹ 5,000 each from 60,000 people for “tree farms” and shares out the profit. It is neither a mutual fund nor a company with shares. What should people check?', correct: 'Whether it is registered with SEBI for this', wrong: [err('Nothing, as farms are not securities', 'Judged by the object alone.', 'Pools in which others manage the money may be collective investment schemes.', true), err('Whether the Reserve Bank insures it', 'Mixed it up with bank deposits.', 'Deposit insurance covers deposits in banks.'), err('Whether it advertises on television', 'Took publicity for a sign of safety.', 'Anyone can pay for an advertisement.')], why: 'Pooling money of the public for a gain by the work of others needs registration as a collective investment scheme.' },
  { stem: 'SEBI bars a trader from the market for two years. The trader thinks that the facts were read wrongly. What is the first legal step?', correct: 'An appeal to the Securities Appellate Tribunal', wrong: [err('An appeal to the Reserve Bank of India', 'Chose another regulator.', 'The Reserve Bank does not review orders of SEBI.', true), err('A complaint to the stock exchange', 'Went to a lower body.', 'The exchange itself is under SEBI.'), err('None, as orders of SEBI are final', 'Overlooked the way of appeal.', 'The Act provides for an appeal.')], why: 'The tribunal hears appeals against orders of SEBI. Questions of law may go on to the Supreme Court.' },
  { stem: 'A broker is short of cash and uses the shares of one client as security for the broker’s own loan. Why does SEBI treat this so severely?', correct: 'The client could lose assets if the broker fails', wrong: [err('The client then has to pay higher taxes', 'Named an effect that does not follow.', 'Tax has nothing to do with it.', true), err('The broker earns less on such a loan', 'Looked at the broker’s gain.', 'The harm to the client is the ground.'), err('The company would have fewer shares', 'Thought that shares vanish.', 'The number of shares does not change.')], why: 'Assets of clients must be kept apart. Trust in the market rests on this.' },
  { stem: 'Rules demand more and more disclosure. A small listed company says that the cost is higher than the gain. What does this show about regulation?', correct: 'Protection has a cost, which must be weighed', wrong: [err('Regulation should be given up altogether', 'Went from one cost to no rules.', 'Without rules investors would ask for more return, or stay away.', true), err('Costs do not matter to a regulator', 'Looked at one aim only.', 'Developing the market is an aim of SEBI too.'), err('Small companies need not tell the truth', 'Drew a wrong conclusion.', 'Truth is asked of all. The amount of detail may differ.')], why: 'Too few rules drive away investors, and too many drive away companies. SEBI has to serve both aims.' },
  { stem: 'A person spreads a false rumour that a bank share will double, and sells own shares into the rise. Which of SEBI’s aims is hurt, and how may it act?', correct: 'Protection of investors; it may bar and fine', wrong: [err('Development of the market; it may jail', 'Named another aim and a power of courts.', 'A prison sentence is for a court to pass.', true), err('Protection of investors; it may only warn', 'Took SEBI for toothless.', 'It may pass orders, fine and take back gains.'), err('None, as rumours are free speech', 'Took fraud for opinion.', 'A false statement in order to profit from trades is a fraud on the market.')], why: 'Fraud and unfair trade practices are banned by regulations of their own.' },
  { stem: 'Two funds each collect ₹ 100 crore: one from 80 wealthy persons, the other from 50,000 savers. Why do the rules for the second go further?', correct: 'Small savers can judge and bear less risk', wrong: [err('The second fund holds far more money', 'Overlooked that the sums are equal.', 'Both have ₹ 100 crore.', true), err('Wealthy persons are not protected at all', 'Went too far.', 'They have rights as well, but more is left to contract.'), err('Savers want rules with as many pages', 'Took the number of rules for the aim.', 'The need for protection is the ground.')], why: 'Those who invest crores can pay for advice and take a loss. A saver with ₹ 20,000 relies on rules for cost, spread and disclosure.' },
];

export const wordTemplates: Template[] = [
  categories,
  factTemplate({ id: 'F05.true-of-alternative-funds', conceptId: 'c1', difficulty: 'easy', about: 'alternative investment funds', facts: AIF_FACTS, hints: ['Who may join, and how does the money come in?'] }),
  matchRules,
  powers,
  matchCategories,
  stages,
  ways,
  whichRule,
  statementsTemplate({ id: 'F05.three-statements-on-conditions', conceptId: 'c3', difficulty: 'medium', about: 'the conditions for alternative investment funds in December 2026', facts: RULE_FACTS, hints: ['Think of size, number, time and spread.'] }),
  factTemplate({ id: 'F05.true-of-sebi', conceptId: 'c7', difficulty: 'medium', about: 'SEBI', facts: SEBI_FACTS, hints: ['Aims, powers and limits.'] }),
  tfTemplate({ id: 'F05.tf-alternative-and-mutual-funds', conceptId: 'c1', difficulty: 'medium', facts: FUND_FACTS, hints: ['Who can join, what is held, and how is money made?'] }),
  sceneTemplate({ id: 'F05.does-this-scheme-keep-the-rules', conceptId: 'c3', difficulty: 'complex', scenes: RULE_SCENES, hints: ['Go through size, single sums, number and time in turn.'], conventions: CONDITIONS }),
  sceneTemplate({ id: 'F05.cases-of-young-firms', conceptId: 'c4', difficulty: 'complex', scenes: ANGEL_SCENES, hints: ['Who invests, how much, and how does the money come back?'], conventions: ANGEL_NOTE }),
  sceneTemplate({ id: 'F05.cases-of-hedge-funds', conceptId: 'c5', difficulty: 'complex', scenes: WAY_SCENES, hints: ['Work out what happens if the price rises, and if it falls.'] }),
  sceneTemplate({ id: 'F05.cases-for-sebi', conceptId: 'c7', difficulty: 'complex', scenes: SEBI_SCENES, hints: ['Whom does the rule protect, and from what?'] }),
].map((t) => twoMarks(t as Template));
