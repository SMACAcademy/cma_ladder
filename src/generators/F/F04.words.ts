/** F04 word templates: intermediaries, the Reserve Bank and its tools, banks, NBFCs, insurers, pension funds and their regulators. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './finance.shared';

// ---------------------------------------------------------------- c1 intermediaries

const BETWEEN_FACTS: Fact[] = [
  fact('A bank turns many small deposits into a few large loans.', 'A bank can lend a large sum only to a borrower who finds one large depositor.', 'Pooling is the first service of an intermediary: the sizes of savings and loans need not match.'),
  fact('A bank can lend for ten years although many deposits may be withdrawn at once.', 'A bank may lend no longer than its shortest deposit runs.', 'Not all depositors come on one day. The bank keeps some cash and carries the risk that remains.'),
  fact('Lending to many borrowers lowers the harm that one bad loan can do.', 'Lending to many borrowers does away with every risk of the lender.', 'Losses of single borrowers are spread. A slump that hits all of them at once is not.'),
  fact('An intermediary lives on the margin between what it earns and what it pays.', 'An intermediary lives on the deposits that it has taken.', 'Deposits are a debt. The margin has to cover costs, bad loans and profit.'),
  fact('A saver with a bank deposit has a claim on the bank and not on its borrowers.', 'A saver with a bank deposit has a claim on the borrowers of the bank.', 'The bank stands between the two. A borrower who fails is the trouble of the bank first.'),
  fact('Checking borrowers once for all savers is cheaper than each saver doing so.', 'Checking borrowers costs least when each saver does it alone.', 'An intermediary does the work once and has staff trained for it.'),
  fact('A share bought in a public issue is direct finance.', 'A share bought in a public issue is finance through an intermediary’s own deposits.', 'The buyer has a claim on the company itself, even though a merchant banker managed the issue.'),
  fact('A company that sells bonds to savers borrows without a bank in between.', 'A company that sells bonds to savers borrows from its bank.', 'The bondholders are the lenders and carry the risk of the company.'),
  fact('Intermediaries help small savers to spread their money.', 'Intermediaries are of use to large savers only.', 'A small sum alone buys very few securities. A share in a pool reaches many.'),
];

const NEEDS: Scene[] = [
  { stem: 'Four hundred families can each spare ₹ 5,000 for a year. A mill wants ₹ 20 lakh for five years. Which services must an intermediary give to bring them together?', correct: 'Pool the sums, and bridge the time', wrong: [err('Pool the sums, as the time matches', 'Overlooked the length of the loan.', 'The families want their money after a year and the mill needs it for five.', true), err('Bridge the time, as the sums match', 'Overlooked the size of the loan.', 'No single family has ₹ 20 lakh.'), err('None, as the totals are the same', 'Compared the totals alone.', 'Equal totals do not help if size and time differ.')], why: '400 × ₹ 5,000 = ₹ 20 lakh, so the amount is there. But it comes in small sums and for a shorter time than the mill needs.' },
  { stem: 'A finance company borrows for three months at a time and lends for ten years at a fixed rate. Short-term rates now double. What happens to it?', correct: 'Its costs rise and its income does not', wrong: [err('Its income rises and its costs do not', 'Exchanged the two sides.', 'The loans it gave are fixed. The loans it took are renewed every three months.', true), err('Both rise, so that nothing changes', 'Overlooked that the loans given are fixed.', 'Borrowers go on paying the old rate.'), err('Nothing, as the loans are already given', 'Looked at one side only.', 'The money behind these loans has to be borrowed anew.')], why: 'Borrowing short and lending long at a fixed rate leaves the lender open to a rise in rates.' },
  { stem: 'A bank has lent to 900 flower growers of one valley. It says that its risk is well spread. What is wrong with this?', correct: 'One frost can hit all of them at once', wrong: [err('900 borrowers are too few to spread risk', 'Looked at the number alone.', 'The number is large enough. What matters is that they share one danger.', true), err('Flower growers never repay in time', 'Judged a whole trade.', 'The trade is not the trouble. The common danger is.'), err('A bank should not lend to small firms', 'Took size for risk.', 'Many small loans may be safer than a few large ones.')], why: 'Spreading helps only if the borrowers do not all suffer from the same event.' },
  { stem: 'A saver may lend ₹ 3 lakh directly to a trader at 14%, or keep it with a sound bank at 7% while the bank lends to traders at 13%. What does the saver get for the lower rate?', correct: 'The bank checks, collects and bears losses', wrong: [err('Nothing, as the bank simply keeps the gap', 'Took the gap for a gift to the bank.', 'The gap pays for the work and the risk that the saver would otherwise have.', true), err('A share in the profits of the trader', 'Mixed up a deposit and a share.', 'A deposit brings a fixed rate and no share in anybody’s profit.'), err('A promise that the rate will rise later', 'Expected something that was not promised.', 'The deposit rate is what was agreed.')], why: 'The direct loan puts the whole risk of one trader on one saver. The bank takes over the work and the first losses.' },
  { stem: 'A bank finds that it has ₹ 40 crore of deposits due within a month and ₹ 6 crore in cash, with sound loans running for years. What kind of risk is this?', correct: 'Liquidity risk, as cash may run short', wrong: [err('Credit risk, as loans may turn bad', 'Looked at the quality of the loans.', 'The loans are said to be sound.', true), err('Currency risk, as rupees may fall', 'Named a risk without a basis here.', 'No foreign money is mentioned.'), err('No risk, as the loans are sound', 'Took sound assets for ready cash.', 'A sound loan of five years does not pay a depositor today.')], why: 'The assets are good but slow. If many deposits are not renewed, cash runs short.' },
  { stem: 'A large, well-known company stops borrowing from banks and sells bonds to insurers and pension funds. Why might this be cheaper?', correct: 'It saves a part of the bank’s margin', wrong: [err('Bondholders do not ask for interest', 'Took bonds for free money.', 'Bonds carry interest like loans.', true), err('Bonds need not be repaid at the end', 'Mixed up bonds and shares.', 'Bonds are debt with a date of repayment.'), err('Insurers do not look at the risk', 'Expected careless lenders.', 'They look at ratings and terms closely.')], why: 'With direct finance the lender’s and the borrower’s rates move closer together, as no bank margin lies between them. Costs of the issue remain.' },
  { stem: 'A platform on the internet shows loans to savers, who choose the borrowers and bear every loss. The platform earns a fee. How does it differ from a bank?', correct: 'It takes no credit risk on its own books', wrong: [err('It pays the savers a fixed rate itself', 'Described a bank deposit.', 'The savers get what the borrowers pay, and no promise from the platform.', true), err('It lends out its own deposits at a margin', 'Described a bank.', 'The platform takes no deposits and earns a fee.'), err('It repays savers if borrowers fail', 'Expected a guarantee.', 'The savers bear every loss.')], why: 'A bank owes the money to its depositors. The platform only brings the two sides together.' },
  { stem: 'A small bank takes in deposits at 6% and can lend safely at 9%. Its running costs are 2% of the money lent, and bad loans take 1.5%. What should it conclude?', correct: 'The margin is too thin to cover the costs', wrong: [err('It earns 3%, so it should lend more', 'Stopped at the difference of the rates.', 'Costs of 2% and losses of 1.5% have to come out of the 3%.', true), err('It earns 1%, so it should lend more', 'Left out the bad loans.', '3% less 2% less 1.5% is below zero.'), err('It should pay out bad loans as dividend', 'Mixed up losses and profit.', 'Bad loans are money lost, and nothing is there to be paid out.')], why: '9% − 6% = 3%. Costs of 2% and bad loans of 1.5% come to 3.5%, so each loan loses money.' },
];

// ---------------------------------------------------------------- c2 tools

type Tool = 'crr' | 'slr' | 'msf' | 'sdf' | 'omo' | 'repo';
const tools = classifyTemplate<Tool>({
  id: 'F04.which-tool-of-the-reserve-bank',
  conceptId: 'c2',
  difficulty: 'medium',
  cats: {
    crr: { label: 'Cash reserve ratio', means: 'The cash reserve ratio is the share of deposits and like dues that a bank must keep as cash with the Reserve Bank.' },
    slr: { label: 'Statutory liquidity ratio', means: 'The statutory liquidity ratio is the share that a bank must hold itself in safe assets such as Government securities, gold or cash.' },
    msf: { label: 'Marginal standing facility', means: 'The marginal standing facility lends overnight to banks above the repo rate, on their own wish.' },
    sdf: { label: 'Standing deposit facility', means: 'The standing deposit facility takes in surplus money of banks, and the Reserve Bank gives no security for it.' },
    omo: { label: 'Open market operation', means: 'An open market operation is an outright purchase or sale of Government securities.' },
    repo: { label: 'Repo under the LAF', means: 'In a repo the Reserve Bank lends for a short time against securities, which the bank takes back at a set price.' },
  },
  ask: 'Which tool of the Reserve Bank is at work?',
  hints: ['Is it a rule for all banks, a loan, a deposit, or a purchase or sale for good?'],
  items: [
    item('Every bank must keep a fixed share of its deposits as cash with the Reserve Bank and earns nothing on it.', 'crr', 'slr', 'Cash with the Reserve Bank, as a rule for all banks.'),
    item('The share of deposits to be kept as a balance with the Reserve Bank is cut, and banks can lend more.', 'crr', 'slr', 'The balance with the Reserve Bank is meant.'),
    item('A bank must hold a set share of its deposits in Government securities, gold or cash of its own.', 'slr', 'crr', 'Safe assets in the bank’s own hands are meant.'),
    item('A new bank buys Government securities only because the law asks it to hold a minimum of liquid assets.', 'slr', 'omo', 'The bank fulfils a rule on liquid assets.'),
    item('Late in the evening a bank finds itself short and borrows overnight from the Reserve Bank at a rate above the repo rate.', 'msf', 'repo', 'A dearer overnight loan, open to the bank on its own wish.'),
    item('A rate for overnight loans forms the ceiling for what banks pay one another.', 'msf', 'sdf', 'No bank would pay another more than this rate for long.'),
    item('Banks leave spare cash with the Reserve Bank overnight at a rate below the repo rate and get no securities for it.', 'sdf', 'repo', 'A deposit without security is described.'),
    item('A rate on overnight deposits forms the floor for what banks ask of one another.', 'sdf', 'msf', 'No bank would lend to another for less than this rate.'),
    item('The Reserve Bank buys Government securities of ₹ 20,000 crore from banks for good.', 'omo', 'repo', 'The securities do not go back to the banks.'),
    item('To take surplus money out of the system for long, the Reserve Bank sells some of its Government securities outright.', 'omo', 'sdf', 'It is a sale for good, and buyers pay with money.'),
    item('A bank gets money from the Reserve Bank for a few days against securities, which it must buy back at a set price.', 'repo', 'omo', 'The purchase back is agreed on the first day.'),
    item('The rate that the Monetary Policy Committee votes on is charged for this short loan against securities.', 'repo', 'msf', 'The policy rate is the repo rate.'),
  ],
});

const TOOL_SCENES: Scene[] = [
  { stem: 'Overnight rates between banks have fallen well below the repo rate, close to the floor of the band. What does this show, and what fits?', correct: 'Money is plentiful; the RBI may take some in', wrong: [err('Money is short; the RBI may lend more', 'Read the floor as a sign of want.', 'Rates fall when many banks offer money and few need it.', true), err('Money is plentiful; the RBI may lend more', 'Saw the surplus, but added to it.', 'More money would push the rate further to the floor.'), err('Money is short; the RBI may take some in', 'Read both the sign and the step the wrong way.', 'Low rates point to a surplus.')], why: 'A price falls when there is plenty. Taking money in brings the rate back towards the repo rate.' },
  { stem: 'The repo rate is raised by 0.5%, and the band around it keeps its width. What happens to the floor and the ceiling?', correct: 'Both rise by 0.5%', wrong: [err('Both stay where they are', 'Took the band as fixed.', 'Floor and ceiling are set as distances from the repo rate.', true), err('Only the ceiling rises by 0.5%', 'Moved one side alone.', 'Then the band would be wider than before.'), err('Only the floor rises by 0.5%', 'Moved one side alone.', 'Then the band would be narrower than before.')], why: 'The deposit rate and the emergency rate move along with the repo rate when the width is unchanged.' },
  { stem: 'Prices rise much faster than the target. The Monetary Policy Committee wants to slow demand. Which step points the right way?', correct: 'A higher repo rate', wrong: [err('A lower repo rate', 'Took the step that feeds demand.', 'Cheaper loans raise spending.', true), err('A lower cash reserve ratio', 'Set money of the banks free.', 'Banks could then lend more, which feeds demand.'), err('Purchases of Government securities', 'Put money into the system.', 'The sellers receive money, and lending becomes easier.')], why: 'Dearer money slows loans and spending, and in time the rise in prices.' },
  { stem: 'The cash reserve ratio is cut from 4% to 3%. A bank has deposits and like dues of ₹ 8,000 crore. What is the first effect on this bank?', correct: '₹ 80 crore comes free for other use', wrong: [err('₹ 80 crore must be paid in at once', 'Turned the direction round.', 'A lower ratio asks for a smaller balance.', true), err('₹ 240 crore comes free for other use', 'Took the balance that stays.', '3% of ₹ 8,000 crore stays with the Reserve Bank.'), err('₹ 320 crore comes free for other use', 'Took the whole old balance.', 'Only the difference of 1% is set free.')], why: '4% is ₹ 320 crore and 3% is ₹ 240 crore. The difference of ₹ 80 crore is free.' },
  { stem: 'The Reserve Bank buys dollars to keep the rupee from rising too fast. It does not want more rupees in the system. What can it do besides?', correct: 'Sell Government securities for rupees', wrong: [err('Buy Government securities for rupees', 'Added rupees a second time.', 'Both purchases put rupees into the system.', true), err('Lend more at the repo rate to banks', 'Added rupees by lending.', 'Loans to banks raise the money in the system.'), err('Cut the cash reserve ratio of banks', 'Set more money free.', 'A lower ratio gives banks more to lend.')], why: 'Paying for dollars puts rupees in. Selling securities takes them out again.' },
  { stem: 'A bank could borrow overnight from another bank at 6.4%, or from the Reserve Bank at the emergency window at 6.25%, with enough securities at hand. What will it do?', correct: 'Use the window, so 6.4% will not last', wrong: [err('Pay 6.4%, as the window is for bad banks', 'Took the window for a punishment.', 'Banks may use it on their own wish, within its limits.', true), err('Wait, as neither of the two is allowed', 'Ruled out both ways.', 'Banks borrow from one another and from the Reserve Bank every day.'), err('Take both, as two loans cost less than one', 'Hoped to save by borrowing more.', 'A second loan adds interest.')], why: 'While the cheaper window is open, nobody has to pay more. This is how the ceiling works.' },
  { stem: 'Surplus money is expected to stay in the system for a year. Which tool fits better: overnight deposits with the Reserve Bank, or an outright sale of securities?', correct: 'The sale, as it takes money out for long', wrong: [err('The deposits, as they never flow back', 'Took one night for ever.', 'The money is back with the banks the next morning.', true), err('The deposits, as they need no renewal', 'Overlooked that a night ends.', 'They would have to be placed again every day.'), err('Neither, as a surplus does no harm', 'Took a surplus as harmless.', 'It pushes rates below the level that policy wants.')], why: 'Short tools suit short swings. A lasting surplus calls for a lasting step.' },
  { stem: 'Banks hold far more Government securities than the statutory liquidity ratio asks for. The ratio is cut by 1%. How strong will the effect on lending be?', correct: 'Small, as the rule was not binding', wrong: [err('Large, as every cut forces banks to lend', 'Took a freedom for an order.', 'The cut allows more lending and orders none.', true), err('Large, as deposits rise by 1%', 'Mixed up the rule and the deposits.', 'The ratio does not change what customers bring.'), err('None at all, as the ratio is only advice', 'Took the rule for a wish.', 'The ratio is a legal duty. Here it was simply exceeded.')], why: 'Banks could have sold the extra securities before. A limit that nobody touches changes little when it is moved.' },
];

// ---------------------------------------------------------------- c3 the Reserve Bank at work

const RBI_FACTS: Fact[] = [
  fact('Half of the Monetary Policy Committee comes from the Reserve Bank and half is named by the Central Government.', 'All members of the Monetary Policy Committee are officers of the Reserve Bank.', 'The Act gives the committee six members, three from each side. With equal votes the Governor has a second vote.'),
  fact('The inflation target is set by the Central Government in consultation with the Reserve Bank.', 'The inflation target is set by the Monetary Policy Committee.', 'The Government sets the target. The committee sets the rate that should lead there.'),
  fact('Payment systems in India need the authorisation of the Reserve Bank.', 'Payment systems in India need the authorisation of SEBI.', 'The Payment and Settlement Systems Act, 2007 gives this task to the Reserve Bank.'),
  fact('Deposit insurance is run by a company owned wholly by the Reserve Bank.', 'Deposit insurance is run by private insurance companies.', 'The Deposit Insurance and Credit Guarantee Corporation is a subsidiary of the Reserve Bank.'),
  fact('A ways and means advance bridges a short gap between receipts and payments of a Government.', 'A ways and means advance pays for a long-term project of a Government.', 'The advance is short and bears interest. Long needs are met by selling securities.'),
  fact('The Reserve Bank sells securities of the State Governments as well as of the Central Government.', 'The Reserve Bank sells securities of the Central Government only.', 'It manages the debt of the States by agreement with them.'),
  fact('NABARD supervises regional rural banks, while the Reserve Bank makes the rules for them.', 'NABARD supervises foreign banks, while the Reserve Bank makes the rules for them.', 'The work is shared for rural and cooperative banks. The Reserve Bank itself supervises commercial banks, foreign ones among them.'),
  fact('The Reserve Bank reports on the stability of the whole financial system twice a year.', 'The Reserve Bank reports on single banks only, and not on the whole system.', 'Sound single banks can still form a weak system if all of them carry the same risk.'),
  fact('Checks of banks include both visits and regular returns sent in by them.', 'Checks of banks consist of visits only.', 'Off-site watching between visits shows trouble earlier.'),
  fact('Large and urgent payments between banks are settled one by one in RTGS.', 'Large and urgent payments between banks are collected and settled once a month.', 'RTGS stands for real time gross settlement: each payment is final at once.'),
];

const matchArms = matchTemplate({
  id: 'F04.match-reserve-bank-and-its-bodies',
  conceptId: 'c3',
  difficulty: 'easy',
  intro: 'Match each body with its task.',
  heads: ['Body', 'Task'],
  hints: ['The names give the task away, if you read them word by word.'],
  pairs: [
    ['Monetary Policy Committee', 'Votes on the policy rate that should meet the inflation target'],
    ['Board for Financial Supervision', 'Oversees the watch over banks and finance companies'],
    ['Payments Regulatory Board', 'Oversees the rules for payment systems'],
    ['Deposit Insurance and Credit Guarantee Corporation', 'Pays depositors of a failed bank up to a limit'],
    ['Central Board of Directors', 'Is at the head of the affairs of the Reserve Bank'],
    ['National Bank for Agriculture and Rural Development', 'Refinances farm credit and supervises rural banks'],
    ['National Housing Bank', 'Refinances and supervises housing finance companies'],
  ],
});

// ---------------------------------------------------------------- c4 banks

const BANK_FACTS: Fact[] = [
  fact('A payments bank may not give loans to its customers.', 'A payments bank may give loans up to the deposits it holds.', 'It takes small deposits, moves money and puts the funds into safe assets.'),
  fact('A small finance bank takes deposits and lends, mainly to small borrowers.', 'A small finance bank takes no deposits from the public.', 'It is a full bank with a duty to serve small units, small farmers and the like.'),
  fact('In a cash credit the bank lends against stock and book debts up to a limit.', 'In a cash credit the bank pays out a fixed sum that is repaid once at the end.', 'The borrower draws and repays as needed. Interest runs on what is drawn. The second wording is closer to a term loan.'),
  fact('An overdraft lets the holder of a current account draw more than the balance.', 'An overdraft lets the holder of a fixed deposit earn more than the agreed rate.', 'An overdraft is a loan, up to a limit agreed with the bank.'),
  fact('Discounting a bill gives the seller money before the buyer pays.', 'Discounting a bill gives the buyer more time from the seller.', 'The bank pays the seller less than the face value and collects the full value on the due date.'),
  fact('A scheduled bank is named in the Second Schedule to the Reserve Bank of India Act, 1934.', 'A scheduled bank is a bank that works by a fixed timetable.', 'Being in the Schedule brings rights, such as borrowing from the Reserve Bank, and duties.'),
  fact('A bank guarantee is a promise that costs the bank money only if the customer fails.', 'A bank guarantee is a loan that the customer draws on the first day.', 'No money moves at first. The bank earns a commission for the risk.'),
  fact('Insurance of bank deposits covers savings, current and fixed deposits up to a limit.', 'Insurance of bank deposits covers fixed deposits only.', 'All these deposits of one person in one bank, held in the same right, are added up.'),
  fact('The bank, and not the depositor, pays the premium for deposit insurance.', 'The depositor pays the premium for deposit insurance.', 'The insured bank bears the premium itself.'),
];

// ---------------------------------------------------------------- c5 NBFCs

const NBFC_FACTS: Fact[] = [
  fact('An NBFC may not accept demand deposits.', 'An NBFC may open savings accounts from which money can be drawn at any time.', 'Money repayable on demand is left to banks.'),
  fact('An NBFC cannot issue cheques drawn on itself.', 'An NBFC gives its customers cheque books drawn on itself.', 'NBFCs are not a part of the payment and settlement system as banks are.'),
  fact('Deposits with an NBFC are not covered by deposit insurance.', 'Deposits with an NBFC have the same insurance as deposits with a bank.', 'The insurance is for depositors of insured banks only.'),
  fact('Many NBFCs may not take any deposits from the public.', 'Every NBFC may take deposits from the public once it is registered.', 'Only a company whose certificate allows it may take public deposits, for a fixed time and within limits.'),
  fact('A company whose main business is lending needs registration with the Reserve Bank, unless exempt.', 'A company whose main business is lending needs no registration if it takes no deposits.', 'The duty to register follows from the business of finance, and not only from deposits.'),
  fact('A company that sells goods on credit to its own customers is not an NBFC for this reason.', 'A company that sells goods on credit to its own customers is an NBFC for this reason.', 'Its principal business is trade. Finance is only a side of it.'),
  fact('Registration with the Reserve Bank is no guarantee that an NBFC will repay.', 'Registration with the Reserve Bank means that it guarantees the deposits of an NBFC.', 'The Reserve Bank makes rules and watches. The risk stays with the lender or depositor.'),
  fact('A factoring company buys trade debts and collects them.', 'A factoring company builds and runs factories.', 'The seller of the debts gets money at once, and the factor collects from the buyers.'),
  fact('A stock broking company answers to SEBI and need not register as an NBFC as well.', 'A stock broking company must register with the Reserve Bank before it may take orders.', 'Bodies under another regulator are left out, so that two regulators do not do the same work.'),
];

type Layer = 'base' | 'middle' | 'upper' | 'none';
const layers = classifyTemplate<Layer>({
  id: 'F04.which-layer-of-nbfcs',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    base: { label: 'Base layer', means: 'The base layer holds smaller companies that take no public deposits, and some kinds of little risk whatever their size.' },
    middle: { label: 'Middle layer', means: 'The middle layer holds every deposit-taking company, larger ones without deposits, and some special kinds.' },
    upper: { label: 'Upper layer', means: 'The upper layer holds the very large companies that the Reserve Bank names.' },
    none: { label: 'Outside the layers', means: 'Only companies registered as NBFCs are placed in the layers.' },
  },
  ask: 'In which layer of the Reserve Bank’s rules for NBFCs does it belong?',
  conventions: ['Rules in force in December 2026. Without public deposits: below ₹ 1,000 crore of assets base layer, from ₹ 1,000 crore middle layer. From ₹ 1,00,000 crore: named by the Reserve Bank for the upper layer. No company here has a sister NBFC.'],
  hints: ['Ask first about public deposits and the kind of company, and only then about size.'],
  items: [
    item('A company that lends for used trucks, takes no public deposits and has assets of ₹ 420 crore', 'base', 'middle', 'No deposits, and assets below ₹ 1,000 crore.'),
    item('A lender to shopkeepers without public deposits, with assets of ₹ 90 crore', 'base', 'none', 'Being small does not take a registered company out of the rules.'),
    item('A platform for loans from person to person, which holds no loans itself', 'base', 'middle', 'Such platforms stay in the base layer.'),
    item('An account aggregator, which passes on financial data with the customer’s consent', 'base', 'none', 'It is an NBFC of a special kind, kept in the base layer.'),
    item('A company with public deposits and assets of ₹ 180 crore', 'middle', 'base', 'Public deposits alone lift it out of the base layer.'),
    item('A lender without public deposits, with assets of ₹ 6,500 crore', 'middle', 'upper', 'Its assets are above ₹ 1,000 crore, but far below the level of the upper layer.'),
    item('A housing finance company with assets of ₹ 700 crore', 'middle', 'base', 'Housing finance companies start in the middle layer whatever their size.'),
    item('A lender with 900 branches, assets of ₹ 2,40,000 crore, and a place on the Reserve Bank’s list of the year', 'upper', 'middle', 'It is very large and named by the Reserve Bank.'),
    item('A finance company with assets of ₹ 1,60,000 crore, named by the Reserve Bank because its failure would shake others', 'upper', 'middle', 'Size and weight in the system put it into the upper layer.'),
    item('A small finance bank with assets of ₹ 9,000 crore', 'none', 'middle', 'It is a bank, licensed under the Banking Regulation Act, 1949.'),
    item('A maker of furniture that lends spare cash to its suppliers, 4% of all its assets', 'none', 'base', 'Its principal business is not finance.'),
    item('A life insurance company with assets of ₹ 12,000 crore', 'none', 'upper', 'It is under the insurance regulator.'),
  ],
});

const matchKinds = matchTemplate({
  id: 'F04.match-kind-of-nbfc',
  conceptId: 'c5',
  difficulty: 'medium',
  intro: 'Match each kind of non-banking financial company (NBFC) with its main business.',
  heads: ['Kind of NBFC', 'Main business'],
  hints: ['What is the money for: homes, roads, tiny loans, unpaid bills, or shares of sister companies? Or does no money pass at all?'],
  pairs: [
    ['Investment and credit company', 'General loans, or securities held for a return'],
    ['Microfinance institution', 'Small loans without security to households with low incomes'],
    ['Factor', 'Purchase and collection of the trade debts of firms'],
    ['Core investment company', 'Shares of the companies of its own group'],
    ['Infrastructure finance company', 'Long loans for roads, ports and power plants'],
    ['Housing finance company', 'Loans to buy or to build homes'],
    ['Account aggregator', 'Passing on financial data with the consent of the customer'],
    ['Peer-to-peer platform', 'Bringing lenders and borrowers together, without lending itself'],
  ],
});

const NBFC_SCENES: Scene[] = [
  { stem: 'A company puts up a board: “Finance company, registered with the RBI. Your deposit is guaranteed by the RBI.” What is wrong?', correct: 'The Reserve Bank guarantees no such deposit', wrong: [err('Nothing, as registration is a guarantee', 'Took registration for a guarantee.', 'The Reserve Bank takes no responsibility for repayment by an NBFC.', true), err('Finance companies never have to register', 'Ruled out registration.', 'A company with finance as its main business must be registered unless it is exempt.'), err('Only SEBI may guarantee such a deposit', 'Looked for another guarantor.', 'No regulator gives such a guarantee.')], why: 'Registration means that rules apply. It is no promise that the money comes back.' },
  { stem: 'Kamala wants an account for wages: money in at any time, out by cheque or card, with insurance up to a limit. Bank or NBFC?', correct: 'A bank, as all three need a bank', wrong: [err('An NBFC, as it pays a higher rate', 'Looked at the rate alone.', 'An NBFC offers no such account.', true), err('Either, as both are under the RBI', 'Took one regulator for one set of rights.', 'Banks and NBFCs have different permissions.'), err('An NBFC, as it also has cheque books', 'Gave the NBFC what only banks have.', 'An NBFC cannot issue cheques drawn on itself.')], why: 'Deposits on demand, cheques and deposit insurance all belong to banks.' },
  { stem: 'A company holds 70% of its assets, without intangibles, in loans, but only 30% of its income comes from them. The rest comes from its hotels. Is it an NBFC by the two tests?', correct: 'No, as the test of income is not met', wrong: [err('Yes, as the test of assets is met', 'Stopped after the first test.', 'Both shares must be above 50%.', true), err('Yes, as the average of both is 50%', 'Took an average.', 'The tests stand side by side. Nothing is averaged.'), err('No, as the test of assets is not met', 'Read 70% as too little.', '70% is above 50%. The income falls short.')], why: 'Both must be more than 50%: financial assets of total assets, and financial income of gross income.' },
  { stem: 'A large bank lends to a finance company, which lends to rickshaw drivers. Why does the bank not lend to the drivers itself?', correct: 'The company knows and reaches them at less cost', wrong: [err('A bank is not allowed to lend to a driver', 'Invented a ban.', 'Banks may lend to small borrowers and are even asked to.', true), err('The company does not ask for repayment', 'Took the lender for a charity.', 'It has to repay the bank and asks for its money.'), err('The company may print money for its loans', 'Gave it the power of the central bank.', 'It lends what it has borrowed or what its owners paid in.')], why: 'Small finance companies often know one trade or place well. The bank provides cheap money, and the company the knowledge.' },
  { stem: 'An NBFC has borrowed heavily from banks and mutual funds. Rumours spread, and nobody renews its loans. Why can this hurt banks as well?', correct: 'Banks have lent to it and may lose money', wrong: [err('Banks must pay its depositors by law', 'Invented a duty.', 'Banks do not stand behind the deposits of an NBFC.', true), err('Banks must take over all of its branches', 'Invented a duty.', 'No bank is bound to do so.'), err('It cannot, as an NBFC is not a bank', 'Saw no link between the two.', 'Loans and shared borrowers link them.')], why: 'The trouble of one lender spreads through loans among financial firms. For this reason large NBFCs meet stricter rules.' },
  { stem: 'A trader sells machines and lets buyers pay in 24 parts. Its loans to buyers are 35% of its assets and bring 20% of its income. What follows?', correct: 'It is a trader, and no NBFC by the two tests', wrong: [err('It is an NBFC, as it gives credit to buyers', 'Took any credit for finance business.', 'Credit is only a side of its trade here.', true), err('It is an NBFC, as 35% and 20% make 55%', 'Added the two shares.', 'Each share is held against 50% by itself.'), err('It is a bank, as buyers pay in parts', 'Took instalments for deposits.', 'The buyers repay a debt. They do not deposit money.')], why: 'Neither share is above 50%, so finance is not the principal business.' },
  { stem: 'An NBFC with public deposits offers Peter 11% on a deposit for five years. A sound bank offers 7%. What should Peter weigh up?', correct: 'More interest, but no insurance and more risk', wrong: [err('More interest, with the same insurance', 'Took the insurance as given.', 'Deposit insurance does not reach NBFCs.', true), err('Less interest, but more insurance', 'Turned both round.', '11% is more than 7%, and the insurance is with the bank.'), err('More interest, and repayment on demand', 'Took it for a demand deposit.', 'An NBFC takes deposits only for a fixed time.')], why: 'The extra rate is pay for extra risk. A rating and the limits set by the rules help to judge it, but give no guarantee.' },
  { stem: 'A new company plans to lend only through a phone app, with no branches and no deposits. Does it need registration with the Reserve Bank?', correct: 'Yes, as lending is its principal business', wrong: [err('No, as an app is not a branch', 'Judged by the way it reaches people.', 'The business counts, and not the way it is offered.', true), err('No, as it takes no deposits', 'Tied registration to deposits.', 'NBFCs without deposits have to register as well.'), err('Yes, as every app must be registered', 'Took the technology for the reason.', 'An app that sells books needs no such registration.')], why: 'A company with lending as its main business is an NBFC, whatever tools it uses. Only listed exemptions free it from registration.' },
];

// ---------------------------------------------------------------- c6 insurers

const INSURER_FACTS: Fact[] = [
  fact('Insurance rests on many people sharing the losses of a few.', 'Insurance rests on each person saving for the own loss.', 'With large numbers the total loss of a year can be foreseen quite well, though no single loss can.'),
  fact('In life insurance the sum to be paid is known, and mostly the time is uncertain.', 'In life insurance the sum to be paid is found only after the event.', 'The policy names the sum. In general insurance the loss has to be measured.'),
  fact('Fire insurance pays for the loss, up to the sum insured.', 'Fire insurance pays the full sum insured, however small the loss.', 'General insurance mostly makes good a loss. Nobody should gain from a fire.'),
  fact('Life insurers are large buyers of long-term securities.', 'Life insurers keep nearly all of their money in overnight loans.', 'Their promises reach decades ahead, so long bonds fit.'),
  fact('An insurer can pass a part of its risk on to a reinsurer.', 'An insurer must bear every risk that it takes alone.', 'Reinsurance spreads one large loss, such as a flood, over several insurers.'),
  fact('The solvency margin asks an insurer to hold more assets than its liabilities.', 'The solvency margin is the profit that an insurer must pay out.', 'The surplus protects the policyholders if claims turn out higher than expected.'),
  fact('The Insurance Regulatory and Development Authority of India registers insurers.', 'The Reserve Bank of India registers insurers.', 'The regulator was set up under an Act of 1999 and also protects policyholders.'),
  fact('A premium is higher for those with a higher chance of loss.', 'A premium is the same for all, whatever their chance of loss.', 'If all paid alike, those with little risk would stay away.'),
  fact('Premiums come first and claims later, so insurers have money to invest.', 'Claims come first and premiums later, so insurers have no money to invest.', 'This order makes insurers important providers of funds.'),
];

const INSURER_SCENES: Scene[] = [
  { stem: 'A health insurer charges all people the same and asks no questions. After two years mostly sick people are left. What has happened?', correct: 'Good risks left, as the price was too high for them', wrong: [err('Members became careless about their health', 'Named the change of behaviour after a contract.', 'Here different people joined and left. Nobody is said to live differently.', true), err('The insurer took too few members to spread risk', 'Looked at the number alone.', 'The trouble is who stayed, and not only how many.'), err('A single large disaster hit all members', 'Named an event that is not mentioned.', 'No common disaster is described.')], why: 'If one price holds for all, it is dear for the healthy and cheap for the sick. This is called adverse selection.' },
  { stem: 'After insuring their phones in full, many people drop them more often. The insurer now asks owners to bear the first ₹ 2,000 of each loss. Why?', correct: 'Owners take more care if they share the loss', wrong: [err('It lets the insurer keep all the premiums', 'Expected no claims at all.', 'Larger losses are still paid.', true), err('It makes sure that only new phones are insured', 'Named another purpose.', 'The age of the phone has no part in it.'), err('It turns the policy into a savings plan', 'Mixed up sharing and saving.', 'Nothing is paid back to the owner at the end.')], why: 'Full cover weakens care. This is called moral hazard, and a part borne by the owner works against it.' },
  { stem: 'An insurer covers 50,000 homes, all of them in one city on a river. What is the main weakness?', correct: 'One flood could damage most homes at once', wrong: [err('50,000 homes are too few to foresee losses', 'Looked at the number alone.', 'For single fires the number is ample.', true), err('Homes cannot be insured against water', 'Invented a rule.', 'Floods can be insured.'), err('People in cities do not pay premiums', 'Judged without a basis.', 'Nothing of the kind is said.')], why: 'Pooling works when losses strike one by one. Losses that come together need other places or a reinsurer.' },
  { stem: 'A life insurer has promised payments 25 years from now. It could buy bonds of 1 year or of 25 years at the same yield. What speaks for the long bonds?', correct: 'Their income is fixed for as long as the promise', wrong: [err('Their prices never move before the end', 'Took long bonds as steady in price.', 'Prices of long bonds move more than those of short ones.', true), err('They can be paid back by the insurer at will', 'Took the holder for the borrower.', 'The insurer has bought the bonds and does not repay them.'), err('They bring a higher yield than short bonds', 'Overlooked that the yields are equal here.', 'The question says that both yield the same.')], why: 'With short bonds the insurer must buy again every year at rates nobody knows. Matching the time removes this risk.' },
  { stem: 'A shop insured for ₹ 10 lakh suffers a fire. The loss is ₹ 3 lakh, and the goods were worth ₹ 10 lakh. What does the insurer pay under a usual fire policy without a part borne by the owner?', correct: '₹ 3 lakh, the loss that was suffered', wrong: [err('₹ 10 lakh, the sum that was insured', 'Treated it like life insurance.', 'A fire policy makes good a loss and gives no gain.', true), err('₹ 7 lakh, the sum less the loss', 'Paid for what was saved.', 'The goods worth ₹ 7 lakh are still there.'), err('Nothing, as part of the goods is left', 'Expected a total loss as a condition.', 'A partial loss is covered too.')], why: 'The sum insured is a ceiling. Below it, the loss itself decides.' },
  { stem: 'In a good year an insurer has few claims and wants to pay out the whole surplus to its owners. Why may the regulator object?', correct: 'A bad year may follow, and claims must be met', wrong: [err('Insurers may never pay a dividend at all', 'Turned caution into a ban.', 'They may, as long as they stay solvent.', true), err('The surplus belongs to the Government', 'Named the wrong owner.', 'It belongs to the insurer, within the rules that protect policyholders.'), err('Few claims show that premiums were unpaid', 'Drew a conclusion without a basis.', 'Few claims mean few losses.')], why: 'Losses swing from year to year. A cushion of assets above liabilities protects those who hold policies.' },
  { stem: 'Two people of 30 want life cover of ₹ 50 lakh. One wants money only on death within 20 years. The other wants money also if alive at the end. Whose premium is higher?', correct: 'The second, as a payment is certain there', wrong: [err('The first, as death is the greater risk', 'Looked at the kind of event alone.', 'The first policy mostly ends with no payment at all.', true), err('Both pay the same, as the sum is the same', 'Looked at the sum alone.', 'The chance of having to pay differs.'), err('The first, as the cover is for 20 years', 'Overlooked that both run for the same time.', 'The time is 20 years in both cases.')], why: 'The second policy also saves up ₹ 50 lakh over 20 years. Cover and saving together cost more than cover alone.' },
  { stem: 'A person insures the house of a stranger against fire, hoping to be paid if it burns. Why will no insurer accept this?', correct: 'There is no loss to the person from the fire', wrong: [err('Houses can be insured only once in life', 'Invented a rule.', 'A house may be insured year after year.', true), err('Strangers do not pay their premiums on time', 'Looked at payment instead of interest.', 'Even with prompt payment the policy would be a bet.'), err('The regulator insures strangers’ houses itself', 'Gave the regulator a wrong task.', 'The regulator makes rules and insures nobody.')], why: 'The insured must stand to lose something. This is called insurable interest, and it separates insurance from betting.' },
];

// ---------------------------------------------------------------- c7 pensions

type Plan = 'benefit' | 'contribution' | 'payg' | 'annuity';
const plans = classifyTemplate<Plan>({
  id: 'F04.which-pension-plan',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    benefit: { label: 'Defined benefit plan', means: 'In a defined benefit plan a formula with pay and service fixes the pension, and the sponsor must find the money.' },
    contribution: { label: 'Defined contribution plan', means: 'In a defined contribution plan only the payments in are fixed, and the pension depends on what they grow to.' },
    payg: { label: 'Pay-as-you-go system', means: 'In a pay-as-you-go system those who work today pay the pensions of today, and no fund is built up.' },
    annuity: { label: 'Annuity from an insurer', means: 'An annuity is bought with a single sum or by instalments and pays an income, usually for life.' },
  },
  ask: 'Which arrangement is described?',
  hints: ['What is fixed here: the pension, the payments in, or neither? And is a fund built up?'],
  items: [
    item('A bank promises its older staff half of the last pay for life, whatever its fund earns.', 'benefit', 'contribution', 'The pension follows from the last pay.'),
    item('A firm must pay in more this year, because shares fell and the promised pensions stay the same.', 'benefit', 'contribution', 'The sponsor carries the risk of the investments.'),
    item('A company sets its yearly payment by asking an actuary what the promised pensions will cost.', 'benefit', 'contribution', 'The promise is fixed and its cost is estimated.'),
    item('Worker and employer each pay in 10% of the pay. The worker gets what the fund has grown to.', 'contribution', 'benefit', 'Only the payments in are fixed.'),
    item('Two workers paid in the same sums, but one chose safer investments and ends with a smaller fund.', 'contribution', 'benefit', 'The result depends on the investments.'),
    item('The employer’s duty ends when the month’s contribution has been paid.', 'contribution', 'benefit', 'The employer has promised no particular pension.'),
    item('Workers’ contributions of this year are paid out to pensioners in the same year.', 'payg', 'contribution', 'Money goes straight from the working to the retired.'),
    item('A country worries, because each pensioner is now paid for by two workers and no longer by five.', 'payg', 'benefit', 'Only a system without a fund depends on this number directly.'),
    item('Rosa hands over ₹ 40 lakh at 60 and receives a fixed sum every month as long as life lasts.', 'annuity', 'benefit', 'A sum is exchanged for an income for life.'),
    item('An insurer bears the risk that a buyer lives to be a hundred.', 'annuity', 'contribution', 'The insurer goes on paying for as long as the buyer lives.'),
  ],
});

const PENSION_SCENES: Scene[] = [
  { stem: 'Share prices fall by 30% in the year in which Imran retires from a defined contribution plan with everything in shares. Who bears the loss?', correct: 'Imran, whose fund is now smaller', wrong: [err('The employer, who must fill the gap', 'Applied the rule of a defined benefit plan.', 'The employer promised payments in, and no pension.', true), err('The other members of the plan', 'Shared out a loss that belongs to one account.', 'Each member has a separate account.'), err('The regulator, which allowed the shares', 'Made the regulator an insurer.', 'The regulator makes rules and pays no losses.')], why: 'In a defined contribution plan the member bears the risk of the investments. For this reason many move into bonds as they grow older.' },
  { stem: 'A company changes from a defined benefit to a defined contribution plan for new staff. What is the main gain for the company?', correct: 'It knows its cost and passes on the risk', wrong: [err('It no longer has to pay in anything', 'Took the change for an end of the duty.', 'It still pays its contributions.', true), err('It can now use the fund for its business', 'Took the fund for its own money.', 'The money belongs to the members.'), err('It has to promise a higher last pay', 'Kept the old formula.', 'The last pay no longer counts.')], why: 'The cost is a fixed share of pay. How long people live and what the fund earns are no longer its risk.' },
  { stem: 'In a pay-as-you-go system the number of pensioners doubles while the number of workers stays the same. Which of these can keep it in balance?', correct: 'Higher payments, lower pensions or later retirement', wrong: [err('Selling more of the shares that the system holds', 'Looked for a fund.', 'A pure pay-as-you-go system holds no fund.', true), err('Waiting, as contributions double by themselves', 'Expected money without payers.', 'The number of payers is unchanged.'), err('A higher return on the investments of workers', 'Mixed it up with a funded plan.', 'The payments are not invested. They go straight to pensioners.')], why: 'What comes in must equal what goes out in the same year. Only the three levers named can bring this about, unless the State adds tax money.' },
  { stem: 'At 60, Leela can take a fund of ₹ 50 lakh in cash or buy an annuity with it. Leela’s family often lives past 90. What does the annuity offer?', correct: 'An income that cannot run out before death', wrong: [err('A larger sum for the children after death', 'Expected an inheritance.', 'A plain annuity for life ends with the life.', true), err('A payment that rises with share prices', 'Expected a share in the market.', 'A plain annuity pays a fixed sum.'), err('The right to take back the cash each year', 'Took it for a deposit.', 'The price of an annuity is mostly not paid back.')], why: 'Cash may be used up at 80. The insurer pays on, as others who die early balance those who live long.' },
  { stem: 'Arun starts to save for old age at 25 and Bela at 45, each with ₹ 50,000 a year until 60, at the same return. Why will Arun’s fund be far more than twice as large?', correct: 'The early payments earn returns on returns', wrong: [err('Arun pays in more than twice as much', 'Looked only at the number of payments.', '35 payments against 15 is more than twice, but this explains only a part.', true), err('Older savers are paid a lower rate by law', 'Invented a rule.', 'The return is said to be the same.'), err('Bela must buy an annuity and Arun need not', 'Named something that comes after saving.', 'The rule for an annuity has nothing to do with the growth of the fund.')], why: 'At 8% a year ₹ 50,000 paid at 26 grows to about fourteen times as much by 60. Time does most of the work.' },
  { stem: 'A pension fund with promises 30 years ahead keeps all its money in 91-day treasury bills. What is the danger?', correct: 'Low returns may not keep up with the promises', wrong: [err('The Government may not repay the bills', 'Looked for risk of default first.', 'Bills of the Central Government are about the safest claim in rupees.', true), err('Bills cannot be sold before their due date', 'Took bills as not saleable.', 'They can be sold in the market.'), err('The bills run for longer than the promises', 'Turned the time round.', '91 days are far shorter than 30 years.')], why: 'Bills are safe for a quarter of a year. Over decades their return changes and is often low, so the fund may fall short.' },
  { stem: 'A firm keeps the pension money of its staff in its own bank account and builds a plant with it. Why is a separate trust better?', correct: 'The money is safe if the firm fails', wrong: [err('A trust always earns more than a plant', 'Expected a certain result.', 'What a trust earns depends on its investments.', true), err('A trust need not pay out any pensions', 'Mistook the purpose of the trust.', 'It exists to pay the pensions.'), err('The firm can take the money back at will', 'Gave the firm a right it should not have.', 'The trust exists so that the firm cannot do this.')], why: 'If job and savings hang on the same firm, both are lost together. A trust keeps the pension money apart from the creditors of the firm.' },
  { stem: 'A plan pays a fixed pension of ₹ 30,000 a month for life. Prices rise by 6% a year. What should a new pensioner plan for?', correct: 'In 12 years it buys only about half as much', wrong: [err('In 12 years it buys as much as today', 'Overlooked rising prices.', 'The rupees stay the same, but goods cost more.', true), err('In 12 years it buys about twice as much', 'Turned the effect round.', 'Higher prices lower what a fixed sum buys.'), err('In 12 years the pension will have doubled', 'Expected the pension to follow prices.', 'The pension is fixed.')], why: 'At 6% prices double in about 12 years, by the rule of 72. A fixed pension then buys half.' },
];

// ---------------------------------------------------------------- c8 regulators

type Watch = 'rbi' | 'sebi' | 'irdai' | 'pfrda';
const watchers = classifyTemplate<Watch>({
  id: 'F04.who-is-the-regulator',
  conceptId: 'c8',
  difficulty: 'easy',
  cats: {
    rbi: { label: 'Reserve Bank of India', means: 'The Reserve Bank regulates banks, NBFCs, payment systems and the market for money and foreign exchange.' },
    sebi: { label: 'SEBI', means: 'SEBI regulates the securities market: issuers, exchanges, brokers, mutual funds and advisers.' },
    irdai: { label: 'IRDAI', means: 'IRDAI regulates insurers, their agents and other insurance intermediaries.' },
    pfrda: { label: 'PFRDA', means: 'PFRDA regulates the National Pension System and pension schemes under its Act.' },
  },
  ask: 'Who is the main regulator here?',
  hints: ['Sort by the product: loans and payments, securities, insurance or pensions.'],
  items: [
    item('A company that lends for tractors and takes no deposits', 'rbi', 'sebi', 'It is an NBFC.'),
    item('A small finance bank in Assam', 'rbi', 'pfrda', 'Every bank is licensed by the Reserve Bank.'),
    item('A company that wants to run a payment system for card payments', 'rbi', 'sebi', 'Payment systems need its authorisation.'),
    item('A housing finance company that gives home loans', 'rbi', 'irdai', 'The Reserve Bank makes the rules for such companies as a kind of NBFC.'),
    item('A mutual fund that invests in shares', 'sebi', 'rbi', 'Mutual funds belong to the securities market.'),
    item('A broker who trades on a stock exchange for clients', 'sebi', 'rbi', 'Brokers register with SEBI.'),
    item('An agency that rates debentures', 'sebi', 'rbi', 'Credit rating agencies register with SEBI.'),
    item('A venture capital fund set up as an alternative investment fund', 'sebi', 'pfrda', 'Alternative investment funds register with SEBI.'),
    item('A company that sells cover against crop failure', 'irdai', 'rbi', 'Cover against loss is insurance.'),
    item('A web shop that compares and sells policies of many insurers', 'irdai', 'sebi', 'Those who sell insurance need permission of the insurance regulator.'),
    item('A pension fund that manages money of the National Pension System', 'pfrda', 'sebi', 'The National Pension System is under PFRDA.'),
    item('An agency that keeps the records of all subscribers of the National Pension System', 'pfrda', 'irdai', 'It is a part of the National Pension System.'),
  ],
});

const matchActs = matchTemplate({
  id: 'F04.match-regulator-and-aim',
  conceptId: 'c8',
  difficulty: 'medium',
  intro: 'Match each institution with what it is there for.',
  heads: ['Institution', 'Purpose'],
  hints: ['Who is protected or served: depositors, investors, policyholders, savers for old age, farms or homes?'],
  pairs: [
    ['Reserve Bank of India', 'Keeps prices and the banking system stable'],
    ['SEBI', 'Protects investors in securities and develops that market'],
    ['IRDAI', 'Protects policyholders and helps insurance to grow'],
    ['PFRDA', 'Guards savings for old age in the National Pension System'],
    ['Stock exchange', 'Provides a place where listed securities change hands'],
    ['Pension fund', 'Invests contributions now and serves people after they retire'],
    ['Reinsurer', 'Takes over a part of the risks that insurers have accepted'],
    ['Depository', 'Holds securities in electronic form for investors'],
  ],
});

export const wordTemplates: Template[] = [
  factTemplate({ id: 'F04.true-of-nbfcs', conceptId: 'c5', difficulty: 'easy', about: 'non-banking financial companies (NBFCs)', facts: NBFC_FACTS, hints: ['What may only banks do?'] }),
  matchArms,
  plans,
  watchers,
  tools,
  layers,
  matchKinds,
  matchActs,
  factTemplate({ id: 'F04.true-of-the-reserve-bank-at-work', conceptId: 'c3', difficulty: 'medium', about: 'the Reserve Bank and its tasks', facts: RBI_FACTS, hints: ['Who sets the target, who sets the rate, and who runs or watches what?'] }),
  statementsTemplate({ id: 'F04.three-statements-on-banks', conceptId: 'c4', difficulty: 'medium', about: 'banks and what they offer', facts: BANK_FACTS, hints: ['Think of what each product does on the first day and at the end.'] }),
  statementsTemplate({ id: 'F04.three-statements-on-insurers', conceptId: 'c6', difficulty: 'medium', about: 'insurance companies', facts: INSURER_FACTS, hints: ['Who pays, when, and for what?'] }),
  tfTemplate({ id: 'F04.tf-intermediaries', conceptId: 'c1', difficulty: 'medium', facts: BETWEEN_FACTS, hints: ['On whom does the saver have a claim?'] }),
  sceneTemplate({ id: 'F04.what-stands-between-saver-and-borrower', conceptId: 'c1', difficulty: 'complex', scenes: NEEDS, hints: ['Compare size, time and risk on both sides.'] }),
  sceneTemplate({ id: 'F04.what-follows-in-the-money-system', conceptId: 'c2', difficulty: 'complex', scenes: TOOL_SCENES, hints: ['Does the step put money into the system or take it out?'] }),
  sceneTemplate({ id: 'F04.bank-or-nbfc-in-practice', conceptId: 'c5', difficulty: 'complex', scenes: NBFC_SCENES, hints: ['What is the main business, and what may only a bank promise?'] }),
  sceneTemplate({ id: 'F04.cases-of-insurance', conceptId: 'c6', difficulty: 'complex', scenes: INSURER_SCENES, hints: ['Who joins, how do they act, and do the losses come together?'] }),
  sceneTemplate({ id: 'F04.cases-of-pensions', conceptId: 'c7', difficulty: 'complex', scenes: PENSION_SCENES, hints: ['What was promised, and by whom?'] }),
].map((t) => twoMarks(t as Template));
