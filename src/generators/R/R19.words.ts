/** R19 word templates: requests of a customer, the side of the quotation at each step, statements, and advice on a case. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './R19.shared';

type Step = 'sb' | 'sa' | 'fb' | 'fa';
const SIDES: Record<Step, Category> = {
  sb: { label: 'The spot bid', means: 'The bank buys foreign money today.' },
  sa: { label: 'The spot ask', means: 'The bank sells foreign money today.' },
  fb: { label: 'The forward bid', means: 'The bank buys foreign money for a later day.' },
  fa: { label: 'The forward ask', means: 'The bank sells foreign money for a later day.' },
};
const STEPS: Item<Step>[] = [
  item('An exporter has sold dollars forward. On the due date the buyer has not paid, and the contract is cancelled.', 'sa', 'sb', 'The firm has sold, so it buys back. The bank sells today.'),
  item('An exporter has sold euros forward for July. In May the order is lost, and the contract is cancelled.', 'fa', 'sa', 'The firm buys the euros back for July, and the bank sells for a later day.'),
  item('An importer has bought dollars forward. On the due date the goods have not come, and the contract is cancelled.', 'sb', 'sa', 'The firm has bought, so it sells again. The bank buys today.'),
  item('An importer has bought pounds forward for August. In June the order is called off, and the contract is cancelled.', 'fb', 'sb', 'The firm sells the pounds for August, and the bank buys for a later day.'),
  item('An exporter extends a contract on the due date. At which rate is the new contract made?', 'fb', 'sa', 'The firm sells again, for a later day.'),
  item('An importer extends a contract on the due date. At which rate is the new contract made?', 'fa', 'sb', 'The firm buys again, for a later day.'),
  item('An exporter extends a contract on the due date. At which rate is the old contract closed?', 'sa', 'fa', 'The firm buys back today what it has sold.'),
  item('An importer extends a contract on the due date. At which rate is the old contract closed?', 'sb', 'fb', 'The firm sells today what it has bought.'),
  item('An exporter has no contract. The dollars arrive today and are changed at once.', 'sb', 'sa', 'The bank buys dollars today.'),
  item('An importer has no contract. It needs yen today for a bill.', 'sa', 'sb', 'The bank sells yen today.'),
  item('An exporter signs an order today and covers the dollars that it will get in five months.', 'fb', 'fa', 'The bank buys dollars for a later day.'),
  item('An importer signs an order today and covers the euros that it will owe in five months.', 'fa', 'fb', 'The bank sells euros for a later day.'),
  item('An importer has bought dollars forward but needs only three quarters of them on the due date. The rest is cancelled.', 'sb', 'sa', 'The rest is sold to the bank, which buys today.'),
  item('An exporter has forgotten its contract. Some days after the due date, the bank closes it on its own.', 'sa', 'fa', 'The bank sells the dollars to the firm on that day, as in a cancellation on the due date.'),
];
const whichSide = classifyTemplate({ id: 'R19.which-rate-of-the-bank', conceptId: 'c2', difficulty: 'easy', cats: SIDES, items: STEPS, ask: 'Which rate of the bank applies?', hints: ['Does the firm buy or sell in this step?', 'Do the sums change hands today or later?'] });

type Ask = 'early' | 'cancel' | 'extend' | 'choice' | 'plain';
const REQUESTS: Record<Ask, Category> = {
  early: { label: 'Early delivery', means: 'The contract is fulfilled before its due date.' },
  cancel: { label: 'Cancellation', means: 'The contract is closed by an opposite deal, and the difference is settled.' },
  extend: { label: 'Extension', means: 'The old contract is closed, and a new one for a later day is made.' },
  choice: { label: 'Contract with a period of choice', means: 'The firm may pick any day of an agreed period.' },
  plain: { label: 'Contract with a fixed date, fulfilled in time', means: 'Everything happens on the agreed day at the agreed rate.' },
};
const EVENTS: Item<Ask>[] = [
  item('The buyer pays in March instead of May. The exporter hands the dollars to the bank at once, under its contract for May.', 'early', 'choice', 'The contract is used before its day.'),
  item('A seller offers 2% off for payment six weeks sooner. The importer asks the bank for the euros now, under its contract.', 'early', 'extend', 'The importer wants the money before the due date.'),
  item('Freight reaches the port sooner than planned. The importer takes the pounds a month before the agreed day.', 'early', 'choice', 'The day was fixed, and the firm comes sooner.'),
  item('The buyer has gone bankrupt. The exporter will never have dollars to deliver.', 'cancel', 'extend', 'There is nothing left to be put off.'),
  item('An order for machines is called off. The importer no longer needs the francs that it has bought forward.', 'cancel', 'early', 'The need for the francs has gone.'),
  item('A seller sends goods worth less than planned. The importer needs only a part of its euros, and the rest of the contract is closed.', 'cancel', 'early', 'The rest is closed by an opposite deal.'),
  item('The buyer asks for two more months on the due date. The exporter wants to stay covered until then.', 'extend', 'cancel', 'The cover goes on, at the rates of today.'),
  item('A ship is late. The importer will need its dollars five weeks after the due date and asks for the same cover until then.', 'extend', 'choice', 'The old contract is closed, and a new one is made.'),
  item('A strike at the port delays an export. On the due date the contract is moved to the end of the next month.', 'extend', 'early', 'The firm deals later than agreed.'),
  item('An exporter knows that its buyer pays in the second half of June, but not on which day. It asks for one rate for all these days.', 'choice', 'extend', 'The freedom of choice is agreed at the start.'),
  item('An importer expects a ship in the first three weeks of April. Its contract lets it take the dollars on any of these days.', 'choice', 'early', 'No request is needed later, as the days were agreed.'),
  item('An importer has bought € 50,000 for 12 October. On 12 October it takes them and pays its bill.', 'plain', 'early', 'Nothing has to be changed.'),
  item('An exporter delivers its dollars on the agreed day. The spot rate is much better than the contract rate.', 'plain', 'cancel', 'The contract binds the firm even if the market pays more.'),
];
const request = classifyTemplate({ id: 'R19.what-happens-to-the-contract', conceptId: 'c1', difficulty: 'easy', cats: REQUESTS, items: EVENTS, ask: 'What is this?', hints: ['Is the deal done sooner, later, not at all, or as agreed?'] });

const terms = matchTemplate({
  id: 'R19.match-the-words-of-forward-contracts',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  hints: ['Begin with the one you know best. Two pairs settle most options.'],
  pairs: [
    ['Fixed date contract', 'delivery on one agreed day'],
    ['Contract with a period of choice', 'delivery on any day between two dates, as the customer likes'],
    ['Cancellation', 'closing a contract by the opposite deal, with only the difference settled'],
    ['Extension', 'closing the old contract on its due date and making a new one for a later day'],
    ['Early delivery', 'use of the contract before its due date'],
    ['Swap', 'buying and selling the same foreign money at once, for two different days'],
    ['Swap loss', 'gap between the two rates of the bank’s swap, to be borne by the customer'],
    ['Outlay of funds', 'rupees that the bank pays out today and gets back only on the due date'],
    ['Purchase contract of the bank', 'forward contract of an exporter who will deliver foreign money'],
    ['Sale contract of the bank', 'forward contract of an importer who will need foreign money'],
    ['Overdue contract', 'contract whose due date has passed without an order from the customer'],
    ['Contract rate', 'rate agreed on the day on which the forward contract was made'],
  ],
});

const EARLY: Fact[] = [
  fact('After early delivery, the bank makes a swap, because its own cover in the market still runs until the old due date.', 'After early delivery, the bank needs no swap, because its own cover in the market ends together with the contract.', 'The bank had covered itself for the old day. It must bring the foreign money from today to that day, or the other way round.'),
  fact('When an exporter delivers early, the bank sells the foreign money spot and buys it back forward.', 'When an exporter delivers early, the bank buys foreign money spot and sells it forward.', 'It gets the money too soon and has to hand it over in the market only later.'),
  fact('When an importer takes foreign money early, the bank buys it spot and sells it forward.', 'When an importer takes foreign money early, the bank sells it spot and buys it back forward.', 'The bank needs the money today, and what it had ordered in the market comes only later.'),
  fact('If the forward rate is well above the spot rate, early delivery by an exporter leads to a loss on the bank’s swap.', 'If the forward rate is well above the spot rate, early delivery by an exporter leads to a gain on the bank’s swap.', 'The bank sells at the low spot rate and buys at the high forward rate.'),
  fact('A gain on the swap after early delivery goes to the customer.', 'A gain on the swap after early delivery is kept by the bank as its fee.', 'The rules of FEDAI, the association of the dealers, let the swap difference be recovered or paid.'),
  fact('Interest is reckoned on the gap between the contract rate and the rate of the market on the day of early delivery.', 'Interest is reckoned on the whole sum in rupees that the bank pays out on the day of early delivery.', 'Most of what the bank pays comes back on the same day from the market. Only the gap stays outside until the due date.'),
  fact('A bank need not agree to early delivery.', 'A customer has a right to early delivery at any time.', 'The contract names a day. An earlier one is a favour of the bank, at the cost of the customer.'),
  fact('Early delivery comes to nearly the same sum as a spot deal today together with a cancellation of the contract.', 'Early delivery is always much cheaper than a spot deal today together with a cancellation of the contract.', 'Both ways use the spot rate of today, the forward rate for the time that is left, and the contract rate. Only interest on the outlay makes a difference.'),
  fact('With early delivery, the customer deals at the contract rate, and swap and interest are settled on top.', 'With early delivery, the customer deals at the spot rate of today, and the contract rate no longer counts.', 'The contract is fulfilled, only sooner. What the change of date costs the bank is put on the bill.'),
  fact('If the contract rate of an exporter is below the spot rate of today, early delivery gives the bank more rupees than it pays out.', 'If the contract rate of an exporter is below the spot rate of today, early delivery makes the bank lay out rupees.', 'The bank pays the low contract rate and sells at the higher spot rate. Interest on this sum goes to the customer.'),
];
const trueOfEarly = factTemplate({ id: 'R19.true-of-early-delivery', conceptId: 'c6', difficulty: 'medium', about: 'early delivery under a forward contract', facts: EARLY, hints: ['Put yourself in the place of the bank: what does it have today, and what did it promise the market?'] });

const CLOSE: Fact[] = [
  fact('A contract is cancelled by a deal in the opposite direction for the same due date.', 'A contract is cancelled by a deal in the same direction for the same due date.', 'Only an opposite deal takes the foreign money out of the books.'),
  fact('A customer who cancels a contract in time may gain by it.', 'A customer who cancels a contract always has to pay a loss.', 'It depends on whether the rate has moved for or against the contract since it was made.'),
  fact('If a customer gives no order, the bank closes the contract within a few working days after the due date.', 'If a customer gives no order, the contract goes on until the customer comes.', 'Under the rules of FEDAI in force in December 2026, the bank does so within three working days after the due date.'),
  fact('When the bank closes an overdue contract on its own, a loss is charged to the customer, and a gain is as a rule not paid out.', 'When the bank closes an overdue contract on its own, a loss is charged to the customer, and a gain is paid out in full.', 'Whoever stays silent shall not be better off than those who keep to the date.'),
  fact('An extension on the due date closes the old contract at the spot rate of that day.', 'An extension on the due date leaves the old contract open and changes only its date.', 'The old contract is closed, its difference is settled, and a new one is made at a new rate.'),
  fact('After an extension, the new contract runs at the forward rate of the day of the extension.', 'After an extension, the new contract runs at the rate of the old one.', 'A new day needs a new rate. Otherwise losses could be hidden and carried on.'),
  fact('An importer who extends a contract after the foreign currency has fallen must pay rupees on the due date.', 'An importer who extends a contract after the foreign currency has fallen gets rupees on the due date.', 'It had bought at a higher rate and sells back at the lower spot rate.'),
  fact('An exporter who extends a contract after the foreign currency has fallen gets rupees on the due date.', 'An exporter who extends a contract after the foreign currency has fallen must pay rupees on the due date.', 'It had sold at a higher rate and buys back at the lower spot rate.'),
  fact('If a contract covers a sale that is only expected, a gain on it is paid out when the money of this sale comes in.', 'If a contract covers a sale that is only expected, a gain on it is paid out on the day on which the contract is closed.', 'This is a rule of the Reserve Bank, as at December 2026. For a sale that is agreed, the gain is paid when the contract is closed in time.'),
  fact('A contract with the rupee that has been cancelled may not be booked again, but a rollover on the due date is allowed.', 'A contract with the rupee may be cancelled and booked again at will, but a rollover on the due date is forbidden.', 'The Reserve Bank ordered this on 10 October 2026. In a rollover, the old contract is closed and the new one made in one step.'),
  fact('Before the due date, a cancellation is reckoned at the forward rate for the time that is left.', 'Before the due date, a cancellation is reckoned at the spot rate of the day of the request.', 'The opposite deal has to fall due on the same day as the contract, so that both cancel out.'),
  fact('For a contract with a period of choice, the bank gives an exporter the lowest bid of the period.', 'For a contract with a period of choice, the bank gives an exporter the average bid of the period.', 'The customer picks the day, so the bank guards itself against the worst one.'),
];
const threeOnClosing = statementsTemplate({ id: 'R19.three-statements-on-closing-a-contract', conceptId: 'c8', difficulty: 'medium', about: 'closing and extending forward contracts', facts: CLOSE, hints: ['Think of each request as a new deal at the rates of that day.'] });
const tfClosing = tfTemplate({ id: 'R19.tf-cancelled-overdue-extended', conceptId: 'c4', difficulty: 'medium', facts: CLOSE, hints: ['Which deal does the bank make on that day, and at whose cost?'] });

const ADVICE: Scene[] = [
  {
    stem: 'An exporter sold US $ 2,00,000 forward for today. The buyer will pay in six weeks and is known as reliable. The dollar has risen since the contract was made. The firm still wants to know today how many rupees it will get. What should it ask the bank for?',
    correct: 'An extension by six weeks. It costs cash today and brings a better new rate',
    wrong: [
      err('An extension by six weeks. The old rate then simply holds on, with no cash today', 'Overlooked that the old contract is closed.', 'The old contract is settled at the spot rate of today, and the new one has a new rate.', true),
      err('A cancellation today, with a new contract when the buyer has paid at last', 'Left the dollars open.', 'For six weeks the rate could fall. And since October 2026 a cancelled contract may not be booked again.'),
      err('Nothing at all, as the bank will wait for the dollars of a reliable buyer', 'Trusted in silence.', 'The bank closes an overdue contract on its own after a few working days, at the cost of the firm.'),
    ],
    why: 'The firm had sold at a low rate and has to buy back at today’s high spot rate. In return the new forward rate is higher. In sum it stays covered near its old rate.',
  },
  {
    stem: 'An importer bought euros forward for the end of May. In April the seller goes bankrupt, and no goods will ever come. The euro has risen a lot since the contract was made. What is the best step?',
    correct: 'Cancel now, take the gain, and look for another seller',
    wrong: [
      err('Wait for the due date, take the euros, and keep them for later needs', 'Built a position without a deal behind it.', 'The contract was made for a bill that no longer exists. Holding the euros is a bet on the rate.', true),
      err('Stay silent, so that the bank closes the contract and pays the gain', 'Waited for the bank to act.', 'If the bank closes an overdue contract, a gain is as a rule not passed on.'),
      err('Extend the contract by a year, in the hope of a further rise', 'Kept a bet alive.', 'Without a bill there is nothing to cover.'),
    ],
    why: 'When the need has gone, the cover has to go as well. A cancellation before the due date uses the forward bid for the time that is left.',
  },
  {
    stem: 'A buyer wants to pay an exporter two months early. The firm has a contract with its bank for the old date. It has no loans and holds rupees on deposit at 6% a year. The dollar stands at a forward premium of 9% a year. What fits best, if the dollars may lie on the firm’s dollar account until the due date?',
    correct: 'Keep the dollars and deliver on the due date, as the swap costs more than 6%',
    wrong: [
      err('Deliver today, as money that comes sooner is always worth more', 'Left out the price of the hurry.', 'The swap costs about 9% a year, and the deposit brings only 6%.', true),
      err('Sell the dollars spot today, and leave the contract to the bank', 'Used the dollars twice.', 'The contract still waits for dollars. If none come, it is closed at the cost of the firm.'),
      err('Refuse the money, as the contract does not allow an earlier payment', 'Mixed up two contracts.', 'The contract with the bank says nothing about when the buyer may pay.'),
    ],
    why: 'Early delivery gives up the forward premium. This pays only if rupees of today bring more than the premium, for instance by paying back a dear loan.',
  },
  {
    stem: 'An importer knows that a ship from Chile will arrive between 5 and 25 September. The bill has to be paid on the day of arrival. Which contract should it ask for today?',
    correct: 'One with a free choice of the day from 5 to 25 September',
    wrong: [
      err('One for 5 September, with an extension if the ship should be late', 'Planned for a change that can be avoided.', 'Every extension closes one contract and opens another one, with cash, spread and charges.', true),
      err('One for 25 September, with early delivery if the ship should be early', 'Relied on the favour of the bank.', 'The bank may refuse early delivery, and it charges swap and interest.'),
      err('None before the ship arrives, as the day of payment is not known', 'Left the sum open.', 'The sum is fixed. Until September the dollar may rise a lot.'),
    ],
    why: 'The rate for the period is that of its worst day for the bank. This small price is known at once, while later changes are not.',
  },
  {
    stem: 'A cashier finds an old note: a forward sale of £ 40,000 fell due yesterday. The pounds have not come. Since the contract was made the pound has fallen, so a cancellation would bring a gain. What is the most urgent step?',
    correct: 'Call the bank today, explain the delay, and ask what it can still do',
    wrong: [
      err('Wait until the bank writes, as the gain belongs to the firm in any case', 'Took the gain for certain.', 'After the due date the firm is as a rule not entitled to it. Each day adds to the cost.', true),
      err('Buy pounds in the market today and deliver them as if nothing had happened', 'Thought that the old contract still holds.', 'The date has passed. The bank need not take the pounds at the contract rate.'),
      err('Make a second forward sale, so that the average rate gets better', 'Added a second open position.', 'There are no pounds for the first contract either.'),
    ],
    why: 'Orders have to reach the bank on or before the due date. After it, the bank closes the contract within a few working days. It may pass a gain on if the reason lay beyond the control of the firm.',
  },
  {
    stem: 'A bank offers an exporter early delivery and shows this bill: “Swap loss ₹ 48,000. Interest on outlay: none, but ₹ 6,000 in your favour.” The firm asks how interest can be in its favour. What is the right answer?',
    correct: 'The contract rate lies below today’s spot rate, so the bank has money in hand',
    wrong: [
      err('The contract rate lies above today’s spot rate, so the bank has money in hand', 'Turned the comparison round.', 'Then the bank would pay more than it gets today, and would charge interest.', true),
      err('The forward rate lies below today’s spot rate, so the swap brings interest', 'Mixed up swap and outlay.', 'The swap has cost ₹ 48,000 here. Interest hangs on the contract rate.'),
      err('The firm delivers sooner than agreed, and the bank thanks it with interest', 'Took it for a bonus.', 'Interest can go either way. It depends on the rates.'),
    ],
    why: 'The bank pays the contract rate and sells at the spot rate. If it gets more than it pays, it has the difference until the due date and allows interest on it.',
  },
  {
    stem: 'An owner says: “My contract to buy dollars is at ₹ 95. Today, on the due date, the dollar costs ₹ 92. I will let the contract lapse and buy in the market.” What does the owner overlook?',
    correct: 'The contract binds. Closing it costs the difference, so nothing is saved',
    wrong: [
      err('Nothing. A firm that has bought forward may choose the better rate', 'Took the contract for an option.', 'Only an option leaves this choice, and it costs a premium.', true),
      err('The bank must first agree, and it will do so, as it keeps its margin', 'Expected the bank to bear the loss.', 'The bank had covered itself in the market, and somebody has to bear the ₹ 3.'),
      err('The market rate is meant for new customers, so the owner cannot use it', 'Made up a rule.', 'Anyone with a bill may buy at the spot rate. But the old contract stays.'),
    ],
    why: 'The firm would buy at ₹ 92 and pay about ₹ 3 per dollar to close the contract. In sum it ends near ₹ 95 again.',
  },
  {
    stem: 'An importer extends a contract for the third time, as its plant is still not ready. Each time it has had to pay a difference in cash. The treasurer says: “The bank is robbing us.” The dollar has fallen all along. What is the fair view?',
    correct: 'Each payment is matched by a lower new rate, so the cost comes only from the time',
    wrong: [
      err('Each payment is a pure loss, since the firm still has to buy all the dollars', 'Overlooked the new rate.', 'The dollars will cost less under each new contract, by about the same sum.', true),
      err('Each payment is a fee of the bank, and a better bank would not ask for it', 'Took the difference for a fee.', 'It is the gap between the contract rate and the market, and every bank must charge it.'),
      err('Each payment comes back on the last due date, since the bank only holds it', 'Took it for a deposit.', 'It is gone. What comes in return is the lower rate.'),
    ],
    why: 'An extension keeps the old cover in place: old difference plus new rate stay near the old rate. The strain is on the cash of today, and it should be planned for.',
  },
  {
    stem: 'A firm has sold € 1,50,000 forward for 30 June. On 30 June, € 1,20,000 comes in, and the buyer promises the rest for 31 July. Which orders should the bank get on 30 June?',
    correct: 'Deliver € 1,20,000 under the contract, and extend € 30,000 to 31 July',
    wrong: [
      err('Extend the whole contract to 31 July, and keep the € 1,20,000 until then', 'Put off a part that can be fulfilled.', 'The euros are there. Extending them leads to a settlement in cash and to a month without the rupees.', true),
      err('Deliver € 1,20,000 under the contract, and say nothing about the rest', 'Left a part without an order.', 'The bank would close the rest on its own after a few working days, and a gain would be lost.'),
      err('Cancel the whole contract, and sell the € 1,20,000 at the spot rate', 'Closed more than needed.', 'This pays the spread twice, and the rest is left open until 31 July.'),
    ],
    why: 'Each part of the sum gets the order that fits it. Use, extension and cancellation may be combined.',
  },
  {
    stem: 'On the due date, an importer lacks the rupees to take the dollars that it has bought forward. The dollar stands far above the contract rate, and the seller agrees to wait for one month. What should the firm do?',
    correct: 'Extend by a month. The gain of today makes up for the dearer new rate',
    wrong: [
      err('Let the contract lapse, and buy at the spot rate when the rupees are there', 'Gave a gain away.', 'If the bank closes the contract on its own, the gain is as a rule lost, and the dollars are open for a month.', true),
      err('Extend by a month, and set cash aside for the loss of today', 'Turned the direction round.', 'The firm had bought low and sells at today’s high rate. It gets rupees.'),
      err('Borrow the dollars from the seller, and leave the contract with the bank open', 'Mixed up two debts.', 'The contract must be settled today in one way or the other.'),
    ],
    why: 'The old contract is closed with a gain in cash. The new one is dearer, and both together stay near the old rate plus the cost of a month.',
  },
  {
    stem: 'A company compares two ways of using dollars that came in three months early: early delivery under its contract, or a spot sale today together with a cancellation of the contract. The bank uses the same rates for both and shows interest on its outlay as a line of its own. What will the company find?',
    correct: 'Both come to the same sum, apart from this interest',
    wrong: [
      err('The spot sale is better by the whole difference between spot and contract rate', 'Forgot the cancellation.', 'This difference is settled when the contract is closed.', true),
      err('Early delivery is better, since the contract rate is kept in full', 'Forgot the swap.', 'The swap takes just as much away as the cancellation would.'),
      err('No comparison can be made, since the two ways use different currencies', 'Looked at the form.', 'Both end in rupees of today.'),
    ],
    why: 'For an exporter: contract rate − (forward ask − spot bid) is the same as spot bid + (contract rate − forward ask).',
  },
  {
    stem: 'A treasurer wants to write a rule for the staff about forward contracts. Four drafts are on the table. Which one protects the firm best?',
    correct: 'A list of due dates, and an order to the bank for each some days before',
    wrong: [
      err('A list of due dates, and a call to the bank within a week after each', 'Allowed for a delay that costs money.', 'Orders have to come on or before the due date. A few working days later the bank closes the contract.', true),
      err('No list, as the bank reminds its customers and waits for their answer', 'Left the duty to the bank.', 'A bank may remind its customers, but the contract does not wait for them.'),
      err('An extension of each contract by default, so that nothing falls due unseen', 'Made cost a habit.', 'Each extension leads to cash, spread and charges, and needs a bill that is still open.'),
    ],
    why: 'Most of the cost of overdue contracts comes from silence. An order in time keeps every choice open: delivery, cancellation or extension.',
  },
];
const advice = sceneTemplate({ id: 'R19.advice-to-the-customer', conceptId: 'c8', difficulty: 'complex', scenes: ADVICE, hints: ['Is there still a deal behind the contract, and when does the money come?'] });

export const wordTemplates: Template[] = [request, terms, whichSide, trueOfEarly, threeOnClosing, tfClosing, advice].map((t) => twoMarks(t as Template));
