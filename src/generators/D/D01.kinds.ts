/**
 * D01 templates, first half: data, information and knowledge (c1), kinds of data (c2), scales of measurement (c3),
 * qualities and scope of data (c4) and data in finance and costing (c5).
 */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './D01.shared';

// ---------------------------------------------------------------- c1

const CHAIN_NOTE = [
  'Data: facts as recorded, not yet put in order. Information: data worked up so that it answers a question. Knowledge: understanding why, or what is likely, drawn from information. Decision: the choice of what to do.',
];
const chain = classifyTemplate({
  id: 'D01.data-information-or-knowledge',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    data: { label: 'Data', means: 'Data are facts as they were recorded. Nobody has yet put them in order to answer a question.' },
    info: { label: 'Information', means: 'Information is data after work: added up, compared or arranged, so that it answers a question.' },
    know: { label: 'Knowledge', means: 'Knowledge says why something happens or what is likely, on the strength of information and experience.' },
    act: { label: 'A decision', means: 'A decision is the choice of what to do.' },
  },
  ask: 'What is this?',
  conventions: CHAIN_NOTE,
  hints: ['Has anybody worked on the figures yet? Does it say why? Does it say what will be done?'],
  items: [
    item('A box with 4,300 till slips of one week, as the machine printed them', 'data', 'info', 'The slips are records. Nobody has added or sorted them.'),
    item('A list of meter readings taken every hour, with no total and no comparison', 'data', 'info', 'The readings have been written down and nothing more.'),
    item('The answers of 900 customers, typed in as they came', 'data', 'info', 'Typing them in stores them. It does not yet answer any question.'),
    item('Gate entries of a factory: name and time of each worker, in the order of arrival', 'data', 'info', 'They are raw records of who came when.'),
    item('A table that shows the sales of each shop for April, the highest first', 'info', 'data', 'The bills have been added up by shop and arranged, so the table answers a question.'),
    item('“Average stock fell from 40 days of sales to 31 days in a year”', 'info', 'know', 'Figures have been worked out and compared. No reason and no choice is given.'),
    item('A note that 6% of the parts made on Machine 4 were faulty, against 2% on the others', 'info', 'know', 'Counts have been turned into rates that can be compared.'),
    item('A list of the ten customers who owe the most, with the days overdue', 'info', 'data', 'The ledger has been searched and ranked for a purpose.'),
    item('The understanding that umbrella sales follow the first rain by about a week', 'know', 'info', 'It links two facts and tells what to expect.'),
    item('The insight that customers who complain twice usually leave within three months', 'know', 'info', 'It goes beyond a figure: it tells what is likely to happen.'),
    item('A manager’s grasp that Machine 4 makes more faults because its blade is worn', 'know', 'info', 'It explains the figures.'),
    item('“From Monday, no more credit to the three oldest debtors”', 'act', 'know', 'It says what will be done.'),
    item('“We shall stock umbrellas from the last week of May”', 'act', 'know', 'It is a choice of what to do, based on what is known.'),
    item('“Replace the blade of Machine 4 before the night shift”', 'act', 'know', 'It is an instruction to act.'),
  ],
});

const CHAIN: Fact[] = [
  fact('Data on their own do not tell a manager anything until they are put in order for a purpose.', 'Data on their own tell a manager all there is to know, without any further work.', 'A heap of bills has to be sorted and added before it answers a question.'),
  fact('The same data can give different information to different users.', 'One set of data can give only one piece of information.', 'The bills of a month show the sales head which shop sold most, and the tax officer how much tax is due.'),
  fact('Information becomes knowledge when somebody uses it to understand a problem.', 'Information becomes knowledge when it is stored on a larger computer.', 'Understanding is the work of people, or of methods that people have set up. Storage alone adds none.'),
  fact('Good information needs good data: wrong entries lead to wrong totals.', 'Good software gives good information even when the entries are wrong.', 'A computer adds wrong figures as readily as right ones.'),
  fact('What is information for one person may be only data for another.', 'Whether something is data or information never depends on who uses it.', 'A shop’s daily total answers the shop manager’s question. For head office it is one entry among hundreds.'),
  fact('Data may be words, pictures or sounds as well as numbers.', 'Only numbers can be called data.', 'A recorded phone call or a photo of a cracked pipe is a record of facts too.'),
  fact('Processing turns data into information.', 'Processing turns information into data.', 'Sorting, adding and comparing give raw records a meaning.'),
  fact('Knowledge helps to judge what is likely to happen next.', 'Knowledge is another word for a large store of data.', 'It is understanding, such as knowing that sales rise before a festival. A store of records understands nothing.'),
  fact('More data do not always give better information.', 'The more data a firm collects, the better its information always is.', 'Records that have no bearing on the question only make the answer harder to find.'),
];
const chainTf = tfTemplate({ id: 'D01.tf-data-and-information', conceptId: 'c1', difficulty: 'easy', facts: CHAIN, hints: ['Think of a shoe box full of bills, and of a page that sums them up.'] });

// ---------------------------------------------------------------- c2

const variable = classifyTemplate({
  id: 'D01.quantity-or-quality',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    count: { label: 'Quantitative, and counted (discrete)', means: 'Counted data move in whole steps: 1, 2, 3.' },
    measure: { label: 'Quantitative, and measured (continuous)', means: 'Measured data can take any value within a range.' },
    ranked: { label: 'Qualitative, with a natural order', means: 'These are words that can be placed from low to high.' },
    named: { label: 'Qualitative, with no natural order', means: 'These are names or groups. None of them is higher than another.' },
  },
  ask: 'What kind of data is this?',
  hints: ['Is it a number or a word? If a number, is it counted or measured? If a word, can the words be ranked?'],
  items: [
    item('Number of invoices raised by a branch each day', 'count', 'measure', 'Invoices are counted one by one.'),
    item('Number of workers absent in each shift', 'count', 'measure', 'People are counted. Half a worker cannot be absent.'),
    item('Number of complaints received by a bank in a week', 'count', 'measure', 'Each complaint adds one whole step.'),
    item('Weight of coal burnt by a boiler in an hour', 'measure', 'count', 'Weight can take any value, such as 412.7 kg.'),
    item('Time taken to load a truck', 'measure', 'count', 'Time can be split as finely as the clock allows.'),
    item('Temperature of a cold store at noon', 'measure', 'count', 'It can take any value within a range.'),
    item('Credit rating of a borrower: weak, fair, good or very good', 'ranked', 'named', 'The words run from low to high.'),
    item('Reply to a survey: unhappy, neutral or happy', 'ranked', 'named', 'The replies can be placed in order, though they are not numbers.'),
    item('Grade of tea: ordinary, special or premium', 'ranked', 'named', 'The grades have an order of quality.'),
    item('State in which a customer lives', 'named', 'ranked', 'States are names. No state is higher than another.'),
    item('Way of payment: cash, card or UPI', 'named', 'ranked', 'The ways are groups with no order among them.'),
    item('Industry of a borrower: textiles, steel or food', 'named', 'ranked', 'Industries are groups without a rank.'),
  ],
});

const structure = pickTemplate({
  id: 'D01.pick-structured-or-unstructured',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    yes: { label: 'Structured data', means: 'Each item stands in a fixed row and column.', chosen: 'Chose records that stand in fixed rows and columns.' },
    no: { label: 'Unstructured data', means: 'There is no fixed layout.', chosen: 'Chose material that has no fixed layout.' },
  },
  asks: { yes: 'Which of these is structured data?', no: 'Which of these is unstructured data?' },
  hints: ['Could it be put into a spreadsheet as it is, with one kind of fact in each column?'],
  items: [
    item('A table of closing share prices, one row for each day', 'yes', 'no', 'Every row has a date and a price in fixed columns.'),
    item('The stores ledger of a factory kept in a database', 'yes', 'no', 'Receipts, issues and balances have columns of their own.'),
    item('A payroll sheet with the hours and rate of each worker', 'yes', 'no', 'Each fact has its own column.'),
    item('A list of customers with PIN code and credit limit', 'yes', 'no', 'Each customer is a row, and each fact a column.'),
    item('A trial balance exported from the accounts', 'yes', 'no', 'Accounts and balances stand in rows and columns.'),
    item('Recordings of calls to the helpline', 'no', 'yes', 'Speech has no rows or columns.'),
    item('Photos of damaged goods sent in by customers', 'no', 'yes', 'A photo has no fields that can be searched as they are.'),
    item('The managing director’s message in an annual report', 'no', 'yes', 'It is free text.'),
    item('Posts about the firm on social media', 'no', 'yes', 'Each post has its own words, length and pictures.'),
    item('Notes that sales staff type after a visit, in their own words', 'no', 'yes', 'Free notes follow no fixed layout.'),
    item('Video from the camera at the gate', 'no', 'yes', 'Moving pictures have no fixed fields.'),
  ],
});

const KINDS: Fact[] = [
  fact('A PIN code is written in digits but serves as a name for an area.', 'A PIN code is quantitative data, since it is written in digits.', 'Adding two PIN codes gives nothing of meaning. Digits alone do not make a quantity.'),
  fact('Free text can give useful facts for a study of a company.', 'Text is of no use in the study of a company, since it cannot be added up.', 'The directors’ discussion of results often explains what the figures cannot.'),
  fact('A photograph of a bill is unstructured until its date and amount are read into fields.', 'A photograph of a bill is structured data, since the bill has an amount on it.', 'A computer cannot search the picture by amount before the amount is taken out of it.'),
  fact('The number of defects is discrete, and the length of a rod is continuous.', 'The number of defects is continuous, and the length of a rod is discrete.', 'Defects are counted in whole steps. A length can take any value in a range.'),
  fact('An e-mail is semi-structured: it has fields for sender and date, and a body of free text.', 'An e-mail is fully structured, down to the last word of its body.', 'The fields can be sorted like a table. The body has no fixed layout.'),
  fact('A file in which tags name each item, such as XML, is semi-structured.', 'A file in which tags name each item, such as XML, is unstructured.', 'The tags show what each item is, but the items need not stand in fixed rows and columns.'),
  fact('Structured data are easier to search and add up than unstructured data.', 'Unstructured data are easier to search and add up than structured data.', 'In a table every fact has a known place.'),
  fact('A chart or a map is graphic data.', 'A chart or a map cannot be counted as data.', 'Facts can be stored as pictures as well as in figures and words.'),
  fact('An amount in rupees is treated as continuous in most studies, though it moves in steps of a paisa.', 'An amount in rupees is qualitative data, since it stands for the worth of a thing.', 'It is a number that can be added and compared, and its steps are too small to matter.'),
];
const kinds = factTemplate({ id: 'D01.true-of-kinds-of-data', conceptId: 'c2', difficulty: 'medium', about: 'kinds of data', facts: KINDS, hints: ['Ask whether adding two of the items would mean anything.'] });

// ---------------------------------------------------------------- c3

const scale = classifyTemplate({
  id: 'D01.which-scale',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    nominal: { label: 'Nominal scale', means: 'On a nominal scale the values are only names.' },
    ordinal: { label: 'Ordinal scale', means: 'On an ordinal scale the values have an order, but the gaps between them are not known.' },
    interval: { label: 'Interval scale', means: 'On an interval scale the gaps are equal, but zero is only a point that people agreed on.' },
    ratio: { label: 'Ratio scale', means: 'On a ratio scale the gaps are equal and zero means none at all.' },
  },
  ask: 'On which scale is this measured? Choose the highest one that fits.',
  hints: ['Is there an order? Are the gaps equal? Does zero mean “none”?'],
  items: [
    item('Account numbers of customers', 'nominal', 'ordinal', 'The digits only tell one account from another.'),
    item('Type of contract: permanent, temporary or trainee, used only to group the staff', 'nominal', 'ordinal', 'The groups are names. No order is meant.'),
    item('Colour of the cars that a dealer sells', 'nominal', 'ordinal', 'Colours are names without an order.'),
    item('Place of each branch in a league table of sales: first, second, third', 'ordinal', 'interval', 'The first may be far ahead of the second, and the second just ahead of the third.'),
    item('Risk class of a loan: low, medium or high', 'ordinal', 'interval', 'The classes have an order, but nobody can say that the gaps are equal.'),
    item('Stars that guests give to a hotel, from one to five', 'ordinal', 'interval', 'More stars are better. The step from one to two need not equal that from four to five.'),
    item('Temperature of an oven in degrees Celsius', 'interval', 'ratio', 'The gaps are equal, but 0 °C does not mean that there is no heat.'),
    item('Calendar year in which a firm was set up', 'interval', 'ratio', 'Years are equal steps, but people only agreed on the point from which they are counted.'),
    item('Time of day at which a machine stopped, by the clock', 'interval', 'ratio', 'Hours are equal steps, but midnight is only a point from which people count.'),
    item('Yearly sales of a shop in rupees', 'ratio', 'interval', 'Zero means no sales, and ₹ 10 lakh is twice ₹ 5 lakh.'),
    item('Weight of a parcel', 'ratio', 'interval', 'Zero means no weight, so 4 kg is twice 2 kg.'),
    item('Hours worked on a job', 'ratio', 'interval', 'Zero means no work, and 6 hours are three times 2 hours.'),
  ],
});

const SCALES: Fact[] = [
  fact('30 °C is 10 degrees warmer than 20 °C, but it is not “one and a half times as hot”.', '30 °C is one and a half times as hot as 20 °C.', 'Zero on the Celsius scale is only an agreed point, so ratios have no meaning on it.'),
  fact('Sales of ₹ 6 lakh are three times sales of ₹ 2 lakh.', 'Nobody can say how many times one sales figure is of another, as money has no true zero.', 'Rupees are on a ratio scale: zero rupees means no sales at all.'),
  fact('A median can be found for ranks such as low, medium and high.', 'A median cannot be found for ranks such as low, medium and high.', 'The median needs an order and nothing more.'),
  fact('For names such as the type of payment, the mode is the only average that has a meaning.', 'For names such as the type of payment, the mean is the best average.', 'Names can be counted, so the commonest one is known. They cannot be added.'),
  fact('An average of star ratings treats the steps between stars as equal, which is an assumption.', 'An average of star ratings is exact, because the steps between stars are known to be equal.', 'Ratings are ordinal. People may see a wide gap between four and five stars, and a small one between two and three.'),
  fact('Data on a ratio scale can be turned into ranks, but ranks cannot be turned back into the amounts.', 'Ranks of branches are enough to work out the sales of each branch.', 'A rank tells who is ahead. It does not tell by how much.'),
  fact('Codes such as 1 for cash and 2 for card remain names, although they look like numbers.', 'Codes such as 1 for cash and 2 for card can be averaged to find the usual way of payment.', 'An average code of 1.4 stands for no way of payment.'),
  fact('Differences have a meaning on both the interval and the ratio scale.', 'Differences have a meaning on the ordinal scale, but not on the ratio scale.', 'Interval and ratio scales have equal steps. An ordinal scale gives only the order.'),
  fact('The scale of measurement decides which averages and comparisons make sense.', 'Any average may be used on any data, whatever the scale.', 'A mean needs equal steps, a median needs an order, and a mode needs only names.'),
];
const scales = statementsTemplate({ id: 'D01.statements-on-scales', conceptId: 'c3', difficulty: 'complex', about: 'scales of measurement', facts: SCALES, hints: ['For each, ask what the zero means and whether the steps are equal.'] });

// ---------------------------------------------------------------- c4

const quality = classifyTemplate({
  id: 'D01.which-quality-is-missing',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    accuracy: { label: 'Accuracy', means: 'Accuracy fails when a value does not agree with the facts.' },
    complete: { label: 'Completeness', means: 'Completeness fails when values or records are missing.' },
    consistent: { label: 'Consistency', means: 'Consistency fails when the same fact is recorded in different ways, or two records disagree.' },
    relevant: { label: 'Relevance', means: 'Relevance fails when the data have no bearing on the question.' },
    timely: { label: 'Timeliness', means: 'Timeliness fails when the data are out of date or come too late.' },
    access: { label: 'Accessibility', means: 'Accessibility fails when those who need the data cannot get at them.' },
    valid: { label: 'Validity', means: 'Validity fails when a value breaks the rule for its field, such as a month numbered 14.' },
  },
  ask: 'Which quality of good data is most clearly missing?',
  hints: ['Is a value wrong, missing, impossible, contradictory, late, out of reach or beside the point?'],
  items: [
    item('A clerk typed ₹ 5,400 for a bill of ₹ 4,500. Nothing else is wrong.', 'accuracy', 'valid', 'The amount is possible, but it is not the amount on the bill.'),
    item('A storekeeper notes 240 bags on the only record of a delivery. The lorry brought 204.', 'accuracy', 'complete', 'The recorded figure does not agree with the facts.'),
    item('One customer in five has no phone number on file, although a number was asked for.', 'complete', 'relevant', 'Values that should be there are missing.'),
    item('The sales file for June holds 24 days. The shop was open on 30.', 'complete', 'timely', 'Six days of records are missing.'),
    item('One branch writes “Tamil Nadu”, another “TN” and a third “T. Nadu” for the same state.', 'consistent', 'accuracy', 'All three mean the same, but a computer counts three states.'),
    item('The payroll file shows 312 workers and the attendance file 318 for the same day and the same works.', 'consistent', 'complete', 'Two records of one fact do not agree.'),
    item('To choose the site of a new shop, the board is given the shoe sizes of its staff.', 'relevant', 'access', 'The figures may be perfect, but they do not help with this choice.'),
    item('A study of why goods are returned lists the birthdays of the drivers.', 'relevant', 'accuracy', 'Birthdays have no bearing on returns.'),
    item('The price list used for a quotation in October is the one of the April before.', 'timely', 'accuracy', 'The figures were right once and are now out of date.'),
    item('The report on daily waste reaches the foreman five weeks later.', 'timely', 'access', 'By then nothing can be put right.'),
    item('The cost files are complete and correct, but only one person knows the password, and that person is on leave.', 'access', 'timely', 'The data exist, but those who need them cannot reach them.'),
    item('Old contracts lie in a store in another town, and no list says which box holds which.', 'access', 'complete', 'Nothing is lost, but nobody can find it.'),
    item('A date of birth is entered as 31 February.', 'valid', 'complete', 'There is no such date, so the value breaks the rule for a date.'),
    item('The field for the discount rate, which may be 0% to 30%, holds 300%.', 'valid', 'consistent', 'The value lies outside the range allowed for the field.'),
  ],
});

const QUALITY: Fact[] = [
  fact('Data can be accurate and still be useless for the question in hand.', 'Data that are accurate are always useful for the question in hand.', 'They must also be relevant and come in time.'),
  fact('The scope of data covers their sources, variety, volume and the period they span.', 'The scope of data means only the number of records.', 'Ten years of records from one shop and one year from ten shops differ in scope, even if the count is the same.'),
  fact('A narrow scope limits the conclusions that may be drawn.', 'Conclusions drawn from one town hold for the whole country, if there are enough records.', 'Data from one town cannot speak for places where people live and buy in another way.'),
  fact('A value can be valid and still be wrong.', 'A value that passes the rule for its field is certain to be right.', 'An age of 35 is possible, but the person may be 53.'),
  fact('Completeness means that the values needed are there, not that every possible fact is collected.', 'Completeness means collecting every fact that can be collected.', 'Facts without a use add cost and hide the ones that matter.'),
  fact('Two systems that give different totals for the same sales show a lack of consistency.', 'Two systems that give different totals for the same sales show that both are accurate.', 'One fact has one right value, so at least one of the totals must be wrong.'),
  fact('An estimate that is ready today may serve better than an exact figure next month.', 'An exact figure next month is always better than an estimate today.', 'Timeliness is one of the qualities of good data. A decision cannot always wait.'),
  fact('Safe storage must be balanced with access for those who need the data.', 'The best data are those that nobody can reach.', 'Locked data are secure, but they help no one to decide.'),
];
const qualities = factTemplate({ id: 'D01.true-of-good-data', conceptId: 'c4', difficulty: 'easy', about: 'the qualities and the scope of data', facts: QUALITY, hints: ['Good data have several qualities at once. Which one is each statement about?'] });

// ---------------------------------------------------------------- c5

const source = classifyTemplate({
  id: 'D01.which-class-of-business-data',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    financial: { label: 'Financial statement data', means: 'These data come from the balance sheet, the statement of profit and loss or the cash flow statement.' },
    market: { label: 'Market data', means: 'These data come from markets and the economy outside the firm.' },
    cost: { label: 'Cost data', means: 'These data show what it costs to make a product or run a department.' },
    budget: { label: 'Budget data', means: 'These data are plans in figures, set beside actual results.' },
    customer: { label: 'Customer and sales data', means: 'These data show what is sold, to whom, and how buyers behave.' },
  },
  ask: 'To which class of data in finance and costing does it belong most closely?',
  hints: ['Does it come from the accounts, a market, the works, a plan or the buyers?'],
  items: [
    item('Total borrowings at the end of the year, as shown in the balance sheet', 'financial', 'market', 'The balance sheet is one of the financial statements.'),
    item('Cash from operating activities for the year', 'financial', 'budget', 'It comes from the cash flow statement.'),
    item('Profit after tax of the last five years', 'financial', 'budget', 'It comes from the yearly statements of profit and loss.'),
    item('The yield on ten-year government bonds this morning', 'market', 'financial', 'Interest rates are set in a market outside the firm.'),
    item('The daily closing price of a listed share', 'market', 'financial', 'Share prices come from the stock exchange.'),
    item('The rate of inflation published for November', 'market', 'budget', 'It is a sign of the state of the economy.'),
    item('Labour hours and wages spent on Job 118', 'cost', 'budget', 'They show what the job costs.'),
    item('Power used by each machine shop in a month', 'cost', 'customer', 'It is an overhead of the shops.'),
    item('Material used for each tonne of paper made', 'cost', 'market', 'It is a part of the cost of production.'),
    item('Spending planned for repairs next quarter', 'budget', 'cost', 'It is a plan for the future in figures.'),
    item('The sales target of each month, with the sales reached beside it', 'budget', 'customer', 'It sets the plan against the result.'),
    item('Age groups of the people who buy a brand of soap', 'customer', 'market', 'It describes the buyers.'),
    item('How often each member of a loyalty scheme visits the shop', 'customer', 'cost', 'It shows how buyers behave.'),
  ],
});

const NEED: Scene[] = [
  {
    stem: 'A bank wants to know why savings customers of one branch are leaving. The numbers of closed accounts are known. What should it look at next?',
    correct: 'What those customers say in complaints and exit calls',
    wrong: [
      err('The closed accounts once more, to two decimals', 'Looked for a cause in the count itself.', 'The count shows that people leave. It cannot say why.', true),
      err('The share price of the bank on the days they left', 'Chose market data that few savers follow.', 'A saver leaves over service, charges or distance far more often.'),
      err('The budget of the branch for next year', 'Chose a plan of the branch.', 'A plan says nothing about the reasons of customers.'),
    ],
    why: 'Qualitative data, such as the words of customers, often explain what the numbers only show.',
  },
  {
    stem: 'A finance manager must judge whether interest on a new loan is likely to rise next year. Which data come first?',
    correct: 'Trends in market rates and in inflation',
    wrong: [
      err('Interest paid by the firm in the last five years', 'Took its own past for the market of the future.', 'The old loans were made at the rates of their time.', true),
      err('The cost sheet of the main product', 'Chose cost data.', 'It shows what the product costs, not what money will cost.'),
      err('Ages of the firm’s customers', 'Chose customer data.', 'They have no bearing on the rate of a loan.'),
    ],
    why: 'The price of money is set in markets outside the firm, so market data are needed.',
  },
  {
    stem: 'The cost of a steel almirah went up by ₹ 300 in a month. Which data will help most to find the reason?',
    correct: 'Steel, wages and overhead for each almirah, month by month',
    wrong: [
      err('Total profit of the company for both months', 'Went to a figure for the whole company.', 'It mixes the almirah with everything else.', true),
      err('Opinions of buyers on the look of the almirah', 'Chose customer data.', 'They matter for sales, not for the cost of making it.'),
      err('Prices of the company’s shares for both months', 'Chose market data.', 'A share price does not show what an almirah costs to make.'),
    ],
    why: 'A change in cost is found by comparing the parts of the cost.',
  },
  {
    stem: 'A lender studies a company from its annual report. The ratios look healthy. Which part of the report can still give a warning that figures do not show?',
    correct: 'The directors’ discussion of risks and of the year ahead',
    wrong: [
      err('The page numbers and the design of the report', 'Judged the form.', 'A handsome report says nothing about risk.', true),
      err('The balance sheet of the same year, read once more', 'Returned to figures already used in the ratios.', 'It holds the same facts as the ratios.'),
      err('The list of dates on which the board met', 'Chose a fact of little weight.', 'The dates do not show what the board was worried about.'),
    ],
    why: 'Text is qualitative data. It may speak of a lawsuit or a lost customer long before the figures show it.',
  },
  {
    stem: 'A sales head asks which of two pack sizes to drop. The accountant has sales in rupees only. What is needed as well?',
    correct: 'Packs sold of each size, and the margin on each',
    wrong: [
      err('Sales in rupees for ten more years', 'Added more of the same data.', 'Old rupee totals still hide the margin of each size.', true),
      err('Total wages of the head office', 'Chose a cost that no pack size changes.', 'It would stay the same whichever size went.'),
      err('The rate of tax on the firm’s profit', 'Chose a figure that is the same for both sizes.', 'It cannot tell the sizes apart.'),
    ],
    why: 'Rupee totals hide both the number sold and the profit on each pack.',
  },
  {
    stem: 'A company compares its monthly power bills with those of a rival, but the rival has twice the output. What makes the comparison fair?',
    correct: 'Power used for each tonne of output in both firms',
    wrong: [
      err('Power bills of both firms for a longer period', 'Took more months of figures that cannot be compared.', 'The larger firm would still have the larger bill.', true),
      err('The highest power bill of each firm', 'Compared single months.', 'One month may be unusual, and size still differs.'),
      err('Total sales of the two firms in rupees', 'Left out the power altogether.', 'Sales do not show how much power is used.'),
    ],
    why: 'A rate for each tonne takes out the effect of size, so data turn into information.',
  },
  {
    stem: 'A hospital wants to plan the number of nurses for each night of the week. Which data will serve best?',
    correct: 'Patients in each ward by night, for the last year',
    wrong: [
      err('Total number of patients treated in the last year', 'Took one total where a pattern is needed.', 'A total does not show which nights are busy.', true),
      err('Salaries of the nurses for the last year', 'Chose cost data.', 'They tell what nurses cost, not when they are needed.'),
      err('Opinions of visitors on the food', 'Chose data on another question.', 'They have no bearing on night staff.'),
    ],
    why: 'Data must be detailed enough for the question. A pattern by night needs figures by night.',
  },
  {
    stem: 'The marketing team wants to send an offer to people likely to buy a second water filter. Which data does it need first?',
    correct: 'Who bought a filter, when, and what they bought since',
    wrong: [
      err('Total sales of filters in each state', 'Chose totals that name no customer.', 'An offer goes to people, and a total has no names.', true),
      err('The cost of making one water filter', 'Chose cost data.', 'It helps to set a price, not to find buyers.'),
      err('Share prices of other makers of filters', 'Chose market data.', 'They do not show who may buy again.'),
    ],
    why: 'Past purchases of each customer show who may need a second one.',
  },
];
const need = sceneTemplate({ id: 'D01.which-data-to-look-for', conceptId: 'c5', difficulty: 'medium', scenes: NEED, hints: ['Which of these would change the answer to the question asked?'] });

const mixed = statementsTemplate({ id: 'D01.statements-on-kinds-and-qualities', conceptId: 'c4', difficulty: 'complex', about: 'kinds and qualities of data', facts: [...KINDS.slice(0, 6), ...QUALITY.slice(0, 6)], hints: ['Take each statement by itself, and look for one example that would break it.'] });

export const kindTemplates: Template[] = [chain, chainTf, variable, structure, kinds, scale, scales, quality, qualities, source, need, mixed].map((t) => twoMarks(t as Template) as Template);
