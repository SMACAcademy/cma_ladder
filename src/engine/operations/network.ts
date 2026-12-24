/**
 * Networks of a project: paths, earliest and latest times, and floats, in the two forms in which a project is given.
 *
 *   by predecessors:  { id, time, after }        an activity starts when all those in `after` are finished
 *   by events:        { id, time, from, to }     an arrow between two numbered events; a dummy is an arrow of time 0
 *
 *   earliest finish = earliest start + time;     latest start = latest finish − time;     total float = latest − earliest start
 *
 * Pure functions. Times are in any one unit, and the project starts at time 0.
 */

export interface Job {
  id: string;
  time: number;
  /** Ids of the activities that must be finished first. */
  after: readonly string[];
}

export interface Timing {
  id: string;
  time: number;
  es: number;
  ef: number;
  ls: number;
  lf: number;
  /** Delay that leaves the end of the project where it is. */
  total: number;
  /** Delay that leaves the earliest start of every following activity where it is. */
  free: number;
}

export interface Schedule {
  duration: number;
  /** In the order in which the activities were given. */
  rows: Timing[];
}

const EPS = 1e-9;

function check(time: number, id: string): void {
  if (!Number.isFinite(time) || time < 0) throw new RangeError(`time of ${id} must be zero or more, got ${time}`);
}

/** Forward and backward pass over activities with their predecessors. `end` sets a latest finish other than the earliest one. */
export function schedule(jobs: readonly Job[], end?: number): Schedule {
  const byId = new Map(jobs.map((j) => [j.id, j]));
  if (byId.size !== jobs.length) throw new RangeError('two activities have the same id');
  const es = new Map<string, number>();
  const open = new Set<string>();
  const order: Job[] = [];
  const visit = (j: Job): number => {
    const known = es.get(j.id);
    if (known !== undefined) return known + j.time;
    if (open.has(j.id)) throw new RangeError(`activity ${j.id} waits for itself`);
    check(j.time, j.id);
    open.add(j.id);
    let start = 0;
    for (const p of j.after) {
      const before = byId.get(p);
      if (!before) throw new RangeError(`activity ${j.id} follows ${p}, which is not in the list`);
      start = Math.max(start, visit(before));
    }
    open.delete(j.id);
    es.set(j.id, start);
    order.push(j);
    return start + j.time;
  };
  const earliest = Math.max(0, ...jobs.map(visit));
  const duration = end ?? earliest;
  const lf = new Map<string, number>(jobs.map((j) => [j.id, duration]));
  const next = new Map<string, number>(jobs.map((j) => [j.id, earliest]));
  for (const j of [...order].reverse()) {
    const ls = (lf.get(j.id) as number) - j.time;
    for (const p of j.after) {
      lf.set(p, Math.min(lf.get(p) as number, ls));
      next.set(p, Math.min(next.get(p) as number, es.get(j.id) as number));
    }
  }
  return {
    duration: earliest,
    rows: jobs.map((j) => {
      const start = es.get(j.id) as number;
      const late = lf.get(j.id) as number;
      return { id: j.id, time: j.time, es: start, ef: start + j.time, ls: late - j.time, lf: late, total: late - j.time - start, free: (next.get(j.id) as number) - start - j.time };
    }),
  };
}

/** Every way through the project, from an activity without predecessors to one that nothing follows. */
export function jobPaths(jobs: readonly Job[]): string[][] {
  const followers = (id: string) => jobs.filter((j) => j.after.includes(id)).map((j) => j.id);
  const from = (id: string): string[][] => {
    const next = followers(id);
    return next.length === 0 ? [[id]] : next.flatMap((x) => from(x).map((rest) => [id, ...rest]));
  };
  return jobs.filter((j) => j.after.length === 0).flatMap((j) => from(j.id));
}

/** Time of a path: the sum of its activities. */
export function pathTime(times: readonly { id: string; time: number }[], path: readonly string[]): number {
  return path.reduce((sum, id) => {
    const j = times.find((x) => x.id === id);
    if (!j) throw new RangeError(`no activity ${id}`);
    return sum + j.time;
  }, 0);
}

/** The paths that take the whole time of the project. */
export function criticalPaths(jobs: readonly Job[]): string[][] {
  const all = jobPaths(jobs);
  const most = Math.max(...all.map((p) => pathTime(jobs, p)));
  return all.filter((p) => pathTime(jobs, p) > most - EPS);
}

// ---------------------------------------------------------------- by events

export interface Arrow {
  /** '2–4', or the letter of the activity. */
  id: string;
  from: number;
  to: number;
  time: number;
  dummy?: boolean;
}

export interface EventTime {
  event: number;
  earliest: number;
  latest: number;
  slack: number;
}

export interface ArrowFloats {
  id: string;
  total: number;
  free: number;
  /** Delay possible though every earlier activity ends as late as it may, and every later one starts as early as it can. Never below 0. */
  independent: number;
}

/** Earliest and latest time of each event, by number. An arrow must run from a lower to a higher number. */
export function eventTimes(arrows: readonly Arrow[]): EventTime[] {
  for (const a of arrows) {
    check(a.time, a.id);
    if (!(a.from < a.to)) throw new RangeError(`arrow ${a.id} must run from a lower to a higher event number`);
  }
  const events = [...new Set(arrows.flatMap((a) => [a.from, a.to]))].sort((x, y) => x - y);
  const early = new Map<number, number>();
  for (const e of events) early.set(e, Math.max(0, ...arrows.filter((a) => a.to === e).map((a) => (early.get(a.from) as number) + a.time)));
  const end = Math.max(0, ...early.values());
  const late = new Map<number, number>();
  for (const e of [...events].reverse()) late.set(e, Math.min(end, ...arrows.filter((a) => a.from === e).map((a) => (late.get(a.to) as number) - a.time)));
  return events.map((event) => {
    const [earliest, latest] = [early.get(event) as number, late.get(event) as number];
    return { event, earliest, latest, slack: latest - earliest };
  });
}

/** The three floats of each arrow, from the times of its two events. */
export function arrowFloats(arrows: readonly Arrow[]): ArrowFloats[] {
  const at = new Map(eventTimes(arrows).map((e) => [e.event, e]));
  return arrows.map((a) => {
    const [tail, head] = [at.get(a.from) as EventTime, at.get(a.to) as EventTime];
    return { id: a.id, total: head.latest - tail.earliest - a.time, free: head.earliest - tail.earliest - a.time, independent: Math.max(0, head.earliest - tail.latest - a.time) };
  });
}

/** Every way from the first event to the last, as event numbers. */
export function eventPaths(arrows: readonly Arrow[]): number[][] {
  const last = Math.max(...arrows.map((a) => a.to));
  const from = (e: number): number[][] => (e === last ? [[e]] : arrows.filter((a) => a.from === e).flatMap((a) => from(a.to).map((rest) => [e, ...rest])));
  return from(Math.min(...arrows.map((a) => a.from)));
}

/** Time of a path given by its event numbers. */
export function eventPathTime(arrows: readonly Arrow[], path: readonly number[]): number {
  return path.slice(1).reduce((sum, to, i) => {
    const a = arrows.find((x) => x.from === path[i] && x.to === to);
    if (!a) throw new RangeError(`no arrow from ${path[i]} to ${to}`);
    return sum + a.time;
  }, 0);
}

/** The same project by predecessors: what stands before an arrow, seen through any dummies. */
export function toJobs(arrows: readonly Arrow[]): Job[] {
  const into = (e: number): string[] => arrows.filter((a) => a.to === e).flatMap((a) => (a.dummy === true ? into(a.from) : [a.id]));
  return arrows.filter((a) => a.dummy !== true).map((a) => ({ id: a.id, time: a.time, after: [...new Set(into(a.from))].sort() }));
}

// ---------------------------------------------------------------- resources day by day

/** What the plan needs in each unit of time (index 0 is the first day) when each activity starts at `starts`. */
export function dailyNeed(jobs: readonly { id: string; time: number; need: number }[], starts: Readonly<Record<string, number>>): number[] {
  const end = Math.max(0, ...jobs.map((j) => (starts[j.id] as number) + j.time));
  return Array.from({ length: end }, (_, day) => jobs.reduce((sum, j) => ((starts[j.id] as number) <= day && day < (starts[j.id] as number) + j.time ? sum + j.need : sum), 0));
}
