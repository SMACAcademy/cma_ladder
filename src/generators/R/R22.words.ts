/** R22 word templates: blockchain, smart contracts, kinds of digital assets, stablecoins, decentralised finance, tax and law in India, risks and governance. Rules as in force in December 2026. Nothing here recommends or prices an asset. */
import type { Template } from '../api';
import { classifyTemplate, dated, fact, factTemplate, item, matchTemplate, scene, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact } from './R21.shared';

// ---------------------------------------------------------------- c1: blockchain

const CHAIN: Fact[] = [
  fact('Each block carries a fingerprint of the block before it.', 'Each block stands alone and knows nothing of the others.', 'Whoever changes an old block breaks the fingerprints of all later ones.'),
  fact('Many computers of the network hold a copy of the same record.', 'The record lies on the computer of one bank only.', 'So no single failure and no single owner can destroy or change it.'),
  fact('A new block is added when the network agrees by a fixed rule.', 'A new block is added when the central bank approves it.', 'This rule is called the consensus mechanism.'),
  fact('With proof of work, computers compete by solving a costly puzzle.', 'With proof of work, members vote by raising hands.', 'The cost of the puzzle makes cheating dear, and it uses much power.'),
  fact('With proof of stake, those who put up coins as a pledge confirm the blocks.', 'With proof of stake, those with the most powerful computers confirm the blocks.', 'Whoever cheats can lose the pledge. It needs far less power.'),
  fact('A blockchain does not show whether an entry was true when it was made.', 'A blockchain makes sure that each entry is true.', 'A false weight stays false, only for ever.'),
  fact('On a public blockchain, users appear as strings of characters and not by name.', 'On a public blockchain, each user appears with name and address.', 'This is not full secrecy. Once a string is linked with a person, all its payments can be followed.'),
  fact('Entries are in the order of time and are not deleted.', 'Old entries are deleted once a year to save space.', 'The history of each unit can be followed back to its start.'),
  fact('A private key is needed to move coins on a blockchain.', 'An identity card is needed to move coins on a blockchain.', 'Who loses the key loses the coins, and no office can replace it.'),
  fact('A blockchain is one kind of distributed ledger.', 'A blockchain is the same as a coin.', 'The coin is one use of the record. Bonds, bills or land titles can be others.'),
  fact('A common database is usually faster and cheaper than a blockchain when one party is trusted by all.', 'A blockchain is always faster than a common database.', 'Agreement among many computers costs time and power.'),
  fact('In mining, computers confirm blocks and are paid with new coins and fees.', 'In mining, computers dig for coins that were hidden by a bank.', 'The reward is what makes strangers do the work.'),
];
const chainFacts = factTemplate({ id: 'R22.true-of-the-blockchain', conceptId: 'c1', difficulty: 'easy', about: 'blockchains', facts: CHAIN, hints: ['Think of a book of accounts that many people copy at the same time.'] });

type Net = 'open' | 'club' | 'one' | 'none';
const networks = classifyTemplate<Net>({
  id: 'R22.which-kind-of-ledger-fits',
  conceptId: 'c1',
  difficulty: 'medium',
  cats: {
    open: { label: 'A public blockchain', means: 'Anybody can read it, take part and confirm blocks.' },
    club: { label: 'A consortium blockchain', means: 'Several known firms run it together, and none of them alone decides.' },
    one: { label: 'A private blockchain', means: 'One organisation decides who may read, write and confirm.' },
    none: { label: 'An ordinary database', means: 'One keeper is trusted by all, so agreement among many computers is not needed.' },
  },
  items: [
    item('Anybody with a computer may join, read all payments and confirm blocks. Nobody can be shut out.', 'open', 'club', 'Without an entrance check it is public.'),
    item('The network behind a well-known coin has no owner and runs in a hundred countries.', 'open', 'one', 'Nobody decides who takes part.'),
    item('A programmer in Nairobi writes a program on a network whose record the whole world can read.', 'open', 'club', 'Reading and writing are open to all.'),
    item('Nine banks finance trade together. Each runs one computer of the network, and six must confirm an entry.', 'club', 'one', 'Known members share the control.'),
    item('Shipping lines, ports and customs keep one record of containers. None of them trusts another to keep it alone.', 'club', 'none', 'Several parties without a common keeper: this is where a shared ledger helps.'),
    item('Five insurers record claims together, so that no accident is paid twice. New members need the consent of the others.', 'club', 'open', 'The circle is closed and has several owners.'),
    item('A steel group lets its own 14 plants write into a chained record. The head office decides who sees what.', 'one', 'club', 'One organisation has the control, although many plants write.'),
    item('A bank tests a ledger for transfers between its own branches abroad and runs all computers itself.', 'one', 'club', 'All computers belong to one owner.'),
    item('A central office gives and takes away the right to write into a chained record of its departments.', 'one', 'open', 'One office decides on all rights.'),
    item('A school wants to keep the marks of its pupils. Only the office writes, and all trust it.', 'none', 'one', 'There is no quarrel over the record, so there is nothing for a blockchain to solve.'),
    item('A shop keeps its stock on its own computer and needs an answer within a second.', 'none', 'one', 'One keeper, one record, much speed.'),
    item('A bakery wants to note which customer has ordered which cake.', 'none', 'open', 'A list is enough.'),
  ],
  ask: 'Which kind of ledger is this, or which would fit?',
  hints: ['How many decide? And do they trust one keeper?'],
});

// ---------------------------------------------------------------- c2: smart contracts and uses

const SMART: Fact[] = [
  fact('A smart contract carries out its rule by itself when the condition is met.', 'A smart contract is a clever text that a court carries out.', 'If the ship has arrived, the money goes out.'),
  fact('A smart contract does just what its program says, even if the parties meant something else.', 'A smart contract understands what the parties meant.', 'A mistake in the program is carried out as well.'),
  fact('A smart contract needs a source of data from outside to know that a ship has arrived.', 'A smart contract sees by itself what happens in a port.', 'Such a source is called an oracle. If it is wrong, the payment is wrong.'),
  fact('A smart contract on a public blockchain is hard to change once it runs.', 'A smart contract can be changed by either party at any time.', 'This protects both sides, but also keeps mistakes alive.'),
  fact('With a smart contract, security and money can change hands at the same moment.', 'With a smart contract, the money always follows two days after the security.', 'Then nobody has to fear that the other side does not deliver.'),
  fact('A smart contract can pay the coupon of a tokenised bond to all holders by itself.', 'The coupon of a tokenised bond has to be paid by cheque.', 'The program knows the holders from the ledger.'),
  fact('A smart contract saves work in checking and paying, but not the thinking about the terms.', 'With a smart contract, nobody has to think about the terms any more.', 'What is not foreseen in the program is not settled.'),
  fact('The people behind a platform stay answerable even if a program does the work.', 'If a program does the work, nobody is answerable.', 'The guidelines against money laundering say so in plain words.'),
  fact('Asset tokenisation puts a right in an asset on a ledger as units that can be passed on.', 'Asset tokenisation destroys the asset and replaces it with a coin.', 'The building or bond stays. The token stands for a right in it.'),
  fact('A token is worth no more than the right that the law gives to its holder.', 'A token gives ownership even if no law or contract says so.', 'Who buys a token on a house should ask what stands in the papers.'),
];
const smartThree = statementsTemplate({ id: 'R22.three-statements-on-smart-contracts-and-tokens', conceptId: 'c2', difficulty: 'medium', about: 'smart contracts and tokens', facts: SMART, hints: ['A program is quick and exact, but it is blind and does not think.'] });

const useful = sceneTemplate({
  id: 'R22.does-a-blockchain-solve-this-problem',
  conceptId: 'c2',
  difficulty: 'complex',
  hints: ['Is the trouble that nobody trusts one keeper of the record, or is it something else?'],
  scenes: [
    scene('A grain dealer is cheated: the sacks hold less than the papers say. A seller of software offers a blockchain “so that this never happens again”. What is the best answer?', 'It would only keep the wrong weight, so check the scales', 'The fault lies where the goods are weighed. A ledger keeps entries safe and does not test them.', ['It solves the problem, as nobody can alter an entry later', 'Took a fixed entry for a true one.', 'A false weight stays false.'], ['It helps only if all sacks are paid in coins', 'Took the coin for the point.', 'A ledger can work without a coin.'], ['It is forbidden for trade in grain', 'Invented a rule.', 'Such a ledger is allowed.']),
    scene('Exporter, importer, two banks and a carrier each keep their own papers. A payment takes nine days, as each checks the papers of the others. Would a shared ledger help?', 'Yes, as all would see one record without a common keeper', 'This is the case for which it is made. A smart contract could release the payment when the goods arrive.', ['No, as a shared ledger works only inside one single firm', 'Turned it round.', 'Inside one firm a database is mostly enough.'], ['No, as banks may not use such ledgers', 'Invented a ban.', 'Banks have tried them for trade finance.'], ['Yes, but only if the rupee is replaced by a coin', 'Mixed up record and money.', 'The payment can be made in rupees.']),
    scene('A listed company wants to issue a bond as tokens. The finance head expects lower interest, “as tokens are modern”. What is right?', 'The work gets cheaper, but the interest follows the risk', 'A token changes the way of holding and passing on. The chance of being repaid stays the same.', ['The interest falls to zero, as programs pay by themselves', 'Took a cheaper payment for a cheaper loan.', 'Lenders still give up their money for years.'], ['The bond turns into equity', 'Took the form for the content.', 'It stays a debt.'], ['The company need not follow the rules on securities', 'Took a new form for a new law.', 'A bond as a token is still a bond.']),
    scene('A smart contract insures farmers: if the weather service reports less than 40 mm of rain, it pays. One year the station is broken and reports 0 mm after heavy rain. What happens?', 'It pays, as it knows only the reported figure', 'The program is only as good as its source of data. Several stations or a right to object would help.', ['It pays nothing, as it notices the heavy rain', 'Took a program for an eye.', 'It sees nothing but the data.'], ['It waits until a court has decided', 'Took it for an ordinary contract.', 'It carries out its rule at once.'], ['It deletes the entry of the station', 'Took it for a judge of the data.', 'It has no rule for this.']),
    scene('A hospital wants to put patient files on a public blockchain, “as nothing is safer”. What speaks against it most?', 'Everybody could read it, and nothing is ever deleted', 'Health data must be protected, and a patient can ask for a correction or deletion.', ['It would be too cheap', 'Named an advantage.', 'It would in fact be dear and slow.'], ['Hospitals have no computers', 'Named a wrong fact.', 'They have them, and this is not the point.'], ['Each patient would first need an account with a bank', 'Mixed up files and payments.', 'A file is no payment.']),
    scene('Shares and money change hands on one ledger at the same moment. Which risk disappears, and which one stays?', 'Failure to deliver disappears, and the price risk stays', 'Delivery against payment is built into the program. What the share is worth tomorrow is not.', ['The price risk disappears, and failure to deliver stays', 'Turned it round.', 'No program can hold the price.'], ['Both disappear', 'Expected too much.', 'A quick settlement does not make a share safe.'], ['Neither disappears', 'Overlooked the gain.', 'If both move at once, nobody can take the one and keep the other.']),
    scene('Three State offices keep land records that contradict each other. A minister wants a shared ledger next month. What has to come first?', 'Settling who owns which land', 'If the old records are moved with their contradictions, these become permanent.', ['Choosing a name for the coin', 'Took a coin for a part of each ledger.', 'None is needed.'], ['Buying the fastest computers', 'Started with the machine.', 'Speed does not settle a dispute.'], ['Closing the courts for land matters', 'Expected the ledger to judge.', 'It records and does not decide.']),
    scene('A firm sells tokens on a cinema: “You own a part of the cinema.” The contract gives holders only a discount on tickets. What does a buyer have?', 'A right to a discount on the tickets', 'The right behind the token decides. It is a voucher that can be passed on, and no share.', ['A part of the building and of its rent', 'Trusted the advertisement.', 'The papers give no such right.'], ['A loan to the cinema', 'Looked for a debt.', 'No repayment is promised.'], ['Legal tender', 'Took a token for money.', 'Only the rupee in its lawful forms is that.']),
  ],
});

// ---------------------------------------------------------------- c3: kinds of digital assets

const kinds = matchTemplate({
  id: 'R22.match-words-of-digital-assets',
  conceptId: 'c3',
  difficulty: 'easy',
  intro: 'Match each word with its meaning.',
  heads: ['Word', 'Meaning'],
  pairs: [
    ['Crypto coin without backing', 'Unit on a blockchain that nobody owes and whose price the market makes'],
    ['Stablecoin', 'Token that is meant to keep the worth of a currency or another asset'],
    ['Non-fungible token (NFT)', 'Unique token, for example for one picture, that no other token can replace'],
    ['Security token', 'Share or bond in the form of a token'],
    ['Utility token', 'Token that gives access to a service, like a voucher'],
    ['Central bank digital currency', 'Legal money of a central bank in digital form'],
    ['Initial coin offering', 'Sale of new tokens to raise money for a project'],
    ['Crypto exchange', 'Marketplace on which coins are bought and sold for money or other coins'],
    ['Private key', 'Secret number that lets its holder move the coins'],
    ['Oracle', 'Source that brings data from outside to a smart contract'],
    ['Mining', 'Work of computers that confirm blocks and are paid in new coins'],
  ],
  hints: ['Ask what stands behind it: nobody, a reserve, a right, a service or a central bank.'],
});

type Asset = 'coin' | 'stable' | 'nft' | 'security' | 'cbdc';
const assets = classifyTemplate<Asset>({
  id: 'R22.which-digital-asset-is-this',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    coin: { label: 'Crypto coin without backing', means: 'Nobody owes anything on it, and only the market makes its price.' },
    stable: { label: 'Stablecoin', means: 'It is meant to stay at a fixed worth, mostly with a reserve behind it.' },
    nft: { label: 'Non-fungible token', means: 'Each one is unique and stands for one thing.' },
    security: { label: 'Tokenised security', means: 'It gives the rights of a bond, a share or a part of an income.' },
    cbdc: { label: 'Central bank digital currency', means: 'A central bank issues it and owes it.' },
  },
  items: [
    item('New units go to computers that confirm the payments. No firm or State stands behind them.', 'coin', 'stable', 'There is neither a debtor nor a reserve.'),
    item('Its number is limited by a program. It has no earnings, and its price has halved twice in five years.', 'coin', 'security', 'A price without earnings and without a promise is the mark of such a coin.'),
    item('A firm sells units for one dollar each, holds dollars in a bank for them and promises to take them back at one dollar.', 'stable', 'cbdc', 'It is a private promise with a reserve, and no money of a central bank.'),
    item('Each unit stands for one gram of gold in a vault and follows its price.', 'stable', 'security', 'The worth is tied to a reserve, here a metal.'),
    item('An algorithm creates and destroys units so that the price stays near one dollar. There is hardly any reserve.', 'stable', 'coin', 'It aims at a fixed worth, although only by a program. Such coins have broken down.'),
    item('A painter sells a digital picture with a certificate that exists once.', 'nft', 'security', 'It is unique. It gives no part of an income.'),
    item('The token for seat 14 at one concert cannot be exchanged for seat 15.', 'nft', 'stable', 'Not each like the other: this is what non-fungible means.'),
    item('Holders get 7% interest a year and their money back in 2031. The register is kept on a ledger.', 'security', 'stable', 'It is a bond, only in a new form.'),
    item('Each token gives a right to one part in 50,000 of the net rent of a warehouse.', 'security', 'nft', 'All tokens are alike and share an income.'),
    item('The Reserve Bank issues it, and one unit is always one rupee.', 'cbdc', 'stable', 'This is the digital rupee. It is money and no promise of a private firm.'),
    item('It is legal tender on a phone and stays so when the bank that offers the app fails.', 'cbdc', 'coin', 'Only money of the central bank has both marks.'),
    item('A collector buys the only digital card of a goal in a cup final.', 'nft', 'coin', 'It exists once and is held for itself.'),
  ],
  ask: 'Which kind of digital asset is this?',
  hints: ['Is each unit like the other? Does anybody owe something on it? Is it meant to keep its worth?'],
});

// ---------------------------------------------------------------- c4: stablecoins

type Peg = 'money' | 'goods' | 'crypto' | 'program';
const pegs = classifyTemplate<Peg>({
  id: 'R22.what-stands-behind-this-stablecoin',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    money: { label: 'Backed by money and short government paper', means: 'The issuer holds deposits and safe papers in the same currency.' },
    goods: { label: 'Backed by a commodity', means: 'A metal or another good in store stands behind it.' },
    crypto: { label: 'Backed by other crypto coins', means: 'Coins worth more than the loan are locked up as a pledge.' },
    program: { label: 'Held only by an algorithm', means: 'A program changes the number of units, and no real reserve exists.' },
  },
  items: [
    item('The issuer shows each month a list of bank deposits and treasury bills equal to all units.', 'money', 'goods', 'The reserve is in the currency that is promised.'),
    item('To get units worth $ 100, a user must lock up coins worth $ 180 in a smart contract.', 'crypto', 'money', 'The extra $ 80 is for the case that the coins fall.'),
    item('If the coins under lock fall below a line, the program sells them to cover the units.', 'crypto', 'program', 'A program acts here as well, but there is a pledge that it can sell.'),
    item('Each unit can be exchanged for one gram of silver from a vault in Zurich.', 'goods', 'money', 'The worth follows the metal and not a currency.'),
    item('If the price rises above one dollar, new units are made. If it falls, units are taken away in exchange for a second coin.', 'program', 'crypto', 'Nothing real is held. All rests on trust in the second coin.'),
    item('Its worth rises when crude oil gets dearer, as barrels in a tank stand behind it.', 'goods', 'program', 'A good in store decides on the price.'),
    item('The issuer earns the interest of the treasury bills in the reserve. The holders get none.', 'money', 'crypto', 'Interest of short government paper is how such issuers earn.'),
    item('In a panic holders sold the second coin, its price fell to nothing, and nothing held the first one.', 'program', 'crypto', 'Without a reserve, trust is the only support.'),
    item('The pledge must always be worth 150% of the units, because the pledge itself swings widely.', 'crypto', 'goods', 'So much extra cover is needed only for a pledge with a wild price.'),
    item('A law asks for one dollar in cash or very short government paper for every unit.', 'money', 'goods', 'Such laws exist, for example, in the United States since 2025.'),
    item('Bars of gold are counted twice a year by an auditor, and units are issued for them.', 'goods', 'money', 'Gold is a commodity.'),
    item('The founders say: “We need no reserve, supply and demand are steered by code.”', 'program', 'money', 'This is the kind with the greatest danger.'),
  ],
  ask: 'What stands behind this stablecoin?',
  hints: ['What could be sold tomorrow if all holders wanted their money?'],
});

// ---------------------------------------------------------------- c5: decentralised finance

const DEFI: Fact[] = [
  fact('In decentralised finance, programs on a blockchain do what banks and exchanges do elsewhere.', 'In decentralised finance, the central bank lends to everybody.', 'Loans, exchange and interest are settled by smart contracts.'),
  fact('Loans in decentralised finance usually need a pledge worth more than the loan.', 'Loans in decentralised finance are given on a good name.', 'The program does not know the borrower and can only sell the pledge.'),
  fact('If the pledge falls below a fixed line, the program sells it at once.', 'If the pledge falls, the program waits for a letter of the borrower.', 'It knows no delay and no talk.'),
  fact('In a liquidity pool, users put in coins, and others exchange against this stock for a fee.', 'In a liquidity pool, a bank pays out rupees in cash.', 'The fees go to those who put in the coins.'),
  fact('A mistake in the program can empty a pool, and nobody has to make good the loss.', 'A mistake in the program is made good by deposit insurance.', 'There is no insurer and often no one to sue.'),
  fact('Many platforms that call themselves decentralised are steered by a few large holders.', 'All platforms that call themselves decentralised are steered by all users alike.', 'Votes usually go by the number of tokens.'),
  fact('Platforms without a check of identity can be misused to hide money.', 'Platforms without a check of identity are safe from money laundering.', 'This is one reason why States watch them.'),
  fact('Anybody with a phone and coins can use such a platform at any hour.', 'Such platforms are open only to customers of member banks.', 'Open access is their strength and also a danger.'),
  fact('If many pledges are sold by programs at once, prices fall further.', 'If many pledges are sold by programs at once, prices rise.', 'Each sale can set off the next one.'),
  fact('A platform run by programs still depends on data from outside.', 'A platform run by programs needs no data from outside.', 'If the price that it is told is false, it sells or lends wrongly.'),
];
const defiFacts = factTemplate({ id: 'R22.true-of-decentralised-finance', conceptId: 'c5', difficulty: 'medium', about: 'decentralised finance', facts: DEFI, hints: ['No bank, no court, no insurer: what does the program use in their place?'] });

// ---------------------------------------------------------------- c6: tax

const TAX: Fact[] = [
  fact('Income from the transfer of a virtual digital asset is taxed at 30%, whatever the other income is.', 'Income from the transfer of a virtual digital asset is taxed by the usual slabs.', 'Surcharge, if any, and cess are added.'),
  fact('Only the cost of buying the asset may be deducted.', 'Fees for selling and interest may be deducted beside the cost of the asset.', 'All other costs are left out.'),
  fact('A loss on one coin may not be set off against a gain on another.', 'A loss on one coin lowers the taxed gain on another.', 'Each gain is taxed in full.'),
  fact('A loss on a virtual digital asset cannot be carried forward.', 'A loss on a virtual digital asset can be carried forward for eight years.', 'It is lost for tax purposes.'),
  fact('Who pays a resident for a virtual digital asset has to deduct 1% above certain limits.', 'Who pays a resident for a virtual digital asset has to deduct 30%.', 'The 1% is taken from the price and counts towards the final tax.'),
  fact('The digital rupee is not a virtual digital asset for tax purposes.', 'The digital rupee is taxed as a virtual digital asset.', 'It is Indian currency, and paying with it is no taxable gain.'),
  fact('A non-fungible token counts as a virtual digital asset.', 'A non-fungible token is outside the tax on virtual digital assets.', 'The law names such tokens beside crypto assets.'),
  fact('An exchange of one coin for another is a transfer and can be taxed.', 'An exchange of one coin for another is free of tax until money is paid out.', 'The first coin is given up at its worth on that day.'),
  fact('Tax on crypto assets does not mean that the State recognises them as money.', 'As crypto assets are taxed, they are legal tender.', 'Income is taxed whatever its source.'),
  fact('The rules on crypto assets now stand in the Income-tax Act, 2025, in force since 1 April 2026.', 'The Income-tax Act, 2025 has dropped the tax on crypto assets.', 'Rate, limits and the ban on set-off were taken over from the older Act.'),
  fact('Service providers must tell the tax office about the deals of certain users.', 'Service providers must keep the deals of their users secret from the tax office.', 'States exchange such reports with each other.'),
];
const taxThree = dated(statementsTemplate({ id: 'R22.three-statements-on-the-tax-on-digital-assets', conceptId: 'c6', difficulty: 'medium', about: 'the Indian tax on virtual digital assets', facts: TAX, hints: ['One flat rate, one cost, no set-off.'] }));

const taxScenes = dated(sceneTemplate({
  id: 'R22.what-does-the-tax-law-say-here',
  conceptId: 'c6',
  difficulty: 'complex',
  hints: ['Is it a virtual digital asset? Was it transferred? What may be deducted?'],
  scenes: [
    scene('Usha has no other income and gains ₹ 90,000 on crypto coins. A friend says: “This is far below the limit up to which income is free.” What is right?', 'The flat rate applies from the first rupee of this gain', 'Income from virtual digital assets has its own rate and does not use the free part of the slabs.', ['The friend is right, as small incomes are free of tax', 'Used the slabs.', 'They do not apply to this income.'], ['Half of the gain is free', 'Invented a relief.', 'The whole gain is taxed.'], ['Tax falls due only when the gain passes ₹ 1 lakh', 'Invented a limit.', 'There is none for this tax.']),
    scene('A trader exchanges coin X, bought for ₹ 1,00,000, for coin Y worth ₹ 1,60,000. No rupee is paid. What follows?', 'A gain of ₹ 60,000 is taxed at once', 'Giving up coin X is a transfer. The trader needs rupees from elsewhere for the tax.', ['Nothing, until coin Y is sold for rupees', 'Took the deal for a mere change of form.', 'An exchange is a transfer.'], ['A gain of ₹ 1,60,000 is taxed', 'Left out the cost of coin X.', 'It may be deducted.'], ['The gain is taxed when it is sent abroad', 'Invented a condition.', 'The place does not matter here.']),
    scene('Coins were bought for ₹ 5,00,000 and sold for ₹ 3,00,000. The exchange deducted 1% from the price. What happens to these ₹ 3,000?', 'They count as tax paid and may come back', 'There is no income from this deal, so no final tax on it. The deduction is only an advance.', ['They are lost, as losses are not recognised', 'Mixed up two rules.', 'The loss cannot be set off, but tax paid is still tax paid.'], ['They become a part of the cost of the next coin', 'Moved tax into cost.', 'Tax is no cost of an asset.'], ['They must be paid once more by the buyer', 'Counted the tax twice.', 'It was taken from the seller’s money and passed on.']),
    scene('A firm makes a loss of ₹ 4,00,000 in its shop and a gain of ₹ 4,00,000 on coins. The owner expects to pay no tax. What is right?', 'Tax on the full gain, as no loss is set off', 'The law closes the door for every loss, and not only for those on coins.', ['No tax, as the firm earned nothing in all', 'Set the loss off.', 'This is what the law does not allow.'], ['Half of the tax, as both are equal', 'Looked for a middle way.', 'The law knows none.'], ['The tax is put off until the shop earns again', 'Invented a delay.', 'It is due for the year of the gain.']),
    scene('A student pays for books with digital rupees and is asked by a friend whether the tax on virtual digital assets falls due. What is right?', 'No, as the digital rupee is currency', 'The definition leaves out Indian and foreign currency, also in digital form.', ['Yes, 1% has to be deducted by the bookshop', 'Took digital money for a coin.', 'A payment in rupees is no transfer of an asset.'], ['Yes, 30% of the price of the books', 'Taxed a purchase.', 'There is no gain and no such asset.'], ['No, but only because students are free of tax', 'Right result for a wrong reason.', 'It holds for everybody.']),
    scene('A miner of coins has spent ₹ 2,00,000 on computers for the mining. The coins are sold for a good price. May this sum be deducted?', 'No, as equipment is no cost of acquiring the coins', 'The law allows the cost of acquisition only. In March 2022 the Government told Parliament that equipment for mining is no part of it.', ['Yes, as the computers were needed to earn this income', 'Used the rule for a business.', 'It does not hold for this income.'], ['Yes, but only in the year of the purchase', 'Looked for the right year.', 'It is not deducted in any year.'], ['Yes, spread over the years as depreciation', 'Used the rule for a business.', 'No allowance is given.']),
    scene('Before the return is filed, a user wants to leave out gains made on a foreign platform, “as nobody here knows”. What is the best answer of an accountant?', 'They are taxable at home and must be declared', 'Residents are taxed on income from all over the world. Service providers report under a common standard.', ['They are free, as the platform is abroad', 'Looked at the place of the platform.', 'The home of the user decides.'], ['They need to be declared only if the bank asks', 'Took a duty for an answer to a question.', 'The return must be complete by itself.'], ['They are taxed only in the country of the platform', 'Turned the rule round.', 'India taxes its residents.']),
    scene('A company pays its designer ₹ 80,000 in crypto coins for a logo. What should its accountant bear in mind first?', 'A transfer for the company, a fee for the designer', 'For the company this may be a taxed gain on the coins. For the designer it is a fee, only paid in another form.', ['Nothing, as no money was paid', 'Overlooked payment in kind.', 'Its worth in rupees counts.'], ['Coins are legal tender, so it is like cash', 'Took coins for money.', 'They are not legal tender.'], ['The designer pays no tax before selling the coins', 'Mixed up two incomes.', 'The fee is earned at once. A later gain on the coins comes on top.']),
  ],
}));

// ---------------------------------------------------------------- c7: law and supervision

type Desk = 'tax' | 'fiu' | 'rbi' | 'free';
const desks = dated(classifyTemplate<Desk>({
  id: 'R22.which-law-or-office-is-concerned',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    tax: { label: 'The Income-tax Act, 2025', means: 'It holds the flat tax on gains, the deduction at source and the reports on deals.' },
    fiu: { label: 'The law against money laundering', means: 'Service providers register with the Financial Intelligence Unit, know their customers and report suspicious deals.' },
    rbi: { label: 'The Reserve Bank of India', means: 'It issues the digital rupee and speaks on dangers to money and to banks.' },
    free: { label: 'No special law of its own so far', means: 'India has no law that licenses crypto exchanges as such or protects their customers like bank depositors.' },
  },
  items: [
    item('An exchange must know the identity of each user before the first deal.', 'fiu', 'rbi', 'Since March 2023 such firms have the duties of a bank in this field.'),
    item('A platform sees that 200 accounts send coins to one address within an hour, and reports it.', 'fiu', 'tax', 'Reports on suspicious deals go to the Financial Intelligence Unit.'),
    item('A foreign exchange serves users in India without being registered, and gets a notice.', 'fiu', 'free', 'The duty hangs on the service in India and not on an office here.'),
    item('Records of deals and customers must be kept for at least five years, so that the way of the money can be followed.', 'fiu', 'tax', 'It is a duty under the law against money laundering.'),
    item('The buyer of coins keeps back 1% of the price.', 'tax', 'fiu', 'It is tax deducted at source.'),
    item('A loss on a token does not lower the tax on another gain.', 'tax', 'free', 'This is a rule on the computation of income.'),
    item('A service provider sends a yearly statement on the deals of reportable users.', 'tax', 'fiu', 'It is the statement on crypto assets, which States exchange with each other.'),
    item('Money in digital form is issued that must be accepted in payment.', 'rbi', 'free', 'Only the central bank issues legal money of this kind.'),
    item('A yearly report warns that foreign stablecoins could weaken control over the country’s money.', 'rbi', 'tax', 'The central bank watches over money and the stability of the banks.'),
    item('An exchange fails. Its customers ask which fund replaces their coins, as deposit insurance does for bank customers.', 'free', 'rbi', 'There is no such protection.'),
    item('A user asks for the licence that a crypto exchange needs in the way a stock exchange needs one.', 'free', 'fiu', 'Registration against money laundering is no approval of the business.'),
    item('Somebody looks for the Act that sets the reserve of a stablecoin in rupees.', 'free', 'rbi', 'India has no such Act so far.'),
  ],
  ask: 'Which law or office is concerned?',
  hints: ['Is it about income, about the origin of money, about money itself, or about the protection of customers?'],
}));

const LAW: Fact[] = [
  fact('Crypto assets are not legal tender in India.', 'Crypto assets must be accepted in payment in India.', 'Nobody has to take them for a debt.'),
  fact('India has no general law so far that regulates crypto assets as such.', 'India has had a general law on crypto exchanges since 2020.', 'There are rules on tax and against money laundering.'),
  fact('Holding crypto assets is not forbidden by a law.', 'Holding crypto assets is a crime in India.', 'Not forbidden does not mean approved or protected.'),
  fact('Firms that exchange or keep crypto assets for others must register with the Financial Intelligence Unit.', 'Firms that exchange crypto assets need no registration of any kind.', 'This holds since the notification of 7 March 2023.'),
  fact('In 2020 the Supreme Court set aside a circular that had barred banks from serving crypto dealers.', 'In 2020 the Supreme Court made crypto assets legal tender.', 'The Court found the step out of proportion. It did not approve the coins.'),
  fact('The Reserve Bank sees private coins as a danger to money and financial stability.', 'The Reserve Bank guarantees the worth of private coins.', 'It prefers a digital currency of the central bank.'),
  fact('Registration with the Financial Intelligence Unit does not protect customers from losses.', 'Registration with the Financial Intelligence Unit means that the State covers losses.', 'It serves the fight against money laundering.'),
  fact('The use of a smart contract does not free the people behind it from their duties.', 'Where a smart contract does the work, no duty against money laundering exists.', 'Those who control the service are answerable.'),
  fact('Foreign platforms that serve users in India have the same duties against money laundering.', 'Only platforms with an office in India have duties against money laundering.', 'What counts is the service and not the address.'),
  fact('Statements of service providers on crypto deals go to the tax office once a year.', 'Statements on crypto deals are published in newspapers once a year.', 'They follow a common standard of many States.'),
];
const lawFacts = dated(factTemplate({ id: 'R22.true-of-the-law-in-india', conceptId: 'c7', difficulty: 'easy', about: 'the law on crypto assets in India', facts: LAW, hints: ['Not money, not forbidden, but taxed and watched.'] }));
const lawTf = dated(tfTemplate({ id: 'R22.tf-the-law-in-india', conceptId: 'c7', difficulty: 'medium', facts: LAW, hints: ['Keep three things apart: allowed, taxed, protected.'] }));

// ---------------------------------------------------------------- c8: risks and governance

const risks = sceneTemplate({
  id: 'R22.which-danger-of-digital-assets-is-this',
  conceptId: 'c8',
  difficulty: 'easy',
  hints: ['Is it the price, the technique, the keeper, the seller or the law?'],
  scenes: [
    scene('A holder dies. The family knows of the coins, but nobody knows the private key. What is the danger called?', 'Loss of the key', 'No office can open the wallet. The coins stay on the ledger for ever, out of reach.', ['Fall of the price', 'Looked at the market.', 'The coins may be worth much, but nobody can move them.'], ['A change of the law', 'Looked at the State.', 'No rule has changed.'], ['Too many holders', 'Named something harmless.', 'Many holders do not lock a wallet.']),
    scene('An exchange kept the coins of its customers and lent them out in secret. It fails. What was the weak point?', 'The keeper, who held the coins of others without control', 'A ledger that nobody can forge does not help if the coins lie with a dishonest keeper.', ['The blockchain, which was forged', 'Blamed the ledger.', 'It worked as it should.'], ['The customers’ private keys, which were too short', 'Blamed the customers.', 'They had handed over the coins.'], ['The tax of 30%', 'Named a rule that has nothing to do with it.', 'Tax did not empty the exchange.']),
    scene('A coin rises for weeks, as a group of holders praises it in chats. Then the group sells everything in one hour. What is this?', 'Price manipulation', 'Buyers who came late pay for the gains of the group. Small markets without a watchman invite this.', ['A smart contract', 'Took a trick for a technique.', 'No program was needed.'], ['Proof of stake', 'Took a rule for confirming blocks.', 'It has nothing to do with chats.'], ['Tokenisation', 'Took it for the splitting of an asset.', 'No asset was split.']),
    scene('A coin swings by 40% within a month. A shop that prices its goods in it changes the tags every day. Which role of money does the coin fail to play?', 'A measure of value', 'Prices need a unit that stays put. A unit that swings cannot serve for comparing or planning.', ['A means of taxation', 'Named a role that money does not have by itself.', 'The State chooses what it accepts.'], ['A proof of identity', 'Took money for a paper.', 'Money does not name its holder.'], ['A sign of wealth', 'Named no role of money.', 'The roles are paying, measuring and storing.']),
    scene('A caller promises that a coin will double in ten days and asks for a transfer “before midnight”. What is this most likely?', 'A fraud that uses haste and greed', 'Nobody can promise a price. Haste is meant to stop the victim from asking others.', ['A tip that the Reserve Bank has approved', 'Trusted a big name.', 'The Reserve Bank approves no coins.'], ['A regular offer of new shares', 'Took a call for a public issue.', 'An issue has papers and rules.'], ['A test of the network', 'Took a trick for a technique.', 'Tests ask nobody for money.']),
    scene('A program that keeps coins has a gap. A stranger empties it within minutes. Which risk is this?', 'A mistake in a smart contract', 'The program did what it was written to do. With coins, a payment cannot be called back.', ['An exchange risk between rupee and dollar', 'Took a gap in a program for a currency move.', 'No currency has changed.'], ['A credit risk of a bank', 'Looked for a borrower.', 'Nobody had borrowed.'], ['A run on a stablecoin', 'Took a theft for a panic.', 'One stranger acted and not many holders.']),
    scene('Within a week a State forbids dealings in coins, and local exchanges close. Which risk has struck their users?', 'The risk of a change in the law', 'Where rules are still being made, they can change quickly, from one country to the next.', ['The risk of a weak password', 'Looked at the user.', 'No password was stolen.'], ['The risk of low energy prices', 'Named something without a link.', 'Energy matters for mining.'], ['The risk of too fast confirmation', 'Named an advantage.', 'Speed did not close the exchanges.']),
    scene('Confirming the payments of one coin needs as much power as a country of some millions. Which concern is this?', 'The burden on the environment', 'Proof of work buys safety with energy. Proof of stake needs far less.', ['The fairness of taxes', 'Named another field.', 'The question is the use of power.'], ['The secrecy of payments', 'Named another field.', 'Power use reveals no payment.'], ['The worth of the rupee', 'Named another field.', 'Power use does not decide it.']),
  ],
});

const govern = dated(sceneTemplate({
  id: 'R22.how-should-a-firm-or-state-deal-with-this',
  conceptId: 'c8',
  difficulty: 'complex',
  hints: ['Who bears the loss if it goes wrong, and who can be held to account?'],
  scenes: [
    scene('The treasurer of a cement company wants to put 20% of its idle cash into a crypto coin, because it “rose a lot last year”. What is the strongest objection from the view of treasury?', 'Money for wages must be safe and at hand', 'Idle cash is kept for payments. A thing that can halve in weeks does not fit this purpose, whatever it did last year.', ['Companies may not own computers', 'Named a wrong fact.', 'This has nothing to do with it.'], ['The coin might rise too much', 'Named no danger.', 'The worry is the fall.'], ['Coins must first be changed into tokens', 'Mixed up words.', 'The form is not the point.']),
    scene('Firms in a country with strict rules on money leaving the country begin to pay suppliers abroad in dollar stablecoins. Why does its central bank worry?', 'Money escapes its rules, and its currency is used less', 'If trade and savings move into private dollars, the central bank loses its hold on money and interest.', ['By law, stablecoins make all imports more expensive', 'Invented a rule.', 'They change the way of paying.'], ['The suppliers could be paid too quickly', 'Named an advantage.', 'Speed is no worry of a central bank.'], ['Stablecoins use too much paper', 'Named something wrong.', 'They use none.']),
    scene('An accountant audits a firm that holds coins. The firm shows a screen with a balance. What is the best evidence that the coins exist and belong to the firm?', 'The ledger, and proof of control over the key', 'A screen can be painted. The ledger shows the coins, and a small test transfer or a signed message shows the control.', ['A letter in which the firm says so', 'Took a claim for evidence.', 'It comes from the party that is checked.'], ['The price of the coin on the day of the audit', 'Took the worth for the existence.', 'It says nothing about who owns it.'], ['The advertisement of the exchange', 'Took a promise for evidence.', 'It proves nothing about this firm.']),
    scene('Three countries: one has a full law on crypto services, one a law on stablecoins, one forbids dealings. A platform moves its seat to a fourth without rules. What does this show?', 'Without cooperation, business moves to the weakest rules', 'Coins know no borders. This is why common standards on money laundering and tax reports exist.', ['Rules are useless everywhere and should be dropped soon', 'Went too far.', 'They protect where they hold.'], ['Only a ban works', 'Drew a conclusion that the case does not give.', 'The platform could leave a ban as well.'], ['Each State must issue its own coin', 'Named a step that does not solve this.', 'The question is the supervision of platforms.']),
    scene('A stablecoin issuer invests its reserve in long bonds of weak companies, as they pay 11%. All holders may ask for their money at any time. What is wrong?', 'The reserve cannot be sold quickly without a loss', 'Promises that fall due at any moment need assets that can be sold at any moment. It is the old problem of a bank run.', ['The interest is too low', 'Looked at the yield.', '11% is high, and this is the warning sign.'], ['A reserve may never earn interest', 'Went too far.', 'Safe short papers earn some as well.'], ['The holders should have been paid in other coins', 'Missed the point.', 'They were promised money.']),
    scene('A platform says: “We are only a program, so nobody here can check customers.” Its founders hold the keys and earn the fees. What would a supervisor answer?', 'Whoever controls the service and earns from it has the duties', 'A program is a tool. The guidelines against money laundering look at the people who steer it.', ['Programs are free of all duties', 'Accepted the excuse.', 'Otherwise every firm would call itself a program.'], ['The users themselves must register as service providers', 'Shifted the duty.', 'They use the service and do not offer it.'], ['The duty falls on the makers of the phones', 'Looked for a stranger.', 'They have nothing to do with the platform.']),
    scene('A Government considers three ways: forbid crypto assets, regulate them, or only tax and watch them. What speaks against leaving it at tax and watching for good?', 'Customers stay unprotected if a keeper fails', 'Tax and reports follow the money. They set no rules on keeping customers’ coins, on reserves or on fair prices.', ['The State then gets no tax', 'Contradicted the case.', 'Tax is a part of this way.'], ['Suspicious deals are then never reported', 'Contradicted the case.', 'Watching means just that.'], ['Coins then become legal tender by themselves', 'Invented an effect.', 'Only a law makes legal tender.']),
    scene('The founders of a token hold 70% of the votes in a “community” that decides on its rules. What should a careful reader conclude?', 'A few people decide on the rules', 'Votes go by tokens. Who holds most of them can change the rules in their own favour.', ['All users have the same say', 'Trusted the name.', 'The number of tokens decides.'], ['The token is legal tender', 'Named something without a link.', 'Votes do not make money.'], ['No conflict of interest is possible', 'Turned the danger into a comfort.', 'It is just here that it arises.']),
  ],
}));

export const wordTemplates: Template[] = [chainFacts, networks, smartThree, useful, kinds, assets, pegs, defiFacts, taxThree, taxScenes, desks, lawFacts, lawTf, risks, govern].map((t) => twoMarks(t as Template));
