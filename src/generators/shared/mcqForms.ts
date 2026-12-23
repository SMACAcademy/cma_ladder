import type { CommonError, Difficulty, EntryLine, EntryQuestion, McqQuestion, OptionId, TfQuestion } from '@/content/types';
import { formatRupees } from '@/engine/math/money';
import { buildQuestion, type Template } from '../api';
import { mcqTwins } from './mcqTwin';
import { answerText, err, textMcq } from './objective';

/**
 * Multiple-choice forms of the entry and true/false templates of the Accounts topics, for the Foundation papers, whose
 * exam is wholly multiple choice. `mcqTwin.ts` does the same for numeric templates. Each form rebuilds its source
 * question from the printed seed, so it stays right whenever the source is right.
 */
type Change = Partial<Pick<Template, 'id' | 'conceptId' | 'difficulty' | 'version'>>;

const seedOf = (q: McqQuestion) => Number(q.id.split(':').at(-1));

function meta(source: Template, suffix: string, change: Change) {
  return {
    id: change.id ?? `${source.id}-${suffix}`,
    topicId: source.topicId,
    conceptId: change.conceptId ?? source.conceptId,
    kind: 'mcq' as const,
    difficulty: change.difficulty ?? source.difficulty,
    version: change.version ?? source.version,
    marks: 1,
  };
}

/** True when some attempt of the printed seed rebuilds this very question. */
function rebuilt(q: McqQuestion, check: (drawn: number) => boolean): boolean {
  for (let attempt = 0; attempt < 20; attempt++) if (check(seedOf(q) * 100 + attempt)) return true;
  return false;
}

// ---------------------------------------------------------------- journal entries

/** 'Dr Bank A/c ₹ 22,000; Cr Sales A/c ₹ 22,000', debits first. */
export function entryText(lines: EntryLine[]): string {
  const side = (s: 'dr' | 'cr') => lines.filter((l) => l.side === s).map((l) => `${s === 'dr' ? 'Dr' : 'Cr'} ${l.account} ${formatRupees(l.amount)}`);
  return [...side('dr'), ...side('cr')].join('; ');
}

const swapped = (lines: EntryLine[]): EntryLine[] => lines.map((l) => ({ ...l, side: l.side === 'dr' ? 'cr' : 'dr' }));

const names = (lines: EntryLine[], side: 'dr' | 'cr') => lines.filter((l) => l.side === side).map((l) => l.account).join(' and ');

/** Every wrong entry the source lists, with the reversed entry added when there are fewer than three. */
function entryMistakes(q: EntryQuestion): CommonError<string>[] {
  const errors = q.errors.map((e) => ({ ...e, value: entryText(e.value) }));
  const reversed = entryText(swapped(q.answer));
  if (errors.length < 3 && !errors.some((e) => e.value === reversed)) {
    errors.push(err(reversed, 'Reversed the debit and the credit.', `The debit goes to ${names(q.answer, 'dr')} and the credit to ${names(q.answer, 'cr')}.`));
  }
  return errors;
}

/** Turns the closing 'Pass the journal entry in the books of X.' into a question; any other prompt gets one added. */
function askWhich(text: string): string {
  const toRecord = 'Pass the journal entry the firm makes to record it.';
  if (text.includes(toRecord)) return text.replace(toRecord, 'Which journal entry does the firm make to record it?');
  const rectify = /Pass the journal entry to rectify (it|the error below)\./;
  if (rectify.test(text)) return text.replace(rectify, 'Which journal entry rectifies $1?');
  const one = /Pass one journal entry that ([^.\n]*)\.$/;
  if (one.test(text)) return text.replace(one, 'Which journal entry $1?');
  const pass = /Pass the ((?:journal |adjusting |closing )?entry)((?: [^.\n]*)?)\.$/;
  if (pass.test(text)) return text.replace(pass, 'Which is the right $1$2?');
  const books = /(?:Pass|Journalise|Record)[^.\n]*? (?:in the books of|journal entry of) ([^\n]+)\.$/;
  return books.test(text) ? text.replace(books, 'Which journal entry is right in the books of $1?') : `${text}\n\nWhich entry is right?`;
}

/** Which of four entries is right: the answer of an entry template and three of its listed mistakes. */
export function entryMcq(source: Template<EntryQuestion>, change: Change & { maxLines?: number; more?: (q: EntryQuestion) => CommonError<EntryLine[]>[] } = {}): Template<McqQuestion> {
  const maxLines = change.maxLines ?? 4;
  const promptOf = (q: EntryQuestion) => ({ ...q.prompt, text: askWhich(q.prompt.text) });
  return {
    ...meta(source, 'mcq', change),
    generate(rng, ctx) {
      const q = buildQuestion(source, ctx.seed * 100 + ctx.attempt).question as EntryQuestion;
      if (q.answer.length > maxLines) return null;
      const extra = (change.more?.(q) ?? []).map((e) => ({ ...e, value: entryText(e.value) }));
      return textMcq(rng, {
        prompt: promptOf(q),
        conventions: q.conventions.filter((c) => !/accounts offered/.test(c)),
        hints: q.hints,
        working: q.working,
        explanation: q.explanation,
        correct: entryText(q.answer),
        errors: [...entryMistakes(q), ...extra],
      });
    },
    verify(q) {
      return rebuilt(q, (drawn) => {
        const base = buildQuestion(source, drawn).question as EntryQuestion;
        return JSON.stringify(promptOf(base)) === JSON.stringify(q.prompt) && source.verify(base) && answerText(q) === entryText(base.answer);
      });
    },
  };
}

// ---------------------------------------------------------------- two statements

const PAIR_OPTIONS: readonly { id: OptionId; text: string; first: boolean; second: boolean }[] = [
  { id: 'a', text: 'Only statement I', first: true, second: false },
  { id: 'b', text: 'Only statement II', first: false, second: true },
  { id: 'c', text: 'Both statements', first: true, second: true },
  { id: 'd', text: 'Neither statement', first: false, second: false },
];

/** The statement of a true/false prompt, without the instruction above it. */
const statementOf = (q: TfQuestion) => q.prompt.text.slice(q.prompt.text.indexOf('\n\n') + 2);

const words = (s: string) => new Set(s.toLowerCase().match(/[a-z]{4,}/g) ?? []);

/** Statements that test the same point make a poor pair: they share a mistake or most of their words. */
function alike(a: TfQuestion, b: TfQuestion): boolean {
  if (a.errors[0]?.mistake === b.errors[0]?.mistake || a.reason === b.reason) return true;
  const [x, y] = [words(statementOf(a)), words(statementOf(b))];
  const shared = [...x].filter((w) => y.has(w)).length;
  return shared / Math.max(1, Math.min(x.size, y.size)) > 0.6;
}

const pairPrompt = (a: TfQuestion, b: TfQuestion) => `Read the two statements.\n\nStatement I: ${statementOf(a)}\n\nStatement II: ${statementOf(b)}\n\nWhich of them is correct?`;

/** Two statements of a true/false template to judge together: only I, only II, both or neither. */
export function pairMcq(source: Template<TfQuestion>, change: Change = {}): Template<McqQuestion> {
  const draw = (seed: number) => buildQuestion(source, seed).question as TfQuestion;
  /** The first statement, with the first of eight further draws that tests another point. */
  const drawPair = (drawn: number): [TfQuestion, TfQuestion] | null => {
    const a = draw(8 * drawn);
    if (a.prompt.tables) return null;
    for (let i = 1; i <= 8; i++) {
      const b = draw(8 * drawn + 7919 * i);
      if (!b.prompt.tables && !alike(a, b)) return [a, b];
    }
    return null;
  };
  const isRight = (a: TfQuestion, b: TfQuestion) => (o: (typeof PAIR_OPTIONS)[number]) => o.first === a.answer && o.second === b.answer;
  return {
    ...meta(source, 'pair', { difficulty: 'complex', ...change }),
    generate(rng, ctx) {
      const pair = drawPair(ctx.seed * 100 + ctx.attempt);
      if (pair === null) return null;
      const [a, b] = pair;
      const [ea, eb] = [a.errors[0], b.errors[0]];
      const right = PAIR_OPTIONS.find(isRight(a, b));
      if (!ea || !eb || !right) return null;
      const keyIsFirst = rng.bool();
      const errors = PAIR_OPTIONS.filter((o) => o !== right).map((o): CommonError<OptionId> => {
        const missedFirst = o.first !== a.answer;
        const missedSecond = o.second !== b.answer;
        if (missedFirst && missedSecond) return err(o.id, 'Misjudged both statements.', `Statement I: ${ea.why} Statement II: ${eb.why}`);
        const [n, e] = missedFirst ? ['I', ea] : ['II', eb];
        return err(o.id, `On statement ${n}: ${e.mistake}`, e.why, missedFirst === keyIsFirst ? true : undefined);
      });
      const verdict = (n: string, q: TfQuestion) => `Statement ${n} is ${q.answer ? 'correct' : 'wrong'}. ${q.reason}`;
      return {
        prompt: { text: pairPrompt(a, b) },
        conventions: [...new Set([...a.conventions, ...b.conventions])],
        hints: ['Judge each statement on its own, then find the option that matches both verdicts.', ...a.hints.slice(0, 1)],
        working: [
          { title: 'Statement I', text: a.reason },
          { title: 'Statement II', text: b.reason },
        ],
        explanation: `${verdict('I', a)} ${verdict('II', b)}`,
        options: PAIR_OPTIONS.map(({ id, text }) => ({ id, text })),
        answer: right.id,
        errors,
      };
    },
    verify(q) {
      return rebuilt(q, (drawn) => {
        const pair = drawPair(drawn);
        if (pair === null) return false;
        const [a, b] = pair;
        return pairPrompt(a, b) === q.prompt.text && source.verify(a) && source.verify(b) && PAIR_OPTIONS.find(isRight(a, b))?.id === q.answer;
      });
    },
  };
}

// ---------------------------------------------------------------- a topic's list

/**
 * The templates a Foundation topic offers, from everything it is written from (`own`): its multiple-choice templates,
 * the twins of its numeric templates, the entry and statement-pair forms asked for, and the few templates in `typed`
 * that are also worth answering in their own form. An `own` template named nowhere is only a source for the others.
 */
export function examTemplates(
  own: Template[],
  p: { typed: readonly string[]; noTwin?: readonly string[]; entries?: Record<string, Difficulty>; pairs?: Record<string, Difficulty> },
): Template[] {
  const find = <Q extends EntryQuestion | TfQuestion>(id: string, kind: Q['kind']) => {
    const t = own.find((x) => x.id === id);
    if (t?.kind !== kind) throw new Error(`examTemplates: ${id} is not a ${kind} template of this topic`);
    return t as unknown as Template<Q>;
  };
  const unknown = p.typed.filter((id) => !own.some((t) => t.id === id && t.kind !== 'mcq'));
  if (unknown.length > 0) throw new Error(`examTemplates: no such template to type: ${unknown.join(', ')}`);
  return [
    ...own.filter((t) => t.kind === 'mcq' || p.typed.includes(t.id)),
    ...mcqTwins(own, p.noTwin),
    ...Object.entries(p.entries ?? {}).map(([id, difficulty]) => entryMcq(find<EntryQuestion>(id, 'entry'), { difficulty })),
    ...Object.entries(p.pairs ?? {}).map(([id, difficulty]) => pairMcq(find<TfQuestion>(id, 'tf'), { difficulty })),
  ];
}
