/** U17.d1 to U17.d4: theory. Which opinion in three cases; report and certificate with the parts and the added paragraphs; a qualified opinion to be drafted from three errors; and an opinion to be drafted on missing evidence or a wrong basis. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { inr } from './kit';
import { low, point, sheet, theoryUnit, type Point } from './U01.kit';

// ---------------------------------------------------------------- d1

interface Case { text: string; opinion: 'Unmodified opinion' | 'Qualified opinion' | 'Adverse opinion' | 'Disclaimer of opinion'; why: string }
const CASES: readonly Case[] = [
  { text: 'A company values its stock at cost, although the net realisable value is lower. The difference is material, but touches only stock and the profit. The directors refuse to change it.', opinion: 'Qualified opinion', why: 'the accounts are misstated in one matter, which is material but not pervasive' },
  { text: 'The auditor could in no way prove the value of one foreign investment. The effect could be material, but only for that item.', opinion: 'Qualified opinion', why: 'evidence is missing for one item, so that the possible effect is material but not pervasive' },
  { text: 'A company has provided no depreciation on one new machine. The amount is material, all other items are in order, and the directors will not correct it.', opinion: 'Qualified opinion', why: 'one known misstatement is material, and the rest of the accounts can be relied on' },
  { text: 'A company must close for good in three months. Its accounts are drawn up on the going concern basis, and the directors refuse to change them.', opinion: 'Adverse opinion', why: 'the basis of the accounts is wrong, which makes nearly every figure misleading; SA 570 asks for this opinion' },
  { text: 'A group has left its three largest subsidiaries out of the consolidated accounts without any lawful ground.', opinion: 'Adverse opinion', why: 'the misstatement is known, material and spread over most of the accounts' },
  { text: 'Tests show large misstatements in sales, debtors, stock and tax. The directors correct none of them.', opinion: 'Adverse opinion', why: 'the evidence shows misstatements that are material and pervasive' },
  { text: 'All records of a year were lost in a fire and cannot be rebuilt from any other source.', opinion: 'Disclaimer of opinion', why: 'evidence is missing for nearly everything, so that the possible effects are material and pervasive' },
  { text: 'The managers keep the auditor from the stock count, forbid letters to customers and hold back the bank papers. These items make up most of the balance sheet, no other test is possible, and the auditor cannot withdraw.', opinion: 'Disclaimer of opinion', why: 'the limits on the audit leave most of the balance sheet without evidence' },
  { text: 'The auditor found a material error in the provision for tax. The directors corrected it before they approved the accounts.', opinion: 'Unmodified opinion', why: 'the report is about the final accounts, and these are free from material misstatement' },
  { text: 'A large claim is pending in a court, with an open outcome. The notes describe it as fully as the standard asks.', opinion: 'Unmodified opinion', why: 'an uncertainty that is properly disclosed is no misstatement; an emphasis of matter may be added' },
];
const GROUNDS: readonly Point[] = [
  point('Misstatement', 'the evidence shows that the accounts as a whole are not free from material misstatement.', 'material misstatement is found'),
  point('Missing evidence', 'the auditor cannot obtain enough suitable evidence to conclude that the accounts are free from material misstatement.', 'sufficient evidence cannot be obtained'),
];
const SPREAD: readonly Point[] = [
  point('Not confined', 'the effects are not limited to particular items of the accounts.', 'effects not confined to particular items'),
  point('Large part, or basic disclosure', 'or they are confined, but cover a large part of the accounts, or concern a disclosure that is basic to understanding them.', 'a substantial part, or a fundamental disclosure'),
];
const LIMITS: readonly Point[] = [
  point('First', 'ask the management to remove the limit and, if it refuses, inform those charged with governance.', 'request, then those charged with governance'),
  point('Then', 'look for other tests. If the evidence is still missing, qualify the opinion, or withdraw or disclaim if the possible effects are pervasive.', 'other tests, then the right modification'),
];

function buildOpinions(rng: Rng): DeskSheet {
  const kinds = rng.shuffle(['Unmodified opinion', 'Qualified opinion', 'Adverse opinion', 'Disclaimer of opinion'] as const).slice(0, 3);
  const cases = kinds.map((k) => rng.pick(CASES.filter((c) => c.opinion === k)));
  const spread = rng.bool();
  return sheet({
    parts: [
      { ask: 'State the two circumstances in which SA 705 asks for a modified opinion.', title: 'When the opinion is modified', points: GROUNDS },
      { ask: 'Which opinion fits each of these cases? Give the reason.', items: cases.map((c) => c.text), title: 'The three cases', points: cases.map((c) => point(c.opinion, `${c.why}.`, `${low(c.opinion)}, since ${c.why}`)) },
      spread
        ? { ask: 'When are the effects of a misstatement “pervasive”?', title: 'Pervasive', points: SPREAD }
        : { ask: 'After the audit has begun, the management forbids a material test. What steps does SA 705 lay down?', title: 'A limit set by the management', points: LIMITS },
    ],
    watch: [
      'Ask two questions in this order: **wrong or not proved**, then **narrow or wide**.',
      'A material error that was corrected in time leaves a clean opinion.',
      'The name of the opinion without a reason earns half the mark.',
    ],
  });
}
function checkOpinions(s: DeskSheet): boolean {
  const lines = (s.answer[1]?.text ?? '').split('\n').filter((l) => /^\d\. /.test(l));
  const asked = CASES.filter((c) => s.prompt.text.includes(c.text));
  return asked.length === 3 && lines.length === 3 && lines.every((l) => asked.some((c) => l.includes(`**${c.opinion}**: ${c.why}`)));
}

// ---------------------------------------------------------------- d2

const DIFFERENCES: readonly (readonly [string, string, string])[] = [
  ['Meaning', 'The auditor’s opinion on financial statements', 'A written confirmation of facts'],
  ['Basis', 'Evidence, estimates and judgement', 'Exact facts and figures that can be verified'],
  ['Assurance', 'Reasonable assurance, no guarantee', 'The facts stated are confirmed as correct'],
  ['Scope', 'The financial statements as a whole', 'One matter, such as the exports of a quarter'],
  ['Occasion', 'After the yearly audit is complete', 'Whenever somebody asks for it'],
  ['Form', 'Laid down by the Standards on Auditing', 'Fitted to the purpose, unless a law gives a form'],
];
const PARTS: readonly (readonly [string, string])[] = [
  ['Opinion', 'which accounts were audited, and whether they are true and fair.'],
  ['Basis for Opinion', 'that the Standards on Auditing were followed, that the auditor is independent, and that the evidence is enough.'],
  ['Key Audit Matters', 'in a listed entity, what needed most attention in the audit.'],
  ['Responsibilities of Management', 'the duty to prepare the accounts, keep up controls and judge going concern.'],
  ['Auditor’s Responsibilities', 'what reasonable assurance is, and how an audit is carried out.'],
  ['Report on Other Legal and Regulatory Requirements', 'the answers asked for by the Companies Act.'],
];
const ADDED: readonly { ask: string; title: string; points: readonly Point[] }[] = [
  { ask: 'Distinguish an emphasis of matter paragraph from an other matter paragraph.', title: 'Two paragraphs', points: [point('Emphasis of matter', 'draws attention to something that is properly shown in the accounts and is fundamental to understanding them.'), point('Other matter', 'tells something that does not stand in the accounts, but matters for understanding the audit, the auditor’s duties or the report.')] },
  { ask: 'What are key audit matters, and for which entities must they be reported?', title: 'Key audit matters', points: [point('Meaning', 'the matters that the auditor judges to have weighed most in the audit of the year. They are chosen from those discussed with the persons charged with governance.'), point('Where', 'in the audit of listed entities, and of others where a law asks for it or the auditor decides so (SA 701).', 'listed entities, or by law or choice')] },
  { ask: 'What does SA 700 say about the date of the report?', title: 'The date', points: [point('Evidence', 'the report is not dated before the auditor has enough suitable evidence for the opinion.'), point('Approval', 'this includes evidence that all statements are ready and that the directors have taken responsibility for them.', 'accounts prepared and approved by the directors')] },
];

function buildReport(rng: Rng): DeskSheet {
  const diff = rng.shuffle(DIFFERENCES).slice(0, 3);
  const at = rng.shuffle(PARTS.map((_, i) => i)).slice(0, 4).sort((a, b) => a - b);
  const add = rng.pick(ADDED);
  const four = at.map((i) => PARTS[i] as readonly [string, string]);
  return sheet({
    parts: [
      { ask: `Distinguish an audit report from an auditor’s certificate on these three points: ${diff.map((d) => low(d[0])).join(', ')}.`, title: 'Report and certificate', points: diff.map((d) => point(d[0], `${d[1]} | ${d[2]}`)), table: { caption: 'Audit report and certificate', head: ['Point', 'Audit report', 'Certificate'] } },
      { ask: `Say in one line each what these parts of an audit report hold: ${four.map((p) => p[0]).join('; ')}.`, title: 'Parts of the report', points: four.map((p) => point(p[0], p[1], `what “${p[0]}” holds`, 0.5)) },
      { ask: add.ask, title: add.title, points: add.points },
    ],
    watch: [
      'Write both sides of a difference next to each other.',
      'The opinion stands first and its basis directly after it. Answers under the Act come at the end.',
      'None of the added paragraphs may take the place of a modified opinion.',
    ],
  });
}
const checkReport = (s: DeskSheet): boolean => {
  const named = (/report hold: (.+)\. \(\d/.exec(s.prompt.text)?.[1] ?? '').split('; ').map((x) => PARTS.find((p) => p[0] === x));
  return named.length === 4 && named.every((p) => p !== undefined && (s.answer[1]?.text ?? '').includes(`**${p[0]}**: ${p[1]}`)) && (s.answer[0]?.tables?.[0]?.rows ?? []).every((r) => DIFFERENCES.some((d) => d[0] === r[0] && d[1] === r[1] && d[2] === r[2]));
};

// ---------------------------------------------------------------- d3

const HIGH: readonly (readonly [string, string])[] = [
  ['Closing stock includes damaged goods at cost. This is above their net realisable value by', 'the excess of stock over net realisable value'],
  ['No allowance was made for the debt of a customer who is insolvent:', 'the doubtful debt'],
  ['Depreciation was not charged on machines used all through the year:', 'the depreciation left out'],
  ['Bonus for the year, already announced to the staff, was not provided:', 'the bonus left out'],
];
const LOWER: readonly (readonly [string, string])[] = [
  ['Insurance paid in advance for the next year was treated as an expense:', 'the insurance paid in advance'],
  ['Interest earned on deposits, but not yet received, was left out:', 'the interest earned but left out'],
];
const COMPANIES = ['Nandini Polymers Ltd.', 'Tapti Garments Ltd.', 'Saraswat Tools Ltd.', 'Vindhya Glass Ltd.'] as const;

function buildDraft(rng: Rng): DeskSheet {
  const name = rng.pick(COMPANIES);
  const [h1, h2] = rng.shuffle(HIGH).slice(0, 2) as [readonly [string, string], readonly [string, string]];
  const l = rng.pick(LOWER);
  const [a, b, c] = [rng.int(18, 40), rng.int(8, 17), rng.int(2, 7)].map((x) => x * 1_00_000) as [number, number, number];
  const profit = rng.int(210, 480) * 1_00_000;
  const net = a + b - c;
  const limit = Math.floor((net * 0.6) / 1_00_000) * 1_00_000;
  return sheet({
    story: `The audit of ${name} for the year ended 31 March 2026 is nearly complete. The accounts show a profit before tax of ${inr(profit)}. The auditor has set materiality at ${inr(limit)}. Three errors are open:\n- ${h1[0]} ${inr(a)}.\n- ${h2[0]} ${inr(b)}.\n- ${l[0]} ${inr(c)}.\nAll other items were proved. The directors will correct nothing.`,
    parts: [
      { ask: 'Find the profit before tax as it should be.', title: 'The profit put right', points: [point('Too high', `the profit is too high by ${h1[1]} and ${h2[1]}: ${inr(a)} + ${inr(b)} = ${inr(a + b)}.`, `profit too high by ${inr(a + b)}`), point('Too low', `it is too low by ${l[1]} of ${inr(c)}. The right profit is ${inr(profit)} − ${inr(a + b)} + ${inr(c)} = ${inr(profit - net)}.`, `right profit ${inr(profit - net)}`)] },
      { ask: 'Which opinion should be given? Reason it out.', title: 'The opinion', points: [point('Material', `the net effect of ${inr(net)} is above the materiality of ${inr(limit)}.`, `net effect ${inr(net)} compared with materiality`), point('Not pervasive', 'the errors are confined to a few items that can be named and measured. So the opinion is qualified and not adverse.', 'confined to a few items, so a qualified opinion')] },
      { ask: 'Draft the main sentences of the two sections of the report that change.', title: 'Draft', points: [point('Qualified Opinion', `“We have audited the accounts of ${name} for the year ended 31 March 2026. In our opinion, except for the effects of the matters described in the Basis for Qualified Opinion section, these accounts give the information that the Act requires, and give a true and fair view of the state of affairs on that date and of the profit and cash flows of the year.”`, 'opinion: under the heading “Qualified Opinion”, “except for the effects of” and “true and fair view”'), point('Basis for Qualified Opinion', `“The accounts contain three errors: ${h1[1]} (${inr(a)}), ${h2[1]} (${inr(b)}), and ${l[1]} (${inr(c)}). Had they been corrected, the profit before tax would have been ${inr(profit - net)} instead of ${inr(profit)}. The evidence that we have obtained is sufficient for our qualified opinion.”`, 'basis: the errors and their effect in money')] },
      { ask: 'With whom must the auditor speak before the report is issued, and about what?', title: 'Before the report', points: [point('Those charged with governance', 'the auditor tells them the reasons for the modification and its wording.', 'those charged with governance: reasons and wording')] },
    ],
    conventions: ['Ignore tax.', 'One or two sentences for each point are enough.'],
    watch: [
      'An expense or loss left out makes the profit too high. Income left out makes it too low.',
      'Compare the errors **together** with materiality.',
      'The opinion stands first, and its basis directly after it.',
      'Write “except for the **effects**” for an error and “except for the **possible effects**” for missing evidence.',
    ],
  });
}
function checkDraft(s: DeskSheet): boolean {
  const read = (t: string) => Number(t.replace(/\D/g, ''));
  const amount = (re: RegExp) => read(re.exec(s.prompt.text)?.[1] ?? '');
  const profit = amount(/profit before tax of (₹ [\d,]+)/);
  const errors = s.prompt.text.split('\n').filter((l) => l.startsWith('- ')).map((l) => (HIGH.some((h) => l.includes(h[0])) ? -1 : 1) * read(/(₹ [\d,]+)\.$/.exec(l)?.[1] ?? ''));
  const right = errors.reduce((sum, x) => sum + x, profit);
  return errors.length === 3 && profit - right > amount(/materiality at (₹ [\d,]+)/) && (s.answer[0]?.text ?? '').includes(`= ${inr(right)}.`) && (s.answer[2]?.text ?? '').includes(`would have been ${inr(right)} instead`);
}

// ---------------------------------------------------------------- d4

interface Draft { story: string; ground: string; spread: string; opinion: 'Qualified Opinion' | 'Adverse Opinion' | 'Disclaimer of Opinion'; first: string; second: string; facts: string; effect: string; else: Point }
type Situation = 'proof' | 'basis' | 'fire';
const DATE = '31 March 2026';
/** The sentence on evidence that closes the basis section, for an opinion that could be given. */
const enough = (kind: string) => point('The sentence on evidence', `the basis section says that the evidence is sufficient for ${kind} opinion, and no longer for a clean one.`, 'the sentence on evidence names the modified opinion');

/** Amounts in ₹ lakh: all assets, the materiality, and the one or two items in question. */
function draftFor(kind: Situation, name: string, [assets, limit, x, y]: readonly [number, number, number, number]): Draft {
  const rs = (lakh: number) => inr(lakh * 1_00_000);
  const audited = `“We have audited the accounts of ${name} for the year ended ${DATE}.”`;
  if (kind === 'proof')
    return {
      story: `${name} holds shares in a foreign company, which stand in its balance sheet at ${rs(x)}. The foreign company sent no accounts, its auditor refused to answer, and no other test was possible. Total assets are ${rs(assets)}, and materiality is ${rs(limit)}. All other items were proved.`,
      ground: `evidence is missing for the shares. Nobody knows whether ${rs(x)} is right, so this is no proved misstatement.`,
      spread: `the item is above the materiality of ${rs(limit)}, but it is one item out of ${rs(assets)}. The possible effects are material and not pervasive: a qualified opinion.`,
      opinion: 'Qualified Opinion',
      first: audited,
      second: '“In our opinion, except for the possible effects of the matter described in the Basis for Qualified Opinion section, the accounts give a true and fair view of the state of affairs, the profit and the cash flows.”',
      facts: `“The shares in the foreign company are carried at ${rs(x)}. We could not obtain sufficient appropriate evidence for this amount, as we had no accounts of the foreign company and no answer from its auditor.”`,
      effect: '“We were therefore unable to determine whether this amount needs any change.”',
      else: enough('a qualified'),
    };
  if (kind === 'basis')
    return {
      story: `${name} stopped its business in February and will be wound up by August 2026. Its accounts to ${DATE} are still drawn up on the going concern basis, with assets of ${rs(assets)}. A quick sale would bring about ${rs(y)}. Materiality is ${rs(limit)}. The auditor has all the evidence. The directors refuse to change the accounts.`,
      ground: `the accounts are misstated. The going concern basis is wrong for a company that is certain to close, and the assets are about ${rs(assets - y)} too high.`,
      spread: `the error is far above the materiality of ${rs(limit)} and touches nearly every item. It is material and pervasive: an adverse opinion.`,
      opinion: 'Adverse Opinion',
      first: audited,
      second: '“In our opinion, because of the significance of the matter described in the Basis for Adverse Opinion section, the accounts do not give a true and fair view of the state of affairs, the result and the cash flows.”',
      facts: `“The company stopped its business in February and will be wound up by August 2026. The accounts are nevertheless drawn up on the going concern basis.”`,
      effect: `“The assets are carried at ${rs(assets)}, while a sale is expected to bring about ${rs(y)}. The accounts should have been drawn up on a basis that shows this.”`,
      else: enough('an adverse'),
    };
  return {
    story: `On 9 April 2026 a fire destroyed the stock, the stock records and the customer accounts of ${name} and left no copies. Stock of ${rs(x)} and debtors of ${rs(y)} stand in the balance sheet of ${DATE}. Total assets are ${rs(assets)}, and materiality is ${rs(limit)}. No other test of the two items was possible. The auditor cannot withdraw.`,
    ground: `evidence is missing for stock and debtors, ${rs(x + y)} together. Nothing shows that the amounts are wrong.`,
    spread: `the two items make up most of the total assets of ${rs(assets)}. The possible effects are material and pervasive: a disclaimer of opinion.`,
    opinion: 'Disclaimer of Opinion',
    first: `“We were engaged to audit the accounts of ${name} for the year ended ${DATE}.”`,
    second: '“We do not express an opinion on these accounts. Because of the significance of the matters described in the Basis for Disclaimer of Opinion section, we could not obtain sufficient appropriate evidence for an opinion.”',
    facts: `“A fire on 9 April 2026 destroyed the records of stock and debtors. We could not prove stock of ${rs(x)} and debtors of ${rs(y)} by any other test.”`,
    effect: '“We were therefore unable to determine whether these amounts, and the profit that depends on them, need any change.”',
    else: point('The auditor’s responsibilities', 'this section is cut down to the duty to audit and report, the lack of evidence, and independence. The sentence that the evidence is sufficient falls away.', 'the section on the auditor’s responsibilities is cut short; no sentence that evidence is sufficient'),
  };
}

function buildModified(rng: Rng): DeskSheet {
  const kind = rng.pick(['proof', 'basis', 'fire'] as const);
  const assets = rng.int(30, 60) * 100;
  const limit = Math.round(assets / 100);
  const share = (from: number, to: number) => Math.round((assets * rng.int(from, to)) / 1000) * 10;
  const [x, y] = kind === 'proof' ? [share(6, 11), 0] : kind === 'basis' ? [0, share(35, 55)] : [share(38, 46), share(24, 32)];
  const d = draftFor(kind, rng.pick(COMPANIES), [assets, limit, x, y]);
  return sheet({
    story: d.story,
    parts: [
      { ask: 'Which opinion should be given? Reason it out in two steps.', title: 'The opinion', points: [point('Wrong or not proved?', d.ground, 'misstatement, or missing evidence'), point('Narrow or wide?', d.spread, `material, pervasive or not: ${d.opinion.toLowerCase()}`)] },
      { ask: 'Draft the main sentences of the opinion section, with its heading.', title: 'The opinion section', before: `Heading: **${d.opinion}**`, points: [point('Heading and first sentence', d.first, `heading “${d.opinion}”, and what was audited or was to be audited`), point('The opinion', d.second, 'the words of this kind of opinion, with a reference to the basis')] },
      { ask: 'Draft the main sentences of the section that explains the opinion, with its heading.', title: 'The basis section', before: `Heading: **Basis for ${d.opinion}**`, points: [point('The facts', d.facts, 'heading and facts, with the amount'), point('What follows', d.effect, 'the effect, or that it could not be determined')] },
      { ask: 'Name one other passage of the report that changes with this opinion.', title: 'What else changes', points: [d.else], after: 'Also accepted: the answers under section 143(3), which have to mention the matter.' },
    ],
    conventions: ['The auditor has already asked the directors to act, without success.', 'Other wording with the same content earns the same marks.'],
    watch: [
      '“Effects” is for an error that is known, “**possible** effects” for evidence that is missing.',
      'A disclaimer says “we were **engaged** to audit”, for the audit could not be completed.',
      'The opinion section comes first, and the basis directly after it.',
    ],
  });
}
function checkModified(s: DeskSheet): boolean {
  const q = s.prompt.text;
  const money = (re: RegExp) => Number((re.exec(q)?.[1] ?? '').replace(/\D/g, ''));
  const assets = money(/(?:Total assets are|with assets of) (₹ [\d,]+)/);
  const missing = /no other test was possible|No other test of the two items was possible/.test(q);
  const touched = money(/balance sheet at (₹ [\d,]+)/) || money(/Stock of (₹ [\d,]+)/) + money(/debtors of (₹ [\d,]+)/) || assets;
  const wide = touched > assets / 2;
  const want = missing ? (wide ? 'Disclaimer of Opinion' : 'Qualified Opinion') : 'Adverse Opinion';
  const draft = s.answer[1]?.text ?? '';
  const words = { 'Qualified Opinion': 'except for the possible effects of', 'Adverse Opinion': 'do not give a true and fair view', 'Disclaimer of Opinion': 'We do not express an opinion' }[want];
  return touched > money(/materiality is (₹ [\d,]+)/i) && draft.includes(`Heading: **${want}**`) && draft.includes(words) && draft.includes(want === 'Disclaimer of Opinion' ? 'We were engaged to audit' : 'We have audited') && (s.answer[2]?.text ?? '').includes(`Heading: **Basis for ${want}**`);
}

export const opinionsUnit = theoryUnit('U17', 1, 'Theory: which opinion?', 'The two grounds for a modified opinion, three cases to decide, and a point on SA 705', buildOpinions, checkOpinions);
export const reportUnit = theoryUnit('U17', 2, 'Theory: the report and its parts', 'Report against certificate, what each part holds, and a point on added paragraphs or the date', buildReport, checkReport);
export const draftUnit = theoryUnit('U17', 3, 'A qualified opinion to be drafted', 'Three errors: put the profit right, choose the opinion and draft the changed sections', buildDraft, checkDraft);
export const modifiedUnit = theoryUnit('U17', 4, 'A modified opinion to be drafted', 'One case of missing evidence or of a wrong basis: choose the opinion, draft it and its basis, and name what else changes', buildModified, checkModified);
