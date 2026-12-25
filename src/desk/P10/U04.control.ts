/** U04.d3: theory. Internal check, control and audit side by side; tools for judging controls; and a cashier who hides a theft. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { low, point, sheet, theoryUnit, type Point } from './U01.kit';

const ROWS: readonly (readonly [point: string, check: string, control: string, audit: string])[] = [
  ['Meaning', 'Daily work is divided so that one person’s work is seen by another', 'The whole system of policies and checks', 'A review of how the system works'],
  ['Time', 'While the transaction is handled', 'All the time', 'After the work is done, through the year'],
  ['Staff', 'The usual staff', 'Everybody, led by the management', 'Separate people who do no daily work'],
  ['Main use', 'Errors and theft are stopped as they arise', 'Orderly work, safe assets and reliable accounts', 'Weak points are found and better ways suggested'],
  ['Relation', 'A part of internal control', 'Contains the other two', 'The part that looks at all other parts'],
];
interface Note { ask: string; title: string; points: readonly Point[] }
const NOTES: readonly Note[] = [
  { ask: 'Distinguish a check list from an internal control questionnaire.', title: 'Check list and questionnaire', points: [point('Check list', 'a list of instructions or points for the audit staff, who tick what they have looked at.', 'check list: instructions to the audit staff'), point('Questionnaire', 'a list of questions to the staff of the client, answered with yes or no. A “no” points to a gap in control.', 'questionnaire: questions to the client')] },
  { ask: 'State one merit and one drawback of a flow chart as a record of internal control.', title: 'Flow chart', points: [point('Merit', 'the whole path of the papers can be seen at one glance, and so can a step that is missing.'), point('Drawback', 'it takes time and skill to draw, and small weaknesses in the practice do not show in it.')] },
  { ask: 'Distinguish a preventive control from a detective control, with an example of each.', title: 'Two kinds of control', points: [point('Preventive', 'it stops an error or a theft before it happens. Example: a payment needs a second signature.', 'preventive, with an example'), point('Detective', 'it brings an error or a theft to light afterwards. Example: the cash book is compared with the bank statement.', 'detective, with an example')] },
];
interface Theft { text: string; key: RegExp; head: string; how: string; remedy: string }
const NAMES = ['Omkar', 'Nafisa', 'Joseph', 'Lata'] as const;
const CLIENTS = ['Tapi Traders', 'Himgiri Stores', 'Bhima Agencies'] as const;
const THEFTS: readonly Theft[] = [
  { text: 'keeps a payment of ₹ 8,000 from a customer. The payment of the next customer is entered for the first one, and so on', key: /next customer is entered/, head: 'Teeming and lading (lapping)', how: 'each theft is covered with the money of the next customer, so every account is wrong for a few days only.', remedy: 'one person lists and banks the receipts, another keeps the customers’ accounts, and statements go straight to the customers.' },
  { text: 'keeps a payment of ₹ 8,000 from a customer and writes the debt off as bad', key: /writes the debt off/, head: 'False write-off', how: 'the account of the customer is closed, so no reminder is sent and nobody complains.', remedy: 'a debt may be written off only with the approval of a person who handles neither cash nor the accounts of customers.' },
  { text: 'receives ₹ 8,000 from a customer, enters ₹ 7,200 as cash and ₹ 800 as a discount that was never given', key: /discount that was never given/, head: 'False discount', how: 'the account of the customer is cleared in full, so the customer has no reason to complain.', remedy: 'discounts need the approval of the sales head, and the copies of receipts are compared with the cash book by another person.' },
];

function build(rng: Rng): DeskSheet {
  const rows = rng.shuffle(ROWS).slice(0, 3);
  const note = rng.pick(NOTES);
  const t = rng.pick(THEFTS);
  return sheet({
    story: `At ${rng.pick(CLIENTS)}, ${rng.pick(NAMES)}, the cashier, opens the post, writes the cash book and keeps the accounts of the customers.`,
    parts: [
      { ask: `Distinguish internal check, internal control and internal audit on these three points: ${rows.map((r) => low(r[0])).join(', ')}.`, title: 'Three ideas', points: rows.map((r) => point(r[0], `${r[1]} | ${r[2]} | ${r[3]}`, `“${low(r[0])}” for all three`)), table: { caption: 'Internal check, control and audit', head: ['Point', 'Internal check', 'Internal control', 'Internal audit'] } },
      { ask: note.ask, title: note.title, points: note.points },
      { ask: `The cashier ${t.text}. Name and explain this way of hiding a theft, and suggest a remedy.`, title: 'The theft', points: [point(t.head, t.how, `${low(t.head)}, and why it stays hidden`), point('Remedy', t.remedy, 'a remedy that divides the duties')] },
    ],
    watch: [
      'Internal control is the widest of the three. The other two are parts of it.',
      'A remedy says **who else** should do the work. More care by the same person is no remedy.',
      'A check list tells the audit staff what to do. A questionnaire asks the client.',
    ],
  });
}
function check(s: DeskSheet): boolean {
  const asked = /these three points: ([^.]+)\./.exec(s.prompt.text)?.[1]?.split(', ') ?? [];
  const rows = s.answer[0]?.tables?.[0]?.rows ?? [];
  const note = NOTES.find((n) => s.prompt.text.includes(n.ask));
  const t = THEFTS.filter((x) => x.key.test(s.prompt.text));
  return rows.length === 3 && rows.every((r, i) => low(r[0] as string) === asked[i] && ROWS.some((x) => x.join('|') === r.join('|'))) && note !== undefined && note.points.every((p) => (s.answer[1]?.text ?? '').includes(p.text)) && t.length === 1 && (s.answer[2]?.text ?? '').includes(`**${(t[0] as Theft).head}**`);
}

export const controlUnit = theoryUnit('U04', 3, 'Theory: check, control and audit', 'Three ideas side by side, a tool or a kind of control, and a cashier who hides a theft', build, check);
