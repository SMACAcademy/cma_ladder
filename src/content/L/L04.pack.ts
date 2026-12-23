/**
 * L04 Capacity, free consent, legality and void agreements: the topic pack (concepts, lesson, cards,
 * hand-written questions, ladder and glossary). Who may contract (minors, persons of unsound mind,
 * persons disqualified by law), when consent is free (coercion, undue influence, fraud,
 * misrepresentation, mistake), lawful consideration and object, the agreements the Indian Contract
 * Act, 1872 declares void, and whether each flaw makes an agreement void or voidable.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, Question } from '../types';

const T = 'L04';

const TF_ASK = 'State whether the statement is true or false, and give a reason.';
const ACT = 'The Indian Contract Act, 1872 applies as currently in force.';
const MINOR_AGE = 'A minor is a person who has not completed 18 years of age.';

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  {
    id: 'c1',
    title: 'Minors’ agreements',
    oneLiner: 'An agreement with a minor is void from the start and cannot be ratified, but a minor may be a promisee, and necessaries are paid for out of the minor’s property.',
    links: ['c2', 'c8'],
  },
  {
    id: 'c2',
    title: 'Unsound mind and disqualified persons',
    oneLiner: 'A person must be able to understand a contract and judge its effect when making it, and some adults are disqualified by law from contracting.',
    links: ['c1', 'c8'],
  },
  {
    id: 'c3',
    title: 'Coercion and undue influence',
    oneLiner: 'Consent obtained by a threat of a crime or unlawful detaining of property, or by the abuse of a dominant position, is not free and makes the contract voidable.',
    links: ['c4', 'c8'],
  },
  {
    id: 'c4',
    title: 'Fraud and misrepresentation',
    oneLiner: 'A false statement or concealment meant to deceive is fraud; an honest false statement is misrepresentation; both make the contract voidable, but only fraud gives damages.',
    links: ['c3', 'c5', 'c8'],
  },
  {
    id: 'c5',
    title: 'Mistake',
    oneLiner: 'A mistake of both parties about an essential fact makes the agreement void; a one-sided mistake, a mistake of Indian law or a wrong opinion of value does not.',
    links: ['c4', 'c8'],
  },
  {
    id: 'c6',
    title: 'Lawful consideration and object',
    oneLiner: 'An agreement is void if its object or consideration is forbidden by law, defeats a law, is fraudulent, injures a person or property, is immoral or opposes public policy.',
    links: ['c7', 'c8'],
  },
  {
    id: 'c7',
    title: 'Agreements expressly declared void',
    oneLiner: 'Restraints of marriage, trade and legal proceedings, uncertain agreements and wagers are void, subject to the exceptions in each section.',
    links: ['c6', 'c8'],
  },
  {
    id: 'c8',
    title: 'Void or voidable: the effect of each flaw',
    oneLiner: 'Lack of capacity, a shared mistake of fact, an unlawful object or an expressly void term makes an agreement void; a defect of free consent makes it voidable by the party affected.',
    links: ['c1', 'c3', 'c4', 'c5', 'c6', 'c7'],
  },
];

// ---------------------------------------------------------------- lesson

const lessonChecks: Question[] = [
  {
    id: 'lesson:L04:01',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c1',
    kind: 'tf',
    difficulty: 'easy',
    marks: 2,
    prompt: { text: `${TF_ASK}\n\nIn the story, Ishaan Mehta is personally liable for the hostel bill of ₹ 38,000, so the hostel can recover it out of Ishaan’s future earnings.` },
    conventions: [ACT, MINOR_AGE],
    hints: ['Ishaan is 17. Look at Section 68.'],
    working: [{ title: 'Check the statement', text: 'Food and lodging are necessaries, so the hostel is reimbursed out of the property of Ishaan, not by making Ishaan personally liable.' }],
    explanation: 'False. Section 68 lets the supplier of necessaries be reimbursed out of the property of the minor; the minor is not personally liable, so future earnings cannot be reached.',
    answer: false,
    reason: 'Under Section 68 the supplier of necessaries to a minor is reimbursed only out of the minor’s property; the minor is not personally liable.',
    errors: [{ value: true, mistake: 'Made the minor personally liable for necessaries.', why: 'Section 68 gives a claim against the minor’s property only.', key: true }],
  },
  {
    id: 'lesson:L04:02',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c8',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: 'In the story, Naveen Pillai signed the sale of the shop only because Ajay Thakur threatened to damage it. What is the status of that sale?' },
    conventions: [ACT],
    hints: ['A threat to commit a crime is coercion.', 'What does coercion do to a contract: make it void or voidable?'],
    working: [{ title: 'Apply Sections 15 and 19', text: 'The threat is coercion, so the consent of Naveen was not free and the contract is voidable at the option of Naveen.' }],
    explanation: 'Coercion lets the party who was threatened, here Naveen Pillai, avoid the contract.',
    options: [
      { id: 'a', text: 'Void' },
      { id: 'b', text: 'Voidable at the option of Naveen Pillai' },
      { id: 'c', text: 'Voidable at the option of Ajay Thakur' },
      { id: 'd', text: 'Valid' },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Treated coercion as making the contract void.', why: 'A defect of consent makes the contract voidable, not void.', key: true },
      { value: 'c', mistake: 'Gave the choice to the wrongdoer.', why: 'Only the party whose consent was not free may avoid the contract.' },
      { value: 'd', mistake: 'Ignored the threat.', why: 'Consent caused by coercion is not free consent.' },
    ],
  },
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Three deals and a bet**',
      'Ishaan Mehta is 17 and studying away from home. A hostel has given Ishaan food and lodging for a year on credit, and the bill of ₹ 38,000 is unpaid. Ishaan also owns a small plot inherited from a grandparent.',
      '',
      'Across town, Naveen Pillai has just signed away a shop to Ajay Thakur. Naveen had refused to sell, until Ajay threatened to wreck the place. And Ajay, pleased with the bargain, bet a friend ₹ 5,000 that a particular cricket team would win on Sunday.',
      '',
      'Which of these agreements can be enforced in a court? The Indian Contract Act gives a different answer for each, and the reason lies in **Section 10**: a contract needs parties who are able to contract, consent that is free, consideration and an object that are lawful, and no rule that declares the agreement void.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why the law sorts flaws into void and voidable**',
      'Some flaws go to the root: a party who cannot contract at all, a thing that never existed, an object the law forbids. Such an agreement is **void**; it has no legal effect for anyone.',
      'Other flaws only spoil one party’s consent: a threat, an abuse of trust, a lie. Here the law lets the wronged party choose: the contract is **voidable** at that party’s option, and binds until avoided.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**The rules in brief**',
      '• **Capacity (Sections 11 and 12).** A minor (under 18) cannot contract: the agreement is void from the start, cannot be ratified at majority, and a lie about age changes nothing. A minor may still be a promisee. A person must be of sound mind, able to understand the contract and judge its effect, at the time of contracting. Alien enemies, convicts under sentence, insolvents (as to property vested in the receiver) and companies acting beyond their objects are disqualified, and foreign ambassadors cannot be sued without the consent of the Central Government.',
      '• **Necessaries (Section 68).** Whoever supplies necessaries to a person who cannot contract is reimbursed a reasonable price out of that person’s property; there is no personal liability.',
      '• **Free consent (Sections 14 to 22).** Coercion (Section 15: an act forbidden by the penal law, now the Bharatiya Nyaya Sanhita, 2023, or unlawful detaining of property; an old Madras ruling, still followed in exam answers, treats a **threat of suicide** in the same way), undue influence (Section 16), fraud (Section 17) and misrepresentation (Section 18) make the contract voidable (Sections 19 and 19A). Mere silence is not fraud unless there is a duty to speak or silence equals speech. A shared mistake of essential fact makes the agreement void (Section 20); a one-sided mistake or a mistake of Indian law does not (Sections 21 and 22). The right to rescind is lost if the wronged party affirms the contract, or once a third party has gained rights in good faith, for value and without notice.',
      '• **Legality (Sections 23 to 30).** An unlawful object or consideration makes the agreement void (Sections 23 and 24); one example is a bargain to **stifle a prosecution**, that is, to drop a serious criminal case for money. Restraints of marriage (26), trade (27) and legal proceedings (28), uncertain agreements (29) and wagers (30) are void, each with its own exceptions.',
      '• **Restraints that stand.** The seller of goodwill (Section 27); a partner while in the firm, an outgoing partner, partners on dissolution and a partner who sells goodwill (Sections 11, 36, 54 and 55 of the Indian Partnership Act, 1932), within reasonable limits; full service during employment; and a term to buy from one supplier alone while the agreement runs.',
      '• **Bets and what surrounds them.** A lottery is a wager, and running one without the Government’s leave is also a crime. An ordinary wager is void but not forbidden, so an agreement **collateral** to it, such as a loan to pay a lost bet, can be enforced. Some States have treated such collateral agreements differently: older books say that a wager is **illegal** in Gujarat and Maharashtra, so expect that answer if a question asks in which State it is.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Each flaw and its effect',
      head: ['Flaw', 'Section', 'Effect', 'Who can act on it'],
      rows: [
        ['Minor or person of unsound mind', '11, 12', 'Void from the start', 'No one can enforce it against the incapable party'],
        ['Coercion', '15, 19', 'Voidable', 'The party coerced'],
        ['Undue influence', '16, 19A', 'Voidable; may be set aside on just terms', 'The party influenced'],
        ['Fraud', '17, 19', 'Voidable, with damages', 'The party deceived'],
        ['Misrepresentation', '18, 19', 'Voidable, no damages for fraud', 'The party misled'],
        ['Mistake of essential fact by both parties', '20', 'Void', '—'],
        ['Unlawful object or consideration', '23, 24', 'Void', '—'],
        ['Restraint of marriage, trade or legal proceedings; uncertainty; wager', '26 to 30', 'Void, unless an exception applies', '—'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Answering a case question on validity',
    steps: [
      { title: 'Name the flaw', md: 'Is it about capacity, consent, the object or a term the Act declares void? Each has its own section: Section 15 for coercion, Section 27 for a restraint of trade.' },
      { title: 'Exception', md: 'If the section has an exception (goodwill, arbitration, a minor’s marriage, a horse-race prize, ordinary diligence), check whether the facts meet every part of it.' },
      { title: 'Match the facts', md: 'Take each fact that matters and match it to the words of the section: who threatened whom, who knew what, what was restrained and how far.' },
      { title: 'Choose the option', md: 'Decide first: valid, void or voidable, and by whom. Then read the reasons. An option can give the right verdict with a wrong reason, such as “void, because the parents did not agree”.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: necessaries supplied to a minor',
    md: [
      'Ishaan Mehta, aged 17, owns a plot worth ₹ 4,00,000 and has no one else to provide for daily needs. The table lists what was supplied on credit.',
      '',
      '**Rule.** Section 68: a supplier of necessaries suited to the condition in life of a person incapable of contracting is reimbursed out of that person’s property. Only a reasonable price is reimbursed and there is no personal liability.',
      '**Facts applied.** Food and lodging and the prescribed textbooks meet actual needs; the gaming console does not. The reasonable value of the necessaries is ₹ 36,000 + ₹ 4,500 = ₹ 40,500.',
      '**Conclusion.** The suppliers can recover ₹ 40,500 out of the plot, not the ₹ 43,000 charged, and nothing for the console; Ishaan is not personally liable.',
    ].join('\n'),
    table: {
      head: ['Item', 'Price charged', 'Reasonable value', 'Necessary?'],
      rows: [
        ['Food and lodging for a year', '₹ 38,000', '₹ 36,000', 'Yes'],
        ['Textbooks prescribed for the course', '₹ 5,000', '₹ 4,500', 'Yes'],
        ['A gaming console', '₹ 32,000', '₹ 30,000', 'No'],
      ],
    },
  },
  { type: 'check', question: lessonChecks[0] as Question },
  { type: 'check', question: lessonChecks[1] as Question },
];

// ---------------------------------------------------------------- cards

const card = (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({
  id: `${T}-card-${String(n).padStart(2, '0')}`,
  conceptId,
  front,
  back,
  example,
  usualMistake,
});

const cards: Card[] = [
  card(1, 'c1', 'What is the effect of an agreement made by a minor?', 'It is void from the start (Section 11). It cannot be ratified on attaining majority, and the minor cannot be held to it even after lying about age.', 'Pooja Bhatt borrows ₹ 50,000 at 16 and confirms the debt in writing at 18; the lender still cannot sue on the loan.', 'Calling a minor’s agreement voidable, or thinking it can be ratified at 18.'),
  card(2, 'c1', 'What can a supplier of necessaries to a minor recover, and from what?', 'A reasonable price, out of the property of the minor (Section 68). The minor is not personally liable, and the parents are not liable merely as parents.', 'Food and lodging worth ₹ 36,000 supplied to a minor who owns a plot: ₹ 36,000 is recovered out of the plot.', 'Allowing the price charged, or suing the minor personally.'),
  card(3, 'c2', 'What is the test of a sound mind for contracting?', 'Whether the person, at the time of contracting, can understand the contract and form a rational judgement as to its effect on that person’s interests (Section 12).', 'Arun Shah, usually of sound mind, signs a promise to pay ₹ 75,000 for old furniture while delirious with fever; the agreement is void.', 'Judging by intelligence, or by the person’s usual state rather than the state at the time.'),
  card(4, 'c2', 'Name four kinds of persons disqualified from contracting, or restricted, by law.', 'An alien enemy during a war (without Government permission), a convict while under sentence, an insolvent as to property vested in the receiver, and a company acting beyond its objects. A foreign ambassador can contract but cannot be sued without the consent of the Central Government.', 'A convict agrees from prison to sell a flat worth ₹ 30,00,000: the agreement does not bind. Once the sentence is over, the same person can sell it.', 'Thinking an ambassador cannot contract, or that a convict’s incapacity is for life.'),
  card(5, 'c3', 'What is coercion?', 'Committing or threatening to commit an act forbidden by the criminal law, or unlawfully detaining or threatening to detain property, to make a person enter into an agreement (Section 15). It may be used by anyone, against anyone.', 'A warehouse keeper who holds back goods until the owner agrees to pay ₹ 20,000 extra uses coercion.', 'Thinking coercion must come from the other party to the contract.'),
  card(6, 'c3', 'When is undue influence presumed, and who must disprove it?', 'Where one party holds real or apparent authority over the other, stands in a fiduciary relation, or deals with someone weakened by age, illness or distress (Section 16(2)). If such a party makes an unconscionable bargain, that party must prove there was no undue influence (Section 16(3)).', 'A doctor buys a patient’s plot worth ₹ 20,00,000 for ₹ 8,00,000 during treatment; the doctor must prove the bargain was fair.', 'Presuming undue influence between spouses, or between landlord and tenant.'),
  card(7, 'c4', 'What does fraud include?', 'Stating as a fact what one knows to be untrue, active concealment, a promise made with no intention of keeping it, and any other act fitted to deceive, all done to deceive or to induce the contract (Section 17).', 'A seller who paints over cracks before selling a house for ₹ 45,00,000 commits fraud without saying a word.', 'Thinking fraud needs a spoken lie.'),
  card(8, 'c4', 'How does misrepresentation differ from fraud?', 'In misrepresentation the maker believes the false statement to be true (Section 18). Both make the contract voidable, but damages for deceit are available only for fraud.', 'A seller who honestly repeats a wrong output figure from an old brochure when selling a ₹ 3,00,000 machine misrepresents.', 'Giving damages for an innocent misrepresentation.'),
  card(9, 'c4', 'Is silence fraud?', 'Mere silence is not fraud, unless the person keeping silent has a duty to speak or the silence is itself equivalent to speech (Explanation to Section 17).', 'A buyer of a ₹ 6,00,000 tractor says, "If you say nothing I shall take it to be sound"; staying silent about a known defect is then fraud.', 'Treating every silence about a defect as fraud.'),
  card(10, 'c5', 'When does a mistake make an agreement void?', 'When both parties are mistaken about a matter of fact essential to the agreement (Section 20), such as the existence of the subject matter.', 'Tea worth ₹ 2,40,000 that both parties think is in a warehouse had burnt the day before: the agreement is void.', 'Calling a shared mistake of fact voidable.'),
  card(11, 'c5', 'Which mistakes do not affect a contract?', 'A mistake by one party alone (Section 22), a mistake as to Indian law (Section 21) and an erroneous opinion of value (Explanation to Section 20). A mistake as to foreign law counts as a mistake of fact.', 'A buyer who pays ₹ 25,000 for a ring believing, unknown to the seller, that it is solid gold is bound.', 'Letting a party avoid a contract for a mistake only that party made.'),
  card(12, 'c6', 'When is the object or consideration of an agreement unlawful?', 'When it is forbidden by law, would defeat a law, is fraudulent, involves injury to a person or property, is immoral, or is opposed to public policy (Section 23). Such an agreement is void.', 'Paying ₹ 1,00,000 to someone to use influence with officials for a government post is opposed to public policy.', 'Thinking only crimes make an object unlawful.'),
  card(13, 'c6', 'What if part of a single consideration is unlawful?', 'The whole agreement is void if a part of a single consideration is unlawful, or if a single object rests on several considerations and one of them is unlawful (Section 24).', 'One salary of ₹ 40,000 a month for running a licensed shop and selling smuggled goods: the whole agreement is void.', 'Trying to enforce the lawful part.'),
  card(14, 'c7', 'Which restraints are void, and what are the exceptions?', 'Restraint of an adult’s marriage (Section 26; a minor’s marriage is excepted), restraint of trade (Section 27; the seller of goodwill within reasonable local limits is excepted) and restraint of legal proceedings (Section 28; arbitration is excepted).', 'A seller of goodwill for ₹ 8,00,000 may agree not to open a similar shop in the same city for three years.', 'Treating every restraint of trade as void, or a restraint after employment as valid.'),
  card(15, 'c7', 'What are uncertain agreements and wagers?', 'An agreement is void if its meaning is unclear and nothing in it can make it clear (Section 29). An agreement by way of wager is void (Section 30), but a subscription of ₹ 500 or more towards a horse-race prize is not unlawful, and insurance and skill competitions are not wagers.', 'A bet of ₹ 5,000 on a cricket match is void; a crossword prize of ₹ 10,000 won by skill is not a wager.', 'Treating insurance as a wager, or a wager as voidable.'),
  card(16, 'c8', 'Void or voidable: how do you tell?', 'Lack of capacity, a shared mistake of essential fact, an unlawful object and the agreements of Sections 26 to 30 make an agreement void. Coercion, undue influence, fraud and misrepresentation let the party whose consent was not free avoid it.', 'A sale of a shop for ₹ 12,00,000 signed under a threat binds until the seller avoids it; a loan to a 16-year-old binds no one.', 'Giving the option to avoid to the wrongdoer.'),
  card(17, 'c1', 'What can a minor do under the law of contract?', 'Take the benefit of a promise, receive property, act as an agent for an adult and be admitted to the benefits of a partnership. None of these makes the minor personally liable, and a minor cannot be declared insolvent.', 'An aunt sends a 16-year-old to order curtains for ₹ 8,000 in the name of the aunt: the aunt must pay the shop.', 'Thinking that nothing done by a minor has any effect in law.'),
  card(18, 'c3', 'Which threats and pressures are lawful?', 'A threat to sue for a debt that is truly due, and a hard price asked in an ordinary business dealing. Neither is coercion or undue influence.', 'A creditor who says “pay the ₹ 60,000 you owe or I will go to court” does nothing wrong.', 'Treating every threat as coercion, or every hard bargain as undue influence.'),
  card(19, 'c4', 'When can a party who was told something false still not avoid the contract?', 'When the statement did not cause the consent; when an honest misstatement could have been found out with ordinary diligence; or when the party learned the truth and chose to go on.', 'A buyer who finds out the lie and still pays the last ₹ 50,000 has affirmed the contract.', 'Thinking that any false statement always lets the other party out.'),
  card(20, 'c3', 'Is a threat of suicide coercion?', 'The Madras High Court held in 1917 that it is, under Section 15, and exam answers still follow that ruling, though the penal law behind it has since changed. The threat may come from anyone and may be against anyone.', 'A release of a ₹ 5,00,000 share, signed because a relative made such a threat, can be avoided.', 'Thinking that only a threat to harm the person who signs counts.'),
  card(21, 'c6', 'What is stifling a prosecution?', 'Agreeing to drop a criminal case for a crime that the law does not let the parties settle, in return for money or property. The agreement is void as opposed to public policy (Section 23).', 'A promise of ₹ 50,000 to end a robbery case cannot be enforced.', 'Mixing it up with the settlement of a civil claim, which is lawful.'),
  card(22, 'c7', 'Lottery, wager and collateral agreement', 'A lottery is a wager and so void (Section 30). A wager is not forbidden by law, so an agreement collateral to it can be enforced. Some States have treated such agreements differently.', 'A friend who lends ₹ 10,000 to pay a lost bet can recover the loan.', 'Thinking that everything connected with a bet is void.'),
  card(23, 'c7', 'Which restraints of trade does the Partnership Act allow?', 'An agreement that a partner will do no other business while a partner (Section 11). Reasonable limits on a similar business for an outgoing partner (Section 36), on dissolution (Section 54) and on a sale of goodwill (Section 55).', 'An outgoing partner is paid ₹ 6,00,000 and agrees not to open a like shop in Jaipur for two years.', 'Thinking that the sale of goodwill is the only exception.'),
  card(24, 'c7', 'Is an exclusive supply term a restraint of trade?', 'Ordinarily not while the agreement runs: a dealer may agree to buy or sell the goods of one supplier alone. A bar that goes on after the agreement ends is void (Section 27).', 'A shop that got a ₹ 40,000 freezer agrees to stock only one ice cream for three years.', 'Treating a bar after the agreement ends in the same way as one during it.'),
  card(25, 'c8', 'When is the right to rescind a voidable contract lost?', 'When the wronged party affirms the contract; when the parties can no longer be put back where they were; or when a third party has gained rights in good faith, for value and without notice.', 'A car got by fraud is resold for ₹ 3,00,000 to an innocent buyer: the first seller can claim damages but not the car.', 'Thinking that fraud lets a seller take the goods back from anyone.'),
];

// ---------------------------------------------------------------- hand-written questions

const hwId = (n: number) => `hw:${T}:${String(n).padStart(2, '0')}`;
const hw = (n: number) => ({ id: hwId(n), templateId: 'handwritten', topicId: T });

const handwritten: Question[] = [
  {
    ...hw(2),
    conceptId: 'c3',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: 'Harish Menon tells Anil Joshi that unless Anil Joshi sells a scooter to Harish Menon for ₹ 20,000, Harish Menon will burn the standing crop of Anil Joshi. Anil Joshi sells. Which factor affects the consent of Anil Joshi?' },
    conventions: [ACT],
    hints: ['Burning a crop is a crime.'],
    working: [{ title: 'Apply Section 15', text: 'A threat to commit a crime to obtain the sale is coercion.' }],
    explanation: 'Threatening to commit an act forbidden by the criminal law to make a person enter into an agreement is coercion under Section 15.',
    options: [
      { id: 'a', text: 'Undue influence' },
      { id: 'b', text: 'Coercion' },
      { id: 'c', text: 'Fraud' },
      { id: 'd', text: 'None: the consent is free' },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Called a threat undue influence.', why: 'There is no relation of dominance between the two; the consent came from a threat of a crime.', key: true },
      { value: 'c', mistake: 'Called a threat fraud.', why: 'Nothing false was stated or hidden; the consent was obtained by a threat.' },
      { value: 'd', mistake: 'Held the consent free.', why: 'Anil Joshi sold only because of the threat.' },
    ],
  },
  {
    ...hw(3),
    conceptId: 'c4',
    kind: 'mcq',
    difficulty: 'medium',
    marks: 1,
    prompt: { text: 'Leela Fernandes sells a second-hand laptop to Kunal Arora for ₹ 32,000, saying that the battery was replaced last month. Leela Fernandes honestly believes this after misreading an old repair bill without checking it, but the battery was never replaced. Which statement is correct?' },
    conventions: [ACT],
    hints: ['Did Leela Fernandes believe the statement?'],
    working: [{ title: 'Apply Section 18', text: 'An honest but false statement of fact that induced the sale is misrepresentation.' }],
    explanation: 'Leela Fernandes believed the statement, so there was no intention to deceive: this is misrepresentation. Kunal Arora may avoid the contract, but has no claim for fraud.',
    options: [
      { id: 'a', text: 'It is fraud, so Kunal Arora may rescind and claim damages for fraud.' },
      { id: 'b', text: 'It is misrepresentation, so Kunal Arora may choose to avoid the contract.' },
      { id: 'c', text: 'It is a mistake of fact by both parties, so the contract is void.' },
      { id: 'd', text: 'Kunal Arora has no remedy, because the seller acted honestly.' },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Called an honest false statement fraud.', why: 'Fraud needs an intention to deceive; Leela Fernandes believed the statement.', key: true },
      { value: 'c', mistake: 'Called it a shared mistake.', why: 'The buyer was misled by a statement of the seller; this is misrepresentation, not a mistake under Section 20.' },
      { value: 'd', mistake: 'Thought honesty removes every remedy.', why: 'An innocent false statement that induces a contract is misrepresentation, which makes the contract voidable.' },
    ],
  },
  {
    ...hw(5),
    conceptId: 'c6',
    kind: 'mcq',
    difficulty: 'medium',
    marks: 1,
    prompt: { text: 'For a single salary of ₹ 40,000 a month, Ravi Kumar agrees to manage the licensed medicine shop of Sanjay Bhatt and, from the same shop, to sell goods that Sanjay Bhatt brings in without paying the duty the law requires. What is the status of the agreement?' },
    conventions: [ACT],
    hints: ['Is there one consideration for two objects, one of them unlawful?'],
    working: [{ title: 'Apply Section 24', text: 'One salary is paid for a lawful object and an unlawful object together, so the whole agreement is void.' }],
    explanation: 'Under Section 24, one unlawful part of a single consideration makes the whole agreement void.',
    options: [
      { id: 'a', text: 'Void as a whole, because one salary pays for both' },
      { id: 'b', text: 'Valid for managing the shop, and void only for selling the goods' },
      { id: 'c', text: 'Valid, because Ravi Kumar did not bring in the goods' },
      { id: 'd', text: 'Voidable at the option of Ravi Kumar' },
    ],
    answer: 'a',
    errors: [
      { value: 'b', mistake: 'Split a single consideration.', why: 'One salary covers both objects, so the lawful part cannot be separated; Section 24 voids the whole agreement.', key: true },
      { value: 'c', mistake: 'Thought only the person who brought in the goods is affected.', why: 'Selling the goods is itself part of the object of the agreement.' },
      { value: 'd', mistake: 'Treated an unlawful object as a defect of consent.', why: 'An unlawful object makes the agreement void, not voidable.' },
    ],
  },
  {
    ...hw(6),
    conceptId: 'c7',
    kind: 'tf',
    difficulty: 'easy',
    marks: 2,
    prompt: { text: `${TF_ASK}\n\nAn agreement by which Tanvi Joshi, aged 25, promises never to marry in return for ₹ 2,00,000 is void.` },
    conventions: [ACT],
    hints: ['Read Section 26.'],
    working: [{ title: 'Check the statement', text: 'Section 26 voids an agreement that restrains the marriage of an adult; Tanvi Joshi is 25.' }],
    explanation: 'True. Section 26 makes void every agreement that restrains the marriage of an adult.',
    answer: true,
    reason: 'Section 26 makes void every agreement that restrains the marriage of an adult, and Tanvi Joshi is 25.',
    errors: [{ value: false, mistake: 'Thought a freely made promise not to marry binds.', why: 'Section 26 voids such a restraint however freely agreed.', key: true }],
  },
  {
    ...hw(7),
    conceptId: 'c2',
    kind: 'mcq',
    difficulty: 'complex',
    marks: 1,
    prompt: { text: 'Which of these persons can make a valid contract to sell a car at the time stated?' },
    conventions: [ACT],
    hints: ['Test each person at the moment of contracting.', 'A disqualification may be temporary, or limited to certain property.'],
    working: [{ title: 'Test each person', text: 'A person usually of unsound mind may contract in a lucid interval; a convict under sentence, an alien enemy in wartime without permission and a sane person while delirious cannot.' }],
    explanation: 'Section 12 allows a person usually of unsound mind to contract when of sound mind, so a patient in a lucid interval can contract.',
    options: [
      { id: 'a', text: 'Arjun Nair, a patient in a mental hospital, during a lucid interval confirmed by the doctors' },
      { id: 'b', text: 'Bina Das, a sane person, while delirious from a high fever' },
      { id: 'c', text: 'Charan Gill, while serving a sentence of imprisonment' },
      { id: 'd', text: 'Dmitri Volkov, a national of a country at war with India, during the war and without Government permission' },
    ],
    answer: 'a',
    errors: [
      { value: 'b', mistake: 'Looked only at the usual state of mind.', why: 'A person usually of sound mind cannot contract while of unsound mind (Section 12).', key: true },
      { value: 'c', mistake: 'Gave a convict capacity during the sentence.', why: 'A convict is disqualified from contracting while undergoing the sentence.' },
      { value: 'd', mistake: 'Ignored the war.', why: 'An alien enemy cannot contract with a person in India during a war without the permission of the Government.' },
    ],
  },
  {
    ...hw(8),
    conceptId: 'c8',
    kind: 'tf',
    difficulty: 'medium',
    marks: 2,
    prompt: { text: `${TF_ASK}\n\nA contract that Gopal Rathi was induced to make by the fraud of Mehul Shah is void, so Gopal Rathi cannot choose to keep it.` },
    conventions: [ACT],
    hints: ['Fraud is a defect of consent.'],
    working: [{ title: 'Check the statement', text: 'Section 19 makes a contract caused by fraud voidable at the option of the party deceived.' }],
    explanation: 'False. Fraud makes the contract voidable at the option of Gopal Rathi, who may avoid it or keep it and insist on performance.',
    answer: false,
    reason: 'Under Section 19 a contract caused by fraud is voidable at the option of the party deceived, who may avoid it or affirm it.',
    errors: [{ value: true, mistake: 'Treated fraud as making the contract void.', why: 'A defect of consent makes a contract voidable; the deceived party chooses.', key: true }],
  },
  {
    ...hw(10),
    conceptId: 'c8',
    kind: 'mcq',
    difficulty: 'medium',
    marks: 1,
    prompt: { text: 'Prem Chand, aged 80 and frail, lives with and depends on a grandchild, Asha Chand, for everything. Asha Chand persuades Prem Chand to sell a house worth ₹ 90,00,000 to Asha Chand for ₹ 30,00,000. What is the status of the sale?' },
    conventions: [ACT],
    hints: ['Is Asha Chand in a position to dominate the will of Prem Chand?', 'What does undue influence do to a contract?'],
    working: [{ title: 'Apply Sections 16 and 19A', text: 'Asha Chand can dominate the will of a frail, dependent grandparent and made an unconscionable bargain, so the sale is voidable at the option of Prem Chand.' }],
    explanation: 'Undue influence lets the party who was influenced, here Prem Chand, avoid the contract (Section 19A).',
    options: [
      { id: 'a', text: 'Void' },
      { id: 'b', text: 'Voidable at the option of Asha Chand' },
      { id: 'c', text: 'Voidable at the option of Prem Chand' },
      { id: 'd', text: 'Valid' },
    ],
    answer: 'c',
    errors: [
      { value: 'a', mistake: 'Treated undue influence as making the contract void.', why: 'Undue influence is a defect of consent, which makes the contract voidable.', key: true },
      { value: 'b', mistake: 'Gave the choice to the dominant party.', why: 'Only the party whose consent was not free may avoid the contract.' },
      { value: 'd', mistake: 'Ignored the dominant position.', why: 'A frail, dependent person selling at a third of the value to the person in control points to undue influence.' },
    ],
  },
  {
    ...hw(11),
    conceptId: 'c1',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: 'Rohit Sinha borrowed ₹ 30,000 from Meena Paul at the age of 16. At 18, Rohit Sinha promised in writing to repay that loan, and Meena Paul gave nothing new in return. A month later Rohit Sinha borrowed ₹ 10,000 more. Neither loan has been repaid. What can Meena Paul recover?' },
    conventions: [ACT, MINOR_AGE],
    hints: ['Take the two loans one at a time.', 'Can a void agreement be confirmed later?'],
    working: [{ title: 'Take each loan', text: 'The loan at 16 was void. The later promise cannot ratify it, and nothing new was given for that promise. The loan at 18 was made by an adult and binds.' }],
    explanation: 'Only the ₹ 10,000 lent at 18. The first agreement was void from the start, so there is nothing to ratify.',
    options: [
      { id: 'a', text: 'Both loans, ₹ 40,000' },
      { id: 'b', text: 'Only the first loan, ₹ 30,000' },
      { id: 'c', text: 'Only the second loan, ₹ 10,000' },
      { id: 'd', text: 'Nothing at all' },
    ],
    answer: 'c',
    errors: [
      { value: 'a', mistake: 'Treated a minor’s agreement as one that can be ratified.', why: 'What was void from the start cannot be confirmed at 18.', key: true },
      { value: 'b', mistake: 'Turned the two loans round.', why: 'It is the loan taken as a minor that cannot be recovered.' },
      { value: 'd', mistake: 'Let the void loan spoil the valid one.', why: 'The second loan was a separate contract made by an adult.' },
    ],
  },
  {
    ...hw(12),
    conceptId: 'c5',
    kind: 'mcq',
    difficulty: 'complex',
    marks: 1,
    prompt: { text: 'Seema Kohli agrees to buy a car from Rajiv Bose for ₹ 4,50,000. Unknown to both, the car had been destroyed in a fire the night before. Seema Kohli also believed, wrongly, that the car was a 2022 model; Rajiv Bose had said nothing of its age. Why is Seema Kohli not bound?' },
    conventions: [ACT],
    hints: ['There are two mistakes. Who made each of them?'],
    working: [
      { title: 'The age of the car', text: 'Only the buyer was mistaken, so Section 22 leaves the contract standing.' },
      { title: 'The loss of the car', text: 'Both were mistaken about whether the car existed, so Section 20 makes the agreement void.' },
    ],
    explanation: 'The shared mistake about the existence of the car makes the agreement void. The mistake about its age, made by one party alone, would not have been enough.',
    options: [
      { id: 'a', text: 'Both parties thought that the car existed' },
      { id: 'b', text: 'Seema Kohli was wrong about its model year' },
      { id: 'c', text: 'Rajiv Bose said nothing about its age' },
      { id: 'd', text: 'Rajiv Bose cannot now deliver the car' },
    ],
    answer: 'a',
    errors: [
      { value: 'b', mistake: 'Let a party avoid a contract for a mistake only that party made.', why: 'A one-sided mistake of fact does not affect a contract (Section 22).', key: true },
      { value: 'c', mistake: 'Treated mere silence as fraud.', why: 'Silence is fraud only where there is a duty to speak or it amounts to speech.' },
      { value: 'd', mistake: 'Looked at performance and not at the making of the agreement.', why: 'The car was gone before the agreement, so there was never a contract to perform.' },
    ],
  },
];

// ---------------------------------------------------------------- ladder

const hws = (...ns: number[]) => ns.map(hwId);

const ladder = [
  lessonLevel(T, 1, 'Lesson: who can contract, and when consent counts'),
  cardsLevel(T, 2, 'Cards: capacity, consent and void agreements'),
  questionLevel(T, 3, 'recognition', 'Spot the flaw', 10, 0.8, {
    kinds: ['tf', 'mcq'],
    difficulty: ['easy'],
    handwrittenIds: hws(2, 6, 11),
  }),
  questionLevel(T, 4, 'practice', 'Capacity to contract', 8, 0.7, {
    kinds: ['tf', 'mcq'],
    difficulty: ['easy', 'medium'],
    conceptIds: ['c1', 'c2'],
    handwrittenIds: hws(11),
  }),
  questionLevel(T, 5, 'guided', 'Free consent', 6, 0.7, {
    kinds: ['tf', 'mcq'],
    difficulty: ['easy', 'medium'],
    conceptIds: ['c3', 'c4', 'c5'],
    handwrittenIds: hws(2, 3),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Legality and void agreements', 6, 0.7, {
    templateIds: ['L04.mcq-unlawful-object', 'L04.tf-lawful-object', 'L04.mcq-expressly-void', 'L04.tf-void-agreements', 'L04.mcq-object-right', 'L04.mcq-void-cases'],
    handwrittenIds: hws(5, 6),
  }),
  questionLevel(T, 7, 'medium', 'Void or voidable?', 6, 0.7, {
    templateIds: ['L04.mcq-void-or-voidable', 'L04.tf-void-or-voidable', 'L04.mcq-mistake-effect', 'L04.tf-mistake', 'L04.mcq-mistake-wrong', 'L04.mcq-fraud-or-misrepresentation', 'L04.mcq-necessaries-amount'],
    handwrittenIds: hws(8, 10),
  }),
  questionLevel(T, 8, 'complex', 'Harder cases', 6, 0.7, {
    kinds: ['mcq'],
    difficulty: ['complex'],
    handwrittenIds: hws(7, 12),
  }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 10, 0.7, {
    kinds: ['tf', 'mcq'],
    difficulty: ['easy', 'medium', 'complex'],
    handwrittenIds: hws(3, 5, 10),
  }),
  questionLevel(T, 10, 'challenge', 'Challenge', 10, 0.6, {
    kinds: ['tf', 'mcq'],
    difficulty: ['medium', 'complex'],
  }),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Competent to contract', definition: 'Of the age of majority, of sound mind and not disqualified by any law (Section 11).' },
  { term: 'Minor', definition: 'A person who has not completed 18 years of age; an agreement with a minor is void from the start.' },
  { term: 'Necessaries', definition: 'Goods and services suited to the condition in life of a person and to that person’s actual needs, such as food, clothing, lodging, education and medical care.' },
  { term: 'Sound mind', definition: 'The ability, at the time of contracting, to understand the contract and form a rational judgement as to its effect on one’s interests (Section 12).' },
  { term: 'Free consent', definition: 'Consent that owes nothing to coercion, undue influence, fraud, misrepresentation or mistake (Section 14).' },
  { term: 'Coercion', definition: 'Committing or threatening an act forbidden by the criminal law, or unlawfully detaining property, to make a person enter into an agreement (Section 15).' },
  { term: 'Undue influence', definition: 'Use of a dominant position over the other party to gain an unfair advantage (Section 16).' },
  { term: 'Fraud', definition: 'A false statement known to be false, active concealment, a promise without intention to perform, or another act meant to deceive, done to induce a contract (Section 17).' },
  { term: 'Misrepresentation', definition: 'A false statement of fact made innocently, believing it true, that induces a contract (Section 18).' },
  { term: 'Void agreement', definition: 'An agreement not enforceable by law (Section 2(g)); it has no legal effect for either party.' },
  { term: 'Voidable contract', definition: 'An agreement enforceable at the option of one party but not of the other (Section 2(i)); it binds until that party avoids it.' },
  { term: 'Wagering agreement', definition: 'A promise to pay on an uncertain event in which neither party has any interest except winning or losing; void under Section 30.' },
  { term: 'Collateral agreement', definition: 'A separate agreement connected with another one, such as a loan taken to pay a bet.' },
  { term: 'Stifling a prosecution', definition: 'Agreeing to drop a criminal case, for a crime that the parties may not settle, in return for money or property.' },
  { term: 'Restraint of trade', definition: 'An agreement that stops a person from carrying on a lawful profession, trade or business; void under Section 27 except for the seller of goodwill within reasonable local limits.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P01',
    unitId: 'P01-M2',
    unitTitle: 'Indian Contract Act, 1872',
    title: 'Capacity, free consent, legality and void agreements',
    summary:
      'Who is competent to contract (minors, persons of unsound mind, persons disqualified by law) and the claim for necessaries; when consent is free, and the effect of coercion, undue influence, fraud, misrepresentation and mistake; lawful consideration and object; the agreements declared void (restraints of marriage, trade and legal proceedings, uncertainty and wagers) with their exceptions; and whether each flaw makes an agreement void or voidable.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
