/**
 * Projects beyond the plain critical path: the fewest dummies a drawing can do with, the four floats, a project that is
 * half done, one machine that several activities need, and work moved within its float to flatten the need for people.
 *
 * Pure functions on the networks of `network.ts`. They try every case, so they are meant for small projects.
 */
import { arrowFloats, dailyNeed, eventTimes, schedule, type Arrow, type ArrowFloats, type Job } from './network';

// ---------------------------------------------------------------- the fewest dummies

const key = (ids: readonly string[]) => [...ids].sort().join(',');

/**
 * The least number of dummies with which a list of activities can be drawn as arrows, with one first and one last event
 * and no two activities between the same two events. Every way to join the ends of the activities is tried with 0, 1, 2 …
 * dummies. Activities with the same predecessors start from one event.
 */
export function fewestDummies(jobs: readonly Pick<Job, 'id' | 'after'>[], limit = 4): number {
  const direct = new Map(jobs.map((j) => [j.id, j.after]));
  const closure = (ids: readonly string[]): Set<string> => {
    const all = new Set<string>();
    const add = (id: string) => {
      if (all.has(id)) return;
      all.add(id);
      (direct.get(id) ?? []).forEach(add);
    };
    ids.forEach(add);
    return all;
  };
  const starts = [...new Map(jobs.map((j) => [key(j.after), j.after])).values()];
  const place = new Map(starts.map((s, i) => [key(s), i]));
  const tail = jobs.map((j) => place.get(key(j.after)) as number);
  const LAST = starts.length;
  const want = starts.map((s) => closure(s));
  const all = closure(jobs.map((j) => j.id));
  const followers = jobs.map((j) => starts.flatMap((s, k) => (s.includes(j.id) ? [k] : [])));
  // An activity may end where others begin that wait for it, at the last event, or at an event of its own. This one it may
  // share with an activity that the same others wait for.
  const ends = followers.map((f, i) => [...(f.length === 0 ? [LAST] : f), ...followers.slice(0, i + 1).flatMap((g, k) => (g.join() === f.join() ? [LAST + 1 + k] : []))]);
  let best = Infinity;
  const head = jobs.map(() => 0);
  const enough = (dummies: number): boolean => {
    const nodes = [...new Set([...starts.map((_, i) => i), LAST, ...head])];
    const holds = (n: number): Set<string> => (n < LAST ? (want[n] as Set<string>) : n === LAST ? all : closure(jobs.filter((_, i) => head[i] === n).map((j) => j.id)));
    const within = (a: Set<string>, b: Set<string>) => [...a].every((x) => b.has(x));
    const ways = nodes.flatMap((a) => nodes.filter((b) => b !== a && b <= LAST && within(holds(a), holds(b))).map((b) => [a, b] as const));
    const works = (chosen: readonly (readonly [number, number])[]): boolean => {
      // What has reached each event, followed until nothing changes.
      const got = new Map<number, Set<string>>(nodes.map((n) => [n, new Set<string>()]));
      for (let moved = true; moved; ) {
        moved = false;
        const push = (to: number, xs: Iterable<string>) => {
          const s = got.get(to) as Set<string>;
          for (const x of xs) if (!s.has(x)) { s.add(x); moved = true; }
        };
        jobs.forEach((j, i) => push(head[i] as number, [...(got.get(tail[i] as number) as Set<string>), j.id]));
        chosen.forEach(([a, b]) => push(b, got.get(a) as Set<string>));
      }
      const out = new Set([...tail, ...chosen.map((c) => c[0])]);
      return nodes.every((n) => (n === LAST || out.has(n)) && (n > LAST || key([...(got.get(n) as Set<string>)]) === key([...holds(n)])));
    };
    const pick = (from: number, left: number, chosen: (readonly [number, number])[]): boolean => {
      if (left === 0) return works(chosen);
      for (let i = from; i < ways.length; i += 1) if (pick(i + 1, left - 1, [...chosen, ways[i] as readonly [number, number]])) return true;
      return false;
    };
    return pick(0, dummies, []);
  };
  const walk = (i: number, dummies: number): boolean => {
    if (i === jobs.length) {
      const twins = new Set(jobs.map((_, k) => `${tail[k]}>${head[k]}`));
      return twins.size === jobs.length && enough(dummies);
    }
    return (ends[i] as number[]).some((e) => {
      head[i] = e;
      return walk(i + 1, dummies);
    });
  };
  for (let d = 0; d <= limit && best === Infinity; d += 1) if (walk(0, d)) best = d;
  return best;
}

// ---------------------------------------------------------------- floats

export interface FourFloats extends ArrowFloats {
  /** Total less free float: the part whose use moves later work. */
  interfering: number;
  /** Slack of the event where the activity starts, and of the one where it ends. */
  tail: number;
  head: number;
}

export function fourFloats(arrows: readonly Arrow[]): FourFloats[] {
  const slack = new Map(eventTimes(arrows).map((e) => [e.event, e.slack]));
  return arrowFloats(arrows).map((f, i) => {
    const a = arrows[i] as Arrow;
    return { ...f, interfering: f.total - f.free, tail: slack.get(a.from) as number, head: slack.get(a.to) as number };
  });
}

// ---------------------------------------------------------------- a project that is half done

/** What is left: finished activities drop out, and those under way keep only the time they still need. */
export function whatIsLeft(jobs: readonly Job[], done: readonly string[], underWay: Readonly<Record<string, number>>): Job[] {
  for (const j of jobs) if ((done.includes(j.id) || j.id in underWay) && j.after.some((p) => !done.includes(p))) throw new RangeError(`${j.id} cannot have begun before all of ${j.after.join(', ')} are finished`);
  return jobs.filter((j) => !done.includes(j.id)).map((j) => ({ ...j, time: underWay[j.id] ?? j.time, after: j.after.filter((p) => !done.includes(p)) }));
}

/** End of the project seen from `today`. */
export const endFrom = (today: number, left: readonly Job[]): number => today + schedule(left).duration;

// ---------------------------------------------------------------- one machine for several activities

const orders = <T>(xs: readonly T[]): T[][] => (xs.length < 2 ? [[...xs]] : xs.flatMap((x, i) => orders([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r])));

/** The time of the project for every order in which one machine can do the activities `ids`, the shortest first. */
export function machineOrders(jobs: readonly Job[], ids: readonly string[]): { order: string[]; duration: number }[] {
  return orders(ids)
    .flatMap((order) => {
      const bound = jobs.map((j) => {
        const before = order[order.indexOf(j.id) - 1];
        return before === undefined || j.after.includes(before) ? j : { ...j, after: [...j.after, before] };
      });
      try {
        return [{ order, duration: schedule(bound).duration }];
      } catch {
        return []; // An order against the network: an activity would wait for itself.
      }
    })
    .sort((a, b) => a.duration - b.duration);
}

// ---------------------------------------------------------------- people

export interface Task extends Job {
  /** People needed on each day. */
  need: number;
}

export type Starts = Readonly<Record<string, number>>;

/** Every plan in whole days that keeps the network and ends by `end`. */
export function* plansWithin(jobs: readonly Task[], end: number): Generator<Starts> {
  const { rows } = schedule(jobs, end);
  const order = [...jobs].sort((a, b) => (rows.find((r) => r.id === a.id)?.es ?? 0) - (rows.find((r) => r.id === b.id)?.es ?? 0) || jobs.indexOf(a) - jobs.indexOf(b));
  const starts: Record<string, number> = {};
  const time = new Map(jobs.map((j) => [j.id, j.time]));
  function* walk(i: number): Generator<Starts> {
    const j = order[i];
    if (!j) {
      yield { ...starts };
      return;
    }
    const from = Math.max(0, ...j.after.map((p) => (starts[p] ?? 0) + (time.get(p) as number)));
    for (let s = from; s <= (rows.find((r) => r.id === j.id)?.ls ?? -1); s += 1) {
      starts[j.id] = s;
      yield* walk(i + 1);
    }
  }
  yield* walk(0);
}

/** The lowest peak that any plan within `end` reaches. */
export function lowestPeak(jobs: readonly Task[], end: number): number {
  let best = Infinity;
  for (const s of plansWithin(jobs, end)) best = Math.min(best, Math.max(...dailyNeed(jobs, s)));
  return best;
}
