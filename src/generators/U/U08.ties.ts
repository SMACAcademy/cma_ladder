/** U08 templates, first half: who can be appointed at all (c1), ties of person (c2) and ties of money (c3). */
import {
  asTwoMarks, classifyTemplate, computedTextTemplate, err, fact, factTemplate, grab, item, matchTemplate, rupees, scene, sceneTemplate, tfTemplate,
  AS_IN_FORCE, CLIENTS, LAKH, LIMITS, PEOPLE, type Fact, type Scene,
} from './U08.shared';

// ---------------------------------------------------------------- c1

const who = classifyTemplate({
  id: 'U08.can-it-be-appointed',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    yes: { label: 'Eligible under section 141(1) and (2)', means: 'A chartered accountant in practice is eligible, and so is a firm in which such people are the majority of partners practising in India.' },
    person: { label: 'Not eligible: no chartered accountant in practice', means: 'An individual must be a chartered accountant with a valid certificate of practice.' },
    body: { label: 'Not eligible: a body corporate other than an LLP', means: 'A company or another body corporate cannot be an auditor. Only a limited liability partnership is excepted.' },
    majority: { label: 'Not eligible: too few qualified partners', means: 'More than half of the partners practising in India must be qualified.' },
  },
  ask: 'Can this person or body be appointed as auditor of a company, if no other bar applies?',
  hints: ['First ask what it is: an individual, a firm or an LLP, or a company?', 'Then ask who in it is a chartered accountant in practice.'],
  items: [
    item('Leela, a chartered accountant with a valid certificate of practice, works alone from a small office.', 'yes', 'person', 'An individual who is a chartered accountant in practice qualifies. The size of the office plays no part.'),
    item('A limited liability partnership has four partners, all of them chartered accountants in practice.', 'yes', 'body', 'An LLP is a body corporate, but the Act expressly leaves it eligible.'),
    item('A firm has seven partners who all practise in India: five chartered accountants and two lawyers.', 'yes', 'majority', 'Five of seven is a majority, so the firm can be appointed by its name.'),
    item('Two chartered accountants in practice work as partners under the name of their firm.', 'yes', 'body', 'A partnership firm can be appointed by its firm name.'),
    item('Gopal has passed all examinations of ICAI and is a member, but holds no certificate of practice.', 'person', 'yes', 'The Act means a chartered accountant who holds a valid certificate of practice.'),
    item('Ruksana, a cost accountant in practice, has long experience in auditing cost records.', 'person', 'yes', 'A cost accountant can audit cost records. The audit of the accounts of a company is for chartered accountants.'),
    item('Peter, a lawyer who knows company law very well, offers to audit the accounts for a low fee.', 'person', 'majority', 'Knowledge of the law does not replace the qualification.'),
    item('Audit Works Pvt. Ltd. is owned and run by three chartered accountants in practice.', 'body', 'yes', 'It is a company, and a company cannot be appointed, whoever owns it.'),
    item('A public company offers audits, tax advice and training, and employs forty chartered accountants.', 'body', 'yes', 'The appointed person would be a company. That is not allowed.'),
    item('A one person company, whose only member is a chartered accountant in practice, applies for the audit.', 'body', 'yes', 'A one person company is a company too. Its member could be appointed as an individual.'),
    item('A firm has six partners who all practise in India: three chartered accountants and three engineers.', 'majority', 'yes', 'Three of six is only one half, and one half is no majority.'),
    item('A firm has five partners who all practise in India. Two of them are chartered accountants, three are lawyers.', 'majority', 'person', 'Two of five are no majority.'),
  ],
});

const SIGNS: Scene[] = [
  scene('An LLP with eight chartered accountants and three tax lawyers as partners is the auditor of a company. Who may sign the audit report for it?', 'Only a partner who is a chartered accountant in practice', 'Section 141(2) lets only the partners who are chartered accountants act and sign for the firm.', ['Any of the eleven partners, as all are partners of the auditor', 'Gave each partner the same right.', 'The appointment belongs to the firm, but the signature needs the qualification.'], ['Only all of the eleven partners, by signing together', 'Asked for too many signatures.', 'One authorised partner who is qualified is enough.'], ['Any senior employee of the LLP with ten years of practice', 'Let an employee sign for the firm.', 'The Act speaks of partners who are chartered accountants.']),
  scene('The partner of an audit firm who did the work is ill. An experienced manager, not a partner, offers to sign the report for the firm. What is right?', 'Another partner who is a chartered accountant has to sign', 'Only partners who are chartered accountants may act and sign for the firm.', ['The manager may sign, having done most of the work', 'Went by the work done.', 'The right to sign goes with being a qualified partner.'], ['The company’s finance head may sign in place of the partner', 'Let the audited company sign.', 'The report has to come from the auditor.'], ['The report may be sent out without any signature', 'Dropped the signature.', 'Section 145 asks the auditor to sign the report.']),
  scene('A company’s members appoint the firm “Joshi and Rao” by its name. One of the partners retires in the next month. Who is the auditor now?', 'The firm, since it was appointed by its name', 'A firm may be appointed by its firm name. A change among the partners does not end the appointment as long as the firm stays eligible.', ['Nobody, since the retirement ends the appointment', 'Tied the office to each single partner.', 'The firm goes on, and with it the appointment.'], ['The partner who retired, until the term has ended', 'Tied the office to one person.', 'It was the firm that was appointed.'], ['The partner who is oldest in years among the others', 'Invented a rule of age.', 'The Act knows no such rule.']),
  scene('A company was set up by ten chartered accountants to do nothing but audits. Why can it still not be the auditor of another company?', 'A body corporate is barred, unless it is an LLP', 'Section 141(3)(a) bars a body corporate. Only a limited liability partnership is left out of the bar.', ['A company with ten owners is too small to audit another one', 'Looked at the size.', 'A single chartered accountant can be an auditor.'], ['A company can be appointed only by a public company', 'Made up an exception.', 'The bar holds for the audit of every company.'], ['A company needs the approval of the Registrar first', 'Took it for a matter of approval.', 'No approval can set the bar aside.']),
  scene('A chartered accountant in full practice asks whether an individual can audit a large listed company, or only a firm. What is the answer?', 'An individual can, but for one term of five years at most', 'The Act allows both. For listed companies the time limit differs: one term for an individual and two for a firm.', ['Only a firm can, since a listed company is too large for one', 'Took a habit for a rule.', 'The Act names an individual or a firm.'], ['An individual can, and for as many terms as members wish', 'Left out rotation.', 'Section 139(2) limits the terms in a listed company.'], ['An individual can, if a second individual signs as well', 'Asked for a joint audit.', 'A joint audit is a choice of the members, not a duty.']),
  scene('A firm has nine partners. Four of them practise only in London. Of the five who practise in India, three are chartered accountants in practice and two are lawyers. How is the majority counted?', 'Three of the five who practise in India, so it is eligible', 'The Act asks for a majority among the partners practising in India. Those who practise abroad are not counted.', ['Three of all nine partners, so it is not eligible', 'Counted the partners who practise abroad.', 'Only partners practising in India count.'], ['Seven of all nine partners, so it is eligible', 'Added the partners in London to the qualified ones.', 'They are left out of both sides of the count.'], ['All five would have to qualify, so it is not eligible', 'Asked for more than the Act.', 'A majority is enough.']),
  scene('Two lawyers and three chartered accountants in practice form a firm. One of the chartered accountants gives up the certificate of practice in the middle of the year. What follows for the audits of the firm?', 'It has lost its majority and must give up these audits', 'Two chartered accountants in practice stand beside two lawyers and a partner without a certificate, and this is no majority. A disqualification that comes after the appointment ends the office.', ['Nothing, since eligibility is tested on the first day only', 'Forgot section 141(4).', 'A bar that arises later also ends the office.'], ['Nothing, since the person concerned is still a member of ICAI', 'Took membership for practice.', 'The Act asks for a valid certificate of practice.'], ['The two lawyers must leave the firm within sixty days', 'Mixed in the rule for a relative’s shares.', 'The sixty days concern securities bought by a relative.']),
  scene('Which document should Chitra, a chartered accountant, give a company before its members appoint Chitra as auditor?', 'A written consent, with a certificate of eligibility', 'The proviso to section 139(1) asks for the consent and for a certificate that the conditions are met, section 141 among them.', ['A copy of the audit report for the last year', 'Named a paper that plays no part.', 'The company wants to know whether Chitra may and will act.'], ['A bank guarantee for the amount of the audit fee', 'Asked for security.', 'The Act asks for no security from an auditor.'], ['A letter from the auditor who was in office before', 'Named a step of professional courtesy.', 'The Act asks for papers of the new auditor.']),
  scene('A firm has four partners, all practising in India: two chartered accountants in practice and two cost accountants. A company wants to appoint it by its firm name. What does section 141(1) say?', 'It is not eligible, as two of four are no majority', 'A firm can be appointed by its name if the majority of the partners practising in India are chartered accountants in practice. Half is less than a majority.', ['It is eligible, as half of the partners are enough', 'Took half for a majority.', 'A majority means more than half.'], ['It is eligible, if a chartered accountant signs the report', 'Mixed up signing and being appointed.', 'The signature comes later. First the firm has to be eligible.'], ['It is not eligible, as all partners must be chartered accountants', 'Reached the right end by a wrong road.', 'The Act asks for a majority, and not for all.']),
  scene('Deepa has passed all the examinations of ICAI and is a member, but holds no certificate of practice. A small private company would like Deepa as its auditor. What is right?', 'Deepa cannot be appointed without the certificate', 'For the Companies Act a chartered accountant is a member who holds a valid certificate of practice.', ['Deepa can be appointed, as membership is enough', 'Overlooked the certificate of practice.', 'The definition in the Act asks for it.'], ['Deepa can be appointed, as the company is small', 'Made an exception for size.', 'The qualification is the same in every company.'], ['Deepa cannot be appointed, as only firms audit companies', 'Reached the right end by a wrong road.', 'An individual in practice can be an auditor.']),
  scene('A private company with two members wants a retired bank manager as auditor. “We are only two, and we trust this person,” they say. What does section 141 answer?', 'The auditor must be a chartered accountant in any company', 'Section 141 makes no exception for small companies or for companies with few members.', ['Two members can choose freely, if both of them agree', 'Let the members set the Act aside.', 'The members choose among qualified persons only.'], ['A bank manager can audit private companies, but not public ones', 'Drew a line that the Act does not know.', 'The rule is the same for private and public companies.'], ['Such a company needs no auditor, so the title is free', 'Thought that small companies have no audit.', 'Every company has to appoint an auditor.']),
  scene('A cost accountant in practice has audited the cost records of a company for years. The board suggests the same person as auditor of the yearly accounts under section 139. What is right?', 'It is not possible, as a chartered accountant is needed', 'The audit of the accounts is reserved for chartered accountants in practice. Cost accountants make the audit of cost records.', ['It is possible, as both of these are audits under the Act', 'Treated the two audits as one.', 'Each of them asks for a qualification of its own.'], ['It is possible, if the cost audit is given to somebody else', 'Solved only the question of independence.', 'The qualification is still missing.'], ['It is possible, if the members pass a special resolution', 'Let a vote replace the qualification.', 'No resolution can do this.']),
];
const signs = sceneTemplate({ id: 'U08.firm-and-signature', conceptId: 'c1', difficulty: 'medium', scenes: SIGNS, hints: ['Is it about who is appointed, or about who may act for the one appointed?'] });

const YES_ONLY = 'It can, and only its chartered accountants may sign the report';
const YES_ANY = 'It can, and any one of its partners may sign the report';
const NO_INDIA = 'It cannot, as they are no majority of those practising in India';
const NO_ALL = 'It cannot, as they are no majority of all of the partners';
const NO_EACH = 'It cannot, as each one of its partners has to be qualified';
const majority = computedTextTemplate({
  id: 'U08.majority-of-partners',
  conceptId: 'c1',
  difficulty: 'complex',
  build(rng) {
    const [ca, other, abroad] = [rng.int(2, 7), rng.int(2, 7), rng.int(2, 6)];
    const ok = ca > other;
    if (ok && ca > other + abroad) return null;
    return {
      text: `A firm has ${ca + other + abroad} partners. Of these, ${abroad} practise only outside India. Among those who practise in India, ${ca} are chartered accountants in practice and ${other} are lawyers or engineers. ${rng.pick(CLIENTS)} Ltd. wants to appoint the firm as its auditor. Can it?`,
      conventions: ['No other bar applies.', AS_IN_FORCE],
      hints: ['Which partners does the Act count at all?', 'Is one half a majority?'],
      working: [
        { title: 'Partners who are counted', text: `${ca} + ${other} = ${ca + other} practise in India. The ${abroad} abroad are left out.` },
        { title: 'Majority', text: `${ca} of ${ca + other} are qualified. That is ${ok ? 'more than one half' : ca === other ? 'exactly one half, which is no majority' : 'less than one half'}.` },
      ],
      explanation: ok ? 'The majority of the partners practising in India are qualified, so the firm can be appointed. Only partners who are chartered accountants sign.' : 'The qualified partners are no majority of those practising in India, so the firm cannot be appointed.',
      correct: ok ? YES_ONLY : NO_INDIA,
      errors: ok
        ? [err(NO_ALL, 'Counted the partners who practise abroad.', `Only the ${ca + other} partners who practise in India count.`, true), err(YES_ANY, 'Let every partner sign.', 'Section 141(2) leaves the signature to partners who are chartered accountants.'), err(NO_EACH, 'Asked for more than the Act.', 'A majority of qualified partners is enough.')]
        : [err(YES_ONLY, ca === other ? 'Took one half for a majority.' : 'Overlooked that the qualified partners are the smaller group.', `${ca} of ${ca + other} is not more than one half.`, true), err(YES_ANY, 'Overlooked the count and the rule on signing.', `${ca} of ${ca + other} is not more than one half, and lawyers could not sign in any case.`), err(NO_EACH, 'Gave a wrong reason.', 'A majority would be enough. Here even that is missing.')],
    };
  },
  check: (q) => (grab(q, /practise in India, (\d+) are chartered/) > grab(q, /in practice and (\d+) are lawyers/) ? YES_ONLY : NO_INDIA),
});

// ---------------------------------------------------------------- c2

const persons = classifyTemplate({
  id: 'U08.which-personal-tie',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    officer: { label: 'Barred as an officer or employee', means: 'An officer or an employee of the company cannot audit it.' },
    partner: { label: 'Barred as partner or employee of such a person', means: 'Somebody who is a partner of an officer or employee, or works for one, is barred too.' },
    relative: { label: 'Barred through a relative in a high post', means: 'The bar covers a relative who is a director or a key managerial person.' },
    none: { label: 'Not barred by any of these ties', means: 'The law names certain ties, and no others.' },
  },
  ask: 'The chartered accountant in this case is offered the audit of the company. Which tie, if any, stands in the way?',
  hints: ['Is it the accountant, a business partner or a member of the family who has the tie?', 'For a member of the family, look at the post.'],
  items: [
    item('Bimal, a chartered accountant, sits on the board of the company as an unpaid director.', 'officer', 'none', 'A director is an officer, paid or not.'),
    item('Jaya, a chartered accountant, keeps the stores accounts of the company as a part-time employee.', 'officer', 'none', 'The Act bars every employee, whatever the hours.'),
    item('Kiran is the company secretary of the company and a chartered accountant as well.', 'officer', 'relative', 'The company secretary is a key managerial person and so an officer.'),
    item('Dinesh runs an audit firm together with Asha. Asha is also a director of the company.', 'partner', 'officer', 'Dinesh is the partner of an officer.'),
    item('Farida, a chartered accountant, is employed in the private consultancy of the company’s managing director.', 'partner', 'officer', 'Farida is in the employment of an officer.'),
    item('Omkar shares a firm with Mohan. Mohan also works as an accountant in the company’s factory.', 'partner', 'none', 'Mohan is an employee, and Omkar is the partner of an employee.'),
    item('The brother of the accountant is a director of the company.', 'relative', 'none', 'A brother is a relative, and a director holds a high post.'),
    item('The daughter of the accountant is the chief financial officer of the company.', 'relative', 'officer', 'The chief financial officer is a key managerial person.'),
    item('The spouse of the accountant is the company secretary of the company.', 'relative', 'partner', 'A spouse is a relative, and the company secretary is a key managerial person.'),
    item('The son of the accountant works as a machine operator in the company’s factory.', 'none', 'relative', 'The bar through relatives is limited to directors and key managerial persons.'),
    item('The accountant went to school with the managing director. The two meet once a year.', 'none', 'relative', 'An old friendship is not one of the bars of the Act. The accountant must still judge whether it harms independence.'),
    item('The accountant was an employee of the company, but left it nine years ago.', 'none', 'officer', 'The bar speaks of a person who is an officer or employee, not of one who was.'),
  ],
});

const KIN: Fact[] = [
  fact('A chartered accountant whose sister is a sales clerk in a company is not barred by that alone from auditing it.', 'A chartered accountant is barred from auditing a company as soon as any relative works there.', 'The bar through relatives covers directors and key managerial persons.'),
  fact('An unpaid director of a company cannot be its auditor.', 'A director who draws no pay from a company can be its auditor.', 'A director is an officer, and pay plays no part in that.'),
  fact('The partner of an employee of a company cannot be the company’s auditor.', 'The partner of an employee can audit the company, since the bar is limited to partners of directors.', 'The bar covers partners of officers and partners of employees.'),
  fact('A son’s wife counts as a relative under the Companies Act.', 'Only people related by blood count as relatives under the Companies Act.', 'The list takes in spouses, a son’s wife and a daughter’s husband.'),
  fact('A cousin is not on the list of relatives in the Companies Act, unless both belong to one Hindu undivided family.', 'Every cousin counts as a relative under the Companies Act.', 'The list ends with parents, children and their spouses, brothers and sisters, besides the spouse and members of one Hindu undivided family.'),
  fact('A relative who is the company secretary of a company keeps a chartered accountant from auditing it.', 'A relative who is the company secretary of a company does no harm, since only directors count.', 'The company secretary is a key managerial person, and the bar names these beside directors.'),
  fact('A person who works for a director’s own firm cannot be the auditor of the director’s company.', 'A person who works for a director’s own firm can audit the director’s company, since the two businesses are separate.', 'The Act bars anybody in the employment of an officer.'),
  fact('A former employee of a company is not barred for that reason alone.', 'A person who was ever employed by a company can never be its auditor.', 'The bar asks about the present: a person who is an officer or employee.'),
  fact('The members of a company cannot set a bar of section 141 aside, even by a vote of all of them.', 'A bar of section 141 falls away if all members of the company agree.', 'The Act says who is not eligible, and gives nobody the power to allow an exception.'),
];
const kinTf = tfTemplate({ id: 'U08.tf-people', conceptId: 'c2', difficulty: 'easy', facts: KIN, hints: ['Who holds which post now?', 'Which relatives and which posts does the Act name?'] });

const DECIDE: Scene[] = [
  scene('Firm S has partners Asha and Peter. Asha’s mother holds shares of ₹ 90,000 face value in Betwa Steel Ltd., and Peter’s son works there as a crane driver. Can the members appoint Firm S?', 'Yes, as neither the shares nor the job goes beyond the law', 'A relative may hold up to ₹ 1 lakh at face value. A crane driver is neither a director nor a key managerial person.', ['No, as the mother of a partner holds shares in the company', 'Applied the rule for the auditor to a relative.', 'A relative may hold securities up to the limit.'], ['No, as the son of a partner is employed by the company', 'Made the bar too wide.', 'Among relatives, only a director or a key managerial person counts.'], ['Yes, as ties of relatives never matter for a firm', 'Reached the right end by a wrong road.', 'They matter, but here they are within the limits.']),
  scene('Firm T has three partners. One of them, Kiran, owns 5 shares of ₹ 10 each in Pennar Glass Ltd. The members want Firm T as auditor. What is right?', 'Firm T is barred until Kiran no longer holds the shares', 'An auditor and a partner may hold no security at all. The limit of ₹ 1 lakh helps only relatives.', ['Firm T is eligible, as ₹ 50 is far below ₹ 1 lakh', 'Used the limit for relatives on a partner.', 'There is no smallest amount for a partner.'], ['Firm T is eligible, if Kiran does not sign the report', 'Moved the work to another partner.', 'The holding of a partner bars the firm, whoever signs.'], ['Firm T is barred for ever, as the shares were once held', 'Made the bar endless.', 'The bar lasts as long as the shares are held.']),
  scene('Mohan is a chartered accountant. Mohan’s sister is the chief financial officer of the holding company of Lohit Timber Ltd., but has no post in Lohit Timber Ltd. itself. Does section 141(3)(f) keep Mohan from auditing Lohit Timber Ltd.?', 'No, as this clause looks at posts in the audited company only', 'Clause (f) speaks of a relative who is a director or key managerial person of the company. Other clauses, on money and business, do reach the group. Mohan must still weigh independence.', ['Yes, as this clause covers a post anywhere in the group', 'Carried the group over from other clauses.', 'Clauses on securities, debts and business name the group. This one does not.'], ['Yes, as a sister may not work in finance at all', 'Went by the kind of work.', 'What counts is the post and the company.'], ['No, as a sister does not count as a relative under the Act', 'Reached the right end by a wrong road.', 'A sister is on the list of relatives.']),
  scene('Harpreet audits as an individual and shares an office with a lawyer. The lawyer is a director of Girna Textiles Ltd. The two are not partners and do not work for each other. Can Harpreet audit the company?', 'Yes, as sharing rooms makes nobody a partner', 'The Act bars partners and employees of an officer. An address in common is neither.', ['No, as the lawyer is an officer of the company', 'Moved the bar from the lawyer to a neighbour.', 'The lawyer is barred, and so are the lawyer’s partners and employees.'], ['No, as two professionals in one office count as a firm', 'Took a shared office for a firm.', 'A firm needs an agreement to share the profit of a business.'], ['Yes, as a director’s ties never matter for an auditor', 'Reached the right end by a wrong road.', 'A partner of a director would be barred.']),
  scene('Nandini has audited Cauvery Foods Ltd. for two years. In August, Nandini’s spouse becomes its managing director. What follows?', 'Nandini has to vacate the office, and a casual vacancy arises', 'A bar that arises after the appointment ends the office at once, under section 141(4).', ['Nandini may finish the term, but not be appointed again', 'Applied the bar to new appointments only.', 'Section 141(4) covers what happens after the appointment.'], ['Nandini may stay, if the board notes the marriage', 'Let the board waive a bar.', 'Nobody can waive the bars of section 141.'], ['The spouse has to give up the post, as the auditor came first', 'Turned the consequence round.', 'It is the auditor who vacates the office.']),
  scene('Firm V has 14 partners in five cities. The brother of a partner in Kochi is a director of Indus Ceramics Ltd. in Jaipur. The partner in Jaipur would do the audit. Can Firm V be appointed?', 'No, as the tie of one partner’s relative bars the firm', 'The Act looks at the tie, and not at distance or at who does the work.', ['Yes, as the partner in Jaipur has no relative there', 'Looked only at the partner who does the work.', 'The appointment is made to the firm as a whole.'], ['Yes, as the partner in Kochi will not see the accounts', 'Relied on keeping one partner out of the work.', 'The bar rests on the tie, and not on who sees the papers.'], ['No, as a firm of more than ten partners is too large', 'Invented a limit of size.', 'The Act sets no such limit for an audit.']),
  scene('Imran’s father-in-law is a director of Kosi Chemicals Ltd. Imran and the father-in-law belong to no common Hindu undivided family. Is this post alone a bar under the Act for Imran as auditor?', 'No, as a father-in-law is not on the Act’s list of relatives', 'The list names father, mother, son, daughter, their spouses, brother, sister and the spouse. Imran should still ask whether independence is seen to suffer.', ['Yes, as every relative by marriage is on the list', 'Made the list longer than it is.', 'Of relatives by marriage it names the spouse, a son’s wife and a daughter’s husband.'], ['Yes, as a director may have no contact with the auditor', 'Invented a ban on contact.', 'The Act looks at relation, employment, money and services.'], ['No, as a relative in the post of director is no bar at all', 'Reached the right end by a wrong road.', 'A relative on the list who is a director is a bar.']),
  scene('Gopal teaches accounts to the children of the managing director of Netravati Shipping Ltd. on Sundays and is paid for it by the managing director. The company offers Gopal its audit. What is the danger under section 141?', 'Gopal could be seen as employed by an officer of the company', 'A person in the employment of an officer is barred. Paid work for the managing director in private comes close to that, so the offer is best refused.', ['None, as teaching has nothing to do with accounts', 'Went by the kind of work.', 'The clause speaks of employment by an officer, whatever the work.'], ['None, as the pay does not come from the company', 'Looked at the company’s pay only.', 'Employment by an officer is a bar of its own.'], ['Gopal would become a relative of the managing director', 'Took familiarity for kinship.', 'The list of relatives is fixed by law.']),
  scene('Vimala is asked to audit Hemavati Cables Ltd. The husband of Vimala’s daughter holds shares of the company with a face value of ₹ 1,40,000. What is right?', 'Vimala is barred, as a relative holds more than ₹ 1 lakh', 'A daughter’s husband is on the list of relatives, and the face value is above ₹ 1 lakh.', ['Vimala is not barred, as in-laws are never relatives', 'Left the daughter’s husband off the list.', 'The list names the wife of a son and the husband of a daughter.'], ['Vimala is not barred, as the shares belong to somebody else', 'Looked at the auditor’s own holding only.', 'Holdings of relatives above the limit count as well.'], ['Vimala is barred, as a relative may hold no share at all', 'Reached the right end by a wrong road.', 'Up to ₹ 1 lakh of face value a relative may hold.']),
  scene('Firm W wants to audit a telephone company. All partners of Firm W have a telephone line of this company and pay the usual price. Is this a business relationship that bars the firm?', 'No, as they buy like any other customer', 'The rules leave out dealings in the ordinary course of the company’s business at a fair price, such as telephone, air travel, hospital or hotel services.', ['Yes, as each deal with the company is a bar', 'Overlooked the exception in the rules.', 'Usual purchases of a customer are left out.'], ['Yes, as several partners are customers', 'Counted heads.', 'The kind of the deal matters, and not the number.'], ['No, as business relationships are no bar', 'Reached the right end by a wrong road.', 'They are a bar, apart from the exceptions.']),
  scene('Sameer’s spouse has promised Dhansiri Tea Ltd. to pay ₹ 2,50,000 if a certain dealer does not pay the company. Sameer is offered the audit of the company. What is right?', 'Sameer is barred, as the guarantee exceeds ₹ 1 lakh', 'A guarantee for what a third person owes the company is a bar above ₹ 1 lakh, also if a relative gave it.', ['Sameer can accept, as the guarantee is below ₹ 5 lakh', 'Took the limit for debts.', 'For guarantees the limit is ₹ 1 lakh.'], ['Sameer can accept, as the dealer has always paid', 'Waited for the damage.', 'The guarantee itself is the tie.'], ['Sameer is barred, as relatives may give no guarantee at all', 'Reached the right end by a wrong road.', 'Up to ₹ 1 lakh it is no bar.']),
  scene('Rohan’s brother owes ₹ 4,80,000 to a subsidiary of Cauvery Foods Ltd. There is no other tie. Can Rohan be appointed as auditor of Cauvery Foods Ltd.?', 'Yes, as the debt is not above ₹ 5 lakh', 'A relative’s debt to the subsidiary counts, but the bar begins above ₹ 5 lakh.', ['No, as a relative owes money to the group', 'Overlooked the limit.', 'Only a debt above ₹ 5 lakh is a bar.'], ['No, as the limit for a debt is ₹ 1 lakh', 'Took the limit for securities and guarantees.', 'For debts it is ₹ 5 lakh.'], ['Yes, as debts to a subsidiary never count', 'Reached the right end by a wrong road.', 'Debts to a subsidiary count as well.']),
];
const decide = sceneTemplate({ id: 'U08.decide-the-case', conceptId: 'c2', difficulty: 'complex', scenes: DECIDE, hints: ['List each tie by itself, and test it against the clause that fits.'], conventions: [AS_IN_FORCE] });

// ---------------------------------------------------------------- c3

const HOLDERS = [
  { who: 'The spouse of', rel: true }, { who: 'A daughter of', rel: true }, { who: 'A brother of', rel: true }, { who: 'The mother of', rel: true }, { who: 'A partner of', rel: false }, { who: 'A partner in the firm of', rel: false },
] as const;
const holdingText = { ok: (f: number) => `Not barred, as the face value of ${rupees(f)} is within the limit`, over: (f: number) => `Barred, as the face value of ${rupees(f)} is above the limit`, okM: (m: number) => `Not barred, as the market value of ${rupees(m)} is within the limit`, overM: (m: number) => `Barred, as the market value of ${rupees(m)} is above the limit` };
const NONE_AT_ALL = 'Barred, as a partner of the auditor may not hold even one share';
const NO_REL = 'Barred, as a relative of the auditor may not hold even one share';
const OWN_ONLY = 'Not barred, as only the shares of the auditor in person are counted';
const holding = computedTextTemplate({
  id: 'U08.shares-of-relative-or-partner',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const h = rng.pick(HOLDERS);
    const face = rng.pick([10, 100]);
    const total = h.rel ? rng.pick([60_000, 75_000, 80_000, 90_000, 1_00_000, 1_20_000, 1_50_000, 1_80_000, 2_00_000]) : rng.pick([20_000, 40_000, 60_000, 80_000]);
    const n = total / face;
    const within = total <= LIMITS.relativeFace;
    const market = h.rel && !within ? (face * rng.pick([3, 4])) / 10 : face * rng.pick([2.5, 3, 4]);
    const mv = n * market;
    if (within === mv <= LIMITS.relativeFace && h.rel) return null;
    return {
      text: `${h.who} the auditor ${rng.pick(PEOPLE)} holds ${n.toLocaleString('en-IN')} equity shares of ₹ ${face} each in ${rng.pick(CLIENTS)} Ltd. Their market price is ₹ ${market} a share. Does this holding keep the auditor from being appointed by the company?`,
      conventions: ['No other bar applies.', AS_IN_FORCE],
      hints: ['Who holds the shares: a relative or a partner?', 'Which value does the rule name?'],
      working: h.rel
        ? [{ title: 'Face value', text: `${n.toLocaleString('en-IN')} × ₹ ${face} = ${rupees(total)}` }, { title: 'Limit for relatives', text: `Face value up to ${rupees(LIMITS.relativeFace)}. The market price plays no part.` }]
        : [{ title: 'Who holds the shares', text: 'It is a partner of the auditor. The limit for relatives does not help a partner, who may hold no security of the company.' }],
      explanation: h.rel ? `The face value is ${rupees(total)}, so the holding is ${within ? 'allowed' : 'too large'}.` : 'Neither the auditor nor a partner may hold any security of the company.',
      correct: h.rel ? (within ? holdingText.ok(total) : holdingText.over(total)) : NONE_AT_ALL,
      errors: h.rel
        ? [
            within ? err(holdingText.overM(mv), 'Took the market value.', 'The rule names the face value.', true) : err(holdingText.okM(mv), 'Took the market value.', 'The rule names the face value.', true),
            err(NO_REL, 'Applied the rule for the auditor to a relative.', 'A relative may hold securities up to the limit.'),
            err(OWN_ONLY, 'Left relatives out.', 'The Act counts the holdings of relatives too, and gives them a limit.'),
          ]
        : [
            err(holdingText.ok(total), 'Used the limit for relatives on a partner.', 'The limit helps only relatives.', true),
            mv > LIMITS.relativeFace ? err(holdingText.overM(mv), 'Used the limit for relatives, and the market value as well.', 'A partner is barred by any holding, whatever its value.') : err(holdingText.okM(mv), 'Used the limit for relatives, and the market value as well.', 'A partner is barred by any holding, whatever its value.'),
            err(OWN_ONLY, 'Left partners out.', 'The Act names the person, a relative and a partner.'),
          ],
    };
  },
  check(q) {
    const total = grab(q, /holds ([\d,]+) equity/) * grab(q, /shares of ₹ (\d+) each/);
    if (/^A partner/.test(q.prompt.text)) return NONE_AT_ALL;
    return total <= LIMITS.relativeFace ? holdingText.ok(total) : holdingText.over(total);
  },
});

const DEBTORS = ['The auditor', 'The spouse of the auditor', 'A partner of the auditor', 'A son of the auditor', 'A sister of the auditor'] as const;
const verdict = (x: number, limit: number) => (x > limit ? `Barred, as ${rupees(x)} is above the limit of ${rupees(limit)}` : `Not barred, as ${rupees(x)} is within the limit of ${rupees(limit)}`);
const debts = computedTextTemplate({
  id: 'U08.debt-or-guarantee',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const debt = rng.bool();
    const x = debt ? rng.pick([1.8, 2.5, 3, 3.6, 4.2, 4.8, 5, 5.4, 6, 7.5]) * LAKH : rng.pick([0.6, 0.8, 0.9, 1, 1.2, 1.5, 2, 2.4, 3, 4]) * LAKH;
    const [limit, other] = debt ? [LIMITS.debt, LIMITS.guarantee] : [LIMITS.guarantee, LIMITS.debt];
    const co = `${rng.pick(CLIENTS)} Ltd.`;
    const who = rng.pick(DEBTORS);
    const thing = debt ? 'debt' : 'guarantee';
    return {
      text: debt ? `${who} owes ${co} ${rupees(x)} on a loan. Is the auditor eligible for appointment by the company?` : `${who} has given ${co} a guarantee of ${rupees(x)} for what a dealer owes to the company. Is the auditor eligible for appointment by the company?`,
      conventions: ['No other bar applies.', AS_IN_FORCE],
      hints: ['Is it a debt of these persons, or a guarantee for somebody else’s debt?', 'The two have different limits.'],
      working: [{ title: `Limit for a ${thing}`, text: `More than ${rupees(limit)} bars the auditor. The limit is the same for the auditor, a relative and a partner.` }, { title: 'Compare', text: `${rupees(x)} is ${x > limit ? 'above' : 'not above'} ${rupees(limit)}.` }],
      explanation: `${verdict(x, limit)}.`,
      correct: verdict(x, limit),
      errors: [
        err(verdict(x, other), `Used the limit for a ${debt ? 'guarantee' : 'debt'}.`, `The limit for a ${thing} is ${rupees(limit)}.`, true),
        err(`Barred, as no ${thing} of any size is allowed under the Act`, 'Left out the limit.', `Only a ${thing} of more than ${rupees(limit)} is a bar.`),
        err(`Not barred, as a ${thing} plays no part in eligibility`, `Took a ${thing} for harmless.`, `A ${thing} above the limit does bar the auditor.`),
      ],
    };
  },
  check(q) { const x = grab(q, /₹ ([\d,]+)/); return verdict(x, /guarantee/.test(q.prompt.text) ? LIMITS.guarantee : LIMITS.debt); },
});

const MONEY: Fact[] = [
  fact('An auditor may not hold even one share of the company.', 'An auditor may hold shares of the company up to ₹ 1 lakh.', 'The limit of ₹ 1 lakh is for relatives only.'),
  fact('A relative’s holding is measured at face value.', 'A relative’s holding is measured at market value.', 'The rule names the face value, so a change of the price changes nothing.'),
  fact('A debt of a partner counts like a debt of the auditor.', 'A debt of a partner is no concern of the auditor.', 'The Act names the person, a relative and a partner side by side.'),
  fact('A debt owed to the company’s subsidiary counts as well.', 'Only a debt owed to the company itself is counted.', 'The Act extends the clause to the subsidiary, the holding and the associate company, and to other subsidiaries of the holding company.'),
  fact('A debt of exactly ₹ 5 lakh does not bar the auditor.', 'A debt of exactly ₹ 5 lakh bars the auditor.', 'The rule says “in excess of” ₹ 5 lakh.'),
  fact('A guarantee for a third person’s debt has the lower limit, ₹ 1 lakh.', 'A guarantee for a third person’s debt has the same limit as a debt, ₹ 5 lakh.', 'The rules fix ₹ 1 lakh for guarantees and ₹ 5 lakh for debts.'),
  fact('Debentures of the company are securities, like its shares.', 'Debentures of the company do not count, since they give no vote.', 'The Act speaks of securities, and not of shares or votes.'),
];
const moneyTrue = factTemplate({ id: 'U08.true-of-money-ties', conceptId: 'c3', difficulty: 'easy', about: 'money ties between auditor and company', facts: MONEY, hints: ['Keep apart: own holding, a relative’s holding, a debt, a guarantee.'] });

const matchLimits = matchTemplate({
  id: 'U08.match-tie-and-limit',
  conceptId: 'c3',
  difficulty: 'medium',
  intro: 'Match each fact about a chartered accountant with what section 141 and its rules allow, as in December 2026.',
  heads: ['Fact', 'What the law allows'],
  pairs: [
    ['Own shares in the company', 'None at all'],
    ['Shares of a relative in the company', 'Face value of ₹ 1 lakh at most'],
    ['Debt owed to the company', '₹ 5 lakh at most'],
    ['Company audits held at one time', '20 at most, some companies not counted'],
    ['Conviction for an offence of fraud', 'Appointment only after 10 years'],
    ['Relative buys too many shares', 'Time of 60 days to put it right'],
    ['Relative who is an ordinary worker', 'Allowed without any limit'],
  ],
  hints: ['Start with the one that allows nothing, and with the one that allows everything.'],
});

export const tieTemplates = asTwoMarks(who, signs, majority, persons, kinTf, decide, holding, debts, moneyTrue, matchLimits);
