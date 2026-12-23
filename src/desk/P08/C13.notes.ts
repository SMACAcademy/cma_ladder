/**
 * Theory: short notes on two standards and one longer point, for C13 and C14. `notesUnit` builds the unit
 * from a bank of notes; C13.d3 is here and C14.d3 in C14.notes.
 */
import { fact } from '@/content/facts';
import type { Rng } from '@/generators/rng';
import type { DeskSheet, DeskUnit } from '../types';
import { step, unitsFor } from './kit';

const REPORT_DAYS = fact('costAuditReportMaxDays', '2026-12-23');
const FILING_DAYS = fact('costAuditFilingMaxDays', '2026-12-23');

/** A standard in two halves: what it covers and how it measures; where the cost goes and how it is shown. */
export interface Note {
  name: string;
  measure: string;
  assign: string;
  guide: readonly [string, string];
}

/** A question of 3 marks, answered in three points. */
export interface Longer {
  ask: string;
  title: string;
  points: readonly [string, string, string];
  guide: readonly [string, string, string];
}

export function notesUnit(topicId: string, notes: readonly Note[], longer: readonly Longer[]): DeskUnit {
  function build(rng: Rng): DeskSheet {
    const [a, b] = rng.shuffle([...notes]).slice(0, 2) as [Note, Note];
    const long = rng.pick([...longer]);
    return {
      prompt: { text: `(a) Write short notes on these two Cost Accounting Standards. For each, state what it covers, how the cost is measured, and how it is assigned and presented. (4 marks)\n\n1. ${a.name}\n2. ${b.name}\n\n(b) ${long.ask} (3 marks)` },
      conventions: ['Use your own words. The exact wording of a standard is not needed.', 'Four or five sentences for each note are enough.'],
      checkpoints: [],
      answer: [
        { text: ['**(a) Short notes**', ...[a, b].map((x, i) => `${i + 1}. **${x.name}.** ${x.measure} ${x.assign}`)].join('\n') },
        { text: [`**(b) ${long.title}**`, ...long.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
      ],
      guide: [...[a, b].flatMap((x) => x.guide.map((g) => step(1, `Part (a): ${g}`))), ...long.guide.map((g) => step(1, `Part (b): ${g}`))],
      watch: [
        'Keep to one order in every note: what it covers, measurement, assignment, presentation.',
        'Give the special point of each standard. Rules that all standards share earn little by themselves.',
        'Add a short example where you can. It shows that the rule is understood.',
      ],
    };
  }

  function verify(s: DeskSheet): boolean {
    const lines = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
    const used = notes.filter((x) => s.prompt.text.includes(x.name));
    const long = longer.filter((x) => s.prompt.text.includes(x.ask));
    return (
      s.checkpoints.length === 0 && lines.length === 5 && s.guide.length === 7 && used.length === 2 && long.length === 1 &&
      used.every((x) => s.answer[0]?.text.includes(x.measure) && s.answer[0].text.includes(x.assign) && x.guide.every((g) => s.guide.some((y) => y.text.endsWith(g)))) &&
      long.every((x) => s.answer[1]?.text.includes(x.title) && x.points.every((p) => s.answer[1]?.text.includes(p)))
    );
  }

  return unitsFor(topicId)(3, 'Theory: short notes on two standards', 'Two short notes and one longer point', { build, verify });
}

const NOTES: Note[] = [
  {
    name: 'CAS 3: Production and operation overheads',
    measure: 'It covers the indirect costs of making goods or running a service, with the administration of the works. They are taken at what the resources cost, less discounts, recoveries and subsidies. Finance cost, imputed cost, abnormal cost and penalties stay out.',
    assign: 'A cost that can be traced goes to its cost object. The rest is shared by cause and effect or by benefits received. Variable overheads are absorbed on actual production, and fixed ones on normal capacity. They are shown as a separate head, and under- or over-absorption appears in the reconciliation statement.',
    guide: ['CAS 3: indirect cost of production, works administration included, net of recoveries', 'CAS 3: the two principles of sharing; fixed part on normal capacity, variable part on actual production'],
  },
  {
    name: 'CAS 6: Material cost',
    measure: 'It covers the value of material received, issued and used. A receipt is valued at the price with duties, freight and insurance, less trade discount and taxes that come back. An import takes the exchange rate of the transaction date. A normal loss raises the rate of the good quantity. An abnormal loss is left out.',
    assign: 'Issues are priced by one method, such as FIFO or weighted average, year after year. Direct material goes to the product by the quantity used, and indirect material by actual use or a technical norm. Direct material is shown as bought in India, imported or made by the firm.',
    guide: ['CAS 6: value of a receipt, with normal loss in and abnormal loss out', 'CAS 6: one method for issues; direct material by quantity, indirect by use or norm'],
  },
  {
    name: 'CAS 7: Employee cost',
    measure: 'It covers all that is paid or provided for the service of employees: gross pay, bonus, contributions to funds and the full cost of benefits. What employees pay for a benefit is deducted. The cost of a voluntary retirement scheme is spread over the period that gains from it.',
    assign: 'Pay goes to a job by the time spent, if it can be traced. Overtime premium and idle time go to the job or to overheads, depending on their cause. Direct employee cost is a separate head. Indirect employee cost is shown in the overheads of the function served.',
    guide: ['CAS 7: pay and all benefits, less recoveries; retirement cost is spread', 'CAS 7: direct pay by time; overtime and idle time by cause; indirect pay in overheads'],
  },
  {
    name: 'CAS 10: Direct expenses',
    measure: 'It covers expenses, other than material and pay, that can be traced to one cost object. Examples are a royalty on output, hire of a machine for one job and a special design. A payment made only once is spread over the output or benefit expected. Finance cost and penalties are left out.',
    assign: 'The expense is charged straight to its cost object, without any sharing. An item too small to matter may be treated as an overhead. If material, direct expenses are shown as a separate head, with groups such as royalty and subcontract charges.',
    guide: ['CAS 10: traceable expenses with an example; a one-time payment is spread', 'CAS 10: charged straight to the cost object; a separate head if material'],
  },
  {
    name: 'CAS 11: Administrative overheads',
    measure: 'It covers the cost of general management of the whole entity, such as the head office, legal work and the fees of non-executive directors. Administration of the works is not here, as it is a production overhead. Marketing overheads and finance cost are not here either. Software is spread over its useful life.',
    assign: 'Shared services go to their users by actual use, and shared infrastructure by readiness to serve. The cost of general management goes by a rational basis, such as turnover. Administrative overheads are shown as a separate head, with details of the larger items.',
    guide: ['CAS 11: general management only; works administration, marketing and finance are elsewhere', 'CAS 11: services by use, infrastructure by readiness, general management by a rational basis'],
  },
];

const LONGER: Longer[] = [
  {
    ask: 'Explain the bases on which CAS 1 classifies cost, with an example of each.',
    title: 'Classification of cost under CAS 1',
    points: [
      '**By nature and by traceability.** By nature, cost is material, employee cost or expenses. By traceability it is direct, like the wood in a table, or indirect, like the lighting of the shop.',
      '**By function.** Production, administration, selling, distribution, and research and development. Wages of a machine shop are a production cost, and freight to customers is a distribution cost.',
      '**By behaviour and by process.** By behaviour, cost is fixed, variable or semi-variable, for example rent, material and a telephone bill. By process, it is a batch, process, operation, contract or joint cost, for example the cost of refining oil as a process cost.',
    ],
    guide: ['nature and traceability, with examples', 'function, with examples', 'behaviour and production process, with examples'],
  },
  {
    ask: 'State the main aim of the Cost Accounting Standards Board and three of its functions.',
    title: 'The Cost Accounting Standards Board',
    points: [
      '**Aim.** It develops sound standards that make cost figures uniform, so that managers can decide on them and regulators can rely on them.',
      '**Standards and guidance.** It issues the framework and the standards. It explains doubtful points and gives guidance on how to apply a standard.',
      '**Use of the standards.** It helps members to prepare uniform cost statements for various laws. It also persuades firms and the government to adopt the standards, and teaches why they matter.',
    ],
    guide: ['aim: uniform and reliable cost figures for managers and regulators', 'function: standards, with guidance and explanations', 'two further functions: help with uniform statements; promoting the use of the standards'],
  },
  {
    ask: 'Describe the legal provisions on cost records and cost audit in India.',
    title: 'Legal provisions on cost records and cost audit',
    points: [
      '**The Act.** Section 148 of the Companies Act, 2013 lets the Central Government direct classes of companies to keep cost records, and to have them audited.',
      '**The rules.** The Companies (Cost Records and Audit) Rules, 2014 name the industries and the size of company covered, and give the form of the records and of the report.',
      `**The audit.** The Board of the company appoints a cost accountant as cost auditor. The auditor reports to the Board within ${REPORT_DAYS} days of the close of the financial year, also on whether the standards were followed. The company files the report with the Central Government within ${FILING_DAYS} days of receiving it.`,
    ],
    guide: ['section 148 and the power of the Central Government', 'the rules of 2014: who is covered, and the form of records and report', 'cost auditor appointed by the Board; report to the Board and then to the Government'],
  },
];

export const notesOfC13 = notesUnit('C13', NOTES, LONGER);
