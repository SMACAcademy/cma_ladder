/** F01 word templates: the three decisions, the aim, functions, agency, the finance head, and the world around the firm. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './finance.shared';

type Decision = 'invest' | 'finance' | 'dividend' | 'working';
const decisions = classifyTemplate<Decision>({
  id: 'F01.which-decision-is-this',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    invest: { label: 'Long-term investment', means: 'Long-term investment puts money into assets that serve for years, such as plant or another firm.' },
    finance: { label: 'Financing', means: 'Financing settles from where money comes, and in what mix of debt and equity.' },
    dividend: { label: 'Dividend', means: 'The dividend decision splits profit between what is paid out and what is kept.' },
    working: { label: 'Working capital', means: 'Working capital decisions deal with stock, debtors, cash and short-term dues.' },
  },
  ask: 'What kind of decision is this?',
  hints: ['Is money being raised, put to use for years, turned round in months, or handed to owners?'],
  items: [
    item('A tyre maker weighs up whether to build a second plant.', 'invest', 'finance', 'The plant ties up money for many years.'),
    item('A publisher thinks of buying a small rival.', 'invest', 'finance', 'Another business is an asset meant to earn for years.'),
    item('A bus company must choose between electric and diesel buses, which last twelve years.', 'invest', 'working', 'The choice is between assets with a long life.'),
    item('A dairy asks whether to issue debentures or new shares.', 'finance', 'invest', 'The question is where the money should come from.'),
    item('A builder repays a dear bank loan with a cheaper one.', 'finance', 'working', 'One source of money takes the place of another.'),
    item('A textile firm fixes the highest ratio of debt to equity that it will accept.', 'finance', 'dividend', 'The mix of sources is being settled.'),
    item('A software firm pays out a third of its profit and keeps the rest.', 'dividend', 'finance', 'Profit is split between owners and the business.'),
    item('Directors skip the payment to shareholders this year to keep cash for a new laboratory.', 'dividend', 'invest', 'What is settled here is how much of the profit is paid out.'),
    item('A company doubts whether shareholders would prefer a steady payment every year or one that follows profit.', 'dividend', 'working', 'The pattern of payments to owners is in question.'),
    item('A cloth dealer gives customers 45 days to pay in place of 30.', 'working', 'finance', 'Debtors are a current asset.'),
    item('A sweet shop decides how much sugar to keep in store.', 'working', 'invest', 'Stock is turned over within weeks.'),
    item('A printer settles how much cash to keep in the current account.', 'working', 'dividend', 'Cash for daily needs is part of working capital.'),
  ],
});

const AIM_FACTS: Fact[] = [
  fact('The usual aim of financial management is to raise the wealth of the shareholders.', 'The usual aim of financial management is to raise sales as far as possible.', 'Sales may grow while each rupee of sales loses money.'),
  fact('Financial management covers both raising funds and putting them to good use.', 'Financial management ends once the funds have been raised.', 'Funds that lie idle or are badly invested destroy value, however cheaply they were raised.'),
  fact('Investment, financing and dividend decisions affect one another.', 'Investment, financing and dividend decisions can be taken without regard to one another.', 'A higher dividend leaves less for investment, which then may need new funds.'),
  fact('An investment adds to wealth only if it earns more than the funds in it cost.', 'An investment adds to wealth whenever it shows some profit in the books.', 'Shareholders could earn the cost of capital elsewhere at the same risk.'),
  fact('More return usually has to be paid for by more risk.', 'More return can usually be had with no more risk.', 'If it were otherwise, everybody would choose the safe and better investment, and its price would rise.'),
  fact('Borrowed money puts a fixed charge on the firm in good and bad years.', 'Borrowed money costs the firm something only in years with a profit.', 'Interest is due whether or not there is a profit, and this makes debt risky for the borrower.'),
  fact('The dividend decision also settles how much profit is kept for growth.', 'The dividend decision has no effect on how much profit is kept.', 'What is not paid out stays in the business.'),
  fact('For a listed company, the share price is the usual measure of shareholders’ wealth.', 'For a listed company, the face value of a share is the usual measure of shareholders’ wealth.', 'The price shows what buyers will pay today. The face value never changes with success or failure.'),
];

const WEALTH_FACTS: Fact[] = [
  fact('The aim of wealth takes into account when cash comes in.', 'The aim of profit takes into account when cash comes in.', 'Wealth is a present value. Total profit treats a rupee of year 1 and of year 5 alike.'),
  fact('The aim of wealth takes risk into account.', 'The aim of profit takes risk into account.', 'Risky cash is discounted at a higher rate. A profit figure does not show how sure it is.'),
  fact('Wealth is built on cash flows.', 'Wealth is built on the profit shown in the accounts.', 'Accounting profit depends on methods, for instance of depreciation. Cash does not.'),
  fact('The word “profit” is vague, as it may be before or after tax, in total or per share.', 'The word “profit” has one clear meaning for every user.', 'An aim must be clear if managers are to be measured by it.'),
  fact('Cutting research may raise this year’s profit and still lower wealth.', 'Whatever raises this year’s profit also raises wealth.', 'Investors look at all the years to come. Lost products cost more than is saved now.'),
  fact('A rise in total profit may come with a fall in earnings per share.', 'A rise in total profit always comes with a rise in earnings per share.', 'New shares may bring in less than the old ones earn.'),
  fact('Even wealth as an aim can go wrong when managers pursue their own ends.', 'Wealth as an aim makes sure that managers act for the owners.', 'Where owners and managers are different people, an aim on paper is not enough.'),
  fact('A share price can move for reasons that managers do not control.', 'A share price moves only with the decisions of the managers.', 'Interest rates and the mood of the market move prices too, so one day’s price is a rough measure.'),
];

const FUNCTION_FACTS: Fact[] = [
  fact('Estimating how much money the firm needs comes before choosing the sources.', 'Choosing the sources of money comes before estimating how much the firm needs.', 'The amount, and the time for which it is needed, decide which sources fit.'),
  fact('Assets that serve for many years should as a rule be paid for with long-term funds.', 'Assets that serve for many years should as a rule be paid for with short-term loans.', 'A short loan falls due before the asset has earned its cost.'),
  fact('Too much working capital lowers the return, and too little puts payments at risk.', 'The more working capital a firm holds, the higher its return.', 'Idle cash and slow stock earn nothing, but a firm without cash cannot pay its suppliers.'),
  fact('Interest is usually a deductible cost for tax, while dividends are not.', 'Dividends are usually a deductible cost for tax, while interest is not.', 'This makes debt cheaper after tax and is a part of the financing decision.'),
  fact('Ratios help the finance manager to judge liquidity, profitability and the use of assets.', 'Ratios help the finance manager only to work out the tax of the firm.', 'Analysis of the statements shows where the firm is strong or weak.'),
  fact('Capital budgeting compares the cash an asset will bring with what it costs.', 'Capital budgeting shares out office expenses among departments.', 'It deals with outlays that pay back over several years.'),
  fact('The best mix of debt and equity is the one with the lowest overall cost of capital.', 'The best mix of debt and equity is the one with no debt in it.', 'Some debt lowers the average cost. Too much of it makes lenders and owners ask for more.'),
  fact('Buying another firm calls for a careful estimate of what that firm is worth.', 'Buying another firm at any price raises the wealth of the buyer’s shareholders.', 'If the price is above the worth, wealth moves from the buyer’s holders to the seller’s.'),
];

type Cost = 'monitor' | 'bond' | 'residual' | 'none';
const agencyCosts = classifyTemplate<Cost>({
  id: 'F01.which-agency-cost-is-this',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    monitor: { label: 'Monitoring cost', means: 'A monitoring cost is borne to watch the managers.' },
    bond: { label: 'Bonding cost', means: 'A bonding cost is borne by managers, or accepted by them, to show that they will act for the owners.' },
    residual: { label: 'Residual loss', means: 'A residual loss is the value lost because some decisions still differ from what owners would want.' },
    none: { label: 'Not an agency cost', means: 'A normal cost of business would arise even if the owner ran the firm alone.' },
  },
  ask: 'How does the theory of agency class this cost?',
  hints: ['Is someone watching, is someone giving a promise, or has value been lost in spite of both?'],
  items: [
    item('Shareholders pay for an independent audit of the accounts.', 'monitor', 'none', 'The audit checks what managers report to the owners.'),
    item('A board sets up a committee of independent directors to review large contracts.', 'monitor', 'bond', 'The committee watches decisions of the managers.'),
    item('A large holder pays an adviser to study the pay of the top managers.', 'monitor', 'residual', 'The study keeps an eye on managers.'),
    item('A chief executive agrees to return a bonus if the accounts turn out to be wrong.', 'bond', 'monitor', 'The manager gives a promise that ties the manager’s own money to honest figures.'),
    item('A new manager must buy shares of the firm and may not sell them for five years.', 'bond', 'residual', 'The manager’s own wealth now moves with that of the owners.'),
    item('Managers pay for insurance that makes good the loss of the firm if one of them cheats it.', 'bond', 'monitor', 'The managers themselves give the owners cover against their own dishonesty.'),
    item('In spite of all controls, managers turn down a good but risky project for fear of their jobs.', 'residual', 'monitor', 'The owners lose the value of a project that they would have wanted.'),
    item('Managers go on with a favourite product that loses money, though the board reviews it twice a year.', 'residual', 'monitor', 'The review did not prevent the loss of value.'),
    item('A firm grows by buying weak companies because its managers like to run a large group.', 'residual', 'bond', 'Value is lost because managers follow their own aim.'),
    item('A bakery pays more for flour after a poor harvest.', 'none', 'residual', 'The price of flour would rise for an owner who runs the bakery too.'),
    item('A shop run by its only owner pays rent for a larger room.', 'none', 'residual', 'Owner and manager are one person, so nobody acts for another.'),
    item('A truck company replaces worn tyres.', 'none', 'monitor', 'The work needs good tyres, whoever owns the trucks.'),
  ],
});

const matchRemedies = matchTemplate({
  id: 'F01.match-conflict-and-remedy',
  conceptId: 'c5',
  difficulty: 'medium',
  intro: 'Interests in a company may clash. Match each danger with the remedy that fits it best.',
  heads: ['Danger', 'Remedy'],
  hints: ['Who might be hurt, and what would tie the other side’s hands or interests?'],
  pairs: [
    ['Managers take life easy, as their pay is fixed', 'Pay that rises with results'],
    ['Managers report better figures than there are', 'An independent audit'],
    ['Owners take high dividends and leave lenders exposed', 'A loan term that limits payouts'],
    ['Owners sell the assets that secure a loan', 'A charge on those assets'],
    ['Managers think only of this year’s bonus', 'Shares that vest after several years'],
    ['A controlling family sells its own land to the company at a high price', 'A vote without those who have an interest'],
    ['Managers who fail stay in office for years', 'A board that can and will remove them'],
    ['A firm borrows far more after a loan has been agreed', 'A loan term that caps total debt'],
  ],
});

const matchFunctions = matchTemplate({
  id: 'F01.match-question-and-function',
  conceptId: 'c4',
  difficulty: 'easy',
  intro: 'Match each question of a finance manager with the function that answers it.',
  heads: ['Question', 'Function'],
  hints: ['Look for the key word in each question: assets, sources, owners, tax, stock or price.'],
  pairs: [
    ['Will a new plant earn more than its funds cost?', 'Capital budgeting'],
    ['How much debt should stand beside equity?', 'Capital structure'],
    ['How much of the profit goes to the owners?', 'Dividend policy'],
    ['Is there enough cash to pay suppliers next month?', 'Working capital management'],
    ['At what level of sales are all costs covered?', 'Cost-volume-profit analysis'],
    ['How did returns and liquidity move against last year?', 'Financial analysis'],
    ['How much money will the firm need, and when?', 'Estimate of financial needs'],
    ['What is a rival worth, if we want to buy it?', 'Valuation for a merger'],
  ],
});

type Officer = 'cfo' | 'auditor' | 'secretary' | 'broker';
const officers = classifyTemplate<Officer>({
  id: 'F01.whose-work-is-it',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    cfo: { label: 'Finance head (CFO)', means: 'The chief financial officer plans, raises and controls the money of the company.' },
    auditor: { label: 'Statutory auditor', means: 'The statutory auditor is independent and gives an opinion on the accounts.' },
    secretary: { label: 'Company secretary', means: 'The company secretary looks after meetings, records and compliance with company law.' },
    broker: { label: 'Merchant banker', means: 'A merchant banker is an outside firm that manages issues of securities and advises on deals.' },
  },
  ask: 'Whose work is this first of all, in a large listed company?',
  hints: ['Is the task done inside the company or by an outside expert, and is it about money, law or an opinion?'],
  items: [
    item('Drawing up the plan of funds needed for the next three years', 'cfo', 'broker', 'Planning funds is a core task of the finance head.'),
    item('Deciding with the banks on the terms of a new loan for the company', 'cfo', 'broker', 'Raising money belongs to the finance head.'),
    item('Seeing that customers pay on time and that suppliers are paid on time', 'cfo', 'secretary', 'Cash and working capital are the care of the finance head.'),
    item('Telling the board how a large project would change the value of the company', 'cfo', 'auditor', 'Advice on value is part of the finance head’s role as a partner of the board.'),
    item('Reporting to the shareholders whether the yearly accounts give a true and fair view', 'auditor', 'cfo', 'Those who prepare the accounts cannot give an independent opinion on them.'),
    item('Testing samples of entries before signing an opinion on the accounts', 'auditor', 'cfo', 'Such tests are the basis of an audit opinion.'),
    item('Sending out the notice and the agenda of the yearly general meeting', 'secretary', 'cfo', 'Meetings and their papers belong to the company secretary.'),
    item('Keeping the minutes of board meetings and filing returns under company law', 'secretary', 'auditor', 'Records and filings are the work of the company secretary.'),
    item('Managing the public issue of shares as an outside firm registered with SEBI', 'broker', 'cfo', 'Issues to the public are managed by registered merchant bankers.'),
    item('Finding buyers for a division and advising on the deal for a fee, as an outside firm', 'broker', 'cfo', 'Advice on deals for a fee is typical work of a merchant banker.'),
  ],
});

const CFO_FACTS: Fact[] = [
  fact('The chief financial officer is one of the key managerial personnel named in the Companies Act, 2013.', 'The chief financial officer is not named in the Companies Act, 2013.', 'The Act lists the finance head beside the chief executive or manager, the company secretary and whole-time directors.'),
  fact('Early finance managers mainly raised funds and looked after cash.', 'Early finance managers mainly planned strategy with the board.', 'The wider role came later, when present values were used to choose investments.'),
  fact('A finance head today helps to shape strategy as well as reporting on results.', 'A finance head today only records what others have decided.', 'Funds, risk and value bear on nearly every large decision.'),
  fact('Paying lenders on time protects the credit standing of the company.', 'Paying lenders late has no effect if the money is paid in the end.', 'Late payment lowers ratings and makes the next loan dearer.'),
  fact('Watching exchange rates matters to a firm that buys or sells abroad.', 'Watching exchange rates matters only to banks.', 'A bill in dollars costs more rupees when the rupee falls.'),
  fact('A finance head must see that the company keeps to the rules of the securities market.', 'Rules of the securities market bind the investors only, and not the finance head of a listed company.', 'A listed company has to publish results and important events in time.'),
  fact('Treasury work covers cash, borrowing and the management of financial risk.', 'Treasury work covers the audit of the company’s accounts.', 'The audit must be independent of those who handle the money.'),
  fact('A finance head may delegate tasks but still answers for the figures.', 'A finance head who delegates a task no longer answers for it.', 'In a listed company the chief executive and the finance head certify the financial statements to the board.'),
];

const CHANGE_FACTS: Fact[] = [
  fact('Volatile interest rates make the choice between fixed and floating loans more important.', 'Volatile interest rates make no difference to a firm that has borrowed.', 'A floating rate passes every rise on to the borrower.'),
  fact('Care for the environment can raise long-run value.', 'Care for the environment always lowers long-run value.', 'Fines, lost customers and dearer funds may cost more than clean methods.'),
  fact('Heavier competition narrows margins, so cost and use of capital need closer watch.', 'Heavier competition widens margins for every firm.', 'Rivals push prices down and force firms to use their money well.'),
  fact('Digital payments and analysis shorten the time between an event and its report.', 'Digital payments and analysis make cash planning needless.', 'Better data improve the plan. They do not replace it.'),
  fact('A change in tax law may turn a good financing plan into a poor one.', 'A change in tax law leaves financing plans as they were.', 'The saving of tax on interest is a part of the gain from debt.'),
  fact('Long-run wealth needs fair treatment of workers, customers and lenders.', 'Long-run wealth can be built by treating workers, customers and lenders unfairly.', 'Those who are cheated leave, sue or ask for higher prices.'),
  fact('Inflation lowers what a fixed sum of money will buy later.', 'Inflation raises what a fixed sum of money will buy later.', 'Budgets and replacement plans in old prices fall short.'),
  fact('A firm with sales abroad can lose from a move in exchange rates even if its sales volume is steady.', 'A firm with sales abroad is safe from exchange rates if its sales volume is steady.', 'The rupees received for the same sales change with the rate.'),
];

const WEALTH_SCENES: Scene[] = [
  {
    stem: 'A chief executive retires in a year and is paid a share of this year’s profit. The executive stops all training and repairs. What is the most likely result?',
    correct: 'Profit rises this year, and wealth falls',
    wrong: [err('Profit and wealth both rise', 'Took this year’s profit as a measure of wealth.', 'Investors look at later years, in which machines fail and skills are missing.', true), err('Profit falls this year, and wealth rises', 'Turned the effects round.', 'Costs fall at once. The damage comes later.'), err('Neither profit nor wealth changes', 'Overlooked the costs saved now and the losses later.', 'Training and repairs cost money today and protect later cash.')],
    why: 'The savings are booked at once, and the losses come in later years. A bonus on one year’s profit rewards just this.',
  },
  {
    stem: 'Project A brings in ₹ 10 lakh for sure. Project B brings in ₹ 20 lakh or nothing, with equal chances. Both cost the same and pay after one year. Shareholders dislike risk that cannot be spread. Which statement fits the aim of wealth?',
    correct: 'A is worth more, as B’s cash calls for a higher rate',
    wrong: [err('Both are worth the same, as both average ₹ 10 lakh', 'Compared averages and left out risk.', 'An average says nothing of how sure the cash is.', true), err('B is worth more, as it may bring ₹ 20 lakh', 'Looked at the best result only.', 'It may as well bring nothing.'), err('It cannot be said, as wealth ignores risk', 'Mixed up the two aims.', 'Profit as an aim ignores risk. Wealth allows for it by the rate of discount.')],
    why: 'Both have the same expected cash. If the risk cannot be spread away, holders want a higher return for it, so the risky cash is discounted more heavily and is worth less today.',
  },
  {
    stem: 'A company changes its method of depreciation. Reported profit goes up. Its tax and its cash flows stay just as they were. What happens to the wealth of the shareholders, if the market understands the change?',
    correct: 'Nothing, as no cash flow has changed',
    wrong: [err('It rises with the reported profit', 'Took profit in the books for value.', 'The new method changes figures and not cash.', true), err('It falls, as less is set aside for new machines', 'Took depreciation for a store of cash.', 'Depreciation is an entry in the accounts. It holds no money.'), err('It rises, as earnings per share go up', 'Took a paper gain per share for a real one.', 'The same cash is divided by the same number of shares.')],
    why: 'Wealth rests on cash, its timing and its risk. A change on paper that touches none of the three leaves value as it was.',
  },
  {
    stem: 'A firm earns 9% on a new project. Shareholders could earn 13% elsewhere at the same risk, and all the money is theirs. The accounts will show a higher profit. What does the project do?',
    correct: 'It adds profit but takes away wealth',
    wrong: [err('It adds both profit and wealth', 'Took any profit as a gain in wealth.', 'Money that earns 9% where 13% could be had is worth less than was put in.', true), err('It takes away both profit and wealth', 'Overlooked that 9% is still a profit.', 'The accounts do not charge the cost of equity, so profit goes up.'), err('It leaves wealth as it is, since 9% is above nil', 'Took nil as the hurdle.', 'The hurdle is what the owners could earn elsewhere at the same risk.')],
    why: 'The accounts charge interest on loans but nothing for equity. Wealth grows only when a project earns more than its funds cost.',
  },
  {
    stem: 'A company can sell a loss-making product line for cash or run it for five more years. The total loss in the books is the same on both paths, but a sale brings the cash now. Risk is the same. Which path fits the aim of wealth?',
    correct: 'The sale, as the same cash comes earlier',
    wrong: [err('Either, as the total in the books is the same', 'Left the time of the cash out.', 'Cash today can be put to work for five years.', true), err('Running on, as a sale admits a mistake', 'Protected past decisions.', 'What is past cannot be changed. Only future cash counts.'), err('Running on, as five years bring five results', 'Counted the years and not the money.', 'More years do not add cash here.')],
    why: 'With equal totals and equal risk, earlier cash has the higher present value.',
  },
  {
    stem: 'A company pays a high dividend with borrowed money, though it has good projects that it now cannot fund. Shareholders are pleased for the moment. How does this look under the aim of wealth?',
    correct: 'Poor, as projects worth more than their cost are lost',
    wrong: [err('Good, as wealth is the sum of the dividends of this year', 'Took one year’s dividend for wealth.', 'Wealth covers all later cash as well.', true), err('Good, as borrowed money costs shareholders nothing', 'Overlooked interest and risk.', 'Interest comes out of the cash that belongs to the owners.'), err('Neutral, as dividends never affect any other decision', 'Kept the decisions apart.', 'Money paid out cannot be invested in the business.')],
    why: 'A project that earns more than its funds cost adds value. Giving it up for a payment today lowers what the shares are worth.',
  },
  {
    stem: 'The price of a company’s shares falls by 4% on a day when all shares fall by about the same because interest rates rose. What does this say about its managers?',
    correct: 'Little, as the cause lies outside the company',
    wrong: [err('They have failed, as wealth is measured by the price', 'Read one day’s price as a verdict on managers.', 'The price is the measure in the long run, but it moves with the whole market too.', true), err('They have done well, as the fall was only 4%', 'Praised managers for a move they did not cause.', 'The company moved just as the market did.'), err('They should cut costs until the price is back', 'Tried to answer a rate change with cost cuts.', 'A rushed cut may harm later cash and lower value further.')],
    why: 'Managers are judged fairly when the price is compared with the market and with similar firms over a longer time.',
  },
  {
    stem: 'A company could double its profit by selling a medicine whose side effects it hides. Which answer fits the aim of long-run wealth?',
    correct: 'It must not, as law, trust and later claims count too',
    wrong: [err('It should, as wealth asks for the highest profit', 'Mixed up wealth with profit at any price.', 'Claims, penalties and lost trust destroy later cash. The act is also wrong in itself.', true), err('It should, if the gain exceeds the likely penalty', 'Treated a crime as a price to be paid.', 'The aim holds only within law and fair dealing.'), err('It may, as only shareholders matter to a company', 'Left out everyone else.', 'A company depends on customers, workers and the public, and has duties towards them.')],
    why: 'Wealth as an aim is pursued within the law and with fair treatment of others. Hiding harm breaks both, and the cost comes back.',
  },
];

const AGENCY_SCENES: Scene[] = [
  {
    stem: 'A manager who owns no shares flies first class and keeps a large staff. The owners pay. Which change goes to the root of the problem?',
    correct: 'Tie a part of the pay to the value of the shares',
    wrong: [err('Raise the fixed salary so that perks are not needed', 'Paid more without changing the incentive.', 'With fixed pay the manager still bears none of the cost of waste.', true), err('Let the manager approve all expenses alone', 'Took away the last check.', 'This makes waste easier.'), err('Stop reporting expenses to the owners', 'Hid the problem.', 'Owners cannot act on what they do not see.')],
    why: 'The trouble is that the manager enjoys the perks while others pay. When pay moves with the value of the shares, waste costs the manager too.',
  },
  {
    stem: 'After taking a loan at a low rate, a company sells its safe business and puts everything into a very risky venture. Who is harmed first of all?',
    correct: 'The lenders, who share the loss but not the gain',
    wrong: [err('The shareholders, who lose their fixed interest', 'Mixed up the two groups.', 'Fixed interest belongs to lenders. Shareholders get what is left.', true), err('Nobody, as risk brings a higher return to all', 'Overlooked that lenders get no more than their interest.', 'If the venture succeeds, the whole extra gain goes to the owners.'), err('The managers, who must repay the loan themselves', 'Took managers to be liable for the debts of the company.', 'The company owes the loan.')],
    why: 'Lenders set the rate for a safe business. Now they bear the danger of default without more interest. This is a conflict between owners and lenders, and loan terms are written to prevent it.',
  },
  {
    stem: 'A company promises its managers a large bonus if the share price is 20% higher in three months. What danger comes with this?',
    correct: 'Managers may push the price up for a short time only',
    wrong: [err('None, as managers and owners now want the same', 'Took any link to the price as a full cure.', 'Owners want lasting value, and the bonus pays for one short rise.', true), err('Managers may become too careful and avoid all risk', 'Turned the effect round.', 'The bonus gains from a rise and loses nothing in a fall, so it invites risk.'), err('Managers may lose interest in the share price', 'Overlooked what the bonus depends on.', 'The bonus rests on nothing but the price.')],
    why: 'A short period rewards a quick jump, even one made by hiding bad news. Rewards that vest over several years fit the interest of owners better.',
  },
  {
    stem: 'A family holds 60% of a listed company. It wants the company to buy land from a family member at twice the market price. Which conflict is this?',
    correct: 'Controlling holders against the small holders',
    wrong: [err('Managers against all shareholders', 'Chose the conflict named most often.', 'Here one group of shareholders gains at the cost of the others.', true), err('Shareholders against the lenders', 'Looked at the wrong group.', 'The price of the land first of all takes value from the other shareholders.'), err('Workers against the management', 'Looked at the wrong group.', 'Wages are not in question.')],
    why: 'The family pays 60% of the excess through its shares but receives all of it for the land. The small holders pay the rest and get nothing. For this reason, rules ask for approval by holders who are not involved.',
  },
  {
    stem: 'The board of a company spends ₹ 3 crore a year on checks that prevent losses of about ₹ 1 crore a year. How does this look under the theory of agency?',
    correct: 'Too much checking, as it costs more than it saves',
    wrong: [err('Right, as agency losses must be brought to nil', 'Took perfect control as the aim.', 'Beyond some point another check costs more than it saves.', true), err('Too little checking, as losses still occur', 'Looked at the losses alone.', 'Some loss is cheaper to accept than to prevent.'), err('Right, as checking is not an agency cost', 'Left the cost of watching out.', 'Monitoring is one of the agency costs.')],
    why: 'The aim is the lowest total of checking, bonding and remaining loss. Here money is wasted on control itself.',
  },
  {
    stem: 'A shopkeeper owns the whole shop and runs it alone, without loans. Which agency cost arises from the ownership of the shop?',
    correct: 'None, as nobody acts for anyone else',
    wrong: [err('Monitoring cost, as the accounts must be kept', 'Took bookkeeping for the watching of an agent.', 'The owner keeps the books for the owner’s own use and for tax.', true), err('Bonding cost, as the shop is the owner’s living', 'Took self-interest for a promise to others.', 'There is nobody to whom a promise must be made.'), err('Residual loss, as one person can make mistakes', 'Took an honest mistake for a clash of interests.', 'The owner bears the whole cost of the mistake.')],
    why: 'An agency cost needs a person who acts for another and whose interests differ. Owner and manager are one here.',
  },
  {
    stem: 'Managers know of a serious fault in a new product. The accounts and the press release say nothing. Which cause of agency problems shows here?',
    correct: 'Managers know more than owners do',
    wrong: [err('Owners and managers have the same interests', 'Turned the cause round.', 'If interests were the same, there would be no reason to hide the fault.', true), err('Owners hold too few shares to receive a dividend', 'Looked at dividends.', 'The size of a holding has nothing to do with the hidden fault.'), err('Managers are watched by too many people', 'Turned the lack of a check round.', 'Nobody outside had seen the fault.')],
    why: 'One side knows what the other cannot see. This is why the law asks listed companies to disclose important events, and why auditors and independent directors exist.',
  },
  {
    stem: 'A bank lends to a company on the term that no dividend above half of the profit may be paid until the loan is repaid. What does the company gain from accepting this?',
    correct: 'A lower rate, as the lender runs less risk',
    wrong: [err('Nothing, as such terms help only the lender', 'Looked at one side of the deal.', 'Without the term the lender would ask for a higher rate or refuse.', true), err('A tax saving on the dividends not paid', 'Took dividends for a deductible cost.', 'Dividends are paid out of profit after tax, whether high or low.'), err('A higher dividend once the profit doubles', 'Misread the limit.', 'The limit is a gift to nobody. It is there to keep cash in the company.')],
    why: 'Loan terms protect the lender from actions that would favour owners. A safer lender asks for less, so owners gain too.',
  },
];

const CHANGE_SCENES: Scene[] = [
  {
    stem: 'An exporter of leather goods is paid in dollars after 90 days. The rupee may rise or fall before then. What should the finance head do first?',
    correct: 'Measure the exposure and settle how much to cover',
    wrong: [err('Wait, as gains and losses will even out', 'Trusted to luck.', 'One bad quarter can wipe out the margin of a small exporter.', true), err('Stop all exports until rates are steady', 'Gave up the business to avoid a risk that can be managed.', 'Rates are never steady for long, and cover can be bought.'), err('Buy more dollars, as the rupee may fall', 'Added to the risk.', 'The firm already holds a claim in dollars.')],
    why: 'A risk has to be measured before it can be managed. The firm can then lock in a rate for a part or all of the sum.',
  },
  {
    stem: 'Interest rates are expected to rise. Half of a company’s loans carry a floating rate. Which step protects its cash flow?',
    correct: 'Move some of the loans to a fixed rate now',
    wrong: [err('Move all fixed loans to a floating rate', 'Turned the protection round.', 'A floating rate rises with the market.', true), err('Do nothing, as interest reduces tax', 'Took the tax saving to cover the whole cost.', 'Tax gives back only a part of the interest.'), err('Pay suppliers earlier than agreed', 'Used up cash that will be needed.', 'This leaves less cash just when interest goes up.')],
    why: 'A fixed rate keeps the payments level if the market rises. It has a price: the firm will not gain if rates fall after all.',
  },
  {
    stem: 'A finance head learns that a large customer has closed. The results of the listed company will be far below what the market expects. A friend asks how things are going. What is right?',
    correct: 'Say nothing in private, and see that the market is told',
    wrong: [err('Warn the friend, who holds many shares', 'Put friendship above the law.', 'Passing on such news before it is public breaks the rules on insider trading.', true), err('Sell the shares held, and then tell the friend', 'Added a second wrong.', 'Trading on news that is not public is forbidden too.'), err('Keep it quiet for good, as bad news lowers the price', 'Hid a fact that investors need.', 'A listed company has to disclose important events in time.')],
    why: 'News that can move the price must reach all investors together. Until then those who know it must neither trade nor talk.',
  },
  {
    stem: 'A cement maker can fit filters now or wait until a rule may force it to. Filters cost ₹ 40 crore today. A plant without filters may be closed for months. Which way of thinking fits the finance head?',
    correct: 'Weigh the cost against the cash at risk later',
    wrong: [err('Refuse, as filters bring no sales', 'Looked at sales alone.', 'Avoiding a loss of cash is worth as much as earning it.', true), err('Leave it to the engineers, as it is not finance', 'Kept finance out of a question of value.', 'An outlay of ₹ 40 crore and the danger of a closed plant are both about value.'), err('Agree at once, whatever filters cost', 'Left out the comparison.', 'There may be a cheaper way to reach the same result.')],
    why: 'The cost of rules, closures and lost trust belongs in the cash flows, with their chances. Then the outlay can be judged like any other.',
  },
  {
    stem: 'A company can collect data on every payment within seconds. Which use adds most to the work of the finance head?',
    correct: 'Better forecasts of cash, and early signs of trouble',
    wrong: [err('Printing all entries for the files each day', 'Used a new tool for an old habit.', 'Paper adds cost and no insight.', true), err('Doing without a cash budget from now on', 'Took data for a plan.', 'Data tell what has happened. A budget looks ahead.'), err('Showing the board every single payment', 'Passed on data without a message.', 'A board needs the few facts that call for a decision.')],
    why: 'Speed is useful when it changes decisions. Patterns in payments show customers in trouble and gaps in cash before they hurt.',
  },
  {
    stem: 'A company wants to grow quickly by loans, and its debt is already high. The chief executive calls for speed. What is the finance head’s part?',
    correct: 'Show how risk and cost change with more debt',
    wrong: [err('Sign the loans, as the chief executive decides', 'Kept silent on a danger.', 'The finance head has to advise the board, also when the advice is not welcome.', true), err('Refuse any growth while there is debt', 'Took all debt as bad.', 'Growth that earns more than its cost can carry some debt.'), err('Hide the ratios until the loans are agreed', 'Misled lenders and the board.', 'Lenders and directors have a right to correct figures.')],
    why: 'Each new loan raises fixed payments, and lenders ask for more. The finance head puts these facts on the table, so that the board can choose with open eyes.',
  },
  {
    stem: 'Prices rise by about 7% a year. A company has set aside just the original cost of a machine that will be replaced in eight years. What follows?',
    correct: 'The fund will fall short of the new price',
    wrong: [err('The fund will be too large by then', 'Turned the effect of rising prices round.', 'The new machine will cost more than the old one did.', true), err('The fund will be right, as cost is cost', 'Took the price as fixed.', 'The original cost belongs to a past price level.'), err('No fund is needed, as depreciation is charged', 'Took depreciation for cash.', 'Depreciation is an entry and pays for nothing by itself.')],
    why: 'At 7% a year prices rise by more than two thirds in eight years. A plan in old rupees cannot buy a machine at new prices.',
  },
  {
    stem: 'A supplier offers the finance head a holiday if the company signs a contract with a higher price. Nobody else would know. What is right?',
    correct: 'Refuse, and report the offer inside the company',
    wrong: [err('Accept, if the goods are good enough', 'Took quality as an excuse.', 'The company still pays more than it should, and the decision was bought.', true), err('Accept, and tell nobody, as no cash was taken', 'Took a gift for no payment.', 'A free holiday is worth money.'), err('Refuse, but say nothing about it', 'Stopped half way.', 'The supplier may try the next person, so the company must know.')],
    why: 'The finance head holds the money of others in trust. A personal gain from a contract is a clash of interests, and silence would let it happen again.',
  },
];

export const wordTemplates: Template[] = [
  decisions,
  factTemplate({ id: 'F01.true-aims-of-financial-management', conceptId: 'c1', difficulty: 'easy', about: 'financial management', facts: AIM_FACTS, hints: ['Think of the owners: what makes their shares worth more?'] }),
  matchFunctions,
  officers,
  factTemplate({ id: 'F01.true-of-the-changing-world', conceptId: 'c7', difficulty: 'easy', about: 'finance in a changing world', facts: CHANGE_FACTS, hints: ['Follow the cash: who pays more, who pays less, and when?'] }),
  factTemplate({ id: 'F01.true-of-profit-and-wealth', conceptId: 'c3', difficulty: 'medium', about: 'profit and wealth as aims of a company', facts: WEALTH_FACTS, hints: ['Which aim asks when cash comes, and how sure it is?'] }),
  agencyCosts,
  matchRemedies,
  statementsTemplate({ id: 'F01.three-statements-on-the-finance-head', conceptId: 'c6', difficulty: 'medium', about: 'the head of finance of a company', facts: CFO_FACTS, hints: ['Think of money, risk, law and advice to the board.'] }),
  tfTemplate({ id: 'F01.tf-functions-of-finance', conceptId: 'c4', difficulty: 'medium', facts: FUNCTION_FACTS, hints: ['How long will the money be tied up, and what does it cost?'] }),
  sceneTemplate({ id: 'F01.what-does-this-do-to-wealth', conceptId: 'c3', difficulty: 'complex', scenes: WEALTH_SCENES, hints: ['Look at cash, at its time and at its risk.'] }),
  sceneTemplate({ id: 'F01.where-interests-clash', conceptId: 'c5', difficulty: 'complex', scenes: AGENCY_SCENES, hints: ['Who decides, who pays, and who knows more?'] }),
  sceneTemplate({ id: 'F01.advice-for-the-finance-head', conceptId: 'c7', difficulty: 'complex', scenes: CHANGE_SCENES, hints: ['What protects long-run value, within the law and with fair dealing?'] }),
].map((t) => twoMarks(t as Template));
