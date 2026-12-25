/** A87.d3: from profit after tax to diluted earnings per share, with options, debentures issued in the year and preference shares, tested in order. */
import { toDecimals } from '@/engine/math/round';
import { dilution } from '@/engine/accounting/earningsPerShare';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { count, grab, money, pickCompany, working } from './company.kit';
import { perShare } from './A87.shared';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const DAYS = [['1 July 2026', 9], ['1 August 2026', 8], ['1 October 2026', 6], ['1 December 2026', 4]] as const;
const NAME = { options: 'Options', debt: 'Debentures', pref: 'Preference shares' } as const;

/** The preference shares are taken in for half of the questions. */
function build(rng: Rng): DeskSheet | null {
  const withPref = rng.bool();
  for (let i = 0; i < 400; i++) {
    const s = attempt(rng, withPref);
    if (s) return s;
  }
  return null;
}

function attempt(rng: Rng, withPref: boolean): DeskSheet | null {
  const n = 50_000 * rng.int(8, 20);
  const market = 20 * rng.int(6, 15);
  const [a, b] = rng.pick([[1, 4], [1, 5], [1, 10], [3, 10]] as const);
  const exercise = (market * (b - a)) / b;
  const k = 10_000 * rng.int(4, 12);
  const free = (k * a) / b;
  const [day, months] = rng.pick(DAYS);
  const [dn, dr, dInto] = [3000 * rng.int(4, 12), rng.pick([8, 10, 12]), rng.pick([4, 5, 8])];
  const net = ((dn * dr * months) / 12) * 0.75;
  const dShares = (dn * dInto * months) / 12;
  const [pn, pr, pInto] = [5000 * rng.int(4, 12), rng.pick([8, 9, 10, 12]), rng.pick([1, 2, 4])];
  const pref = pn * pr;
  const pShares = pn * pInto;
  // Aim at a whole diluted figure. If the preference shares are to stay out, it lies just below what they add for a share.
  const goal = withPref ? rng.int(5, 15) : Math.ceil(pr / pInto) - 1;
  const s2 = n + free + dShares + (withPref ? pShares : 0);
  const earn = goal * s2 - net - (withPref ? pref : 0);
  if (goal < 3) return null;
  const profit = earn + pref;
  const d = dilution(earn, n, [{ id: 'options', earnings: 0, shares: free }, { id: 'debt', earnings: net, shares: dShares }, { id: 'pref', earnings: pref, shares: pShares }]);
  const last = d.steps.find((x) => x.id === 'pref')!;
  if (!clean(exercise, free, net, dShares, earn, profit) || d.steps[2]!.id !== 'pref' || !d.steps[1]!.dilutive || last.dilutive !== withPref || Math.abs(d.diluted - goal) > 1e-9) return null;
  const basic = earn / n;
  if (Math.abs(last.perShare - d.steps[1]!.eps) < 0.2 || (!withPref && last.perShare >= basic) || market < 4 * basic) return null;
  const p = (x: number) => toDecimals(x, 2);
  const who = pickCompany(rng);
  const mid = d.steps[1]!;
  return {
    prompt: {
      text: `${who} follows Ind AS. Its profit after tax for the year ended 31 March 2027 is ${inr(profit)}, and the tax rate is 25%. It had ${num(n)} equity shares all through the year. It also had:\n\n(i) ${num(pn)} cumulative preference shares of ₹ 100 at ${pr}%, classified as equity, outstanding all through the year, each convertible into ${pInto} equity ${pInto === 1 ? 'share' : 'shares'};\n(ii) ${num(dn)} debentures of ₹ 100 at ${dr}%, issued on ${day}, each convertible into ${dInto} equity shares;\n(iii) options on ${num(k)} equity shares at ${inr(exercise)} each, outstanding all through the year. The average market price of a share was ${inr(market)}.\n\nFind basic and diluted earnings per share. Show the order in which you test the potential equity shares.`,
    },
    conventions: ['Interest is charged to profit and loss at the rate stated, from the date of issue.', 'Work in months. Round earnings per share to two decimal places.'],
    checkpoints: [
      money('earn', 'Earnings for equity holders', earn, 'Take the preference dividend of the year off profit after tax.'),
      count('free', 'Options: shares for no consideration', free, 'See how many shares the option money would buy at the average market price.'),
      money('net', 'Debentures: interest saved, after tax', net, `Interest was charged for ${months} months.`),
      count('extra', 'Debentures: extra shares, weighed by time', dShares, 'They could be shares only from the date of issue.'),
      count('shares', 'Number of shares for the diluted figure', s2, 'Take in only the kinds that lower the figure, beginning with the lowest.', (o) => n + (o.free ?? 0) + (o.extra ?? 0) + (withPref ? pShares : 0)),
      perShare('diluted', 'Diluted earnings per share', goal, 'Earnings with what conversion saves, over these shares.', (o) => ((o.earn ?? 0) + (o.net ?? 0) + (withPref ? pref : 0)) / (o.shares ?? 1)),
    ],
    answer: [
      {
        text: `**1. Basic earnings per share**\nPreference dividend: ${num(pn)} × ₹ ${pr} = ${inr(pref)}.\nEarnings for equity holders: ${num(profit)} − ${num(pref)} = ${inr(earn)}.\nBasic: ${num(earn)} ÷ ${num(n)} = **₹ ${p(basic)}**.`,
      },
      {
        text: '**2. What each kind would add**',
        tables: [
          working('Potential equity shares', ['Kind', 'Earnings ₹', 'Shares', 'For an extra share ₹'], [
            ['Options', 0, free, 'Nil'],
            ['Debentures', net, dShares, p(net / dShares)],
            ['Preference shares', pref, pShares, p(pref / pShares)],
          ]),
        ],
      },
      {
        text: `Options: ${num(k)} − ${num(k)} × ${num(exercise)} ÷ ${num(market)} = ${num(free)} shares.\nDebentures: interest ${num(dn)} × ₹ ${dr} × ${months}/12 = ${inr((dn * dr * months) / 12)}, less 25% tax = ${inr(net)}. Shares ${num(dn)} × ${dInto} × ${months}/12 = ${num(dShares)}.\nPreference shares: the dividend of ${inr(pref)} is added back in full, as it saves no tax. Shares ${num(pn)} × ${pInto} = ${num(pShares)}.`,
      },
      {
        text: '**3. Test in order**',
        tables: [
          working('From the lowest to the highest', ['Step', 'Earnings ₹', 'Shares', 'Per share ₹'], [
            ['Basic', earn, n, p(basic)],
            ...d.steps.filter((x) => x.dilutive).map((x): [string, number, number, string] => [`With ${NAME[x.id as keyof typeof NAME].toLowerCase()}`, x.totalEarnings, x.totalShares, p(x.eps)]),
            ['**Diluted**', d.earnings, d.shares, `**${p(goal)}**`],
          ]),
        ],
      },
      {
        text: withPref
          ? `The preference shares add ₹ ${p(last.perShare)} for an extra share, below ₹ ${p(mid.eps)}, so they are taken in.\n**Diluted earnings per share: ${inr(goal)}.**`
          : `The preference shares add ₹ ${p(last.perShare)} for an extra share. This is above ₹ ${p(mid.eps)}, so they are anti-dilutive and are left out, although they are below the basic figure. The company names them in a note.\n**Diluted earnings per share: ${inr(goal)}.**`,
      },
    ],
    guide: [
      step(1, `Preference dividend deducted, and basic earnings per share on ${num(n)} shares`),
      step(1, `Options: ${num(free)} shares for no consideration, and no change in earnings`),
      step(1, `Debentures: interest after tax of ${inr(net)}`),
      step(0.5, 'Debenture shares weighed from the date of issue'),
      step(1, 'Preference dividend added back in full, with the shares'),
      step(1, 'Order: options, debentures, preference shares'),
      step(1, withPref ? 'Preference shares taken in, with the reason' : 'Preference shares left out as anti-dilutive, with the reason'),
      step(0.5, `Diluted earnings per share: ${inr(goal)}`),
    ],
    watch: [
      'Take tax off the interest and not off the preference dividend.',
      'Compare each kind with the figure of the step before, and not with the basic figure.',
      'The debentures were issued in the year. Their interest and their shares both count for the same months.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [profit, n] = [g(/2027 is ₹ ([\d,]+)/), g(/It had ([\d,]+) equity/)];
  const [pn, pr, pInto] = [g(/\(i\) ([\d,]+)/), g(/₹ 100 at (\d+)%, classified/), g(/each convertible into (\d+) equity shares?;\n\(ii\)/)];
  const [dn, dr, dInto] = [g(/\(ii\) ([\d,]+)/), g(/₹ 100 at (\d+)%, issued/), g(/each convertible into (\d+) equity shares;\n\(iii\)/)];
  const [k, x, m] = [g(/options on ([\d,]+)/), g(/equity shares at ₹ ([\d,]+)/), g(/a share was ₹ ([\d,]+)/)];
  const part = DAYS.find(([d]) => s.prompt.text.includes(d))![1] / 12;
  const earn = profit - pn * pr;
  const kinds = [[0, k * (1 - x / m)], [dn * dr * part * 0.75, dn * dInto * part], [pn * pr, pn * pInto]] as const;
  // The lowest figure that any set of kinds can give.
  let best = { eps: Infinity, shares: 0 };
  for (let set = 0; set < 8; set++) {
    const on = kinds.filter((_, i) => (set >> i) & 1);
    const shares = on.reduce((t, z) => t + z[1], n);
    const eps = on.reduce((t, z) => t + z[0], earn) / shares;
    if (eps < best.eps) best = { eps, shares };
  }
  return agrees(s, { earn, free: kinds[0][1], net: kinds[1][0], extra: kinds[1][1], shares: best.shares, diluted: best.eps });
}

export const dilutedUnit = unitsFor('A87')(3, 'Diluted earnings per share with three kinds', 'Basic and diluted figures, with the order of testing', { build, verify });
