/** D04.d1: a list of vouchers with a double entry, an extra nought, a wrong month and a missing amount, cleaned step by step. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { numbered } from './D01.kit';
import { grab, plainCheck, rupeeCheck } from './finance.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const FIRMS = ['Mandakini Couriers', 'Jaladhi Exports', 'Kumudam Printers', 'Vetri Constructions', 'Ambika Caterers'] as const;
const KINDS = ['conveyance', 'printing', 'repairs', 'refreshments'] as const;
const FAULTS = {
  twice: ['Duplicate entry', 'Uniqueness check on the voucher number: a number that has been used is refused'],
  nought: ['Outlier through a slip of typing', 'Range check on the amount: anything above the usual limit is stopped until it is confirmed'],
  month: ['Irrelevant entry', 'Range check on the date: only dates in June are accepted'],
  gap: ['Missing value', 'A field that must be filled before the entry can be saved'],
} as const;

function build(rng: Rng): DeskSheet | null {
  const [firm, kind] = [rng.pick(FIRMS), rng.pick(KINDS)];
  const no = rng.step(110, 890, 10);
  const amounts = Array.from({ length: 9 }, () => rng.step(400, 960, 20));
  if (new Set(amounts).size < 9) return null;
  const days = Array.from({ length: 9 }, (_, i) => 2 + i * 3);
  const rows = amounts.map((a, i) => ({ v: `V${no + i + 1}`, day: days[i] as number, month: 'June', a, typed: a as number | null }));
  const [d, z, m, g] = rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 4) as [number, number, number, number];
  const [dr, zr, mr, gr] = [rows[d], rows[z], rows[m], rows[g]] as [(typeof rows)[0], (typeof rows)[0], (typeof rows)[0], (typeof rows)[0]];
  zr.typed = zr.a * 10;
  mr.month = 'May';
  gr.typed = null;
  const shown = [...rows.slice(0, d + 1), dr, ...rows.slice(d + 1)];
  const typed = shown.reduce((s, r) => s + (r.typed ?? 0), 0);
  const known = rows.filter((r) => r !== mr && r !== gr);
  const total = known.reduce((s, r) => s + r.a, 0);
  const average = total / known.length;
  if (!clean(average) || average % 10 !== 0) return null;
  const month = total + average;
  const cost = (r: { a: number }) => inr(r.a);
  return {
    prompt: {
      text: `The list below shows the vouchers for ${kind} of ${firm} for June, as they were typed. A look at the papers brings out these facts:\n(i) ${dr.v} was typed twice.\n(ii) ${zr.v} is for ${cost(zr)}.\n(iii) ${mr.v} belongs to May and has already been counted there.\n(iv) The paper of ${gr.v} is lost. The voucher is genuine, but its amount is not known.\n\n(a) What is the total as typed, if the blank is read as nothing?\n(b) Clean the list. Find the total of the June vouchers whose amounts are known, and their average.\n(c) Estimate the expense of June by putting this average in place of the missing amount.\n(d) Name the kind of each of the four faults, and a check at entry that could have stopped it.`,
      tables: [{ caption: `Vouchers for ${kind}, as typed`, head: ['Voucher', 'Date', 'Amount'], rows: shown.map((r) => [r.v, `${r.day} ${r.month}`, r.typed === null ? 'Blank' : inr(r.typed)]) }],
    },
    conventions: ['Amounts of other vouchers are correct as typed. The estimate for the missing amount is the average of the vouchers found in (b).'],
    checkpoints: [
      rupeeCheck('typed', 'Total as typed', typed, 'Add every line of the list as it stands.'),
      plainCheck('number', 'Number of June vouchers with a known amount', known.length, 'Leave out the second entry, the voucher of May and the blank.'),
      rupeeCheck('total', 'Total of these vouchers', total, 'Use the corrected amount of the voucher with the extra nought.'),
      rupeeCheck('average', 'Average of these vouchers', average, 'Total divided by the number of vouchers with a known amount.', (x) => (x.total ?? 0) / (x.number || 1)),
      rupeeCheck('june', 'Estimated expense of June', month, 'Total of the known vouchers and one average.', (x) => (x.total ?? 0) + (x.average ?? 0)),
    ],
    answer: [
      { text: `**(a) Total as typed:** ${inr(typed)}` },
      {
        text: '**(b) Cleaning the list**',
        tables: [{ caption: 'From the typed total to the clean one', head: ['Particulars', '₹'], rows: [
          ['Total as typed', num(typed)], [`Less: Second entry of ${dr.v}`, num(dr.a)], [`Less: Extra nought in ${zr.v}: ${num(zr.a * 10)} − ${num(zr.a)}`, num(zr.a * 9)], [`Less: ${mr.v}, which belongs to May`, num(mr.a)], ['**Total of known June vouchers**', `**${num(total)}**`],
        ] }],
      },
      { text: `The list has ${shown.length} lines. Without the second entry, the voucher of May and the blank, ${known.length} vouchers remain.\nAverage: ${inr(total)} ÷ ${known.length} = ${inr(average)}` },
      { text: `**(c) Estimate for June:** ${inr(total)} + ${inr(average)} = ${inr(month)}. The report should say that ${gr.v} is an estimate.` },
      {
        text: '**(d) Faults and checks**',
        tables: [{ caption: 'What went wrong, and what could have stopped it', head: ['Voucher', 'Fault', 'Check at entry'], rows: [[dr.v, ...FAULTS.twice], [zr.v, ...FAULTS.nought], [mr.v, ...FAULTS.month], [gr.v, ...FAULTS.gap]] }],
      },
    ],
    guide: [
      step(0.5, `Total as typed: ${inr(typed)}`),
      step(0.5, `One of the two entries of ${dr.v} removed, and the other kept`),
      step(0.5, `${zr.v} corrected to ${cost(zr)}`),
      step(0.5, `${mr.v} left out`),
      step(1, `Total of ${inr(total)} for ${known.length} vouchers`),
      step(1, `Average of ${inr(average)}`),
      step(1, `Estimate of ${inr(month)} for June, marked as an estimate`),
      ...(['twice', 'nought', 'month', 'gap'] as const).map((f) => step(0.5, `Part (d): ${FAULTS[f][0].toLowerCase()} named, with a fitting check`)),
    ],
    watch: ['Take out only the second entry. The voucher itself is real.', 'A blank is not a voucher for nothing. It counts neither in the total nor in the number when the average is worked out.', 'A range check needs a sensible limit. If the limit is too low, true vouchers are stopped as well.'],
  };
}

function verify(s: DeskSheet): boolean {
  const list = (s.prompt.tables?.[0]?.rows ?? []).map((r) => ({ v: r[0] as string, may: /May/.test(r[1] ?? ''), a: r[2] === 'Blank' ? null : Number((r[2] ?? '').replace(/[^\d]/g, '')) }));
  const right = /\(ii\) (V\d+) is for/.exec(s.prompt.text)?.[1];
  const fixed = grab(s, /is for ₹ ([\d,]+)/);
  const books = new Map<string, number>();
  for (const r of list) if (!r.may && r.a !== null) books.set(r.v, r.v === right ? fixed : r.a);
  const total = [...books.values()].reduce((a, b) => a + b, 0);
  const average = total / books.size;
  const faults = s.answer.at(-1)?.tables?.[0]?.rows ?? [];
  return faults.length === 4 && new Set(faults.map((f) => f[0])).size === 4 && numbered(faults.map((f) => f[1] as string)).includes('Duplicate') && agrees(s, { typed: list.reduce((a, r) => a + (r.a ?? 0), 0), number: books.size, total, average, june: total + average });
}

export const vouchersUnit = unitsFor('D04')(1, 'A list of vouchers, cleaned', 'Total as typed, total and average after cleaning, an estimate for a gap, and checks at entry', { build, verify });
