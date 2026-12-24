/**
 * Backflush accounting: what the books show at the end of a period for each choice of trigger points, beside full costing,
 * and material worked back from the output. Money is at standard cost; the caller rounds.
 */
export type TriggerPoints = 'purchase and completion' | 'purchase and sale' | 'completion' | 'sale';

export interface BackflushPeriod {
  /** Material bought, in rupees at standard price. */
  bought: number;
  made: number;
  sold: number;
  /** Standard material and conversion cost of a unit. */
  material: number;
  conversion: number;
  /** Conversion cost really incurred. */
  spent: number;
  /** Finished units and material for units not finished (in rupees) at the start. */
  openFinished?: number;
  openMaterial?: number;
}

export interface BackflushBooks {
  /** Conversion cost charged to goods at standard. */
  allocated: number;
  /** Incurred less allocated: above zero is under-allocated. */
  under: number;
  /** Cost of goods sold after the under- or over-allocated cost has been charged to it. */
  cogs: number;
  /** Balance of the material account; null where the books have none. */
  materialStock: number | null;
  /** Balance of finished goods; null where the books have none. */
  finished: number | null;
  stock: number;
}

export function backflush(points: TriggerPoints, p: BackflushPeriod): BackflushBooks {
  const { bought, made, sold, material: m, conversion: c, spent, openFinished = 0, openMaterial = 0 } = p;
  if (sold > made + openFinished) throw new RangeError(`cannot sell ${sold} of ${made + openFinished} units`);
  const left = openFinished + made - sold;
  const atCompletion = points === 'purchase and completion' || points === 'completion';
  const allocated = (atCompletion ? made : sold) * c;
  const under = spent - allocated;
  const materialStock =
    points === 'purchase and completion' ? openMaterial + bought - made * m : points === 'purchase and sale' ? openMaterial + openFinished * m + bought - sold * m : null;
  const finished = atCompletion ? left * (m + c) : null;
  return { allocated, under, cogs: sold * (m + c) + under, materialStock, finished, stock: (materialStock ?? 0) + (finished ?? 0) };
}

/** Stock at full standard cost: material not yet used, units in process with their share of conversion, finished goods. */
export function fullCostStock(p: { rawMaterial: number; inProcess: number; donePercent: number; finished: number; material: number; conversion: number }) {
  if (p.donePercent < 0 || p.donePercent > 100) throw new RangeError(`the stage must lie between 0 and 100, got ${p.donePercent}`);
  const wipConversion = (p.inProcess * p.donePercent * p.conversion) / 100;
  const inProcess = p.inProcess * p.material + wipConversion;
  const finished = p.finished * (p.material + p.conversion);
  return { inProcess, wipConversion, finished, total: p.rawMaterial + inProcess + finished };
}

/** Material that the output calls for, against what really left the store: the gap is use that nobody reported. */
export function workedBack(p: { opening: number; bought: number; counted: number; made: number; each: number; reportedScrap?: number }) {
  const called = p.made * p.each + (p.reportedScrap ?? 0);
  const book = p.opening + p.bought - called;
  return { called, book, used: p.opening + p.bought - p.counted, gap: book - p.counted };
}
