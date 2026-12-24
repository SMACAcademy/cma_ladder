/** U04 templates, second half: judging the client's controls (c5), internal check in practice (c6), and internal check, control and audit side by side (c7). */
import { asTwoMarks, classifyTemplate, fact, item, matchTemplate, scene, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './U01.shared';

// ---------------------------------------------------------------- c5

const tools = classifyTemplate({
  id: 'U04.which-tool',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    narrative: { label: 'Narrative record', means: 'A narrative record describes the system in full sentences.' },
    checklist: { label: 'Check list', means: 'A check list is a set of instructions that the audit staff follow and sign.' },
    questionnaire: { label: 'Internal control questionnaire', means: 'A questionnaire is a set of questions on controls, answered mostly by yes or no.' },
    chart: { label: 'Flow chart', means: 'A flow chart shows the path of papers and duties in symbols and lines.' },
  },
  ask: 'Which tool for recording and judging internal control is this?',
  hints: ['Sentences, instructions to follow, questions with yes or no, or a drawing?'],
  items: [
    item('Three pages describe in words how a small workshop buys its material and pays for it.', 'narrative', 'questionnaire', 'The system is told as a story.'),
    item('A written account suits a small client whose system has no fixed form, but gaps are hard to see in it.', 'narrative', 'chart', 'Full sentences are flexible, but do not show the whole at a glance.'),
    item('“See that receipts are banked daily.” “See that spoilt receipts are kept.” The assistant signs after each line.', 'checklist', 'questionnaire', 'These are instructions to the audit staff and not questions to the client.'),
    item('A list of points that the audit staff must look into and tick, so that none is forgotten', 'checklist', 'chart', 'The staff work through set instructions.'),
    item('“Is each payment approved by a person who does not write the cheque?” Yes / No / Not applicable.', 'questionnaire', 'checklist', 'The client’s staff answer questions, and a “no” points to a weakness.'),
    item('Forms with the same set of questions are filled in by the staff of 40 branches. Each “no” is followed up.', 'questionnaire', 'narrative', 'Answers to set questions can be compared between the branches.'),
    item('Boxes and arrows show how a purchase order moves from the store to the buyer and on to the accounts office.', 'chart', 'narrative', 'The path of a paper is drawn.'),
    item('One page shows in symbols who prepares, checks and files each copy of the invoice.', 'chart', 'checklist', 'The whole system can be seen at a glance.'),
    item('A drawing makes it plain that one copy of the gate pass goes nowhere and is checked by nobody.', 'chart', 'questionnaire', 'Loose ends show up well in a drawing.'),
  ],
});

const TOOLS: Fact[] = [
  fact('A flow chart shows gaps in a system more readily than a long description does.', 'A long description shows gaps in a system more readily than a flow chart does.', 'A line that ends nowhere catches the eye.'),
  fact('In most internal control questionnaires, the answer “no” points to a possible weakness.', 'In most internal control questionnaires, the answer “yes” points to a possible weakness.', 'The questions are worded so that “yes” stands for a good control.'),
  fact('Answers in a questionnaire have to be tested, because they may be careless or false.', 'Answers in a questionnaire need no test, because they are given in writing.', 'What the staff say and what they do can differ.'),
  fact('A narrative record suits a small business with simple systems.', 'A narrative record suits a large business with complex systems best.', 'In a large system, pages of text hide what matters.'),
  fact('The auditor studies controls in order to decide on the kind, time and extent of the tests.', 'The auditor studies controls in order to run them for the client.', 'Running the controls is the duty of the management.'),
  fact('If a control is badly designed, there is no point in testing whether it is followed.', 'If a control is badly designed, it becomes good as long as everybody follows it.', 'A rule that cannot stop an error does not stop it by being obeyed.'),
  fact('A weak system of controls leads to more substantive testing by the auditor.', 'A weak system of controls leads to less substantive testing by the auditor.', 'What the controls do not catch has to be looked for by the auditor.'),
  fact('Serious weaknesses of control are reported in writing to those charged with governance.', 'Serious weaknesses of control are kept from the board until the next audit.', 'SA 265 asks for this, so that the board can act.'),
];
const toolStatements = statementsTemplate({ id: 'U04.statements-on-judging-controls', conceptId: 'c5', difficulty: 'complex', about: 'the auditor’s study of internal control', facts: TOOLS, hints: ['Why does the auditor look at controls, and what follows from a weakness?'] });

// ---------------------------------------------------------------- c6

const CHECK: Fact[] = [
  fact('Under internal check, the work of one person is checked by another in the normal course of the day.', 'Under internal check, the work of all persons is checked by an outsider at the end of the year.', 'The check is built into the way the work is shared out.'),
  fact('Under internal check, no single person handles a transaction from beginning to end.', 'Under internal check, one trusted person handles a transaction from beginning to end.', 'An error or fraud of one then meets the eyes of the next.'),
  fact('Rotating the duties of staff from time to time is part of good internal check.', 'Leaving each person in the same post for ever is part of good internal check.', 'A person who takes over may find what the former one has hidden.'),
  fact('Asking staff to take their yearly leave helps internal check.', 'Asking staff to do without their yearly leave helps internal check.', 'A fraud that needs daily care comes to light when its author is away.'),
  fact('The person who keeps the cash should not also write up the ledger of customers.', 'The person who keeps the cash should also write up the ledger of customers.', 'Otherwise a stolen receipt can be hidden by a false entry.'),
  fact('Internal check works before or at the time of recording, and not only afterwards.', 'Internal check works only after the accounts of the year are closed.', 'It is part of the daily routine.'),
  fact('Internal check makes fraud harder, but two people who act together can defeat it.', 'Internal check makes fraud impossible, even if two people act together.', 'It relies on people being independent of each other.'),
  fact('Internal check is of little use where there are only one or two employees.', 'Internal check works best where there are only one or two employees.', 'There is nobody among whom the work could be divided. The owner has to watch in person.'),
  fact('Even with a good system of internal check, the auditor makes some tests.', 'With a good system of internal check, the auditor may give an opinion without any test.', 'The auditor may rely on the system only after testing it, and answers for the opinion.'),
];
const checkTf = tfTemplate({ id: 'U04.tf-internal-check', conceptId: 'c6', difficulty: 'easy', facts: CHECK, hints: ['Divide the work so that each person’s work is seen by another.'] });

const GAPS: Scene[] = [
  scene('Ritu opens the post, enters cheques in the cash book, and also writes up the customers’ accounts. Which change matters most?', 'Give the customers’ accounts to another person', 'As it is, a cheque can be stolen and the theft hidden in the customer’s account. Dividing the two duties breaks the chain.', ['Give Ritu a larger desk and a better computer', 'Improved the tools and not the control.', 'The duties would still lie in one hand.'], ['Ask Ritu to write up the cash book twice a day', 'Asked for more of the same.', 'The same person would still do both.'], ['Let Ritu approve credit for customers as well', 'Added one more duty that should be apart.', 'The danger grows with each duty.']),
  scene('In a factory, the foreman records the hours, works out the wages, and pays them out in cash. What is the main danger?', 'Wages could be drawn for workers who do not exist', 'Time records, the pay sheet and the payment should lie with different people. Someone who knows the workers, but did not prepare the sheet, should be present at the payment.', ['Wages could be paid a few hours too early', 'Named a small trouble.', 'The danger is fraud and not haste.'], ['Workers might ask the foreman for higher wages', 'Named a matter of bargaining.', 'It has nothing to do with the check.'], ['The foreman might be better paid than the manager', 'Named a matter of pay scales.', 'The question is about control.']),
  scene('Goods are ordered, received and checked against the invoice by the same storekeeper. Which split is best?', 'Buyer orders, store receives, accounts office matches the papers', 'Three hands see each purchase, and the accounts office compares order, receipt and invoice before payment.', ['Storekeeper orders and receives, buyer files the invoices after payment', 'Left the two main duties together.', 'Goods that never came could still be signed for.'], ['Buyer orders, receives and pays, storekeeper is told about it later', 'Moved all duties to another single hand.', 'The gap is now with the buyer.'], ['Storekeeper goes on, but writes in a new register', 'Changed the book and not the duties.', 'The same person fills in the new register.']),
  scene('The cashier of a cinema counts the takings and also keeps the only record of tickets sold. How can missing takings be noticed?', 'By numbered tickets that another person controls', 'The numbers of the first and last ticket give the takings that there should be. The cashier cannot change them.', ['By asking the cashier to count the money twice', 'Relied on the person to be checked.', 'A second count by the same person proves nothing.'], ['By a notice that asks the public to be honest', 'Looked at the wrong people.', 'The gap lies with the takings and not with the public.'], ['By paying the cashier a share of the profit', 'Relied on a reward.', 'It is no check on the takings.']),
  scene('In a shop, one assistant makes out the bill, takes the money and hands over the goods. The shop can afford three assistants at the counter. What is the best arrangement?', 'One makes the bill, one takes the money, one gives out the goods', 'The three records can then be compared at the end of the day.', ['All three do the whole sale, each with different customers', 'Multiplied the gap by three.', 'Each of them could keep back money.'], ['One does the whole sale, and two watch the door', 'Placed the check at the wrong point.', 'Watching the door does not show missing bills.'], ['Two make the bills, and customers put the money in a box', 'Left the money without a check.', 'Nobody would know how much there should be.']),
  scene('The accountant has not taken leave for six years and refuses to let anybody touch the ledger of advances. How should the auditor see this?', 'As a warning sign that calls for a closer look', 'A person who hides something often cannot let go of the work. Leave and rotation are part of internal check.', ['As proof of loyalty, which lowers the risk', 'Took a warning for a merit.', 'Good workers can also take leave.'], ['As proof of fraud, which must go to the police', 'Jumped to a conclusion.', 'There may be a harmless reason.'], ['As a private matter that has no place in an audit', 'Looked away.', 'It touches the working of internal check.']),
  scene('Blank cheques are kept in the drawer of the person who also makes the bank reconciliation. Which fraud is made easy?', 'A cheque is drawn, and the reconciliation hides it', 'The one who can take the money also controls the check that would reveal it.', ['A customer pays with a cheque that is not good', 'Named a risk with customers.', 'It does not depend on who holds the blank cheques.'], ['The bank charges the company a higher fee', 'Named something that is no fraud.', 'Fees show up in the statement.'], ['A supplier delivers goods of poor quality', 'Named a risk with purchases.', 'The drawer has nothing to do with it.']),
  scene('Fixed rates of discount are set, but every salesperson may give more “if it helps the sale”, without telling anybody. What is missing?', 'Approval of extra discounts by someone else, on record', 'Without approval, money can be shared with customers through false discounts.', ['A higher standard discount for every customer', 'Changed the price and not the control.', 'The gap would remain.'], ['A second salesperson with the same freedom', 'Doubled the gap.', 'Two people without a check are no check.'], ['A rule that discounts must not be written down', 'Removed the last trace.', 'Records are what makes a check possible.']),
];
const gaps = sceneTemplate({ id: 'U04.where-is-the-gap', conceptId: 'c6', difficulty: 'complex', scenes: GAPS, hints: ['Which two duties, in one hand, would let a person take something and hide it?'] });

const DUTIES: Scene[] = [
  scene('Which duty should NOT be given to the cashier?', 'Writing to customers about what they owe', 'A cashier who has kept a receipt could stop the customer from finding out.', ['Counting the cash at the end of the day', 'Took away a normal duty of the cashier.', 'The count is then checked by somebody else.'], ['Paying cash into the bank each morning', 'Took away a normal duty of the cashier.', 'The bank’s record is a check on it.'], ['Giving a numbered receipt for cash taken', 'Took away a normal duty of the cashier.', 'Numbered receipts strengthen the check.']),
  scene('Which duty should NOT be given to the person who prepares the pay sheet?', 'Handing out the pay packets', 'Somebody who adds a false name could collect the packet as well.', ['Working out the deductions for each worker', 'Took away a part of preparing the sheet.', 'A second person checks the sums.'], ['Adding up the columns of the sheet', 'Took away a part of preparing the sheet.', 'It gives no access to money.'], ['Filing the finished pay sheets by month', 'Took away a harmless duty.', 'It gives no access to money.']),
  scene('Which duty should NOT be given to the buyer?', 'Signing for the goods when they arrive', 'A buyer who works with a supplier could sign for goods that never came.', ['Asking several suppliers for their prices', 'Took away the core of the buyer’s work.', 'Offers are kept on file for a check.'], ['Placing the order on a numbered form', 'Took away the core of the buyer’s work.', 'The numbers make a check possible.'], ['Asking a supplier why goods are late', 'Took away a harmless duty.', 'It gives no access to goods or money.']),
  scene('Which duty should NOT be given to the storekeeper?', 'Writing off goods as lost in the stock ledger', 'A storekeeper who takes goods could hide it by writing them off.', ['Keeping the store locked when nobody is there', 'Took away the duty of safe custody.', 'It is the storekeeper’s first task.'], ['Issuing goods against a signed request', 'Took away a normal duty.', 'The signed request is a check.'], ['Telling the buyer that stock is running low', 'Took away a useful duty.', 'The buyer decides on the order.']),
  scene('Which duty should NOT be given to the person who approves loans to the staff?', 'Paying out these loans in cash', 'One person could approve a loan to a false name and take the money.', ['Asking for the reason for the loan', 'Took away a part of the approval.', 'The reason belongs on the form.'], ['Refusing a loan above the limit', 'Took away a part of the approval.', 'Refusing gives no access to money.'], ['Signing the form of approval', 'Took away the approval itself.', 'The signature shows who answers for it.']),
  scene('Which duty should NOT be given to a salesperson who is paid by the amount of sales?', 'Deciding which customers may buy on credit', 'The salesperson gains from each sale, even if the customer never pays.', ['Visiting customers to show new goods', 'Took away the core of the work.', 'It is what the salesperson is for.'], ['Sending signed orders to the office', 'Took away a needed step.', 'The order is then checked by the office.'], ['Asking customers what they think of the goods', 'Took away a harmless duty.', 'It gives no gain by itself.']),
  scene('Which duty should NOT be given to the person who enters receipts in the cash book?', 'Making the monthly bank reconciliation', 'The reconciliation is the check on the cash book, so somebody else has to make it.', ['Numbering the pages of the cash book', 'Took away a harmless duty.', 'Numbers make it harder to remove a page.'], ['Adding up the receipts of the day', 'Took away a part of the entry work.', 'The total is compared with the bank slip.'], ['Filing the receipts by date and number', 'Took away a harmless duty.', 'Order in the file helps the check.']),
  scene('Which duty should NOT be given to the person who keeps the stock ledger?', 'Holding the only key to the store', 'Custody and record must lie apart. Otherwise goods can be taken and the ledger changed to match.', ['Entering goods received from the signed notes', 'Took away the core of the work.', 'The notes come from the store.'], ['Listing items that have not moved for a year', 'Took away a useful duty.', 'The list gives no access to goods.'], ['Comparing the ledger with a count made by others', 'Took away a useful duty.', 'The count itself was made by others.']),
];
const duties = sceneTemplate({ id: 'U04.duties-to-keep-apart', conceptId: 'c6', difficulty: 'medium', scenes: DUTIES, hints: ['Keep apart: approving, handling the asset, recording it, and checking the record.'] });

// ---------------------------------------------------------------- c7

const three = classifyTemplate({
  id: 'U04.check-control-or-audit',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    check: { label: 'Internal check', means: 'Internal check is the sharing of daily work so that each person’s work is checked by another.' },
    control: { label: 'Internal control as a whole', means: 'Internal control is the whole system of policies and checks, set up by the management.' },
    audit: { label: 'Internal audit', means: 'Internal audit is a separate review inside the business, which reports on how the system works.' },
    statutory: { label: 'Statutory audit', means: 'A statutory audit is made by an independent outsider, who reports to the members.' },
  },
  ask: 'What is being described?',
  hints: ['Daily routine, the whole system, a review from inside, or an opinion from outside?'],
  items: [
    item('One clerk prepares the invoice, a second one checks the prices and a third one posts it.', 'check', 'audit', 'The check is part of the daily routine.'),
    item('Work is divided so that the cashier’s receipts agree with a list made by the person who opens the post.', 'check', 'control', 'It is one arrangement in the daily sharing of work.'),
    item('While a transaction is being handled, the next person in line checks the work of the one before.', 'check', 'audit', 'The check takes place at the same time as the work.'),
    item('All policies and procedures by which the management wants orderly work, safe assets and reliable accounts', 'control', 'check', 'This is the widest of the four ideas, and it includes other ones.'),
    item('The attitude at the top, the search for risks, the information system, single checks and the watch over them, taken together', 'control', 'audit', 'These are the parts of the whole system.'),
    item('A department of the company tests the working of the system through the year and reports to the audit committee.', 'audit', 'statutory', 'It is a separate review, but from inside.'),
    item('Two employees do no daily bookkeeping. They visit the branches, look into weaknesses and suggest better ways.', 'audit', 'check', 'They review the work of others and take no part in it.'),
    item('Its scope is settled by the board or the audit committee, and it advises the management.', 'audit', 'statutory', 'An audit by law has its scope fixed by the law.'),
    item('A chartered accountant from outside gives the members an opinion on the yearly accounts.', 'statutory', 'audit', 'The auditor is independent of the company and reports to its members.'),
    item('The law fixes its scope, and its report goes to the members together with the accounts.', 'statutory', 'audit', 'Law orders it, and the board cannot narrow it.'),
  ],
});

const THREE: Fact[] = [
  fact('Internal control is wider than internal check and includes it.', 'Internal check is wider than internal control and includes it.', 'Internal check is one of many ways of control.'),
  fact('Internal audit reviews the working of internal control.', 'Internal control reviews the working of internal audit.', 'Internal audit is itself a part of the system, but its task is to look at the rest.'),
  fact('Internal check needs no extra staff if the work is well divided.', 'Internal check needs a separate department that does nothing else.', 'It lies in the way in which the usual work is shared. Internal audit has its own staff.'),
  fact('Under internal check errors tend to be stopped as they arise, while internal audit finds them later.', 'Under internal audit errors tend to be stopped as they arise, while internal check finds them later.', 'Internal check runs along with the work. Internal audit comes after it.'),
  fact('Setting up and keeping internal control is the duty of the management.', 'Setting up and keeping internal control is the duty of the statutory auditor.', 'The auditor studies the controls, but does not run them.'),
  fact('An internal auditor should not take part in the daily work that is to be reviewed.', 'An internal auditor should take part in the daily work that is to be reviewed.', 'It is hard to judge fairly what one has done oneself.'),
  fact('Good internal control gives reasonable, not complete, assurance.', 'Good internal control gives complete assurance.', 'People make mistakes, act together or set rules aside.'),
  fact('Internal control covers operations and compliance as well as accounts.', 'Internal control covers the cash book and nothing else.', 'It is about orderly work, safe assets, obeying laws and reliable reports.'),
];
const threeStatements = statementsTemplate({ id: 'U04.statements-on-check-control-audit', conceptId: 'c7', difficulty: 'complex', about: 'internal check, internal control and internal audit', facts: THREE, hints: ['Whole system, daily sharing of work, separate review: put each in its place.'] });

const threeMatch = matchTemplate({
  id: 'U04.match-check-control-audit',
  conceptId: 'c7',
  difficulty: 'medium',
  intro: 'Match each idea with the feature that belongs to it.',
  heads: ['Idea', 'Feature'],
  hints: ['Who does it, when, and for whom?'],
  pairs: [
    ['Internal control', 'The whole system of policies and checks set up by the management'],
    ['Internal check', 'Daily work shared out so that one person’s work is seen by another'],
    ['Internal audit', 'A review through the year by people who take no part in daily work'],
    ['Statutory audit', 'An opinion for the members by an independent outsider'],
    ['Rotation of duties', 'A new person in a post may find what the former one has hidden'],
    ['Control environment', 'The attitude and the example of those at the top'],
    ['Internal control questionnaire', 'A list of questions to the client, in which “no” points to a gap'],
  ],
});

export const checkTemplates = asTwoMarks(tools, toolStatements, checkTf, gaps, duties, three, threeMatch, threeStatements);
