/** U13 templates, first half: what a secretarial audit looks at (c1), which companies need it (c2), who may do it (c3), appointment and term (c4). */
import {
  asTwoMarks, classifyTemplate, computedTextTemplate, err, fact, factTemplate, grab, item, scene, sceneTemplate,
  AS_IN_FORCE, CLIENTS, type Fact, type Scene,
} from './U08.shared';

/** Rule 9 of the rules on managerial personnel, in crore of rupees, and regulation 24A, as in December 2026. */
export const SECLIMIT = { capital: 50, turnover: 250, loans: 100 } as const;
export const TERM = { person: 5, firm: 10, pause: 5, from: 2025 } as const;

// ---------------------------------------------------------------- c1

const which = classifyTemplate({
  id: 'U13.which-rules',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    act: { label: 'The Companies Act and its rules', means: 'Meetings, directors, registers, returns and charges are matters of company law.' },
    sebi: { label: 'The regulations of SEBI', means: 'They protect investors: insider trading, takeovers, public issues, duties of listed companies.' },
    fema: { label: 'The law on foreign exchange', means: 'It covers investment from abroad, investment in other countries and loans from abroad.' },
    acc: { label: 'None, as it belongs to the audit of accounts', means: 'Values and entries in the accounts are examined by the auditor under section 143.' },
  },
  ask: 'A secretarial auditor plans the work. To which set of rules does this point belong in the first place?',
  hints: ['Is it about meetings, investors, money from abroad, or figures?'],
  items: [
    item('Was notice of the annual general meeting given to the members in time?', 'act', 'sebi', 'Notice of a general meeting is a rule of the Companies Act.'),
    item('Is the board made up as the law for an unlisted company asks, with the right number of directors?', 'act', 'sebi', 'The composition of the board of an unlisted company is a matter of company law.'),
    item('Was a charge on the factory registered with the Registrar?', 'act', 'fema', 'Charges are registered under the Companies Act.'),
    item('Did a director of a listed company deal in its shares while knowing of a secret merger plan?', 'sebi', 'act', 'Insider trading is governed by regulations of SEBI.'),
    item('Did a buyer of 30% of a listed company make an open offer to the other holders?', 'sebi', 'act', 'Takeovers of listed companies follow regulations of SEBI.'),
    item('Did the listed company give its quarterly results to the stock exchange in time?', 'sebi', 'acc', 'This duty of listed companies comes from regulations of SEBI.'),
    item('Was an investment by a parent company in Japan reported as the rules for money from abroad ask?', 'fema', 'sebi', 'Direct investment from abroad falls under the law on foreign exchange.'),
    item('Was a loan from a bank in London taken within the rules on borrowing from abroad?', 'fema', 'act', 'Commercial borrowing from abroad falls under the law on foreign exchange.'),
    item('Is the stock in the balance sheet shown at the right value?', 'acc', 'act', 'The value of stock is a question for the auditor of the accounts.'),
    item('Is depreciation on the machines worked out correctly?', 'acc', 'act', 'Depreciation is a question for the auditor of the accounts.'),
  ],
});

const SA: Fact[] = [
  fact('Secretarial audit asks whether a company has followed company law and other laws that apply to it.', 'Secretarial audit asks whether the letters of a company are free from errors in spelling.', 'It is an audit of compliance.'),
  fact('Reports of secretarial auditors are made in Form MR-3.', 'Reports of secretarial auditors are made in Form ADT-1.', 'Rule 9 names Form MR-3.'),
  fact('A secretarial audit is made by a company secretary in practice.', 'A secretarial audit is made by the company secretary whom the company employs.', 'Section 204 asks for a company secretary in practice, who is no employee.'),
  fact('Minutes and registers are examined in a secretarial audit.', 'Minutes and registers are kept away from a secretarial audit.', 'The company has to give all assistance for the audit of its secretarial records.'),
  fact('A secretarial audit stands beside the audit of the accounts.', 'A secretarial audit takes the place of the audit of the accounts.', 'Each of the two has an object of its own.'),
  fact('Secretarial audit reports are annexed to the report of the board.', 'Secretarial audit reports are locked away from the members.', 'Section 204(1) asks for the annexure, so the members can read the report.'),
];
const trueAudit = factTemplate({ id: 'U13.true-of-secretarial-audit', conceptId: 'c1', difficulty: 'easy', about: 'the secretarial audit under section 204', facts: SA, hints: ['Think of rules, and not of figures.'] });

// ---------------------------------------------------------------- c2

const need = classifyTemplate({
  id: 'U13.which-company-needs-it',
  conceptId: 'c2',
  difficulty: 'medium',
  cats: {
    listed: { label: 'Yes, as a listed company', means: 'Every listed company needs a secretarial audit, whatever its size.' },
    size: { label: 'Yes, as a public company of this size', means: 'A public company needs it from a certain paid-up capital or turnover on.' },
    loans: { label: 'Yes, but only because of its bank loans', means: 'The limit for loans from banks and public financial institutions holds for every company, also a private one.' },
    no: { label: 'No, as no ground applies', means: 'Below all limits section 204 does not ask for a secretarial audit.' },
  },
  ask: 'Limits as in December 2026: public company with paid-up capital of ₹ 50 crore or more, or turnover of ₹ 250 crore or more; every company that owes ₹ 100 crore or more to banks or public financial institutions. Does section 204 ask for a secretarial audit here?',
  hints: ['Listed, public or private?', 'The limit for bank loans holds for every company.'],
  items: [
    item('The equity shares are listed on a stock exchange. The paid-up capital is ₹ 7 crore, and there are no loans.', 'listed', 'no', 'A listing is enough.'),
    item('The equity shares were listed two years ago. The turnover is ₹ 90 crore.', 'listed', 'no', 'A listing is enough, and size plays no part.'),
    item('An unlisted public company has a paid-up capital of ₹ 50 crore, a turnover of ₹ 120 crore and no loans.', 'size', 'no', 'The limit for capital is reached at exactly ₹ 50 crore.'),
    item('An unlisted public company has a paid-up capital of ₹ 12 crore, a turnover of ₹ 310 crore and no loans.', 'size', 'no', 'The turnover is above ₹ 250 crore.'),
    item('A private company has a paid-up capital of ₹ 5 crore, a turnover of ₹ 190 crore and bank loans of ₹ 130 crore.', 'loans', 'no', 'The limit for bank loans holds for private companies too.'),
    item('An unlisted public company has a paid-up capital of ₹ 20 crore, a turnover of ₹ 180 crore and bank loans of ₹ 100 crore.', 'loans', 'no', 'Capital and turnover are below their limits, and the loans reach theirs.'),
    item('A private company has a paid-up capital of ₹ 80 crore, a turnover of ₹ 600 crore and no loans.', 'no', 'size', 'The limits for capital and turnover speak of public companies only.'),
    item('An unlisted public company has a paid-up capital of ₹ 30 crore, a turnover of ₹ 200 crore and bank loans of ₹ 60 crore.', 'no', 'size', 'Each figure is below its limit.'),
    item('A private company owes ₹ 140 crore to its own directors and nothing to banks. Its turnover is ₹ 70 crore.', 'no', 'loans', 'The limit counts loans from banks and public financial institutions, and not from directors.'),
  ],
});

const GROUND = {
  none: 'No, as it reaches no limit that applies to it',
  capital: 'Yes, but only because of the paid-up capital',
  turnover: 'Yes, but only because of the turnover',
  loans: 'Yes, but only because of the bank loans',
} as const;
type Ground = keyof typeof GROUND;
const groundOf = (isPublic: boolean, c: number, t: number, l: number): Ground =>
  isPublic && c >= SECLIMIT.capital ? 'capital' : isPublic && t >= SECLIMIT.turnover ? 'turnover' : l >= SECLIMIT.loans ? 'loans' : 'none';

const limit = computedTextTemplate({
  id: 'U13.which-ground-applies',
  conceptId: 'c2',
  difficulty: 'complex',
  build(rng) {
    const plan = rng.pick(['capital', 'turnover', 'loans', 'loansPrivate', 'big', 'big', 'none'] as const);
    const isPublic = plan !== 'loansPrivate' && plan !== 'big';
    const bigC = rng.pick([50, 58, 64, 75]);
    const bigT = rng.pick([250, 280, 330, 420]);
    const [lowC, lowT] = [rng.pick([18, 27, 36, 45]), rng.pick([110, 160, 205, 240])];
    const capital = plan === 'capital' || (plan === 'big' && rng.bool()) ? bigC : lowC;
    const turnover = plan === 'turnover' || (plan === 'big' && capital !== bigC) ? bigT : lowT;
    const loans = plan === 'loans' || plan === 'loansPrivate' ? rng.pick([100, 112, 126]) : rng.pick([48, 66, 82]);
    const directors = rng.pick([22, 30, 38]);
    const right = groundOf(isPublic, capital, turnover, loans);
    const kind = isPublic ? 'an unlisted public company' : 'a private company';
    const line: Record<Exclude<Ground, 'none'>, string> = {
      capital: isPublic ? `The paid-up capital of ₹ ${capital} crore ${capital >= SECLIMIT.capital ? 'reaches' : 'is below'} the limit of ₹ 50 crore.` : 'The limit for paid-up capital holds for public companies only.',
      turnover: isPublic ? `The turnover of ₹ ${turnover} crore ${turnover >= SECLIMIT.turnover ? 'reaches' : 'is below'} the limit of ₹ 250 crore.` : 'The limit for turnover holds for public companies only.',
      loans: `Bank loans of ₹ ${loans} crore ${loans >= SECLIMIT.loans ? 'reach' : 'are below'} the limit of ₹ 100 crore. Loans from directors do not count.`,
    };
    const word = { capital: 'paid-up capital', turnover: 'turnover', loans: 'bank loans' } as const;
    const trap: Ground = right !== 'none' ? 'none' : !isPublic ? (capital >= SECLIMIT.capital ? 'capital' : 'turnover') : 'loans';
    const wrong = (['none', 'capital', 'turnover', 'loans'] as const).filter((g) => g !== right);
    return {
      text: `${rng.pick(CLIENTS)} is ${kind}. Its latest audited accounts show: paid-up capital ₹ ${capital} crore, turnover ₹ ${turnover} crore, loans from banks ₹ ${loans} crore, loans from directors ₹ ${directors} crore. Does section 204 ask for a secretarial audit?`,
      conventions: ['Limits for unlisted companies: public company with paid-up capital of ₹ 50 crore or more, or turnover of ₹ 250 crore or more; every company that owes ₹ 100 crore or more to banks or public financial institutions.', AS_IN_FORCE],
      hints: ['Which limits hold for this kind of company?', 'Which loans count?'],
      working: [{ title: 'Paid-up capital', text: line.capital }, { title: 'Turnover', text: line.turnover }, { title: 'Bank loans', text: line.loans }],
      explanation: right === 'none' ? `${isPublic ? '' : 'The limits for capital and turnover hold for public companies only. '}${isPublic ? `${line.capital} ${line.turnover} ` : ''}${line.loans}` : line[right],
      correct: GROUND[right],
      errors: wrong.map((g) => (g === 'none'
        ? err(GROUND.none, 'Overlooked the limit that is reached.', right === 'none' ? '' : line[right], g === trap || undefined)
        : err(GROUND[g], `Took the ${word[g]} for a ground.`, line[g], g === trap || undefined))),
    };
  },
  check(q) {
    return GROUND[groundOf(/unlisted public/.test(q.prompt.text), grab(q, /paid-up capital ₹ ([\d,]+)/), grab(q, /turnover ₹ ([\d,]+)/), grab(q, /loans from banks ₹ ([\d,]+)/))];
  },
});

// ---------------------------------------------------------------- c3

const may = classifyTemplate({
  id: 'U13.may-this-person-audit',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    yes: { label: 'Yes, nothing stands against it', means: 'A peer-reviewed company secretary in practice without a tie can take the audit of a listed company.' },
    qual: { label: 'No, being no company secretary in practice', means: 'Section 204 asks for a company secretary in practice. Employees and other professionals do not fit.' },
    peer: { label: 'No, as the peer review is missing', means: 'For a listed company SEBI asks for a valid certificate of peer review.' },
    tie: { label: 'No, as a tie to the company is in the way', means: 'SEBI has laid down bars like those of section 141: offices, relatives, shares, debts, barred services.' },
  },
  ask: 'Company X is listed. The law is taken as in December 2026. Can this person be appointed as its secretarial auditor?',
  hints: ['Qualification first, then peer review, then ties.'],
  items: [
    item('A company secretary in practice with a valid certificate of peer review, who has never dealt with Company X.', 'yes', 'peer', 'All conditions are met.'),
    item('A partner of a peer-reviewed firm of company secretaries, all in practice and without ties to Company X.', 'yes', 'tie', 'All conditions are met.'),
    item('The company secretary whom Company X employs.', 'qual', 'tie', 'An employee is no company secretary in practice.'),
    item('A chartered accountant in practice who knows company law well.', 'qual', 'yes', 'Another profession does not give this qualification.'),
    item('A lawyer who has written a book on meetings.', 'qual', 'yes', 'Knowledge does not replace the qualification.'),
    item('A company secretary in practice without ties, who has not yet applied for a peer review.', 'peer', 'yes', 'Without a valid certificate of peer review this person cannot audit a listed company.'),
    item('A company secretary in practice without ties, whose certificate of peer review ran out last year and was not renewed.', 'peer', 'yes', 'The certificate has to be valid.'),
    item('A peer-reviewed company secretary in practice, whose spouse is a director of Company X.', 'tie', 'yes', 'A relative who is a director is a bar.'),
    item('A peer-reviewed company secretary in practice, who owes Company X ₹ 9 lakh.', 'tie', 'yes', 'A debt above ₹ 5 lakh is a bar.'),
    item('A peer-reviewed company secretary in practice, who is the internal auditor of Company X.', 'tie', 'yes', 'Internal audit is one of the services that a secretarial auditor may not give.'),
  ],
});

const BAR: Scene[] = [
  scene('Ritu is a peer-reviewed company secretary in practice and already secretarial auditor of 15 companies. A listed company offers its audit in addition. What do the bars laid down by SEBI say?', 'Not possible, as the ceiling is reached', 'A person who is secretarial auditor of 15 or more companies at the date of the appointment cannot be appointed by a listed company.', ['Possible, as the ceiling is 20 companies', 'Took the ceiling for auditors of accounts.', 'For secretarial auditors of listed companies the figure is 15.'], ['Possible, as a peer review lifts the ceiling', 'Gave the peer review an effect it does not have.', 'Both conditions have to be met.'], ['Not possible, as one company is the limit', 'Reached the right end by a wrong road.', 'Several audits are allowed, within the ceiling.']),
  scene('A practising company secretary keeps the statutory registers of a listed company against a fee. The board now proposes the same person as secretarial auditor. What is right?', 'It is barred, as record keeping is an excluded service', 'Outsourced record keeping and compliance management are among the services that the secretarial auditor may not give.', ['It is allowed, as nobody knows the registers better', 'Overlooked that the auditor would audit work of the same person.', 'Independence goes before convenience.'], ['It is allowed, if the board approves the double role', 'Let the board waive the bar.', 'Excluded services cannot be approved.'], ['It is barred, as a secretarial auditor may give no service at all', 'Reached the right end by a wrong road.', 'Other services are possible with the approval of the board.']),
  scene('The brother of a practising company secretary holds shares of a listed company with a face value of ₹ 70,000. Is the secretary barred from its secretarial audit for this reason?', 'No, as the bar begins above a face value of ₹ 1 lakh', 'Under the bars laid down by SEBI, a holding counts if its face value exceeds ₹ 1 lakh.', ['Yes, as relatives may hold no share at all', 'Overlooked the limit.', 'The bar begins above ₹ 1 lakh of face value.'], ['Yes, as the market value counts and may be higher', 'Took the wrong value.', 'The rule speaks of the face value.'], ['No, as holdings of relatives never count', 'Reached the right end by a wrong road.', 'Above ₹ 1 lakh of face value they do.']),
  scene('In June the secretarial auditor of a listed company takes a loan of ₹ 8 lakh from the company. What happens to the office?', 'It falls vacant, and the board fills the vacancy', 'A debt above ₹ 5 lakh is a bar. A bar that arises after the appointment ends the office, and this counts as a casual vacancy.', ['It goes on, as the bars count at the start only', 'Limited the bars to the day of the appointment.', 'The regulations cover later bars as well.'], ['It goes on, if the loan is paid back in five years', 'Invented a cure.', 'The office has to be vacated.'], ['It falls vacant, and the stock exchange fills it', 'Named the wrong body.', 'The board fills a casual vacancy.']),
  scene('A practising company secretary signed false certificates and was convicted by a court of an offence that involves fraud, seven years ago. Can a listed company appoint this person as secretarial auditor?', 'No, as ten years have not passed since the conviction', 'A conviction for an offence involving fraud bars the person for ten years.', ['Yes, as five years are enough', 'Took the time between two terms.', 'After such a conviction ten years have to pass.'], ['Yes, as the offence concerned other companies', 'Limited the bar to one company.', 'It holds for every listed company.'], ['No, as such a conviction bars for life', 'Reached the right end by a wrong road.', 'The bar ends after ten years.']),
  scene('An unlisted public company with bank loans of ₹ 200 crore wants a practising company secretary without a peer review. The company is no subsidiary of a listed one. Does section 204 stand against this?', 'No, as the section asks for a secretary in practice only', 'The peer review is a condition of the SEBI regulations for listed companies and their material unlisted subsidiaries. The Act speaks of a company secretary in practice.', ['Yes, as section 204 names the peer review', 'Read a SEBI rule into the Act.', 'Section 204 has no such words.'], ['Yes, as loans of ₹ 200 crore make it a listed company', 'Mixed up loans and listing.', 'A company is listed if its securities are traded on an exchange.'], ['No, as an unlisted company needs no secretarial audit', 'Reached the right end by a wrong road.', 'With these bank loans it needs one.']),
  scene('A firm has four partners: three peer-reviewed company secretaries in practice and one chartered accountant. It is appointed as secretarial auditor of a listed company. Who may sign the report?', 'Only one of the three company secretaries', 'In a firm, only partners who are peer-reviewed company secretaries act and sign.', ['Any of the four, as all are partners', 'Counted all partners alike.', 'The signature is tied to the qualification.'], ['Only the chartered accountant, being used to audits', 'Turned the rule round.', 'This partner lacks the qualification needed here.'], ['Nobody, as mixed firms cannot be appointed', 'Went too far.', 'A majority of qualified partners is enough for the appointment.']),
  scene('The finance head of a listed company is the daughter of a peer-reviewed company secretary in practice. The finance head is a key managerial person. May the parent become secretarial auditor of the company?', 'No, as a relative is a key managerial person', 'A person whose relative is a director or key managerial person of the listed company is barred.', ['Yes, as parent and child live in two houses', 'Looked at the household.', 'The relationship counts, and not the address.'], ['Yes, if the daughter stays away from the audit', 'Invented a cure.', 'The bar has no such exception.'], ['No, as the parent of any employee is barred', 'Reached the right end by a wrong road.', 'The bar names directors and key managerial persons.']),
  scene('The spouse of a peer-reviewed company secretary in practice has given a listed company a guarantee of ₹ 3 lakh for the debt of a dealer. May the secretary become its secretarial auditor?', 'No, as the guarantee is above ₹ 1 lakh', 'A guarantee for what a third person owes the company is a bar above ₹ 1 lakh, also if a relative gave it.', ['Yes, as the limit for a guarantee is ₹ 5 lakh', 'Took the limit for debts.', 'For guarantees it is ₹ 1 lakh.'], ['Yes, as the spouse is not the auditor', 'Left out the relative.', 'Guarantees of relatives count as well.'], ['No, as each promise to the company is a bar', 'Reached the right end by a wrong road.', 'Up to ₹ 1 lakh it is no bar.']),
  scene('A peer-reviewed company secretary in practice personally holds shares of a listed company with a face value of ₹ 20,000. Do the bars laid down by SEBI stand in the way of the secretarial audit?', 'No, as ₹ 1 lakh of face value is the limit here', 'SEBI has set one limit for the person, the relatives and the partners. Section 141 is stricter: the auditor of the accounts may hold no share at all.', ['Yes, as an auditor may hold no share at all', 'Used the rule for the auditor of the accounts.', 'The bar laid down by SEBI begins above ₹ 1 lakh.'], ['Yes, as the limit is for relatives only', 'Took over the structure of section 141.', 'Here the limit covers the person as well.'], ['No, as shares are never a bar for a secretary', 'Reached the right end by a wrong road.', 'Above ₹ 1 lakh of face value they are.']),
  scene('Five company secretaries want to offer secretarial audits to listed companies. They think of a private limited company or of an LLP. Which of the two can be appointed?', 'The LLP only, as other bodies corporate are barred', 'The first bar on the list covers every body corporate, unless it is a limited liability partnership.', ['Both, as five secretaries stand behind each', 'Looked at the people only.', 'The legal form counts.'], ['The private company only, as it is more solid', 'Turned the rule round.', 'The company is the form that is barred.'], ['Neither, as only individuals can be appointed', 'Left out firms.', 'Firms can serve, even for two terms.']),
  scene('The secretarial auditor of a listed company starts to give investment advice to its subsidiary, and not to the listed company itself. How is this judged?', 'It is a bar, as services to a subsidiary count too', 'The excluded services must not be given to the listed company, its holding company or its subsidiary.', ['It is allowed, as the subsidiary is another company', 'Looked at the audited company only.', 'The list covers the subsidiary as well.'], ['It is allowed, as advice is no audit', 'Overlooked the list.', 'Investment advice is an excluded service.'], ['It is a bar only if the subsidiary is listed', 'Added a condition.', 'Every subsidiary counts.']),
];
const bars = sceneTemplate({ id: 'U13.bars-at-work', conceptId: 'c3', difficulty: 'complex', scenes: BAR, conventions: [AS_IN_FORCE], hints: ['Many bars repeat section 141, but some figures differ.'] });

// ---------------------------------------------------------------- c4

const who = classifyTemplate({
  id: 'U13.who-acts',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    board: { label: 'The board of directors', means: 'It appoints in unlisted companies, recommends in listed ones, and explains remarks in its report.' },
    members: { label: 'The members in general meeting', means: 'In a listed company they approve the appointment and the removal.' },
    csp: { label: 'The secretarial auditor', means: 'This is the company secretary in practice who examines and reports in Form MR-3.' },
    ex: { label: 'The stock exchange', means: 'It receives the yearly report on compliance of a listed company.' },
  },
  ask: 'Who does this, under section 204 and the SEBI regulations as in December 2026?',
  hints: ['Is the company listed or not?', 'Who acts, and who receives?'],
  items: [
    item('Appoints the secretarial auditor of an unlisted company by a resolution.', 'board', 'members', 'For this appointment the rules ask for a resolution at a meeting of the board.'),
    item('Recommends the secretarial auditor of a listed company for the appointment.', 'board', 'csp', 'The recommendation comes from the board, and the members approve.'),
    item('Explains in full each remark of the secretarial auditor, in the yearly report to the members.', 'board', 'csp', 'Section 204(3) places this duty on the board.'),
    item('Fills a casual vacancy in the office of the secretarial auditor of a listed company.', 'board', 'members', 'The board does so within three months.'),
    item('Approves the appointment of the secretarial auditor of a listed company at the annual general meeting.', 'members', 'board', 'Since 1 April 2025 the shareholders approve it.'),
    item('Approves the removal of the secretarial auditor of a listed company before the end of the term.', 'members', 'ex', 'The removal needs the approval of the shareholders.'),
    item('Examines minutes, registers and returns, and signs Form MR-3.', 'csp', 'board', 'The report is given by the company secretary in practice.'),
    item('Reports a large fraud by an employee that came to light in the secretarial audit.', 'csp', 'ex', 'Section 143(14) extends the duty to report frauds to this person.'),
    item('Receives the yearly secretarial compliance report of a listed company within 60 days of the year end.', 'ex', 'members', 'The compliance report is given to the stock exchanges.'),
  ],
});

const long = computedTextTemplate({
  id: 'U13.how-long-in-office',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const firm = rng.bool();
    const first = rng.pick([2025, 2026] as const);
    const since = firm ? rng.pick([2018, 2022, 2023]) : first === 2025 ? 2022 : rng.pick([2022, 2023]);
    const span = firm ? TERM.firm : TERM.person;
    const back = rng.bool(0.4);
    const end = first + span;
    const answer = back ? end + TERM.pause : end;
    const say = (y: number) => `At the annual general meeting of ${y}`;
    const name = firm ? 'a firm of peer-reviewed company secretaries' : 'a peer-reviewed company secretary working alone';
    const terms = firm ? 'A firm may serve two terms of five years' : 'An individual may serve one term of five years';
    const other = first + (firm ? TERM.person : TERM.firm);
    return {
      text: `${rng.pick(CLIENTS)} Ltd. is a listed company. Its secretarial audit has been done since ${since} by ${name}. The members approved the appointment under the new rules at the annual general meeting of ${first}. ${back ? 'The longest service that is allowed is used up. When can the same auditor be appointed again at the earliest?' : 'When does the service end at the latest?'}`,
      conventions: ['The annual general meeting is held every year. Service before 31 March 2025 is not counted for the limit.', AS_IN_FORCE],
      hints: ['Individual or firm?', back ? 'A break of five years follows.' : 'Do the years before 2025 count?'],
      working: [{ title: 'Longest service', text: `${terms}: ${first} + ${span} = ${end}` }, ...(back ? [{ title: 'Break', text: `${end} + 5 = ${end + 5}` }] : [])],
      explanation: `${terms}, counted from ${first}. That ends in ${end}.${back ? ` After a break of five years a new appointment is possible in ${end + 5}.` : ''}`,
      correct: say(answer),
      errors: back
        ? [err(say(end), 'Left out the break.', 'Five years have to pass after the longest service.', true), firm ? err(say(end + 10), 'Took a break of ten years.', 'The break lasts five years.') : err(say(other + TERM.pause), 'Gave the individual two terms.', `${terms}.`), err(say(end + 3), 'Took a break of three years.', 'The break lasts five years.')]
        : [err(say(other), firm ? 'Gave the firm one term.' : 'Gave the individual two terms.', `${terms}.`, true), err(say(since + span), 'Counted the years before the new rules.', 'Service before 31 March 2025 is not counted.'), firm ? err(say(end + 5), 'Added a third term.', `${terms}.`) : err(say(end - 2), 'Took a term of three years.', `${terms}.`)],
    };
  },
  check(q) {
    const t = q.prompt.text;
    const end = grab(q, /general meeting of (\d{4})\./) + (/by a firm of/.test(t) ? TERM.firm : TERM.person);
    return `At the annual general meeting of ${/appointed again/.test(t) ? end + TERM.pause : end}`;
  },
});

export const whoTemplates = asTwoMarks(which, trueAudit, need, limit, may, bars, who, long);
