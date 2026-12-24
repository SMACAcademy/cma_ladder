/** A68.d2: a whole question: investments sold, shares bought back, and the Balance Sheet with its notes. */
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { balanceSheetExtract, given, grab, journal, money, note, pickCompany } from './company.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A68');
const E = {
  capital: 'Equity Share Capital in fully paid shares of ₹ 10',
  sp: 'Securities Premium',
  gr: 'General Reserve',
  pl: 'Surplus in the Statement of Profit and Loss',
  deb: '9% Debentures',
  tp: 'Trade Payables',
} as const;
const A = { ppe: 'Property, Plant and Equipment', inv: 'Non-current Investments', stock: 'Inventories', tr: 'Trade Receivables', bank: 'Cash at Bank' } as const;

function build(rng: Rng): DeskSheet | null {
  const shares = 10_000 * rng.int(12, 40);
  const n = 2000 * Math.round((shares * (0.1 + 0.14 * rng.next())) / 2000);
  const price = rng.pick([18, 20, 22, 24, 25, 30]);
  const paid = n * price;
  const premium = n * (price - 10);
  const capital = shares * 10;
  const sp = 10_000 * Math.round((premium * (0.3 + 0.5 * rng.next())) / 10_000);
  const gr = 10_000 * Math.round((paid * (1.1 + 0.8 * rng.next())) / 10_000);
  const pl = 10_000 * rng.int(20, 60);
  const deb = 50_000 * Math.round((capital * (0.3 + 0.4 * rng.next())) / 50_000);
  const tp = 10_000 * rng.int(15, 45);
  const inv = 10_000 * Math.round((paid * (0.5 + 0.3 * rng.next())) / 10_000);
  const gain = 5000 * rng.pick([-8, -6, -5, 4, 6, 8, 10, 12]);
  const sold = inv + gain;
  const bank = 10_000 * Math.round((paid - sold) / 10_000 + rng.int(5, 20));
  const stock = 10_000 * rng.int(20, 60);
  const tr = 10_000 * rng.int(20, 60);
  const total = capital + sp + gr + pl + deb + tp;
  const ppe = total - inv - bank - stock - tr;
  const fromGr = premium - sp;
  const grAfter = gr - fromGr - n * 10;
  const plAfter = pl + gain;
  const bankAfter = bank + sold - paid;
  const totalAfter = total + gain - paid;
  const free = sp + gr + pl + gain;
  const left = capital + free - paid - n * 10;
  if (!clean(fromGr / 100, grAfter, bankAfter, ppe / 1000, bank) || n > shares / 4 || paid > (capital + free) / 4 || deb + tp > 2 * left || ppe < 0.25 * total || stock === tr) return null;
  const company = pickCompany(rng);
  const reservesAfter = grAfter + plAfter + n * 10;
  const profit = gain > 0;
  return {
    prompt: {
      text: `The Balance Sheet of ${company} on 31 March 2026 has these items.\n\nOn 1 April 2026 the company sold all its investments for ${inr(sold)}. On the same day it bought back ${num(n)} equity shares at ${inr(price)} each and paid the holders. The buy-back is within all the limits of the Companies Act, and a special resolution has been passed.\n\nPass the journal entries, and prepare the Balance Sheet after the buy-back with notes on Share Capital and on Reserves and Surplus.`,
      tables: [
        given([[E.capital, capital], [E.sp, sp], [E.gr, gr], [E.pl, pl], [E.deb, deb], [E.tp, tp]], ['Equity and liabilities', '₹']),
        given([[A.ppe, ppe], [A.inv, inv], [A.stock, stock], [A.tr, tr], [A.bank, bank]], ['Assets', '₹']),
      ],
    },
    conventions: ['The premium on the buy-back is charged to Securities Premium as far as it goes, and then to General Reserve. The transfer to Capital Redemption Reserve is made from General Reserve.', 'Leave out tax and the costs of the buy-back.'],
    checkpoints: [
      money('premium', 'Premium on the buy-back', premium, 'Price less face value, on the shares bought back.'),
      money('gr', 'General Reserve after the buy-back', grAfter, 'It bears the premium that Securities Premium cannot, and the transfer to Capital Redemption Reserve.', (own) => gr - Math.max(0, (own.premium ?? 0) - sp) - n * 10),
      money('pl', 'Surplus after the sale of investments', plAfter, 'The sale made a profit or a loss.'),
      money('reserves', 'Reserves and Surplus in the Balance Sheet', reservesAfter, 'Add the new Capital Redemption Reserve.', (own) => (own.gr ?? 0) + (own.pl ?? 0) + n * 10),
      money('bank', 'Cash at Bank after the buy-back', bankAfter, 'Opening balance, the money from the investments, and the payment to the holders.'),
      money('total', 'Total of the Balance Sheet', totalAfter, 'Both sides must give it.', (own) => capital - n * 10 + (own.reserves ?? 0) + deb + tp),
    ],
    answer: [
      {
        text: [
          '**Working**',
          `Paid to the holders: ${num(n)} × ${price} = ${inr(paid)}: face value ${num(n * 10)} and premium ${num(premium)}.`,
          `${profit ? 'Profit' : 'Loss'} on the investments: ${inr(Math.abs(gain))}.`,
          `Premium: ${num(sp)} from Securities Premium and ${inr(fromGr)} from General Reserve.`,
          `General Reserve: ${num(gr)} − ${num(fromGr)} − ${num(n * 10)} = ${inr(grAfter)}.`,
          `Bank: ${num(bank)} + ${num(sold)} − ${num(paid)} = ${inr(bankAfter)}.`,
        ].join('\n'),
      },
      {
        text: '**Journal**',
        tables: [
          journal(`Journal of ${company}`, [
            profit
              ? { dr: [['Bank', sold]], cr: [['Investments', inv], ['Statement of Profit and Loss', gain]], being: 'investments sold at a profit' }
              : { dr: [['Bank', sold], ['Statement of Profit and Loss', -gain]], cr: [['Investments', inv]], being: 'investments sold at a loss' },
            { dr: [['Equity Share Capital', n * 10], ['Premium on Buy-back', premium]], cr: [['Equity Shareholders', paid]], being: `${num(n)} equity shares bought back at ${inr(price)}` },
            { dr: [['Equity Shareholders', paid]], cr: [['Bank', paid]], being: 'holders paid' },
            { dr: [['Securities Premium', sp], ['General Reserve', fromGr]], cr: [['Premium on Buy-back', premium]], being: 'premium charged to reserves' },
            { dr: [['General Reserve', n * 10]], cr: [['Capital Redemption Reserve', n * 10]], being: 'face value of the shares bought back set aside' },
          ]),
        ],
      },
      {
        text: '**Notes to accounts**',
        tables: [
          note(1, 'Share Capital', [
            [`${num(shares)} equity shares of ₹ 10 each`, capital],
            [`Less: ${num(n)} shares bought back and cancelled`, -n * 10],
            [`**${num(shares - n)} equity shares of ₹ 10 each, fully paid**`, capital - n * 10],
          ]),
          note(2, 'Reserves and Surplus', [
            ['Capital Redemption Reserve', n * 10],
            ['Securities Premium, used for the buy-back', 0],
            ['General Reserve', grAfter],
            [`Surplus: ${num(pl)} ${profit ? '+' : '−'} ${num(Math.abs(gain))}`, plAfter],
            ['**Total**', reservesAfter],
          ]),
        ],
      },
      {
        text: `**Balance Sheet of ${company} after the buy-back**`,
        tables: [
          balanceSheetExtract('Balance Sheet on 1 April 2026', [
            ['Share Capital', 1, capital - n * 10],
            ['Reserves and Surplus', 2, reservesAfter],
            ['Non-current liabilities: 9% Debentures', null, deb],
            ['Current liabilities: Trade Payables', null, tp],
            ['**Total equity and liabilities**', null, totalAfter],
            ['Non-current assets: Property, Plant and Equipment', null, ppe],
            ['Current assets: Inventories', null, stock],
            ['Current assets: Trade Receivables', null, tr],
            ['Current assets: Cash at Bank', null, bankAfter],
            ['**Total assets**', null, totalAfter],
          ]),
        ],
      },
    ],
    guide: [
      step(0.5, `Sale of investments with a ${profit ? 'profit' : 'loss'} of ${inr(Math.abs(gain))}`),
      step(1, `Buy-back entry: face value of ${inr(n * 10)} and premium of ${inr(premium)}`),
      step(0.5, `Payment of ${inr(paid)}`),
      step(1, `Premium charged to both reserves, ${inr(fromGr)} of it to General Reserve`),
      step(1, `Transfer of ${inr(n * 10)} to Capital Redemption Reserve`),
      step(0.5, `Note on Share Capital with ${num(shares - n)} shares left`),
      step(1, `Note on Reserves and Surplus: four items, ${inr(reservesAfter)} in all`),
      step(0.5, `Cash at Bank of ${inr(bankAfter)}`),
      step(1, `Balance Sheet in the vertical form with ${inr(totalAfter)} on both sides`),
    ],
    watch: [
      'The profit or loss on the investments belongs to the surplus, not to Capital Reserve.',
      'The transfer to Capital Redemption Reserve does not change the total of the Balance Sheet.',
      'Investments are gone from the Balance Sheet. Do not leave them in.',
    ],
  };
}

export const sheetUnit = wholeQuestion(
  unitOf(2, 'Balance Sheet after a buy-back', 'Journal, two notes and the Balance Sheet after investments are sold and shares bought back', {
    build,
    verify(s) {
      const n = grab(s, /bought back ([\d,]+) equity shares/);
      const price = grab(s, /equity shares at ₹ (\d+) each/);
      const sold = grab(s, /investments for ₹ ([\d,]+)/);
      const gain = sold - figure(s, A.inv);
      const premium = n * (price - 10);
      const all = figure(s, E.sp) + figure(s, E.gr) + figure(s, E.pl);
      const bank = figure(s, A.bank) + sold - n * price;
      const liabilities = Object.values(E).reduce((x, l) => x + figure(s, l), 0);
      const assets = Object.values(A).reduce((x, l) => x + figure(s, l), 0);
      return liabilities === assets && agrees(s, {
        premium,
        gr: figure(s, E.sp) + figure(s, E.gr) - n * price,
        pl: figure(s, E.pl) + gain,
        reserves: all + gain - premium,
        bank,
        total: assets - figure(s, A.inv) - figure(s, A.bank) + bank,
      });
    },
  }),
);
