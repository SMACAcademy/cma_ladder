/**
 * L22 Courts, tribunals and settling disputes: the topic pack. The Supreme Court and High Courts, civil courts and where
 * to sue, criminal courts under the Sanhita of 2023, tribunals, ways to settle without a trial, and precedent.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, McqQuestion, OptionId } from '../types';

const T = 'L22';
const FRAME = 'Answer on the courts and dispute-settlement laws of India in force now, with the Bharatiya Nagarik Suraksha Sanhita, 2023 for criminal courts.';

const concepts: Concept[] = [
  { id: 'c1', title: 'The Supreme Court and the High Courts', oneLiner: 'One Supreme Court for India and High Courts for the States: original, appellate, writ and other powers.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Civil courts and where to sue', oneLiner: 'Start in the lowest court that has power over the place, the value and the subject of the claim.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Criminal courts', oneLiner: 'Courts of Session and Judicial Magistrates of two classes, each with a ceiling on the sentence it can pass.', links: ['c1'] },
  { id: 'c4', title: 'Tribunals and appeals', oneLiner: 'Special bodies for company, tax, consumer, debt, environment and service disputes, each with its own appeal route.', links: ['c2'] },
  { id: 'c5', title: 'Arbitration, conciliation and mediation', oneLiner: 'An arbitrator decides; a conciliator may suggest terms; a mediator helps the parties settle for themselves.', links: ['c6'] },
  { id: 'c6', title: 'Lok Adalats', oneLiner: 'People’s courts that record settlements without court fee; the award is final and works like a decree.', links: ['c5'] },
  { id: 'c7', title: 'Precedent', oneLiner: 'The reason behind a higher court’s decision binds the courts below it.', links: ['c1'] },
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
    md: 'Girija in Madurai sells a loom to a buyer in Rajkot, who does not pay. Before any hearing, one plain question must be answered: **which door to knock on?** A civil court, a tribunal, an arbitrator or a Lok Adalat? In which city? This topic is a map of those doors.\n\n**At the top.** The **Supreme Court** hears disputes between the Union and States first (**original** jurisdiction, Article 131), hears challenges to High Court judgments (**appellate**, in some cases by its own special leave under Article 136), issues **writs** to protect fundamental rights under Article 32, and gives an opinion when the President asks for one (**advisory**, Article 143). A **High Court** hears appeals from its territory, issues writs under Article 226 for fundamental and other legal rights, and supervises the courts below it (Article 227).\n\n**Contempt and review.** The Supreme Court and every High Court are **courts of record** and can punish **contempt** of themselves (Articles 129 and 215). Disobeying a court’s order on purpose, or breaking a promise given to a court, is civil contempt; acts that attack the court’s authority or obstruct justice are criminal contempt. The Contempt of Courts Act, 1971 allows up to six months’ imprisonment, a fine, or both, and the court may let the person off on a sincere apology. The Supreme Court may also **review** its own judgment (Article 137), but only on narrow grounds such as a plain error. Review is not an appeal: the same court looks again.',
  },
  { type: 'why', md: 'Courts are arranged in levels for two reasons. A mistake at one level can be put right at the next. And if every case began at the top, the few judges there could not do the work that only they can do. That is why a suit starts in the lowest court able to try it.' },
  {
    type: 'table',
    table: {
      caption: 'Civil side and criminal side below the High Court',
      head: ['Civil', 'Criminal'],
      rows: [
        ['Court of the District Judge: principal civil court of the district; also hears appeals from Civil Judges. A further appeal goes to the High Court on a substantial question of law', 'Court of Session: any sentence the law allows; a death sentence needs the High Court’s confirmation. It also hears appeals from Judicial Magistrates'],
        ['Civil Judges of the senior and junior divisions (names differ between States). In some places a Court of Small Causes decides small money claims by a quicker procedure', 'Chief Judicial Magistrate: up to 7 years. Judicial Magistrate, first class: up to 3 years. Second class: up to 1 year'],
        ['Procedure: Code of Civil Procedure, 1908', 'Procedure: Bharatiya Nagarik Suraksha Sanhita, 2023. Offences: Bharatiya Nyaya Sanhita, 2023. Proof: Bharatiya Sakshya Adhiniyam, 2023. All three began on 1 July 2024'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Where can the suit be filed?',
    md: 'Imran, who lives in Nashik, sold machines to Leela, who lives in Cuttack. The contract was made in Rajkot and the price was to be paid there. Leela does not pay.\n\n**Subject:** a claim for money, so a civil court can hear it. **Value:** the lowest court whose money limit covers the claim. **Territory:** where the defendant lives (Cuttack) or where the cause of action arose (Rajkot). Nashik is not on the list, because the plaintiff’s own home does not count.\n\nNow change one fact: Imran wants to recover **land** in Udaipur from Leela. The suit goes to Udaipur alone, because land is dealt with where it lies.',
  },
  {
    type: 'check',
    question: ask('lesson:L22:01', 'c3', 'easy', 'Which is the lowest court that can pass a sentence of imprisonment for two years?', [
      ['Judicial Magistrate of the first class'],
      ['Judicial Magistrate of the second class', 'Gave this court more power than it has.', 'Its limit is one year.'],
      ['Chief Judicial Magistrate', 'Went higher than necessary.', 'A Judicial Magistrate of the first class can already do it.'],
      ['Court of Session', 'Went higher than necessary.', 'A Judicial Magistrate of the first class can already do it.'],
    ], '1032', 'The ceilings are one, three and seven years.', 'Two years is above the one-year limit of the second class and within the three-year limit of the first class.'),
  },
  {
    type: 'table',
    table: {
      caption: 'Some tribunals and commissions',
      head: ['Dispute', 'First forum', 'Next step'],
      rows: [
        ['Company matters; insolvency of companies', 'National Company Law Tribunal', 'National Company Law Appellate Tribunal, then the Supreme Court on a question of law'],
        ['Income tax (after the departmental appeal)', 'Income Tax Appellate Tribunal', 'High Court, on a substantial question of law'],
        ['Recovery of bank loans', 'Debts Recovery Tribunal', 'Debts Recovery Appellate Tribunal'],
        ['Orders of SEBI', 'Securities Appellate Tribunal', 'Supreme Court, on a question of law'],
        ['Defective goods, poor service', 'District Consumer Commission for smaller claims', 'State, then National Consumer Commission'],
        ['Environment', 'National Green Tribunal', 'Supreme Court'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Settling without a trial',
    steps: [
      { title: 'Arbitration', md: 'The parties agree in writing that a private person will decide. The **award** binds them and is enforced like a decree. A court can set it aside only on narrow grounds, such as a denial of a fair hearing. The number of arbitrators must not be even.' },
      { title: 'Conciliation', md: 'A neutral person may suggest terms. Nothing binds until both sides sign; a signed settlement has the effect of an award.' },
      { title: 'Mediation', md: 'A neutral person helps the parties find their own terms and decides nothing. The Mediation Act, 2023 deals with it and is being brought into force in stages. A commercial suit that seeks no urgent order must be preceded by an attempt at mediation.' },
      { title: 'Lok Adalat', md: 'Benches under the Legal Services Authorities Act, 1987 record settlements. No court fee; fee already paid is refunded; the award is final, with no appeal. It cannot settle an offence that the law does not allow to be compounded. A **Permanent Lok Adalat** for public utility services may decide the dispute if settlement fails.' },
    ],
  },
  {
    type: 'text',
    md: '**From court to settlement.** A suit already in court can still be settled outside it. Under Section 89 of the Code of Civil Procedure, 1908, if the court sees a chance of settlement it can send the parties to arbitration, conciliation, mediation or a Lok Adalat. It needs the consent of both sides for arbitration or conciliation.\n\n**Precedent.** The law declared by the Supreme Court binds every other court in India (Article 141). A High Court’s rulings bind the courts below it in its own territory and only persuade other High Courts. What binds is the **ratio decidendi**, the reason on which the decision rests. A remark in passing is **obiter dictum**.\n\nThree words to keep apart: a decision is **reversed** when it is changed on appeal in the same case; it is **overruled** when a higher court rejects its rule in a later case; and it is **distinguished** when a court finds that the facts before it differ on a point that matters.',
  },
  {
    type: 'check',
    question: ask('lesson:L22:02', 'c6', 'easy', 'Two neighbours settle a boundary claim before a Lok Adalat. One of them now wants to appeal. What is the position?', [
      ['No appeal lies, because the award is final'],
      ['An appeal lies to the District Judge', 'Treated the award as an ordinary judgment.', 'The Act of 1987 bars any appeal.'],
      ['An appeal lies only if a court fee is paid', 'Added a condition.', 'Payment of a fee does not create a right of appeal.'],
      ['The award is only a proposal and binds nobody', 'Thought a Lok Adalat only gives advice.', 'The award has the force of a decree.'],
    ], '3102', 'What kind of order is a Lok Adalat’s award?', 'The award rests on the settlement of the parties, works like a decree and is final.'),
  },
];

const card = (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({ id: `${T}.k${String(n).padStart(2, '0')}`, conceptId, front, back, example, usualMistake });

const cards: Card[] = [
  card(1, 'c1', 'Four powers of the Supreme Court', 'Original (Union and States), appellate, writ (Article 32) and advisory (when the President asks).', 'Two States dispute a legal right: original jurisdiction.', 'Thinking the Court hears only appeals.'),
  card(2, 'c1', 'Writ power of a High Court', 'Article 226: writs for fundamental rights and for other legal rights. The Supreme Court’s own writ power is for fundamental rights.', 'An order to an office to do its legal duty: mandamus.', 'Thinking only the Supreme Court issues writs.'),
  card(3, 'c1', 'Superintendence', 'A High Court supervises the courts and tribunals in its territory, other than military tribunals.', 'It can call for returns and lay down how registers are kept.', 'Mixing it up with hearing an appeal.'),
  card(4, 'c2', 'Three tests of a civil court’s power', 'Territory, money value and subject matter. The suit starts in the lowest court that passes all three.', 'A small money claim starts with a Civil Judge, not in the High Court.', 'Checking only the place.'),
  card(5, 'c2', 'Where to sue', 'Land: where it lies. Other claims: where the defendant lives or works for gain, or where the cause of action arose. Damage to goods or person: where the harm was done or where the defendant lives.', 'Seller in Nashik, buyer in Cuttack: Nashik is not enough by itself.', 'Choosing the plaintiff’s home.'),
  card(6, 'c2', 'Res judicata', 'A matter finally decided between the parties cannot be tried again between them. The loser’s remedy is an appeal.', 'A second suit on the same unpaid bill is barred.', 'Mixing up an appeal with a fresh suit.'),
  card(7, 'c3', 'Classes of criminal courts', 'Below the High Court: Courts of Session, Judicial Magistrates of the first class and second class, and Executive Magistrates.', 'Theft is tried by a Judicial Magistrate, not an Executive one.', 'Thinking that an Executive Magistrate tries offences.'),
  card(8, 'c3', 'Limits on imprisonment', 'Second class: 1 year. First class: 3 years. Chief Judicial Magistrate: 7 years. Court of Session: any sentence, but death needs the High Court’s confirmation.', 'Four years: at least the Chief Judicial Magistrate.', 'Sending every serious case straight to the High Court.'),
  card(9, 'c3', 'The three criminal laws from 1 July 2024', 'Bharatiya Nyaya Sanhita (offences), Bharatiya Nagarik Suraksha Sanhita (procedure), Bharatiya Sakshya Adhiniyam (evidence).', 'A cheating charge for an act in 2026 is framed under the Nyaya Sanhita.', 'Mixing up which law covers offences and which covers procedure.'),
  card(10, 'c4', 'What is a tribunal?', 'A body set up by law to decide one kind of dispute, with members who know the field and a simpler procedure than a court.', 'The National Green Tribunal for the environment.', 'Thinking a tribunal can hear any suit.'),
  card(11, 'c4', 'Company and securities forums', 'National Company Law Tribunal: company matters and insolvency of companies; appeal to its Appellate Tribunal. Securities Appellate Tribunal: appeals from SEBI.', 'A merger scheme goes to the National Company Law Tribunal.', 'Sending every company matter to the securities forum.'),
  card(12, 'c4', 'Tax, debt and consumer forums', 'Income Tax Appellate Tribunal; Debts Recovery Tribunal for banks; District, State and National Consumer Commissions for buyers.', 'A bank recovers a large loan before a Debts Recovery Tribunal.', 'Sending a customer’s complaint to the Debts Recovery Tribunal.'),
  card(13, 'c5', 'Arbitration', 'A private person chosen under a written agreement decides. The award is binding and is enforced like a decree.', 'A clause names a sole arbitrator for all disputes under the contract.', 'Treating the award as advice.'),
  card(14, 'c5', 'Setting aside an award', 'Possible only on limited grounds, such as an invalid agreement, no proper notice, or a matter outside the agreement. A court does not rehear the merits.', 'An award made without telling one side of the hearing can be set aside.', 'Treating it as an ordinary appeal.'),
  card(15, 'c5', 'Conciliation and mediation compared', 'Both end in a settlement by consent. A conciliator may put forward terms; a mediator helps the parties find their own. Both are confidential.', 'A helper who writes out possible terms acts as a conciliator.', 'Saying that either one decides the dispute.'),
  card(16, 'c6', 'Award of a Lok Adalat', 'Treated as a decree of a civil court; final and binding; no appeal. Court fee already paid is refunded.', 'A motor accident claim settled in one sitting.', 'Looking for a time limit to appeal.'),
  card(17, 'c6', 'Permanent Lok Adalat', 'For public utility services such as transport, postal, power and water. It first tries settlement and, if that fails, may decide the dispute, unless it concerns an offence.', 'A passenger’s claim against a transport service.', 'Applying the rule for an ordinary Lok Adalat, which cannot decide.'),
  card(18, 'c7', 'Who is bound by whom', 'Supreme Court: binds all other courts. High Court: binds the courts under it. One High Court only persuades another.', 'A Civil Judge follows the High Court of the same State.', 'Treating a decision of an equal court as binding.'),
  card(19, 'c7', 'Ratio and obiter', 'Ratio decidendi: the reason needed for the decision; it binds. Obiter dictum: a remark in passing.', 'A comment on auctions in a case about cheques is obiter.', 'Thinking every sentence of a judgment binds.'),
  card(20, 'c7', 'Reversed, overruled, distinguished', 'Reversed: changed on appeal in the same case. Overruled: its rule rejected by a higher court in a later case. Distinguished: not applied because the facts differ.', 'A 2015 rule rejected in a different case in 2024 is overruled.', 'Using “overruled” for all three.'),
  card(21, 'c1', 'Contempt of court', 'Civil: wilful disobedience of a court’s order, or wilful breach of an undertaking given to a court. Criminal: scandalising the court or obstructing justice. Punishment: up to six months’ imprisonment, a fine, or both.', 'A company goes on building after a High Court orders it to stop.', 'Thinking that contempt carries no punishment.'),
  card(22, 'c1', 'Review by the Supreme Court', 'Article 137: the Court may look again at its own judgment or order, on narrow grounds such as a plain error on its face.', 'A judgment overlooks a section that settles the point.', 'Calling review an appeal; an appeal goes to a higher court.'),
  card(23, 'c1', 'Articles that come in pairs', 'Writs: 32 for the Supreme Court, 226 for a High Court. Contempt: 129 for the Supreme Court, 215 for a High Court.', 'A High Court punishes a person who defies its order: Article 215.', 'Swapping the numbers of the two courts.'),
  card(24, 'c1', 'Articles 131, 137, 141 and 227', '131: disputes between the Union and States start in the Supreme Court. 137: it can review its own judgment. 141: its law binds all courts. 227: a High Court supervises the courts below it.', 'Two States dispute a legal right: Article 131.', 'Taking 137 (review) for a right of appeal.'),
  card(25, 'c2', 'Court of Small Causes', 'A civil court, found in some places, for small money claims. Its procedure is short and the right to appeal is limited.', 'A shop sues for a small unpaid bill.', 'Thinking that it tries small crimes.'),
  card(26, 'c5', 'Section 89 of the Code of Civil Procedure', 'If a pending suit looks fit for settlement, the court may send the parties to arbitration, conciliation, mediation or a Lok Adalat. Arbitration and conciliation need the consent of both sides.', 'Two partners fighting over accounts are sent to mediation.', 'Thinking that a suit once filed can end only in a judgment.'),
];

const handwritten: McqQuestion[] = [
  ask('hw:L22:01', 'c4', 'easy', 'A customer bought a washing machine for home from a dealer. It leaks, and the dealer refuses a repair or refund. Which forum is meant for this complaint?', [
    ['The Consumer Commission'],
    ['The National Company Law Tribunal', 'Looked at the form of the dealer’s business.', 'That Tribunal decides company matters, not complaints about goods.'],
    ['The Debts Recovery Tribunal', 'Treated the refund as a bank debt.', 'That Tribunal is for claims of banks and financial institutions.'],
    ['The Central Administrative Tribunal', 'Took it for a forum for public complaints.', 'It decides service matters of Central Government staff.'],
  ], '2103', 'Who is complaining, and about what?', 'A person who buys goods for own use and finds them defective complains as a consumer.'),
  ask('hw:L22:02', 'c5', 'medium', 'A contract says: “Disputes shall be settled by two arbitrators, one named by each side.” What is wrong with this clause?', [
    ['The number of arbitrators must not be even'],
    ['Only a retired judge can be an arbitrator', 'Added a qualification.', 'The parties may choose a person with any background unless they agree otherwise.'],
    ['Parties cannot name their own arbitrators', 'Thought only a court appoints arbitrators.', 'The parties are free to agree on how arbitrators are chosen.'],
    ['Arbitration must be agreed after the dispute arises', 'Thought a clause made in advance has no force.', 'An agreement may cover future disputes under the contract.'],
  ], '3201', 'What happens if the two disagree?', 'An even number could end in a tie, so the Arbitration and Conciliation Act, 1996 does not allow it.'),
  ask('hw:L22:03', 'c7', 'medium', 'The High Court of State A has held that a certain receipt needs a stamp. The High Court of State B has held that it does not. The Supreme Court has not spoken. What should a Civil Judge in State B do?', [
    ['Follow the High Court of State B'],
    ['Follow the High Court of State A, if its ruling is newer', 'Decided by date.', 'For courts in State B it is their own High Court that binds.'],
    ['Choose whichever ruling seems better reasoned', 'Treated both rulings as advice.', 'One of the two is binding on this judge.'],
    ['Wait until the Supreme Court decides', 'Thought conflict leaves no law.', 'The law for State B is settled by its High Court until it is overruled.'],
  ], '1302', 'Which of the two courts stands above this judge?', 'A High Court’s rulings bind the courts under it and only persuade courts elsewhere.'),
  ask('hw:L22:04', 'c2', 'complex', 'Rohini of Jaipur lent money to Tenzin of Shillong. The loan was given, and was to be repaid, in Kolkata. Tenzin has not paid. Rohini’s daughter lives in Pune and will run the case. Where can the suit be filed?', [
    ['Shillong or Kolkata'],
    ['Jaipur or Kolkata', 'Took the lender’s home for the borrower’s.', 'It is the defendant’s home that counts.'],
    ['Shillong only', 'Forgot the place where the cause of action arose.', 'The loan was given and repayable in Kolkata, so the suit also lies there.'],
    ['Any of the four cities', 'Allowed every place named in the facts.', 'Neither the plaintiff’s home nor a relative’s home gives a court power.'],
  ], '2310', 'Pick out the defendant’s home and the place where the money was lent and repayable.', 'A suit for money lies where the defendant lives (Shillong) or where the cause of action arose (Kolkata).', ['Go by territory alone. The parties have not agreed on any court.']),
  ask('hw:L22:05', 'c6', 'complex', 'Three matters are proposed for an ordinary Lok Adalat: (1) a pending claim for unpaid rent; (2) a dispute over a water bill on which no case has been filed; (3) a pending murder trial. Which can it take up?', [
    ['1 and 2 only'],
    ['1 only', 'Thought only pending cases qualify.', 'It can also take up a dispute that has not yet reached a court.'],
    ['1, 2 and 3', 'Thought every case can be settled.', 'Murder cannot be compounded, so it is outside its power.'],
    ['1 and 3 only', 'Looked only for a pending case.', 'What matters is whether the matter can be settled.'],
  ], '1023', 'Which of these can people settle by agreement?', 'It takes pending cases and disputes not yet filed, but never an offence that the law does not allow to be compounded.'),
];

const hw = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P01',
    unitId: 'P01-M1',
    unitTitle: 'Introduction to law and the legal system',
    title: 'Courts, tribunals and settling disputes',
    summary: 'The Supreme Court, High Courts and the civil and criminal courts below them, where a suit is filed, the main tribunals, arbitration, conciliation, mediation and Lok Adalats, and how precedent works.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder: [
    lessonLevel(T, 1, 'Lesson: which door to knock on'),
    cardsLevel(T, 2, 'Cards: courts, tribunals and settlements'),
    questionLevel(T, 3, 'recognition', 'Name the court or forum', 8, 0.8, { kinds: ['mcq', 'tf'], difficulty: ['easy'], conceptIds: ['c1', 'c3', 'c4'], handwrittenIds: hw(1) }),
    questionLevel(T, 4, 'practice', 'First practice', 8, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy'] }),
    questionLevel(T, 5, 'guided', 'Where to sue and where to appeal', 8, 0.7, { templateIds: ['L22.mcq-place-of-suit', 'L22.mcq-match-appeal', 'L22.mcq-which-forum'], handwrittenIds: hw(4) }, { hintsOpen: true }),
    questionLevel(T, 6, 'medium', 'Settling without a trial', 8, 0.7, { templateIds: ['L22.mcq-adr-outcome', 'L22.mcq-lok-wrong', 'L22.mcq-which-method'], handwrittenIds: hw(2) }),
    questionLevel(T, 7, 'medium', 'Courts and precedent', 8, 0.7, { templateIds: ['L22.mcq-top-wrong', 'L22.mcq-which-article', 'L22.mcq-match-articles', 'L22.mcq-precedent-case', 'L22.tf-precedent', 'L22.tf-criminal'], handwrittenIds: hw(3) }),
    questionLevel(T, 8, 'complex', 'Harder questions', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hw(5) }),
    questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
    questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 12, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
  ],
  glossary: [
    { term: 'Jurisdiction', definition: 'The power of a court to hear and decide a case.' },
    { term: 'Writ', definition: 'A written order of the Supreme Court or a High Court to protect a right, such as habeas corpus or mandamus.' },
    { term: 'Plaint', definition: 'The written statement of claim with which a civil suit begins.' },
    { term: 'Decree', definition: 'The formal decision of a civil court on the rights of the parties in a suit.' },
    { term: 'Cause of action', definition: 'The facts that give a person the right to sue.' },
    { term: 'Res judicata', definition: 'The rule that a matter finally decided between the parties cannot be tried again between them.' },
    { term: 'Contempt of court', definition: 'Defying a court’s order, breaking an undertaking given to it, or attacking its authority or obstructing justice.' },
    { term: 'Review', definition: 'A second look by a court at its own judgment.' },
    { term: 'Tribunal', definition: 'A body set up by law to decide disputes of one kind.' },
    { term: 'Arbitral award', definition: 'The binding decision of an arbitrator or arbitral tribunal.' },
    { term: 'Mediation', definition: 'A process in which a neutral person helps the parties reach their own settlement.' },
    { term: 'Lok Adalat', definition: 'A people’s court, organised under the legal services law, that records settlements.' },
    { term: 'Compoundable offence', definition: 'An offence that the law allows the parties to settle.' },
    { term: 'Ratio decidendi', definition: 'The reason on which a court’s decision rests; the binding part of a judgment.' },
    { term: 'Obiter dictum', definition: 'A remark in a judgment that was not needed for the decision.' },
  ],
});
