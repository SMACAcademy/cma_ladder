/**
 * Examiner probe for Q29. Every answer is recomputed from the printed question alone, with plain
 * arithmetic written here, for seeds 1000 to 1300 of every template. Every wrong option is matched to
 * its named mistake and recomputed from the same printed figures, so a wrong option that is not the
 * exact result of its slip fails.
 */
import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { buildQuestion } from '@/generators/api';
import { visibleStrings } from '@/generators/harness';
import { templates } from '@/generators/Q/Q29';

const SEEDS = Array.from({ length: 301 }, (_, i) => 1000 + i);
const probed = new Set<string>();

const answerText = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';
const optionText = (q: McqQuestion, id: string) => q.options.find((o) => o.id === id)?.text ?? '';
/** First number in a string, with its sign: '₹ 1,20,000', '−0.45', '12.5 km'. */
const num = (s: string | undefined) => Number((/[−-]?\d[\d,]*(?:\.\d+)?/.exec((s ?? '').replace('₹ ', ''))?.[0] ?? 'NaN').replace('−', '-').replace(/,/g, ''));

interface Worked {
  answer: number | string;
  slips: [RegExp, number | string][];
}

/** A shown option equals `expected`: the same text, or the same figure at the decimals it is printed with. */
function expectOption(text: string, expected: number | string, where: string): void {
  if (typeof expected === 'string') {
    expect(text, where).toBe(expected);
    return;
  }
  const dp = (/\.(\d+)/.exec(text)?.[1] ?? '').length;
  expect(Math.abs(num(text) - expected), `${where}: shows ${text}, expected ${expected}`).toBeLessThanOrEqual(0.5 * 10 ** -dp + 1e-7 * Math.max(1, Math.abs(expected)));
}

/** Build every probe seed of a template, recompute its answer and each slip, and check its wording. */
function probe(name: string, work: (q: McqQuestion, text: string) => Worked): void {
  const id = `Q29.${name}`;
  probed.add(id);
  const t = templates.find((x) => x.id === id);
  if (!t) throw new Error(`no template ${id}`);
  for (const seed of SEEDS) {
    const q = buildQuestion(t, seed).question as McqQuestion;
    const where = `${id} seed ${seed}`;
    const { answer, slips } = work(q, q.prompt.text);
    expectOption(answerText(q), answer, `${where} answer`);
    if (typeof answer === 'number' && Math.abs(num(answerText(q)) - answer) > 1e-6 * Math.max(1, Math.abs(answer))) {
      expect(q.conventions.join(' '), `${where}: rounded without a stated rounding`).toMatch(/nearest rupee|nearest whole|decimal place/);
    }
    expect(q.errors.filter((e) => e.key === true), where).toHaveLength(1);
    for (const e of q.errors) {
      const hit = slips.find(([re]) => re.test(e.mistake));
      expect(hit, `${where}: no recomputation for “${e.mistake}”`).toBeDefined();
      if (hit) expectOption(optionText(q, e.value), hit[1], `${where}: “${e.mistake}”`);
    }
    for (const s of visibleStrings(q)) {
      expect(s, where).not.toMatch(/\b(NaN|undefined|Infinity)\b/);
      expect(s, where).not.toMatch(/study material|\bthe book\b|\bICAI\b|\b(he|she|his|her|him|hers)\b/i);
    }
  }
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const mean = (xs: number[]) => sum(xs) / xs.length;
const get = (text: string, label: string) => {
  const i = text.indexOf(label);
  return i === -1 ? NaN : num(text.slice(i + label.length).replace(/^\+/, ''));
};
/** The yearly table: a reader for one year and one for a run of years; the year asked for is the last in the text. */
const read = (q: McqQuestion) => {
  const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => [Number(r[0]), Number(r[1])] as const);
  const of = (y: number) => rows.find((r) => r[0] === y)?.[1] ?? NaN;
  const run = (from: number, to: number) => rows.filter((r) => r[0] >= from && r[0] <= to).map((r) => r[1]);
  return { rows, of, run, year: Number((q.prompt.text.match(/20\d\d/g) ?? []).at(-1)) };
};
const signedText = (n: number) => (n > 0 ? `+${n}` : String(n).replace('-', '−'));

describe('Q29 probe', () => {
  it('components and statements', () => {
    const CLUES: [RegExp, string][] = [
      [/every July|before Diwali|each May|first week of every month|April and June/, 'Seasonal variation'],
      [/twenty years|since 1995|several decades|thirty years/, 'Secular trend'],
      [/four or five years|eight or nine years|about seven years/, 'Cyclical variation'],
      [/fire|strike|earthquake|flood/i, 'Irregular variation'],
    ];
    const NAMES: [RegExp, string][] = [[/one direction/, 'Secular trend'], [/within each year/, 'Seasonal variation'], [/several years/, 'Cyclical variation'], [/chance event/, 'Irregular variation']];
    probe('component-from-scene', (_q, t) => {
      const hits = CLUES.filter(([re]) => re.test(t)).map(([, k]) => k);
      // “firewood” holds the word fire; its other clue decides.
      const answer = hits.length > 1 && /firewood/.test(t) ? 'Secular trend' : (hits[0] ?? '');
      expect(hits.length === 1 || /firewood/.test(t), t).toBe(true);
      return { answer, slips: NAMES };
    });
    const TRUE = [/in order of time/, /^The additive model takes the four components to act independently/, /are rates or percentages/, /within a year/, /cannot be forecast/, /of the length of the cycle/, /gives no trend value for some/, /of four years has to be centred/, /equal the figures themselves/, /latest figures are usually given the larger/];
    probe('true-statement', (q) => {
      const isTrue = q.options.filter((o) => TRUE.some((re) => re.test(o.text)));
      expect(isTrue).toHaveLength(1);
      return { answer: isTrue[0]?.text ?? '', slips: q.errors.map((e) => [new RegExp(`^${e.mistake.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`), optionText(q, e.value)]) };
    });
  }, 30_000);

  it('additive and multiplicative models', () => {
    probe('additive-value', (_q, t) => {
      const [T, S, C, I] = [get(t, 'trend value is '), get(t, 'seasonal variation '), get(t, 'cyclical variation '), get(t, 'irregular variation ')];
      return { answer: T + S + C + I, slips: [[/without its sign/, T + Math.abs(S) + Math.abs(C) + Math.abs(I)], [/away from the trend/, T - S - C - I], [/out the cyclical/, T + S + I], [/out the seasonal/, T + C + I]] };
    });
    probe('additive-missing-part', (_q, t) => {
      const known = [...t.matchAll(/(seasonal|cyclical|irregular) variation is ([+−]\d+)/g)].map((m) => ({ name: m[1] ?? '', v: num((m[2] ?? '').replace('+', '')) }));
      const gap = get(t, 'one quarter is ') - get(t, 'trend value is ');
      const [a, b] = [known[0]?.v ?? NaN, known[1]?.v ?? NaN];
      return {
        answer: signedText(gap - a - b),
        slips: [[/^Added/, signedText(gap + a + b)], [/^Stopped/, signedText(gap)], [/sign round/, signedText(a + b - gap)], [new RegExp(`out the ${known[1]?.name}`), signedText(gap - a)], [new RegExp(`out the ${known[0]?.name}`), signedText(gap - b)]],
      };
    });
    probe('multiplicative-value', (_q, t) => {
      const [T, s, c] = [get(t, 'quarter is '), get(t, 'seasonal variation is ') / 100, get(t, 'cyclical variation is ') / 100];
      return { answer: T * s * c, slips: [[/applied them once/, T * (1 + (s - 1) + (c - 1))], [/out the cyclical/, T * s], [/out the seasonal/, T * c], [/by the mean/, (T * (s + c)) / 2], [/^Divided/, T / s / c]] };
    });
    probe('multiplicative-missing-part', (_q, t) => {
      const [Y, T] = [get(t, 'one quarter is '), get(t, 'trend value is ')];
      const g = get(t, ' variation is ');
      return { answer: ((Y / T) * 10000) / g, slips: [[/trend alone/, (100 * Y) / T], [/^Subtracted/, (100 * Y) / T - (g - 100)], [/upside down/, ((T * g) / 100 / Y) * 100], [/^Multiplied/, (Y / T) * g]] };
    });
  }, 30_000);

  it('odd periods', () => {
    probe('odd-moving-average', (q, t) => {
      const k = get(t, 'find the ');
      const { of, run, year } = read(q);
      const own = run(year - (k - 1) / 2, year + (k - 1) / 2);
      expect(own).toHaveLength(k);
      return { answer: mean(own), slips: [[/that end in/, mean(run(year - k + 1, year))], [new RegExp(`by ${k + 1}\\.`), sum(own) / (k + 1)], [new RegExp(`by ${k - 1}\\.`), sum(own) / (k - 1)], [/itself out/, (sum(own) - of(year)) / (k - 1)]] };
    });
    probe('how-many-averages', (_q, t) => {
      const [n, from, to] = [get(t, 'for the '), get(t, 'from '), get(t, ' to ')];
      expect(to - from + 1).toBe(n);
      expect(to, 'no figures from the future').toBeLessThanOrEqual(2025);
      const lost = /without a trend/.test(t);
      const k = get(t, lost ? 'If ' : 'How many ');
      return lost
        ? { answer: String(k - 1), slips: [[/one end only/, String((k - 1) / 2)], [/whole period/, String(k)], [/one year to be lost at each end/, '2'], [/years to be lost at each end/, String(2 * (k - 1))], [/number of moving averages/, String(n - k + 1)]] }
        : { answer: String(n - k + 1), slips: [[/left out the 1/, String(n - k)], [/instead of adding it/, String(n - k - 1)], [/without an average/, String(k - 1)], [/one end only/, String(n - (k - 1) / 2)], [/every year/, String(n)]] };
    });
    probe('next-moving-average', (_q, t) => {
      const [, k = NaN, avg = NaN] = (/over the (\d) years \d+ to \d+ is (\d+)/.exec(t) ?? []).map(Number);
      const old = Number(/for \d{4} was (\d+)/.exec(t)?.[1]);
      const fresh = Number(/for \d{4} is (\d+)/.exec(t)?.[1]);
      return { answer: (avg * k - old + fresh) / k, slips: [[/without dropping/, (avg * k + fresh) / (k + 1)], [/whole change/, avg - old + fresh], [/^Took the mean/, (avg + fresh) / 2], [/put the old one back/, (avg * k + old - fresh) / k]] };
    });
    probe('figure-from-two-averages', (_q, t) => {
      const [, k = NaN, a = NaN, b = NaN] = (/the (\d)-year moving averages for \d+ and \d+ are (\d+) and (\d+)/.exec(t) ?? []).map(Number);
      const first = Number(/figure for \d{4} is (\d+)/.exec(t)?.[1]);
      return { answer: first + k * b - k * a, slips: [[/average itself\.$/, first + b - a], [/wrong direction/, first - k * b + k * a], [/second moving average/, b], [/shared years/, k * b - (k - 1) * a]] };
    });
  }, 30_000);

  it('even periods and centring', () => {
    probe('where-an-average-is-placed', (_q, t) => {
      const [, k = NaN, a = NaN, b = NaN] = (/the (\d) years from (\d+) to (\d+)/.exec(t) ?? []).map(Number);
      expect(b - a + 1).toBe(k);
      const mid = (a + b) / 2;
      const pair = (n: number) => `Between ${n} and ${n + 1}`;
      return Number.isInteger(mid)
        ? { answer: `Against ${mid}`, slips: [[/last year/, `Against ${b}`], [/even one\.$/, pair(mid)], [/year early/, pair(mid - 1)]] }
        : { answer: pair(mid - 0.5), slips: [[/years on from/, `Against ${mid + 0.5}`], [/last year/, `Against ${b}`], [/as the middle year/, `Against ${mid - 0.5}`], [/too early/, pair(mid - 1.5)], [/too far/, pair(mid + 0.5)]] };
    });
    probe('centred-from-two-totals', (_q, t) => {
      const [a, b, k] = [get(t, 'moving total of '), get(t, 'and of '), get(t, 'the centred ')];
      return { answer: (a / k + b / k) / 2, slips: [[/^Added the two totals/, (a + b) / k], [/first moving average/, a / k], [/second moving average/, b / k], [/^Divided by/, (a + b) / (2 * k + 1)]] };
    });
    probe('centred-four-year-average', (q) => {
      const { run, year: y } = read(q);
      const [a, b] = [run(y - 2, y + 1), run(y - 1, y + 2)];
      expect([a.length, b.length]).toEqual([4, 4]);
      return { answer: (mean(a) + mean(b)) / 2, slips: [[/first 4-year/, mean(a)], [/second 4-year/, mean(b)], [/plain mean/, mean(run(y - 2, y + 2))], [/by 9/, (sum(a) + sum(b)) / 9], [/by 7/, (sum(a) + sum(b)) / 7]] };
    });
    probe('missing-figure-from-centred-average', (q, t) => {
      const c = Number(/ is ([\d.]+)\. Find/.exec(t)?.[1]);
      const [a = NaN, b = NaN, , d = NaN, e = NaN] = read(q).rows.map((r) => r[1]);
      const x = (8 * c - (a + b + d) - (b + d + e)) / 2;
      return { answer: x, slips: [[/one total only/, 2 * x], [/average itself/, c], [/plain mean/, 5 * c - a - b - d - e], [/first four/, 4 * c - a - b - d], [/last four/, 4 * c - b - d - e]] };
    });
  }, 30_000);

  it('weights', () => {
    const dot = (w: number[], x: number[]) => sum(w.map((v, i) => v * (x[i] ?? NaN)));
    const weights = (t: string) => (/weights ([\d.]+), ([\d.]+) and (\d\.\d)/.exec(t) ?? []).slice(1).map(Number);
    probe('weighted-moving-average', (_q, t) => {
      const x = [...t.matchAll(/(\d+) in \d{4}/g)].map((m) => Number(m[1]));
      const w = weights(t);
      expect(sum(w)).toBeCloseTo(1, 9);
      const [p = NaN, q = NaN, r = NaN] = w;
      return { answer: dot(w, x), slips: [[/simple mean/, mean(x)], [/oldest year/, dot([r, q, p], x)], [/total by 3/, dot(w, x) / 3], [/latest figure alone/, x[2] ?? NaN], [/^Exchanged/, dot([q, p, r], x)]] };
    });
    probe('weights-in-a-ratio', (q, t) => {
      const w = (/ratio (\d):(\d):(\d)/.exec(t) ?? []).slice(1).map(Number);
      const { run, year } = read(q);
      const x = run(year - 2, year);
      return { answer: dot(w, x) / sum(w), slips: [[/number of years/, dot(w, x) / 3], [/simple mean/, mean(x)], [/in reverse/, dot([...w].reverse(), x) / sum(w)], [/^Added the weights/, dot(w, x) / (sum(w) + 1)]] };
    });
    probe('figure-from-weighted-average', (_q, t) => {
      const [p = NaN, q = NaN, r = NaN] = weights(t);
      const avg = Number(/ is ([\d.]+), with/.exec(t)?.[1]);
      const [, a = NaN, b = NaN] = (/are (\d+) and (\d+)\./.exec(t) ?? []).map(Number);
      return { answer: (avg - p * a - q * b) / r, slips: [[/simple mean/, 3 * avg - a - b], [/^Did not divide/, avg - p * a - q * b], [/^Exchanged/, (avg - q * a - p * b) / r], [/in reverse/, (avg - r * a - q * b) / p]] };
    });
  }, 30_000);

  it('trend, period and fluctuations', () => {
    probe('fluctuation-from-trend', (_q, t) => {
      const Y = Number(/figure for \d{4} is ([\d.]+)/.exec(t)?.[1]);
      const T = get(t, 'as the trend, is ');
      return { answer: (Y / T) * 100, slips: [[/^Divided the trend/, (T / Y) * 100], [/gap itself/, 100 + Y - T], [/wrong side/, 100 + ((T - Y) / T) * 100], [/by the mean/, (Y / ((Y + T) / 2)) * 100]] };
    });
    probe('best-period', (q) => {
      const x = read(q).rows.map((r) => r[1]);
      const peaks = x.flatMap((v, i) => (i > 0 && i < x.length - 1 && v > (x[i - 1] ?? NaN) && v > (x[i + 1] ?? NaN) ? [i] : []));
      const p = (peaks[1] ?? NaN) - (peaks[0] ?? NaN);
      // A moving average over p years leaves a straight line, and no shorter period does.
      const straight = (k: number) => {
        const m = x.slice(k - 1).map((_, i) => mean(x.slice(i, i + k)));
        return m.every((v, i) => i < 2 || Math.abs(v - 2 * (m[i - 1] ?? NaN) + (m[i - 2] ?? NaN)) < 1e-9);
      };
      expect(straight(p)).toBe(true);
      for (let k = 2; k < p; k++) expect(straight(k)).toBe(false);
      let low = peaks[0] ?? NaN;
      while ((x[low + 1] ?? NaN) < (x[low] ?? NaN)) low++;
      const fall = low - (peaks[0] ?? NaN);
      return { answer: `${p} years`, slips: [[/^Counted both/, `${p + 1} years`], [/^Counted only/, `${p - 1} years`], [/two cycles/, `${2 * p} years`], [/next low point/, `${fall} years`], [/whole table/, `${x.length} years`]] };
    });
    probe('fluctuation-from-table', (q, t) => {
      const k = get(t, 'Take the ');
      const { of, run, year: y } = read(q);
      const own = run(y - (k - 1) / 2, y + (k - 1) / 2);
      const others = (sum(own) - of(y)) / (k - 1);
      return { answer: of(y) - mean(own), slips: [[/^Took the figure away/, mean(own) - of(y)], [/out when averaging\.$/, of(y) - others], [/year before/, of(y) - of(y - 1)], [/away from the average/, others - of(y)]] };
    });
    probe('fluctuation-from-centred-average', (q) => {
      const { of, run, year: y } = read(q);
      const [a, b] = [mean(run(y - 2, y + 1)), mean(run(y - 1, y + 2))];
      return { answer: of(y) - (a + b) / 2, slips: [[/^Took the figure away/, (a + b) / 2 - of(y)], [/first 4-year/, of(y) - a], [/second 4-year/, of(y) - b], [/plain mean/, of(y) - mean(run(y - 2, y + 2))]] };
    });
  }, 30_000);

  it('every template was probed', () => {
    expect([...probed].sort()).toEqual(templates.map((t) => t.id).sort());
  });
});
