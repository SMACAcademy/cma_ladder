/** U18 templates, first part: what section 143 (c1) and rule 11 (c2) ask, and to whom CARO 2020 applies (c3). */
import type { McqQuestion } from '@/content/types';
import { cell, rupees, val } from '../C/costing.shared';
import { asTwoMarks, classifyTemplate, computedTextTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, scene, sceneTemplate, tfTemplate, type Fact, type Scene } from './U01.shared';
import { caroGrounds, CRORE, PRIVATE, SMALL, type Company, type Ground, type Tie } from './U18.law';

const LAKH = 1_00_000;

// ---------------------------------------------------------------- c1

const ACT: Fact[] = [
  fact('The auditor states whether all information and explanations needed for the audit were sought and obtained.', 'The auditor states whether the directors were polite when they were asked for information.', 'Section 143(3)(a) asks for it. If something was refused, the effect on the accounts is stated as well.'),
  fact('The auditor states whether the company has kept proper books of account under the law.', 'The auditor states whether the books of account were kept by a chartered accountant.', 'Section 143(3)(b) asks about the books, and about proper returns from branches that were not visited.'),
  fact('The auditor states whether the yearly statements agree with the books of account.', 'The auditor states whether the balance sheet agrees with the forecast of the board.', 'Section 143(3)(d) asks for this link between the statements and the books.'),
  fact('The auditor states whether the accounts comply with the accounting standards.', 'The auditor states whether the directors know the accounting standards by heart.', 'Section 143(3)(e) asks about the accounts, not about the people.'),
  fact('The auditor states whether any director is disqualified under section 164(2).', 'The auditor states whether any shareholder is disqualified under section 164(2).', 'Section 143(3)(g) asks for it. A director is disqualified, for instance, if a company fails to file its accounts for three years.'),
  fact('The auditor states any adverse remark on the keeping of the accounts.', 'The auditor keeps any adverse remark on the keeping of the accounts for a private letter.', 'Section 143(3)(h) wants the members to learn of it.'),
  fact('The auditor’s comments on matters that harm the working of the company belong in the report.', 'The auditor’s comments on matters that harm the working of the company are left out of the report.', 'Section 143(3)(f) asks for such observations.'),
  fact('The report under section 143 says whether the accounts give a true and fair view.', 'The report under section 143 says whether the shares of the company are worth buying.', 'Section 143(2) asks for this opinion. Advice to investors is no part of an audit report.'),
  fact('If an answer required by section 143 is negative or qualified, the report gives the reasons.', 'If an answer required by section 143 is negative or qualified, the reasons are told to the board only.', 'Section 143(4) asks for the reasons in the report itself.'),
];
const act = factTemplate({ id: 'U18.true-of-section-143', conceptId: 'c1', difficulty: 'easy', about: 'the report under section 143 of the Companies Act', facts: ACT, hints: ['What would a member of the company want to know from the auditor?'] });
const actTf = tfTemplate({ id: 'U18.tf-section-143', conceptId: 'c1', difficulty: 'easy', facts: ACT, hints: ['Think of who reads the report and what it is about.'] });

const source = classifyTemplate({
  id: 'U18.which-rule-asks',
  conceptId: 'c1',
  difficulty: 'medium',
  cats: {
    inquiry: { label: 'Section 143(1): inquire, and report only if there is something to say', means: 'Section 143(1) lists six matters into which the auditor inquires, such as loans, book entries and personal expenses.' },
    always: { label: 'Section 143(3): state it in every report', means: 'Section 143(3) lists what every report states, such as proper books and disqualified directors.' },
    rule: { label: 'Rule 11 of the audit rules: state it in every report', means: 'Rule 11 adds pending litigations, foreseeable losses, the investor fund, funds passed on, dividend and the audit trail.' },
    caro: { label: 'CARO 2020: state it if the Order applies', means: 'CARO 2020 asks for a statement on matters such as title deeds, stock checks, statutory dues and defaults.' },
  },
  ask: 'Under which provision does the auditor of a company deal with this question?',
  hints: ['Section 143(3) is about information, books, standards, directors and controls.', 'CARO goes into the detail of single items.'],
  items: [
    item('Have personal expenses been charged to the company’s revenue?', 'inquiry', 'caro', 'It is one of the six inquiries. A comment is made only if the result calls for one.'),
    item('Are loans and advances that rest on security properly secured, on terms that do not harm the company?', 'inquiry', 'caro', 'It is the first of the six inquiries.'),
    item('Do transactions that exist only as book entries harm the interests of the company?', 'inquiry', 'always', 'It is one of the six inquiries.'),
    item('Was cash really received for shares that the books show as allotted for cash?', 'inquiry', 'rule', 'It is the last of the six inquiries.'),
    item('Has the company kept proper books of account as required by law?', 'always', 'inquiry', 'Every report answers it.'),
    item('Is any director disqualified from being appointed as a director?', 'always', 'rule', 'Every report answers it, with section 164(2) in mind.'),
    item('Do the accounts comply with the accounting standards?', 'always', 'caro', 'Every report answers it.'),
    item('Do the notes disclose the effect of pending litigations on the financial position?', 'rule', 'always', 'It is the first point of rule 11.'),
    item('Was there a delay in paying unclaimed amounts into the Investor Education and Protection Fund?', 'rule', 'caro', 'Rule 11 asks for it, and not the Order.'),
    item('Does the accounting software keep an edit log that ran all through the year?', 'rule', 'caro', 'The audit trail was added to rule 11.'),
    item('Does the dividend paid in the year comply with section 123?', 'rule', 'always', 'Rule 11 asks for it.'),
    item('Are the title deeds of immovable properties held in the name of the company?', 'caro', 'rule', 'It is part of clause (i) of the Order.'),
    item('Has the management physically verified the stock at reasonable intervals?', 'caro', 'always', 'It is part of clause (ii) of the Order.'),
    item('Are provident fund and tax dues paid regularly?', 'caro', 'inquiry', 'It is clause (vii) of the Order.'),
    item('Has the company defaulted in repaying a loan to a lender?', 'caro', 'rule', 'It is clause (ix) of the Order.'),
  ],
});

// ---------------------------------------------------------------- c2

const RULE: Scene[] = [
  scene('Malhar Foods Ltd. has three court cases pending. The notes describe two of them. The third could cost a material amount. What does the auditor do under rule 11?', 'Report that the effect of pending litigations is not fully disclosed', 'Rule 11(a) asks whether the accounts disclose the effect of pending litigations on the financial position.', ['Report that all is well, since two of the three are disclosed', 'Went by the number of cases.', 'The missing case is material.'], ['Report nothing, since a court will decide the matter', 'Waited for the outcome.', 'The rule is about cases that are still open.'], ['Report the case to the court that is dealing with it', 'Wrote to the wrong reader.', 'The report is for the members of the company.']),
  scene('A company used software with an edit log from August only. Up to July the log was switched off. The year began on 1 April. What does the auditor report?', 'That the audit trail did not operate throughout the year', 'Rule 11(g) asks whether the log ran all year long, for each transaction in the software.', ['That the audit trail was in order, as it runs at the year end', 'Looked at the last day only.', 'The rule covers the whole year.'], ['That the accounts are not true and fair for this reason', 'Drew a conclusion that does not follow.', 'The accounts can be right all the same. The point has its own place in the report.'], ['That nothing need be said, as four months are not material', 'Applied materiality to a yes-or-no question.', 'The rule asks for the whole year.']),
  scene('A company lent ₹ 6 crore to a trading firm, which was to pass it on at once to a person named by the company. The notes are silent. Which point of rule 11 is touched?', 'The representations on funds passed on through intermediaries', 'Rule 11(e) asks for the management’s statements on funds that go to, or come from, others through a middle person, and for the auditor’s tests of them.', ['The point on material losses that can be foreseen on contracts', 'Took a chain of loans for a contract at a loss.', 'Nothing is said of a long-term contract.'], ['The point on dividends and section 123', 'Took a loan for a dividend.', 'Nothing was distributed to members.'], ['The point on the Investor Education and Protection Fund', 'Was misled by the word “fund”.', 'That point is about unclaimed amounts due to investors.']),
  scene('Unclaimed dividend of an old year had to go to the Investor Education and Protection Fund by 10 October. The company paid it on 20 December. What follows for the report?', 'The delay is stated in the report under rule 11', 'Rule 11(c) asks whether there has been any delay in this transfer.', ['Nothing, as the amount was paid before the year end', 'Asked only whether it was paid.', 'The rule asks whether it was paid late.'], ['The opinion on the accounts becomes an adverse one', 'Mixed a legal answer with the opinion.', 'The accounts may be right all the same.'], ['The auditor pays the interest and claims it back', 'Gave the auditor a duty of the company.', 'The auditor reports and does not pay.']),
  scene('A builder has a contract of five years that is sure to end in a heavy loss. No provision has been made, although the accounting standard asks for it. What does the auditor do?', 'Says so under rule 11, and considers the effect on the opinion', 'Rule 11(b) asks whether provision was made for material foreseeable losses on long-term contracts. The missing provision is also a misstatement.', ['Waits until the contract has ended after five years', 'Put off a loss that is already certain.', 'The loss can be foreseen now.'], ['Mentions it under rule 11 and leaves the opinion as it is', 'Stopped half way.', 'A material misstatement affects the opinion too.'], ['Asks the customer of the builder to pay a higher price', 'Took over the business of the client.', 'The auditor reports on the accounts.']),
  scene('A company declared a final dividend on 5 August. The amount went into the separate bank account for it only on 28 August. Where does the auditor deal with this?', 'Under rule 11, as to compliance with section 123', 'Section 123 asks that the amount goes into a separate bank account within five days of the declaration. Rule 11(f) asks whether dividend declared or paid in the year complies with this section.', ['Nowhere, as the dividend was for the profit of last year', 'Went by the year of the profit.', 'The rule speaks of dividend declared or paid during the year.'], ['Under CARO, among the statutory dues of the company', 'Took a dividend for a tax.', 'Dividend is owed to members, and rule 11 deals with it.'], ['Under key audit matters, as in the report on every company', 'Mixed up two parts of the report.', 'The question is whether a law was complied with.']),
  scene('The management writes to the auditor that no money was received from outsiders on the terms that it is passed on to others. What more does rule 11 ask of the auditor?', 'To test the statement and say whether anything speaks against it', 'The auditor reports the representation, and also that suitable procedures have shown no material misstatement in it.', ['To copy the statement, as the management is responsible for it', 'Relied on words alone.', 'The rule expects procedures of the auditor.'], ['To send the statement on to the persons who gave the money', 'Invented a duty.', 'The members read the result in the report.'], ['To refuse the statement, as representations are not allowed', 'Rejected a paper that the rule itself asks for.', 'The representation is required, but it is not enough.']),
  scene('Two companies are audited by the same firm. One is a small company, the other a listed one. In which reports do the points of rule 11 appear?', 'In both reports, as rule 11 makes no exception for size', 'Rule 11 adds to section 143(3) for all companies. CARO is the Order that leaves out some companies.', ['In the report of the listed company only', 'Carried over a limit from another rule.', 'Size and listing play no part in rule 11.'], ['In the report of the small company only', 'Turned the matter round.', 'Rule 11 holds for all companies.'], ['In neither, as rule 11 is meant for cost auditors', 'Took it for another audit.', 'It is about the report on the yearly accounts.']),
  scene('The audit trail ran all year. In January someone with full rights changed 40 entries directly in the database, and the log shows nothing of it. What does the auditor report under rule 11?', 'That the audit trail was tampered with, and the facts found', 'Rule 11(g) asks not only whether the log was running, but also whether it was tampered with.', ['That the audit trail was in order, as it was never switched off', 'Answered one of three questions.', 'A log that can be evaded has not done its work.'], ['That 40 entries are too few to be worth a word', 'Applied materiality to a yes-or-no question.', 'The rule asks whether it happened.'], ['That the software has to be replaced by the auditor', 'Took over the management.', 'The auditor reports, and the company acts.']),
  scene('To save space, a company deleted the audit trail of 2024-25 in the following winter. What does the auditor say in the report for 2025-26?', 'That the audit trail was not preserved as the law asks', 'The books are kept for eight years under section 128(5), and the log goes with them. Rule 11(g) asks about this as well.', ['Nothing, as the log of the year under audit is complete', 'Looked at one year only.', 'Preservation concerns the years before.'], ['Nothing, as a log may be deleted after the yearly meeting', 'Invented a time limit.', 'Section 128(5) names eight years.'], ['That the accounts of 2024-25 have to be audited again', 'Drew a conclusion that does not follow.', 'The report states the missing log.']),
  scene('A small trading company has no court cases, no long-term contracts and nothing to pay to the Investor Education and Protection Fund. What does the report say under rule 11?', 'That there was nothing of the kind, point by point', 'The auditor answers each point. A plain “none” tells readers that the matter was looked at.', ['Nothing, as only faults are mentioned under rule 11', 'Used the rule for section 143(1).', 'Rule 11 asks for a statement in any case.'], ['That rule 11 does not apply to small companies', 'Carried over an exception from CARO.', 'Rule 11 holds for all companies.'], ['That the directors will answer these points later', 'Passed the task on.', 'It is the auditor who answers.']),
  scene('On 31 March one of five directors is disqualified under section 164(2). The accounts are right. Where does the auditor tell this?', 'In the answers under section 143(3) of the Act', 'Clause (g) asks whether any director is disqualified from being appointed under section 164(2).', ['In the basis for a qualified opinion', 'Took a fact about a person for an error in the accounts.', 'The accounts are right.'], ['In an emphasis of matter on the board', 'Used a paragraph for something the Act asks for.', 'The Act has a place for this answer.'], ['Nowhere, as the board chooses its members', 'Overlooked a clause of the Act.', 'It asks about each director.']),
];
const rule = sceneTemplate({ id: 'U18.rule-11-cases', conceptId: 'c2', difficulty: 'medium', scenes: RULE, hints: ['Rule 11: litigations, foreseeable losses, investor fund, funds passed on, dividend, audit trail.'] });

const RULE_FACTS: Fact[] = [
  fact('Rule 11 asks whether the accounts disclose the effect of pending litigations.', 'Rule 11 asks whether the company has won its pending litigations.', 'What counts is the disclosure of their effect on the financial position.'),
  fact('Rule 11 asks whether provision was made for material foreseeable losses on long-term contracts.', 'Rule 11 asks whether provision was made for all losses of the next ten years.', 'The point covers contracts, including derivative contracts, and only losses that can be foreseen.'),
  fact('Rule 11 asks whether amounts due to the Investor Education and Protection Fund were paid in time.', 'Rule 11 asks whether the auditor has paid into the Investor Education and Protection Fund.', 'Amounts that investors have not claimed go there after the time laid down in the Act.'),
  fact('Rule 11 asks whether dividend declared or paid in the year complies with section 123.', 'Rule 11 asks whether dividend paid in the year was higher than in other companies.', 'Section 123 lays down from which profits a dividend may come, and that its amount goes into a separate bank account within five days.'),
  fact('Rule 11 asks whether the accounting software has an edit log that ran all through the year.', 'Rule 11 asks whether the accounting software was the cheapest on the market.', 'The log shows who changed an entry, when, and how.'),
  fact('Rule 11 asks whether the audit trail was tampered with and whether it was preserved.', 'Rule 11 asks whether the audit trail was deleted after the audit to save space.', 'The log is kept as long as the law asks for the records to be kept.'),
  fact('Rule 11 applies to the report on every company, small or large.', 'Rule 11 applies only to the report on listed companies.', 'The rule has no list of exempt companies, unlike CARO.'),
  fact('The auditor tests the management’s statement on funds passed on through intermediaries.', 'The auditor accepts the management’s statement on funds passed on through intermediaries untested.', 'Rule 11 asks for procedures that the auditor finds reasonable.'),
];
const ruleTrue = factTemplate({ id: 'U18.true-of-rule-11', conceptId: 'c2', difficulty: 'easy', about: 'rule 11 of the Companies (Audit and Auditors) Rules, 2014', facts: RULE_FACTS, hints: ['Every point is a question on the accounts or on compliance, not on business success.'] });

// ---------------------------------------------------------------- c3

const outside = pickTemplate({
  id: 'U18.outside-the-order',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    out: { label: 'CARO 2020 does not apply', means: 'The Order leaves out banks, insurers, section 8 companies, one person companies, small companies and some private companies.' },
    in: { label: 'CARO 2020 applies', means: 'The Order applies to every company that is not on its list of exceptions.' },
  },
  asks: { out: 'To which of these does CARO 2020 NOT apply?', in: 'To which of these does CARO 2020 apply?' },
  hints: ['Banks and insurers have regulators of their own. Who else is left out?'],
  items: [
    item('A banking company', 'out', 'in', 'Banks report under their own law and to the Reserve Bank.'),
    item('An insurance company', 'out', 'in', 'Insurers have a regulator and forms of their own.'),
    item('A company licensed under section 8 to run a charity', 'out', 'in', 'Section 8 companies are named among the exceptions.'),
    item('A one person company', 'out', 'in', 'One person companies are named among the exceptions.'),
    item('A small company as defined in the Act', 'out', 'in', 'Small companies are named among the exceptions.'),
    item('A listed company that makes tyres', 'in', 'out', 'No exception covers it.'),
    item('An unlisted public company with a turnover of ₹ 3 crore', 'in', 'out', 'A public company is never a small company, and the limits for private companies do not help it.'),
    item('A foreign company with a branch office in India', 'in', 'out', 'The Order names foreign companies as covered.'),
    item('A private company that is a subsidiary of a listed company', 'in', 'out', 'A subsidiary is no small company, and the exception for private companies leaves out subsidiaries of public companies.'),
    item('A Government company that runs mines', 'in', 'out', 'State ownership is no exception.'),
    item('A public company that lends money and is no bank', 'in', 'out', 'The exception is for banks. A finance company is covered.'),
    item('A public company that generates electricity', 'in', 'out', 'It has special accounts, but no exception in the Order.'),
  ],
});

const TIE = 'Tie to another company';
const CAPITAL = 'Paid-up share capital';
const RESERVES = 'Reserves and surplus';
const LOANS = 'Highest bank borrowings on any day of the year';
const LAST = 'Turnover of the year before';
const REVENUE = 'Total revenue of the year';
const TIES: Record<Tie, string> = { none: 'None', private: 'Subsidiary of another private company', public: 'Subsidiary of a public company' };
const VERDICT: Record<Ground, string> = {
  small: 'No, since it is a small company under the Act',
  within: 'No, since it keeps all three limits for private companies',
  funds: 'Yes, since its capital and reserves are too high',
  borrowings: 'Yes, since its bank borrowings were too high',
  revenue: 'Yes, since its revenue of the year is too high',
  public: 'Yes, since its holding company is a public company',
};
const WHY: Record<Ground, string> = {
  small: `It has no tie to another company, a paid-up capital up to ${rupees(SMALL.capital)} and a turnover of the year before up to ${rupees(SMALL.turnover)}. That makes it a small company, and the Order leaves out small companies whatever their loans or reserves.`,
  within: `As a subsidiary it cannot be a small company. But its holding company is private, capital and reserves together and the borrowings are up to ${rupees(PRIVATE.funds)} each, and the revenue is up to ${rupees(PRIVATE.revenue)}.`,
  funds: `As a subsidiary it cannot be a small company. Its capital and reserves together are above ${rupees(PRIVATE.funds)}, and one limit crossed is enough.`,
  borrowings: `As a subsidiary it cannot be a small company. Its bank borrowings were above ${rupees(PRIVATE.borrowings)} on at least one day, and one limit crossed is enough.`,
  revenue: `As a subsidiary it cannot be a small company. Its revenue is above ${rupees(PRIVATE.revenue)}, and one limit crossed is enough.`,
  public: 'A subsidiary cannot be a small company, and the exception for private companies does not cover a subsidiary of a public company. Its size plays no part.',
};
const applies = computedTextTemplate({
  id: 'U18.does-the-order-apply',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const want = rng.pick(['small', 'within', 'funds', 'borrowings', 'revenue', 'public'] as const);
    const c: Company = {
      tie: want === 'small' ? 'none' : want === 'public' ? 'public' : 'private',
      capital: rng.int(20, 55) * LAKH,
      reserves: rng.int(8, 38) * LAKH,
      borrowings: rng.int(30, 92) * LAKH,
      lastTurnover: rng.int(500, 900) * LAKH,
      revenue: rng.int(520, 960) * LAKH,
    };
    if (want === 'small') Object.assign(c, { capital: rng.int(15, 80) * 10 * LAKH, reserves: rng.int(20, 90) * 10 * LAKH, borrowings: rng.int(11, 60) * 10 * LAKH, lastTurnover: rng.int(15, 80) * CRORE, revenue: rng.int(16, 90) * CRORE });
    if (want === 'funds') c.reserves = PRIVATE.funds - c.capital + rng.int(5, 30) * LAKH;
    if (want === 'borrowings') c.borrowings = PRIVATE.borrowings + rng.int(8, 90) * LAKH;
    if (want === 'revenue') c.revenue = PRIVATE.revenue + rng.int(40, 500) * LAKH;
    if (c.capital + c.reserves === PRIVATE.funds || (want === 'funds' && c.reserves > PRIVATE.funds * 0.95)) return null;
    if (caroGrounds(c).length !== 1 || caroGrounds(c)[0] !== want) return null;
    const slip: Record<Ground, readonly [string, string]> = {
      small: ['Took a subsidiary for a small company.', 'The Act does not let a subsidiary or a holding company be a small company.'],
      within: want === 'small' ? ['Applied the three limits, which are crossed here.', 'The company is left out for another reason: it is a small company.'] : want === 'public' ? ['Overlooked the public holding company.', 'The exception with the three limits is closed to a subsidiary of a public company.'] : ['Overlooked a limit that is crossed.', WHY[want]],
      funds: ['Stopped at capital and reserves.', `Together they are ${rupees(c.capital + c.reserves)}. ${want === 'small' ? 'A small company is left out whatever its reserves.' : `The limit is ${rupees(PRIVATE.funds)}.`}`],
      borrowings: ['Stopped at the borrowings.', `They were ${rupees(c.borrowings)} at most. ${want === 'small' ? 'A small company is left out whatever its loans.' : `The limit is ${rupees(PRIVATE.borrowings)}.`}`],
      revenue: ['Stopped at the revenue.', `It is ${rupees(c.revenue)}. ${want === 'small' ? 'A small company is left out by its turnover of the year before.' : `The limit is ${rupees(PRIVATE.revenue)}.`}`],
      public: [want === 'small' ? 'Saw a holding company where there is none.' : 'Took the holding company for a public one.', want === 'small' ? 'The table shows no tie.' : 'It is a private company.'],
    };
    const key: Ground = want === 'small' ? rng.pick(['borrowings', 'revenue'] as const) : want === 'within' ? 'small' : want === 'public' ? 'within' : 'within';
    const rest = rng.shuffle((Object.keys(VERDICT) as Ground[]).filter((g) => g !== want && g !== key)).slice(0, 2);
    return {
      text: 'A private company draws up its accounts for the year ended 31 March 2026. It is no bank, no insurer, no section 8 company and no one person company. Does CARO 2020 apply to the audit report?',
      tables: [{ caption: 'Facts about the company', head: ['Point', 'Fact'], rows: [[TIE, TIES[c.tie]], [CAPITAL, rupees(c.capital)], [RESERVES, rupees(c.reserves)], [LOANS, rupees(c.borrowings)], [LAST, rupees(c.lastTurnover)], [REVENUE, rupees(c.revenue)]] }],
      conventions: [`Limits for a small company in force on 31 March 2026: paid-up capital ${rupees(SMALL.capital)}, turnover ${rupees(SMALL.turnover)}.`],
      hints: ['First ask whether it is a small company. A subsidiary never is.', 'If not, test the exception for private companies: capital with reserves, borrowings, revenue.'],
      working: [
        { title: 'A small company?', text: c.tie === 'none' ? `No tie, capital ${rupees(c.capital)}, turnover of the year before ${rupees(c.lastTurnover)}: yes.` : 'It is a subsidiary, so no.' },
        { title: 'The exception for private companies', text: c.tie === 'none' ? 'Not needed any more.' : c.tie === 'public' ? 'Closed to a subsidiary of a public company.' : `Capital with reserves ${rupees(c.capital + c.reserves)}, borrowings ${rupees(c.borrowings)}, revenue ${rupees(c.revenue)}, against ${rupees(PRIVATE.funds)}, ${rupees(PRIVATE.borrowings)} and ${rupees(PRIVATE.revenue)}.` },
      ],
      explanation: WHY[want],
      correct: VERDICT[want],
      errors: [err(VERDICT[key], slip[key][0], slip[key][1], true), ...rest.map((g) => err(VERDICT[g], slip[g][0], slip[g][1]))],
    };
  },
  check(q: McqQuestion) {
    const tie = (Object.keys(TIES) as Tie[]).find((t) => TIES[t] === cell(q, TIE)) as Tie;
    return VERDICT[caroGrounds({ tie, capital: val(q, CAPITAL), reserves: val(q, RESERVES), borrowings: val(q, LOANS), lastTurnover: val(q, LAST), revenue: val(q, REVENUE) })[0] as Ground];
  },
});

const ORDER: Scene[] = [
  scene('A private company keeps all limits of the Order on the balance sheet date. For one week in July its overdraft had stood at ₹ 1 crore 40 lakh. It is a subsidiary of another private company. Does the Order apply?', 'Yes, since borrowings passed the limit in July', 'The Order looks at borrowings from banks and financial institutions at any point of the year, not only at its end.', ['No, since only the balance sheet date counts', 'Used the date that belongs to capital and reserves.', 'For borrowings, any day of the year counts.'], ['No, since a week is too short to matter', 'Added a condition of time.', 'One day above the limit is enough.'], ['Yes, since no private company is ever left out', 'Overlooked the exception.', 'A private company that keeps all the limits can be left out.']),
  scene('Does CARO 2020 ask for all of its clauses in the report on consolidated accounts?', 'No, only for the clause on remarks in the reports of group companies', 'Clause (xxi) asks for the companies and paragraphs with qualifications or adverse remarks. The other clauses belong to the separate accounts.', ['Yes, all the clauses, for the group as if it were one company', 'Took the group for a company.', 'The detail is in the reports of the single companies.'], ['No, none of them, as the Order does not know group accounts', 'Went too far.', 'One clause was written just for them.'], ['Yes, all the clauses, but for the holding company alone', 'Repeated the report on the separate accounts.', 'That report stands on its own.']),
  scene('Who issued CARO 2020, and under which power?', 'The Central Government, under section 143(11) of the Act', 'It acts after consulting the National Financial Reporting Authority.', ['The Institute of Chartered Accountants, under its own Act', 'Took it for a Standard on Auditing.', 'The Order is law made by the Government.'], ['The stock exchanges, under their listing rules', 'Thought of listed companies only.', 'Unlisted companies are covered too.'], ['The auditors, by a resolution at their yearly meeting', 'Let those who are bound make the rule.', 'An Order is made by the Government.']),
  scene('An auditor finds nothing wrong under any clause of the Order. What does the report contain?', 'A statement on each clause that applies, though all is well', 'The Order asks for a statement on the matters. Silence would leave readers in doubt.', ['No word on the Order, as only faults are reported', 'Used the rule for the six inquiries of section 143(1).', 'Under the Order the answer is given in any case.'], ['A single line that the company is well managed', 'Gave a view that nobody asked for.', 'The Order asks for answers on named matters.'], ['A certificate of the directors in place of the statement', 'Let the directors answer.', 'It is the auditor who reports.']),
  scene('The auditor cannot form an opinion on one clause, as the records were lost. What does the Order ask for?', 'A statement of this fact, with the reasons', 'Paragraph 4 of the Order says so. An unfavourable answer needs its basis, and a missing answer needs its reason.', ['That the clause is passed over without a word', 'Hid the gap.', 'Readers would think that the clause does not apply.'], ['That the answer of last year is printed once more', 'Let last year stand for this year.', 'Nobody knows whether it still holds.'], ['That the clause is answered in favour of the company', 'Gave the benefit of a doubt.', 'An answer needs evidence.']),
  scene('A charity is a public company licensed under section 8, with an income of ₹ 40 crore. Its treasurer has read that all public companies fall under CARO 2020. What is right?', 'It does not apply, as section 8 companies are left out', 'The exception has no limit of size.', ['The Order applies, as its income is above ₹ 10 crore', 'Used a limit that is meant for private companies.', 'For section 8 companies no amount is named.'], ['The Order applies, as every public company is covered', 'Overlooked the list of exceptions.', 'It names companies licensed under section 8.'], ['The Order applies, but only its clause on fraud', 'Cut the Order into pieces.', 'It applies as a whole or not at all, except in group accounts.']),
  scene('A private company stands alone. Paid-up capital: ₹ 3 crore. Turnover of last year: ₹ 45 crore. Bank loans: ₹ 9 crore. Why does CARO 2020 not apply for the year to 31 March 2026?', 'It is a small company, and small companies are left out', 'Since 1 December 2025 the limits are ₹ 10 crore of capital and ₹ 100 crore of turnover. Loans play no part in them.', ['It keeps the limit of ₹ 1 crore for bank borrowings', 'Misread the amount of the loans.', 'They are ₹ 9 crore, but this limit is not needed.'], ['It is private, and private companies are always left out', 'Made the exception too wide.', 'Many private companies are covered.'], ['It has no listed shares, and the Order needs a listing', 'Invented a condition.', 'The Order covers unlisted companies.']),
  scene('How does the turnover of a private company matter for the two exceptions, “small company” and “private company within the limits”?', 'The first looks at the year before, the second at this year’s revenue', 'The definition of a small company names the turnover of the preceding year. The Order names the total revenue of the year itself.', ['Both look at the highest turnover of the last three years', 'Invented a common measure.', 'Each exception names its own year.'], ['The first looks at this year, the second at the year before', 'Exchanged the two.', 'It is the other way round.'], ['Neither of them looks at turnover or at revenue', 'Overlooked a limit.', 'Both exceptions have one.']),
  scene('A one person company has bank loans of ₹ 8 crore and a revenue of ₹ 60 crore. Does CARO 2020 apply to its audit report?', 'No, as one person companies are left out at any size', 'The Order names them among the exceptions, without any limit.', ['Yes, as its loans are above ₹ 1 crore', 'Used a limit for other private companies.', 'It is not needed here.'], ['Yes, as its revenue is above ₹ 10 crore', 'Used a limit for other private companies.', 'It is not needed here.'], ['No, as it has no yearly general meeting', 'Gave a wrong reason.', 'The exception does not depend on meetings.']),
  scene('Another auditor audits a branch of a company that falls under CARO 2020. Does the Order matter for the report on the branch?', 'Yes, as the branch auditor deals with the same matters', 'Section 143(8) gives a branch auditor the same duties for the branch. The company’s auditor needs the answers for the report on the whole.', ['No, as the Order speaks of companies and not of branches', 'Took a branch for something outside the company.', 'It is a part of the company.'], ['No, as the company’s auditor visits each branch again', 'Doubled the work.', 'The report of the branch auditor is there to be used.'], ['Yes, but only if the branch lies outside India', 'Added a condition.', 'The place of the branch does not matter.']),
  scene('For which yearly accounts of a company did auditors first have to report under CARO 2020?', 'Those of years that began on or after 1 April 2021', 'The start was put off more than once. Before this, the Order of 2016 was used.', ['Those of years that began on or after 1 April 2016', 'Took the year of the older Order.', 'CARO 2016 came first.'], ['Those of years that began on or after 1 April 2019', 'Used the first plan.', 'The start was put off.'], ['Those of years that began on or after 1 April 2024', 'Named too late a year.', 'It had been in use for three years by then.']),
  scene('Under one clause of the Order the auditor gives an unfavourable answer: a tax was paid late. Does the opinion on the accounts have to be qualified?', 'Only if the matter also makes the accounts wrong', 'The Order asks for facts. If the tax and the interest on it stand in the books, the accounts can be true and fair.', ['Yes, as each unfavourable answer modifies the opinion', 'Tied the two together.', 'They answer different questions.'], ['Yes, as a late payment is always a material error', 'Took a delay for an error in the books.', 'The delay can be recorded correctly.'], ['No, as the Order may never touch the opinion', 'Went too far the other way.', 'If the matter misstates the accounts, both are affected.']),
];
const orderCases = sceneTemplate({ id: 'U18.scope-of-the-order', conceptId: 'c3', difficulty: 'medium', scenes: ORDER, hints: ['The Order covers every company except those on its list.'] });

const limits = matchTemplate({
  id: 'U18.match-limits',
  conceptId: 'c3',
  difficulty: 'medium',
  intro: 'Match each limit or number in the rules on reporting with what it stands for (year ended 31 March 2026).',
  heads: ['Matter', 'Limit or number'],
  hints: ['The limits for a private company left out by the Order are lower than those for a small company.'],
  pairs: [
    ['Capital with reserves of a private company that CARO leaves out', 'Up to ₹ 1 crore on the balance sheet date'],
    ['Total revenue of a private company that CARO leaves out', 'Up to ₹ 10 crore in the year'],
    ['Paid-up capital of a small company', 'Up to ₹ 10 crore'],
    ['Turnover of a small company', 'Up to ₹ 100 crore in the year before'],
    ['Working capital limits whose quarterly statements are compared with the books', 'Above ₹ 5 crore at any time of the year'],
    ['Discrepancies in a class of inventory that have to be dealt with in the report', '10% or more'],
    ['Overdue loans given, of which the total is stated', 'More than 90 days'],
    ['Undisputed statutory dues of which the arrears are stated', 'More than six months from the day they became payable'],
  ],
});

export const actTemplates = asTwoMarks(act, actTf, source, rule, ruleTrue, outside, applies, orderCases, limits);
