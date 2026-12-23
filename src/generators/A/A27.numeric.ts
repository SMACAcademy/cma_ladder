/** A27 calculations: invoice price, commission, unsold stock, losses and the result of a consignment. */
import type { CommonError, EntryLine } from '@/content/types';
import { commission, consignmentResult, invoicePrice, loadingIn, unitCostInGodown, unitCostInTransit, type LoadingBasis } from '@/engine/accounting/consignment';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { PRACTICE, line, rupees as Rs } from '../shared/accountsBody';
import { asMcq } from '../shared/mcqTwin';
import { count, err } from '../shared/objective';
import { crRow, drRow, inText, pickCast, rowOf, topicKit, total, type Posed } from './A25.shared';
import { solvers } from './A27.check';

const { calc, typed, entry, format } = topicKit('A27', solvers);

// ---------------------------------------------------------------- labels and conventions

const SENT = 'Goods sent';
const COST = 'Cost of each unit';
const FREIGHT = 'Consignor’s freight and insurance';
const INWARD = 'Consignee’s unloading and carriage inward';
const SELLING = 'Consignee’s selling expenses';
const UNSOLD = 'Unsold at the year end';
const SALES = 'Total sales';
const LOADING = 'Loading';
const ORDINARY = 'Ordinary commission';
const DEL_CREDERE = 'Del credere commission';
const OVERRIDING = 'Overriding commission';
const LOT_COST = 'Cost of the goods sent';
const PAID = 'Expenses paid by the consignee';
const COMMISSION = 'Commission';
const IP_SOLD = 'Invoice price of the goods sold';

const BOTH_ON_SALES = 'Ordinary and del credere commission are both worked on total sales, cash and credit.';
const ON_EXCESS = 'Overriding commission is on the amount by which sales are above the invoice price of the goods sold.';
const STOCK_RULE = 'Unsold stock is valued at cost, with a due share of the expenses of bringing the goods to the consignee’s godown.';
const NRV = 'Its net realisable value is higher than its cost.';

const share = (n: number, pct: number) => (n * pct) / 100;
const ofSales = (n: number) => `${n}% of total sales`;

// ---------------------------------------------------------------- goods

interface Goods { name: string; unit: string; min: number; max: number; step: number }
const PIECES: Goods[] = [
  { name: 'table fans', unit: 'fans', min: 800, max: 1600, step: 50 },
  { name: 'pressure cookers', unit: 'cookers', min: 600, max: 1400, step: 50 },
  { name: 'school bags', unit: 'bags', min: 300, max: 700, step: 20 },
  { name: 'cotton sarees', unit: 'sarees', min: 500, max: 1500, step: 50 },
  { name: 'electric kettles', unit: 'kettles', min: 500, max: 1100, step: 50 },
  { name: 'wall clocks', unit: 'clocks', min: 250, max: 600, step: 10 },
  { name: 'cricket bats', unit: 'bats', min: 600, max: 1500, step: 50 },
];
const LOOSE: Goods[] = [
  { name: 'jaggery', unit: 'kg', min: 40, max: 60, step: 2 },
  { name: 'fresh ginger', unit: 'kg', min: 60, max: 110, step: 5 },
  { name: 'mustard oil', unit: 'litres', min: 120, max: 170, step: 5 },
  { name: 'dried chillies', unit: 'kg', min: 150, max: 240, step: 10 },
  { name: 'raw turmeric', unit: 'kg', min: 80, max: 140, step: 5 },
];

const qty = (n: number, g: Goods) => `${count(n)} ${g.unit}`;

/** A lot of pieces whose expenses come to whole rupees for each unit. */
function lot(rng: Rng) {
  const { A, F } = pickCast(rng);
  const g = rng.pick(PIECES);
  const units = rng.step(200, 800, 50);
  const unitCost = rng.step(g.min, g.max, g.step);
  /** Freight and carriage for each unit: 2% to 6% of cost. */
  const each = () => Math.max(6, Math.round((unitCost * rng.int(2, 6)) / 100));
  const out = each();
  const inn = each();
  return { A, F, g, units, unitCost, out, inn, freight: units * out };
}

const opening = (l: { A: string; F: string; g: Goods }) => `${l.F} sent ${l.g.name} on consignment to ${l.A}.`;

/** A loading and the way it is stated. */
function loading(rng: Rng): { pct: number; basis: LoadingBasis; text: string } {
  return rng.pick([
    { pct: 20, basis: 'cost' }, { pct: 25, basis: 'cost' }, { pct: 40, basis: 'cost' }, { pct: 50, basis: 'cost' },
    { pct: 20, basis: 'invoice' }, { pct: 25, basis: 'invoice' }, { pct: 10, basis: 'invoice' },
  ].map((x) => ({ ...x, basis: x.basis as LoadingBasis, text: `${x.pct}% on ${x.basis === 'cost' ? 'cost' : 'the invoice price'}` })));
}
const other = (b: LoadingBasis): LoadingBasis => (b === 'cost' ? 'invoice' : 'cost');
const basisWhy = (b: LoadingBasis) => (b === 'cost' ? 'Here the percentage is on cost, so cost is 100 and the invoice price is more than 100.' : 'Here the percentage is on the invoice price, so the invoice price is 100 and cost is less than 100.');

// ---------------------------------------------------------------- c3: invoice price and loading

const invoice = calc('invoice-price', 'c3', 'easy', (rng): Posed => {
  const { A, F } = pickCast(rng);
  const l = loading(rng);
  const parts = l.basis === 'cost' ? 100 : 100 - l.pct;
  const cost = parts * rng.step(600, 2400, 100);
  const ip = invoicePrice(cost, l.pct, l.basis);
  const load = ip - cost;
  return {
    text: `${F} sends goods to ${A} on consignment at an invoice price above cost. What is the invoice price?`,
    rows: [[LOT_COST, Rs(cost)], [LOADING, l.text]],
    conventions: ['Expenses are not part of the invoice price.'],
    hints: [l.basis === 'cost' ? 'Take cost as 100.' : 'Take the invoice price as 100. What is cost then?'],
    working: [['Invoice price', l.basis === 'cost' ? `${Rs(cost)} × ${100 + l.pct}/100 = ${Rs(ip)}` : `${Rs(cost)} × 100/${100 - l.pct} = ${Rs(ip)}`]],
    explanation: `The loading is ${l.text}, which comes to ${Rs(load)}. Cost and loading together are ${Rs(ip)}.`,
    answer: ip,
    errors: [
      err(invoicePrice(cost, l.pct, other(l.basis)), l.basis === 'cost' ? 'Took the percentage on the invoice price.' : 'Took the percentage on cost.', basisWhy(l.basis), true),
      err(cost - share(cost, l.pct), 'Deducted the loading from cost.', 'The invoice price is above cost, to keep the cost from the consignee.'),
      err(load, 'Gave the loading and not the price.', 'The invoice price is cost with the loading added.'),
      err(cost + 2 * load, 'Added the loading twice.', 'It is added to cost once.'),
    ],
  };
});

const loadingInStock = calc('loading-in-stock', 'c3', 'medium', (rng): Posed => {
  const { A, F } = pickCast(rng);
  const l = loading(rng);
  const whole = l.basis === 'cost' ? 100 + l.pct : 100;
  const unsold = whole * rng.step(150, 500, 10);
  const sent = unsold * rng.pick([3, 4, 5]);
  const load = loadingIn(unsold, l.pct, l.basis);
  return {
    text: `${F} sent goods to ${A} at an invoice price above cost. How much loading is removed from the value of the unsold stock?`,
    rows: [['Invoice price of the goods sent', Rs(sent)], ['Invoice price of the unsold goods', Rs(unsold)], [LOADING, l.text]],
    conventions: ['Expenses are left out of this question.'],
    hints: ['The figure given is at invoice price, not at cost.'],
    working: [['Loading in stock', `${Rs(unsold)} × ${l.pct}/${whole} = ${Rs(load)}`]],
    explanation: `In ${whole} rupees of invoice price, ${l.pct} are loading. On ${Rs(unsold)} that is ${Rs(load)}.`,
    answer: load,
    errors: [
      err(loadingIn(unsold, l.pct, other(l.basis)), l.basis === 'cost' ? `Took ${l.pct}% of the invoice price.` : 'Worked as if the loading were on cost.', basisWhy(l.basis), true),
      err(loadingIn(sent, l.pct, l.basis), 'Removed the loading on all the goods sent.', 'Only the unsold goods are in stock.'),
      err(loadingIn(sent - unsold, l.pct, l.basis), 'Removed the loading on the goods sold.', 'The question is about the goods still unsold.'),
      err(unsold - load, 'Gave the cost of the unsold goods.', 'The loading is the part above cost.'),
      err(load / 2, 'Removed half of the loading.', 'The whole of the loading in the stock is removed.'),
    ],
  };
});

const stockFromInvoice = calc('stock-from-invoice-price', 'c3', 'complex', (rng): Posed | null => {
  const x = lot(rng);
  const l = loading(rng);
  const unitCost = 60 * rng.int(6, 20);
  const freight = x.units * 12 * rng.int(2, 6);
  const ip = invoicePrice(unitCost * x.units, l.pct, l.basis);
  const unsold = x.units / rng.pick([4, 5]);
  if (!Number.isInteger(ip) || !Number.isInteger(unsold)) return null;
  const answer = (unsold / x.units) * (unitCost * x.units + freight);
  const part = unsold / x.units;
  return {
    text: `${opening(x)} The goods were sent at an invoice price above cost. At what value does the unsold stock appear in the Balance Sheet of ${x.F}?`,
    rows: [[SENT, qty(x.units, x.g)], ['Invoice price of the goods sent', Rs(ip)], [LOADING, l.text], [FREIGHT, Rs(freight)], [UNSOLD, qty(unsold, x.g)]],
    conventions: [STOCK_RULE, NRV],
    hints: ['Bring the invoice price down to cost first.', 'The freight was paid on all the goods sent.'],
    working: [
      ['Cost of the goods sent', `${Rs(ip)} × ${l.basis === 'cost' ? `100/${100 + l.pct}` : `${100 - l.pct}/100`} = ${Rs(unitCost * x.units)}`],
      ['With freight', `${Rs(unitCost * x.units)} + ${Rs(freight)} = ${Rs(unitCost * x.units + freight)}`],
      ['Unsold part', `${Rs(unitCost * x.units + freight)} × ${count(unsold)}/${count(x.units)} = ${Rs(answer)}`],
    ],
    explanation: `The Balance Sheet shows stock at cost, so the loading is taken out and a share of the freight is added: ${Rs(answer)}.`,
    answer,
    errors: [
      err(part * (ip + freight), 'Left the loading in the stock.', 'The loading is profit not yet earned, so it cannot be part of the stock.', true),
      err(part * unitCost * x.units, 'Left out the freight.', 'Freight brings the goods to the place of sale and is part of their cost.'),
      err(part * (ip - loadingIn(ip, l.pct, other(l.basis)) + freight), 'Took the loading on the wrong base.', basisWhy(l.basis)),
      err(part * unitCost * x.units + freight, 'Added all the freight to the unsold goods.', 'The goods sold bear their share of it.'),
      err(part * ip, 'Gave the invoice price of the unsold goods.', 'It contains loading and leaves out freight.'),
    ],
  };
});

// ---------------------------------------------------------------- c2: commission

function saleFigures(rng: Rng) {
  const { A, F } = pickCast(rng);
  const sales = rng.step(80000, 400000, 10000);
  return { A, F, sales, credit: Math.round((sales * rng.pick([0.3, 0.4, 0.5, 0.6])) / 1000) * 1000, ordinary: rng.pick([4, 5, 6, 8]), dc: rng.pick([1, 2, 3]) };
}

const twoCommissions = calc('two-commissions', 'c2', 'easy', (rng): Posed => {
  const x = saleFigures(rng);
  const answer = commission({ sales: x.sales, ordinaryPct: x.ordinary, delCrederePct: x.dc });
  return {
    text: `${x.A} sold goods on consignment for ${x.F}. What is the total commission of ${x.A}?`,
    rows: [[SALES, Rs(x.sales)], ['Credit sales, included in total sales', Rs(x.credit)], [ORDINARY, `${x.ordinary}%`], [DEL_CREDERE, `${x.dc}%`]],
    conventions: [BOTH_ON_SALES],
    hints: ['On what amount is each commission worked?'],
    working: [['Total commission', `${Rs(x.sales)} × (${x.ordinary}% + ${x.dc}%) = ${Rs(answer)}`]],
    explanation: `Both rates apply to total sales, so the commission is ${x.ordinary + x.dc}% of ${Rs(x.sales)}, which is ${Rs(answer)}.`,
    answer,
    errors: [
      err(share(x.sales, x.ordinary) + share(x.credit, x.dc), 'Worked the del credere commission on credit sales alone.', 'It covers the risk on credit sales, but it is worked on total sales here.', true),
      err(share(x.sales, x.ordinary), 'Left out the del credere commission.', 'It is paid in addition to the ordinary commission.'),
      err(share(x.credit, x.ordinary + x.dc), 'Worked both commissions on credit sales.', 'Commission is earned on cash sales as well.'),
      err(share(x.sales + x.credit, x.ordinary + x.dc), 'Added credit sales to total sales.', 'Total sales already include the credit sales.'),
      err(share(x.sales, x.ordinary - x.dc), 'Took one rate from the other.', 'Both commissions are paid.'),
    ],
  };
});

/** Sales above the invoice price of what was sold, with an overriding commission on the excess. */
function overFigures(rng: Rng) {
  const x = saleFigures(rng);
  const above = x.sales - Math.round((x.sales * rng.pick([0.1, 0.15, 0.2, 0.25])) / 1000) * 1000;
  return { ...x, above, pct: rng.pick([10, 15, 20, 25]) };
}

const overriding = calc('overriding-commission', 'c2', 'medium', (rng): Posed => {
  const x = overFigures(rng);
  const extra = share(x.sales - x.above, x.pct);
  const answer = commission({ sales: x.sales, ordinaryPct: x.ordinary, overriding: { pct: x.pct, above: x.above } });
  return {
    text: `${x.A} sold goods of ${x.F} above their invoice price and earns an overriding commission too. What is the total commission?`,
    rows: [[SALES, Rs(x.sales)], [IP_SOLD, Rs(x.above)], [ORDINARY, ofSales(x.ordinary)], [OVERRIDING, `${x.pct}%`]],
    conventions: [ON_EXCESS],
    hints: ['Find by how much sales beat the invoice price.'],
    working: [['Ordinary', `${Rs(x.sales)} × ${x.ordinary}% = ${Rs(share(x.sales, x.ordinary))}`], ['Overriding', `(${Rs(x.sales)} − ${Rs(x.above)}) × ${x.pct}% = ${Rs(extra)}`], ['Total', Rs(answer)]],
    explanation: `The extra commission is only on the ${Rs(x.sales - x.above)} above the invoice price: ${Rs(extra)}. With the ordinary commission the total is ${Rs(answer)}.`,
    answer,
    errors: [
      err(share(x.sales, x.ordinary + x.pct), 'Worked the overriding commission on all the sales.', 'It rewards only the part above the invoice price.', true),
      err(share(x.above, x.ordinary) + extra, 'Worked the ordinary commission on the invoice price.', 'The ordinary commission is on total sales.'),
      err(share(x.sales, x.ordinary), 'Left out the overriding commission.', 'It is paid in addition, because sales beat the invoice price.'),
      err(extra, 'Gave the overriding commission alone.', 'The ordinary commission is earned as well.'),
      err(share(x.sales, x.ordinary) + share(x.sales - x.above, x.pct + x.ordinary), 'Paid the ordinary rate twice on the excess.', 'The ordinary rate has already been applied to all the sales.'),
    ],
  };
});

const threeCommissions = calc('three-commissions', 'c2', 'complex', (rng): Posed => {
  const x = overFigures(rng);
  const answer = commission({ sales: x.sales, ordinaryPct: x.ordinary, delCrederePct: x.dc, overriding: { pct: x.pct, above: x.above } });
  const extra = share(x.sales - x.above, x.pct);
  return {
    text: `${x.A} sold goods for ${x.F}, partly on credit, and earns three kinds of commission. What is the total?`,
    rows: [[SALES, Rs(x.sales)], ['Credit sales, included in total sales', Rs(x.credit)], [IP_SOLD, Rs(x.above)], [ORDINARY, `${x.ordinary}%`], [DEL_CREDERE, `${x.dc}%`], [OVERRIDING, `${x.pct}%`]],
    conventions: [BOTH_ON_SALES, ON_EXCESS],
    hints: ['Two rates are on total sales and one is on the excess.'],
    working: [
      ['On total sales', `${Rs(x.sales)} × (${x.ordinary}% + ${x.dc}%) = ${Rs(share(x.sales, x.ordinary + x.dc))}`],
      ['On the excess', `(${Rs(x.sales)} − ${Rs(x.above)}) × ${x.pct}% = ${Rs(extra)}`],
      ['Total', Rs(answer)],
    ],
    explanation: `${x.ordinary + x.dc}% of total sales is ${Rs(share(x.sales, x.ordinary + x.dc))}, and ${x.pct}% of the excess is ${Rs(extra)}. Together they are ${Rs(answer)}.`,
    answer,
    errors: [
      err(share(x.sales, x.ordinary) + share(x.credit, x.dc) + extra, 'Worked the del credere commission on credit sales alone.', 'The terms put it on total sales.', true),
      err(share(x.sales, x.ordinary + x.dc + x.pct), 'Worked all three on total sales.', 'The overriding commission is only on the excess over the invoice price.'),
      err(share(x.above, x.ordinary + x.dc) + extra, 'Worked the first two on the invoice price.', 'They are on total sales.'),
      err(share(x.sales, x.ordinary + x.dc), 'Left out the overriding commission.', 'Sales beat the invoice price, so it is due.'),
      err(share(x.sales, x.ordinary + x.dc) + share(x.sales - x.above, x.pct + x.ordinary), 'Paid the ordinary rate twice on the excess.', 'The ordinary rate has already been applied to all the sales.'),
    ],
  };
});

const delCredereLoss = calc('del-credere-loss', 'c2', 'complex', (rng): Posed | null => {
  const x = saleFigures(rng);
  const lost = rng.step(1000, 6000, 500);
  const answer = share(x.sales, x.ordinary + x.dc) - lost;
  if (answer < 3000) return null;
  return {
    text: `${x.A} receives a del credere commission from ${x.F}. One credit customer became insolvent. What does ${x.A} finally earn from the consignment, after any loss that ${x.A} must bear?`,
    rows: [[SALES, Rs(x.sales)], ['Credit sales, included in total sales', Rs(x.credit)], [ORDINARY, `${x.ordinary}%`], [DEL_CREDERE, `${x.dc}%`], ['Lost through a customer’s insolvency', Rs(lost)]],
    conventions: [BOTH_ON_SALES],
    hints: ['What does a del credere agent promise in return for the extra commission?'],
    working: [['Commission', `${Rs(x.sales)} × ${x.ordinary + x.dc}% = ${Rs(answer + lost)}`], ['Less bad debt', `${Rs(answer + lost)} − ${Rs(lost)} = ${Rs(answer)}`]],
    explanation: `The del credere commission is the price of taking over the risk of bad debts, so ${x.A} bears the ${Rs(lost)} and keeps ${Rs(answer)}.`,
    answer,
    errors: [
      err(answer + lost, 'Left the bad debt to the consignor.', 'A consignee who is paid a del credere commission bears the bad debts.', true),
      err(share(x.sales, x.ordinary), 'Let the bad debt cancel the del credere commission.', 'The two amounts are different: the commission is earned in full and the loss is borne in full.'),
      err(share(x.sales, x.ordinary) + share(x.credit, x.dc) - lost, 'Worked the del credere commission on credit sales alone.', 'The terms put it on total sales.'),
      err(share(x.sales, x.ordinary) - lost, 'Left out the del credere commission.', 'It is earned as well.'),
      err(answer + 2 * lost, 'Added the bad debt to the commission.', 'A bad debt is a loss.'),
    ],
  };
});

// ---------------------------------------------------------------- c4: unsold stock

const stockSimple = calc('stock-simple', 'c4', 'easy', (rng): Posed => {
  const x = lot(rng);
  const unsold = rng.step(40, x.units / 2 - 10, 10);
  const each = unitCostInTransit({ units: x.units, unitCost: x.unitCost, consignorExpenses: x.freight });
  const answer = unsold * each;
  return {
    text: `${opening(x)} ${x.A} paid no expenses. What is the value of the unsold stock?`,
    rows: [[SENT, qty(x.units, x.g)], [COST, Rs(x.unitCost)], [FREIGHT, Rs(x.freight)], [UNSOLD, qty(unsold, x.g)]],
    conventions: [STOCK_RULE, NRV],
    hints: ['How much freight does one unit bear?'],
    working: [['Freight for each unit', `${Rs(x.freight)} ÷ ${count(x.units)} = ${Rs(x.out)}`], ['Stock', `${count(unsold)} × (${Rs(x.unitCost)} + ${Rs(x.out)}) = ${Rs(answer)}`]],
    explanation: `Each unit cost ${Rs(x.unitCost)} and ${Rs(x.out)} to send, so ${count(unsold)} unsold units are worth ${Rs(answer)}.`,
    answer,
    errors: [
      err(unsold * x.unitCost, 'Left out the freight and insurance.', 'These expenses bring the goods to the place of sale, so they are part of the cost.', true),
      err(unsold * x.unitCost + x.freight, 'Added all the freight to the unsold goods.', 'The units sold bear their share.'),
      err((x.units - unsold) * each, 'Valued the goods sold.', 'The question is about the goods that remain.'),
      err(unsold * (x.unitCost - x.out), 'Took the freight off the cost.', 'An expense of bringing the goods adds to their cost.'),
    ],
  };
});

function stockPose(rng: Rng): Posed {
  const x = lot(rng);
  const unsold = rng.step(40, x.units / 2 - 10, 10);
  const sell = Math.max(8, Math.round((x.unitCost * rng.int(2, 6)) / 100));
  const parts = { units: x.units, unitCost: x.unitCost, consignorExpenses: x.freight, consigneeInward: x.units * x.inn };
  const answer = unsold * unitCostInGodown(parts);
  return {
    text: `${opening(x)} What is the value of the unsold stock?`,
    rows: [[SENT, qty(x.units, x.g)], [COST, Rs(x.unitCost)], [FREIGHT, Rs(x.freight)], [INWARD, Rs(parts.consigneeInward)], [SELLING, Rs(x.units * sell)], [UNSOLD, qty(unsold, x.g)]],
    conventions: [STOCK_RULE, NRV],
    hints: ['Which expenses were met before the goods were ready for sale?', 'Selling expenses come after that point.'],
    working: [
      ['Expenses that count', `${Rs(x.freight)} + ${Rs(parts.consigneeInward)} = ${Rs(x.freight + parts.consigneeInward)}`],
      ['For each unit', `${Rs(x.freight + parts.consigneeInward)} ÷ ${count(x.units)} = ${Rs(x.out + x.inn)}`],
      ['Stock', `${count(unsold)} × (${Rs(x.unitCost)} + ${Rs(x.out + x.inn)}) = ${Rs(answer)}`],
    ],
    explanation: `Freight, unloading and carriage inward bring the goods to the godown and count. Selling expenses do not. The stock is ${Rs(answer)}.`,
    answer,
    errors: [
      err(unsold * (x.unitCost + x.out + x.inn + sell), 'Included the selling expenses.', 'They are met to sell goods, not to bring them to the godown.', true),
      err(unsold * (x.unitCost + x.out), 'Left out the consignee’s unloading and carriage.', 'It does not matter who paid: these expenses bring the goods to the godown.'),
      err(unsold * x.unitCost, 'Left out every expense.', 'A due share of the expenses up to the godown is part of cost.'),
      err(unsold * (x.unitCost + x.inn), 'Left out the consignor’s freight and insurance.', 'They too are part of the cost of bringing the goods.'),
      err(unsold * x.unitCost + x.freight + parts.consigneeInward, 'Added all the expenses to the unsold goods.', 'The units sold bear their share.'),
    ],
  };
}
const stockWithExpenses = typed('stock-with-expenses', 'c4', 'medium', 3, stockPose);

// ---------------------------------------------------------------- c5: losses

const transitLoss = calc('transit-loss', 'c5', 'medium', (rng): Posed => {
  const x = lot(rng);
  const lost = rng.step(10, 60, 5);
  const inward = (x.units - lost) * x.inn;
  const answer = lost * unitCostInTransit({ units: x.units, unitCost: x.unitCost, consignorExpenses: x.freight });
  return {
    text: `${opening(x)} Some of the goods were destroyed in an accident on the way. What is the value of this abnormal loss?`,
    rows: [[SENT, qty(x.units, x.g)], [COST, Rs(x.unitCost)], [FREIGHT, Rs(x.freight)], ['Lost on the way', qty(lost, x.g)], [INWARD, Rs(inward)]],
    conventions: ['No insurance claim has been admitted yet.', 'The consignee’s expenses were paid on the goods received.'],
    hints: ['Which expenses had been paid on these units before they were lost?'],
    working: [['Cost of each unit on the way', `${Rs(x.unitCost)} + ${Rs(x.freight)} ÷ ${count(x.units)} = ${Rs(x.unitCost + x.out)}`], ['Loss', `${count(lost)} × ${Rs(x.unitCost + x.out)} = ${Rs(answer)}`]],
    explanation: `The lost units bore the consignor’s expenses but never reached ${x.A}, so the consignee’s expenses are left out: ${Rs(answer)}.`,
    answer,
    errors: [
      err(lost * (x.unitCost + x.out + x.inn), 'Included the consignee’s expenses.', 'They were paid on the goods that arrived, and these units did not.', true),
      err(lost * x.unitCost, 'Left out the consignor’s expenses.', 'Freight and insurance had been paid on every unit sent.'),
      err(lost * x.unitCost + x.freight, 'Put all the freight on the lost units.', 'The freight belongs to all the units sent.'),
      err(lost * (x.unitCost - x.out), 'Took the freight off the cost.', 'Freight adds to the cost of the goods.'),
    ],
  };
});

const godownFire = calc('godown-fire', 'c5', 'medium', (rng): Posed => {
  const x = lot(rng);
  const burnt = rng.step(20, 80, 10);
  const inward = x.units * x.inn;
  const value = burnt * unitCostInGodown({ units: x.units, unitCost: x.unitCost, consignorExpenses: x.freight, consigneeInward: inward });
  const claim = Math.round((value * rng.pick([0.4, 0.5, 0.6, 0.7])) / 500) * 500;
  return {
    text: `${opening(x)} All of them arrived. Later a fire in the godown of ${x.A} destroyed some. What loss is charged to the Profit and Loss Account of ${x.F}?`,
    rows: [[SENT, qty(x.units, x.g)], [COST, Rs(x.unitCost)], [FREIGHT, Rs(x.freight)], [INWARD, Rs(inward)], ['Burnt in the godown', qty(burnt, x.g)], ['Insurance claim admitted', Rs(claim)]],
    conventions: ['The abnormal loss is first valued like stock in the godown.'],
    hints: ['These goods had reached the godown before the fire.', 'What does the insurer give back?'],
    working: [
      ['Cost of each unit in the godown', `${Rs(x.unitCost)} + ${Rs(x.out)} + ${Rs(x.inn)} = ${Rs(x.unitCost + x.out + x.inn)}`],
      ['Goods lost', `${count(burnt)} × ${Rs(x.unitCost + x.out + x.inn)} = ${Rs(value)}`],
      ['Net loss', `${Rs(value)} − ${Rs(claim)} = ${Rs(value - claim)}`],
    ],
    explanation: `The goods burnt had cost ${Rs(value)}, with both sets of expenses. The insurer pays ${Rs(claim)}, so the loss is ${Rs(value - claim)}.`,
    answer: value - claim,
    errors: [
      err(value, 'Left out the insurance claim.', 'The amount admitted is due from the insurer, so only the rest is a loss.', true),
      err(burnt * (x.unitCost + x.out) - claim, 'Left out the consignee’s unloading and carriage.', 'These goods had reached the godown, so that expense had been met on them.'),
      err(burnt * x.unitCost - claim, 'Left out every expense.', 'Expenses up to the godown are part of the cost of the goods lost.'),
      err(claim, 'Gave the claim and not the loss.', 'The claim is what is recovered.'),
      err(value + claim, 'Added the claim to the loss.', 'A claim reduces the loss.'),
    ],
  };
});

const normalLossStock = calc('stock-after-normal-loss', 'c5', 'complex', (rng): Posed | null => {
  const { A, F } = pickCast(rng);
  const g = rng.pick(LOOSE);
  const units = rng.step(1000, 5000, 500);
  const lost = (units * rng.pick([4, 5, 8, 10])) / 100;
  const good = units - lost;
  const unitCost = rng.step(g.min, g.max, g.step);
  const rate = Math.ceil((units * unitCost) / good) + rng.int(2, 6);
  const freight = rate * good - units * unitCost;
  const sold = Math.round((good * rng.pick([0.6, 0.7, 0.75, 0.8])) / 10) * 10;
  const unsold = good - sold;
  const answer = unsold * unitCostInGodown({ units, unitCost, consignorExpenses: freight, normalLoss: lost });
  const totalCost = units * unitCost + freight;
  return {
    text: `${F} sent ${g.name} on consignment to ${A}. Some of it was lost by a natural and unavoidable cause. What is the value of the unsold stock?`,
    rows: [[SENT, qty(units, g)], [COST, Rs(unitCost)], [FREIGHT, Rs(freight)], ['Lost by drying or leakage', qty(lost, g)], ['Sold', qty(sold, g)]],
    conventions: [STOCK_RULE, NRV, 'The loss is normal, so the good units bear its cost.'],
    hints: ['Spread the whole cost over the good units only.', 'Unsold = sent − lost − sold.'],
    working: [
      ['Total cost', `${count(units)} × ${Rs(unitCost)} + ${Rs(freight)} = ${Rs(totalCost)}`],
      ['Cost of each good unit', `${Rs(totalCost)} ÷ ${count(good)} = ${Rs(rate)}`],
      ['Stock', `${count(unsold)} × ${Rs(rate)} = ${Rs(answer)}`],
    ],
    explanation: `The ${qty(good, g)} left carry the whole cost of ${Rs(totalCost)}, which is ${Rs(rate)} each. The ${qty(unsold, g)} unsold are worth ${Rs(answer)}.`,
    answer,
    errors: [
      err((unsold * totalCost) / units, 'Spread the cost over all the units sent.', 'A normal loss is absorbed by the good units, so the cost of each of them rises.', true),
      err(((unsold + lost) * totalCost) / units, 'Counted the lost units as stock.', 'The lost units are gone; only the good units can be in stock.'),
      err(unsold * unitCost, 'Used the bare cost price.', 'Freight and the normal loss both raise the cost of each good unit.'),
      err((unsold + lost) * rate, 'Counted the lost units as stock at the higher cost.', 'Unsold units are what is left after the loss and the sales.'),
    ],
  };
});

const transitLossStock = calc('stock-after-transit-loss', 'c5', 'complex', (rng): Posed => {
  const x = lot(rng);
  const lost = rng.step(20, 60, 10);
  const received = x.units - lost;
  const sold = Math.round((received * rng.pick([0.6, 0.7, 0.75, 0.8])) / 10) * 10;
  const unsold = received - sold;
  const inward = received * x.inn;
  const answer = unsold * unitCostInGodown({ units: x.units, unitCost: x.unitCost, consignorExpenses: x.freight, consigneeInward: inward, lostInTransit: lost });
  return {
    text: `${opening(x)} Some were destroyed in an accident on the way. What is the value of the unsold stock?`,
    rows: [[SENT, qty(x.units, x.g)], [COST, Rs(x.unitCost)], [FREIGHT, Rs(x.freight)], ['Lost on the way', qty(lost, x.g)], [INWARD, Rs(inward)], ['Sold', qty(sold, x.g)]],
    conventions: [STOCK_RULE, NRV, 'The loss is abnormal.', 'The consignee’s expenses were paid on the goods received.'],
    hints: ['Freight was paid on all the units sent; unloading, only on those received.', 'Unsold = sent − lost − sold.'],
    working: [
      ['Freight for each unit sent', `${Rs(x.freight)} ÷ ${count(x.units)} = ${Rs(x.out)}`],
      ['Unloading and carriage for each unit received', `${Rs(inward)} ÷ ${count(received)} = ${Rs(x.inn)}`],
      ['Stock', `${count(unsold)} × (${Rs(x.unitCost)} + ${Rs(x.out)} + ${Rs(x.inn)}) = ${Rs(answer)}`],
    ],
    explanation: `An abnormal loss does not raise the cost of the good units. Each cost ${Rs(x.unitCost + x.out + x.inn)}, and ${count(unsold)} are unsold: ${Rs(answer)}.`,
    answer,
    errors: [
      err((unsold * (x.units * (x.unitCost + x.out) + inward)) / received, 'Let the good units bear the cost of the lost ones.', 'That is right for a normal loss. An abnormal loss is taken out and shown separately.', true),
      err((unsold + lost) * (x.unitCost + x.out + x.inn), 'Counted the lost units as stock.', 'They never arrived.'),
      err(unsold * (x.unitCost + x.out), 'Left out the consignee’s unloading and carriage.', 'These expenses bring the goods to the godown.'),
      err(unsold * x.unitCost, 'Left out every expense.', 'A due share of the expenses up to the godown is part of cost.'),
    ],
  };
});

// ---------------------------------------------------------------- c7: amount due and profit

const amountDue = calc('amount-due', 'c7', 'easy', (rng): Posed => {
  const { A, F } = pickCast(rng);
  const sales = rng.step(80000, 300000, 10000);
  const paid = rng.step(2000, 9000, 500);
  const k = rng.pick([4, 5, 6, 8, 10]);
  const advance = Math.round((sales * rng.pick([0.2, 0.3, 0.4])) / 5000) * 5000;
  const answer = sales - paid - commission({ sales, ordinaryPct: k }) - advance;
  return {
    text: `${A} has sold all the goods ${F} sent on consignment. How much does ${A} still have to send to ${F}?`,
    rows: [[SALES, Rs(sales)], [PAID, Rs(paid)], [COMMISSION, ofSales(k)], ['Advance already sent', Rs(advance)]],
    conventions: ['All sales were for cash.', 'The consignor bears the expenses.'],
    hints: ['Start with the sales and take off everything the consignee may keep or has already sent.'],
    working: [['Commission', `${Rs(sales)} × ${k}% = ${Rs(share(sales, k))}`], ['Amount due', `${Rs(sales)} − ${Rs(paid)} − ${Rs(share(sales, k))} − ${Rs(advance)} = ${Rs(answer)}`]],
    explanation: `${A} keeps the expenses and commission and has already sent ${Rs(advance)}, so ${Rs(answer)} is due.`,
    answer,
    errors: [
      err(answer + advance, 'Forgot the advance.', 'It was sent earlier and counts towards what is owed.', true),
      err(answer + share(sales, k), 'Forgot the commission.', 'The consignee keeps the commission out of the sale money.'),
      err(answer + 2 * paid, 'Added the expenses.', 'The consignee paid them for the consignor and takes them back.'),
      err(answer + paid, 'Forgot the expenses.', 'The consignee takes them back from the sale money.'),
      err(answer - advance, 'Deducted the advance twice.', 'It was sent once.'),
      err(answer - paid, 'Deducted the expenses twice.', 'They are taken back once.'),
    ],
  };
});

function profitPose(rng: Rng): Posed | null {
  const { A, F } = pickCast(rng);
  const cost = rng.step(60000, 240000, 5000);
  const sales = Math.round((cost * rng.pick([1.3, 1.35, 1.4, 1.5])) / 1000) * 1000;
  const freight = rng.step(2000, 9000, 500);
  const paid = rng.step(1500, 8000, 500);
  const k = rng.pick([4, 5, 6, 8, 10]);
  const { profit } = consignmentResult({ units: 1, unitCost: cost, consignorExpenses: freight, consigneeInward: paid, unitsSold: 1, sales, commission: share(sales, k) });
  if (freight === paid || profit < 5000) return null;
  return {
    text: `${A} sold all the goods that ${F} sent on consignment. What is the profit of ${F} on the consignment?`,
    rows: [[LOT_COST, Rs(cost)], [FREIGHT, Rs(freight)], [PAID, Rs(paid)], [SALES, Rs(sales)], [COMMISSION, ofSales(k)]],
    conventions: ['The consignor bears the expenses.'],
    hints: ['The consignor bears four costs: goods, freight, the consignee’s expenses and commission.'],
    working: [['Commission', `${Rs(sales)} × ${k}% = ${Rs(share(sales, k))}`], ['Profit', `${Rs(sales)} − ${Rs(cost)} − ${Rs(freight)} − ${Rs(paid)} − ${Rs(share(sales, k))} = ${Rs(profit)}`]],
    explanation: `Everything spent on the goods, by either party, and the commission come off the sales. The profit is ${Rs(profit)}, and it all belongs to ${F}.`,
    answer: profit,
    errors: [
      err(profit + paid, 'Left out the expenses paid by the consignee.', 'The consignee paid them on behalf of the consignor, who bears them.', true),
      err(profit + share(sales, k), 'Left out the commission.', 'Commission is a cost of selling the goods.'),
      err(profit + share(sales, k) - share(cost, k), 'Worked the commission on cost.', 'The commission is on total sales.'),
      err(profit - freight, 'Deducted the freight twice.', 'It was paid once.'),
      err(profit - paid, 'Deducted the consignee’s expenses twice.', 'They are borne once.'),
    ],
  };
}
const profitAllSold = typed('profit-all-sold', 'c7', 'medium', 3, profitPose);

const profitWithStock = calc('profit-with-stock', 'c7', 'complex', (rng): Posed | null => {
  const x = lot(rng);
  const sold = x.units - rng.step(40, x.units / 2 - 10, 10);
  const price = Math.round((x.unitCost * rng.pick([1.4, 1.5, 1.6])) / 10) * 10;
  const k = rng.pick([5, 10]);
  const sell = rng.step(2000, 6000, 500);
  const sales = sold * price;
  const inward = x.units * x.inn;
  const c = commission({ sales, ordinaryPct: k });
  const res = consignmentResult({ units: x.units, unitCost: x.unitCost, consignorExpenses: x.freight, consigneeInward: inward, consigneeSelling: sell, unitsSold: sold, sales, commission: c });
  if (res.profit < 8000) return null;
  return {
    text: `${opening(x)} What is the profit of ${x.F} on the consignment?`,
    rows: [[SENT, qty(x.units, x.g)], [COST, Rs(x.unitCost)], [FREIGHT, Rs(x.freight)], [INWARD, Rs(inward)], [SELLING, Rs(sell)], ['Sold', `${qty(sold, x.g)} at ${Rs(price)} each`], [COMMISSION, ofSales(k)]],
    conventions: [STOCK_RULE, NRV],
    hints: ['Compare the units sold with what those units cost.', 'Each unit cost its price, freight and carriage inward.'],
    working: [
      ['Cost of each unit in the godown', `${Rs(x.unitCost)} + ${Rs(x.out)} + ${Rs(x.inn)} = ${Rs(x.unitCost + x.out + x.inn)}`],
      ['Gain on units sold', `${count(sold)} × (${Rs(price)} − ${Rs(x.unitCost + x.out + x.inn)}) = ${Rs(sold * (price - x.unitCost - x.out - x.inn))}`],
      ['Commission', `${Rs(sales)} × ${k}% = ${Rs(c)}`],
      ['Profit', `${Rs(sold * (price - x.unitCost - x.out - x.inn))} − ${Rs(sell)} − ${Rs(c)} = ${Rs(res.profit)}`],
    ],
    explanation: `The unsold units carry their own cost of ${Rs(res.stock)} into stock, so only the units sold give a result: ${Rs(res.profit)}.`,
    answer: res.profit,
    errors: [
      err(res.profit - res.unsold * (x.out + x.inn), 'Valued the unsold stock without its share of expenses.', 'Freight and carriage inward are part of the cost of the stock.', true),
      err(res.profit + c, 'Left out the commission.', 'It is a cost of the consignment.'),
      err(res.profit + (sell * res.unsold) / x.units, 'Carried part of the selling expenses into stock.', 'Selling expenses belong to the goods sold.'),
      err(res.profit + sell, 'Left out the selling expenses.', 'The consignor bears them.'),
      err(res.profit - res.unsold * x.inn, 'Left the carriage inward out of the stock.', 'It brings the goods to the godown, whoever pays it.'),
    ],
  };
});

// ---------------------------------------------------------------- c6: journal entries

const CONSIGNMENT = 'Consignment A/c';
const GOODS_SENT = 'Goods Sent on Consignment A/c';
const BANK = 'Bank A/c';
const COMMISSION_AC = 'Commission A/c';
const two = (dr: string, cr: string, n: number): EntryLine[] => [line(dr, 'dr', n), line(cr, 'cr', n)];

const entrySale = entry('entry-consignee-sale', 'c6', 'easy', 2, (rng) => {
  const { A, F } = pickCast(rng);
  const n = rng.step(20000, 200000, 5000);
  const owner = `${F} A/c`;
  return {
    text: `${A} sells goods received on consignment from ${F} for ${Rs(n)} and banks the money. Pass the entry in the books of **${A}**, the consignee.`,
    conventions: ['Amounts are in whole rupees.'],
    hints: ['Whose goods were sold?'],
    working: [['Entry', `${BANK} Dr ${Rs(n)}; ${owner} Cr ${Rs(n)}`]],
    explanation: `The goods belong to ${F}, so the money is owed to ${F} and is not a sale of ${A}.`,
    answer: two(BANK, owner, n),
    narration: 'Being consigned goods sold for the consignor.',
    distractors: ['Sales A/c', CONSIGNMENT, COMMISSION_AC],
    errors: [
      err(two(BANK, 'Sales A/c', n), 'Credited Sales Account.', 'The consignee sells goods that belong to the consignor, so this is not the consignee’s own sale.', true),
      err(two(BANK, CONSIGNMENT, n), 'Used the consignor’s account.', 'The Consignment Account is kept in the books of the consignor.'),
      err(two(owner, BANK, n), 'Reversed the entry.', 'Money comes in, so the bank is debited.'),
    ],
  };
}, (q) => {
  const who = /received on consignment from (.+?) for ₹/.exec(q.prompt.text)?.[1] ?? '';
  return two(BANK, `${who} A/c`, inText(q, /for ₹ ([\d,]+)/));
});

const entryCharges = entry('entry-expenses-and-commission', 'c6', 'medium', 3, (rng) => {
  const { A, F } = pickCast(rng);
  const sales = rng.step(60000, 240000, 10000);
  const paid = rng.step(1500, 8000, 500);
  const k = rng.pick([4, 5, 8, 10]);
  const n = paid + share(sales, k);
  const agent = `${A} A/c`;
  return {
    text: `${A} sends an account sales to ${F}. Pass **one** entry in the books of ${F}, the consignor, for the expenses and commission of ${A}.`,
    rows: [[SALES, Rs(sales)], [PAID, Rs(paid)], [COMMISSION, ofSales(k)]],
    conventions: ['The consignor bears the expenses.', 'Amounts are in whole rupees.'],
    hints: ['Both are costs of the consignment.', 'Who has paid them, or is owed them?'],
    working: [['Commission', `${Rs(sales)} × ${k}% = ${Rs(share(sales, k))}`], ['Total', `${Rs(paid)} + ${Rs(share(sales, k))} = ${Rs(n)}`]],
    explanation: `Both are costs of the consignment, so ${CONSIGNMENT} is debited with ${Rs(n)}. ${F} owes this amount to ${A}, who is credited.`,
    answer: two(CONSIGNMENT, agent, n),
    narration: 'Being the expenses and commission of the consignee.',
    distractors: [COMMISSION_AC, BANK, GOODS_SENT],
    errors: [
      err(two(CONSIGNMENT, BANK, n), 'Credited the bank.', 'The consignor has paid nothing; the consignee keeps these amounts from the sale money.', true),
      err(two(CONSIGNMENT, agent, paid), 'Left out the commission.', 'The entry is for both the expenses and the commission.'),
      err(two(agent, CONSIGNMENT, n), 'Reversed the entry.', 'A cost is debited to the Consignment Account.'),
    ],
  };
}, (q) => {
  const who = /^(\w+) sends an account sales/.exec(q.prompt.text)?.[1] ?? '';
  return two(CONSIGNMENT, `${who} A/c`, rowOf(q, PAID) + (rowOf(q, SALES) * rowOf(q, COMMISSION)) / 100);
});

const entryLoading = entry('entry-remove-loading', 'c6', 'medium', 3, (rng) => {
  const { A, F } = pickCast(rng);
  const l = loading(rng);
  const whole = l.basis === 'cost' ? 100 + l.pct : 100;
  const ip = whole * rng.step(500, 2000, 50);
  const n = loadingIn(ip, l.pct, l.basis);
  return {
    text: `${F} recorded goods sent to ${A} at their invoice price. Pass the entry in the books of ${F} that removes the loading on the goods sent.`,
    rows: [['Invoice price of the goods sent', Rs(ip)], [LOADING, l.text]],
    conventions: ['Amounts are in whole rupees.'],
    hints: ['The first entry debited the Consignment Account with too much.'],
    working: [['Loading', `${Rs(ip)} × ${l.pct}/${whole} = ${Rs(n)}`]],
    explanation: `The first entry debited ${CONSIGNMENT} and credited ${GOODS_SENT} with ${Rs(n)} more than cost. That part is now turned back.`,
    answer: two(GOODS_SENT, CONSIGNMENT, n),
    narration: 'Being the loading on goods sent on consignment removed.',
    distractors: ['Consignment Stock Reserve A/c', `${A} A/c`, 'Profit and Loss A/c'],
    errors: [
      err(two(CONSIGNMENT, GOODS_SENT, n), 'Repeated the first entry.', 'That would raise the loading; it has to be turned back.', true),
      err(two(GOODS_SENT, CONSIGNMENT, loadingIn(ip, l.pct, other(l.basis))), 'Took the loading on the wrong base.', basisWhy(l.basis)),
      err(two(CONSIGNMENT, 'Consignment Stock Reserve A/c', n), 'Used the entry for unsold stock.', 'The stock reserve is for loading in unsold stock, not in the goods sent.'),
    ],
  };
}, (q) => {
  const text = q.prompt.tables?.[0]?.rows.find((r) => r[0] === LOADING)?.[1] ?? '';
  const pct = rowOf(q, LOADING);
  const n = (rowOf(q, 'Invoice price of the goods sent') * pct) / (/on cost/.test(text) ? 100 + pct : 100);
  return two(GOODS_SENT, CONSIGNMENT, Math.round(n));
});

// ---------------------------------------------------------------- accounts

const formError = (value: string, mistake: string, why: string): CommonError<string>[] => [{ value, mistake, why, key: true }];

const SALES_ROW = 'To Consignment A/c (sales)';
const ADVANCE_ROW = 'By Bank A/c (advance)';
const EXPENSE_ROW = 'By Consignment A/c (expenses)';
const COMMISSION_ROW = 'By Consignment A/c (commission)';
const BALANCE_ROW = 'By Bank A/c (balance)';

const formatConsignee = format('format-consignee-account', 'c7', 'medium', 5, (rng) => {
  const { A, F } = pickCast(rng);
  const sales = rng.step(80000, 300000, 10000);
  const paid = rng.step(2000, 9000, 500);
  const k = rng.pick([4, 5, 6, 8, 10]);
  const advance = Math.round((sales * rng.pick([0.2, 0.3, 0.4])) / 5000) * 5000;
  const c = share(sales, k);
  const due = sales - paid - c - advance;
  return {
    text: `Prepare the account of ${A}, the consignee, in the books of ${F}. ${A} sent the balance due by cheque.`,
    rows: [[SALES, Rs(sales)], [PAID, Rs(paid)], [COMMISSION, ofSales(k)], ['Advance already sent', Rs(advance)]],
    conventions: ['All sales were for cash.', 'The consignor bears the expenses.', 'Amounts are in whole rupees.', PRACTICE],
    hints: ['The consignee owes the sale money, so the sales are on the debit side.', 'The balance makes the two sides agree.'],
    working: [['Commission', `${Rs(sales)} × ${k}% = ${Rs(c)}`], ['Balance', `${Rs(sales)} − ${Rs(advance)} − ${Rs(paid)} − ${Rs(c)} = ${Rs(due)}`]],
    explanation: `${A} is debited with the sales and credited with what was sent, spent and earned. The balance of ${Rs(due)} closes the account.`,
    title: 'Account of the consignee',
    answer: [drRow(SALES_ROW, sales), crRow(ADVANCE_ROW, advance), crRow(EXPENSE_ROW, paid), crRow(COMMISSION_ROW, c), crRow(BALANCE_ROW, due), total(sales)],
    distractors: ['To Goods Sent on Consignment A/c', 'To Consignment A/c (commission)', 'By Stock on Consignment A/c'],
    errors: formError('To Goods Sent on Consignment A/c', 'Debited the consignee with the goods sent.', 'A consignee does not buy the goods and owes nothing until they are sold.'),
  };
}, (q) => {
  const [s, e, a] = [rowOf(q, SALES), rowOf(q, PAID), rowOf(q, 'Advance already sent')];
  const c = (s * rowOf(q, COMMISSION)) / 100;
  return [drRow(SALES_ROW, s), crRow(ADVANCE_ROW, a), crRow(EXPENSE_ROW, e), crRow(COMMISSION_ROW, c), crRow(BALANCE_ROW, s - a - e - c), total(s)];
});

const ROW = {
  goods: 'To Goods Sent on Consignment A/c',
  bank: 'To Bank A/c (freight and insurance)',
  paid: 'To Consignee’s A/c (expenses)',
  commission: 'To Consignee’s A/c (commission)',
  profit: 'To Profit and Loss A/c (profit)',
  sales: 'By Consignee’s A/c (sales)',
  stock: 'By Stock on Consignment A/c',
};

const formatConsignment = format('format-consignment-account', 'c7', 'complex', 6, (rng) => {
  const x = lot(rng);
  const sold = x.units - rng.step(40, x.units / 2 - 10, 10);
  const price = Math.round((x.unitCost * rng.pick([1.4, 1.5, 1.6])) / 10) * 10;
  const k = rng.pick([5, 10]);
  const sales = sold * price;
  const inward = x.units * x.inn;
  const c = share(sales, k);
  const res = consignmentResult({ units: x.units, unitCost: x.unitCost, consignorExpenses: x.freight, consigneeInward: inward, unitsSold: sold, sales, commission: c });
  if (res.profit < 5000 || !Number.isInteger(c)) return null;
  return {
    text: `${opening(x)} Prepare the Consignment Account in the books of ${x.F}.`,
    rows: [[SENT, qty(x.units, x.g)], [COST, Rs(x.unitCost)], [FREIGHT, Rs(x.freight)], [INWARD, Rs(inward)], ['Sold', `${qty(sold, x.g)} at ${Rs(price)} each`], [COMMISSION, ofSales(k)]],
    conventions: ['Goods were sent at cost.', STOCK_RULE, NRV, 'Amounts are in whole rupees.', PRACTICE],
    hints: ['Costs go on the debit side; sales and unsold stock on the credit side.', 'Unsold stock bears a share of the freight and of the unloading.'],
    working: [
      ['Commission', `${Rs(sales)} × ${k}% = ${Rs(c)}`],
      ['Stock', `${count(res.unsold)} × (${Rs(x.unitCost)} + ${Rs(x.out)} + ${Rs(x.inn)}) = ${Rs(res.stock)}`],
      ['Profit', `${Rs(sales + res.stock)} − ${Rs(sales + res.stock - res.profit)} = ${Rs(res.profit)}`],
    ],
    explanation: `The credit side has sales of ${Rs(sales)} and stock of ${Rs(res.stock)}. After all the costs, ${Rs(res.profit)} is left as profit.`,
    title: 'Consignment Account',
    answer: [drRow(ROW.goods, x.units * x.unitCost), drRow(ROW.bank, x.freight), drRow(ROW.paid, inward), drRow(ROW.commission, c), drRow(ROW.profit, res.profit), crRow(ROW.sales, sales), crRow(ROW.stock, res.stock), total(sales + res.stock)],
    distractors: ['By Goods Sent on Consignment A/c', 'To Stock on Consignment A/c', 'By Profit and Loss A/c (loss)'],
    errors: formError(ROW.stock, 'Valued the stock at bare cost.', 'The unsold units bear their share of the expenses up to the godown.'),
  };
}, (q) => {
  const units = rowOf(q, SENT);
  const [sold = NaN, price = NaN] = (q.prompt.tables?.[0]?.rows.find((r) => r[0] === 'Sold')?.[1] ?? '').match(/\d[\d,]*/g)?.map((s) => Number(s.replace(/,/g, ''))) ?? [];
  const cost = units * rowOf(q, COST);
  const [f, i] = [rowOf(q, FREIGHT), rowOf(q, INWARD)];
  const sales = sold * price;
  const c = (sales * rowOf(q, COMMISSION)) / 100;
  const stock = ((cost + f + i) * (units - sold)) / units;
  return [drRow(ROW.goods, cost), drRow(ROW.bank, f), drRow(ROW.paid, i), drRow(ROW.commission, c), drRow(ROW.profit, sales + stock - cost - f - i - c), crRow(ROW.sales, sales), crRow(ROW.stock, stock), total(sales + stock)];
});

export const numericTemplates: Template[] = [
  invoice, loadingInStock, stockFromInvoice,
  twoCommissions, overriding, threeCommissions, delCredereLoss,
  stockSimple, stockWithExpenses, asMcq(stockWithExpenses),
  transitLoss, godownFire, normalLossStock, transitLossStock,
  amountDue, profitAllSold, asMcq(profitAllSold), profitWithStock,
  entrySale, entryCharges, entryLoading, formatConsignee, formatConsignment,
] as Template[];
