/**
 * U01 templates, first half: what an audit is (c1), how it stands beside accounting and investigation (c2),
 * its aims (c3) and the principles that guide the auditor (c4).
 */
import { asTwoMarks, classifyTemplate, fact, factTemplate, item, pickTemplate, scene, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './U01.shared';

// ---------------------------------------------------------------- c1

const NATURE: Fact[] = [
  fact('An audit ends in an opinion given by an independent person.', 'An audit ends in a guarantee given by an independent person.', 'The auditor tests and judges. Nobody who tests samples and weighs estimates can promise that every figure is right.'),
  fact('An audit can be made of a body that does not aim at profit.', 'An audit can be made only of a body that aims at profit.', 'Schools, trusts and clubs have accounts too, and those who give the money want an independent view of them.'),
  fact('An audit weighs evidence, and is more than ticking entries against vouchers.', 'An audit is complete when every entry has been ticked against a voucher.', 'A voucher may itself be false. The auditor asks whether the evidence is relevant, reliable and enough.'),
  fact('What is audited must be checked against some standard or set of rules.', 'What is audited need not be checked against any standard or set of rules.', 'Without a yardstick, such as the accounting standards and the law, there is nothing to agree or disagree with.'),
  fact('An audit may look at information that is not financial, such as compliance with a law.', 'An audit can look at financial information and at nothing else.', 'Cost, secretarial and environmental audits are examples of a wider subject.'),
  fact('The auditor should be both competent and independent in mind.', 'The auditor should be competent, but need not be independent in mind.', 'A skilled opinion that is bent to please somebody is worth no more than an unskilled one.'),
  fact('The accounts belong to the management, and only the opinion belongs to the auditor.', 'The accounts belong to the auditor once the opinion has been given on them.', 'Management prepares the accounts and answers for them, before the audit and after it.'),
  fact('Evidence for an audit comes from the books and also from outside the business.', 'Evidence for an audit comes from the books alone.', 'A bank or a customer can confirm a balance, and what they say does not depend on the client’s own staff.'),
  fact('The word audit goes back to a Latin word that means “to hear”.', 'The word audit goes back to a Latin word that means “to count”.', 'In early times the accounts were read out, and the auditor listened and asked questions. The word is audire.'),
  fact('Audits grew in importance when owners stopped running large businesses themselves.', 'Audits lost importance when owners stopped running large businesses themselves.', 'Owners who hand their money to managers need somebody independent to look at the managers’ account of it.'),
];
const nature = factTemplate({ id: 'U01.true-of-an-audit', conceptId: 'c1', difficulty: 'easy', about: 'the nature of an audit', facts: NATURE, hints: ['Who gives the opinion, on whose accounts, and on what basis?'] });
const natureTf = tfTemplate({ id: 'U01.tf-nature-of-an-audit', conceptId: 'c1', difficulty: 'easy', facts: NATURE, hints: ['An audit gives an opinion after weighing evidence.'] });

// ---------------------------------------------------------------- c2

const WORK = classifyTemplate({
  id: 'U01.whose-work-is-it',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    accounting: { label: 'Accounting', means: 'Accounting records transactions and prepares the statements.' },
    audit: { label: 'Auditing of the yearly accounts', means: 'The yearly audit examines finished statements so as to give an opinion on them.' },
    investigation: { label: 'Investigation', means: 'An investigation looks into a special question for the person who asks it.' },
    internal: { label: 'Internal check by the staff', means: 'Internal check is the daily routine in which one employee’s work is proved by another’s.' },
  },
  ask: 'What kind of work is this?',
  hints: ['Is a record made, an opinion formed on the year, a special question answered, or daily work cross-checked?'],
  items: [
    item('The sales of the day are entered in the books and posted to the customers’ accounts.', 'accounting', 'internal', 'Transactions are being recorded.'),
    item('A trial balance is taken out and a balance sheet is drawn up from it.', 'accounting', 'audit', 'The statements are being prepared, not examined.'),
    item('Depreciation for the year is worked out and entered.', 'accounting', 'audit', 'An entry is being made. Someone else will examine it later.'),
    item('An independent firm examines the balance sheet of a company and reports to its shareholders whether it is true and fair.', 'audit', 'investigation', 'An opinion on the statements of the year goes to the owners.'),
    item('Balances of the year are confirmed with banks and customers before an opinion is given on the accounts.', 'audit', 'internal', 'Evidence is gathered for an opinion on the yearly accounts.'),
    item('Stock records of a company are tested, so that its members can be told if the accounts can be relied on.', 'audit', 'investigation', 'The aim is an opinion on the accounts for the members.'),
    item('A person who wants to buy a mill has its profits of five years studied, to settle a price.', 'investigation', 'audit', 'The question is special, the period is five years, and the answer is for the buyer.'),
    item('Cash is missing from a branch, and an expert is asked to find out how much was taken, by whom and in what way.', 'investigation', 'internal', 'The work begins with a suspicion and answers one question.'),
    item('A bank asks for a study of whether a borrower can repay, before it lends.', 'investigation', 'audit', 'It serves one decision of the bank and is not an opinion on a year’s accounts.'),
    item('Before a new partner joins a firm, the partner’s adviser goes through its true earnings and hidden debts.', 'investigation', 'accounting', 'The study serves the new partner’s decision.'),
    item('One clerk writes the receipt, and another compares the day’s receipts with the cash paid into the bank.', 'internal', 'audit', 'The work of one employee proves the work of another, as part of the routine.'),
    item('The storekeeper counts the goods received, and the accounts clerk pays only for the number counted.', 'internal', 'accounting', 'The daily work is arranged so that one step checks the other.'),
  ],
});

const BESIDE: Fact[] = [
  fact('An audit follows a set of standards; the steps of an investigation depend on the question asked.', 'An investigation follows the same set of standards as an audit, step by step.', 'An investigator goes as deep as the question needs, and no fixed set of steps would suit every question.'),
  fact('An audit of accounts covers one year as a rule; an investigation may go back several years.', 'An investigation covers one year as a rule; an audit of accounts goes back several years.', 'An audit report is on the statements of a year. A buyer or a court may need a longer view.'),
  fact('An auditor keeps a questioning mind, but does not begin with the belief that somebody is dishonest.', 'An auditor begins with the belief that somebody is dishonest.', 'Doubt is kept alive in an audit without accusing anyone. An investigation of a theft, by contrast, starts from a suspicion.'),
  fact('Accounting comes to an end where the audit of the accounts begins.', 'The audit of the accounts comes to an end where accounting begins.', 'Accounts must exist before anybody can examine them.'),
  fact('The accountant answers to the management; the auditor of a company reports to its members.', 'The accountant of a company reports to its members; the auditor answers to the management.', 'The members are the owners. They need a view that does not come from those who run the company.'),
  fact('An investigator often looks for evidence that settles the matter; much audit evidence only persuades.', 'An auditor must have evidence that settles every matter; an investigator needs none.', 'An audit has to end in reasonable time and at reasonable cost, so it rests on evidence that is good enough to rely on.'),
  fact('Preparing the financial statements is the duty of management, not of the auditor.', 'Preparing the financial statements is the duty of the auditor, not of management.', 'An auditor who prepared the accounts would be giving an opinion on the auditor’s own work.'),
  fact('An investigation may be asked for by a buyer, a lender or a partner, and not only by the owners.', 'An investigation can be asked for only by the owners of the business.', 'Anybody with a lawful reason and consent, or a power given by law, may have a matter looked into.'),
  fact('An auditor must know accounting well, though the work draws on logic and evidence as much as on accounts.', 'An auditor needs no knowledge of accounting, since the work is about evidence.', 'It is not possible to judge accounts without knowing how they should be prepared.'),
];
const beside = factTemplate({ id: 'U01.beside-accounting-and-investigation', conceptId: 'c2', difficulty: 'medium', about: 'accounting, auditing and investigation', facts: BESIDE, hints: ['Compare the aim, the period, the evidence and the person who gets the report.'] });

// ---------------------------------------------------------------- c3

const AIMS: Fact[] = [
  fact('The main aim of a financial audit is an opinion on whether the accounts show a true and fair view.', 'The main aim of a financial audit is to find every fraud and error in the books.', 'Fraud and error matter because they can make the accounts untrue. Finding each of them is not the purpose.'),
  fact('An auditor aims at reasonable assurance, which is a high level but not a complete one.', 'An auditor aims at complete assurance that no figure is wrong.', 'Samples, estimates and the chance of a well-hidden fraud leave some doubt that no audit can remove.'),
  fact('A misstatement is material if it could influence what users decide on the basis of the accounts.', 'A misstatement is material only if it is larger than the profit of the year.', 'A small amount can matter a great deal, for example when it turns a loss into a profit.'),
  fact('An error that turns a loss into a profit can be material even if the amount is small.', 'An error can be material only if the amount is large.', 'The nature of an item counts as well as its size.'),
  fact('Preventing and detecting fraud is first of all the duty of management and of those who govern the entity.', 'Preventing and detecting fraud is first of all the duty of the auditor.', 'They run the business and its controls all the year round. The auditor looks for fraud that makes the accounts materially wrong.'),
  fact('An auditor has to plan for the risk that fraud has made the accounts materially wrong.', 'An auditor may leave the risk of fraud out of the plan and look only for errors.', 'Reasonable assurance covers material misstatement from fraud as well as from error.'),
  fact('An error is not intended; a fraud is.', 'A fraud is not intended; an error is.', 'Intention is what separates the two. The amount involved may be the same.'),
  fact('Reporting the findings is part of the auditor’s overall aim, beside forming the opinion.', 'Forming the opinion is the whole aim; reporting it is left to the management.', 'An opinion that nobody hears is of no use to those who rely on the accounts.'),
  fact('What is material for a small shop may not be material for a large mill.', 'The same amount in rupees is material for every business, large or small.', 'Materiality is a matter of judgement in the light of the size and the nature of the business.'),
  fact('An opinion on the accounts does not assure anybody that the company will do well in future.', 'An opinion that the accounts are true and fair assures the reader that the company will do well in future.', 'The opinion is on the statements of the year. It does not promise success or praise the management.'),
];
const aims = factTemplate({ id: 'U01.aims-of-an-audit', conceptId: 'c3', difficulty: 'medium', about: 'the aims of a financial audit', facts: AIMS, hints: ['Opinion first. How sure can an auditor be, and about how large a misstatement?'] });
const aimStatements = statementsTemplate({ id: 'U01.statements-on-aims', conceptId: 'c3', difficulty: 'complex', about: 'an audit of financial statements', facts: [...AIMS, ...NATURE.slice(0, 3)], hints: ['Watch for “every”, “only” and “complete”.'] });

const MATERIAL: Scene[] = [
  scene(
    'The draft accounts of a company show a profit of ₹ 40,000. The auditor finds that an expense of ₹ 65,000 was left out. Turnover is ₹ 30 crore. How should the auditor see this error?',
    'As material, because it turns a loss into a profit',
    'The true result is a loss of ₹ 25,000. A reader who sees a profit is misled, however small the sum is beside the turnover.',
    ['As not material, because it is tiny beside the turnover', 'Looked at size alone.', 'What an error does to the message of the accounts counts too.'],
    ['As not material, because it was an honest mistake', 'Took intention for importance.', 'Whether an error was meant does not change its effect on the reader.'],
    ['As material, because every error in the books is material', 'Treated all errors alike.', 'Most small slips do not influence anybody.'],
  ),
  scene(
    'A clerk typed ₹ 540 in place of ₹ 450 for postage. The profit of the company is ₹ 9 crore. What should the auditor do about it?',
    'Mention it so that it can be put right, and go on with the opinion',
    'A slip of ₹ 90 would not influence anybody who reads these accounts. It is worth correcting, and has no effect on the opinion.',
    ['Say in the report that the accounts are not true and fair', 'Took every error for a material one.', 'The opinion is about misstatements that matter to users.'],
    ['Refuse to sign until every voucher of the year is checked', 'Asked for complete assurance.', 'Checking everything would cost far more than it is worth.'],
    ['Report the clerk to the government for fraud', 'Took an error for a fraud.', 'Nothing here shows an intention to deceive.'],
  ),
  scene(
    'After a clean audit report a shareholder finds that a cashier stole ₹ 8,000 over the year. The company has a turnover of ₹ 200 crore. The shareholder says that the audit has failed. What is the best reply?',
    'It has not failed on this account, as an audit does not aim to find every theft',
    'The audit gives reasonable assurance about misstatements that are material. A theft of ₹ 8,000 does not change what these accounts tell the reader.',
    ['It has failed, as finding theft is the main aim of an audit', 'Put the secondary aim first.', 'The main aim is the opinion on the accounts as a whole.'],
    ['It has not failed, as fraud is never the concern of an auditor', 'Went too far the other way.', 'A fraud that makes the accounts materially wrong is very much the concern of an auditor.'],
    ['It has failed, as a clean report is a guarantee of every figure', 'Took an opinion for a guarantee.', 'The report speaks of a true and fair view and not of exact figures.'],
  ),
  scene(
    'During an audit, three sales invoices of March turn out to have no delivery notes. The manager says, “Trust me, the goods went out.” What does professional scepticism ask of the auditor?',
    'To look for other evidence that the goods were delivered',
    'Scepticism means a questioning mind. A statement by the person concerned is a beginning, and it needs support from another source.',
    ['To accept the word of the manager, who should know best', 'Trusted without evidence.', 'A manager may be mistaken, or may gain from higher sales.'],
    ['To treat the manager as dishonest and stop the audit', 'Turned a questioning mind into an accusation.', 'Missing papers can have an innocent cause. The auditor finds out first.'],
    ['To leave the invoices alone, as the amounts are in the books', 'Took the books as proof of themselves.', 'The entry is just what has to be supported.'],
  ),
  scene(
    'The auditor of a school trust finds that ₹ 12 lakh spent on a trustee’s house was booked as “repairs to the school”. The trust spends ₹ 80 lakh a year. What is this?',
    'A fraud that is material to the accounts of the trust',
    'The false description was meant to hide a private use. It is also large beside the spending of the trust, and those who give money would care about it.',
    ['An error that is material to the accounts of the trust', 'Missed the intention.', 'The wrong heading was chosen to hide what the money was used for.'],
    ['A fraud that is not material, as the total spent is correct', 'Looked at the total only.', 'What the money was spent on matters to the readers.'],
    ['An error that is not material, as repairs are allowed', 'Took the label for the truth.', 'The house of a trustee is not the school.'],
  ),
  scene(
    'A director tells the auditor, “We pay you, so you must make sure that no fraud ever happens here.” What is the right answer?',
    'Preventing fraud is the duty of the management, through its controls',
    'The company runs its own business and controls. The auditor plans to find misstatements that are material, and reports on what is found.',
    ['That is so, and the auditor will prevent fraud from now on', 'Took over a duty of the management.', 'An auditor who comes in from outside cannot guard the business day by day.'],
    ['Neither the auditor nor the company can do anything about fraud', 'Gave up a duty that both have in part.', 'Controls prevent much fraud, and an audit may bring some of it to light.'],
    ['Fraud is a matter for the police, so the auditor ignores it', 'Left out the effect of fraud on the accounts.', 'A material fraud makes the accounts untrue.'],
  ),
  scene(
    'Two auditors discuss how sure they must be before they sign. Which view is right?',
    'As sure as good evidence allows, although some doubt always remains',
    'This is what reasonable assurance means. It is a high level, reached by enough good evidence, and it is never complete.',
    ['Completely sure, since the public relies on the report', 'Asked for what no audit can give.', 'Estimates, samples and hidden collusion leave a small doubt.'],
    ['A little more sure than not, since an audit is only an opinion', 'Set the level too low.', 'An opinion must rest on strong evidence, not on a bare likelihood.'],
    ['As sure as the management is, since it knows the business', 'Borrowed the view of the management.', 'The value of an audit lies in a view of its own.'],
  ),
  scene(
    'A company left out a note that it lost a licence without which it cannot work next year. All figures of the year are correct. Can the accounts be materially misstated?',
    'Yes, as leaving out what users need is a misstatement too',
    'A reader would decide differently if the loss of the licence were known. A disclosure that is missing can mislead as much as a wrong figure.',
    ['No, as a misstatement can only be a wrong figure', 'Forgot the notes to the accounts.', 'The notes are part of the financial statements.'],
    ['No, as the matter concerns the next year only', 'Overlooked its effect on readers now.', 'Whether the company can go on is of the first importance to them.'],
    ['Yes, but only if the management left it out on purpose', 'Made intention a condition.', 'A material misstatement can come from error as well as from fraud.'],
  ),
];
const material = sceneTemplate({ id: 'U01.material-or-not', conceptId: 'c3', difficulty: 'medium', scenes: MATERIAL, hints: ['Would a reader decide differently? And who is meant to do what?'] });

// ---------------------------------------------------------------- c4

const PRINCIPLES = {
  integrity: { label: 'Integrity', means: 'Integrity means being straightforward and honest in the work and in what is said about it.' },
  objectivity: { label: 'Objectivity and independence', means: 'Objectivity and independence mean that no interest, tie or pressure bends the judgement.' },
  competence: { label: 'Competence and due care', means: 'Competence and due care mean having the skill for the work and doing it with diligence.' },
  secrecy: { label: 'Confidentiality', means: 'Confidentiality means that what is learnt in the work is not passed on or used without a right to do so.' },
} as const;
const PRINCIPLE_ITEMS = [
  item('An auditor holds shares in a client company and hopes that the price will rise.', 'objectivity', 'integrity', 'A money interest in the client may bend the judgement.', 'Holding shares in the company that one audits'),
  item('The finance head of the client is the auditor’s brother.', 'objectivity', 'secrecy', 'A family tie makes it hard to judge the brother’s work freely.', 'Auditing accounts prepared by one’s own brother'),
  item('A client says that the fee will be doubled if the report is a clean one.', 'objectivity', 'integrity', 'The fee gives the auditor an interest in one result.', 'Agreeing to a fee that depends on a clean report'),
  item('An audit firm accepts the audit of a bank, though none of its people know anything about banks.', 'competence', 'integrity', 'Nobody in the firm has the skill that the work needs.', 'Taking on a bank audit without anybody who knows banks'),
  item('A trainee is sent alone to audit a large plant, and nobody looks at the work afterwards.', 'competence', 'objectivity', 'Work must be given to people who can do it, and must be supervised.', 'Leaving a trainee’s work without any review'),
  item('An auditor has not read any change in the standards for six years.', 'competence', 'integrity', 'Skill has to be kept up to date.', 'Working by standards that were replaced years ago'),
  item('An auditor tells a friend about a merger that a client has not made public.', 'secrecy', 'integrity', 'Information learnt in the audit has been passed on without a right to do so.', 'Telling a friend of a client’s secret merger'),
  item('Working papers with the wage list of a client are left open in a café.', 'secrecy', 'competence', 'What was learnt in the work has been laid open to strangers.', 'Leaving a client’s wage list open in a café'),
  item('An auditor uses the customer list of one client to help another.', 'secrecy', 'objectivity', 'Information of one client has been used for somebody else.', 'Passing one client’s customer list to another client'),
  item('An auditor writes in the file that a count of stock was attended, when nobody went.', 'integrity', 'competence', 'The file states something that the auditor knows to be false.', 'Noting a stock count that nobody attended'),
  item('An auditor finds a serious misstatement and hides it behind words that nobody can understand.', 'integrity', 'secrecy', 'The report is meant to mislead. This is not being straightforward.', 'Hiding a known misstatement behind vague words'),
  item('An auditor puts an earlier date on a report, so that it seems to have been signed in time.', 'integrity', 'competence', 'The date is known to be false.', 'Putting a false date on the report'),
] as const;
const principle = classifyTemplate({
  id: 'U01.which-principle-is-broken',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: PRINCIPLES,
  items: PRINCIPLE_ITEMS,
  ask: 'Which principle of professional conduct is most directly in danger here?',
  hints: ['Is it a false statement, a tie or interest, a lack of skill or care, or a secret passed on?'],
});
const principlePick = pickTemplate({
  id: 'U01.pick-the-breach',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: PRINCIPLES,
  items: PRINCIPLE_ITEMS,
  asks: {
    integrity: 'Which of these is most directly a breach of integrity?',
    objectivity: 'Which of these is most directly a threat to the independence of the auditor?',
    competence: 'Which of these is most directly a breach of competence and due care?',
    secrecy: 'Which of these is most directly a breach of confidentiality?',
  },
  hints: ['Name the principle that each option offends, then choose.'],
});

export const natureTemplates = asTwoMarks(nature, natureTf, WORK, beside, aims, aimStatements, material, principle, principlePick);
