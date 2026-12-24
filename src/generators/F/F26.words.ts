/** F26 word templates: motives for holding cash, float, what the two models assume, and what to do with too much or too little. */
import type { Template } from '../api';
import { cat, classifyTemplate, fact, factTemplate, item, scene, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './F23.shared';

type Motive = 'trans' | 'care' | 'spec' | 'comp';
const motives = classifyTemplate<Motive>({
  id: 'F26.which-motive',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    trans: cat('Transaction motive', 'This is cash for payments that are known and expected.'),
    care: cat('Precautionary motive', 'This is cash for needs that may or may not arise.'),
    spec: cat('Speculative motive', 'This is cash kept ready for a chance of gain.'),
    comp: cat('Compensation motive', 'This is cash that a bank requires for its services or loans.'),
  },
  ask: 'For which motive is this cash held?',
  hints: ['Is the payment expected, feared, hoped for, or asked for by the bank?'],
  items: [
    item('A mill keeps enough in the bank on the 28th to pay wages on the 1st.', 'trans', 'care', 'Wages are a regular payment, known in advance.'),
    item('A wholesaler holds cash for the bills of suppliers that fall due next week.', 'trans', 'spec', 'The bills are known, and so are their dates.'),
    item('A school sets money aside each month for the electricity bill.', 'trans', 'comp', 'The bill comes every month.'),
    item('A company builds up cash for the tax instalment due in three weeks.', 'trans', 'care', 'The tax is a payment with a fixed date.'),
    item('A fishing firm keeps extra cash in case a storm damages its boats.', 'care', 'trans', 'The storm may not come, but the firm wants to be ready.'),
    item('An exporter holds two weeks of costs in cash, as buyers abroad sometimes pay late.', 'care', 'spec', 'The cash is a cushion against late payment.'),
    item('A hospital keeps a reserve so that a strike at the bank would not stop its purchases.', 'care', 'comp', 'It is held against an event that may never happen.'),
    item('A jeweller keeps ₹ 40 lakh free to buy gold if its price drops suddenly.', 'spec', 'care', 'The aim is a gain from a low price.'),
    item('A builder holds cash to snap up a plot that a neighbour may have to sell cheaply.', 'spec', 'trans', 'It waits for a bargain, not for a bill.'),
    item('A trader keeps funds ready to buy up the stock of rivals who close down.', 'spec', 'care', 'The trader hopes to profit from a chance.'),
    item('A company leaves ₹ 5 lakh in its current account because the loan agreement asks for it.', 'comp', 'care', 'The bank requires the balance as part of the price of the loan.'),
    item('A bank clears cheques without a charge as long as the balance does not fall below ₹ 2 lakh.', 'comp', 'trans', 'The balance pays the bank for its service.'),
  ],
});

const CASH: Fact[] = [
  fact('Cash in a current account usually earns little or nothing.', 'Cash in a current account usually earns more than other assets.', 'That is why more cash than is needed has a cost.'),
  fact('A business that makes a profit can still run out of cash.', 'A business that makes a profit is safe from running out of cash.', 'Profit may be tied up in stock and debtors, or spent on machines.'),
  fact('Spare cash for a few weeks is best kept where it can be turned back into cash quickly.', 'Spare cash for a few weeks is best kept where it earns most, however long it is locked up.', 'Safety and quick access come before a high yield.'),
  fact('Depositing cheques on the day they arrive shortens the collection float.', 'Depositing cheques on the day they arrive lengthens the collection float.', 'The bank can start to collect them sooner.'),
  fact('Payment float is money still at the bank for cheques that have been given out.', 'Payment float is money taken from the bank before any cheque is given out.', 'The bank pays when the cheque reaches it, some days later.'),
  fact('Instant electronic payment has made the float from cheques much smaller.', 'Instant electronic payment has made the float from cheques much larger.', 'Money moves at once, so little is on its way at any time.'),
  fact('A cash budget shows when a shortage or a surplus is likely.', 'A cash budget shows how much profit is likely.', 'It sets expected receipts against expected payments, period by period.'),
  fact('Depreciation is left out of a cash budget.', 'Depreciation is a payment in a cash budget.', 'No money goes out when an asset wears away.'),
  fact('Paying suppliers on the last day of the agreed period keeps cash in use for longer.', 'Paying suppliers on the first day of the agreed period keeps cash in use for longer.', 'The company has the money until it pays.'),
  fact('A bank limit agreed in advance can take the place of part of the cash kept for emergencies.', 'A bank limit agreed in advance makes it necessary to keep more cash for emergencies.', 'The company can draw on it when it needs money.'),
  fact('Drawing cheques against money that is still on its way can end in cheques that bounce.', 'Drawing cheques against money that is still on its way is free of any risk.', 'If the money is late, the bank may refuse to pay.'),
];

const MODELS: Fact[] = [
  fact('Baumol’s model takes the use of cash to be even and known.', 'Baumol’s model takes the use of cash to be random from day to day.', 'It borrows the economic order quantity, which also rests on an even rate of use.'),
  fact('The Miller-Orr model allows cash to move up and down at random.', 'The Miller-Orr model takes cash to fall at an even rate.', 'It sets limits within which the balance may wander.'),
  fact('In Baumol’s model, a higher rate of interest leads to smaller lots.', 'In Baumol’s model, a higher rate of interest leads to larger lots.', 'Idle cash costs more, so less of it should be held.'),
  fact('In Baumol’s model, a higher cost of each sale leads to larger lots.', 'In Baumol’s model, a higher cost of each sale leads to smaller lots.', 'Fewer and larger sales save on that cost.'),
  fact('At the economic lot, the yearly cost of sales equals the interest given up.', 'At the economic lot, the yearly cost of sales is twice the interest given up.', 'If one were larger, a change of the lot would bring the total down.'),
  fact('In the Miller-Orr model, more uncertain cash flows push the two limits further apart.', 'In the Miller-Orr model, more uncertain cash flows bring the two limits closer together.', 'A wider band avoids buying and selling at every swing.'),
  fact('In the Miller-Orr model, the lower limit is set by management.', 'In the Miller-Orr model, the lower limit is worked out from the rate of interest.', 'It depends on how much risk of shortage the managers accept.'),
  fact('The Miller-Orr return point is nearer to the lower limit than to the upper one.', 'The Miller-Orr return point lies half way between the two limits.', 'It is one third of the way up, as idle cash costs interest.'),
  fact('Twice the yearly need of cash raises the Baumol lot by less than twice.', 'Twice the yearly need of cash raises the Baumol lot to exactly twice.', 'The lot grows with the square root of the need, that is, by about 41%.'),
  fact('Both models leave out cash receipts and payments that can be planned day by day.', 'Both models start from a list of the receipts and payments planned for each day.', 'They work with an average rate of use, or with the spread of daily changes.'),
];

const CHOICES: Scene[] = [
  scene('A company has ₹ 60 lakh that it will need in 45 days to pay tax. Where should the money go in the meantime?', 'Short government bills that mature in time', [
    ['Shares of a company whose price has been rising', 'Went for the hope of gain.', 'The price may fall just before the tax is due.'],
    ['A new machine that will last ten years', 'Tied up money that is needed soon.', 'The tax has to be paid in 45 days.'],
    ['A five-year deposit with a higher rate', 'Chose the highest rate.', 'Breaking the deposit after 45 days would cost interest or a penalty.'],
  ], 'Money with a known date needs safety and the right maturity. Yield comes third.'),
  scene('A cash budget shows a shortage of ₹ 8 lakh in July and a surplus of ₹ 15 lakh in September. What is the best response in April?', 'Arrange a short bank limit for July and August', [
    ['Issue new equity shares to cover July', 'Used permanent money for a short need.', 'The need is over in September, but the shares stay.'],
    ['Wait until July, and then ask the bank', 'Gave away the use of a budget.', 'A bank lends more willingly, and at better terms, to those who plan.'],
    ['Cancel all purchases of material in July', 'Cured the shortage by stopping the business.', 'Sales in the later months depend on the material.'],
  ], 'The budget shows the size and the length of the gap three months ahead. A short need calls for a short source.'),
  scene('A company’s cash balance has been twice what it needs for a year. What does this cost it, though no bill for it ever comes?', 'The return that the money could have earned', [
    ['The profit tax on the balance in the bank', 'Invented a tax.', 'Tax falls on income, not on a bank balance.'],
    ['The depreciation of the money in the account', 'Applied depreciation to cash.', 'Rising prices can eat into its value, but that is not depreciation.'],
    ['The salary of the cashier who looks after it', 'Looked for a cost in the accounts.', 'The cashier would be paid with a smaller balance too.'],
  ], 'Idle cash has an opportunity cost. It could repay loans, earn interest or be used in the business.'),
  scene('A retailer with 40 shops lets each shop keep its takings until Friday. What would help its cash most?', 'Having each shop bank its takings daily', [
    ['Having each shop hold a larger cash float', 'Turned the wrong way.', 'More cash would then lie idle in the shops.'],
    ['Paying all suppliers on the day of delivery', 'Sped up payments, not receipts.', 'Cash would leave sooner than it has to.'],
    ['Counting the takings twice before Friday', 'Improved control but not speed.', 'The money would still lie in the shops all week.'],
  ], 'Money in 40 tills earns nothing. Banked daily, it lowers the overdraft several days sooner.'),
  scene('Why might a firm with a very uncertain cash flow prefer the Miller-Orr model to Baumol’s?', 'It allows for swings that nobody can foresee', [
    ['It needs no estimate of any cost at all', 'Expected a model without data.', 'It needs the cost of a transaction, a rate, and the spread of daily flows.'],
    ['It keeps the cash balance the same each day', 'Took limits for a fixed level.', 'The balance moves freely between the limits.'],
    ['It has no lower limit, so no cash is idle', 'Left out a part of the model.', 'It has a lower limit, which the managers choose.'],
  ], 'Baumol’s model assumes a steady fall in cash. With random swings, a band with a floor and a ceiling fits better.'),
  scene('In a month of tight cash, which of these steps would do the least harm to the business?', 'Putting off the purchase of a new office car', [
    ['Paying the wages of the workers ten days late', 'Chose a step that hurts trust.', 'Late wages harm morale and may break the law.'],
    ['Putting off the tax payment that falls due', 'Chose a step that brings interest and penalty.', 'Tax has a fixed date.'],
    ['Stopping the purchase of material in full use', 'Chose a step that stops the works.', 'Without material there are no sales next month.'],
  ], 'Payments that can wait without cost go first. Wages, taxes and key supplies come before them.'),
  scene('A dealer writes cheques for ₹ 6 lakh today with ₹ 2 lakh in the bank. The dealer hopes that customers’ cheques paid in yesterday will clear before suppliers bank theirs. What is this called, and what is its danger?', 'Playing the float, and a cheque may bounce', [
    ['Factoring, and the factor may ask for recourse', 'Mixed it up with the sale of debts.', 'No debts have been sold here.'],
    ['Hedging, and the rate of exchange may move', 'Mixed it up with cover against a risk.', 'The dealer is adding a risk, not covering one.'],
    ['Overtrading, and the profits may fall next year', 'Named a wider trouble.', 'Nothing is said about sales growing too fast.'],
  ], 'The dealer uses money that is still on its way. Clearing is quick now, so the time gained is short and the risk is real.'),
  scene('Which feature matters most in a security bought to hold cash for emergencies?', 'It can be sold at once at a steady price', [
    ['It has the highest yield in the market', 'Put yield first.', 'A high yield usually comes with risk or a long wait.'],
    ['It gives a vote at the yearly meeting', 'Chose a feature of shares.', 'Control over another company is of no use here.'],
    ['It matures after ten years or later', 'Took a long life for safety.', 'The price of a long security can move a good deal before it matures.'],
  ], 'An emergency gives no notice. The holding has to become cash quickly and without loss.'),
];

export const wordTemplates: Template[] = [
  ...[
    motives,
    factTemplate({ id: 'F26.true-managing-cash', conceptId: 'c1', difficulty: 'easy', about: 'managing cash', facts: CASH, hints: ['Where is the money now, and what could it be doing?'] }),
    statementsTemplate({ id: 'F26.three-statements-models', conceptId: 'c4', difficulty: 'complex', about: 'models for cash', facts: MODELS, hints: ['What does each model assume about the movement of cash?'] }),
    sceneTemplate({ id: 'F26.short-or-spare', conceptId: 'c6', difficulty: 'medium', scenes: CHOICES, hints: ['When is the money needed, and how sure is that?'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'F26.tf-cash', conceptId: 'c2', difficulty: 'easy', facts: CASH, hints: ['Where is the money now, and what could it be doing?'] }),
];
