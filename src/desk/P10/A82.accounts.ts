/** A82.d3: a whole question: Revenue Account, Profit and Loss Account and Balance Sheet of a life insurer from a trial balance. */
import { pickLifeInsurer } from '@/generators/A/A81.shared';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { count, given } from './company.kit';
import { lakh, lines } from './A78.kit';
import { agrees, clean, figure, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A82');
const C = {
  fund: 'Life fund on 1 April 2025', cap: 'Share capital', res: 'General Reserve', prem: 'Premiums, after reinsurance', ann: 'Consideration for annuities granted', intP: 'Interest on the policyholders’ investments', intS: 'Interest on the shareholders’ investments', co: 'Claims outstanding on 1 April 2025', cred: 'Sundry creditors',
} as const;
const D = {
  claims: 'Claims paid by death and maturity', sur: 'Surrenders', annP: 'Annuities paid', inter: 'Interim bonus paid', com: 'Commission', exp: 'Expenses of management', invP: 'Investments of the policyholders’ funds', invS: 'Investments of the shareholders’ funds', loan: 'Loans on policies', fix: 'Fixed assets', agents: 'Balances due from agents', bank: 'Cash and bank',
} as const;
type CK = keyof typeof C;
type DK = keyof typeof D;
const CKS = Object.keys(C) as CK[];
const DKS = Object.keys(D) as DK[];

function build(rng: Rng): DeskSheet | null {
  const t = (a: number, b: number) => 10 * rng.int(a, b);
  const c: Record<CK, number> = { fund: t(400, 900), cap: t(50, 100), res: t(20, 60), prem: t(120, 260), ann: t(8, 30), intP: t(30, 70), intS: 4 * rng.int(12, 30), co: t(3, 12), cred: t(4, 16) };
  const d: Record<DK, number> = { claims: t(60, 120), sur: t(5, 15), annP: t(3, 12), inter: t(2, 8), com: t(6, 14), exp: t(10, 24), invP: 0, invS: c.cap + c.res - t(1, 6), loan: t(30, 80), fix: t(20, 50), agents: t(2, 9), bank: t(10, 40) };
  d.invP = CKS.reduce((s, k) => s + c[k], 0) - DKS.reduce((s, k) => s + d[k], 0);
  const [po, red, cc, acc, ep] = [t(4, 16), t(2, 8), t(4, 16), t(2, 9), 5 * rng.int(2, 8)];
  const dep = d.fix / 10;
  const premium = c.prem + po + red;
  const income = premium + c.ann + c.intP + acc;
  const claims = d.claims + cc - c.co;
  const benefits = claims + d.sur + d.annP + red + d.inter;
  const expenses = d.exp + ep + dep;
  const added = income - benefits - d.com - expenses;
  const fund = c.fund + added;
  const tax = c.intS / 4;
  const reserves = c.res + c.intS - tax;
  const total = c.cap + reserves + fund;
  const ca = d.bank + po + acc + d.agents;
  const cl = c.cred + cc + ep + tax;
  const check = d.invS + d.invP + d.loan + d.fix - dep + ca - cl;
  if (!clean(added, tax, total) || check !== total || added < 100 || d.invP < 0.6 * c.fund || cc === c.co || premium - benefits < 20) return null;
  const name = pickLifeInsurer(rng);
  return {
    prompt: {
      text: `These balances stand in the books of ${name} on 31 March 2026. The figures are in ₹ lakh.\n\n1. Premiums outstanding ${lakh(po)}, interest accrued on the policyholders’ investments ${lakh(acc)}.\n2. Policyholders set bonus of ${lakh(red)} against their premiums. This has not been entered at all.\n3. Claims outstanding on 31 March 2026 ${lakh(cc)}, expenses of management unpaid ${lakh(ep)}.\n4. Write off 10% depreciation on fixed assets.\n5. Provide for tax at 25% of the shareholders’ income.\n\nPrepare the Revenue Account, the Profit and Loss Account, and the Balance Sheet on that date.`,
      tables: [given(CKS.map((k) => [C[k], c[k]] as const), ['Credit balances', '₹ lakh']), given(DKS.map((k) => [D[k], d[k]] as const), ['Debit balances', '₹ lakh'])],
    },
    conventions: ['Fixed assets are used for the life business. The policies have not been valued yet, so no surplus is transferred. The profit of the shareholders is added to General Reserve.'],
    checkpoints: [
      count('premium', 'Premium in the Revenue Account, in ₹ lakh', premium, 'Two items of the notes are added.'),
      count('benefits', 'Benefits paid with the interim bonus, in ₹ lakh', benefits, 'Five kinds of payments, and the claims adjusted for both years.'),
      count('fund', 'Life fund on 31 March 2026, in ₹ lakh', fund, 'The old fund and what the Revenue Account adds.', (o) => c.fund + (o.premium ?? 0) + c.ann + c.intP + acc - (o.benefits ?? 0) - d.com - expenses),
      count('reserves', 'General Reserve with the profit of the year, in ₹ lakh', reserves, 'Interest of the shareholders’ investments after tax.'),
      count('total', 'Total of the Balance Sheet, in ₹ lakh', total, 'Capital, reserve and life fund.', (o) => c.cap + (o.reserves ?? 0) + (o.fund ?? 0)),
    ],
    answer: [
      {
        text: '**Workings**',
        tables: [
          lines('Premium', [[C.prem, c.prem], ['Add: outstanding', po], ['Add: premium settled with bonus', red], ['**Premium**', premium]]),
          lines('Benefits paid', [[`Claims: ${num(d.claims)} + ${num(cc)} − ${num(c.co)}`, claims], [D.sur, d.sur], [D.annP, d.annP], ['Bonus in reduction of premium', red], [D.inter, d.inter], ['**Benefits paid**', benefits]]),
          lines('Operating expenses', [[`Expenses of management: ${num(d.exp)} + ${num(ep)}`, d.exp + ep], [`Depreciation, 10% of ${num(d.fix)}`, dep], ['**Operating expenses**', expenses]]),
        ],
      },
      {
        text: `**Revenue Account of ${name} for the year ended 31 March 2026**`,
        tables: [
          lines('Revenue Account, form A-RA (policyholders)', [
            ['Premium (net)', premium], ['Interest, dividend and rent (gross)', c.intP + acc], ['Consideration for annuities granted', c.ann], ['**Total (A)**', income],
            ['Commission', d.com], ['Operating expenses', expenses], ['Benefits paid (net), with the interim bonus', benefits], ['**Total (B)**', d.com + expenses + benefits],
            ['**Added to the life fund (A − B)**', added], [C.fund, c.fund], ['**Life fund on 31 March 2026**', fund],
          ]),
        ],
      },
      {
        text: `**Profit and Loss Account of ${name} for the year ended 31 March 2026**`,
        tables: [lines('Profit and Loss Account, form A-PL (shareholders)', [[C.intS, c.intS], ['Less: provision for tax, 25%', -tax], ['**Profit after tax, taken to General Reserve**', c.intS - tax]])],
      },
      {
        text: `**Balance Sheet of ${name} on 31 March 2026**`,
        tables: [
          lines('Balance Sheet (form A-BS)', [
            ['Sources of funds', null, null],
            ['Shareholders’ funds: share capital', null, c.cap], [`Shareholders’ funds: reserves and surplus, ${num(c.res)} + ${num(c.intS - tax)}`, null, reserves], ['Policyholders’ funds: life fund', null, fund], ['**Total**', null, total],
            ['Application of funds', null, null],
            ['Investments of the shareholders', null, d.invS], ['Investments of the policyholders', null, d.invP], ['Loans on policies', null, d.loan], [`Fixed assets: ${num(d.fix)} − ${num(dep)}`, null, d.fix - dep],
            ['Current assets: cash and bank', d.bank, null], [`Current assets: premiums ${num(po)}, interest ${num(acc)}, agents ${num(d.agents)}`, ca - d.bank, null], ['**Current assets (A)**', ca, null],
            [`Current liabilities: creditors ${num(c.cred)}, claims ${num(cc)}, expenses ${num(ep)}`, cl - tax, null], ['Provisions: tax', tax, null], ['**Current liabilities and provisions (B)**', cl, null],
            ['Net current assets (A − B)', null, ca - cl], ['**Total**', null, total],
          ], ['Details', '₹ lakh']),
        ],
      },
    ],
    guide: [
      step(1, `Premium of ${lakh(premium)}, with the part settled by bonus`),
      step(0.5, 'Interest accrued and annuities granted in the Revenue Account'),
      step(1, `Benefits of ${lakh(benefits)}, with adjusted claims`),
      step(1, `Operating expenses of ${lakh(expenses)} with depreciation`),
      step(1, `Life fund of ${lakh(fund)}`),
      step(1, `Profit and Loss Account of the shareholders with a profit of ${lakh(c.intS - tax)}`),
      step(0.5, 'Investments of the two funds on separate lines'),
      step(1, `Balance Sheet with a total of ${lakh(total)}`),
    ],
    watch: ['The interest on the shareholders’ investments has no place in the Revenue Account.', 'The bonus set against premiums is income and benefit. Leaving out one side upsets the fund.', 'The life fund is not a reserve of the shareholders.'],
  };
}

export const accountsUnit = wholeQuestion(
  unitOf(3, 'Final accounts of a life insurer', 'Revenue Account, Profit and Loss Account and Balance Sheet from a trial balance', {
    build,
    verify(s) {
      const v = (l: string) => figure(s, l);
      const [po, acc, red, cc, ep] = [...s.prompt.text.matchAll(/₹ ([\d,]+) lakh/g)].map((m) => Number((m[1] ?? '').replace(/,/g, ''))) as [number, number, number, number, number];
      const premium = v(C.prem) + po + red;
      const benefits = v(D.claims) + v(D.sur) + v(D.annP) + v(D.inter) + red + cc - v(C.co);
      const tax = v(C.intS) * 0.25;
      // The total comes from the assets, and the life fund is what they leave for the policyholders.
      const total = v(D.invP) + v(D.invS) + v(D.loan) + v(D.fix) * 0.9 + v(D.agents) + v(D.bank) + po + acc - v(C.cred) - cc - ep - tax;
      const reserves = v(C.res) + v(C.intS) - tax;
      return agrees(s, { premium, benefits, fund: total - reserves - v(C.cap), reserves, total });
    },
  }),
);
