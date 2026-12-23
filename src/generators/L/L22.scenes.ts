/** L22 scene banks: which jurisdiction, which forum, which method, and what follows from a settlement or a precedent. */
import { classScene, type Scene } from './L21.kit';

// ---------------------------------------------------------------- c1: which jurisdiction of the higher courts

const ORIG = 'Original jurisdiction';
const APP = 'Appellate jurisdiction';
const WRIT = 'Writ jurisdiction';
const ADV = 'Advisory jurisdiction';
const SUP = 'Power of superintendence';
const PUN = 'Power to punish for contempt';
const REV = 'Power of review';

const power = classScene({
  [ORIG]: 'Original jurisdiction is the power to hear a case first, before any other court.',
  [APP]: 'Appellate jurisdiction is the power to hear a challenge to a lower court’s decision.',
  [WRIT]: 'Writ jurisdiction is the power to issue orders such as mandamus to protect rights.',
  [ADV]: 'Advisory jurisdiction is the Supreme Court’s power to give an opinion the President asks for.',
  [SUP]: 'Superintendence is a High Court’s power to supervise the courts below it.',
  [PUN]: 'The power to punish for contempt protects the authority of the court when its orders are defied.',
  [REV]: 'Review is the power of a court to look again at its own judgment.',
});

export const POWERS: Scene[] = [
  power('water', 'Two States dispute a legal right over the use of a border road and take the matter to the Supreme Court.', ORIG, 'A dispute between States on a legal right starts in the Supreme Court.', [APP, 'Thought the Supreme Court hears only appeals.'], [ADV, 'Took a dispute for a request for an opinion.'], [WRIT, 'Took a dispute between States for a claim to a fundamental right.']),
  power('union', 'The Union and a State dispute which of them owns a legal right over a mine, and no court has yet looked at it.', ORIG, 'The Supreme Court alone hears such a dispute first.', [APP, 'Thought the Supreme Court hears only appeals.'], [SUP, 'Mixed up deciding a dispute with supervising courts.'], [ADV, 'Took a dispute for a request for an opinion.']),
  power('civil-appeal', '{p} loses an appeal in a High Court on a point of law and, with permission, challenges the judgment in the Supreme Court.', APP, 'A challenge to a High Court judgment is an appeal.', [ORIG, 'Forgot that another court has already decided the case.'], [WRIT, 'Took an appeal for a writ petition.'], [ADV, 'Took a challenge for a request for an opinion.']),
  power('hc-appeal', '{co} Limited challenges the decree of a District Judge in the High Court.', APP, 'The High Court is asked to correct a lower court’s decision.', [ORIG, 'Forgot that the District Judge has already decided the case.'], [SUP, 'Took an appeal for general supervision.'], [WRIT, 'Took an appeal for a writ petition.']),
  power('mandamus', '{p} asks the High Court to order a public office to do a duty that the law requires of it.', WRIT, 'An order to a public authority to do its duty is the writ of mandamus.', [APP, 'Forgot that there is no decision of a lower court to challenge.'], [SUP, 'Mixed up a public office with a lower court.'], [ADV, 'Took a petition for a request for an opinion.']),
  power('habeas', 'A person is held without lawful authority. A relative asks the Supreme Court to order that the person be produced and freed.', WRIT, 'This is the writ of habeas corpus, which protects personal liberty.', [APP, 'Forgot that there is no judgment to challenge.'], [ADV, 'Took a petition for a request for an opinion.'], [SUP, 'Mixed up the custody of a person with the supervision of courts.']),
  power('opinion', 'The President refers a doubtful question of law of public importance to the Supreme Court and asks for its view.', ADV, 'Only the President can seek such an opinion.', [ORIG, 'Took a question for a dispute between parties.'], [APP, 'Forgot that no decision is being challenged.'], [WRIT, 'Took a question for a claim to a right.']),
  power('inspect', 'A High Court calls for returns from the courts below it and lays down the forms in which their registers are kept.', SUP, 'Calling for returns and settling forms are part of supervising the subordinate courts.', [APP, 'Took general supervision for the hearing of an appeal.'], [WRIT, 'Took general supervision for an order to protect a right.'], [ORIG, 'Took supervision for the trial of a case.']),
  power('defy', 'A High Court orders {co} Limited to stop dumping waste. Its directors read the order and openly go on dumping. The High Court takes action against them.', PUN, 'Wilful disobedience of a court’s order is contempt of court.', [SUP, 'Mixed up the supervision of lower courts with action against those who defy an order.'], [APP, 'Forgot that no decision of a lower court is being challenged.'], [WRIT, 'Took the punishment for defying an order for the order itself.']),
  power('undertaking', '{p} promises the Supreme Court in writing not to sell a house while a case is pending, and then knowingly sells it. The Court calls {p} to answer for this.', PUN, 'Wilful breach of an undertaking given to a court is contempt of court.', [ORIG, 'Took the breach for a new dispute between parties.'], [REV, 'Mixed up punishing a person with looking again at a judgment.'], [ADV, 'Took a charge for a request for an opinion.']),
  power('again', 'The Supreme Court is asked to look again at a judgment that it gave last month, because the judgment has a plain error on its face.', REV, 'A court that looks again at its own judgment uses the power of review.', [APP, 'Mixed up a second look by the same court with an appeal to a higher one.'], [ORIG, 'Took the request for a new case.'], [SUP, 'Mixed up a court’s own judgment with the work of lower courts.']),
];

// ---------------------------------------------------------------- c1: which Article gives the power

const article = classScene({
  'Article 32': 'Article 32 lets a person move the Supreme Court to enforce a fundamental right.',
  'Article 129': 'Article 129 makes the Supreme Court a court of record, with power to punish for contempt of itself.',
  'Article 131': 'Article 131 gives the Supreme Court its original jurisdiction in disputes between the Union and States.',
  'Article 136': 'Article 136 lets the Supreme Court give special leave to appeal.',
  'Article 137': 'Article 137 lets the Supreme Court review its own judgment or order.',
  'Article 141': 'Article 141 makes the law declared by the Supreme Court binding on all courts.',
  'Article 143': 'Article 143 lets the President ask the Supreme Court for its opinion.',
  'Article 215': 'Article 215 makes every High Court a court of record, with power to punish for contempt of itself.',
  'Article 226': 'Article 226 lets a High Court issue writs.',
  'Article 227': 'Article 227 gives a High Court superintendence over the courts and tribunals in its territory.',
});

export const ARTICLES: Scene[] = [
  article('sc-writ', '{p} goes straight to the Supreme Court for a writ to enforce a fundamental right.', 'Article 32', 'Article 32 gives the right to move the Supreme Court to enforce a fundamental right.', ['Article 226', 'Mixed up the Supreme Court with a High Court.'], ['Article 136', 'Took a writ petition for an appeal by special leave.'], ['Article 131', 'Took a claim to a right for a dispute between governments.']),
  article('hc-writ', '{p} asks a High Court for a writ ordering a city office to issue a licence that the law entitles {p} to.', 'Article 226', 'Article 226 lets a High Court issue writs for fundamental rights and for other purposes.', ['Article 32', 'Mixed up a High Court with the Supreme Court.'], ['Article 227', 'Mixed up a writ against an office with the supervision of courts.'], ['Article 215', 'Took a writ petition for a case of contempt.']),
  article('watch', 'A High Court calls for returns from every civil court and tribunal in its territory and settles the forms they must use.', 'Article 227', 'Article 227 gives a High Court superintendence over the courts and tribunals in its territory.', ['Article 226', 'Mixed up supervising courts with issuing writs.'], ['Article 141', 'Mixed up supervision with binding precedent.'], ['Article 215', 'Mixed up supervision with contempt.']),
  article('sc-contempt', 'A company knowingly disobeys an order of the Supreme Court, which now takes action for contempt of itself.', 'Article 129', 'Article 129 gives the Supreme Court the power to punish for contempt of itself.', ['Article 215', 'Mixed up the Supreme Court with a High Court.'], ['Article 137', 'Mixed up punishing contempt with reviewing a judgment.'], ['Article 141', 'Took disobeying an order for ignoring a precedent.']),
  article('hc-contempt', 'A company knowingly disobeys an order of a High Court, which now takes action for contempt of itself.', 'Article 215', 'Article 215 gives a High Court the power to punish for contempt of itself.', ['Article 129', 'Mixed up a High Court with the Supreme Court.'], ['Article 227', 'Mixed up contempt with the supervision of courts.'], ['Article 226', 'Mixed up punishing contempt with issuing a writ.']),
  article('dispute', 'The Union and a State dispute a legal right, and the case starts in the Supreme Court.', 'Article 131', 'Article 131 gives the Supreme Court original jurisdiction in such a dispute.', ['Article 143', 'Took a dispute for a request for an opinion.'], ['Article 136', 'Took a new case for an appeal.'], ['Article 32', 'Took a dispute between governments for a claim to a fundamental right.']),
  article('review', 'The Supreme Court is asked to look again at a judgment of its own.', 'Article 137', 'Article 137 gives the Supreme Court the power to review its own judgment or order.', ['Article 136', 'Mixed up review with an appeal.'], ['Article 129', 'Mixed up review with contempt.'], ['Article 141', 'Mixed up changing a judgment with following it.']),
  article('binding', 'A District Judge has to follow the law that the Supreme Court has declared.', 'Article 141', 'Article 141 makes the law declared by the Supreme Court binding on all courts.', ['Article 227', 'Mixed up precedent with supervision by the High Court.'], ['Article 137', 'Mixed up following a judgment with reviewing it.'], ['Article 129', 'Took the duty to follow a ruling for a matter of contempt.']),
  article('opinion', 'The President asks the Supreme Court for its opinion on a question of law of public importance.', 'Article 143', 'Article 143 gives the Supreme Court its advisory jurisdiction.', ['Article 131', 'Took a question for a dispute.'], ['Article 137', 'Took a new question for the review of an old judgment.'], ['Article 32', 'Took a question for a claim to a fundamental right.']),
  article('leave', '{p}, who has no other right of appeal, asks the Supreme Court for special leave to appeal against the order of a tribunal.', 'Article 136', 'Article 136 lets the Supreme Court, at its discretion, give special leave to appeal.', ['Article 137', 'Mixed up an appeal with the review of the Court’s own judgment.'], ['Article 227', 'Mixed up an appeal with supervision by a High Court.'], ['Article 131', 'Took an appeal for a case that starts in the Supreme Court.']),
];

export const ARTICLE_PAIRS = [
  { a: 'Article 32', b: 'Writs of the Supreme Court for fundamental rights' },
  { a: 'Article 129', b: 'Contempt of the Supreme Court' },
  { a: 'Article 131', b: 'Disputes between the Union and States' },
  { a: 'Article 136', b: 'Special leave to appeal' },
  { a: 'Article 137', b: 'Review by the Supreme Court of its own judgment' },
  { a: 'Article 141', b: 'Law declared by the Supreme Court binds all courts' },
  { a: 'Article 143', b: 'Opinion given to the President' },
  { a: 'Article 215', b: 'Contempt of a High Court' },
  { a: 'Article 226', b: 'Writs of a High Court' },
  { a: 'Article 227', b: 'Supervision of the lower courts by a High Court' },
];

// ---------------------------------------------------------------- c4: which forum

const NCLT = 'National Company Law Tribunal';
const ITAT = 'Income Tax Appellate Tribunal';
const DRT = 'Debts Recovery Tribunal';
const CONS = 'Consumer Commission';
const NGT = 'National Green Tribunal';
const CAT = 'Central Administrative Tribunal';
const SAT = 'Securities Appellate Tribunal';

const forum = classScene({
  [NCLT]: 'The National Company Law Tribunal decides company matters and corporate insolvency.',
  [ITAT]: 'The Income Tax Appellate Tribunal hears appeals on income tax.',
  [DRT]: 'A Debts Recovery Tribunal hears recovery claims of banks and financial institutions.',
  [CONS]: 'Consumer Commissions hear complaints about defective goods and deficient services.',
  [NGT]: 'The National Green Tribunal decides disputes about the environment.',
  [CAT]: 'The Central Administrative Tribunal decides service disputes of Central Government employees.',
  [SAT]: 'The Securities Appellate Tribunal hears appeals against orders of SEBI.',
});

export const FORUMS: Scene[] = [
  forum('oppression', 'Minority shareholders of {co} Private Limited complain that the company is being run unfairly against them.', NCLT, 'Complaints of oppression and mismanagement go to this Tribunal.', [SAT, 'Thought every company matter is a securities matter.'], [DRT, 'Mixed up shareholders with lenders.'], [CONS, 'Treated a shareholder as a consumer.']),
  forum('cirp', 'A supplier wants to start the insolvency process against {co} Limited, which has not paid a large undisputed debt.', NCLT, 'It is the authority for the insolvency of companies.', [DRT, 'Thought every unpaid debt goes there.'], [CONS, 'Treated a trade supplier as a consumer.'], [SAT, 'Thought every company matter is a securities matter.']),
  forum('tax', '{p} disagrees with an appellate order of the income tax department and wants to go to the next forum.', ITAT, 'It is the final authority on facts in income tax.', [CAT, 'Thought a dispute with a department is a service matter.'], [DRT, 'Treated tax due as a bank debt.'], [NCLT, 'Took a tax matter for a company matter.']),
  forum('bank', '{co} Bank Limited wants to recover a large unpaid loan from a borrower.', DRT, 'Banks use these Tribunals for debts above the limit fixed by law.', [NCLT, 'Thought a bank’s claims are company matters.'], [CONS, 'Reversed the roles of bank and customer.'], [ITAT, 'Took a loan for a tax.']),
  forum('phone', '{p} bought a refrigerator for home use. It never worked, and the shop refuses to repair or replace it.', CONS, 'A buyer for own use with defective goods is a consumer.', [NCLT, 'Thought a claim against a shop run by a company is a company matter.'], [DRT, 'Treated the refund as a bank debt.'], [NGT, 'Chose a forum for the environment.']),
  forum('river', 'Residents complain that a dye unit is releasing untreated water into a river.', NGT, 'Damage to the environment is the subject of this Tribunal.', [CONS, 'Treated the residents as consumers of the unit.'], [CAT, 'Thought it deals with all public complaints.'], [NCLT, 'Looked at the unit’s form and not at the dispute.']),
  forum('promotion', '{p}, an employee of a Central Government office, challenges the refusal of a promotion.', CAT, 'Recruitment and service conditions of Central Government staff are its subject.', [NCLT, 'Chose the forum for companies.'], [ITAT, 'Thought any dispute with a department goes to a tax forum.'], [CONS, 'Treated an employee as a consumer.']),
  forum('sebi', 'SEBI imposes a penalty on {p}, a stock broker, and {p} wants to appeal.', SAT, 'Appeals from SEBI go to this Tribunal.', [NCLT, 'Thought company law covers the securities market.'], [ITAT, 'Took a penalty for a tax.'], [CAT, 'Thought an order of a public body is a service matter.']),
  forum('insurance', '{p} insured a home. The insurer refuses to settle a valid claim after a flood.', CONS, 'Refusing a valid claim is a deficiency in service.', [DRT, 'Treated the claim as a bank debt.'], [NGT, 'Looked at the flood and not at the dispute.'], [NCLT, 'Looked at the insurer’s form and not at the dispute.']),
  forum('merger', '{co} Limited and {co2} Limited need approval for their scheme of merger.', NCLT, 'Schemes of merger are sanctioned by this Tribunal.', [SAT, 'Thought mergers are approved by the forum for SEBI appeals.'], [ITAT, 'Looked at the tax effect of a merger.'], [DRT, 'Looked at the lenders of the companies.']),
];

// ---------------------------------------------------------------- c5: which method

const ARB = 'Arbitration';
const MED = 'Mediation';
const CON = 'Conciliation';
const LOKA = 'Lok Adalat';
const LIT = 'A civil suit in court';

const method = classScene({
  [ARB]: 'In arbitration a neutral person chosen under the parties’ agreement decides the dispute by an award.',
  [MED]: 'In mediation a neutral person helps the parties talk and find their own settlement.',
  [CON]: 'In conciliation a neutral person may also put forward the terms of a settlement.',
  [LOKA]: 'A Lok Adalat is a people’s court held under the legal services law, which records a settlement.',
  [LIT]: 'In a suit a judge appointed by the State decides the case by a decree.',
});

export const METHODS: Scene[] = [
  method('clause', 'A supply contract says that disputes shall be decided by a sole person named by both sides, whose decision will be final. That person hears both sides and gives a written decision.', ARB, 'A private person decides by agreement of the parties, and the decision is an award.', [MED, 'Overlooked that the neutral person decides.'], [LIT, 'Thought only a judge can decide a dispute.'], [CON, 'Overlooked that the neutral person decides.']),
  method('panel', '{co} Limited and {co2} Limited each name one person. Those two choose a third, and the three give a decision that both companies must obey.', ARB, 'Three persons chosen under the parties’ agreement give a binding award.', [CON, 'Took a deciding panel for one that only proposes terms.'], [LOKA, 'Took a private panel for a people’s court.'], [LIT, 'Took a private panel for a court.']),
  method('talk', 'A trained neutral person meets two partners together and then apart, helps each see the other’s needs, and never suggests who is right. They write their own settlement.', MED, 'The neutral person only helps; the terms are the parties’ own.', [ARB, 'Thought the neutral person gave a decision.'], [CON, 'Overlooked that no terms were put forward.'], [LOKA, 'Took a private meeting for a people’s court.']),
  method('court-med', 'A judge sends a family property case to a neutral person in the court’s own centre, who helps the family talk. They settle in their own words.', MED, 'A court may refer a pending case to mediation.', [LIT, 'Thought the case stayed with the judge throughout.'], [ARB, 'Thought the neutral person gave a decision.'], [LOKA, 'Took the court’s centre for a people’s court.']),
  method('propose', 'Under the Act of 1996, a neutral person listens to both sides and then draws up possible terms for them to accept or refuse. They change one term and sign.', CON, 'Putting forward terms for the parties to accept is the mark of conciliation.', [ARB, 'Took proposed terms for a binding decision.'], [MED, 'Overlooked that the neutral person put forward terms.'], [LIT, 'Took the neutral person for a judge.']),
  method('invite', '{p} writes to {q} under the Act of 1996 inviting talks through a neutral person who will suggest terms. {q} may refuse, and then the talks do not begin.', CON, 'Conciliation begins only when the other side accepts the written invitation.', [ARB, 'Overlooked that nothing binds either side in advance.'], [LIT, 'Took an invitation for a summons.'], [LOKA, 'Took private talks for a people’s court.']),
  method('people', 'Hundreds of motor accident claims are taken up in one day by benches set up by a legal services authority. Those who agree have their terms recorded as an award.', LOKA, 'Benches set up under the legal services law record settlements in bulk.', [LIT, 'Took the benches for ordinary courts.'], [ARB, 'Took the word “award” for a decision by an arbitrator.'], [MED, 'Overlooked the body that organised it.']),
  method('bill', 'A villager and an electricity office settle an unpaid bill before a bench of the legal services authority. No fee is paid and no appeal is possible.', LOKA, 'No court fee and no appeal are marks of a Lok Adalat.', [ARB, 'Looked only at the lack of an appeal.'], [MED, 'Overlooked the body before which they settled.'], [LIT, 'Took the bench for an ordinary court.']),
  method('suit', '{p} files a plaint for {amt}. A judge hears witnesses and passes a decree that {q} may appeal against.', LIT, 'A plaint, a judge and a decree are the marks of a suit.', [ARB, 'Took a decree for an award.'], [LOKA, 'Took an ordinary court for a people’s court.'], [CON, 'Took a judge for a neutral helper.']),
];

// ---------------------------------------------------------------- c5: what follows

export const OUTCOMES: Scene[] = [
  { id: 'clause-suit', text: 'A contract between {co} Limited and {co2} Limited has a valid arbitration clause. {co} Limited files a suit on a dispute it covers. {co2} Limited at once asks the court to send the dispute to arbitration.', answer: 'The court sends the parties to arbitration', mark: 'sends the parties', wrong: [['The court tries the suit, because it was filed first', 'Thought a suit defeats the clause.', 'A valid clause is honoured when a party asks in time.'], ['The court tries the suit, because a clause cannot shut out a judge', 'Thought arbitration clauses are void.', 'The law allows parties to choose arbitration.'], ['The clause ends, because one party has sued', 'Thought one party can cancel the clause alone.', 'One side’s suit does not end the agreement.']], rule: 'Under the Act of 1996 a court refers parties to arbitration when there is a valid agreement and a party asks in time.' },
  { id: 'wrong-award', text: 'An arbitrator, after a fair hearing, decides for {p}. {q} thinks the arbitrator believed the wrong witness and asks a court to set the award aside on that ground alone.', answer: 'The request fails, because a court does not weigh the evidence again', mark: 'does not weigh', wrong: [['The request succeeds, because every decision can be appealed on facts', 'Treated the challenge as an appeal.', 'The grounds for setting aside an award are few and are listed in the Act.'], ['The request succeeds if {q} pays the cost of a new hearing', 'Invented a condition.', 'Payment does not create a ground.'], ['The request fails, because no court can ever look at an award', 'Went too far.', 'A court can set an award aside, but only on limited grounds.']], rule: 'An award can be set aside only on limited grounds, such as a denial of a fair hearing, and not because a judge might have believed another witness.' },
  { id: 'no-notice', text: 'An arbitrator gives an award against {q}, who was never told of the hearing.', answer: 'A court can set the award aside, because {q} had no chance to be heard', mark: 'no chance to be heard', wrong: [['The award stands, because awards are final', 'Took “final” to mean beyond all question.', 'Lack of proper notice is one of the grounds for setting an award aside.'], ['The award stands, because {q} should have asked about the date', 'Put the duty on the wrong side.', 'The parties must be given proper notice.'], ['The award becomes a proposal that {q} may accept', 'Mixed up arbitration with conciliation.', 'An award is never a mere proposal.']], rule: 'A party who was not given proper notice, or could not present the case, can have the award set aside.' },
  { id: 'even', text: 'An agreement says that disputes shall go to four arbitrators.', answer: 'That number is not allowed, because it must not be even', mark: 'must not be even', wrong: [['That number is allowed, because the parties agreed to it', 'Thought consent settles everything.', 'The parties may fix the number, but not an even one.'], ['That number is allowed if one of the four is a judge', 'Invented a condition.', 'The law does not make an even number good in this way.'], ['That number is not allowed, because there must be only one', 'Mixed up the default with the rule.', 'One is the number when the parties do not fix any; three is common.']], rule: 'Parties may choose the number of arbitrators, but it must not be an even number.' },
  { id: 'walk-out', text: '{p} and {q} try mediation. After two meetings {q} finds no common ground.', answer: '{q} may leave, and the dispute is open to be decided elsewhere', mark: 'may leave', wrong: [['The mediator now decides the dispute', 'Gave a mediator the job of an arbitrator.', 'A mediator has no power to decide.'], ['{q} must stay until a settlement is reached', 'Thought a settlement can be forced.', 'A settlement in mediation depends on both sides agreeing.'], ['{p} wins, because {q} gave up', 'Took a failed talk for a lost case.', 'Ending the talks decides nothing about the claim.']], rule: 'Mediation gives a settlement only by consent; without one, the parties keep their other remedies.' },
  { id: 'admission', text: 'During a conciliation {q} says, “I may owe a part of it.” The talks fail and {p} sues. {p} wants to prove those words in court.', answer: '{p} cannot, because what is said in the talks is protected', mark: 'is protected', wrong: [['{p} can, because an admission is always evidence', 'Applied the ordinary rule of evidence.', 'The Act of 1996 bars the use of such statements.'], ['{p} can, because the talks failed', 'Thought protection depends on success.', 'It matters most when the talks fail.'], ['{p} can, if the conciliator gives evidence of it', 'Tried another route to the same words.', 'A conciliator is not to be called as a witness on the talks.']], rule: 'Views, admissions and proposals made in a conciliation cannot be used as evidence in later proceedings.' },
  { id: 'lok-appeal', text: '{p} and {q} settle a claim before a Lok Adalat for {amt}. A week later {q} feels that the sum was too high and wants to appeal.', answer: 'No appeal lies, because the award is final', mark: 'No appeal lies', wrong: [['An appeal lies to the District Judge', 'Treated the award as an ordinary judgment.', 'The Act of 1987 bars an appeal.'], ['An appeal lies to the High Court within 30 days', 'Added a time limit to an appeal that does not exist.', 'There is no appeal within any time.'], ['The settlement ends, because {q} has changed views', 'Thought a settlement can be recalled.', 'The award has the force of a decree.']], rule: 'An award of a Lok Adalat is final and binding, and no appeal lies against it.' },
  { id: 'commercial', text: '{co} Limited has a commercial claim of a kind for which the Commercial Courts Act, 2015 asks for mediation before a suit. It needs no urgent order, but files the suit directly.', answer: 'The suit can be turned away, because mediation had to come first', mark: 'had to come first', wrong: [['The suit goes on, because mediation is always a matter of choice', 'Overlooked the special rule for commercial suits.', 'For such a suit the Act makes the attempt a condition of filing.'], ['The suit goes on, but only before the High Court', 'Changed the court and not the missing step.', 'The missing step is the attempt at mediation.'], ['The suit can be turned away, because companies must use arbitration', 'Reached the result for a wrong reason.', 'Arbitration needs an agreement; none is mentioned.']], rule: 'A commercial suit that seeks no urgent interim relief cannot be filed until the plaintiff has tried pre-institution mediation.' },
];

// ---------------------------------------------------------------- c7: precedent at work

export const RULINGS: Scene[] = [
  { id: 'sc-binds', text: 'A District Judge thinks a recent Supreme Court ruling on the very point is mistaken.', answer: 'The District Judge must follow the ruling', mark: 'must follow', wrong: [['The District Judge may ignore it and give reasons', 'Thought a lower court may correct a higher one.', 'The law declared by the Supreme Court binds every other court.'], ['The District Judge must first ask the State Government', 'Gave the executive a say in a case.', 'Judges decide without directions from the Government.'], ['The District Judge may ignore it if both parties agree', 'Thought consent changes the law.', 'Parties cannot agree away a binding ruling.']], rule: 'Under Article 141 the law declared by the Supreme Court binds all courts within India.' },
  { id: 'other-hc', text: 'The High Court of one State has settled a point. The same point now comes before the High Court of another State. The Supreme Court has said nothing on it.', answer: 'The second High Court may consider the ruling but is not bound', mark: 'is not bound', wrong: [['The second High Court must follow it, as it is a High Court ruling', 'Treated a decision of an equal court as binding.', 'High Courts are of equal rank.'], ['The second High Court cannot even look at it', 'Went too far the other way.', 'Such a ruling can persuade.'], ['The second High Court must send the case to the first', 'Invented a transfer.', 'Each decides cases of its own territory.']], rule: 'A ruling of one High Court is only persuasive for another.' },
  { id: 'own-hc', text: 'A Civil Judge in a State finds a ruling of that State’s High Court on the point. The Supreme Court has said nothing on it.', answer: 'The Civil Judge is bound by the ruling', mark: 'is bound by', wrong: [['The Civil Judge may treat it as advice', 'Thought only the Supreme Court binds.', 'A High Court’s rulings bind the courts under it.'], ['The Civil Judge must wait for the Supreme Court', 'Thought silence from above leaves no law.', 'The High Court’s ruling is the law for its territory until overruled.'], ['The Civil Judge may follow a District Judge instead', 'Ranked a District Judge above the High Court.', 'The High Court stands higher.']], rule: 'The rulings of a High Court bind the subordinate courts of its territory.' },
  { id: 'obiter', text: 'In a case about cheques, a judge of the Supreme Court remarks in passing on a rule for auctions that did not arise. A later auction case quotes the remark.', answer: 'It is an obiter dictum, not the ratio of the case', mark: 'obiter dictum', wrong: [['It is the ratio of the case, as the Supreme Court said it', 'Thought every sentence of the Court is the ratio.', 'The ratio is the reason needed for the decision actually made.'], ['It is delegated legislation on auctions', 'Mixed up a ruling with rules made under an Act.', 'Courts do not make delegated legislation.'], ['It is a custom of the trade', 'Took a judge’s remark for a trade practice.', 'A custom grows from long practice.']], rule: 'A remark not needed for the decision is obiter dictum. It deserves respect but is not the ratio.' },
  { id: 'distinguish', text: 'A precedent held a carrier liable for goods lost in its own godown. In the new case the goods were lost after the buyer had taken them away.', answer: 'The court may distinguish the precedent on its facts', mark: 'may distinguish', wrong: [['The court must hold the carrier liable', 'Applied the precedent without comparing the facts.', 'The place and time of loss are material facts here.'], ['The court must overrule the precedent', 'Thought a different case makes the old one wrong.', 'The precedent can stay good for its own facts.'], ['The court must refer the case to Parliament', 'Gave the legislature a pending case.', 'Courts decide the cases before them.']], rule: 'A precedent governs cases with the same material facts; a court may distinguish one whose facts differ.' },
  { id: 'overrule', text: 'A High Court decided a point in 2015. In 2024 the Supreme Court, in another case, says that the 2015 rule is wrong.', answer: 'The 2015 rule is overruled and is no longer good law', mark: 'overruled', wrong: [['The 2015 rule still binds in that State', 'Thought a High Court’s rule survives at home.', 'The Supreme Court’s law prevails in every State.'], ['Both rules stand, and a party may choose', 'Thought two rules can live side by side.', 'The higher court’s rule replaces the other.'], ['The 2015 rule stands because it is older', 'Decided by age.', 'Rank decides, not age.']], rule: 'When a higher court holds in a later case that an earlier decision was wrong, the earlier one is overruled.' },
  { id: 'reverse', text: 'A High Court decides for {p}. On appeal in the same case the Supreme Court decides for {q}.', answer: 'The High Court’s decision is reversed', mark: 'is reversed', wrong: [['The High Court’s decision is distinguished', 'Mixed up two terms.', 'To distinguish is to set a precedent aside because the facts differ.'], ['The High Court’s decision is repealed', 'Used the word for ending an Act.', 'Only a legislature repeals, and it repeals an Act.'], ['The High Court’s decision is remitted to Parliament', 'Gave the legislature a decided case.', 'Parliament does not decide appeals.']], rule: 'A decision is reversed when it is changed on appeal in the same case, and overruled when a later case rejects its rule.' },
  { id: 'amend', text: 'The Supreme Court reads a word in an Act narrowly. Parliament then amends the Act so that, for later cases, the word has a wide meaning.', answer: 'Later cases follow the amended Act', mark: 'the amended Act', wrong: [['Later cases follow the narrow meaning, as the ruling binds Parliament', 'Placed a ruling above the legislature.', 'The ruling explained the old words, and the words have changed.'], ['Later cases need the Court’s permission to use the wide meaning', 'Invented a condition.', 'A valid amendment applies by its own force.'], ['Later cases go to a joint sitting of Parliament', 'Mixed up law-making with deciding cases.', 'Cases are decided by courts.']], rule: 'A ruling on the meaning of an Act holds only while the words stay the same; the legislature may change them.' },
];

export const PAIRS = [
  { a: 'National Company Law Tribunal', b: 'National Company Law Appellate Tribunal' },
  { a: 'SEBI (penalty order)', b: 'Securities Appellate Tribunal' },
  { a: 'Income Tax Appellate Tribunal', b: 'High Court, on a substantial question of law' },
  { a: 'Debts Recovery Tribunal', b: 'Debts Recovery Appellate Tribunal' },
  { a: 'National Green Tribunal', b: 'Supreme Court' },
  { a: 'District Consumer Commission', b: 'State Consumer Commission' },
  { a: 'State Consumer Commission (original complaint)', b: 'National Consumer Commission' },
  { a: 'Judicial Magistrate of the first class (conviction)', b: 'Court of Session' },
];

export const SCENES: Record<string, Scene[]> = { POWERS, ARTICLES, FORUMS, METHODS, OUTCOMES, RULINGS };
