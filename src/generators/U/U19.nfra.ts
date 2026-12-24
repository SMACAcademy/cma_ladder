/**
 * U19 templates, second part: the National Financial Reporting Authority. Make-up and tasks (c5), companies covered (c6),
 * investigation, penalty and appeal (c7). Section 132 of the Companies Act, 2013 and rule 3 of the National Financial
 * Reporting Authority Rules, 2018, as in force in December 2026. Amounts of rule 3 in ₹ crore, on 31 March of the year before.
 */
import type { McqQuestion } from '@/content/types';
import { RUPEES, rupees, val } from '../C/costing.shared';
import { asTwoMarks, classifyTemplate, computedTextTemplate, err, fact, factTemplate, figureTemplate, item, matchTemplate, scene, sceneTemplate, statementsTemplate, COMPANIES, type Fact, type Scene } from './U01.shared';

const LAKH = 1_00_000;
export const COVER = { capital: 500, turnover: 1000, loans: 500, foreignShare: 20, yearsAfter: 3 } as const;
export const FINES = { person: { least: 1, times: 5 }, firm: { least: 5, times: 10 } } as const;

export type Ground = 'capital' | 'turnover' | 'loans';
/** The grounds on which the auditor of an unlisted public company falls under the Authority. */
export const coveredBy = (capital: number, turnover: number, loans: number): Ground[] =>
  ([['capital', capital], ['turnover', turnover], ['loans', loans]] as const).filter(([k, v]) => v >= COVER[k]).map(([k]) => k);

// ---------------------------------------------------------------- c5

const BODY: Fact[] = [
  fact('The NFRA is set up by the Central Government under section 132 of the Companies Act, 2013.', 'The NFRA is set up by the chartered accountants under their own Act.', 'It started on 1 October 2018, so that auditors are not watched by their own profession alone.'),
  fact('The NFRA recommends accounting and auditing standards to the Central Government.', 'The NFRA writes the accounts of large companies.', 'Section 133 leaves it to the Central Government to prescribe the accounting standards.'),
  fact('The NFRA watches whether accounting and auditing standards are followed.', 'The NFRA fixes the fees that auditors may ask for.', 'Section 132(2) asks it to monitor and enforce the standards.'),
  fact('The chairperson of the NFRA is appointed by the Central Government.', 'The chairperson of the NFRA is elected by the audit firms.', 'The person needs expertise in accountancy, auditing, finance or law.'),
  fact('Besides the chairperson, the NFRA may have up to fifteen members.', 'Besides the chairperson, the NFRA may have up to fifty members.', 'They are full-time or part-time members.'),
  fact('Full-time members of the NFRA may have no tie with an audit firm while in office and for two years after.', 'Full-time members of the NFRA may lead an audit firm while they are in office.', 'A supervisor must be independent of those who are supervised.'),
  fact('The accounts of the NFRA are audited by the Comptroller and Auditor General.', 'The accounts of the NFRA are audited by a firm that it has investigated.', 'The annual report and the audit report are laid before Parliament.'),
  fact('The head office of the NFRA is in New Delhi.', 'The head office of the NFRA is in Mumbai.', 'It may meet at other places in India as well.'),
];
const bodyTrue = factTemplate({ id: 'U19.true-of-the-nfra', conceptId: 'c5', difficulty: 'easy', about: 'the National Financial Reporting Authority (NFRA)', facts: BODY, hints: ['It was made to watch auditors from outside their profession.'] });

const who = classifyTemplate({
  id: 'U19.who-does-this',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    nfra: { label: 'The NFRA', means: 'The NFRA recommends standards, watches their use, and investigates auditors of the companies it covers.' },
    centre: { label: 'The Central Government', means: 'The Central Government set up the NFRA, appoints its members and prescribes the standards.' },
    icai: { label: 'The Institute of Chartered Accountants of India', means: 'The Institute trains and admits chartered accountants and keeps the register of its members.' },
    cag: { label: 'The Comptroller and Auditor General', means: 'The Comptroller and Auditor General audits public bodies, the NFRA among them.' },
    court: { label: 'The Appellate Tribunal', means: 'The National Company Law Appellate Tribunal hears appeals against orders of the NFRA.' },
  },
  ask: 'Whose task is this under the Companies Act, 2013 or the law on chartered accountants?',
  hints: ['Who advises, who decides on standards, who trains, who audits, who hears appeals?'],
  items: [
    item('Watching the quality of the audits of listed companies', 'nfra', 'icai', 'Section 132(2) speaks of the quality of service of the profession.'),
    item('Recommending a change in an auditing standard', 'nfra', 'centre', 'It gives the advice. The decision lies elsewhere.'),
    item('Barring an audit firm from company audits after misconduct in the audit of a listed company', 'nfra', 'court', 'Section 132(4) gives this power.'),
    item('Prescribing the accounting standards for companies by notification', 'centre', 'nfra', 'Section 133 gives this power.'),
    item('Appointing the chairperson of the NFRA', 'centre', 'cag', 'Section 132(3) says so.'),
    item('Referring a case of an auditor to the NFRA in the public interest', 'centre', 'icai', 'The rules of 2018 allow such a reference.'),
    item('Holding the examinations for future chartered accountants', 'icai', 'nfra', 'This is a task under the Chartered Accountants Act, 1949.'),
    item('Keeping the register of chartered accountants', 'icai', 'centre', 'This is a task under the Chartered Accountants Act, 1949.'),
    item('Auditing the accounts of the NFRA', 'cag', 'icai', 'Section 132(14) says so.'),
    item('Hearing the appeal of a firm that the NFRA has fined', 'court', 'centre', 'Section 132(5) says so.'),
  ],
});

// ---------------------------------------------------------------- c6

const [CAP, TURN, LOANS] = ['Paid-up capital', 'Turnover of the year', 'Loans, debentures and deposits together'] as const;
const GROUND: Record<Ground, string> = { capital: 'Yes, because of its paid-up capital', turnover: 'Yes, because of its turnover', loans: 'Yes, because of its loans, debentures and deposits' };
const NO = 'No, all three figures are below the limits';
const LISTED = 'Yes, as its debentures are listed';
const covered = computedTextTemplate({
  id: 'U19.does-the-nfra-cover-it',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const kind = rng.pick(['none', 'none', 'capital', 'capital', 'turnover', 'turnover', 'loans', 'loans', 'listed'] as const);
    const capital = kind === 'capital' ? rng.pick([500, 520, 610, 750]) : rng.pick([120, 260, 340, 410, 480]);
    const turnover = kind === 'turnover' ? rng.pick([1000, 1050, 1300, 1800]) : rng.pick([510, 640, 720, 860, 940]);
    const loans = kind === 'loans' ? rng.pick([500, 530, 640, 800]) : rng.pick([90, 180, 320, 420, 490]);
    const listed = kind === 'listed';
    const correct = listed ? LISTED : kind === 'none' ? NO : GROUND[kind as Ground];
    const shown = { capital, turnover, loans };
    const why = listed
      ? 'Listed securities are enough, and debentures are securities. The three limits are for unlisted public companies.'
      : kind === 'none'
        ? `Capital is below ₹ ${COVER.capital} crore, turnover is below ₹ 1,000 crore, and loans, debentures and deposits are below ₹ ${COVER.loans} crore.`
        : `${kind === 'capital' ? 'Paid-up capital' : kind === 'turnover' ? 'Turnover' : 'The sum of loans, debentures and deposits'} of ₹ ${shown[kind as Ground].toLocaleString('en-IN')} crore reaches the limit of ₹ ${COVER[kind as Ground].toLocaleString('en-IN')} crore. One of the three is enough.`;
    const pool = [
      ...(['capital', 'turnover', 'loans'] as const).map((g) => err<string>(GROUND[g], g === 'turnover' ? 'Used the limit of ₹ 500 crore for turnover.' : 'Read a figure as larger than it is.', `The limit here is ₹ ${COVER[g].toLocaleString('en-IN')} crore, and the figure is ₹ ${shown[g].toLocaleString('en-IN')} crore.`)),
      err<string>(NO, listed ? 'Tested the three limits only.' : 'Asked for all three limits together, or missed the one that is reached.', why),
    ].filter((e) => e.value !== correct);
    const key = correct === NO ? GROUND.turnover : NO;
    const chosen = [pool.find((e) => e.value === key)!, ...rng.shuffle(pool.filter((e) => e.value !== key)).slice(0, 2)];
    return {
      text: `${rng.pick(COMPANIES)} Ltd. is a public company. ${listed ? 'Its shares are not listed, but its debentures are.' : 'None of its securities is listed anywhere.'} It is no bank, insurer or power company. Does the NFRA have power over its auditor for the year 2026-27 under rule 3 of the NFRA Rules, 2018?`,
      tables: [{ caption: 'Figures on 31 March 2026', head: ['Point', '₹ crore'], rows: [[CAP, capital.toLocaleString('en-IN')], [TURN, turnover.toLocaleString('en-IN')], [LOANS, loans.toLocaleString('en-IN')]] }],
      hints: ['Is anything listed? If not, compare each figure with its own limit.'],
      working: [{ title: 'Rule', text: 'Listed companies are covered. So are unlisted public companies with paid-up capital of ₹ 500 crore or more, turnover of ₹ 1,000 crore or more, or loans, debentures and deposits of ₹ 500 crore or more, on 31 March of the year before.' }, { title: 'This company', text: why }],
      explanation: why,
      correct,
      errors: chosen.map((e, i) => (i === 0 ? { ...e, key: true as const } : e)),
    };
  },
  check: (q) => {
    if (q.prompt.text.includes('but its debentures are')) return LISTED;
    const hit = coveredBy(val(q, CAP), val(q, TURN), val(q, LOANS));
    return hit.length === 0 ? NO : hit.length === 1 ? GROUND[hit[0] as Ground] : 'several';
  },
});

const [PI, PN, SI, SN] = ['Income, whole group', 'Net worth, whole group', 'Income, foreign subsidiary', 'Net worth, foreign subsidiary'] as const;
const F = { income: 'Yes, because of its income only', worth: 'Yes, because of its net worth only', both: 'Yes, because of income and of net worth', no: 'No, neither share is large enough' } as const;
const foreign = computedTextTemplate({
  id: 'U19.foreign-subsidiary',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const over = () => rng.pick([21, 22, 24, 26, 30]);
    const under = () => rng.pick([11, 14, 16, 18, 19, 20]);
    const kind = rng.pick(['income', 'worth', 'both', 'no'] as const);
    const [a, b] = [kind === 'income' || kind === 'both' ? over() : under(), kind === 'worth' || kind === 'both' ? over() : under()];
    const [gi, gn] = [rng.int(10, 40) * 100, rng.int(5, 30) * 100];
    const [si, sn] = [(gi * a) / 100, (gn * b) / 100];
    const correct = F[kind];
    const shares = `Income: ${si.toLocaleString('en-IN')} ÷ ${gi.toLocaleString('en-IN')} = ${a}%. Net worth: ${sn.toLocaleString('en-IN')} ÷ ${gn.toLocaleString('en-IN')} = ${b}%.`;
    const why = `${shares} The share has to exceed ${COVER.foreignShare}%, and one of the two is enough.`;
    const reasons: Record<keyof typeof F, string> = {
      income: 'Judged the two shares wrongly.', worth: 'Judged the two shares wrongly.', both: 'Took both shares for large enough.', no: 'Asked for both shares, or missed the one above the limit.',
    };
    const order = (['income', 'worth', 'both', 'no'] as const).filter((k) => k !== kind);
    return {
      text: `${rng.pick(COMPANIES)} Ltd. is listed in India and has a subsidiary that is incorporated abroad. Does the power of the NFRA extend to the auditor of this subsidiary under rule 3 of the NFRA Rules, 2018?`,
      tables: [{ caption: 'Consolidated accounts', head: ['Point', '₹ crore'], rows: [[PI, gi.toLocaleString('en-IN')], [SI, si.toLocaleString('en-IN')], [PN, gn.toLocaleString('en-IN')], [SN, sn.toLocaleString('en-IN')]] }],
      hints: ['Work out two shares. The limit is one fifth, and the share has to be more than that.'],
      working: [{ title: 'Shares', text: shares }, { title: 'Rule', text: `More than ${COVER.foreignShare}% of the consolidated income or of the consolidated net worth.` }],
      explanation: why,
      correct,
      errors: order.map((k, i) => ({ ...err<string>(F[k], reasons[k], why), ...(i === order.length - 1 ? { key: true as const } : {}) })),
    };
  },
  check: (q) => {
    const [i, w] = [val(q, SI) / val(q, PI) > 0.2, val(q, SN) / val(q, PN) > 0.2];
    return i && w ? F.both : i ? F.income : w ? F.worth : F.no;
  },
});

const REACH: Scene[] = [
  scene('An unlisted private company with a turnover of ₹ 1,400 crore asks whether its auditor falls under the NFRA. No one has referred it. It is no bank, insurer or power company. What is the answer?', 'No, as the limits are for public companies', 'Rule 3 speaks of unlisted public companies. A private company comes in only through another clause, for instance by a reference of the Central Government.', ['Yes, as its turnover is above ₹ 1,000 crore', 'Overlooked the kind of company.', 'The limit of turnover is for public companies.'], ['No, as the NFRA covers listed companies only', 'Made the rule too narrow.', 'Large unlisted public companies, banks and others are covered too.'], ['Yes, as every company falls under the NFRA', 'Made the rule too wide.', 'Rule 3 names classes of companies.']),
  scene('A listed company took all its securities off the stock exchange in 2025. It is now small. Is its auditor still covered in 2026?', 'Yes, for three years after it ceased to be listed', 'Rule 3 keeps the company under the Authority for three years after it leaves the class.', ['No, the power ends on the day of the change', 'Ended it too early.', 'Otherwise a company could escape an investigation by leaving the exchange.'], ['Yes, for ever, as it was listed once', 'Made it endless.', 'The rule names three years.'], ['No, as small companies are always free', 'Invented an exemption.', 'The three years run whatever its size.']),
  scene('Is the auditor of a small bank covered by the NFRA, if the bank is a banking company and none of its securities is listed?', 'Yes, as banking companies are covered at any size', 'Rule 3 names insurance companies, banking companies and companies that make or supply electricity without any limit.', ['No, as the limits of capital and turnover are not reached', 'Used the limits for the wrong class.', 'They are for other unlisted public companies.'], ['No, as the Reserve Bank watches over all banks', 'Took one supervisor for all.', 'The Reserve Bank supervises banks, and the NFRA their auditors.'], ['Yes, but only if a customer has complained', 'Added a condition.', 'No complaint is needed.']),
  scene('The Central Government worries about the audit of an unlisted private company in which thousands of savers lost money. How can the NFRA become competent?', 'By a reference of the Central Government in the public interest', 'Rule 3 allows a reference of any company or class of companies.', ['By a letter from the auditor of the company', 'Gave the power to the auditor.', 'The auditor cannot make the NFRA competent.'], ['By a vote of the savers in a meeting', 'Gave the power to the savers.', 'They may complain, but the reference comes from the government.'], ['In no way, as private companies are outside', 'Overlooked the reference.', 'The class can be widened in the public interest.']),
  scene('Whom does the NFRA punish for misconduct under section 132(4)?', 'Chartered accountants and their firms', 'The section speaks of members and firms registered under the Chartered Accountants Act, 1949.', ['The directors of the audited company', 'Took the directors for the auditors.', 'Other sections deal with directors.'], ['The banks that lent to the company', 'Took lenders for auditors.', 'They did not audit.'], ['The members who approved the accounts', 'Took the members for the auditors.', 'They are the ones to be protected.']),
  scene('An unlisted public company had loans of ₹ 300 crore, debentures of ₹ 150 crore and deposits of ₹ 70 crore on 31 March of the year before. Its other figures are small. Is it covered?', 'Yes, as the three together are ₹ 520 crore', 'The limit of ₹ 500 crore is for the sum of loans, debentures and deposits.', ['No, as none of the three reaches ₹ 500 crore', 'Tested them one by one.', 'They are added.'], ['No, as deposits are never counted', 'Left out the deposits.', 'Without them the sum would be ₹ 450 crore, but they count.'], ['Yes, as any debenture brings the company in', 'Made the rule too wide.', 'Listed debentures would do so. These are not listed.']),
  scene('Which date decides whether an unlisted public company reaches the limits of rule 3 for the year 2026-27?', '31 March 2026', 'The rule looks at 31 March of the year before.', ['31 March 2027', 'Took the end of the same year.', 'Then nobody would know during the year who is covered.'], ['1 October 2018', 'Took the date on which the NFRA was set up.', 'The figures change from year to year.'], ['The date of the audit report', 'Took the end of the audit.', 'The rule names a fixed date.']),
  scene('Two auditors: A audits a listed company, B a small unlisted private company. Both are accused of misconduct, and no one refers a case. Who deals with them?', 'The NFRA can take up A’s case. B’s goes to the Institute', 'The NFRA is competent for the classes in rule 3. For others the disciplinary bodies of the Institute stay competent.', ['The NFRA takes up both, as both are auditors', 'Made its reach too wide.', 'B’s client is in none of the classes.'], ['The Institute takes up both, as both are members', 'Overlooked section 132.', 'For A’s client the NFRA is competent.'], ['The Appellate Tribunal takes up both at once', 'Jumped to the appeal.', 'It hears appeals against orders.']),
  scene('An unlisted public company had a turnover of exactly ₹ 1,000 crore in the year before. Its capital and loans are small. Is its auditor under the NFRA?', 'Yes, as the limit itself is enough', 'Rule 3 speaks of a turnover of not less than ₹ 1,000 crore.', ['No, as the turnover has to be above the limit', 'Read “not less than” as “more than”.', 'Exactly ₹ 1,000 crore is not less.'], ['No, as two of the three limits have to be reached', 'Added a condition.', 'One of the three is enough.'], ['Yes, as each public company is covered', 'Made the rule too wide.', 'Small unlisted ones are not.']),
  scene('The bonds of an Indian company are listed in Singapore, and nothing of it is listed in India. Is its auditor under the NFRA?', 'Yes, as a listing outside India counts as well', 'Rule 3 speaks of securities listed on any stock exchange, in India or outside.', ['No, as only exchanges in India count', 'Drew the line at the border.', 'The rule names both.'], ['No, as bonds are not shares', 'Took securities for shares only.', 'Bonds are securities too.'], ['Yes, but only if its turnover is above ₹ 1,000 crore', 'Added a limit.', 'It is for companies without a listing.']),
  scene('A small unlisted private company runs a wind farm and sells the power to a state utility. Is its auditor under the NFRA?', 'Yes, as companies that generate power are covered', 'For the generation or supply of electricity, rule 3 has no limit of size and does not ask whether the company is public.', ['No, as the limits of capital and turnover are not reached', 'Used the limits for another class.', 'They are for unlisted public companies in other business.'], ['No, as private companies need a reference by the government', 'Overlooked the special classes.', 'Power companies are named by themselves.'], ['Yes, as its customer belongs to the state', 'Gave a wrong reason.', 'Its own business decides.']),
  scene('A listed Indian company has an associate abroad, which holds 26% of the group’s consolidated net worth. Its share of the income is 8%. Does the NFRA’s reach extend to it?', 'Yes, as one share above 20% is enough', 'Rule 3 names foreign subsidiaries and associates, and asks for more than 20% of consolidated income or net worth.', ['No, as an associate is no subsidiary', 'Dropped a word of the rule.', 'Associates are named as well.'], ['No, as both shares have to be above 20%', 'Read “or” as “and”.', 'Net worth alone is enough.'], ['Yes, as each foreign company of a group is covered', 'Overlooked the limit.', 'Small ones stay outside.']),
];
const reach = sceneTemplate({ id: 'U19.whom-the-nfra-covers', conceptId: 'c6', difficulty: 'medium', scenes: REACH, hints: ['Listed, large and public, a special kind of business, referred, or foreign: is one of these met?'] });

// ---------------------------------------------------------------- c7

const numbers = matchTemplate({
  id: 'U19.match-nfra-figures',
  conceptId: 'c7',
  difficulty: 'easy',
  intro: 'Match each point about section 132 with its figure.',
  heads: ['Point', 'Figure'],
  hints: ['A firm pays more than an individual, both at least and at most.'],
  pairs: [
    ['Lowest penalty for an individual', '₹ 1 lakh'],
    ['Highest penalty for an individual', '5 times the fees received'],
    ['Lowest penalty for a firm', '₹ 5 lakh'],
    ['Highest penalty for a firm', '10 times the fees received'],
    ['Shortest time of debarment', '6 months'],
    ['Longest time of debarment', '10 years'],
    ['Time without ties to an audit firm after leaving the NFRA', '2 years'],
  ],
});

const POWERS: Scene[] = [
  scene('The NFRA has started to investigate an auditor. The Institute of Chartered Accountants already has a case on the same misconduct. What happens to that case?', 'It may not be continued', 'Section 132(4) bars every other body from starting or continuing such proceedings.', ['It goes on, and the stricter result counts', 'Let two cases run side by side.', 'The section wants one case only.'], ['It goes on, and the NFRA has to wait', 'Turned the order round.', 'The NFRA has precedence.'], ['It goes to the police for a decision', 'Brought in another body.', 'The section names no police.']),
  scene('Must the NFRA wait for a complaint or a reference before it investigates?', 'No, it can also act on its own', 'Section 132(4) lets it start by itself, or on a reference of the Central Government.', ['Yes, for a complaint by a member', 'Added a condition.', 'No complaint is needed.'], ['Yes, for a reference by the Institute', 'Named the wrong body.', 'The section speaks of the Central Government.'], ['Yes, for an order of a civil court', 'Added a condition.', 'It has powers of a civil court itself.']),
  scene('In an investigation the NFRA wants to hear a former partner of an audit firm on oath. Can it do so?', 'Yes, it can summon persons like a civil court', 'It can also ask for books and papers and inspect them.', ['No, only the police can summon persons', 'Overlooked section 132(4)(b).', 'The powers of a civil court are given to the NFRA for this.'], ['No, as former partners are outside its reach', 'Drew the line too narrowly.', 'It can summon persons as witnesses.'], ['Yes, if the audit firm agrees', 'Asked the wrong side.', 'No consent is needed.']),
  scene('A firm wants to fight an order of the NFRA that bars it from audits. Where does it turn first?', 'To the National Company Law Appellate Tribunal', 'Section 132(5) gives an appeal to the Appellate Tribunal.', ['To the Institute of Chartered Accountants', 'Named a body that has no say here.', 'It cannot change an order of the NFRA.'], ['To the Comptroller and Auditor General', 'Named the auditor of the NFRA.', 'This office audits its accounts and hears no appeals.'], ['To the audit committee of the client', 'Named a body of the company.', 'It has no power over the NFRA.']),
  scene('What does an order of debarment mean for a chartered accountant today?', 'No audits or internal audits of companies, and no valuations', 'Since August 2019 the order names these works: audit, internal audit and valuation under section 247.', ['No membership of the Institute for life', 'Went too far.', 'The order is about certain work, for six months up to ten years.'], ['No tax returns for private clients', 'Named other work.', 'This is not among the works in the section.'], ['No audit for that one client only', 'Drew it too narrowly.', 'The order bars audits of any company.']),
  scene('Can the NFRA punish an auditor merely because the audited company failed?', 'No, professional or other misconduct has to be proved', 'A company can fail although it was audited with care. The question is what the auditor did.', ['Yes, as a failure proves a poor audit', 'Took the result for a proof.', 'Bad business is no misconduct of the auditor.'], ['Yes, as the members have lost their money', 'Went by the loss.', 'The loss does not show who is at fault.'], ['No, as the NFRA can only give advice', 'Overlooked its powers.', 'It can fine and debar.']),
  scene('The auditor of a listed company did not get confirmations from the banks and did not write down why. The accounts turned out right. What can the NFRA still say?', 'That the auditing standards were not followed', 'It watches how the audit was done. Good luck does not replace evidence.', ['Nothing, as the accounts turned out right', 'Looked at the result only.', 'The standards apply to the work.'], ['That the accounts have to be written again', 'Punished the company.', 'The accounts are right.'], ['That the banks have broken the law', 'Turned to the wrong party.', 'The auditor did not ask them.']),
  scene('Why was the NFRA created outside the accounting profession?', 'So that the public can trust an independent supervisor', 'After large company frauds, a profession that judges its own members was no longer seen as enough.', ['So that the profession has less work with exams', 'Named a side matter.', 'The Institute still holds its examinations.'], ['So that companies no longer need an auditor', 'Mixed supervisor and auditor.', 'The NFRA does not replace the audit.'], ['So that the government can set the audit fees', 'Invented a task.', 'The fee is fixed under section 142.']),
  scene('The NFRA has recommended a new auditing standard. An auditor wants to know whether it binds at once. What is right?', 'No, the Central Government has to prescribe it first', 'The NFRA advises. Under section 143(10) the standards are prescribed by the Central Government.', ['Yes, as the NFRA makes the law for auditors', 'Took advice for law.', 'A recommendation binds nobody yet.'], ['Yes, but only for the auditors of listed companies', 'Gave it half of a force.', 'It binds no one before it is prescribed.'], ['No, the members of each company have to vote on it', 'Asked the wrong side.', 'Members do not decide on standards.']),
  scene('Without any complaint, the NFRA wants to inspect how a large audit firm watches over the quality of its audits. Can it do so?', 'Yes, as it oversees the quality of audits', 'Section 132(2) gives it this task. An inspection looks at the system of the firm and at selected files.', ['No, as it needs a proof of misconduct first', 'Mixed inspection and investigation.', 'An inspection is there to find weak points early.'], ['No, as only the clients of the firm may do so', 'Gave the task to the clients.', 'Clients do not see the files of the auditor.'], ['Yes, but only if the firm has asked for it', 'Made it a favour.', 'The Act does not ask for consent.']),
  scene('A cost accountant is accused of misconduct in the cost audit of a listed company. Does section 132(4) let the NFRA punish this person?', 'No, it speaks of chartered accountants and their firms', 'The Institute of Cost Accountants of India deals with misconduct of its members.', ['Yes, as the company concerned is listed', 'Looked at the company only.', 'The section also names the profession.'], ['Yes, as a cost audit is a part of the statutory audit', 'Merged two audits.', 'They are separate, under sections 148 and 143.'], ['No, as misconduct in a cost audit is never punished', 'Went too far.', 'The Institute of the member can act.']),
  scene('How does the NFRA learn each year which companies in its field an auditor has audited?', 'From a return that the auditor files with it', 'The NFRA Rules ask each auditor in its field for a yearly return.', ['From the advertisements of the audit firms', 'Named a source that is not allowed.', 'Auditors may hardly advertise.'], ['From a letter of the Appellate Tribunal', 'Named the wrong body.', 'The tribunal hears appeals.'], ['From the members at the yearly meeting', 'Put the duty on the members.', 'The rules put it on the auditor.']),
];
const powers = sceneTemplate({ id: 'U19.powers-of-the-nfra', conceptId: 'c7', difficulty: 'medium', scenes: POWERS, hints: ['Section 132(4): start, ask, order. Section 132(5): appeal.'] });

const [PARTNER, FIRM] = ['Fees received by the partner', 'Fees received by the firm'] as const;
const penalty = figureTemplate({
  id: 'U19.highest-penalty',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = rng.int(3, 15) * LAKH;
    const f = rng.int(8, 45) * 2 * LAKH;
    if (f <= p + LAKH) return null;
    const [a, b] = [p * FINES.person.times, f * FINES.firm.times];
    const answer = a + b;
    const pool = [err(p * 10 + f * 10, 'Used ten times for both.', 'For an individual the highest is five times the fees.'), err(p * 5 + f * 5, 'Used five times for both.', 'For a firm the highest is ten times the fees.'), err(b, 'Left out the partner.', 'The order can hit both the firm and the individual.')];
    const errors = [err(p * 10 + f * 5, 'Exchanged the two limits.', 'Ten times is for firms, and five times for individuals.', true), ...rng.shuffle(pool).slice(0, 2)];
    if (new Set([answer, ...errors.map((e) => Number(e.value))]).size < 4) return null;
    return {
      text: `In the audit of a listed company, professional misconduct is proved against an audit firm and against one of its partners. What is the highest total penalty that the NFRA can impose under section 132(4)?`,
      tables: [{ caption: 'Fees for this audit', head: ['Point', '₹'], rows: [[PARTNER, rupees(p)], [FIRM, rupees(f)]] }],
      hints: ['The limits for a firm and for an individual differ.'],
      working: [
        { title: 'Partner', text: `${FINES.person.times} × ${rupees(p)} = ${rupees(a)}.` },
        { title: 'Firm', text: `${FINES.firm.times} × ${rupees(f)} = ${rupees(b)}.` },
        { title: 'Together', text: `${rupees(a)} + ${rupees(b)} = ${rupees(answer)}.` },
      ],
      explanation: `At most ${rupees(answer)}. The lowest would be ₹ 1,00,000 for the partner and ₹ 5,00,000 for the firm.`,
      answer,
      errors,
    };
  },
  check: (q: McqQuestion) => 5 * val(q, PARTNER) + 10 * val(q, FIRM),
});

const RULES: Fact[] = [
  fact('The NFRA can start an investigation on its own.', 'The NFRA can start an investigation only after a complaint.', 'It can also act on a reference of the Central Government.'),
  fact('Once the NFRA investigates, no other body may go on with the same case of misconduct.', 'Once the NFRA investigates, the Institute runs the same case beside it.', 'Section 132(4) wants one case only.'),
  fact('A firm can be fined up to ten times its fees.', 'A firm can be fined up to twice its fees.', 'The lowest fine for a firm is ₹ 5 lakh.'),
  fact('An individual can be fined up to five times the fees received.', 'An individual can be fined up to fifty times the fees received.', 'The lowest fine for an individual is ₹ 1 lakh.'),
  fact('A debarment lasts from six months up to ten years.', 'A debarment lasts from six weeks up to ten months.', 'It covers audits, internal audits and valuations under section 247.'),
  fact('An appeal against an order of the NFRA goes to the Appellate Tribunal.', 'An appeal against an order of the NFRA goes to the Registrar of Companies.', 'Section 132(5) names the tribunal.'),
  fact('Listed companies fall under the NFRA whatever their size.', 'Listed companies fall under the NFRA only with a capital of ₹ 500 crore.', 'The limits of capital, turnover and loans are for unlisted public companies.'),
  fact('A company stays under the NFRA for three years after it has ceased to be listed.', 'A company leaves the NFRA on the day on which it ceases to be listed.', 'Rule 3 keeps it in the class for this time.'),
];
const rules = statementsTemplate({ id: 'U19.statements-on-the-nfra', conceptId: 'c7', difficulty: 'complex', about: 'the National Financial Reporting Authority (NFRA)', facts: RULES, hints: ['Compare each figure with sections 132(4) and (5) and rule 3.'] });

export const nfraTemplates = asTwoMarks(bodyTrue, who, covered, foreign, reach, numbers, powers, penalty, rules);
