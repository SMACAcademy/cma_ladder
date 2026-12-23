/**
 * L01 Sources of law and the legal system: the topic pack. What law is, its sources and branches; custom and personal
 * law; law in ancient and medieval India; from the Mayor's Courts to the Constitution; and the ministries and regulators
 * of today. How a law is made is in L21; courts, precedent and dispute settlement are in L22.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, McqQuestion, OptionId } from '../types';

const T = 'L01';
const FRAME = 'Answer on the Indian legal system. Bodies and laws are as they stand today unless the question names an earlier time.';

const concepts: Concept[] = [
  { id: 'c1', title: 'Law and its sources', oneLiner: 'Law is the body of rules that the State enforces. It comes from the Constitution, Acts, rules made under Acts, court rulings and custom.', links: ['c9', 'c11'] },
  { id: 'c9', title: 'Custom and personal law', oneLiner: 'A custom binds if it is old, certain, reasonable, followed as a duty and not against an Act. Personal law covers family matters.', links: ['c1', 'c10'] },
  { id: 'c10', title: 'Law in ancient and medieval India', oneLiner: 'Dharma and local courts from the family council up to the king; later the Qazis of the Sultanate and the Mughal Empire.', links: ['c11', 'c9'] },
  { id: 'c11', title: 'From British rule to the Constitution', oneLiner: '1726 Mayor’s Courts, 1772 Adalats, 1861 High Courts Act, 1937 Federal Court, 1950 Constitution and Supreme Court.', links: ['c10', 'c1'] },
  { id: 'c5', title: 'The Ministries of Finance, Corporate Affairs, and Law and Justice', oneLiner: 'Finance: Budget and taxes. Corporate Affairs: company law. Law and Justice: drafting Bills and legal advice.', links: ['c7', 'c8'] },
  { id: 'c7', title: 'SEBI and RBI', oneLiner: 'SEBI regulates the securities market; the RBI is the central bank and regulates banks and finance companies.', links: ['c5', 'c12'] },
  { id: 'c12', title: 'Insurance, pensions, housing finance and mutual funds', oneLiner: 'IRDAI for insurance, PFRDA for the National Pension System, the National Housing Bank for housing finance, AMFI for the mutual fund industry.', links: ['c7', 'c8'] },
  { id: 'c8', title: 'Which body does what', oneLiner: 'Find the body by what is being done, not by who is doing it.', links: ['c5', 'c7', 'c12'] },
];

type Opt = [text: string, mistake?: string, why?: string];

/** A four-option question; `opts[0]` is right, `opts[1]` is the key mistake and `order` says which stands at a, b, c, d. */
function ask(id: string, conceptId: string, difficulty: McqQuestion['difficulty'], text: string, opts: Opt[], order: string, hint: string, working: string): McqQuestion {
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
    conventions: [FRAME],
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
    md: 'Sneha runs a small snacks unit in Nashik. Sneha must pay the wage that an **Act** fixes, print labels as **rules** under another Act require, and give credit till market day, because every trader in that market has done so for generations. When a buyer cheats, a **court** follows what the Supreme Court said in an older case. That is four sources of law in one week.\n\n**Law** is the body of rules that the State recognises and enforces. A rule of good manners may be followed more often than a rule of law, but no court will enforce it.\n\n**The sources.** The **Constitution** is supreme. **Acts** come from Parliament and the State Legislatures. **Delegated legislation** (rules, regulations, bye-laws) is made by others under a power in an Act. **Judicial precedent** is the rule laid down by a court. **Custom** fills the gaps that the others leave. An Act passed before 1950 is still law unless it was repealed or conflicts with the Constitution.\n\n**Branches.** Criminal law punishes; civil law gives the injured person a remedy; the law of contract looks after promises made in business; constitutional law deals with the State itself; personal law deals with the family.',
  },
  { type: 'why', md: 'Why does it matter where a rule comes from? Because the sources are ranked. If a rule made by an office conflicts with its Act, the Act wins. If an Act conflicts with a fundamental right, the Constitution wins. And no custom, however old, can defeat an Act.' },
  {
    type: 'steps',
    title: 'Testing a custom',
    steps: [
      { title: 'Is it old?', md: 'A custom grows over a long time. Two years of common use do not make one.' },
      { title: 'Is it certain?', md: 'A court must be able to say exactly what the rule is. “Something extra” is not a rule.' },
      { title: 'Is it reasonable?', md: 'An unfair or immoral practice is refused, whatever its age.' },
      { title: 'Is it followed as a duty?', md: 'A kindness that people may stop when they please is not a custom in law.' },
      { title: 'Is it free of conflict with any Act?', md: 'An Act always prevails. Much **personal law** (marriage, inheritance) began as custom and is now in Acts, such as the Hindu Marriage Act, 1955. Some States, such as Uttarakhand, now have a common civil code.' },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'How the legal system grew',
      head: ['Time', 'What happened'],
      rows: [
        ['Ancient', 'Law rested on dharma. Courts in rising order: Kula (family), Shreni (trade), Gana (village), Adhikrita (judges named by the king), Sasita (the king’s court), Nripa (the king)'],
        ['Medieval', 'Sultanate and Mughal courts. The Qazi gave the verdict, the Mufti explained the law, the Mir Adl carried out the decree. The Qazi-ul-Quzat was chief judge'],
        ['1726', 'Mayor’s Courts at Madras, Bombay and Calcutta'],
        ['1772', 'Judicial plan of Warren Hastings: Diwani Adalat for civil cases, Faujdari Adalat for criminal cases'],
        ['1861', 'Indian High Courts Act: High Courts at Calcutta, Bombay and Madras'],
        ['1935 and 1937', 'Government of India Act, 1935; the Federal Court begins work in 1937'],
        ['1949', 'Appeals to the Privy Council in England are ended; the Constitution is adopted on 26 November'],
        ['1950', 'The Constitution comes fully into force on 26 January, and the Supreme Court is set up'],
      ],
    },
  },
  {
    type: 'check',
    question: ask('lesson:L01:01', 'c11', 'easy', 'Which court was the forerunner of the Supreme Court of India?', [
      ['The Federal Court'],
      ['The Mayor’s Court', 'Picked the oldest British court.', 'The Mayor’s Courts of 1726 served only the three Presidency towns.'],
      ['The Diwani Adalat', 'Picked a district court for civil cases.', 'It was a court of the Company under the plan of 1772.'],
      ['The Privy Council', 'Picked the last court of appeal in England.', 'It sat in England, and appeals to it were ended in 1949.'],
    ], '1302', 'Look for the court set up under the Act of 1935.', 'The Federal Court worked from 1937 until the Supreme Court took its place in 1950.'),
  },
  {
    type: 'table',
    table: {
      caption: 'Who looks after what today',
      head: ['Body', 'Field'],
      rows: [
        ['Ministry of Finance', 'Union Budget, taxes, spending, sale of the Government’s shares'],
        ['Ministry of Corporate Affairs', 'Companies Act, 2013 and LLP Act, 2008; Registrars of Companies'],
        ['Ministry of Law and Justice', 'Drafts central Bills, advises ministries, legal aid'],
        ['SEBI (Securities and Exchange Board of India)', 'Securities market: brokers, mutual funds, public issues, insider trading'],
        ['RBI (Reserve Bank of India)', 'Bank notes, repo rate, banks, finance companies, foreign exchange'],
        ['IRDAI (Insurance Regulatory and Development Authority of India)', 'Insurers, agents and policyholders'],
        ['PFRDA (Pension Fund Regulatory and Development Authority)', 'National Pension System and pension funds'],
        ['National Housing Bank', 'Promotes housing finance, refinances and supervises housing finance companies. Since August 2019 the RBI registers and regulates them'],
        ['AMFI (Association of Mutual Funds in India)', 'The industry’s own non-profit association: code of ethics and awareness. The regulator is SEBI'],
      ],
    },
  },
  {
    type: 'example',
    title: 'One bank, three regulators',
    md: 'Konkan Bank is listed on a stock exchange. At its branches it takes deposits, sells the life policies of an insurer, and hands out forms for a mutual fund.\n\n**Deposits:** banking, so the RBI. **Life policies:** insurance, so the IRDAI. **Mutual fund:** securities, so SEBI. **Its own annual return:** company law, so the Registrar of Companies under the Ministry of Corporate Affairs.\n\nThe bank is the same in every line. What changes is the **activity**, and the activity decides the body.',
  },
  {
    type: 'check',
    question: ask('lesson:L01:02', 'c8', 'easy', 'A bank sets up a company to run a mutual fund. Which body regulates the mutual fund?', [
      ['SEBI'],
      ['Reserve Bank of India', 'Followed the bank and not the activity.', 'The RBI regulates the bank’s banking business.'],
      ['AMFI', 'Took the association for the regulator.', 'AMFI is a non-profit association of the mutual fund companies.'],
      ['Ministry of Finance', 'Named a ministry in place of the regulator.', 'The ministry frames policy for the financial sector.'],
    ], '2103', 'What is the activity?', 'A mutual fund invests in securities for the public, and SEBI regulates it whoever sponsors it.'),
  },
];

const card = (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({ id: `${T}.k${String(n).padStart(2, '0')}`, conceptId, front, back, example, usualMistake });

const cards: Card[] = [
  card(1, 'c1', 'Sources of Indian law', 'The Constitution (supreme), Acts of Parliament and the State Legislatures, delegated legislation made under Acts, judicial precedent and custom.', 'An Act that takes away a fundamental right is void to that extent.', 'Ranking an Act above the Constitution.'),
  card(20, 'c1', 'What makes a rule a rule of law?', 'The State recognises it and enforces it. A rule of manners or morals has only public opinion behind it.', 'Not greeting a neighbour is rude; not paying the neighbour’s bill is a breach of law.', 'Taking every rule that people follow for law.'),
  card(21, 'c1', 'What Article 13 of the Constitution counts as law', 'An ordinance, order, bye-law, rule, regulation, notification, and a custom or usage with the force of law.', 'A municipality’s bye-law must respect fundamental rights, because it is law.', 'Thinking only Acts are law.'),
  card(22, 'c1', 'Civil law and criminal law', 'Civil: a person seeks a remedy such as damages. Criminal: the State seeks punishment for an offence.', 'Late delivery of goods is civil; forging a cheque is criminal.', 'Treating an unpaid price as an offence.'),
  card(23, 'c9', 'Tests of a valid custom', 'Old, certain, reasonable, followed as a duty, peaceful and continuous, and not against any Act or public policy.', 'Brokers who have always deducted one kilogram a bale for packing.', 'Thinking that age alone is enough.'),
  card(24, 'c9', 'General, local and conventional custom', 'General: followed all over the country. Local: in one place. Conventional (usage): in a trade, binding because parties are taken to have agreed to it.', 'A town’s market-day credit is local.', 'Applying a local custom elsewhere.'),
  card(25, 'c9', 'Personal law', 'Family law of a community: marriage, inheritance, adoption. It began in faith and custom; much of it is now in Acts.', 'Hindu Marriage Act, 1955; Indian Christian Marriage Act, 1872.', 'Taking it to mean rules that a person makes.'),
  card(26, 'c10', 'Shruti and Smriti', 'Shruti, what is heard: the four Vedas. Smriti, what is remembered: Manu, Yajnavalkya, Narada and others.', 'The Manusmriti is a Smriti.', 'Calling the Vedas Smritis.'),
  card(27, 'c10', 'Courts of ancient India, lowest to highest', 'Kula (family), Shreni (trade or profession), Gana (village assembly), Adhikrita (judges appointed by the king), Sasita (the king’s court), Nripa (the king).', 'A quarrel between two weavers would go to their Shreni.', 'Placing the village above the king’s court.'),
  card(28, 'c10', 'Officers of a Mughal court', 'Qazi: gave the verdict. Mufti: explained the law. Mir Adl: brought the parties and carried out the decree. Qazi-ul-Quzat: chief judge of the empire.', 'The army had a judge of its own, the Qazi-e-Askar.', 'Thinking that the Mufti decided the case.'),
  card(29, 'c11', 'Landmarks before Independence', '1726 Mayor’s Courts. 1772 Hastings’s Adalats. 1861 Indian High Courts Act. 1935 Government of India Act. 1937 Federal Court.', 'The Calcutta High Court is older than the Constitution.', 'Dating the High Courts from 1950.'),
  card(30, 'c11', 'Three dates of the Constitution', 'Drafting Committee set up on 29 August 1947, with B. R. Ambedkar as chairman. Adopted on 26 November 1949. Fully in force on 26 January 1950.', '26 November is Constitution Day; 26 January is Republic Day.', 'Swapping the dates of adoption and commencement.'),
  card(31, 'c11', 'Privy Council', 'A body in England that was the last court of appeal for India. The Abolition of Privy Council Jurisdiction Act, 1949 ended these appeals.', 'Since 1950 the last appeal lies to the Supreme Court.', 'Thinking that these appeals ended in 1947.'),
  card(12, 'c5', 'Ministry of Finance', 'Union Budget, direct and indirect taxes, Government spending, policy for the financial sector, sale of the Government’s shares in companies.', 'The two central tax boards work under it.', 'Thinking that it issues bank notes or sets the repo rate.'),
  card(13, 'c5', 'Ministry of Law and Justice', 'Drafts the Central Government’s Bills, advises the ministries, conducts the Government’s cases, and looks after legal aid and the appointment of higher judges.', 'A Bill proposed by the finance ministry is drafted here.', 'Thinking that it decides cases; courts do.'),
  card(14, 'c5', 'Ministry of Corporate Affairs', 'Administers the Companies Act, 2013 and the LLP Act, 2008. Registrars of Companies work under it and register companies.', 'A company that misses its annual return hears from the Registrar.', 'Thinking that SEBI registers companies.'),
  card(16, 'c7', 'Securities and Exchange Board of India', 'Set up in 1988, statutory since 1992. Protects investors, develops the securities market and regulates it: exchanges, brokers, mutual funds, public issues.', 'Insider trading in listed shares is for SEBI.', 'Thinking that SEBI regulates banks.'),
  card(17, 'c7', 'Reserve Bank of India', 'The central bank, working since 1 April 1935 and nationalised in 1949. Issues bank notes, runs monetary policy, licenses banks, regulates finance companies, manages foreign exchange.', 'A company that lends as an NBFC registers with the RBI.', 'Mixing up the repo rate with the Budget.'),
  card(32, 'c12', 'IRDAI and PFRDA', 'IRDAI: registers insurers and protects policyholders. PFRDA: regulates the National Pension System and pension funds under its Act of 2013.', 'Motor insurance: IRDAI. A pension account: PFRDA.', 'Sending a pension question to the insurance body.'),
  card(33, 'c12', 'National Housing Bank', 'Set up in 1988 to promote housing finance. It refinances lenders and supervises housing finance companies; the RBI has registered and regulated them since August 2019.', 'A home loan company borrows from it to lend more.', 'Thinking that it lends straight to home buyers.'),
  card(34, 'c12', 'AMFI', 'Association of Mutual Funds in India: a non-profit association of mutual fund companies, set up in 1995. It lays down a code of ethics and spreads awareness.', 'The regulator of mutual funds is SEBI.', 'Taking AMFI for a government regulator.'),
  card(18, 'c8', 'Find the body by the activity', 'Ask what is being done, not who is doing it.', 'A bank’s deposits: RBI. The life policies it sells: IRDAI. A mutual fund it sponsors: SEBI.', 'Letting a company’s listing or licence decide every question about it.'),
  card(35, 'c8', 'Regulator and ministry', 'A ministry is part of the Government: it frames policy and administers Acts. A regulator is a separate body with powers over one field.', 'The Ministry of Finance frames policy for banks; the RBI licenses them.', 'Naming the ministry when the question asks for the regulator.'),
];

const handwritten: McqQuestion[] = [
  ask('hw:L01:11', 'c9', 'medium', 'For a century the boat owners of a river town have carried the first load of each flood season free for the village school. In court they say that they do it out of goodwill and have skipped it in some years. The school claims a legal right. What will the court say?', [
    ['It is not a custom, as it was never felt to be a duty'],
    ['It is a custom, as it is a hundred years old', 'Let age decide everything.', 'A long practice must also be followed as a duty.'],
    ['It is a custom, as it is good for the village', 'Let the good purpose decide.', 'A useful habit is not a rule unless people are bound by it.'],
    ['It is not a custom, as only an Act can bind the owners', 'Thought every binding rule must come from an Act.', 'A valid custom binds without an Act.'],
  ], '1032', 'Did the owners think that they had to do it?', 'The owners could stop at will and sometimes did, so the practice was goodwill and not law.'),
  ask('hw:L01:12', 'c1', 'complex', 'A rule made under an Act fixes a fee. A trader shows that (1) the Act gives no power to charge a fee, and (2) by old custom the market never charged one. Which point defeats the rule, and why?', [
    ['Point 1, because a rule must stay within its Act'],
    ['Point 2, because an old custom ranks above a rule', 'Ranked custom above law made under an Act.', 'Custom gives way to valid legislation, delegated or not.'],
    ['Both, because each is enough on its own', 'Accepted a sound point and a weak one together.', 'A valid rule would override the custom, so point 2 adds nothing.'],
    ['Neither, because a rule has the same force as its Act', 'Treated a rule as equal to its Act.', 'A rule draws all its force from the power that the Act gives.'],
  ], '2103', 'Rank the sources: Act, rule, custom.', 'A rule beyond the power given by its Act is void. Had it been within the power, the custom could not have stopped it.'),
  ask('hw:L01:13', 'c11', 'medium', 'A merchant of Calcutta lost a case in the High Court in 1930. A merchant of Kolkata lost one there in 2025. To which court could each look for a last appeal?', [
    ['Privy Council in 1930; Supreme Court in 2025'],
    ['Federal Court in 1930; Supreme Court in 2025', 'Started the Federal Court too early.', 'The Federal Court began work only in 1937.'],
    ['Supreme Court in both years', 'Thought the Supreme Court of India is older than the Constitution.', 'It was set up in 1950.'],
    ['Privy Council in both years', 'Missed the change of 1949.', 'Appeals to the Privy Council were ended by an Act of 1949.'],
  ], '1203', 'When did the Federal Court begin, and when did the Supreme Court?', 'In 1930 the last appeal went to the Privy Council in England. Since 1950 it lies to the Supreme Court.'),
  ask('hw:L01:14', 'c8', 'complex', 'Malabar Housing Finance, a listed company, does four things in a month: takes registration to give home loans, borrows refinance, sells an insurer’s home policies, and files its annual return. Which pairing is wrong?', [
    ['Registration for home loans: National Housing Bank'],
    ['Refinance: National Housing Bank', 'Mixed up refinance with registration.', 'Giving refinance to such lenders is still its work.'],
    ['Terms of the home policies: IRDAI', 'Followed the seller and not the activity.', 'Home policies are insurance, whoever sells them.'],
    ['Annual return: Registrar of Companies', 'Thought a listed company files its annual return elsewhere.', 'Every company files it with the Registrar.'],
  ], '1230', 'One of these passed to another body in August 2019.', 'Housing finance companies are now registered and regulated by the RBI; the National Housing Bank refinances and supervises them.'),
  ask('hw:L01:15', 'c10', 'easy', 'Two goldsmiths of an ancient Indian town differ over a debt that arose in their craft. Before which body would they first be heard?', [
    ['Shreni, the council of the craft'],
    ['Kula, the council of the family', 'Chose the lowest court without looking at the dispute.', 'The Kula settled disputes inside a family.'],
    ['Adhikrita, the judges of the king', 'Went straight to the royal judges.', 'The people’s own councils heard such matters first.'],
    ['Nripa, the king in person', 'Went straight to the top.', 'The king was the last to hear a case, not the first.'],
  ], '3012', 'Which council belongs to a trade or profession?', 'The Shreni was the council of people of one trade or profession.'),
];

const hw = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P01',
    unitId: 'P01-M1',
    unitTitle: 'Introduction to law and the legal system',
    title: 'Sources of law and the legal system',
    summary: 'What law is, where it comes from and its main branches; custom and personal law; how the legal system grew from ancient India to the Constitution; and what the main ministries and regulators do today.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder: [
    lessonLevel(T, 1, 'Lesson: where law comes from'),
    cardsLevel(T, 2, 'Cards: sources, history and bodies'),
    questionLevel(T, 3, 'recognition', 'Name the source, the branch or the body', 10, 0.8, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hw(15) }),
    questionLevel(T, 4, 'practice', 'Sources, custom and early law', 8, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium'], conceptIds: ['c1', 'c9', 'c10'], handwrittenIds: hw(11) }),
    questionLevel(T, 5, 'guided', 'From 1726 to 1950', 8, 0.7, { templateIds: ['L01.mcq-match-years', 'L01.mcq-modern-right', 'L01.tf-modern', 'L01.mcq-landmark-order'], handwrittenIds: hw(13) }, { hintsOpen: true }),
    questionLevel(T, 6, 'medium', 'Sources and custom in cases', 8, 0.7, { templateIds: ['L01.mcq-custom-valid', 'L01.tf-sources', 'L01.mcq-match-courts', 'L01.mcq-source-of-law'] }),
    questionLevel(T, 7, 'medium', 'Ministries and regulators', 8, 0.7, { templateIds: ['L01.mcq-ministries-wrong', 'L01.mcq-market-wrong', 'L01.mcq-sectors-wrong', 'L01.mcq-match-body'] }),
    questionLevel(T, 8, 'complex', 'Harder questions', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hw(12, 14) }),
    questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
    questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 12, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
  ],
  glossary: [
    { term: 'Law', definition: 'The body of rules that the State recognises and enforces.' },
    { term: 'Delegated legislation', definition: 'Rules, regulations and bye-laws made by an authority under a power given by an Act.' },
    { term: 'Judicial precedent', definition: 'A rule laid down by a court that is followed in later cases.' },
    { term: 'Custom', definition: 'A rule that people have long followed as binding and that the courts will enforce.' },
    { term: 'Usage', definition: 'A practice of a trade that is read into its contracts because the parties are taken to have agreed to it.' },
    { term: 'Personal law', definition: 'The law of a community on family matters such as marriage and inheritance.' },
    { term: 'Dharma', definition: 'The ancient Indian idea of right conduct, joining legal and religious duty.' },
    { term: 'Smriti', definition: 'The remembered texts of ancient Indian law, such as those of Manu, Yajnavalkya and Narada.' },
    { term: 'Qazi', definition: 'The judge of a Sultanate or Mughal court.' },
    { term: 'Adalat', definition: 'A court; the plan of 1772 set up a Diwani (civil) and a Faujdari (criminal) Adalat in each district.' },
    { term: 'Privy Council', definition: 'The body in England that heard the last appeals from India until 1949.' },
    { term: 'Federal Court', definition: 'The court set up under the Government of India Act, 1935, which the Supreme Court replaced in 1950.' },
    { term: 'Regulator', definition: 'A body set up by law with power over one field, such as SEBI for the securities market.' },
    { term: 'Registrar of Companies', definition: 'The office under the Ministry of Corporate Affairs that registers companies and receives their returns.' },
    { term: 'Refinance', definition: 'Money lent to a lender so that it can give more loans.' },
  ],
});
