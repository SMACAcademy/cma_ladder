/** A69.d1, a whole question: sale of investments, new issue, redemption, and the Balance Sheet afterwards. */
import type { Rng } from '@/generators/rng';
import { reserveNeeded } from '@/generators/A/A69.shared';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { balanceSheetExtract, given, grab, journal, money, note, pickCompany } from './company.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const L = {
  eq: 'Equity Share Capital, ₹ 10 each', pref: 'Preference Share Capital, ₹ 100 each', sp: 'Securities Premium', gr: 'General Reserve', pl: 'Surplus in Statement of Profit and Loss', tp: 'Trade Payables',
  ppe: 'Property, Plant and Equipment', inv: 'Non-current Investments', stock: 'Inventories', tr: 'Trade Receivables', bank: 'Cash at Bank',
} as const;

function build(rng: Rng): DeskSheet | null {
  const who = pickCompany(rng);
  const n = 1000 * rng.int(4, 12);
  const pref = n * 100;
  const b = rng.pick([5, 6, 8, 10]);
  const premium = (pref * b) / 100;
  const fresh = 1000 * Math.round((pref * (0.3 + 0.3 * rng.next())) / 10_000);
  const q = rng.pick([1, 2, 5]);
  const crr = reserveNeeded(pref, fresh * 10);
  const gr = 10_000 * Math.round((crr * (0.5 + 0.3 * rng.next())) / 10_000);
  const pl = crr - gr + 1000 * rng.int(20, 120);
  const sp = Math.max(4000, premium - fresh * q + 1000 * rng.int(2, 20));
  const eq = 1_00_000 * rng.int(6, 20);
  const tp = 1000 * rng.int(60, 180);
  const inv = 10_000 * rng.int(8, 25);
  const gain = 1000 * rng.int(3, 25);
  const left = 1000 * rng.int(30, 110);
  const paid = pref + premium;
  const raised = fresh * (10 + q);
  const bank = left + paid - raised - inv - gain;
  const [stock, tr] = [1000 * rng.int(90, 260), 1000 * rng.int(80, 220)];
  const all = eq + pref + sp + gr + pl + tp;
  const ppe = all - inv - stock - tr - bank;
  if (bank < 50_000 || bank > all / 3 || ppe < all / 4 || crr <= gr || !clean(premium)) return null;
  const fromSurplus = crr - gr;
  const spAfter = sp + fresh * q - premium;
  const plAfter = pl + gain - fromSurplus;
  const reserves = crr + spAfter + plAfter;
  const total = eq + fresh * 10 + reserves + tp;
  return {
    prompt: {
      text: `These are the balances of ${who} on 1 April 2026. On that day the company redeemed all its preference shares, which were fully paid, at a premium of ${b}%. To find the money it sold all its investments for ${inr(inv + gain)}, and issued ${num(fresh)} equity shares at ${inr(10 + q)} each. These were fully paid at once.\n\nGive the journal entries, and prepare the Balance Sheet after the redemption with notes on Share Capital and on Reserves and Surplus.`,
      tables: [given([[L.eq, eq], [L.pref, pref], [L.sp, sp], [L.gr, gr], [L.pl, pl], [L.tp, tp], [L.ppe, ppe], [L.inv, inv], [L.stock, stock], [L.tr, tr], [L.bank, bank]], ['Balance', '₹'])],
    },
    conventions: [
      'The company may use Securities Premium for the premium on redemption, and does so.',
      'For Capital Redemption Reserve it uses General Reserve first, and the surplus for the rest. Ignore tax and expenses.',
    ],
    checkpoints: [
      money('paid', 'Paid to the preference shareholders', paid, 'Face value and premium.'),
      money('crr', 'Capital Redemption Reserve', crr, 'Face value that no new share capital replaces.'),
      money('sp', 'Securities Premium after the redemption', spAfter, 'The new issue adds to it, and the redemption takes from it.', (o) => sp + fresh * q - ((o.paid ?? 0) - pref)),
      money('pl', 'Surplus after the redemption', plAfter, 'The profit on the investments comes in, and the rest of the reserve goes out.', (o) => pl + gain - ((o.crr ?? 0) - gr)),
      money('bank', 'Cash at Bank after the redemption', left, 'Two receipts and one payment.', (o) => bank + inv + gain + raised - (o.paid ?? 0)),
      money('total', 'Total of the Balance Sheet', total, 'Add the assets that remain.', (o) => ppe + stock + tr + (o.bank ?? 0)),
    ],
    answer: [
      {
        text: '**Entries**',
        tables: [
          journal(`Journal of ${who}, 1 April 2026`, [
            { dr: [['Bank', inv + gain]], cr: [['Non-current Investments', inv], ['Surplus in Statement of Profit and Loss', gain]], being: 'investments sold at a profit' },
            { dr: [['Bank', raised]], cr: [['Equity Share Capital', fresh * 10], ['Securities Premium', fresh * q]], being: `${num(fresh)} equity shares issued at ${inr(10 + q)} for the redemption` },
            { dr: [['Preference Share Capital', pref], ['Premium on Redemption of Preference Shares', premium]], cr: [['Preference Shareholders', paid]], being: `sum due on ${num(n)} preference shares` },
            { dr: [['Securities Premium', premium]], cr: [['Premium on Redemption of Preference Shares', premium]], being: 'premium on redemption provided for' },
            { dr: [['General Reserve', gr], ['Surplus in Statement of Profit and Loss', fromSurplus]], cr: [['Capital Redemption Reserve', crr]], being: 'face value not replaced by new share capital' },
            { dr: [['Preference Shareholders', paid]], cr: [['Bank', paid]], being: 'holders paid' },
          ]),
        ],
      },
      {
        text: `**Working for the bank**\n${inr(bank)} + ${inr(inv + gain)} + ${inr(raised)} − ${inr(paid)} = ${inr(left)}.`,
      },
      {
        text: '**Balance Sheet**',
        tables: [
          balanceSheetExtract(`Balance Sheet of ${who} after the redemption`, [
            ['Share Capital', 1, eq + fresh * 10],
            ['Reserves and Surplus', 2, reserves],
            ['Current liabilities: Trade Payables', null, tp],
            ['**Total equity and liabilities**', null, total],
            ['Non-current assets: Property, Plant and Equipment', null, ppe],
            ['Current assets: Inventories', null, stock],
            ['Current assets: Trade Receivables', null, tr],
            ['Current assets: Cash at Bank', null, left],
            ['**Total assets**', null, ppe + stock + tr + left],
          ]),
          note(1, 'Share Capital', [[`${num(eq / 10 + fresh)} equity shares of ₹ 10 each, fully paid`, eq + fresh * 10], ['**Total**', eq + fresh * 10]]),
          note(2, 'Reserves and Surplus', [
            ['Capital Redemption Reserve', crr],
            [`Securities Premium (${num(sp)} + ${num(fresh * q)} − ${num(premium)})`, spAfter],
            [`General Reserve (${num(gr)} − ${num(gr)})`, 0],
            [`Surplus (${num(pl)} + ${num(gain)} − ${num(fromSurplus)})`, plAfter],
            ['**Total**', reserves],
          ]),
        ],
      },
    ],
    guide: [
      step(0.5, `Sale of the investments, with a profit of ${inr(gain)}`),
      step(1, `New issue: ${inr(fresh * 10)} capital and ${inr(fresh * q)} premium`),
      step(1, `Sum due of ${inr(paid)}, and its payment`),
      step(0.5, 'Premium on redemption charged to Securities Premium'),
      step(1, `Capital Redemption Reserve of ${inr(crr)}, out of General Reserve and the surplus`),
      step(1, 'Note on Reserves and Surplus, with four balances'),
      step(0.5, 'Note on Share Capital'),
      step(0.5, `Bank balance of ${inr(left)}`),
      step(1, `Balance Sheet in the form of Schedule III, with a total of ${inr(total)}`),
    ],
    watch: [
      'The premium on the new shares does not lower Capital Redemption Reserve.',
      'Record the profit on the investments before you use the surplus.',
      'Share Capital shows the new number of equity shares and no preference shares.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const row = (label: string) => Number((s.prompt.tables?.[0]?.rows.find((r) => r[0] === label)?.[1] ?? 'NaN').replace(/,/g, ''));
  const [b, sale, fresh, price] = [/premium of (\d+)%/, /investments for ₹ ([\d,]+)/, /issued ([\d,]+) equity/, /shares at ₹ (\d+) each/].map((re) => grab(s, re)) as [number, number, number, number];
  const assets = row(L.ppe) + row(L.inv) + row(L.stock) + row(L.tr) + row(L.bank);
  if (assets !== row(L.eq) + row(L.pref) + row(L.sp) + row(L.gr) + row(L.pl) + row(L.tp)) return false;
  const paid = row(L.pref) * (1 + b / 100);
  const crr = row(L.pref) - fresh * 10;
  return agrees(s, {
    paid,
    crr,
    sp: row(L.sp) + fresh * (price - 10) - (paid - row(L.pref)),
    pl: row(L.pl) + sale - row(L.inv) - (crr - row(L.gr)),
    bank: row(L.bank) + sale + fresh * price - paid,
    total: assets + (sale - row(L.inv)) + fresh * price - paid,
  });
}

export const sheetUnit = wholeQuestion(unitsFor('A69')(1, 'Redemption and the Balance Sheet afterwards', 'Journal, Balance Sheet and two notes', { build, verify }));
