/** K32.d4: a statement of variances that ends far from the profit in the books. Two errors, one matter of time and one item outside. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, agrees, apart, at, eitherWay, grab, inr, num, pickFirm, pickMonth, rupeeCheck, statement, step, tag, towards, unitsFor, way } from './K27.kit';

const unitOf = unitsFor('K32');
const MATERIALS = ['copper wire', 'sheet steel', 'teak wood', 'raw rubber', 'white clay'] as const;

function build(rng: Rng): DeskSheet | null {
  const material = rng.pick(MATERIALS);
  const [units, kg, kgRate] = [rng.step(1000, 3000, 100), rng.int(2, 4), rng.step(40, 90, 10)];
  // Dearer or cheaper than the standard, and more or fewer kilograms: a minus sign stands for the good direction.
  const more = eitherWay(rng, [2, 3, 4, 5]);
  const waste = eitherWay(rng, [60, 80, 100, 140, 180, 220, 260, 300]);
  const used = units * kg + waste;
  const left = rng.step(400, 1600, 100);
  const bought = used + left;
  const [idle, wage] = [rng.step(60, 240, 20), rng.step(60, 100, 10)];
  const interest = rng.step(2000, 9000, 500);
  const budget = rng.step(1_50_000, 4_00_000, 10_000);
  const v = { volume: eitherWay(rng, [8000, 12_000, 16_000, 20_000]), price: eitherWay(rng, [5000, 7000, 11_000, 14_000]), rate: eitherWay(rng, [2500, 3500, 4500]), pace: eitherWay(rng, [3200, 5400, 6600]), overheads: eitherWay(rng, [2200, 4800, 9400]) };
  const receipt = -bought * more;
  const usage = -waste * kgRate;
  const lost = -idle * wage;
  const rest = v.volume + v.price + v.rate + v.pace + v.overheads;
  const shown = budget + rest + receipt - usage;
  const right = budget + rest + receipt + usage + lost;
  const later = left * more;
  const books = right + later + interest;
  if (!apart(usage, lost, later, interest, receipt) || books < 30_000 || Math.abs(shown - books) < 3000) return null;
  const abs = Math.abs;

  return {
    prompt: {
      text: `A trainee of ${pickFirm(rng)} has led the budgeted profit of ${pickMonth(rng)} to the actual one. The statement below ends at ${inr(shown)}. The books show a profit of ${inr(books)}. The trainee wants to add a line “Other differences” and leave it at that.\n\nYou look at the records:\n- ${num(bought)} kg of ${material} were bought at ${inr(kgRate + more)}, against a standard price of ${inr(kgRate)}. ${num(used)} kg were used for ${num(units)} units, with a standard of ${kg} kg each. The books charge material at the price paid when it is used. There was none in the store at the start, and no other stock at all.\n- Operators were paid for ${num(idle)} hours of a power failure. The standard rate is ${inr(wage)} an hour. The efficiency variance is rightly worked on the hours worked. A note on the power failure lies in the file, but nothing was done with it.\n- The books hold ${inr(interest)} of interest received on a bank deposit.\n- All lines that are not touched by these points have been checked, and they are right.\n\n(a) Find the errors in the statement.\n(b) Draw up the correct statement, and lead its end to the profit in the books.\n(c) What do you say to the trainee about the line “Other differences”? Should the firm go on taking the price variance on receipt?`,
      tables: [
        {
          caption: 'The trainee’s statement',
          head: ['Line', 'Amount'],
          rows: [['Budgeted profit', inr(budget)], ['Sales margin volume', way(v.volume)], ['Sales price', way(v.price)], ['Material price, on receipt', way(receipt)], ['Material usage', way(-usage)], ['Labour rate', way(v.rate)], ['Labour efficiency', way(v.pace)], ['Fixed overheads', way(v.overheads)], ['Actual profit', inr(shown)]],
        },
      ],
    },
    conventions: [AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('usage', towards('Material usage variance', usage), abs(usage), 'Kilograms used against the standard for the units, at the standard price.'),
      rupeeCheck('idle', 'Idle time variance, adverse', -lost, 'Hours paid and not worked × standard rate.'),
      rupeeCheck('right', 'Actual operating profit in the correct statement', right, 'Put one line on its right side, and add the missing one.', (own) => shown + 2 * Math.sign(usage) * (own.usage ?? 0) - (own.idle ?? 0)),
      rupeeCheck('later', 'Price variance on the material still in the store', abs(later), 'Kilograms left × the gap between price paid and standard price.'),
      rupeeCheck('books', 'Your operating profit led to the books', books, 'Bring in what the books carry forward, and the item outside the standards.', (own) => (own.right ?? 0) + Math.sign(later) * (own.later ?? 0) + interest),
    ],
    answer: [
      {
        text: `**(a) Two errors**\n1. **Material usage is on the wrong side.** Standard: ${num(units)} × ${kg} = ${num(units * kg)} kg. Used: ${num(used)} kg, so ${num(abs(waste))} kg ${waste > 0 ? 'too many' : 'fewer than the standard'}. × ${inr(kgRate)} = ${way(usage)}, and not ${waste > 0 ? 'favourable' : 'adverse'}. This moves the end by twice the sum: ${inr(abs(2 * usage))}.\n2. **Idle time is missing.** ${num(idle)} hours × ${inr(wage)} = ${way(lost)}.\nThe material price variance is right: ${num(bought)} × ${inr(abs(more))} = ${way(receipt)}.`,
      },
      {
        text: '**(b) Correct statement**',
        tables: [
          statement('From the budget to the books (₹)', ['Amount'], [
            ['Budgeted profit', budget],
            ['Sales margin volume', tag(v.volume)],
            ['Sales price', tag(v.price)],
            ['Material price, on receipt', tag(receipt)],
            ['Material usage', tag(usage)],
            ['Labour rate', tag(v.rate)],
            ['Idle time', tag(lost)],
            ['Labour efficiency', tag(v.pace)],
            ['Fixed overheads', tag(v.overheads)],
            ['**Actual operating profit**', right],
            [`${more > 0 ? 'Add' : 'Less'}: price variance on ${num(left)} kg in the store`, abs(later)],
            ['Add: interest received', interest],
            ['**Profit in the books**', books],
          ]),
        ],
      },
      { text: `In the store: ${num(bought)} − ${num(used)} = ${num(left)} kg. The books value them at ${inr(kgRate + more)}, so ${more > 0 ? `${num(left)} × ${inr(more)} = ${inr(later)} of the dearer price has not been charged yet. It will be charged` : `the gain of ${num(left)} × ${inr(-more)} = ${inr(-later)} from the lower price is not in the books yet. It will show`} when the material is used.` },
      {
        text: [
          '**(c) Two pieces of advice**',
          `**No line “Other differences”.** It would have hidden ${inr(abs(shown - books))} in one figure. In truth there were four things in it: ${waste > 0 ? 'waste' : 'a saving'} of ${material}, a power failure, ${more > 0 ? 'dearer' : 'cheaper'} material in the store, and interest. The first two need someone to look into them.`,
          waste > 0 ? `- The waste of ${num(waste)} kg looked like a saving. The works manager should be asked about it at once.` : `- The saving of ${num(-waste)} kg looked like waste. The works manager would have been blamed for good work. Ask how it was done, so that it can be done again.`,
          '- A power failure is not the fault of the operators. But its cost must be seen, or nobody will ask what a generator would save.',
          '- A gap that remains unexplained can be the sum of large errors that cancel each other. So look for it, however small it seems.',
          `**Yes, stay with the price variance on receipt.** ${more > 0 ? `The buyer hears of the ${inr(more)} a kg when it can still be talked about with the supplier, and not months later` : `The firm sees at once that ${inr(-more)} a kg can be saved, and can buy more while the price is good`}. The drawback is one more line between the statement and the books. If the firm carried its stock at standard price, this line would go.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Usage variance of ${way(usage)}, on the wrong side in the statement`),
      step(1, `Idle time of ${way(lost)} left out`),
      step(1, `Correct operating profit of ${inr(right)}`),
      step(1, `Price variance of ${inr(abs(later))} still in the stock of the books, ${more > 0 ? 'to be added' : 'to be taken off'}`),
      step(0.5, 'Interest shown outside the operating profit'),
      step(0.5, `The way ends at ${inr(books)}`),
      step(1, 'Why a line for other differences hides causes, with facts of the case'),
      step(1, 'Reasoned advice on the price variance on receipt'),
    ],
    watch: [
      'Taking a wrong line out is not enough. It must also be put in on the other side, so its amount counts twice.',
      more > 0 ? 'The price paid was above the standard, so the books have borne less than the statement. Add the difference.' : 'The price paid was below the standard, so the books have gained less than the statement. Take the difference off.',
      'Interest is no variance. Show it after the operating profit.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [bought, paid, std, used, units, kg] = [g(/- ([\d,]+) kg of/), g(/bought at ₹ ([\d,]+),/), g(/standard price of ₹ ([\d,]+)\./), g(/([\d,]+) kg were used/), g(/used for ([\d,]+) units/), g(/standard of (\d) kg each/)];
  const usage = (used - units * kg) * std;
  const idle = g(/paid for ([\d,]+) hours/) * g(/rate is ₹ ([\d,]+) an hour/);
  const rows = s.prompt.tables![0]!.rows;
  const signed = rows.slice(1, 8).map((r, i) => at(s, 0, i + 1, 1) * (r[1]!.includes('favourable') ? 1 : -1));
  const end = at(s, 0, 0, 1) + signed.reduce((a, b) => a + b, 0);
  // The trainee's sum is right as a sum, and only the lines are wrong.
  if (end !== at(s, 0, 8, 1) || end !== g(/ends at ₹ ([\d,]+)\./) || signed[3] !== usage || usage === 0 || signed[2] !== bought * (std - paid)) return false;
  const right = end - 2 * usage - idle;
  const later = (bought - used) * (paid - std);
  const books = right + later + g(/hold ₹ ([\d,]+) of interest/);
  return books === g(/books show a profit of ₹ ([\d,]+)\./) && agrees(s, { usage: Math.abs(usage), idle, right, later: Math.abs(later), books });
}
export const agreeUnit = unitOf(4, 'The statement that will not agree', 'Two errors found, a correct statement led to the profit in the books, and advice on hidden differences', { build, verify });
