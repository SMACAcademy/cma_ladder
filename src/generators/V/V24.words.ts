/** V24 word templates: founders and manager (c1), trustees (c2), limits (c3), expenses (c4), names of schemes (c5), rights of holders (c6), liquid schemes (c7), values and the end of a scheme (c8). */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { NOW, dated, scene, twoMarks } from './V24.shared';

const matchTerms = matchTemplate({
  id: 'V24.match-rule-word-and-meaning',
  conceptId: 'c4',
  difficulty: 'easy',
  intro: 'Match each term from the rules for mutual funds with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Base expense ratio', 'What managing and distributing the scheme costs, before brokerage and levies'],
    ['Total expense ratio', 'All expenses of a scheme in per cent of its average daily net assets'],
    ['Exit load', 'A charge on units that are redeemed early'],
    ['Entry load', 'A charge on buying units, which is no longer allowed'],
    ['Cut-off time', 'The hour that decides which day’s NAV an investor gets'],
    ['Net worth of the manager', 'The company’s own capital, which it has to keep at all times'],
    ['Risk-o-meter', 'A picture that shows one of six levels of risk'],
    ['Fundamental attribute', 'A basic feature of a scheme, such as its type and its aim'],
    ['Fair valuation', 'Showing a security at what it could be sold for today'],
    ['Winding up', 'Ending a scheme: sell the assets, pay the debts, share out the rest'],
    ['Trail commission', 'Payment to a distributor for as long as the money stays invested'],
    ['Scheme information document', 'The paper that tells investors about aim, risk and costs of a scheme'],
  ],
  hints: ['Begin with the pair that you are sure of.'],
});

type Actor = 'sponsor' | 'trustee' | 'amc' | 'holders' | 'sebi';
const mustAct = classifyTemplate<Actor>({
  id: 'V24.whose-duty-or-right-is-this',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    sponsor: { label: 'Sponsor', means: 'The sponsor founds the fund, shows a sound record and pays capital into the asset management company.' },
    trustee: { label: 'Trustee company', means: 'The trustee company holds the property for the unit holders, watches the manager and reports to SEBI.' },
    amc: { label: 'Asset management company', means: 'The asset management company runs the schemes, values their assets and answers for its own mistakes.' },
    holders: { label: 'Unit holders', means: 'Unit holders own the pool. They may vote on some matters, and they may leave.' },
    sebi: { label: 'SEBI', means: 'SEBI registers mutual funds, writes the rules and may order steps in the interest of the unit holders.' },
  },
  ask: 'By the rules for mutual funds, whose duty or right is this?',
  hints: ['Is it about founding, watching, managing, owning or supervising?'],
  items: [
    item('To show five years in financial services before the fund is registered.', 'sponsor', 'amc', 'The record is asked of the founder.'),
    item('To bring in at least 40% of the net worth of the company that will manage the schemes.', 'sponsor', 'holders', 'Whoever founds the fund must risk capital of its own in the manager.'),
    item('To sign the deed that creates the trust and names the trustees.', 'sponsor', 'sebi', 'The deed is made by the founder in favour of the trustees.'),
    item('To send SEBI a report on the work of the mutual fund every half-year.', 'trustee', 'amc', 'Whoever watches the manager reports to the regulator.'),
    item('To check every quarter whether the manager still has the net worth that is asked for.', 'trustee', 'sponsor', 'This check is a part of watching the manager.'),
    item('To review dealings between the schemes and firms of the manager’s own group.', 'trustee', 'sebi', 'The trustees have to see that nobody gains at the cost of the unit holders.'),
    item('To pay interest out of its own pocket when redemption money goes out late.', 'amc', 'trustee', 'The delay is the manager’s fault, so the scheme must not bear its cost.'),
    item('To work out the NAV of each scheme every day.', 'amc', 'trustee', 'The manager answers for value and NAV.'),
    item('To bear the cost of launching a new scheme.', 'amc', 'holders', 'Such costs may no longer be charged to the scheme.'),
    item('To end the appointment of the manager by a resolution of 75%.', 'holders', 'sponsor', 'With so large a majority, those whose money it is can part with the manager.'),
    item('To leave at the NAV without exit load when the aim of the scheme is changed.', 'holders', 'trustee', 'Whoever did not choose the new aim must be able to go free of cost.'),
    item('To vote, with one vote for each unit, when the trustees want to wind up a scheme.', 'holders', 'sebi', 'The end of a scheme touches the money of the owners, so they are asked.'),
    item('To grant or refuse the registration of a mutual fund.', 'sebi', 'trustee', 'No fund may begin without it.'),
    item('To set how much a scheme may charge its investors for expenses at most.', 'sebi', 'amc', 'The limit is a rule. The manager may charge less.'),
    item('To order that a scheme be wound up in the interest of its investors.', 'sebi', 'sponsor', 'This is one of the three ways to an early end of a scheme.'),
  ],
});

const FOUND: Fact[] = [
  fact('A sponsor with a record of profits needs five years in financial services.', 'A sponsor needs no experience in financial services if it is rich enough.', 'Money alone does not show that a house can be trusted with the savings of others.'),
  fact('The sponsor has to contribute at least 40% of the net worth of the asset management company.', 'The sponsor may leave the whole capital of the asset management company to others.', 'Whoever founds a fund must have a stake of its own in the manager.'),
  fact('The asset management company must keep the required net worth at all times.', 'The asset management company needs the required net worth only on the day of registration.', 'If losses eat it up, new capital has to come in.'),
  fact('Since 2026 the rules ask for a net worth of the asset management company of at least ₹ 50 crore. The rules of 1996 began with ₹ 10 crore.', 'Under the rules of 2026 a net worth of ₹ 10 crore is enough for the asset management company.', 'The figure of ₹ 10 crore still stands in older books.'),
  fact('A founder without a record of profits can found a mutual fund, but with more capital and experienced people.', 'A founder without a record of profits is barred from founding a mutual fund.', 'This second route asks for a net worth of the manager of ₹ 150 crore at the start.'),
  fact('At least half of the directors of the asset management company must be free of ties to sponsor and trustees.', 'All directors of the asset management company may come from the sponsor.', 'Free voices on the board protect the unit holders.'),
  fact('A director of the asset management company may not sit on the board of a trustee company.', 'The same directors may lead the asset management company and the trustee company.', 'Nobody should watch over their own work.'),
  fact('An asset management company may not act as trustee of a mutual fund.', 'An asset management company may also act as trustee, if this saves costs.', 'Managing and watching are kept apart.'),
  fact('A new owner may take control of the asset management company only after trustees and SEBI have approved it.', 'A new owner may take control of the asset management company without asking anybody.', 'Unit holders are also told of it and may leave without exit load.'),
  fact('The net worth of the asset management company is its own capital and not the money in the schemes.', 'The money in the schemes counts as net worth of the asset management company.', 'The schemes belong to the unit holders.'),
  fact('A large shareholder of one asset management company may not hold 10% or more of another fund’s manager.', 'A large shareholder of one asset management company may own the managers of other funds as well.', 'The rule keeps rival funds independent of each other.'),
  fact('A mutual fund is registered with SEBI before it offers units.', 'A mutual fund registers with SEBI after its first scheme has succeeded.', 'Investors should be protected from the first rupee on.'),
];
const foundTf = tfTemplate({ id: 'V24.tf-founding-and-managing', conceptId: 'c1', difficulty: 'medium', facts: FOUND, hints: ['What could go wrong for the unit holders without this rule?'] });

const TRUST: Fact[] = [
  fact('At least two-thirds of the directors of the trustee company must be independent.', 'One independent director is enough for the trustee company.', 'Most of those who watch must be free of the house that they watch.'),
  fact('The trustees need the prior approval of SEBI for the appointment of the manager.', 'The trustees may appoint any company as manager and tell SEBI later.', 'The manager must have passed the test of the regulator first.'),
  fact('The chair of the trustee company must be an independent director.', 'The chair of the trustee company must come from the sponsor.', 'The one who leads the watchers should not depend on the watched.'),
  fact('A trust deed may not free the trustees from liability for negligence.', 'A trust deed may state that trustees are not liable for negligence.', 'Such a clause would take the protection from the unit holders.'),
  fact('Trustees must ask the unit holders when they decide to wind up a scheme.', 'Trustees may wind up a scheme without asking anybody.', 'A simple majority of the votes cast is needed.'),
  fact('The auditor of the schemes may not be tied to the auditor of the asset management company.', 'The schemes and the asset management company must have the same auditor.', 'A second pair of eyes finds what the first may overlook.'),
  fact('Trustees do not choose the securities, but they answer for the watch over the manager.', 'Trustees approve each purchase of a security in advance.', 'They look at systems, reports and conflicts of interest.'),
  fact('A trustee who acts in good faith and with due care is not liable for a fall of the market.', 'A trustee has to make good every loss of a scheme.', 'They answer for care and not for prices.'),
  fact('A trustee of one mutual fund may not be trustee of another one.', 'A trustee may serve several mutual funds at the same time.', 'Under the rules of 1996 an independent trustee could do so with approval. Newer rules have ended this.'),
  fact('The trustees can stop new schemes of a manager whose schemes show grave faults.', 'The trustees have no say in the launch of new schemes.', 'Each new scheme needs their approval, and they may refuse it until the faults are removed.'),
  fact('Trustees review the dealings of key people of the asset management company.', 'Private dealings of a fund manager in shares are no concern of the trustees.', 'Whoever knows what a scheme will buy could buy first for private gain.'),
  fact('The trustees must ask the unit holders if three-fourths of the holders demand it.', 'The trustees must ask the unit holders before each payout.', 'Such a request of the holders binds the trustees.'),
];
const trustStatements = statementsTemplate({ id: 'V24.three-statements-on-trustees', conceptId: 'c2', difficulty: 'medium', about: 'the trustees of a mutual fund', facts: TRUST, hints: ['Trustees watch and answer to the unit holders. They do not manage.'] });

type Breach = 'one' | 'control' | 'borrow' | 'lend' | 'group' | 'aim';
const breach = classifyTemplate<Breach>({
  id: 'V24.which-limit-does-this-step-break',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    one: { label: 'Too much in one company', means: 'An active scheme may put at most 10% of its NAV into the shares of one company.' },
    control: { label: 'Too many votes in one company', means: 'All schemes of a fund together may hold at most 10% of the shares with votes of one company.' },
    borrow: { label: 'Borrowing that is not allowed', means: 'A scheme may borrow only for a passing need, such as redemptions, up to 20% of its net assets and for six months.' },
    lend: { label: 'A loan, which a scheme may not give', means: 'A scheme may buy bonds and other debt paper, but it may not advance loans.' },
    group: { label: 'Unlisted paper of the own group', means: 'A scheme may not buy unlisted or privately placed securities of the sponsor’s group.' },
    aim: { label: 'Not true to its category', means: 'A scheme has to keep the least share of assets that its category asks for.' },
  },
  ask: 'Which limit for a mutual fund does this step break?',
  hints: ['Look for the number, or for the partner of the deal.'],
  conventions: [NOW],
  items: [
    item('A flexi cap scheme of ₹ 2,000 crore holds shares of a steel company for ₹ 260 crore and buys more.', 'one', 'control', '₹ 260 crore are 13% of the scheme.'),
    item('The manager of an actively run equity scheme likes a bank so much that a seventh of the scheme is in its shares.', 'one', 'aim', 'A seventh is more than 14%.'),
    item('Each scheme has only 3% of its NAV in a toy company. But five schemes of the fund together own 14% of its votes.', 'control', 'one', 'No single scheme is over its limit. The fund as a whole is.'),
    item('Three schemes of a fund join to own a fifth of the votes of a sugar company and ask for a seat on its board.', 'control', 'group', 'A mutual fund is an investor and should not come to rule companies.'),
    item('Shares have fallen, and a scheme borrows from a bank to buy more of them.', 'borrow', 'lend', 'A purchase of securities is no reason to borrow.'),
    item('To pay leaving investors, a scheme takes a loan of 31% of its net assets.', 'borrow', 'one', 'The purpose is allowed. The size is not.'),
    item('A loan that a scheme took for redemptions is still open after nine months.', 'borrow', 'lend', 'Such a loan is meant for a passing need. It has to end within six months.'),
    item('A scheme hands ₹ 15 crore to a builder, who will pay it back with interest in two years. No security is issued.', 'lend', 'borrow', 'Buying listed bonds of the builder would be another matter.'),
    item('To help a sister scheme, a scheme advances ₹ 40 crore to it for three weeks.', 'lend', 'borrow', 'One scheme may not serve another as a bank.'),
    item('A debt scheme buys debentures that a sister firm of the sponsor has placed privately with it.', 'group', 'lend', 'The danger is that weak paper of the group ends up with the unit holders.'),
    item('An equity scheme takes unlisted shares of a company that the sponsor founded last year.', 'group', 'control', 'Such a purchase helps the sponsor. No market price shows whether it is fair.'),
    item('A small cap fund has kept 48% in small companies for half a year, because larger ones did better.', 'aim', 'one', 'Its category asks for 65% in small companies.'),
    item('A fund that calls itself large cap holds two-thirds in large companies and the rest in small ones.', 'aim', 'control', 'A large cap fund has to hold 80% in large companies.'),
    item('For months a gilt fund has held 60% in bonds of private companies.', 'aim', 'group', 'At least 80% of a gilt fund lie in Government securities.'),
  ],
});

const COSTS: Fact[] = [
  fact('Exit loads are credited to the scheme.', 'Exit loads are income of the asset management company.', 'They make up for the costs that leaving investors cause to those who stay.'),
  fact('No entry load may be charged on the purchase of units.', 'An entry load of up to 6% may be charged on the purchase of units.', 'Entry loads were ended in 2009. Older books still speak of them.'),
  fact('Goods and services tax on the manager’s fee is a part of the total expense ratio.', 'Taxes on the manager’s fee are left out of the total expense ratio.', 'Since April 2026 statutory levies stand outside the base expense ratio, but within the total.'),
  fact('The limit for the base expense ratio of an active scheme falls as the scheme grows.', 'The limit for the base expense ratio is the same for schemes of every size.', 'A larger scheme needs less for each rupee that it manages.'),
  fact('An index fund has a lower limit for its base expense ratio than a small active equity scheme.', 'An index fund has a higher limit for its base expense ratio than an active scheme.', 'To copy an index takes no research.'),
  fact('Costs of launching a scheme are borne by the asset management company, the trustees or the sponsor.', 'Up to 6% of the money raised may be used for the costs of launching a scheme.', 'The 6% stand in older books. Investors now begin with all of their money at work.'),
  fact('Expenses above the limit have to be borne by the asset management company or by those behind it.', 'Expenses above the limit are carried forward to the next year of the scheme.', 'Otherwise the limit would protect nobody.'),
  fact('Brokerage above its own small limit counts as a part of the base expenses.', 'Brokerage may be charged to a scheme without any limit.', 'The rule stops a manager from hiding costs in brokerage.'),
  fact('The total expense ratio is worked out on the daily net assets.', 'The total expense ratio is worked out on the face value of the units.', 'The costs are taken a little each day before the NAV is stated.'),
  fact('An exit load of an open-ended scheme may not exceed 3% of the NAV.', 'An exit load of an open-ended scheme may be as high as its offer document says.', 'A higher load would lock investors in.'),
  fact('A distributor is paid by trail, as long as the money stays in the scheme.', 'A distributor is paid the whole commission in advance.', 'Trail commission gives no reason to talk investors into one new scheme after another.'),
  fact('A scheme may charge less than the limit for expenses.', 'Each scheme has to charge the expenses that the limit names.', 'It is a ceiling and not a price.'),
];
const costTf = tfTemplate({ id: 'V24.tf-expenses-and-loads', conceptId: 'c4', difficulty: 'medium', facts: COSTS, hints: ['Who should bear this cost: the scheme, the leaving investor or the manager?'] });

type Label = 'large' | 'mid' | 'flexi' | 'focused' | 'balanced' | 'gilt' | 'credit';
const labels = classifyTemplate<Label>({
  id: 'V24.which-category-fits-the-portfolio',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    large: { label: 'Large cap fund', means: 'At least 80% in large companies, the first 100 by market value.' },
    mid: { label: 'Mid cap fund', means: 'At least 65% in mid-sized companies, number 101 to 250 by market value.' },
    flexi: { label: 'Flexi cap fund', means: 'At least 65% in shares, of any size of company.' },
    focused: { label: 'Focused fund', means: 'At most 30 different shares.' },
    balanced: { label: 'Balanced hybrid fund', means: '40% to 60% in shares and the rest in debt.' },
    gilt: { label: 'Gilt fund', means: 'At least 80% in Government securities.' },
    credit: { label: 'Credit risk fund', means: 'At least 65% in company bonds rated AA or lower.' },
  },
  ask: 'Under the categories of SEBI, which name fits this scheme best?',
  hints: ['What does the scheme promise to hold at the least?'],
  conventions: [NOW],
  items: [
    item('It keeps 85% in the shares of the hundred companies with the highest market value.', 'large', 'flexi', 'The size of the companies is fixed, and 80% are asked for.'),
    item('Its offer document binds it to the greatest companies of the market, with room for little else.', 'large', 'focused', 'The binding is to size and not to the number of shares.'),
    item('It holds 70% in companies that rank between 101 and 250 by market value.', 'mid', 'flexi', 'These ranks are the mid-sized companies.'),
    item('It looks for firms that have left the small ones behind and are not yet among the first hundred, and keeps two-thirds there.', 'mid', 'large', 'Between the small and the large lie the mid-sized companies.'),
    item('Its manager may move freely between large, mid-sized and small companies, but stays above 65% in shares.', 'flexi', 'mid', 'Only the share of equity is fixed, and not the size of the companies.'),
    item('Last year most of its shares were of large companies, now most are of small ones. Both are in line with its category.', 'flexi', 'balanced', 'No other category of shares leaves this freedom.'),
    item('It owns 26 different shares and may not go beyond 30.', 'focused', 'large', 'The number of shares is limited. Its risk is less spread.'),
    item('Its idea is a few shares with large weights instead of a hundred with small ones.', 'focused', 'flexi', 'A limit on the number is the mark of this category.'),
    item('It holds 50% in shares and 50% in bonds, and must stay between 40% and 60% in each.', 'balanced', 'flexi', 'Both kinds are held in nearly equal parts.'),
    item('Neither shares nor debt may ever fall below two-fifths of its assets.', 'balanced', 'credit', 'So each lies between 40% and 60%.'),
    item('It holds 90% in long bonds of the Central Government. Its NAV swings with interest rates.', 'gilt', 'credit', 'There is hardly any risk of default, but a risk of interest rates.'),
    item('It lends to the Government for any term and hardly to anyone else.', 'gilt', 'balanced', 'Government securities are also called gilts.'),
    item('It seeks higher interest and holds 70% in company bonds rated AA or lower.', 'credit', 'gilt', 'It takes the risk of weaker borrowers on purpose.'),
    item('A single borrower that cannot pay may cost its holders dearly. It is paid for this risk with higher interest.', 'credit', 'balanced', 'The name says openly which risk is taken.'),
  ],
});

const RIGHTS: Fact[] = [
  fact('A unit holder gets redemption money within three working days from most schemes.', 'A unit holder may have to wait three months for redemption money.', 'Schemes with most of their money abroad have five working days.'),
  fact('For late redemption money the investor gets interest of 15% a year.', 'For late redemption money the investor gets the interest of a savings account.', 'The high rate gives the asset management company a reason to pay in time.'),
  fact('The interest for late payment is borne by the asset management company.', 'The interest for late payment is borne by the scheme.', 'The other holders should not pay for the delay.'),
  fact('Before a basic feature of a scheme is changed, its holders may leave without exit load.', 'A basic feature of a scheme may be changed without a word to its holders.', 'They bought another product than the one that it will be.'),
  fact('Three quarters of the unit holders can end a scheme by a resolution.', 'Unit holders can never end a scheme.', 'Such a majority may also part with the asset management company.'),
  fact('Unit holders may name a nominee for their units.', 'Units fall to the asset management company if a holder dies.', 'The nominee receives the units on behalf of the heirs.'),
  fact('The holders of a scheme own its assets in proportion to their units.', 'The holders of a scheme are creditors of the asset management company.', 'If the company fails, the assets stay in trust for them.'),
  fact('Unit holders can read the portfolio of a scheme on the website of the fund.', 'The portfolio of a scheme is kept secret from its unit holders.', 'Openness lets them judge whether the scheme keeps to its aim.'),
  fact('The annual report of a scheme has to be made public.', 'The annual report of a scheme goes to the sponsor only.', 'The money belongs to the unit holders, so they get the account of it.'),
  fact('The NAV of an open-ended scheme is published for every business day.', 'The NAV of an open-ended scheme is published once a year.', 'Investors have to know the price at which they buy and leave.'),
  fact('An investor whose complaint is not settled can take it to SEBI.', 'A complaint about a mutual fund can only be made to its sponsor.', 'SEBI runs a system for complaints of investors.'),
  fact('A holder may ask to leave an open-ended scheme on any business day.', 'A holder may leave an open-ended scheme only with the consent of the trustees.', 'The right to redeem is the core of such a scheme. Only a lock-in or rare emergencies limit it.'),
];
const rights = factTemplate({ id: 'V24.true-of-the-rights-of-holders', conceptId: 'c6', difficulty: 'easy', about: 'the rights of unit holders', facts: RIGHTS, hints: ['The pool belongs to the unit holders. What follows from this?'] });

type Short = 'overnight' | 'liquid' | 'money' | 'none';
const shortTerm = classifyTemplate<Short>({
  id: 'V24.which-short-term-scheme-may-buy-it',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    overnight: { label: 'Overnight fund', means: 'It lends for one day at a time.' },
    liquid: { label: 'Liquid fund', means: 'It holds debt and money market paper with up to 91 days to run.' },
    money: { label: 'Money market fund', means: 'It holds money market paper with up to one year to run.' },
    none: { label: 'None of the three', means: 'Overnight, liquid and money market funds hold no shares, no long bonds and nothing beyond one year.' },
  },
  ask: 'An overnight fund lends for one day. A liquid fund goes up to 91 days, and a money market fund up to one year. Which fund has the shortest limit that still allows this?',
  hints: ['How long does the paper still run?'],
  conventions: [NOW],
  items: [
    item('Lending against Government securities that is paid back the next morning.', 'overnight', 'liquid', 'It runs for one day.'),
    item('A firm’s cash that is to earn something from Friday’s close to the next business day.', 'overnight', 'liquid', 'Nothing longer than the next business day is wanted.'),
    item('A deposit in the money market that a bank takes this evening and returns tomorrow.', 'overnight', 'money', 'It runs for one day.'),
    item('A Treasury bill with 60 days to run.', 'liquid', 'money', '60 days lie within the 91 days of a liquid fund.'),
    item('Commercial paper of a rated company that falls due in 85 days.', 'liquid', 'money', '85 days lie within the 91 days of a liquid fund.'),
    item('A certificate of deposit of a bank with one month to run.', 'liquid', 'overnight', 'It is too long for one day and well within 91 days.'),
    item('A Treasury bill of 364 days, bought on the day of its issue.', 'money', 'none', 'It is too long for a liquid fund and just within one year.'),
    item('Commercial paper that falls due in seven months.', 'money', 'liquid', 'Seven months are more than 91 days and less than a year.'),
    item('A certificate of deposit with 200 days to run.', 'money', 'liquid', '200 days are more than 91 and less than 365.'),
    item('Shares of a large bank that pays a dividend every year.', 'none', 'money', 'A share has no date of payment at all. Its price can fall on any day.'),
    item('A Government bond that falls due in nine years.', 'none', 'money', 'The Government will pay, but the price moves with interest rates until then.'),
    item('A debenture of a company with three years to run.', 'none', 'money', 'It is no money market paper and runs for more than a year.'),
  ],
});

const VALUES: Scene[] = [
  scene('A bond in a debt scheme has not been traded for six weeks. The company behind it is late with the salaries of its workers. The manager goes on showing the bond at its price of six weeks ago. What is right?', 'Lower the value to what the bond would fetch now', 'The rules ask for the realisable value on each day. An old price is no fair value when the news has changed.',
    ['Keep the price until the bond is traded again', 'Took the last price for the value.', 'Those who redeem now would be paid too much, at the cost of the others.'], ['Take the bond out of the accounts at once', 'Went from one extreme to the other.', 'It may still bring something. The fair value lies between.'], ['Show the bond at its face value until it falls due', 'Took the promise for the worth.', 'A borrower in trouble may not pay the face value.']),
  scene('The policy of a manager says that a bond of this kind is valued by a certain formula. On one day the formula gives a figure that nobody would pay. What do the principles of fair valuation ask for?', 'Depart from the policy, write down why, and report it', 'Fair value stands above the manager’s own policy. The reasons go on record and to the boards.',
    ['Keep to the policy, as it has been approved', 'Put the method above the result.', 'The method serves the fair value. If it fails, it has to give way.'], ['Stop stating a NAV until the formula works again', 'Left the investors without a price.', 'The NAV has to be stated every day.'], ['Ask the sponsor which of the two values to use', 'Asked the wrong house.', 'The manager answers for the value, and trustees are told of it.']),
  scene('Trustees decide to wind up a debt scheme because its bonds can no longer be sold. In the vote, 2,400 crore units take part: 1,000 crore for winding up and 1,400 crore against. The scheme has 6,000 crore units. What follows?', 'The scheme opens again for purchases and redemptions', 'A simple majority of the votes cast is needed, and it was missed. So the scheme is reopened within days.',
    ['The scheme is wound up, as the trustees have decided it', 'Overlooked the vote.', 'When the step comes from the trustees, the holders have to agree.'], ['The scheme is wound up, as most holders did not object', 'Counted silence as consent.', 'Only the votes that are cast count.'], ['The vote is void, as less than half of the units took part', 'Asked for a least turnout.', 'The rule counts those who vote. It names no least number.']),
  scene('A scheme is wound up. Its assets bring ₹ 330 crore. It owes ₹ 24 crore, and the work of winding up costs ₹ 6 crore. There are 12 crore units. What does a holder get for each unit?', '₹ 25.00, as debts and costs are paid first', 'The liabilities come first, then the costs. The rest, ₹ 300 crore, is shared among 12 crore units.',
    ['₹ 27.50, as holders are the owners of the assets', 'Paid the holders before the creditors.', 'Owners get what is left after the debts.'], ['₹ 25.50, as the manager bears the costs of the work', 'Left out the costs of winding up.', 'They are taken from the proceeds of the scheme.'], ['The NAV of the last day before the decision', 'Took a stated value for money.', 'The holders get what the sales bring, more or less than the last NAV.']),
  scene('A scheme shows a gain of ₹ 90 crore. Of this, ₹ 70 crore come from shares that have risen but have not been sold. The manager wants to pay out all of the gain. What do the rules say?', 'Gains on securities not yet sold may not be paid out', 'They may vanish before the shares are sold. Only what has been earned and realised may be distributed.',
    ['All of it may be paid out, as the NAV contains it', 'Took the NAV for the sum to be paid out.', 'The NAV shows worth. Not all of it is money that may be distributed.'], ['Only the gains on shares not yet sold may be paid out', 'Turned the rule round.', 'These are the uncertain ones.'], ['Nothing may be paid out before the scheme has ended', 'Took payouts for forbidden.', 'Realised gains may be distributed during the life of a scheme.']),
  scene('A scheme shows a listed share at its closing price on the exchange. But the share has not been traded there for 40 days. How is it treated?', 'As non-traded, at a fair value found in good faith', 'After 30 days without a trade, the last price is no guide any more. The board of the manager approves a method.',
    ['At the last price, however old it is', 'Took any price for a market price.', 'A price may be used only if it is not older than 30 days.'], ['At its face value until it is traded again', 'Took the face value for the worth.', 'The face value says nothing about what a buyer would pay.'], ['At zero, as it cannot be sold on this day', 'Took a lack of trade for a lack of worth.', 'The company still has assets and earnings.']),
  scene('The bonds of a scheme are shown at 4% above their fair value. In this week many holders redeem and nobody buys units. Who loses?', 'Those who stay in the scheme', 'Leaving holders are paid the high NAV. The assets left are worth less for each unit of the others.',
    ['Those who redeem their units', 'Turned the effect round.', 'They receive more than their units are worth.'], ['The custodian of the scheme', 'Took the keeper for the owner.', 'It keeps the bonds and does not bear their losses.'], ['Nobody, as the bonds will be paid in full one day', 'Trusted that time heals the mistake.', 'The money paid out in excess does not come back.']),
  scene('The bonds of a scheme are shown at 3% below their fair value. A large investor buys units for ₹ 200 crore on this day. Who gains?', 'The new investor, at the cost of the old ones', 'The new units are too cheap. When the value is put right, the gain is shared with someone who did not earn it.',
    ['The old investors, as the scheme becomes larger', 'Took size for gain.', 'More money at too low a price thins out their share.'], ['The manager, as it can sell the bonds at a profit', 'Took the scheme’s gain for the manager’s.', 'A profit on bonds belongs to the scheme.'], ['Nobody, as the NAV is the same for all on this day', 'Took an equal price for a fair one.', 'The same wrong price favours the one who buys.']),
  scene('A scheme with a fixed term of four years comes to its end. Its manager would like to go on for three more years. What is needed?', 'The written consent of each holder who stays', 'The term was a promise. Holders who do not agree are paid at the NAV.',
    ['The consent of the stock exchange alone', 'Asked the market place.', 'The exchange lists the units. It does not own the money.'], ['A decision of the asset management company alone', 'Let the manager decide on the term.', 'The holders lent their money for four years and not for seven.'], ['Nothing, as the fund may take its time', 'Overlooked the term.', 'Without consent, the scheme ends and pays back.']),
  scene('Two weeks after the trustees have published the notice of winding up, a holder asks the scheme to redeem units. What is the right answer?', 'Not possible now, but the units are listed for sale', 'From the notice on, no units are issued or redeemed. The listing gives a way out to those who find a buyer.',
    ['Possible at the last NAV, as the scheme still exists', 'Went on as before.', 'If some were paid in full, the others would get less.'], ['Possible for small holders, up to ₹ 2 lakh each', 'Invented an exception.', 'All holders of a scheme have the same rights.'], ['Not possible, and the units cannot be sold to others', 'Overlooked the listing.', 'The units have to be listed on an exchange.']),
  scene('A manager buys a new kind of security for a scheme. Nobody in the company knows yet how to value it. The deal looks cheap. What was missed?', 'The board must approve a method of valuation first', 'Without a method nobody can state a fair NAV on the evening of the purchase.',
    ['The unit holders must vote on each new security', 'Asked for a vote on daily work.', 'Choosing securities is the work of the manager.'], ['The custodian must agree with the price of the deal', 'Gave the keeper a say.', 'A custodian does not judge prices.'], ['Nothing, as a method can be found at the year’s end', 'Put the value off.', 'The NAV is stated every day.']),
  scene('In a scheme, a bond was valued too low by mistake for a week. Investors who redeemed in this week got too little. Who answers for it?', 'The asset management company', 'It is responsible for a true and fair value and has to make up for unfair treatment of investors.',
    ['The agency that supplied a price', 'Passed the duty on.', 'Prices of agencies help, but the manager answers for the value.'], ['The investors, who should have checked', 'Put the duty on the investors.', 'They cannot value the bonds of a scheme.'], ['The stock exchange', 'Blamed the market place.', 'It does not value the assets of schemes.']),
];
const values = sceneTemplate({ id: 'V24.value-fairness-and-the-end-of-a-scheme', conceptId: 'c8', difficulty: 'complex', scenes: VALUES, conventions: [NOW], hints: ['Who would gain and who would lose by each answer?'] });

const BOARD: Scene[] = [
  scene('Neem Capital wants to found a mutual fund. It has worked in financial services for eight years. Its profits after tax in the last five years, in ₹ crore, were 6, 9, 4, 21 and 15. Its net worth was positive all the time. Does it meet the test for a sponsor with a record of profits?', 'Yes, all years show a profit and the average is ₹ 11 crore', 'The test: five years in the field, a profit and a positive net worth in each of the last five years, and ₹ 10 crore of profit on average.',
    ['No, as three of the five profits are below ₹ 10 crore', 'Asked for the average in each year.', 'The ₹ 10 crore are an average. In a single year any profit is enough.'], ['No, as the profit fell in the last year', 'Asked for rising profits.', 'The test does not look at the trend.'], ['Yes, as the last profit alone is above ₹ 10 crore', 'Looked at one year only.', 'All five years count.']),
  scene('Teak Holdings has worked in financial services for nine years. Its results in the last five years, in ₹ crore, were 30, 24, −2, 28 and 35. Its net worth was positive all the time. It wants to found a mutual fund. Which statement is right?', 'It needs the second route, with more capital in the manager', 'One year with a loss closes the route for founders with a record of profits. The other route asks for ₹ 150 crore and experienced people.',
    ['It passes the profit test, as the average is ₹ 23 crore', 'Looked at the average only.', 'A profit is asked for in each of the five years as well.'], ['It passes the profit test, as three good years are enough', 'Used the rule of 1996.', 'The old rule asked for profits in three of five years. The present one asks for all five.'], ['It can never found a mutual fund after a loss', 'Overlooked the second route.', 'Founders without such a record may come in with more capital.']),
  scene('An asset management company has a net worth of ₹ 80 crore. The sponsor has contributed ₹ 28 crore of it, and four other investors ₹ 13 crore each. What is wrong?', 'The sponsor’s part is below 40% of the net worth', '₹ 28 crore are 35% of ₹ 80 crore. At least ₹ 32 crore are needed.',
    ['The net worth is below the least sum', 'Took ₹ 150 crore for the least sum of every manager.', '₹ 50 crore are enough where the sponsor has a record of profits.'], ['Others than the sponsor may not hold shares', 'Took the sponsor for the only owner.', 'Others may own up to 60% together.'], ['Each investor needs the same part as the sponsor', 'Invented a rule.', 'Only the sponsor has a least part.']),
  scene('The trustee company of a fund has nine directors. Five of them are independent of the sponsor, the manager and the trustee company. Is this in order?', 'No, at least six of the nine must be independent', 'Two-thirds of nine are six. A mere majority is not enough.',
    ['Yes, as five of nine are more than half', 'Took a majority for enough.', 'One half is the rule for the board of the manager.'], ['Yes, as one independent director in the chair is enough', 'Took the rule for the chair for the whole rule.', 'The chair must be independent, and so must two-thirds of the board.'], ['No, all nine must be independent', 'Asked for more than the rule.', 'A third may have ties to the sponsor.']),
  scene('An asset management company has ten directors. Five of them have no tie to the sponsor, its subsidiaries or the trustees. One of the other five also sits on the board of the trustee company. What has to change?', 'The one who sits on both boards must leave one of them', 'Half of the board is free of ties, which is enough. But nobody may sit on the board of manager and trustee company.',
    ['Two more directors without ties are needed', 'Used the rule for the trustee company.', 'The two-thirds hold there. For the manager, one half is enough.'], ['All directors with ties to the sponsor must leave', 'Asked for a board without the sponsor.', 'Up to half may have such ties.'], ['Nothing, as the boards should know each other’s work', 'Took a conflict for an advantage.', 'Whoever manages must not be the one who watches.']),
  scene('In a year of losses the net worth of an asset management company falls from ₹ 61 crore to ₹ 43 crore. The schemes themselves have done well. What follows?', 'New capital of ₹ 7 crore or more must come in', 'The least net worth of ₹ 50 crore holds at all times, however well the schemes do.',
    ['Nothing, as the schemes have done well', 'Looked at the schemes.', 'The rule is about the manager’s own capital.'], ['The schemes pay ₹ 7 crore to the manager', 'Took the money of the holders for the manager’s.', 'The pool belongs to the unit holders.'], ['The missing sum is due at the end of three years', 'Invented a period of grace.', 'The net worth has to be there all the time.']),
  scene('A financial group owns 100% of the manager of fund P. It would like to buy 12% of the manager of fund Q as well. Why do the rules forbid it?', 'One owner should not have a say in rival funds', 'From 10% on, a holding brings influence. Unit holders of both funds need managers that compete and are free of each other.',
    ['A holding below 40% is too small for a sponsor', 'Mixed up two rules.', 'The 40% are asked of the founder. This is about holdings in a second fund.'], ['The unit holders of fund Q would lose their units', 'Mixed up manager and pool.', 'The units are not touched by a sale of shares in the manager.'], ['A group may own only one company in finance', 'Took the rule for a wider one.', 'It may own a bank or a broker. The limit is on managers of mutual funds.']),
  scene('A trust deed is drafted for a new fund. One clause says: “The trustee company is not liable for any loss, even through its own negligence.” What will happen to it?', 'It has to go, as a deed may not cut this liability', 'The deed is there to protect the unit holders. A clause that frees careless trustees does the opposite.',
    ['It can stay, if the unit holders are told of it', 'Took telling for protecting.', 'A warning does not make up for the loss of the right.'], ['It can stay, as the custodian bears such losses', 'Moved the duty to the keeper.', 'The custodian answers for safe keeping only.'], ['It can stay, if the sponsor signs it as well', 'Took a signature for a remedy.', 'The rule forbids the clause itself.']),
  scene('The control of an asset management company passes to a new group. A holder of an equity scheme asks what this means for the units. Which answer is right?', 'The holder may leave at the NAV without exit load', 'Trustees and SEBI must approve the change first. Holders are told and get a free way out.',
    ['The holder must leave before the change', 'Took a right for a duty.', 'The units go on as before for those who stay.'], ['The holder gets shares of the new group', 'Mixed up units and shares.', 'A unit is a share in the pool and not in the manager.'], ['The holder can block the change with one vote', 'Overrated the vote.', 'The change needs approvals, but no single holder can stop it.']),
  scene('Half a year after the launch, a scheme for debt wants to become a scheme for shares. Its manager says that its offer document allows for changes. What is the right course?', 'Tell the holders, and let them leave free of load first', 'Type and aim are basic features of a scheme. A change needs the trustees, a notice and a time in which holders may leave.',
    ['Make the change at once, as shares earn more', 'Put a hope in place of consent.', 'The holders have chosen debt and its lower risk.'], ['Make the change, but keep the old name', 'Hid the change.', 'Then the name would no longer be true.'], ['Ask the custodian to approve the new aim', 'Asked a body without a say.', 'A custodian keeps securities.']),
  scene('In an open-ended scheme of ₹ 400 crore, one company owns units for ₹ 130 crore and thirty people own the rest. Which rule is at stake?', 'No single investor may own more than 25% of a scheme', '₹ 130 crore are 32.5%. If this holder leaves at once, all others suffer. So SEBI sets a limit and a time to come down.',
    ['A scheme needs at least 200 investors', 'Took the number from another kind of fund.', 'Twenty investors are enough for a scheme of a mutual fund.'], ['Companies may not own units of a mutual fund', 'Shut out companies.', 'They may invest, for example their spare cash.'], ['A company may not own more units than all people together', 'Invented a comparison.', 'The limit is a share of the scheme.']),
  scene('A sponsor offers to promise the unit holders of a new equity scheme a return of 9% a year “out of the strength of our group”. The scheme papers name no guarantor. Why must such words not appear?', 'A return may not be promised without a named guarantee', 'Units are no deposit. Whoever reads the words would rely on something for which nobody stands.',
    ['A return of 9% is too low for an equity scheme', 'Judged the size of the promise.', 'A promise of 5% or 15% would be as wrong.'], ['Only the custodian may promise a return', 'Moved the promise to the keeper.', 'A custodian promises safe keeping and nothing else.'], ['Only the trustees may promise a return', 'Moved the promise to the watchers.', 'Trustees watch. They do not stand for results.']),
];
const boards = sceneTemplate({ id: 'V24.does-this-set-up-meet-the-rules', conceptId: 'c1', difficulty: 'complex', scenes: BOARD, conventions: [NOW], hints: ['Which number or role does the rule look at?'] });

export const wordTemplates: Template[] = [...[matchTerms, mustAct, labels, dated(rights), shortTerm, dated(trustStatements), breach, values, boards].map(twoMarks), dated(foundTf), dated(costTf)];
