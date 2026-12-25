/** R12 word templates: routes abroad, the rules of external commercial borrowings, bank loans and paper, convertible bonds, depository receipts, direct and portfolio investment. Rules as in force in December 2026. */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, scene, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact } from './R12.shared';

const RULES = ['Go by the rules in force in December 2026.'];
/** Templates of facts take no conventions of their own, so the date of the rules is added here. */
const dated = (t: Template): Template => ({ ...t, generate: (rng, ctx) => { const q = t.generate(rng, ctx); return q && { ...q, conventions: [...RULES, ...q.conventions] }; } });

// ---------------------------------------------------------------- c1: routes

const firstRoutes = sceneTemplate({
  id: 'R12.which-way-to-money-abroad',
  conceptId: 'c1',
  difficulty: 'easy',
  hints: ['Is it a debt or a part of the company? How long is the money needed, and by whom is it given?'],
  scenes: [
    scene('A maker of gearboxes wants to buy a machine from Germany for $ 12 million and to repay the money over six years. What fits?', 'A long loan from a foreign bank', 'The machine earns the money back over years, and the loan is repaid in the same time.', ['Euro commercial paper of ninety days', 'Paid for a long asset with short money.', 'The company would need new buyers for its paper every three months.'], ['A credit of the supplier for sixty days', 'Took a trade credit for a loan.', 'It must be paid before the machine has earned anything.'], ['An overdraft at home', 'Took money that can be called back at any time.', 'It is made for daily needs.']),
    scene('A company has as much debt as it can carry. It is listed, and foreign funds like its business. How can it raise dollars without a new debt?', 'By depository receipts on new shares', 'The holders take part in the business. Nothing has to be repaid.', ['By a syndicated loan', 'Chose a debt.', 'It must be served with fixed payments.'], ['By a Eurobond', 'Chose a debt in another form.', 'It falls due whether business is good or bad.'], ['By a guarantee of its bank', 'Took a promise for money.', 'A guarantee helps to borrow. It brings nothing by itself.']),
    scene('A company with a well-known name needs $ 30 million for four months, until an export is paid. What is quick and cheap?', 'Euro commercial paper', 'It is sold for days or months to investors who know the name.', ['A bond for ten years', 'Took long money for a short need.', 'It would pay interest long after the export is paid.'], ['New shares sold abroad', 'Gave away a part of the company for four months of money.', 'Shares stay for good.'], ['A joint venture', 'Chose a partner for a gap in cash.', 'It takes long and changes who decides.']),
    scene('A foreign maker of brakes wants to build a plant with an Indian company, bring its know-how and sit on the board. What is this?', 'Foreign direct investment', 'The foreigner takes a lasting interest and a say in the business.', ['Foreign portfolio investment', 'Overlooked the say in the business.', 'Portfolio investors buy shares for the return and stay out of management.'], ['An external commercial borrowing', 'Took a partner for a lender.', 'Nothing is lent here.'], ['A depository receipt', 'Took a paper for a partnership.', 'Its holders are investors without a role in the plant.']),
    scene('A company wants a low rate of interest now. It can live with new shareholders in some years if its share does well. What fits?', 'A foreign currency convertible bond', 'The right to change into shares is worth something to buyers, so they accept less interest.', ['A straight dollar bond', 'Overlooked the wish for a low rate.', 'Without the right, buyers ask for the full rate.'], ['A sale of old shares by the founders', 'Overlooked who gets the money.', 'It goes to the founders and not to the company.'], ['Euro commercial paper', 'Took short paper.', 'It holds no right to shares and falls due within a year.']),
    scene('A holding company owns shares of its listed sister company. It wants to raise dollars and is ready to give up some of these shares later. What is made for this?', 'A foreign currency exchangeable bond', 'It is exchanged for shares of another company of the group, which the issuer already owns.', ['A foreign currency convertible bond', 'Mixed up whose shares are given.', 'A convertible bond changes into shares of the issuer itself.'], ['A receipt on its own new shares', 'Chose new shares.', 'The company wants to use shares that it has.'], ['A certificate of deposit', 'Took a paper of banks.', 'Only banks sell it.']),
    scene('A firm of builders, an ordinary partnership without registration, and an incorporated steel company both want an external commercial borrowing. Who may take one?', 'The steel company', 'The borrower must be a body that is set up or registered under an Act.', ['Both', 'Overlooked who may borrow.', 'The partnership here is not registered under any Act.'], ['The builders', 'Turned it round.', 'They lack what the rules ask for.'], ['Neither, as only banks may', 'Took the rule for one on banks.', 'Companies are the usual borrowers.']),
    scene('A company needs $ 200 million. No single bank wants to lend so much to one borrower. What helps?', 'A syndicated loan', 'Many banks take a part each, under one set of terms.', ['Two hundred separate loans with their own terms', 'Overlooked the work.', 'One set of terms for all is the point of a syndicate.'], ['A letter of credit', 'Took a means of payment for a loan.', 'It secures a payment in trade.'], ['A masala deposit', 'Invented a product.', 'Masala bonds exist and are sold to investors.']),
    scene('A company earns only rupees and does not want any exchange risk, but it would like to reach investors in London. What fits?', 'A bond in rupees sold in London', 'It owes rupees. The investors bear the exchange risk.', ['A dollar bond, as London uses dollars', 'Opened a gap between income and debt.', 'The debt would grow when the rupee falls.'], ['A pound loan without a hedge', 'Took the currency of the place.', 'The debt would be in pounds and the income in rupees.'], ['A loan in yen, as its rate is lowest', 'Looked at the rate only.', 'A low rate is no help when the yen rises.']),
    scene('An importer gets four months to pay a foreign supplier for cotton. What is this?', 'A trade credit', 'The supplier waits for the money. It belongs to the import itself.', ['A foreign direct investment', 'Took time to pay for a stake.', 'The supplier owns no part of the importer.'], ['A syndicated loan', 'Saw a loan of many banks.', 'Only the supplier gives credit here.'], ['A convertible bond', 'Took a bill for a security.', 'Nothing can be changed into shares.']),
  ],
});

const chooseRoute = sceneTemplate({
  id: 'R12.which-route-would-you-choose',
  conceptId: 'c1',
  difficulty: 'complex',
  hints: ['Look at four things: the currency of the income, the debts so far, the time, and who will decide in the company.'],
  scenes: [
    scene('A software company earns 80% of its income in dollars and has no debts. It buys an office tower for its own use. Dollar loan 6%, rupee loan 9%. What speaks for the dollar loan?', 'Its dollars serve the debt, so the lower rate is not eaten up by the exchange rate', 'Income and debt move together. This is a natural hedge.', ['The rate alone, as 6% is less than 9%', 'Compared rates in two currencies.', 'Without income in dollars the gap could vanish with the rupee.'], ['Nothing, as dollar debts are always risky', 'Took the risk for a fixed one.', 'It depends on what the company earns.'], ['The tax, as foreign interest is never deducted', 'Turned a cost into a reason.', 'That would speak against it.']),
    scene('The founders hold 52% of a listed company and want to stay above half. The company needs ₹ 900 crore, and its debts are low. Which route from abroad fits?', 'A foreign loan', 'New shares would push the founders below half. The company can still carry debt.', ['Depository receipts on new shares', 'Overlooked the founders.', 'More shares make their part smaller.'], ['A convertible bond with a low conversion price', 'Overlooked what happens later.', 'It would be changed into shares, and many of them.'], ['A foreign partner with 30%', 'Overlooked the founders again.', 'The partner would press them below half and sit on the board.']),
    scene('A steel maker in trouble must repay a dollar loan next year. The lender would accept shares in its place. What is true?', 'It is allowed if the rules on foreign investment, such as price and limits, are kept', 'The debt then becomes a foreign holding, so those rules take over.', ['It is forbidden, as a loan must be repaid in money', 'Overlooked that a loan may be changed into shares.', 'The borrowing rules allow it.'], ['It is free of all rules, as no money moves', 'Took a missing payment for a missing rule.', 'The lender becomes a shareholder from abroad.'], ['It is a gift and has to be booked as income', 'Overlooked that shares are given.', 'The lender gets something for its claim.']),
    scene('A company sells convertible bonds in dollars. Four years later its share stands at half the conversion price, and the rupee has fallen by 15%. What does it face?', 'A repayment in dollars that has become dearer', 'Nobody changes the bonds into shares that cost less in the market. So the money is due, at the new rate.', ['New shareholders at a good price', 'Hoped that the holders would exchange.', 'They would lose half of the worth.'], ['Nothing, as the bonds lapse with a low share price', 'Took the right of holders for a condition of the debt.', 'If they do not exchange, they are repaid.'], ['A choice to pay in rupees at the old rate', 'Took the fixed rate of the exchange for one of repayment.', 'It holds only for the change into shares.']),
    scene('An infrastructure company earns rupees under contracts of 20 years. Foreign funds would buy 26% and stay long. A bank offers a dollar loan for seven years at a low rate. Its debts are already four times its equity. What fits better?', 'The equity of the funds', 'More debt, and in a currency that it does not earn, would make a heavy load worse.', ['The dollar loan, as debt is always cheaper', 'Left out how much debt there is.', 'At four times the equity, the next loan adds danger more than it saves.'], ['The dollar loan, as contracts of 20 years remove the exchange risk', 'Took safe income for income in dollars.', 'The contracts pay rupees.'], ['Neither, as foreigners may not invest in such companies', 'Invented a ban.', 'Infrastructure is open to them within the rules.']),
    scene('A family company, not listed, wants money for growth. A foreign fund offers equity for 8%. The owner says: “Below 10% this is portfolio investment.” What is right?', 'It is direct investment, as the company is not listed', 'The border of 10% holds for listed companies only.', ['The owner is right, as 8% is less than 10%', 'Used the border of listed companies.', 'In an unlisted company every foreign holding is direct investment.'], ['It is an external commercial borrowing', 'Took equity for a loan.', 'The fund gets shares.'], ['It is not foreign investment, as the sum is small', 'Looked for a smallest sum.', 'There is none for this question.']),
    scene('Two offers of $ 50 million: a loan at a reference rate plus 1.2% with fees of 2% at the start for three years, and one at the reference rate plus 1.7% without fees. What should the treasurer do first?', 'Work out the all-in cost of both in one currency over their whole life', 'The fee, spread over three years, costs roughly 0.7% a year, so the first may be the dearer one.', ['Take the first, as 1.2% is less than 1.7%', 'Compared margins only.', 'The fee at the start is a cost as well.'], ['Take the second, as fees are a sign of a weak bank', 'Judged by a feeling.', 'Fees are usual in the market.'], ['Add 2% to 1.2% and compare 3.2% with 1.7%', 'Counted the fee in every year.', 'It is paid once for three years.']),
    scene('A chemicals company wants to buy farmland for resale with the money of a foreign loan. The rate is very good. What is the answer of its cost accountant?', 'No, as money borrowed abroad may not be used for trading in land', 'The rules name uses that are closed, and buying land to sell it is one of them.', ['Yes, if the rate is in line with the market', 'Looked at the price of the loan only.', 'The use of the money has rules of its own.'], ['Yes, if the average maturity is five years', 'Looked at the time only.', 'A long loan does not open a closed use.'], ['No, as chemicals companies may not borrow abroad', 'Took the wrong reason.', 'The borrower is all right. The use is not.']),
    scene('A company compares a dollar loan with forward cover, which costs 9.1% in all, with a rupee loan at 9.0%. The board still wants the dollar loan “because of its 6%”. What is right?', 'The rupee loan is a little cheaper and simpler', 'With cover the two are alike in risk, so only the full cost counts.', ['The dollar loan, as 6% is what the lender gets', 'Left out the cover.', 'It is paid by the company and belongs to the cost.'], ['The dollar loan without cover, as the rupee rarely falls', 'Made a bet out of a loan.', 'Such a hope is no plan.'], ['Both are equal, as cover removes all costs', 'Took cover for a gift.', 'It removes the risk and has a price.']),
    scene('A listed company can sell shares at home at ₹ 500 or by depository receipts at ₹ 480 a share, with issue costs of 2% and 4%. Why might it still choose the receipts?', 'To reach new investors and become known where it sells its goods', 'The money is a little dearer, but a wider circle of owners can be worth it.', ['Because the money per share is higher', 'Did not work out the figures.', '490 at home against about 461 abroad.'], ['Because receipts need not follow the price rules', 'Overlooked the rule on price.', 'They may not be sold below the lowest price that is allowed for a like issue at home.'], ['Because holders of receipts get no dividend', 'Took a receipt for paper without rights.', 'The depository passes the dividend on.']),
  ],
});

// ---------------------------------------------------------------- c2: rules of borrowing

const BORROW: Fact[] = [
  fact('As a rule, the average maturity of an external commercial borrowing must be at least three years.', 'As a rule, the average maturity of an external commercial borrowing must be at least ten years.', 'Short foreign loans can leave a country just when it is in trouble.'),
  fact('Manufacturers may also borrow abroad for an average of one to three years, up to a fixed sum.', 'Manufacturers may borrow abroad only for an average of more than seven years.', 'The sum is $ 150 million outstanding.'),
  fact('An external commercial borrowing may be in a foreign currency or in rupees.', 'An external commercial borrowing must always be in US dollars.', 'A loan in rupees leaves the exchange risk with the lender.'),
  fact('Money may be drawn only after the Reserve Bank has given the loan a registration number.', 'Money may be drawn first, and the loan is registered when it has been repaid.', 'The number is asked for through the borrower’s bank.'),
  fact('A month in which money was drawn or paid on the loan has to be reported through the borrower’s bank.', 'The loan is reported to the Reserve Bank only once, when it has been repaid in full.', 'The return is due within seven days after the end of such a month.'),
  fact('Money borrowed abroad may not be used to trade in land.', 'Money borrowed abroad may be used to trade in land.', 'Chit funds and lending on to others for a closed use are shut out too.'),
  fact('The cost of an ordinary external commercial borrowing has to be in line with the market.', 'The cost of an external commercial borrowing is fixed by the Reserve Bank.', 'The old ceiling for all loans was dropped in February 2026. Only for loans below three years on average, that of trade credits still holds.'),
  fact('An individual cannot take an external commercial borrowing.', 'An individual can take an external commercial borrowing like a company.', 'The borrower must be set up or registered under an Act.'),
  fact('An external commercial borrowing may be changed into shares if the rules on foreign investment are kept.', 'An external commercial borrowing can never be changed into shares.', 'Then the lender becomes a shareholder, and rules on price and limits hold.'),
  fact('A preference share that is not fully and compulsorily convertible counts as borrowing when it is sold abroad.', 'Every preference share counts as equity when it is sold abroad.', 'It is repaid like a debt, so the rules of borrowing hold.'),
  fact('A loan from a foreign parent company to its Indian subsidiary must be on terms like those between strangers.', 'A loan from a foreign parent company may be on any terms, as both belong together.', 'Otherwise profit could be moved abroad as interest.'),
  fact('Of the two general limits on external borrowing, the higher one counts.', 'Of the two general limits on external borrowing, the lower one counts.', 'One is $ 1 billion outstanding. The other is total debt of 300% of net worth.'),
  fact('Trade credit of up to three years for an import is not an external commercial borrowing.', 'Every credit of a foreign supplier is an external commercial borrowing.', 'It has rules of its own.'),
];
const borrowFacts = dated(factTemplate({ id: 'R12.true-of-external-commercial-borrowings', conceptId: 'c2', difficulty: 'easy', about: 'external commercial borrowings', facts: BORROW, hints: ['Think of who borrows, for how long, for what, and who must know of it.'] }));
const borrowThree = dated(statementsTemplate({ id: 'R12.three-statements-on-external-commercial-borrowings', conceptId: 'c2', difficulty: 'medium', about: 'external commercial borrowings', facts: BORROW, hints: ['Test each statement alone: borrower, time, use, cost, report.'] }));

type Snag = 'time' | 'use' | 'paper' | 'who' | 'fine';
const snags = classifyTemplate<Snag>({
  id: 'R12.what-stands-in-the-way-of-this-loan',
  conceptId: 'c2',
  difficulty: 'complex',
  conventions: [...RULES, 'What is not mentioned is in order.'],
  cats: {
    time: { label: 'The average maturity is too short', means: 'The rule asks for three years on average, or one year for manufacturers up to $ 150 million.' },
    use: { label: 'The money goes into a closed use', means: 'Trading in land, chit funds and lending for such uses are closed.' },
    paper: { label: 'A step with the Reserve Bank is missing', means: 'The loan needs its registration number before money is drawn, and a report on each month with a drawing or a payment.' },
    who: { label: 'The borrower may not take such a loan', means: 'The borrower must be set up or registered under an Act.' },
    fine: { label: 'Nothing stands in the way', means: 'Borrower, time, use and papers are all in order.' },
  },
  items: [
    item('A chain of hotels, a company, borrows $ 40 million. It repays half after two years and half after three.', 'time', 'fine', 'The average is 2.5 years. Hotels are no manufacturers, so three years are needed.'),
    item('A maker of tyres borrows $ 60 million, its first foreign debt, and repays it in one sum after two years.', 'fine', 'time', 'Manufacturers may go below three years, up to $ 150 million.'),
    item('A maker of cement owes $ 120 million on short foreign loans of two years. It wants $ 50 million more for two years.', 'time', 'fine', 'Together this makes $ 170 million. The easier rule for manufacturers ends at $ 150 million.'),
    item('A shipping company borrows $ 80 million for five years, in one sum. It wants to draw the money today and to apply for the number next week.', 'paper', 'fine', 'No money may be drawn before the loan has its registration number.'),
    item('A company borrows $ 25 million for six years to buy plots near an airport and to sell them later.', 'use', 'fine', 'Buying land to sell it is trading in land.'),
    item('A company borrows $ 30 million for five years and lends it to its sister company, which runs a chit fund.', 'use', 'fine', 'What is closed for the borrower is closed for lending on as well.'),
    item('A doctor wants to borrow $ 2 million abroad for five years to build a clinic, without setting up a company.', 'who', 'use', 'An individual is not a body set up or registered under an Act.'),
    item('A power company borrows $ 300 million, repays it in one sum after seven years, and has its number and all papers.', 'fine', 'paper', 'Seven years are more than three, and a power plant is an open use.'),
    item('A steel company with a registered loan for five years drew the money in March. In June it has still sent no return, as nothing was repaid so far.', 'paper', 'fine', 'The drawing itself had to be reported within seven days after the end of March.'),
    item('Four friends who trade in spices without any registration want $ 3 million from an uncle abroad for four years.', 'who', 'time', 'Without registration under an Act they cannot be a borrower.'),
    item('A telecom company borrows $ 90 million. One third is repaid after each of the years one, two and three.', 'time', 'fine', 'The average is two years, although the last part runs for three.'),
    item('An airline borrows $ 50 million in rupees from a fund abroad for four years, in one sum. The number has been given.', 'fine', 'who', 'Such a loan may be in rupees, and four years are enough.'),
    item('A textile mill borrows $ 20 million for four years. The lender may ask for the money back after one year.', 'time', 'fine', 'A right to call the loan back may not be used before the least average maturity has passed.'),
  ],
  ask: 'By the rules on external commercial borrowings, what stands in the way?',
  hints: ['Check in this order: who borrows, for how long on average, for what, and with which papers.'],
});

// ---------------------------------------------------------------- c4: loans and papers

const syndicate = matchTemplate({
  id: 'R12.match-words-of-a-syndicated-loan',
  conceptId: 'c4',
  difficulty: 'easy',
  intro: 'Match each word of a syndicated loan with its meaning.',
  heads: ['Word', 'Meaning'],
  pairs: [
    ['Lead manager', 'Wins the borrower, sets the terms and brings the banks together'],
    ['Participating bank', 'Lends a part and has little to do with the terms'],
    ['Agent bank', 'Collects the payments and passes them on during the life of the loan'],
    ['Commitment fee', 'Paid on the part of the loan that has not been drawn'],
    ['Margin', 'Added to the reference rate for the risk of the borrower'],
    ['Arrangement fee', 'Paid once to those who put the loan together'],
    ['Information memorandum', 'Tells the banks about the borrower and the loan'],
    ['Negative pledge', 'Promise not to give other lenders better security'],
    ['Drop-lock', 'Turns a floating rate into a fixed one when rates fall to an agreed level'],
    ['Cross default', 'A failure to pay another debt counts as a failure here'],
  ],
  hints: ['Who does the work before the signing, and who after it? What is paid once, and what every year?'],
});

type Way = 'syndicated' | 'ecp' | 'nif' | 'frn' | 'club';
const loanPapers = classifyTemplate<Way>({
  id: 'R12.which-kind-of-credit-is-this',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    syndicated: { label: 'Syndicated loan', means: 'Many banks, invited by a lead manager, share one large loan.' },
    club: { label: 'Club loan', means: 'A few banks that know the borrower share a smaller loan in private.' },
    ecp: { label: 'Euro commercial paper', means: 'Short notes are sold through dealers, and no bank promises to take them.' },
    nif: { label: 'Note issuance facility', means: 'Short notes are sold again and again, and banks promise to take what is left.' },
    frn: { label: 'Floating rate note', means: 'It is a bond of several years whose interest follows a reference rate.' },
  },
  items: [
    item('Nineteen banks share a loan of $ 500 million. Most of them were invited with an information memorandum.', 'syndicated', 'club', 'Many banks, a lead manager and an information paper are its marks.'),
    item('Three banks that have worked with the company for years share a loan of $ 40 million. No paper is sent to others.', 'club', 'syndicated', 'The circle is small and private.'),
    item('A company sells notes for 60 days through dealers. If nobody buys, it gets no money.', 'ecp', 'nif', 'No bank stands behind the sale.'),
    item('For five years a company may sell notes of three months. Banks have promised to take what investors leave.', 'nif', 'ecp', 'The promise of the banks makes money for five years out of notes of three months.'),
    item('Notes for six years pay the reference rate plus 0.9%, set anew every half-year, and can be sold on an exchange.', 'frn', 'syndicated', 'It is a security for several years with moving interest.'),
    item('A lead manager sells parts of a loan to banks in eleven countries on the same terms.', 'syndicated', 'frn', 'One loan, one set of terms, many lenders.'),
    item('The banks behind a programme get a fee every year for being ready to buy unsold notes.', 'nif', 'syndicated', 'The fee pays for the promise to take the notes.'),
    item('A company with an excellent name sells unsecured notes of 30 to 180 days in London, in dollars, below face value.', 'ecp', 'frn', 'Short, unsecured, at a discount and in the currency of another country.'),
    item('Two banks and the borrower sit at one table and agree on a loan within two weeks. Its terms are not made public.', 'club', 'syndicated', 'Known partners and no search for further lenders.'),
    item('Investors hold a bond whose coupon was 5.1% in the last half-year and is 4.8% in this one.', 'frn', 'nif', 'The coupon moves with the reference rate.'),
    item('One bank acts as agent for 24 lenders, collects the interest and passes it on.', 'syndicated', 'club', 'So many lenders need an agent.'),
    item('Investors do not want the notes this quarter. The banks take them, as they have promised.', 'nif', 'ecp', 'Here the promise is put to use.'),
  ],
  ask: 'Which kind of credit is this?',
  hints: ['Is it a loan or a security? How long does it run, and does a bank stand behind it?'],
});

// ---------------------------------------------------------------- c5: convertible and exchangeable bonds

const CONVERT: Fact[] = [
  fact('A foreign currency convertible bond can be changed into shares of the company that issued it.', 'A foreign currency convertible bond can be changed into shares of any company that the holder names.', 'For shares of another company of the group, there is the exchangeable bond.'),
  fact('A foreign currency exchangeable bond is changed into shares of another company, which the issuer already owns.', 'A foreign currency exchangeable bond is changed into new shares of the issuer.', 'The issuer belongs to the promoters of that listed company.'),
  fact('The right to change into shares is the reason why a convertible bond pays less interest.', 'The right to change into shares is the reason why a convertible bond pays more interest.', 'The right is worth something to the holder.'),
  fact('Until it is changed into shares, a convertible bond in dollars is a debt in dollars.', 'A convertible bond in dollars is equity from the first day.', 'The company bears the exchange risk until then.'),
  fact('If the share stays below the conversion price, the holders ask for repayment.', 'If the share stays below the conversion price, the bond turns into shares by itself.', 'Nobody pays more for a share than it costs in the market.'),
  fact('When a convertible bond is changed into shares, the part of each old shareholder becomes smaller.', 'When a convertible bond is changed into shares, the part of each old shareholder stays the same.', 'New shares are issued.'),
  fact('When an exchangeable bond is exchanged, the number of shares of the other company does not change.', 'When an exchangeable bond is exchanged, the other company issues new shares.', 'Shares that exist pass from the issuer of the bond to the holder.'),
  fact('Foreign currency convertible bonds follow the rules of external commercial borrowings.', 'Foreign currency convertible bonds are free of the rules of external commercial borrowings.', 'As long as they are a debt, average maturity, use and reports matter.'),
  fact('The conversion price of a convertible bond is laid down when the bond is issued.', 'The conversion price of a convertible bond is laid down on the day of the exchange.', 'The holder knows from the start from which share price the right is worth using.'),
  fact('After the change into shares, no foreign currency is needed to repay the bond.', 'After the change into shares, the bond must still be repaid in foreign currency.', 'The debt is gone, and the holder has become a shareholder.'),
];
const convertThree = statementsTemplate({ id: 'R12.three-statements-on-convertible-bonds-abroad', conceptId: 'c5', difficulty: 'medium', about: 'convertible and exchangeable bonds in foreign currency', facts: CONVERT, hints: ['Whose shares are given, and are they new or old?'] });

// ---------------------------------------------------------------- c6: receipts

const RECEIPT: Fact[] = [
  fact('The shares behind a depository receipt are kept by a custodian in the home country of the company.', 'The shares behind a depository receipt are cancelled when the receipt is issued.', 'The receipt is a claim on these shares.'),
  fact('One depository receipt may stand for one share, several shares or a part of a share.', 'One depository receipt always stands for exactly one share.', 'The number is chosen so that the price suits the foreign market.'),
  fact('The depository changes the dividend into foreign currency and passes it on to the holders.', 'The company must declare the dividend on depository receipts in dollars.', 'So the holders bear the exchange risk on the dividend.'),
  fact('A holder can give the receipt back and get the shares behind it, within the rules.', 'A holder can never exchange the receipt for the shares behind it.', 'This link keeps the two prices close together.'),
  fact('Shares behind the receipts of an Indian company count towards the limit on foreign holdings.', 'Shares behind the receipts of an Indian company are left out of the limit on foreign holdings.', 'They belong to foreigners in the end.'),
  fact('New shares for depository receipts may not be sold below the lowest price that the rules allow for a like issue at home.', 'New shares for depository receipts may be sold at any price that the company likes.', 'Otherwise buyers abroad would be favoured over those at home.'),
  fact('An Indian depository receipt lets a foreign company raise money from investors in India.', 'An Indian depository receipt lets an Indian company raise money in New York.', 'Here the shares lie abroad and the receipt is traded in India, in rupees.'),
  fact('A sponsored receipt rests on an agreement between the company and one depository.', 'A sponsored receipt is issued without the knowledge of the company.', 'The company pays for the service and knows its terms.'),
  fact('American depository receipts are traded in the United States, and global ones are sold in more than one country.', 'American and global depository receipts differ in the industry of the company.', 'Both work in the same way.'),
  fact('Receipts on old shares bring money to the shareholders who sell, and not to the company.', 'Receipts on old shares bring money to the company.', 'Only new shares do that.'),
  fact('A company in foreign currency debt can lower its risk by replacing a loan with receipts on new shares.', 'Receipts on new shares are a debt of the company in foreign currency.', 'They are never repaid, and dividends are declared in rupees.'),
];
const receiptFacts = factTemplate({ id: 'R12.true-of-depository-receipts', conceptId: 'c6', difficulty: 'easy', about: 'depository receipts', facts: RECEIPT, hints: ['Follow the share, the money and the dividend on their way.'] });

type Level = 'none' | 'one' | 'two' | 'three' | 'private';
const levels = classifyTemplate<Level>({
  id: 'R12.which-kind-of-american-receipt',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    none: { label: 'Unsponsored receipt', means: 'A depository issues it because investors ask for it, without an agreement with the company.' },
    one: { label: 'Sponsored receipt, level I', means: 'It is traded outside the exchanges with few papers and brings no new money.' },
    two: { label: 'Sponsored receipt, level II', means: 'It is listed on an American exchange but brings no new money.' },
    three: { label: 'Sponsored receipt, level III', means: 'New shares are offered to the American public and listed on an exchange.' },
    private: { label: 'Private placement of receipts', means: 'Receipts are sold to large institutional buyers only.' },
  },
  items: [
    item('A company sells receipts on new shares to the public in the United States and lists them on an exchange there.', 'three', 'two', 'Money from the public in the United States needs the highest level.'),
    item('A company has its receipts listed on an American exchange. The shares behind them were bought in the home market.', 'two', 'three', 'It is listed, but no new share was sold.'),
    item('Receipts of a company change hands between dealers in the United States. The company has an agreement with one depository.', 'one', 'none', 'Sponsored, but not listed on an exchange.'),
    item('Three depositories issue receipts on the shares of a company that has signed with none of them.', 'none', 'one', 'Without an agreement the receipts are unsponsored.'),
    item('A company raises $ 90 million quickly from large American institutions by receipts. No small saver may buy.', 'private', 'three', 'The buyers can judge for themselves, so fewer papers are asked for.'),
    item('A company wants its name on an American exchange and will follow the reporting duties, but it needs no money.', 'two', 'three', 'A listing without new shares is level II.'),
    item('This form brings new money from small and large American investors, and it asks for the fullest papers.', 'three', 'private', 'A public offer has the heaviest duties.'),
    item('For its first step into the American market, a company wants the cheapest form that it can steer itself.', 'one', 'none', 'Level I is the simplest of the sponsored forms.'),
    item('The company cannot steer who issues receipts on its shares, and it pays nothing for them.', 'none', 'one', 'The depositories act on their own.'),
    item('Receipts are offered to qualified institutional buyers under an exemption from registration.', 'private', 'one', 'The exemption is made for large buyers.'),
    item('Investors pay the company for receipts in a public offer, and the prospectus was registered in the United States.', 'three', 'two', 'New money from a public offer marks level III.'),
    item('The receipts are listed, the company sends its yearly reports to the American authority, and its number of shares is unchanged.', 'two', 'one', 'A listing with old shares only.'),
  ],
  ask: 'Which kind of receipt in the American market is this?',
  hints: ['Two questions: does new money come in? And who may trade the receipt, and where?'],
});

// ---------------------------------------------------------------- c8: direct and portfolio

type Kind = 'direct' | 'portfolio' | 'borrowing' | 'none';
const direct = classifyTemplate<Kind>({
  id: 'R12.direct-portfolio-or-borrowing',
  conceptId: 'c8',
  difficulty: 'easy',
  conventions: RULES,
  cats: {
    direct: { label: 'Foreign direct investment', means: 'It covers every foreign holding in an unlisted Indian company, and 10% or more of a listed one.' },
    portfolio: { label: 'Foreign portfolio investment', means: 'It covers holdings of less than 10% in a listed Indian company.' },
    borrowing: { label: 'External commercial borrowing', means: 'It is money lent from abroad that has to be repaid.' },
    none: { label: 'None of these', means: 'No foreigner puts money into an Indian company here.' },
  },
  items: [
    item('A pension fund from Canada buys 3% of a listed Indian bank on the stock exchange.', 'portfolio', 'direct', 'Less than 10% of a listed company.'),
    item('A car maker from Korea sets up its own company in Chennai and owns all of it.', 'direct', 'portfolio', 'The company is not listed, and the owner runs it.'),
    item('A fund from Singapore buys 6% of a young Indian company that is not listed.', 'direct', 'portfolio', 'In an unlisted company every foreign holding counts as direct.'),
    item('A bank in Dubai lends $ 20 million to an Indian company for five years.', 'borrowing', 'direct', 'A loan has to be repaid, and it gives no part of the company.'),
    item('A company from France takes 14% of a listed Indian maker of lenses in an issue of new shares.', 'direct', 'portfolio', 'From 10% of a listed company, the holding counts as direct.'),
    item('An Indian mutual fund buys shares of an American company.', 'none', 'portfolio', 'Money leaves India here. It is an investment abroad.'),
    item('A foreign company holds preference shares of an Indian firm that are repaid in money after six years.', 'borrowing', 'direct', 'Preference shares that need not be changed into equity count as borrowing.'),
    item('A foreign company buys debentures that must be changed into equity shares after two years, in an unlisted Indian firm.', 'direct', 'borrowing', 'Debentures that are fully and compulsorily convertible count as equity.'),
    item('Foreign funds buy less than 1% each in a listed cement company.', 'portfolio', 'direct', 'Each stays far below 10%.'),
    item('An Indian exporter gets paid in dollars for a shipment of tea.', 'none', 'borrowing', 'This is the price of goods and no investment.'),
    item('A foreign parent lends money to its Indian subsidiary for four years at a market rate.', 'borrowing', 'direct', 'Even inside a group, a loan is a loan.'),
    item('A foreigner held 12% of a listed company as a direct investor. After new issues to others, the part is 9%.', 'direct', 'portfolio', 'What was direct investment stays so, even if the part falls below 10%.'),
  ],
  ask: 'What is this under the Indian rules?',
  hints: ['Is money lent, or is a part of the company bought? Is the company listed?'],
});

const FOREIGN: Fact[] = [
  fact('A foreign holding of 10% or more in a listed Indian company counts as direct investment.', 'A foreign holding of 25% or more in a listed Indian company counts as direct investment, and any smaller one does not.', 'The part is measured after the issue, as if all rights to shares had been used.'),
  fact('A foreign holding of 5% in an unlisted Indian company is direct investment.', 'A foreign holding of 5% in an unlisted Indian company is portfolio investment.', 'The border of 10% matters only for listed companies.'),
  fact('A direct investment in a listed company stays one, even if the part later falls below 10%.', 'A direct investment in a listed company turns into a portfolio investment when the part falls below 10%.', 'The kind is not changed by issues to other people.'),
  fact('Shares of an unlisted company may not be sold to a foreigner by the company below a fair value that an expert has certified.', 'Shares of an unlisted company may be sold to a foreigner by the company at any price.', 'A chartered accountant, a merchant banker or a practising cost accountant can certify the value.'),
  fact('Direct investors usually bring know-how and want a say in the business.', 'Direct investors usually stay out of the business and sell within weeks.', 'This is why their money is harder to pull out.'),
  fact('Portfolio investment can leave quickly, since listed shares are sold in a moment.', 'Portfolio investment is tied to the company for ten years.', 'A country that lives on it needs larger reserves.'),
  fact('Some fields are closed to foreign direct investment, and others are open up to a limit.', 'All fields are open to foreign direct investment without any limit.', 'Lotteries and chit funds are examples of closed fields.'),
  fact('Under the automatic route a foreign investor needs no approval of the Government before investing.', 'Under the automatic route the Government approves each investment within a day.', 'Reports are still due afterwards.'),
  fact('Foreign direct investment brings no fixed payments, but the investor expects a part of the profit.', 'Foreign direct investment brings a fixed yearly interest for the investor.', 'In a bad year no dividend has to be paid.'),
];
const tfForeign = dated(tfTemplate({ id: 'R12.tf-foreign-investment-in-a-company', conceptId: 'c8', difficulty: 'medium', facts: FOREIGN, hints: ['Listed or not? How large is the part? What does the investor want?'] }));

export const wordTemplates: Template[] = [firstRoutes, chooseRoute, borrowFacts, borrowThree, snags, syndicate, loanPapers, convertThree, receiptFacts, levels, direct, tfForeign].map((t) => twoMarks(t as Template));
