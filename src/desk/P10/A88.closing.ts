/** A88.d3: closing a division and an onerous contract: what the accountant provided for, what is right, and the corrected profit. */
import { onerousProvision } from '@/engine/accounting/provisions';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { given, grab, money, pickCompany, statement, working } from './company.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const P = {
  leave: 'Payments to workers who will leave',
  adviser: 'Fee of the firm that will take the machines apart',
  train: 'Training of workers who move to other divisions',
  software: 'New software for the divisions that go on',
  loss: 'Expected losses of the division until it closes',
} as const;

function build(rng: Rng): DeskSheet | null {
  const who = pickCompany(rng);
  const x = (a: number, b: number) => 10_000 * rng.int(a, b);
  const [leave, adviser, train, software, loss] = [x(60, 180), x(10, 40), x(15, 50), x(12, 45), x(30, 90)];
  const second = x(50, 120);
  const keepIt = rng.bool();
  const [price, share] = [x(80, 200), x(5, 20)];
  const shortfall = x(12, 40);
  const cost = price + shortfall - share;
  const penalty = keepIt ? shortfall + x(3, 15) : shortfall - x(3, 9);
  const contract = onerousProvision({ benefit: price, cost: cost + share, penalty });
  const closing = leave + adviser;
  const right = closing + contract;
  const booked = closing + train + software + loss + second;
  const profit = x(300, 900);
  const correct = profit + booked - right;
  if (!clean(penalty, contract, booked, cost, correct) || shortfall <= share + 10_000 || cost <= price) return null;
  return {
    prompt: {
      text: `${who} follows Ind AS. Its draft profit before tax for 2026-27 is ${inr(profit)}. The accountant asks you to check the provisions for three matters.\n\n(i) On 10 March 2027 the company told its workers of a detailed plan to close one of its divisions by August 2027. The accountant provided for all costs listed below.\n(ii) On 28 March 2027 the board decided to close a second division, at a cost of ${inr(second)}. The workers were told on 20 April 2027. The accountant provided for this sum.\n(iii) A contract to supply pumps will still bring in ${inr(price)}. Materials and wages for it will cost ${inr(cost)}. Its share in the depreciation of machines that are used for several contracts is ${inr(share)}. The penalty for giving it up is ${inr(penalty)}. The accountant provided nothing, as the contract has not been given up.\n\nFind the provisions that Ind AS 37 asks for, with reasons, and the correct profit before tax.`,
      tables: [given([[P.leave, leave], [P.adviser, adviser], [P.train, train], [P.software, software], [P.loss, loss]], ['First division', '₹'])],
    },
    conventions: ['The machines are not impaired. Leave out discounting.', 'The machines of the first division are taken apart only because it closes.'],
    checkpoints: [
      money('closing', '(i) Provision for closing the first division', closing, 'Take the direct costs of the closing. Leave out what serves the divisions that go on.'),
      money('short', '(iii) Loss if the contract is kept', shortfall, 'All costs that relate directly to the contract count, a share in other direct costs too.'),
      money('contract', '(iii) Provision for the contract', contract, 'Compare that loss with the penalty.', keepIt ? (o) => Math.min(o.short ?? 0, penalty) : undefined),
      money('right', 'Provisions that Ind AS 37 asks for', right, 'Add the three matters. One of them needs nothing.', (o) => (o.closing ?? 0) + (o.contract ?? 0)),
      money('profit', 'Correct profit before tax', correct, 'Take back what the accountant charged, and charge what is right.', (o) => profit + booked - (o.right ?? 0)),
    ],
    answer: [
      {
        text: `**(i) First division**\nThe plan was detailed, and the workers were told before the year-end. So there is a constructive obligation. Only direct costs that the closing makes necessary are provided for: ${num(leave)} + ${num(adviser)} = **${inr(closing)}**.\n- Training and software serve the divisions that go on.\n- Future losses come from no past event.`,
      },
      {
        text: `**(ii) Second division**\nOn 31 March 2027 only the board knew. Nobody else could expect the closing, so nothing is provided. The decision is disclosed in the notes if it is material.`,
      },
      {
        text: `**(iii) Contract**\nCost of fulfilling it: ${num(cost)} + ${num(share)} = ${inr(cost + share)}. Loss if it is kept: ${num(cost + share)} − ${num(price)} = ${inr(shortfall)}. Penalty: ${inr(penalty)}. The provision is the lower of the two: **${inr(contract)}**.`,
      },
      {
        text: '**Statement of provisions**',
        tables: [
          working(`${who} on 31 March 2027`, ['Matter', 'Provided ₹', 'Right ₹'], [
            ['(i) Workers who leave', leave, leave],
            ['(i) Taking the machines apart', adviser, adviser],
            ['(i) Training', train, 0],
            ['(i) Software', software, 0],
            ['(i) Losses until August', loss, 0],
            ['(ii) Second division', second, 0],
            ['(iii) Contract', 0, contract],
            ['**Total**', booked, right],
          ]),
          statement('Correct profit', [['Draft profit before tax', profit], ['Add: Provisions made by the accountant', booked], ['Less: Provisions that are right', -right], ['**Correct profit before tax**', correct]]),
        ],
      },
    ],
    guide: [
      step(1, 'First division: detailed plan told to the workers in time, so a duty exists'),
      step(1, `Direct costs of ${inr(closing)} provided for`),
      step(1, 'Training, software and future losses left out, with reasons'),
      step(1, 'Second division: nothing provided, as the decision was not known on 31 March'),
      step(1, `Contract: share in depreciation included, loss of ${inr(shortfall)}`),
      step(1, `Lower of loss and penalty: ${inr(contract)}`),
      step(1, `Correct profit of ${inr(correct)}`),
    ],
    watch: [
      'What was told to the workers in April does not help. The test is made on 31 March.',
      'Look at the penalty even if the company means to complete the contract. The provision is the least that it cannot avoid.',
      'Both the draft charge and the right charge change profit. Add back the first before you deduct the second.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const f = (k: keyof typeof P) => figure(s, P[k]);
  const closing = f('leave') + f('adviser');
  const short = g(/wages for it will cost ₹ ([\d,]+)/) + g(/several contracts is ₹ ([\d,]+)/) - g(/bring in ₹ ([\d,]+)/);
  const contract = Math.min(short, g(/giving it up is ₹ ([\d,]+)/));
  return agrees(s, { closing, short, contract, right: closing + contract, profit: g(/2026-27 is ₹ ([\d,]+)/) + f('train') + f('software') + f('loss') + g(/at a cost of ₹ ([\d,]+)/) - contract });
}

export const closingUnit = unitsFor('A88')(3, 'Closing a division, and a contract at a loss', 'Provisions with reasons, and the correct profit', { build, verify });
