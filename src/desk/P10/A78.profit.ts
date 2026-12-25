/** A78.d2: a whole question: the Profit and Loss Account of a bank in Form B with Schedules 13 to 16. */
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { count, given, grab } from './company.kit';
import { lakh, lines, pickBank, withSchedules } from './A78.kit';
import { agrees, clean, figure, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A78');
const C = {
  loans: 'Interest on loans', cc: 'Interest on cash credits and overdrafts', disc: 'Discount on bills', inv: 'Interest on investments', rbi: 'Interest on balances with other banks',
  com: 'Commission, exchange and brokerage', rent: 'Rent of lockers', prof: 'Profit on sale of investments', bf: 'Balance of profit on 1 April 2025', reb: 'Rebate on Bills Discounted on 1 April 2025',
} as const;
const D = {
  dep: 'Interest on deposits', bor: 'Interest on borrowings from other banks', sal: 'Salaries, allowances and provident fund', off: 'Rent, taxes and lighting', post: 'Printing, postage and telephones',
  aud: 'Fees of directors and auditors', depn: 'Depreciation on the bank’s property', loss: 'Loss on sale of an office building', div: 'Interim dividend paid',
} as const;

function build(rng: Rng): DeskSheet | null {
  const t = (a: number, b: number) => 2 * rng.int(a, b);
  const c = { loans: t(1200, 2600), cc: t(700, 1500), disc: t(120, 320), inv: t(300, 700), rbi: t(20, 80), com: t(90, 260), rent: t(6, 24), prof: t(15, 60), bf: t(60, 200), reb: t(10, 40) };
  const close = t(12, 45);
  const s13 = c.loans + c.cc + c.disc + c.reb - close + c.inv + c.rbi;
  const loss = t(4, 14);
  const s14 = c.com + c.rent + c.prof - loss;
  const dep = 2 * Math.round(s13 * (0.24 + 0.05 * rng.next()));
  const bor = t(40, 130);
  const s15 = dep + bor;
  const [off, post, aud, depn] = [t(40, 110), t(15, 50), t(4, 12), t(15, 60)];
  const bad = t(60, 200);
  const std = 2 * rng.int(5, 20);
  const target = 16 * Math.round((s13 * (0.14 + 0.06 * rng.next())) / 16);
  const sal = s13 + s14 - s15 - off - post - aud - depn - bad - std - target;
  const s16 = sal + off + post + aud + depn;
  const tax = target / 4;
  const prov = bad + std + tax;
  const net = target - tax;
  const reserve = net / 4;
  const div = 2 * rng.int(20, 60);
  const carried = net + c.bf - reserve - div;
  if (!clean(sal, tax, reserve, carried) || sal < s13 * 0.08 || c.reb === close || div > net * 0.4) return null;
  const bank = pickBank(rng);
  return {
    prompt: {
      text: `These balances are in the trial balance of ${bank} on 31 March 2026. The figures are in ₹ lakh.\n\nThe following has not been entered yet.\n1. Rebate on bills that are open on 31 March 2026: ${lakh(close)}. The opening rebate has not been brought into income.\n2. Provisions to be added for bad loans: ${lakh(bad)}, and on standard advances: ${lakh(std)}.\n3. Provision for tax at 25% of the profit after these provisions.\n4. Transfer of 25% of the net profit to Statutory Reserve.\n\nPrepare the Profit and Loss Account for the year ended 31 March 2026 in Form B, with Schedules 13 to 16.`,
      tables: [
        given((Object.keys(C) as (keyof typeof C)[]).map((k) => [C[k], c[k]] as const), ['Credit balances', '₹ lakh']),
        given([[D.dep, dep], [D.bor, bor], [D.sal, sal], [D.off, off], [D.post, post], [D.aud, aud], [D.depn, depn], [D.loss, loss], [D.div, div]], ['Debit balances', '₹ lakh']),
      ],
    },
    conventions: ['Figures of the previous year are not asked for.'],
    checkpoints: [
      count('s13', 'Schedule 13, Interest Earned, in ₹ lakh', s13, 'Discount goes in after both rebates.'),
      count('s14', 'Schedule 14, Other Income, in ₹ lakh', s14, 'A loss on sale of a building is deducted here.'),
      count('spent', 'Schedules 15 and 16 together, in ₹ lakh', s15 + s16, 'Interest paid, and the costs of running the bank.'),
      count('prov', 'Provisions and Contingencies, in ₹ lakh', prov, 'Three provisions. Tax is worked on the profit after the first two.', (own) => bad + std + 0.25 * ((own.s13 ?? 0) + (own.s14 ?? 0) - (own.spent ?? 0) - bad - std)),
      count('net', 'Net profit for the year, in ₹ lakh', net, 'Income less the three parts of expenditure.', (own) => (own.s13 ?? 0) + (own.s14 ?? 0) - (own.spent ?? 0) - (own.prov ?? 0)),
      count('carried', 'Balance carried to the Balance Sheet, in ₹ lakh', carried, 'Add the old balance, then make two appropriations.', (own) => (own.net ?? 0) * 0.75 + c.bf - div),
    ],
    answer: [
      {
        text: '**Schedules**',
        tables: [
          lines('Schedule 13. Interest Earned', [
            [`Interest and discount on advances: ${num(c.loans)} + ${num(c.cc)} + discount ${num(c.disc + c.reb - close)}`, c.loans + c.cc + c.disc + c.reb - close],
            ['Income on investments', c.inv],
            ['Interest on balances with other banks', c.rbi],
            ['**Total**', s13],
          ]),
          lines('Schedule 14. Other Income', [
            [`Commission, exchange and brokerage, with rent of lockers: ${num(c.com)} + ${num(c.rent)}`, c.com + c.rent],
            ['Profit on sale of investments', c.prof],
            ['Less: loss on sale of building', -loss],
            ['**Total**', s14],
          ]),
          lines('Schedule 15. Interest Expended', [[D.dep, dep], [D.bor, bor], ['**Total**', s15]]),
          lines('Schedule 16. Operating Expenses', [[D.sal, sal], [D.off, off], [D.post, post], [D.aud, aud], [D.depn, depn], ['**Total**', s16]]),
        ],
      },
      {
        text: [
          '**Workings**',
          `Schedules 15 and 16 together: ${num(s15)} + ${num(s16)} = ${num(s15 + s16)}.`,
          `Discount: ${num(c.disc)} + ${num(c.reb)} − ${num(close)} = ${num(c.disc + c.reb - close)}.`,
          `Profit before tax: ${num(s13 + s14)} − ${num(s15)} − ${num(s16)} − ${num(bad)} − ${num(std)} = ${num(target)}. Tax: 25% = ${num(tax)}.`,
          `Provisions and Contingencies: ${num(bad)} + ${num(std)} + ${num(tax)} = ${num(prov)}.`,
        ].join('\n'),
      },
      {
        text: `**Form B: Profit and Loss Account of ${bank} for the year ended 31 March 2026**`,
        tables: [
          withSchedules('Profit and Loss Account', [
            ['I. Income', null, null], ['Interest Earned', '13', s13], ['Other Income', '14', s14], ['**Total**', null, s13 + s14],
            ['II. Expenditure', null, null], ['Interest Expended', '15', s15], ['Operating Expenses', '16', s16], ['Provisions and Contingencies', null, prov], ['**Total**', null, s15 + s16 + prov],
            ['III. Profit', null, null], ['Net profit for the year', null, net], ['Profit brought forward', null, c.bf], ['**Total**', null, net + c.bf],
            ['IV. Appropriations', null, null], ['Transfer to Statutory Reserve', null, reserve], ['Interim dividend', null, div], ['Balance carried to the Balance Sheet', null, carried], ['**Total**', null, net + c.bf],
          ]),
        ],
      },
    ],
    guide: [
      step(1, `Schedule 13 of ${lakh(s13)}, with the discount after both rebates`),
      step(1, `Schedule 14 of ${lakh(s14)}, with the loss deducted`),
      step(0.5, `Schedule 15 of ${lakh(s15)}`),
      step(1, `Schedule 16 of ${lakh(s16)}`),
      step(0.5, `Tax of ${lakh(tax)}`),
      step(1, `Provisions and Contingencies of ${lakh(prov)}`),
      step(1, `Net profit of ${lakh(net)} in Form B`),
      step(0.5, `Statutory Reserve of ${lakh(reserve)}`),
      step(0.5, `Balance of ${lakh(carried)} carried to the Balance Sheet`),
    ],
    watch: ['Tax is no appropriation. In Form B it is a part of Provisions and Contingencies.', 'The interim dividend is an appropriation, although it stands among the debit balances.', 'Statutory Reserve is worked on the net profit of the year, without the old balance.'],
  };
}

export const profitUnit = wholeQuestion(
  unitOf(2, 'Profit and Loss Account of a bank', 'Form B with Schedules 13 to 16, tax and appropriations', {
    build,
    verify(s) {
      const v = (l: string) => figure(s, l);
      const s13 = v(C.loans) + v(C.cc) + v(C.disc) + v(C.inv) + v(C.rbi) + v(C.reb) - grab(s, /31 March 2026: ₹ ([\d,]+) lakh/);
      const s14 = v(C.com) + v(C.rent) + v(C.prof) - v(D.loss);
      const spent = v(D.dep) + v(D.bor) + v(D.sal) + v(D.off) + v(D.post) + v(D.aud) + v(D.depn);
      const made = grab(s, /bad loans: ₹ ([\d,]+) lakh/) + grab(s, /standard advances: ₹ ([\d,]+) lakh/);
      const net = (s13 + s14 - spent - made) * 0.75;
      return agrees(s, { s13, s14, spent, prov: made + net / 3, net, carried: net * 0.75 + v(C.bf) - v(D.div) });
    },
  }),
);
