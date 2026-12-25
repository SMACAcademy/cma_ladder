/** K09.d4: theory. Seven lines of an assistant's note on a job, each to be judged with a reason. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Line {
  /** What the assistant wrote. */
  note: string;
  right: boolean;
  reason: string;
}

const line = (note: string, right: boolean, reason: string): Line => ({ note, right, reason });

interface Case {
  intro: string;
  lines: readonly Line[];
}

export const CASES: readonly Case[] = [
  {
    intro: 'Vaitarna Costumes is asked to make 500 costumes for a dance festival at a fixed price. It has never worked for this buyer before. An assistant has written these notes on what to charge to the job.',
    lines: [
      line('The silk was bought last year for a play that was dropped. We have no other use for it, and a shop would buy it. I charge what the shop would pay.', true, 'The sale to the shop is all that the firm gives up. The old price of the silk is sunk.'),
      line('Cotton is used on every order. The stock was bought cheaply, so I charge the old, low price.', false, 'Cotton taken for the job has to be bought again. It should be charged at the price of today.'),
      line('Our permanent cutters have two free weeks, and the job needs one of them. I charge nothing for them.', true, 'Their pay is the same with or without the job, and no other work is lost.'),
      line('The embroiderers would leave work on wedding dresses, which would then be lost. They are permanent, so I charge nothing for them.', false, 'The job takes away what the wedding dresses would earn before the embroiderers’ pay. That is an opportunity cost.'),
      line('The sewing machines are charged with a month of depreciation from the books.', false, 'That entry spreads a price paid long ago. Only a fall in sale value or extra running cost caused by the job would count.'),
      line('A supervisor must be engaged for the month. The salary is fixed, but I charge all of it.', true, 'The salary comes only with the job. A fixed cost counts if the choice brings it.'),
      line('I charge a tenth of the workshop rent, since the job takes a tenth of the floor for the month.', false, 'The rent is paid in any case, and the note names no other use for the floor. The share only moves the cost about in the books.'),
      line('The sample costume we made for the buyer cost a good deal. I add it, as the job must pay for it.', false, 'The sample is made and paid for. It is the same whether the job is taken or refused.'),
      line('A theatre would hire our spare hall for that month, but the job needs the hall. I charge the hire that we would lose.', true, 'The hire is a benefit given up through the job, although no bill will come.'),
      line('The buttons are on order for another client and will be used for that client. I do not charge them.', true, 'The job neither uses these buttons nor changes the payment for them.'),
    ],
  },
  {
    intro: 'Hemavathi Boats is asked to build a tourist boat for a lake resort at a fixed price. The yard is not full, but some of its workers are. An assistant has written these notes on what to charge to the job.',
    lines: [
      line('The engine was ordered for a buyer who has gone. The order cannot be cancelled, and we could sell the engine on. I charge its contract price, as we have not paid yet.', false, 'The maker of the engine must be paid in any case. The job takes away only what a sale of the engine would bring.'),
      line('The old ropes must be burnt under a permit that we would have to pay for. The job can use them. I give the job a credit for the permit.', true, 'The permit is not needed if the job uses the ropes, so the job saves that payment.'),
      line('The welders would work at night for overtime pay, and their day work would go on. I charge the overtime pay.', true, 'The overtime is paid only because of the job, and nothing else is lost.'),
      line('A second crane would be hired for the job. Crane hire is a fixed cost, so I leave it out.', false, 'What counts is whether the job causes the cost, not whether it is fixed. Without the job no second crane is hired.'),
      line('The shed could be let to a farmer or used to repair nets for a fee, one or the other. I charge the job with both sums.', false, 'Without the job the shed could serve only one of them. The better one alone is given up.'),
      line('The yard pays a watchman all year. I do not charge the job with any part of the pay.', true, 'The watchman is paid with or without the job.'),
      line('Head office cost is charged at 80% of wages, so I add 80%.', false, 'The rate shares out a general cost that the job does not change. Only an amount that the job adds would count.'),
      line('Resin is bought every week and now costs more than the stock in hand did. I charge the new price.', true, 'The resin used must be bought again at the price of today.'),
      line('We would finish the boat late if a storm came. Late delivery brings a penalty, but it may never fall due, so there is no need to mention it.', false, 'The penalty would come only through the job. Its size and its chance belong in the advice, even if it is not in the statement.'),
      line('Two carpenters would leave a houseboat for a week. Two casual carpenters would finish it in time. I charge the pay of the casual carpenters.', true, 'The houseboat is not lost. The job costs the firm the pay of those who take over.'),
    ],
  },
];

const numbered = (xs: readonly string[]) => xs.map((x, i) => `${i + 1}. ${x}`).join('\n');
const answerOf = (l: Line) => `**${l.right ? 'Right' : 'Wrong'}.** ${l.reason}`;

function build(rng: Rng): DeskSheet {
  const c = rng.pick(CASES);
  const rights = rng.int(2, 4);
  const chosen = rng.shuffle([...rng.shuffle(c.lines.filter((l) => l.right)).slice(0, rights), ...rng.shuffle(c.lines.filter((l) => !l.right)).slice(0, 7 - rights)]);
  return {
    prompt: { text: `${c.intro}\n\n${numbered(chosen.map((l) => l.note))}\n\nSay of each note whether it is right or wrong for a decision on the job, and why. (7 × 1 mark)` },
    conventions: ['One or two sentences for each note are enough. No sums are needed.'],
    checkpoints: [],
    answer: [{ text: numbered(chosen.map(answerOf)) }],
    guide: chosen.map((l, i) => step(1, `Note ${i + 1}: ${l.right ? 'right' : 'wrong'}, with the reason. ${l.reason}`)),
    watch: [
      'Half of each mark is for the reason. “Right” or “wrong” alone is not enough.',
      'Do not judge by names such as fixed, direct or not yet paid. Ask what the job changes.',
      'Name the kind of cost where it helps: sunk, committed, absorbed or opportunity cost.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const c = CASES.find((x) => s.prompt.text.startsWith(x.intro));
  if (!c || s.checkpoints.length !== 0 || s.guide.length !== 7 || s.guide.some((g) => g.marks !== 1)) return false;
  const notes = s.prompt.text.split('\n').filter((l) => /^\d\. /.test(l)).map((l) => l.slice(3));
  const answers = (s.answer[0]?.text ?? '').split('\n').map((l) => l.slice(3));
  return notes.length === 7 && new Set(notes).size === 7 && notes.every((x, i) => c.lines.some((l) => l.note === x && answerOf(l) === answers[i]));
}

export const notesUnit = unitsFor('K09')(4, 'Case: an assistant’s notes on a job', 'A verdict and a reason on each of seven notes', { build, verify });
