/** K27.d4: one overhead reported on units and on batches, and what each report would make the managers do. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, agrees, apart, at, eitherWay, follow, inr, num, pickFirm, pickMonth, plainCheck, rate, rupeeCheck, statement, step, tag, towards, unitsFor, way } from './K27.kit';

const unitOf = unitsFor('K27');

const JOBS = ['setting-up and first inspection', 'cleaning and refilling the machines', 'machine setting and test runs'] as const;
interface Reason { text: string; who: string; act: string }
const REASONS: Readonly<Record<'small' | 'large', readonly Reason[]>> = {
  small: [
    { text: 'The sales office promised quick delivery of many small orders.', who: 'the sales manager', act: 'Collect small orders until they fill a batch, or charge a setting-up fee for a small one.' },
    { text: 'The storekeeper had no room for whole batches, so the works ran a part of the output in half batches.', who: 'the stores manager', act: 'Compare the cost of more storage room with the cost of the extra batches.' },
  ],
  large: [
    { text: 'The works manager put several orders together and ran longer batches than the standard.', who: 'the works manager', act: 'Compare this saving with the cost of the larger stock: money tied up, storage and goods that go out of date.' },
  ],
};

function build(rng: Rng): DeskSheet | null {
  const job = rng.pick(JOBS);
  const size = rng.step(200, 1000, 100);
  const each = rng.pick([2, 2.5, 3, 4, 5, 6]);
  const perBatch = size * each;
  const planned = rng.int(24, 50);
  const fair = planned + eitherWay(rng, [2, 3, 4, 5, 6]);
  const run = fair + eitherWay(rng, [2, 3, 4, 5, 6, 8]);
  const spent = run * perBatch - eitherWay(rng, [600, 900, 1400, 1800, 2300, 3100]);
  const reason = rng.pick(run > fair ? REASONS.small : REASONS.large);
  const [units, budget] = [fair * size, planned * perBatch];
  const [expU, volU] = [budget - spent, (fair - planned) * perBatch];
  const [expB, effB] = [run * perBatch - spent, (fair - run) * perBatch];
  const total = expB + effB;
  if (!apart(expU, volU, expB, effB, total) || Math.abs(expU - expB) < 200 || Math.abs(expU - effB) < 200) return null;
  // A slip in the number of batches must never lead to the same amount by the other side of the count.
  if (Math.abs(2.1 * fair + 1 - 2 * run) < 0.05) return null;
  const half = size / 2;
  const moreUnits = fair > planned;

  return {
    prompt: {
      text: `At ${pickFirm(rng)} the cost of ${job} stands in the monthly report as a fixed overhead and is absorbed on units. The figures of ${pickMonth(rng)} are below. ${reason.text}\n\n(a) Work out the expenditure and the volume variance as the report shows them, on units.\n(b) In fact this cost rises and falls with the number of batches. Work out the expenditure variance and the efficiency variance on batches.\n(c) What would a manager conclude from each report? Say which one you would use, whom you would ask, and what you would suggest.`,
      tables: [{ head: ['Particulars', 'Budget', 'Actual'], rows: [['Units made', num(planned * size), num(units)], ['Batches', String(planned), String(run)], ['Cost', inr(budget), inr(spent)]] }],
    },
    conventions: ['The standard batch size is that of the budget. Efficiency on batches compares the batches that the output should have taken with those that were run.', AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('expU', towards('Expenditure variance on units', expU), Math.abs(expU), 'Budgeted cost against the amount spent.'),
      rupeeCheck('volU', towards('Volume variance on units', volU), Math.abs(volU), 'Units made less units budgeted, at the rate for a unit.'),
      plainCheck('fair', 'Batches that the output should have taken', fair, 'Units made ÷ standard batch size.'),
      rupeeCheck('expB', towards('Expenditure variance on batches', expB), Math.abs(expB), 'Batches that were run, at the budgeted cost of a batch, against the amount spent.'),
      rupeeCheck('effB', towards('Efficiency variance on batches', effB), Math.abs(effB), 'Batches that the output should have taken less batches run, at the budgeted cost of a batch.', (own) => Math.abs((own.fair ?? 0) - run) * perBatch),
      rupeeCheck('total', towards('Cost variance, the same in both reports', total), Math.abs(total), 'Add the two variances of one report, with their directions.', follow({ expB, effB })),
    ],
    answer: [
      {
        text: `**Workings**\nStandard batch: ${num(planned * size)} ÷ ${planned} = ${num(size)} units. A batch costs ${inr(budget)} ÷ ${planned} = ${inr(perBatch)}, or ${rate(each)} a unit. The output should have taken ${num(units)} ÷ ${num(size)} = ${fair} batches.`,
        tables: [
          statement('Two reports on the same cost', ['(a) On units', '₹', '(b) On batches', '₹'], [
            ['Expenditure', `${num(budget)} − ${num(spent)}`, tag(expU), `${run} × ${num(perBatch)} − ${num(spent)}`, tag(expB)],
            ['Volume', `(${num(units)} − ${num(planned * size)}) × ${rate(each)}`, tag(volU), '', 'None'],
            ['Efficiency', '', 'None', `(${fair} − ${run}) × ${num(perBatch)}`, tag(effB)],
            ['**Cost variance**', '', tag(total), '', tag(total)],
          ]),
        ],
      },
      {
        text: [
          '**(c) What the reports say**',
          `- **On units.** The manager sees ${way(expU)} for spending and ${way(volU)} for volume, and concludes that ${expU > 0 ? 'the department spent with care' : 'the department overspent'} and that ${moreUnits ? 'high output helped' : 'low output did the harm'}. Nothing points to the ${run} batches.`,
          `- **On batches.** A batch cost ${expB > 0 ? 'less' : 'more'} than planned (${way(expB)}), and ${run > fair ? `${run - fair} batches too many` : `${fair - run} batches fewer than the standard`} were run (${way(effB)}).`,
          `- **Use the report on batches.** Batches make this cost rise and fall, so only this report shows something that can be changed. The total of ${way(total)} is the same in both.`,
          `- **Ask ${reason.who}** about the number of batches, and the head of the department only about the cost of each batch. The facts say: ${reason.text}`,
          `- **Suggestion.** ${reason.act}${run > fair ? ` An order of ${num(half)} units run as a batch of its own costs ${inr(perBatch)} ÷ ${num(half)} = ${rate(2 * each)} a unit, twice the standard.` : ' If the stock costs less than the batches save, make the larger batch the new standard.'}`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `On units: expenditure ${way(expU)}, volume ${way(volU)}`),
      step(1, `Standard batch of ${num(size)} units, and ${fair} batches for the output`),
      step(1, `On batches: expenditure ${way(expB)}`),
      step(1, `On batches: efficiency ${way(effB)}`),
      step(0.5, `The same total of ${way(total)} in both reports`),
      step(1, 'What each report would make a manager believe'),
      step(0.5, 'The report on batches preferred, because batches drive the cost'),
      step(0.5, `The question put to ${reason.who}, not only to the department`),
      step(0.5, 'A suggestion that fits the reason given'),
    ],
    watch: [
      'Find the batches for the actual output first. The batches of the budget belong to another output.',
      'If the two reports do not end at the same total, a direction is wrong.',
      'The reason for the number of batches stands in the question. Use it in part (c).',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [bu, au, bb, ab, bc, ac] = [at(s, 0, 0, 1), at(s, 0, 0, 2), at(s, 0, 1, 1), at(s, 0, 1, 2), at(s, 0, 2, 1), at(s, 0, 2, 2)];
  const allowed = (au * bc) / bu;
  return agrees(s, {
    expU: Math.abs(bc - ac), volU: Math.abs(allowed - bc), fair: (au * bb) / bu, expB: Math.abs((ab * bc) / bb - ac), effB: Math.abs(allowed - (ab * bc) / bb), total: Math.abs(allowed - ac),
  });
}
export const batchesUnit = unitOf(4, 'One cost, two reports', 'An overhead on units and on batches, what each report suggests, and whom to ask', { build, verify });
