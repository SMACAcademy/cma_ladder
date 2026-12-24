import { toDecimals } from '@/engine/math/round';
import type { McqQuestion, NumericQuestion } from '@/content/types';
import { formatRupees } from '@/engine/math/money';
import { buildQuestion, type Template } from '../api';
import { answerText, asShown, figureMcq } from './objective';

const NUMBER = /\d[\d,]*(?:\.(\d+))?/;

/** Writes other figures the way `display` writes the answer: same symbol, unit, words and decimals. Null when it has no single figure. */
function writerFor(display: string): { dp: number; text: (n: number) => string } | null {
  const m = NUMBER.exec(display);
  if (!m) return null;
  const before = display.slice(0, m.index);
  const after = display.slice(m.index + m[0].length);
  if (/\d/.test(after) || /[-−]$/.test(before)) return null;
  const dp = (m[1] ?? '').length;
  const figure = (n: number) => {
    const [whole, part] = toDecimals(asShown(n, dp), dp).split('.');
    const grouped = formatRupees(Number(whole)).replace(/^₹ /, '');
    return part === undefined ? grouped : `${grouped}.${part}`;
  };
  return { dp, text: (n) => `${before}${figure(n)}${after}` };
}

/**
 * The multiple-choice form of a numeric template, for the Foundation papers, whose exam is wholly multiple choice:
 * the same question with the answer and three of its listed mistakes as options, each still named with its reason.
 * The mistake marked `key` is always shown (or the first listed when none is). A seed whose mistakes do not leave
 * three believable, distinct figures is rejected, so check the reject rate with the harness.
 *
 * Both forms count towards the same concept. The numeric form stays the better practice: it cannot be guessed.
 */
export function asMcq(source: Template<NumericQuestion>, change: Partial<Pick<Template, 'id' | 'difficulty' | 'version'>> = {}): Template<McqQuestion> {
  const twin: Template<McqQuestion> = {
    id: change.id ?? `${source.id}-mcq`,
    topicId: source.topicId,
    conceptId: source.conceptId,
    kind: 'mcq',
    difficulty: change.difficulty ?? source.difficulty,
    version: change.version ?? source.version,
    marks: 1,
    generate(rng, ctx) {
      const { question } = buildQuestion(source, ctx.seed * 100 + ctx.attempt);
      const q = question as NumericQuestion;
      const w = writerFor(q.display);
      if (!w || q.answer <= 0) return null;
      const errors = q.errors.some((e) => e.key === true) ? q.errors : q.errors.map((e, i) => (i === 0 ? { ...e, key: true as const } : e));
      return figureMcq(rng, {
        prompt: q.prompt,
        conventions: q.conventions,
        hints: q.hints,
        working: q.working,
        explanation: q.explanation,
        answer: q.answer,
        errors,
        format: { dp: w.dp, text: w.text, signed: false, roundingNote: 'Figures in the options are rounded as shown.' },
      });
    },
    // The source question is rebuilt from the printed seed and must pass its own check and print the same prompt and answer.
    verify(q) {
      const seed = Number(q.id.split(':').at(-1));
      for (let attempt = 0; attempt < 20; attempt++) {
        const base = buildQuestion(source, seed * 100 + attempt).question as NumericQuestion;
        if (JSON.stringify(base.prompt) !== JSON.stringify(q.prompt)) continue;
        return source.verify(base) && answerText(q) === writerFor(base.display)?.text(base.answer) && new Set(q.options.map((o) => o.text)).size === 4;
      }
      return false;
    },
  };
  return twin;
}

/** The numeric templates of a topic as multiple choice, but for the ids in `except`, whose mistakes leave too few options. */
export function mcqTwins(templates: Template[], except: readonly string[] = []): Template[] {
  const unknown = except.filter((id) => !templates.some((t) => t.id === id));
  if (unknown.length > 0) throw new Error(`mcqTwins: no such template: ${unknown.join(', ')}`);
  return templates.filter((t) => t.kind === 'numeric' && !except.includes(t.id)).map((t) => asMcq(t as Template<NumericQuestion>));
}
