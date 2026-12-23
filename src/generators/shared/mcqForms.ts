import type { CommonError, Difficulty, EntryLine, EntryQuestion, McqQuestion, OptionId, TfQuestion } from '@/content/types';
import { formatRupees } from '@/engine/math/money';
import { buildQuestion, type Template } from '../api';
import type { Rng } from '../rng';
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

type EntryMistake = CommonError<EntryLine[]>;

const keyOf = (lines: EntryLine[]) => lines.map((l) => `${l.side} ${l.account} ${l.amount}`).sort().join('; ');

const plain = ({ value, mistake, why }: EntryMistake): EntryMistake => ({ value, mistake, why });

/** The same wrong entry with its two sides exchanged: two slips in one. */
const alsoReversed = ({ value, mistake, why }: EntryMistake): EntryMistake =>
  err(swapped(value), `Made two slips: ${mistake.charAt(0).toLowerCase()}${mistake.slice(1).replace(/\.$/, '')}, then exchanged the debit and the credit.`, why);

/**
 * Three wrong entries for the options. An entry shown together with its own reversal must not give the answer away, so
 * the reversed pair is drawn evenly from three patterns: the right entry and its reversal; a wrong entry and its
 * reversal; both pairs. Where the source lists enough other mistakes, a fourth pattern has no reversed pair at all. The
 * right entry is never the only one with its number of lines when the mistakes allow it. The commonest mistake is kept
 * unless it is the reversal itself, which then gives way to a reversed wrong entry in a part of the seeds.
 */
function wrongEntries(rng: Rng, q: EntryQuestion, more: EntryMistake[]): EntryMistake[] | null {
  const rightKey = keyOf(q.answer);
  const reversedKey = keyOf(swapped(q.answer));
  const listed: EntryMistake[] = [];
  for (const e of [...q.errors, ...more]) {
    if (keyOf(e.value) !== rightKey && !listed.some((x) => keyOf(x.value) === keyOf(e.value))) listed.push(e);
  }
  const reversal = listed.find((e) => keyOf(e.value) === reversedKey)
    ?? err(swapped(q.answer), 'Reversed the debit and the credit.', `The debit goes to ${names(q.answer, 'dr')} and the credit to ${names(q.answer, 'cr')}.`);
  const others = listed.filter((e) => e !== reversal);
  const known = new Set([rightKey, reversedKey, ...others.map((e) => keyOf(e.value))]);
  const key = others.find((e) => e.key === true);
  const twos = others.flatMap((e, i) => others.slice(i + 1).map((f) => [e, f]));
  const threes = others.flatMap((e, i) => others.slice(i + 1).flatMap((f, j) => others.slice(i + j + 2).map((g) => [e, f, g])));

  const patterns: EntryMistake[][][] = [
    twos.map((two) => [reversal, ...two]),
    others.flatMap((e) => others.filter((f) => f !== e).map((f) => [e, alsoReversed(e), f])),
    others.map((e) => [reversal, e, alsoReversed(e)]),
    threes,
  ].map((sets) =>
    sets.filter((set) => {
      const made = set.filter((e) => e !== reversal && !listed.includes(e));
      return (key === undefined || set.includes(key)) && made.every((e) => !known.has(keyOf(e.value)));
    }),
  );
  const sameLength = (set: EntryMistake[]) => set.some((e) => e.value.length === q.answer.length);
  const usable = patterns.map((sets) => sets.filter(sameLength)).filter((sets) => sets.length > 0);
  const left = usable.length > 0 ? usable : patterns.filter((sets) => sets.length > 0);
  if (left.length === 0) return null;
  const set = rng.pick(rng.pick(left));
  const lead = set.find((e) => e.key === true) ?? set.find((e) => e !== reversal && listed.includes(e)) ?? set[0];
  return set.map((e) => (e === lead ? { ...plain(e), key: true as const } : plain(e)));
}

/** Instructions to write an entry, each with the question that takes its place. The first that fits is used. */
const ASKED: [RegExp, string][] = [
  [/Pass the journal entry the firm makes to record it\./, 'Which journal entry does the firm make to record it?'],
  [/Pass the journal entry to rectify (it|the error below)\./, 'Which journal entry rectifies $1?'],
  [/(?:Pass|Record) (?:one|the) (journal entry|closing entry|entry) that ([^.\n]*)\.$/, 'Which $1 $2?'],
  [/Pass the ((?:journal |adjusting |closing )?entry)((?: [^.\n]*)?)\.$/, 'Which is the right $1$2?'],
  [/Show the debits and credits that posting this book makes in the ledger, as one entry\.$/, 'Which entry shows what posting this book does in the ledger?'],
  [/Show the ([^.\n]*) as one entry\.$/, 'Which entry shows the $1?'],
  [/(?:Pass|Journalise|Record)[^.\n]*? (?:in the books of|journal entry of) ([^\n]+)\.$/, 'Which journal entry is right in the books of $1?'],
  [/Record the journal entry\.$/, 'Which is the right journal entry?'],
  [/\bJournalise the ([^.\n]*)\.$/, 'Which journal entry records the $1?'],
  [/\bjournalise the ([^.\n]*)\.$/, 'which journal entry records the $1?'],
];

/** Turns the closing instruction to write an entry into a question; any other prompt gets a question added. */
function askWhich(text: string): string {
  const fits = ASKED.find(([re]) => re.test(text));
  return fits ? text.replace(fits[0], fits[1]) : `${text}\n\nWhich entry is right?`;
}

/** Which of four entries is right: the answer of an entry template and three wrong entries made from its listed mistakes. */
export function entryMcq(source: Template<EntryQuestion>, change: Change & { maxLines?: number; more?: (q: EntryQuestion) => CommonError<EntryLine[]>[] } = {}): Template<McqQuestion> {
  const maxLines = change.maxLines ?? 4;
  const promptOf = (q: EntryQuestion) => ({ ...q.prompt, text: askWhich(q.prompt.text) });
  return {
    ...meta(source, 'mcq', change),
    generate(rng, ctx) {
      const q = buildQuestion(source, ctx.seed * 100 + ctx.attempt).question as EntryQuestion;
      if (q.answer.length > maxLines) return null;
      const wrong = wrongEntries(rng, q, change.more?.(q) ?? []);
      if (wrong === null) return null;
      return textMcq(rng, {
        prompt: promptOf(q),
        conventions: q.conventions.filter((c) => !/accounts offered/.test(c)),
        hints: q.hints,
        working: q.working,
        explanation: q.explanation,
        correct: entryText(q.answer),
        errors: wrong.map((e) => ({ ...e, value: entryText(e.value) })),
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
