/**
 * Examiner probe for Q27. Every answer is recomputed from the printed question alone, with plain
 * arithmetic written here, for seeds 1000 to 1300 of every template. Every wrong option is matched to
 * its named mistake and recomputed from the same printed figures, so a wrong option that is not the
 * exact result of its slip fails.
 */
import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { buildQuestion } from '@/generators/api';
import { visibleStrings } from '@/generators/harness';
import { templates } from '@/generators/Q/Q27';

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
  const id = `Q27.${name}`;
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

const every = (text: string, re: RegExp) => [...text.matchAll(re)].map((m) => Number(m[1]));
const read = (text: string) => {
  const list = (re: RegExp) => {
    const xs = every(text, re);
    return [xs[0] ?? NaN, xs[1] ?? NaN] as const;
  };
  return {
    v: list(/([\d.]+) km\/h/g),
    km: list(/([\d.]+) km(?!\/)/g),
    m: list(/(\d+) m(?![\w/])/g),
    s: list(/(\d+) seconds/g),
    min: list(/(\d+) minutes/g),
    h: list(/([\d.]+) hours?/g),
  };
};
/** Seconds to cover `metres` at a speed in km/h. */
const secs = (metres: number, kmh: number) => (metres / 1000 / kmh) * 3600;
const hhmm = (mins: number) => `${Math.floor(mins / 60)} h ${Math.round(mins % 60)} min`;
const toMin = (s: string) => {
  const m = /(\d+):(\d+) (am|pm)/.exec(s);
  return ((Number(m?.[1]) % 12) + (m?.[3] === 'pm' ? 12 : 0)) * 60 + Number(m?.[2]);
};
const clockText = (mins: number) => {
  const h = Math.floor(mins / 60);
  return `${((h + 11) % 12) + 1}:${String(mins % 60).padStart(2, '0')} ${h >= 12 ? 'pm' : 'am'}`;
};

describe('Q27 probe', () => {
  it('speed, distance, time and average speed', () => {
    probe('convert-speed', (_q, t) => {
      const n = num(t);
      return /in km\/h/.test(t)
        ? { answer: n * 3.6, slips: [[/by 5\/18 instead/, n / 3.6], [/6,000 seconds/, n * 6], [/by 3 instead/, n * 3]] }
        : { answer: n / 3.6, slips: [[/by 18\/5 instead/, n * 3.6], [/6,000 seconds/, n / 6], [/by 3 instead/, n / 3]] };
    });
    probe('distance-hours-minutes', (_q, t) => {
      const v = read(t).v[0];
      const [, h, m] = (/(\d+) h (\d+) min/.exec(t) ?? []).map(Number) as [number, number, number];
      return { answer: (v * (60 * h + m)) / 60, slips: [[/^Wrote/, v * Number(`${h}.${m}`)], [/Left the minutes/, v * h], [/full hour/, v * h + v], [/as kilometres/, v * h + m]] };
    });
    probe('time-in-hours-minutes', (_q, t) => {
      const mins = (read(t).km[0] / read(t).v[0]) * 60;
      const h = Math.floor(mins / 60 + 1e-9);
      const part = Math.round(mins - 60 * h);
      return { answer: hhmm(60 * h + part), slips: [[/^Read/, hhmm(60 * h + Math.round((part * 100) / 60))], [/next full hour/, hhmm(60 * h + 60 - part)], [/Dropped/, `${h} h 0 min`]] };
    });
    probe('average-speed-two-legs', (_q, t) => {
      const { km, h } = read(t);
      return {
        answer: (km[0] + km[1]) / (h[0] + h[1]),
        slips: [[/simple mean/, (km[0] / h[0] + km[1] / h[1]) / 2], [/first part only/, km[0] / h[0]], [/second part only/, km[1] / h[1]], [/longer time/, (km[0] + km[1]) / Math.max(...h)]],
      };
    });
    probe('average-speed-there-and-back', (_q, t) => {
      const [u, v] = read(t).v;
      const mean = 2 / (1 / u + 1 / v);
      const [slow, fast] = [Math.min(u, v), Math.max(u, v)];
      // Equal times, not equal distances: the simple mean is the answer.
      if (/travelling time|equal time/.test(t)) return { answer: (u + v) / 2, slips: [[/^Used 2uv/, mean], [/geometric/, Math.sqrt(u * v)], [/higher speed twice/, (slow + 2 * fast) / 3], [/lower speed twice/, (2 * slow + fast) / 3]] };
      return { answer: mean, slips: [[/simple mean/, (u + v) / 2], [/Left out the 2/, mean / 2], [/geometric/, Math.sqrt(u * v)], [/twice the weight/, (u + v + Math.max(u, v)) / 3]] };
    });
    probe('speed-needed-for-the-rest', (_q, t) => {
      const { v, km } = read(t);
      const [D, d] = [Math.max(...km), Math.min(...km)];
      const left = D / v[0] - d / v[1];
      expect(d / v[1]).toBeCloseTo(Math.round(d / v[1]), 9);
      return { answer: (D - d) / left, slips: [[/simple mean/, 2 * v[0] - v[1]], [/Kept to/, v[0]], [/whole time allowed/, (D - d) / (D / v[0])], [/whole distance by the time left/, D / left]] };
    });
  }, 30_000);

  it('one distance at two speeds', () => {
    probe('time-from-speed-ratio', (_q, t) => {
      const [, a, b] = (/ratio (\d+):(\d+)/.exec(t) ?? []).map(Number) as [number, number, number];
      const x = read(t).min[0];
      return { answer: (x * a) / b, slips: [[/same ratio/, (x * b) / a], [/other part/, (x * b) / (a + b)], [/^Shared/, (x * a) / (a + b)], [/same fraction/, x - (x * (b - a)) / a]] };
    });
    probe('percent-change-in-time', (_q, t) => {
      const p = num(t);
      const up = /faster/.test(t);
      const speed = up ? 100 + p : 100 - p;
      const now = 10000 / speed;
      return { answer: Math.abs(now - 100), slips: [[/same percentage/, p], [/in place of/, (100 * p) / (200 - speed)], [/equally/, p / 2], [/new time as/, now]] };
    });
    probe('usual-time-from-delay', (_q, t) => {
      const [, p, q] = (/at (\d+)\/(\d+) of/.exec(t) ?? []).map(Number) as [number, number, number];
      const g = read(t).min[0];
      const usual = g / Math.abs(q / p - 1);
      const now = (usual * q) / p;
      return {
        answer: usual,
        slips: [[/^Gave the time taken/, now], [/without dividing/, g * p], [/and scaled it/, (g * q) / p], [/^Shared/, (g * p) / (p + q)], [/minutes saved/, usual + g], [/delay once more/, now + g]],
      };
    });
    probe('late-and-early-distance', (_q, t) => {
      const { v: [u, v], min: [a, b] } = read(t);
      const d = (gap: number) => gap / 60 / (1 / u - 1 / v);
      return {
        answer: d(a + b),
        slips: [[/Took the early/, d(a - b)], [/late minutes only/, d(a)], [/sum of the speeds/, ((a + b) / 60) * ((u * v) / (u + v))], [/faster speed/, (d(a + b) / u) * v], [/twice/, d(a + 2 * b)], [/mean speed/, ((u + v) / 2) * ((a + b) / 60)]],
      };
    });
  }, 30_000);

  it('relative speed', () => {
    probe('distance-apart', (_q, t) => {
      const { v: [u, v], h: [h] } = read(t);
      const sum = (u + v) * h;
      const diff = (u - v) * h;
      const apart = /opposite/.test(t);
      return { answer: apart ? sum : diff, slips: [[/Added the speeds/, sum], [/Took one speed/, diff], [/by the (cyclist|bus|car) alone/, u * h], [/by the (jogger|lorry|scooter) alone/, v * h], [/after one hour/, apart ? u + v : u - v], [/mean of the two/, sum / 2]] };
    });
    probe('meeting-point', (_q, t) => {
      const { v: [u, v], km: [D] } = read(t);
      const x = (D * u) / (u + v);
      return { answer: x, slips: [[/halfway/, D / 2], [/second town/, D - x], [/ratio of the two speeds/, (D * Math.min(u, v)) / Math.max(u, v)], [/one hour/, u]] };
    });
    probe('catching-up', (_q, t) => {
      const { v: [u, v], min: [head] } = read(t);
      const lead = (u * head) / 60;
      const x = (lead / (v - u)) * 60;
      return { answer: x, slips: [[/had stopped/, (lead / v) * 60], [/sum of the speeds/, (lead / (u + v)) * 60], [/set out\.$/, x + head], [/same \d+ minutes as the head start/, head]] };
    });
    probe('meeting-clock-time', (_q, t) => {
      const { v: [u, v], km: [D] } = read(t);
      const [a = NaN, b = NaN] = (t.match(/\d+:\d+ [ap]m/g) ?? []).map(toMin);
      const left = D - (u * (b - a)) / 60;
      const run = (left / (u + v)) * 60;
      const both = (D / (u + v)) * 60;
      const at = (n: number) => clockText(Math.round(n));
      return { answer: at(b + run), slips: [[/^Let both start only/, at(b + both)], [/^Let both start at/, at(a + both)], [/^Counted/, at(a + run)], [/twice the speed/, at(b + (left / (2 * v)) * 60)]] };
    });
  }, 30_000);

  it('trains', () => {
    const wrongHour = (metres: number, kmh: number) => metres / ((kmh * 1000) / 6000);
    probe('train-passes-a-pole', (_q, t) => {
      const { m: [L], v: [V] } = read(t);
      return { answer: secs(L, V), slips: [[/without changing/, L / V], [/6,000/, wrongHour(L, V)], [/by 3 instead/, L / (V / 3)], [/twice its length/, 2 * secs(L, V)]] };
    });
    probe('train-crosses-a-platform', (_q, t) => {
      const { m: [L, P], v: [V] } = read(t);
      return { answer: secs(L + P, V), slips: [[/length of the (platform|bridge|tunnel) alone/, secs(P, V)], [/length of the train alone/, secs(L, V)], [/without changing/, (L + P) / V], [/6,000/, wrongHour(L + P, V)], [/one length away/, secs(Math.abs(L - P), V)]] };
    });
    probe('train-passes-a-walker', (_q, t) => {
      const { m: [L], v: [V, w] } = read(t);
      const rel = /same direction/.test(t) ? V - w : V + w;
      return { answer: secs(L, rel), slips: [[/^Added/, secs(L, V + w)], [/^Subtracted/, secs(L, V - w)], [/train alone/, secs(L, V)], [/without changing/, L / rel], [/6,000/, wrongHour(L, rel)]] };
    });
    probe('train-length-from-two-times', (_q, t) => {
      const { s: [a, b], m: [P] } = read(t);
      const L = (P / (b - a)) * a;
      return { answer: L, slips: [[/alone to be covered/, (P / b) * a], [/together/, L + P], [/upside down/, (P * (b - a)) / a], [/as a share/, (P * (b - a)) / b]] };
    });
    probe('two-trains-crossing', (_q, t) => {
      const { m: [L, M], v: [U, V] } = read(t);
      const rel = /same way/.test(t) ? U - V : U + V;
      return { answer: secs(L + M, rel), slips: [[/^Added/, secs(L + M, U + V)], [/^Subtracted/, secs(L + M, U - V)], [/first train only/, secs(L, rel)], [/second train only/, secs(M, rel)], [/without changing/, (L + M) / rel], [/first train alone/, secs(L + M, U)]] };
    });
  }, 30_000);

  it('boats and streams', () => {
    probe('boat-distance', (_q, t) => {
      const { v: [b, s], h: [h] } = read(t);
      const sign = /downstream/.test(t) ? 1 : -1;
      return { answer: (b + sign * s) * h, slips: [[/stream’s speed away/, (b - s) * h], [/^Added/, (b + s) * h], [/Left out/, b * h], [/twice/, (b + 2 * sign * s) * h], [/mean/, ((b + s) / 2) * h]] };
    });
    probe('still-water-and-stream-speed', (_q, t) => {
      const { km: [D], h: [t1, t2] } = read(t);
      const [d, u] = [D / t1, D / t2];
      const stream = /speed of the stream\?/.test(t);
      return {
        answer: stream ? (d - u) / 2 : (d + u) / 2,
        slips: [[/not halve the difference/, d - u], [/speed in still water/, (d + u) / 2], [/upstream speed/, u], [/Halved the difference twice/, (d - u) / 4], [/whole time/, (2 * D) / (t1 + t2)], [/downstream speed/, d], [/not halve the sum/, d + u]],
      };
    });
    probe('boat-round-trip', (_q, t) => {
      const { v: [b, s], km: [D] } = read(t);
      return { answer: D / (b + s) + D / (b - s), slips: [[/cancel/, (2 * D) / b], [/downstream speed both/, (2 * D) / (b + s)], [/upstream speed both/, (2 * D) / (b - s)], [/way back only/, D / (b - s)]] };
    });
    probe('still-water-from-equal-distances', (_q, t) => {
      const s = read(t).v[0];
      const [a = NaN, b = NaN] = every(t, /(\d+) hours/g);
      // b t1 + s t1 = b t2 − s t2.
      const x = (s * a + s * b) / (b - a);
      return { answer: x, slips: [[/downstream speed/, x + s], [/upstream speed/, x - s], [/Left out the part/, (s * b) / (b - a)], [/not divide/, s * a + s * b]] };
    });
  }, 30_000);

  it('equal times and equal distances both come up', () => {
    const t = templates.find((x) => x.id === 'Q27.average-speed-there-and-back');
    if (!t) throw new Error('template missing');
    const timed = SEEDS.filter((s) => /travelling time|equal time/.test(buildQuestion(t, s).question.prompt.text)).length;
    expect(timed).toBeGreaterThan(50);
    expect(timed).toBeLessThan(200);
  });

  it('every template was probed', () => {
    expect([...probed].sort()).toEqual(templates.map((t) => t.id).sort());
  });
});
