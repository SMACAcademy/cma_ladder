/** U22 templates, first part: the law and the auditor of a co-operative society (c1), its special rules (c2), overdue debts (c3), surplus and reserves (c4). Rules of the Act of 1912, and of the Act of 2002 for societies in more than one State. */
import { RUPEES, rupees } from '../C/costing.shared';
import { asTwoMarks, err, fact, factTemplate, figureTemplate, grab, scene, sceneTemplate, tfTemplate, type Fact, type Scene } from './U01.shared';

export const SOCIETIES = ['Annapurna Milk Society', 'Shramik Credit Society', 'Harit Farmers’ Society', 'Vasundhara Housing Society', 'Karigar Weavers’ Society'] as const;

// ---------------------------------------------------------------- c1

const LAW: Fact[] = [
  fact('A co-operative society serves its members, and its audit asks whether it does so within its rules.', 'A co-operative society is run for the profit of outside investors.', 'Members set it up to help each other, for example with loans, homes or the sale of milk.'),
  fact('A co-operative society that works in one State follows the law on co-operatives of that State.', 'All co-operative societies of India follow the Companies Act, 2013.', 'Many States have an Act of their own. The auditor finds out first which one applies.'),
  fact('A co-operative society with objects in more than one State follows the Multi-State Co-operative Societies Act, 2002.', 'A co-operative society with objects in more than one State needs a separate audit under the law of each State.', 'Parliament passed this Act for societies that reach beyond one State.'),
  fact('Under the Act of 1912, the Registrar audits a society each year or authorises somebody to do so.', 'Under the Act of 1912, a society is audited once in five years.', 'Section 17 asks for an audit at least once in every year.'),
  fact('Under the Act of 1912, the audit of a society includes an examination of overdue debts.', 'Under the Act of 1912, the audit of a society leaves out overdue debts, as they are private.', 'Loans that members do not repay are the main danger for many societies, so section 17 names them.'),
  fact('Under the Act of 1912, the audit of a society includes a valuation of its assets and liabilities.', 'Under the Act of 1912, the audit of a society covers its cash book alone.', 'Section 17 names this valuation along with the overdue debts.'),
  fact('A co-operative society has bye-laws, and its auditor reads them before the books.', 'A co-operative society has no written rules, so its auditor starts with the cash.', 'The bye-laws say whom the society may lend to, how much it may borrow, and who decides.'),
  fact('Audit fees and the appointment of a co-operative society’s auditor follow the law under which it is registered.', 'Audit fees of a co-operative society are fixed by its largest borrower.', 'The rules differ from State to State, so the auditor makes sure that the appointment is in order.'),
  fact('Members of a co-operative society have, as a rule, one vote each.', 'Members of a co-operative society have, as a rule, one vote for each rupee of capital.', 'People and not capital decide. This is the mark of a co-operative.'),
];
const law = tfTemplate({ id: 'U22.tf-law-of-a-society', conceptId: 'c1', difficulty: 'easy', facts: LAW, hints: ['A society is owned by its members and registered under a law of its own.'] });

const AUDITOR: Fact[] = [
  fact('In a multi-State society, the members appoint the auditor at each annual general meeting.', 'In a multi-State society, the chairperson appoints the auditor for life.', 'The auditor reports to the members, so they make the choice.'),
  fact('The auditor of a multi-State society comes from a panel approved by the Central Registrar.', 'The auditor of a multi-State society comes from among its own borrowers.', 'The panel makes sure that only suitable auditors can be chosen.'),
  fact('Only a chartered accountant may audit a multi-State society.', 'Any member who can read accounts may audit a multi-State society.', 'Section 72 of the Act of 2002 asks for this qualification.'),
  fact('An officer or employee of a multi-State society may not be its auditor.', 'An officer of a multi-State society is its best auditor, as nobody knows it better.', 'People may not audit their own work.'),
  fact('Somebody who owes a multi-State society more than ₹ 1,000 may not be its auditor.', 'Somebody who owes a multi-State society ₹ 5 lakh may be its auditor.', 'A debtor of the society might not look closely at overdue loans. Section 72 sets this low limit.'),
  fact('The audit report of a multi-State society is due within six months of the end of the year.', 'The audit report of a multi-State society is due three years after the end of the year.', 'An early report lets the members act while it still matters.'),
  fact('The auditor of a multi-State society asks whether personal expenses were charged to the society.', 'The auditor of a multi-State society leaves personal expenses of the board aside.', 'Section 73 lists this among the matters to be inquired into.'),
  fact('The auditor of a multi-State society asks whether loans given on security are well secured.', 'The auditor of a multi-State society takes the security of its loans for granted.', 'Section 73 names it, for the money lent belongs to the members.'),
];
const auditor = factTemplate({ id: 'U22.true-of-the-multi-state-auditor', conceptId: 'c1', difficulty: 'easy', about: 'the audit of a multi-State co-operative society under the Act of 2002', facts: AUDITOR, hints: ['Who owns the society, and who could judge it without a personal interest?'] });

const CHOICE: Scene[] = [
  scene('A society buys milk from its members in Gujarat only and is registered there. A committee member wants its auditor chosen under the Multi-State Act of 2002. What is right?', 'The co-operative law of Gujarat applies', 'The Act of 2002 is meant for societies whose objects reach beyond one State.', ['The Act of 2002 applies to all societies', 'Overlooked the word “multi-State”.', 'This society works in one State.'], ['The Companies Act, 2013 applies', 'Took a society for a company.', 'It is registered under a law on co-operatives.'], ['No law applies, as members trust each other', 'Took trust for a rule.', 'Registration brings duties, and an audit is one of them.']),
  scene('At its annual meeting, a multi-State society appoints nobody as auditor. What can happen under the Act of 2002?', 'The Central Registrar may appoint an auditor', 'The members should decide. If they fail to do so, the Act fills the gap.', ['The society goes without an audit that year', 'Let a failure end the duty.', 'An audit is due for each year.'], ['The cashier takes over the work for one year', 'Let the cashier examine the cashier.', 'An employee may not be the auditor.'], ['The society has to be wound up at once', 'Went much too far.', 'The Act offers a simple remedy.']),
  scene('A chartered accountant on the approved panel has a loan of ₹ 3 lakh from a multi-State credit society. The members want to appoint this person as auditor. What is the position?', 'Not possible, because of the debt to the society', 'Section 72 shuts out anybody who owes the society more than ₹ 1,000.', ['Possible, because of the place on the panel', 'Looked at one condition only.', 'The panel does not remove the bar for debtors.'], ['Possible, if the loan is repaid in instalments', 'Let regular payment cure the debt.', 'The debt itself is the bar.'], ['Not possible, as a member of a panel is a rival', 'Named a wrong reason.', 'The auditor has to come from the panel.']),
  scene('The Registrar’s office of a State audits a society under the Act of 1912. A member says that only a chartered accountant may do this. Is that right for this Act?', 'No, the Registrar may audit or authorise another person', 'Section 17 leaves the choice to the Registrar. Many State laws ask for more.', ['Yes, each audit in India needs a chartered accountant', 'Went too far.', 'The Act of 1912 does not say so.'], ['Yes, as the Registrar may only register societies', 'Read too much into a title.', 'Section 17 gives the Registrar the duty to audit.'], ['No, as the audit is carried out by the oldest member', 'Invented a rule.', 'Section 17 names the Registrar or an authorised person.']),
  scene('In a multi-State society the first annual meeting is still months away. Who appoints the first auditor?', 'The board, within one month of registration', 'The Act of 2002 gives this one task to the board, since the members have not yet met.', ['The auditor, by a letter to the society', 'Let the auditor choose the client.', 'Someone in the society has to appoint.'], ['The bank in which the society has its account', 'Turned to an outsider.', 'The bank has no part in it.'], ['Nobody, as a new society needs no auditor', 'Freed the first year.', 'The first year is audited like the others.']),
  scene('An auditor of a multi-State society finds that shares were allotted for cash, but no cash came in. What does the Act of 2002 expect?', 'That the auditor inquires into it and reports', 'Section 73 names this very question: has the cash really been received?', ['That the auditor pays the missing cash', 'Made the auditor answer for others.', 'The auditor examines and reports.'], ['That the auditor waits for a complaint', 'Waited for somebody else.', 'The duty to inquire exists without a complaint.'], ['That the auditor strikes out the shares', 'Gave the auditor a power of the society.', 'The auditor does not alter the books.']),
  scene('The audit of a multi-State society for the year to 31 March 2026 is finished in January 2027. What does the auditor have to admit?', 'The report is late, as it was due by the end of September', 'The Act of 2002 asks for the report within six months of the end of the year.', ['The report is in time, as it comes before 31 March 2027', 'Allowed a full year.', 'The Act allows six months.'], ['The report is early, as two years are allowed', 'Took a much longer time.', 'The Act allows six months.'], ['The report is not needed any more after December', 'Let the delay end the duty.', 'A late report is still due.']),
  scene('Before an auditor starts on a society, which question comes first?', 'Under which law is the society registered?', 'The law decides who appoints the auditor, what has to be examined, and to whom the report goes.', ['How much profit does the society expect?', 'Started with a figure.', 'The profit is a result of the audit work, not its frame.'], ['How many members come to the meetings?', 'Started with a detail.', 'It may matter later. The law sets the frame.'], ['Which member has borrowed the most money?', 'Started in the middle.', 'Loans are examined after the frame is clear.']),
];
const choice = sceneTemplate({ id: 'U22.which-law-and-which-auditor', conceptId: 'c1', difficulty: 'medium', scenes: CHOICE, hints: ['Does the society work in one State or in several?', 'Is the person free of ties to the society?'] });

// ---------------------------------------------------------------- c2

const RULES: Fact[] = [
  fact('Under the Act of 1912, a society lends to its members, and to other registered societies only with the Registrar’s sanction.', 'Under the Act of 1912, a society gives loans to anybody who pays more interest.', 'The money of the members is meant to help the members.'),
  fact('Under the Act of 1912, a member may hold at most one-fifth of the share capital of a society with limited liability.', 'Under the Act of 1912, one member may hold half of the share capital of a society with limited liability.', 'No single person shall dominate the society. Another registered society is not bound by this limit.'),
  fact('Under the Act of 1912, a society may borrow from people who are not members only as its rules and bye-laws allow.', 'Under the Act of 1912, a society may borrow from anybody without any limit.', 'Debts to outsiders put the savings of the members at risk.'),
  fact('Under the Act of 1912, a society may invest its money only in ways that the law names.', 'Under the Act of 1912, a society may invest its money in any share that promises a gain.', 'Section 32 lists safe places, such as the Government Savings Bank and the securities of the Trusts Act.'),
  fact('The register of members of a society shows who may borrow and vote, so the auditor tests it.', 'The register of members of a society is of no interest to the auditor.', 'A loan to somebody who is not on the register breaks the rules.'),
  fact('The auditor of a society reports breaches of the Act, the rules and the bye-laws.', 'The auditor of a society keeps silent on breaches of the bye-laws, as they are internal.', 'Members rely on the bye-laws, which are the terms on which they joined.'),
  fact('A loan to a committee member of a society is examined with special care.', 'A loan to a committee member of a society is passed without a look, as the committee is elected.', 'The people who approve loans could favour themselves.'),
  fact('A multi-State society may not give money to a political party.', 'A multi-State society may give a tenth of its profit to a political party.', 'Section 65 of the Act of 2002 forbids it.'),
];
const rules = factTemplate({ id: 'U22.true-of-the-rules-of-a-society', conceptId: 'c2', difficulty: 'easy', about: 'the special rules of co-operative societies', facts: RULES, hints: ['Would the rule protect the members’ savings and their equal say?'] });

const holding = figureTemplate({
  id: 'U22.shares-above-the-limit',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const capital = 50_000 * rng.int(12, 40);
    const limit = capital / 5;
    const [over1, over2] = [1000 * rng.int(8, 40), 1000 * rng.int(5, 30)];
    if (over1 === over2) return null;
    const names = rng.shuffle(['Asha', 'Balan', 'Charu', 'Dilip', 'Esha', 'Farid'] as const).slice(0, 4);
    const own = [limit + over1, limit + over2, limit - 1000 * rng.int(5, 40), Math.round((limit * 0.4) / 1000) * 1000];
    const rows = rng.shuffle(names.map((n, i) => [n, own[i]!] as const));
    if (own[0]! + own[1]! + own[2]! + own[3]! >= capital) return null;
    const answer = over1 + over2;
    const quarter = [over1, over2].reduce((t, o) => t + Math.max(0, limit + o - capital / 4), 0);
    return {
      text: `${rng.pick(SOCIETIES)} has a share capital of ${rupees(capital)}. By its law no member may hold more than one-fifth of the share capital. The table shows its four largest members, who are all persons. By how much do their holdings together go beyond the limit?`,
      tables: [{ head: ['Member', 'Shares held'], rows: rows.map(([n, v]) => [n, rupees(v)]) }],
      hints: ['Work out the limit in rupees first.', 'Only what lies above the limit counts.'],
      working: [
        { title: 'Limit', text: `${rupees(capital)} ÷ 5 = ${rupees(limit)}` },
        ...rows.map(([n, v]) => ({ title: n, text: v > limit ? `${rupees(v)} − ${rupees(limit)} = ${rupees(v - limit)} above` : `${rupees(v)} is within the limit` })),
        { title: 'Together', text: rupees(answer) },
      ],
      explanation: `The limit is ${rupees(limit)} a member. Two members are above it, together by ${rupees(answer)}. The auditor reports the breach.`,
      answer,
      errors: [
        err(Math.max(over1, over2), 'Stopped after the largest member.', 'Each member is measured against the limit.', true),
        err(answer - (limit - own[2]!) > 0 ? answer - (limit - own[2]!) : answer + limit - own[2]!, 'Brought in the member who is below the limit.', 'A member within the limit does not change what the others hold too much.'),
        err(own[0]! + own[1]! - limit, 'Took the limit off once for the two members together.', 'Each of the two may hold up to the limit.'),
        err(own[0]! + own[1]!, 'Took the whole holdings of the two members.', 'Up to the limit their shares are in order.'),
        ...(quarter > 0 ? [err(quarter, 'Used a quarter in place of one-fifth.', 'A quarter is the share of the profit for the reserve fund.')] : []),
      ],
    };
  },
  check: (q) => { const limit = grab(q, /share capital of ₹ ([\d,]+)\./) / 5; return q.prompt.tables![0]!.rows.reduce((t, r) => t + Math.max(0, Number(r[1]!.replace(/[^\d]/g, '')) - limit), 0); },
});

const OVERSTEP: Scene[] = [
  scene('A credit society under the Act of 1912 lent ₹ 6 lakh to a shopkeeper who is not a member, at a high rate of interest. The loan is repaid on time. What does the auditor say?', 'It breaks the Act, although it earns money', 'Loans go to members. A good result does not make the loan lawful, so it has to be reported.', ['It is in order, as the interest is high', 'Let the gain decide.', 'The Act allows loans to members only.'], ['It is in order, as it is repaid on time', 'Let the good outcome decide.', 'The breach happened when the loan was given.'], ['It is a gift, as the shopkeeper is no member', 'Changed the kind of the payment.', 'It is a loan that comes back with interest.']),
  scene('A society under the Act of 1912 has put its spare money into shares of a new software company. What does the auditor compare?', 'The purchase with section 32 and the bye-laws', 'The Act names the places where a society may invest. Shares of a company are not among them, unless the rules allow it.', ['The price with that of other software shares', 'Asked whether the price was good.', 'First it has to be settled whether the purchase was allowed.'], ['The purchase with the wishes of the seller', 'Turned to the other side.', 'The law of the society decides.'], ['The dividend with the interest of a bank', 'Asked whether it paid.', 'A good return does not make it lawful.']),
  scene('The bye-laws limit loans to ten times a member’s shares. A committee member with shares of ₹ 40,000 has a loan of ₹ 7 lakh. What is the finding?', 'The loan is ₹ 3 lakh above the limit', '10 × ₹ 40,000 = ₹ 4 lakh. The auditor also asks who approved it, and whether the borrower took part.', ['The loan is within the limit', 'Did not apply the limit.', 'Ten times ₹ 40,000 is only ₹ 4 lakh.'], ['The loan is ₹ 6.6 lakh above the limit', 'Compared the loan with the shares themselves.', 'The limit is ten times the shares.'], ['The limit does not bind the committee', 'Freed those who decide.', 'The bye-laws bind all members.']),
  scene('Seven people in the register of members of a housing society have never paid for a share. They voted at the last meeting. What does the auditor raise?', 'Whether they were admitted as the bye-laws ask', 'Membership brings votes and rights to flats. Names without a payment or an application may have been added to win a vote.', ['Whether they liked the last meeting', 'Asked for an opinion.', 'The right to vote is in question.'], ['Whether they should get a dividend', 'Went a step ahead.', 'First it has to be settled whether they are members.'], ['Whether the register can be thrown away', 'Would destroy evidence.', 'The register is what has to be put right.']),
  scene('By its bye-laws, a society may take deposits from outsiders up to ₹ 50 lakh. On 31 March they stand at ₹ 47 lakh, but in November they reached ₹ 68 lakh. What does the auditor report?', 'The limit was broken during the year', 'The limit holds on each day and not only at the year end.', ['Nothing, as the balance on 31 March is within the limit', 'Looked at one day only.', 'The bye-laws make no exception for November.'], ['The limit was broken on 31 March', 'Named the wrong day.', '₹ 47 lakh is below ₹ 50 lakh.'], ['The deposits should be shown as shares', 'Changed the kind of the money.', 'A deposit is a debt of the society.']),
  scene('A dairy society under the Act of 1912 lent ₹ 10 lakh to another registered society. What makes this lawful?', 'The general or special sanction of the Registrar', 'Such a loan is an exception to the rule that only members may borrow.', ['A promise to pay back within a year', 'Looked at the time.', 'The Act asks for a sanction, whatever the term.'], ['A rate of interest above that of a bank', 'Looked at the rate.', 'The rate does not make the loan lawful.'], ['A friendly relation between the two societies', 'Looked at good will.', 'The Act asks for a sanction.']),
  scene('A sugar society sold a crane worth ₹ 9 lakh to its secretary for ₹ 2 lakh. The minutes say only “crane sold”. What should the auditor do?', 'Report the price, the buyer and the missing decision', 'The members lost by the sale, and the buyer sat at the table. They have to know it.', ['Accept it, as the sale is in the minutes', 'Was content with two words.', 'Neither the price nor the buyer is named there.'], ['Accept it, as the crane has left the books', 'Looked at the entry alone.', 'The loss to the society is the point.'], ['Ask the secretary to rent the crane out', 'Gave business advice.', 'The question is how the sale came about.']),
  scene('A member of a multi-State credit society wants a loan on the security of the member’s own shares in that society. What does the Act of 2002 say?', 'Such a loan is not allowed', 'If the society failed, loan and security would lose their value together. Section 66 forbids it.', ['Such a loan is allowed up to the face value', 'Invented a limit.', 'The Act forbids it whatever the amount.'], ['Such a loan is the safest of all', 'Took the shares for a sound security.', 'Their value hangs on the same society that lends.'], ['Such a loan needs two members as witnesses', 'Invented a condition.', 'Witnesses do not make it lawful.']),
];
const overstep = sceneTemplate({ id: 'U22.has-the-society-overstepped', conceptId: 'c2', difficulty: 'complex', scenes: OVERSTEP, hints: ['Compare the act with the law and the bye-laws. A good result does not cure a breach.'] });

// ---------------------------------------------------------------- c3

const AGES = ['Up to 1 year', 'More than 1 and up to 3 years', 'More than 3 years'] as const;
const overdue = figureTemplate({
  id: 'U22.provision-on-overdue-loans',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const sums = [10_000 * rng.int(30, 90), 10_000 * rng.int(15, 50), 10_000 * rng.int(4, 20)];
    const rates = rng.pick([[5, 25, 100], [10, 30, 100], [10, 40, 100], [5, 50, 100]] as const);
    const need = sums.reduce((t, s, i) => t + (s * rates[i]!) / 100, 0);
    const held = Math.round((need * rng.pick([0.3, 0.4, 0.5, 0.6])) / 1000) * 1000;
    const answer = need - held;
    const total = sums.reduce((a, b) => a + b, 0);
    return {
      text: `The auditor of ${rng.pick(SOCIETIES)} has sorted the overdue loans to members by age. The rules of this society ask for the provisions in the table. The books hold a provision of ${rupees(held)}. How much more is needed?`,
      tables: [{ head: ['Overdue for', 'Loans', 'Provision'], rows: AGES.map((a, i) => [a, rupees(sums[i]!), `${rates[i]!}%`]) }],
      hints: ['Each age has a rate of its own.', 'Take off what is already there.'],
      working: [
        ...AGES.map((a, i) => ({ title: a, text: `${rupees(sums[i]!)} × ${rates[i]!}% = ${rupees((sums[i]! * rates[i]!) / 100)}` })),
        { title: 'Needed, less held', text: `${rupees(need)} − ${rupees(held)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(need)} is needed and ${rupees(held)} is there, so ${rupees(answer)} is missing. Until it is provided, the surplus is too high by this amount.`,
      answer,
      errors: [
        err(need, 'Left out the provision that is already there.', 'The question asks how much more is needed.', true),
        err(sums[2]! - held > 0 ? sums[2]! - held : need - (sums[0]! * rates[0]!) / 100 - held, sums[2]! - held > 0 ? 'Provided only for the oldest loans.' : 'Left out the loans overdue for up to one year.', 'Each age needs its rate.'),
        err((total * rates[1]!) / 100 - held, 'Took the middle rate for all loans.', 'Each age has its own rate.'),
        err(total - held, 'Provided for all overdue loans in full.', 'Only the oldest need 100%.'),
        err(need + held, 'Added the provision that is there.', 'What is there makes the missing amount smaller.'),
      ],
    };
  },
  check: (q) => q.prompt.tables![0]!.rows.reduce((t, r) => t + (Number(r[1]!.replace(/[^\d]/g, '')) * Number(r[2]!.replace('%', ''))) / 100, 0) - grab(q, /provision of ₹ ([\d,]+)\./),
});

const DEBTS: Scene[] = [
  scene('Of the loans of a farmers’ society, ₹ 1.2 crore is overdue. In March the society gave the same members new loans of ₹ 1.1 crore, with which they paid the old ones. Overdue loans now stand at ₹ 10 lakh. What does the auditor write?', 'The overdue loans were renewed and not repaid', 'No money came in from outside. The members of the society should learn how much is really overdue.', ['The recovery of loans was excellent this year', 'Took a change of paper for money.', 'The society has paid itself.'], ['The new loans should have carried less interest', 'Looked at the rate.', 'The purpose of the new loans is the point.'], ['The overdue loans should be shown as deposits', 'Mixed up claims and debts.', 'A loan to a member is a claim of the society.']),
  scene('A society shows ₹ 9 lakh of interest on overdue loans as income. Hardly any of it has been received in the last three years. What does a careful auditor ask for?', 'That it be kept out of the surplus until it is received', 'Such a surplus exists on paper alone. If it were paid out, the society would pay with other members’ savings.', ['That it be paid out as dividend at once', 'Shared out money that is not there.', 'Hardly anything has come in.'], ['That it be added to the share capital', 'Moved it to another place.', 'Capital comes from the members’ payments.'], ['That it be shown as a debt of the society', 'Turned a claim into a debt.', 'The members owe it to the society.']),
  scene('A borrower of a credit society died four years ago. The heirs cannot be found, and there was no security. The loan of ₹ 2 lakh is still shown as good. What is right?', 'Write it off or provide for it in full, by the proper authority', 'Nothing can be expected. The bye-laws or the law say who may approve the write-off.', ['Keep it, as heirs are bound to appear one day', 'Relied on a hope.', 'After four years there is no sign of them.'], ['Keep it, but add four years of interest to it', 'Made a worthless claim larger.', 'If the loan is lost, so is the interest.'], ['Move it to a loan in the name of the cashier', 'Hid it under another name.', 'The cashier does not owe it.']),
  scene('The auditor writes to 200 borrowers of a society to confirm their loans. Eleven answer that they never borrowed anything. What is the most likely reason?', 'Loans in the names of members who did not know of them', 'Someone inside may have taken the money. The auditor looks at the applications, the signatures and who received the cash.', ['Borrowers tend to forget such small matters', 'Took a denial for a slip of memory.', 'Eleven people deny any loan at all.'], ['The letters were sent to the wrong society', 'Doubted the auditor’s own work first.', 'The answers name the society and deny a loan.'], ['The society has written these loans off already', 'Mixed up two things.', 'A loan that is written off had been given.']),
  scene('A housing society values its land at ₹ 5 crore “as estimated by the chairperson”. It paid ₹ 80 lakh. The rise was added to the surplus. What does the auditor object to?', 'A gain that has not been earned, based on no real evidence', 'Nobody has sold the land. An estimate by the chairperson is no valuation, and such a rise must not be paid out.', ['The low cost of the land, which should have been higher', 'Questioned a fact.', 'The society paid ₹ 80 lakh.'], ['The purchase of land, as societies may not own any', 'Invented a ban.', 'A housing society needs land.'], ['The size of the gain, which should have been twice as large', 'Accepted the gain itself.', 'Whether it may be counted at all is the point.']),
  scene('A list of overdue loans of a society is sorted by name and shows no dates. Why does the auditor ask for a list by age?', 'The longer a loan is overdue, the less will be repaid', 'Age is the best simple sign of danger. It shows which loans need a provision, and where action comes too late.', ['A list by age is shorter than a list by name', 'Named a reason that is not so.', 'It holds the same loans.'], ['Older members should be asked to pay first', 'Mixed up two kinds of age.', 'The age of the debt counts, not that of the person.'], ['Names of borrowers may not be shown to an auditor', 'Invented a ban.', 'The auditor has access to the books.']),
  scene('The secretary of a society says that overdue loans are safe, since each has two members as guarantors. The auditor finds that the same eight members guarantee 140 loans. What does this show?', 'The guarantees are worth far less than they seem', 'Eight people cannot pay for 140 loans. A guarantee is as good as the means of the one who gives it.', ['The guarantees are worth more, as the eight have practice', 'Took a habit for strength.', 'Each new promise makes the others weaker.'], ['The loans need no guarantee, as the borrowers are members', 'Changed the subject.', 'The society has asked for guarantees.'], ['The eight members have to be thanked by the society', 'Looked at good will.', 'Whether they could pay is the question.']),
  scene('Fertiliser that a farmers’ society bought for ₹ 7 lakh has become wet and can be sold for ₹ 2.5 lakh. The stock is shown at cost. By how much is the surplus too high?', 'By ₹ 4.5 lakh, the fall in value', 'Stock is shown at cost or at what it will bring, if this is less.', ['By ₹ 2.5 lakh, the amount that it will bring', 'Took the remaining value for the loss.', 'The loss is the difference between ₹ 7 lakh and ₹ 2.5 lakh.'], ['By ₹ 7 lakh, as wet fertiliser is worth nothing', 'Overlooked the price that can still be got.', 'It can be sold for ₹ 2.5 lakh.'], ['By nothing, as the fertiliser is still there', 'Counted the bags and not the value.', 'What it will bring has fallen.']),
];
const debts = sceneTemplate({ id: 'U22.debts-and-values', conceptId: 'c3', difficulty: 'complex', scenes: DEBTS, hints: ['Has money really come in, and what is the item worth today?'] });

// ---------------------------------------------------------------- c4

const SURPLUS: Fact[] = [
  fact('Under the Act of 1912, at least one-fourth of the net profit goes to the reserve fund before any is paid to members.', 'Under the Act of 1912, the whole net profit may be paid to members at once.', 'The reserve protects the members when a loss comes.'),
  fact('A multi-State society carries at least 25% of its net profit to the reserve fund.', 'A multi-State society carries at most 5% of its net profit to the reserve fund.', 'Section 63 of the Act of 2002 sets this minimum.'),
  fact('A multi-State society puts at least 10% of its net profit into a reserve for losses that nobody can foresee.', 'A multi-State society may not keep any reserve besides the reserve fund.', 'It comes on top of the reserve fund of 25%.'),
  fact('A multi-State society pays 1% of its net profit to the co-operative education fund.', 'A multi-State society pays half of its net profit to the co-operative education fund.', 'The fund teaches people how co-operatives work.'),
  fact('The auditor of a society works out the reserve from the net profit after corrections.', 'The auditor of a society works out the reserve from the total sales.', 'If a provision was missing, profit and reserve both have to be worked out again.'),
  fact('Under the Act of 1912, a gift to charity out of the profit needs the Registrar’s sanction.', 'Under the Act of 1912, the secretary may give any part of the profit to charity.', 'Section 34 also limits the gift to 10% of the profit that is left after the reserve.'),
  fact('Interest on overdue loans that may never come in should not be paid out as dividend.', 'Interest on overdue loans is the best source of a dividend.', 'The society would pay with money that it does not have.'),
  fact('How the surplus of a society is used has to follow the law, the bye-laws and the vote of the members.', 'How the surplus of a society is used is decided by its auditor.', 'The auditor examines whether these three were kept to.'),
];
const surplusFacts = factTemplate({ id: 'U22.true-of-the-surplus', conceptId: 'c4', difficulty: 'medium', about: 'the surplus and the reserves of a co-operative society', facts: SURPLUS, hints: ['First comes safety, then the members’ share.'] });

const surplus = figureTemplate({
  id: 'U22.what-is-left-for-the-members',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const profit = 100_000 * rng.int(25, 80);
    const [interest, short] = [100_000 * rng.int(2, 8), 100_000 * rng.int(2, 8)];
    if (interest === short) return null;
    const net = profit - interest - short;
    const answer = (net * 64) / 100;
    return {
      text: `${rng.pick(SOCIETIES)}, a multi-State society, shows a net profit of ${rupees(profit)}. The auditor finds that it includes ${rupees(interest)} of interest on overdue loans, which is unlikely ever to be received. A provision of ${rupees(short)} on bad loans is missing too. The society corrects both. By law it then carries at least 25% of the net profit to the reserve fund and at least 10% to a reserve for unforeseen losses, and pays 1% to the co-operative education fund. How much is left at most for dividend and other uses?`,
      conventions: ['Ignore tax. Each share is a percentage of the corrected net profit.'],
      hints: ['Correct the profit first.', 'What share of it is left after the three parts?'],
      working: [
        { title: 'Corrected net profit', text: `${rupees(profit)} − ${rupees(interest)} − ${rupees(short)} = ${rupees(net)}` },
        { title: 'Three parts', text: `25% + 10% + 1% = 36%, which is ${rupees((net * 36) / 100)}` },
        { title: 'Left', text: `${rupees(net)} − ${rupees((net * 36) / 100)} = ${rupees(answer)}` },
      ],
      explanation: `After the corrections the net profit is ${rupees(net)}, and 64% of it, ${rupees(answer)}, is left. On the uncorrected profit it would have been ${rupees((profit * 64) / 100)}, part of which nobody ever earned.`,
      answer,
      errors: [
        err((profit * 64) / 100, 'Used the profit before the corrections.', 'Interest that will not come in and a missing provision make the real profit smaller.', true),
        err((net * 75) / 100, 'Took off the reserve fund alone.', '10% and 1% have to be taken off as well.'),
        err(((profit - short) * 64) / 100, 'Left the doubtful interest in the profit.', 'It is unlikely ever to be received.'),
        err((net * 36) / 100, 'Gave the amount that is set aside.', 'The question asks for what is left.'),
        err((profit * 64) / 100 - interest - short, 'Shared out first and corrected afterwards.', 'The shares are worked out on the corrected profit.'),
      ],
    };
  },
  check: (q) => (grab(q, /net profit of ₹ ([\d,]+)\./) - grab(q, /includes ₹ ([\d,]+) of interest/) - grab(q, /provision of ₹ ([\d,]+) on/)) * (1 - 0.25 - 0.1 - 0.01),
});

export const societyTemplates = asTwoMarks(law, auditor, choice, rules, holding, overstep, overdue, debts, surplusFacts, surplus);
