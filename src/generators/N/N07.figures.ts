/**
 * N07 figure templates: reading the table from both sides, maximin and minimax, saddle points, dominance by one line
 * and by an average, and tables built from business figures. Each `check` works from the printed table by plain search.
 */
import { table } from '@/content/rich';
import type { CommonError } from '@/content/types';
import { columnHighs, columnOf, maximin, minimax, otherSide, reduceGame, rowLows, saddles, type PayOffs } from '@/engine/operations/games';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { RUPEES, amounts, computedTextTemplate, err, figureTemplate, grab, rupees, sum } from '../C/costing.shared';
import { count } from '../shared/objective';
import { PLAY, at, colNames, drawGame, findGame, list, noTies, opening, payTable, pickRivals, readGame, readSigned, rivalsOf, rowNames, sg, twoMarks, uniq, type Rivals } from './N07.shared';

const best = (xs: readonly number[], f: (...x: number[]) => number) => xs.indexOf(f(...xs));
const lone = (xs: readonly number[], v: number) => xs.filter((x) => x === v).length === 1;
const rowHighs = (m: PayOffs) => m.map((r) => Math.max(...r));
const colLows = (m: PayOffs) => (m[0] ?? []).map((_, c) => Math.min(...columnOf(m, c)));
const others = (n: number, skip: number) => Array.from({ length: n }, (_, i) => i).filter((i) => i !== skip);
const lowsText = (r: Rivals, m: PayOffs) => m.map((row, i) => `${at(r.rows, i)}: ${sg(Math.min(...row))}`).join('; ');
const highsText = (r: Rivals, m: PayOffs) => columnHighs(m).map((h, c) => `${at(r.cols, c)}: ${sg(h)}`).join('; ');
const lossOf = (n: number, who: string, unit: string) => (n < 0 ? `${who} loses ${-n} ${unit}` : `${who} gains ${n} ${unit}`);

// ---------------------------------------------------------------- c2: whose pay-offs?

const readCell = computedTextTemplate({
  id: 'N07.read-a-cell',
  conceptId: 'c2',
  difficulty: 'easy',
  build(rng) {
    const r = pickRivals(rng);
    const m = findGame(rng, (g) => drawGame(g, 3, 3, -9, 14), (g) => g.flat().every((v) => v !== 0));
    if (!m) return null;
    const cells = m.flatMap((row, i) => row.flatMap((v, j) => ((rng.bool(0.7) ? v < 0 : v > 0) ? [[i, j] as const] : [])));
    if (cells.length === 0) return null;
    const [i, j] = rng.pick(cells);
    const v = at(at(m, i), j);
    const mirror = i !== j ? at(at(m, j), i) : at(at(m, i), (j + 1) % 3);
    const say = (n: number) => `${lossOf(n, r.A, 'x').replace(' x', '')}, ${lossOf(-n, r.B, 'x').replace(' x', '')}`;
    if (Math.abs(mirror) === Math.abs(v)) return null;
    return {
      text: `${opening(r)}\n\n${r.A} takes **${at(r.rows, i)}** and ${r.B} takes **${at(r.cols, j)}**. What is the result, in ${r.unit}?`,
      tables: [payTable(r, m)],
      hints: [`Find the row of ${r.A} and the column of ${r.B}. What does the sign mean?`],
      working: [{ title: 'Cell', text: `${at(r.rows, i)}, ${at(r.cols, j)}: ${sg(v)}` }, { title: 'Meaning', text: `${say(v)}` }],
      explanation: `The figure is ${sg(v)}, seen from the side of ${r.A}. ${v < 0 ? 'The minus sign makes it a loss.' : 'There is no minus sign, so it is a gain.'} What ${r.A} ${v < 0 ? 'loses' : 'gains'}, ${r.B} ${v < 0 ? 'gains' : 'loses'}.`,
      correct: say(v),
      errors: [
        err(say(-v), `Read the figure from the side of ${r.B}.`, `The table shows the gain of ${r.A}, so ${sg(v)} is ${v < 0 ? 'a loss' : 'a gain'} of ${r.A}.`, true),
        err(`${r.A} ${v < 0 ? 'loses' : 'gains'} ${Math.abs(v)}, ${r.B} ${v < 0 ? 'loses' : 'gains'} ${Math.abs(v)}`, 'Gave both firms the same result.', 'In this game one firm gains exactly what the other loses.'),
        err(say(mirror), 'Read another cell of the table.', `The row is ${at(r.rows, i)} and the column ${at(r.cols, j)}.`),
      ],
    };
  },
  check: (q) => {
    const r = rivalsOf(q);
    const [, row, col] = /takes \*\*(.+?)\*\* and .+? takes \*\*(.+?)\*\*/.exec(q.prompt.text) as unknown as [string, string, string];
    const v = at(at(readGame(q), rowNames(q).indexOf(row)), colNames(q).indexOf(col));
    return v > 0 ? `${r.A} gains ${v}, ${r.B} loses ${v}` : `${r.A} loses ${-v}, ${r.B} gains ${-v}`;
  },
});

const otherTable = computedTextTemplate({
  id: 'N07.table-of-the-other-player',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const r = pickRivals(rng);
    const m = findGame(rng, (g) => drawGame(g, 3, 3, -9, 14), (g) => new Set(g.flat().map(Math.abs)).size === 9 && g.flat().every((v) => v !== 0));
    if (!m) return null;
    const i = rng.int(0, 2);
    const j = at(others(3, i), rng.int(0, 1));
    const [v, twin] = [at(at(m, i), j), at(at(m, j), i)];
    return {
      text: `${opening(r)}\n\n${r.B} now writes the same game from its own side: its own choices in the rows, those of ${r.A} in the columns, and its own gains in the cells. Which figure stands in the row **${at(r.cols, j)}** and the column **${at(r.rows, i)}**?`,
      tables: [payTable(r, m)],
      conventions: ['What one firm gains, the other loses.'],
      hints: ['Two things change: the place of the figure, and one more.'],
      working: [{ title: 'Cell in the first table', text: `${at(r.rows, i)}, ${at(r.cols, j)}: ${sg(v)} for ${r.A}` }, { title: `Seen by ${r.B}`, text: `${sg(-v)}` }],
      explanation: `The pair of choices is the same, but the gain is now counted for ${r.B}: ${sg(-v)}. Rows and columns change places, and every sign turns round.`,
      correct: sg(-v),
      errors: [
        err(sg(v), 'Kept the sign.', `The new table shows the gains of ${r.B}. They are the losses of ${r.A}.`, true),
        err(sg(-twin), 'Did not exchange rows and columns.', `${at(r.cols, j)} is a choice of ${r.B}. It stood in a column of the first table.`),
        err(sg(twin), 'Took the wrong cell and kept its sign.', `Look for the pair ${at(r.rows, i)} and ${at(r.cols, j)}, and turn the sign round.`),
      ],
    };
  },
  check: (q) => {
    const [, col, row] = /in the row \*\*(.+?)\*\* and the column \*\*(.+?)\*\*/.exec(q.prompt.text) as unknown as [string, string, string];
    return sg(-at(at(readGame(q), rowNames(q).indexOf(row)), colNames(q).indexOf(col)));
  },
});

// ---------------------------------------------------------------- c3: the cautious choice

const maximinRow = computedTextTemplate({
  id: 'N07.maximin-choice',
  conceptId: 'c3',
  difficulty: 'easy',
  build(rng) {
    const r = pickRivals(rng);
    const m = findGame(rng, (g) => drawGame(g, 4, 3, -8, 15), (g) => {
      const [lows, highs] = [rowLows(g), rowHighs(g)];
      return lone(lows, Math.max(...lows)) && lone(highs, Math.max(...highs)) && best(lows, Math.max) !== best(highs, Math.max);
    });
    if (!m) return null;
    const [i, bold] = [best(rowLows(m), Math.max), best(rowHighs(m), Math.max)];
    const totals = m.map(sum);
    const rich = best(totals, Math.max);
    const why = (k: number) => `Its lowest figure is ${sg(Math.min(...at(m, k)))}, against ${sg(maximin(m))} for ${at(r.rows, i)}.`;
    return {
      text: `${opening(r)}\n\nWhich choice makes sure that ${r.A} gets the most in the worst case?`,
      tables: [payTable(r, m)],
      conventions: [PLAY(r)],
      hints: ['What is the worst figure of each row?'],
      working: [{ title: 'Lowest figure of each row', text: lowsText(r, m) }, { title: 'Highest of these', text: `${sg(maximin(m))}, in the row ${at(r.rows, i)}` }],
      explanation: `${at(r.rows, i)}. Whatever ${r.B} does, ${r.A} then gets at least ${sg(maximin(m))}. This is the maximin: the highest of the row lows.`,
      correct: at(r.rows, i),
      errors: others(4, i).map((k) => err(at(r.rows, k), k === bold ? 'Took the row with the highest figure of the table.' : k === rich ? 'Took the row with the highest total.' : 'Did not compare the lowest figures of the rows.', why(k), k === bold ? true : undefined)),
    };
  },
  check: (q) => {
    const lows = readGame(q).map((r) => [...r].sort((a, b) => a - b)[0] as number);
    return at(rowNames(q), lows.indexOf([...lows].sort((a, b) => b - a)[0] as number));
  },
});

const minimaxColumn = computedTextTemplate({
  id: 'N07.minimax-choice',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const r = pickRivals(rng);
    const m = findGame(rng, (g) => drawGame(g, 3, 4, -8, 15), (g) => {
      const [lows, highs] = [colLows(g), columnHighs(g)];
      return lone(highs, Math.min(...highs)) && lone(lows, Math.min(...lows)) && best(highs, Math.min) !== best(lows, Math.min) && best(lows, Math.max) !== best(highs, Math.min);
    });
    if (!m) return null;
    const [highs, lows] = [columnHighs(m), colLows(m)];
    const [j, dream, wrong] = [best(highs, Math.min), best(lows, Math.min), best(lows, Math.max)];
    return {
      text: `${opening(r)}\n\nWhich choice keeps the loss of **${r.B}** as low as possible in the worst case?`,
      tables: [payTable(r, m)],
      conventions: [PLAY(r)],
      hints: [`The figures are what ${r.B} pays. Which figure of a column is the worst one for ${r.B}?`],
      working: [{ title: 'Highest figure of each column', text: highsText(r, m) }, { title: 'Lowest of these', text: `${sg(minimax(m))}, in the column ${at(r.cols, j)}` }],
      explanation: `${at(r.cols, j)}. ${r.B} then never gives up more than ${sg(minimax(m))}. This is the minimax: the lowest of the column highs.`,
      correct: at(r.cols, j),
      errors: others(4, j).map((k) => err(at(r.cols, k), k === wrong ? 'Worked with the lowest figures of the columns, as for the row player.' : k === dream ? `Took the column with the figure that ${r.B} likes best.` : 'Did not compare the highest figures of the columns.', `Its highest figure is ${sg(at(highs, k))}, so ${r.B} may lose more than ${sg(minimax(m))}.`, k === wrong ? true : undefined)),
    };
  },
  check: (q) => {
    const m = readGame(q);
    const names = colNames(q);
    const worst = names.map((_, c) => m.reduce((h, row) => (at(row, c) > h ? at(row, c) : h), -999));
    return at(names, worst.reduce((b, v, c) => (v < at(worst, b) ? c : b), 0));
  },
});

const limits = computedTextTemplate({
  id: 'N07.limits-of-the-value',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const r = pickRivals(rng);
    const m = findGame(rng, (g) => drawGame(g, 3, 3, -6, 15), (g) => saddles(g).length === 0 && noTies(g));
    if (!m) return null;
    const [low, high] = [maximin(m), minimax(m)];
    const say = (a: number, b: number) => `Between ${sg(Math.min(a, b))} and ${sg(Math.max(a, b))}`;
    const [a2, b2] = [Math.max(...colLows(m)), Math.min(...rowHighs(m))];
    if (a2 === b2) return null;
    const all = m.flat();
    return {
      text: `${opening(r)}\n\nThe table has no saddle point. Each firm looks for its best fixed choice. Which limits for the value of the game follow from these two choices?`,
      tables: [payTable(r, m)],
      conventions: [PLAY(r)],
      hints: [`What can ${r.A} be sure of with one fixed choice? What is the most that ${r.B} can lose with one?`],
      working: [{ title: 'Row lows', text: lowsText(r, m) }, { title: 'Maximin', text: sg(low) }, { title: 'Column highs', text: highsText(r, m) }, { title: 'Minimax', text: sg(high) }],
      explanation: `${r.A} can be sure of ${sg(low)}, and ${r.B} can keep its loss down to ${sg(high)}. The value lies between these two, called the lower and the upper value of the game.`,
      correct: say(low, high),
      errors: [
        err(say(a2, b2), 'Exchanged the rows and the columns.', `${r.A} chooses a row, so its worst case is the lowest figure of a row. ${r.B} looks at the highest figure of a column.`, true),
        err(say(Math.min(...all), Math.max(...all)), 'Took the lowest and the highest figure of the table.', 'Both firms can do better than their worst cell by a careful choice.'),
        err(say(Math.min(...rowLows(m)), Math.max(...columnHighs(m))), 'Took the worst row low and the worst column high.', `${r.A} takes the best of its row lows, ${r.B} the lowest of its column highs.`),
        err(say(low, Math.min(...rowHighs(m))), 'Used the rows for both limits.', `The upper limit comes from ${r.B}, who chooses among the columns.`),
        err(say(Math.max(...colLows(m)), high), 'Used the columns for both limits.', `The lower limit comes from ${r.A}, who chooses among the rows.`),
      ].filter((e) => e.key === true || e.value !== say(a2, b2)),
    };
  },
  check: (q) => {
    const m = readGame(q);
    const sure = Math.max(...m.map((r) => r.reduce((a, b) => (b < a ? b : a))));
    const most = Math.min(...[0, 1, 2].map((c) => m.map((r) => at(r, c)).reduce((a, b) => (b > a ? b : a))));
    return `Between ${sg(sure)} and ${sg(most)}`;
  },
});

/** The row side pays the figures: wage rises, purchase prices, damages. */
const PAYERS = [
  { text: 'The management of Kaveri Spinning Mills and the workers’ union talk about a new wage. The table shows the **extra cost to the mill** in ₹ per worker per day. The mill chooses a row, the union a column.', who: 'the mill', side: 'Offer of the mill', rows: ['Flat rise', 'Rise by grade', 'Output bonus', 'Rise in steps'], cols: ['Strike notice', 'Go-slow', 'Press talks'], caption: 'Extra cost to the mill, ₹ per worker per day' },
  { text: 'Setubandh Builders buys steel from a single maker for one large bridge. The table shows the **price that the builder pays** above the list price, in ₹ per 100 kg. The builder chooses a row, the maker a column.', who: 'the builder', side: 'Plan of the builder', rows: ['Pay in advance', 'Monthly orders', 'One large order', 'Own transport'], cols: ['Quick supply', 'Fixed price', 'Price by month'], caption: 'Price paid by the builder above the list, ₹ per 100 kg' },
  { text: 'An insurance firm, Vishram General, and a lawyer for the owners of a burnt warehouse argue about a claim. The table shows the **amount that the insurer pays**, in ₹ lakh. The insurer chooses a row, the lawyer a column.', who: 'the insurer', side: 'Line of the insurer', rows: ['Quick offer', 'New survey', 'Go to court', 'Part payment'], cols: ['Old records', 'Expert report', 'Press campaign'], caption: 'Amount paid by the insurer, ₹ lakh' },
  { text: 'A town and a private bus firm settle the yearly support for a night service. The table shows the **amount that the town pays**, in ₹ lakh. The town chooses a row, the bus firm a column.', who: 'the town', side: 'Plan of the town', rows: ['Pay per trip', 'Pay per guest', 'Fixed sum', 'Loan of buses'], cols: ['Threat to stop', 'Fewer trips', 'Higher fares'], caption: 'Amount paid by the town, ₹ lakh' },
] as const;
const payerRow = computedTextTemplate({
  id: 'N07.choice-of-the-side-that-pays',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const p = rng.pick(PAYERS);
    const m = findGame(rng, (g) => drawGame(g, 4, 3, 5, 40), (g) => {
      const [lows, highs] = [rowLows(g), rowHighs(g)];
      const [i, slip, dream] = [best(highs, Math.min), best(lows, Math.max), best(lows, Math.min)];
      return lone(highs, Math.min(...highs)) && lone(lows, Math.max(...lows)) && lone(lows, Math.min(...lows)) && new Set([i, slip, dream]).size === 3;
    });
    if (!m) return null;
    const [lows, highs] = [rowLows(m), rowHighs(m)];
    const [i, slip, dream] = [best(highs, Math.min), best(lows, Math.max), best(lows, Math.min)];
    return {
      text: `${p.text}\n\nWhich row should ${p.who} choose, if it wants to be safe against the worst case?`,
      tables: [table([p.side, ...p.cols], m.map((row, k) => [at(p.rows, k), ...row.map(String)]), p.caption)],
      conventions: ['What one side pays, the other side gets. Both choose at the same time and know the table.'],
      hints: ['Is a high figure good or bad for the side that chooses the row?'],
      working: [{ title: 'Highest figure of each row', text: highs.map((h, k) => `${at(p.rows, k)}: ${h}`).join('; ') }, { title: 'Lowest of these', text: `${at(highs, i)}, in the row ${at(p.rows, i)}` }],
      explanation: `The figures are payments of ${p.who}, so the worst case of a row is its highest figure. ${at(p.rows, i)} limits the payment to ${at(highs, i)}. The rule is minimax, although ${p.who} stands in the rows.`,
      correct: at(p.rows, i),
      errors: others(4, i).map((k) => err(at(p.rows, k), k === slip ? 'Used maximin, as if the rows collected the figures.' : k === dream ? 'Took the row with the lowest single figure.' : 'Did not compare the highest figures of the rows.', `With this row, ${p.who} may have to pay ${at(highs, k)}, against ${at(highs, i)} at the most.`, k === slip ? true : undefined)),
    };
  },
  check: (q) => {
    const m = readGame(q);
    const safe = (cap: number) => m.findIndex((r) => r.every((v) => v <= cap));
    for (let cap = 0; cap < 60; cap++) if (safe(cap) >= 0) return at(rowNames(q), safe(cap));
    return '';
  },
});

// ---------------------------------------------------------------- c4: the saddle point

const withSaddle = (g: PayOffs) => saddles(g).length === 1;

const valueOf = computedTextTemplate({
  id: 'N07.value-of-the-game',
  conceptId: 'c4',
  difficulty: 'easy',
  build(rng) {
    const r = pickRivals(rng);
    const m = findGame(rng, (g) => drawGame(g, 3, 3, -9, 15), (g) => withSaddle(g) && maximin(g) !== 0);
    if (!m) return null;
    const v = maximin(m);
    const s = at(saddles(m), 0);
    const pool: CommonError<string>[] = [
      err(sg(Math.max(...m.flat())), 'Took the highest figure of the table.', `${r.B} will not choose the column in which this figure stands.`, true),
      err(sg(Math.min(...rowHighs(m))), 'Took the lowest of the row highs.', `${r.A} looks at the lowest figure of each row, and ${r.B} at the highest of each column.`),
      err(sg(Math.max(...colLows(m))), 'Took the highest of the column lows.', `${r.A} looks at the lowest figure of each row, and ${r.B} at the highest of each column.`),
      err(sg(-v), `Gave the result of ${r.B}.`, `The value is counted for ${r.A}, whose gains the table shows.`),
      err(sg(Math.min(...m.flat())), 'Took the lowest figure of the table.', `${r.A} can be sure of more.`),
    ];
    if (uniq(pool.map((e) => e.value).filter((x) => x !== sg(v))).length < 3 || pool[0]?.value === sg(v)) return null;
    return {
      text: `${opening(r)}\n\nWhat is the value of the game?`,
      tables: [payTable(r, m)],
      conventions: [PLAY(r)],
      hints: ['Find the lowest figure of each row and the highest of each column. Do two of them meet?'],
      working: [{ title: 'Row lows', text: `${list(rowLows(m))}; the highest is ${sg(v)}` }, { title: 'Column highs', text: `${list(columnHighs(m))}; the lowest is ${sg(v)}` }],
      explanation: `Maximin and minimax are both ${sg(v)}. They meet at ${at(r.rows, s.row)} against ${at(r.cols, s.col)}, the saddle point. The value of the game is ${sg(v)} for ${r.A}.`,
      correct: sg(v),
      errors: pool,
    };
  },
  check: (q) => {
    const m = readGame(q);
    // Walk through all cells: neither side would leave the solution alone.
    for (const row of m) for (const [j, v] of row.entries()) if (row.every((x) => x >= v) && m.every((x) => at(x, j) <= v)) return sg(v);
    return '';
  },
});

const saddlePair = computedTextTemplate({
  id: 'N07.pair-at-the-saddle-point',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const r = pickRivals(rng);
    const m = findGame(rng, (g) => drawGame(g, 3, 4, -9, 15), withSaddle);
    if (!m) return null;
    const s = at(saddles(m), 0);
    const say = (i: number, j: number) => `${at(r.rows, i)} against ${at(r.cols, j)}`;
    const bold = best(rowHighs(m), Math.max);
    const dream = best(colLows(m), Math.min);
    const reply = at(m, bold).indexOf(Math.min(...at(m, bold)));
    const v = maximin(m);
    const pool: CommonError<string>[] = [
      err(say(bold, at(m, bold).indexOf(Math.max(...at(m, bold)))), 'Took the pair with the highest figure.', `${r.B} would leave this column at once, as another one costs it less.`, true),
      err(say(columnOf(m, dream).indexOf(Math.min(...columnOf(m, dream))), dream), 'Took the pair with the lowest figure.', `${r.A} would not stay in this row.`),
      err(say(bold, reply), `Took the boldest row of ${r.A} and the best reply of ${r.B}.`, `The figure is ${sg(at(at(m, bold), reply))}. Another row of ${r.A} is better against this column, or has a better worst case.`),
      ...others(3, s.row).map((i) => err(say(i, s.col), `Found the right column, but not the right row.`, `The figure is ${sg(at(at(m, i), s.col))}. ${r.A} gets ${sg(v)} with ${at(r.rows, s.row)}.`)),
      ...others(4, s.col).map((j) => err(say(s.row, j), `Found the right row, but not the right column.`, `The figure is ${sg(at(at(m, s.row), j))}. ${r.B} gives up only ${sg(v)} with ${at(r.cols, s.col)}.`)),
    ];
    if (pool[0]?.value === say(s.row, s.col)) return null;
    // A cell that equals the value would not be shown to be worse.
    const tie = at(m, s.row).filter((x) => x === v).length > 1 || columnOf(m, s.col).filter((x) => x === v).length > 1;
    if (tie) return null;
    return {
      text: `${opening(r)}\n\nAt which pair of choices does neither firm gain by changing its choice alone?`,
      tables: [payTable(r, m)],
      conventions: [PLAY(r)],
      hints: ['The figure must be the lowest of its row and the highest of its column.'],
      working: [{ title: 'Row lows', text: `${lowsText(r, m)}. Highest: ${sg(v)}` }, { title: 'Column highs', text: `${highsText(r, m)}. Lowest: ${sg(v)}` }],
      explanation: `${say(s.row, s.col)}, with ${sg(v)}. This is the lowest figure of its row and the highest of its column: the saddle point. It is also called the equilibrium point.`,
      correct: say(s.row, s.col),
      errors: pool,
    };
  },
  check: (q) => {
    const m = readGame(q);
    const hits = m.flatMap((row, i) => row.flatMap((v, j) => (row.every((x) => x >= v) && m.every((x) => at(x, j) <= v) ? [`${at(rowNames(q), i)} against ${at(colNames(q), j)}`] : [])));
    return hits.length === 1 ? at(hits, 0) : '';
  },
});

const fairness = computedTextTemplate({
  id: 'N07.is-the-game-fair',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const r = pickRivals(rng);
    const kind = rng.pick(['fair', 'A', 'B', 'none'] as const);
    const m = findGame(rng, (g) => drawGame(g, 3, 3, -9, 10), (g) => {
      const v = maximin(g);
      return kind === 'none' ? saddles(g).length === 0 && v < 0 && minimax(g) > 0 : withSaddle(g) && (kind === 'fair' ? v === 0 : kind === 'A' ? v > 0 : v < 0);
    }, 900);
    if (!m) return null;
    const v = maximin(m);
    const text = { fair: 'It has a saddle point and is fair', A: `It has a saddle point and favours ${r.A}`, B: `It has a saddle point and favours ${r.B}`, none: 'It has no saddle point' };
    const total = sum(m.flat());
    const key = kind === 'none' ? 'fair' : kind === 'fair' ? (total >= 0 ? 'A' : 'B') : 'none';
    const facts = `Row lows: ${list(rowLows(m))}. Column highs: ${list(columnHighs(m))}.`;
    const why = kind === 'none' ? `${facts} The highest row low is ${sg(v)} and the lowest column high ${sg(minimax(m))}, so they do not meet.` : `${facts} They meet at ${sg(v)}.`;
    const slip = { fair: 'Took the game for fair.', A: `Saw an advantage for ${r.A}.`, B: `Saw an advantage for ${r.B}.`, none: 'Saw no saddle point.' };
    return {
      text: `${opening(r)}\n\nWhich statement about this game is correct?`,
      tables: [payTable(r, m)],
      conventions: [PLAY(r), 'A game is fair if its value is zero.'],
      hints: ['Compare the highest row low with the lowest column high. The number of plus and minus signs does not matter.'],
      working: [{ title: 'Row lows', text: `${list(rowLows(m))}; maximin ${sg(v)}` }, { title: 'Column highs', text: `${list(columnHighs(m))}; minimax ${sg(minimax(m))}` }],
      explanation: kind === 'none' ? `Maximin ${sg(v)} and minimax ${sg(minimax(m))} differ, so there is no saddle point. With single choices alone, the value is not settled.` : `Maximin and minimax are both ${sg(v)}. ${kind === 'fair' ? 'With a value of nil, neither firm has an advantage.' : `A value ${v > 0 ? 'above' : 'below'} nil favours ${v > 0 ? r.A : r.B}.`}`,
      correct: text[kind],
      errors: (['fair', 'A', 'B', 'none'] as const).filter((k) => k !== kind).map((k) => err(text[k], slip[k], why, k === key ? true : undefined)),
    };
  },
  check: (q) => {
    const r = rivalsOf(q);
    const m = readGame(q);
    const hit = m.flatMap((row) => row.filter((v, j) => row.every((x) => x >= v) && [0, 1, 2].every((k) => at(at(m, k), j) <= v)));
    if (hit.length === 0) return 'It has no saddle point';
    const v = at(hit, 0);
    return v === 0 ? 'It has a saddle point and is fair' : `It has a saddle point and favours ${v > 0 ? r.A : r.B}`;
  },
});

const pAndQ = computedTextTemplate({
  id: 'N07.unknown-pay-offs',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const r = pickRivals(rng);
    const g = findGame(rng, (x) => ({ m: drawGame(x, 3, 3, -5, 14), i: x.int(0, 2), j: x.int(0, 2) }), ({ m, i, j }) => {
      const v = at(at(m, i), j);
      return v !== 0 && at(m, i).every((x, k) => k === j || x > v) && m.every((row, k) => k === i || at(row, j) < v);
    }, 3000);
    if (!g) return null;
    const { m, i, j } = g;
    const v = at(at(m, i), j);
    const [jr, ic] = [at(others(3, j), rng.int(0, 1)), at(others(3, i), rng.int(0, 1))];
    const rowIsP = rng.bool();
    const [inRow, inCol] = rowIsP ? ['p', 'q'] : ['q', 'p'];
    const shown = m.map((row, a) => row.map((x, b) => (a === i && b === jr ? inRow : a === ic && b === j ? inCol : x)));
    // p first, as the options are read.
    const say = (rowUp: boolean, colUp: boolean) => {
      const [x, y] = [`${sg(v)} or ${rowUp ? 'more' : 'less'}`, `${sg(v)} or ${colUp ? 'more' : 'less'}`];
      return rowIsP ? `p is ${x}, and q is ${y}` : `p is ${y}, and q is ${x}`;
    };
    return {
      text: `${opening(r)} Two figures, p and q, are not known yet.\n\n${at(r.rows, i)} against ${at(r.cols, j)}, with ${sg(v)}, is to be a saddle point. For which p and q is this so?`,
      tables: [payTable(r, shown)],
      conventions: [PLAY(r)],
      hints: ['A saddle point is the lowest figure of its row and the highest of its column.'],
      working: [{ title: `Row ${at(r.rows, i)}`, text: `${sg(v)} must be the lowest, so ${inRow} is ${sg(v)} or more` }, { title: `Column ${at(r.cols, j)}`, text: `${sg(v)} must be the highest, so ${inCol} is ${sg(v)} or less` }],
      explanation: `${inRow} stands in the row of the saddle point and must not be lower than ${sg(v)}. ${inCol} stands in its column and must not be higher. Figures outside this row and this column play no part.`,
      correct: say(true, false),
      errors: [
        err(say(false, true), 'Exchanged the tests for row and column.', `In its row the saddle point is the lowest figure, in its column the highest.`, true),
        err(say(true, true), 'Tested both figures as in a row.', `If ${inCol} were higher than ${sg(v)}, ${r.A} would change to its row.`),
        err(say(false, false), 'Tested both figures as in a column.', `If ${inRow} were lower than ${sg(v)}, ${r.B} would change to its column.`),
      ],
    };
  },
  check: (q) => {
    const cells = (q.prompt.tables?.[0]?.rows ?? []).map((x) => x.slice(1));
    const [, row, col, v] = /\n\n(.+?) against (.+?), with (−?\d+), is/.exec(q.prompt.text) as unknown as [string, string, string, string];
    const [i, j, want] = [rowNames(q).indexOf(row), colNames(q).indexOf(col), readSigned(v)];
    // Put figures a little above and below into the table and see when the cell is a saddle point.
    const holds = (p: number, z: number) => {
      const m = cells.map((x) => x.map((c) => (c === 'p' ? p : c === 'q' ? z : readSigned(c))));
      return saddles(m).some((s) => s.row === i && s.col === j);
    };
    const way = (up: boolean) => `${sg(want)} or ${up ? 'more' : 'less'}`;
    for (const a of [true, false]) for (const b of [true, false]) if ([0, 1, 5].every((d) => holds(want + (a ? d : -d), want + (b ? d : -d)))) return `p is ${way(a)}, and q is ${way(b)}`;
    return '';
  },
});

// ---------------------------------------------------------------- c5 and c6: dominance

const beats = (x: readonly number[], y: readonly number[]) => x.every((v, k) => v >= at(y, k));
/** Lines that some other line matches or beats; `up` when high figures are wanted. */
const weak = (lines: PayOffs, up: boolean) => lines.flatMap((x, i) => (lines.some((y, k) => k !== i && (up ? beats(y, x) : beats(x, y))) ? [i] : []));

const dominatedRow = computedTextTemplate({
  id: 'N07.row-to-strike-out',
  conceptId: 'c5',
  difficulty: 'easy',
  build(rng) {
    const r = pickRivals(rng);
    const m = findGame(rng, (g) => drawGame(g, 4, 3, -8, 15), (g) => {
      const gone = weak(g, true);
      return gone.length === 1 && noTies(g) && best(rowLows(g), Math.min) !== gone[0];
    });
    if (!m) return null;
    const i = at(weak(m, true), 0);
    const by = m.findIndex((x, k) => k !== i && beats(x, at(m, i)));
    const low = best(rowLows(m), Math.min);
    return {
      text: `${opening(r)}\n\nWhich choice of ${r.A} can be struck out at once, as another single choice is better in every case?`,
      tables: [payTable(r, m)],
      conventions: [PLAY(r)],
      hints: ['Compare two rows at a time, column by column. One must be lower in all columns.'],
      working: [{ title: at(r.rows, i), text: list(at(m, i)) }, { title: at(r.rows, by), text: list(at(m, by)) }, { title: 'Comparison', text: 'the second row is higher in every column' }],
      explanation: `${at(r.rows, by)} brings more than ${at(r.rows, i)} in each of the three columns. So ${at(r.rows, i)} is dominated, and ${r.A} never needs it.`,
      correct: at(r.rows, i),
      errors: others(4, i).map((k) => err(at(r.rows, k), k === low ? 'Struck out the row with the lowest single figure.' : k === by ? 'Struck out the better of the two rows.' : 'Struck out a row that no other row beats everywhere.', k === by ? `${at(r.rows, by)} is the higher row. ${r.A} wants high figures and keeps it.` : `No other row is higher in all three columns, so ${at(r.rows, k)} may still be useful.`, k === low ? true : undefined)),
    };
  },
  check: (q) => {
    const m = readGame(q);
    const gone = rowNames(q).filter((_, i) => m.some((x, k) => k !== i && x.filter((v, c) => v > at(at(m, i), c)).length === 3));
    return gone.length === 1 ? at(gone, 0) : '';
  },
});

const dominatedColumn = computedTextTemplate({
  id: 'N07.column-to-strike-out',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const r = pickRivals(rng);
    const m = findGame(rng, (g) => drawGame(g, 3, 4, -8, 15), (g) => {
      const lines = [0, 1, 2, 3].map((c) => columnOf(g, c));
      return noTies(g) && weak(lines, false).length === 1 && lines.filter((x) => beats(at(lines, at(weak(lines, false), 0)), x)).length === 2;
    });
    if (!m) return null;
    const lines = [0, 1, 2, 3].map((c) => columnOf(m, c));
    const j = at(weak(lines, false), 0);
    const by = lines.findIndex((x, k) => k !== j && beats(at(lines, j), x));
    return {
      text: `${opening(r)}\n\nWhich choice of **${r.B}** can be struck out at once, as another single choice is better in every case?`,
      tables: [payTable(r, m)],
      conventions: [PLAY(r)],
      hints: [`${r.B} pays the figures. Does it want a high column or a low one?`],
      working: [{ title: at(r.cols, j), text: list(at(lines, j)) }, { title: at(r.cols, by), text: list(at(lines, by)) }, { title: 'Comparison', text: 'the second column is lower in every row' }],
      explanation: `${r.B} gives up less with ${at(r.cols, by)} than with ${at(r.cols, j)}, whatever ${r.A} does. So ${at(r.cols, j)} is dominated. For columns, the higher one goes.`,
      correct: at(r.cols, j),
      errors: others(4, j).map((k) => err(at(r.cols, k), k === by ? 'Struck out the lower column, as one does with rows.' : 'Struck out a column that no other column beats everywhere.', k === by ? `${r.B} pays the figures, so the lower column is the better one.` : `No other column is lower in all three rows, so ${at(r.cols, k)} may still be useful.`, k === by ? true : undefined)),
    };
  },
  check: (q) => {
    const m = readGame(q);
    const col = (c: number) => m.map((x) => at(x, c));
    const gone = colNames(q).filter((_, j) => [0, 1, 2, 3].some((k) => k !== j && col(k).filter((v, i) => v < at(col(j), i)).length === 3));
    return gone.length === 1 ? at(gone, 0) : '';
  },
});

const size = (rows: number, cols: number) => `${rows} ${rows === 1 ? 'row' : 'rows'} and ${cols} ${cols === 1 ? 'column' : 'columns'}`;
const sizeLeft = computedTextTemplate({
  id: 'N07.size-after-dominance',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const r = pickRivals(rng);
    const want = rng.pick(['2 2', '2 3', '3 2', '1 1', '2 2'] as const);
    const m = findGame(rng, (g) => drawGame(g, 4, 4, -9, 20), (g) => {
      if (!noTies(g)) return false;
      const x = reduceGame(g);
      return `${x.rows.length} ${x.cols.length}` === want && x.cuts.some((c, k) => k > 0 && c.line !== x.cuts[k - 1]?.line);
    }, 3000);
    if (!m) return null;
    const x = reduceGame(m);
    const once = [4 - weak(m, true).length, 4 - weak([0, 1, 2, 3].map((c) => columnOf(m, c)), false).length] as const;
    const name = (c: (typeof x.cuts)[number]) => `${at(c.line === 'row' ? r.rows : r.cols, c.index)} (${c.line}, beaten by ${at(c.line === 'row' ? r.rows : r.cols, at(c.by, 0))})`;
    const [a, b] = [x.rows.length, x.cols.length];
    const wrongs: CommonError<string>[] = [
      err(size(...once), 'Compared the lines of the full table once and then stopped.', 'After each line that goes, the others must be compared again over the shorter lines.', true),
      err(size(b, a), 'Exchanged rows and columns.', `Rows are choices of ${r.A}, columns those of ${r.B}.`),
      err(size(a, 4), 'Struck out rows only.', `${r.B} also has choices that it never needs.`),
      err(size(4, b), 'Struck out columns only.', `${r.A} also has choices that it never needs.`),
      err(size(a + 1, b), 'Kept one row too many.', `These lines go, in this order: ${x.cuts.map(name).join('; ')}.`),
      err(size(a, b + 1), 'Kept one column too many.', `These lines go, in this order: ${x.cuts.map(name).join('; ')}.`),
      ...(a > 1 ? [err(size(a - 1, b), 'Struck out one row too many.', 'A row goes only if another one is higher in every column that is left.')] : []),
      ...(b > 1 ? [err(size(a, b - 1), 'Struck out one column too many.', 'A column goes only if another one is lower in every row that is left.')] : []),
    ];
    if (wrongs[0]?.value === size(a, b)) return null;
    return {
      text: `${opening(r)}\n\nBoth firms strike out every choice that another single choice beats, again and again until none is left. What size has the table at the end?`,
      tables: [payTable(r, m)],
      conventions: [PLAY(r), 'Compare one row with one row and one column with one column. Averages of rows or columns are not used.'],
      hints: ['After each line that goes, look at the rest again. A shorter line is beaten more easily.'],
      working: [...x.cuts.map((c, k) => ({ title: `Step ${k + 1}`, text: `out goes ${name(c)}` })), { title: 'Left', text: `${x.rows.map((k) => at(r.rows, k)).join(', ')} against ${x.cols.map((k) => at(r.cols, k)).join(', ')}` }],
      explanation: `${x.cuts.length} lines go one after the other. What is left has ${size(a, b)}. The value of the game has not changed.`,
      correct: size(a, b),
      errors: wrongs,
    };
  },
  check: (q) => {
    // The columns first this time: with no equal figures, the order of the cuts makes no difference.
    let m = readGame(q);
    for (let again = true; again;) {
      again = false;
      const turned = otherSide(m);
      const c = turned.findIndex((x, k) => turned.some((y, l) => l !== k && y.every((v, i) => v > at(x, i))));
      if (c >= 0) { m = m.map((row) => row.filter((_, k) => k !== c)); again = true; continue; }
      const i = m.findIndex((x, k) => m.some((y, l) => l !== k && y.every((v, n) => v > at(x, n))));
      if (i >= 0) { m = m.filter((_, k) => k !== i); again = true; }
    }
    return size(m.length, at(m, 0).length);
  },
});

const byAverage = computedTextTemplate({
  id: 'N07.beaten-by-an-average',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const r = pickRivals(rng);
    const rows = rng.bool();
    /** Every line that the average of two others matches or beats, for a player who wants high figures. */
    const loose = (lines: PayOffs) => lines.flatMap((x, i) => lines.flatMap((y, a) => lines.flatMap((z, b) => (a < b && a !== i && b !== i && x.every((v, k) => 2 * v <= at(y, k) + at(z, k)) ? [{ i, a, b }] : []))));
    const view = (g: PayOffs) => (rows ? g : otherSide(g));
    const m = findGame(rng, (g) => (rows ? drawGame(g, 4, 3, -6, 16) : drawGame(g, 3, 4, -6, 16)), (g) => weak(view(g), true).length === 0 && loose(view(g)).length === 1 && noTies(g), 3000);
    if (!m) return null;
    const hit = at(loose(view(m)), 0);
    const names = rows ? r.rows : r.cols;
    const lines = rows ? m : [0, 1, 2, 3].map((c) => columnOf(m, c));
    const mean = at(lines, hit.a).map((v, k) => (v + at(at(lines, hit.b), k)) / 2);
    const who = rows ? r.A : r.B;
    const totals = lines.map(sum);
    const slip = at(others(4, hit.i).sort((a, b) => (rows ? at(totals, a) - at(totals, b) : at(totals, b) - at(totals, a))), 0);
    const word = rows ? 'high' : 'low';
    return {
      text: `${opening(r)}\n\nNo single choice beats another here. Still, one choice of **${who}** can be struck out, as the average of two of its other choices is as good or better in every case. Which one?`,
      tables: [payTable(r, m)],
      conventions: [PLAY(r), 'The average is the plain average of two lines, half of each.'],
      hints: [`Look for a ${rows ? 'row' : 'column'} without any very ${rows ? 'high' : 'low'} figure. ${who} wants ${rows ? 'high' : 'low'} figures.`],
      working: [
        { title: at(names, hit.i), text: list(at(lines, hit.i)) },
        { title: `Average of ${at(names, hit.a)} and ${at(names, hit.b)}`, text: list(mean) },
        { title: 'Comparison', text: `the average is as ${word} or ${word}er in every ${rows ? 'column' : 'row'}` },
      ],
      explanation: `Half ${at(names, hit.a)} and half ${at(names, hit.b)} give ${list(mean)}, against ${list(at(lines, hit.i))} for ${at(names, hit.i)}. So ${who} can do without ${at(names, hit.i)}.`,
      correct: at(names, hit.i),
      errors: others(4, hit.i).map((k) => err(at(names, k), k === slip ? `Struck out the ${rows ? 'row with the lowest' : 'column with the highest'} total.` : 'Struck out a line that no average beats everywhere.', `For each pair of the other choices, there is a ${rows ? 'column' : 'row'} in which their average is worse for ${who} than ${at(names, k)}.`, k === slip ? true : undefined)),
    };
  },
  check: (q) => {
    const r = rivalsOf(q);
    const rows = q.prompt.text.includes(`one choice of **${r.A}**`);
    const m = readGame(q);
    const lines = rows ? m : colNames(q).map((_, c) => m.map((x) => at(x, c)));
    const gone = (rows ? rowNames(q) : colNames(q)).filter((_, i) =>
      lines.some((y, a) => lines.some((z, b) => a !== b && a !== i && b !== i && at(lines, i).every((v, k) => { const mean = (at(y, k) + at(z, k)) / 2; return rows ? mean >= v : mean <= v; }))));
    return gone.length === 1 ? at(gone, 0) : '';
  },
});

// ---------------------------------------------------------------- c7: from business figures to a table

const MARKETS = [
  { firm: 'Himgiri Soaps', goods: 'cakes of soap', ads: ['No campaign', 'Wall posters', 'Radio', 'Television'] },
  { firm: 'Annada Mills', goods: 'packets of rice flakes', ads: ['No campaign', 'Shop boards', 'Newspapers', 'Television'] },
  { firm: 'Rituraj Candles', goods: 'boxes of candles', ads: ['No campaign', 'Leaflets', 'Radio', 'Bus panels'] },
  { firm: 'Sahasra Notebooks', goods: 'packs of notebooks', ads: ['No campaign', 'School visits', 'Newspapers', 'Television'] },
  { firm: 'Bhoomika Seeds', goods: 'packs of seed', ads: ['No campaign', 'Village fairs', 'Radio', 'Television'] },
] as const;
const RIVAL = ['Rival: none', 'Rival: small', 'Rival: large'] as const;
/** Shares of a market in per cent: more for a dearer campaign, less against a stronger rival. */
function drawMarket(rng: Rng) {
  const k = rng.pick(MARKETS);
  const market = rng.pick([20000, 40000, 50000, 60000, 80000]);
  const price = rng.int(20, 60);
  const margin = rng.int(5, 15);
  const base = [rng.int(44, 50), rng.int(38, 43), rng.int(24, 34)];
  let up = 0;
  const share = k.ads.map((_, i) => { up += i === 0 ? 0 : rng.int(2, 9); return base.map((b, j) => b + up + (i === 0 ? 0 : rng.int(-2, 2) + (j === 2 ? i : 0))); });
  const unit = (market * margin) / 100;
  const cost = k.ads.map((_, i) => (i === 0 ? 0 : Math.round((unit * (4 * i + rng.int(0, 3))) / 1000) * 1000));
  const profit = share.map((row, i) => row.map((s) => s * unit - at(cost, i)));
  return { ...k, market, price, margin, share, cost, profit };
}
const setting = (k: ReturnType<typeof drawMarket>) => `${k.firm} and one rival share a market of ${count(k.market)} ${k.goods} a year. ${k.firm} sells at ${rupees(k.price)} each, with a variable cost of ${rupees(k.price - k.margin)}. The table shows the market share of ${k.firm} for each pair of campaigns, and what its own campaign costs.`;
const shareTable = (k: ReturnType<typeof drawMarket>) => table([`Campaign of ${k.firm.split(' ')[0]}`, ...RIVAL, 'Cost of campaign'], k.share.map((row, i) => [at(k.ads, i), ...row.map((s) => `${s}%`), rupees(at(k.cost, i))]), `Market share of ${k.firm}`);

const cellProfit = figureTemplate({
  id: 'N07.profit-for-one-pair',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = drawMarket(rng);
    const [i, j] = [rng.int(1, 3), rng.int(0, 2)];
    const s = at(at(k.share, i), j);
    const [units, cost] = [(k.market * s) / 100, at(k.cost, i)];
    const answer = units * k.margin - cost;
    if (answer < 20000 || !Number.isInteger(units)) return null;
    return {
      text: `${setting(k)}\n\nWhich yearly profit belongs in the pay-off table for **${at(k.ads, i)}** against **${at(RIVAL, j)}**?`,
      tables: [shareTable(k)],
      conventions: ['The pay-off is the contribution less the cost of the firm’s own campaign. Other fixed cost is the same in all cases and is left out.'],
      hints: ['From the share to units, from units to contribution, then the campaign.'],
      working: [{ title: 'Units', text: `${count(k.market)} × ${s}% = ${count(units)}` }, { title: 'Contribution', text: `${count(units)} × (${rupees(k.price)} − ${rupees(k.price - k.margin)}) = ${rupees(units * k.margin)}` }, { title: 'Profit', text: `${rupees(units * k.margin)} − ${rupees(cost)} = ${rupees(answer)}` }],
      explanation: `${s}% of the market are ${count(units)} units, which contribute ${rupees(units * k.margin)}. After the campaign, ${rupees(answer)} are left.`,
      answer,
      errors: [
        err(units * k.margin, 'Left out the cost of the campaign.', `This campaign costs ${rupees(cost)}, and that is part of the choice.`, true),
        err(units * k.price - cost, 'Used the price in place of the contribution.', `Each unit also has a variable cost of ${rupees(k.price - k.margin)}.`),
        err(k.market * k.margin - cost, 'Took the whole market.', `Only ${s}% of the market buy from ${k.firm}.`),
        err(answer - cost, 'Took off the cost of the campaign twice.', 'It is paid once a year.'),
        err((k.market * at(at(k.share, i - 1), j)) / 100 * k.margin - cost, 'Read the share one row too high.', `The share for ${at(k.ads, i)} is ${s}%.`),
      ],
    };
  },
  check: (q) => {
    const [, own, his] = /for \*\*(.+?)\*\* against \*\*(.+?)\*\*/.exec(q.prompt.text) as unknown as [string, string, string];
    const row = q.prompt.tables?.[0]?.rows.find((x) => x[0] === own) ?? [];
    const [price, vary] = amounts(q) as [number, number];
    const per = (grab(q, /market of ([\d,]+)/) / 100) * (price - vary);
    return per * readSigned(row[(q.prompt.tables?.[0]?.head ?? []).indexOf(his)]) - readSigned(row.at(-1));
  },
});

const policy = computedTextTemplate({
  id: 'N07.cautious-campaign',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    for (let tries = 0; tries < 200; tries++) {
      const k = drawMarket(rng);
      const lows = k.profit.map((row) => Math.min(...row));
      const [i, share, bold] = [best(lows, Math.max), best(k.share.map((r) => Math.min(...r)), Math.max), best(k.profit.map((r) => Math.max(...r)), Math.max)];
      const sorted = [...lows].sort((a, b) => b - a);
      if (at(sorted, 0) - at(sorted, 1) < 2000 || share === i || lows.some((x) => x <= 0) || !lows.every(Number.isInteger)) continue;
      if (i === 1 && rng.bool(0.3)) continue;
      return {
        text: `${setting(k)}\n\n${k.firm} does not know what the rival will do, and it wants the highest profit in the worst case. Which campaign should it choose?`,
        tables: [shareTable(k)],
        conventions: ['Profit is the contribution less the cost of the firm’s own campaign. Other fixed cost is the same in all cases.'],
        hints: ['A dearer campaign brings a larger share. Does it also bring more profit?'],
        working: k.ads.map((a, x) => ({ title: a, text: `lowest share ${Math.min(...at(k.share, x))}%: ${rupees((k.market * k.margin * Math.min(...at(k.share, x))) / 100)} − ${rupees(at(k.cost, x))} = ${rupees(at(lows, x))}` })),
        explanation: `With **${at(k.ads, i)}**, the firm earns at least ${rupees(at(lows, i))}, more than in the worst case of any other campaign. The rule is maximin, used on profits and not on shares.`,
        correct: at(k.ads, i),
        errors: others(4, i).map((x) => err(at(k.ads, x), x === share ? 'Went by the largest share.' : x === bold ? 'Went by the highest profit of the table.' : 'Did not work out the lowest profit of each row.', `Its lowest profit is ${rupees(at(lows, x))}, against ${rupees(at(lows, i))}.`, x === share ? true : undefined)),
      };
    }
    return null;
  },
  check: (q) => {
    const [price, vary] = amounts(q) as [number, number];
    const per = (grab(q, /market of ([\d,]+)/) / 100) * (price - vary);
    const worst = (q.prompt.tables?.[0]?.rows ?? []).map((x) => ({ name: at(x, 0), low: Math.min(...x.slice(1, 4).map((c) => readSigned(c) * per - readSigned(x[4]))) }));
    return at(worst.sort((a, b) => b.low - a.low), 0).name;
  },
});

export const figureTemplates: Template[] = [readCell, otherTable, maximinRow, minimaxColumn, limits, payerRow, valueOf, saddlePair, fairness, pAndQ, dominatedRow, dominatedColumn, sizeLeft, byAverage, cellProfit, policy].map((t) => twoMarks(t as Template));
