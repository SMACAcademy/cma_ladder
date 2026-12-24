import { describe, expect, it } from 'vitest';
import { pack } from '@/content/N/N12.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/N/N12';
import { answerOf, build, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const n = (x: string) => (x === 'Nil' || x === 'Cannot be cut' ? 0 : Number(x.replace(/[₹,\s]/g, '')));
const find = (q: McqQuestion, re: RegExp) => n(re.exec(q.prompt.text)![1]!);
const money = (q: McqQuestion) => [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => n(m[1]!));
const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

interface Act { id: string; after: string[]; time: number; most: number; slope: number }
const acts = (q: McqQuestion): Act[] => rows(q).map((r) => ({ id: r[0]!, after: r[1] === 'None' ? [] : r[1]!.split(', '), time: n(r[2]!), most: n(r[2]!) - n(r[3]!), slope: n(r[4]!) }));
/** Latest finish by working through the list, which names earlier work first. */
function end(xs: readonly Act[], cut: readonly number[]): number {
  const done = new Map<string, number>();
  xs.forEach((x, i) => done.set(x.id, Math.max(0, ...x.after.map((a) => done.get(a)!)) + x.time - cut[i]!));
  return Math.max(...done.values());
}
/** Least extra cost for each length, by all plans. */
function byAllPlans(xs: readonly Act[]): Map<number, number> {
  const out = new Map<number, number>();
  const cut = xs.map(() => 0);
  const walk = (i: number, cost: number): void => {
    if (i === xs.length) { const d = end(xs, cut); if (cost < (out.get(d) ?? Infinity)) out.set(d, cost); return; }
    for (let k = 0; k <= xs[i]!.most; k++) { cut[i] = k; walk(i + 1, cost + k * xs[i]!.slope); }
    cut[i] = 0;
  };
  walk(0, 0);
  return out;
}
const says = (x: number) => `₹ ${x.toLocaleString('en-IN')}`;

describe('N12 crashing: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'N12.cost-at-a-given-time': (q) => {
        const [slow, cost, a, cheap, b, dear, want] = /takes (\d+) days at normal speed and costs ₹ ([\d,]+)\. Overtime saves up to (\d+) days, for ₹ ([\d,]+) each\..+up to (\d+) more, for ₹ ([\d,]+) each\..+\*\*(\d+) days/.exec(q.prompt.text)!.slice(1).map(n) as [number, number, number, number, number, number, number];
        // Every way to share the days out between the two.
        const ways = Array.from({ length: a + 1 }, (_, i) => i).filter((i) => slow - want - i >= 0 && slow - want - i <= b).map((i) => cost + i * cheap + (slow - want - i) * dear);
        return Math.min(...ways);
      },
      'N12.day-saved-by-overtime': (q) => {
        const [time, men, rate, more] = /takes (\d+) days with (\d+) workers.+?₹ ([\d,]+) an hour\. With (\d) hours/.exec(q.prompt.text)!.slice(1).map(n) as [number, number, number, number];
        // For equal work, each day saved moves one day of 8 hours for each worker into overtime.
        expect((time * 8) % (8 + more)).toBe(0);
        return men * 8 * rate * (/twice/.test(q.prompt.text) ? 1 : 0.5);
      },
      'N12.days-that-really-count': (q) => {
        const id = /\*\*([A-F])\*\*/.exec(q.prompt.text)![1]!;
        const cut = find(q, /takes (\d+)/) - find(q, /done in (\d+)/);
        const len = (k: number) => Math.max(...rows(q).map((r) => n(r[1]!) - (r[0]!.includes(id) ? k : 0)));
        let won = 0;
        for (let k = 1; k <= cut; k++) if (len(k) < len(k - 1)) won++;
        return won;
      },
      'N12.gain-from-one-day-less': (q) => { const [a, b, i, f] = money(q) as [number, number, number, number]; return i - a + f - b; },
      'N12.best-length-with-a-date': (q) => {
        const [i, rate] = money(q) as [number, number];
        const date = find(q, /(?:before|after) day (\d+)/);
        // Go down as long as something further down is cheaper.
        const total = rows(q).map((r) => { const d = n(r[0]!); return { d, c: n(r[1]!) + i * d + (/bonus/.test(q.prompt.text) ? -rate * Math.max(0, date - d) : rate * Math.max(0, d - date)) }; });
        const low = Math.min(...total.map((t) => t.c));
        expect(total.filter((t) => t.c === low)).toHaveLength(1);
        return total.find((t) => t.c === low)!.d;
      },
      'N12.indirect-cost-behind-a-length': (q) => {
        const d = find(q, /at \*\*(\d+) days/);
        const c = new Map(rows(q).map((r) => [n(r[0]!), n(r[1]!)]));
        return `${says(c.get(d)! - c.get(d + 1)!)} and ${says(c.get(d - 1)! - c.get(d)!)}`;
      },
      'N12.day-to-give-back-first': (q) => rows(q).filter((r) => n(r[2]!) > 0 && n(r[3]!) > 0).sort((a, b) => n(b[1]!) - n(a[1]!))[0]![0]!,
      'N12.most-saved-on-one-activity': (q) => { let best = 0; for (const r of rows(q)) for (let k = 0; k <= n(r[2]!) && k <= n(r[3]!); k++) best = Math.max(best, k * n(r[1]!)); return best; },
      'N12.shortest-length-for-a-budget': (q) => {
        const daysOf = rows(q).flatMap((r) => Array<number>(n(r[2]!)).fill(n(r[3]!)));
        let k = 0;
        while (k < daysOf.length && add(daysOf.slice(0, k + 1)) <= find(q, /has ₹ ([\d,]+)/)) k++;
        return find(q, /takes (\d+) days/) - k;
      },
      'N12.machine-for-a-lump-sum': (q) => {
        const [long, other, fast, slow] = /path takes (\d+) days.+?takes (\d+) days.+?would take (\d+) days instead of (\d+)/.exec(q.prompt.text)!.slice(1).map(Number) as [number, number, number, number];
        const [hire, day] = money(q) as [number, number];
        const x = hire - day * Math.min(slow - fast, long - other);
        return `It ${x < 0 ? 'falls' : 'rises'} by ${says(Math.abs(x))}`;
      },
      'N12.cheapest-cut-through-all-paths': (q) => {
        const cost = new Map(rows(q).map((r) => [r[0]!, n(r[1]!)]));
        const paths = /at present: (.+?)\. No/.exec(q.prompt.text)![1]!.split('; ').map((p) => p.split(' – '));
        // One activity chosen on each path, in every way.
        let picks: Set<string>[] = [new Set()];
        for (const p of paths) picks = picks.flatMap((s) => p.map((x) => new Set([...s, x])));
        const all = [...new Set(picks.map((s) => [...s].sort().join('')))].map((s) => ({ s, c: add([...s].map((x) => cost.get(x)!)) })).sort((a, b) => a.c - b.c);
        expect(all[0]!.c).toBeLessThan(all[1]!.c);
        const ids = [...all[0]!.s];
        return ids.length === 1 ? `Only ${ids[0]}` : `${ids.slice(0, -1).join(', ')} and ${ids.at(-1)}`;
      },
      'N12.most-saved-by-crashing': (q) => {
        const [i, f] = money(q) as [number, number];
        const date = find(q, /after day (\d+)/);
        const xs = acts(q);
        const t = [...byAllPlans(xs)].map(([d, c]) => c + i * d + f * Math.max(0, d - date));
        const d0 = end(xs, xs.map(() => 0));
        return i * d0 + f * Math.max(0, d0 - date) - Math.min(...t);
      },
      'N12.waste-of-crashing-everything': (q) => { const xs = acts(q); const p = byAllPlans(xs); return add(xs.map((x) => x.most * x.slope)) - p.get(Math.min(...p.keys()))!; },
      'N12.least-cost-for-a-deadline': (q) => Math.min(...[...byAllPlans(acts(q))].filter(([d]) => d <= find(q, /within \*\*(\d+)/)).map(([, c]) => c)),
    },
  });
  intermediateChecks(templates, pack);

  const many = (id: string) => Array.from({ length: 200 }, (_, i) => build<McqQuestion>(templates, id, i + 1));

  it('right answers of different kinds: a shared step and separate cuts, a rise and a fall, some and all of the days', () => {
    const share = (id: string, is: (q: McqQuestion) => boolean) => many(id).filter(is).length / 200;
    for (const x of [
      share('N12.cheapest-cut-through-all-paths', (q) => answerOf(q).startsWith('Only')),
      share('N12.machine-for-a-lump-sum', (q) => answerOf(q).includes('rises')),
      share('N12.days-that-really-count', (q) => /^All/.test(q.explanation)),
      share('N12.best-length-with-a-date', (q) => /bonus/.test(q.prompt.text)),
      share('N12.best-length-with-a-date', (q) => n(answerOf(q)) === find(q, /(?:before|after) day (\d+)/)),
      share('N12.most-saved-by-crashing', (q) => /Even after/.test(q.explanation)),
    ]) {
      expect(x).toBeGreaterThan(0.12);
      expect(x).toBeLessThan(0.88);
    }
  });

  it('the day after the cheapest length costs more than it brings, and both amounts are those of the table', () => {
    for (const q of many('N12.best-length-with-a-date')) {
      const said = /next day would cost ₹ ([\d,]+) and bring only ₹ ([\d,]+)/.exec(q.explanation);
      if (!said) continue;
      const [i, rate] = money(q) as [number, number];
      const [best, date] = [n(answerOf(q)), find(q, /(?:before|after) day (\d+)/)];
      const extra = new Map(rows(q).map((r) => [n(r[0]!), n(r[1]!)]));
      // From the best day to the one before it: a bonus is won below the date, a penalty is saved above it.
      const brings = i + (/bonus/.test(q.prompt.text) ? (best - 1 < date ? rate : 0) : best > date ? rate : 0);
      expect([n(said[1]!), n(said[2]!)], q.id).toEqual([extra.get(best - 1)! - extra.get(best)!, brings]);
      expect(n(said[1]!)).toBeGreaterThan(brings);
    }
  });

  it('days that count: the reason fits the network that is shown', () => {
    let seen = 0;
    for (const q of many('N12.days-that-really-count')) for (const e of q.errors) {
      const m = /([A-F](?: – [A-F])+) holds ([A-F]) as well/.exec(e.why);
      if (!m) continue;
      seen += 1;
      expect(m[1]!.split(' – '), q.id).toContain(m[2]);
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('the least cost for a deadline goes beyond two paths', () => {
    for (const q of many('N12.least-cost-for-a-deadline').slice(0, 60)) {
      const xs = acts(q);
      const ways = (id: string): number => { const next = xs.filter((x) => x.after.includes(id)); return next.length === 0 ? 1 : add(next.map((x) => ways(x.id))); };
      expect(add(xs.filter((x) => x.after.length === 0).map((x) => ways(x.id))), q.id).toBe(3);
    }
  });

  it('one day is a day', () => {
    for (const t of templates) for (const q of many(t.id).slice(0, 80)) expect(JSON.stringify(q), q.id).not.toMatch(/\b1 days\b/);
  });
});
