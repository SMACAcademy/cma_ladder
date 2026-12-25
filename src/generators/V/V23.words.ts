/** V23 word templates: the parties (c2), what a fund is (c1), open, close-ended and interval schemes (c3), groups of schemes (c4), growth and payout (c5), systematic plans (c6), direct and regular plans (c7), advantages and limits (c8). */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { scene, twoMarks } from './V23.shared';

const matchParties = matchTemplate({
  id: 'V23.match-party-and-part',
  conceptId: 'c2',
  difficulty: 'easy',
  intro: 'Match each term of the mutual fund business with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Sponsor', 'Sets the fund up and puts money into the company that manages it'],
    ['Trustee company', 'Holds the property for the unit holders and watches the manager'],
    ['Asset management company', 'Decides what the schemes buy and sell'],
    ['Custodian', 'Keeps the securities safe and settles the trades'],
    ['Registrar and transfer agent', 'Keeps the list of unit holders and handles their requests'],
    ['Distributor', 'Brings in investors and is paid a commission'],
    ['Trust deed', 'The paper that creates the fund and binds its trustees'],
    ['Investment management agreement', 'The contract by which the trustees appoint the manager'],
    ['Scheme', 'A pool with an aim, a portfolio and a NAV of its own'],
    ['Unit', 'One equal share in what a scheme owns'],
    ['Unit holder', 'A person whose money is in the pool'],
    ['Auditor of the fund', 'Checks the yearly accounts of the schemes'],
  ],
  hints: ['Begin with the pair that you are sure of.'],
});

type Party = 'sponsor' | 'trustee' | 'amc' | 'custodian' | 'registrar';
const who = classifyTemplate<Party>({
  id: 'V23.who-does-this-work',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    sponsor: { label: 'Sponsor', means: 'The sponsor sets the fund up and puts money into the asset management company. The daily work is done by others.' },
    trustee: { label: 'Trustee company', means: 'The trustee company holds the property for the unit holders and watches the manager.' },
    amc: { label: 'Asset management company', means: 'The asset management company designs the schemes and invests their money.' },
    custodian: { label: 'Custodian', means: 'The custodian keeps the securities and settles trades. It does not choose them.' },
    registrar: { label: 'Registrar and transfer agent', means: 'The registrar keeps the list of unit holders and works through their requests.' },
  },
  ask: 'Who does this work in a mutual fund?',
  hints: ['Is it about founding, watching, choosing, keeping safe, or keeping lists?'],
  items: [
    item('It applies to SEBI for the registration of a new mutual fund and names the first trustees.', 'sponsor', 'amc', 'The sponsor is the founder of the fund.'),
    item('It brings in a large part of the capital of the company that will manage the schemes.', 'sponsor', 'trustee', 'The founder has to have money of its own in the manager.'),
    item('A bank with a long record of profits decides to found a mutual fund.', 'sponsor', 'amc', 'Whoever founds the fund is its sponsor. A record of sound business is asked of it.'),
    item('It signs the agreement that hands the investing of the money to a manager.', 'trustee', 'sponsor', 'The trustees appoint the manager, as they answer for the money.'),
    item('It asks the manager why shares were bought from a sister firm, and reports to SEBI every half-year.', 'trustee', 'registrar', 'To watch the manager on behalf of the unit holders is the trustees’ main task.'),
    item('In law it holds all securities of the schemes for the benefit of the unit holders.', 'trustee', 'custodian', 'The property is held in trust. The custodian only keeps it safe.'),
    item('Its fund manager sells cement shares and buys shares of a dairy.', 'amc', 'custodian', 'To choose the securities is the task of the asset management company.'),
    item('It drafts the offer document of a new equity scheme and sets its investment aim.', 'amc', 'sponsor', 'Schemes are designed by the manager. The trustees have to approve them.'),
    item('It works out the NAV of each scheme and publishes it every day.', 'amc', 'registrar', 'The manager answers for the valuation and the NAV.'),
    item('After a purchase of bonds it takes them in and sees to it that the seller is paid.', 'custodian', 'amc', 'Settling trades and keeping what was bought is custody.'),
    item('It collects interest and dividends on the securities that it keeps for the schemes.', 'custodian', 'registrar', 'Whoever keeps the securities also collects what they pay.'),
    item('It keeps the securities, but has no say in which ones are bought.', 'custodian', 'trustee', 'Keeping and choosing are kept apart on purpose.'),
    item('An investor has moved. It changes the address in the list of unit holders.', 'registrar', 'custodian', 'The records of investors are the registrar’s work.'),
    item('It works through a request to redeem 400 units and sends the investor a statement.', 'registrar', 'amc', 'Requests of unit holders go through the registrar’s books.'),
    item('It enters a nominee for an investor’s folio.', 'registrar', 'trustee', 'A nomination is an entry in the records of unit holders.'),
  ],
});

const NATURE: Fact[] = [
  fact('A mutual fund in India is set up as a trust.', 'A mutual fund in India is set up as a company whose shareholders are the investors.', 'Trustees hold the property for the unit holders. The company beside it only manages the money.'),
  fact('The holder of a unit bears the gains and the losses of the scheme.', 'The asset management company bears the losses of a scheme.', 'The money belongs to the unit holders. The manager is paid a fee for its work.'),
  fact('Each scheme of a mutual fund has a portfolio and a NAV of its own.', 'All schemes of a mutual fund share one portfolio and one NAV.', 'Money of one scheme may not carry the costs or losses of another.'),
  fact('The securities of a scheme do not belong to the asset management company.', 'If the asset management company fails, its creditors can take the securities of the schemes.', 'The securities are held in trust for the unit holders.'),
  fact('A mutual fund promises no return, unless a scheme states a guarantee and who gives it.', 'A mutual fund has to pay at least the interest rate of bank deposits.', 'A unit is a share in a pool and not a loan with fixed interest.'),
  fact('A unit holder owns a share of the pool and not a particular security in it.', 'A unit holder may ask the scheme for a certain number of shares out of the pool.', 'All units have equal rights in the whole portfolio.'),
  fact('SEBI registers mutual funds and makes the rules for them.', 'The Reserve Bank registers mutual funds and sets their returns.', 'Units are securities. Their market is watched by SEBI. Nobody sets the returns.'),
  fact('With small sums, investors of a mutual fund share in a wide portfolio.', 'A mutual fund is open only to investors who can buy a whole portfolio alone.', 'Many small sums together make a pool that can hold many securities.'),
  fact('The NAV of a unit moves with the prices of the securities in the scheme.', 'The NAV of a unit moves only when investors buy or redeem units.', 'It is what the scheme owns less what it owes, for each unit.'),
  fact('New investors of an open-ended scheme pay the NAV and so do not take value from the old ones.', 'Each new investor of an open-ended scheme makes the units of the old ones worth less.', 'The new money raises the assets and the number of units in the same proportion.'),
  fact('A sponsor may not run the daily investing of the schemes in place of the manager.', 'The sponsor picks the shares for the schemes, as it has founded the fund.', 'Investing is the task of the asset management company, watched by the trustees.'),
  fact('A scheme of a mutual fund may lose money even if it is managed with care.', 'A scheme of a mutual fund loses money only if the manager has made a mistake.', 'When a whole market falls, a good portfolio in that market falls too.'),
];
const trueOf = factTemplate({ id: 'V23.true-of-a-mutual-fund', conceptId: 'c1', difficulty: 'easy', about: 'mutual funds', facts: NATURE, hints: ['Whose money is it, and who holds it?'] });
const NATURE_TF: Fact[] = [
  fact('Unit holders are the owners of the pool in proportion to their units.', 'Unit holders are lenders of the asset management company.', 'They share in gains and losses. Nobody owes them a fixed sum.'),
  fact('The trustees and the asset management company are kept apart, so that one can watch the other.', 'The trustees and the asset management company are the same body under two names.', 'Whoever invests the money should not be the only one to judge the work.'),
  fact('The securities of a scheme are kept by a custodian and not by the fund manager.', 'The fund manager keeps the securities of a scheme in the office of the manager’s own company.', 'A manager who cannot lay hands on the securities cannot misuse them.'),
  fact('The founder of a mutual fund is called its sponsor.', 'The founder of a mutual fund is called its custodian.', 'A custodian only keeps the securities safe.'),
  fact('When an investor buys units of an open-ended scheme from the fund, the number of units grows.', 'When an investor buys units of an open-ended scheme, another investor always has to sell some.', 'The scheme issues new units. It is not a sale between investors.'),
  fact('When an investor redeems units, the scheme pays out money and the units end.', 'When an investor redeems units, the asset management company pays out of its own capital.', 'The money comes from the assets of the scheme.'),
  fact('The fee of the asset management company is taken from the assets of the scheme.', 'The fee of the asset management company is billed to each investor every month.', 'That is why the NAV is stated after expenses.'),
  fact('A mutual fund can have schemes for shares, for debt, or for a mixture of both.', 'A mutual fund may invest in shares only.', 'The aim of a scheme and its group say what it holds.'),
  fact('A fall in the market can bring the NAV of a unit below the price that was paid for it.', 'The NAV of a unit cannot fall below the price that was paid for it.', 'The NAV follows the worth of the securities, both ways.'),
  fact('A mutual fund pools the money of many people and invests it by a stated aim.', 'A mutual fund lends the money of its investors to the trustees.', 'The trustees hold the property for the investors. They may not use it for themselves.'),
  fact('An asset management company with several schemes keeps the money of each scheme apart.', 'An asset management company may pay the losses of one scheme with the money of another.', 'Each scheme belongs to its own unit holders.'),
  fact('A mutual fund has to be registered with SEBI before it offers units to the public.', 'A mutual fund may offer units first and register with SEBI when it has enough investors.', 'Registration comes first, so that investors are protected from the first day.'),
];
const natureTf = tfTemplate({ id: 'V23.tf-pool-trust-and-manager', conceptId: 'c1', difficulty: 'medium', facts: NATURE_TF, hints: ['Whose money is it, and who holds, keeps or invests it?'] });

type Form = 'open' | 'closed' | 'interval' | 'etf';
const structure = classifyTemplate<Form>({
  id: 'V23.which-form-has-this-scheme',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    open: { label: 'Open-ended scheme', means: 'It sells and takes back units on every business day and has no end date.' },
    closed: { label: 'Close-ended scheme', means: 'It sells units once, for a fixed term, and pays them back when the term is over.' },
    interval: { label: 'Interval scheme', means: 'It deals with investors only in short windows that are fixed in advance.' },
    etf: { label: 'Exchange traded fund', means: 'It follows an index or a metal, and its units are bought and sold on the exchange all day like shares.' },
  },
  ask: 'Which form does this scheme have? Choose the most exact name.',
  hints: ['When does the fund itself sell units and take them back?'],
  items: [
    item('It takes in new money and pays out leaving investors on every business day, at the NAV of the day.', 'open', 'interval', 'The door is open all the time.'),
    item('Its number of units goes up and down from day to day, as people buy units from the fund and redeem them.', 'open', 'closed', 'Units come and go between the fund and its investors.'),
    item('It has no date on which it ends. An investor may join in its ninth year as in its first.', 'open', 'closed', 'Units are offered without a limit of time.'),
    item('It invests in shares by its own choice. Any investor can redeem at the next NAV, and it keeps some cash for this.', 'open', 'etf', 'It has to be ready to pay every day.'),
    item('Units were offered for ten days in May 2024. The scheme ends in June 2027 and then pays everybody.', 'closed', 'interval', 'One offer, a fixed term, and payment at the end.'),
    item('Its number of units stays the same for four years. Whoever wants to leave earlier needs a buyer on the exchange.', 'closed', 'etf', 'The fund takes no units back before the end of the term.'),
    item('Its manager buys bonds that fall due just before the scheme ends, as nobody can ask for money earlier.', 'closed', 'open', 'A fixed term lets the manager match the bonds to it.'),
    item('Its units are listed because the fund itself will not take them back for the next three years.', 'closed', 'interval', 'The listing is the only way out before the end.'),
    item('It opens for a few business days each quarter. On other days the fund neither sells nor takes back units.', 'interval', 'open', 'It is open only in fixed windows.'),
    item('Investors know the dates in advance: they can redeem in the first week of January and of July, and at no other time.', 'interval', 'closed', 'The scheme does not end in July. It only opens its door for a week.'),
    item('It stands between two other forms: closed for most of the time, and open for short periods named in its offer document.', 'interval', 'closed', 'It joins features of open-ended and close-ended schemes.'),
    item('It holds the shares of an index. Its price on the exchange moves from minute to minute.', 'etf', 'open', 'Trading all day on the exchange is the mark of this form.'),
    item('Small investors buy its units from other investors through a broker. Only large dealers swap baskets of shares with the fund.', 'etf', 'closed', 'New units come in large lots, against the securities of the index.'),
    item('It holds bars of gold of high purity. An investor buys two units on the exchange at eleven in the morning.', 'etf', 'interval', 'The units follow the price of gold and trade like a share.'),
  ],
});

type Group = 'equity' | 'debt' | 'hybrid' | 'cycle' | 'index' | 'fof';
const groups = classifyTemplate<Group>({
  id: 'V23.which-group-of-scheme',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    equity: { label: 'Equity scheme', means: 'It invests mainly in shares that its manager selects.' },
    debt: { label: 'Debt scheme', means: 'It lends: it holds bonds, bills and deposits of a stated kind or term.' },
    hybrid: { label: 'Hybrid scheme', means: 'It keeps shares and debt side by side within stated limits.' },
    cycle: { label: 'Life cycle fund', means: 'It moves by a plan from shares to debt as its target year comes near.' },
    index: { label: 'Index fund', means: 'It copies an index. Its manager does not try to do better.' },
    fof: { label: 'Fund of funds', means: 'It buys units of other schemes and not single securities.' },
  },
  ask: 'To which kind does this scheme belong? Choose the most exact name.',
  hints: ['What does it hold, and who or what decides on it?'],
  items: [
    item('Its manager picks about sixty shares of large, middle-sized and small companies.', 'equity', 'index', 'Shares, chosen by a manager: an equity scheme.'),
    item('It buys shares that seem cheap beside the earnings and assets of the companies.', 'equity', 'index', 'It is an equity scheme that looks for value.'),
    item('It puts nearly all its money into shares of firms that make medicine.', 'equity', 'index', 'It is an equity scheme for one sector. Its risk is less spread.'),
    item('It holds treasury bills and commercial paper that fall due within three months.', 'debt', 'hybrid', 'Short-term lending: a liquid scheme, which is a kind of debt scheme.'),
    item('It buys bonds of companies with high ratings and earns their interest.', 'debt', 'equity', 'Bonds are debt, whoever has issued them.'),
    item('It holds bonds of the Central Government with a long term. Its NAV falls when interest rates rise.', 'debt', 'cycle', 'There is hardly a risk of default, but a risk of interest rates. It is a debt scheme.'),
    item('It always keeps about half of its money in shares and half in bonds.', 'hybrid', 'cycle', 'A fixed mixture of both is the mark of a hybrid scheme.'),
    item('It holds shares, bonds and gold, each with at least a tenth of the money.', 'hybrid', 'fof', 'Several kinds of assets lie in one scheme.'),
    item('It buys shares and sells futures on the same shares, to earn the small gap between the two prices.', 'hybrid', 'debt', 'This is arbitrage. Such schemes are counted with the hybrid group.'),
    item('Its name carries the year 2045. Today most of its money is in shares, and in its last year only a small part will be.', 'cycle', 'hybrid', 'The mixture follows a plan that leads to a target year.'),
    item('A plan in its offer document lowers the share of equity every few years until the scheme matures.', 'cycle', 'debt', 'Such a plan is called a glide path.'),
    item('It holds the fifty shares of an index in the same weights as the index does.', 'index', 'equity', 'Nobody selects. The scheme copies.'),
    item('Its manager sells a share only because the share has left the index.', 'index', 'equity', 'The index decides, and not a view of the manager.'),
    item('Its portfolio consists of units of three other schemes, two for shares and one for bonds.', 'fof', 'hybrid', 'It holds schemes and not securities. The costs of both layers count.'),
    item('It invests in the units of one scheme abroad and in nothing else.', 'fof', 'equity', 'It reaches foreign shares through another fund.'),
  ],
});

type Way = 'sip' | 'swp' | 'stp' | 'switch' | 'payout';
const ways = classifyTemplate<Way>({
  id: 'V23.which-plan-fits-this-wish',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    sip: { label: 'Systematic investment plan (SIP)', means: 'It puts a fixed sum into a scheme on fixed dates.' },
    swp: { label: 'Systematic withdrawal plan (SWP)', means: 'It takes a fixed sum out of a scheme on fixed dates.' },
    stp: { label: 'Systematic transfer plan (STP)', means: 'It moves a fixed sum from one scheme to another on fixed dates.' },
    switch: { label: 'Switch', means: 'It moves money from one scheme or plan to another in one step.' },
    payout: { label: 'Payout option', means: 'It pays money when the scheme declares a distribution. Neither date nor sum is fixed.' },
  },
  ask: 'What has this investor chosen?',
  hints: ['Does money go in, come out, or change its place? Once, or at fixed dates?'],
  items: [
    item('₹ 5,000 go from the bank account of a teacher into an equity scheme on the 7th of each month.', 'sip', 'stp', 'New money goes in regularly.'),
    item('A nurse wants to put away a tenth of each salary before it is spent.', 'sip', 'swp', 'A fixed sum on fixed dates goes into the scheme.'),
    item('An order to the bank buys units each month, few of them when the NAV is high and more when it is low.', 'sip', 'stp', 'The sum is fixed, so the number of units changes.'),
    item('A retired couple receives ₹ 30,000 from its debt scheme at each month’s end. Units are redeemed for it.', 'swp', 'payout', 'The couple has fixed the sum. The scheme redeems as many units as it takes.'),
    item('For two years a student’s fees are paid on the 1st of each quarter out of units that the parents hold.', 'swp', 'sip', 'Fixed sums come out on fixed dates.'),
    item('An investor wants a regular income and accepts that the number of units shrinks each month.', 'swp', 'payout', 'Units are redeemed to pay the income.'),
    item('A sum from the sale of a house lies in a liquid scheme. Each week a part of it goes into an equity scheme.', 'stp', 'switch', 'The money changes its place in many steps.'),
    item('Three years before a wedding, a family begins to move ₹ 20,000 a month from shares to a debt scheme of the same fund.', 'stp', 'swp', 'The money stays invested. It goes from one scheme to the other.'),
    item('Once a month units of one scheme are redeemed, and units of another are bought with the same money.', 'stp', 'swp', 'Redeeming and buying are joined in one standing order.'),
    item('An investor moves the whole holding from the regular to the direct plan of a scheme on one day.', 'switch', 'stp', 'It is one step, done once.'),
    item('On hearing of a change in the aim of a scheme, a holder moves all the money at once to another scheme of the fund.', 'switch', 'stp', 'Nothing is spread over time.'),
    item('A holder gets money whenever the scheme declares a distribution. In some years there is none.', 'payout', 'swp', 'The scheme decides on date and sum, and not the holder.'),
    item('The number of units stays the same, but the NAV falls on the day on which money reaches the investor.', 'payout', 'swp', 'No units are redeemed. The money is paid out of the scheme’s assets.'),
  ],
});

const OPTIONS: Fact[] = [
  fact('With the growth option, gains stay in the scheme and raise the NAV.', 'With the growth option, gains are paid out every year.', 'Nothing is distributed. The investor gets the gains when units are sold.'),
  fact('On the day of a payout, the NAV of the payout option falls by the sum distributed and the levy on it, if any.', 'A payout leaves the NAV of the payout option as it was.', 'The money leaves the pool, so each unit is worth less.'),
  fact('A payout may contain a part of the investor’s own capital.', 'A payout consists of fresh income that comes on top of the capital.', 'Hence the official name: income distribution cum capital withdrawal.'),
  fact('After some payouts, the growth option of a scheme has a higher NAV than the payout option.', 'After some payouts, the payout option of a scheme has a higher NAV than the growth option.', 'The money paid out no longer works in the payout option.'),
  fact('With the reinvestment option, the investor gets more units and no money.', 'With the reinvestment option, the investor gets money and keeps the same units.', 'The distribution buys new units at the lower NAV.'),
  fact('Before tax, a distribution changes the form of an investor’s wealth and not its size.', 'A distribution makes the investor richer by the sum received.', 'What comes as money is missing in the NAV.'),
  fact('Growth and payout option of one scheme hold the same portfolio.', 'The payout option holds safer securities than the growth option.', 'They differ only in what happens to the gains.'),
  fact('Payouts of a scheme are not certain, even if there have been some every year.', 'A scheme that has paid out every year is bound to go on.', 'A payout needs surplus and a decision to distribute it.'),
  fact('For someone who does not need money now, the growth option leaves more at work.', 'For someone who does not need money now, the payout option leaves more at work.', 'Money that is paid out earns nothing in the scheme any more.'),
  fact('Whoever needs a fixed sum each month can plan it better with withdrawals than with payouts.', 'Whoever needs a fixed sum each month can rely on payouts, as their size is fixed.', 'With a withdrawal plan the investor fixes sum and date.'),
  fact('Transfer of a distribution means that it is put into another scheme.', 'Transfer of a distribution means that it is paid to another person.', 'The money buys units of a second scheme for the same investor.'),
  fact('Buying units just before a payout gives no profit.', 'Buying units just before a payout is an easy profit.', 'The buyer pays the high NAV and gets a part of this money back.'),
  fact('Older papers call the payout option the “dividend” option.', 'The payout option is a new kind of scheme that has replaced the growth option.', 'Only the name has changed. It now says that capital may be paid back.'),
];
const options = statementsTemplate({ id: 'V23.three-statements-on-growth-and-payout', conceptId: 'c5', difficulty: 'medium', about: 'the growth, payout and reinvestment options of a scheme', facts: OPTIONS, hints: ['Where is the money after the distribution?'] });

const PLANS: Fact[] = [
  fact('Direct and regular plan of a scheme hold the same portfolio.', 'The direct plan of a scheme is run by another manager than the regular plan.', 'They differ only in what the distributor costs.'),
  fact('The direct plan of a scheme has a lower expense ratio than its regular plan.', 'The direct plan of a scheme costs more, as the investor deals with the fund itself.', 'No commission to a distributor is taken out of it.'),
  fact('Direct and regular plan of a scheme have separate NAVs.', 'Direct and regular plan of a scheme share one NAV.', 'Their expenses differ, so their worth grows at a different speed.'),
  fact('A higher NAV of the direct plan does not mean that it is dearer.', 'A higher NAV of the direct plan means that its units are overpriced.', 'It has kept more of the same gains. The future percentage return is what counts.'),
  fact('An investor in the direct plan has to choose and watch the scheme alone, or pay an adviser apart.', 'An investor in the direct plan gets the service of a distributor at no cost.', 'The regular plan pays for the distributor. The direct plan saves this cost and leaves out the service.'),
  fact('The gap between the two plans grows with the years.', 'The gap between the two plans is a single sum at the time of purchase.', 'The commission is taken from the assets as long as the money is invested.'),
  fact('The commission of a distributor is paid out of the expenses of the regular plan.', 'The commission of a distributor is paid by the investor in cash on the day of purchase.', 'It lowers the NAV a little each day, so many investors do not notice it.'),
  fact('An investor who needs advice may do better with the regular plan than alone.', 'The direct plan always leaves an investor with more money, whatever the investor does with it.', 'Costs are lower, but a wrong choice or a sale in fear can cost more than a commission.'),
  fact('The two plans of a scheme earn the same return before expenses.', 'The regular plan of a scheme earns a higher return before expenses.', 'The securities are the same.'),
  fact('An investment plan of monthly sums can be set up in the direct plan too.', 'An investment plan of monthly sums can be set up only in the regular plan.', 'SIP says when money goes in. Direct says through whom.'),
  fact('Growth and payout options can exist in both plans of a scheme.', 'The direct plan of a scheme is the same thing as its growth option.', 'One pair is about commission, the other about what happens to the gains.'),
  fact('Over many years, a difference of one per cent a year in costs takes well over one per cent of the final sum.', 'A difference of one per cent a year in costs takes one per cent of the final sum, however long the money stays.', 'It is taken every year, and the returns on it are lost as well.'),
];
const plansTf = tfTemplate({ id: 'V23.tf-direct-and-regular-plan', conceptId: 'c7', difficulty: 'medium', facts: PLANS, hints: ['Same portfolio, but who is paid out of it?'] });

type Gain = 'spread' | 'skill' | 'scale' | 'exit' | 'small' | 'watch';
const gains = classifyTemplate<Gain>({
  id: 'V23.which-advantage-is-at-work',
  conceptId: 'c8',
  difficulty: 'medium',
  cats: {
    spread: { label: 'Spreading of risk', means: 'Many different securities soften the fall of a single one.' },
    skill: { label: 'Professional management', means: 'People with training, data and time select the securities.' },
    scale: { label: 'Lower cost of dealing', means: 'A large pool buys and sells in large lots at a lower cost for each rupee.' },
    exit: { label: 'Liquidity', means: 'Units can be turned into money within days.' },
    small: { label: 'Access with small sums', means: 'A little money is enough to take part in a pool.' },
    watch: { label: 'Regulation and open reports', means: 'Rules, trustees and published figures protect the investor.' },
  },
  ask: 'Which advantage of mutual funds does this case show?',
  hints: ['What would the investor lack without the fund?'],
  items: [
    item('A company in the portfolio fails. The NAV loses one and a half per cent.', 'spread', 'skill', 'Only a small part of the money was in this company.'),
    item('The portfolio holds makers of cars, medicine, soap and software. In a poor year for cars the others hold up the NAV.', 'spread', 'skill', 'Different trades seldom suffer all at once.'),
    item('Bonds of forty borrowers lie in the scheme. One of them pays late, and hardly any holder notices.', 'spread', 'exit', 'Each borrower owes only a small part of the whole.'),
    item('Four analysts visit companies all year. An investor with a full-time job in a hospital could not do this.', 'skill', 'watch', 'The investor uses the time and knowledge of others.'),
    item('Before a bond is bought, a team works through the accounts of the borrower.', 'skill', 'watch', 'Study before the purchase is the work of the manager.'),
    item('The investor cannot tell a cheap share from a dear one, and leaves this to people who have learned it.', 'skill', 'spread', 'Knowledge is what this investor gets.'),
    item('The scheme pays its broker a far smaller part of each deal than a private buyer of ten shares would.', 'scale', 'small', 'Large orders are cheaper for each rupee.'),
    item('The cost of keeping and recording securities is shared by three lakh investors.', 'scale', 'small', 'For each of them only a few rupees remain.'),
    item('After an accident a family redeems its units and has the money in its bank account in the same week.', 'exit', 'small', 'A flat or a private loan could not be turned into money so fast.'),
    item('An investor redeems just a third of the units, on an ordinary business day, and keeps the rest.', 'exit', 'small', 'An open-ended scheme takes back any number of units.'),
    item('With ₹ 500, a student takes part in a portfolio of sixty companies.', 'small', 'spread', 'Alone, the student could not even buy one share of some of them.'),
    item('A shop assistant buys units for ₹ 1,000 each month. No share dealer would advise on so little money.', 'small', 'skill', 'The pool takes sums that are too small for other ways of investing.'),
    item('Each month the investor can read in which securities the scheme has put the money.', 'watch', 'skill', 'The rules force the fund to show its portfolio.'),
    item('A trustee company, a custodian, an auditor and SEBI all look at what the manager does.', 'watch', 'spread', 'Several bodies stand between the money and its misuse.'),
  ],
});

const NEEDS: Scene[] = [
  scene('A firm holds ₹ 2 crore for wages that it has to pay in five weeks. It would like the money to earn a little until then, with hardly any swings.', 'A liquid scheme', 'It lends for very short terms to sound borrowers. Its NAV hardly swings, and the money comes back within days.',
    ['An index fund on large shares', 'Looked at the return of long years.', 'Within five weeks shares may lose a tenth of their worth.'], ['A gilt scheme for long bonds', 'Took no risk of default for no risk at all.', 'Long bonds lose when interest rates rise.'], ['A close-ended debt scheme', 'Forgot the date of the payment.', 'It pays back only at the end of its term.']),
  scene('Someone of thirty saves for the years after sixty, will not need the money before, and stays calm when prices fall by a third. The aim is growth above the rise of prices.', 'A diversified equity scheme', 'The long time allows for swings, and shares give a part in the growth of many firms.',
    ['A liquid scheme', 'Avoided every swing although time is long.', 'After tax and rising prices little growth may remain.'], ['A sector scheme for one trade', 'Took more risk without a reason.', 'The stated wish does not ask for a bet on one trade.'], ['A scheme for overnight loans', 'Took the shortest kind of lending for a goal of thirty years.', 'It keeps the money ready, but hardly lets it grow.']),
  scene('An investor thinks that few managers do better than the market after costs, and wants a share scheme that is cheap and needs no trust in a manager’s choice.', 'An index fund on a broad index', 'It copies the market at a low cost. Nobody has to choose.',
    ['A focused equity scheme', 'Took the opposite of the stated view.', 'It rests on a manager’s choice of at most a few dozen shares.'], ['A value scheme', 'Took a style for a copy of the market.', 'Its manager has to find cheap shares.'], ['A conservative hybrid scheme', 'Mixed up low cost and low risk.', 'It is mostly debt, and its manager decides.']),
  scene('A couple will need its savings for a daughter’s studies in 2041. It wants a mixture that turns safer by itself as this year comes near.', 'A life cycle fund that ends about 2041', 'Its plan lowers the part in shares step by step until the target year.',
    ['A balanced hybrid scheme', 'Took a steady mixture for a changing one.', 'Its part in shares stays within the same limits in 2041.'], ['An equity scheme with a long record', 'Forgot the last years before the goal.', 'It still holds shares when the money is needed.'], ['An arbitrage scheme', 'Took a scheme for short gaps in prices.', 'It has no target year and no plan of this kind.']),
  scene('An investor expects interest rates to fall for some time, accepts swings, and does not want any risk of a borrower failing.', 'A gilt scheme with long bonds', 'The State is the borrower. When rates fall, long bonds gain most.',
    ['A credit risk scheme', 'Took high interest for low risk.', 'It lends to weaker borrowers on purpose.'], ['A scheme for overnight loans', 'Forgot the wish to gain from falling rates.', 'Loans of one day hardly change in price.'], ['A floating rate scheme', 'Took the opposite of the wish.', 'Its interest falls with the market, and its price hardly rises.']),
  scene('A careful saver wants mainly interest from bonds, with a small part in shares so that the money may grow a little.', 'A conservative hybrid scheme', 'Most of it is debt, and a small part is in shares.',
    ['An aggressive hybrid scheme', 'Turned the weights round.', 'It holds about two thirds or more in shares.'], ['A dividend yield scheme', 'Took shares that pay dividends for bonds.', 'It is an equity scheme with the swings of shares.'], ['A corporate bond scheme', 'Left out the wish for some shares.', 'It holds debt only.']),
  scene('An investor wants to share in the price of gold without a locker, and to be able to sell at any hour of the trading day.', 'A gold exchange traded fund', 'It holds gold, and its units trade on the exchange all day.',
    ['A scheme for shares of gold mines', 'Took firms for the metal.', 'Their shares also depend on costs, debts and managers.'], ['A gilt scheme', 'Was misled by the name.', 'Gilts are bonds of the State and have nothing to do with gold.'], ['A multi asset scheme', 'Took a mixture for the metal itself.', 'Gold is only one of its three or more parts.']),
  scene('A salaried investor wants an equity scheme for which the tax law may allow a deduction, and accepts that the money is locked in for three years.', 'An equity linked savings scheme', 'It is the equity scheme with a lock-in of three years that was made for a tax deduction.',
    ['A flexi cap scheme', 'Took any equity scheme.', 'It has no lock-in and no link with a deduction.'], ['A close-ended debt scheme of three years', 'Looked at the three years only.', 'It holds debt and not shares.'], ['An interval scheme', 'Mixed up lock-in and windows.', 'Its windows have nothing to do with a tax rule.']),
  scene('An investor holds shares of a dozen large companies and now looks for a scheme with young, small companies. Heavy swings are accepted.', 'A small cap scheme', 'It invests mainly in companies below the largest ones, with the chances and swings that go with them.',
    ['A large cap scheme', 'Doubled what is there already.', 'It holds the kind of company that the investor has.'], ['A fund of funds for bonds', 'Looked for safety where risk is accepted.', 'It holds no small companies.'], ['An index fund on the largest fifty shares', 'Doubled what is there already.', 'Small companies are not in such an index.']),
  scene('A trust may lend, but must not hold any shares. It wants loans to sound companies with high ratings and can leave the money for four years.', 'A corporate bond scheme', 'It holds mainly highly rated bonds of companies.',
    ['An equity savings scheme', 'Was misled by the word savings.', 'It holds shares, though a part of the risk is hedged.'], ['A credit risk scheme', 'Overlooked the wish for high ratings.', 'It lends mainly to borrowers below the best grades.'], ['A balanced hybrid scheme', 'Overlooked the ban on shares.', 'About half of it is in shares.']),
  scene('An investor wants shares when they are cheap and more debt when they are dear, and leaves this decision to a manager.', 'A balanced advantage scheme', 'Its manager shifts between shares and debt as the market changes.',
    ['A balanced hybrid scheme', 'Was misled by the similar name.', 'Its parts stay near one half each.'], ['A life cycle fund', 'Took a plan by years for a view on prices.', 'Its mixture follows the calendar and not the market.'], ['A contra scheme', 'Took one style of buying shares.', 'It stays in shares, though in unpopular ones.']),
  scene('Two retired teachers want ₹ 25,000 on the 5th of every month. They hold units of a debt scheme with the growth option.', 'A systematic withdrawal plan', 'It redeems units for the fixed sum on the fixed day.',
    ['The payout option of the scheme', 'Took a distribution for a pension.', 'Its date and size are not in the hands of the investors.'], ['A systematic transfer plan', 'Moved the money instead of paying it out.', 'It would go into another scheme and not to the bank.'], ['A close-ended debt scheme', 'Locked up money that is needed monthly.', 'It pays at the end of its term.']),
];
const needs = sceneTemplate({ id: 'V23.which-kind-fits-the-stated-wish', conceptId: 'c4', difficulty: 'medium', scenes: NEEDS.map((x) => ({ ...x, stem: `${x.stem} Which of these fits the stated wish best?` })), hints: ['Look for the time, the swings that are accepted, and what must not be held.'], conventions: ['Go by the usual features of each kind. This is no advice to buy.'] });

const CLAIMS: Scene[] = [
  scene('A distributor says: “Scheme A has a NAV of ₹ 12 and Scheme B one of ₹ 480. Take A: it is cheap and has more room to rise.”', 'The level of the NAV says nothing about future gains.', 'A sum of money buys a share in a portfolio. If both portfolios rise by 10%, both sums rise by 10%, with many units or with few.',
    ['This is true, as a low NAV leaves more room to rise.', 'Took a unit for a share with a fair price of its own.', 'The NAV is just assets by number of units. It has no ceiling.'], ['This is wrong, as a high NAV proves better management.', 'Turned the mistake round.', 'A high NAV may only show that the scheme is old and has paid out nothing.'], ['This is true only if both schemes have the same size.', 'Added a condition that changes nothing.', 'The size of the schemes does not make a NAV cheap.']),
  scene('An advertisement says: “With our monthly plan you cannot lose. Its average cost lies below the average price.”', 'The cost may be below the average price and still above today’s NAV.', 'A plan lowers the average cost, but when prices end low, the holding is worth less than was paid in.',
    ['It holds, as average cost is always the lowest NAV of the period.', 'Mixed up average cost and lowest price.', 'It lies between the lowest and the highest NAV that was paid.'], ['It holds if the plan runs for at least a year.', 'Made time into a guarantee.', 'A falling market may last longer than a year.'], ['It is wrong, as the average cost lies above the average price.', 'Denied the part that is right.', 'With a fixed sum the average cost is at or below the average price.']),
  scene('A friend buys units on the day before a payout of ₹ 3 a unit “to pick up the ₹ 3 for nothing”. The NAV before the payout is ₹ 33.', 'The units fall to about ₹ 30, so nothing is won.', 'The buyer pays ₹ 33, then holds ₹ 30 in units and ₹ 3 in money, and tax may fall due on the ₹ 3.',
    ['The gain is ₹ 3 a unit, but only for one day.', 'Took a payout for a gift.', 'The ₹ 3 come out of the pool that the buyer has just paid for.'], ['The gain is ₹ 3 a unit less the exit load.', 'Looked for the fault in a charge.', 'Even without any load nothing is won.'], ['The NAV stays at ₹ 33, as the payout is income.', 'Thought that a payout leaves the assets untouched.', 'Money that leaves the scheme lowers its assets.']),
  scene('An investor holds units of nine large cap schemes and says: “Now my risk is spread nine times.”', 'The nine schemes may hold much the same shares.', 'They all choose among the largest hundred companies. A second or ninth scheme of this kind spreads little, but adds work.',
    ['The risk is a ninth of that of one scheme.', 'Divided the risk by the number of schemes.', 'Risks that move together do not shrink like this.'], ['The risk is higher, as nine managers make nine mistakes.', 'Turned the mistake round.', 'More managers do not raise the risk. They just hardly lower it here.'], ['Nine schemes shut out the risk of the market.', 'Took spreading for a shield against everything.', 'When the whole market falls, all nine fall.']),
  scene('A saver sells a scheme after a bad year and says: “The trustees should have stopped the loss. That is their work.”', 'Trustees watch the rules and not the market.', 'They see to it that the manager acts honestly, by the rules and by the aim of the scheme. Falling prices are the risk of the unit holders.',
    ['Trustees have to pay for losses of more than a tenth.', 'Took trustees for insurers.', 'They answer for negligence and not for the market.'], ['Trustees choose the shares and so are to blame.', 'Mixed up trustees and manager.', 'The asset management company invests the money.'], ['Trustees should have closed the scheme before the fall.', 'Asked for the gift of seeing into the future.', 'Nobody knows a fall in advance.']),
  scene('A cousin says: “I put ₹ 6 lakh into one equity scheme at once and my brother spread it over six months. I will earn more, as my money works longer.”', 'It depends on the prices of these six months.', 'If prices rise, the single payment wins. If they first fall, the spread one does. More time in the market helps on average, but it is not certain.',
    ['This is right in every case, as time decides.', 'Made a tendency into a law.', 'When prices fall at first, later purchases are cheaper.'], ['This is wrong in every case, as spreading always wins.', 'Took spreading for a sure gain.', 'In a market that rises from the start, waiting costs money.'], ['Both will earn the same, as they hold the same scheme.', 'Forgot the days of purchase.', 'They have paid different prices for their units.']),
  scene('A bank clerk tells a pensioner: “This debt scheme is like a fixed deposit, only with more interest.”', 'Its NAV may fall when rates rise or a borrower fails.', 'A deposit is a debt of the bank with fixed interest. A unit is a share in bonds, whose prices move.',
    ['It is safer, as SEBI covers losses of debt schemes.', 'Took supervision for insurance.', 'SEBI makes rules. It pays for nobody’s loss.'], ['It is the same, as bonds pay fixed interest too.', 'Overlooked the price of the bonds.', 'The interest is fixed, but the worth of the bonds is not.'], ['It is riskier than any equity scheme.', 'Went from one end to the other.', 'As a rule, sound debt schemes swing much less than shares.']),
  scene('An uncle advises: “Never take the direct plan. Its NAV is ₹ 58 and that of the regular plan ₹ 54. You pay ₹ 4 more for the same thing.”', 'The higher NAV shows the lower costs of the past.', 'Both plans began together. The direct plan has kept more of the same gains, and from now on it will again keep a little more.',
    ['The advice is right, as fewer units mean less return.', 'Counted units and not percentages.', 'The return is worked out on the money and not on the number of units.'], ['The advice is right until both NAVs are equal again.', 'Expected the two to meet.', 'As long as the costs differ, the gap widens.'], ['The higher NAV shows that the direct plan takes more risk.', 'Looked for another portfolio.', 'Both plans hold the same securities.']),
  scene('A new scheme is offered at ₹ 10 a unit. A seller says: “An older one with the same aim and holdings costs ₹ 90, so the new one is a bargain.”', '₹ 9,000 buy the same portfolio in both schemes.', 'In one case 900 units, in the other 100. Only costs, manager and record can make a difference, and the new scheme has no record yet.',
    ['The new one is better, as it can grow ninefold.', 'Took ₹ 90 for a goal that the new scheme will reach.', 'The old scheme may have needed twenty years for it.'], ['The old one is better, as its units are worth more.', 'Turned the mistake round.', 'A unit for ₹ 90 is no gain for somebody who pays ₹ 90 for it.'], ['The new one is better, as it has no expenses in the first year.', 'Invented an advantage.', 'Expenses are charged from the start.']),
  scene('A colleague has a monthly plan and stops it whenever prices fall, “until things look better”.', 'It gives up the cheap units that the plan is for.', 'The same sum buys most units in weak months. Whoever leaves them out buys only on dear days.',
    ['It is wise, as units bought in a fall lose at once.', 'Looked at the next week only.', 'What counts is the price at the end, and cheap units help most.'], ['It makes no difference, as the sum is the same later.', 'Forgot that the price has changed by then.', 'Later the same money buys fewer units.'], ['It is wise, as average cost falls when purchases stop.', 'Thought that waiting lowers the cost.', 'Leaving out cheap purchases raises the average cost.']),
  scene('A saver learns that the asset management company of a scheme is in debt and fears: “Its banks will take my shares.”', 'The securities are held in trust and are not its property.', 'Creditors of the manager have no claim on them. The trustees can appoint another manager.',
    ['The banks rank before the unit holders.', 'Treated the scheme as a part of the company.', 'The pool is not among the assets of the company.'], ['The custodian will share them out among the banks.', 'Gave the custodian a power that it lacks.', 'It keeps the securities for the unit holders.'], ['Unit holders get back what they had paid in, and no more.', 'Took units for a deposit.', 'They own the pool at its present worth, higher or lower.']),
  scene('An investor compares two schemes and says: “The one with payouts of ₹ 2 a year is better. The other has never paid anything.”', 'Payouts and the change of the NAV count together.', 'A scheme that keeps its gains shows them in a higher NAV. Only the total return can be compared.',
    ['This is right, as money in hand is what counts.', 'Left out what the units are worth.', 'The other scheme may have gained more in its NAV.'], ['This is wrong, as payouts are a sign of losses.', 'Turned the mistake round.', 'A payout is neither a gain nor a loss.'], ['This is right if both schemes are of the same age.', 'Added a condition that does not help.', 'Even then the change of the NAV would be missing.']),
];
const claims = sceneTemplate({ id: 'V23.what-is-wrong-with-this-advice', conceptId: 'c8', difficulty: 'complex', scenes: CLAIMS.map((x) => ({ ...x, stem: `${x.stem}\n\nWhat is the best reply?` })), hints: ['Follow the money: what is in the pool before, and what after?'] });

const DUTIES: Scene[] = [
  scene('The manager of a scheme has bought shares from a firm of its own group at ₹ 212, while the market price was ₹ 190. Who has to take this up first on behalf of the unit holders?', 'The trustee company', 'It holds the property for the unit holders and has to review dealings with firms of the group.',
    ['The custodian', 'Took keeping for judging.', 'It settles what it is told to settle and does not judge prices.'], ['The registrar', 'Took the keeper of lists for a guardian.', 'It knows the unit holders, but not the deals.'], ['The distributor', 'Turned to whoever sold the units.', 'It has no right to look into the deals of a scheme.']),
  scene('An asset management company wants to advise large clients of its own and also run the schemes. Shares that will soon be bought for a scheme are first bought for a client. What is the main fault?', 'The client gains at the cost of the unit holders', 'The later purchase of the scheme drives the price up. The manager has used its knowledge against those for whom it works.',
    ['The client pays a lower fee than the unit holders', 'Looked at the fee.', 'The fault lies in the order of the deals.'], ['The scheme buys fewer shares than it had planned', 'Looked at the number and not at the price.', 'It may buy as many, but at a worse price.'], ['The custodian has to keep two sets of shares', 'Took more work for a fault.', 'A custodian keeps securities for many clients.']),
  scene('The sponsor calls the fund manager and asks for bonds of a weak firm of its group to be bought for the liquid scheme. What should the manager do?', 'Refuse, as only the interest of unit holders counts', 'The sponsor owns a part of the company that manages, and not the money that is managed.',
    ['Agree, as the sponsor has founded the fund', 'Took the founder for the owner.', 'The money belongs to the unit holders.'], ['Agree, if the bonds pay higher interest than others', 'Took high interest for a good reason.', 'High interest of a weak firm is a sign of risk.'], ['Leave the decision to the custodian of the scheme', 'Passed the matter to a body without a say.', 'A custodian does not choose securities.']),
  scene('The trustees find out that the manager has ignored the aim of a scheme for months. The unit holders have suffered. Which power fits the position of the trustees?', 'To call the manager to account and, if need be, replace it', 'The manager works under an agreement with the trustees. They watch it, and can end the agreement by the rules.',
    ['To run the portfolio themselves from now on', 'Mixed up watching and managing.', 'Trustees do not invest. They need another manager for this.'], ['To pay the loss out of another scheme of the fund', 'Mixed the money of two schemes.', 'The other scheme belongs to other people.'], ['To wait, as the manager answers to the sponsor only', 'Turned the chain of duties round.', 'The manager answers to the trustees.']),
  scene('Why does the law ask that a large part of the directors of the trustee company be independent of the sponsor?', 'So that they can say no to the sponsor’s own firm', 'The sponsor usually controls the manager. Watchers who depend on the same house would hardly object.',
    ['So that they can choose better shares for the schemes', 'Mixed up watching and investing.', 'Trustees do not choose shares.'], ['So that the sponsor need not put in any capital', 'Linked two things that have no link.', 'The sponsor still has to put money into the manager.'], ['So that the fund pays less tax on its income', 'Looked for a gain in tax.', 'Independence serves control. It has nothing to do with tax.']),
  scene('A scheme holds bonds for ₹ 300 crore. Its manager also wants to keep the bonds and confirm at the year’s end that they are there. What speaks against it?', 'Nobody outside would see it if bonds were missing', 'If one firm both decides and keeps, it checks itself. So a custodian keeps the bonds, and an auditor checks.',
    ['Bonds must always be kept by the borrower', 'Gave the paper to the wrong side.', 'The borrower owes the money. It cannot keep the claim against itself.'], ['A manager may hold bonds only for equity schemes', 'Invented a rule.', 'The split of tasks holds for all schemes.'], ['The registrar has to keep the bonds of a scheme', 'Mixed up two service firms.', 'The registrar keeps the list of unit holders.']),
  scene('A registrar’s computer fails for two days. Which work stands still?', 'Purchases and redemptions of units', 'The registrar records who holds how many units and works through requests.',
    ['Sales of shares by the fund manager', 'Mixed up the two sides of a fund.', 'The manager deals through brokers. The custodian settles.'], ['The safe keeping of the bonds', 'Mixed up registrar and custodian.', 'The bonds are entries at a depository, kept through the custodian.'], ['The meetings of the trustee company', 'Thought that everything hangs on one system.', 'Trustees can meet without the list of unit holders.']),
  scene('An asset management company runs eleven schemes. One of them has lost much money, and its manager proposes to pass ₹ 4 crore to it from a scheme that did well. What is right?', 'It may not be done, as each scheme has its own holders', 'The gain belongs to the holders of the good scheme. A fund is not one purse.',
    ['It may be done, as both belong to the same trust', 'Took the fund for one pool.', 'The trust holds many pools, each for its own holders.'], ['It may be done, if the sponsor agrees in writing', 'Gave the sponsor a right over the money.', 'The sponsor does not own the money of the schemes.'], ['It may be done, if the sum is paid back in a year', 'Took the gift for a loan.', 'The holders of the good scheme have not agreed to lend.']),
  scene('A sponsor sells its whole stake in the asset management company to another group. Why does this matter to unit holders, although the portfolio stays the same?', 'Others will now decide on the people and ways of the manager', 'They trusted a certain house. So such a change needs approvals, and holders are given a chance to leave.',
    ['The securities pass into the property of the new group', 'Took the manager for the owner.', 'They stay in trust for the unit holders.'], ['The NAV is set back to the face value on that day', 'Invented an effect on the NAV.', 'The worth of the portfolio does not change.'], ['The trustees lose their duties to the unit holders', 'Thought that the duties go with the sponsor.', 'The trustees go on holding the property and watching.']),
  scene('Who is the right one to blame if a statement shows 500 units although the investor has paid for 550, and the money has reached the scheme?', 'The registrar and transfer agent', 'It issues units and statements from its records. The mistake lies there, though the fund has to put it right.',
    ['The custodian of the scheme', 'Mixed up units and securities.', 'It keeps what the scheme owns, and not the list of investors.'], ['The auditor of the scheme', 'Took the checker for the doer.', 'An auditor looks at samples after the year.'], ['The sponsor of the fund', 'Went back to the founder.', 'It has no part in daily entries.']),
  scene('A new fund wants to save money. The same three people are to be directors of the trustee company and of the asset management company. What is the objection?', 'They would have to watch their own work', 'Trustees judge the manager on behalf of the unit holders. Nobody judges themselves strictly.',
    ['Three people are too few to choose good shares', 'Looked at the number and not at the role.', 'The objection would hold for thirty people too.'], ['Directors of a manager may not own units', 'Invented a rule.', 'Such units have to be reported, but that is another matter.'], ['The trustee company would need a second custodian', 'Linked two things that have no link.', 'Custody does not depend on the directors.']),
  scene('An investor’s money comes from the sale of a field and is to be paid back in ten years with a sure sum. The distributor points to the name of the sponsor, a famous bank. What does the name of the sponsor secure?', 'Neither a return nor the money that was paid in', 'The sponsor puts capital into the manager. It does not stand for the results of the schemes.',
    ['At least the money that was paid in', 'Took the sponsor for a guarantor.', 'Units are no deposit with the sponsor’s bank.'], ['The interest of a bank deposit', 'Took units for a deposit.', 'The return depends on the portfolio.'], ['A seat for the investor among the trustees', 'Invented a right.', 'Unit holders have rights to information and to vote on some matters.']),
];
const duties = sceneTemplate({ id: 'V23.who-has-to-act-and-why', conceptId: 'c2', difficulty: 'complex', scenes: DUTIES, hints: ['To whom does the money belong, and who watches whom?'] });

export const wordTemplates: Template[] = [
  ...[matchParties, who, trueOf, structure, ways, groups, needs, options, gains, duties, claims].map(twoMarks),
  natureTf,
  plansTf,
];
