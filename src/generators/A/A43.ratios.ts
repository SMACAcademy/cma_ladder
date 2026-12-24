/** A43 figure templates on shares: the new ratio, who gives up what, premium for goodwill, hidden goodwill and one entry for a changed ratio. */
import { adjustForChange, changeInShares, hiddenGoodwill, ratioAfterAdmission, ratioAfterGifts, ratioText, sacrificingRatio } from '@/engine/accounting/partnership';
import { Fraction } from '@/engine/math/fraction';
import type { Template } from '../api';
import { RATIOS2, RATIOS3, RUPEES, amounts, computedTextTemplate, entryText, err, figureTemplate, listed, money, people, ratiosIn, rupees, sum, twoMarks, val, whole } from './A42.shared';

const f = (a: number, b: number) => new Fraction(a, b);
const NOUGHT = f(0, 1);
/** The fractions printed in a question, in order. */
const fractions = (text: string): Fraction[] => [...text.matchAll(/(\d+)\/(\d+)/g)].map((m) => f(Number(m[1]), Number(m[2])));
const differ = (...xs: string[]) => new Set(xs).size === xs.length;
const NO_BOOKS = 'Goodwill is not kept in the books.';

// ---------------------------------------------------------------- c1: ratios

const newRatio = computedTextTemplate({
  id: 'A43.new-ratio-after-admission',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const [a, b, c] = people(rng, 3) as [string, string, string];
    const r = rng.pick(RATIOS2) as readonly number[];
    const s = f(1, rng.int(3, 8));
    const [x = 0, y = 0] = r;
    const rest = f(1, 1).sub(s);
    const right = ratioAfterAdmission(r, s);
    const even = ratioAfterAdmission(r, s, [1, 1]);
    const first = ratioAfterAdmission(r, s, [1, 0]);
    const options = [right, [x, y, 1], even, first].map(ratioText);
    if (!differ(...options) || [...even, ...first].some((p) => p <= 0)) return null;
    return {
      text: `${a} and ${b} share profits ${x}:${y}. They admit ${c} for a ${s} share. Nothing else is said about the ratio. What is the new ratio of ${listed([a, b, c])}?`,
      conventions: ['When nothing else is said, the old partners share what is left in their old ratio.'],
      hints: ['How much is left for the old partners once the new share is given?', 'Divide the rest in the old ratio, and bring all three shares to one denominator.'],
      working: [
        { title: 'Left for the old partners', text: `1 − ${s} = ${rest}` },
        { title: a, text: `${rest} × ${x}/${x + y} = ${rest.mul(f(x, x + y))}` },
        { title: b, text: `${rest} × ${y}/${x + y} = ${rest.mul(f(y, x + y))}` },
        { title: 'Ratio', text: `${ratioText(right)}, in which ${c} has ${s}` },
      ],
      explanation: `The new ratio is ${ratioText(right)}. Between ${a} and ${b} it is still ${x}:${y}.`,
      correct: ratioText(right),
      errors: [
        err(`${x}:${y}:1`, 'Added one part for the newcomer to the old parts.', `That gives ${c} a share of 1/${x + y + 1}, not ${s}.`, true),
        err(ratioText(even), 'Took the new share equally from both old partners.', 'With nothing said, they give it up in their old ratio.'),
        err(ratioText(first), 'Took the whole new share from one partner.', 'With nothing said, both old partners give up a part.'),
      ],
    };
  },
  check: (q) => {
    const [x = NaN, y = NaN] = ratiosIn(q)[0] ?? [];
    const k = fractions(q.prompt.text)[0]?.denominator ?? NaN;
    return ratioText(lowest([(k - 1) * x, (k - 1) * y, x + y]));
  },
});
/** A ratio in lowest terms. */
function lowest(parts: readonly number[]): number[] {
  const g = (a: number, b: number): number => (b === 0 ? a : g(b, a % b));
  const d = parts.reduce(g, 0);
  return parts.map((p) => p / d);
}

const sacrifice = computedTextTemplate({
  id: 'A43.sacrificing-ratio',
  conceptId: 'c1',
  difficulty: 'medium',
  build(rng) {
    const [a, b, c] = people(rng, 3) as [string, string, string];
    const old = rng.pick(RATIOS2) as readonly number[];
    const now = rng.pick([[2, 2, 1], [4, 3, 3], [5, 3, 2], [3, 2, 1], [2, 1, 1], [4, 3, 1], [5, 4, 3], [5, 3, 4], [7, 5, 3], [3, 2, 3]] as const) as readonly number[];
    const cut = changeInShares(old, now);
    if (cut.slice(0, 2).some((x) => x.numerator <= 0)) return null;
    const right = sacrificingRatio(old, now).slice(0, 2);
    const [ca, cb] = cut as [Fraction, Fraction];
    const options = [right, old, now.slice(0, 2), [...right].reverse()].map((x) => ratioText(lowest(x)));
    if (!differ(...options)) return null;
    const [so, sn] = [sum(old), sum(now)];
    return {
      text: `${a} and ${b} shared profits ${ratioText(old)}. They admit ${c}, and the three will share profits ${ratioText(now)}. In what ratio do ${a} and ${b} give up their shares?`,
      hints: ['Write the old share and the new share of each old partner.', 'Old share less new share is what each gives up.'],
      working: [
        { title: a, text: `${old[0]}/${so} − ${now[0]}/${sn} = ${ca}` },
        { title: b, text: `${old[1]}/${so} − ${now[1]}/${sn} = ${cb}` },
        { title: 'Sacrificing ratio', text: `${ca} : ${cb} = ${ratioText(right)}` },
      ],
      explanation: `They give up shares ${ratioText(right)}. A premium brought by ${c} is credited to them in this ratio.`,
      correct: options[0] as string,
      errors: [
        err(options[1] as string, 'Used the old ratio.', 'It is the sacrificing ratio only when the old partners keep their ratio between themselves.', true),
        err(options[2] as string, 'Used the new ratio of the two old partners.', 'What counts is the difference between the old and the new share.'),
        err(options[3] as string, 'Exchanged the two partners.', `${a} gives up ${ca}, and ${b} gives up ${cb}.`),
      ],
    };
  },
  check: (q) => {
    const [o = [], w = []] = ratiosIn(q);
    // Both shares over the common base of old parts times new parts.
    return ratioText(lowest([0, 1].map((i) => (o[i] ?? NaN) * sum(w) - (w[i] ?? NaN) * sum(o))));
  },
});

const moveText = (names: readonly string[], cs: readonly Fraction[]) =>
  names.map((n, i) => { const c = cs[i] ?? NOUGHT; return c.numerator === 0 ? `${n} no change` : c.numerator > 0 ? `${n} gives up ${c}` : `${n} gains ${NOUGHT.sub(c)}`; }).join('; ');

const changed = computedTextTemplate({
  id: 'A43.who-gains-when-the-ratio-changes',
  conceptId: 'c1',
  difficulty: 'medium',
  build(rng) {
    const names = people(rng, 3) as [string, string, string];
    const old = rng.pick(RATIOS3) as readonly number[];
    const now = rng.shuffle(rng.pick(RATIOS3) as readonly number[]);
    const right = changeInShares(old, now);
    if (right.filter((c) => c.numerator !== 0).length < 2) return null;
    const back = right.map((c) => NOUGHT.sub(c));
    const [so, sn] = [sum(old), sum(now)];
    const overOld = old.map((o, i) => f(o - (now[i] ?? 0), so));
    const overBoth = old.map((o, i) => f(o - (now[i] ?? 0), so + sn));
    const equal = old.map((o) => f(o, so).sub(f(1, 3)));
    const options = [right, back, so === sn ? equal : overOld, overBoth].map((c) => moveText(names, c));
    if (!differ(...options) || so === sn) return null;
    return {
      text: `${listed(names)} share profits ${ratioText(old)}. No partner joins or leaves, but from 1 April 2026 they will share profits ${ratioText(now)}. What does each partner give up or gain?`,
      hints: ['Compare the old and the new share of each partner, both with the same denominator.'],
      working: names.map((n, i) => ({ title: n, text: `${old[i]}/${so} − ${now[i]}/${sn} = ${String(right[i]).replace('-', '−')}` })),
      explanation: `${options[0]}. Those who gain have to compensate those who give up.`,
      correct: options[0] as string,
      errors: [
        err(options[1] as string, 'Subtracted the wrong way round.', 'A share that becomes smaller is given up.', true),
        err(options[2] as string, 'Compared the parts without changing the denominator.', `The old parts are out of ${so} and the new ones out of ${sn}.`),
        err(options[3] as string, 'Added the two totals to get the denominator.', 'Use a common denominator of both totals.'),
      ],
    };
  },
  check: (q) => {
    const names = /^(\w+), (\w+) and (\w+)/.exec(q.prompt.text)?.slice(1) ?? [];
    const [o = [], w = []] = ratiosIn(q);
    return moveText(names, o.map((x, i) => f(x * sum(w) - (w[i] ?? 0) * sum(o), sum(o) * sum(w))));
  },
});

const gifts = computedTextTemplate({
  id: 'A43.new-ratio-when-parts-of-shares-are-given',
  conceptId: 'c1',
  difficulty: 'complex',
  build(rng) {
    const [a, b, c] = people(rng, 3) as [string, string, string];
    const old = rng.pick(RATIOS2) as readonly number[];
    const [m, k] = [rng.int(2, 6), rng.int(2, 6)];
    const shares = old.map((x) => f(x, sum(old))) as [Fraction, Fraction];
    const given = [shares[0].mul(f(1, m)), shares[1].mul(f(1, k))] as [Fraction, Fraction];
    const right = ratioAfterGifts(old, given);
    const whole2 = ratioAfterGifts(old, [f(1, m), f(1, k)]);
    const kept = ratioAfterAdmission(old, given[0].add(given[1]));
    const swapped = ratioAfterGifts(old, [shares[0].mul(f(1, k)), shares[1].mul(f(1, m))]);
    const options = [right, whole2, kept, swapped].map(ratioText);
    if (m === k || !differ(...options) || whole2.some((x) => x <= 0) || Math.max(...right) > 60) return null;
    const left = [shares[0].sub(given[0]), shares[1].sub(given[1])] as const;
    return {
      text: `${a} and ${b} share profits ${ratioText(old)}. They admit ${c}. ${a} gives ${c} 1/${m} of the share that ${a} has, and ${b} gives ${c} 1/${k} of the share that ${b} has. What is the new ratio of ${listed([a, b, c])}?`,
      hints: ['Each fraction is a part of the partner’s own share, not of the whole profit.', 'The share of the newcomer is the total of the two gifts.'],
      working: [
        { title: `${a} gives`, text: `${shares[0]} × 1/${m} = ${given[0]}, and keeps ${left[0]}` },
        { title: `${b} gives`, text: `${shares[1]} × 1/${k} = ${given[1]}, and keeps ${left[1]}` },
        { title: `${c} receives`, text: `${given[0]} + ${given[1]} = ${given[0].add(given[1])}` },
        { title: 'Ratio', text: ratioText(right) },
      ],
      explanation: `The new ratio is ${ratioText(right)}.`,
      correct: ratioText(right),
      errors: [
        err(options[1] as string, 'Took the fractions as shares of the whole profit.', 'Each partner gives a part of the own share only.', true),
        err(options[2] as string, 'Left the old partners in their old ratio.', 'They give up different parts, so the ratio between them changes.'),
        err(options[3] as string, 'Exchanged the two fractions.', `${a} gives 1/${m} of the own share, and ${b} gives 1/${k}.`),
      ],
    };
  },
  check: (q) => {
    const [x = NaN, y = NaN] = ratiosIn(q)[0] ?? [];
    const [m, k] = fractions(q.prompt.text).map((z) => z.denominator) as [number, number];
    // Everything over (x + y) × m × k.
    return ratioText(lowest([x * (m - 1) * k, y * (k - 1) * m, x * k + y * m]));
  },
});

// The share of the newcomer comes from two of three partners, in stated parts.
const sources = computedTextTemplate({
  id: 'A43.new-ratio-when-the-sources-are-stated',
  conceptId: 'c1',
  difficulty: 'medium',
  build(rng) {
    const [a, b, c, d] = people(rng, 4) as [string, string, string, string];
    const old = rng.pick(RATIOS3) as readonly number[];
    const s = f(1, rng.int(4, 10));
    const [p, q] = rng.pick([[1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]] as const);
    const now = (given: readonly number[]) => ratioAfterAdmission(old, s, given);
    const right = now([0, p, q - p]);
    const all = [right, now(old), now([0, q - p, p]), now([0, 1, 1])];
    const options = all.map(ratioText);
    if (!differ(...options) || all.some((r) => r.some((x) => x <= 0)) || Math.max(...right) > 30) return null;
    const shares = old.map((x) => f(x, sum(old))) as [Fraction, Fraction, Fraction];
    const gift = [s.mul(f(p, q)), s.mul(f(q - p, q))] as [Fraction, Fraction];
    return {
      text: `${listed([a, b, c])} share profits ${ratioText(old)}. ${d} is admitted for a ${s} share of the profits. ${p}/${q} of this share comes from ${b} and ${q - p}/${q} of it from ${c}. What is the new ratio of ${listed([a, b, c, d])}?`,
      hints: ['How much of the whole profit does each of the two give?', `The question names two givers. What happens to the share of ${a}?`],
      working: [
        { title: a, text: `${shares[0]}, as before` },
        { title: b, text: `${shares[1]} − ${s} × ${p}/${q} = ${shares[1].sub(gift[0])}` },
        { title: c, text: `${shares[2]} − ${s} × ${q - p}/${q} = ${shares[2].sub(gift[1])}` },
        { title: d, text: `${s}` },
        { title: 'Ratio', text: ratioText(right) },
      ],
      explanation: `The new ratio is ${ratioText(right)}. ${b} and ${c} give up shares ${p}:${q - p}, and a premium for goodwill is credited to them in this ratio.`,
      correct: ratioText(right),
      errors: [
        err(options[1] as string, 'Took the new share from all three in their old ratio.', `That is done only when nothing is said. Here ${b} and ${c} give the whole of it.`, true),
        err(options[2] as string, 'Exchanged the two parts.', `${b} gives ${p}/${q} of the new share, and ${c} gives ${q - p}/${q}.`),
        err(options[3] as string, `Took the new share from ${b} and ${c} equally.`, `They give it in the parts ${p}:${q - p}.`),
      ],
    };
  },
  check: (q) => {
    const [o = []] = ratiosIn(q);
    const [s, p, r] = fractions(q.prompt.text) as [Fraction, Fraction, Fraction];
    // Everything over old parts × parts of the newcomer × parts of the gift.
    const all = sum(o) * s.denominator * p.denominator;
    const give = (part: Fraction) => sum(o) * part.numerator;
    return ratioText(lowest([(o[0] ?? NaN) * (all / sum(o)), (o[1] ?? NaN) * (all / sum(o)) - give(p), (o[2] ?? NaN) * (all / sum(o)) - give(r), all / s.denominator]));
  },
});

// ---------------------------------------------------------------- c3: the premium

const premium = figureTemplate({
  id: 'A43.premium-credited-to-an-old-partner',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [a, b, c] = people(rng, 3) as [string, string, string];
    const [x, y] = rng.pick(RATIOS2);
    const s = f(1, rng.int(3, 6));
    const who = rng.pick([0, 1] as const);
    const capital = rng.step(1_00_000, 2_50_000, 10_000);
    const paid = (x + y) * 6 * rng.step(1000, 4000, 200);
    const [mine, other] = who === 0 ? [x, y] : [y, x];
    const at = (part: number, of = x + y) => (paid * part) / of;
    const [p, o] = who === 0 ? [a, b] : [b, a];
    return {
      text: `${a} and ${b} share profits ${x}:${y}. ${c} is admitted for a ${s} share and brings in cash ${rupees(capital)} as capital and ${rupees(paid)} as premium for goodwill. The old partners go on sharing in their old ratio between themselves. How much of the premium is credited to ${p}?`,
      conventions: [NO_BOOKS],
      hints: ['Who gives up a share for the newcomer, and in what ratio?'],
      working: [
        { title: 'Sacrificing ratio', text: `The old partners keep their ratio, so they give up shares ${x}:${y}.` },
        { title: p, text: `${rupees(paid)} × ${mine}/${x + y} = ${rupees(at(mine))}` },
      ],
      explanation: `${p} is credited with ${rupees(at(mine))}. The capital of ${c} is credited to ${c} alone.`,
      answer: at(mine),
      errors: [
        err(paid / 2, 'Divided the premium equally.', `The old partners give up shares ${x}:${y}, not equal ones.`, true),
        err(at(other), `Gave the part of ${o}.`, `The share of ${p} is ${mine}/${x + y}.`),
        err(((paid + capital) * mine) / (x + y), 'Shared the capital of the newcomer too.', `The capital belongs to ${c}.`),
        err((at(mine) * (s.denominator - 1)) / s.denominator, 'Kept a part of the premium for the newcomer.', 'The newcomer pays the premium and has no share in it.'),
        err(paid, 'Credited one partner with the whole premium.', 'Both old partners give up a part of their shares.'),
      ],
    };
  },
  check: (q) => {
    const t = q.prompt.text;
    const [x = NaN, y = NaN] = ratiosIn(q)[0] ?? [];
    const p = /credited to (\w+)\?/.exec(t)?.[1];
    return ((amounts(q)[1] ?? NaN) * (t.startsWith(`${p} `) ? x : y)) / (x + y);
  },
});

const PAIRS = [[[3, 2], [2, 2, 1]], [[3, 2], [5, 3, 2]], [[2, 1], [4, 3, 3]], [[3, 1], [2, 1, 1]], [[5, 3], [4, 3, 1]], [[3, 1], [5, 2, 1]], [[2, 1], [5, 3, 2]], [[4, 3], [3, 2, 2]], [[5, 4], [4, 3, 2]], [[3, 2], [4, 3, 3]]] as const;

const bySacrifice = figureTemplate({
  id: 'A43.goodwill-credited-in-the-sacrificing-ratio',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a, b, c] = people(rng, 3) as [string, string, string];
    const [old, now] = rng.pick(PAIRS) as unknown as [number[], number[]];
    const value = 10 * sum(old) * sum(now) * rng.step(100, 900, 20);
    if (value < 80_000 || value > 6_00_000) return null;
    const cut = changeInShares(old, now) as [Fraction, Fraction, Fraction];
    const share = (value * (now[2] ?? 0)) / sum(now);
    const right = value * cut[0].toNumber();
    if (cut[1].numerator <= 0) return null;
    const ratio = sacrificingRatio(old, now);
    return {
      text: `${a} and ${b} shared profits ${ratioText(old)}. With ${c} the ratio becomes ${ratioText(now)}. The goodwill of the firm is valued at ${rupees(value)}, and ${c} brings the share of it in cash. How much of this cash is credited to ${a}?`,
      conventions: [NO_BOOKS],
      hints: [`The premium is the share of ${c} in the goodwill, not the whole of it.`, 'Divide it in the sacrificing ratio.'],
      working: [
        { title: 'Premium', text: `${rupees(value)} × ${now[2]}/${sum(now)} = ${rupees(share)}` },
        { title: 'Given up', text: `${a} ${cut[0]}, ${b} ${cut[1]}: ${ratioText(ratio.slice(0, 2))}` },
        { title: a, text: `${rupees(value)} × ${cut[0]} = ${rupees(right)}` },
      ],
      explanation: `${a} gives up ${cut[0]} of the profits and is credited with the same part of the goodwill, ${rupees(right)}.`,
      answer: Math.round(right),
      errors: [
        err((share * (old[0] ?? 0)) / sum(old), 'Divided the premium in the old ratio.', 'The old partners do not keep their ratio here, so the sacrificing ratio is different.', true),
        err(share / 2, 'Divided the premium equally.', `They give up shares ${ratioText(ratio.slice(0, 2))}.`),
        err(value * cut[1].toNumber(), `Gave the part of ${b}.`, `${a} gives up ${cut[0]}.`),
        err((share * (now[0] ?? 0)) / ((now[0] ?? 0) + (now[1] ?? 0)), 'Divided the premium in the new ratio of the two.', 'What each gives up decides, not what each keeps.'),
        err(share, 'Credited one partner with the whole premium.', 'Both old partners give up a share.'),
      ],
    };
  },
  check: (q) => {
    const [o = [], w = []] = ratiosIn(q);
    return (amounts(q)[0] ?? NaN) * ((o[0] ?? NaN) / sum(o) - (w[0] ?? NaN) / sum(w));
  },
});

const inBooks = figureTemplate({
  id: 'A43.goodwill-already-in-the-books',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [a, b, c] = people(rng, 3) as [string, string, string];
    const [old, now] = rng.pick(PAIRS) as unknown as [number[], number[]];
    const [so, sn] = [sum(old), sum(now)];
    const cut = changeInShares(old, now) as [Fraction, Fraction, Fraction];
    const value = 10 * so * sn * rng.step(200, 1200, 20);
    const book = so * sn * rng.step(200, 1600, 100);
    const credit = value * cut[0].toNumber();
    const off = (book * (old[0] ?? 0)) / so;
    if (cut[1].numerator <= 0 || value < 1_50_000 || value > 9_00_000 || book < 15_000 || book > 1_20_000 || Math.abs(credit - off) < 1000) return null;
    const ratio = sacrificingRatio(old, now);
    const gaveOff = (book * (ratio[0] ?? 0)) / sum(ratio);
    const [up, size] = [credit > off, Math.abs(credit - off)];
    const share = (value * (now[2] ?? 0)) / sn;
    return {
      text: `${a} and ${b} shared profits ${ratioText(old)}. With ${c} the ratio becomes ${ratioText(now)}. Goodwill stands in the books at ${rupees(book)}. It is now valued at ${rupees(value)}, and ${c} brings the share of this value in cash. By how much does the capital of ${a} ${up ? 'rise' : 'fall'} because of these two matters?`,
      conventions: ['The goodwill in the books is written off among the old partners in their old ratio. No goodwill is kept in the books after the admission, and the cash stays in the firm.'],
      hints: ['Two entries: one for the old goodwill and one for the premium.', 'Each entry has its own ratio.'],
      working: [
        { title: 'Old goodwill written off', text: `${rupees(book)} × ${old[0]}/${so} = ${rupees(off)}, debited to ${a}` },
        { title: 'Premium', text: `${rupees(value)} × ${now[2]}/${sn} = ${rupees(share)}` },
        { title: `Credited to ${a}`, text: `${rupees(value)} × ${cut[0]} = ${rupees(credit)}` },
        { title: 'Net', text: up ? `${rupees(credit)} − ${rupees(off)} = ${rupees(size)}` : `${rupees(off)} − ${rupees(credit)} = ${rupees(size)}` },
      ],
      explanation: `The capital of ${a} ${up ? 'rises' : 'falls'} by ${rupees(size)}: old goodwill is written off in the old ratio, and the premium is credited in the sacrificing ratio.`,
      answer: Math.round(size),
      errors: [
        err(credit, 'Left the old goodwill in the books.', 'It is written off first, among those who earned it.', true),
        err(Math.abs(credit - gaveOff), 'Wrote off the old goodwill in the sacrificing ratio.', 'It was built up while the old ratio held.'),
        err(Math.abs((share * (old[0] ?? 0)) / so - off), 'Credited the premium in the old ratio.', 'The old partners do not keep their ratio here.'),
        err(credit + off, 'Credited the old goodwill.', 'Writing off an asset lowers the capital.'),
        err(Math.abs(credit - (book * (now[0] ?? 0)) / sn), 'Wrote off the old goodwill in the new ratio.', `${c} had no part in the old goodwill.`),
        err(off, 'Left out the premium.', 'The premium is credited to those who give up a share.'),
      ],
    };
  },
  check: (q) => {
    const [o = [], w = []] = ratiosIn(q);
    const [book = NaN, value = NaN] = amounts(q);
    const share = (o[0] ?? NaN) / sum(o);
    return Math.abs(value * (share - (w[0] ?? NaN) / sum(w)) - book * share);
  },
});

const L = { goodwill: 'Goodwill, not in the books', reserve: 'General reserve', rise: 'Rise in the value of the building', fall: 'Fall in the value of the stock' } as const;

const oneEntry = computedTextTemplate({
  id: 'A43.one-entry-for-a-changed-ratio',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const names = people(rng, 3) as [string, string, string];
    const [old, now] = rng.pick([[[3, 2, 1], [1, 1, 1]], [[5, 3, 2], [2, 2, 1]], [[2, 2, 1], [1, 1, 1]], [[3, 2, 1], [2, 2, 1]], [[4, 3, 1], [2, 1, 1]], [[5, 3, 2], [1, 1, 1]], [[2, 1, 1], [1, 1, 1]], [[1, 1, 1], [5, 3, 2]]] as const) as unknown as [number[], number[]];
    const g = rng.step(60_000, 2_40_000, 6000);
    const r = rng.step(24_000, 1_20_000, 6000);
    const [up, down] = [rng.step(18_000, 90_000, 6000), rng.step(6000, 24_000, 6000)];
    const net = g + r + up - down;
    const right = adjustForChange(net, old, now);
    const slips = [right.map((x) => -x), adjustForChange(g, old, now), adjustForChange(g + r + up + down, old, now), adjustForChange(g + up - down, old, now)];
    if (![right, ...slips].every((xs) => xs.every((x) => Math.abs(x - Math.round(x)) < 1e-6))) return null;
    const [ok, ...bad] = [right, ...slips].map((xs) => entryText(names, xs.map(Math.round))) as [string, string, string, string, string];
    if (!differ(ok, ...bad)) return null;
    return {
      text: `${listed(names)} share profits ${ratioText(old)}. From 1 April 2026 they will share them ${ratioText(now)}. On that date the figures below are found. The partners do not want to change any figure in the books. Which single entry in the capital accounts puts matters right?`,
      tables: [money([[L.goodwill, g], [L.reserve, r], [L.rise, up], [L.fall, down]])],
      hints: ['Add everything that belongs to the partners in the old ratio, and deduct what lowers it.', 'Those who gain a share pay those who give one up.'],
      working: [
        { title: 'Net value', text: `${rupees(g)} + ${rupees(r)} + ${rupees(up)} − ${rupees(down)} = ${rupees(net)}` },
        ...names.map((n, i) => ({ title: n, text: `${rupees(net)} × (${old[i]}/${sum(old)} − ${now[i]}/${sum(now)}) = ${Math.round(right[i] ?? 0) === 0 ? 'nil' : `${rupees(Math.abs(Math.round(right[i] ?? 0)))}, ${(right[i] ?? 0) > 0 ? 'credit' : 'debit'}`}` })),
      ],
      explanation: `${ok}. The values stay hidden or stay in the reserve, and later they will be shared in the new ratio.`,
      correct: ok,
      errors: [
        err(bad[0], 'Turned the entry round.', 'A partner who gains a share pays for it, and so is debited.', true),
        err(bad[1], 'Adjusted the goodwill only.', 'The reserve and the changes in value also belong to the partners in the old ratio.'),
        err(bad[2], 'Added the fall in the value of the stock.', 'It is a loss and lowers the net value.'),
        err(bad[3], 'Left out the reserve.', 'It was earned in the old ratio, and will later be shared in the new one.'),
      ],
    };
  },
  check: (q) => {
    const names = /^(\w+), (\w+) and (\w+)/.exec(q.prompt.text)?.slice(1) ?? [];
    const [o = [], w = []] = ratiosIn(q);
    const v = (l: string) => val(q, l);
    const net = v(L.goodwill) + v(L.reserve) + v(L.rise) - v(L.fall);
    return entryText(names, o.map((x, i) => Math.round((net * (x * sum(w) - (w[i] ?? NaN) * sum(o))) / (sum(o) * sum(w)))));
  },
});

// ---------------------------------------------------------------- c4: hidden goodwill

const hidden = figureTemplate({
  id: 'A43.hidden-goodwill',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a, b, c] = people(rng, 3) as [string, string, string];
    const k = rng.int(3, 6);
    const [ca, cb] = [rng.step(1_50_000, 4_00_000, 10_000), rng.step(1_00_000, 3_00_000, 10_000)];
    const x = rng.step(1_00_000, 3_00_000, 10_000);
    const g = hiddenGoodwill(x, f(1, k), ca + cb);
    if (g < 30_000 || g > 5_00_000) return null;
    return {
      text: `${a} and ${b} have capitals of ${rupees(ca)} and ${rupees(cb)}, after all adjustments. ${c} brings ${rupees(x)} as capital for a 1/${k} share of the profits. Nothing is brought for goodwill, and the partners agree to find it from these figures. What is the goodwill of the whole firm?`,
      hints: [`If 1/${k} of the firm is worth ${rupees(x)}, what is the whole firm worth?`, 'Compare it with the capitals that are really there, the new one included.'],
      working: [
        { title: 'Capital that the new share points to', text: `${rupees(x)} × ${k} = ${rupees(x * k)}` },
        { title: 'Capitals in the firm', text: `${rupees(ca)} + ${rupees(cb)} + ${rupees(x)} = ${rupees(ca + cb + x)}` },
        { title: 'Hidden goodwill', text: `${rupees(x * k)} − ${rupees(ca + cb + x)} = ${rupees(g)}` },
      ],
      explanation: `The goodwill is ${rupees(g)}. The share of ${c} in it, ${rupees(Math.round(g / k))}${Number.isInteger(g / k) ? '' : ' to the nearest rupee'}, is adjusted through the capital accounts.`,
      answer: g,
      errors: [
        err(x * k - ca - cb, 'Left the capital of the newcomer out of the capitals in the firm.', 'That capital is in the firm too, once it is brought in.', true),
        err(g / k, 'Gave the newcomer’s share of the goodwill.', 'The question asks for the goodwill of the whole firm.'),
        err(x * (k - 1) - ca, 'Left out the capital of one old partner.', 'All the capitals in the firm are counted.'),
        err(Math.abs((ca + cb) / (k - 1) - x), 'Compared the new capital with its proportion of the old capitals.', 'That gives only what one share lacks, and not the goodwill of the firm.'),
        err(g + ca, 'Counted only one of the two old capitals.', 'Both old partners have capital in the firm.'),
      ],
    };
  },
  check: (q) => {
    const [ca = NaN, cb = NaN, x = NaN] = amounts(q);
    return x * ((fractions(q.prompt.text)[0]?.denominator ?? NaN) - 1) - ca - cb;
  },
});

const hiddenShare = figureTemplate({
  id: 'A43.hidden-goodwill-credited-to-a-partner',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [a, b, c] = people(rng, 3) as [string, string, string];
    const [x, y] = rng.pick(RATIOS2);
    const k = rng.pick([4, 5]);
    const reserve = rng.step(20_000, 80_000, 5000);
    const loss = rng.step(5000, 30_000, 5000);
    const [ca, cb] = [rng.step(1_50_000, 3_50_000, 10_000), rng.step(1_00_000, 2_50_000, 10_000)];
    const n = rng.step(1_20_000, 3_00_000, 5000);
    const g = hiddenGoodwill(n, f(1, k), ca + cb + reserve - loss);
    const to = (value: number) => (value * x) / (k * (x + y));
    if (g < 40_000 || g > 4_50_000 || !whole(to(g))) return null;
    return {
      text: `${a} and ${b} share profits ${x}:${y}. Their capitals are ${rupees(ca)} and ${rupees(cb)}. The balance sheet also shows a general reserve of ${rupees(reserve)} and a debit balance of ${rupees(loss)} in the Profit and Loss Account. ${c} brings ${rupees(n)} as capital for a 1/${k} share, and nothing for goodwill. The goodwill is found from these figures. How much is credited to ${a} for it?`,
      conventions: ['The old partners keep their old ratio between themselves.', `Goodwill is not brought into the books: the share of ${c} in it is debited to the account of ${c}.`],
      hints: ['First bring the reserve and the old loss into the capitals.', 'Hidden goodwill: the capital that the new share points to, less all capitals.', 'Only the newcomer’s share of it changes hands.'],
      working: [
        { title: 'Old capitals, adjusted', text: `${rupees(ca)} + ${rupees(cb)} + ${rupees(reserve)} − ${rupees(loss)} = ${rupees(ca + cb + reserve - loss)}` },
        { title: 'Hidden goodwill', text: `${rupees(n)} × ${k} − (${rupees(ca + cb + reserve - loss)} + ${rupees(n)}) = ${rupees(g)}` },
        { title: `Share of ${c}`, text: `${rupees(g)} × 1/${k} = ${rupees(g / k)}` },
        { title: a, text: `${rupees(g / k)} × ${x}/${x + y} = ${rupees(to(g))}` },
      ],
      explanation: `${a} is credited with ${rupees(to(g))}, and ${b} with ${rupees((g * y) / (k * (x + y)))}.`,
      answer: to(g),
      errors: [
        err(to(g + reserve - loss), 'Left out the reserve and the old loss.', 'They belong to the old partners, so they are part of their capitals.', true),
        err(to(g + reserve), 'Left out the reserve.', 'The reserve belongs to the old partners.'),
        err(to(g - loss), 'Left out the debit balance of the Profit and Loss Account.', 'It lowers the capitals of the old partners.'),
        err((g * y) / (k * (x + y)), `Gave the part of ${b}.`, `${a} has ${x} parts of ${x + y}.`),
        err(to(g + n), 'Left the new capital out of the capitals in the firm.', 'It is in the firm too, once it is brought in.'),
        err((g * x) / (x + y), 'Credited the goodwill of the whole firm.', `Only the share of ${c} changes hands.`),
      ],
    };
  },
  check: (q) => {
    const [ca = NaN, cb = NaN, r = NaN, d = NaN, n = NaN] = amounts(q);
    const [x = NaN, y = NaN] = ratiosIn(q)[0] ?? [];
    const k = fractions(q.prompt.text)[0]?.denominator ?? NaN;
    return ((n - (ca + cb + r - d + n) / k) * x) / (x + y);
  },
});

export const ratioTemplates: Template[] = [newRatio, sacrifice, changed, gifts, sources, premium, bySacrifice, inBooks, oneEntry, hidden, hiddenShare].map((t) => twoMarks(t));
