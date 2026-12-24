/** A53.d4: columnar accounts and a combined Balance Sheet of a head office and its independent branch, with goods at invoice price. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { drawPrice, pickOffice, pickTerms, pickTown } from '@/generators/A/A52.shared';
import { costIn, loadIn, loadNote, share } from './A52.kit';
import { yearly } from './A57.kit';
import { money, statement } from './A60.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const L = {
  capital: 'Capital', stock: 'Stock on 1 April 2026', reserve: 'Stock Reserve on 1 April 2026', bought: 'Purchases', sales: 'Sales', goods: 'Goods sent to branch / received from head office', spent: 'Expenses', fixed: 'Furniture and fittings', debtors: 'Debtors', bank: 'Bank', creditors: 'Creditors', current: 'Branch Account / Head Office Account',
} as const;

function build(rng: Rng): DeskSheet | null {
  const t = pickTerms(rng);
  const load = (x: number) => loadIn(x, t);
  const [s0, s1, road, sent] = [drawPrice(rng, 30_000, 60_000, t), drawPrice(rng, 30_000, 60_000, t), drawPrice(rng, 8000, 24_000, t), drawPrice(rng, 1_60_000, 2_60_000, t)];
  const got = sent - road;
  const [o, c1] = [rng.step(40_000, 80_000, 500), rng.step(40_000, 80_000, 500)];
  const outside = rng.step(1_60_000, 2_80_000, 1000);
  const salesH = 1000 * Math.round((outside * (1.25 + 0.2 * rng.next())) / 1000);
  const bought = c1 + outside + costIn(sent, t) - o;
  const salesB = 1000 * Math.round(((s0 + got - s1) * (1.2 + 0.15 * rng.next())) / 1000);
  const [fixedH, fixedB] = [rng.step(80_000, 1_60_000, 2000), rng.step(24_000, 60_000, 2000)];
  const [debtH, debtB, bankH, bankB, owedH, owedB] = [rng.step(40_000, 90_000, 500), rng.step(24_000, 60_000, 500), rng.step(12_000, 50_000, 500), rng.step(8000, 26_000, 500), rng.step(30_000, 70_000, 500), rng.step(3000, 12_000, 500)];
  const cheque = rng.step(6000, 24_000, 500);
  const [r0, r1] = [load(s0), load(s1 + road)];
  const [grossH, grossB] = [salesH + sent + c1 - o - bought, salesB + s1 - s0 - got];
  const [costsH, costsB] = [500 * Math.round((grossH * (0.35 + 0.2 * rng.next())) / 500), 500 * Math.round((grossB * (0.3 + 0.2 * rng.next())) / 500)];
  const [netH, netB] = [grossH + r0 - r1 - costsH - fixedH / 10, grossB - costsB - fixedB / 10];
  const y = s0 + got + costsB + fixedB + debtB + bankB - salesB - owedB;
  const x = y + road + cheque;
  const capital = o + bought + costsH + fixedH + debtH + bankH + x - salesH - sent - r0 - owedH;
  const stockAtCost = c1 + costIn(s1 + road, t);
  const total = stockAtCost + (fixedH + fixedB) * 0.9 + debtH + debtB + bankH + bankB + cheque;
  if (!clean(r0, r1, netH, netB, y, capital, total) || netB < 6000 || netH < 15_000 || y < 30_000 || capital < 1_00_000 || road === cheque || s0 === s1) return null;
  if (Math.abs(capital + netH + netB + owedH + owedB - total) > 1e-6) return null;
  const [who, town] = [pickOffice(rng), pickTown(rng)];
  const [sumH, sumB] = [capital + r0 + salesH + sent + owedH, salesB + owedB + y];
  const row = (l: string, a: number, b: number, c: number, d: number) => [l, ...[a, b, c, d].map((z) => (z ? num(z) : '—'))];

  return {
    prompt: {
      text: `The trial balances of ${who} and of its independent ${town} branch on 31 March 2027 are given below. The head office buys all goods and invoices them to the branch at ${t.words}. The closing stocks are ${inr(c1)} at the head office, at cost, and ${inr(s1)} at the branch, at invoice price. Goods and a cheque of the branch were in transit on that day.\n\nPrepare in columns the Trading Account and the Profit and Loss Account of the head office and the branch for the year ended 31 March 2027, and the combined Balance Sheet on that date.`,
      tables: [
        {
          head: ['Account', 'Head office Dr. ₹', 'Head office Cr. ₹', 'Branch Dr. ₹', 'Branch Cr. ₹'],
          rows: [
            row(L.capital, 0, capital, 0, 0), row(L.stock, o, 0, s0, 0), row(L.reserve, 0, r0, 0, 0), row(L.bought, bought, 0, 0, 0), row(L.sales, 0, salesH, 0, salesB), row(L.goods, 0, sent, got, 0), row(L.spent, costsH, 0, costsB, 0),
            row(L.fixed, fixedH, 0, fixedB, 0), row(L.debtors, debtH, 0, debtB, 0), row(L.bank, bankH, 0, bankB, 0), row(L.creditors, 0, owedH, 0, owedB), row(L.current, x, 0, 0, y), row('Total', sumH, sumH, sumB, sumB),
          ],
        },
      ],
    },
    conventions: ['Branch stock is recorded at invoice price in both trial balances and accounts.', 'Furniture and fittings are depreciated at 10% a year.', 'Both stock reserves are entered in the column of the head office.'],
    checkpoints: [
      money('road', 'Goods in transit, at invoice price', road, 'Compare what one side sent with what the other received.'),
      money('cheque', 'Cash in transit', cheque, 'It is the rest of the gap between the two current accounts.', (own) => x - y - (own.road ?? 0)),
      money('reserve', 'Stock Reserve on 31 March 2027', r1, 'Which goods stand above cost on the last day? They are in two places.', (own) => load(s1 + (own.road ?? 0))),
      money('netB', 'Net profit in the branch’s column', netB, 'Use the goods received, and not the goods sent.'),
      money('netH', 'Net profit in the head office’s column', netH, 'The old reserve is income, and the new one is a charge.', (own) => grossH + r0 - (own.reserve ?? 0) - costsH - fixedH / 10),
      money('total', 'Total of the combined Balance Sheet', total, 'Leave out the two current accounts, and add the transit items.', (own) => capital + owedH + owedB + (own.netH ?? 0) + (own.netB ?? 0)),
    ],
    answer: [
      {
        text: [
          `**Working notes.** ${loadNote(t)}`,
          `Goods in transit: ${num(sent)} − ${num(got)} = ${inr(road)}.`,
          `Cash in transit: ${num(x)} − ${num(y)} − ${num(road)} = ${inr(cheque)}.`,
          `Closing Stock Reserve, on ${num(s1)} + ${num(road)} = ${num(s1 + road)}: ${inr(r1)}.`,
        ].join('\n'),
      },
      {
        text: '**Accounts in columns**',
        tables: [
          yearly('Trading Account, year ended 31 March 2027', ['Head office ₹', 'Branch ₹'], [['To Opening Stock', o, s0], ['To Purchases', bought, 0], ['To Goods from Head Office', 0, got], ['To Gross profit c/d', grossH, grossB]], [['By Sales', salesH, salesB], ['By Goods Sent to Branch', sent, 0], ['By Closing Stock', c1, s1]]),
          yearly('Profit and Loss Account, year ended 31 March 2027', ['Head office ₹', 'Branch ₹'], [['To Expenses', costsH, costsB], ['To Depreciation', fixedH / 10, fixedB / 10], ['To Stock Reserve, closing', r1, 0], ['To Net profit', netH, netB]], [['By Gross profit b/d', grossH, grossB], ['By Stock Reserve, opening', r0, 0]]),
        ],
      },
      {
        text: `**Combined Balance Sheet of ${who} on 31 March 2027**`,
        tables: [
          statement('Capital and liabilities', [['Capital', capital], ['Net profit, head office', netH], ['Net profit, branch', netB], ['Creditors, head office', owedH], ['Creditors, branch', owedB], ['**Total**', total]]),
          statement('Assets', [
            ['Furniture and fittings, head office, less depreciation', fixedH * 0.9], ['Furniture and fittings, branch, less depreciation', fixedB * 0.9],
            ['Stock at the head office', c1], ['Stock at the branch', s1], ['Goods in transit', road], ['Less: Stock Reserve', -r1],
            ['Debtors, head office', debtH], ['Debtors, branch', debtB], ['Bank, head office', bankH], ['Bank, branch', bankB], ['Cash in transit', cheque], ['**Total**', total],
          ]),
        ],
      },
      { text: `The Branch Account of ${inr(x)}, less the transit items of ${inr(road + cheque)}, cancels out with the Head Office Account of ${inr(y)}.` },
    ],
    guide: [
      step(1, `Goods in transit of ${inr(road)} and cash in transit of ${inr(cheque)}`),
      step(1, 'Trading Account in columns, with goods sent and goods received each at its own figure'),
      step(1, `Closing Stock Reserve of ${inr(r1)}, with the goods in transit`),
      step(1, `Opening reserve credited, and net profit of ${inr(netH)} for the head office`),
      step(1, `Net profit of ${inr(netB)} for the branch`),
      step(1, 'Current accounts cancelled, and transit items shown as assets'),
      step(1, `Balance Sheet that agrees at ${inr(total)}`),
    ],
    watch: [
      'Goods sent and goods received differ. Do not force them to agree in the Trading Account: the gap is the goods in transit.',
      'Goods in transit stand at invoice price, so their load belongs in the closing reserve.',
      'The capital is that of the head office alone.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const v = (k: keyof typeof L, col: number) => figure(s, L[k], col);
  const m = share(s);
  const [c1 = NaN, s1 = NaN] = [...s.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((x) => Number((x[1] ?? '').replace(/,/g, '')));
  const road = v('goods', 2) - v('goods', 3);
  const cheque = v('current', 1) - v('current', 4) - road;
  const reserve = (s1 + road) * m;
  const netB = v('sales', 4) + s1 - v('stock', 3) - v('goods', 3) - v('spent', 3) - v('fixed', 3) / 10;
  const netH = v('sales', 2) + v('goods', 2) + c1 + v('reserve', 2) - v('stock', 1) - v('bought', 1) - v('spent', 1) - v('fixed', 1) / 10 - reserve;
  // The total from the side of the assets.
  const total = c1 + s1 + road - reserve + (v('fixed', 1) + v('fixed', 3)) * 0.9 + v('debtors', 1) + v('debtors', 3) + v('bank', 1) + v('bank', 3) + cheque;
  return agrees(s, { road, cheque, reserve, netB, netH, total }) && Math.abs(total - v('capital', 2) - netB - netH - v('creditors', 2) - v('creditors', 4)) < 1;
}

export const combinedUnit = unitsFor('A53')(4, 'Head office and branch in one set of accounts', 'Columnar final accounts and the combined Balance Sheet', { build, verify });
