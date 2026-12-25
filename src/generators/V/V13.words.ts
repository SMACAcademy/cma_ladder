/** V13 word templates: parties, kinds of lease, what a lease gives and costs, which flow belongs where, and rates. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './V13.shared';

type P = 'lessor' | 'lessee' | 'sub' | 'maker';
const PARTIES: Record<P, Category> = {
  lessor: { label: 'Lessor', means: 'The lessor owns the thing during the lease and receives the rents.', chosen: 'Took this party for the owner who lets the thing.' },
  lessee: { label: 'Lessee', means: 'The lessee uses the thing under a contract with its owner and owes the rents to the owner.', chosen: 'Took this party for the one who hires from the owner.' },
  sub: { label: 'Sub-lessee', means: 'A sub-lessee hires from somebody who has only hired the thing.', chosen: 'Took this party for one who hires at second hand.' },
  maker: { label: 'Supplier only, no party to the lease', means: 'The supplier sells the thing for its price and gets no rents.', chosen: 'Took this party for a mere supplier.' },
};
const WHO: Item<P>[] = [
  item('Udaan Finance buys an X-ray machine and lets a hospital use it for six years against yearly payments. What is Udaan Finance?', 'lessor', 'lessee', 'Udaan Finance owns the machine and receives the payments.'),
  item('Udaan Finance buys an X-ray machine and lets a hospital use it for six years against yearly payments. What is the hospital?', 'lessee', 'lessor', 'The hospital uses the machine and pays for it, but does not own it.'),
  item('Jal Shipping hires a barge from its owner for ten years. For two of these years it lets a sand dealer use the barge. What is the sand dealer?', 'sub', 'lessee', 'The dealer hires from Jal Shipping, which has only hired the barge itself.'),
  item('Jal Shipping hires a barge from its owner for ten years. For two of these years it lets a sand dealer use the barge. Who is Jal Shipping to the owner of the barge?', 'lessee', 'sub', 'Towards the owner, Jal Shipping remains the one who hires and owes the rents.'),
  item('A crane maker sells a crane to Setubandh Leasing for its full price. Setubandh lets a builder use it. What is the crane maker?', 'maker', 'lessor', 'The maker has its price and has nothing to do with the rents.'),
  item('A crane maker keeps a crane in its own books and lets a builder use it for four years against monthly payments. What is the crane maker?', 'lessor', 'maker', 'This time the maker stays the owner and receives the rents, so it is more than a supplier.'),
  item('A software house hires 200 laptops for three years. In the second year it passes 50 of them to a call centre against a monthly charge. What is the call centre?', 'sub', 'lessee', 'The software house does not own the laptops. The call centre hires them at second hand.'),
  item('A dentist picks a chair in a showroom. A bank then buys this chair and lets the dentist use it for five years. What is the showroom?', 'maker', 'lessor', 'The showroom sells to the bank and is paid at once.'),
  item('A dentist picks a chair in a showroom. A bank then buys this chair and lets the dentist use it for five years. What is the bank?', 'lessor', 'maker', 'The bank is the owner, though it never sees the chair.'),
  item('An airline pays a monthly sum to an aircraft owner in another country and flies the aircraft under its own name. What is the airline?', 'lessee', 'lessor', 'The name on the aircraft does not make the airline its owner.'),
  item('A caterer hires a hall kitchen for eight years. With consent, a tiffin service takes over one half of it for a year and pays the caterer. What is the tiffin service?', 'sub', 'lessee', 'It pays the caterer, who has only hired the kitchen.'),
  item('A tractor company sells to dealers. One dealer lets farmers use its own tractors by the season. What is the dealer to the farmers?', 'lessor', 'maker', 'The dealer owns the tractors and lets them for rent.'),
];

type L = 'finance' | 'operating' | 'hire' | 'loan';
const KINDS: Record<L, Category> = {
  finance: { label: 'Finance lease', means: 'A finance lease runs for most of the life of the thing. Nearly all risks and gains of ownership pass to the user, and the rents cover the price.', chosen: 'Took it for a lease that hands over nearly all risks and gains.' },
  operating: { label: 'Operating lease', means: 'In an operating lease the owner keeps most risks and gains, and will let or sell the thing again.', chosen: 'Took it for a lease that leaves most risks with the owner.' },
  hire: { label: 'Hire purchase', means: 'In a hire purchase the user becomes the owner under the contract once the last instalment is paid.', chosen: 'Took it for a purchase by instalments.' },
  loan: { label: 'Purchase with a loan', means: 'Here the user is the owner from the first day and owes money to a lender.', chosen: 'Took it for a purchase from the first day.' },
};
const CONTRACTS: Item<L>[] = [
  item('A mill takes a boiler for 14 of its 15 years. The contract cannot be ended, and the rents pay back the price with interest. The mill bears repairs and insurance. The boiler then goes back.', 'finance', 'operating', 'The boiler is used up in the hands of the mill, which bears the risks, though it never owns it.'),
  item('A firm takes a photocopier for two of its eight years. It may hand it back with three months’ notice. The owner repairs it.', 'operating', 'finance', 'The owner has to find other users for the remaining years and bears the risk that nobody wants the copier.'),
  item('A taxi driver pays 36 instalments for a car. The dealer remains the owner until the last one is paid. Then the car belongs to the driver.', 'hire', 'finance', 'Ownership passes with the last instalment by the contract itself.'),
  item('A press buys a cutter and is the owner at once. A bank has paid the supplier and holds a charge on the cutter until its money is back.', 'loan', 'hire', 'A charge gives security to the bank, but the press owns the cutter from the first day.'),
  item('A pipe made to measure for one refinery is let to it for its whole useful life. Nobody else could use it.', 'finance', 'operating', 'All use falls to one firm, so the risks and gains of ownership lie with it.'),
  item('An airline takes an aircraft for four years out of about twenty-five. The owner then lets it to other airlines.', 'operating', 'finance', 'One user bears only a small part of the cost. The value after four years is the worry of the owner.'),
  item('A workshop pays for a lathe in twelve parts. It may use the lathe at once. After the twelfth payment the lathe is its own without any further act.', 'hire', 'loan', 'Until then the seller stays the owner, so it is no purchase on loan.'),
  item('A clinic hires a scanner for eight years and pays for repairs and insurance. It may then keep it for four more years at ₹ 100 a year, although such a scanner would still let for ₹ 1 lakh. After that it goes back.', 'finance', 'operating', 'Nobody would miss this offer, so the clinic has nearly the whole life of the scanner. It never becomes the owner, so it is no hire purchase.'),
  item('A builder takes a road roller by the week. The owner sends a mechanic if it breaks down.', 'operating', 'hire', 'The owner keeps the risks and lets the roller to many builders one after another.'),
  item('A dairy borrows the price of a chiller from a bank, enters the chiller in its own name and pays 60 instalments to the bank.', 'loan', 'hire', 'The instalments go to a lender. The dairy owns the chiller from the start.'),
  item('The rents of a generator are, in money of today, worth 98% of its price. The user cannot end the lease and must pay even if the generator lies idle.', 'finance', 'operating', 'The owner has nearly all its money back from this one user, who bears the risk of idleness.'),
  item('A school hires computers for two years from a firm that takes them back and offers newer ones each time.', 'operating', 'finance', 'The risk that the computers grow old stays with their owner.'),
];

const GIVES: Fact[] = [
  fact('A lease finances the full price of the thing without a down payment, unless the contract asks for one.', 'A lease needs a larger down payment than a loan as a rule.', 'Many loans cover only a part of the price. A lessor buys the whole thing.'),
  fact('The lessee does not get the value that is left at the end, unless the contract gives it a share.', 'The lessee gets the value that is left at the end, as it has paid the rents.', 'The thing goes back to its owner.'),
  fact('In an operating lease, the lessor bears the risk that the thing goes out of date.', 'In an operating lease, the lessee bears the risk that the thing goes out of date.', 'The lessee hands it back after a short time, and the owner has to find a new user.'),
  fact('The depreciation for tax belongs to the owner of the thing. In a plain lease this is the lessor.', 'The depreciation for tax belongs to the user of the thing. In a plain lease this is the lessee.', 'The lessee deducts the rents instead.'),
  fact('Ending a finance lease early can cost the lessee much.', 'A finance lease can be ended early at no cost.', 'The lessor relies on all the rents to get its price back.'),
  fact('A lease brings no new shareholders, so the owners keep their votes.', 'A lease brings new votes for the lessor in the lessee’s company.', 'The lessor is a creditor for the rents and the owner of one thing, not a member of the company.'),
  fact('A lessee may need consent to rebuild or move the leased thing.', 'A lessee may rebuild the leased thing as it likes.', 'It belongs to somebody else.'),
  fact('A lease uses up some of the firm’s power to borrow, as lenders count the rents as a fixed duty.', 'A lease leaves the firm’s power to borrow untouched, as rents are no debt.', 'Whoever lends to the firm looks at everything that it must pay.'),
  fact('If the lessee fails to pay, the lessor can as a rule claim its own property back.', 'If the lessee fails to pay, the lessor can only wait with the other creditors.', 'The lessor owns the thing. This is its best security.'),
  fact('A lessor in a high tax bracket can pass a part of its tax saving on through a lower rent.', 'A lessor in a high tax bracket has to ask for a higher rent than others.', 'Depreciation saves such a lessor more tax. Competition shares the gain with the lessee.'),
  fact('A lessor can lower its cost by buying many like machines at one time.', 'A lessor always pays a higher price for a machine than its user would.', 'Large buyers get discounts, and this leaves room for a fair rent.'),
  fact('The way a lease appears in the books does not change its cash flows.', 'A lease that is shown in the balance sheet costs more cash than one that is not.', 'Rents and taxes stay the same. Books and cash decisions answer different questions.'),
];

const ARGUE: Scene[] = [
  {
    stem: 'A director says: “The rents add up to ₹ 13 lakh, but the machine costs only ₹ 10 lakh. So the lease is too dear.” Which answer is right?',
    correct: 'The rents are spread over years, and a loan would cost interest too',
    wrong: [
      err('The director is right, as nobody should pay more than the price', 'Compared sums of different dates.', 'A loan over the same years would also add up to more than ₹ 10 lakh.', true),
      err('The rents are cheaper, as they are paid by the lessor’s bank', 'Mixed up who pays.', 'The lessee pays the rents.'),
      err('The rents do not count, as they save tax', 'Went too far.', 'They save a part of their sum. The rest is a cost.'),
    ],
    why: 'Only sums in money of today, after tax, can be set beside the price.',
  },
  {
    stem: 'A clinic wants a scanner whose type is replaced by a better one every three years. It is offered an operating lease for three years and a loan for eight. What speaks most for the lease?',
    correct: 'The owner bears the risk that the scanner is out of date in three years',
    wrong: [
      err('The clinic will own the newer scanner after three years', 'Expected ownership from a lease.', 'The scanner goes back. The clinic can hire a newer one.', true),
      err('The rent will be below the interest on a loan', 'Guessed a figure.', 'A rent also covers the loss in value, so it is above mere interest.'),
      err('The clinic can write the scanner off for tax during three years', 'Gave the lessee what belongs to the owner.', 'The clinic deducts the rents. Depreciation is for the owner.'),
    ],
    why: 'The lessor will ask a price for this risk. The clinic has to judge whether it would bear it at less cost.',
  },
  {
    stem: 'A young firm with little cash and no taxable profit needs vans. A lessor in the highest tax bracket makes an offer. Why may both sides gain?',
    correct: 'Only the lessor can use the depreciation at once',
    wrong: [
      err('The young firm gets the depreciation as well as the vans', 'Counted the saving for the wrong side.', 'It has no profit to set it against, and it is not the owner.', true),
      err('The lessor pays no tax on rents from young firms', 'Made up a rule.', 'Rents are income of the lessor. Depreciation lowers its tax.'),
      err('The young firm pays no rents until it makes a profit', 'Mixed up tax and rent.', 'The rents are due whether it earns or not.'),
    ],
    why: 'The tax saving goes to the side that can use it. The rent decides how it is shared.',
  },
  {
    stem: 'A firm wants to lease in order to “keep the debt out of sight” of its bank. What should the accountant answer?',
    correct: 'The bank counts all fixed duties, so the lease must be worth it',
    wrong: [
      err('It is a sound reason, as a lease is no duty to pay', 'Took a promise for no promise.', 'The rents of a lease that cannot be ended are as fixed as instalments.', true),
      err('It is a sound reason, as rents never appear in the accounts', 'Trusted in a hiding place.', 'Accounting rules bring most longer leases into the balance sheet of the lessee.'),
      err('It is no reason, as banks do not lend to firms with leases', 'Went to the other extreme.', 'They do lend, but they count the rents.'),
    ],
    why: 'A lease has to be judged by its cash flows. How it looks in the books is another matter.',
  },
  {
    stem: 'A transport firm must decide on a truck. The sheet shows that the truck brings a loss of value under every way of paying for it. The lease is the cheaper way. What follows?',
    correct: 'Do without the truck, as even the cheaper way loses value',
    wrong: [
      err('Lease the truck, as this way loses less', 'Asked how to pay before asking whether to have it.', 'The smaller loss is still a loss, and the firm can avoid it.', true),
      err('Buy the truck, as it then belongs to the firm at the end', 'Chose the dearer of two bad ways.', 'What the truck brings at the end is in the figures already.'),
      err('Lease the truck, as rents save tax each year', 'Counted the saving twice.', 'The sheet has it already.'),
    ],
    why: 'First ask whether the thing is worth having. Only then ask how to pay for it.',
  },
  {
    stem: 'The cost of owning, less the cost of leasing, is ₹ 40,000 below nil for a warehouse robot. The lessor also offers free repairs that the firm values at ₹ 65,000 in money of today, after tax. The sheet leaves these out. What do you advise?',
    correct: 'Lease, as the repairs turn the result to ₹ 25,000 in its favour',
    wrong: [
      err('Buy, as the net advantage of leasing is below nil', 'Stopped before the repairs.', 'As an owner, the firm would have to pay for them itself.', true),
      err('Buy, as the repairs make owning cheaper by ₹ 1,05,000', 'Counted the repairs for the wrong side.', 'The lessor pays them, so they favour the lease.'),
      err('Lease, as free repairs always outweigh the figures', 'Gave the right advice for a wrong reason.', 'They outweigh them here because ₹ 65,000 is more than ₹ 40,000.'),
    ],
    why: '−40,000 + 65,000 = + ₹ 25,000.',
  },
  {
    stem: 'A hotel group has much cash in deposits that earn 5% after tax. It pays 9% after tax on its loans. The treasurer says: “A lease has no down payment, so we need not think about its cost.” What is right?',
    correct: 'The rents still have to be compared in money of today',
    wrong: [
      err('The treasurer is right, as money kept in deposits earns interest', 'Overlooked what the finance costs.', 'It earns 5%. Financing at more than this in order to keep deposits costs money.', true),
      err('The lease must be refused, as cash is always the cheapest way', 'Made a rule of one case.', 'It depends on the rents. The comparison has to be made.'),
      err('The lease must be taken, as the deposits then stay untouched', 'Took a side effect for the goal.', 'Deposits are no end in themselves.'),
    ],
    why: 'That a lease covers the full price matters to a firm short of cash. This group is not short of it.',
  },
  {
    stem: 'A lessee has two years left of a lease for a machine that it no longer needs. The contract cannot be ended. Another firm would pay 70% of the rent for the machine. What is the best step?',
    correct: 'Let it to the other firm with the consent of the lessor',
    wrong: [
      err('Stop paying, as the machine is of no use any more', 'Took the rents for a price of use.', 'They are due by contract, used or not.', true),
      err('Sell the machine to the other firm at its book value', 'Sold what belongs to somebody else.', 'The lessor is the owner.'),
      err('Refuse the offer, as 70% does not cover the rent', 'Compared with a rent that must be paid anyway.', 'Without a sub-lessee nothing comes in at all.'),
    ],
    why: 'The full rent is lost in any case. A sub-lease brings 70% of it back.',
  },
  {
    stem: 'A baker has compared a lease with buying and used the average cost of capital of 14% for both. Loans cost 9% after tax. The oven will be used in any case. What do you say to the rate?',
    correct: 'Use 9%, as rents and instalments are both fixed by contract',
    wrong: [
      err('Keep 14%, as every decision needs the average cost of capital', 'Used one rate for all questions.', '14% holds the risk of the bakery. Rents and instalments do not share it.', true),
      err('Use the average of 9% and 14%, as this is fair to both ways', 'Made up a remedy.', 'A middle rate belongs to neither.'),
      err('Use no rate, as both ways run for the same years', 'Forgot that payments fall on different days.', 'A rent today and one in five years do not weigh the same.'),
    ],
    why: 'The average cost of capital answers whether the oven is worth having. This has been settled here.',
  },
  {
    stem: 'A trader asks: “If I lease, do I lose the depreciation?” The rent is ₹ 2 lakh a year, depreciation would be ₹ 1.6 lakh. Which answer is complete?',
    correct: 'You lose the tax saved on ₹ 1.6 lakh and gain the tax saved on ₹ 2 lakh',
    wrong: [
      err('You lose ₹ 1.6 lakh of cash each year and save ₹ 2 lakh of tax', 'Took depreciation for cash.', 'It only lowers the tax bill.', true),
      err('You lose nothing, as the lessee writes the thing off as well', 'Gave the deduction to both sides.', 'Only the owner may write the thing off.'),
      err('You gain the tax saved on both sums', 'Added two savings that exclude each other.', 'Rents go with leasing, and depreciation goes with owning.'),
    ],
    why: 'Each way has its own deduction. Buying on loan adds the interest.',
  },
  {
    stem: 'A lessor writes in its brochure: “Leasing is always cheaper, as the whole rent saves tax. Under a loan, only the interest does.” What is missing?',
    correct: 'An owner also deducts depreciation, and may sell the thing',
    wrong: [
      err('Nothing, as the paying back of a loan saves no tax', 'Checked only one half.', 'This is true, but depreciation takes its place.', true),
      err('That rents save tax only in the first year', 'Made up a limit.', 'Every rent is a deduction in its own year.'),
      err('That a loan costs a firm no interest at all after tax', 'Went too far.', 'The tax bears only a part of the interest.'),
    ],
    why: 'Over the whole life, an owner deducts interest and the loss in value. Neither way wins by its nature.',
  },
  {
    stem: 'A firm would lease a machine for four years. Its machine shop needs it for ten. The rents after four years are not yet known. What should be added to the comparison with buying?',
    correct: 'What the machine costs in years five to ten under each way',
    wrong: [
      err('Nothing, as only the first four years are fixed', 'Compared four years with ten.', 'The owner still has a machine after year four, and the lessee has none.', true),
      err('The rents of ten years at the price of today without discounting', 'Dropped the dates.', 'Later rents have to be discounted, and they may change.'),
      err('Only the tax on the rents of the first year', 'Picked out one small part.', 'All flows of both ways are needed.'),
    ],
    why: 'Both ways have to serve the same need for the same time. One can also set the value of the machine after four years against it.',
  },
];

type F = 'buy' | 'lease' | 'both' | 'none';
const PLACES: Record<F, Category> = {
  buy: { label: 'A cash flow of buying on loan only', means: 'This holds only for what the owner and borrower pays or saves.', chosen: 'Put it on the side of the buyer.' },
  lease: { label: 'A cash flow of leasing only', means: 'This holds only for what the lessee pays or saves.', chosen: 'Put it on the side of the lessee.' },
  both: { label: 'A future cash flow, the same in both cases', means: 'This holds only for cash that flows in the same way in either case.', chosen: 'Took it for a flow that both ways share.' },
  none: { label: 'No cash flow from now on', means: 'This holds only for sums that move no cash from now on.', chosen: 'Took it for a sum that moves no cash.' },
};
const FLOWS: Item<F>[] = [
  item('Tax saved on the interest of the loan', 'buy', 'both', 'Only the borrower pays this interest.'),
  item('Tax saved by writing the machine off', 'buy', 'lease', 'Depreciation belongs to the owner. The lessee gives it up.'),
  item('Price that a dealer will pay for the old machine at the end', 'buy', 'both', 'The lessee has to give the machine back.'),
  item('Tax saved on the rents', 'lease', 'both', 'Only the lessee pays rents.'),
  item('A management fee that the leasing company asks for on signing', 'lease', 'both', 'It is part of the price of the lease.'),
  item('Wages of the operator, whom the firm employs in any case', 'both', 'none', 'They are cash, but the choice does not change them.'),
  item('Sales of the goods that the machine will make', 'both', 'buy', 'The same machine makes the same goods, whoever owns it.'),
  item('A study of the market that was paid for last month', 'none', 'both', 'The money is gone, whatever is decided now.'),
  item('The depreciation charge itself, before thinking of tax', 'none', 'buy', 'It moves no cash. Only the tax it saves counts.'),
  item('Insurance of the machine, which by the contract the lessor bears', 'buy', 'both', 'The firm pays it only if it owns the machine.'),
  item('The part of each instalment that pays back the loan', 'buy', 'none', 'It saves no tax, but it is cash that a borrower pays.'),
  item('A deposit that the lessor holds and pays back at the end', 'lease', 'none', 'It is paid and returned under the lease only. The time between costs money.'),
  item('Power for the machine, at the same use under either way', 'both', 'lease', 'It has to be paid in any case.'),
  item('A share of head office cost that the books charge to the machine, with no new spending', 'none', 'both', 'No cash moves because of the decision.'),
];

const TERMS: [string, string][] = [
  ['Lessor', 'Owner who lets another use the thing for rent'],
  ['Sub-lease', 'Lease granted by somebody who has only hired the thing'],
  ['Finance lease', 'Lease that hands over nearly all risks and gains of ownership'],
  ['Operating lease', 'Lease that leaves most risks and gains with the owner'],
  ['Leveraged lease', 'Lease in which the lessor pays most of the price with a loan'],
  ['Net advantage of leasing', 'Cost of owning less cost of leasing, in money of today'],
  ['Residual value', 'What the thing is worth when the lease ends'],
  ['Depreciation tax shield', 'Tax that an owner saves by writing the thing off'],
  ['Interest tax shield', 'Tax that a borrower saves on the price of a loan'],
  ['Full payout lease', 'Lease whose rents give the lessor back its price and return'],
];

const RATE_FACTS: Fact[] = [
  fact('Rents fixed by contract are discounted at what a loan costs after tax.', 'Rents fixed by contract are discounted at what the shareholders expect.', 'A rent takes the place of an instalment and is as certain as one.'),
  fact('Discounted at its own rate after tax, a loan costs just the sum borrowed.', 'Discounted at its own rate after tax, a loan costs more than the sum borrowed.', 'Instalments less tax saved on interest are then worth the loan itself.'),
  fact('If interest saves no tax, the right rate for the rents is the full rate of the loan.', 'If interest saves no tax, the right rate for the rents is still the rate after tax.', 'A firm that pays no tax bears the whole interest.'),
  fact('A higher discount rate helps the way of paying whose payments lie later.', 'A higher discount rate helps the way of paying whose payments come first.', 'Late payments lose more weight.'),
  fact('With one rate after tax for all flows, the tax saved on interest is not a line of its own beside the price.', 'With one rate after tax for all flows, the tax saved on interest must be added as a line of its own beside the price.', 'It is inside the rate. A further line would count it twice.'),
  fact('Some firms discount the value left at the end at a higher rate than the rents.', 'The value left at the end is as certain as the rents, so no firm uses another rate for it.', 'Nobody knows today what the thing will fetch. A higher rate is one way to allow for this risk.'),
  fact('The average cost of capital helps to decide whether the thing is worth having.', 'The average cost of capital helps to decide between two payments fixed by contract.', 'It holds the risk of the business, and fixed payments do not share it.'),
  fact('If the payments of both ways have the same pattern, the rate hardly changes the choice.', 'If the payments of both ways have the same pattern, the rate decides the choice.', 'With payments in one proportion in every year, the smaller ones stay smaller at any rate.'),
  fact('A question may name the rate to use, and then this rate has to be used.', 'If a question names a rate, it should be replaced by the cost of the loan after tax.', 'The rule helps where the question leaves the rate open. A given rate is a fact of the case.'),
  fact('Flows after tax go with a rate after tax.', 'Flows after tax go with a rate before tax.', 'Else the tax saved on interest is left out.'),
];

const OWN: Fact[] = [
  fact('An owner may deduct depreciation and the interest on the loan, but not the paying back of the loan.', 'An owner may deduct the whole instalment of the loan.', 'The part that pays back the loan is no expense. Depreciation takes its place.'),
  fact('With depreciation on the written down value, more tax is saved in the early years than in the late ones.', 'With depreciation on the written down value, the same tax is saved in each year.', 'The charge falls from year to year with the value that is left.'),
  fact('A quicker depreciation lowers the cost of owning in money of today.', 'A quicker depreciation raises the cost of owning in money of today.', 'The same tax is saved, but sooner.'),
  fact('The value of the thing at the end lowers the cost of owning.', 'The value of the thing at the end raises the cost of owning.', 'The owner can sell it. A lessee cannot.'),
  fact('A sale above the written down value brings the owner less than its price, if the gain is taxed.', 'A sale above the written down value brings the owner more than its price, if the gain is taxed.', 'The tax on the gain has to be paid out of the price.'),
  fact('For a loan of the full price, the cost of owning before any tax saving is the price itself, if the loan is discounted at its own rate.', 'For a loan of the full price, the cost of owning before any tax saving is the sum of all instalments.', 'Instalments of later years have to be discounted, and this takes the interest out again.'),
  fact('A higher tax rate raises the tax saved by depreciation in each year.', 'A higher tax rate lowers the tax saved by depreciation in each year.', 'The saving is the charge times the tax rate.'),
  fact('Money spent on a repair by the owner is a cost of owning after its tax saving.', 'Money spent on a repair by the owner is a cost of leasing.', 'Under a lease in which the lessor sees to repairs, the firm does not pay for them.'),
];

const words: Template[] = [
  classifyTemplate({ id: 'V13.who-is-who-in-a-lease', conceptId: 'c1', difficulty: 'easy', cats: PARTIES, items: WHO, ask: 'Choose the right word.', hints: ['Who owns the thing, and from whom does the user hire it?'] }) as Template,
  classifyTemplate({ id: 'V13.what-kind-of-contract', conceptId: 'c1', difficulty: 'medium', cats: KINDS, items: CONTRACTS, ask: 'What kind of contract is this?', hints: ['Who owns the thing on the first day, and who at the end?', 'For how much of its life is it let?'] }) as Template,
  factTemplate({ id: 'V13.true-of-what-a-lease-gives', conceptId: 'c2', difficulty: 'easy', about: 'the gains and limits of leasing', facts: GIVES, hints: ['Think of who owns the thing all the time.'] }) as Template,
  sceneTemplate({ id: 'V13.reasons-for-and-against-a-lease', conceptId: 'c2', difficulty: 'complex', scenes: ARGUE, hints: ['Which cash does the firm pay or save because of the choice?'] }) as Template,
  classifyTemplate({ id: 'V13.which-flow-belongs-where', conceptId: 'c5', difficulty: 'easy', cats: PLACES, items: FLOWS, ask: 'A firm compares leasing a machine with buying it on loan. Where does this item belong?', hints: ['Would the firm have this cash flow if it chose the other way?'] }) as Template,
  matchTemplate({ id: 'V13.match-lease-words', conceptId: 'c1', difficulty: 'easy', intro: 'Match each term with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Start with the one you are sure of.'] }) as Template,
  statementsTemplate({ id: 'V13.three-statements-on-the-rate', conceptId: 'c7', difficulty: 'medium', about: 'the discount rate in a choice between lease and loan', facts: RATE_FACTS, hints: ['A lease takes the place of a loan.'] }) as Template,
  tfTemplate({ id: 'V13.tf-cost-of-owning', conceptId: 'c5', difficulty: 'medium', facts: OWN, hints: ['What does an owner pay, save and get back?'] }) as Template,
];
export const wordTemplates: Template[] = words.map(twoMarks);
