/** A72.d2: shares taken firm by three underwriters of a whole issue, with the credit given in both ways and compared. */
import type { Rng } from '@/generators/rng';
import { underwrite } from '@/engine/accounting/underwriting';
import type { DeskSheet } from '../types';
import { BY_GROSS, grab, jointTable, perUnderwriter, pickCompany, pickJoint, shares, whole } from './A72.kit';
import { agrees, num, step, unitsFor } from './kit';

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

function build(rng: Rng): DeskSheet | null {
  const j = pickJoint(rng, { firm: true });
  const own = underwrite(j.us, { received: j.received, firmCredit: 'own' });
  const all = underwrite(j.us, { received: j.received, firmCredit: 'all' });
  if (![...own, ...all].every((l) => whole(l.before, l.unmarked))) return null;
  // The underwriter for whom the choice matters most.
  const gap = own.map((l, i) => all[i]!.total - l.total);
  const x = gap.reduce((best, d, i) => (Math.abs(d) > Math.abs(gap[best]!) ? i : best), 0);
  if (Math.abs(gap[x]!) < 200) return null;
  const u = j.us[x]!;
  const name = j.names[x]!;
  const firm = sum(j.us.map((v) => v.firm));
  const marked = sum(j.us.map((v) => v.marked));
  const left = j.issue - j.received;
  const who = pickCompany(rng);
  const more = gap.filter((d) => d > 0).length;
  const table = (caption: string, lines: typeof own, shared: string, mine: boolean) =>
    perUnderwriter(caption, j.names, [
      ['Shares underwritten', lines.map((l) => l.gross)],
      ['Less: Marked applications', j.us.map((v) => -v.marked)],
      ...(mine ? [['Less: Own firm shares', j.us.map((v) => -v.firm)] as [string, number[]]] : []),
      [shared, lines.map((l) => -l.unmarked)],
      ['Liability under the contract', lines.map((l) => l.contract)],
      ['Add: Shares taken firm', lines.map((l) => l.firm)],
      ['**To be taken up in all**', lines.map((l) => l.total)],
    ]);
  return {
    prompt: {
      text: `${who} offered ${num(j.issue)} shares. Three firms underwrote the whole issue, and each also took some shares firm. The figures are given below. Applications came for ${num(j.received)} shares in all, with the shares taken firm. The agreement does not say who has the credit for these.\n\nPrepare statements of the shares that each underwriter must take up, if the shares taken firm are (i) credited to the firm that takes them, like marked applications, and (ii) credited to all three, like unmarked applications. Explain the difference for ${name}.`,
      tables: [jointTable(j)],
    },
    conventions: [BY_GROSS],
    checkpoints: [
      shares('one', '(i) Applications credited to all three', j.pool, 'All applications, less marked ones and less the shares taken firm.'),
      shares('first', `(i) Shares taken up by ${name} in all`, own[x]!.total, 'Three credits are deducted. Its firm shares are then added.', (o) => u.gross - u.marked - ((o.one ?? 0) * u.gross) / j.issue),
      shares('two', '(ii) Applications credited to all three', j.pool + firm, 'The firm shares now join the unmarked applications.', (o) => (o.one ?? 0) + firm),
      shares('second', `(ii) Shares taken up by ${name} in all`, all[x]!.total, 'Two credits are deducted, one of them larger than before. Then add the firm shares.', (o) => u.gross - u.marked - ((o.two ?? 0) * u.gross) / j.issue + u.firm),
      shares('total', 'Taken up by the three together, in either case', left + firm, 'What the public and the firm promises have left, with the firm shares.'),
    ],
    answer: [
      { text: `**(i) Credit to the firm that takes the shares**\nUnmarked applications: ${num(j.received)} − ${num(marked)} − ${num(firm)} = ${num(j.pool)}.`, tables: [table('Shares to be taken up: firm shares treated as marked', own, 'Less: Share of unmarked applications', true)] },
      { text: `**(ii) Credit to all three**\nUnmarked applications with the firm shares: ${num(j.received)} − ${num(marked)} = ${num(j.pool + firm)}.`, tables: [table('Shares to be taken up: firm shares treated as unmarked', all, 'Less: Share of unmarked applications and firm shares', false)] },
      {
        text: [
          '**Comparison**',
          `The total is ${num(left + firm)} in both cases: ${num(left)} shares for which nobody applied, and ${num(firm)} taken firm.`,
          `In (i), ${name} alone has the credit for its ${num(u.firm)} firm shares. In (ii) it has ${num(u.gross)} ÷ ${num(j.issue)} of the credit for all ${num(firm)}, which is ${num((firm * u.gross) / j.issue)}. So it takes up ${num(Math.abs(gap[x]!))} shares ${gap[x]! > 0 ? 'more' : 'fewer'} in (ii).`,
          `The way chosen should be stated in the answer, as the agreement is silent. In (ii), ${more === 1 ? 'one firm takes' : 'two firms take'} more shares than in (i).`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Case (i): unmarked applications of ${num(j.pool)}, after marked ones and firm shares are deducted`),
      step(1, 'Case (i): each firm has credit for its marked applications, its own firm shares and its share of the rest'),
      step(1, `Case (i): firm shares added at the end, giving ${num(own[x]!.total)} for ${name}`),
      step(1, `Case (ii): firm shares joined with the unmarked applications, ${num(j.pool + firm)} in all`),
      step(1, `Case (ii): firm shares added at the end, giving ${num(all[x]!.total)} for ${name}`),
      step(1, `Same total of ${num(left + firm)} in both cases`),
      step(1, `Reason for the difference of ${num(Math.abs(gap[x]!))} shares: only the credit moves, not the shares`),
    ],
    watch: [
      'The credit for firm shares may be shared. The shares themselves never are.',
      `The ${num(j.received)} applications already contain the firm shares. Do not add these to the total.`,
      'State the way you have chosen when an agreement is silent.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => ({ name: r[0], x: r.slice(1).map((v) => Number(v.replace(/,/g, ''))) as [number, number, number] }));
  const [issue, received] = [grab(s, /offered ([\d,]+)/), grab(s, /came for ([\d,]+)/)];
  const who = rows.find((r) => s.prompt.text.endsWith(`difference for ${r.name}.`));
  if (!who) return false;
  const [g, m, f] = who.x;
  const col = (k: 1 | 2) => sum(rows.map((r) => r.x[k]));
  const two = received - col(1);
  const one = two - col(2);
  return agrees(s, { one, first: g - m - (one * g) / issue, two, second: g - m - (two * g) / issue + f, total: issue - received + col(2) });
}

export const firmUnit = unitsFor('A72')(2, 'Shares taken firm, credited in two ways', 'Two statements of liability and a comparison', { build, verify });
