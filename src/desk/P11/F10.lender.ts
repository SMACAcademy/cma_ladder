/** F10.d3: two borrowers before a lender: how much each may borrow under a limit on debt and a limit on interest cover. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { PAIRS, agrees, clean, figure, given, grab, inr, rupeeCheck, statement, step, unitsFor } from './F10.kit';

function build(rng: Rng): DeskSheet | null {
  const [a, b] = rng.pick(PAIRS);
  const u = 100_000;
  const [limit, cover] = [rng.pick([1.5, 2]), rng.pick([3, 4])];
  const [rate, tax] = [rng.pick([10, 12]), 25];
  const one = (tight: 'debt' | 'cover') => {
    const [capital, reserves, goodwill] = [u * rng.int(10, 24), u * rng.int(6, 18), u * rng.int(1, 4)];
    const funds = capital + reserves - goodwill;
    const debt = 2 * u * rng.int(2, Math.max(2, Math.floor((limit * funds) / u / 2) - 1));
    const byDebt = limit * funds - debt;
    const byCover = tight === 'debt' ? byDebt + u * rng.int(4, 14) : byDebt - u * rng.int(3, 9);
    const profit = (cover * rate * (debt + byCover)) / 100;
    const interest = (debt * rate) / 100;
    return { capital, reserves, goodwill, funds, debt, byDebt, byCover, interest, profit, after: ((profit - interest) * (100 - tax)) / 100, most: Math.min(byDebt, byCover) };
  };
  const firstTight = rng.bool();
  const [p, q] = [one(firstTight ? 'debt' : 'cover'), one(firstTight ? 'cover' : 'debt')];
  if (![p, q].every((x) => clean(x.byDebt, x.byCover, x.after, x.debt) && x.byCover >= 2 * u) || Math.abs(p.most - q.most) < 3 * u) return null;
  const want = Math.min(p.most, q.most) + u * rng.int(1, Math.floor(Math.abs(p.most - q.most) / u) - 1);
  const [yes, no, winner, loser] = p.most >= want ? [p, q, a, b] : [q, p, b, a];
  const reason = no.byDebt < no.byCover ? `its debt would pass ${limit} times its own funds` : `its profit would no longer cover the interest ${cover} times`;

  return {
    prompt: {
      text: `${a} and ${b} each ask a lender for a new loan of ${inr(want)} for five years at ${rate}%. The lender has two rules:\n- Long-term debt, with the new loan, may not exceed ${limit} times the shareholders’ funds.\n- Profit before interest and tax must cover all the interest at least ${cover} times.\n\n(a) Find the largest new loan that each company may have under each rule.\n(b) Which company gets the loan of ${inr(want)}?\n(c) Name two things that the lender should look at besides these ratios.`,
      tables: [given('Figures at 31 March 2027', [a, b], [
        ['Share capital (₹)', p.capital, q.capital], ['Reserves (₹)', p.reserves, q.reserves], [`${rate}% Long-term debt (₹)`, p.debt, q.debt], ['Goodwill, among the assets (₹)', p.goodwill, q.goodwill], ['Profit after interest and tax (₹)', p.after, q.after],
      ])],
    },
    conventions: [`Shareholders’ funds are taken without goodwill. The tax rate is ${tax}%.`, 'The present debt stood all year. Profit before interest and tax is taken to stay as it is.'],
    checkpoints: [
      rupeeCheck('fundsA', `Shareholders’ funds of ${a}`, p.funds, 'Take off the goodwill.'),
      rupeeCheck('debtA', `Largest new loan of ${a} under the first rule`, p.byDebt, 'The debt that it already has uses up part of the limit.', (o) => limit * (o.fundsA ?? 0) - p.debt),
      rupeeCheck('profitA', `Profit of ${a} before interest and tax`, p.profit, 'Add back the tax first, then the interest.'),
      rupeeCheck('coverA', `Largest new loan of ${a} under the second rule`, p.byCover, 'Divide the profit by the cover, and turn the interest into a loan.', (o) => ((o.profitA ?? 0) / cover) * (100 / rate) - p.debt),
      rupeeCheck('debtB', `Largest new loan of ${b} under the first rule`, q.byDebt, 'Same steps as for the first company.'),
      rupeeCheck('coverB', `Largest new loan of ${b} under the second rule`, q.byCover, 'Same steps as for the first company.'),
    ],
    answer: [
      { text: '**(a) First rule: debt against shareholders’ funds**', tables: [statement('Room under the first rule', [`${a} (₹)`, `${b} (₹)`], [
        ['Share capital', p.capital, q.capital], ['Reserves', p.reserves, q.reserves], ['Less: Goodwill', p.goodwill, q.goodwill], ['**Shareholders’ funds**', p.funds, q.funds],
        [`Most debt allowed, ${limit} times`, limit * p.funds, limit * q.funds], ['Less: Present debt', p.debt, q.debt], ['**Largest new loan**', p.byDebt, q.byDebt],
      ])] },
      { text: '**Second rule: interest cover**', tables: [statement('Room under the second rule', [`${a} (₹)`, `${b} (₹)`], [
        ['Profit after interest and tax', p.after, q.after], [`Profit before tax, ÷ ${100 - tax}%`, p.profit - p.interest, q.profit - q.interest], [`Interest, ${rate}% of present debt`, p.interest, q.interest],
        ['**Profit before interest and tax**', p.profit, q.profit], [`Most interest allowed, ÷ ${cover}`, p.profit / cover, q.profit / cover], [`Most debt allowed, ÷ ${rate}%`, p.debt + p.byCover, q.debt + q.byCover], ['Less: Present debt', p.debt, q.debt], ['**Largest new loan**', p.byCover, q.byCover],
      ])] },
      { text: `**(b) Decision**\nEach company must pass both rules, so the smaller figure counts: ${inr(p.most)} for ${a} and ${inr(q.most)} for ${b}.\n**${winner}** gets the loan, as it may borrow up to ${inr(yes.most)}. ${loser} may borrow only ${inr(no.most)}. With ${inr(want)} more, ${reason}.` },
      { text: '**(c) Beyond the ratios** (any two)\n- The cash that each company earns. Profit is not cash, and the loan has to be repaid as well as the interest.\n- The figures of more than one year. A single good year proves little.\n- The assets that can be offered as security, and what they would fetch.\n- What the loan is for, and what the project is expected to earn.' },
    ],
    guide: [
      step(1, `Shareholders’ funds of ${inr(p.funds)} and ${inr(q.funds)}, without goodwill`),
      step(1, `Room under the first rule: ${inr(p.byDebt)} and ${inr(q.byDebt)}`),
      step(1, `Tax and interest added back: ${inr(p.profit)} and ${inr(q.profit)}`),
      step(1, 'Interest allowed turned into a sum of debt'),
      step(1, `Room under the second rule: ${inr(p.byCover)} and ${inr(q.byCover)}`),
      step(1, `The smaller figure taken for each, and ${winner} chosen`),
      step(1, 'Two sensible points beyond the ratios, half a mark each'),
    ],
    watch: [
      'Add back the tax before the interest. Interest is paid out of profit before tax.',
      'Both rules must be met, so never add the two results or take the larger one.',
      'The present debt already uses part of each limit. Take it off both times.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [limit, cover, rate] = [grab(s, /exceed ([\d.]+) times/), grab(s, /at least (\d) times/), grab(s, /years at (\d+)%/)];
  const one = (c: number) => {
    const f = (l: string) => figure(s, l, c);
    const debt = f(`${rate}% Long-term debt (₹)`);
    const funds = f('Share capital (₹)') + f('Reserves (₹)') - f('Goodwill, among the assets (₹)');
    const profit = f('Profit after interest and tax (₹)') / 0.75 + (debt * rate) / 100;
    return { funds, byDebt: limit * funds - debt, profit, byCover: (profit * 100) / (cover * rate) - debt };
  };
  const [p, q] = [one(1), one(2)];
  return agrees(s, { fundsA: p.funds, debtA: p.byDebt, profitA: p.profit, coverA: p.byCover, debtB: q.byDebt, coverB: q.byCover });
}

export const lenderUnit = unitsFor('F10')(3, 'Two borrowers and two rules', 'The largest loan each company may have under a debt limit and an interest cover, and the lender’s choice', { build, verify });
