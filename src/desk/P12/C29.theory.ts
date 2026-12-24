/** C29.d1 and C29.d2: theory. Management accounting beside another branch; the management accountant in a changing world. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

const unitOf = unitsFor('C29');
const low = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
const numbered = (xs: readonly string[]) => xs.map((x, i) => `${i + 1}. ${x}`).join('\n');

// ---------------------------------------------------------------- d1

/** [point, financial, cost, management] */
type Basis = readonly [string, string, string, string];
const BASES: readonly Basis[] = [
  ['Purpose', 'To show the profit and the position of the firm', 'To find and control the cost of products, jobs and departments', 'To help managers to plan, control and decide'],
  ['Users', 'Mainly outsiders: owners, lenders, the state', 'Managers, and in some industries a cost auditor', 'Managers only'],
  ['Time', 'The past year', 'Past and present costs, compared with standards', 'Mainly the future, with the past as a guide'],
  ['Kind of data', 'Amounts of money from recorded transactions', 'Money and quantities, all about cost', 'Money, quantities and opinion, from inside and outside the firm'],
  ['Law', 'Every company must prepare them', 'Some companies must keep cost records, and some must have them audited', 'No law asks for them'],
  ['Scope', 'The firm as a whole', 'Costs, by product and department', 'Any question that managers face, cost and finance included'],
];

interface Paper { text: string; is: 'Financial' | 'Cost' | 'Management'; why: string }
interface House { firm: string; what: string; papers: [Paper, Paper, Paper] }
const HOUSES: House[] = [
  {
    firm: 'Konark Ceramics', what: 'makes cups and tiles',
    papers: [
      { text: 'A sheet with the material, labour and overhead of one box of tiles', is: 'Cost', why: 'it finds what one product costs' },
      { text: 'A statement of profit for the year, sent to the shareholders', is: 'Financial', why: 'it tells owners about the past year of the whole firm' },
      { text: 'A study of whether to stop making cups and rent out the space', is: 'Management', why: 'it compares two courses for the future' },
    ],
  },
  {
    firm: 'Vaigai Travels', what: 'runs buses and tours',
    papers: [
      { text: 'A sheet with the cost of each kilometre run by a bus last month', is: 'Cost', why: 'it finds the cost of a unit of service' },
      { text: 'A balance sheet given to the bank with a request for a loan', is: 'Financial', why: 'it shows an outsider the position of the firm' },
      { text: 'A forecast of cash for the rainy months, with ways to fill the gap', is: 'Management', why: 'it looks ahead and offers a choice to managers' },
    ],
  },
  {
    firm: 'Himgiri Juices', what: 'bottles fruit juice',
    papers: [
      { text: 'A report on the cost of each stage of bottling in May', is: 'Cost', why: 'it finds and compares the cost of processes' },
      { text: 'Yearly accounts, checked by an outside auditor', is: 'Financial', why: 'the law asks for them, and they serve outside readers' },
      { text: 'A note on what a rival’s lower price would do to sales and profit', is: 'Management', why: 'it uses facts from outside to prepare a decision' },
    ],
  },
  {
    firm: 'Tarang Radios', what: 'makes radios and speakers',
    papers: [
      { text: 'A comparison of the actual labour hours of a speaker with the standard', is: 'Cost', why: 'it controls the cost of a product' },
      { text: 'A statement of last year’s cash flows in the annual report', is: 'Financial', why: 'it reports past flows to people outside' },
      { text: 'A plan that shows the profit for three possible prices of a new radio', is: 'Management', why: 'it helps managers to choose a price' },
    ],
  },
];

const OTHER = {
  financial: { name: 'financial accounting', col: 1, bases: [0, 1, 2, 4], head: 'Financial accounting' },
  cost: { name: 'cost accounting', col: 2, bases: [0, 3, 4, 5], head: 'Cost accounting' },
} as const;

function buildBranches(rng: Rng): DeskSheet {
  const x = rng.pick(HOUSES);
  const papers = rng.shuffle(x.papers);
  const o = OTHER[rng.pick(['financial', 'cost'] as const)];
  const rows = o.bases.map((i) => BASES[i] as Basis);
  return {
    prompt: {
      text: `${x.firm} ${x.what}. Three papers lie on the desk of a new trainee:\n${numbered(papers.map((p) => p.text))}\n\n(a) Compare management accounting with ${o.name} on four points: ${rows.map((b) => low(b[0])).join(', ')}. (4 marks)\n(b) Say for each paper whether it belongs to financial, cost or management accounting, and give the reason. (3 marks)`,
    },
    conventions: ['Write one line for each point and each paper. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: '**(a) Comparison**', tables: [{ caption: `Management accounting and ${o.name}`, head: ['Point', o.head, 'Management accounting'], rows: rows.map((b) => [b[0], b[o.col], b[3]]) }] },
      { text: `**(b) The three papers**\n${numbered(papers.map((p) => `**${p.is} accounting**: ${p.why}.`))}` },
    ],
    guide: [
      ...rows.map((b) => step(1, `Part (a): both sides of the point “${low(b[0])}”`)),
      ...papers.map((p, i) => step(1, `Part (b): paper ${i + 1} is ${low(p.is)} accounting, since ${p.why}`)),
    ],
    watch: [
      'Give **both sides** of each point. One side alone earns half the mark.',
      'Do not say that cost accounting is never required by law. Certain companies must keep cost records.',
      'Ask of each paper: who reads it, and what for?',
    ],
  };
}

function verifyBranches(s: DeskSheet): boolean {
  const x = HOUSES.find((h) => s.prompt.text.startsWith(h.firm));
  if (x === undefined || s.checkpoints.length > 0) return false;
  const asked = s.prompt.text.split('\n').filter((l) => /^\d\. /.test(l)).map((l) => l.slice(3));
  const said = (s.answer[1]?.text ?? '').split('\n').filter((l) => /^\d\. /.test(l));
  const rows = s.answer[0]?.tables?.[0]?.rows ?? [];
  return (
    rows.length === 4 && rows.every((r) => r[1] !== r[2] && s.prompt.text.includes(low(r[0] as string))) &&
    asked.length === 3 && asked.every((a, i) => { const p = x.papers.find((q) => q.text === a); return p !== undefined && (said[i] ?? '').includes(`**${p.is} accounting**: ${p.why}`); })
  );
}

// ---------------------------------------------------------------- d2

interface Change { name: string; what: string; help: string }
interface Firm { firm: string; what: string; changes: [Change, Change, Change]; tasks: Record<Task, string> }
type Task = 'Planning' | 'Controlling' | 'Coordinating' | 'Reporting' | 'Protecting assets';

const MEANING: Record<Task, string> = {
  Planning: 'putting into figures what the firm intends to do',
  Controlling: 'comparing results with the plan and following up the gaps',
  Coordinating: 'making the plans of departments fit together',
  Reporting: 'telling managers what happened, why, and what may be done',
  'Protecting assets': 'guarding property by registers, checks and insurance',
};

const FIRMS: Firm[] = [
  {
    firm: 'Nilgiri Shoes', what: 'sells its shoes through its own shops',
    changes: [
      { name: 'Competition across borders', what: 'shoes from three other countries are now sold in the same streets', help: 'compare its own cost, price and quality with those of the new rivals' },
      { name: 'Information technology', what: 'shop managers see sales and stocks on their phones every hour', help: 'spend less time on tables and more on explaining what the figures mean' },
      { name: 'Shorter product lives', what: 'a style now sells for four months, where it used to sell for two years', help: 'estimate the cost of a style while it is being designed' },
    ],
    tasks: {
      Planning: 'a budget of pairs to be sold and made in each season',
      Controlling: 'leather used for each pair against the standard',
      Coordinating: 'the dates of new styles agreed between designers, works and shops',
      Reporting: 'a monthly page on the shops whose margin has fallen, with the causes',
      'Protecting assets': 'a yearly check of machines and shop fittings against the register',
    },
  },
  {
    firm: 'Bhagirathi Power', what: 'makes and sells electricity',
    changes: [
      { name: 'Deregulation', what: 'the state no longer fixes its prices, and large users may choose their supplier', help: 'find the cost and profit of each group of customers' },
      { name: 'Care for the environment', what: 'the firm must report the ash and gases that it produces', help: 'measure the cost of waste, water and fines, and show where they can be reduced' },
      { name: 'Customer focus', what: 'large users ask for steady supply and quick repairs, and leave if they do not get them', help: 'report cuts in supply and repair times beside cost' },
    ],
    tasks: {
      Planning: 'a ten-year forecast of demand, with the money for new plant',
      Controlling: 'coal burnt for each unit of power against the standard',
      Coordinating: 'repairs of the plant timed for the months of low demand',
      Reporting: 'a note to the board on why the loss of power on the lines has grown',
      'Protecting assets': 'insurance of the plant for its full value',
    },
  },
  {
    firm: 'Sharada Phones', what: 'designs and makes mobile phones',
    changes: [
      { name: 'Shorter product lives', what: 'each model sells for about ten months', help: 'work with the designers, as cost can hardly be changed later' },
      { name: 'New ways of making', what: 'robots do most of the work, and parts arrive a few hours before use', help: 'replace labour hours as the basis for overhead, and report quality and delays' },
      { name: 'Growing worth of what cannot be touched', what: 'its brand and software are worth more than its buildings', help: 'find ways to measure and report the value of brand, skills and software' },
    ],
    tasks: {
      Planning: 'a budget for the design and launch of the next model',
      Controlling: 'spending on each design project against its limit',
      Coordinating: 'the launch date agreed between design, purchase and sales',
      Reporting: 'a weekly page on faults found, with their causes and cost',
      'Protecting assets': 'stock of costly chips counted every week by people who do not issue them',
    },
  },
  {
    firm: 'Godavari Foods', what: 'packs spices for homes and hotels',
    changes: [
      { name: 'Customer focus', what: 'hotels want small lots, on fixed days, in packs of their own', help: 'work out what each group of customers costs to serve and brings in' },
      { name: 'Care for the environment', what: 'buyers and the law ask it to use less plastic', help: 'compare the cost of other packs, with the saving in waste and fines' },
      { name: 'Competition across borders', what: 'buyers abroad compare it with packers in five countries', help: 'bring facts on markets and rivals into the reports' },
    ],
    tasks: {
      Planning: 'a cash budget for the harvest months, when most spices are bought',
      Controlling: 'weight lost in grinding against the normal loss',
      Coordinating: 'purchases, storage space and hotel orders brought into one plan',
      Reporting: 'a note to the sales head on the packs that lose money, with reasons',
      'Protecting assets': 'one person to order spices, another to receive them and a third to pay',
    },
  },
];

function buildRole(rng: Rng): DeskSheet {
  const x = rng.pick(FIRMS);
  const changes = rng.shuffle(x.changes);
  const tasks = rng.shuffle(Object.keys(MEANING) as Task[]).slice(0, 4);
  return {
    prompt: {
      text: `${x.firm} ${x.what}. Its business has changed in recent years:\n${changes.map((c) => `- ${c.what.charAt(0).toUpperCase()}${c.what.slice(1)}.`).join('\n')}\n\n(a) Name the general change in the business world behind each of these, and say how the work of the management accountant should respond. (3 marks)\n(b) Explain four functions of a management accountant: ${tasks.slice(0, 3).map(low).join(', ')} and ${low(tasks[3] as string)}. Give an example from this firm for each. (4 marks)`,
    },
    conventions: ['One or two sentences for each point are enough. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: '**(a) Changes and responses**', tables: [{ caption: 'Three changes', head: ['In this firm', 'General change', 'The management accountant should'], rows: changes.map((c) => [`${c.what.charAt(0).toUpperCase()}${c.what.slice(1)}`, c.name, c.help]) }] },
      { text: `**(b) Four functions**\n${numbered(tasks.map((t) => `**${t}** means ${MEANING[t]}. Example: ${x.tasks[t]}.`))}` },
    ],
    guide: [
      ...changes.map((c) => step(1, `Part (a): ${low(c.name)}, with a response that fits the firm`)),
      ...tasks.map((t) => step(1, `Part (b): ${low(t)} explained, with an example from the firm`)),
    ],
    watch: [
      'Name the change **and** the response. A list of changes alone earns half the marks of part (a).',
      'Take the examples from the firm in the question.',
      'The management accountant informs and advises. Do not write that the accountant takes the decisions.',
      'Other responses and examples earn the mark if they are sensible for this firm.',
    ],
  };
}

function verifyRole(s: DeskSheet): boolean {
  const x = FIRMS.find((f) => s.prompt.text.startsWith(f.firm));
  if (x === undefined || s.checkpoints.length > 0) return false;
  const rows = s.answer[0]?.tables?.[0]?.rows ?? [];
  const lines = (s.answer[1]?.text ?? '').split('\n').filter((l) => /^\d\. /.test(l));
  const asked = (Object.keys(MEANING) as Task[]).filter((t) => new RegExp(`accountant: .*${low(t)}`).test(s.prompt.text));
  return (
    x.changes.every((c) => s.prompt.text.includes(c.what.slice(1)) && rows.some((r) => low(r[0] as string) === low(c.what) && r[1] === c.name && r[2] === c.help)) &&
    rows.length === 3 && lines.length === 4 && asked.length === 4 && asked.every((t) => lines.some((l) => l.includes(`**${t}**`) && l.includes(x.tasks[t])))
  );
}

export const branchesOfAccounting = unitOf(1, 'Theory: three branches of accounting', 'Compare two branches on four points, then place three papers', { build: buildBranches, verify: verifyBranches });
export const roleUnit = unitOf(2, 'Theory: the management accountant in a changing world', 'Three changes with a response to each, and four functions with examples', { build: buildRole, verify: verifyRole });
