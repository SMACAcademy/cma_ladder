/** R21 word templates: digital finance and its parts, financial technology firms, payment systems, UPI and wallets, the digital rupee, digital lending, account aggregators, frauds. Rules as in force in December 2026, those on frauds as from 1 January 2027. */
import type { Template } from '../api';
import { FROM_2027, classifyTemplate, dated, fact, factTemplate, item, matchTemplate, scene, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact } from './R21.shared';

// ---------------------------------------------------------------- c1: digital finance and its parts

type Part = 'infra' | 'platform' | 'software' | 'api';
const parts = classifyTemplate<Part>({
  id: 'R21.which-building-block-is-this',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    infra: { label: 'Cloud: infrastructure as a service', means: 'The firm rents computers, storage and networks and runs its own programs on them.' },
    platform: { label: 'Cloud: platform as a service', means: 'The firm builds its own programs with tools and an environment that the provider keeps running.' },
    software: { label: 'Cloud: software as a service', means: 'The firm uses a finished program over the internet and pays for the use.' },
    api: { label: 'Application programming interface', means: 'It is a fixed way in which the program of one firm asks the program of another for data or an action.' },
  },
  items: [
    item('A cooperative bank rents bare computing power and storage and installs its own loan system on it.', 'infra', 'platform', 'Only the machines are rented. The programs are the bank’s own.'),
    item('An insurer rents extra servers for the last week of March and gives them back in April.', 'infra', 'software', 'It rents capacity, and not a finished program.'),
    item('Backups of a finance company lie on rented storage, which it manages itself.', 'infra', 'software', 'Storage is infrastructure.'),
    item('A young firm writes its own lending app in an environment whose databases and updates the provider looks after.', 'platform', 'infra', 'It builds the app and leaves the ground below it to the provider.'),
    item('Programmers of a broker use ready tools for tests and release on a rented system and never touch a server.', 'platform', 'software', 'They make a program with the tools. They do not use a finished one.'),
    item('A wallet firm develops new functions on a rented development environment, without caring for the operating system.', 'platform', 'infra', 'The provider keeps the environment running, and the firm writes the code.'),
    item('Three hundred clerks of a finance company open a finished customer program in the browser, for a fee per user and month.', 'software', 'platform', 'The program is ready, and nothing is built or installed.'),
    item('A small firm keeps its books in a web program that the provider updates by itself.', 'software', 'infra', 'It uses a finished program.'),
    item('A travel site shows a payment window of a bank and learns within a second whether the ticket is paid.', 'api', 'software', 'Two programs of two firms talk to each other in a fixed way.'),
    item('A budget app asks a bank’s system for the last ten entries of an account, with the consent of the customer.', 'api', 'platform', 'The app sends a request in the agreed form and gets data back.'),
    item('A shop’s billing program sends each sale to the tax portal, which returns a number at once.', 'api', 'software', 'One program calls another in a fixed form.'),
    item('A bank rents virtual machines in a data centre in Chennai and sets up its own security on them.', 'infra', 'platform', 'It gets machines and does the rest itself.'),
  ],
  ask: 'Which building block of digital finance is this?',
  hints: ['Does the firm get machines, tools, a finished program, or a way to talk to another program?'],
});

const inclusion = sceneTemplate({
  id: 'R21.what-does-digital-finance-change-here',
  conceptId: 'c7',
  difficulty: 'complex',
  hints: ['Ask who gains, at which cost, and who may be left out.'],
  scenes: [
    scene('A bank closes nine village branches, as “everyone can use the app”. Many customers there have old phones and a weak network. What should the board hear first?', 'Those who cannot use the app may lose access to their money', 'Inclusion is measured by who can use a service, and not by who could in theory. Agents with small machines, voice menus or offline payments can fill the gap.', ['That an app always costs more than nine branches', 'Named a cost that is wrong here.', 'The app is cheaper for each payment. The problem lies elsewhere.'], ['That banks may not offer apps in villages', 'Invented a rule.', 'There is no such ban.'], ['That deposits of these customers become wallet balances', 'Mixed up two kinds of money.', 'A deposit stays one, whichever way it is used.']),
    scene('A vegetable seller has no payslip and no land papers. For two years all sales came in by UPI. How can digital finance help with a loan?', 'With consent, the record of the sales shows a lender the income', 'Data can stand in for security and papers. This is how small firms without collateral get credit.', ['UPI itself lends to every seller after two years', 'Took a payment system for a lender.', 'A lender has to decide on the loan. UPI only moves money.'], ['The records are public, so any bank can look them up', 'Overlooked the consent.', 'They belong to the seller and are passed on with consent only.'], ['The seller’s sales become the security that the bank can sell', 'Took a record for an asset.', 'Past sales cannot be sold. They show the power to repay.']),
    scene('A lender decides by an algorithm. It turns out that applicants from two districts are refused far more often, with equal income. What is the danger?', 'The algorithm repeats an old unfairness and nobody notices', 'A model learns from past decisions. It must be tested for bias, and a person must be able to explain a refusal.', ['None, as a computer has no opinions', 'Trusted the machine.', 'It copies the opinions in the data.'], ['The loans become dearer for the lender, as computing costs money', 'Looked at a side issue.', 'The harm is to people who are refused without a good reason.'], ['The lender must lend to all applicants from now on', 'Went too far.', 'It may refuse, but for reasons that have to do with the risk.']),
    scene('A payment firm grows by 60% a year and makes losses. Its founder says: “Each payment costs us almost nothing, so profit will come by itself.” Which question is the best one?', 'What does a customer bring in, less the cost of winning and keeping that customer?', 'Tiny costs for a payment do not help if payments bring no income and customers are bought with cashback.', ['How many payments were made last month?', 'Took size for success.', 'With a loss on each customer, more customers mean more loss.'], ['How much did the servers cost last year?', 'Looked at a small part.', 'Winning customers and frauds usually cost far more.'], ['Why is the growth not 100%?', 'Asked for more of the same.', 'Growth alone does not turn a loss into a profit.']),
    scene('Six large banks run their systems on the cloud of the same provider. Each says that its own risk is small. What does the regulator see?', 'One failure could stop all six on the same day', 'Many eggs lie in one basket. Such a risk grows between firms and shows in no single one of them.', ['Six separate risks that cancel each other out', 'Treated linked risks as separate.', 'They have one common cause.'], ['No risk, as the cloud is outside the banks', 'Took a rented service for somebody else’s problem.', 'The banks stay answerable for what they pass on to others.'], ['A breach of the ban on cloud services for banks', 'Invented a ban.', 'Banks may use them within rules.']),
    scene('A new firm wants to test payments by voice with 5,000 users for six months, under relaxed rules and the eyes of the Reserve Bank. What is this?', 'A regulatory sandbox', 'A new idea is tried on a small scale before it gets full approval. The regulator learns as well.', ['A licence as a payments bank', 'Took a test for an approval.', 'After the test the usual rules hold.'], ['A digital currency pilot', 'Took any test for that of the digital rupee.', 'Here a way to pay is tested, and no new money.'], ['An exemption for good', 'Overlooked the time limit.', 'The relaxed rules end with the test.']),
    scene('A bank and a financial technology firm plan to work together. The bank has customers, trust and a licence, but slow programs. What is the most likely gain for both?', 'The firm’s product reaches many customers, under the licence of the bank', 'Each brings what the other lacks. The bank stays answerable to its customers and to the regulator.', ['The bank gets rid of its duties to the regulator', 'Thought that duties can be handed over.', 'They stay with the bank.'], ['The firm becomes a bank by the contract', 'Took a contract for a licence.', 'Only the Reserve Bank grants one.'], ['Both save all costs of security', 'Turned a duty into a saving.', 'A link between two systems needs more care.']),
    scene('A pensioner pays bills by an app with the help of a neighbour, who knows the PIN. What should the bank teach first?', 'Whoever knows the PIN can take the money, and the loss may stay with the pensioner', 'Digital finance needs digital knowledge. A shared PIN counts as carelessness when a fraud is examined.', ['Apps are forbidden for pensioners', 'Invented a ban.', 'The aim is a safe use and not exclusion.'], ['The neighbour becomes a joint holder of the account', 'Made a right out of a secret.', 'Knowing a PIN gives no right.'], ['The PIN should be written on the card', 'Made it worse.', 'Then a thief needs only the card.']),
  ],
});

// ---------------------------------------------------------------- c2: financial technology firms

const fields = matchTemplate({
  id: 'R21.match-fields-of-financial-technology',
  conceptId: 'c2',
  difficulty: 'easy',
  intro: 'Match each field of financial technology with what a firm in it does.',
  heads: ['Field', 'What the firm does'],
  pairs: [
    ['Alternative lending', 'Brings borrowers and lenders together online, or lends on the strength of data'],
    ['Payments', 'Lets people and shops send and receive money by phone, card or code'],
    ['Insurtech', 'Sells cover by app and sets the price from data, such as the way a car is driven'],
    ['Wealthtech', 'Manages savings by app, often with advice from an algorithm'],
    ['Regtech', 'Helps firms to follow the rules, for example by checking identities and reports'],
    ['Neo-bank', 'Offers accounts by app without branches, in India on top of a partner bank'],
    ['Payment aggregator', 'Collects payments of customers for many online shops and passes them on'],
    ['Account aggregator', 'Passes on a customer’s financial data with that customer’s consent'],
    ['Crowdfunding', 'Collects small sums from many people for one project'],
    ['Robo-adviser', 'Works out a mix of investments from the answers to some questions'],
  ],
  hints: ['Look for the word in the name: insurance, wealth, regulation.'],
});

type Field = 'lend' | 'pay' | 'insure' | 'wealth' | 'reg';
const firmsAtWork = classifyTemplate<Field>({
  id: 'R21.which-field-does-this-firm-work-in',
  conceptId: 'c2',
  difficulty: 'medium',
  cats: {
    lend: { label: 'Alternative lending', means: 'Money is lent online, between persons or on the strength of data.' },
    pay: { label: 'Payments', means: 'Money is moved from payer to payee by phone, card or code.' },
    insure: { label: 'Insurtech', means: 'Technology changes how cover is priced, sold and paid out.' },
    wealth: { label: 'Wealthtech', means: 'Technology helps people to invest and to manage savings.' },
    reg: { label: 'Regtech', means: 'Technology helps firms to follow rules and to prove it.' },
  },
  items: [
    item('A firm lends to grocers. It looks at their daily sales by code and not at land papers.', 'lend', 'pay', 'The sales are only the evidence. The business is lending.'),
    item('Shops sell on their unpaid bills through a website, and the best bidder pays them at once.', 'lend', 'pay', 'The bidders give credit until the bill is paid.'),
    item('A firm gives online shops one window in which customers can pay by card, code or bank.', 'pay', 'reg', 'It collects payments and passes them on.'),
    item('A small device on the counter says aloud how much has just arrived by code.', 'pay', 'wealth', 'It belongs to the acceptance of payments.'),
    item('Workers abroad send wages home by an app at a tenth of the usual fee.', 'pay', 'lend', 'Money is moved across a border.'),
    item('A box in the car counts hard braking. Careful drivers pay less for their cover.', 'insure', 'reg', 'Data sets the price of the cover.'),
    item('If the rain falls below a line in the weather data, farmers get money without a visit by an examiner.', 'insure', 'lend', 'The claim is settled by data. It is an insurance and no loan.'),
    item('An app buys a flight cover for ₹ 49 with one touch and pays by itself when the flight is late.', 'insure', 'pay', 'Selling and paying out are automatic, but the product is cover.'),
    item('After ten questions an algorithm proposes a mix of funds and brings it back into line every quarter.', 'wealth', 'insure', 'This is a robo-adviser.'),
    item('An app rounds up each purchase to the next ten rupees and puts the difference into a fund.', 'wealth', 'pay', 'The payment is the occasion. The service is saving.'),
    item('A program compares new customers of banks with lists of wanted persons and keeps the proof.', 'reg', 'insure', 'It helps banks with the rules on knowing their customers.'),
    item('Software reads the trades of a broker day by day and fills in the reports for the regulator.', 'reg', 'wealth', 'It serves the duty to report and not the investor.'),
  ],
  ask: 'In which field of financial technology does this firm work?',
  hints: ['What does the customer pay for in the end: credit, a payment, cover, investing, or following the rules?'],
});

// ---------------------------------------------------------------- c3: systems and who runs them

type Runner = 'rbi' | 'npci' | 'issuer' | 'nbfc';
const runners = dated(classifyTemplate<Runner>({
  id: 'R21.who-runs-it',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    rbi: { label: 'The Reserve Bank of India itself', means: 'It runs RTGS and NEFT, and it issues the digital rupee.' },
    npci: { label: 'The National Payments Corporation of India', means: 'It is owned by banks and runs UPI, IMPS, RuPay and the clearing of mass payments.' },
    issuer: { label: 'An authorised wallet or card issuer', means: 'A bank or another firm that the Reserve Bank has authorised to issue prepaid instruments.' },
    nbfc: { label: 'A finance company registered for this one task', means: 'Lending between persons and the passing on of data need such a registration.' },
  },
  items: [
    item('The system for large payments, from ₹ 2 lakh, each settled at once and one by one.', 'rbi', 'npci', 'This is RTGS, real time gross settlement.'),
    item('The transfer system that settles in batches every half-hour, day and night.', 'rbi', 'npci', 'This is NEFT, national electronic funds transfer.'),
    item('The digital form of the rupee, which counts as cash.', 'rbi', 'npci', 'Only the central bank issues legal money of this kind.'),
    item('The system in which an address such as name@bank is enough to send money by phone.', 'npci', 'rbi', 'This is UPI, unified payments interface.'),
    item('The network of the Indian debit and credit cards called RuPay.', 'npci', 'issuer', 'The banks give out the cards, and the corporation runs the network.'),
    item('The instant transfer by phone or internet banking that existed some years before UPI.', 'npci', 'rbi', 'This is IMPS, immediate payment service.'),
    item('The mass clearing by which a company pays 40,000 salaries or an electricity board collects its bills.', 'npci', 'rbi', 'This is NACH, the national automated clearing house.'),
    item('Payments at a small machine in a village shop with an Aadhaar number and a fingerprint.', 'npci', 'rbi', 'This is AePS, the Aadhaar enabled payment system.'),
    item('A wallet into which a customer loads ₹ 2,000 for small purchases.', 'issuer', 'npci', 'The balance is a debt of the wallet’s issuer.'),
    item('A gift card of ₹ 5,000 that several shops accept.', 'issuer', 'nbfc', 'It is a prepaid instrument that cannot be loaded again.'),
    item('A platform on which private persons lend to other persons.', 'nbfc', 'issuer', 'It is a finance company of the kind for lending between peers.'),
    item('A service that carries bank and insurance data to a lender when the customer agrees.', 'nbfc', 'npci', 'It is an account aggregator, a finance company of a special kind.'),
  ],
  ask: 'Who runs or issues this?',
  hints: ['Large values and legal money belong to the central bank. The mass systems of the banks belong to their joint corporation.'],
}));

const choosing = dated(sceneTemplate({
  id: 'R21.which-way-to-pay-fits',
  conceptId: 'c3',
  difficulty: 'easy',
  hints: ['Look at the size, the speed and the number of payments.'],
  scenes: [
    scene('A company must pay ₹ 3 crore for a machine this afternoon. The seller delivers once the money is finally in the account. What fits?', 'RTGS', 'It is made for large sums from ₹ 2 lakh. Each payment is settled at once and is final.', ['NACH', 'Took the system for mass payments.', 'It suits many small payments with a date.'], ['A small wallet', 'Overlooked the limit.', 'Such a wallet holds ₹ 10,000 at most.'], ['UPI', 'Overlooked the size.', 'It has limits per day far below this sum.']),
    scene('A factory pays wages to 6,000 workers on the last day of each month. What fits?', 'NACH', 'One file with all payments goes through the mass clearing.', ['RTGS', 'Took the system for single large sums.', 'A wage is mostly below its smallest sum of ₹ 2 lakh.'], ['Cheques', 'Chose the slowest way.', '6,000 cheques must be printed, signed and collected.'], ['Gift cards', 'Took a prepaid card for a wage.', 'The money cannot be taken out in cash.']),
    scene('A student buys tea for ₹ 15 at a stall with a printed code on the counter. What fits?', 'UPI', 'The code is scanned, and the money goes from account to account within seconds.', ['RTGS', 'Overlooked the smallest sum.', 'It starts at ₹ 2 lakh.'], ['NEFT', 'Overlooked the time.', 'It settles in batches every half-hour, and the stall would have to wait.'], ['A letter of credit', 'Took an instrument of foreign trade.', 'Its costs are many times the price of the tea.']),
    scene('A parent sends ₹ 40,000 from a bank’s website to a school. It is enough if the money arrives within some hours, and only account number and bank code are known. What fits?', 'NEFT', 'It needs account number and bank code, has no smallest sum and settles every half-hour.', ['RTGS', 'Overlooked the smallest sum.', 'It starts at ₹ 2 lakh.'], ['A digital rupee note by post', 'Took a digital token for paper.', 'It exists in a wallet on a phone.'], ['AePS', 'Took a service at a small machine.', 'It needs a fingerprint and an agent.']),
    scene('A farm worker without a smartphone wants to draw ₹ 1,000 in a village without a branch. An agent has a small machine. What fits?', 'AePS', 'An Aadhaar number, a fingerprint and a bank account are enough.', ['UPI by app', 'Overlooked the missing smartphone.', 'The app needs one.'], ['NACH', 'Took the mass clearing.', 'It pays out no cash.'], ['RTGS', 'Took the system for large sums.', 'It pays out no cash and starts at ₹ 2 lakh.']),
    scene('A gas company collects different sums from 50,000 households on the fifth of every month. The households have agreed. What fits?', 'NACH with mandates', 'With a standing consent, the sums are drawn from many accounts in one run.', ['50,000 calls for RTGS', 'Took the system for large sums.', 'The bills are far too small.'], ['Bearer cheques', 'Turned back to paper.', 'Someone would have to collect them from each house.'], ['One wallet for all households', 'Overlooked whose money it is.', 'Each household pays its own bill.']),
    scene('At 11 at night on a Sunday, a shopkeeper must send ₹ 60,000 to a supplier who waits for the money before the truck leaves. What fits?', 'IMPS', 'It runs day and night and credits the money at once.', ['A cheque', 'Overlooked the hour.', 'It is cleared on a working day.'], ['RTGS', 'Overlooked the smallest sum.', 'It runs at night too, but only from ₹ 2 lakh.'], ['A demand draft', 'Chose a paper from the counter.', 'No branch is open.']),
    scene('A family drives through toll gates without stopping. A sticker on the windscreen is read, and the toll is taken from a linked balance. What is this?', 'FASTag', 'It is the electronic toll collection run by the payments corporation of the banks.', ['RuPay', 'Took the card network.', 'No card is shown at the gate.'], ['NEFT', 'Took a transfer in batches.', 'The gate needs an answer within a second.'], ['UPI Autopay', 'Took a standing order.', 'It serves regular bills such as a subscription.']),
  ],
}));

// ---------------------------------------------------------------- c4: UPI and wallets

const UPI: Fact[] = [
  fact('A UPI payment moves money from one bank account to another. The app itself holds no money.', 'A UPI payment first moves money into an account of the app.', 'The app only gives the order. This is why the money goes on earning interest until it is paid.'),
  fact('The PIN is needed to pay by UPI and never to receive money.', 'The PIN is needed to receive money by UPI.', 'Whoever asks for a PIN “to send you money” is a swindler.'),
  fact('With UPI, one app can be used for accounts in several banks.', 'With UPI, each bank account needs an app of the same bank.', 'Any app can work with any bank that takes part.'),
  fact('UPI works at any hour and on holidays.', 'UPI works only during the business hours of banks.', 'The systems of the banks answer day and night.'),
  fact('The balance in a wallet is a debt of the firm that issued it.', 'The balance in a wallet is a deposit insured like a bank account.', 'Issuers that are no banks must keep the money in a separate account with a bank.'),
  fact('No interest may be paid on a wallet balance.', 'A wallet balance earns the same interest as a savings account.', 'A wallet is made for paying and not for saving.'),
  fact('A wallet with few identity checks holds ₹ 10,000 at most.', 'A wallet with few identity checks holds ₹ 2,00,000 at most.', 'The higher limit holds after a full check of identity.'),
  fact('Money cannot be sent to another person from a wallet with few identity checks.', 'A wallet with few identity checks can send money to any person.', 'It serves for purchases only. This makes it useless for hiding money.'),
  fact('A wallet with full identity checks can also be used for payments by UPI.', 'Wallets are shut out of UPI.', 'So a customer of one wallet can pay at the code of another.'),
  fact('A consumer pays no fee for a payment by UPI.', 'A consumer pays a fee of 1% for each payment by UPI.', 'The cost is borne by banks, the State and others in the system.'),
  fact('A gift card cannot be loaded again or paid out in cash.', 'A gift card can be loaded again and paid out in cash at any time.', 'It holds ₹ 10,000 at most and is used for purchases.'),
  fact('UPI is a way to move money, and not a kind of money.', 'UPI is a new kind of money issued by the Reserve Bank.', 'What moves are deposits in banks.'),
];
const upiThree = dated(statementsTemplate({ id: 'R21.three-statements-on-upi-and-wallets', conceptId: 'c4', difficulty: 'medium', about: 'UPI and wallets', facts: UPI, hints: ['Where does the money lie before and after the payment?'] }));

// ---------------------------------------------------------------- c5: digital rupee

const ERUPEE: Fact[] = [
  fact('The digital rupee is a debt of the Reserve Bank, like a banknote.', 'The digital rupee is a debt of the bank whose app is used.', 'The bank only hands it out.'),
  fact('The digital rupee is legal tender.', 'The digital rupee is a private coin without legal standing.', 'It is the rupee in another form, one to one with notes and deposits.'),
  fact('A balance in digital rupees earns no interest.', 'A balance in digital rupees earns the rate of a savings account.', 'It is meant to stand beside cash and not to draw deposits out of the banks.'),
  fact('The digital rupee can be paid at the same codes as UPI.', 'The digital rupee needs shops with codes of their own.', 'The codes work for both, so a shop need not change anything.'),
  fact('With the digital rupee, the payment is settled without passing through bank accounts.', 'With the digital rupee, each payment passes through the bank accounts of both sides.', 'It goes from wallet to wallet, like a note from hand to hand.'),
  fact('The digital rupee can be programmed, for example so that it can be spent for one purpose only.', 'The digital rupee can never be tied to a purpose.', 'A subsidy could be made payable only for seeds.'),
  fact('There is a retail digital rupee for everybody and a wholesale one for dealings between financial firms.', 'The digital rupee exists only for dealings between banks.', 'The wholesale kind settles, for example, trades in government securities.'),
  fact('In December 2026 the digital rupee is still being tested in pilots.', 'The digital rupee has replaced banknotes since 2024.', 'The retail pilot began in December 2022. Notes stay in use.'),
  fact('If the phone is lost, the digital rupees in the wallet can be recovered.', 'If the phone is lost, the digital rupees in the wallet are lost like notes.', 'The user restores the wallet on a new phone.'),
  fact('A crypto coin has no issuer who owes something, while the Reserve Bank stands behind the digital rupee.', 'The digital rupee and crypto coins have the same issuer.', 'One is money of the central bank, the other a private asset.'),
  fact('The digital rupee is issued in the same values as notes and coins.', 'The digital rupee is issued only in units of ₹ 1,00,000.', 'It is meant for daily purchases too.'),
  fact('Banks swap deposits for digital rupees at face value.', 'Banks take a discount of 2% when they swap deposits for digital rupees.', 'One rupee stays one rupee in each form.'),
];
const erupeeFacts = dated(factTemplate({ id: 'R21.true-of-the-digital-rupee', conceptId: 'c5', difficulty: 'easy', about: 'the digital rupee', facts: ERUPEE, hints: ['Think of a banknote, but on the phone.'] }));

type Money = 'erupee' | 'deposit' | 'wallet' | 'token';
const moneyKinds = dated(classifyTemplate<Money>({
  id: 'R21.which-kind-of-money-is-this',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    erupee: { label: 'Digital rupee', means: 'It is a debt of the Reserve Bank and legal tender, and it goes from wallet to wallet.' },
    deposit: { label: 'Bank deposit', means: 'It is a debt of a bank. It earns interest in a savings account and moves by UPI, card or transfer.' },
    wallet: { label: 'Balance in a prepaid wallet', means: 'It is a debt of the issuer of the wallet, paid in beforehand and without interest.' },
    token: { label: 'Private crypto asset', means: 'Nobody owes anything on it, its price moves, and it is no legal tender.' },
  },
  items: [
    item('Ravi scans a code and types the PIN, and ₹ 240 leaves a savings account.', 'deposit', 'wallet', 'UPI moves money that lies in a bank account.'),
    item('A nurse loads ₹ 1,500 from a savings account into an app of a firm that is no bank, and pays from this balance.', 'wallet', 'deposit', 'After loading, the firm owes the money to the user.'),
    item('Two friends pass ₹ 50 from phone to phone. No bank account is debited or credited, and the Reserve Bank stands behind it.', 'erupee', 'deposit', 'It works like a note that changes hands.'),
    item('If the bank fails, this money is covered by deposit insurance up to a limit.', 'deposit', 'erupee', 'The insurance is for deposits. Money of the central bank does not need it.'),
    item('It earns no interest, and its issuer cannot run out of rupees.', 'erupee', 'wallet', 'The central bank issues the rupee itself.'),
    item('The price of this unit fell by 18% against the rupee in one night.', 'token', 'erupee', 'A rupee in any lawful form stays worth a rupee.'),
    item('A State pays a school grant that can be spent only on books, and it is money of the central bank.', 'erupee', 'wallet', 'Such rules can be written into the digital rupee.'),
    item('It earns interest day by day, and the holder can draw it at a cash machine.', 'deposit', 'wallet', 'Only a deposit earns interest. A wallet balance never does.'),
    item('The issuer has to keep the customers’ money in a separate account with a bank.', 'wallet', 'deposit', 'This rule protects holders of prepaid instruments of firms that are no banks.'),
    item('New units come into being by a computer program, and no State and no firm owes anything on them.', 'token', 'wallet', 'It has a market price and no debtor.'),
    item('Two banks settle a trade in government securities at once, in money that both hold with the Reserve Bank as tokens.', 'erupee', 'token', 'This is the wholesale kind.'),
    item('A balance of ₹ 8,000 sits in a card for the canteen and for shops, bought with few identity checks.', 'wallet', 'erupee', 'It is a small prepaid instrument with a limit of ₹ 10,000.'),
  ],
  ask: 'Which kind of money, or what is taken for money, is this?',
  hints: ['Ask first: who owes the money to the holder?'],
}));

const design = dated(sceneTemplate({
  id: 'R21.what-follows-from-the-digital-rupee',
  conceptId: 'c5',
  difficulty: 'complex',
  hints: ['Who owes the money before, and who afterwards?'],
  scenes: [
    scene('Suppose the digital rupee paid 5% interest while savings accounts pay 3%. What would banks fear most?', 'That savers move deposits out of the banks', 'Banks lend from deposits. If these flow to the central bank, credit becomes scarce. So the digital rupee pays no interest.', ['That their customers would borrow more', 'Looked at the wrong side of the balance sheet.', 'The danger lies in the money that leaves.'], ['That banknotes would become worthless', 'Confused the form with the worth.', 'A note stays legal tender.'], ['That UPI would have to close', 'Took one way to pay for the enemy of the other.', 'The worry is about deposits and not about apps.']),
    scene('Customers move ₹ 1,000 crore from savings accounts into digital rupees. What happens to the balance sheets, first of all?', 'The banks owe less, and the Reserve Bank owes more', 'A deposit is a debt of the bank. A digital rupee is a debt of the central bank.', ['Nothing, as the money stays in India', 'Looked at the country and not at who owes.', 'The debtor changes.'], ['The banks owe more, as they hand out the wallets', 'Took the seller for the issuer.', 'Banks only pass the digital rupees on.'], ['The amount of money in the country doubles', 'Counted the same money twice.', 'The deposit is gone when the digital rupee is there.']),
    scene('A student asks: “I can pay by UPI already. What is new about the digital rupee?” What is the best answer?', 'UPI moves deposits between banks, while the digital rupee is itself the money', 'It is like the difference between a transfer and a banknote. No bank stands between payer and payee.', ['The digital rupee is faster', 'Named a difference that the user will not notice.', 'Both take seconds.'], ['The digital rupee earns interest', 'Turned the facts round.', 'It earns none, and a savings account does.'], ['UPI is private, while the digital rupee is public', 'Took the owner of the system for the point.', 'The point is who owes the money that is paid.']),
    scene('A ministry wants a subsidy to be spent on fertiliser only, within three months, by the right persons. Which feature of the digital rupee helps?', 'It can be programmed', 'Purpose, time and place of use can be written into the money, so misuse is hard.', ['It earns no interest', 'Named a true feature that does not help here.', 'Interest has nothing to do with the purpose.'], ['It is legal tender', 'Named a true feature that would rather hinder.', 'As legal tender it can be spent on anything unless it is programmed.'], ['It comes in the same values as notes', 'Named a true feature without use here.', 'The value of the units says nothing about the purpose.']),
    scene('Why might two banks settle a purchase of government securities in wholesale digital rupees?', 'Money and security change hands at the same moment, without a clearing house between them', 'Then neither side has to fear that the other fails in between.', ['Because the security then earns more interest', 'Looked for a gain in the coupon.', 'The coupon does not change.'], ['Because the banks can create such rupees themselves', 'Mixed up issuer and user.', 'Only the Reserve Bank creates them.'], ['Because the trade need not be reported any more', 'Took speed for secrecy.', 'The duties to report stay.']),
    scene('Critics say that cash is private, while a digital payment leaves a trace. How does this bear on the digital rupee?', 'Its design must balance privacy with the fight against crime', 'Small payments could be treated much like cash, larger ones not. This is a choice of policy and not of computing.', ['It does not matter, as digital money leaves no traces', 'Denied the problem.', 'Each digital payment is recorded somewhere.'], ['It means that the digital rupee breaks the law', 'Went too far.', 'It is issued under the Reserve Bank of India Act.'], ['It is solved by paying interest', 'Mixed two questions.', 'Interest has nothing to do with privacy.']),
    scene('A shop refuses digital rupees and says: “This is a crypto coin, its price may fall tomorrow.” What is wrong with this?', 'One digital rupee is always one rupee, as the Reserve Bank owes it', 'A crypto coin has a market price and no debtor. The digital rupee has a debtor and no price of its own.', ['Crypto coins cannot fall either', 'Made it worse.', 'Their prices swing widely.'], ['The price can fall, but the bank of the shop pays the loss', 'Accepted the wrong idea.', 'There is no price that could fall.'], ['Nothing, as both use the same network', 'Judged by the technique.', 'Who stands behind the money is what counts.']),
    scene('A remote region has long failures of the network. Which use of the digital rupee is being explored for it?', 'Payments between two devices without a network', 'An offline digital rupee could work like cash where phones have no signal.', ['Payments by cheque in digital rupees', 'Put the old and the new together.', 'A cheque is an order to a bank.'], ['Interest for villages', 'Mixed up two aims.', 'The digital rupee pays no interest.'], ['A separate currency for each State', 'Invented a plan.', 'There is one rupee.']),
  ],
}));

// ---------------------------------------------------------------- c6: digital lending

const LENDING: Fact[] = [
  fact('A digital loan has to be paid straight into the borrower’s own bank account.', 'A digital loan may be paid into an account of the app, which passes it on.', 'No account of the firm behind the app may stand in between.'),
  fact('The lender pays the firm behind the app. The borrower owes that firm no fee.', 'The firm behind the app collects its fee from the borrower.', 'So all costs of the loan show up in the lender’s yearly rate.'),
  fact('The borrower may give a digital loan back within a cooling-off period of at least one day without a penalty.', 'A digital loan cannot be given back once the money has arrived.', 'Principal and interest for the days are due, and perhaps a small fee that was named before.'),
  fact('A credit limit may be raised only when the borrower asks for it.', 'A lender may raise a credit limit by itself when the borrower pays in time.', 'Otherwise people would slide into debts that they did not want.'),
  fact('A lending app may not reach into contacts, files or call lists of the phone.', 'A lending app may read the contacts of the phone if the loan is above ₹ 10,000.', 'Some apps used such data to shame borrowers before friends and family.'),
  fact('Data of borrowers must be stored on servers in India.', 'Data of borrowers may be stored in any country.', 'What is processed abroad has to be deleted there and brought back within a day.'),
  fact('The guarantee for losses given by the firm behind the app is limited to 5% of the loans.', 'The firm behind the app may guarantee all losses of the lender.', 'The lender should feel its own bad decisions.'),
  fact('The borrower must get a key fact statement with the annual percentage rate.', 'It is enough if the borrower is told the interest for a month.', 'A monthly rate without fees makes a loan look cheap.'),
  fact('The bank or finance company stays answerable for what its lending app does.', 'For mistakes of a lending app only the firm behind the app is answerable.', 'A task can be handed over, but not the duty.'),
  fact('An app that shows offers of several lenders must show all matching ones without steering the user.', 'An app that shows offers of several lenders may hide the cheaper ones.', 'Each offer comes with lender, sum, time and yearly rate.'),
  fact('Lenders have to report their lending apps to the Reserve Bank.', 'Lending apps need not be known to the Reserve Bank.', 'So a borrower can check whether an app belongs to a real lender.'),
  fact('A platform for lending between persons may not guarantee that the money comes back.', 'A platform for lending between persons must guarantee that the money comes back.', 'The lender may lose everything and has to declare that this is understood.'),
];
const lendingThree = dated(statementsTemplate({ id: 'R21.three-statements-on-digital-lending', conceptId: 'c6', difficulty: 'medium', about: 'digital lending in India', facts: LENDING, hints: ['Think of each rule as the answer to a trick that was once played on borrowers.'] }));

type Breach = 'flow' | 'data' | 'price' | 'limit' | 'none';
const breaches = dated(classifyTemplate<Breach>({
  id: 'R21.which-rule-does-this-lending-app-break',
  conceptId: 'c6',
  difficulty: 'complex',
  conventions: ['What is not mentioned is in order.'],
  cats: {
    flow: { label: 'The money takes a forbidden way', means: 'Loan and repayments pass directly between lender and borrower, never through the firm behind the app.' },
    data: { label: 'The app takes or keeps data that it may not have', means: 'Data is taken for a need and with consent, not from contacts and files, and is stored in India.' },
    price: { label: 'The borrower is not told or not given fair terms', means: 'A key fact statement with the yearly rate, no fee to the app firm, and a cooling-off period belong to every loan.' },
    limit: { label: 'A limit in figures is exceeded', means: 'Loss guarantee of 5%; between persons ₹ 50,000 for one pair, ₹ 10 lakh for a borrower and 36 months.' },
    none: { label: 'No rule is broken', means: 'Flow of money, data, terms and limits are in order.' },
  },
  items: [
    item('The lender pays the loan to the firm behind the app, which passes it on within an hour.', 'flow', 'price', 'No account of a third party may stand between lender and borrower, not even for an hour.'),
    item('Borrowers repay to the app firm, which settles with the lender each Friday.', 'flow', 'none', 'Repayments have to go straight to the lender.'),
    item('The app asks for access to the contacts “to speed up the loan”, and the borrower agrees.', 'data', 'none', 'Contacts are closed for lending apps, with or without consent.'),
    item('The app firm keeps copies of the borrowers’ identity papers on servers abroad for five years.', 'data', 'none', 'It may keep only some basic data, and all data must be stored in India.'),
    item('The first screen says “2% a month”. The yearly rate of 41% with all fees is told only on request.', 'price', 'none', 'The annual percentage rate has to stand in the key fact statement before the contract.'),
    item('Besides the interest of the lender, the app firm draws a service fee of ₹ 499 from the borrower.', 'price', 'flow', 'The app firm is paid by the lender.'),
    item('A borrower wants to return the loan on the same day. The lender asks for the interest of all six months.', 'price', 'none', 'In the cooling-off period only the principal and the cost for the days used are due.'),
    item('The app firm promises to cover losses up to 12% of all loans given.', 'limit', 'none', 'The guarantee may not be more than 5%.'),
    item('On a platform for lending between persons, one lender gives one borrower ₹ 1,50,000.', 'limit', 'none', 'Between the same two persons ₹ 50,000 is the most, over all platforms.'),
    item('A platform arranges loans between persons that run for five years.', 'limit', 'none', '36 months is the longest time.'),
    item('The app shows five matching offers of five lenders with sum, time and yearly rate, sorted by the rate, as announced on the site.', 'none', 'price', 'All matching offers are shown, and the way of sorting is public.'),
    item('The app takes one photo with the camera to check the identity, after the borrower has agreed.', 'none', 'data', 'A single access for the check of identity is allowed with consent.'),
    item('The lender covers itself with a guarantee of the app firm of 4%, pays loans into the borrowers’ accounts, and sends the key fact statement first.', 'none', 'limit', 'The guarantee is below 5%, and money and terms are in order.'),
  ],
  ask: 'By the rules on digital lending, what is wrong here?',
  hints: ['Follow the money, then the data, then the paper, then the figures.'],
}));

const lendingTf = dated(tfTemplate({
  id: 'R21.tf-lending-between-persons',
  conceptId: 'c6',
  difficulty: 'medium',
  facts: [
    fact('A platform for lending between persons may not lend its own money.', 'A platform for lending between persons fills gaps with its own money.', 'It only brings both sides together.'),
    fact('One person may lend at most ₹ 50 lakh through all such platforms together.', 'One person may lend at most ₹ 50 lakh on each platform, without a limit for all together.', 'The limit counts over all platforms.'),
    fact('One person may borrow at most ₹ 10 lakh through all such platforms together.', 'One person may borrow without a limit, as long as many lenders share the loan.', 'The limit protects from too much debt.'),
    fact('A loan between two persons on such a platform runs for 36 months at most.', 'A loan between two persons on such a platform runs for at least 36 months.', 'It is a longest and not a shortest time.'),
    fact('Money of lenders waits in an account under a trustee and may stay there for one working day only.', 'Money of lenders may wait on the account of the platform until a borrower is found.', 'So the platform can neither use nor lose it.'),
    fact('The platform may not advertise lending as an investment that can be ended at any time.', 'The platform may promise that lenders can get their money out at any time.', 'The money is with a borrower and comes back in instalments.'),
    fact('The fee of the platform may not depend on whether the borrower repays.', 'The platform gets its fee only from loans that are repaid.', 'It is a fixed sum or a fixed share of the loan.'),
    fact('Who lends more than ₹ 10 lakh in all needs a certificate of a net worth of at least ₹ 50 lakh.', 'Who lends more than ₹ 10 lakh in all needs the consent of the borrowers’ banks.', 'Those who risk much should be able to bear a loss.'),
    fact('Only loans without security are arranged on such platforms.', 'Each loan on such platforms must be secured with gold.', 'The borrower’s promise is all there is.'),
    fact('The platform needs a registration with the Reserve Bank.', 'The platform needs a registration with the stock exchange.', 'It is a finance company of a special kind.'),
  ],
  hints: ['Who bears the risk, and how do the rules keep it small?'],
}));

// ---------------------------------------------------------------- c7: account aggregators

const DATA: Fact[] = [
  fact('An account aggregator passes on financial data only with the explicit consent of the customer.', 'An account aggregator passes on financial data whenever a lender asks for it.', 'The customer sees who asks, for what and for how long.'),
  fact('The data does not stay with the account aggregator.', 'The account aggregator builds a store of all data for later use.', 'It is a carrier and not a warehouse.'),
  fact('A consent names its purpose and the day on which it ends.', 'A consent, once given, holds for all purposes and for ever.', 'It can be taken back as well.'),
  fact('An account aggregator may not ask for passwords or PINs of the customer.', 'An account aggregator logs in with the customer’s password.', 'The banks send the data themselves, after a check of the consent.'),
  fact('An account aggregator is registered with the Reserve Bank as a finance company of a special kind.', 'An account aggregator needs no registration, as it handles no money.', 'It handles something as valuable: data.'),
  fact('The holder of an account gives consent, and the bank then sends the data.', 'The bank gives consent, and the holder is told afterwards.', 'The data is about the customer, so the customer decides.'),
  fact('With an account aggregator, a small firm can show its cash flows to several lenders without papers.', 'With an account aggregator, a small firm gets loans from the aggregator itself.', 'The aggregator lends nothing. It carries the data to those who lend.'),
  fact('Joining an account aggregator is free for the customer to choose.', 'Every holder of a bank account must join an account aggregator.', 'Without it, statements can be handed in as before.'),
  fact('More data helps a lender to judge a borrower who has no security.', 'Data is of no use to a lender unless there is security.', 'This is the link between data and inclusion.'),
  fact('The lender that receives the data may use it for the agreed purpose only.', 'The lender that receives the data may sell it to other firms.', 'Consent is given for one purpose.'),
];
const dataFacts = dated(factTemplate({ id: 'R21.true-of-account-aggregators', conceptId: 'c7', difficulty: 'medium', about: 'account aggregators', facts: DATA, hints: ['Compare it with a courier who carries a sealed letter.'] }));

// ---------------------------------------------------------------- c8: frauds

type Bears = 'bank' | 'reported' | 'scheme' | 'customer';
const frauds = dated(classifyTemplate<Bears>({
  id: 'R21.who-bears-the-loss-of-this-fraud',
  conceptId: 'c8',
  difficulty: 'complex',
  conventions: ['The customers are private persons with a bank account, and none of them has used the scheme for small frauds before.'],
  cats: {
    bank: { label: 'The bank bears all, whether or not the customer has reported', means: 'The fault lies with the bank: a weak system, a missing alert, its own staff.' },
    reported: { label: 'The customer bears nothing, because the report came in time', means: 'The fault lies with a third party, and the report came within five days, or the loss came after the report.' },
    scheme: { label: 'The customer gets a part from the scheme for small frauds', means: 'The customer was careless, but the loss is ₹ 50,000 or less and was reported within five days.' },
    customer: { label: 'The customer bears the loss, and no scheme helps', means: 'The customer was careless, and the loss is above ₹ 50,000 or the report came late.' },
  },
  items: [
    item('An employee of the bank moves ₹ 80,000 out of an account. The customer notices it after three weeks.', 'bank', 'customer', 'Fraud by its own staff is always the bank’s matter. The late report does not count here.'),
    item('The bank’s system had no second check for a payment of ₹ 35,000. The customer says so ten days later.', 'bank', 'scheme', 'Missing security is the fault of the bank, and no time limit runs.'),
    item('The bank sent no alert for a debit of ₹ 9,000, although it had the number. A thief had made the payment.', 'bank', 'reported', 'Alerts are a duty. Leaving them out counts as a fault of the bank.'),
    item('A payment firm between shop and bank was hacked. ₹ 60,000 is gone, and the customer reports it on the second day.', 'reported', 'customer', 'A third party was at fault, and the report came within five days.'),
    item('Data stolen from a telephone company leads to a debit of ₹ 14,000. The customer reports it after four days.', 'reported', 'scheme', 'The customer was not careless, so the whole sum comes back.'),
    item('A customer gave a password away and reported the first debit at noon. At 3 p.m. another ₹ 20,000 leaves the account. The question is about this second sum.', 'reported', 'scheme', 'After the report the bank must have blocked the account. Later losses are not the customer’s.'),
    item('A caller “from the bank” gets a one-time password and takes ₹ 18,000. The customer reports it to the bank and the helpline the next day.', 'scheme', 'customer', 'Careless, but small and reported in time: 85% comes back, at most ₹ 25,000.'),
    item('A customer installs an app from a link in a message and loses ₹ 42,000. Bank and helpline know of it on the same evening.', 'scheme', 'reported', 'The app was the customer’s own mistake, but the scheme helps with losses up to ₹ 50,000.'),
    item('A swindler sells “tickets” and gets the PIN of a customer. ₹ 6,000 is gone, reported on day three to bank and helpline.', 'scheme', 'reported', 'The PIN was given away, so the sum does not come back in full.'),
    item('A customer gives password and PIN to a caller and loses ₹ 1,80,000. It is reported on the same day.', 'customer', 'scheme', 'The scheme ends at a loss of ₹ 50,000.'),
    item('A customer kept the PIN in the card case. The case was stolen, and ₹ 22,000 was taken. The report came after two weeks.', 'customer', 'scheme', 'The scheme asks for a report within five days.'),
    item('A caller talks a customer out of a password and of ₹ 30,000. Ashamed, the customer tells the bank a month later.', 'customer', 'scheme', 'Small enough for the scheme, but far too late.'),
  ],
  ask: 'Who bears the loss?',
  hints: ['Whose fault was it? If it was the customer’s: how large was the loss, and when was it reported?'],
}), FROM_2027);

const risks = dated(sceneTemplate({
  id: 'R21.which-risk-shows-here',
  conceptId: 'c8',
  difficulty: 'easy',
  hints: ['Name the weak point: a person, a machine, a supplier, a rule or a law.'],
  scenes: [
    scene('A message says that the account will be blocked unless the customer opens a link and types the password. What is this?', 'Phishing', 'The swindler fishes for secrets with a false message. No bank asks for a password by message.', ['A cooling-off period', 'Took a right of borrowers for a trick.', 'It is the time to give a digital loan back.'], ['A regulatory sandbox', 'Took a test under supervision for a fraud.', 'There, new ideas are tried.'], ['A denial of service', 'Took an attack on machines.', 'It floods a server and does not ask for passwords.']),
    scene('A swindler sends a “collect request” for ₹ 5,000 and tells the seller of a sofa to type the PIN to receive the money. What is the trap?', 'A PIN is needed only to pay, so the seller would send ₹ 5,000', 'Receiving money needs no PIN and no code.', ['The sofa would have to be insured', 'Looked at the goods.', 'The trap lies in the payment.'], ['The seller would have to pay tax at once', 'Looked at the wrong danger.', 'Tax has nothing to do with the PIN.'], ['The money would come in digital rupees', 'Took one form of money for a trap.', 'No money would come at all.']),
    scene('Thousands of machines flood a bank’s server with requests, and no customer can log in for six hours. Which risk is this?', 'A cyber attack that hits the service and not the accounts', 'Money is safe, but nobody can use it. Banks need spare systems and a plan for such days.', ['A loss of interest on deposits', 'Looked at money.', 'Interest runs on.'], ['A credit risk', 'Took a failure of machines for one of borrowers.', 'No borrower has failed to pay.'], ['An exchange risk', 'Took a risk from foreign currency.', 'No foreign money is involved.']),
    scene('Within minutes, wild rumours in chat groups make customers move 15% of a bank’s deposits by phone. What does digital finance make worse here?', 'A run on the bank becomes much faster', 'In the past, queues before the branches gave a bank some days. Now money leaves by night as well.', ['The interest on loans rises by law', 'Invented a rule.', 'The bank lacks cash. No law changes the interest.'], ['The deposits turn into shares', 'Invented an effect.', 'They move to other banks.'], ['The phones of customers become unusable', 'Looked at the tool.', 'The phones work only too well.']),
    scene('An app hides the button for “no insurance” in grey letters and sets the tick for “yes” beforehand. What is this called?', 'A dark pattern', 'The design of the screen leads people to choices that they do not want. The rules for lending apps forbid it.', ['A smart contract', 'Took a word from another field.', 'It is a program that carries out an agreement.'], ['A key fact statement', 'Took the opposite.', 'It tells the borrower the costs openly.'], ['A risk-based check', 'Took a safety measure for a trick.', 'It asks more questions when a payment looks odd.']),
    scene('A bank’s app fails because a firm that runs its data centre has a fire. The bank says: “Not our fault.” What is right?', 'The bank answers to its customers for tasks that it has given to others', 'It must choose, check and replace its suppliers, and must be able to go on without them.', ['The bank is right, as a contract passes the duty on', 'Took a handed-over task for a handed-over duty.', 'The customer has a contract with the bank.'], ['The customers must claim from the data centre', 'Sent the customers to a stranger.', 'They have no contract with it.'], ['The Reserve Bank must pay', 'Took the supervisor for an insurer.', 'It sets rules and checks them.']),
    scene('A payment from an unknown phone, at 3 a.m. and from another city, is held back until the customer answers one more question. What is this?', 'A check based on the risk', 'Usual payments pass with two factors. Odd ones get a further look.', ['A breach of data protection', 'Took a safety measure for a wrong.', 'It uses facts about the payment to protect the payer.'], ['A refusal of legal tender', 'Took a delay for a refusal.', 'The payment goes through after the answer.'], ['A cyber attack', 'Took the guard for the thief.', 'The bank itself asks.']),
    scene('A payment by phone needs the phone itself, which is registered, and a PIN. Why two?', 'Whoever steals one of them still cannot pay', 'Something that the payer has and something that the payer knows are hard to steal together.', ['Two banks take part, and each needs one', 'Counted banks.', 'Both factors check the payer.'], ['One is for sums below ₹ 2 lakh and one for sums above', 'Took them for two alternatives.', 'Both are asked for in one payment.'], ['The second one saves the fee', 'Looked for a price.', 'It is there for safety.']),
  ],
}));

export const wordTemplates: Template[] = [parts, fields, firmsAtWork, runners, choosing, upiThree, erupeeFacts, moneyKinds, design, lendingThree, lendingTf, breaches, dataFacts, inclusion, risks, frauds].map((t) => twoMarks(t as Template));
