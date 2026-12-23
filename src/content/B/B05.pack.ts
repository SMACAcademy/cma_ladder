/**
 * B05 Legal aspects, graphics and references: the topic pack. Law taught: criminal defamation under the
 * Bharatiya Nyaya Sanhita, 2023; the Copyright Act, 1957; the scheme only of the Digital Personal Data
 * Protection Act, 2023, whose parts take effect in stages (G.S.R. 843(E), 13 November 2025: the Board at
 * once, the main duties and the end of section 43A of the IT Act eighteen months later). No date, term,
 * limit or punishment is stated.
 * Convention: a reference list holds cited works only; a bibliography may hold uncited ones too.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock } from '../types';
import { packTools } from './B01.kit';

const T = 'B05';
const { card, hand, check, hwIds } = packTools(T);

const concepts: Concept[] = [
  { id: 'c1', title: 'Defamation', oneLiner: 'A harmful charge, made known to others, in words, signs or pictures. Exceptions include truth told for the public good.', links: ['c4'] },
  { id: 'c2', title: 'Copyright', oneLiner: 'It protects the expression and not the idea, arises without registration, and credit is not permission.', links: ['c6'] },
  { id: 'c3', title: 'Confidentiality and personal data', oneLiner: 'Secrets are kept by agreement and care; personal data is used for a stated purpose, usually with consent.', links: ['c4'] },
  { id: 'c4', title: 'Legal care in business documents', oneLiner: 'Disclaimers, secrecy agreements, reports, contracts, minutes and advertisements can all end up as evidence.', links: ['c1', 'c3'] },
  { id: 'c5', title: 'Choosing charts and tables', oneLiner: 'Line for a trend, bars to compare, pie for shares, table for exact figures, flowchart for steps.', links: ['c6'] },
  { id: 'c6', title: 'Citing sources', oneLiner: 'A citation in the text leads to a reference list at the end; borrowing without credit is plagiarism.', links: ['c2', 'c5'] },
];

const lessonChecks = [
  check({
    n: 1, concept: 'c2', difficulty: 'easy', at: 'd',
    text: 'Pooja copies a chart from a rival’s brochure into the brochure of Himadri Paints and prints the rival’s name under it. What is still missing?',
    answer: 'The owner’s permission',
    wrong: [
      ['Nothing at all', 'Took credit for permission.', 'Credit does not make commercial copying lawful.'],
      ['A brighter colour', 'Took a change of look for a right.', 'A new colour gives no right to copy.'],
      ['A new title', 'Took a change of title for a right.', 'It is still a copy of the rival’s work.'],
    ],
    hint: 'Naming the author is one thing. What is the other?',
    why: 'Credit answers “who made it?” Permission answers “who allowed it?” Commercial copying needs the second.',
  }),
  check({
    n: 2, concept: 'c5', difficulty: 'easy', at: 'b',
    text: 'Malwa Ceramics wants to show how its power bill moved over 48 months. Which graphic fits best?',
    answer: 'A line graph',
    wrong: [
      ['A pie chart', 'Used shares for a trend.', 'A pie chart shows how one whole is divided.'],
      ['A flowchart', 'Used steps for a trend.', 'A flowchart shows the order of steps in a process.'],
      ['An organisation chart', 'Used posts for a trend.', 'It shows who reports to whom.'],
    ],
    hint: 'One quantity, many points in time.',
    why: 'The eye can follow a line up and down through 48 points and see the trend at once.',
  }),
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Defamation**',
      'To defame is to make a charge that harms someone’s good name and lets others learn of it. In India it is a crime under the Bharatiya Nyaya Sanhita, 2023, and the person harmed may also sue for damages. Spoken words, writing, signs and pictures are all covered, and a company can be defamed too. The criminal law lists exceptions. Four matter most in business: truth told for the public good, a fair opinion on a work put before the public, a good-faith complaint to someone in authority, and a good-faith warning to protect someone.',
      '',
      '**Copyright**',
      'Copyright protects the way an idea is expressed: text, pictures, music, films, software. It does not protect the idea itself. It arises on creation, without registration. What an employee writes as part of the job belongs first to the employer, unless they have agreed otherwise. Fair dealing allows limited use, such as quoting a few lines for a review. For the rest, get a licence.',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[0]! },
  {
    type: 'text',
    md: [
      '**Secrets and personal data**',
      'A trade secret is guarded by a non-disclosure agreement, signed before anything is revealed, and by telling only those who need to know.',
      '',
      'Personal data is another matter: it is about a person. The Digital Personal Data Protection Act, 2023 names the parties. The Data Principal is the person the data is about. The Data Fiduciary decides why and how it is used. A Data Processor works on the fiduciary’s behalf. The Data Protection Board inquires into breaches. Consent has to be free, specific, informed, unconditional and unambiguous, given by a clear act after a notice of the purpose, and it can be withdrawn. The Act also allows some uses without consent. The government fixed its start in stages: the Board came first, and the main duties of firms, such as notice and consent, come last. Until those duties begin, section 43A of the Information Technology Act, 2000 applies: a company that is careless with sensitive personal data must compensate a person who loses by it. When they begin, the 2023 Act removes that section.',
      '',
      '**Other papers with legal weight**',
      'A disclaimer warns but does not cancel legal duties. A financial report must not dress up the accounts. A contract can be made by email. Minutes and emails can be evidence. An advertisement must be able to prove what it claims. When in doubt, have the text checked before it goes out.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Which graphic for which purpose?',
      head: ['You want to show', 'Use', 'Example'],
      rows: [
        ['A movement over time', 'Line graph', 'Sales over 60 months'],
        ['Sizes of separate items', 'Bar chart', 'Complaints at seven branches'],
        ['Shares of one whole', 'Pie chart', 'Four heads of one budget'],
        ['Exact figures to look up', 'Table', 'Prices of 90 spare parts'],
        ['Steps in a process', 'Flowchart', 'From order to despatch'],
        ['Posts and reporting lines', 'Organisation chart', 'Who reports to the works manager'],
      ],
    },
  },
  { type: 'check', question: lessonChecks[1]! },
  {
    type: 'steps',
    title: 'Worked example: making one page of a report safe and clear',
    steps: [
      { title: 'The draft', md: '“Our rival cheats its buyers. The market grew by 12%. (Photo: from the internet.)” Below it stands a pie chart of monthly sales.' },
      { title: 'The charge', md: '“Cheats its buyers” is a harmful charge about a company, with no proof. It is taken out.' },
      { title: 'The figure', md: '“Grew by 12%” is someone’s finding. A citation is added in the text, and the full details go into the reference list.' },
      { title: 'The photo', md: 'Being online does not make it free. The firm uses a photo of its own.' },
      { title: 'The chart', md: 'Monthly sales are a movement over time. The pie chart becomes a line graph with a title, units and a source.' },
      { title: 'The result', md: 'Each statement can be defended, traced or seen at a glance.' },
    ],
  },
  {
    type: 'text',
    md: [
      '**Citing sources**',
      'A citation is the short pointer in the text, such as “(Rao, 2024)” or “[7]”. It leads to the reference list, which gives the author, year, title and publisher of each cited work. A bibliography is wider: it may include works that were read but not cited. A direct quotation repeats exact words within quotation marks. A paraphrase uses new words. Both need the source, and leaving it out is plagiarism.',
      '',
      'Referencing takes time, and too many notes can break the flow. But it gives credit, adds trust and lets the reader check.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why is truth alone not always enough?**',
      'Suppose a firm finds out that a clerk at a rival was once treated for a mental illness, and publishes it. It is true, but nobody gains by knowing it; it only hurts. That is why the criminal law asks two questions. Is it true? Is it for the public good that it be told? A true warning that a food product is unsafe passes both.',
      '',
      '**Why are plagiarism and infringement different?**',
      'Plagiarism is about honesty: whose work is it? Infringement is about the law: who allowed the copying? Quoting a book fully and with credit is no plagiarism, but it may still infringe. Rewording an idea without credit may infringe nothing, but it is still plagiarism.',
    ].join('\n'),
  },
];

const cards = [
  card(1, 'c1', 'Defamation', 'A charge that harms another’s reputation, made or published so that others learn of it, and not covered by an exception.', 'Posting a false story that a dealer sells stolen goods.', 'Thinking that a harsh letter read only by its subject is defamation.'),
  card(2, 'c1', 'Forms that defamation can take', 'Spoken words, written words, signs and visible representations such as a cartoon.', 'A cartoon of a cashier pocketing cash, with no words.', 'Limiting it to speech or to print.'),
  card(3, 'c1', 'Truth as an exception', 'In the criminal law the statement must be true and it must be for the public good to make it.', 'A true warning about unsafe food passes both tests.', 'Thinking that truth alone is always enough.'),
  card(4, 'c1', 'Other exceptions that matter in business', 'Fair opinion on a public performance or work, true court reports, a good-faith complaint to authority, a good-faith warning to protect someone.', 'Reporting a theft to the worker’s own superior, in good faith.', 'Posting the complaint publicly and expecting the same protection.'),
  card(5, 'c2', 'What copyright protects', 'The expression of an idea in a work: text, art, music, film, sound recording, software. Not the bare idea or fact.', 'A rival may use the idea of a quiz app but not copy its text and code.', 'Claiming copyright in an idea.'),
  card(6, 'c2', 'Is registration needed?', 'No. Copyright arises when the work is created. Registration helps as evidence.', 'An unregistered booklet is protected.', 'Copying because there is no “©” sign.'),
  card(7, 'c2', 'Who owns a work made on the job?', 'The employer is the first owner of work made in the course of employment, unless they agree otherwise.', 'A product manual written by a staff member belongs first to the firm.', 'Going by who typed it.'),
  card(8, 'c2', 'Licence and assignment', 'A licence permits a stated use and the owner keeps the right. An assignment transfers the right.', 'A tune licensed for a year’s advertising remains the composer’s.', 'Thinking that buying a copy is either of them.'),
  card(9, 'c2', 'Fair dealing', 'Limited use allowed without permission for purposes such as private research, criticism or review, and news reporting.', 'Three lines of a book quoted in a review.', 'Calling the use of a whole photograph on packets fair dealing.'),
  card(10, 'c3', 'Non-disclosure agreement', 'An agreement that binds a party to keep stated information secret. It should be signed before the secret is shared.', 'Signed before a new design is shown to a supplier.', 'Signing after the talks are over.'),
  card(11, 'c3', 'Data Principal, Fiduciary and Processor', 'Principal: the person the data is about. Fiduciary: decides why and how it is used. Processor: works on the fiduciary’s behalf.', 'Patient; hospital; the firm that stores the records for the hospital.', 'Calling the hired storage firm the fiduciary.'),
  card(12, 'c3', 'What makes consent valid under the data Act?', 'It is free, specific, informed, unconditional and unambiguous, given by a clear act after a notice of the purpose, and it can be withdrawn.', 'A box that the customer ticks, not one ticked in advance.', 'Treating silence as consent.'),
  card(13, 'c4', 'Product disclaimer', 'A warning of the limits and risks of a product and of the firm’s responsibility. It does not cancel duties laid down by law.', '“Not safe above 100 kg.”', 'Thinking that a disclaimer excuses an unsafe product.'),
  card(14, 'c4', 'Window dressing', 'Arranging transactions or accounts so that the business looks better than it is.', 'Timing payments around the year end only for show.', 'Taking it for good presentation of true figures.'),
  card(15, 'c4', 'Emails, contracts and evidence', 'A contract can be made by email, and emails and minutes can be used as evidence.', '“We accept your offer” by email may bind the firm.', 'Thinking that a “private” label or deletion removes the risk.'),
  card(16, 'c5', 'Line, bar or pie?', 'Line: a movement over time. Bar: comparing separate items. Pie: shares of one whole.', 'Gold price over a year; complaints by branch; heads of a budget.', 'Using a pie chart for a trend.'),
  card(17, 'c5', 'Table or chart?', 'A table for exact figures to be looked up. A chart for the pattern at a glance.', '90 spare part prices: table. Which branch did best: bar chart.', 'Putting 90 prices into a bar chart.'),
  card(18, 'c5', 'What every chart needs', 'A title, labels, units, an honest scale, the source, and a line in the text to explain it.', '“Sales, ₹ lakh, by month. Source: company records.”', 'Cutting off the foot of the scale so that small gaps look large.'),
  card(19, 'c6', 'Citation, reference list and bibliography', 'Citation: the pointer in the text. Reference list: full details of cited works only. Bibliography: works consulted, cited or not.', '“(Rao, 2024)” leads to Rao’s full details at the end.', 'Listing uncited reading in a reference list.'),
  card(20, 'c6', 'Plagiarism', 'Presenting another’s words or ideas as one’s own. Rewording does not cure it; naming the source does.', 'Changing a few words of a web page and leaving out the source.', 'Thinking that only exact copying counts.'),
];

const handwritten = [
  hand({
    n: 1, concept: 'c1', difficulty: 'complex', at: 'c',
    text: 'Imran, a stores clerk, has good reason to believe that a colleague is taking goods. In good faith Imran reports it (1) privately to the head of stores, and then (2) in a post open to the whole town. Under the criminal law of defamation, how do the two acts differ?',
    answer: 'The first has the protection of a complaint to authority; the second does not',
    wrong: [
      ['Both have the protection of a complaint to authority, since the belief is honest', 'Looked only at the belief.', 'The exception is for an accusation made to someone with authority over the person.'],
      ['Neither is protected, because the colleague has been harmed both times', 'Looked only at the harm.', 'A good-faith complaint to authority is an exception even if it harms.'],
      ['The second is protected, because it is in writing and not spoken', 'Turned on the medium.', 'Written words can defame as well as spoken ones.'],
    ],
    hint: 'To whom was each statement made?',
    why: 'The head of stores has authority over the clerk’s colleague, and the complaint was in good faith. The town has no such authority, so this exception does not cover the post.',
  }),
  hand({
    n: 2, concept: 'c2', difficulty: 'complex', at: 'a',
    text: 'Zoya, employed by Chilika Exports as a designer, draws its new label at work. At home, for pleasure and with no link to the job, Zoya writes a poem. There is no agreement on ownership. Who is the first owner of each?',
    answer: 'The firm owns the label and Zoya owns the poem',
    wrong: [
      ['The firm owns both of them', 'Gave the employer everything.', 'Only work made in the course of employment goes first to the employer.'],
      ['Zoya owns both of them', 'Went by who made them.', 'The label was made in the course of employment.'],
      ['Zoya owns the label and nobody owns the poem', 'Swapped the first and left the second out.', 'The poem has copyright without registration, and Zoya is its author.'],
    ],
    hint: 'Ask of each work: was it made in the course of employment?',
    why: 'The label is part of the job, so the employer is the first owner. The poem has no link to the job, so its author is the first owner.',
  }),
  hand({
    n: 3, concept: 'c3', difficulty: 'medium', at: 'b',
    text: 'Aravali Cycles collects customers’ phone numbers “to tell you when your cycle is ready”. It then passes the numbers to an insurance firm for sales calls. Which principle of the Digital Personal Data Protection Act, 2023 does this go against?',
    answer: 'Data is to be used for the purpose stated',
    wrong: [
      ['Data must always be kept on paper', 'Made up a rule.', 'The Act is about digital data and has no such rule.'],
      ['Data may be collected only by a government office', 'Made up a rule.', 'Businesses may collect data for a lawful purpose.'],
      ['Data must be protected by copyright', 'Mixed up two laws.', 'Copyright is about creative works, not phone numbers.'],
    ],
    hint: 'For what did the customers give their numbers?',
    why: 'The customers agreed to a message about the cycle. Sales calls from another firm are a different purpose that needs its own basis.',
  }),
  hand({
    n: 4, concept: 'c5', difficulty: 'medium', at: 'd',
    text: 'A report of Tapti Plastics shows sales of ₹ 98 lakh last year and ₹ 100 lakh this year as two bars. The scale starts at ₹ 97 lakh, so the second bar is three times as tall as the first. What is the fault?',
    answer: 'The cut scale makes a small rise look large',
    wrong: [
      ['Bars cannot be used to compare two years', 'Blamed the type of chart.', 'Bars can compare two amounts well if the scale is honest.'],
      ['The figures should have been written in words', 'Blamed the form of the figures.', 'Figures are clearer than words here.'],
      ['The second bar should be shorter than the first', 'Reversed the sizes.', '₹ 100 lakh is more than ₹ 98 lakh, so its bar should be slightly taller.'],
    ],
    hint: 'What is the true rise, and what does the eye see?',
    why: 'Sales rose by ₹ 2 lakh on ₹ 98 lakh, about 2%. With the scale starting at ₹ 97 lakh the bars stand at 1 and 3, so the eye sees a threefold rise.',
  }),
  hand({
    n: 5, concept: 'c6', difficulty: 'medium', at: 'c',
    text: 'Kavya read 18 works for a report and cited 11 of them. If the end list is a reference list and not a bibliography of all the works consulted, how many entries should it have?',
    answer: '11',
    wrong: [
      ['18', 'Counted every work that was read.', 'That would be a bibliography of works consulted.'],
      ['7', 'Counted the works that were not cited.', 'Uncited works are left out of a reference list.'],
      ['29', 'Added the two figures.', 'The 11 cited works are already among the 18.'],
    ],
    hint: 'Which works does a reference list hold?',
    why: 'A reference list holds the cited works and only those: 11. The other 7 would appear only in a bibliography.',
  }),
];

const ladder = [
  lessonLevel(T, 1, 'Lesson: law, charts and sources'),
  cardsLevel(T, 2, 'Cards: rules, graphics and terms'),
  questionLevel(T, 3, 'recognition', 'Name the role, document or chart', 8, 0.8, { templateIds: ['B05.data-role', 'B05.document-kind', 'B05.chart-choice', 'B05.source-term'] }),
  questionLevel(T, 4, 'practice', 'First practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Guided practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(3, 5) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Legal care, charts and sources', 10, 0.7, { templateIds: ['B05.defamation-facts', 'B05.copyright-facts', 'B05.privacy-facts', 'B05.legal-care', 'B05.chart-facts', 'B05.source-facts'], handwrittenIds: hwIds(4) }),
  questionLevel(T, 7, 'complex', 'Match, judge and reason', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(1, 2) }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium', 'complex'], handwrittenIds: hwIds(3, 4) }),
  questionLevel(T, 9, 'challenge', 'Challenge: exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

const glossary = [
  { term: 'Defamation', definition: 'Harming another’s reputation by a charge that others come to know of.' },
  { term: 'Copyright', definition: 'The right of an author or owner over the copying and use of a work.' },
  { term: 'Licence', definition: 'Permission to use a work in a stated way while the owner keeps the right.' },
  { term: 'Fair dealing', definition: 'Limited use of a work that the law allows without permission.' },
  { term: 'Non-disclosure agreement', definition: 'An agreement to keep stated information secret.' },
  { term: 'Data Principal', definition: 'The person to whom personal data relates.' },
  { term: 'Data Fiduciary', definition: 'The one who decides why and how personal data is processed.' },
  { term: 'Data Processor', definition: 'One who processes personal data on behalf of a Data Fiduciary.' },
  { term: 'Disclaimer', definition: 'A statement of the limits and risks of a product and of the firm’s responsibility.' },
  { term: 'Window dressing', definition: 'Arranging accounts so that a business looks better than it is.' },
  { term: 'Flowchart', definition: 'A drawing of the steps of a process in order.' },
  { term: 'Citation', definition: 'A short pointer in the text to a source.' },
  { term: 'Reference list', definition: 'Full details of the works cited in a text, and only those.' },
  { term: 'Bibliography', definition: 'A list of the works consulted, whether cited or not.' },
  { term: 'Plagiarism', definition: 'Presenting another’s words or ideas as one’s own.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P01',
    unitId: 'P01-M5',
    unitTitle: 'Business communication',
    title: 'Legal aspects, graphics and references',
    summary: 'Defamation, copyright, confidentiality and personal data, the legal weight of business documents, how to choose charts and tables, and how to cite sources.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
