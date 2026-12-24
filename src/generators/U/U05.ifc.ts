/** U05 templates, second half: internal financial controls, what they are (c5) and who reports on them (c6), and how an internal audit is planned and run (c7). */
import { val } from '../C/costing.shared';
import { asTwoMarks, classifyTemplate, computedTextTemplate, err, fact, factTemplate, item, scene, sceneTemplate, statementsTemplate, COMPANIES, type Fact, type Scene } from './U01.shared';
import { EXEMPT, mustReport } from './U05.law';

// ---------------------------------------------------------------- c5

const elements = classifyTemplate({
  id: 'U05.which-aim-of-ifc',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    policy: { label: 'Following the company’s policies', means: 'One aim is that the policies of the company are followed.' },
    assets: { label: 'Safeguarding of assets', means: 'One aim is that assets are kept safe from loss, theft and damage.' },
    fraud: { label: 'Prevention and detection of fraud and error', means: 'One aim is that frauds and errors are prevented, or come to light.' },
    records: { label: 'Accurate and complete accounting records', means: 'One aim is that the books contain every transaction, and at the right amount.' },
    timely: { label: 'Timely preparation of reliable financial information', means: 'One aim is that reliable reports are ready when they are needed.' },
  },
  ask: 'Section 134 of the Companies Act names the aims of internal financial controls. Which aim does this control serve most directly?',
  hints: ['Ask what would go wrong first if the control were missing.'],
  items: [
    item('Before a journey is booked, the staff office looks up in the travel policy whether the person may go by air.', 'policy', 'records', 'The rules of the company itself are the yardstick.'),
    item('Every manager confirms in writing each year that the purchase policy has been followed.', 'policy', 'fraud', 'It is about keeping to a policy.'),
    item('The factory has a fence, guards and fire alarms.', 'assets', 'fraud', 'Goods and buildings are protected.'),
    item('Gold is kept in a vault that needs two keys.', 'assets', 'policy', 'A valuable thing is kept from being lost or stolen.'),
    item('All machines are insured and marked with a number.', 'assets', 'records', 'Loss and mix-up of things are guarded against.'),
    item('A program looks for suppliers who have the same bank account as an employee.', 'fraud', 'records', 'It searches for a sign of dishonesty.'),
    item('A telephone line lets employees report dishonest acts without giving a name.', 'fraud', 'policy', 'It helps wrongdoing to come to light.'),
    item('Delivery notes carry numbers, and a list shows each number that has not been billed.', 'records', 'timely', 'It makes sure that no sale is left out of the books.'),
    item('At each month end, a list makes sure that rent, unpaid wages and depreciation have all been entered.', 'records', 'assets', 'It makes sure that no cost is left out of the books.'),
    item('A calendar fixes the day by which each branch closes its month, so that the board gets its report by the tenth.', 'timely', 'records', 'The report has to be ready on time.'),
    item('Two people are trained for the month-end closing, so that reports are not late when one of them is ill.', 'timely', 'policy', 'The date of the reports is made safe.'),
  ],
});

const IFC: Fact[] = [
  fact('Internal financial controls cover safe assets and the prevention of fraud as well as correct records.', 'Internal financial controls cover correct records and nothing else.', 'The explanation in section 134 names orderly and efficient conduct of business, policies, assets, fraud and error, records and timely information.'),
  fact('The directors of a listed company state that they laid down internal financial controls which are adequate and work effectively.', 'The auditor of a listed company states that the auditor laid down its internal financial controls.', 'The statement is part of the directors’ responsibility statement under section 134(5).'),
  fact('The auditor reports on whether internal financial controls with reference to financial statements are adequate and work.', 'The auditor reports on whether the business plans of the company are adequate and will work.', 'Section 143(3)(i) asks for this, with some private companies exempt.'),
  fact('Controls over financial reporting are a part of internal financial controls.', 'Internal financial controls are a part of the controls over financial reporting.', 'The wider idea adds operations and the prevention of fraud.'),
  fact('A control can be well designed and still fail in operation.', 'A control that is well designed cannot fail in operation.', 'So both are tested: is it suitable, and was it used all through?'),
  fact('Laying down internal financial controls is the duty of the directors and the management.', 'Laying down internal financial controls is the duty of the statutory auditor.', 'The auditor reports on them, but does not make them.'),
  fact('An evaluation of internal financial controls is among the tasks of the audit committee.', 'An evaluation of internal financial controls is no concern of the audit committee.', 'Section 177 lists it, together with risk management systems.'),
  fact('A material weakness means that a material misstatement may not be prevented or found in time.', 'A material weakness means that a material misstatement has been proved.', 'It is about what could happen. No misstatement need have happened yet.'),
  fact('An auditor can give a clean opinion on the accounts and an adverse one on the controls.', 'A clean opinion on the accounts proves that the controls are free from material weakness.', 'More tests may have shown that the figures are right, although the controls were weak.'),
];
const ifcTrue = factTemplate({ id: 'U05.true-of-ifc', conceptId: 'c5', difficulty: 'easy', about: 'internal financial controls in a company', facts: IFC, hints: ['Who lays them down, who reports on them, and how wide are they?'] });
const ifcStatements = statementsTemplate({ id: 'U05.statements-on-ifc', conceptId: 'c5', difficulty: 'complex', about: 'internal financial controls in a company', facts: IFC, hints: ['Directors lay them down, the audit committee evaluates them, the auditor reports.'] });

// ---------------------------------------------------------------- c6

const duty = classifyTemplate({
  id: 'U05.whose-duty-on-ifc',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    directors: { label: 'Board of directors', means: 'Section 134 puts the duty to lay down controls, and to speak about them in its report, on the board.' },
    auditor: { label: 'Statutory auditor', means: 'Section 143(3)(i) asks the statutory auditor to report on the controls.' },
    committee: { label: 'Audit committee', means: 'Section 177 gives the audit committee the evaluation of controls and of risk management.' },
    independent: { label: 'Independent directors', means: 'Schedule IV asks independent directors to satisfy themselves that financial controls are robust.' },
  },
  ask: 'Whose duty on internal financial controls is this?',
  hints: ['Laying down, reporting from outside, evaluating for the board, or satisfying themselves as outsiders on the board?'],
  items: [
    item('Stating in the responsibility statement of a listed company that adequate controls were laid down', 'directors', 'committee', 'The responsibility statement is made by those who run the company.'),
    item('Writing in the yearly report to the members about the adequacy of the controls', 'directors', 'auditor', 'The yearly report to the members is theirs to write.'),
    item('Laying down the controls and seeing that they are used', 'directors', 'auditor', 'Those who govern the company also set its rules.'),
    item('Stating in the audit report whether adequate controls were in place and worked', 'auditor', 'directors', 'It is a part of the audit report under section 143.'),
    item('Testing a sample of controls in order to give an opinion on them to the members', 'auditor', 'committee', 'An opinion for the members needs an independent outsider.'),
    item('Evaluating the controls and the systems of risk management, as a committee named in section 177', 'committee', 'independent', 'The task stands in its list of duties.'),
    item('Discussing the controls with the statutory and the internal auditors on behalf of the board', 'committee', 'directors', 'It is the link between the board and the auditors.'),
    item('Satisfying themselves, as directors without other ties to the company, that financial controls are robust', 'independent', 'committee', 'The code for such directors in Schedule IV says so.'),
    item('Questioning the integrity of financial information, as Schedule IV asks of directors without ties to the company', 'independent', 'auditor', 'Schedule IV is their code of conduct.'),
  ],
});

const T_ROW = 'Turnover in the latest audited accounts';
const B_ROW = 'Highest borrowings in the year';
const F_ROW = 'Accounts and annual return filed in time';
const R = {
  no: 'No, both figures are below the limits',
  turnover: 'Yes, because of its turnover',
  borrowings: 'Yes, because of its borrowings',
  filing: 'Yes, because of the default in filing',
  public: 'Yes, because it is a public company',
} as const;
const NOTE = `Exempt: a one person company, a small company, and a private company with a turnover below ₹ ${EXEMPT.turnover} crore and borrowings below ₹ ${EXEMPT.borrowings} crore at any time in the year. The exemption is lost by a default in filing the accounts or the annual return.`;
const exempt = computedTextTemplate({
  id: 'U05.must-the-auditor-report-on-ifc',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const kind = rng.pick(['none', 'none', 'none', 'turnover', 'turnover', 'borrowings', 'borrowings', 'filing', 'filing', 'public'] as const);
    const turnover = kind === 'turnover' ? rng.pick([50, 54, 62, 75, 90, 120]) : rng.pick([12, 18, 24, 31, 38, 42, 46, 49]);
    const borrowings = kind === 'borrowings' ? rng.pick([25, 27, 32, 40, 55]) : rng.pick([3, 6, 9, 13, 17, 20, 23, 24]);
    const filed = kind !== 'filing';
    const isPublic = kind === 'public';
    const correct = isPublic ? R.public : !filed ? R.filing : turnover >= EXEMPT.turnover ? R.turnover : borrowings >= EXEMPT.borrowings ? R.borrowings : R.no;
    const why = isPublic
      ? 'The exemption is for private companies. The auditor of a public company has to report, whatever the figures.'
      : !filed
        ? 'Both figures are below the limits, but a company that is in default with its filings loses the exemption.'
        : correct === R.no
          ? `Turnover is below ₹ ${EXEMPT.turnover} crore and borrowings stayed below ₹ ${EXEMPT.borrowings} crore, and the filings are in order. So the company is exempt.`
          : `The ${correct === R.turnover ? `turnover of ₹ ${turnover} crore` : `highest borrowing of ₹ ${borrowings} crore`} is not below the limit. For the exemption both figures have to be below.`;
    const all = [
      err<string>(R.no, 'Gave the exemption too easily.', why),
      err<string>(R.turnover, 'Took the turnover for too large.', `Turnover is ₹ ${turnover} crore, and the limit is ₹ ${EXEMPT.turnover} crore.`),
      err<string>(R.borrowings, 'Took the borrowings for too large.', `The highest borrowing is ₹ ${borrowings} crore, and the limit is ₹ ${EXEMPT.borrowings} crore.`),
      filed ? err<string>(R.filing, 'Saw a default that is not there.', 'The filings were made in time.') : err<string>(R.public, 'Misread the kind of company.', 'It is a private company.'),
    ].filter((e) => e.value !== correct);
    return {
      text: `${rng.pick(COMPANIES)} ${isPublic ? 'Ltd. is an unlisted public company' : 'Pvt. Ltd. is a private company, but neither a one person company nor a small company'}. Must its auditor report on internal financial controls under section 143(3)(i) of the Companies Act, 2013?`,
      tables: [{ caption: 'The company', head: ['Particulars', 'Figure'], rows: [[T_ROW, `₹ ${turnover} crore`], [B_ROW, `₹ ${borrowings} crore`], [F_ROW, filed ? 'Yes' : 'No']] }],
      hints: ['Who can be exempt at all?', 'Are both figures below their limits, and are the filings in order?'],
      working: [{ title: 'Rule', text: NOTE }, { title: 'This company', text: why }],
      explanation: why,
      correct,
      errors: all.slice(0, 3).map((e, i) => (i === 0 ? { ...e, key: true as const } : e)),
    };
  },
  check: (q) => {
    if (q.prompt.text.includes('unlisted public')) return R.public;
    const [t, b, filed] = [val(q, T_ROW), val(q, B_ROW), (q.prompt.tables?.[0]?.rows ?? []).some((r) => r[0] === F_ROW && r[1] === 'Yes')];
    if (!mustReport(t, b, filed)) return R.no;
    return !filed ? R.filing : t >= EXEMPT.turnover ? R.turnover : R.borrowings;
  },
});

const CASES: Scene[] = [
  scene('A private company, neither small nor a one person company, has a turnover of ₹ 45 crore. In June it owed banks ₹ 30 crore, but on 31 March only ₹ 8 crore. Is its auditor free from reporting on internal financial controls?', 'No, borrowings reached the limit at one time in the year', 'The limit of ₹ 25 crore is to be kept at every point of the year, and not only on its last day.', ['Yes, as ₹ 8 crore on 31 March is far below the limit', 'Looked at the last day only.', 'The highest amount in the year decides.'], ['Yes, as the turnover is below its limit of ₹ 50 crore', 'Looked at one of the two limits.', 'Both have to be kept.'], ['No, as a private company can never be exempt from it', 'Went too far.', 'The exemption is made for private companies.']),
  scene('The accounts of a listed company are right, because the auditor found and corrected many errors after long tests. But approvals were missing all year. What about the report on internal financial controls?', 'An adverse report on controls is possible beside a clean one on accounts', 'The accounts are right in the end, but the controls did not work. The two opinions deal with different questions.', ['A clean report on accounts makes one on controls needless', 'Let one opinion stand for both.', 'The Act asks for both.'], ['Both reports have to be adverse, as they always go together', 'Tied the two opinions together.', 'Corrected accounts can be true and fair.'], ['Both reports have to be clean, as all errors were corrected', 'Looked at the figures only.', 'The missing approvals are a failure of control.']),
  scene('The board of a listed company says, “Our auditor laid down our internal financial controls, so we are safe.” What is wrong?', 'The board has to lay them down, and the auditor reports on them', 'An auditor who made the controls would report on work done by the auditor. And section 134(5) puts the duty on the directors.', ['Nothing, as the auditor knows best how controls should look', 'Took knowledge for duty.', 'Independence would be lost.'], ['The members have to lay them down in a general meeting', 'Named the wrong body.', 'Members do not run the company.'], ['Controls have to be laid down by the Central Government', 'Expected too much of the government.', 'Each company makes the controls that fit it.']),
  scene('The auditor tests internal financial controls by reading the manual, which is excellent. No transaction is looked at. What is missing?', 'Evidence that the controls were followed through the year', 'Design is one half. Operating effectiveness is the other, and it has to be tested on real transactions.', ['A second reading of the manual by another member of the team', 'Repeated the test of design.', 'It says nothing about the practice.'], ['A letter in which the board praises the manual', 'Asked for an opinion and not for evidence.', 'Praise does not show use.'], ['Nothing, as a good manual is followed by itself', 'Took paper for practice.', 'Rules are broken every day.']),
  scene('A public company with a turnover of ₹ 20 crore and no loans asks its auditor to leave out the report on internal financial controls, “as we are so small”. What is the answer?', 'It has to be given, as the exemption is for private companies', 'The notification of 2017 speaks of private companies. A public company is not covered, however small.', ['It can be left out, as both figures are far below the limits', 'Used the limits for the wrong kind of company.', 'They matter only for private companies.'], ['It can be left out, if the members agree to it in a meeting', 'Let the members waive a legal duty.', 'They cannot set the Act aside.'], ['It has to be given, as no company of any kind is exempt', 'Gave the right answer for a wrong reason.', 'Some private companies are exempt.']),
  scene('No fraud and no error has been found. Yet the auditor finds that one person can enter, approve and pay any invoice. Can there be a material weakness?', 'Yes, as a material misstatement could happen unnoticed', 'A weakness is judged by what it makes possible, and not only by what has happened.', ['No, as a weakness needs a loss that has been proved', 'Waited for the damage.', 'Then a report would always come too late.'], ['No, as one person makes fewer mistakes than three', 'Took speed for safety.', 'Nobody would notice the mistakes that are made.'], ['Yes, but only if the person has been convicted of theft', 'Looked at the person and not at the control.', 'The gap is there whoever sits at the desk.']),
  scene('Internal financial controls and controls over financial reporting: a mill has strict rules against waste of power in its machine shop. Where do these rules belong?', 'To internal financial controls, though not to those over reporting', 'Efficient conduct of the business is one of the aims in section 134. It does not touch the reliability of the accounts.', ['To controls over financial reporting, as power costs money', 'Took every cost for a matter of reporting.', 'The bill for power is recorded correctly in either case.'], ['To neither of them, as machines have nothing to do with finance', 'Read the words too narrowly.', 'The definition includes the orderly and efficient conduct of business.'], ['To the statutory auditor, who has to save power for the mill', 'Gave the duty to the wrong person.', 'Running the mill is for the management.']),
  scene('A private company with low figures did not file its annual return with the Registrar for the year. Its auditor wants to use the exemption from reporting on internal financial controls. May this be done?', 'No, a default in filing takes the exemption away', 'The exemption holds only for companies that have filed their accounts and their annual return.', ['Yes, as filing has nothing to do with the controls', 'Overlooked a condition.', 'The notification was amended to say so.'], ['Yes, if the return is promised for the next year', 'Took a promise for a filing.', 'The default exists all the same.'], ['No, as low figures never lead to an exemption', 'Gave a wrong reason.', 'They do, if the filings are in order.']),
];
const cases = sceneTemplate({ id: 'U05.ifc-in-practice', conceptId: 'c6', difficulty: 'complex', scenes: CASES, hints: ['Who lays them down? Who reports? Who is exempt, and on which conditions?'] });

// ---------------------------------------------------------------- c7

const stages = classifyTemplate({
  id: 'U05.which-stage',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    plan: { label: 'Planning', means: 'Planning decides which areas are reviewed, when, and with whom.' },
    field: { label: 'Field work', means: 'Field work is the testing itself, on the spot.' },
    report: { label: 'Reporting', means: 'Reporting tells those in charge what was found and what should be done.' },
    follow: { label: 'Follow-up', means: 'Follow-up asks later whether the agreed steps were taken.' },
  },
  ask: 'To which stage of an internal audit does this belong?',
  hints: ['Before, during, at the end, or some time later?'],
  items: [
    item('Rating all 30 branches by risk and choosing the eight that will be visited this year', 'plan', 'field', 'The choice is made before any visit.'),
    item('Agreeing with the audit committee on the areas and the dates for the coming year', 'plan', 'report', 'Scope and timing are being settled.'),
    item('Reading last year’s papers to see where the review should start', 'plan', 'follow', 'It prepares the work of this year.'),
    item('Counting the goods in the store of a branch and comparing them with the register', 'field', 'plan', 'It is a test on the spot.'),
    item('Asking the staff how returns are handled, and looking at 25 of them', 'field', 'report', 'Evidence is being gathered.'),
    item('Discussing the draft with the branch manager and adding the manager’s answer', 'report', 'field', 'The findings are being put into their final form.'),
    item('Ranking the findings as high, medium or low, and sending them to the audit committee', 'report', 'plan', 'Those in charge are told what was found.'),
    item('Going back after six months to see whether the new lock was really fitted', 'follow', 'field', 'An agreed step is being checked.'),
    item('Keeping a list of open points, with the person and the date for each, until all are closed', 'follow', 'report', 'The list makes sure that nothing is forgotten.'),
  ],
});

const RISKBASED: Scene[] = [
  scene('An internal audit has 200 days for 40 areas. Under a risk-based plan, how are the days shared out?', 'More days where loss is likely and would be large', 'The plan starts from the risks to the goals of the business, and puts time where it matters most.', ['Five days for each area, so that all are treated alike', 'Shared by number and not by risk.', 'Safe areas would get as much as dangerous ones.'], ['All the days for the area that is nearest to the office', 'Chose by convenience.', 'Distance has nothing to do with risk.'], ['More days where the last audit was the most pleasant', 'Chose by comfort.', 'A pleasant visit says nothing about risk.']),
  scene('Two risks: small thefts from the canteen happen often, and a breakdown of the only furnace is rare but would stop the mill for months. How should a risk-based audit see them?', 'Look at both chance and effect; the furnace may come first', 'Risk is judged by how likely an event is and by how much harm it would do.', ['Take the canteen first, as only the number of events counts', 'Looked at the chance alone.', 'Many small losses can weigh less than a single large one.'], ['Leave out the furnace, as machines are no matter for auditors', 'Narrowed internal audit to cash.', 'Operations are part of its field.'], ['Leave out both, as neither is found in the accounts', 'Narrowed internal audit to the books.', 'It serves the goals of the whole business.']),
  scene('The board accepts the risk of selling on credit to small shops, and knows what it may lose. What is the task of the internal auditor here?', 'See whether the risk stays within what the board has accepted', 'How much risk to take is for the board to decide. Internal audit looks at whether it is understood, watched and kept within limits.', ['Stop all sales on credit, as risks have to be avoided', 'Took over a decision of the board.', 'A business without risk does not exist.'], ['Say nothing, as the board has spoken', 'Gave up the review.', 'Limits can be broken without the board noticing.'], ['Choose the customers in place of the sales staff', 'Took over daily work.', 'Then nobody would review the choice.']),
  scene('In May a flood closes two warehouses. The internal audit plan of April had put them last. What should happen?', 'The plan is changed, and the warehouses move up', 'Risks change, and a risk-based plan follows them through the year.', ['The plan is kept, as the board approved it in April', 'Took a plan for a law.', 'The board can approve a change.'], ['The audit of the year is dropped, as the plan has failed', 'Gave up the whole for a part.', 'The other areas still need a review.'], ['The warehouses are left out, as they are closed', 'Overlooked the goods in them.', 'Damaged or missing goods are a high risk now.']),
  scene('How does a risk-based internal audit differ most from the older kind that checks vouchers?', 'It starts from what could stop the business from reaching its goals', 'The older kind starts from past entries. The newer one looks at risks and at how they are managed.', ['It checks a larger number of vouchers in each of the departments', 'Took it for more of the same.', 'The starting point is different.'], ['It is made by the statutory auditor in place of the staff', 'Mixed up the two offices.', 'It is still internal audit.'], ['It needs no evidence, as risks lie in the future', 'Took risk for guesswork.', 'Findings need support in every audit.']),
  scene('The list of risks was drawn up by the internal auditor alone, without speaking to any manager. What is the main weakness?', 'Those who run the areas know risks that the auditor cannot see', 'Management owns the risks. The auditor uses its knowledge, questions it, and adds an independent view.', ['A list of risks may be drawn up only by the statutory auditor', 'Named the wrong person.', 'The list serves the internal audit plan.'], ['Risks should not be written down, as this may worry the staff', 'Preferred silence.', 'What is not written down is soon forgotten.'], ['There is none, as managers always hide the risks', 'Took a possibility for a rule.', 'Their answers are tested, not refused.']),
  scene('A report lists 90 findings, from a dripping tap to a missing approval for ₹ 4 crore, all in one row. What would help the board most?', 'Rank them by risk, and put the most serious ones first', 'Readers should see at once where they have to act.', ['Leave out all findings, and write that things are fine', 'Hid what the board has to know.', 'The missing approval needs action.'], ['Sort them by the date on which each of them was found', 'Chose an order that says nothing about weight.', 'The dripping tap might then come first.'], ['Add 30 more findings, so that the report looks thorough', 'Took length for quality.', 'The important point would sink still deeper.']),
  scene('Internal audit rates the cash counter as low risk, because controls there are strong. A year later all cash is handled by one new person. What follows?', 'The rating has to be looked at again, as the controls have changed', 'The risk that is left depends on the controls. If they weaken, the area moves up in the plan.', ['The rating stays, as cash counters are always of low risk', 'Took a rating for a fixed fact.', 'Cash is by its nature open to theft.'], ['The rating stays, as the amount of cash is the same', 'Looked at the amount alone.', 'The checks around the cash are gone.'], ['The rating is dropped, as people cannot be rated', 'Mixed up persons and areas.', 'It is the area that is rated.']),
];
const riskBased = sceneTemplate({ id: 'U05.risk-based-plan', conceptId: 'c7', difficulty: 'medium', scenes: RISKBASED, hints: ['Risk = how likely, and how harmful. Who decides how much of it to take?'] });

export const ifcTemplates = asTwoMarks(elements, ifcTrue, ifcStatements, duty, exempt, cases, stages, riskBased);
