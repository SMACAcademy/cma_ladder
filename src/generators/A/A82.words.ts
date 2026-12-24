/** A82 word templates: kinds of policies and bonuses, places in the accounts, effects on the life fund, rules on surplus, and cases to judge. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './company.shared';

const terms = matchTemplate({
  id: 'A82.match-terms',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each term of life insurance with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Endowment policy', 'pays at the end of a term, or on earlier death'],
    ['Term policy', 'pays only if the insured person dies within a period'],
    ['Whole life policy', 'pays on death, whenever it comes'],
    ['Annuity', 'regular payments for life in return for a sum paid before'],
    ['Surrender value', 'sum paid to a policyholder who gives up the policy'],
    ['Paid-up policy', 'policy that goes on for a smaller sum without further premiums'],
    ['Policy with profits', 'policy that shares in the surplus of the insurer'],
    ['Life fund', 'premiums and income kept to meet the promises under the policies'],
    ['Actuary', 'expert who values what the insurer has promised'],
  ],
  hints: ['When does the policy pay: at a fixed date, on death, or when it is given up?'],
});

type B = 'rev' | 'interim' | 'cash' | 'terminal';
const bonuses = classifyTemplate<B>({
  id: 'A82.kind-of-bonus',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    rev: { label: 'Reversionary bonus', means: 'It is declared each year, added to the policy and paid with it.' },
    interim: { label: 'Interim bonus', means: 'It is given on policies that fall due between two declarations.' },
    cash: { label: 'Cash bonus', means: 'It is paid out to the policyholder when it is declared.' },
    terminal: { label: 'Terminal bonus', means: 'It is given once, on policies that have run their full term or a long period.' },
  },
  ask: 'Which kind of bonus is this?',
  hints: ['When is it declared, and when is it paid?'],
  items: [
    item('₹ 45 for each ₹ 1,000 assured is added to every policy in March and will be paid when the policy matures', 'rev', 'cash', 'It is added now and paid later with the policy.'),
    item('Each year a sum worked on the sum assured and on the bonuses of the past is added to the policy', 'rev', 'terminal', 'It is the compound form of a reversionary bonus.'),
    item('A policy matures in October. The next bonus will be declared in March. The insurer adds something for the months since last March', 'interim', 'terminal', 'It covers the time between two declarations.'),
    item('A family receives a bonus for the current year, although no bonus has been declared for it yet', 'interim', 'rev', 'It is given on a claim that arises before the next declaration.'),
    item('Policyholders receive a transfer to their bank accounts as soon as the surplus has been divided', 'cash', 'rev', 'The bonus is paid out at once.'),
    item('Policyholders may take the bonus of the year in money and need not wait for maturity', 'cash', 'interim', 'It is a bonus paid in cash in the year.'),
    item('A policy that has run its whole term of 25 years receives one extra sum', 'terminal', 'rev', 'It is a single bonus for staying to the end.'),
    item('A bonus is given only on policies that have been in force for more than fifteen years, when they end', 'terminal', 'interim', 'It rewards a long time in force and is paid once.'),
  ],
});

type P = 'prem' | 'inc' | 'ben' | 'out';
const places = classifyTemplate<P>({
  id: 'A82.place-of-an-item',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    prem: { label: 'Premium', means: 'This line holds what policyholders pay for cover, after reinsurance.' },
    inc: { label: 'Income from investments and other income', means: 'This line holds interest, dividends and rent of the policyholders’ funds, and other receipts.' },
    ben: { label: 'Benefits paid', means: 'This line holds claims, annuities, surrenders and bonuses.' },
    out: { label: 'Not in the policyholders’ Revenue Account', chosen: 'Took it out of the Revenue Account.', means: 'The Revenue Account leaves out what belongs to the shareholders or to the Balance Sheet.' },
  },
  ask: 'Where does this item stand in the Revenue Account of a life insurer?',
  hints: ['Who receives the money, and for what?'],
  items: [
    item('Renewal premiums', 'prem', 'inc', 'They are paid each year to keep the policies in force.'),
    item('Single premium for a policy of ten years', 'prem', 'inc', 'It pays for the whole term at once and is premium of the year of sale.'),
    item('Premium on reinsurance ceded', 'prem', 'ben', 'It is deducted from premium.'),
    item('Rent of a building that belongs to the policyholders’ funds', 'inc', 'prem', 'It is income from an investment.'),
    item('Interest on loans against policies', 'inc', 'ben', 'The loans are investments of the fund.'),
    item('Surrender value paid', 'ben', 'out', 'The policyholder gives up the policy and is paid for it.'),
    item('Yearly payment to the holder of an annuity', 'ben', 'inc', 'The holder has bought these payments.'),
    item('Claim by maturity of an endowment policy', 'ben', 'out', 'The insurer pays what it promised.'),
    item('Bonus set against premiums', 'ben', 'prem', 'The bonus is a benefit. The premium that it paid for is shown in full.'),
    item('Loan given to a policyholder against the policy', 'out', 'ben', 'It is an asset, shown under loans.'),
    item('Issue of equity shares', 'out', 'inc', 'It is capital, shown in the Balance Sheet.'),
    item('Dividend paid to the shareholders', 'out', 'ben', 'It is an appropriation in the Shareholders’ Account.'),
  ],
});

type F = 'up' | 'down';
const effects = pickTemplate<F>({
  id: 'A82.effect-on-the-life-fund',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    up: { label: 'Raises the fund', chosen: 'Chose an item that raises the fund.', means: 'It raises the fund.' },
    down: { label: 'Lowers the fund', chosen: 'Chose an item that lowers the fund.', means: 'It lowers the fund.' },
  },
  asks: {
    up: 'Each of these was left out of the accounts of a life insurer. Which one RAISES the life fund when it is entered?',
    down: 'Each of these was left out of the accounts of a life insurer. Which one LOWERS the life fund when it is entered?',
  },
  hints: ['Is it income of the fund or a burden on it?'],
  items: [
    item('Interest accrued on the policyholders’ investments', 'up', 'down', 'It is income that has been earned.'),
    item('Premiums outstanding on policies in force', 'up', 'down', 'They are income of the year.'),
    item('Share of the reinsurers in claims already charged', 'up', 'down', 'It lowers the claims that the fund bears.'),
    item('Surrender values charged twice by mistake, now corrected', 'up', 'down', 'The second charge is taken back.'),
    item('Rent receivable from a building of the policyholders’ funds', 'up', 'down', 'It is income of the fund.'),
    item('Claims reported but not yet admitted', 'down', 'up', 'They are provided for in the year in which they are reported.'),
    item('Commission payable on premiums already counted', 'down', 'up', 'It is a cost of the year.'),
    item('Expenses of management still unpaid', 'down', 'up', 'They belong to the year.'),
    item('Annuities due and not yet paid', 'down', 'up', 'They are a benefit owed to policyholders.'),
    item('Premium of the next year that was counted as income', 'down', 'up', 'It is received in advance and has to be taken out.'),
  ],
});

const life: readonly Fact[] = [
  fact('A life policy pays a sum fixed in advance and not the amount of a loss.', 'A life policy pays only as much as the loss that can be proved.', 'A life has no market value. General insurance makes good a loss, while a life policy pays the sum assured.'),
  fact('A claim under a life policy can arise by death or by maturity.', 'A claim under a life policy can arise only by death.', 'An endowment policy also pays at the end of its term.'),
  fact('A life insurer keeps the funds of policyholders and of shareholders apart.', 'A life insurer keeps the funds of policyholders and of shareholders together.', 'The law asks for separate funds, so there is a Policyholders’ Account and a Shareholders’ Account.'),
  fact('The balance of the Revenue Account before a valuation is not the profit of a life insurer.', 'The balance of the Revenue Account before a valuation is the profit of a life insurer.', 'The promises under the policies have to be valued first.'),
  fact('The sum received for an annuity is income of the life insurer in the year of sale.', 'The sum received for an annuity is a deposit that never enters the Revenue Account.', 'The insurer takes on a promise in return, which the actuary values.'),
  fact('A surrender value is a benefit paid, like a claim.', 'A surrender value is an operating expense, like a salary.', 'It is paid to a policyholder and ends the policy.'),
  fact('A life insurer does not use the reserve of 50% of net premium that a general insurer may keep.', 'A life insurer keeps 50% of its net premium as a reserve for unexpired risk.', 'Life policies run for many years. An actuary values the whole promise.'),
  fact('Double insurance means that the same risk is insured with more than one insurer.', 'Double insurance means that an insurer passes a part of its risk to another insurer.', 'Passing on a risk is reinsurance. The customer has no part in it.'),
];
const lifeTrue = factTemplate({ id: 'A82.true-on-life-business', conceptId: 'c1', difficulty: 'medium', about: 'life insurance and its accounts', facts: life, hints: ['How does a promise for thirty years differ from cover for one year?'] });

const surplusFacts: readonly Fact[] = [
  fact('Shareholders may receive at most 10% of the surplus on policies with profits.', 'Shareholders may receive at most 50% of the surplus on policies with profits.', 'Section 49 of the Insurance Act sets this limit. At least 90% is for the policyholders.'),
  fact('The whole surplus on policies without profits may go to the shareholders.', 'The surplus on policies without profits has to go to the policyholders.', 'These policyholders were promised fixed sums only.'),
  fact('A life insurer has its policies valued by an actuary at least once a year.', 'A life insurer has its policies valued by an actuary only when it is wound up.', 'Section 13 of the Insurance Act asks for an investigation at least once every year.'),
  fact('An interim bonus is added back to find the surplus and then deducted from the policyholders’ share.', 'An interim bonus is deducted from the surplus and then paid once more.', 'It has left the fund already, and it is a part of the share of the policyholders.'),
  fact('A deficit arises when the net liability is higher than the life fund.', 'A deficit arises when the life fund is higher than the net liability.', 'The fund is then too small for the promises under the policies.'),
  fact('Dividends and bonuses may be paid only out of a surplus shown by a valuation.', 'Dividends and bonuses may be paid out of the life fund at any time.', 'Otherwise the money kept for the policies could be paid away.'),
  fact('Under Ind AS the surplus for bonus is still found by the valuation of the actuary.', 'Under Ind AS the profit in the accounts takes the place of the surplus for bonus.', 'The regulations of 2026 keep the actuary’s surplus as the basis. Profit under Ind AS 117 is not to be distributed as such.'),
];
const surplusStatements = statementsTemplate({ id: 'A82.statements-on-surplus', conceptId: 'c6', difficulty: 'complex', about: 'the surplus of a life insurer in December 2026', facts: surplusFacts, hints: ['Whose money is in the fund, and when is a part of it free?'] });
const surplusTrue = factTemplate({ id: 'A82.true-on-surplus', conceptId: 'c6', difficulty: 'medium', about: 'the valuation and the surplus of a life insurer', facts: surplusFacts, hints: ['Whose money is in the fund, and when is a part of it free?'] });

const bonusFacts: readonly Fact[] = [
  fact('A bonus set against a premium leaves the life fund unchanged.', 'A bonus set against a premium lowers the life fund.', 'The premium is counted in full as income, and the same sum is a benefit paid.'),
  fact('A reversionary bonus is paid together with the policy.', 'A reversionary bonus is paid in cash in the year in which it is declared.', 'It is added to the policy each year and waits until a claim arises.'),
  fact('Only policies with profits share in the surplus.', 'All policies share in the surplus.', 'Policies without profits pay fixed sums and have lower premiums.'),
  fact('An interim bonus is a part of the policyholders’ share of the surplus.', 'An interim bonus is paid out of the shareholders’ share of the surplus.', 'It is paid early to those whose policies fall due before the next declaration.'),
  fact('A compound reversionary bonus is worked on the sum assured and on earlier bonuses.', 'A compound reversionary bonus is worked on the premiums paid.', 'The simple form is worked on the sum assured alone.'),
  fact('A terminal bonus is given once, at the end.', 'A terminal bonus is given every year.', 'It rewards policies that have stayed for the whole term or a long time.'),
];
const bonusTf = tfTemplate({ id: 'A82.tf-bonus', conceptId: 'c7', difficulty: 'easy', facts: bonusFacts, hints: ['Think of who has a share in the surplus, and when the money is paid.'] });

const scenes: Scene[] = [
  {
    stem: 'The life fund of an insurer grew from ₹ 800 lakh to ₹ 950 lakh in a year. A new director wants to pay the ₹ 150 lakh out as profit. What should the accountant reply?',
    correct: 'First the actuary has to value the policies',
    wrong: [err('It may be paid, as the fund has grown by that sum', 'Took growth of the fund for profit.', 'Premiums come in years before the claims. The promises may have grown faster than the fund.', true), err('Only 90% of it may be paid, all of it to the shareholders', 'Mixed up the split and the surplus.', 'Without a valuation there is no surplus to split.'), err('It may be paid once income tax has been deducted', 'Took tax for the only obstacle.', 'The claims of policyholders come first.')],
    why: 'Only what the fund holds above the net liability under the policies is a surplus.',
  },
  {
    stem: 'A policyholder owes a premium of ₹ 20,000 and is due a bonus of ₹ 6,000. The insurer accepts ₹ 14,000 in full settlement. How does the Revenue Account show this?',
    correct: 'Premium of ₹ 20,000 and bonus of ₹ 6,000',
    wrong: [err('Premium of ₹ 14,000 only', 'Entered the cash.', 'Two transactions were settled together. Both are shown.', true), err('Premium of ₹ 14,000 and bonus of ₹ 6,000', 'Counted the bonus and forgot to raise the premium.', 'The fund would fall by ₹ 6,000 without reason.'), err('Premium of ₹ 26,000', 'Added the bonus to the full premium.', 'The premium due was ₹ 20,000.')],
    why: 'The premium is grossed up, and the bonus stands under benefits. The effect on the fund is ₹ 14,000, the cash received.',
  },
  {
    stem: 'Claims of ₹ 40 lakh were reported in March 2026. The insurer has not decided yet whether to admit them. A reinsurer would bear ₹ 15 lakh. By how much does the life fund on 31 March 2026 change when this is entered?',
    correct: 'It falls by ₹ 25 lakh',
    wrong: [err('It does not change until the claims are admitted', 'Waited for the decision.', 'Claims are provided for when they are reported.', true), err('It falls by ₹ 40 lakh', 'Left out the reinsurer.', 'The reinsurer’s share is due with the claim.'), err('It falls by ₹ 55 lakh', 'Added the share of the reinsurer.', 'This share relieves the fund.')],
    why: 'The claims lower the fund by ₹ 40 lakh, and the share of the reinsurer raises it by ₹ 15 lakh.',
  },
  {
    stem: 'A valuation shows a surplus of ₹ 200 lakh after an interim bonus of ₹ 50 lakh had been paid from the fund. All policies are with profits, and the split is 90 : 10. How much do the shareholders receive?',
    correct: '₹ 25 lakh',
    wrong: [err('₹ 20 lakh', 'Took 10% of the surplus shown.', 'The interim bonus is added back first.', true), err('₹ 15 lakh', 'Deducted the interim bonus.', 'The surplus shown is already lower by it.'), err('₹ 200 lakh less ₹ 50 lakh', 'Gave the shareholders what the policyholders have not had.', 'Their share is 10% at the most.')],
    why: 'The surplus of the year is 200 + 50 = 250. The shareholders’ 10% is ₹ 25 lakh.',
  },
  {
    stem: 'An insurer sold annuities for ₹ 90 lakh this year. Yearly payments to the holders begin next year. How do the accounts of this year treat the ₹ 90 lakh?',
    correct: 'As income, with a higher liability in the valuation',
    wrong: [err('As income, with nothing else to be done', 'Forgot the promise.', 'The insurer now owes payments for life.', true), err('As a loan taken from the holders', 'Took it for a debt.', 'The holders have bought payments. They cannot ask for the sum back.'), err('As a benefit paid of the next year', 'Took money received for money paid.', 'Benefits are what the holders receive.')],
    why: 'The sum enters the Revenue Account as consideration for annuities. The actuary counts the payments to come in the net liability.',
  },
  {
    stem: 'After eight of twenty yearly premiums a policyholder can pay no more. The sum assured is ₹ 5,00,000. The family should keep some cover without any further payment. What fits, and for how much, leaving bonuses aside?',
    correct: 'A paid-up policy for ₹ 2,00,000',
    wrong: [err('Surrender of the policy for ₹ 5,00,000', 'Took surrender for cover.', 'Surrender ends the policy, and never brings the full sum.', true), err('A paid-up policy for ₹ 3,00,000', 'Took the premiums not paid.', 'The value follows the eight premiums that were paid.'), err('A paid-up policy for ₹ 5,00,000', 'Kept the full cover.', 'That would need all twenty premiums.')],
    why: '5,00,000 × 8 ÷ 20 = 2,00,000. The policy goes on for this sum.',
  },
  {
    stem: 'The income of a life insurer’s buildings has been put into the Revenue Account. One building was bought with share capital. Its rent is ₹ 12 lakh. What has to be changed?',
    correct: 'Its rent moves to the Shareholders’ Account',
    wrong: [err('Nothing, as all rent is income from investments', 'Looked at the kind of income.', 'It matters whose money the building was bought with.', true), err('Its rent is deducted from operating expenses', 'Netted income against costs.', 'Income is shown as income.'), err('Its rent is added to the net liability of the policies', 'Took it for a promise to policyholders.', 'They have no claim to it.')],
    why: 'Funds of policyholders and shareholders are kept apart, so the income follows the money that earned it.',
  },
  {
    stem: 'In a question the life fund is given after charging an interim bonus. The solution of a student deducts the bonus twice: from the surplus and again from the policyholders’ share. What is the error?',
    correct: 'It should be added to the surplus shown',
    wrong: [err('It should not touch the policyholders’ share', 'Kept the wrong deduction.', 'The policyholders have had this money, so it does come off their share.', true), err('It should come off the shareholders’ share', 'Charged the owners.', 'The bonus went to policyholders.'), err('It should be left out of the working altogether', 'Dropped the bonus.', 'Then the split would be worked on too small a surplus.')],
    why: 'The fund is already lower by the bonus. It is added back before the split, and then deducted once from the 90%.',
  },
];
const judged = sceneTemplate({ id: 'A82.judge-the-case', conceptId: 'c4', difficulty: 'complex', scenes, hints: ['Is it income of the fund, a burden on it, or not its business at all?'] });

export const wordTemplates: Template[] = [terms, places, bonuses, lifeTrue, effects, surplusTrue, surplusStatements, judged].map(twoMarks);
export const tfTemplates: Template[] = [bonusTf].map(twoMarks);
