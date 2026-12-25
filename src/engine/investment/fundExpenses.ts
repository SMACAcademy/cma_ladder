/** Charges that fall in slabs of the assets of a fund: the first part bears one rate, the next part another. */
export interface Slab {
  /** Width of the slab, in the same measure as the assets; Infinity for the rest. */
  width: number;
  /** Rate in per cent. */
  rate: number;
}

/** What falls into each slab, with its rate and charge. Slabs that are not reached are left out. */
export function slabParts(assets: number, slabs: readonly Slab[]): { part: number; rate: number; charge: number }[] {
  const out: { part: number; rate: number; charge: number }[] = [];
  let left = assets;
  for (const { width, rate } of slabs) {
    if (left <= 0) break;
    const part = Math.min(left, width);
    out.push({ part, rate, charge: (part * rate) / 100 });
    left -= part;
  }
  return out;
}

/** The highest yearly charge on the assets. */
export const slabCharge = (assets: number, slabs: readonly Slab[]): number => slabParts(assets, slabs).reduce((t, p) => t + p.charge, 0);
