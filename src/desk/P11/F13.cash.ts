/** F13.d3: working capital rises and the bank balance falls: funds from operations, cash from operations, and the reason. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, figure, given, inr, num, pickFirm, rupeeCheck, statement, step, unitsFor } from './F10.kit';

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const t = 5000;
  const k = (a: number, b: number) => t * rng.int(a, b);
  const [profit, depreciation, loss, van, drawn] = [k(60, 100), k(8, 20), k(1, 6), k(20, 50), k(15, 30)];
  const [dStock, dDebtors, dCreditors] = [k(25, 50), k(25, 50), k(3, 12)];
  const sold = k(2, 7);
  const ffo = profit + depreciation + loss;
  const up = ffo + sold - van - drawn;
  const cash = ffo - dStock - dDebtors + dCreditors;
  const fall = -(cash + sold - van - drawn);
  const [s0, d0, c0] = [k(40, 70), k(30, 60), k(30, 50)];
  const b0 = fall + k(2, 12);
  if (cash < 30_000 || fall < 40_000 || up < 60_000 || dStock === dDebtors) return null;
  const bigger = dStock > dDebtors ? 'stock' : 'debtors';

  return {
    prompt: {
      text: `The owner of ${firm} is puzzled: “My accountant says that funds rose this year, yet the bank balance is almost gone. Who is right?”\n\nNet profit was ${inr(profit)}, after depreciation of ${inr(depreciation)} and a loss of ${inr(loss)} on an old van. The old van was sold for ${inr(sold)}, a new one was bought for ${inr(van)}, and the owner drew ${inr(drawn)}.\n\n(a) Find the funds from operations.\n(b) Find the change in working capital from the balances, and agree it with the flows.\n(c) Find the cash from operations, and explain the fall in the bank balance.\n(d) Answer the owner in three or four lines, with one piece of advice.`,
      tables: [given('Balances', ['31 March 2026', '31 March 2027'], [['Stock', s0, s0 + dStock], ['Debtors', d0, d0 + dDebtors], ['Bank', b0, b0 - fall], ['Creditors', c0, c0 + dCreditors]])],
    },
    conventions: ['Funds mean working capital. No tax falls on the business itself, and the vans were paid for in cash.'],
    checkpoints: [
      rupeeCheck('ffo', 'Funds from operations', ffo, 'Add back the charges that moved no working capital in trading.'),
      rupeeCheck('up', 'Rise in working capital', up, 'Compare current assets less creditors in the two years.'),
      rupeeCheck('cash', 'Cash from operations', cash, 'Take the changes in stock, debtors and creditors into the funds from operations.', (o) => (o.ffo ?? 0) + cash - ffo),
      rupeeCheck('fall', 'Fall in the bank balance', fall, 'Cash from operations and the old van, less the new van and the drawings.', (o) => van + drawn - sold - (o.cash ?? 0)),
    ],
    answer: [
      { text: `**(a) Funds from operations**\n${num(profit)} + ${num(depreciation)} + ${num(loss)} = ${inr(ffo)}.` },
      { text: '**(b) Change in working capital**', tables: [
        statement('Working capital', ['31 March 2026', '31 March 2027'], [['Stock', s0, s0 + dStock], ['Debtors', d0, d0 + dDebtors], ['Bank', b0, b0 - fall], ['Less: Creditors', -c0, -(c0 + dCreditors)], ['**Working capital**', s0 + d0 + b0 - c0, s0 + d0 + b0 - c0 + up]]),
        statement('Agreed with the flows of the year', ['₹'], [['Funds from operations', ffo], ['Old van sold', sold], ['New van bought', -van], ['Drawings', -drawn], ['**Rise in working capital**', up]]),
      ] },
      { text: '**(c) Cash from operations, and the bank balance**', tables: [statement('From funds to cash', ['₹'], [
        ['Funds from operations', ffo], ['Less: Rise in stock', -dStock], ['Less: Rise in debtors', -dDebtors], ['Add: Rise in creditors', dCreditors], ['**Cash from operations**', cash], ['Old van sold', sold], ['New van bought', -van], ['Drawings', -drawn], ['**Fall in the bank balance**', -fall],
      ])] },
      { text: `**(d) Answer to the owner**\nBoth are right. Funds rose by ${inr(up)}, because working capital includes stock and debtors. Cash fell by ${inr(fall)}, because stock took ${inr(dStock)} and debtors took ${inr(dDebtors)}. The trade earns well, but its earnings lie ${bigger === 'stock' ? 'mostly in goods on the shelf' : 'mostly in unpaid bills'}.\n**Advice.** ${bigger === 'stock' ? 'Buy less until the stock has come down, and clear slow goods.' : 'Collect the old bills first, and set a limit on the credit of each customer.'} Hold back the drawings until cash recovers. First check whether the rise is seasonal or comes from a growing trade.` },
    ],
    guide: [
      step(1, `Funds from operations of ${inr(ffo)}`),
      step(1, `Rise in working capital of ${inr(up)} from the balances`),
      step(1, 'The same rise shown by the flows of the year'),
      step(1, `Cash from operations of ${inr(cash)}`),
      step(0.5, 'Stock, debtors and creditors each taken the right way'),
      step(1, `Fall in the bank balance of ${inr(fall)} explained`),
      step(1, 'Answer that both are right, with stock and debtors named as the reason'),
      step(0.5, 'One piece of advice that fits the figures'),
    ],
    watch: [
      'The loss on the old van is added back, and the price of the van is a flow by itself.',
      'A rise in creditors helps cash, though it lowers working capital.',
      'In (d) use the figures. “Funds are not cash” alone does not show where the money went.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [profit = NaN, dep = NaN, loss = NaN, sold = NaN, van = NaN, drawn = NaN] = [...s.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] as string).replace(/,/g, '')));
  const d = (l: string) => figure(s, l, 2) - figure(s, l, 1);
  const up = d('Stock') + d('Debtors') + d('Bank') - d('Creditors');
  // Cash from operations is worked back from the bank here.
  const cash = d('Bank') + van + drawn - sold;
  return profit + dep + loss + sold - van - drawn === up && agrees(s, { ffo: profit + dep + loss, up, cash, fall: -d('Bank') });
}

export const cashUnit = unitsFor('F13')(3, 'More funds and less cash', 'Funds from operations, cash from operations, and an answer to an owner whose bank balance is almost gone', { build, verify });
