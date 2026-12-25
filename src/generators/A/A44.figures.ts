/**
 * A44 figure templates: the gaining ratio, goodwill of a partner who retires, what is due to that partner, how it is paid,
 * the choice of section 37, and the capitals of those who go on.
 */
import {
  adjustForChange, capitalsInRatio, changeInShares, gainingRatio, loanInstalments, ratioAfterLeaving, ratioOf, ratioText, section37, sharesOf,
} from '@/engine/accounting/partnership';
import { Fraction } from '@/engine/math/fraction';
import type { Template } from '../api';
import { RATIOS3, RUPEES, amounts, computedTextTemplate, err, figureTemplate, grab, listed, money, people, percents, ratiosIn, rupees, sum, twoMarks, val, whole } from './A42.shared';

export const at = (xs: readonly number[], i: number) => xs[i] ?? 0;
const differ = (...xs: string[]) => new Set(xs).size === xs.length;
export const lowest = (parts: readonly number[]): number[] => ratioOf(parts.map((p) => new Fraction(p, 1)));
/** The other two places of three. */
export const others = (who: number): [number, number] => (who === 0 ? [1, 2] : who === 1 ? [0, 2] : [0, 1]);
export const namesIn = (text: string): string[] => /^(\w+), (\w+) and (\w+)/.exec(text)?.slice(1) ?? [];
const NO_BOOKS = 'Goodwill is not kept in the books.';

// ---------------------------------------------------------------- c1: ratios

const newRatio = computedTextTemplate({
  id: 'A44.new-ratio-after-retirement',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const names = people(rng, 3);
    const r = rng.pick([[5, 3, 2], [4, 3, 2], [5, 4, 3], [4, 3, 1], [6, 5, 3], [7, 5, 3], [5, 4, 2], [6, 3, 2]] as const) as readonly number[];
    const who = rng.int(0, 2);
    const [i, j] = others(who);
    const right = lowest([at(r, i), at(r, j)]);
    const even = lowest([2 * at(r, i) + at(r, who), 2 * at(r, j) + at(r, who)]);
    const first = lowest([at(r, i) + at(r, who), at(r, j)]);
    const second = lowest([at(r, i), at(r, j) + at(r, who)]);
    const options = [right, even, first, second].map(ratioText);
    if (!differ(...options)) return null;
    return {
      text: `${listed(names)} share profits ${ratioText(r)}. ${names[who]} retires, and nothing is said about the new ratio. In what ratio do ${names[i]} and ${names[j]} share from now on?`,
      conventions: ['When nothing is said, the continuing partners keep their ratio between themselves.'],
      hints: ['Leave out the part of the partner who goes, and look at what remains.'],
      working: [
        { title: 'Parts that remain', text: `${at(r, i)} and ${at(r, j)}, now out of ${at(r, i) + at(r, j)}` },
        { title: 'New ratio', text: ratioText(right) },
      ],
      explanation: `They share ${ratioText(right)}, and they also take over the share of ${names[who]} in this ratio.`,
      correct: options[0] as string,
      errors: [
        err(options[1] as string, 'Divided the free share equally.', 'With nothing said, it is taken over in the old ratio of the two.', true),
        err(options[2] as string, `Gave the whole free share to ${names[i]}.`, 'With nothing said, both partners gain.'),
        err(options[3] as string, `Gave the whole free share to ${names[j]}.`, 'With nothing said, both partners gain.'),
      ],
    };
  },
  check: (q) => {
    const names = namesIn(q.prompt.text);
    const gone = names.indexOf(/\. (\w+) retires/.exec(q.prompt.text)?.[1] ?? '');
    return ratioText(lowest((ratiosIn(q)[0] ?? []).filter((_, i) => i !== gone)));
  },
});

const NEW2 = [[1, 1], [3, 2], [2, 1], [5, 3], [4, 3], [5, 4], [2, 3], [3, 4]] as const;
/** Old ratio of three, the place of the one who leaves, and the new ratio of three with 0 in that place; both others gain. */
export function leaving(rng: Parameters<Parameters<typeof figureTemplate>[0]['build']>[0]): { old: number[]; who: number; now: number[]; pair: number[]; gain: Fraction[] } | null {
  const old = [...rng.pick(RATIOS3)] as number[];
  const who = rng.int(0, 2);
  const pair = [...rng.pick(NEW2)] as number[];
  const [i, j] = others(who);
  const now = [0, 0, 0];
  now[i] = at(pair, 0);
  now[j] = at(pair, 1);
  const cut = changeInShares(old, now);
  const gain = [cut[i], cut[j]].map((c) => new Fraction(-(c?.numerator ?? 0), c?.denominator ?? 1));
  if (gain.some((g) => g.numerator <= 0)) return null;
  return { old, who, now, pair, gain };
}

const gaining = computedTextTemplate({
  id: 'A44.gaining-ratio',
  conceptId: 'c1',
  difficulty: 'medium',
  build(rng) {
    const names = people(rng, 3);
    const p = leaving(rng);
    if (!p) return null;
    const [i, j] = others(p.who);
    const g = gainingRatio(p.old, p.now);
    const right = [at(g, i), at(g, j)];
    const options = [right, lowest([at(p.old, i), at(p.old, j)]), p.pair, [...right].reverse()].map(ratioText);
    if (!differ(...options)) return null;
    const [so, sn] = [sum(p.old), sum(p.pair)];
    return {
      text: `${listed(names)} shared profits ${ratioText(p.old)}. ${names[p.who]} retires, and ${names[i]} and ${names[j]} will share profits ${ratioText(p.pair)}. In what ratio do the two gain?`,
      hints: ['New share less old share, for each partner who stays.'],
      working: [
        { title: names[i] as string, text: `${at(p.pair, 0)}/${sn} − ${at(p.old, i)}/${so} = ${p.gain[0]}` },
        { title: names[j] as string, text: `${at(p.pair, 1)}/${sn} − ${at(p.old, j)}/${so} = ${p.gain[1]}` },
        { title: 'Gaining ratio', text: `${p.gain[0]} : ${p.gain[1]} = ${options[0]}` },
      ],
      explanation: `The gaining ratio is ${options[0]}. The two gains together are the share of ${names[p.who]}, ${at(p.old, p.who)}/${so}.`,
      correct: options[0] as string,
      errors: [
        err(options[2] as string, 'Used the new ratio.', 'It shows what each has now, and not what each has gained.', true),
        err(options[1] as string, 'Used the old ratio of the two.', 'This is right only when they keep their ratio between themselves.'),
        err(options[3] as string, 'Exchanged the two partners.', `${names[i]} gains ${p.gain[0]}, and ${names[j]} gains ${p.gain[1]}.`),
      ],
    };
  },
  check: (q) => {
    const names = namesIn(q.prompt.text);
    const gone = names.indexOf(/\. (\w+) retires/.exec(q.prompt.text)?.[1] ?? '');
    const [o = [], w = []] = ratiosIn(q);
    const stay = o.filter((_, i) => i !== gone);
    return ratioText(lowest(stay.map((x, i) => at(w, i) * sum(o) - x * sum(w))));
  },
});

const taken = computedTextTemplate({
  id: 'A44.new-ratio-when-the-share-is-divided',
  conceptId: 'c1',
  difficulty: 'complex',
  build(rng) {
    const names = people(rng, 3);
    const old = rng.pick(RATIOS3) as readonly number[];
    const who = rng.int(0, 2);
    const [i, j] = others(who);
    const split = rng.pick([[2, 1], [1, 2], [3, 1], [1, 3], [3, 2], [2, 3], [1, 1]] as const) as readonly number[];
    const place = (x: number, y: number) => { const t = [0, 0, 0]; t[i] = x; t[j] = y; return t; };
    const pair = (t: readonly number[]) => lowest([at(t, i), at(t, j)]);
    const right = pair(ratioAfterLeaving(old, who, place(at(split, 0), at(split, 1))));
    const back = pair(ratioAfterLeaving(old, who, place(at(split, 1), at(split, 0))));
    const kept = lowest([at(old, i), at(old, j)]);
    const parts = lowest([at(old, i) + at(split, 0), at(old, j) + at(split, 1)]);
    const options = [right, split, split[0] === split[1] ? parts : back, kept].map((x) => ratioText(x));
    if (!differ(...options)) return null;
    const free = sharesOf(old)[who] as Fraction;
    const part = split.map((s) => free.mul(new Fraction(s, sum(split)))) as [Fraction, Fraction];
    const have = [i, j].map((x) => sharesOf(old)[x]) as [Fraction, Fraction];
    return {
      text: `${listed(names)} share profits ${ratioText(old)}. ${names[who]} retires and gives up the share to ${names[i]} and ${names[j]} in the ratio ${ratioText(split)}. In what ratio do the two share profits after that?`,
      hints: ['First divide the free share. Then add each part to what the partner already has.'],
      working: [
        { title: names[i] as string, text: `${have[0]} + ${free} × ${split[0]}/${sum(split)} = ${have[0].add(part[0])}` },
        { title: names[j] as string, text: `${have[1]} + ${free} × ${split[1]}/${sum(split)} = ${have[1].add(part[1])}` },
        { title: 'New ratio', text: options[0] as string },
      ],
      explanation: `The new ratio is ${options[0]}. The ratio ${ratioText(split)} is only the gaining ratio.`,
      correct: options[0] as string,
      errors: [
        err(options[1] as string, 'Took the gaining ratio for the new ratio.', 'Each partner also keeps the old share.', true),
        err(options[2] as string, split[0] === split[1] ? 'Added the parts of the two ratios.' : 'Exchanged the two parts of the free share.', split[0] === split[1] ? 'The parts have different totals, so they cannot be added.' : `${names[i]} takes ${split[0]} ${split[0] === 1 ? 'part' : 'parts'} of ${sum(split)}.`),
        err(options[3] as string, 'Kept the old ratio of the two.', 'The free share is not divided in that ratio here.'),
      ],
    };
  },
  check: (q) => {
    const names = namesIn(q.prompt.text);
    const gone = names.indexOf(/\. (\w+) retires/.exec(q.prompt.text)?.[1] ?? '');
    const [o = [], s = []] = ratiosIn(q);
    return ratioText(lowest(o.filter((_, i) => i !== gone).map((x, i) => x * sum(s) + at(o, gone) * at(s, i))));
  },
});

// ---------------------------------------------------------------- c2: goodwill

const goodwillShare = figureTemplate({
  id: 'A44.goodwill-credited-to-the-retiring-partner',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const names = people(rng, 3);
    const old = rng.pick(RATIOS3) as readonly number[];
    const who = rng.int(0, 2);
    const [i, j] = others(who);
    const profit = sum(old) * rng.step(4000, 12_000, 500);
    const years = rng.pick([2, 3]);
    const value = profit * years;
    const right = (value * at(old, who)) / sum(old);
    if (at(old, i) === at(old, who) && at(old, j) === at(old, who)) return null;
    return {
      text: `${listed(names)} share profits ${ratioText(old)}. ${names[who]} retires. Goodwill is valued at ${years} years’ purchase of the average profit, which is ${rupees(profit)}. With what amount is ${names[who]} credited for goodwill?`,
      conventions: [NO_BOOKS],
      hints: ['Value the goodwill of the whole firm first.', 'A partner who retires is paid for the own share only.'],
      working: [
        { title: 'Goodwill of the firm', text: `${rupees(profit)} × ${years} = ${rupees(value)}` },
        { title: names[who] as string, text: `${rupees(value)} × ${at(old, who)}/${sum(old)} = ${rupees(right)}` },
      ],
      explanation: `${names[who]} is credited with ${rupees(right)}, and the partners who gain the share are debited.`,
      answer: right,
      errors: [
        err(value, 'Credited the goodwill of the whole firm.', 'The other partners keep their own shares in it.', true),
        err(value / 3, 'Divided the goodwill equally.', `The partners share ${ratioText(old)}.`),
        err(right / years, 'Took one year’s profit only.', `The agreement says ${years} years’ purchase.`),
        err((value * at(old, i)) / sum(old), `Took the share of ${names[i]}.`, `The share of ${names[who]} is ${at(old, who)}/${sum(old)}.`),
        err((value * at(old, j)) / sum(old), `Took the share of ${names[j]}.`, `The share of ${names[who]} is ${at(old, who)}/${sum(old)}.`),
      ],
    };
  },
  check: (q) => {
    const names = namesIn(q.prompt.text);
    const gone = names.indexOf(/\. (\w+) retires/.exec(q.prompt.text)?.[1] ?? '');
    const o = ratiosIn(q)[0] ?? [];
    return ((amounts(q)[0] ?? NaN) * grab(q, /at (\d) years/) * at(o, gone)) / sum(o);
  },
});

const debited = figureTemplate({
  id: 'A44.goodwill-debited-to-a-gaining-partner',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const names = people(rng, 3);
    const p = leaving(rng);
    if (!p) return null;
    const [i, j] = others(p.who);
    const [so, sn] = [sum(p.old), sum(p.pair)];
    const value = 10 * so * sn * rng.step(100, 900, 20);
    const due = (value * at(p.old, p.who)) / so;
    const [mine, other] = p.gain.map((g) => value * g.toNumber()) as [number, number];
    if (value < 80_000 || value > 6_00_000) return null;
    return {
      text: `${listed(names)} shared profits ${ratioText(p.old)}. ${names[p.who]} retires, and ${names[i]} and ${names[j]} will share ${ratioText(p.pair)}. The goodwill of the firm is worth ${rupees(value)}. How much is debited to ${names[i]} for the share of ${names[p.who]} in it?`,
      conventions: [NO_BOOKS],
      hints: ['Who pays for the share of the partner who leaves, and in what ratio?'],
      working: [
        { title: `Share of ${names[p.who]}`, text: `${rupees(value)} × ${at(p.old, p.who)}/${so} = ${rupees(due)}` },
        { title: `Gain of ${names[i]}`, text: `${at(p.pair, 0)}/${sn} − ${at(p.old, i)}/${so} = ${p.gain[0]}` },
        { title: 'Debit', text: `${rupees(value)} × ${p.gain[0]} = ${rupees(Math.round(mine))}` },
      ],
      explanation: `${names[i]} gains ${p.gain[0]} of the profits and is debited with ${rupees(Math.round(mine))}. ${names[j]} bears the rest, ${rupees(Math.round(other))}.`,
      answer: Math.round(mine),
      errors: [
        err((due * at(p.pair, 0)) / sn, 'Divided the amount in the new ratio.', 'The gain decides, and not the whole new share.', true),
        err((due * at(p.old, i)) / (at(p.old, i) + at(p.old, j)), 'Divided the amount in the old ratio of the two.', 'They do not keep their ratio here, so their gains are different.'),
        err(other, `Gave the part of ${names[j]}.`, `${names[i]} gains ${p.gain[0]}.`),
        err(due, 'Charged one partner with the whole amount.', 'Both partners gain, so both pay.'),
        err(due / 2, 'Divided the amount equally.', 'The two gains are not equal.'),
      ],
    };
  },
  check: (q) => {
    const names = namesIn(q.prompt.text);
    const gone = names.indexOf(/\. (\w+) retires/.exec(q.prompt.text)?.[1] ?? '');
    const [o = [], w = []] = ratiosIn(q);
    return (amounts(q)[0] ?? NaN) * (at(w, 0) / sum(w) - at(o, others(gone)[0]) / sum(o));
  },
});

const settled = figureTemplate({
  id: 'A44.goodwill-hidden-in-a-settlement',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const names = people(rng, 3);
    const old = rng.pick(RATIOS3) as readonly number[];
    const [i, j, who] = [0, 1, 2];
    const capital = rng.step(1_20_000, 2_60_000, 5000);
    const reserve = sum(old) * rng.step(4000, 12_000, 500);
    const loss = sum(old) * rng.step(500, 3000, 500);
    const share = (x: number) => (x * at(old, who)) / sum(old);
    const due = capital + share(reserve) - share(loss);
    const extra = (at(old, i) + at(old, j)) * rng.step(4000, 12_000, 500);
    const paid = due + extra;
    const right = (extra * at(old, i)) / (at(old, i) + at(old, j));
    return {
      text: `${listed(names)} share profits ${ratioText(old)}. ${names[who]} retires with a capital of ${rupees(capital)}. The reserve is ${rupees(reserve)}, and the revaluation of assets gave a loss of ${rupees(loss)}; both are still to be entered. The partners agree to pay ${names[who]} ${rupees(paid)} in full settlement. How much is debited to ${names[i]} for goodwill?`,
      conventions: [NO_BOOKS, 'The continuing partners keep their ratio between themselves.'],
      hints: ['What would be due without any goodwill?', 'What is paid above that is the price of the share in the goodwill.'],
      working: [
        { title: 'Due without goodwill', text: `${rupees(capital)} + ${rupees(share(reserve))} − ${rupees(share(loss))} = ${rupees(due)}` },
        { title: 'Paid for goodwill', text: `${rupees(paid)} − ${rupees(due)} = ${rupees(extra)}` },
        { title: names[i] as string, text: `${rupees(extra)} × ${at(old, i)}/${at(old, i) + at(old, j)} = ${rupees(right)}` },
      ],
      explanation: `${rupees(extra)} is the share of ${names[who]} in the goodwill. ${names[i]} bears ${rupees(right)} of it.`,
      answer: right,
      errors: [
        err(((paid - capital) * at(old, i)) / (at(old, i) + at(old, j)), 'Compared the payment with the capital only.', 'The share of the reserve and of the loss comes first.', true),
        err((extra * at(old, j)) / (at(old, i) + at(old, j)), `Gave the part of ${names[j]}.`, `${names[i]} gains ${at(old, i)} ${at(old, i) === 1 ? 'part' : 'parts'} out of ${at(old, i) + at(old, j)}.`),
        err(extra, 'Charged one partner with the whole amount.', 'Both continuing partners gain.'),
        err((extra * at(old, i)) / sum(old), 'Used the share in the old firm.', 'Only the two who stay pay for the goodwill.'),
        err(((extra - 2 * share(loss)) * at(old, i)) / (at(old, i) + at(old, j)), 'Added the loss on revaluation to the claim.', 'A loss lowers what is due.'),
      ],
    };
  },
  check: (q) => {
    const o = ratiosIn(q)[0] ?? [];
    const [capital = NaN, reserve = NaN, loss = NaN, paid = NaN] = amounts(q);
    return ((paid - capital - ((reserve - loss) * at(o, 2)) / sum(o)) * at(o, 0)) / (at(o, 0) + at(o, 1));
  },
});

const oldGoodwill = figureTemplate({
  id: 'A44.goodwill-in-the-books-on-retirement',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const names = people(rng, 3);
    const p = leaving(rng);
    if (!p) return null;
    const [i, j] = others(p.who);
    const [so, sn] = [sum(p.old), sum(p.pair)];
    const value = 10 * so * sn * rng.step(100, 900, 20);
    const book = so * sn * rng.step(200, 1600, 100);
    if (value < 90_000 || value > 6_00_000 || book < 15_000 || book > 1_20_000 || book >= value) return null;
    const mine = value * (p.gain[0] as Fraction).toNumber();
    const off = (book * at(p.old, i)) / so;
    const due = (value * at(p.old, p.who)) / so;
    return {
      text: `${listed(names)} shared profits ${ratioText(p.old)}. ${names[p.who]} retires, and ${names[i]} and ${names[j]} will share ${ratioText(p.pair)}. Goodwill stands in the books at ${rupees(book)} and is now worth ${rupees(value)}. By how much does the capital of ${names[i]} fall because of goodwill?`,
      conventions: ['The goodwill in the books is written off among all partners in the old ratio. After the retirement no goodwill is kept in the books.'],
      hints: ['One entry removes the old goodwill, and another pays the partner who leaves.', 'Each entry has its own ratio.'],
      working: [
        { title: 'Old goodwill written off', text: `${rupees(book)} × ${at(p.old, i)}/${so} = ${rupees(off)}` },
        { title: `Gain of ${names[i]}`, text: `${at(p.pair, 0)}/${sn} − ${at(p.old, i)}/${so} = ${p.gain[0]}` },
        { title: `For the share of ${names[p.who]}`, text: `${rupees(value)} × ${p.gain[0]} = ${rupees(Math.round(mine))}` },
        { title: 'Together', text: `${rupees(off)} + ${rupees(Math.round(mine))} = ${rupees(Math.round(off + mine))}` },
      ],
      explanation: `The capital of ${names[i]} falls by ${rupees(Math.round(off + mine))}: ${rupees(off)} in the old ratio, and ${rupees(Math.round(mine))} for the share gained.`,
      answer: Math.round(off + mine),
      errors: [
        err(mine, 'Left the old goodwill in the books.', 'It has to be written off, as no goodwill stays in the books.', true),
        err(off + (due * at(p.pair, 0)) / sn, 'Divided the claim of the leaving partner in the new ratio.', 'Those who stay pay in the gaining ratio.'),
        err(Math.abs(mine - off), 'Credited the old goodwill.', 'Writing off an asset lowers the capital.'),
        err((book * at(p.pair, 0)) / sn + mine, 'Wrote off the old goodwill in the new ratio.', `${names[p.who]} also had a share in it, so the old ratio applies.`),
        err(off + ((value - book) * (p.gain[0] as Fraction).toNumber()), 'Paid only for the rise in goodwill.', 'Once the old goodwill is written off, the whole value is outside the books.'),
      ],
    };
  },
  check: (q) => {
    const names = namesIn(q.prompt.text);
    const gone = names.indexOf(/\. (\w+) retires/.exec(q.prompt.text)?.[1] ?? '');
    const [o = [], w = []] = ratiosIn(q);
    const [book = NaN, value = NaN] = amounts(q);
    const share = at(o, others(gone)[0]) / sum(o);
    return book * share + value * (at(w, 0) / sum(w) - share);
  },
});

// ---------------------------------------------------------------- c3: what is due

const gains = figureTemplate({
  id: 'A44.share-of-reserve-and-revaluation',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const names = people(rng, 3);
    const old = rng.pick(RATIOS3) as readonly number[];
    const who = rng.int(0, 2);
    const s = sum(old);
    const reserve = s * rng.step(4000, 12_000, 500);
    const loss = s * rng.step(500, 3500, 500);
    const share = (x: number) => (x * at(old, who)) / s;
    const next = at(old, others(who)[0]);
    if (next === at(old, who)) return null;
    return {
      text: `${listed(names)} share profits ${ratioText(old)}. ${names[who]} retires on 31 March 2026. The balance sheet shows a general reserve of ${rupees(reserve)}. The assets are revalued, with a loss of ${rupees(loss)}. What is the net credit to ${names[who]} from these two?`,
      conventions: ['Both are divided among all partners before the retirement.'],
      hints: ['One of them raises the claim, the other lowers it. Which ratio applies?'],
      working: [
        { title: 'Net amount', text: `${rupees(reserve)} − ${rupees(loss)} = ${rupees(reserve - loss)}` },
        { title: names[who] as string, text: `${rupees(reserve - loss)} × ${at(old, who)}/${s} = ${rupees(share(reserve - loss))}` },
      ],
      explanation: `${names[who]} is credited with ${rupees(share(reserve))} of the reserve and debited with ${rupees(share(loss))} of the loss.`,
      answer: share(reserve - loss),
      errors: [
        err(share(reserve + loss), 'Added the loss.', 'A loss on revaluation lowers the claim.', true),
        err(share(reserve), 'Left out the loss on revaluation.', 'A partner who leaves bears a share of it.'),
        err((reserve - loss) / 3, 'Divided the amounts equally.', `The partners share ${ratioText(old)}.`),
        err(((reserve - loss) * next) / s, `Took the share of ${names[others(who)[0]]}.`, `The share of ${names[who]} is ${at(old, who)}/${s}.`),
        err(share(reserve) - loss, 'Charged the whole loss to one partner.', 'All partners bear it in the old ratio.'),
      ],
    };
  },
  check: (q) => {
    const names = namesIn(q.prompt.text);
    const gone = names.indexOf(/\. (\w+) retires/.exec(q.prompt.text)?.[1] ?? '');
    const o = ratiosIn(q)[0] ?? [];
    const [r = NaN, l = NaN] = amounts(q);
    return ((r - l) * at(o, gone)) / sum(o);
  },
});

const D = { capital: 'Capital account, credit balance', current: 'Current account, debit balance', reserve: 'General reserve of the firm', gain: 'Profit on revaluation, for the firm', goodwill: 'Goodwill of the firm, not in the books', loan: 'Loan that this partner gave to the firm' } as const;

const amountDue = figureTemplate({
  id: 'A44.amount-due-to-the-retiring-partner',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const names = people(rng, 3);
    const old = rng.pick(RATIOS3) as readonly number[];
    const who = rng.int(0, 2);
    const s = sum(old);
    const capital = rng.step(1_20_000, 2_80_000, 5000);
    const current = rng.step(4000, 18_000, 1000);
    const [reserve, gain, goodwill] = [s * rng.step(3000, 9000, 500), s * rng.step(1500, 6000, 500), s * rng.step(8000, 20_000, 1000)];
    const loan = rng.step(20_000, 60_000, 5000);
    const share = (x: number) => (x * at(old, who)) / s;
    const right = capital - current + share(reserve + gain + goodwill) + loan;
    return {
      text: `${listed(names)} share profits ${ratioText(old)}. ${names[who]} retires on 31 March 2026. The table shows the balances of ${names[who]} and some figures of the firm, none of which has been entered in the partners’ accounts yet. How much is due to ${names[who]} in all?`,
      tables: [money([[D.capital, capital], [D.current, current], [D.loan, loan], [D.reserve, reserve], [D.gain, gain], [D.goodwill, goodwill]])],
      conventions: ['Interest on the loan has been paid to the date of the retirement.'],
      hints: ['Three figures belong to one partner, and three to the whole firm.', 'What does a debit balance of the current account mean?'],
      working: [
        { title: 'Share in the firm’s figures', text: `(${rupees(reserve)} + ${rupees(gain)} + ${rupees(goodwill)}) × ${at(old, who)}/${s} = ${rupees(share(reserve + gain + goodwill))}` },
        { title: 'Own balances', text: `${rupees(capital)} − ${rupees(current)} + ${rupees(loan)} = ${rupees(capital - current + loan)}` },
        { title: 'Due', text: `${rupees(capital - current + loan)} + ${rupees(share(reserve + gain + goodwill))} = ${rupees(right)}` },
      ],
      explanation: `${rupees(right)} is due: the claim as an owner and the claim as a lender together.`,
      answer: right,
      errors: [
        err(right + 2 * current, 'Added the debit balance of the current account.', 'A debit balance is owed by the partner, so it is deducted.', true),
        err(right - loan, 'Left out the loan.', 'The partner is also a creditor of the firm.'),
        err(right - share(goodwill), 'Left out the goodwill.', 'A partner who leaves is paid for the share in it, though it is not in the books.'),
        err(right + current, 'Left out the current account.', 'The partner has drawn more than was credited, and this is set off.'),
        err(right - share(gain), 'Left out the profit on revaluation.', 'It arose while this partner was in the firm.'),
      ],
    };
  },
  check: (q) => {
    const names = namesIn(q.prompt.text);
    const gone = names.indexOf(/\. (\w+) retires/.exec(q.prompt.text)?.[1] ?? '');
    const o = ratiosIn(q)[0] ?? [];
    const v = (l: string) => val(q, l);
    return v(D.capital) + v(D.loan) - v(D.current) + ((v(D.reserve) + v(D.gain) + v(D.goodwill)) * at(o, gone)) / sum(o);
  },
});

// ---------------------------------------------------------------- c4: payment

const loanFigures = (rng: { pick: <T>(xs: readonly T[]) => T; step: (a: number, b: number, c: number) => number }) => {
  const years = rng.pick([3, 4, 5]);
  const rate = rng.pick([6, 8, 9, 10, 12]);
  return { years, rate, loan: years * rng.step(20_000, 60_000, 2000) };
};

const firstPayment = figureTemplate({
  id: 'A44.first-instalment-of-a-partners-loan',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [a] = people(rng, 1) as [string];
    const { years, rate, loan } = loanFigures(rng);
    const one = loanInstalments(loan, rate, years)[0];
    if (!one || !whole(one.interest)) return null;
    return {
      text: `${a} retired on 31 March 2026, and ${rupees(loan)} due to ${a} was moved to a loan account. The loan is repaid in ${years} equal yearly parts, each with interest at ${rate}% a year on the amount outstanding. How much is paid to ${a} on 31 March 2027?`,
      conventions: ['The first payment is made one year after the retirement.'],
      hints: ['Two things are paid: a part of the loan, and the interest of the year.'],
      working: [
        { title: 'Part of the loan', text: `${rupees(loan)} ÷ ${years} = ${rupees(one.principal)}` },
        { title: 'Interest', text: `${rupees(loan)} × ${rate}% = ${rupees(one.interest)}` },
        { title: 'Payment', text: `${rupees(one.principal)} + ${rupees(one.interest)} = ${rupees(one.paid)}` },
      ],
      explanation: `${rupees(one.paid)} is paid, and ${rupees(one.closing)} remains in the loan account.`,
      answer: one.paid,
      errors: [
        err(one.principal, 'Left out the interest.', 'Interest is paid with each part.', true),
        err(one.principal + one.interest / years, 'Took interest on the part repaid only.', 'The whole loan was outstanding during the year.'),
        err(one.principal + (one.closing * rate) / 100, 'Took interest on the balance after the payment.', 'Interest is due for the year that has passed.'),
        err(one.principal + one.interest * years, 'Added the interest of all the years.', 'Only one year has passed.'),
        err(loan + one.interest, 'Repaid the whole loan at once.', `Only one of the ${years} parts is due on this day.`),
      ],
    };
  },
  check: (q) => {
    const loan = amounts(q)[0] ?? NaN;
    return loan * (1 / grab(q, /in (\d) equal/) + (percents(q)[0] ?? NaN) / 100);
  },
});

const laterPayment = figureTemplate({
  id: 'A44.later-instalment-of-a-partners-loan',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a] = people(rng, 1) as [string];
    const { years, rate, loan } = loanFigures(rng);
    const cash = rng.step(20_000, 80_000, 5000);
    const nth = rng.int(2, years - 1);
    const all = loanInstalments(loan, rate, years);
    const p = all[nth - 1];
    if (!p || !whole(p.interest)) return null;
    const word = ['', 'first', 'second', 'third', 'fourth'][nth] as string;
    return {
      text: `${rupees(loan + cash)} is due to ${a}, who retired on 31 March 2026. ${rupees(cash)} is paid at once. The rest is paid in ${years} equal yearly parts with interest at ${rate}% a year on the amount outstanding, the first part on 31 March 2027. How much is paid as the ${word} of these ${years} payments?`,
      hints: ['How much is outstanding during the year before this payment?'],
      working: [
        { title: 'Loan', text: `${rupees(loan + cash)} − ${rupees(cash)} = ${rupees(loan)}, in parts of ${rupees(p.principal)}` },
        { title: 'Outstanding in that year', text: `${rupees(loan)} − ${nth - 1} × ${rupees(p.principal)} = ${rupees(p.opening)}` },
        { title: 'Payment', text: `${rupees(p.principal)} + ${rupees(p.opening)} × ${rate}% = ${rupees(p.paid)}` },
      ],
      explanation: `The ${word} payment is ${rupees(p.paid)}. It is smaller than the one before, as the interest falls with the loan.`,
      answer: p.paid,
      errors: [
        err(p.principal + (loan * rate) / 100, 'Took interest on the whole loan every year.', 'Interest is due only on what is still outstanding.', true),
        err(p.principal + (p.closing * rate) / 100, 'Took interest on the balance after the payment.', 'During the year the larger amount was outstanding.'),
        err(p.principal, 'Left out the interest.', 'Interest is paid with each part.'),
        err((loan + cash) / years + (((loan + cash) * (years - nth + 1)) / years) * (rate / 100), 'Forgot the cash that was paid at once.', 'Only the rest became a loan.'),
      ],
    };
  },
  check: (q) => {
    const [due = NaN, cash = NaN] = amounts(q);
    const n = grab(q, /in (\d) equal/);
    const nth = ['first', 'second', 'third', 'fourth'].indexOf(/as the (\w+) of/.exec(q.prompt.text)?.[1] ?? '') + 1;
    const part = (due - cash) / n;
    return part * (1 + ((n - nth + 1) * (percents(q)[0] ?? NaN)) / 100);
  },
});

const fixedPayment = figureTemplate({
  id: 'A44.loan-left-after-fixed-payments',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [a] = people(rng, 1) as [string];
    const rate = rng.pick([5, 8, 10, 12]);
    const loan = rng.step(1_50_000, 4_00_000, 10_000);
    const paid = rng.step(50_000, 1_00_000, 5000);
    const one = loan + (loan * rate) / 100 - paid;
    const two = one + (one * rate) / 100 - paid;
    if (!whole(one, two) || two < 40_000) return null;
    return {
      text: `${rupees(loan)} is due to ${a}, who retired on 31 March 2026. It becomes a loan at ${rate}% a year. The firm pays ${rupees(paid)} on 31 March of every year from 2027, which covers the interest first and then a part of the loan. How much of the loan is left after the payment of 31 March 2028?`,
      conventions: ['Interest is added on 31 March of each year, before the payment.', 'Amounts in the options are rounded to the nearest rupee.'],
      hints: ['Work year by year: add the interest, then deduct the payment.'],
      working: [
        { title: '31 March 2027', text: `${rupees(loan)} + ${rupees((loan * rate) / 100)} − ${rupees(paid)} = ${rupees(one)}` },
        { title: '31 March 2028', text: `${rupees(one)} + ${rupees((one * rate) / 100)} − ${rupees(paid)} = ${rupees(two)}` },
      ],
      explanation: `${rupees(two)} is left. The payments stay the same, but the part of them that is interest becomes smaller.`,
      answer: two,
      errors: [
        err(loan - 2 * paid, 'Left out the interest.', 'A part of each payment is interest and does not lower the loan.', true),
        err(loan + (2 * loan * rate) / 100 - 2 * paid, 'Took interest on the first loan in both years.', 'In the second year less is outstanding.'),
        err(one, 'Stopped after the first payment.', 'Two payments have been made by 31 March 2028.'),
        err(two + (two * rate) / 100 - paid, 'Went one year too far.', 'Only two payments have been made by 31 March 2028.'),
        err((loan - paid) * (1 + rate / 100) - paid, 'Took no interest for the first year.', 'The loan bears interest from the date of the retirement.'),
      ],
    };
  },
  check: (q) => {
    const [loan = NaN, paid = NaN] = amounts(q);
    const g = 1 + (percents(q)[0] ?? NaN) / 100;
    return loan * g * g - paid * (g + 1);
  },
});

// ---------------------------------------------------------------- c5: section 37

const S37 = 'The Indian Partnership Act, 1932 applies. The partners have agreed nothing about the time after the retirement.';
const BASIS = 'Profit due to the use of the unpaid amount is taken in the proportion of that amount to all the capital used, the unpaid amount included.';
const DATES = [['30 September 2026', 6], ['31 December 2026', 9], ['30 November 2026', 8], ['31 July 2026', 4], ['31 August 2026', 5]] as const;

const sixPercent = figureTemplate({
  id: 'A44.interest-on-an-unpaid-share',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [a] = people(rng, 1) as [string];
    const unpaid = rng.step(1_20_000, 4_00_000, 10_000);
    const [date, m] = rng.pick(DATES);
    const bank = rng.pick([9, 10, 11, 12]);
    const of = (rate: number, months: number) => (unpaid * rate * months) / 1200;
    return {
      text: `${a} retired on 31 March 2026. ${rupees(unpaid)} was due to ${a}, and the others went on with the business and paid it on ${date}. The firm pays ${bank}% a year on its bank loan. ${a} chooses interest under section 37 rather than a share of profit. How much interest is due?`,
      conventions: [S37, 'Interest is counted by months.'],
      hints: ['The Act itself names the rate.'],
      working: [
        { title: 'Rate and time', text: `6% a year for ${m} months` },
        { title: 'Interest', text: `${rupees(unpaid)} × 6% × ${m}/12 = ${rupees(of(6, m))}` },
      ],
      explanation: `${rupees(of(6, m))} is due. Section 37 lets the outgoing partner choose between this interest and a share of the profits.`,
      answer: of(6, m),
      errors: [
        err(of(bank, m), 'Used the rate of the bank loan.', 'Without an agreement section 37 gives 6% a year.', true),
        err(of(6, 12), 'Took a whole year.', `The money was unpaid for ${m} months.`),
        err(of(6, 12 - m), 'Counted the months after the payment.', `Interest runs from 31 March to ${date}.`),
        err(of(6, m - 1), 'Counted one month too few.', `From 31 March to ${date} there are ${m} months.`),
        err(of(6, m + 1), 'Counted one month too many.', `From 31 March to ${date} there are ${m} months.`),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) * 0.06 * (DATES.find(([d]) => q.prompt.text.includes(`on ${d}`))?.[1] ?? NaN)) / 12,
});

const choice = figureTemplate({
  id: 'A44.better-claim-under-section-37',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a, b, c] = people(rng, 3) as [string, string, string];
    const unpaid = rng.step(1_00_000, 2_50_000, 10_000);
    const [cb, cc] = [rng.step(1_50_000, 3_50_000, 10_000), rng.step(1_00_000, 2_50_000, 10_000)];
    const profit = rng.step(36_000, 1_40_000, 1000);
    const k = section37({ unpaid, months: 12, profitSince: profit, othersCapital: cb + cc });
    const right = Math.max(k.interest, k.profit);
    if (!whole(k.profit) || Math.abs(k.profit - k.interest) < 800) return null;
    const other = Math.min(k.interest, k.profit);
    return {
      text: `${a} retired on 31 March 2026, and ${rupees(unpaid)} due to ${a} stayed unpaid for a whole year. ${b} and ${c} went on with the business, with capitals of ${rupees(cb)} and ${rupees(cc)}. The profit of that year, after fair pay for their work, was ${rupees(profit)}. What is the most that ${a} can claim for the year under section 37, besides the amount due?`,
      conventions: [S37, BASIS],
      hints: ['There are two claims, and the outgoing partner chooses one of them.'],
      working: [
        { title: 'Interest', text: `${rupees(unpaid)} × 6% = ${rupees(k.interest)}` },
        { title: 'Share of profit', text: `${rupees(profit)} × ${rupees(unpaid)}/${rupees(unpaid + cb + cc)} = ${rupees(k.profit)}` },
        { title: 'Choice', text: `${rupees(right)} is the larger` },
      ],
      explanation: `${a} can claim ${rupees(right)}. The claims are alternatives, so they are not added.`,
      answer: right,
      errors: [
        err(other, 'Took the smaller claim.', 'The outgoing partner has the choice.', true),
        err(k.interest + k.profit, 'Added the two claims.', 'Section 37 gives one or the other.'),
        err(right - other, 'Gave only the difference between the two claims.', 'The chosen claim is due in full.'),
        err((k.interest + k.profit) / 2, 'Took the average of the two claims.', 'One claim is chosen, and it is due in full.'),
        err(profit / 3, 'Gave a third of the profit.', 'After the retirement there is no old ratio any more; the use of the money counts.'),
        err((profit * unpaid) / (cb + cc), 'Left the unpaid amount out of the capital used.', 'This amount was used in the business too.'),
      ],
    };
  },
  check: (q) => {
    const [u = NaN, cb = NaN, cc = NaN, p = NaN] = amounts(q);
    return Math.max(u * 0.06, p / ((u + cb + cc) / u));
  },
});

const compare = figureTemplate({
  id: 'A44.gap-between-the-claims-of-section-37',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [a, b, c] = people(rng, 3) as [string, string, string];
    const [date, m] = rng.pick(DATES);
    const unpaid = rng.step(1_00_000, 3_00_000, 10_000);
    const capital = rng.step(3_00_000, 7_00_000, 10_000);
    const yearly = rng.step(60_000, 2_40_000, 1200);
    const profit = (yearly * m) / 12;
    const k = section37({ unpaid, months: m, profitSince: profit, othersCapital: capital });
    const gap = k.profit - k.interest;
    const whole1 = section37({ unpaid, months: 12, profitSince: yearly, othersCapital: capital });
    if (!whole(k.profit, k.interest) || Math.abs(gap) < 500) return null;
    return {
      text: `${a} retired on 31 March 2026. ${rupees(unpaid)} was due and was paid only on ${date}. ${b} and ${c} used ${rupees(capital)} of their own in the business. The profit of the year to 31 March 2027, after fair pay for their work, was ${rupees(yearly)}, and it was earned evenly. By how much is the better claim of ${a} under section 37 larger than the other one?`,
      conventions: [S37, BASIS, 'Time is counted by months.'],
      hints: ['Both claims are for the time during which the money was unpaid.', 'Work out interest and share of profit separately.'],
      working: [
        { title: 'Interest', text: `${rupees(unpaid)} × 6% × ${m}/12 = ${rupees(k.interest)}` },
        { title: `Profit of ${m} months`, text: `${rupees(yearly)} × ${m}/12 = ${rupees(profit)}` },
        { title: 'Share of profit', text: `${rupees(profit)} × ${rupees(unpaid)}/${rupees(unpaid + capital)} = ${rupees(k.profit)}` },
        { title: 'Difference', text: `${rupees(Math.max(k.profit, k.interest))} − ${rupees(Math.min(k.profit, k.interest))} = ${rupees(Math.abs(gap))}` },
      ],
      explanation: `${gap > 0 ? 'The share of profit' : 'The interest'} is better by ${rupees(Math.abs(gap))}.`,
      answer: Math.abs(gap),
      errors: [
        err(Math.abs(whole1.profit - whole1.interest), 'Took a whole year for both claims.', `The money was unpaid for ${m} months only.`, true),
        err(Math.abs(whole1.profit - k.interest), 'Took the profit of the whole year.', `Only the profit of ${m} months was earned with the money.`),
        err(Math.abs((profit * unpaid) / capital - k.interest), 'Left the unpaid amount out of the capital used.', 'This amount was used in the business too.'),
        err(Math.max(k.profit, k.interest), 'Gave the better claim itself.', 'The question asks for the difference between the two.'),
        err(Math.min(k.profit, k.interest), 'Gave the smaller claim.', 'The question asks for the difference between the two.'),
        err(Math.abs(profit / 3 - k.interest), 'Gave a third of the profit.', 'The use of the money counts, and not the number of partners.'),
      ],
    };
  },
  check: (q) => {
    const [u = NaN, own = NaN, y = NaN] = amounts(q);
    const t = (DATES.find(([d]) => q.prompt.text.includes(`on ${d}`))?.[1] ?? NaN) / 12;
    return Math.abs(u * t * (y / (u + own) - 0.06));
  },
});

// ---------------------------------------------------------------- c6: those who go on

const capitals = figureTemplate({
  id: 'A44.capitals-fitted-to-the-new-ratio',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a, b, c] = people(rng, 3) as [string, string, string];
    const pair = rng.pick([[3, 2], [2, 1], [5, 3], [4, 3], [1, 1], [3, 1]] as const) as readonly number[];
    const total = sum(pair) * rng.step(50_000, 1_20_000, 5000);
    const [ha, hb] = [rng.step(1_00_000, 3_50_000, 1000), rng.step(80_000, 3_00_000, 1000)];
    const { wanted, change } = capitalsInRatio(total, pair, [ha, hb]);
    const d = at(change, 0);
    if (Math.abs(d) < 5000 || Math.abs(d) > 1_20_000 || Math.abs(at(change, 1)) < 3000 || Math.abs(at(change, 1)) === Math.abs(d)) return null;
    const own = ((ha + hb) * at(pair, 0)) / sum(pair);
    return {
      text: `${c} has retired. After all entries the capitals of ${a} and ${b} are ${rupees(ha)} and ${rupees(hb)}. They share profits ${ratioText(pair)} from now on and want a total capital of ${rupees(total)}, held in this ratio. How much cash does ${a} ${d > 0 ? 'bring in' : 'take out'}?`,
      hints: ['How much capital should this partner have?', 'Compare it with what the partner has now.'],
      working: [
        { title: 'Capital needed', text: `${rupees(total)} × ${pair[0]}/${sum(pair)} = ${rupees(at(wanted, 0))}` },
        { title: 'Difference', text: d > 0 ? `${rupees(at(wanted, 0))} − ${rupees(ha)} = ${rupees(d)}` : `${rupees(ha)} − ${rupees(at(wanted, 0))} = ${rupees(-d)}` },
      ],
      explanation: `${a} ${d > 0 ? 'brings in' : 'takes out'} ${rupees(Math.abs(d))} and then has a capital of ${rupees(at(wanted, 0))}.`,
      answer: Math.abs(d),
      errors: [
        err(Math.abs(total / 2 - ha), 'Divided the capital equally.', `It has to follow the ratio ${ratioText(pair)}.`, true),
        err(Math.abs(own - ha), 'Divided the present capitals in place of the agreed total.', `The partners want ${rupees(total)} in all.`),
        err(Math.abs(at(change, 1)), `Gave the amount of ${b}.`, `The question asks about ${a}.`),
        err(Math.abs(total - ha - hb), 'Gave the change in the total capital.', 'This is for both partners together.'),
        err(at(wanted, 0), 'Gave the capital needed.', 'A part of it is already there.'),
      ],
    };
  },
  check: (q) => {
    const [ha = NaN, , total = NaN] = amounts(q);
    const [x = NaN, y = NaN] = ratiosIn(q)[0] ?? [];
    return Math.abs((total * x) / (x + y) - ha);
  },
});

const B = { bank: 'Bank balance now', least: 'Bank balance to be left', due: 'Due to the retiring partner' } as const;

const payOff = figureTemplate({
  id: 'A44.cash-brought-to-pay-the-retiring-partner',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [a, b, c] = people(rng, 3) as [string, string, string];
    const pair = rng.pick([[3, 2], [2, 1], [5, 3], [4, 3], [3, 1], [1, 1]] as const) as readonly number[];
    const s = sum(pair);
    const total = s * rng.step(60_000, 1_20_000, 1000);
    const wanted = pair.map((p) => (total * p) / s);
    const [xa, xb] = [rng.step(20_000, 90_000, 1000), rng.step(15_000, 80_000, 1000)];
    const [ha, hb] = [at(wanted, 0) - xa, at(wanted, 1) - xb];
    const due = rng.step(1_00_000, 2_20_000, 1000);
    const least = rng.step(10_000, 30_000, 5000);
    const bank = due + least - xa - xb;
    if (ha < 40_000 || hb < 40_000 || bank < 15_000 || xa === xb) return null;
    const need = xa + xb;
    return {
      text: `${c} retires and is to be paid in full at once. ${a} and ${b} will share profits ${ratioText(pair)}. After all entries their capitals are ${rupees(ha)} and ${rupees(hb)}. They bring in the cash that is missing, in such a way that their capitals are then in their profit-sharing ratio. How much does ${a} bring?`,
      tables: [money([[B.bank, bank], [B.due, due], [B.least, least]])],
      hints: ['First find how much cash is missing.', 'Add it to the two capitals, and divide the total in the new ratio.'],
      working: [
        { title: 'Cash missing', text: `${rupees(due)} + ${rupees(least)} − ${rupees(bank)} = ${rupees(need)}` },
        { title: 'New total capital', text: `${rupees(ha)} + ${rupees(hb)} + ${rupees(need)} = ${rupees(total)}` },
        { title: a, text: `${rupees(total)} × ${pair[0]}/${s} − ${rupees(ha)} = ${rupees(xa)}` },
      ],
      explanation: `${a} brings ${rupees(xa)} and ${b} ${rupees(xb)}. Their capitals are then ${rupees(at(wanted, 0))} and ${rupees(at(wanted, 1))}.`,
      answer: xa,
      errors: [
        err((need * at(pair, 0)) / s, 'Divided the missing cash in the new ratio.', 'The capitals after the payment must be in the ratio, and not the cash brought.', true),
        err(((ha + hb + need - least) * at(pair, 0)) / s - ha, 'Forgot the balance that is to stay in the bank.', 'It has to be brought in too.'),
        err(need / 2, 'Divided the missing cash equally.', 'The capitals after the payment must be in the new ratio.'),
        err(xb, `Gave the amount of ${b}.`, `The question asks about ${a}.`),
        err(((ha + hb + due) * at(pair, 0)) / s - ha, 'Forgot the cash that is in the bank.', 'Only the missing part is brought in.'),
      ],
    };
  },
  check: (q) => {
    const [ha = NaN, hb = NaN] = amounts(q);
    const [x = NaN, y = NaN] = ratiosIn(q)[0] ?? [];
    return ((ha + hb + val(q, B.due) + val(q, B.least) - val(q, B.bank)) / (x + y)) * x - ha;
  },
});

const swap = figureTemplate({
  id: 'A44.one-partner-leaves-and-another-joins',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const names = people(rng, 4);
    const [a, b, c, d] = names as [string, string, string, string];
    const old = rng.pick([[3, 2, 1], [5, 3, 2], [2, 2, 1], [4, 3, 2], [2, 1, 1], [3, 1, 1]] as const) as readonly number[];
    const now = rng.pick([[2, 2, 1], [3, 2, 1], [5, 3, 2], [3, 3, 2], [2, 1, 1], [4, 3, 3], [1, 1, 1]] as const) as readonly number[];
    // Places: a, b, the one who leaves, the newcomer.
    const [before, after] = [[...old, 0], [at(now, 0), at(now, 1), 0, at(now, 2)]];
    const value = 10 * sum(old) * sum(now) * rng.step(50, 500, 10);
    const move = adjustForChange(value, before, after);
    const net = Math.round(at(move, 0));
    if (net === 0 || value < 90_000 || value > 6_00_000 || Math.abs(net) < 2000) return null;
    const [so, sn] = [sum(old), sum(now)];
    const [oldShare, newShare] = [(value * at(old, 0)) / so, (value * at(now, 0)) / sn];
    const left = (value * at(old, 2)) / so;
    return {
      text: `${a}, ${b} and ${c} shared profits ${ratioText(old)}. ${c} retires and ${d} is admitted on the same day. ${a}, ${b} and ${d} will share profits ${ratioText(now)}. The goodwill of the firm is worth ${rupees(value)}. With what amount is ${a} ${net > 0 ? 'credited' : 'debited'} for goodwill?`,
      conventions: [NO_BOOKS, 'The two changes are dealt with together.'],
      hints: ['Compare the old and the new share of this partner only.'],
      working: [
        { title: 'Old share', text: `${rupees(value)} × ${at(old, 0)}/${so} = ${rupees(oldShare)}` },
        { title: 'New share', text: `${rupees(value)} × ${at(now, 0)}/${sn} = ${rupees(newShare)}` },
        { title: 'Difference', text: `${rupees(Math.max(oldShare, newShare))} − ${rupees(Math.min(oldShare, newShare))} = ${rupees(Math.abs(net))}` },
      ],
      explanation: `The share of ${a} becomes ${net > 0 ? 'smaller' : 'larger'}, so ${a} is ${net > 0 ? 'credited' : 'debited'} with ${rupees(Math.abs(net))}.`,
      answer: Math.abs(net),
      errors: [
        err((left * at(old, 0)) / (at(old, 0) + at(old, 1)), `Divided the share of ${c} in the old ratio.`, `${d} takes a part of it, and the ratio of the others may change too.`, true),
        err(newShare, 'Gave the share in the goodwill after the change.', 'Only the difference between the old and the new share is adjusted.'),
        err(oldShare, 'Gave the share in the goodwill before the change.', 'Only the difference between the old and the new share is adjusted.'),
        err(Math.abs(at(move, 1)), `Gave the amount of ${b}.`, `The question asks about ${a}.`),
        err(Math.abs(at(move, 3)) / 2, `Divided the payment of ${d} equally between two partners.`, 'Compare the old and the new share of each partner.'),
      ],
    };
  },
  check: (q) => {
    const [o = [], w = []] = ratiosIn(q);
    return Math.abs(((amounts(q)[0] ?? NaN) * (at(o, 0) * sum(w) - at(w, 0) * sum(o))) / (sum(o) * sum(w)));
  },
});

export const figureTemplates: Template[] = [
  newRatio, gaining, taken, goodwillShare, debited, settled, oldGoodwill, gains, amountDue, firstPayment, laterPayment, fixedPayment, sixPercent, choice, compare, capitals, payOff, swap,
].map((t) => twoMarks(t));
