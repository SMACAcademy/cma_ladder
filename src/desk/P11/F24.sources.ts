/** F24.d2: an own credit department against a factor, with and without recourse. F24.d3: suppliers' discounts and a bank loan. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, grab, inr, pickCompany, rupeeCheck, statement, step, unitsFor } from './F23.kit';

const unitOf = unitsFor('F24');
const L = 1_00_000;

// ---------------------------------------------------------------- d2: factoring

function buildFactor(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const sales = rng.step(60, 180, 12) * L;
  const days = rng.pick([45, 60, 75, 90]);
  const bad = rng.pick([1, 1.25, 1.5, 2]);
  const office = rng.step(80_000, 2_40_000, 20_000);
  const [bank, fac] = [rng.pick([12, 13, 14]), rng.pick([14, 15, 16])];
  if (fac <= bank) return null;
  const share = rng.pick([75, 80]);
  const cw = rng.pick([1, 1.25, 1.5]);
  const cn = cw + rng.pick([0.75, 1, 1.25]);
  const debtors = (sales * days) / 360;
  const loan = (debtors * share) / 100;
  const rest = debtors - loan;
  const pct = (x: number, p: number) => (x * p) / 100;
  const own = { fee: 0, i: 0, funds: pct(debtors, bank), bad: pct(sales, bad), office };
  const money = pct(loan, fac);
  const mine = pct(rest, bank);
  const without = { fee: pct(sales, cn), i: money, funds: mine, bad: 0, office: 0 };
  const withR = { fee: pct(sales, cw), i: money, funds: mine, bad: pct(sales, bad), office: 0 };
  const plans = [own, without, withR];
  const total = plans.map((p) => p.fee + p.i + p.funds + p.bad + p.office) as [number, number, number];
  const names = ['Own department', 'Without recourse', 'With recourse'];
  if (!clean(debtors, loan, own.funds, money, mine, own.bad, without.fee, withR.fee, ...total)) return null;
  const sorted = [...total].sort((a, b) => a - b) as [number, number, number];
  if (sorted[1] - sorted[0] < 8000) return null;
  const best = total.indexOf(sorted[0]);
  const tale = ['The factor’s charges are more than the office cost, the bad debts and the interest that the company would save.', 'The higher commission is less than the bad debts and office cost that the company is rid of.', 'The lower commission saves more than the bad debts that stay with the company.'][best]!;
  const row = (k: keyof typeof own) => plans.map((p) => p[k] || null);

  return {
    prompt: {
      text: `${firm} sells ${inr(sales)} a year on credit, and customers pay after ${days} days on average. Bad debts are ${bad}% of sales, and its credit department costs ${inr(office)} a year. It finances all its debtors by a bank overdraft at ${bank}% a year.\n\nA factor offers to take over the accounts and the collection. It will advance ${share}% of the average debtors at ${fac}% a year. Its commission on sales is ${cn}% without recourse and ${cw}% with recourse. The credit department could then be closed. The rest of the debtors would still be financed by the overdraft.\n\n(a) Work out the yearly cost of the present system and of each contract with the factor.\n(b) Which would you choose? Name one point beyond the figures that the company should weigh.`,
    },
    conventions: ['Take a year of 360 days. The collection period does not change, and debtors are taken at the selling price.', 'Without recourse, the factor bears all bad debts. With recourse, the company bears them.'],
    checkpoints: [
      rupeeCheck('debtors', 'Average debtors', debtors, 'Sales for the days of the collection period.'),
      rupeeCheck('money', 'Yearly interest to the factor on the advance', money, `Only ${share}% of the debtors are advanced.`, (x) => ((x.debtors ?? 0) * share * fac) / 10_000),
      rupeeCheck('own', 'Yearly cost of the present system', total[0], 'Interest on the overdraft, bad debts and the department.', (x) => pct(x.debtors ?? 0, bank) + own.bad + office),
      rupeeCheck('without', 'Yearly cost without recourse', total[1], 'Commission, interest to the factor, and interest on the rest.', (x) => without.fee + (x.money ?? 0) + ((x.debtors ?? 0) * (100 - share) * bank) / 10_000),
      rupeeCheck('with', 'Yearly cost with recourse', total[2], 'A lower commission, but the bad debts stay.', (x) => (x.without ?? 0) - without.fee + withR.fee + withR.bad),
    ],
    answer: [
      { text: `**(a) Working notes**\n1. Average debtors: ${inr(sales)} × ${days} ÷ 360 = ${inr(debtors)}.\n2. Advance: ${share}% of ${inr(debtors)} = ${inr(loan)}. The rest, ${inr(rest)}, stays on the overdraft.\n3. Interest to the factor: ${inr(loan)} × ${fac}% = ${inr(money)}.\n4. Overdraft interest: ${inr(own.funds)} on all the debtors at present, and ${inr(mine)} on the rest under a contract.` },
      {
        text: '',
        tables: [
          statement('Yearly cost of three ways to carry debtors (₹)', names, [
            ['Commission', ...row('fee')], ['Interest to the factor', ...row('i')], ['Interest on the overdraft', ...row('funds')], ['Bad debts', ...row('bad')], ['Credit department', ...row('office')], ['**Yearly cost**', ...total],
          ]),
        ],
      },
      { text: `**(b) Choice**\nThe cheapest is **${['the present system', 'the contract without recourse', 'the contract with recourse'][best]}**, at ${inr(sorted[0])} a year. The next costs ${inr(sorted[1] - sorted[0])} more. ${tale}\nBeyond the figures, the company should ask how customers will take it when a factor, and not the company, asks them to pay. Other sound points are the skill and patience of the factor, the use of the time that managers save, and how hard it would be to build up a department again.` },
    ],
    guide: [
      step(1, `Average debtors of ${inr(debtors)}`),
      step(1, `Advance of ${inr(loan)}, and interest to the factor of ${inr(money)}`),
      step(1, `Interest on the overdraft, on all debtors at present and on ${inr(rest)} under a contract`),
      step(1, `Present system: ${inr(total[0])}, with bad debts and the department`),
      step(1, `Without recourse: ${inr(total[1])}, with no bad debts`),
      step(1, `With recourse: ${inr(total[2])}, with bad debts of ${inr(withR.bad)}`),
      step(1, 'A choice that follows from the figures, and one sound point beyond them'),
    ],
    watch: ['The factor advances only a part. The rest of the debtors still has to be financed.', 'With recourse, bad debts come back to the company.', 'Commission is charged on the sales of the year, and interest on the money advanced.'],
  };
}

function verifyFactor(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [sales, office] = [g(/sells ₹ ([\d,]+)/), g(/costs ₹ ([\d,]+)/)];
  const p = (re: RegExp) => g(re) / 100;
  const [bank, fac, share, cn, cw, bad] = [p(/overdraft at (\d+)%/), p(/debtors at (\d+)%/), p(/advance (\d+)%/), p(/sales is ([\d.]+)% without/), p(/and ([\d.]+)% with recourse/), p(/debts are ([\d.]+)%/)];
  const debtors = (sales / 360) * g(/after (\d+) days/);
  const blend = debtors * (share * fac + (1 - share) * bank);
  return agrees(s, { debtors, money: debtors * share * fac, own: debtors * bank + sales * bad + office, without: sales * cn + blend, with: sales * (cw + bad) + blend });
}

// ---------------------------------------------------------------- d3: suppliers' credit

function buildSuppliers(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const buy = rng.pick([72, 90, 108, 144, 180]) * L;
  const d = rng.pick([1, 1.5, 2]);
  const by = 10;
  const net = rng.pick([40, 45, 60]);
  const bank = rng.pick([12, 14, 15, 16]);
  const day = buy / 360;
  const paid = (buy * (100 - d)) / 100;
  const late = day * net;
  const early = (paid / 360) * by;
  const more = late - early;
  const saved = buy - paid;
  const interest = (more * bank) / 100;
  const gain = saved - interest;
  if (!clean(late, early, saved, interest) || Math.abs(gain) < 10_000) return null;
  const rate = (d / (100 - d)) * (360 / (net - by)) * 100;
  const take = gain > 0;
  if (rate > bank !== take) return null;
  const loss = Math.abs(gain);

  return {
    prompt: {
      text: `${firm} buys material worth ${inr(buy)} a year at list prices, evenly through the year. Its suppliers offer ${d}% off for payment within ${by} days, and ask for the full price in ${net} days. The company has always paid on day ${net}. Its bank will now lend whatever is needed to pay on day ${by}, at ${bank}% a year.\n\n(a) What yearly rate of simple interest does the company pay by not taking the discount?\n(b) How much is owed to suppliers on average under each way of paying, and how large a bank loan is needed?\n(c) What would the company gain or lose in a year by taking the discount?\n(d) The purchase manager suggests a third way: pay in full, but a month after the due date. Comment.`,
    },
    conventions: ['Take a year of 360 days. If the discount is taken, creditors are recorded at the price less the discount.', 'The loan is the fall in the average sum owed to suppliers, and stays at that level all year.'],
    checkpoints: [
      rupeeCheck('late', `Average creditors, paying on day ${net}`, late, `Purchases of ${net} days at the full price.`),
      rupeeCheck('early', `Average creditors, paying on day ${by}`, early, `Purchases of ${by} days at the lower price.`),
      rupeeCheck('loan', 'Bank loan needed', more, 'The money that suppliers no longer provide.', (x) => (x.late ?? 0) - (x.early ?? 0)),
      rupeeCheck('interest', 'Yearly interest to the bank', interest, 'The loan is out all year.', (x) => ((x.loan ?? 0) * bank) / 100),
      rupeeCheck('result', 'Yearly gain or loss from taking the discount: the amount, without a sign', loss, 'The discounts of the year against the interest.', (x) => (take ? 1 : -1) * (saved - (x.interest ?? 0))),
    ],
    answer: [
      { text: `**(a) Yearly rate**\n${d} ÷ ${100 - d} × 360 ÷ (${net} − ${by}) = **${toDecimals(rate, 1)}%**, against ${bank}% at the bank.` },
      { text: `**(b) Creditors and the loan**\nPaying on day ${net}: ${inr(buy)} × ${net} ÷ 360 = ${inr(late)}.\nPaying on day ${by}: ${inr(paid)} × ${by} ÷ 360 = ${inr(early)}.\nLoan needed: ${inr(late)} − ${inr(early)} = ${inr(more)}.` },
      { text: '**(c) Result for a year**', tables: [statement('Taking the discount with money from the bank', ['₹'], [[`Discount: ${inr(buy)} × ${d}%`, saved], [`Less: Interest on ${inr(more)} at ${bank}%`, interest], [take ? '**Gain**' : '**Loss**', loss]])] },
      { text: `${take ? `The company should take the discount. The supplier’s credit costs ${toDecimals(rate, 1)}%, and the bank’s money is cheaper.` : `The company should go on paying on day ${net}. The supplier’s credit costs ${toDecimals(rate, 1)}%, and the bank’s money is dearer.`}` },
      { text: `**(d) Paying a month late**\nOn paper the rate falls to ${toDecimals((d / (100 - d)) * (360 / (net + 30 - by)) * 100, 1)}%. But this breaks the terms. Suppliers may charge interest, raise prices, ask for cash or serve others first, and the company’s name for prompt payment suffers. There may also be legal interest to pay if a supplier is a small enterprise. The rate leaves out all of these, so the suggestion should be refused.` },
    ],
    guide: [
      step(1, `Yearly rate of ${toDecimals(rate, 1)}%, on the price less the discount and on the extra days`),
      step(1, `Average creditors of ${inr(late)} when paying on day ${net}`),
      step(1, `Average creditors of ${inr(early)} at the lower price, and a loan of ${inr(more)}`),
      step(1, `Discounts of the year, ${inr(saved)}`),
      step(1, `Interest of ${inr(interest)}, and a ${take ? 'gain' : 'loss'} of ${inr(loss)}`),
      step(1, 'A decision that agrees with the two rates'),
      step(1, 'Late payment refused, with the harm to supplies, prices and goodwill'),
    ],
    watch: [`The extra days run from day ${by} to day ${net}. The first ${by} days are free in any case.`, 'If the discount is taken, less is owed at any time for two reasons: fewer days, and a lower price.', 'The answers to (a) and (c) should point the same way here. They could differ only if the two rates were almost equal.'],
  };
}

function verifySuppliers(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [buy, d, by, net, bank] = [g(/worth ₹ ([\d,]+)/), g(/offer ([\d.]+)%/) / 100, g(/within (\d+) days/), g(/price in (\d+) days/), g(/at (\d+)% a year\.\n/) / 100];
  const [late, early] = [(buy * net) / 360, (buy * (1 - d) * by) / 360];
  const gain = buy * d - (late - early) * bank;
  return s.answer.some((p) => p.tables?.[0]?.rows.at(-1)?.[0] === (gain > 0 ? '**Gain**' : '**Loss**')) && agrees(s, { late, early, loan: late - early, interest: (late - early) * bank, result: Math.abs(gain) });
}

export const factoring = unitOf(2, 'Own credit department or a factor', 'Yearly cost of three ways to carry debtors, with and without recourse', { build: buildFactor, verify: verifyFactor });
export const suppliers = unitOf(3, 'Suppliers’ discount or suppliers’ credit', 'The yearly rate, the loan needed and the gain or loss from paying early', { build: buildSuppliers, verify: verifySuppliers });
