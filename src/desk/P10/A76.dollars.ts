/** A76.d2: foreign currency under Ind AS 7: a dollar account, a dollar loan, the effect of rates after the three groups, and the note on liabilities from financing. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, money, pickCompany, statement, working } from './company.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const plain = (n: number) => n.toLocaleString('en-US');
const usd = (n: number) => `US $ ${plain(n)}`;

function build(rng: Rng): DeskSheet | null {
  const k = (a: number, b: number) => 1000 * rng.int(a, b);
  const [cash0, came, repaid, paid] = [k(20, 60), k(150, 260), k(40, 80), k(4, 12)];
  const loan0 = k(150, 300);
  const r0 = rng.int(84, 87);
  const r1 = r0 + rng.int(1, 2);
  const r2 = r1 + rng.int(1, 2);
  const r3 = r2 + rng.int(1, 2);
  const machine = k(30, 70);
  const cash1 = cash0 + came - repaid - paid - machine;
  const loan1 = loan0 - repaid;
  if (cash1 < 20_000) return null;
  const inflow = came * r1;
  const outflow = { loan: repaid * r2, interest: paid * r2, machine: machine * r2 };
  const flows = inflow - outflow.loan - outflow.interest - outflow.machine;
  const effect = cash1 * r3 - (cash0 * r0 + flows);
  const loss = loan1 * r3 + outflow.loan - loan0 * r0;
  if (effect < 50_000 || flows < 0) return null;
  const who = pickCompany(rng);
  return {
    prompt: {
      text: `${who} makes carpets, sells them abroad and follows Ind AS. All its cash is in an account in US dollars, and its only borrowing is a dollar loan.\n- On 1 April 2026 the account held ${usd(cash0)} and the loan was ${usd(loan0)}. The rate was ₹ ${r0} a dollar.\n- In September 2026 customers paid ${usd(came)}. The rate was ₹ ${r1}.\n- In January 2027 it repaid ${usd(repaid)} of the loan with interest of ${usd(paid)}, and paid ${usd(machine)} for a loom. The rate was ₹ ${r2}.\n- On 31 March 2027 the rate is ₹ ${r3}.\n\nPrepare in rupees (a) its cash flow statement for 2026-27, as far as these facts allow, and (b) the note of Ind AS 7 on changes in liabilities from financing. (c) Say what happens in the indirect method to the exchange differences on the loan and on the account.`,
    },
    conventions: ['Use the direct method. There were no other receipts or payments, and no interest is unpaid at either end.', 'The company is not a financial entity.'],
    checkpoints: [
      money('customers', 'Received from customers', inflow, 'Take the dollars at the rate of the day on which they came in.'),
      money('financing', 'Net cash used in financing activities', outflow.loan + outflow.interest, 'Two payments, both at the rate of January.'),
      money('effect', 'Effect of exchange rates on cash held', effect, 'Closing dollars at the closing rate, less what the opening balance and the flows explain.', (o) => cash1 * r3 - cash0 * r0 - (o.customers ?? 0) + (o.financing ?? 0) + outflow.machine),
      money('closing', 'Closing cash in rupees', cash1 * r3, 'Count the dollars left, and take the closing rate.', (o) => cash0 * r0 + (o.customers ?? 0) - (o.financing ?? 0) - outflow.machine + (o.effect ?? 0)),
      money('loss', 'Exchange loss on the loan', loss, 'Compare the closing loan in rupees with the opening loan less the rupees repaid.'),
    ],
    answer: [
      {
        text: '**1. Workings**',
        tables: [
          working('Dollar account', ['Item', 'US $', 'Rate', '₹'], [
            ['Opening balance', plain(cash0), String(r0), cash0 * r0], ['Received from customers', plain(came), String(r1), inflow], ['Loan repaid', `(${plain(repaid)})`, String(r2), `(${num(outflow.loan)})`], ['Interest paid', `(${plain(paid)})`, String(r2), `(${num(outflow.interest)})`], ['Loom', `(${plain(machine)})`, String(r2), `(${num(outflow.machine)})`],
            ['Explained by the flows', plain(cash1), '–', cash0 * r0 + flows], ['Closing balance at the closing rate', plain(cash1), String(r3), cash1 * r3], ['**Effect of the rates**', '–', '–', effect],
          ]),
        ],
      },
      {
        text: '**2. (a) The statement**',
        tables: [
          statement(`${who}: cash flow statement for the year ended 31 March 2027`, [
            ['Received from customers', inflow], ['**A. Operating activities**', inflow], ['Loom bought', -outflow.machine], ['**B. Investing activities**', -outflow.machine], ['Loan repaid', -outflow.loan], ['Interest paid', -outflow.interest], ['**C. Financing activities**', -(outflow.loan + outflow.interest)],
            ['**Net change (A + B + C)**', flows], ['Cash on 1 April 2026', cash0 * r0], ['Effect of exchange rates on cash held', effect], ['**Cash on 31 March 2027**', cash1 * r3],
          ]),
        ],
      },
      {
        text: '**3. (b) Note: changes in liabilities from financing**',
        tables: [statement('Dollar loan', [['Balance on 1 April 2026', loan0 * r0], ['Cash flow: repaid', -outflow.loan], ['Without cash: exchange loss', loss], ['**Balance on 31 March 2027**', loan1 * r3]])],
      },
      {
        text: `**4. (c) In the indirect method**\n- The exchange loss of ${inr(loss)} on the loan lowered the profit. What is unrealised used no cash, and what was realised is inside the ${inr(outflow.loan)} repaid under financing. So all of it is **added back**.\n- The gain of ${inr(effect)} on the dollars held raised the profit without any receipt. It is **taken off**, and shown on its own line after the three groups.`,
      },
    ],
    guide: [
      step(1, `Receipt from customers at the rate of its own day, ${inr(inflow)}`),
      step(1, `Loan repaid ${inr(outflow.loan)} and interest ${inr(outflow.interest)} at the rate of January, under financing`),
      step(0.5, `Loom at ${inr(outflow.machine)} under investing`),
      step(1, `Effect of exchange rates of ${inr(effect)}, on a line after the three groups`),
      step(1, `Closing cash of ${inr(cash1 * r3)}, agreed with the dollars held`),
      step(1, `Note on the loan, with the exchange loss of ${inr(loss)} apart from the cash flow`),
      step(1, 'Part (c): the loss on the loan added back'),
      step(0.5, 'Part (c): the gain on dollars held taken off and shown separately'),
    ],
    watch: [
      'Do not use the closing rate for flows. It serves only for the balances of 31 March 2027.',
      'The loan became dearer in rupees though a part of it was repaid. Without the exchange line the note does not add up.',
      'The effect of rates is not an operating receipt. No customer paid it.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const d = [...t.matchAll(/US \$ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, ''))) as [number, number, number, number, number, number];
  const [cash0, loan0, came, repaid, paid, machine] = d;
  const [r0, r1, r2, r3] = [grab(s, /rate was ₹ (\d+) a dollar/), grab(s, /customers paid.*?₹ (\d+)/), grab(s, /loom\. The rate was ₹ (\d+)/), grab(s, /rate is ₹ (\d+)/)];
  // Gains arise on the dollars held over each stretch of the year.
  const afterJanuary = cash0 + came - repaid - paid - machine;
  const effect = cash0 * (r1 - r0) + (cash0 + came) * (r2 - r1) + afterJanuary * (r3 - r2);
  const loss = loan0 * (r2 - r0) + (loan0 - repaid) * (r3 - r2);
  return d.length === 6 && agrees(s, { customers: came * r1, financing: (repaid + paid) * r2, effect, closing: afterJanuary * r3, loss });
}

export const dollarsUnit = unitsFor('A76')(2, 'A dollar account and a dollar loan', 'Flows at the rate of their day, the effect of rates on cash, and the note on borrowings', { build, verify });
