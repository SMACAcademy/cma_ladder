/** A81.d1: the Fire Revenue Account of a general insurer with its four schedules. */
import { claimsIncurred, netOfReinsurance, premiumEarned } from '@/engine/accounting/insuranceAccounts';
import { pickInsurer } from '@/generators/A/A81.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { count, given, grab } from './company.kit';
import { lakh, lines, withSchedules } from './A78.kit';
import { agrees, clean, figure, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A81');
const L = {
  direct: 'Premium on policies sold to customers', acc: 'Premium on reinsurance accepted', ced: 'Premium on reinsurance ceded', res: 'Reserve for unexpired risk on 1 April 2025',
  paid: 'Claims paid on policies sold to customers', paidAcc: 'Claims paid on reinsurance accepted', rec: 'Claims recovered from reinsurers', fee: 'Surveyors’ fees and legal costs of claims', oc: 'Net claims outstanding on 1 April 2025', cc: 'Net claims outstanding on 31 March 2026',
  com: 'Commission to agents', comAcc: 'Commission on reinsurance accepted', comCed: 'Commission on reinsurance ceded', sal: 'Salaries', rent: 'Rent and other office costs', depn: 'Depreciation', int: 'Interest on investments of the policyholders’ funds',
} as const;
type K = keyof typeof L;
const KEYS = Object.keys(L) as K[];

function build(rng: Rng): DeskSheet | null {
  const t = (a: number, b: number) => 2 * rng.int(a, b);
  const x = { direct: t(400, 900), acc: t(40, 120), ced: t(60, 200) } as Record<K, number>;
  const net = netOfReinsurance({ direct: x.direct, accepted: x.acc, ceded: x.ced });
  const part = (lo: number, hi: number) => 2 * Math.round((net * (lo + (hi - lo) * rng.next())) / 2);
  Object.assign(x, { res: part(0.4, 0.6), paid: part(0.32, 0.45), paidAcc: part(0.03, 0.06), rec: part(0.04, 0.08), fee: t(4, 12), oc: part(0.04, 0.08), cc: part(0.05, 0.1), com: part(0.08, 0.12), comAcc: part(0.01, 0.02), comCed: part(0.012, 0.025), sal: part(0.05, 0.08), rent: part(0.02, 0.04), depn: t(3, 10), int: part(0.03, 0.07) });
  const pct = rng.pick([50, 50, 40, 60]);
  const closing = (net * pct) / 100;
  const earned = premiumEarned(net, { opening: x.res, closing });
  const paidNet = x.paid + x.paidAcc - x.rec + x.fee;
  const claims = claimsIncurred(paidNet, { opening: x.oc, closing: x.cc });
  const com = x.com + x.comAcc - x.comCed;
  const exp = x.sal + x.rent + x.depn;
  const profit = earned + x.int - claims - com - exp;
  if (!clean(closing, earned, claims, com, profit) || profit < 40 || Math.abs(x.res - closing) < 10 || x.oc === x.cc || x.comAcc === x.comCed) return null;
  const name = pickInsurer(rng);
  return {
    prompt: {
      text: `These figures belong to the fire business of ${name} for the year ended 31 March 2026. The reserve for unexpired risk is to be ${pct}% of the net premium.\n\nPrepare the Fire Revenue Account with schedules for premium earned, claims incurred, commission and operating expenses.`,
      tables: [given(KEYS.map((k) => [L[k], x[k]] as const), ['Particulars', '₹ lakh'])],
    },
    conventions: ['Commission on reinsurance accepted was paid, commission on reinsurance ceded was received. No additional reserve is kept.'],
    checkpoints: [
      count('net', 'Net premium, in ₹ lakh', net, 'Business accepted comes in, business ceded goes out.'),
      count('earned', 'Schedule 1, premium earned (net), in ₹ lakh', earned, 'The old reserve comes in and the new one goes out.', (own) => ((own.net ?? 0) * (100 - pct)) / 100 + x.res),
      count('claims', 'Schedule 2, claims incurred (net), in ₹ lakh', claims, 'Costs of settling claims belong here. Then adjust for the sums outstanding.'),
      count('com', 'Schedule 3, commission (net), in ₹ lakh', com, 'One of the three commissions was received.'),
      count('profit', 'Operating profit from fire business, in ₹ lakh', profit, 'Do not forget the income on the policyholders’ funds.', (own) => (own.earned ?? 0) + x.int - (own.claims ?? 0) - (own.com ?? 0) - exp),
    ],
    answer: [
      {
        text: '**Schedules**',
        tables: [
          lines('Schedule 1. Premium earned (net)', [
            [L.direct, x.direct], ['Add: premium on reinsurance accepted', x.acc], ['Less: premium on reinsurance ceded', -x.ced], ['Net premium', net],
            ['Add: reserve for unexpired risk on 1 April 2025', x.res], [`Less: reserve on 31 March 2026, ${pct}% of ${num(net)}`, -closing], ['**Premium earned**', earned],
          ]),
          lines('Schedule 2. Claims incurred (net)', [
            [L.paid, x.paid], ['Add: claims paid on reinsurance accepted', x.paidAcc], ['Add: surveyors’ fees and legal costs', x.fee], ['Less: recovered from reinsurers', -x.rec], ['Net claims paid', paidNet],
            ['Add: outstanding on 31 March 2026', x.cc], ['Less: outstanding on 1 April 2025', -x.oc], ['**Claims incurred**', claims],
          ]),
          lines('Schedule 3. Commission (net)', [[L.com, x.com], ['Add: on reinsurance accepted', x.comAcc], ['Less: on reinsurance ceded', -x.comCed], ['**Net commission**', com]]),
          lines('Schedule 4. Operating expenses of the insurance business', [[L.sal, x.sal], [L.rent, x.rent], [L.depn, x.depn], ['**Total**', exp]]),
        ],
      },
      {
        text: `**Fire Revenue Account of ${name} for the year ended 31 March 2026**`,
        tables: [
          withSchedules('Fire Revenue Account', [
            ['Premium earned (net)', '1', earned], ['Interest, dividend and rent (gross)', null, x.int], ['**Total (A)**', null, earned + x.int],
            ['Claims incurred (net)', '2', claims], ['Commission (net)', '3', com], ['Operating expenses of the insurance business', '4', exp], ['**Total (B)**', null, claims + com + exp],
            ['**Operating profit from fire business (A − B)**', null, profit],
          ]),
        ],
      },
    ],
    guide: [
      step(1, `Net premium of ${lakh(net)}`),
      step(1, `Premium earned of ${lakh(earned)}, with both reserves`),
      step(0.5, 'Costs of settling claims taken to claims'),
      step(0.5, 'Reinsurance added and deducted in claims'),
      step(1, `Claims incurred of ${lakh(claims)}`),
      step(1, `Net commission of ${lakh(com)}`),
      step(0.5, `Operating expenses of ${lakh(exp)}`),
      step(0.5, 'Income on the policyholders’ funds added'),
      step(1, `Revenue Account in the right order, with a profit of ${lakh(profit)}`),
    ],
    watch: ['Premium ceded is deducted in full. The commission on it goes to Schedule 3.', 'Only the change in the reserve for unexpired risk lowers or raises the result.', 'Surveyors’ fees are claims, not operating expenses.'],
  };
}

export const fireUnit = unitOf(1, 'Fire Revenue Account', 'Revenue Account of the fire business with four schedules', {
  build,
  verify(s) {
    const v = (k: K) => figure(s, L[k]);
    const net = v('direct') + v('acc') - v('ced');
    const earned = net * (1 - grab(s, /to be (\d+)% of the net premium/) / 100) + v('res');
    const claims = v('paid') + v('paidAcc') + v('fee') + v('cc') - v('rec') - v('oc');
    const com = v('com') + v('comAcc') - v('comCed');
    return agrees(s, { net, earned, claims, com, profit: earned + v('int') - claims - com - v('sal') - v('rent') - v('depn') });
  },
});
