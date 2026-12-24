/** F13.d1: schedule of changes in working capital, funds from operations and the fund flow statement, from two balance sheets. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, figure, given, grab, inr, num, pickFirm, rupeeCheck, statement, step, unitsFor, type Row } from './F10.kit';

/** A line of the schedule: both balances, then the effect on working capital under a rise or a fall. */
export const scheduleLine = (label: string, was: number, now: number, owed = false): Row => {
  const effect = owed ? was - now : now - was;
  return [label, was, now, effect > 0 ? effect : null, effect < 0 ? -effect : null] as unknown as Row;
};

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const t = 10_000;
  const k = (a: number, b: number) => t * rng.int(a, b);
  const either = (a: number, b: number) => k(a, b) * (rng.bool() ? 1 : -1);
  const o = { capital: k(80, 120), reserve: k(10, 25), surplus: k(12, 30), debentures: k(30, 50), tax: k(8, 16), dividend: k(8, 14), creditors: k(20, 35), goodwill: k(8, 14), stock: k(25, 40), debtors: k(20, 35) };
  const bank0 = k(12, 30);
  const plant0 = o.capital + o.reserve + o.surplus + o.debentures + o.tax + o.dividend + o.creditors - bank0 - o.goodwill - o.stock - o.debtors;
  const [rise, toReserve, dividend1, taxPaid, tax1] = [k(3, 12), k(2, 6), k(8, 15), k(7, 15), k(8, 16)];
  const charge = tax1 + taxPaid - o.tax;
  const [depreciation, written, book] = [k(10, 18), k(1, 4), k(3, 7)];
  const gain = rng.bool();
  const diff = rng.pick([5000, 10_000, 15_000]);
  const price = gain ? book + diff : book - diff;
  const [up, issued, redeemed] = [k(3, 12), k(10, 30), k(5, 15)];
  const ffo = rise + toReserve + dividend1 + charge + depreciation + written + (gain ? -diff : diff);
  const sources = ffo + issued + price;
  const uses = sources - up;
  const bought = uses - redeemed - taxPaid - o.dividend;
  const [dStock, dDebtors, dCreditors] = [either(2, 9), either(2, 8), either(2, 8)];
  const bank1 = bank0 + up - dStock - dDebtors + dCreditors;
  if (bought < 150_000 || bank1 < 40_000 || bank1 === bank0 || charge < 50_000 || tax1 === o.tax || dividend1 === o.dividend) return null;
  const plant1 = plant0 + bought - depreciation - book;
  const funds = [
    ['Equity share capital', o.capital, o.capital + issued], ['General reserve', o.reserve, o.reserve + toReserve], ['Profit and loss balance', o.surplus, o.surplus + rise], ['Debentures', o.debentures, o.debentures - redeemed],
    ['Provision for tax', o.tax, tax1], ['Provision for dividend', o.dividend, dividend1], ['Creditors', o.creditors, o.creditors + dCreditors],
  ] as const;
  const assets = [['Goodwill', o.goodwill, o.goodwill - written], ['Plant, at book value', plant0, plant1], ['Stock', o.stock, o.stock + dStock], ['Debtors', o.debtors, o.debtors + dDebtors], ['Bank', bank0, bank1]] as const;
  const total = (rows: readonly (readonly [string, number, number])[], c: 1 | 2) => rows.reduce((s, r) => s + r[c], 0);
  const wc0 = o.stock + o.debtors + bank0 - o.creditors;

  return {
    prompt: {
      text: `Prepare for ${firm}, for the year ended 31 March 2027:\n(a) a schedule of changes in working capital;\n(b) a statement of funds from operations;\n(c) a fund flow statement.\n\nNotes of the year:\n1. Depreciation of ${inr(depreciation)} was charged on plant.\n2. Plant with a book value of ${inr(book)} was sold for ${inr(price)}.\n3. Tax of ${inr(taxPaid)} was paid. Last year’s provision for dividend was paid in full.`,
      tables: [given('Balance sheets', ['31 March 2026', '31 March 2027'], [...funds, ['**Total**', total(funds, 1), total(funds, 2)], ...assets, ['**Total**', total(assets, 1), total(assets, 2)]])],
    },
    conventions: ['The provisions for tax and dividend are **not** treated as current liabilities.', 'Shares were issued for cash at face value, and debentures were redeemed at face value.'],
    checkpoints: [
      rupeeCheck('up', 'Rise in working capital, from the schedule', up, 'Current assets less creditors, this year against last year.'),
      rupeeCheck('charge', 'Provision for tax made this year', charge, 'Work it out from the two balances and the tax paid.'),
      rupeeCheck('ffo', 'Funds from operations', ffo, 'Start from the rise in the profit and loss balance, and add back what moved no funds.', (own) => (own.charge ?? 0) + ffo - charge),
      rupeeCheck('bought', 'Plant bought', bought, 'Rebuild the plant account at book value.'),
      rupeeCheck('sources', 'Total of the sources', sources, 'Funds from operations, new shares, and the plant sold.', (own) => (own.ffo ?? 0) + sources - ffo),
    ],
    answer: [
      { text: '**(a) Schedule of changes in working capital**', tables: [statement('Schedule of changes in working capital', ['31 March 2026', '31 March 2027', 'Rise', 'Fall'], [
        scheduleLine('Stock', o.stock, o.stock + dStock), scheduleLine('Debtors', o.debtors, o.debtors + dDebtors), scheduleLine('Bank', bank0, bank1), scheduleLine('Creditors', o.creditors, o.creditors + dCreditors, true),
        ['**Working capital**', wc0, wc0 + up, up, null] as unknown as Row,
      ])] },
      { text: `**Working notes**\n1. Provision for tax made = ${num(tax1)} + ${num(taxPaid)} − ${num(o.tax)} = ${inr(charge)}.\n2. ${gain ? 'Profit' : 'Loss'} on plant sold = ${gain ? `${num(price)} − ${num(book)}` : `${num(book)} − ${num(price)}`} = ${inr(diff)}.\n3. Plant bought = ${num(plant1)} + ${num(depreciation)} + ${num(book)} − ${num(plant0)} = ${inr(bought)}.` },
      { text: '**(b) Funds from operations**', tables: [statement('Statement of funds from operations', ['₹'], [
        ['Rise in the profit and loss balance', rise], ['Add: Moved to general reserve', toReserve], ['Add: Provision for dividend made', dividend1], ['Add: Provision for tax made', charge], ['Add: Depreciation', depreciation], ['Add: Goodwill written off', written],
        [gain ? 'Less: Profit on sale of plant' : 'Add: Loss on sale of plant', gain ? -diff : diff], ['**Funds from operations**', ffo],
      ])] },
      { text: '**(c) Fund flow statement**', tables: [statement('Fund Flow Statement for the year ended 31 March 2027', ['₹'], [
        ['Funds from operations', ffo], ['Equity shares issued', issued], ['Plant sold', price], ['**Total of the sources**', sources],
        ['Plant bought', bought], ['Debentures redeemed', redeemed], ['Tax paid', taxPaid], ['Dividend paid, for last year', o.dividend], ['**Total of the applications**', uses],
        ['**Rise in working capital**', up],
      ])] },
    ],
    guide: [
      step(1, 'Schedule with the four current items only, each with its effect'),
      step(0.5, `Rise in working capital of ${inr(up)}`),
      step(0.5, `Provision for tax made, ${inr(charge)}`),
      step(1, 'Reserve and both provisions added back to the rise in the balance'),
      step(1, `Depreciation, goodwill and the ${gain ? 'profit' : 'loss'} on plant treated correctly, giving ${inr(ffo)}`),
      step(1, `Plant bought, ${inr(bought)}`),
      step(1, `Sources of ${inr(sources)}, with the full price of the plant sold`),
      step(1, 'Applications with the tax and the dividend that were paid, and agreement with the schedule'),
    ],
    watch: [
      'The two provisions must stay out of the schedule, as they are not current liabilities here.',
      'Add back the provisions made this year, and show the payments made this year. They are different figures.',
      'Goodwill fell because it was written off. No goodwill was sold.',
      `Take the price of the plant as a source, and clear the ${gain ? 'profit' : 'loss'} from the funds from operations.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const now = (l: string) => figure(s, l, 2);
  const was = (l: string) => figure(s, l, 1);
  const d = (l: string) => now(l) - was(l);
  const [dep, book, price, paid] = [grab(s, /Depreciation of ₹ ([\d,]+)/), grab(s, /book value of ₹ ([\d,]+)/), grab(s, /sold for ₹ ([\d,]+)/), grab(s, /Tax of ₹ ([\d,]+)/)];
  const up = d('Stock') + d('Debtors') + d('Bank') - d('Creditors');
  const charge = d('Provision for tax') + paid;
  const ffo = d('Profit and loss balance') + d('General reserve') + now('Provision for dividend') + charge + dep - d('Goodwill') + book - price;
  const bought = d('Plant, at book value') + dep + book;
  const sources = ffo + d('Equity share capital') + price;
  return sources - bought + d('Debentures') - paid - was('Provision for dividend') === up && agrees(s, { up, charge, ffo, bought, sources });
}

export const wholeUnit = unitsFor('F13')(1, 'The whole statement', 'The schedule, funds from operations and the fund flow statement from two balance sheets', { build, verify });
