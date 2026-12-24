/** U02 templates, first half: who makes the standards and what force they have (c1), the family of pronouncements (c2) and how and why a standard is made (c3). */
import { asTwoMarks, classifyTemplate, fact, factTemplate, item, matchTemplate, scene, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './U01.shared';

// ---------------------------------------------------------------- c1

const FORCE: Fact[] = [
  fact('The Companies Act, 2013 orders every auditor of a company to comply with the auditing standards.', 'The Companies Act, 2013 leaves it to each auditor of a company whether to follow the auditing standards.', 'The order stands in section 143(9), so a breach is a breach of law and not only of good practice.'),
  fact('The Central Government may prescribe auditing standards as recommended by ICAI, after the advice of the NFRA.', 'The Central Government may prescribe auditing standards only if SEBI has drafted them.', 'Section 143(10) names ICAI as the body that recommends, and the National Financial Reporting Authority as the one that examines.'),
  fact('Until the government notifies auditing standards, those specified by ICAI count as the auditing standards.', 'Until the government notifies auditing standards, a company audit needs no standards at all.', 'The proviso to section 143(10) fills the gap in this way.'),
  fact('The standards are drafted by the Auditing and Assurance Standards Board of ICAI.', 'The standards are drafted by the audit committee of each company.', 'The Board, known as the AASB, prepares them for the Council of ICAI.'),
  fact('The standards are issued under the authority of the Council of ICAI.', 'The standards are issued under the authority of the stock exchanges.', 'The Board drafts, and the Council decides.'),
  fact('An auditor who departs from a requirement in a rare case has to record the reason and what was done instead.', 'An auditor who departs from a requirement in a rare case need not leave any record of it.', 'SA 230 asks for this record, so that a reviewer can see that the aim of the requirement was still met.'),
  fact('The Indian standards are based on those of the International Auditing and Assurance Standards Board, fitted to Indian law.', 'The Indian standards may not take any notice of the international standards on auditing.', 'ICAI, a member of the world body of accountants, brings the two into line as far as Indian law and usage allow.'),
  fact('The standards apply to the audit of a small company as well as a large one.', 'The standards apply only to the audit of listed companies.', 'The amount of work differs, but the standards are the same.'),
  fact('A standard on auditing guides the auditor; an accounting standard guides those who prepare the accounts.', 'A standard on auditing guides those who prepare the accounts; an accounting standard guides the auditor only.', 'SA 230, for instance, is about audit papers. AS 2 is about the value of stock.'),
  fact('Following the standards helps an auditor to answer a charge of negligence.', 'Following the standards is of no help to an auditor who is charged with negligence.', 'They show what a careful auditor is expected to do. The file can then prove that it was done.'),
];
const force = factTemplate({ id: 'U02.true-of-their-force', conceptId: 'c1', difficulty: 'easy', about: 'the Standards on Auditing in India', facts: FORCE, hints: ['Who drafts, who issues, and which law orders the auditor to follow?'] });
const forceTf = tfTemplate({ id: 'U02.tf-force-of-standards', conceptId: 'c1', difficulty: 'easy', facts: FORCE, hints: ['Think of section 143 of the Companies Act, 2013.'] });

const DUTY: Scene[] = [
  scene(
    'The auditor of a small private company says, “The standards are for large companies. I use my own methods here.” Is this right?',
    'No, the duty to follow the standards holds for every company audit',
    'The Act speaks of every auditor. For a small client the same standards lead to less work and shorter papers.',
    ['Yes, a small company may be audited without any standards', 'Tied the duty to size.', 'The Act makes no such exception.'],
    ['Yes, if the shareholders agree to it in a general meeting of the company', 'Let the client waive a duty set by law.', 'Members cannot release the auditor from the Act.'],
    ['No, but only because the company may be listed later', 'Gave a reason that does not count.', 'The duty holds now, whatever the future brings.'],
  ),
  scene(
    'For a certain audit the government has not notified any auditing standard. Which standards must the auditor of the company follow?',
    'Those that ICAI has specified',
    'The proviso to section 143(10) says so in plain words, and it covers the time until a notification comes.',
    ['None, until the government has notified a standard', 'Overlooked the proviso.', 'The Act does not leave a gap.'],
    ['Those of any country that the auditor may prefer', 'Allowed a free choice.', 'The Act names the body whose standards count.'],
    ['Those that the board of the company writes for itself', 'Let the client set the rules for its auditor.', 'The auditor would then not be independent of the board.'],
  ),
  scene(
    'In a rare case, one step that a standard requires would not work. The auditor reaches the same aim by another test. What else must be done?',
    'Record in the file the reason and how the other test met the aim',
    'A departure is possible in rare cases, but a reviewer must be able to see why and what took its place.',
    ['Nothing, since the aim of the standard was reached', 'Left no trace of the departure.', 'Without a record nobody can tell a considered step from a missed one.'],
    ['Ask the management of the client to approve the other test in writing', 'Gave the choice of audit tests to the client.', 'The choice belongs to the auditor.'],
    ['Give an adverse opinion on the accounts of the client', 'Mixed up the auditor’s method with a fault in the accounts.', 'The accounts may be quite right.'],
  ),
  scene(
    'An auditor is charged with negligence, because a fraud was found two years after the audit. Which fact helps the auditor most?',
    'The papers show that the standards were followed with care',
    'An audit cannot promise to find every fraud. The question is whether the auditor did what the standards ask.',
    ['The client had praised the auditor for quick and friendly work', 'Took a friendly client for a proof of care.', 'Speed may even point the other way.'],
    ['The fee was too low for a careful audit', 'Offered an excuse.', 'An auditor who takes the work must do it by the standards.'],
    ['The fraud was found by somebody else first', 'Named a fact that proves nothing.', 'It does not show whether the audit was careful.'],
  ),
  scene(
    'A trainee asks which rules say how the stock of a shop should be valued in its accounts. Where should the trainee look?',
    'In the accounting standards, since this is about preparing accounts',
    'Value of stock is a matter for the accounts. How the auditor tests the stock is a matter for the Standards on Auditing.',
    ['In SA 500, since audit evidence covers all of stock', 'Took a rule on evidence for a rule on value.', 'SA 500 is about how the auditor gets evidence.'],
    ['In SQC 1, since it covers the quality of the stock', 'Misread the word quality.', 'SQC 1 is about the quality of the work of audit firms.'],
    ['In SA 300, since the value of stock has to be planned in advance', 'Took a rule on audit plans for a rule on value.', 'SA 300 is about planning the audit.'],
  ),
  scene(
    'The NFRA has sent the government its advice on a revised auditing standard. Nothing has been notified yet. May auditors of companies treat the advice as binding?',
    'No, it binds only when it has been notified under the Act',
    'The authority advises. Until a notification is made, the standards specified by ICAI go on.',
    ['Yes, advice of the NFRA is law from the day it is sent', 'Took advice for law.', 'The Act gives the power to prescribe to the Central Government.'],
    ['Yes, but only for companies with foreign shareholders', 'Invented a class of companies.', 'The Act does not divide companies in this way.'],
    ['No, since the NFRA has no part in auditing standards', 'Left out the role that the Act gives it.', 'Its recommendations are to be examined before standards are prescribed.'],
  ),
  scene(
    'A large audit firm wants to save time, and drops all written plans, as “good auditors do not need them”. What is the most serious objection?',
    'The standards require a written strategy and plan for every audit',
    'SA 300 asks for an overall strategy and a plan, and both have to be recorded.',
    ['Clients like to see long plans before they pay', 'Gave a reason of business.', 'The plan serves the audit and not the client’s taste.'],
    ['Plans are needed only when the audit team is new', 'Made the plan depend on the team.', 'Known clients change, and so do their risks.'],
    ['Plans must be filed with the government at the end of each year', 'Invented a filing.', 'The plan stays in the auditor’s file.'],
  ),
  scene(
    'An auditor followed all standards and gave a clean opinion. A client asks for the names of the standards that were “switched off to save cost”. What is the right reply?',
    'None was left out; a standard that has no bearing is simply not needed',
    'Each standard that is relevant to the audit applies in full. One on joint audits, for example, has no bearing when there is a single auditor.',
    ['Those on planning, as the client was already known', 'Treated a standard as optional.', 'Planning is needed each year.'],
    ['Those on fraud, as the managers seemed honest', 'Let an impression replace a duty.', 'The risk of fraud must be considered in every audit.'],
    ['Those on documents, as the accounts were short', 'Tied the file to the length of the accounts.', 'The work must be recorded in every audit.'],
  ),
];
const duty = sceneTemplate({ id: 'U02.must-it-be-followed', conceptId: 'c1', difficulty: 'medium', scenes: DUTY, hints: ['Section 143 of the Act: who must follow, and whose standards are they?'] });

// ---------------------------------------------------------------- c2

const family = classifyTemplate({
  id: 'U02.which-family',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    sa: { label: 'Standards on Auditing (SAs)', means: 'SAs are for the audit of historical financial information.' },
    sre: { label: 'Standards on Review Engagements (SREs)', means: 'SREs are for reviews of historical financial information, which give less assurance than an audit.' },
    sae: { label: 'Standards on Assurance Engagements (SAEs)', means: 'SAEs are for assurance on matters other than historical financial information, such as forecasts.' },
    srs: { label: 'Standards on Related Services (SRSs)', means: 'SRSs are for agreed procedures and for compiling accounts, where no assurance is given.' },
    sqc: { label: 'Standard on Quality Control (SQC)', means: 'The SQC is about the system of quality in the firm as a whole.' },
  },
  ask: 'Which group of standards of ICAI covers this?',
  hints: ['Audit, review, other assurance, no assurance at all, or the firm itself?'],
  items: [
    item('The yearly accounts of a company are examined, and an opinion on their true and fair view is given.', 'sa', 'sre', 'It is an audit of accounts of the past.'),
    item('A trust has its balance sheet for last year audited.', 'sa', 'sae', 'An audit of past financial information falls here, whatever the kind of client.'),
    item('Debtors on 31 March are audited by themselves, for a lender.', 'sa', 'srs', 'It is an audit of one item of past accounts, for which the 800 series of this group has a standard.'),
    item('Unaudited results of a quarter are looked at through questions and comparisons, and a conclusion in negative form is given.', 'sre', 'sa', 'It is a review of past figures and not an audit.'),
    item('A small firm wants moderate assurance on last year’s accounts, at less cost than an audit.', 'sre', 'srs', 'Moderate assurance on past accounts is what a review gives.'),
    item('A bank asks for a report on a borrower’s profit forecast for the next three years.', 'sae', 'sre', 'A forecast is not historical, so neither audit nor review standards fit.'),
    item('A payroll provider wants a report on the design and working of its controls, which its customers can use.', 'sae', 'sa', 'The subject is controls and not past accounts.'),
    item('A prospectus shows figures as if two companies had merged earlier. A report is given on how these figures were put together.', 'sae', 'srs', 'These are pro forma figures and not real past results.'),
    item('A client asks an accountant to compile its accounts from the ledger, with no opinion.', 'srs', 'sre', 'Compiling uses accounting skill and gives no assurance.'),
    item('A buyer and an accountant agree on five steps to be carried out on the stock list. The accountant reports only what was found.', 'srs', 'sae', 'These are agreed procedures. The reader draws the conclusion.'),
    item('A firm of auditors sets up rules for taking on clients, training its staff and checking finished files.', 'sqc', 'sa', 'The rules concern the whole firm and not one audit.'),
    item('Partners of an audit firm set a policy on how long all its files are kept, and who checks that it is obeyed.', 'sqc', 'srs', 'A policy for all work of the firm belongs to its quality control.'),
  ],
});

const pieces = matchTemplate({
  id: 'U02.match-pronouncement',
  conceptId: 'c2',
  difficulty: 'medium',
  intro: 'Match each pronouncement of ICAI with its use.',
  heads: ['Pronouncement', 'Use'],
  hints: ['A review gives less assurance than an audit, and related services give none.'],
  pairs: [
    ['SA, numbered 100 to 999', 'Audit of historical financial information'],
    ['SRE, numbered 2000 to 2699', 'Review of historical financial information'],
    ['SAE, numbered 3000 to 3699', 'Assurance on other matters, such as a forecast'],
    ['SRS, numbered 4000 to 4699', 'Agreed procedures and the compiling of accounts'],
    ['SQC 1', 'Quality of all the work of a firm'],
    ['Guidance Note', 'Help in applying standards or on matters of an industry'],
    ['General Clarification', 'Settling a doubt that has come up about a standard'],
    ['Exposure draft', 'A proposed text on which comments are invited'],
  ],
});

const FAMILY: Fact[] = [
  fact('Engagement Standards is the common name for the SAs, SREs, SAEs and SRSs.', 'Engagement Standards is another name for the accounting standards.', 'Each of these four groups fits one type of engagement of a professional accountant.'),
  fact('SQC 1 applies to a firm as a whole, for all services that the Engagement Standards cover.', 'SQC 1 applies only to the audit of banks.', 'It asks the firm for a system: leadership, ethics, clients, people, performance and monitoring.'),
  fact('A review under the SREs gives less assurance than an audit under the SAs.', 'A review under the SREs gives more assurance than an audit under the SAs.', 'Fewer tests lead to a weaker conclusion, given in negative form.'),
  fact('An engagement to compile accounts gives no assurance.', 'An engagement to compile accounts gives the same assurance as an audit.', 'The accountant puts the figures together and does not verify them.'),
  fact('A Guidance Note gives help, while a standard sets requirements.', 'A Guidance Note sets requirements, while a standard only gives help.', 'Members are expected to follow a Guidance Note unless there is a good reason, but it does not have the force of a standard.'),
  fact('A report on a profit forecast falls under the SAEs.', 'A report on a profit forecast falls under the SAs.', 'The SAs deal with financial information of the past.'),
  fact('SAs carry numbers from 100 to 999.', 'SAs carry numbers from 4000 to 4699.', 'The higher ranges belong to reviews, other assurance and related services.'),
  fact('SAs in the 500s are about audit evidence, and those in the 700s about conclusions and reports.', 'SAs in the 500s are about reports, and those in the 700s about audit evidence.', 'The hundreds follow the course of an audit, from general duties through planning and evidence to the report.'),
  fact('SA 220 looks at the quality of one audit, SQC 1 at the quality of the whole firm.', 'SA 220 looks at the quality of the whole firm, SQC 1 at the quality of one audit.', 'The engagement partner answers for one audit. The firm answers for its system.'),
];
const familyStatements = statementsTemplate({ id: 'U02.statements-on-the-family', conceptId: 'c2', difficulty: 'complex', about: 'the pronouncements of ICAI on auditing', facts: FAMILY, hints: ['Which engagement, how much assurance, and whose quality?'] });
const forceStatements = statementsTemplate({ id: 'U02.statements-on-force', conceptId: 'c1', difficulty: 'complex', about: 'the making and the force of auditing standards', facts: [...FORCE.slice(1, 9), ...FAMILY.slice(4, 5)], hints: ['Separate the body that drafts, the one that issues, the one that advises and the one that notifies.'] });

// ---------------------------------------------------------------- c3

const steps = classifyTemplate({
  id: 'U02.who-takes-this-step',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    board: { label: 'Auditing and Assurance Standards Board', means: 'The Board chooses the subjects, issues the exposure draft and settles the final draft.' },
    group: { label: 'Study group or task force', means: 'The study group helps the Board by preparing the first draft.' },
    public: { label: 'Members of ICAI and others who comment', means: 'Members and other readers send their comments on the exposure draft.' },
    council: { label: 'Council of ICAI', means: 'The Council considers the final draft, may change it, and issues the standard.' },
  },
  ask: 'Who takes this step when ICAI makes a standard on auditing?',
  hints: ['Subject, first draft, comments, final draft, issue: who stands behind each?'],
  items: [
    item('Finding the areas in which a standard is needed, and deciding which comes first', 'board', 'council', 'Choosing subjects and their order is the first task of the Board.'),
    item('Sending out an exposure draft of the proposed standard', 'board', 'public', 'The draft goes out from the Board, so that others can comment.'),
    item('Going through the comments and settling the final draft', 'board', 'council', 'The Board weighs the comments before it sends the draft on.'),
    item('Reviewing older standards to see whether they need a change', 'board', 'group', 'Keeping the standards up to date is one of the Board’s tasks.'),
    item('Writing the first draft on a subject that has been assigned to it', 'group', 'board', 'A small team with knowledge of the subject prepares it.'),
    item('Studying one subject closely, as a small team, to help those who will settle the text', 'group', 'public', 'This is why study groups are set up.'),
    item('Pointing out, from daily practice, that a proposed paragraph will not work for small firms', 'public', 'group', 'Comments from practice are what the exposure draft is for.'),
    item('Writing to say that a word in the exposure draft can be read in two ways', 'public', 'board', 'It is a comment on the proposed text.'),
    item('Approving the standard, so that it is issued under its authority', 'council', 'board', 'The standard gets its authority from this body.'),
    item('Making last changes to the final draft in consultation with the Board, and issuing it', 'council', 'public', 'The last word within ICAI lies here.'),
  ],
});

const PURPOSE: Fact[] = [
  fact('Standards make the work of different auditors more alike, so that reports can be trusted in the same way.', 'Standards make the work of different auditors less alike, so that reports cannot be compared.', 'A reader does not know how each auditor works. A common minimum gives the reports a common worth.'),
  fact('Standards lower audit risk, but do not remove it.', 'Standards remove audit risk completely.', 'Careful work makes a wrong opinion less likely. Some risk remains in every audit.'),
  fact('Standards leave room for the professional judgement of the auditor.', 'Standards leave no room for the professional judgement of the auditor.', 'They say what has to be achieved. How large a sample should be, for instance, is for the auditor to judge.'),
  fact('An exposure draft lets members and others comment before a standard is final.', 'An exposure draft is sent out for comments after a standard has come into force.', 'Comments can improve a text only while it can still be changed.'),
  fact('International standards, Indian law and business usage are all considered in the drafting.', 'Indian law and business usage are left out of account in the drafting.', 'A text that did not fit Indian law could not be followed here.'),
  fact('The Board that drafts the standards includes members from outside the profession, such as regulators and industry.', 'The Board that drafts the standards has members from one audit firm only.', 'A wide membership brings in the views of those who use audit reports.'),
  fact('A clear standard helps a trainee to know what is expected.', 'A standard is of use only to a partner, and never to a trainee.', 'The standards are a ready guide to the steps of an audit.'),
  fact('Standards protect the public, who cannot check the work of an auditor.', 'Standards protect the auditor alone and have nothing to do with the public.', 'Trust in reports rests on knowing that a minimum has been observed.'),
];
const purpose = factTemplate({ id: 'U02.why-and-how-made', conceptId: 'c3', difficulty: 'medium', about: 'the purpose and the making of auditing standards', facts: PURPOSE, hints: ['Whom does a common minimum of work help?'] });

export const forceTemplates = asTwoMarks(force, forceTf, duty, family, pieces, familyStatements, forceStatements, steps, purpose);
