/** A74.d3: the ageing schedule of trade receivables, with disputed and doubtful sums, and the figure for the Balance Sheet. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { money, pickCompany, statement, working } from './company.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const COLUMNS = ['Not due', 'Less than 6 months', '6 months to 1 year', '1 to 2 years', '2 to 3 years', 'More than 3 years'];
/** The 10th of the month that lies `back` months before March 2027. */
const dueOn = (back: number) => {
  const m = 2027 * 12 + 2 - back;
  return `10 ${MONTHS[m % 12]} ${Math.floor(m / 12)}`;
};
const column = (back: number) => (back < 0 ? 0 : back < 6 ? 1 : back < 12 ? 2 : back < 24 ? 3 : back < 36 ? 4 : 5);
const KIND = ['Undisputed, considered good', 'Undisputed, considered doubtful', 'Disputed, considered good', 'Disputed, considered doubtful'];

function build(rng: Rng): DeskSheet | null {
  const amount = () => rng.step(60_000, 4_00_000, 10_000);
  const plan: [back: number, kind: number][] = [[rng.int(-2, -1), 0], [rng.int(0, 2), 0], [rng.int(3, 5), 0], [rng.int(6, 8), 0], [rng.int(9, 11), 2], [rng.int(13, 22), 0], [rng.int(25, 34), 1], [rng.int(38, 46), 3]];
  const credit = rng.pick([2, 3]);
  const bills = rng.shuffle(plan).map(([back, kind], i) => ({ name: `Customer ${'ABCDEFGH'[i]}`, back, kind, x: amount() }));
  const sum = (keep: (b: (typeof bills)[number]) => boolean) => bills.filter(keep).reduce((s, b) => s + b.x, 0);
  const grid = KIND.map((_, k) => COLUMNS.map((__, c) => sum((b) => b.kind === k && column(b.back) === c)));
  const down = COLUMNS.map((_, c) => sum((b) => column(b.back) === c));
  const all = sum(() => true);
  const overdue = all - (down[0] as number);
  const doubtful = sum((b) => b.kind % 2 === 1);
  if (!clean(all, overdue, doubtful) || new Set([...down, doubtful]).size < 7) return null;
  const who = pickCompany(rng);
  const remark = ['No dispute. Good', 'No dispute. Doubtful', 'Quality disputed. The company expects to recover it', 'Quality disputed. Doubtful'];
  const [lt6, m6] = [down[1] as number, down[2] as number];
  return {
    prompt: {
      text: `${who} allows ${credit} months’ credit from the date of the bill. These bills are unpaid on 31 March 2027. Prepare the ageing schedule of trade receivables for the notes to the Balance Sheet, and find the amount of trade receivables on its face. Every sum considered doubtful is to be provided for in full.`,
      tables: [{ head: ['Customer', 'Date of the bill', 'Amount ₹', 'Remarks'], rows: bills.map((b) => [b.name, dueOn(b.back + credit), num(b.x), remark[b.kind] as string]) }],
    },
    conventions: ['All the sums are current. None is owed by a director or a related party.'],
    checkpoints: [
      money('lt6', 'Overdue for less than 6 months', lt6, 'Add the credit period to the date of each bill first.'),
      money('m6', 'Overdue for 6 months to 1 year', m6, 'Count from the due date to 31 March 2027. A disputed bill counts as well.'),
      money('overdue', 'Total overdue', overdue, 'All columns but the one for sums not yet due.', (o) => (o.lt6 ?? 0) + (o.m6 ?? 0) + (down[3] as number) + (down[4] as number) + (down[5] as number)),
      money('doubtful', 'Provision for doubtful sums', doubtful, 'Disputed and undisputed sums that are considered doubtful.'),
      money('net', 'Trade receivables on the face', all - doubtful, 'All bills less the provision.', (o) => (o.overdue ?? 0) + (down[0] as number) - (o.doubtful ?? 0)),
    ],
    answer: [
      {
        text: `**1. Due dates**\nEach bill falls due ${credit} months after its date.`,
        tables: [working('Age of each bill on 31 March 2027', ['Customer', 'Due on', 'Column', '₹'], bills.map((b) => [b.name, dueOn(b.back), COLUMNS[column(b.back)] as string, b.x]))],
      },
      {
        text: '**2. The schedule**',
        tables: [
          working('Trade receivables: ageing from the due date of payment (₹)', ['Particulars', ...COLUMNS, 'Total'], [
            ...KIND.map((k, i) => [k, ...(grid[i] as number[]).map((x) => (x === 0 ? '–' : x)), (grid[i] as number[]).reduce((a, x) => a + x, 0)] as [string, ...(number | string)[]]),
            ['**Total**', ...down, all],
          ]),
        ],
      },
      {
        text: '**3. For the Balance Sheet**',
        tables: [
          statement('Trade receivables', [['Total due', all], [`Of this, overdue: ${num(overdue)}`, null], ['Less: Provision for doubtful sums', -doubtful], ['**On the face, under current assets**', all - doubtful]]),
        ],
      },
    ],
    guide: [
      step(1, 'Due dates found from the dates of the bills'),
      step(1, `${inr(lt6)} in the column for less than 6 months`),
      step(1, `${inr(m6)} in the column for 6 months to 1 year, with the disputed bill in it`),
      step(1, 'The older bills in the columns for 1 to 2, 2 to 3, and more than 3 years'),
      step(0.5, 'The sum that is not yet due in a column of its own'),
      step(1, 'Separate lines for undisputed and disputed sums, each good or doubtful'),
      step(0.5, `Total due of ${inr(all)}, equal down and across`),
      step(1, `Provision of ${inr(doubtful)}, leaving ${inr(all - doubtful)} on the face`),
    ],
    watch: [
      'Age is counted from the due date. The date of the bill is used only where no due date was agreed.',
      'A dispute changes the line and not the column.',
      'Keep a disputed sum that is considered good apart from the doubtful ones. It needs no provision.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const credit = Number(/allows (\d) months/.exec(s.prompt.text)?.[1]);
  const end = Date.UTC(2027, 2, 31);
  const due = (text: string, extra: number) => {
    const d = new Date(`${text} UTC`);
    d.setUTCMonth(d.getUTCMonth() + credit + extra);
    return d.getTime();
  };
  const bills = (s.prompt.tables?.[0]?.rows ?? []).map((r) => ({ on: r[1] ?? '', x: Number((r[2] ?? '').replace(/,/g, '')), bad: /Doubtful$/.test(r[3] ?? '') }));
  const sum = (keep: (b: (typeof bills)[number]) => boolean) => bills.filter(keep).reduce((a, b) => a + b.x, 0);
  const past = (b: (typeof bills)[number], months: number) => due(b.on, months) <= end;
  const doubtful = sum((b) => b.bad);
  return bills.length === 8 && agrees(s, { lt6: sum((b) => past(b, 0) && !past(b, 6)), m6: sum((b) => past(b, 6) && !past(b, 12)), overdue: sum((b) => past(b, 0)), doubtful, net: sum(() => true) - doubtful });
}

export const ageingUnit = unitsFor('A74')(3, 'Ageing of trade receivables', 'The schedule for the notes, and the figure on the face', { build, verify });
