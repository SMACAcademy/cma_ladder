/**
 * L10 Agency (Indian Contract Act, 1872, Sections 182 to 200 and 226 to 238): teaching pack.
 */
import type { Card, Concept, LessonBlock, McqQuestion, OptionId, Question } from '../types';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';

const T = 'L10';
const ACT = 'Answer under the Indian Contract Act, 1872.';
const TF_ASK = 'State whether the statement is true or false, and give a reason.';

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  { id: 'c1', title: 'Agent, principal and capacity', oneLiner: 'An agent acts for a principal. The principal needs capacity; the agent needs none to bind the principal; no consideration is needed.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'How an agency is created', oneLiner: 'Express, implied (including estoppel and necessity), by operation of law or by ratification.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Ratification', oneLiner: 'Adopting an act done on one’s behalf without authority: with full knowledge, of the whole transaction, in reasonable time, and without hurting third persons.', links: ['c2', 'c7'] },
  { id: 'c4', title: 'Sub-agent and substituted agent', oneLiner: 'A sub-agent is the agent’s appointee under the agent’s control; a substituted agent is named under the principal’s authority and becomes the principal’s agent.', links: ['c1', 'c7'] },
  { id: 'c7', title: 'Principal’s liability to third persons', oneLiner: 'The principal answers for acts within authority, for a belief the principal induced, and for fraud in the course of the business.', links: ['c1', 'c8'] },
  { id: 'c8', title: 'Undisclosed principal and the agent’s personal liability', oneLiner: 'An agent is not personally bound, except in the three cases Section 230 presumes; then the third person may hold either or both.', links: ['c7'] },
];

// ---------------------------------------------------------------- lesson

const lessonChecks: Question[] = [
  {
    id: 'lesson:L10:01',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c2',
    kind: 'tf',
    difficulty: 'easy',
    marks: 2,
    prompt: { text: `${TF_ASK}\n\nTashi Bhutia, the agent of Rekha Agarwal, was moving Rekha’s oranges when rains cut off the road. Rekha could not be reached, so Tashi sold the fruit nearby to save it. Tashi acted beyond all authority, because Rekha had never said Tashi could sell there.` },
    conventions: [ACT],
    hints: ['What does an emergency do to an agent’s authority?'],
    working: [{ title: 'Check the statement', text: 'Section 189 gives an agent authority in an emergency to protect the principal from loss.' }],
    explanation: 'False. In an emergency an agent may do what a person of ordinary prudence would do to protect the principal from loss.',
    answer: false,
    reason: 'Under Section 189 an agent has authority in an emergency to do all acts to protect the principal from loss that a person of ordinary prudence would do in that person’s own case.',
    errors: [{ value: true, mistake: 'Thought an agent’s authority never widens.', why: 'Section 189 widens it in an emergency.', key: true }],
  },
  {
    id: 'lesson:L10:02',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c8',
    kind: 'mcq',
    difficulty: 'medium',
    marks: 1,
    prompt: { text: 'Tashi buys crates on credit from a sawmill, saying only that they are “for a client”. Tashi’s authority came from Rekha, and Rekha’s name was not given. The price is unpaid. Whom can the sawmill hold liable?' },
    conventions: [ACT],
    hints: ['Was the name of the principal disclosed?'],
    working: [{ title: 'Apply the provisions', text: 'Section 230 presumes personal liability where the name is withheld; Section 233 then gives a choice.' }],
    explanation: 'Either Tashi or Rekha, or both: Section 230 makes Tashi personally liable, and Section 233 keeps Rekha liable too.',
    options: [
      { id: 'a', text: 'Only Rekha' },
      { id: 'b', text: 'Only Tashi' },
      { id: 'c', text: 'Either Tashi or Rekha, or both' },
      { id: 'd', text: 'Neither of them' },
    ],
    answer: 'c',
    errors: [
      { value: 'a', mistake: 'Applied the default rule to an exception.', why: 'Withholding the name makes the agent personally liable.', key: true },
      { value: 'b', mistake: 'Thought the principal escapes by staying unnamed.', why: 'Section 233 keeps the principal liable.' },
      { value: 'd', mistake: 'Thought secrecy spoils the contract.', why: 'The contract stands.' },
    ],
  },
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Rekha’s oranges**',
      'Rekha Agarwal grows oranges near Nagpur and cannot be in every market. Rekha writes to Tashi Bhutia in Siliguri: “Please sell my oranges for me there.” Tashi is now an **agent** and Rekha a **principal** (Section 182). Anyone Tashi deals with is a **third person**. The letter is an express authority; even a spoken request would do (Section 187). Tashi need not be paid at all for the agency to exist (Section 185).',
      '',
      'The Act defines agent and principal but not agency itself. The test is whether the person can bind the principal to the third person and create privity of contract between them. The rule rests on the maxim “qui facit per alium, facit per se”: whoever acts through an agent is acting personally. So a person can do through an agent whatever that person could do alone, except personal acts such as marrying or singing at a concert.',
      '',
      'Whatever Tashi agrees within that authority is Rekha’s own contract (Section 226). Rekha must be an adult of sound mind to appoint anyone (Section 183), but even a minor could act for Rekha and bind Rekha to buyers (Section 184).',
      '',
      'The rest of this topic follows the oranges: how else an agency can arise, who else can be brought in, how far Rekha is bound, and when Tashi must pay.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'How an agency arises',
      head: ['Mode', 'What happens', 'Section'],
      rows: [
        ['Express', 'Authority given in words, spoken or written; a formal written authority is a power of attorney', 'Section 187'],
        ['Implied', 'Authority inferred from the circumstances, the conduct of the parties or the ordinary course of dealing', 'Section 187'],
        ['Implied: estoppel', 'The principal’s words or conduct lead a third person to believe in an authority', 'Section 237'],
        ['Implied: holding out', 'The principal knowingly lets a person act as agent and raises no objection', 'Section 237'],
        ['Implied: necessity', 'An emergency lets the agent, or a carrier in charge of goods, act to protect the owner from loss', 'Section 189'],
        ['Implied: husband and wife', 'A wife living with the husband may buy necessaries on the husband’s credit, unless the husband has forbidden it or the seller knows that enough money was given', '—'],
        ['Operation of law', 'The law itself treats one person as the agent of another, as a partner is the agent of the firm', '—'],
        ['Ratification', 'The principal adopts an act done on the principal’s behalf without authority', 'Sections 196 and 197'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Is this ratification valid?',
    steps: [
      { title: '1. Was the act done on behalf of this person?', md: 'An act done on the doer’s own account cannot be ratified (Section 196).' },
      { title: '2. Did this person know the material facts?', md: 'Knowledge that is materially defective makes ratification invalid (Section 198).' },
      { title: '3. Is the whole transaction adopted?', md: 'Ratifying a part ratifies the whole (Section 199). It may be expressed or shown by conduct (Section 197).' },
      { title: '4. Would it hurt a third person?', md: 'Ratification cannot subject a third person to damages or end that person’s right or interest (Section 200).' },
      { title: '5. Is it in time, and has the other party been told?', md: 'Ratification must be made within a reasonable time and communicated to the other party.' },
      { title: '6. Is the act itself valid?', md: 'An act that is void or illegal, such as a forgery, cannot be ratified.' },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'Sub-agent and substituted agent',
      head: ['Point', 'Sub-agent', 'Substituted agent'],
      rows: [
        ['Appointed by', 'The original agent (Section 191)', 'Named by the agent under the principal’s authority (Section 194)'],
        ['When allowed', 'As a rule not, for the agent must act personally. Exceptions: the principal’s express or implied consent, trade custom, the nature of the work, purely routine acts, an unforeseen emergency (Section 190)', 'When the principal has given authority, express or implied, to name someone (Section 194)'],
        ['Control', 'The original agent', 'The principal'],
        ['Whose agent', 'The agent’s appointee', 'The principal’s own agent'],
        ['Does the agent answer for this person?', 'Yes (Section 192)', 'Only if the choice was careless (Section 195)'],
        ['Answers to the principal directly?', 'Only for fraud or wilful wrong (Section 192)', 'Yes, like any agent'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Tashi buys too much',
    md: 'Rekha authorises Tashi to buy 100 crates. Tashi buys 100 crates and also 20 baskets. If the seller’s bill gives a price for each, the excess can be separated: Rekha must pay for the crates and need not take the baskets (Section 227). If the seller charged one sum of ₹ 60,000 for the lot, it cannot be separated, and Rekha may refuse the whole deal (Section 228).',
    table: {
      head: ['Bill', 'What Rekha must pay'],
      rows: [
        ['Crates ₹ 50,000; baskets ₹ 10,000', '₹ 50,000'],
        ['Crates and baskets together ₹ 60,000', 'Nothing, if Rekha refuses the deal'],
      ],
    },
  },
  {
    type: 'table',
    table: {
      caption: 'Is the agent personally bound to the third person?',
      head: ['Situation', 'Agent bound?'],
      rows: [
        ['Principal named, living in India, and can be sued', 'No (Section 230)'],
        ['Goods bought or sold for a merchant living abroad', 'Yes, it is presumed (Section 230)'],
        ['Name of the principal not disclosed', 'Yes, it is presumed (Section 230)'],
        ['Principal named but cannot be sued', 'Yes, it is presumed (Section 230)'],
        ['Agent agrees to be bound, or signs a bill or note in the agent’s own name', 'Yes'],
        ['Trade usage makes the agent liable, or the principal did not exist when the contract was made', 'Yes'],
        ['Agent received money by mistake or by fraud', 'Yes, to return it'],
        ['Person only pretends to be an agent', 'Must compensate the third person if the act is not ratified (Section 235)'],
      ],
    },
  },
  { type: 'why', md: 'Why is a principal bound where the agent had no real authority at all, as in Section 237? The third person cannot look inside the private arrangement and can go only on what the principal says and does. A principal who creates the impression should bear its cost, rather than the outsider who relied on it.' },
  { type: 'check', question: lessonChecks[0] as Question },
  { type: 'why', md: 'Why can a third person hold either the agent or the principal when the name is withheld? The third person agreed without knowing who stood behind the agent, so the agent’s own credit was all that could be relied on. That is why the agent is bound (Section 230). The principal still got the contract, so the principal stays liable as well (Section 233).' },
  { type: 'check', question: lessonChecks[1] as Question },
];

// ---------------------------------------------------------------- cards

const card = (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({
  id: `L10.card-${String(n).padStart(2, '0')}`,
  conceptId,
  front,
  back,
  example,
  usualMistake,
});

const cards: Card[] = [
  card(1, 'c1', 'Agent and principal (Section 182)', 'An agent is employed to act for another, or represents another towards outsiders. The person represented is the principal. The rule rests on the maxim “qui facit per alium, facit per se”: whoever acts through an agent is acting personally.', 'A fruit grower appoints a dealer in another city to sell the crop.', 'Thinking an agent must be a salaried employee.'),
  card(2, 'c1', 'Who may be principal and agent (Sections 183 and 184)', 'Only an adult of sound mind may employ an agent. Any person may be an agent as between principal and third persons, but a minor agent is not responsible to the principal.', 'A 17-year-old agent’s sale binds the adult principal; the minor does not answer to the principal for negligence.', 'Saying a minor cannot be an agent.'),
  card(3, 'c1', 'Consideration and scope of authority (Sections 185 and 188)', 'No consideration is needed to create an agency. An agent has authority for every lawful thing necessary to do the act; one running a business, also for what is usually done in it.', 'A store manager may buy the usual stock without a special instruction.', 'Applying the general rule on consideration to agency.'),
  card(4, 'c2', 'Express and implied authority (Sections 186 and 187)', 'Express authority is given by words spoken or written. Implied authority is inferred from the circumstances of the case.', 'Spoken: “Buy me twenty sacks of wheat.” Implied: leaving someone in charge of a shop.', 'Thinking oral authority is implied.'),
  card(5, 'c2', 'Agency by estoppel (Section 237)', 'A principal whose words or conduct induce a third person to believe an unauthorised act is within the agent’s authority is bound by it.', 'An owner tells a seller that all purchases go through a named person, who in truth has no authority.', 'Looking only for real authority.'),
  card(6, 'c2', 'Agency by necessity (Section 189)', 'In an emergency an agent may do all acts to protect the principal from loss that a person of ordinary prudence would do in that person’s own case. The agent must be unable to reach the principal in time, the necessity must be real, and the agent must act in good faith and in a reasonable way. A carrier in charge of goods can also act in this way to save them.', 'A landslide blocks the road, the fruit is ripening, the owner cannot be reached: the agent sells nearby.', 'Treating a better price as an emergency.'),
  card(7, 'c3', 'Ratification (Sections 196 and 197)', 'A person may ratify or disown an act done on that person’s behalf without authority. If ratified, the same effects follow as if it were authorised. It may be expressed or implied in conduct.', 'Knowingly using a machine bought without authority ratifies the purchase.', 'Thinking ratification must be in words.'),
  card(8, 'c3', 'Limits of ratification (Sections 198 to 200)', 'Materially defective knowledge makes it invalid; ratifying a part ratifies the whole; it cannot subject a third person to damages or end that person’s right or interest. It must also be made within a reasonable time, be communicated to the other party, and concern an act that is not void or illegal.', 'A principal cannot keep the van and refuse the service plan sold with it.', 'Trying to ratify only the useful part.'),
  card(9, 'c4', 'When an agent may delegate (Section 190)', 'An agent cannot employ another for what the agent undertook to do personally, unless the custom of the trade allows a sub-agent or the nature of the agency requires one. An appointment is also proper with the principal’s express or implied consent, for purely routine acts that need no skill or judgment, and in an unforeseen emergency.', 'A clearing agent uses a local firm at a distant port, as the trade does.', 'Assuming an agent may always delegate.'),
  card(10, 'c4', 'Sub-agent (Sections 191 to 193)', 'Employed by and under the control of the agent. If properly appointed, the sub-agent binds the principal, the agent answers to the principal, and the sub-agent answers to the principal only for fraud or wilful wrong. If not, the agent alone answers and the principal is not bound.', 'A sub-agent’s careless sale: the principal claims from the agent.', 'Suing a sub-agent directly for negligence.'),
  card(11, 'c4', 'Substituted agent (Sections 194 and 195)', 'A person named by the agent under the principal’s authority to act for the principal. That person is the principal’s own agent, and the agent is not responsible if ordinary prudence was used in choosing.', 'A broker named at the owner’s request, who then deals with the owner directly.', 'Calling every person brought in a sub-agent.'),
  card(17, 'c7', 'Contracts through an agent (Sections 226 and 229)', 'A contract through an agent has the same consequences as if the principal made it in person. Notice to the agent in the course of the business counts as notice to the principal, as between the principal and third parties.', 'A buyer tells the selling agent of a defect: the principal is taken to know.', 'Thinking the agent is the contracting party.'),
  card(18, 'c7', 'Excess of authority (Sections 227 and 228)', 'If the excess can be separated, only the part within authority binds as between agent and principal. If it cannot, the principal need not recognise the transaction.', 'Chairs and tables priced apart: separable. One lump sum: not separable.', 'Working out a share of a lump sum.'),
  card(19, 'c7', 'Fraud and pretended agents (Sections 235, 236 and 238)', 'An agent’s fraud in the course of the business affects the agreement as if the principal’s; outside the authority it does not. A pretended agent must compensate the third person if the alleged principal does not ratify, and cannot require performance when acting on the person’s own account.', 'A car salesman’s false mileage figure counts against the owner of the showroom.', 'Saying the agent’s fraud is never the principal’s concern.'),
  card(20, 'c8', 'Agent’s personal liability (Section 230)', 'An agent cannot personally enforce or be bound by a contract for the principal, unless so agreed. Such a contract is presumed for a merchant resident abroad, for an unnamed principal, and for a disclosed principal who cannot be sued. Besides these, a pretended agent (Section 235) and an agent who exceeds authority and misleads the third person are personally liable.', 'An agent buying “for a client” without naming the client is personally liable.', 'Saying an agent is never personally liable.'),
  card(21, 'c8', 'Choosing whom to hold (Sections 233 and 234)', 'Where the agent is personally liable, the third person may hold the agent, the principal or both, unless the third person induced a belief that only one would be held liable.', 'A seller tells the principal to rely on the agent alone, and the principal pays the agent: the seller cannot claim from the principal.', 'Thinking the agent’s liability frees the principal.'),
  card(22, 'c8', 'Unknown principal (Sections 231 and 232)', 'A principal unknown to the other party may require performance, subject to that party’s rights against the agent. If the principal appears before completion, that party may refuse on showing it would not otherwise have contracted.', 'A seller sets off an old debt owed by the agent against the unknown principal.', 'Saying an unknown principal can never enforce.'),
  card(26, 'c2', 'Agency by operation of law', 'Where the law itself treats one person as the agent of another, no appointment is needed. A partner is the agent of the firm for the purposes of its business.', 'A partner buys stock for the firm in the ordinary way: the firm is bound, though no one appointed the partner.', 'Looking for words or conduct of appointment.'),
  card(27, 'c2', 'A wife’s implied authority', 'A wife living with the husband in a home of their own has implied authority to pledge the husband’s credit for necessaries, unless the husband forbade it, the goods are not necessaries, enough money was given to the seller’s knowledge, or the seller was told not to give credit. A wife living apart through no fault, and not maintained, has the same authority.', 'A wife buys everyday clothes on credit: the seller may claim from the husband.', 'Thinking a spouse needs an express appointment.'),
  card(28, 'c2', 'Agency by holding out', 'A person who knowingly lets another act as agent, and raises no objection, cannot later deny the agency. It is a branch of estoppel that rests on past dealings the principal allowed.', 'A shop owner has always paid for goods an assistant ordered on credit. The assistant orders more in the usual way after leaving, and the supplier has not been told: the owner must pay.', 'Thinking silence can never create an authority.'),
  card(29, 'c8', 'More cases of an agent’s personal liability', 'The contract itself says so; trade usage makes the agent liable; the principal did not exist when the contract was made; the agent signed in the agent’s own name; the agent received money by mistake or by fraud; or the agent has a personal interest in the subject matter.', 'A promoter orders furniture for a company that is not yet formed: the promoter is personally liable.', 'Stopping at the three cases presumed by Section 230.'),
];

// ---------------------------------------------------------------- hand-written questions

const base = (n: number, conceptId: string, difficulty: Question['difficulty'], marks: number) => ({
  id: `hw:${T}:${String(n).padStart(2, '0')}`,
  templateId: 'handwritten',
  topicId: T,
  conceptId,
  difficulty,
  marks,
});

type Opt = [text: string, mistake?: string, why?: string];

/** A four-option question; `opts[0]` is right, `opts[1]` is the key mistake and `order` says which stands at a, b, c, d. */
function ask(n: number, conceptId: string, difficulty: McqQuestion['difficulty'], text: string, opts: Opt[], order: string, hint: string, working: string): McqQuestion {
  const ids: OptionId[] = ['a', 'b', 'c', 'd'];
  const at = [...order].map(Number);
  return {
    ...base(n, conceptId, difficulty, 1),
    kind: 'mcq',
    prompt: { text },
    conventions: [ACT],
    hints: [hint],
    working: [{ title: 'Apply the rule', text: working }],
    explanation: `${opts[0]?.[0]}. ${working}`,
    options: at.map((k, i) => ({ id: ids[i] as OptionId, text: opts[k]?.[0] ?? '' })),
    answer: ids[at.indexOf(0)] as OptionId,
    errors: opts.slice(1).map((o, i) => ({ value: ids[at.indexOf(i + 1)] as OptionId, mistake: o[1] ?? '', why: o[2] ?? '', ...(i === 0 ? { key: true as const } : {}) })),
  };
}

const handwritten: Question[] = [
  {
    ...base(1, 'c1', 'easy', 2),
    kind: 'tf',
    prompt: { text: `${TF_ASK}\n\nArun Pathak agreed to sell Sunita Lal’s scooter for nothing, as a friend. Because Arun gets no payment, Arun is not Sunita’s agent.` },
    conventions: [ACT],
    hints: ['Does an agency need consideration?'],
    working: [{ title: 'Check the statement', text: 'Section 185: no consideration is necessary to create an agency.' }],
    explanation: 'False. An unpaid agent is still an agent.',
    answer: false,
    reason: 'Section 185 says no consideration is necessary to create an agency, so Arun is Sunita’s agent though unpaid.',
    errors: [{ value: true, mistake: 'Applied the general rule on consideration.', why: 'Section 185 is a special rule for agency.', key: true }],
  },
  {
    ...base(2, 'c2', 'easy', 1),
    kind: 'mcq',
    prompt: { text: 'Pooja Rawat regularly told a timber yard, “Vinod Gill buys for me.” Vinod in truth had no such authority. Relying on this, the yard supplied timber to Vinod for Pooja. How did the agency arise?' },
    conventions: [ACT],
    hints: ['What created the yard’s belief?'],
    working: [{ title: 'Apply the provision', text: 'Section 237: Pooja’s words induced the belief.' }],
    explanation: 'Agency by estoppel: Pooja’s words led the yard to believe in an authority, so Pooja cannot deny it.',
    options: [
      { id: 'a', text: 'Express agency' },
      { id: 'b', text: 'Agency by estoppel' },
      { id: 'c', text: 'Agency by necessity' },
      { id: 'd', text: 'Agency by ratification' },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Took a statement to the yard as an appointment of Vinod.', why: 'The words gave Vinod no authority; they created a belief in the yard.', key: true },
      { value: 'c', mistake: 'Saw an emergency that is not there.', why: 'Section 189 needs an emergency.' },
      { value: 'd', mistake: 'Looked for an adoption after the event.', why: 'Pooja adopted nothing; the words came first.' },
    ],
  },
  {
    ...base(3, 'c3', 'medium', 2),
    kind: 'tf',
    prompt: { text: `${TF_ASK}\n\nFarida Mirza’s friend, with no authority, bought a sofa set and a table for Farida in one transaction. Farida, knowing the facts, can keep the sofa set and refuse the table.` },
    conventions: [ACT],
    hints: ['Section 199 deals with part of a transaction.'],
    working: [{ title: 'Check the statement', text: 'Ratifying part ratifies the whole of the transaction.' }],
    explanation: 'False. By keeping the sofa set Farida ratifies the whole transaction.',
    answer: false,
    reason: 'Under Section 199 a person ratifying an unauthorised act ratifies the whole of the transaction of which it formed a part.',
    errors: [{ value: true, mistake: 'Thought a person may ratify only the useful part.', why: 'Section 199 extends ratification to the whole.', key: true }],
  },
  {
    ...base(4, 'c4', 'medium', 1),
    kind: 'mcq',
    prompt: { text: 'Raghav Saini, an agent with authority to appoint, engaged a sub-agent, Mala Rastogi, who carelessly lost goods of the principal, Omkar Rajan. Mala committed no fraud. From whom can Omkar recover the loss?' },
    conventions: [ACT],
    hints: ['Section 192 sets the line at fraud or wilful wrong.'],
    working: [{ title: 'Apply the provision', text: 'The agent answers to the principal; the sub-agent answers to the agent.' }],
    explanation: 'Only from Raghav: under Section 192 a properly appointed sub-agent answers to the principal only for fraud or wilful wrong.',
    options: [
      { id: 'a', text: 'Only from Mala' },
      { id: 'b', text: 'From either Raghav or Mala' },
      { id: 'c', text: 'Only from Raghav' },
      { id: 'd', text: 'From neither of them' },
    ],
    answer: 'c',
    errors: [
      { value: 'a', mistake: 'Sent the principal after the person at fault.', why: 'A sub-agent does not answer to the principal for negligence.', key: true },
      { value: 'b', mistake: 'Applied the fraud rule to negligence.', why: 'Mala committed no fraud or wilful wrong.' },
      { value: 'd', mistake: 'Thought a proper appointment frees the agent.', why: 'Section 192 keeps the agent responsible.' },
    ],
  },
  {
    ...base(6, 'c8', 'medium', 2),
    kind: 'tf',
    prompt: { text: `${TF_ASK}\n\nAn agent buying goods in Delhi for a merchant resident in Singapore is presumed to be personally bound by the contract.` },
    conventions: [ACT],
    hints: ['Section 230 lists three presumptions.'],
    working: [{ title: 'Check the statement', text: 'Section 230 presumes a contract making the agent personally liable in this case.' }],
    explanation: 'True. This is the first of the three cases in Section 230.',
    answer: true,
    reason: 'Section 230 presumes that the agent agreed to be personally liable where goods are bought or sold for a merchant living abroad.',
    errors: [{ value: false, mistake: 'Applied the default rule.', why: 'A merchant resident abroad is a listed exception.', key: true }],
  },
  ask(11, 'c7', 'complex', 'Kartik tells Malabar Metal Works, “Leena buys for my dairy on the usual credit.” Kartik then privately tells Leena to pay cash only. Leena orders cans on credit from the works, which knows nothing of this. Must Kartik pay the works?', [
    ['Yes, as Kartik led the works to believe in the authority'],
    ['No, as Leena broke a clear instruction', 'Held an outsider to a private instruction.', 'The works did not know of it; the matter lies between Kartik and Leena.'],
    ['No, as Leena alone placed the order', 'Thought the agent is the contracting party.', 'The order was placed for the dairy of Kartik.'],
    ['Yes, as a principal pays for whatever an agent buys', 'Went too far.', 'If the works had known of the instruction, Kartik would not be bound.'],
  ], '1032', 'What had Kartik told the works?', 'Section 237: a principal who by words or conduct leads a third person to believe in an authority is bound by it.'),
  ask(12, 'c4', 'complex', 'Omkar asks Raghav to choose an auctioneer to sell a house for Omkar. After proper enquiry Raghav names Mala, who has a good reputation. Mala loses part of the price through carelessness. From whom can Omkar recover the loss?', [
    ['Only from Mala'],
    ['Only from Raghav', 'Treated Mala as a sub-agent.', 'Mala was named under the authority of Omkar and is the agent of Omkar.'],
    ['From either Raghav or Mala', 'Made the agent answer for the person named.', 'Raghav took proper care in choosing, and that ends the duty (Section 195).'],
    ['From neither of them', 'Thought the authority to name someone ends all liability.', 'Mala is an agent of Omkar and answers for carelessness.'],
  ], '3201', 'Is Mala a sub-agent or a substituted agent?', 'Section 194 makes Mala the agent of Omkar, and Section 195 frees Raghav, who chose with ordinary prudence.'),
  ask(13, 'c8', 'medium', 'Naina buys tiles on credit from a dealer in Naina’s own name. The dealer later learns that Naina was buying for Ila. The price is unpaid. Whom can the dealer sue?', [
    ['Naina, Ila or both'],
    ['Naina alone', 'Freed the principal because the name was kept back.', 'The purchase was made for Ila, who is liable too (Section 233).'],
    ['Ila alone', 'Applied the ordinary rule for a named principal.', 'Naina did not disclose the principal and is personally bound.'],
    ['Neither, as the dealer was misled', 'Thought silence spoils the contract.', 'The contract stands and the price is due.'],
  ], '2013', 'Did the dealer know that there was a principal?', 'An agent who does not disclose the principal is personally bound (Section 230), and the third person may hold either or both (Section 233).'),
];

// ---------------------------------------------------------------- ladder

const hw = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

const ladder = [
  lessonLevel(T, 1, 'Lesson: agent and principal'),
  cardsLevel(T, 2, 'Cards: the law of agency'),
  questionLevel(T, 3, 'recognition', 'Who is the agent, and how did it begin?', 10, 0.8, { kinds: ['tf', 'mcq'], difficulty: ['easy'], conceptIds: ['c1', 'c2'], handwrittenIds: hw(1, 2) }),
  questionLevel(T, 4, 'practice', 'First practice', 8, 0.7, { kinds: ['tf', 'mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Apply the rule', 6, 0.7, {
    templateIds: ['L10.mcq-capacity', 'L10.mcq-emergency-estoppel', 'L10.mcq-sub-or-substituted', 'L10.mcq-principal-bound'],
    handwrittenIds: hw(4),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Creation and ratification', 8, 0.7, {
    templateIds: ['L10.mcq-capacity', 'L10.mcq-emergency-estoppel', 'L10.mcq-ratification'],
    handwrittenIds: hw(3),
  }),
  questionLevel(T, 7, 'medium', 'Principal, agent and third persons', 8, 0.7, { kinds: ['tf', 'mcq'], difficulty: ['medium'], conceptIds: ['c7', 'c8'], handwrittenIds: hw(6, 13) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hw(11, 12) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['tf', 'mcq'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 12, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Agent', definition: 'A person who is employed to act for another, or who represents another towards outsiders (Section 182).' },
  { term: 'Principal', definition: 'The person for whom an agent acts, or who is so represented (Section 182).' },
  { term: 'Express authority', definition: 'Authority given by words spoken or written (Section 187).' },
  { term: 'Implied authority', definition: 'Authority inferred from the circumstances of the case (Section 187).' },
  { term: 'Agency by estoppel', definition: 'Agency a principal cannot deny, having led a third person by words or conduct to believe in it (Section 237).' },
  { term: 'Agency by operation of law', definition: 'Agency that arises because the law itself treats one person as the agent of another, as with a partner and the firm.' },
  { term: 'Agency by necessity', definition: 'Authority an agent has in an emergency to protect the principal from loss (Section 189).' },
  { term: 'Ratification', definition: 'Adopting an act done on one’s behalf without authority, with the same effects as if it had been authorised (Section 196).' },
  { term: 'Sub-agent', definition: 'A person whom the agent employs, and who works for the agency under the agent’s control (Section 191).' },
  { term: 'Substituted agent', definition: 'A person named by an agent, under authority from the principal, to act for the principal, who becomes an agent of the principal (Section 194).' },
  { term: 'Third person', definition: 'The outsider with whom an agent makes a contract for the principal.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P01',
    unitId: 'P01-M2',
    unitTitle: 'Indian Contract Act, 1872',
    title: 'Agency',
    summary:
      'Who may be agent and principal; the ways an agency arises; ratification and its limits; sub-agents and substituted agents; how far a principal answers to third persons; and the undisclosed principal and the agent’s personal liability.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
