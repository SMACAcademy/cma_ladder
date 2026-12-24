/** F28.d1: a project's income and then its sale price run through senior, mezzanine and equity layers. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, pickCompany, rupeeCheck, statement, whole } from './F16.kit';
import { agrees, figure, inr, step, unitsFor } from './kit';

const unitOf = unitsFor('F28');
const L = 100_000;
const KINDS = ['a hotel', 'a cold store', 'an office block', 'a hospital building', 'a warehouse park', 'a toll bridge'] as const;
const pc = (x: number) => `${Number(toDecimals(x, 2))}%`;

/** Hands out a sum of money layer by layer: senior, mezzanine, equity. */
function queue(money: number, senior: number, mezz: number): [number, number, number] {
  const s = Math.min(money, senior);
  const m = Math.min(money - s, mezz);
  return [s, m, money - s - m];
}

function build(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const kind = rng.pick(KINDS);
  const total = rng.step(500, 2000, 100) * L;
  const [ps, pm] = rng.pick([[50, 20], [50, 25], [55, 20], [55, 25], [60, 15], [60, 20]] as const);
  const pe = 100 - ps - pm;
  const [senior, mezz, equity] = [(total * ps) / 100, (total * pm) / 100, (total * pe) / 100];
  const [rs, rm, earned] = [rng.int(8, 10), rng.int(13, 16), rng.int(12, 15)];
  const income = (total * earned) / 100;
  const [is, im] = [(senior * rs) / 100, (mezz * rm) / 100];
  const left = income - is - im;
  // One fall that equity bears alone, and one that reaches the mezzanine loan.
  const small = rng.pick([5, 10, 15]);
  const large = pe + rng.pick([5, 10, 15]);
  if (small >= pe || large >= pe + pm || left <= 0 || !whole(is, im, left)) return null;
  const [v1, v2] = [(total * (100 - small)) / 100, (total * (100 - large)) / 100];
  const [a, b] = [queue(v1, senior, mezz), queue(v2, senior, mezz)];
  const rate = (100 * left) / equity;
  const lost = mezz - b[1];

  return {
    prompt: {
      text: `${firm} has built ${kind}. The table shows the funds, which cover the whole cost. The project brings in ${inr(income)} a year after all running costs.\n\n(a) How is the income of a year shared, and what return does equity get?\n(b) Show what each layer gets back if the project is sold (i) for ${inr(v1)}, and (ii) for ${inr(v2)}.\n(c) By what part can the value fall before the mezzanine lender begins to lose, and before the senior lender does?\n(d) In three or four sentences, explain why the mezzanine lender asks for a higher rate, and what else such a lender may ask for.`,
      tables: [
        {
          head: ['Layer', 'Amount', 'Return agreed'],
          rows: [
            ['Senior loan', inr(senior), `${rs}% interest`],
            ['Mezzanine loan', inr(mezz), `${rm}% interest`],
            ['Equity', inr(equity), 'What is left'],
          ],
        },
      ],
    },
    conventions: ['Each layer is paid in full before the next one gets anything.', 'Leave out taxes, unpaid interest and the costs of a sale.', 'Give percentages to two decimal places.'],
    checkpoints: [
      rupeeCheck('interest', 'Interest on both loans', is + im, 'Take each loan at its own rate.'),
      rupeeCheck('left', 'Income left for equity', left, 'Both lenders are paid first.', (own) => income - (own.interest ?? 0)),
      rupeeCheck('first', 'Paid to equity in sale (i)', a[2], 'What is left after both loans have been repaid?'),
      rupeeCheck('mezz', 'Paid to the mezzanine lender in sale (ii)', b[1], 'The senior loan is repaid in full first.'),
      rupeeCheck('lost', 'Loss of the mezzanine lender in sale (ii)', lost, 'Compare the loan with what comes back.', (own) => mezz - (own.mezz ?? 0)),
    ],
    answer: [
      {
        text: '**(a) Income of a year**',
        tables: [
          statement('Income shared by layer (₹)', ['Working', 'Amount'], [
            ['Income after running costs', '', income],
            ['Less: senior interest', `${rs}% of ${inr(senior)}`, is],
            ['Less: mezzanine interest', `${rm}% of ${inr(mezz)}`, im],
            ['Total interest', '', is + im],
            ['**Left for equity**', '', left],
          ]),
        ],
      },
      { text: `Return on equity: ${inr(left)} ÷ ${inr(equity)} = **${pc(rate)}**. The whole project earns ${earned}% on its cost.` },
      {
        text: '**(b) Money from a sale, layer by layer**',
        tables: [
          statement('Paid to each layer (₹)', ['Put in', 'Sale (i)', 'Sale (ii)'], [
            ['Senior loan', senior, a[0], b[0]],
            ['Mezzanine loan', mezz, a[1], b[1]],
            ['Equity', equity, a[2], b[2]],
            ['**Total**', total, v1, v2],
          ]),
        ],
      },
      { text: `In sale (i) the value has fallen by ${small}%, and equity bears the whole loss of ${inr(total - v1)}. In sale (ii) it has fallen by ${large}%. Equity loses all of its ${inr(equity)}, and the mezzanine lender loses ${inr(lost)}, or ${pc((100 * lost) / mezz)} of the loan. The senior lender loses nothing.` },
      { text: `**(c) How far the value can fall**\n- Before the mezzanine lender loses: ${inr(equity)} ÷ ${inr(total)} = **${pe}%**.\n- Before the senior lender loses: (${inr(equity)} + ${inr(mezz)}) ÷ ${inr(total)} = **${pe + pm}%**.` },
      { text: `**(d) Why the mezzanine loan costs more**\nThis lender is paid only after the senior lender, and often has no security, or a second charge only. Its cushion is ${pe}% of the value, against ${pe + pm}% for the senior lender. A larger risk calls for a higher rate. The lender may also ask for a right to take shares, so that it has a part in the gains if the project does well, and for covenants, such as a limit on further senior loans.` },
    ],
    guide: [
      step(1, `Interest of ${inr(is)} and ${inr(im)} on the two loans`),
      step(1, `${inr(left)} left for equity, a return of ${pc(rate)}`),
      step(1, `Sale (i): lenders paid in full, equity gets ${inr(a[2])}`),
      step(1, `Sale (ii): senior lender paid in full, mezzanine lender gets ${inr(b[1])}, equity nothing`),
      step(1, `Loss of the mezzanine lender of ${inr(lost)}`),
      step(1, `Falls of ${pe}% and ${pe + pm}% in value`),
      step(1, 'Higher risk behind the senior loan explained, with one further demand'),
    ],
    watch: [
      'Do not share a loss in proportion. It climbs from equity to the mezzanine loan, and then to the senior loan.',
      'The cushion of the senior lender is equity **and** the mezzanine loan.',
      'Measure the fall on the value of the whole project.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [senior, mezz, equity] = [figure(s, 'Senior loan', 1), figure(s, 'Mezzanine loan', 1), figure(s, 'Equity', 1)];
  const rates = (s.prompt.tables?.[0]?.rows ?? []).slice(0, 2).map((r) => Number.parseFloat(r[2] ?? ''));
  const interest = (senior * (rates[0] ?? 0) + mezz * (rates[1] ?? 0)) / 100;
  const [income, v1, v2] = [grab(s, /brings in ₹ ([\d,]+)/), grab(s, /\(i\) for ₹ ([\d,]+)/), grab(s, /\(ii\) for ₹ ([\d,]+)/)];
  // Worked from the loss upwards, where the answer works from the money downwards.
  const total = senior + mezz + equity;
  const lost = total - v2 - equity;
  return agrees(s, { interest, left: income - interest, first: equity - (total - v1), mezz: mezz - lost, lost });
}

export const layersUnit = unitOf(1, 'Income and losses through the layers', 'A project’s income and two sale prices, shared among senior, mezzanine and equity', { build, verify });
