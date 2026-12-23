/** M01 templates that are built from parts or figures: who is principal and agent, and the total of agency costs. */
import { rich, table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { formatRupees } from '@/engine/math/money';
import type { Template } from '../api';
import { fill, readBack } from '../L/law.shared';
import { cellsOf, numericMcq, readNumber, RUPEES, shows } from '../shared/objective';
import { RELATIONS } from './M01.banks';
import { answerText, cast, COMPANIES, err, numericMeta, withRetries, type McqBody } from './M01.shared';
import { textMcq } from '../shared/objective';

const ROLE_ASK = 'In the language of agency theory, who is the principal and who is the agent?';
const roles = (p: string, a: string) => `Principal: ${p}; agent: ${a}`;

export const agencyRolesTemplate: Template<McqQuestion> = {
  ...numericMeta('M01', 'agency-roles', 'c5', 'easy'),
  generate(rng): McqBody | null {
    const [text, p, a, other] = rng.pick(RELATIONS);
    const why = `The principal is the one for whom the work is done, here ${p}. The agent does it for the principal, here ${a}.`;
    return textMcq(rng, {
      prompt: { text: `${fill(text, cast(rng))}\n\n${ROLE_ASK}` },
      conventions: [],
      hints: ['Ask who gives the task and who acts for that person.'],
      working: [{ title: 'Reasoning', text: why }],
      explanation: why,
      correct: roles(p, a),
      errors: [
        err(roles(a, p), 'Swapped the two roles.', why, true),
        err(roles(p, other), 'Took an outsider for the agent.', `An outsider, here ${other}, does not act for the principal.`),
        err(roles(other, a), 'Took an outsider for the principal.', `An outsider, here ${other}, did not give the task to the agent.`),
      ],
    });
  },
  verify(q) {
    const text = q.prompt.text.slice(0, -`\n\n${ROLE_ASK}`.length);
    const row = RELATIONS.filter((r) => readBack(r[0], text) !== null);
    return row.length === 1 && row[0] !== undefined && answerText(q) === roles(row[0][1], row[0][2]);
  },
};

const MONITOR_HEADS = ['Fee paid by the owners for an independent audit', 'Fees of independent directors who watch the managers'] as const;
const BOND_HEADS = ['Guarantee bond paid for by the manager', 'Cost borne by the manager to report to the owners'] as const;
const LOSS_HEAD = 'Owners’ loss from decisions that still differ from their best choice';
const ORDINARY_HEADS = ['Raw material used', 'Electricity for machines', 'Freight on goods sold'] as const;
const RULE = 'Agency cost = monitoring cost + bonding cost + residual loss.';

export const agencyCostTemplate: Template<McqQuestion> = {
  ...numericMeta('M01', 'agency-cost-total', 'c6', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const m = rng.step(40000, 180000, 5000);
    const b = rng.step(10000, 60000, 5000);
    const l = rng.step(30000, 150000, 5000);
    const x = rng.step(50000, 250000, 5000);
    const total = m + b + l;
    const heads: [string, number][] = [[rng.pick(MONITOR_HEADS), m], [rng.pick(BOND_HEADS), b], [LOSS_HEAD, l], [rng.pick(ORDINARY_HEADS), x]];
    return numericMcq(rng, {
      prompt: rich(`These amounts for the year relate to ${rng.pick(COMPANIES)}, which is run by a hired manager. What is the total agency cost?`, [
        table(['Item', 'Amount'], rng.shuffle(heads).map(([h, n]) => [h, formatRupees(n)])),
      ]),
      conventions: [RULE],
      hints: ['Leave out any cost that would exist even if the owners ran the business themselves.'],
      working: [
        { title: 'Parts', text: `Monitoring ${formatRupees(m)}, bonding ${formatRupees(b)}, residual loss ${formatRupees(l)}` },
        { title: 'Total', text: `${formatRupees(m)} + ${formatRupees(b)} + ${formatRupees(l)} = ${formatRupees(total)}` },
      ],
      explanation: `The three parts add up to ${formatRupees(total)}. The remaining item is an ordinary business cost.`,
      answer: total,
      errors: [
        err(m + b, 'Left out the residual loss.', 'The loss that remains after checks is part of agency cost.', true),
        err(m + l, 'Left out the bonding cost.', 'What the manager bears to assure the owners also counts.'),
        err(total + x, 'Added an ordinary business cost.', 'That cost does not arise from a clash of interest.'),
        err(b + l, 'Left out the monitoring cost.', 'What the owners spend on watching the manager counts.'),
        err(m, 'Counted the monitoring cost alone.', 'Bonding cost and residual loss are also parts of the total.'),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const part = (heads: readonly string[]) => {
      for (let r = 0; r < 4; r++) if (heads.includes(cellsOf(q, r)[0] ?? '')) return readNumber(cellsOf(q, r)[1]);
      return NaN;
    };
    return shows(q, part(MONITOR_HEADS) + part(BOND_HEADS) + part([LOSS_HEAD]));
  },
};
