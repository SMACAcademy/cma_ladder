/** R22 Digital assets, regulation and governance: the topic pack. Tax and law as in force in December 2026. The lesson explains and never recommends an asset. Left out: names of coins' issuers, prices, bills, and reports of committees, as these are not law. */
import { assetIncome, deducted, fallToSale, flatTax, leftPerToken } from '@/engine/markets/digitalAssets';
import { formatRupees as r } from '@/engine/math/money';
import { toDecimals } from '@/engine/math/round';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { chainDrawing } from './R22.drawing';
import { RECORD_YEARS, VDA } from './R22.rules';

const T = 'R22';

const concepts: Concept[] = [
  { id: 'c1', title: 'Blockchain in plain words', oneLiner: 'One record, many copies, and pages that are tied together.', links: ['c2'] },
  { id: 'c2', title: 'Smart contracts and tokens at work', oneLiner: 'A rule that carries itself out, and a right that can be passed on.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'Kinds of digital assets', oneLiner: 'Ask who owes something on it: nobody, a firm, or a central bank.', links: ['c4', 'c6'] },
  { id: 'c4', title: 'Stablecoins and their reserve', oneLiner: 'A promise of a fixed worth is as good as what stands behind it.', links: ['c3', 'c8'] },
  { id: 'c5', title: 'Decentralised finance', oneLiner: 'Programs do the work of banks, with a pledge in place of trust.', links: ['c2', 'c8'] },
  { id: 'c6', title: 'Tax on virtual digital assets', oneLiner: 'One flat rate on each gain, one cost to deduct, no loss to set off.', links: ['c7'] },
  { id: 'c7', title: 'The law in India', oneLiner: 'Not money, not forbidden, but taxed and watched.', links: ['c6', 'c8'] },
  { id: 'c8', title: 'Risks, governance and other countries', oneLiner: 'Who keeps the coins, who decides, and who answers for a loss?', links: ['c4', 'c7'] },
];

// ---------------------------------------------------------------- the worked example

/** Coin A: gain of ₹ 1,20,000. Coin B: loss of ₹ 50,000. Fees of ₹ 6,000. */
export const DEALS = [{ cost: 2_00_000, sale: 3_20_000 }, { cost: 1_50_000, sale: 1_00_000 }] as const;
export const INCOME = assetIncome(DEALS);
export const TAX = flatTax(INCOME, VDA.ratePct, VDA.cessPct);
export const TDS = DEALS.reduce((s, d) => s + deducted(d.sale, VDA.tdsPct, VDA.limit), 0);
const FEES = 6_000;
const REAL = 1_20_000 - 50_000 - FEES;
export const FALL = fallToSale(5_00_000, 2_00_000, 150);
export const REST = leftPerToken({ cash: 20, bonds: 80, bondPct: 90, issued: 100, redeemed: 60 });

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A clerk types 900 kg in place of 90 kg into a blockchain. What does the technique do about it?',
    hints: ['Does the network know the sack?'],
    working: 'The network checks the form of an entry and its place in the chain, and not the goods.',
    explanation: 'Nothing. It keeps the wrong figure for good. A correction has to be added as a new entry.',
    choices: [
      ['It finds the mistake, as all computers compare', 'Took equal copies for a true content.', 'All copies show the same wrong figure.', 'key'],
      ['It deletes the entry after a day', 'Expected entries to be deleted.', 'Nothing is deleted.'],
      ['It asks the central bank', 'Looked for a keeper.', 'There is none on such a network.'],
      'It keeps the wrong figure like a true one',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Leela gains ₹ 80,000 on one coin and loses ₹ 80,000 on another in the same year. How much tax is due?',
    conventions: ['Go by the rules in force in December 2026. The tax is 30%, with a cess of 4% on the tax. There is no surcharge.'],
    hints: ['May the loss be set off?'],
    working: '80,000 × 30% × 1.04 = ₹ 24,960. The loss counts as nothing.',
    explanation: '₹ 24,960, although nothing was earned in all. This is the harshest point of the rule.',
    choices: [
      ['Nothing, as gain and loss cancel out', 'Set the loss off.', 'The law does not allow it for these assets.', 'key'],
      '₹ 24,960',
      ['₹ 24,000', 'Left out the cess.', '4% of the tax is added.'],
      ['₹ 12,480', 'Set off half of the loss.', 'No part of it may be set off.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A blockchain** is a record of which many computers keep the same copy. This is called a **distributed ledger**. New entries are collected in a block. Each block carries a **fingerprint** of the one before, so nobody can change an old entry unnoticed.',
      '',
      '**How strangers agree (consensus)**',
      '- **Proof of work:** computers compete with a costly puzzle. The winner adds the block and gets new coins. This is **mining**. It uses much power.',
      '- **Proof of stake:** those who pledge coins confirm the blocks, and cheats lose the pledge. It uses far less.',
      '',
      '**Three kinds of network:** **public** (open to all), **consortium** (some known firms share the control), **private** (one owner decides). If everybody trusts one keeper, an ordinary database is faster and cheaper.',
      '',
      '**What it cannot do:** test whether an entry was true when it was made.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: chainDrawing,
    alt: 'Three blocks in a row. Block 2 carries the fingerprint 7F2 of block 1, and block 3 the fingerprint C41 of block 2. If an entry in block 1 is changed, its fingerprint changes and the later blocks no longer fit.',
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**A smart contract** is a program on a blockchain that carries out its rule by itself: “If the ship has arrived, pay.” It learns of the ship through an **oracle**, a source of data from outside. If this is wrong, the payment is wrong.',
      '**Tokenisation** puts a right in an asset, such as a bond or a part of a rent, on a ledger as units that change hands easily. The token is worth the right that law and contract give, and no more.',
      '**Uses in finance:** papers of foreign trade that all parties see at once, security and money that change hands at the same moment, coupons paid by program.',
      '',
      '**Kinds of digital assets**',
      '- **Crypto coin without backing:** nobody owes anything on it. The first, Bitcoin, began in 2009. The market alone makes the price.',
      '- **Stablecoin:** meant to keep the worth of a currency or a good.',
      '- **Non-fungible token (NFT):** unique, for example for one picture.',
      '- **Tokenised security:** a bond or share in a new form.',
      '- **Digital rupee:** money of the Reserve Bank, and no crypto asset at all.',
      '',
      '**Four kinds of stablecoin:** backed by money and short government paper, by a commodity, by other crypto coins worth more than the units, or held only by an **algorithm**. The last kind has no real reserve and is the weakest.',
      '',
      '**Decentralised finance (DeFi)** means lending, exchange and interest by smart contracts, without a bank.',
      `- **A loan:** the borrower locks up coins worth more than the loan. Coins worth ${r(5_00_000)}, loan ${r(2_00_000)}, sale at 150% of the loan: the program sells at ${r(3_00_000)}, after a fall of **${toDecimals(FALL, 0)}%**.`,
      '- **A liquidity pool:** users put in coins, others exchange against this stock and pay a fee.',
      '- **Dangers:** mistakes in the program, false data, forced sales that push prices down, no insurance, and often a few holders who decide.',
      '',
      `**A run on a stablecoin.** 100 million units of $ 1. Reserve: $ 20 million in cash and bonds of $ 80 million. Holders of 60 million want their money, and the bonds bring only 90%. The reserve is 20 + 72 = $ 92 million, less 60 = $ 32 million for 40 million units, or **${toDecimals(REST, 0)} cents** each. Who comes first gets all. So a reserve has to be safe and quick to sell.`,
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: tax on two coins',
    md: [
      `Mohan sells coin A for ${r(DEALS[0].sale)} (cost ${r(DEALS[0].cost)}) and coin B for ${r(DEALS[1].sale)} (cost ${r(DEALS[1].cost)}). The exchange takes ${r(FEES)} in fees for selling and deducts ${VDA.tdsPct}% tax at source. The tax is ${VDA.ratePct}%, with a cess of ${VDA.cessPct}%.`,
      '',
      `1. **Income:** ${r(INCOME)} from coin A. The loss of ${r(50_000)} and the fees count as nothing.`,
      `2. **Tax:** 1,20,000 × 30% × 1.04 = **${r(TAX)}**`,
      `3. **Deducted at source:** (3,20,000 + 1,00,000) × 1% = **${r(TDS)}**`,
      `4. **Still to pay:** 37,440 − 4,200 = **${r(TAX - TDS)}**`,
      `5. **Really left:** 1,20,000 − 50,000 − 6,000 − 37,440 = **${r(REAL - TAX)}**`,
      '',
      `The tax takes ${toDecimals((TAX / REAL) * 100, 1)}% of the real profit of ${r(REAL)}, and not 31.2%.`,
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**The tax rules.** The Income-tax Act, 2025, in force since 1 April 2026, speaks of **virtual digital assets**: crypto assets, non-fungible tokens and the like. Currency is left out, and so is the digital rupee.',
      `- **Section 194:** gains from a transfer are taxed at ${VDA.ratePct}%, plus surcharge, if any, and cess. Only the cost of acquisition is deducted. No loss is set off or carried forward. Coin for coin is a transfer too.`,
      `- **Section 393:** who pays a resident for such an asset deducts ${VDA.tdsPct}% of the price. Nothing is deducted up to ${r(VDA.smallLimit)} in the tax year if a person without a business, or with a small one, pays, and up to ${r(VDA.limit)} for others.`,
      '- **Section 509:** service providers report the deals of certain users once a year. Many States exchange such reports by a common standard.',
      '',
      '**The other law**',
      '- Crypto assets are **no legal tender**, and no law forbids holding them. In 2020 the Supreme Court set aside a circular that had barred banks from serving crypto dealers.',
      `- Since **7 March 2023** firms that exchange, transfer or keep such assets for others fall under the **Prevention of Money-laundering Act**. They register with the Financial Intelligence Unit, know their customers, report suspicious deals and keep records for at least ${RECORD_YEARS} years. This holds for foreign platforms with users in India as well.`,
      '- India has **no general law** so far that licenses the exchanges or protects their customers. A registration is no guarantee.',
      '- The **Reserve Bank** sees dangers for money, for the control of foreign exchange and for financial stability, and prefers the digital rupee.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Other countries in one line each.** The **European Union** has one law for issuers and service providers, and since 1 July 2026 nobody may serve its customers without a licence. The **United States** passed an Act on payment stablecoins in 2025: a full reserve, and no interest from the issuer. **China** forbids dealings.',
      '',
      '**Risks for holders:** wild prices, a lost **private key** that nobody can replace, an exchange that fails or cheats, price manipulation, frauds with great promises, mistakes in programs, and a change in the law.',
      '**Questions of governance:** Who controls the keys? Who can change the program? Who holds most of the votes? Is the reserve audited? For an auditor, the ledger and a proof of control over the key are evidence, and a picture of a screen is not.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why tax something that is no money?** Income is taxed whatever its source. A tax is no approval.',
      '',
      '**Why 1% of the price, even on a loss?** The sum is small, but it leaves a trace of each deal. What is too much comes back with the return.',
      '',
      '**Why do States work together?** Coins cross borders in minutes. If one State is strict and its neighbour is not, the business moves.',
      '',
      '**Why is a price that rose no reason to expect more?** A coin without backing has no earnings from which a worth could be worked out. Its price rests on what others will pay tomorrow.',
      '',
      '**A warning.** Crypto assets are very risky. A price can halve within weeks, coins can be stolen or lost, and no office makes good the loss. Whoever holds them can lose all the money put in.',
      '',
      'The lesson explains rules and techniques. It gives no advice to buy or to sell.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Blockchain', 'A record with many equal copies, in blocks that are tied together by fingerprints.', 'Block 3 carries the fingerprint of block 2.', 'Thinking that it makes entries true.'),
  card('c1', 'Proof of work and proof of stake', 'Work: a costly puzzle, much power. Stake: a pledge of coins, little power.', 'Mining is proof of work.', 'Calling both mining.'),
  card('c1', 'Public, consortium, private', 'Open to all; run by some known firms; run by one.', 'Nine banks with one trade ledger: consortium.', 'Taking a private one where a database would do.'),
  card('c2', 'Smart contract', 'A program on a blockchain that carries out its rule by itself.', 'Goods delivered: payment goes out.', 'Expecting it to know what the parties meant.'),
  card('c2', 'Oracle', 'The source that brings data from outside to a smart contract.', 'Rain reported by a weather station.', 'Forgetting that a false report leads to a false payment.'),
  card('c2', 'Tokenisation', 'Putting a right in an asset on a ledger as units that can be passed on.', 'One part in 50,000 of a net rent.', 'Taking the token for the asset itself.'),
  card('c3', 'Who owes something on it?', 'Crypto coin: nobody. Stablecoin: its issuer. Digital rupee: the Reserve Bank.', 'If the issuer fails, the stablecoin falls.', 'Calling the digital rupee a crypto asset.'),
  card('c3', 'Non-fungible token', 'A unique token that no other can replace.', 'Seat 14 at one concert.', 'Thinking that it gives all rights in the picture.'),
  card('c4', 'Four kinds of stablecoin', 'Backed by money, by a commodity, by crypto coins, or held by an algorithm only.', '$ 180 of coins locked up for $ 100 of units.', 'Trusting the name “stable”.'),
  card('c4', 'What is left after a run', '(Reserve when sold − paid out) ÷ units left', '(92 − 60) ÷ 40 = 80 cents', 'Spreading the loss over all units.'),
  card('c5', 'Loan in decentralised finance', 'Coins worth more than the loan are locked up. Below a line the program sells them.', 'Coins 5 lakh, loan 2 lakh, line 150%: sale after a fall of 40%.', 'Taking the loan itself for the line.'),
  card('c5', 'Liquidity pool', 'A stock of coins put in by users. Others exchange against it and pay a fee.', 'Two coins in one pool.', 'Taking it for a safe deposit.'),
  card('c6', 'Tax on a virtual digital asset', '30% of (price − cost), plus cess. No other cost, no set-off, nothing carried forward.', '1,20,000 × 31.2% = ₹ 37,440', 'Deducting fees or a loss on another coin.'),
  card('c6', 'Tax deducted at source on coins', '1% of the price. Free up to ₹ 50,000 for persons without a business, ₹ 10,000 for others.', 'Company pays ₹ 40,000: ₹ 400.', 'Taking 1% of the gain.'),
  card('c6', 'Coin for coin', 'An exchange is a transfer. The worth received less the cost is taxed.', 'Cost 1,00,000, worth 1,60,000: ₹ 60,000 taxed.', 'Waiting for rupees.'),
  card('c7', 'Four words to keep apart', 'Legal tender: no. Forbidden: no. Taxed: yes. Protected: no.', 'A shop may refuse coins.', 'Reading the tax as an approval.'),
  card('c7', 'Duties of crypto service providers', 'Register with the Financial Intelligence Unit, know the customers, report suspicious deals, keep records.', 'Since 7 March 2023, for foreign platforms as well.', 'Taking the registration for a guarantee.'),
  card('c7', 'Why does the Reserve Bank worry?', 'Less control over money and foreign exchange, and runs that spread.', 'Imports paid in dollar stablecoins.', 'Thinking that it only defends the banks.'),
  card('c8', 'Private key', 'The secret number that moves the coins. Lost key, lost coins.', 'A holder dies, and nobody knows the key.', 'Expecting an office to replace it.'),
  card('c8', 'Evidence that a firm holds coins', 'The ledger, and proof of control over the key.', 'A signed message from the address.', 'Trusting a picture of a screen.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A stablecoin has a reserve worth just as much as all units, half of it in long bonds. Its issuer says: “We are fully covered, so nobody needs to run.” What is the weak point?',
    hints: ['What happens to long bonds when they must be sold in one day?'],
    working: 'Reserve at book value = units. Reserve when sold in haste < units. Those who come first are paid in full.',
    explanation: 'Cover on paper is not money at once. If the bonds bring less in a hurried sale, the last holders lose, and each of them knows it.',
    choices: [
      ['None, as reserve and units are equal', 'Looked at the book value only.', 'In a run the price of a hurried sale counts.', 'key'],
      ['The reserve should consist of its own units', 'Took a promise for its own cover.', 'They lose their worth just when they are needed.'],
      'The bonds may bring less when they are sold in haste',
      ['Long bonds pay no interest', 'Named a wrong fact.', 'They do. The trouble is their price in a quick sale.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'An advertisement says: “Registered with the Financial Intelligence Unit. Your money is safe with us.” What is wrong with it?',
    conventions: ['Go by the rules in force in December 2026.'],
    hints: ['What is the registration for?'],
    working: 'The registration makes the firm check customers and report suspicious deals. It does not check reserves or replace losses.',
    explanation: 'The two sentences do not belong together. The registration serves the fight against money laundering and says nothing on the safety of the money.',
    choices: [
      'The registration does not protect customers from losses',
      ['Crypto firms cannot register at all', 'Turned the rule round.', 'They must register.', 'key'],
      ['The registration is a secret', 'Invented a rule.', 'It may be named, but not as a guarantee.'],
      ['Only the Reserve Bank registers such firms', 'Took the wrong office.', 'For money laundering it is the Financial Intelligence Unit.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'Which question separates a crypto coin, a stablecoin and the digital rupee best?',
    hints: ['Think of the balance sheet of the other side.'],
    working: 'Coin without backing: nobody. Stablecoin: a private firm. Digital rupee: the Reserve Bank.',
    explanation: 'Who owes the money. All three can run on similar techniques, but a claim is as good as its debtor.',
    choices: [
      ['On which kind of phone does it run?', 'Looked at the device.', 'All three run on the same phone.', 'key'],
      ['How fast is a payment?', 'Looked at the speed.', 'All three can be quick.'],
      ['How many people use it?', 'Looked at the spread.', 'Many users make no debtor.'],
      'Who owes something to the holder?',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A coin was bought for ₹ 2,00,000 and is exchanged for another worth ₹ 5,00,000. A month later the second coin is sold for ₹ 3,00,000. What is taxed?',
    conventions: ['Go by the rules in force in December 2026.'],
    hints: ['Two transfers, each looked at alone.'],
    working: 'First transfer: 5,00,000 − 2,00,000 = gain of ₹ 3,00,000. Second: 3,00,000 − 5,00,000 = loss of ₹ 2,00,000, which may not be set off.',
    explanation: '₹ 3,00,000, although only ₹ 1,00,000 was earned from first to last. The exchange closed the first deal.',
    choices: [
      ['₹ 1,00,000', 'Took both deals for one.', 'The exchange is a transfer of its own.', 'key'],
      ['Nothing, as the second coin fell', 'Looked at the last deal only.', 'The first one brought a gain.'],
      '₹ 3,00,000',
      ['₹ 5,00,000', 'Left out the cost of the first coin.', 'It is deducted.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A company keeps coins received from a customer. Only one employee knows the private key. What should the internal auditor recommend first?',
    hints: ['What if this person leaves, dies or steals?'],
    working: 'One key with one person = one point of failure and of temptation.',
    explanation: 'Several persons should have to act together, with a safe copy of the key. It is the old rule of four eyes in a new field.',
    choices: [
      ['Tell the key to all employees', 'Solved the loss and opened the door to theft.', 'Whoever knows the key can take the coins.', 'key'],
      'Control by several persons, and a safe copy',
      ['Write the key into the annual report', 'Made the secret public.', 'Every reader could move the coins.'],
      ['Nothing, as the ledger cannot be forged', 'Trusted the ledger.', 'It cannot tell a rightful transfer from a theft with the right key.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: ledgers, tokens, tax and law'),
  cardsLevel(T, 2, 'Cards: words, rules and dangers'),
  questionLevel(T, 3, 'recognition', 'What is this?', 10, 0.8, { templateIds: ['R22.true-of-the-blockchain', 'R22.match-words-of-digital-assets', 'R22.which-digital-asset-is-this', 'R22.true-of-the-law-in-india', 'R22.which-danger-of-digital-assets-is-this'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 4, 'practice', 'First sums: tax, deduction, tokens', 9, 0.7, { templateIds: ['R22.tax-on-one-sale', 'R22.tax-deducted-by-four-buyers', 'R22.income-of-tokens-on-a-building'] }),
  questionLevel(T, 5, 'guided', 'Losses, balance and forced sales', 8, 0.7, { templateIds: ['R22.tax-with-a-loss-beside-a-gain', 'R22.tax-still-to-be-paid', 'R22.fall-that-triggers-the-sale-of-the-coins'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Ledgers, contracts and stablecoins', 10, 0.7, { templateIds: ['R22.which-kind-of-ledger-fits', 'R22.three-statements-on-smart-contracts-and-tokens', 'R22.what-stands-behind-this-stablecoin', 'R22.true-of-decentralised-finance'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 7, 'medium', 'Tax and law', 10, 0.7, { templateIds: ['R22.three-statements-on-the-tax-on-digital-assets', 'R22.which-law-or-office-is-concerned', 'R22.tf-the-law-in-india', 'R22.tax-still-to-be-paid'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'Distributed ledger', definition: 'A record of which many computers in a network keep the same copy.' },
  { term: 'Consensus mechanism', definition: 'The rule by which a network agrees on the next block, such as proof of work or proof of stake.' },
  { term: 'Mining', definition: 'The work of computers that confirm blocks by solving a puzzle and are paid in new coins and fees.' },
  { term: 'Crypto asset', definition: 'A digital unit secured by cryptography and recorded on a ledger, such as a coin or a token.' },
  { term: 'Stablecoin', definition: 'A crypto asset that is meant to keep the worth of a currency, a good or another asset.' },
  { term: 'Non-fungible token (NFT)', definition: 'A unique token that stands for one thing and cannot be replaced by another token.' },
  { term: 'Tokenisation', definition: 'The step by which a right in an asset is put on a ledger as units that can be passed on.' },
  { term: 'Oracle', definition: 'A source that brings data from outside to a smart contract.' },
  { term: 'Decentralised finance (DeFi)', definition: 'Lending, exchange and other services by smart contracts on a blockchain, without a bank in between.' },
  { term: 'Liquidity pool', definition: 'A stock of coins put in by users, against which others can exchange for a fee.' },
  { term: 'Private key', definition: 'The secret number with which coins on a blockchain are moved.' },
  { term: 'Virtual digital asset', definition: 'The word of the Income-tax Act for crypto assets, non-fungible tokens and the like. Currency is left out.' },
  { term: 'Service provider for virtual digital assets', definition: 'A firm that exchanges, transfers or keeps such assets for others, or helps to sell new ones.' },
  { term: 'Financial Intelligence Unit', definition: 'The office of the Government of India that receives and studies reports on suspicious deals.' },
  { term: 'Legal tender', definition: 'Money that a creditor has to accept for a debt.' },
  { term: 'Initial coin offering', definition: 'The sale of new tokens to the public to raise money for a project.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M17',
    unitTitle: 'Digital finance',
    title: 'Digital assets, regulation and governance',
    summary:
      'Blockchain and smart contracts in plain words, crypto coins, stablecoins and tokens, decentralised finance, the Indian tax on virtual digital assets with sums, the duties against money laundering, the stand of the Reserve Bank, a look at other countries, and the questions of control and safety that a cost accountant should ask.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
