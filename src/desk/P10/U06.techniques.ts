/** U06.d3: theory. Short notes on two audit techniques, the reading of a trial balance or a grouping schedule, and the use of samples. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { low, point, sheet, theoryUnit, type Point } from './U01.kit';

/** Each technique: what is done, and an example with its use or limit. */
const TECHNIQUES: readonly (readonly [name: string, what: string, use: string])[] = [
  ['Routine checking', 'totals, postings, balances and amounts carried forward are gone over.', 'simple errors come to light. But a forged voucher is added up as correctly as a true one.'],
  ['Test checking', 'a few of many like items are examined, and the rest are judged by them.', 'it saves time where controls are good. It does not suit few, unusual or legally important items.'],
  ['Audit in depth', 'a few chosen transactions are followed through every stage and paper, from the first request to the payment.', 'controls and entries are tested together, for example on five purchases of a mill.'],
  ['Cut-off examination', 'the entries just before and just after the year end are compared with the papers on receipt and delivery.', 'sales, purchases and stock fall into the right year. Goods in transit and on approval need special care.'],
  ['Surprise checking', 'cash, stock or records are examined without notice.', 'the auditor sees an ordinary day, and nobody has had time to fill a gap in the cash.'],
  ['Walk-through test', 'one or a few transactions are followed through the system, from the start to the entry in the books.', 'the auditor learns whether the system works as it was described. It does not prove the amounts of the year.'],
];
interface Note { ask: string; title: string; points: readonly Point[] }
const BOOKS: readonly Note[] = [
  { ask: 'What can an auditor learn from reading a trial balance, and which errors does it not show?', title: 'Trial balance', points: [point('What it shows', 'debits and credits are equal in total. Unusual balances, such as a credit on an expense account, and sudden changes show where to look.', 'equal totals, and unusual balances that need a question'), point('What stays hidden', 'entries left out, entries in a wrong account of the same kind, and errors that cancel each other.', 'omissions, wrong accounts, errors that cancel')] },
  { ask: 'What is a grouping schedule, and what should the auditor check in it?', title: 'Grouping schedule', points: [point('Meaning', 'a schedule that brings the ledger balances under the headings of the published accounts.', 'from ledger balances to headings'), point('Checks', 'the groups follow the law, for companies Schedule III, and nobody changed them without approval.', 'the law is followed, and changes were approved')] },
];
const SAMPLES: readonly Note[] = [
  { ask: 'State two benefits of audit sampling.', title: 'Benefits', points: [point('Time and cost', 'the work takes less time, so more is left for difficult questions.', undefined, 0.5), point('A measured result', 'if chance picks the items, the risk of a wrong conclusion can be measured.', undefined, 0.5)] },
  { ask: 'Name two factors that fix the size of a sample.', title: 'Size', points: [point('Risk and controls', 'the higher the risk and the weaker the controls, the larger the sample.', undefined, 0.5), point('Tolerable error', 'the less error can be accepted, the larger the sample.', undefined, 0.5)] },
  { ask: 'Name the steps of audit sampling in order.', title: 'Steps', points: [point('Before the test', 'the sample is designed for its aim, its size is fixed, and the items are drawn.', undefined, 0.5), point('The test and its result', 'the items are tested, and the errors found are projected to the whole.', undefined, 0.5)] },
];

function build(rng: Rng): DeskSheet {
  const chosen = rng.shuffle(TECHNIQUES).slice(0, 2);
  const [book, sample] = [rng.pick(BOOKS), rng.pick(SAMPLES)];
  return sheet({
    parts: [
      { ask: `Write short notes on these two techniques: ${chosen.map((t) => low(t[0])).join('; ')}. For each, say what is done and what it is good for.`, title: 'Two techniques', points: chosen.flatMap((t) => [point(t[0], t[1], `${low(t[0])}: what is done`), point(`${t[0]}, use`, t[2], `${low(t[0])}: its use, with a limit or an example`)]) },
      { ask: book.ask, title: book.title, points: book.points },
      { ask: sample.ask, title: sample.title, points: sample.points },
    ],
    watch: [
      'A walk-through teaches the auditor the system. An audit in depth tests chosen transactions through every stage.',
      'A trial balance that agrees is not a proof that the books are right.',
      'A note without an example or a limit earns only half the marks.',
    ],
  });
}
function check(s: DeskSheet): boolean {
  const asked = /two techniques: ([^.]+)\./.exec(s.prompt.text)?.[1]?.split('; ') ?? [];
  const [first, second, third] = s.answer.map((a) => a.text);
  const book = BOOKS.find((n) => s.prompt.text.includes(n.ask));
  const sample = SAMPLES.find((n) => s.prompt.text.includes(n.ask));
  return (
    asked.length === 2 && book !== undefined && sample !== undefined &&
    asked.every((h) => TECHNIQUES.some((t) => low(t[0]) === h && (first ?? '').includes(t[1]) && (first ?? '').includes(t[2]))) &&
    book.points.every((p) => (second ?? '').includes(p.text)) && sample.points.every((p) => (third ?? '').includes(p.text))
  );
}

export const techniquesUnit = theoryUnit('U06', 3, 'Theory: techniques and samples', 'Short notes on two techniques, the trial balance or the grouping schedule, and sampling', build, check);
