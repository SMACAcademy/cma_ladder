/**
 * The stores ledger of one item: receipts, issues, returns and shortages priced by first in first out, by the
 * weighted average, or by last in first out.
 *
 * Under FIFO and LIFO stock is kept in layers. Goods returned to store come back at the price given and take
 * their place after the stock then in hand, as a fresh receipt does. Under the weighted average every receipt
 * and return gives a new average, and issues and shortages leave it as it was. Pure functions on exact
 * figures; the caller rounds.
 */

export type Pricing = 'fifo' | 'average' | 'lifo';

export type Movement =
  /** Goods bought, opening stock, or goods returned to store from a job at their issue price. */
  | { kind: 'in'; qty: number; rate: number }
  /** Goods issued, or found short, at the price the method gives. */
  | { kind: 'out'; qty: number }
  /** Goods sent back to the supplier at the price of their own receipt. */
  | { kind: 'back'; qty: number; rate: number };

export interface Layer {
  qty: number;
  rate: number;
}

export interface LedgerLine {
  /** What moved, at which price: one entry for each layer touched. */
  moved: Layer[];
  amount: number;
  /** Stock after the movement, oldest first; one layer under the weighted average. */
  balance: Layer[];
  balanceQty: number;
  balanceValue: number;
}

export const layersValue = (ls: readonly Layer[]): number => ls.reduce((s, l) => s + l.qty * l.rate, 0);
export const layersQty = (ls: readonly Layer[]): number => ls.reduce((s, l) => s + l.qty, 0);

function above(name: string, n: number): number {
  if (!Number.isFinite(n) || n <= 0) throw new RangeError(`${name} must be above zero, got ${n}`);
  return n;
}

export function storesLedger(method: Pricing, movements: readonly Movement[]): LedgerLine[] {
  let stock: Layer[] = [];
  return movements.map((m) => {
    above('quantity', m.qty);
    let moved: Layer[];
    if (m.kind === 'in') {
      moved = [{ qty: m.qty, rate: above('rate', m.rate) }];
      stock = method === 'average' ? [merge([...stock, ...moved])] : join([...stock, ...moved]);
    } else {
      if (m.qty > layersQty(stock) + 1e-9) throw new RangeError(`cannot take ${m.qty} from a stock of ${layersQty(stock)}`);
      if (m.kind === 'back') {
        moved = [{ qty: m.qty, rate: above('rate', m.rate) }];
        stock = method === 'average' ? without(stock, m) : drop(stock, m);
      } else {
        const taken = take(method === 'lifo' ? [...stock].reverse() : stock, m.qty);
        moved = taken.moved;
        stock = method === 'lifo' ? taken.left.reverse() : taken.left;
      }
    }
    return { moved, amount: layersValue(moved), balance: stock, balanceQty: layersQty(stock), balanceValue: layersValue(stock) };
  });
}

const merge = (ls: readonly Layer[]): Layer => ({ qty: layersQty(ls), rate: layersValue(ls) / layersQty(ls) });

/** Neighbouring layers at one price are one layer. */
const join = (ls: readonly Layer[]): Layer[] =>
  ls.reduce<Layer[]>((out, l) => {
    const last = out[out.length - 1];
    if (last && last.rate === l.rate) return [...out.slice(0, -1), { qty: last.qty + l.qty, rate: l.rate }];
    return [...out, l];
  }, []);

function take(stock: readonly Layer[], qty: number): { moved: Layer[]; left: Layer[] } {
  const moved: Layer[] = [];
  const left: Layer[] = [];
  let need = qty;
  for (const l of stock) {
    const used = Math.min(need, l.qty);
    if (used > 0) moved.push({ qty: used, rate: l.rate });
    if (l.qty - used > 0) left.push({ qty: l.qty - used, rate: l.rate });
    need -= used;
  }
  return { moved, left };
}

/** Takes goods out of the newest layer at their own price. */
function drop(stock: readonly Layer[], m: Layer): Layer[] {
  const at = stock.map((l) => l.rate).lastIndexOf(m.rate);
  const layer = stock[at];
  if (!layer || layer.qty < m.qty) throw new RangeError(`no layer of ${m.qty} at ${m.rate}`);
  return stock.flatMap((l, i) => (i !== at ? [l] : l.qty === m.qty ? [] : [{ qty: l.qty - m.qty, rate: l.rate }]));
}

function without(stock: readonly Layer[], m: Layer): Layer[] {
  const qty = layersQty(stock) - m.qty;
  return qty === 0 ? [] : [{ qty, rate: above('rate after the return', (layersValue(stock) - m.qty * m.rate) / qty) }];
}
