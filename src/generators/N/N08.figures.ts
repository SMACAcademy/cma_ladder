/**
 * N08 figure templates: odds in a two by two game, expected pay-offs, games cut down by dominance, games read off a
 * graph, and the figures around a linear programme. Each `check` tries the shares per cent by per cent on the printed table.
 */
import { againstColumns, againstRows, maximin, minimax, part, rowLows, saddles, solveTwo, type PayOffs } from '@/engine/operations/games';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, computedTextTemplate, err, figureTemplate, grab } from '../C/costing.shared';
import { PLAY, at, colNames, drawGame, findGame, noTies, opening, payTable, pickRivals, readGame, readSigned, rivalsOf, rowNames, sg, twoMarks, uniq, type Rivals } from './N07.shared';
import { Fraction, NEXT, drawLines, drawReduced, drawTwo, num, pct, searchMix, searchValue, val, whole } from './N08.shared';

const diff = (a: number, b: number) => Math.abs(a - b);
const oddsText = (r: Rivals, m: PayOffs) => {
  const [[a, b], [c, d]] = m as [[number, number], [number, number]];
  return `Odds of ${at(r.rows, 0)}: difference in the other row, ${diff(c, d)}. Odds of ${at(r.rows, 1)}: ${diff(a, b)}. Sum ${diff(a, b) + diff(c, d)}.`;
};
/** Per cent by per cent: the shares of the first of two rows for which the lowest expected figure is highest. */
const bestShare = (m: PayOffs): number => {
  let [top, share] = [-Infinity, 0];
  for (let k = 0; k <= 100; k++) {
    const low = Math.min(...againstColumns(m, [new Fraction(k, 100), new Fraction(100 - k, 100)]).map(num));
    if (low > top + 1e-9) [top, share] = [low, k];
  }
  return share;
};
/** `err` with the key mistake chosen while the question is built. */
const slip = (value: string, mistake: string, why: string, key: boolean) => (key ? err(value, mistake, why, true) : err(value, mistake, why));
const turned = (m: PayOffs): number[][] => at(m, 0).map((_, c) => m.map((r) => 0 - at(r, c)));
const mixes = (rng: Rng, parts: number): Fraction[] => {
  const cuts = parts === 2 ? [rng.int(2, 8)] : [rng.int(1, 4), rng.int(1, 4)];
  return [...cuts, 10 - cuts.reduce((a, b) => a + b, 0)].map((n) => new Fraction(n * 10, 100));
};

// ---------------------------------------------------------------- c1: fixed or mixed?

const fixedOrMixed = computedTextTemplate({
  id: 'N08.fixed-or-mixed',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const r = pickRivals(rng);
    const want = rng.int(0, 2);
    const m = findGame(rng, (g) => drawGame(g, 2, 2, -6, 15), (g) => {
      if (new Set(g.flat()).size < 4) return false;
      const s = saddles(g);
      return want === 2 ? s.length === 0 : s.length === 1 && s[0]?.row === want;
    });
    if (!m) return null;
    const [lows, s] = [rowLows(m), saddles(m)[0]];
    const [low, high] = [maximin(m), minimax(m)];
    const good = lows.indexOf(low);
    const MIX = 'It should mix both choices by chance';
    const EQUAL = 'It should change between them week by week';
    const only = (i: number) => `It should always take ${at(r.rows, i)}`;
    return {
      text: `${opening(r)}\n\nThe game is played every week. What should ${r.A} do?`,
      tables: [payTable(r, m)],
      conventions: [PLAY(r)],
      hints: ['Compare the highest row low with the lowest column high.'],
      working: [{ title: 'Maximin', text: `Row lows ${sg(at(lows, 0))} and ${sg(at(lows, 1))}: maximin ${sg(low)}` }, { title: 'Minimax', text: `Column highs ${sg(Math.max(at(at(m, 0), 0), at(at(m, 1), 0)))} and ${sg(Math.max(at(at(m, 0), 1), at(at(m, 1), 1)))}: minimax ${sg(high)}` }],
      explanation: s ? `Maximin and minimax are both ${sg(low)}, so there is a saddle point. ${at(r.rows, s.row)} is the best fixed choice. A mix would be sure of less.` : `The maximin is ${sg(low)} and the minimax ${sg(high)}. There is no saddle point, so any fixed choice could be answered by ${r.B}. A mix by chance brings more than ${sg(low)} on average.`,
      correct: s ? only(s.row) : MIX,
      errors: s
        ? [err(MIX, 'Mixed without looking for a saddle point.', `There is a saddle point at ${sg(low)}, so one fixed choice is best.`, true), err(only(1 - s.row), 'Took the row that is not safe.', `Its low is only ${sg(at(lows, 1 - s.row))}.`), err(EQUAL, 'Gave both rows the same share in a fixed order.', 'The better row would be missing every second week.')]
        : [err(only(good), 'Stopped at the maximin.', `It is sure of ${sg(low)} only. With a mix it gets more on average.`, true), err(only(1 - good), 'Took the row with the lower low.', `${r.B} can bring it down to ${sg(at(lows, 1 - good))}.`), err(EQUAL, 'Took a fixed order for a mix.', `${r.B} could foresee each week and answer it.`)],
    };
  },
  check: (q) => {
    const m = readGame(q);
    const cells = m.flatMap((row, i) => row.flatMap((v, j) => (row.every((x) => x >= v) && m.every((x) => at(x, j) <= v) ? [i] : [])));
    return cells.length > 0 ? `It should always take ${at(rowNames(q), at(cells, 0))}` : 'It should mix both choices by chance';
  },
});

const weeks = figureTemplate({
  id: 'N08.weeks-in-a-season',
  conceptId: 'c1',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const r = pickRivals(rng);
    const n = rng.pick([20, 30, 40, 50]);
    const g = drawTwo(rng, -5, 15, (x) => [...x.s.rows, ...x.s.cols].every((f) => whole(num(f) * n)));
    if (!g) return null;
    const i = rng.int(0, 1);
    const [p, q] = [num(at(g.s.rows, i)) * n, num(at(g.s.cols, i)) * n].map(Math.round) as [number, number];
    return {
      text: `${opening(r)}\n\nThe game has no saddle point. A season has ${n} weeks, and the choice of each week is drawn by chance. In about how many weeks should ${r.A} take **${at(r.rows, i)}** to follow its best plan?`,
      tables: [payTable(r, g.m)],
      conventions: [PLAY(r), NEXT],
      hints: ['The odds of a row are the difference in the other row.'],
      working: [{ title: 'Odds', text: oddsText(r, g.m) }, { title: 'Share', text: `${at(r.rows, i)}: ${pct(at(g.s.rows, i))}` }, { title: 'Weeks', text: `${n} × ${pct(at(g.s.rows, i))} = ${p}` }],
      explanation: `The best share of ${at(r.rows, i)} is ${pct(at(g.s.rows, i))}, so it comes up in about ${p} of ${n} weeks. Which weeks these are, chance decides.`,
      answer: p,
      errors: [err(n - p, 'Used the difference in the row itself.', 'The odds of a row are the difference between the two figures of the other row.', true), err(q, `Took a share of ${r.B}.`, `This is a share of ${r.B}, not of ${r.A}.`), err(n - q, `Took the other share of ${r.B}.`, `The question asks for ${r.A}, which chooses the rows.`), err(n / 2, 'Gave both choices the same share.', 'The shares come from the pay-offs and are not equal here.')],
    };
  },
  check: (q) => {
    const i = rowNames(q).findIndex((x) => q.prompt.text.includes(`take **${x}**`));
    const k = bestShare(readGame(q));
    return (grab(q, /season has (\d+) weeks/) * (i === 0 ? k : 100 - k)) / 100;
  },
});

// ---------------------------------------------------------------- c2: odds

const shareTemplate = (side: 'rows' | 'cols') => computedTextTemplate({
  id: side === 'rows' ? 'N08.share-of-a-row' : 'N08.share-of-a-column',
  conceptId: 'c2',
  difficulty: side === 'rows' ? 'easy' : 'medium',
  build(rng) {
    const r = pickRivals(rng);
    const g = drawTwo(rng, -6, 16);
    if (!g) return null;
    const i = rng.int(0, 1);
    const rows = side === 'rows';
    const [mine, theirs] = rows ? [g.s.rows, g.s.cols] : [g.s.cols, g.s.rows];
    const [who, other] = rows ? [r.A, r.B] : [r.B, r.A];
    const list = rows ? r.rows : r.cols;
    const line = (k: number) => (rows ? at(g.m, k) : g.m.map((x) => at(x, k)));
    const [own, far] = [line(i), line(1 - i)];
    const [odd, rest] = [diff(at(far, 0), at(far, 1)), diff(at(own, 0), at(own, 1))];
    const word = rows ? 'row' : 'column';
    if (new Set([pct(at(mine, 0)), pct(at(mine, 1)), pct(at(theirs, 0)), pct(at(theirs, 1))]).size < 3) return null;
    return {
      text: `${opening(r)}\n\nThe game has no saddle point. With which share should **${who}** take **${at(list, i)}** in its best plan?`,
      tables: [payTable(r, g.m)],
      conventions: [PLAY(r), NEXT],
      hints: [`Take the difference between the two figures of the other ${word}. What is it as a part of the sum of both differences?`],
      working: [{ title: 'Odds', text: `${at(list, i)}: difference in the other ${word}, ${odd}. ${at(list, 1 - i)}: ${rest}.` }, { title: 'Share', text: `${odd} ÷ (${odd} + ${rest}) = ${pct(at(mine, i))}` }],
      explanation: `The odds of a ${word} stand in the other ${word}: ${odd} for ${at(list, i)} and ${rest} for ${at(list, 1 - i)}. The share is ${odd} out of ${odd + rest}, or ${pct(at(mine, i))}. With it, ${other} gets the same result from both of its choices.`,
      correct: pct(at(mine, i)),
      errors: [
        err(pct(at(mine, 1 - i)), `Used the difference in the ${word} itself.`, `The differences change places: the odds of a ${word} are found in the other ${word}.`, true),
        err(pct(at(theirs, i)), `Took a share of ${other}.`, `${who} chooses the ${word}s, so the differences are taken inside the ${word}s.`),
        err(pct(at(theirs, 1 - i)), `Took the other share of ${other}.`, `${who} chooses the ${word}s, so the differences are taken inside the ${word}s.`),
        err('50%', 'Gave both choices the same share.', `The two differences are ${odd} and ${rest}, so the shares are not equal.`),
      ].filter((e, k, all) => all.findIndex((x) => x.value === e.value) === k).slice(0, 3),
    };
  },
  check: (q) => {
    const m = side === 'rows' ? readGame(q) : turned(readGame(q));
    const i = (side === 'rows' ? rowNames(q) : colNames(q)).findIndex((x) => q.prompt.text.includes(`take **${x}** in`));
    const k = bestShare(m);
    return `${i === 0 ? k : 100 - k}%`;
  },
});

// ---------------------------------------------------------------- c3: expected pay-offs and the value

const valueTwo = computedTextTemplate({
  id: 'N08.value-of-a-small-game',
  conceptId: 'c3',
  difficulty: 'easy',
  build(rng) {
    const r = pickRivals(rng);
    const g = drawTwo(rng, -4, 16);
    if (!g) return null;
    const [p, q] = g.s.rows as [Fraction, Fraction];
    const [[a, b], [c, d]] = g.m as [[number, number], [number, number]];
    const swapped = num(q) * a + num(p) * c;
    const mean = (a + b + c + d) / 4;
    const slips = uniq([val(swapped), val(mean), sg(maximin(g.m)), sg(minimax(g.m))]).filter((x) => x !== val(g.s.value));
    if (slips.length < 4) return null;
    return {
      text: `${opening(r)}\n\nThe game has no saddle point. In its best plan, ${r.A} takes ${at(r.rows, 0)} in ${pct(p)} and ${at(r.rows, 1)} in ${pct(q)} of all plays. What is the value of the game for ${r.A}, in ${r.unit}?`,
      tables: [payTable(r, g.m)],
      conventions: [PLAY(r)],
      hints: ['Take one column and weigh its two figures with the shares of the rows.'],
      working: [{ title: `Against ${at(r.cols, 0)}`, text: `${pct(p)} × ${sg(a)} + ${pct(q)} × ${sg(c)} = ${val(g.s.value)}` }, { title: `Against ${at(r.cols, 1)}`, text: `${pct(p)} × ${sg(b)} + ${pct(q)} × ${sg(d)} = ${val(g.s.value)}` }],
      explanation: `Weighed with the shares, each column brings ${val(g.s.value)}. Both columns give the same, and this is a good test of the shares.`,
      correct: val(g.s.value),
      errors: [
        err(val(swapped), 'Gave each row the share of the other.', `${at(r.rows, 0)} has a share of ${pct(p)}.`, true),
        err(val(mean), 'Took the average of the four figures.', 'The figures count with the shares and not equally.'),
        err(sg(maximin(g.m)), 'Took the maximin.', 'This is what the best fixed row is sure of. A mix brings more.'),
        err(sg(minimax(g.m)), 'Took the minimax.', `${r.B} mixes too, and so loses less than this on average.`),
      ].slice(0, 3),
    };
  },
  check: (q) => val(searchValue(readGame(q))),
});

const expected = computedTextTemplate({
  id: 'N08.expected-against-one-choice',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const r = pickRivals(rng);
    const m = drawGame(rng, 3, 3, -8, 16);
    const mix = mixes(rng, 3);
    const j = rng.int(0, 2);
    const col = m.map((x) => at(x, j));
    const all = againstColumns(m, mix);
    const [right, mean, next] = [val(at(all, j)), col.reduce((a, b) => a + b, 0) / 3, val(at(all, (j + 1) % 3))];
    const inRow = val(num(at(againstRows(m, mix), j)));
    if (!noTies(m) || new Set(mix.map(num)).size < 2 || !whole(mean * 10) || new Set([right, val(mean), next, inRow]).size < 4) return null;
    return {
      text: `${opening(r)}\n\n${r.A} draws its choice by chance: ${mix.map((f, i) => `${at(r.rows, i)} in ${pct(f)}`).join(', ')} of all plays. What does ${r.A} gain on average while ${r.B} keeps to **${at(r.cols, j)}**, in ${r.unit}?`,
      tables: [payTable(r, m)],
      hints: [`Only the column ${at(r.cols, j)} counts. Weigh its figures.`],
      working: [{ title: at(r.cols, j), text: `${mix.map((f, i) => `${pct(f)} × ${sg(at(col, i))}`).join(' + ')} = ${right}` }],
      explanation: `Each figure of the column ${at(r.cols, j)} counts with the share of its row. This gives ${right} on average. A single play brings one of the three figures.`,
      correct: right,
      errors: [
        err(val(mean), 'Took the plain average of the column.', 'The three rows do not come up equally often.', true),
        err(next, 'Used another column.', `${r.B} keeps to ${at(r.cols, j)}.`),
        err(inRow, `Weighed the figures of the row ${at(r.rows, j)}.`, `The shares belong to the rows, so they weigh the figures of one column.`),
      ],
    };
  },
  check: (q) => {
    const shares = [...q.prompt.text.matchAll(/in (\d+)%/g)].map((x) => Number(x[1]));
    const j = colNames(q).findIndex((x) => q.prompt.text.includes(`keeps to **${x}**`));
    return val(readGame(q).reduce((s, row, i) => s + at(row, j) * at(shares, i), 0) / 100);
  },
});

const sureOf = computedTextTemplate({
  id: 'N08.sure-of-with-a-mix',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const r = pickRivals(rng);
    const mix = mixes(rng, 2);
    const m = findGame(rng, (g) => drawGame(g, 2, 3, -6, 16), (g) => {
      const heights = againstColumns(g, mix).map(num);
      return noTies(g) && saddles(g).length === 0 && Math.min(...heights) >= 1 && Math.min(...heights) > maximin(g) && whole(heights.reduce((x, y) => x + y, 0) / 0.3);
    });
    if (!m) return null;
    const all = againstColumns(m, mix).map(num);
    const [low, high, mean] = [Math.min(...all), Math.max(...all), all.reduce((a, b) => a + b, 0) / 3];
    const words = [val(low), val(high), val(mean), sg(maximin(m))];
    if (new Set(words).size < 4) return null;
    const j = all.indexOf(low);
    return {
      text: `${opening(r)}\n\n${r.A} decides to draw its choice by chance: ${at(r.rows, 0)} in ${pct(at(mix, 0))} and ${at(r.rows, 1)} in ${pct(at(mix, 1))} of all plays. ${r.B} finds out these shares, but never the choice of a single play. What can ${r.A} still be sure of on average, in ${r.unit}?`,
      tables: [payTable(r, m)],
      conventions: [PLAY(r)],
      hints: [`Work out the average gain against each choice of ${r.B}. Which one will ${r.B} take?`],
      working: [0, 1, 2].map((c) => ({ title: `Against ${at(r.cols, c)}`, text: `${pct(at(mix, 0))} × ${sg(at(at(m, 0), c))} + ${pct(at(mix, 1))} × ${sg(at(at(m, 1), c))} = ${val(at(all, c))}` })),
      explanation: `Knowing the shares, ${r.B} takes ${at(r.cols, j)}, which costs it least: ${val(low)}. So this mix is sure of ${val(low)}, more than the ${sg(maximin(m))} of the best fixed row.`,
      correct: val(low),
      errors: [
        err(val(mean), `Expected ${r.B} to take each choice equally often.`, `${r.B} knows the shares and takes its best answer.`, true),
        err(sg(maximin(m)), 'Took the maximin of the fixed rows.', 'The mix is sure of more, as no column hits both rows at their lowest figure.'),
        err(val(high), 'Took the best of the three averages.', `${r.B} chooses the column, and pays the figure.`),
      ],
    };
  },
  check: (q) => {
    const [a, b] = [...q.prompt.text.matchAll(/in (\d+)%/g)].map((x) => Number(x[1])) as [number, number];
    const m = readGame(q);
    return val(Math.min(...at(m, 0).map((v, c) => (v * a + at(at(m, 1), c) * b) / 100)));
  },
});

const wrongMix = computedTextTemplate({
  id: 'N08.answer-to-a-poor-mix',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const r = pickRivals(rng);
    const mix = mixes(rng, 2);
    const g = drawTwo(rng, -3, 16, (x) => {
      const [u, v] = againstRows(x.m, mix).map(num) as [number, number];
      return u > 0 && v > 0 && diff(u, v) >= 1 && Math.max(u, v) - num(x.s.value) >= 0.5;
    });
    if (!g) return null;
    const got = againstRows(g.m, mix).map(num);
    const i = at(got, 0) > at(got, 1) ? 0 : 1;
    const mean = (at(got, 0) + at(got, 1)) / 2;
    const say2 = (what: string, x: number) => `${what}: ${val(x)}`;
    const only = (k: number) => `Always ${at(r.rows, k)}`;
    return {
      text: `${opening(r)}\n\nThe game has no saddle point. ${r.A} has watched ${r.B} for years: ${r.B} takes ${at(r.cols, 0)} in ${pct(at(mix, 0))} and ${at(r.cols, 1)} in ${pct(at(mix, 1))} of all plays, by chance, and does not change this. What brings ${r.A} the most on average, and how much, in ${r.unit}?`,
      tables: [payTable(r, g.m)],
      hints: [`Weigh the figures of each row with the shares of ${r.B}.`],
      working: [0, 1].map((k) => ({ title: at(r.rows, k), text: `${pct(at(mix, 0))} × ${sg(at(at(g.m, k), 0))} + ${pct(at(mix, 1))} × ${sg(at(at(g.m, k), 1))} = ${val(at(got, k))}` })),
      explanation: `${at(r.rows, i)} brings ${val(at(got, i))} on average and ${at(r.rows, 1 - i)} ${val(at(got, 1 - i))}. Against shares that never change, the better row is best all the time. The best mix would bring only the value, ${val(g.s.value)}. If ${r.B} begins to answer, ${r.A} must go back to its mix.`,
      correct: say2(only(i), at(got, i)),
      errors: [
        err(say2(`${at(r.rows, 0)} in ${pct(at(g.s.rows, 0))}, ${at(r.rows, 1)} in ${pct(at(g.s.rows, 1))}`, num(g.s.value)), `Used the best plan against a rival who plays at its best.`, `${r.B} does not play at its best, so ${r.A} can get more than the value.`, true),
        err(say2(only(1 - i), at(got, 1 - i)), 'Took the weaker row.', `${at(r.rows, i)} brings ${val(at(got, i))} on average.`),
        err(say2('Both choices equally often', mean), 'Gave both rows the same share.', 'Each play with the weaker row brings less.'),
      ],
    };
  },
  check: (q) => {
    const [a, b] = [...q.prompt.text.matchAll(/in (\d+)%/g)].map((x) => Number(x[1])) as [number, number];
    const got = readGame(q).map((row) => (at(row, 0) * a + at(row, 1) * b) / 100);
    const i = at(got, 0) > at(got, 1) ? 0 : 1;
    return `Always ${at(rowNames(q), i)}: ${val(at(got, i))}`;
  },
});

const unknownCell = computedTextTemplate({
  id: 'N08.unknown-pay-off',
  conceptId: 'c2',
  difficulty: 'complex',
  build(rng) {
    const r = pickRivals(rng);
    const g = drawTwo(rng, -3, 18);
    if (!g) return null;
    const [[a, b], [c, d]] = g.m as [[number, number], [number, number]];
    const [p, q] = g.s.rows.map(num) as [number, number];
    // x stands in the first row and the second column.
    const [wrong, level, v] = [(a * q + c * p - d * p) / q, a + c - d, num(g.s.value)];
    const options = [sg(b), val(wrong), sg(level), val(v)];
    if (new Set(options).size < 4 || !whole(wrong * 10)) return null;
    return {
      text: `${opening(r)}\n\nOne figure is lost and stands as x. The game has no saddle point. It is known that ${r.A} takes ${at(r.rows, 0)} in ${pct(p)} and ${at(r.rows, 1)} in ${pct(q)} of all plays in its best plan. What is x?`,
      tables: [payTable(r, [[a, 'x'], [c, d]])],
      conventions: [PLAY(r)],
      hints: ['A best mix brings the same average against both columns. One column is complete.'],
      working: [{ title: at(r.cols, 0), text: `${pct(p)} × ${sg(a)} + ${pct(q)} × ${sg(c)} = ${val(v)}` }, { title: at(r.cols, 1), text: `${pct(p)} × x + ${pct(q)} × ${sg(d)} must also be ${val(v)}` }, { title: 'x', text: `(${val(v)} − ${pct(q)} × ${d < 0 ? `(${sg(d)})` : d}) ÷ ${pct(p)} = ${sg(b)}` }],
      explanation: `The complete column gives the value, ${val(v)}. The other column must bring the same, and this needs x = ${sg(b)}.`,
      correct: sg(b),
      errors: [
        err(val(wrong), 'Gave each row the share of the other.', `${at(r.rows, 0)} has ${pct(p)}, and x stands in this row.`, true),
        err(val(v), 'Took the value for the missing figure.', `x counts with ${pct(p)} only. The rest comes from ${sg(d)}.`),
        err(sg(level), 'Made both columns add up to the same.', 'The sums would be equal only if both rows had the same share.'),
      ],
    };
  },
  check: (q) => {
    const [a, b] = [...q.prompt.text.matchAll(/in (\d+)%/g)].map((x) => Number(x[1])) as [number, number];
    const [top, low] = (q.prompt.tables?.[0]?.rows ?? []).map((x) => x.slice(1).map(readSigned)) as [number[], number[]];
    for (let x = -60; x <= 80; x++) if (Math.abs(at(top, 0) * a + at(low, 0) * b - x * a - at(low, 1) * b) < 1e-9) return sg(x);
    return '';
  },
});

// ---------------------------------------------------------------- c4: cut down, then solve

const unused = computedTextTemplate({
  id: 'N08.choice-never-used',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const r = pickRivals(rng);
    const g = drawReduced(rng, -6, 16);
    if (!g) return null;
    const byRow = rng.bool();
    const [kept, names, who] = byRow ? [g.rows, r.rows, r.A] : [g.cols, r.cols, r.B];
    const gone = [0, 1, 2].find((i) => !kept.includes(i)) as number;
    const line = (i: number) => (byRow ? at(g.m, i) : g.m.map((x) => at(x, i))).map(sg).join(', ');
    const all = `None, as ${who} mixes all three`;
    return {
      text: `${opening(r)}\n\nThe game has no saddle point. Which choice does **${who}** never use in its best plan?`,
      tables: [payTable(r, g.m)],
      conventions: [PLAY(r)],
      hints: ['Strike out lines by dominance, first on one side, then on the other.'],
      working: [{ title: 'Lines', text: `${byRow ? 'Rows' : 'Columns'}: ${[0, 1, 2].map((i) => `${at(names, i)} (${line(i)})`).join('; ')}` }, { title: 'What stays', text: `${g.rows.map((i) => at(r.rows, i)).join(' and ')} against ${g.cols.map((i) => at(r.cols, i)).join(' and ')}` }],
      explanation: `Dominance leaves two choices on each side. For ${who} these are ${kept.map((i) => at(names, i)).join(' and ')}. ${at(names, gone)} is struck out, so its share is 0.`,
      correct: at(names, gone),
      errors: [
        err(all, 'Took a mix for a mix of all choices.', 'A choice that dominance strikes out has a share of 0.', true),
        ...kept.map((i) => err(at(names, i), 'Struck out a line that is needed.', `Against some choice of the other side that is still in play, ${at(names, i)} is better.`)),
      ],
    };
  },
  check: (q) => {
    const byRow = q.prompt.text.includes(`does **${rivalsOf(q).A}** never`);
    const shares = searchMix(byRow ? readGame(q) : turned(readGame(q)));
    return at(byRow ? rowNames(q) : colNames(q), shares.indexOf(0));
  },
});

const reducedValue = computedTextTemplate({
  id: 'N08.value-after-dominance',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const r = pickRivals(rng);
    const g = drawReduced(rng, -6, 16);
    if (!g) return null;
    const small = part(g.m, g.rows, g.cols);
    const v = g.s.value;
    const swapped = num(at(g.s.rows, 1)) * at(at(small, 0), 0) + num(at(g.s.rows, 0)) * at(at(small, 1), 0);
    const mean = small.flat().reduce((a, b) => a + b, 0) / 4;
    const words = [val(v), val(swapped), val(mean), sg(maximin(g.m)), sg(minimax(g.m))];
    if (new Set(words).size < 5) return null;
    const names = g.rows.map((i) => at(r.rows, i));
    return {
      text: `${opening(r)}\n\nThe game has no saddle point. What is its value for ${r.A}, in ${r.unit}?`,
      tables: [payTable(r, g.m)],
      conventions: [PLAY(r)],
      hints: ['Three rows and three columns are too many for odds. Which lines can go?'],
      working: [
        { title: 'What dominance leaves', text: `${names.join(' and ')} against ${g.cols.map((i) => at(r.cols, i)).join(' and ')}: ${small.map((x) => x.map(sg).join(', ')).join(' / ')}` },
        { title: 'Shares', text: `${at(names, 0)} ${pct(at(g.s.rows, 0))}, ${at(names, 1)} ${pct(at(g.s.rows, 1))}` },
        { title: 'Value', text: `${pct(at(g.s.rows, 0))} × ${sg(at(at(small, 0), 0))} + ${pct(at(g.s.rows, 1))} × ${sg(at(at(small, 1), 0))} = ${val(v)}` },
      ],
      explanation: `After dominance, a two by two game is left. Its odds give shares of ${pct(at(g.s.rows, 0))} and ${pct(at(g.s.rows, 1))}, and both columns then bring ${val(v)}.`,
      correct: val(v),
      errors: [
        err(val(swapped), 'Used the odds of each row for the row itself.', `The difference in the other row gives the odds: ${at(names, 0)} has ${pct(at(g.s.rows, 0))}.`, true),
        err(sg(maximin(g.m)), 'Took the maximin for the value.', 'Without a saddle point, a mix brings more than this.'),
        err(val(mean), 'Took the average of the four figures that are left.', 'The shares are not equal.'),
      ],
    };
  },
  check: (q) => val(searchValue(readGame(q))),
});

// ---------------------------------------------------------------- c5 and c6: read off the graph

const linePoint = computedTextTemplate({
  id: 'N08.height-of-a-line',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const r = pickRivals(rng);
    const m = drawGame(rng, 2, 3, -6, 16);
    const [k, j] = [rng.pick([10, 20, 30, 40, 60, 70, 80, 90]), rng.int(0, 2)];
    const [top, low] = [at(at(m, 0), j), at(at(m, 1), j)];
    const [right, swapped, mid] = [(top * k + low * (100 - k)) / 100, (low * k + top * (100 - k)) / 100, (top + low) / 2];
    const near = (at(at(m, 0), (j + 1) % 3) * k + at(at(m, 1), (j + 1) % 3) * (100 - k)) / 100;
    if (!noTies(m) || new Set([right, swapped, mid, near].map(val)).size < 4) return null;
    return {
      text: `${opening(r)}\n\nThe game is drawn as a graph. From left to right, the share of ${at(r.rows, 0)} rises from 0% to 100%. Each choice of ${r.B} is a straight line that shows the average gain of ${r.A}. How high is the line of **${at(r.cols, j)}** where the share of ${at(r.rows, 0)} is ${k}%?`,
      tables: [payTable(r, m)],
      hints: [`At the left end, ${r.A} always takes ${at(r.rows, 1)}. At the right end, it always takes ${at(r.rows, 0)}.`],
      working: [{ title: 'Ends of the line', text: `Left ${sg(low)}, right ${sg(top)}` }, { title: `At ${k}%`, text: `${k}% × ${sg(top)} + ${100 - k}% × ${sg(low)} = ${val(right)}` }],
      explanation: `The line runs from ${sg(low)} on the left to ${sg(top)} on the right. At ${k}% it stands at ${val(right)}.`,
      correct: val(right),
      errors: [
        err(val(swapped), 'Started the line at the wrong end.', `At 0% for ${at(r.rows, 0)}, the other row is always taken. So the line begins at ${sg(low)}.`, true),
        err(val(mid), 'Read the line in the middle.', 'The middle belongs to a share of 50%.'),
        err(val(near), 'Read another line.', `The question asks for ${at(r.cols, j)}.`),
      ],
    };
  },
  check: (q) => {
    const k = grab(q, /is (\d+)%\?/);
    const j = colNames(q).findIndex((x) => q.prompt.text.includes(`the line of **${x}**`));
    const [top, low] = readGame(q).map((x) => at(x, j)) as [number, number];
    return val(low + ((top - low) * k) / 100);
  },
});

const pairName = (names: readonly string[], p: readonly number[]) => p.map((i) => at(names, i)).join(' and ');
const graphPair = computedTextTemplate({
  id: 'N08.pair-at-the-best-point',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const r = pickRivals(rng);
    const g = drawLines(rng, 3, 'rows', -6, 16);
    if (!g) return null;
    const p = num(at(g.s.rows, 0));
    const heights = againstColumns(g.m, g.s.rows);
    const rest = [0, 1, 2].find((c) => !g.used.includes(c)) as number;
    const pairs = [[0, 1], [0, 2], [1, 2]].filter((x) => x.join() !== g.used.join());
    return {
      text: `${opening(r)}\n\nThe game has no saddle point, and no line can be struck out by another. Which choices does **${r.B}** use in its best plan?`,
      tables: [payTable(r, g.m)],
      conventions: [PLAY(r)],
      hints: [`Draw one line for each choice of ${r.B} over the share of ${at(r.rows, 0)}. Look for the highest point of the lower edge.`],
      working: [{ title: 'Best share', text: `${at(r.rows, 0)} ${pct(p)}, ${at(r.rows, 1)} ${pct(1 - p)}` }, { title: 'Lines at this share', text: [0, 1, 2].map((c) => `${at(r.cols, c)} ${val(at(heights, c))}`).join('; ') }],
      explanation: `The lower edge is highest where the lines of ${pairName(r.cols, g.used)} cross, at ${val(g.s.value)}. ${at(r.cols, rest)} runs above this point, at ${val(at(heights, rest))}. It would cost ${r.B} more, so it has a share of 0.`,
      correct: `Only ${pairName(r.cols, g.used)}`,
      errors: [
        ...pairs.map((x, k) => slip(`Only ${pairName(r.cols, x)}`, 'Left out a line that lies lower.', `At the best point of these two lines alone, ${at(r.cols, [0, 1, 2].find((c) => !x.includes(c)) as number)} would cost ${r.B} less.`, k === 0)),
        err('All three choices', 'Thought that nothing can be left out without dominance.', `At the best share of ${r.A}, one line runs above the other two.`),
      ],
    };
  },
  check: (q) => {
    const m = readGame(q);
    const v = searchValue(m);
    const use = [[0, 1], [0, 2], [1, 2]].filter((p) => { const x = m.map((row) => p.map((c) => at(row, c))); return saddles(x).length === 0 && diff(num(solveTwo(x).value), v) < 1e-9; });
    return use.length === 1 ? `Only ${pairName(colNames(q), at(use, 0))}` : '';
  },
});

const graphValue = (side: 'rows' | 'cols') => computedTextTemplate({
  id: side === 'rows' ? 'N08.value-from-the-lower-edge' : 'N08.value-from-the-upper-edge',
  conceptId: side === 'rows' ? 'c5' : 'c6',
  difficulty: 'complex',
  build(rng) {
    const r = pickRivals(rng);
    const g = drawLines(rng, 3, side, -5, 16);
    if (!g) return null;
    const rows = side === 'rows';
    const [who, two, many] = rows ? [r.A, r.rows, r.cols] : [r.B, r.cols, r.rows];
    const mix = rows ? g.s.rows : g.s.cols;
    const heights = rows ? againstColumns(g.m, mix) : againstRows(g.m, mix);
    const v = val(g.s.value);
    // The other crossings of two lines, each solved as if the third line were not there.
    const crossings = [[0, 1], [0, 2], [1, 2]].filter((x) => x.join() !== g.used.join()).flatMap((x) => { const m = rows ? part(g.m, [0, 1], x) : part(g.m, x, [0, 1]); return saddles(m).length > 0 ? [] : [val(solveTwo(m).value)]; });
    const [bound, far] = rows ? [maximin(g.m), minimax(g.m)] : [minimax(g.m), maximin(g.m)];
    const [i, j] = g.used;
    const line = (k: number) => (rows ? g.m.map((x) => at(x, k)) : at(g.m, k));
    const errors = [
      ...crossings.map((x, k) => slip(x, 'Used the crossing of two other lines.', rows ? `There, the third line lies lower, and ${r.B} would take it.` : `There, the third line lies higher, and ${r.A} would take it.`, k === 0)),
      slip(sg(bound), rows ? 'Took the maximin.' : 'Took the minimax.', rows ? 'This is what the best fixed row is sure of. A mix brings more.' : `This is the most that ${r.B} pays with its best fixed choice. With a mix it pays less.`, crossings.length === 0),
      err(sg(far), rows ? 'Took the minimax.' : 'Took the maximin.', 'Without a saddle point, the value lies between maximin and minimax.'),
      err(val(heights.reduce((a, b) => a + num(b), 0) / 3), 'Took the average height of the three lines.', 'The line that does not pass through the best point has no share in the value.'),
    ].filter((e, k, all) => e.value !== v && all.findIndex((x) => x.value === e.value) === k).slice(0, 3);
    if (errors.length < 3) return null;
    return {
      text: `${opening(r)}\n\nThe game has no saddle point, and no line can be struck out by another. What is its value for ${r.A}, in ${r.unit}?`,
      tables: [payTable(r, g.m)],
      conventions: [PLAY(r)],
      hints: [rows ? `Draw a line for each choice of ${r.B}. ${r.A} looks for the highest point of the lower edge.` : `${r.B} has two choices, so draw a line for each choice of ${r.A}. ${r.B} looks for the lowest point of the upper edge.`],
      working: [
        { title: 'Lines that count', text: `${at(many, i)} (${line(i).map(sg).join(', ')}) and ${at(many, j)} (${line(j).map(sg).join(', ')})` },
        { title: `Shares of ${who}`, text: `${at(two, 0)} ${pct(at(mix, 0))}, ${at(two, 1)} ${pct(at(mix, 1))}` },
        { title: 'Average pay-off', text: [0, 1, 2].map((k) => `${at(many, k)}: ${pct(at(mix, 0))} × ${sg(at(line(k), 0))} + ${pct(at(mix, 1))} × ${sg(at(line(k), 1))} = ${val(at(heights, k))}`).join('; ') },
      ],
      explanation: `The lines of ${at(many, i)} and ${at(many, j)} meet at the ${rows ? 'highest point of the lower' : 'lowest point of the upper'} edge, at ${v}. The third line runs ${rows ? 'above' : 'below'} this point, so it does not matter.`,
      correct: v,
      errors,
    };
  },
  check: (q) => val(searchValue(readGame(q))),
});

const shareUpper = computedTextTemplate({
  id: 'N08.share-from-the-upper-edge',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const r = pickRivals(rng);
    const g = drawLines(rng, 3, 'cols', -5, 16, (x) => num(at(x.s.cols, 0)) !== 0.5);
    if (!g) return null;
    const [[a, b], [c, d]] = g.used.map((i) => at(g.m, i)) as [[number, number], [number, number]];
    const [i, j] = g.used;
    const mine = g.s.cols;
    const theirs = pct(at(g.s.rows, i));
    const errors = [
      err(pct(at(mine, 1)), 'Gave each column the share of the other.', `The odds of ${at(r.cols, 0)} are the difference in the column ${at(r.cols, 1)}.`, true),
      err(theirs, `Took the share of ${at(r.rows, i)}.`, `This is a share of ${r.A}. ${r.B} chooses the columns.`),
      err('50%', 'Gave both choices the same share.', 'The two differences are not equal.'),
      err(pct(at(g.s.rows, j)), `Took the share of ${at(r.rows, j)}.`, `This is a share of ${r.A}. ${r.B} chooses the columns.`),
    ].filter((e, k, all) => e.value !== pct(at(mine, 0)) && all.findIndex((x) => x.value === e.value) === k).slice(0, 3);
    if (errors.length < 3) return null;
    return {
      text: `${opening(r)}\n\nThe game has no saddle point. A graph shows that ${r.A} uses only ${at(r.rows, i)} and ${at(r.rows, j)}. With which share should **${r.B}** take **${at(r.cols, 0)}**?`,
      tables: [payTable(r, g.m)],
      conventions: [PLAY(r), NEXT],
      hints: ['Leave out the row that is not used. A two by two game is left.'],
      working: [{ title: 'Small game', text: `${at(r.rows, i)}: ${sg(a)}, ${sg(b)}; ${at(r.rows, j)}: ${sg(c)}, ${sg(d)}` }, { title: 'Odds', text: `${at(r.cols, 0)}: difference in the other column, ${diff(b, d)}. ${at(r.cols, 1)}: ${diff(a, c)}.` }, { title: 'Share', text: `${diff(b, d)} ÷ ${diff(b, d) + diff(a, c)} = ${pct(at(mine, 0))}` }],
      explanation: `Two rows and two columns are left. The odds are ${diff(b, d)} and ${diff(a, c)}, so ${at(r.cols, 0)} has a share of ${pct(at(mine, 0))}. Then both rows bring ${r.A} the same.`,
      correct: pct(at(mine, 0)),
      errors,
    };
  },
  check: (q) => `${bestShare(turned(readGame(q)))}%`,
});

// ---------------------------------------------------------------- c7: larger games as a linear programme

const constant = computedTextTemplate({
  id: 'N08.constant-for-the-programme',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const r = pickRivals(rng);
    const m = findGame(rng, (g) => drawGame(g, 3, 3, -9, 12), (g) => noTies(g) && saddles(g).length === 0 && Math.min(...g.flat()) < -2);
    if (!m) return null;
    const cells = m.flat();
    const low = Math.min(...cells);
    const [top, second, total] = [Math.max(...cells), at([...cells].sort((a, b) => a - b), 1), cells.filter((v) => v < 0).reduce((a, b) => a - b, 0)];
    if (new Set([1 - low, -low, 1 - second, total, top]).size < 5 || second >= 0) return null;
    return {
      text: `${opening(r)}\n\nThe game is to be solved as a linear programme. The same whole number is first added to all nine figures, so that **every** figure is above nil. What is the smallest number that does this?`,
      tables: [payTable(r, m)],
      hints: ['Which figure is the lowest? A pay-off of nil is not above nil.'],
      working: [{ title: 'Lowest figure', text: sg(low) }, { title: 'Number to add', text: `${sg(low)} + ${1 - low} = 1, the smallest whole number above nil` }],
      explanation: `The lowest figure is ${sg(low)}. With ${1 - low} added, it becomes 1, and all others are higher. The shares stay as they are. The ${1 - low} must be taken off the value at the end.`,
      correct: sg(1 - low),
      errors: [
        err(sg(-low), 'Brought the lowest figure to nil only.', 'The question asks for figures above nil.', true),
        ...rng.shuffle([
          err(sg(1 - second), 'Overlooked the lowest figure.', `The table also holds ${sg(low)}.`),
          err(sg(total), 'Added up all minus figures.', 'One number is added to each cell, so only the lowest figure counts.'),
          err(sg(top), 'Used the highest figure.', 'The highest figure is above nil already. The lowest one decides.'),
        ]).slice(0, 2),
      ],
    };
  },
  check: (q) => {
    const cells = readGame(q).flat();
    let k = 0;
    while (!cells.every((v) => v + k > 0)) k += 1;
    return sg(k);
  },
});

/** The answer of the programme of the row player, made from shares and a value so that the sum is easy. */
const PLANS = [[3, 5, 2], [5, 2, 3], [4, 1, 5], [2, 6, 2], [6, 1, 3], [1, 7, 2], [5, 3, 2], [2, 3, 5], [3, 1, 6], [1, 5, 4]] as const;
const programme = (rng: Rng) => {
  const r = pickRivals(rng);
  const shares = rng.pick(PLANS);
  const [v, k] = [rng.pick([4, 5, 8]), rng.int(2, 9)];
  // Each unknown is a share divided by the value of the changed table.
  const xs = shares.map((s) => new Fraction(s, 10 * v));
  return { r, shares, v, k, xs };
};
const lpText = (r: Rivals, k: number) => `${r.a} and ${r.b} play a game with three choices each. The table of the gains of **${r.A}**, in ${r.unit}, has no saddle point. ${r.A} adds ${k} to all pay-offs and solves the game as a linear programme. Its unknowns are the shares of its rows divided by the value of the changed table.`;
const lpNames = (r: Rivals, xs: readonly Fraction[]) => xs.map((x, i) => `${at(r.rows, i)} ${x.toString()}`).join(', ');
const readUnknowns = (q: Parameters<typeof rowNames>[0]) => { const text = q.prompt.text; return [...text.slice(text.indexOf('answer is')).matchAll(/(\d+)\/(\d+)/g)].map((x) => Number(x[1]) / Number(x[2])); };

const lpValue = computedTextTemplate({
  id: 'N08.value-from-the-programme',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const { r, v, k, xs } = programme(rng);
    const total = new Fraction(1, v);
    if (v === k || new Set([sg(v - k), String(v), String(v + k), val(1 / v - k)]).size < 4) return null;
    return {
      text: `${lpText(r, k)}\n\nThe answer is: ${lpNames(r, xs)}. What is the value of the **original** game for ${r.A}?`,
      hints: ['The shares add up to 1. What do the unknowns add up to, then?'],
      working: [{ title: 'Sum of the unknowns', text: `${xs.map((x) => x.toString()).join(' + ')} = ${total.toString()}` }, { title: 'Value of the changed table', text: `1 ÷ ${total.toString()} = ${v}` }, { title: 'Value of the game', text: `${v} − ${k} = ${sg(v - k)}` }],
      explanation: `The unknowns add up to 1 divided by the value, so the changed table has the value ${v}. The ${k} that was added is taken off again: ${sg(v - k)}.`,
      correct: sg(v - k),
      errors: [
        err(String(v), 'Forgot the number that was added.', `Every pay-off was raised by ${k}, and so was the value.`, true),
        err(String(v + k), 'Added the number a second time.', 'It was added at the start, so it must be taken off now.'),
        err(val(1 / v - k), 'Took the sum itself for the value.', 'The value is 1 divided by the sum.'),
      ],
    };
  },
  check: (q) => sg(Math.round(1 / readUnknowns(q).reduce((a, b) => a + b, 0)) - grab(q, /adds (\d+) to all/)),
});

const lpShare = computedTextTemplate({
  id: 'N08.share-from-the-programme',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const { r, shares, v, k, xs } = programme(rng);
    const i = rng.int(0, 2);
    const right = at(shares, i) * 10;
    const errors = [
      err(pct(Math.round((right / v) * 10) / 1000), 'Took the unknown itself for the share.', 'The unknowns do not add up to 1. Each must be multiplied by the value of the changed table.', true),
      err(`${at(shares, (i + 1) % 3) * 10}%`, 'Took another row.', `The question asks for ${at(r.rows, i)}.`),
      err(`${at(shares, (i + 2) % 3) * 10}%`, 'Took another row.', `The question asks for ${at(r.rows, i)}.`),
      err('33%', 'Gave all rows the same share.', 'The unknowns differ, and so do the shares.'),
    ].filter((e, n, all) => e.value !== `${right}%` && all.findIndex((x) => x.value === e.value) === n).slice(0, 3);
    if (errors.length < 3 || !whole((right / v))) return null;
    return {
      text: `${lpText(r, k)}\n\nThe answer is: ${lpNames(r, xs)}. With which share should ${r.A} take **${at(r.rows, i)}**?`,
      hints: ['Which part of the sum of the unknowns belongs to this row?'],
      working: [{ title: 'Sum of the unknowns', text: `${xs.map((x) => x.toString()).join(' + ')} = 1/${v}` }, { title: 'Share', text: `${at(xs, i).toString()} ÷ 1/${v} = ${right}%` }],
      explanation: `Each unknown is a share divided by ${v}. Multiplied by ${v}, the ${at(xs, i).toString()} of ${at(r.rows, i)} becomes ${right}%. The ${k} that was added changes the value but no share.`,
      correct: `${right}%`,
      errors,
    };
  },
  check: (q) => {
    const xs = readUnknowns(q);
    const i = rivalsOf(q).rows.findIndex((x) => q.prompt.text.includes(`take **${x}**`));
    return `${Math.round((100 * at(xs, i)) / xs.reduce((a, b) => a + b, 0))}%`;
  },
});

export const figureTemplates: Template[] = [
  fixedOrMixed, weeks, shareTemplate('rows'), shareTemplate('cols'), valueTwo, expected, sureOf, wrongMix, unknownCell, unused, reducedValue,
  linePoint, graphPair, graphValue('rows'), graphValue('cols'), shareUpper, constant, lpValue, lpShare,
].map((t) => twoMarks(t as Template));
