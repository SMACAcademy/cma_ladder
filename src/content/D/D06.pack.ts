/**
 * D06 Choosing and reading charts, and the tools: the topic pack, a theory topic with small tables to read. The chart that
 * suits the question; parts, courses, spreads and links; special charts; tables; honest scales; and four tools by name.
 */
import { toDecimals } from '@/engine/math/round';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'D06';

const concepts: Concept[] = [
  { id: 'c1', title: 'The question picks the chart', oneLiner: 'Compare, follow time, split a whole, see a spread, or look for a link.', links: ['c2', 'c3', 'c4'] },
  { id: 'c2', title: 'Bars, lines and pies', oneLiner: 'Bars compare things, lines follow time, pies split one whole into a few parts.', links: ['c1', 'c6'] },
  { id: 'c3', title: 'Histograms, scatter plots and bubbles', oneLiner: 'How values spread, whether two go together, and a third as size.', links: ['c1', 'c6'] },
  { id: 'c4', title: 'Maps and Gantt charts', oneLiner: 'Regions, crowds of points, and tasks along a calendar.', links: ['c1', 'c5'] },
  { id: 'c5', title: 'Tables and crosstabs', oneLiner: 'Exact values, and two characteristics at once.', links: ['c1', 'c6'] },
  { id: 'c6', title: 'Honest scales', oneLiner: 'The eye compares lengths and areas, so these must fit the figures.', links: ['c2', 'c5'] },
  { id: 'c7', title: 'Tools', oneLiner: 'Excel, Power BI, Tableau and QlikView. The need comes before the tool.', links: ['c1', 'c5'] },
];

// ---------------------------------------------------------------- the worked example

/** Sales of two shops, in lakh of rupees. */
export const YEARS = ['2023', '2024', '2025', '2026'] as const;
export const OLD = [200, 204, 208, 210] as const;
export const NEW = [20, 26, 35, 48] as const;
export const indexOf = (xs: readonly number[]) => xs.map((x) => (100 * x) / (xs[0] ?? 1));
/** Lengths of the bars of the old shop in 2023 and 2026 when the axis begins at 195. */
export const cut = [OLD[0] - 195, OLD[3] - 195] as const;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'You want to know whether customers who live farther away order less often. You have the distance and the number of orders for 200 customers. Which chart do you draw?',
    hints: ['How many measured values does each customer have?'],
    working: 'Each customer has two measured values, distance and orders. A dot for each customer shows whether the two go together: a scatter plot.',
    explanation: 'A scatter plot, with distance across and orders up, shows whether the dots fall to the right.',
    choices: [
      ['A line chart from customer 1 to customer 200', 'Drew a course where there is none.', 'The number of a customer is not a point of time.', 'key'],
      'A scatter plot with a dot for each customer',
      ['A pie chart with a slice for each customer', 'Split a whole that nobody asks about.', 'Two hundred slices cannot be read, and distance would be missing.'],
      ['A histogram of the orders of all customers', 'Showed one of the two values only.', 'It shows how orders are spread, but not how they go with distance.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Two bars stand for 96 and 98. The axis begins at 95. How do the bars look, and how do the figures compare?',
    hints: ['How long is each bar above 95?'],
    working: '96 − 95 = 1 and 98 − 95 = 3, so one bar is 3 times as long. 98 ÷ 96 = 1.02, so the figure is about 2% higher.',
    explanation: 'The second bar is three times as long, although its figure is only about 2% higher.',
    choices: [
      ['The bars look nearly equal, as the figures are', 'Assumed an axis from zero.', 'Only the part above 95 can be seen: 1 and 3.', 'key'],
      ['The second bar is twice as long, as 98 − 96 = 2', 'Took the difference for the ratio.', 'The lengths are 1 and 3.'],
      'The second bar is three times as long, the figure 2% higher',
      ['The second bar is shorter, since the axis is cut', 'Turned the effect round.', 'Cutting the axis makes the gap look larger.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const index = [indexOf(OLD), indexOf(NEW)];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Ask first, then draw**',
      'Foundation Paper 3 showed how to draw bars, lines, pies and histograms. Here the question is which of them to pick, and how a reader can be misled. Start with the question, not with the figures.',
      '',
      'Would the reader like to compare things, follow time, split a whole, see how values are spread, or find out whether two things go together? Each question has its chart.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Which chart for which question',
      head: ['Question', 'Chart', 'Example'],
      rows: [
        ['Which is larger, and by how much?', 'Bar chart', 'Sales of nine branches'],
        ['How does it move over time?', 'Line chart', 'A share price over five years'],
        ['How is one whole made up of a few parts?', 'Pie chart', 'Material, labour and overhead'],
        ['How do totals and their parts change?', 'Stacked bar chart', 'Home and export sales of five years'],
        ['How are values spread over classes?', 'Histogram', '4,000 bills by amount'],
        ['Do two quantities go together?', 'Scatter plot', 'Floor space and sales of 80 shops'],
        ['And a third quantity?', 'Bubble chart', 'Risk, return and size of investments'],
        ['How do regions differ?', 'Map with coloured regions', 'Growth by state'],
        ['Where do thousands of points crowd?', 'Density map', 'Places of road accidents'],
        ['Which task runs when?', 'Gantt chart', 'Tasks of a plant move'],
        ['What is the exact value?', 'Table', 'Dues of 14 customers'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Some fine points**',
      '- **Bars and histograms**: bars of separate kinds stand apart. In a histogram the bars touch, since the classes divide one scale.',
      '- **Pies**: a few parts of one whole only. If differences are small, bars show them better.',
      '- **Lines**: they suggest that something runs on between the points. Do not join cities by a line.',
      '- **Scatter plots**: dots that rise to the right show a link, not a cause.',
      '- **Bubbles**: the **area** stands for the figure. For 4 times the figure, the radius is only 2 times as long.',
      '- **Gantt charts**: tasks that run side by side overlap. A task that waits for two others starts after the longer one.',
      '',
      '**Tables and crosstabs**',
      'A **table** is best when single exact values are looked up. A **crosstab** groups by two characteristics, such as region down the side and way of payment across the top. Before you work out a share, ask: a share **of what**? Of the row, of the column, or of all? After ten or fifteen rows a table is hard to take in.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: an old shop and a new one',
    md: [
      'An owner wants to compare the growth of two shops.',
      '',
      '**One line chart in ₹ lakh** shows the old shop high up and nearly flat, and the new one at the bottom. It answers “which is larger?”',
      '',
      `**Both lines from 100** answer “which grows faster?” New shop in 2026: ${NEW[3]} ÷ ${NEW[0]} × 100 = **${toDecimals(index[1]?.[3] ?? 0, 0)}**. Old shop: ${OLD[3]} ÷ ${OLD[0]} × 100 = **${toDecimals(index[0]?.[3] ?? 0, 0)}**. This chart no longer shows that the old shop still sells more than four times as much.`,
      '',
      `**Bars of the old shop with an axis from 195** would mislead. The bar of 2026 would be ${cut[1]} units long and that of 2023 ${cut[0]} units, so three times as long, for a growth of 5%.`,
    ].join('\n'),
    table: {
      caption: 'Sales in ₹ lakh, and as an index with 2023 = 100',
      head: ['Year', 'Old shop', 'New shop', 'Old shop, index', 'New shop, index'],
      rows: YEARS.map((y, i) => [y, String(OLD[i]), String(NEW[i]), toDecimals(index[0]?.[i] ?? 0, 0), toDecimals(index[1]?.[i] ?? 0, 0)]),
    },
  },
  {
    type: 'text',
    md: [
      '**How charts mislead**',
      '- **A cut axis** under bars makes small gaps look huge. Bars begin at zero. A line may begin elsewhere if the axis is clearly marked.',
      '- **Pictures scaled both ways**: twice as high and twice as wide is four times the area.',
      '- **Two axes** let the maker lay two lines side by side at will. Read each on its own axis.',
      '- **Running totals** hide a decline, since they do not fall while anything is added.',
      '- **Unequal periods**: nine months beside full years look like a fall.',
      '- **Tilted pies** make the front slice look larger.',
      '',
      '**Four tools by name**',
      '- **Microsoft Excel**: a spreadsheet that also draws charts from its cells.',
      '- **Microsoft Power BI**: joins several sources, and shares dashboards and reports within a firm.',
      '- **Tableau**: a program for interactive charts, maps and dashboards.',
      '- **QlikView**: a tool for exploring data. A choice in one chart also filters the others. Its maker also offers a newer program, Qlik Sense.',
      '',
      'This is no advice to buy. Weigh the need, the sources, the skills of the staff, the cost, and who will be able to see the data. What a program can do changes from version to version.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does it matter so much what the eye compares?**',
      'Hardly anybody reads all the numbers in a chart. The eye takes in lengths, slopes and areas, and the judgement is ready before the first figure has been read.',
      '',
      'So a chart speaks twice: through its figures and through its shapes. It is honest if both say the same. If a bar is three times as long for 5% more sales, the figures tell the truth and the picture does not, and most readers believe the picture.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Five questions that pick a chart', 'Compare things: bars. Follow time: line. Split a whole: pie. See a spread: histogram. Look for a link: scatter plot.', 'Sales of nine branches: bars.', 'Choosing the chart before the question is clear.'),
  card('c1', 'Budget and actual of seven departments', 'Two bars side by side for each department.', 'The longer bar shows who overspent.', 'Two pies, which only show shares.'),
  card('c2', 'When does a pie chart suit?', 'For a few parts of one whole at one time.', 'Material, labour, overhead.', 'A dozen slices, or shares of several years in one pie.'),
  card('c2', 'When should points not be joined by a line?', 'When nothing runs on between them.', 'Cities or products call for bars.', 'A line from Pune to Surat.'),
  card('c2', 'Stacked bars, or bars of 100%?', 'Stacked bars show totals and parts. Bars of 100% show shares only.', '320 of 1,000: 32% of the bar.', 'Reading totals from bars of 100%.'),
  card('c3', 'Bar chart or histogram?', 'Bar chart: separate kinds, with gaps. Histogram: classes of one measured quantity, touching.', 'Colours of cars; weights of parcels.', 'Leaving gaps between 0 to 10 and 10 to 20.'),
  card('c3', 'What does a scatter plot show?', 'Whether two measured quantities go together.', 'Floor space and sales of 80 shops.', 'Taking the link for a cause.'),
  card('c3', 'How large must a bubble be?', 'Its area stands for the figure. So the radius grows with the square root.', '9 times the profit: 3 times the radius.', 'Making the radius 9 times as long.'),
  card('c4', 'Map with coloured regions or density map?', 'Regions: one figure for each state or district. Density: where many single points crowd.', 'Growth by state; places of 90,000 accidents.', 'A map when the place does not matter.'),
  card('c4', 'Gantt chart', 'Tasks as bars along a calendar, with start and end.', 'Tasks of 9 and 11 days side by side: the next starts on day 12.', 'Adding up tasks that overlap.'),
  card('c5', 'When is a table better than a chart?', 'When readers look up single exact values.', 'Amounts due and phone numbers of 14 customers.', 'Showing a trend by a long table.'),
  card('c5', 'Crosstab', 'A table that groups data by two characteristics at once.', 'Bills by region and way of payment.', 'Dividing by the total of the column when the row is meant.'),
  card('c5', 'Number or rate?', 'Units of different size are compared by rate.', '12 of 200 is 6%; 72 of 2,400 is 3%.', 'Blaming the unit with the largest number.'),
  card('c6', 'Where does the axis of a bar chart begin?', 'At zero, since the eye compares lengths.', '96 and 98 with an axis from 95: bars of 1 and 3.', 'Cutting the axis to make a gap look large.'),
  card('c6', 'Lines that start at 100', 'They compare growth, whatever the size.', '48 ÷ 20 × 100 = 240.', 'Reading from them which shop is larger.'),
  card('c6', 'Why can a running total mislead?', 'It does not fall while anything is added, even if less is added each month.', 'Customers ever won, against customers won each month.', 'Taking the rising line for growing success.'),
  card('c7', 'Excel, Power BI, Tableau, QlikView', 'Spreadsheet with charts; joined sources and shared reports; interactive charts and maps; exploring with linked views.', 'One chart from a small table: a spreadsheet is enough.', 'Choosing the tool before the need is known.'),
  card('c7', 'What does no tool do for you?', 'It neither asks the right question nor corrects wrong data.', 'A wrong figure gives a neat, wrong bar.', '“The program is well known, so the chart is right.”'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A report shows one pie for the sales of 16 products. The slices lie between 4% and 9%. What would show better which products sell most?',
    hints: ['What does the eye compare more easily, angles or lengths?'],
    working: '16 slices of nearly equal size cannot be ranked by eye. Bars in order of size show the ranking at once.',
    explanation: 'Bars in order of size, since lengths are easier to compare than sixteen similar slices.',
    choices: [
      ['The same pie with stronger colours', 'Changed the dress.', 'The angles stay as hard to compare.', 'key'],
      ['A line that joins the 16 products', 'Joined separate things.', 'Nothing runs on between one product and the next.'],
      'Bars in order of size, longest first',
      ['Two pies with eight products each', 'Split the whole in two.', 'Products in different pies could not be compared at all.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'In a crosstab, 60 of the 80 bills paid late come from the south. The south has 1,200 bills in all, and the north has 200, of which 20 were paid late. Where are bills paid late more often?',
    hints: ['A share of what: of the late bills, or of the bills of a region?'],
    working: 'South: 60 ÷ 1,200 = 5%. North: 20 ÷ 200 = 10%.',
    explanation: 'In the north: 10% of its bills are late, against 5% in the south. The south has more late bills only because it has six times as many bills.',
    choices: [
      ['In the south, where 75% of the late bills come from', 'Took a share of the column.', '60 of 80 tells where late bills come from, not how often bills are late there.', 'key'],
      ['In both alike, as 60 ÷ 80 and 20 ÷ 80 add up to 100%', 'Added shares.', 'They add up to 100% in any table.'],
      ['It cannot be said without the amounts in rupees', 'Asked for data that are not needed.', 'The question is about how often, so numbers of bills are enough.'],
      'In the north, where 10% of the bills are late',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'In a Gantt chart, painting (6 days) can start when both the wiring (10 days) and the plaster (7 days) are done. These two start together on day 1. The plaster takes 2 days longer than planned. What happens to the end of the painting?',
    hints: ['For which task does the painting wait?'],
    working: 'The painting waits for the longer task: wiring ends on day 10. Plaster now ends on day 9, still before it. So the painting runs from day 11 to day 16, as planned.',
    explanation: 'Nothing changes. The painting waits for the wiring, which ends on day 10, and the plaster is done on day 9 even with the delay.',
    choices: [
      ['It ends 2 days later, on day 18', 'Passed every delay on.', 'The plaster had 3 days to spare, since the wiring takes longer.', 'key'],
      'It ends on day 16, as planned',
      ['It ends 2 days earlier, on day 14', 'Turned the delay round.', 'A delay cannot bring the end forward.'],
      ['It ends on day 25, after 10 + 9 + 6 days', 'Put all tasks one after the other.', 'Wiring and plaster run side by side.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A chart with bars of 100% shows that the share of repairs in total cost fell from 30% to 24%. Total cost rose from ₹ 400 lakh to ₹ 550 lakh. The head of repairs claims to have cut costs. What do the figures say?',
    hints: ['Work out the repairs in rupees for both years.'],
    working: 'Before: 30% × 400 = ₹ 120 lakh. After: 24% × 550 = ₹ 132 lakh. Repairs rose by ₹ 12 lakh, or 10%.',
    explanation: 'Repairs rose from ₹ 120 lakh to ₹ 132 lakh. Only their share fell, because other costs rose faster.',
    choices: [
      ['Repairs fell by 6%, as the share did', 'Took the share for the amount.', 'Bars of 100% do not show that the total rose.', 'key'],
      ['Repairs fell by 20%, as 6 is a fifth of 30', 'Worked out the fall of the share.', 'The share fell by a fifth, not the amount.'],
      'Repairs rose by ₹ 12 lakh, or 10%',
      ['Repairs stayed the same, at ₹ 120 lakh', 'Did not work out the second year.', '24% × 550 = 132.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A scatter plot of 40 towns shows that towns with more bank branches have more thefts. A manager concludes that branches attract thieves. What is the best comment on the plot?',
    hints: ['What do towns with many branches also have?'],
    working: 'Large towns have more of both, branches and thefts. The number of people moves both figures.',
    explanation: 'Size of town may drive both. Set thefts and branches for each 1,000 people against each other before you conclude anything.',
    choices: [
      ['The dots rise to the right, so the manager is right', 'Took a link for a cause.', 'Large towns have more of nearly everything.', 'key'],
      ['A scatter plot cannot be used for towns', 'Doubted the kind of chart.', 'Each town has two measured values, so it can.'],
      ['Thieves attract bank branches, so it is the other way round', 'Turned the cause round.', 'The plot does not show this either.'],
      'Large towns have more of both; compare for each 1,000 people',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: ask first, then draw'),
  cardsLevel(T, 2, 'Cards: charts, tables and tools'),
  questionLevel(T, 3, 'recognition', 'Know the charts', 10, 0.8, {
    templateIds: ['D06.which-chart-suits', 'D06.true-of-charts', 'D06.tf-charts', 'D06.bar-chart-or-histogram', 'D06.true-of-tools'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Pick and read', 10, 0.7, { templateIds: ['D06.which-chart-suits', 'D06.share-read-from-a-crosstab', 'D06.bar-chart-or-histogram', 'D06.which-special-chart'] }),
  questionLevel(T, 5, 'guided', 'Read small tables', 10, 0.7, { templateIds: ['D06.what-a-scatter-plot-shows', 'D06.part-of-a-stacked-bar', 'D06.which-row-has-the-highest-rate'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Plans, shares and growth', 10, 0.7, {
    templateIds: ['D06.last-day-of-a-plan', 'D06.lines-that-start-at-100', 'D06.part-of-a-stacked-bar', 'D06.which-row-has-the-highest-rate'],
    handwrittenIds: hwIds(T, 2, 3),
  }),
  questionLevel(T, 7, 'medium', 'Special charts, tables and tools', 10, 0.7, { templateIds: ['D06.which-special-chart', 'D06.true-of-tables', 'D06.what-to-ask-of-a-tool', 'D06.what-a-scatter-plot-shows'] }),
  questionLevel(T, 8, 'complex', 'Honest and misleading charts', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Bar chart', definition: 'A chart that compares separate things by the length of bars.' },
  { term: 'Line chart', definition: 'A chart that shows by a line how something moves over time.' },
  { term: 'Pie chart', definition: 'A circle whose slices show the parts of one whole.' },
  { term: 'Histogram', definition: 'A chart with touching bars that shows how many values fall into each class of a measured quantity.' },
  { term: 'Scatter plot', definition: 'A chart with a dot for each case, placed by two measured quantities.' },
  { term: 'Bubble chart', definition: 'A chart whose circles show two quantities by position and a third by size.' },
  { term: 'Stacked bar chart', definition: 'A chart whose bars show totals, each split into its parts.' },
  { term: 'Density map', definition: 'A map that shows where a very large number of points crowd together.' },
  { term: 'Gantt chart', definition: 'A chart of tasks as bars along a calendar, with their start and end.' },
  { term: 'Crosstab', definition: 'A table that groups data by two characteristics at once.' },
  { term: 'Cut axis', definition: 'An axis that begins above zero, so that differences look larger.' },
  { term: 'Index with base 100', definition: 'A series in which the first value is set to 100 and all later ones are shown in relation to it.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M10',
    unitTitle: 'Data presentation: visualisation and graphs',
    title: 'Choosing and reading charts, and the tools',
    summary:
      'Which chart suits which question, from bars and lines to bubbles, maps and Gantt charts; reading tables and crosstabs; axes, areas and indexes that tell the truth or mislead; and Excel, Power BI, Tableau and QlikView by name.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
