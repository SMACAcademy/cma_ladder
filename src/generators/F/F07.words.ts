/** F07 word templates: settlement, demat, depositories, inside information and credit ratings. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './finance.shared';

// ---------------------------------------------------------------- c1, c2 settlement

const CLEARING_FACTS: Fact[] = [
  fact('The clearing corporation stands between buyer and seller of each trade on the exchange.', 'Buyer and seller on the exchange must know and trust each other.', 'It becomes the buyer to every seller and the seller to every buyer.'),
  fact('If a seller fails to deliver, the buyer is still protected by the clearing corporation.', 'If a seller fails to deliver, the buyer has to sue the seller.', 'The missing shares are bought at an auction, or the buyer is paid out in money.'),
  fact('Margins are collected from both sides before or just after a trade.', 'Margins are collected only after somebody has failed to pay.', 'A margin is a safeguard. It has to be there before anything goes wrong.'),
  fact('Netting lowers the number of payments and deliveries.', 'Netting raises the number of payments and deliveries.', 'What a broker has to give and to get in one share is set off.'),
  fact('In rolling settlement the trades of each day are settled apart from those of the next day.', 'In rolling settlement all trades of a month are settled on the last day.', 'Each trading day has its own day of settlement.'),
  fact('A shorter settlement cycle leaves less time for one side to fail.', 'A shorter settlement cycle leaves more time for one side to fail.', 'Between trade and settlement the price moves, and one side may go broke.'),
  fact('The clearing corporation takes over the risk that one side fails, and guards itself by margins and a fund.', 'The clearing corporation takes over the risk that the price of a share falls.', 'It guarantees that trades are settled. What a share is worth remains the risk of its owner.'),
  fact('With T+1, shares bought on Tuesday reach the buyer on Wednesday, if both are working days.', 'With T+1, shares bought on Tuesday reach the buyer on Thursday, if all are working days.', 'T is the day of the trade, and one working day is added.'),
];

const DELAY_SCENES: Scene[] = [
  { stem: 'Meera sells 200 shares on Monday but holds only 150 of them in the demat account. What happens in the usual course?', correct: 'The missing 50 are bought at an auction', wrong: [err('The buyer has to wait until Meera finds 50', 'Left the buyer without protection.', 'The clearing corporation sees to the delivery.', true), err('The whole sale of 200 shares is cancelled', 'Undid a trade that stands.', 'The 150 shares are delivered, and only the rest is missing.'), err('The company issues 50 new shares to Meera', 'Brought in the company.', 'It has no part in trades between holders.')], why: 'The clearing corporation gets the shares elsewhere, and Meera bears the cost. The buyer is not harmed.' },
  { stem: 'A buyer on the exchange never learns who sold the shares. Why is this no danger?', correct: 'The clearing corporation answers for the trade', wrong: [err('Every seller has been checked by the buyer', 'Overlooked that they never meet.', 'The buyer does not even know the name.', true), err('SEBI pays if one of the two sides fails', 'Took the regulator for an insurer.', 'SEBI makes rules and does not settle trades.'), err('The company must take back its own shares', 'Brought in the company.', 'The company is no party to the trade.')], why: 'It steps in as the other side to both of them and holds margins for the case that one fails.' },
  { stem: 'An exchange moves from T+2 to T+1. Which effect follows for a seller?', correct: 'The money comes one working day earlier', wrong: [err('The price of the shares rises by one day’s gain', 'Tied the price to the calendar.', 'The cycle decides when money moves, and not the price.', true), err('The shares may be delivered one day later', 'Turned the effect round.', 'They have to be there one day earlier.'), err('The brokerage falls to one half of the old', 'Mixed up time and fees.', 'Brokers set their fees apart from the cycle.')], why: 'Both sides get what they are owed sooner, and both must also have shares and money ready sooner.' },
  { stem: 'Trades of Thursday are settled on Friday. On Friday morning the price has fallen by 8%. A buyer from Thursday would like to pay the lower price. Is this possible?', correct: 'No, the price of the trade stands', wrong: [err('Yes, as settlement is only on Friday', 'Took settlement for the time of the bargain.', 'The bargain was struck on Thursday.', true), err('Yes, if the seller has not delivered', 'Made the price depend on delivery.', 'Delivery carries out a price already agreed.'), err('No, the buyer must pay 8% more than agreed', 'Turned the fall into a charge.', 'The buyer pays exactly the price of Thursday.')], why: 'On settlement day the trade is only carried out. So the buyer bears a fall after the trade, and has the gain from a rise.' },
  { stem: 'A broker’s clients buy 900 and sell 900 shares of one company on the same day. What has the broker to deliver to the clearing corporation in this share?', correct: 'No shares, but perhaps a sum of money', wrong: [err('900 shares, and it gets 900 others back', 'Left out the netting.', 'Equal numbers are set off.', true), err('1,800 shares, as each trade is separate', 'Added both sides.', 'Purchases and sales go in opposite directions.'), err('Nothing at all, neither shares nor money', 'Overlooked the prices.', 'If the clients bought at higher prices than they sold, a difference is due.')], why: 'The shares cancel out. The prices of the trades were mostly not the same, so a difference in money may remain.' },
  { stem: 'Why must a buyer put up a margin when the price will be paid tomorrow in any case?', correct: 'The buyer might fail if the price drops', wrong: [err('The margin is the fee of the exchange', 'Took a safeguard for a charge.', 'It counts towards the price or is given back.', true), err('The seller wants the money today', 'Gave the margin to the seller.', 'The clearing corporation holds it.'), err('The margin fixes the price of the share', 'Tied it to the price.', 'Orders fix the price.')], why: 'After a sharp fall a buyer might rather walk away. The margin covers the difference in such a case.' },
  { stem: 'Some shares may also be traded in an optional cycle with settlement on the same day, T+0. Which buyer gains nothing from it?', correct: 'One who will hold for ten years', wrong: [err('One who wants to sell the shares tomorrow', 'Overlooked that delivery comes first.', 'With T+0 the shares are there on the same evening.', true), err('One who fears that a seller might fail', 'Overlooked the shorter risk.', 'The time in which someone can fail is shorter.'), err('One who must vote on a date set for today', 'Overlooked that ownership counts.', 'Only with the shares in the account does a buyer appear as holder.')], why: 'For ten years it makes no odds whether the shares come today or tomorrow. T+0 helps those who need shares or money at once.' },
  { stem: 'An exchange trades shares, and its clearing corporation settles them. Why are these two tasks often given to separate companies?', correct: 'Trouble in one should not harm the other', wrong: [err('An exchange may not know any prices', 'Invented a ban.', 'Prices are formed on the exchange.', true), err('A clearing corporation must earn no fee', 'Invented a rule on fees.', 'It charges its members.'), err('Shares would otherwise be taxed twice', 'Tied it to tax.', 'Tax does not depend on this division.')], why: 'The clearing corporation carries the risk of all trades. Its money and its margins should be kept apart from other business.' },
];

// ---------------------------------------------------------------- c3 demat

const DEMAT_FACTS: Fact[] = [
  fact('In demat form, shares exist as entries in an account.', 'In demat form, shares are kept as paper in a bank locker.', 'The certificate is given up and cancelled, and the holding is recorded electronically.'),
  fact('Demat shares cannot be torn, lost in the post or forged like paper.', 'Demat shares carry a higher danger of forged certificates.', 'There are no certificates that could be forged.'),
  fact('A holder in demat form gets dividends like any other holder.', 'A holder in demat form gives up the right to dividends.', 'Only the form has changed, and not the rights.'),
  fact('Each security has a number of its own, called ISIN.', 'Each demat account has a number of its own, called ISIN.', 'The ISIN names a security, such as the equity shares of one company. An account has a client number.'),
  fact('A demat account may hold shares, bonds and units of funds together.', 'A demat account may hold equity shares only.', 'Many kinds of securities can be held in electronic form.'),
  fact('Demat turns paper into entries, and remat turns entries back into paper.', 'Remat turns paper into entries, and demat turns entries back into paper.', '“De-material” means that the material form is taken away.'),
  fact('As a rule, shares of a listed company can be transferred only in demat form.', 'As a rule, shares of a listed company can be transferred only on paper.', 'Companies and registrars may no longer carry out ordinary transfers of paper certificates.'),
  fact('To demat paper shares, a holder hands the certificates and a request form to a depository participant.', 'To demat paper shares, a holder hands the certificates to the stock exchange.', 'The participant passes the request on to the company or its registrar.'),
  fact('For demat, the names on the certificate and on the account must agree.', 'For demat, the certificate may be in the name of any person.', 'The change of form must not be used to move shares to somebody else.'),
];

type Step = 'holder' | 'dp' | 'depository' | 'registrar';
const steps = classifyTemplate<Step>({
  id: 'F07.who-does-this-step',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    holder: { label: 'The holder of the shares', means: 'The holder asks for things, signs them and owns the shares.' },
    dp: { label: 'The depository participant', means: 'A participant deals with holders on behalf of a depository, like a branch.' },
    depository: { label: 'The depository', means: 'A depository keeps the central records of holdings in electronic form.' },
    registrar: { label: 'The company or its registrar', means: 'The company, or a registrar for it, checks certificates against its own register.' },
  },
  ask: 'Who does this?',
  hints: ['Who has the paper, who has contact with the customer, who has the central records, and who knows the register?'],
  items: [
    item('Fills in the request form and gives up the certificates.', 'holder', 'dp', 'The request has to come from the owner.'),
    item('Signs the instruction to move 100 shares to another account.', 'holder', 'dp', 'Nobody may move shares without word from the owner.'),
    item('Votes at the general meeting and receives the dividend.', 'holder', 'depository', 'The rights belong to the beneficial owner.'),
    item('Opens the demat account and checks the identity of the customer.', 'dp', 'depository', 'Contact with customers is the task of the participant.'),
    item('Defaces the certificates, sends them on with the request and keeps the customer informed.', 'dp', 'registrar', 'It takes in the papers from the holder.'),
    item('Sends the customer statements of holding. It is often a bank or a broker.', 'dp', 'depository', 'Banks and brokers act as participants.'),
    item('Keeps the electronic records in which every holding of every participant appears.', 'depository', 'dp', 'The central system belongs to it.'),
    item('Stands in the register of the company as registered owner of all demat shares.', 'depository', 'holder', 'The registered owner is the depository. The beneficial owner is the holder.'),
    item('Is NSDL or CDSL.', 'depository', 'registrar', 'These are the two in India in December 2026.'),
    item('Compares the certificates with the list of members and confirms or turns down the request.', 'registrar', 'depository', 'Only it can tell whether a certificate is genuine.'),
    item('Cancels the certificates after it has confirmed the request.', 'registrar', 'dp', 'The paper loses its force where it was issued.'),
    item('Asks for a list of beneficial owners, so that dividends can be paid.', 'registrar', 'holder', 'The company pays, and it needs the names.'),
  ],
});

// ---------------------------------------------------------------- c4 parties

const matchParties = matchTemplate({
  id: 'F07.match-party-and-role',
  conceptId: 'c4',
  difficulty: 'easy',
  intro: 'Match each party in the trading and holding of shares with its role.',
  heads: ['Party', 'Role'],
  hints: ['Who brings orders together? Who settles? Who holds the records? Who has contact with the customer?'],
  pairs: [
    ['Stock exchange', 'Brings orders to buy and to sell together'],
    ['Stockbroker', 'Places the orders of clients on the exchange'],
    ['Clearing corporation', 'Stands between both sides and settles the trades'],
    ['Depository', 'Keeps securities in electronic records'],
    ['Depository participant', 'Opens accounts and serves holders as an agent'],
    ['Beneficial owner', 'Has the votes, the dividends and the risk'],
    ['Registrar and transfer agent', 'Keeps the register of members for the company'],
    ['Custodian', 'Looks after securities of large investors for a fee'],
  ],
});

const OWNER_SCENES: Scene[] = [
  { stem: 'The register of a company names a depository as owner of 80 lakh shares. Who may vote on them?', correct: 'The persons who own them beneficially', wrong: [err('The depository, as registered owner', 'Took the name in the register for the right.', 'The depository is registered only so that transfers are simple.', true), err('The participants, as they hold accounts', 'Gave the right to an agent.', 'Participants only serve the holders.'), err('Nobody, as the shares have no paper', 'Tied votes to certificates.', 'The form of a share does not touch its rights.')], why: 'The depository is registered owner for the sake of transfer alone. Votes, dividends and risks belong to the beneficial owners.' },
  { stem: 'A broker that also runs a demat service becomes insolvent. A client holds 500 shares in a demat account through this broker. What becomes of the shares?', correct: 'They remain the property of the client', wrong: [err('They are sold for the broker’s creditors', 'Took them for assets of the broker.', 'The broker as participant never owned them.', true), err('They fall back to the company', 'Gave them to the issuer.', 'The company sold them once and has no claim.'), err('They are lost, as no paper exists', 'Took paper for the only proof.', 'The record at the depository proves the holding.')], why: 'The holding is recorded with the depository in the name of the client. The account can be moved to another participant.' },
  { stem: 'A new shareholder compares a demat account with a bank account. In which point does the comparison fail?', correct: 'The bank owns the money and owes a debt', wrong: [err('Both accounts show entries and no notes', 'Named a likeness.', 'In both, what counts is the entry.', true), err('Both allow transfers to other accounts', 'Named a likeness.', 'Money and shares can both be moved this way.'), err('Both are opened with proof of identity', 'Named a likeness.', 'Both ask for it.')], why: 'A depositor is a creditor of the bank. Shares in a demat account belong to the holder and are not used by the depository.' },
  { stem: 'Rohan has shares with two participants: with a bank and with a broker. Both are linked to different depositories. Can shares be moved from one account to the other?', correct: 'Yes, by an instruction between depositories', wrong: [err('No, they must be sold and bought again', 'Expected a wall between them.', 'The depositories are linked with each other.', true), err('No, only one account is allowed for each person', 'Invented a limit.', 'A person may have more than one demat account.'), err('Yes, but only through paper certificates', 'Went back to paper.', 'The entries can be moved directly.')], why: 'The same share can be held with either depository. The holder signs an instruction, and the entry moves.' },
  { stem: 'Shares bought through a broker have been paid for in full. Where should they be after settlement?', correct: 'In the demat account of the buyer', wrong: [err('In the own account of the broker', 'Left them with the agent.', 'Shares left there could be misused.', true), err('In the vault of the stock exchange', 'Gave them to the market place.', 'An exchange keeps no shares.'), err('In the register under the broker’s name', 'Made the broker the owner.', 'The broker only acted for the buyer.')], why: 'What is paid for belongs in the buyer’s own account. The statement of the depository shows whether it is there.' },
  { stem: 'A person pledges demat shares for a bank loan. What changes in the account?', correct: 'The shares stay there but are marked', wrong: [err('The shares move to the bank for good', 'Took a pledge for a sale.', 'The bank gets them only if the loan is not repaid.', true), err('The shares are turned back into paper', 'Expected a certificate as security.', 'The pledge is recorded electronically.'), err('Nothing, as a pledge cannot be recorded', 'Overlooked the record.', 'The depository notes the pledge, so that the shares cannot be sold.')], why: 'The owner keeps the shares, but cannot sell them until the bank gives up its right.' },
  { stem: 'A company wants to pay a dividend. Many of its shares are in demat form and change hands daily. How does it know whom to pay?', correct: 'It takes the list for a set record date', wrong: [err('It pays each holder for the days of holding', 'Shared out the dividend by time.', 'The dividend goes in full to the holder on the set day.', true), err('It pays the depository, which keeps the money', 'Took the depository for the one entitled.', 'It has no right to dividends.'), err('It pays the brokers in proportion to trade', 'Tied dividends to trading.', 'What counts is holding, and not trading.')], why: 'The depositories supply the names of the beneficial owners on that day. Whoever stands on the list is paid.' },
  { stem: 'An heir finds share certificates of a listed company from 1985 in the name of a grandparent, and wants to sell the shares. What comes first?', correct: 'Claim them, and get them in demat form', wrong: [err('Hand the certificates to any buyer', 'Used the old way.', 'Transfers of listed shares on paper are no longer carried out.', true), err('Nothing, as old certificates have lapsed', 'Thought that shares expire.', 'Ownership does not end with the paper form.'), err('Ask the exchange to print new ones', 'Went to the wrong place.', 'The company and its registrar deal with this.')], why: 'After the right to inherit has been proved to the registrar, the shares are credited to a demat account. Only then can they be sold on the exchange.' },
];

// ---------------------------------------------------------------- c5 insiders

type Inside = 'inside' | 'public' | 'small' | 'opinion';
const inside = classifyTemplate<Inside>({
  id: 'F07.is-this-inside-information',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    inside: { label: 'Unpublished and price sensitive', means: 'Such facts are not generally available and are likely to move the price.' },
    public: { label: 'Known to the public already', means: 'What anyone can find without special access is no secret.' },
    small: { label: 'Secret, but too small to matter', means: 'Such facts would hardly move the price if they came out.' },
    opinion: { label: 'An own view, formed from public facts', means: 'Careful work with open sources makes nobody an insider.' },
  },
  ask: 'What kind of information about a listed company is this?',
  hints: ['Is it known to all? Would it move the price? Is it a fact from inside, or a view from outside?'],
  items: [
    item('An auditor sees that the profit of the quarter will be half of what the market expects. The results come out next week.', 'inside', 'opinion', 'Results are among the best examples of price sensitive facts.'),
    item('A driver hears two directors speak of a merger that nobody else knows about yet.', 'inside', 'small', 'It does not matter how one comes to know it.'),
    item('A banker learns that the company will miss a payment on its bonds on Friday.', 'inside', 'opinion', 'A default that is not yet known will move the price.'),
    item('A printer sets the notice of a very large bonus issue before the board has published it.', 'inside', 'public', 'A change in the capital is price sensitive until it is published.'),
    item('The company filed its results with the exchange last month.', 'public', 'inside', 'What has been filed with the exchange is open to all.'),
    item('Every newspaper has carried the news that the chief executive will leave.', 'public', 'inside', 'It was sensitive before, but it is out now.'),
    item('The law on packaging, published in the Gazette, will raise the costs of the company.', 'public', 'opinion', 'The law is open to all, and everybody can see what follows.'),
    item('The canteen of the head office will get a new cook on Monday.', 'small', 'inside', 'Nobody would pay more or less for the share.'),
    item('The company will buy six new desks. It has 9,000 staff.', 'small', 'inside', 'The sum is too small to touch the value of the company.'),
    item('An analyst reads ten annual reports and concludes that the share is too dear.', 'opinion', 'inside', 'The sources are open to all.'),
    item('An investor counts customers in the shops of a chain on many days and expects good sales.', 'opinion', 'inside', 'Anybody could stand there and count.'),
    item('A student compares published prices of steel with the output that the company has reported.', 'opinion', 'public', 'The conclusion is new, and the facts behind it are open.'),
  ],
});

const INSIDER_SCENES: Scene[] = [
  { stem: 'Farah, a company secretary, tells a cousin about an unpublished takeover bid. The cousin buys shares and gains. Farah buys nothing. Has Farah broken the rules?', correct: 'Yes, passing it on is barred as well', wrong: [err('No, as Farah did not trade', 'Looked at trading alone.', 'The rules bar both trading and telling.', true), err('No, as relatives share all their news', 'Expected an exception for the family.', 'Relatives count as connected persons themselves.'), err('Yes, but only if Farah got a share of the gain', 'Asked for a gain of the one who tells.', 'A share in the gain is not needed.')], why: 'Inside information may be passed on only for a legitimate purpose, such as advice for the company. The cousin is an insider too.' },
  { stem: 'A cleaner finds a draft of very good results in a waste bin and buys shares before they are published. The cleaner has no duty to do with accounts. Is the cleaner an insider?', correct: 'Yes, as the facts were in hand', wrong: [err('No, only directors can be insiders', 'Took a high post for the test.', 'Anyone who has such information is an insider.', true), err('No, as the paper was thrown away', 'Took carelessness for publication.', 'The public had not seen it.'), err('Yes, but only from the day of dismissal', 'Tied it to employment.', 'What counts is what was known at the time of the trade.')], why: 'Whoever holds or has access to unpublished price sensitive information is an insider, by whatever road it came.' },
  { stem: 'A director knows of bad results that are not yet out and sells shares. The money is needed for an operation. Does the good reason help?', correct: 'No, the reason for selling does not count', wrong: [err('Yes, as no gain was intended', 'Made intent to gain the test.', 'Trading while in possession of the facts is enough in general.', true), err('Yes, if the hospital bill is shown to buyers', 'Invented an exception.', 'Buyers would still be misled about the results.'), err('No, as directors may never sell at all', 'Made it a total ban.', 'They may sell when they hold no secret facts and the window is open.')], why: 'The buyers lose in the same way, whatever the seller needs the money for. A few defences exist, but need of money is not one.' },
  { stem: 'The board has settled a merger. Its lawyers need to know the terms before the news is out. May the company tell them?', correct: 'Yes, for a legitimate purpose, with care', wrong: [err('No, nobody may be told before the public', 'Made the bar absolute.', 'The company could then get no advice on a merger.', true), err('Yes, and the lawyers may then buy shares', 'Took being told for leave to trade.', 'They become insiders and may not trade.'), err('No, unless the lawyers are shareholders', 'Turned a danger into a condition.', 'Holding shares gives no better right to secrets.')], why: 'Information may go to advisers who need it for their work. They must keep it secret, and their names go into a digital record.' },
  { stem: 'A company makes good news public at 11 o’clock. An employee who knew it buys shares two minutes later, while the trading window is still closed. Is this in order?', correct: 'No, others need time to take in the news', wrong: [err('Yes, as the news is out by now', 'Overlooked the waiting time.', 'The window opens only 48 hours after such news.', true), err('Yes, as two minutes make no difference', 'Took a short time for none.', 'Two minutes give the employee a head start.'), err('No, as employees may never own its shares', 'Made it a total ban.', 'They may buy when the window is open.')], why: 'The window stays closed until the news has had time to spread. In December 2026 this means at least 48 hours.' },
  { stem: 'Who loses when an insider buys cheaply just before good news?', correct: 'The holder who sold without knowing it', wrong: [err('The company, as its capital shrinks', 'Took a trade between holders for one with the company.', 'The capital does not change.', true), err('The exchange, as it loses its fee', 'Looked at the fee.', 'The exchange earns on this trade as on any other.'), err('Nobody, as the seller agreed to the price', 'Took agreement for fairness.', 'The seller did not know what the buyer knew.')], why: 'The seller gave away a gain. If this happens often, the public stays away from the market, and raising capital becomes dearer.' },
  { stem: 'An engineer left a listed company four months ago. Before leaving, the engineer had worked on a secret order that is still not public. May the engineer trade in its shares?', correct: 'No, former staff can be insiders too', wrong: [err('Yes, as the contract has ended', 'Took the last day for the end of the duty.', 'The secret is still held, and it is still a secret.', true), err('Yes, if a new job has been found', 'Tied it to the next post.', 'The new job has no bearing on this.'), err('No, former staff may never trade again', 'Made the bar endless.', 'Once the news is out and has spread, the engineer may trade.')], why: 'Persons connected with the company within the last six months count as connected. Besides, holding the secret is enough by itself.' },
  { stem: 'A promoter wants to sell shares each quarter, although new secrets come up all the time. Which way do the rules offer?', correct: 'A trading plan made public beforehand', wrong: [err('Sales in the name of a brother or sister', 'Hid the trade behind a relative.', 'This would be a breach by both of them.', true), err('Sales only on days with a falling price', 'Took a bad price for a proof of honesty.', 'A secret may be used at any price.'), err('A letter to the exchange after each sale', 'Came too late.', 'Telling afterwards does not make up for trading on a secret.')], why: 'The plan sets dates and amounts in advance. In December 2026 trading under it may start 120 days after it has been made public.' },
];

// ---------------------------------------------------------------- c6 safeguards

type Guard = 'window' | 'record' | 'plan' | 'need' | 'contra';
const guards = classifyTemplate<Guard>({
  id: 'F07.which-safeguard-is-this',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    window: { label: 'Closing the trading window', means: 'While the window is closed, staff with access to results and the like may not trade.' },
    record: { label: 'Digital record of who was told', means: 'The record shows who got a secret, from whom and when.' },
    plan: { label: 'Trading plan', means: 'A trading plan fixes and publishes later trades in advance.' },
    need: { label: 'Need to know', means: 'By this rule a secret goes only to those whose work requires it.' },
    contra: { label: 'Bar on opposite trades', means: 'Within six months, a purchase may not be followed by a sale, or a sale by a purchase.' },
  },
  ask: 'Which safeguard against insider trading is meant?',
  hints: ['Is it about time, a list, a promise for the future, a circle of persons, or a trade in the other direction?'],
  items: [
    item('From the end of the quarter until 48 hours after the results, certain officers may not trade.', 'window', 'contra', 'A closed period around the results is meant.'),
    item('The compliance officer writes to certain staff that they may not trade until the merger has been announced.', 'window', 'need', 'Trading is stopped for a time.'),
    item('A file with time stamps names every banker and lawyer who was told of the merger.', 'record', 'need', 'It can be seen later who knew what.'),
    item('When SEBI asks who knew of the bid on 3 May, the company can answer at once.', 'record', 'window', 'Such an answer needs a record.'),
    item('A director publishes today that 2,000 shares will be sold in each of four later months.', 'plan', 'window', 'The trades are fixed long before.'),
    item('Trades were settled and disclosed months ahead, so that later secrets cannot have moved them.', 'plan', 'contra', 'The early choice takes the suspicion away.'),
    item('Only three persons in the accounts department see the draft results.', 'need', 'record', 'The circle is kept small.'),
    item('A curious colleague from another department is not told about the new order.', 'need', 'window', 'The colleague’s work does not call for it.'),
    item('An officer who bought in January may not sell in March.', 'contra', 'window', 'The sale would come too soon after the purchase.'),
    item('Quick gains by buying and selling within weeks are taken away from senior staff.', 'contra', 'plan', 'It makes short-term trading pointless for them.'),
  ],
});

// ---------------------------------------------------------------- c7 symbols

type Grade = 'aaa' | 'bbb' | 'bb' | 'd';
const grades = classifyTemplate<Grade>({
  id: 'F07.which-rating-symbol-fits',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    aaa: { label: 'AAA', means: 'AAA stands for the highest degree of safety.' },
    bbb: { label: 'BBB', means: 'BBB stands for a moderate degree of safety. It is the last grade of investment quality.' },
    bb: { label: 'BB', means: 'BB stands for a moderate risk of default. It is below investment quality.' },
    d: { label: 'D', means: 'D stands for default, now or expected soon.' },
  },
  ask: 'Which of these symbols for long-term debt fits best?',
  hints: ['Order the four from safest to weakest. Where is the line between investment and speculation?'],
  items: [
    item('The highest degree of safety that payments will be made in time.', 'aaa', 'bbb', 'There is nothing above it.'),
    item('The lowest credit risk on the scale, close to that of the Government.', 'aaa', 'bbb', 'This describes the top of the scale.'),
    item('Of these four, the bond that can be sold with the lowest yield.', 'aaa', 'bbb', 'The safest bond needs the least extra return.'),
    item('A moderate degree of safety, just good enough for a fund that may hold only investment grade.', 'bbb', 'bb', 'It is the lowest grade on the safe side of the line.'),
    item('One step down from here, and many funds would have to sell the bond.', 'bbb', 'aaa', 'The next lower class is no longer investment grade.'),
    item('Moderate credit risk, but still counted as investment grade.', 'bbb', 'bb', 'It stands three classes below the top.'),
    item('A moderate risk of default: the first class below investment grade.', 'bb', 'bbb', 'One B less makes a large difference.'),
    item('The bond pays so far, but the agency calls it speculative. It is the best of this kind.', 'bb', 'd', 'It has not failed, so it is not at the bottom.'),
    item('The issuer has missed the payment of interest that was due last week.', 'd', 'bb', 'A missed payment is a default.'),
    item('The agency expects that the issuer will fail very soon.', 'd', 'bb', 'The lowest symbol also covers default that is expected soon.'),
  ],
});

// ---------------------------------------------------------------- c8 what a rating is

const RATING_SCENES: Scene[] = [
  { stem: 'A bond rated AA defaults after two years. A buyer demands the loss from the rating agency, as it “guaranteed” the bond. What is wrong with this?', correct: 'A rating is an opinion and no guarantee', wrong: [err('Only SEBI can guarantee a bond', 'Moved the guarantee to the regulator.', 'SEBI does not vouch for bonds either.', true), err('Guarantees end after twelve months', 'Invented a time limit.', 'There was no guarantee at any time.'), err('AA bonds are rated too low to be covered', 'Tied cover to the grade.', 'No grade carries any cover.')], why: 'It says how likely payment in time seemed at that date. Some highly rated bonds fail, though few of them.' },
  { stem: 'A share trades at ₹ 90 and the bonds of the same company are rated AAA. A friend concludes that the share is a good buy. What does the rating say about this?', correct: 'Nothing, as it is about debts being paid', wrong: [err('The share is sure to gain, as AAA is best', 'Took safety of debt for growth of the share.', 'A safe debtor may still have a dear share.', true), err('The share must fall, as money is spent on debt', 'Tied the share to interest.', 'The rating makes no forecast of the share.'), err('The share is worth its face value or more', 'Tied the rating to face value.', 'No price can be read from it.')], why: 'The agency judges whether interest and principal will come in time. It gives no advice to buy, hold or sell anything.' },
  { stem: 'The company that sells a bond pays the agency for its rating. Which danger lies in this, and what stands against it?', correct: 'Kind grades, held back by its good name', wrong: [err('High fees, held back by lower interest', 'Looked at the cost alone.', 'The cost is not what makes the opinion doubtful.', true), err('Slow work, held back by strict dates', 'Looked at the time alone.', 'Speed is not the point.'), err('Harsh grades, held back by the buyers', 'Turned the danger round.', 'Someone who is paid by the issuer is tempted to please it.')], why: 'An agency might please a paying customer. But if its grades prove false, nobody trusts them. Rules on disclosure and on separate staff help as well.' },
  { stem: 'A bond was rated A last year. The agency now lowers it to BBB. What will holders see first?', correct: 'The price of the bond falls', wrong: [err('The coupon of the bond is raised', 'Expected the contract to change.', 'The coupon stays, unless the terms say otherwise.', true), err('The issuer repays the bond at once', 'Took the downgrade for a call.', 'It is due on its date as before, unless the terms say otherwise.'), err('The bond is taken off the exchange', 'Took it for a punishment.', 'A lower rating does not end the listing.')], why: 'Buyers now ask for a higher yield, and with fixed payments that means a lower price.' },
  { stem: 'An agency asks for papers, and the issuer stops answering. The agency must go on watching the bond. What may it do in December 2026?', correct: 'Mark the issuer as “not cooperating”', wrong: [err('Keep the old grade without a word', 'Left the public in the dark.', 'Readers would think that the grade rests on fresh facts.', true), err('Set the grade to D without any review', 'Took silence for default.', 'D is for default, and the agency has to use the best facts at hand.'), err('Ask the buyers of the bond for the papers', 'Asked those who know less.', 'They depend on the agency and not the other way round.')], why: 'The grade then rests on the best information available, and the mark warns every reader that the issuer is silent.' },
  { stem: 'Two bonds are rated AA− and A+. Which is the stronger, and what do the signs mean?', correct: 'AA−, as signs rank only within a class', wrong: [err('A+, as a plus is better than a minus', 'Compared the signs and not the classes.', 'The class comes first, and then the sign.', true), err('Both alike, as the signs cancel out', 'Added up letters and signs.', 'There is no such sum.'), err('A+, as its outlook is getting better', 'Took the sign for a forecast.', 'The sign shows the standing within the class today.')], why: 'Every AA is above every A. Plus and minus only show who stands higher or lower in the same class.' },
  { stem: 'An issuer does not like the first grade that the agency has worked out. What is open to it?', correct: 'It may ask for a review with new facts', wrong: [err('It may choose a better grade for a fee', 'Took the grade for goods.', 'The committee of the agency decides.', true), err('It may have SEBI set the grade instead', 'Took SEBI for a judge of credit.', 'SEBI takes no part in the rating.'), err('It may tell buyers that no risk exists', 'Took silence for leave to mislead.', 'False statements in an offer are an offence.')], why: 'If the issuer brings something new, the rating committee looks at the case again. It may well come to the same result.' },
  { stem: 'What makes a credit rating different from a report of a credit bureau on a person?', correct: 'A rating looks ahead, a report looks back', wrong: [err('A rating is secret, a report is public', 'Exchanged the two.', 'Ratings of bonds are published. Reports on persons are protected.', true), err('A rating is for shares, a report for bonds', 'Mixed up what is judged.', 'Ratings are about debt.'), err('A rating is free, a report must be paid', 'Looked at the price.', 'The issuer pays for a rating.')], why: 'The agency gives a view on future payments of a debt. The bureau lists how a borrower has paid in the past.' },
];

const RATING_FACTS: Fact[] = [
  fact('A credit rating is an opinion on whether a debt will be paid in full and in time.', 'A credit rating is a promise that a debt will be paid in full and in time.', 'The agency gives a view and takes on no debt.'),
  fact('A credit rating is no advice to buy or sell.', 'A credit rating is advice to buy or sell.', 'Price, purpose and other risks of the buyer are not in it.'),
  fact('A rating may be changed during the life of a bond.', 'A rating stays fixed during the life of a bond.', 'The agency has to watch the issuer and to review the grade.'),
  fact('In India the issuer of the debt usually pays for its rating.', 'In India the buyer of the debt usually pays for its rating.', 'This is why conflicts of interest must be guarded against.'),
  fact('A bond rated BBB is still investment grade.', 'A bond rated BB is still investment grade.', 'The line runs between BBB and BB.'),
  fact('Short-term debt has a scale of its own, from A1 to A4 and D.', 'Short-term debt is rated from AAA to D like long-term debt.', 'For debts of up to one year, A1 is the best class.'),
  fact('A rating leaves out the risk that market rates rise.', 'A rating covers the risk that market rates rise.', 'Even an AAA bond falls in price if rates go up.'),
  fact('SEBI registers rating agencies but takes no part in their grades.', 'SEBI sets the grades and the agencies publish them.', 'The grade is to be the agency’s own and independent view.'),
];

export const wordTemplates: Template[] = [
  matchParties,
  guards,
  grades,
  factTemplate({ id: 'F07.true-of-demat', conceptId: 'c3', difficulty: 'easy', about: 'shares in demat form (position in December 2026)', facts: DEMAT_FACTS, hints: ['Only the form changes. What about the rights?'] }),
  statementsTemplate({ id: 'F07.three-statements-on-clearing', conceptId: 'c2', difficulty: 'medium', about: 'clearing and settlement on the exchange', facts: CLEARING_FACTS, hints: ['Who bears the risk that the other side fails?'] }),
  steps,
  inside,
  tfTemplate({ id: 'F07.tf-credit-rating', conceptId: 'c7', difficulty: 'medium', facts: RATING_FACTS, hints: ['A rating answers one question only: will the debt be paid in time?'] }),
  sceneTemplate({ id: 'F07.cases-of-settlement', conceptId: 'c1', difficulty: 'complex', scenes: DELAY_SCENES, hints: ['Keep three things apart: the bargain, the clearing, and the delivery.'] }),
  sceneTemplate({ id: 'F07.cases-of-ownership', conceptId: 'c4', difficulty: 'complex', scenes: OWNER_SCENES, hints: ['Whose name is in the register, and whose property is it?'] }),
  sceneTemplate({ id: 'F07.cases-of-insiders', conceptId: 'c5', difficulty: 'complex', scenes: INSIDER_SCENES, hints: ['What did the person know, and was it public at that moment?'] }),
  sceneTemplate({ id: 'F07.cases-of-ratings', conceptId: 'c8', difficulty: 'complex', scenes: RATING_SCENES, hints: ['What does the agency judge, and what does it leave to the buyer?'] }),
].map((t) => twoMarks(t as Template));
