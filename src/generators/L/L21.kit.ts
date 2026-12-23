/**
 * Builders shared by the law topics L21 to L25, over two kinds of bank.
 *
 * A **statement** bank holds single statements on one concept, each true or false, with the reason and the slip
 * that leads to the wrong verdict. One bank serves four forms: pick the correct statement, pick the incorrect one,
 * judge three statements together, and true/false. Statements that share a `grp` are about the same point and never
 * appear together, so one can never give the other away.
 *
 * A **scene** bank holds short facts with one right answer and three named slips.
 *
 * Every `verify` works from the printed text: it finds the statement, scene or pair in the bank by its words and
 * judges the shown answer from that, not from what the generator chose.
 */
import type { CommonError, Difficulty, McqQuestion, QuestionKind, TfQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import { formatRupees } from '@/engine/math/money';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { TF_ASK, bankBuilders, err, mcqBody, mcqOk, type Body } from './law.shared';

export { err, mcqBody, mcqOk, optionText, type Body } from './law.shared';

export const PEOPLE = [
  'Aditi Verma', 'Balan Pillai', 'Charu Saxena', 'Dilip Gowda', 'Esha Dutta', 'Faiz Ansari', 'Gauri Deshmukh', 'Hemant Rawat',
  'Ishita Ghosh', 'Jaspreet Gill', 'Kavitha Reddy', 'Lobsang Dorje', 'Mohan Shetty', 'Naina Kapoor', 'Omkar Patil', 'Parveen Sheikh',
] as const;

export const FIRMS = ['Amrit', 'Bhoomi', 'Chandan', 'Dhruva', 'Ekta', 'Falgun', 'Girija', 'Himalaya', 'Indus', 'Jyoti', 'Kalpana', 'Lotus'] as const;

/** Token values for a scene: three people, two firm names and an amount. */
export function pickVars(rng: Rng): Record<string, string> {
  const [p, q, r] = rng.shuffle(PEOPLE) as [string, string, string];
  const [co, co2] = rng.shuffle(FIRMS) as [string, string];
  return { p, q, r, co, co2, amt: formatRupees(rng.step(40000, 480000, 5000)) };
}

export interface Stmt {
  /** The point the statement is about; two statements on one point are never shown together. */
  grp: string;
  text: string;
  ok: boolean;
  /** Why it is true, or what is right instead. */
  why: string;
  /** The slip behind the wrong verdict. */
  slip: string;
}

/** A true statement. */
export const T = (grp: string, text: string, why: string, slip: string): Stmt => ({ grp, text, ok: true, why, slip });
/** A false statement. */
export const F = (grp: string, text: string, why: string, slip: string): Stmt => ({ grp, text, ok: false, why, slip });

export interface Scene {
  id: string;
  /** The facts, with tokens `{p}`, `{q}`, `{r}`, `{co}`, `{co2}`, `{amt}`. */
  text: string;
  answer: string;
  /** Words found in the right answer and in no wrong one: the examiner's check on the bank. */
  mark: string;
  /** [option, mistake, why]; the first is the key mistake. */
  wrong: readonly (readonly [string, string, string])[];
  rule: string;
}

/** Scenes whose options are the members of one set of classes. `is` says what each class is, for the `why`. */
export function classScene<C extends string>(is: Record<C, string>) {
  return (id: string, text: string, answer: C, rule: string, ...wrong: [C, string][]): Scene => ({
    id,
    text,
    answer,
    mark: answer,
    wrong: wrong.map(([value, mistake]) => [value, mistake, `${is[value]}`] as const),
    rule,
  });
}

const ROMAN = ['I', 'II', 'III'] as const;

/** Names the statements judged true: 'I and III only', 'All three', 'None of the three'. */
export function subsetText(flags: readonly boolean[]): string {
  const on = ROMAN.filter((_, i) => flags[i]);
  if (on.length === 0) return 'None of the three';
  if (on.length === 3) return 'All three';
  return on.length === 1 ? `${on[0]} only` : `${on.join(' and ')} only`;
}

/** Up to `n` statements on different points. */
function distinct(rng: Rng, xs: readonly Stmt[], n: number, taken: readonly string[] = []): Stmt[] {
  const seen = new Set(taken);
  const out: Stmt[] = [];
  for (const s of rng.shuffle(xs)) {
    if (out.length === n) break;
    if (seen.has(s.grp)) continue;
    seen.add(s.grp);
    out.push(s);
  }
  return out;
}

export interface Pair {
  a: string;
  b: string;
}

export function lawKit(topic: string, frame: string) {
  const meta = <K extends QuestionKind>(name: string, conceptId: string, kind: K, difficulty: Difficulty, marks: number, version = 1) =>
    ({ id: `${topic}.${name}`, topicId: topic, conceptId, kind, difficulty, version, marks }) as const;
  const { bankMcq } = bankBuilders({ topic, frame, pickVars });

  /** Short facts, then the fixed question `ask`. */
  function scenes(name: string, conceptId: string, difficulty: Difficulty, ask: string, bank: Scene[], hints: string[], conventions: string[] = []): Template<McqQuestion> {
    const base = bankMcq({
      id: `${topic}.${name}`,
      conceptId,
      difficulty,
      ask,
      scenarios: bank.map((s) => ({ id: s.id, text: s.text, answer: s.answer, rule: s.rule, wrong: s.wrong.map(([v, m, w], i) => err(v, m, w, i === 0 ? true : undefined)) })),
      key: Object.fromEntries(bank.map((s) => [s.id, s.answer])),
      hints,
      conventions,
    });
    return base;
  }

  /** Four statements, one of which is correct (`want` true) or incorrect (`want` false). */
  function which(name: string, conceptId: string, difficulty: Difficulty, about: string, bank: Stmt[], want: boolean, hints: string[], conventions: string[] = []): Template<McqQuestion> {
    const ask = `Which of these statements about ${about} is ${want ? 'correct' : 'incorrect'}?`;
    return {
      ...meta(name, conceptId, 'mcq', difficulty, 1),
      generate(rng): Body<McqQuestion> | null {
        const right = rng.pick(bank.filter((s) => s.ok === want));
        const rest = distinct(rng, bank.filter((s) => s.ok !== want), 3, [right.grp]);
        return mcqBody(rng, {
          prompt: { text: ask },
          conventions: [frame, ...conventions],
          hints,
          working: [{ title: want ? 'The correct statement' : 'What is wrong with it', text: right.why }, ...rest.map((s) => ({ title: want ? 'Why another option fails' : 'Why another option is true', text: s.why }))],
          explanation: want ? `${right.text} ${right.why}` : `That statement is wrong. ${right.why}`,
          correct: right.text,
          errors: rest.map((s, i) => err(s.text, s.slip, s.why, i === 0 ? true : undefined)),
        });
      },
      verify(q) {
        const shown = q.options.map((o) => bank.filter((s) => s.text === o.text));
        if (q.prompt.text !== ask || shown.some((x) => x.length !== 1)) return false;
        const hits = q.options.filter((_, i) => shown[i]?.[0]?.ok === want);
        return hits.length === 1 && hits[0]?.id === q.answer && mcqOk(q, hits[0].text);
      },
    };
  }

  /** Three statements judged together; each wrong option comes from misjudging the statements it names. */
  function judge3(name: string, conceptId: string, difficulty: Difficulty, about: string, bank: Stmt[], hints: string[], conventions: string[] = []): Template<McqQuestion> {
    const head = `Consider these statements about ${about}.`;
    const ask = 'Which of them are correct?';
    return {
      ...meta(name, conceptId, 'mcq', difficulty, 1),
      generate(rng): Body<McqQuestion> | null {
        const picked = distinct(rng, bank, 3);
        const flags = picked.map((s) => s.ok);
        const misjudge = (at: number[]): CommonError<string> => ({
          value: subsetText(flags.map((f, i) => (at.includes(i) ? !f : f))),
          mistake: at.map((i) => `Statement ${ROMAN[i]}: ${picked[i]?.slip}`).join(' '),
          why: at.map((i) => `Statement ${ROMAN[i]} is ${flags[i] ? 'true' : 'false'}. ${picked[i]?.why}`).join(' '),
        });
        const [key, ...others] = rng.shuffle([[0], [1], [2]]);
        const slips = [...others, [0, 1], [0, 2], [1, 2], [0, 1, 2]].map(misjudge);
        return mcqBody(rng, {
          prompt: { text: `${head}\n\n${picked.map((s, i) => `${ROMAN[i]}. ${s.text}`).join('\n')}\n\n${ask}` },
          conventions: [frame, ...conventions],
          hints,
          working: picked.map((s, i) => ({ title: `Statement ${ROMAN[i]}: ${s.ok ? 'true' : 'false'}`, text: s.why })),
          explanation: `${subsetText(flags)}. ${picked.map((s, i) => (s.ok ? '' : `Statement ${ROMAN[i]} is false: ${s.why}`)).filter((x) => x !== '').join(' ') || 'Each statement gives the rule as it stands.'}`,
          correct: subsetText(flags),
          errors: [{ ...misjudge(key ?? [0]), key: true }, ...slips],
        });
      },
      verify(q) {
        const lines = [...q.prompt.text.matchAll(/^(I|II|III)\. (.+)$/gm)].map((m) => bank.filter((s) => s.text === m[2]));
        if (!q.prompt.text.startsWith(head) || lines.length !== 3 || lines.some((x) => x.length !== 1)) return false;
        return mcqOk(q, subsetText(lines.map((x) => x[0]?.ok === true)));
      },
    };
  }

  function tf(name: string, conceptId: string, difficulty: Difficulty, bank: Stmt[], hints: string[], conventions: string[] = []): Template<TfQuestion> {
    return {
      ...meta(name, conceptId, 'tf', difficulty, 2),
      generate(rng): Body<TfQuestion> {
        const verdict = rng.bool();
        const s = rng.pick(bank.filter((x) => x.ok === verdict));
        return {
          prompt: { text: `${TF_ASK}\n\n${s.text}` },
          conventions: [frame, ...conventions],
          hints,
          working: [{ title: 'The rule', text: s.why }],
          explanation: `${s.ok ? 'True' : 'False'}. ${s.why}`,
          answer: s.ok,
          reason: s.why,
          errors: [err(!s.ok, s.slip, s.why, true)],
        };
      },
      verify(q) {
        const hits = bank.filter((s) => q.prompt.text === `${TF_ASK}\n\n${s.text}`);
        return hits.length === 1 && hits[0]?.ok === q.answer && q.errors.length === 1 && q.errors[0]?.value === !q.answer;
      },
    };
  }

  /** Match four items with their descriptions. Wrong options swap two of them, or move three round. */
  function match(name: string, conceptId: string, difficulty: Difficulty, headA: string, headB: string, bank: Pair[], hints: string[], conventions: string[] = []): Template<McqQuestion> {
    const LET = ['P', 'Q', 'R', 'S'];
    const code = (xs: readonly number[]) => xs.map((x, i) => `${i + 1}-${LET[x]}`).join(', ');
    const text = `Match each entry of the first column with the right entry of the second.`;
    return {
      ...meta(name, conceptId, 'mcq', difficulty, 1),
      generate(rng): Body<McqQuestion> | null {
        const four = rng.shuffle(bank).slice(0, 4);
        const order = rng.shuffle([0, 1, 2, 3]); // order[k] = which pair sits at letter k
        const right = four.map((_, i) => order.indexOf(i));
        const say = (i: number) => `${four[i]?.a}: ${four[i]?.b}`;
        const errors: CommonError<string>[] = [];
        for (let i = 0; i < 4; i++) {
          for (let j = i + 1; j < 4; j++) {
            const xs = [...right];
            [xs[i], xs[j]] = [xs[j] as number, xs[i] as number];
            errors.push(err(code(xs), `Swapped entries ${i + 1} and ${j + 1}.`, `${say(i)}. ${say(j)}.`));
            for (let k = 0; k < 4; k++) {
              if (k === i || k === j) continue;
              const ys = [...xs];
              [ys[j], ys[k]] = [ys[k] as number, ys[j] as number];
              errors.push(err(code(ys), `Moved entries ${[i, j, k].map((x) => x + 1).sort().join(', ')} round.`, `${say(i)}. ${say(j)}. ${say(k)}.`));
            }
          }
        }
        const mixed = rng.shuffle(errors);
        return mcqBody(rng, {
          prompt: rich(text, [table(['No.', headA, 'Letter', headB], four.map((p, i) => [String(i + 1), p.a, LET[i] ?? '', four[order[i] ?? 0]?.b ?? '']))]),
          conventions: [frame, ...conventions],
          hints,
          working: four.map((p, i) => ({ title: `${i + 1}-${LET[right[i] ?? 0]}`, text: `${p.a}: ${p.b}.` })),
          explanation: `${code(right)}. ${four.map((_, i) => say(i)).join('. ')}.`,
          correct: code(right),
          errors: mixed.map((e, i) => (i === 0 ? { ...e, key: true as const } : e)),
        });
      },
      verify(q) {
        const rows = q.prompt.tables?.[0]?.rows ?? [];
        const want = rows.map((r) => {
          const pair = bank.find((p) => p.a === r[1]);
          return `${r[0]}-${rows.find((x) => x[3] === pair?.b)?.[2]}`;
        });
        return rows.length === 4 && mcqOk(q, want.join(', '));
      },
    };
  }

  /** A template written in full, with the topic's fields filled in. */
  function custom(
    name: string,
    conceptId: string,
    difficulty: Difficulty,
    build: (rng: Rng) => { prompt: McqQuestion['prompt']; conventions?: string[]; hints: string[]; working: McqQuestion['working']; explanation: string; correct: string; errors: CommonError<string>[] } | null,
    expected: (q: McqQuestion) => string | undefined,
  ): Template<McqQuestion> {
    return {
      ...meta(name, conceptId, 'mcq', difficulty, 1),
      generate(rng): Body<McqQuestion> | null {
        const b = build(rng);
        return b === null ? null : mcqBody(rng, { ...b, conventions: [frame, ...(b.conventions ?? [])] });
      },
      verify(q) {
        const want = expected(q);
        return want !== undefined && q.conventions[0] === frame && mcqOk(q, want);
      },
    };
  }

  return { scenes, which, judge3, tf, match, custom };
}

/** The bank rules a topic's tests check: enough entries, each scene's mark only in its answer, no repeated text. */
export function bankFaults(statements: Record<string, Stmt[]>, scenes: Record<string, Scene[]>): string[] {
  const out: string[] = [];
  for (const [name, bank] of Object.entries(statements)) {
    if (bank.length < 8) out.push(`${name}: only ${bank.length} statements`);
    for (const ok of [true, false]) {
      const groups = new Set(bank.filter((s) => s.ok === ok).map((s) => s.grp));
      if (groups.size < 4) out.push(`${name}: only ${groups.size} points with ${ok ? 'true' : 'false'} statements`);
    }
    if (new Set(bank.map((s) => s.text)).size !== bank.length) out.push(`${name}: repeated statement`);
  }
  for (const [name, bank] of Object.entries(scenes)) {
    if (bank.length < 8) out.push(`${name}: only ${bank.length} scenes`);
    if (new Set(bank.map((s) => s.id)).size !== bank.length) out.push(`${name}: repeated id`);
    for (const s of bank) {
      if (!s.answer.includes(s.mark)) out.push(`${name}.${s.id}: mark not in the answer`);
      if (s.wrong.some(([v]) => v.includes(s.mark))) out.push(`${name}.${s.id}: mark in a wrong option`);
      if (new Set(s.wrong.map(([v]) => v)).size < 3) out.push(`${name}.${s.id}: fewer than three wrong options`);
    }
  }
  return out;
}

/** Whole numbers of a text, commas removed, in order. */
export const numbersIn = (s: string): number[] => [...s.matchAll(/\d[\d,]*/g)].map((m) => Number(m[0].replace(/,/g, '')));
