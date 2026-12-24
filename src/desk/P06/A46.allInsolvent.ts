/** A46.d3: a firm whose partners are all insolvent, closed through a Deficiency Account. */
import { payRateably, surplusOfEstate } from '@/engine/accounting/dissolution';
import { ratioText, shareOut } from '@/engine/accounting/partnership';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import {
  RATIOS3, account, after, agrees, asked, at, balanceSheet, clean, figure, inr, listed, money, only, part, partnersAccount, partnersTable, people, pickFirm, r2, ratioIn, row, rowIf, sheetFigure, step, sum, unitsFor, type Entry,
} from './A46.kit';

const [OWN, OWED] = ['Private assets', 'Private debts'];

function build(rng: Rng): DeskSheet | null {
  const ratio = [...rng.pick(RATIOS3)] as number[];
  const names = people(rng, 3) as [string, string, string];
  const so = sum(ratio);
  const capital = [rng.step(20_000, 50_000, 5000), rng.step(15_000, 40_000, 5000), rng.step(10_000, 30_000, 5000)];
  const [trade, loan] = [rng.step(1_40_000, 2_20_000, 10_000), rng.step(60_000, 1_20_000, 10_000)];
  const bank = rng.step(3000, 8000, 1000);
  const cost = rng.step(4000, 9000, 1000);
  const assets = sum(capital) + trade + loan - bank;
  const paise = rng.pick([50, 60, 65, 70, 75, 80]);
  const debts = [rng.step(30_000, 80_000, 5000), rng.step(30_000, 80_000, 5000), rng.step(30_000, 80_000, 5000)];
  const lift = rng.shuffle([rng.step(3000, 12_000, 1000), rng.step(2000, 9000, 1000), -rng.step(4000, 16_000, 1000)]);
  const own = debts.map((d, i) => d + at(lift, i));
  const free = own.map((x, i) => surplusOfEstate(x, at(debts, i)));
  const paid = ((trade + loan) * paise) / 100;
  const got = paid + cost - bank - sum(free);
  const loss = assets + cost - got;
  const bad = shareOut(loss, ratio);
  const short = [0, 1, 2].map((i) => at(bad, i) - at(capital, i) - at(free, i));
  if (loss % so !== 0 || !clean(...short, got) || trade === loan) return null;
  const [tradePaid, loanPaid] = payRateably(paid, [trade, loan]) as [number, number];
  const [tradeLost, loanLost] = [trade - tradePaid, loan - loanPaid];
  if (Math.abs(sum(short) - tradeLost - loanLost) > 1e-6) return null;
  const machinery = rng.step(80_000, 1_20_000, 10_000);
  const stock = rng.step(50_000, 80_000, 5000);
  const debtors = assets - machinery - stock;
  if (debtors < 30_000 || got < assets * 0.35) return null;

  return {
    prompt: {
      text: `${listed(names)} are partners in ${pickFirm(rng)} and share profits ${ratioText(ratio)}. The firm is dissolved on 31 March 2026, and all three partners are insolvent. The balance sheet of that day and the private positions are given below. The assets other than bank bring ${inr(got)}, and the expenses of realisation are ${inr(cost)}.\n\nPrepare (a) the Realisation Account, (b) the Bank Account, (c) the accounts of the two groups of creditors, (d) the partners’ capital accounts and (e) the Deficiency Account.`,
      tables: [
        asked(balanceSheet('Balance sheet on 31 March 2026', [['Trade creditors', trade], ['Loan from a finance company', loan], ...names.map((n, i): [string, number] => [`Capital: ${n}`, at(capital, i)])], [['Bank', bank], ['Debtors', debtors], ['Stock', stock], ['Machinery', machinery]])),
        partnersTable(names, [[OWN, ...own], [OWED, ...debts]], 'Private positions (₹)'),
      ],
    },
    conventions: ['No debt of the firm is secured or preferential. Capitals fluctuate.', 'Private assets pay private debts first.'],
    checkpoints: [
      money('loss', 'Loss on realisation', loss, 'The creditors stay out of the account, so only assets, expenses and the money received count.'),
      money('estates', 'Received from the private estates', sum(free), 'Look at each partner apart. A shortage gives nothing and takes nothing.'),
      money('paid', 'Total paid to the creditors of the firm', paid, 'Bank balance, money for the assets and from the estates, less expenses.', (o) => bank + got + (o.estates ?? 0) - cost),
      money('trade', 'Paid to the trade creditors', tradePaid, 'The two groups have equal rank.', (o) => ((o.paid ?? 0) * trade) / (trade + loan)),
      money('gap', 'Total of the Deficiency Account', sum(short), 'What both groups of creditors lose.', (o) => trade + loan - (o.paid ?? 0)),
    ],
    answer: [
      { text: '**(a)**', tables: [account('Realisation Account', ['₹'], [['To Debtors', debtors], ['To Stock', stock], ['To Machinery', machinery], ['To Bank, expenses', cost]], [['By Bank, assets realised', got], ...names.map((n, i): Entry => [`By Capital: ${n}, loss`, at(bad, i)])])] },
      { text: '**(b)**', tables: [account('Bank Account', ['₹'], [['To Balance b/d', bank], ['To Realisation, assets', got], ...names.flatMap((n, i): Entry[] => (at(free, i) > 0 ? [[`To Capital: ${n}, estate`, at(free, i)]] : []))], [['By Realisation, expenses', cost], ['By Trade creditors', tradePaid], ['By Loan', loanPaid]])] },
      {
        text: '**(c)**',
        tables: [
          account('Trade Creditors Account', ['₹'], [['To Bank', tradePaid], ['To Deficiency', tradeLost]], [['By Balance b/d', trade]]),
          account('Loan Account', ['₹'], [['To Bank', loanPaid], ['To Deficiency', loanLost]], [['By Balance b/d', loan]]),
        ],
      },
      { text: '**(d)**', tables: [partnersAccount('Partners’ Capital Accounts (₹)', names, [row('To Realisation, loss', bad)], [row('By Balance b/d', capital), ...names.flatMap((n, i) => rowIf(`By Bank, estate of ${n}`, only(i, at(free, i)))), row('By Deficiency', short)], false)] },
      { text: '**(e)**', tables: [account('Deficiency Account', ['₹'], names.map((n, i): Entry => [`To Capital: ${n}`, at(short, i)]), [['By Trade creditors', tradeLost], ['By Loan', loanLost]])] },
      {
        text: [
          '**Working notes**',
          `1. Loss on realisation: ${inr(assets)} + ${inr(cost)} − ${inr(got)} = ${inr(loss)}.`,
          `2. From the estates: ${names.map((n, i) => `${n} ${at(free, i) > 0 ? inr(at(free, i)) : 'nothing'}`).join(', ')}. Together ${inr(sum(free))}.`,
          `3. For the creditors: ${inr(bank)} + ${inr(got)} + ${inr(sum(free))} − ${inr(cost)} = ${inr(paid)}, which is ${paise} paise in the rupee.`,
          `4. Not paid: ${inr(tradeLost)} + ${inr(loanLost)} = ${inr(sum(short))}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Creditors kept out of the Realisation Account'),
      step(1, `Loss of ${inr(loss)} divided ${ratioText(ratio)}`),
      step(1, `Surplus of each private estate found alone, together ${inr(sum(free))}`),
      step(1, `${inr(paid)} left for the creditors after the expenses`),
      step(1, 'Both groups of creditors paid at the same rate'),
      step(1, 'Capital accounts closed by a transfer to the Deficiency Account'),
      step(1, `Deficiency Account with both sides at ${inr(sum(short))}`),
    ],
    watch: [
      'A shortage in one private estate is not deducted from the surplus of another.',
      'Creditors who will not be paid in full are not moved to the Realisation Account.',
      'The unsecured lender ranks with the trade creditors, and neither group comes first.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string) => sheetFigure(s, l);
  const [got, cost] = [after(s, 'than bank bring'), after(s, 'expenses of realisation are')];
  const all = f('Trade creditors') + f('Loan from a finance company');
  const estates = [1, 2, 3].reduce((t, c) => t + Math.max(0, figure(s, OWN, c) - figure(s, OWED, c)), 0);
  const paid = f('Bank') + got + estates - cost;
  const loss = f('Debtors') + f('Stock') + f('Machinery') + cost - got;
  // The capital accounts show the same total as the creditors' loss.
  const names = /^(\w+), (\w+) and (\w+)/.exec(s.prompt.text)?.slice(1) ?? [];
  const owed = names.reduce((t, n, i) => t + part(loss, ratioIn(s), i) - f(`Capital: ${n}`), 0) - estates;
  return Math.abs(owed - (all - paid)) < 1e-6 && agrees(s, r2({ loss, estates, paid, trade: (f('Trade creditors') / all) * paid, gap: owed }));
}

export const allUnit = unitsFor('A46')(3, 'All partners are insolvent', 'Five accounts that end in a Deficiency Account', { build, verify });
