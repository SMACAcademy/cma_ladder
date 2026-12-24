/**
 * A month's profit in marginal and in absorption costing, from the budget to the actual figure, when output and sales
 * differ. Stock is valued at standard cost, and the budget plans to sell what it makes. Favourable is above zero.
 */
export interface Month {
  budgeted: number;
  made: number;
  sold: number;
  price: number;
  actualPrice: number;
  variableCost: number;
  /** Fixed overhead absorbed by a unit. */
  fixedRate: number;
  fixedActual: number;
  /** All variances of variable cost together. */
  variable?: number;
}

export function twoSystems(m: Month) {
  if (!(m.budgeted > 0) || !(m.made >= 0) || !(m.sold >= 0)) throw new RangeError('units must be zero or more, and the budget above zero');
  const budgetedFixed = m.budgeted * m.fixedRate;
  const contribution = m.price - m.variableCost;
  const margin = contribution - m.fixedRate;
  const budget = m.budgeted * margin;
  const salesPrice = m.sold * (m.actualPrice - m.price);
  const expenditure = budgetedFixed - m.fixedActual;
  const variable = m.variable ?? 0;
  const same = budget + salesPrice + expenditure + variable;
  const [atProfit, atContribution] = [(m.sold - m.budgeted) * margin, (m.sold - m.budgeted) * contribution];
  const fixedVolume = (m.made - m.budgeted) * m.fixedRate;
  return {
    budget, salesPrice, expenditure, variable,
    absorption: { salesVolume: atProfit, fixedVolume, profit: same + atProfit + fixedVolume },
    marginal: { salesVolume: atContribution, profit: same + atContribution },
    /** Fixed overhead that absorption costing carries into (above zero) or out of stock. */
    inStock: (m.made - m.sold) * m.fixedRate,
  };
}
