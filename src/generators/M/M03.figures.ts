/** M03 figure templates: how many managers a span of management calls for, and Graicunas’s count of relationships. */
import { rich, table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import { cellsOf, COUNT, count, numericMcq, readNumber, shows } from '../shared/objective';
import { COMPANIES, err, numericMeta, PEOPLE, withRetries, type McqBody } from './M01.shared';

export const spanManagersTemplate: Template<McqQuestion> = {
  ...numericMeta('M03', 'span-managers', 'c7', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const span = rng.int(4, 10);
    const middle = rng.int(2, span);
    const first = span * middle;
    const workers = first * span;
    const total = first + middle + 1;
    return numericMcq(rng, {
      prompt: rich(`${rng.pick(COMPANIES)} is planning its structure. Supervisors direct the workers, managers direct the supervisors, and one head directs the managers. What is the smallest number of people needed above the workers, at all levels together?`, [
        table(['Item', 'Number'], [['Workers', count(workers)], ['Most people one superior may direct', count(span)]]),
      ]),
      conventions: ['The same limit applies at every level.'],
      hints: ['Divide the workers by the span to get supervisors, then divide again.'],
      working: [
        { title: 'Supervisors', text: `${count(workers)} ÷ ${span} = ${first}` },
        { title: 'Managers', text: `${first} ÷ ${span} = ${middle}` },
        { title: 'Total', text: `${first} + ${middle} + 1 head = ${total}` },
      ],
      explanation: `The structure needs ${first} supervisors, ${middle} managers and one head, or ${total} in all. A wider span would need fewer.`,
      answer: total,
      errors: [
        err(first, 'Counted only the supervisors.', 'The supervisors need managers, and the managers need a head.', true),
        err(first + middle, 'Left out the head.', 'One person directs the managers.'),
        err(middle + 1, 'Left out the supervisors.', 'The level just above the workers also counts.'),
        err(first + span + 1, 'Took the limit as the number of managers.', 'The number of managers is the number of supervisors divided by the span.'),
        err(workers + total, 'Counted the workers too.', 'Only the levels above the workers are asked for.'),
      ],
      format: COUNT,
    });
  }),
  verify(q) {
    const w = readNumber(cellsOf(q, 0)[1]);
    const s = readNumber(cellsOf(q, 1)[1]);
    const first = w / s;
    const middle = first / s;
    return Number.isInteger(first) && middle <= s && shows(q, first + middle + 1);
  },
};

const ASKS = {
  total: 'What is the total number of relationships by the formula of Graicunas?',
  cross: 'How many cross relationships are there by the formula of Graicunas?',
  group: 'How many direct group relationships are there by the formula of Graicunas?',
} as const;

const direct = (n: number) => n;
const cross = (n: number) => n * (n - 1);
const group = (n: number) => n * (2 ** (n - 1) - 1);

export const graicunasTemplate: Template<McqQuestion> = {
  ...numericMeta('M03', 'graicunas-count', 'c7', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const kind = rng.pick(['total', 'total', 'cross', 'group'] as const);
    const n = rng.int(3, 8);
    const [d, c, g] = [direct(n), cross(n), group(n)];
    const total = d + c + g;
    const answer = kind === 'total' ? total : kind === 'cross' ? c : g;
    const errors = {
      total: [
        err(d + c, 'Left out the direct group relationships.', 'The superior also deals with subordinates in groups.', true),
        err(c + g, 'Left out the direct single relationships.', 'The superior also deals with each subordinate alone.'),
        err(d + g, 'Left out the cross relationships.', 'Subordinates also deal with one another.'),
        err(g, 'Counted only the direct group relationships.', 'Direct single and cross relationships must be added.'),
        err(n * (2 ** n + n - 1), 'Used 2 to the power n.', 'The power in the formula is n − 1.'),
      ],
      cross: [
        err(c / 2, 'Counted each pair once.', 'In the formula, A dealing with B and B dealing with A are two relationships.', true),
        err(n * n, 'Multiplied n by n.', 'Nobody has a relationship with oneself, so the formula is n × (n − 1).'),
        err(d + c, 'Added the direct single relationships.', 'Only relationships among the subordinates are asked for.'),
        err(n * (n + 1), 'Used n + 1 in place of n − 1.', 'Each subordinate deals with the others, who number n − 1.'),
        err(g, 'Gave the direct group relationships.', 'Those are between the superior and groups of subordinates.'),
      ],
      group: [
        err(n * 2 ** (n - 1), 'Forgot to take away 1 inside the bracket.', 'The formula is n × (2 to the power n − 1, less 1).', true),
        err(c, 'Gave the cross relationships.', 'Cross relationships are among the subordinates themselves.'),
        err(total, 'Gave the total of all three kinds.', 'Only the direct group kind is asked for.'),
        err(2 ** (n - 1) - 1, 'Forgot to multiply by n.', 'The bracket is multiplied by the number of subordinates.'),
      ],
    }[kind];
    return numericMcq(rng, {
      prompt: { text: `${rng.pick(PEOPLE)} heads a section of ${rng.pick(COMPANIES)} and has ${n} direct subordinates. ${ASKS[kind]}` },
      conventions: [],
      hints: ['With n subordinates: direct single = n; cross = n × (n − 1); direct group = n × (2 to the power n − 1, less 1).'],
      working: [
        { title: 'Direct single', text: `${d}` },
        { title: 'Cross', text: `${n} × ${n - 1} = ${c}` },
        { title: 'Direct group', text: `${n} × (${2 ** (n - 1)} − 1) = ${count(g)}` },
        { title: 'Total', text: `${d} + ${c} + ${count(g)} = ${count(total)}` },
      ],
      explanation: `With ${n} subordinates there are ${d} direct single, ${c} cross and ${count(g)} direct group relationships, ${count(total)} in all.`,
      answer,
      errors,
      format: COUNT,
    });
  }),
  verify(q) {
    const n = Number(/has (\d+) direct/.exec(q.prompt.text)?.[1]);
    if (q.prompt.text.endsWith(ASKS.total)) return shows(q, n * (2 ** (n - 1) + n - 1));
    if (q.prompt.text.endsWith(ASKS.cross)) return shows(q, cross(n));
    return shows(q, group(n));
  },
};
