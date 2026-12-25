/** F28 word templates: layers of the capital stack, security and charges, covenants of each kind, breach and cross default. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './F16.shared';

const STACK_FACTS: Fact[] = [
  fact('The capital stack shows in which order the providers of funds are paid.', 'The capital stack shows in which order the providers of funds have paid in.', 'What counts is who is paid first, and not who came first.'),
  fact('The layer that is paid last bears the first loss.', 'The layer that is paid first bears the first loss.', 'Any shortfall hits those at the end of the line.'),
  fact('Equity asks for the highest return in the stack.', 'Senior lenders ask for the highest return in the stack.', 'Those who are paid last run the greatest risk.'),
  fact('Senior lenders accept the lowest rate, because they are paid first.', 'Senior lenders accept the lowest rate, because they are paid last.', 'A safe place in the line is worth a lower return.'),
  fact('More equity makes the senior loan safer.', 'More equity makes the senior loan riskier.', 'Equity takes losses before any lender does, so it is a cushion.'),
  fact('Preference capital is paid after all loans and before ordinary equity.', 'Preference capital is paid before all loans and ordinary equity.', 'It stands between lenders and ordinary shareholders.'),
  fact('If a business does very well, the gain above fixed interest goes to equity.', 'If a business does very well, the gain above fixed interest goes to senior lenders.', 'Lenders get their agreed rate and no more.'),
  fact('Mezzanine money stands between senior loans and equity.', 'Mezzanine money stands ahead of senior loans.', 'It is paid after the senior loan and before the shareholders.'),
];

type Layer = 'senior' | 'mezz' | 'pref' | 'equity';
const whichLayer = classifyTemplate<Layer>({
  id: 'F28.which-layer-of-the-stack',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    senior: { label: 'Senior debt', means: 'This layer is paid first and mostly holds the security.' },
    mezz: { label: 'Mezzanine debt', means: 'This layer is a loan paid after the senior one, at a higher rate, often with a right to shares.' },
    pref: { label: 'Preference capital', means: 'This layer is capital with a fixed dividend, paid after all loans.' },
    equity: { label: 'Ordinary equity', means: 'This layer is paid last and keeps all that is left.' },
  },
  ask: 'Which layer of the capital stack is this?',
  hints: ['Is it a loan or capital, and who is paid before it?'],
  items: [
    item('A bank lends at 9% and holds the first charge on land and buildings.', 'senior', 'mezz', 'The first charge and the lowest rate go together.'),
    item('In a sale of the assets, this provider of funds is the first to be paid.', 'senior', 'pref', 'The first place in the line is the mark of this layer.'),
    item('It asks for the lowest return of all, since every other layer takes losses before it.', 'senior', 'equity', 'The other layers are its cushion.'),
    item('A fund lends at 15%, is paid only after the bank, and may take shares later on.', 'mezz', 'senior', 'A second place, a high rate and a right to shares belong together.'),
    item('It is a loan, but the agreement says that nothing is paid on it while the bank is owed an overdue sum.', 'mezz', 'senior', 'It has agreed to stand behind the bank.'),
    item('It fills the gap between what the bank will lend and what the owners can put in.', 'mezz', 'equity', 'It lies between the two, in risk as well as in return.'),
    item('It gets a fixed 10% out of profit, and its capital back after all lenders but before the ordinary holders.', 'pref', 'mezz', 'It is capital and not a loan, but comes before ordinary equity.'),
    item('It carries a fixed rate, yet the company is not in default if it pays nothing in a bad year.', 'pref', 'mezz', 'A dividend is due only if it is declared. Interest is due in any case.'),
    item('Its holders are members of the company with a fixed dividend, and mostly without a vote.', 'pref', 'equity', 'A fixed rate and few votes set them apart from ordinary holders.'),
    item('It has no fixed return. In a good year it gets all that is left after the others.', 'equity', 'pref', 'What is left over may be a lot or nothing at all.'),
    item('It is wiped out first when values fall.', 'equity', 'pref', 'It bears the first loss.'),
    item('Its holders choose the directors and decide on the sale of the business.', 'equity', 'senior', 'Control lies with those who bear the greatest risk.'),
  ],
});

const TERMS: [string, string][] = [
  ['Collateral', 'An asset that a lender may sell if the loan is not repaid'],
  ['Fixed charge', 'A right over one named asset, which may not be sold freely'],
  ['Floating charge', 'A right over a changing group of assets, such as stock'],
  ['Crystallisation', 'The moment at which a floating charge settles on what is there'],
  ['Subordination', 'An agreement to be paid only after another lender'],
  ['Margin', 'The part of an asset’s value against which nothing is lent'],
  ['Personal guarantee', 'A promise by the owner to pay if the company does not'],
];

const DEBT_FACTS: Fact[] = [
  fact('Junior debt is paid only after senior debt.', 'Junior debt is paid only after equity.', 'It stands between senior lenders and shareholders.'),
  fact('Junior debt carries a higher rate of interest than senior debt of the same company.', 'Junior debt carries a lower rate of interest than senior debt of the same company.', 'The lender is paid for the greater risk.'),
  fact('An agreement between the lenders sets out who is paid first.', 'The size of each loan sets out who is paid first.', 'The order rests on agreement and security. In a winding-up the law sets an order of its own too.'),
  fact('Interest on junior debt is an expense, as with any loan.', 'Interest on junior debt is a share of profit, as with a dividend.', 'It is a loan, even though it is paid later than others.'),
  fact('Paying off a dear junior loan with new equity lowers the risk of the senior lender.', 'Paying off a dear junior loan with new equity raises the risk of the senior lender.', 'There is less interest to pay each year, and the cushion of equity is thicker.'),
  fact('Senior debt is mostly secured on assets of the company.', 'Senior debt is mostly secured on shares held by the bank’s own staff.', 'The security is what gives the senior lender its strong place.'),
  fact('A junior loan can still be paid in full if the assets bring enough.', 'A junior loan can never be paid in full in a winding-up.', 'It comes second in the line, but it is not lost unless the money runs out.'),
  fact('A junior lender may be offered a right to buy shares later.', 'A junior lender may be offered the right to be paid before the bank.', 'A part in later gains makes up for the weaker place.'),
];

type Clause = 'positive' | 'negative' | 'financial' | 'cross';
const whichClause = classifyTemplate<Clause>({
  id: 'F28.which-clause-of-the-loan-agreement',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    positive: { label: 'Positive covenant', means: 'This clause names something that the borrower must do.' },
    negative: { label: 'Negative covenant', means: 'This clause names something that the borrower must not do.' },
    financial: { label: 'Financial covenant', means: 'This clause sets a limit for a ratio or an amount in the accounts.' },
    cross: { label: 'Cross default clause', means: 'This clause makes a default on one loan count as a default on another.' },
  },
  ask: 'Which kind of clause is this?',
  hints: ['Is it a duty to act, a duty to hold back, a figure to keep, or a link to another loan?'],
  items: [
    item('The borrower shall send its audited accounts to the bank within four months of the end of the year.', 'positive', 'financial', 'It is a duty to do something. No level is set for any figure.'),
    item('The borrower shall keep the factory insured for its full value.', 'positive', 'financial', 'The borrower must act, by taking out insurance and renewing it.'),
    item('The borrower shall pay its taxes on time and keep proper books.', 'positive', 'negative', 'Both are things to be done.'),
    item('The borrower shall not sell its main building without the consent of the bank.', 'negative', 'positive', 'The borrower must hold back from a sale.'),
    item('The borrower shall not give any other lender a charge on its assets.', 'negative', 'cross', 'It forbids an act that would weaken the lender’s place.'),
    item('The borrower shall not merge with another company before the loan is repaid.', 'negative', 'positive', 'An act is forbidden for the life of the loan.'),
    item('The current ratio shall at no time be below 1.25.', 'financial', 'negative', 'A figure in the accounts has to keep to a level.'),
    item('Profit before interest and tax shall be at least 2.5 times the interest of each year.', 'financial', 'positive', 'It sets a floor for a ratio.'),
    item('Total debt shall not be more than twice the shareholders’ funds.', 'financial', 'negative', 'It is measured by a ratio out of the balance sheet.'),
    item('If the borrower fails to pay any other lender, this loan too may be called back at once.', 'cross', 'negative', 'Trouble with another lender is enough.'),
    item('A default under the lease of the ships shall be treated as a default under this loan.', 'cross', 'positive', 'Two contracts are tied together.'),
    item('The debentures fall due if a bank loan of the company above ₹ 5 crore is called back early.', 'cross', 'financial', 'The amount only says how serious the other default must be.'),
  ],
});

const COVENANT_FACTS: Fact[] = [
  fact('A covenant is a promise by the borrower in a loan agreement.', 'A covenant is a promise by the lender to lend more later on.', 'It lets the lender watch the borrower and step in early.'),
  fact('A breach of a covenant can be a default even if every instalment was paid on time.', 'A breach of a covenant is no default as long as every instalment was paid on time.', 'The agreement gives the lender rights for any broken promise.'),
  fact('A lender may agree to overlook a breach.', 'A lender must call back the loan after any breach.', 'Such a waiver often comes with a fee or a higher rate.'),
  fact('Strict covenants can bring the borrower a lower rate of interest.', 'Strict covenants always bring the borrower a higher rate of interest.', 'They lower the risk of the lender, who can pass on a part of the gain.'),
  fact('A limit on dividends protects lenders.', 'A limit on dividends protects shareholders from lenders.', 'It keeps cash in the company that could otherwise go to the owners.'),
  fact('A duty to insure the plant is a positive covenant.', 'A duty to insure the plant is a negative covenant.', 'The borrower has to do something.'),
  fact('A promise not to pledge assets to others is a negative covenant.', 'A promise not to pledge assets to others is a positive covenant.', 'The borrower has to hold back from an act.'),
  fact('Covenants that are too tight may stop a company from taking a good project.', 'Covenants that are too tight leave a company free to take any project.', 'Each new loan or purchase may then need the consent of the lender.'),
];

const BREACH_FACTS: Fact[] = [
  fact('A cross default clause ties one loan to defaults on others.', 'A cross default clause ties the rate of a loan to that of others.', 'A failure in one place counts in another.'),
  fact('With cross default clauses, one missed payment can make several loans fall due.', 'With cross default clauses, one missed payment can never affect more than one loan.', 'Each lender with such a clause may call back its own loan.'),
  fact('A borrower should ask for a minimum amount in a cross default clause.', 'A borrower should ask for a cross default clause that covers the smallest delay.', 'Otherwise a trifling dispute could bring down all loans.'),
  fact('Days of grace give a borrower time to put a breach right.', 'Days of grace give a lender time to raise the rate.', 'If the breach is cured in time, it does not count as a default.'),
  fact('A lender wants a cross default clause so that it is not left behind by other lenders.', 'A lender wants a cross default clause so that other lenders are paid first.', 'It can act at once with the others, before the assets are gone.'),
  fact('A default can be a missed payment or another broken promise.', 'A default can only be a missed payment.', 'The agreement lists the events that count.'),
  fact('After a default the lender may ask for the whole balance at once.', 'After a default the lender may ask only for the instalment that was missed.', 'Most agreements allow the lender to call back the whole loan.'),
  fact('A waiver from one lender does not bind the other lenders.', 'A waiver from one lender binds all other lenders.', 'Each agreement stands by itself, unless it says otherwise.'),
];

const w = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);
const DEAL_SCENES: Scene[] = [
  { stem: 'A builder wants the bank to accept a second loan from a fund. The bank says yes, if the fund signs a subordination agreement. What does the bank gain?', correct: 'The fund is paid only after the bank', wrong: [w('The fund repays the bank if the builder fails', 'Took it for a guarantee.', 'The fund only agrees to wait for its money.', true), w('The fund gives up its interest for good', 'Went too far.', 'Interest is due as agreed, as long as the bank is not left unpaid.'), w('The fund becomes a shareholder at once', 'Mixed up junior debt and equity.', 'It stays a lender.')], why: 'The second loan then works as a cushion for the bank: it takes losses before the bank does.' },
  { stem: 'A mill has given a bank a floating charge on its stock of cloth. Every day it sells cloth and buys yarn. May it do so?', correct: 'Yes, until the charge settles on the stock', wrong: [w('No, each sale needs the consent of the bank', 'Described a fixed charge.', 'A floating charge leaves the business free to trade.', true), w('Yes, for a floating charge gives the bank no right', 'Went too far.', 'The bank has a right over whatever is there when the charge settles.'), w('No, since the bank now owns all of the cloth', 'Mixed up a charge and ownership.', 'The mill owns the stock. The bank has a right over it.')], why: 'The charge floats over a changing stock. On a default it settles, or crystallises, on what is there at that time.' },
  { stem: 'A company meets every instalment, but its current ratio falls to 1.1, while the loan agreement asks for 1.3. What is its best first step?', correct: 'Tell the lender, and ask for a waiver with a plan', wrong: [w('Say nothing, since no instalment has been missed', 'Overlooked that a covenant is a promise too.', 'A breach may allow the lender to call back the loan.', true), w('Pay a dividend, so that the shareholders keep calm', 'Made the ratio worse.', 'A dividend takes cash out, and the ratio falls further.'), w('Stop paying the instalments, as the loan is broken', 'Turned a small breach into a grave one.', 'Missed payments would be a second default.')], why: 'Lenders often overlook a breach if they hear of it early and see how it will be cured. Silence costs trust.' },
  { stem: 'A lender asks for a covenant that no other loan may be taken. The company plans to grow fast. What should it ask for instead?', correct: 'A limit on total debt in place of a full ban', wrong: [w('A full ban on new shares in place of new debt', 'Closed a harmless way of raising funds.', 'New shares make the lender safer, and the company needs them open.', true), w('A higher rate in place of any repayment at all', 'Asked for what no lender would accept.', 'A loan has to be repaid.'), w('A cross default clause in place of the covenant', 'Asked for one more danger.', 'Such a clause ties the loan to others and gives no freedom.')], why: 'A ratio such as debt to shareholders’ funds guards the lender, and leaves room to borrow as the company grows.' },
  { stem: 'A lender offers 11% with strict covenants, or 13% with hardly any. A company with steady profits expects no large changes. Which view is soundest?', correct: 'The first, as it can keep the covenants with ease', wrong: [w('The second, as covenants are always a disadvantage', 'Overlooked their price.', 'Promises that cost nothing to keep can buy a lower rate.', true), w('The first, as covenants free it from any repayment', 'Misread what covenants do.', 'They come on top of repayment.'), w('The second, as a higher rate shows a better lender', 'Took a high rate for quality.', 'The money is the same, and it costs more.')], why: 'A steady company gives up little by its promises, and saves 2% a year. One with great plans might judge otherwise.' },
  { stem: 'Two lenders each say that they have a charge on the same machine. The first charge was never registered with the Registrar of Companies. The company goes into liquidation. What is the danger for the first lender?', correct: 'The liquidator will not take its charge into account', wrong: [w('The liquidator will hand the machine to it at once', 'Overlooked the missing registration.', 'An unregistered charge does not count against the liquidator.', true), w('The liquidator will cancel the whole of its loan', 'Mixed up the loan and the security.', 'The debt remains, but as an unsecured one.'), w('The liquidator will make it pay the second lender', 'Made up a duty.', 'It loses its priority, but owes nothing.')], why: 'Registration tells everybody that the asset is bound. Without it the lender is left with an unsecured claim.' },
  { stem: 'An investor may put money into the senior loan of a project at 9% or into its equity with a hoped-for 20%. The investor says that equity is plainly better. What is missing?', correct: 'Equity bears the first loss if values fall', wrong: [w('The senior loan also gets the gains of a boom', 'Turned the gains round.', 'A lender gets the fixed rate only.', true), w('Equity is paid back before the senior loan is', 'Turned the order round.', 'Equity comes last.'), w('Both of them bear the same risk in one project', 'Overlooked the order of payment.', 'The project is the same, but the place in the line is not.')], why: 'The higher return is hoped for and not promised. It is the price for standing last in the line.' },
  { stem: 'The owner of a private company gives the bank a personal guarantee. The company fails and its assets cover half of the loan. What may the bank do?', correct: 'Claim the other half from the owner', wrong: [w('Claim nothing more, as liability is limited', 'Overlooked the guarantee.', 'Limited liability protects shareholders, but not one who has given a guarantee.', true), w('Claim the other half from its suppliers', 'Brought in people without any duty.', 'Suppliers are creditors too.'), w('Claim the whole loan from the owner again', 'Counted the first half twice.', 'What the assets brought has been paid.')], why: 'A guarantee is a promise to pay if the company does not. It reaches the private property of the owner.' },
];

const BREACH_SCENES: Scene[] = [
  { stem: 'A company misses a small payment on a car loan of ₹ 8 lakh. Its large bank loan has a cross default clause without any minimum amount. What may follow?', correct: 'The bank may call back the large loan as well', wrong: [w('Only the car loan is affected, as it is separate', 'Overlooked the cross default clause.', 'The clause ties the two loans together.', true), w('The bank must pay the car loan for the company', 'Turned the clause round.', 'It gives the bank a right and no duty.'), w('Both of the loans are written off by the lenders', 'Took a default for a gift.', 'Lenders ask for their money sooner, and not later.')], why: 'That is why borrowers ask for a minimum amount, and for some days of grace, in such a clause.' },
  { stem: 'Bank A has a cross default clause, and Bank B has none. The company defaults on its loan from Bank A, but pays Bank B on time. What is the position?', correct: 'Bank A may act, but Bank B has no such right', wrong: [w('Both may act, for a clause in one binds both', 'Stretched the clause to another contract.', 'Bank B can rely only on its own agreement.', true), w('Bank B may act, as Bank A has the clause', 'Exchanged the two banks.', 'The clause helps the lender whose agreement holds it.'), w('Neither may act, since Bank B has been paid', 'Overlooked the default itself.', 'The loan from Bank A is in default whatever happens elsewhere.')], why: 'A cross default clause works for the lender that has it. Bank A needs no clause here, since its own loan is in default.' },
  { stem: 'A lender finds a breach of covenant and could call back the loan. The company is sound, but short of cash this month. What will a wise lender most likely do?', correct: 'Agree on new terms, for a fee or a higher rate', wrong: [w('Call back the loan, whatever the company can pay', 'Overlooked the lender’s own interest.', 'Forcing a sound borrower into failure may cost the lender more.', true), w('Forget the breach, and never mention it to anyone', 'Gave up a right for nothing.', 'A lender keeps its rights and puts any waiver in writing.'), w('Take over the shares of the company without paying', 'Made up a right.', 'A breach does not make the lender the owner.')], why: 'A covenant works as an early warning. It brings the two sides to the table while there is still time.' },
  { stem: 'A covenant asks for an interest cover of 2 times. A company with a cover of 2.1 plans a new loan. The project will earn nothing in its first year. What should worry the board?', correct: 'Interest rises before profit, so the covenant may break', wrong: [w('Profit rises before interest, so the covenant may break', 'Turned the order round.', 'A rise in profit would help the cover.', true), w('The lender will have to share in the loss of the project', 'Took a lender for a partner.', 'Lenders get interest in any case.'), w('The covenant ends by itself as soon as a new loan is taken', 'Made up a rule.', 'It binds the company for the life of the first loan.')], why: 'With more interest and the same profit, the cover drops below 2. The board should ask for a waiver first, or raise shares.' },
  { stem: 'A company sells its best warehouse to pay a dividend. A lender without security learns of it. Which covenant would have stopped the sale?', correct: 'A ban on selling main assets without consent', wrong: [w('A duty to send in the accounts every quarter', 'Chose a covenant that only informs.', 'The lender would have learned of the sale, but too late.', true), w('A duty to keep all of the buildings insured', 'Chose a covenant for another danger.', 'Insurance helps against fire and not against a sale.'), w('A cross default clause with other lenders', 'Chose a clause that needs another default.', 'No other loan was in default.')], why: 'A negative covenant guards the assets on which an unsecured lender relies. A limit on dividends would have helped as well.' },
  { stem: 'In a stack of senior loan, mezzanine loan and equity, the value of the project falls by less than the equity. The mezzanine lender is worried all the same. Why?', correct: 'The cushion that protected its loan is nearly gone', wrong: [w('It has now lost the whole of the money that it lent', 'Went too far.', 'Equity takes the first loss, and it has covered this one.', true), w('It must now pay the interest on the senior loan too', 'Made up a duty.', 'One lender does not pay the interest of another.'), w('It is now paid before the senior lender in any sale', 'Turned the order round.', 'The order does not change with values.')], why: 'It has lost nothing so far. But any further fall now hits the mezzanine loan first among the lenders.' },
  { stem: 'A company gets a waiver from Bank A for a late payment. It forgets that a debenture deed treats any late payment above ₹ 1 crore as a default. The late sum was ₹ 3 crore. What now?', correct: 'The debenture holders may still act on their own', wrong: [w('The waiver from Bank A also binds the debentures', 'Stretched a waiver to another contract.', 'Each lender decides for itself, unless the deed says otherwise.', true), w('The debentures are safe, as the sum was very small', 'Misread the limit.', '₹ 3 crore is above ₹ 1 crore.'), w('The waiver is void, and Bank A must act at once', 'Turned a right into a duty.', 'Bank A may stand by its waiver.')], why: 'Whoever has several loans needs a list of all covenants and cross default clauses, and must speak with every lender concerned.' },
  { stem: 'A bank holds a fixed charge on a plant and a floating charge on stock. Why does it want both?', correct: 'Stock changes daily, while the plant stays in place', wrong: [w('Stock can never be used as security for any bank loan', 'Denied what the floating charge does.', 'Stock is the usual case for a floating charge.', true), w('A fixed charge lets the company sell the plant freely', 'Mixed up the two charges.', 'A fixed charge binds the asset. The company needs consent to sell.'), w('With two charges the bank may collect the loan twice', 'Took security for income.', 'The bank gets back what it is owed, and no more.')], why: 'A fixed charge on stock would stop trade. So the plant is bound at once, and the stock only if something goes wrong.' },
];

export const wordTemplates: Template[] = [
  ...[
    factTemplate({ id: 'F28.true-statements-on-the-stack', conceptId: 'c2', difficulty: 'easy', about: 'the capital stack', facts: STACK_FACTS, hints: ['Picture a queue at a cash desk with too little cash.'] }),
    whichLayer,
    matchTemplate({ id: 'F28.match-security-terms', conceptId: 'c4', difficulty: 'easy', intro: 'Match each term with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Which terms are rights over assets, and which are promises?'] }),
    factTemplate({ id: 'F28.true-statements-on-covenants', conceptId: 'c5', difficulty: 'easy', about: 'covenants in loan agreements', facts: COVENANT_FACTS, hints: ['A covenant serves the lender. What does it make the borrower do, or not do?'] }),
    statementsTemplate({ id: 'F28.three-statements-on-senior-and-junior-debt', conceptId: 'c3', difficulty: 'medium', about: 'senior and junior debt', facts: DEBT_FACTS, hints: ['Compare their place in the line, and what each lender asks for it.'] }),
    whichClause,
    sceneTemplate({ id: 'F28.what-does-the-clause-do', conceptId: 'c4', difficulty: 'complex', scenes: DEAL_SCENES, hints: ['Ask who is protected by the clause, and against what.'] }),
    sceneTemplate({ id: 'F28.what-follows-from-a-breach', conceptId: 'c7', difficulty: 'complex', scenes: BREACH_SCENES, hints: ['Whose agreement holds the clause, and what right does it give?'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'F28.tf-default-and-cross-default', conceptId: 'c7', difficulty: 'medium', facts: BREACH_FACTS, hints: ['Each loan agreement stands by itself, unless a clause ties it to another.'] }),
];
