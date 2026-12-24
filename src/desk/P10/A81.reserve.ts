/** A81.d5: the reserve for unexpired risk in the books: journal entries for three classes and the ledger account in columns. */
import { netOfReinsurance } from '@/engine/accounting/insuranceAccounts';
import { pickInsurer } from '@/generators/A/A81.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { count, journal } from './company.kit';
import { lakh, lines } from './A78.kit';
import { account, agrees, clean, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A81');
const CLASSES = ['Marine', 'Fire', 'Miscellaneous'] as const;
const KEPT = [1, 0.5, 0.5] as const;
const R = { direct: 'Premium on policies sold to customers', acc: 'Premium on reinsurance accepted', ced: 'Premium on reinsurance ceded', open: 'Reserve for unexpired risk on 1 April 2025' } as const;
type Three = readonly [number, number, number];
const sum = (x: readonly number[]) => x.reduce((a, b) => a + b, 0);

function build(rng: Rng): DeskSheet | null {
  const t = (a: number, b: number) => 2 * rng.int(a, b);
  const three = (f: (i: 0 | 1 | 2) => number): Three => [f(0), f(1), f(2)];
  const direct = three((i) => t([60, 180, 80][i] as number, [160, 420, 240][i] as number));
  const acc = three(() => t(8, 40));
  const ced = three(() => t(10, 50));
  const net = three((i) => netOfReinsurance({ direct: direct[i], accepted: acc[i], ceded: ced[i] }));
  const close = three((i) => net[i] * KEPT[i]);
  // One class needs a smaller reserve than last year, the other two a larger one.
  const falls = rng.int(0, 2);
  const open = three((i) => close[i] - (i === falls ? -1 : 1) * rng.int(4, 30));
  const change = three((i) => close[i] - open[i]);
  const [all, charged] = [sum(close), sum(change)];
  if (!clean(...close, ...open, charged) || open.some((x) => x < 20) || charged < 2 || acc.some((x, i) => x === ced[i])) return null;
  const name = pickInsurer(rng);
  const row = (x: Three) => [...x] as [number, number, number];
  const when = (sign: 1 | -1) => row(three((i) => Math.max(0, sign * change[i]))).map((x) => x || null);
  return {
    prompt: {
      text: `${name} keeps a reserve for unexpired risk of 100% of the net premium for marine business, and of 50% for fire and miscellaneous business. The table gives the figures of the year ended 31 March 2026 in ₹ lakh.\n\nPass the journal entries for the change in the reserve on 31 March 2026, and prepare Reserve for Unexpired Risk Account with a column for each class.`,
      tables: [lines('Premium and opening reserve', [[R.direct, ...direct], [R.acc, ...acc], [R.ced, ...ced], [R.open, ...open]], [...CLASSES])],
    },
    conventions: ['Only the difference between the closing and the opening reserve is entered. No additional reserve is kept. Figures in the journal are in ₹ lakh.'],
    checkpoints: [
      count('marine', 'Reserve needed for marine business, in ₹ lakh', close[0], 'The whole net premium is kept back.'),
      count('fire', 'Reserve needed for fire business, in ₹ lakh', close[1], 'Net premium first, then the percentage.'),
      count('misc', 'Reserve needed for miscellaneous business, in ₹ lakh', close[2], 'Accepted comes in, ceded goes out.'),
      count('all', 'Reserve on 31 March 2026 for the three classes together, in ₹ lakh', all, 'It stands under provisions in the Balance Sheet.', (o) => (o.marine ?? 0) + (o.fire ?? 0) + (o.misc ?? 0)),
      count('charged', 'Net charge to the three Revenue Accounts together, in ₹ lakh', charged, 'Two reserves rise, and one falls.', (o) => (o.all ?? 0) - sum(open)),
    ],
    answer: [
      {
        text: '**Working**',
        tables: [
          lines('Reserve needed on 31 March 2026 (₹ lakh)', [
            [R.direct, ...direct, sum(direct)], ['Add: reinsurance accepted', ...acc, sum(acc)], ['Less: reinsurance ceded', -ced[0], -ced[1], -ced[2], -sum(ced)], ['**Net premium**', ...net, sum(net)],
            ['Percentage kept', '100%', '50%', '50%', null], ['**Reserve needed**', ...close, all], ['Less: reserve on 1 April 2025', -open[0], -open[1], -open[2], -sum(open)], ['**Increase, or (decrease)**', ...change, charged],
          ], [...CLASSES, 'Total']),
        ],
      },
      {
        text: '**Journal**',
        tables: [
          journal(
            `Journal of ${name} (₹ lakh)`,
            CLASSES.map((c, i) => {
              const [d, from, to] = [change[i as 0], open[i as 0], close[i as 0]];
              const [rev, res] = [`${c} Revenue`, 'Reserve for Unexpired Risk'];
              return d > 0
                ? { on: '31 March 2026', dr: [[rev, d]] as const, cr: [[res, d]] as const, being: `reserve raised from ${num(from)} to ${num(to)}` }
                : { on: '31 March 2026', dr: [[res, -d]] as const, cr: [[rev, -d]] as const, being: `reserve lowered from ${num(from)} to ${num(to)}, the rest set free` };
            }),
          ),
        ],
      },
      {
        text: '**Ledger**',
        tables: [
          account('Reserve for Unexpired Risk Account (₹ lakh)', [...CLASSES], [['To Revenue Account', ...when(-1)], ['To Balance c/d', ...close]], [['By Balance b/d', ...open], ['By Revenue Account', ...when(1)]]),
        ],
      },
    ],
    guide: [
      step(1, 'Net premium of each class after reinsurance'),
      step(0.5, `Marine reserve of ${lakh(close[0])}, at 100%`),
      step(0.5, `Fire reserve of ${lakh(close[1])}, at 50%`),
      step(0.5, `Miscellaneous reserve of ${lakh(close[2])}, at 50%`),
      step(1, 'Two entries that charge the increase to the Revenue Accounts'),
      step(1, `Entry that sets free ${lakh(-change[falls as 0])} of the ${CLASSES[falls]!.toLowerCase()} reserve`),
      step(0.5, 'A narration with each entry'),
      step(0.5, 'Opening balances on the credit side of the account'),
      step(1, 'Transfers on the right side for each class'),
      step(0.5, 'Closing balances, with both sides equal in each column'),
    ],
    watch: ['The percentage is worked on net premium, after reinsurance.', 'A reserve that falls is a debit in the reserve account and a gain in the Revenue Account.', 'Another method transfers the whole opening reserve to the Revenue Account and then enters the whole closing reserve. The effect is the same.'],
  };
}

export const reserveUnit = unitOf(5, 'Reserve for unexpired risk in the books', 'Journal entries for three classes and the reserve account in columns', {
  build,
  verify(s) {
    const cells = (l: string) => (s.prompt.tables?.[0]?.rows.find((r) => r[0] === l) ?? []).slice(1).map((x) => Number(x.replace(/,/g, '')));
    const [d, a, c, o] = [cells(R.direct), cells(R.acc), cells(R.ced), cells(R.open)] as [number[], number[], number[], number[]];
    const need = d.map((x, i) => (x + a[i]! - c[i]!) / (i === 0 ? 1 : 2));
    return agrees(s, { marine: need[0]!, fire: need[1]!, misc: need[2]!, all: sum(need), charged: sum(need) - sum(o) });
  },
});
