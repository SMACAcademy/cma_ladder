/** L01: banks of short facts, on the sources and branches of law, custom, and which body does what; and the pairs to match. */
import { classScene, type Pair, type Scene } from './L21.kit';

// ---------------------------------------------------------------- c1: which source, which branch

const source = classScene({
  'The Constitution': 'The Constitution is the supreme law, against which every other law is tested.',
  'An Act of a legislature': 'An Act is passed by Parliament or a State Legislature itself.',
  'Delegated legislation': 'Delegated legislation is made by another authority under a power given by an Act.',
  'Judicial precedent': 'A precedent is a rule laid down by a court in deciding a case.',
  Custom: 'A custom is a rule that people have long followed as binding.',
});

export const SOURCE_SCENES: Scene[] = [
  source('act', 'Parliament passes a Bill on online gaming, the President assents, and {co} Games must now follow it.', 'An Act of a legislature', 'A Bill passed by the legislature and assented to is an Act, the main source of law today.', ['Delegated legislation', 'Took an Act for rules made under an Act.'], ['Judicial precedent', 'Thought the rule came from a court.'], ['Custom', 'Thought the rule came from trade practice.']),
  source('state', 'The legislature of a State passes a law on shop hours in that State. {co} Stores now closes earlier.', 'An Act of a legislature', 'A State Legislature passes Acts for its State, just as Parliament does for India.', ['Delegated legislation', 'Thought only Parliament passes Acts.'], ['Custom', 'Took shop hours for trade practice.'], ['The Constitution', 'Mixed up the power to make a law with the law itself.']),
  source('rules', 'An Act lets the Central Government make rules to carry it out. The Government issues rules on the forms that {co} Traders must file.', 'Delegated legislation', 'Rules made by the Government under a power in an Act are delegated legislation.', ['An Act of a legislature', 'Took rules made by the Government for an Act.'], ['The Constitution', 'Thought the rules came from the Constitution.'], ['Judicial precedent', 'Thought the rules came from a court.']),
  source('byelaw', 'Using a power in a State Act, a municipality makes bye-laws on where vendors such as {p} may set up stalls.', 'Delegated legislation', 'A local body makes bye-laws under a power given by an Act, so they are delegated legislation.', ['Custom', 'Took a local rule for a local custom.'], ['An Act of a legislature', 'Took bye-laws for an Act.'], ['Judicial precedent', 'Thought the bye-laws came from a court.']),
  source('ruling', 'No Act answers the point on which {p} and {q} differ. The judge applies a rule that the Supreme Court laid down in an earlier case.', 'Judicial precedent', 'The law declared by the Supreme Court binds every court in India.', ['An Act of a legislature', 'Thought the Supreme Court passes Acts.'], ['Custom', 'Took a court’s rule for a practice of the people.'], ['Delegated legislation', 'Thought the rule was made by the Government.']),
  source('meaning', 'The words of a tax section can be read in two ways. The officer dealing with {co} Mills follows the reading given by the High Court of the State.', 'Judicial precedent', 'When a court settles what an Act means, its ruling becomes the source for later cases.', ['An Act of a legislature', 'Overlooked that the Act itself left the point open.'], ['Delegated legislation', 'Took a ruling for a rule under the Act.'], ['Custom', 'Took a ruling for a practice.']),
  source('market', 'For generations grain dealers in one town have settled accounts on the first new moon after harvest. No Act covers this. A court holds {p} to it.', 'Custom', 'A long, certain and reasonable practice that no Act displaces can be enforced as custom.', ['Judicial precedent', 'Took the court’s order for the source of the rule.'], ['An Act of a legislature', 'Thought every rule must come from an Act.'], ['Delegated legislation', 'Thought the town council had made the rule.']),
  source('right', 'A court strikes down a section of an Act because it takes away a fundamental right of {p}.', 'The Constitution', 'The Constitution is the supreme law, and an Act that breaks a fundamental right is void to that extent.', ['An Act of a legislature', 'Thought an Act has the last word.'], ['Judicial precedent', 'Thought earlier rulings are the highest law.'], ['Custom', 'Thought custom can override an Act.']),
  source('speech', 'A State bans a newspaper run by {p}. The ban is set aside for breaking the freedom of speech given to citizens.', 'The Constitution', 'Freedom of speech is a fundamental right in the Constitution.', ['Custom', 'Took freedom of speech for a long habit.'], ['Delegated legislation', 'Looked at the ban and not at the rule that defeated it.'], ['An Act of a legislature', 'Thought the right comes from an ordinary Act.']),
];

const branch = classScene({
  'Criminal law': 'Criminal law punishes acts that harm society, and the State brings the case.',
  'Law of contract': 'The law of contract deals with agreements that the law enforces.',
  'Constitutional law': 'Constitutional law deals with the organs of the State and the rights of citizens against it.',
  'Personal law': 'Personal law deals with family matters such as marriage and inheritance.',
});

export const BRANCH_SCENES: Scene[] = [
  branch('theft', '{p} took cash from the locker of {co} Traders. The State wants {p} punished.', 'Criminal law', 'Theft is an offence, and the aim of the case is punishment.', ['Law of contract', 'Looked at the business and not at the act.'], ['Constitutional law', 'Thought every case by the State is constitutional.'], ['Personal law', 'Took “personal” to mean an act by one person.']),
  branch('forge', '{p} made a false degree certificate to get a job at {co} Mills. The police file a case.', 'Criminal law', 'Making a false document to deceive is an offence.', ['Law of contract', 'Looked at the job and not at the false document.'], ['Personal law', 'Took “personal” to mean private papers.'], ['Constitutional law', 'Thought every case with the police is constitutional.']),
  branch('supply', '{co} Traders agreed to supply rice to {p} and then refused. {p} claims the loss of {amt}.', 'Law of contract', 'A broken promise to supply goods gives a claim for the loss.', ['Criminal law', 'Thought a broken promise is an offence.'], ['Personal law', 'Took a claim by one person for personal law.'], ['Constitutional law', 'Took a private claim for a right against the State.']),
  branch('repair', '{p} paid {co} Motors to repair a van. The work was not done, and {p} wants the money back.', 'Law of contract', 'The dispute is about a promise made for a price.', ['Criminal law', 'Thought bad service is always an offence.'], ['Constitutional law', 'Took a private claim for a right against the State.'], ['Personal law', 'Took a claim by one person for personal law.']),
  branch('equal', 'A State rule bars people born outside one town from a government post. {p} says that this breaks the right to equality.', 'Constitutional law', 'Equality before the law is a fundamental right against the State.', ['Law of contract', 'Looked at the job and not at the right.'], ['Personal law', 'Thought the place of birth makes it a family matter.'], ['Criminal law', 'Thought an unfair rule is an offence.']),
  branch('powers', 'Two States and the Union disagree about which of them may make a law on a subject.', 'Constitutional law', 'The division of powers between the Union and the States is in the Constitution.', ['Law of contract', 'Took a dispute between governments for a broken agreement.'], ['Criminal law', 'Thought a law made without power is an offence.'], ['Personal law', 'Did not look at who the parties are.']),
  branch('marriage', '{p} and {q} ask a court whether their marriage is valid under the law of their community.', 'Personal law', 'Marriage under the law of a community is a matter of personal law.', ['Law of contract', 'Treated marriage as a business agreement.'], ['Constitutional law', 'Thought every question about status is constitutional.'], ['Criminal law', 'Thought an invalid marriage is always an offence.']),
  branch('estate', '{p} died without a will. {q} and {r} differ on the share that family law gives to each of them.', 'Personal law', 'Who inherits, and how much, is a matter of personal law.', ['Law of contract', 'Thought that shares need an agreement.'], ['Criminal law', 'Thought a family quarrel is an offence.'], ['Constitutional law', 'Took a private share for a right against the State.']),
];

// ---------------------------------------------------------------- c9: will the custom be enforced?

const YES = 'Yes, it meets the tests of a valid custom';
const NO_ACT = 'No, it conflicts with an Act';
const NO_VAGUE = 'No, it is not certain';
const NO_NEW = 'No, it is not long established';
const NO_BIND = 'No, it is not felt to be binding';

const valid = classScene({
  [YES]: 'A valid custom is long established, certain, reasonable, felt to be binding and not against any Act.',
  [NO_ACT]: 'Here no Act says otherwise.',
  [NO_VAGUE]: 'Here the terms of the practice are clear.',
  [NO_NEW]: 'Here the length of the practice is not the weak point.',
  [NO_BIND]: 'Here people do treat the practice as binding.',
});
/** The why of a wrong 'yes' names the test that fails. */
const fails = (s: Scene, why: string): Scene => ({ ...s, wrong: s.wrong.map(([v, m, w]) => [v, m, v === YES ? why : w] as const) });

export const VALID_SCENES: Scene[] = [
  valid('weigh', 'Beyond living memory, cotton brokers in a market have deducted one kilogram from every bale for packing. All treat this as a rule, and no Act deals with it. {p} refuses to accept it.', YES, 'The practice is old, exact, reasonable and followed as a rule, and no Act stands against it.', [NO_VAGUE, 'Missed that the deduction is exact.'], [NO_BIND, 'Took one person’s refusal for a general freedom to refuse.'], [NO_ACT, 'Thought a custom needs an Act behind it.']),
  valid('path', 'For more than a century the potters of a village have taken clay from one riverbank every spring, openly and as of right. No Act forbids it. {p}, a new owner nearby, objects.', YES, 'The use is old, open, peaceful, definite and claimed as a right.', [NO_BIND, 'Thought the potters had only a favour.'], [NO_NEW, 'Overlooked the length of the use.'], [NO_ACT, 'Took an objection by a neighbour for a legal bar.']),
  fails(valid('wages', 'For generations mill owners in a town have paid some workers less than the wage now fixed by an Act. {co} Mills says that this is custom.', NO_ACT, 'A practice cannot stand against an Act, however old it is.', [YES, 'Thought age alone is enough.'], [NO_NEW, 'Overlooked that it goes back generations.'], [NO_BIND, 'Asked whether the owners follow it, not whether the law allows it.']), 'The practice breaks an Act, so it fails.'),
  fails(valid('age', 'By old practice, families in an area marry off children below the age that an Act allows. {p} relies on the practice.', NO_ACT, 'An Act fixes the age, so the practice cannot be enforced.', [YES, 'Ranked long practice above an Act.'], [NO_VAGUE, 'Missed that the practice itself is clear.'], [NO_NEW, 'Overlooked that the practice is old.']), 'The practice breaks an Act, so it fails.'),
  fails(valid('gift', 'It is said that by old custom buyers in a market give “something extra” to the porter. Witnesses differ on how much, when and to whom. {p}, a porter, sues for it.', NO_VAGUE, 'A court cannot enforce a rule that nobody can state.', [YES, 'Overlooked the need for certainty.'], [NO_ACT, 'Assumed an Act without being told of one.'], [NO_NEW, 'Overlooked that the practice is said to be old.']), 'Nobody can say what the rule is, so it fails.'),
  fails(valid('water', 'Farmers claim an old custom of taking “a fair amount” of water from the tank of {p}. No two of them agree on what a fair amount is.', NO_VAGUE, 'Without a definite measure there is no rule to enforce.', [YES, 'Overlooked the need for certainty.'], [NO_NEW, 'Overlooked that the claim is old.'], [NO_ACT, 'Assumed an Act without being told of one.']), 'Nobody can say what the rule is, so it fails.'),
  fails(valid('app', 'Two years ago the dealers of a market began to add a handling charge of ₹ 20 a box, and all now follow it as a rule. {co} Traders calls it a custom.', NO_NEW, 'A custom grows over a long time; two years do not make one.', [YES, 'Thought that common use is enough.'], [NO_VAGUE, 'Missed that the charge is exact.'], [NO_BIND, 'Missed that all follow it as a rule.']), 'Two years are too short, so it fails.'),
  fails(valid('sweets', 'For a hundred years shopkeepers in a street have given sweets to customers at the new year. Any shop may stop when it likes, and some do. {p} sues a shop for sweets.', NO_BIND, 'A kindness that may be stopped at will is not a rule of law.', [YES, 'Took a kind habit for a binding custom.'], [NO_NEW, 'Overlooked the hundred years.'], [NO_ACT, 'Assumed an Act without being told of one.']), 'The shops are free to stop, so it fails.'),
];

// ---------------------------------------------------------------- c5, c7, c8, c12: which body

const MOF = 'Ministry of Finance';
const MCA = 'Ministry of Corporate Affairs';
const MLJ = 'Ministry of Law and Justice';
const SEBI = 'SEBI';
const RBI = 'Reserve Bank of India';
const IRDAI = 'IRDAI';
const PFRDA = 'PFRDA';
const NHB = 'National Housing Bank';
const AMFI = 'AMFI';

const body = classScene({
  [MOF]: 'The Ministry of Finance looks after the Budget, taxes and Government spending.',
  [MCA]: 'The Ministry of Corporate Affairs administers company law and, through the Registrars of Companies, registers companies.',
  [MLJ]: 'The Ministry of Law and Justice drafts central Bills, gives legal advice to ministries and looks after the administration of justice.',
  [SEBI]: 'SEBI regulates the securities market and protects its investors.',
  [RBI]: 'The Reserve Bank of India issues bank notes, runs monetary policy and regulates banks and finance companies.',
  [IRDAI]: 'The IRDAI regulates insurance and protects policyholders.',
  [PFRDA]: 'The PFRDA regulates the National Pension System and pension funds.',
  [NHB]: 'The National Housing Bank promotes housing finance and lends to institutions that give home loans.',
  [AMFI]: 'AMFI is an association of mutual fund companies, not an office of the Government.',
});

export const MINISTRY_SCENES: Scene[] = [
  body('budget', 'The Union Budget for next year has to be prepared.', MOF, 'The Budget is prepared in the Ministry of Finance.', [RBI, 'Thought the central bank prepares the Budget.'], [MLJ, 'Thought the Budget is a matter for the law ministry.'], [MCA, 'Chose the ministry for companies.']),
  body('tax', 'The board that runs income tax needs instructions from its ministry on refunds to {co} Mills.', MOF, 'The Central Board of Direct Taxes works under the Ministry of Finance.', [MCA, 'Thought tax on a business falls under the ministry for companies.'], [RBI, 'Thought taxes fall under the central bank.'], [MLJ, 'Thought the law ministry runs tax law.']),
  body('stake', 'The Central Government decides to sell part of its shares in a public sector company.', MOF, 'A department of the Ministry of Finance manages the sale of the Government’s holdings.', [SEBI, 'Mixed up the owner who sells with the regulator of the market.'], [MCA, 'Chose the ministry for companies.'], [RBI, 'Thought the central bank holds the Government’s shares.']),
  body('register', '{p} and {q} want to register {co} Foods Private Limited.', MCA, 'Companies are registered by the Registrar of Companies under this ministry.', [SEBI, 'Thought the market regulator registers every company.'], [MOF, 'Linked every business to the ministry for money.'], [MLJ, 'Thought a new legal person needs the law ministry.']),
  body('llp', '{p} and {q} want to register {co} Consultants LLP.', MCA, 'Limited liability partnerships are registered under an Act that this ministry administers.', [SEBI, 'Thought the market regulator registers business firms.'], [MLJ, 'Linked the word “liability” to the law ministry.'], [RBI, 'Chose the central bank.']),
  body('return', '{co} Foods Private Limited has not filed its annual return for two years.', MCA, 'The annual return is a filing under the Companies Act, 2013.', [SEBI, 'Thought the market regulator checks the filings of every company.'], [MOF, 'Mixed up an annual return with a tax return.'], [RBI, 'Chose the central bank.']),
  body('draft', 'A proposal to amend the Companies Act, 2013 is ready and must be put into the words of a Bill.', MLJ, 'The Legislative Department of this ministry drafts the Central Government’s Bills.', [MCA, 'Thought the ministry that proposes a change also drafts the Bill.'], [MOF, 'Chose the finance ministry.'], [SEBI, 'Thought the market regulator drafts company law.']),
  body('advice', 'The Ministry of Finance wants an opinion on what a clause of the Constitution means.', MLJ, 'The Department of Legal Affairs of this ministry advises the others.', [MOF, 'Thought a ministry answers its own legal questions.'], [MCA, 'Chose the ministry for companies.'], [RBI, 'Chose the central bank.']),
  body('aid', 'The Central Government wants to spread free legal aid to more districts.', MLJ, 'Access to justice, with legal aid, is the work of the Department of Justice in this ministry.', [MOF, 'Looked at who pays and not at whose work it is.'], [MCA, 'Chose the ministry for companies.'], [SEBI, 'Chose the market regulator.']),
];

export const MARKET_SCENES: Scene[] = [
  body('broker', '{p} wants to trade on a stock exchange for clients as a stock broker.', SEBI, 'Stock brokers must be registered with SEBI.', [RBI, 'Thought every financial business is under the central bank.'], [MCA, 'Chose the ministry for companies.'], [MOF, 'Chose the finance ministry.']),
  body('fund', '{co} Asset Management wants to launch a mutual fund scheme for the public.', SEBI, 'Mutual funds are registered and regulated by SEBI.', [RBI, 'Took a fund for a bank deposit.'], [AMFI, 'Took the industry’s association for the regulator.'], [MCA, 'Chose the ministry for companies.']),
  body('insider', '{p}, a director of a listed company, buys its shares just before good results that nobody outside knows of.', SEBI, 'SEBI bars and penalises insider trading.', [MCA, 'Thought a director’s act is only a matter of company law.'], [RBI, 'Chose the central bank.'], [MLJ, 'Thought any breach of law goes to the law ministry.']),
  body('issue', '{co} Textiles Limited plans to offer its shares to the public and list them on a stock exchange.', SEBI, 'Public issues of shares and listing are regulated by SEBI.', [MCA, 'Stopped at the fact that the issuer is a company.'], [RBI, 'Thought raising money is banking.'], [MOF, 'Chose the finance ministry.']),
  body('licence', '{co} Capital wants to start a new private sector bank.', RBI, 'A bank needs a licence from the RBI.', [MOF, 'Thought the finance ministry licenses banks.'], [SEBI, 'Chose the market regulator.'], [MCA, 'Thought registration as a company is enough.']),
  body('nbfc', '{co} Finance wants to lend to small traders without taking the form of a bank.', RBI, 'A non-banking financial company needs registration with the RBI.', [SEBI, 'Thought every finance company is under the market regulator.'], [MCA, 'Thought registration as a company is enough.'], [MOF, 'Chose the finance ministry.']),
  body('repo', 'Prices are rising fast, and the rate at which banks borrow from the central bank is to be raised.', RBI, 'The policy repo rate is set by the RBI’s Monetary Policy Committee.', [MOF, 'Mixed up monetary policy with the Budget.'], [SEBI, 'Chose the market regulator.'], [MCA, 'Chose the ministry for companies.']),
  body('abroad', '{p} wants to know the limit on sending money to a relative abroad.', RBI, 'The RBI manages foreign exchange under the Foreign Exchange Management Act, 1999.', [MOF, 'Thought the finance ministry runs foreign exchange day to day.'], [SEBI, 'Chose the market regulator.'], [MCA, 'Chose the ministry for companies.']),
];

export const SECTOR_SCENES: Scene[] = [
  body('motor', '{co} General Limited wants to start selling motor insurance.', IRDAI, 'An insurer must be registered with the IRDAI.', [SEBI, 'Thought every financial product is a security.'], [RBI, 'Thought every financial business is under the central bank.'], [PFRDA, 'Mixed up the insurance and pension bodies.']),
  body('claim', '{p} complains that a life insurance company is delaying a claim without giving any reason.', IRDAI, 'The IRDAI protects policyholders and hears of their grievances.', [PFRDA, 'Mixed up a life policy with a pension.'], [RBI, 'Thought the bank regulator covers insurers.'], [SEBI, 'Took a policy for a security.']),
  body('agent', 'A code of conduct for the agents who sell health policies for {co} General is to be laid down.', IRDAI, 'The conduct of insurance agents and intermediaries is regulated by the IRDAI.', [SEBI, 'Mixed up insurance agents with stock brokers.'], [AMFI, 'Mixed up policy agents with mutual fund distributors.'], [PFRDA, 'Mixed up the insurance and pension bodies.']),
  body('nps', '{p}, a shop owner of 35, joins the National Pension System. The body that regulates the scheme is to be named.', PFRDA, 'The National Pension System is regulated by the PFRDA.', [IRDAI, 'Mixed up the pension and insurance bodies.'], [SEBI, 'Thought any fund is under the market regulator.'], [MOF, 'Named the ministry in place of the regulator.']),
  body('manager', '{co} Pension Fund Limited wants to manage the money that subscribers save under the National Pension System.', PFRDA, 'Pension funds under the National Pension System are registered with the PFRDA.', [SEBI, 'Took a pension fund for a mutual fund.'], [IRDAI, 'Mixed up the pension and insurance bodies.'], [RBI, 'Thought all savings are under the central bank.']),
  body('refinance', '{co} Home Loans lends to home buyers and wants a loan for itself from the public body that promotes housing finance.', NHB, 'The National Housing Bank gives refinance to institutions that make home loans.', [RBI, 'Mixed up the regulator of the lender with the source of refinance.'], [IRDAI, 'Linked homes with home insurance.'], [SEBI, 'Chose the market regulator.']),
  body('promote', 'A public institution set up in 1988 is to help local institutions grow so that more families can get home loans.', NHB, 'The National Housing Bank was set up in 1988 to promote housing finance institutions.', [RBI, 'Chose the central bank, which dates from 1935.'], [MOF, 'Named the ministry in place of the institution.'], [PFRDA, 'Linked long-term saving with pensions.']),
  body('ethics', 'Mutual fund companies want their own association to set a code of ethics and to spread awareness of mutual funds.', AMFI, 'AMFI is the non-profit association of mutual fund companies.', [SEBI, 'Mixed up the regulator with the industry’s own association.'], [MCA, 'Chose the ministry for companies.'], [RBI, 'Chose the central bank.']),
];

export const NEAR_SCENES: Scene[] = [
  body('listed-nbfc', '{co} Finance, whose shares are listed, lends money to small traders as a non-banking financial company. It needs registration for its lending business.', RBI, 'The question is about lending, which the RBI regulates. SEBI’s concern is with the listed shares.', [SEBI, 'Let the listing decide who regulates the lending.'], [MCA, 'Thought registration as a company covers lending.'], [MOF, 'Chose the finance ministry.']),
  body('listed-return', '{co} Industries, a listed company, did not file its annual return with the Registrar of Companies.', MCA, 'Filing the return is a duty under the Companies Act, 2013, for listed and unlisted companies alike.', [SEBI, 'Thought every lapse of a listed company is for the market regulator.'], [MOF, 'Mixed up an annual return with a tax return.'], [RBI, 'Chose the central bank.']),
  body('bank-fund', '{co} Bank wants its asset management company to offer a mutual fund scheme to the public.', SEBI, 'The activity is a mutual fund, which SEBI regulates whoever sponsors it.', [RBI, 'Let the sponsor decide who regulates the fund.'], [AMFI, 'Took the industry’s association for the regulator.'], [MOF, 'Chose the finance ministry.']),
  body('bank-policy', '{co} Bank sells life policies of an insurer at its branches. Who regulates the terms of those policies?', IRDAI, 'The activity is insurance, so the terms are for the IRDAI, even though a bank does the selling.', [RBI, 'Let the seller decide who regulates the policy.'], [SEBI, 'Took a policy for a security.'], [PFRDA, 'Mixed up the insurance and pension bodies.']),
  body('bill', 'A Bill to amend the law on banks is ready in outline. It must be put into legal words before it goes to Parliament.', MLJ, 'Drafting is done by the Legislative Department of the law ministry, whatever the subject.', [MOF, 'Thought the ministry in charge of the subject drafts the Bill.'], [RBI, 'Thought the regulator of banks drafts the law on banks.'], [MCA, 'Chose the ministry for companies.']),
  body('home-lender', '{co} Housing Finance, a company that gives home loans, wants a certificate of registration to start that business.', RBI, 'Since August 2019 housing finance companies are registered and regulated by the RBI.', [NHB, 'Followed the position before August 2019.'], [SEBI, 'Chose the market regulator.'], [MCA, 'Thought registration as a company is enough.']),
  body('insurer-shares', '{co} Life, an insurance company, offers its own shares to the public. Who regulates the facts it must disclose to investors?', SEBI, 'The activity is a public issue of shares, so SEBI regulates the disclosures.', [IRDAI, 'Let the issuer’s business decide who regulates its share issue.'], [RBI, 'Thought raising money is banking.'], [MOF, 'Chose the finance ministry.']),
  body('pension-insurer', 'An insurance company sets up {co} Pension Fund to manage savings under the National Pension System. Who registers the pension fund?', PFRDA, 'The activity is managing pension savings under the National Pension System.', [IRDAI, 'Let the parent’s business decide who regulates the pension fund.'], [SEBI, 'Took a pension fund for a mutual fund.'], [RBI, 'Thought all savings are under the central bank.']),
];

export const SCENES: Record<string, Scene[]> = { SOURCE_SCENES, BRANCH_SCENES, VALID_SCENES, MINISTRY_SCENES, MARKET_SCENES, SECTOR_SCENES, NEAR_SCENES };

// ---------------------------------------------------------------- pairs to match

export const COURT_PAIRS: Pair[] = [
  { a: 'Kula', b: 'Family council' },
  { a: 'Shreni', b: 'Council of a trade or profession' },
  { a: 'Gana', b: 'Assembly of the village' },
  { a: 'Adhikrita', b: 'Court of judges appointed by the king' },
  { a: 'Nripa', b: 'The king in person' },
  { a: 'Qazi-ul-Quzat', b: 'Chief judge of the Mughal Empire' },
  { a: 'Mufti', b: 'Mughal officer who explained the law' },
  { a: 'Mir Adl', b: 'Mughal officer who carried out decrees' },
  { a: 'Qazi-e-Askar', b: 'Judge of the Mughal army' },
  { a: 'Diwan-i-Mazalim', b: 'Sultanate court for complaints against officials' },
];

export const BODY_PAIRS: Pair[] = [
  { a: 'SEBI', b: 'Securities market and its investors' },
  { a: 'Reserve Bank of India', b: 'Bank notes, monetary policy and banks' },
  { a: 'IRDAI', b: 'Insurance and policyholders' },
  { a: 'PFRDA', b: 'The National Pension System' },
  { a: 'National Housing Bank', b: 'Refinance for home loan institutions' },
  { a: 'AMFI', b: 'Association of mutual fund companies' },
  { a: 'Ministry of Corporate Affairs', b: 'Company law and Registrars of Companies' },
  { a: 'Ministry of Law and Justice', b: 'Drafting of central Bills' },
  { a: 'Ministry of Finance', b: 'The Union Budget' },
];

/** Landmarks of the legal system with the year of each. */
export const LANDMARKS: readonly (Pair & { year: number })[] = [
  { year: 1726, a: 'Mayor’s Courts in the Presidency towns' },
  { year: 1772, a: 'Judicial plan of Warren Hastings' },
  { year: 1861, a: 'Indian High Courts Act' },
  { year: 1872, a: 'Indian Contract Act' },
  { year: 1930, a: 'Sale of Goods Act' },
  { year: 1937, a: 'Federal Court begins work' },
  { year: 1950, a: 'Supreme Court of India is set up' },
].map((x) => ({ ...x, b: String(x.year) }));
