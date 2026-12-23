/**
 * E18 word templates: the two kinds of credit control (c10), bank rate policy (c11), open market operations
 * (c12), qualitative controls (c14), the choice of policy (c15) and what limits each tool (c16).
 */
import { builders, type Label, type Scene, type SortItem, type StatementBank } from './E24.builders';

const { classify, pair, sort, statements, twoStatements } = builders('E18');

// ---------------------------------------------------------------- c10: the two kinds, and the tools

const inside = (text: string, because: string): SortItem => ({ text, in: true, because });
const outside = (text: string, because: string): SortItem => ({ text, in: false, because });
export const QUANTITY_ITEMS: SortItem[] = [
  inside('A rise in the bank rate', 'The bank rate acts on the total quantity of credit.'),
  inside('Sale of Government securities by the central bank', 'Open market operations act on the total quantity of credit.'),
  inside('A cut in the cash reserve ratio', 'The reserve ratio acts on the total quantity of credit.'),
  inside('A fall in the rate at which the central bank rediscounts bills', 'That rate is the bank rate, which acts on total credit.'),
  outside('A request to banks to lend less to speculators in land', 'A request is moral suasion, a qualitative control.'),
  outside('An order that banks give no loans for hoarding grain', 'It bars one use of credit, so it is qualitative.'),
  outside('Advice to lend more to small farmers', 'It steers credit to one group, so it is qualitative.'),
  outside('A direction to lend more in backward districts', 'It steers credit to an area, so it is qualitative.'),
];
export const quantitativeTemplate = sort('quantitative-tools', 'c10', 'easy', {
  ask: 'Which of these are quantitative controls of credit?',
  items: QUANTITY_ITEMS,
  hint: 'Does it change the total of all credit, or only where credit goes?',
});

type Tool = 'rate' | 'market' | 'ratio' | 'suasion' | 'directive';
const TOOLS: Record<Tool, Label> = {
  rate: { name: 'Bank rate policy', why: 'Bank rate policy changes what banks pay to borrow from the central bank.' },
  market: { name: 'Open market operations', why: 'Open market operations are the buying and selling of securities by the central bank.' },
  ratio: { name: 'Variation of the reserve ratio', why: 'This tool changes the share of deposits that banks must keep as cash.' },
  suasion: { name: 'Moral suasion', why: 'Moral suasion is a request to banks, with no legal force.' },
  directive: { name: 'Directives', why: 'A directive is a binding order to banks about some kind of loan.' },
};
const t = (is: Tool, near: Tool, text: string, because: string): Scene<Tool> => ({ text, is, near, because });
export const TOOL_SCENES: Scene<Tool>[] = [
  t('rate', 'ratio', 'The central bank makes its loans to banks dearer, so banks raise what they charge their own borrowers.', 'The charge on loans from the central bank is the bank rate.'),
  t('rate', 'market', 'Banks now pay less when the central bank rediscounts their bills.', 'The rate for rediscounting bills is the bank rate.'),
  t('market', 'rate', 'The central bank sells Government bonds, and buyers pay by drawing on their bank deposits.', 'The central bank is selling securities.'),
  t('market', 'ratio', 'To put more cash into banks, the central bank buys bonds from them.', 'The central bank is buying securities.'),
  t('ratio', 'market', 'Banks must keep ₹ 5 in cash for every ₹ 100 of deposits, where ₹ 4 was enough before.', 'The required share of cash has been raised.'),
  t('ratio', 'rate', 'Banks may now lend a larger part of each deposit, because less of it has to be held as cash.', 'The required share of cash has been lowered.'),
  t('suasion', 'directive', 'The Governor meets the heads of banks and asks them to go slow on loans for buying gold.', 'It is a request and not an order.'),
  t('suasion', 'directive', 'A letter urges banks to help flood-hit weavers, but no bank breaks the law if it does not.', 'There is no legal force behind it.'),
  t('directive', 'suasion', 'Banks are ordered not to give any loan against stocks of sugar.', 'It is a binding order on one kind of loan.'),
  t('directive', 'suasion', 'The central bank uses its legal power to bar loans for speculation in shares.', 'It is an order with the force of law.'),
];
export const toolTemplate = classify('tool-in-action', 'c10', 'easy', {
  ask: 'Which tool of credit control is this?',
  labels: TOOLS,
  scenes: TOOL_SCENES,
  hint: 'Look for a rate, a sale or purchase, a share of deposits, a request or an order.',
});
export const toolPairTemplate = pair('two-tools-of-control', 'c10', 'complex', {
  ask: 'Name the tool of credit control in each case.',
  labels: TOOLS,
  scenes: TOOL_SCENES,
  hint: 'Take each case alone: a rate, a trade in securities, a share of deposits, a request or an order?',
});

// ---------------------------------------------------------------- c11: bank rate policy

export const BANK_RATE: StatementBank = {
  trues: [
    ['A higher bank rate makes loans to the public dearer', 'Banks pass on what they pay to the central bank.'],
    ['The bank rate is also called the discount rate', 'It is the rate at which the central bank rediscounts bills.'],
    ['The bank rate is cut when more credit is wanted', 'Cheaper funds let banks lend more cheaply.'],
    ['Market rate less bank rate is the margin of banks', 'Banks borrow at one rate and lend at the other.'],
    ['Demand for bank loans falls when the bank rate goes up', 'Dearer loans attract fewer borrowers.'],
  ],
  falses: [
    ['A higher bank rate makes banks lend more', 'Reversed the effect.', 'Dearer funds raise lending rates and reduce the demand for loans.'],
    ['The bank rate is what banks pay to their depositors', 'Took a deposit rate for the bank rate.', 'It is what the central bank charges banks.'],
    ['The market rate falls when the bank rate rises', 'Moved the two rates apart.', 'The two rates move in the same direction.'],
    ['The bank rate decides which trades get loans', 'Took it for a qualitative control.', 'It acts on all credit and not on particular trades.'],
    ['Each bank fixes the bank rate for itself', 'Took it for a lending rate.', 'The central bank fixes the bank rate.'],
  ],
};
export const bankRateTemplate = statements('bank-rate-statements', 'c11', 'easy', 'the bank rate', 'It is the price of funds from the central bank. Follow it to the borrower.', BANK_RATE);

// ---------------------------------------------------------------- c12: open market operations

export const OMO: StatementBank = {
  trues: [
    ['Selling securities reduces the power of banks to give credit', 'Buyers pay with bank money, so banks lose cash.'],
    ['Buying securities enlarges the cash base of banks', 'The central bank pays out money for them.'],
    ['When banks themselves buy the securities, less is left for loans to the public', 'The funds go into securities instead of loans.'],
    ['Buying bonds at a higher price lowers their effective rate of interest', 'The yearly interest is fixed, so a dearer bond yields less.'],
    ['Open market operations are a quantitative control', 'They act on the total quantity of credit.'],
  ],
  falses: [
    ['Selling securities puts more cash into banks', 'Reversed the flow of money.', 'Buyers pay the central bank, so cash leaves the banks.'],
    ['The central bank sells securities when it wants credit to grow', 'Reversed the purpose.', 'It buys securities to expand credit.'],
    ['Open market operations mean changing the cash that banks must hold by law', 'Took them for the reserve ratio.', 'They are purchases and sales of securities.'],
    ['Open market operations direct loans to chosen industries', 'Took them for a qualitative control.', 'They act on total credit, not on its direction.'],
    ['The yearly interest paid on an old bond rises when its price rises', 'Thought that the interest follows the price.', 'The yearly interest is fixed. Only the effective rate changes.'],
  ],
};
export const omoTemplate = twoStatements('open-market-two-statements', 'c12', 'medium', 'open market operations', 'Follow the money: who pays whom when a security is sold?', OMO);

// ---------------------------------------------------------------- c14: qualitative controls

type Method = 'purpose' | 'area' | 'suasion' | 'priority';
const METHODS: Record<Method, Label> = {
  purpose: { name: 'Barring loans for a purpose', why: 'That would be an order against loans for one kind of use.' },
  area: { name: 'Steering credit to an area', why: 'That would send credit to a region or place.' },
  suasion: { name: 'Moral suasion', why: 'That would be a request that banks are free to refuse in law.' },
  priority: { name: 'Favouring a priority sector', why: 'That would send credit to a chosen line of work, wherever it is.' },
};
const m = (is: Method, near: Method, text: string, because: string): Scene<Method> => ({ text, is, near, because });
export const METHOD_SCENES: Scene<Method>[] = [
  m('purpose', 'suasion', 'Banks are ordered to give no loans for storing onions until prices rise.', 'Loans for one use, hoarding, are forbidden.'),
  m('purpose', 'priority', 'An order stops bank finance for speculation in land.', 'One use of credit is barred.'),
  m('purpose', 'area', 'Loans for buying gold are prohibited in every part of the country.', 'The ban is on a use and not on a place.'),
  m('area', 'priority', 'Banks are told to lend a larger share in hill districts, whatever the borrower’s trade.', 'Credit is steered by place.'),
  m('area', 'purpose', 'A backward region gets a larger quota of bank loans of every kind.', 'Credit is steered to a region.'),
  m('suasion', 'purpose', 'The Governor appeals to bankers to be careful with loans for cars, but issues no order.', 'An appeal without legal force is moral suasion.'),
  m('suasion', 'priority', 'Bank heads are requested to do more for exporters. The law does not oblige them to agree.', 'It is a request, so it is moral suasion.'),
  m('priority', 'area', 'Banks must give a fixed part of their loans to farming, in any State.', 'Credit is steered to a line of work.'),
  m('priority', 'suasion', 'A binding rule makes banks set aside part of their loans for small industries.', 'Credit is steered to a favoured sector by order.'),
];
export const selectiveMethodTemplate = classify('selective-method', 'c14', 'easy', {
  ask: 'Which form of qualitative control is this?',
  labels: METHODS,
  scenes: METHOD_SCENES,
  hint: 'Is it a ban on a use, a push to a place, a push to a line of work, or only a request?',
});
export const SELECTIVE: StatementBank = {
  trues: [
    ['Qualitative controls act on the direction of credit', 'They decide where credit goes and not how much there is in all.'],
    ['Moral suasion has no legal force', 'It is only a request.'],
    ['Selective controls can check speculation without starving industry of credit', 'They act on one use and leave the rest alone.'],
    ['Selective controls suit an economy that needs more credit for investment', 'A cut in all credit would hold back its growth.'],
    ['The central bank may take steps against a bank that ignores its request', 'It is the guardian of the banking system, so banks usually comply.'],
  ],
  falses: [
    ['Qualitative controls change the total quantity of credit by altering the bank rate', 'Took a quantitative tool for a qualitative one.', 'The bank rate is a quantitative tool.'],
    ['Moral suasion is an order that banks must obey by law', 'Took a request for a directive.', 'It has no legal compulsion behind it.'],
    ['A directive is only advice, which banks are free to ignore', 'Took a directive for moral suasion.', 'A directive is a binding order.'],
    ['Selective controls treat all borrowers alike', 'Missed the meaning of selective.', 'They favour some uses of credit and hold back others.'],
    ['Buying Government securities is a selective control', 'Misplaced open market operations.', 'It adds to total credit, so it is quantitative.'],
  ],
};
export const selectiveTemplate = twoStatements('selective-two-statements', 'c14', 'medium', 'qualitative controls of credit', 'Qualitative controls act on where credit goes. Ask also whether there is legal force.', SELECTIVE);

// ---------------------------------------------------------------- c15: choosing the policy

export const SQUEEZE_ITEMS: SortItem[] = [
  inside('Raising the bank rate', 'Dearer funds raise lending rates and cut the demand for loans.'),
  inside('Selling Government securities', 'Buyers pay with bank money, so banks have less to lend.'),
  inside('Raising the cash reserve ratio', 'Banks must hold more cash and can lend less.'),
  inside('Charging banks more to rediscount bills', 'This is a rise in the bank rate.'),
  outside('Lowering the bank rate', 'Cheaper funds make credit grow.'),
  outside('Buying Government securities', 'Money flows into banks, so they can lend more.'),
  outside('Lowering the cash reserve ratio', 'Banks can lend a larger part of deposits.'),
  outside('Paying out cash for bonds held by banks', 'This is a purchase of securities, which adds to the funds of banks.'),
];
export const squeezeTemplate = sort('moves-that-cut-credit', 'c15', 'medium', {
  ask: 'Prices are rising fast, and the central bank wants less bank credit. Which of these moves would help?',
  items: SQUEEZE_ITEMS,
  hint: 'For each move ask whether banks end up with more or less to lend, or at a higher or lower cost.',
});

type Policy = 'tighten' | 'ease' | 'curb' | 'steer';
const POLICY: Record<Policy, Label> = {
  tighten: { name: 'Raise the bank rate and the cash reserve ratio', why: 'That would make all credit dearer and scarcer.' },
  ease: { name: 'Lower the bank rate and the cash reserve ratio', why: 'That would make all credit cheaper and more plentiful.' },
  curb: { name: 'Order banks to stop loans for that one use', why: 'That fits only when a single use of credit is doing harm.' },
  steer: { name: 'Direct banks to lend more to that one group', why: 'That fits only when one group is short of credit.' },
};
const p = (is: Policy, near: Policy, text: string, because: string): Scene<Policy> => ({ text, is, near, because });
export const POLICY_SCENES: Scene<Policy>[] = [
  p('tighten', 'ease', 'Prices of nearly all goods are rising, and bank loans of every kind are growing fast.', 'General inflation fed by credit calls for less credit in all.'),
  p('tighten', 'curb', 'Demand has run ahead of supply in the whole economy because loans are cheap for everyone.', 'The trouble is general, so the cure must act on all credit.'),
  p('ease', 'tighten', 'A recession has set in: sales, jobs and prices are falling in all trades.', 'In a recession credit is made cheaper and more plentiful.'),
  p('ease', 'steer', 'Factories everywhere stand idle, as loans have become too dear for all of them.', 'All trades need cheaper credit.'),
  p('curb', 'tighten', 'Prices are steady, except that traders are borrowing to hoard pulses and only pulses are getting dearer.', 'One use of credit does the harm, so only that use is stopped.'),
  p('curb', 'steer', 'Industry is getting the loans it needs, but bank money is also feeding a frenzy of speculation in land.', 'Stopping one use protects the rest.'),
  p('steer', 'ease', 'Big firms borrow with ease, while handloom weavers are refused loans by every bank.', 'One group is short of credit, so credit is directed to it.'),
  p('steer', 'curb', 'Total credit is enough, but small farmers get almost none of it.', 'The total is right and the direction is wrong.'),
];
export const rightPolicyTemplate = classify('right-policy', 'c15', 'medium', {
  ask: 'Which step fits best?',
  labels: POLICY,
  scenes: POLICY_SCENES,
  hint: 'First ask whether the trouble is general or lies in one place. Then ask whether credit is too much or too little.',
});

// ---------------------------------------------------------------- c16: what limits each tool

type Limit = 'sources' | 'demand' | 'yield' | 'force';
const LIMIT: Record<Limit, Label> = {
  sources: { name: 'Banks have other sources of cheap funds', why: 'Then banks would not need to borrow from the central bank.' },
  demand: { name: 'Businesses do not wish to borrow', why: 'Then cheaper credit would find no takers.' },
  yield: { name: 'The effective interest on bonds changes', why: 'That happens when large purchases push up the price of bonds.' },
  force: { name: 'The tool has no legal force', why: 'Then banks could refuse without breaking any law.' },
};
const l = (is: Limit, near: Limit, text: string, because: string): Scene<Limit> => ({ text, is, near, because });
export const LIMIT_SCENES: Scene<Limit>[] = [
  l('sources', 'demand', 'The bank rate goes up, but banks keep their lending rates as they are, since they borrow cheaply elsewhere.', 'Bank rate policy works only if banks depend on the central bank.'),
  l('sources', 'force', 'Banks have ample deposits at low cost and take no loans from the central bank, so a dearer bank rate changes nothing.', 'They do not need the central bank’s funds.'),
  l('demand', 'sources', 'The bank rate is cut in a deep slump, yet loans do not grow, as factories already have more machines than they can use.', 'Without profitable openings there is no demand for loans.'),
  l('demand', 'yield', 'Purchases of securities leave banks full of cash, but few firms come for a loan because sales are poor.', 'Banks can offer credit but cannot make anyone take it.'),
  l('yield', 'demand', 'Heavy buying of a bond by the central bank doubles its price, which was no part of the plan.', 'A dearer bond with the same yearly interest gives a lower effective rate.'),
  l('yield', 'sources', 'To add cash, the central bank buys bonds at ever higher prices, and buyers now earn 5% where they earned 10%.', 'The effective rate of interest falls as the price rises.'),
  l('force', 'sources', 'Banks are asked to lend less for luxury cars, and two of them politely decline.', 'Moral suasion is only a request.'),
  l('force', 'demand', 'An appeal to lend more to weavers is heard with respect and then ignored by some banks.', 'No law stands behind an appeal.'),
];
export const whyFailedTemplate = classify('why-the-tool-fell-short', 'c16', 'complex', {
  ask: 'Which limit of credit control does this show?',
  labels: LIMIT,
  scenes: LIMIT_SCENES,
  hint: 'Is the trouble with the banks’ funds, with borrowers, with bond prices, or with the law?',
});
export const LIMITS: StatementBank = {
  trues: [
    ['Bank rate policy is weak when banks can get funds cheaply elsewhere', 'They then have no need to borrow from the central bank.'],
    ['A low bank rate may fail to raise credit when businesses see few openings', 'Nobody borrows without a use for the money.'],
    ['Changing the reserve ratio suits an economy with a poorly developed money market', 'It reaches every bank and needs no market in securities.'],
    ['Open market purchases can change the effective interest on bonds without any such aim', 'A higher price lowers the yield.'],
    ['Banks cannot control how willing people are to borrow', 'That depends on business conditions outside the banks.'],
  ],
  falses: [
    ['Bank rate policy works best when banks never borrow from the central bank', 'Reversed the condition.', 'The bank rate reaches only banks that depend on its loans.'],
    ['Cheap credit always leads to more borrowing', 'Forgot the demand for loans.', 'In a slump businesses may not want loans at any rate.'],
    ['Open market operations need no market in securities', 'Overlooked what is bought and sold.', 'They need buyers and sellers of securities.'],
    ['Moral suasion binds banks more tightly than a directive', 'Swapped a request and an order.', 'A directive has legal force and moral suasion does not.'],
    ['A change in the reserve ratio reaches only banks that borrow from the central bank', 'Took it for the bank rate.', 'Every bank must keep the reserve.'],
  ],
};
export const limitsTemplate = twoStatements('limits-two-statements', 'c16', 'complex', 'the limits of credit control', 'Ask what each tool needs in order to work.', LIMITS);
