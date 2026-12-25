/** F22 word templates: kinds of working capital, what decides the need, the stages of the cycle, and policies of level and finance. */
import type { Template } from '../api';
import { cat, classifyTemplate, fact, factTemplate, item, matchTemplate, scene, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './F23.shared';

const KINDS: Fact[] = [
  fact('Gross working capital is the total of current assets.', 'Gross working capital is the total of current liabilities.', 'Net working capital is what is left of that total after current liabilities.'),
  fact('Net working capital is negative when current liabilities exceed current assets.', 'Net working capital is negative when fixed assets exceed current assets.', 'It compares current assets with current liabilities.'),
  fact('Permanent working capital is the level needed all through the year.', 'Permanent working capital is the level needed only in the busy season.', 'What comes and goes with the season is temporary working capital.'),
  fact('The items inside permanent working capital change, though its level stays.', 'The items inside permanent working capital stay the same, as with a building.', 'Old stock is sold and new stock takes its place.'),
  fact('Permanent working capital tends to rise as a business grows.', 'Permanent working capital stays fixed as a business grows.', 'Larger sales call for a higher minimum of stock, debtors and cash.'),
  fact('Net working capital can be read as the part of current assets paid for by long-term funds.', 'Net working capital can be read as the part of current assets paid for by trade creditors.', 'Short-term creditors have paid for the rest of current assets.'),
  fact('Seasonal working capital is a kind of temporary working capital.', 'Seasonal working capital is a kind of permanent working capital.', 'It falls away when the season is over.'),
  fact('Buying a machine with cash from the bank lowers net working capital.', 'Buying a machine with cash from the bank leaves net working capital as it was.', 'A current asset has been turned into a fixed one.'),
  fact('Collecting money from a debtor at book value leaves net working capital unchanged.', 'Collecting money from a debtor at book value raises net working capital.', 'One current asset, a debt, turns into another, cash.'),
  fact('Paying a trade creditor in cash leaves net working capital unchanged.', 'Paying a trade creditor in cash lowers net working capital.', 'Current assets and current liabilities fall by the same sum.'),
];

const NEED: Fact[] = [
  fact('A bus company selling tickets for cash usually needs less working capital than a shipbuilder.', 'A bus company selling tickets for cash usually needs more working capital than a shipbuilder.', 'It holds little stock and has almost no debtors.'),
  fact('A longer production process raises the need for working capital.', 'A longer production process lowers the need for working capital.', 'Material, wages and overheads wait longer to become cash.'),
  fact('Rising prices of material raise the money needed for the same quantity of stock.', 'Rising prices of material lower the money needed for the same quantity of stock.', 'Each unit in the store costs more to replace.'),
  fact('Easier credit from suppliers reduces the working capital that a firm must find.', 'Easier credit from suppliers adds to the working capital that a firm must find.', 'The suppliers wait, and the firm keeps its money for longer.'),
  fact('More liberal credit to customers raises the need for working capital.', 'More liberal credit to customers lowers the need for working capital.', 'Money stays longer in the hands of customers.'),
  fact('Steady output through the year in a seasonal trade builds up stock before the season.', 'Steady output through the year in a seasonal trade keeps stock at nil before the season.', 'Goods are made in quiet months and sold in the busy ones.'),
  fact('Quick turnover of stock lets a firm do more business with the same working capital.', 'Quick turnover of stock makes a firm need more working capital for the same business.', 'The same money goes round more often.'),
  fact('Too much working capital can lower the return on total assets.', 'Too much working capital is certain to raise the return on total assets.', 'Idle stock and cash earn little and still have to be financed.'),
  fact('Too little working capital can stop production for want of material.', 'Too little working capital can stop production by filling the store with material.', 'Without money to pay, supplies dry up.'),
  fact('Sales that grow much faster than long-term funds can leave a profitable firm short of cash.', 'A firm that makes a profit is safe from any shortage of cash.', 'Stock and debtors must be paid for before the profit comes in as cash.'),
];

const POLICY: Fact[] = [
  fact('A conservative policy keeps a high level of current assets for a given level of sales.', 'A conservative policy keeps a low level of current assets for a given level of sales.', 'More stock and cash make a shortage less likely.'),
  fact('An aggressive level of current assets gives a higher return on assets if sales and profit are not hurt.', 'An aggressive level of current assets gives a lower return on assets even if sales and profit are not hurt.', 'The same profit is earned on fewer assets.'),
  fact('Costs of shortage fall as the level of current assets rises.', 'Costs of shortage rise as the level of current assets rises.', 'Lost sales and stopped machines are less likely with more in store.'),
  fact('Carrying costs rise as the level of current assets rises.', 'Carrying costs fall as the level of current assets rises.', 'More money, space and insurance are tied up.'),
  fact('The best level of current assets is where carrying and shortage costs together are lowest.', 'The best level of current assets is where the costs of shortage alone are lowest.', 'Cutting one cost to nothing makes the other very large.'),
  fact('Under a matching plan, long-term funds pay for permanent current assets.', 'Under a matching plan, short-term loans pay for permanent current assets.', 'Each source lasts about as long as the need it serves.'),
  fact('Under a conservative plan of finance, long-term funds pay for part of the temporary current assets too.', 'Under a conservative plan of finance, short-term loans pay for part of the fixed assets too.', 'The firm then depends less on loans that must be renewed.'),
  fact('Under an aggressive plan of finance, short-term loans pay for part of the permanent current assets.', 'Under an aggressive plan of finance, long-term funds pay for all of the temporary current assets.', 'The firm accepts the risk of renewal to save cost while short-term rates are lower.'),
  fact('Using more short-term loans in place of long-term ones lowers the current ratio.', 'Using more short-term loans in place of long-term ones raises the current ratio.', 'Current liabilities rise and current assets stay the same.'),
  fact('Short-term rates can at times be higher than long-term rates.', 'Short-term rates stay below long-term rates at all times.', 'They depend on the money market, so an aggressive plan does not save cost in every year.'),
];

type Stage = 'raw' | 'work' | 'goods' | 'debts';
const stages = classifyTemplate<Stage>({
  id: 'F22.period-that-changes',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    raw: cat('Raw material storage period', 'This changes when material waits a longer or shorter time before use.'),
    work: cat('Work in progress period', 'This changes when goods take a longer or shorter time to make.'),
    goods: cat('Finished goods storage period', 'This changes when finished goods wait a longer or shorter time for a sale.'),
    debts: cat('Debt collection period', 'This changes when customers pay sooner or later.'),
  },
  ask: 'Which period of the operating cycle does this change first?',
  hints: ['Where are the goods, or the money, when the change happens?'],
  items: [
    item('A bicycle maker starts to buy steel tubes once a quarter and not once a month.', 'raw', 'goods', 'Larger and rarer deliveries lie longer in the store before use.'),
    item('A supplier of yarn moves next door, so the mill can order day by day.', 'raw', 'work', 'With daily deliveries, yarn hardly waits before it is used.'),
    item('Fearing a rise in price, a biscuit maker lays in sugar for five months.', 'raw', 'goods', 'The sugar will wait up to five months to be used.'),
    item('A new kiln fires tiles in four hours, where the old one took two days.', 'work', 'goods', 'The tiles are unfinished for a shorter time.'),
    item('Machines break down often, and half-made pumps pile up between two shops.', 'work', 'raw', 'The pumps have been started and are not finished, so they are work in progress.'),
    item('A tailoring unit moves its cutting and stitching rooms side by side, and a shirt is done in one day, not three.', 'work', 'raw', 'Less waiting between steps shortens the time to make a shirt.'),
    item('A rival opens nearby, and packed soap lies in the depot for six weeks, not three.', 'goods', 'debts', 'The soap is complete. It is waiting for a buyer.'),
    item('A furniture maker starts to work to order, and chairs leave on the day they are finished.', 'goods', 'work', 'Finished chairs no longer wait for a buyer.'),
    item('An umbrella maker starts to work all through the year, though most sales are in June and July.', 'goods', 'raw', 'Finished umbrellas wait for the season.'),
    item('Dealers are offered 2% off if they pay within ten days, and most of them do.', 'debts', 'goods', 'The goods are sold already. Only the wait for money is shorter.'),
    item('Credit terms are raised from 30 to 60 days to win new dealers.', 'debts', 'goods', 'Customers now hold the money for longer after the sale.'),
    item('Invoices go out by e-mail on the day of dispatch, and no longer ten days later.', 'debts', 'work', 'Customers start to count their credit days sooner, so money comes in sooner.'),
  ],
});

const TRADES: Scene[] = [
  scene('Two firms have the same yearly sales. One sells vegetables for cash in the market. The other builds lifts to order over eight months. Which needs more working capital, and why?', 'The lift maker, as its cycle is much longer', [
    ['The vegetable seller, as its goods can spoil', 'Took the risk of loss for the size of the need.', 'Goods that spoil are bought daily, so little money is tied up.'],
    ['Both the same, as their sales are the same', 'Looked at sales and not at time.', 'The need depends on how long each rupee is out, as well as on sales.'],
    ['The lift maker, as it owns costlier machines', 'Mixed up fixed and working capital.', 'Machines are fixed assets. It is unfinished lifts that tie up working capital.'],
  ], 'The seller turns goods into cash in a day. The lift maker pays for material and labour for months before the customer pays.'),
  scene('A profitable firm doubles its sales in a year on borrowed short-term money and cannot pay its wages in March. Its debtors and stock have also doubled. What is the best name for its trouble?', 'Overtrading', [
    ['Undertrading', 'Exchanged the two terms.', 'An undertrading firm does too little business for its funds.'],
    ['Permanent insolvency', 'Took a shortage of cash for a loss of wealth.', 'Its assets are worth more than its debts. They are only not in cash.'],
    ['Overcapitalisation', 'Expected too much capital.', 'The firm has too little long-term money for its size.'],
  ], 'The firm does more business than its long-term funds can carry. Each new sale needs stock and credit before it brings in cash.'),
  scene('A toy maker sells 70% of its toys between October and December. It has two choices: make toys at an even rate all year, or make them mostly just before the season. What does even production do?', 'It raises stock, but keeps output smooth', [
    ['It lowers stock, but needs more workers', 'Turned the effect round.', 'Toys made in summer wait until October, so stock is higher.'],
    ['It has no effect on working capital at all', 'Looked at the year’s total only.', 'The same total leaves more money tied up in some months.'],
    ['It raises the debtors, but not the stock', 'Mixed up production and collection.', 'Debtors depend on when toys are sold, and that has not changed.'],
  ], 'Even production avoids overtime and idle machines. The price is a large stock of finished toys before the season.'),
  scene('Prices of steel rise by a fifth. A maker of gates keeps the same tonnes in stock and gives the same credit days. It raises its own prices. What happens to its need for working capital?', 'It rises, though quantities are the same', [
    ['It stays, as the tonnes are the same', 'Counted goods and not money.', 'The same tonnes cost more, and working capital is a sum of money.'],
    ['It falls, as each gate brings in more', 'Counted the higher price as a gain in cash.', 'Dearer gates on credit also mean larger debtors.'],
    ['It rises only if credit days are longer', 'Looked at one cause only.', 'Both price and time decide the need. Here the price has changed.'],
  ], 'Stock and debtors are both held at higher prices, so more money goes round for the same business.'),
  scene('A dairy buys milk each morning, sells it by evening for cash, and pays the farmers every fifteen days. What is likely to be true of its working capital?', 'It may be negative without any trouble', [
    ['It has to be large, as milk is bought daily', 'Took frequent buying for a large stock.', 'The milk is gone by the evening.'],
    ['If it is negative, the dairy must be failing', 'Took a negative figure for a sign of loss.', 'Cash comes in every day, long before the farmers are paid.'],
    ['It equals fifteen days of its fixed costs', 'Tied the figure to an item that does not decide it.', 'Stock, debtors and creditors decide it.'],
  ], 'Customers pay at once and suppliers wait. The farmers’ money pays for more than the dairy’s current assets, and it is renewed every day.'),
  scene('A company finds that goods move well and customers pay on time, but it still holds cash equal to eight months of costs at 3% interest. What is this a sign of?', 'Too much working capital, at a cost', [
    ['Sound working capital, as cash is safe', 'Looked at safety only.', 'Safety beyond need has a price: the money could earn more elsewhere.'],
    ['Too little working capital in the firm', 'Expected any fault to be a shortage.', 'Eight months of costs is far more than a well-run firm needs in cash.'],
    ['A shortage of permanent assets in use', 'Moved to another question.', 'Nothing is said of a lack of machines or buildings.'],
  ], 'Idle money earns less than the funds behind it cost. Part of it could repay loans, be invested or go back to the owners.'),
  scene('A bank tightens its lending in a slump. Which firm is hurt first?', 'One that renews a loan every 90 days', [
    ['One that has issued ten-year debentures', 'Took any borrowing as equal.', 'Its money stays until the debentures fall due.'],
    ['One that works mostly with its own funds', 'Chose the safest of the four.', 'It has no loan that the bank could refuse to renew.'],
    ['One whose suppliers give it longer credit', 'Took credit from suppliers for a bank loan.', 'Longer credit from suppliers eases its need for the bank.'],
  ], 'A loan that has to be renewed four times a year can be refused four times a year. That is the renewal risk of short-term finance.'),
  scene('A machine maker’s sales swing with booms and slumps. In a boom, how does its need for working capital usually move?', 'It rises, for stock and debtors both grow', [
    ['It falls, as goods are sold more quickly', 'Saw the speed and not the size.', 'Faster sales help, but a much larger volume is in hand and on credit.'],
    ['It stays, as only profit moves in a boom', 'Kept the balance sheet still.', 'More sales need more material, more work in progress and more credit.'],
    ['It falls, for customers then pay in advance', 'Assumed a change in terms.', 'Nothing in a boom makes customers pay in advance as a rule.'],
  ], 'More orders need more material, more goods in progress and more credit to customers. The need falls again in a slump, though often with a delay.'),
];

const PLANS: Scene[] = [
  scene('A firm has fixed assets of ₹ 40 lakh, permanent current assets of ₹ 20 lakh and seasonal needs of up to ₹ 10 lakh. Its long-term funds are ₹ 66 lakh. Which plan of finance does it follow?', 'Conservative', [
    ['Matching', 'Stopped at the word permanent.', 'Matching needs long-term funds of ₹ 60 lakh, and it has ₹ 66 lakh.'],
    ['Aggressive', 'Reversed the test.', 'Under an aggressive plan long-term funds are below ₹ 60 lakh.'],
    ['Overtrading', 'Took a plan of finance for a kind of trouble.', 'Long-term funds more than cover what is always needed.'],
  ], 'Long-term funds pay for all permanent assets and ₹ 6 lakh of the seasonal need as well. In quiet months some of the money is idle.'),
  scene('A firm has fixed assets of ₹ 50 lakh, permanent current assets of ₹ 30 lakh and seasonal needs of up to ₹ 12 lakh. Its long-term funds are ₹ 68 lakh. Which plan of finance does it follow?', 'Aggressive', [
    ['Conservative', 'Reversed the test.', 'Under a conservative plan long-term funds are above ₹ 80 lakh.'],
    ['Matching', 'Accepted that long-term funds cover the fixed assets.', 'They also have to cover all ₹ 30 lakh of permanent current assets.'],
    ['Undertrading', 'Took a plan of finance for a kind of trouble.', 'Nothing is said of too little business.'],
  ], 'Long-term funds should be ₹ 80 lakh to match. Here ₹ 12 lakh of the permanent need rests on short-term money.'),
  scene('A firm has fixed assets of ₹ 35 lakh, permanent current assets of ₹ 25 lakh and seasonal needs of up to ₹ 9 lakh. Its long-term funds are ₹ 60 lakh. Which plan of finance does it follow?', 'Matching', [
    ['Conservative', 'Took any large sum of long-term funds for caution.', 'They cover the permanent assets exactly, and none of the seasonal need.'],
    ['Aggressive', 'Saw the short-term loans of the season.', 'Short-term loans for a seasonal need are what matching asks for.'],
    ['Moderate level of stock', 'Mixed up the level of current assets with their finance.', 'The question is where the money comes from.'],
  ], '₹ 35 lakh + ₹ 25 lakh = ₹ 60 lakh. Long-term funds pay for the permanent assets, and short-term loans for the season.'),
  scene('A finance manager wants to replace debentures by bank loans for 90 days, as these cost 2% less today. Which risk should the board weigh first?', 'The loans may not be renewed, or only at a higher rate', [
    ['The fixed assets will wear out faster under short loans', 'Linked finance to the life of a machine.', 'The machines wear out just the same, however they are financed.'],
    ['The current ratio will rise above a safe level', 'Turned the effect round.', 'It falls, as current liabilities rise.'],
    ['The firm will be left with idle funds in quiet months', 'Named the weak side of the opposite plan.', 'Idle funds are a cost of long-term money for a seasonal need.'],
  ], 'The saving of 2% is certain only for the first 90 days. After that both the rate and the renewal are open.'),
  scene('A new manager cuts stock and debtors by half. Return on assets goes up in the first quarter. What should the board ask before it praises the change?', 'Whether sales or production were lost for want of stock and credit', [
    ['Whether the current ratio has gone up as well', 'Chose a figure that does not test the policy.', 'A cut in current assets normally lowers the ratio.'],
    ['Whether fixed assets were cut in the same proportion', 'Looked at the wrong assets.', 'The policy is about stock and debtors.'],
    ['Whether depreciation was charged on the lower stock', 'Applied depreciation to stock.', 'Stock is not depreciated.'],
  ], 'An aggressive level pays only if sales hold. Shortage costs, such as lost orders, may come later than the saving.'),
  scene('Which pair describes the choice on current assets most fairly?', 'More of them: less risk and usually less return', [
    ['More of them: less risk and usually more return', 'Expected both good things at once.', 'Extra stock and cash earn little and have to be financed.'],
    ['Fewer of them: less risk and usually more return', 'Expected both good things at once.', 'With fewer current assets, a delay or a rush of orders is harder to meet.'],
    ['Fewer of them: more risk and usually less return', 'Took the risk to lower the return as well.', 'Fewer assets behind the same profit give a higher return, if sales hold.'],
  ], 'Safety and return pull against each other. The policy is a choice between them.'),
  scene('Two firms sell the same goods. Firm K holds current assets of 50% of sales, all of it financed for the long term. Firm M holds 25% and pays for most of it with 90-day loans. Which statement is sound?', 'Firm M takes more risk on both counts', [
    ['Firm K takes more risk on both counts', 'Reversed the two policies.', 'More stock and longer loans both make a firm safer.'],
    ['Firm M is safer, as its loans are smaller', 'Judged by the size of the loan.', 'Its loans must be renewed four times a year, and its stock is thin.'],
    ['Both take equal risk, as the goods are the same', 'Looked at the goods and not at the policies.', 'Risk here comes from the level of current assets and from their finance.'],
  ], 'Firm M is aggressive in the level of its current assets and in the way it finances them. Its return may be higher, and so is its risk.'),
  scene('In a certain year the money market is tight, and 90-day loans cost more than ten-year debentures. What becomes of the usual case for an aggressive plan of finance?', 'It loses its saving in cost, and the risk remains', [
    ['It grows stronger, as short loans are repaid sooner', 'Took a short life for a low cost.', 'The loans have to be renewed, at the higher rate.'],
    ['It is unchanged, as the plan never rests on cost', 'Forgot why firms choose it.', 'A lower rate is the main reason to accept the risk.'],
    ['It becomes the same as a conservative plan of finance', 'Judged the plan by its cost.', 'The plans differ in what long-term funds pay for, whatever the rates.'],
  ], 'Firms accept the risk of renewal because short-term money is usually cheaper. When it is dearer, nothing is gained.'),
];

export const wordTemplates: Template[] = [
  ...[
    matchTemplate({
      id: 'F22.match-terms', conceptId: 'c1', difficulty: 'easy', intro: 'Match each term with its meaning.', heads: ['Term', 'Meaning'],
      pairs: [
        ['Gross working capital', 'All current assets together'],
        ['Net working capital', 'Current assets less current liabilities'],
        ['Permanent working capital', 'The level needed all through the year'],
        ['Temporary working capital', 'The extra need of a season or a rush'],
        ['Operating cycle', 'From buying material to collecting cash'],
        ['Cash cycle', 'From paying suppliers to collecting cash'],
        ['Overtrading', 'More business than the funds can carry'],
        ['Matching plan', 'Each source lasts as long as the need'],
      ],
      hints: ['Start with the pair you are surest of.'],
    }),
    factTemplate({ id: 'F22.true-need', conceptId: 'c2', difficulty: 'easy', about: 'the need for working capital', facts: NEED, hints: ['Follow a rupee: how long is it away from the bank account?'] }),
    sceneTemplate({ id: 'F22.need-in-different-trades', conceptId: 'c2', difficulty: 'medium', scenes: TRADES, hints: ['How much is spent, and for how long is it out?'] }),
    stages,
    statementsTemplate({ id: 'F22.three-statements-policy', conceptId: 'c5', difficulty: 'complex', about: 'policies on working capital', facts: POLICY, hints: ['Ask of each statement whether it speaks of the level of current assets or of their finance.'] }),
    sceneTemplate({ id: 'F22.which-plan-of-finance', conceptId: 'c6', difficulty: 'complex', scenes: PLANS, hints: ['Compare long-term funds with fixed assets and permanent current assets together.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'F22.tf-kinds', conceptId: 'c1', difficulty: 'easy', facts: KINDS, hints: ['Current assets, or the excess over current liabilities?'] }),
];
