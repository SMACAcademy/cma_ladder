/** V15 word templates: kinds of deals, terms, what a sale and lease back does, risks of leases across borders, and cases. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './V15.shared';

type D = 'back' | 'sale' | 'loan' | 'abroad' | 'plain';
const DEALS: Record<D, Category> = {
  back: { label: 'Sale and lease back', means: 'In a sale and lease back, a firm sells an asset of its own and goes on using it as a tenant.', chosen: 'Took it for a sale after which the seller stays as a tenant.' },
  sale: { label: 'Sale for good', means: 'In a sale for good, the seller gives up the use of the asset as well.', chosen: 'Took it for a sale after which the seller has no more use of the asset.' },
  loan: { label: 'Loan secured on the asset', means: 'With a secured loan, the firm remains the owner and pays interest.', chosen: 'Took it for borrowing.' },
  abroad: { label: 'Cross-border lease', means: 'In a cross-border lease, lessor and lessee are in different countries.', chosen: 'Took it for a lease between two countries.' },
  plain: { label: 'Ordinary lease at home', means: 'In an ordinary lease, the lessor buys from a maker or dealer, and both sides are in one country.', chosen: 'Took it for a lease of a new asset at home.' },
};
const CASES: Item<D>[] = [
  item('A textile mill sells its office tower to an insurer and signs a lease for the same floors on the same day.', 'back', 'sale', 'It gives up the title and keeps the use.'),
  item('A shipyard sells an old crane to a port and has a new one built.', 'sale', 'back', 'The shipyard does not use the old crane any longer.'),
  item('A chain of bakeries pledges its ovens to a bank, gets ₹ 2 crore and pays interest each quarter.', 'loan', 'back', 'The ovens still belong to the bakeries. They only secure the debt.'),
  item('A railway in one country uses locomotives that belong to a firm in another country and pays for them twice a year.', 'abroad', 'plain', 'Owner and user are in different countries.'),
  item('A dentist chooses a chair at a dealer in town. A leasing company of the same town buys it and lets it to the dentist.', 'plain', 'back', 'The dentist never owned the chair.'),
  item('A hotel group needs cash for repairs. It sells one hotel to a pension fund and runs it for 20 more years against a yearly rent.', 'back', 'loan', 'The fund is the new owner, and the group stays as a tenant.'),
  item('A film maker abroad lets cameras to a studio in Chennai, which sends the rent in euros.', 'abroad', 'plain', 'The rent crosses a border, and so does the risk of the exchange rate.'),
  item('A cement works buys a kiln with its own money. Three months later a leasing company pays the works the full price, becomes the owner and lets the kiln to the works.', 'back', 'plain', 'The works owned the kiln first and is now its tenant.'),
  item('A courier firm closes a branch and sells the building to a school.', 'sale', 'back', 'The firm moves out, so nothing is leased back.'),
  item('A dairy borrows against its cooling tanks. If it fails to pay, the bank may sell them.', 'loan', 'back', 'The dairy is the owner as long as it pays.'),
  item('A town in Odisha leases street sweepers from a firm in Bhubaneswar, which has bought them from the maker.', 'plain', 'abroad', 'Both sides are in India, and the town never owned the sweepers.'),
  item('An airline in Asia flies jets that belong to a leasing company in Ireland.', 'abroad', 'plain', 'The two sides live under different laws and with different money.'),
];

type R = 'money' | 'tax' | 'state' | 'back' | 'user';
const RISKS: Record<R, Category> = {
  money: { label: 'Currency risk', means: 'Currency risk means that the exchange rate moves between the signing and the payment.', chosen: 'Took it for a move of the exchange rate.' },
  tax: { label: 'Tax risk', means: 'Tax risk means that a tax law, or its reading, turns out other than planned.', chosen: 'Took it for a trouble with the tax office.' },
  state: { label: 'Political risk', means: 'Political risk means that a state stops payments, takes property or shuts a border.', chosen: 'Took it for an act of a government against trade or property.' },
  back: { label: 'Repossession risk', means: 'Repossession risk means that the owner cannot get the asset back in good time and in good state.', chosen: 'Took it for a failure to get the asset back.' },
  user: { label: 'Credit risk of the lessee', means: 'Credit risk means that the lessee cannot pay, for reasons of its own business.', chosen: 'Took it for a lessee without money.' },
};
const TROUBLES: Item<R>[] = [
  item('A lessee earns rupees and owes rents in US dollars. The dollar rises by 9% in one year.', 'money', 'user', 'The rents did not change in dollars, only their price in rupees.'),
  item('A country no longer accepts that a lessor who holds only the bare title writes the asset off.', 'tax', 'state', 'The deal was built on a deduction that the law now refuses.'),
  item('A government forbids all payments abroad for six months. The lessee has the money but may not send it.', 'state', 'user', 'The lessee could pay. The state does not let it.'),
  item('An airline has stopped paying. The court abroad needs two years to decide whether the owner may fly its aircraft home.', 'back', 'state', 'The right of the owner is clear, but it is slow to enforce.'),
  item('A shipping firm loses its two largest customers and cannot pay the rents any more.', 'user', 'money', 'The trouble lies in the business of the lessee.'),
  item('The tax office decides that the rents hold interest and that more tax had to be held back at source.', 'tax', 'state', 'The same payments are read in another way by the tax office.'),
  item('A new government takes over all foreign-owned drilling rigs in its waters.', 'state', 'back', 'It is an act of the state, and not a quarrel with the lessee.'),
  item('A lessor in Mumbai gets its rents in a foreign currency, which falls by 12% against the rupee.', 'money', 'state', 'Here the lessor bears the risk, as it receives the foreign money.'),
  item('A crane is found again, but without its engine. The register of the port does not show who owns it.', 'back', 'user', 'The owner gets back less than it let out, and has to prove its title.'),
  item('A hospital abroad has too few patients. It asks for a year without rent.', 'user', 'state', 'The lessee is short of money because of its own trade.'),
  item('Two countries end their treaty on double taxation. Rents are now taxed in both.', 'tax', 'state', 'The rents stay the same, but less is left of them after tax.'),
  item('A rent is agreed in yen. A lessee who sells in euros did not cover this, and the yen gains 15%.', 'money', 'tax', 'The loss comes from the rate between two currencies.'),
];

const TERMS: [string, string][] = [
  ['Double dip lease', 'Two countries each treat another party as the owner for tax'],
  ['Tax held back at source', 'Part of a rent that the payer hands to its own tax office'],
  ['Gross-up clause', 'The lessee pays more, so that the lessor gets its sum after tax'],
  ['Repossession', 'The owner takes the asset back from a lessee who fails to pay'],
  ['Written-down value', 'Cost less the depreciation claimed so far'],
  ['Ask', 'Price at which a bank sells a foreign currency'],
  ['Bid', 'Price at which a bank buys a foreign currency'],
  ['Lien', 'Right to hold an asset until a debt is paid'],
  ['Export lease', 'A maker’s goods reach a user abroad through a lease'],
  ['Seller-lessee', 'Party that gives up the title and keeps the use'],
];

const BACK: Fact[] = [
  fact('In a sale and lease back, the asset can stay where it is while its owner changes.', 'In a sale and lease back, the asset has to leave the seller for a time.', 'Only the title moves. The seller goes on using the asset.'),
  fact('A sale and lease back turns money tied up in an asset into cash.', 'A sale and lease back brings no cash, as the rents are set off against the price.', 'The buyer pays the price at once, and the rents follow later.'),
  fact('After a sale and lease back, a rise in the value of the asset belongs to the new owner.', 'After a sale and lease back, a rise in the value of the asset still belongs to the seller.', 'Whoever has the title has the value at the end, unless the contract says otherwise.'),
  fact('After a sale and lease back, the seller has rents to pay in good years and in bad ones.', 'After a sale and lease back, the seller is free of fixed payments.', 'The rents are a fixed duty, much like instalments.'),
  fact('A sale and lease back is possible with an asset that the firm has used for years.', 'A sale and lease back is possible only with an asset bought on the same day.', 'Land, buildings and used machines are common objects of such deals.'),
  fact('A firm that sells above the written-down value for tax has to reckon with tax on the gain.', 'A firm that sells above the written-down value for tax pays no tax if it leases the asset back.', 'A sale is a sale, also if the seller stays as a tenant.'),
  fact('After a sale and lease back, the seller can no longer claim depreciation as the owner.', 'After a sale and lease back, the seller goes on claiming depreciation as the owner.', 'It pays rents instead, and deducts these.'),
  fact('Before it signs, a firm should compare the cost hidden in a lease back with the rate of a loan on the same asset.', 'A lease back needs no comparison with a loan, as a sale is not borrowing.', 'In both cases the firm gets cash today and pays for years.'),
  fact('If the firm fails to pay the rents, it can lose the use of an asset that it once owned.', 'If the firm fails to pay the rents, it gets its asset back, as it was the first owner.', 'The new owner may end the lease and take the asset.'),
];

const BORDER: Fact[] = [
  fact('A double dip needs two countries whose laws name different parties as the owner.', 'A double dip needs two countries whose laws name the same party as the owner.', 'Only then can both write off the same asset.'),
  fact('A lessor in a country with high tax and quick write-offs can pass on a part of its tax saving as a lower rent.', 'A lessor in a country with low tax and slow write-offs can offer the lowest rents, as it has the largest tax saving.', 'The write-off is worth more, the higher the tax and the sooner it comes.'),
  fact('For a maker, a lease to a user abroad can take the place of an export on credit.', 'For a maker, a lease to a user abroad takes the place of an import.', 'The goods go out, and the money comes in over the years.'),
  fact('In some countries, an owner gets its asset back more easily than a lender with a mere security.', 'In all countries, a lender with a security gets the asset more easily than its owner does.', 'This is one reason why lessors keep the title.'),
  fact('In an operating lease of an aircraft, the lessor bears the risk of its value at the end.', 'In an operating lease of an aircraft, the lessee bears the risk of its value at the end.', 'The aircraft goes back to the lessor long before it is worn out.'),
  fact('A lessee whose income is in US dollars bears little currency risk with rents in US dollars.', 'A lessee whose income is in rupees bears little currency risk with rents in US dollars.', 'Income and rents then move together when they are counted in rupees.'),
  fact('Projects with steady income, such as power and rail, suit cross-border leases well.', 'Projects with unsteady income suit cross-border leases best, as no fixed rents are due.', 'The rents are fixed for many years, so the income must be reliable.'),
  fact('If the contract has a gross-up clause, a higher tax at source is a burden of the lessee.', 'If the contract has a gross-up clause, a higher tax at source is a burden of the lessor.', 'The lessor must get the same sum after tax.'),
  fact('The tax gain of a double dip can end when one of the two laws is changed.', 'The tax gain of a double dip is safe, as laws cannot touch leases that have been signed.', 'Many countries have closed such gaps, so the gain is never certain for the whole lease.'),
];

const OWNER: Fact[] = [
  fact('By Indian income tax law, the new owner in a lease back takes over the written-down value of a seller who has claimed depreciation.', 'By Indian income tax law, the new owner in a lease back always writes off the full price that it has paid.', 'Else one asset could be sold at a high price only to be written off a second time.'),
  fact('A low write-off for the new owner makes the lease back dearer than a lease of a new asset at the same price.', 'A low write-off for the new owner makes the lease back cheaper than a lease of a new asset at the same price.', 'The lessor saves less tax and has to ask for a higher rent.'),
  fact('A public body that pays no tax may sell a works to an investor who does pay tax, and lease it back.', 'Only a body that pays tax can gain from a sale and lease back.', 'The depreciation is then used by someone who can use it, as far as the law allows this.'),
  fact('A price far above the market value in a lease back is a loan in disguise, repaid by high rents.', 'A price far above the market value in a lease back is a gift of the new owner.', 'The new owner gets the extra sum back with the rents.'),
  fact('How a lease back is shown in the books is a question apart from whether its cash flows are worth it.', 'A lease back is worth it whenever the books show a gain on the sale.', 'A gain in the books can go with a very dear rent.'),
  fact('The new owner looks at the value of the asset, since it is all that remains if the tenant fails.', 'The new owner need not look at the value of the asset, since it has the promise of the tenant.', 'A tenant in trouble may stop paying, and then the asset has to be let or sold.'),
  fact('Selling a building and leasing it back also moves the risk of falling prices of buildings to the new owner.', 'After selling a building and leasing it back, the seller still bears the risk of falling prices of buildings.', 'The seller has its price already.'),
  fact('If the written-down value equals the price, the sale brings no gain to be taxed.', 'If the written-down value equals the price, the whole price is taxed.', 'Only the part of the price above the written-down value is a gain.'),
];

const SCENES: Scene[] = [
  {
    stem: 'A mill can sell its shed for ₹ 5 crore and lease it back. The money would cost 15% a year, all things counted. Its bank would lend the same sum on the shed at 11%. The mill has room for more debt. What do you advise?',
    correct: 'Take the bank loan and keep the shed',
    wrong: [
      err('Sell and lease back, as rents are no debt', 'Took a name for a fact.', 'Rents are fixed payments too. They cost 4 points more here.', true),
      err('Sell and lease back, as cash today counts most', 'Looked at one side only.', 'The loan brings the same cash today, at a lower cost.'),
      err('Do neither, as each of them costs money', 'Refused all finance.', 'If the money earns more than 11%, borrowing is worth it.'),
    ],
    why: 'Both ways bring the same cash. The loan costs less and leaves the shed with the mill.',
  },
  {
    stem: 'A printing firm is short of cash, and its banks lend no more. It owns its building, which it needs. The rent of a lease back would hold a cost of 14%. Without cash it would have to give up orders that earn 25%. What do you advise?',
    correct: 'Sell the building and lease it back',
    wrong: [
      err('Do not sell, as 14% is above the rate of a usual loan', 'Compared with a loan that nobody gives.', 'The choice here is between 14% and losing orders that earn 25%.', true),
      err('Sell the building for good and move out', 'Forgot the need.', 'The firm needs the building for its work.'),
      err('Do not sell, as a firm must own its building', 'Made up a rule.', 'What it needs is the use, and not the title.'),
    ],
    why: 'A deal is judged against what else can be done. Here the cash earns far more than it costs. A long lease with a right to renew is important.',
  },
  {
    stem: 'A buyer offers ₹ 9 crore for a plant that would bring ₹ 6 crore on the market. It asks for a lease back at a rent far above the usual one. What is the real nature of this offer?',
    correct: 'A sale at ₹ 6 crore together with a loan of ₹ 3 crore',
    wrong: [
      err('A very good price, which should be taken at once', 'Looked at the price only.', 'The extra ₹ 3 crore come back to the buyer with the rents.', true),
      err('A gift of ₹ 3 crore, given to win a customer', 'Took the lessor for a giver.', 'The high rent shows that it wants the money back with interest.'),
      err('A rent in advance of ₹ 9 crore for the whole lease', 'Mixed up who pays whom.', 'The buyer pays the price. The seller pays the rents.'),
    ],
    why: 'Price and rent belong together. Anyone who pays more than the value has to earn it back by the rents.',
  },
  {
    stem: 'An Indian ferry line earns rupees only. It is offered a dollar lease at 6% and a rupee lease at 11%. The manager says: “The dollar lease saves us 5% a year.” What is the best answer?',
    correct: 'Only if the dollar rises by less than about 4.7% a year',
    wrong: [
      err('Yes, since 6% is less than 11%', 'Compared rates of two currencies as if they were one.', 'If the dollar rises, each rent costs more rupees.', true),
      err('No, since foreign money is always dearer in the end', 'Made a rule out of a risk.', 'If the dollar rises little, the dollar lease is cheaper.'),
      err('Yes, if the rents are paid at the bank’s bid', 'Looked for the answer in the spread.', 'A firm that buys dollars pays the ask, and the spread is small beside the rates.'),
    ],
    why: '1.11 ÷ 1.06 = 1.047. Up to this rise the dollar lease costs less. A line without dollar income also has to ask whether it can bear a larger rise.',
  },
  {
    stem: 'A shipping company sells at home and abroad. Two thirds of its income is in US dollars. It must lease a tanker, either for dollars or for rupees at nearly the same cost. Which currency suits it, and why?',
    correct: 'Dollars, as they flow in from its own customers',
    wrong: [
      err('Rupees, as this is the money of its home country', 'Looked at the flag and not at the income.', 'With rupee rents, a fall of the dollar would lower its income but not its rents.', true),
      err('Rupees, as foreign rents always carry more risk', 'Left out the income in dollars.', 'Rents in the currency of the income lower the risk.'),
      err('Either, as the cost of both is nearly the same', 'Left out the risk.', 'Two leases of the same cost can differ in risk.'),
    ],
    why: 'Payments and income in the same currency offset each other. This needs no contract with a bank.',
  },
  {
    stem: 'A lessor abroad lets aircraft to an Indian airline. It asks how quickly it would get an aircraft back if the airline stopped paying. Which fact helps it most?',
    correct: 'India has made the treaty on such claims part of its law',
    wrong: [
      err('The airline has always paid its rents on the first day', 'Took a good past for a right.', 'The question is what happens if this ends.', true),
      err('The lessor may set the rent off against its own taxes', 'Spoke of something else.', 'This does not bring the aircraft back.'),
      err('The rents are fixed in US dollars and not in rupees', 'Took the currency for a security.', 'It protects against a fall of the rupee, and not against a lessee who fails.'),
    ],
    why: 'India passed a law on interests in aircraft in 2025, which gives force to the Cape Town Convention. A lessor who can rely on getting the aircraft back can ask for a lower rent.',
  },
  {
    stem: 'A town owns a water works. It pays no tax, so it cannot use the depreciation. An investor from a country with high tax offers to buy the works and lease it back for 40 years. What should the town look at first?',
    correct: 'What it owes if the tax gain fails or the investor breaks down',
    wrong: [
      err('Nothing, as the investor bears all tax risks by nature', 'Took it for granted.', 'Such contracts often put the risk of a changed tax law on the town.', true),
      err('The gain that the sale would show in its yearly accounts', 'Looked at the books.', 'A gain on paper does not pay for duties that last 40 years.'),
      err('The rate of depreciation that the town may claim itself', 'Asked for a thing without use.', 'A body without tax saves nothing by depreciation.'),
    ],
    why: 'The gain is a one-time sum, and the duties last for decades. Towns in several countries paid dearly when the tax gain was refused or a partner to the contract failed.',
  },
  {
    stem: 'A lease contract says that the lessor abroad must receive its rent “free of all taxes”. India raises the tax to be held back from such rents from 10% to 15%. Who bears the rise, and why?',
    correct: 'The lessee, as the contract promises a sum after tax',
    wrong: [
      err('The lessor, as the tax is on its income', 'Followed the tax law and left out the contract.', 'The law names the payer of the tax. The contract moves the burden.', true),
      err('Both by halves, as neither has caused the rise', 'Made up a rule of fairness.', 'The contract says who bears it.'),
      err('Nobody, as a signed contract is not touched by new taxes', 'Gave contracts too much power.', 'New tax rates also hold for old contracts, unless the law says otherwise.'),
    ],
    why: 'Such a clause is called a gross-up. Before signing, a lessee should look for a limit to it, or for a right to end the lease if the tax rises much.',
  },
  {
    stem: 'A bus company sells its fleet for ₹ 8 crore. The fleet has a written-down value of ₹ 8 crore. It leases the fleet back. The new owner pays the same tax rate and has the same cost of money. Where can a common gain of the two come from?',
    correct: 'From better use or resale of old buses by the new owner',
    wrong: [
      err('From the tax that the bus company saves on the rents', 'Counted one side only.', 'The new owner pays just as much tax on the same rents.', true),
      err('From the depreciation, which now begins from the start', 'Expected a second write-off.', 'The new owner goes on from the written-down value of the seller.'),
      err('From the gain on the sale, which is free of tax', 'Saw a gain where there is none.', 'Price and written-down value are equal.'),
    ],
    why: 'With the same tax and the same cost of money, only a real difference helps: cheaper upkeep, or a better market for used buses.',
  },
  {
    stem: 'A hospital sold its scanner and leased it back for four years. After two years the scanner is out of date, and a better one is on the market. What is its position?',
    correct: 'It owes the rents to the end, unless the contract lets it out',
    wrong: [
      err('It can hand the scanner back at once, as it is only a tenant', 'Took every lease for a short one.', 'A lease back is mostly fixed for its whole term.', true),
      err('It can sell the scanner and buy the better one', 'Forgot who the owner is.', 'The hospital gave up the title with the sale.'),
      err('It gets a lower rent, as the value of the scanner has fallen', 'Made up a right.', 'The rent was fixed to pay back the price.'),
    ],
    why: 'Before signing, one should ask for a right to replace the asset or to end the lease against a payment.',
  },
];

const words: Template[] = [
  classifyTemplate({ id: 'V15.which-deal-is-it', conceptId: 'c1', difficulty: 'easy', cats: DEALS, items: CASES, ask: 'What kind of deal is this?', hints: ['Who owned the asset before, who owns it now, and where do both sides live?'] }) as Template,
  matchTemplate({ id: 'V15.match-cross-border-words', conceptId: 'c7', difficulty: 'easy', intro: 'Match each term with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Start with the one you are sure of.'] }) as Template,
  factTemplate({ id: 'V15.true-of-a-lease-back', conceptId: 'c1', difficulty: 'easy', about: 'sale and lease back', facts: BACK, hints: ['The title moves, the use stays.'] }) as Template,
  classifyTemplate({ id: 'V15.which-risk-abroad', conceptId: 'c7', difficulty: 'medium', cats: RISKS, items: TROUBLES, ask: 'Which risk of a cross-border lease has struck here?', hints: ['Where does the trouble come from: a rate, a law, a state, a court, or the lessee’s own trade?'] }) as Template,
  statementsTemplate({ id: 'V15.three-statements-on-leases-across-borders', conceptId: 'c5', difficulty: 'medium', about: 'cross-border leases', facts: BORDER, hints: ['Ask who gains, and what this gain hangs on.'] }) as Template,
  sceneTemplate({ id: 'V15.what-would-you-advise', conceptId: 'c1', difficulty: 'complex', scenes: SCENES, hints: ['Compare with what else can be done. Look at the contract, not at its name.'] }) as Template,
  tfTemplate({ id: 'V15.tf-new-owner', conceptId: 'c4', difficulty: 'medium', facts: OWNER, hints: ['Think of the new owner’s taxes and risks.'] }) as Template,
];
export const wordTemplates: Template[] = words.map(twoMarks);
