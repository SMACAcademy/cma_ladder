/** U17 templates, second part: choosing the opinion (c3), and the wording and form of a modified report (c4). */
import type { McqQuestion } from '@/content/types';
import { RUPEES, cell, money, rupees, val } from '../C/costing.shared';
import { asTwoMarks, classifyTemplate, computedTextTemplate, err, fact, figureTemplate, item, matchTemplate, scene, sceneTemplate, statementsTemplate, COMPANIES, type Fact, type Scene } from './U01.shared';

// ---------------------------------------------------------------- c3

const terms = matchTemplate({
  id: 'U17.match-opinions',
  conceptId: 'c3',
  difficulty: 'easy',
  intro: 'Match each term of audit reporting with its meaning.',
  heads: ['Term', 'Meaning'],
  hints: ['Ask first whether something is wrong or something is missing. Then ask how far the harm spreads.'],
  pairs: [
    ['Unmodified opinion', 'The accounts give a true and fair view, without any exception'],
    ['Qualified opinion', 'True and fair, except for one matter that is material but not pervasive'],
    ['Adverse opinion', 'The accounts are misstated so widely that they do not give a true and fair view'],
    ['Disclaimer of opinion', 'So much evidence is missing that no opinion can be given'],
    ['Material', 'Large or important enough to influence the decisions of readers'],
    ['Pervasive', 'Spread over much of the accounts, or basic to understanding them'],
    ['Modified opinion', 'The common name for a qualified, an adverse and a disclaimed opinion'],
  ],
});

const opinion = classifyTemplate({
  id: 'U17.which-opinion',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    clean: { label: 'Unmodified opinion', means: 'An unmodified opinion needs enough evidence and accounts without a material misstatement.' },
    qualified: { label: 'Qualified opinion', means: 'A qualified opinion is for one matter, wrong or not proved, that is material but not pervasive.' },
    adverse: { label: 'Adverse opinion', means: 'An adverse opinion is for accounts that the evidence shows to be wrong in a material and pervasive way.' },
    disclaimer: { label: 'Disclaimer of opinion', means: 'A disclaimer is for missing evidence whose possible effects are material and pervasive.' },
  },
  ask: 'Which opinion fits under SA 700 and SA 705?',
  hints: ['Is something wrong in the accounts, or is evidence missing?', 'Is the harm limited to one matter, or spread over the whole?'],
  items: [
    item('Stock is shown at cost although its net realisable value is lower. The difference is material, touches only stock and the profit, and the directors will not correct it.', 'qualified', 'adverse', 'The accounts are misstated in one matter that can be named and measured.'),
    item('No depreciation has been provided on one new machine. The amount is material, but small beside the total assets. All else is in order, and the directors refuse to change it.', 'qualified', 'adverse', 'One item is wrong, and the rest can be relied on.'),
    item('The auditor could not check a material investment in a foreign firm. The effect could be material, but would stay within that item. All else has been proved.', 'qualified', 'disclaimer', 'Evidence is missing for one item only.'),
    item('The auditor was appointed after the year had ended and could not test the opening stock in any way. Its effect on the profit could be material, but not pervasive.', 'qualified', 'disclaimer', 'The gap is limited to one matter.'),
    item('A material claim by a customer has been left out of the notes, although the standard asks for it. Nothing else is wrong, and the harm stays within this matter.', 'qualified', 'clean', 'A missing disclosure is a misstatement too.'),
    item('The company will be closed down within four months and has no other choice. Its accounts are still drawn up as if it would go on. The directors refuse to change them.', 'adverse', 'qualified', 'The basis of all the figures is wrong, and SA 570 asks for this opinion.'),
    item('A holding company has left its three largest subsidiaries out of its consolidated accounts without any lawful ground. Nearly every figure is affected.', 'adverse', 'qualified', 'The error is known and runs through the whole.'),
    item('Tests show that sales, debtors, stock and the tax charge are all misstated by large amounts. The directors refuse to correct any of them.', 'adverse', 'disclaimer', 'The evidence is there, and it shows accounts that are wrong throughout.'),
    item('Long-term contracts, which make up nine tenths of the business, are accounted for by a method that the standard forbids. The auditor has measured the effect: a profit turns into a heavy loss.', 'adverse', 'qualified', 'The one error covers most of the accounts.'),
    item('Fire has destroyed the books, the vouchers and the computer records of the whole year. They cannot be rebuilt, and no other evidence can be had.', 'disclaimer', 'adverse', 'Nobody can say whether the accounts are right or wrong.'),
    item('The directors keep the auditor from the stock count, refuse letters to customers and hold back the bank papers. These items are most of the balance sheet, and other tests are not possible.', 'disclaimer', 'adverse', 'Evidence is missing for most of the accounts.'),
    item('Records of cash sales, which are nearly all the income of the client, were not kept. No other way to prove the income is found.', 'disclaimer', 'adverse', 'What is missing could change the whole result.'),
    item('The auditor found a large error in the value of stock. The directors corrected it before they signed the accounts. No other matter is open.', 'clean', 'qualified', 'The final accounts are right, and the report is about the final accounts.'),
    item('A few small errors were not corrected. Taken together they are far below the amount that would matter to readers.', 'clean', 'qualified', 'What is not material does not change the opinion.'),
    item('The client’s stock was not counted on the last day. The auditor saw a full count four days later and worked back with reliable records. All agreed.', 'clean', 'qualified', 'Another test has given the evidence.'),
    item('A large court case is pending against the client. The result is open, and the notes describe the case and the claim in full, as the standard asks.', 'clean', 'qualified', 'An uncertainty that is fully disclosed is no misstatement.'),
  ],
});

/** Materiality, misstatements and their spread: which opinion? */
const LABEL = { clean: 'Unmodified opinion', qualified: 'Qualified opinion', adverse: 'Adverse opinion', disclaimer: 'Disclaimer of opinion' } as const;
type Verdict = keyof typeof LABEL;
const LIMIT = 'Materiality for the accounts as a whole';
const SPREAD = 'View of the auditor on the spread';
const STATE = 'What the evidence shows';
const WIDE = 'Material amounts would run through most items';
const NARROW = 'Any harm stays within the items named';
const MISSING = 'could not be tested in any way; amount in the books';
const EFFECTS = ['Closing stock too high', 'Bonus to staff not provided', 'Repairs treated as an asset', 'Bad debt not written off', 'Sales of April entered in March'] as const;
const decide = computedTextTemplate({
  id: 'U17.materiality-and-opinion',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const limit = rng.int(4, 12) * 1_00_000;
    const want = rng.pick(['clean', 'qualified', 'qualified', 'adverse', 'disclaimer'] as const);
    const wide = want === 'adverse' || want === 'disclaimer';
    const [x, y] = rng.shuffle(EFFECTS).slice(0, 2) as [string, string];
    const missing = want === 'disclaimer' || (want === 'qualified' && rng.bool());
    const part = (lo: number, hi: number) => Math.round((limit * rng.int(lo, hi)) / 100 / 10_000) * 10_000;
    // Each error alone may be below the limit, while the two together pass it.
    const [p, q] = want === 'clean' ? [part(15, 40), part(15, 40)] : want === 'qualified' ? [part(60, 95), part(60, 95)] : [part(300, 700), part(200, 600)];
    if (p === q || (want === 'clean' && p + q >= limit * 0.9)) return null;
    const rows: string[][] = missing
      ? [[STATE, `Two items ${MISSING}`], ['Debtors of one branch', rupees(p)], ['Stock of one branch', rupees(q)]]
      : [[STATE, 'Two errors, both of which make the profit too high'], [x, rupees(p)], [y, rupees(q)]];
    const total = p + q;
    const over = total > limit;
    const nature = missing ? 'evidence is missing' : 'the accounts are misstated';
    const why = `Together the two items come to ${rupees(total)}, ${over ? 'above' : 'below'} the materiality of ${rupees(limit)}. ${over ? `So the matter is material. Here ${nature}, and the effect is ${wide ? '' : 'not '}pervasive.` : 'So the matter is not material, even in total.'}`;
    const reasons: Record<Verdict, readonly [string, string]> = {
      clean: [over && p < limit && q < limit ? 'Compared each item alone with materiality.' : 'Overlooked that the total passes materiality.', `The two items have to be added: ${rupees(total)} against ${rupees(limit)}.`],
      qualified: [want === 'clean' ? 'Qualified for an amount that is not material.' : 'Overlooked how far the matter spreads.', want === 'clean' ? `${rupees(total)} is below ${rupees(limit)}, so readers would not be misled.` : 'The effect is pervasive, and “except for” would not be enough.'],
      adverse: [missing ? 'Took missing evidence for a proved error.' : 'Went further than the matter calls for.', missing ? 'Nobody has shown that the accounts are wrong. The evidence is missing.' : 'An adverse opinion needs misstatements that are both material and pervasive.'],
      disclaimer: [missing ? 'Went further than the matter calls for.' : 'Took a known error for missing evidence.', missing ? 'A disclaimer needs a gap whose possible effects are pervasive.' : 'The evidence is there, and the auditor has a view.'],
    };
    const key: Verdict = want === 'clean' ? 'qualified' : want === 'qualified' ? 'clean' : want === 'adverse' ? 'disclaimer' : 'adverse';
    return {
      text: `The auditor of ${rng.pick(COMPANIES)} Ltd. has two open points at the end of the audit. The directors will change nothing, and no other test is possible. Which opinion fits?`,
      tables: [{ caption: 'Notes of the auditor', head: ['Point', 'Note'], rows: [[LIMIT, rupees(limit)], ...rows, [SPREAD, over ? (wide ? WIDE : NARROW) : NARROW]] }],
      hints: ['Add the two items and compare the total with materiality.', 'Then ask: wrong or not proved? Narrow or wide?'],
      working: [{ title: 'Is it material?', text: `${rupees(p)} + ${rupees(q)} = ${rupees(total)}, against ${rupees(limit)}.` }, { title: 'Which opinion?', text: why }],
      explanation: why,
      correct: LABEL[want],
      errors: (Object.keys(LABEL) as Verdict[]).filter((k) => k !== want).map((k) => err(LABEL[k], reasons[k][0], reasons[k][1], k === key ? true : undefined)),
    };
  },
  check(q: McqQuestion) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const [p, r] = [2, 3].map((i) => val(q, rows[i]?.[0] as string)) as [number, number];
    if (p + r <= val(q, LIMIT)) return LABEL.clean;
    if (cell(q, SPREAD) !== WIDE) return LABEL.qualified;
    return cell(q, STATE)?.includes(MISSING) ? LABEL.disclaimer : LABEL.adverse;
  },
});

const STEPS: Scene[] = [
  scene('After taking the audit, the auditor is told not to attend the stock count of a mill. Stock is material. What comes first?', 'Ask the management to remove the limit', 'SA 705 begins with a request. The board is told next, and other tests are tried, before the report is changed.', ['Disclaim an opinion at once and inform the bank', 'Jumped to the last step.', 'The limit may be lifted, or another test may do.'], ['Give a clean opinion and mention it to nobody', 'Hid a gap in the evidence.', 'Stock is material and has not been proved.'], ['Accept the limit, as the client pays the fee', 'Let the client fix the scope.', 'The scope of a statutory audit cannot be cut by the client.']),
  scene('The management refuses to lift a limit on the audit. Whom does the auditor inform next, while looking for other tests?', 'Those charged with governance, such as the audit committee', 'They stand above the managers and can overrule them.', ['The customers and the suppliers of the company', 'Took the matter outside.', 'The auditor owes confidentiality to the client.'], ['The members, in a newspaper notice', 'Chose the wrong time and the wrong way.', 'Members are told in the audit report, if the matter stays open.'], ['Nobody, since the managers have already decided', 'Stopped too early.', 'The managers do not have the last word.']),
  scene('Evidence is missing for most of the balance sheet because the managers hold it back. The law does not let the auditor withdraw at this stage. What remains?', 'To disclaim an opinion and give the reasons', 'The possible effects are material and pervasive. With no way to withdraw, a disclaimer is what SA 705 asks for.', ['To qualify the opinion for the stock alone', 'Made the matter too small.', 'The gap covers most of the balance sheet.'], ['To give an adverse opinion on the managers', 'Turned a view on accounts into a view on people.', 'An adverse opinion says that the accounts are wrong, which nobody could test.'], ['To give a clean opinion with a sharp letter', 'Let a letter replace the report.', 'Members would be told that all is well.']),
  scene('The auditor plans to qualify the opinion. What has to be discussed with those charged with governance beforehand?', 'The facts that lead to it and the wording that is planned', 'They can then correct the accounts, bring more evidence, or at least prepare for the report.', ['The fee that would be fair for a clean opinion', 'Put the opinion up for sale.', 'The fee has no part in the opinion.'], ['The name of the auditor who should follow next year', 'Mixed two matters.', 'The next appointment is for the members.'], ['Nothing, as an opinion must come as a surprise', 'Took silence for independence.', 'Talking about facts does not mean giving way.']),
  scene('Accounts contain one pervasive misstatement. The directors ask for a disclaimer, as it sounds milder than an adverse opinion. What should the auditor do?', 'Give an adverse opinion, as the evidence shows the accounts to be wrong', 'A disclaimer would tell readers that the auditor does not know, although the auditor does know.', ['Give a disclaimer, as both opinions are modified ones', 'Took the two for equals.', 'One says “wrong”, the other says “not known”.'], ['Give a qualified opinion as a middle way between the two', 'Looked for a compromise.', 'The effect is pervasive, so “except for” would mislead.'], ['Give a clean opinion with an emphasis on the misstatement', 'Hid a misstatement in a paragraph.', 'An emphasis is for matters that are properly shown.']),
  scene('On balance sheet day the cashier of a trading company is on leave, and the cash cannot be counted. Cash is ₹ 1 lakh and turnover ₹ 60 crore. What should the auditor try first?', 'Other tests, such as a surprise count soon after with a roll back', 'If another test gives the evidence, nothing is missing any more.', ['A disclaimer of opinion on the accounts as a whole', 'Chose the heaviest answer for a small item.', 'Cash of this size cannot be pervasive here.'], ['An adverse opinion, since cash was not counted in time', 'Took missing evidence for an error.', 'Nothing shows that the cash is wrong.'], ['A resignation, since the company has limited the audit', 'Left before trying.', 'A person on leave is not a refusal, and other tests are open.']),
  scene('The auditor disclaims an opinion on the accounts as a whole. May the same report give a clean opinion on the balance sheet alone?', 'No, as it would contradict the disclaimer', 'A favourable view on one statement would weaken the message that no view is possible.', ['Yes, as the balance sheet is a separate statement', 'Cut the accounts into pieces.', 'The report covers the statements as a whole, and SA 705 forbids such a mix.'], ['Yes, if the members have asked for it in writing', 'Let the members change the Standard.', 'The rule protects all readers.'], ['No, as a balance sheet can never have a clean opinion', 'Gave a wrong reason.', 'It can, in the usual report on accounts that are in order.']),
  scene('Last year’s report was qualified because no provision was made for a large doubtful debt. This year the debt is still there, and still without provision. What follows?', 'The opinion of this year is modified again', 'The matter is not solved, so the figures of this year are wrong as well.', ['The opinion is clean, as members know of it already', 'Let time heal a misstatement.', 'New readers rely on this year’s report.'], ['The opinion is clean, with a mention under other matters', 'Used a paragraph in place of an opinion.', 'A material misstatement needs a modified opinion.'], ['The opinion of last year is withdrawn and replaced', 'Went back instead of forward.', 'Last year’s report was right. This year’s must say it again.']),
  scene('Each of three errors is a little below materiality. Together they are twice as large, all of them raise the profit, and the directors correct none. What must the auditor judge?', 'The errors taken together, which are material', 'SA 450 and SA 700 look at uncorrected misstatements singly and in total.', ['Each error alone, so that none of them is material', 'Tested the errors only one by one.', 'Readers see the profit after all three.'], ['Only the largest error, as it covers the others', 'Dropped two errors.', 'They add to the first and do not lie within it.'], ['Only errors that were made on purpose', 'Asked for a motive.', 'An honest error misleads readers just as much.']),
  scene('An auditor gives an adverse opinion, because the largest subsidiaries were left out of the group accounts. Stock is also overstated by a material amount. What happens to the second error?', 'It is described in the basis section as well', 'SA 705 wants every matter that would call for a modification to be told, with its effects. The adverse opinion does not swallow the rest.', ['It is left out, as the opinion cannot get any worse', 'Hid a known error.', 'Readers need to know about both.'], ['It is told in a letter to the directors only', 'Kept it from the readers.', 'The letter does not replace the report.'], ['It changes the opinion from adverse to qualified', 'Moved to the milder opinion.', 'A second error does not make the first one smaller.']),
  scene('How does the opening of the report change if the auditor disclaims an opinion?', 'It says that the auditor was engaged to audit the accounts', 'The usual words, that the accounts have been audited, would claim too much. The part on the auditor’s duties becomes shorter too.', ['It says that the accounts have been audited in full', 'Kept the usual words.', 'The audit could not be completed.'], ['It says that the accounts are false in most points', 'Took a lack of evidence for an error.', 'The auditor does not know this.'], ['It says that the directors are to blame for the gap', 'Turned to persons.', 'The basis section tells facts, without blame.']),
  scene('A material note on dealings with related parties is missing. The directors refuse to add it, but the auditor has all the facts, and can give them in a few lines. What does SA 705 ask for?', 'A modified opinion, with the missing facts in the basis section', 'If a disclosure is left out, the auditor gives it in the report where this is practicable and the evidence is there.', ['A clean opinion, with the missing facts in another paragraph', 'Repaired the accounts in the report.', 'The accounts stay incomplete.'], ['A disclaimer of opinion, as the note is missing', 'Took a missing note for missing evidence.', 'The auditor has all the facts.'], ['A modified opinion that keeps silent about the facts', 'Stopped halfway.', 'Readers would not learn what is missing.']),
];
const steps = sceneTemplate({ id: 'U17.what-should-the-auditor-do', conceptId: 'c3', difficulty: 'complex', scenes: STEPS, hints: ['SA 705 goes step by step: ask, inform, look for other evidence, and only then change the report.'] });

// ---------------------------------------------------------------- c4

const wording = classifyTemplate({
  id: 'U17.read-the-wording',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    clean: { label: 'Unmodified opinion', means: 'A clean opinion says “true and fair view” without any exception.' },
    misstated: { label: 'Qualified, for a misstatement', means: 'A qualification for a misstatement says “except for the effects of” the matter.' },
    unproved: { label: 'Qualified, for missing evidence', means: 'A qualification for missing evidence says “except for the possible effects of” the matter.' },
    adverse: { label: 'Adverse opinion', means: 'An adverse opinion says that the accounts do not give a true and fair view.' },
    disclaimer: { label: 'Disclaimer of opinion', means: 'A disclaimer says that no opinion is expressed.' },
  },
  ask: 'What kind of report does this sentence come from?',
  hints: ['Look for “except for”, for the word “possible”, and for “not”.'],
  items: [
    item('“In our opinion, the accounts give a true and fair view of the position of the company on 31 March 2026.”', 'clean', 'misstated', 'There is no exception in it.'),
    item('“We draw attention to Note 12. This matter does not modify our opinion.”', 'clean', 'misstated', 'The auditor points to something and leaves the opinion as it is.'),
    item('“Except for the effects of the matter described below, the accounts give a true and fair view.”', 'misstated', 'unproved', 'The effects are known: something is wrong.'),
    item('“Stock is carried above its net realisable value. Had it been written down, the profit would have been lower by ₹ 14 lakh. Except for this, the accounts are true and fair.”', 'misstated', 'adverse', 'One error is named and measured, and the rest is accepted.'),
    item('“The company has not provided for a doubtful debt of ₹ 22 lakh. Our opinion is qualified for this effect.”', 'misstated', 'unproved', 'The amount that is wrong is known.'),
    item('“Except for the possible effects of the matter described below, the accounts give a true and fair view.”', 'unproved', 'misstated', 'The word “possible” shows that the auditor could not find out.'),
    item('“We could not see the count of stock at one depot, nor prove its quantity in another way. Except for what this might have shown, the accounts are true and fair.”', 'unproved', 'disclaimer', 'Evidence is missing for one item, and the rest is accepted.'),
    item('“Because of the significance of the matter described below, the accounts do not give a true and fair view.”', 'adverse', 'disclaimer', 'The auditor has a view, and it is negative.'),
    item('“The subsidiary should have been consolidated. Many elements of the accounts are materially affected, and they do not present the group fairly.”', 'adverse', 'misstated', 'The error is known and spreads widely.'),
    item('“We do not express an opinion on the accounts of the company.”', 'disclaimer', 'adverse', 'No view is given at all.'),
    item('“We were engaged to audit the accounts. We have not been able to obtain sufficient appropriate evidence for an audit opinion.”', 'disclaimer', 'unproved', 'The words “were engaged to audit” take the place of “have audited”.'),
    item('“Records of sales and debtors were lost and could not be rebuilt. We were unable to decide whether any adjustments were needed to most items.”', 'disclaimer', 'adverse', 'The gap is so wide that no view is possible.'),
  ],
});

const FORM: Fact[] = [
  fact('The heading “Basis for Opinion” becomes “Basis for Qualified Opinion” when the opinion is qualified.', 'The heading “Basis for Opinion” stays the same whatever the opinion is.', 'A changed heading warns the reader at once.'),
  fact('The effect in money of a misstatement is stated in the basis section, where this is practicable.', 'The effect in money of a misstatement is kept out of the report and told to the board only.', 'Readers can then correct the figures for themselves.'),
  fact('If the effect of a misstatement cannot be measured, the basis section says so.', 'If the effect of a misstatement cannot be measured, the auditor gives a clean opinion.', 'What cannot be measured can still be material.'),
  fact('An adverse opinion is headed “Adverse Opinion”.', 'An adverse opinion is headed “Emphasis of Matter”.', 'The heading of the first section names the kind of opinion.'),
  fact('In a disclaimer, the auditor writes “we were engaged to audit” instead of “we have audited”.', 'In a disclaimer, the auditor writes “we have audited” as in a clean report.', 'An audit could not be completed, and the report must not claim that it was.'),
  fact('A report that disclaims an opinion has no section on key audit matters, unless a law asks for one.', 'A report that disclaims an opinion must describe at least three key audit matters.', 'Such a section would make the audit look more complete than it was.'),
  fact('With an adverse opinion, all other matters that would have led to a modification are described too.', 'With an adverse opinion, further faults in the accounts may be left out of the report.', 'One serious fault does not make the others uninteresting.'),
  fact('With a qualified opinion, the auditor says that the evidence is enough for the qualified opinion.', 'With a qualified opinion, the auditor must leave out every sentence on evidence.', 'A qualified opinion also needs evidence for what it says.'),
  fact('Before a modified report is issued, those charged with governance are told of the reason and the wording.', 'Before a modified report is issued, the matter has to be kept secret from the board.', 'They may still correct the accounts or bring more evidence.'),
  fact('A note missing from the accounts is supplied in the basis section, if this is practicable and law allows it.', 'A note missing from the accounts is supplied by the auditor in the company’s balance sheet.', 'The balance sheet belongs to the directors. The report belongs to the auditor.'),
];
const form = statementsTemplate({ id: 'U17.statements-on-modified-reports', conceptId: 'c4', difficulty: 'complex', about: 'the form of a report with a modified opinion', facts: FORM, hints: ['A reader must see at once what is wrong, how much it matters and what still holds.'] });

/** What the basis section has to state: the profit after the errors are put right. */
const REPORTED = 'Profit before tax in the accounts';
const UP: readonly string[] = ['Rent paid in advance for the next year treated as an expense', 'Interest earned but not yet received, left out', 'Goods that were in the store on 31 March, left out of closing stock'];
const DOWN: readonly string[] = ['Excess of closing stock over its net realisable value, not written off', 'Depreciation on a new machine not provided', 'Doubtful debt for which no allowance was made', 'Salaries of March neither paid nor provided', 'Advertising of the past year carried forward as an asset'];
const corrected = figureTemplate({
  id: 'U17.profit-to-be-stated',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const k = 10_000;
    const profit = rng.int(180, 420) * k;
    const [d1, d2] = rng.shuffle(DOWN).slice(0, 2) as [string, string];
    const u = rng.pick(UP);
    const [a, b, c] = [rng.int(16, 48) * k, rng.int(9, 32) * k, rng.int(4, 15) * k];
    if (new Set([a, b, c]).size < 3 || a === b + c || b === c * 2 || a === c * 2 || a + b === c * 2) return null;
    const rows = rng.shuffle([[d1, a], [d2, b], [u, c]] as [string, number][]);
    const answer = profit - a - b + c;
    return {
      text: `The directors of ${rng.pick(COMPANIES)} Ltd. refuse to correct the three errors below. The auditor will give a qualified opinion and state in its basis what the profit before tax would have been without the errors. Which figure is right?`,
      tables: [money([[REPORTED, profit], ...rows], ['Point', '₹'])],
      conventions: ['Ignore tax.'],
      hints: ['For each error ask: is the profit in the accounts too high or too low because of it?'],
      working: [
        { title: 'Profit too high', text: `${d1}: ${rupees(a)}. ${d2}: ${rupees(b)}. Take both off.` },
        { title: 'Profit too low', text: `${u}: ${rupees(c)}. Add it.` },
        { title: 'Profit without the errors', text: `${rupees(profit)} − ${rupees(a)} − ${rupees(b)} + ${rupees(c)} = ${rupees(answer)}.` },
      ],
      explanation: `The profit before tax would have been ${rupees(answer)}, lower by ${rupees(profit - answer)}.`,
      answer,
      errors: [
        err(profit - a - b - c, 'Took off all three amounts.', `“${u}” made the profit too low, so it is added.`, true),
        err(profit + a + b - c, 'Turned every sign round.', 'An expense or a loss left out makes the profit too high, and has to come off.'),
        rng.bool() ? err(profit - a - b, 'Left out the error that helps the client.', 'The auditor corrects errors in both directions.') : err(profit - a + b + c, `Added “${d2}”.`, 'This error made the profit too high, so it is taken off.'),
      ],
    };
  },
  check(q: McqQuestion) {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).slice(1);
    return rows.reduce((sum, r) => sum + (UP.includes(r[0] as string) ? 1 : -1) * val(q, r[0] as string), val(q, REPORTED));
  },
});

export const opinionTemplates = asTwoMarks(terms, opinion, decide, steps, wording, form, corrected);
