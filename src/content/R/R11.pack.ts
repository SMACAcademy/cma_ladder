/** R11 International financial institutions and markets: the topic pack, a theory topic with sums on the balance of payments. Numbers of members and sizes of quotas change and are left out. */
import { currentAccount, monthsOfImports, reserveChange } from '@/engine/markets/payments';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { bondDrawing } from './R11.drawing';

const T = 'R11';

const concepts: Concept[] = [
  { id: 'c1', title: 'International Monetary Fund', oneLiner: 'A common pool for countries that run short of foreign exchange, with quotas and drawing rights.', links: ['c2', 'c8'] },
  { id: 'c2', title: 'World Bank Group', oneLiner: 'Five parts: for governments, the poorest, private firms, political risk and disputes.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Regional banks, BIS and WTO', oneLiner: 'Development banks for a region, a bank for central banks, and a house for trade rules.', links: ['c1', 'c2'] },
  { id: 'c4', title: 'Money and credit markets', oneLiner: 'Deposits, paper and bank loans in a currency outside its own country.', links: ['c5', 'c6'] },
  { id: 'c5', title: 'Foreign bonds and Eurobonds', oneLiner: 'Compare issuer, place of sale and currency, and the names explain themselves.', links: ['c4'] },
  { id: 'c6', title: 'Shares across borders', oneLiner: 'More investors, more rules, and nothing to repay in foreign money.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'Balance of payments', oneLiner: 'What is sold, earned and given on one side, claims and debts on the other.', links: ['c6', 'c8'] },
  { id: 'c8', title: 'Reserves and what they tell', oneLiner: 'What the accounts leave over ends in the reserves. Its source matters.', links: ['c1', 'c7'] },
];

/** The year of the worked example, net, in billions of dollars. */
export const YEAR = { goods: [420, 600], services: [340, 190], income: [40, 85], gifts: [66, 6], capital: { direct: 20, funds: 6, loans: 12, deposits: -5 }, errors: -2, reserves: 264 } as const;
const d = (p: readonly [number, number]) => p[0] - p[1];
export const CURRENT = currentAccount({ goods: d(YEAR.goods), services: d(YEAR.services), primary: d(YEAR.income), secondary: d(YEAR.gifts) });
export const CAPITAL = Object.values(YEAR.capital).reduce((a, b) => a + b, 0);
export const RISE = reserveChange({ current: CURRENT, capital: CAPITAL, errors: YEAR.errors });
export const COVER = monthsOfImports(YEAR.reserves + RISE, YEAR.goods[1]);
const m = (x: number) => (x < 0 ? `−${-x}` : String(x));

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A country can pay its bills at home, but it has hardly any dollars left for oil and medicine. Which institution was founded for this case?',
    hints: ['Is a project lacking, or foreign exchange?'],
    working: 'The lack is one of foreign exchange, so of the balance of payments.',
    explanation: 'The International Monetary Fund. It lends foreign exchange out of the common pool and asks for steps that bring the payments back into order.',
    choices: [
      ['The World Bank', 'Took a shortage of foreign exchange for a lack of projects.', 'It finances development over many years.', 'key'],
      'The International Monetary Fund',
      ['The World Trade Organization', 'Chose a body that does not lend.', 'It looks after the rules of trade.'],
      ['The Bank for International Settlements', 'Went by the name.', 'It is a bank for central banks and not a lender in distress of this kind.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'An Indian bank sells bonds in US dollars in Singapore. What are they?',
    hints: ['Whose currency is the dollar, and where is the bond sold?'],
    working: 'Currency: United States. Place of sale: Singapore. The two do not match.',
    explanation: 'Eurobonds. The bond is sold outside the country whose currency it is written in. Neither the euro nor Europe is needed for this.',
    choices: [
      ['Yankee bonds', 'Went by the currency only.', 'Yankee bonds are sold in the United States.', 'key'],
      ['Masala bonds', 'Went by the issuer only.', 'Masala bonds are written in rupees.'],
      ['Domestic bonds of Singapore', 'Went by the place only.', 'These would be written in Singapore dollars and come from an issuer there.'],
      'Eurobonds',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Two sisters from Bretton Woods**',
      'In 1944 forty-four countries agreed on two institutions. One was to keep payments between countries in order, the other to rebuild and develop.',
      '',
      '**International Monetary Fund (IMF)**',
      '- **Quota:** each member pays in a sum that follows the size of its economy, about a quarter in reserve assets and the rest in its own currency. The quota decides three things: most of its **votes**, how much it can **borrow**, and its part in new drawing rights.',
      '- **Special drawing right (SDR):** a reserve asset, not a currency. Its value follows from fixed amounts of five currencies. When they were fixed on 1 August 2022, the weights were US dollar 43.38%, euro 29.31%, renminbi 12.28%, yen 7.59% and pound 7.44%. The next review is due by the end of July 2027. Only members, the Fund and some official bodies may hold SDRs, never firms or persons. A member exchanges them for a currency that it can use.',
      '- **Three tasks:** it watches the policy of all members, lends to those with trouble in the balance of payments, and trains and advises.',
      '- **Kinds of loans:** a stand-by arrangement for a passing gap, an extended facility for deeper faults, quick help after a shock, a credit line for countries with very sound policy, and cheap loans for poor countries. Most are paid in steps, against agreed measures.',
      '',
      '**World Bank Group: five parts**',
      '- **IBRD:** loans to governments of middle-income countries, and of poorer ones with good credit. It lives on its bonds.',
      '- **IDA:** grants and very cheap, long loans to the poorest countries. Richer members refill it every few years.',
      '- **IFC:** loans to private firms and shares in them, without a guarantee of the state.',
      '- **MIGA:** guarantees against political risks, such as seizure, war or blocked transfers.',
      '- **ICSID:** rules and a registrar for disputes between foreign investors and states. Arbitrators named for the case decide.',
      '',
      'IBRD and IDA together are the World Bank in the narrow sense. India belongs to the first four, but has not joined the ICSID.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Other institutions',
      head: ['Institution', 'Seat', 'What it is for'],
      rows: [
        ['Asian Development Bank (ADB)', 'Metro Manila, since 1966', 'Loans, grants and guarantees for Asia and the Pacific. It also finances private projects'],
        ['Asian Infrastructure Investment Bank (AIIB)', 'Beijing, since 2016', 'Infrastructure, mainly in Asia. India is a founder member'],
        ['New Development Bank (NDB)', 'Shanghai, since 2015', 'Founded by Brazil, Russia, India, China and South Africa for infrastructure'],
        ['African, Inter-American and Islamic Development Banks', 'Abidjan, Washington, Jeddah', 'The same work for their members'],
        ['European Investment Bank, and European Bank for Reconstruction and Development', 'Luxembourg, London', 'Long loans for aims of the European Union; the way to a market economy, first in eastern Europe'],
        ['Bank for International Settlements (BIS)', 'Basel, since 1930', 'Owned by central banks: their bank and meeting place. The Basel committee on bank supervision meets there'],
        ['World Trade Organization (WTO)', 'Geneva, since 1995', 'Rules of trade and disputes. It lends nothing'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**What has the WTO to do with finance?** Its members have agreed how far they let foreign banks and insurers in. A country whose reserves run low may limit imports for a time, and the IMF is asked about the state of its reserves.',
      '',
      '**The markets**',
      '- **Money market** (up to a year): deposits between banks, certificates of deposit, euro commercial paper. A **eurocurrency** is a currency on deposit outside its own country, such as dollars in Singapore. Fewer rules make it cheaper for banks.',
      '- **Credit market** (medium and long term): in a **syndicated loan** many banks share one loan under one set of terms. A **club loan** is its small, private form. The interest is a reference rate and a margin. LIBOR, the old reference rate, has ended: SOFR stands in its place for the dollar.',
      '- **Bond market:** debt over more than a year in the form of a security, at a fixed or a floating rate.',
      '- **Equity market:** shares, sold or listed abroad, often as depository receipts. More buyers come, and a second set of rules with them.',
      '',
      '**Three kinds of bonds.** Ask where the issuer is at home, where the bond is sold, and in which currency.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: bondDrawing,
    alt: 'A map of three kinds of bonds. In the currency of the country of sale, a home issuer sells a domestic bond and a foreign issuer sells a foreign bond. In the currency of another country, both sell a Eurobond.',
  },
  {
    type: 'table',
    table: {
      caption: 'Names of bonds',
      head: ['Name', 'Currency', 'Sold in'],
      rows: [
        ['Yankee', 'US dollar', 'United States, by a foreign issuer'],
        ['Samurai', 'Yen', 'Japan, to the public, by a foreign issuer'],
        ['Shibosai', 'Yen', 'Japan, privately to a few large investors'],
        ['Shogun', 'Any but the yen', 'Japan, by a foreign issuer'],
        ['Bulldog', 'Pound sterling', 'United Kingdom, by a foreign issuer'],
        ['Maple, Kangaroo, Panda', 'Canadian dollar, Australian dollar, renminbi', 'Canada, Australia, mainland China, each by a foreign issuer'],
        ['Dim sum, Masala', 'Renminbi, rupee', 'Outside mainland China, outside India'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'example',
    title: 'Worked example: one year of payments',
    md: [
      'A country has these payments with the world in a year, in billions of dollars. Goods: exports 420, imports 600. Services: 340 received, 190 paid. Interest, dividends and wages: 40 received, 85 paid. Money sent home by workers and gifts: 66 received, 6 paid. Net inflows of capital: direct investment 20, shares and bonds 6, loans 12, deposits −5. Errors and omissions: −2. The reserves were 264.',
      '',
      `1. **Balance of trade:** 420 − 600 = **${m(d(YEAR.goods))}**`,
      `2. **Current account:** ${m(d(YEAR.goods))} + ${d(YEAR.services)} − ${-d(YEAR.income)} + ${d(YEAR.gifts)} = **${m(CURRENT)}**, a deficit of $ ${-CURRENT} billion`,
      `3. **Capital and financial account:** 20 + 6 + 12 − 5 = **${CAPITAL}**`,
      `4. **Balance before the reserves:** ${m(CURRENT)} + ${CAPITAL} − 2 = **${RISE}**. The reserves rise by $ ${RISE} billion to ${YEAR.reserves + RISE}.`,
      `5. **Cover:** ${YEAR.reserves + RISE} ÷ (600 ÷ 12) = **${COVER} months** of imports`,
      '',
      `In the usual Indian table the rise of the reserves is written as −${RISE}. Then all lines add up to zero.`,
      '',
      'Many tables use one heading, “capital account”, for all investment, loans and deposits. The newer form puts them into a **financial account** and keeps the name capital account for gifts of capital and the like, which are small. That form shows claims less debts, so an inflow of capital has a minus sign there. Read the note on signs first.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Is a deficit in the current account bad?**',
      'It says that a country uses more than it earns and gets the difference from abroad. Three questions tell more than the figure:',
      '- **What is it used for?** Machines can earn the money back. Holidays cannot.',
      '- **Who pays for it?** A foreign factory stays. A deposit of three months may leave when it is needed most.',
      '- **Is it growing?** Interest and dividends on the inflows of today are payments of tomorrow.',
      '',
      '**Why do reserves matter to a firm?** When they shrink, the central bank can do less against a fall of the currency. Loans in dollars become dearer, and imports may be limited. A finance manager reads the balance of payments as a weather report for the exchange rate.',
      '',
      '**Why does it always add up to zero?** Every deal has two sides. What is imported is paid by an export, by a debt, by an asset or out of the reserves.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'What does a quota in the IMF decide?', 'Most of the votes, how much a member can borrow, and its part in new special drawing rights.', 'An economy twice as large has a much larger quota.', 'Thinking of one country, one vote.'),
  card('c1', 'How is a quota in the IMF paid?', 'About a quarter in reserve assets, the rest in the member’s own currency.', 'Quota up by SDR 800 million: SDR 200 million in dollars or the like.', 'Taking the reserve part for lost. It stays a reserve of the member.'),
  card('c1', 'Special drawing right (SDR)', 'A reserve asset of the IMF. Its value comes from a basket of dollar, euro, renminbi, yen and pound.', 'A country exchanges SDRs for euros to pay for imports.', 'Taking it for a currency that firms can hold.'),
  card('c1', 'IMF loan or World Bank loan?', 'IMF: foreign exchange for trouble in the balance of payments. World Bank: long money for development.', 'Empty reserves; a water network.', 'Asking the IMF for a dam.'),
  card('c2', 'IBRD and IDA', 'IBRD: loans to middle-income countries and others with good credit. IDA: grants and very cheap loans for the poorest.', 'A metro in one, village schools in the other.', 'Thinking that both lend at market rates.'),
  card('c2', 'IFC and MIGA', 'IFC: loans to private firms and shares in them. MIGA: guarantees against political risks.', 'A solar firm finds a shareholder; a port is insured against seizure.', 'Expecting the MIGA to cover a fall in sales.'),
  card('c2', 'ICSID', 'It provides the frame for disputes between foreign investors and states. Arbitrators named for the case decide.', 'A cancelled mining licence.', 'Thinking that India is a member. It is not.'),
  card('c3', 'Bank for International Settlements (BIS)', 'A bank for central banks in Basel, owned by central banks.', 'It holds a part of their reserves, and the Basel committee meets there.', 'Mixing it up with the settlement of trade disputes.'),
  card('c3', 'Development banks with India as a member', 'Among others the World Bank, the Asian Development Bank, the Asian Infrastructure Investment Bank and the New Development Bank.', 'Seats: Washington, Metro Manila, Beijing, Shanghai.', 'Thinking that a regional bank has members of its region only.'),
  card('c3', 'WTO and finance', 'It lends nothing. It has rules on opening markets for banks and insurers, and on limits to imports when reserves run low.', 'A country in distress limits imports for a time.', 'Looking for its loans.'),
  card('c4', 'Eurocurrency', 'A currency on deposit outside the country that issues it.', 'Dollars with a bank in Singapore.', 'Thinking of the euro.'),
  card('c4', 'Syndicated loan and club loan', 'Many banks share one loan under one set of terms. A club loan is small and private, among banks that know the borrower.', '$ 400 million from fourteen banks; $ 30 million from three.', 'Taking it for a bond. Nothing is sold to investors.'),
  card('c4', 'What came after LIBOR?', 'Overnight rates from real transactions: SOFR for the dollar, SONIA for the pound, TONA for the yen, €STR for the euro.', 'Interest = SOFR + 1.5%.', 'Naming LIBOR in a new contract.'),
  card('c5', 'Foreign bond', 'A foreign issuer sells in the market of one country, in the currency of that country.', 'Yankee, Samurai, Bulldog, Panda.', 'Calling every bond in dollars a Yankee bond.'),
  card('c5', 'Eurobond', 'A bond sold outside the country whose currency it is written in.', 'Dollars in London, rupees in London.', 'Thinking of the euro or of Europe.'),
  card('c5', 'Samurai, Shibosai, Shogun', 'All are sold in Japan by foreign issuers. Samurai: yen, public. Shibosai: yen, private. Shogun: another currency.', 'A dollar bond sold in Tokyo by an Indian firm is a Shogun bond.', 'Taking Shogun for a yen bond.'),
  card('c6', 'Shares sold abroad', 'More investors and nothing to repay in foreign currency, but a second set of rules and a thinner part for the old owners.', 'Receipts listed in New York.', 'Taking the investor’s exchange risk for one of the company.'),
  card('c7', 'Parts of the current account', 'Goods, services, primary income (interest, dividends, wages) and secondary income (gifts, money sent home).', '−180 + 150 − 45 + 60 = −15.', 'Leaving out money sent home by workers.'),
  card('c7', 'Loan and interest', 'The loan stands on the capital side of the balance of payments, the interest in the current account.', 'Repaying $ 5 million: capital side. Interest of $ 300,000: current account.', 'Putting both in one place.'),
  card('c8', 'Change of the reserves', 'Current account + capital and financial account + errors and omissions.', '−15 + 33 − 2 = 16: the reserves rise by 16.', 'Reading the minus sign before a rise of the reserves as a fall.'),
  card('c8', 'Import cover', 'Reserves ÷ imports of one month.', '280 ÷ 50 = 5.6 months.', 'Dividing by exports, or by the gap in trade.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A private firm from Nashik wants to build a cold store in a country abroad. It needs a loan and cover against a ban on sending profits home. The state there gives no guarantee. Which pair of the World Bank Group fits?',
    hints: ['Who lends without a state? Who covers acts of a state?'],
    working: 'Loan to a private firm without a guarantee: IFC. A ban on transfers is a political risk: MIGA.',
    explanation: 'IFC and MIGA. The first takes the risk of the business, the second insures against acts of the state.',
    choices: [
      ['IBRD and IDA', 'Chose the parts that lend to governments.', 'They need a government as borrower or guarantor.', 'key'],
      ['IDA and ICSID', 'Chose cheap money and a court of arbitration.', 'The IDA works with the poorest states, and a dispute does not exist yet.'],
      'IFC and MIGA',
      ['MIGA and ICSID', 'Forgot the loan.', 'Neither of them lends.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'complex',
    text: 'All members get new special drawing rights of 10% of their quotas. A poor country with a small quota says: “This helps the rich more than us.” A colleague answers: “No, the poor can use theirs, and the rich need not.” What is right?',
    hints: ['Who gets most of the amount? Who gets the use of it?'],
    working: 'Allocation by quota: most goes to large economies. Use: only a country short of reserves gains much from new ones.',
    explanation: 'Both have a point. By amount the rich get most. By use the poor may gain more, and richer members can lend their drawing rights on through trusts of the Fund.',
    choices: [
      ['Only the first is right, as poor countries get none', 'Took little for nothing.', 'Every member that takes part gets its share.', 'key'],
      ['Only the second is right, as all get the same amount', 'Overlooked that quotas decide.', '10% of a small quota is a small amount.'],
      ['Neither, as SDRs may not be used by countries', 'Took them for a unit of account only.', 'They can be exchanged for usable currencies.'],
      'Both: large sums go to the rich, but the poor may need theirs more',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'In one month an Indian company repays $ 40 million of a foreign loan, pays $ 3 million of interest on it, and receives $ 12 million for software. How do these three change India’s current account?',
    hints: ['Which of the three changes a debt?'],
    working: 'Software +12, interest −3. The repayment stands on the capital side.',
    explanation: 'By plus $ 9 million. The repayment makes a debt smaller, so it belongs to the capital and financial account.',
    choices: [
      ['By minus $ 31 million', 'Counted the repayment.', 'It changes a debt and is no expense of the current account.', 'key'],
      'By plus $ 9 million',
      ['By plus $ 12 million', 'Left out the interest.', 'Interest is primary income of the lender, so it stands in the current account.'],
      ['By minus $ 28 million', 'Counted loan and software, but not the interest.', 'It is just the other way round: the interest counts, and the loan does not.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'Country P has a current account deficit of $ 18 billion and a rise of reserves of $ 7 billion. Country Q has a surplus of $ 18 billion and a fall of reserves of $ 7 billion. Errors are nil in both. What do the capital accounts show?',
    conventions: ['A plus is an inflow, and the capital account takes in all investment, loans and deposits.'],
    hints: ['What must have come in, so that a deficit was paid and reserves still rose?'],
    working: 'P: 7 + 18 = 25 came in. Q: −7 − 18 = −25, so 25 went out.',
    explanation: 'P draws $ 25 billion of capital and Q sends $ 25 billion abroad. Q loses reserves although it sells more than it buys, because its people and firms invest abroad or flee the currency.',
    choices: [
      'P: inflow of 25. Q: outflow of 25',
      ['P: inflow of 11. Q: outflow of 11', 'Set off the reserves against the deficit.', 'The inflow paid for both: the deficit and the rise of the reserves.', 'key'],
      ['P: outflow of 25. Q: inflow of 25', 'Turned the signs round.', 'A deficit with rising reserves needs money from abroad.'],
      ['P: inflow of 18. Q: outflow of 18', 'Left out the reserves.', 'Then the reserves would not have changed.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Why can a bank in Singapore pay a little more on dollar deposits than a bank in New York and still lend a little cheaper?',
    hints: ['Compare what each bank must do with a deposit.'],
    working: 'Fewer duties and large sums mean lower costs, so the gap between the two rates can be smaller.',
    explanation: 'Rules on reserves, insurance and the like cost less there, and the sums are large. A smaller gap between deposit and loan rate is enough.',
    choices: [
      ['Because its dollars are a different currency', 'Took eurodollars for another money.', 'They are the same dollars, held elsewhere.', 'key'],
      ['Because the state of Singapore pays a part of the interest', 'Invented a subsidy.', 'None is needed for the difference.'],
      'Because it has lower costs from rules on such deposits',
      ['Because it bears no risk with foreign borrowers', 'Took a foreign market for a safe one.', 'Its borrowers can fail like others.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: who helps, who lends, who pays'),
  cardsLevel(T, 2, 'Cards: institutions, markets and accounts'),
  questionLevel(T, 3, 'recognition', 'Institutions and markets', 10, 0.8, { templateIds: ['R11.which-part-of-the-world-bank-group', 'R11.which-institution-does-this', 'R11.true-of-the-monetary-fund', 'R11.in-which-market-is-this-done'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'Names, lines and first sums', 10, 0.7, { templateIds: ['R11.match-names-of-bonds', 'R11.where-does-it-stand-in-the-balance-of-payments', 'R11.what-happens-with-shares-abroad', 'R11.months-of-imports-covered', 'R11.dollars-for-a-larger-quota'] }),
  questionLevel(T, 5, 'guided', 'Balance of payments step by step', 8, 0.7, { templateIds: ['R11.balance-on-current-account', 'R11.change-of-the-reserves', 'R11.interest-on-used-drawing-rights', 'R11.half-year-interest-on-a-note-with-bounds'], handwrittenIds: hwIds(T, 3) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Foreign bond or Eurobond?', 10, 0.7, { templateIds: ['R11.foreign-bond-or-eurobond', 'R11.three-statements-on-money-and-credit-markets', 'R11.interest-on-a-eurodollar-deposit', 'R11.true-of-shares-across-borders'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 7, 'medium', 'Who does what, and what it means', 10, 0.7, { templateIds: ['R11.three-statements-on-the-world-bank-group', 'R11.tf-regional-banks-and-the-bank-for-central-banks', 'R11.tf-balance-of-payments', 'R11.change-of-the-reserves'] }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'International Monetary Fund (IMF)', definition: 'An institution of member countries that watches over payments and exchange rates and lends foreign exchange to members in trouble.' },
  { term: 'Quota', definition: 'The sum that a member pays into the IMF. It decides most of its votes and how much it can borrow.' },
  { term: 'Special drawing right (SDR)', definition: 'A reserve asset created by the IMF, with a value that comes from a basket of five currencies.' },
  { term: 'World Bank Group', definition: 'Five institutions for development: IBRD, IDA, IFC, MIGA and ICSID.' },
  { term: 'Political risk', definition: 'The danger that acts of a state, war or unrest destroy the worth of an investment.' },
  { term: 'Regional development bank', definition: 'A bank owned by many states that finances development in one part of the world.' },
  { term: 'Bank for International Settlements (BIS)', definition: 'A bank for central banks in Basel, owned by central banks.' },
  { term: 'Eurocurrency', definition: 'A currency held on deposit outside the country that issues it.' },
  { term: 'Syndicated loan', definition: 'One loan shared by several banks under common terms, arranged by a lead manager.' },
  { term: 'Euro commercial paper', definition: 'Unsecured notes for up to a year, sold outside the country of the currency.' },
  { term: 'Note issuance facility', definition: 'A promise of banks, for several years, to take short notes that a borrower cannot sell to investors.' },
  { term: 'Foreign bond', definition: 'A bond of a foreign issuer in the market and in the currency of one country.' },
  { term: 'Eurobond', definition: 'A bond sold outside the country whose currency it is written in.' },
  { term: 'Global bond', definition: 'A bond sold at the same time in the home market of its currency and in other markets.' },
  { term: 'Balance of payments', definition: 'A record of all deals between the residents of a country and the rest of the world in a period.' },
  { term: 'Current account', definition: 'The part of the balance of payments for goods, services, income and transfers.' },
  { term: 'Capital and financial account', definition: 'The part of the balance of payments that shows changes in claims and debts: investment, loans and deposits.' },
  { term: 'Errors and omissions', definition: 'The line that makes up for deals which were missed or valued differently on the two sides.' },
  { term: 'Import cover', definition: 'The number of months for which the reserves would pay for the imports.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M14',
    unitTitle: 'The international financial environment',
    title: 'International financial institutions and markets',
    summary:
      'The Monetary Fund with quotas and special drawing rights, the five parts of the World Bank Group, regional development banks, the Bank for International Settlements and the trade body; money, credit, bond and equity markets across borders with the names of foreign bonds and Eurobonds; and the balance of payments, from the current account to the change of the reserves.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
