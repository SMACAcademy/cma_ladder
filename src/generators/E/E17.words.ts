/**
 * E17 word templates: the drawbacks of barter (c10), the four types of money (c11), the three groups of
 * functions (c1), the quantity theory in words (c3, c5), the supply and value of money (c12), and inflation
 * and its causes (c13).
 */
import { builders, type Label, type Scene, type SortItem, type StatementBank } from './E24.builders';

const { classify, spot, pair, sort, twoStatements } = builders('E17');

// ---------------------------------------------------------------- c10: difficulties of barter

type Barter = 'wants' | 'store' | 'divide' | 'measure' | 'defer';
const BARTER: Record<Barter, Label> = {
  wants: { name: 'No coincidence of wants', why: 'The wants must fail to match: one side does not want what the other offers.' },
  store: { name: 'No way to store value', why: 'This is about goods that spoil, so their worth cannot be kept for later.' },
  divide: { name: 'Goods cannot be divided', why: 'This is about a good that loses its worth when cut into parts.' },
  measure: { name: 'No common measure of value', why: 'This is about having no single unit in which to state the worth of every good.' },
  defer: { name: 'Difficulty in future payments', why: 'This is about a payment to be made later in a good whose worth may change.' },
};
const b = (is: Barter, near: Barter, text: string, because: string, not?: readonly Barter[]): Scene<Barter> => ({ text, is, near, because, ...(not ? { not } : {}) });
export const BARTER_SCENES: Scene<Barter>[] = [
  b('wants', 'measure', 'A potter wants rice, but the only farmer with rice to spare has no use for pots.', 'Each must want what the other has, and the farmer does not.'),
  b('wants', 'defer', 'A weaver walks to four villages before finding someone who has a goat to give and also needs cloth.', 'Two people with matching wants are hard to find.'),
  b('store', 'divide', 'A grower of tomatoes cannot put this year’s crop aside to buy a plough two years from now.', 'The crop will rot, so its worth cannot be kept.', ['defer']),
  b('store', 'defer', 'A fisher must swap the whole day’s catch before evening or it will be worth nothing.', 'Goods that spoil cannot hold value for later.'),
  b('divide', 'wants', 'A herder who needs only a little salt has nothing to give but one live cow.', 'A cow cannot be cut up to pay for a small purchase.'),
  b('divide', 'measure', 'A boat is worth fifty baskets of grain, but its owner needs only two baskets.', 'Part of a boat is of no use to anyone.', ['wants']),
  b('measure', 'divide', 'In a market with a hundred goods, every good has ninety-nine different rates of exchange and no one price.', 'With no common unit, each good must be rated against every other.'),
  b('measure', 'wants', 'Traders cannot say which is worth more, a sack of wheat or a roll of cloth, because each quotes in a different good.', 'There is no single unit for comparing worth.'),
  b('defer', 'store', 'Rice is given today against a goat to be handed over next year, but nobody knows what a goat will be worth then.', 'The worth of the good promised may rise or fall by that date.', ['measure']),
  b('defer', 'measure', 'A lender of ten sacks of grain quarrels with the borrower over the quality of the grain returned a year later.', 'Settling a debt in goods at a later date leads to disputes.', ['store']),
];
export const barterTemplate = classify('difficulty-of-barter', 'c10', 'easy', {
  ask: 'Which difficulty of barter does this show?',
  labels: BARTER,
  scenes: BARTER_SCENES,
  hint: 'Is the trouble about matching wants, spoiling, dividing, comparing worth, or paying later?',
});
export const barterPairTemplate = pair('two-difficulties-of-barter', 'c10', 'complex', {
  ask: 'Name the difficulty of barter in each case.',
  labels: BARTER,
  scenes: BARTER_SCENES,
  hint: 'Take each case alone and ask what exactly stops the exchange.',
});

// ---------------------------------------------------------------- c11: types of money

type Kind = 'commodity' | 'fiat' | 'fiduciary' | 'bank';
const KIND: Record<Kind, Label> = {
  commodity: { name: 'Commodity money', why: 'Commodity money is a useful or scarce good, such as gold, that is itself used as money.' },
  fiat: { name: 'Fiat money', why: 'Fiat money is legal tender: people must accept it because the government has ordered so.' },
  fiduciary: { name: 'Fiduciary money', why: 'Fiduciary money is accepted on trust, not by legal order.' },
  bank: { name: 'Commercial bank money', why: 'Commercial bank money is created when banks lend more than the currency they hold.' },
};
const k = (is: Kind, near: Kind, text: string, because: string, not?: readonly Kind[]): Scene<Kind> => ({ text, is, near, because, ...(not ? { not } : {}) });
export const KIND_SCENES: Scene<Kind>[] = [
  k('commodity', 'fiat', 'Island people pay for boats with rare shells that they also wear as ornaments.', 'The shells are goods with a worth of their own.'),
  k('commodity', 'fiduciary', 'Merchants on an old trade route settle their deals in sacks of pepper.', 'A spice that is itself wanted serves as money.'),
  k('commodity', 'fiat', 'A coin is worth exactly as much as the gold that it contains.', 'Its value comes from the metal, a scarce good.'),
  k('fiat', 'fiduciary', 'A shop may be punished by law for refusing to accept the country’s notes.', 'People are bound by law to accept it.'),
  k('fiat', 'commodity', 'A piece of paper that costs little to print buys ₹ 500 of goods because the state has declared it legal tender.', 'Its value rests on an order of the government.'),
  k('fiat', 'commodity', 'Its face value is far above the worth of its paper, and by law nobody may refuse it in payment.', 'It has value by decree and not by its material.'),
  k('fiduciary', 'fiat', 'A trader takes a cheque from a known customer, though no law makes the trader accept it.', 'It is accepted out of trust in the person who pays.'),
  k('fiduciary', 'fiat', 'A signed promise to pay passes from trader to trader only as long as they are confident that others will take it.', 'It depends on confidence and has no legal backing.'),
  k('fiduciary', 'bank', 'A supplier accepts a bank draft because the supplier trusts that it will be honoured.', 'Trust gives the draft its value.'),
  k('bank', 'fiduciary', 'A bank credits a new loan of ₹ 5 lakh to the account of a borrower, who pays bills from it.', 'The money came into being through a bank loan.'),
  k('bank', 'fiat', 'By giving loans again and again, a country’s banks build up deposits of many times the currency they hold.', 'Lending under fractional reserves has created the rest.'),
];
export const kindTemplate = classify('type-of-money', 'c11', 'easy', {
  ask: 'Which type of money is this?',
  labels: KIND,
  scenes: KIND_SCENES,
  hint: 'Does its value come from the material, a legal order, trust, or bank lending?',
});
export const KIND_FACTS: StatementBank = {
  trues: [
    ['Commodity money is the oldest type of money', 'It grew directly out of barter.'],
    ['Fiat money is legal tender', 'A government order obliges people to accept it.'],
    ['The face value of fiat money is much higher than the worth of its material', 'A note is only paper; its value comes from the order behind it.'],
    ['Nobody is bound by law to accept fiduciary money', 'It is accepted on trust.'],
    ['Commercial bank money arises when banks give loans', 'Banks lend more than the currency they hold.'],
  ],
  falses: [
    ['Fiat money must be backed by an equal value of gold', 'Tied fiat money to a metal.', 'Fiat money is backed by no commodity.'],
    ['A cheque is legal tender', 'Took trust for a legal order.', 'A cheque is fiduciary money, and a seller may refuse it.'],
    ['Gold coins used for their metal are fiduciary money', 'Swapped two types.', 'Their value comes from a scarce good, so they are commodity money.'],
    ['Commodity money gets its value from a government order', 'Gave it the basis of fiat money.', 'Its value comes from the good itself.'],
    ['Commercial bank money is printed by the central bank', 'Took bank loans for notes.', 'It is created by the lending of commercial banks.'],
  ],
};
export const kindFactsTemplate = twoStatements('types-two-statements', 'c11', 'medium', 'the types of money', 'Ask where each type gets its value: a good, an order, trust or a loan.', KIND_FACTS);

// ---------------------------------------------------------------- c1: the three groups of functions

type Group = 'primary' | 'secondary' | 'contingent';
const GROUP: Record<Group, Label> = {
  primary: { name: 'primary function', why: '' },
  secondary: { name: 'secondary function', why: '' },
  contingent: { name: 'contingent function', why: '' },
};
const g = (is: Group, near: Group, text: string, because: string): Scene<Group> => ({ text, is, near, because });
export const GROUP_SCENES: Scene<Group>[] = [
  g('primary', 'secondary', 'Paying for goods as they are bought', 'Medium of exchange is a primary function.'),
  g('primary', 'secondary', 'Stating the price of every good in rupees', 'Measure of value is a primary function.'),
  g('primary', 'contingent', 'Letting people trade without matching wants', 'This is the medium of exchange, a primary function.'),
  g('secondary', 'primary', 'Saving part of one’s income for old age', 'Store of value is a secondary function.'),
  g('secondary', 'primary', 'Settling a loan at a later date', 'Deferred payment is a secondary function.'),
  g('secondary', 'contingent', 'Sending funds to a person in another city', 'Transfer of money is a secondary function.'),
  g('contingent', 'primary', 'Adding up the national income of a country', 'Measuring national income is a contingent function.'),
  g('contingent', 'secondary', 'Serving as the base on which banks give credit', 'Basis of credit is a contingent function.'),
  g('contingent', 'secondary', 'Helping a buyer to equalise marginal utilities', 'Equalising marginal utilities is a contingent function.'),
  g('contingent', 'secondary', 'Giving wealth its most liquid form', 'Liquidity is a contingent function.'),
];
export const groupTemplate = spot('group-of-functions', 'c1', 'medium', {
  targets: ['primary', 'secondary', 'contingent'],
  ask: (label) => `Which of these is a ${label} of money?`,
  labels: GROUP,
  scenes: GROUP_SCENES,
  hint: 'Two functions are primary: medium of exchange and measure of value. Storing, deferring and transferring are secondary.',
});

type Contingent = 'income' | 'margins' | 'credit' | 'liquid';
const CONTINGENT: Record<Contingent, Label> = {
  income: { name: 'Measuring national income', why: 'That function is about adding up and sharing out the income of the whole country.' },
  margins: { name: 'Equalising marginal utilities', why: 'That function is about spreading spending so that the last rupee does equal work everywhere.' },
  credit: { name: 'Basis of credit', why: 'That function is about the reserves of money on which bank lending rests.' },
  liquid: { name: 'Liquidity', why: 'That function is about wealth held in a form that is ready to use at once.' },
};
const cg = (is: Contingent, near: Contingent, text: string, because: string): Scene<Contingent> => ({ text, is, near, because });
export const CONTINGENT_SCENES: Scene<Contingent>[] = [
  cg('income', 'credit', 'The output of farms, mills and shops is added up in rupees to give one total for the nation.', 'Only a common unit lets unlike goods be added.'),
  cg('income', 'margins', 'What the country earns is paid out to workers, landowners, lenders and entrepreneurs in rupees.', 'Money also serves to distribute the national income.'),
  cg('margins', 'income', 'Devika moves ₹ 50 of spending from sweets to fruit until the last rupee gives equal satisfaction on both.', 'Money lets a buyer equalise marginal utilities.'),
  cg('margins', 'liquid', 'A factory shifts its spending from workers to machines until the last rupee on each adds the same output.', 'A firm equalises marginal productivities with the help of money.'),
  cg('credit', 'liquid', 'A bank can lend only because it holds reserves of money received from its depositors.', 'Without reserve money there could be no credit.'),
  cg('credit', 'income', 'When the primary deposits of banks grow, the loans they can give grow as well.', 'Lending rests on the supply of money.'),
  cg('liquid', 'credit', 'Rohan sells a plot of land and keeps the proceeds in cash, so as to be able to buy anything at a moment’s notice.', 'Cash is the most liquid of all assets.'),
  cg('liquid', 'margins', 'A trader prefers cash to stocks of goods because cash can be used at once and at full value.', 'Money is completely liquid.'),
];
export const contingentTemplate = classify('contingent-function', 'c1', 'complex', {
  ask: 'Which contingent function of money does this show?',
  labels: CONTINGENT,
  scenes: CONTINGENT_SCENES,
  hint: 'Is it about the nation’s income, balancing at the margin, bank lending, or readiness to spend?',
});

// ---------------------------------------------------------------- c3 and c5: the quantity theory in words

export const FISHER_FACTS: StatementBank = {
  trues: [
    ['Fisher takes the velocity of money as constant', 'With V and T constant, only M can move P.'],
    ['With V and T constant, doubling M doubles P', 'The link between money supply and price level is direct and proportional.'],
    ['When the price level rises, the value of money falls', 'The value of money is the inverse of the price level.'],
    ['Fisher’s version is called the cash transactions theory', 'It assumes that money is wanted only for transactions.'],
    ['A critic of Fisher says that the equation does not show how M affects P', 'The equation is true by its own terms and gives no process.'],
  ],
  falses: [
    ['With V and T constant, a rise in M lowers P', 'Reversed the link.', 'P moves in the same direction as M.'],
    ['More money in circulation raises the value of money', 'Mixed up prices and the value of money.', 'More money raises prices, so each rupee buys less.'],
    ['Fisher’s equation is M = kPY', 'Gave the Cambridge equation.', 'Fisher’s equation is MV = PT.'],
    ['Fisher assumes that people hold money mainly to speculate in bonds', 'Brought in a motive from Keynes.', 'Fisher takes money to be wanted for transactions only.'],
    ['Fisher allows for unemployment by letting T change with M', 'Missed an assumption.', 'T is taken as constant, as full employment is assumed.'],
  ],
};
export const fisherFactsTemplate = twoStatements('fisher-two-statements', 'c3', 'medium', 'Fisher’s quantity theory', 'Write MV = PT and hold V and T constant.', FISHER_FACTS);

type Theory = 'fisher' | 'cambridge' | 'keynes';
const THEORY: Record<Theory, Label> = {
  fisher: { name: 'Fisher’s version', why: '' },
  cambridge: { name: 'the Cambridge version', why: '' },
  keynes: { name: 'Keynes’s version', why: '' },
};
const th = (is: Theory, near: Theory, text: string, because: string): Scene<Theory> => ({ text, is, near, because });
export const THEORY_SCENES: Scene<Theory>[] = [
  th('fisher', 'cambridge', 'The velocity of money is constant', 'Fisher holds V and T constant.'),
  th('fisher', 'cambridge', 'Money supply equals the value of transactions', 'This is MV = PT in words.'),
  th('fisher', 'keynes', 'Money is wanted for transactions only', 'Fisher’s is the cash transactions version.'),
  th('cambridge', 'fisher', 'People keep a share k of income as cash', 'k is the cash balance of the Cambridge equation.'),
  th('cambridge', 'fisher', 'It is known as the cash balance approach', 'The Cambridge writers looked at the balances people hold.'),
  th('cambridge', 'keynes', 'The equation used is M = kPY', 'This is the Cambridge equation.'),
  th('keynes', 'fisher', 'Money acts on prices through the interest rate', 'In Keynes’s version more money lowers interest, and that raises investment.'),
  th('keynes', 'cambridge', 'More money lowers interest and so raises investment', 'Interest is the link between money and prices for Keynes.'),
  th('keynes', 'cambridge', 'The speculative motive makes people hold cash', 'Keynes added the speculative motive.'),
];
export const theoryTemplate = spot('which-quantity-theory', 'c5', 'medium', {
  targets: ['fisher', 'cambridge', 'keynes'],
  ask: (label) => `Three versions of the quantity theory of money are compared: Fisher’s, the Cambridge and Keynes’s. Which of these belongs to ${label}?`,
  labels: THEORY,
  scenes: THEORY_SCENES,
  hint: 'Fisher looks at spending, Cambridge at cash balances, Keynes at the rate of interest.',
});

// ---------------------------------------------------------------- c12: supply and value of money

export const SUPPLY_FACTS: StatementBank = {
  trues: [
    ['Demand deposits with banks are part of the money supply', 'They can be spent at once, like currency.'],
    ['M3 is commonly used as broad money in India', 'It adds long term deposits to M2.'],
    ['The value of money is what a unit of it will buy', 'It is the purchasing power of money.'],
    ['The external value of money is the foreign currency that a unit of it will buy', 'It is the value of money outside the country.'],
    ['When people pay with worn coins and hoard full-weight ones, Gresham’s law is at work', 'Bad money drives good money out of circulation.'],
    ['One-rupee notes and coins are issued by the Government of India', 'All other notes come from the Reserve Bank.'],
  ],
  falses: [
    ['Money supply consists of notes and coins only', 'Left out bank deposits.', 'Demand deposits with banks are counted as well.'],
    ['The value of money rises when the general price level rises', 'Reversed the link.', 'The value of money is the inverse of the price level.'],
    ['Gresham’s law says that good money drives out bad money', 'Reversed the law.', 'Bad money drives good money out of circulation, because people keep the good.'],
    ['M1 is a wider measure of money than M3', 'Reversed the order of the measures.', 'M3 contains M2, and M2 contains M1.'],
    ['Term deposits of more than one year are part of M1', 'Put long term deposits in the narrowest measure.', 'They enter only in M3.'],
    ['The internal value of money is measured in foreign currency', 'Swapped internal and external value.', 'Internal value is what money buys within the country.'],
  ],
};
export const supplyFactsTemplate = twoStatements('money-supply-two-statements', 'c12', 'complex', 'the supply and value of money', 'Think of M1, M2 and M3 as boxes one inside the other, and of the value of money as 1 ÷ P.', SUPPLY_FACTS);

// ---------------------------------------------------------------- c13: inflation

const cost = (text: string, because: string): SortItem => ({ text, in: true, because });
const pull = (text: string, because: string): SortItem => ({ text, in: false, because });
export const COST_ITEMS: SortItem[] = [
  cost('Trade unions win a large rise in wages', 'Higher wages raise the cost of production.'),
  cost('The world price of imported crude oil shoots up', 'A dearer input raises the cost of production.'),
  cost('A higher excise duty is placed on goods', 'Producers pass the tax on in the price.'),
  cost('Rents and interest rates paid by factories rise', 'Dearer factors raise the cost of production.'),
  pull('The Government prints money and spends it', 'Deficit financing adds to demand.'),
  pull('Income tax is cut, so people have more to spend', 'More money in people’s hands adds to demand.'),
  pull('A fast-growing population needs more goods', 'More people add to demand.'),
  pull('In a boom, people spend their money faster', 'A higher velocity of money adds to demand.'),
  pull('Foreign buyers take much more of a good made here', 'Exports add to the demand at home.'),
];
export const costPushTemplate = sort('cost-push-causes', 'c13', 'medium', {
  ask: 'Which of these would lead to cost-push inflation?',
  items: COST_ITEMS,
  hint: 'Ask whether it makes goods dearer to produce or makes people want to buy more.',
});

type Cause = 'deficit' | 'velocity' | 'hoarding' | 'shortage' | 'union' | 'tax';
const CAUSE: Record<Cause, Label> = {
  deficit: { name: 'Deficit financing', why: 'Deficit financing means that the Government spends more than its revenue, often by printing money.' },
  velocity: { name: 'Faster circulation of money', why: 'Faster circulation means that the same money is spent more times in a year.' },
  hoarding: { name: 'Hoarding', why: 'Hoarding means that traders hold goods back to create a false scarcity.' },
  shortage: { name: 'Genuine shortage', why: 'A genuine shortage means that less is really produced.' },
  union: { name: 'Pressure of trade unions', why: 'Trade unions raise costs by winning higher wages.' },
  tax: { name: 'Higher indirect taxes', why: 'A higher indirect tax is added by sellers to the price.' },
};
const ca = (is: Cause, near: Cause, text: string, because: string, not?: readonly Cause[]): Scene<Cause> => ({ text, is, near, because, ...(not ? { not } : {}) });
export const CAUSE_SCENES: Scene<Cause>[] = [
  ca('deficit', 'tax', 'Tax revenue falls short, so the Government prints new notes to pay for its projects.', 'Spending beyond revenue is met by new money.'),
  ca('deficit', 'velocity', 'Public spending far above revenue is met by creating money, while output stays the same.', 'New money chases the same goods.'),
  ca('velocity', 'deficit', 'The stock of money has not changed, but in a boom each note changes hands many more times a month.', 'The velocity of circulation has risen.'),
  ca('velocity', 'hoarding', 'Shoppers in a boom spend their pay on the first day instead of over the month.', 'Money is being spent faster.'),
  ca('hoarding', 'shortage', 'Godowns are full of onions, but traders hold them back until the price climbs.', 'The scarcity is artificial.'),
  ca('hoarding', 'velocity', 'Dealers buy up sugar and keep it off the market to make buyers believe that it is scarce.', 'Goods are being stockpiled, not lost.'),
  ca('shortage', 'hoarding', 'Floods destroy half the vegetable crop of a region.', 'Less has really been produced.'),
  ca('shortage', 'union', 'Factories run at half speed because coal cannot be had in the needed quantity.', 'A factor of production is truly scarce.'),
  ca('union', 'shortage', 'After a long strike, textile workers get a 30% wage rise and cloth prices go up.', 'Higher wages have raised the cost of production.'),
  ca('union', 'tax', 'Workers bargain together for higher pay and firms add the extra cost to their prices.', 'The push comes from wages.'),
  ca('tax', 'union', 'The duty on soap is doubled, and soap makers raise the price by the same amount.', 'The tax is passed on to buyers.'),
  ca('tax', 'deficit', 'To protect their profit, sellers add a new tax on goods to the price.', 'An indirect tax has been passed on.'),
];
export const causeTemplate = classify('cause-of-inflation', 'c13', 'easy', {
  ask: 'Which cause of inflation does this show?',
  labels: CAUSE,
  scenes: CAUSE_SCENES,
  hint: 'Ask what has changed: the money, how fast it is spent, the goods on sale, wages or taxes.',
});
export const causePairTemplate = pair('two-causes-of-inflation', 'c13', 'complex', {
  ask: 'Name the cause of inflation in each case.',
  labels: CAUSE,
  scenes: CAUSE_SCENES,
  hint: 'For each case ask what has changed: the money, its speed, the goods on sale, wages or taxes.',
});
