/** R08.d1: a whole question. Two borrowers with a bank between them: the saving, both fixed rates, the first payments, and a margin that may rise. */
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { Checkpoint, DeskSheet } from '../types';
import { BANKS, CRORE, FIRMS, bps, crores, daysOf, firm, overRef } from './R08.kit';
import { amount, grab, near, patient, plainCheck } from './V01.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const IN_POINTS = ', in basis points (1.25% is 125)';

function build(rng: Rng): DeskSheet | null {
  const [a, b] = rng.shuffle([...FIRMS]) as [string, string];
  const bank = rng.pick(BANKS);
  const sum = rng.int(4, 16) * 5 * CRORE;
  const fa = rng.int(160, 180) * 5;
  const ma = rng.int(2, 9) * 5;
  const gm = rng.int(6, 14) * 5;
  const keep = rng.pick([10, 20, 30]);
  const half = rng.int(4, 9) * 5;
  const gf = gm + keep + 2 * half;
  const [fb, mb] = [fa + gf, ma + gm];
  const save = gf - gm;
  const x = fa - ma + half;
  const y = x + keep;
  const ref = y + rng.pick([-1, -1, 1]) * rng.int(8, 26) * 5 - (rng.bool() ? keep : 0);
  const days = rng.pick([181, 182, 183, 184]);
  const [first, years] = [rng.int(1, 3), 5];
  const rise = rng.int(4, 26) * 5;
  const late = years - first;
  const net = years * half - late * rise;
  if (Math.abs(ref - x) < 20 || Math.abs(ref - y) < 20 || Math.abs(net) < 25) return null;
  const pay = (bp: number) => daysOf(sum, bp, days);
  const [netB, netA] = [pay(y - ref), pay(x - ref)];
  if (![netA, netB].every(firm)) return null;
  const year = (sum * save) / 10_000;
  const five = (sum * net) / 10_000;
  const good = net > 0;
  const fromYear = (own: Record<string, number>) => ((own.year ?? 0) / sum) * 10_000;
  const checkpoints: Checkpoint[] = [
    amount('year', 'Saving of both companies in a year, before the bank takes its part', year, 'How much larger is one gap than the other?'),
    plainCheck('toA', `Fixed rate that the bank pays to ${a}${IN_POINTS}`, x, `Start from what the loan should cost ${a} in the end.`, (own) => fa - ma + (fromYear(own) - keep) / 2, 1),
    plainCheck('fromB', `Fixed rate that ${b} pays to the bank${IN_POINTS}`, y, 'The two fixed rates differ by what the bank keeps.', (own) => (own.toA ?? 0) + keep, 1),
    amount('netB', `First payment between ${b} and the bank`, near(Math.abs(netB)), 'Only the difference of the two rates counts, for the days of the period.', (own) => Math.abs(pay((own.fromB ?? 0) - ref)), 0.002),
    amount('netA', `First payment between ${a} and the bank`, near(Math.abs(netA)), 'The same way, with the other fixed rate.', (own) => Math.abs(pay((own.toA ?? 0) - ref)), 0.002),
    amount('five', `${good ? 'Saving' : 'Extra cost'} of ${b} over the five years, if the margin rises`, Math.abs(five), `Take the years before and after the new margin apart.`, (own) => Math.abs((sum * ((years * (fromYear(own) - keep)) / 2 - late * rise)) / 10_000)),
  ];
  const flow = (net1: number, payer: string, other: string) => (net1 > 0 ? `${payer} pays` : `${other} pays`);
  return {
    prompt: {
      text: `${a} and ${b} each need ${crores(sum)} for five years. ${a} wants a floating rate, ${b} a fixed rate. The table shows their offers. ${bank} is ready to stand between them with two swaps. In both, the floating side is just the reference rate. The bank keeps ${bps(keep)} a year in all, and the two companies share the rest of the saving equally.\n\n(a) In which market should each company borrow? How many rupees do both save in a year, before the bank takes its part?\n(b) Find the fixed rate that the bank pays to ${a}, and the one that ${b} pays to the bank. Show what each loan costs in the end.\n(c) For the first period of ${days} days, the reference rate was set at ${bps(ref)}. Which payments are due between ${b} and the bank, and between ${a} and the bank? What stays with the bank?\n(d) The loan of ${b} has to be renewed after ${first} year${first > 1 ? 's' : ''}. ${b} expects that its margin over the reference rate will then be ${bps(rise)} higher for the rest of the five years. Should it still choose loan and swap, or the fixed rate loan of ${bps(fb)}? Compare the cost over five years.\n(e) Name two risks that the bank bears.`,
      tables: [{ head: ['Borrower', 'Fixed rate', 'Floating rate'], rows: [[a, bps(fa), overRef(ma)], [b, bps(fb), overRef(mb)]] }],
    },
    conventions: [
      'Rates are for a year. In (a) and (d), reckon a full year of interest for each year, and leave out the time value of money.',
      'In (c), interest is simple, for the exact number of days in a year of 365 days. Only the net sum of each swap is paid. Round to the nearest rupee.',
      'The fixed rate loan would keep its rate for all five years.',
    ],
    checkpoints,
    answer: [
      {
        text: `**(a) Who borrows where**\nGap in the fixed market: ${bps(fb)} − ${bps(fa)} = ${bps(gf)}. Gap in the floating market: ${bps(mb)} − ${bps(ma)} = ${bps(gm)}.\n${a} is cheaper in both, but its lead is larger in the fixed market. So **${a} borrows fixed and ${b} floating**.\nSaving: ${bps(gf)} − ${bps(gm)} = ${bps(save)} a year. ${crores(sum)} × ${bps(save)} = **${inr(year)}**.`,
      },
      {
        text: `**(b) The two swaps**\nFor each company: (${bps(save)} − ${bps(keep)}) ÷ 2 = ${bps(half)}.\n${a} should end at ${overRef(ma)} − ${bps(half)} = ${overRef(ma - half)}. It pays ${bps(fa)} to its lender and the reference rate to the bank. So the bank pays ${bps(fa)} ${ma - half < 0 ? '+' : '−'} ${bps(Math.abs(ma - half))} = ${bps(x)}, or **${num(x)}** basis points.\n${b} should end at ${bps(fb)} − ${bps(half)} = ${bps(fb - half)}. Its lender gets ${bps(mb)} above the reference rate. So it pays the bank ${bps(fb - half)} − ${bps(mb)} = ${bps(y)}, or **${num(y)}** basis points.`,
        tables: [{
          caption: 'Cost of each loan in the end',
          head: ['Item', a, b],
          rows: [
            ['To its own lender', bps(fa), overRef(mb)],
            ['To the bank', 'reference rate', bps(y)],
            ['From the bank', bps(x), 'reference rate'],
            ['**Cost**', `**${overRef(ma - half)}**`, `**${bps(fb - half)}**`],
          ],
        }],
      },
      {
        text: [
          '**(c) First payments**',
          `${b} and the bank: ${crores(sum)} × (${bps(Math.max(y, ref))} − ${bps(Math.min(y, ref))}) × ${days} ÷ 365 = **${inr(near(Math.abs(netB)))}**. ${flow(netB, b, 'The bank')}, as the ${netB > 0 ? 'fixed' : 'reference'} rate is higher.`,
          `${a} and the bank: ${crores(sum)} × (${bps(Math.max(x, ref))} − ${bps(Math.min(x, ref))}) × ${days} ÷ 365 = **${inr(near(Math.abs(netA)))}**. ${flow(netA, 'The bank', a)}.`,
          `The bank keeps ${crores(sum)} × ${bps(keep)} × ${days} ÷ 365 = ${inr(near(pay(keep)))}, whatever the reference rate is.`,
        ].join('\n'),
      },
      {
        text: [
          `**(d) Choice of ${b}**`,
          `Up to the renewal, loan and swap cost ${bps(half)} a year less than the fixed rate loan. After it, ${bps(half)} is still saved, but the margin is ${bps(rise)} higher. So they cost ${rise > half ? `${bps(rise - half)} a year **more**` : `${bps(half - rise)} a year less`}.`,
          `Over five years: ${first} × ${bps(half)} ${rise > half ? '−' : '+'} ${late} × ${bps(Math.abs(half - rise))} = ${bps(Math.abs(net))} of ${crores(sum)}, ${good ? 'a saving' : 'an extra cost'} of **${inr(Math.abs(five))}**.`,
          good
            ? `**${b} should choose loan and swap.** Even with the higher margin, they are cheaper over the five years. It should still ask its lender for a margin that is fixed for five years.`
            : `**${b} should choose the fixed rate loan.** The saving of the first ${first > 1 ? 'years' : 'year'} is lost again after the renewal. Loan and swap would pay only with a margin that is fixed for five years.`,
          'The swap fixes the reference rate, but not the margin of the lender. This is why part of the “saving” is often just the price of a risk.',
        ].join('\n'),
      },
      {
        text: '**(e) Risks of the bank**\n- **A company may fail.** The other swap goes on, and the bank has to replace the lost one at the rates of that day.\n- **The two swaps may stop fitting,** if one of them is ended early, or if payments arrive on different days. Then the bank is open to moves of the rates.',
      },
    ],
    guide: [
      step(1, `Gaps of ${bps(gf)} and ${bps(gm)}, and the right market for each company`),
      step(0.5, `Saving of ${inr(year)} a year`),
      step(1, `Bank pays ${bps(x)} to ${a}, reckoned from the cost in the end`),
      step(1, `${b} pays ${bps(y)} to the bank, with the margin of its lender taken off`),
      step(1, `Payment of ${inr(near(Math.abs(netB)))} between ${b} and the bank, with the payer named`),
      step(0.5, `Payment of ${inr(near(Math.abs(netA)))} between ${a} and the bank, with the payer named`),
      step(1, `Comparison over five years: ${good ? 'saving' : 'extra cost'} of ${inr(Math.abs(five))}, and clear advice`),
      step(1, 'Two risks of the bank, each with its reason'),
    ],
    watch: [
      `Reckon the saving of ${b} from its own fixed rate, and that of ${a} from its own floating rate.`,
      'A swap brings the bare reference rate. The margin of the lender still has to be paid.',
      'Say who pays. A sum without a direction is half an answer.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const bp = (t: string | undefined) => Math.round(100 * Number(/(\d+\.\d+)%/.exec(t ?? '')?.[1]));
  const [fa, fb, ma, mb] = [bp(rows[0]?.[1]), bp(rows[1]?.[1]), bp(rows[0]?.[2]), bp(rows[1]?.[2])] as const;
  const at = (re: RegExp) => Math.round(100 * grab(s, re));
  const [keep, ref, rise] = [at(/keeps ([\d.]+)% a year/), at(/was set at ([\d.]+)%/), at(/then be ([\d.]+)% higher/)];
  const sum = grab(s, /need ₹ (\d+) crore/) * CRORE;
  const days = grab(s, /period of (\d+) days/);
  const first = grab(s, /renewed after (\d) year/);
  // What both want, less what they take in the other market.
  const save = ma + fb - (fa + mb);
  const share = (save - keep) / 2;
  const [toA, fromB] = [fa - (ma - share), fb - share - mb];
  const cheap = first * share + (5 - first) * (share - rise);
  return fromB - toA === keep && (s.answer[3]?.text ?? '').includes(cheap > 0 ? 'should choose loan and swap' : 'should choose the fixed rate loan')
    && agrees(s, { year: (sum * save) / 10_000, toA, fromB, netB: near(Math.abs((sum * (fromB - ref) * days) / 3_650_000)), netA: near(Math.abs((sum * (toA - ref) * days) / 3_650_000)), five: Math.abs((sum * cheap) / 10_000) });
}

export const wholeUnit = wholeQuestion(unitsFor('R08')(1, 'Two loans and a bank between them', 'Relative cost, the two fixed rates with a bank in the middle, the first payments, and a choice between loan with swap and a fixed rate loan', { build: patient(build, 400), verify }));
