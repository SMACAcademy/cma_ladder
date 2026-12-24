/** T22 word templates on the ISO 9000 family, its seven principles, certificates and audits, and the standard for the environment. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './T28.shared';

type Std = 'words' | 'rules' | 'guide' | 'green';
const standard = classifyTemplate<Std>({
  id: 'T22.which-standard',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    words: { label: 'ISO 9000', means: 'It explains the basic ideas and the terms of quality management.' },
    rules: { label: 'ISO 9001', means: 'It states what a quality management system must fulfil. Firms are certified to it.' },
    guide: { label: 'ISO 9004', means: 'It gives guidance on lasting success, beyond what must be fulfilled.' },
    green: { label: 'ISO 14001', means: 'It states what an environmental management system must fulfil.' },
  },
  ask: 'Which standard fits?',
  hints: ['Is it about terms, about requirements, about guidance, or about the environment?'],
  items: [
    item('Two managers argue about the exact meaning of the word “quality”. They look for the standard with the terms.', 'words', 'rules', 'The standard with the vocabulary settles it.'),
    item('A trainer wants to teach the seven principles of quality management and their meaning.', 'words', 'guide', 'The principles are set out in the standard on fundamentals.'),
    item('Before a firm builds its system, its staff should learn the basic ideas and the vocabulary.', 'words', 'rules', 'Fundamentals and vocabulary come first.'),
    item('A translator needs the official terms of quality management.', 'words', 'guide', 'The terms are defined there.'),
    item('A buyer accepts only suppliers whose quality management system has been certified.', 'rules', 'words', 'In its family, this standard holds the requirements for a certificate.'),
    item('An auditor compares the system of a pump maker with the requirements for quality management, clause by clause.', 'rules', 'guide', 'An audit needs requirements that can be fulfilled or not.'),
    item('A school wants a certificate that its processes are managed so that they meet the needs of its pupils.', 'rules', 'green', 'The requirements fit any kind of organisation, a school too.'),
    item('A bakery hangs a new certificate for its quality management system on the wall.', 'rules', 'words', 'A certificate for quality is given to the standard with the requirements.'),
    item('A firm has held its quality certificate for years. It now looks for advice on how to be successful in the long run.', 'guide', 'rules', 'This is guidance that goes beyond the requirements.'),
    item('A board wants to judge by itself how mature its organisation is. No certificate is needed.', 'guide', 'rules', 'The standard for lasting success helps with such a self-assessment.'),
    item('A manager asks for advice, not for requirements, on how to serve all interested parties for many years.', 'guide', 'words', 'It is a guide. Nobody can be certified to it.'),
    item('A consultant recommends a standard that nobody can be certified to, but that helps a good firm to last.', 'guide', 'words', 'It advises and does not demand.'),
    item('A tannery wants to manage its waste water in a planned way and have this certified.', 'green', 'rules', 'The effects on the environment are the subject here.'),
    item('A buyer asks how a supplier keeps harm to air, water and soil low.', 'green', 'rules', 'This belongs to environmental management.'),
    item('A cement works sets aims for dust and noise and has its system for this audited.', 'green', 'guide', 'Dust and noise are effects on the environment.'),
    item('A hotel wants to use less water and energy, year after year, and show it with a certificate.', 'green', 'rules', 'The use of resources belongs to environmental management.'),
  ],
});

type P1 = 'customer' | 'process' | 'evidence' | 'relations';
const principles = classifyTemplate<P1>({
  id: 'T22.which-principle',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    customer: { label: 'Customer focus', means: 'The aim is to meet what customers need and to exceed what they expect.' },
    process: { label: 'Process approach', means: 'Activities are managed as linked processes and not as separate tasks.' },
    evidence: { label: 'Evidence-based decision making', means: 'Decisions rest on the analysis of data.' },
    relations: { label: 'Relationship management', means: 'The firm looks after its relations with suppliers and other interested parties.' },
  },
  ask: 'Which principle of quality management does this follow most of all?',
  hints: ['What stands in the centre: the buyer, the flow of work, the data, or partners?'],
  items: [
    item('A lift maker asks the users of its lifts each year what annoys them, and changes its plans accordingly.', 'customer', 'evidence', 'The needs of the users guide the plans.'),
    item('A phone shop checks after each repair whether the buyer is content.', 'customer', 'relations', 'What the customer feels is the measure.'),
    item('Before it designs a stool, a firm studies how cooks sit and stand at work.', 'customer', 'process', 'The design begins with the needs of the user.'),
    item('A bank rewrites its letters after customers have said that they do not understand them.', 'customer', 'relations', 'The letters are fitted to the reader.'),
    item('A works draws the way of an order through sales, design, stores and production, and names one person for the whole way.', 'process', 'relations', 'The steps are managed as one chain.'),
    item('A hospital looks at the whole stay of a patient and not at each ward alone.', 'process', 'customer', 'The steps are seen as linked.'),
    item('For each main activity, a firm lays down the input, the output, the risks and the measure.', 'process', 'evidence', 'Activities are described and steered as processes.'),
    item('Paint shop and assembly plan together, as the output of one is the input of the other.', 'process', 'relations', 'The link between two steps inside the firm is managed.'),
    item('A team tests three glues, compares the figures, and only then chooses one.', 'evidence', 'process', 'The choice rests on measured results.'),
    item('The board refuses to change the design on a rumour and has the returns counted first.', 'evidence', 'customer', 'Facts come before the decision.'),
    item('A firm checks whether its gauges are right before it draws conclusions from the readings.', 'evidence', 'process', 'Good decisions need data that one can trust.'),
    item('A manager wants the figures of twelve months before deciding on a new oven.', 'evidence', 'customer', 'The decision is to rest on data.'),
    item('A car maker shares its sales forecast with its suppliers and trains their staff.', 'relations', 'process', 'Both sides gain from open and lasting relations.'),
    item('A dairy signs agreements for five years with farmers and helps them to cool the milk.', 'relations', 'customer', 'The farmers are treated as partners.'),
    item('A builder meets its neighbours, the authorities and its bank regularly to hear their concerns.', 'relations', 'customer', 'These are interested parties that can affect its success.'),
    item('A firm looks for the cause of late deliveries together with its transport partner.', 'relations', 'evidence', 'The trouble is solved together with a partner.'),
  ],
});

type P2 = 'lead' | 'people' | 'improve' | 'customer';
const leading = classifyTemplate<P2>({
  id: 'T22.leaders-people-or-improvement',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    lead: { label: 'Leadership', means: 'Leaders set one direction and create the conditions to follow it.' },
    people: { label: 'Engagement of people', means: 'Able and trusted people at all levels take part.' },
    improve: { label: 'Improvement', means: 'The firm goes on getting better.' },
    customer: { label: 'Customer focus', means: 'The aim is to meet what customers need.' },
  },
  ask: 'Which principle of quality management does this show most of all?',
  hints: ['Who acts here, and with what aim?'],
  items: [
    item('The head of a mill explains to all staff where the firm wants to be in three years, and gives money for it.', 'lead', 'people', 'Direction and means come from the top.'),
    item('To set an example for all staff, the director gives up a bonus and stops a lot of doubtful goods.', 'lead', 'customer', 'The example of the top shows what counts.'),
    item('Three managers give different orders. The board ends this with one policy and one set of aims.', 'lead', 'improve', 'One direction for all is the task of leaders.'),
    item('The board fixes a policy for quality and checks each quarter whether the means for it are enough.', 'lead', 'improve', 'Policy and means are the duty of the top.'),
    item('Operators receive training and may then set their machines themselves.', 'people', 'lead', 'Skill and trust let people take part.'),
    item('Cleaners, clerks and engineers sit in one group and speak freely about mistakes.', 'people', 'improve', 'People at all levels are involved.'),
    item('A firm asks each worker how the own work affects the product, and thanks for good ideas in public.', 'people', 'customer', 'People see their share and feel valued.'),
    item('A hotel lets its staff at the desk solve small troubles of guests without asking.', 'people', 'lead', 'Staff are given the power to act.'),
    item('Faults have fallen from 3% to 1%. The team sets the next aim at 0.5%.', 'improve', 'lead', 'A reached aim is followed by a new one.'),
    item('After each audit, the works removes the causes of what was found, not only the signs.', 'improve', 'people', 'Lessons from audits make the system better.'),
    item('A laundry tries out a small change every month and keeps what works.', 'improve', 'people', 'Many small steps make the firm better.'),
    item('A firm replaces its paper forms by a completely new process, as small steps no longer help.', 'improve', 'lead', 'A large step can be improvement too.'),
    item('A shoe firm measures the feet of a thousand buyers before it plans its sizes.', 'customer', 'improve', 'The needs of buyers come first.'),
    item('A garage calls each driver a week after the repair and asks whether all is well.', 'customer', 'people', 'The view of the customer is what counts.'),
    item('A maker of school books lets pupils test a book before it is printed.', 'customer', 'people', 'The users judge the product.'),
    item('A bus firm changes its times after it has asked its passengers when they begin work.', 'customer', 'improve', 'The service follows the needs of the users.'),
  ],
});

type Audit = 'own' | 'buyer' | 'body' | 'accredit';
const audits = classifyTemplate<Audit>({
  id: 'T22.who-audits-whom',
  conceptId: 'c8',
  difficulty: 'medium',
  cats: {
    own: { label: 'Internal audit', means: 'The firm examines its own system.' },
    buyer: { label: 'Audit by a customer', means: 'A buyer examines the system of its supplier.' },
    body: { label: 'Certification audit', means: 'An independent body examines a firm and may give a certificate.' },
    accredit: { label: 'Accreditation', means: 'A recognised authority examines the certification bodies themselves.' },
  },
  ask: 'What is this called?',
  hints: ['Who examines, who is examined, and does a certificate come out of it?'],
  items: [
    item('A clerk from sales, trained for it, examines the stores of the same firm and reports to the head.', 'own', 'buyer', 'Examiner and examined belong to the same firm.'),
    item('Twice a year, staff of a mill check whether other departments of the mill follow the written rules.', 'own', 'body', 'The firm looks at itself.'),
    item('Before an outside body comes, a dairy has its own people test the system.', 'own', 'body', 'The dairy examines its own work first.'),
    item('A firm hires an outside expert to examine its system for its own management.', 'own', 'body', 'The audit is made for the firm itself. That an outsider does the work does not change this.'),
    item('A car maker sends two experts to a maker of springs before it places an order.', 'buyer', 'own', 'The buyer wants to know its supplier.'),
    item('An airline examines the kitchen that cooks its meals.', 'buyer', 'body', 'The kitchen is a supplier of the airline.'),
    item('A chain of shops visits a sewing works to see how it checks its seams, as agreed in the contract.', 'buyer', 'own', 'The customer uses a right from the contract.'),
    item('A hospital inspects the cold store of the firm that delivers its medicine.', 'buyer', 'accredit', 'The hospital is the customer.'),
    item('An independent body spends three days in a pump works and compares its system with ISO 9001.', 'body', 'buyer', 'It decides whether a certificate can be given.'),
    item('One year after the certificate, the independent body comes back and looks at a part of the system.', 'body', 'own', 'Regular visits belong to the certificate.'),
    item('Neither the firm nor its buyers, but a neutral body examines the system and confirms that it meets the standard.', 'body', 'accredit', 'Neutrality gives the certificate its worth.'),
    item('Before a certificate runs out after three years, the outside body examines the whole system anew.', 'body', 'own', 'This leads to the next certificate.'),
    item('A national board checks whether a body that gives certificates works competently and without bias.', 'accredit', 'body', 'Here the certifier itself is examined.'),
    item('A certification body must show that its auditors are trained and independent, in order to be recognised.', 'accredit', 'body', 'The recognition of the certifier is the subject.'),
    item('A buyer doubts a certificate. It asks who has examined the body that issued it.', 'accredit', 'body', 'Trust in the certifier comes from this step.'),
    item('A body that wants to certify quality systems applies to a national authority to be recognised.', 'accredit', 'body', 'The authority confirms its competence.'),
  ],
});

const FAMILY: Fact[] = [
  fact('In the ISO 9000 family, firms are certified to ISO 9001.', 'Firms can choose whether they are certified to ISO 9000 or to ISO 9004.', 'ISO 9000 explains terms, and ISO 9004 gives guidance. The requirements stand in ISO 9001.'),
  fact('ISO 9001 fits organisations of any size and kind.', 'ISO 9001 is meant for large factories only.', 'Schools, clinics and shops use it as well.'),
  fact('ISO 9001 deals with the way in which a firm manages quality.', 'ISO 9001 lays down the features of each product.', 'It is a standard for systems. Features of products are fixed elsewhere.'),
  fact('ISO 9000 names seven principles of quality management.', 'ISO 9000 names fourteen principles of quality management.', 'They run from customer focus to relationship management. Older books still name eight.'),
  fact('ISO is a body whose members are the standards organisations of many countries.', 'ISO is an office of the European Union.', 'The Bureau of Indian Standards is the member for India.'),
  fact('ISO 9002 and ISO 9003 were given up in 2000.', 'A firm without its own design is certified to ISO 9002 today.', 'Since then, ISO 9001 alone holds the requirements. What does not apply to a firm can be left out with a reason.'),
  fact('ISO standards are looked at again from time to time and revised.', 'An ISO standard stays the same for ever, once it is published.', 'ISO 9001 was first published in 1987. It was renewed in 1994, 2000, 2008, 2015 and 2026.'),
  fact('ISO 9001 asks the top management to answer for the quality system.', 'ISO 9001 lets the top management hand over all duties to one officer.', 'Leadership is a chapter of the standard.'),
  fact('ISO 9001 asks firms to think about risks before they do harm.', 'ISO 9001 deals only with faults that have already happened.', 'Planning includes risks and opportunities.'),
  fact('ISO 9001 and ISO 14001 are built alike and can be used together.', 'A firm that uses ISO 9001 may not use ISO 14001.', 'Both follow the same order of chapters, so one system can serve both.'),
  fact('The Bureau of Indian Standards publishes ISO 9001 as an Indian Standard.', 'India has a quality standard of its own and does not use ISO 9001.', 'It carries the number IS/ISO 9001.'),
  fact('ISO 9004 is a guide for organisations that want lasting success.', 'ISO 9004 holds stricter requirements for a second certificate.', 'It advises and does not demand.'),
];

const CERT: Fact[] = [
  fact('Certificates are given by independent certification bodies.', 'Certificates are given by ISO itself.', 'ISO writes the standards. It does not examine firms.'),
  fact('ISO 9001 is voluntary, unless a contract or a rule asks for it.', 'Each firm must have a certificate to ISO 9001 by law.', 'Many firms use the standard without a certificate.'),
  fact('A certificate to ISO 9001 speaks about the system of a firm, not about a product.', 'A certificate to ISO 9001 proves that each product is free of faults.', 'For this reason it may not be printed on a product as a mark of its quality.'),
  fact('After the certificate, the body comes back for regular audits.', 'Once given, a certificate is valid for ever.', 'It usually runs for three years, with visits in between.'),
  fact('A certificate can be withdrawn.', 'A certificate can never be taken away.', 'This happens if serious faults of the system are not put right.'),
  fact('A certificate can help a firm to be accepted as a supplier.', 'Buyers take no notice of a certificate.', 'Many buyers ask for it before they look at an offer.'),
  fact('A firm should find and remove weak points in an internal audit before the outside body comes.', 'A firm needs no internal audit, as the outside body finds all weak points.', 'Internal audits are a requirement of the standard.'),
  fact('An auditor looks at what is done, and not only at what is written.', 'An auditor looks only at the written papers.', 'Papers that nobody follows do not fulfil the standard.'),
  fact('A certificate names the activities and places for which it is valid.', 'A certificate of one works is valid for all firms of the owner.', 'This is called its scope. A buyer should read it.'),
  fact('A certified firm may keep its records on paper or on screen.', 'A certified firm must keep all its records on paper.', 'The standard asks for information that is under control, in any form.'),
  fact('A very small firm can be certified.', 'A firm needs at least 50 workers for a certificate.', 'The effort of the audit is fitted to the size of the firm.'),
  fact('A certificate costs fees and much time of the staff.', 'A certificate is free, as standards serve the public.', 'Audits, training and records must be paid for. The gain should be weighed against this.'),
];

const GREEN: Fact[] = [
  fact('ISO 14001 is about the effects of a firm on the environment.', 'ISO 14001 is about the quality of the products of a firm.', 'Quality management is the subject of ISO 9001.'),
  fact('ISO 14001 lays down no limits for smoke or waste water.', 'ISO 14001 fixes how much smoke each works may give off.', 'Limits come from the law. The standard asks the firm to know and keep them.'),
  fact('A firm with ISO 14001 must still keep all laws on the environment.', 'A firm with ISO 14001 is free from the laws on the environment.', 'A voluntary standard never replaces the law.'),
  fact('Offices and shops can use ISO 14001 as well.', 'ISO 14001 is open only to works with chimneys.', 'They too use energy and paper and leave waste.'),
  fact('An outside body can certify a firm to ISO 14001.', 'Nobody can be certified to ISO 14001.', 'It holds requirements, as ISO 9001 does.'),
  fact('ISO 14001 asks a firm to improve step by step.', 'ISO 14001 asks for no harm at all from the first day.', 'The firm sets aims and gets nearer to them.'),
  fact('To save water and energy can lower both harm and cost.', 'Care for the environment can only raise costs.', 'What is not used need not be bought or cleaned.'),
  fact('ISO 14001 looks at buying and at the use of a product too, where the firm has influence.', 'ISO 14001 ends at the gate of the works.', 'Much of the harm may arise before or after the own production.'),
  fact('A certificate to ISO 14001 does not say that a firm does no harm.', 'A certificate to ISO 14001 proves that a firm does no harm to nature.', 'It says that the firm manages its effects in a planned way.'),
  fact('A works should plan for accidents such as a leak of oil.', 'Plans for accidents have no place in ISO 14001.', 'To be ready for emergencies is one of the requirements.'),
  fact('One audit can cover ISO 9001 and ISO 14001 together.', 'ISO 9001 and ISO 14001 can never be audited together.', 'Their chapters follow the same order, so this saves time.'),
  fact('A firm chooses its own aims for the environment.', 'ISO sets the aims of each firm for the environment.', 'They must fit its effects, its duties and its policy.'),
];

const CLAIMS: Scene[] = [
  { stem: 'A maker of heaters prints on each box: “This heater is certified to ISO 9001.” What is wrong?', correct: 'The system of the firm is certified, not the heater', wrong: [err('The box should name ISO 9000 and not ISO 9001', 'Changed the number and kept the mistake.', 'Nobody is certified to ISO 9000, and a heater is not a system.', true), err('The words are fine, as good systems make good heaters', 'Let a likely link pass for a proof.', 'The heater itself has not been examined under this standard.'), err('The box should also show the name of the auditor', 'Looked for a detail.', 'The claim would stay wrong.')], why: 'ISO 9001 is a standard for management systems. It says nothing about a single product.' },
  { stem: 'A supplier writes: “Our certificate was issued by ISO in Geneva.” What should a careful buyer think?', correct: 'This cannot be right, as ISO gives no certificates', wrong: [err('This is the best certificate, as it comes from the source', 'Took ISO for a certifier.', 'ISO only writes and publishes standards.', true), err('This is right, but a certificate from India would be cheaper', 'Accepted the claim.', 'No certificate comes from ISO, at any price.'), err('This is right only if the supplier sells abroad', 'Invented a condition.', 'ISO certifies nobody, at home or abroad.')], why: 'Independent bodies examine firms. The buyer should ask for the name of the body and who has accredited it.' },
  { stem: 'A buyer says: “All our suppliers are certified to ISO 9001, so we need not check any part.” What is the best answer?', correct: 'A certificate gives some trust, but parts can still be faulty', wrong: [err('That is right, as certified firms make no faulty parts', 'Took a system for a guarantee.', 'The standard asks a firm to deal with faults. It does not rule them out.', true), err('Certificates are worthless, so all parts must be checked', 'Went to the other extreme.', 'A working system lowers the risk, and a sample may do.'), err('That is right if the certificates hang on the wall', 'Looked at the paper.', 'The paper does not make the parts.')], why: 'How much to check depends on the record of the supplier and on the harm of a faulty part.' },
  { stem: 'A group has five works. Works 1 is certified. Its sales staff show the certificate for goods from Works 4. What is the matter?', correct: 'The certificate covers only the works that it names', wrong: [err('Nothing, as all five belong to one owner', 'Took ownership for scope.', 'The other works have not been examined.', true), err('Works 4 must first send its goods through Works 1', 'Looked for a way round.', 'The goods would still be made under another system.'), err('A certificate is valid for the sales staff alone', 'Misread the purpose.', 'It is valid for named activities and places.')], why: 'The scope is written on the certificate. To show it for another works misleads the buyer.' },
  { stem: 'Two weeks before the audit, a firm buys ready-made manuals. On the day, the workers do not know what stands in them. What will a good auditor find?', correct: 'That the system stands on paper only', wrong: [err('That the firm fulfils the standard, as manuals exist', 'Took paper for practice.', 'The auditor asks people and looks at the work.', true), err('That the manuals should have been longer', 'Counted pages.', 'Nobody follows even the short ones.'), err('That the workers must learn the manuals by heart', 'Asked for the wrong thing.', 'They must work in the way described.')], why: 'A system must be lived. It is best written down by those who do the work.' },
  { stem: 'A small workshop makes special parts for one buyer, who has never asked for a certificate. The certificate would cost ₹ 3 lakh in the first year. What is sound advice?', correct: 'Use the ideas of the standard, and get certified if it pays', wrong: [err('Get certified at once, as the law demands it', 'Took a voluntary standard for a law.', 'No law asks every firm for ISO 9001.', true), err('Ignore the standard, as small firms cannot use it', 'Shut out small firms.', 'It fits any size.'), err('Print the ISO sign without an audit, to save the fee', 'Suggested a false claim.', 'This would mislead the buyer.')], why: 'Better processes help with or without a certificate. The fee is worth paying if buyers ask for it.' },
  { stem: 'A works has held ISO 14001 for a year. Its waste water is above the legal limit. It says: “We are certified, so this is allowed.” Is it?', correct: 'No, the law must be kept, with or without the standard', wrong: [err('Yes, as the standard takes the place of the law', 'Put a standard above the law.', 'A voluntary standard cannot free anybody from the law.', true), err('Yes, until the certificate runs out after three years', 'Gave the paper a power that it lacks.', 'The limit applies on each day.'), err('No, as ISO 14001 sets a lower limit than the law', 'Invented a limit.', 'The standard contains no limits for waste water.')], why: 'ISO 14001 even asks the firm to know its legal duties and to check that it keeps them.' },
  { stem: 'A job offer of a firm says: “Certified to ISO 9002.” The text is new. What does this tell you?', correct: 'The firm uses an outdated number, as ISO 9002 was given up', wrong: [err('The firm does no design, so ISO 9002 is right for it', 'Used a rule from before 2000.', 'Such firms are certified to ISO 9001 today.', true), err('The firm is better than one with ISO 9001, as 9002 is higher', 'Took the number for a grade.', 'The numbers were never grades.'), err('The firm is certified for the environment', 'Mixed up two families.', 'That would be ISO 14001.')], why: 'Since 2000, ISO 9001 alone has held the requirements for quality management systems.' },
  { stem: 'After ISO 9001 was introduced, a firm has 400 forms, and work has become slower. A manager blames the standard. What is the better view?', correct: 'The firm has written down more than it needs', wrong: [err('The manager is right, as ISO 9001 demands 400 forms', 'Blamed the standard.', 'It asks for the information that the firm needs, not for a number of forms.', true), err('The firm needs still more forms to become faster', 'Went on in the same direction.', 'More forms take more time.'), err('Slow work is a sign of high quality', 'Took slowness for care.', 'Customers also want to be served on time.')], why: 'Papers should help the work. Forms that nobody uses can be dropped, under the standard too.' },
  { stem: 'The body that gives a firm its certificate has also built up the quality system of the firm for a fee. Why should a buyer worry?', correct: 'The body examines its own work, so it is not neutral', wrong: [err('The body knows the firm well, so there is no worry', 'Took knowledge for neutrality.', 'It would have to find faults in its own advice.', true), err('The fee was surely too high for both services', 'Looked at the price.', 'The matter is not the price but the bias.'), err('The firm should have written the certificate itself', 'Made it worse.', 'Then nobody neutral would have looked at all.')], why: 'A certificate is worth as much as the independence of the one who gives it. Accreditation watches over this.' },
  { stem: 'A hospital is told: “ISO 9001 is for factories. Look for something else.” Is this right?', correct: 'No, it fits services as well as goods', wrong: [err('Yes, as a hospital makes no products', 'Forgot services.', 'Care is a service with processes that can be managed.', true), err('Yes, unless the hospital has a workshop', 'Kept the limit to production.', 'The care for patients itself can be covered.'), err('No, but it could cover only the kitchen of the hospital', 'Kept half of the limit.', 'All processes can be covered.')], why: 'The requirements speak of processes and customers. Both exist in each organisation.' },
  { stem: 'In an audit, one record out of 200 is missing. The firm fears that the certificate is lost. What is likely?', correct: 'The firm must correct it and remove the cause', wrong: [err('The certificate is lost, as no mistake is allowed', 'Expected perfection.', 'A single small gap does not show that the system fails.', true), err('Nothing happens, as small gaps are not written down', 'Played it down.', 'The auditor notes it, and the firm must react.'), err('The auditor will fill in the missing record', 'Changed the roles.', 'An auditor examines and does not do the work.')], why: 'A system shows its worth in the way it deals with mistakes. Serious faults that stay can cost the certificate.' },
];

export const isoTemplates: Template[] = [
  standard,
  principles,
  leading,
  audits,
  factTemplate({ id: 'T22.true-about-certificates', conceptId: 'c8', difficulty: 'easy', about: 'certificates to ISO 9001', facts: CERT, hints: ['Who writes the standard, who examines, and what is examined?'] }),
  statementsTemplate({ id: 'T22.three-statements-on-the-family', conceptId: 'c7', difficulty: 'complex', about: 'the ISO 9000 family', facts: FAMILY, hints: ['Which of the standards holds requirements, and for whom?'] }),
  tfTemplate({ id: 'T22.tf-environment', conceptId: 'c8', difficulty: 'medium', facts: GREEN, hints: ['It is a standard for the way of managing, not a law with limits.'] }),
  sceneTemplate({ id: 'T22.what-does-the-certificate-say', conceptId: 'c8', difficulty: 'complex', scenes: CLAIMS, hints: ['What was examined, by whom, and for which part of the firm?'] }),
].map((t) => twoMarks(t as Template));
