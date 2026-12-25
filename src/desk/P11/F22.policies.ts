/** F22.d2: three levels of current assets, their return and risk. F22.d3: three ways to finance a seasonal need. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, figure, grab, inr, noted, pickCompany, rupeeCheck, statement, step, unitsFor } from './F23.kit';

const unitOf = unitsFor('F22');
const L = 1_00_000;
const lakhs = (x: number) => inr(x * L);
const two = (x: number) => toDecimals(x, 2);
type Three = readonly [number, number, number];
const PLANS = ['Aggressive', 'Moderate', 'Conservative'] as const;

// ---------------------------------------------------------------- d2: how much to keep

function buildLevels(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const fixed = rng.step(40, 80, 10);
  const top = rng.step(150, 240, 10);
  const sales: Three = [top - rng.pick([10, 20]), top, top];
  const margin = rng.pick([12, 14, 15]);
  const base = rng.step(20, 36, 4);
  const ca: Three = [base, base + rng.pick([12, 16]), base + rng.pick([32, 36, 40])];
  const cl = rng.step(12, 20, 2);
  const [rate, tax] = [rng.pick([10, 12]), rng.pick([25, 30])];
  const calc = (i: 0 | 1 | 2) => {
    const total = fixed + ca[i];
    const own = total / 2;
    const loan = own - cl;
    const ebit = (sales[i] * margin) / 100;
    const interest = (loan * rate) / 100;
    const pat = Math.round((ebit - interest) * (100 - tax) * 1000) / L;
    return { total, own, loan, ebit, interest, pat, roe: (pat / own) * 100, ratio: ca[i] / cl, net: ca[i] - cl };
  };
  const p = [calc(0), calc(1), calc(2)] as const;
  if (p.some((x) => x.loan < 8 || !clean(x.pat * L, x.interest * L, x.own * L))) return null;
  if (p[0].roe < p[1].roe + 0.5 || p[1].roe < p[2].roe + 0.5 || p[0].ratio < 1.1) return null;
  const cols = (k: 'total' | 'own' | 'loan' | 'ebit' | 'interest' | 'pat' | 'net') => p.map((x) => x[k] * L);
  const text = (v: readonly string[]) => v.map(String);

  return {
    prompt: {
      text: `${firm} is choosing a policy on current assets. Fixed assets are ${lakhs(fixed)} and current liabilities, which carry no interest, are ${lakhs(cl)} under every policy. With the aggressive policy some orders will be lost for want of stock.\n\nOperating profit is ${margin}% of sales. Half of total assets is financed by equity. The rest, after current liabilities, comes from loans at ${rate}%. The tax rate is ${tax}%.\n\n(a) Work out the return on equity under each policy.\n(b) Work out the net working capital and the current ratio under each policy.\n(c) Comment on return and risk.`,
      tables: [{ head: ['Policy', 'Sales', 'Current assets'], rows: PLANS.map((n, i) => [n, lakhs(sales[i as 0]), lakhs(ca[i as 0])]) }],
    },
    conventions: ['Return on equity is profit after tax as a percentage of equity. Give it to two decimal places.'],
    checkpoints: [
      rupeeCheck('loanA', 'Loans under the aggressive policy', p[0].loan * L, 'Half of total assets, less current liabilities.'),
      rupeeCheck('patA', 'Profit after tax, aggressive policy', p[0].pat * L, 'Operating profit less interest, and then tax.', (x) => (((p[0].ebit * L - ((x.loanA ?? 0) * rate) / 100) * (100 - tax)) / 100)),
      rupeeCheck('ownC', 'Equity under the conservative policy', p[2].own * L, 'Fixed and current assets together, and half of that.'),
      rupeeCheck('patC', 'Profit after tax, conservative policy', p[2].pat * L, 'More assets mean a larger loan and more interest.', (x) => ((p[2].ebit * L - (((x.ownC ?? 0) - cl * L) * rate) / 100) * (100 - tax)) / 100),
      rupeeCheck('netA', 'Net working capital, aggressive policy', p[0].net * L, 'Current assets less current liabilities.'),
    ],
    answer: [
      {
        text: '**(a) and (b) The three policies**',
        tables: [
          statement('Return and liquidity under three policies (₹)', PLANS, [
            ['Fixed assets', ...p.map(() => fixed * L)], ['Current assets', ...ca.map((x) => x * L)], ['**Total assets**', ...cols('total')], ['Equity, half of the total', ...cols('own')], ['Current liabilities', ...p.map(() => cl * L)], ['Loans', ...cols('loan')],
            ['Sales', ...sales.map((x) => x * L)], [`Operating profit, ${margin}%`, ...cols('ebit')], [`Less: Interest at ${rate}%`, ...cols('interest')], ['**Profit before tax**', ...p.map((x) => (x.ebit - x.interest) * L)], [`Less: Tax at ${tax}%`, ...p.map((x) => (x.ebit - x.interest - x.pat) * L)], ['**Profit after tax**', ...cols('pat')],
            ['**Return on equity**', ...text(p.map((x) => `${two(x.roe)}%`))], ['Net working capital', ...cols('net')], ['Current ratio', ...text(p.map((x) => `${two(x.ratio)}:1`))],
          ]),
        ],
      },
      { text: `**(c) Comment**\nThe aggressive policy gives the owners ${two(p[0].roe)}%, against ${two(p[2].roe)}% under the conservative one, although it loses some sales. It needs fewer assets, and so less equity and less interest.\nIts risk is higher. The current ratio is the lowest of the three, at ${two(p[0].ratio)}:1, so the company has less to fall back on if customers pay late. The conservative policy, at ${two(p[2].ratio)}:1, is safer and earns less. The moderate policy lies in between. The choice depends on how steady sales and supplies are, and on how much risk the owners accept.` },
    ],
    guide: [
      step(1, 'Total assets, and equity as half of them, under each policy'),
      step(1, 'Loans as the balance after current liabilities, and the interest on them'),
      step(1, `Profit after tax: ${inr(p[0].pat * L)}, ${inr(p[1].pat * L)} and ${inr(p[2].pat * L)}`),
      step(1, `Return on equity: ${two(p[0].roe)}%, ${two(p[1].roe)}% and ${two(p[2].roe)}%`),
      step(1, 'Net working capital under each policy'),
      step(1, `Current ratios: ${two(p[0].ratio)}, ${two(p[1].ratio)} and ${two(p[2].ratio)}`),
      step(1, 'A comment that sets the higher return of the aggressive policy against its higher risk'),
    ],
    watch: ['Current liabilities pay for a part of the assets. Do not charge interest on them.', 'Sales are not the same under all three policies.', 'A comment needs both sides: return and risk.'],
  };
}

function verifyLevels(s: DeskSheet): boolean {
  const [fixed, cl] = [...s.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number(m[1]!.replace(/,/g, ''))) as [number, number];
  const [m, i, t] = [grab(s, /profit is (\d+)%/), grab(s, /loans at (\d+)%/), grab(s, /tax rate is (\d+)%/)].map((x) => x / 100) as [number, number, number];
  const of = (l: string) => {
    const own = (fixed + figure(s, l, 2)) / 2;
    const pat = (figure(s, l) * m - (own - cl) * i) * (1 - t);
    return { own, loan: own - cl, pat };
  };
  const [a, c] = [of('Aggressive'), of('Conservative')];
  return agrees(s, { loanA: a.loan, patA: a.pat, ownC: c.own, patC: c.pat, netA: figure(s, 'Aggressive', 2) - cl });
}

// ---------------------------------------------------------------- d3: how to finance it

const QUARTERS = ['April to June', 'July to September', 'October to December', 'January to March'] as const;

function buildFinance(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const fixed = rng.step(40, 90, 10);
  const base = rng.step(20, 40, 4);
  const ups = rng.shuffle([0, rng.step(4, 8, 4), rng.step(12, 16, 4), rng.step(20, 32, 4)]);
  const need = ups.map((u) => base + u);
  const peak = Math.max(...need);
  const [long, short, idle] = [rng.pick([12, 13, 14]), rng.pick([8, 9, 10]), rng.pick([4, 5, 6])];
  const cut = rng.pick([25, 50]);
  const thin = (base * (100 - cut)) / 100;
  const over = (from: number) => need.reduce((s, x) => s + x - from, 0);
  const yearly = (sum: number, pct: number) => (sum * L * pct) / 400;
  const matched = { long: ((fixed + base) * L * long) / 100, short: yearly(over(base), short) };
  const cautious = { long: ((fixed + peak) * L * long) / 100, income: yearly(4 * peak - need.reduce((a, b) => a + b, 0), idle) };
  const bold = { long: ((fixed + thin) * L * long) / 100, short: yearly(over(thin), short) };
  const [m, c, b] = [matched.long + matched.short, cautious.long - cautious.income, bold.long + bold.short];
  if (!clean(m, c, b, thin * L, matched.short, bold.short, cautious.income) || !(b < m && m < c)) return null;

  return {
    prompt: {
      text: `${firm} has fixed assets of ${lakhs(fixed)}. The current assets that it must finance itself, after suppliers’ credit, are given below. It can raise long-term funds at ${long}% a year and short-term loans at ${short}% a year. Funds not in use can be invested at ${idle}% a year.\n\n(a) Split the need into a permanent and a temporary part for each quarter.\n(b) Find the yearly cost of finance under (i) a matching plan, (ii) a conservative plan with the whole peak need raised from long-term sources, and (iii) an aggressive plan with ${cut}% of the permanent current assets on short-term loans.\n(c) Which plan is cheapest, and what is its risk?`,
      tables: [{ head: ['Quarter', 'Current assets to be financed'], rows: QUARTERS.map((q, i) => [q, lakhs(need[i] as number)]) }],
    },
    conventions: ['A short-term loan is taken for each quarter as needed, and interest is paid for that quarter only.', 'Long-term funds stay the same through the year. Under plan (ii), surplus funds are invested quarter by quarter.'],
    checkpoints: [
      rupeeCheck('base', 'Permanent current assets', base * L, 'The need of the quietest quarter.'),
      rupeeCheck('matched', 'Yearly cost of the matching plan', m, 'Long-term funds for fixed and permanent current assets, short-term loans quarter by quarter.', (x) => ((fixed * L + (x.base ?? 0)) * long) / 100 + ((need.reduce((a, d) => a + d * L, 0) - 4 * (x.base ?? 0)) * short) / 400),
      rupeeCheck('cautious', 'Yearly cost of the conservative plan, net of income', c, 'Interest on the peak for the whole year, less what surplus funds earn.'),
      rupeeCheck('bold', 'Yearly cost of the aggressive plan', b, 'Fewer long-term funds, and larger short-term loans in every quarter.', (x) => ((fixed * L + ((x.base ?? 0) * (100 - cut)) / 100) * long) / 100 + ((need.reduce((a, d) => a + d * L, 0) - (4 * (x.base ?? 0) * (100 - cut)) / 100) * short) / 400),
      rupeeCheck('extra', 'Extra yearly cost of the conservative plan over the matching plan', c - m, 'The price paid for safety.', (x) => (x.cautious ?? 0) - (x.matched ?? 0)),
    ],
    answer: [
      {
        text: '**(a) Permanent and temporary need**',
        tables: [
          statement('Need of each quarter (₹)', ['Total', 'Permanent', 'Temporary', 'Surplus under plan (ii)'], [
            ...QUARTERS.map((q, i) => [q, (need[i] as number) * L, base * L, (ups[i] as number) * L, (peak - (need[i] as number)) * L] as const),
            ['**Sum of the quarters**', need.reduce((x, y) => x + y, 0) * L, 4 * base * L, over(base) * L, (4 * peak - need.reduce((x, y) => x + y, 0)) * L],
          ]),
        ],
      },
      {
        text: `**(b) Yearly cost of the three plans**\nInterest for a quarter is one fourth of the yearly rate, so the sum of the quarters is multiplied by the rate and divided by 4. Under plan (iii), long-term funds carry ${inr(thin * L)} of current assets, and the loans of the four quarters add up to ${inr(over(thin) * L)}.`,
        tables: [
          statement('Cost of finance in a year (₹)', ['(i) Matching', '(ii) Conservative', '(iii) Aggressive'], [
            ['Long-term funds', (fixed + base) * L, (fixed + peak) * L, (fixed + thin) * L], [`Interest on them at ${long}%`, matched.long, cautious.long, bold.long], [`Add: Short-term interest at ${short}%`, matched.short, '', bold.short], [`Less: Income from surplus at ${idle}%`, '', cautious.income, ''], ['**Yearly cost**', m, c, b],
          ]),
        ],
      },
      { text: `**(c) Choice**\nThe aggressive plan is cheapest: it costs ${inr(m - b)} less than the matching plan, and ${inr(c - b)} less than the conservative one. Its risk is that loans for a permanent need have to be renewed quarter after quarter. The bank may refuse, or short-term rates may rise. The conservative plan costs ${inr(c - m)} more than the matching plan. That is the price of not depending on renewal.` },
    ],
    guide: [
      step(1, `Permanent need of ${inr(base * L)} and the temporary need of each quarter`),
      step(1, `Matching plan: long-term interest of ${inr(matched.long)}`),
      step(1, `Matching plan: short-term interest of ${inr(matched.short)}, quarter by quarter`),
      step(1, `Conservative plan: long-term interest on the peak, ${inr(cautious.long)}`),
      step(1, `Conservative plan: income of ${inr(cautious.income)} from surplus funds taken off`),
      step(1, `Aggressive plan: yearly cost of ${inr(b)}`),
      step(1, 'The cheapest plan named, with the risk of renewal and of a rise in rates'),
    ],
    watch: ['Short-term rates are for a year. A loan for one quarter costs a fourth of the rate.', 'Surplus funds under the conservative plan earn something. Take it off the cost.', 'The cheapest plan is not the safest, so part (c) needs the risk as well.'],
  };
}

function verifyFinance(s: DeskSheet): boolean {
  const need = QUARTERS.map((q) => figure(s, q));
  const fixed = grab(s, /fixed assets of ₹ ([\d,]+)/);
  const [l, k, e, cut] = [grab(s, /long-term funds at (\d+)%/), grab(s, /short-term loans at (\d+)%/), grab(s, /invested at (\d+)%/), grab(s, /plan with (\d+)%/)].map((x) => x / 100) as [number, number, number, number];
  const cost = (funds: number) => need.reduce((c, x) => c + (fixed + x > funds ? ((fixed + x - funds) * k) / 4 : (-(funds - fixed - x) * e) / 4), funds * l);
  const low = Math.min(...need);
  const [m, c, b] = [cost(fixed + low), cost(fixed + Math.max(...need)), cost(fixed + low * (1 - cut))];
  return Number.isNaN(noted(s, /(\d+)%/)) && agrees(s, { base: low, matched: m, cautious: c, bold: b, extra: c - m });
}

export const levels = unitOf(2, 'Three policies on current assets: return and risk', 'Return on equity, net working capital and current ratio side by side', { build: buildLevels, verify: verifyLevels });
export const finance = unitOf(3, 'Three ways to finance a seasonal need', 'Matching, conservative and aggressive plans, quarter by quarter, and what each costs', { build: buildFinance, verify: verifyFinance });
