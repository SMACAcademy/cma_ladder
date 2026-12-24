/** V04 word templates: money terms and real terms, rises that differ, depreciation and tax, slips in an appraisal, and advice. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './V04.shared';

type K = 'moneyFlow' | 'realFlow' | 'moneyRate' | 'realRate';
const TERMS: Record<K, Category> = {
  moneyFlow: { label: 'A flow in money terms', means: 'This is a number of rupees that will really be paid on its date, with all rises in it.' },
  realFlow: { label: 'A flow in real terms', means: 'This is stated at the prices of today, so later rises are left out.' },
  moneyRate: { label: 'A rate in money terms', means: 'This rate holds the wanted gain and makes up for the rise in prices as well.' },
  realRate: { label: 'A rate in real terms', means: 'This rate measures the gain in buying power, after the rise in prices.' },
};
const CASES: Item<K>[] = [
  item('A lease fixes a rent of ₹ 6 lakh for each of the next five years.', 'moneyFlow', 'realFlow', 'The sum is fixed in rupees, whatever prices do.'),
  item('A machine will be written off for tax by ₹ 4 lakh a year. This saves ₹ 1 lakh of tax each year.', 'moneyFlow', 'realFlow', 'The saving is the same number of rupees each year. It follows the old price, not later ones.'),
  item('A tariff order says that a solar plant gets ₹ 3.10 a unit for 25 years, with no change. The plant lists its yearly receipts on this basis.', 'moneyFlow', 'realFlow', 'A price without any change is fixed in money.'),
  item('A planner writes: wages ₹ 80 lakh in year 1, ₹ 86.4 lakh in year 2 and ₹ 93.3 lakh in year 3, as pay will rise by 8% a year.', 'moneyFlow', 'realFlow', 'The rise in pay is already in these sums.'),
  item('A plan shows sales of ₹ 50 lakh in each of five years, “at the price list of today”.', 'realFlow', 'moneyFlow', 'The price list of today leaves out later rises.'),
  item('An engineer puts the repairs of year 6 at ₹ 9 lakh, which is what the same work costs this month.', 'realFlow', 'moneyFlow', 'This is the price of today for work of a later year.'),
  item('A hospital expects 2,000 scans a year and multiplies them by the fee charged at present, for every year.', 'realFlow', 'moneyFlow', 'The present fee is used for all years, so rises are left out.'),
  item('A sum due in year 4 has been divided by the price level expected for that year, with today as 1.', 'realFlow', 'moneyFlow', 'Dividing by the price level brings it back to the prices of today.'),
  item('A bank lends at 11% a year. The borrower pays back a fixed number of rupees.', 'moneyRate', 'realRate', 'Lenders quote rates in money. Part of the 11% only makes up for rising prices.'),
  item('A firm finds its cost of capital from the present market price of its shares and debentures, and from the rupees that investors expect.', 'moneyRate', 'realRate', 'Expected rupees hold the expected rise in prices, so this rate does too.'),
  item('Owners want to be able to buy 9% more goods with their money after each year.', 'realRate', 'moneyRate', 'The gain is measured in goods, so it is a gain in buying power.'),
  item('A bond pays 3% a year on a sum that is itself raised each year with consumer prices.', 'realRate', 'moneyRate', 'The rise in prices is made good apart from the 3%.'),
  item('A plan divides 1.144 by 1.04 and uses the result less 1 as its rate.', 'realRate', 'moneyRate', 'Growth in money divided by the growth of prices leaves the real growth, 10% here.'),
  item('A plan multiplies 1.09 by 1.05 and uses the result less 1 as its rate.', 'moneyRate', 'realRate', 'Wanted gain and rise in prices together give the money rate.'),
];

const BASICS: Fact[] = [
  fact('Flows in money terms are discounted at a rate in money terms.', 'Flows in money terms are discounted at a rate in real terms.', 'Flow and rate must both hold inflation, or both leave it out.'),
  fact('Flows at today’s prices are discounted at a real rate.', 'Flows at today’s prices are discounted at the borrowing rate of a bank.', 'A bank’s rate holds expected inflation, and flows at today’s prices do not.'),
  fact('Done properly, work in money terms and work in real terms give the same net present value.', 'Work in real terms always gives a lower net present value than work in money terms.', 'Inflation is put into both flows and rate, or into neither. The value today does not change.'),
  fact('The cost of capital that is read from market prices is a rate in money terms.', 'The cost of capital that is read from market prices is a rate in real terms.', 'Investors look at the rupees they expect, and allow for rising prices.'),
  fact('The outlay that is paid today is the same in money terms and in real terms.', 'The outlay that is paid today must be divided by the price level of the last year.', 'Today’s money is the yardstick of both.'),
  fact('A flow in real terms is found by dividing the money of a year by the price level of that year.', 'A flow in real terms is found by multiplying the money of a year by the price level of that year.', 'Dividing takes the rise in prices out again.'),
  fact('Real terms use general inflation, as owners spend their gains on goods of all kinds.', 'Real terms use the rise in price of the firm’s own product.', 'Buying power depends on prices in general.'),
  fact('One plus the money rate is one plus the real rate, times one plus inflation.', 'The money rate is exactly the real rate plus inflation.', 'The plain sum leaves out the product of the two rates.'),
  fact('If prices rise and the flows are left at today’s prices, a money rate makes a project look too poor.', 'If prices rise and the flows are left at today’s prices, a money rate makes a project look too good.', 'Inflation is then taken off through the rate, but was never put into the flows.'),
  fact('Money flows discounted at a real rate make a project look too good.', 'Money flows discounted at a real rate make a project look too poor.', 'The flows hold the rise in prices, and the rate does not take it off.'),
  fact('When prices fall in general, the real rate is higher than the money rate.', 'When prices fall in general, the real rate is lower than the money rate.', 'The same rupees then buy more each year.'),
  fact('A bank’s rate of 9% with inflation of 9% leaves the lender no gain in buying power.', 'A bank’s rate of 9% with inflation of 9% leaves the lender a real gain of 9%.', '1.09 ÷ 1.09 is 1.'),
];

const SPECIFIC: Fact[] = [
  fact('If wages rise faster than prices in general, they rise in real terms too.', 'If wages rise faster than prices in general, they stay the same in real terms.', 'Divided by the price level, they still grow.'),
  fact('With a rise of its own for each line, it is simplest to work in money terms.', 'With a rise of its own for each line, only work in real terms is allowed.', 'Money terms take each line forward at its own rate. Real terms would need a second step, but they are allowed.'),
  fact('A cost that is fixed by contract falls in real terms while prices rise.', 'A cost that is fixed by contract stays the same in real terms while prices rise.', 'The same rupees are worth less each year.'),
  fact('Today’s amount and the real rate may be used for a line that rises with general prices.', 'Today’s amount and the real rate may be used for every line, whatever its own rise.', 'The short cut works only if the rise of the line and general inflation cancel out.'),
  fact('If a selling price cannot follow costs, the yearly cash shrinks even when sales grow in rupees.', 'If sales grow in rupees, the yearly cash cannot shrink.', 'Costs may grow by more rupees than sales.'),
  fact('A small difference between the rise of sales and the rise of costs can decide on a project with a thin margin.', 'A small difference between the rise of sales and the rise of costs never matters over a few years.', 'The margin is a small difference between two large figures.'),
  fact('General inflation is used to turn money into buying power, not to raise a line that has a rate of its own.', 'General inflation replaces the rate of each line as soon as it is known.', 'The line follows its own price.'),
  fact('A line that rises more slowly than general prices falls in real terms.', 'A line that rises more slowly than general prices still rises in real terms.', 'Its rupees grow, but they buy less.'),
  fact('Import costs may rise faster than home prices when the rupee falls.', 'Import costs always rise at the same rate as home prices.', 'They depend on foreign prices and on the exchange rate as well.'),
  fact('Volume growth and price rise of a line are multiplied.', 'Volume growth and price rise of a line are added up for the exact figure.', 'The higher price is paid on the higher volume.'),
  fact('An amount that is given for year 1 in money terms has its first rise in year 2.', 'An amount that is given for year 1 in money terms has its first rise in year 1.', 'The rise up to year 1 is already in the amount.'),
  fact('An index of consumer prices may be a poor guide to the price of steel.', 'An index of consumer prices shows how the price of steel will move.', 'Steel follows a market of its own.'),
];

const TAX: Fact[] = [
  fact('Depreciation for tax does not rise with prices, as it is a share of the price once paid.', 'Depreciation for tax rises each year with general inflation.', 'The tax rules start from the actual cost.'),
  fact('The tax saved by depreciation is a flow in money terms.', 'The tax saved by depreciation is a flow at today’s prices that takes the real rate.', 'It is a fixed number of rupees, whatever prices do.'),
  fact('With an unchanged tax rate, inflation makes the tax on a project heavier in real terms.', 'With an unchanged tax rate, inflation leaves the tax on a project unchanged in real terms.', 'Profit rises with prices, but the depreciation that is taken off does not.'),
  fact('In a real-terms appraisal, the tax saved by depreciation is first divided by the price level.', 'In a real-terms appraisal, the tax saved by depreciation is used as it stands.', 'It is stated in the money of later years and must be brought to today’s prices.'),
  fact('Of two ways to write off a price for tax, the quicker one loses a smaller share of its worth through inflation.', 'Of two ways to write off a price for tax, the slower one loses a smaller share of its worth through inflation.', 'Savings that come early lose less of their buying power.'),
  fact('A gain on the sale of a machine may come from inflation alone and still be taxed.', 'A gain on the sale of a machine that comes from inflation alone is never taxed.', 'Tax compares the price in rupees with the value for tax, unless a rule says otherwise.'),
  fact('Interest on a loan is not taken off the yearly flows if the cost of capital already holds it.', 'Interest on a loan is taken off the yearly flows because prices rise.', 'Inflation changes nothing here: the rate already charges for the money.'),
  fact('Working capital grows with prices even if the volume stays the same.', 'Working capital stays the same as long as the volume stays the same.', 'The same stock costs more, and customers owe more.'),
  fact('Only the yearly increase of working capital is an outflow.', 'The whole working capital is an outflow of every year.', 'What was put in before is still in place.'),
  fact('At the end of a project, working capital comes back at its last level in money.', 'At the end of a project, working capital comes back at the level of the first day.', 'All additions are set free too, if stock is sold and customers pay.'),
  fact('Rising prices make working capital cost more, even though all of it comes back.', 'Working capital that comes back in full costs a project nothing.', 'Money is tied up and earns nothing on the way.'),
  fact('Depreciation funds based on old prices may not be enough to buy the next machine.', 'Depreciation funds based on old prices are always enough to buy the next machine.', 'The next machine is paid at the prices of its own day.'),
];

const SLIPS: Scene[] = [
  {
    stem: 'A planner lists ten years of flows “at today’s prices” and discounts them at 13%, the rate at which the firm could borrow. Inflation is 5%. The project is turned down by a narrow margin. What is wrong?',
    correct: 'The rate holds inflation, but the flows do not',
    wrong: [
      err('The flows hold inflation, but the rate does not', 'Turned the case round.', 'Flows at today’s prices leave later rises out.', true),
      err('The rate should have been 18%, for risk and inflation', 'Added inflation once more.', 'A borrowing rate already holds expected inflation.'),
      err('Nothing, as lenders do look at the borrowing rate', 'Accepted a mixture.', 'A rate must fit the kind of flows that it is used on.'),
    ],
    why: 'Inflation is taken off through the rate, yet it was never put into the flows. The project may well be sound.',
  },
  {
    stem: 'An analyst raises sales, wages and depreciation by 6% a year each and discounts at the money rate. A colleague says that one line should have been left alone. Which one, and what does it do to NPV?',
    correct: 'Depreciation; the NPV shown is too high',
    wrong: [
      err('Depreciation; the NPV shown is too low', 'Found the line, but missed the direction.', 'Too much depreciation means too little tax in the sheet, so NPV looks too high.', true),
      err('Wages; the NPV shown is too low', 'Chose a line that does rise.', 'Pay follows prices sooner or later.'),
      err('Sales; the NPV shown is too high', 'Chose a line that does rise.', 'Selling prices may be raised unless a contract fixes them.'),
    ],
    why: 'Tax allows a share of the old price only. Raising it invents a tax saving.',
  },
  {
    stem: 'A shop chain plans a new store for six years. The plan holds stock of ₹ 40 lakh at the start and gets back ₹ 40 lakh at the end. All goods become dearer by 7% a year. Sales in rupees have been raised by 7% a year. What has been forgotten?',
    correct: 'The money to be added to stock each year, and its return at the end',
    wrong: [
      err('Nothing, as the number of goods on the shelves stays the same', 'Looked at goods, not at money.', 'The same goods cost more to buy each year.', true),
      err('The loss of ₹ 40 lakh, as the first stock is sold within weeks', 'Took a change of goods for a loss.', 'Stock that is sold is bought again. The money stays tied up.'),
      err('The full purchase of stock in each year, as a further outlay', 'Counted the whole stock each year.', 'Purchases are in the yearly costs. Only the rise of the stock is an extra flow.'),
    ],
    why: 'Stock worth ₹ 40 lakh needs ₹ 42.8 lakh a year later. The ₹ 2.8 lakh is an outflow. The last level comes back when the store closes.',
  },
  {
    stem: 'For a real-terms appraisal, a trainee takes the real rate of 9% and three lines at today’s prices: sales, wages and the tax saved by depreciation, all as given. Which line does not fit?',
    correct: 'The tax saved by depreciation, as it is fixed in money',
    wrong: [
      err('Wages, as they rise faster than prices in general', 'Read something into the case.', 'At today’s prices with no word on their rise, wages fit a real rate.', true),
      err('Sales, as a selling price is never known for later years', 'Asked for certainty.', 'Every plan rests on estimates. The terms are what matters here.'),
      err('None, as three lines of one project take one rate', 'Kept the rate and forgot the terms.', 'All lines must be stated in the same terms first.'),
    ],
    why: 'The saving is the same number of rupees each year. It must be divided by the price level of its year before the real rate is used.',
  },
  {
    stem: 'A firm finds a real rate of 7% by taking inflation of 6% from its money rate of 13%. It then values flows at today’s prices for 20 years. Why should it have used 1.13 ÷ 1.06?',
    correct: 'The exact real rate is 6.6%, and over 20 years the gap adds up',
    wrong: [
      err('The exact real rate is 19.8%, and the plan is far too rosy', 'Multiplied where division is needed.', '1.13 × 1.06 puts inflation in a second time.', true),
      err('The exact real rate is 7%, but the division is easier to explain', 'Took the rough rate for the exact one.', '1.13 ÷ 1.06 is 1.066.'),
      err('It should not, as 7% makes up for the risk of a long plan', 'Gave an error a purpose.', 'Risk is allowed for openly, not through a rough sum.'),
    ],
    why: 'The factor for year 20 is about 0.28 at 6.6% and 0.26 at 7%. Far flows would be shown some 7% too low.',
  },
  {
    stem: 'A bus firm finds the NPV of a depot in money terms. It then divides this NPV by the price level of the last year, “to make it real”. What do you say?',
    correct: 'Leave it, as an NPV is already in money of today',
    wrong: [
      err('Do it, as an NPV in money terms holds the inflation of all years', 'Corrected a second time.', 'The money rate has taken inflation out on the way to today.', true),
      err('Divide by the price level of the first year instead', 'Kept the idea and changed the year.', 'No division is needed.'),
      err('Multiply by the price level of the last year instead', 'Turned the slip round.', 'That would give a sum in the money of the last year.'),
    ],
    why: 'Discounting at the money rate brings each flow to today. Money terms and real terms meet there, so nothing is left to correct.',
  },
  {
    stem: 'The wage line of a plan starts with ₹ 30 lakh for year 1, agreed with the union. The analyst enters ₹ 32.4 lakh for year 1, “as pay rises by 8%”. What went wrong?',
    correct: 'The first rise falls in year 2, as year 1 is already agreed in money',
    wrong: [
      err('The first rise falls in year 1, but it should have been the general rate', 'Changed the rate and not the date.', 'The sum for year 1 is fixed. Nothing is added to it.', true),
      err('Wages should be left at ₹ 30 lakh for all years, as they are agreed', 'Took one agreed year for all.', 'Only year 1 is agreed.'),
      err('Nothing, as an amount is always raised for the first year', 'Followed a habit.', 'That holds for amounts at the prices of today, not for a sum of year 1.'),
    ],
    why: 'Read for which date an amount is stated. The sums are ₹ 30 lakh, ₹ 32.4 lakh and so on.',
  },
  {
    stem: 'A board compares two reports on the same plant. Report 1 shows yearly flows that rise from ₹ 20 lakh to ₹ 29 lakh. Report 2 shows ₹ 19 lakh in every year. Both reach the same NPV. A director finds this impossible. What explains it?',
    correct: 'Report 1 is in money terms, report 2 in real terms, each with its own rate',
    wrong: [
      err('Report 1 has used a lower discount rate, which makes up for the rises', 'Got the order of the rates wrong.', 'Rising money flows need the higher, money rate.', true),
      err('Report 2 has left inflation out by mistake, and the match is luck', 'Took real terms for a mistake.', 'Real flows leave inflation out on purpose, and so does the real rate.'),
      err('One of the outlays must be wrong, as higher flows give a higher NPV', 'Looked at the flows alone.', 'The rate differs as well.'),
    ],
    why: 'Inflation of about 5% lies between the two rows, and also between the two rates.',
  },
  {
    stem: 'A cement firm has a rate of 14% in money terms. Power makes up half of its costs and has become dearer by 11% a year, while cement prices rise by 4%. The planner raises “everything by 5%, the official figure”. What is the danger?',
    correct: 'The margin is shown too high, as power grows faster than sales',
    wrong: [
      err('The margin is shown too low, as cement grows more slowly than 5%', 'Drew the wrong conclusion.', 'Sales at 5% instead of 4% and power at 5% instead of 11% both lift the margin.', true),
      err('None, as one rate for all lines leaves the margin unchanged', 'Praised the source of the error.', 'Even with one rate the margin in rupees grows. Here it will shrink.'),
      err('The rate of 14% must be cut to 5% to match the plan', 'Changed the rate instead of the flows.', 'The rate in money terms fits flows in money terms.'),
    ],
    why: 'Official inflation is an average of many prices. A plan needs the prices of its own lines.',
  },
  {
    stem: 'A firm must replace its press in eight years and sets aside the yearly depreciation, based on the old price. A press costs 6% more each year. What will happen?',
    correct: 'The sums set aside will not pay for the next press, unless they earn enough',
    wrong: [
      err('The sums set aside will be just enough, as depreciation adds up to the price', 'Confused the old price with the next one.', 'Depreciation adds up to the old price only.', true),
      err('The sums set aside will be too much, as old machines lose value', 'Mixed up the old and the new machine.', 'The new one has to be paid at the prices of its day.'),
      err('The sums set aside do not matter, as depreciation is no payment', 'Used a true sentence in the wrong place.', 'The question is whether money will be there when the press is bought.'),
    ],
    why: 'After eight rises of 6% the price is about 59% higher. The sums must earn interest that closes this gap.',
  },
  {
    stem: 'A plan in money terms uses a rate of 12%. The central bank now expects inflation to be three points lower for years. The planner cuts the rise of all prices by three points and leaves the rate at 12%. Is that right?',
    correct: 'No, the money rate should fall as well if owners want the same real gain',
    wrong: [
      err('Yes, as the cost of capital has nothing to do with inflation', 'Cut the link between the two.', 'Investors ask for a money rate that makes up for the inflation they expect.', true),
      err('No, the rate should rise by three points to make up for lower prices', 'Moved the rate the wrong way.', 'Less inflation needs less making up for.'),
      err('Yes, as lower prices must always lower the value of a project', 'Took the result of the slip for a law.', 'If flows and rate both change, value today changes little.'),
    ],
    why: 'Flows and rate belong to the same view of the future. If one is changed, the other has to follow.',
  },
  {
    stem: 'A toll road plan shows year-5 receipts of ₹ 8 crore in money terms and year-5 repairs of ₹ 2 crore at today’s prices. The sheet subtracts one from the other. What must be done first?',
    correct: 'Bring both to the same terms, for example by raising the repairs',
    wrong: [
      err('Discount both at the money rate, and subtract only then', 'Thought that discounting mends it.', 'The repairs still lack five years of rises.', true),
      err('Raise both by five years of inflation, and then subtract', 'Raised a sum that has risen already.', 'The receipts are in money terms and hold the rises.'),
      err('Leave out the repairs, as their price in year 5 is not known', 'Dropped a real cost.', 'An estimate is better than nil.'),
    ],
    why: 'Sums in different terms cannot be added or subtracted. Repairs go up to money terms, or receipts go down to today’s prices.',
  },
];

const ADVICE: Scene[] = [
  {
    stem: 'A supplier offers Nirjhar Pumps Ltd a service contract: ₹ 10 lakh a year, fixed for six years. Doing the work itself would cost the firm ₹ 9 lakh a year at today’s prices, rising by 9% a year. The money rate is 12%. A manager says: “Do it ourselves, 9 is less than 10.” What do you advise?',
    correct: 'Take the contract: own cost passes ₹ 10 lakh in year 2 and goes on rising',
    wrong: [
      err('Do it ourselves: the saving comes first, and later costs count for less', 'Used discounting as an excuse.', 'Year 1 saves only ₹ 0.19 lakh. By year 6, own work costs ₹ 5 lakh more than the contract.', true),
      err('Do it ourselves: a fixed price rises in real terms over the years', 'Turned the effect round.', 'A fixed number of rupees falls in real terms while prices rise.'),
      err('Take the contract: a fixed price is always cheaper than one’s own work', 'Drew the lesson too widely.', 'At ₹ 15 lakh, for instance, it would not be.'),
    ],
    why: 'Own cost is ₹ 9.81 lakh in year 1, ₹ 10.69 lakh in year 2 and ₹ 15.09 lakh in year 6. The firm should still ask how sure the supplier is to stay in business at this price.',
  },
  {
    stem: 'Project P earns most of its cash in years 1 to 3, project Q in years 8 to 12 under a price fixed in rupees. Both have the same NPV at 4% inflation. The board fears that inflation may be 8%, and that its money rate would then rise. Which project suits this fear better?',
    correct: 'Project P, as it gets its cash back before prices have run far',
    wrong: [
      err('Project Q, as its price is fixed and so cannot be hurt by inflation', 'Took a fixed price for a safe one.', 'The rupees are safe. What they buy is not.', true),
      err('Project Q, as late cash grows with prices for a longer time', 'Overlooked the fixed price.', 'The cash of Q does not grow.'),
      err('Either, as inflation leaves net present value unchanged', 'Used a rule without its condition.', 'That is so only if all flows rise with prices.'),
    ],
    why: 'A higher money rate cuts the value of far, fixed rupees most. Project Q would need a price clause.',
  },
  {
    stem: 'A plan has an NPV of ₹ 6 lakh if wages rise by 7% a year, and of nil if they rise by 8.1%. In the last ten years wages in the trade rose by 6% to 10% a year. What should the report say?',
    correct: 'NPV is positive on the plan, but a likely rise of wages would wipe it out',
    wrong: [
      err('NPV is positive, so the plan is sound and needs no further word', 'Kept a weak point from the board.', 'The limit of 8.1% lies well inside what has been seen.', true),
      err('NPV is negative, as wages have risen by up to 10%', 'Took the worst year for the plan.', 'An outer case is no estimate.'),
      err('Wages should be left at today’s level, so that the doubt goes away', 'Hid the doubt.', 'Pay will rise. A sheet without it is wrong.'),
    ],
    why: 'The rate of rise at which the choice turns tells the board where to look: pay clauses, output for each hour, or a price clause.',
  },
  {
    stem: 'A public works firm bids for a road that takes three years. Bitumen is 40% of the cost and has moved between −5% and +20% a year. The client offers either a fixed price, or a price 2% lower with a clause that follows a bitumen index. The margin is 6%. What do you advise?',
    correct: 'Take the clause: 2% buys cover against a rise that could eat the margin',
    wrong: [
      err('Take the fixed price: it is higher by 2%, and a price is a price', 'Compared two prices and left out the risk.', 'A rise of 20% in 40% of the cost is 8% of the cost.', true),
      err('Take the fixed price: bitumen might also become cheaper', 'Counted on the lucky side.', 'A small firm can hardly bear the other side.'),
      err('Take neither: work with uncertain prices has no net present value', 'Asked for certainty.', 'Each plan has some doubt. The clause limits it.'),
    ],
    why: 'In one bad year, bitumen alone could cost more than the whole margin. The index clause moves this risk to the client.',
  },
  {
    stem: 'Two boilers do the same work. Boiler S costs ₹ 30 lakh and burns gas for ₹ 12 lakh a year at today’s prices. Boiler T costs ₹ 45 lakh and burns gas for ₹ 8 lakh. At stable gas prices both cost the same over their life. Gas is now expected to rise by 8% a year, faster than prices in general. What changes?',
    correct: 'Boiler T becomes the better one, as its saving grows with the price of gas',
    wrong: [
      err('Boiler S becomes the better one, as less money is tied up in it', 'Looked at the price only.', 'The saving on gas now grows each year and outweighs the higher price.', true),
      err('Nothing, as both boilers burn gas and so are hit alike', 'Overlooked the quantity.', 'Boiler S burns half as much again, so it is hit harder.'),
      err('Nothing, as a rise in prices is made up for by the money rate', 'Used the short cut out of place.', 'That holds only for lines that rise with general prices.'),
    ],
    why: 'If one input is expected to become dearer than the rest, the choice shifts to the machine that needs less of it.',
  },
  {
    stem: 'A foreign parent asks its Indian unit for a plan in real terms. The unit has sales that follow general prices, a rent fixed for ten years and tax savings from depreciation. What is the safest way to prepare it?',
    correct: 'List all lines in money, divide each year by its price level, use the real rate',
    wrong: [
      err('List all lines as they stand today, and discount them at the real rate', 'Mixed two kinds of lines.', 'Rent and tax savings are fixed in money and would be shown too high.', true),
      err('List all lines in money, and discount them at the real rate', 'Mixed money flows with a real rate.', 'This would show the project far too good.'),
      err('Leave out rent and tax savings, as they do not follow prices', 'Dropped lines that are awkward.', 'They are real flows of cash and must be in the plan.'),
    ],
    why: 'Once every line is in money of its year, one division for each year gives real terms. The NPV is that of the plan in money terms.',
  },
  {
    stem: 'A mine will close after four years. A dealer offers to buy its trucks at that time for ₹ 25 lakh, fixed today. The market price for such trucks would be ₹ 22 lakh today and should rise by 6% a year. The mine manager says: “25 is more than 22, sign.” What do you say?',
    correct: 'Do not sign for the price alone: ₹ 22 lakh will be ₹ 27.8 lakh by then',
    wrong: [
      err('Sign: ₹ 25 lakh is ₹ 3 lakh more than the trucks are worth', 'Compared money of two dates.', '₹ 22 lakh is a price of today, ₹ 25 lakh a sum of year 4.', true),
      err('Sign: the ₹ 25 lakh will also rise by 6% a year', 'Overlooked that the sum is fixed.', 'The dealer pays ₹ 25 lakh and no more.'),
      err('Do not sign: a price can never be fixed for four years ahead', 'Refused for a reason that is none.', 'It can. The question is what the certainty is worth.'),
    ],
    why: '22 × 1.06⁴ = 27.8. The mine would give up ₹ 2.8 lakh of year 4 for a certain price. That may be worth it, but the manager should know the figure.',
  },
  {
    stem: 'A family firm turns down a cold store with an NPV of −₹ 4 lakh. You see that the sheet has flows at today’s prices, a money rate of 13%, and prices rising by 5%. The files also show that a new power tariff would add ₹ 1 lakh of cost a year. What do you recommend?',
    correct: 'Work it out again with matching terms and the new tariff, and decide then',
    wrong: [
      err('Accept it, as the mixture of terms always hides a sound project', 'Jumped from an error to the opposite answer.', 'The right NPV is higher, but nobody knows yet by how much.', true),
      err('Reject it, as the new tariff can only make things worse', 'Saw one of two effects.', 'The error in the terms works the other way.'),
      err('Reject it, as a sheet with one error cannot be trusted at all', 'Threw the project out with the sheet.', 'The project may be good even if the sheet is not.'),
    ],
    why: 'One correction raises NPV and the other lowers it. Only a new sheet can tell which is larger.',
  },
  {
    stem: 'A firm has land for which a builder offers ₹ 80 lakh now, or ₹ 86 lakh in a year. Land in the area rises by about 5% a year. The money rate of the firm is 12%. The owner argues: “86 beats 80, and it even beats inflation.” What is your answer?',
    correct: 'Take ₹ 80 lakh now: at 12% it would grow to ₹ 89.6 lakh',
    wrong: [
      err('Take ₹ 86 lakh later: 7.5% is more than the rise of 5%', 'Measured by inflation.', 'The money has to earn 12%, not just keep its buying power.', true),
      err('Take ₹ 86 lakh later: the land rises on, so nothing is lost', 'Mixed up the land and the offer.', 'The builder pays ₹ 86 lakh, whatever the land is worth then.'),
      err('Take ₹ 80 lakh now: ₹ 86 lakh is only ₹ 81.9 lakh at today’s prices', 'Reached the answer for a reason that does not hold.', '₹ 81.9 lakh is more than ₹ 80 lakh. It is the wanted return that decides.'),
    ],
    why: 'To beat inflation is not enough. ₹ 86 lakh in a year is worth about ₹ 76.8 lakh today at 12%.',
  },
  {
    stem: 'A water works can buy a pump that lasts 3 years or one that lasts 7. Either would be replaced again and again. Prices of pumps rise with general prices, by 6% a year. The money rate is 13.4%. The engineer wants to spread each price over its life with the annuity factor at 13.4%. What do you advise?',
    correct: 'Spread them at the real rate of 7%, since each new pump costs more than the last',
    wrong: [
      err('Spread them at 13.4%, since pumps are paid for in money', 'Forgot the later pumps.', 'A sum that stays level in rupees cannot pay for pumps that become dearer. It makes the short life look too cheap.', true),
      err('Compare the two prices only, since both pumps do the same work', 'Left out the length of life.', 'One price buys 3 years of work, the other 7.'),
      err('Compare the net present values of one pump of each kind at 13.4%', 'Compared 3 years with 7.', 'Costs of unequal lives must be put on one footing first.'),
    ],
    why: '1.134 ÷ 1.06 = 1.07 (rounded). The equal yearly cost at the real rate is stated at today’s prices and rises with prices, as the pumps do.',
  },
  {
    stem: 'A shop can rent its rooms for eight years: at ₹ 10 lakh a year, fixed, or at ₹ 8 lakh in the first year and 6% more each year. Rent is paid at the end of the year. The money rate is 12%, with an annuity factor of 4.968 for eight years. The rising rents are worth ₹ 47.5 lakh today. The owner wants the fixed rent, “as the other one passes ₹ 10 lakh in year 5”. What do you say?',
    correct: 'The rising rent is cheaper: ₹ 47.5 lakh today against ₹ 49.7 lakh',
    wrong: [
      err('The fixed rent is cheaper: it adds up to less over the eight years', 'Guessed the totals, and added up money of different years.', 'The totals are ₹ 80 lakh for the fixed rent and ₹ 79.2 lakh for the other, whose low rents come first.'),
      err('The fixed rent is cheaper: the other one is higher in four of eight years', 'Counted years.', 'It is the years up to year 4 that weigh most.', true),
      err('Neither is cheaper: both make up for the same inflation', 'Took the two offers for the same thing.', 'Only their present values can show that, and these differ.'),
    ],
    why: '10 × 4.968 = 49.7. A fixed sum is a good shield if prices rise faster than planned. Here the shield costs ₹ 2.2 lakh, and the owner may still find it worth the money.',
  },
  {
    stem: 'A trader’s plan for three years has an NPV of ₹ 5 lakh at a money rate of 12%. Sales and costs rise by 8% a year, but the ₹ 60 lakh tied up in stock is kept at ₹ 60 lakh. With a stock that rises by 8% a year as well, its present cost would be ₹ 1.3 lakh higher. What should the report say?',
    correct: 'Accept, but with an NPV of ₹ 3.7 lakh and a warning that stock will eat cash',
    wrong: [
      err('Accept with an NPV of ₹ 5 lakh, since all of the stock is sold in the end', 'Took money that comes back for money that costs nothing.', 'The additions are tied up for a year or two at 12%.', true),
      err('Reject, since the plan leaves out a cost and cannot be trusted', 'Turned a small error into a refusal.', 'Put right, the plan still adds value.'),
      err('Reject, since the stock will need almost ₹ 10 lakh more than planned', 'Took the additions for a loss.', 'They come back. Only the time costs money.'),
    ],
    why: 'The need goes from ₹ 60 lakh to ₹ 64.8 lakh and ₹ 70.0 lakh. The firm must find this cash on the way, even though the project is sound.',
  },
  {
    stem: 'A press can be replaced now for ₹ 100 lakh, or in a year for ₹ 110 lakh. The old one will do the same work at the same cost for another year, and has no value now or then. The new one would last longer than it is needed in both cases. The money rate is 14%. The buyer says: “Order now and save ₹ 10 lakh.” What do you advise?',
    correct: 'Wait: ₹ 110 lakh in a year is only ₹ 96.5 lakh in money of today',
    wrong: [
      err('Order now: the price rises by 10% if the firm waits', 'Compared sums of two dates.', 'Money left in the firm for a year grows by 14%, more than the price.', true),
      err('Order now: a price can only go up while there is inflation', 'Looked at the direction only.', 'What counts is whether it rises faster than the money rate.'),
      err('Wait: a new press is never worth its price while the old one works', 'Made a rule out of one case.', 'If the price rose by 20%, ordering now would be right.'),
    ],
    why: '110 ÷ 1.14 = 96.5. Waiting saves ₹ 3.5 lakh in money of today. It would be otherwise if the old press were likely to break down.',
  },
];

const match = matchTemplate({
  id: 'V04.match-inflation-terms',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Money (nominal) flow', 'Rupees that will be paid on the date itself'],
    ['Real flow', 'A later sum stated at the prices of today'],
    ['Money (nominal) rate', 'Return that includes the making up for dearer goods'],
    ['Real rate', 'Growth of what one’s money can buy'],
    ['General inflation', 'Rise of prices on average, over all kinds of goods'],
    ['Specific inflation', 'Rise in the price of one line, such as steel or pay'],
    ['Price level', 'What costs ₹ 1 today, at the prices of a later date'],
    ['Tax shield of depreciation', 'Yearly saving that is a share of an old price'],
    ['Price clause', 'Term of a contract that lets a price follow an index'],
    ['Deflation', 'A time in which goods become cheaper on average'],
  ],
  hints: ['Is it a flow, a rate or a price?'],
});

export const wordTemplates: Template[] = [
  classifyTemplate({ id: 'V04.money-terms-or-real-terms', conceptId: 'c1', difficulty: 'easy', cats: TERMS, items: CASES, ask: 'What is this?', hints: ['Is it a sum or a rate?', 'Is the rise in prices in it?'] }),
  match,
  factTemplate({ id: 'V04.true-of-money-and-real', conceptId: 'c1', difficulty: 'easy', about: 'inflation in the appraisal of projects', ask: 'either', facts: BASICS, hints: ['Flow and rate must match.'] }),
  tfTemplate({ id: 'V04.tf-tax-and-working-capital', conceptId: 'c4', difficulty: 'medium', facts: TAX, hints: ['Does this sum follow prices, or does it stand still?'] }),
  statementsTemplate({ id: 'V04.three-statements-on-rises-that-differ', conceptId: 'c3', difficulty: 'medium', about: 'prices that rise at different rates', facts: SPECIFIC, hints: ['Compare the rise of the line with general inflation.'] }),
  sceneTemplate({ id: 'V04.what-went-wrong-in-the-sheet', conceptId: 'c6', difficulty: 'medium', scenes: SLIPS, hints: ['In which terms is each figure stated?'] }),
  sceneTemplate({ id: 'V04.advice-when-prices-rise', conceptId: 'c7', difficulty: 'complex', scenes: ADVICE, hints: ['Bring all sums to one date and to one kind of terms.'] }),
].map((t) => twoMarks(t as Template));
