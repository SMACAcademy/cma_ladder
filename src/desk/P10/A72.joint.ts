/** A72.d1: three underwriters of a whole issue, one of them with an excess: liability, commission, journal and settlement. */
import type { Rng } from '@/generators/rng';
import { underwrite, underwritingCommission } from '@/engine/accounting/underwriting';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { BY_GROSS, EXCESS, grab, journal, jointTable, money, perUnderwriter, pickCompany, pickJoint, shares, whole } from './A72.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

function build(rng: Rng): DeskSheet | null {
  const j = pickJoint(rng, { over: true });
  const lines = underwrite(j.us, { received: j.received });
  const star = lines.findIndex((l) => l.before < 0);
  const [a, b] = [0, 1, 2].filter((i) => i !== star) as [number, number];
  const [face, premium] = rng.pick([[10, 5], [10, 10], [10, 15], [100, 25]] as const);
  const price = face + premium;
  const r = rng.pick([2, 3, 4]);
  const fees = lines.map((l) => underwritingCommission(l.gross, price, r));
  if (lines.filter((l) => l.before < 0).length !== 1 || !whole(...lines.map((l) => l.unmarked), lines[a]!.contract, lines[b]!.contract)) return null;
  const due = lines.map((l) => l.contract * price);
  const net = lines.map((_, i) => due[i]! - fees[i]!);
  if (net[a]! <= 0 || net[b]! <= 0 || lines[a]!.contract === lines[b]!.contract) return null;
  const excess = -lines[star]!.before;
  const base = lines[a]!.gross + lines[b]!.gross;
  const names = j.names;
  const who = pickCompany(rng);
  const taken = lines[a]!.contract + lines[b]!.contract;
  const liability = (i: number) => (own: Readonly<Record<string, number>>) => {
    const u = j.us[i]!;
    return u.gross - u.marked - ((own.pool ?? 0) * u.gross) / j.issue - ((own.excess ?? 0) * u.gross) / base;
  };
  return {
    prompt: {
      text: `${who} offered ${num(j.issue)} equity shares of ${inr(face)} each at a premium of ${inr(premium)}, payable in full on application. The whole issue was underwritten as shown, for a commission of ${r}% of the issue price. Applications came for ${num(j.received)} shares in all.\n\n(i) Prepare a statement of the shares that each underwriter must take up. (ii) Find what each underwriter pays or receives. (iii) Give the journal entries of ${who} for the shares taken up by the underwriters, their commission and the settlement.`,
      tables: [jointTable(j)],
    },
    conventions: [BY_GROSS, EXCESS, 'The commission is set off against the price of the shares, and balances are settled by cheque.'],
    checkpoints: [
      shares('pool', 'Unmarked applications', j.pool, 'All applications less those with a stamp.'),
      shares('excess', `Excess of ${names[star]}, passed to the others`, excess, 'Its marked applications and its share of unmarked ones, less the shares it underwrote.', (own) => j.us[star]!.marked + ((own.pool ?? 0) * j.us[star]!.gross) / j.issue - j.us[star]!.gross),
      shares('a', `Shares taken up by ${names[a]}`, lines[a]!.contract, 'Two credits of its own, and then its part of the excess.', liability(a)),
      shares('b', `Shares taken up by ${names[b]}`, lines[b]!.contract, 'The two together must take up exactly what the public left.', liability(b)),
      money('fees', 'Commission of the three together', sum(fees), 'It is due on every share underwritten, at the issue price.'),
      money('net', 'Cheques received from the underwriters', net[a]! + net[b]!, 'Price of the shares they take up, less their own commission.', (own) => ((own.a ?? 0) + (own.b ?? 0)) * price - fees[a]! - fees[b]!),
    ],
    answer: [
      {
        text: '**(i) Shares to be taken up**',
        tables: [
          perUnderwriter('Statement of liability (number of shares)', names, [
            ['Shares underwritten', lines.map((l) => l.gross)],
            ['Less: Marked applications', lines.map((l) => -l.own)],
            ['Less: Share of unmarked applications', lines.map((l) => -l.unmarked)],
            ['Balance', lines.map((l) => l.before)],
            [`Excess of ${names[star]} passed on`, lines.map((l) => l.contract - l.before)],
            ['**To be taken up**', lines.map((l) => l.contract)],
          ]),
        ],
      },
      {
        text: `Unmarked applications: ${num(j.received)} − ${num(j.received - j.pool)} = ${num(j.pool)}, shared in the ratio ${j.us.map((u) => num(u.gross)).join(' : ')}. The excess of ${num(excess)} is shared ${num(lines[a]!.gross)} : ${num(lines[b]!.gross)}.\nCheck: ${num(j.issue)} − ${num(j.received)} = ${num(taken)} shares left by the public.`,
      },
      {
        text: '**(ii) Settlement**',
        tables: [
          perUnderwriter('Due from the underwriters, or (to them), in ₹', names, [
            [`Shares taken up, at ${inr(price)}`, due],
            [`Less: Commission of ${r}% on ${inr(price)} for each share underwritten`, fees.map((x) => -x)],
            ['**Balance**', net],
          ]),
        ],
      },
      {
        text: '**(iii) Entries**',
        tables: [
          journal(`Journal of ${who}`, [
            { dr: [[names[a]!, due[a]!], [names[b]!, due[b]!]], cr: [['Equity Share Capital', taken * face], ['Securities Premium', taken * premium]], being: `${num(taken)} shares allotted to the underwriters` },
            { dr: [['Underwriting Commission', sum(fees)]], cr: names.map((n, i) => [n, fees[i]!] as const), being: `commission of ${r}% on the issue price of the shares underwritten` },
            { dr: [['Bank', net[a]! + net[b]!]], cr: [[names[a]!, net[a]!], [names[b]!, net[b]!]], being: 'balances received from two underwriters' },
            { dr: [[names[star]!, fees[star]!]], cr: [['Bank', fees[star]!]], being: `commission paid to ${names[star]}, which had no shares to take up` },
          ]),
        ],
      },
    ],
    guide: [
      step(1, `Unmarked applications of ${num(j.pool)} found and shared by the shares underwritten`),
      step(1, `Excess of ${num(excess)} found for ${names[star]} and brought to nil`),
      step(1, `Excess passed on, so that ${num(lines[a]!.contract)} and ${num(lines[b]!.contract)} shares are taken up`),
      step(0.5, 'Total checked against the shares left by the public'),
      step(1, `Commission on all shares underwritten at the issue price, ${inr(sum(fees))} in all`),
      step(1, 'Allotment entry with share capital and securities premium apart'),
      step(0.5, 'Commission entry with a credit to each underwriter'),
      step(1, 'Settlement entries: money in from two underwriters, money out to the third'),
    ],
    watch: [
      `${names[star]} takes up nothing, but it has earned its commission.`,
      'The excess is shared only by those who still have shares to take up.',
      'Underwriters pay the premium too.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((x) => Number(x.replace(/,/g, ''))));
  const g = rows.map((r) => r[0] as number);
  const m = rows.map((r) => r[1] as number);
  const [issue, received, face, premium, rate] = [/offered ([\d,]+)/, /came for ([\d,]+)/, /shares of ₹ ([\d,]+)/, /premium of ₹ ([\d,]+)/, /commission of (\d+)%/].map((re) => grab(s, re)) as [number, number, number, number, number];
  const pool = received - sum(m);
  const left = g.map((x, i) => x - m[i]! - (pool * x) / issue);
  const star = left.findIndex((x) => x < 0);
  const others = [0, 1, 2].filter((i) => i !== star);
  const take = others.map((i) => left[i]! + (left[star]! * g[i]!) / (issue - g[star]!));
  const fee = (x: number) => (x * (face + premium) * rate) / 100;
  return (
    sum(g) === issue && Math.abs(sum(take) - (issue - received)) < 1e-6 &&
    agrees(s, { pool, excess: -left[star]!, a: take[0]!, b: take[1]!, fees: fee(issue), net: (issue - received) * (face + premium) - fee(issue - g[star]!) })
  );
}

export const jointUnit = wholeQuestion(unitsFor('A72')(1, 'Joint underwriters, one with an excess', 'A statement of liability, the settlement and the journal', { build, verify }));
