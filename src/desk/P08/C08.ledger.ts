/** C08.d2 and C08.d3: the stores ledger by first in, first out and by the weighted average, with a return and a shortage. */
import { storesLedger, type Layer, type LedgerLine, type Movement } from '@/engine/costing/storesLedger';
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { RATE_SLACK, agrees, clean, inr, num, pickFirm, pickMonth, slack, step, unitsFor } from './kit';

const unitOf = unitsFor('C08');
const ITEMS = [['copper rod', 'kg'], ['lacquer', 'litres'], ['steel wire', 'kg'], ['engine oil', 'litres'], ['cotton cloth', 'metres'], ['solder', 'kg'], ['nickel plate', 'kg'], ['fabric glue', 'litres']] as const;

const lots = (ls: readonly Layer[]) => ls.map((l) => `${num(l.qty)} × ${num(l.rate)}`).join(' + ');
const amount = (ls: readonly Layer[], total: number) => `${lots(ls)} = ${num(total)}`;

interface Case {
  open: Layer;
  lot: Layer;
  first: number;
  back: number;
  lot2: Layer;
  second: number;
  short: number;
}

/** A receipt that brings the average of a stock to another whole rupee. */
function towards(rng: Rng, stock: Layer): Layer | null {
  const average = stock.rate + rng.pick([-1, 1, 1]) * rng.int(2, 5);
  const qty = stock.qty * rng.pick([0.5, 1, 2]);
  const rate = average + ((average - stock.rate) * stock.qty) / qty;
  return qty % 10 === 0 && qty >= 80 && qty <= 900 && clean(rate) && rate >= 15 ? { qty, rate: Math.round(rate) } : null;
}

function draw(rng: Rng): Case | null {
  const open = { qty: rng.step(200, 500, 50), rate: rng.int(30, 90) };
  const lot = towards(rng, open);
  if (!lot || lot.rate === open.rate) return null;
  const average = (open.qty * open.rate + lot.qty * lot.rate) / (open.qty + lot.qty);
  // The first issue runs over both lots, and what comes back is from the second of them.
  const first = open.qty + 10 * rng.int(4, Math.max(4, Math.floor(lot.qty / 20)));
  const back = 10 * rng.int(1, 3);
  const held = open.qty + lot.qty - first + back;
  if (first - open.qty >= lot.qty || held < 60) return null;
  const lot2 = towards(rng, { qty: held, rate: average });
  if (!lot2 || lot2.rate === lot.rate) return null;
  const second = held + 10 * rng.int(2, Math.max(2, Math.floor(lot2.qty / 20)));
  const short = rng.int(2, 9);
  return second + short + 20 > held + lot2.qty ? null : { open, lot, first, back, lot2, second, short };
}

/** The movements with the price at which the goods returned had been issued. */
const movesOf = (c: Case, returned: number): Movement[] => [
  { kind: 'in', ...c.open }, { kind: 'in', ...c.lot }, { kind: 'out', qty: c.first }, { kind: 'in', qty: c.back, rate: returned }, { kind: 'in', ...c.lot2 }, { kind: 'out', qty: c.second }, { kind: 'out', qty: c.short },
];
const DATES = [1, 5, 11, 16, 20, 27, 30] as const;
const WHAT = ['Opening stock', 'Received', 'Issued to Job 41', 'Returned by Job 41', 'Received', 'Issued to Job 45', 'Shortage'] as const;

/** The ledger as a table: receipts, issues and balance after each line. */
function ledgerTable(ledger: readonly LedgerLine[], moves: readonly Movement[], month: string, unit: string) {
  const short = month.split(' ')[0];
  return {
    caption: `Stores ledger for ${month} (quantity in ${unit}, price and value in ₹)`,
    head: ['Date', 'Particulars', 'Receipts', 'Issues', 'Balance'],
    rows: ledger.map((l, k) => [`${DATES[k]} ${short}`, WHAT[k] as string, moves[k]?.kind === 'in' ? amount(l.moved, l.amount) : '—', moves[k]?.kind === 'in' ? '—' : amount(l.moved, l.amount), amount(l.balance, l.balanceValue)]),
  };
}

const moneyIn = (c: Case) => c.open.qty * c.open.rate + c.lot.qty * c.lot.rate + c.lot2.qty * c.lot2.rate;

function sheet(rng: Rng, method: 'fifo' | 'average'): DeskSheet | null {
  const c = draw(rng);
  if (!c) return null;
  const average1 = (c.open.qty * c.open.rate + c.lot.qty * c.lot.rate) / (c.open.qty + c.lot.qty);
  const fifo = method === 'fifo';
  const returned = fifo ? c.lot.rate : average1;
  const moves = movesOf(c, returned);
  const ledger = storesLedger(method, moves);
  const line = (k: number) => ledger[k] as LedgerLine;
  const [i1, i2, short, close] = [line(2).amount, line(5).amount, line(6).amount, line(6).balanceValue];
  const back = c.back * returned;
  const jobs = i1 - back + i2;
  const rate2 = line(4).balance[0]?.rate ?? NaN;
  if (!clean(i1, i2, short, close, jobs, average1) || (!fifo && !clean(rate2))) return null;
  const left = line(6).balanceQty;
  const held = c.open.qty + c.lot.qty - c.first + c.back;
  const [firm, month, [item, unit]] = [pickFirm(rng), pickMonth(rng), rng.pick(ITEMS)];
  const day = (k: number) => `${DATES[k]} ${month.split(' ')[0]}`;
  const name = fifo ? 'first in, first out' : 'weighted average';

  const prompt = {
    text: `The movements of ${item} in the store of ${firm} in ${month} are given below. The count on ${day(6)} found ${num(c.short)} ${unit} fewer than the record. They had been ruined when an overloaded rack fell, which is not normal.\n\n(a) Write up the stores ledger by the ${name} method.\n(b) Find the material cost charged to the jobs in the month, net of the return.\n(c) State how the shortage is treated in the cost accounts.`,
    tables: [
      {
        head: ['Date', 'Movement', `Quantity (${unit})`, `Price a ${unit.replace(/s$/, '')}`],
        rows: [
          [day(0), 'Opening stock', num(c.open.qty), inr(c.open.rate)],
          [day(1), 'Received', num(c.lot.qty), inr(c.lot.rate)],
          [day(2), 'Issued to Job 41', num(c.first), '—'],
          [day(3), 'Returned to store by Job 41', num(c.back), 'As issued'],
          [day(4), 'Received', num(c.lot2.qty), inr(c.lot2.rate)],
          [day(5), 'Issued to Job 45', num(c.second), '—'],
        ],
      },
    ],
  };

  const jobsPoint: Checkpoint = {
    id: 'jobs', label: 'Material cost charged to the jobs', unit: 'rupees', value: jobs, tolerance: fifo ? 3 : slack(c.first + c.second),
    look: 'Add the two issues and take off the value of the goods returned.',
    fromOwn: fifo ? (own) => (own.first ?? 0) - back + (own.second ?? 0) : (own) => (c.first - c.back) * (own.rate ?? 0) + (own.second ?? 0),
  };
  const checkpoints: Checkpoint[] = fifo
    ? [
        { id: 'first', label: `Value of the issue on ${day(2)}`, unit: 'rupees', value: i1, tolerance: 1, look: 'Use up the opening stock first. The rest comes from the first receipt.' },
        { id: 'second', label: `Value of the issue on ${day(5)}`, unit: 'rupees', value: i2, tolerance: 1, look: 'First what was left of the first receipt, then the goods returned, then the second receipt.' },
        { id: 'short', label: 'Value of the shortage', unit: 'rupees', value: short, tolerance: 0, look: 'It is taken from the oldest goods still in stock.' },
        {
          id: 'close', label: 'Value of the closing stock', unit: 'rupees', value: close, tolerance: 4,
          look: 'What is left comes from the latest receipt.',
          fromOwn: (own) => moneyIn(c) + back - (own.first ?? 0) - (own.second ?? 0) - (own.short ?? 0),
        },
        jobsPoint,
      ]
    : [
        { id: 'rate', label: `Average price after the receipt on ${day(1)}`, unit: 'rupees', value: average1, tolerance: RATE_SLACK, look: 'Value in stock ÷ quantity in stock.' },
        { id: 'rate2', label: `Average price after the receipt on ${day(4)}`, unit: 'rupees', value: rate2, tolerance: RATE_SLACK, look: 'Take the stock left at the old average, with the goods returned, add the new receipt, and divide by the total quantity.', fromOwn: (own) => (held * (own.rate ?? 0) + c.lot2.qty * c.lot2.rate) / (held + c.lot2.qty) },
        { id: 'second', label: `Value of the issue on ${day(5)}`, unit: 'rupees', value: i2, tolerance: slack(c.second), look: 'Quantity × the second average price.', fromOwn: (own) => c.second * (own.rate2 ?? 0) },
        { id: 'close', label: 'Value of the closing stock', unit: 'rupees', value: close, tolerance: slack(left), look: 'Quantity left after the shortage × the second average price.', fromOwn: (own) => left * (own.rate2 ?? 0) },
        jobsPoint,
      ];

  const rates = fifo
    ? [
        `1. The goods returned on ${day(3)} are taken to come from the last lot touched by the issue of ${day(2)}, so they come in at ${inr(returned)}.`,
        `2. In stock before the issue of ${day(5)}, in order of use: ${lots(line(4).balance)}.`,
      ]
    : [
        `1. After ${day(1)}: (${num(c.open.qty)} × ${num(c.open.rate)} + ${num(c.lot.qty)} × ${num(c.lot.rate)}) ÷ ${num(c.open.qty + c.lot.qty)} = ${inr(average1)}.`,
        `2. The goods returned on ${day(3)} come in at ${inr(average1)}, the price at which they were issued. The average stays as it was.`,
        `3. After ${day(4)}: (${num(held)} × ${num(average1)} + ${num(c.lot2.qty)} × ${num(c.lot2.rate)}) ÷ ${num(held + c.lot2.qty)} = ${inr(rate2)}.`,
      ];

  return {
    prompt,
    conventions: fifo
      ? ['Goods returned are taken to come from the last lot touched by the issue. They take their place after the stock then in hand.', 'The shortage is priced like an issue.']
      : ['A new average is worked out after every receipt.', 'The shortage is priced like an issue.'],
    checkpoints,
    answer: [
      { text: ['**Working notes**', ...rates].join('\n') },
      { text: `**(a) Stores ledger, ${name}**`, tables: [ledgerTable(ledger, moves, month, unit)] },
      {
        text: [
          '**(b) Material cost charged to the jobs**',
          `Job 41: ${inr(i1)} − ${inr(back)} = ${inr(i1 - back)}. Job 45: ${inr(i2)}.`,
          `Total: **${inr(jobs)}**. Closing stock: ${num(left)} ${unit}, worth **${inr(close)}**.`,
          '',
          '**(c) The shortage**',
          `The ${num(c.short)} ${unit}, worth ${inr(short)}, were lost through careless storing. The loss is abnormal, so it is charged to the Costing Profit and Loss Account and not to the jobs.`,
        ].join('\n'),
      },
    ],
    guide: fifo
      ? [
          step(0.5, 'Ledger with columns for receipts, issues and balance, each lot shown with its own price'),
          step(1, `Issue of ${day(2)}: ${lots(line(2).moved)}, ${inr(i1)}`),
          step(1, `Return taken in at ${inr(returned)} and placed after the stock then in hand`),
          step(1.0, `Issue of ${day(5)}: ${lots(line(5).moved)}, ${inr(i2)}`),
          step(0.5, 'Balance after each movement shown lot by lot'),
          step(0.5, `Shortage taken off at ${inr(short)}`),
          step(1, `Closing stock of ${num(left)} ${unit}, ${inr(close)}`),
          step(1, `Material charged to the jobs, ${inr(jobs)}, with the return taken off`),
          step(0.5, 'Shortage charged to the Costing Profit and Loss Account as an abnormal loss'),
        ]
      : [
          step(0.5, 'Ledger with columns for receipts, issues and balance'),
          step(1, `Average price of ${inr(average1)} after the first receipt`),
          step(0.5, `Issue of ${day(2)} at this price, ${inr(i1)}`),
          step(0.5, `Return taken in at ${inr(average1)}, the average left as it was`),
          step(1, `Average price of ${inr(rate2)} after the second receipt`),
          step(1, `Issue of ${day(5)} at this price, ${inr(i2)}`),
          step(0.5, `Shortage taken off at ${inr(short)}`),
          step(0.5, `Closing stock of ${num(left)} ${unit}, ${inr(close)}`),
          step(1, `Material charged to the jobs, ${inr(jobs)}, with the return taken off`),
          step(0.5, 'Shortage charged to the Costing Profit and Loss Account as an abnormal loss'),
        ],
    watch: fifo
      ? [
          'Write each lot on its own in the balance column. Most mistakes come from joining lots.',
          'Check at the end: opening stock + receipts + return = issues + shortage + closing stock.',
          'Say where the returned goods stand in the order of issue. Another assumption may give other figures.',
        ]
      : [
          'An issue never changes the average price. Work out a new one only after a receipt.',
          'Do not take the simple average of two prices. Divide total value by total quantity.',
          'Check at the end: opening stock + receipts + return = issues + shortage + closing stock.',
        ],
  };
}

/** Follows single units through the store, from the printed movements only. */
function verifyWith(method: 'fifo' | 'average') {
  return (s: DeskSheet): boolean => {
    const read = (t: string | undefined) => Number((t ?? '').replace(/[^\d]/g, ''));
    const rows = s.prompt.tables?.[0]?.rows ?? [];
    const [open, lot, out1, back, lot2, out2] = rows.map((r) => ({ qty: read(r[2]), rate: read(r[3]) })) as [Layer, Layer, Layer, Layer, Layer, Layer];
    const short = Number(/found ([\d,]+) \w+ fewer/.exec(s.prompt.text)?.[1]);
    const fill = (l: Layer): number[] => Array.from({ length: l.qty }, () => l.rate);
    const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
    if (method === 'fifo') {
      const shelf = [...fill(open), ...fill(lot)];
      const first = shelf.splice(0, out1.qty);
      const returned = first.slice(-back.qty);
      shelf.push(...returned, ...fill(lot2));
      const second = sum(shelf.splice(0, out2.qty));
      const lost = sum(shelf.splice(0, short));
      return agrees(s, { first: sum(first), second, short: lost, close: sum(shelf), jobs: sum(first) - sum(returned) + second });
    }
    const rate = sum([...fill(open), ...fill(lot)]) / (open.qty + lot.qty);
    const held = open.qty + lot.qty - out1.qty + back.qty;
    const rate2 = rate + ((lot2.rate - rate) * lot2.qty) / (held + lot2.qty);
    const second = out2.qty * rate2;
    return agrees(s, { rate, rate2, second, close: (held + lot2.qty - out2.qty - short) * rate2, jobs: (out1.qty - back.qty) * rate + second });
  };
}

export const fifoUnit = unitOf(2, 'Stores ledger: first in, first out', 'A stores ledger with a return and a shortage, and the cost of the jobs', { build: (rng) => sheet(rng, 'fifo'), verify: verifyWith('fifo') });
export const averageUnit = unitOf(3, 'Stores ledger: weighted average', 'A stores ledger with a return and a shortage, and the cost of the jobs', { build: (rng) => sheet(rng, 'average'), verify: verifyWith('average') });
