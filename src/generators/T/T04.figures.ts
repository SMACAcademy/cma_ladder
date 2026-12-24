/**
 * T04 figure templates: factor rating, centre of gravity, sites compared by volume, and trips × distance in a layout.
 * Each `check` takes another route than the build.
 */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { bestLayouts, centreOfGravity, cheapestRanges, loadDistance, sameCost, siteCost, weightedScore, type Flow, type Place, type Site } from '@/engine/operations/location';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, readNumber, rupees, sum } from '../C/costing.shared';
import { ONE_PLACE, PAIRS, UNITS, dec, distinct, drawUntil, pairName, pickFactors, pickSeeker, pickTowns, readFlows, rowDistance, twoMarks, whole } from './T04.shared';

const at = <T>(xs: readonly T[], i: number): T => xs.at(i) as T;
const tableRows = (q: McqQuestion, t = 0) => q.prompt.tables?.[t]?.rows ?? [];

// ---------------------------------------------------------------- c2: factor rating

const oneScore = figureTemplate({
  id: 'T04.weighted-score',
  conceptId: 'c2',
  difficulty: 'easy',
  format: ONE_PLACE,
  build(rng) {
    const s = pickSeeker(rng);
    const { names, weights } = pickFactors(rng);
    const scores = weights.map(() => 5 * rng.int(6, 19));
    if (!distinct(scores)) return null;
    const answer = weightedScore(weights, scores);
    const heavy = weights.indexOf(Math.max(...weights));
    return {
      text: `${s.firm} looks for a site for ${s.plans} and rates each site by four factors. What is the **weighted score** of the site in the table?`,
      tables: [table(['Factor', 'Weight', 'Score (out of 100)'], names.map((n, i) => [n, `${weights[i]}%`, String(scores[i])]))],
      hints: ['Multiply each score by its weight.'],
      working: [{ title: 'Weighted score', text: `${weights.map((w, i) => `${dec(w / 100)} × ${scores[i]}`).join(' + ')} = ${dec(answer, 2)}` }],
      explanation: `Heavy factors count more. The site reaches ${dec(answer, 2)} points out of 100.`,
      answer,
      errors: [
        err(sum(scores) / 4, 'Took the plain average of the scores.', 'The factors do not matter equally. Each score has a weight.', true),
        err(at(scores, heavy), 'Gave the score of the heaviest factor.', 'The other three factors count as well.'),
        err(weightedScore([...weights].reverse(), scores), 'Matched the weights with the wrong factors.', 'Each score goes with the weight in its own row.'),
        err(answer - (at(weights, 3) * at(scores, 3)) / 100, 'Left out the last factor.', 'All four products are added.'),
        err(Math.max(...scores), 'Gave the highest score.', 'The weighted score lies between the lowest and the highest.'),
      ],
    };
  },
  check: (q) => tableRows(q).reduce((t, r) => t + readNumber(r[1]) * readNumber(r[2]), 0) / 100,
});

const ORDERS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]] as const;
const orderOf = (xs: readonly number[]) => ORDERS.find((o) => (xs[o[0]] as number) > (xs[o[1]] as number) && (xs[o[1]] as number) > (xs[o[2]] as number));
const orderText = (o: readonly number[]) => `${'PQR'[o[0] as number]}, then ${'PQR'[o[1] as number]}, then ${'PQR'[o[2] as number]}`;

const ranking = computedTextTemplate({
  id: 'T04.ranking-of-sites',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const s = pickSeeker(rng);
    const got = drawUntil(() => {
      const { names, weights } = pickFactors(rng);
      const sites = [0, 1, 2].map(() => weights.map(() => 5 * rng.int(6, 19)));
      const total = sites.map((x) => weightedScore(weights, x));
      const plain = sites.map((x) => sum(x) / 4);
      const heavy = weights.indexOf(Math.max(...weights));
      const [right, byPlain, byHeavy] = [orderOf(total), orderOf(plain), orderOf(sites.map((x) => x[heavy] as number))];
      const gaps = [Math.abs(at(total, 0) - at(total, 1)), Math.abs(at(total, 1) - at(total, 2)), Math.abs(at(total, 0) - at(total, 2))];
      return right && byPlain && byHeavy && right !== byPlain && right !== byHeavy && byPlain !== byHeavy && Math.min(...gaps) >= 1 ? { names, weights, sites, total, right, byPlain, byHeavy, heavy } : null;
    });
    if (!got) return null;
    const { names, weights, sites, total, right, byPlain, byHeavy, heavy } = got;
    const last = rng.pick(ORDERS.filter((o) => o !== right && o !== byPlain && o !== byHeavy));
    return {
      text: `${s.firm} looks for a site for ${s.plans} and scores three sites out of 100. In which **order** does factor rating put them, the best first?`,
      tables: [table(['Factor', 'Weight', 'Site P', 'Site Q', 'Site R'], names.map((n, i) => [n, `${weights[i]}%`, ...sites.map((x) => String(x[i]))]))],
      hints: ['Work out one weighted score for each site.'],
      working: sites.map((x, k) => ({ title: `Site ${'PQR'[k]}`, text: `${weights.map((w, i) => `${dec(w / 100)} × ${x[i]}`).join(' + ')} = ${dec(at(total, k), 2)}` })),
      explanation: `The weighted scores are ${total.map((x, k) => `${dec(x, 2)} for ${'PQR'[k]}`).join(', ')}.`,
      correct: orderText(right),
      errors: [
        err(orderText(byPlain), 'Added the scores without weights.', 'A high score in a light factor counts for little.', true),
        err(orderText(byHeavy), 'Looked at the heaviest factor only.', `${names[heavy]} has a weight of ${weights[heavy]}%, and the other factors share the rest.`),
        err(orderText(last), 'Made a slip in the products.', `Site ${'PQR'[right[0]]} has the highest weighted score.`),
      ],
    };
  },
  check: (q) => {
    const rows = tableRows(q).map((r) => r.slice(1).map(readNumber));
    const beats = (a: number, b: number) => sum(rows.map((r) => at(r, 0) * (at(r, a + 1) - at(r, b + 1)))) > 0;
    return orderText([0, 1, 2].sort((a, b) => (beats(a, b) ? -1 : 1)));
  },
});

const scoreToDraw = figureTemplate({
  id: 'T04.score-to-draw-level',
  conceptId: 'c2',
  difficulty: 'complex',
  format: UNITS,
  build(rng) {
    const s = pickSeeker(rng);
    const got = drawUntil(() => {
      const { names, weights } = pickFactors(rng);
      const [p, r] = [weights.map(() => 5 * rng.int(8, 18)), weights.map(() => 5 * rng.int(6, 16))];
      const k = rng.int(0, 3);
      const gap = weightedScore(weights, p) - weightedScore(weights, r);
      const need = at(r, k) + gap / (at(weights, k) / 100);
      return gap >= 2 && gap <= 9 && whole(need) && need <= 97 && Math.abs(need - at(p, k)) > 2 ? { names, weights, p, r, k, gap, need } : null;
    });
    if (!got) return null;
    const { names, weights, p, r, k, gap, need } = got;
    const w = at(weights, k);
    return {
      text: `${s.firm} compares two sites for ${s.plans}. The town of site R offers to improve the point **${(names[k] as string).toLowerCase()}**. To which score must it rise there, so that R draws level with P?`,
      tables: [table(['Factor', 'Weight', 'Site P', 'Site R'], names.map((n, i) => [n, `${weights[i]}%`, String(p[i]), String(r[i])]))],
      hints: ['By how many weighted points is R behind?', `One point more in this factor adds ${dec(w / 100)} to the weighted score.`],
      working: [
        { title: 'Weighted scores', text: `P ${dec(weightedScore(weights, p), 2)}, R ${dec(weightedScore(weights, r), 2)}. R is ${dec(gap, 2)} behind.` },
        { title: 'Points needed in the factor', text: `${dec(gap, 2)} ÷ ${dec(w / 100)} = ${count(need - at(r, k))}` },
        { title: 'New score', text: `${r[k]} + ${count(need - at(r, k))} = ${count(need)}` },
      ],
      explanation: `The factor has a weight of ${w}%, so ${dec(gap, 2)} weighted points take ${count(need - at(r, k))} points of score. The score has to rise from ${r[k]} to ${count(need)}.`,
      answer: need,
      errors: [
        err(at(r, k) + gap, 'Added the weighted gap to the score.', `A point of score brings only ${dec(w / 100)} weighted points.`, true),
        err(need - at(r, k), 'Gave the rise and not the new score.', `The site has ${r[k]} points in this factor already.`),
        err(at(p, k), 'Took the score of site P in the same factor.', 'R differs from P in the other factors as well.'),
        ...(at(r, k) + sum(p) - sum(r) <= 100 ? [err(at(r, k) + sum(p) - sum(r), 'Made up the gap of the plain scores.', 'Each factor counts by its weight.')] : []),
        ...(at(p, k) + (100 * gap) / w <= 100 ? [err(at(p, k) + (100 * gap) / w, 'Started from the score of site P.', `The points are added to what site R has now, ${r[k]}.`)] : []),
      ],
    };
  },
  check: (q) => {
    const rows = tableRows(q);
    const name = /point \*\*(.+?)\*\*/.exec(q.prompt.text)?.[1];
    const own = rows.find((r) => (r[0] as string).toLowerCase() === name) as string[];
    const others = rows.filter((r) => r !== own).reduce((t, r) => t + readNumber(r[1]) * (readNumber(r[2]) - readNumber(r[3])), 0);
    return readNumber(own[2]) + others / readNumber(own[1]);
  },
});

// ---------------------------------------------------------------- c3: centre of gravity

const mapTable = (towns: readonly string[], ps: readonly Place[], what = 'Load (tonnes a month)') =>
  table(['Town', 'East, x (km)', 'North, y (km)', what], ps.map((p, i) => [towns[i] as string, String(p.x), String(p.y), count(p.load)]));
const readPlaces = (q: McqQuestion): Place[] => tableRows(q).map((r) => ({ x: readNumber(r[1]), y: readNumber(r[2]), load: readNumber(r[3]) }));
const pickPlaces = (rng: Rng, n: number): Place[] => Array.from({ length: n }, () => ({ x: 5 * rng.int(2, 38), y: 5 * rng.int(2, 38), load: 50 * rng.int(2, 16) }));

const oneCoordinate = figureTemplate({
  id: 'T04.centre-of-gravity',
  conceptId: 'c3',
  difficulty: 'easy',
  format: ONE_PLACE,
  build(rng) {
    const s = pickSeeker(rng);
    const towns = pickTowns(rng, 4);
    const ps = pickPlaces(rng, 4);
    const east = rng.bool();
    const c = centreOfGravity(ps);
    const own = ps.map((p) => (east ? p.x : p.y));
    const [answer, crossed] = east ? [c.x, c.y] : [c.y, c.x];
    if (!distinct(own) || Math.abs(sum(own) / 4 - answer) < 3 || Math.abs(crossed - answer) < 2) return null;
    const heavy = ps.reduce((b, p, i) => (p.load > at(ps, b).load ? i : b), 0);
    return {
      text: `${s.firm} supplies four towns from one warehouse. It wants to put the warehouse at the centre of gravity of the loads. What is the **${east ? 'x' : 'y'}-coordinate** of this point, in km?`,
      tables: [mapTable(towns, ps)],
      hints: [`Multiply each ${east ? 'x' : 'y'} by its load.`],
      working: [
        { title: 'Load × distance', text: `${ps.map((p, i) => `${count(p.load)} × ${own[i]}`).join(' + ')} = ${count(ps.reduce((t, p, i) => t + p.load * at(own, i), 0))}` },
        { title: 'Total load', text: `${ps.map((p) => count(p.load)).join(' + ')} = ${count(c.load)}` },
        { title: 'Centre', text: `${count(ps.reduce((t, p, i) => t + p.load * at(own, i), 0))} ÷ ${count(c.load)} = ${dec(answer, 1)}` },
      ],
      explanation: `Towns with large loads pull the point towards them. It lies at ${east ? 'x' : 'y'} = ${dec(answer, 1)} km.`,
      answer,
      errors: [
        err(sum(own) / 4, 'Took the plain average of the coordinates.', 'A town with a large load counts more than one with a small load.', true),
        err(crossed, `Worked out the ${east ? 'y' : 'x'}-coordinate.`, `The question asks for ${east ? 'x, the distance to the east' : 'y, the distance to the north'}.`),
        err(at(own, heavy), 'Went to the town with the largest load.', 'The other towns pull as well.'),
        err((Math.max(...own) + Math.min(...own)) / 2, 'Took the middle between the two outer towns.', 'All four towns count, by their loads.'),
      ],
    };
  },
  check: (q) => {
    const ps = readPlaces(q);
    const key = q.prompt.text.includes('**x-coordinate**') ? 'x' : 'y';
    // Shift from the first town by the shares of the loads.
    const load = sum(ps.map((p) => p.load));
    return ps.reduce((t, p) => t + ((p[key] - at(ps, 0)[key]) * p.load) / load, at(ps, 0)[key]);
  },
});

const newTown = figureTemplate({
  id: 'T04.centre-moves-with-a-new-town',
  conceptId: 'c3',
  difficulty: 'medium',
  format: ONE_PLACE,
  build(rng) {
    const s = pickSeeker(rng);
    const [town] = pickTowns(rng, 1);
    const [x, load, nx, nload] = [5 * rng.int(8, 30), 100 * rng.int(9, 30), 5 * rng.int(4, 44), 100 * rng.int(3, 12)];
    if (Math.abs(nx - x) < 40) return null;
    const answer = (x * load + nx * nload) / (load + nload);
    return {
      text: `The warehouse of ${s.firm} stands at the centre of gravity of its loads, at x = ${x} km. The loads add up to ${count(load)} tonnes a month. From next year on, the town of ${town} at x = ${nx} km will take ${count(nload)} tonnes a month as well. All other loads stay the same. Where is the new **x-coordinate** of the centre, in km?`,
      hints: ['Treat all the present loads as one load that sits at the present centre.'],
      working: [
        { title: 'Load × distance', text: `${count(load)} × ${x} + ${count(nload)} × ${nx} = ${count(x * load + nx * nload)}` },
        { title: 'New centre', text: `${count(x * load + nx * nload)} ÷ ${count(load + nload)} = ${dec(answer, 1)}` },
      ],
      explanation: `The new town pulls the centre from ${x} km towards ${nx} km, by its share of the new total load: to ${dec(answer, 1)} km.`,
      answer,
      errors: [
        err((x + nx) / 2, 'Took the middle between the old centre and the new town.', `The old centre stands for ${count(load)} tonnes and the town for ${count(nload)}.`, true),
        err(x + ((nx - x) * nload) / load, 'Divided by the old load only.', 'The new load belongs in the total as well.'),
        err((x * nload + nx * load) / (load + nload), 'Exchanged the two loads.', `The ${count(load)} tonnes sit at the old centre.`),
        err(x - ((nx - x) * nload) / (load + nload), 'Moved the centre the wrong way.', 'A new load pulls the centre towards itself.'),
        err(x, 'Left the centre where it was.', 'It would stay only if the new town lay on the same x.'),
      ],
    };
  },
  check: (q) => {
    const [x, load, nx, nload] = [/centre of gravity of its loads, at x = (\d+)/, /add up to ([\d,]+)/, /town of [A-Za-z ]+ at x = (\d+)/, /will take ([\d,]+)/].map((r) => grab(q, r)) as [number, number, number, number];
    return x + ((nx - x) * nload) / (load + nload);
  },
});

const square = (a: { x: number; y: number }, b: { x: number; y: number }) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
const nearestTo = (ps: readonly { x: number; y: number }[], c: { x: number; y: number }) => {
  const d = ps.map((p) => square(p, c));
  const order = [...d.keys()].sort((i, j) => at(d, i) - at(d, j));
  // Clear by at least 3 km, so that rounding cannot change the answer.
  return Math.sqrt(at(d, at(order, 1))) - Math.sqrt(at(d, at(order, 0))) > 3 ? at(order, 0) : null;
};
const nearestPlot = computedTextTemplate({
  id: 'T04.plot-nearest-to-the-centre',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const s = pickSeeker(rng);
    const towns = pickTowns(rng, 3);
    const got = drawUntil(() => {
      const ps = pickPlaces(rng, 3);
      const c = centreOfGravity(ps);
      const mean = { x: sum(ps.map((p) => p.x)) / 3, y: sum(ps.map((p) => p.y)) / 3 };
      const plots = [0, 1, 2, 3].map(() => ({ x: 5 * rng.int(4, 34), y: 5 * rng.int(4, 34) }));
      const heavy = ps.reduce((b, p) => (p.load > b.load ? p : b));
      const [right, byMean, byHeavy] = [nearestTo(plots, c), nearestTo(plots, mean), nearestTo(plots, heavy)];
      return right !== null && byMean !== null && byHeavy !== null && new Set([right, byMean, byHeavy]).size === 3 && whole(c.x * 10, c.y * 10) && square(at(plots, right), c) < 900 ? { ps, c, mean, plots, right, byMean, byHeavy } : null;
    });
    if (!got) return null;
    const { ps, c, mean, plots, right, byMean, byHeavy } = got;
    const last = [0, 1, 2, 3].find((i) => ![right, byMean, byHeavy].includes(i)) as number;
    const name = (i: number) => `Plot ${i + 1}, at (${at(plots, i).x}, ${at(plots, i).y})`;
    return {
      text: `${s.firm} supplies three towns. Four plots are for sale. Which plot lies **nearest to the centre of gravity** of the loads, in a straight line?`,
      tables: [mapTable(towns, ps), table(['Plot', 'x (km)', 'y (km)'], plots.map((p, i) => [`Plot ${i + 1}`, String(p.x), String(p.y)]))],
      hints: ['Find both coordinates of the centre first.', 'Then compare x² + y² of the differences.'],
      working: [
        { title: 'Centre, x', text: `(${ps.map((p) => `${count(p.load)} × ${p.x}`).join(' + ')}) ÷ ${count(c.load)} = ${dec(c.x, 1)}` },
        { title: 'Centre, y', text: `(${ps.map((p) => `${count(p.load)} × ${p.y}`).join(' + ')}) ÷ ${count(c.load)} = ${dec(c.y, 1)}` },
        { title: 'Distance of the plots', text: plots.map((p, i) => `Plot ${i + 1}: ${dec(Math.sqrt(square(p, c)), 1)} km`).join('; ') },
      ],
      explanation: `The centre lies at (${dec(c.x, 1)}, ${dec(c.y, 1)}). Plot ${right + 1} is ${dec(Math.sqrt(square(at(plots, right), c)), 1)} km away from it, less than any other.`,
      correct: name(right),
      errors: [
        err(name(byMean), 'Left the loads out.', `The plain averages, (${dec(mean.x, 1)}, ${dec(mean.y, 1)}), treat a small town like a large one.`, true),
        err(name(byHeavy), 'Went to the town with the largest load.', 'The other two towns pull the centre as well.'),
        err(name(last), 'Did not measure all four plots.', `Plot ${right + 1} is nearer to (${dec(c.x, 1)}, ${dec(c.y, 1)}).`),
      ],
    };
  },
  check: (q) => {
    const c = centreOfGravity(readPlaces(q));
    let best = { name: '', d: Infinity };
    for (const r of tableRows(q, 1)) {
      const d = Math.hypot(readNumber(r[1]) - c.x, readNumber(r[2]) - c.y);
      if (d < best.d) best = { name: `${r[0]}, at (${r[1]}, ${r[2]})`, d };
    }
    return best.name;
  },
});

// ---------------------------------------------------------------- c4: cost and volume

const LAKH = 1e5;
const pickSites = (rng: Rng, n: number): Site[] => {
  const out: Site[] = [{ fixed: LAKH * rng.int(8, 20), variable: 10 * rng.int(9, 16) }];
  for (let i = 1; i < n; i++) out.push({ fixed: at(out, i - 1).fixed + LAKH * rng.int(4, 15), variable: at(out, i - 1).variable - 10 * rng.int(1, 4) });
  return out;
};
const siteTable = (names: readonly string[], sites: readonly Site[]) => table(['Site', 'Fixed cost a year', 'Variable cost of a unit'], sites.map((s, i) => [names[i] as string, rupees(s.fixed), rupees(s.variable)]));
const readSites = (q: McqQuestion): Site[] => tableRows(q).map((r) => ({ fixed: readNumber(r[1]), variable: readNumber(r[2]) }));

const cheapestCost = figureTemplate({
  id: 'T04.cost-at-the-cheapest-site',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const s = pickSeeker(rng);
    const got = drawUntil(() => {
      const sites = pickSites(rng, 3);
      const v = 1000 * rng.int(8, 60);
      const cost = sites.map((x) => siteCost(x, v));
      return distinct(cost) && at(sites, 2).variable > 0 ? { sites, v, cost, best: cost.indexOf(Math.min(...cost)) } : null;
    });
    if (!got) return null;
    const { v, best } = got;
    const order = rng.shuffle([0, 1, 2]);
    const sites = order.map((i) => at(got.sites, i));
    const cost = order.map((i) => at(got.cost, i));
    const k = order.indexOf(best);
    const lowFixed = order.indexOf(0);
    const lowVar = order.indexOf(2);
    const trap = lowFixed === k ? lowVar : lowFixed;
    const site = at(sites, k);
    return {
      text: `${s.firm} compares three sites for ${s.plans}. It expects to make ${count(v)} units a year. What does a year cost at the **cheapest** site?`,
      tables: [siteTable(['P', 'Q', 'R'], sites)],
      hints: ['Work out the total cost of all three sites at this volume.'],
      working: sites.map((x, i) => ({ title: `Site ${'PQR'[i]}`, text: `${rupees(x.fixed)} + ${count(v)} × ${rupees(x.variable)} = ${rupees(at(cost, i))}` })),
      explanation: `At ${count(v)} units, site ${'PQR'[k]} is the cheapest, with ${rupees(at(cost, k))} a year.`,
      answer: at(cost, k),
      errors: [
        err(at(cost, trap), trap === lowFixed ? 'Took the site with the lowest fixed cost.' : 'Took the site with the lowest variable cost.', `At ${count(v)} units, fixed and variable cost together are lower at site ${'PQR'[k]}.`, true),
        err(site.variable * v, 'Left out the fixed cost.', `Site ${'PQR'[k]} has to bear ${rupees(site.fixed)} a year as well.`),
        err(at(sites, lowFixed).fixed + at(sites, lowVar).variable * v, 'Joined the lowest fixed cost with the lowest variable cost.', 'No single site has both.'),
        ...[0, 1, 2].filter((i) => i !== k && i !== trap).map((i) => err(at(cost, i), `Took site ${'PQR'[i]}.`, `Site ${'PQR'[k]} costs less at this volume.`)),
      ],
    };
  },
  check: (q) => {
    const v = grab(q, /make ([\d,]+) units/);
    return Math.min(...readSites(q).map((s) => s.variable * v + s.fixed));
  },
});

const levelVolume = figureTemplate({
  id: 'T04.volume-where-two-sites-cost-the-same',
  conceptId: 'c4',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const s = pickSeeker(rng);
    const [a, b] = pickSites(rng, 2) as [Site, Site];
    const answer = sameCost(a, b);
    if (!whole(answer)) return null;
    const flip = rng.bool();
    const [p, q] = flip ? [b, a] : [a, b];
    return {
      text: `${s.firm} can put up ${s.plans} at site P or at site Q. At **which yearly volume** do both sites cost the same?`,
      tables: [siteTable(['P', 'Q'], [p, q])],
      hints: ['What does one site cost more in fixed cost, and what does it save on each unit?'],
      working: [
        { title: 'Extra fixed cost', text: `${rupees(b.fixed)} − ${rupees(a.fixed)} = ${rupees(b.fixed - a.fixed)}` },
        { title: 'Saved on each unit', text: `${rupees(a.variable)} − ${rupees(b.variable)} = ${rupees(a.variable - b.variable)}` },
        { title: 'Volume', text: `${rupees(b.fixed - a.fixed)} ÷ ${rupees(a.variable - b.variable)} = ${count(answer)}` },
      ],
      explanation: `Below ${count(answer)} units, site ${flip ? 'Q' : 'P'} with its lower fixed cost is cheaper. Above, site ${flip ? 'P' : 'Q'} is cheaper.`,
      answer,
      errors: [
        err((a.fixed + b.fixed) / (a.variable + b.variable), 'Added where the difference is needed.', 'The sites are compared, so only the differences count.', true),
        err(a.fixed / a.variable, `Divided the costs of site ${flip ? 'Q' : 'P'} by each other.`, 'That says nothing about the other site.'),
        err(b.fixed / b.variable, `Divided the costs of site ${flip ? 'P' : 'Q'} by each other.`, 'That says nothing about the other site.'),
        err(b.fixed / (a.variable - b.variable), 'Took the whole fixed cost of the dearer site.', `Site ${flip ? 'Q' : 'P'} has a fixed cost as well. Only the extra has to be earned back.`),
        err((b.fixed - a.fixed) / b.variable, 'Divided by one variable cost.', 'Only the difference of the two is saved on a unit.'),
      ],
    };
  },
  check: (q) => {
    const [p, r] = readSites(q) as [Site, Site];
    // On the way from nil, the gap of the fixed costs shrinks by the same amount with each unit.
    return Math.abs(p.fixed - r.fixed) / Math.abs(p.variable - r.variable);
  },
});

const middleRange = computedTextTemplate({
  id: 'T04.range-of-the-middle-site',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const s = pickSeeker(rng);
    const got = drawUntil(() => {
      const sites = pickSites(rng, 3);
      const r = cheapestRanges(sites);
      if (r.length !== 3) return null;
      const [low, high] = [at(r, 1).from, at(r, 2).from];
      const outer = sameCost(at(sites, 0), at(sites, 2));
      return whole(low / 50, high / 50) && high - low > 2000 && at(sites, 2).variable > 0 ? { sites, low, high, outer } : null;
    });
    if (!got) return null;
    const { low, high } = got;
    const outer = Math.round(got.outer);
    const order = rng.shuffle([0, 1, 2]);
    const sites = order.map((i) => at(got.sites, i));
    const name = (i: number) => 'PQR'[order.indexOf(i)] as string;
    const [a, b, c] = got.sites as [Site, Site, Site];
    const between = (x: number, y: number) => `From ${count(x)} to ${count(y)} units`;
    return {
      text: `${s.firm} compares three sites for ${s.plans}. For **which yearly volumes** is site ${name(1)} the cheapest?`,
      tables: [siteTable(['P', 'Q', 'R'], sites)],
      conventions: ['Volumes are rounded to whole units. At a limit, two sites cost the same.'],
      hints: ['Put the sites in order of their fixed cost.', 'Compare each site with the next one in this order.'],
      working: [
        { title: `Sites ${name(0)} and ${name(1)}`, text: `(${rupees(b.fixed)} − ${rupees(a.fixed)}) ÷ (${rupees(a.variable)} − ${rupees(b.variable)}) = ${count(low)}` },
        { title: `Sites ${name(1)} and ${name(2)}`, text: `(${rupees(c.fixed)} − ${rupees(b.fixed)}) ÷ (${rupees(b.variable)} − ${rupees(c.variable)}) = ${count(high)}` },
      ],
      explanation: `Up to ${count(low)} units, ${name(0)} is the cheapest. From ${count(high)} units on, it is ${name(2)}. In between, it is ${name(1)}.`,
      correct: between(low, high),
      errors: [
        err(between(low, outer), `Took the volume at which ${name(0)} and ${name(2)} cost the same as a limit.`, `At ${count(outer)} units, ${name(1)} is cheaper than both. This crossing has no meaning.`, true),
        err(between(outer, high), `Let the range begin where ${name(0)} and ${name(2)} cost the same.`, `${name(1)} is cheaper than ${name(0)} from ${count(low)} units on.`),
        err(`From ${count(high)} units on`, `Took ${name(1)} for the site of large volumes.`, `${name(2)} has the lowest variable cost, so it wins there.`),
      ],
    };
  },
  check: (q) => {
    const sites = readSites(q);
    const k = 'PQR'.indexOf(/is site ([PQR]) the/.exec(q.prompt.text)?.[1] as string);
    const own = at(sites, k);
    let [low, high] = [0, Infinity];
    for (const x of sites) {
      if (x.fixed < own.fixed) low = Math.max(low, (own.fixed - x.fixed) / (x.variable - own.variable));
      if (x.fixed > own.fixed) high = Math.min(high, (x.fixed - own.fixed) / (own.variable - x.variable));
    }
    return `From ${count(low)} to ${count(high)} units`;
  },
});

// ---------------------------------------------------------------- c7: trips × distance

interface Hall { firm: string; d: string[]; flows: Flow[]; metres: number }
const pickHall = (rng: Rng, routes = 4): Hall => {
  const s = pickSeeker(rng);
  const pairs = rng.shuffle(PAIRS).slice(0, routes).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  return { firm: s.firm, d: [...s.departments], flows: pairs.map(([a, b]) => ({ a, b, trips: 5 * rng.int(2, 30) })), metres: 5 * rng.int(2, 6) };
};
const tripTable = (h: Hall) => table(['Between', 'Trips a day'], h.flows.map((f) => [pairName(h.d, f), String(f.trips)]));
const rowText = (d: readonly string[], slot: readonly number[]) => slot.map((_, room) => d[slot.indexOf(room)] as string).join(', ');
const RULE = (m: number) => `The rooms lie in a row. From the middle of a room to the middle of the next it is ${m} m.`;
const hallOf = (q: McqQuestion): { d: string[]; metres: number; flows: Flow[] } => {
  const d = [...new Set(tableRows(q).flatMap((r) => (r[0] as string).split(' – ')))];
  return { d, metres: readNumber(/the next it is (\d+) m/.exec(q.conventions.join(' '))?.[1]), flows: readFlows(d, tableRows(q)) };
};
const stepsText = (h: Hall, slot: readonly number[]) => h.flows.map((f) => `${pairName(h.d, f)}: ${f.trips} × ${rowDistance(h.metres)(at(slot, f.a), at(slot, f.b))}`).join('; ');

const metresADay = figureTemplate({
  id: 'T04.metres-a-day',
  conceptId: 'c7',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const h = pickHall(rng, 3);
    const slot = rng.shuffle([0, 1, 2, 3]);
    const go = rowDistance(h.metres);
    const answer = loadDistance(h.flows, slot, go);
    const used = new Set(h.flows.flatMap((f) => [f.a, f.b]));
    if (used.size < 4 || answer === sum(h.flows.map((f) => f.trips)) * h.metres) return null;
    const ways = h.flows.map((f) => go(at(slot, f.a), at(slot, f.b)));
    const trips = sum(h.flows.map((f) => f.trips));
    return {
      text: `In the hall of ${h.firm}, the rooms from left to right are: ${rowText(h.d, slot)}. How many **metres a day** are covered between them?`,
      tables: [tripTable(h)],
      conventions: [RULE(h.metres)],
      hints: ['How many rooms apart are the two departments of each route?'],
      working: [{ title: 'Trips × metres', text: stepsText(h, slot) }, { title: 'Together', text: `${h.flows.map((f, i) => count(f.trips * at(ways, i))).join(' + ')} = ${count(answer)} m` }],
      explanation: `Each route counts with its trips and its distance: ${count(answer)} m a day.`,
      answer,
      errors: [
        err(trips * h.metres, 'Treated all rooms as neighbours.', 'Some of the departments lie two or three rooms apart.', true),
        err((trips * sum(ways)) / 3, 'Multiplied all trips by the average distance.', 'Each route has trips and a distance of its own.'),
        err(answer * 2, 'Counted each trip twice.', 'The table gives the trips between two rooms, whichever way they go.'),
        err(answer - Math.min(...h.flows.map((f, i) => f.trips * at(ways, i))), 'Left out one route.', 'All three routes are added.'),
        err(sum(h.flows.map((f) => f.trips * h.metres * (Math.abs(at(slot, f.a) - at(slot, f.b)) + 1))), 'Counted the rooms and not the steps between them.', 'Neighbours are one step apart, not two.'),
      ],
    };
  },
  check: (q) => {
    const row = (/left to right are: (.+?)\. How/.exec(q.prompt.text)?.[1] as string).split(', ');
    const m = readNumber(/the next it is (\d+) m/.exec(q.conventions.join(' '))?.[1]);
    return tableRows(q).reduce((t, r) => {
      const [a, b] = (r[0] as string).split(' – ') as [string, string];
      return t + readNumber(r[1]) * Math.abs(row.indexOf(a) - row.indexOf(b)) * m;
    }, 0);
  },
});

const bestRow = computedTextTemplate({
  id: 'T04.best-order-of-rooms',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const got = drawUntil(() => {
      const h = pickHall(rng);
      const go = rowDistance(h.metres);
      const best = bestLayouts(4, h.flows, go);
      if (best.slots.length !== 2) return null;
      // The order of the work, as it is listed, is the usual first guess.
      const listed = [0, 1, 2, 3];
      const cost = loadDistance(h.flows, listed, go);
      return cost > best.cost * 1.04 ? { h, go, best, listed, cost } : null;
    });
    if (!got) return null;
    const { h, go, best, listed } = got;
    const right = rng.pick(best.slots);
    const text = (slot: readonly number[]) => rowText(h.d, slot);
    const mirror = (slot: readonly number[]) => slot.map((x) => 3 - x);
    const taken = new Set([text(right), text(mirror(right)), text(listed), text(mirror(listed))]);
    const others: number[][] = [];
    // An exchange of two rooms in the best plan gives a near miss.
    for (const [a, b] of rng.shuffle(PAIRS)) {
      const slot = right.map((x) => (x === a ? b : x === b ? a : x));
      if (others.length < 2 && !taken.has(text(slot))) {
        others.push(slot);
        taken.add(text(slot)).add(text(mirror(slot)));
      }
    }
    if (others.length < 2) return null;
    const metres = (slot: readonly number[]) => count(loadDistance(h.flows, slot, go));
    return {
      text: `${h.firm} can place its four departments in a row in any order. Which of these orders needs the **fewest metres a day**?`,
      tables: [tripTable(h)],
      conventions: [RULE(h.metres)],
      hints: ['Which departments should be neighbours?', 'Work out trips × distance for each of the four orders.'],
      working: [
        { title: text(right), text: `${stepsText(h, right)}. Together ${metres(right)} m.` },
        ...[listed, ...others].map((x) => ({ title: text(x), text: `${metres(x)} m` })),
      ],
      explanation: `With ${text(right)}, ${metres(right)} m are covered a day. No other order of the four rooms does better.`,
      correct: text(right),
      errors: [
        err(text(listed), 'Put the rooms in the order of the work.', `It needs ${metres(listed)} m. What counts is how many trips there are between two rooms.`, true),
        ...others.map((x) => err(text(x), 'Stopped one exchange before the best order.', `This order needs ${metres(x)} m a day, against ${metres(right)} m.`)),
      ],
    };
  },
  check: (q) => {
    const { metres } = hallOf(q);
    const cost = (order: string) => {
      const row = order.split(', ');
      return tableRows(q).reduce((t, r) => {
        const [a, b] = (r[0] as string).split(' – ') as [string, string];
        return t + readNumber(r[1]) * Math.abs(row.indexOf(a) - row.indexOf(b)) * metres;
      }, 0);
    };
    return q.options.map((o) => o.text).sort((a, b) => cost(a) - cost(b))[0] as string;
  },
});

const exchange = figureTemplate({
  id: 'T04.saving-by-an-exchange',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const rate = rng.int(2, 9);
    const days = 50 * rng.int(5, 6);
    const got = drawUntil(() => {
      const h = pickHall(rng);
      const slot = rng.shuffle([0, 1, 2, 3]);
      const go = rowDistance(h.metres);
      const [a, b] = rng.pick(PAIRS);
      const then = slot.map((x, i) => (i === a ? at(slot, b) : i === b ? at(slot, a) : x));
      const [before, after] = [loadDistance(h.flows, slot, go), loadDistance(h.flows, then, go)];
      return before - after >= 500 && whole(((before - after) * rate * days) / 1000) ? { h, slot, then, a, b, before, after } : null;
    });
    if (!got) return null;
    const { h, slot, then, a, b, before, after } = got;
    const year = (m: number) => (m * rate * days) / 1000;
    const go = rowDistance(h.metres);
    // Only the busiest route of the two departments is looked at.
    const busy = h.flows.filter((f) => [a, b].includes(f.a) || [a, b].includes(f.b)).map((f) => f.trips * (go(at(slot, f.a), at(slot, f.b)) - go(at(then, f.a), at(then, f.b))));
    return {
      text: `At ${h.firm}, the rooms from left to right are: ${rowText(h.d, slot)}. **${h.d[a]} and ${h.d[b]} change places.** A trolley costs ${rupees(rate)} for each 1,000 m, and the works runs on ${days} days a year. What is saved **in a year**?`,
      tables: [tripTable(h)],
      conventions: [RULE(h.metres)],
      hints: ['Work out the metres of a day before and after the exchange.'],
      working: [
        { title: 'Before', text: `${stepsText(h, slot)}. Together ${count(before)} m.` },
        { title: 'After', text: `${stepsText(h, then)}. Together ${count(after)} m.` },
        { title: 'Saving in a year', text: `${count(before - after)} ÷ 1,000 × ${rupees(rate)} × ${days} = ${rupees(year(before - after))}` },
      ],
      explanation: `The exchange saves ${count(before - after)} m a day, or ${rupees(year(before - after))} a year. Some routes may get longer, so all of them have to be counted.`,
      answer: year(before - after),
      errors: [
        err(year(Math.max(...busy)), 'Looked only at the route that gains most.', 'The exchange changes the other routes of the two departments as well.', true),
        err(year(after), 'Gave the cost after the exchange.', 'The saving is the difference between before and after.'),
        err(year(before), 'Gave the cost before the exchange.', 'The saving is the difference between before and after.'),
        err(year(before - after) * 2, 'Counted each trip twice.', 'The table gives the trips between two rooms, whichever way they go.'),
        err(year((before + after) / 2), 'Took the average of the two costs.', 'The saving is their difference.'),
        err(year(before - after) / 2, 'Took half of the saving.', 'Each trip in the table counts in full.'),
      ],
    };
  },
  check: (q) => {
    const { metres } = hallOf(q);
    const row = (/left to right are: (.+?)\. \*\*/.exec(q.prompt.text)?.[1] as string).split(', ');
    const [, a, b] = /\*\*(\w+) and (\w+) change/.exec(q.prompt.text) as unknown as [string, string, string];
    const after = row.map((d) => (d === a ? b : d === b ? a : d));
    const saved = tableRows(q).reduce((t, r) => {
      const [x, y] = (r[0] as string).split(' – ') as [string, string];
      const way = (list: string[]) => Math.abs(list.indexOf(x) - list.indexOf(y));
      return t + readNumber(r[1]) * (way(row) - way(after));
    }, 0);
    return (saved * metres * (amounts(q)[0] as number) * grab(q, /runs on (\d+) days/)) / 1000;
  },
});

export const figureTemplates: Template[] = [
  oneScore, ranking, scoreToDraw, oneCoordinate, newTown, nearestPlot, cheapestCost, levelVolume, middleRange, metresADay, exchange, bestRow,
].map(twoMarks);
