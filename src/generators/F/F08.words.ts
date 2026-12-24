/** F08 word templates: the money market, who may lend to whom, commercial paper and certificates, bills and notes, Government securities. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './finance.shared';

// ---------------------------------------------------------------- c1

const MARKET_FACTS: Fact[] = [
  fact('The money market deals in funds for up to one year.', 'The money market deals in funds for five years and more.', 'Longer funds belong to the capital market.'),
  fact('The money market has no single place. Deals are made by telephone and on screens.', 'The money market is a hall in Mumbai in which cash is handed over.', 'It is a network of dealers, not a building.'),
  fact('Deals in the money market are large, often for crores of rupees.', 'Deals in the money market are small, mostly for a few hundred rupees.', 'It is a wholesale market of banks, funds and large companies.'),
  fact('Money market papers can mostly be turned into cash quickly and at little loss.', 'Money market papers must be held to the end and can never be sold.', 'Short terms and sound issuers make them close to money.'),
  fact('Many money market papers pay no interest but are sold below face value.', 'All money market papers pay interest every month.', 'The gain of the buyer is the discount, as with treasury bills.'),
  fact('A tight money market drives up the rate for overnight loans.', 'A tight money market drives down the rate for overnight loans.', 'If many banks look for cash at once, they pay more for it.'),
  fact('Short papers move less in price than long bonds when rates change.', 'Short papers move more in price than long bonds when rates change.', 'They are repaid soon, so a new rate has little time to work.'),
  fact('Through the money market, the Reserve Bank’s rates reach the rest of the economy.', 'The money market takes no notice of the Reserve Bank’s rates.', 'Overnight rates move near the rates at which the Reserve Bank lends and takes money.'),
];

const matchMarks = matchTemplate({
  id: 'F08.match-instrument-and-mark',
  conceptId: 'c6',
  difficulty: 'easy',
  intro: 'Match each instrument of the money market with the mark that sets it apart.',
  heads: ['Instrument', 'Mark'],
  hints: ['Which one has security? Which rests on a sale of goods? Which can only a bank issue?'],
  pairs: [
    ['Repo', 'Sale of securities with a promise to buy them back'],
    ['Call money', 'Overnight loan without security'],
    ['Treasury bill', 'Short debt of the Central Government, without a coupon'],
    ['Commercial paper', 'Short note of a company, without security'],
    ['Certificate of deposit', 'Receipt of a bank that can be sold on'],
    ['Commercial bill', 'Order to pay for goods sold on credit'],
    ['Cash management bill', 'Debt of the Government for less than 91 days'],
    ['Inter-corporate deposit', 'Money lent by one company to another'],
  ],
});

const CASH_SCENES: Scene[] = [
  { stem: 'A company has ₹ 40 crore to spare for exactly 90 days and may take no risk of default at all. Which use fits best?', correct: 'Treasury bills with about 90 days left', wrong: [err('Commercial paper of a builder, for 90 days', 'Matched the time and forgot the risk.', 'It is an unsecured promise of a company.', true), err('Government bonds with 30 years to run', 'Matched the borrower and forgot the time.', 'Their price in 90 days is uncertain.'), err('Equity shares of a State-owned bank', 'Took the owner for a guarantee.', 'Share prices may fall at any time.')], why: 'The Government pays its rupee debt, and the bill falls due when the cash is needed, so that no sale is necessary.' },
  { stem: 'On a Friday evening Bank K is ₹ 60 crore short of its reserve with the Reserve Bank, and expects large receipts on Monday. It holds plenty of Government bonds. What is the cheapest sound step?', correct: 'A repo until Monday, against the bonds', wrong: [err('An issue of its own equity shares', 'Chose money for ever for a gap of three days.', 'It takes months and brings money that is not needed.', true), err('A sale of the bonds for good', 'Gave up an asset for a short gap.', 'The bonds would have to be bought back, with costs and at an unknown price.'), err('A term deposit with another bank', 'Went the wrong way.', 'This would give money away and not bring it in.')], why: 'With security to offer, a bank borrows more cheaply than without it. After the weekend it gets its bonds back.' },
  { stem: 'A mutual fund must repay ₹ 25 crore to investors tomorrow. It holds a certificate of deposit that falls due in five months. How can it raise the cash?', correct: 'Sell the certificate to another investor', wrong: [err('Ask the bank to repay it on demand', 'Took it for a savings account.', 'The bank must pay only on the due date.', true), err('Take a loan from the issuing bank on it', 'Overlooked a bar.', 'Banks may not in general lend against their own certificates.'), err('Wait, as it cannot be sold to anybody', 'Took it for a plain term deposit.', 'That it can change hands is just the point of a certificate.')], why: 'It is a deposit that can be sold in the market. The fund may gain or lose a little, as yields have moved since.' },
  { stem: 'A strong company borrows from its bank at 9.5% and sees that investors buy papers of like quality at 7.8%. What should it weigh before it changes to commercial paper?', correct: 'The paper must be renewed at each due date', wrong: [err('The paper gives buyers a charge on its stock', 'Took it for a secured loan.', 'Commercial paper is without security.', true), err('The paper makes its buyers into members', 'Took lenders for owners.', 'They get no vote and no shares.'), err('The paper may not be repaid in one sum', 'Turned the terms round.', 'It is repaid in one sum on the due date.')], why: 'The rate is lower, but if buyers stay away on a due date, the company needs the bank after all. So a credit line is kept in reserve.' },
  { stem: 'Rates for overnight loans jump from 5.6% to 7.4% within a day, as companies draw money out of banks to pay advance tax. What will most banks with spare Government bonds do?', correct: 'Borrow against them by repo', wrong: [err('Lend more to other banks for a year', 'Did the opposite of what is needed.', 'They are short of cash themselves.', true), err('Stop all payments until rates fall', 'Took a high price for a ban.', 'Payments have to go on. Cash can be had at a price.'), err('Buy more long-term bonds at once', 'Used cash that is missing.', 'This would make the gap larger.')], why: 'The bonds serve as security with other banks or with the Reserve Bank. The jump usually passes when the Government spends the tax.' },
  { stem: 'A treasurer places all spare cash in papers of one finance company, as these pay 1% more than all others. What is the main fault?', correct: 'One default could take all the cash', wrong: [err('Papers with a higher rate are illegal', 'Took a warning sign for a ban.', 'High rates are allowed, but mostly stand for higher risk.', true), err('Short papers fall sharply when rates rise', 'Named the risk of long bonds.', 'Short papers hardly move.'), err('The company must pay tax on the interest', 'Looked at tax.', 'Tax is due on the interest of the other papers too.')], why: 'The extra rate is pay for risk. Spare cash is kept for safety first, so it should be spread, and the rating should be watched.' },
  { stem: 'The Government spends more than it takes in during April and May, but expects high taxes in June. Which borrowing fits this gap?', correct: 'Treasury bills or shorter cash bills', wrong: [err('Bonds that run for thirty years', 'Chose a long debt for a short gap.', 'Interest would run long after the gap has closed.', true), err('Shares in the Government offered to banks', 'Took the State for a company.', 'A Government has no share capital to sell.'), err('Commercial paper with a rating of A1', 'Chose the paper of companies.', 'The Government issues bills of its own.')], why: 'The bills fall due when the taxes have come in. Dated bonds pay for needs of many years.' },
  { stem: 'Two papers of 90 days are on offer: a treasury bill at 5.4% and commercial paper rated A1 at 6.3%. Why do both find buyers?', correct: 'The gap of 0.9% pays for added risk', wrong: [err('Buyers of the bill have not seen the paper', 'Took buyers for fools.', 'Large investors watch both rates every day.', true), err('The bill is repaid at more than face value', 'Invented an extra gain.', 'Both are repaid at face value.'), err('The paper is backed by the Government', 'Took a good rating for a guarantee.', 'A1 is an opinion on the company alone.')], why: 'Some want safety above all and take less. Others can bear a small chance of loss and take more.' },
];

// ---------------------------------------------------------------- c2 who may do what

type Room = 'call' | 'notice' | 'term' | 'none';
const rooms = classifyTemplate<Room>({
  id: 'F08.which-unsecured-loan-is-allowed',
  conceptId: 'c2',
  difficulty: 'medium',
  cats: {
    call: { label: 'Call money', means: 'Call money runs overnight, between banks and primary dealers.' },
    notice: { label: 'Notice money', means: 'Notice money runs for two to fourteen days, between banks and primary dealers.' },
    term: { label: 'Term money', means: 'Term money runs for more than fourteen days, up to one year.' },
    none: { label: 'Not open to this lender or borrower', means: 'This holds where the rules keep a party out of a market or on the other side of it.' },
  },
  ask: 'Under which name does this unsecured loan fall?',
  conventions: ['Directions of the Reserve Bank of 30 November 2026. Companies may only lend, and only in term money. Finance companies above the base layer may borrow and lend, but only in term money. Payments banks may not lend in term money.'],
  hints: ['First the time, and then the parties.'],
  items: [
    item('A commercial bank borrows from another until the next working day.', 'call', 'notice', 'The loan runs overnight.'),
    item('A small finance bank lends to a commercial bank from Tuesday to Wednesday.', 'call', 'term', 'One day, and both are banks.'),
    item('A payments bank borrows ₹ 10 crore from a commercial bank overnight.', 'call', 'none', 'Payments banks may take part in the overnight market.'),
    item('A co-operative bank borrows for nine days from a commercial bank.', 'notice', 'term', 'Nine days are within fourteen.'),
    item('A primary dealer lends to a bank for fourteen days.', 'notice', 'term', 'Fourteen days are the upper end.'),
    item('A regional rural bank lends to a commercial bank for five days.', 'notice', 'call', 'More than overnight, but within fourteen days.'),
    item('A commercial bank lends to another for 45 days.', 'term', 'notice', 'It runs for more than fourteen days.'),
    item('A cement company lends ₹ 50 crore to a bank for 60 days.', 'term', 'none', 'Companies may be lenders in this market.'),
    item('A large housing finance company, in the middle layer, borrows from a bank for six months.', 'term', 'none', 'Finance companies above the base layer may take part here.'),
    item('A cement company wants to lend to a bank overnight, without security.', 'none', 'call', 'Companies may lend in term money only.'),
    item('A cement company wants to borrow from a bank in this market for 30 days.', 'none', 'term', 'Companies may take part as lenders only.'),
    item('A payments bank wants to lend to a commercial bank for three months.', 'none', 'term', 'For such a term it may borrow, but not lend.'),
  ],
});

// ---------------------------------------------------------------- c4, c5

const PAPER_FACTS: Fact[] = [
  fact('Commercial paper is unsecured.', 'Commercial paper is secured by a charge on stock.', 'Buyers rely on the name and the rating of the issuer.'),
  fact('Commercial paper may run from seven days to one year.', 'Commercial paper may run for three to five years.', 'These are the limits in December 2026.'),
  fact('Commercial paper may not be underwritten.', 'Commercial paper has to be underwritten by a bank.', 'The rules of the Reserve Bank forbid it, so that the risk stays in plain view.'),
  fact('A certificate of deposit is issued by a bank.', 'A certificate of deposit is issued by a trading company.', 'It stands for money deposited. Companies issue commercial paper.'),
  fact('A certificate of deposit can be sold before it falls due.', 'A certificate of deposit has to be held until it falls due.', 'This sets it apart from an ordinary term deposit.'),
  fact('Certificates of deposit are for ₹ 5 lakh or multiples of it.', 'Certificates of deposit are for ₹ 500 or multiples of it.', 'They are meant for large sums. The figure holds for December 2026.'),
  fact('Both commercial paper and certificates of deposit exist in demat form.', 'Both commercial paper and certificates of deposit are paper that is handed over.', 'They are kept with a depository.'),
  fact('A lower rating raises the discount at which commercial paper is sold.', 'A lower rating reduces the discount at which commercial paper is sold.', 'Buyers want more pay for more risk, and so give less today.'),
  fact('Banks issue more certificates of deposit when deposits grow slowly and loans are in demand.', 'Banks issue more certificates of deposit when they have more cash than borrowers.', 'They cost more than ordinary deposits, so banks use them when funds are short.'),
];

// ---------------------------------------------------------------- c6 repo

const REPO_SCENES: Scene[] = [
  { stem: 'A bank sells bonds for ₹ 50 crore today and will buy them back in a week for ₹ 50.06 crore. What is this deal in substance?', correct: 'A loan of ₹ 50 crore against the bonds', wrong: [err('A sale of bonds at a loss of ₹ 6 lakh', 'Looked at the form alone.', 'The price for buying back was fixed on the first day.', true), err('A purchase of bonds for ₹ 50.06 crore', 'Saw the second half alone.', 'The bank gets back what was its own.'), err('A loan of the bonds without any money', 'Left out the cash.', 'Money moves in both halves.')], why: 'The difference of ₹ 6 lakh is the interest for a week. The bonds are the security.' },
  { stem: 'Bank L does a repo with Fund M. What does Fund M call the same deal?', correct: 'A reverse repo', wrong: [err('A repo as well', 'Took both sides for one.', 'The name depends on the side from which one looks.', true), err('An outright sale', 'Overlooked the return.', 'Fund M gives the securities back.'), err('A short sale of bonds', 'Mixed it up with a bet on falling prices.', 'Fund M lends money and holds the bonds meanwhile.')], why: 'The one who gives securities and gets money does a repo. The one who gives money and gets securities does a reverse repo.' },
  { stem: 'A coupon is paid on the bonds during the days of a repo. To whom does it belong in the end, in the usual way?', correct: 'To the borrower who gave the bonds', wrong: [err('To the lender who holds the bonds', 'Took the holder for the owner in substance.', 'The lender earns the repo rate and passes the coupon on.', true), err('To the Government that issued them', 'Sent the coupon back.', 'The issuer has to pay it.'), err('To the clearing corporation in between', 'Gave it to the middleman.', 'It only passes on what is due.')], why: 'In substance the bonds have been pledged and not sold. So their income and their risk stay with the borrower.' },
  { stem: 'During a repo the bonds given fall 6% in price. The haircut was 3%. What will the lender ask for?', correct: 'More securities or some cash back', wrong: [err('A higher coupon on the bonds', 'Turned to the wrong party.', 'The issuer sets the coupon, and it does not change.', true), err('Nothing, as the bonds come from the State', 'Took a sure payer for a steady price.', 'Government bonds too fall when rates rise.'), err('The bonds for good, without any payment', 'Went too far.', 'The borrower has not failed.')], why: 'The security is now worth less than the loan. By a margin call the lender has the cover restored.' },
  { stem: 'Why is the repo rate mostly below the rate for call money on the same day?', correct: 'The repo lender holds security', wrong: [err('The repo lender has no other choice', 'Looked for force.', 'Lenders choose between both markets each day.', true), err('The repo runs for many years', 'Took a short deal for a long one.', 'Many repos run overnight, just like call money.'), err('The call money lender pays the tax', 'Looked at tax.', 'Tax does not explain the gap.')], why: 'Call money is unsecured. Someone who holds Government bonds against the loan can accept less.' },
  { stem: 'The Reserve Bank wants to take spare money out of the banks for some days. What can it do?', correct: 'Take money and give bonds as security', wrong: [err('Lend money and take bonds as security', 'Took the step that adds money.', 'This would put more cash into the banks.', true), err('Buy bonds from the banks for good', 'Added money for good.', 'The banks would then have more cash and fewer bonds.'), err('Lower the reserve that banks must keep', 'Set cash free.', 'Banks would have more to lend.')], why: 'This is a reverse repo of the Reserve Bank. When it ends, the money flows back. It may also take deposits without giving any bonds.' },
  { stem: 'In a tri-party repo a third body stands between borrower and lender. What does it do?', correct: 'It looks after the securities and values them', wrong: [err('It guarantees a rising price of the bonds', 'Expected the impossible.', 'Nobody can promise a price.', true), err('It lends its own money to both sides', 'Took an agent for a lender.', 'The money comes from the lender.'), err('It decides the policy rate of the country', 'Mixed it up with the central bank.', 'The agent has nothing to do with policy.')], why: 'It picks, values and exchanges the securities and watches the margin. The two sides can deal without this work.' },
  { stem: 'A lender in a repo receives bonds. The borrower goes bankrupt before the second half of the deal. What is the position of the lender?', correct: 'It can sell the bonds to get its money', wrong: [err('It must wait with all other creditors', 'Took the loan for an unsecured one.', 'This would be so with call money.', true), err('It must return the bonds without payment', 'Turned the security against the lender.', 'The bonds are held for just such a case.'), err('It loses everything it has lent out', 'Left out the security.', 'The bonds cover the loan, unless their price has collapsed.')], why: 'This is the purpose of the security, and the haircut leaves room for a fall in price.' },
];

// ---------------------------------------------------------------- c7 bills and notes

const BILL_FACTS: Fact[] = [
  fact('A bill of exchange is an order to pay.', 'A bill of exchange is a promise to pay.', 'The seller orders the buyer to pay. A promise makes a promissory note.'),
  fact('A promissory note is written by the one who has to pay.', 'A promissory note is written by the one who is to be paid.', 'It is a promise, so the debtor makes it.'),
  fact('A bill of exchange has three parties: drawer, drawee and payee.', 'A bill of exchange has two parties: maker and payee.', 'Drawer and payee may be the same person. Maker and payee belong to a promissory note.'),
  fact('A commercial bill pays itself when the buyer of the goods pays.', 'A commercial bill can be paid only by a new loan.', 'It rests on a real sale, and the goods bring in the money.'),
  fact('A bank that discounts a bill pays before the due date and keeps a part.', 'A bank that discounts a bill pays on the due date and adds a part.', 'The discount is its interest for the time of waiting.'),
  fact('A promissory note must hold a promise without conditions.', 'A promissory note may promise to pay if business is good.', 'A promise that hangs on an event that may not come is no promissory note.'),
  fact('A bill can be passed on to another person before it is due.', 'A bill can be used only by the person who drew it.', 'It is negotiable, by endorsement and delivery.'),
  fact('A bill becomes safer for its holder when the drawee accepts it.', 'A bill loses its force when the drawee accepts it.', 'By signing, the drawee takes on the duty to pay.'),
];

// ---------------------------------------------------------------- c8 Government securities

type State = 'tbill' | 'cmb' | 'dated' | 'sdl';
const statePapers = classifyTemplate<State>({
  id: 'F08.which-government-paper-is-this',
  conceptId: 'c8',
  difficulty: 'easy',
  cats: {
    tbill: { label: 'Treasury bill', means: 'Treasury bills of the Centre run for 91, 182 or 364 days and have no coupon.' },
    cmb: { label: 'Cash management bill', means: 'Cash management bills of the Centre run for less than 91 days.' },
    dated: { label: 'Dated security of the Centre', means: 'Dated securities run for years and mostly pay a coupon each half-year.' },
    sdl: { label: 'State Government security', means: 'These are bonds of a State. States do not issue treasury bills.' },
  },
  ask: 'Which Government paper is this?',
  hints: ['Which Government is it, and for how long does it borrow?'],
  items: [
    item('The Centre borrows for 182 days. The paper pays no interest.', 'tbill', 'cmb', 'This is one of the three usual terms.'),
    item('It is auctioned regularly for 91 days, and its yield is watched as a sign of short rates.', 'tbill', 'cmb', 'Terms of 91, 182 and 364 days are usual.'),
    item('The Centre sells it at ₹ 94.60 and pays back ₹ 100 after 364 days.', 'tbill', 'dated', 'It runs for less than a year and has no coupon.'),
    item('The Centre is short of cash for 28 days and sells a paper just for this gap.', 'cmb', 'tbill', 'Its term is shorter than that of the usual bills.'),
    item('It resembles a treasury bill but runs for 50 days, as the need arises.', 'cmb', 'tbill', 'It has no fixed term but stays below 91 days.'),
    item('The Centre pays 7.1% in two halves a year and repays after ten years.', 'dated', 'sdl', 'It runs for years and has a coupon.'),
    item('It has the year of repayment in its name, such as “7.10% GS 2036”.', 'dated', 'tbill', 'Coupon and year of repayment give the name.'),
    item('A bond of the Centre whose coupon moves with the yield of treasury bills. It runs for eight years.', 'dated', 'tbill', 'It is a floating rate bond, which is one kind of dated security.'),
    item('Kerala borrows for ten years by auction through the Reserve Bank.', 'sdl', 'dated', 'The borrower is a State.'),
    item('A bond that usually yields a little more than one of the Centre with the same term.', 'sdl', 'dated', 'The market asks States for a little more.'),
  ],
});

const STATE_FACTS: Fact[] = [
  fact('The Reserve Bank manages the borrowing of the Central Government.', 'SEBI manages the borrowing of the Central Government.', 'It holds the auctions and keeps the records of the debt.'),
  fact('Government bonds in rupees are regarded as free of the risk of default.', 'Government bonds in rupees are regarded as free of any fall in price.', 'The State pays its rupee debts, but prices still move with market rates.'),
  fact('In India, State Governments issue bonds but no treasury bills.', 'In India, State Governments issue treasury bills but no bonds.', 'Only the Centre issues treasury bills.'),
  fact('Interest between two coupon dates of a dated Government bond is counted with 30 days a month and 360 days a year.', 'Interest between two coupon dates of a dated Government bond is counted with the actual days and 365 days a year.', 'This is the bond market’s way. Treasury bills use actual days and 365.'),
  fact('Banks hold many Government bonds, as these count towards their liquid reserves.', 'Banks may not hold Government bonds, as these are too risky.', 'Banks must keep a part of their funds in safe liquid assets.'),
  fact('Small investors can bid for Government bonds without naming a yield.', 'Small investors must name a yield to bid for Government bonds.', 'In a non-competitive bid they accept the average that results from the auction.'),
  fact('A dated Government bond mostly pays its coupon twice a year.', 'A dated Government bond mostly pays its coupon every month.', 'Each payment is half of the yearly coupon.'),
  fact('Bills and bonds of the Government can be sold before they fall due.', 'Bills and bonds of the Government must be held until they fall due.', 'Both have a lively secondary market.'),
];

export const wordTemplates: Template[] = [
  matchMarks,
  factTemplate({ id: 'F08.true-of-the-money-market', conceptId: 'c1', difficulty: 'easy', about: 'the money market', facts: MARKET_FACTS, hints: ['Think of large sums, short times and sound names.'] }),
  statePapers,
  rooms,
  statementsTemplate({ id: 'F08.three-statements-on-paper-and-certificates', conceptId: 'c4', difficulty: 'medium', about: 'commercial paper and certificates of deposit', facts: PAPER_FACTS, hints: ['Who issues it, for how long, and what stands behind it?'] }),
  factTemplate({ id: 'F08.true-of-government-securities', conceptId: 'c8', difficulty: 'medium', about: 'Government securities in India', facts: STATE_FACTS, hints: ['Keep apart the risk of default and the risk of the price.'] }),
  tfTemplate({ id: 'F08.tf-bills-and-notes', conceptId: 'c7', difficulty: 'medium', facts: BILL_FACTS, hints: ['An order or a promise? Who writes it, and who pays?'] }),
  sceneTemplate({ id: 'F08.where-to-put-or-find-cash', conceptId: 'c1', difficulty: 'complex', scenes: CASH_SCENES, hints: ['How long, how safe, and who is asking whom for money?'] }),
  sceneTemplate({ id: 'F08.cases-of-repo', conceptId: 'c6', difficulty: 'complex', scenes: REPO_SCENES, hints: ['Look through the sale: who has the money, and who has the security?'] }),
].map((t) => twoMarks(t as Template));
