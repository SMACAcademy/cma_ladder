/**
 * C14 figure templates: small computations that the standards 13 to 24 imply. The options are the exact
 * results of named slips, and each `check` works the figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import type { OptionFormat } from '../shared/objective';
import { twoMarks } from './C10.shared';
import { RUPEES, count, err, figureTemplate, money, pickFirm, rupees, table, v } from './C13.shared';

const grab = (s: string, re: RegExp): number => Number((re.exec(s)?.[1] ?? 'NaN').replace(/,/g, ''));

/** Cubic metres of overburden for a tonne of mineral. */
const RATIO: OptionFormat = { dp: 2, text: (n) => `${toDecimals(n, 2)} m³ per tonne`, roundingNote: 'Ratios in the options are rounded to two decimal places.' };

// ---------------------------------------------------------------- c2: service centres and pollution control

const W = { material: 'Stores and spares', wages: 'Wages', power: 'Power', rent: 'Share of factory overheads', interest: 'Interest on the loan for its machines', assumed: 'Assumed rent of its own building', outside: 'Charged to outsiders for jobs done', grant: 'Grant received for the centre' } as const;

const centre = figureTemplate({
  id: 'C14.rate-of-a-service-centre',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number, by = 1000) => rng.step(a, b, by);
    const hours = rng.step(1000, 3000, 200);
    const rate = rng.int(120, 260);
    const x = { material: k(40_000, 90_000), power: k(15_000, 40_000), rent: k(20_000, 50_000), interest: k(10_000, 30_000), assumed: k(12_000, 36_000), outside: k(20_000, 48_000), grant: k(8000, 24_000) };
    const wages = rate * hours - x.material - x.power - x.rent + x.outside + x.grant;
    if (wages < 40_000 || wages % 500 !== 0) return null;
    const total = rate * hours;
    const all = { ...x, wages };
    const kind = rng.pick(['workshop', 'laboratory', 'computer cell', 'design office']);
    return {
      text: `The ${kind} of ${pickFirm(rng)} gave ${count(hours)} hours of service to the production shops, besides the jobs for outsiders. By CAS 13, what do the shops bear for each hour?`,
      tables: [money((Object.keys(W) as (keyof typeof W)[]).map((l) => [W[l], all[l]] as const))],
      conventions: ['The amount charged to outsiders is taken off the total cost of the centre.'],
      hints: ['Two items never enter, and two are deducted. Which are they?'],
      working: [
        { title: 'Cost of the centre', text: `${rupees(x.material)} + ${rupees(wages)} + ${rupees(x.power)} + ${rupees(x.rent)} = ${rupees(total + x.outside + x.grant)}` },
        { title: 'Less recovery and grant', text: `${rupees(total + x.outside + x.grant)} - ${rupees(x.outside)} - ${rupees(x.grant)} = ${rupees(total)}` },
        { title: 'For an hour', text: `${rupees(total)} ÷ ${count(hours)} = ${rupees(rate)}` },
      ],
      explanation: `The shops bear ${rupees(rate)} an hour. Finance cost and imputed rent stay out. The recovery and the grant reduce the cost.`,
      answer: rate,
      errors: [
        err((total + x.interest) / hours, 'Included the interest.', 'Finance cost is not a part of the cost of a service centre.', true),
        err((total + x.interest + x.assumed) / hours, 'Included the interest and the assumed rent.', 'Finance cost and imputed cost are both left out.'),
        err((total + x.outside + x.grant) / hours, 'Did not deduct the recovery and the grant.', 'Both reduce the cost of the centre.'),
        err((total - x.rent) / hours, 'Left out the share of factory overheads.', 'Indirect cost of the centre is a part of its cost.'),
        err((total - x.power - x.rent) / hours, 'Took only stores and wages.', 'Power and overheads are resources used as well.'),
      ],
    };
  },
  check: (q) => (v(q, W.material) + v(q, W.wages) + v(q, W.power) + v(q, W.rent) - v(q, W.outside) - v(q, W.grant)) / grab(q.prompt.text, /gave ([\d,]+) hours/),
});

const U = { base: 'Material, pay, power and factory overheads', carry: 'Sending staff and equipment to users', admin: 'Share of administrative overheads', market: 'Share of marketing overheads', finance: 'Share of finance cost' } as const;
const USERS = {
  unit: { who: 'another unit of the same company', parts: ['base', 'carry'], rule: 'A transfer between units bears distribution cost, but no administrative or marketing overheads.' },
  sister: { who: 'a separate company of the same group', parts: ['base', 'carry', 'admin'], rule: 'A transfer between companies bears distribution cost and administrative overheads, but no marketing overheads.' },
  outsider: { who: 'an outside party', parts: ['base', 'carry', 'admin', 'market'], rule: 'A service sold to outsiders bears distribution cost, administrative overheads and marketing overheads.' },
} as const;

const users = figureTemplate({
  id: 'C14.service-given-beyond-the-unit',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const kind = rng.pick(['unit', 'sister', 'outsider'] as const);
    const x = { base: rng.int(300, 600), carry: rng.int(25, 60), admin: rng.int(30, 80), market: rng.int(20, 55), finance: rng.int(12, 40) };
    const hours = rng.step(100, 600, 50);
    const at = (parts: readonly (keyof typeof U)[]) => hours * parts.reduce((t, p) => t + x[p], 0);
    const parts: readonly (keyof typeof U)[] = USERS[kind].parts;
    const answer = at(parts);
    const wrong = [
      { set: ['base'], m: 'Took the cost inside the centre only.', f: 'The cost of taking the service to the user is added.' },
      { set: ['base', 'carry'], m: 'Added only the cost of taking the service to the user.', f: USERS[kind].rule },
      { set: ['base', 'carry', 'admin'], m: kind === 'unit' ? 'Added administrative overheads.' : 'Left out the marketing overheads.', f: USERS[kind].rule },
      { set: ['base', 'carry', 'admin', 'market'], m: 'Added marketing overheads.', f: USERS[kind].rule },
      { set: ['base', 'carry', 'finance'], m: 'Added finance cost.', f: 'Finance cost is no part of the cost of a service centre.' },
      { set: ['base', 'carry', 'admin', 'market', 'finance'], m: 'Added every line of the table.', f: 'Finance cost is no part of the cost of a service centre.' },
    ] as const;
    const key = kind === 'unit' ? 2 : kind === 'sister' ? 3 : 2;
    return {
      text: `The testing laboratory of ${pickFirm(rng)} gives ${count(hours)} hours of service to ${USERS[kind].who}. By CAS 13, what is the cost of this service?`,
      tables: [money((Object.keys(U) as (keyof typeof U)[]).map((l) => [U[l], x[l]] as const), ['For each hour', 'Amount'])],
      hints: ['The further the service travels, the more kinds of overhead it bears.'],
      working: [
        { title: 'Cost for an hour', text: `${parts.map((p) => rupees(x[p])).join(' + ')} = ${rupees(answer / hours)}` },
        { title: 'Cost of the service', text: `${count(hours)} × ${rupees(answer / hours)} = ${rupees(answer)}` },
      ],
      explanation: `The cost is ${rupees(answer)}. ${USERS[kind].rule} Finance cost is never included.`,
      answer,
      errors: wrong.flatMap((w, i) => (at(w.set) === answer ? [] : [i === key ? err(at(w.set), w.m, w.f, true) : err(at(w.set), w.m, w.f)])),
    };
  },
  check: (q) => {
    const h = grab(q.prompt.text, /gives ([\d,]+) hours/);
    const near = v(q, U.base) + v(q, U.carry);
    const far = q.prompt.text.includes('another unit') ? 0 : v(q, U.admin) + (q.prompt.text.includes('outside party') ? v(q, U.market) : 0);
    return h * (near + far);
  },
});

const effluent = figureTemplate({
  id: 'C14.effluent-cost-of-a-product',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const names = rng.shuffle(['Blue dye', 'Red dye', 'Fixer', 'Black dye']).slice(0, 2) as [string, string];
    const [a, b] = [rng.step(2000, 8000, 500), rng.step(2000, 8000, 500)];
    const [ga, gb] = [rng.int(2, 9), rng.int(2, 9)];
    const [sa, sb] = [rng.step(80, 200, 10), rng.step(80, 200, 10)];
    if (a === b || Math.abs(ga - gb) < 2) return null;
    const load = a * ga + b * gb;
    const per = rng.pick([4, 5, 6, 8, 10, 12]);
    const cost = load * per;
    const fine = rng.step(5000, 20_000, 1000);
    const answer = a * ga * per;
    return {
      text: `${names[0]} and ${names[1]} pass through one dye house. Cleaning its waste water cost ${rupees(cost)} in the year. A fine of ${rupees(fine)} was also paid for one leak. By CAS 14, how much pollution control cost does ${names[0]} bear?`,
      tables: [table(['Product', 'Output (kg)', 'Pollutant for each kg (grams)', 'Price for each kg'], [[names[0], count(a), count(ga), rupees(sa)], [names[1], count(b), count(gb), rupees(sb)]])],
      hints: ['What causes the cost of cleaning: the kilograms of dye or the grams of pollutant?'],
      working: [
        { title: 'Pollutant', text: `${count(a)} × ${ga} = ${count(a * ga)} g; ${count(b)} × ${gb} = ${count(b * gb)} g; together ${count(load)} g` },
        { title: 'Cost for each gram', text: `${rupees(cost)} ÷ ${count(load)} = ${rupees(per)}` },
        { title: names[0], text: `${count(a * ga)} × ${rupees(per)} = ${rupees(answer)}` },
      ],
      explanation: `${names[0]} bears ${rupees(answer)}. The products share the cost by the quantity of pollutant each causes. The fine is left out.`,
      answer,
      errors: [
        err((cost * a) / (a + b), 'Shared the cost by the output.', 'A kilogram of one product may pollute more than a kilogram of the other.', true),
        err(((cost + fine) * a * ga) / load, 'Included the fine.', 'Fines are not a part of pollution control cost.'),
        err((cost * a * sa) / (a * sa + b * sb), 'Shared the cost by sales value.', 'The price of a product does not cause pollution.'),
        err((cost * ga) / (ga + gb), 'Shared the cost by the grams for each kilogram alone.', 'The quantity made matters as well.'),
        err(cost / 2, 'Shared the cost equally.', 'The products do not cause equal quantities of pollutant.'),
        err(cost - answer, 'Gave the share of the other product.', 'Read the name of the product again.'),
      ],
    };
  },
  check: (q) => {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => Number((r[1] ?? '').replace(/,/g, '')) * Number(r[2]));
    return (grab(q.prompt.text, /cost ₹ ([\d,]+) in/) * (rows[0] ?? NaN)) / ((rows[0] ?? NaN) + (rows[1] ?? NaN));
  },
});

// ---------------------------------------------------------------- c3: selling and distribution, revenue

const S = { pay: 'Pay and commission of the sales staff', campaign: 'Campaign for a new brand', freight: 'Freight to customers', depot: 'Rent and repacking at depots', detention: 'Detention charges on lorries', warranty: 'Estimated cost of warranty on this year’s sales', fitting: 'Technical help in installing machines sold', recovered: 'Freight recovered from customers' } as const;

const selling = figureTemplate({
  id: 'C14.selling-and-distribution-of-the-year',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number, by = 1000) => rng.step(a, b, by);
    const years = rng.pick([2, 3, 4]);
    const x = { pay: k(2_00_000, 5_00_000, 10_000), campaign: years * k(60_000, 1_40_000, 5000), freight: k(80_000, 2_00_000, 5000), depot: k(50_000, 1_20_000, 5000), detention: k(8000, 30_000), warranty: k(30_000, 90_000), fitting: k(40_000, 1_10_000), recovered: k(10_000, 40_000) };
    const part = x.campaign / years;
    const answer = x.pay + part + x.freight + x.depot + x.warranty - x.recovered;
    return {
      text: `${pickFirm(rng)} makes packing machines. The campaign will help sales for ${years} years, this being the first. By CAS 15, how much are the selling and distribution overheads of the year?`,
      tables: [money((Object.keys(S) as (keyof typeof S)[]).map((l) => [S[l], x[l]] as const))],
      hints: ['One line is spread, one is deducted, and two do not belong here at all.'],
      working: [
        { title: 'Campaign', text: `${rupees(x.campaign)} ÷ ${years} = ${rupees(part)}` },
        { title: 'Freight, net', text: `${rupees(x.freight)} - ${rupees(x.recovered)} = ${rupees(x.freight - x.recovered)}` },
        { title: 'Total', text: `${rupees(x.pay)} + ${rupees(part)} + ${rupees(x.freight - x.recovered)} + ${rupees(x.depot)} + ${rupees(x.warranty)} = ${rupees(answer)}` },
      ],
      explanation: `They are ${rupees(answer)}. Detention charges are left out. Technical help in installing a machine is a cost of production.`,
      answer,
      errors: [
        err(answer + x.fitting, 'Included the technical help in installing.', 'For machinery that needs technical help, this is a cost of production.', true),
        err(answer - part + x.campaign, 'Charged the whole campaign to this year.', `Its benefit lasts ${years} years.`),
        err(answer + x.detention, 'Included the detention charges.', 'Demurrage and detention charges are left out.'),
        err(answer + x.recovered, 'Did not deduct the freight recovered.', 'A recovery reduces the overheads.'),
        err(answer - x.warranty, 'Left out the warranty.', 'It is estimated and charged to the year of the sale.'),
        err(answer - x.depot, 'Left out the depots.', 'Storing and repacking on the way to the buyer is distribution.'),
      ],
    };
  },
  check: (q) => v(q, S.pay) + v(q, S.campaign) / grab(q.prompt.text, /for (\d) years/) + v(q, S.freight) + v(q, S.depot) + v(q, S.warranty) - v(q, S.recovered),
});

const G = { gross: 'Invoice value of goods sold, with indirect tax', tax: 'Indirect tax in the invoices', discount: 'Trade discount and rebates allowed', subsidy: 'Government subsidy for each unit sold', dividend: 'Dividend received', sale: 'Profit on sale of an old machine', cost: 'Cost of sales' } as const;

const costingProfit = figureTemplate({
  id: 'C14.profit-as-per-cost-accounts',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number, by = 1000) => rng.step(a, b, by);
    const net = k(12_00_000, 24_00_000, 10_000);
    const x = { tax: k(1_50_000, 3_00_000, 10_000), discount: k(40_000, 1_20_000, 5000), subsidy: k(50_000, 1_40_000, 5000), dividend: k(20_000, 70_000), sale: k(15_000, 60_000) };
    const gross = net + x.tax + x.discount;
    const cost = k(Math.round((net * 0.7) / 10_000) * 10_000, Math.round((net * 0.85) / 10_000) * 10_000, 10_000);
    const answer = net + x.subsidy - cost;
    const all = { gross, ...x, cost };
    return {
      text: `From the figures of ${pickFirm(rng)}, what is the profit as per cost accounts under CAS 24?`,
      tables: [money((Object.keys(G) as (keyof typeof G)[]).map((l) => [G[l], all[l]] as const))],
      hints: ['Find net sales realisation first. Then ask which receipts come from operations.'],
      working: [
        { title: 'Net sales realisation', text: `${rupees(gross)} - ${rupees(x.tax)} - ${rupees(x.discount)} = ${rupees(net)}` },
        { title: 'Add the product subsidy', text: `${rupees(net)} + ${rupees(x.subsidy)} = ${rupees(net + x.subsidy)}` },
        { title: 'Less cost of sales', text: `${rupees(net + x.subsidy)} - ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `The profit is ${rupees(answer)}. The subsidy goes with the product sold, so it is revenue from operations. The dividend and the profit on the machine are other income and stay out.`,
      answer,
      errors: [
        err(answer + x.dividend + x.sale, 'Added the dividend and the profit on the machine.', 'Other income is not considered in the profit as per cost accounts.', true),
        err(answer - x.subsidy, 'Left out the subsidy on the units sold.', 'A subsidy related to the product is part of revenue from operations.'),
        err(answer + x.discount, 'Did not deduct the discount and rebates.', 'Net sales realisation is taken after them.'),
        err(answer + x.sale, 'Added the profit on the machine.', 'Selling an asset is not an operation of the business.'),
        err(answer - x.subsidy + x.dividend + x.sale, 'Took the other income in place of the subsidy.', 'The subsidy comes from operations. The other two do not.'),
        err(answer + x.tax, 'Did not deduct the indirect tax.', 'The tax is collected for the government.'),
      ],
    };
  },
  check: (q) => v(q, G.gross) - v(q, G.tax) - v(q, G.discount) + v(q, G.subsidy) - v(q, G.cost),
});

// ---------------------------------------------------------------- c4: depreciation and amortisation

const byOutput = figureTemplate({
  id: 'C14.depreciation-by-output',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [name, unit] = rng.pick([['press', 'plates'], ['loom', 'metres'], ['moulding machine', 'caps'], ['printing machine', 'sheets']] as const);
    const life = rng.step(2_00_000, 6_00_000, 50_000);
    const rate = rng.int(2, 6);
    const residual = rng.step(40_000, 1_50_000, 10_000);
    const cost = life * rate + residual;
    const years = rng.pick([5, 8, 10]);
    const made = rng.step(20_000, 90_000, 5000);
    if (Math.abs(made - life / years) < 0.1 * made) return null;
    const answer = made * rate;
    return {
      text: `A ${name} cost ${rupees(cost)}. It is expected to make ${count(life)} ${unit} in ${years} years and then to fetch ${rupees(residual)}. This year it made ${count(made)} ${unit}. How much is the depreciation of the year by the units of production method?`,
      hints: ['What amount is used up over the whole life? How many units share it?'],
      working: [
        { title: 'Depreciable amount', text: `${rupees(cost)} - ${rupees(residual)} = ${rupees(cost - residual)}` },
        { title: 'For each unit', text: `${rupees(cost - residual)} ÷ ${count(life)} = ${rupees(rate)}` },
        { title: 'This year', text: `${count(made)} × ${rupees(rate)} = ${rupees(answer)}` },
      ],
      explanation: `The depreciation is ${rupees(answer)}. Each unit bears the same part of the depreciable amount.`,
      answer,
      errors: [
        err((cost - residual) / years, 'Used the straight-line method.', 'The question asks for the method that follows output.', true),
        err((made * cost) / life, 'Did not deduct the residual value.', 'Only cost less residual value is used up.'),
        err(cost / years, 'Used straight line on the full cost.', 'Follow the output, and take off the residual value.'),
        err((made * (cost - 2 * residual)) / life, 'Deducted the residual value twice.', 'It is deducted once.'),
        err((made * (cost + residual)) / life, 'Added the residual value to the cost.', 'It is deducted, because it will come back.'),
      ],
    };
  },
  check: (q) => {
    const t = q.prompt.text;
    return ((grab(t, /cost ₹ ([\d,]+)/) - grab(t, /fetch ₹ ([\d,]+)/)) * grab(t, /it made ([\d,]+)/)) / grab(t, /to make ([\d,]+)/);
  },
});

const D = { cost: 'Cost when bought', residual: 'Residual value', life: 'Useful life (years)', revalued: 'Yearly depreciation in the books after a revaluation', idle: 'Months for which the machine stood idle after a fire', impaired: 'Impairment loss written off' } as const;

const inCost = figureTemplate({
  id: 'C14.depreciation-charged-to-output',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const life = rng.pick([5, 8, 10]);
    const month = rng.step(1000, 6000, 500);
    const year = 12 * month;
    const residual = rng.step(20_000, 90_000, 5000);
    const cost = year * life + residual;
    const idle = rng.int(2, 5);
    const revalued = year + 12 * rng.step(500, 2000, 500);
    const impaired = rng.step(5000, 20_000, 1000);
    const answer = month * (12 - idle);
    return {
      text: `${pickFirm(rng)} prepares its cost statement for a full year. How much depreciation of this machine is charged to the output under CAS 16?`,
      tables: [table(['Particulars', 'Figure'], [[D.cost, rupees(cost)], [D.residual, rupees(residual)], [D.life, count(life)], [D.revalued, rupees(revalued)], [D.idle, count(idle)], [D.impaired, rupees(impaired)]])],
      conventions: ['The straight-line method is used.'],
      hints: ['Start from the cost. Then ask what the output of the year had the use of.'],
      working: [
        { title: 'For a year on cost', text: `(${rupees(cost)} - ${rupees(residual)}) ÷ ${life} = ${rupees(year)}` },
        { title: 'Months in use', text: `12 - ${idle} = ${12 - idle}` },
        { title: 'Charged to output', text: `${rupees(year)} × ${12 - idle} ÷ 12 = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)} is charged. The extra charge from the revaluation is kept out. Depreciation for the idle months is abnormal, and an impairment loss never enters the cost of production.`,
      answer,
      errors: [
        err(year, 'Charged the idle months too.', 'Depreciation of an idle asset is an abnormal cost.', true),
        err((revalued * (12 - idle)) / 12, 'Started from the revalued amount.', 'Higher depreciation due to a revaluation is not assigned to products.'),
        err(revalued, 'Took the depreciation in the books.', 'It includes the effect of the revaluation and the idle months.'),
        err(answer + impaired, 'Added the impairment loss.', 'It is excluded from the cost of production.'),
        err(month * idle, 'Gave the part for the idle months.', 'That is the abnormal part.'),
        err(((cost + residual) * (12 - idle)) / (12 * life), 'Added the residual value.', 'It is deducted from the cost.'),
      ],
    };
  },
  check: (q) => ((v(q, D.cost) - v(q, D.residual)) / v(q, D.life)) * (1 - v(q, D.idle) / 12),
});

const patent = figureTemplate({
  id: 'C14.amortisation-of-a-right',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const right = rng.pick([7, 8, 9, 12, 14, 15]);
    const use = rng.pick([4, 5, 6]);
    const hope = rng.step(30_000, 90_000, 5000);
    const base = rng.step(20_000, 80_000, 2000);
    const cost = base * use;
    const months = rng.pick([6, 8, 9]);
    const answer = (base * months) / 12;
    if (!Number.isInteger(answer) || hope >= cost / 2) return null;
    return {
      text: `${pickFirm(rng)} bought a right to use a process for ${rupees(cost)}. The right lasts ${right} years by contract, but the firm expects to use the process for only ${use} years. A manager hopes to sell the right for ${rupees(hope)} after that, though there is no buyer and no market for it. The process was available for use for ${months} months of this year. How much is amortised this year in the cost statement?`,
      conventions: ['The straight-line method is used, in proportion to months.'],
      hints: ['How long will it serve the firm? Is the hope of a sale enough for a residual value?'],
      working: [
        { title: 'Useful life', text: `The shorter of ${right} and ${use} years: ${use} years` },
        { title: 'For a year', text: `${rupees(cost)} ÷ ${use} = ${rupees(base)}, with no residual value` },
        { title: `For ${months} months`, text: `${rupees(base)} × ${months} ÷ 12 = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)} is amortised. An intangible asset has a residual value only if a buyer is committed or an active market exists.`,
      answer,
      errors: [
        err(((cost - hope) * months) / (12 * use), 'Deducted the hoped-for price.', 'Without a committed buyer or an active market the residual value is nil.', true),
        err((cost * months) / (12 * right), 'Used the period of the contract.', 'The life is shorter if the firm will use the right for a shorter time.'),
        err(base, 'Charged a full year.', `The process was available for ${months} months only.`),
        err((cost * months) / (12 * 10), 'Used ten years.', 'Ten years is an upper limit and not the usual life.'),
        err((cost * months) / (12 * (use - 1)), 'Used a life one year too short.', `The process will serve for ${use} years.`),
      ],
    };
  },
  check: (q) => {
    const t = q.prompt.text;
    return (grab(t, /process for ₹ ([\d,]+)/) * grab(t, /for (\d+) months of/)) / (12 * Math.min(10, grab(t, /lasts (\d+) years/), grab(t, /only (\d+) years/)));
  },
});

// ---------------------------------------------------------------- c5: interest

const I = { credit: 'Interest on cash credit', term: 'Interest on a term loan for plant in use', building: 'Interest on a loan for a plant still being built', penal: 'Penal interest to a supplier for late payment', fee: 'Commitment and processing fees of the bank', own: 'Interest assumed on own capital', shares: 'Interest on a loan taken to buy shares', relief: 'Interest subsidy received from the state' } as const;

const charges = figureTemplate({
  id: 'C14.interest-charges-of-the-year',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number, by = 1000) => rng.step(a, b, by);
    const x = { credit: k(80_000, 2_00_000, 2000), term: k(1_00_000, 2_40_000, 2000), building: k(50_000, 1_20_000, 2000), penal: k(6000, 24_000), fee: k(8000, 26_000), own: k(60_000, 1_50_000, 2000), shares: k(10_000, 48_000), relief: k(20_000, 60_000) };
    const answer = x.credit + x.term + x.fee - x.relief;
    return {
      text: `By CAS 17, how much is shown as interest and financing charges in the cost of sales of ${pickFirm(rng)}?`,
      tables: [money((Object.keys(I) as (keyof typeof I)[]).map((l) => [I[l], x[l]] as const))],
      conventions: ['The plant being built is a qualifying asset. The subsidy relates to the first two loans.'],
      hints: ['Keep only the cost of funds that serve present operations. What reduces it?'],
      working: [
        { title: 'Charges for operations', text: `${rupees(x.credit)} + ${rupees(x.term)} + ${rupees(x.fee)} = ${rupees(answer + x.relief)}` },
        { title: 'Less subsidy', text: `${rupees(answer + x.relief)} - ${rupees(x.relief)} = ${rupees(answer)}` },
      ],
      explanation: `The charge is ${rupees(answer)}. Interest for the plant being built joins the cost of that plant. Penal interest, imputed interest and interest for the shares are left out.`,
      answer,
      errors: [
        err(answer + x.building, 'Included the interest for the plant being built.', 'It is added to the cost of the qualifying asset.', true),
        err(answer + x.relief, 'Did not deduct the subsidy.', 'The net charge is shown.'),
        err(answer + x.penal, 'Included the penal interest.', 'It is a kind of penalty.'),
        err(answer - x.fee, 'Left out the fees of the bank.', 'Costs of arranging finance are a part of the charges.'),
        err(answer + x.own, 'Included the interest assumed on own capital.', 'Imputed cost is left out.'),
        err(answer + x.shares, 'Included the interest for the shares.', 'Interest for investments does not serve operations.'),
        err(answer - x.fee - x.relief, 'Left out the fees and deducted the subsidy twice.', 'Add the fees, and deduct the subsidy once.'),
      ],
    };
  },
  check: (q) => v(q, I.credit) + v(q, I.term) + v(q, I.fee) - v(q, I.relief),
});

const share = figureTemplate({
  id: 'C14.interest-shared-by-funds-used',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a, b] = rng.shuffle(['Biscuits', 'Pickles', 'Jams', 'Noodles']).slice(0, 2) as [string, string];
    const [fa, fb] = [rng.step(4, 20, 2), rng.step(4, 20, 2)].map((x) => x * 1_00_000) as [number, number];
    const [ca, cb] = [rng.int(2, 10), rng.int(2, 10)].map((x) => x * 1_00_000) as [number, number];
    const [r1, r2] = [rng.int(8, 11), rng.int(8, 12)];
    if (fa === fb || ca === cb) return null;
    const term = ((fa + fb) * r1) / 100;
    const working = ((ca + cb) * r2) / 100;
    const answer = (fa * r1 + ca * r2) / 100;
    const all = term + working;
    return {
      text: `${pickFirm(rng)} makes two products. Interest on the term loan for plant is ${rupees(term)}, and interest on working capital loans is ${rupees(working)}. How much interest does the product ${a} bear?`,
      tables: [table(['Product', 'Fixed assets used', 'Net current assets used'], [[a, rupees(fa), rupees(ca)], [b, rupees(fb), rupees(cb)]])],
      conventions: ['Interest is assigned by the benefit received. Term loan interest follows fixed assets, and working capital interest follows net current assets.'],
      hints: ['Take each loan by itself. Which column shows who uses that money?'],
      working: [
        { title: 'Term loan', text: `${rupees(term)} × ${rupees(fa)} ÷ ${rupees(fa + fb)} = ${rupees((fa * r1) / 100)}` },
        { title: 'Working capital', text: `${rupees(working)} × ${rupees(ca)} ÷ ${rupees(ca + cb)} = ${rupees((ca * r2) / 100)}` },
        { title: 'Together', text: `${rupees((fa * r1) / 100)} + ${rupees((ca * r2) / 100)} = ${rupees(answer)}` },
      ],
      explanation: `The product ${a} bears ${rupees(answer)}. Each kind of interest follows the funds that the product uses.`,
      answer,
      errors: [
        err((all * fa) / (fa + fb), 'Shared all the interest by fixed assets.', 'Working capital loans pay for current assets.', true),
        err((all * ca) / (ca + cb), 'Shared all the interest by net current assets.', 'The term loan paid for the plant.'),
        err((term * ca) / (ca + cb) + (working * fa) / (fa + fb), 'Exchanged the two bases.', 'Match each loan with the assets it paid for.'),
        err(all / 2, 'Shared the interest equally.', 'The products do not use equal funds.'),
        err(all - answer, 'Gave the interest of the other product.', 'Read the name of the product again.'),
      ],
    };
  },
  check: (q) => {
    const t = q.prompt.text;
    const r = (q.prompt.tables?.[0]?.rows ?? []).map((x) => x.slice(1).map((c) => Number(c.replace(/[₹ ,]/g, ''))));
    const part = (i: number) => (r[0]?.[i] ?? NaN) / ((r[0]?.[i] ?? NaN) + (r[1]?.[i] ?? NaN));
    return grab(t, /plant is ₹ ([\d,]+)/) * part(0) + grab(t, /loans is ₹ ([\d,]+)/) * part(1);
  },
});

// ---------------------------------------------------------------- c6: research and royalty

const R = { material: 'Materials and hired services', pay: 'Pay of the project team', dep: 'Depreciation of the laboratory equipment', admin: 'Share of general administration', trial: 'Sale of trial output', grant: 'Grant received for the project' } as const;

const development = figureTemplate({
  id: 'C14.development-cost-for-a-year',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number, by = 1000) => rng.step(a, b, by);
    const years = rng.pick([3, 4, 5]);
    const x = { material: k(80_000, 2_00_000), dep: k(30_000, 90_000), admin: k(24_000, 60_000), trial: k(12_000, 36_000), grant: k(30_000, 80_000) };
    const part = k(80_000, 1_60_000);
    const net = part * years;
    const pay = net - x.material - x.dep + x.trial + x.grant;
    if (pay < 60_000) return null;
    const all = { ...x, pay };
    return {
      text: `${pickFirm(rng)} developed a new process, which now runs in the factory. The product made by it is distinctly different and is sold as a new product for an expected ${years} years. How much development cost is charged to the cost of production of each year under CAS 18?`,
      tables: [money((Object.keys(R) as (keyof typeof R)[]).map((l) => [R[l], all[l]] as const))],
      conventions: ['The cost is spread evenly over the years of production.'],
      hints: ['Collect the net cost of the project first. Which line does not relate to it?'],
      working: [
        { title: 'Cost of the project', text: `${rupees(x.material)} + ${rupees(pay)} + ${rupees(x.dep)} = ${rupees(net + x.trial + x.grant)}` },
        { title: 'Less credits', text: `${rupees(net + x.trial + x.grant)} - ${rupees(x.trial)} - ${rupees(x.grant)} = ${rupees(net)}` },
        { title: 'For a year', text: `${rupees(net)} ÷ ${years} = ${rupees(part)}` },
      ],
      explanation: `Each year bears ${rupees(part)}. General administration is not a part of the cost. The sale of trial output and the grant reduce it.`,
      answer: part,
      errors: [
        err((net + x.admin) / years, 'Included general administration.', 'Only overheads related to the activity are included.', true),
        err((net + x.trial + x.grant) / years, 'Did not deduct the sale and the grant.', 'Both are deducted from the cost of the project.'),
        err((net - x.dep) / years, 'Left out the depreciation.', 'The equipment was used for the project.'),
        err((net + x.trial) / years, 'Did not deduct the sale of trial output.', 'It is a recovery.'),
        err((net - x.dep - x.trial) / years, 'Left out the depreciation and deducted the sale twice.', 'Add the depreciation, and deduct the sale once.'),
      ],
    };
  },
  check: (q) => (v(q, R.material) + v(q, R.pay) + v(q, R.dep) - v(q, R.trial) - v(q, R.grant)) / grab(q.prompt.text, /expected (\d) years/),
});

const knowhow = figureTemplate({
  id: 'C14.royalty-in-cost-of-production',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const life = rng.step(50_000, 2_00_000, 10_000);
    const rate = rng.int(5, 15);
    const fee = life * rate;
    const years = rng.pick([4, 5, 8]);
    const made = rng.step(8000, 30_000, 1000);
    const sold = made - rng.step(1000, 4000, 500);
    const per = rng.int(3, 12);
    const brand = rng.pick([1, 2, 3]);
    const price = rng.step(100, 300, 10);
    if (Math.abs(made - life / years) < 0.1 * made) return null;
    const answer = made * (rate + per);
    const mark = (sold * price * brand) / 100;
    return {
      text: `For a new product, ${pickFirm(rng)} paid ${rupees(fee)} once for technical know-how, which will serve ${years} years and about ${count(life)} units. It also pays ${rupees(per)} for each unit made to the owner of the process, and ${brand}% of sales to the owner of a brand name. This year it made ${count(made)} units and sold ${count(sold)} of them at ${rupees(price)} each. By CAS 20, how much of these payments goes into the cost of production of the units made?`,
      conventions: ['The benefit of the know-how follows the output.'],
      hints: ['Which of the three payments help to make the product? How is the one-time payment spread?'],
      working: [
        { title: 'Know-how for each unit', text: `${rupees(fee)} ÷ ${count(life)} = ${rupees(rate)}` },
        { title: 'In production', text: `${count(made)} × (${rupees(rate)} + ${rupees(per)}) = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)} goes into the cost of production. The payment for the brand, ${rupees(mark)}, is a cost of sales.`,
      answer,
      errors: [
        err(answer + mark, 'Included the payment for the brand.', 'A brand or trademark serves the sale, so it is a cost of sales.', true),
        err(fee / years + made * per, 'Spread the fee evenly over the years.', 'The benefit follows the output here.'),
        err(sold * (rate + per), 'Used the units sold.', 'Cost of production follows the units made.'),
        err(made * rate, 'Left out the payment for each unit made.', 'It is a royalty for the process, and so a cost of production.'),
        err(fee + made * per, 'Charged the whole fee to this year.', 'Later units will use the know-how too.'),
      ],
    };
  },
  check: (q) => {
    const t = q.prompt.text;
    return grab(t, /it made ([\d,]+) units/) * (grab(t, /paid ₹ ([\d,]+) once/) / grab(t, /about ([\d,]+) units/) + grab(t, /pays ₹ ([\d,]+) for each/));
  },
});

// ---------------------------------------------------------------- c7: joint cost, quality, manufacturing cost

const jointNrv = figureTemplate({
  id: 'C14.joint-cost-by-net-value',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [a, b] = rng.pick([['Fine oil', 'Raw oil'], ['Thick syrup', 'Thin syrup'], ['Grade I resin', 'Grade II resin']] as const);
    const [qa, qb] = [rng.step(1000, 4000, 200), rng.step(1000, 5000, 200)];
    const [pa, pb] = [rng.step(120, 220, 5), rng.step(50, 110, 5)];
    const [la, lb] = [rng.step(20_000, 90_000, 2000), rng.step(5000, 40_000, 1000)];
    const [na, nb] = [qa * pa - la, qb * pb - lb];
    if (nb <= 0 || na <= 0) return null;
    const pct = rng.step(60, 90, 5);
    const net = ((na + nb) * pct) / 100;
    const scrap = rng.step(4000, 16_000, 1000);
    const disposal = rng.step(1000, 3000, 500);
    const cost = net + scrap - disposal;
    const answer = (na * pct) / 100;
    if (!Number.isInteger(cost) || !Number.isInteger(answer) || Math.abs(na - nb) < 0.1 * na) return null;
    return {
      text: `One process of ${pickFirm(rng)} gives ${a} and ${b}. The joint cost was ${rupees(cost)}. Scrap of the process was sold for ${rupees(scrap)}, and selling it cost ${rupees(disposal)}. All the output was sold. By CAS 19, what share of the joint cost does ${a} bear, if net realisable value at split-off is the basis?`,
      tables: [table(['Product', 'Quantity (kg)', 'Net selling price for a kg', 'Cost after split-off'], [[a, count(qa), rupees(pa), rupees(la)], [b, count(qb), rupees(pb), rupees(lb)]])],
      hints: ['Two things to settle first: the joint cost after scrap, and the value of each product at split-off.'],
      working: [
        { title: 'Joint cost to share', text: `${rupees(cost)} - (${rupees(scrap)} - ${rupees(disposal)}) = ${rupees(net)}` },
        { title: a, text: `${count(qa)} × ${rupees(pa)} - ${rupees(la)} = ${rupees(na)}` },
        { title: b, text: `${count(qb)} × ${rupees(pb)} - ${rupees(lb)} = ${rupees(nb)}` },
        { title: 'Share', text: `${rupees(net)} × ${rupees(na)} ÷ ${rupees(na + nb)} = ${rupees(answer)}` },
      ],
      explanation: `${a} bears ${rupees(answer)} of the joint cost. The net value of scrap is deducted first, and each product’s later cost is taken off its sales value.`,
      answer,
      errors: [
        err((net * qa * pa) / (qa * pa + qb * pb), 'Used the sales value without deducting the later cost.', 'The value at split-off is needed, so the later cost is taken off.', true),
        err((cost * na) / (na + nb), 'Did not deduct the scrap.', 'The net value of scrap reduces the joint cost.'),
        err((net * qa) / (qa + qb), 'Shared the cost by weight.', 'The question names net realisable value as the basis.'),
        err(((cost - scrap) * na) / (na + nb), 'Ignored the cost of selling the scrap.', 'The value of scrap is taken net of its disposal cost.'),
        err((net * nb) / (na + nb), 'Gave the share of the other product.', 'Read the name of the product again.'),
      ],
    };
  },
  check: (q) => {
    const t = q.prompt.text;
    const value = (q.prompt.tables?.[0]?.rows ?? []).map((r) => {
      const [kg = NaN, price = NaN, later = NaN] = r.slice(1).map((c) => Number(c.replace(/[₹ ,]/g, '')));
      return kg * price - later;
    });
    const net = grab(t, /cost was ₹ ([\d,]+)/) - grab(t, /sold for ₹ ([\d,]+)/) + grab(t, /it cost ₹ ([\d,]+)/);
    return (net * (value[0] ?? NaN)) / ((value[0] ?? NaN) + (value[1] ?? NaN));
  },
});

const Q = { training: 'Training in quality methods', system: 'Planning and upkeep of the quality system', incoming: 'Tests of incoming material', final: 'Inspection of finished goods', rework: 'Rework of faulty goods', claims: 'Replacements to customers', penalty: 'Penalty for a wrong label' } as const;

const qualityShare = figureTemplate({
  id: 'C14.quality-control-cost-of-a-product',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number, by = 500) => rng.step(a, b, by);
    const [ta, tb] = [rng.step(100, 800, 50), rng.step(100, 800, 50)];
    const [ua, ub] = [rng.step(2000, 9000, 500), rng.step(2000, 9000, 500)];
    const rate = rng.step(80, 200, 5);
    const total = rate * (ta + tb);
    const x = { training: k(8000, 20_000), system: k(8000, 20_000), incoming: k(10_000, 24_000), rework: k(8000, 30_000), claims: k(6000, 24_000), penalty: k(2000, 10_000) };
    const final = total - x.training - x.system - x.incoming;
    if (final < 8000 || final > 90_000 || Math.abs(ta / tb - ua / ub) < 0.2 || ta === tb) return null;
    const all = { ...x, final };
    const answer = rate * ta;
    const part = ta / (ta + tb);
    return {
      text: `${pickFirm(rng)} makes a valve and a tap. By CAS 21, how much quality control cost does the valve bear? In the year there were ${count(ta)} tests on ${count(ua)} valves, and ${count(tb)} tests on ${count(ub)} taps.`,
      tables: [money((Object.keys(Q) as (keyof typeof Q)[]).map((l) => [Q[l], all[l]] as const))],
      conventions: ['Quality control cost is shared by the number of tests.'],
      hints: ['Keep the cost of conformance: prevention and appraisal.'],
      working: [
        { title: 'Prevention and appraisal', text: `${rupees(x.training)} + ${rupees(x.system)} + ${rupees(x.incoming)} + ${rupees(final)} = ${rupees(total)}` },
        { title: 'For each test', text: `${rupees(total)} ÷ ${count(ta + tb)} = ${rupees(rate)}` },
        { title: 'Valve', text: `${count(ta)} × ${rupees(rate)} = ${rupees(answer)}` },
      ],
      explanation: `The valve bears ${rupees(answer)}. Rework and replacements are costs of defects, and a penalty is left out altogether.`,
      answer,
      errors: [
        err((total * ua) / (ua + ub), 'Shared the cost by the units made.', 'The number of tests shows the benefit each product had.', true),
        err((total + x.rework + x.claims) * part, 'Included rework and replacements.', 'They arise because quality failed. The standard counts prevention and appraisal.'),
        err((total + x.rework + x.claims + x.penalty) * part, 'Took every line of the table.', 'Costs of defects and the penalty do not belong here.'),
        err((x.incoming + final) * part, 'Left out prevention.', 'Training and the quality system are costs of conformance too.'),
        err(total * (1 - part), 'Gave the share of the tap.', 'Read the name of the product again.'),
      ],
    };
  },
  check: (q) => {
    const [a, b] = [grab(q.prompt.text, /were ([\d,]+) tests/), grab(q.prompt.text, /and ([\d,]+) tests/)];
    return ((v(q, Q.training) + v(q, Q.system) + v(q, Q.incoming) + v(q, Q.final)) * a) / (a + b);
  },
});

const MC = { material: 'Materials used', pay: 'Pay, utilities and other works cost', free: 'Packing material given free by the buyer', trade: 'Royalty, paid as a percentage of sales', loan: 'Interest on loans', open: 'Work in process, opening', close: 'Work in process, closing', drums: 'Sale of empty containers of raw material' } as const;

const manufacturing = figureTemplate({
  id: 'C14.manufacturing-cost',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number, by = 1000) => rng.step(a, b, by);
    const x = { material: k(3_00_000, 7_00_000, 5000), pay: k(2_00_000, 5_00_000, 5000), free: k(20_000, 60_000), trade: k(15_000, 50_000), loan: k(12_000, 40_000), open: k(20_000, 60_000), close: k(20_000, 60_000), drums: k(5000, 25_000) };
    if (Math.abs(x.open - x.close) < 8000) return null;
    const answer = x.material + x.pay + x.free + x.open - x.close - x.drums;
    return {
      text: `${pickFirm(rng)} makes goods that bear excise duty. What is their manufacturing cost under CAS 22?`,
      tables: [money((Object.keys(MC) as (keyof typeof MC)[]).map((l) => [MC[l], x[l]] as const))],
      conventions: ['All costs are normal, and the plant worked at its normal capacity.'],
      hints: ['Which resources went into the goods, whoever paid for them? Which costs come after manufacture?'],
      working: [
        { title: 'Resources used', text: `${rupees(x.material)} + ${rupees(x.pay)} + ${rupees(x.free)} = ${rupees(x.material + x.pay + x.free)}` },
        { title: 'Change in work in process', text: `${rupees(x.material + x.pay + x.free)} + ${rupees(x.open)} - ${rupees(x.close)} = ${rupees(answer + x.drums)}` },
        { title: 'Less containers', text: `${rupees(answer + x.drums)} - ${rupees(x.drums)} = ${rupees(answer)}` },
      ],
      explanation: `The manufacturing cost is ${rupees(answer)}. The free packing material is included. A royalty on sales and interest are left out.`,
      answer,
      errors: [
        err(answer - x.free, 'Left out the material given free by the buyer.', 'It is a resource in the goods, so its cost is included.', true),
        err(answer + x.trade, 'Included the royalty on sales.', 'It arises only when the goods are sold.'),
        err(answer + x.loan, 'Included the interest.', 'Finance cost is no part of manufacturing cost.'),
        err(answer - 2 * (x.open - x.close), 'Exchanged opening and closing work in process.', 'Opening work is added and closing work is deducted.'),
        err(answer + 2 * x.drums, 'Added the sale of containers.', 'Such income reduces the cost.'),
        err(answer - x.free - x.drums, 'Left out the free material and deducted the containers twice.', 'Add the free material, and deduct the containers once.'),
      ],
    };
  },
  check: (q) => v(q, MC.material) + v(q, MC.pay) + v(q, MC.free) + v(q, MC.open) - v(q, MC.close) - v(q, MC.drums),
});

// ---------------------------------------------------------------- c8: overburden

const O = { ore: 'Ore to be raised in the whole life (tonnes)', rock: 'Overburden to be removed in the whole life (m³)', raised: 'Ore raised this year (tonnes)', removed: 'Overburden removed this year (m³)', cost: 'Cost of removal this year' } as const;

const mine = (rng: Parameters<Parameters<typeof figureTemplate>[0]['build']>[0]) => {
  const raised = rng.step(20_000, 80_000, 5000);
  const ore = raised * rng.pick([10, 12, 15, 20]);
  const std = rng.pick([2, 2.5, 3, 3.5, 4]);
  const now = std + rng.pick([-0.8, -0.6, -0.5, -0.4, 0.4, 0.5, 0.6, 0.8]);
  const removed = Math.round(raised * now);
  const per = rng.step(40, 120, 5);
  return { raised, ore, std, now, removed, per, rock: ore * std, cost: removed * per };
};
const mineTable = (m: ReturnType<typeof mine>) => table(['Particulars', 'Figure'], [[O.ore, count(m.ore)], [O.rock, count(m.rock)], [O.raised, count(m.raised)], [O.removed, count(m.removed)], [O.cost, rupees(m.cost)]]);

const charged = figureTemplate({
  id: 'C14.overburden-cost-of-the-year',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const m = mine(rng);
    const answer = m.raised * m.std * m.per;
    const oneYear = (m.cost * m.raised) / m.ore;
    return {
      text: `The table shows an open-cast mine in its working phase. How much overburden removal cost is charged to the ore raised this year under CAS 23?`,
      tables: [mineTable(m)],
      conventions: ['The rate for a cubic metre is the actual rate of this year.'],
      hints: ['How much rock belongs to a tonne of ore over the whole life of the mine?'],
      working: [
        { title: 'Standard stripping ratio', text: `${count(m.rock)} ÷ ${count(m.ore)} = ${m.std} m³ for a tonne` },
        { title: 'Rate for a cubic metre', text: `${rupees(m.cost)} ÷ ${count(m.removed)} = ${rupees(m.per)}` },
        { title: 'Charge', text: `${count(m.raised)} × ${m.std} × ${rupees(m.per)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)} is charged. The standard ratio is used whatever the actual ratio of the year may be, and the difference from the books goes to the reconciliation statement.`,
      answer,
      errors: [
        err(m.cost, 'Charged the cost of the rock really removed.', 'The charge follows the standard ratio and not the ratio of the year.', true),
        err(oneYear, 'Spread the cost of this year over the whole life of the mine.', 'In the working phase the year bears its cost at the standard ratio.'),
        err(m.cost + (answer - m.cost) / 2, 'Took the average of the actual and the standard charge.', 'The standard ratio alone is used.'),
        err(answer + (answer - m.cost), 'Applied the difference between the ratios twice.', 'The standard ratio already contains it.'),
        err(m.raised * m.per, 'Took one cubic metre for each tonne.', 'Multiply by the standard stripping ratio.'),
      ],
    };
  },
  check: (q) => v(q, O.raised) * (v(q, O.rock) / v(q, O.ore)) * (v(q, O.cost) / v(q, O.removed)),
});

const reconcile = figureTemplate({
  id: 'C14.overburden-difference-from-the-books',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const m = mine(rng);
    const answer = Math.abs(m.raised * m.std * m.per - m.cost);
    const flood = rng.step(40_000, 2_00_000, 10_000);
    return {
      text: `A mine in its working phase clears its rock at an even rate. A flood added a further ${rupees(flood)}, which is not in the table. The books charge the whole cost of removal in the table to this year. By how much does the cost statement under CAS 23 differ from this charge for overburden removal?`,
      tables: [mineTable(m)],
      conventions: ['The rate for a cubic metre is the actual rate of this year. The flood is an abnormal event.'],
      hints: ['Find the rock that belongs to the ore raised. Compare it with the rock removed.'],
      working: [
        { title: 'Rock that belongs to the ore raised', text: `${count(m.raised)} × ${count(m.rock)} ÷ ${count(m.ore)} = ${count(m.raised * m.std)} m³` },
        { title: 'Difference in quantity', text: `${count(m.raised * m.std)} and ${count(m.removed)}: ${count(Math.abs(m.raised * m.std - m.removed))} m³` },
        { title: 'In rupees', text: `${count(Math.abs(m.raised * m.std - m.removed))} × ${rupees(m.per)} = ${rupees(answer)}` },
      ],
      explanation: `The difference is ${rupees(answer)}. ${m.now > m.std ? 'More rock was removed than the ore raised calls for, so the statement charges less than the books.' : 'Less rock was removed than the ore raised calls for, so the statement charges more than the books.'} It is shown in the reconciliation statement. The cost of the flood is no part of removal cost.`,
      answer,
      errors: [
        err(answer + flood, 'Added the cost of the flood.', 'It is abnormal, and it is not in the charge of the books here.', true),
        err(Math.abs(answer - flood), 'Deducted the cost of the flood.', 'It is abnormal and takes no part in this comparison.'),
        err(answer * m.std, 'Multiplied by the stripping ratio once more.', 'The cubic metres already contain the ratio.'),
        err(Math.abs(m.raised * m.std * m.per - m.cost) / 2, 'Took half of the difference.', 'The whole difference goes to the reconciliation statement.'),
        err(Math.abs((m.cost / m.raised) * (m.raised * m.std) - m.cost), 'Used the cost of a tonne of ore as the rate for a cubic metre.', 'Divide the cost by the cubic metres removed.'),
      ],
    };
  },
  check: (q) => Math.abs((v(q, O.raised) * v(q, O.rock)) / v(q, O.ore) - v(q, O.removed)) * (v(q, O.cost) / v(q, O.removed)),
});

const C = { removed: 'Overburden removed in the year (m³)', open: 'Advance stripping at the start (m³)', close: 'Advance stripping at the end (m³)', ore: 'Ore raised in the year (tonnes)' } as const;

const current = figureTemplate({
  id: 'C14.current-stripping-ratio',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RATIO,
  build(rng) {
    const ore = rng.step(20_000, 80_000, 5000);
    const answer = rng.step(180, 420, 5) / 100;
    const [open, close] = [rng.step(5000, 40_000, 1000), rng.step(5000, 40_000, 1000)];
    if (Math.abs(open - close) < 0.15 * ore) return null;
    const net = ore * answer;
    const removed = Math.round(net - open + close);
    return {
      text: `From the records of a mine, what is the current stripping ratio of the year?`,
      tables: [table(['Particulars', 'Figure'], [[C.removed, count(removed)], [C.open, count(open)], [C.close, count(close)], [C.ore, count(ore)]])],
      conventions: ['No ore that could be raised lay exposed at the start or at the end.'],
      hints: ['Rock cleared last year may belong to the ore of this year. What about rock cleared for next year?'],
      working: [
        { title: 'Rock for the ore of this year', text: `${count(removed)} + ${count(open)} - ${count(close)} = ${count(net)} m³` },
        { title: 'Ratio', text: `${count(net)} ÷ ${count(ore)} = ${toDecimals(answer, 2)} m³ for a tonne` },
      ],
      explanation: `The current ratio is ${toDecimals(answer, 2)} cubic metres for a tonne. Advance stripping at the start is added, because it uncovered the ore of this year. Advance stripping at the end belongs to later ore.`,
      answer,
      errors: [
        err(removed / ore, 'Used the rock removed without any adjustment.', 'Advance stripping at the start and at the end has to be adjusted.', true),
        err((removed - open + close) / ore, 'Adjusted in the wrong direction.', 'Add the opening quantity and deduct the closing one.'),
        err((removed + open) / ore, 'Did not deduct the closing advance stripping.', 'It uncovered ore of later years.'),
        err((removed - close) / ore, 'Did not add the opening advance stripping.', 'It uncovered ore that was raised this year.'),
      ],
    };
  },
  check: (q) => (v(q, C.removed) + v(q, C.open) - v(q, C.close)) / v(q, C.ore),
});

export const figureTemplates: Template[] = [centre, users, effluent, selling, costingProfit, byOutput, inCost, patent, charges, share, development, knowhow, jointNrv, qualityShare, manufacturing, charged, reconcile, current].map((t) => twoMarks(t));
