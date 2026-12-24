import { describe } from 'vitest';
import { pack } from '@/content/A/A72.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A72';
import { cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

/** The printed table: name, underwritten, marked, firm. */
const table = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ name: r[0] ?? '', gross: n(r[1]), marked: n(r[2]), firm: r[3] ? n(r[3]) : 0 }));
const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const nameIn = (q: McqQuestion) => /(?:must|credited to) ([A-Z]\w+ (?:Capital|Securities|Finance))/.exec(q.prompt.text)?.[1];
const received = (q: McqQuestion) => cap(q, /arrive for ([\d,]+)/);

/** Walks the applications one lot at a time: credit goes where the notes send it, and an excess moves on until nobody is below zero. */
function liability(q: McqQuestion): number {
  const rows = table(q);
  const notes = q.conventions.join(' ');
  const own = notes.includes('like marked applications');
  const left = rows.map((r) => r.gross - r.marked - (own ? r.firm : 0));
  let pool = received(q) - total(rows.map((r) => r.marked + (own ? r.firm : 0)));
  const byLeft = notes.includes('less marked applications');
  const weight = byLeft ? [...left] : rows.map((r) => r.gross);
  let open = rows.map((_, i) => i);
  while (Math.abs(pool) > 1e-6) {
    const w = total(open.map((i) => weight[i]!));
    for (const i of open) left[i]! -= (pool * weight[i]!) / w;
    pool = 0;
    for (const i of open.filter((k) => left[k]! < 0)) { pool -= left[i]!; left[i] = 0; }
    open = open.filter((i) => left[i]! > 0);
  }
  return left[rows.findIndex((r) => r.name === nameIn(q))]!;
}
const partly = (q: McqQuestion, re: RegExp) => {
  const issue = cap(q, re);
  const inAll = cap(q, /(?:arrive|applies) for ([\d,]+)/);
  const own = (issue * pc(q)[0]!) / 100 - cap(q, /of which ([\d,]+)/);
  return Math.min(own, issue - inAll);
};

describe('A72 underwriting: templates', () => {
  templateSuite(templates, {
    atLeast: 23,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A72.commission-of-the-underwriter': (q) => cap(q, /issues ([\d,]+)/) * (pc(q)[0]! / 100) * (pc(q)[1]! / 100) * (rs(q)[0]! + rs(q)[1]!),
      'A72.highest-commission-allowed': (q) => {
        const max = q.prompt.text.includes('commission of up to') && / debentures to| debentures of/.test(q.prompt.text) ? 2.5 : 5;
        const rate = pc(q)[0]! < max ? pc(q)[0]! : max;
        return cap(q, /offers ([\d,]+)/) * rate * 0.01 * (rs(q)[0]! + rs(q)[1]!);
      },
      'A72.what-the-principal-underwriter-keeps': (q) => {
        const value = cap(q, /underwrites ([\d,]+)/) * (rs(q)[0]! + rs(q)[1]!);
        const [first, extra, part] = pc(q) as [number, number, number];
        return (value * first) / 100 + (value * extra) / 100 - (((value * part) / 100) * first) / 100;
      },
      'A72.sole-underwriter-of-the-whole-issue': (q) => cap(q, /issue of ([\d,]+)/) - received(q),
      'A72.credit-for-unmarked-applications': (q) => {
        const rows = table(q);
        const share = rows.find((r) => r.name === nameIn(q))!.gross / total(rows.map((r) => r.gross));
        return share * (received(q) - total(rows.map((r) => r.marked)));
      },
      'A72.liability-of-a-joint-underwriter': liability,
      'A72.unmarked-shared-by-what-is-left': liability,
      'A72.excess-credit-passed-to-the-others': liability,
      'A72.firm-shares-credited-to-their-taker': (q) => liability(q) + table(q).find((r) => r.name === nameIn(q))!.firm,
      'A72.firm-shares-credited-to-all': (q) => liability(q) + table(q).find((r) => r.name === nameIn(q))!.firm,
      'A72.firm-shares-and-the-liability-of-a-part-underwriter': (q) => {
        const firm = cap(q, /take ([\d,]+) shares firm/);
        const own = partly(q, /issue of ([\d,]+)/);
        return q.prompt.text.includes('do not reduce') ? own + firm : own > firm ? own : firm;
      },
      'A72.sole-underwriter-of-a-part': (q) => partly(q, /issue of ([\d,]+)/),
      'A72.shares-that-remain-unissued': (q) => {
        const rows = table(q);
        const taken = total(rows.map((r) => r.gross - r.marked));
        return cap(q, /offers ([\d,]+)/) - received(q) - taken;
      },
      'A72.cash-that-the-issue-brings-in': (q) => {
        const at = rs(q)[0]! + rs(q)[1]!;
        const issue = cap(q, /offers ([\d,]+)/);
        return (received(q) + partly(q, /offers ([\d,]+)/)) * at - (issue * at * pc(q)[0]! * pc(q)[1]!) / 10_000;
      },
      'A72.cash-paid-by-the-underwriter': (q) => {
        const at = rs(q)[0]! + rs(q)[1]!;
        return cap(q, /take up ([\d,]+)/) * at - (cap(q, /underwrote ([\d,]+)/) * at * pc(q)[0]!) / 100;
      },
    },
  });
  intermediateChecks(templates, pack);
});
