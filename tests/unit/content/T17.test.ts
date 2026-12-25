import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T17.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/T/T17';
import { build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rates = (q: McqQuestion) => q.prompt.tables![0]!.rows.slice(0, 2).map((r) => n(r[1])) as [number, number];

/**
 * The shares of time with 0, 1, 2 … in the system, found without the formulas: in the long run the queue goes up from
 * k to k + 1 as often as it comes down again, so share(k) × arrivals = share(k + 1) × services. Scaled to a sum of 1.
 */
const memory = new Map<string, number[]>();
function shares(a: number, s: number): number[] {
  const key = `${a / s}`;
  const old = memory.get(key);
  if (old) return old;
  const N = 400;
  const p = Array.from({ length: N }, () => 0);
  p[N - 1] = 1e-30;
  for (let i = N - 1; i > 0; i--) p[i - 1] = (p[i]! * s) / a;
  const all = p.reduce((x, y) => x + y, 0);
  const out = p.map((x) => x / all);
  memory.set(key, out);
  return out;
}
const mean = (a: number, s: number, f: (k: number) => number) => shares(a, s).reduce((t, x, k) => t + x * f(k), 0);
const inside = (a: number, s: number) => mean(a, s, (k) => k);
const waiting = (a: number, s: number) => mean(a, s, (k) => Math.max(0, k - 1));
/** Whoever comes finds k there and waits for k services. */
const wait = (a: number, s: number) => mean(a, s, (k) => (60 * k) / s);
const WORDS = ['none', 'one', 'two', 'three', 'four'];
const word = (q: McqQuestion, re: RegExp) => WORDS.indexOf(re.exec(q.prompt.text)![1]!);

describe('T17 queues: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'T17.use-of-the-server': (q) => (100 * cap(q, /takes (\d+)/)) / cap(q, /every (\d+)/),
      'T17.busy-or-idle-hours': (q) => cap(q, /open for (\d+)/) * mean(...rates(q), (k) => ((k === 0) === / without work/.test(q.prompt.text.replace('**', '')) ? 1 : 0)),
      'T17.use-of-several-servers': (q) => {
        const servers = ['none', 'one', 'two', 'three', 'four', 'five'].indexOf(/, (\w+) [a-z ]+ work side/.exec(q.prompt.text)![1]!);
        const use = (100 * cap(q, /On average (\d+)/)) / ((servers * 60) / cap(q, /takes (\d+)/));
        expect(use).toBeLessThan(100);
        return use;
      },
      'T17.when-there-is-a-queue': (q) => {
        const [a, s] = rates(q);
        // Over the times with a queue only, or over those only who find the server busy.
        if (/How long is the queue/.test(q.prompt.text)) return waiting(a, s) / mean(a, s, (k) => (k > 1 ? 1 : 0));
        return wait(a, s) / mean(a, s, (k) => (k > 0 ? 1 : 0));
      },
      'T17.from-the-queue-to-the-system': (q) => {
        const [come, time, queue] = [cap(q, /On average (\d+)/) / 60, cap(q, /takes (\d+)/), Number(/and ([\d.]+) \S+ waits? in/.exec(q.prompt.text)![1])];
        return /How many minutes/.test(q.prompt.text) ? queue / come + time : queue + come * time;
      },
      'T17.average-number-in-the-system': (q) => inside(...rates(q)),
      'T17.average-number-waiting': (q) => waiting(...rates(q)),
      'T17.growth-of-the-queue': (q) => {
        const s = cap(q, /, (\d+) \S+ an hour can/);
        return inside(cap(q, /will be (\d+)/), s) - inside(cap(q, /Up to now (\d+)/), s);
      },
      'T17.average-time-in-the-system': (q) => wait(...rates(q)) + 60 / rates(q)[1],
      'T17.average-wait': (q) => wait(...rates(q)),
      'T17.littles-law': (q) => {
        const come = cap(q, /On average (\d+)/);
        return / are inside\./.test(q.prompt.text) ? cap(q, /and (\d+) are inside/) / (come / 60) : (come / 60) * cap(q, /stays for (\d+)/);
      },
      'T17.wait-with-equal-services': (q) => wait(...rates(q)) / 2,
      'T17.service-rate-for-a-target': (q) => {
        const come = cap(q, /, (\d+) \S+ arrive/);
        const stay = cap(q, /spend (\d+) minutes/);
        return Array.from({ length: 200 }, (_, i) => come + 1 + i).find((s) => Math.abs(60 / (s - come) - stay) < 1e-9)!;
      },
      'T17.chance-of-just-so-many': (q) => 100 * shares(...rates(q))[word(q, /just \*\*(\w+)\*\*/)]!,
      'T17.chance-of-so-many-or-more': (q) => 100 * mean(...rates(q), (k) => (k >= word(q, /\*\*(\w+) or more/) ? 1 : 0)),
      'T17.too-few-chairs': (q) => 100 * mean(cap(q, /average (\d+)/), cap(q, /and (\d+) can be served/), (k) => (k - 1 - word(q, /served and (\w+) chair/) > 0 ? 1 : 0)),
      'T17.lost-time-in-a-day': (q) => {
        const [a, s] = rates(q);
        return a * cap(q, /open for (\d+)/) * ((wait(a, s) + 60 / s) / 60) * rs(q)[0]!;
      },
      'T17.saving-by-a-quicker-server': (q) => {
        const a = cap(q, /, (\d+) \S+ arrive/);
        const [lost, w1, w2] = rs(q) as [number, number, number];
        return w1 - w2 + lost * (inside(a, cap(q, /can serve (\d+)/)) - inside(a, cap(q, /would serve (\d+)/)));
      },
      'T17.cheapest-of-four-plans': (q) => {
        const a = cap(q, /, (\d+) \S+ arrive/);
        const costs = q.prompt.tables![0]!.rows.map((r) => ({ plan: `Plan ${r[0]}`, c: n(r[2]) + rs(q)[0]! * inside(a, n(r[1])) }));
        costs.sort((x, y) => x.c - y.c);
        expect(costs[1]!.c - costs[0]!.c).toBeGreaterThan(20);
        return costs[0]!.plan;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('both forms of Little’s law come up, and the cheapest plan is not always at the same place', () => {
    const many = (id: string) => Array.from({ length: 200 }, (_, i) => build<McqQuestion>(templates, id, i + 1));
    const time = many('T17.littles-law').filter((q) => / are inside\./.test(q.prompt.text)).length;
    expect(time).toBeGreaterThan(60);
    expect(time).toBeLessThan(140);
    const plans = many('T17.cheapest-of-four-plans').map((q) => q.options.find((o) => o.id === q.answer)!.text);
    for (const p of 'PQRS') expect(plans.filter((x) => x === `Plan ${p}`).length, p).toBeGreaterThan(9);
  });
});
