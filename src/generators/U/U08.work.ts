/** U08 templates, second half: business and barred services (c4), the ceiling on audits (c5), job elsewhere and conviction (c6), and bars that arise later (c7). */
import {
  asTwoMarks, classifyTemplate, computedTextTemplate, COUNT, day, err, fact, figureTemplate, grab, item, pickTemplate, plusDays, plusMonths, plusYears, say, scene, sceneTemplate, statementsTemplate,
  AS_IN_FORCE, CLIENTS, DAY_ONE, LIMITS, PEOPLE, type Fact, type Scene,
} from './U08.shared';

// ---------------------------------------------------------------- c4

const services = pickTemplate({
  id: 'U08.barred-or-allowed-service',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    barred: { label: 'A service that section 144 bars', means: 'Section 144 names it.', chosen: 'Chose a service that section 144 bars.' },
    allowed: { label: 'A service that may be approved', means: 'Section 144 does not name it.', chosen: 'Chose a service that is not on the list of section 144.' },
  },
  asks: {
    barred: 'Which of these services may the auditor NOT give to the company under section 144, even if the board approves?',
    allowed: 'Which of these services may the auditor give, if the audit committee or the board approves it?',
  },
  hints: ['Would the auditor later have to judge this work, or act for the management?'],
  items: [
    item('Keeping the ledgers of the company', 'barred', 'allowed', 'Accounting and book keeping are barred, as the auditor would check work of the same office.'),
    item('Acting as the company’s internal auditor', 'barred', 'allowed', 'Internal audit is on the list of barred services.'),
    item('Setting up a new computer system for its accounts', 'barred', 'allowed', 'Design and implementation of a financial information system are barred.'),
    item('Working out its pension obligation as actuary', 'barred', 'allowed', 'Actuarial services are barred.'),
    item('Advising it which shares to buy with spare cash', 'barred', 'allowed', 'Investment advisory services are barred.'),
    item('Finding buyers for its new debentures as a banker', 'barred', 'allowed', 'Investment banking services are barred.'),
    item('Running its payment and collection desk for a fee', 'barred', 'allowed', 'Outsourced financial services are barred.'),
    item('Taking over the management of a branch for a year', 'barred', 'allowed', 'Management services are barred.'),
    item('Reviewing its quarterly results as auditor', 'allowed', 'barred', 'A review is work of an auditor, and section 144 does not name it.'),
    item('Certifying its figures for a bank loan', 'allowed', 'barred', 'A certificate on facts is work of an auditor, and section 144 does not name it.'),
    item('Making the tax audit of the same year', 'allowed', 'barred', 'A tax audit is an audit under another law, and section 144 does not name it.'),
    item('Appearing for it before the income-tax officer', 'allowed', 'barred', 'Section 144 does not name representation in tax matters.'),
    item('Reporting on past profits for its prospectus', 'allowed', 'barred', 'Company law itself expects such a report from the auditor.'),
  ],
});

const business = classifyTemplate({
  id: 'U08.which-business-tie',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    tie: { label: 'A business relationship that bars the auditor', means: 'A deal for a commercial purpose bars the auditor, unless the rules except it.' },
    customer: { label: 'Allowed: an ordinary purchase by the auditor', means: 'The rules except a purchase made as a customer, in the company’s usual business and at the usual price.' },
    professional: { label: 'Allowed: professional work open to an auditor', means: 'The rules except professional services that an auditor is permitted to give.' },
    barred: { label: 'Barred as a service named in section 144', means: 'Section 144 names services such as book keeping, internal audit and management.' },
  },
  ask: 'How does the law on auditors see this dealing between a company and its auditor?',
  hints: ['Is the auditor a customer, a business partner or a professional?', 'For professional work, is it on the list of section 144?'],
  items: [
    item('The auditor and the company together run a warehouse and share its profit.', 'tie', 'professional', 'It is a joint business for gain.'),
    item('The auditor lets a building to the company, which uses it as a sales office.', 'tie', 'customer', 'Here the auditor is the supplier. The exception helps the auditor as a customer.'),
    item('The auditor’s firm sells the company’s machines on commission to other clients.', 'tie', 'professional', 'Selling on commission is a commercial deal and no professional service of an auditor.'),
    item('The company, a chain of hotels, gives the auditor a room at one third of the usual price for a private holiday.', 'tie', 'customer', 'The exception needs the usual price. A favour is no ordinary purchase.'),
    item('The auditor of an airline buys tickets at the price that everybody pays.', 'customer', 'tie', 'It is a purchase in the usual business of the company at the usual price.'),
    item('The auditor of a telephone company has a mobile connection of this company on normal terms.', 'customer', 'tie', 'The auditor is one customer among many.'),
    item('The auditor of a hospital company is treated there and pays the normal bill.', 'customer', 'tie', 'Hospitals are among the examples in the rule.'),
    item('The auditor makes the tax audit of the company, with the approval of the audit committee.', 'professional', 'barred', 'A tax audit is professional work, and section 144 does not name it.'),
    item('The board approves that the auditor certifies the use of a government grant.', 'professional', 'barred', 'A certificate is professional work that is open to an auditor.'),
    item('The auditor’s office writes up the books of the company every month.', 'barred', 'professional', 'Book keeping is named in section 144.'),
    item('The auditor’s office designs the new accounting software of the company.', 'barred', 'professional', 'The design of a financial information system is named in section 144.'),
    item('The auditor’s office acts as the internal auditor of the company’s subsidiary.', 'barred', 'professional', 'Internal audit is named, and the bar reaches the subsidiary too.'),
  ],
  conventions: [AS_IN_FORCE],
});

const INDIRECT: Scene[] = [
  scene('Firm A audits Manjira Motors Ltd. The spouse of its senior partner owns a consultancy that keeps the books of Manjira Motors Ltd. The firm says, “We do not keep them ourselves.” What is right?', 'The firm gives a barred service indirectly', 'For an individual or a firm, services through relatives, partners and entities under their influence count as given by the auditor.', ['The firm gives no service, as the consultancy has another owner', 'Looked only at the name on the invoice.', 'The section covers services given “directly or indirectly”.'], ['The service is allowed, if the board approves it', 'Took approval for a cure.', 'A service named in section 144 cannot be approved.'], ['The service is allowed, as book keeping is not on the list', 'Did not know the list.', 'Accounting and book keeping stand at its head.']),
  scene('The audit committee of Sharavathi Power Ltd. approves that the statutory auditor also acts as its internal auditor. All members vote for it. What is the effect?', 'The approval is of no use, as the service is barred', 'The committee can approve other services. It cannot approve what section 144 forbids.', ['The auditor may do both, as the committee is unanimous', 'Let a vote stand above the Act.', 'No majority can allow a barred service.'], ['The auditor may do both, if two partners share the work', 'Divided the work inside the firm.', 'The firm as a whole is the auditor.'], ['The auditor may do both, if the internal audit is free of charge', 'Went by the fee.', 'What matters is the service, not its price.']),
  scene('Firm B audits a holding company. The holding company’s subsidiary, audited by someone else, asks Firm B for actuarial services. May Firm B accept and remain auditor?', 'No, as the bar covers services to a subsidiary', 'Section 144 forbids the listed services to the company, its holding company and its subsidiary.', ['Yes, as another auditor looks after the subsidiary', 'Looked at each company alone.', 'The section extends the bar to the holding and the subsidiary company.'], ['Yes, as actuarial services need no judgement', 'Did not know the list.', 'Actuarial services are named.'], ['No, as an auditor may give no other service to anybody', 'Reached the right end by a wrong road.', 'Services outside the list are open, and other clients are free.']),
  scene('In Hemavati Cables Ltd., which has no audit committee, the auditor is asked for a certificate on export sales. Who has to approve this other service?', 'The board of directors', 'Other services need the approval of the board or of the audit committee, as the case may be. Without a committee, it is the board.', ['The Registrar of Companies', 'Named an authority that has no part in it.', 'The Act leaves the approval to the company.'], ['Nobody, as it is not on the list', 'Took “not barred” for “free”.', 'Services that are not barred still need approval.'], ['The members at the annual meeting', 'Named the body that appoints the auditor.', 'Section 144 speaks of the board or the audit committee.']),
  scene('A partner of the audit firm has significant influence over a software house. The software house sets up the accounting system of the audited company. The other partners did not know of it. What follows?', 'The firm is giving a barred service, known or not', 'Services through an entity in which a partner has significant influence count as services of the firm.', ['Nothing, since the other partners did not know of it', 'Made the bar depend on knowledge.', 'The section looks at the facts. A firm has to find out.'], ['Nothing, since the software house is a separate business', 'Looked at the form only.', 'Significant influence of a partner is enough.'], ['Only the partner concerned is barred, and the firm goes on', 'Divided the firm.', 'The bar falls on the auditor, which is the firm.']),
  scene('An auditor has given tax advice to a company for years. Now the company wants the auditor to decide which of its loans to repay, and to give the orders to the bank. Why is this different?', 'It is a management service, and section 144 bars it', 'Whoever decides for the company cannot give an independent opinion on the results.', ['It is not different, as both are advice about money', 'Overlooked who decides.', 'Advice leaves the decision to the company. Here the auditor would decide.'], ['It needs a higher fee, but is otherwise the same', 'Went by the fee.', 'The kind of service has changed, not its price.'], ['It is a bank service, and only a bank may give it', 'Misread the case.', 'The decision on loans belongs to the management of the company.']),
  scene('Firm C is offered the audit of Tungabhadra Tiles Ltd. from next year. At present it runs the company’s payroll and books. What should it do if it wants the audit?', 'End these services before it is appointed', 'A person who renders a service named in section 144 is not eligible for appointment.', ['Go on with both, and mention it in the audit report', 'Took disclosure for a cure.', 'The bar cannot be removed by telling the members.'], ['Go on with both, but put different staff on each', 'Relied on a wall inside the firm.', 'The firm as a whole gives both services.'], ['Accept the audit, and end the services within five years', 'Took the time of the rotation rules.', 'The Act asks for eligibility at the appointment.']),
  scene('Why does the law not simply trust the auditor to be careful when auditing books that the auditor’s own office has written?', 'Nobody judges their own work with a free mind', 'It is the threat of self-review. The members, too, could not trust such an opinion.', ['Book keeping is too simple for an auditor', 'Went by the difficulty of the work.', 'The reason lies in independence, not in skill.'], ['The company would have to pay two fees', 'Looked at the cost.', 'A company pays two fees also when two offices do the work.'], ['The audit would take too long in such a case', 'Looked at the time.', 'It would even go faster. But its result would be worth less.']),
  scene('Firm E audits Company X. A sister company with the same parent, audited by somebody else, asks Firm E to keep its books. Does section 144 name this case?', 'No, but the firm still has to weigh its independence', 'Section 144 names the company, its holding company and its subsidiary. A sister company is not on this list, but the rules of the profession on independence remain.', ['Yes, as every company of the group is named', 'Widened the list.', 'The section names three kinds of company only.'], ['Yes, as bookkeeping is barred for each client', 'Turned the section into a general ban.', 'For companies that a firm does not audit it can keep books.'], ['No, so there is nothing for the firm to think about', 'Stopped too early.', 'The rules of the profession on independence still apply.']),
  scene('The auditor is asked to plan a system that steers the cooling of the client’s furnaces. It delivers no figure to the accounts. How does section 144 see it?', 'It is not on the list, but it needs an approval', 'The list names financial information systems. Any other service may be given if the board or the audit committee approves it.', ['It is barred, as every information system is', 'Left out the word “financial”.', 'The section bars the design of financial information systems.'], ['It is free, as the list names accounting work only', 'Forgot the approval.', 'Each other service has to be approved.'], ['It is barred, as an auditor may do nothing but audits', 'Went too far.', 'Other services are possible with an approval.']),
  scene('A company wants to hand its whole payment of suppliers to its auditor: checking bills, paying them, writing the entries. The auditor calls it “help with paper”. What is it?', 'An outsourced financial service, which is barred', 'Section 144 names outsourced financial services and also bookkeeping. The auditor would later examine work of the same office.', ['Help that is allowed, if the fee is small', 'Looked at the fee.', 'The kind of service decides.'], ['Help that is allowed, if the board approves it', 'Let an approval lift the bar.', 'Services on the list cannot be approved.'], ['A part of the audit, so it needs no approval', 'Mixed up doing and examining.', 'An auditor examines payments, and does not make them.']),
  scene('Firm G audits a company. Another entity uses the same international brand as Firm G and offers investment banking to this company. Firm G says, “That is not us.” What does section 144 say?', 'The service counts as given by Firm G indirectly', 'For a firm, services through an entity whose name or brand the firm uses are covered as well.', ['The service is allowed, as the owners are different', 'Looked at ownership only.', 'A common brand is enough.'], ['The service is allowed, as banking is not on the list', 'Overlooked an item of the list.', 'Investment banking is named in section 144.'], ['The service is barred only if Firm G gets a share', 'Added a condition.', 'The section does not ask who earns the fee.']),
];
const indirect = sceneTemplate({ id: 'U08.services-by-another-door', conceptId: 'c4', difficulty: 'complex', scenes: INDIRECT, hints: ['Is the service on the list of section 144?', 'Who gives it in the end, and to which company of the group?'] });

// ---------------------------------------------------------------- c5

const CEILING = [`A person may hold at most ${LIMITS.audits} company audits that count towards the ceiling.`, 'All companies named have filed their accounts and annual returns on time.', AS_IN_FORCE];

const counts = pickTemplate({
  id: 'U08.which-company-counts',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    counts: { label: 'A company that counts', means: 'It counts towards the ceiling.', chosen: 'Chose a company that counts towards the ceiling.' },
    not: { label: 'A company that does not count', means: 'It is left out of the ceiling.', chosen: 'Chose a company that is left out of the ceiling.' },
  },
  asks: {
    counts: 'A chartered accountant wants to know how many more company audits are possible. Which of these companies counts towards the ceiling of section 141(3)(g)?',
    not: 'A chartered accountant wants to know how many more company audits are possible. Which of these companies is left out of the ceiling of section 141(3)(g)?',
  },
  conventions: CEILING.slice(1),
  hints: ['Public or private? If private, how large is the paid-up capital?', 'Four kinds of company are left out.'],
  items: [
    item('A listed company with capital of ₹ 8 crore', 'counts', 'not', 'Every public company counts, unless it is dormant. Its size plays no part.'),
    item('An unlisted public company with capital of ₹ 2 crore', 'counts', 'not', 'A public company counts, however small it is.'),
    item('A private company with paid-up capital of ₹ 100 crore', 'counts', 'not', 'Private companies are left out only below ₹ 100 crore.'),
    item('A private company with paid-up capital of ₹ 240 crore', 'counts', 'not', 'It is above the limit for private companies.'),
    item('A public company that makes a loss each year', 'counts', 'not', 'A public company counts, with a profit or with a loss.'),
    item('A public company with only seven members', 'counts', 'not', 'A public company counts, whatever the number of its members.'),
    item('A one person company that runs a bakery', 'not', 'counts', 'One person companies are left out.'),
    item('A company that has the status of a dormant company', 'not', 'counts', 'Dormant companies are left out.'),
    item('A private company with paid-up capital of ₹ 99 crore', 'not', 'counts', 'Private companies with less than ₹ 100 crore are left out.'),
    item('A private company with paid-up capital of ₹ 35 crore', 'not', 'counts', 'Private companies with less than ₹ 100 crore are left out.'),
    item('A small company that repairs bicycles', 'not', 'counts', 'Small companies are left out.'),
    item('A private company with sales of ₹ 700 crore and capital of ₹ 20 crore', 'not', 'counts', 'The limit for private companies looks at paid-up capital and not at sales.'),
  ],
});

const more = figureTemplate({
  id: 'U08.how-many-more-audits',
  conceptId: 'c5',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [pub, big, small, opc] = [rng.int(5, 13), rng.int(1, 5), rng.int(3, 9), rng.int(1, 4)];
    const answer = LIMITS.audits - pub - big;
    if (answer < 3 || answer === small || answer === opc) return null;
    return {
      text: `${rng.pick(PEOPLE)}, who practises alone, audits ${pub} public companies, ${big} private ${big === 1 ? 'company' : 'companies'} with paid-up capital of ₹ 100 crore or more${big === 1 ? '' : ' each'}, ${small} private companies with paid-up capital below ₹ 40 crore each, and ${opc} one person ${opc === 1 ? 'company' : 'companies'}. How many more public companies can be accepted under the Companies Act?`,
      conventions: CEILING,
      hints: ['Which of the four groups are counted?', 'Take the counted ones from the ceiling.'],
      working: [{ title: 'Counted', text: `${pub} public + ${big} large private = ${pub + big}` }, { title: 'Left out', text: `${small} private companies below ₹ 100 crore, and ${opc} one person ${opc === 1 ? 'company' : 'companies'}` }, { title: 'Room', text: `${LIMITS.audits} − ${pub + big} = ${answer}` }],
      explanation: `${pub + big} audits are counted, so ${answer} more are possible.`,
      answer,
      errors: [
        err(LIMITS.audits - pub, 'Left out every private company.', 'A private company with ₹ 100 crore or more of paid-up capital is counted.', true),
        err(LIMITS.audits - pub - big - small, 'Counted the smaller private companies as well.', 'Private companies below ₹ 100 crore are left out.'),
        err(LIMITS.audits - pub - big - opc, 'Counted one person companies.', 'They are left out.'),
        err(LIMITS.audits - big, 'Left out the public companies.', 'Each public company counts, unless it is dormant.'),
        err(30 - pub - big, 'Started from a wrong ceiling of 30.', 'The Companies Act sets 20.'),
      ],
    };
  },
  check: (q) => LIMITS.audits - grab(q, /audits (\d+) public/) - grab(q, /companies, (\d+) private/),
});

const firm = figureTemplate({
  id: 'U08.room-of-a-firm',
  conceptId: 'c5',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const [partners, employed] = [rng.int(4, 6), 1];
    const own = rng.int(2, 7);
    const held = rng.int(9, 28);
    const active = partners - employed;
    const answer = active * LIMITS.audits - held - own;
    return {
      text: `A firm has ${partners} partners, all chartered accountants. One of them is in full-time employment elsewhere. The firm holds ${held} audits of public companies. Besides, one of the other partners holds ${own} audits of public companies in the partner’s own name. How many more public companies can the firm accept, if the work is spread in the best way over its partners?`,
      conventions: [...CEILING, 'Each audit of the firm is counted for one of its partners. No partner belongs to another firm.'],
      hints: ['How many partners can be counted at all?', 'The ceiling belongs to the person, in all capacities together.'],
      working: [{ title: 'Partners who count', text: `${partners} − 1 = ${active}` }, { title: 'Ceiling', text: `${active} × ${LIMITS.audits} = ${active * LIMITS.audits}` }, { title: 'Already used', text: `${held} by the firm + ${own} in a partner’s own name = ${held + own}` }, { title: 'Room', text: `${active * LIMITS.audits} − ${held + own} = ${answer}` }],
      explanation: `${active} partners can hold ${active * LIMITS.audits} audits, and ${held + own} are taken. So ${answer} more are possible.`,
      answer,
      errors: [
        err(partners * LIMITS.audits - held - own, 'Counted the partner who is employed elsewhere.', 'A person in full-time employment elsewhere is not eligible and adds nothing.', true),
        err(active * LIMITS.audits - held, 'Forgot the audits in a partner’s own name.', 'The ceiling covers a person as an individual and as a partner together.'),
        err(partners * LIMITS.audits - held, 'Made both mistakes: employed partner and own audits.', 'The employed partner adds nothing, and a partner’s own audits use up room.'),
        err(active * LIMITS.audits - held + own, 'Added the partner’s own audits to the room.', 'They use up room.'),
        err((active - 1) * LIMITS.audits - held - own, 'Left out the partner with audits held as an individual altogether.', 'This partner is eligible. Only the audits already held use up room.'),
        err(active * LIMITS.audits - held - 2 * own, 'Took off the partner’s own audits twice.', 'They are not among the audits of the firm, so they are taken off once.'),
      ],
    };
  },
  check: (q) => (grab(q, /has (\d+) partners/) - 1) * LIMITS.audits - grab(q, /firm holds (\d+)/) - grab(q, /partners holds (\d+)/),
});

const offers = figureTemplate({
  id: 'U08.which-offers-to-accept',
  conceptId: 'c5',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const held = rng.int(13, 18);
    const [pub, big, mid, dorm] = [rng.int(2, 7), rng.int(1, 4), rng.int(2, 6), rng.int(1, 3)];
    const room = LIMITS.audits - held;
    if (pub + big <= room) return null;
    const answer = room + mid + dorm;
    return {
      text: `${rng.pick(PEOPLE)}, who practises alone, holds ${held} company audits that count towards the ceiling. New offers come from ${pub} public companies, ${big} private ${big === 1 ? 'company' : 'companies'} with paid-up capital of ₹ 150 crore${big === 1 ? '' : ' each'}, ${mid} private companies with paid-up capital of ₹ 60 crore each, and ${dorm} dormant private ${dorm === 1 ? 'company' : 'companies'}. What is the largest number of these offers that can be accepted?`,
      conventions: CEILING,
      hints: ['Which offers use up room, and which do not?', 'Fill the room first. Then add the offers that need none.'],
      working: [{ title: 'Room', text: `${LIMITS.audits} − ${held} = ${room}` }, { title: 'Offers that count', text: `${pub} + ${big} = ${pub + big}, of which only ${room} fit` }, { title: 'Offers that do not count', text: `${mid} + ${dorm} = ${mid + dorm}, all of which can be accepted` }, { title: 'Together', text: `${room} + ${mid + dorm} = ${answer}` }],
      explanation: `${room} counted offers and all ${mid + dorm} others: ${answer}.`,
      answer,
      errors: [
        err(room, 'Counted every company towards the ceiling.', `The ${mid + dorm} smaller private and dormant companies need no room.`, true),
        err(pub + big + mid + dorm, 'Accepted every offer.', `Only ${room} of the counted offers fit under the ceiling.`),
        err(room + mid, 'Left out the dormant companies.', 'Dormant companies are not counted, so they can be accepted too.'),
        err(room + big + mid + dorm, 'Took all private companies as not counted.', 'With ₹ 100 crore or more of paid-up capital they do count.'),
        err(room + dorm, 'Took private companies of ₹ 60 crore as counted.', 'They are below ₹ 100 crore and are left out.'),
      ],
    };
  },
  check: (q) => LIMITS.audits - grab(q, /holds (\d+) company/) + grab(q, /150 crore(?: each)?, (\d+) private/) + grab(q, /and (\d+) dormant/),
});

// ---------------------------------------------------------------- c6

const START = [day(2019, 2, 11), day(2019, 7, 23), day(2020, 1, 14), day(2020, 9, 8), day(2021, 3, 17), day(2021, 11, 5), day(2022, 6, 27), day(2018, 8, 21), day(2017, 12, 12), day(2020, 5, 19)] as const;
const conviction = computedTextTemplate({
  id: 'U08.end-of-the-ten-years',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const act = rng.pick(START);
    const judged = plusDays(plusMonths(act, rng.int(8, 20)), rng.int(1, 9));
    const free = plusDays(plusMonths(judged, rng.int(5, 11)), rng.int(1, 9));
    if ([act, judged, free].some((d) => new Date(d).getUTCDate() > 28)) return null;
    return {
      text: `A chartered accountant committed an offence involving fraud on ${say(act)}. A court convicted this person on ${say(judged)}. The prison term ended on ${say(free)}. When will the ten years of section 141(3)(h) have elapsed?`,
      conventions: ['The conviction stands. Ten years end on the same date ten years later.', AS_IN_FORCE],
      hints: ['Three dates are given. From which one does the clause count?'],
      working: [{ title: 'Starting point', text: `The conviction by the court: ${say(judged)}` }, { title: 'Ten years later', text: say(plusYears(judged, 10)) }],
      explanation: `The ten years run from the conviction, so they end on ${say(plusYears(judged, 10))}.`,
      correct: say(plusYears(judged, 10)),
      errors: [
        err(say(plusYears(free, 10)), 'Counted from the end of the prison term.', 'The clause counts from the date of the conviction.', true),
        err(say(plusYears(act, 10)), 'Counted from the day of the offence.', 'The clause counts from the date of the conviction.'),
        err(say(plusYears(judged, 5)), 'Took five years.', 'Five years is the bar after an order of the Tribunal. After a conviction for fraud it is ten.'),
      ],
    };
  },
  check(q) {
    const m = /convicted this person on (\d+ \w+) (\d{4})/.exec(q.prompt.text);
    return m ? `${m[1]} ${Number(m[2]) + 10}` : '';
  },
});

const BARS: Fact[] = [
  fact('A person in full-time employment elsewhere cannot be appointed as auditor of a company.', 'A person in full-time employment elsewhere can audit companies in the evening, up to 20 of them.', 'Section 141(3)(g) bars full-time employment elsewhere altogether.'),
  fact('The ten years after a conviction for fraud are counted from the date of the conviction.', 'The ten years after a conviction for fraud are counted from the date of the offence.', 'The clause names the conviction by a court.'),
  fact('A dormant company does not count towards the ceiling of 20 audits.', 'A dormant company counts towards the ceiling of 20 audits.', 'One person, dormant and small companies, and private companies with paid-up capital below ₹ 100 crore, are left out.'),
  fact('A listed company counts towards the ceiling of 20 audits even if it is tiny.', 'A listed company with little capital does not count towards the ceiling of 20 audits.', 'The limit of paid-up capital is there for private companies only.'),
  fact('A partner’s audits as an individual and as a partner are added up for the ceiling.', 'A partner has one ceiling of 20 as an individual and another 20 as a partner.', 'The ceiling belongs to the person.'),
  fact('A partner of a director of the company cannot be its auditor.', 'A partner of a director of the company can be its auditor, if the two do not share this work.', 'The bar rests on the partnership and not on the work.'),
  fact('A relative of the auditor may hold shares of the company of ₹ 1 lakh at face value.', 'A relative of the auditor may hold no share of the company.', 'The rule allows a face value “not exceeding” ₹ 1 lakh.'),
  fact('An auditor who buys a mobile connection from the audited telephone company at the normal price is not barred.', 'An auditor who buys anything from the audited company is barred.', 'The rules except ordinary purchases as a customer at the usual price.'),
  fact('An auditor who has guaranteed ₹ 2 lakh for a debtor of the company is barred.', 'An auditor who has guaranteed ₹ 2 lakh for a debtor of the company is not barred, as the limit is ₹ 5 lakh.', 'For a guarantee the limit is ₹ 1 lakh.'),
];
const statements = statementsTemplate({ id: 'U08.statements-on-the-bars', conceptId: 'c6', difficulty: 'complex', about: 'who may audit a company, under the law in force in December 2026', facts: BARS, hints: ['Look for the exact word on which each rule turns: conviction, face value, full-time, private.'] });

const JOBS: Scene[] = [
  scene('Farida, a chartered accountant, works full time as finance manager of a bank and wants to audit one small private company at weekends. What does section 141 say?', 'Farida is not eligible while in full-time employment', 'Full-time employment elsewhere is a bar by itself, even for a single audit.', ['Farida is eligible, as one small company does not count', 'Mixed up the ceiling with the bar.', 'The small company is left out of the ceiling. It still needs an eligible auditor.'], ['Farida is eligible, if the bank gives its consent', 'Let the employer decide.', 'The Act knows no such consent.'], ['Farida is eligible, as weekends are free time', 'Went by the hours of the week.', 'The clause looks at the employment.']),
  scene('Dinesh, a chartered accountant in practice, teaches accounts at a college for four hours a week. Does this keep Dinesh from auditing companies?', 'No, as four hours a week are no full-time employment', 'Section 141(3)(g) speaks of full-time employment elsewhere.', ['Yes, as any paid work elsewhere is a bar', 'Overlooked the words “full-time”.', 'Part-time teaching does not fall under the clause.'], ['Yes, as a teacher may not hold a certificate of practice', 'Made up a rule.', 'The case says that Dinesh is in practice.'], ['No, as the clause covers employment in a company only', 'Reached the right end by a wrong road.', 'Full-time employment anywhere else is a bar.']),
  scene('A chartered accountant was fined eight years ago for driving without a licence. Does section 141(3)(h) bar this person?', 'No, as the offence did not involve fraud', 'Only a conviction for an offence involving fraud is a bar, and only for ten years.', ['Yes, for two years more, until ten years are over', 'Applied the ten years to any offence.', 'The clause is limited to offences involving fraud.'], ['Yes, for ever, as a conviction was entered', 'Made the bar endless and too wide.', 'It covers fraud only, and it ends after ten years.'], ['No, as five years are enough for any offence', 'Reached the right end by a wrong road.', 'The number in this clause is ten, and it covers fraud.']),
  scene('A chartered accountant is on trial for fraud. No judgement has been given yet. What is the position under section 141(3)(h)?', 'The clause does not bar anybody before a conviction', 'The clause needs a conviction by a court. The company may still look at pending cases before it chooses its auditor.', ['The clause bars this person from the first day of the trial', 'Took a charge for a conviction.', 'A trial can end with an acquittal.'], ['The clause bars this person for ten years from the offence', 'Took the wrong starting point.', 'The ten years start with the conviction.'], ['The clause bars this person only if the client was the victim', 'Added a condition.', 'It covers any offence involving fraud.']),
  scene('A partner in a firm of four takes a full-time post in industry but stays a partner. The other three practise. How does this change the number of company audits that the firm can hold?', 'It falls from 80 to 60', 'Each eligible partner stands for at most 20 audits that count. The employed partner stands for none.', ['It stays at 80, as there are still four partners', 'Counted a partner who is not eligible.', 'Full-time employment elsewhere takes this partner out of the count.'], ['It falls to 20, as the firm is one person in law', 'Gave the firm a single ceiling.', 'The ceiling is counted for each partner.'], ['It falls to nil, as one partner is not eligible', 'Let one partner stop the whole firm.', 'The other three can still act and sign.']),
  scene('A company’s members want an auditor against whom a case is pending before the disciplinary committee of ICAI. What do the rules ask of the audit committee or the board?', 'To take the pending case into account when choosing', 'The rules ask them to have regard to orders and pending proceedings on professional conduct. The auditor lists these in the certificate.', ['To refuse the appointment in every such case', 'Took a pending case for a bar.', 'The rule asks for a judgement, not for a refusal.'], ['To keep the case secret from the members of the company', 'Turned the purpose round.', 'The certificate exists so that such cases are known.'], ['To wait until ten years have gone by since the case began', 'Mixed in the rule on convictions.', 'There is no conviction here.']),
  scene('Peter was convicted by a court of cheating a bank in May 2015. In July 2026 a company wants to appoint Peter, who is again in practice. Does section 141(3)(h) still stand in the way?', 'No, as more than ten years have passed', 'The ten years ended in May 2025. The members may still prefer somebody else.', ['Yes, as a conviction for fraud is a bar for life', 'Made the bar endless.', 'It ends when ten years have elapsed from the conviction.'], ['Yes, as the ten years start when practice begins again', 'Took a wrong starting point.', 'They start on the day of the conviction.'], ['No, as the bank and not the company was cheated', 'Reached the right end by a wrong road.', 'It does not matter who was the victim.']),
  scene('Which of these people meets a bar of section 141(3)?', 'A person who is the full-time manager of a hospital', 'Full-time employment elsewhere is a bar, whatever the employer does.', ['A person who gives a weekly talk on the radio', 'Took any other work for a bar.', 'A weekly talk is no full-time employment.'], ['A person who was convicted of careless parking', 'Took any offence for a bar.', 'Only offences involving fraud count.'], ['A person who audits 30 one person companies', 'Counted companies that are left out.', 'One person companies are not counted towards the ceiling.']),
  scene('A court convicted a chartered accountant of tax fraud in 2021. In 2026 a company wants this person as auditor. What does section 141(3)(h) say?', 'Not eligible, as ten years have not passed', 'After a conviction for an offence involving fraud, ten years have to pass.', ['Eligible, as five years are enough', 'Took the break after an audit term.', 'Here the Act names ten years.'], ['Eligible, as the fraud did not concern a company', 'Limited the clause to frauds in companies.', 'Each offence involving fraud counts.'], ['Not eligible, as the bar lasts for life', 'Reached the right end by a wrong road.', 'It ends after ten years.']),
  scene('Ritu left a full-time job in a bank on 31 March and has been in practice since April. In September a company wants to appoint Ritu as auditor. Is the old job a bar?', 'No, as the full-time employment has ended', 'The clause looks at the time of the appointment. Ritu is no longer employed elsewhere.', ['Yes, as two years have to pass after a job', 'Invented a waiting time.', 'The clause has no such time.'], ['Yes, as banks and audits must stay apart', 'Took the kind of employer for the reason.', 'Only present full-time employment counts.'], ['No, as jobs are never a bar for auditors', 'Reached the right end by a wrong road.', 'Present full-time employment is a bar.']),
  scene('Three years ago a chartered accountant was convicted of forging invoices to cheat a customer. The fine was paid in full on the same day. Does the payment end the bar?', 'No, the ten years run from the conviction', 'The clause counts ten years from the date of the conviction. The fine plays no part.', ['Yes, as the punishment is over', 'Mixed up the punishment and the bar.', 'The bar has a time of its own.'], ['Yes, as a fine is no conviction', 'Looked at the kind of punishment.', 'A fine follows from a conviction.'], ['No, the ten years run from the payment', 'Took the wrong starting point.', 'The date of the conviction counts.']),
  scene('Harpreet practises as a chartered accountant and is treasurer of a temple trust, without pay, for two evenings a month. Is this post a bar under section 141(3)(g)?', 'No, as it is no full-time employment', 'The clause bars a person in full-time employment elsewhere. Two unpaid evenings a month are far from this.', ['Yes, as a treasurer handles money', 'Looked at the kind of work.', 'The clause looks at full-time employment.'], ['Yes, as an auditor may hold no other post', 'Went too far.', 'Only full-time employment is named.'], ['No, as trusts are left out by the clause', 'Invented an exception.', 'A full-time post in a trust would count.']),
];
const jobs = sceneTemplate({ id: 'U08.job-or-conviction', conceptId: 'c6', difficulty: 'easy', scenes: JOBS, hints: ['Look for “full-time”, “conviction” and “fraud”.'], conventions: [AS_IN_FORCE] });

// ---------------------------------------------------------------- c7

const KINDS = ['The spouse', 'A son', 'A daughter', 'A brother', 'A sister', 'The mother', 'The father'] as const;
const BUYS = [day(2026, 1, 20), day(2026, 2, 9), day(2026, 3, 16), day(2026, 4, 7), day(2026, 5, 11), day(2026, 6, 3), day(2026, 7, 14), day(2026, 8, 19), day(2026, 9, 10), day(2026, 10, 5)] as const;
const sixty = computedTextTemplate({
  id: 'U08.sixty-days-to-correct',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const [bought, face] = [rng.pick(BUYS), rng.pick([1.2, 1.5, 1.8, 2, 2.5, 3]) * 100_000];
    const agm = plusDays(bought, rng.pick([41, 75, 97, 118]));
    return {
      text: `${rng.pick(KINDS)} of ${rng.pick(PEOPLE)}, the auditor of ${rng.pick(CLIENTS)} Ltd., buys shares of the company with a face value of ₹ ${face.toLocaleString('en-IN')} on ${say(bought)}. The next annual general meeting is on ${say(agm)}. What is the last day for the auditor to bring this holding back within the limit?`,
      conventions: [DAY_ONE, AS_IN_FORCE],
      hints: ['The rules give a number of days, not a meeting.', 'Count on, month by month.'],
      working: [{ title: 'Time allowed', text: '60 days from the acquisition' }, { title: 'Last day', text: `${say(bought)} + 60 days = ${say(plusDays(bought, 60))}` }],
      explanation: `Corrective action is due within 60 days, so by ${say(plusDays(bought, 60))}.`,
      correct: say(plusDays(bought, 60)),
      errors: [
        err(say(plusDays(bought, 30)), 'Took 30 days.', 'Many time limits for auditors are 30 days, but this one is 60.', true),
        err(say(plusDays(bought, 90)), 'Took 90 days.', 'The rule gives 60 days.'),
        err(say(agm), 'Waited for the annual general meeting.', 'The time runs from the acquisition, not to a meeting.'),
      ],
    };
  },
  check(q) {
    const m = /on (\d+ \w+ \d{4})\. The next/.exec(q.prompt.text);
    return m ? say(Date.parse(`${m[1]} UTC`) + 60 * 86_400_000) : '';
  },
});

const LATER: Scene[] = [
  scene('In the middle of the term, the auditor of a company becomes a full-time employee of a bank. What does section 141(4) order?', 'The auditor vacates the office, and it counts as a casual vacancy', 'A disqualification that arises after the appointment ends the office. The vacancy is filled like any casual vacancy.', ['The auditor finishes the term, and is not appointed again', 'Applied the bars to new appointments only.', 'Section 141(4) deals with the time after the appointment.'], ['The auditor stays until the members remove the auditor by vote', 'Asked for a removal.', 'The office ends by law. No resolution is needed.'], ['The auditor may stay, as the bank is not the audited company', 'Looked at the client only.', 'Full-time employment elsewhere is a bar in itself.']),
  scene('The auditor’s sister inherits shares of the company with a face value of ₹ 1,60,000. What happens first?', 'The auditor has 60 days to bring the holding within the limit', 'The rules give time for corrective action when a relative acquires securities above the limit.', ['The auditor has lost the office on the day of the inheritance', 'Overlooked the time that the rules give.', 'For a relative’s securities there are 60 days to put things right.'], ['Nothing, as shares that are inherited do not count', 'Made an exception for inheritance.', 'The rule speaks of acquiring, however it comes about.'], ['The sister loses the shares to the company without payment', 'Punished the sister.', 'The rule asks the auditor to act. It takes nothing from the relative.']),
  scene('Kiran is the auditor of a company and is offered some of its shares as a wedding gift from a friend. What should Kiran do?', 'Refuse them, as an auditor may hold no share at all', 'The limit of ₹ 1 lakh and the 60 days are for relatives. For the auditor a single share is a bar.', ['Take them, if their face value is ₹ 1 lakh or less', 'Used the limit for relatives.', 'It does not help the auditor in person.'], ['Take them, and sell them within 60 days', 'Used the time given for relatives.', 'It does not help the auditor in person.'], ['Take them, as a gift is no purchase', 'Went by the way of getting them.', 'The clause speaks of holding.']),
  scene('Firm D is the auditor of a company. A new partner joins, who owes the company ₹ 9 lakh. What follows?', 'Firm D becomes disqualified and has to vacate the office', 'A partner’s debt above ₹ 5 lakh is a bar, and a bar that arises later ends the office.', ['Nothing, as the debt is older than the partnership', 'Went by the age of the debt.', 'What counts is that a partner now owes too much.'], ['Nothing, if the new partner keeps out of this audit', 'Relied on dividing the work.', 'The clause covers each partner.'], ['Only the new partner is barred from signing', 'Limited the effect to the signature.', 'The bar falls on the firm as auditor.']),
  scene('An auditor vacates the office because of a disqualification in June. Who is the auditor until the next annual general meeting?', 'The person whom the board appoints to fill the vacancy', 'The vacancy counts as casual. In a company whose auditor is not appointed by the CAG, the board fills it within 30 days.', ['The same auditor, until the members have chosen another', 'Let a disqualified auditor go on.', 'The office has ended.'], ['Nobody, as the members alone can appoint an auditor', 'Overlooked the power of the board.', 'The board fills casual vacancies.'], ['The person whom the Registrar of Companies names', 'Named a wrong authority.', 'The Registrar receives notices but appoints no auditor.']),
  scene('Leela audits a company and holds 20 audits that count. A private client raises its paid-up capital from ₹ 60 crore to ₹ 130 crore. What should Leela look at before the next appointments?', 'The client now counts, so there are 21 audits', 'A private company is left out only below ₹ 100 crore. The clause tests the number at each appointment or reappointment.', ['Nothing changes, as the client was accepted when small', 'Froze the status of the first day.', 'The number is looked at again on every appointment.'], ['The client leaves the count, as it has grown', 'Turned the rule round.', 'Large private companies count, small ones do not.'], ['Private companies are never counted in any case', 'Left out the limit.', 'From ₹ 100 crore of paid-up capital they are counted.']),
  scene('An auditor finds in October that a partner has bought two debentures of the audited company in July. The firm wants to keep quiet and sell them in March. What is wrong with this plan?', 'The bar arose in July, and silence does not cure it', 'Debentures are securities, and a partner may hold none. The firm has been disqualified since July.', ['Nothing, as debentures are loans and no securities', 'Did not know the term.', 'Debentures are securities.'], ['Nothing, as two debentures are below the limit of ₹ 1 lakh', 'Used the limit for relatives.', 'It does not help partners.'], ['Only the sale in March, as it should wait for the report', 'Looked at the wrong point.', 'The problem is the holding, from its first day.']),
  scene('After the appointment, the auditor’s spouse takes a loan of ₹ 7 lakh from the audited finance company. What is the position?', 'The auditor is disqualified, as the debt is above ₹ 5 lakh', 'The debt of a relative counts like a debt of the auditor. The rules give 60 days for securities, but none for a debt.', ['The auditor is safe, as the spouse and not the auditor owes it', 'Left relatives out.', 'The clause names the person, a relative and a partner.'], ['The auditor is safe, as lending is the company’s usual business', 'Used an exception for business dealings.', 'For debts there is only the limit in rupees.'], ['The auditor has 60 days to have the loan repaid', 'Used the time given for securities.', 'The 60 days concern a relative who acquires securities.']),
  scene('The auditor’s brother inherited shares of the audited company with a face value of ₹ 1,80,000. Seventy days later nothing has been done. What is the position?', 'The auditor is disqualified, as the 60 days are over', 'The rules give 60 days to bring the holding within the limit. After this time the bar applies, and the office has to be vacated.', ['Nothing happens, as the shares were inherited', 'Took an inheritance for an excuse.', 'The way of getting the shares plays no part.'], ['The auditor has another 60 days after a reminder', 'Invented a second period.', 'The time runs once, from the acquisition.'], ['The brother has to leave the company as a member', 'Named the wrong consequence.', 'The rule deals with the auditor’s office.']),
  scene('A company has not paid the audit fee of ₹ 7 lakh for last year. A director says, “With a debt above ₹ 5 lakh you are disqualified.” What is right?', 'No, as the auditor owes the company nothing', 'The bar covers debts of the auditor, a partner or a relative to the company. Here the company is the debtor.', ['Yes, as any debt above ₹ 5 lakh is a bar', 'Did not ask who owes whom.', 'Money owed to the auditor is not covered by the clause.'], ['Yes, unless the fee is paid in 60 days', 'Took over the rule on securities of relatives.', 'It has nothing to do with unpaid fees.'], ['No, as the limit for fees is ₹ 25 lakh', 'Made up a limit.', 'The clause does not deal with fees at all.']),
  scene('In the second year of the term, an audit firm takes over the bookkeeping of the company it audits. What does this do to the office?', 'It ends, as a barred service is a bar by itself', 'Section 141(3)(i) bars whoever gives a service named in section 144. If this happens during the term, section 141(4) ends the office.', ['It goes on, as services matter only before the start', 'Limited the bar to the appointment.', 'Section 141(4) covers later bars.'], ['It goes on, if other staff keep the books', 'Built a wall inside the firm.', 'The firm as a whole gives the service.'], ['It ends with the next annual general meeting', 'Moved the end.', 'The office has to be vacated at once.']),
  scene('Until March a chartered accountant owed Company X ₹ 8 lakh. The whole debt was paid in April. The members appointed this person as auditor in September. A member calls this unlawful. What is right?', 'It is lawful, as the debt was gone in September', 'The bar covers a person who is indebted. At the time of the appointment nothing was owed.', ['It is unlawful, as the debt was above ₹ 5 lakh', 'Tested the wrong day.', 'The debt had been paid before the appointment.'], ['It is unlawful, as five years have to pass', 'Took over the break after an audit term.', 'Nothing of the kind applies to paid debts.'], ['It is lawful, as debts count only for relatives', 'Reached the right end by a wrong road.', 'Debts of the auditor count first of all.']),
];
const later = sceneTemplate({ id: 'U08.bar-that-arises-later', conceptId: 'c7', difficulty: 'medium', scenes: LATER, hints: ['Did it happen before or after the appointment?', 'Does the rule for relatives’ securities apply, or another one?'], conventions: [AS_IN_FORCE] });

const SHORT = classifyTemplate({
  id: 'U08.what-follows-now',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    vacate: { label: 'The auditor has to vacate the office', means: 'A disqualification after the appointment ends the office.' },
    sixty: { label: 'There are 60 days for corrective action', means: 'The 60 days are given when a relative acquires securities above the limit.' },
    nothing: { label: 'The auditor can simply stay in office', means: 'Without a bar of section 141 the office goes on.' },
    special: { label: 'The members have to pass a special resolution', means: 'A special resolution is needed to remove an auditor before the term ends, not when the law itself ends the office.' },
  },
  ask: 'This happens after the auditor was appointed. What follows under section 141 and its rules?',
  hints: ['Is there a bar at all?', 'If so, is it about securities of a relative?'],
  conventions: [AS_IN_FORCE],
  items: [
    item('The auditor accepts a seat on the board of the company.', 'vacate', 'special', 'An officer of the company is barred.'),
    item('The auditor buys ten shares of the company.', 'vacate', 'sixty', 'The auditor may hold none, and the 60 days are for relatives.'),
    item('The auditor takes a full-time post in another business.', 'vacate', 'special', 'Full-time employment elsewhere is a bar.'),
    item('The auditor’s brother becomes the managing director of the company.', 'vacate', 'sixty', 'A relative who is a director is a bar, and no time is given.'),
    item('The auditor’s own office begins to keep the company’s books.', 'vacate', 'nothing', 'Book keeping is a service named in section 144.'),
    item('A court convicts the auditor of an offence involving fraud.', 'vacate', 'special', 'The bar lasts ten years from the conviction.'),
    item('The auditor’s mother buys shares of the company with a face value of ₹ 1,40,000.', 'sixty', 'vacate', 'A relative has gone above the limit of ₹ 1 lakh.'),
    item('The auditor’s daughter inherits debentures of the company with a face value of ₹ 3,00,000.', 'sixty', 'nothing', 'Debentures are securities, and the limit for a relative is ₹ 1 lakh.'),
    item('The auditor’s sister is given shares of the company with a face value of ₹ 2,10,000.', 'sixty', 'vacate', 'A relative has gone above the limit of ₹ 1 lakh.'),
    item('The auditor’s son takes a job as a driver in the company.', 'nothing', 'vacate', 'Among relatives only directors and key managerial persons are a bar.'),
    item('The auditor’s father buys shares of the company with a face value of ₹ 70,000.', 'nothing', 'sixty', 'The holding is within the limit of ₹ 1 lakh.'),
    item('The auditor borrows ₹ 3 lakh from the audited finance company.', 'nothing', 'vacate', 'Only a debt above ₹ 5 lakh is a bar.'),
  ],
});

export const workTemplates = asTwoMarks(services, business, indirect, counts, more, firm, offers, conviction, statements, jobs, sixty, later, SHORT);
