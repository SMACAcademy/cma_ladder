/** Location and layout: factor rating, centre of gravity, cost of sites by volume, and loads carried between departments. */

export const weightedScore = (weights: readonly number[], scores: readonly number[]): number => weights.reduce((t, w, i) => t + (w * (scores[i] as number)) / 100, 0);

export interface Place { x: number; y: number; load: number }
/** The point whose coordinates are the averages of the places, weighted by their loads. */
export function centreOfGravity(places: readonly Place[]): { x: number; y: number; load: number } {
  const load = places.reduce((t, p) => t + p.load, 0);
  return { x: places.reduce((t, p) => t + p.x * p.load, 0) / load, y: places.reduce((t, p) => t + p.y * p.load, 0) / load, load };
}

export interface Site { fixed: number; variable: number }
export const siteCost = (s: Site, volume: number): number => s.fixed + s.variable * volume;
/** Volume at which two sites cost the same. */
export const sameCost = (a: Site, b: Site): number => (b.fixed - a.fixed) / (a.variable - b.variable);
/** The cheapest site from nil upwards: which one, and from which volume on. A site that is never cheapest does not appear. */
export function cheapestRanges(sites: readonly Site[]): { site: number; from: number }[] {
  const start = sites.reduce((b, s, i) => { const t = sites[b] as Site; return s.fixed < t.fixed || (s.fixed === t.fixed && s.variable < t.variable) ? i : b; }, 0);
  const out = [{ site: start, from: 0 }];
  for (;;) {
    const now = out[out.length - 1] as { site: number; from: number };
    const a = sites[now.site] as Site;
    const next = sites
      .map((s, i) => ({ site: i, from: s.variable < a.variable ? sameCost(a, s) : Infinity, variable: s.variable }))
      .filter((n) => Number.isFinite(n.from))
      .sort((p, q) => p.from - q.from || p.variable - q.variable)[0];
    if (!next) return out;
    out.push({ site: next.site, from: next.from });
  }
}

export interface Flow { a: number; b: number; trips: number }
/** Trips × distance, added up. `slot[d]` is the room of department d, `distance` the metres between two rooms. */
export const loadDistance = (flows: readonly Flow[], slot: readonly number[], distance: (p: number, q: number) => number): number =>
  flows.reduce((t, f) => t + f.trips * distance(slot[f.a] as number, slot[f.b] as number), 0);

export function permutations(n: number): number[][] {
  if (n === 0) return [[]];
  return permutations(n - 1).flatMap((p) => Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)]));
}
/** All arrangements of n departments in n rooms with the smallest trips × distance. */
export function bestLayouts(n: number, flows: readonly Flow[], distance: (p: number, q: number) => number): { cost: number; slots: number[][] } {
  const all = permutations(n).map((slot) => ({ slot, cost: loadDistance(flows, slot, distance) }));
  const cost = Math.min(...all.map((x) => x.cost));
  return { cost, slots: all.filter((x) => x.cost === cost).map((x) => x.slot) };
}
