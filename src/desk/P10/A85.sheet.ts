/** A85.d2: a draft balance sheet that mixes up the two kinds of events: shares, stock, a dividend, a customer, and a loan with a broken covenant. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { given, grab, money, pickCompany, working } from './company.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const P = { shares: 'Listed shares, at fair value', stock: 'Closing stock', debtors: 'Trade receivables', retained: 'Retained earnings', current: 'Current liabilities', far: 'Loan, non-current part' } as const;

function build(rng: Rng): DeskSheet | null {
  const who = pickCompany(rng);
  const n = 1000 * rng.int(3, 10);
  const at = 10 * rng.int(20, 60);
  const later = at - 10 * rng.int(2, 7);
  const lot = 50_000 * rng.int(6, 20);
  const stock = 50_000 * rng.int(40, 90);
  const dividend = 50_000 * rng.int(8, 24);
  const owed = 40_000 * rng.int(8, 25);
  const pays = rng.pick([10, 20, 25, 40]);
  const bad = (owed * (100 - pays)) / 100;
  const debtors = owed + 50_000 * rng.int(30, 80);
  const part = 100_000 * rng.int(4, 10);
  const loan = part * rng.int(5, 9);
  const other = 50_000 * rng.int(20, 60);
  const retained = 50_000 * rng.int(80, 200);
  const saved = rng.bool();
  const up = n * (at - later);
  const good = retained + up + lot + dividend - bad;
  const draftCurrent = other + part + dividend;
  const current = other + (saved ? part : loan);
  if (!clean(bad, good, current)) return null;
  const c = saved
    ? { text: `On 26 March 2027 the bank agreed not to ask for the loan before 31 July 2028.`, why: `The bank gave its word by the year-end, and for more than twelve months after it. So the company had the right on 31 March to put off payment, and only the instalment of ${inr(part)} is current.` }
    : { text: `On 18 April 2027 the bank gave up this right.`, why: `On 31 March the company had no right to put off payment. What the bank agreed in April comes too late, so the whole loan of ${inr(loan)} is current.` };
  return {
    prompt: {
      text: `An assistant has prepared the extract below from the draft balance sheet of ${who} on 31 March 2027. The company follows Ind AS, and the board approved the accounts on 28 May 2027. You find the following.\n\n(i) The company holds ${num(n)} listed shares. The assistant took their price of 28 May, ${inr(later)}. On 31 March it was ${inr(at)}.\n(ii) Goods that cost ${inr(lot)} were in the store on 31 March and were destroyed by a flood on 3 May. The assistant left them out of the closing stock.\n(iii) On 20 May the board recommended a final dividend of ${inr(dividend)}. The assistant deducted it from retained earnings and put it among the current liabilities.\n(iv) A customer who owed ${inr(owed)} on 31 March went bankrupt on 11 May after a long crisis and will pay ${pays}%. The assistant did nothing, as this happened in May.\n(v) The company owes a bank ${inr(loan)}, of which ${inr(part)} is due by 31 March 2028. In January 2027 it broke a covenant, so that the bank could ask for the whole loan. ${c.text} The assistant put only the instalment among the current liabilities. Check whether this is right.\n\nCorrect the extract, with reasons.`,
      tables: [given([[P.shares, n * later], [P.stock, stock], [P.debtors, debtors], [P.retained, retained], [P.current, draftCurrent], [P.far, loan - part]], ['Draft', '₹'])],
    },
    conventions: ['Changes in the fair value of the shares go to profit or loss. Leave out tax.', 'The company will go on. The year began on 1 April 2026.'],
    checkpoints: [
      money('shares', P.shares, n * at, 'Which price counts on 31 March?'),
      money('stock', P.stock, stock + lot, 'Were the goods there on 31 March?'),
      money('bad', '(iv) Loss on the customer', bad, 'The customer had been in trouble before the year-end. Take what will not be paid.'),
      money('debtors', P.debtors, debtors - bad, 'Take the loss off the draft figure.', (o) => debtors - (o.bad ?? 0)),
      money('retained', P.retained, good, 'Every correction of an asset, and the dividend, comes back here.', (o) => retained + dividend + ((o.shares ?? 0) - n * later) + ((o.stock ?? 0) - stock) + ((o.debtors ?? 0) - debtors)),
      money('current', P.current, current, 'Take the dividend out. Then ask how much of the loan the bank could call in.'),
    ],
    answer: [
      {
        text: [
          '**1. Reasons**',
          `(i) The price moved after the year-end, so this is a non-adjusting event. ${num(n)} × ${num(at)} = ${inr(n * at)}.`,
          `(ii) The goods were there on 31 March. The flood is a non-adjusting event, and the loss of ${inr(lot)} is disclosed.`,
          `(iii) No dividend had been declared by 31 March, so there is no liability. The sum is disclosed.`,
          `(iv) The customer was in trouble on 31 March, so this is an adjusting event. Loss: ${num(owed)} × ${100 - pays}% = ${inr(bad)}.`,
          `(v) ${c.why}`,
        ].join('\n'),
      },
      {
        text: '**2. Corrected extract**',
        tables: [
          working(`Balance sheet of ${who} on 31 March 2027`, ['Line', 'Draft ₹', 'Correct ₹'], [
            [P.shares, n * later, n * at],
            [P.stock, stock, stock + lot],
            [P.debtors, debtors, debtors - bad],
            [P.retained, retained, good],
            [P.current, draftCurrent, current],
            [P.far, loan - part, saved ? loan - part : 0],
          ]),
        ],
      },
      { text: `**3. Retained earnings**\n${num(retained)} + ${num(up)} (shares) + ${num(lot)} (goods) + ${num(dividend)} (dividend) − ${num(bad)} (customer) = **${inr(good)}**.` },
      { text: `**4. Current liabilities**\n${num(draftCurrent)} − ${num(dividend)}${saved ? '' : ` + ${num(loan - part)}`} = **${inr(current)}**.` },
    ],
    guide: [
      step(1, `Shares at the price of 31 March: ${inr(n * at)}`),
      step(1, `Goods put back into stock: ${inr(stock + lot)}, and the flood disclosed`),
      step(1, 'Dividend taken out of the liabilities and disclosed'),
      step(1, `Customer: loss of ${inr(bad)} as an adjusting event`),
      step(1, `Loan: ${saved ? 'only the instalment' : 'the whole sum'} is current, with the reason`),
      step(1, `Retained earnings of ${inr(good)}, with the working`),
      step(1, `Current liabilities of ${inr(current)}`),
    ],
    watch: [
      'Each correction touches two lines. If an asset rises, retained earnings rise with it.',
      saved ? 'Look at the date of the bank’s promise and at its length. Both conditions have to be met.' : 'Older books treat a waiver of April as an adjusting event. This rule has ended for years that begin on or after 1 April 2026.',
      'The total of the balance sheet does not tell you that a loan stands in the wrong place.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const f = (k: keyof typeof P) => figure(s, P[k]);
  const shares = g(/holds ([\d,]+) listed/) * g(/On 31 March it was ₹ ([\d,]+)/);
  const [lot, dividend] = [g(/Goods that cost ₹ ([\d,]+)/), g(/dividend of ₹ ([\d,]+)/)];
  const bad = (g(/who owed ₹ ([\d,]+)/) * (100 - g(/will pay (\d+)%/))) / 100;
  const saved = s.prompt.text.includes('On 26 March 2027');
  return agrees(s, {
    shares,
    stock: f('stock') + lot,
    bad,
    debtors: f('debtors') - bad,
    retained: f('retained') + (shares - f('shares')) + lot + dividend - bad,
    current: f('current') - dividend + (saved ? 0 : f('far')),
  });
}

export const sheetUnit = unitsFor('A85')(2, 'A draft balance sheet put right', 'Shares, stock, a dividend, a customer and a loan', { build, verify });
