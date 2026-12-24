/**
 * N18 Tools for data analytics: the topic pack. The four kinds of analytics, cleaning, charts and data mining are known from
 * Paper 4. New here: claims and ideas, the stores on the way, families of tools and what each is for, the functions of BI
 * software, the financial analyses, printed output, and conclusions that go wrong although the data are clean.
 */
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { wayOfTheData } from './N18.drawing';

const T = 'N18';

const concepts: Concept[] = [
  { id: 'c1', title: 'Questions, claims and steps', oneLiner: 'First a question, then data. Ideas are found in one set and tested in another.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'From raw data to a clean store', oneLiner: 'Extract, transform, load, and count the rows before and after.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Families of tools', oneLiner: 'Spreadsheet, BI, language, transformation: each has its own kind of task.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'What BI software can do', oneLiner: 'Dig for patterns, turn a cube of figures, answer in words, sit inside other programs.', links: ['c3', 'c6'] },
  { id: 'c5', title: 'Analyses for finance', oneLiner: 'Products, drivers, scenarios, growth, cash and variances.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Reading output and dashboards', oneLiner: 'Of what, out of how many, since when, and with which filter?', links: ['c4', 'c7'] },
  { id: 'c7', title: 'Clean data, wrong conclusion', oneLiner: 'Mix, missing cases, small numbers and unfair comparisons.', links: ['c1', 'c6'] },
];

// ---------------------------------------------------------------- worked figures

/** Kaumudi Crafts, ₹ lakh and per cent: sales and margin of the shops and of the online trade, in two years. */
export const TRADE = { shop: { sales: [600, 500], margin: [30, 32] }, online: { sales: [200, 500], margin: [12, 14] } } as const;
const y = [0, 1] as const;
export const PROFIT = y.map((i) => (TRADE.shop.sales[i] * TRADE.shop.margin[i] + TRADE.online.sales[i] * TRADE.online.margin[i]) / 100) as [number, number];
export const SALES = y.map((i) => TRADE.shop.sales[i] + TRADE.online.sales[i]) as [number, number];
export const MARGIN = y.map((i) => (100 * PROFIT[i]) / SALES[i]) as [number, number];
/** Margins of this year with the sales mix of last year. */
export const OLD_MIX = (TRADE.shop.sales[0] * TRADE.shop.margin[1] + TRADE.online.sales[0] * TRADE.online.margin[1]) / SALES[0];

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A file of 800 orders is joined with a list of customers. The new file has 830 rows, and no error message was shown. What has most likely happened?',
    hints: ['When does one order turn into two rows?'],
    working: 'One row is made for each match. 30 more rows than orders mean that some customers stand in the list more than once.',
    explanation: 'Some customers stand in the list twice, so their orders were doubled. Compare rows and totals after each join.',
    choices: [
      ['30 new orders came in during the join', 'Looked for new business.', 'A join adds columns to orders. It brings no new ones.', 'key'],
      'Some customers stand in the list twice',
      ['30 customers were missing in the list', 'Expected more rows from missing matches.', 'Orders without a match drop out or stay single. They never become more.'],
      ['Nothing, as no error was shown', 'Trusted the missing message.', 'For the program, a double match is no error.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Go back to Kaumudi Crafts. What would the margin of this year be if shops and online trade still had their shares of last year?',
    hints: ['Last year, shops had 600 of 800.'],
    working: '75% × 32% + 25% × 14% = 24% + 3.5% = 27.5%.',
    explanation: '27.5%, which is 2 points above last year. The better margins alone bring + 2 points. The change of the mix brings − 4.5 points, from 27.5% to 23%.',
    choices: [
      ['23.0%', 'Gave the margin with the new mix.', 'The question keeps the shares of last year: 75% and 25%.', 'key'],
      ['25.5%', 'Gave the margin of last year.', 'The margins are the new ones, 32% and 14%.'],
      ['23.5%', 'Exchanged the two shares.', 'The shops had 75% of the sales.'],
      '27.5%',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Before any tool: a question**',
      'From Paper 4, you know four kinds of analytics: **descriptive** (what happened?), **diagnostic** (why?), **predictive** (what will probably happen?) and **prescriptive** (what should be done?). Value and effort grow from the first to the last.',
      '',
      'Two more names say **how** you start:',
      '- **Exploratory:** no claim yet. You look through the data, find faults and get ideas.',
      '- **Confirmatory:** a claim comes first. “Customers with a card buy more often.” Then data support or refute it.',
      'Never test an idea on the same data in which you found it. These data always agree.',
      '',
      '**Five steps**',
      '1. Decide which data are needed, and how they are to be grouped.',
      '2. Collect them.',
      '3. Organise them in one form.',
      '4. Clean them. Steps 3 and 4 together are often called **data wrangling**, and they take most of the time.',
      '5. Analyse, report, and say what the figures do **not** show.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: wayOfTheData(),
    alt: 'Copies from the daily systems are extracted into a staging area, then transformed and loaded into the data warehouse. The warehouse fills two data marts, one for sales and one for finance, and these feed reports and dashboards. Photos, calls and clicks go as they are into a data lake, which serves special studies.',
  },
  {
    type: 'text',
    md: [
      '**Tools that move and clean: ETL and ELT**',
      '**ETL** extracts, transforms, then loads. **ELT** loads the raw data first and transforms them in the target. The aim is the same. In the picture, the **staging area** keeps slow work away from the daily systems. The **warehouse** is clean and has one form for the whole firm. A **mart** is a part of it for one subject. A **lake** takes everything raw.',
      'After each transfer or join, **compare the number of rows and the totals**. A customer who stands in a list twice doubles the sales. One who is missing makes them vanish. No program complains.',
      '',
      '**Families of tools** (names as of December 2026; they may change)',
      '- **Spreadsheets**, such as Microsoft Excel or Google Sheets: cells, formulas and pivot tables. Good for small and medium tasks. Weak if many people keep copies or if steps are repeated by hand. Quip, which joins sheets with documents, is on its way out: its maker renews no contract after 1 March 2027.',
      '- **Business intelligence (BI) tools**, such as Power BI, Tableau or Domo: one source, many readers, live dashboards. They are also the usual tools for **visualisation**. Older lists also name InsightSquared, a tool for sales teams. Another firm bought it in 2022 and built it into its own product.',
      '- **Finance tools**, such as Jedox for planning, Zoho Analytics for reports or QuickBooks for the books of small firms. QuickBooks has not been offered in India since 2023.',
      '- **Languages**: R was made for statistics, and its packages lie in the archive CRAN. Python is a general language with libraries for data, such as pandas and NumPy. Both are free. In both, a line that begins with # is a comment. The analysis is a program that can be repeated.',
      '- **Statistics packages**: SAS works with DATA steps, which prepare data, and PROC steps, which analyse them. SPSS is used mostly through menus. EViews is made for econometrics, above all for time series.',
      '- **ETL tools**, such as AWS Glue, and the analyses inside **ERP systems** of a trade.',
      'Ask four things: How large is the task? How often does it come? Who can use the tool? What does a wrong figure cost?',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'What BI software does, and the analyses that finance asks for',
    steps: [
      { title: 'Data mining', md: 'Searches large data for patterns that nobody asked for by name. It is also called **data discovery**. What it finds is an idea, not a proof.' },
      { title: 'OLAP: online analytical processing', md: 'One figure from many sides: by time, place and product. **Drill down** opens a total into its parts, **roll up** adds them again, a **slice** takes one part out.' },
      { title: 'Words, alerts and other programs', md: '**Natural language processing** understands typed or spoken questions. An **alert** calls somebody when a limit is crossed. **Embedded analytics** shows figures inside the program in which the work is done. With **self-service**, users build their own reports.' },
      { title: 'Product and value drivers', md: '**Product profitability** charges each product with the work that it causes. **Value driver analysis** changes price, volume and costs one at a time and ranks their effects on the profit.' },
      { title: 'Scenario or sensitivity?', md: '**Sensitivity** moves one input. **A scenario** moves several together, as a drought would. Both ask “what if?”.' },
      { title: 'Growth, cash, ratios and variances', md: 'Growth in rupees must be split into price and volume: + 32% with prices up 10% means 1.32 ÷ 1.10 = + 20% in pieces. **Cash flow analysis** follows the money, **ratio analysis** compares, and **variance analysis** explains the gap between plan and actual. **Predictive sales analysis** estimates future sales.' },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: both margins up, and the firm down',
    md: [
      'The dashboard of Kaumudi Crafts praises the managers: “Margin up by 2 points in the shops, and up by 2 points online.” The owner looks at the whole firm.',
      '',
      `**Last year:** 600 × 30% + 200 × 12% = 180 + 24 = ${PROFIT[0]}. ${PROFIT[0]} ÷ ${SALES[0]} = **${MARGIN[0]}%**.`,
      `**This year:** 500 × 32% + 500 × 14% = 160 + 70 = ${PROFIT[1]}. ${PROFIT[1]} ÷ ${SALES[1].toLocaleString('en-IN')} = **${MARGIN[1]}%**.`,
      '',
      'The margin of the firm **fell by 2.5 points**, although both parts got better. The online trade, with its low margin, has grown from a fourth to a half of all sales. This is an effect of the **mix**.',
      '',
      `**Is the online trade bad, then?** No. The profit in rupees rose from ₹ ${PROFIT[0]} lakh to ₹ ${PROFIT[1]} lakh. But sales in the shops fell by ₹ 100 lakh. The owner should find out whether shop customers now buy online at a lower margin. A dashboard cannot answer this. It only shows where to look.`,
    ].join('\n'),
    table: {
      caption: 'Sales in ₹ lakh, and margins',
      head: ['', 'Last year: sales', 'Margin', 'This year: sales', 'Margin'],
      rows: [['Shops', '600', '30%', '500', '32%'], ['Online', '200', '12%', '500', '14%'], ['Firm', '800', `${MARGIN[0]}%`, '1,000', `${MARGIN[1]}%`]],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Reading output**',
      '- **A percentage:** of what? In a pivot table, it can be a share of the row, of the column or of the total.',
      '- **A total:** which filter is set, and from which day are the data?',
      '- **A regression output:** the **coefficients** are the equation, the **intercept** is its constant. The **standard error** shows how unsure a coefficient is. **t Stat** = coefficient ÷ standard error. A small **P-value** says that chance alone would rarely give such data. It does not say that the effect is large.',
      '- **A line “year to date”:** it always climbs. Look at the steps.',
      '',
      '**Seven ways to a wrong conclusion from clean data**',
      '1. The mix has changed, as above.',
      '2. A simple average of averages ignores size.',
      '3. Only survivors, or only those who answered, are in the data.',
      '4. Small numbers swing widely, so they stand at both ends of each list.',
      '5. A large per cent of a small base is a small amount.',
      '6. The definition changed, or missing figures were counted as nil.',
      '7. The comparison is unfair: October with September, two weeks with four years.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does a better tool not cure a poor question?**',
      'A program works out what it is told to work out. It does not know that a branch was closed, that a rule changed in April or that only pleased customers have answered.',
      'These things are not in the cells. Somebody who knows the business must bring them. That is why a cost accountant asks, before opening any program: What do we want to decide, and which figure would change our mind?',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Exploratory and confirmatory analytics', 'Exploratory: look without a claim and find ideas. Confirmatory: test a stated claim.', 'Charts of all columns, against “card holders buy more often”.', 'Testing an idea on the data in which it was found.'),
  card('c1', 'Five steps of data analytics', 'Decide on the data, collect, organise, clean, analyse and report.', 'First: returns by age and town are needed.', 'Starting with the tool.'),
  card('c1', 'Data wrangling', 'Bringing raw data into a usable form: checking, correcting, rearranging.', 'Three ways of writing a date become one.', 'Expecting it to be the shortest step.'),
  card('c2', 'ETL and ELT', 'ETL transforms before loading. ELT loads raw data and transforms them in the target.', 'Both fill one place with usable data.', 'Thinking that their aims differ.'),
  card('c2', 'Staging area', 'A short stop for extracted copies, so that slow work does not burden the daily systems.', 'Copies of the tills wait two hours for their check.', 'Taking it for a store for reports.'),
  card('c2', 'Warehouse, lake and mart', 'Warehouse: clean, for the whole firm. Lake: raw, all kinds. Mart: one subject or department.', 'Photos go to the lake, campaigns to the marketing mart.', 'Calling every large store a warehouse.'),
  card('c2', 'What must be compared after a join?', 'Number of rows and totals, before and after.', '800 orders become 830 rows: customers stand in the list twice.', 'Waiting for an error message.'),
  card('c3', 'When is a spreadsheet enough?', 'Small or medium task, few users, seldom repeated, somebody who checks.', '25 cakes, once a year.', 'Using one file with many private copies.'),
  card('c3', 'When does a firm need a BI tool?', 'Many readers need the same live figures from several sources.', 'Forty managers look at last night’s sales.', 'Buying it before terms and data are clean.'),
  card('c3', 'R and Python', 'Free languages. R was made for statistics (packages from CRAN). Python is a general language with libraries such as pandas.', 'The same lines run again next month.', 'Taking a line with # for a command. It is a comment.'),
  card('c3', 'SAS, SPSS and EViews', 'SAS: DATA steps and PROC steps. SPSS: menus, common in social sciences. EViews: econometrics, above all time series.', 'As of December 2026.', 'Calling EViews a spreadsheet.'),
  card('c4', 'Data mining', 'Search for patterns that nobody asked for by name. Also called data discovery.', 'Buyers of paint come back for brushes.', 'Taking a find for a proof.'),
  card('c4', 'OLAP', 'Online analytical processing: one figure by time, place and product, with drill-down, roll-up and slices.', 'Cost by region, then by month, then by day.', 'Expecting it to find causes.'),
  card('c4', 'Embedded analytics', 'Figures and charts inside the program in which the work is done.', 'A chart of past orders in the order screen.', 'Mixing it up with a separate dashboard.'),
  card('c4', 'Self-service and alerts', 'Self-service: users build their own reports. Alert: a message when a limit is crossed.', 'Stock falls below 200, and the buyer gets a message.', 'Letting everybody define “sales” anew.'),
  card('c5', 'Sensitivity or scenario?', 'Sensitivity moves one input. A scenario moves several together, as one event would.', 'Steel + 10%, or a drought with all its effects.', 'Calling three prices of steel three scenarios of the firm.'),
  card('c5', 'Value driver analysis', 'Changes one driver at a time and ranks the effects on profit.', '1% more price works on all sales, 1% more volume only on the contribution.', 'Ranking drivers by per cent instead of rupees.'),
  card('c5', 'Growth without the price', '(1 + growth in rupees) ÷ (1 + rise in price) − 1.', '1.32 ÷ 1.10 = 1.20: + 20% in pieces.', 'Taking 10% off 32%.'),
  card('c5', 'Product profitability', 'Sales less all costs that the product itself causes, with orders and returns.', 'A line with 570 small orders pays for 570 orders.', 'Sharing such costs by sales.'),
  card('c6', 'Coefficient, standard error, t Stat', 'Coefficient: number in the equation. Standard error: how unsure it is. t Stat: the first divided by the second.', '3.50 ÷ 0.58 = 6.03.', 'Putting the t Stat into the equation.'),
  card('c6', 'P-value', 'How often data at least as striking would come up if the cause had no effect. Small: chance alone is a poor explanation.', '0.03: without any effect, 3 of 100 samples would look like this or clearer.', 'Reading it as the size of the effect.'),
  card('c6', 'A percentage in a pivot table', 'Always ask: of the row, of the column or of the total?', '35% of the row of the Fort shop.', 'Multiplying it by the grand total.'),
  card('c7', 'Mix effect', 'All parts get better, and the whole gets worse, because the weak part has grown.', '25.5% → 23%, although both margins rose by 2 points.', 'Praising the parts without their weights.'),
  card('c7', 'Only survivors in the data', 'Cases that failed are missing, so the rest look alike for no reason.', 'Shops that are 20 years old, without those that closed.', 'Asking for more survivors.'),
  card('c7', 'Small numbers', 'With few cases, chance makes rates very high or very low.', 'Small branches have the highest and the lowest rates of theft.', 'Rewarding or punishing the ends of the list.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'In a program written in Python or R, a line begins with the sign #. What does the computer do with it?',
    hints: ['Whom is this line for?'],
    working: 'In both languages, # opens a comment.',
    explanation: 'It skips the line. A comment explains the program to people. Good comments let somebody else check the analysis.',
    choices: [
      ['It runs the line first, as it is marked', 'Took the mark for an order.', 'The mark tells the computer to leave the rest of the line alone.', 'key'],
      ['It prints the line in the report', 'Took a comment for output.', 'Printing needs a command such as print.'],
      'It skips the line, which is a note for people',
      ['It counts the rows of the data', 'Took the sign for “number”.', 'In some spreadsheets # stands for numbers, but not in these programs.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A BI tool finds that customers who buy lamp oil on Fridays often buy matches too. The shop manager wants to move the matches next to the oil in all 60 shops. What is the best next step?',
    hints: ['What kind of result does data mining give?'],
    working: 'A pattern found by search is an idea. It must be tested on new data or in a trial.',
    explanation: 'Try it in a few shops and compare them with similar shops that change nothing. The pattern was found by searching, so it may be chance.',
    choices: [
      ['Move the matches in all shops at once', 'Took a find for a proof.', 'If the pattern was chance, 60 shops are rebuilt for nothing.', 'key'],
      ['Search the same data again to be sure', 'Tested the idea on its own data.', 'The same data will show the same pattern.'],
      ['Forget it, as patterns found by search are always chance', 'Threw a useful idea away.', 'Some are real. A test shows which.'],
      'Try it in some shops and compare them with others',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'The output of a regression on 40,000 orders shows for “day of the week” a coefficient of ₹ 0.40 and a P-value of 0.001. An average order is worth ₹ 900. What should the firm make of it?',
    hints: ['Is a clear effect always one that matters?'],
    working: '₹ 0.40 ÷ ₹ 900 = 0.04% of an order.',
    explanation: 'The effect is hardly due to chance, but it is far too small to act on. With 40,000 orders, even tiny effects show up clearly.',
    choices: [
      ['Plan the whole week by it, as 0.001 is a very strong effect', 'Took a small P-value for a large effect.', 'The P-value speaks about chance. The size stands in the coefficient.', 'key'],
      'The effect is real but far too small to matter',
      ['Ignore it, as it is probably chance', 'Read the P-value the wrong way round.', 'With 0.001, chance alone is a very poor explanation.'],
      ['The day explains 0.1% of all orders', 'Took the P-value for a share.', 'A P-value is no share of orders or of variation.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A ferry line works out its profit for this case: fuel is 15% dearer, because of a storm the harbour is shut for ten days, and the state pays a grant. Which kind of analysis is it?',
    hints: ['How many inputs move?'],
    working: 'Three inputs change together in one story.',
    explanation: 'A scenario analysis. It draws one possible future with all its effects. A sensitivity analysis would change only the price of fuel.',
    choices: [
      ['A sensitivity analysis', 'Overlooked that several inputs move.', 'Sensitivity analysis moves one input and holds the others still.', 'key'],
      ['A variance analysis', 'Took a possible future for the past.', 'Variances compare a plan with what has happened.'],
      ['A ratio analysis', 'Looked at relations between figures.', 'No ratio is worked out here.'],
      'A scenario analysis',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A chain pays a bonus to the manager whose shop raises its average bill the most. One manager puts up a sign: “No bills below ₹ 200, please.” The average bill rises from ₹ 310 to ₹ 420, and sales fall by 12%. The manager gets the bonus. What is the lesson?',
    hints: ['What happened to the small bills?'],
    working: 'An average rises if the small values leave.',
    explanation: 'The average rose because small customers were sent away. A single figure that is rewarded can be raised in ways that harm the firm. It needs a second figure beside it, such as total contribution.',
    choices: [
      'A rewarded figure needs a second one beside it',
      ['Average bills were worked out wrongly', 'Looked for a fault in the arithmetic.', 'The average did rise. It just did not mean what the chain wanted.', 'key'],
      ['All shops should put up such a sign', 'Followed the figure.', 'Sales fell by 12%. In all shops, this would be a large loss.'],
      ['Averages should never be used in a report', 'Threw the measure away.', 'It is useful together with the number of bills and the contribution.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: a question, a way for the data, and a proud report'),
  cardsLevel(T, 2, 'Cards: stores, tools and traps'),
  questionLevel(T, 3, 'recognition', 'Kinds, steps, stores and families', 10, 0.8, {
    templateIds: ['N18.with-or-without-a-claim', 'N18.which-step-is-this', 'N18.where-do-the-data-lie', 'N18.which-family-of-tools'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Small figures from the screen', 10, 0.7, {
    templateIds: ['N18.rows-that-stay', 'N18.amount-behind-a-share', 'N18.who-has-really-said-so', 'N18.tf-analytics-and-tools'],
  }),
  questionLevel(T, 5, 'guided', 'Joins, outputs and averages', 8, 0.7, {
    templateIds: ['N18.total-after-a-bad-join', 'N18.forecast-from-a-printed-output', 'N18.a-line-that-only-climbs', 'N18.average-of-the-averages'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Programs, functions and analyses', 10, 0.7, {
    templateIds: ['N18.match-the-programs', 'N18.which-function-of-the-software', 'N18.which-financial-analysis', 'N18.true-about-preparing-data', 'N18.true-about-printed-output', 'N18.did-price-or-volume-grow', 'N18.which-cell-explains-the-change'],
    handwrittenIds: hwIds(T, 2, 4),
  }),
  questionLevel(T, 7, 'complex', 'Drivers, mixes and advice', 10, 0.7, {
    templateIds: ['N18.which-driver-moves-the-profit', 'N18.profit-after-the-hidden-work', 'N18.both-better-and-all-worse', 'N18.which-tool-would-you-advise', 'N18.what-went-wrong-in-the-conclusion', 'N18.three-statements-on-tools'],
    handwrittenIds: hwIds(T, 3, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions of all kinds', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'Exploratory analytics', definition: 'A look through data without a stated claim, to find faults and ideas.' },
  { term: 'Confirmatory analytics', definition: 'The test of a stated claim with data.' },
  { term: 'Data wrangling', definition: 'The work that brings raw data into a clean and usable form.' },
  { term: 'ETL', definition: 'Extract, transform, load: data are converted before they reach the main store.' },
  { term: 'ELT', definition: 'Extract, load, transform: raw data are converted inside the main store.' },
  { term: 'Staging area', definition: 'A place in which extracted data wait for a short time until they are converted.' },
  { term: 'Data warehouse', definition: 'A central store of clean, structured data from many systems, built for analysis.' },
  { term: 'Data lake', definition: 'A store that keeps data of all kinds in their raw form.' },
  { term: 'Data mart', definition: 'A small store for one subject or one department.' },
  { term: 'Business intelligence tool', definition: 'Software that brings data from many sources together and shows them in reports and dashboards.' },
  { term: 'Online analytical processing', definition: 'Looking at a figure along several dimensions, such as time, place and product. Short: OLAP.' },
  { term: 'Embedded analytics', definition: 'Charts and figures that are built into a program used for other work.' },
  { term: 'Value driver', definition: 'An input, such as the price or the volume, that moves the profit.' },
  { term: 'P-value', definition: 'How often data at least as striking as these would come up if the cause had no effect.' },
  { term: 'Mix effect', definition: 'A change of the whole that comes from new weights of its parts and not from the parts themselves.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M15',
    unitTitle: 'Introduction to tools for data analytics',
    title: 'Tools for data analytics',
    summary:
      'Claims and ideas, the steps of an analysis, and the way of data from daily systems to a clean store; spreadsheets, business intelligence tools, languages and statistics packages, and what each is for; the analyses that finance asks for; reading output and dashboards; and wrong conclusions from clean data.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
