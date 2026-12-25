/** U04 templates, first half: audit risk and its three parts (c1), the risk model in figures (c2), and internal control with its parts and limits (c3, c4). */
import { toDecimals } from '@/engine/math/round';
import { PERCENT, percents } from '../C/costing.shared';
import { asTwoMarks, classifyTemplate, computedTextTemplate, err, fact, factTemplate, figureTemplate, item, scene, sceneTemplate, statementsTemplate, COMPANIES, type Fact, type Scene } from './U01.shared';

// ---------------------------------------------------------------- c1

const which = classifyTemplate({
  id: 'U04.which-risk',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    inherent: { label: 'Inherent risk', means: 'Inherent risk lies in the nature of an item, before any control is thought of.' },
    control: { label: 'Control risk', means: 'Control risk is the risk that the client’s controls neither prevent nor find a misstatement in time.' },
    detection: { label: 'Detection risk', means: 'Detection risk is the risk that the auditor’s own procedures miss a misstatement.' },
    business: { label: 'A risk of the business, and no part of audit risk by itself', means: 'A risk of the business threatens its success, while audit risk is about a wrong opinion on the accounts.' },
  },
  ask: 'Which risk does this show most directly?',
  hints: ['Does it lie in the item, in the client’s controls, in the auditor’s tests, or in the market?'],
  items: [
    item('The value of a complex contract rests on many guesses about future interest rates.', 'inherent', 'detection', 'The item is hard to measure by its very nature.'),
    item('Small gems are easy to steal and hard to value.', 'inherent', 'control', 'It follows from the kind of goods, whatever the controls may be.'),
    item('Cash is more open to theft than a factory building is.', 'inherent', 'control', 'The danger lies in the nature of cash.'),
    item('Technology moves so fast that old stock may stand in the books above what it will fetch.', 'inherent', 'business', 'The kind of goods makes a wrong value more likely, before any control is considered.'),
    item('One clerk both orders goods and approves the payment for them, and nobody checks it.', 'control', 'inherent', 'The client’s own arrangement would not stop or find a false payment.'),
    item('The client has not reconciled its bank account since June.', 'control', 'detection', 'A control of the client is not working.'),
    item('A new computer program accepts sales invoices without a customer number.', 'control', 'inherent', 'The client’s system lets errors through.'),
    item('The auditor chose a sample that happens to contain none of the false invoices.', 'detection', 'control', 'The misstatement is there, but the auditor’s test missed it.'),
    item('An assistant of the auditor did not notice that a voucher had been changed.', 'detection', 'inherent', 'The mistake lies in the auditor’s own work.'),
    item('The auditor used a test that does not suit the purpose, and so saw nothing wrong.', 'detection', 'control', 'The choice of tests is the auditor’s.'),
    item('Fuel prices may rise and eat up the profit of a transport firm that records all costs correctly.', 'business', 'inherent', 'A loss that is correctly recorded is no misstatement.'),
    item('A rival opens a cheaper shop next door, and sales may fall. The books are in perfect order.', 'business', 'control', 'Falling sales do not make the accounts wrong.'),
  ],
});

const RISK: Fact[] = [
  fact('Audit risk is the risk of giving an unsuitable opinion on accounts that are materially misstated.', 'Audit risk is the risk that the client will not pay the audit fee.', 'It concerns a clean opinion on wrong accounts.'),
  fact('Inherent risk and control risk exist whether or not there is an audit.', 'Inherent risk and control risk come into being only when an audit begins.', 'They belong to the client. The auditor finds and assesses them.'),
  fact('Detection risk is the only part of audit risk that the auditor can change directly.', 'Inherent risk is the only part of audit risk that the auditor can change directly.', 'More, better or better-timed tests lower it.'),
  fact('The higher the inherent and control risks are, the lower the detection risk has to be.', 'The higher the inherent and control risks are, the higher the detection risk may be.', 'Otherwise the audit risk would rise above the level that can be accepted.'),
  fact('Audit risk can be brought down to a low level, but not to nil.', 'Audit risk can be brought down to nil by enough testing.', 'Samples, estimates and hidden fraud leave something over in every audit.'),
  fact('Inherent risk and control risk together form the risk of material misstatement.', 'Inherent risk and detection risk together form the risk of material misstatement.', 'Both lie on the client’s side, before the auditor’s tests.'),
  fact('A low detection risk calls for more substantive work.', 'A low detection risk calls for less substantive work.', 'The auditor wants to miss little, and so has to look more closely.'),
  fact('Inherent risk is assessed without taking the client’s controls into account.', 'Inherent risk is assessed after the client’s controls have been taken into account.', 'The controls come in with control risk.'),
];
const riskTrue = factTemplate({ id: 'U04.true-of-audit-risk', conceptId: 'c1', difficulty: 'easy', about: 'audit risk', facts: RISK, hints: ['Which parts belong to the client, and which to the auditor?'] });
const riskStatements = statementsTemplate({ id: 'U04.statements-on-audit-risk', conceptId: 'c1', difficulty: 'complex', about: 'audit risk and its parts', facts: RISK, hints: ['Two parts lie with the client, one with the auditor. They work against each other.'] });

const CHANGE: Scene[] = [
  scene('Both inherent risk and control risk are judged high for sales. Which step lowers audit risk?', 'Testing more sales, and with stronger tests', 'Detection risk is the part that the auditor can change. More and better tests bring it down.', ['Writing a lower control risk into the file', 'Changed the label and not the risk.', 'The risk has to be assessed as it is.'], ['Telling the client to sell simpler goods', 'Tried to change the inherent risk.', 'The auditor does not choose the client’s business.'], ['Accepting a higher detection risk for sales', 'Moved it the wrong way.', 'Two high risks call for a low detection risk.']),
  scene('Controls over wages were tested and work very well. What may the auditor do?', 'Accept a higher detection risk, and test fewer wage items', 'A low control risk leaves more room. Some substantive work is still needed on material wages.', ['Accept a lower detection risk, and test fewer wage items', 'Joined two things that do not go together.', 'Fewer tests mean a higher detection risk.'], ['Leave wages out of the audit altogether', 'Went too far.', 'Controls can fail, so some tests stay.'], ['Raise the inherent risk of wages, so that the three risks balance', 'Tried to balance the parts.', 'Inherent risk does not depend on the controls.']),
  scene('In December the client dismisses its internal auditor, and approvals stop. Which part of audit risk changes first?', 'Control risk, which rises from that month on', 'The client’s own controls have become weaker. The auditor has to answer with more work on these months.', ['Inherent risk, which falls as fewer people are at work', 'Named a part that has not changed.', 'The nature of the items is the same.'], ['Detection risk, which falls by itself in such a case', 'Expected the auditor’s risk to move alone.', 'It falls only if the auditor does more.'], ['None, as the auditor is not to blame for it', 'Asked about blame.', 'The risk of misstatement has grown all the same.']),
  scene('The audit team is new and tired. The partner adds a second review of all work on estimates. Which risk is the review meant to lower?', 'Detection risk, as errors of the team itself may be found', 'Wrong or careless work by the auditor is part of detection risk. Review and supervision lower it.', ['Control risk, as a review is one of the controls of the client', 'Took the auditor’s review for a control of the client.', 'The client’s controls have not changed.'], ['Inherent risk, as estimates become easier to make', 'Thought that a review changes the item.', 'Estimates stay hard to judge.'], ['The risk of the business, as the team works faster', 'Mixed up the audit with the business.', 'The review does not touch the market.']),
  scene('A client asks, “If you test every single voucher, will the audit risk be nil?” What is the right answer?', 'No, since vouchers may be forged and estimates may be wrong', 'Testing everything removes the risk of sampling. Other limits of an audit remain.', ['Yes, since nothing has been left out of the test', 'Thought of sampling only.', 'A forged voucher looks right each time.'], ['Yes, if the partner has done the work in person', 'Relied on rank.', 'Partners can also be deceived or mistaken.'], ['No, since testing every voucher is against the law', 'Gave a reason that does not exist.', 'It is allowed, but seldom sensible.']),
  scene('The auditor may set the detection risk for debtors at 5% or at 30%. What does the choice of 5% mean for the work?', 'More confirmations, sent for the date of the year end itself', 'A low detection risk needs more evidence, better evidence, or evidence nearer the year end.', ['Fewer confirmations, as the risk is already low', 'Took the target for a fact.', 'The low level has to be reached by work.'], ['The same work, as the figure is only a formality', 'Saw no link between risk and tests.', 'The level guides kind, time and size of the tests.'], ['More tests of controls, and none of debtors', 'Mixed up two parts of audit risk.', 'Detection risk is lowered by substantive procedures.']),
  scene('Two clients have equal controls. One sells cement in bags, the other makes long-term contracts with uncertain outcomes. Where should the detection risk be lower?', 'At the second, whose inherent risk is higher', 'With equal controls, the higher inherent risk calls for a lower detection risk.', ['At the first, whose goods are easier to count', 'Chose the easier item.', 'Easy items need less evidence.'], ['At both alike, since the controls are equal', 'Left out inherent risk.', 'The two differ in the nature of their business.'], ['At neither, since the auditor cannot change it', 'Took the auditor’s own part for a given one.', 'Detection risk is the part that can be changed.']),
  scene('An auditor assessed control risk as low without testing any control. What is wrong?', 'Reliance on controls has to rest on tests that they work', 'Rules on paper may not be followed. If they are not tested, the auditor cannot rely on them to do less substantive work.', ['Nothing, since control risk is a matter of feeling', 'Took judgement for guesswork.', 'The judgement needs evidence.'], ['Control risk belongs to the management and may not be assessed', 'Mixed up owning and assessing.', 'The auditor assesses what the client has.'], ['Control risk should have been set at nil, not at low', 'Went further in the wrong direction.', 'No system of controls is without limits.']),
];
const change = sceneTemplate({ id: 'U04.what-can-the-auditor-change', conceptId: 'c1', difficulty: 'medium', scenes: CHANGE, hints: ['Inherent and control risk are found, not made. What is left to the auditor?'] });

// ---------------------------------------------------------------- c2

const MODEL = 'Audit risk = inherent risk × control risk × detection risk.';
const pc = (n: number) => `${Number(toDecimals(n, 2))}%`;
/** Risks are judgements, so the audit risk that is given stands in whole or half per cents. */
export const MODEL_NOTE = 'The percentages stand for the auditor’s judgement. They show a direction and are no exact measure.';
const halves = (n: number) => Math.abs(n * 2 - Math.round(n * 2)) < 1e-9;
const AREAS = ['sales', 'stock', 'trade receivables', 'purchases', 'wages', 'cash receipts', 'contract revenue', 'spare parts'] as const;

const detection = figureTemplate({
  id: 'U04.detection-risk-to-accept',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [ir, cr, dr] = [rng.pick([50, 60, 75, 80, 90, 100]), rng.pick([20, 25, 30, 40, 50, 60, 80]), rng.pick([5, 8, 10, 12, 15, 20, 25])];
    const ar = (ir * cr * dr) / 10_000;
    if (!halves(ar) || ar < 1 || ar > 6) return null;
    const rmm = (ir * cr) / 100;
    return {
      text: `For the ${rng.pick(AREAS)} of ${rng.pick(COMPANIES)} Ltd., the auditor judges inherent risk at ${ir}% and control risk at ${cr}%. The audit risk is to be held at ${pc(ar)}. What detection risk can be accepted?`,
      conventions: [MODEL, MODEL_NOTE],
      hints: ['First multiply the two risks that lie with the client.', 'Then see what the third factor has to be.'],
      working: [
        { title: 'Risk of material misstatement', text: `${ir}% × ${cr}% = ${pc(rmm)}` },
        { title: 'Detection risk', text: `${pc(ar)} ÷ ${pc(rmm)} = ${pc(dr)}` },
      ],
      explanation: `The client’s side gives ${pc(rmm)}. The auditor’s tests may miss ${pc(dr)} of such misstatements, so that ${pc(ar)} remains.`,
      answer: dr,
      errors: [
        err((ar / ir) * 100, 'Divided by the inherent risk alone.', 'Both risks of the client belong in the divisor.', true),
        err((ar / cr) * 100, 'Divided by the control risk alone.', 'Both risks of the client belong in the divisor.'),
        err(rmm, 'Stopped at the risk of material misstatement.', 'The audit risk still has to be divided by it.'),
        err((ar / (ir + cr)) * 100, 'Added the two risks of the client.', 'They are multiplied.'),
        err(100 - dr, 'Gave the assurance that the tests have to supply.', 'The question asks for the risk that may remain.'),
      ],
    };
  },
  check: (q) => { const [ir = NaN, cr = NaN, ar = NaN] = percents(q); return (ar / ((ir / 100) * (cr / 100))); },
});

const auditRisk = figureTemplate({
  id: 'U04.audit-risk-from-its-parts',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [ir, cr, dr] = [rng.pick([40, 50, 60, 70, 80, 90]), rng.pick([20, 30, 40, 50, 60, 70]), rng.pick([5, 10, 15, 20, 25, 30])];
    const ar = (ir * cr * dr) / 10_000;
    if (!halves(ar) || ar > 10) return null;
    return {
      text: `An auditor of ${rng.pick(COMPANIES)} Ltd. looks at ${rng.pick(AREAS)}. Inherent risk is ${ir}%, control risk is ${cr}% and the planned tests leave a detection risk of ${dr}%. What is the audit risk for this area?`,
      conventions: [MODEL, MODEL_NOTE],
      hints: ['A misstatement must arise, slip through the controls and escape the auditor.'],
      working: [
        { title: 'Arises and passes the controls', text: `${ir}% × ${cr}% = ${pc((ir * cr) / 100)}` },
        { title: 'And is missed by the auditor', text: `${pc((ir * cr) / 100)} × ${dr}% = ${pc(ar)}` },
      ],
      explanation: `All three have to happen together, so the risks are multiplied: ${pc(ar)}.`,
      answer: ar,
      errors: [
        err((ir * cr) / 100, 'Left out the detection risk.', 'This is the risk of material misstatement, before the auditor’s tests.', true),
        err((ir + cr + dr) / 3, 'Took the average of the three risks.', 'The risks are multiplied.'),
        err((ir * (100 - cr) * dr) / 10_000, 'Used the chance that the controls work.', 'Control risk is the chance that they fail, and it is given as such.'),
        err(((100 - ir) * cr * dr) / 10_000, 'Took the inherent risk away from 100% first.', 'The inherent risk itself is the factor.'),
        err(ar / 10, 'Put the decimal point one place too far to the left.', 'Work with 0.5 for 50%, or divide the product of the three rates by 10,000.'),
      ],
    };
  },
  check: (q) => { const [ir = NaN, cr = NaN, dr = NaN] = percents(q); return ir * (cr / 100) * (dr / 100); },
});

/** After a change in control risk: which new detection risk, and what it means for the tests. */
const reply = (dr: number, was: number) => `${pc(dr)}, which means ${dr < was ? 'more' : 'less'} substantive work`;
const moved = computedTextTemplate({
  id: 'U04.when-control-risk-moves',
  conceptId: 'c2',
  difficulty: 'complex',
  build(rng) {
    const ir = rng.pick([50, 60, 80, 100]);
    const [cr1, cr2] = rng.pick([[20, 40], [40, 20], [25, 50], [50, 25], [30, 60], [60, 30], [20, 80], [80, 20], [40, 80], [80, 40]] as const);
    const dr1 = rng.pick([8, 10, 12, 16, 20, 24, 30, 40]);
    const ar = (ir * cr1 * dr1) / 10_000;
    const dr2 = (dr1 * cr1) / cr2;
    if (!halves(ar) || !halves(dr2) || dr2 > 60 || dr2 < 4 || ar > 8) return null;
    const wrongWay = (dr1 * cr2) / cr1;
    const opposite = (dr: number, was: number) => `${pc(dr)}, which means ${dr < was ? 'less' : 'more'} substantive work`;
    return {
      text: `For ${rng.pick(AREAS)}, the auditor of ${rng.pick(COMPANIES)} Ltd. planned with inherent risk ${ir}%, control risk ${cr1}% and detection risk ${dr1}%. Tests now show that control risk is ${cr2}%. Audit risk and inherent risk stay as they were. What is the new detection risk, and what does it mean?`,
      conventions: [MODEL, MODEL_NOTE],
      hints: ['Work out the audit risk of the first plan, then the detection risk that keeps it.', 'A lower detection risk has to be earned by work.'],
      working: [
        { title: 'Audit risk of the plan', text: `${ir}% × ${cr1}% × ${dr1}% = ${pc(ar)}` },
        { title: 'New detection risk', text: `${pc(ar)} ÷ (${ir}% × ${cr2}%) = ${pc(ar)} ÷ ${pc((ir * cr2) / 100)} = ${pc(dr2)}` },
      ],
      explanation: `Control risk has ${cr2 > cr1 ? 'risen, so detection risk must fall' : 'fallen, so detection risk may rise'} from ${pc(dr1)} to ${pc(dr2)}. That means ${dr2 < dr1 ? 'more' : 'less'} substantive work.`,
      correct: reply(dr2, dr1),
      errors: [
        err(reply(wrongWay, dr1), 'Moved the detection risk in the same direction as the control risk.', 'If audit risk is to stay the same, one must fall when the other rises.', true),
        err(opposite(dr2, dr1), 'Found the right figure and drew the wrong conclusion.', 'The lower the detection risk, the more work is needed.'),
        err(opposite(wrongWay, dr1), 'Moved the figure the wrong way and misread it as well.', 'Work out the audit risk first and divide it by the new risk of misstatement.'),
      ],
    };
  },
  check: (q) => { const [, cr1 = NaN, dr1 = NaN, cr2 = NaN] = percents(q); return reply((dr1 * cr1) / cr2, dr1); },
});

// ---------------------------------------------------------------- c3 and c4

const parts = classifyTemplate({
  id: 'U04.which-part-of-control',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    environment: { label: 'Control environment', means: 'The control environment is the attitude and the structure at the top.' },
    assessment: { label: 'Risk assessment process', means: 'The risk assessment process finds what may go wrong and decides what to do about it.' },
    information: { label: 'Information system and communication', means: 'The information system records transactions and tells people their duties.' },
    activities: { label: 'Control activities', means: 'Control activities are the single checks, such as approvals and counts.' },
    monitoring: { label: 'Monitoring of controls', means: 'Monitoring asks from time to time whether the controls still work.' },
  },
  ask: 'To which part of internal control does this belong?',
  hints: ['Attitude at the top, finding risks, recording, single checks, or watching over the checks?'],
  items: [
    item('The directors keep to the code of conduct themselves and dismiss a manager who broke it.', 'environment', 'activities', 'The example set at the top shapes everything below.'),
    item('The company hires able staff and makes clear who answers for what.', 'environment', 'information', 'Competence and clear responsibility belong to the setting in which all controls work.'),
    item('Before opening a branch abroad, the managers list what could go wrong with its cash and accounts.', 'assessment', 'monitoring', 'Possible problems are found in advance.'),
    item('Each year the board discusses which new threats the accounts face, such as a change of software.', 'assessment', 'environment', 'New risks are looked for and weighed.'),
    item('Every sale gets a number and passes from the order to the ledger in a fixed way.', 'information', 'activities', 'It is the path by which transactions are recorded.'),
    item('A manual tells the staff how to enter returns and whom to inform about errors.', 'information', 'monitoring', 'It makes duties in the recording of transactions known.'),
    item('A payment above ₹ 50,000 needs a second signature.', 'activities', 'environment', 'An approval is a single check.'),
    item('The stores are locked, and only two people have keys.', 'activities', 'assessment', 'It is a physical safeguard.'),
    item('Every month the cash in the safe is counted and compared with the books.', 'activities', 'monitoring', 'A count with a comparison is a single check on an asset.'),
    item('The internal audit department tests twice a year whether the approval rules are still followed.', 'monitoring', 'activities', 'It does not approve anything. It asks whether the checks work.'),
    item('The audit committee follows up whether weaknesses reported last year have been put right.', 'monitoring', 'assessment', 'The working of controls over time is watched.'),
  ],
});

const kinds = classifyTemplate({
  id: 'U04.prevent-find-or-correct',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    prevent: { label: 'Preventive control', means: 'A preventive control stops an error or fraud before it happens.' },
    detect: { label: 'Detective control', means: 'A detective control brings an error or fraud to light after it has happened.' },
    correct: { label: 'Corrective control', means: 'A corrective control puts right what has been found and stops it from coming back.' },
    none: { label: 'No control, but a weakness', means: 'A weakness leaves the way open for error or fraud.' },
  },
  ask: 'What kind of control is this, if it is one at all?',
  hints: ['Before, after, or putting right? Or does it open a door?'],
  items: [
    item('The system refuses an order that would take a customer above the credit limit.', 'prevent', 'detect', 'The wrong sale does not take place.'),
    item('Only people with a pass can enter the store.', 'prevent', 'detect', 'It keeps the wrong people out from the start.'),
    item('A cheque is valid only with two signatures.', 'prevent', 'correct', 'A single person cannot pay money out.'),
    item('Each month the cash book is compared with the bank statement.', 'detect', 'prevent', 'The comparison shows errors that have already been made.'),
    item('Stock is counted without notice and compared with the register.', 'detect', 'prevent', 'Losses show up after they have arisen.'),
    item('A report lists all invoice numbers that are missing in the sequence.', 'detect', 'correct', 'The gap is brought to light after the event.'),
    item('After a double payment was found, the money is claimed back and the program is changed.', 'correct', 'detect', 'What was found is put right, and its cause is removed.'),
    item('Lost data are brought back from last night’s copy.', 'correct', 'prevent', 'The damage has happened and is being repaired.'),
    item('The cashier also makes the bank reconciliation, and no one looks at it.', 'none', 'detect', 'The person who could hide a theft is the one who checks.'),
    item('All staff of the accounts office use the same password.', 'none', 'prevent', 'Nobody can be held to account for an entry.'),
    item('Blank cheques are signed in advance, so that work goes on during holidays.', 'none', 'prevent', 'Anybody who finds one can draw money.'),
  ],
});

const LIMITS = {
  collusion: { label: 'Collusion of two or more people', means: 'Collusion means that people who should check each other work together.' },
  override: { label: 'Override by management', means: 'Override means that someone in charge sets the control aside.' },
  human: { label: 'Human error', means: 'Human error covers fatigue, carelessness and misunderstanding.' },
  cost: { label: 'Cost of the control', means: 'A control is left out when it would cost more than it saves.' },
  outdated: { label: 'A control that has gone out of date', means: 'A control goes out of date when the business changes and the control does not.' },
} as const;
const limits = classifyTemplate({
  id: 'U04.which-limit-of-control',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: LIMITS,
  ask: 'Which limit of internal control does this show?',
  hints: ['Is it people together, a person at the top, a slip, money, or time that has passed?'],
  items: [
    item('The storekeeper and the gatekeeper share the money from goods that leave without a pass.', 'collusion', 'override', 'Each of them was meant to check the other.'),
    item('A buyer and a supplier agree on a false price, and the buyer’s assistant signs for a share.', 'collusion', 'human', 'Several people act together to get round the check.'),
    item('The finance head tells a clerk to enter a sale without the usual papers.', 'override', 'collusion', 'Someone with power sets the rule aside.'),
    item('The owner takes money from the safe, and the cashier does not dare to ask for a voucher.', 'override', 'human', 'A person at the top stands above the rule.'),
    item('A tired clerk approves an invoice with a wrong total.', 'human', 'override', 'The check was made, but carelessly.'),
    item('A new employee misunderstood which column of the count sheet to fill in.', 'human', 'outdated', 'It is an honest mistake.'),
    item('A small shop does not hire a second cashier only to check the first one.', 'cost', 'human', 'The check would cost more than it could save.'),
    item('A mill does not weigh each bag of sweepings, as the scale and the staff would cost more than the sweepings are worth.', 'cost', 'outdated', 'The control does not pay.'),
    item('The approval form still names a manager who left three years ago, so nobody signs it now.', 'outdated', 'human', 'The organisation changed, and the control stayed behind.'),
    item('Cash sales are closely checked, but most customers now pay by phone, and nobody looks at that.', 'outdated', 'cost', 'The way of paying has changed, and the control has not followed.'),
  ],
});

const DESPITE: Scene[] = [
  scene('Every payment needs two signatures. The two people who sign are brothers and have shared false payments for a year. Which conclusion is right?', 'The rule is sound, but people acting together can defeat it', 'Collusion is a limit of every system. Rotating the people who sign, and a review by a third person, make it harder.', ['The rule was never of any use, and one signature would do', 'Threw away a good control.', 'One signature would make the fraud still easier.'], ['The rule proves that no fraud can have taken place', 'Took a control for a proof.', 'The case shows the opposite.'], ['A third brother should sign as well, to make the rule complete', 'Added a person who is just as close.', 'What counts is that the people are independent.']),
  scene('A managing director orders a clerk to enter ₹ 3 crore of sales without papers. All controls for ordinary sales are excellent. What should the auditor learn from this?', 'Test unusual entries at the top, however good the controls are', 'Controls work for the usual transactions. Override by those in charge goes past them.', ['Rely on the controls, as they have been found excellent', 'Forgot who stands above the controls.', 'The entry did not pass through them.'], ['Blame the clerk alone, as the clerk made the entry', 'Looked at the hand and not at the order.', 'The order came from the top.'], ['Ask the managing director to confirm the sales and accept them', 'Asked the person who gave the order.', 'The answer has no value without papers.']),
  scene('A kiosk sells tea for ₹ 1,200 a day. A consultant offers a system of cameras and scales for ₹ 9 lakh. What is the sensible view?', 'The control would cost more than any loss it could prevent', 'A control has to pay. The owner can count the cash and the cups at the end of the day.', ['Every control has to be installed, whatever it may cost', 'Left out the cost.', 'Reasonable assurance takes cost into account.'], ['A small business needs no control of any kind', 'Went too far the other way.', 'Simple checks by the owner cost nothing.'], ['The system should be bought, as tea is easy to steal', 'Looked at the danger only.', 'The loss can never come near the cost.']),
  scene('Controls were tested in May and worked well. In August a new computer system replaced the old one. The auditor relies on the test of May for the whole year. What is wrong?', 'The controls of the new system have not been tested at all', 'Controls change with the business. The evidence of May covers the old system only.', ['Nothing, as controls that worked once will go on working', 'Took the past for the present.', 'The new system has other controls.'], ['Tests of controls may be made only on the last day of the year', 'Invented a rule.', 'They can be spread over the year.'], ['A computer system has no controls that could be tested', 'Saw controls only where people sign.', 'Programs contain many checks.']),
  scene('A careful clerk with a good record passed an invoice of ₹ 86,000 as ₹ 68,000. The second person signed without looking. Which limit shows here, and what helps?', 'Human error; clear duties and spot checks help', 'Neither of the two meant harm. A signature given without looking is no check.', ['Collusion; the police should be called in', 'Took a slip for a plot.', 'Nothing shows that the two acted together on purpose.'], ['Override; the board should be replaced', 'Looked at the top.', 'Nobody in charge gave an order.'], ['Cost; the second signature should be dropped', 'Named a limit that plays no part.', 'The second look costs little, if it is really made.']),
  scene('A board says, “Our controls are so good that our accounts must be right.” What is the best answer?', 'Good controls give reasonable assurance, and never a complete one', 'Errors of judgement, collusion and override remain possible in the best system.', ['Good controls make an audit of the accounts needless', 'Drew a conclusion that does not follow.', 'The law and the limits of control both speak against it.'], ['Good controls have no effect at all on the accounts', 'Went too far the other way.', 'They prevent and find many errors.'], ['Good controls are a matter for the auditor and not for a board', 'Gave the duty to the wrong side.', 'The management sets them up and keeps them.']),
  scene('In a firm with two employees, one keeps the cash and the other the books. When one is on leave, the other does both. What helps most?', 'The owner checks cash and books in person at such times', 'Where duties cannot be divided, a watchful owner takes the place of internal check.', ['The two should give up their leave for good', 'Removed a useful safeguard.', 'Leave helps to reveal what has been hidden.'], ['The books should not be written while one is away', 'Stopped the record.', 'Gaps in the books make things worse.'], ['Nothing is needed, as the two know each other well', 'Relied on trust.', 'Trust is no control.']),
  scene('The system stops an order above a customer’s credit limit. To keep sales going, a manager raises all limits to ₹ 100 crore. What has happened?', 'The control still runs, but it can no longer stop anything', 'It has been overridden by a change of its settings. Such changes need approval and a record.', ['The control has become stronger, as the limit is higher', 'Read the number the wrong way.', 'A limit that nobody reaches is no limit.'], ['The control has worked, as no order was refused', 'Took silence for success.', 'Nothing was refused because nothing could be.'], ['The control was corrective, so nothing has been lost', 'Mixed up the kinds of control.', 'It was meant to prevent bad sales.']),
];
const despite = sceneTemplate({ id: 'U04.when-controls-fail', conceptId: 'c4', difficulty: 'complex', scenes: DESPITE, hints: ['Which limit of control is at work, and what would really help?'] });

export const riskTemplates = asTwoMarks(which, riskTrue, change, riskStatements, detection, auditRisk, moved, parts, kinds, limits, despite);
