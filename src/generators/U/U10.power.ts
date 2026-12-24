/** U10 templates, first half: access and answers (c1), the matters of section 143(1) (c2), signing and the general meeting (c3). */
import {
  asTwoMarks, classifyTemplate, fact, factTemplate, item, matchTemplate, scene, sceneTemplate, statementsTemplate, tfTemplate,
  type Fact, type Scene,
} from './U08.shared';

// ---------------------------------------------------------------- c1

const right = classifyTemplate({
  id: 'U10.which-right',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    books: { label: 'Access to books and vouchers', means: 'The auditor may see the books and vouchers at all times, wherever they are kept.' },
    answers: { label: 'Information and explanations', means: 'The auditor may ask the officers for whatever answers the audit needs.' },
    group: { label: 'Access to records of group companies', means: 'The auditor of a holding company may see the records of its subsidiaries and associates for the consolidation.' },
    meeting: { label: 'Notice of general meetings, and a hearing', means: 'The auditor receives every notice of a general meeting and may speak there on matters of the audit.' },
  },
  ask: 'Which right of the auditor is this about?',
  hints: ['Papers, answers, another company or a meeting?'],
  items: [
    item('The auditor wants to see the cash book on a day in the middle of the year.', 'books', 'answers', 'The right of access holds “at all times”, and not at the year end only.'),
    item('The vouchers lie in a rented store in another town, and the auditor asks for the key.', 'books', 'group', 'The right covers the registered office and any other place.'),
    item('The auditor asks to look through the purchase invoices of March.', 'books', 'answers', 'Invoices are vouchers of the company.'),
    item('The auditor asks the finance head why an old debt has not been written off.', 'answers', 'books', 'It is a question to an officer about a figure.'),
    item('The auditor wants the company secretary to explain a gap in the numbers of the share certificates.', 'answers', 'meeting', 'The auditor may ask any officer for an explanation that the audit needs.'),
    item('The auditor asks a director for the reason of a payment without a paper.', 'answers', 'books', 'A director is an officer and has to explain.'),
    item('The auditor of the parent company asks to see the stock records of a company in which it holds 80%.', 'group', 'books', 'The records belong to a subsidiary, and they are needed for the consolidated accounts.'),
    item('For the consolidated accounts, the auditor of the investor asks for records of an associate.', 'group', 'answers', 'Since 9 February 2018 the right covers associate companies too.'),
    item('The auditor finds out from the newspaper that members have met, and complains.', 'meeting', 'answers', 'Every notice of a general meeting has to be sent to the auditor.'),
    item('A member attacks the audit report at the annual general meeting. The auditor rises to answer.', 'meeting', 'answers', 'The auditor may be heard on any business that concerns the auditor as such.'),
  ],
});

const ACCESS: Fact[] = [
  fact('Books may be inspected by the auditor at all times.', 'Books may be inspected by the auditor only after the year has ended.', 'Section 143(1) says “at all times”.'),
  fact('Vouchers may be inspected wherever the company keeps them.', 'Vouchers may be inspected at the registered office only.', 'The Act covers the registered office and any other place.'),
  fact('Explanations may be asked from every officer of the company.', 'Explanations may be asked only from the finance head of the company.', 'The Act speaks of the officers, and directors are among them.'),
  fact('Records of a subsidiary are open to the auditor of its holding company for the consolidation.', 'Records of a subsidiary are closed to the auditor of its holding company.', 'The right helps the auditor to judge the consolidated accounts.'),
  fact('The auditor decides which information the audit needs.', 'The board decides which information the audit needs.', 'The Act speaks of what the auditor may consider necessary.'),
  fact('A refusal of information has to be told to the members in the report.', 'A refusal of information is a private matter between board and auditor.', 'The report states whether all information asked for was obtained.'),
];
const trueAccess = factTemplate({ id: 'U10.true-of-access', conceptId: 'c1', difficulty: 'easy', about: 'the auditor’s right to books and answers', facts: ACCESS, hints: ['Remember the words “at all times” and “any other place”.'] });

const ACCESSCASES: Scene[] = [
  scene('The board of Betwa Steel Ltd. resolves that the auditor may see the board minutes only “in the presence of a director and with a week’s notice”. What is right?', 'The auditor may insist, as no resolution can cut the right down', 'The right of access comes from the Act. Neither the board nor the articles nor the members can limit it.', ['The auditor has to accept, as the board runs the company', 'Set the board above the Act.', 'The right is given by law.'], ['The auditor has to accept, if the members agree with it', 'Set the members above the Act.', 'Even all members together cannot cut the right down.'], ['The auditor may insist, but only if a court has allowed it', 'Added a step.', 'The right exists without a court.']),
  scene('The finance head tells the auditor, “I will answer that when I have time.” Weeks pass, and the date of the report comes near. The answer matters. What should the auditor do?', 'Tell the members in the report that it was not obtained', 'The report states whether all information was obtained. If the matter is large, the opinion is affected as well.', ['Leave the matter out, as the finance head is busy', 'Kept silent.', 'The members have to learn of it.'], ['Guess the answer and mark it in the working papers', 'Put a guess in place of evidence.', 'An opinion rests on evidence.'], ['Ask the Registrar to put the question to the officer', 'Named an authority that has no part in it.', 'The auditor’s own means are the report and its opinion.']),
  scene('The auditor of a holding company wants records of a subsidiary that has another auditor. The subsidiary refuses, as “you are not our auditor”. Who is right?', 'The auditor, as far as the consolidation needs the records', 'The auditor of a holding company has access to the records of its subsidiaries and associates for the consolidation.', ['The subsidiary, as each company has its own auditor', 'Overlooked the proviso to section 143(1).', 'It gives the auditor of the holding company this access.'], ['The subsidiary, unless the holding owns all of its shares', 'Added a condition.', 'A company is a subsidiary with less than all shares.'], ['The auditor, for any purpose that seems useful', 'Went too far.', 'The right is tied to the consolidation of the accounts.']),
  scene('A lawyer has written to the company about a law case. The company says that the letter is secret and does not show it to the auditor. A large claim depends on it. What is right?', 'The auditor may ask for it, and reports if it is refused', 'The auditor may require all information that the audit needs, and is bound to secrecy as well.', ['The auditor may not ask, as a law case is no accounts matter', 'Drew the line too narrowly.', 'A claim can lead to a liability or a note in the accounts.'], ['The auditor may not ask, as secrets are kept from outsiders', 'Took the auditor for an outsider.', 'The auditor has a right to information and must keep it secret.'], ['The auditor has to resign, if a single letter is refused', 'Went too far.', 'The report is the first remedy.']),
  scene('Which demand goes beyond the auditor’s rights?', 'To decide which supplier the company has to pay first', 'Running the business is the task of the management. The auditor looks at what was done.', ['To see the vouchers that are kept at a factory', 'Took a right for an excess.', 'Access covers any place at which vouchers are kept.'], ['To ask a director why a loan was given', 'Took a right for an excess.', 'Directors are officers and have to explain.'], ['To see the books on a day in the middle of the year', 'Took a right for an excess.', 'Access is given at all times.']),
  scene('The auditor asks for the bank statements of May. The company offers a table of the balances, typed by its own staff. Is the auditor bound to accept it?', 'No, the auditor may ask for the statements themselves', 'The right covers the books and vouchers. A table made by the client is weaker evidence than a paper of the bank.', ['Yes, as the company chooses the form of the papers', 'Let the client choose the evidence.', 'The auditor decides what the audit needs.'], ['Yes, as the figures are the same in both', 'Assumed what has to be checked.', 'Whether they are the same is the question.'], ['No, the auditor has to type such a table alone', 'Missed the point.', 'The point is the original paper.']),
  scene('The unpaid auditor of a company keeps the company’s vouchers in the audit office until the fee is paid. The Companies Act does not deal with this. What is the sounder course?', 'Return the books and claim the fee as a debt', 'Books of account have to be kept at the registered office and open to those with a right to see them. So a hold on them is hard to defend. The auditor’s own working papers are another matter.', ['Keep them, and burn them if the fee does not come', 'Turned a claim into damage.', 'The books belong to the company.'], ['Give them to the Registrar to hold for both sides', 'Invented a service.', 'The Registrar does not hold vouchers in a quarrel over fees.'], ['Sell them to a buyer of waste paper for the amount', 'Turned a claim into damage.', 'The books belong to the company.']),
  scene('A branch in another state has no separate auditor. The branch manager tells the visiting company auditor that the branch books are “not part of the audit”. What is right?', 'They are open to the company’s auditor like all other books', 'Access covers the books at any place. Without another auditor for the branch, its accounts belong to the audit of the company’s auditor.', ['They are closed, until the board has sent a letter', 'Added a step.', 'The right comes from the Act.'], ['They are closed, as a branch is a separate company', 'Took a branch for a company.', 'A branch is a part of the company.'], ['They are open only to the auditor of the state', 'Invented an officer.', 'The Act names the company’s auditor or a branch auditor.']),
];
const accessCases = sceneTemplate({ id: 'U10.access-cases', conceptId: 'c1', difficulty: 'medium', scenes: ACCESSCASES, hints: ['Where does the right come from, and who could limit it?'] });

// ---------------------------------------------------------------- c2

const matter = classifyTemplate({
  id: 'U10.which-matter',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    loans: { label: 'Loans given against security', means: 'Are they properly secured, and are their terms harmful to the company or its members?' },
    entries: { label: 'Deals that exist only as book entries', means: 'Do they harm the interests of the company?' },
    below: { label: 'Securities sold for less than their cost', means: 'Was this so? Investment and banking companies are left out of this question.' },
    deposits: { label: 'Loans shown as deposits', means: 'Does the balance sheet give a loan a harmless name?' },
    personal: { label: 'Personal expenses charged to revenue', means: 'Did the company pay private costs and treat them as its own?' },
    shares: { label: 'Shares said to be issued for cash', means: 'Did the cash really come in, and is the balance sheet right about it?' },
  },
  ask: 'Under which matter of section 143(1) does the auditor look into this?',
  hints: ['Name what the case is about: a loan, an entry, a sale, a name, a private cost or a share issue.'],
  items: [
    item('The company lent ₹ 40 lakh against a flat that is worth ₹ 9 lakh.', 'loans', 'deposits', 'The loan is not properly secured.'),
    item('A secured loan to a friend of the managing director bears no interest for ten years.', 'loans', 'personal', 'The terms harm the company.'),
    item('Two group companies cancel a claim of ₹ 3 crore by a journal entry. No paper explains it.', 'entries', 'loans', 'The deal exists only in the books, and the company may have lost a claim.'),
    item('On the last day of the year a sale is booked, and on the next day it is reversed.', 'entries', 'shares', 'Nothing but entries stands behind it.'),
    item('A trading company bought shares at ₹ 140 and sold them to a director’s firm at ₹ 60.', 'below', 'entries', 'The securities were sold for less than the price paid.'),
    item('A manufacturing company sells its debentures of another company at two thirds of their cost.', 'below', 'loans', 'The auditor asks why, and whether the sale was genuine.'),
    item('₹ 80 lakh lent to a group company appears under “security deposits”.', 'deposits', 'loans', 'The name hides that it is a loan.'),
    item('The balance sheet shows a deposit with a firm. The papers speak of interest and repayment dates.', 'deposits', 'entries', 'In truth it is a loan.'),
    item('The company’s travel costs include a family holiday of a director.', 'personal', 'below', 'A private cost was charged to the company’s profit.'),
    item('School fees of the managing director’s children are booked as staff training.', 'personal', 'entries', 'A private cost was charged to the company’s profit.'),
    item('Shares were “allotted for cash”, but the bank statements show no receipt.', 'shares', 'entries', 'The auditor asks whether the cash really came in.'),
    item('The company says that a promoter paid for new shares in cash. The money went out again on the same day.', 'shares', 'below', 'The auditor asks whether the balance sheet describes this rightly.'),
  ],
});

const INQUIRE: Scene[] = [
  scene('An auditor looks into the matters of section 143(1) and finds them all in order. Does each of them have to be mentioned in the audit report?', 'No, only if the answer is not satisfactory', 'Section 143(1) orders an inquiry. A comment is needed where the inquiry leaves a doubt. Other parts of the report have their own rules.', ['Yes, each with a sentence that it is in order', 'Took a duty to inquire for a duty to report.', 'The Act orders the auditor to inquire into them.'], ['Yes, in a separate letter to the Registrar', 'Invented a letter.', 'The Act knows no such letter.'], ['No, as these matters are for the directors only', 'Took the duty away from the auditor.', 'The inquiry is a duty of the auditor.']),
  scene('Dhansiri Tea Ltd., which grows and sells tea, sold shares below their cost. The price was the market price of the day, and the market had fallen. What should the auditor conclude?', 'The sale is looked into, and it is explained by the market', 'The Act orders an inquiry. A loss is no wrong in itself. A sale far below the market to a related person would be another matter.', ['The sale is forbidden, so the report must be adverse', 'Took an inquiry for a ban.', 'A company may sell at a loss.'], ['The sale is of no interest, as losses happen', 'Dropped the inquiry.', 'The auditor has to look into it first.'], ['The sale must be reversed by order of the auditor', 'Gave the auditor the power of the management.', 'The auditor reports and gives no orders.']),
  scene('A banking company sold government securities below the price it had paid. Is this one of the matters for the inquiry under section 143(1)?', 'No, as banking and investment companies are left out', 'Trading in securities is their daily business, so the clause on sales below cost does not cover them.', ['Yes, as a loss was made with the depositors’ money', 'Argued from the loss.', 'The clause excepts banking and investment companies.'], ['Yes, as the clause covers every company', 'Left out the exception.', 'Two kinds of company are excepted.'], ['No, as government securities are no securities', 'Reached the right end by a wrong road.', 'They are securities. It is the kind of company that matters.']),
  scene('A director’s home was repaired at the company’s cost, as the terms of employment provide. The cost was booked as pay of the director. Is this a personal expense wrongly charged to revenue?', 'No, as the company owed it under the contract', 'A cost that the company owes under a contract or by a proper custom is its own cost. It has to be shown as pay.', ['Yes, as a home is always a private matter', 'Looked only at the thing repaired.', 'The contract makes it a part of the pay.'], ['Yes, as directors may receive cash only', 'Invented a rule.', 'Pay can take other forms too.'], ['No, as directors may spend as they like', 'Reached the right end by a wrong road.', 'Without the contract it would be a private cost.']),
  scene('Kosi Chemicals Ltd. shows ₹ 2 crore of new share capital “for cash”. The bank shows a receipt of ₹ 2 crore and, a day later, a payment of ₹ 2 crore to the same person as “advance”. What should the auditor do?', 'Ask what lies behind it, as the cash may never have been meant to stay', 'The clause asks whether cash was really received and whether the books and the balance sheet mislead.', ['Accept it, as the bank statement proves the receipt', 'Stopped at the first paper.', 'The payment of the next day belongs to the picture.'], ['Report the shares as gifts of the company', 'Drew a conclusion without an inquiry.', 'The facts have to be found out first.'], ['Leave it, as shares are a matter for the Registrar', 'Passed the matter on.', 'The Act orders the auditor to inquire into it.']),
  scene('The company lent ₹ 1 crore against a mortgage that was never registered. The borrower pays on time. Why should the auditor still care?', 'Because the loan may turn out to be unsecured', 'The clause asks whether the loan is properly secured. Regular payment today says nothing on this.', ['Because a loan that is paid on time is always false', 'Drew a wrong conclusion.', 'The payment is a good sign. The security is the open point.'], ['Because the auditor has to register the mortgage', 'Gave the auditor a task of the management.', 'The auditor points to it, and the company acts.'], ['Because loans above ₹ 50 lakh are not allowed', 'Invented a limit.', 'The clause names no such limit.']),
  scene('The accounts of Lohit Timber Ltd. show “security deposits, ₹ 1.2 crore”. ₹ 90 lakh of it is a real deposit for a rented yard. The rest was lent to a sister company at 9% interest. What should the auditor ask for?', 'That ₹ 30 lakh are shown as a loan', 'The clause asks whether loans are shown as deposits. The part for the yard is a true deposit, and the rest is a loan.', ['That ₹ 1.2 crore are shown as a loan', 'Took the whole item for a loan.', 'The deposit for the yard is genuine.'], ['That ₹ 90 lakh are shown as a loan', 'Exchanged the two parts.', 'The ₹ 90 lakh are the deposit for the yard.'], ['That nothing is changed, as the total is right', 'Looked at the total only.', 'The name of an item matters as well as its amount.']),
  scene('Two group companies cancelled what each owed to the other by a journal entry. Both debts were real and equal, and the boards had agreed in writing. What is the result of the auditor’s inquiry?', 'The entry did no harm to the company', 'The clause asks whether deals that exist only as entries harm the company. Two real and equal debts can be set off without a loss.', ['The entry is forbidden, as no cash was moved', 'Took each entry without cash for a wrong.', 'The clause asks about harm.'], ['The entry has to be repeated in cash at once', 'Invented a remedy.', 'A set-off needs no cash.'], ['The entry is outside the audit of the accounts', 'Dropped the inquiry.', 'Such entries are named in the Act.']),
];
const inquire = sceneTemplate({ id: 'U10.inquiry-cases', conceptId: 'c2', difficulty: 'medium', scenes: INQUIRE, hints: ['The Act says “inquire”. What follows if the answer is good, and what if it is not?'] });

// ---------------------------------------------------------------- c3

const SIGN: Fact[] = [
  fact('Notices of every general meeting are sent to the auditor.', 'Notices of the annual general meeting only are sent to the auditor.', 'Section 146 speaks of any general meeting.'),
  fact('Attendance of the auditor at a general meeting is a duty, unless the company has exempted the auditor.', 'Attendance of the auditor at a general meeting is a favour to the company.', 'Section 146 says that the auditor shall attend, unless exempted.'),
  fact('A representative at the meeting must be qualified to be an auditor.', 'A representative at the meeting may be any employee of the audit firm.', 'Section 146 asks for a representative who is qualified as well.'),
  fact('Remarks in the report on matters that harm the company are read out at the general meeting.', 'Remarks in the report on matters that harm the company are kept from the general meeting.', 'Section 145 orders that they are read out and open to inspection.'),
  fact('Members may inspect the remarks of the auditor.', 'Members may see the remarks of the auditor only with leave of the board.', 'Section 145 opens them to inspection by any member.'),
  fact('An audit firm’s report is signed by a partner who is a chartered accountant.', 'An audit firm’s report may be signed by any partner.', 'Section 145 refers to section 141(2), which limits the signature to chartered accountants.'),
];
const trueSign = factTemplate({ id: 'U10.true-of-signing', conceptId: 'c3', difficulty: 'easy', about: 'the auditor’s signature and the general meeting', facts: SIGN, hints: ['Sections 145 and 146 are meant.'] });

const MEET: Scene[] = [
  scene('The auditor cannot come to the annual general meeting and wants to send a representative. Whom may the auditor send?', 'A person who is qualified to be an auditor', 'Section 146 allows an authorised representative who is qualified as well.', ['Any person who works in the audit office', 'Overlooked the condition.', 'The representative must be qualified to be an auditor.'], ['The company secretary of the audited company', 'Sent the client in place of the auditor.', 'An officer of the company cannot be its auditor.'], ['Nobody, as the auditor has to come in person', 'Made the duty too strict.', 'A qualified representative is enough.']),
  scene('At an extraordinary general meeting the members discuss only a change of the company’s name. The auditor asks to speak on the new name. Is there a right to be heard?', 'No, as this business does not concern the auditor as such', 'The auditor may attend every general meeting, but the right to be heard covers business that concerns the auditor.', ['Yes, as the auditor may speak on every point', 'Made the right too wide.', 'It is tied to business that concerns the auditor.'], ['Yes, as the auditor votes like a member', 'Took the auditor for a member.', 'The auditor has no vote.'], ['No, as the auditor may attend annual meetings only', 'Reached the right end by a wrong road.', 'The auditor may attend any general meeting.']),
  scene('The report contains a qualification on stock. The chair of the meeting says, “It is printed, so we need not read it.” What does section 145 say?', 'It has to be read out before the company in general meeting', 'Qualifications and remarks on matters with an adverse effect on the company are read out, and any member may inspect them.', ['It has to be read out only if the auditor insists', 'Made a duty depend on a request.', 'The Act orders it in any case.'], ['It may be left out, as every member has a copy', 'Followed the chair.', 'The Act orders the reading besides the printing.'], ['It may be left out, if the directors explain the stock', 'Put an explanation in place of the reading.', 'Both may happen, but the reading is ordered.']),
  scene('The members of a small company resolve that the auditor need not come to this year’s annual general meeting. Is this allowed?', 'Yes, as the company may exempt the auditor', 'Section 146 orders attendance “unless otherwise exempted by the company”.', ['No, as attendance is a duty without exception', 'Left out the exception.', 'The company can exempt the auditor.'], ['No, unless the Registrar agrees with it', 'Added a step.', 'The Act leaves it to the company.'], ['Yes, and then the report need not be signed', 'Added a false consequence.', 'The signature is a separate duty.']),
  scene('Firm W’s audit report bears only a rubber stamp with the name of the firm. What is missing?', 'The signature of a partner who is a chartered accountant', 'The auditor shall sign the report, and for a firm only a partner who is a chartered accountant may do so.', ['The signature of the managing director', 'Named somebody from the company.', 'The director signs the accounts. The auditor signs the report.'], ['The signature of a witness from the bank', 'Invented a signature.', 'The Act asks for none.'], ['Nothing, as a stamp is as good as a signature', 'Took a stamp for a signature.', 'A person has to sign for the firm.']),
  scene('The audit committee meets to discuss the auditor’s report. May the auditor take part?', 'The auditor may be heard there, but has no vote', 'Section 177(7) gives the auditor and the key managerial persons a right to be heard when the report is considered, but no right to vote.', ['The auditor may be heard and may vote', 'Added a vote.', 'The section denies the vote.'], ['The auditor has to stay away from it', 'Overlooked section 177(7).', 'It gives a right to be heard.'], ['The auditor has to chair that part of it', 'Gave the auditor a post in the committee.', 'The committee is chaired by one of its own members.']),
  scene('A company calls an extraordinary general meeting to decide on the removal of its auditor and does not send the notice to the auditor. What was broken?', 'The right to receive every notice of a general meeting', 'Section 146 covers notices of, and other communications on, any general meeting. The auditor must also be heard on the removal.', ['Nothing, as the notice of a removal is a secret', 'Turned the law round.', 'The auditor must have a chance to be heard.'], ['Nothing, as only annual meetings are announced', 'Limited the right.', 'It covers every general meeting.'], ['The right to vote against the resolution', 'Named a right that the auditor does not have.', 'The auditor may speak but not vote.']),
  scene('A member asks the auditor at the annual general meeting why the company does not open a second factory. What should the auditor do?', 'Leave the answer to the directors', 'The auditor speaks on business that concerns the auditor, such as the report. The plans of the company are a matter for the directors.', ['Answer at length, as members pay the auditor', 'Took the auditor for a manager.', 'Plans are no part of the audit.'], ['Leave the meeting, as the question is improper', 'Went too far.', 'The auditor can stay and answer questions on the report.'], ['Promise to answer it in the next audit report', 'Named the wrong paper.', 'The report is about the accounts.']),
];
const meet = sceneTemplate({ id: 'U10.meeting-cases', conceptId: 'c3', difficulty: 'medium', scenes: MEET, hints: ['Who has to come, who may speak, and who may vote?'] });

const sections = matchTemplate({
  id: 'U10.match-section',
  conceptId: 'c3',
  difficulty: 'medium',
  intro: 'Match each section of the Companies Act, 2013 with what it says about the auditor.',
  heads: ['Section', 'Matter'],
  pairs: [
    ['Section 143(1)', 'Access to books, and matters to look into'],
    ['Section 143(12)', 'Report of a fraud by officers or employees'],
    ['Section 145', 'Signature, and remarks read to the members'],
    ['Section 146', 'Notice of meetings, attendance and hearing'],
    ['Section 147', 'Fines, prison, refund of pay and damages'],
    ['Section 144', 'Services that the auditor may not give'],
    ['Section 142', 'Remuneration of the auditor'],
    ['Section 245', 'Class action of members or depositors'],
  ],
  hints: ['The sections run in the order of the auditor’s life: work, report, meeting, punishment.'],
});

const INQ: Fact[] = [
  fact('An auditor looks into loans given against security, and into their terms.', 'An auditor looks into loans given without security only.', 'Section 143(1) asks whether loans on security are properly secured and on terms that do no harm.'),
  fact('Securities sold below cost by a trading company are a matter for the inquiry.', 'Securities sold below cost by a banking company are a matter for the inquiry.', 'Banking and investment companies are left out of this clause.'),
  fact('An answer in good order need not be mentioned in the report.', 'An answer in good order has to be mentioned in the report under each of the six heads.', 'The Act orders an inquiry. A comment is needed if the answer is not satisfactory.'),
  fact('Pay that a director gets under the contract is no personal expense of this clause.', 'Pay that a director gets in kind under the contract is a personal expense of this clause.', 'What the company owes under a contract is its own cost.'),
  fact('A holding company’s auditor may see records of associates for the consolidation.', 'A holding company’s auditor may see records of associates for any purpose.', 'The right is tied to the consolidation of the accounts.'),
  fact('An auditor may be heard at a general meeting on matters of the audit.', 'An auditor may vote at a general meeting on matters of the audit.', 'Section 146 gives a hearing and no vote.'),
  fact('A company may exempt its auditor from attending a general meeting.', 'A company may keep its auditor away from a general meeting against the auditor’s will.', 'The exemption frees the auditor from a duty. The right to attend and to be heard remains.'),
  fact('An answer that an officer refused is mentioned in the report to the members.', 'An answer that an officer refused is replaced by the auditor’s own guess.', 'The report states whether all information was obtained.'),
];
const duties = statementsTemplate({ id: 'U10.statements-on-rights', conceptId: 'c2', difficulty: 'complex', about: 'the rights of a company’s auditor and the matters to look into', facts: INQ, hints: ['Look for the one word that goes too far: any, only, each, vote.'] });

const TF: Fact[] = [
  fact('Members cannot take away the auditor’s right of access by a resolution.', 'Members can take away the auditor’s right of access by a special resolution.', 'The right is given by the Act.'),
  fact('An auditor inquires whether personal expenses were charged to the company’s revenue.', 'An auditor leaves personal expenses of directors to the tax office.', 'It is one of the matters named in section 143(1).'),
  fact('An auditor has no vote at a general meeting.', 'An auditor has one vote at a general meeting.', 'The Act gives a right to attend and to be heard, and no vote.'),
  fact('A report on a fraud made in good faith breaks no duty of the auditor.', 'A report on a fraud breaks the auditor’s duty of secrecy.', 'Section 143(13) protects a report that is made in good faith.'),
  fact('A partner who is no chartered accountant cannot sign the audit report.', 'A partner who is no chartered accountant can sign the audit report with leave of the board.', 'Only partners who are chartered accountants may act and sign for the firm.'),
  fact('A cost auditor has a duty to report a large fraud, just as the statutory auditor has.', 'A cost auditor has no duty to report a fraud, however large it is.', 'Section 143(14) extends the section to the cost auditor and the secretarial auditor.'),
];
const tf = tfTemplate({ id: 'U10.tf-rights-and-duties', conceptId: 'c1', difficulty: 'easy', facts: TF, hints: ['Is the right given by law, or by the company?'] });

export const powerTemplates = asTwoMarks(right, trueAccess, accessCases, matter, inquire, trueSign, meet, sections, duties, tf);
