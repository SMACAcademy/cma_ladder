/** U11 templates, first half: branch audit (c1, c2) and joint audit under SA 299 (Revised) (c3, c4). */
import {
  asTwoMarks, classifyTemplate, fact, factTemplate, item, scene, sceneTemplate, tfTemplate,
  type Fact, type Scene,
} from './U08.shared';

// ---------------------------------------------------------------- c1

const branch = classifyTemplate({
  id: 'U11.may-this-person-audit-the-branch',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    home: { label: 'Yes, being qualified under the Companies Act', means: 'A branch in India is audited by the company’s auditor or by another person qualified under the Act.' },
    abroad: { label: 'Yes, being qualified under the law of that country', means: 'For a branch abroad, a person qualified under the law of that country will do.' },
    unfit: { label: 'No, being unqualified under the law that counts', means: 'In India the Companies Act counts, and for a branch abroad the law of that country as well.' },
    tie: { label: 'No, being barred by a tie to the company', means: 'The bars of section 141 hold for a branch auditor appointed under the Act too.' },
  },
  ask: 'The company wants this person or firm to audit the accounts of the branch. Is it possible?',
  hints: ['Where is the branch?', 'Is there a tie to the company?'],
  items: [
    item('The branch is in Indore. The auditor of the company, a firm from Mumbai, offers to audit it as well.', 'home', 'abroad', 'The company’s auditor may audit every branch.'),
    item('The branch is in Patna. A chartered accountant in practice there, without ties to the company, is proposed.', 'home', 'tie', 'Another person who is qualified as a company auditor may be appointed under section 139.'),
    item('The branch is in Surat. The members have appointed a local firm of chartered accountants for it.', 'home', 'unfit', 'The firm is qualified under the Act and was appointed under section 139.'),
    item('The branch is in Singapore. An accountant who is qualified under the law of Singapore is proposed.', 'abroad', 'unfit', 'For a branch abroad the law of that country decides on the qualification.'),
    item('The branch is in Nairobi. A local audit firm, which has no chartered accountant from India, is qualified under the law of Kenya.', 'abroad', 'unfit', 'No Indian qualification is needed for the audit of a branch abroad.'),
    item('The branch is in Kochi. An accountant who is qualified only under the law of Singapore is proposed.', 'unfit', 'abroad', 'For a branch in India the Companies Act decides.'),
    item('The branch is in Jaipur. A retired bank manager with long experience in checking accounts is proposed.', 'unfit', 'home', 'Experience does not replace the qualification.'),
    item('The branch is in Dubai. A shop owner there, who keeps the books of several friends, is proposed.', 'unfit', 'abroad', 'Neither the Act nor the law of that country makes this person an auditor.'),
    item('The branch is in Pune. A chartered accountant in practice, who is also a director of the company, is proposed.', 'tie', 'home', 'An officer of the company cannot be its auditor, and not the auditor of a branch either.'),
    item('The branch is in Delhi. A chartered accountant in practice, who owns shares of the company, is proposed.', 'tie', 'home', 'An auditor may hold no share of the company.'),
  ],
});

// ---------------------------------------------------------------- c2

const BR: Fact[] = [
  fact('Reports of branch auditors go to the company’s auditor.', 'Reports of branch auditors go to the Registrar of Companies.', 'The proviso to section 143(8) names the company’s auditor.'),
  fact('Powers of a branch auditor are the same as those of the company’s auditor, as far as the branch goes.', 'Powers of a branch auditor end where the branch manager objects.', 'Rule 12 gives the branch auditor the rights and duties of section 143(1) to (4).'),
  fact('Treatment of the branch report is decided by the company’s auditor.', 'Treatment of the branch report is decided by the branch manager.', 'The company’s auditor deals with it in the own report as the auditor finds necessary.'),
  fact('Frauds at the branch are to be reported by the branch auditor too.', 'Frauds at the branch are left out of the branch auditor’s duties.', 'Rule 12 extends the duty under section 143(12) as far as the branch is concerned.'),
  fact('Company auditors say in their own report how they have dealt with the branch report.', 'Company auditors keep silent on the branch report in their own report.', 'Section 143(3)(c) asks for a statement on it.'),
  fact('Branches may be audited by the company’s own auditor.', 'Branches must have an auditor of their own.', 'The Act leaves both ways open.'),
];
const trueBranch = factTemplate({ id: 'U11.true-of-branch-audit', conceptId: 'c2', difficulty: 'easy', about: 'the audit of a branch office', facts: BR, hints: ['Who writes to whom?', 'Which rights does the branch auditor have?'] });

const BRCASES: Scene[] = [
  scene('The branch auditor of Cauvery Foods Ltd. finds stock at the branch that does not exist and says so in the branch report. What does the company’s auditor do with it?', 'Weigh its effect on the accounts of the whole company', 'The company’s auditor deals with the branch report in the own report. A matter that is large for the branch may be small for the company, or the other way round.', ['Copy each remark into the report on the company', 'Took over everything without a judgement.', 'The auditor decides how to deal with it.'], ['Leave it out, as it was the work of another auditor', 'Ignored the branch report.', 'The own report has to say how it was dealt with.'], ['Send it back, until the remark has been removed', 'Put pressure on the branch auditor.', 'The branch auditor reports the own findings.']),
  scene('The manager of a branch tells the branch auditor, “You may see our books, but only the auditor from head office may ask questions.” What is right?', 'The branch auditor may ask as well', 'Within the branch, the branch auditor has the same right to books, information and explanations.', ['The manager is right, as there is one auditor only', 'Overlooked rule 12.', 'It gives the branch auditor the rights of section 143(1).'], ['The manager is right, unless the board has written', 'Added a step.', 'The right comes from the Act and its rules.'], ['The branch auditor may ask in the last month only', 'Limited the right in time.', 'It holds at all times.']),
  scene('The auditor of a company has no separate branch auditor for its six branches and has visited two of them. What must the report say about the others?', 'Whether proper returns were received from them', 'The report states whether proper returns, adequate for the audit, came from branches that were not visited.', ['Nothing, as branches are not a part of the company', 'Took branches for other companies.', 'Their accounts are a part of the company’s accounts.'], ['Nothing, as two of six visits are enough', 'Thought that a sample settles it.', 'The Act asks for a statement on the returns.'], ['Whether their managers are honest people', 'Asked for a judgement on persons.', 'The report is about books and returns.']),
  scene('A branch auditor learns that the branch cashier has cheated the company of ₹ 1.6 crore. What follows from the rules, as in December 2026?', 'The branch auditor has the duty to report it', 'The duty under section 143(12) covers a branch auditor as far as the branch is concerned. ₹ 1.6 crore is above the limit of ₹ 1 crore.', ['Only the company’s auditor can report it', 'Limited the duty to one auditor.', 'Rule 12 extends it to the branch auditor.'], ['The branch manager alone has to report it', 'Placed the duty with the client.', 'It is the duty of the auditor who learns of it.'], ['Nobody has to report it, as it is a branch matter', 'Took the branch for a separate world.', 'The branch is a part of the company.']),
  scene('Why does a bank with 900 offices leave many of them to branch auditors in place of one firm?', 'One firm could hardly be present in so many places in time', 'Local auditors save travel and time, and know the place. The company’s auditor then puts the reports together.', ['One firm may audit no more than 20 offices of a bank', 'Mixed in the ceiling on companies.', 'It counts companies and not offices.'], ['One firm may not see the books of a branch', 'Turned the right round.', 'The company’s auditor has access to all books.'], ['One firm would have to be a foreign one', 'Invented a rule.', 'The Act has no such rule.']),
  scene('In which order do the papers travel when a branch has its own auditor?', 'Branch report, company’s auditor, report to the members', 'The branch auditor reports to the company’s auditor, whose report goes to the members.', ['Branch report, members, company’s auditor', 'Sent the branch report to the members first.', 'It goes to the company’s auditor.'], ['Company’s report, branch auditor, members', 'Turned the order round.', 'The branch report has to come first.'], ['Branch report, Registrar, report to the members', 'Named a wrong receiver.', 'The Registrar gets no branch report from the branch auditor.']),
  scene('The branch report came in with a clean opinion. Later it turns out that the branch auditor had been careless. Does the company’s auditor answer for this carelessness?', 'As a rule no, if there was no reason to doubt the work', 'Each auditor answers for the own work. The company’s auditor must still use care in relying on others and in dealing with their reports.', ['Yes, always, as the final report is signed by one auditor', 'Made one auditor answer for all others.', 'The branch auditor has an own duty.'], ['No, never, whatever signs of trouble there were', 'Went too far the other way.', 'Clear signs of poor work cannot be ignored.'], ['Yes, but only if the branch is in another state', 'Invented a condition.', 'The place of the branch plays no part.']),
  scene('A company opens an office abroad with 200 sales a day. The board asks whether the audit of this office can be left out, “as it follows foreign law”. What is right?', 'It has to be audited, here or by a person qualified there', 'Section 143(8) covers branches abroad. The company’s auditor or a person qualified under the law of that country does the audit.', ['It can be left out, as Indian law ends at the border', 'Overlooked that the branch belongs to the company.', 'Its figures are in the company’s accounts.'], ['It can be left out, if the board signs its accounts', 'Took a signature for an audit.', 'The board cannot replace the auditor.'], ['It has to be audited by the tax office of that country', 'Named an authority with another task.', 'The section names auditors.']),
];
const branchCases = sceneTemplate({ id: 'U11.branch-cases', conceptId: 'c2', difficulty: 'medium', scenes: BRCASES, hints: ['The branch is a part of the company. Who reports to whom?'] });

// ---------------------------------------------------------------- c3

const good = classifyTemplate({
  id: 'U11.for-or-against-joint-audit',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    skill: { label: 'For it: more knowledge in one audit', means: 'The auditors bring together what each of them knows.' },
    speed: { label: 'For it: large work done in time', means: 'More hands finish the audit of a large company in time.' },
    cost: { label: 'Against it: more cost', means: 'Several firms cost more than one, and a small company gains little.' },
    gap: { label: 'Against it: friction and gaps', means: 'Work may be left between the auditors, or their cooperation may fail.' },
  },
  ask: 'Which point for or against a joint audit does this show?',
  hints: ['Is it an advantage or a drawback?', 'Is it about knowledge, time, money or cooperation?'],
  items: [
    item('One firm knows insurance, the other knows shipping. The company does both.', 'skill', 'speed', 'Each firm audits what it knows best.'),
    item('A hard question on a new kind of contract is settled in an hour, as one of the auditors has seen it before.', 'skill', 'speed', 'The experience of one helps the others.'),
    item('Three firms test 400 branches, and the report is ready before the meeting.', 'speed', 'skill', 'The work is shared, so it is finished in time.'),
    item('The accounts of a very large company close on 31 March. With four firms at work, the audit ends in May.', 'speed', 'skill', 'Many hands make the time shorter.'),
    item('A shop with two employees asks two firms and pays twice for work that one person could do.', 'cost', 'gap', 'For a small business the second firm brings little and costs much.'),
    item('Both firms bill for reading the same papers on the company.', 'cost', 'skill', 'Some work has to be done by each firm, and it is paid twice.'),
    item('Each firm thought that the other would test the loans to directors. Nobody did.', 'gap', 'cost', 'An area of common concern was left between the two.'),
    item('An old and famous firm does not listen to the young firm beside it.', 'gap', 'speed', 'Pride spoils the cooperation.'),
    item('Two firms wait for each other’s papers for weeks, and the work stands still.', 'gap', 'cost', 'Poor cooperation slows the work down.'),
  ],
});

const PLAN: Scene[] = [
  scene('Two firms have been appointed as joint auditors. What should they do before the audit begins, under SA 299 (Revised)?', 'Agree on one strategy and plan, and on who does what', 'The joint auditors set up the overall strategy and the plan together, before the work starts.', ['Start at once, and compare the results at the end', 'Skipped the common plan.', 'Without it some areas are done twice and others not at all.'], ['Let the client draw up the plan for both of them', 'Handed the plan to the audited company.', 'The plan is the task of the auditors.'], ['Choose the older firm, which then decides alone', 'Made one auditor the chief.', 'Joint auditors stand side by side.']),
  scene('Joint auditors divide the work by areas. What do they do with this division?', 'Write it down, sign it, and tell those in charge of the company', 'The paper on the division is signed by all joint auditors and communicated to those charged with governance.', ['Keep it to themselves, so that nobody can object', 'Hid the division.', 'Those in charge of the company should know who does what.'], ['Leave it unwritten, as firms trust each other', 'Relied on memory.', 'If a quarrel arises, only a paper shows who had to do what.'], ['Print it in place of the audit report', 'Took the wrong paper.', 'The members receive the report.']),
  scene('While testing sales, Firm A finds a contract that changes the value of the stock. Firm B is auditing the stock. What does Firm A have to do?', 'Tell Firm B in writing before the audit is completed', 'A joint auditor communicates matters that are relevant to the areas of the others in writing, before the audit is completed.', ['Nothing, as stock belongs to the part of Firm B', 'Used the division as an excuse for silence.', 'Relevant matters have to be passed on.'], ['Change the value of the stock without a word', 'Worked in the area of the other firm.', 'Firm B has to judge the stock.'], ['Mention it to the client and leave it there', 'Told the wrong person only.', 'Firm B needs the information for its own work.']),
  scene('Which matter is usually NOT divided among joint auditors, but looked at by all of them?', 'Whether the accounts disclose what the law asks for', 'Presentation and disclosure of the accounts as a whole concern all joint auditors.', ['The count of the stock in the store at Nagpur', 'Named a task that fits one firm.', 'A single store can well be given to one firm.'], ['The test of the pay sheets for the month of May', 'Named a task that fits one firm.', 'It is a clearly bounded piece of work.'], ['The check of invoices of one single branch', 'Named a task that fits one firm.', 'Work is often divided by branches.']),
  scene('How do joint auditors deal with the letter on the terms of the engagement under SA 299 (Revised)?', 'They agree on common terms in one common letter', 'The revised standard asks for a common engagement letter, and for common written representations from the management.', ['Each firm sends a letter with terms of its own', 'Kept the engagement apart.', 'The revised standard asks for a common letter.'], ['They send no letter, as the Act says everything', 'Dropped the letter.', 'The terms of the engagement are still put in writing.'], ['The company writes the letter to the Registrar', 'Named the wrong writer and receiver.', 'The letter passes between auditors and company.']),
  scene('Firm A audited the plants in the north, Firm B those in the south. Must Firm A repeat some of the tests of Firm B to be sure?', 'No, it may assume that Firm B followed the standards', 'A joint auditor may rely on the others for their parts. A review of their work is not needed.', ['Yes, one half of them as a sample', 'Invented a duty.', 'The standard asks for no such repeat.'], ['Yes, all of them, as both sign the report', 'Doubled the whole work.', 'Then the division would be useless.'], ['No, as errors in the south do not matter', 'Reached the right end by a wrong road.', 'They matter, and Firm B answers for finding them.']),
  scene('Work can often be divided by branches or departments. What can joint auditors do if a company works as one single unit?', 'Divide by items of the accounts, or by periods', 'Assets, liabilities, income and expenses can be shared out, or the months of the year.', ['Give up the joint audit, as no division is possible', 'Gave up too early.', 'There are other ways to divide the work.'], ['Ask the company to split itself into two units', 'Changed the client to suit the audit.', 'The audit adapts to the company.'], ['Let one firm work and the other firm sign', 'Separated work and signature.', 'Each joint auditor has to do audit work.']),
  scene('Before the report is signed, joint auditors hold a last meeting. What is it for under SA 299 (Revised)?', 'To discuss the conclusions that shape the report', 'They discuss and exchange their conclusions before they finalise the report.', ['To divide the work of the year that is over', 'Placed the division at the end.', 'The work is divided at the start.'], ['To let the client choose the friendlier firm', 'Gave the client a choice of opinions.', 'The report is the task of the auditors.'], ['To draw lots on who takes the blame', 'Made a joke of the liability.', 'The standard says who answers for what.']),
];
const plan = sceneTemplate({ id: 'U11.planning-together', conceptId: 'c3', difficulty: 'medium', scenes: PLAN, hints: ['Think of the start, the work and the end of a joint audit.'] });

const JF: Fact[] = [
  fact('Two or more auditors who report together on one company make a joint audit.', 'Two or more auditors who audit different companies of a group make a joint audit.', 'A joint audit is one audit of one entity by several auditors.'),
  fact('Members of a company may resolve that more than one auditor makes the audit.', 'Members of a company may never appoint more than one auditor.', 'Section 139(3) gives them this choice.'),
  fact('The division of work among joint auditors is put in writing.', 'The division of work among joint auditors is agreed by word of mouth only.', 'SA 299 (Revised) asks for a signed paper.'),
  fact('A joint auditor who disagrees may give a separate opinion.', 'A joint auditor who disagrees has to follow the majority.', 'Nobody has to sign an opinion that is not the own one.'),
  fact('A branch auditor and a joint auditor are two different things.', 'A branch auditor is another word for a joint auditor.', 'A branch auditor reports to the company’s auditor. Joint auditors report to the members together.'),
  fact('A joint audit suits very large companies better than small ones.', 'A joint audit suits small companies better than very large ones.', 'The extra cost pays only where the work is large.'),
  fact('Joint auditors rely on each other for the parts that were divided.', 'Joint auditors test each other’s parts a second time.', 'Each may assume that the others have followed the standards.'),
];
const tf = tfTemplate({ id: 'U11.tf-several-auditors', conceptId: 'c3', difficulty: 'easy', facts: JF, hints: ['One audit by several, or several audits?'] });

// ---------------------------------------------------------------- c4

const answers = classifyTemplate({
  id: 'U11.who-answers',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    a: { label: 'Firm A only', means: 'Firm A answers alone for the work that was given to Firm A.' },
    b: { label: 'Firm B only', means: 'Firm B answers alone for the work that was given to Firm B.' },
    both: { label: 'Both firms, jointly and severally', means: 'They answer together for what was not divided or was decided together.' },
    none: { label: 'Neither of the two firms', means: 'Without a fault of the auditors nobody has to answer.' },
  },
  ask: 'Firm A audits income and expenses, Firm B audits assets and liabilities. The paper on this division is signed. Who answers for this fault under SA 299 (Revised)?',
  hints: ['Was the matter divided, or was it common?', 'Is there a fault at all?'],
  items: [
    item('A large false sale was overlooked, as the tests of sales were done without care.', 'a', 'both', 'Sales belong to income, the part of Firm A.'),
    item('Private costs of a director were booked as travel, and the tests of expenses missed clear signs.', 'a', 'b', 'Expenses are the part of Firm A.'),
    item('The wages were tested on a sample from which the riskiest unit had been left out by an assistant of Firm A.', 'a', 'both', 'The carrying out of the tests in this part is the task of Firm A.'),
    item('Nobody of the team wrote to the bank, and a deposit in the balance sheet does not exist.', 'b', 'both', 'Deposits are assets, the part of Firm B.'),
    item('A loan from a supplier was missing in the balance sheet, though the papers of Firm B mentioned it.', 'b', 'a', 'Liabilities are the part of Firm B.'),
    item('The stock count was watched by a trainee of Firm B who slept.', 'b', 'both', 'Stock is an asset, the part of Firm B.'),
    item('Notes that the law demands are missing in the accounts, and neither firm said so.', 'both', 'a', 'Presentation and disclosure of the accounts are a common matter.'),
    item('The two firms agreed that no tests of cash were needed. That was a bad decision on the extent of the work.', 'both', 'b', 'A decision that was taken together is answered for together.'),
    item('Firm A had told Firm B in writing of a doubtful contract. Both agreed that it was harmless, and both were careless.', 'both', 'a', 'A matter that was put to all, and on which they agreed, is a common one.'),
    item('The audit report leaves out a statement that the Act demands.', 'both', 'b', 'The form and content of the report concern all who sign it.'),
    item('A perfect forgery deceived everybody, although all tests were made with due care.', 'none', 'both', 'An error that stays hidden in spite of due care is nobody’s fault.'),
  ],
});

const REPORT: Scene[] = [
  scene('Firm A thinks that the stock is overvalued. Firms B and C disagree. The talks lead to nothing. How do the three report?', 'Firm A gives a separate opinion, B and C report together', 'A joint auditor is not bound by the majority. Each report then refers to the other one.', ['All three sign the view of the two', 'Let the majority decide on an opinion.', 'Nobody has to sign what the own judgement rejects.'], ['The client decides which view goes to the members', 'Let the audited company choose.', 'The opinion belongs to the auditors.'], ['No report is given until all three agree', 'Left the members without a report.', 'The standard provides for separate reports.']),
  scene('Firm A and Firm B have given separate reports on the same accounts. How does a member who reads only one of them learn of the other?', 'Each report refers to the separate report of the other firm', 'SA 299 (Revised) asks for this reference in an Other Matter paragraph.', ['The member has to ask at the general meeting', 'Left the reader without help.', 'The report itself has to point to the other one.'], ['The Registrar writes to each member', 'Invented a letter.', 'The reference stands in the reports.'], ['The company joins both reports into one text', 'Let the client change the reports.', 'The reports stay as the auditors wrote them.']),
  scene('Work was never divided on paper. Firm B now says that a missed fraud was “in the part of Firm A”. How do the two stand?', 'They answer together, as undivided work is common work', 'Without a proof of the division, the work counts as carried out by all of them.', ['Firm A answers alone, as Firm B says so', 'Took a claim for a proof.', 'Only a written division would show it.'], ['Firm B answers alone, as it raised the matter', 'Punished the one who speaks.', 'Who raised it plays no part.'], ['Nobody answers, as the duty was not clear', 'Let the gap free both.', 'An unclear division is a fault of both.']),
  scene('The two firms decided together to test 60 items. Firm A then tested only 20 of its 60 and hid it. Who answers for the error that was missed in the other 40?', 'Firm A, as the carrying out was its own task', 'For the decision on the extent both answer. For doing the agreed tests in the own part, each firm answers alone.', ['Both firms, as they had fixed the number together', 'Mixed up the decision and its execution.', 'The number was right. Firm A did not keep to it.'], ['Firm B, as it should have counted the tests of Firm A', 'Gave Firm B a duty of review.', 'A joint auditor need not review the other’s work.'], ['Neither firm, as 20 items are a sample as well', 'Let Firm A change the plan alone.', 'The agreed extent was 60.']),
  scene('Two firms are joint auditors for the first time. The board says, “We shall treat Firm A as the chief auditor, and Firm B as its helper.” What is wrong with this?', 'Joint auditors stand side by side, and each reports to the members', 'There is no chief among joint auditors. A helper who works under another auditor is something else.', ['Nothing, as the board may rank its auditors', 'Gave the board a power over the auditors.', 'Both are appointed by the members with the same office.'], ['Firm B should be the chief, being the younger firm', 'Turned the rank round.', 'There is no rank at all.'], ['The Registrar has to choose the chief auditor', 'Invented an act of the Registrar.', 'There is no chief to choose.']),
  scene('In the final talk Firm B learns of a weak point in the part of Firm A. It keeps silent, “as that is not our part”. The accounts are wrong because of it. Is Firm B safe?', 'No, as it knew of it and signed the common report', 'The division protects a firm for work it did not do. It does not protect a firm that knows of a wrong and signs in silence.', ['Yes, as each firm answers only for its own part', 'Stopped at the general rule.', 'Firm B knew the matter before it signed.'], ['Yes, as the talk was not written down', 'Relied on the lack of a proof.', 'The duty does not depend on a paper.'], ['No, as each firm answers for every error of the other', 'Reached the right end by a wrong road.', 'As a rule each firm answers for the own part only.']),
  scene('Firm A finds a matter in the area of Firm B only after the common report has been signed and sent out. Firm A tells Firm B at once. Does Firm B answer for not having dealt with it in the report?', 'As a rule no, as it could not know of it in time', 'Firm B relied on the division and on the information that it had before the end of the audit.', ['Yes, as Firm B signed the same report', 'Took the signature for full knowledge.', 'For divided work each firm answers for the own part.'], ['Yes, as Firm B should have asked every day', 'Invented a duty.', 'Each joint auditor may rely on the others to pass on what matters.'], ['As a rule no, as a report can never be corrected', 'Reached the right end by a wrong road.', 'There are rules for facts that come to light later.']),
  scene('A foreign bank wants a report by “one firm only”, but the company has two joint auditors. The company proposes that Firm A signs for both without asking Firm B. What is right?', 'Each joint auditor has to sign for itself', 'The report is an opinion of each of them. One firm cannot give the opinion of the other.', ['Firm A may sign, as both did the audit', 'Let one speak for the other without a power.', 'Each firm signs the own opinion.'], ['Firm A may sign, if the bank agrees', 'Let a third person decide.', 'The bank cannot give the signature of Firm B.'], ['Only the company may sign the audit report', 'Let the client sign the opinion.', 'The auditors sign it.']),
];
const report = sceneTemplate({ id: 'U11.joint-report-cases', conceptId: 'c4', difficulty: 'complex', scenes: REPORT, hints: ['Which part was divided, and what was known to whom?', 'Is somebody bound by the majority?'] });

export const severalTemplates = asTwoMarks(branch, trueBranch, branchCases, good, plan, tf, answers, report);
