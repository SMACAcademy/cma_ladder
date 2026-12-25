/** A79 word templates: signs of a non-performing asset, classes, rates, income rules, elements of capital, and cases to judge. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './company.shared';

const signs = matchTemplate({
  id: 'A79.match-signs-of-a-bad-loan',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each facility with the event that makes it non-performing.',
  heads: ['Facility', 'It becomes non-performing when'],
  pairs: [
    ['Term loan', 'interest or an instalment is overdue for more than 90 days'],
    ['Cash credit or overdraft', 'the account is out of order'],
    ['Bill discounted', 'the bill itself is overdue for more than 90 days'],
    ['Loan for a short duration crop', 'dues are unpaid for two crop seasons'],
    ['Loan for a long duration crop', 'dues are unpaid for one crop season'],
    ['Loan with a guarantee of the Central Government', 'the government refuses to honour its guarantee'],
    ['Credit card', 'the minimum amount due is not paid in full within 90 days of its due date'],
    ['Limit that has run out', 'it is not reviewed or renewed within 180 days'],
  ],
  hints: ['A farmer can pay only after a harvest. A running account has no instalments.'],
});

type P = 'bad' | 'good';
const pickStatus = pickTemplate<P>({
  id: 'A79.pick-a-non-performing-account',
  conceptId: 'c1',
  difficulty: 'medium',
  cats: {
    bad: { label: 'Non-performing', chosen: 'Chose an account that is non-performing.', means: 'It is non-performing.' },
    good: { label: 'Standard', chosen: 'Chose an account that is still standard.', means: 'It is still standard.' },
  },
  asks: {
    bad: 'Four accounts on 31 March 2026: which one is non-performing?',
    good: 'Four accounts on 31 March 2026: which one is still a standard asset?',
  },
  hints: ['Count the days since the due date.', 'Good security does not make up for unpaid dues.'],
  items: [
    item('A term loan with an instalment unpaid since 10 December 2025', 'bad', 'good', 'It has been overdue for more than 90 days.'),
    item('A cash credit within its limit, with no credits since 5 December 2025', 'bad', 'good', 'Without any credit for 90 days the account is out of order.'),
    item('An overdraft that has stayed above its limit since 1 November 2025', 'bad', 'good', 'A balance above the limit for 90 days on end puts the account out of order.'),
    item('A bill that was due on 15 November 2025 and is still unpaid', 'bad', 'good', 'A bill overdue for more than 90 days is non-performing.'),
    item('A housing loan fully covered by a mortgage, unpaid since October 2025', 'bad', 'good', 'Security does not count in deciding whether an account is non-performing.'),
    item('A car loan paid on time, held by a customer whose term loan is non-performing', 'bad', 'good', 'The class goes by borrower. All facilities of the customer are non-performing.'),
    item('A gold loan with interest overdue for 120 days', 'bad', 'good', 'Loans against gold ornaments have no exemption.'),
    item('A term loan with interest unpaid since 20 February 2026', 'good', 'bad', 'It has been overdue for 39 days. The limit is more than 90.'),
    item('A cash credit whose stock statement came in ten days late', 'good', 'bad', 'A short and temporary defect does not make an account non-performing.'),
    item('An advance against a term deposit with ample margin, interest overdue for 100 days', 'good', 'bad', 'Advances against term deposits need not be treated as non-performing while the margin is adequate.'),
    item('A crop loan for a short duration crop, unpaid for one season', 'good', 'bad', 'For short duration crops the limit is two crop seasons.'),
    item('A project loan with no interest due until 2027 under its terms', 'good', 'bad', 'During an agreed moratorium interest is not yet due, so it cannot be overdue.'),
  ],
});

type C = 'standard' | 'sub' | 'doubtful' | 'loss';
const classes = classifyTemplate<C>({
  id: 'A79.class-of-an-advance',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    standard: { label: 'Standard', means: 'A standard asset is not overdue beyond the limit and carries only normal risk.' },
    sub: { label: 'Sub-standard', means: 'An asset is sub-standard for the first twelve months after it became non-performing.' },
    doubtful: { label: 'Doubtful', means: 'An asset is doubtful once it has been sub-standard for twelve months, or earlier if the security has lost more than half its value.' },
    loss: { label: 'Loss', means: 'A loss asset is one that is known to be uncollectible but has not been fully written off.' },
  },
  ask: 'In which class does the advance belong?',
  hints: ['How long has it been non-performing?', 'A steep fall in the value of the security can move it down at once.'],
  items: [
    item('A term loan has been non-performing for seven months. The security is worth the whole balance.', 'sub', 'doubtful', 'It has been non-performing for less than twelve months.'),
    item('An overdraft went out of order in the quarter just ended. Its security has kept its value.', 'sub', 'standard', 'It is non-performing, and has been so for less than twelve months.'),
    item('A loan has been non-performing for four months, and the borrower has just paid half the arrears.', 'sub', 'standard', 'Only payment of all arrears of interest and principal makes it standard again.'),
    item('A loan has been non-performing for twenty months. The security covers the whole balance.', 'doubtful', 'sub', 'After twelve months as sub-standard it is doubtful, even with full security.'),
    item('A loan has been non-performing for three months. The security now fetches 40% of what it was last valued at.', 'doubtful', 'sub', 'With the security below half its last assessed value, the loan may go straight to doubtful.'),
    item('A loan has been non-performing for four years. The bank still expects to recover something from a mortgage worth half of the balance.', 'doubtful', 'loss', 'It is doubtful for more than three years. It is not a loss asset while a real recovery is likely.'),
    item('A loan has been non-performing for five months. The security fetches 6% of the balance.', 'loss', 'doubtful', 'Security below 10% of the balance is ignored, and the loan is classed as a loss at once.'),
    item('The auditors found that a loan cannot be recovered. The bank has not written it off yet.', 'loss', 'doubtful', 'A loss that the auditors have identified makes a loss asset, whatever the time.'),
    item('The borrower has disappeared, there is no security, and the inspectors of the Reserve Bank have identified a loss.', 'loss', 'doubtful', 'A loss identified on inspection makes a loss asset.'),
    item('An instalment of a term loan is 60 days late. The borrower has promised to pay next week.', 'standard', 'sub', 'It is overdue, but not for more than 90 days.'),
    item('A loan was non-performing. The borrower has now paid all arrears of interest and principal, and has no other loan.', 'standard', 'sub', 'Payment of all arrears allows the bank to upgrade the loan.'),
    item('A loan is paid on time. The value of its security has fallen by a third.', 'standard', 'doubtful', 'The security matters for the class only once an account is non-performing.'),
  ],
});

const rates = matchTemplate({
  id: 'A79.match-provision-rates',
  conceptId: 'c4',
  difficulty: 'easy',
  intro: 'Match each advance with the provision that the Reserve Bank’s rules require on 31 March 2026.',
  heads: ['Advance', 'Provision'],
  pairs: [
    ['Sub-standard, with security', '15% of the balance'],
    ['Sub-standard, unsecured from the start, not infrastructure', '25% of the balance'],
    ['Sub-standard, unsecured, infrastructure loan with an escrow account', '20% of the balance'],
    ['Secured part, doubtful for two years', '40% of that part'],
    ['Doubtful, the part without security', '100% of that part'],
    ['Standard loan to a small enterprise', '0.25% of the balance'],
    ['Standard loan to a large factory', '0.40% of the balance'],
    ['Standard loan for commercial real estate', '1% of the balance'],
  ],
  hints: ['Rates rise with the risk. Sound loans need less than 2%.'],
});

const provisionFacts: readonly Fact[] = [
  fact('The provision on a sub-standard advance is worked on the whole balance, whatever the security is worth.', 'The value of the security is deducted before the provision on a sub-standard advance is worked out.', 'For the sub-standard class the rate applies to the total outstanding, without allowance for security or an export guarantee.'),
  fact('The part of a doubtful advance that no security covers is provided for in full.', 'The part of a doubtful advance that no security covers needs a provision of 40%.', 'Nothing stands behind that part, so 100% is provided. The lower rates are for the secured part.'),
  fact('The provision on the secured part of a doubtful advance rises with the time in that class.', 'The provision on the secured part of a doubtful advance stays the same until it is recovered.', 'It is 25% up to one year, 40% for one to three years and 100% after that.'),
  fact('A loss asset that stays in the books is provided for in full.', 'A loss asset that stays in the books needs a provision of 50%.', 'It should be written off. If it is not, the provision is 100%.'),
  fact('A loan is unsecured in this sense if its security was worth at most 10% of the exposure from the start.', 'A loan counts as unsecured from the start when its security covers less than the whole exposure.', 'The test for an unsecured exposure is security of not more than 10% at the beginning.'),
  fact('For a doubtful advance with an export guarantee, the security is deducted before the guarantee is worked out.', 'For a doubtful advance with an export guarantee, the guarantee is worked out on the whole balance first.', 'The guarantee pays for what is left after the security, so it is counted on that remainder.'),
  fact('An export guarantee does not lower the provision on a sub-standard advance.', 'An export guarantee lowers the provision on a sub-standard advance to 5%.', 'For the sub-standard class no allowance is made for the guarantee.'),
  fact('No provision is needed for the part of a non-performing loan that a credit guarantee trust for small enterprises covers.', 'A credit guarantee trust does not change the provision on a non-performing loan to a small enterprise.', 'The guaranteed part needs no provision. The rest follows the general rules.'),
  fact('Making the provisions is the duty of the bank’s management and its statutory auditors.', 'Provisions wait until an inspector of the Reserve Bank has asked for them.', 'The first responsibility lies with the management and the auditors. An inspection only helps them.'),
  fact('An unsecured infrastructure loan with an escrow account and a first claim on the cash needs 20% while it is sub-standard.', 'An unsecured infrastructure loan with an escrow account and a first claim on the cash needs no provision while it is sub-standard.', 'The safeguards lower the rate for an unsecured exposure from 25% to 20%, not to nil.'),
];
const provisionTrue = factTemplate({ id: 'A79.true-on-provisions', conceptId: 'c4', difficulty: 'medium', about: 'provisions on the advances of a bank up to 31 March 2027', facts: provisionFacts, hints: ['Security counts for one class, and is ignored for another.'] });
const guaranteeTf = tfTemplate({ id: 'A79.tf-guarantees-and-security', conceptId: 'c5', difficulty: 'easy', facts: [provisionFacts[0], provisionFacts[5], provisionFacts[6], provisionFacts[7], provisionFacts[1], provisionFacts[2], provisionFacts[4], provisionFacts[9]] as Fact[], hints: ['Is the advance sub-standard or doubtful? The treatment of cover differs.'] });

const incomeFacts: readonly Fact[] = [
  fact('Interest on a standard advance is income as it accrues.', 'Interest on a standard advance is income only when the borrower pays it.', 'A sound borrower is expected to pay, so accrual gives a fair picture.'),
  fact('Interest on a non-performing advance is income only when it is received.', 'Interest on a non-performing advance is income when it accrues, with a provision for the doubt.', 'Recovery is uncertain, so nothing is recognised before the cash comes in.'),
  fact('When an advance becomes non-performing, uncollected interest of earlier years is reversed too.', 'When an advance becomes non-performing, only uncollected interest of the current year is reversed.', 'All interest that was credited and not realised is reversed, whatever year it belongs to.'),
  fact('After an account has turned non-performing, further interest is noted in a memorandum account.', 'After an account has turned non-performing, further interest is charged to it and credited to income.', 'The bank keeps a record of what the borrower owes, without income and without raising its advances.'),
  fact('Interest in the memorandum account is left out of gross advances.', 'Interest in the memorandum account is added to gross advances.', 'It was never charged to the borrower’s account in the books, so it is no part of the advance.'),
  fact('Interest paid out of a fresh loan to the same borrower does not count as income from a non-performing advance.', 'Interest paid out of a fresh loan to the same borrower counts as income from a non-performing advance.', 'The bank would only be paying itself. The credit has to come from the borrower’s own money.'),
  fact('A guarantee of the Government does not allow a bank to accrue interest on an advance that is overdue beyond the limit.', 'A guarantee of the Government allows a bank to accrue interest on an advance however long it is overdue.', 'A Central Government guarantee can keep the asset out of the non-performing class, but the exemption does not reach the recognition of income.'),
  fact('Interest on an advance against a term deposit may be taken to income on its due date while the margin is adequate.', 'Interest on an advance against a term deposit is income only when it is received in cash.', 'The bank holds the deposit, so recovery is not in doubt.'),
  fact('Fees that accrued on a non-performing advance and were not collected are reversed, like interest.', 'Fees that accrued on a non-performing advance stay in income, unlike interest.', 'Fees, commission and similar income follow the same rule as interest.'),
  fact('Interest due for a period of moratorium that was agreed at the time of sanction is not overdue.', 'Interest for a period of moratorium that was agreed at the time of sanction becomes overdue every quarter.', 'It becomes due only when the moratorium ends.'),
];
const income = statementsTemplate({ id: 'A79.statements-on-interest-income', conceptId: 'c2', difficulty: 'medium', about: 'the interest income of a bank', facts: incomeFacts, hints: ['Ask for each: is the advance performing, and has the money come in?'] });

const classFacts: readonly Fact[] = [
  fact('A non-performing asset stays sub-standard for at most twelve months.', 'A non-performing asset stays sub-standard until its security has been sold.', 'After twelve months in the sub-standard class it becomes doubtful.'),
  fact('The class of an asset goes by borrower, not by facility.', 'Each loan of a borrower is classed on its own, by its own record.', 'If one facility is non-performing, all facilities of that borrower are, with a few exceptions such as bills under a letter of credit.'),
  fact('Good security does not keep an overdue loan out of the non-performing class.', 'A loan with security of twice its amount is not classed as non-performing.', 'The record of recovery decides. Security matters later, for the class and the provision.'),
  fact('A non-performing loan becomes standard again only when all arrears of interest and principal are paid.', 'A non-performing loan becomes standard again as soon as any payment is received.', 'A part payment lowers the arrears but does not end them.'),
  fact('A loan whose security is worth less than 10% of the balance is classed as a loss at once.', 'A loan whose security is worth less than 10% of the balance is sub-standard for the first twelve months.', 'Such security is ignored, so nothing is left to recover from.'),
  fact('A non-performing loan may be classed as doubtful at once if its security has lost more than half of its assessed value.', 'A non-performing loan may be classed as doubtful only after twelve months, whatever happens to its security.', 'A steep fall in the security is a threat to recovery, so the bank need not wait for time to pass.'),
  fact('A few credits just before the balance sheet date do not cure an account that is weak.', 'A credit on the last day of the year always makes an account standard.', 'If the account shows an inherent weakness, it is treated as non-performing. Otherwise the bank has to show how it was put in order.'),
  fact('The rest of a loan that is partly written off is not shown as a standard asset.', 'After a part of a loan is written off, the rest is shown as a standard asset.', 'The write-off is the bank’s own entry. The borrower has paid nothing.'),
  fact('A loan becomes a special mention account while it is overdue but not yet non-performing.', 'A loan becomes a special mention account after it has been non-performing for a year.', 'The mark is an early warning in the first 90 days.'),
];
const classTrue = factTemplate({ id: 'A79.true-on-the-classes', conceptId: 'c3', difficulty: 'medium', about: 'the classes of a bank’s assets', facts: classFacts, hints: ['Time, security and the record of payment: which of them decides here?'] });

type K = 'cet' | 'at1' | 't2' | 'no';
const capital = classifyTemplate<K>({
  id: 'A79.tier-of-capital',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    cet: { label: 'Common Equity Tier 1', means: 'It holds equity shares, their premium and disclosed free reserves.' },
    at1: { label: 'Additional Tier 1', means: 'It holds instruments without a maturity date whose holders can be made to bear losses while the bank goes on.' },
    t2: { label: 'Tier 2', means: 'It holds long-term subordinated debt and general provisions within a limit.' },
    no: { label: 'No part of capital', chosen: 'Thought that it is no part of capital.', means: 'Deposits, senior debts and provisions for known losses are no capital.' },
  },
  ask: 'Where does this item of a bank count in regulatory capital?',
  hints: ['Who bears a loss first: the owners, holders of perpetual instruments, or lenders who rank behind depositors?'],
  items: [
    item('Paid-up equity share capital', 'cet', 'at1', 'Equity bears the first loss and is never repaid.'),
    item('Statutory reserve built up under section 17', 'cet', 't2', 'It is a disclosed reserve that belongs to the owners.'),
    item('Premium received on an issue of equity shares', 'cet', 'at1', 'The premium on equity shares counts with the shares.'),
    item('Balance of profit kept in the business at the end of last year', 'cet', 't2', 'Retained profit belongs to the owners.'),
    item('Perpetual non-cumulative preference shares that meet the conditions', 'at1', 'cet', 'They have no maturity date and unpaid dividends are lost, but they rank before equity.'),
    item('Perpetual debt instruments that can be written down when capital falls too low', 'at1', 't2', 'They have no maturity date and can absorb losses while the bank goes on.'),
    item('Subordinated bonds repayable after ten years that meet the conditions', 't2', 'at1', 'They rank behind depositors but have a maturity date.'),
    item('General provisions on standard assets, within the limit', 't2', 'no', 'They are held for losses that are not yet known, so they count up to a limit.'),
    item('Redeemable cumulative preference shares that meet the conditions', 't2', 'at1', 'They have a maturity date, so they are not Tier 1.'),
    item('Provisions held against doubtful advances', 'no', 't2', 'They are held for losses that are known and so cannot absorb new ones.'),
    item('Fixed deposits of the public for ten years', 'no', 't2', 'Depositors are those whom capital has to protect.'),
    item('A loan taken from another bank', 'no', 't2', 'It is an ordinary debt that does not bear losses.'),
  ],
});

const later: readonly Fact[] = [
  fact('From 1 April 2027 commercial banks provide for expected credit losses in three stages.', 'From 1 April 2027 commercial banks provide only for loans that are already non-performing.', 'The Reserve Bank’s directions of April 2026 replace fixed rates with estimates of expected loss, with minimum rates below which a bank may not go.'),
  fact('For the year 2026-27 the older rules on income recognition and provisions still apply.', 'For the year 2026-27 banks already work out expected credit losses for their accounts.', 'The new directions start on 1 April 2027.'),
  fact('Scheduled commercial banks do not yet prepare their accounts under Ind AS.', 'Scheduled commercial banks have prepared their accounts under Ind AS since 2019.', 'The Reserve Bank put the change off until further notice. Banks follow the Accounting Standards and its own directions.'),
  fact('A higher risk weight means that a loan needs more capital.', 'A higher risk weight means that a loan needs less capital.', 'Capital is a percentage of weighted assets, so a higher weight raises the capital needed.'),
  fact('Common Equity Tier 1 and Additional Tier 1 together make Tier 1.', 'Additional Tier 1 and Tier 2 together make Tier 1.', 'Tier 1 keeps the bank going. Tier 2 bears losses when the bank fails.'),
  fact('The capital conservation buffer is held in Common Equity Tier 1, on top of the minimum ratio.', 'The capital conservation buffer is held in subordinated bonds, as a part of the minimum ratio.', 'It is extra capital of the best kind, to be drawn down in a bad year.'),
  fact('A guarantee given by a bank needs capital although it is not in the Balance Sheet.', 'A guarantee given by a bank needs no capital until the bank has to pay.', 'It is turned into an amount of credit by a conversion factor and then weighted.'),
  fact('Capital adequacy is worked on assets weighted for risk, not on their total.', 'Capital adequacy is worked on total assets, whatever their risk.', 'A government security and a personal loan do not carry the same danger of loss.'),
  fact('A bank that falls below its buffer faces limits on what it may distribute.', 'A bank that falls below its buffer has to stop taking deposits.', 'It has to keep back a part of its profit until the buffer is restored.'),
];
const capitalStatements = statementsTemplate({ id: 'A79.statements-on-capital-and-change', conceptId: 'c7', difficulty: 'complex', about: 'the capital of a commercial bank and the rules on provisions', facts: later, hints: ['Watch the dates, and which kind of capital is named.'] });

const scenes: Scene[] = [
  {
    stem: 'Meghna Traders has three facilities with a bank. The term loan has been overdue for 130 days. The cash credit is in order, and the car loan is paid on time. How are the three classed?',
    correct: 'All three are non-performing',
    wrong: [err('Only the term loan is non-performing', 'Classed each facility on its own.', 'The class goes by borrower.', true), err('All three are standard until 180 days have passed', 'Used a limit of 180 days.', 'The limit is 90 days.'), err('The two loans are non-performing, the cash credit is not', 'Left the running account out.', 'Every facility of the borrower follows the worst one.')],
    why: 'Once one facility is non-performing, all facilities of that borrower are treated so. The money comes from one pocket.',
  },
  {
    stem: 'A non-performing borrower pays ₹ 6 lakh of overdue interest. The money came from a new loan that the same bank had sanctioned a week before. What does the bank credit to interest income?',
    correct: 'Nothing, as the credit comes from its own new loan',
    wrong: [err('₹ 6 lakh, as the interest has been received', 'Looked only at the receipt.', 'The money is the bank’s own, so nothing has been recovered.', true), err('₹ 6 lakh, less a provision of 15% on the new loan', 'Took a provision as enough.', 'The interest is not income at all, so there is nothing to provide against.'), err('₹ 6 lakh, spread over the life of the new loan', 'Spread the interest.', 'It is not income, now or later, until the borrower pays from own money.')],
    why: 'Interest on a non-performing asset is income when realised, but not out of fresh credit given to the borrower. Otherwise a bank could turn any bad loan into profit.',
  },
  {
    stem: 'A loan of ₹ 100 lakh was given against property then valued at ₹ 150 lakh. It became non-performing five months ago. The property would now fetch ₹ 60 lakh. How does the bank class the loan?',
    correct: 'Doubtful, as the security has lost more than half its value',
    wrong: [err('Sub-standard, as less than twelve months have passed', 'Looked only at the time.', 'A fall below half of the assessed value moves the loan down at once.', true), err('Loss, as the security no longer covers the loan', 'Took a shortfall for a total loss.', 'Security worth 60% of the balance can still bring in money. The limit for a loss is 10%.'), err('Standard, as the property still has some value', 'Let the security decide on performance.', 'The loan is overdue, so it is non-performing.')],
    why: '₹ 60 lakh is 40% of the ₹ 150 lakh assessed before. Below 50% the erosion is significant, and the loan may go straight to the doubtful class.',
  },
  {
    stem: 'On 25 March 2026 the owner of a cash credit that had been out of order since November pays in just enough to look regular, and draws the money out again on 4 April. How should the bank class the account on 31 March 2026?',
    correct: 'Non-performing, as the weakness has not gone',
    wrong: [err('Standard, as the account was in order on 31 March', 'Looked only at the last day.', 'A solitary credit near the balance sheet date has to be examined.', true), err('Standard, with a note on the drawing of 4 April', 'Took a note as enough.', 'The class itself would be wrong.'), err('Loss, as the owner tried to deceive the bank', 'Took a weak account for a total loss.', 'Nothing says that the money cannot be recovered.')],
    why: 'Where the data show an inherent weakness, one credit just before the year end does not cure it. The account is deemed non-performing.',
  },
  {
    stem: 'A sub-standard export credit of ₹ 80 lakh is covered to 60% by an export guarantee and has security of ₹ 50 lakh. On which amount is the 15% provision worked?',
    correct: '₹ 80 lakh, the whole balance',
    wrong: [err('₹ 30 lakh, the part without security', 'Deducted the security.', 'For the sub-standard class no allowance is made for security.', true), err('₹ 32 lakh, the part without guarantee', 'Deducted the guarantee.', 'For the sub-standard class no allowance is made for the guarantee.'), err('₹ 12 lakh, the part with neither', 'Used the method for doubtful advances.', 'Only for a doubtful advance are security and guarantee deducted.')],
    why: 'The 15% is a general provision on the total outstanding. Security and guarantee matter once the advance is doubtful.',
  },
  {
    stem: 'A bank holds provisions of ₹ 40 lakh for doubtful advances and ₹ 25 lakh on its standard assets. How do they appear in its Balance Sheet?',
    correct: '₹ 40 lakh comes off advances, ₹ 25 lakh is a liability',
    wrong: [err('Both come off advances', 'Netted the general provision too.', 'Provisions on standard assets are not netted from advances.', true), err('Both stand among the liabilities', 'Left advances at the gross figure.', 'Schedule 9 shows advances net of provisions on non-performing assets.'), err('₹ 25 lakh comes off advances, ₹ 40 lakh is a liability', 'Exchanged the two.', 'It is the general provision that stays among the liabilities.')],
    why: 'Provisions on standard assets stand under Others in Schedule 5. Advances in Schedule 9 are net of the other provisions.',
  },
  {
    stem: 'A borrower has cleared all arrears on a term loan that was non-performing. An overdraft of the same borrower is still out of order. May the bank upgrade the term loan to standard?',
    correct: 'No, not until the arrears on both are cleared',
    wrong: [err('Yes, as the term loan has no arrears left', 'Looked at one facility.', 'With several facilities, the arrears on all of them have to be paid.', true), err('Yes, but only after twelve more months', 'Took time for the test.', 'Payment decides, not time.'), err('No, a non-performing loan can never be upgraded', 'Thought that the class is final.', 'It can, once all arrears are paid.')],
    why: 'A borrower with several facilities is upgraded only when all arrears of interest and principal on all of them have been paid.',
  },
  {
    stem: 'A bank has a total capital ratio of 12%. It sells government securities with a risk weight of nil and lends the money to companies with a weight of 100%. What happens to the ratio at that moment?',
    correct: 'It falls, as weighted assets rise',
    wrong: [err('It stays the same, as total assets are unchanged', 'Looked at total assets.', 'The ratio uses assets weighted for risk.', true), err('It rises, as loans earn more than securities', 'Looked at future income.', 'Capital does not change at that moment, but weighted assets do.'), err('It rises, as weighted assets fall', 'Turned the weights round.', 'Loans have the higher weight.')],
    why: 'Capital is the same, but an asset with a weight of nil has been replaced by one with a weight of 100%.',
  },
  {
    stem: 'A crop loan for paddy, a short duration crop, fell due after the harvest of November 2025. The next season ended in April 2026, and nothing has been paid. When did the loan become non-performing?',
    correct: 'After two crop seasons without payment',
    wrong: [err('After 90 days without payment', 'Used the general rule.', 'Loans for growing crops go by crop seasons.', true), err('After one crop season without payment', 'Used the rule for long duration crops.', 'One season is the limit for crops that take longer than a year.'), err('After twelve months without payment', 'Took the time in the sub-standard class.', 'That time starts only when the loan is non-performing.')],
    why: 'A farmer has money when a crop is sold. For short duration crops the limit is two crop seasons, for long duration crops one.',
  },
];
const judged = sceneTemplate({ id: 'A79.judge-the-treatment', conceptId: 'c3', difficulty: 'complex', scenes, hints: ['What does the rule look at: the borrower, the time, the security or the cash?'] });

type D = 'mem' | 'rev' | 'cash' | 'acc';
const entries = classifyTemplate<D>({
  id: 'A79.what-to-do-with-interest',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    acc: { label: 'Credit it to income now', means: 'Accrual is for interest on standard advances, and for interest received.' },
    rev: { label: 'Reverse it out of income', means: 'Interest credited before and not collected is reversed when an advance becomes non-performing.' },
    mem: { label: 'Note it in a memorandum account only', means: 'After an advance has become non-performing, further interest is only noted.' },
    cash: { label: 'Leave it as income of the past', means: 'Interest that was credited and collected needs no entry.' },
  },
  ask: 'What does the bank do with this sum?',
  hints: ['Is the advance performing? Has the interest been credited before? Has it been paid?'],
  items: [
    item('Interest for March 2026 on a term loan that is paid on time', 'acc', 'mem', 'The loan is standard, so interest accrues as income.'),
    item('Interest for the quarter on a loan that is 40 days overdue', 'acc', 'mem', 'The loan is still standard, so interest goes on accruing.'),
    item('Interest of ₹ 3 lakh just received in cash on a doubtful loan, from the borrower’s own sales', 'acc', 'mem', 'On a non-performing advance interest is income when received.'),
    item('Interest credited in the last two quarters and unpaid, on a loan that has just become non-performing', 'rev', 'mem', 'It was taken to income and has not been realised.'),
    item('Interest credited in 2024-25 and still unpaid, on a loan that became non-performing in 2025-26', 'rev', 'cash', 'Interest of earlier years is reversed as well.'),
    item('A processing fee credited earlier and never collected, on a loan that has just become non-performing', 'rev', 'mem', 'Fees follow the same rule as interest.'),
    item('Interest for the next quarter on a loan that is already sub-standard, unpaid', 'mem', 'acc', 'The bank stops charging interest but keeps a record.'),
    item('Interest for the current year on a doubtful loan, unpaid', 'mem', 'rev', 'It was never credited, so there is nothing to reverse.'),
    item('Interest credited and collected in 2024-25, on a loan that became non-performing in 2025-26', 'cash', 'rev', 'The cash has come in, so the income was real.'),
    item('Interest that the borrower paid in June, before the loan became non-performing in December', 'cash', 'rev', 'Only uncollected interest is reversed.'),
  ],
});

const guaranteeFacts = factTemplate({
  id: 'A79.true-on-standard-assets',
  conceptId: 'c6',
  difficulty: 'medium',
  about: 'standard assets and the ratios of bad loans',
  facts: [
    fact('Banks make a small provision even on loans that are paid on time.', 'Banks make no provision on loans that are paid on time.', 'Some sound loans will fail later, so a general provision is made on all.'),
    fact('Provisions on standard assets are shown under Other Liabilities and Provisions.', 'Provisions on standard assets are deducted from advances in Schedule 9.', 'Only provisions on non-performing assets are netted from advances.'),
    fact('Provisions on standard assets do not lower net non-performing assets.', 'Provisions on standard assets are deducted to find net non-performing assets.', 'They do not belong to the bad loans.'),
    fact('The provisioning coverage ratio compares provisions with gross non-performing assets.', 'The provisioning coverage ratio compares provisions with total advances.', 'It shows how much of the bad loans is already covered.'),
    fact('The Reserve Bank sets no minimum for the provisioning coverage ratio of a commercial bank.', 'The Reserve Bank requires every commercial bank to keep a provisioning coverage ratio of 90%.', 'The level is left to the bank, which is encouraged to build up cover in good years.'),
    fact('Standard loans for commercial real estate need a higher rate than loans to farmers.', 'Standard loans to farmers need a higher rate than loans for commercial real estate.', 'The rates follow risk and policy: 1% against 0.25% on 31 March 2026.'),
    fact('The charge for provisions in the Profit and Loss Account stands under Provisions and Contingencies.', 'The charge for provisions in the Profit and Loss Account stands under Operating Expenses.', 'Provisions for bad debts and for tax have a head of their own.'),
    fact('A sale of bad loans lowers gross non-performing assets.', 'A larger provision lowers gross non-performing assets.', 'Gross figures are before provisions. Provisions change the net figure only.'),
  ],
  hints: ['Gross or net? Specific or general provision?'],
});

export const wordTemplates: Template[] = [signs, pickStatus, entries, classes, rates, provisionTrue, income, classTrue, guaranteeFacts, capital, capitalStatements, judged].map(twoMarks);
export const tfTemplates: Template[] = [guaranteeTf].map(twoMarks);
