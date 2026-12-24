import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T24.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/T/T24';
import { answerOf, at, build, cap, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { change, length, links, spare, starts, target, works } from './T24.kit';

const many = (id: string, n = 200) => Array.from({ length: n }, (_, i) => build<McqQuestion>(templates, id, i + 1));

describe('T24 networks: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'T24.merge-and-burst-events': (q) => {
        const ends = links(q).map((l) => l.id.split('–'));
        const right = q.options.filter((o) => {
          const [m, b] = [...o.text.matchAll(/vent (\d+)/g)].map((x) => x[1]);
          return ends.filter((e) => e[1] === m).length >= 2 && ends.filter((e) => e[0] === b).length >= 2;
        });
        expect(right).toHaveLength(1);
        return right[0]!.text;
      },
      'T24.all-that-comes-before': (q) => {
        // Making an activity endless holds up everything that waits for it.
        const ws = works(q);
        const before = ws.filter((w) => w.id !== target(q) && starts(change(ws, w.id, 1000))[target(q)]! >= 1000).map((w) => w.id);
        return before.length === 1 ? `Only ${before[0]}` : before.join(', ').replace(/, ([A-J])$/, ' and $1');
      },
      'T24.duration-from-the-paths': (q) => length(links(q)),
      'T24.critical-path-of-a-project': (q) => {
        const ws = works(q);
        const tight = ws.filter((w) => spare(ws, w.id) === 0).map((w) => w.id);
        for (const [i, id] of tight.entries()) if (i > 0) expect(ws.find((w) => w.id === id)!.before.includes(tight[i - 1]!)).toBe(true);
        return tight.join(' – ');
      },
      'T24.end-after-a-shorter-activity': (q) => {
        const ws = works(q);
        expect(length(ws)).toBe(cap(q, /project takes (\d+)/));
        const [, from, to] = /from (\d+) (?:days|weeks) to (\d+)/.exec(q.prompt.text)!;
        expect(ws.find((w) => w.id === target(q))!.time).toBe(Number(from));
        return length(change(ws, target(q), Number(to) - Number(from)));
      },
      'T24.start-after-three-activities': (q) => Math.max(...['D', 'E', 'F'].map((r) => at(q, r, 1) + at(q, r, 2))),
      'T24.earliest-start-of-an-activity': (q) => starts(works(q))[target(q)]!,
      'T24.time-that-was-not-noted': (q) => {
        const ws = works(q).map((w) => (w.id === target(q) ? { ...w, time: 0 } : w));
        const all = cap(q, /takes (\d+) (?:days|weeks) in all/);
        const fit = Array.from({ length: 60 }, (_, t) => t + 1).filter((t) => length(change(ws, target(q), t)) === all);
        // Only one time gives this project length, and the activity then has nothing to spare.
        expect(fit).toHaveLength(1);
        expect(spare(change(ws, target(q), fit[0]!), target(q))).toBe(0);
        return fit[0]!;
      },
      'T24.finish-before-three-activities': (q) => Math.min(...['F', 'G', 'H'].map((r) => at(q, r, 1) - at(q, r, 2))),
      'T24.latest-start-of-an-activity': (q) => starts(works(q))[target(q)]! + spare(works(q), target(q)),
      'T24.latest-start-for-a-fixed-date': (q) => {
        const ws = works(q);
        const end = cap(q, /finished (\d+) (?:days|weeks) after/);
        // Hold the activity back until the project just meets the date.
        let hold = 0;
        while (length([...ws.map((w) => (w.id === target(q) ? { ...w, before: [...w.before, 'wait'] } : w)), { id: 'wait', time: hold + 1, before: [] }]) <= end) hold += 1;
        return hold;
      },
      'T24.end-after-a-delay': (q) => length(change(works(q), target(q), cap(q, /take (\d+) (?:days?|weeks?) longer/))),
      'T24.end-seen-part-way-through': (q) => {
        const [, now, done] = /After (\d+) (?:days|weeks), (.*) are finished/.exec(q.prompt.text)!;
        const ids = done!.match(/[A-J]/g)!;
        const ws = works(q);
        expect(length(ws)).toBe(cap(q, /in (\d+) (?:days|weeks)\. After/));
        // What is said to be finished could be finished by then, and nothing before it is open.
        for (const w of ws.filter((x) => ids.includes(x.id))) {
          expect(starts(ws)[w.id]! + w.time).toBeLessThanOrEqual(Number(now));
          for (const b of w.before) expect(ids).toContain(b);
        }
        return Number(now) + length(ws.filter((w) => !ids.includes(w.id)).map((w) => ({ ...w, before: w.before.filter((b) => !ids.includes(b)) })));
      },
    },
  });
  intermediateChecks(templates, pack);

  it('a drawing has the one fault that is named, and every fault comes up', () => {
    const seen: Record<string, number> = {};
    for (const q of many('T24.fault-in-a-drawing', 300)) {
      const arrows = q.prompt.tables![0]!.rows.map((r) => [Number(r[1]), Number(r[2])] as const);
      const events = [...new Set(arrows.flat())];
      const last = Math.max(...events);
      // Take away events that nothing leads to, again and again. What stays is a loop, or hangs on one.
      let left = [...arrows];
      for (let n = -1; n !== left.length; ) { n = left.length; left = left.filter(([a]) => left.some((x) => x[1] === a)); }
      const faults = [
        left.length > 0 ? 'loop' : '',
        events.some((e) => e !== last && !arrows.some((a) => a[0] === e)) ? 'dead end' : '',
        events.some((e) => e !== 1 && !arrows.some((a) => a[1] === e)) ? 'second starting' : '',
        arrows.some((a, i) => arrows.some((b, j) => j > i && a[0] === b[0] && a[1] === b[1])) ? 'same two events' : '',
      ].filter(Boolean);
      expect(faults, q.id).toHaveLength(1);
      expect(answerOf(q), q.id).toContain(faults[0]);
      seen[faults[0]!] = (seen[faults[0]!] ?? 0) + 1;
    }
    expect(Object.keys(seen)).toHaveLength(4);
    for (const n of Object.values(seen)) expect(n).toBeGreaterThan(30);
  });

  it('a dummy is needed just where no drawing without one exists', () => {
    /** Tries to number events so that each activity runs from the end of what it waits for, all alone between its events. */
    const drawable = (text: string): boolean => {
      const lines = text.split('; ').map((x) => [x[0]!, x.slice(8).match(/[A-Z]/g)!] as const);
      const ids = [...new Set(lines.flatMap(([a, b]) => [a, ...b]))].sort();
      const wait = (x: string): string[] => lines.find(([a]) => a === x)?.[1] ?? [];
      // The event where an activity starts is known by the full set of what ends there.
      const start = (x: string) => [...wait(x)].sort().join('');
      const end = (x: string) => {
        const places = [...new Set(ids.filter((y) => wait(y).includes(x)).map(start))];
        return places.length === 0 ? 'end' : places.length === 1 ? places[0]! : null;
      };
      const ends = ids.map(end);
      if (ends.some((e) => e === null)) return false;
      return new Set(ids.map((x, i) => `${start(x)}>${ends[i]}`)).size === ids.length;
    };
    const asks = new Set<boolean>();
    for (const q of many('T24.project-that-needs-a-dummy', 300)) {
      const needs = q.prompt.text.includes('cannot');
      asks.add(needs);
      for (const o of q.options) expect(drawable(o.text) === needs, `${q.id}: ${o.text}`).toBe(o.id !== q.answer);
    }
    expect(asks.size).toBe(2);
  });

  it('the longest activity does not always settle where three meet', () => {
    const lead = (id: string, best: (q: McqQuestion) => number) => many(id).filter((q) => Number(answerOf(q)) === best(q)).length;
    const byLongest = (rows: string[], sign: 1 | -1) => (q: McqQuestion) => {
      const r = rows.reduce((a, b) => (at(q, b, 2) > at(q, a, 2) ? b : a));
      return at(q, r, 1) + sign * at(q, r, 2);
    };
    expect(lead('T24.start-after-three-activities', byLongest(['D', 'E', 'F'], 1))).toBeLessThan(110);
    expect(lead('T24.finish-before-three-activities', byLongest(['F', 'G', 'H'], -1))).toBeLessThan(110);
  });
});
