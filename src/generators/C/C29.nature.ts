/**
 * C29 templates, first half: what management accounting is (c1), its scope and tools (c2), and how it
 * stands beside financial accounting (c3) and cost accounting (c4).
 */
import type { Template } from '../api';
import { twoMarks } from './C22.shared';
import { classifyTemplate, err, fact, factTemplate, item, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './costing.shared';

// ---------------------------------------------------------------- c1

const NATURE: Fact[] = [
  fact('Management accounting is judged by whether it helps managers to decide, plan and control.', 'Management accounting is judged by whether it follows a form set by law.', 'Its readers are inside the organisation, and usefulness to them is the test.'),
  fact('An estimate that comes in time may serve a manager better than an exact figure that comes too late.', 'A figure that is not exact to the rupee has no place in management accounting.', 'Decisions cannot wait. Broadly correct information is often enough to choose well.'),
  fact('Management accounting looks for causes: not only that profit fell, but why.', 'Management accounting reports that profit fell and leaves the causes to others.', 'A manager can act on a cause. The bare result gives no help.'),
  fact('Management accounting gives information and advice, and the managers take the decision.', 'Management accounting takes the decision in place of the managers.', 'The accountant shows what each choice would mean. The choice belongs to the person in charge.'),
  fact('Management accounting uses figures that are not in money, such as hours lost, returns and customers gained.', 'Management accounting leaves out all figures that are not in money.', 'Many problems show first in hours, kilograms or complaints, and only later in rupees.'),
  fact('Management accounting draws on economics, statistics and law besides the accounts.', 'Management accounting draws on the books of account and on nothing else.', 'Prices, demand and taxes all bear on a decision.'),
  fact('Management accounting serves hospitals, charities and public bodies as well as companies.', 'Management accounting is of use only to bodies that aim at profit.', 'Any body with limited means and choices to make needs such information.'),
  fact('The quality of management accounting depends on the records from which its data come.', 'Management accounting can put right any mistake in the records from which its data come.', 'Wrong cost or financial records lead to wrong advice, however clever the method.'),
  fact('Different managers may need different reports on the same facts.', 'Every manager should get the same report, to be fair to all.', 'A foreman needs daily detail and the board a monthly view.'),
  fact('Management accounting uses past figures mainly as a guide to what may come.', 'Management accounting has no use for past figures at all.', 'The past cannot be changed, but it helps to estimate the future.'),
];
const nature = factTemplate({ id: 'C29.true-of-management-accounting', conceptId: 'c1', difficulty: 'easy', about: 'management accounting', facts: NATURE, hints: ['Who reads the information, and what for?'] });
const natureTf = tfTemplate({ id: 'C29.tf-management-accounting', conceptId: 'c1', difficulty: 'easy', facts: NATURE, hints: ['Think of a manager who has to choose by tomorrow.'] });
const features = statementsTemplate({ id: 'C29.statements-on-its-nature', conceptId: 'c1', difficulty: 'complex', about: 'the nature and the limits of management accounting', facts: NATURE, hints: ['Watch for “any”, “every” and “only”.'] });

// ---------------------------------------------------------------- c2

const area = classifyTemplate({
  id: 'C29.which-area-of-its-scope',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    budget: { label: 'Budgeting and forecasting', means: 'This area estimates what is likely to happen and sets a plan in figures.' },
    control: { label: 'Cost control', means: 'This area keeps cost within limits by comparing it with a standard or budget.' },
    tax: { label: 'Tax accounting', means: 'This area works out taxable income and sees that returns and payments are in time.' },
    internal: { label: 'Internal financial control', means: 'This area protects money and assets through checks inside the organisation.' },
    interpret: { label: 'Interpretation of data', means: 'This area explains what the figures mean and what may be done about them.' },
  },
  ask: 'To which area of management accounting does this work belong most closely?',
  hints: ['Is it planning, holding cost down, dealing with tax, guarding assets, or explaining?'],
  items: [
    item('Next year’s demand for cotton yarn is estimated from the trend and from orders in hand.', 'budget', 'interpret', 'An estimate of the future is the first step to a plan.'),
    item('Sales, production and cash plans for the coming quarter are put together.', 'budget', 'control', 'Plans in figures are budgets.'),
    item('Labour hours are compared each week with the hours allowed for the output, and large gaps are followed up.', 'control', 'budget', 'Actual use is held against a standard so that cost stays within limits.'),
    item('Order levels are set so that too much material does not lie in the store.', 'control', 'internal', 'Control of stock levels is one way to control cost.'),
    item('The date and the amount of each advance tax payment are worked out.', 'tax', 'budget', 'Paying the right tax in time saves interest.'),
    item('Two lawful ways of buying a machine are compared for their effect on taxable income.', 'tax', 'interpret', 'The work is about the effect of tax.'),
    item('One person approves payments and a different person signs the cheques.', 'internal', 'control', 'Split duties make theft and mistakes harder.'),
    item('A team inside the firm visits branches without notice and counts the cash.', 'internal', 'tax', 'This is internal audit, a check on money and records.'),
    item('A note tells the board in plain words why cash fell although profit rose.', 'interpret', 'internal', 'The figures are being explained to those who must act.'),
    item('The accountant shows that the fall in margin comes from one product, and suggests what could be done.', 'interpret', 'control', 'It goes from figures to their meaning and to advice.'),
  ],
});

const NEED: Scene[] = [
  {
    stem: 'A dairy must decide by Friday whether to take a large one-time order. Exact costs of the last quarter will be ready in three weeks. What should the management accountant do?',
    correct: 'Give a careful estimate of the extra cost now, and say how sure it is',
    wrong: [
      err('Ask the dairy to wait three weeks for the exact figures', 'Put exactness before usefulness.', 'The order will have gone by then.', true),
      err('Send last year’s published accounts, as they have been audited', 'Chose figures that are reliable but beside the point.', 'They do not show what this one order would cost.'),
      err('Say that the decision belongs to the managers, and give no figures', 'Left out the support that managers need.', 'The managers decide, but on the information given to them.'),
    ],
    why: 'Information for a decision must be relevant and in time. An honest estimate with its limits stated is better than silence.',
  },
  {
    stem: 'A bus company thinks of ending a route. It has asked for “all the figures there are” on the route. What will help the managers most?',
    correct: 'The revenue and the costs that would change if the route ended',
    wrong: [
      err('Every cost of the company, shared among all its routes', 'Gave more figures and less help.', 'Costs that go on in any case say nothing about this choice.', true),
      err('The price paid for the buses on the route six years ago', 'Chose a past cost.', 'That money is spent whatever is decided.'),
      err('The profit of the company for the last ten years', 'Chose figures for the whole firm.', 'They do not show what this route adds.'),
    ],
    why: 'The accountant picks out what bears on the choice. Too many figures hide the few that matter.',
  },
  {
    stem: 'Profit of a shoe maker is on plan, but customer returns have doubled in three months. The monthly report shows only rupees. What should be added first?',
    correct: 'The number of returns and their reasons, month by month',
    wrong: [
      err('Profit worked out to two decimal places', 'Added exactness and no information.', 'It would still say that all is well.', true),
      err('A comparison with the profit of five years ago', 'Looked back and not at the danger.', 'Returns today lead to lost sales tomorrow.'),
      err('Nothing, as returns are no concern of accountants', 'Took a narrow view of the subject.', 'Management accounting covers what managers need to know, in money or not.'),
    ],
    why: 'Figures that are not in money often give the first warning. Lost customers will show in the profit much later.',
  },
  {
    stem: 'A hospital run by a trust makes no profit. A trustee says it therefore has no need of management accounting. What is the best reply?',
    correct: 'It must still choose how to use limited money, beds and staff',
    wrong: [
      err('It is right: without profit there is nothing to manage', 'Tied the subject to profit.', 'Costs, plans and choices exist without profit.', true),
      err('It needs only published accounts, as donors will read them', 'Looked at outside readers only.', 'Donors do not run the wards. The managers do.'),
      err('It should first turn itself into a company', 'Asked for a legal change that has no bearing on the need.', 'The form of the body does not matter here.'),
    ],
    why: 'The need comes from scarce means and choices to make. A trust has both.',
  },
  {
    stem: 'A sales head asks for the cost of a new scheme and gets a 40-page file full of accounting terms. The sales head puts it aside. What went wrong?',
    correct: 'The report did not suit the person who had to use it',
    wrong: [
      err('The sales head should have asked the auditor to read it', 'Sent the report to the wrong person.', 'The auditor does not decide on sales schemes.', true),
      err('The report should have had more pages, with all the vouchers', 'Added to the trouble.', 'Length was part of what went wrong.'),
      err('Nothing, as the duty ends when the report is sent', 'Took sending for informing.', 'Information that is not understood has not been given.'),
    ],
    why: 'Communication is part of the work. A page in plain words with the main figures would have been read and used.',
  },
  {
    stem: 'A toy firm has always priced at cost plus 20%. A rival now sells a like toy for less than this firm’s cost. Which information does the firm need most?',
    correct: 'What buyers will pay, and which of its own costs can be taken out',
    wrong: [
      err('A better way to share office rent among its toys', 'Looked for a new division of the same cost.', 'Sharing rent in another way takes no cost out of the firm.', true),
      err('The rival’s profit for the last year', 'Asked about the rival’s result only.', 'It does not show how this firm can meet the price.'),
      err('A larger percentage to add, so that profit is safe', 'Raised the price in a market where it is already too high.', 'Buyers would turn to the rival even more.'),
    ],
    why: 'When the market sets the price, information must come from outside as well as inside. Cost then has to fit the price.',
  },
  {
    stem: 'A firm’s cost records have been kept carelessly for a year. The board asks for a study of product profits based on them. What should the management accountant say first?',
    correct: 'That results can be no better than the records, which must be checked',
    wrong: [
      err('That modern methods will remove the errors in the records', 'Trusted the method to cure bad data.', 'Wrong data give wrong results in any method.', true),
      err('That such a study is not part of management accounting', 'Drew the scope too narrowly.', 'Product profit is at the centre of the subject.'),
      err('That financial accounts will do, as they show each product', 'Expected too much of financial accounts.', 'They show the firm as a whole.'),
    ],
    why: 'Management accounting builds on cost and financial records. This is one of its limits, and honest advice says so.',
  },
  {
    stem: 'A manager has decided to buy a machine because it is “modern”. The accountant’s figures show that it will never pay back its cost. What is the proper course for the accountant?',
    correct: 'Explain the figures clearly, and leave the decision to those in charge',
    wrong: [
      err('Change the estimates until they agree with the manager', 'Gave up honesty to please.', 'Advice that is bent to suit a wish is worse than none.', true),
      err('Cancel the order without telling the manager', 'Took over the decision.', 'The accountant advises and has no authority to decide.'),
      err('Say nothing, as the manager has already decided', 'Kept back what the manager ought to know.', 'It is just now that the figures matter.'),
    ],
    why: 'The accountant owes the managers a clear and honest view. The responsibility for the choice stays with them.',
  },
];
const need = sceneTemplate({ id: 'C29.what-information-helps', conceptId: 'c2', difficulty: 'medium', scenes: NEED, hints: ['What would the person who decides do with the information?'] });

// ---------------------------------------------------------------- c3

const reports = pickTemplate({
  id: 'C29.pick-the-report',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    management: { label: 'Management accounting report', means: 'It is made for managers, when and how they need it.', chosen: 'Chose a report made for managers.' },
    financial: { label: 'Financial accounting report', means: 'It is made mainly for people outside, in a set form.', chosen: 'Chose a report made mainly for people outside.' },
  },
  asks: { management: 'Which of these is a management accounting report?', financial: 'Which of these is a financial accounting report?' },
  hints: ['Is it for managers or for people outside the firm?'],
  items: [
    item('A forecast of cash for the next eight weeks, made for the treasurer', 'management', 'financial', 'It looks ahead and is for use inside.'),
    item('A comparison of making a part and buying it', 'management', 'financial', 'It serves one decision of the managers.'),
    item('A weekly list of machine hours lost in each shop', 'management', 'financial', 'It is detailed, frequent and not in money.'),
    item('A study of the profit from each group of customers', 'management', 'financial', 'Outsiders are not shown such figures.'),
    item('An estimate of the cost of a product still being designed', 'management', 'financial', 'It is about the future and for use inside.'),
    item('The yearly balance sheet sent to shareholders', 'financial', 'management', 'It goes to owners outside the management, in a set form.'),
    item('The audited statement of profit and loss of a company', 'financial', 'management', 'It covers the past year of the whole company and is checked by an outside auditor.'),
    item('The statement of cash flows for last year in the annual report', 'financial', 'management', 'It shows past flows to outside readers.'),
    item('Notes on accounting policies attached to the yearly accounts', 'financial', 'management', 'They help outside readers to understand the published accounts.'),
    item('Results of the last quarter published by a listed company', 'financial', 'management', 'They are published for investors.'),
  ],
});

const BESIDE: Fact[] = [
  fact('Published accounts show the firm as a whole; management accounts often show one product, branch or customer.', 'Published accounts show the profit of each product; management accounts show only the firm as a whole.', 'Outside readers want the overall position. Managers act on parts of the firm.'),
  fact('Management reports may be made each day, week or month, as the need arises.', 'Management reports are made once a year, on the date fixed for published accounts.', 'A manager cannot wait for the end of the year to act.'),
  fact('Companies must by law prepare financial accounts, but need not have a management accounting system.', 'Companies must by law have a management accounting system, but need not prepare financial accounts.', 'The law protects outside readers. Managers can ask for what they need.'),
  fact('Figures in financial accounts can be checked against past events; many management figures are estimates that cannot be checked yet.', 'All figures in management accounts can be checked against vouchers.', 'A forecast for next year has no voucher.'),
  fact('Financial accounting follows accounting standards; management accounting may depart from them if managers are better served.', 'Management accounting must follow the accounting standards in every report.', 'A manager may, for example, want stock valued at what it would cost today.'),
  fact('Both draw on the same basic records of the firm.', 'The two keep separate records and have no data in common.', 'Sales, wages and purchases are recorded once and used in both.'),
  fact('Management accounting mixes facts with estimates and opinion, so it is less objective than financial accounting.', 'Management accounting is more objective than financial accounting, because an auditor checks it.', 'It is the financial accounts that go to an outside auditor.'),
  fact('Financial accounts are of use to managers too, for example through ratios and trends.', 'Financial accounts are of no use at all to managers.', 'They show the result of past decisions and are a base for forecasts.'),
];
const beside = factTemplate({ id: 'C29.beside-financial-accounting', conceptId: 'c3', difficulty: 'medium', about: 'financial accounting and management accounting', facts: BESIDE, hints: ['Compare readers, period, form and basis.'] });

// ---------------------------------------------------------------- c4

const COST: Fact[] = [
  fact('Cost accounting asks mainly what a thing costs; management accounting asks mainly what should be done.', 'Cost accounting asks mainly what should be done; management accounting asks mainly what a thing costs.', 'Finding and controlling cost is one thing. Advice on decisions draws on it and goes further.'),
  fact('The law asks certain companies to keep cost records, and some of them to have these audited.', 'No company is ever asked by law to keep cost records.', 'The Companies Act provides for cost records and cost audit in named industries. It has no such rule for management accounts.'),
  fact('Cost accounting can work without a management accounting system.', 'Cost accounting can begin only when a management accounting system is in place.', 'It is management accounting that needs cost data, not the other way round.'),
  fact('Management accounting uses cost data, financial data and facts from outside the firm.', 'Management accounting uses cost data only.', 'A price decision, for example, needs facts on buyers and rivals as well.'),
  fact('The border between the two is not sharp: marginal costing and standards are used in both.', 'The two have no technique in common.', 'A technique of costing becomes a tool of management accounting when it serves a decision.'),
  fact('Cost accounts put a value on stock that is also used in the financial accounts.', 'Only management accounts put a value on stock for the financial accounts.', 'The cost of making the goods comes from the cost records.'),
  fact('Management accounting deals with questions of finance and strategy that go beyond cost.', 'Management accounting stops at the control of factory cost.', 'How to raise money or which market to enter are among its questions.'),
  fact('Both are used mainly inside the organisation.', 'Cost accounting is meant mainly for the public.', 'Costs are seldom shown to outsiders, except where the law asks for them.'),
];
const cost = factTemplate({ id: 'C29.beside-cost-accounting', conceptId: 'c4', difficulty: 'medium', about: 'cost accounting and management accounting', facts: COST, hints: ['Which of the two is the wider?'] });
const branches = statementsTemplate({ id: 'C29.statements-on-three-branches', conceptId: 'c4', difficulty: 'complex', about: 'financial, cost and management accounting', facts: [...COST.filter((_, i) => i !== 7), ...BESIDE.slice(0, 5)], hints: ['Take each statement alone, and ask for whom the information is made.'] });

export const natureTemplates: Template[] = [nature, natureTf, area, reports, need, beside, cost, features, branches].map((t) => twoMarks(t as Template) as Template);
