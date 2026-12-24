/** U02 templates, second half: the standards by number, title and use, on duties and planning (c4), on evidence (c5) and on the work of others and reports (c6). */
import { STANDARDS, byNo, named, type Standard } from './U02.standards';
import { asTwoMarks, classifyTemplate, item, matchTemplate, scene, sceneTemplate, type Scene } from './U01.shared';

const up = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
type Key = `S${number}`;
const ofPart = (part: Standard['part']) => STANDARDS.filter((s) => s.part === part);
const catsOf = (part: Standard['part'], label: (s: Standard) => string) =>
  Object.fromEntries(ofPart(part).map((s) => [`S${s.no}`, { label: label(s), means: `SA ${s.no} deals with ${s.about}.`, chosen: `Took it for SA ${s.no}.` }])) as Record<Key, { label: string; means: string; chosen: string }>;

/** 'What does SA 505 deal with?', with the subjects of other standards of the same part as wrong options. */
const subjectOf = (id: string, conceptId: string, part: Standard['part']) => {
  const all = ofPart(part);
  return classifyTemplate<Key>({
    id,
    conceptId,
    difficulty: 'easy',
    cats: catsOf(part, (s) => up(s.about)),
    items: all.map((s, i) => item<Key>(`SA ${s.no}`, `S${s.no}`, `S${(all[i === 0 ? 1 : i - 1] as Standard).no}`, `SA ${s.no} is called “${s.title}”.`)),
    ask: 'What does this Standard on Auditing deal with?',
    hints: ['The 200s are general duties, the 300s and 400s risk and planning, the 500s evidence, the 600s the work of others and the 700s reports.'],
  });
};
const asksOf = (id: string, conceptId: string, part: Standard['part']) =>
  matchTemplate({ id, conceptId, difficulty: 'medium', intro: 'Match each Standard on Auditing with what it asks of the auditor.', heads: ['Standard', 'What it asks'], hints: ['Fix the number you know best, and rule out the options that do not agree with it.'], pairs: ofPart(part).map((s) => [`SA ${s.no}`, s.asks] as const) });

/** [scene, the standard, the one it is most often mixed up with, why] */
type Use = readonly [string, number, number, string];
const usesOf = (id: string, conceptId: string, part: Standard['part'], uses: readonly Use[]) =>
  classifyTemplate<Key>({
    id,
    conceptId,
    difficulty: 'medium',
    cats: catsOf(part, (s) => named(s.no)),
    items: uses.map(([text, no, near, why]) => item<Key>(text, `S${byNo(no).no}`, `S${byNo(near).no}`, why)),
    ask: 'Which Standard on Auditing guides the auditor most directly here?',
    hints: ['Put the task into two or three words, and look for the title that says the same.'],
  });

// ---------------------------------------------------------------- c4

const PLAN_USES: readonly Use[] = [
  ['Before starting, the auditor sends the client a letter with the scope, the duties of both sides and the form of the report.', 210, 260, 'The letter records the agreed terms.'],
  ['A new trainee asks how full the papers on a test of wages should be.', 230, 220, 'The question is what has to be written down.'],
  ['Sales of March look too good, and bonuses depend on them. The auditor thinks about who could gain from false entries.', 240, 250, 'Pressure and gain point to the risk of fraud.'],
  ['A chemical works may have broken pollution laws, and a heavy fine could follow.', 250, 240, 'A breach of law may lead to a provision or a note in the accounts.'],
  ['The auditor tells the audit committee when the audit will be made and what difficulties came up.', 260, 265, 'It is the regular exchange with those who govern the company.'],
  ['The auditor finds that one person can create a supplier and also pay it, and writes to the board about this gap.', 265, 260, 'A serious weakness of control has to be reported in writing.'],
  ['Two firms are appointed to audit one large company, and they divide its departments between them.', 299, 220, 'Several auditors share one audit.'],
  ['In May the team fixes the overall strategy, the timing of the visits and who will do what.', 300, 330, 'It is the plan for the audit as a whole.'],
  ['The team studies the industry, the owners and the way sales are recorded, to see where misstatements may arise.', 315, 330, 'Understanding the client is the way to find the risks.'],
  ['The auditor decides that misstatements above ₹ 8 lakh would matter to the readers of these accounts.', 320, 450, 'An amount is set before the testing begins.'],
  ['Since cash sales were judged risky, the auditor adds a surprise count and enlarges the sample.', 330, 315, 'Tests are being fitted to a risk already assessed.'],
  ['The client has its payroll worked out by an outside company, whose controls the auditor has to understand.', 402, 315, 'The provider is a service organisation.'],
  ['At the end the auditor lists all misstatements found, adds them up and asks for corrections.', 450, 320, 'What was found is now judged, one by one and together.'],
  ['The engagement partner reads the papers of the team and settles a difference of opinion before signing.', 220, 230, 'It is about quality in this one audit.'],
];

const PLAN_ACTS: Scene[] = [
  scene(
    'The client says, “We trust each other, so no engagement letter is needed.” The audit is ordered by the Companies Act. What does good practice under SA 210 suggest?',
    'Send a letter, so that both sides know the scope and their duties',
    'Even where the law fixes much of the audit, a letter prevents misunderstanding about duties, timing, fees and access to papers.',
    ['Leave it, as trust between the two sides is enough', 'Confused good relations with clear terms.', 'Misunderstandings arise between friends too.'],
    ['Send a letter only after the report has been signed', 'Reversed the order.', 'Terms are agreed before the work begins.'],
    ['Leave it, as a letter is forbidden for companies', 'Saw a ban that does not exist.', 'A letter is allowed and useful.'],
  ),
  scene(
    'The auditor has known the finance head for ten years and thinks highly of the person. May the risk that managers override controls be left out of this year’s work?',
    'No, SA 240 treats this risk as present in every entity',
    'Those at the top can always go round controls, so some tests, such as those on unusual journal entries, are made in each audit.',
    ['Yes, as ten years of good conduct remove the risk', 'Let past honesty decide.', 'The standard asks for scepticism whatever the past experience.'],
    ['Yes, if the finance head confirms it in writing', 'Relied on the word of the person concerned.', 'A written statement does not take the place of tests.'],
    ['No, as the finance head has surely done something wrong', 'Turned a risk into an accusation.', 'The tests are routine and accuse nobody.'],
  ),
  scene(
    'After planning, the auditor learns that the client lost its largest customer in February. What should happen to the audit plan?',
    'It should be changed, as planning goes on during the audit',
    'New facts change the risks. The plan has to follow them, and the change is noted in the file.',
    ['It should stay as it is, as a plan is fixed once written', 'Took the plan for a contract.', 'A plan that ignores new facts leads to the wrong tests.'],
    ['It should be dropped, and the audit go on without one', 'Threw away the whole for a part.', 'The other risks still have to be covered in order.'],
    ['It should be sent to the client, who may change it', 'Gave the plan to the client.', 'The auditor alone decides on the tests.'],
  ),
  scene(
    'The auditor found five misstatements, each of them below the amount set as material. Together they raise the profit by more than that amount. What does SA 450 lead to?',
    'Judge them together, and ask the management to correct them',
    'Small misstatements can add up to a material one, so they are collected through the audit.',
    ['Ignore them, as each one is below the limit', 'Looked at each one alone.', 'The accounts contain all five at the same time.'],
    ['Raise the limit until the five together fall below it', 'Fitted the yardstick to the result.', 'Materiality is changed for good reasons only.'],
    ['Correct the books of the client at once, without telling anybody', 'Took over the work of the management.', 'The accounts belong to the management.'],
  ),
  scene(
    'Controls over purchases were tested and work well. May the auditor drop all substantive procedures for the large balance of trade payables?',
    'No, SA 330 asks for some of them on every material balance',
    'Good controls allow fewer tests of the figures themselves, but never none for a balance that is material.',
    ['Yes, as good controls prove that the balance is right', 'Took controls for proof.', 'Controls can fail or be overridden.'],
    ['Yes, provided that the board agrees to it', 'Asked the wrong side.', 'The auditor decides on the evidence needed.'],
    ['No, and tests of controls should not have been made', 'Rejected a useful step.', 'They show how far the controls can be relied on.'],
  ),
  scene(
    'The auditor finds a serious gap in the controls over cash and mentions it to the cashier over tea. Does this satisfy SA 265?',
    'No, a significant gap is reported in writing to those in charge',
    'The board or the audit committee has to know, so that it can act. A talk with the cashier leaves the gap open.',
    ['Yes, as the person nearest to the cash now knows', 'Told the wrong person.', 'The cashier may be the one who gains from the gap.'],
    ['Yes, as weak controls need not be reported at all', 'Overlooked the duty.', 'The standard is about just this.'],
    ['No, it should be sent to the newspapers instead', 'Broke confidentiality.', 'The matter belongs to the board and the management.'],
  ),
  scene(
    'Two joint auditors divided the work: one took sales, the other inventory. An error in inventory is missed through careless work. How do they stand under SA 299 as a rule?',
    'Each answers for the work allotted, so the second auditor does here',
    'Where the work has been properly divided and written down, each joint auditor is responsible for that work. For what was not divided, and for matters decided jointly, they answer together.',
    ['Both answer equally for every part, whatever was agreed', 'Overlooked the division of the work.', 'A written division has an effect.'],
    ['Neither answers, as a joint audit splits the duty in two', 'Let the duty vanish between the two.', 'Each part has somebody who answers for it.'],
    ['The first answers, as sales come before inventory', 'Chose by the order of the accounts.', 'The error lies in the part of the other auditor.'],
  ),
  scene(
    'An experienced auditor from another firm opens the file and cannot tell which invoices were tested. What is wrong under SA 230?',
    'The papers do not identify the items that were tested',
    'The file should let an experienced auditor with no earlier link to the audit follow the work, down to the items tested.',
    ['Nothing, as the team can explain it by word of mouth', 'Relied on memory.', 'Words spoken later may explain a paper but do not take its place.'],
    ['Nothing, as only the final report has to be kept', 'Took the report for the file.', 'The file supports the report.'],
    ['The file should never have been shown to anybody', 'Missed the point.', 'Files are reviewed, and must stand up to it.'],
  ),
];

// ---------------------------------------------------------------- c5

const EVIDENCE_USES: readonly Use[] = [
  ['The auditor writes to the bank and has the reply sent straight to the audit firm.', 505, 500, 'The reply comes to the auditor from an outsider.'],
  ['On 31 March the auditor watches the staff count the stock of a steel yard.', 501, 500, 'Attending the count of inventory is one of the special items of this standard.'],
  ['The auditor goes through the account of legal fees and the minutes, to find lawsuits against the client.', 501, 560, 'Lawsuits and claims belong to the selected items of this standard.'],
  ['The audit has just been taken over from another firm. Are the balances of 1 April right?', 510, 560, 'Opening balances are the problem of a first audit.'],
  ['Rent received is compared with the number of flats, the rent of each and the months let.', 520, 530, 'An expected figure is worked out from facts that belong together.'],
  ['The gross profit ratio jumped from 22% to 31% with no change of prices, and the auditor asks why.', 520, 540, 'An unexpected relationship is being followed up.'],
  ['Out of 7,000 invoices the auditor wants to pick 90 in such a way that all may be judged by them.', 530, 520, 'A part is tested in order to judge the whole.'],
  ['The auditor examines how the management arrived at an allowance for doubtful debts.', 540, 520, 'The allowance is an estimate.'],
  ['A company buys all its packing from a firm owned by a director’s family. The auditor looks into the terms.', 550, 580, 'The two sides are closely tied.'],
  ['In May, before the report is signed, a warehouse burns down. The auditor considers what this means for the accounts to 31 March.', 560, 570, 'The event came after the date of the accounts.'],
  ['Loans fall due in six months and no bank will renew them. The auditor asks whether the company can carry on.', 570, 560, 'The survival of the business is in doubt.'],
  ['The directors confirm in a signed letter to the auditor that all lawsuits have been made known.', 580, 505, 'It is a written statement by the management itself.'],
  ['A trainee asks whether a printed invoice is better evidence than the word of a clerk.', 500, 580, 'The question is about the reliability of evidence in general.'],
];

const EVIDENCE_ACTS: Scene[] = [
  scene(
    'The client offers to post the auditor’s letters to customers “to save trouble” and to collect the answers. What does SA 505 lead to?',
    'Refuse, as the auditor must keep control of letters and replies',
    'If the client handles the letters, some may never go out and answers may be changed on the way.',
    ['Agree, as the letters were written and signed by the auditor', 'Looked only at who wrote them.', 'The danger lies in the way they travel.'],
    ['Agree, if the client promises to be quick about it', 'Asked for speed and not for control.', 'A quick reply may still have been changed.'],
    ['Refuse, as writing to customers is never allowed', 'Went too far.', 'Letters to customers are among the best tests of debtors.'],
  ),
  scene(
    'Stock is a third of all assets. The auditor was ill on the day of the count, and says, “I will rely on the count sheets.” What does SA 501 lead to?',
    'Count or watch a count on another day, and work back to 31 March',
    'If attendance was not possible, another date is chosen, and the movements in between are tested.',
    ['Rely on the sheets, as the client’s staff made them', 'Accepted the client’s own papers for a material item.', 'Sheets show what was written, not what was there.'],
    ['Leave stock out of the opinion without telling anybody', 'Hid a gap in the evidence.', 'A gap that cannot be filled has to show in the report.'],
    ['Rely on last year’s count, as the stock of a business changes little', 'Used old evidence for a new date.', 'The accounts are to 31 March of this year.'],
  ),
  scene(
    'The management refuses to sign the letter of representation that the auditor asks for. What is the first conclusion?',
    'The refusal is serious, and may lead to a disclaimer of opinion',
    'Management must confirm its duty for the accounts. If it will not, the auditor doubts its integrity and the rest of the evidence.',
    ['Nothing follows, as a letter from the management has no weight at all', 'Took weak evidence for no evidence.', 'The letter is needed, although it is not enough by itself.'],
    ['A letter signed by the auditor’s own trainee will do instead', 'Replaced the person who must speak.', 'Only the management can confirm its own duty.'],
    ['The audit is now easier, as there is one paper less', 'Missed the warning.', 'A refusal raises the risk.'],
  ),
  scene(
    'A written representation says that all stock is sound. The auditor saw rusted goods in the store. Which carries more weight?',
    'What the auditor saw, and the letter is no substitute for it',
    'A representation supports other evidence. When it conflicts with better evidence, the auditor looks into the matter and does not let the letter decide.',
    ['The letter, as it is in writing and signed by a director', 'Ranked form above source.', 'It comes from the side whose figures are being tested.'],
    ['Neither, as two pieces that conflict cancel each other', 'Gave up instead of looking further.', 'A conflict calls for more work.'],
    ['The letter, as SA 580 puts it above all other evidence', 'Misread the standard.', 'The standard says that such letters are not enough by themselves.'],
  ),
  scene(
    'After 31 March, but before the report, a customer who owed ₹ 60 lakh on that date is declared insolvent. The trouble had begun last year. What does SA 560 lead to?',
    'See whether the accounts to 31 March have been adjusted for it',
    'The event gives proof of a state of things that existed on the date of the accounts, so it bears on the value of the debt.',
    ['Ignore it, as it came to light after 31 March', 'Stopped at the date of the accounts.', 'The auditor looks at events up to the date of the report.'],
    ['Put it into the accounts of the next year only', 'Moved the loss to the wrong year.', 'The customer was already in trouble on 31 March.'],
    ['Ask the customer to pay before the report is signed', 'Took over the work of the management.', 'Collecting debts is not the auditor’s work.'],
  ),
  scene(
    'The accounts are drawn up as if the company would carry on. It has lost its licence and its loans are due. The notes say nothing. What does SA 570 lead to?',
    'Doubt whether going concern holds, and a report that says so',
    'The auditor judges the plans of the management. If serious doubt remains and is not disclosed, the opinion cannot be clean.',
    ['Nothing, as the future is outside every audit', 'Left out the basis on which the accounts rest.', 'Values depend on whether the business goes on.'],
    ['A promise in the report that the company will survive', 'Gave a promise that nobody can give.', 'The auditor reports doubt and does not foretell.'],
    ['An order to close the company down at once', 'Took a decision that belongs to others.', 'The auditor has no such power.'],
  ),
  scene(
    'A relationship that held for years breaks: sales rose by 30%, but freight on sales fell. The sales head says, “We were lucky with transport.” What does SA 520 lead to?',
    'Look for evidence that supports or disproves the explanation',
    'An unexpected relationship may point to false sales. An answer by the person concerned has to be tested.',
    ['Accept the answer, as the sales head knows the trade better than others', 'Stopped at the inquiry.', 'An untested explanation is not enough.'],
    ['Reduce the sales in the accounts by 30% at once', 'Jumped to a conclusion.', 'The cause has first to be found.'],
    ['Drop the comparison, as it only causes trouble', 'Threw away the warning.', 'The comparison has done just what it should.'],
  ),
  scene(
    'A company sold land to its managing director at half its market price. The note to the accounts says only “land sold”. What does SA 550 lead to?',
    'Examine the deal and see that the tie is disclosed as required',
    'Dealings with persons tied to the entity may not be on normal terms, and readers have a right to know of them.',
    ['Accept the note, as it is true that land was sold', 'Took a half-truth for enough.', 'It hides who bought and on what terms.'],
    ['Cancel the sale, as such dealings are always unlawful', 'Went beyond the auditor’s power and the law.', 'Such dealings can be lawful if approved and disclosed.'],
    ['Leave it, as the board already knows about it', 'Thought of the wrong readers.', 'The accounts are for the members too.'],
  ),
];

// ---------------------------------------------------------------- c6

const REPORT_USES: readonly Use[] = [
  ['The branch in Kochi is audited by a local firm. The auditor of the company thinks about how far to rely on it.', 600, 610, 'Another independent auditor has examined a component.'],
  ['The client’s own audit department has tested the stores. The statutory auditor weighs its skill and objectivity.', 610, 600, 'The work was done by the internal audit function.'],
  ['An engineer is engaged by the auditor to judge how far a dam has been completed.', 620, 610, 'A specialist from another field helps the auditor.'],
  ['The auditor writes the opinion paragraph and the basis for it in the set order.', 700, 705, 'It is about the opinion and the form of the report.'],
  ['The report of a listed company describes the two matters that took most of the audit effort this year.', 701, 706, 'These are the key audit matters.'],
  ['Stock was overstated by a material amount, and the board will not correct it. The auditor words a qualified opinion.', 705, 706, 'The opinion itself is being modified.'],
  ['A flood is fully described in a note. The auditor points readers to the note, and the opinion stays clean.', 706, 705, 'Attention is drawn to a matter that is properly shown.'],
  ['The auditor checks that last year’s figures, printed beside this year’s, agree with last year’s accounts.', 710, 720, 'Figures of the earlier period are at issue.'],
  ['The chairperson’s letter in the annual report speaks of a record profit. The audited accounts show a loss.', 720, 710, 'The letter is other information beside the accounts.'],
  ['A tenant draws up accounts in the way laid down by a lease contract, only for the landlord. They are to be audited.', 800, 805, 'The accounts follow rules made for one purpose.'],
  ['A lender wants an audit report on the schedule of debtors alone.', 805, 800, 'One item is audited, not a full set of accounts.'],
  ['A one-page summary taken from audited accounts is to be sent to members, with a report on it.', 810, 805, 'The report is on a short form of audited accounts.'],
];

const REPORT_ACTS: Scene[] = [
  scene(
    'The statutory auditor used tests made by the client’s internal auditors. A material error in that area was missed. Who answers for the opinion?',
    'The statutory auditor alone, whatever help was used',
    'SA 610 allows the use of such work after it has been evaluated. The sole responsibility for the opinion stays where it was.',
    ['The internal auditors, as they made the tests', 'Moved the duty to the helper.', 'They have not signed the audit report.'],
    ['Both in equal shares, as they worked together', 'Divided what cannot be divided.', 'Using help does not share out the opinion.'],
    ['Nobody, as the error was in a tested area', 'Let the duty vanish.', 'An opinion always has somebody who answers for it.'],
  ),
  scene(
    'A valuer engaged by the auditor puts a value on rare gems. In a clean report, how should the auditor mention the valuer?',
    'As a rule not at all, as it could look like shared responsibility',
    'SA 620 keeps the sole responsibility with the auditor. A mention in a clean report might be read as a limit on it.',
    ['By name, so that the valuer can be blamed for errors', 'Tried to pass on the duty.', 'The auditor chose the expert and judged the work.'],
    ['By name, with the fee that was paid to the valuer', 'Added a detail nobody needs.', 'The fee tells readers nothing about the opinion.'],
    ['With a qualified opinion, as an expert was needed', 'Took help for a fault in the accounts.', 'Using an expert is not a reason to modify the opinion.'],
  ),
  scene(
    'The accounts are right, and a note describes a lawsuit whose outcome is quite open and may be very large. What fits best?',
    'A clean opinion, with a paragraph that points to the note',
    'The matter is properly shown and is of the first importance to readers. SA 706 is made for such a case.',
    ['A qualified opinion, as the lawsuit is a bad sign', 'Punished correct accounts.', 'A modified opinion needs a misstatement or a lack of evidence.'],
    ['A clean opinion, without any word on the lawsuit', 'Missed a point that readers should notice.', 'The note could easily be overlooked.'],
    ['A disclaimer of opinion, as nobody knows the outcome', 'Took an open future for missing evidence.', 'The evidence shows that the accounts treat it correctly.'],
  ),
  scene(
    'May an auditor use a key audit matter to tell readers about a material misstatement that the board refuses to correct?',
    'No, such a misstatement calls for a modified opinion',
    'SA 701 is no substitute for SA 705. A key audit matter tells how the audit dealt with a point, not that the accounts are wrong.',
    ['Yes, as readers learn of it in either way', 'Took the two for the same.', 'The opinion itself would still say that all is well.'],
    ['Yes, if the board likes this way better', 'Let the client choose the form.', 'The opinion follows from the findings.'],
    ['No, and the misstatement should not be mentioned', 'Kept silent about the main finding.', 'Readers would be misled.'],
  ),
  scene(
    'The annual report says that the company has 40 shops. The audited accounts and the auditor’s own work show 28. What does SA 720 lead to?',
    'Ask the management to look into the difference and correct it',
    'The auditor reads the other information and compares it with the accounts and with what the audit has shown.',
    ['Ignore it, as only the accounts were audited', 'Stopped at the edge of the accounts.', 'A false statement beside them can harm trust in them.'],
    ['Change the accounts so that they show 40 shops', 'Corrected the wrong side.', 'The evidence supports the figure of 28.'],
    ['Audit all 40 shops before the report is signed', 'Went looking for shops that are not there.', 'The standard asks for reading and comparing.'],
  ),
  scene(
    'A company has a branch audited by another firm. The branch auditor’s report came with a remark on missing stock records. What should the principal auditor do?',
    'Consider the remark and its effect on the company’s own report',
    'Relying on another auditor under SA 600 includes dealing with what that auditor reports.',
    ['File the remark, as another firm did the work on the branch', 'Took reliance for indifference.', 'The branch is part of the accounts on which the opinion is given.'],
    ['Copy the remark into the report as the opinion on the whole company', 'Took a part for the whole.', 'Its weight for the company has to be judged.'],
    ['Ask the branch auditor to take back the remark', 'Pressed a colleague to be silent.', 'A finding is to be dealt with and not removed.'],
  ),
  scene(
    'A material part of stock was destroyed with all its records before anybody could test it. The rest of the accounts is right. Which family of outcomes does SA 705 offer?',
    'A qualified opinion or a disclaimer, as evidence is missing',
    'When enough evidence cannot be had, the choice depends on how far the possible effect reaches: qualified if it is limited, a disclaimer if it is pervasive.',
    ['A clean opinion, as nobody is to blame for the loss', 'Looked at blame and not at evidence.', 'The opinion depends on what could be tested.'],
    ['An adverse opinion, as the accounts are proved wrong', 'Took missing evidence for a proven misstatement.', 'An adverse opinion says that the accounts are wrong.'],
    ['An emphasis of matter, as readers should know about it', 'Chose a note where the opinion must change.', 'That paragraph goes with an opinion that is not modified.'],
  ),
  scene(
    'Accounts were drawn up under a loan contract, for the bank alone. The auditor fears that others may read them as normal accounts. What does SA 800 lead to?',
    'A paragraph warning that they serve a special purpose only',
    'Readers are told that the accounts may not suit any other purpose.',
    ['An adverse opinion, as they do not follow the usual rules', 'Measured them by the wrong rules.', 'They are to be judged by the framework that was agreed.'],
    ['A refusal, as only yearly accounts may be audited', 'Saw a ban that does not exist.', 'Such accounts can be audited.'],
    ['A usual report, as all accounts are read by everybody', 'Left out the warning.', 'Others could draw wrong conclusions.'],
  ),
];

const acts = (id: string, conceptId: string, scenes: Scene[]) => sceneTemplate({ id, conceptId, difficulty: 'complex', scenes, hints: ['What is the standard for, and who keeps the responsibility?'] });

export const useTemplates = asTwoMarks(
  subjectOf('U02.subject-of-a-planning-standard', 'c4', 'plan'),
  usesOf('U02.which-planning-standard', 'c4', 'plan', PLAN_USES),
  asksOf('U02.match-planning-standards', 'c4', 'plan'),
  acts('U02.applying-planning-standards', 'c4', PLAN_ACTS),
  subjectOf('U02.subject-of-an-evidence-standard', 'c5', 'evidence'),
  usesOf('U02.which-evidence-standard', 'c5', 'evidence', EVIDENCE_USES),
  asksOf('U02.match-evidence-standards', 'c5', 'evidence'),
  acts('U02.applying-evidence-standards', 'c5', EVIDENCE_ACTS),
  subjectOf('U02.subject-of-a-reporting-standard', 'c6', 'report'),
  usesOf('U02.which-reporting-standard', 'c6', 'report', REPORT_USES),
  asksOf('U02.match-reporting-standards', 'c6', 'report'),
  acts('U02.applying-reporting-standards', 'c6', REPORT_ACTS),
);
