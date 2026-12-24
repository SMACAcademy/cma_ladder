/** Hire purchase and instalment sales: interest in each instalment, the cash price worked back, and interest shared out when no rate is known. */

export interface HireLine {
  /** Cash price still owed when the period begins. */
  open: number;
  interest: number;
  instalment: number;
  /** The part of the instalment that pays off cash price. */
  principal: number;
  close: number;
}

/** Interest in each instalment, on the cash price still owed. `owed` is the cash price less the down payment; `rate` is per cent for one period. */
export function hireSchedule(owed: number, rate: number, instalments: readonly number[]): HireLine[] {
  let open = owed;
  return instalments.map((instalment) => {
    const interest = (open * rate) / 100;
    const line = { open, interest, instalment, principal: instalment - interest, close: open + interest - instalment };
    open = line.close;
    return line;
  });
}

/** Instalments that pay off the given parts of the cash price, each with interest on what is still owed. */
export function instalmentsFor(parts: readonly number[], rate: number): number[] {
  let owed = parts.reduce((a, b) => a + b, 0);
  return parts.map((p) => {
    const x = p + (owed * rate) / 100;
    owed -= p;
    return x;
  });
}

/** The cash price that a row of instalments pays off, worked back from the last one. The down payment is not in it. */
export function cashPriceOf(instalments: readonly number[], rate: number): number {
  return instalments.reduceRight((later, x) => ((later + x) * 100) / (100 + rate), 0);
}

/** Total interest shared in the ratio of the hire purchase price outstanding before each instalment. */
export function interestByOutstanding(total: number, instalments: readonly number[]): number[] {
  const outstanding = instalments.map((_, i) => instalments.slice(i).reduce((a, b) => a + b, 0));
  const sum = outstanding.reduce((a, b) => a + b, 0);
  return outstanding.map((o) => (total * o) / sum);
}

/** A year of selling many small articles on hire purchase. Amounts are at hire purchase price, except `value` and `expenses`. */
export interface HireTrade {
  /** Hire purchase price is cost plus this per cent. */
  markUp: number;
  /** Instalments not yet due on goods with customers, at the start of the year. */
  openHire: number;
  /** Instalments due but not received, at the start and at the end. */
  openDue: number;
  closeDue: number;
  sent: number;
  cash: number;
  /** Instalments on goods taken back: those not yet due, and those due but unpaid. */
  takenNotDue: number;
  takenDue: number;
  /** What the goods taken back are worth. */
  value: number;
  expenses: number;
}

export function hireTrading(t: HireTrade): { matured: number; closeHire: number; loss: number; profit: number; load: (x: number) => number } {
  const load = (x: number) => (x * t.markUp) / (100 + t.markUp);
  const matured = t.cash + t.closeDue + t.takenDue - t.openDue;
  const closeHire = t.openHire + t.sent - matured - t.takenNotDue;
  const loss = t.takenNotDue + t.takenDue - t.value;
  return { matured, closeHire, loss, load, profit: load(t.openHire) + load(t.sent) - load(closeHire) - loss - t.expenses };
}
