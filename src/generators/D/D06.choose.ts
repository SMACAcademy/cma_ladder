/** D06 templates, first half: the chart that suits the question (c1, c2, c3, c4), tables in words (c5) and the tools (c7). */
import type { Template } from '../api';
import {
  classifyTemplate, err, fact, factTemplate, item, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks,
  type Fact, type Scene,
} from './D01.shared';

// ---------------------------------------------------------------- c1

const suits = classifyTemplate({
  id: 'D06.which-chart-suits',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    bar: { label: 'Bar chart', means: 'A bar chart compares separate things by the length of bars.' },
    line: { label: 'Line chart', means: 'A line chart shows how something moves over time.' },
    pie: { label: 'Pie chart', means: 'A pie chart shows a few parts of one whole at one time.' },
    hist: { label: 'Histogram', means: 'A histogram shows how many values fall into each class of a measured quantity.' },
    scatter: { label: 'Scatter plot', means: 'A scatter plot shows whether two measured quantities go together, with a dot for each case.' },
  },
  ask: 'Which chart suits this question best?',
  hints: ['Compare things, follow time, split a whole, see how values spread, or look for a link?'],
  items: [
    item('Which of our nine branches sold most last year, and by how much?', 'bar', 'line', 'Nine separate things are compared.'),
    item('How do the profits of six rival firms compare this year?', 'bar', 'pie', 'Firms are compared with one another. Their profits are not parts of one whole that matters here.'),
    item('Which of eight reasons for complaints is given most often?', 'bar', 'hist', 'The reasons are separate kinds, not classes of a measured quantity.'),
    item('How did our share price move, day by day, over five years?', 'line', 'bar', 'More than a thousand points follow each other in time.'),
    item('Has the number of visits to the website been rising from month to month for the last four years?', 'line', 'hist', 'The course over time is asked for.'),
    item('How did the temperature of the cold store change through the night?', 'line', 'scatter', 'One quantity is followed through time.'),
    item('Of each ₹ 100 of cost, how much is material, labour and overhead?', 'pie', 'line', 'Three parts make up one whole.'),
    item('Is the owners’ family still holding more than half of the shares, with banks and the public holding the rest?', 'pie', 'bar', 'Three parts make up one whole, and the eye sees at once whether one is more than half.'),
    item('Are most of our 4,000 bills below ₹ 1,000, or are they spread evenly up to ₹ 10,000?', 'hist', 'bar', 'The spread of a measured quantity over classes is asked for.'),
    item('How are the ages of our workers spread between 18 and 60?', 'hist', 'pie', 'Age is measured, and the number in each class is asked for.'),
    item('Do shops with more floor space have higher sales? We have both figures for 80 shops.', 'scatter', 'line', 'Two measured quantities are set against each other, with a dot for each shop.'),
    item('Do older machines need more repair hours? We know age and repair hours of 60 machines.', 'scatter', 'bar', 'A link between two quantities is looked for.'),
  ],
});

const CASES: Scene[] = [
  {
    stem: 'Sales of two products, in ₹ lakh:\n2023: A 40, B 60\n2024: A 50, B 58\n2025: A 63, B 55\n2026: A 78, B 53\n\nThe question is: when did A overtake B, and is the gap growing? Which display answers it best?',
    correct: 'A chart with two lines, one for each product',
    wrong: [
      err('Four pies, one for each year', 'Split each year into shares.', 'The reader would have to compare slices across four circles. The size of sales would be lost too.', true),
      err('A histogram of the eight figures', 'Counted the figures by size.', 'The years and the products would be lost.'),
      err('A map with one dot for each product', 'Looked for places.', 'Nothing in the data tells of places.'),
    ],
    why: 'Two lines cross between 2024 and 2025, and one sees the gap widen.',
  },
  {
    stem: 'For 50 customers a firm knows the discount given (in %) and the days they took to pay. The question is: do customers with a higher discount pay sooner? Which display answers it best?',
    correct: 'A scatter plot with a dot for each customer',
    wrong: [
      err('A line chart of the days, from customer 1 to customer 50', 'Drew a course where there is none.', 'The number of a customer is not a time, and the discount would be missing.', true),
      err('A pie with 50 slices, one for each customer', 'Split a whole that nobody asks about.', 'Fifty slices cannot be read, and there is no discount in them.'),
      err('One bar for the average days, another for the average discount', 'Compared two averages in different units.', 'Whether the two go together cannot be seen from averages.'),
    ],
    why: 'Each customer has two measured values. A cloud of dots that falls to the right would show the link.',
  },
  {
    stem: 'A lender has 12,000 loans. The question is: are there many small loans and a few huge ones? Which display answers it best?',
    correct: 'A histogram of the loans by class of amount',
    wrong: [
      err('A bar for each of the 12,000 loans', 'Drew every single case.', 'Nobody can read 12,000 bars.', true),
      err('A bar with the average loan', 'Gave one figure for all.', 'An average hides just the difference that is asked for.'),
      err('A line that joins the 12,000 loans in order of loan number', 'Drew a course where there is none.', 'The loan number has no bearing on the question.'),
    ],
    why: 'A histogram shows how many loans fall into each class, so a tail of a few huge loans is seen at once.',
  },
  {
    stem: 'Budget and actual cost of seven departments are known. The question is: which departments spent more than their budget? Which display answers it best?',
    correct: 'Two bars side by side for each department',
    wrong: [
      err('Two pies, one for the budget and one for actual cost', 'Showed shares in place of amounts.', 'A department can keep its share and still overspend.', true),
      err('A line that runs from the first department to the last', 'Joined things that do not follow each other.', 'Departments have no order in time.'),
      err('A scatter plot of the names of the departments', 'Took names for measured values.', 'A scatter plot needs two measured quantities.'),
    ],
    why: 'Each pair of bars shows at once whether the actual cost is longer than the budget.',
  },
  {
    stem: 'A company has cost shares in four years: material 50, 48, 45, 41%; labour 30, 29, 28, 27%; overhead 20, 23, 27, 32%. The question is: how has the make-up of cost changed? Which display answers it best?',
    correct: 'Four bars of equal length, each split into three parts',
    wrong: [
      err('One pie with twelve slices', 'Put four wholes into one circle.', 'The shares of four years add up to 400%, which is no whole.', true),
      err('A histogram of the twelve shares', 'Counted the shares by size.', 'Years and kinds of cost would be lost.'),
      err('Three bars with the average share of each kind of cost', 'Averaged the change away.', 'The question is about the change from year to year.'),
    ],
    why: 'Bars stacked to 100% show each year as a whole, and the growing part of overhead is seen from bar to bar.',
  },
  {
    stem: 'The credit head has to phone customers and needs the exact amount due, the due date and the phone number of 14 customers. Which display serves best?',
    correct: 'A table, with the longest overdue at the top',
    wrong: [
      err('A bar chart of the amounts due', 'Gave shapes where exact facts are needed.', 'Nobody can phone a bar, or tell a customer the amount from its length.', true),
      err('A pie of the amounts due with 14 slices', 'Gave shares of a whole.', 'Neither amounts nor phone numbers can be read from it.'),
      err('A line chart of the total due by month', 'Answered another question.', 'It does not show whom to phone.'),
    ],
    why: 'When single exact values are looked up, a table is the best display.',
  },
  {
    stem: 'A trader compares 30 products by price (₹), units sold and profit. All three are to be seen in one picture. Which display can do it?',
    correct: 'A bubble chart: price across, units up, profit as the size',
    wrong: [
      err('A pie chart: one slice for each product, by profit', 'Showed one of the three only.', 'Price and units sold would be missing, and 30 slices cannot be read.', true),
      err('A histogram: prices put into classes, with units on top', 'Lost the single products.', 'Classes of price do not show each product, nor its profit.'),
      err('A line chart: the products joined from the first to the last', 'Joined things that do not follow each other.', 'Products have no order in time.'),
    ],
    why: 'A bubble has a place across, a place up, and a size. So it carries three quantities.',
  },
  {
    stem: 'A firm’s monthly sales rise and fall with the seasons. The question is: is each month of 2026 better than the same month of 2025? Which display answers it best?',
    correct: 'Two lines over the same twelve months, one for each year',
    wrong: [
      err('One line that runs through 24 months', 'Hid the comparison behind the seasons.', 'June 2026 stands twelve steps away from June 2025.', true),
      err('Two pies, one for each year, with twelve slices', 'Showed shares of the year.', 'All months may be better while their shares stay the same.'),
      err('One bar for each year with the total', 'Lost the months.', 'A total does not show which months were better.'),
    ],
    why: 'With both years over the same months, equal months stand above each other.',
  },
];
const cases = sceneTemplate({ id: 'D06.display-for-these-figures', conceptId: 'c1', difficulty: 'complex', scenes: CASES, hints: ['Read the question first, not the figures. What must the eye compare?'] });

// ---------------------------------------------------------------- c4

const special = classifyTemplate({
  id: 'D06.which-special-chart',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    map: { label: 'Map with coloured regions', means: 'A map with coloured regions compares one figure across states or districts.' },
    density: { label: 'Density map', means: 'A density map shows where a very large number of single points crowd together.' },
    gantt: { label: 'Gantt chart', means: 'A Gantt chart shows tasks as bars along a calendar, with their start and end.' },
    bubble: { label: 'Bubble chart', means: 'A bubble chart shows three quantities at once: two by position and one by size.' },
    stack: { label: 'Stacked bar chart', means: 'A stacked bar chart compares totals and shows the parts of each of them.' },
  },
  ask: 'Which chart suits this best?',
  hints: ['Is it about regions, crowds of points, a calendar of tasks, three quantities, or totals with their parts?'],
  items: [
    item('Average growth of each state of India, state by state', 'map', 'density', 'One figure belongs to each region.'),
    item('The number of dealers in each district of Kerala, shown so that neighbours can be compared', 'map', 'bubble', 'Each district has one figure and a place.'),
    item('The exact places of 90,000 road accidents in a city, to find the worst spots', 'density', 'map', 'Thousands of points lie over each other. What counts is where they crowd.'),
    item('The places from which 2 lakh calls for a taxi came in one night', 'density', 'gantt', 'So many points can be read only by how closely they lie.'),
    item('The tasks of a plant move, with the week in which each begins and ends', 'gantt', 'stack', 'Tasks are laid along a calendar.'),
    item('Which steps of the yearly audit run at the same time, and which wait for others', 'gantt', 'map', 'Bars along a calendar show overlap and order.'),
    item('Risk, return and size of 25 investments in one picture', 'bubble', 'stack', 'Two quantities give the place, and the third gives the size.'),
    item('Age, income and spending of 40 customer groups together', 'bubble', 'gantt', 'Three quantities are shown for each group.'),
    item('Total sales of five years, and how much of each came from home and from exports', 'stack', 'bubble', 'Totals are compared, and each is split into two parts.'),
    item('Cost of six products, each split into material, labour and overhead', 'stack', 'gantt', 'Six totals are compared along with their parts.'),
  ],
});

// ---------------------------------------------------------------- c2 and c3

const kind = pickTemplate({
  id: 'D06.bar-chart-or-histogram',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    bar: { label: 'Bar chart', means: 'Separate kinds are compared.', chosen: 'Chose data that come in separate kinds.' },
    hist: { label: 'Histogram', means: 'A measured quantity is divided into classes that follow each other without a gap.', chosen: 'Chose a measured quantity in classes.' },
  },
  asks: { bar: 'Which of these data call for a bar chart, with gaps between the bars, and not for a histogram?', hist: 'Which of these data, put into classes, call for a histogram and not for a bar chart of separate kinds?' },
  hints: ['Do the groups follow each other on a scale, such as 0 to 10, 10 to 20?'],
  items: [
    item('Number of cars sold in a year, by colour', 'bar', 'hist', 'Colours are separate kinds without an order on a scale.'),
    item('Sales of the past year by product', 'bar', 'hist', 'Products are separate kinds.'),
    item('Number of staff in each department', 'bar', 'hist', 'Departments are separate kinds.'),
    item('Votes for each of five names for a new brand', 'bar', 'hist', 'The names are separate kinds.'),
    item('Exports of the past year by country', 'bar', 'hist', 'Countries are separate kinds.'),
    item('Number of parcels by weight, in classes of 1 kg', 'hist', 'bar', 'Weight is measured, and the classes follow each other.'),
    item('Number of callers by waiting time in minutes', 'hist', 'bar', 'Time is measured, and the classes follow each other.'),
    item('Number of households by monthly income', 'hist', 'bar', 'Income is measured on a scale.'),
    item('Number of bills by amount, from ₹ 0 to ₹ 9,000', 'hist', 'bar', 'The amount is measured, and classes such as ₹ 0 to 500 and 500 to 1,000 join without a gap.'),
    item('Number of machines by age in years', 'hist', 'bar', 'Age is measured, and the classes follow each other.'),
  ],
});

const CHARTS: Fact[] = [
  fact('A pie chart suits a few parts of one whole.', 'A pie chart suits any number of parts, however many.', 'With a dozen slices the eye can no longer compare them.'),
  fact('Small differences are easier to see between bars than between slices of a pie.', 'Small differences are easier to see between slices of a pie than between bars.', 'The eye judges lengths better than angles.'),
  fact('A line suggests that something runs on between its points.', 'A line is the right way to join separate things such as cities.', 'Between January and February there is time. Between Pune and Surat there is nothing to join.'),
  fact('Bars of separate things may be put in order of size, to make reading easier.', 'Bars of separate things have to stand in the order of the alphabet.', 'From the longest to the shortest, the reader sees the ranking at once.'),
  fact('In a histogram the bars touch, since each class begins where the last one ends.', 'In a histogram the bars stand apart, since the classes are separate kinds.', 'The classes divide one scale, such as 0 to 10 and 10 to 20.'),
  fact('A cloud of dots that rises to the right shows that the two quantities tend to grow together.', 'A cloud of dots that rises to the right proves that one quantity causes the other.', 'A third thing may move both, so the plot shows a link and not a cause.'),
  fact('A map helps only if the place has something to do with the question.', 'Data with the names of cities should always be drawn on a map.', 'If the question is which city sells most, bars in order of size answer it faster.'),
  fact('A few lines in one chart can be compared, but twenty lines cannot be read.', 'The more lines a chart has, the easier it is to compare them.', 'The lines cross and cover each other.'),
];
const charts = factTemplate({ id: 'D06.true-of-charts', conceptId: 'c2', difficulty: 'easy', about: 'charts', facts: CHARTS, hints: ['Picture the chart and ask what the eye compares.'] });
const chartsTf = tfTemplate({ id: 'D06.tf-charts', conceptId: 'c2', difficulty: 'easy', facts: CHARTS, hints: ['Picture the chart and ask what the eye compares.'] });

const TABLES: Fact[] = [
  fact('A table serves readers who look up single exact values.', 'A table serves readers who want to see a trend at one glance.', 'Numbers are read one by one. A line shows the trend at once.'),
  fact('A crosstab groups the data by two characteristics at once.', 'A crosstab is a table in which some rows have been crossed out.', 'It can show, for example, sales by region down the side and by product across the top.'),
  fact('Subtotals and totals help the reader of a long table.', 'Subtotals should be left out, since the reader can add up alone.', 'They give the main points without any adding.'),
  fact('A shade of colour in the cells can point to high and low values in a table.', 'A table must not have any colour, or it is no longer a table.', 'The numbers stay, and the eye is led to the ones that matter.'),
  fact('A table with very many rows and columns is hard to take in.', 'A table grows clearer with every row and column that is added.', 'After ten or fifteen rows most readers lose the thread.'),
  fact('Amounts in a column should have the same unit and the same number of decimals.', 'Amounts in a column may have different units, as long as they are correct.', 'With mixed units, a 4.2 that means lakh looks smaller than a 90,000 that means rupees.'),
  fact('A table can hold words as well as numbers.', 'A table can hold numbers only.', 'A list of tasks with the persons in charge is a table too.'),
];
const tables = factTemplate({ id: 'D06.true-of-tables', conceptId: 'c5', difficulty: 'medium', about: 'tables', facts: TABLES, hints: ['Reading numbers is slow and exact. Seeing shapes is quick and rough.'] });
const mix = statementsTemplate({ id: 'D06.statements-on-charts-and-tables', conceptId: 'c2', difficulty: 'complex', about: 'charts and tables', facts: [...CHARTS, ...TABLES], hints: ['For each statement, think of one example that would break it.'] });

// ---------------------------------------------------------------- c7

const TOOLS: Fact[] = [
  fact('Microsoft Excel is a spreadsheet that can also draw charts from its cells.', 'Microsoft Excel can calculate, but it cannot draw charts.', 'Bars, lines, pies, scatter plots and histograms are among its charts.'),
  fact('Microsoft Power BI joins data from several sources and shares reports within a firm.', 'Microsoft Power BI is a word processor for writing letters.', 'It is made for business intelligence: joined data, dashboards and shared reports.'),
  fact('Tableau is a program for interactive charts, maps and dashboards.', 'Tableau is a program for keeping ledgers and passing journal entries.', 'It shows data. The books are kept elsewhere.'),
  fact('QlikView is a tool for exploring data, in which a choice made in one chart also filters the others.', 'QlikView is a tool for sending e-mail to customers.', 'It is made for searching data, by clicking from one view to the next.'),
  fact('No tool chooses the right question for the user.', 'A good tool chooses the right question for the user.', 'It draws what it is told to draw, also when that makes no sense.'),
  fact('A tool does not put wrong data right by drawing them.', 'Once data have been loaded into a chart tool, they are correct.', 'A wrong figure gives a wrong bar.'),
  fact('What a tool costs also includes the time in which staff learn to use it.', 'What a tool costs is only the price of the licence.', 'A cheap program that nobody can handle is dear.'),
  fact('For a small table used once, a spreadsheet may be enough.', 'For a small table used once, a large system is always needed.', 'The effort should fit the task.'),
];
const tools = factTemplate({ id: 'D06.true-of-tools', conceptId: 'c7', difficulty: 'easy', about: 'tools for showing data', facts: TOOLS, hints: ['What is each program made for? What does no program do?'] });

const PICK: Scene[] = [
  {
    stem: 'A shop owner wants one bar chart of last month’s sales by product. The figures stand in a spreadsheet, and the owner knows how to use it. What is the sensible tool?',
    correct: 'The spreadsheet itself, which can draw the chart',
    wrong: [
      err('A large reporting system for the whole firm', 'Took a crane to lift a cup.', 'It would take weeks to set up for one chart.', true),
      err('A program written specially for this chart', 'Chose the longest way.', 'The chart exists in every spreadsheet.'),
      err('A drawing by hand, measured from the figures', 'Did by hand what the program does in seconds.', 'It is slower and less exact.'),
    ],
    why: 'The data are there, the user knows the tool, and the task is small.',
  },
  {
    stem: 'Forty managers in six cities need the same sales page every morning. The data come from three systems. What must the tool be able to do above all?',
    correct: 'Join several sources, refresh by itself and share the page',
    wrong: [
      err('Print in the highest quality and in many colours', 'Looked at the print.', 'The page is needed on screens in six cities.', true),
      err('Draw as many kinds of charts as possible', 'Counted kinds of charts.', 'Three good kinds are enough, if the data arrive in time.'),
      err('Work without any link to other systems', 'Asked for the opposite.', 'The data lie in three systems.'),
    ],
    why: 'The need decides: many readers, several sources, every morning.',
  },
  {
    stem: 'An analyst does not know yet why returns of goods are rising. The analyst wants to click on a region and see all other charts change with it. Which ability is needed?',
    correct: 'Interactive views that filter one another',
    wrong: [
      err('A fixed picture for a printed report', 'Chose a picture that cannot answer.', 'It shows one view only, and the analyst is still searching.', true),
      err('A larger screen for the same fixed picture', 'Changed the size.', 'The picture would still not respond.'),
      err('A program for typing up the final text', 'Went to the end of the work.', 'There is no finding yet to write about.'),
    ],
    why: 'Exploring means asking one question after the other, and the view has to follow each of them.',
  },
  {
    stem: 'A firm must choose between two chart programs. Both can draw all that it needs. Which question is the least useful for the choice?',
    correct: 'Which of the two has the longer name?',
    wrong: [
      err('Can it read the files that the firm has?', 'Took a useful question for a useless one.', 'If it cannot, all data would have to be typed again.', true),
      err('Will the staff be able to use it?', 'Took a useful question for a useless one.', 'A tool that nobody can use is money lost.'),
      err('Who can see the data that are loaded?', 'Took a useful question for a useless one.', 'Private data must not reach the wrong people.'),
    ],
    why: 'Sources, skills, safety and cost matter for the choice. The name does not.',
  },
  {
    stem: 'A bank wants to load customer data into a free public chart service on the internet, which shows all charts to everybody. What is the main objection?',
    correct: 'Customers’ private data would become public',
    wrong: [
      err('Free programs cannot draw good charts', 'Judged by the price.', 'Many free tools draw very well. That is not the trouble here.', true),
      err('Banks may use tables only, and no charts', 'Made up a rule.', 'Banks use charts every day.'),
      err('The colours may not fit the bank’s style', 'Raised a small matter.', 'Colours can be changed. Data that have leaked cannot be called back.'),
    ],
    why: 'Before data go into any tool, one has to know who can see them.',
  },
  {
    stem: 'A team spends three weeks on moving pictures in its new tool. The managers ask only for five figures against the plan. What is the lesson?',
    correct: 'Start from the need, not from what the tool can do',
    wrong: [
      err('Managers should be taught to like moving pictures', 'Wanted to change the readers.', 'They asked for what they need to decide.', true),
      err('The tool should be replaced by a more costly one', 'Blamed the tool.', 'It did what it was told.'),
      err('Managers should never be asked what they need', 'Drew the opposite lesson.', 'Asking at the start would have saved three weeks.'),
    ],
    why: 'A tool offers a hundred possibilities. The question of the reader picks the one that helps.',
  },
  {
    stem: 'A chart made in a spreadsheet links to the file of a colleague. The colleague renames the file, and the chart goes on showing last month’s figures. What would have helped most?',
    correct: 'A date on the chart that shows how old the figures are',
    wrong: [
      err('Brighter colours, so that the chart is noticed', 'Made the wrong figures stand out.', 'Readers would trust the old figures even more.', true),
      err('A chart of another kind, such as a pie', 'Changed the kind of chart.', 'A pie would show old figures too.'),
      err('Fewer readers, so that fewer people are misled', 'Accepted the fault.', 'Those who still read it would be misled.'),
    ],
    why: 'Links can break without a sign. A date lets every reader see that something is wrong.',
  },
  {
    stem: 'A trainee says, “With this program my chart must be right, because the program is used all over the world.” What is the best reply?',
    correct: '“The program draws what it is given. Check the data and the choice of chart.”',
    wrong: [
      err('“True. A program with so many users makes no mistakes in anything it shows.”', 'Took fame for proof.', 'It will draw a wrong figure just as neatly.', true),
      err('“False. Programs that are used all over the world are always bad ones.”', 'Took fame for a fault.', 'Nothing speaks against the program.'),
      err('“True, as long as the chart has a title, a frame and more than three colours.”', 'Looked at the dress.', 'A title does not make a wrong figure right.'),
    ],
    why: 'The program is not at fault, and it is no proof. Data and choice of chart are the user’s part.',
  },
];
const pickTool = sceneTemplate({ id: 'D06.what-to-ask-of-a-tool', conceptId: 'c7', difficulty: 'medium', scenes: PICK, hints: ['Need first, then sources, skills, safety and cost.'] });

export const chooseTemplates: Template[] = [suits, cases, special, kind, charts, chartsTf, tables, mix, tools, pickTool].map((t) => twoMarks(t as Template) as Template);
