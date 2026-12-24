/** U19 templates, first part: the report on internal financial controls (c1), design and operation (c2), deficiency and material weakness (c3), the kind of opinion (c4). */
import { asTwoMarks, classifyTemplate, computedTextTemplate, err, fact, factTemplate, item, matchTemplate, scene, sceneTemplate, statementsTemplate, tfTemplate, COMPANIES, type Fact, type Scene } from './U01.shared';

// ---------------------------------------------------------------- c1

const REPORT: Fact[] = [
  fact('The opinion on controls speaks of the balance sheet date.', 'The opinion on controls speaks of the day on which the report is signed.', 'For a year to 31 March, the question is whether the controls were adequate and worked as at 31 March.'),
  fact('The report covers controls with reference to financial statements.', 'The report covers controls over the quality of the products.', 'The auditor looks at controls that keep the accounts right.'),
  fact('The report on controls has to be given for the yearly accounts, not for quarterly results.', 'The report on controls has to be given for quarterly results, not for the yearly accounts.', 'Section 143(3)(i) is a part of the report on the yearly accounts.'),
  fact('The auditor says whether the controls are adequate and whether they work.', 'The auditor says only whether the controls are written down in a manual.', 'A good manual that nobody follows prevents no error.'),
  fact('The report may stand in an annexure to the audit report.', 'The report has to be given by a second auditor.', 'The same auditor gives both opinions, and the audit report refers to the annexure.'),
  fact('The controls are laid down by the company, and the auditor gives an opinion on them.', 'The controls are laid down by the auditor, and the company gives an opinion on them.', 'The report itself says so in the paragraphs on responsibilities.'),
  fact('The report warns that controls can fail or be evaded, even if they were sound on the balance sheet date.', 'The report promises that controls that were sound on the balance sheet date cannot fail later.', 'People make slips, act together against the rules, or let a rule fall out of use.'),
  fact('A one person company and a small private company are free from this report if their filings are in order.', 'A listed company is free from this report if its filings are in order.', 'The exemption of 2017 is for private companies only.'),
];
const reportTrue = factTemplate({ id: 'U19.true-of-the-report-on-controls', conceptId: 'c1', difficulty: 'easy', about: 'the auditor’s report on internal financial controls', facts: REPORT, hints: ['Which controls, on which day, for whom?'] });
const reportTf = tfTemplate({ id: 'U19.tf-report-on-controls', conceptId: 'c1', difficulty: 'easy', facts: REPORT, hints: ['Think of section 143(3)(i): adequate, and working.'] });

// ---------------------------------------------------------------- c2

const fault = classifyTemplate({
  id: 'U19.design-or-operation',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    design: { label: 'The design is weak', means: 'The design is weak if a needed control is missing, or could not work even if everyone followed it.' },
    use: { label: 'The operation failed', means: 'The operation failed if a sound rule exists, but was not followed or was applied by the wrong person.' },
    fine: { label: 'No deficiency was found', means: 'There is no deficiency if a suitable control exists and was followed.' },
    out: { label: 'It lies outside this report', means: 'Rules that have no bearing on the financial statements are outside the report under section 143(3)(i).' },
  },
  ask: 'The auditor tests controls for the report under section 143(3)(i). What does this finding show?',
  hints: ['Is there a rule? Would it work? Was it followed? Does it touch the accounts?'],
  items: [
    item('No one compares the bank statement with the cash book, and no rule asks for it.', 'design', 'use', 'A needed control does not exist.'),
    item('By the rules, one person enters new suppliers, approves their invoices and pays them.', 'design', 'use', 'Even if everybody keeps to these rules, false invoices can pass.'),
    item('The software lets every user change selling prices, and nobody has thought of a limit.', 'design', 'use', 'A needed limit does not exist.'),
    item('Reconciliations have to be made monthly, but none was made from August to January.', 'use', 'design', 'The rule is sound, but it was not kept.'),
    item('Payments need two signatures. In 9 of 40 cases there was only one.', 'use', 'fine', 'The rule is sound, but it was not kept.'),
    item('Credit limits have to be approved by the finance head. A trainee approved them for months.', 'use', 'design', 'The wrong person applied the rule.'),
    item('All 40 tested invoices were compared with order and goods note before payment, as the rule asks.', 'fine', 'use', 'The rule is suitable, and the sample shows that it was followed.'),
    item('The store is counted each quarter, differences are explained, and the count sheets are signed, as the rule asks.', 'fine', 'design', 'The rule is suitable, and it was followed.'),
    item('The canteen does not follow the menu plan that the management has approved.', 'out', 'use', 'The menu does not touch the accounts.'),
    item('Visitors do not always wear the badge that the gate gives them.', 'out', 'use', 'Badges do not touch the accounts.'),
  ],
});

const TESTS: Scene[] = [
  scene('How does an auditor test first whether a control over purchases is suitably designed?', 'Follow one purchase through the whole process', 'Such a walk-through shows who does what, and where an error could slip in.', ['Add up the purchases account for the year', 'Tested the amount.', 'The sum says nothing about the control.'], ['Ask a supplier to confirm the balance', 'Tested the balance.', 'The supplier does not know the client’s controls.'], ['Count the goods in the store on 31 March', 'Tested the stock.', 'A count shows goods and not the approval of purchases.']),
  scene('A control was applied 250 times in the year. The auditor saw the clerk apply it once. What is missing?', 'Evidence that it worked at other times as well', 'A person who is watched is careful. A sample over the period shows what happened without a witness.', ['Evidence that the clerk has read the manual', 'Asked for less.', 'The clerk has just applied the rule.'], ['Evidence that the control is written down twice', 'Asked for paper.', 'Copies prove no use.'], ['Nothing, as one good case is proof enough', 'Took one case for all.', 'The other 249 are unknown.']),
  scene('Up to November nobody reviewed journal entries. From December on the finance head did so every month, and the auditor’s tests from December to March found no failure. Which opinion on this control as at 31 March is possible?', 'An unmodified one, as it was put right in time', 'The opinion speaks of 31 March. The control must have run long enough before that date to be tested.', ['An adverse one, as it was missing for eight months', 'Looked at the whole year.', 'For the opinion on controls, 31 March counts.'], ['None, as a control may not change in the year', 'Invented a rule.', 'Companies may improve their controls at any time.'], ['A qualified one, as the finance head is no auditor', 'Mixed the roles.', 'The control is a task of the company.']),
  scene('In that company, where a control was missing until November, what follows for the audit of the accounts themselves?', 'More tests of the entries made up to November', 'The accounts cover the whole year. For the months without the control, the entries have to be tested directly.', ['Nothing, as the control works on 31 March', 'Used the date of the other opinion.', 'Entries of May are a part of the accounts.'], ['A disclaimer, as eight months cannot be tested', 'Gave up.', 'The entries can still be tested directly.'], ['Fewer tests, as the control is now stronger', 'Turned the effect round.', 'The control did not protect the earlier months.']),
  scene('Which finding tells the auditor most about the “tone at the top” in a company?', 'The managing director orders staff to skip approvals', 'If those at the top ignore the rules, no other control can be relied on. The control environment is the base of all.', ['A new clerk has forgotten to date a voucher', 'Chose a small slip.', 'A single slip says little about the top.'], ['A supplier has sent an invoice a week late', 'Chose an event outside.', 'It says nothing about the company’s leaders.'], ['The office has moved to a smaller building', 'Chose a neutral fact.', 'It has no link with controls.']),
  scene('The payroll is run by an outside service firm. Can the company’s auditor ignore the controls there?', 'No, as they affect the accounts of the company', 'The auditor uses a report on the controls of the service firm, or tests how the company checks its figures.', ['Yes, as the service firm has its own auditor', 'Passed the duty on.', 'That auditor reports on the accounts of the service firm.'], ['Yes, as payroll is no part of the accounts', 'Overlooked a large cost.', 'Wages are among the largest expenses.'], ['No, as a company may not use a service firm', 'Invented a ban.', 'It is allowed.']),
  scene('A control is done by the software: it blocks a payment above ₹ 1 lakh without approval. What has to be sound besides the block itself?', 'The controls over changes to the software', 'If anyone could switch the block off and on again, it would protect nothing. These are the general controls over IT.', ['The controls over the paper in the printer', 'Chose a side matter.', 'Paper does not change the block.'], ['The approval of the block by the bank', 'Asked an outsider.', 'The bank does not run the client’s software.'], ['The number of payments below ₹ 1 lakh', 'Looked at other payments.', 'They do not concern the block.']),
  scene('Which test gives the strongest evidence that an approval control worked?', 'Doing the check again for a sample of cases', 'If the auditor repeats the work and reaches the same result, the control is proved. Questions alone are the weakest evidence.', ['Asking the manager whether approvals were given', 'Relied on an answer.', 'An answer needs support.'], ['Reading the rule about approvals once more', 'Stayed with the design.', 'The rule does not show what was done.'], ['Watching one approval on the day of the visit', 'Took one case for all.', 'It shows one moment only.']),
  scene('One control works once a year, at the count of stock. Another works on each of 6,000 payments. How does this change the tests of operation?', 'More cases are tested of the control over payments', 'The more often a control works, the more chances it has to fail. A yearly control is tested in its one case.', ['More cases are tested of the control over the count', 'Turned the matter round.', 'There is only one case in the year.'], ['The same number of cases is tested of both controls', 'Used one number for all.', 'The yearly control does not have so many cases.'], ['Neither is tested, as both have worked in the past', 'Relied on the past.', 'The opinion needs evidence for this year.']),
  scene('Last year all controls were tested and worked. The staff and the software are the same. Can the auditor use last year’s tests alone for this year’s opinion on controls?', 'No, as the opinion speaks of 31 March of this year', 'Last year’s work helps to plan the tests. That the controls still work has to be shown anew.', ['Yes, as neither staff nor software have changed', 'Took no change for proof.', 'People can become careless with the same software.'], ['Yes, as a control that has worked once always works', 'Took one year for all.', 'Controls fall out of use.'], ['No, as controls have to be replaced each year', 'Gave a wrong reason.', 'Good controls may stay for many years.']),
  scene('The sales head signs a list of overdue debts each month as “reviewed”. What should the auditor ask in order to test this control?', 'What was looked for, and what was done about it', 'A signature shows that the list was on the desk. Questions asked and steps taken show that it was reviewed.', ['Whether the signature stands on each of the pages', 'Tested the ink.', 'A signed page may never have been read.'], ['Whether the list was printed on the last day', 'Looked at a side matter.', 'The day of printing shows no review.'], ['Whether the sales head finds the list useful', 'Asked for a feeling.', 'The answer proves no work.']),
  scene('A small company has one accountant. The owner personally opens the bank statements each week, compares them with the payments and signs off differences. Can this be an adequate control?', 'Yes, if the check is real and leaves a trace', 'With few staff, close oversight by the owner can make up for duties that cannot be split.', ['No, as only a department for controls can do it', 'Asked for the size of a large company.', 'Controls have to fit the business.'], ['No, as an owner may not look at bank statements', 'Invented a ban.', 'The owner has every right to do so.'], ['Yes, and the auditor need not test it at all', 'Stopped too early.', 'It has to be tested like any other control.']),
];
const tests = sceneTemplate({ id: 'U19.testing-controls', conceptId: 'c2', difficulty: 'medium', scenes: TESTS, hints: ['First: could it work? Then: did it work, and for how long?'] });

// ---------------------------------------------------------------- c3

const words = matchTemplate({
  id: 'U19.match-words-on-controls',
  conceptId: 'c3',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  hints: ['From harmless to serious: which word goes with which size of danger?'],
  pairs: [
    ['Deficiency', 'A control is missing, or does not prevent or find errors in time'],
    ['Significant deficiency', 'Less serious than a material weakness, but important enough to tell those in charge'],
    ['Material weakness', 'A reasonable possibility that a material misstatement passes unnoticed'],
    ['Compensating control', 'Another control that catches the error which the weak one lets pass'],
    ['Walk-through', 'One transaction is followed through the whole process'],
    ['Override', 'Managers push aside a control that they themselves have laid down'],
  ],
});

const SEVERE: Scene[] = [
  scene('An approval is missing for small office supplies of ₹ 40,000 a year. Materiality is ₹ 30 lakh. What is this?', 'A deficiency, but no material weakness', 'Even if every bill were false, the error could not be material.', ['A material weakness, as an approval is missing', 'Looked at the rule and not at the size.', 'The size of the possible error counts.'], ['A fraud, which goes to the government', 'Took a gap for a crime.', 'Nothing shows that anyone has cheated.'], ['No deficiency, as the amount is so small', 'Overlooked the gap.', 'A control is missing, though the danger is small.']),
  scene('The auditor found a material error in the draft accounts. The company’s own controls had not noticed it. The company corrected it. What does this say about the controls?', 'It is a strong sign of a material weakness', 'If the auditor finds it, the controls did not. The corrected accounts do not heal the controls.', ['It says nothing, as the error was corrected', 'Looked at the accounts only.', 'The controls had failed to find it.'], ['It shows that the controls work, with the auditor’s help', 'Made the auditor a part of the controls.', 'The auditor stands outside the company’s controls.'], ['It shows that the accounts cannot be true and fair', 'Mixed the two opinions.', 'After the correction they can be.']),
  scene('Sales clerks can change prices without approval. Every month the sales head compares all prices with the approved list, and the auditor’s tests show that this is done with care. How is the first gap judged?', 'It is made good by a compensating control', 'The monthly comparison finds wrong prices in time. So no material misstatement is likely to remain.', ['It is a material weakness, whatever else is done', 'Overlooked the second control.', 'Controls are judged together.'], ['It is unimportant, as prices never matter much', 'Overlooked the danger.', 'Without the comparison it would be serious.'], ['It is a matter for the audit of the next year', 'Put it off.', 'The opinion speaks of this balance sheet date.']),
  scene('Three gaps were found in the controls over sales. Each alone could lead to an error of ₹ 15 lakh. Materiality is ₹ 30 lakh. The three errors could occur together. What does the auditor do?', 'Judge the three gaps together', 'A material weakness may lie in a combination. Together, errors of ₹ 45 lakh could pass.', ['Judge each gap alone, so there is no weakness', 'Overlooked the combination.', 'The definition speaks of a deficiency or a combination.'], ['Judge only the gap that was found first', 'Dropped two gaps.', 'All of them count.'], ['Raise the materiality to ₹ 45 lakh', 'Moved the limit to fit the result.', 'Materiality is not set by the gaps.']),
  scene('A senior manager was found to have taken money, though only ₹ 2 lakh. Materiality is ₹ 50 lakh. Why does the guidance treat this as a sign of a material weakness?', 'Fraud at the top puts the whole control system in doubt', 'Whoever stands above the rules can evade all of them. The amount found is not the measure.', ['Any theft is larger than the materiality', 'Compared wrongly.', '₹ 2 lakh is far below ₹ 50 lakh.'], ['Any theft makes the accounts false as a whole', 'Mixed two questions.', 'The accounts may still be true and fair.'], ['The auditor has to replace the manager', 'Took over the management.', 'This is a decision of the company.']),
  scene('To whom does the auditor report a significant deficiency that is not a material weakness?', 'To those charged with governance and the management, in writing', 'SA 265 asks for this. The opinion for the members stays unmodified if there is no material weakness.', ['To the members, by an adverse opinion on the controls', 'Took it for a material weakness.', 'Only a material weakness changes the opinion.'], ['To nobody, as it does not change the opinion', 'Kept it back.', 'Those in charge need to know in order to act.'], ['To the newspapers, together with the accounts', 'Broke confidentiality.', 'It is a matter for the company.']),
  scene('No error was found in the accounts. Can the auditor still report a material weakness in the controls?', 'Yes, as it depends on what could happen', 'The definition asks whether there is a reasonable possibility of a material misstatement.', ['No, as a weakness has to cause an error first', 'Waited for the damage.', 'The report would then come too late.'], ['No, as the two opinions must always agree', 'Tied the opinions together.', 'They answer two different questions.'], ['Yes, but only if the directors agree with it', 'Asked for permission.', 'The auditor forms the opinion alone.']),
  scene('The audit committee has not met for a year and has never asked the auditor a question. How does the auditor see this?', 'As a possible material weakness in oversight', 'Weak oversight by those in charge is named in the guidance as a sign of a material weakness.', ['As a sign of deep trust in the management', 'Took silence for a strength.', 'Oversight means asking.'], ['As a private matter of the members of the committee', 'Overlooked its task.', 'Section 177 gives the committee duties.'], ['As a reason to resign from the audit at once', 'Went too far.', 'The auditor reports on what was found.']),
  scene('One clerk can change the bank details of suppliers and release payments. Nobody checks the changes. Single payments reach ₹ 90 lakh, and materiality is ₹ 40 lakh. What is this?', 'A material weakness', 'A false payment above materiality is reasonably possible, and nothing would find it.', ['A deficiency, but no more', 'Overlooked the size of the payments.', 'One payment alone is above materiality.'], ['No deficiency at all', 'Relied on the clerk.', 'Two duties that should check each other are in one hand.'], ['A proved fraud', 'Took a possibility for a fact.', 'No false payment has been found.']),
  scene('A material weakness existed until 28 March. A new control started that day and has worked on two payments so far. What does the auditor think of it on 31 March?', 'That it cannot yet be shown that the weakness is gone', 'A new control has to run long enough to be tested. Two cases in three days are too few.', ['That the weakness is gone, as a new control exists', 'Took the start for success.', 'Design is only the first half of the question.'], ['That the weakness never existed, as it was closed', 'Rewrote the past.', 'It existed for almost the whole year.'], ['That the date of the opinion has to be put off', 'Moved the date.', 'The opinion speaks of the balance sheet date.']),
  scene('A material weakness existed on 31 March. In May, before the report is signed, the company shows the auditor a new control. How does this change the opinion on the controls?', 'It does not, as the opinion speaks of 31 March', 'The company may tell readers of the new control. On the balance sheet date it was not there.', ['It becomes unmodified, as the gap is now closed', 'Used the date of the report.', 'The state on 31 March counts.'], ['It becomes a disclaimer, as there are two states', 'Took a change for a lack of evidence.', 'Both states are known.'], ['It moves to the report of the next year as a whole', 'Dropped this year’s opinion.', 'It is due with these accounts.']),
  scene('This year a company corrected a material error in last year’s accounts, which an outsider had found. What does the auditor make of this for the controls?', 'It is a sign of a material weakness', 'The controls let a material error pass into accounts that were issued. The auditor asks whether the cause still exists.', ['It is a sign of sound controls', 'Took the correction for a control.', 'An outsider found the error.'], ['It is a matter for last year’s auditor only', 'Passed it on.', 'The same controls may still be in use.'], ['It is a reason to disclaim both opinions', 'Went too far.', 'The auditor can test the controls and the accounts.']),
];
const severe = sceneTemplate({ id: 'U19.how-serious-is-it', conceptId: 'c3', difficulty: 'medium', scenes: SEVERE, hints: ['How likely, how large, and does another control catch it?'] });

const AREAS = ['Sales invoices', 'Wages', 'Purchases', 'Stock records', 'Bank payments', 'Fixed assets', 'Loans to staff', 'Customer refunds'] as const;
const weakness = computedTextTemplate({
  id: 'U19.which-is-the-material-weakness',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const [remote, small, caught, real] = rng.shuffle(AREAS).slice(0, 4) as [string, string, string, string];
    const m = rng.int(20, 60);
    const big = () => m + rng.int(3, 45);
    const [r, s, c, x] = [big(), m - rng.int(3, 15), big(), big()];
    if (new Set([r, s, c, x]).size < 4) return null;
    const rows = rng.shuffle([
      [remote, `₹ ${r} lakh`, 'Remote', 'No'],
      [small, `₹ ${s} lakh`, 'Reasonably possible', 'No'],
      [caught, `₹ ${c} lakh`, 'Reasonably possible', 'Yes'],
      [real, `₹ ${x} lakh`, 'Reasonably possible', 'No'],
    ]);
    return {
      text: `Four controls of ${rng.pick(COMPANIES)} Ltd. have failed. Materiality for the accounts is ₹ ${m} lakh. In which area is there a material weakness?`,
      tables: [{ caption: 'The auditor’s judgement of each gap', head: ['Area', 'Largest error that could arise', 'Chance that it arises', 'Would another tested control find it in time?'], rows }],
      conventions: ['The four gaps are independent. Judge each alone.'],
      hints: ['Three questions: large enough, likely enough, and found by nothing else?'],
      working: [
        { title: remote, text: `₹ ${r} lakh is material, but the chance is remote.` },
        { title: small, text: `₹ ${s} lakh is below ₹ ${m} lakh.` },
        { title: caught, text: 'Another control finds the error in time.' },
        { title: real, text: `₹ ${x} lakh is material, reasonably possible, and nothing else finds it.` },
      ],
      explanation: `The weakness lies in this area: ${real}. The possible error of ₹ ${x} lakh is material, reasonably possible, and no other control finds it.`,
      correct: real,
      errors: [
        err<string>(caught, 'Overlooked the compensating control.', 'Another tested control finds the error in time.', true),
        err<string>(remote, 'Looked only at the size.', 'A material weakness needs a reasonable possibility.'),
        err<string>(small, 'Looked only at the chance.', 'The possible error is not material.'),
      ],
    };
  },
  check: (q) => {
    const m = Number(/is ₹ (\d+) lakh\./.exec(q.prompt.text)?.[1]);
    const hit = (q.prompt.tables?.[0]?.rows ?? []).filter((r) => Number(String(r[1]).replace(/\D/g, '')) >= m && r[2] !== 'Remote' && r[3] === 'No');
    return hit.length === 1 ? String(hit[0]?.[0]) : 'none';
  },
});

// ---------------------------------------------------------------- c4

const opinion = classifyTemplate({
  id: 'U19.which-opinion-on-controls',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    clean: { label: 'Unmodified', means: 'An unmodified opinion on controls needs the absence of any material weakness on the balance sheet date.' },
    except: { label: 'Qualified', means: 'A qualified opinion on controls fits a material weakness whose effect is confined to one area.' },
    adverse: { label: 'Adverse', means: 'An adverse opinion on controls fits material weaknesses that run through the whole system.' },
    none: { label: 'Disclaimer', means: 'A disclaimer on controls fits a lack of evidence, or a company that has set up no system that could be judged.' },
  },
  ask: 'Which opinion on the internal financial controls fits best, as at 31 March?',
  hints: ['Is there a material weakness on 31 March? One area or all through? Or is there nothing to judge?'],
  items: [
    item('A few small gaps were found. None of them, alone or together, could lead to a material error.', 'clean', 'except', 'Without a material weakness the opinion is not modified.'),
    item('A gap in the approval of payments was closed in October. Since then the new control has been tested and works.', 'clean', 'except', 'On 31 March there was no material weakness.'),
    item('Clerks can enter discounts alone, but a review each month finds every wrong discount, and tests prove it.', 'clean', 'except', 'The review is a compensating control.'),
    item('Credit limits are not checked before sales, which could lead to a material error in the allowance for debts. All other controls work.', 'except', 'adverse', 'The material weakness is confined to one area.'),
    item('Stock at one of twelve stores is never counted, which could lead to a material error there. Everything else was found in order.', 'except', 'adverse', 'The material weakness is confined to one place.'),
    item('The directors evade every control, passwords are shared, and no account is ever reconciled.', 'adverse', 'except', 'The weaknesses reach every part of the accounts.'),
    item('Purchases, sales, payroll and bank all lack working controls, and material errors could arise in each.', 'adverse', 'except', 'The weaknesses run through the whole system.'),
    item('The company has never set up a system of controls over its accounts that could be compared with any criteria.', 'none', 'clean', 'There is nothing that the auditor could judge.'),
    item('A fire destroyed all records of the controls, and no other evidence can be had.', 'none', 'adverse', 'The auditor cannot get enough evidence for any opinion.'),
    item('The company refuses to show how its controls work, and no other evidence can be had.', 'none', 'except', 'The scope is limited so far that no opinion can be formed.'),
  ],
});

const TWO: Scene[] = [
  scene('The accounts of a listed company are true and fair, after the auditor had found and the company had corrected errors in sales, wages and stock. No control had noticed any of them. Which pair of opinions fits?', 'Accounts: unmodified. Controls: adverse', 'The corrected accounts are right. The controls failed in several areas.', ['Accounts: adverse. Controls: unmodified', 'Exchanged the two.', 'The accounts are right, and the controls failed.'], ['Accounts: unmodified. Controls: unmodified', 'Let one opinion decide the other.', 'Right accounts do not prove good controls.'], ['Accounts: adverse. Controls: adverse', 'Let one opinion decide the other.', 'The accounts were corrected.']),
  scene('Controls are sound. The directors, however, refuse to record a large lawsuit that will probably be lost and can be estimated. It is material, but touches one item only. Which pair fits?', 'Accounts: qualified. Controls: unmodified', 'The accounts lack a provision. The error is a decision of the directors on one item, and the controls had brought it to light.', ['Accounts: unmodified. Controls: qualified', 'Exchanged the two.', 'The error stands in the accounts.'], ['Accounts: unmodified. Controls: unmodified', 'Overlooked the missing provision.', 'AS 29 asks for it.'], ['Accounts: disclaimer. Controls: adverse', 'Took a disagreement for a lack of evidence.', 'All facts are known.']),
  scene('The auditor gives an adverse opinion on the controls and an unmodified one on the accounts. What should the report say in addition?', 'That the weakness was taken into account in the tests of the accounts', 'Readers would otherwise ask how the accounts can be relied on. The guidance has a sentence for this.', ['That the reader should trust neither of the two opinions', 'Undid the report.', 'Both opinions rest on evidence.'], ['That the opinion on the controls will be changed next year', 'Made a promise.', 'Nobody can know this.'], ['That the directors have agreed with both of the opinions', 'Asked for permission.', 'The opinions are the auditor’s own.']),
  scene('The auditor disclaims an opinion on the controls, because evidence is missing. During the work, two material weaknesses were found. Are they mentioned?', 'Yes, those that the auditor knows of are disclosed', 'A disclaimer says that no opinion could be formed. It may not hide what is known.', ['No, as a disclaimer gives no opinion at all', 'Hid what is known.', 'The reader needs the known facts.'], ['No, they are told to the directors by phone', 'Kept it from the members.', 'They belong in the report.'], ['Yes, but only if they led to a loss', 'Added a condition.', 'A weakness is judged by what could happen.']),
  scene('A group has a parent company and three subsidiaries that are companies under the Act. What does the opinion on controls in the consolidated report cover?', 'The parent and those subsidiaries to which the duty applies', 'The auditor of the group relies on the reports of the other auditors and says so. Foreign companies are outside section 143.', ['The parent alone, whatever the subsidiaries do', 'Left out the group.', 'The consolidated accounts cover all.'], ['The subsidiaries alone, as the parent has its own report', 'Left out the parent.', 'The parent is a part of the group.'], ['No company at all, as groups are exempt', 'Invented an exemption.', 'The duty extends to consolidated accounts.']),
  scene('The accounts are qualified, because closing stock was overstated by a material amount and the company refused to correct it. The count was done carelessly in all stores. What must the auditor ask about the controls?', 'Whether the careless count is a material weakness', 'A material error in the accounts often has its root in a control that failed.', ['Whether the stock has a good market next year', 'Looked at business.', 'The question is why the error arose.'], ['Whether the qualification can be left out', 'Went back on the first opinion.', 'The error is still there.'], ['Whether another firm should sign the report', 'Passed the matter on.', 'The auditor decides both.']),
  scene('A private company with a turnover of ₹ 20 crore and hardly any loans has filed everything in time. What may its auditor write about the report on controls?', 'That the requirement does not apply to the company', 'It is exempt under the notification of June 2017. Saying so avoids doubt.', ['That the controls are adequate and work', 'Gave an opinion without tests.', 'Without tests nothing can be said.'], ['That the controls are poor, as it is small', 'Judged by size.', 'A small company can have good controls.'], ['That the company refused to be tested', 'Blamed the company.', 'No test was needed.']),
  scene('The directors ask the auditor to use the word “qualified” in place of “adverse” in the report on controls, as banks read it. Weaknesses were found in every area. What does the auditor do?', 'Keep the adverse opinion', 'The kind of opinion follows from the findings. A milder word would deceive the reader.', ['Use “qualified”, and explain the rest by phone', 'Hid the finding.', 'The report itself has to tell the truth.'], ['Leave the report on controls out this year', 'Dropped a duty.', 'Section 143(3)(i) asks for it.'], ['Give a disclaimer, as it hurts nobody', 'Chose the wrong form.', 'There is evidence enough for an opinion.']),
  scene('Credit notes need no approval, and nothing else would find a false one. All other controls work. The auditor tested all large credit notes, and the accounts are right. Which pair fits?', 'Accounts: unmodified. Controls: qualified', 'The weakness is material but confined to one area. The direct tests showed that no material error arose from it.', ['Accounts: unmodified. Controls: unmodified', 'Let the right accounts decide.', 'A material weakness existed, though nothing happened.'], ['Accounts: qualified. Controls: qualified', 'Let one opinion decide the other.', 'The accounts are free from material misstatement.'], ['Accounts: qualified. Controls: unmodified', 'Exchanged the two.', 'The gap is in the controls.']),
  scene('No working control exists in sales, stock, wages or bank. Large errors were found in each of them, and the directors correct none. Which pair fits?', 'Accounts: adverse. Controls: adverse', 'The errors run through the accounts, and the weaknesses through the controls. Here both opinions lead to the same word, for two reasons.', ['Accounts: qualified. Controls: adverse', 'Made the errors too small.', 'They touch most items of the accounts.'], ['Accounts: unmodified. Controls: adverse', 'Overlooked the errors that remain.', 'Nothing was corrected.'], ['Accounts: disclaimer. Controls: disclaimer', 'Took known errors for missing evidence.', 'The auditor has found the errors.']),
  scene('A private company has a turnover of ₹ 20 crore and hardly any loans. It has not filed last year’s accounts with the Registrar. Does its auditor have to report on the controls?', 'Yes, as the default takes the exemption away', 'The notification of 2017 helps only companies that have not failed to file their accounts and annual return.', ['No, as its turnover is below ₹ 50 crore', 'Stopped at the first condition.', 'The filings have to be in order as well.'], ['No, as private companies never need this report', 'Made the exemption too wide.', 'Large private companies are covered.'], ['Yes, as every private company needs this report', 'Overlooked the exemption.', 'With its filings in order, it would be exempt.']),
  scene('An opinion on controls is adverse. What does its basis have to tell the reader?', 'Each material weakness, and what it could lead to', 'The reader has to see where the controls fail and which part of the accounts is in danger.', ['The names of the staff who made the mistakes', 'Turned to persons.', 'The report is about controls.'], ['Only that controls are poor in several areas', 'Left the reader without facts.', 'An opinion needs its reasons.'], ['The fee for the work that puts the controls right', 'Offered a service.', 'Independence would suffer.']),
];
const pairs = sceneTemplate({ id: 'U19.two-opinions', conceptId: 'c4', difficulty: 'complex', scenes: TWO, hints: ['Judge the accounts and the controls apart from one another.'] });

const KINDS: Fact[] = [
  fact('A material weakness on the balance sheet date leads to a modified opinion on the controls.', 'A material weakness on the balance sheet date leaves the opinion on the controls unmodified.', 'It is qualified or adverse, depending on how far the weakness reaches.'),
  fact('An unmodified opinion on the controls is possible although small deficiencies were found.', 'An unmodified opinion on the controls is impossible once any deficiency was found.', 'Only a material weakness changes the opinion.'),
  fact('A combination of deficiencies can be a material weakness.', 'Only a single deficiency can be a material weakness, never a combination.', 'Several small gaps in one area can let a material error pass.'),
  fact('An adverse opinion on the controls can stand beside an unmodified opinion on the accounts.', 'An adverse opinion on the controls makes an adverse opinion on the accounts necessary.', 'More tests may have shown that the accounts are right.'),
  fact('A compensating control is tested before the auditor relies on it.', 'A compensating control is relied on as soon as the management mentions it.', 'An untested control proves nothing.'),
  fact('A control put right in December can support an unmodified opinion as at 31 March.', 'A control put right in December cannot support an unmodified opinion as at 31 March.', 'It must have worked long enough before 31 March to be tested.'),
  fact('A lack of evidence can lead to a disclaimer of opinion on the controls.', 'A lack of evidence leads to an unmodified opinion on the controls.', 'Without evidence no opinion can be formed. Known weaknesses are still disclosed.'),
  fact('A fraud by a senior manager is a sign of a material weakness, even if the amount is small.', 'A fraud by a senior manager matters for the controls only if the amount is material.', 'Whoever stands above the rules can evade all of them.'),
];
const kinds = statementsTemplate({ id: 'U19.statements-on-opinions', conceptId: 'c4', difficulty: 'complex', about: 'the opinion on internal financial controls', facts: KINDS, hints: ['Keep apart: size, chance, other controls, and the date.'] });

export const controlTemplates = asTwoMarks(reportTrue, reportTf, fault, tests, words, severe, weakness, opinion, pairs, kinds);
