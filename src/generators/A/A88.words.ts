/** A88 word templates: provide or disclose, legal and constructive obligations, measurement, Ind AS 37 against AS 29, and cases to judge. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './A84.shared';

const TERMS: [string, string][] = [
  ['Provision', 'A liability of uncertain timing or amount'],
  ['Contingent liability', 'A duty that is only possible, or that will probably cost nothing'],
  ['Contingent asset', 'A possible gain that waits for an uncertain event'],
  ['Constructive obligation', 'A duty that a company created by its own conduct or word'],
  ['Onerous contract', 'A contract whose unavoidable costs exceed what it brings'],
  ['Restructuring', 'A planned programme that changes the scope of a business or the way it is run'],
  ['Expected value', 'All outcomes weighed by their chances'],
  ['Unwinding of the discount', 'The yearly growth of a provision through the passage of time'],
  ['Virtually certain', 'The test for recording money to be got back'],
  ['Probable', 'More likely than not'],
];

// ---------------------------------------------------------------- c1: provide, disclose, or do nothing

type Do = 'prov' | 'cont' | 'none' | 'other';
const DOES = {
  prov: { label: 'A provision is made', means: 'This needs a present duty from a past event, a probable outflow and a reliable estimate.' },
  cont: { label: 'It is disclosed as a contingent liability', means: 'This is for a duty that is only possible, or a present one that will probably cost nothing or cannot be measured.' },
  none: { label: 'Nothing is recorded or disclosed', means: 'This is right if there is no duty yet, or if the chance of an outflow is remote.' },
  other: { label: 'It is an ordinary liability, and not a provision', means: 'Trade payables and accruals have little doubt about time or amount.' },
} as const;
const DO_ITEMS: Item<Do>[] = [
  item('Repairs under warranty of goods sold before the year-end. Some claims are sure to come.', 'prov', 'cont', 'The sale created the duty, and for all goods taken together an outflow is probable.'),
  item('A lawsuit over an accident of last year. Lawyers expect to lose and can estimate the damages.', 'prov', 'cont', 'A loss is more likely than not, and it can be measured.'),
  item('A fine for a law broken before the year-end. The amount is not yet fixed, but can be estimated.', 'prov', 'other', 'The breach has happened, so the fine is owed whatever the company does now.'),
  item('A guarantee given by a company under AS 29 for the loan of another company, which has gone bankrupt before the year-end.', 'prov', 'cont', 'A payment under the guarantee has become probable.'),
  item('Damage to a river caused in the year, which a law in force requires the company to repair.', 'prov', 'none', 'The damage is done, and the law leaves no choice.'),
  item('A guarantee given by a company under AS 29 for the loan of a sound company. A default is unlikely, but not remote.', 'cont', 'prov', 'The duty exists, but an outflow is not probable.'),
  item('A lawsuit that the company will probably win, though a loss is not remote.', 'cont', 'none', 'A loss is possible and not probable, so a note is enough.'),
  item('A demand for customs duty under appeal. Advisers think that the appeal will probably succeed.', 'cont', 'prov', 'A payment is possible and not probable.'),
  item('A present duty whose amount cannot be estimated reliably, which is extremely rare.', 'cont', 'prov', 'Without a reliable estimate it cannot be recorded, so it is disclosed.'),
  item('Smoke filters that the law requires from next year. None has been fitted yet.', 'none', 'prov', 'The company could still change the way it works. Nothing is owed until the filters come.'),
  item('A new lining for a furnace, needed in two years’ time.', 'none', 'prov', 'No duty to anyone exists. The company could sell the furnace.'),
  item('Losses that a branch is expected to make next year.', 'none', 'prov', 'Future losses come from no past event. They are a sign that assets may have to be tested for impairment.'),
  item('A lawsuit without any merit. The chance of a loss is remote.', 'none', 'cont', 'A remote chance needs no note.'),
  item('Materials received and invoiced before the year-end, but not yet paid.', 'other', 'prov', 'The amount and the date are known. This is a trade payable.'),
  item('Power used in March, for which the bill comes in April.', 'other', 'prov', 'The amount is known closely. This is an accrual.'),
];

// ---------------------------------------------------------------- c2: legal, constructive, or none

type Ob = 'legal' | 'con' | 'no' | 'asset';
const OBS = {
  legal: { label: 'A legal obligation', means: 'It comes from a contract, from legislation or from another operation of law.' },
  con: { label: 'A constructive obligation', means: 'The company has led others to expect, by its practice or its word, that it will act.' },
  no: { label: 'No obligation at the year-end', means: 'The company can still avoid the outflow, or has told nobody who relies on it.' },
  asset: { label: 'A contingent asset, and no obligation', means: 'It is about money that may come in.' },
} as const;
const OB_ITEMS: Item<Ob>[] = [
  item('A written warranty given with each pump sold', 'legal', 'con', 'It is a term of the contract of sale.', 'A written warranty on goods sold'),
  item('A licence that requires a mine to be filled after use, where digging has begun', 'legal', 'con', 'The terms of the licence bind the company.', 'A licence to refill a mine that is in use'),
  item('A law that makes makers of batteries pay for the disposal of those sold already', 'legal', 'con', 'The duty comes from legislation.', 'A law on disposing of batteries sold'),
  item('A court order to pay damages', 'legal', 'con', 'A court can enforce it.', 'A court order to pay damages'),
  item('Refunds that a shop gives to all unhappy customers. No law asks for them, but everybody knows of the practice', 'con', 'legal', 'The practice lets customers expect a refund.', 'A well-known practice of refunds that no law asks for'),
  item('A published policy to clean up all land that the company pollutes, in a country without such a law. The company has always kept to it', 'con', 'no', 'The policy and its record let others rely on it.', 'A published policy to clean up polluted land'),
  item('A detailed plan to close a plant, announced to its workers before the year-end', 'con', 'no', 'The workers can expect that the plan will be carried out.', 'A detailed plan to close a plant, told to its workers'),
  item('Free repairs after the end of the warranty, which the company has given for years and has advertised', 'con', 'legal', 'The contract has ended, but buyers have come to rely on the repairs.', 'Repairs long given after the end of the warranty'),
  item('A decision of the board to close a plant, which has been told to nobody', 'no', 'con', 'A decision alone lets nobody expect anything, and the board may change its mind.', 'A secret decision to close a plant'),
  item('A plan to train staff for a new tax law, with no training given yet', 'no', 'legal', 'Until the training takes place nothing is owed.', 'Training of staff for a new law, not yet given'),
  item('An overhaul of aircraft that the law requires every three years, due next year', 'no', 'legal', 'The company could sell the aircraft before that date.', 'An overhaul required by law next year'),
  item('Costs of a campaign that the company needs next year to keep its customers', 'no', 'con', 'These are costs of running the business in the future.', 'A sales campaign needed next year'),
  item('A claim for damages that the company has brought against a supplier', 'asset', 'legal', 'Money may come in if the court agrees.', 'A claim that the company has brought against a supplier'),
  item('An insurance claim that the insurer is still disputing', 'asset', 'no', 'The company may receive money, and nothing is owed by it.', 'An insurance claim that is in dispute'),
];

// ---------------------------------------------------------------- facts

const MEASURE: Fact[] = [
  fact('A provision is the best estimate of what it takes to settle the duty at the year-end.', 'A provision is the highest sum that settling the duty may cost.', 'Caution is no reason for a provision that is too high.'),
  fact('For many like items the outcomes are weighed by their chances.', 'For many like items the most likely single outcome is used.', 'In a large group each outcome will occur in its share.'),
  fact('For a single duty the most likely outcome may be the best estimate.', 'For a single duty the lowest outcome is the best estimate.', 'Other outcomes are looked at as well, and may move the estimate.'),
  fact('A gain on the expected sale of an asset is left out of a provision.', 'A gain on the expected sale of an asset is deducted from a provision.', 'The gain is recorded when the asset is sold.'),
  fact('A provision is measured before tax.', 'A provision is measured after the tax that it saves.', 'The tax effect is dealt with by the standard on income taxes.'),
  fact('Money to be got back is an asset of its own in the balance sheet.', 'Money to be got back is deducted from the provision in the balance sheet.', 'The company still owes the whole sum. Only the expense may be shown net.'),
  fact('An asset for money to be got back may not exceed the provision.', 'An asset for money to be got back may exceed the provision.', 'A company does not record a gain from having a duty.'),
  fact('A provision that is no longer needed is reversed.', 'A provision that is no longer needed is kept for other uses.', 'Provisions are reviewed at each year-end and brought to the best estimate.'),
  fact('A provision for warranties may be used for warranties alone.', 'A provision for warranties may be used to meet the cost of a lawsuit.', 'Otherwise the effect of two different events would be hidden.'),
  fact('Evidence that comes after the year-end is used in the estimate.', 'Evidence that comes after the year-end is left out of the estimate.', 'It helps to show what was owed on the last day of the year.'),
  fact('A probable gain from a lawsuit is not recorded as income.', 'A probable gain from a lawsuit is recorded as income.', 'It is recorded once it is virtually certain.'),
];

const COMPARE: Fact[] = [
  fact('Ind AS 37 defines the term constructive obligation.', 'AS 29 defines the term constructive obligation.', 'AS 29 has no such term. It says that duties may also come from normal practice, custom and a wish to keep good relations.'),
  fact('Ind AS 37 discounts a provision if the effect of time is material.', 'AS 29 discounts every provision if the effect of time is material.', 'AS 29 discounts only decommissioning, restoration and similar liabilities within the cost of property, plant and equipment.'),
  fact('Under Ind AS 37 a contingent asset is disclosed in the notes if an inflow is probable.', 'Under AS 29 a contingent asset is disclosed in the notes if an inflow is probable.', 'AS 29 keeps it out of the financial statements. It is usually mentioned in the report of the board.'),
  fact('AS 29 calls a provision a liability that needs a substantial degree of estimation.', 'Ind AS 37 calls a provision a liability that needs a substantial degree of estimation.', 'Ind AS 37 speaks of a liability of uncertain timing or amount.'),
  fact('Ind AS 37 names a formal plan and its announcement as conditions for a restructuring.', 'AS 29 names a formal plan and its announcement as conditions for a restructuring.', 'AS 29 refers to the general conditions for a provision.'),
  fact('Ind AS 37 says which costs belong to the cost of fulfilling a contract.', 'AS 29 says which costs belong to the cost of fulfilling a contract.', 'Since April 2022 Ind AS 37 names extra costs and a share in other direct costs. AS 29 has no such list.'),
  fact('AS 29 frees small and medium-sized companies from some disclosures.', 'Ind AS 37 frees small and medium-sized companies from some disclosures.', 'The relief covers the movement and the description of provisions.'),
  fact('Both standards record money to be got back only if it is virtually certain.', 'AS 29 records money to be got back as soon as it is probable.', 'On reimbursements the two standards agree.'),
  fact('Both standards forbid a provision for future operating losses.', 'AS 29 allows a provision for future operating losses.', 'No past event has created such a duty.'),
  fact('Under both standards probable means more likely than not.', 'Under AS 29 probable means almost certain.', 'The two standards use the same test for an outflow.'),
];

// ---------------------------------------------------------------- cases

const SCENES: Scene[] = [
  {
    stem: 'On 20 March 2027 the board of a company under Ind AS decided to close a plant and approved a detailed plan. It told the workers on 15 April 2027. The accounts were approved on 30 May 2027. What is done in the accounts for the year ended 31 March 2027?',
    correct: 'No provision, but the plan is disclosed if it is material',
    wrong: [
      err('A provision, as the board decided before the year-end', 'Took a decision for a duty.', 'On 31 March nobody outside the board could expect the closing.', true),
      err('A provision, as the workers knew before the approval', 'Took the date of approval as the test.', 'The announcement has to come before the year-end.'),
      err('Nothing at all, as the closing belongs to the next year', 'Left out the disclosure.', 'It is an event after the reporting period, and readers should know of a material one.'),
    ],
    why: 'A decision alone creates no constructive obligation. The plan has to be started, or announced to those affected, before the year-end.',
  },
  {
    stem: 'A company under Ind AS has a claim of ₹ 40,00,000 against a supplier. On 31 March 2027 its lawyers think that it will probably win. What does it do?',
    correct: 'It discloses a contingent asset, and records no income',
    wrong: [
      err('It records ₹ 40,00,000 as other income of the year', 'Recorded a gain that is only probable.', 'Income is recorded once it is virtually certain.', true),
      err('It does nothing, as gains are never mentioned', 'Left out the disclosure.', 'Under Ind AS 37 a probable inflow is described in the notes.'),
      err('It deducts ₹ 40,00,000 from its trade payables', 'Set a claim off against a debt.', 'The claim is not yet an asset.'),
    ],
    why: 'A contingent asset is not recorded. If an inflow is probable, it is disclosed. Once it is virtually certain, it is no longer contingent and is recorded.',
  },
  {
    stem: 'A company that follows AS 29 has brought a claim that it will probably win. Where may a reader expect to find a mention of it?',
    correct: 'In the report of the board, and not in the accounts',
    wrong: [
      err('In the notes to the accounts, with an estimate', 'Used the rule of Ind AS 37.', 'AS 29 does not have contingent assets disclosed in the financial statements.', true),
      err('In the balance sheet, among other current assets', 'Recorded an uncertain gain.', 'It is not an asset until it is virtually certain.'),
      err('In profit and loss, as an item shown apart', 'Recorded an uncertain gain as income.', 'The gain may never come.'),
    ],
    why: 'AS 29 keeps contingent assets out of the financial statements. They are usually mentioned in the report of the approving authority if an inflow is probable.',
  },
  {
    stem: 'A law requires a factory to fit smoke filters by 31 December 2026. On 31 March 2027 the company has not fitted them and has gone on working. Fines are probable. What is provided for?',
    correct: 'The expected fines, and not the cost of the filters',
    wrong: [
      err('The cost of the filters, as the law requires them', 'Provided for a cost of the future.', 'The company could still stop using the factory. The filters are an asset when they are fitted.', true),
      err('Both the expected fines and the cost of the filters', 'Provided for both.', 'Only the breach has happened. The fitting has not.'),
      err('Nothing, as no authority has asked for a fine yet', 'Waited for a demand.', 'The breach is the event that creates the duty, and a fine is probable.'),
    ],
    why: 'The breach of the law is a past event, so probable fines are provided for. Fitting filters is a future act that the company can avoid.',
  },
  {
    stem: 'An oil company has polluted land for years in a State where no law asked for a clean-up. On 31 March 2027 it is virtually certain that a law to be passed in April will require it, for old damage too. What is done on 31 March 2027?',
    correct: 'A provision for the clean-up of the damage done so far',
    wrong: [
      err('No provision, as there is no law on 31 March 2027', 'Waited for the law.', 'A law that is virtually certain counts as a legal duty.', true),
      err('A provision for all damage until the land is given up', 'Provided for damage of the future.', 'Only damage already done is covered.'),
      err('A note only, as the cost can be measured in April', 'Took a present duty for a possible one.', 'An outflow is probable, and in nearly all cases an estimate can be made.'),
    ],
    why: 'The pollution is the past event. It creates a duty once a law that covers it is virtually certain.',
  },
  {
    stem: 'A company expects its branch in the hills to lose ₹ 30,00,000 next year. The manager wants a provision, to be careful. What is right?',
    correct: 'No provision, but the assets of the branch are tested for impairment',
    wrong: [
      err('A provision of ₹ 30,00,000, as the loss is probable and can be measured', 'Overlooked the past event.', 'The loss comes from trading that has not taken place.', true),
      err('A contingent liability of ₹ 30,00,000 in the notes to the accounts', 'Took a future loss for a possible duty.', 'Nobody is owed anything.'),
      err('A provision of ₹ 15,00,000, as a careful middle way between the two views', 'Looked for a compromise.', 'Either there is a duty from a past event or there is none.'),
    ],
    why: 'Future operating losses are never provided for. They are a sign that the assets of the branch may be worth less than their carrying amount.',
  },
  {
    stem: 'A furnace needs a new lining every five years. The present one is three years old. The accountant sets aside one-fifth of the cost of the next lining each year as a provision. Is this right?',
    correct: 'No, as no duty to reline exists apart from the company’s own plans',
    wrong: [
      err('Yes, as three-fifths of the lining have been used up by now', 'Took wear for a duty.', 'Wear of the present lining is shown by depreciating it over five years.', true),
      err('Yes, as the cost can be foreseen and estimated closely', 'Overlooked that a duty is needed.', 'A reliable estimate alone is not enough.'),
      err('No, as the whole cost has to be provided for in the first year', 'Moved the provision to an earlier date.', 'No provision is made in any year.'),
    ],
    why: 'The company could sell the furnace or stop using it. The lining is depreciated over its life, and the new one is an asset when it is bought.',
  },
  {
    stem: 'A company under Ind AS admits that its product hurt a customer. It will pay ₹ 9,00,000. Its insurer has agreed to pay ₹ 10,00,000 for the case, and this is virtually certain. What is shown in the balance sheet?',
    correct: 'A provision of ₹ 9,00,000 and an asset of ₹ 9,00,000',
    wrong: [
      err('A provision of ₹ 9,00,000 and an asset of ₹ 10,00,000', 'Recorded a gain from the claim.', 'The asset may not exceed the provision.', true),
      err('Nothing, as the insurer bears the whole of the cost', 'Set one off against the other.', 'The company owes the customer the whole sum, even if the insurer should fail.'),
      err('An asset of ₹ 1,00,000 as the net result of the case', 'Showed the net gain.', 'The two are shown apart, and no gain is recorded.'),
    ],
    why: 'The duty to the customer is recorded in full. The insurance money is a separate asset, up to the amount of the provision.',
  },
  {
    stem: 'A company under Ind AS can cancel an order for steel without paying anything. The price agreed is now ₹ 5,00,000 above the market price. What provision is needed?',
    correct: 'None, as the order can be cancelled free of charge',
    wrong: [
      err('₹ 5,00,000, as the steel will cost more than its market price', 'Overlooked the way out.', 'The least cost that cannot be avoided is nil.', true),
      err('₹ 2,50,000, as the company may or may not cancel', 'Weighed two acts that the company chooses itself.', 'A cost that can be avoided is not provided for.'),
      err('None, but ₹ 5,00,000 is disclosed as a contingent liability', 'Took a free choice for a possible duty.', 'The company does not have to pay unless it wants the steel.'),
    ],
    why: 'A contract is onerous only as far as its costs cannot be avoided. Here the company can walk away.',
  },
  {
    stem: 'A company under Ind AS has to put right a serious fault in one machine that it built for a customer. The most likely cost is ₹ 10,00,000, if the first attempt succeeds. But there is a real chance that a second or third attempt will be needed. What is the best estimate?',
    correct: 'Somewhat more than ₹ 10,00,000, as the other outcomes cost more',
    wrong: [
      err('Exactly ₹ 10,00,000, as the most likely outcome always decides', 'Stopped at the most likely outcome.', 'For a single duty the other outcomes are looked at too. Here they are mostly higher.', true),
      err('₹ 30,00,000, as three attempts are the worst that can happen', 'Took the worst case.', 'Caution does not allow a provision above the best estimate.'),
      err('Nil, as the cost is known only after the first attempt', 'Waited for certainty.', 'The fault exists, and the cost can be estimated.'),
    ],
    why: 'For a single duty the most likely outcome is the starting point. If the other outcomes are mostly higher or mostly lower, the best estimate is higher or lower as well.',
  },
  {
    stem: 'A company that follows AS 29 built a depot on leased land. When the lease ends after 20 years, it has to remove the depot and restore the land. The estimated cost is included in the cost of the depot. At what amount is the provision made?',
    correct: 'At present value, as such duties are an exception in AS 29',
    wrong: [
      err('At the full sum, as AS 29 never allows discounting', 'Overlooked the exception.', 'Decommissioning, restoration and similar liabilities in the cost of an asset are discounted.', true),
      err('At nil, as the land is restored only after 20 years', 'Waited for the payment.', 'Building the depot is the past event that creates the duty.'),
      err('At one-twentieth of the sum, with as much added each year', 'Built up the provision year by year.', 'The duty exists in full once the depot stands.'),
    ],
    why: 'AS 29 does not discount provisions, except for decommissioning, restoration and similar liabilities that are recognised as part of the cost of property, plant and equipment. Ind AS 37 comes to the same result here.',
  },
  {
    stem: 'On 10 March 2027 a company under Ind AS announced that it will sell its paper division as a going business. It is still looking for a buyer on 31 March 2027. The sale will cost ₹ 8,00,000. What is provided for on that day?',
    correct: 'Nothing, as there is no binding agreement to sell',
    wrong: [
      err('₹ 8,00,000, as the plan was announced before the year-end', 'Used the test for closing a plant.', 'A sale needs another party. Until there is a binding agreement, the company can change its mind.', true),
      err('₹ 8,00,000, less the gain expected from the sale', 'Set an expected gain off as well.', 'There is no duty yet, and gains on a sale are never set off against a provision.'),
      err('Nothing, but ₹ 8,00,000 is a contingent liability', 'Took a plan for a possible duty.', 'Nobody can ask for this money, not even possibly.'),
    ],
    why: 'For the sale of an operation, Ind AS 37 sees no obligation before a binding sale agreement, even if the decision has been made public.',
  },
  {
    stem: 'A company had provided ₹ 6,00,000 for a lawsuit. In January 2027 it won the case for good. In February 2027 a fire caused repairs of ₹ 5,00,000. The finance head wants to charge the repairs to the provision. What is right for 2026-27?',
    correct: 'The provision is reversed, and the repairs are an expense',
    wrong: [
      err('The repairs are charged to the provision, and ₹ 1,00,000 is reversed', 'Used a provision for another purpose.', 'This would hide two different events, although profit is the same.', true),
      err('The provision is kept for later lawsuits, and the repairs are an expense', 'Kept a provision without a duty.', 'The case is over, so nothing is owed.'),
      err('The provision is kept, and the repairs are charged when next year begins', 'Moved a cost to the next year.', 'The fire took place in 2026-27.'),
    ],
    why: 'A provision may be used only for the cost for which it was made. If no payment is probable any more, it is reversed.',
  },
  {
    stem: 'A company that follows AS 29 has moved out of a rented office. The lease cannot be ended for four years, at a rent of ₹ 6,00,000 a year. The office is let to another firm for those years at ₹ 2,00,000 a year. What provision is needed?',
    correct: '₹ 16,00,000, the rent less what the other firm pays',
    wrong: [
      err('₹ 24,00,000, as the whole rent has to be paid', 'Left out the money from the other firm.', 'What is provided for is the net cost that cannot be avoided.', true),
      err('₹ 4,00,000, as a provision covers the next year only', 'Looked one year ahead.', 'The company is bound for all four years.'),
      err('Nil, as rent is an expense of the year in which it is paid', 'Overlooked that the lease has become onerous.', 'The office is of no more use to the company, but the rent is owed.'),
    ],
    why: 'The lease costs more than it brings, and there is no way out. So it is an onerous contract: 4 × (₹ 6,00,000 − ₹ 2,00,000). AS 29 does not discount this sum. Under Ind AS most leases are in the balance sheet already, and the asset is tested for impairment.',
  },
];

const ALL_FACTS: Fact[] = [
  ...MEASURE,
  fact('A contingent liability is not recorded in the balance sheet.', 'A contingent liability is recorded in the balance sheet at a small sum.', 'It is described in the notes, unless an outflow is remote.'),
  fact('A provision needs a present duty that comes from a past event.', 'A provision may be made for any cost that is expected next year.', 'Costs of the future can be avoided, so nobody is owed them today.'),
  fact('It is not necessary to know who will be paid under a provision.', 'A provision needs the name of the person who will be paid.', 'The duty may be owed to the public at large, or to buyers who are not known yet.'),
];

export const wordTemplates: Template[] = [
  matchTemplate({ id: 'A88.match-terms', conceptId: 'c1', difficulty: 'easy', intro: 'Match each term on provisions with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Start with the term you are surest of.'] }),
  classifyTemplate({ id: 'A88.provide-or-disclose', conceptId: 'c1', difficulty: 'easy', cats: DOES, items: DO_ITEMS, ask: 'How is this treated in the accounts of the year?', hints: ['Is there a duty from a past event? Is a payment probable, possible or remote?'] }),
  classifyTemplate({ id: 'A88.kind-of-obligation', conceptId: 'c2', difficulty: 'easy', cats: OBS, items: OB_ITEMS, ask: 'What is this under Ind AS 37?', hints: ['Can a court enforce it? If not, does anyone rely on the company?'] }),
  pickTemplate({
    id: 'A88.pick-the-obligation', conceptId: 'c2', difficulty: 'medium', cats: OBS, items: OB_ITEMS,
    asks: { legal: 'Which of these is a legal obligation on 31 March 2027?', con: 'Which of these is a constructive obligation under Ind AS 37 on 31 March 2027?', no: 'Which of these creates no obligation and no asset on 31 March 2027, not even a contingent one?' },
    hints: ['Look for a contract or a law, then for a practice or a promise that others rely on.'],
  }),
  factTemplate({ id: 'A88.true-on-measurement', conceptId: 'c5', difficulty: 'medium', about: 'measuring and using provisions', facts: MEASURE, hints: ['A provision should be neither too low nor too high.'] }),
  factTemplate({ id: 'A88.compared-with-as-29', conceptId: 'c8', difficulty: 'medium', about: 'Ind AS 37 and AS 29', facts: COMPARE, hints: ['The three conditions for a provision are the same. Look for discounting, plans and disclosure.'] }),
  sceneTemplate({ id: 'A88.judge-the-case', conceptId: 'c7', difficulty: 'complex', scenes: SCENES, hints: ['Look for the past event. Could the company still avoid the payment on the last day of the year?'] }),
  statementsTemplate({ id: 'A88.statements-on-differences', conceptId: 'c8', difficulty: 'complex', about: 'Ind AS 37 and AS 29', facts: COMPARE, hints: ['Take each statement by itself. Which of the two standards does it speak of?'] }),
].map(twoMarks);
export const tfTemplates: Template[] = [twoMarks(tfTemplate({ id: 'A88.tf-provisions', conceptId: 'c3', difficulty: 'easy', facts: ALL_FACTS, hints: ['Is there a duty from a past event, and what is the best estimate of it?'] }))];
