/** R11 word templates: Monetary Fund (c1), World Bank Group (c2), other institutions (c3), money and credit markets (c4), bonds (c5), shares (c6), balance of payments (c7, c8). */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, scene, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact } from './R11.shared';

// ---------------------------------------------------------------- c1: International Monetary Fund

const FUND: Fact[] = [
  fact('The quota of a member country is the main basis of its votes in the International Monetary Fund.', 'Every member country has the same number of votes in the International Monetary Fund.', 'Each member has a few basic votes and one more for each part of its quota, so large quotas carry the weight.'),
  fact('Special drawing rights are allocated to members in proportion to their quotas.', 'Special drawing rights are allocated to members in proportion to their need.', 'That is why a general allocation brings most of the money to large economies.'),
  fact('Private firms and persons cannot hold special drawing rights.', 'A private firm can buy special drawing rights from its bank.', 'Only the Fund, its members and some official bodies that it has approved may hold them.'),
  fact('The International Monetary Fund lends to member countries with a balance of payments problem.', 'The International Monetary Fund lends to companies that build roads and power plants.', 'Its loans refill the foreign exchange of a country. Projects are the field of development banks.'),
  fact('A programme loan of the International Monetary Fund is paid out in steps, and reviews of the agreed policy come between them.', 'A programme loan of the International Monetary Fund is paid out at once and is never reviewed.', 'The reviews protect the money of the other members and keep the reforms on their way.'),
  fact('The value of a special drawing right follows from fixed amounts of several currencies.', 'The value of a special drawing right is fixed in gold.', 'The basket holds US dollar, euro, renminbi, yen and pound sterling. Gold ceased to be its measure in the 1970s.'),
  fact('The International Monetary Fund regularly examines the economic policy of all its members.', 'The International Monetary Fund examines the economic policy of its borrowers only.', 'This watch, called surveillance, is to find dangers before a crisis breaks out.'),
  fact('A special drawing right is a claim that can be exchanged for usable currencies of other members.', 'A special drawing right is a banknote with which goods can be paid for.', 'It is a reserve asset between official holders and no currency.'),
  fact('A member pays about a quarter of its quota in reserve assets and the rest in its own currency.', 'A member pays the whole of its quota in gold.', 'The part in reserve assets counts as a reserve of the member, which it can draw on without conditions.'),
  fact('The International Monetary Fund lends on easier terms to low-income countries, out of a trust.', 'The International Monetary Fund lends to all countries on the same terms.', 'The trust for poverty reduction and growth lends at very low interest or none.'),
  fact('An allocation of special drawing rights gives a country new reserves without a loan programme.', 'An allocation of special drawing rights is a loan that must be paid back within a year.', 'Interest is owed only as far as the holdings are smaller than the allocation.'),
  fact('The International Monetary Fund helps members with advice and training on taxes, statistics and central banking.', 'The International Monetary Fund offers nothing to its members but loans.', 'Capacity development is its third task, beside surveillance and lending.'),
];
const aboutFund = factTemplate({ id: 'R11.true-of-the-monetary-fund', conceptId: 'c1', difficulty: 'easy', about: 'the International Monetary Fund', facts: FUND, hints: ['Is it a bank for projects, or a common pool for countries short of foreign exchange?'] });

// ---------------------------------------------------------------- c2: World Bank Group

type Arm = 'ibrd' | 'ida' | 'ifc' | 'miga' | 'icsid';
const whichArm = classifyTemplate<Arm>({
  id: 'R11.which-part-of-the-world-bank-group',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    ibrd: { label: 'International Bank for Reconstruction and Development', means: 'The IBRD lends at near-market terms to governments of middle-income countries and of poorer ones with good credit.' },
    ida: { label: 'International Development Association', means: 'The IDA gives grants and very cheap, very long loans to governments of the poorest countries.' },
    ifc: { label: 'International Finance Corporation', means: 'The IFC lends to private firms in developing countries and takes shares in them.' },
    miga: { label: 'Multilateral Investment Guarantee Agency', means: 'The MIGA insures investors and lenders against political risks. It does not lend.' },
    icsid: { label: 'Centre for Settlement of Investment Disputes', means: 'The ICSID offers the frame in which foreign investors and states settle their disputes.' },
  },
  ask: 'Which part of the World Bank Group is the right one?',
  hints: ['Is the partner a government or a firm? Is a loan, a guarantee or a judgement wanted?'],
  items: [
    item('The government of a middle-income country wants a long loan for a metro railway.', 'ibrd', 'ida', 'The borrower is a government, and the country is not among the poorest.'),
    item('The government of a very poor country needs money for village schools and can hardly pay interest.', 'ida', 'ibrd', 'Grants and very cheap loans are for the poorest countries.'),
    item('A private maker of solar pumps in a developing country looks for a shareholder with staying power.', 'ifc', 'ibrd', 'Only this part of the group works mainly with private firms and also takes shares.'),
    item('A foreign firm wants to build a port but fears that the state may seize it.', 'miga', 'ifc', 'Seizure by the state is a political risk, which can be insured here.'),
    item('A foreign mining firm and a state are at odds over a cancelled licence and agree on arbitration.', 'icsid', 'miga', 'Here the parties find rules, lists of arbitrators and a registrar.'),
    item('A bank that lends to a power plant abroad wants cover in case the state blocks all transfers of money.', 'miga', 'icsid', 'A ban on transfers is a political risk, and lenders too can be covered.'),
    item('A government with good credit wants advice and a loan to repair its hospitals, at terms near those of the market.', 'ibrd', 'ifc', 'It lends to governments and passes on the good terms that it gets on its own bonds.'),
    item('The richer members refill its funds every few years, because its loans bring in little.', 'ida', 'ibrd', 'An institution that gives grants cannot live on bonds alone.'),
    item('A private microfinance lender in a developing country asks for a loan without a guarantee of its government.', 'ifc', 'ida', 'The partner is private, and no state stands behind the loan.'),
    item('An investor asks for cover against losses from war in the host country.', 'miga', 'icsid', 'War and civil unrest are political risks.'),
    item('Its secretariat keeps the register of cases, but arbitrators chosen for each case decide them.', 'icsid', 'miga', 'It provides the frame for settling disputes and does not judge them itself.'),
    item('Founded in 1944 to help rebuild countries after the war, it raises most of its money with bonds of high standing.', 'ibrd', 'ida', 'It is the oldest part of the group.'),
    item('A poor country is hit by a drought and receives a grant for food and seeds.', 'ida', 'miga', 'Among the five, this is the part that gives grants to governments of the poorest countries.'),
    item('It joins commercial banks in a loan to a private hospital group and takes part in the risk.', 'ifc', 'miga', 'It brings other lenders to private projects by lending beside them.'),
  ],
});

const GROUP: Fact[] = [
  fact('The name World Bank in the narrow sense covers the IBRD and the IDA.', 'The name World Bank in the narrow sense covers the IFC and the MIGA.', 'These two lend to governments. With the other three they form the World Bank Group.'),
  fact('The MIGA sells guarantees against political risks.', 'The MIGA sells guarantees against a fall in sales.', 'Seizure, blocked transfers, war and broken contracts of the state can be covered. The risk of business stays with the investor.'),
  fact('The IFC works with private firms and needs no guarantee of a government.', 'The IFC lends to private firms only if a government guarantees the loan.', 'It takes the risk of the business itself, by loans and by shares.'),
  fact('India is a member of the IBRD, the IDA, the IFC and the MIGA, but not of the ICSID.', 'India is a member of all five institutions of the World Bank Group.', 'India has not signed the convention on the settlement of investment disputes.'),
  fact('The IDA is refilled by its richer members every few years.', 'The IDA lives on the fees that it takes for political insurance.', 'Its loans are very cheap and part of its help is given as grants, so it cannot pay for itself.'),
  fact('The IBRD raises most of its money by selling bonds.', 'The IBRD raises most of its money from savings deposits.', 'Its bonds have a very good standing, as the member countries stand behind it.'),
  fact('The ICSID provides the frame for a case, and arbitrators named for the case decide it.', 'The ICSID has a bench of permanent judges who decide all cases.', 'Its secretariat keeps rules, lists and records.'),
  fact('The IBRD lends to governments, or with a guarantee of the government.', 'The IBRD lends mainly to foreign investors without any guarantee.', 'For private firms, the group has the IFC.'),
  fact('The World Bank finances development over many years, while the Monetary Fund bridges a lack of foreign exchange.', 'The Monetary Fund finances dams and schools, while the World Bank bridges a lack of foreign exchange.', 'Both were planned at Bretton Woods in 1944, with different tasks.'),
  fact('The IFC may hold shares in a private firm that it finances.', 'The IFC may hold shares in a firm only if the state owns the majority.', 'It brings loans, shares and advice to private business in developing countries.'),
];
const groupStatements = statementsTemplate({ id: 'R11.three-statements-on-the-world-bank-group', conceptId: 'c2', difficulty: 'medium', about: 'the World Bank Group', facts: GROUP, hints: ['Whom does each part serve: states, firms, investors?'] });

// ---------------------------------------------------------------- c3: other institutions

type House = 'imf' | 'wb' | 'adb' | 'bis' | 'wto';
const whichHouse = classifyTemplate<House>({
  id: 'R11.which-institution-does-this',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    imf: { label: 'International Monetary Fund', means: 'The Fund watches over exchange rates and payments, and lends to countries short of foreign exchange.' },
    wb: { label: 'World Bank', means: 'The World Bank finances development in all parts of the world.' },
    adb: { label: 'Asian Development Bank', means: 'The ADB finances development in Asia and the Pacific only.' },
    bis: { label: 'Bank for International Settlements', means: 'The BIS serves central banks as their bank and meeting place.' },
    wto: { label: 'World Trade Organization', means: 'The WTO looks after the rules of trade. It does not lend.' },
  },
  ask: 'Which institution does this describe best?',
  hints: ['Who are its partners, and is it about payments, projects, central banks or trade?'],
  items: [
    item('It keeps deposits of central banks and invests a part of their reserves for them.', 'bis', 'imf', 'It is a bank for central banks. Its owners are central banks too.'),
    item('The committee that writes the Basel rules on the capital of banks meets under its roof.', 'bis', 'wb', 'The committee has its secretariat there, in Basel.'),
    item('It watches over the rules of trade between its members and settles their quarrels over tariffs.', 'wto', 'imf', 'Trade rules are its field. It began in 1995.'),
    item('Its members have agreed there how far they open their markets to foreign banks and insurers.', 'wto', 'bis', 'Services, finance among them, are part of the agreements on trade.'),
    item('It lends a country foreign exchange when it can no longer pay for its imports.', 'imf', 'wb', 'It bridges trouble in the balance of payments.'),
    item('It creates a reserve asset whose value rests on a basket of five currencies.', 'imf', 'bis', 'This is the special drawing right.'),
    item('Founded in 1966 with its seat in Metro Manila, it lends for railways, water and power in its region.', 'adb', 'wb', 'It is the development bank for Asia and the Pacific.'),
    item('Governments of Asia and of countries outside the region own it together, and it also lends to private projects in Asia.', 'adb', 'wto', 'It is a regional development bank.'),
    item('It lends for dams, schools and health in Africa, Asia, Latin America and elsewhere.', 'wb', 'adb', 'Its field is development all over the world.'),
    item('It brings heads of central banks together every two months and publishes figures on international banking.', 'bis', 'imf', 'It is a meeting place of central banks and a source of data.'),
    item('It gives an opinion on whether a country may limit imports because its reserves are running out, but another body decides on the trade rules.', 'imf', 'wto', 'The trade body asks it for facts on reserves and payments.'),
    item('It allows members, under conditions, to limit imports for a time in order to protect their balance of payments.', 'wto', 'imf', 'This exception is part of the trade agreements.'),
    item('It lends to the government of a middle-income country in Africa for a power line, for twenty years.', 'wb', 'imf', 'A long loan for a project is the business of a development bank.'),
  ],
});

const tfOthers = tfTemplate({
  id: 'R11.tf-regional-banks-and-the-bank-for-central-banks',
  conceptId: 'c3',
  difficulty: 'medium',
  hints: ['Who owns it, whom does it serve, and where?'],
  facts: [
    fact('The Bank for International Settlements is owned by central banks.', 'The Bank for International Settlements is owned by large private banks.', 'It works for central banks and takes no private customers.'),
    fact('The World Trade Organization gives no loans.', 'The World Trade Organization gives loans to exporters.', 'It is a place for rules, talks and disputes about trade.'),
    fact('India is a member of the Asian Development Bank.', 'India may borrow from the Asian Development Bank without being a member.', 'The bank lends to its developing member countries.'),
    fact('The New Development Bank was founded by Brazil, Russia, India, China and South Africa.', 'The New Development Bank was founded by the members of the European Union.', 'It has its seat in Shanghai and finances infrastructure.'),
    fact('The Asian Infrastructure Investment Bank has its seat in Beijing.', 'The Asian Infrastructure Investment Bank has its seat in New Delhi.', 'It began its work in 2016, and India is one of its founders.'),
    fact('The European Investment Bank belongs to the member states of the European Union.', 'The European Investment Bank belongs to the European Central Bank.', 'It is a bank for long-term loans. The European Central Bank makes the money policy of the euro area.'),
    fact('A regional development bank can have members from outside its region.', 'A regional development bank can have members from its own region only.', 'Rich countries elsewhere bring capital and a good credit standing.'),
    fact('The Basel rules on the capital of banks become binding only when a country puts them into its own law.', 'The Basel rules on the capital of banks bind every bank in the world directly.', 'The committee in Basel sets standards. In India, the Reserve Bank turns them into directions.'),
    fact('Development banks can lend cheaply because many states stand behind their bonds.', 'Development banks can lend cheaply because their deposits are free of interest.', 'A high credit standing makes their own borrowing cheap, and they pass this on.'),
    fact('The European Bank for Reconstruction and Development was founded to help countries of central and eastern Europe on their way to a market economy.', 'The European Bank for Reconstruction and Development was founded to rebuild Germany in 1945.', 'It began in 1991. Today it works in other regions as well.'),
  ],
});

const whomToAsk = sceneTemplate({
  id: 'R11.whom-should-they-ask',
  conceptId: 'c3',
  difficulty: 'complex',
  hints: ['What is lacking: foreign exchange, long money, cover against a risk, or a rule?'],
  scenes: [
    scene('A country’s reserves cover only three weeks of imports. Its roads are good, and its budget is nearly balanced. Investors have fled after rumours. Whose help fits first?', 'The International Monetary Fund, for a loan in foreign exchange', 'The lack is one of foreign exchange and of trust. A programme of the Fund brings money and tells investors that the policy is sound.', ['The World Bank, for a loan for a new port', 'Took a shortage of reserves for a lack of projects.', 'A port takes years and does not pay for next month’s oil.'], ['The World Trade Organization, for a credit', 'Asked a body that does not lend.', 'It deals with rules on trade.'], ['The Bank for International Settlements, for a grant', 'Took it for a source of aid.', 'It serves central banks as a bank and gives no aid.']),
    scene('A private Indian firm plans a cement plant in a country with an unstable government. The market looks good. The firm fears that a new government may take the plant away. What helps?', 'A guarantee of the MIGA against political risks', 'The fear is of the state and not of the market. This is what political risk insurance is for.', ['A loan of the IFC, as it lends without a state', 'Took a loan for a cover.', 'With a loan the firm would still lose its plant, and owe money as well.'], ['A case at the ICSID before the plant is built', 'Went to arbitration without a dispute.', 'There is nothing to decide yet.'], ['A credit of the IDA to the firm', 'Sent a private firm to an institution for poor states.', 'The IDA works with governments.']),
    scene('A middle-income country in Asia with good credit wants to finance a water network for thirty towns. The loan should run for 25 years. Which pair could lend?', 'The IBRD and the Asian Development Bank', 'Both lend to governments for long projects, one worldwide and one in its region.', ['The IDA and the World Trade Organization', 'Chose the arm for the poorest, and a body that does not lend.', 'The country has good credit, and trade rules build no pipes.'], ['The IMF and the Bank for International Settlements', 'Took money for payments for project money.', 'The first bridges a lack of foreign exchange. The second serves central banks.'], ['The MIGA and the ICSID', 'Chose cover and arbitration.', 'Neither of them lends.']),
    scene('A poor country has debts that it cannot pay for the next two years, and a budget without any order. A donor offers 200 new schools at once. The minister asks what must come first. What is the best answer?', 'A programme with the IMF, and the schools beside it or later', 'Without foreign exchange and an orderly budget, nobody can pay the teachers. Stability comes first, and development needs its time.', ['The schools, as the IMF would build them later', 'Expected projects from the Fund.', 'The Fund lends for the balance of payments and not for buildings.'], ['Neither, as the two institutions exclude each other', 'Made rivals of them.', 'They often work in the same country with different tasks.'], ['A guarantee of the MIGA for the budget', 'Took it for an insurer of states.', 'It covers investors and lenders against acts of states.']),
    scene('Two neighbours quarrel. Country A has raised its duty on steel from B above the rate that it had agreed. B’s banks have lost no money. Where does the complaint belong?', 'At the World Trade Organization', 'A broken promise on a tariff is a matter of trade rules, and it has a procedure for such disputes.', ['At the ICSID, as it settles disputes', 'Took a dispute between states on trade for one of an investor.', 'The ICSID is for foreign investors against states.'], ['At the IMF, as duties change payments', 'Looked at a side effect.', 'It watches exchange rates and payments and does not judge tariffs.'], ['At the Bank for International Settlements', 'Followed the word settlements.', 'The settlements in its name are payments between central banks.']),
    scene('An Indian state utility and a foreign investor have a contract. The investor wants arbitration at the ICSID “as India is a member of the World Bank”. What is right?', 'India is no party to that convention, so other rules are needed', 'Membership of the World Bank does not include the convention on investment disputes. Contracts with Indian parties name other arbitration rules.', ['It is right, as all five parts share their members', 'Took one membership for five.', 'Each part has its own treaty and its own list of members.'], ['It is wrong, as the ICSID deals with trade in goods only', 'Mixed it up with the trade body.', 'It deals with investments. The obstacle is that India never joined.'], ['It is right, if the IFC has lent money to the project', 'Tied arbitration to a loan.', 'A loan of the IFC does not make a state party to the convention.']),
    scene('The central bank of a small country wants to keep a part of its dollars safe, with a partner that has no private customers. Which partner is made for this?', 'The Bank for International Settlements', 'It takes deposits of central banks and invests for them. This is its banking business.', ['The International Monetary Fund', 'Took the pool of quotas for a deposit bank.', 'Members pay in quotas there. It does not manage their reserves.'], ['The International Finance Corporation', 'Chose the arm for private firms.', 'It finances firms in developing countries.'], ['The Asian Development Bank', 'Took a lender for projects for a place to keep reserves.', 'It borrows on the market and lends to projects.']),
    scene('A country has got a large allocation of special drawing rights. A politician says: “Now we can pay our importers’ suppliers in SDRs.” What is right?', 'The country must first exchange them for dollars or euros', 'Suppliers cannot hold SDRs. A member can exchange them with another member for a usable currency, and then pay.', ['It may pay the suppliers in SDRs directly', 'Took the SDR for a currency.', 'Private persons and firms cannot hold them.'], ['It may use them only for loans to its banks', 'Invented a rule.', 'They are reserves, free for use by the country.'], ['It has to pay them back before it may use them', 'Took the allocation for a loan.', 'There is no date of repayment. Interest is owed on what has been used.']),
    scene('A bond of the World Bank and a loan of the IMF are compared. Which sentence is right?', 'The World Bank borrows on markets, the IMF mainly from its members', 'The IBRD sells bonds. The Fund lends out of the quotas of its members, with credit lines from members behind them.', ['Both live mainly on bonds sold to private investors', 'Gave the Fund the sources of a development bank.', 'Its first source is the quotas.'], ['Both live mainly on taxes of rich countries', 'Took them for aid offices.', 'Quotas are paid in and remain claims, and bonds are paid back.'], ['The IMF borrows on markets, the World Bank from its members only', 'Exchanged the two.', 'Bonds of the World Bank are known on all markets.']),
    scene('Exporters complain that a country limits imports, as its reserves have shrunk to a dangerous level. May it do so under the trade rules?', 'Yes, for a time and under conditions, after talks with other members', 'The trade agreements have an exception to protect the balance of payments. The IMF is asked about the reserves.', ['No, limits on imports are never allowed', 'Knew the rule without its exception.', 'A country in distress may protect its reserves for a while.'], ['Yes, for as long as it likes, as reserves are its own affair', 'Saw no conditions.', 'The limits are examined and have to be eased when the danger is over.'], ['Yes, if the World Bank has agreed to it', 'Named the wrong partner.', 'The World Bank has no say in trade rules.']),
  ],
});

// ---------------------------------------------------------------- c4 and c6: the markets

type Market = 'money' | 'credit' | 'bond' | 'share';
const whichMarket = classifyTemplate<Market>({
  id: 'R11.in-which-market-is-this-done',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    money: { label: 'International money market', means: 'The money market is for funds of up to a year.' },
    credit: { label: 'International credit market', means: 'The credit market is for loans of banks, for medium and long terms.' },
    bond: { label: 'International bond market', means: 'The bond market is for debt over more than a year that is sold to investors as a security.' },
    share: { label: 'International equity market', means: 'The equity market is for ownership in companies.' },
  },
  ask: 'In which market is this done?',
  hints: ['How long is the money tied up? Is it debt or ownership? A loan or a security?'],
  items: [
    item('A bank in Singapore takes a dollar deposit for three months from a bank in Frankfurt.', 'money', 'credit', 'Deposits between banks for a few months are the core of the market for short funds.'),
    item('An airline draws a loan of $ 400 million for seven years from fourteen banks in six countries.', 'credit', 'bond', 'Banks lend it, and it is not sold to investors as a security.'),
    item('A steel company of India sells notes in dollars for ten years to insurers and funds in London.', 'bond', 'credit', 'It is long debt in the form of a security.'),
    item('A software firm from Pune lets its shares be traded in New York by way of receipts.', 'share', 'bond', 'Receipts stand for shares, so for ownership.'),
    item('An oil company sells unsecured paper in dollars that falls due after 90 days, outside the United States.', 'money', 'bond', 'Commercial paper is short-term debt.'),
    item('A government sells bonds in yen to savers in Japan, for fifteen years.', 'bond', 'money', 'It is long debt in the form of a security.'),
    item('A Kenyan bank company offers new shares to investors in three countries at the same time.', 'share', 'bond', 'The buyers become owners.'),
    item('A shipping line and five banks agree on a credit line in euros that can be drawn for six years.', 'credit', 'money', 'It is a loan of banks for a medium term.'),
    item('A large bank sells certificates of deposit in dollars in London, for six months.', 'money', 'bond', 'They can be traded, but they run for less than a year.'),
    item('A development bank issues notes for five years whose interest is set anew every six months.', 'bond', 'credit', 'These are floating rate notes, which are securities.'),
    item('A few banks that know a rubber company well lend it $ 30 million together for four years, without any public notice.', 'credit', 'bond', 'This is a club loan, the small form of a syndicated loan.'),
    item('A fund in Oslo buys 2% of a listed Brazilian miner.', 'share', 'bond', 'It buys ownership across a border.'),
  ],
});

const MARKETS: Fact[] = [
  fact('A eurocurrency is a currency held on deposit outside the country that issues it.', 'A eurocurrency is the money of the countries that use the euro.', 'Dollars with a bank in London or Singapore are eurodollars. The name is older than the euro.'),
  fact('LIBOR has ended, and overnight rates based on real transactions have taken its place.', 'LIBOR is still the reference for new loans in dollars.', 'For the dollar the new rate is called SOFR, for the pound SONIA, for the yen TONA and for the euro €STR.'),
  fact('In a syndicated loan several banks share one loan under common terms.', 'In a syndicated loan each bank makes a loan of its own with terms of its own.', 'A lead manager arranges it, and an agent bank passes the payments on.'),
  fact('In a club loan the banks know the borrower and keep the deal private.', 'A club loan is offered to the general public.', 'It suits smaller sums, and no information paper is sent round to strangers.'),
  fact('Euro commercial paper is short, unsecured and usually not underwritten.', 'Euro commercial paper is secured by a mortgage and runs for ten years.', 'Investors trust the name of the issuer, and it runs for a year at most.'),
  fact('Under a note issuance facility banks promise to take the paper that the borrower cannot sell.', 'Under a note issuance facility the borrower promises to buy the paper back every day.', 'So the borrower can count on the money for several years although each paper is short.'),
  fact('The interest of most international bank loans floats: a reference rate and a fixed margin.', 'The interest of most international bank loans is fixed for the whole term.', 'The bank refunds itself for short periods and passes changes on.'),
  fact('A borrower pays a commitment fee on the part of a loan that is not yet drawn.', 'A borrower pays a commitment fee on the part of a loan that has been repaid.', 'The banks must keep the money ready, and this has a price.'),
  fact('Banks can often pay more for eurodollar deposits because fewer rules apply to them.', 'Banks must pay less for eurodollar deposits because more rules apply to them.', 'Without a duty to hold reserves against them, deposits cost the bank less, so both sides can gain.'),
  fact('A medium-term note programme lets an issuer sell notes of different terms again and again under one set of papers.', 'A medium-term note programme lets an issuer sell notes once, on one day only.', 'It saves the cost of new papers for each issue.'),
];
const marketStatements = statementsTemplate({ id: 'R11.three-statements-on-money-and-credit-markets', conceptId: 'c4', difficulty: 'medium', about: 'the international money and credit markets', facts: MARKETS, hints: ['Think of the term, the security and who promises what.'] });

// ---------------------------------------------------------------- c5: bonds

type Bond = 'domestic' | 'foreign' | 'euro' | 'none';
const whichBond = classifyTemplate<Bond>({
  id: 'R11.foreign-bond-or-eurobond',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    domestic: { label: 'Domestic bond', means: 'With a domestic bond the issuer, the market and the currency belong to the same country.' },
    foreign: { label: 'Foreign bond', means: 'A foreign bond is sold by a foreign issuer in the market of one country, in the currency of that country.' },
    euro: { label: 'Eurobond', means: 'A Eurobond is sold outside the country whose currency it is written in.' },
    none: { label: 'No bond at all', means: 'A bond is long-term debt in the form of a security.' },
  },
  ask: 'What is this in the language of the markets?',
  hints: ['Compare three things: the home of the issuer, the place of sale, and the currency.'],
  items: [
    item('An Indian power company sells bonds in US dollars to investors in the United States.', 'foreign', 'euro', 'The issuer is foreign there, and the currency is that of the market.'),
    item('An Indian power company sells bonds in US dollars in London and Singapore.', 'euro', 'foreign', 'The dollar is not the money of either market.'),
    item('A Canadian railway sells bonds in yen to the public in Japan.', 'foreign', 'euro', 'A foreign issuer uses the home market of the yen.'),
    item('A Japanese carmaker sells bonds in yen in Frankfurt.', 'euro', 'domestic', 'The yen is sold outside Japan. It does not matter that the issuer is at home there.'),
    item('A British water company sells bonds in pounds to pension funds in Britain.', 'domestic', 'foreign', 'Issuer, market and currency are of one country.'),
    item('An Indian housing company sells bonds in rupees to investors in London.', 'euro', 'foreign', 'A rupee bond sold outside India. The market calls it a masala bond.'),
    item('A development bank from abroad sells bonds in rupees to investors in India.', 'foreign', 'domestic', 'A foreign issuer uses the rupee market in India.'),
    item('An American retailer sells bonds in US dollars in Luxembourg.', 'euro', 'domestic', 'The place of sale lies outside the United States, so it counts as a Eurobond.'),
    item('An Australian bank sells bonds in pounds to investors in Britain, with British papers.', 'foreign', 'euro', 'It is a foreign issuer in the home market of the pound.'),
    item('A French utility sells bonds in euros to investors in France.', 'domestic', 'euro', 'The euro is the currency of France. A Eurobond has nothing to do with the euro as such.'),
    item('A bank in Zurich takes a deposit in dollars for one month.', 'none', 'euro', 'It is a eurodollar deposit, and no security.'),
    item('Eleven banks lend a mining firm $ 300 million for six years, at a floating rate.', 'none', 'euro', 'It is a syndicated loan. Nothing is sold to investors.'),
    item('A Korean shipbuilder sells bonds in renminbi in Hong Kong.', 'euro', 'foreign', 'The market calls it a dim sum bond. It is sold outside the mainland market of the renminbi.'),
    item('A Korean shipbuilder sells bonds in renminbi in the bond market of mainland China.', 'foreign', 'euro', 'The market calls it a panda bond.'),
  ],
});

const bondNames = matchTemplate({
  id: 'R11.match-names-of-bonds',
  conceptId: 'c5',
  difficulty: 'easy',
  intro: 'Match each name of a bond with what it stands for.',
  heads: ['Name', 'Stands for'],
  pairs: [
    ['Yankee bond', 'US dollars, sold in the United States by a foreign issuer'],
    ['Samurai bond', 'Yen, sold to the public in Japan by a foreign issuer'],
    ['Shibosai bond', 'Yen, placed privately in Japan by a foreign issuer'],
    ['Bulldog bond', 'Pounds sterling, sold in the United Kingdom by a foreign issuer'],
    ['Shogun bond', 'A currency other than the yen, sold in Japan by a foreign issuer'],
    ['Maple bond', 'Canadian dollars, sold in Canada by a foreign issuer'],
    ['Kangaroo bond', 'Australian dollars, sold in Australia by a foreign issuer'],
    ['Panda bond', 'Renminbi, sold in mainland China by a foreign issuer'],
    ['Dim sum bond', 'Renminbi, sold outside mainland China'],
    ['Masala bond', 'Rupees, sold outside India'],
    ['Euroyen bond', 'Yen, sold outside Japan'],
    ['Eurodollar bond', 'US dollars, sold outside the United States'],
  ],
  hints: ['Which names point to a country in which the bond is sold?'],
});

const bondScenes = sceneTemplate({
  id: 'R11.which-bond-suits-the-issuer',
  conceptId: 'c5',
  difficulty: 'complex',
  hints: ['Look at the currency of the issuer’s income, at the place of sale and at the time that the papers take.'],
  scenes: [
    scene('An Indian road company earns rupees only. It wants long money from abroad and no exchange risk. Which bond fits?', 'A masala bond', 'It owes a fixed number of rupees. The investor abroad bears a fall of the rupee, and asks for a higher rate in return.', ['A Yankee bond', 'Overlooked the currency of the income.', 'A debt in dollars grows in rupees when the rupee falls.'], ['A Eurobond in dollars', 'Looked at the easy sale only.', 'It is a debt in dollars too.'], ['A Samurai bond', 'Followed a low rate in yen.', 'The road brings in no yen, so the debt swings with the rate of the yen.']),
    scene('An Indian exporter earns yen from buyers in Japan. It wants to borrow from Japanese savers. Which bond fits?', 'A Samurai bond', 'Its income in yen serves the debt in yen, and the public in Japan is the market that it wants.', ['A Bulldog bond', 'Mixed up the names.', 'That is a bond in pounds sold in Britain.'], ['A masala bond', 'Avoided a risk that is not there.', 'The income is in yen, so a debt in rupees would open a gap.'], ['A Shogun bond in US dollars', 'Took the right place and the wrong currency.', 'It is sold in Japan, but in dollars.']),
    scene('A foreign company needs yen quickly and wants to avoid the long papers of a public issue in Japan. A few insurers there are ready to buy the whole issue. What is this?', 'A Shibosai bond', 'It is placed privately with a few large investors in Japan.', ['A Samurai bond', 'Overlooked that it is not sold to the public.', 'A Samurai bond is offered publicly, with more papers.'], ['A Euroyen bond', 'Moved the place of sale.', 'That would be sold outside Japan.'], ['A Dim sum bond', 'Mixed up two countries.', 'That is a bond in renminbi.']),
    scene('An issuer sells one bond in dollars in New York, London and Tokyo on the same day. How is it called?', 'A global bond', 'It is sold in the home market of its currency and outside at the same time.', ['A Yankee bond', 'Looked at New York only.', 'A Yankee bond is sold in the United States alone.'], ['A Shogun bond', 'Looked at Tokyo only.', 'It is sold in other places as well.'], ['A domestic bond', 'Followed the currency.', 'Two of the three markets lie outside the United States.']),
    scene('A treasurer says: “Our Eurobond must be written in euros, otherwise the name would be wrong.” What is right?', 'Any currency will do, if it is not the home currency of the market', 'The word tells of the place of sale in relation to the currency, and nothing about the euro.', ['The treasurer is right', 'Took the name literally.', 'Most Eurobonds were in dollars long before the euro came.'], ['It must be a currency of the issuer’s own country', 'Mixed up issuer and market.', 'An Indian issuer mostly chooses the dollar.'], ['It must be US dollars, since all are sold in Europe', 'Took the commonest case for the rule.', 'Eurobonds exist in many currencies and are sold in Asia too.']),
    scene('Two offers for the same term: a Yankee bond at 6.0% and a Eurobond in dollars at 6.1%. The Yankee issue needs registration in the United States, which would take four months and cost as much as 0.3% a year. What follows?', 'The Eurobond is cheaper and quicker, although its rate is higher', 'The costs of the papers belong to the price: 6.3% against 6.1%.', ['The Yankee bond is cheaper, as 6.0% is less than 6.1%', 'Compared the rates only.', 'All costs over the term have to be counted.'], ['Both cost the same, as both are in dollars', 'Took one currency for one price.', 'Markets, papers and buyers differ.'], ['The Yankee bond is safer for the issuer, as it has less exchange risk', 'Saw a difference in currency.', 'Both are debts in dollars.']),
    scene('An investor in Germany buys a masala bond at 8%. The rupee then loses 5% against the euro in the year. Who bears this?', 'The investor, as the bond is written in rupees', 'The issuer pays the same rupees as before. They bring fewer euros.', ['The issuer, as it always bears the exchange risk', 'Used the rule for a bond in foreign money.', 'The issuer owes rupees and earns rupees.'], ['Nobody, as a rate of 8% makes up for it', 'Took a high rate for a cover.', 'The rate pays for the risk, but the risk stays.'], ['The Reserve Bank of India, as it keeps the rupee', 'Looked for a guarantor.', 'It promises no rate of exchange.']),
    scene('A company wants money for five years. It believes that interest rates will fall soon, and it can stand it if they rise for a while. Which debt fits its view?', 'A floating rate note', 'Its interest follows the reference rate downward.', ['A straight bond at a fixed rate', 'Fixed the rate at the top.', 'The company would go on paying the high rate.'], ['Commercial paper of three months, once', 'Overlooked the five years.', 'It would have to find new buyers again and again.'], ['A floating rate note with a high floor', 'Overlooked the floor.', 'A floor keeps the interest up when rates fall.']),
  ],
});

// ---------------------------------------------------------------- c6: shares

const SHARES: Fact[] = [
  fact('A company that lists its shares abroad reaches investors who may not or will not buy in its home market.', 'A company that lists its shares abroad gets a loan from the foreign exchange.', 'More buyers can mean a better price and easier trading.'),
  fact('A listing abroad brings a second set of rules on reports and disclosure.', 'A listing abroad frees a company from the disclosure rules of both countries.', 'This costs money and time every year, and it can also raise trust.'),
  fact('Money from shares sold abroad never has to be repaid in foreign currency.', 'Money from shares sold abroad has to be repaid in foreign currency after five years.', 'Shareholders bear the risk of the business. Dividends are paid if there is a profit to share.'),
  fact('A depository receipt lets an investor hold foreign shares in the form of a security of the own market.', 'A depository receipt lets an investor hold foreign shares without any price risk.', 'Price and exchange rate still move its value.'),
  fact('Prices of a receipt and of the shares behind it stay close, because traders buy the cheaper and sell the dearer.', 'Prices of a receipt and of the shares behind it have nothing to do with each other.', 'Costs, taxes and limits on foreign holdings can leave a gap.'),
  fact('An investor abroad who holds shares in rupees bears two risks: the price and the exchange rate.', 'An investor abroad who holds shares in rupees bears the price risk only.', 'A gain of 10% in rupees can melt away when the rupee falls.'),
  fact('Shares abroad can be sold to large investors only, which saves many of the papers of a public offer.', 'Shares abroad can be sold to the general public only.', 'A private placement is quicker and cheaper, but fewer investors take part.'),
  fact('New shares sold abroad thin out the part of the old shareholders.', 'New shares sold abroad leave the part of the old shareholders unchanged.', 'More shares share the same company, wherever the buyers live.'),
  fact('If existing shares are placed abroad, the money goes to the shareholders who sell.', 'If existing shares are placed abroad, the money goes to the company.', 'Only new shares bring money to the company.'),
  fact('Foreign portfolio investors can leave quickly, which can press on share prices and on the currency.', 'Foreign portfolio investors are bound to keep their shares for five years.', 'They sell shares and then the currency, so both can fall together.'),
];
const aboutShares = factTemplate({ id: 'R11.true-of-shares-across-borders', conceptId: 'c6', difficulty: 'medium', about: 'the international equity market', facts: SHARES, hints: ['Who gets the money, who bears the risk, and which rules hold?'] });
const sharesCase = sceneTemplate({
  id: 'R11.what-happens-with-shares-abroad',
  conceptId: 'c6',
  difficulty: 'easy',
  hints: ['A share is a part of the company and no debt. Who holds it, and who gets the money?'],
  scenes: [
    scene('A tea company places new shares with investors in Europe. What must it pay back in euros?', 'Nothing, as shares have no date of repayment', 'Shareholders take part in profit and loss. They get dividends if some are declared.', ['The price of the shares, after five years', 'Treated a share like a bond.', 'Only debts have a date of repayment.'], ['The price of the shares, when the investors ask for it', 'Mixed up the company and the market.', 'An investor who wants money sells the shares to another investor.'], ['The dividends of the last year', 'Mixed up reward and repayment.', 'A dividend is a part of the profit and pays back nothing.']),
    scene('The founders of a company sell a part of their own shares to investors in London. Who gets the money?', 'The founders', 'The shares existed before. They only change hands.', ['The company', 'Took old shares for new ones.', 'Only an issue of new shares brings it money.'], ['The exchange in London', 'Took the market for the seller.', 'It earns a fee at most.'], ['The bank that keeps the shares', 'Took the keeper for the owner.', 'A custodian holds shares for others.']),
    scene('An investor in New York wants shares of an Indian company in dollars, by the rules of the American market. What serves this wish?', 'American depository receipts', 'The receipt stands for shares that a bank keeps in India. It is traded in dollars.', ['Yankee bonds', 'Took a debt for a share.', 'A holder of bonds gets interest and has no part in the company.'], ['Certificates of deposit', 'Went by the word deposit.', 'They are paper of banks in the money market.'], ['A eurocurrency account', 'Looked for dollars only.', 'It holds money and not shares.']),
    scene('An Indian share rises by 10% in rupees. In the same time the rupee loses 10% against the dollar. How does an American holder do, roughly?', 'The holder is a little below the start', '1.10 × 0.90 = 0.99. The currency took the gain away.', ['The holder gains 10%', 'Looked at the price only.', 'The rupees have to be changed into dollars.'], ['The holder gains 20%', 'Added two moves that work against each other.', 'A weaker rupee brings fewer dollars.'], ['The holder loses 20%', 'Counted the gain as a loss.', 'The share itself has risen.']),
    scene('A listed company adds a second listing in Singapore. What does it have to expect every year?', 'More reports, by the rules of both markets', 'Each market keeps its own rules on disclosure.', ['Fewer reports, as one market is enough', 'Hoped that one set of rules replaces the other.', 'Both hold side by side.'], ['Interest payments to the exchange', 'Took a listing for a loan.', 'There are fees, but no interest.'], ['A duty to pay a dividend in Singapore dollars', 'Invented a duty.', 'A dividend is still decided by the company.']),
    scene('A company has 100 million shares and sells 25 million new ones abroad. An old shareholder with 10 million shares buys none. What happens to this part?', 'It falls from 10% to 8%', '10 ÷ 125 = 8%. More shares take part in the same company.', ['It stays at 10%', 'Overlooked the new shares.', 'The number of all shares has grown.'], ['It rises to 12.5%', 'Divided the wrong way.', 'New shares of others cannot raise it.'], ['It falls to nothing, as foreigners come first', 'Invented an order.', 'All ordinary shares rank alike.']),
    scene('A receipt for one share trades at $ 11 in New York. The share itself costs the same as $ 10 in Mumbai, and exchange between the two is free. What will traders do?', 'Buy shares in Mumbai and sell receipts in New York', 'They earn the gap until it is closed.', ['Buy receipts in New York and sell shares in Mumbai', 'Bought dear and sold cheap.', 'This loses the gap.'], ['Wait, as the two prices are not connected', 'Overlooked that both stand for one share.', 'Free exchange ties them together.'], ['Sell both, as the prices differ', 'Took a gap for a warning.', 'The gap itself is the profit.']),
    scene('A firm wants to sell shares abroad fast and with few papers. Which way is made for this?', 'A placement with large institutional investors', 'They can judge for themselves, so the rules ask for less.', ['A public offer to small savers in five countries', 'Chose the longest way.', 'Small savers are protected by full papers in each country.'], ['A listing first and shares a year later', 'Overlooked that it is in a hurry.', 'The listing itself takes months.'], ['A foreign bond', 'Left the field of shares.', 'It brings a debt.']),
    scene('Foreign funds sell Indian shares for ₹ 9,000 crore in a week and take the money home. What do they need for this, and what may follow?', 'Foreign currency, so the rupee may come under pressure', 'They sell rupees for dollars. Many sellers push the price down.', ['Rupees, so the rupee may rise', 'Took the first step only.', 'They get rupees for the shares and then sell them.'], ['The consent of each company, so nothing follows', 'Invented a consent.', 'Shares are sold on the exchange.'], ['A loan from the central bank, so interest rates fall', 'Looked for a lender.', 'They sell what they own.']),
    scene('Why might a company accept the cost of a listing abroad, although it needs no money now?', 'It becomes known there and widens the circle of its investors', 'More interest in the share can make later issues easier and cheaper.', ['It no longer has to report at home', 'Hoped to get rid of rules.', 'Those of the home market stay.'], ['It is paid by the exchange for each year of listing', 'Turned the fee round.', 'The company pays the exchange.'], ['It gets rid of the risk of its business', 'Took a listing for an insurance.', 'The business stays what it is.']),
    scene('Who bears the exchange risk when an Indian company sells new shares to foreigners for rupees?', 'The foreign shareholders', 'They hold a claim in rupees and count in their own currency.', ['The company, on the full price of the issue', 'Treated the money as a debt in foreign currency.', 'It owes the shareholders no fixed sum in any currency.'], ['The stock exchange', 'Took the market for a party.', 'It only brings buyers and sellers together.'], ['Nobody, as shares have no currency', 'Overlooked price and dividend.', 'Both are in rupees.']),
    scene('A foreign shareholder of an Indian company gets a dividend. Where does it stand in India’s balance of payments?', 'In the current account, as income', 'It is the reward for capital, like interest.', ['On the capital side, as it belongs to shares', 'Mixed up the investment and its fruit.', 'Buying the share stands there, and the dividend does not.'], ['In trade in goods', 'Overlooked that nothing is shipped.', 'Goods are things.'], ['Nowhere, as it is a private matter', 'Took the account for one of the state.', 'It covers all payments of residents with foreigners.']),
  ],
});

// ---------------------------------------------------------------- c7 and c8: balance of payments

type Line = 'goods' | 'services' | 'primary' | 'secondary' | 'capital';
const whichLine = classifyTemplate<Line>({
  id: 'R11.where-does-it-stand-in-the-balance-of-payments',
  conceptId: 'c7',
  difficulty: 'easy',
  conventions: ['Direct investment, portfolio investment, loans and deposits stand together in the capital and financial account.'],
  cats: {
    goods: { label: 'Current account: goods', means: 'Goods are things that cross the border.' },
    services: { label: 'Current account: services', means: 'Services are work and use for foreigners: software, travel, freight, insurance.' },
    primary: { label: 'Current account: primary income', means: 'Primary income is the reward for capital and work: interest, dividends, wages.' },
    secondary: { label: 'Current account: secondary income', means: 'Secondary income is money given without a return, such as gifts and money sent home by workers.' },
    capital: { label: 'Capital and financial account', means: 'This account shows changes in claims and debts: investment, loans, deposits.' },
  },
  ask: 'Where does this stand in India’s balance of payments?',
  hints: ['Is something sold, earned, given, or does a claim or debt change?'],
  items: [
    item('An Indian mill exports cotton yarn to Bangladesh.', 'goods', 'services', 'Yarn is a thing that crosses the border.'),
    item('A firm in Hyderabad runs the pay office of a German company by computer.', 'services', 'goods', 'Work is sold to a foreigner.'),
    item('A tourist from France pays for a houseboat in Kerala.', 'services', 'secondary', 'Travel is a service, even though the buyer comes to India for it.'),
    item('A nurse in Kuwait, who has lived there for ten years, sends money to the parents in Kochi.', 'secondary', 'primary', 'The money is sent without a return. The nurse lives abroad, so it is no wage from abroad.'),
    item('An Indian company pays interest on a dollar loan to a bank in London.', 'primary', 'capital', 'Interest is the reward for capital. The loan itself stands elsewhere.'),
    item('An Indian company repays a dollar loan to a bank in London.', 'capital', 'primary', 'A debt becomes smaller. Only the interest is income.'),
    item('A Korean firm builds a factory in Tamil Nadu and pays in the capital.', 'capital', 'goods', 'It is direct investment, a claim of a foreigner on India.'),
    item('A subsidiary in India sends its yearly dividend to its parent in Japan.', 'primary', 'capital', 'A dividend is the reward for capital that came in earlier.'),
    item('A foreign fund buys Government bonds in Mumbai.', 'capital', 'primary', 'It is portfolio investment. The coupons will be income later.'),
    item('An Indian importer pays a Greek shipping line for freight.', 'services', 'goods', 'Transport is a service. The goods are shown apart.'),
    item('India sends medicines as a gift to a country after an earthquake, and the entry that balances the export is wanted.', 'secondary', 'goods', 'The goods stand under exports. The gift itself, given without a return, is the other side.'),
    item('An Indian refinery imports crude oil.', 'goods', 'services', 'Oil is a thing that crosses the border.'),
    item('A person in Dubai opens a rupee deposit with an Indian bank.', 'capital', 'secondary', 'The deposit is a debt of the Indian bank to a person abroad, and no gift.'),
  ],
});

const PAYMENTS: Fact[] = [
  fact('The balance of payments records what residents of a country and the rest of the world do with each other in a period.', 'The balance of payments records what a country owns and owes abroad on one day.', 'It is about flows in a period. What is owned and owed on one day is shown by the international investment position.'),
  fact('Money sent home by workers who live abroad belongs to the current account.', 'Money sent home by workers who live abroad belongs to the capital account.', 'It is secondary income. Nobody has to pay it back.'),
  fact('With every entry on both sides, the balance of payments as a whole adds up to zero.', 'The balance of payments as a whole can end with a surplus or a deficit after all entries.', 'Only parts of it can be out of balance. The change of reserves and the errors close the rest.'),
  fact('A deficit in the current account has to be paid for by money from abroad or out of the reserves.', 'A deficit in the current account can be left open until the next year.', 'What a country buys beyond its income is paid by selling assets, by new debts or by reserves.'),
  fact('Interest on a foreign loan belongs to the current account, the loan itself to the capital side.', 'Interest on a foreign loan and the loan itself both belong to the current account.', 'The loan changes debts. The interest is income of the lender.'),
  fact('A surplus of all accounts before the reserves makes the reserves rise.', 'A surplus of all accounts before the reserves makes the reserves fall.', 'More foreign money comes in than goes out, and the central bank buys it.'),
  fact('In the balance of payments a rise of reserves carries a minus sign in the usual Indian table.', 'In the balance of payments a rise of reserves carries a plus sign in the usual Indian table.', 'Foreign exchange is bought as a thing from abroad is bought, so it counts as an outflow.'),
  fact('The balance of trade is only a part of the current account.', 'The balance of trade and the current account are the same.', 'Services, income and transfers come on top. India sells more services than it buys.'),
  fact('Errors and omissions stand for entries that were missed or valued differently.', 'Errors and omissions stand for goods that were lost on the way.', 'Two sides of a deal are reported by different people, so a gap remains.'),
  fact('A change in the price of gold alters the worth of the reserves but is no transaction in the balance of payments.', 'A change in the price of gold is entered in the current account.', 'The balance of payments shows deals. Gains and losses of value are shown apart.'),
  fact('Foreign direct investment into India stands on the capital side as an inflow.', 'Foreign direct investment into India stands in the current account as an export.', 'It creates a lasting claim of a foreigner. The profits on it will be income later.'),
];
const tfPayments = tfTemplate({ id: 'R11.tf-balance-of-payments', conceptId: 'c7', difficulty: 'medium', facts: PAYMENTS, hints: ['Is it a flow or a stock, income or a debt?'] });

const readPayments = sceneTemplate({
  id: 'R11.reading-the-balance-of-payments',
  conceptId: 'c8',
  difficulty: 'complex',
  hints: ['Follow the foreign money: where does it come from, and where does it stay?'],
  scenes: [
    scene('A country has a deficit of $ 30 billion in the current account and draws $ 45 billion of capital. Errors are nil. A minister says: “We live beyond our means, so our reserves are shrinking.” What is right?', 'The reserves grow by $ 15 billion, paid for by capital from abroad', 'The first half of the sentence can be defended. The second is wrong, since more capital came in than was needed.', ['The reserves shrink by $ 30 billion', 'Overlooked the capital.', 'The deficit is paid by the money that came in.'], ['The reserves shrink by $ 15 billion', 'Turned the sign round.', 'What comes in beyond the need is added to the reserves.'], ['The reserves do not change, as the accounts add to zero', 'Took the end of the sum for its middle.', 'They add to zero because the change of reserves is counted.']),
    scene('Two countries each have a current account deficit of 3% of their national product. A finances it by foreign factories, B by foreign deposits for three months. Which is in greater danger, if trust fades?', 'B, as deposits can leave within weeks', 'Factories cannot be carried away. Short money has to be renewed again and again.', ['A, as the factories belong to foreigners', 'Took ownership for danger.', 'The owners send home profits, but they cannot leave overnight.'], ['Both alike, as the deficit is the same', 'Looked at the size only.', 'What matters is how the gap is paid for.'], ['Neither, as a deficit is always paid for', 'Mistook an identity for safety.', 'It is always paid for in the books. In a crisis the reserves pay.']),
    scene('A country’s deficit in goods grows by $ 20 billion because its firms import machines. Its income from services is unchanged. Is this bad news?', 'Not in itself: the machines may earn the money later', 'A deficit that pays for productive capacity is different from one that pays for consumption.', ['Yes, as a deficit always shows a weak economy', 'Gave one figure one meaning.', 'Growing countries often import capital goods and capital.'], ['Yes, as the reserves fall by $ 20 billion at once', 'Skipped the financing.', 'The machines may be paid by loans or investment.'], ['No, as machines are not counted as goods', 'Moved the machines to the capital account.', 'They are goods. Only their financing stands on the capital side.']),
    scene('The central bank sells $ 12 billion out of its reserves to steady the currency. In the same year the gold and bonds that it still holds gain $ 5 billion in price. Which change belongs to the balance of payments?', 'A fall of $ 12 billion', 'Only transactions count. The gain in price raises the stock of reserves but is shown apart.', ['A fall of $ 7 billion', 'Counted the gain in price as a transaction.', 'The stock falls by $ 7 billion, but the balance of payments shows only deals.'], ['A rise of $ 5 billion', 'Took the gain and forgot the sale.', 'The sale is the transaction.'], ['No change at all, as reserves stand outside', 'Left reserves out.', 'Their change closes the account.']),
    scene('Money sent home from the Gulf falls by a third. Everything else stays as it was. What happens to the current account and, with unchanged capital, to the reserves?', 'Both get worse by the same amount', 'The money is secondary income in the current account. With no other inflow the reserves pay the gap.', ['Only the capital account gets worse', 'Took gifts for capital.', 'Nobody has a claim because of this money.'], ['The current account gets worse, the reserves rise', 'Lost the thread.', 'Less foreign money comes in, so fewer reserves remain.'], ['Nothing, as private money is not recorded', 'Thought of the state only.', 'All deals between residents and foreigners count.']),
    scene('Errors and omissions of a country have been large and negative for five years. What might stand behind them?', 'Money that leaves the country without being reported', 'If more goes out than the books can explain, unreported outflows are one likely reason. Late or wrong reports are others.', ['A mistake in adding up, since the sum is known to be zero', 'Took a gap in the data for a gap in arithmetic.', 'The entries come from many sources, and some deals reach none of them.'], ['Income from tourists that was counted twice', 'Chose an error that cannot last.', 'It would be found in one year, and it need not be negative.'], ['A surplus in the current account', 'Mixed up two lines.', 'The two have no fixed relation.']),
    scene('A country wants a surplus in its current account and, at the same time, more foreign investment than it invests abroad, with steady reserves. What does the balance of payments say to this?', 'All three together are impossible', 'A surplus in the current account means that the country gives capital to the world. With steady reserves its net investment abroad must be positive.', ['It is possible, if exports grow fast enough', 'Looked at one account only.', 'More exports make the surplus larger, and with it the outflow of capital.'], ['It is possible, if the currency is strong', 'Brought in the price.', 'The sum holds at every exchange rate.'], ['It is impossible only for small countries', 'Took an identity for a question of power.', 'It holds for every country.']),
    scene('The reserves of a country rose by $ 25 billion. Its current account was balanced, and foreign funds bought $ 25 billion of its shares and short bonds. A paper writes: “Our exporters have earned these reserves.” What is right?', 'They are borrowed trust: the funds can sell and leave again', 'The rise came from portfolio money and not from trade. If the funds go, the reserves are needed.', ['The paper is right, as reserves come only from exports', 'Knew one source only.', 'Every net inflow can end in the reserves.'], ['The reserves belong to the foreign funds', 'Mixed up the owner.', 'They belong to the central bank, but claims of foreigners stand against them.'], ['The balance of payments has a deficit of $ 25 billion', 'Turned the sign round.', 'Before the reserves there is a surplus of $ 25 billion.']),
  ],
});

export const wordTemplates: Template[] = [
  aboutFund, whichArm, groupStatements, whichHouse, tfOthers, whomToAsk, whichMarket, marketStatements, whichBond, bondNames, bondScenes, aboutShares, sharesCase, whichLine, tfPayments, readPayments,
].map((t) => twoMarks(t as Template));
