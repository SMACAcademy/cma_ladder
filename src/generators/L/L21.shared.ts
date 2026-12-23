/** L21 How law is made: the frame every question names, the topic's builders and the banks of statements. */
import { F, T, lawKit, type Stmt } from './L21.kit';

export const TOPIC = 'L21';
export const FRAME = 'Answer on the Constitution of India and the ordinary rules for reading an Act, as they stand now.';

export const { scenes, which, judge3, tf, match, custom } = lawKit(TOPIC, FRAME);

// ---------------------------------------------------------------- c1: sources and who may legislate

export const SOURCES: Stmt[] = [
  T('void', 'A law that takes away a fundamental right is void to the extent that it does so.', 'The Constitution ranks above every Act, so a law against a fundamental right fails to that extent.', 'Placed an Act above the Constitution.'),
  F('state-reach', 'An Act of a State Legislature normally applies to the whole of India.', 'A State Legislature makes laws for its own State or a part of it; Parliament may legislate for the whole country.', 'Gave a State law the reach of a central law.'),
  T('residuary', 'A subject found in none of the three lists belongs to Parliament.', 'The residuary power to make laws rests with Parliament.', 'Thought an unlisted subject goes to the States.'),
  F('residuary', 'A subject found in none of the three lists belongs to the States.', 'The residuary power rests with Parliament, not with the States.', 'Gave the residuary power to the States.'),
  T('clash', 'On a Concurrent List subject, a central law ordinarily prevails over a conflicting State law.', 'Where the two conflict, the central law prevails, unless the State law was reserved for the President and received assent.', 'Thought the State law always wins in its own State.'),
  F('clash', 'On a Concurrent List subject, a State law always prevails within that State over a central law.', 'The central law ordinarily prevails; a State law does so only if it was reserved for the President and received assent.', 'Turned the exception into the rule.'),
  T('old', 'An Act passed before the Constitution came into force continues until it is altered or repealed.', 'The Constitution kept existing laws alive, which is why Acts of 1872 and 1881 still apply.', 'Thought the Constitution ended every older law.'),
  F('old', 'Every Act passed before 26 January 1950 lapsed when the Constitution came into force.', 'Existing laws continue in force until a competent legislature alters or repeals them.', 'Thought the Constitution wiped out older Acts.'),
  T('custom', 'A reasonable and settled custom can have the force of law where no Act is against it.', 'Courts recognise a certain, reasonable and long-followed custom so long as no statute conflicts with it.', 'Thought only written law binds.'),
  F('courts', 'Courts enact statutes when the legislature is slow to act.', 'Courts interpret and declare the law; statutes are enacted by legislatures.', 'Mixed up a precedent with a statute.'),
];

// ---------------------------------------------------------------- c1: the Union, the States and local bodies

export const FEDERAL: Stmt[] = [
  T('powers', 'The Union and the States each get their power to make law from the Constitution.', 'This division of powers by a written Constitution is what makes the structure federal.', 'Thought the States hold their powers from Parliament.'),
  F('powers', 'Parliament can abolish the State List by passing an ordinary Act.', 'The lists are part of the Constitution. Changing them needs an amendment that half of the State Legislatures also ratify.', 'Treated the lists like an ordinary law.'),
  T('tilt', 'While an Emergency is proclaimed, Parliament can make laws even on State List subjects.', 'India is federal, but with a strong centre; this is one sign of it.', 'Thought the lists can never bend.'),
  F('tilt', 'India has a unitary system, in which the States only carry out central laws.', 'The States have legislatures and subjects of their own, so the structure is federal, though the centre is strong.', 'Took a strong centre for a unitary system.'),
  T('house', 'Some States have a second House, called the Legislative Council.', 'Every State has a Legislative Assembly; only some have a Council as well.', 'Thought every State has the same number of Houses.'),
  F('house', 'Every State must have a Legislative Council as well as a Legislative Assembly.', 'The Council is found only in some States. Parliament may create or abolish one after the Assembly asks for it.', 'Thought every State has two Houses.'),
  T('village', 'Part IX of the Constitution deals with Panchayats, the local bodies of villages.', 'Part IX covers local self-government in rural areas.', 'Thought village bodies rest only on custom.'),
  F('town', 'The local bodies of towns and cities are called Panchayats.', 'Those are Municipalities, dealt with in Part IXA; Panchayats, in Part IX, serve rural areas.', 'Mixed up Panchayats and Municipalities.'),
  T('service', 'The Indian Administrative Service is common to the Union and the States.', 'It is an All-India Service, to which Article 312 applies.', 'Took it for a service of the Union alone.'),
  F('service', 'A State Legislature can create a new All-India Service.', 'Only Parliament can do so, after the Rajya Sabha resolves by two-thirds of those present and voting that it is needed.', 'Gave a national service to one State.'),
  T('local', 'A State Legislature decides by law what powers its Municipalities have.', 'Local government is a State List subject, and the Constitution leaves these powers to State laws.', 'Thought Parliament fixes the powers of city bodies.'),
];

// ---------------------------------------------------------------- c2: from Bill to Act

export const BILLS: Stmt[] = [
  T('mover', 'A Bill may be introduced by a Minister or by a member who is not a Minister.', 'The first is a Government Bill and the second a Private Member’s Bill; both follow the same stages.', 'Thought only a Minister can bring a Bill.'),
  F('mover', 'Only a Minister can introduce a Bill in Parliament.', 'Any member may introduce a Bill; one moved by a member who is not a Minister is a Private Member’s Bill.', 'Forgot the Private Member’s Bill.'),
  T('house', 'An ordinary Bill can begin in either House of Parliament.', 'Only a Money Bill, and certain other financial Bills, must begin in the Lok Sabha.', 'Applied the Money Bill rule to every Bill.'),
  F('assent', 'A Bill becomes an Act as soon as the second House has passed it.', 'It becomes an Act only when the President gives assent.', 'Stopped one step early.'),
  T('second', 'Clause-by-clause consideration of a Bill takes place at the second reading.', 'The first reading introduces the Bill, the second examines it in detail, and the third votes on it as a whole.', 'Placed the detailed study at the wrong stage.'),
  F('third', 'At the third reading a Bill is introduced and its title is read out.', 'That is the first reading; the third reading is the debate and vote on the Bill as a whole.', 'Swapped the first and third readings.'),
  T('return', 'If both Houses pass again an ordinary Bill that the President had returned, assent cannot be withheld.', 'The President may return an ordinary Bill for reconsideration, but must assent once it is passed again.', 'Thought the President can refuse for ever.'),
  F('return', 'The President may return the same ordinary Bill for reconsideration any number of times.', 'Once the Houses pass the returned Bill again, with or without amendment, the President must assent.', 'Thought the return can be repeated.'),
  T('start', 'A central Act that names no starting date comes into operation on the day it receives assent.', 'Under the General Clauses Act, 1897, that is the default; many Acts instead leave the date to a notification.', 'Thought an Act always waits for a notification.'),
  F('start', 'An Act that leaves its starting date to a notification is in force from the day of assent.', 'Such an Act comes into force on the date notified, and different sections may start on different dates.', 'Confused assent with commencement.'),
];

// ---------------------------------------------------------------- c3: special routes

export const SPECIAL: Stmt[] = [
  T('money-house', 'A Money Bill can be introduced only in the Lok Sabha.', 'It begins in the Lok Sabha, on the President’s recommendation.', 'Applied the ordinary rule to a Money Bill.'),
  F('money-power', 'The Rajya Sabha can reject a Money Bill and so stop it.', 'The Rajya Sabha can only recommend changes, within 14 days, and the Lok Sabha may accept or refuse them.', 'Gave the Rajya Sabha equal power over money.'),
  T('money-who', 'Whether a Bill is a Money Bill is decided by the Speaker of the Lok Sabha.', 'The Constitution makes the Speaker’s decision final on this question.', 'Gave the decision to another office.'),
  F('money-who', 'Whether a Bill is a Money Bill is decided by the Finance Minister.', 'The decision belongs to the Speaker of the Lok Sabha and is final.', 'Gave the decision to the Government.'),
  T('joint', 'A deadlock between the Houses on an ordinary Bill can be settled at a joint sitting.', 'The President may call both Houses to sit together, and the majority of members present and voting decides.', 'Thought a deadlock always kills the Bill.'),
  F('joint', 'A deadlock on a Bill to amend the Constitution is settled at a joint sitting.', 'Such a Bill must be passed by each House separately with a special majority; no joint sitting is allowed.', 'Extended the joint sitting too far.'),
  T('ordinance-force', 'An ordinance has the same force as an Act while it lasts.', 'It is a law made by the President, or by a Governor for a State, while the legislature is not in session.', 'Treated an ordinance as mere advice.'),
  F('ordinance-life', 'An ordinance of the President stays in force until a court sets it aside.', 'It ceases six weeks after Parliament reassembles, unless replaced by an Act, disapproved or withdrawn earlier.', 'Forgot that an ordinance is temporary.'),
  F('ordinance-when', 'The President may make an ordinance while both Houses of Parliament are in session.', 'The power is available except when both Houses are in session.', 'Forgot the condition for the power.'),
  T('governor', 'The Governor of a State can make an ordinance when the State Legislature is not in session.', 'The Constitution gives a Governor a power like the President’s, limited to the State’s field.', 'Thought only the President can make one.'),
  T('basic', 'Parliament can amend a part on fundamental rights, but cannot destroy the basic structure.', 'Article 368 reaches every part of the Constitution, but not its basic structure (Kesavananda Bharati, 1973).', 'Thought fundamental rights can never be touched by an amendment.'),
  F('basic', 'An amendment passed by the right majority in both Houses can never be struck down.', 'A court can strike it down if it destroys the basic structure of the Constitution.', 'Thought the right procedure is the only limit.'),
];

// ---------------------------------------------------------------- c4: primary and delegated legislation

export const DELEGATED: Stmt[] = [
  T('source', 'Rules draw their force from the Act under which they are made.', 'Delegated legislation stands on the power given by its parent Act and falls without it.', 'Thought rules stand on their own.'),
  F('source', 'Rules made by a Ministry stay binding even if the parent Act gave no power to make them.', 'Without a power in the parent Act there is nothing to support the rules, so they do not bind.', 'Thought a Ministry can make law on its own.'),
  T('why', 'Legislatures delegate rule-making because details change often and need expert knowledge.', 'Parliament settles the policy and leaves technical or changing detail to the executive or a regulator.', 'Thought delegation is only a way to avoid work.'),
  F('policy', 'Parliament may leave the basic policy of a law to be decided by the Ministry.', 'The essential legislative function, laying down the policy, cannot be given away; only detail can.', 'Thought everything can be delegated.'),
  T('regulator', 'Regulations are usually made by a statutory body such as a regulator, and rules by the Government.', 'An Act commonly empowers the Government to make rules and the body it sets up to make regulations.', 'Treated the two names as interchangeable.'),
  F('byelaw', 'Bye-laws of a municipality are primary legislation.', 'A municipality makes bye-laws under a power given by an Act, so they are delegated legislation.', 'Judged by the maker’s size and not by the source of power.'),
  T('notification', 'A notification in the Official Gazette may bring an Act into force on a stated date.', 'Many Acts leave the starting date to the Government, which announces it by notification.', 'Thought a notification only repeats news.'),
  F('circular', 'A departmental circular can take away a right that the Act gives.', 'A circular guides officers and explains; it cannot override the Act or the rules.', 'Gave a circular the force of an Act.'),
  T('primary', 'An Act of a State Legislature is primary legislation.', 'It is made by a legislature using power that comes directly from the Constitution.', 'Thought only Parliament makes primary law.'),
  F('order', 'A statutory order needs no power behind it because it deals with a single case.', 'Every statutory order rests on a power given by an Act or by rules made under it.', 'Thought small matters need no authority.'),
];

// ---------------------------------------------------------------- c5: limits and control

export const LIMITS: Stmt[] = [
  T('ultra', 'A rule that goes beyond the power given by its Act can be struck down.', 'Ultra vires means beyond the powers; a court will not enforce such a rule.', 'Thought a published rule is always good.'),
  F('conflict', 'If a rule and the Act under which it was made are in conflict, the later in date prevails.', 'The Act prevails whatever the dates, because the rule depends on it.', 'Decided by date and not by rank.'),
  T('laying', 'Many Acts require rules to be laid before Parliament, which may annul them.', 'Laying lets the legislature keep watch over the power it has given.', 'Thought Parliament loses control once it delegates.'),
  F('laying', 'Once Parliament has delegated a power, it can no longer check how it is used.', 'It can require rules to be laid before it, examine them in committee, or change the Act.', 'Thought delegation is final.'),
  T('sub', 'A person given a power to make rules cannot pass it on unless the Act allows it.', 'A delegate cannot delegate further without authority in the Act.', 'Thought a delegate is free to delegate.'),
  F('retro', 'Rules can always be given effect from a date before they were made.', 'Rules cannot operate from an earlier date unless the parent Act gives that power.', 'Gave rules a power only the Act can confer.'),
  T('constitution', 'A rule that stays within its Act can still fail for being against the Constitution.', 'Delegated legislation has to satisfy both the parent Act and the Constitution.', 'Checked the rule against the Act alone.'),
  F('courts', 'Courts cannot examine delegated legislation, as it is made by the Government.', 'Courts can strike down rules that exceed the Act, break the Constitution or skip a required procedure.', 'Thought executive law is beyond the courts.'),
  T('procedure', 'If an Act requires draft rules to be published for objections, that must be done.', 'A condition the Act attaches to the power is part of the power.', 'Treated the procedure as optional.'),
  F('tax', 'A Ministry can create a new tax by a rule even if no Act provides for it.', 'No tax can be levied except by authority of law, so the charge must come from an Act.', 'Thought a tax is a matter of detail.'),
];

// ---------------------------------------------------------------- c6: the parts of an Act

export const PARTS: Stmt[] = [
  T('preamble', 'The preamble states the aims and reasons of an Act.', 'It opens the Act and may help to settle the meaning of doubtful words.', 'Took the preamble for a list of definitions.'),
  F('preamble', 'The preamble can be used to override the clear words of a section.', 'Clear words of a section prevail; the preamble helps only where the words are doubtful.', 'Gave the preamble too much weight.'),
  T('schedule', 'A Schedule at the end of an Act is part of that Act.', 'It carries lists, forms or detail that a section refers to, and has the force of the Act.', 'Treated a Schedule as an unofficial appendix.'),
  F('schedule', 'A Schedule has no legal force because it comes after the last section.', 'A Schedule is enacted with the rest of the Act; its place at the end changes nothing.', 'Judged force by position.'),
  T('proviso', 'A proviso usually carves an exception out of the provision it follows.', 'It begins with words such as “Provided that” and limits what comes before it.', 'Took a proviso for a separate rule.'),
  F('proviso', 'A proviso applies to every section of the Act unless it says otherwise.', 'A proviso ordinarily qualifies only the provision to which it is attached.', 'Spread the proviso over the whole Act.'),
  T('definition', 'A definition that says a word “means” something is normally complete.', '“Means” closes the definition, while “includes” adds to the ordinary meaning.', 'Treated “means” and “includes” as the same.'),
  F('definition', 'A definition that says a word “includes” certain things covers nothing else.', '“Includes” widens the ordinary meaning, so the listed things are added to it.', 'Read “includes” as closing the list.'),
  T('explanation', 'An Explanation makes clear the meaning of the section it is attached to.', 'It removes a doubt; it does not ordinarily create a new right or duty of its own.', 'Took an Explanation for a new rule.'),
  F('illustration', 'An illustration can cut down the clear words of the section it illustrates.', 'An illustration shows how the section works; the section’s own words control.', 'Ranked the example above the rule.'),
];

export const STATEMENTS: Record<string, Stmt[]> = { SOURCES, FEDERAL, BILLS, SPECIAL, DELEGATED, LIMITS, PARTS };
