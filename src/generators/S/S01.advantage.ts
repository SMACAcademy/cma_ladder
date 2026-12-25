/** S01 templates on competitive advantage (c3): facts, one firm against its industry, and a choice among four firms, read from tables of returns. */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import { pickFirm } from '../C/costing.shared';
import { atTwoMarks, computedTextTemplate, err, fact, factTemplate, type Fact } from './S01.kit';

export const ADVANTAGE: Fact[] = [
  fact('A competitive advantage is always measured against others.', 'A competitive advantage is measured by the profit of the firm alone.', 'A return of 12% is a success where others earn 8%, and a weakness where others earn 18%.'),
  fact('A firm that does better than the average of its industry has a competitive advantage.', 'Only the largest firm of an industry can have a competitive advantage.', 'Size does not matter for the term. Results in comparison with others do.'),
  fact('A lead that a firm holds for many years is a sustained competitive advantage.', 'A lead that a firm holds in one good year is a sustained competitive advantage.', 'One year may be luck. The word “sustained” asks for a long time.'),
  fact('Two firms with equal results have competitive parity.', 'Two firms with equal results both have a competitive disadvantage.', 'Parity means that neither is ahead of the other.'),
  fact('A profitable firm can still have a competitive disadvantage.', 'A profitable firm cannot have a competitive disadvantage.', 'If its rivals earn clearly more, it is behind them in spite of its profit.'),
  fact('A firm can lose money and still do better than its industry.', 'A firm that loses money is always behind its industry.', 'In a slump, others may lose far more. The comparison decides.'),
  fact('An advantage comes from doing other things than rivals, or the same things in another way.', 'An advantage comes from doing the same things as rivals in the same way.', 'If nothing is different, buyers have no reason to prefer the firm.'),
  fact('An advantage lasts longer if rivals find it hard to copy.', 'An advantage lasts longer if rivals can copy it at once.', 'What all can do soon sets nobody apart.'),
  fact('Activities that support one another make an advantage harder to copy.', 'Activities that have nothing to do with one another make an advantage harder to copy.', 'A rival must then copy the whole system and not just one part of it.'),
  fact('A firm’s results may be compared with one rival or with the average of the industry.', 'A firm’s results may be compared only with its own results of last year.', 'Last year’s figures show progress, but not whether others have moved faster.'),
  fact('A rise in a firm’s return does not prove that its advantage has grown.', 'A rise in a firm’s return proves that its advantage has grown.', 'If the whole industry has risen more, the firm has fallen behind.'),
  fact('Creating more value for buyers must be weighed against what it costs.', 'Creating more value for buyers is worth any cost.', 'The advantage lies in the gap between the value and the cost of creating it.'),
];
const facts = factTemplate({ id: 'S01.true-of-advantage', conceptId: 'c3', difficulty: 'medium', about: 'competitive advantage', facts: ADVANTAGE, hints: ['Better than whom, and for how long?'] });

const YEARS = ['2022-23', '2023-24', '2024-25', '2025-26'] as const;
const SUSTAINED = 'A lead is called sustained here if the firm was ahead of the average in all four years.';
const show = (x: number) => `${toDecimals(x, 1)}%`;
const returns = (q: McqQuestion): number[][] => (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((c) => Number.parseFloat(c)));
const RETURN = 'Return means profit for the year as a percentage of capital employed.';

// ---------------------------------------------------------------- one firm against its industry

const ANSWERS = {
  sustained: 'A sustained competitive advantage',
  recent: 'An advantage gained in the last year only',
  lost: 'An advantage that was lost in the last year',
  parity: 'Competitive parity in all four years',
  behind: 'A competitive disadvantage in all four years',
} as const;
type Standing = keyof typeof ANSWERS;
/** The pattern of leads over the four years. */
const standing = (gaps: readonly number[]): Standing | null => {
  const s = gaps.map((g) => Math.sign(Math.round(g * 10))).join();
  return s === '1,1,1,1' ? 'sustained' : s === '0,0,0,0' ? 'parity' : s === '-1,-1,-1,-1' ? 'behind' : s === '-1,-1,-1,1' ? 'recent' : s === '1,1,1,-1' ? 'lost' : null;
};
const WHY: Record<Standing, readonly [mistake: string, why: string]> = {
  sustained: ['Took the firm to be ahead in every year.', 'A sustained lead needs a return above the average in each of the four years.'],
  recent: ['Took only the last year as won.', 'That would need returns below the average in the first three years and above it in the last.'],
  lost: ['Took the last year as lost.', 'That would need returns above the average in the first three years and below it in the last.'],
  parity: ['Took the firm and its industry as equal.', 'Parity needs equal returns, year by year.'],
  behind: ['Took the firm to be behind in every year.', 'A disadvantage in all years needs a return below the average each time.'],
};
/** The answer that a learner gives who watches the direction of the firm’s own figures. */
const NEAR: Record<Standing, Standing> = { sustained: 'lost', recent: 'sustained', lost: 'sustained', parity: 'sustained', behind: 'recent' };

const against = computedTextTemplate({
  id: 'S01.firm-against-its-industry',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const kind = rng.pick(['sustained', 'recent', 'lost', 'parity', 'behind'] as const);
    const start = rng.step(9, 15, 0.5);
    // Where the firm leads throughout, its own return falls; where it lags throughout, its own return rises.
    const slope = kind === 'sustained' || kind === 'lost' ? -1 : kind === 'behind' || kind === 'recent' ? 1 : rng.pick([-1, 1]);
    const industry = YEARS.map((_, i) => start + slope * i * rng.pick([0.7, 0.9, 1.1]));
    const signs = { sustained: [1, 1, 1, 1], recent: [-1, -1, -1, 1], lost: [1, 1, 1, -1], parity: [0, 0, 0, 0], behind: [-1, -1, -1, -1] }[kind];
    const firm = industry.map((x, i) => x + (signs[i] as number) * rng.step(0.6, 2.4, 0.2));
    if (Math.min(...firm, ...industry) < 3) return null;
    const near = NEAR[kind];
    const name = pickFirm(rng);
    return {
      text: `The table shows the return on capital of ${name} and the average of its industry over four years. How does ${name} stand against its industry?`,
      tables: [table(['Return on capital', ...YEARS], [[name, ...firm.map(show)], ['Industry average', ...industry.map(show)]])],
      conventions: [SUSTAINED, RETURN],
      hints: ['Compare the two figures of each year, not one year with the next.'],
      working: YEARS.map((y, i) => {
        const gap = Math.round(((firm[i] as number) - (industry[i] as number)) * 10) / 10;
        return { title: y, text: `${show(firm[i] as number)} against ${show(industry[i] as number)}: ${gap > 0 ? `ahead by ${toDecimals(gap, 1)} points` : gap < 0 ? `behind by ${toDecimals(-gap, 1)} points` : 'level'}` };
      }),
      explanation: `${ANSWERS[kind]}. An advantage is a matter of comparison: whether the firm’s own return rises or falls does not decide it.`,
      correct: ANSWERS[kind],
      errors: (Object.keys(ANSWERS) as Standing[]).filter((k) => k !== kind).map((k) => err(ANSWERS[k], WHY[k][0], WHY[k][1], k === near ? true : undefined)),
    };
  },
  check(q) {
    const [firm = [], industry = []] = returns(q);
    const kind = standing(firm.map((x, i) => x - (industry[i] as number)));
    return kind === null ? '' : ANSWERS[kind];
  },
});

// ---------------------------------------------------------------- four firms

const FOUR = [['Aruna', 'Bharani', 'Chitra', 'Dhanya'], ['Ekta', 'Falguni', 'Gauri', 'Hamsa'], ['Indu', 'Jhanvi', 'Kavya', 'Lekha'], ['Mitra', 'Navya', 'Ojas', 'Prabha']] as const;
const TRADES = ['bicycles', 'ceiling fans', 'biscuits', 'water pumps', 'umbrellas', 'wall paints', 'steel cupboards', 'school bags'] as const;

const lasting = computedTextTemplate({
  id: 'S01.which-firm-leads-for-good',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const base = rng.step(9, 13, 0.5);
    const industry = YEARS.map((_, i) => base + rng.pick([-0.4, 0, 0.4, 0.8]) + i * 0.3);
    const up = (a: number, b: number) => rng.step(a, b, 0.1);
    // Steady: ahead each year by a little. Peak: far ahead in three years, behind in one. Climber: behind, behind, then far ahead. Large riser: always behind.
    const dip = rng.int(0, 3);
    const rows = {
      steady: industry.map((x) => x + up(0.6, 1.6)),
      peak: industry.map((x, i) => (i === dip ? x - up(0.6, 1.4) : x + up(4.0, 6.0))),
      climber: industry.map((x, i) => x + [-up(4.0, 5.0), -up(2.0, 3.0), up(0.6, 1.2), up(6.5, 7.5)][i]!),
      riser: industry.map((x, i) => x - [6.0, 4.5, 3.0, 0.9][i]! + up(0, 0.3)),
    };
    if (Object.values(rows).flat().some((x) => x < 2)) return null;
    const names = rng.shuffle(rng.pick(FOUR));
    const name = { steady: names[0] as string, peak: names[1] as string, climber: names[2] as string, riser: names[3] as string };
    const order = [...names].sort();
    const kinds = Object.keys(rows) as (keyof typeof rows)[];
    const listed = order.map((nm) => kinds.find((k) => name[k] === nm) as keyof typeof rows);
    const goods = rng.pick(TRADES);
    return {
      text: `Four firms make ${goods}. Their returns on capital are shown with the average of the industry. Which firm has a **sustained** competitive advantage?`,
      tables: [table(['Return on capital', ...YEARS], [...listed.map((k) => [name[k], ...rows[k].map(show)]), ['Industry average', ...industry.map(show)]])],
      conventions: [SUSTAINED, RETURN],
      hints: ['Hold each firm against the average, year by year.', 'One year below the average is enough to break the lead.'],
      working: listed.map((k) => {
        const behind = YEARS.filter((_, i) => (rows[k][i] as number) < (industry[i] as number));
        return { title: name[k], text: behind.length === 0 ? 'Ahead of the average in all four years' : `Behind the average in ${behind.join(', ')}` };
      }),
      explanation: `${name.steady}. Its lead is small, but it holds in every year. The higher peaks of others do not last or began late.`,
      correct: name.steady,
      errors: [
        err(name.peak, 'Chose the firm with the highest average return.', 'It fell below the industry in one of the years, so its lead did not hold throughout.', true),
        err(name.climber, 'Chose the firm with the highest return in the last year.', 'It was behind the industry in the first two years. Whether its new lead lasts is still open.'),
        err(name.riser, 'Chose a firm because its own return rises every year.', 'In every year it stayed below the average of the industry.'),
      ],
    };
  },
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const all = returns(q);
    const industry = all.at(-1) ?? [];
    const ahead = rows.slice(0, -1).filter((_, r) => (all[r] as number[]).every((x, i) => x > (industry[i] as number)));
    return ahead.length === 1 ? (ahead[0]?.[0] ?? '') : '';
  },
});

export const advantageTemplates: Template[] = atTwoMarks([facts, against, lasting]);
