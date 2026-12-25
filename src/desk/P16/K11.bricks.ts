/** K11.d3: a brick works in a slump. Work on, close until trade is better, or close for good. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, plainCheck, rupeeCheck, statement } from './K09.kit';
import { agrees, inr, step, unitsFor } from './kit';

const K = 1000;

function build(rng: Rng): DeskSheet | null {
  const firm = rng.pick(['Lohitaksh Bricks', 'Matsya Bricks', 'Dhruvtara Bricks', 'Navodaya Bricks']);
  const slump = rng.int(6, 14);
  const [units, each] = [rng.int(8, 20), 500 * rng.int(1, 3)];
  const [goes, guard] = [K * rng.int(6, 16), K * rng.int(2, 6)];
  const [turn, save] = [rng.int(5, 16), K * rng.int(5, 12)];
  const fixed = save + goes + guard + units * each;
  const shut = K * rng.int(8, 35);
  const start = turn * save - shut;
  const price = each + 100 * rng.int(20, 35);
  const contribution = units * each;
  const open = fixed - contribution;
  const closed = goes + guard;
  if (turn === slump || start < 10 * K) return null;
  const [work, close] = [slump * open, slump * closed + shut + start];
  const least = Math.min(work, close);
  const months = 6 * rng.int(4, 8);
  const [leave, need] = [10 * K * rng.int(6, 20), 500 * rng.int(24, 60)];
  // Holding on needs a wide lead: the builder pays now, and the works earns years later.
  const earn = need + (rng.bool() ? 500 * rng.int(10, 32) : -500 * rng.int(2, 9));
  const [hold, end] = [months * earn - least, months * need - least];
  const sale = end + leave;
  if (hold <= 0 || end < 60 * K || Math.abs(hold - end) < 20 * K) return null;
  const wait = work < close;
  const stay = hold > end;
  const best = wait ? 'work on' : 'close until trade is better';
  // Interest is left out of the sums, so the answer must be the same with it, at 1% a month.
  const today = (month: number) => 1 / 1.01 ** month;
  const row = (n: number) => (1 - today(n)) / 0.01;
  const [workNow, closeNow] = [open * row(slump), closed * row(slump) + shut + start * today(slump)];
  const holdNow = earn * row(months) * today(slump) - Math.min(workNow, closeNow);
  if (workNow < closeNow !== wait || holdNow > end !== stay) return null;

  return {
    prompt: {
      text: [
        `Building has almost stopped in the district, and ${firm} sells only ${units} lots of bricks a month. A lot sells at ${inr(price)} and has a variable cost of ${inr(price - each)}. Fixed cost is ${inr(fixed)} a month. The owner expects the slump to last ${slump} months. The lease of the clay field runs for ${months} months after that, and then the works must close in any case, with nothing left to sell.`,
        '',
        'The owner sees three ways:',
        '',
        '1. Work on through the slump.',
        `2. Close until trade is better. Fixed cost falls to ${inr(goes)} a month, but guards cost ${inr(guard)} a month. It costs ${inr(shut)} to close the kiln and ${inr(start)} to heat it again.`,
        `3. Close for good now. A builder would pay ${inr(sale)} for the land rights and the plant. The workers would be paid ${inr(leave)} for leaving. All other cost would end. The offer holds only now.`,
        '',
        `After the slump the works should earn ${inr(earn)} a month, after all its cost.`,
        '',
        '(a) What does the firm lose over the slump if it works on, and if it closes until trade is better?',
        '(b) After how many months of slump do these two cost the same? What does that say about the choice?',
        '(c) Compare the better of the two with closing for good. Advise the owner. Which way would interest move the answer?',
        '(d) How much must the works earn in a month after the slump for it to be right to hold on? Name one point about the workers or the kiln that bears on the choice.',
      ].join('\n'),
    },
    conventions: ['Leave interest out of the sums.', 'No pay for leaving is due when the lease ends.'],
    checkpoints: [
      rupeeCheck('work', 'Loss over the slump if the works stays open', work, 'Fixed cost of a month, less contribution, times the months.'),
      rupeeCheck('close', 'Loss over the slump if it closes for the time', close, 'Cost that goes on, guards, and the two sums for the kiln.'),
      plainCheck('turn', 'Months at which the two are equal', turn, 'Divide the cost of closing and heating by what a closed month saves.'),
      rupeeCheck('hold', 'Holding on: net gain to the end of the lease', hold, 'Earnings after the slump, less the smaller loss of the slump.', (v) => months * earn - Math.min(v.work ?? 0, v.close ?? 0)),
      rupeeCheck('need', 'Monthly earnings needed after the slump', need, 'What a sale today brings, and the loss of the slump, have to be earned back over the later months.', (v) => (end + Math.min(v.work ?? 0, v.close ?? 0)) / months),
    ],
    answer: [
      {
        text: '**(a) Loss over the slump**',
        tables: [statement(`Cost of ${slump} months (₹)`, ['Work on', 'Close for the time'], [
          ['Fixed cost', slump * fixed, slump * goes],
          ['Guards', null, slump * guard],
          ['Closing and heating the kiln', null, shut + start],
          [`Less: Contribution, ${units} × ${inr(each)} a month`, slump * contribution, null],
          ['**Loss**', work, close],
        ])],
      },
      { text: `**(b) Months at which both are equal**\nA closed month saves ${inr(open)} − ${inr(closed)} = ${inr(save)}. ${inr(shut + start)} ÷ ${inr(save)} = **${turn} months**.\nThe owner expects ${slump}. ${wait ? `The slump is too short to earn back the cost of closing, so the works should **work on**.` : `The slump is long enough, so the works should **close until trade is better**.`} If the slump lasted ${wait ? 'longer' : 'less'} than ${turn} months, the answer would change.` },
      { text: `**(c) Hold on or close for good**\nHold on: ${months} × ${inr(earn)} − ${inr(least)} = **${inr(hold)}**.\nClose for good: ${inr(sale)} − ${inr(leave)} = **${inr(end)}**.\n${stay ? `The owner should hold on and ${best}. This is better by ${inr(hold - end)}. Interest speaks for closing, as the builder pays now and the works earns years later. It makes the lead smaller, but at 1% a month the owner should still hold on.` : `The owner should close for good. This is better by ${inr(end - hold)}. Interest also speaks for closing, as the builder pays now and the works earns years later. It makes the lead larger.`}` },
      { text: `**(d) Earnings needed**\n(${inr(end)} + ${inr(least)}) ÷ ${months} = **${inr(need)}** a month. The forecast is ${inr(earn)}. ${stay ? `The works can bear a fall of ${inr(earn - need)} a month in this forecast.` : `The forecast would have to rise by ${inr(need - earn)} a month.`}\nA kiln that stands cold can crack, and trained burners may find other work, so a closed works may not open again on the day that trade picks up. ${stay && !wait ? 'The owner should keep a few skilled burners on, so that the works can start again quickly.' : 'This speaks against closing for a time.'}` },
    ],
    guide: [
      step(1, `Working on loses ${inr(work)}`),
      step(1, `Closing for the time costs ${inr(close)}, with guards and kiln`),
      step(1, `Equal at ${turn} months, set against the ${slump} expected`),
      step(1, `Holding on brings ${inr(hold)} to the end of the lease`),
      step(1, `Closing for good brings ${inr(end)}, advice that follows, and interest that speaks for closing`),
      step(1, `Earnings of ${inr(need)} a month needed`),
      step(1, 'A point about workers or kiln that fits the case'),
    ],
    watch: [
      'Do not forget the guards. They are paid only while the works is closed.',
      'Compare closing for good with the whole time up to the end of the lease, not with the slump alone.',
      'The smaller loss of the slump goes into (c).',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [slump, later] = [g(/slump to last (\d+) months/), g(/runs for (\d+) months after/)];
  const each = g(/lot sells at ₹ ([\d,]+)/) - g(/variable cost of ₹ ([\d,]+)/);
  const [fixed, goes, guard, shut, start] = [g(/Fixed cost is ₹ ([\d,]+)/), g(/falls to ₹ ([\d,]+)/), g(/guards cost ₹ ([\d,]+)/), g(/costs ₹ ([\d,]+) to close/), g(/and ₹ ([\d,]+) to heat/)];
  const lossOpen = (m: number) => Array.from({ length: m }, () => fixed - g(/sells only (\d+) lots/) * each).reduce((a, b) => a + b, 0);
  const lossShut = (m: number) => m * (goes + guard) + shut + start;
  let turn = 0;
  while (lossOpen(turn) < lossShut(turn) && turn < 100) turn += 1;
  const least = Math.min(lossOpen(slump), lossShut(slump));
  const end = g(/would pay ₹ ([\d,]+)/) - g(/paid ₹ ([\d,]+) for leaving/);
  const hold = later * g(/should earn ₹ ([\d,]+)/) - least;
  return lossOpen(turn) === lossShut(turn) && agrees(s, { work: lossOpen(slump), close: lossShut(slump), turn, hold, need: (end + least) / later });
}

export const bricksUnit = unitsFor('K11')(3, 'Work on, wait, or close for good', 'Losses of a slump two ways, the months that turn the choice, and the sale of the works today', { build, verify });
