/** U06.d1 and U06.d2: theory. Sampling with its risks and one projection; and analytical procedures on two figures of a small business. */
import type { Rng } from '@/generators/rng';
import { rupees } from '@/generators/C/costing.shared';
import type { DeskSheet } from '../types';
import { point, sheet, theoryUnit, type Point } from './U01.kit';

// ---------------------------------------------------------------- d1

const METHODS: readonly { name: string; text: string; use: string }[] = [
  { name: 'Simple random sampling', text: 'chance alone picks each item, for instance by random numbers', use: 'It suits many items that are much alike' },
  { name: 'Stratified sampling', text: 'the items are put into groups of like items, and each group is sampled', use: 'It suits a list with some large and many small items' },
  { name: 'Systematic sampling', text: 'after a random start, items are taken at a fixed interval, such as every 50th', use: 'It suits numbered lists without a pattern' },
  { name: 'Monetary unit sampling', text: 'each rupee has the same chance, so large items are chosen more often', use: 'It suits balances that may be overstated' },
  { name: 'Multi-stage sampling', text: 'places are drawn first, and items within these places afterwards', use: 'It suits stock that lies in many shops' },
];
const RISKS: readonly Point[] = [
  point('Sampling risk', 'the sample may lead to another conclusion than a test of all items. A larger and better chosen sample lowers it.', 'sampling risk, and how it is lowered'),
  point('Non-sampling risk', 'the conclusion may be wrong for other reasons, such as an overlooked error or an unsuitable test. Training, care and review lower it, and a larger sample does not.', 'non-sampling risk, and how it is lowered'),
];
const THINGS = ['trade receivables', 'spare parts', 'finished goods', 'purchases of the year'] as const;
const FIRMS = ['Alaka Metals Ltd.', 'Vaigai Yarns Ltd.', 'Mandovi Tiles Ltd.', 'Barak Plywood Ltd.'] as const;

interface Draw { total: number; sample: number; found: number; limit: number }
const draw = (rng: Rng): Draw => {
  const ratio = rng.pick([4, 5, 8, 10]);
  const sample = 100_000 * rng.int(9, 30);
  const found = 1000 * rng.int(8, 40);
  const over = rng.bool();
  const limit = Math.max(20_000, Math.round((ratio * found * (over ? 0.6 : 1.7)) / 10_000) * 10_000);
  return { total: ratio * sample, sample, found, limit };
};

function buildSampling(rng: Rng): DeskSheet {
  let d = draw(rng);
  while (d.limit <= d.found || Math.abs(d.limit - (d.found * d.total) / d.sample) < 10_000) d = draw(rng);
  const methods = rng.shuffle(METHODS).slice(0, 2);
  const projected = (d.found * d.total) / d.sample;
  const over = projected > d.limit;
  return sheet({
    story: `The auditor of ${rng.pick(FIRMS)} tests ${rng.pick(THINGS)} with a book value of ${rupees(d.total)}. A sample worth ${rupees(d.sample)}, chosen to stand for the whole, is overstated by ${rupees(d.found)}. For this balance a misstatement of up to ${rupees(d.limit)} can be tolerated.`,
    parts: [
      { ask: `Explain ${methods.map((m) => m.name.toLowerCase()).join(' and ')}, and say where each of them is useful.`, title: 'Two methods', points: methods.map((m) => point(m.name, `${m.text}. ${m.use}.`, `${m.name.toLowerCase()}: how it works, and its use`)) },
      { ask: 'Distinguish sampling risk from non-sampling risk. How can each be lowered?', title: 'Two risks', points: RISKS },
      {
        ask: 'Work out the projected misstatement, in the ratio of value, and state what the auditor should do.',
        title: 'The result of the sample',
        points: [
          point('Projection', `${rupees(d.found)} × ${rupees(d.total)} ÷ ${rupees(d.sample)} = ${rupees(d.found)} × ${d.total / d.sample} = ${rupees(projected)}.`, `projected misstatement ${rupees(projected)}`),
          point('Comparison', `${rupees(projected)} is ${over ? 'above' : 'below'} the ${rupees(d.limit)} that can be tolerated.`, `compared with ${rupees(d.limit)}`),
          point('What follows', over ? 'the balance cannot be accepted as it stands. The auditor asks the management to look into it and correct it, and tests more items or uses other procedures.' : 'the balance can be accepted. The misstatement found is still listed, and its correction is asked for.', over ? 'more work and a correction' : 'accept, but list the misstatement found'),
        ],
      },
    ],
    watch: [
      'Do not compare the misstatement of the sample itself with the limit. Project it first.',
      'A larger sample does not cure an unsuitable test.',
      'Say what the auditor will **do**. A bare figure is only half an answer.',
    ],
  });
}
const money = (t: string) => [...t.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] as string).replace(/,/g, '')));
function checkSampling(s: DeskSheet): boolean {
  const [total = NaN, sample = NaN, found = NaN, limit = NaN] = money(s.prompt.text);
  const projected = (found * total) / sample;
  const said = s.answer[2]?.text ?? '';
  return said.includes(`= ${rupees(projected)}.`) && said.includes(projected > limit ? 'cannot be accepted' : 'can be accepted');
}

// ---------------------------------------------------------------- d2

interface Test { ask: string; name: string; expected: number; sum: string }
const TESTS: readonly ((rng: Rng) => Test)[] = [
  (r) => { const [rooms, fee, empty] = [10 * r.int(4, 12), r.pick([4000, 5000, 6000, 7500]), r.pick([5, 8, 10])]; const m = r.pick([2, 3]); const e = rooms * fee * 12 - empty * fee * m; return { name: 'rent', ask: `**Rent received**: ${rooms} rooms at ${rupees(fee)} a month. ${empty} rooms stood empty for ${m} months.`, expected: e, sum: `${rooms} × ${rupees(fee)} × 12 − ${empty} × ${rupees(fee)} × ${m} = ${rupees(rooms * fee * 12)} − ${rupees(empty * fee * m)}` }; },
  (r) => { const [loan, more, rate] = [100_000 * r.int(40, 90), 100_000 * r.int(6, 20), r.pick([8, 9, 12])]; const m = r.pick([3, 4, 8, 9]); const date = { 3: '1 January', 4: '1 December', 8: '1 August', 9: '1 July' }[m as 3]; const e = (loan * rate) / 100 + (more * rate * m) / 1200; return { name: 'interest', ask: `**Interest paid**: a loan of ${rupees(loan)} all through the year, and another ${rupees(more)} from ${date}, both at ${rate}% a year.`, expected: e, sum: `${rupees(loan)} × ${rate}% + ${rupees(more)} × ${rate}% × ${m} ÷ 12 = ${rupees((loan * rate) / 100)} + ${rupees((more * rate * m) / 1200)}` }; },
  (r) => { const [km, use, price] = [10_000 * r.int(20, 60), r.pick([4, 5, 8]), r.pick([90, 92, 95])]; const e = (km / use) * price; return { name: 'diesel', ask: `**Cost of diesel**: the buses drove ${km.toLocaleString('en-IN')} km. A bus runs ${use} km on a litre, and diesel cost ${rupees(price)} a litre.`, expected: e, sum: `${km.toLocaleString('en-IN')} ÷ ${use} × ${rupees(price)}` }; },
  (r) => { const [n, up, pay] = [10 * r.int(6, 20), r.pick([10, 20, 30]), r.pick([15_000, 18_000, 20_000])]; const m = r.pick([3, 4, 8, 9]); const date = { 3: '1 January', 4: '1 December', 8: '1 August', 9: '1 July' }[m as 3]; const e = pay * (n * 12 + up * m); return { name: 'wages', ask: `**Wages**: ${n} workers from 1 April and ${up} more from ${date}, each paid ${rupees(pay)} a month.`, expected: e, sum: `${n} × ${rupees(pay)} × 12 + ${up} × ${rupees(pay)} × ${m} = ${rupees(n * pay * 12)} + ${rupees(up * pay * m)}` }; },
];
const NAMES: Record<string, string> = { rent: 'Rent received', interest: 'Interest paid', diesel: 'Cost of diesel', wages: 'Wages' };
/** What may lie behind a gap, by the item and its direction. */
const CAUSE: Record<string, readonly [less: string, more: string]> = {
  rent: ['rent may have been received and not entered', 'advance rent of the next year may have been included'],
  interest: ['interest due but not yet paid may be missing', 'a repayment of the loan may have been entered as interest'],
  diesel: ['bills of the last weeks may be missing', 'diesel may have been stolen, or bills entered twice'],
  wages: ['wages due for the last month may be missing', 'names of people who do not work there may be on the pay sheet'],
};

const PLACES: readonly Point[] = [
  point('In planning', 'they show where figures have changed in an unexpected way, and so where the risks may lie.'),
  point('As a test', 'they give evidence on an amount, by themselves or together with tests of details.'),
  point('At the end', 'they show whether the accounts as a whole make sense, before the opinion is given.'),
];

function buildAnalysis(rng: Rng): DeskSheet {
  const tests = rng.shuffle(TESTS).slice(0, 2).map((t) => t(rng));
  const limit = rng.pick([50_000, 75_000]);
  const farFirst = rng.bool();
  const books = tests.map((t, i) => {
    const far = (i === 0) === farFirst;
    const gap = far ? limit * rng.pick([2, 3]) : rng.pick([10_000, 20_000, 30_000, 40_000]);
    return t.expected + (rng.bool() ? gap : -gap);
  });
  const far = farFirst ? 0 : 1;
  const [t, b] = [tests[far] as Test, books[far] as number];
  const less = b < t.expected;
  return sheet({
    story: `The auditor of a business tests two amounts by analytical procedures. A gap of up to ${rupees(limit)} is accepted without further questions.\n- ${tests.map((x) => x.ask).join('\n- ')}`,
    tables: [{ caption: 'Amounts in the ledger for the year', head: ['Item', 'Ledger'], rows: tests.map((x, i) => [NAMES[x.name] as string, rupees(books[i] as number)]) }],
    parts: [
      {
        ask: 'Work out the expected amount for each item, and the gap to the ledger.',
        title: 'Expected amounts and gaps',
        points: tests.flatMap((x, i) => [
          point(`${NAMES[x.name]}, expected`, `${x.sum} = ${rupees(x.expected)}.`, `${NAMES[x.name]}: expected ${rupees(x.expected)}`),
          point(`${NAMES[x.name]}, gap`, `the ledger shows ${rupees(Math.abs((books[i] as number) - x.expected))} ${(books[i] as number) < x.expected ? 'less' : 'more'} than expected.`, `${NAMES[x.name]}: gap ${rupees(Math.abs((books[i] as number) - x.expected))}`, 0.5),
        ]),
      },
      {
        ask: 'Which item has to be followed up, and what may lie behind the gap?',
        title: 'Follow-up',
        points: [
          point('Item', `${NAMES[t.name]}. Its gap is above ${rupees(limit)}, and the other one is within the limit.`, `${NAMES[t.name]} has to be followed up`),
          point('Possible reason', `${(CAUSE[t.name] as readonly [string, string])[less ? 0 : 1]}. The auditor asks the management and then looks for evidence that supports the answer.`, 'a reason that fits the direction of the gap, and evidence for it'),
        ],
      },
      { ask: 'Name two stages of an audit at which analytical procedures are used, and say what for.', title: 'Stages', points: rng.shuffle(PLACES).slice(0, 2).map((p) => ({ ...p, marks: 1 as const })) },
    ],
    watch: [
      'Count the months with care: from 1 January to 31 March there are three.',
      'A gap is a question and not yet a proof of fraud.',
      'The reason has to fit the direction: too little in the ledger, or too much.',
    ],
  });
}
/** Works out each expected amount again from the printed facts. */
export function expectedFrom(text: string, item: string): number {
  const line = text.split('\n').find((l) => l.startsWith(`- **${item}**`)) ?? '';
  const n = [...line.replace(/₹ /g, '').matchAll(/\d[\d,]*/g)].map((m) => Number(m[0].replace(/,/g, '')));
  const months = { January: 3, December: 4, August: 8, July: 9 }[/1 (January|December|August|July)/.exec(line)?.[1] ?? ''] ?? NaN;
  const at = (i: number) => n[i] ?? NaN;
  if (item === 'Rent received') return at(1) * (at(0) * 12 - at(2) * at(3));
  if (item === 'Interest paid') return ((at(0) + (at(1) * months) / 12) * at(3)) / 100;
  if (item === 'Cost of diesel') return (at(0) / at(1)) * at(2);
  return (n.at(-1) ?? NaN) * (at(0) * 12 + at(2) * months);
}
function checkAnalysis(s: DeskSheet): boolean {
  const limit = money(s.prompt.text)[0] ?? NaN;
  const [first, second] = [s.answer[0]?.text ?? '', s.answer[1]?.text ?? ''];
  return (s.prompt.tables?.[0]?.rows ?? []).every((r) => {
    const item = r[0] as string;
    const e = expectedFrom(s.prompt.text, item);
    const gap = Math.abs((money(r[1] as string)[0] ?? NaN) - e);
    return first.includes(`= ${rupees(e)}.`) && first.includes(`the ledger shows ${rupees(gap)} `) && second.includes(`**Item**: ${item}.`) === gap > limit;
  });
}

export const samplingUnit = theoryUnit('U06', 1, 'Theory: sampling, its risks and its result', 'Two methods, two risks, and a misstatement projected to the whole', buildSampling, checkSampling);
export const analysisUnit = theoryUnit('U06', 2, 'Theory: expected figures against the ledger', 'Two amounts worked out from facts, the gap that needs a question, and the stages of use', buildAnalysis, checkAnalysis);
