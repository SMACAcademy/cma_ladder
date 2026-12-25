/** V37 word templates: what efficiency means, random walk and fair game, the three forms, tests, findings, how prices answer news, and what follows for investors and firms. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './V37.shared';

const MEANING: Fact[] = [
  fact('In an efficient market, prices reflect the available information quickly and without a leaning to one side.', 'In an efficient market, every price is exactly equal to the true value of the share.', 'Prices may err, but not in a direction that anyone can know beforehand.'),
  fact('A price that jumps on surprising news fits an efficient market.', 'In an efficient market, prices hardly ever move.', 'News that nobody expected has to be taken into the price, and this is what moves it.'),
  fact('An efficient market does not need all investors to be well informed.', 'A market is efficient only if every investor knows and understands all information.', 'It is enough that those who trade actively know the facts and compete with one another.'),
  fact('Efficiency is always a statement about a certain set of information.', 'A market is either efficient for all information or for none.', 'Past prices may be in the price while secret plans are not. That is why there are three forms.'),
  fact('Competition between many well-informed traders is what makes a market efficient.', 'Orders of a public authority are what makes a market efficient.', 'Each of them hunts for wrong prices, and by doing so removes them.'),
  fact('A market can be efficient although trading has some costs.', 'A market with any trading costs cannot be efficient in any sense.', 'Prices may then stray within the band that the costs set, as it is not worth correcting them.'),
  fact('In an efficient market, an investor can earn more than others by bearing more market risk.', 'In an efficient market, all investors earn the same return.', 'Efficiency rules out steady returns above the reward for risk, and not the reward itself.'),
  fact('In an efficient market, some investors will beat the index by chance in a given year.', 'In an efficient market, nobody can ever beat the index.', 'About half of the money does so before costs. The point is that nobody can count on it.'),
  fact('Free information, no costs and the same reading of news by all would be enough for efficiency.', 'Free information, no costs and the same reading of news by all are needed for any efficiency.', 'They describe an ideal market. Real markets come close without meeting them in full.'),
  fact('After new facts become public, an efficient price is right on average from the first moment on.', 'After new facts become public, an efficient price reaches its new level in small steps over weeks.', 'Slow steps in one direction would let everybody gain who buys after the first step.'),
  fact('Efficiency speaks of prices and information, not of how quickly orders are carried out.', 'A fully automatic exchange is by that alone an efficient market in the sense of this theory.', 'Fast computers help to spread news into prices, but they are not what the theory is about.'),
  fact('If information costs money, prices cannot reflect all of it at every moment.', 'If information costs money, prices still reflect all of it at every moment.', 'Those who pay for research need a small gain for it, or nobody would do the work.'),
];

const WALK: Fact[] = [
  fact('In a random walk, the changes of the price are independent of one another.', 'In a random walk, a rise is more likely after a rise.', 'The price has no memory. Its next step does not depend on the steps before.'),
  fact('A random walk of a share can have an upward drift.', 'A random walk of a share means that its expected return is nil.', 'Investors require a return, so the price is expected to climb on average. Only the deviations from this are pure chance.'),
  fact('Prices that move at random can be the sign of careful investors.', 'Prices that move at random are a sign that investors act without reason.', 'If all known facts are in the price, only new facts move it, and new facts come as a surprise.'),
  fact('A fair game means that the expected return equals the return required for the risk.', 'A fair game means that gains and losses are equal in size.', 'The single results may lie far apart. On average nobody gets more than the reward for risk.'),
  fact('A fair game asks less of prices than a random walk does.', 'A random walk asks less of prices than a fair game does.', 'A random walk needs independent changes with the same spread each day. A fair game speaks of the average only, so the spread may change.'),
  fact('Quiet and stormy weeks can follow one another in groups, and the market can still be a fair game.', 'If stormy weeks come in groups, the market cannot be a fair game.', 'The size of the moves may be foreseen in part. What counts is that their direction is not.'),
  fact('In a random walk, the price itself strays, and it is the changes that have no pattern.', 'In a random walk, the price must keep coming back to its old average.', 'Nothing pulls the price back. Coming back would be a pattern in the changes.'),
  fact('In a random walk, the best forecast of a price starts from the price of today.', 'In a random walk, the best forecast of a price is its average over the last year.', 'All that is known is in the price of today. To it comes the required return.'),
  fact('The efficient market idea gives a reason why prices walk at random.', 'The random walk was put forward as the reason why markets are efficient.', 'First the random steps were seen. The idea of prices that hold all information explains them.'),
  fact('With independent daily returns, the variance of a period grows in step with its length.', 'With independent daily returns, the standard deviation of a period grows in step with its length.', 'Variances of independent days add up. The standard deviation grows with the root of time.'),
  fact('A chart drawn from coin tosses can look like a chart of a share.', 'A chart drawn from coin tosses never shows a trend.', 'Chance produces long series too. A look at a chart is therefore no proof of a pattern.'),
];

const FORMS: Fact[] = [
  fact('If the weak form holds, trading rules based on past prices bring no steady extra return.', 'If the weak form holds, research into published accounts brings no steady extra return.', 'The weak form speaks of past prices and volumes only.'),
  fact('If the semi-strong form holds, the weak form holds too.', 'If the weak form holds, the semi-strong form holds too.', 'Past prices are public, so they are a part of all public information.'),
  fact('If the strong form holds, even insiders cannot gain steadily from what they know.', 'If the semi-strong form holds, even insiders cannot gain steadily from what they know.', 'Only the strong form covers information that is not public.'),
  fact('A finding against the weak form is also a finding against the other two forms.', 'A finding against the strong form is also a finding against the other two forms.', 'Each stronger form includes the weaker one. If the smallest claim fails, the larger ones fail with it.'),
  fact('In a semi-strong market, a company’s published accounts are already in the price.', 'In a semi-strong market, reading the published accounts of a company early in the morning is a sure way to gain.', 'Everybody can read them, and prices answer within a short time.'),
  fact('Laws against insider trading suggest that the strong form does not hold in practice.', 'Laws against insider trading would be needed most if the strong form held.', 'If the strong form held, insiders would have nothing to gain, and no law would be needed.'),
  fact('The three forms differ in the information that the price is said to reflect.', 'The three forms differ in how strongly prices go up and down.', 'They speak of past prices, of all public information, and of all information whatever.'),
  fact('In a market that is only weak-form efficient, good analysis of public facts may pay.', 'In a market that is only weak-form efficient, a chart of past prices may pay, but analysis of public facts may not.', 'Past prices are used up in such a market, but public facts are not fully in the price.'),
  fact('Volumes traded in the past belong to the information of the weak form.', 'Volumes traded in the past belong to the strong form only.', 'They are market data that anybody can look up, like past prices.'),
  fact('Plans that only the board knows belong to the strong form.', 'Plans that only the board knows belong to the semi-strong form.', 'They become public information on the day of the announcement.'),
  fact('Tests with announcements look at the semi-strong form.', 'Tests with announcements look at the weak form.', 'An announcement is public news, and the test asks how fast it gets into the price.'),
];

type G = 'past' | 'open' | 'inside' | 'risk';
const GAINS: Record<G, Category> = {
  past: { label: 'From past prices, so it needs a market that is not even weak-form efficient', means: 'This fits a rule that uses only prices or volumes of the past.', chosen: 'Took the gain to come from past prices.' },
  open: { label: 'From public facts, so it needs a market that is not semi-strong efficient', means: 'This fits a method that uses reports, news or ratios that anybody can read.', chosen: 'Took the gain to come from public facts.' },
  inside: { label: 'From secret facts, so it needs a market that is not strong-form efficient', means: 'This fits a person who knows what the public does not know.', chosen: 'Took the gain to come from secret facts.' },
  risk: { label: 'From bearing more market risk, so it fits all three forms', means: 'This fits a higher return that is only the reward for a higher beta.', chosen: 'Took the gain for a reward for risk.' },
};
const PLANS: Item<G>[] = [
  item('A trader buys whenever the 20-day average of a share crosses its 50-day average from below.', 'past', 'open', 'Averages of past closes are nothing but past prices.'),
  item('A dealer buys shares that fell for three days in a row and sells them two days later.', 'past', 'open', 'The signal comes from the last closes alone.'),
  item('A club buys at the end of a month if the volume traded in it was twice the usual volume.', 'past', 'risk', 'Volume of the past is market data, like past prices.'),
  item('A trader sells when a share has touched the same highest price three times.', 'past', 'inside', 'An old high is a past price.'),
  item('An analyst reads the yearly reports and buys shares with a low price for their earnings.', 'open', 'past', 'Earnings in a published report are open to all.'),
  item('A fund buys a share on the day after the company reported profits above all forecasts.', 'open', 'past', 'The report is public by then. A gain is left only if the price answers slowly.'),
  item('A saver buys shares of cement makers after the Budget has announced large road works.', 'open', 'risk', 'The Budget speech is heard by everybody.'),
  item('A fund counts the cars in front of shops, on photographs that anyone may buy, and trades on the result.', 'open', 'inside', 'The effort is large, but the facts are open to anyone who takes it.'),
  item('A director buys shares of the company a week before it announces a large export order.', 'inside', 'open', 'The order was not public yet. This is also against the law.'),
  item('A clerk at a printing press reads an offer document at night and buys the shares of the target.', 'inside', 'open', 'The document was not public. Trading on it is an offence, whoever the person is.'),
  item('A banker who works on a secret merger tells a cousin, and the cousin buys.', 'inside', 'past', 'The cousin trades on facts that the public cannot know. Both break the law.'),
  item('An investor holds an index fund and adds borrowed money to it, and earns more than the index over the years.', 'risk', 'past', 'With the loan, beta is above 1, and the market premium was earned on more than the own money.'),
  item('A pension fund holds an index fund and adds bought index futures, so that its beta is 1.4.', 'risk', 'open', 'Every move of the market comes 1.4 times. The higher average return is the pay for this risk.'),
  item('A saver buys shares with a beta of 1.6 at fair prices and expects more than the market gives.', 'risk', 'open', 'The model of beta calls for this return. It is no gain from information.'),
];

type W = 'runs' | 'serial' | 'filter' | 'event';
const KINDS: Record<W, Category> = {
  runs: { label: 'Runs test', means: 'It counts unbroken series of rises and falls.', chosen: 'Chose the runs test.' },
  serial: { label: 'Test of serial correlation', means: 'It relates each return to the return some days before.', chosen: 'Chose serial correlation.' },
  filter: { label: 'Filter rule', means: 'It trades after a set move from the last low or high.', chosen: 'Chose the filter rule.' },
  event: { label: 'Event study', means: 'It measures abnormal returns around the day of some news.', chosen: 'Chose the event study.' },
};
const STUDIES: Item<W>[] = [
  item('A student writes + for each day with a rise and − for each day with a fall, and counts how often the sign changes.', 'runs', 'serial', 'One more than the number of changes of sign is the number of runs.'),
  item('A study finds 61 unbroken series of rises or falls where chance would give 74.', 'runs', 'filter', 'It compares the number of unbroken series with the number that chance gives.'),
  item('A study uses only the direction of each daily change and leaves its size out.', 'runs', 'serial', 'One very large move cannot upset such a test.'),
  item('A researcher asks whether a share has fewer changes of direction than tosses of a coin would have.', 'runs', 'event', 'Few changes of direction mean few and long runs.'),
  item('A study compares the return of each day with the return of the day before, over 1,200 days, and finds a figure of 0.03.', 'serial', 'runs', 'A figure between −1 and +1 for returns and their own past is a serial correlation.'),
  item('A researcher asks whether returns of one week can be forecast by a straight line from the returns of the week before.', 'serial', 'event', 'The slope of such a line rests on the correlation of the returns with their own past.'),
  item('A study tests whether today’s return goes with the returns of one, two, three and four days ago, size included.', 'serial', 'runs', 'It takes several lags in turn and uses the size of the returns.'),
  item('A program buys when a price has climbed 3% from its last low and sells when it has dropped 3% from its last high.', 'filter', 'runs', 'The size of the move from low or high is the filter.'),
  item('A study sets the result of many trades, each made after a move of a fixed size, against holding the share all the time.', 'filter', 'serial', 'It asks whether a mechanical rule brings money after costs.'),
  item('A test shows: with a threshold of 1% the rule gains before costs, but it trades so often that costs eat up the gain.', 'filter', 'runs', 'A small threshold gives many signals and many charges.'),
  item('A study lines up 200 dividend announcements at Day 0 and follows the average abnormal return for 20 days on each side.', 'event', 'serial', 'It centres on the day of the news and not on past prices.'),
  item('A researcher asks whether prices still drift upwards in the weeks after good profits were reported.', 'event', 'filter', 'It adds up abnormal returns after the news.'),
  item('A study compares the returns of companies on the day of a share split with the returns that the market model gives.', 'event', 'runs', 'The gap between the two is the abnormal return.'),
  item('An authority looks at the price moves in the ten days before a takeover offer, to find out whether there was a leak.', 'event', 'serial', 'It measures abnormal returns around the day of the offer.'),
];

type R = 'up' | 'down' | 'known' | 'empty';
const ANSWERS: Record<R, Category> = {
  up: { label: 'It rises at once', means: 'This fits news that is better than investors had expected.' },
  down: { label: 'It falls at once', means: 'This fits news that is worse than investors had expected.' },
  known: { label: 'It hardly moves, as the news had been expected', means: 'This fits news that changes value but came as no surprise.' },
  empty: { label: 'It hardly moves, as the news changes neither cash nor risk', means: 'This fits news that alters only how things look.' },
};
const NEWS: Item<R>[] = [
  item('Profit rose by 12%. Analysts had expected 5%.', 'up', 'known', 'What counts is the gap to the expectation: 7 points better.'),
  item('The company reports a loss of ₹ 20 crore. Everybody had expected a loss of about ₹ 60 crore.', 'up', 'down', 'A loss can be good news if a larger one was in the price.'),
  item('Without any warning, a rival closes its only plant.', 'up', 'known', 'Nobody had expected it, and the company can sell more.'),
  item('A court case is dropped that had been thought half lost.', 'up', 'known', 'The price held half of the feared loss. This half comes back.'),
  item('Profit rose by 15%. Analysts had expected 25%.', 'down', 'up', 'The result is good, but 10 points below what the price had paid for.'),
  item('The company raises its dividend by ₹ 1. The market had counted on ₹ 3, as the company had hinted.', 'down', 'up', 'The rise falls short of what was expected.'),
  item('A fire destroys a large warehouse that was not insured.', 'down', 'empty', 'The loss is real and came as a surprise.'),
  item('The company loses a licence. The market had put the chance of this at one in ten.', 'down', 'known', 'Nine tenths of the damage was not in the price yet.'),
  item('A merger that was made public in March gets the last approval in August. Nobody had doubted it.', 'known', 'up', 'The price took the merger in when it was announced in March.'),
  item('The company publishes a profit of ₹ 240 crore, just the figure that analysts had agreed on.', 'known', 'up', 'A figure that was foreseen brings nothing new.'),
  item('A tax change that Parliament had passed last year comes into force today.', 'known', 'down', 'Its effect has been known for a year.'),
  item('The company changes its depreciation method in the published accounts only. Reported profit rises. Tax and cash stay as they are.', 'empty', 'up', 'No rupee more comes in. Investors see through the change, as the notes explain it.'),
  item('The company splits each share of ₹ 10 into two of ₹ 5 and says nothing else that is new. Compare the value of a holding before and after.', 'empty', 'up', 'Twice as many shares share the same business. The value of a holding hardly moves.'),
  item('The company gives itself a new logo and moves its reserves from one heading to another.', 'empty', 'known', 'Neither step changes cash or risk.'),
];

type F = 'weak' | 'semi' | 'strong' | 'none';
const AGAINST: Record<F, Category> = {
  weak: { label: 'Against all three forms', means: 'This fits a steady extra gain from past prices alone, the least that any form rules out.' },
  semi: { label: 'Against the semi-strong and the strong form, but not the weak form', means: 'This fits a steady extra gain from public facts other than past prices.' },
  strong: { label: 'Against the strong form only', means: 'This fits a steady extra gain from facts that are not public.' },
  none: { label: 'Against none of the three forms', means: 'This fits a result that luck, risk or an expected reaction to news explains.' },
};
const FINDINGS: Item<F>[] = [
  item('A rule that buys last month’s losers and sells last month’s winners beats holding on fresh prices, after costs and at equal risk, year after year.', 'weak', 'semi', 'Last month’s returns are past prices.'),
  item('Daily returns are related to the returns of the day before so strongly that a trader gains steadily after costs, without added risk.', 'weak', 'none', 'The gain rests on past prices alone.'),
  item('A filter rule of 2%, fixed in advance, brings more than holding in ten markets, after costs and at equal risk.', 'weak', 'semi', 'A filter needs only past closes.'),
  item('After profits above forecast, prices go on climbing for two months, and buying on the next day pays after costs and at equal risk.', 'semi', 'none', 'The profits were public when the buyers came in.'),
  item('Shares with a high published book value for their price earn more than any known risk explains, for decades.', 'semi', 'weak', 'Book values stand in public accounts. They are no past prices of the share.'),
  item('Those who buy on the day after an index change was announced gain steadily, after costs and at equal risk.', 'semi', 'strong', 'The change is public news by then.'),
  item('Directors who trade in the shares of their own companies beat the market by a clear margin, before the public can know why.', 'strong', 'semi', 'They know facts that are not public.'),
  item('Shares of targets climb in the week before a secret offer becomes public. Those who knew of the offer gain.', 'strong', 'semi', 'The offer was not public in that week, so the public price did not hold it in full.'),
  item('A few traders with secret early access to index changes earn large gains. Nobody else can follow them.', 'strong', 'weak', 'Their gain rests on knowledge that others cannot have.'),
  item('Out of 1,000 fund managers, 30 beat the index five years in a row. With tosses of a coin, one would expect about 31.', 'none', 'semi', '1,000 ÷ 2⁵ = 31.25. Luck alone gives as many.'),
  item('Prices jump by 8% within minutes when a surprising takeover offer is announced, and there is no drift afterwards.', 'none', 'semi', 'A quick and full answer to news is just what the theory expects.'),
  item('Funds with a beta of 1.5 earned more than the index over twenty years, just as much as their beta called for.', 'none', 'semi', 'More market risk was paid for. No information is needed to explain it.'),
  item('Daily returns have a serial correlation of 0.02. A trader who uses it loses money after costs.', 'none', 'weak', 'A pattern too small to pay for its costs is no fault of the prices.'),
  item('Studies find that the average share fund earns about the return of its risk before costs, and less after them.', 'none', 'strong', 'That is what one should see if professionals find few wrong prices.'),
];

const ODD: Fact[] = [
  fact('Every test of efficiency is also a test of the model that gives the expected return.', 'A test of efficiency needs no model of expected returns.', 'An abnormal return is a gap to a model. If the gap is there, the market or the model may be at fault.'),
  fact('The January effect means that shares of small companies tended to do unusually well in January.', 'The January effect means that all shares tend to fall in January.', 'It was found in several markets. One explanation is that investors sell losers for tax reasons at the end of the tax year and buy again.'),
  fact('The size effect means that small companies returned more over long periods than their beta explained.', 'The size effect means that large companies returned more over long periods than their beta explained.', 'Higher costs of trading, seldom trading and added risk are possible reasons.'),
  fact('Shares with a low price for their earnings did better in many studies than their beta called for.', 'Shares with a high price for their earnings did better in many studies than their beta called for.', 'Growth companies may have been priced with too much hope. As earnings are published, this touches the semi-strong form.'),
  fact('Many patterns became weaker after they had been made known.', 'Many patterns became stronger after they had been made known.', 'Traders act on them, and this removes the gain. Some may also have been chance finds.'),
  fact('Prices that go on drifting after profit news speak against the semi-strong form.', 'Prices that go on drifting after profit news speak for the semi-strong form.', 'The news is public, so it should be in the price at once.'),
  fact('Gains of insiders speak against the strong form only.', 'Gains of insiders speak against the weak form.', 'Insiders use facts that the public does not have.'),
  fact('That most share funds lag behind their index after costs fits an efficient market.', 'That most share funds lag behind their index after costs proves that the market is not efficient.', 'If prices are fair, research finds few bargains, but its costs have to be paid.'),
  fact('Limits to short selling can keep a price too high for some time.', 'Limits to short selling can keep a price too low for some time.', 'Those who think the share too dear cannot act on it.'),
  fact('Knowing that prices are too high is of little use as long as nobody can say when they will fall.', 'If prices can be too high, it is easy to make money from it.', 'Someone who sells short too early may run out of money before being proved right.'),
  fact('Studies of human behaviour find that many people follow the crowd and trust their own judgement too much.', 'Studies of human behaviour find that all people weigh news without mistakes.', 'Such habits may push prices away from value. For the market, it matters whether others correct it.'),
  fact('An odd result that turns up in one set of old prices may be pure chance.', 'An odd result that turns up in one set of old prices is a proof against efficiency.', 'If hundreds of ideas are tried, some fit by luck. The result has to hold on other prices too.'),
];

const ADVICE: Scene[] = [
  {
    stem: 'A trust has ₹ 5 crore for shares and no analysts of its own. Its secretary is convinced that the market is semi-strong efficient. Which plan fits this belief?',
    correct: 'Spread widely at low cost, set the risk, and trade seldom',
    wrong: [
      err('Pick ten shares with good published profits, and trade often', 'Used facts that are in the price already.', 'In a semi-strong market, good published profits are paid for.', true),
      err('Hold one share only, as every share is fairly priced', 'Took a fair price for no risk.', 'Own risk earns nothing, and spreading removes it.'),
      err('Stay out of shares, as nobody can gain from them', 'Took “no extra gain” for “no gain”.', 'Market risk still earns its premium.'),
    ],
    why: 'If research cannot find bargains, what is left is to spread the money, choose the level of risk and keep costs and tax low.',
  },
  {
    stem: 'The finance director of a listed company wants to delay a share issue: “Our share has fallen by 30% this year. It must come back, so we should wait.” There is no news that only the board knows. What does an efficient market say?',
    correct: 'The fall is no reason to wait, as the price holds no memory of it',
    wrong: [
      err('The director is right, as prices return to their old level', 'Believed in a pull towards the old price.', 'Past prices do not foretell the next move.', true),
      err('Issue at once, as a price that has fallen tends to fall further', 'Believed in a trend.', 'That is the same mistake in the other direction.'),
      err('Never issue shares, as an issue always harms the holders', 'Made up a rule.', 'New shares at a fair price take nothing from the old holders.'),
    ],
    why: 'At today’s price, new shares are neither cheap nor dear on the facts that are known. The time of the issue should follow the need for funds.',
  },
  {
    stem: 'A company can report a higher profit by a change of its stock valuation in the published accounts. Cash and tax do not change, and the notes will show the change. The chairman hopes for a higher share price. What do you say in a semi-strong market?',
    correct: 'The price should not react, as investors see through the change',
    wrong: [
      err('The price should rise in line with the higher profit per share', 'Took the reported figure for value.', 'Value comes from cash and risk, and neither has changed.', true),
      err('The price should rise now and fall back when the notes are read', 'Took readers for slow.', 'In a semi-strong market, published notes are in the price at once.'),
      err('The price should fall, as each change of method is a crime', 'Mistook a permitted choice for an offence.', 'A change with a reason that is disclosed is allowed.'),
    ],
    why: 'The notes are public. If the change makes investors suspect that something is being hidden, the price may even suffer.',
  },
  {
    stem: 'A cement company wants to buy a listed maker of tiles at 35% above the market price. The board argues: “The share is cheap, it stood twice as high last year.” Nothing secret is known. What is the weak point in a semi-strong market?',
    correct: 'The premium must be earned by savings or better management',
    wrong: [
      err('There is none, as a share at half its old price is a bargain', 'Took last year’s price as the yardstick.', 'The lower price holds what has become known since.', true),
      err('The premium is too low, as the old price has to be paid', 'Took the old price for the value.', 'Nobody has a claim to a price of last year.'),
      err('Listed companies must not be bought above their market price', 'Made up a rule.', 'A premium is usual. It only has to come back from somewhere.'),
    ],
    why: 'If the market price is fair, each rupee above it is a loss to the buyer, unless the merger itself creates value.',
  },
  {
    stem: 'A student says: “If markets are efficient, analysts are a waste of money and should all be dismissed.” What would happen if every analyst really stopped working?',
    correct: 'Prices would become worse, and research would begin to pay again',
    wrong: [
      err('Nothing, as prices take in information by themselves', 'Took efficiency for a law of nature.', 'Prices take in news only because somebody reads it and trades on it.', true),
      err('Prices would stop moving, as nobody would trade any more', 'Mixed up research and trading.', 'People trade for many reasons, such as needing cash.'),
      err('Prices would be fairer, as no one would have an advantage', 'Took ignorance for fairness.', 'News would then reach the price late or not at all.'),
    ],
    why: 'Efficiency is the result of the search for bargains. So a market can be only nearly efficient: just enough is left to pay for the search.',
  },
  {
    stem: 'A fund manager has skilled analysts and believes that large, much-watched shares are priced fairly, while small, seldom-studied ones may not be. How should the fund use its analysts?',
    correct: 'Let them study small shares, and hold the large ones by index',
    wrong: [
      err('Let them study the largest shares, where most money is at stake', 'Looked at size and not at the chance of a find.', 'Dozens of others watch these shares. Little is left to discover.', true),
      err('Let them study charts of the large shares for safe entry points', 'Went back to past prices.', 'If any information is in the price, it is past prices.'),
      err('Dismiss them, as a market is efficient for all shares or for none', 'Took efficiency as all or nothing.', 'It is a matter of degree, and it can differ between shares.'),
    ],
    why: 'Fewer readers make a wrong price more likely. But small shares are dearer to trade, and this eats a part of the gain.',
  },
  {
    stem: 'After costs, a rule based on the ratio of price to book value beat the market by 3 points a year for 20 years. Beta was used to measure risk. One colleague says “the market is not efficient”. What is the fair reply?',
    correct: 'Perhaps, or beta missed a risk for which these shares pay',
    wrong: [
      err('Yes, as an extra return over 20 years can have no other cause', 'Forgot the model behind the word “extra”.', 'The expected return came from a model that may be wrong.', true),
      err('No, as efficient markets have been proved and tests cannot shake them', 'Took a theory for a fact.', 'A theory that no test could shake would say nothing.'),
      err('No, as book values are not public and so do not count', 'Mistook a published figure for a secret.', 'Book values stand in the published accounts.'),
    ],
    why: 'Each test puts two things to the proof together: the market and the model of expected returns. This is called the problem of the joint hypothesis.',
  },
  {
    stem: 'A newsletter for a fee of ₹ 40,000 a year names “the five shares of the month”, chosen from public reports. Its reader has ₹ 4 lakh to invest. What does the semi-strong form say about it?',
    correct: 'It promises no gain, and the fee alone costs 10% a year',
    wrong: [
      err('It is worth its fee, as experts read the reports with more care', 'Paid for facts that are in the price.', 'In this form, careful reading by many has already moved the price.', true),
      err('It is sure to lose, as published tips always make prices fall', 'Went too far.', 'Tips from public facts are expected to earn what their risk calls for, less the fee.'),
      err('It pays if its last five tips have done better than the index', 'Took a short record for a proof.', 'Five good tips happen by chance quite often.'),
    ],
    why: '₹ 40,000 ÷ ₹ 4 lakh = 10%. The tips would have to beat the market by this much only to break even.',
  },
  {
    stem: 'At 11:00 a company announces a surprising order. The share jumps from ₹ 400 to ₹ 430 within a minute and then moves around ₹ 430 for days. A saver buys at ₹ 430 at 11:05 and feels cheated when no gain follows. What is the right comment?',
    correct: 'That is how an efficient price acts: the news was in it by 11:05',
    wrong: [
      err('The price must have been pushed up by insiders before the news', 'Saw a leak where there is none.', 'The price moved after the news and not before it.'),
      err('The market was slow, or the price would have climbed for days', 'Turned the sign of a slow market round.', 'Steps over days are what a slow market would show.', true),
      err('The saver should have bought at 10:55, on the last closing prices', 'Asked for a forecast from past prices.', 'Past prices held no word of the order.'),
    ],
    why: 'The buyer at 11:05 pays a fair price and can expect the usual return for the risk, no more and no less.',
  },
  {
    stem: 'A treasurer wants to swap long loans for short ones “because everybody knows that rates will fall next year”. In an efficient market for loans, what is wrong with this reason?',
    correct: 'What everybody knows is already in the rates for long loans',
    wrong: [
      err('Nothing, as widely held views on interest rates come true', 'Took a common view for a safe one.', 'Even a right view brings nothing if the rates hold it.', true),
      err('Rates never fall, as lenders would then lose money', 'Made up a rule.', 'Rates move both ways.'),
      err('Short loans are always dearer than long ones', 'Made up a rule.', 'Which is dearer depends on the times.'),
    ],
    why: 'The choice of the term should follow the life of what is financed and the risk the firm can bear, not a view that the market shares.',
  },
  {
    stem: 'Two funds hold the same kinds of shares. Fund A trades heavily and costs 2.2% a year. Fund B follows the index and costs 0.2%. If the market is efficient, which result is most likely over ten years?',
    correct: 'B ends ahead, by about the difference in costs each year',
    wrong: [
      err('A ends ahead, as active research has to be worth its price', 'Let the price of a service prove its worth.', 'In an efficient market, research finds no extra return to pay for it.', true),
      err('Both end level, as prices are fair for everybody', 'Left out the costs.', 'Fair prices are the same for both. The costs are not.'),
      err('Nothing can be said, as prices move at random', 'Took random moves for no knowledge at all.', 'Both funds share the moves. The gap in costs is known beforehand.'),
    ],
    why: 'Before costs, both can expect the return of their risk. So about 2 points a year are lost to costs.',
  },
  {
    stem: 'A company knows that it will lose its largest customer. The news is not public. The managing director says: “In an efficient market the price knows this already, so I may sell my shares.” What is wrong?',
    correct: 'The price may not hold secret facts, and the sale is an offence',
    wrong: [
      err('Nothing, as prices in an efficient market hold all that is known', 'Took the strong form for granted.', 'Markets are at best close to the semi-strong form, which covers public facts.', true),
      err('Only the form is wrong: a member of the family should sell', 'Looked for a way round the law.', 'Passing the news on and trading on it are both barred.'),
      err('The price will rise, as the loss of a customer cuts costs', 'Turned bad news into good.', 'The loss of the largest customer lowers the expected cash.'),
    ],
    why: 'Trading on unpublished price sensitive information is barred for everyone who has it, whatever theory of prices the person believes in.',
  },
];

const heading = { hints: ['Which information does the plan use: past prices, public facts, secret facts, or none?'] };
export const wordTemplates: Template[] = [
  factTemplate({ id: 'V37.true-of-an-efficient-market', conceptId: 'c1', difficulty: 'easy', about: 'an efficient market', ask: 'either', facts: MEANING, hints: ['Efficiency is about prices and information: quick, and wrong in no direction that can be known beforehand.'] }),
  matchTemplate({
    id: 'V37.match-the-term',
    conceptId: 'c2',
    difficulty: 'easy',
    intro: 'Match each term with its meaning.',
    heads: ['Term', 'Meaning'],
    pairs: [
      ['Random walk', 'Changes of the price are independent of one another'],
      ['Fair game', 'The expected return equals the return required for the risk'],
      ['Weak form', 'Prices hold all information from past prices and volumes'],
      ['Semi-strong form', 'Prices hold all public information'],
      ['Strong form', 'Prices hold all information, public or not'],
      ['Abnormal return', 'Actual return less the return to be expected'],
      ['Run', 'Unbroken series of rises, or of falls'],
      ['Filter rule', 'Buy after a set rise from a low, sell after a set fall from a high'],
      ['Serial correlation', 'Link between a return and earlier returns of the same share'],
      ['Anomaly', 'Pattern in returns that the accepted model does not explain'],
      ['Joint hypothesis', 'The market and the model of expected returns are tested together'],
    ],
    hints: ['Which terms are about information, which about returns, and which are tests?'],
  }),
  classifyTemplate({ id: 'V37.where-could-the-gain-come-from', conceptId: 'c3', difficulty: 'easy', cats: GAINS, items: PLANS, ask: 'Suppose this steadily brings more than the index. Where does the gain come from?', ...heading }),
  classifyTemplate({ id: 'V37.which-test-is-this', conceptId: 'c4', difficulty: 'easy', cats: KINDS, items: STUDIES, ask: 'Which test of market efficiency is this?', hints: ['Signs only, size of neighbours, a trading rule, or the day of some news?'] }),
  classifyTemplate({ id: 'V37.how-does-the-price-answer', conceptId: 'c7', difficulty: 'easy', cats: ANSWERS, items: NEWS, ask: 'The market is semi-strong efficient. What does the share price do at this moment, apart from moves of the whole market?', hints: ['What had investors expected? Does cash or risk change at all?'] }),
  statementsTemplate({ id: 'V37.three-statements-on-the-walk', conceptId: 'c2', difficulty: 'medium', about: 'random walk and fair game', facts: WALK, hints: ['A random walk speaks of the changes of the price. A fair game speaks of the average return.'] }),
  tfTemplate({ id: 'V37.tf-three-forms', conceptId: 'c3', difficulty: 'medium', facts: FORMS, hints: ['Each stronger form includes the weaker one.'] }),
  classifyTemplate({ id: 'V37.against-which-form', conceptId: 'c6', difficulty: 'medium', cats: AGAINST, items: FINDINGS, ask: 'Suppose the finding is sound. Against which forms of market efficiency does it speak?', hints: ['Which information was used for the gain?', 'If a weaker form fails, the stronger ones fail with it.'] }),
  factTemplate({ id: 'V37.true-of-the-odd-findings', conceptId: 'c6', difficulty: 'medium', about: 'the evidence on market efficiency', ask: 'either', facts: ODD, hints: ['A gap to a model may be the fault of the market or of the model.'] }),
  sceneTemplate({ id: 'V37.what-follows-for-the-decision', conceptId: 'c7', difficulty: 'complex', scenes: ADVICE, hints: ['Ask which information the decision relies on, and whether the price holds it already.'] }),
].map((t) => twoMarks(t as Template));
