/** D05.d1: theory. Data presentation architecture for one firm: against visualisation, six points settled, and the steps of the work. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { answers, halves, numbered } from './D01.kit';
import { step, unitsFor } from './kit';

const POINTS = ['What the reader needs to know', 'Which data to obtain', 'How often to refresh them', 'When to show the page', 'Form of display', 'Way to the reader'] as const;
interface Case { firm: string; what: string; reader: string; wish: string; plan: [string, string, string, string, string, string]; four: [string, string, string, string] }
const CASES: Case[] = [
  {
    firm: 'Annapurna Dairies', what: 'sells milk through 400 booths', reader: 'the 12 route supervisors', wish: 'less milk returned unsold',
    plan: ['Which booths on the route send back much milk, and on which weekdays', 'Milk sent, sold and returned by booth and day, for the last eight weeks', 'Every night, after the last van is back', 'At 4 a.m., before the vans are loaded', 'A table of the ten worst booths, with bars for the share returned', 'A page on the supervisor’s phone, light enough for a weak signal'],
    four: ['Objective: decide how much milk each booth gets tomorrow', 'Audience: supervisors who know their booths well, but have little time', 'Technology: simple phones with a weak signal', 'Skills: one clerk in the office, who can keep up a simple page'],
  },
  {
    firm: 'Lakshmi Hospitals', what: 'has 900 beds in four houses', reader: 'the heads of the admission desks', wish: 'shorter waits for a bed',
    plan: ['Where a bed is free now, and which beds will be free by the evening', 'Beds by house and ward, with the discharges planned for the day', 'Every ten minutes', 'All day long, on a screen that is always on', 'A plan of the wards with free beds in one colour', 'A wall screen at each admission desk'],
    four: ['Objective: decide to which house a patient is sent', 'Audience: desk staff who have to answer within a minute', 'Technology: wall screens linked with the ward system', 'Skills: a computer team that can keep the link running'],
  },
  {
    firm: 'Pushkar Garments', what: 'exports shirts to 30 buyers abroad', reader: 'the credit head', wish: 'fewer late payments',
    plan: ['Which buyers have begun to pay later than before', 'Bills, due dates and dates of payment by buyer, for two years', 'Once a week', 'On Monday morning, before the new orders are accepted', 'Bars of days overdue, the longest first, with last year beside them', 'A page in the shared folder of the credit department'],
    four: ['Objective: decide which buyers may order on credit', 'Audience: a credit head who knows the terms of the trade', 'Technology: office computers with a spreadsheet', 'Skills: two accountants who work with spreadsheets daily'],
  },
  {
    firm: 'Triveni Cement', what: 'runs 5 kilns day and night', reader: 'the shift engineers', wish: 'a lower bill for coal',
    plan: ['Which kiln burns more coal for each tonne than it should', 'Coal used and tonnes made by kiln and hour, for the last month', 'Every fifteen minutes', 'All through the shift, and as a summary at its end', 'A line for each kiln, with the standard drawn across', 'A screen in the control room, and a printed sheet for the next shift'],
    four: ['Objective: decide which kiln has to be adjusted', 'Audience: engineers who read technical figures with ease', 'Technology: control room screens fed by the meters', 'Skills: plant staff who can check the meters and the page'],
  },
];
const STEPS = ['Identify the requirements: purpose, readers and data.', 'Collect the data, clean them and put them in shape.', 'Choose the form of display.', 'Select the tool.', 'Build the page and test it.', 'Improve and maintain it.'];
const DPA = '**Data visualisation** asks how to show data that have already been chosen. **Data presentation architecture** is wider. It also settles which data go to which reader, when, how fresh and by which way, so that the reader can act. Visualisation is one part of it.';

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  return {
    prompt: {
      text: `${x.firm} ${x.what}. Its management wants ${x.wish}, and plans a page of data for ${x.reader}.\n\n(a) How does data presentation architecture differ from data visualisation? (1 mark)\n(b) Settle these six points for the page: what the reader needs to know; which data to obtain; how often to refresh them; when to show the page; the form of display; the way to the reader. (3 marks)\n(c) Apply the four things to weigh before drawing, namely objective, audience, technology and skills of the team, to this case. (2 marks)\n(d) List the steps of the work in a sensible order. (1 mark)`,
    },
    conventions: ['Make reasonable assumptions about the firm, and state them in your points. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: `**(a) Architecture and visualisation**\n${DPA}` },
      { text: '**(b) Six points settled**', tables: [{ caption: `A page for ${x.reader} of ${x.firm}`, head: ['Point', 'For this page'], rows: POINTS.map((p, i) => [p, x.plan[i as 0]]) }] },
      { text: `**(c) Four things to weigh**\n${numbered(x.four.map((f) => `${f}.`))}` },
      { text: `**(d) Steps of the work**\n${numbered(STEPS)}\nEach step uses the one before it: the need settles the data, and the form settles the tool.` },
    ],
    guide: [
      step(1, 'Part (a): visualisation as one part, and architecture as the wider task'),
      ...halves(POINTS.map((p) => `Part (b): ${p.charAt(0).toLowerCase()}${p.slice(1)}, settled for this case`)),
      ...halves(['objective', 'audience', 'technology', 'skills of the team'].map((p) => `Part (c): ${p}, applied to the firm`)),
      step(0.5, 'Part (d): the requirements first, and the data and the form before the tool'),
      step(0.5, 'Part (d): building with a test, and care afterwards'),
    ],
    watch: [
      'How often data are refreshed and when the page is seen are two different points.',
      'Your points may differ from these. They earn the marks if they fit the reader and the decision.',
      'Some texts name seven steps, with the building of the frame apart from the testing. Both lists are right.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((c) => s.prompt.text.startsWith(c.firm));
  if (x === undefined) return false;
  const rows = s.answer[1]?.tables?.[0]?.rows ?? [];
  return rows.length === 6 && rows.every((r, i) => r[0] === POINTS[i] && r[1] === x.plan[i as 0]) && answers(s, [DPA, ...x.four, ...STEPS]);
}

export const architectureUnit = unitsFor('D05')(1, 'Theory: planning a page of data for its readers', 'Architecture against visualisation, six points settled, four things weighed, and the steps in order', { build, verify });
