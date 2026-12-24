/** D06.d1: theory. The chart for each of four questions of one firm, three faults of a drawn chart, and tables against charts. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { answers, halves, low, numbered } from './D01.kit';
import { step, unitsFor } from './kit';

interface Ask { ask: string; chart: string; why: string }
const ASKS: Ask[] = [
  { ask: 'Which of our nine shops sold most last year?', chart: 'Bar chart', why: 'It compares separate things by length. In order of size it shows the ranking at once.' },
  { ask: 'How have monthly sales moved over the last five years?', chart: 'Line chart', why: 'It shows a course over time, with its rises and falls.' },
  { ask: 'Do customers with a higher discount pay sooner?', chart: 'Scatter plot', why: 'Each customer is a dot placed by two measured values, so a link can be seen.' },
  { ask: 'Are most of our bills small, or are they spread evenly over all amounts?', chart: 'Histogram', why: 'It shows how many bills fall into each class of amount.' },
  { ask: 'How is each ₹ 100 of cost made up of material, labour and overhead?', chart: 'Pie chart', why: 'Three parts of one whole can be taken in at a glance.' },
  { ask: 'Which tasks of the move to the new store run side by side, and which have to wait?', chart: 'Gantt chart', why: 'It shows tasks as bars along a calendar.' },
  { ask: 'How do sales differ from state to state?', chart: 'Map with coloured regions', why: 'It puts one figure into each region, so neighbours can be compared.' },
  { ask: 'How do risk, return and size of our 20 investments look in one picture?', chart: 'Bubble chart', why: 'It shows two quantities by position and the third by size.' },
];
interface Fault { chart: string; faults: [string, string, string]; cures: [string, string, string] }
const FAULTS: Fault[] = [
  {
    chart: 'A bar chart of sales has bars for 2024, 2025 and 2026. Its axis begins at ₹ 90 lakh. The bar for 2026 covers nine months, which is said only in the small print. Each year has bars in other colours.',
    faults: ['The axis does not begin at zero, so small gaps look huge.', 'Nine months stand beside full years, which looks like a fall.', 'The colours change from year to year, although they mean the same.'],
    cures: ['Begin the axis at zero.', 'Compare the first nine months of each year, or mark the bar clearly.', 'Keep one colour for sales.'],
  },
  {
    chart: 'A tilted pie with depth shows the shares of 14 products. A money bag beside it, twice as high and twice as wide as another one, stands for doubled profit. Neither has a date.',
    faults: ['Fourteen slices are too many, and the tilt makes the front ones look larger.', 'The bag has four times the area, so the growth looks too large.', 'Without a period, nobody can tell what the figures refer to.'],
    cures: ['Use flat bars in order of size.', 'Show profit by two plain bars.', 'Print the period and the source.'],
  },
  {
    chart: 'A line joins the sales of eight cities. A second line shows profit on an axis of its own, which is not marked. The heading reads “Sales and profit”.',
    faults: ['A line suggests a course, but nothing runs on between two cities.', 'The second axis is not marked, so heights are compared that cannot be compared.', 'The heading names the subject and does not state the finding.'],
    cures: ['Draw a bar for each city.', 'Show profit in a chart of its own, or mark both axes clearly.', 'State the finding, such as “Two cities bring half of the profit”.'],
  },
];
const TABLE = 'A **table** is better when readers look up single exact values, such as the amount due from one customer. A **chart** is better when they want to see a shape, such as a trend, a ranking or a link. A table with very many rows is hard to take in.';
const HONEST = 'The eye compares lengths, slopes and areas before it reads the figures. A chart is honest if its shapes say the same as its figures.';
const FIRMS = ['Mandovi Stores', 'Kaveri Tiles', 'Aravalli Foods', 'Sahyadri Tools', 'Godavari Prints'] as const;

function build(rng: Rng): DeskSheet {
  const firm = rng.pick(FIRMS);
  const asks = rng.shuffle(ASKS).slice(0, 4);
  const f = rng.pick(FAULTS);
  return {
    prompt: {
      text: `The accountant of ${firm} has to prepare charts for a meeting of managers.\n\n(a) Which chart suits each of these questions, and why? (4 marks)\n${numbered(asks.map((a) => a.ask))}\n\n(b) A trainee has drawn this: ${f.chart} Name three faults, each with its cure. (1.5 marks)\n\n(c) When is a table better than a chart? (1 mark)\n\n(d) What makes a chart honest? (0.5 mark)`,
    },
    conventions: ['Name one chart for each question, and give the reason in a line.'],
    checkpoints: [],
    answer: [
      { text: '**(a) The chart for each question**', tables: [{ caption: `Charts for the meeting at ${firm}`, head: ['Question', 'Chart', 'Reason'], rows: asks.map((a) => [a.ask, a.chart, a.why]) }] },
      { text: '**(b) Faults and cures**', tables: [{ caption: 'The trainee’s work', head: ['Fault', 'Cure'], rows: f.faults.map((x, i) => [x, f.cures[i as 0]]) }] },
      { text: `**(c) Table or chart**\n${TABLE}` },
      { text: `**(d) An honest chart**\n${HONEST}` },
    ],
    guide: [
      ...asks.flatMap((a, i) => [step(0.5, `Part (a), question ${i + 1}: ${a.chart.startsWith('Gantt') ? a.chart : low(a.chart)}`), step(0.5, `Part (a), question ${i + 1}: a reason that fits`)]),
      ...halves(['first', 'second', 'third'].map((w) => `Part (b): the ${w} fault with its cure`)),
      ...halves(['Part (c): a table for exact single values', 'Part (c): a chart for a shape, such as a trend or a ranking']),
      step(0.5, 'Part (d): shapes and figures say the same'),
    ],
    watch: [
      'Another chart can earn the marks if your reason fits the question. Bars in order of size, for example, can also show how one cost is made up.',
      'A reason has to speak of what the reader compares. “It looks clear” is not enough.',
      'A line need not begin at zero, but its axis has to be marked. The rule of zero is for bars.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const asked = [...s.prompt.text.matchAll(/^\d\. (.+)$/gm)].map((m) => ASKS.find((a) => a.ask === m[1]));
  const f = FAULTS.find((x) => s.prompt.text.includes(x.chart));
  const rows = s.answer[0]?.tables?.[0]?.rows ?? [];
  const cures = s.answer[1]?.tables?.[0]?.rows ?? [];
  return asked.length === 4 && f !== undefined && asked.every((a, i) => a !== undefined && rows[i]?.[1] === a.chart && rows[i]?.[2] === a.why) && f.faults.every((x, i) => cures[i]?.[0] === x && cures[i]?.[1] === f.cures[i as 0]) && answers(s, [TABLE, HONEST]);
}

export const choiceUnit = unitsFor('D06')(1, 'Theory: the right chart, and the faults of a wrong one', 'Four questions with their charts, three faults with their cures, table against chart, and honesty', { build, verify });
