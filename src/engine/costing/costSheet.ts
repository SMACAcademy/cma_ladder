/**
 * Cost sheet arithmetic: from raw material to profit, in the order used across the costing topics.
 *
 *   material consumed + direct wages + direct expenses      = prime cost
 *   + factory overheads                                     = gross works cost
 *   + opening work in progress - closing work in progress   = works cost
 *   + administration overheads related to production        = cost of production
 *   + opening finished goods - closing finished goods       = cost of goods sold
 *   + selling and distribution overheads                    = cost of sales
 *   sales - cost of sales                                   = profit (a loss is negative)
 *
 * Pure functions on exact figures; the caller rounds. Every amount must be finite and not negative.
 */

export interface Stock {
  opening: number;
  closing: number;
}

export interface MaterialInput {
  purchases: number;
  opening?: number;
  closing?: number;
  carriageInward?: number;
  /** Purchases sent back to suppliers. */
  returns?: number;
}

export interface CostSheetInput {
  /** Purchases and stocks, or the cost of the material consumed when it is already known. */
  material: MaterialInput | number;
  directWages: number;
  directExpenses?: number;
  factoryOverheads?: number;
  /** Valued at works cost. */
  workInProgress?: Stock;
  /** Only administration overheads related to production. */
  administration?: number;
  /** Valued at cost of production. */
  finishedGoods?: Stock;
  sellingDistribution?: number;
  sales?: number;
}

export interface CostSheet {
  materialConsumed: number;
  primeCost: number;
  /** Prime cost plus factory overheads, before work in progress. */
  grossWorksCost: number;
  worksCost: number;
  costOfProduction: number;
  costOfGoodsSold: number;
  costOfSales: number;
  /** Null when no sales are given. */
  profit: number | null;
}

function amount(name: string, n: number): number {
  if (!Number.isFinite(n) || n < 0) throw new RangeError(`${name} must be a finite amount of zero or more, got ${n}`);
  return n;
}

export function materialConsumed(m: MaterialInput): number {
  const used =
    amount('opening material', m.opening ?? 0) +
    amount('purchases', m.purchases) +
    amount('carriage inward', m.carriageInward ?? 0) -
    amount('returns', m.returns ?? 0) -
    amount('closing material', m.closing ?? 0);
  return amount('material consumed', used);
}

const change = (name: string, s: Stock | undefined) => (s ? amount(`opening ${name}`, s.opening) - amount(`closing ${name}`, s.closing) : 0);

export function costSheet(p: CostSheetInput): CostSheet {
  const material = typeof p.material === 'number' ? amount('material', p.material) : materialConsumed(p.material);
  const primeCost = material + amount('direct wages', p.directWages) + amount('direct expenses', p.directExpenses ?? 0);
  const grossWorksCost = primeCost + amount('factory overheads', p.factoryOverheads ?? 0);
  const worksCost = amount('works cost', grossWorksCost + change('work in progress', p.workInProgress));
  const costOfProduction = worksCost + amount('administration overheads', p.administration ?? 0);
  const costOfGoodsSold = amount('cost of goods sold', costOfProduction + change('finished goods', p.finishedGoods));
  const costOfSales = costOfGoodsSold + amount('selling and distribution overheads', p.sellingDistribution ?? 0);
  return {
    materialConsumed: material,
    primeCost,
    grossWorksCost,
    worksCost,
    costOfProduction,
    costOfGoodsSold,
    costOfSales,
    profit: p.sales === undefined ? null : amount('sales', p.sales) - costOfSales,
  };
}

const percentOf = (base: number, pct: number) => (amount('base', base) * amount('percentage', pct)) / 100;

/** An overhead as a percentage of its base. */
export function overheadRate(overhead: number, base: number): number {
  if (!(amount('base', base) > 0)) throw new RangeError('the base of an overhead rate must be above zero');
  return (amount('overhead', overhead) * 100) / base;
}

/** Selling price when profit is a percentage of cost. */
export const priceFromProfitOnCost = (cost: number, pct: number): number => amount('cost', cost) + percentOf(cost, pct);

/** Selling price when profit is a percentage of the selling price itself. */
export function priceFromProfitOnSales(cost: number, pct: number): number {
  if (!(pct >= 0 && pct < 100)) throw new RangeError(`profit on sales must be from 0 to below 100 per cent, got ${pct}`);
  return (amount('cost', cost) * 100) / (100 - pct);
}

/** Profit on sales for a given profit on cost: 25% on cost is 20% on sales. */
export const profitOnSalesFromCost = (pct: number): number => (amount('percentage', pct) * 100) / (100 + pct);

/** Profit on cost for a given profit on sales: 20% on sales is 25% on cost. */
export function profitOnCostFromSales(pct: number): number {
  if (!(pct >= 0 && pct < 100)) throw new RangeError(`profit on sales must be from 0 to below 100 per cent, got ${pct}`);
  return (pct * 100) / (100 - pct);
}

/** Units left in stock. */
export function closingUnits(p: { opening?: number; produced: number; sold: number }): number {
  return amount('closing units', amount('opening units', p.opening ?? 0) + amount('units produced', p.produced) - amount('units sold', p.sold));
}

/** Closing finished goods at the cost of production per unit of the period. */
export function closingStockValue(costOfProduction: number, produced: number, units: number): number {
  if (!(produced > 0)) throw new RangeError('units produced must be above zero');
  return (amount('cost of production', costOfProduction) * amount('closing units', units)) / produced;
}

export interface EstimateInput {
  material: number;
  directWages: number;
  directExpenses?: number;
  /** Factory overheads as a percentage of direct wages. */
  factoryPctOfWages: number;
  /** Administration overheads related to production, as a percentage of works cost. */
  administrationPctOfWorks?: number;
  /** Selling and distribution overheads as a percentage of works cost. */
  sellingPctOfWorks?: number;
  /** Profit wanted, on cost or on the price. */
  profitPct: number;
  profitOn: 'cost' | 'price';
}

/** An estimate for a quotation: the cost sheet built with overhead percentages, and the price to quote. */
export function estimate(p: EstimateInput): CostSheet & { price: number; profit: number } {
  const factoryOverheads = percentOf(p.directWages, p.factoryPctOfWages);
  const works = costSheet({ material: p.material, directWages: p.directWages, directExpenses: p.directExpenses ?? 0, factoryOverheads }).worksCost;
  const sheet = costSheet({
    material: p.material,
    directWages: p.directWages,
    directExpenses: p.directExpenses ?? 0,
    factoryOverheads,
    administration: percentOf(works, p.administrationPctOfWorks ?? 0),
    sellingDistribution: percentOf(works, p.sellingPctOfWorks ?? 0),
  });
  const price = p.profitOn === 'cost' ? priceFromProfitOnCost(sheet.costOfSales, p.profitPct) : priceFromProfitOnSales(sheet.costOfSales, p.profitPct);
  return { ...sheet, price, profit: price - sheet.costOfSales };
}
