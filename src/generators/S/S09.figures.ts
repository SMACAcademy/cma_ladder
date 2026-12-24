/** S09 templates with figures: relative market share and market growth (c2, c3), cash between the units (c5), the market chosen too narrowly (c6), scores for the business screen (c7). */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { PERCENT, count, figureTemplate, grab, near, pickFirm, type OptionFormat } from '../C/costing.shared';
import { atTwoMarks, computedTextTemplate, err } from './S06.kit';

export type Cell = 'star' | 'question' | 'cow' | 'dog';
export const CELL_NAME: Record<Cell, string> = { star: 'Star', question: 'Question mark', cow: 'Cash cow', dog: 'Dog' };
export const cellOf = (relative: number, growth: number, line: number): Cell => (growth > line ? (relative > 1 ? 'star' : 'question') : relative > 1 ? 'cow' : 'dog');
/** The four cells as words of share and growth. */
const DESCRIBED: Record<Cell, string> = {
  star: 'A star has a high share in a fast-growing market.',
  question: 'A question mark has a low share in a fast-growing market.',
  cow: 'A cash cow has a high share in a slow-growing market.',
  dog: 'A dog has a low share in a slow-growing market.',
};
const flipShare: Record<Cell, Cell> = { star: 'question', question: 'star', cow: 'dog', dog: 'cow' };
const flipGrowth: Record<Cell, Cell> = { star: 'cow', cow: 'star', question: 'dog', dog: 'question' };

export const RELATIVE = 'Relative market share = own market share ÷ market share of the largest rival.';
export const linesNote = (line: number) => `The share is high if the relative market share is above 1. Growth is high if the market grows by more than ${line}% a year.`;
const TIMES: OptionFormat = { dp: 2, text: (n) => toDecimals(n, 2), roundingNote: 'Shares in the options are rounded to two decimal places.' };
const SCORE: OptionFormat = { dp: 2, text: (n) => toDecimals(n, 2), roundingNote: 'Scores in the options are rounded to two decimal places.' };
const CRORE: OptionFormat = { dp: 0, text: (n) => `₹ ${count(n)} crore`, roundingNote: 'Amounts in the options are rounded to the nearest crore.' };
const two = (n: number) => String(Math.round(n * 100) / 100);

const GOODS = ['ceiling fans', 'bath soap', 'steel trunks', 'school bags', 'pressure cookers', 'bicycle tyres', 'water filters', 'hair oil', 'umbrellas', 'biscuits', 'floor tiles', 'table lamps'] as const;
const num = (s: string | undefined) => Number((s ?? '').replace(/[%₹,\s]/g, ''));
const rowsOf = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];

// ---------------------------------------------------------------- c2

const relative = figureTemplate({
  id: 'S09.relative-share', conceptId: 'c2', difficulty: 'easy', format: TIMES,
  build(rng) {
    const firm = pickFirm(rng);
    const [own, big, mid] = [rng.int(10, 36), rng.int(16, 30), rng.int(8, 15)];
    if (own === big) return null;
    const rest = 100 - own - big - mid;
    if (rest < 10) return null;
    const rivals = rng.shuffle([['Rival A', big], ['Rival B', mid]] as [string, number][]).map(([, x], i): [string, number] => [i === 0 ? 'Rival A' : 'Rival B', x]);
    return {
      text: `The table shows how the market for ${rng.pick(GOODS)} is divided. What is the relative market share of ${firm}?`,
      tables: [table(['Seller', 'Market share'], [[firm, `${own}%`], ...rivals.map(([n, x]) => [n, `${x}%`]), ['Many small sellers together', `${rest}%`]])],
      conventions: [RELATIVE],
      hints: ['Which single rival is the largest? The small sellers are no single rival.'],
      working: [{ title: 'Largest rival', text: `${big}%` }, { title: 'Relative market share', text: `${own} ÷ ${big} = ${two(own / big)}` }],
      explanation: `${two(own / big)}. ${own > big ? 'The figure is above 1, so the firm leads its market.' : 'The figure is below 1, so a rival leads the market.'}`,
      answer: own / big,
      errors: [
        err(big / own, 'Turned the division round.', `This is the share of the rival seen from the firm: ${big} ÷ ${own}. The own share comes first.`, true),
        err(own / mid, 'Took the wrong rival.', `This compares with a rival that holds ${mid}%. The largest one holds ${big}%.`),
        err(own / (100 - own), 'Compared with all others together.', `This is ${own} ÷ ${100 - own}. Only the largest single rival counts.`),
        err(own / rest, 'Took the small sellers for one rival.', `The ${rest}% belong to many sellers. None of them is the largest rival.`),
      ],
    };
  },
  check(q) {
    const r = rowsOf(q);
    return num(r[0]?.[1]) / Math.max(num(r[1]?.[1]), num(r[2]?.[1]));
  },
});

const fromSales = figureTemplate({
  id: 'S09.relative-share-from-sales', conceptId: 'c2', difficulty: 'medium', format: TIMES,
  build(rng) {
    const firm = pickFirm(rng);
    const market = rng.step(400, 1200, 50);
    const share = rng.int(12, 36);
    const own = (market * share) / 100;
    const rival = rng.step(60, 300, 10);
    const second = rng.step(40, 200, 10);
    if (!Number.isInteger(own) || own === rival || second > 0.8 * rival || (own + rival + second) / market > 0.9 || rival / market < 0.1) return null;
    return {
      text: `Buyers spend ₹ ${count(market)} crore a year on ${rng.pick(GOODS)}. ${firm} holds ${share}% of this market. Its largest rival sells for ₹ ${rival} crore, the next one for ₹ ${second} crore. What is the relative market share of ${firm}?`,
      conventions: [RELATIVE],
      hints: ['Bring both sellers to the same measure first: both in ₹ crore or both in per cent.'],
      working: [{ title: 'Own sales', text: `₹ ${count(market)} crore × ${share}% = ₹ ${own} crore` }, { title: 'Relative market share', text: `${own} ÷ ${rival} = ${two(own / rival)}` }],
      explanation: `${two(own / rival)}. The market as a whole cancels out, so sales can be compared in place of shares.`,
      answer: own / rival,
      errors: [
        err(own / market, 'Gave the plain market share.', `${share}% is the share of the whole market. The relative share compares with the largest rival.`, true),
        err(rival / own, 'Turned the division round.', 'The own figure stands above the line, the figure of the rival below it.'),
        err(own / (market - own), 'Compared with all others together.', `₹ ${count(market - own)} crore are the sales of all others. Only the largest rival counts.`),
        err(own / second, 'Took the wrong rival.', `The seller with ₹ ${second} crore is smaller than the one with ₹ ${rival} crore. The largest rival counts.`),
      ],
    };
  },
  check: (q) => (grab(q, /spend ₹ ([\d,]+) crore/) * grab(q, /holds (\d+)%/)) / 100 / grab(q, /sells for ₹ (\d+) crore/),
});

const backwards = figureTemplate({
  id: 'S09.sales-from-relative-share', conceptId: 'c2', difficulty: 'complex', format: CRORE,
  build(rng) {
    const firm = pickFirm(rng);
    const market = rng.step(300, 1500, 50);
    const rivalShare = rng.step(10, 32, 2);
    const rel = rng.pick([0.4, 0.5, 0.6, 0.75, 0.8, 1.25, 1.5, 1.6, 2]);
    const rival = (market * rivalShare) / 100;
    const own = rival * rel;
    if (!Number.isInteger(rival) || !Number.isInteger(own) || rivalShare * (1 + rel) > 85) return null;
    return {
      text: `The market for ${rng.pick(GOODS)} is worth ₹ ${count(market)} crore a year. The largest rival of ${firm} holds ${rivalShare}% of it. ${firm} has a relative market share of ${rel}. What are the sales of ${firm}?`,
      conventions: [RELATIVE],
      hints: ['Find the sales of the rival first.', 'Own sales = relative market share × sales of the largest rival.'],
      working: [{ title: 'Sales of the rival', text: `₹ ${count(market)} crore × ${rivalShare}% = ₹ ${rival} crore` }, { title: 'Own sales', text: `₹ ${rival} crore × ${rel} = ₹ ${own} crore` }],
      explanation: `₹ ${own} crore, which is a plain market share of ${two((own / market) * 100)}%.`,
      answer: own,
      errors: [
        err(rival / rel, 'Divided by the relative share.', `The own sales are ${rel} times those of the rival, so multiply.`, true),
        err(rival, 'Stopped at the sales of the rival.', `₹ ${rival} crore belong to the largest rival.`),
        err(rival + own, 'Added both sellers together.', `₹ ${count(rival + own)} crore are the sales of the firm and its largest rival. Only the firm is asked for.`),
        err((market * rel) / (1 + rel), 'Shared the whole market between two sellers.', 'There are more than two sellers in this market.'),
      ],
    };
  },
  check: (q) => (grab(q, /worth ₹ ([\d,]+) crore/) * grab(q, /holds (\d+)%/) * grab(q, /share of (\d+(?:\.\d+)?)\. What/)) / 100,
});

// ---------------------------------------------------------------- c3

const growth = figureTemplate({
  id: 'S09.market-growth', conceptId: 'c3', difficulty: 'easy', format: PERCENT,
  build(rng) {
    const firm = pickFirm(rng);
    const last = rng.step(200, 900, 20);
    const g = rng.int(3, 28);
    const now = last + (last * g) / 100;
    const ownLast = rng.step(20, 90, 5);
    const ownNow = ownLast + rng.int(2, 24);
    const ownG = ((ownNow - ownLast) / ownLast) * 100;
    if (!Number.isInteger(now) || near(ownG, g, 1.5)) return null;
    return {
      text: `${firm} wants to place its unit for ${rng.pick(GOODS)} in the growth-share matrix. By what per cent has the **market** grown?`,
      tables: [table(['Sales (₹ crore)', 'Last year', 'This year'], [['Whole market', count(last), count(now)], [firm, String(ownLast), String(ownNow)]])],
      conventions: [],
      hints: ['Growth is measured on last year’s figure.', 'Which row shows the market?'],
      working: [{ title: 'Increase', text: `${count(now)} - ${count(last)} = ${count(now - last)}` }, { title: 'Growth', text: `${count(now - last)} ÷ ${count(last)} × 100 = ${g}%` }],
      explanation: `The market has grown by ${g}%. The growth of the firm’s own sales does not decide the row of the matrix.`,
      answer: g,
      errors: [
        err(ownG, 'Took the growth of the firm.', 'These are the firm’s own sales. The matrix asks how fast the whole market grows.', true),
        err(((now - last) / now) * 100, 'Divided by this year’s sales.', 'Growth is measured on the figure from which it started.'),
        err((ownNow / now) * 100, 'Gave the market share.', 'This is the firm’s part of the market this year, not the growth.'),
        err((ownLast / last) * 100, 'Gave last year’s market share.', 'This is the firm’s part of the market last year, not the growth.'),
      ],
    };
  },
  check(q) {
    const [, a, b] = rowsOf(q)[0] ?? [];
    return (num(b) / num(a) - 1) * 100;
  },
});

/** Own share, share of the largest rival and growth for a cell. */
function drawUnit(rng: Rng, cell: Cell, line: number): [number, number, number] {
  const high = cell === 'star' || cell === 'cow';
  const [lead, back] = [rng.int(20, 36), rng.int(8, 17)];
  const fast = cell === 'star' || cell === 'question';
  return [high ? lead : back, high ? back : lead, fast ? line + rng.int(3, 12) : rng.int(1, line - 3)];
}
const wrongCells = (is: Cell, own: number, rival: number, g: number, line: number) => [
  err(CELL_NAME[flipShare[is]], 'Read the share the wrong way.', `The own share of ${own}% is ${own > rival ? 'larger' : 'smaller'} than the ${rival}% of the largest rival, so the relative share is ${own > rival ? 'high' : 'low'}. ${DESCRIBED[flipShare[is]]}`, true),
  err(CELL_NAME[flipGrowth[is]], 'Read the growth the wrong way.', `Growth of ${g}% is ${g > line ? 'above' : 'below'} the line of ${line}%. ${DESCRIBED[flipGrowth[is]]}`),
  err(CELL_NAME[flipShare[flipGrowth[is]]], 'Read both share and growth the wrong way.', DESCRIBED[flipShare[flipGrowth[is]]]),
];
const place = computedTextTemplate({
  id: 'S09.place-the-unit', conceptId: 'c3', difficulty: 'medium',
  build(rng) {
    const line = rng.pick([8, 10, 12]);
    const is = rng.pick(['star', 'question', 'cow', 'dog'] as const);
    const [own, rival, g] = drawUnit(rng, is, line);
    return {
      text: `A unit of ${pickFirm(rng)} makes ${rng.pick(GOODS)}. It holds ${own}% of the market, its largest rival holds ${rival}%, and the market grows by ${g}% a year. In which cell of the BCG matrix does the unit stand?`,
      conventions: [RELATIVE, linesNote(line)],
      hints: ['First the share: is the unit larger than its largest rival? Then the growth: above or below the line?'],
      working: [{ title: 'Relative market share', text: `${own} ÷ ${rival} = ${two(own / rival)}, ${own > rival ? 'above' : 'below'} 1` }, { title: 'Market growth', text: `${g}%, ${g > line ? 'above' : 'below'} ${line}%` }],
      explanation: `${CELL_NAME[is]}. ${DESCRIBED[is]}`,
      correct: CELL_NAME[is],
      errors: wrongCells(is, own, rival, g, line),
    };
  },
  check: (q) => CELL_NAME[cellOf(grab(q, /holds (\d+)% of the market/) / grab(q, /rival holds (\d+)%/), grab(q, /grows by (\d+)%/), Number(/more than (\d+)%/.exec(q.conventions.join(' '))?.[1]))],
});

const ASKED: Record<Cell, string> = { star: 'the star', question: 'the question mark', cow: 'the cash cow', dog: 'the dog' };
const find = computedTextTemplate({
  id: 'S09.find-the-unit', conceptId: 'c3', difficulty: 'complex',
  build(rng) {
    const line = rng.pick([8, 10, 12]);
    const names = rng.shuffle(GOODS).slice(0, 4).map((x) => `${x.charAt(0).toUpperCase()}${x.slice(1)}`);
    const cells = ['star', 'question', 'cow', 'dog'] as const;
    // The leaders hold small shares of split markets, the followers larger shares behind a giant: the plain share misleads.
    const units = cells.map((c, i) => {
      const lead = c === 'star' || c === 'cow';
      const own = lead ? rng.int(12, 19) : rng.int(21, 30);
      const rival = lead ? own - rng.int(3, 6) : own + rng.int(8, 18);
      const g = c === 'star' || c === 'question' ? line + rng.int(2, 12) : rng.int(1, line - 2);
      return { c, name: names[i] as string, own, rival, g };
    });
    const asked = rng.pick(cells);
    const hit = units.find((u) => u.c === asked);
    if (hit === undefined || new Set(units.map((u) => u.own)).size < 4) return null;
    return {
      text: `${pickFirm(rng)} runs four units. Which of them is **${ASKED[asked]}** in its BCG matrix?`,
      tables: [table(['Unit', 'Own market share', 'Share of largest rival', 'Market growth'], rng.shuffle(units).map((u) => [u.name, `${u.own}%`, `${u.rival}%`, `${u.g}%`]))],
      conventions: [RELATIVE, linesNote(line)],
      hints: ['A large share is not yet a high one. Compare it with the largest rival, row by row.'],
      working: units.map((u) => ({ title: u.name, text: `${u.own} ÷ ${u.rival} = ${two(u.own / u.rival)}; growth ${u.g}%: ${CELL_NAME[u.c].toLowerCase()}` })),
      explanation: `${hit.name}. The relative share is ${two(hit.own / hit.rival)} and the market grows by ${hit.g}%.`,
      correct: hit.name,
      errors: units.filter((u) => u.c !== asked).map((u) => err(
        u.name,
        u.c === flipShare[asked] ? 'Went by the plain market share.' : u.c === flipGrowth[asked] ? 'Read the growth the wrong way.' : 'Read both share and growth the wrong way.',
        `The unit holds ${u.own}% against ${u.rival}% of its largest rival, and its market grows by ${u.g}%. ${DESCRIBED[u.c]}`,
        u.c === flipShare[asked] ? true : undefined,
      )),
    };
  },
  check(q) {
    const line = Number(/more than (\d+)%/.exec(q.conventions.join(' '))?.[1]);
    const asked = (Object.keys(ASKED) as Cell[]).find((c) => q.prompt.text.includes(`**${ASKED[c]}**`));
    const hits = rowsOf(q).filter((r) => cellOf(num(r[1]) / num(r[2]), num(r[3]), line) === asked);
    return hits.length === 1 ? (hits[0]?.[0] ?? '') : '';
  },
});

// ---------------------------------------------------------------- c5

const cash = figureTemplate({
  id: 'S09.cash-from-outside', conceptId: 'c5', difficulty: 'complex', format: CRORE,
  build(rng) {
    const line = 10;
    const names = ['P', 'Q', 'R', 'S'] as const;
    const cells = rng.shuffle(['star', 'question', 'cow', 'dog'] as const);
    const units = cells.map((c, i) => {
      const [own, rival, g] = drawUnit(rng, c, line);
      const [earns, needs] = c === 'star' ? [rng.int(40, 60), rng.int(62, 85)] : c === 'question' ? [rng.int(5, 14), rng.int(70, 110)] : c === 'cow' ? [rng.int(70, 110), rng.int(8, 18)] : [rng.int(3, 9), rng.int(10, 18)];
      return { c, name: names[i] as string, rel: two(own / rival), g, earns, needs };
    });
    const price = rng.int(8, 24);
    const kept = units.filter((u) => u.c !== 'dog');
    const add = (xs: typeof units, k: 'earns' | 'needs') => xs.reduce((a, u) => a + u[k], 0);
    const [earned, needed] = [add(kept, 'earns'), add(kept, 'needs')];
    const answer = needed - earned - price;
    const dog = units.find((u) => u.c === 'dog') as (typeof units)[number];
    const cow = units.find((u) => u.c === 'cow') as (typeof units)[number];
    if (answer < 12) return null;
    return {
      text: `${pickFirm(rng)} plans the cash of its four units for next year. At the start of the year it sells its **dog** for ₹ ${price} crore, so that this unit neither brings in nor needs any more cash. The other units get what they need. How much cash must the group raise from outside?`,
      tables: [table(['Unit', 'Relative market share', 'Market growth', 'Cash earned (₹ crore)', 'Cash needed (₹ crore)'], units.map((u) => [u.name, u.rel, `${u.g}%`, String(u.earns), String(u.needs)]))],
      conventions: [linesNote(line), 'The group has no other cash at the start of the year.'],
      hints: ['Find the dog first and leave its row out.', 'Needs of the other three, less what they earn, less the price of the dog.'],
      working: [
        { title: 'Dog', text: `Unit ${dog.name}: relative share ${dog.rel}, growth ${dog.g}%` },
        { title: 'Needed by the others', text: `${kept.map((u) => u.needs).join(' + ')} = ${needed}` },
        { title: 'Earned by the others', text: `${kept.map((u) => u.earns).join(' + ')} = ${earned}` },
        { title: 'To be raised', text: `${needed} - ${earned} - ${price} = ₹ ${answer} crore` },
      ],
      explanation: `₹ ${answer} crore. The cash cow, unit ${cow.name}, leaves a surplus of ₹ ${cow.earns - cow.needs} crore, but this does not cover what star and question mark need.`,
      answer,
      errors: [
        err(answer + price, 'Forgot the price of the dog.', `The sale brings ₹ ${price} crore, which need not be raised from outside.`, true),
        err(answer + dog.needs - dog.earns, 'Left the dog in the plan.', `Unit ${dog.name} has been sold. Neither its earnings nor its needs belong in the plan.`),
        err(answer + 2 * price, 'Added the price of the dog to the needs.', 'The group receives this money and does not pay it.'),
        err(needed - cow.earns - price, 'Left out what star and question mark earn themselves.', 'Their own earnings also help to pay for their needs.'),
      ],
    };
  },
  check(q) {
    const price = grab(q, /for ₹ (\d+) crore/);
    return rowsOf(q).filter((r) => cellOf(num(r[1]), num(r[2]), 10) !== 'dog').reduce((a, r) => a + num(r[4]) - num(r[3]), -price);
  },
});

// ---------------------------------------------------------------- c6

const narrow = computedTextTemplate({
  id: 'S09.wider-market', conceptId: 'c6', difficulty: 'complex',
  build(rng) {
    const line = 10;
    const [state, whole] = rng.pick([['Goa', 'India'], ['Kerala', 'South India'], ['Pune', 'Maharashtra'], ['the hill districts', 'the whole state'], ['large towns', 'towns and villages together']] as const);
    const from = rng.pick(['star', 'question', 'cow', 'dog'] as const);
    const to = rng.pick(['star', 'question', 'cow', 'dog'] as const);
    if (from === to || (from !== 'star' && from !== 'cow')) return null;
    const a = drawUnit(rng, from, line);
    const b = drawUnit(rng, to, line);
    // In the wider market the same unit has a smaller share.
    if (b[0] >= a[0]) return null;
    const row = (l: string, [own, rival, g]: [number, number, number]) => [l.charAt(0).toUpperCase() + l.slice(1), `${own}%`, `${rival}%`, `${g}%`];
    const others = (Object.keys(CELL_NAME) as Cell[]).filter((c) => c !== to && c !== from);
    return {
      text: `The head of a unit of ${pickFirm(rng)} takes ${state} as its market and calls the unit a ${CELL_NAME[from].toLowerCase()}. But customers buy ${rng.pick(GOODS)} from sellers all over ${whole === 'India' || whole === 'South India' || whole === 'Maharashtra' ? whole : 'the wider area'}. In which cell does the unit stand if the **wider** market is taken?`,
      tables: [table(['Market', 'Own share', 'Share of largest rival', 'Market growth'], [row(state, a), row(whole, b)])],
      conventions: [RELATIVE, linesNote(line)],
      hints: ['Use the second row only: share against the largest rival, then growth against the line.'],
      working: [{ title: 'Relative market share', text: `${b[0]} ÷ ${b[1]} = ${two(b[0] / b[1])}` }, { title: 'Market growth', text: `${b[2]}%, ${b[2] > line ? 'above' : 'below'} ${line}%` }],
      explanation: `${CELL_NAME[to]}. ${DESCRIBED[to]} The cell depends on where the market is drawn.`,
      correct: CELL_NAME[to],
      errors: [
        err(CELL_NAME[from], 'Stayed with the narrow market.', `This holds for the first row only: ${a[0]}% against ${a[1]}%, with growth of ${a[2]}%.`, true),
        ...others.map((c) => err(CELL_NAME[c], 'Misread the figures of the wider market.', `Its figures are ${b[0]}% against ${b[1]}%, with growth of ${b[2]}%. ${DESCRIBED[c]}`)),
      ],
    };
  },
  check(q) {
    const r = rowsOf(q)[1] ?? [];
    return CELL_NAME[cellOf(num(r[1]) / num(r[2]), num(r[3]), 10)];
  },
});

// ---------------------------------------------------------------- c7

const OUTER = ['Market size', 'Market growth', 'Usual profit in the trade', 'Weak rivalry', 'Few legal burdens'] as const;
const INNER = ['Own market share', 'Brand', 'Own cost level', 'Skill of the staff', 'Own technology'] as const;
const WEIGHTS = [[50, 30, 20], [40, 40, 20], [60, 20, 20], [50, 40, 10], [40, 30, 30]] as const;
const screen = figureTemplate({
  id: 'S09.screen-score', conceptId: 'c7', difficulty: 'complex', format: SCORE,
  build(rng) {
    const outer = rng.shuffle(OUTER).slice(0, 3);
    const inner = rng.shuffle(INNER).slice(0, 3);
    const [wo, wi] = [rng.shuffle(rng.pick(WEIGHTS)), rng.shuffle(rng.pick(WEIGHTS))];
    const [ro, ri] = [outer.map(() => rng.int(1, 5)), inner.map(() => rng.int(1, 5))];
    const score = (w: readonly number[], r: readonly number[]) => w.reduce((a, x, i) => a + (x * (r[i] as number)) / 100, 0);
    const [so, si] = [score(wo, ro), score(wi, ri)];
    const outside = rng.pick([true, false]);
    const [answer, other] = outside ? [so, si] : [si, so];
    const [w, r, f] = outside ? [wo, ro, outer] : [wi, ri, inner];
    const mean = (xs: readonly number[]) => xs.reduce((a, x) => a + x, 0) / xs.length;
    const rows = rng.shuffle([...outer.map((x, i) => [x, `${wo[i]}%`, String(ro[i])]), ...inner.map((x, i) => [x, `${wi[i]}%`, String(ri[i])])]);
    if (near(so, si, 0.15)) return null;
    return {
      text: `${pickFirm(rng)} rates a unit for the GE business screen from 1 (poor) to 5 (very good). What is the unit’s score for **${outside ? 'industry attractiveness' : 'business strength'}**?`,
      tables: [table(['Factor', 'Weight', 'Rating'], rows)],
      conventions: ['The weights of the three factors of each side add up to 100%.', 'Score = sum of weight × rating.'],
      hints: [outside ? 'Which three factors describe the industry, whoever sells in it?' : 'Which three factors describe the unit itself?'],
      working: [...f.map((x, i) => ({ title: x, text: `${w[i]}% × ${r[i]} = ${two(((w[i] as number) * (r[i] as number)) / 100)}` })), { title: 'Score', text: two(answer) }],
      explanation: `${toDecimals(answer, 2)}. ${outside ? 'Factors of the industry hold for every seller in it.' : 'Factors of the unit show how it stands against its rivals.'}`,
      answer,
      errors: [
        err(other, 'Took the factors of the other side.', outside ? 'This is the score for business strength, from the factors of the unit itself.' : 'This is the score for industry attractiveness, from the factors of the industry.', true),
        err(mean(r), 'Left out the weights.', 'This is the plain average of the three ratings. Heavier factors must count for more.'),
        err((so + si) / 2, 'Mixed both sides.', 'The screen keeps the two sides apart, one on each axis.'),
        err(mean([...ro, ...ri]), 'Took the average of all six ratings.', 'Only three factors belong to this side, and each has its weight.'),
        err(so + si, 'Added both sides.', 'The screen keeps the two sides apart, one on each axis.'),
      ],
    };
  },
  check(q) {
    const side: readonly string[] = q.prompt.text.includes('industry attractiveness') ? OUTER : INNER;
    return rowsOf(q).filter((r) => side.includes(r[0] ?? '')).reduce((a, r) => a + (num(r[1]) * num(r[2])) / 100, 0);
  },
});

export const figureTemplates: Template[] = atTwoMarks([relative, fromSales, backwards, growth, place, find, cash, narrow, screen]);
