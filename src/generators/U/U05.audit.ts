/** U05 templates, first half: internal audit (c1), who must have it (c2), who does it (c3), and its place beside the statutory audit (c4). */
import type { Rng } from '../rng';
import { val } from '../C/costing.shared';
import { asTwoMarks, classifyTemplate, computedTextTemplate, err, fact, factTemplate, item, matchTemplate, scene, sceneTemplate, statementsTemplate, tfTemplate, COMPANIES, type Fact, type Scene } from './U01.shared';
import { grounds, type Figures, type Ground, type Kind } from './U05.law';

// ---------------------------------------------------------------- c1

const NATURE: Fact[] = [
  fact('Internal audit is a review of a business from within, for the benefit of those who run and oversee it.', 'Internal audit is an opinion on the yearly accounts from outside, for the benefit of the public.', 'It serves the management, the board and the audit committee.'),
  fact('Internal audit looks at operations, risks and compliance as well as accounts.', 'Internal audit looks at the cash book and at nothing else.', 'A stock of idle machines can matter to it as much as a wrong entry.'),
  fact('Internal audit gives advice as well as assurance.', 'Internal audit gives assurance but may not suggest any improvement.', 'It should add value, and so suggests better ways of working.'),
  fact('An internal auditor should be independent of the activity that is reviewed.', 'An internal auditor should be in charge of the activity that is reviewed.', 'Nobody sees faults in work done by the same person as clearly as an outsider to that work does.'),
  fact('Internal audit goes on through the year.', 'Internal audit takes place only after the accounts of the year have been signed.', 'It can then help to put things right while the year is still running.'),
  fact('Internal audit is itself a part of the system of internal control.', 'Internal audit stands outside the system of internal control.', 'It is the part that watches whether the other parts work.'),
  fact('A business may set up an internal audit although no law demands it.', 'A business may set up an internal audit only if a law demands it.', 'The law names some companies that must. Others may do it for their own good.'),
  fact('A good internal audit follows up whether its earlier suggestions were carried out.', 'A good internal audit ends with the report and never comes back to its suggestions.', 'A weak point that was reported and left open is still a weak point.'),
  fact('Putting weaknesses right is the duty of the management, and the internal auditor reports them.', 'Putting weaknesses right is the duty of the internal auditor, and the management reports them.', 'If the internal auditor ran the operations, there would be nobody to review them.'),
];
const nature = factTemplate({ id: 'U05.true-of-internal-audit', conceptId: 'c1', difficulty: 'easy', about: 'internal audit', facts: NATURE, hints: ['For whom is it made, what does it cover, and what does it leave to the management?'] });
const natureTf = tfTemplate({ id: 'U05.tf-internal-audit', conceptId: 'c1', difficulty: 'easy', facts: NATURE, hints: ['Think of a review from inside the business.'] });

// ---------------------------------------------------------------- c2

const limits = matchTemplate({
  id: 'U05.match-limits',
  conceptId: 'c2',
  difficulty: 'easy',
  intro: 'Which companies must have an internal auditor? Match each case with the limit that applies to it. All limits are measured in the preceding financial year.',
  heads: ['Case', 'Limit'],
  hints: ['Turnover has the highest limit of all, and deposits the lowest.'],
  pairs: [
    ['Listed company', 'None: it must have one whatever its size'],
    ['Unlisted public company, by paid-up share capital', '₹ 50 crore or more'],
    ['Unlisted public or private company, by turnover', '₹ 200 crore or more'],
    ['Unlisted public or private company, by bank borrowings', 'More than ₹ 100 crore at any time'],
    ['Unlisted public company, by deposits', '₹ 25 crore or more at any time'],
  ],
});

const KIND_WORDS: Record<Kind, string> = { listed: 'a listed company', public: 'an unlisted public company', private: 'a private company' };
const kindOf = (text: string): Kind => (text.includes('a listed company') ? 'listed' : text.includes('a private company') ? 'private' : 'public');
const ROWS = { capital: 'Paid-up share capital', turnover: 'Turnover', borrowings: 'Highest bank borrowings', deposits: 'Highest deposits' } as const;
const REASON: Record<Ground, string> = {
  listed: 'Yes, because it is listed',
  capital: 'Yes, because of its paid-up capital',
  turnover: 'Yes, because of its turnover',
  borrowings: 'Yes, because of its borrowings',
  deposits: 'Yes, because of its deposits',
};
const NO = 'No, it reaches no limit set for it';
const LIMIT_NOTE = 'The limits: listed company, always; unlisted public company, capital ₹ 50 crore, turnover ₹ 200 crore, bank borrowings above ₹ 100 crore, deposits ₹ 25 crore; private company, only the limits on turnover and bank borrowings.';

const LOW = { capital: [6, 12, 18, 24, 30, 36, 42, 48], turnover: [60, 85, 110, 135, 150, 175, 190, 196], borrowings: [12, 25, 40, 55, 70, 85, 96], deposits: [2, 6, 10, 14, 18, 22, 24] } as const;
const HIGH = { capital: [50, 55, 64, 72, 90], turnover: [200, 210, 240, 285, 360], borrowings: [104, 112, 130, 165, 210], deposits: [25, 28, 34, 45, 60] } as const;
type Limit = keyof typeof LOW;
const draw = (rng: Rng, kind: Kind, high: readonly Limit[]): Figures => {
  const one = (k: Limit) => rng.pick<number>(high.includes(k) ? HIGH[k] : LOW[k]);
  return { kind, capital: one('capital'), turnover: one('turnover'), borrowings: one('borrowings'), deposits: one('deposits') };
};

const must = computedTextTemplate({
  id: 'U05.must-it-have-an-internal-auditor',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const [kind, high] = rng.pick<readonly [Kind, readonly Limit[]]>([
      ['listed', []], ['public', ['capital']], ['public', ['turnover']], ['public', ['borrowings']], ['public', ['deposits']], ['public', []], ['public', []],
      ['private', ['turnover']], ['private', ['borrowings']], ['private', ['capital']], ['private', ['capital']], ['private', ['deposits']],
    ]);
    const f = draw(rng, kind, high);
    const g = grounds(f);
    const right = g[0];
    const trap = high[0];
    const others = rng.shuffle((['capital', 'turnover', 'borrowings', 'deposits'] as const).filter((k) => k !== right && k !== trap));
    const plain = (k: Limit) => err(REASON[k], 'Read a figure as if it were above its limit.', `${ROWS[k]}: ₹ ${f[k]} crore, which ${kind === 'private' && (k === 'capital' || k === 'deposits') ? 'does not count for a private company' : 'is below the limit'}.`);
    const errors = right === undefined
      ? trap !== undefined
        ? [err(REASON[trap], 'Used a limit that holds for public companies only.', 'For a private company only turnover and bank borrowings count.', true), ...others.slice(0, 2).map(plain)]
        : [{ ...plain(others[0] as Limit), key: true as const }, ...others.slice(1, 3).map(plain)]
      : [err(NO, right === 'listed' ? 'Looked for a limit where none is needed.' : 'Overlooked the limit that is reached.', right === 'listed' ? 'Every listed company must have an internal auditor, whatever its size.' : `The limit is reached by the ${low(ROWS[right])} of ₹ ${f[right]} crore. One limit is all it takes.`, true), ...others.slice(0, 2).map(plain)];
    const name = `${rng.pick(COMPANIES)} ${kind === 'private' ? 'Pvt. Ltd.' : 'Ltd.'}`;
    const why = right === undefined
      ? trap !== undefined ? `The limit that the ${low(ROWS[trap])} of ₹ ${f[trap]} crore would reach is for public companies only. Turnover and bank borrowings are below their limits.` : 'Each figure is below its limit.'
      : right === 'listed' ? 'Every listed company must have an internal auditor. The figures do not matter.' : `The limit is reached by the ${low(ROWS[right])} of ₹ ${f[right]} crore, and one limit is enough.`;
    return {
      text: `${name} is ${KIND_WORDS[kind]}. The table shows its figures for the preceding financial year. Must it appoint an internal auditor under section 138 of the Companies Act, 2013?`,
      tables: [{ caption: 'Preceding financial year (₹ crore)', head: ['Particulars', '₹ crore'], rows: (Object.keys(ROWS) as Limit[]).map((k) => [ROWS[k], String(f[k])]) }],
      hints: ['First ask what kind of company it is.', 'Then compare each figure that counts with its limit.'],
      working: [{ title: 'Limits', text: LIMIT_NOTE }, { title: 'This company', text: why }],
      explanation: why,
      correct: right === undefined ? NO : REASON[right],
      errors,
    };
  },
  check: (q) => {
    const f: Figures = { kind: kindOf(q.prompt.text), capital: val(q, ROWS.capital), turnover: val(q, ROWS.turnover), borrowings: val(q, ROWS.borrowings), deposits: val(q, ROWS.deposits) };
    const g = grounds(f)[0];
    return g === undefined ? NO : REASON[g];
  },
});
function low(t: string) { return t.charAt(0).toLowerCase() + t.slice(1); }

/** Four companies in one table: which of them must have an internal auditor? */
const NAMES = ['P', 'Q', 'R', 'S'] as const;
const KIND_CELL: Record<Kind, string> = { listed: 'Listed', public: 'Unlisted public', private: 'Private' };
const inWords = (xs: readonly string[]) => (xs.length === 0 ? 'None of them' : xs.length === 1 ? `${xs[0]} only` : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);
const four = computedTextTemplate({
  id: 'U05.which-of-four-companies',
  conceptId: 'c2',
  difficulty: 'complex',
  build(rng) {
    const cases = rng.shuffle<readonly [Kind, readonly Limit[]]>([
      rng.pick([['listed', []], ['listed', []], ['public', ['turnover']]] as const),
      ['public', [rng.pick(['capital', 'deposits', 'borrowings', 'turnover'] as const)]],
      ['private', [rng.pick(['capital', 'deposits'] as const)]],
      rng.pick([['private', ['turnover']], ['private', ['borrowings']], ['public', []], ['private', []]] as const),
    ]);
    const fs = cases.map(([k, high]) => draw(rng, k, high));
    const pick = (test: (f: Figures) => boolean) => inWords(NAMES.filter((_, i) => test(fs[i] as Figures)));
    const right = pick((f) => grounds(f).length > 0);
    const asPublic = pick((f) => grounds({ ...f, kind: f.kind === 'private' ? 'public' : f.kind }).length > 0);
    const noListed = pick((f) => grounds({ ...f, kind: f.kind === 'listed' ? 'public' : f.kind }).length > 0);
    const publicOnly = pick((f) => f.kind !== 'private' && grounds(f).length > 0);
    const sizeOnly = pick((f) => f.turnover >= 200 || f.capital >= 50);
    const left = pick((f) => grounds(f).length === 0);
    const errors = [
      err(asPublic, 'Used the limits on capital and deposits for private companies too.', 'For a private company only turnover and bank borrowings count.', true),
      err(noListed, 'Asked a listed company for a limit.', 'A listed company must have an internal auditor whatever its size.'),
      err(publicOnly, 'Left out all private companies.', 'A private company must have one if its turnover or its bank borrowings reach the limit.'),
      err(sizeOnly, 'Looked at capital and turnover only, for every kind of company.', 'Bank borrowings and deposits count as well, and the kind of company matters.'),
      err(left, 'Named the companies that need not have one.', 'The question asks for those that must.'),
    ].filter((e, i, all) => e.value !== right && all.findIndex((x) => x.value === e.value) === i);
    if (errors.length < 3 || !errors[0]?.key) return null;
    return {
      text: 'The table shows four companies with their figures for the preceding financial year. Which of them must appoint an internal auditor under section 138 of the Companies Act, 2013?',
      tables: [{ caption: 'Preceding financial year (₹ crore)', head: ['Company', 'Kind', ...Object.values(ROWS)], rows: fs.map((f, i) => [NAMES[i as 0], KIND_CELL[f.kind], String(f.capital), String(f.turnover), String(f.borrowings), String(f.deposits)]) }],
      hints: ['Take the companies one by one, and start with the kind.', 'One limit that is reached is enough.'],
      working: [{ title: 'Limits', text: LIMIT_NOTE }, ...fs.map((f, i) => { const g = grounds(f); return { title: `Company ${NAMES[i as 0]}`, text: g.length === 0 ? 'No limit that counts for it is reached: not required.' : g[0] === 'listed' ? 'Listed: required.' : `${ROWS[g[0] as Limit]} ₹ ${f[g[0] as Limit]} crore: required.` }; })],
      explanation: `Required for: ${right}. Each needs only one ground.`,
      correct: right,
      errors: errors.slice(0, 3),
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const kinds = Object.fromEntries(Object.entries(KIND_CELL).map(([k, v]) => [v, k])) as Record<string, Kind>;
    return inWords(rows.filter((r) => grounds({ kind: kinds[r[1] as string] as Kind, capital: Number(r[2]), turnover: Number(r[3]), borrowings: Number(r[4]), deposits: Number(r[5]) }).length > 0).map((r) => r[0] as string));
  },
});

// ---------------------------------------------------------------- c3

const roles = classifyTemplate({
  id: 'U05.who-does-it',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    board: { label: 'Board of directors or its audit committee', means: 'The board or the audit committee settles the scope, the method and the timing of the internal audit, together with the internal auditor.' },
    internal: { label: 'Internal auditor', means: 'The internal auditor examines the functions and activities of the company and reports on them.' },
    statutory: { label: 'Statutory auditor', means: 'The statutory auditor gives the members an opinion on the accounts.' },
    members: { label: 'Members in general meeting', means: 'The members of a company, as a rule, appoint the statutory auditor.' },
  },
  ask: 'Whose task is this in a company, as a rule?',
  hints: ['Inside or outside, reviewing or being reported to?'],
  items: [
    item('Settling the scope, the method and the timing of the internal audit, together with the person who will do it', 'board', 'internal', 'The rule gives this to the body that receives the report.'),
    item('Appointing the internal auditor of a company that must have one', 'board', 'members', 'An internal auditor serves the company from within, and is appointed there.'),
    item('Deciding what is to be done about the weak points in an internal audit report', 'board', 'internal', 'Acting on a report is for those who run and oversee the company.'),
    item('Visiting branches through the year to see whether rules are followed, and suggesting better ones', 'internal', 'statutory', 'It is a review from within, with advice.'),
    item('Asking six months later whether the weak points reported have been put right', 'internal', 'board', 'Following up is part of the review.'),
    item('Looking for waste in the use of machines and people', 'internal', 'statutory', 'The review from within covers operations as well as accounts.'),
    item('Giving an opinion on whether the yearly accounts show a true and fair view', 'statutory', 'internal', 'This opinion comes from an independent outsider.'),
    item('Reporting to the members on the accounts laid before them', 'statutory', 'internal', 'The report goes to the owners.'),
    item('Appointing, as a rule, the auditor who reports on the yearly accounts of a company', 'members', 'board', 'The owners choose the person who reports to them.'),
    item('Receiving the statutory audit report at the yearly meeting', 'members', 'statutory', 'The report is addressed to the owners.'),
  ],
});

const WHO: Scene[] = [
  scene('A company that needs an internal auditor wants to appoint its own employee, a cost accountant. Is this allowed?', 'Yes, an employee can be the internal auditor', 'The rule allows a chartered accountant, a cost accountant or another professional chosen by the board, who may or may not be an employee.', ['No, the internal auditor has to come from outside', 'Took the rule for the statutory auditor.', 'Independence here means independence of the activities reviewed.'], ['No, only a chartered accountant may be chosen', 'Left out the other professions.', 'The section names cost accountants too.'], ['Yes, but only with the consent of the statutory auditor', 'Asked for a consent that no rule demands.', 'The board decides.']),
  scene('The statutory auditor of a listed company offers to act as its internal auditor as well, at a low fee. May the company agree?', 'No, section 144 forbids this service to the statutory auditor', 'The statutory auditor would have to judge work done by the same person, and would no longer be independent.', ['Yes, since the same person already knows the company', 'Set convenience above independence.', 'The law forbids just this.'], ['Yes, if the audit committee approves the lower fee', 'Thought that approval could cure it.', 'The committee cannot allow what the Act forbids.'], ['No, since a listed company needs no internal auditor', 'Gave a wrong reason.', 'Every listed company must have one.']),
  scene('A board wants to appoint a firm of cost accountants, and not a single person, as internal auditor. Is this allowed?', 'Yes, a firm or a body corporate can be appointed too', 'The rule speaks of an individual, a partnership firm or a body corporate.', ['No, only a single person can be an internal auditor', 'Narrowed the rule.', 'Firms are named in it.'], ['No, a firm may be appointed only by a private company', 'Invented a difference.', 'The rule is the same for all companies covered.'], ['Yes, if every partner is an employee of the company', 'Added a condition that is not there.', 'The internal auditor need not be an employee.']),
  scene('The internal auditor of a mill reports to the head of purchases, and purchases are the next area to be reviewed. What is wrong?', 'The auditor depends on the person whose work is reviewed', 'An internal auditor should report to the board or the audit committee, so that nobody under review can influence the report.', ['Nothing, as the head of purchases knows the area best', 'Took knowledge for independence.', 'The best expert can still have an interest in the result.'], ['Purchases may be reviewed only by the statutory auditor', 'Shifted the work to the outsider.', 'Purchases are a usual area of internal audit.'], ['The auditor should report to the head of sales in its place', 'Moved the problem to another department.', 'Sales will be reviewed as well.']),
  scene('An engineer with ten years of experience is proposed as internal auditor of a cement company. No accountant is at hand. What does section 138 say?', 'The board may decide on another professional than an accountant', 'Besides chartered and cost accountants, the section allows such other professional as the board decides.', ['The engineer must first pass an examination in accounting', 'Added a condition that is not there.', 'The choice is left to the board.'], ['The company must do without an internal auditor for that year', 'Drew a wrong conclusion.', 'The duty to have one remains.'], ['The members must approve the engineer by a special resolution', 'Brought in the wrong body.', 'The board appoints.']),
  scene('Before joining internal audit in June, Nisha ran the stores. In July the stores are to be audited. What fits best?', 'Another person should audit the stores for the time being', 'Nisha would judge decisions that Nisha took a few weeks ago.', ['Nisha should do it, as nobody knows the stores as well', 'Took knowledge for objectivity.', 'It is hard to find fault with one’s own arrangements.'], ['The stores should be left out of the audit for good', 'Gave up an important area.', 'Somebody else can do it.'], ['Nisha should do it without telling anybody of the past', 'Hid the problem.', 'The reader of the report would be misled.']),
  scene('Who settles the scope and the timing of the internal audit in a company covered by section 138?', 'The audit committee or the board, with the internal auditor', 'Rule 13 says that they fix scope, functioning, periodicity and methodology in consultation with the internal auditor.', ['The statutory auditor, at the time of the yearly audit', 'Gave it to the outsider.', 'The statutory auditor may use the work, but does not direct it.'], ['The Central Government, by a letter to each company', 'Expected too much of the government.', 'The rule leaves the details to the company.'], ['The heads of the departments that are to be audited', 'Asked those who are under review.', 'They could leave out what is awkward.']),
  scene('An internal auditor finds that the managing director has private travel paid by the company. To whom should this be reported?', 'To the audit committee or the board, above the person concerned', 'A finding goes to a level that can act and is not itself concerned.', ['To the managing director alone, as the head of the company', 'Reported to the person concerned.', 'The finding could disappear.'], ['To nobody, as private matters are outside internal audit', 'Took the money of the company for a private matter.', 'The company has paid the bill.'], ['To the newspapers, so that the shareholders can read about it', 'Broke confidentiality.', 'The company has its own bodies for this.']),
];
const who = sceneTemplate({ id: 'U05.may-this-person-do-it', conceptId: 'c3', difficulty: 'medium', scenes: WHO, hints: ['Skill, independence of the area reviewed, and what the Act says about the statutory auditor.'] });

// ---------------------------------------------------------------- c4

const sides = classifyTemplate({
  id: 'U05.internal-or-statutory',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    internal: { label: 'True of the internal auditor only', means: 'The internal auditor works for the company from within, and the board settles the scope.' },
    statutory: { label: 'True of the statutory auditor only', means: 'The statutory auditor is an independent outsider, whose duties are fixed by law.' },
    both: { label: 'True of both auditors', means: 'Both need skill, evidence, papers and an open mind.' },
    neither: { label: 'True of neither auditor', means: 'Neither of them runs the business or prepares its accounts.' },
  },
  ask: 'Of which auditor of a company is this true?',
  hints: ['Test the sentence on each of the two auditors in turn.'],
  items: [
    item('May be an employee of the company', 'internal', 'both', 'An outsider is needed for the opinion on the accounts, but not for the review from within.'),
    item('Works to a scope that the audit committee or the board has settled', 'internal', 'both', 'The scope of the audit of accounts is fixed by law.'),
    item('Advises the management on better ways of working as a main task', 'internal', 'both', 'Advice is a core part of the review from within.'),
    item('Gives the members an opinion on the accounts laid before them', 'statutory', 'both', 'The opinion for the owners comes from outside.'),
    item('Has duties that the board cannot cut down', 'statutory', 'both', 'They are fixed by the Companies Act.'),
    item('Must be a chartered accountant in practice, or a firm of such accountants', 'statutory', 'both', 'For the other office the law also allows cost accountants and other professionals.'),
    item('Looks at internal controls and tests them', 'both', 'internal', 'One of them does it to improve the controls, the other to plan the tests of the accounts.'),
    item('Keeps a record of the work and of the evidence', 'both', 'statutory', 'Findings need support in either case.'),
    item('Should be free from the influence of the people whose work is examined', 'both', 'statutory', 'Objectivity is needed in either case.'),
    item('Prepares the yearly accounts and answers for them', 'neither', 'statutory', 'That is the duty of the management.'),
    item('Approves payments as part of the daily routine', 'neither', 'internal', 'A person who approves cannot review the approval.'),
    item('Guarantees that no fraud has taken place', 'neither', 'both', 'Nobody can guarantee this.'),
  ],
});

const USE: Scene[] = [
  scene('The statutory auditor wants to use tests of stock made by the client’s internal auditors. What has to be judged first?', 'Their objectivity, their skill, and how disciplined their work is', 'SA 610 asks these three questions before any of the work is used.', ['Their pay, their age, and how long they have been with the company', 'Looked at matters that do not decide.', 'Long service does not show that the work is sound.'], ['Nothing, as internal auditors work under the same law', 'Took the two offices for one.', 'Their position and duties differ.'], ['Whether they agree to share the responsibility for the opinion', 'Tried to divide the opinion.', 'It stays with the statutory auditor alone.']),
  scene('Internal auditors report to the finance head, whose bonus depends on profit. Last year two of their reports were withdrawn on request. How far may the statutory auditor use their work on sales?', 'Hardly at all, as they are not free from influence', 'Without objectivity the work cannot be relied on, however skilled the staff may be.', ['In full, as they are close to the business', 'Took closeness for objectivity.', 'Those who asked for the withdrawal are close too.'], ['In full, if the finance head signs a letter', 'Asked the person who gains.', 'The influence comes from there.'], ['Only for sales above a crore of rupees each', 'Chose by size.', 'Large sales are where the influence matters most.']),
  scene('The internal audit is of high quality. May the statutory auditor leave the judgement on a difficult estimate to the internal auditors?', 'No, important judgements are the statutory auditor’s own', 'Work with much judgement or high risk is not to be handed over. Routine tests may be used more freely.', ['Yes, as good quality covers every kind of work', 'Stretched reliance too far.', 'The more judgement is needed, the less may be handed over.'], ['Yes, if the internal auditors agree to do it', 'Asked for consent and not for principle.', 'Their consent does not change the responsibility.'], ['No, as internal audit work may never be used', 'Went too far the other way.', 'It may be used after evaluation.']),
  scene('A material fraud in the stores was missed by both auditors. The statutory auditor says, “I relied on the internal audit, so the internal auditor answers for my report.” Is this right?', 'No, the statutory auditor alone answers for the opinion', 'Using the work of others does not reduce the responsibility for the opinion.', ['Yes, as the first test was made by the internal auditor', 'Let the order of the tests decide.', 'The opinion was signed by one person.'], ['Yes, if the reliance was mentioned in the file', 'Thought that a note shifts the duty.', 'The note shows the work, but shifts nothing.'], ['No, the board alone answers for the audit opinion', 'Named the side that prepares the accounts.', 'The board answers for the accounts.']),
  scene('Which part of a sound internal audit is the best one for the statutory auditor to use?', 'Routine tests of controls over many wage payments', 'Such tests need little judgement and can be checked by repeating a few of them.', ['The view on whether the company can carry on', 'Chose a matter of high judgement.', 'This is for the statutory auditor to decide.'], ['The opinion on a disputed tax case worth crores', 'Chose a matter of high judgement.', 'Risk and judgement are both high.'], ['The wording of the opinion on the yearly accounts', 'Handed over the core of the audit.', 'The opinion cannot be delegated.']),
  scene('The statutory auditor intends to rely on 60 tests made by internal audit. What should be done with these tests?', 'Repeat some of them, and read the reports and papers', 'The auditor has to see whether the work was planned, done and recorded properly before relying on it.', ['Take them over unread, as repeating them costs money', 'Relied without looking.', 'Then nobody knows whether they are sound.'], ['Repeat all 60, as no single one may be believed', 'Removed the whole use of the work.', 'A part is enough to judge the quality.'], ['Ask the finance head to confirm that they are right', 'Asked the wrong person.', 'The auditor has to form a view by looking at the work.']),
  scene('A company closes its internal audit, saying, “The statutory audit covers all of it.” What is lost?', 'A review of operations and controls all through the year', 'The statutory audit aims at an opinion on the yearly accounts. It does not search for waste or advise on daily work.', ['Nothing, as the statutory audit has the same aim', 'Took the two aims for one.', 'One serves the members, the other the management.'], ['The opinion on the accounts, which nobody can give now', 'Named the task of the other auditor.', 'The statutory auditor still gives it.'], ['The duty to keep books, which ends with the internal audit', 'Drew a wrong conclusion.', 'Books have to be kept in any case.']),
  scene('Internal audit and statutory audit both plan to count the same stock on 31 March. The two teams talk to each other before. What is the best comment?', 'Sensible: they can share dates and avoid double work', 'Working together saves time, as long as each team keeps to its task and the statutory auditor evaluates what is used.', ['Forbidden: the two teams may never speak to each other', 'Saw a ban that does not exist.', 'SA 610 expects them to be in touch.'], ['Needless: one of the two offices should be closed down', 'Drew a wrong conclusion.', 'Their aims differ.'], ['Dangerous: the internal team would then sign the audit report', 'Expected too much of a talk.', 'The report is signed by the statutory auditor alone.']),
];
const use = sceneTemplate({ id: 'U05.using-internal-audit-work', conceptId: 'c4', difficulty: 'complex', scenes: USE, hints: ['Three questions: objectivity, competence, a disciplined approach. And who signs the opinion?'] });
const auditStatements = statementsTemplate({
  id: 'U05.statements-on-two-auditors',
  conceptId: 'c4',
  difficulty: 'complex',
  about: 'internal audit and statutory audit',
  hints: ['Who appoints, who fixes the scope, to whom is the report made, and who answers for it?'],
  facts: [
    fact('The scope of a statutory audit is fixed by law, that of an internal audit by the board or the audit committee.', 'The scope of an internal audit is fixed by law, that of a statutory audit by the board or the audit committee.', 'The board cannot narrow the audit that protects the members.'),
    fact('The statutory auditor of a company cannot also be its internal auditor.', 'The statutory auditor of a company must also be its internal auditor.', 'Section 144 forbids it, as independence would be lost.'),
    fact('An employee of the company can be its internal auditor but not its statutory auditor.', 'An employee of the company can be its statutory auditor but not its internal auditor.', 'The opinion for the members has to come from outside.'),
    fact('The statutory auditor may use work of the internal auditors after judging it.', 'The statutory auditor must accept work of the internal auditors without judging it.', 'SA 610 names objectivity, skill and a disciplined approach as the points to judge.'),
    fact('Using internal audit work leaves the responsibility for the opinion where it was.', 'Using internal audit work divides the responsibility for the opinion between the two auditors.', 'The opinion is signed by the statutory auditor alone.'),
    fact('A cost accountant can be the internal auditor of a company.', 'A cost accountant is barred from being the internal auditor of a company.', 'Section 138 names chartered accountants, cost accountants and other professionals chosen by the board.'),
    fact('The internal auditor reports to the management and the audit committee, the statutory auditor to the members.', 'The internal auditor reports to the members, the statutory auditor to the head of accounts.', 'Each report goes to those for whom the work is done.'),
    fact('The need for an internal auditor is judged by figures of the preceding financial year.', 'The need for an internal auditor is judged by the figures planned for the next financial year.', 'Only figures of the past are known for certain.'),
  ],
});

export const auditTemplates = asTwoMarks(nature, natureTf, limits, must, four, roles, who, sides, use, auditStatements);
