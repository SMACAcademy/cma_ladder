/**
 * Examiner probe for Q28. Every answer is recomputed from the printed question alone, with plain
 * arithmetic written here, for seeds 1000 to 1300 of every template. Every wrong option is matched to
 * its named mistake and recomputed from the same printed figures, so a wrong option that is not the
 * exact result of its slip fails.
 */
import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { buildQuestion } from '@/generators/api';
import { visibleStrings } from '@/generators/harness';
import { templates } from '@/generators/Q/Q28';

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
  const id = `Q28.${name}`;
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

/** The signed figure right after `label` in a text. */
const get = (text: string, label: string) => {
  const i = text.indexOf(label);
  return i === -1 ? NaN : num(text.slice(i + label.length));
};
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const quartiles = (list: number[]) => {
  const k = (list.length + 1) / 4;
  return [list[k - 1] ?? NaN, list[2 * k - 1] ?? NaN, list[3 * k - 1] ?? NaN] as const;
};
const POS = 'Positively skewed, with the longer tail on the right';
const NEG = 'Negatively skewed, with the longer tail on the left';
const SYM = 'Symmetrical, with two tails of the same length';
const shape = (lean: number): Worked => {
  const answer = lean > 0 ? POS : lean < 0 ? NEG : SYM;
  return {
    answer,
    slips: [
      [/where most values lie/, lean > 0 ? NEG : POS],
      [/to be balanced/, SYM],
      [/leaning to the right/, POS],
      [/leaning to the left/, NEG],
      [/Joined the word positive/, 'Positively skewed, with the longer tail on the left'],
      [/Joined the word negative/, 'Negatively skewed, with the longer tail on the right'],
    ],
  };
};

/** Bowley's coefficient and its slips from the three quartile figures. */
const bowleyWork = (a: number, m: number, b: number): Worked => {
  const [up, down] = [b - m, m - a];
  const sk = (up - down) / (up + down);
  return {
    answer: sk,
    slips: [
      [/divided by the quartile deviation\.$/, -2 * sk],
      [/^Took the quartiles away/, -sk],
      [/^Divided by the quartile deviation/, 2 * sk],
      [/sum of the quartiles/, (up - down) / (a + b)],
      [/Used only the distance/, up / (up + down)],
    ],
  };
};

/** Karl Pearson's coefficient and its slips from the gap (mean − mode or mean − median) and the SD. */
const pearsonWork = (gap: number, sd: number, times: 1 | 3): Worked => {
  const sk = (times * gap) / sd;
  return {
    answer: sk,
    slips: [
      [/from the mode and multiplied by 3/, (-3 * gap) / sd],
      [/from the mode and divided by the variance/, -gap / sd ** 2],
      [/from the median and left out the 3/, -gap / sd],
      [/^Took the mean away from the (mode|median)\.$/, -sk],
      [/^Multiplied by 3/, (3 * gap) / sd],
      [/^Multiplied by 2/, (2 * gap) / sd],
      [/^Worked out the mode/, (3 * 3 * gap) / sd],
      [/^Divided by 3 as well/, gap / sd / 3],
      [/^Left out the 3/, gap / sd],
      [/^Divided by the variance/, (times * gap) / sd ** 2],
    ],
  };
};

describe('Q28 probe', () => {
  it('shapes read from words, averages and quartiles', () => {
    const LOW = /missed the classes|retire at|weak ones fail|nearly empty|stay very short/;
    const EVEN = /fall evenly|equally rare|either side of it/;
    probe('shape-from-description', (_q, t) => shape(EVEN.test(t) ? 0 : LOW.test(t) ? -1 : 1));
    probe('shape-from-averages', (_q, t) => {
      const [mean, median, mode] = [get(t, 'mean is '), get(t, 'median is '), get(t, 'mode is ')];
      expect(Math.sign(mean - median)).toBe(Math.sign(median - mode));
      return shape(mean - mode);
    });
    probe('shape-from-quartiles', (_q, t) => shape(get(t, 'upper quartile is ') + get(t, 'lower quartile is ') - 2 * get(t, 'median is ')));
    probe('averages-that-fit', (q, t) => {
      const median = get(t, 'median is ');
      const k = /positively/.test(t) ? 1 : -1;
      // Classify each printed pair by the side of the median on which its two averages lie.
      const sides = q.options.map((o) => {
        const m = /^Mean (.*), mode (.*)$/.exec(o.text);
        return { text: o.text, mean: Math.sign(num(m?.[1]) - median) * k, mode: Math.sign(num(m?.[2]) - median) * k };
      });
      const find = (mean: number, mode: number) => sides.filter((s) => s.mean === mean && s.mode === mode).map((s) => s.text).join('|');
      return { answer: find(1, -1), slips: [[/^Reversed/, find(-1, 1)], [k > 0 ? /both averages above/ : /both averages below/, find(1, 1)], [k > 0 ? /both averages below/ : /both averages above/, find(-1, -1)]] };
    });
    probe('most-skewed-group', (q) => {
      const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ name: r[0] ?? '', mean: Number(r[1]), gap: Number(r[1]) - Number(r[2]), sd: Number(r[3]) }));
      // Three times the gap stays within three standard deviations, as it must for real figures.
      for (const r of rows) expect(Math.abs(r.gap)).toBeLessThanOrEqual(r.sd);
      const top = (f: (r: (typeof rows)[number]) => number) => [...rows].sort((a, b) => f(b) - f(a))[0]?.name ?? '';
      return { answer: top((r) => Math.abs(r.gap) / r.sd), slips: [[/largest gap/, top((r) => Math.abs(r.gap))], [/with its sign/, top((r) => r.gap / r.sd)], [/largest mean/, top((r) => r.mean)], [/largest standard deviation/, top((r) => r.sd)]] };
    });
  }, 30_000);

  it('true-statement: the answer is true and every other option false', () => {
    const TRUE = [/still differ in skewness/, /has no unit/, /Bowley’s coefficient of skewness always lies between −1 and \+1/, /can be found for a distribution with open-ended/, /can use the median in place of the mode/, /negative coefficient of skewness shows a longer tail on the side of the low/, /median is midway/, /Mean minus mode is an absolute/, /The mean is pulled further/, /−0\.6 shows more/];
    probe('true-statement', (q) => {
      const isTrue = q.options.filter((o) => TRUE.some((re) => re.test(o.text)));
      expect(isTrue).toHaveLength(1);
      return { answer: isTrue[0]?.text ?? '', slips: q.errors.map((e) => [new RegExp(`^${e.mistake.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`), optionText(q, e.value)]) };
    });
  }, 30_000);

  it('Karl Pearson’s coefficient', () => {
    probe('pearson-from-mode', (_q, t) => pearsonWork(get(t, 'mean is ') - get(t, 'mode is '), get(t, 'standard deviation is '), 1));
    probe('pearson-from-median', (_q, t) => pearsonWork(get(t, 'mean is ') - get(t, 'median is '), get(t, 'standard deviation is '), 3));
    probe('pearson-from-variance', (_q, t) => pearsonWork(get(t, 'mean is ') - get(t, 'mode is '), Math.sqrt(get(t, 'variance is ')), 1));
    for (const [id, word, times] of [['pearson-from-sums', 'mode is ', 1], ['pearson-median-from-sums', 'median is ', 3]] as const) {
      probe(id, (_q, t) => {
        const n = get(t, 'group of ');
        const mean = get(t, 'Σx = ') / n;
        return pearsonWork(mean - get(t, word), Math.sqrt(get(t, 'Σx² = ') / n - mean ** 2), times);
      });
    }
    probe('pearson-from-raw-figures', (_q, t) => {
      const xs = (/are ([\d, ]+)\./.exec(t)?.[1] ?? '').split(', ').map(Number).sort((a, b) => a - b);
      const mean = sum(xs) / 6;
      const ss = sum(xs.map((x) => (x - mean) ** 2));
      const twice = xs.filter((x, i) => xs[i + 1] === x);
      expect(twice).toHaveLength(1);
      const gap = mean - (twice[0] ?? NaN);
      const w = pearsonWork(gap, Math.sqrt(ss / 6), 1);
      return { answer: w.answer, slips: [[/by 5 instead of 6/, gap / Math.sqrt(ss / 5)], [/median form/, (3 * (mean - ((xs[2] ?? NaN) + (xs[3] ?? NaN)) / 2)) / Math.sqrt(ss / 6)], ...w.slips] };
    });
  }, 30_000);

  it('Bowley’s coefficient', () => {
    probe('bowley-from-quartiles', (_q, t) => bowleyWork(get(t, 'lower quartile is '), get(t, 'median is '), get(t, 'upper quartile is ')));
    probe('bowley-from-a-list', (_q, t) => {
      const xs = (/are ([\d, ]+)\./.exec(t)?.[1] ?? '').split(', ').map(Number);
      const [a, m, b] = quartiles(xs);
      const w = bowleyWork(...quartiles([...xs].sort((p, q) => p - q)));
      return { answer: w.answer, slips: [[/without arranging/, (a + b - 2 * m) / (b - a)], ...w.slips] };
    });
    probe('bowley-from-quartile-deviation', (_q, t) => {
      const [total, qd, m] = [get(t, 'add up to '), get(t, 'quartile deviation is '), get(t, 'median is ')];
      const w = bowleyWork(total / 2 - qd, m, total / 2 + qd);
      return { answer: w.answer, slips: [[/Doubled/, (w.answer as number) / 2], ...w.slips] };
    });
    probe('bowley-from-frequency-table', (q) => {
      const tb = q.prompt.tables?.[0];
      const xs = (tb?.head ?? []).slice(1).map(Number);
      const fs = (tb?.rows[0] ?? []).slice(1).map(Number);
      expect(num(q.prompt.text)).toBe(sum(fs));
      const [a, m, b] = quartiles(xs.flatMap((x, i) => Array<number>(fs[i] ?? 0).fill(x)));
      const w = bowleyWork(a, m, b);
      return { answer: w.answer, slips: [[/highest frequency/, (a + b - 2 * (xs[fs.indexOf(Math.max(...fs))] ?? NaN)) / (b - a)], ...w.slips] };
    });
  }, 30_000);

  it('working back from a coefficient', () => {
    probe('average-from-coefficient', (_q, t) => {
      const [mean, sd, k] = [get(t, 'mean is '), get(t, 'standard deviation is '), get(t, 'skewness is ')];
      const by = /What is the median/.test(t) ? 3 : 1;
      const g = k * sd;
      return {
        answer: mean - g / by,
        slips: [[/^Placed/, mean + g / by], [/divide by 3 and placed/, mean + g], [/^Did not divide by 3\.$/, mean - g], [/^Divided by 3 and placed/, mean + g / 3], [/^Divided by 3\.$/, mean - g / 3], [/added it to the mean/, mean + 3 * g], [/^Multiplied the difference by 3\.$/, mean - 3 * g]],
      };
    });
    probe('sd-from-coefficient', (_q, t) => {
      const median = t.includes('median is ');
      const gap = get(t, 'mean is ') - get(t, median ? 'median is ' : 'mode is ');
      const k = get(t, 'skewness is ');
      const sd = ((median ? 3 : 1) * gap) / k;
      return { answer: sd, slips: [[/^Left out the 3/, gap / k], [/^Multiplied the difference by 3/, (3 * gap) / k], [/twice/, (9 * gap) / k], [/^Squared/, sd * sd], [/^Stopped at the numerator/, Math.abs((median ? 3 : 1) * gap)], [/^Multiplied the numerator/, Math.abs((median ? 3 : 1) * gap * k)], [/^Divided the difference by 3/, gap / k / 3]] };
    });
    probe('median-from-bowley', (_q, t) => {
      const [a, b, k] = [get(t, 'Q₁ = '), get(t, 'Q₃ = '), get(t, 'skewness is ')];
      const [mid, p] = [(a + b) / 2, k * (b - a)];
      return { answer: mid - p / 2, slips: [[/^Added the product/, mid + p / 2], [/^Took the midpoint/, mid], [/^Took the whole/, mid - p], [/^Added the whole/, mid + p]] };
    });
    probe('quartile-from-bowley', (_q, t) => {
      const upper = /Find the upper/.test(t);
      const k = get(t, ' is ');
      const m = get(t, 'The median is ');
      const known = Math.abs(get(t, upper ? 'lower quartile is ' : 'upper quartile is ') - m);
      const d = upper ? 1 : -1;
      const ratio = ((1 + k) / (1 - k)) ** d;
      return { answer: m + d * known * ratio, slips: [[/equally far/, m + d * known], [/upside down/, m + (d * known) / ratio], [/coefficient itself/, m + d * known * (1 + d * k)], [/wrong side/, m - d * known * ratio]] };
    });
    probe('average-from-cv', (_q, t) => {
      const [mean, cv, k] = [get(t, 'mean is '), get(t, 'variation is '), get(t, 'skewness is ')];
      const by = /Find the median/.test(t) ? 3 : 1;
      const g = (k * cv * mean) / 100;
      return {
        answer: mean - g / by,
        slips: [[/^Placed/, mean + g / by], [/as the standard deviation/, mean - (k * cv) / by], [/divide by 3 and placed/, mean + g], [/^Did not divide by 3\.$/, mean - g], [/^Divided by 3 and placed/, mean + g / 3], [/^Multiplied/, mean - 3 * g]],
      };
    });
    probe('mean-from-cv', (_q, t) => {
      const [mode, cv, k] = [get(t, 'mode is '), get(t, 'variation is '), get(t, 'skewness is ')];
      const share = (k * cv) / 100;
      return {
        answer: mode / (1 - share),
        slips: [[/^Moved/, mode - mode * share], [/moved in the wrong/, mode - k * cv], [/^Used the coefficient of variation/, mode + k * cv], [/form with the 3/, mode / (1 - share / 3)], [/^Multiplied/, mode / (1 - 3 * share)]],
      };
    });
  }, 30_000);

  it('the most skewed group leans to the right about as often as to the left', () => {
    const t = templates.find((x) => x.id === 'Q28.most-skewed-group');
    if (!t) throw new Error('template missing');
    const right = SEEDS.filter((s) => {
      const q = buildQuestion(t, s).question as McqQuestion;
      const row = q.prompt.tables?.[0]?.rows.find((r) => r[0] === answerText(q));
      return Number(row?.[1]) > Number(row?.[2]);
    }).length;
    expect(right / SEEDS.length).toBeGreaterThan(0.35);
    expect(right / SEEDS.length).toBeLessThan(0.65);
  });

  it('every template was probed', () => {
    expect([...probed].sort()).toEqual(templates.map((t) => t.id).sort());
  });
});
