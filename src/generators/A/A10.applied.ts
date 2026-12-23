/**
 * A10 applied template: the Bills Receivable Account for a month (c9). `verify` reads the printed facts back and
 * rebuilds every row by its own route.
 */
import type { FormatQuestion, FormatRow } from '@/content/types';
import { rich } from '@/content/rich';
import type { Template } from '../api';
import {
  WHOLE,
  detailAmount,
  details,
  err,
  fmt,
  meta,
  near,
  parties,
  randomDate,
  rupees,
  sumOf,
  type Body,
} from './A10.shared';

// ---------------------------------------------------------------- c9: Bills Receivable Account for a month

const LBL = {
  bd: 'To Balance b/d',
  debtors: 'To Sundry Debtors A/c',
  creditors: 'By Sundry Creditors A/c',
  bank: 'By Bank A/c',
  disc: 'By Discount on Bills A/c',
  dishonour: 'By Sundry Debtors A/c',
  cd: 'By Balance c/d',
  total: 'Total',
} as const;

const ALTERNATIVES: Record<string, string[]> = {
  [LBL.debtors]: ['To Sundry Debtors', 'To Debtors A/c'],
  [LBL.creditors]: ['By Sundry Creditors', 'By Creditors A/c'],
  [LBL.bank]: ['By Bank', 'By Bank Account'],
  [LBL.disc]: ['By Discount on Bills', 'By Discount A/c'],
  [LBL.dishonour]: ['By Sundry Debtors', 'By Debtors A/c'],
  [LBL.cd]: ['By Balance carried down'],
  [LBL.total]: ['Totals'],
};

const FACT = {
  opening: 'Bills in hand at the start of the month',
  received: 'Bills received from customers (Bills Receivable Book total)',
  endorsed: 'Bills endorsed to suppliers',
  discounted: 'Bills discounted with the bank (amount of the bills)',
  discount: 'Discount charged by the bank',
  met: 'Bills held by the firm and met at maturity (paid into the bank)',
  dishonoured: 'Bills held by the firm and dishonoured',
  decoy: 'A bill endorsed to a supplier earlier, dishonoured this month',
} as const;

const dr = (label: string, n: number): FormatRow => ({ label, cells: [n, null] });
const cr = (label: string, n: number): FormatRow => ({ label, cells: [null, n] });

function brRows(f: Record<keyof typeof FACT, number>): FormatRow[] {
  const close = f.opening + f.received - f.endorsed - f.discounted - f.met - f.dishonoured;
  return [
    { ...dr(LBL.bd, f.opening), given: true },
    dr(LBL.debtors, f.received),
    cr(LBL.creditors, f.endorsed),
    cr(LBL.bank, f.met + f.discounted - f.discount),
    cr(LBL.disc, f.discount),
    cr(LBL.dishonour, f.dishonoured),
    cr(LBL.cd, close),
    { label: LBL.total, cells: [f.opening + f.received, f.opening + f.received], subtotal: true },
    dr(LBL.bd, close),
  ];
}

export const formatBrAccountTemplate: Template<FormatQuestion> = {
  ...meta('A10.format-bills-receivable-account', 'c9', 'format', 'complex', 6),
  generate(rng): Body<FormatQuestion> | null {
    const [firm] = parties(rng, 1) as [string];
    const step = 1000;
    const opening = rng.step(40000, 200000, step);
    const received = rng.step(80000, 400000, step);
    const pool = opening + received;
    const endorsed = rng.step(10000, Math.floor((pool * 0.15) / step) * step, step);
    const discounted = rng.step(12000, Math.floor((pool * 0.25) / 6000) * 6000, 6000);
    const discount = (discounted * rng.pick([9, 10, 12, 15, 18]) * rng.int(1, 3)) / 1200;
    const met = rng.step(10000, Math.floor((pool * 0.2) / step) * step, step);
    const dishonoured = rng.step(5000, Math.floor((pool * 0.08) / step) * step, step);
    const decoy = rng.step(5000, 40000, step);
    const f = { opening, received, endorsed, discounted, discount, met, dishonoured, decoy };
    const rows = brRows(f);
    const close = rows[6]?.cells[1] ?? 0;
    if (!(close > 0) || !Number.isInteger(discount) || decoy === dishonoured) return null;
    const month = randomDate(rng);
    const monthName = fmt(month).replace(/^\d+ /, '');
    return {
      prompt: rich(`From the summary below, prepare the Bills Receivable Account of ${firm} for ${monthName}.`, [
        details((Object.keys(FACT) as (keyof typeof FACT)[]).map((k) => [FACT[k], rupees(f[k])])),
      ]),
      conventions: [
        WHOLE,
        'Show the month’s totals, one row for each account, and all amounts paid into the bank as a single row.',
        'Bills that are endorsed or discounted leave the Bills Receivable Account when they are endorsed or discounted.',
      ],
      hints: [
        'Debit the opening bills and the bills received; credit every way a bill leaves the firm’s hands.',
        'A discounted bill leaves at its full amount: the bank part and the discount part.',
        'Does a bill that left the firm before this month pass through this account again when it is dishonoured?',
      ],
      working: [
        { title: 'Bank', text: `${rupees(met)} + (${rupees(discounted)} − ${rupees(discount)}) = ${rupees(met + discounted - discount)}` },
        { title: 'Balance c/d', text: `${rupees(opening + received)} − ${rupees(endorsed)} − ${rupees(discounted)} − ${rupees(met)} − ${rupees(dishonoured)} = ${rupees(close)}` },
        { title: 'Ignored', text: `The dishonoured bill of ${rupees(decoy)} had left the account when it was endorsed, so its dishonour is recorded between the customer and the supplier.` },
      ],
      explanation: `The account is debited with ${rupees(opening + received)} and credited with bills endorsed, discounted (bank and discount), met and dishonoured, leaving ${rupees(close)} of bills in hand.`,
      title: 'Bills Receivable Account',
      columns: ['Dr ₹', 'Cr ₹'],
      labels: rng.shuffle([LBL.bd, LBL.debtors, LBL.creditors, LBL.bank, LBL.disc, LBL.dishonour, LBL.cd, LBL.total, 'To Bank A/c', 'By Bills Payable A/c', 'To Discount on Bills A/c']),
      answer: rows,
      alternatives: ALTERNATIVES,
      errors: [
        err(LBL.dishonour, 'Included the dishonoured bill that had been endorsed earlier.', 'That bill left the Bills Receivable Account when it was endorsed; its dishonour is recorded by debiting the customer and crediting the supplier.', true),
        err(LBL.bank, 'Credited the bank with the full amount of the discounted bills.', 'The bank paid the amount less discount; the discount is credited in its own row.'),
        err(LBL.cd, 'Carried down the balance without taking off every bill that left.', 'Every bill endorsed, discounted, met or dishonoured is credited before the balance is found.'),
      ],
    };
  },
  verify(q) {
    const f = Object.fromEntries((Object.keys(FACT) as (keyof typeof FACT)[]).map((k) => [k, detailAmount(q, FACT[k])])) as Record<keyof typeof FACT, number>;
    const want = brRows(f);
    const sides = q.answer.filter((r) => !r.subtotal && r.label !== LBL.bd || r.given === true);
    const drSum = sumOf(sides.map((r) => r.cells[0] ?? 0));
    const crSum = sumOf(sides.map((r) => r.cells[1] ?? 0));
    return (
      Object.values(f).every((v) => Number.isFinite(v)) &&
      q.answer.length === want.length &&
      q.answer.every((r, i) => {
        const w = want[i];
        return w !== undefined && r.label === w.label && r.given === w.given && r.subtotal === w.subtotal && r.cells.every((c, j) => (c === null ? w.cells[j] === null : near(c, w.cells[j] ?? NaN)));
      }) &&
      near(drSum, crSum) &&
      (want[6]?.cells[1] ?? 0) > 0 &&
      q.answer.every((r) => r.given === true || q.labels.includes(r.label))
    );
  },
};

export const appliedTemplates: Template[] = [formatBrAccountTemplate] as Template[];
