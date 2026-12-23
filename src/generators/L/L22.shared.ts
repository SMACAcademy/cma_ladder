/** L22 Courts, tribunals and settling disputes: the frame, the topic's builders and the banks of statements. */
import { F, T, lawKit, type Stmt } from './L21.kit';

export const TOPIC = 'L22';
export const FRAME = 'Answer on the courts and dispute-settlement laws of India in force now, with the Bharatiya Nagarik Suraksha Sanhita, 2023 for criminal courts.';

export const { scenes, which, judge3, tf, match, custom } = lawKit(TOPIC, FRAME);

// ---------------------------------------------------------------- c1: the Supreme Court and the High Courts

export const TOP: Stmt[] = [
  T('dispute', 'A dispute between the Union and a State over a legal right goes straight to the Supreme Court.', 'This is the original jurisdiction of the Supreme Court, and no other court has it.', 'Thought every case starts in a lower court.'),
  F('dispute', 'A dispute between two States over a legal right starts in the District Court.', 'Such a dispute falls within the original jurisdiction of the Supreme Court alone.', 'Treated States like private parties.'),
  T('writ', 'A High Court can issue writs for fundamental rights and also for other legal rights.', 'The writ power of a High Court is wider in purpose than that of the Supreme Court, which protects fundamental rights.', 'Thought only the Supreme Court issues writs.'),
  F('writ', 'Only the Supreme Court can issue a writ to protect a fundamental right.', 'Both the Supreme Court and the High Courts can do so.', 'Forgot the writ power of the High Courts.'),
  T('advice', 'The President may ask the Supreme Court for its opinion on a question of law of public importance.', 'This is the advisory jurisdiction of the Supreme Court.', 'Thought the Court only decides disputes.'),
  F('leave', 'The Supreme Court must hear every appeal that anyone wishes to bring from any court.', 'Appeals need a ground in the Constitution or a statute, or the special leave of the Court, which it may refuse.', 'Thought leave to appeal is a right.'),
  T('watch', 'A High Court supervises the courts and tribunals within its territory.', 'The Constitution gives it superintendence over them, other than military tribunals.', 'Thought the State Government supervises the courts.'),
  F('bench', 'The Supreme Court is bound to follow the earlier decisions of a High Court.', 'Precedent binds downwards; a High Court’s view can only persuade the Supreme Court.', 'Turned the hierarchy upside down.'),
  T('record', 'The Supreme Court and the High Courts can punish for contempt of themselves.', 'Each is a court of record and has this power under the Constitution.', 'Thought contempt is dealt with only by the police.'),
  F('record', 'Contempt of court is a matter of manners and carries no punishment.', 'Under the Contempt of Courts Act, 1971 it can bring imprisonment of up to six months, a fine, or both.', 'Thought contempt cannot be punished.'),
  T('review', 'The Supreme Court can review a judgment that it has itself given.', 'Article 137 gives this power. It is used on narrow grounds, such as a plain error on the face of the judgment.', 'Thought a judgment of the highest court can never be looked at again.'),
  F('review', 'A request for review is heard by a court higher than the one that gave the judgment.', 'Review is a second look by the same court; an appeal goes to a higher one.', 'Mixed up review with an appeal.'),
  F('state', 'Every State must have a High Court that serves no other State.', 'Parliament may set up one High Court for two or more States, and some High Courts do serve more than one.', 'Thought one State always means one High Court.'),
];

// ---------------------------------------------------------------- c2: civil courts and where to sue

export const CIVIL: Stmt[] = [
  T('lowest', 'A suit must be filed in the lowest court that has the power to try it.', 'The Code of Civil Procedure, 1908 keeps the higher courts free for cases that need them.', 'Thought the plaintiff may start wherever the plaintiff likes.'),
  F('lowest', 'A plaintiff may begin any suit in the High Court to save time.', 'A suit begins in the lowest competent court; a higher court is reached by appeal.', 'Skipped the lower courts.'),
  T('land', 'A suit to recover land is filed where the land is situated.', 'For immovable property the place of the property decides the court.', 'Used the place where a party lives.'),
  F('home', 'A person who is owed money can always sue in the city where that person lives.', 'The claim follows the defendant’s place or the place where the cause of action arose.', 'Chose the court by the convenience of the plaintiff.'),
  T('three', 'Territory, value and subject matter together decide which civil court can try a suit.', 'A court needs all three: the right area, a claim within its money limit and a subject open to it.', 'Looked at only one test.'),
  F('consent', 'If both parties agree, a court can decide a subject that the law has kept from it.', 'Consent cannot give a court power over a subject that the law has taken away.', 'Thought consent cures a lack of power.'),
  T('again', 'A matter finally decided between the parties cannot be tried again between them.', 'This is the rule of res judicata: one matter is decided once.', 'Thought a loser can simply file again.'),
  F('again', 'A party who loses a suit may file the same suit again in another court of equal rank.', 'Res judicata bars it; the remedy is an appeal.', 'Mixed up an appeal with a fresh suit.'),
  T('district', 'The court of the District Judge is the principal civil court of a district.', 'It hears original cases within its powers and appeals from the civil judges below it.', 'Placed the civil judges above it.'),
  T('small', 'A Court of Small Causes deals with small money claims by a quicker procedure.', 'Such courts exist in some places to keep small claims away from the longer procedure of an ordinary suit.', 'Thought every claim follows the full procedure.'),
  F('police', 'A civil suit begins when the police file a report in court.', 'A civil suit begins when the plaintiff presents a plaint; a police report belongs to a criminal case.', 'Mixed up civil and criminal procedure.'),
];

// ---------------------------------------------------------------- c3: criminal courts

export const CRIMINAL: Stmt[] = [
  T('classes', 'Each State has Courts of Session and two classes of Judicial Magistrates.', 'The Sanhita names these, along with Executive Magistrates, as the classes of criminal courts below the High Court.', 'Left out one of the classes.'),
  F('city', 'Courts of Judicial Magistrates of the first class exist only in large cities.', 'Every district has them, whatever its size.', 'Thought the class of a Magistrate depends on the size of the place.'),
  T('death', 'A death sentence passed by a Court of Session needs the High Court’s confirmation.', 'A Court of Session can pass any sentence the law allows, but death is not carried out until the High Court confirms it.', 'Thought the Court of Session has the last word.'),
  F('death', 'A Chief Judicial Magistrate can pass a sentence of imprisonment for life.', 'That Magistrate can go up to seven years; life imprisonment is for the Court of Session or above.', 'Gave a Magistrate the powers of a Court of Session.'),
  T('first', 'A Judicial Magistrate of the first class can give up to three years in prison.', 'The Sanhita gives this limit; the second class stops at one year.', 'Mixed up the limits of the two classes.'),
  F('second', 'A Judicial Magistrate of the second class can send a person to prison for five years.', 'The limit for the second class is one year.', 'Gave the second class too much power.'),
  T('executive', 'An Executive Magistrate does not hold trials for offences such as theft.', 'Executive Magistrates do preventive and administrative work; trials belong to the judicial side.', 'Treated an Executive Magistrate as a trial judge.'),
  F('offence', 'The Bharatiya Nagarik Suraksha Sanhita, 2023 defines offences such as theft.', 'The Bharatiya Nyaya Sanhita, 2023 defines offences; the Nagarik Suraksha Sanhita lays down procedure.', 'Mixed up the law on offences with the law on procedure.'),
  T('service', 'A Magistrate may order community service for an offence for which the law allows it.', 'It is work for the benefit of the community, done without pay, and was added by the new criminal laws.', 'Thought prison and fine are the only punishments.'),
  F('evidence', 'The Bharatiya Sakshya Adhiniyam, 2023 fixes the punishment for each offence.', 'It deals with evidence; punishments are in the Bharatiya Nyaya Sanhita, 2023.', 'Mixed up the law of evidence with the law on offences.'),
];

// ---------------------------------------------------------------- c5: arbitration, conciliation, mediation

export const ADR: Stmt[] = [
  T('award', 'An arbitral award binds the parties and can be enforced like a decree of a court.', 'The arbitrator decides the dispute, and the Arbitration and Conciliation Act, 1996 makes the award enforceable.', 'Treated an award as advice.'),
  F('award', 'A party unhappy with an award can have the whole dispute tried afresh by a court.', 'A court can set an award aside only on the limited grounds in the Act; it does not rehear the merits.', 'Treated the challenge as an ordinary appeal.'),
  T('writing', 'An arbitration agreement must be in writing.', 'Writing includes a signed document, an exchange of letters or messages, and electronic communication.', 'Thought a spoken promise to arbitrate is enough.'),
  F('mediator', 'A mediator decides who is right and issues an order.', 'A mediator helps the parties reach their own settlement and cannot impose one.', 'Gave a mediator the job of an arbitrator.'),
  T('secret', 'What is said in a mediation or conciliation is kept confidential.', 'People speak freely only if their words cannot later be used against them in court.', 'Thought the talks can be used as evidence.'),
  F('concil', 'A party must accept whatever settlement the conciliator proposes.', 'A proposal binds no one until the parties accept it and sign the settlement.', 'Treated a proposal as a decision.'),
  T('signed', 'A settlement signed in a conciliation under the Act of 1996 has the effect of an award.', 'It is treated as an arbitral award on agreed terms, so it can be enforced.', 'Thought a signed settlement is only a promise.'),
  F('odd', 'An arbitral tribunal may have two or four arbitrators if the parties so agree.', 'The parties may choose the number, but it must not be an even number.', 'Forgot the rule against an even number.'),
  T('refer', 'A court asked to hear a dispute covered by a valid arbitration agreement refers it to arbitration.', 'It does so when a party asks in time, unless it finds that no valid agreement exists.', 'Thought a party can ignore the clause by suing.'),
  T('pending', 'A civil court can send the parties in a pending suit to try to settle it outside court.', 'Section 89 of the Code of Civil Procedure, 1908 lets the court do so where a settlement looks possible.', 'Thought a suit once filed can end only in a judgment.'),
  F('crime', 'Whether a person is guilty of murder can be settled by arbitration.', 'Guilt of a crime concerns the public, so it is decided only by a criminal court.', 'Thought every dispute can be arbitrated.'),
];

// ---------------------------------------------------------------- c6: Lok Adalats

export const LOK: Stmt[] = [
  T('award', 'An award of a Lok Adalat is treated as a decree of a civil court.', 'The Legal Services Authorities Act, 1987 says so, so it can be enforced directly.', 'Thought the award is only a recommendation.'),
  F('appeal', 'A party can appeal to the District Judge against an award of a Lok Adalat.', 'The award rests on the parties’ own settlement, is final, and is not open to appeal.', 'Treated it as an ordinary judgment.'),
  T('fee', 'Court fee paid in a pending case is refunded if a Lok Adalat settles the case.', 'The refund is meant to encourage settlement.', 'Thought the fee is always lost.'),
  F('impose', 'A Lok Adalat can impose a decision on a party who refuses to settle.', 'It works by settlement; if there is none, the case goes back to the court.', 'Gave a Lok Adalat the power of a court.'),
  T('early', 'A dispute can go to a Lok Adalat before any case has been filed.', 'It can take pending cases and disputes that have not yet reached a court.', 'Thought only pending cases qualify.'),
  F('serious', 'A Lok Adalat can settle an offence that the law does not allow to be compounded.', 'Offences that cannot be compounded are outside its power.', 'Thought every criminal case can be settled there.'),
  T('perm', 'A Permanent Lok Adalat deals with public utility services such as transport and water supply.', 'It is set up for such services and first tries to bring about a settlement.', 'Treated it as an ordinary Lok Adalat.'),
  F('perm', 'A Permanent Lok Adalat has to send the case to court whenever the parties do not settle.', 'If settlement fails it may decide the dispute itself, so long as the dispute does not concern an offence.', 'Applied the rule for an ordinary Lok Adalat.'),
  F('lawyer', 'Only a person represented by an advocate can use a Lok Adalat.', 'Parties may come in person; the aim is a cheap and quick settlement.', 'Added a condition that is not there.'),
  T('free', 'No court fee is charged for taking a dispute to a Lok Adalat.', 'It is meant to be open to those who cannot bear the cost of a suit.', 'Thought a fee is payable as in a suit.'),
];

// ---------------------------------------------------------------- c7: precedent

export const PRECEDENT: Stmt[] = [
  T('sc', 'The law declared by the Supreme Court binds every other court in India.', 'Article 141 of the Constitution says so.', 'Thought a ruling binds only the parties.'),
  F('own', 'The Supreme Court can never depart from its own earlier decision.', 'It can, usually through a larger bench, when it finds the earlier decision wrong.', 'Thought the Court is tied by every past ruling.'),
  T('ratio', 'The binding part of a judgment is the reason on which the decision rests.', 'That reason is the ratio decidendi; the rest is not binding in the same way.', 'Thought every sentence of a judgment binds.'),
  F('obiter', 'A remark made by a judge in passing binds the lower courts as strongly as the ratio.', 'A remark in passing is obiter dictum; it may persuade but it is not the ratio.', 'Gave a passing remark the force of the ratio.'),
  T('hc', 'A District Court must follow the decisions of the High Court of its own State.', 'A High Court’s decisions bind the courts below it within its territory.', 'Thought only the Supreme Court binds.'),
  F('other', 'A decision of the High Court of one State binds the High Court of another State.', 'High Courts are of equal rank; one may be persuaded by another but is not bound.', 'Treated a decision of an equal court as binding.'),
  T('distinguish', 'A court may decline to apply a precedent if the facts are different on a material point.', 'This is called distinguishing; the precedent stays good law for its own facts.', 'Thought a precedent covers all similar cases.'),
  F('statute', 'Once a court has explained an Act, Parliament cannot change that Act.', 'Parliament can amend the Act; the courts then apply the amended law.', 'Placed a ruling above the legislature.'),
  T('overrule', 'When a higher court overrules a decision, that decision stops being good law.', 'The rule in the older case is replaced by the rule in the new one.', 'Thought both rulings stand side by side.'),
  F('down', 'A judgment of a District Court is a binding precedent for all District Courts.', 'Decisions of subordinate courts do not make binding precedent.', 'Thought every judgment makes a precedent.'),
];

export const STATEMENTS: Record<string, Stmt[]> = { TOP, CIVIL, CRIMINAL, ADR, LOK, PRECEDENT };
