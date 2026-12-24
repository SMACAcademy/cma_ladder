/**
 * D02 templates, second half: five principles of data ethics (c5), guarding privacy (c6) and who is who under the
 * Digital Personal Data Protection Act, 2023 (c7). Questions on the Act rest on its definitions (Section 2), in force
 * since 13 November 2025; no question asks for a date.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import {
  PERCENT_1, classifyTemplate, count, err, exact, fact, factTemplate, figureTemplate, item, sceneTemplate, statementsTemplate, twoMarks,
  type Fact, type Scene,
} from './D01.shared';

// ---------------------------------------------------------------- c5

const principle = classifyTemplate({
  id: 'D02.which-principle-is-broken',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    own: { label: 'Ownership', means: 'Ownership is broken when personal data are taken without the permission of the person they belong to.' },
    open: { label: 'Transparency', means: 'Transparency is broken when people are not told what is collected, how, and for what use.' },
    private: { label: 'Privacy', means: 'Privacy is broken when personal data reach people who have no right to see them.' },
    intent: { label: 'Intention', means: 'Intention is broken when the aim itself is to harm or to exploit, or when data are gathered without need.' },
    result: { label: 'Outcomes', means: 'The principle of outcomes is broken when a well-meant analysis hurts a group of people.' },
  },
  conventions: ['The five principles are: ownership (ask for permission), transparency (say what is done and why), privacy (keep others out), intention (mean well and take only what is needed), outcomes (see that no group is hurt).'],
  ask: 'Which principle of data ethics is most clearly broken?',
  hints: ['Was permission missing, was something hidden, did somebody else see it, was the aim bad, or was the result bad?'],
  items: [
    item('A firm says openly that it saves the number of everybody who phones it, to send offers. It asks nobody whether they agree.', 'own', 'open', 'The use is no secret, but the numbers belong to the callers, and nobody asked them.'),
    item('An app tells its users that it copies their list of contacts, but gives them no way to say no.', 'own', 'open', 'The users know of the copying, but nobody asked for their permission.'),
    item('A shop puts up a notice that it photographs each buyer for its own files. Buyers who object are photographed all the same.', 'own', 'intent', 'A photo of a person belongs to that person, and permission was refused.'),
    item('Users agree to give their location “to improve the service”. Nobody tells them that it is also sold to advertisers.', 'open', 'own', 'Permission was asked, but the real use was hidden.'),
    item('A website follows what visitors do on other sites. It does not say so anywhere.', 'open', 'private', 'People are not told what is being collected.'),
    item('An app changes the use of its members’ data and mentions it to no one.', 'open', 'intent', 'Members agreed to the old use and do not know of the new one.'),
    item('Salary details of all staff lie in a folder that anyone in the office can open.', 'private', 'open', 'People without a right to know can see them.'),
    item('A bank clerk reads the balance of a film star aloud at a party.', 'private', 'own', 'The bank may hold the data, but outsiders may not hear them.'),
    item('A laptop with patient files, without a password, is left in a taxi.', 'private', 'result', 'Anybody who finds it can read the files.'),
    item('A lender searches for people in deep trouble, to sell them loans that they cannot repay.', 'intent', 'result', 'The aim is to profit from weakness.'),
    item('A form for a library card asks for income and religion “in case it is useful one day”.', 'intent', 'open', 'Data are gathered without any need.'),
    item('A tool meant to pick good job seekers turns down most women, because it learned from old choices.', 'result', 'intent', 'The aim was good, and a group is hurt all the same.'),
    item('A fair-minded insurer prices by postal code. It turns out that one community pays far more for the same risk.', 'result', 'intent', 'Nobody meant it, but the effect falls on one group.'),
  ],
});

const ETHICS: Fact[] = [
  fact('Permission should be asked for before personal data are collected.', 'Permission may be asked for after the data have been used, if anybody complains.', 'The person decides about the data, and can do so only beforehand.'),
  fact('Agreeing that a firm may store one’s data is not agreeing that it may publish them.', 'A person who lets a firm store personal data has agreed to their publication.', 'Permission covers the use that was named, and no more.'),
  fact('A good aim does not excuse an analysis that hurts one group unfairly.', 'If the aim of an analysis is good, its effects need not be checked.', 'Harm that nobody meant is called disparate impact, and it has to be looked for.'),
  fact('Data that are not needed for the purpose should not be collected.', 'It is good practice to collect all personal data that can be had, in case they are useful later.', 'Each extra fact adds to the harm that a leak can do.'),
  fact('A notice about the use of data should be written so that ordinary people understand it.', 'A long notice in legal terms is the best way to be open with customers.', 'People can choose freely only if they understand what they agree to.'),
  fact('Client data given for an audit may not be used for selling, unless the client agrees.', 'Client data given for an audit may be used for any other work of the firm.', 'The data were given for one purpose.'),
  fact('Figures that a company must publish are open to all, but its other data may be confidential.', 'As companies publish yearly accounts, all their data are open to the public.', 'The law asks for certain reports. Prices to one customer or plans for a product are not among them.'),
  fact('Ethics asks what is right even where the law is silent.', 'Whatever the law does not forbid is ethical.', 'Law often follows practice after some years, and people can be hurt in the meantime.'),
  fact('A group that is missing from the data may be treated unfairly by the result.', 'A result cannot be unfair to people who are missing from the data.', 'A tool that has never seen their cases is likely to judge them badly.'),
];
const ethics = factTemplate({ id: 'D02.true-of-data-ethics', conceptId: 'c5', difficulty: 'easy', about: 'the ethical use of data', facts: ETHICS, hints: ['Put yourself in the place of the person whose data they are.'] });

const RIGHT: Scene[] = [
  {
    stem: 'A payroll firm holds the salary data of 300 companies. A newspaper offers money for “average pay by city, no names”. The contracts allow use for payroll only. What should the firm do?',
    correct: 'Ask the client companies first, and refuse if they do not agree',
    wrong: [
      err('Sell the averages, since no name is given', 'Took the absence of names for permission.', 'The data were given for one use, and a sale is another.', true),
      err('Sell them and tell the clients afterwards', 'Asked too late.', 'Permission has to come before the use.'),
      err('Give the averages free of charge, so that no profit is made', 'Thought that only a profit is wrong.', 'Without permission the use is wrong at any price.'),
    ],
    why: 'The limit is the purpose for which the data were given. A new purpose needs new permission.',
  },
  {
    stem: 'A model for home loans refuses twice as many people from one district as from others with the same income. Nobody planned this. What is the right step?',
    correct: 'Find the cause and put it right before the model is used again',
    wrong: [
      err('Go on as before, since nobody in the firm meant any harm', 'Looked at the aim and not at the effect.', 'People are refused all the same.', true),
      err('Hide the district from the report on the model', 'Hid the problem.', 'The refusals would go on unseen.'),
      err('Approve every loan from that district', 'Put a new unfairness for the old one.', 'Loans should follow the ability to repay.'),
    ],
    why: 'Outcomes count as well as intentions. An unfair effect has to be found, explained and removed.',
  },
  {
    stem: 'A shop wants to learn which products people look at, by cameras that follow their eyes. What does openness ask for?',
    correct: 'A clear sign at the door: what is filmed, and why',
    wrong: [
      err('Nothing, as customers can see the cameras', 'Took a visible camera for an explanation.', 'People expect cameras against theft, not the study of their eyes.', true),
      err('A line about it in the yearly report of the company', 'Told people who are not in the shop.', 'Customers do not read the report before they enter.'),
      err('An answer to anybody who asks at the till', 'Left it to the customer to find out.', 'Nobody asks about what nobody knows.'),
    ],
    why: 'People must know what is collected and why before it happens, so that they can choose.',
  },
  {
    stem: 'A clinic wants to study waiting times. Its file has names, illnesses, addresses, and times of arrival and treatment. What should go to the analyst?',
    correct: 'Only the times, with a number in place of each name',
    wrong: [
      err('The whole file, as the analyst is an honest person', 'Trusted where no trust was needed.', 'Data that are not needed should not be passed on, however honest the reader.', true),
      err('Names and illnesses, without the times', 'Left out the only facts that are needed.', 'Waiting times cannot be studied without the times.'),
      err('Nothing, as patient data can never be used', 'Took privacy for a ban on all use.', 'The times can be studied without showing who the patients are.'),
    ],
    why: 'Take what the purpose needs and leave the rest. This limits the harm if something goes wrong.',
  },
  {
    stem: 'A finance officer finds that a colleague sends customer lists to a friend’s firm. The colleague says, “They are only phone numbers.” What is right?',
    correct: 'Report it to the person in charge of data protection',
    wrong: [
      err('Let it pass, since phone numbers are harmless', 'Made light of personal data.', 'The customers did not give their numbers to that firm.', true),
      err('Ask the friend’s firm to pay for the lists', 'Turned a leak into a sale.', 'A price does not replace the permission of the customers.'),
      err('Put the names of the colleague and the customers on the notice board', 'Broke privacy once more.', 'A leak is dealt with by those in charge, not in public.'),
    ],
    why: 'Personal data have left the firm without permission. Those in charge must know, to stop it and to warn the people concerned.',
  },
  {
    stem: 'A mobile wallet knows from spending patterns that some users gamble heavily. The marketing team suggests offers of quick loans to them. What should management say?',
    correct: 'No: the plan would profit from people’s weakness',
    wrong: [
      err('Yes, if the loans carry a high rate for the risk', 'Took a price for an excuse.', 'A higher rate makes the harm greater.', true),
      err('Yes, as the users agreed to the terms of the wallet', 'Stretched the permission.', 'They did not agree to have a weakness used against them.'),
      err('Yes, but only at night, when few will notice', 'Hid a wrong in place of dropping it.', 'What has to be hidden from users is seldom right.'),
    ],
    why: 'The principle of intention asks whether the aim is fair to the people whose data are used.',
  },
  {
    stem: 'A firm wants to use old customer records for a new purpose: training a program that sets prices. Customers had agreed to “service and billing”. What is needed?',
    correct: 'A fresh request that names the new purpose',
    wrong: [
      err('Nothing, as the records belong to the firm by now', 'Took holding data for owning them.', 'The firm keeps them for the customers’ service, and not for any use it likes.', true),
      err('A larger computer to hold the records safely', 'Answered another question.', 'Safety is needed too, but it gives no permission.'),
      err('A new name for the old purpose, so that it covers prices', 'Played with words.', 'Customers must understand what they agree to.'),
    ],
    why: 'Permission is given for a purpose. When the purpose changes, people must be asked again.',
  },
  {
    stem: 'A survey promises that replies are anonymous. The file shows department, age and post of each person. In a department of four, everybody can be recognised. What should be done?',
    correct: 'Report only groups large enough to hide each person',
    wrong: [
      err('Nothing, as no names are in the file', 'Took missing names for anonymity.', 'Age and post point to one person in so small a group.', true),
      err('Tell the four people that their replies are known', 'Broke the promise and stopped there.', 'The promise can still be kept by joining small groups.'),
      err('Send the file only to their manager', 'Gave it to the reader who matters most to them.', 'The manager is the one from whom they were promised protection.'),
    ],
    why: 'Several harmless facts together can name a person. Small groups are therefore joined or left out.',
  },
];
const right = sceneTemplate({ id: 'D02.what-is-right-to-do', conceptId: 'c5', difficulty: 'medium', scenes: RIGHT, hints: ['Would the people concerned agree, if they knew all about it?'] });

const GROUPS = [
  ['from towns', 'from villages', 'loan', 'A lender'], ['under 40 years', 'of 40 years or more', 'insurance', 'An insurer'],
  ['with a degree', 'without a degree', 'job interview', 'A recruiter'], ['with a salary', 'who are self-employed', 'credit card', 'A card company'],
] as const;
const gap = figureTemplate({
  id: 'D02.gap-between-two-groups',
  conceptId: 'c5',
  difficulty: 'medium',
  format: { ...PERCENT_1, text: (n) => `${toDecimals(n, 1)} percentage points`, roundingNote: 'Gaps in the options are rounded to one decimal place.' },
  build(rng) {
    const [a, b, what, who] = rng.pick(GROUPS);
    const [na, nb] = [rng.step(400, 1600, 200), rng.step(200, 1200, 100)];
    const [pa, pb] = [rng.int(52, 85), rng.int(25, 60)];
    const [ya, yb] = [(na * pa) / 100, (nb * pb) / 100];
    if (na === nb || pa - pb < 8 || !exact(ya) || !exact(yb)) return null;
    return {
      text: `${who} uses a program to decide who gets a ${what}`.replace('gets a insurance', 'gets insurance') + '. To see whether it treats two groups alike, the results are laid side by side. By how much does the rate of approval of the second group lie below that of the first?',
      tables: [table(['Applicants', 'Applied', 'Approved'], [[a, count(na), count(ya)], [b, count(nb), count(yb)]])],
      hints: ['Numbers approved cannot be compared, as the groups differ in size.', 'Find the rate of each group first.'],
      working: [
        { title: `Rate of applicants ${a}`, text: `${count(ya)} ÷ ${count(na)} = ${pa}%` },
        { title: `Rate of applicants ${b}`, text: `${count(yb)} ÷ ${count(nb)} = ${pb}%` },
        { title: 'Gap', text: `${pa}% - ${pb}% = ${pa - pb} percentage points` },
      ],
      explanation: `The rates are ${pa}% and ${pb}%. A gap of ${pa - pb} points does not prove unfairness, but it calls for an explanation.`,
      answer: pa - pb,
      errors: [
        err(((pa - pb) / pa) * 100, 'Worked out the fall as a share of the first rate.', 'That is a percentage change. The gap in points is the plain difference of the two rates.', true),
        err(((ya - yb) / na) * 100, 'Took the difference in numbers over the first group.', 'Each group has to be measured on its own size.'),
        err((ya / (ya + yb) - yb / (ya + yb)) * 100, 'Compared shares of all the approvals.', 'These depend on how many applied from each group.'),
        err(pb, 'Gave the rate of the second group.', 'The question asks for the difference of the two rates.'),
        err(pa - ((ya + yb) / (na + nb)) * 100, 'Compared the first group with everybody.', 'It is to be compared with the second group.'),
      ],
    };
  },
  check: (q) => {
    const rate = (r: number) => { const c = q.prompt.tables?.[0]?.rows[r] ?? []; const [x, y] = [1, 2].map((i) => Number((c[i] ?? '').replace(/,/g, ''))) as [number, number]; return (y / x) * 100; };
    return rate(0) - rate(1);
  },
});

// ---------------------------------------------------------------- c6

const guard = classifyTemplate({
  id: 'D02.which-safeguard',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    encrypt: { label: 'Encryption', means: 'Encryption turns data into a code that can be read only with a key.' },
    rights: { label: 'Access rights by duty', means: 'Access rights let each person open only what the work needs.' },
    factor: { label: 'Two-factor authentication', means: 'Two-factor authentication asks for a second proof of who you are, besides the password.' },
    hide: { label: 'De-identification', means: 'De-identification takes out or replaces what points to a person.' },
    less: { label: 'Collecting less', means: 'Collecting less means not asking for what the purpose does not need.' },
    copy: { label: 'Back-up copies', means: 'Back-up copies bring data back after a loss. They keep nobody out.' },
  },
  ask: 'Which safeguard is described, or is needed most?',
  hints: ['Does it hide the content, limit the readers, prove who somebody is, hide the person, avoid the data, or bring them back?'],
  items: [
    item('A stolen disk is useless to the thief, since its content looks like nonsense without the key.', 'encrypt', 'hide', 'The data are still there, but in a code.'),
    item('Card numbers are scrambled before they travel from the shop to the bank, and unscrambled there.', 'encrypt', 'factor', 'Whoever listens on the way cannot read them.'),
    item('A salesperson can see the orders of customers, but not the salaries of staff.', 'rights', 'factor', 'Each person sees only what the work needs.'),
    item('In a hospital the kitchen staff can open the diet list and not the medical history.', 'rights', 'hide', 'The door is open only as far as the duty goes.'),
    item('After the password, the system asks for a number sent to the phone.', 'factor', 'encrypt', 'A stolen password alone does not open the door.'),
    item('To enter the accounts from home, staff need a password and a fingerprint.', 'factor', 'rights', 'Two proofs of different kinds are asked for.'),
    item('Before a file goes to researchers, names are replaced by numbers and birth dates by years.', 'hide', 'encrypt', 'The facts can be read, but the persons can no longer be told easily.'),
    item('A bank studies spending by age group, with account numbers and addresses taken out.', 'hide', 'less', 'What points to a person has been removed from data already held.'),
    item('A shop stops asking for the date of birth of people who only buy a kettle.', 'less', 'hide', 'What is not collected cannot leak.'),
    item('A visitors’ form is cut from fourteen questions to four, as nobody used the others.', 'less', 'rights', 'Only what the purpose needs is asked for.'),
    item('After a fire in the server room, work goes on the next day from files kept in another town.', 'copy', 'encrypt', 'A second copy was kept in another place.'),
    item('An attacker locks all files of a firm. It brings them back from a disk that is not on the network.', 'copy', 'rights', 'The spare copy was out of the attacker’s reach.'),
  ],
});

const PRIVACY: Fact[] = [
  fact('Taking out names may not be enough to hide who people are.', 'A file without names can never be traced to a person.', 'Post, age and PIN code together may point to one person only.'),
  fact('Encryption protects data even if the disk is stolen.', 'Encryption stops a disk from being stolen.', 'The thief has the disk but cannot read it without the key.'),
  fact('Personal data should be deleted when the purpose is over and no law asks for them to be kept.', 'Personal data should be kept for ever, once they have been collected.', 'Old data have no use for the person, and they can still leak.'),
  fact('Many leaks come from careless or dishonest people inside, not only from attackers outside.', 'Leaks come only from attackers outside, so staff need no training.', 'A file sent to the wrong address is a leak as well.'),
  fact('Security and privacy are not the same: data may be safely locked and still be used wrongly.', 'Data that are safely locked are always used rightly.', 'Privacy also asks for what purpose those inside use them.'),
  fact('A leak should be reported at once to those who can limit the harm.', 'A leak is best kept quiet until it has been forgotten.', 'People can change passwords and block cards only if they know.'),
  fact('An outside firm that processes personal data must also protect them.', 'Once data are passed to an outside firm, nobody has to protect them any more.', 'The danger to the person is the same wherever the data lie.'),
  fact('De-identified data can still be useful for studying groups.', 'Data without names are of no use for any study.', 'Averages and patterns by age or region need no names.'),
];
const privacyMix = statementsTemplate({ id: 'D02.statements-on-privacy-and-ethics', conceptId: 'c6', difficulty: 'complex', about: 'privacy and the ethical use of data', facts: [...PRIVACY, ...ETHICS.slice(2, 8)], hints: ['Look for words such as “never”, “always”, “only” and “any”.'] });

// ---------------------------------------------------------------- c7

const ACT_NOTE = 'Use the terms of the Digital Personal Data Protection Act, 2023.';
const who = classifyTemplate({
  id: 'D02.who-is-who-under-the-act',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    principal: { label: 'Data Principal', means: 'A Data Principal is the individual to whom the personal data relate.' },
    fiduciary: { label: 'Data Fiduciary', means: 'A Data Fiduciary decides why and how personal data are processed.' },
    processor: { label: 'Data Processor', means: 'A Data Processor handles personal data on behalf of a Data Fiduciary.' },
    manager: { label: 'Consent Manager', means: 'A Consent Manager is registered with the Data Protection Board and helps people to give, review and withdraw consent in one place.' },
  },
  conventions: [ACT_NOTE],
  ask: 'What is this person or body, in relation to the personal data described?',
  hints: ['Whose data are they? Who decides on their use? Who only works to order?'],
  items: [
    item('Ritu, whose address and orders are kept by an online shop', 'principal', 'fiduciary', 'The data are about Ritu.'),
    item('A patient whose test results are stored by a laboratory', 'principal', 'processor', 'The results relate to the patient.'),
    item('An employee whose bank account number is in the payroll file', 'principal', 'manager', 'The number relates to the employee.'),
    item('An online shop that decides to collect addresses in order to deliver goods', 'fiduciary', 'processor', 'The shop settles the purpose and the way.'),
    item('A bank that decides which facts to ask of its borrowers, and what to use them for', 'fiduciary', 'principal', 'The bank decides why and how the facts are processed.'),
    item('A school that keeps marks and attendance of its students for its own reports', 'fiduciary', 'processor', 'The school sets the purpose of the record.'),
    item('A firm that prints salary slips for a company, from the company’s file and by its orders', 'processor', 'fiduciary', 'It works on behalf of the company and sets no purpose of its own.'),
    item('A call centre that phones a bank’s customers from a list, exactly as the bank directs', 'processor', 'fiduciary', 'The bank decides, and the call centre carries out.'),
    item('A cloud company that stores the member list of a club and does nothing else with it', 'processor', 'principal', 'It keeps the data on behalf of the club.'),
    item('A registered platform on which people see and withdraw the permissions given to many firms', 'manager', 'processor', 'It is a single point of contact for consent.'),
    item('A body registered with the Data Protection Board, through which users review their consents', 'manager', 'fiduciary', 'Managing consent for the user is its whole work.'),
  ],
});

const LAW: Fact[] = [
  fact('Under the Act, personal data are data about an individual who can be identified by them or in relation to them.', 'Under the Act, personal data are only data that the individual has marked as secret.', 'A phone number or an address is personal data even if many people know it.'),
  fact('The sales figures of a company, with no mention of any individual, are not personal data.', 'The sales figures of a company are personal data of the company.', 'Personal data are about individuals who can be identified.'),
  fact('A firm that hands its payroll to an outside agency remains the Data Fiduciary for it.', 'A firm that hands its payroll to an outside agency is no longer the Data Fiduciary for it.', 'The firm still decides the purpose. The agency only works on its behalf.'),
  fact('Storing personal data is a form of processing them.', 'Storing personal data is not processing, as long as nobody reads them.', 'The Act counts collection, storage, use, sharing and erasure, by wholly or partly automated means, as processing.'),
  fact('One body can be a Data Fiduciary for some data and a Data Processor for others.', 'A body is either a Data Fiduciary or a Data Processor, and can never be both.', 'A payroll agency decides on the data of its own staff, and works to order on those of its clients.'),
  fact('For a child, the term Data Principal includes the parents or the lawful guardian.', 'For a child, there is no Data Principal, as a child cannot sign.', 'The parents or the guardian act for the child, whose data are protected too.'),
  fact('The Act is about personal data in digital form.', 'The Act is about every kind of business data, such as prices and stock levels.', 'Its name says so: digital personal data.'),
  fact('The Data Protection Board of India is set up by the Act to deal with breaches of it.', 'Breaches of the Act are dealt with by the stock exchanges.', 'The Act gives this work to a Board of its own.'),
];
const law = factTemplate({ id: 'D02.true-of-the-act', conceptId: 'c7', difficulty: 'medium', about: 'the Digital Personal Data Protection Act, 2023', facts: LAW, hints: ['Is a living person identified? Who decides on the purpose?'] });
const lawMix = statementsTemplate({ id: 'D02.statements-on-the-act', conceptId: 'c7', difficulty: 'complex', about: 'the Digital Personal Data Protection Act, 2023', facts: LAW, hints: ['Go back to three questions: whose data, who decides, who works to order?'] });

export const ethicsTemplates: Template[] = [principle, ethics, right, gap, guard, privacyMix, who, law, lawMix].map((t) => twoMarks(t as Template) as Template);
