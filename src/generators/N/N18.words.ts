/** N18 word templates: kinds and steps of analytics, stores for data, families of tools, functions of BI software, financial analyses, output and wrong conclusions. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { AS_OF, twoMarks } from './N18.shared';

const kinds = classifyTemplate({
  id: 'N18.with-or-without-a-claim',
  conceptId: 'c1',
  difficulty: 'easy',
  ask: 'Which kind of analytics is this?',
  hints: ['Is there a claim to be tested, only curiosity, a view of the future, or a choice between actions?'],
  cats: {
    look: { label: 'Exploratory', means: 'Exploratory analytics looks through the data without a claim and comes out with ideas.' },
    test: { label: 'Confirmatory', means: 'Confirmatory analytics starts from a stated claim and tests it with data.' },
    next: { label: 'Predictive', means: 'Predictive analytics says what will probably happen.' },
    act: { label: 'Prescriptive', means: 'Prescriptive analytics recommends what should be done.' },
  },
  items: [
    item('A new analyst draws charts of all columns of the sales file to see whether anything strikes the eye.', 'look', 'test', 'Nobody has made a claim yet. The analyst is looking for ideas.'),
    item('A hotel sorts its guests in twenty ways, without knowing what may come of it.', 'look', 'next', 'The data themselves shall suggest a question.'),
    item('Before anybody asks a question, a team checks how the cost figures are spread and which of them are odd.', 'look', 'act', 'To get to know the data is the first aim here.'),
    item('The sales head claims that customers with a card buy more often. A sample is drawn to test this sentence.', 'test', 'look', 'The claim comes first, and the data shall support or refute it.'),
    item('A works believes that the night shift makes more scrap. It fixes how to measure this and then compares 200 shifts.', 'test', 'look', 'A stated belief is put to a test.'),
    item('“Shorter forms bring more orders.” For a month, half of the visitors see the short form, to find out whether the sentence holds.', 'test', 'act', 'One sentence is tested with an experiment.'),
    item('From the orders of three years, a mill estimates how much yarn will be asked for in May.', 'next', 'act', 'It says what will probably happen in May.'),
    item('A lender works out for each customer how likely a late payment is.', 'next', 'test', 'The result is a likely future event.'),
    item('A power firm estimates tomorrow’s demand from the weather report.', 'next', 'look', 'The answer is about tomorrow.'),
    item('A program compares 40 routes and tells the driver which one to take.', 'act', 'next', 'The output is an action.'),
    item('From stock, demand and cost, a program names the quantity that should be ordered today.', 'act', 'next', 'It does not stop at a forecast but recommends an order.'),
    item('A model tries out many prices and proposes the one with the highest profit.', 'act', 'test', 'It ends in a proposal.'),
  ],
});

const steps = classifyTemplate({
  id: 'N18.which-step-is-this',
  conceptId: 'c1',
  difficulty: 'easy',
  ask: 'To which step of a data analysis does this work belong?',
  hints: ['Is it before the data arrive, while they arrive, before the calculation, or after it?'],
  cats: {
    need: { label: 'Decide what data are needed', means: 'The first step fixes the question, the data it needs and how they are to be grouped.' },
    fetch: { label: 'Collect the data', means: 'Collecting brings the data in from their sources.' },
    clean: { label: 'Organise and clean the data', means: 'Organising and cleaning brings the data into one form and removes faults.' },
    study: { label: 'Analyse and report', means: 'The last step finds patterns in clean data and tells others about them.' },
  },
  items: [
    item('The team agrees to study returns by age of the buyer and by town.', 'need', 'study', 'It is fixed what the data must contain. No figure has been touched yet.'),
    item('Finance and sales settle what exactly counts as a “lost customer”.', 'need', 'clean', 'Terms are fixed before anybody looks for data.'),
    item('It is written down that weekly figures by shop are enough for the question.', 'need', 'fetch', 'The team decides on the detail that it needs.'),
    item('Counters at the doors send the number of visitors to a server each hour.', 'fetch', 'clean', 'The figures come in from their source.'),
    item('A clerk loads the bank’s list of payments into the project folder.', 'fetch', 'study', 'Data are brought in from outside.'),
    item('Two hundred buyers are asked about their last order.', 'fetch', 'need', 'The answers are new data.'),
    item('Dates written in three ways are brought into one form.', 'clean', 'fetch', 'The data are already there. Now they get one form.'),
    item('Orders that stand in the file twice are taken out once.', 'clean', 'study', 'A fault is removed before the calculation.'),
    item('“Bengaluru” and “Bangalore” are given the same name in all rows.', 'clean', 'need', 'Two spellings of one town would split its figures.'),
    item('A chart shows that returns are three times as high for orders placed by phone.', 'study', 'clean', 'This is a result, found in prepared data.'),
    item('A one-page note tells the board what the figures mean and what they do not show.', 'study', 'need', 'The result is passed on to those who decide.'),
    item('The average cost of a delivery is worked out for each region and compared.', 'study', 'fetch', 'Clean figures are turned into a result.'),
  ],
});

const stores = classifyTemplate({
  id: 'N18.where-do-the-data-lie',
  conceptId: 'c2',
  difficulty: 'easy',
  ask: 'Which kind of store is this?',
  hints: ['Is it raw or cleaned, for a short time or for good, for all or for one department?'],
  cats: {
    stage: { label: 'Staging area', means: 'A staging area keeps extracted data for a short time until they are transformed and loaded.' },
    house: { label: 'Data warehouse', means: 'A data warehouse holds cleaned, structured data from many systems for the analysis of the whole firm.' },
    lake: { label: 'Data lake', means: 'A data lake keeps data of all kinds in their raw form.' },
    mart: { label: 'Data mart', means: 'A data mart is a small store for one subject or one department.' },
  },
  items: [
    item('Each night, copies from the till system wait here for two hours until they are checked and moved on.', 'stage', 'house', 'The data only rest here on their way.'),
    item('Files from the shops are parked here so that the order system is not slowed down while they are converted.', 'stage', 'lake', 'It takes load off the order system during the transfer.'),
    item('A text file from the bank is put here until it has the format of the main store. Then it is deleted.', 'stage', 'mart', 'It is a stop on the way and not a lasting home.'),
    item('Cleaned figures of sales, stock and pay from ten years stand here in fixed tables, for questions from any department.', 'house', 'mart', 'It is clean, structured and made for the whole firm.'),
    item('Orders are not entered here. Data from five systems arrive in one common form, and managers ask their questions.', 'house', 'stage', 'It serves analysis and not daily entries.'),
    item('It is the central store in which “customer” means the same for all branches and all years.', 'house', 'lake', 'One common form for all data of the firm is the mark of this store.'),
    item('Photos of damage, recorded calls and sensor readings are kept just as they come in, in case they are needed.', 'lake', 'house', 'Data without a fixed structure stay in raw form.'),
    item('E-mails, videos and tables lie side by side. Their form is settled only when somebody uses them.', 'lake', 'stage', 'The structure comes at the time of use.'),
    item('The firm stores all clicks on its website unchanged, without knowing yet what for.', 'lake', 'mart', 'Raw data are kept for questions of the future.'),
    item('The marketing team has its own small store with campaigns and responses only.', 'mart', 'house', 'It serves one department.'),
    item('From the central store, the figures on wages and attendance are copied into a separate one for the personnel office.', 'mart', 'stage', 'One subject for one group of users.'),
    item('Finance gets a store of its own with ledgers and budgets, so that its reports run faster.', 'mart', 'lake', 'It is a part of the data, chosen for one user group.'),
  ],
});

const PREPARE: Fact[] = [
  fact('In ETL, data are transformed before they are loaded into the main store.', 'In ETL, data are loaded into the main store before they are transformed.', 'The letters give the order: extract, transform, load.'),
  fact('In ELT, raw data are loaded first and transformed inside the target store.', 'In ELT, data are transformed on the way and arrive clean.', 'The letters give the order: extract, load, transform.'),
  fact('ETL and ELT serve the same purpose: usable data in one place.', 'ETL serves analysis, while ELT serves bookkeeping only.', 'They differ in the order of the steps, not in the aim.'),
  fact('An ETL run can be repeated every day, week or month to bring in new data.', 'An ETL run is needed only once in the life of a data warehouse.', 'New data keep coming, so the store is filled at regular times.'),
  fact('A staging area takes load off the systems in which daily business runs.', 'A staging area is the place in which managers look at their reports.', 'The data are copied quickly, and the slow work is done apart from daily business.'),
  fact('A data warehouse is built for questions to many rows, not for fast single entries.', 'A data warehouse replaces the system in which orders are entered.', 'Daily entries stay in the order system. The warehouse gets copies.'),
  fact('Data wrangling is another name for bringing raw data into a usable form.', 'Data wrangling is a name for the theft of data.', 'It covers checking, correcting and rearranging raw data.'),
  fact('Before and after each transfer, the number of rows and the totals should be compared.', 'After a transfer without an error message, the totals need not be checked.', 'A program can lose or double rows without any message.'),
  fact('The rules by which data were changed must be written down.', 'Once data are clean, nobody needs to know how they were changed.', 'Without the rules, a result cannot be checked or repeated.'),
  fact('A missing amount must be marked as missing, not entered as nil.', 'A missing amount is best entered as nil, so that the program can go on.', 'Nil is a real amount. It would pull the average down.'),
  fact('A data mart can be filled from the data warehouse.', 'A data mart holds more data than the data warehouse of the same firm.', 'It takes the part that one department needs.'),
  fact('A data lake without a list of its contents soon helps nobody.', 'A data lake needs no list of its contents, as all data in it are clean.', 'Its data are raw. Somebody must note what they are and where they come from.'),
];
const prepare = factTemplate({ id: 'N18.true-about-preparing-data', conceptId: 'c2', difficulty: 'medium', about: 'the way from raw data to a store', facts: PREPARE, hints: ['What do the letters E, T and L stand for, and in which order?'] });

const families = classifyTemplate({
  id: 'N18.which-family-of-tools',
  conceptId: 'c3',
  difficulty: 'easy',
  ask: 'Which family of tools is described?',
  hints: ['Who uses it: anybody at a desk, managers who watch figures, people who write programs, or people who move data?'],
  cats: {
    sheet: { label: 'Spreadsheet', means: 'A spreadsheet is a grid of cells with formulas, for small and medium tasks of one person or a small team.' },
    bi: { label: 'Business intelligence tool', means: 'A business intelligence tool draws on many sources and shows dashboards that keep themselves up to date.' },
    lang: { label: 'Statistical programming language', means: 'With a statistical programming language, the analysis is written as a program that can be repeated and changed.' },
    etl: { label: 'Data transformation tool', means: 'A data transformation tool extracts, converts and loads data. It does not analyse them.' },
  },
  items: [
    item('Cells hold numbers and formulas. If a price is changed, all cells that depend on it change at once.', 'sheet', 'bi', 'Cells with formulas are the heart of this family.'),
    item('A shop owner wants to list 300 expenses, add them up by month and draw a simple chart, without any new software to learn.', 'sheet', 'lang', 'A small list for one person needs no more.'),
    item('A trainee turns a list of 2,000 bills into a pivot table by a few clicks and sends the file to a colleague.', 'sheet', 'etl', 'A file with cells and pivot tables, passed from hand to hand.'),
    item('Forty managers open the same page each morning and see the sales of last night, each for the own region.', 'bi', 'sheet', 'One source, one definition and many readers.'),
    item('Sales, stock and complaints from three systems appear on one screen, and a warning is sent if stock runs low.', 'bi', 'etl', 'Dashboards and alerts from many sources.'),
    item('A user clicks on a bar of the chart and sees the same figure by shop, then by day.', 'bi', 'lang', 'Charts that answer to clicks belong to this family.'),
    item('The analyst writes thirty lines of code. Next month, the same lines run again on new data.', 'lang', 'bi', 'The analysis is a program.'),
    item('For an unusual kind of forecast, a free package is loaded from the community, and its method is adapted in the code.', 'lang', 'sheet', 'New methods come as packages, and the code can be changed.'),
    item('A bank tests 60 models on two million loans and keeps a record of each step in the script.', 'lang', 'etl', 'Many models and a record of all steps call for code.'),
    item('Every night, it fetches orders from four systems, brings dates and currencies into one form and fills the main store.', 'etl', 'bi', 'It moves and converts data. Others analyse them.'),
    item('It is set up as a pipeline: read, check, convert, write. No chart comes out of it.', 'etl', 'lang', 'A pipeline between sources and store.'),
    item('It maps the column “Cust_No” of one system and “ClientID” of another to one common name before loading.', 'etl', 'sheet', 'It unites the forms of several sources.'),
  ],
});

const TOOLS: Scene[] = [
  {
    stem: 'A wholesaler sends a sales file of 40 sheets by mail every Monday. Each branch corrects its own copy, and in meetings, everybody has other figures. Which step helps most?',
    correct: 'One common source with a dashboard for all',
    why: 'The trouble is many copies of the truth. A business intelligence tool on one source ends it.',
    wrong: [err('A statistical language for each branch manager', 'Bought power where order is missing.', 'Branch managers need the same figures, not new methods.', true), err('A larger spreadsheet with all branches in it', 'Made the old way bigger.', 'There would still be many copies, each with its own corrections.'), err('Mails on Friday instead of Monday', 'Changed the day and not the cause.', 'The copies would differ just as before.')],
  },
  {
    stem: 'A baker wants to know once a year which of 25 cakes brings the most profit. Sales and costs stand on two sheets of paper. What do you advise?',
    correct: 'A simple spreadsheet, filled by hand once',
    why: 'Twenty-five lines once a year need no database. The tool must cost less than it brings.',
    wrong: [err('A data warehouse, so that nothing is lost', 'Chose the largest solution.', 'It would cost far more than the answer is worth.', true), err('A business intelligence tool with alerts', 'Bought functions that nobody needs.', 'Nothing here must be watched day by day.'), err('A model that learns from past cakes', 'Chose a method without data for it.', 'Twenty-five lines teach a model nothing, and the question needs only a subtraction.')],
  },
  {
    stem: 'An insurer has run the same 14 steps by hand in a spreadsheet each month for years. Twice, a step was forgotten and nobody saw it. The method itself is good. What fits best?',
    correct: 'Write the steps as a script that runs each month',
    why: 'A script does the same steps in the same order and shows what it did. This cures the fault without a new method.',
    wrong: [err('Buy charts that show the result in colour', 'Improved the look of the result.', 'A forgotten step gives a wrong result in any colour.', true), err('Let two people do the 14 steps by hand', 'Doubled the work.', 'Two people can forget too, and it costs time each month.'), err('Look for a better method of analysis', 'Changed what is good.', 'The method is right. Its execution fails.')],
  },
  {
    stem: 'A firm buys a costly dashboard tool. After a month, sales on the dashboard and in the ledger differ by 8%. Nobody has cleaned the data or fixed what counts as a sale. What should come first?',
    correct: 'Fix the terms and clean the sources',
    why: 'A tool shows what it is fed with. The two systems count different things.',
    wrong: [err('Return the tool and buy a better one', 'Blamed the tool.', 'Any other tool would show the same 8%.', true), err('Lower the figures of the dashboard by 8%', 'Covered the gap.', 'Next month, the gap will be another one, and nobody knows which figure is right.'), err('Trust the dashboard, as it is newer', 'Took new for right.', 'The reason for the gap is not known.')],
  },
  {
    stem: 'A clinic wants to test whether waiting time depends on the hour, the doctor and the kind of case, with 80,000 visits. It has a trained statistician and little money. Which tool fits?',
    correct: 'A free statistical language such as R or Python',
    why: 'The task needs a regression on many rows. The skill is there, and the licence costs nothing.',
    wrong: [err('A dashboard tool with nice maps', 'Chose a tool for showing, not for testing.', 'It shows waiting times but does not part the three causes.', true), err('A pivot table by hour alone', 'Dropped two of the causes.', 'Doctor and kind of case must be in the test as well.'), err('An accounting program with reports', 'Chose a tool for another task.', 'It records money and knows nothing of waiting times.')],
  },
  {
    stem: 'A trader keeps 1.8 million rows of orders. The spreadsheet on the desk holds about one million rows, and the rest is cut off without much notice. What is the right step?',
    correct: 'Keep the rows in a database and analyse them there',
    why: 'Spreadsheets have a limit of rows. Whoever does not know it works with a part of the data.',
    wrong: [err('Work with the first million, as this is a large sample', 'Took a part for a fair sample.', 'The rows that are cut off are all from the end of the list, often the latest ones.', true), err('Leave out the columns that nobody needs', 'Saved on the wrong side.', 'The limit is one of rows, not of columns.'), err('Buy a computer with more memory', 'Blamed the machine.', 'The limit is set by the program.')],
  },
  {
    stem: 'A shop chain asks which tool will “find the reason for the losses by itself”. A seller promises that its program does. What is the best reply?',
    correct: 'A tool finds patterns, and people must find the reason',
    why: 'Programs show where and when losses arise. Whether a pattern is a cause must be judged and tested.',
    wrong: [err('Buy it, as computers make no mistakes', 'Trusted the machine with the judgement.', 'It calculates without error, and it can still show a chance link.', true), err('No program is of any use in this case', 'Went too far the other way.', 'It can show in which shops and weeks the losses arise.'), err('Buy it only if it has more charts than others', 'Judged by the number of charts.', 'Charts do not name causes either.')],
  },
  {
    stem: 'A family firm with one cashier gives its entire sales team access to change the formulas of the common price file. Prices are wrong every other week. What helps at the least cost?',
    correct: 'Lock the formula cells and name one owner',
    why: 'The tool is good enough. What is missing are rights and a person in charge.',
    wrong: [err('Replace the file by a data lake', 'Answered a question of rights with a new store.', 'A lake for raw data does not protect formulas.', true), err('Send the file to everybody as a copy', 'Made more versions.', 'Then nobody knows which price holds.'), err('Check all prices once a year', 'Looked too seldom.', 'Prices go wrong every other week.')],
  },
  {
    stem: 'A maker of pumps gets readings from 500 machines each second, as well as photos and notes of mechanics. It does not know yet what it will ask. Where should the raw data go for now?',
    correct: 'Into a data lake with a list of its contents',
    why: 'The data have many forms, and the questions are still open. The list keeps them findable.',
    wrong: [err('Into a data mart for the finance office', 'Chose a store for one subject.', 'Neither the user nor the subject is known yet.', true), err('Into the order system', 'Loaded daily business with it.', 'It would slow down the entry of orders.'), err('Nowhere, until the question is known', 'Lost data for good.', 'Readings that are not kept cannot be fetched later.')],
  },
  {
    stem: 'A works buys a statistics package for ₹ 6 lakh a year. Its only user leaves, and nobody else can use it. What should the firm have asked before?',
    correct: 'Who will use it, and who can step in?',
    why: 'A tool is worth what people can do with it. Training and a second user belong to its cost.',
    wrong: [err('Whether a more powerful package exists', 'Asked for more power.', 'Nobody could use that one either.', true), err('Whether other firms use it as well', 'Followed the others.', 'What others can do does not help this firm.'), err('How many methods it offers', 'Counted functions.', 'Methods that nobody can use are worth nothing.')],
  },
  {
    stem: 'A company wants its delivery staff to see the open orders of each customer inside the app that they already use, without opening a second program. What does it need?',
    correct: 'Embedded analytics in the present app',
    why: 'The figures come to the place of work. This is what embedding means.',
    wrong: [err('A training course on dashboards', 'Sent the people to the tool.', 'They would still have to leave their app.', true), err('A printed list each morning', 'Took a way that is out of date by noon.', 'Orders change during the day.'), err('A data warehouse for each driver', 'Mixed up store and display.', 'The drivers need a view, not a store.')],
  },
  {
    stem: 'Three people in the finance team know a spreadsheet well. The board wants a forecast of cash for eight weeks, renewed each Friday, from 60 lines. A consultant offers a system for ₹ 25 lakh. What is sensible?',
    correct: 'Start with the spreadsheet and see whether it reaches its limits',
    why: 'Sixty lines a week are easy work for a spreadsheet, and the skill is in the house.',
    wrong: [err('Buy the system, as cash is important', 'Took an important question for a large one.', 'Important figures can be small. The system adds nothing to 60 lines.', true), err('Forecast only once a year to save work', 'Changed the task.', 'The board wants the figures each Friday.'), err('Ask each customer when money will come, and drop the forecast', 'Replaced one source by another.', 'Answers of customers can go into the forecast. They do not make it needless.')],
  },
];
const toolScenes = sceneTemplate({ id: 'N18.which-tool-would-you-advise', conceptId: 'c3', difficulty: 'complex', scenes: TOOLS, hints: ['What exactly goes wrong or is missing here: data, order, skill or power?'] });

const programs = matchTemplate({
  id: 'N18.match-the-programs',
  conceptId: 'c3',
  difficulty: 'medium',
  intro: `Match each program with its description. ${AS_OF}`,
  heads: ['Program', 'Description'],
  hints: ['Which of them are languages, which are packages, and which show dashboards?'],
  pairs: [
    ['R', 'Free language made for statistics, with packages from the archive CRAN'],
    ['Python', 'Free general language, with libraries such as pandas for data'],
    ['SAS', 'Statistics system whose programs consist of DATA steps and PROC steps'],
    ['SPSS', 'Statistics package used mostly through menus, common in the social sciences'],
    ['EViews', 'Program for econometrics, above all for time series'],
    ['Tableau', 'Business intelligence tool, known above all for its charts'],
    ['Microsoft Excel', 'Spreadsheet with formulas and pivot tables'],
    ['AWS Glue', 'Cloud service that extracts, transforms and loads data'],
    ['QuickBooks', 'Bookkeeping program for small firms, no longer offered in India'],
  ],
});

const functions = classifyTemplate({
  id: 'N18.which-function-of-the-software',
  conceptId: 'c4',
  difficulty: 'medium',
  ask: 'Which function of business intelligence software is at work?',
  hints: ['Does the program search for patterns, turn a cube of figures, understand words, or sit inside another program?'],
  cats: {
    mine: { label: 'Data mining', means: 'Data mining searches large sets of data for patterns that nobody has asked for by name.' },
    cube: { label: 'Online analytical processing', means: 'Online analytical processing (OLAP) looks at one figure from many sides: by time, place and product, in total and in detail.' },
    words: { label: 'Natural language processing', means: 'Natural language processing lets a program work with ordinary written or spoken words.' },
    inside: { label: 'Embedded analytics', means: 'Embedded analytics puts charts and figures into a program that is used for other work.' },
  },
  items: [
    item('The program goes through a million receipts and reports that buyers of paint often come back for brushes within two days.', 'mine', 'cube', 'Nobody had asked for paint and brushes. The program found the pattern.'),
    item('Without being told what to look for, it forms five groups of customers who behave alike.', 'mine', 'words', 'It discovers groups in the data.'),
    item('From old claims, it learns which signs tend to go together with fraud.', 'mine', 'inside', 'Patterns are drawn out of past cases.'),
    item('A manager looks at cost by region, turns the table to see it by month, and opens one month to see its days.', 'cube', 'mine', 'The same figure is turned and opened along several dimensions.'),
    item('Sales can be cut by product, by shop and by quarter, and added up again to the whole firm.', 'cube', 'inside', 'Cutting and adding up along dimensions is the mark of this function.'),
    item('Out of all figures, the user takes the slice “Pune, second quarter” and compares it with the slice of the year before.', 'cube', 'words', 'A slice is taken out of a cube of data.'),
    item('The user types “Which branch sold least in June?” and gets a chart.', 'words', 'cube', 'The question is asked in ordinary words.'),
    item('It reads 9,000 comments of customers and sorts them into praise and complaints.', 'words', 'mine', 'It works with written words.'),
    item('A director asks for the margin aloud, and the program answers.', 'words', 'inside', 'Spoken words are understood and turned into a query.'),
    item('In the order screen itself, the clerk sees a small chart of what this customer bought before.', 'inside', 'cube', 'The chart sits in the program in which the work is done.'),
    item('The payroll program shows a graph of overtime next to the button for approval.', 'inside', 'mine', 'Figures come to the place of decision.'),
    item('A supplier logs into the portal of a retailer and finds a sales report built into the page.', 'inside', 'words', 'The report is a part of the portal.'),
  ],
});

const analyses = classifyTemplate({
  id: 'N18.which-financial-analysis',
  conceptId: 'c5',
  difficulty: 'medium',
  ask: 'Which kind of financial analysis is this?',
  hints: ['Is one input changed, are several changed together, is a plan compared with what happened, or is money followed on its way?'],
  cats: {
    story: { label: 'Scenario analysis', means: 'Scenario analysis changes several inputs together, as they would change in one possible future.' },
    one: { label: 'Sensitivity analysis', means: 'Sensitivity analysis changes one input at a time and sees how strongly the result reacts.' },
    gap: { label: 'Variance analysis', means: 'Variance analysis splits the difference between plan and actual into its causes.' },
    cash: { label: 'Cash flow analysis', means: 'Cash flow analysis follows money as it comes in and goes out, whatever the profit is.' },
  },
  items: [
    item('What if a drought comes: less harvest, dearer feed and later payments, all in the same year?', 'story', 'one', 'Several inputs change together because of one event.'),
    item('The board gets three budgets: a strong year, a usual one and a weak one.', 'story', 'gap', 'Each budget is one complete picture of the year.'),
    item('Profit is worked out for the case that the new road opens, which changes rent, fuel and number of guests.', 'story', 'cash', 'One event moves three inputs at once.'),
    item('Only the price of steel is raised, first by 5%, then by 10%, to see what becomes of the profit.', 'one', 'story', 'One input moves, and all others stand still.'),
    item('How far may the rate of interest go up until the project earns nothing, with all else unchanged?', 'one', 'cash', 'A single input is pushed until the result turns.'),
    item('A list ranks ten inputs by what 1% more of each does to the result.', 'one', 'gap', 'Each input is changed alone, and the effects are compared.'),
    item('Wages were ₹ 4 lakh above the budget. Half of it comes from longer hours and half from higher rates.', 'gap', 'one', 'The difference from the plan is split into its causes.'),
    item('The report says why the actual margin of May missed the planned one.', 'gap', 'story', 'Actual is set against plan.'),
    item('Material cost more than the standard allows. The analyst parts the effect of price from that of waste.', 'gap', 'cash', 'Standard and actual are compared, and the gap is explained.'),
    item('The firm makes a profit but cannot pay the wages. The analyst looks at when customers pay and how much stock was bought.', 'cash', 'gap', 'The question is about money at hand and not about profit.'),
    item('For the next twelve weeks, receipts and payments are listed to see in which week a loan is needed.', 'cash', 'story', 'Money in and money out are followed week by week.'),
    item('Although sales grow, the bank balance falls. The study shows that customers now take 80 days instead of 45.', 'cash', 'one', 'It explains where the money is stuck.'),
  ],
});

const OUTPUT: Fact[] = [
  fact('The t Stat is the coefficient divided by its standard error.', 'The t Stat is the coefficient multiplied by its standard error.', 'It shows how many standard errors the coefficient lies away from nil.'),
  fact('A small P-value says that such data would be rare if the cause had no effect.', 'A P-value of 0.03 says that the cause has 3% of the effect.', 'It is about how well chance alone could explain the data, not about the size of an effect.'),
  fact('An effect can be clear in the output and still be too small to matter for the firm.', 'If the P-value is small, the effect is large.', 'With very many cases, even a tiny effect shows up clearly.'),
  fact('The coefficient has a unit, such as rupees for one more hour.', 'Coefficients of different causes can always be compared by their size.', 'Rupees per hour and rupees per kilogram are not the same kind of figure.'),
  fact('In a pivot table, “count” gives the number of entries and “sum” adds their amounts.', 'In a pivot table, “count” and “sum” give the same figure.', 'Three bills of ₹ 100 have a count of 3 and a sum of 300.'),
  fact('A filter that is still set changes all totals of a table without a word.', 'A filter changes only the rows that are shown, never the total of a pivot table.', 'So the first look goes to the filters.'),
  fact('Customers counted once each in every shop can add up to more than the customers of the firm.', 'The customers of all shops always add up to the customers of the firm.', 'Whoever buys in two shops is counted in both, but is only one customer of the firm.'),
  fact('The date of the data belongs on every dashboard.', 'A dashboard always shows the figures of this minute.', 'It shows the data of the last load, which may be days old.'),
  fact('A share needs a whole, and the output must say which one.', 'A percentage in a table is always a share of the grand total.', 'It can be a share of the row, of the column or of the total.'),
  fact('Adjusted R Square can fall if a useless cause is added.', 'Adjusted R Square rises with each new cause, like R Square.', 'It takes the number of causes into account.'),
  fact('A line of running totals rises as long as anything is sold.', 'If a line of running totals rises, sales get better from month to month.', 'Only a steeper line means a better month.'),
  fact('An empty cell can mean “nothing sold” or “not reported”.', 'An empty cell in a report always means nil.', 'If a shop did not report, its sales are unknown and not nil.'),
];
const outputs = factTemplate({ id: 'N18.true-about-printed-output', conceptId: 'c6', difficulty: 'medium', about: 'the output of programs', facts: OUTPUT, hints: ['Ask of each figure: of what, since when, and out of how many?'] });

const WRONG: Scene[] = [
  {
    stem: 'A bank studies 50 shops that have been open for twenty years. All have paid rent below 10% of sales. It concludes, “With a low rent, a shop lives long.” What is missing?',
    correct: 'The shops that have closed',
    why: 'Perhaps many shops with a low rent have closed too. Whoever looks only at survivors cannot know what kept them alive.',
    wrong: [err('More shops that are twenty years old', 'Asked for more of the same.', 'A hundred survivors would show no more than fifty.', true), err('The rent of the bank itself', 'Looked at the wrong party.', 'The claim is about shops.'), err('Nothing, as all 50 shops agree', 'Took agreement for proof.', 'All of them were chosen because they had lived long.')],
  },
  {
    stem: 'Among 300 branches, the five with the highest rate of theft are all very small. So are the five with the lowest rate. The head of security wants to close small branches. What do you say?',
    correct: 'In small branches, one case moves the rate a lot',
    why: 'With few sales, chance makes rates very high or very low. That is why small branches stand at both ends.',
    wrong: [err('Small branches do attract thieves', 'Looked at one end of the list only.', 'The lowest rates are found in small branches too.', true), err('Large branches hide their thefts', 'Added a fact that is not in the case.', 'Nothing points to it.'), err('The rates were surely mixed up', 'Doubted the figures without reason.', 'This is just what chance does to small numbers.')],
  },
  {
    stem: 'The average time of a call at a service desk fell from 6 to 4 minutes when staff were paid a bonus for short calls. The number of calls rose by 60%. What should the manager look at?',
    correct: 'Whether callers must now ring twice',
    why: 'A figure that is rewarded gets better, even if the service does not. Unsolved cases come back as new calls.',
    wrong: [err('How to bring the time down to 3 minutes', 'Chased the figure.', 'The aim is a solved case and not a short call.', true), err('Whether the clock measures too fast', 'Doubted the instrument.', 'The change came with the bonus.'), err('Nothing, as the bonus has worked', 'Took the figure for the aim.', 'The calls are 60% more, which speaks against success.')],
  },
  {
    stem: 'Online sales are up by 300%, and sales in the shops by 4%. The board wants to close the shops. Online sales rose from ₹ 1 lakh to ₹ 4 lakh, and those of the shops from ₹ 500 lakh to ₹ 520 lakh. What was overlooked?',
    correct: 'The shops added far more rupees',
    why: 'The shops brought ₹ 20 lakh more, and the online sales ₹ 3 lakh. A large per cent of a small base is a small amount.',
    wrong: [err('Online sales will rise by 300% again', 'Carried a rate on.', 'Nothing says so, and it would not answer the question about the shops.', true), err('The per cents were worked out wrongly', 'Looked for the fault in the arithmetic.', 'Both rates are right.'), err('Online sales have already passed the shops', 'Mixed up rate and amount.', 'They are ₹ 4 lakh against ₹ 520 lakh.')],
  },
  {
    stem: 'A courier promises, “We need 4 days on average.” In the data, half of the parcels take 1 day and the other half 7 days. What does the average hide?',
    correct: 'Two groups, and no parcel that takes 4 days',
    why: 'Nobody gets the average here. The customer needs to know to which group the parcel belongs.',
    wrong: [err('Nothing, as (1 + 7) ÷ 2 is 4', 'Checked only the arithmetic.', 'The average is right, and it describes no parcel at all.', true), err('That most parcels take less than 4 days', 'Read more out of it than it holds.', 'Half of them take 7 days.'), err('That the data hold too many parcels', 'Blamed the size of the data.', 'More parcels do not make an average worse.')],
  },
  {
    stem: 'Holders of a store card spend twice as much as other customers. The manager wants to hand a card to everybody and expects sales to double. What is the flaw?',
    correct: 'Those who buy much may be the ones who take a card',
    why: 'If the heavy buyers chose the card, it did not make them heavy buyers. Handing it to others then changes little.',
    wrong: [err('The card costs money to print', 'Raised a side issue.', 'The cost is small. The expected doubling is what fails.', true), err('Twice as much is too little to act on', 'Judged by size only.', 'It would be plenty if the card were the cause.'), err('Card holders were counted twice', 'Added a fault that is not in the case.', 'Nothing points to it.')],
  },
  {
    stem: 'Two web pages are tested against each other. The team looks each hour and stops the test in the first hour in which page B is ahead. It reports that B is better. Why is this no proof?',
    correct: 'By chance, each page is ahead at some time',
    why: 'Whoever stops at the best moment always finds a winner. Length and size of a test must be fixed beforehand.',
    wrong: [err('Two pages are too few for a test', 'Asked for more pages.', 'Two are enough if the test runs as planned.', true), err('Page A should have been shown first', 'Changed the order.', 'The fault lies in the moment of stopping.'), err('It is a proof, as B was really ahead', 'Took one moment for the result.', 'An hour earlier, A may have been ahead.')],
  },
  {
    stem: 'A sensor fails on six days of a month and writes 0 on these days. The report says that the average output of the machine has fallen by 20%. Six of 30 days are 20%. What has happened?',
    correct: 'Missing figures were counted as nil',
    why: 'On the other days, the machine ran as before. The average must be taken over the 24 days with a reading.',
    wrong: [err('The machine stood still on six days', 'Took the sensor for the machine.', 'The sensor failed. Nothing is known about the machine on these days.', true), err('The output fell on all days by 20%', 'Spread the gap over the month.', 'The other days show no fall.'), err('The month before had fewer days', 'Looked for the reason in the calendar.', 'An average per day does not depend on the length of the month.')],
  },
  {
    stem: 'Since April, a customer counts as “active” after one order in twelve months. Before, it had to be three orders. The dashboard shows a jump in active customers from April on. What should the chart carry?',
    correct: 'A note that the definition changed in April',
    why: 'The jump comes from the new rule. Old months must be counted anew before they are compared.',
    wrong: [err('An arrow with the words “great success”', 'Took a new rule for new customers.', 'Not a single customer need have changed.', true), err('Only the months since April', 'Hid the break instead of explaining it.', 'Then nobody sees what happened before.'), err('A thicker line for the new months', 'Changed the look only.', 'It does not tell the reader why the line jumps.')],
  },
  {
    stem: 'A new kettle has had 3 complaints, and the old one 90. The works concludes that the new one is far better. The new kettle has been on sale for two weeks, the old one for four years. What should be compared?',
    correct: 'Complaints for each 1,000 kettles in the same time of use',
    why: 'Most faults show only after months. Numbers without the kettles sold and their age say nothing.',
    wrong: [err('Complaints of both kettles in the last two weeks', 'Set only the period equal.', 'Far more old kettles are in use, and they are older.', true), err('The price of both kettles', 'Compared something else.', 'The question is about faults.'), err('Nothing more, as 3 is less than 90', 'Compared bare numbers.', 'The new one had neither the time nor the numbers to fail.')],
  },
  {
    stem: 'A manager finds the profit of the south region too low. On the dashboard, the filter “without returns” is set for the north, but not for the south. What follows?',
    correct: 'The two regions cannot be compared yet',
    why: 'One figure is before returns and one after them. The filters must be the same.',
    wrong: [err('The south has the poorer managers', 'Went from a figure to people.', 'The figures do not measure the same thing.', true), err('The south should also be shown without returns, as it looks better', 'Chose the filter by its result.', 'Equal filters are needed, but returns are real and should stay in.'), err('The program has an error', 'Blamed the program.', 'It did what the filters told it.')],
  },
  {
    stem: 'October sales of a sweet shop are 70% above those of September. A consultant who began on 1 October claims the success. The festival falls in October each year. What is the fair comparison?',
    correct: 'With October of the years before',
    why: 'The season comes back each October. Only what goes beyond the usual October may have another cause.',
    wrong: [err('With the average of all months of this year', 'Mixed strong and weak months.', 'The festival would still look like the work of the consultant.', true), err('With November of the same year', 'Took another month of another season.', 'After the festival, sales fall whoever gives advice.'), err('With September, as was done', 'Kept the unfair comparison.', 'September has no festival.')],
  },
];
const wrong = sceneTemplate({ id: 'N18.what-went-wrong-in-the-conclusion', conceptId: 'c7', difficulty: 'complex', scenes: WRONG, hints: ['Who or what is not in the data, and what are the figures compared with?'] });

const RULES: Fact[] = [
  fact('Exploratory analysis finds ideas, and confirmatory analysis tests them.', 'Confirmatory analysis works without any stated claim.', 'The stated claim is just what confirmatory analysis starts from.'),
  fact('An idea found in some data should be tested on other data.', 'An idea found in some data is proved by the same data.', 'The data that suggested an idea always agree with it.'),
  fact('Diagnostic analytics asks why something has happened.', 'Diagnostic analytics asks what should be done next.', 'What should be done is the question of prescriptive analytics.'),
  fact('A spreadsheet can be the right tool, even in a large firm.', 'A large firm must never use spreadsheets.', 'The size of the task decides, not the size of the firm.'),
  fact('With self-service BI, users build their reports without asking the IT team.', 'Self-service BI means that customers serve themselves in the shop.', 'It speeds up reports, but the terms and the source must be the same for all.'),
  fact('An alert reports a figure as soon as it leaves the limits that were set.', 'An alert corrects a figure that leaves the limits.', 'It only calls somebody. A person must act.'),
  fact('A dashboard shows a few important figures at one glance.', 'A dashboard should show all figures that the firm has.', 'Too many figures hide the ones that matter.'),
  fact('Panel data follow several firms or people over several periods.', 'Panel data follow one single firm over many years.', 'One firm over time gives a time series.'),
  fact('In cross-section data, the order of the rows does not matter.', 'In a time series, the order of the rows does not matter.', 'The figures of a time series follow one another, and this order carries the trend and the season.'),
  fact('Clean data can still lead to a wrong conclusion.', 'If the data are clean, the conclusion is right.', 'A third cause, a wrong comparison or a poor sample does not show in the cells.'),
  fact('Analysis by value drivers changes one driver at a time and ranks the effects.', 'Analysis by value drivers lists the assets of a firm by their value.', 'It asks which lever moves the profit most.'),
  fact('Growth in rupees can come from prices alone.', 'Growth in rupees always means that more was sold.', 'If all prices go up by 10% and nothing else changes, sales in rupees go up by 10%.'),
];
const tf = tfTemplate({ id: 'N18.tf-analytics-and-tools', conceptId: 'c1', difficulty: 'medium', facts: RULES, hints: ['Look for one case in which the statement fails.'] });
const statements = statementsTemplate({ id: 'N18.three-statements-on-tools', conceptId: 'c4', difficulty: 'complex', about: 'data analytics and its tools', facts: RULES, hints: ['Judge each statement alone.'] });

export const wordTemplates: Template[] = [kinds, steps, stores, families, prepare, programs, functions, analyses, outputs, tf, toolScenes, wrong, statements].map((t) => twoMarks(t as Template));
