/** A34.d2: a year end with late facts about customers and suppliers, a debt provided for by name, and provisions on both sides. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { given, grab, journal, listed, money, pickPeople, pickTrader, statement } from './A29.kit';
import { account, agrees, clean, inr, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const [gone, back, weak, both] = pickPeople(rng, 4) as [string, string, string, string];
  const [lost, cheque, doubt, setOff] = [rng.step(2000, 5000, 500), rng.step(4000, 9000, 500), rng.step(10_000, 20_000, 1000), rng.step(3000, 8000, 500)];
  const debtors = doubt + rng.step(1_10_000, 1_80_000, 500);
  const creditors = setOff + rng.step(60_000, 1_10_000, 500);
  const [bad, open, openCred] = [rng.step(1500, 5000, 100), rng.step(5000, 9000, 100), rng.step(900, 2000, 50)];
  const paise = rng.pick([40, 50, 60]);
  const [rate, disc] = [rng.pick([4, 5]), 2];
  const right = debtors - lost + cheque - setOff;
  const [named, general] = [(doubt * (100 - paise)) / 100, ((right - doubt) * rate) / 100];
  const need = named + general;
  const charge = bad + lost + need - open;
  const owed = creditors - setOff;
  const cred = (owed * disc) / 100;
  if (!clean(named, general, cred, need) || charge < 4000 || Math.abs(cred - openCred) < 100 || new Set([right, need, charge, right - need, owed - cred]).size < 5) return null;
  const firm = pickTrader(rng);
  const up = cred - openCred;
  return {
    prompt: {
      text: `The trial balance of ${firm} on 31 March 2026 includes the balances below, and the facts listed after them have not been entered.\n\nPass the journal entries for the facts and for both provisions. Prepare the Provision for Doubtful Debts Account, and show debtors and creditors in the Balance Sheet.`,
      tables: [
        given([['Debtors', debtors], ['Creditors', creditors], ['Bad debts', bad], ['Provision for doubtful debts, 1 April 2025', open], ['Provision for discount on creditors, 1 April 2025', openCred]]),
        listed(['Fact', 'What was found'], [
          ['(a)', `${gone} cannot pay a balance of ${inr(lost)}. It is written off.`],
          ['(b)', `A cheque of ${inr(cheque)} from ${back} was returned unpaid by the bank.`],
          ['(c)', `${both} owes the firm ${inr(setOff)}, and the firm owes ${both} a larger amount. The two accounts are set off.`],
          ['(d)', `${weak}, who owes ${inr(doubt)}, is insolvent. A payment of ${paise} paise in the rupee is expected.`],
        ]),
      ],
    },
    conventions: [`Provide for the expected loss on the debt of ${weak}, and ${rate}% on all other debtors that remain.`, `Provide ${disc}% for discount on the creditors that remain. Discounts received so far were credited straight to profit.`, 'Bad debts are charged to the Provision for Doubtful Debts Account.'],
    checkpoints: [
      money('right', 'Debtors after facts (a) to (c)', right, 'One fact raises the debtors, and two lower them.'),
      money('need', 'Provision for doubtful debts on 31 March 2026', need, 'One debt with its own loss, and the rate on the rest.', (o) => named + (((o.right ?? 0) - doubt) * rate) / 100),
      money('charge', 'Charge to profit for doubtful debts', charge, 'All bad debts, the new balance, and the old one.', (o) => bad + lost + (o.need ?? 0) - open),
      money('net', 'Net debtors in the Balance Sheet', right - need, 'Correct debtors less the provision.', (o) => (o.right ?? 0) - (o.need ?? 0)),
      money('owed', 'Net creditors in the Balance Sheet', owed - cred, 'The set-off reduces both sides of the Balance Sheet.'),
    ],
    answer: [
      {
        text: '**1. Journal**',
        tables: [
          journal(`Journal of ${firm}, 31 March 2026`, [
            { on: '(a)', dr: [['Bad Debts', lost]], cr: [[gone, lost]], being: 'balance written off' },
            { on: '(b)', dr: [[back, cheque]], cr: [['Bank', cheque]], being: 'cheque returned unpaid' },
            { on: '(c)', dr: [[`${both} (creditor)`, setOff]], cr: [[`${both} (debtor)`, setOff]], being: 'balances set off' },
            { on: 'Year end', dr: [['Provision for Doubtful Debts', bad + lost]], cr: [['Bad Debts', bad + lost]], being: 'bad debts of the year charged to the provision' },
            { on: '(d)', dr: [['Profit and Loss', charge]], cr: [['Provision for Doubtful Debts', charge]], being: 'provision brought to the level needed' },
            up > 0
              ? { on: 'Year end', dr: [['Provision for Discount on Creditors', up]], cr: [['Profit and Loss', up]], being: 'provision on creditors raised' }
              : { on: 'Year end', dr: [['Profit and Loss', -up]], cr: [['Provision for Discount on Creditors', -up]], being: 'provision on creditors reduced' },
          ]),
        ],
      },
      {
        text: '**2. Provision for Doubtful Debts Account**',
        tables: [account('Provision for Doubtful Debts Account, 2025-26', ['₹'], [['To Bad Debts A/c', bad + lost], ['To Balance c/d', need]], [['By Balance b/d', open], ['By Profit and Loss A/c', charge]])],
      },
      {
        text: '**3. Balance Sheet on 31 March 2026 (extracts)**',
        tables: [
          statement('Debtors and creditors', [
            ['Debtors', right],
            ['Less: provision for doubtful debts', -need],
            ['**Net debtors (assets)**', right - need],
            ['Creditors', owed],
            ['Less: provision for discount on creditors', -cred],
            ['**Net creditors (liabilities)**', owed - cred],
          ]),
        ],
      },
      {
        text: [
          '**4. Workings**',
          `- Debtors: ${inr(debtors)} − ${inr(lost)} + ${inr(cheque)} − ${inr(setOff)} = ${inr(right)}.`,
          `- Loss expected from ${weak}: ${inr(doubt)} × ${100 - paise}% = ${inr(named)}.`,
          `- Other debtors: (${inr(right)} − ${inr(doubt)}) × ${rate}% = ${inr(general)}. Together ${inr(need)}.`,
          `- Creditors: ${inr(creditors)} − ${inr(setOff)} = ${inr(owed)}. Discount expected: ${inr(owed)} × ${disc}% = ${inr(cred)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Entries for the lost debt of ${inr(lost)} and the returned cheque of ${inr(cheque)}`),
      step(1, `Set-off of ${inr(setOff)} between the two accounts of ${both}`),
      step(1, `Debtors of ${inr(right)} after the entries`),
      step(1, `Loss of ${inr(named)} provided for ${weak} by name`),
      step(1, `General provision of ${inr(general)} on the other debtors`),
      step(1, `Provision account with bad debts of ${inr(bad + lost)} and a charge of ${inr(charge)}`),
      step(1, `Net debtors of ${inr(right - need)} and net creditors of ${inr(owed - cred)}`),
    ],
    watch: [
      `Take ${weak} out of the debtors before you apply the general rate.`,
      `The debt of ${back} is back among the debtors, so the general rate covers it.`,
      'Bad debts of the trial balance go to the provision account, but are not deducted from debtors again.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const plain = (l: string) => grab(s, new RegExp(`${l} \\| ([\\d,]+)`));
  const lost = grab(s, /balance of ₹ ([\d,]+)\. It is written/);
  const [cheque, doubt, set, paise, rate, disc] = [/cheque of ₹ ([\d,]+)/, /who owes ₹ ([\d,]+), is insolvent/, /owes the firm ₹ ([\d,]+)/, /payment of (\d+) paise/, /and (\d+)% on all other/, /Provide (\d+)% for discount/].map((re) => grab(s, re)) as [number, number, number, number, number, number];
  const right = plain('Debtors') + cheque - (lost + set);
  const good = (doubt * paise) / 100 + (right - doubt) * (1 - rate / 100);
  const need = right - good;
  return agrees(s, { right, need, charge: need - (plain('Provision for doubtful debts, 1 April 2025') - plain('Bad debts') - lost), net: good, owed: (plain('Creditors') - set) * (1 - disc / 100) });
}

export const yearEndUnit = unitsFor('A34')(2, 'Provisions after late facts', 'Journal, provision account, and debtors and creditors in the Balance Sheet', { build, verify });
