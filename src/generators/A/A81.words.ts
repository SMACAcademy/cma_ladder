/** A81 word templates: classes of general insurance, terms, where items stand, rules on reserves and claims, and cases to judge. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './company.shared';

const terms = matchTemplate({
  id: 'A81.match-terms',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each term of general insurance with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Premium', 'price that a customer pays for cover'],
    ['Reinsurance ceded', 'a part of the risk passed on to another insurer'],
    ['Reinsurance accepted', 'risk taken over from another insurer'],
    ['Claim intimated', 'loss that a customer has reported'],
    ['Reserve for unexpired risk', 'premium kept back for cover that is still to run'],
    ['Incurred but not reported', 'loss that has happened but that the insurer has not yet heard of'],
    ['Surveyor', 'expert who assesses the amount of a loss'],
    ['Salvage', 'value of damaged goods that the insurer takes over'],
    ['Premium deficiency', 'expected cost of the cover still to run that is above the premium kept for it'],
  ],
  hints: ['To cede is to give away.'],
});

const principles = matchTemplate({
  id: 'A81.match-principles',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each case with the principle of insurance behind it.',
  heads: ['Principle', 'Case'],
  pairs: [
    ['Utmost good faith', 'an owner has to tell the insurer that fireworks are stored in the cellar'],
    ['Insurable interest', 'a passer-by cannot insure the shop of a stranger'],
    ['Indemnity', 'goods insured for ₹ 10 lakh suffer a loss of ₹ 3 lakh, and ₹ 3 lakh is paid'],
    ['Subrogation', 'after paying for a damaged car, the insurer claims from the driver who caused it'],
    ['Contribution', 'two insurers cover the same warehouse and share the loss'],
    ['Proximate cause', 'the insurer asks which event really led to the loss before it pays'],
    ['Mitigation of loss', 'the owner of a burning store has to call for help as if nothing were insured'],
  ],
  hints: ['Who may insure, what has to be told, how much is paid, and who bears it in the end?'],
});

type C = 'fire' | 'marine' | 'misc' | 'life';
const classes = classifyTemplate<C>({
  id: 'A81.class-of-insurance',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    fire: { label: 'Fire', means: 'The Fire Revenue Account takes policies against damage to buildings and goods by fire and similar events.' },
    marine: { label: 'Marine', means: 'The Marine Revenue Account takes policies on ships and on goods on their way.' },
    misc: { label: 'Miscellaneous', means: 'This account takes general insurance that is neither fire nor marine, such as motor and health.' },
    life: { label: 'None of these, as it is life insurance', chosen: 'Took it for life insurance.', means: 'Life insurance pays on death or at an agreed age, and has accounts of its own.' },
  },
  ask: 'To which Revenue Account of a general insurer does the premium belong?',
  hints: ['What may be lost: a building, a ship or its cargo, or something else?'],
  items: [
    item('A policy on a spinning mill against damage by fire', 'fire', 'misc', 'The risk is fire on land.'),
    item('A policy on stock in a warehouse against fire and lightning', 'fire', 'marine', 'The goods are stored, not on their way.'),
    item('A policy on the hull of a cargo ship', 'marine', 'misc', 'Hull insurance is a part of marine insurance.'),
    item('A policy on tea on its way by sea to Europe', 'marine', 'fire', 'Cargo insurance is a part of marine insurance.'),
    item('A policy on machinery during its transport by rail', 'marine', 'misc', 'Cargo insurance covers goods in transit by land too.'),
    item('A policy on a car against damage and claims of others', 'misc', 'life', 'Motor insurance is a line of miscellaneous business.'),
    item('A policy that pays the hospital bills of a family', 'misc', 'life', 'Health insurance sold by a general insurer is miscellaneous business.'),
    item('A policy against burglary in a jeweller’s shop', 'misc', 'fire', 'Burglary is neither fire nor marine.'),
    item('A policy against dishonesty of the cashiers of a company', 'misc', 'life', 'It is called fidelity insurance and belongs to miscellaneous business.'),
    item('A policy that pays a sum when the insured person reaches 60 or dies before', 'life', 'misc', 'It is an endowment policy. A life insurer sells it.'),
    item('A policy that pays the family a fixed sum if the insured person dies within 20 years', 'life', 'misc', 'It is term insurance on a life.'),
  ],
});

type P = 'prem' | 'claim' | 'oper' | 'pl';
const places = classifyTemplate<P>({
  id: 'A81.place-of-an-item',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    prem: { label: 'Premium earned (net)', means: 'This line holds premium of the year after reinsurance and the change in the reserve for unexpired risk.' },
    claim: { label: 'Claims incurred (net)', means: 'This line holds losses of the year with the costs of settling them, after reinsurance.' },
    oper: { label: 'Operating expenses of the insurance business', means: 'This line holds the costs of running the insurance business, but not commission or claims.' },
    pl: { label: 'Profit and Loss Account, not a Revenue Account', chosen: 'Took it out of the Revenue Account.', means: 'The Profit and Loss Account holds what belongs to the shareholders’ funds, and tax.' },
  },
  ask: 'In which line of a general insurer’s accounts does this item stand?',
  hints: ['Is it a price for cover, a loss, a running cost, or something that concerns the shareholders only?'],
  items: [
    item('Increase in the reserve for unexpired risk', 'prem', 'claim', 'The reserve keeps back premium, so its change adjusts the premium.'),
    item('Premium on reinsurance ceded', 'prem', 'oper', 'It is deducted from premium in the same schedule.'),
    item('Premium on reinsurance accepted', 'prem', 'claim', 'It is premium for risks taken over.'),
    item('Fee of the surveyor who assessed a fire', 'claim', 'oper', 'The cost of settling a claim is a part of it.'),
    item('Legal costs of a disputed claim', 'claim', 'oper', 'Costs that arise from a claim are added to claims.'),
    item('Estimate for losses that have happened but have not been reported', 'claim', 'prem', 'The losses fell in this year, so they are claims incurred.'),
    item('Value of damaged goods taken over by the insurer', 'claim', 'prem', 'Salvage lowers the loss on the claim.'),
    item('Salaries of the staff who sell and service policies', 'oper', 'claim', 'It is a running cost of the insurance business.'),
    item('Rent of the branch offices', 'oper', 'pl', 'It is needed for the insurance business.'),
    item('Advertising for motor policies', 'oper', 'pl', 'It is spent to get insurance business.'),
    item('Interest on investments of the shareholders’ funds', 'pl', 'prem', 'It has nothing to do with the policies.'),
    item('Provision for income tax', 'pl', 'oper', 'Tax is worked on the result of the whole company.'),
    item('Interim dividend', 'pl', 'oper', 'It is an appropriation of profit.'),
  ],
});

const reserves: readonly Fact[] = [
  fact('The reserve for unexpired risk is needed because policies run on after the year end.', 'The reserve for unexpired risk is needed because customers pay their premiums late.', 'Premium is taken in advance, and cover for part of it falls in the next year.'),
  fact('The opening reserve for unexpired risk raises the premium earned of the year.', 'The opening reserve for unexpired risk lowers the premium earned of the year.', 'It was kept back for risks that were carried in this year, so it is now set free.'),
  fact('Unearned premium can be worked out by the days that each policy still has to run.', 'Unearned premium can be worked out only as a fixed percentage of all premium.', 'By days is the more exact way. A percentage of net premium is a simple estimate.'),
  fact('An additional reserve for unexpired risk is kept if the management thinks the normal one too low.', 'An additional reserve for unexpired risk has to be kept each year by every insurer.', 'It is a matter of judgement. In a question it is made only if the question says so.'),
  fact('The reserve for unexpired risk is worked on net premium, after reinsurance.', 'The reserve for unexpired risk is worked on gross premium, before reinsurance ceded.', 'The insurer does not carry the risk that it has passed on.'),
  fact('Premium that is outstanding on policies in force counts as premium of the year.', 'Premium that is outstanding on policies in force counts only when it is received.', 'Accounts of an insurer are kept on the accrual basis.'),
  fact('A premium deficiency arises when the expected claims and costs of the cover still to run are above the premium kept for it.', 'A premium deficiency arises when customers have paid less premium than last year.', 'A loss that can be foreseen on existing policies is provided for now.'),
  fact('Premium on reinsurance ceded is shown in full, and the commission on it separately.', 'Premium on reinsurance ceded is shown after deducting the commission on it.', 'Premium and commission have schedules of their own.'),
];
const reserveTrue = factTemplate({ id: 'A81.true-on-unexpired-risk', conceptId: 'c3', difficulty: 'medium', about: 'premium and the reserve for unexpired risk', facts: reserves, hints: ['The reserve keeps back premium of risks still to come.'] });

const claimFacts: readonly Fact[] = [
  fact('Claims reported but not yet accepted are counted among claims outstanding.', 'Claims reported but not yet accepted are left out until they are accepted.', 'Prudence asks for it. The insurer will probably have to pay.'),
  fact('Fees of surveyors for claims are a part of claims incurred.', 'Fees of surveyors for claims are a part of operating expenses.', 'They arise from the claim.'),
  fact('Claims incurred include losses that have happened but have not been reported.', 'Claims incurred include only losses that have been reported.', 'The losses fell in this year, so an estimate is charged now.'),
  fact('Claims recovered from reinsurers lower claims incurred.', 'Claims recovered from reinsurers are shown as other income.', 'Claims are shown net of what reinsurers bear.'),
  fact('Claims outstanding at the start of the year are deducted from claims paid.', 'Claims outstanding at the start of the year are added to claims paid.', 'They were charged to the last year.'),
  fact('A claim on reinsurance accepted is a claim of the insurer that has taken over the risk.', 'A claim on reinsurance accepted is an operating expense of the insurer that has taken over the risk.', 'It has earned the premium and bears the loss.'),
  fact('The expected value of salvage lowers claims if it is almost certain to be received.', 'The expected value of salvage is added to claims.', 'What the damaged goods bring in reduces the loss.'),
  fact('A loss of 20 March that is paid in May belongs to the year that ends on 31 March.', 'A loss of 20 March that is paid in May belongs to the year that begins on 1 April.', 'The date of the loss decides, not the date of payment.'),
];
const claimTrue = statementsTemplate({ id: 'A81.statements-on-claims', conceptId: 'c4', difficulty: 'medium', about: 'the claims of a general insurer', facts: claimFacts, hints: ['Think of the year in which the loss happened and of who bears it.'] });

const law: readonly Fact[] = [
  fact('A general insurer prepares separate Revenue Accounts for fire, marine and miscellaneous business.', 'A general insurer prepares one Revenue Account for all its business.', 'Readers can then see which class of business earns money.'),
  fact('The law asks an insurer to keep funds of policyholders and of shareholders apart.', 'The law allows an insurer to mix funds of policyholders and of shareholders.', 'Premiums are held for the policies. Section 11 of the Insurance Act asks for separate funds.'),
  fact('From the year 2026-27 insurers prepare accounts under Ind AS, unless the regulator has given them a year more.', 'From the year 2026-27 insurers are free to choose between Ind AS and the older standards.', 'The change is compulsory. Only a delay of one year could be asked for.'),
  fact('In the first two years under Ind AS insurers also give figures in the forms of 2024.', 'In the first two years under Ind AS insurers are not allowed to publish figures in the forms of 2024.', 'Readers can compare both. The figures in the forms B-RA, B-PL and B-BS are put on the website of the insurer.'),
  fact('A Revenue Account is still prepared after the change to Ind AS.', 'A Revenue Account is no longer prepared after the change to Ind AS.', 'The regulations of 2026 keep a Revenue Account for the policyholders’ funds.'),
  fact('The insurance regulator issues the formats for the accounts of insurers.', 'The Reserve Bank issues the formats for the accounts of insurers.', 'The Insurance Regulatory and Development Authority of India sets them by regulations.'),
  fact('An insurer prepares a Receipts and Payments Account by the direct method.', 'An insurer prepares its cash flow statement by the indirect method.', 'The regulator allows only the direct method, which lists what was received and what was paid.'),
  fact('Ind AS 117 deals with insurance contracts.', 'Ind AS 117 deals with leases.', 'It is the standard on insurance contracts. Leases are in Ind AS 116.'),
];
const lawTrue = statementsTemplate({ id: 'A81.statements-on-the-rules', conceptId: 'c1', difficulty: 'complex', about: 'the accounts of general insurers in December 2026', facts: law, hints: ['Whose money is it, and what changed with the year 2026-27?'] });

const commissionFacts: readonly Fact[] = [
  fact('Commission on reinsurance ceded is received by the insurer that passes on the business.', 'Commission on reinsurance ceded is paid by the insurer that passes on the business.', 'It has found the customer, so the reinsurer pays for the business.'),
  fact('Commission on reinsurance accepted is a cost of the insurer that takes over the business.', 'Commission on reinsurance accepted is income of the insurer that takes over the business.', 'It pays the insurer that sent the business.'),
  fact('The Revenue Account shows commission net of what is received on reinsurance ceded.', 'The Revenue Account shows commission received on reinsurance ceded as premium.', 'Commission has a schedule of its own, in which the sum received is deducted.'),
  fact('Commission to agents is shown apart from operating expenses.', 'Commission to agents is included in operating expenses.', 'Commission has its own line and its own schedule.'),
  fact('Salaries of the claims department are operating expenses, while a surveyor’s fee for one claim is a part of claims.', 'Salaries of the claims department and a surveyor’s fee for one claim are both operating expenses.', 'A cost that arises directly from a claim goes with the claim.'),
  fact('Expenses that have nothing to do with insurance business are charged to the Profit and Loss Account.', 'Expenses that have nothing to do with insurance business are spread over the Revenue Accounts.', 'The Revenue Accounts show the result of insurance only.'),
];
const commissionTf = tfTemplate({ id: 'A81.tf-commission-and-expenses', conceptId: 'c5', difficulty: 'easy', facts: commissionFacts, hints: ['Commission goes to the one who brings the business.'] });
const commissionTrue = factTemplate({ id: 'A81.true-on-commission-and-expenses', conceptId: 'c5', difficulty: 'medium', about: 'commission and expenses of a general insurer', facts: commissionFacts, hints: ['Commission goes to the one who brings the business.'] });

const scenes: Scene[] = [
  {
    stem: 'A factory burns down on 28 March 2026. The owner tells the insurer on 6 April. The insurer closes its accounts for the year to 31 March 2026 in May and estimates the loss at ₹ 60 lakh. What does it do in these accounts?',
    correct: 'It adds ₹ 60 lakh to claims incurred',
    wrong: [err('Nothing, as the claim was reported in April', 'Went by the date of the report.', 'The loss happened within the year.', true), err('It mentions the loss in a note only', 'Took it for an event of the next year.', 'The fire was before the year end. The estimate is charged.'), err('It adds ₹ 60 lakh to the reserve for unexpired risk', 'Took it for a risk still to come.', 'The loss has already happened.')],
    why: 'It is a loss of the year that had not been reported by its end. Claims incurred include an estimate for such losses.',
  },
  {
    stem: 'An insurer covers a refinery for ₹ 900 lakh and passes on 60% of the risk to a reinsurer. A fire causes a loss of ₹ 200 lakh. How much stands in claims incurred (net) of the first insurer?',
    correct: '₹ 80 lakh',
    wrong: [err('₹ 200 lakh', 'Left out the reinsurance.', 'The reinsurer bears 60% of each loss.', true), err('₹ 120 lakh', 'Took the part of the reinsurer.', 'The first insurer keeps 40%.'), err('₹ 360 lakh', 'Took 40% of the sum insured.', 'The loss counts, not the cover.')],
    why: 'The first insurer pays ₹ 200 lakh to the owner and recovers ₹ 120 lakh from the reinsurer.',
  },
  {
    stem: 'The accountant of an insurer adds interest of ₹ 35 lakh to the Fire Revenue Account. It came from investments of the shareholders’ funds. What is wrong?',
    correct: 'It belongs to the Profit and Loss Account',
    wrong: [err('It should be spread over all Revenue Accounts', 'Took it for income of the policies.', 'The money does not come from premiums.', true), err('It should be deducted from commission', 'Looked for a line to net it against.', 'Interest has nothing to do with commission.'), err('Nothing, as all income of an insurer goes to a Revenue Account', 'Put all income in one place.', 'Funds of policyholders and shareholders are kept apart.')],
    why: 'Income follows the fund. What the shareholders’ money earns goes straight to the Profit and Loss Account.',
  },
  {
    stem: 'In a question the opening reserve for unexpired risk includes an additional reserve of ₹ 40 lakh. The question says only that the closing reserve is 50% of the net premium. How is the ₹ 40 lakh treated?',
    correct: 'It is set free as part of the opening reserve, and no new one is made',
    wrong: [err('It is carried forward unchanged to the next year', 'Made a reserve that nobody asked for.', 'An additional reserve is a decision of each year.', true), err('It is credited to the Profit and Loss Account', 'Took it for a free reserve of the shareholders.', 'It came out of premium and goes back to premium.'), err('It is ignored, as it belongs to last year', 'Left it out.', 'The whole opening reserve is income of this year.')],
    why: 'The opening reserve comes in as a whole. A new additional reserve is made only if the insurer decides so.',
  },
  {
    stem: 'An insurer has net premium of ₹ 500 lakh in its first year and claims paid of ₹ 180 lakh. The manager calls ₹ 320 lakh the profit before expenses. Which two things are missing first of all?',
    correct: 'Reserve for unexpired risk and claims outstanding',
    wrong: [err('Reinsurance ceded and reinsurance accepted', 'Overlooked that premium is given net.', 'Net premium is after reinsurance.', true), err('Income tax and interim dividend', 'Went to the end of the Profit and Loss Account.', 'These come after the operating profit.'), err('Capital reserve and catastrophe reserve', 'Took appropriations for costs.', 'They do not change the result of the year.')],
    why: 'A part of the premium is for next year’s risk, and a part of this year’s losses has not been paid yet.',
  },
  {
    stem: 'Fire business shows an operating profit of ₹ 90 lakh and marine business an operating loss of ₹ 40 lakh. An owner asks why the loss is not simply hidden in one total. What is the reason for separate accounts?',
    correct: 'They show which class of business earns and which loses',
    wrong: [err('Tax is worked separately on each class', 'Took the split for a tax rule.', 'Tax is worked on the result of the company.', true), err('Each class has shareholders of its own', 'Took departments for companies.', 'The company has one body of shareholders.'), err('Losses of marine business may never be set against profits of fire', 'Took separate accounts for a ban.', 'The Profit and Loss Account adds all results.')],
    why: 'The risks differ, and so do premiums and losses. Separate Revenue Accounts show each result, and the Profit and Loss Account adds them.',
  },
  {
    stem: 'An insurer sells a policy for one year on 1 January 2026 for ₹ 36,500 and works by days. How much of the premium is earned by 31 March 2026?',
    correct: '₹ 9,000',
    wrong: [err('₹ 36,500', 'Took the cash.', 'Cover runs until the end of December.', true), err('₹ 27,500', 'Took the unearned part.', 'That is for the 275 days still to run.'), err('₹ 18,250', 'Used 50%.', 'The insurer works by days.')],
    why: 'January, February and March have 90 days. 36,500 × 90 ÷ 365 = 9,000.',
  },
  {
    stem: 'A customer’s goods worth ₹ 30 lakh are damaged by water. The insurer pays the full value and takes over the goods. It is almost certain to sell them for ₹ 4 lakh. What is the claim cost?',
    correct: '₹ 26 lakh',
    wrong: [err('₹ 30 lakh', 'Left out the damaged goods.', 'What they bring in lowers the loss.', true), err('₹ 34 lakh', 'Added the value of the goods.', 'It is money that comes back.'), err('₹ 4 lakh', 'Took the value of the goods alone.', 'It is only a part of what was paid.')],
    why: 'Salvage that is almost certain to be received is deducted from the claim.',
  },
];
const judged = sceneTemplate({ id: 'A81.judge-the-case', conceptId: 'c7', difficulty: 'complex', scenes, hints: ['Whose risk is it, whose money is it, and in which year did it happen?'] });

type Q = 'src' | 'cl' | 'pr' | 'as';
const sheet = classifyTemplate<Q>({
  id: 'A81.place-in-the-balance-sheet',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    src: { label: 'Sources of funds', means: 'Capital, reserves and borrowings are the sources of funds.' },
    cl: { label: 'Current liabilities', means: 'This head holds what is owed to customers, agents and other insurers, with claims outstanding.' },
    pr: { label: 'Provisions', means: 'This head holds the reserve for unexpired risk and provisions such as that for tax.' },
    as: { label: 'Investments and other assets', means: 'These are the uses of funds.' },
  },
  ask: 'Under which head of a general insurer’s Balance Sheet does this item stand, in form B-BS of the regulations of 2024?',
  hints: ['Is it a source of funds, a debt, an amount set aside, or something that the insurer owns?'],
  items: [
    item('Equity share capital', 'src', 'cl', 'The owners have provided it.'),
    item('Balance of profit in the Profit and Loss Account', 'src', 'pr', 'It is a part of reserves and surplus.'),
    item('Bonds issued by the insurer', 'src', 'cl', 'Borrowings stand among the sources of funds in this form.'),
    item('Claims outstanding', 'cl', 'pr', 'They are owed for losses that have happened.'),
    item('Balances due to other insurers for reinsurance', 'cl', 'as', 'It is a debt from day-to-day business.'),
    item('Commission due to agents', 'cl', 'pr', 'It is owed for policies that have been sold.'),
    item('Premium received in advance', 'cl', 'src', 'Cover has not begun, so the money is owed to customers.'),
    item('Reserve for unexpired risk', 'pr', 'cl', 'It is set aside for risks still to come and stands under provisions.'),
    item('Provision for tax', 'pr', 'cl', 'It is an amount set aside.'),
    item('Government securities held', 'as', 'src', 'Insurers invest their funds until claims have to be paid.'),
    item('Premium outstanding from agents', 'as', 'cl', 'It is money still to come in.'),
    item('Claims recoverable from reinsurers', 'as', 'cl', 'The reinsurers owe it.'),
  ],
});

export const wordTemplates: Template[] = [terms, principles, classes, places, reserveTrue, claimTrue, lawTrue, commissionTrue, sheet, judged].map(twoMarks);
export const tfTemplates: Template[] = [commissionTf].map(twoMarks);
