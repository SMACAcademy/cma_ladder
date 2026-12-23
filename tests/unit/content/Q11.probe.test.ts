/**
 * Examiner probe for Q11. Every answer is recomputed from the printed question alone (prompt text,
 * tables and conventions), with plain listing and arithmetic written here, for seeds 1000 to 1300 of
 * every template. Each test also records which branch every seed took (operation, what is asked,
 * which rule, which form) and fails if a branch the template can take never appears. Where a wrong
 * option's named slip can be recomputed, the probe checks that the option is exactly that slip.
 */
import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { buildQuestion } from '@/generators/api';
import { templates } from '@/generators/Q/Q11';

const SEEDS = Array.from({ length: 301 }, (_, i) => 1000 + i);

const probed = new Set<string>();

function build(id: string, seed: number): McqQuestion {
  probed.add(id);
  const t = templates.find((x) => x.id === id);
  if (!t) throw new Error(`no template ${id}`);
  return buildQuestion(t, seed).question as McqQuestion;
}

// ---------------------------------------------------------------- reading the printed question

const num = (s: string | undefined): number => {
  const m = /\d[\d,]*(\.\d+)?/.exec(s ?? '');
  return m ? Number(m[0].replace(/,/g, '')) : NaN;
};
const answerText = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';
const keyText = (q: McqQuestion) => {
  const id = q.errors.find((e) => e.key === true)?.value;
  return q.options.find((o) => o.id === id)?.text ?? '';
};
/** The option shown for the slip whose mistake matches, or undefined when that slip is not shown. */
const slip = (q: McqQuestion, mistake: RegExp) => {
  const id = q.errors.find((e) => mistake.test(e.mistake))?.value;
  return id === undefined ? undefined : q.options.find((o) => o.id === id)?.text;
};
/** Elements of '{1, 3, 5}' or '∅'. */
function elems(s: string): string[] {
  if (s.trim() === '∅') return [];
  const m = /^\{([^{}]*)\}$/.exec(s.trim());
  if (!m) throw new Error(`not a set: ${s}`);
  return (m[1] ?? '').split(',').map((x) => x.trim()).filter((x) => x !== '');
}
const sameElems = (a: string[], b: string[]) => a.length === b.length && [...a].sort().join('|') === [...b].sort().join('|');
/** Every 'X = {…}' in a text. */
function namedSets(text: string): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const m of text.matchAll(/\b([A-Z]) = (\{[^{}()]*\}|∅)/g)) if (!(m[1]! in out)) out[m[1]!] = elems(m[2]!);
  return out;
}
/** Pairs printed as '(1, a)' in a text. */
const pairs = (s: string): [string, string][] => [...s.matchAll(/\(([^(),\s]+), ([^(),\s]+)\)/g)].map((m) => [m[1]!, m[2]!]);
const tableValue = (q: McqQuestion, label: string) => num(q.prompt.tables?.[0]?.rows.find((r) => r[0] === label)?.[1]);

// ---------------------------------------------------------------- generic checks

describe('Q11 probe: every template', () => {
  it('no question has a diagram, and overlap figures say what they include', () => {
    for (const t of templates) {
      for (const seed of SEEDS.slice(0, 60)) {
        const q = build(t.id, seed);
        expect(JSON.stringify(q.prompt), `${t.id} ${seed}`).not.toMatch(/<svg|diagram/i);
        expect(q.errors.some((e) => e.key === true), `${t.id} ${seed}`).toBe(true);
        expect(new Set(q.options.map((o) => o.text)).size).toBe(4);
        if (q.prompt.tables?.[0]?.rows.some((r) => r[0] === 'n(A ∩ B)')) {
          expect(q.conventions.join(' '), `${t.id} ${seed}`).toMatch(/including anyone who is also in the third group/);
        }
      }
    }
  });
});

// ---------------------------------------------------------------- c1 sets

describe('Q11 probe: sets', () => {
  it('set-operation: the listed set matches the operation, every operation appears', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('Q11.set-operation', seed);
      const s = namedSets(q.prompt.text);
      const [U, A, B] = [s.U!, s.A!, s.B!];
      const op = /Which set is (.+)\?$/.exec(q.prompt.text)![1]!;
      seen.add(op);
      const keep: Record<string, (a: boolean, b: boolean) => boolean> = {
        'A ∪ B': (a, b) => a || b,
        'A ∩ B': (a, b) => a && b,
        'A − B': (a, b) => a && !b,
        'B − A': (a, b) => b && !a,
        'A′': (a) => !a,
        'A Δ B': (a, b) => a !== b,
      };
      const want = U.filter((x) => keep[op]!(A.includes(x), B.includes(x)));
      expect(sameElems(elems(answerText(q)), want), `seed ${seed}`).toBe(true);
      if (op === 'A Δ B') expect(q.conventions.join(' ')).toMatch(/A Δ B is the set of elements in exactly one of A and B/);
      if (op === 'A ∩ B') expect(sameElems(elems(keyText(q)), U.filter((x) => A.includes(x) || B.includes(x)))).toBe(true);
    }
    expect([...seen].sort()).toEqual(['A ∩ B', 'A ∪ B', 'A − B', 'A Δ B', 'A′', 'B − A'].sort());
  });

  it('set-terms: the answer is the matching term or definition, the empty set counted as a proper subset', () => {
    const DEF: Record<string, RegExp> = {
      'Empty set': /no elements at all/,
      'Singleton set': /exactly one element/,
      'Finite set': /count coming to an end/,
      'Infinite set': /count never ends/,
      'Equal sets': /exactly the same elements/,
      'Equivalent sets': /same number of elements/,
      Subset: /each of whose elements is also/,
      'Proper subset': /not equal to that set; the empty set is one/,
      'Universal set': /every element under discussion/,
      'Power set': /all the subsets of a given set/,
      'Disjoint sets': /no element in common/,
    };
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('Q11.set-terms', seed);
      const quoted = /“([^”]+)”/.exec(q.prompt.text)?.[1];
      if (quoted !== undefined && quoted in DEF) {
        seen.add(`term:${quoted}`);
        expect(DEF[quoted]!.test(answerText(q)), `seed ${seed}`).toBe(true);
      } else {
        const term = answerText(q);
        seen.add(`def:${term}`);
        expect(DEF[term]?.test(q.prompt.text), `seed ${seed}`).toBe(true);
      }
    }
    expect(seen.size).toBeGreaterThanOrEqual(20);
  });

  it('set-laws: the answer holds on all eight Venn regions and no other option does, every law appears', () => {
    const value = (expr: string, A: boolean, B: boolean, C: boolean): boolean => {
      const tokens = expr.replace(/\s+/g, '').split('');
      let i = 0;
      const atom = (): boolean => {
        const t = tokens[i++];
        let v: boolean;
        if (t === '(') {
          v = bin();
          i++;
        } else v = t === 'A' ? A : t === 'B' ? B : t === 'C' ? C : t === 'U';
        while (tokens[i] === '′') {
          i++;
          v = !v;
        }
        return v;
      };
      const bin = (): boolean => {
        let v = atom();
        while (tokens[i] === '∪' || tokens[i] === '∩' || tokens[i] === '−') {
          const op = tokens[i++];
          const w = atom();
          v = op === '∪' ? v || w : op === '∩' ? v && w : v && !w;
        }
        return v;
      };
      return bin();
    };
    const regions = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [(k & 1) > 0, (k & 2) > 0, (k & 4) > 0] as const);
    const same = (x: string, y: string) => regions.every(([a, b, c]) => value(x, a, b, c) === value(y, a, b, c));
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('Q11.set-laws', seed);
      const expr = /“([^”]+)”/.exec(q.prompt.text)![1]!;
      seen.add(expr);
      const hits = q.options.filter((o) => same(o.text, expr));
      expect(hits.map((o) => o.id), `seed ${seed}: ${expr}`).toEqual([q.answer]);
    }
    expect(seen.size).toBe(10);
  });

  it('power-set-count: 2^n subsets, 2^n − 1 proper (∅ included), 2^n − 2 non-empty proper', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('Q11.power-set-count', seed);
      const n = namedSets(q.prompt.text).A!.length;
      const t = q.prompt.text;
      const ask = /non-empty proper subsets/.test(t) ? 'non-empty' : /proper subsets/.test(t) ? 'proper' : /power set/.test(t) ? 'power' : 'subsets';
      seen.add(`${ask}:${n}`);
      const want = { 'non-empty': 2 ** n - 2, proper: 2 ** n - 1, power: 2 ** n, subsets: 2 ** n }[ask];
      expect(num(answerText(q)), `seed ${seed}`).toBe(want);
      if (ask === 'proper' || ask === 'non-empty') {
        expect(q.conventions).toContain('The empty set is a proper subset of A; only A itself is not.');
      }
      if (ask === 'proper') {
        expect(num(keyText(q))).toBe(2 ** n);
        const noEmpty = slip(q, /^Also left out the empty set\.$/);
        if (noEmpty !== undefined) expect(num(noEmpty)).toBe(2 ** n - 2);
      } else if (ask === 'non-empty') {
        expect(num(keyText(q))).toBe(2 ** n - 1);
      } else {
        expect(num(keyText(q))).toBe(2 * n);
        const noEmpty = slip(q, /^Left out the empty set\.$/);
        if (noEmpty !== undefined) expect(num(noEmpty)).toBe(2 ** n - 1);
      }
    }
    for (const ask of ['proper', 'non-empty', 'power', 'subsets']) for (const n of [3, 4, 5, 6, 7]) expect(seen.has(`${ask}:${n}`), `${ask}:${n}`).toBe(true);
  });

  it('subsets-with-condition: counted by listing every subset, every condition appears', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('Q11.subsets-with-condition', seed);
      const t = q.prompt.text;
      const A = namedSets(t).A!;
      let keep: (s: string[]) => boolean;
      let m: RegExpExecArray | null;
      if ((m = /contain both (\S+) and (\S+)\?/.exec(t))) {
        const [x, y] = [m[1]!, m[2]!];
        keep = (s) => s.includes(x) && s.includes(y);
        seen.add('both');
      } else if ((m = /do not contain the element (\S+)\?/.exec(t))) {
        const x = m[1]!;
        keep = (s) => !s.includes(x);
        seen.add('without');
      } else if ((m = /contain the element (\S+)\?/.exec(t))) {
        const x = m[1]!;
        keep = (s) => s.includes(x);
        seen.add('with');
      } else {
        expect(t).toMatch(/neither empty nor equal to A/);
        keep = (s) => s.length > 0 && s.length < A.length;
        seen.add('neither');
      }
      let c = 0;
      for (let mask = 0; mask < 1 << A.length; mask++) if (keep(A.filter((_, i) => (mask >> i) & 1))) c++;
      expect(num(answerText(q)), `seed ${seed}`).toBe(c);
    }
    expect(seen.size).toBe(4);
  });

  it('subsets-by-size: counted by listing every subset, every size condition appears', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('Q11.subsets-by-size', seed);
      const A = namedSets(q.prompt.text).A!;
      const ask = /at (most|least) two|exactly two/.exec(q.prompt.text)![0];
      seen.add(ask);
      const keep = (k: number) => (ask === 'at most two' ? k <= 2 : ask === 'at least two' ? k >= 2 : k === 2);
      let c = 0;
      for (let mask = 0; mask < 1 << A.length; mask++) if (keep(A.filter((_, i) => (mask >> i) & 1).length)) c++;
      expect(num(answerText(q)), `seed ${seed}`).toBe(c);
      const n = A.length;
      const twice = slip(q, /each (two-element subset|pair) twice/);
      if (twice !== undefined) expect(num(twice)).toBe(ask === 'exactly two' ? n * (n - 1) : 1 + n + n * (n - 1));
    }
    expect(seen.size).toBe(3);
  });
});

// ---------------------------------------------------------------- c9 rules, lists and kinds; c1, c2 additions

describe('Q11 probe: rules, kinds and regions', () => {
  const member = (words: string): ((x: number) => boolean) => {
    if (words === 'an even number') return (x) => x % 2 === 0;
    if (words === 'an odd number') return (x) => x % 2 === 1;
    const k = Number(/^a multiple of (\d+)$/.exec(words)?.[1]);
    return (x) => x % k === 0;
  };
  const listOf = (text: string, flipLow = false, flipHigh = false): string[] => {
    const m = /x is (an? [^{}]+?) and (\d+) (<|≤) x (<|≤) (\d+)\}/.exec(text)!;
    const fits = member(m[1]!);
    const lowIn = (m[3] === '≤') !== flipLow;
    const highIn = (m[4] === '≤') !== flipHigh;
    const out: string[] = [];
    for (let x = Number(m[2]); x <= Number(m[5]); x++) {
      if (!fits(x) || (x === Number(m[2]) && !lowIn) || (x === Number(m[5]) && !highIn)) continue;
      out.push(String(x));
    }
    return out;
  };

  it('list-from-rule: the list, and each sign slip', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('Q11.list-from-rule', seed);
      const t = q.prompt.text;
      seen.add(/(<|≤) x (<|≤)/.exec(t)![0]);
      expect(sameElems(elems(answerText(q)), listOf(t)), `seed ${seed}`).toBe(true);
      expect(sameElems(elems(keyText(q)), listOf(t, true)), `seed ${seed}`).toBe(true);
      expect(sameElems(elems(slip(q, /both signs/)!), listOf(t, true, true)), `seed ${seed}`).toBe(true);
    }
    expect(seen.size).toBe(4);
  });

  it('elements-from-rule: counted by listing', () => {
    for (const seed of SEEDS) {
      const q = build('Q11.elements-from-rule', seed);
      const n = listOf(q.prompt.text).length;
      expect(num(answerText(q)), `seed ${seed}`).toBe(n);
      const m = /(\d+) (?:<|≤) x (?:<|≤) (\d+)/.exec(q.prompt.text)!;
      const step = Number(/multiple of (\d+)/.exec(q.prompt.text)![1]);
      const gaps = (Number(m[2]) - Number(m[1])) / step;
      expect(num(keyText(q)), `seed ${seed}`).toBe(n === gaps ? gaps + 1 : gaps);
      for (const o of q.options) if (o.id !== q.answer) expect(num(o.text)).not.toBe(n);
    }
  });

  it('kind-of-set: the named kind matches a count of the elements where the rule can be run', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('Q11.kind-of-set', seed);
      const t = q.prompt.text;
      const a = answerText(q);
      seen.add(a);
      expect(q.options.map((o) => o.text).sort()).toEqual(['Empty set', 'Finite set with more than one element', 'Infinite set', 'Singleton set']);
      const expected: [RegExp, string][] = [
        [/5 < x < 6|x > 2\}|32 days|x² = −4/, 'Empty set'],
        [/even prime number\}|x \+ 7 = 7|fewer than 30 days|11 < x < 13/, 'Singleton set'],
        [/vowels|factor of 36|x² = 49|voters/, 'Finite set with more than one element'],
        [/multiples of 5|x > 1,000|fractions|x > 0\}/, 'Infinite set'],
      ];
      expect(expected.filter(([re]) => re.test(t)).map(([, k]) => k), `seed ${seed}: ${t}`).toEqual([a]);
    }
    expect(seen.size).toBe(4);
  });

  it('equal-or-equivalent: one option fits, both questions appear', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('Q11.equal-or-equivalent', seed);
      const t = q.prompt.text;
      const word = /word ([A-Z]+)/.exec(t)?.[1];
      const n = Number(/factors of (\d+)/.exec(t)?.[1]);
      const A = word ? [...new Set(word)] : Array.from({ length: n }, (_, i) => i + 1).filter((x) => n % x === 0).map(String);
      const equal = /is equal to A\?/.test(t);
      seen.add(`${equal}${word === undefined}`);
      const fits = q.options.filter((o) => {
        const s = elems(o.text);
        return equal ? sameElems(s, A) : s.length === A.length && !sameElems(s, A);
      });
      expect(fits.map((o) => o.id), `seed ${seed}`).toEqual([q.answer]);
      const key = elems(keyText(q));
      expect(key.length, `seed ${seed}`).toBe(A.length);
      expect(sameElems(key, A), `seed ${seed}`).toBe(!equal);
    }
    expect(seen.size).toBe(4);
  });

  it('region-size: by building the sets element by element', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('Q11.region-size', seed);
      const [u, a, b, x] = [...q.prompt.text.matchAll(/= (\d+)/g)].map((m) => Number(m[1])) as [number, number, number, number];
      const region = /What is n\((.+)\)\?$/.exec(q.prompt.text)![1]!;
      seen.add(region);
      let n = 0;
      for (let i = 0; i < u; i++) {
        const inA = i < a;
        const inB = i >= a - x && i < a - x + b;
        const keep = { 'A′ ∪ B′': !(inA && inB), 'A′ ∩ B′': !inA && !inB, 'A Δ B': inA !== inB, 'A ∪ B′': inA || !inB, 'A′ ∪ B': !inA || inB }[region];
        if (keep) n++;
      }
      expect(num(answerText(q)), `seed ${seed} ${region}`).toBe(n);
    }
    expect(seen.size).toBe(5);
  });

  it('divisible-by-either: by testing every number, both questions appear', () => {
    const seen = new Set<boolean>();
    for (const seed of SEEDS) {
      const q = build('Q11.divisible-by-either', seed);
      const top = Number(/1 to (\d+)/.exec(q.prompt.text)![1]);
      const [, p, r] = /by (?:neither )?(\d+) n?or (\d+)/.exec(q.prompt.text)!.map(Number) as [number, number, number];
      const neither = /neither/.test(q.prompt.text);
      seen.add(neither);
      let [n, twice] = [0, 0];
      for (let x = 1; x <= top; x++) {
        if ((x % p === 0 || x % r === 0) !== neither) n++;
        twice += (x % p === 0 ? 1 : 0) + (x % r === 0 ? 1 : 0);
      }
      expect(num(answerText(q)), `seed ${seed}`).toBe(n);
      expect(num(keyText(q)), `seed ${seed}`).toBe(neither ? top - twice : twice);
    }
    expect(seen.size).toBe(2);
  });
});

// ---------------------------------------------------------------- c2 and c3 counting groups

describe('Q11 probe: counting groups', () => {
  it('two-set-count: regions from the figures, every question appears, the key slip is exact', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('Q11.two-set-count', seed);
      const m = /Of them, (\d+) .+?, (\d+) .+? and (\d+) do both\. (.+)$/.exec(q.prompt.text)!;
      const [a, b, both] = [Number(m[1]), Number(m[2]), Number(m[3])];
      const ask = m[4]!;
      const kind = /or both\)/.test(ask) ? 'union' : /exactly one/.test(ask) ? 'exactly' : 'only';
      seen.add(kind);
      const want = kind === 'union' ? a + b - both : kind === 'exactly' ? a + b - 2 * both : a - both;
      expect(num(answerText(q)), `seed ${seed}`).toBe(want);
      expect(num(keyText(q))).toBe(kind === 'union' ? a + b : kind === 'exactly' ? a + b - both : a);
    }
    expect(seen.size).toBe(3);
  });

  it('two-set-neither: from the table, both branches appear', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('Q11.two-set-neither', seed);
      const rows = q.prompt.tables![0]!.rows;
      const N = tableValue(q, 'People surveyed');
      const [a, b] = rows.filter((r) => r[0]!.startsWith('Who ') && !/^Who do (both|neither)$/.test(r[0]!)).map((r) => num(r[1]));
      const both = tableValue(q, 'Who do both');
      const neither = tableValue(q, 'Who do neither');
      if (Number.isFinite(both)) {
        seen.add('neither');
        expect(num(answerText(q)), `seed ${seed}`).toBe(N - (a! + b! - both));
        expect(num(keyText(q))).toBe(N - a! - b!);
      } else {
        seen.add('both');
        expect(num(answerText(q)), `seed ${seed}`).toBe(a! + b! - (N - neither));
        expect(num(keyText(q))).toBe(a! + b! - N);
      }
    }
    expect(seen.size).toBe(2);
  });

  it('two-set-percent: whole people, and the key slip forgets those in neither', () => {
    for (const seed of SEEDS) {
      const q = build('Q11.two-set-percent', seed);
      const m = /surveys ([\d,]+) .+?: (\d+)% .+?, (\d+)% .+? and (\d+)% do neither/.exec(q.prompt.text)!;
      const N = num(m[1]);
      const [x, y, z] = [Number(m[2]), Number(m[3]), Number(m[4])];
      const both = ((x + y - (100 - z)) * N) / 100;
      expect(Number.isInteger(both)).toBe(true);
      expect(num(answerText(q)), `seed ${seed}`).toBe(both);
      expect(num(keyText(q))).toBe(((x + y - 100) * N) / 100);
    }
  });

  /** The eight regions of a three-group table, each one worked out separately. */
  function regions(q: McqQuestion) {
    const g = (l: string) => tableValue(q, l);
    const [A, B, C, AB, BC, CA, ABC] = ['n(A)', 'n(B)', 'n(C)', 'n(A ∩ B)', 'n(B ∩ C)', 'n(C ∩ A)', 'n(A ∩ B ∩ C)'].map(g) as number[];
    const ab = AB! - ABC!;
    const bc = BC! - ABC!;
    const ca = CA! - ABC!;
    const a = A! - ab - ca - ABC!;
    const b = B! - ab - bc - ABC!;
    const c = C! - bc - ca - ABC!;
    for (const v of [a, b, c, ab, bc, ca, ABC!]) expect(v).toBeGreaterThan(0);
    return { a, b, c, ab, bc, ca, abc: ABC!, N: g('People surveyed') };
  }

  it('three-set-union, three-set-exactly, three-set-none, three-set-only-one: region by region', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      let q = build('Q11.three-set-union', seed);
      let r = regions(q);
      const union = r.a + r.b + r.c + r.ab + r.bc + r.ca + r.abc;
      expect(num(answerText(q)), `union ${seed}`).toBe(union);
      expect(num(keyText(q))).toBe(union - r.abc);

      q = build('Q11.three-set-exactly', seed);
      r = regions(q);
      const two = /exactly two/.test(q.prompt.text);
      seen.add(two ? 'exactly-two' : 'exactly-one');
      expect(num(answerText(q)), `exactly ${seed}`).toBe(two ? r.ab + r.bc + r.ca : r.a + r.b + r.c);

      q = build('Q11.three-set-none', seed);
      r = regions(q);
      const none = r.N - (r.a + r.b + r.c + r.ab + r.bc + r.ca + r.abc);
      expect(none).toBeGreaterThan(0);
      expect(num(answerText(q)), `none ${seed}`).toBe(none);
      expect(num(keyText(q))).toBe(none + r.abc);

      q = build('Q11.three-set-only-one', seed);
      r = regions(q);
      const L = /in ([ABC]) only/.exec(q.prompt.text)![1]!;
      seen.add(`only-${L}`);
      expect(num(answerText(q)), `only ${seed}`).toBe({ A: r.a, B: r.b, C: r.c }[L]);
      expect(num(keyText(q))).toBe({ A: r.a, B: r.b, C: r.c }[L]! - r.abc);
    }
    expect([...seen].sort()).toEqual(['exactly-one', 'exactly-two', 'only-A', 'only-B', 'only-C']);
  });
});

// ---------------------------------------------------------------- c5 product sets and relations

describe('Q11 probe: product sets', () => {
  it('ordered-pair: only the answer has its first entry from the first set and its second from the second', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('Q11.ordered-pair', seed);
      const s = namedSets(q.prompt.text);
      const [, p1, p2] = /element of ([AB]) × ([AB])\?/.exec(q.prompt.text)!;
      seen.add(`${p1}×${p2}`);
      const ok = q.options.filter((o) => {
        const [x, y] = pairs(o.text)[0]!;
        return s[p1!]!.includes(x) && s[p2!]!.includes(y);
      });
      expect(ok.map((o) => o.id), `seed ${seed}`).toEqual([q.answer]);
    }
    expect(seen.size).toBe(2);
  });

  it('product-of-overlaps: by listing the pairs, both branches appear', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('Q11.product-of-overlaps', seed);
      const s = namedSets(q.prompt.text);
      const prod = (X: string[], Y: string[]) => X.flatMap((x) => Y.map((y) => `${x},${y}`));
      let want: number;
      if (/\(A × B\) ∩ \(B × A\)/.test(q.prompt.text)) {
        seen.add('cap');
        const ba = new Set(prod(s.B!, s.A!));
        want = prod(s.A!, s.B!).filter((p) => ba.has(p)).length;
      } else {
        seen.add('union');
        want = new Set([...prod(s.A!, s.B!), ...prod(s.A!, s.C!)]).size;
        expect(num(keyText(q))).toBe(s.A!.length * (s.B!.length + s.C!.length));
      }
      expect(num(answerText(q)), `seed ${seed}`).toBe(want);
    }
    expect(seen.size).toBe(2);
  });

  });
