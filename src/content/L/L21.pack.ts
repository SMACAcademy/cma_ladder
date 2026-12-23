/**
 * L21 How law is made: the topic pack. Who may legislate, how a Bill becomes an Act, Money Bills and ordinances,
 * delegated legislation and its limits, the parts of an Act, and how to read a section.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, McqQuestion, OptionId } from '../types';

const T = 'L21';
const FRAME = 'Answer on the Constitution of India and the ordinary rules for reading an Act, as they stand now.';

const concepts: Concept[] = [
  { id: 'c1', title: 'Where law comes from and who may make it', oneLiner: 'The Constitution stands first. It divides subjects between Parliament and the States by three lists and gives the rest to Parliament.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'How a Bill becomes an Act', oneLiner: 'Three readings in one House, the same in the other, then the President’s assent; the Act starts on the day fixed for it.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Money Bills, joint sittings, ordinances and amendments', oneLiner: 'Special routes: the Lok Sabha controls money, a joint sitting ends an ordinary deadlock, and an ordinance fills a gap for a short time.', links: ['c2'] },
  { id: 'c4', title: 'Acts, rules, regulations and notifications', oneLiner: 'An Act is primary legislation. Rules, regulations, bye-laws, orders and notifications are made under it by those it empowers.', links: ['c5', 'c1'] },
  { id: 'c5', title: 'Limits on delegated legislation', oneLiner: 'Delegated law must keep within its parent Act and the Constitution; Parliament and the courts both watch it.', links: ['c4'] },
  { id: 'c6', title: 'The parts of an Act', oneLiner: 'Title, preamble, definitions, sections, provisos, Explanations, illustrations and Schedules each do one job.', links: ['c7'] },
  { id: 'c7', title: 'Reading a section', oneLiner: 'Find the main rule, take out what the proviso excepts, use the Explanation, and look for words that rank one section over another.', links: ['c6'] },
];

type Opt = [text: string, mistake?: string, why?: string];

/** A four-option question; `opts[0]` is right, `opts[1]` is the key mistake and `order` says which stands at a, b, c, d. */
function ask(id: string, conceptId: string, difficulty: McqQuestion['difficulty'], text: string, opts: Opt[], order: string, hint: string, working: string, conventions: string[] = []): McqQuestion {
  const ids: OptionId[] = ['a', 'b', 'c', 'd'];
  const at = [...order].map(Number);
  return {
    id,
    templateId: id.startsWith('hw') ? 'handwritten' : 'lesson',
    topicId: T,
    conceptId,
    kind: 'mcq',
    difficulty,
    marks: 1,
    prompt: { text },
    conventions: [FRAME, ...conventions],
    hints: [hint],
    working: [{ title: 'Apply the rule', text: working }],
    explanation: `${opts[0]?.[0]}. ${working}`,
    options: at.map((k, i) => ({ id: ids[i] as OptionId, text: opts[k]?.[0] ?? '' })),
    answer: ids[at.indexOf(0)] as OptionId,
    errors: opts.slice(1).map((o, i) => ({ value: ids[at.indexOf(i + 1)] as OptionId, mistake: o[1] ?? '', why: o[2] ?? '', ...(i === 0 ? { key: true as const } : {}) })),
  };
}

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: 'A trader in Nashik is told to keep a stock register in “Form 2”. Who decided that? Not Parliament. An **Act** of Parliament said that traders must keep records “in the prescribed form”, and the Government then made **rules** that contain Form 2. If the form asked for something the Act never allowed, the trader could challenge the form, but not by arguing that it is a nuisance.\n\nThat is the shape of our law: the **Constitution** at the top, **Acts** under it, and **rules, regulations, bye-laws, orders and notifications** under the Acts. Court rulings and settled custom fill in the rest.\n\n**Who may make an Act?** The Seventh Schedule of the Constitution has three lists. The **Union List** (defence, currency, banking) belongs to Parliament. The **State List** (police, agriculture, local government) belongs to the State Legislatures. The **Concurrent List** (contracts, insolvency, education) is open to both, and in a conflict the central law ordinarily prevails. A subject in no list goes to Parliament.\n\n**A federal structure with a strong centre.** The Union and the States both get their powers from the Constitution, so India is federal. But the centre is strong: Parliament takes the unlisted subjects and, while an Emergency is proclaimed, can make laws on State subjects too. Parliament has two Houses. Every State has a **Legislative Assembly**, and a few also have a **Legislative Council**. Below the State come local bodies: **Panchayats** in rural areas (Part IX) and **Municipalities** in towns and cities (Part IXA). The Union and the States also share the **All-India Services**, such as the Indian Administrative Service.',
  },
  { type: 'why', md: 'A legislature meets for only part of the year and cannot settle every form, fee and technical standard. So it fixes the policy in an Act and hands the detail to others. The price of that convenience is control: whoever receives the power must stay inside it.' },
  {
    type: 'steps',
    title: 'From Bill to law in force',
    steps: [
      { title: 'First reading', md: 'A Minister (Government Bill) or another member (Private Member’s Bill) introduces it. An ordinary Bill may start in either House.' },
      { title: 'Second reading', md: 'The House discusses the idea, may send the Bill to a committee, and then goes through it clause by clause.' },
      { title: 'Third reading', md: 'The House debates and votes on the Bill as a whole.' },
      { title: 'The other House', md: 'The same stages follow. If the Houses are deadlocked on an ordinary Bill, the President may call a **joint sitting**.' },
      { title: 'Assent', md: 'The President assents, withholds assent, or returns an ordinary Bill once. If the Houses pass it again, assent must be given. With assent the Bill is an **Act**.' },
      { title: 'Commencement', md: 'The Act starts on the date it names or the date notified under it. If it says nothing, a central Act starts on the day of assent.' },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'Special routes',
      head: ['Kind', 'What is special'],
      rows: [
        ['Money Bill', 'Begins only in the Lok Sabha, on the President’s recommendation. The Rajya Sabha has 14 days and can only recommend. No joint sitting; the President does not return it. The Speaker decides whether a Bill is one.'],
        ['Ordinance', 'Made by the President when the two Houses are not both in session, or by a Governor when the State Legislature is not in session. It has the force of an Act but ends six weeks after the legislature reassembles, unless replaced, disapproved or withdrawn earlier.'],
        ['Amendment of the Constitution', 'Each House separately: more than half of its total membership and at least two-thirds of those present and voting. Some amendments also need half the State Legislatures. No joint sitting. Any part can be amended, but the **basic structure** of the Constitution cannot be destroyed.'],
      ],
    },
  },
  {
    type: 'table',
    table: {
      caption: 'Articles to know by number',
      head: ['Article', 'What it deals with'],
      rows: [
        ['13', 'A law is void so far as it takes away a fundamental right'],
        ['79 and 168', 'Who makes up Parliament, and who makes up a State Legislature'],
        ['107', 'Introducing and passing Bills in Parliament'],
        ['123 and 213', 'Ordinances: 123 for the President, 213 for a Governor'],
        ['245', 'The area for which Parliament and the State Legislatures make laws'],
        ['246', 'The subjects each may deal with, by the three lists of the Seventh Schedule'],
        ['254', 'Conflict between a central law and a State law'],
        ['312', 'All-India Services'],
        ['368', 'Amendment of the Constitution'],
      ],
    },
  },
  {
    type: 'check',
    question: ask('lesson:L21:01', 'c4', 'easy', 'An Act sets up a Spices Authority and lets it lay down grading standards. The Authority issues them. What are the standards?', [
      ['Regulations made under the Act'],
      ['An Act of the Authority', 'Took delegated law for primary law.', 'Only a legislature passes an Act.'],
      ['An ordinance', 'Took any quick law for an ordinance.', 'An ordinance is made by the President or a Governor.'],
      ['A judicial precedent', 'Took a body’s standard for a court ruling.', 'A precedent comes from a decided case.'],
    ], '1023', 'Who made them, and where did the power come from?', 'A body set up by an Act made them under a power the Act gives.'),
  },
  {
    type: 'text',
    md: '**Limits on delegated law.** It falls if it goes beyond the power given (**ultra vires**), conflicts with its Act, breaks the Constitution, skips a step the Act requires, or is made by someone to whom the power was never given. It cannot reach back to an earlier date or create a tax unless the law behind it says so. Parliament keeps watch by requiring rules to be **laid** before it; courts strike down what goes too far. A **circular** guides officers and cannot override any of these.\n\n**Parts of an Act.** The **long title** and the **preamble** give the purpose. A **marginal note** is the short heading of a section. A **definition** with “means” is closed; one with “includes” adds to the ordinary meaning. A **proviso** (“Provided that”) takes out an exception. An **Explanation** clears a doubt. An **illustration** shows the rule at work. A **Schedule** holds lists and forms and is part of the Act. A **repeal clause** ends an earlier Act.\n\n**Ranking words.** “Notwithstanding Section 8” means this provision wins over Section 8; such words are called a **non obstante clause**. “Subject to Section 8” means this provision gives way to it. “Shall” ordinarily imposes a duty; “may” gives a choice. “And” asks for every condition; “or” is met by one. “Prescribed” points to the rules. “Deemed” tells the reader to treat a thing as so, even if in fact it is not.',
  },
  {
    type: 'example',
    title: 'Reading a section in order',
    md: 'An invented section says: “Every godown shall pay a licence fee of ₹ 12 for each square metre: Provided that a godown of not more than 400 square metres shall pay half that rate. Explanation. Loading bays are not counted.”\n\nSwaraj Traders has 460 square metres, of which 80 are loading bays. **Explanation first:** 460 − 80 = 380 square metres count. **Proviso next:** 380 is not more than 400, so the rate is ₹ 6. **Fee:** 380 × ₹ 6 = ₹ 2,280.\n\nA reader who skipped the Explanation would think the proviso did not apply and pay 460 × ₹ 12 = ₹ 5,520.',
  },
  {
    type: 'check',
    question: ask('lesson:L21:02', 'c7', 'easy', 'Section 5 of an invented Act begins “Subject to Section 9”. The two conflict. Which prevails?', [
      ['Section 9'],
      ['Section 5', 'Read “subject to” as “notwithstanding”.', '“Subject to Section 9” puts Section 5 below it.'],
      ['The one passed later', 'Looked for dates.', 'Both are parts of one Act; the opening words rank them.'],
      ['Neither, until a court rewrites them', 'Thought a conflict stops both.', 'The words already settle which gives way.'],
    ], '2310', 'Which section says that it is under the other?', '“Subject to” makes the section that contains it give way to the one it names.'),
  },
];

const card = (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({ id: `${T}.k${String(n).padStart(2, '0')}`, conceptId, front, back, example, usualMistake });

const cards: Card[] = [
  card(1, 'c1', 'Order of authority in Indian law', 'The Constitution; then Acts of Parliament and the State Legislatures; then rules, regulations and other law made under Acts. Court rulings explain them, and custom applies where no Act is against it.', 'A rule that conflicts with its Act gives way to the Act.', 'Treating a Government rule as equal to an Act.'),
  card(2, 'c1', 'Union, State and Concurrent Lists', 'Seventh Schedule: Union List for Parliament, State List for the State Legislatures, Concurrent List for both. An unlisted subject belongs to Parliament.', 'Banking: Union. Police: State. Contracts: Concurrent.', 'Giving unlisted subjects to the States.'),
  card(3, 'c1', 'Conflict on a Concurrent List subject', 'The central law prevails. The State law prevails in that State only if it was reserved for the President and received assent; Parliament may still override it later.', 'A State law on contracts that contradicts the central Act fails to that extent.', 'Thinking a State law always wins at home.'),
  card(4, 'c2', 'Three readings of a Bill', 'First: introduction. Second: discussion, committee if any, and clause-by-clause study. Third: vote on the whole Bill.', 'An amendment to clause 7 is moved at the second reading.', 'Swapping the first and third readings.'),
  card(5, 'c2', 'What the President can do with a Bill', 'Assent, withhold assent, or return an ordinary Bill once for reconsideration. If both Houses pass it again, assent must be given.', 'A Bill passed again unchanged still has to receive assent.', 'Thinking a Bill can be returned many times.'),
  card(6, 'c2', 'Assent and commencement', 'Assent turns a Bill into an Act. Commencement is the day it starts to operate: the date it names, the date notified, or the day of assent if it is silent.', 'An Act assented to in May may start in October.', 'Taking the day of assent as the starting day of every Act.'),
  card(7, 'c3', 'Money Bill', 'Deals only with taxes, borrowing, public funds and related matters. Begins in the Lok Sabha; the Rajya Sabha can only recommend, within 14 days; no joint sitting.', 'A Bill that only raises a tax rate is a Money Bill.', 'Giving the Rajya Sabha a veto.'),
  card(8, 'c3', 'Joint sitting', 'Called by the President to end a deadlock on an ordinary Bill: rejection, disagreement on amendments, or more than six months without passing. A majority of those present and voting decides.', 'The Rajya Sabha rejects a Bill the Lok Sabha passed.', 'Using it for a Money Bill or a Bill to amend the Constitution.'),
  card(9, 'c3', 'Ordinance', 'A temporary law made by the President or a Governor while the legislature is not in session. It ends six weeks after the legislature reassembles, unless replaced, disapproved or withdrawn earlier.', 'If the two Houses reassemble on different days, the later day counts.', 'Counting the six weeks from the day it was made.'),
  card(10, 'c3', 'Special majority to amend the Constitution', 'In each House: more than half of the total membership, and not less than two-thirds of the members present and voting. Both tests must be met.', 'Membership 300, voting 249: 151 for the first test, 166 for the second, so 166 votes.', 'Applying only one of the two tests.'),
  card(11, 'c4', 'Primary and delegated legislation', 'Primary: made by a legislature under the Constitution. Delegated (subordinate): made by another authority under a power given by an Act.', 'An Act on food safety is primary; the labelling regulations under it are delegated.', 'Deciding by how important the subject is.'),
  card(12, 'c4', 'Rules, regulations and bye-laws', 'Rules are usually made by the Government, regulations by a statutory body, and bye-laws by a local authority for its own area.', 'A municipality’s parking hours are bye-laws.', 'Treating the three names as one.'),
  card(13, 'c4', 'Notification and circular', 'A notification is a formal announcement in the Official Gazette, used to start an Act, publish rules or grant an exemption the Act allows. A circular explains and guides; it cannot override the law.', 'A notification may name 1 August as the day an Act starts.', 'Relying on a circular against the words of an Act.'),
  card(14, 'c5', 'Ultra vires', 'Beyond the powers. Delegated law is ultra vires if it goes past what the parent Act allows; it also fails if it breaks the Constitution.', 'A power to fix helmet designs does not cover shop hours.', 'Thinking that publication in the Gazette cures the defect.'),
  card(15, 'c5', 'What a delegate cannot do without authority', 'Pass the power on to someone else, make rules for an earlier date, or create a tax.', 'A Board told to set standards cannot leave them to a consultant.', 'Taking the Act’s silence as permission.'),
  card(16, 'c5', 'Control over delegated legislation', 'By the legislature: laying before the Houses, committees, changing the Act. By the courts: striking down what is ultra vires. By procedure: draft rules and objections where the Act asks for them.', 'Both Houses may agree to annul a rule laid before them.', 'Thinking delegation ends Parliament’s control.'),
  card(17, 'c6', '“Means” and “includes” in a definition', '“Means” closes the definition. “Includes” adds to the ordinary meaning.', '“Vehicle includes a bicycle” still covers a car.', 'Reading “includes” as a complete list.'),
  card(18, 'c6', 'Proviso, Explanation, illustration', 'A proviso takes an exception out of the rule before it. An Explanation clears a doubt. An illustration is an example and does not limit clear words.', '“Provided that no fee is payable by a school” exempts schools.', 'Applying a proviso to the whole Act.'),
  card(19, 'c6', 'Schedule', 'Lists, forms or detail at the end of an Act, referred to in a section, with the force of the Act.', 'The Constitution’s Seventh Schedule holds the three lists.', 'Treating it as an unofficial appendix.'),
  card(20, 'c7', '“Notwithstanding” and “subject to”', '“Notwithstanding Section 8”: this provision prevails over Section 8. “Subject to Section 8”: Section 8 prevails over this one.', 'A section “notwithstanding anything in this Act” overrides every other section of the Act.', 'Reading the two the wrong way round.'),
  card(21, 'c7', '“Shall”, “may”, “and”, “or”', '“Shall” ordinarily imposes a duty and “may” gives a choice. “And” needs every condition; “or” needs one.', 'A rebate for a shop that is small and new is lost if it is small but old.', 'Treating “and” as “or”.'),
  card(22, 'c1', 'Articles 245, 246 and 254', '245: the area for which each legislature makes laws. 246: the subjects, divided by the three lists. 254: which law prevails when a central law and a State law conflict.', 'Police in Kerala: 245 lets Kerala legislate for Kerala, and 246 gives it the subject.', 'Mixing up the area of a law (245) with its subject (246).'),
  card(23, 'c3', 'Articles 107, 123, 213 and 368', '107: introducing and passing Bills in Parliament. 123: ordinances of the President. 213: ordinances of a Governor. 368: amending the Constitution.', 'A Governor acts between sessions of the State Legislature: Article 213.', 'Swapping 123 and 213.'),
  card(24, 'c1', 'Is India federal or unitary?', 'Federal in structure: the Constitution divides powers between the Union and the States. But it leans towards the centre, for example through the residuary power and in an Emergency.', 'Each State makes its own law on police, yet only Parliament can deal with an unlisted subject.', 'Taking a strong centre for a unitary system.'),
  card(25, 'c3', 'What limits the power to amend the Constitution?', 'The special procedure of Article 368, and the basic structure of the Constitution, which no amendment can destroy (Kesavananda Bharati, 1973). Fundamental rights can be amended within that limit.', 'An amendment ending all review of laws by the courts can be struck down.', 'Thinking that the right majority is enough, or that fundamental rights can never be amended.'),
  card(26, 'c1', 'Legislative Assembly and Legislative Council', 'Every State has an Assembly, elected directly. Some States also have a Council as a second House. Parliament may create or abolish a Council after the Assembly passes a resolution for it.', 'Karnataka has both Houses; Kerala has only an Assembly.', 'Thinking that every State has two Houses.'),
  card(27, 'c1', 'Panchayats and Municipalities', 'Local self-government. Panchayats serve rural areas (Part IX of the Constitution); Municipalities serve towns and cities (Part IXA). State law gives them their powers.', 'A Municipal Corporation runs a large city.', 'Swapping Part IX and Part IXA.'),
  card(28, 'c1', 'All-India Services', 'Services common to the Union and the States (Article 312). Parliament may create a new one after the Rajya Sabha resolves, by a two-thirds majority of those present and voting, that the nation needs it.', 'The administrative service (IAS) and the police service (IPS).', 'Thinking that a State or the Lok Sabha alone can create one.'),
];

const handwritten: McqQuestion[] = [
  ask('hw:L21:01', 'c1', 'easy', 'Parliament and a State Legislature have both made laws on insolvency, a Concurrent List subject. The State law was never sent to the President. On one point the two cannot both be obeyed. Which applies?', [
    ['The central law, on that point'],
    ['The State law, within the State', 'Thought a State law always wins at home.', 'That happens only when the State law was reserved for the President and received assent.'],
    ['Whichever was made later', 'Decided by date.', 'The rule here turns on which legislature made the law, not on the date.'],
    ['Neither law on any point', 'Spread the conflict over both laws.', 'Only the State provision that conflicts gives way.'],
  ], '1203', 'Was the State law reserved for the President?', 'On a Concurrent List subject the central law ordinarily prevails to the extent of the conflict.'),
  ask('hw:L21:02', 'c2', 'medium', 'A central Act received assent on 4 June. Section 1 says: “It shall come into force on such date as the Central Government may notify, and different dates may be appointed for different sections.” On 1 September a notification brings only Sections 1 to 20 into force. A trader breaks Section 25 on 10 September. What is the position?', [
    ['Section 25 is not yet in force, so there is no breach of it'],
    ['Section 25 applies, because the Act received assent on 4 June', 'Took assent for commencement.', 'The Act leaves its start to a notification.'],
    ['Section 25 applies, because part of the Act has started', 'Thought an Act must start as a whole.', 'Section 1 allows different dates for different sections.'],
    ['No section is in force until all are notified', 'Thought an Act must start as a whole.', 'Sections 1 to 20 started on the notified date.'],
  ], '2031', 'Which sections did the notification start?', 'Where the Act so provides, sections start on the dates notified for them, and Section 25 has not been notified.'),
  ask('hw:L21:03', 'c5', 'medium', 'An Act lets the Central Government make rules “for the safe storage of gas cylinders”. It makes three rules: (1) cylinders shall be stored upright; (2) store rooms shall have two exits; (3) dealers shall sell only cylinders made in India. Which rule is most open to challenge?', [
    ['Rule 3, because the source of the goods is not storage safety'],
    ['Rule 2, because buildings are a State subject', 'Looked at the building and not at the power in the Act.', 'Exits in a store room are part of storing gas safely.'],
    ['Rule 1, because it is too small a detail for law', 'Thought law cannot deal with detail.', 'Detail of this kind is what rules are for.'],
    ['None, because the Government made all three', 'Thought the maker’s rank makes a rule valid.', 'The Government can act only within the power given.'],
  ], '3120', 'Compare each rule with the words of the power.', 'A rule outside the purpose for which the power was given is ultra vires.'),
  ask('hw:L21:04', 'c3', 'complex', 'The President made an ordinance on 10 June. The Lok Sabha reassembled on 13 July and the Rajya Sabha on 20 July. No Act has replaced the ordinance and nothing has been done to end it. When do its six weeks end?', [
    ['31 August'],
    ['24 August', 'Counted from the House that met first.', 'When the Houses meet on different days, the later day counts.'],
    ['22 July', 'Counted from the day it was made.', 'The six weeks begin when Parliament reassembles.'],
    ['10 December', 'Gave it six months.', 'Six months is the longest gap allowed between two sessions, not the life of an ordinance.'],
  ], '0213', 'Which of the three dates starts the six weeks?', 'From 20 July, 42 days take us to 31 August.', ['Take six weeks as 42 days and leave out the day the period starts from.']),
  ask('hw:L21:05', 'c7', 'complex', 'An invented section says: “A society shall hold a meeting every quarter: Provided that a society with fewer than 50 members may hold one meeting a year. Notwithstanding the proviso, a society that has taken a public loan shall hold a meeting every quarter.” Asha Society has 32 members and a public loan. How many meetings must it hold in a year?', [
    ['Four'],
    ['One', 'Stopped at the proviso.', 'The last sentence overrides the proviso for a society with a public loan.'],
    ['Five', 'Added the two duties together.', 'The society is under one rule, not both.'],
    ['None, because the provisions conflict', 'Thought a conflict stops both.', '“Notwithstanding” settles which one applies.'],
  ], '1320', 'Read to the end: which words rank the sentences?', 'The proviso would allow one meeting, but “notwithstanding the proviso” brings back the quarterly rule for a society with a public loan.', ['The section is invented for this question. A year has four quarters.']),
];

const hw = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P01',
    unitId: 'P01-M1',
    unitTitle: 'Introduction to law and the legal system',
    title: 'How law is made: Acts, rules and regulations',
    summary: 'Who may make law for India and its States, the path from Bill to Act, Money Bills and ordinances, rules and regulations made under Acts and the limits on them, and how to read the parts of a section.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder: [
    lessonLevel(T, 1, 'Lesson: from an idea to a law in force'),
    cardsLevel(T, 2, 'Cards: Bills, rules and the parts of an Act'),
    questionLevel(T, 3, 'recognition', 'Name the law and its maker', 8, 0.8, { kinds: ['mcq', 'tf'], difficulty: ['easy'], conceptIds: ['c1', 'c2', 'c4'], handwrittenIds: hw(1) }),
    questionLevel(T, 4, 'practice', 'First practice', 8, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy'] }),
    questionLevel(T, 5, 'guided', 'Reading an Act', 8, 0.7, { templateIds: ['L21.mcq-part-of-act', 'L21.mcq-match-parts', 'L21.mcq-words-effect', 'L21.tf-parts'] }, { hintsOpen: true }),
    questionLevel(T, 6, 'medium', 'Bills and their special routes', 8, 0.7, { templateIds: ['L21.mcq-bill-fate', 'L21.mcq-special-wrong', 'L21.tf-special', 'L21.mcq-match-articles', 'L21.mcq-federal-wrong'], handwrittenIds: hw(2) }),
    questionLevel(T, 7, 'medium', 'Does the rule stand?', 8, 0.7, { templateIds: ['L21.mcq-delegated-valid', 'L21.mcq-limits-wrong', 'L21.mcq-words-effect'], handwrittenIds: hw(3) }),
    questionLevel(T, 8, 'complex', 'Harder questions', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hw(4, 5) }),
    questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
    questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 12, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
  ],
  glossary: [
    { term: 'Bill', definition: 'A draft law placed before a legislature.' },
    { term: 'Act', definition: 'A Bill that a legislature has passed and that has received assent.' },
    { term: 'Assent', definition: 'The approval of the President, or of a Governor for a State, that turns a Bill into an Act.' },
    { term: 'Commencement', definition: 'The coming into force of an Act or of a part of it.' },
    { term: 'Ordinance', definition: 'A temporary law made by the President or a Governor when the legislature is not in session.' },
    { term: 'Delegated legislation', definition: 'Law made by an authority under a power given by an Act; also called subordinate legislation.' },
    { term: 'Parent Act', definition: 'The Act that gives the power to make a rule or regulation.' },
    { term: 'Ultra vires', definition: 'Beyond the powers given.' },
    { term: 'Official Gazette', definition: 'The Government’s official journal, in which Acts, rules and notifications are published.' },
    { term: 'Proviso', definition: 'Words, usually beginning “Provided that”, that carve an exception out of the provision before them.' },
    { term: 'Non obstante clause', definition: 'Words beginning “Notwithstanding” that make a provision override another.' },
    { term: 'Basic structure', definition: 'The essential features of the Constitution, which no amendment can destroy.' },
    { term: 'Federal structure', definition: 'A system in which a constitution divides power between a central government and the States.' },
    { term: 'Residuary power', definition: 'Parliament’s power to make laws on subjects found in none of the three lists.' },
  ],
});
