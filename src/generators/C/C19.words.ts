/**
 * C19 word templates: what a contract account takes (c1), plant (c2), certificates and retention (c3),
 * price terms (c4), profit on contracts under way (c5, c6), work in progress in the balance sheet (c7),
 * and where the accounting standard parts from the costing convention (c8). All from our own banks.
 */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, statementsTemplate, tfTemplate, type Fact } from './costing.shared';
import { twoMarks } from './C10.shared';

// ---------------------------------------------------------------- c1

const CONTRACT_FACTS: Fact[] = [
  fact('Each contract has an account of its own.', 'All contracts of a year share one account.', 'The contract is the cost unit, so its costs and its profit are kept apart.'),
  fact('Most costs of a contract are direct.', 'Most costs of a contract are overheads.', 'Work happens at one site for one customer, so even supervision there can be traced to the contract.'),
  fact('Site supervision is a direct cost of the contract.', 'Site supervision is an office overhead shared by all contracts.', 'A supervisor who works at one site works for that contract alone.'),
  fact('A contract often runs over more than one accounting year.', 'A contract always ends within the accounting year.', 'Large works take long, which is why profit on unfinished work becomes a question.'),
  fact('Payments to a sub-contractor are charged to the contract.', 'Payments to a sub-contractor are left out of the contract account.', 'The sub-contractor does part of the same work, so the bill is a direct expense.'),
  fact('Contract costing is a form of job costing for large work done at a site.', 'Contract costing is a form of process costing for large output.', 'Work is done to the order of one customer, as with a job, only on a bigger scale and away from the works.'),
  fact('Head office costs are shared among contracts on a fair basis.', 'Head office costs are charged in full to the largest contract.', 'No single contract causes them, so they are apportioned.'),
  fact('Materials left at the site at the year end are carried down.', 'Materials left at the site at the year end are part of the cost of work done.', 'They have not been used in the work yet.'),
  fact('Wages owed at the year end are charged to the contract.', 'Wages owed at the year end wait for the year in which they are paid.', 'The work has been done, whether or not the workers have been paid.'),
];

const trueContract = factTemplate({
  id: 'C19.true-contract-costing', conceptId: 'c1', difficulty: 'easy', about: 'contract costing', facts: CONTRACT_FACTS,
  hints: ['Think of a bridge or a building: one site, one customer, a long time.'],
});

const whereItGoes = classifyTemplate({
  id: 'C19.place-in-contract-account',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    debit: { label: 'Debit the Contract Account', means: 'The debit side holds the costs put into the contract.' },
    credit: { label: 'Credit the Contract Account, no loss or profit', means: 'This credit is for things that leave the contract, or are carried down, at cost.' },
    pl: { label: 'Credit the Contract Account and charge the loss to profit and loss', means: 'This is for cost that was lost and is not a cost of building.' },
    none: { label: 'No entry; a note is enough', means: 'No entry is made only where the contractor has spent nothing.' },
  },
  ask: 'How is this treated in the contractor’s cost books?',
  conventions: ['The Contract Account is kept at the contractor’s cost.'],
  hints: ['Did the contractor spend money? Did it go into the work, leave it, or vanish?'],
  items: [
    item('Cement bought and delivered straight to the site.', 'debit', 'none', 'It is a material cost of this contract, though it never passed through the store.'),
    item('The bill of a firm hired to do the electrical work of the building.', 'debit', 'none', 'Sub-contracted work is a direct expense.'),
    item('Rent of a crane hired for this site.', 'debit', 'credit', 'Hire charges are a direct expense of the contract.'),
    item('Steel brought in from another contract of the same firm.', 'debit', 'credit', 'The contract that receives material is debited, and the one that gives it is credited.'),
    item('The architect’s fee for drawings of this work.', 'debit', 'none', 'It is spent for this contract alone.'),
    item('Bricks sent back to the store because too many had been ordered.', 'credit', 'pl', 'They leave the contract at cost, and the store takes them in.'),
    item('Steel moved from this contract to another contract of the firm.', 'credit', 'pl', 'The other contract is debited with the same cost.'),
    item('Sand still lying unused at the site on the last day of the year.', 'credit', 'debit', 'It is carried down to the next year at cost.'),
    item('Pipes stolen from the site one night.', 'pl', 'credit', 'A theft is not a cost of building, so it does not stay in the contract.'),
    item('Timber destroyed by a fire at the site, not insured.', 'pl', 'debit', 'An accidental loss goes to the Costing Profit and Loss Account.'),
    item('Surplus tiles sold at the site for less than they had cost.', 'pl', 'credit', 'The cost leaves the contract; the cash and the loss are recorded outside it.'),
    item('Doors supplied free by the customer, with no change in the contract price.', 'none', 'debit', 'The contractor paid nothing for them, so there is no cost to record.'),
    item('Marble given by the customer to be fixed, at no charge to the contractor.', 'none', 'debit', 'It cost the contractor nothing; a note keeps track of it.'),
  ],
});

// ---------------------------------------------------------------- c2

const PLANT_FACTS: Fact[] = [
  fact('Hire paid for plant is a direct expense of the contract.', 'Hire paid for plant is shown as an asset of the contract.', 'The contractor pays for the use of the plant and does not own it.'),
  fact('Plant kept at a site for a short time is best charged by its depreciation.', 'Plant kept at a site for a short time must be debited at full cost.', 'It will move on to other contracts, so each bears only the time it used the plant.'),
  fact('If plant is debited at cost, its value at the year end is credited.', 'If plant is debited at cost, its depreciation is credited.', 'The difference between the two is the cost of using the plant.'),
  fact('Both ways of recording plant leave the same net charge.', 'Debiting plant at cost leaves a larger net charge than debiting depreciation.', 'Cost less value left is the same thing as depreciation.'),
  fact('Plant returned to the store is credited at its value on that day.', 'Plant returned to the store is credited at its first cost.', 'The contract must bear the wear that took place at its site.'),
  fact('Running costs of plant at the site are charged to the contract.', 'Running costs of plant at the site are added to the value of the plant.', 'Fuel and the driver’s wages are used up in the work.'),
  fact('A special machine used up on one contract is charged there in full, less scrap.', 'A special machine used up on one contract is shared among all contracts.', 'No other contract gets any use from it.'),
  fact('Plant destroyed by accident is written off outside the contract.', 'Plant destroyed by accident is a cost of the contract.', 'Its book value on that day is an abnormal loss, for the Costing Profit and Loss Account.'),
  fact('A machine moved between sites is charged to each for the time used.', 'A machine moved between sites is charged to the site where it ends the year.', 'Each contract bears its own use.'),
];

const truePlant = factTemplate({
  id: 'C19.true-plant-at-site', conceptId: 'c2', difficulty: 'medium', about: 'plant used on a contract', facts: PLANT_FACTS,
  hints: ['The contract should end up bearing the cost of using the plant, no more and no less.'],
});

// ---------------------------------------------------------------- c3 and c4

const CERTIFIED_FACTS: Fact[] = [
  fact('Work certified is valued at contract price.', 'Work certified is valued at the contractor’s cost.', 'The certificate states what the contractee has to pay for the work.'),
  fact('Work done but not certified is valued at cost.', 'Work done but not certified is valued at contract price.', 'No one has yet accepted it, so no profit is counted on it.'),
  fact('An architect or surveyor certifies the work done.', 'The contractor certifies the work done.', 'An independent expert protects the contractee, who pays on the certificate.'),
  fact('Retention money is work certified less the payment due on it.', 'Retention money is the contract price less the work certified.', 'It is the part of each certificate that is held back.'),
  fact('Retention money covers the contractee against defects.', 'Retention money is the contractor’s charge for late payment.', 'It is released when the work has proved sound.'),
  fact('Cash received may be less than the work certified.', 'Cash received always equals the work certified.', 'Part of each certificate is held back until later.'),
  fact('Cost of work certified is cost to date less cost of uncertified work.', 'Cost of work certified is the amount on the certificate.', 'The certificate carries contract price, which includes profit.'),
  fact('Cash from the contractee is credited to the Contractee’s Account.', 'Cash from the contractee is credited to the Contract Account.', 'Money received settles what the contractee owes. It is neither a cost nor a value of work.'),
  fact('A finished contract is credited with the full contract price.', 'A finished contract is credited with the cash received so far.', 'The whole price is then due from the contractee, whether paid or not.'),
  fact('Money held back is still owed to the contractor.', 'Money held back is a loss to the contractor.', 'It is paid after the agreed time if no defect appears.'),
];

const trueCertified = factTemplate({
  id: 'C19.true-certified-and-retention', conceptId: 'c3', difficulty: 'medium', about: 'work certified and retention money', facts: CERTIFIED_FACTS,
  hints: ['Who has accepted the work, and at what price?'],
});

const priceTerms = classifyTemplate({
  id: 'C19.kind-of-price-terms',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    fixed: { label: 'Fixed price contract', means: 'In a fixed price contract the price does not move, whatever the work costs.' },
    escalation: { label: 'Contract with an escalation clause', means: 'An escalation clause changes an agreed price when input prices move beyond a limit.' },
    plus: { label: 'Cost-plus contract', means: 'In a cost-plus contract the price is the allowed cost with an agreed profit on top.' },
    sub: { label: 'Sub-contract', means: 'A sub-contract passes part of the work to another firm.' },
  },
  ask: 'Which kind of contract is this?',
  hints: ['What decides the final price: a fixed sum, a change in input prices, or the cost itself?'],
  items: [
    item('The builder will be paid ₹ 40 lakh for the hostel, whatever it costs to build.', 'fixed', 'plus', 'The price is settled at the start and does not move.'),
    item('Cement becomes dearer, and the builder has to bear all of the rise.', 'fixed', 'escalation', 'With no clause to pass it on, the rise falls on the builder.'),
    item('Better planning saves the builder money, and the price stays as agreed.', 'fixed', 'plus', 'The saving belongs to the builder because the price does not follow cost.'),
    item('The agreed price rises if steel goes up by more than 5%.', 'escalation', 'fixed', 'The price follows the price of an input, beyond a limit.'),
    item('The price falls if the official wage rate drops by more than an agreed limit.', 'escalation', 'plus', 'Such a clause can work downwards as well.'),
    item('A three-year contract protects the builder if diesel prices jump.', 'escalation', 'plus', 'The agreed price is adjusted for a stated change in input prices.'),
    item('The contractee will pay audited cost and 12% of it.', 'plus', 'escalation', 'The price is cost with an agreed profit.'),
    item('Damage from a flood must be repaired at once, and nobody can estimate the cost.', 'plus', 'fixed', 'When cost cannot be estimated, price is best tied to actual cost.'),
    item('The contractee has the right to check the builder’s cost records before paying.', 'plus', 'escalation', 'The price depends on the cost, so the cost must be open to checking.'),
    item('The builder of a school gives the plumbing to a specialist firm.', 'sub', 'plus', 'Part of the work is passed on to another firm.'),
    item('A road builder pays another firm to put up the signals, and charges the bill to the contract.', 'sub', 'fixed', 'The other firm does part of the main contract.'),
  ],
});

const TERMS_FACTS: Fact[] = [
  fact('Cost-plus terms suit work whose cost cannot be estimated well.', 'Cost-plus terms suit work whose cost is known in advance.', 'With a known cost, a fixed price is simpler and safer for the customer.'),
  fact('Under cost-plus terms the contractor is safe from a loss.', 'Under cost-plus terms the contractor bears any overrun.', 'The allowed cost is paid back with a profit.'),
  fact('Cost-plus terms give the contractor little reason to save.', 'Cost-plus terms push the contractor to cut costs.', 'When profit is a percentage of cost, a higher cost brings a higher profit.'),
  fact('An escalation clause guards the contractor against dearer inputs.', 'An escalation clause guards the contractor against poor workmanship.', 'It covers changes in market prices, not waste or mistakes.'),
  fact('An escalation clause usually leaves a small rise to the contractor.', 'An escalation clause always passes on every rise in full.', 'A limit is set, and only the rise beyond it counts.'),
  fact('An escalation clause may also bring the price down.', 'An escalation clause can only push the price up.', 'If it is written both ways, a fall in input prices is shared too.'),
  fact('Small extra work is added to the same contract.', 'Extra work is always left out of the books.', 'Its cost is charged and the extra price is added; a large extra is best kept as a separate contract.'),
  fact('Cost allowed under cost-plus terms is agreed in advance.', 'Cost allowed under cost-plus terms is whatever the contractor spends.', 'The agreement says which costs count, so that waste is not paid for.'),
];

const trueTerms = factTemplate({
  id: 'C19.true-price-terms', conceptId: 'c4', difficulty: 'medium', about: 'the price terms of a contract', facts: TERMS_FACTS,
  hints: ['Ask who bears the risk when costs rise.'],
});

// ---------------------------------------------------------------- c5 to c8

const PROFIT_FACTS: Fact[] = [
  fact('Notional profit is worked out on the part of the work done.', 'Notional profit is worked out on the whole contract.', 'Estimated profit looks at the whole contract; notional profit looks at work to date.'),
  fact('By the convention, a loss to date is charged in full.', 'By the convention, only two-thirds of a loss to date is charged.', 'Caution holds back a profit that may not last, never a loss.'),
  fact('By the convention, no profit is taken if less than one-fourth is certified.', 'By the convention, one-third of profit is taken however little is certified.', 'It is too early to judge how the contract will end.'),
  fact('The convention cuts the profit taken for cash not received.', 'The convention cuts the profit taken for work not certified.', 'The share is multiplied by cash received ÷ work certified.'),
  fact('Near completion, estimated profit on the whole contract is used.', 'Near completion, the whole notional profit is taken.', 'The cost still to come can now be estimated well.'),
  fact('By the convention, all the profit left is taken in the year the work ends.', 'By the convention, two-thirds of the profit left is taken in the year the work ends.', 'The work is finished, so nothing need be held back against risk.'),
  fact('Profit not taken is held back in work in progress.', 'Profit not taken is paid to the contractee.', 'It is a reserve against what may still go wrong.'),
];

const ASSET_FACTS: Fact[] = [
  fact('Profit held back is taken off work in progress.', 'Profit held back is added to work in progress.', 'Work certified is at contract price, which holds profit not yet taken.'),
  fact('Cash received is deducted from work in progress.', 'Cash received is added to work in progress.', 'The contractee has already paid for that part.'),
  fact('Materials at the site are an asset of the contractor.', 'Materials at the site belong to work certified.', 'They have been bought but not used.'),
  fact('Plant at the site is shown at its depreciated value.', 'Plant at the site is shown at its first cost.', 'The year’s wear has been charged to the contract.'),
  fact('Work not certified appears in the balance sheet at cost.', 'Work not certified is left out of the balance sheet.', 'The money has been spent on work that will be billed later.'),
  fact('Wages owed for the site are a liability.', 'Wages owed for the site are taken off work in progress.', 'They are part of the cost of the work and are owed to the workers.'),
  fact('Work in progress holds the profit already taken.', 'Work in progress holds none of the profit already taken.', 'Cost of the work plus profit taken, less cash, is the amount of the asset.'),
  fact('Profit held back last year is credited to the contract this year.', 'Profit held back last year is debited to the contract this year.', 'It lowers the work in progress brought down, so it comes through as profit if the work ends well.'),
  fact('An advance larger than the work done is shown as a liability.', 'An advance larger than the work done is shown as profit.', 'The contractor still owes work for that money.'),
];

const trueAsset = factTemplate({
  id: 'C19.true-contract-balance-sheet', conceptId: 'c7', difficulty: 'medium', about: 'a contract in the contractor’s balance sheet', facts: ASSET_FACTS,
  hints: ['What has the contractor spent or earned that has not been paid for yet?'],
});

const STANDARD_FACTS: Fact[] = [
  fact('The standard takes profit in step with the stage of completion.', 'The standard takes one-third or two-thirds of the profit.', 'Fixed fractions are a costing convention, not a rule of the standard.'),
  fact('The standard does not cut profit for cash not received.', 'The standard cuts profit in the ratio of cash to work certified.', 'Payments and advances often do not match the work done.'),
  fact('The standard shows an expected loss on the whole contract at once.', 'The standard spreads an expected loss over the life of the contract.', 'A loss that is already foreseen must not be put off.'),
  fact('The standard needs a reliable estimate before any profit is taken.', 'The standard allows profit even if the outcome cannot be estimated.', 'Until then, revenue is taken only up to the cost likely to be recovered.'),
  fact('Cost to date ÷ total cost is one way to measure the stage.', 'Cash received ÷ contract price is one way to measure the stage.', 'Surveys and physical progress may be used too, but receipts do not measure work.'),
  fact('Companies under Ind AS follow Ind AS 115 for contracts.', 'Companies under Ind AS follow the one-third rule for contracts.', 'Ind AS 115 covers revenue from customers; AS 7 applies to entities that do not follow Ind AS.'),
  fact('AS 7 applies to contractors that do not follow Ind AS.', 'AS 7 applies to the customers who order the work.', 'It is a standard for the accounts of the contractor.'),
  fact('The costing convention is still used to answer costing questions.', 'The costing convention has replaced the standard in published accounts.', 'Published accounts follow the standard; the convention lives on in cost books and exam problems.'),
  fact('Under the standard, material not yet used is left out of the stage of work.', 'Under the standard, material lying at the site raises the stage of work.', 'Cost counts towards the stage only when it reflects work performed.'),
];

const trueStandard = factTemplate({
  id: 'C19.true-accounting-standard', conceptId: 'c8', difficulty: 'medium', about: 'the accounting standard on construction contracts', facts: STANDARD_FACTS,
  hints: ['The standard asks how much work has been done and whether the outcome can be estimated.'],
});

const threeProfit = statementsTemplate({
  id: 'C19.three-statements-profit',
  conceptId: 'c8',
  difficulty: 'complex',
  about: 'profit on unfinished contracts, under the costing convention and under the accounting standard (AS 7)',
  facts: [...PROFIT_FACTS, ...STANDARD_FACTS],
  hints: ['See first whether a statement speaks of the costing convention or of the standard.'],
});

const threeAccount = statementsTemplate({
  id: 'C19.three-statements-contract-account',
  conceptId: 'c7',
  difficulty: 'complex',
  about: 'contract accounts and the balance sheet',
  facts: [...ASSET_FACTS, ...CERTIFIED_FACTS, ...PLANT_FACTS],
  hints: ['Take each statement alone: cost or contract price, asset or charge?'],
});

const tfContract = tfTemplate({
  id: 'C19.tf-contracts',
  conceptId: 'c1',
  difficulty: 'easy',
  facts: [...CONTRACT_FACTS, ...CERTIFIED_FACTS.slice(0, 4), ...TERMS_FACTS.slice(0, 2)],
  hints: ['One site, one customer, one account.'],
});

export const wordTemplates: Template[] = [
  ...[trueContract, whereItGoes, truePlant, trueCertified, priceTerms, trueTerms, trueAsset, trueStandard, threeProfit, threeAccount].map((t) => twoMarks(t)),
  tfContract,
];
