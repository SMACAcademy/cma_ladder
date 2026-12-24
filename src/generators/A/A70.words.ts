/** A70 word templates: kinds of debentures, the law, the entry for each kind of issue, collateral, writing off, and cases to judge. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './A70.shared';

const KIND_FACTS: Fact[] = [
  fact('A holder of debentures is a creditor of the company.', 'A holder of debentures is a member of the company.', 'Debentures are borrowed money, and shares are ownership.'),
  fact('Interest on debentures is due even in a year of loss.', 'Interest on debentures is due only if the company has made a profit.', 'Interest is a charge for borrowed money. Dividends depend on profits.'),
  fact('Debenture stock and bonds are debentures in the eyes of the Companies Act, 2013.', 'Debenture stock and bonds are shares in the eyes of the Companies Act, 2013.', 'The definition covers any instrument of a company that is evidence of a debt.'),
  fact('Unsecured papers that show a debt of a company can be debentures.', 'Only papers that carry a charge on assets can be debentures.', 'The definition asks for a debt. A charge on the assets is not needed.'),
  fact('Debentures may be issued at a discount.', 'Debentures may not be issued at a discount, just like shares.', 'The ban on a discount in section 53 of the Act is about shares.'),
  fact('Holders of partly convertible debentures get shares for a part of the value and money for the rest.', 'Holders of partly convertible debentures choose between shares and money for the whole value.', 'The terms of issue divide the face value into two parts from the start.'),
  fact('A secured debenture gives its holder a claim on assets that are charged for it.', 'A secured debenture gives its holder a promise that the company will make profits.', 'If the company fails to pay, the charged assets can be sold for the holders.'),
  fact('Registered debentures are paid to the person whose name is in the company’s register.', 'Registered debentures are paid to whoever holds the paper.', 'For bearer debentures the paper itself is enough. For registered ones the entry in the register counts.'),
];
const kinds = factTemplate({ id: 'A70.true-about-debentures', conceptId: 'c1', difficulty: 'easy', about: 'debentures', facts: KIND_FACTS, hints: ['A debenture is a loan to the company.'] });

const TERMS = [
  ['Secured debentures', 'The debt has a charge on assets'],
  ['Convertible debentures', 'The debt can become shares'],
  ['Registered debentures', 'The holder’s name is in a register of the company'],
  ['Bearer debentures', 'Whoever has the paper is paid'],
  ['Zero-coupon debentures', 'There is no yearly interest, and the price of issue is far below the sum repaid'],
  ['Debentures issued as collateral', 'They only support a loan that the company has taken'],
  ['Debenture trustee', 'One person watches over the interests of all holders'],
  ['Coupon rate', 'The yearly interest as a percentage of the face value'],
  ['Discount on issue', 'The company receives less than the face value'],
  ['Premium on redemption', 'The company pays back more than the face value'],
] as const;
const terms = matchTemplate({ id: 'A70.match-term-and-meaning', conceptId: 'c1', difficulty: 'easy', intro: 'Match each term with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Begin with the term that you know best.'] });

const LAW_FACTS: Fact[] = [
  fact('Debentures that can be converted into shares need the approval of a special resolution.', 'Debentures that can be converted into shares need only the approval of the board.', 'They may bring in new members, so the present members decide at a general meeting.'),
  fact('A company may not issue debentures that carry voting rights.', 'A company may issue debentures that carry voting rights if its articles allow this.', 'Section 71 of the Act forbids it. Votes belong to members.'),
  fact('A debenture trustee must be appointed before debentures are offered to the public.', 'A debenture trustee must be appointed only after a default in paying interest.', 'The trustee is there to protect the holders from the first day.'),
  fact('An offer of debentures to more than 500 members needs a debenture trustee.', 'An offer of debentures to more than 50 members needs a debenture trustee.', 'Section 71 of the Act names an offer to the public, or to members exceeding five hundred.'),
  fact('Secured debentures must in general be redeemable within 10 years.', 'Secured debentures must in general be redeemable within 5 years.', 'The Rules set this limit from the date of issue.'),
  fact('Secured debentures of a company that builds infrastructure may run for up to 30 years.', 'Secured debentures of a company that builds infrastructure may run for up to 60 years.', 'Such projects need longer to earn back their cost, so the Rules allow more than the general 10 years.'),
  fact('If the company fails to redeem debentures on time, the holders can ask the Tribunal for an order to redeem them.', 'If the company fails to redeem debentures on time, the holders become members in place of being paid.', 'The Tribunal can direct the company to pay the principal and the interest due.'),
];
const law = factTemplate({ id: 'A70.true-about-the-law-on-debentures', conceptId: 'c1', difficulty: 'medium', about: 'the Companies Act, 2013 and its Rules on debentures', facts: LAW_FACTS, hints: ['Ask whom the rule protects: the members or the holders of debentures.'] });

type Entry = 'disc' | 'loss' | 'prem' | 'both';
const entry = classifyTemplate<Entry>({
  id: 'A70.entry-for-the-terms-of-issue',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    disc: { label: 'Dr. Bank and Discount on Issue; Cr. Debentures', chosen: 'Chose the entry for an issue below face value that is redeemed at par.', means: 'This entry shows less money coming in than is owed, and nothing extra payable at the end.' },
    loss: { label: 'Dr. Bank and Loss on Issue; Cr. Debentures and Premium on Redemption', chosen: 'Chose the entry for a premium on redemption without a premium on issue.', means: 'This entry shows an extra sum payable at the end, and no premium received now.' },
    prem: { label: 'Dr. Bank; Cr. Debentures and Securities Premium', chosen: 'Chose the entry for a premium on issue that is redeemed at par.', means: 'This entry shows a premium received now, and nothing extra payable at the end.' },
    both: { label: 'Dr. Bank and Loss on Issue; Cr. Debentures, Securities Premium and Premium on Redemption', chosen: 'Chose the entry for a premium on issue and on redemption.', means: 'This entry shows a premium received now, and an extra sum payable at the end.' },
  },
  ask: 'The money is received at once. Which entry records the issue?',
  hints: ['Two questions: does the company get more or less than the face value now, and will it pay more than the face value at the end?'],
  items: [
    item('Debentures of ₹ 100 are issued at ₹ 96 and will be redeemed at ₹ 100.', 'disc', 'loss', 'The ₹ 4 missing now is the only cost apart from interest.'),
    item('Debentures of ₹ 500 are issued at a discount of 5% and will be redeemed at par.', 'disc', 'prem', 'The holders pay ₹ 475 and get ₹ 500 back.'),
    item('Debentures are issued at 10% below their face value. The face value is repaid after four years.', 'disc', 'loss', 'The debt stands at the face value, and the difference is the discount.'),
    item('Debentures of ₹ 100 are issued at par and will be redeemed at ₹ 105.', 'loss', 'prem', 'The full ₹ 100 comes in, and ₹ 5 more is owed at the end.'),
    item('Debentures of ₹ 100 are issued at ₹ 95 and will be redeemed at ₹ 103.', 'loss', 'disc', 'The loss is ₹ 5 of discount and ₹ 3 of premium on redemption.'),
    item('Debentures are issued at a discount of 4% and will be redeemed at a premium of 6%.', 'loss', 'both', 'The loss is 10% of the face value, and 6% is owed as premium on redemption.'),
    item('Debentures of ₹ 100 are issued at ₹ 110 and will be redeemed at ₹ 100.', 'prem', 'both', 'The ₹ 10 above the face value goes to Securities Premium.'),
    item('Debentures of ₹ 500 are issued at a premium of 4%. The face value is repaid after six years.', 'prem', 'loss', 'The holders pay ₹ 520, of which ₹ 20 is a premium.'),
    item('Debentures of ₹ 100 are issued at ₹ 108 and will be redeemed at ₹ 103.', 'both', 'prem', 'The ₹ 8 received and the ₹ 3 payable are recorded apart, and not set off.'),
    item('Debentures are issued at a premium of 10% and will be redeemed at a premium of 5%.', 'both', 'loss', 'The premium received goes to Securities Premium, and the one payable is a loss on issue.'),
  ],
});

const COLLATERAL_FACTS: Fact[] = [
  fact('Debentures issued as collateral security carry no interest while the loan is repaid as agreed.', 'Debentures issued as collateral security carry interest from the day on which they are issued.', 'The lender earns interest on the loan. The debentures only stand behind it.'),
  fact('Debentures issued as collateral security bring no new money into the company.', 'Debentures issued as collateral security bring in money equal to their face value.', 'The money comes from the loan. The debentures are a further cover for the lender.'),
  fact('Debentures issued as collateral security come back to the company when the loan is repaid.', 'Debentures issued as collateral security are redeemed in cash when the loan is repaid.', 'Once the loan is gone, there is nothing left for them to secure.'),
  fact('A company may leave collateral debentures out of its journal and disclose them with the loan.', 'A company may leave collateral debentures out of its journal and need not disclose them.', 'Readers of the accounts should know what the lender holds as security.'),
  fact('If collateral debentures are recorded, Debenture Suspense Account is debited and Debentures Account is credited.', 'If collateral debentures are recorded, Bank Account is debited and Debentures Account is credited.', 'No money comes in for them, so a suspense account takes the debit.'),
  fact('Debenture Suspense Account is deducted from the collateral debentures in the notes to the Balance Sheet.', 'Debenture Suspense Account is added to the collateral debentures in the notes to the Balance Sheet.', 'The two cancel out, because the only real debt is the loan.'),
  fact('The holder of collateral debentures can use the rights under them if the company defaults on the loan.', 'The holder of collateral debentures can use the rights under them at any time.', 'Until a default the lender has only the rights of the loan agreement.'),
];
const collateral = factTemplate({ id: 'A70.true-about-collateral-security', conceptId: 'c5', difficulty: 'medium', about: 'debentures issued as collateral security for a loan', facts: COLLATERAL_FACTS, hints: ['How many debts does the company really have?'] });

const COST_FACTS: Fact[] = [
  fact('A loss charged to the Statement of Profit and Loss is spread by equal amounts if all debentures are redeemed together at the end.', 'A loss charged to the Statement of Profit and Loss is taken in the last year if all debentures are redeemed together at the end.', 'The same debt serves every year, so each year bears the same part.'),
  fact('If debentures are redeemed by yearly drawings, the loss can be written off in the ratio of the sums outstanding.', 'If debentures are redeemed by yearly drawings, the loss can be written off only in the year of the last drawing.', 'Years with more borrowed money then bear more of its cost.'),
  fact('A company may write the discount on issue of debentures off against Securities Premium, if section 52(2) applies to it.', 'A company may write the interest on debentures off against Securities Premium, if section 52(2) applies to it.', 'The section names expenses, commission and discount on an issue. Interest is charged to the Statement of Profit and Loss.'),
  fact('The loss that will be written off within the next twelve months is shown as a current asset.', 'The loss that will be written off within the next twelve months is shown as a current liability.', 'The part for later years is shown as a non-current asset.'),
  fact('The part of the loss that is charged to the Statement of Profit and Loss belongs under Finance Costs.', 'The part of the loss that is charged to the Statement of Profit and Loss belongs under Depreciation and Amortisation.', 'It is a cost of borrowing, like the interest. No asset is being used up.'),
  fact('Premium on Redemption of Debentures Account is shown as a liability until the debentures are redeemed.', 'Premium on Redemption of Debentures Account is shown as an asset until the debentures are redeemed.', 'It is a sum that the company has promised to pay on top of the face value.'),
  fact('A drawing at the end of a year lowers the ratio only from the next year on.', 'A drawing at the end of a year lowers the ratio for that year already.', 'The debentures drawn were outstanding for the whole of that year.'),
];
const cost = statementsTemplate({ id: 'A70.statements-on-the-loss-on-issue', conceptId: 'c7', difficulty: 'medium', about: 'the loss on issue of debentures in the books of a company that follows the Accounting Standards', facts: COST_FACTS, hints: ['Who has the use of the money, and in which year?'] });

const tf = tfTemplate({ id: 'A70.tf-debentures', conceptId: 'c1', difficulty: 'easy', facts: [...KIND_FACTS, LAW_FACTS[0]!, LAW_FACTS[1]!, COLLATERAL_FACTS[1]!], hints: ['A debenture is a debt of the company.'] });

const SCENES: Scene[] = [
  {
    stem: 'Debentures are issued at a premium of 5% and are redeemable at a premium of 5%. The accountant wants to record only the face value and the money received, as “the two premiums cancel out”. What is right?',
    correct: 'Record both: one adds to Securities Premium, and the other is a loss on issue',
    wrong: [
      err('Record neither, as the company gains and loses the same sum', 'Set two separate items against each other.', 'One is money received now. The other is a debt due years later.', true),
      err('Record only the premium received, as the other is not yet due', 'Left out a cost that is already certain.', 'The terms of issue bind the company from the start to pay it.'),
      err('Record only the premium payable, as the other is an income of the year', 'Took the premium received for income.', 'It is credited to Securities Premium.'),
    ],
    why: 'The premium received is a reserve with its own rules of use. The premium payable is a debt and a cost of the loan.',
  },
  {
    stem: 'A company pledged its own debentures of ₹ 20 lakh to a bank for a loan of ₹ 15 lakh. The company shows a debt of ₹ 35 lakh in its draft Balance Sheet. What is right?',
    correct: 'The debt is ₹ 15 lakh, with a note on the debentures given as security',
    wrong: [
      err('The debt is ₹ 35 lakh, as the bank holds both a loan and debentures', 'Counted the security as a second debt.', 'The bank has lent ₹ 15 lakh and can recover no more than what is due on it.', true),
      err('The debt is ₹ 20 lakh, as the debentures take the place of the loan', 'Took the debentures for the loan.', 'They only stand behind it.'),
      err('The debt is ₹ 5 lakh, as the loan is deducted from the debentures', 'Deducted the debt from its own security.', 'The loan of ₹ 15 lakh is still owed in full.'),
    ],
    why: 'Only the loan brought in money. The debentures are a cover that the bank may use after a default.',
  },
  {
    stem: 'Two companies each issue debentures of ₹ 10 lakh for five years at a discount of 5%. One redeems all at the end of the fifth year, the other by five equal yearly drawings. Both write the discount off in the ratio of the debentures outstanding. How do the charges of the first year compare?',
    correct: 'The company with drawings bears more, as its debt is largest in that year',
    wrong: [
      err('Both bear the same, as the discount and the years are the same', 'Looked only at the total.', 'The totals agree, but drawings move the use of the money to the early years.', true),
      err('The company with drawings bears less, as it repays sooner', 'Thought that early repayment lowers the first charge.', 'The first drawing comes at the end of the year. The later years become lighter.'),
      err('The company that redeems at the end bears more, as it owes more', 'Compared the debt of later years.', 'In the first year both owe ₹ 10 lakh. The ratio is what differs.'),
    ],
    why: 'With drawings the ratio is 5 : 4 : 3 : 2 : 1, so the first year bears one third. Without them it bears one fifth.',
  },
  {
    stem: 'A seller of a business is offered debentures of ₹ 100 at an issue price of ₹ 125. A debt of ₹ 5,00,000 is to be settled. The seller expects 5,000 debentures. How many are due?',
    correct: '4,000, because each debenture settles ₹ 125 of the debt',
    wrong: [
      err('5,000, because each debenture has a face value of ₹ 100', 'Divided by the face value.', 'Then ₹ 6,25,000 would be settled, which is more than the debt.', true),
      err('6,250, because the premium is added to the number', 'Raised the number by the premium.', 'A premium makes each debenture worth more, so fewer are needed.'),
      err('3,750, because the premium is taken off the number', 'Took 25% off 5,000.', 'Divide by the price: ₹ 5,00,000 ÷ ₹ 125.'),
    ],
    why: 'What counts between the two sides is the price at which the debentures are given.',
  },
  {
    stem: 'A company made a loss this year. A director proposes to skip the interest on its debentures and to carry it forward, as with a dividend on cumulative preference shares. What is right?',
    correct: 'The interest is due, as it is a charge and not a share of profit',
    wrong: [
      err('The interest can be carried forward, as there is no profit to pay it from', 'Treated interest like a dividend.', 'Holders of debentures are creditors and are paid whether or not there is a profit.', true),
      err('The interest can be skipped, as only a profitable year bears it', 'Took interest for a use of profit.', 'It is a cost of borrowed money.'),
      err('The interest is due only on secured debentures, as they have a charge', 'Tied the interest to the security.', 'Security helps to recover the debt. Every holder is owed interest on the terms of issue.'),
    ],
    why: 'Interest is owed on the terms of the debentures. If it is not paid, the holders can turn to the Tribunal.',
  },
  {
    stem: 'A company pays ₹ 45,000 to the holders of its debentures after deducting ₹ 5,000 as tax. The bookkeeper debits Debenture Interest with ₹ 45,000. What is right?',
    correct: 'The cost is ₹ 50,000, as the tax is a part of the holders’ interest',
    wrong: [
      err('The cost is ₹ 45,000, as this is what the holders received', 'Took the money paid for the cost.', 'The other ₹ 5,000 is paid as well: to the government, for the holders.', true),
      err('The cost is ₹ 45,000, and the tax is added to the income tax of the company', 'Took the tax for one on the company’s own profit.', 'It is a tax on the income of the holders.'),
      err('The cost is ₹ 55,000, as the tax comes on top of the interest', 'Added the tax to the full interest.', 'The tax is taken out of the interest of ₹ 50,000.'),
    ],
    why: 'The company owes the full interest. It pays a part of it to the government on behalf of the holders.',
  },
  {
    stem: 'Debentures of ₹ 100 are issued at ₹ 98, payable ₹ 30 on application, ₹ 38 on allotment and ₹ 30 on a call. After allotment, but before the call, an accountant credits Debentures with ₹ 68 for each. What is right?',
    correct: '₹ 70, as the discount of ₹ 2 is recorded with the allotment',
    wrong: [
      err('₹ 68, as only this much has been asked for so far', 'Left the discount out until the last instalment.', 'The discount is known when the debentures are allotted, and is recorded then.', true),
      err('₹ 100, as this is the face value of the debt', 'Credited the call before it was made.', 'The last ₹ 30 is credited when the call is made.'),
      err('₹ 66, as the discount of ₹ 2 is deducted from what was asked for', 'Took the discount off twice.', 'The instalments are already lower by the discount, so it is added back.'),
    ],
    why: '₹ 30 on application, ₹ 38 on allotment and the ₹ 2 of discount make ₹ 70. The call brings the account to ₹ 100.',
  },
  {
    stem: 'A company that follows Ind AS issues debentures at a discount. A trainee sets up Discount on Issue as an asset and writes it off by equal amounts. What is right for this company?',
    correct: 'The debentures are measured at amortised cost, and the discount raises the yearly interest',
    wrong: [
      err('The trainee is right, as Ind AS and the Accounting Standards agree on this', 'Carried the old treatment into Ind AS.', 'Under Ind AS 109 no such asset arises. The effective interest rate spreads the discount.', true),
      err('The whole discount is an expense of the first year, as it is lost at once', 'Charged the cost of several years to one.', 'The discount is a cost of the whole life of the loan.'),
      err('The discount is never charged, as it is no cash payment of the company', 'Took the discount for no cost at all.', 'More is repaid than was received, and this difference is a cost.'),
    ],
    why: 'Under Ind AS 109 the debt starts at the money received and grows to the sum repaid, with interest at the effective rate.',
  },
];
const scenes = sceneTemplate({ id: 'A70.judge-the-case', conceptId: 'c1', difficulty: 'complex', scenes: SCENES, hints: ['What does the company owe, to whom, and since when?'] });

export const wordTemplates: Template[] = [kinds, terms, law, entry, collateral, cost, scenes].map(twoMarks);
export const tfTemplates: Template[] = [twoMarks(tf)];
