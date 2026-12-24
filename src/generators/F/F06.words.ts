/** F06 word templates: primary and secondary market, securities, ways to issue them, book building, and bonds sold abroad. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './finance.shared';

// ---------------------------------------------------------------- c1

type Place = 'primary' | 'secondary' | 'money' | 'none';
const places = classifyTemplate<Place>({
  id: 'F06.in-which-market-is-this-deal',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    primary: { label: 'Capital market, primary', means: 'In the primary part of the capital market new long-term securities are sold and the issuer receives the money.' },
    secondary: { label: 'Capital market, secondary', means: 'In the secondary part of the capital market holders sell existing long-term securities to one another.' },
    money: { label: 'Money market', means: 'The money market deals in funds for up to one year, in new papers and in old ones.' },
    none: { label: 'None of these markets', means: 'These markets deal in securities and claims that can change hands.' },
  },
  ask: 'In which market does this deal take place?',
  hints: ['Is the security new? Who gets the money? For how long does it run?'],
  items: [
    item('A tea company sells new shares to the public for the first time.', 'primary', 'secondary', 'New shares are sold and the company gets the money.'),
    item('A listed company offers new shares to its holders.', 'primary', 'secondary', 'The shares are new, even though the company is listed already.'),
    item('A State company sells new ten-year bonds to insurers.', 'primary', 'money', 'New bonds with a long life are issued.'),
    item('Yusuf buys 50 shares of a listed bank from an unknown seller on the exchange.', 'secondary', 'primary', 'Old shares change hands, and the bank gets nothing.'),
    item('A pension fund sells Government bonds that run for another eight years to a bank.', 'secondary', 'money', 'Existing bonds with a long life change hands.'),
    item('A mutual fund sells debentures of a power company to an insurer, four years before they fall due.', 'secondary', 'primary', 'The debentures have existed for some time.'),
    item('The Government sells new 91-day treasury bills by auction.', 'money', 'primary', 'The claim runs for 91 days only.'),
    item('A steel company sells unsecured notes that fall due in 120 days.', 'money', 'primary', 'Such notes are commercial paper.'),
    item('A farmer sells a tractor to a neighbour.', 'none', 'secondary', 'A tractor is no security.'),
    item('Lakshmi opens a savings account.', 'none', 'money', 'A deposit in a savings account is not traded in a market.'),
  ],
});

const MARKET_FACTS: Fact[] = [
  fact('The company gets no money when its old shares are sold on the exchange.', 'The company gets the price each time when one of its shares is sold on the exchange.', 'Buyer and seller deal with one another. Only new shares bring money to the company.'),
  fact('A lively secondary market makes it easier to sell new shares.', 'A lively secondary market makes new issues needless.', 'People buy new shares more readily if they know that they can sell them later.'),
  fact('An initial public offering may consist of old shares only.', 'An initial public offering must consist of new shares only.', 'Holders may sell their own shares in an offer for sale. Then the company itself gets nothing.'),
  fact('A bonus issue brings no money into the company.', 'A bonus issue raises fresh money for the company.', 'Reserves are turned into share capital, and nobody pays.'),
  fact('Prices on the exchange tell a company what new capital would cost.', 'Prices on the exchange have no bearing on the terms of a new issue.', 'New shares can hardly be sold above the price of the old ones.'),
  fact('An underwriter takes the shares that the public does not want, for a fee.', 'An underwriter keeps the register of the holders, for a fee.', 'Underwriting insures the issuer against a poor response. Registers are the work of a registrar.'),
  fact('A merchant banker manages the issue and checks what the offer document says.', 'A merchant banker guarantees that the price will rise after listing.', 'Its duty is care about facts. Nobody can promise a price.'),
  fact('Listing makes a share easier to sell.', 'Listing makes sure that a share can be sold at the issue price.', 'There is a market, but its price may be above or below the issue price.'),
];

// ---------------------------------------------------------------- c2 securities

type Paper = 'plain' | 'ccd' | 'ocd' | 'ddb' | 'warrant' | 'pref';
const papers = classifyTemplate<Paper>({
  id: 'F06.name-the-security',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    plain: { label: 'Non-convertible debenture', means: 'A non-convertible debenture pays interest and is repaid in money, with no way to shares.' },
    ccd: { label: 'Compulsorily convertible debenture', means: 'A compulsorily convertible debenture must turn into shares by a set date.' },
    ocd: { label: 'Optionally convertible debenture', means: 'With an optionally convertible debenture the holder may choose between shares and money.' },
    ddb: { label: 'Deep discount bond', means: 'A deep discount bond pays no interest and is sold far below face value.' },
    warrant: { label: 'Share warrant for later purchase', means: 'A warrant gives the right to buy a share later at a set price.' },
    pref: { label: 'Preference share', means: 'A preference share brings a fixed dividend before the equity holders get theirs.' },
  },
  ask: 'Which security is this?',
  hints: ['Interest, dividend or neither? Repaid in money, or turned into shares? By duty or by choice?'],
  items: [
    item('It pays 9% interest and is repaid in money after five years, without any right to shares.', 'plain', 'ocd', 'Interest and repayment in money are all that it offers.'),
    item('It pays more interest than other debentures of the same company, as its holder can never become a shareholder.', 'plain', 'ocd', 'A way to shares would have been worth something. Here interest has to make up for it.'),
    item('It bears interest for two years. Then each one turns into 20 shares, whether the holder likes it or not.', 'ccd', 'ocd', 'The holder has no choice.'),
    item('The company will never have to repay it in money, as it becomes equity on a set date.', 'ccd', 'plain', 'It must turn into shares.'),
    item('After three years the holder decides: ten shares, or ₹ 1,000 in money.', 'ocd', 'ccd', 'The choice lies with the holder.'),
    item('Holders will take shares if the price is high by then, and money if it is not.', 'ocd', 'warrant', 'A debenture with a choice is described.'),
    item('It costs ₹ 20,000 today and brings ₹ 1,00,000 after many years, with nothing in between.', 'ddb', 'plain', 'All the gain lies in the difference between the two sums.'),
    item('It has no coupon. One large sum on the last day is all that its buyer gets, so there is no interest to place anew.', 'ddb', 'plain', 'Without interest, nothing has to be placed anew.'),
    item('It was attached to a note. It can be cut off, sold, and used to buy a share at ₹ 150 next year.', 'warrant', 'ocd', 'It is only a right to buy. The buyer pays again for the share.'),
    item('Its holder gets neither interest nor dividend, but may buy a new share at a set price until June.', 'warrant', 'ddb', 'The right to buy is all it gives.'),
    item('It brings 8% if there is profit, and stands before equity when the company is wound up.', 'pref', 'plain', 'A fixed dividend with a prior claim marks it.'),
    item('Its missed dividends add up and have to be paid before equity gets anything.', 'pref', 'ccd', 'Only a cumulative share of this kind has such a rule.'),
  ],
});

const HYBRID_SCENES: Scene[] = [
  { stem: 'A debenture of ₹ 1,000 can be exchanged for 10 shares or repaid in money. On the day of choice a share costs ₹ 82. What will a careful holder do?', correct: 'Take ₹ 1,000 in money', wrong: [err('Take 10 shares, as shares may rise', 'Paid ₹ 1,000 for shares worth ₹ 820.', 'Whoever wants the shares can take the money and buy 12 of them.', true), err('Take both the shares and the money', 'Took the choice for a double right.', 'The holder gets one or the other.'), err('Wait, as the choice never ends', 'Overlooked the date.', 'The choice has to be made on the set day.')], why: '10 × ₹ 82 = ₹ 820, less than ₹ 1,000. Conversion pays only above ₹ 100 a share.' },
  { stem: 'Why can a company offer 6% on convertible debentures when it must pay 9% on plain ones of the same standing?', correct: 'Holders also get a chance to gain on shares', wrong: [err('Convertible debentures bear no risk at all', 'Took the chance for safety.', 'Interest and repayment depend on the company as with plain ones.', true), err('Interest on them is fixed by the regulator', 'Invented a rule.', 'The company and the market settle it.'), err('Holders vote in place of getting interest', 'Gave them a right of owners.', 'Votes come only with the shares, after conversion.')], why: 'The right to shares has a value. Holders pay for it by taking less interest.' },
  { stem: 'A company sells compulsorily convertible debentures. A banker counts them as nearly equity. Why?', correct: 'They need not be repaid in money', wrong: [err('They bear no interest until the end', 'Mixed them up with deep discount bonds.', 'They may well bear interest before conversion.', true), err('Their holders vote from the first day', 'Gave rights before the time.', 'The holders become shareholders only on conversion.'), err('They may be cancelled by the company', 'Invented a right.', 'The company has to give shares for them.')], why: 'On the set date they turn into shares. The company has to find no cash for the principal.' },
  { stem: 'An investor buys a deep discount bond at ₹ 24,000, to be repaid with ₹ 1,00,000 in 18 years. After a year market rates rise sharply. What happens to the price, compared with a short bond?', correct: 'It falls far more than that of a short bond', wrong: [err('It does not move, as there is no coupon', 'Took no interest for no risk.', 'The far-off sum is worth less when rates rise.', true), err('It rises, as higher rates mean more gain', 'Turned the effect round.', 'The sum at the end is fixed. A higher rate lowers its value today.'), err('It falls less than that of a short bond', 'Turned the comparison round.', 'The longer the wait, the stronger the effect of the rate.')], why: 'All its money comes at the end, so each point of the rate works over the whole time that is left.' },
  { stem: 'A warrant allows the purchase of one share at ₹ 200 until March. The share stands at ₹ 170 in January. Is the warrant worthless?', correct: 'No, as the price may pass ₹ 200 by March', wrong: [err('Yes, as the share is cheaper today', 'Looked at today alone.', 'There is still time, and time has a value.', true), err('No, as it can be returned at ₹ 200', 'Took the price for a refund.', 'The company does not buy it back.'), err('Yes, as a warrant can never be sold', 'Overlooked that it can be traded.', 'Detachable warrants may be sold apart.')], why: 'Using it today would make no sense. But the right may still become valuable, so others will pay something for it.' },
  { stem: 'A holder of 1% of the shares fears that conversion of many debentures will change this share. What is meant?', correct: 'More shares will exist, so 1% shrinks', wrong: [err('The holder must give shares to others', 'Expected a duty to hand over shares.', 'New shares are created. Nobody loses the old ones.', true), err('The holder must lend to the company', 'Mixed up owners and lenders.', 'Holders of shares owe the company nothing more.'), err('The debentures will be repaid in cash', 'Described the opposite of conversion.', 'On conversion shares are given in place of money.')], why: 'The number of old shares stays the same while the total grows. This is called dilution.' },
  { stem: 'A preference share brings 8% and a debenture of the same company also 8%. Which costs the company less after tax, and why?', correct: 'The debenture, as interest lowers taxable profit', wrong: [err('The preference share, as dividends may be skipped', 'Named an advantage in bad years.', 'This does not lower the cost in a year with profit.', true), err('Both cost the same, as both bear 8%', 'Left out the tax.', 'Interest is an expense for tax. A dividend is not.'), err('The preference share, as it is never repaid', 'Took it as permanent.', 'In India such shares have to be redeemable.')], why: 'At a tax rate of 25%, interest of 8% costs 6% after tax. The dividend is paid out of profit after tax.' },
  { stem: 'A company in its first years, without profit until year 4, needs money now. Which security puts the least strain on its cash?', correct: 'Bonds without a coupon, repaid later', wrong: [err('Debentures with interest each month', 'Chose the heaviest strain.', 'Interest would be due before there is any income.', true), err('A bank loan with equal monthly parts', 'Chose an early repayment.', 'Principal and interest would start at once.'), err('Notes that fall due in three months', 'Chose money that is far too short.', 'They would have to be renewed or repaid many times before year 4.')], why: 'Nothing is due until the end. The whole gain of the lender comes with the repayment, which must fit the later cash of the company.' },
];

// ---------------------------------------------------------------- c3 bonds

const BOND_FACTS: Fact[] = [
  fact('When market rates rise, prices of existing bonds fall.', 'When market rates rise, prices of existing bonds rise too.', 'Nobody pays the old price for a coupon that is now below the market.'),
  fact('A bond quoted below face value yields more to maturity than its coupon rate.', 'A bond quoted below face value yields less to maturity than its coupon rate.', 'The buyer gets the coupon on a smaller sum and a gain at the end.'),
  fact('The price that the buyer of a bond pays includes interest since the last coupon.', 'The seller of a bond gives up all interest since the last coupon.', 'The buyer pays it on top of the quoted price, and gets the next coupon in full.'),
  fact('A longer bond moves more in price than a shorter one with the same coupon and yield, for the same change in the rate.', 'A shorter bond moves more in price than a longer one with the same coupon and yield, for the same change in the rate.', 'With the longer bond the new rate works on more years. The rule is for bonds near face value.'),
  fact('Near its date of repayment, the price of a sound bond comes close to face value.', 'Near its date of repayment, the price of a sound bond stays where it was when it was issued.', 'A buyer will not pay much more or less than what is paid back in a few days.'),
  fact('A bond rated lower must offer a higher yield.', 'A bond rated lower can offer a lower yield.', 'Buyers want pay for the greater risk that the issuer may fail.'),
  fact('The current yield leaves out the gain or loss on repayment.', 'The current yield takes in the gain or loss on repayment.', 'It is one year’s interest divided by the price. The yield to maturity covers the whole life.'),
  fact('A bond without a coupon has no risk that interest must be placed at a lower rate.', 'A bond without a coupon has no risk that its price falls.', 'There is no interest to place. But its price reacts strongly to market rates.'),
  fact('The holder of a callable bond may lose it just when rates are low.', 'The holder of a callable bond may ask for repayment just when rates are high.', 'The issuer calls when it can borrow more cheaply. A right of the holder to ask for money is a put.'),
];

// ---------------------------------------------------------------- c4 ways

const matchWays = matchTemplate({
  id: 'F06.match-way-of-issue-and-meaning',
  conceptId: 'c4',
  difficulty: 'easy',
  intro: 'Match each way of bringing securities to buyers with its meaning.',
  heads: ['Way', 'Meaning'],
  hints: ['Is it the first time, a later time, for holders, for a few, or without payment?'],
  pairs: [
    ['Initial public offering', 'First offer to the public by an unlisted company'],
    ['Further public offer', 'A later offer to the public by a listed company'],
    ['Rights issue', 'New shares offered to present holders in proportion'],
    ['Bonus issue', 'New shares to holders without payment, out of reserves'],
    ['Preferential issue', 'New shares of a listed company for chosen persons'],
    ['Qualified institutions placement', 'New shares of a listed company for large institutions only'],
    ['Offer for sale', 'Holders sell their own shares, and the company gets no money'],
    ['Bought-out deal', 'One buyer takes the whole issue first and sells it on later'],
  ],
});

type Road = 'ipo' | 'rights' | 'qip' | 'pref' | 'ofs' | 'bonus';
const roads = classifyTemplate<Road>({
  id: 'F06.which-way-of-issue-is-this',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    ipo: { label: 'Initial public offering', means: 'An initial public offering brings the shares of an unlisted company to the public for the first time.' },
    rights: { label: 'Rights issue', means: 'A rights issue offers new shares to the present holders in proportion.' },
    qip: { label: 'Qualified institutions placement', means: 'This placement sells new shares of a listed company to large institutions only.' },
    pref: { label: 'Preferential issue', means: 'A preferential issue gives new shares of a listed company to a chosen group.' },
    ofs: { label: 'Offer for sale on the exchange', means: 'In an offer for sale present holders sell their own shares.' },
    bonus: { label: 'Bonus issue', means: 'A bonus issue gives holders new shares without payment.' },
  },
  ask: 'Which way is this?',
  hints: ['Listed or not? New or old shares? Who may buy, and who gets the money?'],
  items: [
    item('An unlisted maker of drones asks the public for money and will be listed next month.', 'ipo', 'ofs', 'The public buys for the first time.'),
    item('An unlisted company sells new shares to the public for the first time, and its founders sell some of theirs in the same offer.', 'ipo', 'ofs', 'The first offer to the public may contain old shares beside the new ones.'),
    item('A listed mill offers one new share for every five held, at ₹ 90.', 'rights', 'bonus', 'Present holders are asked first, and they pay.'),
    item('Holders of a listed bank who do not want the new shares may sell their claim to them.', 'rights', 'pref', 'The claim of a present holder can be passed on.'),
    item('A listed port company sells new shares to mutual funds and insurers within a few days.', 'qip', 'pref', 'Only large institutions take part.'),
    item('A listed company raises ₹ 800 crore quickly, without an offer to small investors, from qualified buyers only.', 'qip', 'rights', 'Speed and qualified buyers mark this way.'),
    item('A listed company gives new shares to one foreign partner, which will hold 12%.', 'pref', 'qip', 'A chosen partner, and not a group of institutions, gets the shares.'),
    item('The promoters of a listed company put in fresh money and get new shares, by a special resolution.', 'pref', 'rights', 'Chosen persons get the shares, and other holders do not.'),
    item('The promoter of a listed company must lower a stake of 80% and sells shares through a window of the exchange.', 'ofs', 'pref', 'Old shares are sold, and the company gets nothing.'),
    item('The Government sells 4% of a listed public sector company in one day on the exchange.', 'ofs', 'ipo', 'The Government sells shares that it owns.'),
    item('A company turns reserves of ₹ 5 crore into share capital, and each holder of two shares gets one more.', 'bonus', 'rights', 'Nobody pays for the new shares.'),
    item('Each holder gets one new share for each one held, out of the free reserves. The price halves, and no money has moved.', 'bonus', 'rights', 'New shares were given without payment.'),
  ],
});

const WAY_SCENES: Scene[] = [
  { stem: 'A listed company needs ₹ 300 crore within two weeks. Its members have already approved an issue of shares. Its largest holders agree to a small loss of their share in the company. Which way fits best?', correct: 'A placement with qualified institutions', wrong: [err('An initial public offering', 'Overlooked that the company is listed.', 'The first offer to the public is behind it.', true), err('A bonus issue to all its holders', 'Chose a way without money.', 'A bonus issue raises nothing.'), err('An offer for sale by its promoters', 'Sent the money to the wrong place.', 'The sellers would receive it, and not the company.')], why: 'Large institutions can decide in days, and no long offer document for the public is needed.' },
  { stem: 'A family holds 55% of a listed company. The company needs money, and the family wants to keep its 55% and has cash. Which way fits best?', correct: 'A rights issue, which the family takes up', wrong: [err('A placement with large institutions', 'Overlooked the wish of the family.', 'New holders would lower its share.', true), err('An offer for sale of the family’s shares', 'Chose a way that lowers the stake.', 'The family would hold less and the company would get nothing.'), err('A further public offer to everybody', 'Overlooked who gets the shares.', 'The public would take new shares, and the family would hold less.')], why: 'In a rights issue each holder is offered shares in proportion. Those who take them up keep their share.' },
  { stem: 'Meera holds 400 shares at ₹ 250. A rights issue offers one share at ₹ 200 for four held. Meera forgets both to buy and to sell the right. The price settles at ₹ 240. What has it cost?', correct: '₹ 4,000', wrong: [err('Nothing, as no money was paid', 'Overlooked the fall of the price.', 'Each of the 400 shares is worth ₹ 10 less.', true), err('₹ 20,000', 'Took the price of the new shares.', 'The 100 new shares would have cost ₹ 20,000. That is not the loss.'), err('₹ 5,000', 'Set the offer price against the old price.', '100 × (₹ 250 − ₹ 200) leaves out that the price falls to ₹ 240.')], why: '400 × (₹ 250 − ₹ 240) = ₹ 4,000. The 100 rights were worth ₹ 240 − ₹ 200 = ₹ 40 each, which is the same sum.' },
  { stem: 'An initial public offering of ₹ 900 crore contains ₹ 250 crore of new shares. The rest is an offer for sale by early investors. What should a buyer see at once?', correct: 'Only ₹ 250 crore goes into the business', wrong: [err('All ₹ 900 crore goes into the business', 'Counted old shares as new money.', 'The sellers receive ₹ 650 crore.', true), err('Early investors must buy ₹ 650 crore', 'Took sellers for buyers.', 'They hand over shares and receive money.'), err('The company owes ₹ 650 crore to them', 'Took a sale for a debt.', 'The buyers pay the sellers, and the company owes nothing.')], why: '₹ 900 crore − ₹ 250 crore = ₹ 650 crore goes to the sellers. This need not be bad, but the reasons are worth reading.' },
  { stem: 'An issue on the main board is offered to the public. By the usual rule of December 2026 at least 90% of it must be subscribed. Bids cover only 72%, and no underwriter is there. What happens?', correct: 'The issue fails and the money is returned', wrong: [err('The shares are allotted to those who bid', 'Overlooked the least level.', 'At least 90% must be reached.', true), err('The promoters must take over the rest', 'Invented a duty.', 'Without an underwriting agreement nobody is bound to buy.'), err('The price is cut until all shares are sold', 'Expected an auction downwards.', 'After closing, the price cannot simply be cut below the band.')], why: 'If subscriptions stay below 90% of the issue, the application money goes back.' },
  { stem: 'A closely held company, not listed, wants money from 60 chosen persons and no more. Which way is open to it?', correct: 'A private placement by an offer letter', wrong: [err('A placement with qualified institutions', 'Chose a way for listed companies.', 'The company is not listed, and the persons need not be institutions.', true), err('An offer for sale on the exchange', 'Chose a way for listed shares.', 'Its shares are not traded on any exchange.'), err('An advertisement in two newspapers', 'Went to the public.', 'A private placement may not be advertised to the public.')], why: 'The Companies Act, 2013 allows an offer to chosen persons, up to 200 in a year for each kind of security, apart from institutions and employees with options.' },
  { stem: 'A listed company wants to give new shares to its promoters at half of the market price. Why do the rules set a floor price?', correct: 'Others would lose what promoters gain', wrong: [err('The company would get too much money', 'Turned the effect round.', 'It would get too little for the shares.', true), err('The exchange earns less on such shares', 'Looked at fees.', 'The rule protects the other holders.'), err('Promoters may never get any new shares', 'Made it a ban.', 'They may, at or above the floor price and with approval.')], why: 'Cheap shares for a few lower the value of all the others. A floor tied to past prices stops this.' },
  { stem: 'A company compares a fixed price issue with book building. It does not know what buyers would pay. What speaks for book building?', correct: 'Bids show demand at each price', wrong: [err('The price is known before the offer opens', 'Described the fixed price issue.', 'In book building only the band is known.', true), err('All bidders get every share they ask for', 'Overlooked excess demand.', 'If bids exceed the offer, not all of them can be met in full.'), err('No offer document has to be written', 'Expected a short cut.', 'A red herring prospectus is still needed.')], why: 'The price is found from the bids. With a fixed price the company may ask too much, or give shares away.' },
];

// ---------------------------------------------------------------- c5, c6

const BOOK_FACTS: Fact[] = [
  fact('In book building the final price is known only after the bids are in.', 'In book building the final price is known before the first bid.', 'At first there is only a band. The bids show at which price the issue can be sold.'),
  fact('The top of the price band may be at most 20% above its floor.', 'The top of the price band may be twice its floor.', 'A band too wide would tell bidders nothing about the value.'),
  fact('A retail investor may bid at the cut-off price, whatever it turns out to be.', 'A retail investor must guess the final price exactly.', 'Small bidders may accept the price that the book will show.'),
  fact('A bid above the final price still gets shares at the final price.', 'A bid above the final price pays the higher price that was named.', 'In the usual method all successful bidders pay the same.'),
  fact('A red herring prospectus leaves out the final price.', 'A red herring prospectus names the final price.', 'It is used while the book is open. The prospectus with the price follows.'),
  fact('Anchor investors are institutions that commit themselves before the offer opens.', 'Anchor investors are small investors who bid on the last day.', 'Their early bids show others that large buyers trust the price.'),
  fact('A bid for ₹ 2 lakh or less counts as retail.', 'A bid for ₹ 20 lakh counts as retail.', 'The limit for a retail individual investor on the main board is ₹ 2 lakh in December 2026.'),
  fact('With the usual method of payment, a bidder’s money stays blocked in the bank account until allotment.', 'With the usual method of payment, a bidder’s money goes to the company on the day of the bid.', 'Only the amount for shares that are allotted leaves the account.'),
  fact('In reverse book building, holders name the price at which they would sell their shares.', 'In reverse book building, buyers name the price that they would pay for new shares.', 'It serves to take a company off the exchange: the promoters buy, and the other holders bid.'),
];

const SHOE_SCENES: Scene[] = [
  { stem: 'After listing, a share falls below the issue price. The issue had a green shoe option. What does the stabilising agent do?', correct: 'Buys shares in the market to slow the fall', wrong: [err('Sells more shares in the market at once', 'Took the step that pushes the price down.', 'More sellers would deepen the fall.', true), err('Lowers the issue price for all the buyers', 'Expected a refund.', 'The issue price has been paid and stands.'), err('Asks the exchange to stop all the trading', 'Took it for a power of the exchange.', 'The agent can only buy, within its limits.')], why: 'The agent holds the money of the extra shares and uses it for purchases. The shares go back to those who lent them.' },
  { stem: 'After listing, the price rises 40% above the issue price and stays there. How is the green shoe option closed?', correct: 'The company issues the extra shares', wrong: [err('The agent buys all of them in the market', 'Chose the way for a falling price.', 'At a price 40% higher this would cost far more than was received.', true), err('The buyers must give the extra shares back', 'Took allotted shares away.', 'The shares belong to those who got them.'), err('The promoters lose the shares they lent', 'Left the lenders without their shares.', 'They get new shares in return.')], why: 'No support is needed. New shares at the issue price go to the promoters in place of those that they lent.' },
  { stem: 'An issue has 80 lakh shares. The company would like to allot 16 lakh extra shares under a green shoe option. By the rules of December 2026 these may be up to 15% of the issue. How many may it allot?', correct: '12 lakh, which is 15% of the issue', wrong: [err('16 lakh, which is 20% of the issue', 'Took the wish for the rule.', '15% of 80 lakh is less than the company would like.', true), err('8 lakh, which is 10% of the issue', 'Took a lower share than the rule allows.', 'The rule allows 15%.'), err('4 lakh, which is 5% of the issue', 'Gave the part that has to be left out.', '16 − 12 = 4 lakh is what goes beyond the limit.')], why: '80 lakh × 15% = 12 lakh. The time for support is limited as well, to thirty days from the start of trading.' },
  { stem: 'Who lends the extra shares for a green shoe option, before the company has issued any?', correct: 'Promoters or other holders from before', wrong: [err('The stock exchange on which it lists', 'Took the market place for a holder.', 'An exchange does not own the shares.', true), err('The Reserve Bank, against securities', 'Took shares for money.', 'The Reserve Bank has no part in it.'), err('Retail investors who did not bid', 'Asked those who own nothing.', 'They hold no shares of the company yet.')], why: 'Only those who held shares before the issue can lend them. They get back the same number after the thirty days.' },
  { stem: 'Is a green shoe option a promise that the price will not fall below the issue price for thirty days?', correct: 'No, it can only soften a fall', wrong: [err('Yes, as the agent must buy without limit', 'Overlooked the limit.', 'The agent can buy only as many shares as were lent.', true), err('Yes, as the promoters bear every loss', 'Made it an insurance.', 'Promoters only lend shares.'), err('No, it is there to push the price down', 'Turned the purpose round.', 'Purchases support the price.')], why: 'With at most 15% of the issue the agent can calm the market, but it cannot hold back a flood of sellers.' },
  { stem: 'A stabilising agent sold extra shares at ₹ 500 and buys them back at ₹ 460 in the market. What does the difference show?', correct: 'The price fell, and the support cost less', wrong: [err('The price rose, and the support cost more', 'Read the figures the wrong way.', '₹ 460 is below the issue price of ₹ 500.', true), err('The company has lost ₹ 40 on each share', 'Took the loss of the buyers for one of the company.', 'The company received the full price for its own shares.'), err('The promoters have gained ₹ 40 a share', 'Gave the gain to the lenders.', 'They get their shares back, and nothing else.')], why: 'The agent had received ₹ 500 and paid ₹ 460. What is left over does not belong to the agent. Under the rules it goes to a fund for investors.' },
  { stem: 'Why are extra shares allotted at all, if the aim is to support the price later?', correct: 'Their price gives the agent money to buy with', wrong: [err('They lower the price before trading starts', 'Took them for a discount.', 'They are sold at the issue price.', true), err('They let the company skip the approval', 'Expected a short cut.', 'The members have to approve the option beforehand.'), err('They give the agent a vote in the company', 'Looked for control.', 'The shares go to the bidders and not to the agent.')], why: 'The agent sells borrowed shares first. With this money it can buy when others sell, and return the shares.' },
  { stem: 'Two similar issues list on the same day, one with a green shoe option and one without. Sellers appear in both. Where is the fall likely to be smaller in the first weeks?', correct: 'In the issue with the option', wrong: [err('In the issue without the option', 'Turned the effect round.', 'Nobody has to buy there when sellers come.', true), err('In both alike, as buyers decide', 'Left out one large buyer.', 'The agent is an extra buyer in the first case.'), err('In neither, as prices cannot fall', 'Expected a floor.', 'Prices of new shares fall quite often.')], why: 'One more buyer with money at hand softens the pressure. After thirty days this help ends.' },
];

// ---------------------------------------------------------------- c7 abroad

const BEYOND_FACTS: Fact[] = [
  fact('A Eurobond is sold outside the country in whose currency it is written.', 'A Eurobond is a bond that must be written in euros.', 'The word “euro” stands for “outside the home market”. Dollar bonds sold in Singapore are an example.'),
  fact('A masala bond is written in rupees and sold outside India.', 'A masala bond is written in dollars and sold inside India.', 'It lets an Indian issuer borrow abroad without a debt in foreign money.'),
  fact('With a masala bond the investors carry the risk that the rupee falls.', 'With a masala bond the Indian issuer carries the risk that the rupee falls.', 'The issuer owes a fixed number of rupees. Those abroad get fewer dollars for them.'),
  fact('With a dollar bond the Indian issuer carries the risk that the rupee falls.', 'With a dollar bond the investors abroad carry the risk that the rupee falls.', 'The issuer earns rupees and has to buy dearer dollars.'),
  fact('A depository receipt stands for shares that lie with a custodian.', 'A depository receipt stands for a loan that the company has taken.', 'The holder of a receipt has an interest in shares and not in a debt.'),
  fact('If a foreign currency convertible bond is converted, no dollars need to be repaid.', 'If a foreign currency convertible bond is converted, it must still be repaid in dollars.', 'Shares take the place of the debt.'),
  fact('Income in dollars makes a dollar debt less risky for an exporter.', 'Income in dollars makes a dollar debt more risky for an exporter.', 'What the exporter earns can be used to serve the debt, whatever the rupee does.'),
  fact('A low interest rate abroad may be outweighed by a fall of the rupee.', 'A low interest rate abroad is always the cheapest money for an Indian firm.', 'The cost in rupees is made up of interest and the change in the exchange rate.'),
];

export const wordTemplates: Template[] = [
  places,
  papers,
  matchWays,
  roads,
  statementsTemplate({ id: 'F06.three-statements-on-the-two-markets', conceptId: 'c1', difficulty: 'medium', about: 'the primary and the secondary market', facts: MARKET_FACTS, hints: ['Who receives the money?'] }),
  factTemplate({ id: 'F06.true-of-prices-of-bonds', conceptId: 'c3', difficulty: 'medium', about: 'prices and yields of bonds', facts: BOND_FACTS, hints: ['The cash flows of a bond are fixed. What does a new market rate do to their value?'] }),
  factTemplate({ id: 'F06.true-of-book-building', conceptId: 'c5', difficulty: 'medium', about: 'book building (main board, rules of December 2026)', facts: BOOK_FACTS, hints: ['When is the price known, and who pays what?'] }),
  tfTemplate({ id: 'F06.tf-money-from-abroad', conceptId: 'c7', difficulty: 'medium', facts: BEYOND_FACTS, hints: ['In which currency is the debt, and who has to change money?'] }),
  sceneTemplate({ id: 'F06.cases-of-hybrids', conceptId: 'c2', difficulty: 'complex', scenes: HYBRID_SCENES, hints: ['What does the holder get in a good case, and what in a bad one?'] }),
  sceneTemplate({ id: 'F06.which-road-would-you-take', conceptId: 'c4', difficulty: 'complex', scenes: WAY_SCENES, hints: ['Who gets the money, who gets the shares, and how fast must it be?'] }),
  sceneTemplate({ id: 'F06.cases-of-price-support', conceptId: 'c6', difficulty: 'complex', scenes: SHOE_SCENES, hints: ['The agent sells first and buys later. When does it buy?'] }),
].map((t) => twoMarks(t as Template));
