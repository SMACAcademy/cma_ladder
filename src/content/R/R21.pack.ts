/** R21 Digital finance, digital money and payments: the topic pack. Rules as in force in December 2026, those on frauds as from 1 January 2027. The fee on larger UPI payments was put off without a new date, so it is only named. */
import { cappedFee, floatValue, lossCompensation, shortLoanRate } from '@/engine/markets/digitalPayments';
import { formatRupees as r } from '@/engine/math/money';
import { toDecimals } from '@/engine/math/round';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { paymentDrawing } from './R21.drawing';
import { FRAUD, FULL_WALLET, GUARANTEE_PCT, LATE, PEERS, SMALL_WALLET } from './R21.rules';

const T = 'R21';

const concepts: Concept[] = [
  { id: 'c1', title: 'What digital finance is', oneLiner: 'Financial services by phone and network: high costs to build, tiny costs to use.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Financial technology firms', oneLiner: 'Lending, payments, insurance, savings and rules, each with firms of its own.', links: ['c1', 'c6'] },
  { id: 'c3', title: 'Payment systems and who runs them', oneLiner: 'The Reserve Bank runs RTGS and NEFT, the corporation of the banks runs the mass systems.', links: ['c4'] },
  { id: 'c4', title: 'UPI and wallets', oneLiner: 'UPI moves deposits. A wallet holds money that was paid in before.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'The digital rupee', oneLiner: 'A banknote on the phone: a debt of the Reserve Bank, legal tender, no interest.', links: ['c4'] },
  { id: 'c6', title: 'Digital lending', oneLiner: 'Fast loans by app, with rules for the money, the data and the price.', links: ['c2', 'c7'] },
  { id: 'c7', title: 'Data, consent and inclusion', oneLiner: 'Data can replace papers and security, if the customer agrees and can take part.', links: ['c6', 'c8'] },
  { id: 'c8', title: 'Frauds, delays and other risks', oneLiner: 'Whose fault, how large, and how fast was it reported?', links: ['c4', 'c7'] },
];

// ---------------------------------------------------------------- the worked examples

/** Loan of ₹ 20,000 for 60 days at 2% a month, with a fee of 3%. Interest is ₹ 800 in round figures. */
export const LOAN = { received: 19_400, repaid: 20_800, days: 60 } as const;
export const LOAN_RATE = shortLoanRate(LOAN.received, LOAN.repaid, LOAN.days);
export const FLOAT = floatValue(6_00_000, 2, 10);
export const FEE = cappedFee(90_000, { from: 2_000, pct: 0.5, cap: 250 });
export const SMALL_LOSS = lossCompensation(20_000, FRAUD.sharePct, FRAUD.most);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'A buyer writes to the seller of a used bicycle: “I have sent you ₹ 4,000 by UPI. Please type your PIN to receive it.” What should the seller do?',
    hints: ['When does UPI ask for a PIN?'],
    working: 'A PIN confirms a payment out of the own account. Money comes in without it.',
    explanation: 'Refuse and report it. With the PIN the seller would pay ₹ 4,000 and not receive it.',
    choices: [
      ['Type the PIN, as the bank checks the request', 'Trusted that a request to pay is a payment.', 'The bank would carry out the order of the seller, which is a payment to the swindler.', 'key'],
      ['Type the PIN only if the name is known', 'Looked at the name.', 'Names are easy to copy. No PIN is needed to receive money.'],
      'Not type the PIN, and report the request',
      ['Send ₹ 1 first as a test', 'Looked for a cheaper risk.', 'Any PIN typed for this buyer is a payment out of the account.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Kiran moves ₹ 5,000 from a savings account into a digital rupee wallet. Who owes the money to Kiran before, and who afterwards?',
    hints: ['Compare it with drawing notes at a cash machine.'],
    working: 'Savings account = debt of the bank. Digital rupee, like a note = debt of the Reserve Bank.',
    explanation: 'First the bank, then the Reserve Bank. It is the same as drawing notes, only without paper.',
    choices: [
      ['The bank before and afterwards', 'Took the shop for the maker.', 'The bank offers the wallet, but the Reserve Bank issues the money.', 'key'],
      'First the bank, then the Reserve Bank',
      ['First the Reserve Bank, then the bank', 'Turned it round.', 'A deposit is a debt of the bank.'],
      ['Nobody, as digital money has no debtor', 'Mixed it up with a crypto coin.', 'The digital rupee is owed by the central bank.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Digital finance** means financial services that reach people through phones, cards, networks and data, with little or no paper and without a visit to a branch.',
      '',
      '**Its parts**',
      '- **Infrastructure:** networks, phones, identity by Aadhaar, and the **cloud**. A firm can rent machines (infrastructure as a service), an environment to write programs (platform as a service) or a finished program (software as a service). An **application programming interface (API)** lets the program of one firm ask that of another.',
      '- **Digital money:** deposits that move by phone, wallets, the digital rupee.',
      '- **Digital services:** payments, loans, insurance, saving.',
      '- **Digital assets:** taught in the next topic.',
      '',
      '**The digital finance cube** sorts each offer by three questions. **Which task** does it do: financing, investing, paying, insuring, advising? **Which technique** does it use: data, algorithms, networks, blockchain? **Who** offers it: a bank, an insurer, a young firm, a large technology company?',
      '',
      '**Financial technology firms (fintechs)** work in five main fields: **alternative lending, payments, insurtech, wealthtech** and **regtech**, which helps firms to follow rules. A **neo-bank** has an app but no branches. In India it works on top of a partner bank, as only the Reserve Bank grants a licence. In a **regulatory sandbox** new ideas are tried with few customers under the eyes of the regulator.',
      '',
      '**Costs.** Building the system costs a lot, one more payment almost nothing. So digital finance pays with large numbers, and only if the old way is really used less.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Payment systems in India.** They need an authorisation under the Payment and Settlement Systems Act, 2007. Since May 2025 the **Payments Regulatory Board** of the Reserve Bank oversees them.',
      '- **Run by the Reserve Bank:** **RTGS** for sums from ₹ 2 lakh, each settled at once and finally. **NEFT** for any sum, in batches every half-hour. Both run day and night.',
      '- **Run by the National Payments Corporation of India (NPCI)**, which belongs to banks: **UPI**, the instant transfer **IMPS**, the card network **RuPay**, mass payments by **NACH**, payments with Aadhaar and fingerprint by **AePS**, and the toll system **FASTag**.',
      '- **Run by authorised firms:** wallets, gift cards, and payment aggregators, which collect money for online shops.',
      '',
      '**UPI** moves a **deposit** from one bank account to another within seconds. The app gives the order and holds no money. A PIN is needed to pay and never to receive.',
      `**Wallets** hold money that was paid in before. The issuer owes it and may pay no interest. With few identity checks, a wallet holds ${r(SMALL_WALLET.balance)} at most, takes ${r(SMALL_WALLET.month)} a month and ${r(SMALL_WALLET.year)} a year, and serves for purchases only. After a full check it may hold ${r(FULL_WALLET)}, send money and use UPI.`,
      '',
      '**The digital rupee (e₹)** is a central bank digital currency. The Reserve Bank issues it and owes it, as with a note. It is legal tender, comes in the values of notes and coins, and pays no interest. It passes from wallet to wallet without bank accounts, can be paid at UPI codes, and can be **programmed**, for example for one purpose. The **retail** kind is for everybody, the **wholesale** kind for dealings between financial firms. In December 2026 both are still pilots.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: paymentDrawing,
    alt: 'With UPI, a deposit moves from the payer over Bank A and Bank B to the payee: before, Bank A owed the money, now Bank B does. With the digital rupee, the money goes straight from payer to payee, and the Reserve Bank owes it before and after.',
  },
  { type: 'check', question: lessonQs[0] as Question },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Digital lending.** An app finds the borrower and prepares the decision, a bank or finance company lends. The rules answer old tricks:',
      '- **Money** goes straight from the lender to the borrower’s account and back, never through the app firm.',
      '- **Price:** a **key fact statement** shows the annual percentage rate with all fees. The lender pays the app firm.',
      '- **Way out:** in a **cooling-off period** of at least one day the borrower may return the loan and pays only for the days used.',
      '- **Data:** only what is needed, with consent, stored in India. No look into contacts, files or call lists.',
      `- **Risk:** the app firm may guarantee losses up to ${GUARANTEE_PCT}% of the loans. A credit limit rises only at the borrower’s request.`,
      '',
      `**Lending between persons (peer to peer).** The platform is registered with the Reserve Bank and only brings people together. It may promise no return and make good no loss. Limits over all platforms: ₹ 50 lakh for a lender, ₹ 10 lakh for a borrower, ${r(PEERS.pair)} for one pair, and ${PEERS.months} months.`,
      '',
      '**Account aggregators** carry financial data from a bank to, say, a lender when the customer agrees. The consent names purpose and end. The aggregator stores nothing and may not ask for passwords. So a shop without land papers can show its income. This is **financial inclusion**. But who has no phone, no network or no practice is left out, and an algorithm can repeat old unfairness.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: three small sums',
    md: [
      `**A loan by app.** ${r(20_000)} for ${LOAN.days} days at 2% a month, with a fee of 3% taken off at the start.`,
      `- Received: 20,000 − 600 = **${r(LOAN.received)}**. Paid back: ${r(LOAN.repaid)}`,
      `- Yearly rate: (20,800 − 19,400) ÷ 19,400 × 365 ÷ 60 = **${toDecimals(LOAN_RATE, 2)}%**, and not 24%`,
      '',
      `**Earlier money.** A dealer takes ${r(6_00_000)} a day by cheque and has the money two days later. The overdraft costs 10%. With digital payments, 6,00,000 × 2 × 10% = **${r(FLOAT)}** of interest is saved each year. Money on the way is called **float**.`,
      '',
      `**A fee with a highest sum.** 0.5% on payments above ₹ 2,000, at most ₹ 250. A payment of ₹ 90,000 would cost ₹ 450, so **${r(FEE)}** is due.`,
      '',
      'Such a fee is a **merchant discount**: the shop pays it to the banks and firms behind the payment. For UPI and RuPay debit cards shops paid none in December 2026. A fee on larger UPI payments to shops had been announced, but its start was put off.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**When something goes wrong**',
      `- **Late reversal.** If an account is debited but the payee gets nothing, the money must be back after ${LATE.transferDays} day for a transfer by UPI or IMPS, and after ${LATE.merchantDays} days for a payment to a shop by UPI. For each day beyond, ₹ ${LATE.perDay} is due, without a request.`,
      '- **Two factors.** Each digital payment needs two different proofs, such as the phone and a PIN. Small payments by tapping a card are an exception. If a bank leaves the check out, it pays the loss.',
      '',
      '**Frauds on bank accounts, for payments from 1 January 2027**',
      '- **Fault of the bank:** the bank pays all, reported or not.',
      `- **Fault of a third party:** the customer pays nothing if it is reported within ${FRAUD.reportDays} days. After that, the policy of the bank decides.`,
      `- **Fault of the customer**, such as a password given away: the customer bears the loss until the report. If the loss is ${r(FRAUD.grossLimit)} or less and is reported within ${FRAUD.reportDays} days to the bank and to the cyber crime helpline 1930, a person gets ${FRAUD.sharePct}% of the net loss back, at most ${r(FRAUD.most)}, once in a lifetime. This scheme covers frauds of the year 2027 only. Net loss ${r(20_000)}: **${r(SMALL_LOSS)}**.`,
      '- **Proof** is the task of the bank. The days are calendar days.',
      '- **The older rule** still holds for payments up to 31 December 2026. There, after the fault of a third party, a report within three working days leaves nothing to pay, and one on the fourth to seventh working day a limited sum.',
      '',
      '**Other risks:** attacks that stop the service, dependence on a few cloud providers, faster runs on a bank, theft of data, and screens built to mislead (**dark patterns**).',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does the digital rupee pay no interest?** If it did, savers would move deposits to the central bank. Banks lend from deposits, so credit would become scarce.',
      '',
      '**Why may the app firm cover only a small part of the losses?** Whoever bears no loss does not look closely. The bank should examine its borrowers, and the app firm should not become a bank without a licence.',
      '',
      '**Why is a wallet with few checks kept so small?** What cannot be traced to a person is useful for hiding money. A low limit makes it useless for this.',
      '',
      '**Why did payments grow so fast in India?** One system links all banks and all apps. Each new user makes it more useful for the others. Economists call this a **network effect**.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Three sides of the digital finance cube', 'Task (paying, lending, insuring …), technique (data, algorithms …), and who offers it.', 'Payment, by phone and code, offered by a bank.', 'Thinking of payments only.'),
  card('c1', 'Three kinds of cloud service', 'Machines, an environment to write programs, or a finished program.', 'Rented servers; tools for programmers; a web program for the books.', 'Calling each rented program infrastructure.'),
  card('c2', 'Five fields of financial technology', 'Alternative lending, payments, insurtech, wealthtech, regtech.', 'A robo-adviser is wealthtech.', 'Taking regtech for the regulator itself.'),
  card('c2', 'Neo-bank', 'Banking by app without branches. In India it needs a partner with a bank licence.', 'An app with accounts kept by a cooperative bank.', 'Thinking that the app firm holds the deposits.'),
  card('c2', 'Regulatory sandbox', 'A test with few customers and relaxed rules under the eyes of the regulator.', 'Payments by voice for 5,000 users.', 'Taking it for a licence.'),
  card('c3', 'RTGS and NEFT', 'Both are run by the Reserve Bank, day and night. RTGS: from ₹ 2 lakh, one by one. NEFT: any sum, every half-hour.', '₹ 3 crore for a machine: RTGS. Rent of ₹ 18,000: NEFT.', 'Sending ₹ 40,000 by RTGS.'),
  card('c3', 'What does NPCI run?', 'UPI, IMPS, RuPay, NACH, AePS, FASTag.', 'Wages of 6,000 workers: NACH.', 'Taking it for a part of the Reserve Bank. It belongs to banks.'),
  card('c3', 'Float', 'Money that is on its way and earns nothing for the receiver.', '₹ 6 lakh a day × 2 days × 10% = ₹ 1,20,000 a year.', 'Multiplying by 365 as well.'),
  card('c4', 'UPI', 'A system that moves deposits between bank accounts at once.', 'Scanning a code for tea at ₹ 15.', 'Calling it money, or typing the PIN to receive.'),
  card('c4', 'Limits of a small wallet', '₹ 10,000 balance, ₹ 10,000 a month, ₹ 1,20,000 a year. Purchases only.', 'Balance 4,000, loaded this month 7,000: 3,000 more.', 'Looking at one limit only.'),
  card('c4', 'Wallet with full identity check', 'Up to ₹ 2,00,000. It can send money and use UPI. Still no interest.', 'Paying from a wallet at a UPI code.', 'Taking it for an insured deposit.'),
  card('c5', 'Digital rupee', 'Money of the Reserve Bank in digital form: legal tender, no interest, from wallet to wallet.', '₹ 50 passes from phone to phone.', 'Calling it a crypto coin.'),
  card('c5', 'Retail and wholesale digital rupee', 'Retail: for people and shops. Wholesale: for dealings between financial firms.', 'Settling a trade in government securities.', 'Thinking that it has replaced notes. Both kinds are pilots.'),
  card('c6', 'Way of the money in a digital loan', 'Lender to borrower and back, never through the app firm.', 'Repayment goes to the account of the bank.', 'Allowing the app firm to hold it “for an hour”.'),
  card('c6', 'Yearly rate of a short loan', '(Paid back − received) ÷ received × 365 ÷ days', '1,400 ÷ 19,400 × 365 ÷ 60 = 43.90%', 'Leaving out the fee, or taking 2% × 12.'),
  card('c6', 'Loss guarantee of the app firm', '5% of the loans given at most.', 'Loans of ₹ 200 crore: ₹ 10 crore.', 'Taking 5% of the loss.'),
  card('c6', 'Limits of lending between persons', 'Lender ₹ 50 lakh, borrower ₹ 10 lakh, one pair ₹ 50,000, 36 months.', 'A loan of ₹ 4 lakh needs at least eight lenders.', 'Counting each platform alone.'),
  card('c7', 'Account aggregator', 'Carries financial data with the customer’s consent and stores nothing.', 'A shop’s statements reach three lenders.', 'Taking it for a lender or a store of data.'),
  card('c7', 'Who is left out by digital finance?', 'People without phone, network, practice or data.', 'A village whose branch closes.', 'Counting accounts and not their use.'),
  card('c8', 'Late reversal of a UPI payment', '₹ 100 a day after one day (transfer) or five days (payment to a shop).', 'Transfer on the 3rd, back on the 9th: 5 days, ₹ 500.', 'Counting from the day of the payment.'),
  card('c8', 'Who bears a fraud?', 'Fault of the bank: the bank. Third party: the bank too, if reported within five calendar days. Own fault: the customer until the report.', 'Password given away, ₹ 18,000 lost: ₹ 15,300 from the scheme.', 'Letting the report heal a loss of ₹ 1,80,000.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A borrower needs ₹ 4,00,000 through platforms for lending between persons. How many lenders are needed at least, and what may the platform promise them?',
    conventions: ['Go by the rules in force in December 2026.'],
    hints: ['What may one person lend to the same borrower?'],
    working: '₹ 4,00,000 ÷ ₹ 50,000 = 8 lenders. The borrower stays below ₹ 10 lakh.',
    explanation: 'Eight lenders, and no promise at all. Small parts spread the risk, but it stays with those who lend.',
    choices: [
      ['Eight lenders, and the platform guarantees the principal', 'Got the number right and the promise wrong.', 'It may take over no risk.', 'key'],
      ['One lender, as ₹ 50 lakh is the limit', 'Took the limit over all loans of a lender.', 'For the same borrower it is ₹ 50,000.'],
      ['Four lenders, and the platform promises 12%', 'Took ₹ 1 lakh for a pair, and a promise that is not allowed.', 'It may promise no return.'],
      'Eight lenders, and the platform promises nothing',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A transport firm has to pay ₹ 1,80,000 for tyres by 5 p.m. A clerk wants to use RTGS. What is the problem?',
    hints: ['Is there a smallest sum?'],
    working: 'RTGS takes sums from ₹ 2,00,000. ₹ 1,80,000 is below.',
    explanation: 'The sum is too small for RTGS. IMPS sends it at once, and NEFT within the next half-hours.',
    choices: [
      ['RTGS closes at noon', 'Took old business hours.', 'It runs day and night.', 'key'],
      ['RTGS is only for payments between banks', 'Took it for a system of banks alone.', 'Customers use it for large sums as well.'],
      'The sum is below ₹ 2,00,000, the least for RTGS',
      ['RTGS can be recalled by the payer', 'Turned its main feature round.', 'Its payments are final.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'A bank’s app has cost ₹ 8 crore. Nearly all payments through it are small ones that customers used to make in cash, not at the bank’s counter. The board wonders why costs have not fallen. What is the reason?',
    hints: ['Which cost of the bank did these payments replace?'],
    working: 'Saving = payments that leave the counter × cost of a payment there. Here hardly any leave it.',
    explanation: 'The new payments replaced cash between people and not work at the counter. They cost the bank a little each and save it nothing.',
    choices: [
      'The payments did not come from its own counters',
      ['Payments by app are dearer than those at the counter', 'Took the total for the cost of one payment.', 'One payment by app costs a few rupees at most.', 'key'],
      ['The app was built too cheaply', 'Looked at the price of the app.', 'More money would not move payments away from the counter.'],
      ['Customers must have left the bank', 'Guessed without a fact.', 'The text says that they use the app.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A lender receives a year of bank statements through an account aggregator to decide on a loan. Six months later it wants to use them to offer insurance. May it?',
    hints: ['To what did the customer agree?'],
    working: 'The consent names the purpose, here the loan, and the day on which it ends.',
    explanation: 'No. A new purpose needs a new consent. This limit is what makes people willing to share data at all.',
    choices: [
      ['Yes, as the data was received lawfully', 'Took a lawful receipt for a free use.', 'The use is tied to the purpose in the consent.', 'key'],
      'No, a new purpose needs a new consent',
      ['Yes, if the aggregator agrees', 'Asked the carrier.', 'Only the customer can give the consent.'],
      ['No, as lenders may never offer insurance', 'Gave the wrong reason.', 'The question is the use of the data and not the product.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'A customer gives a one-time password to a caller and loses ₹ 40,000. It is reported to the bank and the helpline within an hour. ₹ 8,000 can be stopped and come back. What does the customer lose in the end?',
    conventions: ['Go by the rules for payments made in 2027. The customer has never used the scheme for small frauds.'],
    hints: ['Net loss, 85% of it, highest sum ₹ 25,000.'],
    working: 'Net loss 40,000 − 8,000 = 32,000. 85% = 27,200, but ₹ 25,000 at most. 32,000 − 25,000 = ₹ 7,000.',
    explanation: '₹ 7,000. The highest sum cuts the compensation. The scheme cannot be used a second time.',
    choices: [
      ['₹ 4,800', 'Overlooked the highest sum of ₹ 25,000.', '15% of ₹ 32,000 would be left only if ₹ 27,200 was paid.', 'key'],
      ['Nothing, as the report came in time', 'Took the rule for faults of third parties.', 'The customer gave the password away.'],
      ['₹ 15,000', 'Left out the ₹ 8,000 that came back.', '40,000 − 25,000 forgets them.'],
      '₹ 7,000',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: money, ways to move it, and rules'),
  cardsLevel(T, 2, 'Cards: systems, limits and rights'),
  questionLevel(T, 3, 'recognition', 'What is this, and who runs it?', 10, 0.8, { templateIds: ['R21.which-building-block-is-this', 'R21.match-fields-of-financial-technology', 'R21.who-runs-it', 'R21.which-way-to-pay-fits', 'R21.true-of-the-digital-rupee', 'R21.which-risk-shows-here'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 4, 'practice', 'First sums: float, guarantee, delay', 9, 0.7, { templateIds: ['R21.worth-of-earlier-money', 'R21.loss-that-stays-with-the-lender', 'R21.compensation-for-a-late-reversal'] }),
  questionLevel(T, 5, 'guided', 'Limits, fees and yearly rates', 8, 0.7, { templateIds: ['R21.how-much-more-may-be-loaded', 'R21.fee-with-a-highest-sum', 'R21.yearly-rate-of-a-small-app-loan'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Fields, UPI, wallets and digital money', 10, 0.7, { templateIds: ['R21.which-field-does-this-firm-work-in', 'R21.three-statements-on-upi-and-wallets', 'R21.which-kind-of-money-is-this', 'R21.payments-at-which-the-app-pays'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Lending, data and small frauds', 10, 0.7, { templateIds: ['R21.three-statements-on-digital-lending', 'R21.tf-lending-between-persons', 'R21.true-of-account-aggregators', 'R21.compensation-for-a-small-fraud'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'Digital finance', definition: 'Financial services that reach people through phones, cards, networks and data, with little paper and without a visit to a branch.' },
  { term: 'Fintech', definition: 'A firm that changes financial services with new technology, or this technology itself.' },
  { term: 'Regtech', definition: 'Technology that helps firms to follow rules, to report and to know their customers.' },
  { term: 'Neo-bank', definition: 'A provider of banking by app without branches. In India it works with a partner that has a bank licence.' },
  { term: 'Application programming interface (API)', definition: 'A fixed way in which one program asks another for data or an action.' },
  { term: 'Regulatory sandbox', definition: 'A test of new products with few customers, for a limited time and under the eyes of the regulator.' },
  { term: 'Unified Payments Interface (UPI)', definition: 'The system of the National Payments Corporation of India that moves money between bank accounts at once by phone.' },
  { term: 'Real time gross settlement (RTGS)', definition: 'The system of the Reserve Bank that settles payments from ₹ 2 lakh one by one, at once and finally.' },
  { term: 'National electronic funds transfer (NEFT)', definition: 'The system of the Reserve Bank that settles transfers of any size in batches every half-hour.' },
  { term: 'National automated clearing house (NACH)', definition: 'The mass clearing for many payments of one payer, or many collections of one receiver.' },
  { term: 'Prepaid payment instrument', definition: 'A wallet or card that holds money paid in before and is used for purchases, and with full identity checks for transfers too.' },
  { term: 'Merchant discount', definition: 'The fee that a shop pays when a customer pays by card or another digital way.' },
  { term: 'Central bank digital currency', definition: 'Money of a central bank in digital form. In India it is the digital rupee.' },
  { term: 'Lending service provider', definition: 'The firm that finds and serves borrowers for a bank or finance company, often by an app.' },
  { term: 'Key fact statement', definition: 'The short paper in which a lender shows the annual percentage rate, all fees and the main terms before the contract.' },
  { term: 'Cooling-off period', definition: 'The time, at least one day, in which a borrower may return a digital loan without a penalty.' },
  { term: 'Default loss guarantee', definition: 'The promise of a lending service provider to cover losses of the lender, up to 5% of the loans.' },
  { term: 'Account aggregator', definition: 'A registered finance company that carries financial data between firms with the consent of the customer.' },
  { term: 'Phishing', definition: 'The attempt to get passwords or PINs by false messages, calls or pages.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M17',
    unitTitle: 'Digital finance',
    title: 'Digital finance, digital money and payments',
    summary:
      'What digital finance is and what it costs, the fields of financial technology firms, the payment systems of India and who runs them, UPI, wallets and the digital rupee, digital lending and lending between persons, account aggregators, and who bears the loss of delays and frauds, with small sums on fees, float, yearly rates and compensation.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
