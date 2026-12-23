/**
 * Process costing arithmetic: losses and gains in a process, equivalent units by either method, and
 * the profit held in stocks when processes charge one another more than cost.
 *
 *   cost per good unit = (cost of the process - scrap value of the normal loss) / (input - normal loss)
 *
 * The same rate values good output, abnormal loss and abnormal gain. A normal loss carries no
 * equivalent units; an abnormal gain is taken off at full completion. Pure functions on exact
 * figures; the caller rounds. Amounts and units must be finite and not negative.
 */

function amount(name: string, n: number): number {
  if (!Number.isFinite(n) || n < 0) throw new RangeError(`${name} must be a finite amount of zero or more, got ${n}`);
  return n;
}

function above(name: string, n: number): number {
  if (!Number.isFinite(n) || n <= 0) throw new RangeError(`${name} must be above zero, got ${n}`);
  return n;
}

function percent(name: string, pct: number): number {
  if (!(pct >= 0 && pct <= 100)) throw new RangeError(`${name} must be from 0 to 100 per cent, got ${pct}`);
  return pct;
}

/** Units of loss to expect: a percentage of the units that enter the process. */
export const normalLossUnits = (input: number, pct: number): number => (amount('input', input) * percent('normal loss', pct)) / 100;

/** Units to put in so that `output` good units remain after each process loses its percentage, first process first. */
export function inputFor(output: number, lossPcts: readonly number[]): number {
  return lossPcts.reduce((units, pct) => (units * 100) / above('the yield', 100 - percent('normal loss', pct)), amount('output', output));
}

// ---------------------------------------------------------------- one process, no work in progress

export interface ProcessInput {
  /** Units that enter the process. */
  input: number;
  /** Every cost charged to the process, the units that enter included. */
  cost: number;
  /** Units of normal loss. */
  normalLoss: number;
  /** What one lost unit sells for. */
  scrap?: number;
  /** Good units produced. */
  output: number;
}

export interface ProcessResult {
  normalScrap: number;
  expectedOutput: number;
  unitCost: number;
  outputValue: number;
  abnormalLoss: number;
  abnormalGain: number;
  /** Value of the abnormal loss or gain in the process account. */
  abnormalValue: number;
  /** What reaches the Costing Profit and Loss Account: the value less the scrap money of those units. */
  abnormalNet: number;
  /** Money really received for scrap: every unit lost, normal or not. */
  scrapReceived: number;
}

export function processResult(p: ProcessInput): ProcessResult {
  const scrap = amount('scrap value', p.scrap ?? 0);
  const expectedOutput = above('expected output', amount('input', p.input) - amount('normal loss', p.normalLoss));
  const lost = amount('units lost', p.input - amount('output', p.output));
  const normalScrap = p.normalLoss * scrap;
  const unitCost = amount('cost after scrap', amount('cost', p.cost) - normalScrap) / expectedOutput;
  const abnormal = Math.abs(lost - p.normalLoss);
  return {
    normalScrap,
    expectedOutput,
    unitCost,
    outputValue: p.output * unitCost,
    abnormalLoss: lost > p.normalLoss ? abnormal : 0,
    abnormalGain: lost < p.normalLoss ? abnormal : 0,
    abnormalValue: abnormal * unitCost,
    abnormalNet: abnormal * (unitCost - scrap),
    scrapReceived: lost * scrap,
  };
}

// ---------------------------------------------------------------- equivalent units

export type Method = 'fifo' | 'average';

/** Units not finished, and how far each element has gone, in per cent. */
export interface PartDone<E extends string> {
  units: number;
  done: Record<E, number>;
}

export interface EquivalentInput<E extends string> {
  elements: readonly E[];
  method: Method;
  opening?: PartDone<E>;
  introduced: number;
  /** Units finished and passed on, the opening ones included. */
  completed: number;
  closing: PartDone<E>;
  normalLoss?: number;
  /** How far units of abnormal loss had gone; 100% when not given. */
  lossDone?: Record<E, number>;
}

/** The lines of a statement of equivalent production, each with its physical units and equivalent units by element. */
export interface EquivalentStatement<E extends string> {
  /** FIFO only: the work still to be done on the opening units. */
  openingFinished: Line<E> | null;
  /** Under FIFO, units both started and finished in the period; under the average method, every unit finished. */
  completed: Line<E>;
  abnormalLoss: Line<E>;
  closing: Line<E>;
  /** Taken off at full completion. */
  abnormalGain: Line<E>;
  total: Record<E, number>;
}

export interface Line<E extends string> {
  units: number;
  equivalent: Record<E, number>;
}

const each = <E extends string>(elements: readonly E[], f: (e: E) => number) => Object.fromEntries(elements.map((e) => [e, f(e)])) as Record<E, number>;

export function equivalentUnits<E extends string>(p: EquivalentInput<E>): EquivalentStatement<E> {
  const opening = amount('opening units', p.opening?.units ?? 0);
  const lost = opening + amount('units introduced', p.introduced) - amount('units completed', p.completed) - amount('closing units', p.closing.units);
  const abnormal = amount('units lost', lost) - amount('normal loss', p.normalLoss ?? 0);
  const line = (units: number, pct: (e: E) => number): Line<E> => ({ units, equivalent: each(p.elements, (e) => (units * percent(`completion of ${e}`, pct(e))) / 100) });

  const fifo = p.method === 'fifo' && p.opening !== undefined;
  const openingFinished = fifo ? line(opening, (e) => 100 - (p.opening as PartDone<E>).done[e]) : null;
  const completed = line(amount('units started and completed', fifo ? p.completed - opening : p.completed), () => 100);
  const abnormalLoss = line(Math.max(abnormal, 0), (e) => p.lossDone?.[e] ?? 100);
  const closing = line(p.closing.units, (e) => p.closing.done[e]);
  const abnormalGain = line(Math.max(-abnormal, 0), () => 100);
  const total = each(p.elements, (e) => (openingFinished?.equivalent[e] ?? 0) + completed.equivalent[e] + abnormalLoss.equivalent[e] + closing.equivalent[e] - abnormalGain.equivalent[e]);
  return { openingFinished, completed, abnormalLoss, closing, abnormalGain, total };
}

export interface Evaluation<E extends string> {
  rates: Record<E, number>;
  /** Cost of one unit complete in every element. */
  unitCost: number;
  /** Everything passed on, with the cost brought forward under FIFO. */
  completed: number;
  /** FIFO only: the cost of finishing the opening units. */
  openingFinished: number;
  abnormalLoss: number;
  abnormalGain: number;
  closing: number;
}

/**
 * Values the statement. `costs` are the costs of the period by element, after taking off the scrap value
 * of the normal loss. `openingCosts` are the costs brought forward: part of the rates under the average method,
 * added whole to the units completed under FIFO.
 */
export function evaluate<E extends string>(
  p: Pick<EquivalentInput<E>, 'elements' | 'method'>,
  statement: EquivalentStatement<E>,
  costs: Record<E, number>,
  openingCosts?: Record<E, number>,
): Evaluation<E> {
  const brought = (e: E) => amount(`opening ${e}`, openingCosts?.[e] ?? 0);
  const rates = each(p.elements, (e) => (amount(e, costs[e]) + (p.method === 'average' ? brought(e) : 0)) / above(`equivalent units of ${e}`, statement.total[e]));
  const value = (l: Line<E> | null) => (l ? p.elements.reduce((sum, e) => sum + l.equivalent[e] * rates[e], 0) : 0);
  const openingFinished = value(statement.openingFinished);
  const forward = p.method === 'fifo' ? p.elements.reduce((sum, e) => sum + brought(e), 0) : 0;
  return {
    rates,
    unitCost: p.elements.reduce((sum, e) => sum + rates[e], 0),
    completed: forward + openingFinished + value(statement.completed),
    openingFinished,
    abnormalLoss: value(statement.abnormalLoss),
    abnormalGain: value(statement.abnormalGain),
    closing: value(statement.closing),
  };
}

// ---------------------------------------------------------------- inter-process profit

/** An amount split into what it cost the business and the profit the processes have added. */
export interface Layers {
  cost: number;
  profit: number;
}

export const totalOf = (l: Layers): number => l.cost + l.profit;

/** The part of `stock` taken from a pool, with profit in the same proportion as the pool. */
export function stockLayers(pool: Layers, stock: number): Layers {
  const profit = (amount('stock', stock) * pool.profit) / above('the pool', totalOf(pool));
  return { cost: stock - profit, profit };
}

export type ProfitBasis = 'cost' | 'transfer price';

/** Profit to add to `cost` when it is a percentage of cost, or of the transfer price itself. */
export function transferProfit(cost: number, pct: number, on: ProfitBasis): number {
  if (on === 'cost') return (amount('cost', cost) * amount('profit', pct)) / 100;
  return (amount('cost', cost) * percent('profit', pct)) / above('100 less the profit', 100 - pct);
}

export interface InterProcessStage {
  opening?: Layers;
  /** What the process before charged. */
  received?: Layers;
  /** Material and wages: costs that closing stock at prime cost includes. */
  primeCosts: number;
  /** Closing stock at the total figure, valued at prime cost to this process. */
  closing?: number;
  overheads?: number;
  profitPct: number;
  on: ProfitBasis;
}

export interface StageResult {
  /** Everything before closing stock is taken off. */
  prime: Layers;
  closing: Layers;
  /** What the process charges the next one. */
  transfer: Layers;
  /** The profit this process adds. */
  added: number;
}

export function interProcessStage(p: InterProcessStage): StageResult {
  const none = { cost: 0, profit: 0 };
  const [opening, received] = [p.opening ?? none, p.received ?? none];
  const prime = { cost: opening.cost + received.cost + amount('prime costs', p.primeCosts), profit: opening.profit + received.profit };
  const closing = p.closing ? stockLayers(prime, p.closing) : none;
  const cost = prime.cost - closing.cost + amount('overheads', p.overheads ?? 0);
  const profit = prime.profit - closing.profit;
  const added = transferProfit(cost + profit, p.profitPct, p.on);
  return { prime, closing, transfer: { cost, profit: profit + added }, added };
}
