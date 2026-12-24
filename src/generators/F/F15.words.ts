/** F15 word templates: sources of finance by term and kind, money out of receivables, money from abroad, and start-ups. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './F16.shared';

const OWN_FACTS: Fact[] = [
  fact('Equity shares never have to be repaid while the company lives.', 'Equity shares must be repaid after twenty years.', 'That makes them the most lasting source of funds.'),
  fact('A company may leave out an equity dividend in a bad year.', 'A company must pay an equity dividend in every year, good or bad.', 'There is no fixed charge on equity, and this lowers the risk of the company.'),
  fact('Equity is the dearest source, because its holders bear the greatest risk.', 'Equity is the cheapest source, because no dividend has to be paid.', 'Its holders come last, so they ask for the highest return.'),
  fact('A rights issue offers new shares to the present holders first.', 'A rights issue offers new shares to outsiders first.', 'If all holders take up their part, control stays as it was.'),
  fact('Preference shares carry a dividend at a fixed rate.', 'Preference shares carry a dividend that must be higher than that on equity.', 'It is paid before any equity dividend, but it does not grow with profit.'),
  fact('If a preference dividend is missed, its holders cannot have the company wound up for that alone.', 'If a preference dividend is missed, its holders can recover it like interest on a loan.', 'They are members and not lenders.'),
  fact('Kept profit brings no issue costs and does not change control.', 'Kept profit brings high issue costs and changes control.', 'The money is already in the company.'),
  fact('Kept profit has a cost, namely what the shareholders could have earned elsewhere.', 'Kept profit is free of cost, since nobody has to be paid for it.', 'If it earned nothing in the company, shareholders would rather have it paid out.'),
  fact('In India a company may issue only preference shares that will be redeemed.', 'In India a company may issue preference shares that will never be redeemed.', 'The law calls for redemption within a set number of years.'),
];

const DEBT_FACTS: Fact[] = [
  fact('Interest on debentures is due even in a year of loss.', 'Interest on debentures is due only in a year of profit.', 'Debenture holders are lenders. Missing the interest is a default.'),
  fact('In a finance lease, the user of the asset normally bears repairs and insurance.', 'In a finance lease, the owner of the asset normally bears repairs and insurance.', 'It runs for most of the life of the asset, much like a purchase on credit.'),
  fact('An operating lease can usually be ended at short notice.', 'An operating lease can usually not be ended before the asset is worn out.', 'It suits assets that go out of date quickly, such as computers.'),
  fact('In a hire purchase, the buyer becomes the owner when the last instalment is paid.', 'In a hire purchase, the buyer becomes the owner when the goods are handed over.', 'Until then the seller may take the goods back if the buyer stops paying.'),
  fact('A convertible debenture can be turned into shares on agreed terms.', 'A convertible debenture can be paid back only in goods.', 'The holder accepts a lower rate of interest for this chance.'),
  fact('Debenture holders normally have no vote in the general meeting.', 'Debenture holders normally vote in the general meeting like shareholders.', 'So debt brings in money without sharing control.'),
  fact('A term loan is repaid over some years, often in instalments.', 'A term loan is repaid whenever the bank asks for it.', 'That fits it for machines and buildings, which pay for themselves over time.'),
  fact('In a lease the lessor is the owner of the asset, and the lessee uses it.', 'In a lease the lessee is the owner of the asset, and the lessor uses it.', 'The lessee pays rent for the use.'),
];

const ABROAD_FACTS: Fact[] = [
  fact('A depository receipt stands for shares that a bank holds for the investor.', 'A depository receipt stands for a loan that a bank has made to the investor.', 'The investor abroad trades the receipt, while the shares stay with a custodian.'),
  fact('American depository receipts are traded in the United States.', 'American depository receipts are traded in India by American investors.', 'Global depository receipts are traded elsewhere, for example in Europe.'),
  fact('The shares behind a depository receipt are deposited with a custodian.', 'The shares behind a depository receipt are cancelled when it is issued.', 'The receipt could not exist without the shares behind it.'),
  fact('A company that borrows in dollars loses if the rupee falls.', 'A company that borrows in dollars gains if the rupee falls.', 'It needs more rupees for each dollar of interest and repayment.'),
  fact('A foreign currency convertible bond pays interest until it is turned into shares.', 'A foreign currency convertible bond pays dividends until it is turned into shares.', 'It is a bond first. The holder may later choose shares.'),
  fact('External commercial borrowing is a loan from lenders outside India.', 'External commercial borrowing is a loan by an Indian company to customers abroad.', 'It falls under the rules on foreign exchange.'),
  fact('A company whose sales are in dollars runs less risk with a dollar loan.', 'A company whose sales are in rupees runs less risk with a dollar loan.', 'Income in the same currency as the loan works as a natural cover.'),
  fact('With convertible bonds the company may end up with more shareholders and less debt.', 'With convertible bonds the company always ends up with more debt.', 'On conversion the debt goes and new shares take its place.'),
];

type Long = 'equity' | 'pref' | 'deb' | 'kept';
const whichLong = classifyTemplate<Long>({
  id: 'F15.which-long-term-source',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    equity: { label: 'Equity shares', means: 'This source makes its holders owners, who vote and come last.' },
    pref: { label: 'Preference shares', means: 'This source has a fixed dividend, which is paid before that on equity.' },
    deb: { label: 'Debentures', means: 'This source is a loan with interest that is due in any year.' },
    kept: { label: 'Kept profit', means: 'This source is profit that is not paid out.' },
  },
  ask: 'Which long-term source is this?',
  hints: ['Is the holder an owner, a lender, or something in between?'],
  items: [
    item('Its holders elect the directors and share in all that is left.', 'equity', 'pref', 'Votes and the last claim mark the true owners.'),
    item('In a winding-up its holders are paid after everybody else.', 'equity', 'pref', 'They bear the greatest risk.'),
    item('The company need not pay it back, and may leave out the dividend in a bad year.', 'equity', 'kept', 'There is neither repayment nor a fixed yearly charge.'),
    item('It carries a dividend of 9%, which must be paid before the ordinary holders get anything.', 'pref', 'equity', 'A fixed rate and a prior claim to dividend mark this source.'),
    item('Its holders get back their capital before the ordinary holders, but after all lenders.', 'pref', 'deb', 'It stands between loans and equity.'),
    item('It has a fixed rate, yet what is paid on it is a share of profit and not an expense.', 'pref', 'deb', 'A dividend comes out of profit after tax.'),
    item('The company saves tax, because what it pays on this source is an expense.', 'deb', 'pref', 'Interest is allowed for tax, and dividends are not.'),
    item('Its holders are lenders, and can take steps against the company if a payment is missed.', 'deb', 'pref', 'A missed payment on a loan is a default.'),
    item('It is issued under a trust deed, with a trustee who guards the interests of its holders.', 'deb', 'equity', 'The trustee acts for a large number of lenders.'),
    item('It needs no prospectus, no underwriter and no talks with a bank.', 'kept', 'equity', 'The money is already in the business.'),
    item('The company builds its new store from last year’s earnings.', 'kept', 'equity', 'Nothing is raised from outside.'),
    item('It dries up in the very years in which a company earns nothing.', 'kept', 'deb', 'Without profit there is nothing to keep.'),
  ],
});

type Short = 'trade' | 'paper' | 'icd' | 'credit';
const whichShort = classifyTemplate<Short>({
  id: 'F15.which-short-term-source',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    trade: { label: 'Trade credit', means: 'This source is time to pay, given by a supplier.' },
    paper: { label: 'Commercial paper', means: 'This source is a short note sold at a discount by a company with a good rating.' },
    icd: { label: 'Inter-corporate deposit', means: 'This source is a short loan from another company with money to spare.' },
    credit: { label: 'Cash credit from a bank', means: 'This source lets a business draw up to a limit against stock and debtors.' },
  },
  ask: 'Which short-term source is this?',
  hints: ['Who provides the money: a supplier, investors, another company or a bank?'],
  items: [
    item('A small shop gets its goods today and pays for them in 45 days.', 'trade', 'credit', 'No loan is signed. The supplier simply waits.'),
    item('The money grows by itself when purchases grow, without any new talks.', 'trade', 'paper', 'It comes with each purchase, so it rises with them.'),
    item('A business gives up a cash discount in order to pay a month later.', 'trade', 'icd', 'The discount given up is the price of this money.'),
    item('A large company with a top rating sells unsecured notes for 90 days to mutual funds.', 'paper', 'icd', 'Unsecured notes sell only on the strength of a good rating.'),
    item('Investors pay ₹ 97 lakh now for a note that brings them ₹ 100 lakh in four months.', 'paper', 'credit', 'The gap is their interest.'),
    item('The note must run for at least 7 days and at most a year (position in December 2026).', 'paper', 'trade', 'The central bank sets these limits.'),
    item('A cement maker has idle cash for three months and lends it to a tyre maker.', 'icd', 'paper', 'One company lends to another, with a broker at most between them.'),
    item('Two boards agree on a short, unsecured loan from one company to the other.', 'icd', 'credit', 'No bank and no market is involved.'),
    item('A group company with spare funds helps out a sister company for sixty days, at a rate they agree on.', 'icd', 'trade', 'It is a deposit between companies.'),
    item('A trader draws money as needed up to a limit, against stock and debtors, and pays interest on what is drawn.', 'credit', 'icd', 'The limit is tied to the current assets offered as security.'),
    item('The limit is checked each month against the stock statement that the borrower sends in.', 'credit', 'trade', 'The bank lends against stock and debtors, less a margin.'),
    item('A mill puts its sales receipts into the same account from which it has borrowed, and so its interest falls.', 'credit', 'paper', 'It is a running account. Interest is on the daily balance.'),
  ],
});

type Paper = 'factor' | 'forfait' | 'bill' | 'pool';
const whichReceivable = classifyTemplate<Paper>({
  id: 'F15.which-way-to-turn-receivables-into-cash',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    factor: { label: 'Factoring', means: 'In this way a firm hands over its trade debts as they arise, often with their collection.' },
    forfait: { label: 'Forfaiting', means: 'In this way an exporter sells a medium-term claim, and never has to make it good.' },
    bill: { label: 'Bill discounting', means: 'In this way a bank pays a single bill before it is due, less a charge.' },
    pool: { label: 'Securitisation', means: 'In this way many loans are pooled, and securities backed by them are sold to investors.' },
  },
  ask: 'How are receivables turned into cash here?',
  hints: ['Is it one bill, all trade debts, one export claim, or a pool of loans?'],
  items: [
    item('A firm hands over all its sales invoices to a finance company, which also keeps the sales ledger and collects.', 'factor', 'bill', 'Finance and care of the ledger come together.'),
    item('The finance company pays about four-fifths of each invoice at once, and the rest when the customer has paid.', 'factor', 'forfait', 'A part is kept back until the customer pays.'),
    item('The seller tells its customers to pay the finance company from now on.', 'factor', 'pool', 'The trade debts have been passed on as a whole.'),
    item('An exporter sells a set of notes that fall due over four years, each guaranteed by a bank, without recourse.', 'forfait', 'bill', 'Medium-term export claims, sold for good.'),
    item('A maker of turbines sells to a buyer abroad on five-year credit, and gets cash now for the whole claim, less a discount.', 'forfait', 'factor', 'A single export claim with a long life is sold.'),
    item('If the foreign buyer does not pay, the exporter need not pay the money back.', 'forfait', 'bill', 'The buyer of the claim takes the whole risk.'),
    item('A trader draws a bill on a customer, who accepts it. A bank pays it at once, less a charge for two months.', 'bill', 'factor', 'One accepted bill is turned into cash.'),
    item('If the customer does not pay on the due date, the bank turns to the trader for the money.', 'bill', 'forfait', 'The bank normally has recourse to its client.'),
    item('The financier deals with a single accepted bill, and offers no help with the sales ledger.', 'bill', 'factor', 'It is an advance on one document, and nothing more.'),
    item('A bank puts 5,000 home loans into a trust, which sells certificates to investors.', 'pool', 'factor', 'The loans are pooled, and securities are issued against them.'),
    item('Investors are paid out of the instalments of many vehicle loans.', 'pool', 'bill', 'Their securities rest on the pool.'),
    item('A lender turns long loans into cash and takes them off its books, so that it can lend again.', 'pool', 'forfait', 'Long-term, illiquid loans become securities that can be traded.'),
  ],
});

type Abroad = 'gdr' | 'fccb' | 'ecb' | 'adr';
const whichAbroad = classifyTemplate<Abroad>({
  id: 'F15.which-source-from-abroad',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    adr: { label: 'American depository receipts', means: 'These are receipts for shares, traded in the United States.' },
    gdr: { label: 'Global depository receipts', means: 'These are receipts for shares, traded in markets outside the United States.' },
    fccb: { label: 'Foreign currency convertible bonds', means: 'These are bonds in foreign money that may turn into shares.' },
    ecb: { label: 'External commercial borrowing', means: 'This is a loan from lenders abroad, to be repaid in full.' },
  },
  ask: 'Which source of funds from abroad is this?',
  hints: ['Is it a share, a loan, or a loan that may become a share?'],
  items: [
    item('An Indian software company lists receipts for its shares on a stock exchange in New York.', 'adr', 'gdr', 'The place of listing gives the name.'),
    item('Receipts for Indian shares are bought and sold in dollars by savers in Chicago, through their usual brokers.', 'adr', 'gdr', 'Ordinary savers in the United States hold them.'),
    item('The company must meet the rules of the American market regulator before its receipts can be listed.', 'adr', 'ecb', 'Those rules apply to listings in the United States.'),
    item('An Indian company lists receipts for its shares in Luxembourg.', 'gdr', 'adr', 'They are traded outside the United States.'),
    item('A bank in London issues receipts against shares that lie with a custodian in Mumbai. They are listed in London.', 'gdr', 'fccb', 'Each receipt stands for a number of Indian shares.'),
    item('Investors in several European countries buy receipts for shares and get their dividends in dollars.', 'gdr', 'ecb', 'They hold shares by way of a depository bank.'),
    item('Investors abroad lend dollars at a low rate, as they may later swap the loan for shares at a fixed price.', 'fccb', 'ecb', 'The chance of a gain on shares makes up for the low interest.'),
    item('If the share price stays below the fixed price, the holders ask for their dollars back.', 'fccb', 'gdr', 'They convert only if it pays.'),
    item('The debt of the company went down last year, as foreign holders took shares in place of repayment.', 'fccb', 'ecb', 'Conversion turns debt into equity.'),
    item('A power company takes a seven-year dollar loan from a group of foreign banks to import turbines.', 'ecb', 'fccb', 'It is a plain loan, with no right to shares.'),
    item('A development bank abroad lends yen for a metro line, to be repaid in half-yearly instalments.', 'ecb', 'gdr', 'All of it has to be repaid with interest.'),
    item('The company pays interest in euro each half-year. The lender has no claim on its shares at any time.', 'ecb', 'fccb', 'The lender stays a lender to the end.'),
  ],
});

type Crowd = 'gift' | 'reward' | 'loan' | 'equity';
const whichCrowd = classifyTemplate<Crowd>({
  id: 'F15.which-kind-of-crowdfunding',
  conceptId: 'c8',
  difficulty: 'medium',
  cats: {
    gift: { label: 'Donation', means: 'In this kind people give money and expect nothing in return.' },
    reward: { label: 'Reward', means: 'In this kind people pay early and get a product or a favour later.' },
    loan: { label: 'Peer-to-peer lending', means: 'In this kind people lend small sums and are paid back with interest.' },
    equity: { label: 'Equity', means: 'In this kind people pay for a share in the business. In India a website may not offer this to the public.' },
  },
  ask: 'Which kind of crowdfunding is this?',
  hints: ['What do the givers get: nothing, a product, interest, or a share?'],
  items: [
    item('Three thousand people send money online for a village library. They get a letter of thanks.', 'gift', 'reward', 'Nothing of value comes back.'),
    item('A website collects money for a patient’s operation.', 'gift', 'loan', 'The money is given for good.'),
    item('Former pupils pay for a new roof for their school through an online appeal.', 'gift', 'equity', 'They get no claim of any kind.'),
    item('Backers pay ₹ 1,500 now, and get one of the first smart lamps when it is made.', 'reward', 'equity', 'They pay ahead for a product.'),
    item('A band asks for money for its album. Those who pay get a signed copy.', 'reward', 'gift', 'The signed copy is what they pay for.'),
    item('A maker of cycles learns from orders paid in advance how many people want its new model.', 'reward', 'loan', 'Payment in advance also tests the market.'),
    item('A platform licensed by the Reserve Bank matches a tailor who needs ₹ 60,000 with twelve people who have money to lend.', 'loan', 'reward', 'Many people lend, and one person borrows.'),
    item('People provide small sums for eighteen months and get them back in instalments with interest.', 'loan', 'gift', 'Interest and repayment mark a loan.'),
    item('The website checks the borrower’s record, but those who provide the money bear the loss if it is not repaid.', 'loan', 'equity', 'The platform brings the two sides together and does not guarantee the loan.'),
    item('Two hundred strangers each get a tiny part of a food company through a website.', 'equity', 'loan', 'They become part-owners.'),
    item('Backers hope to sell their stake at a profit when the business is taken over.', 'equity', 'reward', 'Only owners gain from a rise in value.'),
    item('Those who pay in are promised a part of the profits and a vote.', 'equity', 'gift', 'Profit and vote belong to owners.'),
  ],
});

type Funder = 'self' | 'angel' | 'vc' | 'incubator';
const whichFunder = classifyTemplate<Funder>({
  id: 'F15.who-funds-this-start-up',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    self: { label: 'Own money of the founders', means: 'This is bootstrapping: the founders use savings and first sales.' },
    incubator: { label: 'Incubator', means: 'This helper offers space, advice and at times a small grant to very young firms.' },
    angel: { label: 'Angel investor', means: 'This funder is a wealthy person who puts own money into a young firm, and often advice too.' },
    vc: { label: 'Venture capital fund', means: 'This funder is a managed pool of other people’s money for young firms that grow fast.' },
  },
  ask: 'Who provides the money or help here?',
  hints: ['Whose money is it, and at which stage of the business does it come?'],
  items: [
    item('Two engineers live on their savings for a year and build a first model in a garage.', 'self', 'angel', 'No outsider is involved, and no share is given away.'),
    item('A baker uses the profit of the first shop to open a second one, and takes no outside money.', 'self', 'vc', 'The firm grows on what it earns.'),
    item('The founders keep full control, but can grow only as fast as their own purse allows.', 'self', 'incubator', 'This is the gain and the price of using own money.'),
    item('A college gives a young firm a desk, a laboratory and a mentor for a year.', 'incubator', 'angel', 'It shelters firms at the very start.'),
    item('A centre set up to help new firms offers office space, legal advice and a small grant.', 'incubator', 'vc', 'The help counts for more than the money.'),
    item('Twenty very young firms share one building and learn from the same advisers.', 'incubator', 'self', 'Its purpose is to help firms find their feet.'),
    item('A retired manager puts ₹ 40 lakh of private money into a young firm for a tenth of its shares, and gives advice.', 'angel', 'vc', 'One person invests own money.'),
    item('A former founder, now rich, backs a firm that has a product but hardly any sales yet.', 'angel', 'incubator', 'Such people step in early, before funds do.'),
    item('Six wealthy persons look at new firms together, and each decides with own money.', 'angel', 'vc', 'They work as a group, but each invests privately.'),
    item('A managed fund puts in ₹ 30 crore, asks for a seat on the board and plans to sell in six years.', 'vc', 'angel', 'Large sums, a say in control and a planned exit mark such a fund.'),
    item('Professional managers invest the money of pension funds and rich families in firms with fast-growing sales.', 'vc', 'incubator', 'It is other people’s money, run by a team.'),
    item('The funder wants proof of rapid growth, and expects one big success to pay for several failures.', 'vc', 'self', 'That is how such a fund makes its return.'),
  ],
});

const TERMS: [string, string][] = [
  ['Finance lease', 'Use of an asset for most of its life, with no early way out'],
  ['Operating lease', 'Use of an asset for a short time, easy to end'],
  ['Hire purchase', 'Payment by instalments, with ownership passing at the end'],
  ['Term loan', 'Money from a bank, repaid over some years'],
  ['Convertible debenture', 'A loan that can be turned into shares'],
  ['Deferred credit', 'Time to pay for a machine, given by its maker'],
  ['Rights issue', 'New shares offered first to the present holders'],
];

const FUND_FACTS: Fact[] = [
  fact('An alternative investment fund pools money privately and must be registered with SEBI.', 'An alternative investment fund collects money from the general public without registration.', 'It is meant for well-informed investors with large sums.'),
  fact('Venture capital funds belong to Category I of the alternative investment funds.', 'Venture capital funds belong to Category III of the alternative investment funds.', 'Category I holds funds for fields that the state wants to help.'),
  fact('Hedge funds that trade in complex ways fall into Category III.', 'Hedge funds that trade in complex ways fall into Category I.', 'Category III funds may borrow for their trading, within limits.'),
  fact('Private equity funds usually fall into Category II.', 'Private equity funds usually fall into Category I.', 'Category II is for funds that fit neither of the other two, and do not borrow to invest.'),
  fact('A registered angel fund may take outside money only from accredited investors.', 'A registered angel fund may take outside money from any small saver.', 'Accredited investors have the means and the knowledge to bear such risk.'),
  fact('A peer-to-peer lending platform needs registration with the Reserve Bank of India.', 'A peer-to-peer lending platform needs no registration of any kind.', 'It is a special kind of finance company, which only brings lenders and borrowers together.'),
  fact('SEBI has warned that websites it has not recognised may not offer shares for sale to the public.', 'SEBI has allowed any website to offer shares of private companies to the public.', 'Only recognised stock exchanges may run such a market.'),
  fact('A private company may not invite the public to buy its shares.', 'A private company may invite the public to buy its shares through a website.', 'It may offer them only privately, to a limited number of chosen persons.'),
];

const TF_FACTS: Fact[] = [
  fact('Trade credit costs something if a cash discount is given up for it.', 'Trade credit is free of cost even if a cash discount is given up for it.', 'The discount given up is the price of the extra time.'),
  fact('Wages paid at the end of the month are a source of short-term finance.', 'Wages paid at the end of the month are a use of short-term finance only.', 'The staff work first and are paid later, so the firm has the use of the money.'),
  fact('Commercial paper is unsecured.', 'Commercial paper is secured on the stock of the company.', 'Investors rely on the rating of the company.'),
  fact('Seasonal stock is best paid for with short-term funds.', 'Seasonal stock is best paid for with a twenty-year loan.', 'The loan would go on costing interest when the stock is sold.'),
  fact('A machine that will run for ten years should not be paid for with a 90-day loan.', 'A machine that will run for ten years is best paid for with a 90-day loan.', 'The loan would fall due long before the machine has earned its cost.'),
  fact('The lowest level of working capital that is always needed calls for long-term funds.', 'All working capital, at any level, calls for short-term funds.', 'What is always needed is as lasting as a building.'),
  fact('Short-term funds bring the risk that the lender will not renew them.', 'Short-term funds bring no risk, because they are repaid soon.', 'If the need goes on and the loan does not, the firm is in trouble.'),
  fact('Interest rates on short-term money change more often than those on long fixed-rate loans.', 'Interest rates on short-term money are fixed for many years.', 'Each renewal brings the rate of that day.'),
];

const w = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);
const NEED_SCENES: Scene[] = [
  { stem: 'A mill buys a machine that will earn its cost back over eight years. The owner wants to pay for it from the cash credit account, as the rate is lower. What is the main danger?', correct: 'The money may be called back long before it is earned', wrong: [w('The rate of interest will be fixed for all eight years', 'Mixed up short-term and long-term rates.', 'The rate on a cash credit account moves with the market.', true), w('The bank will become the owner of the machine at once', 'Took a loan for a sale.', 'The bank may hold security, but the mill owns the machine.'), w('The machine will have to be shown as a current asset', 'Mixed up the funds and the asset.', 'The way of paying does not change the kind of asset.')], why: 'Short-term money must be renewed again and again. A term loan or a lease would run as long as the machine earns.' },
  { stem: 'A maker of umbrellas needs an extra ₹ 80 lakh from April to July each year. Which source suits this need best?', correct: 'A bank limit used in those months only', wrong: [w('An issue of debentures for ten years', 'Chose a source that lasts too long.', 'The money would lie idle for eight months a year.', true), w('An issue of new equity shares each April', 'Chose a dear and slow source.', 'Issue costs would be paid every year, and the shares could not be given back in August.'), w('A finance lease on the factory building', 'Mixed up two needs.', 'A lease provides the use of an asset, and the need here is stock.')], why: 'The need comes and goes, so the funds should too. Interest is then paid only while the money is used.' },
  { stem: 'A family company needs money for a new plant. It has little debt, steady profits, and the family wants to keep its votes. Which source fits best?', correct: 'A term loan, as lenders get no votes', wrong: [w('Equity shares, sold to outsiders', 'Overlooked the wish for control.', 'New holders would bring new votes.', true), w('Trade credit from its suppliers', 'Chose a source for current assets.', 'It lasts for weeks, while the plant lasts for years.'), w('Venture capital for a tenth of it', 'Chose a source for young, risky firms.', 'Such a fund would want shares and a say, and seeks very fast growth.')], why: 'Steady profits can carry the interest, there is room for more debt, and control stays with the family.' },
  { stem: 'A company with heavy loans and uneven profits needs funds for a risky expansion. Which source adds the least danger?', correct: 'Equity shares', wrong: [w('Debentures', 'Added to the fixed charges.', 'Interest would be due in bad years too.', true), w('A term loan', 'Added to the fixed charges.', 'Interest and instalments cannot be put off in a bad year.'), w('A finance lease', 'Overlooked that a lease works like debt.', 'The rent is fixed and cannot be cancelled.')], why: 'No dividend has to be paid in a bad year, and the shares need not be repaid. That is worth its higher cost here.' },
  { stem: 'A hospital needs scanners that will be out of date in three years. Which way of getting them suits best?', correct: 'An operating lease', wrong: [w('A hire purchase over ten years', 'Took on payments that outlast the use.', 'The hospital would pay for old scanners for seven more years.', true), w('Outright purchase from reserves', 'Took on the risk of ageing.', 'The hospital would be left with scanners that nobody wants.'), w('A finance lease over nine years', 'Bound the hospital for too long.', 'Such a lease cannot be ended early.')], why: 'It is short and easy to end, and the owner of the scanners bears the risk that they go out of date.' },
  { stem: 'A top-rated company needs ₹ 50 crore for four months. The bank asks 10.5%, and money market funds would take its notes at 8%. What should it look at before choosing the notes?', correct: 'The issue costs, and that no extension is possible', wrong: [w('The votes that the buyers of the notes will receive', 'Mixed up notes and shares.', 'Holders of commercial paper are lenders without votes.', true), w('The machines that must be pledged for these notes', 'Took the notes as secured.', 'Commercial paper is unsecured.'), w('The dividend that these notes earn after the period', 'Mixed up notes and shares.', 'The notes are sold at a discount and paid at face value.')], why: 'The rate alone does not decide. Issue costs come on top, and the notes must be paid on the day.' },
  { stem: 'A company earns only in rupees. It is offered a dollar loan at 6%, while an Indian bank asks 10%. The finance head says that the dollar loan is plainly cheaper. What is missing?', correct: 'The loss if the rupee falls against the dollar', wrong: [w('The gain if the rupee falls against the dollar', 'Turned the effect round.', 'More rupees are then needed for each dollar.', true), w('The votes that the foreign lenders will be given', 'Mixed up lenders and shareholders.', 'A plain loan carries no votes.'), w('The dividend that must be paid along with interest', 'Mixed up dividend and interest.', 'Lenders receive interest only.')], why: 'A fall of the rupee by 4% a year would use up the whole gain. Cover against it costs money too.' },
  { stem: 'A trader pays all suppliers within 10 days, though they allow 45 days and give no discount for early payment. At the same time the trader uses a bank limit at 12%. What would you advise?', correct: 'Pay on day 45 and draw less from the bank', wrong: [w('Go on as before, for early payment is always better', 'Overlooked the cost of paying early.', 'The bank charges 12% on money that suppliers would leave for nothing.', true), w('Pay after day 60 and tell the suppliers nothing', 'Went beyond the agreed time.', 'Late payment harms the good name and may cost interest.'), w('Pay at once and ask the bank for a higher limit', 'Made the cost higher.', 'Even more money would be drawn at 12%.')], why: 'Credit without a lost discount is free. Using it in full, and no longer than agreed, saves bank interest.' },
];

const START_SCENES: Scene[] = [
  { stem: 'A start-up has only an idea and a drawing. Its founders write to a large venture capital fund for ₹ 25 crore. Why will they most likely be turned down?', correct: 'Such funds want proof of growth before they invest', wrong: [w('Such funds lend money only, and never take any shares', 'Mixed up funds and banks.', 'They mostly invest for shares.', true), w('Such funds invest only in companies that are listed', 'Turned the stage round.', 'They back firms that are not yet listed, and sell when these are.'), w('Such funds may not invest in any firm without profit', 'Made up a rule.', 'Many of the firms they back make losses at first.')], why: 'At the stage of an idea, own savings, family, an incubator or an angel investor is the usual start.' },
  { stem: 'A start-up has steady sales and needs money for stock. The founders do not want to give away more shares. What fits?', correct: 'A bank loan or venture debt', wrong: [w('A second round of angel money', 'Overlooked the wish to keep the shares.', 'Angel investors take shares.', true), w('A larger venture capital round', 'Overlooked the wish to keep the shares.', 'A new round means new shares and a smaller stake.'), w('A stake for a private equity firm', 'Overlooked the wish to keep the shares.', 'Private equity takes large stakes in grown firms.')], why: 'Steady sales can carry interest, so debt is open to them. Debt does not dilute the founders.' },
  { stem: 'An investor offers ₹ 2 crore for 40% of a start-up. Another offers ₹ 1.5 crore for 20% and knows the trade well. The founders need ₹ 1.5 crore. Which view is best?', correct: 'The second values the firm higher and brings know-how', wrong: [w('The first is better, for it brings in the larger sum', 'Looked at the sum alone.', 'It is paid for with twice as large a stake.', true), w('Both offers are equal, for both of them bring in cash', 'Overlooked the stake.', 'The value put on the firm differs widely.'), w('The first values the firm higher, for it pays in more', 'Did not work out the value.', '₹ 2 crore for 40% means ₹ 5 crore in all. The other offer means ₹ 7.5 crore.')], why: 'The offers value the firm at ₹ 5 crore and ₹ 7.5 crore. The founders also keep more, and get all that they need.' },
  { stem: 'A founder wants to sell shares of a private company to thousands of small savers through a new website. What is the position in India in December 2026?', correct: 'Not allowed: a private company may not go to the public', wrong: [w('Allowed: crowdfunding for shares needs no permission', 'Took other countries’ rules for India’s.', 'Such an offer breaks company law, and SEBI has warned against such websites.', true), w('Allowed: as long as each saver pays in a small amount', 'Made up an exception.', 'The size of each payment does not matter. The offer is to the public.'), w('Not allowed: start-ups may never take outside money', 'Went too far.', 'They may take it from angel investors, funds and banks.')], why: 'Shares may be offered privately to a limited number of chosen persons, or to the public by a public company under SEBI’s rules.' },
  { stem: 'A maker of a folding cycle asks 2,000 backers for ₹ 5,000 each in advance, and promises each a cycle next year. Apart from the money, what does this bring?', correct: 'Proof that people will pay for the product', wrong: [w('Freedom from having to deliver the cycles', 'Took the advance for a gift.', 'The backers paid for a cycle.', true), w('Part-owners who will share in later losses', 'Mixed up reward and equity.', 'The backers are customers and not owners.'), w('A sure profit whatever the cycle will cost', 'Overlooked the cost of making it.', 'The price is fixed, while the cost is not known yet.')], why: 'Orders paid in advance test the market. But the maker must now deliver, on time and at the price that was named.' },
  { stem: 'Why does a venture capital fund ask for a very high return on each firm that it backs?', correct: 'Few successes must pay for many failures', wrong: [w('Each firm pays it a fixed interest rate', 'Mixed up shares and loans.', 'The fund mostly holds shares, which pay nothing for years.', true), w('Every firm it picks is sure to do well', 'Turned the risk round.', 'Then a low return would do.'), w('The state sets the return for all funds', 'Made up a rule.', 'No such return is set.')], why: 'Out of ten firms, several may fail and some just get by. One or two must earn enough for all.' },
  { stem: 'A term sheet gives the venture capital fund the right to sell its shares to a buyer in the sixth year, and to make the founders sell too. What should the founders be aware of?', correct: 'They may lose the firm at a time not of their choosing', wrong: [w('They must repay the fund with interest in the sixth year', 'Mixed up shares and loans.', 'The fund sells its shares to a buyer. It is not repaid.', true), w('They will get no money at all when such a sale is made', 'Went too far.', 'They sell their own shares too, and are paid for them.'), w('They can never take in another investor before that year', 'Read a clause that is not there.', 'This clause deals with the exit only.')], why: 'Funds plan their exit from the start. Terms on exit and control matter as much as the sum of money.' },
  { stem: 'An incubator, an accelerator and an angel investor all offer help to a team with a rough first model. What sets the accelerator apart?', correct: 'A short, intense programme with a fixed end', wrong: [w('A place to work for as long as it is needed', 'Described the incubator.', 'An incubator shelters firms for longer, at their own pace.', true), w('A large loan to be repaid after ten years', 'Described a bank.', 'Accelerators do not give long loans.'), w('A wealthy person who invests private money', 'Described the angel investor.', 'An accelerator is a programme.')], why: 'It takes in a group of firms for some months and pushes them to grow, often ending with a day before investors.' },
];

const CLAIM_SCENES: Scene[] = [
  { stem: 'A small exporter sells on 60 days’ credit to forty customers and has no staff to chase them. Which service fits best?', correct: 'Factoring, with collection by the factor', wrong: [w('Forfaiting, with one buyer’s five-year note', 'Chose a service for long export claims.', 'These are many small, short debts.', true), w('Securitisation, with a trust and its bonds', 'Chose a tool for large pools of loans.', 'The cost would be far too high for a small firm.'), w('Commercial paper, with a good credit rating', 'Chose a source for large, rated companies.', 'It does nothing for collection.')], why: 'The factor pays most of each invoice at once, keeps the ledger and collects from all customers.' },
  { stem: 'A firm factors its invoices “with recourse”. A customer who owes ₹ 5 lakh becomes insolvent. Who bears the loss?', correct: 'The firm, which must pay the factor back', wrong: [w('The factor, as it has bought the invoice', 'Overlooked the words “with recourse”.', 'The factor bears the loss only without recourse.', true), w('The bank of the insolvent customer in full', 'Brought in a party without any duty.', 'The bank has given no guarantee.'), w('Both of them, as the loss is always shared', 'Made up a rule.', 'The contract decides, and it says with recourse.')], why: 'With recourse, the risk of bad debts stays with the seller. Without recourse the factor bears it and charges more.' },
  { stem: 'A turbine maker sells to a buyer abroad on four-year credit. It wants cash now and no risk at all if the buyer fails. Which way fits?', correct: 'Forfaiting of notes guaranteed by a bank', wrong: [w('Discounting of the bills with its own bank', 'Kept the risk.', 'The bank would come back to the seller if the buyer fails.', true), w('Factoring with recourse at a lower charge', 'Kept the risk.', 'With recourse, the seller must make good a bad debt.'), w('Cash credit against its stock of turbines', 'Chose a loan against stock.', 'The turbines have been sold, and the risk of the buyer would remain.')], why: 'The forfaiter buys the notes for good and without recourse. The exporter gets cash, less a discount for four years.' },
  { stem: 'A finance company has lent all its money on five-year vehicle loans. New customers are waiting. What lets it lend more without a new loan of its own?', correct: 'Securitisation of its present loans', wrong: [w('Factoring of its unpaid salary bills', 'Mixed up debts owed and debts due.', 'Salaries payable are not receivables.', true), w('Trade credit taken from its borrowers', 'Turned the direction round.', 'The borrowers owe money to the company.'), w('Hire purchase of the vehicles it lent on', 'Mixed up the asset and the loan.', 'The company needs cash, and not vehicles.')], why: 'The loans are pooled and sold through a trust. Investors pay now, and get the instalments as they come in.' },
  { stem: 'A trader says: “Bill discounting and factoring are the same: I get cash before my customer pays.” What is the best reply?', correct: 'A factor also keeps the ledger and collects the debts', wrong: [w('A bank that discounts a bill never charges anything', 'Got the cost wrong.', 'The bank takes off a discount for the time to the due date.', true), w('A factor pays only after the customer has paid it', 'Took away the main use of factoring.', 'Most of the invoice is paid at once.'), w('A discounted bill needs no customer who accepts it', 'Got the document wrong.', 'The bank relies on an accepted bill.')], why: 'Discounting turns a single bill into cash. Factoring covers all trade debts and adds services, at times with the risk of bad debts.' },
  { stem: 'A factor offers ₹ 82 now for each ₹ 100 of invoices and the rest later, for 2% commission and 11% interest. A bank offers cash credit at 11% on the same debts. When is the factor the better choice?', correct: 'When it saves more than 2% in ledger work and bad debts', wrong: [w('Always, since a factor pays out more than any bank does', 'Looked at the advance only.', 'The commission is a cost that the bank does not charge.', true), w('Never, since the commission makes it dearer in any case', 'Left out the savings.', 'The factor does work that the firm would have to pay for.'), w('Only when the firm has no trade debts left to be sold', 'Turned the matter round.', 'Without trade debts there is nothing to factor.')], why: 'The interest is the same, so the commission has to be set against staff costs and bad debts that fall away.' },
  { stem: 'A company sells a machine to a finance company for ₹ 90 lakh and at once takes it back on a finance lease. What has it gained?', correct: 'Cash now, against fixed rents for years to come', wrong: [w('Cash now, without any duty to pay in later years', 'Overlooked the lease.', 'Rents are fixed and cannot be cancelled.', true), w('A second machine, for which it pays nothing extra', 'Misread the deal.', 'There is one machine, and only its owner has changed.'), w('A lower risk, since rents fall in years of losses', 'Took the rent for a dividend.', 'The rent is due in bad years as well.')], why: 'This is a sale and lease-back. It frees money tied up in an asset, but works like a loan.' },
  { stem: 'A company’s debentures carry 8% and can be turned into shares. Plain debentures would need 10%. Why do buyers accept the lower rate?', correct: 'They may gain from a rise in the share price', wrong: [w('They are paid ahead of all secured lenders', 'Made up a priority.', 'The right to convert does not improve their rank.', true), w('They get a dividend on top of the interest', 'Mixed up lenders and shareholders.', 'Before conversion they are lenders only.'), w('They are sure to get more shares each year', 'Misread the right.', 'It can be used once, on the terms agreed.')], why: 'The right to convert has a value of its own. If the shares do well, they convert, and if not, they keep the loan.' },
];

export const wordTemplates: Template[] = [
  ...[
    factTemplate({ id: 'F15.true-statements-on-shares-and-kept-profit', conceptId: 'c2', difficulty: 'easy', about: 'shares and kept profit as sources of funds', facts: OWN_FACTS, hints: ['Ask what the company must pay, and when it must pay back.'] }),
    whichLong,
    whichShort,
    matchTemplate({ id: 'F15.match-long-term-sources', conceptId: 'c3', difficulty: 'easy', intro: 'Match each source with its description.', heads: ['Source', 'Description'], pairs: TERMS, hints: ['Who owns the asset, and for how long is it used?'] }),
    whichFunder,
    factTemplate({ id: 'F15.true-statements-on-funds-from-abroad', conceptId: 'c6', difficulty: 'easy', about: 'raising money abroad', facts: ABROAD_FACTS, hints: ['Is it a share or a loan, and in which currency must it be served?'] }),
    statementsTemplate({ id: 'F15.three-statements-on-loans-and-leases', conceptId: 'c3', difficulty: 'medium', about: 'debentures, loans, leases and hire purchase', facts: DEBT_FACTS, hints: ['Settle first who owns the asset and what must be paid in a bad year.'] }),
    whichReceivable,
    whichAbroad,
    whichCrowd,
    statementsTemplate({ id: 'F15.three-statements-on-funds-and-platforms', conceptId: 'c8', difficulty: 'medium', about: 'funds and platforms in India (position in December 2026)', facts: FUND_FACTS, hints: ['The rules keep risky offers away from small savers.'] }),
    sceneTemplate({ id: 'F15.match-the-money-to-the-need', conceptId: 'c1', difficulty: 'complex', scenes: NEED_SCENES, hints: ['For how long is the money needed, and what can the business pay in a bad year?'] }),
    sceneTemplate({ id: 'F15.advice-for-a-start-up', conceptId: 'c8', difficulty: 'complex', scenes: START_SCENES, hints: ['Think of the stage of the business, the stake given away, and the rules.'] }),
    sceneTemplate({ id: 'F15.choose-a-way-to-raise-cash', conceptId: 'c5', difficulty: 'complex', scenes: CLAIM_SCENES, hints: ['Who bears the loss if a customer does not pay?'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'F15.tf-short-term-funds', conceptId: 'c1', difficulty: 'medium', facts: TF_FACTS, hints: ['Compare how long the money is needed with how long it can be kept.'] }),
];
