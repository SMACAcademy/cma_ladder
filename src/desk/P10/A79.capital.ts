/** A79.d3: Tier 1 and Tier 2 capital, risk-weighted assets with items outside the Balance Sheet, and the surplus over the ratio required. */
import { toDecimals } from '@/engine/math/round';
import { at } from '@/engine/accounting/bankAccounts';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { count, given, grab } from './company.kit';
import { lakh, lines, pickBank } from './A78.kit';
import { agrees, clean, figure, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A79');
const F = { eq: 'Paid-up equity capital', prem: 'Securities premium', res: 'Statutory reserve', pl: 'Balance of profit of earlier years', good: 'Goodwill among the assets', perp: 'Perpetual bonds that qualify as Additional Tier 1', sub: 'Subordinated bonds that qualify as Tier 2', gen: 'General provisions on standard assets', spec: 'Provisions for doubtful advances' } as const;
const ON = { cash: ['Cash and balances with the Reserve Bank', 0], gov: ['Central Government securities', 0], bank: ['Claims on other banks', 20], home: ['Housing loans', 50], corp: ['Loans to companies', 100], pers: ['Personal loans', 125] } as const;
const OUT = { fin: ['Financial guarantees given for companies', 100], perf: ['Performance guarantees given for companies', 50] } as const;
type On = keyof typeof ON;

function build(rng: Rng): DeskSheet | null {
  const x: Record<On, number> = { cash: 100 * rng.int(20, 60), gov: 100 * rng.int(80, 200), bank: 100 * rng.int(20, 80), home: 200 * rng.int(20, 80), corp: 200 * rng.int(80, 240), pers: 400 * rng.int(5, 25) };
  const out = { fin: 200 * rng.int(5, 25), perf: 200 * rng.int(5, 25) };
  const onW = (Object.keys(ON) as On[]).reduce((s, k) => s + at(x[k], ON[k][1]), 0);
  const offW = out.fin + at(out.perf, 50);
  const rwa = onW + offW;
  const pct = (lo: number, hi: number) => 10 * Math.round((rwa * (lo + (hi - lo) * rng.next())) / 1000);
  const f = { eq: pct(1.5, 2.5), prem: pct(1, 2), res: pct(2, 3.5), pl: pct(1, 2), good: pct(0.2, 0.5), perp: pct(0.6, 1.3), sub: pct(0.8, 1.6), gen: 10 * Math.round((rwa * (rng.bool() ? 0.6 + 0.4 * rng.next() : 1.4 + 0.4 * rng.next())) / 1000), spec: pct(1, 2) };
  const cap = Math.floor(at(rwa, 1.25));
  if (at(rwa, 1.25) !== cap) return null;
  const counted = Math.min(f.gen, cap);
  const cet = f.eq + f.prem + f.res + f.pl - f.good;
  const tier1 = cet + f.perp;
  const tier2 = f.sub + counted;
  const need = rng.pick([9, 11.5]);
  const needed = at(rwa, need);
  const spare = tier1 + tier2 - needed;
  if (!clean(needed, spare) || spare < 20 || f.gen === cap) return null;
  const bank = pickBank(rng);
  const ratio = ((tier1 + tier2) / rwa) * 100;
  return {
    prompt: {
      text: `From the figures below, work out for ${bank} on 31 March 2026 the Tier 1 and Tier 2 capital, the risk-weighted assets and the ratio of capital to risk-weighted assets. By how much does its capital exceed ${need}% of the risk-weighted assets?`,
      tables: [
        given((Object.keys(F) as (keyof typeof F)[]).map((k) => [F[k], f[k]] as const), ['Capital and provisions', '₹ lakh']),
        { head: ['Assets and undertakings', '₹ lakh', 'Conversion factor', 'Risk weight'], rows: [...(Object.keys(ON) as On[]).map((k) => [ON[k][0], num(x[k]), 'None', `${ON[k][1]}%`]), ...(['fin', 'perf'] as const).map((k) => [OUT[k][0], num(out[k]), `${OUT[k][1]}%`, '100%'])] },
      ],
    },
    conventions: ['Goodwill is deducted from Common Equity Tier 1. General provisions count in Tier 2 up to 1.25% of the risk-weighted assets, which are all for credit risk. The bonds are within their limits.', 'Give the ratio to two decimal places.'],
    checkpoints: [
      count('onW', 'Risk-weighted assets in the Balance Sheet, in ₹ lakh', onW, 'Each amount times its weight. A weight of nil leaves nothing.'),
      count('rwa', 'Risk-weighted assets in all, in ₹ lakh', rwa, 'Add the undertakings after conversion.', (own) => (own.onW ?? 0) + offW),
      count('tier1', 'Tier 1 capital, in ₹ lakh', tier1, 'Goodwill comes off. Perpetual bonds come on top of common equity.'),
      count('tier2', 'Tier 2 capital, in ₹ lakh', tier2, 'Compare the general provisions with their limit.', f.gen > cap ? (own) => f.sub + Math.min(f.gen, (own.rwa ?? 0) * 0.0125) : undefined),
      count('spare', `Capital above ${need}% of risk-weighted assets, in ₹ lakh`, spare, 'Tier 1 and Tier 2 together, less what is needed.', (own) => (own.tier1 ?? 0) + (own.tier2 ?? 0) - ((own.rwa ?? 0) * need) / 100),
    ],
    answer: [
      {
        text: '**Risk-weighted assets**',
        tables: [
          lines('Risk-weighted assets', [
            ...(Object.keys(ON) as On[]).map((k) => [ON[k][0], x[k], `${ON[k][1]}%`, at(x[k], ON[k][1])] as const),
            ['**In the Balance Sheet**', null, null, onW],
            [OUT.fin[0], out.fin, '100% × 100%', out.fin],
            [OUT.perf[0], out.perf, '50% × 100%', at(out.perf, 50)],
            ['**Risk-weighted assets**', null, null, rwa],
          ], ['₹ lakh', 'Weight', 'Weighted'], 'Item'),
        ],
      },
      {
        text: '**Capital**',
        tables: [
          lines('Capital', [
            [F.eq, f.eq], [F.prem, f.prem], [F.res, f.res], [F.pl, f.pl], ['Less: goodwill', -f.good],
            ['**Common Equity Tier 1**', cet], [F.perp, f.perp], ['**Tier 1**', tier1],
            [F.sub, f.sub], [`General provisions: ${num(f.gen)}, limit ${num(cap)}`, counted], ['**Tier 2**', tier2],
            ['**Total capital**', tier1 + tier2],
          ]),
        ],
      },
      {
        text: [`**Ratio:** ${num(tier1 + tier2)} ÷ ${num(rwa)} × 100 = ${toDecimals(ratio, 2)}%. Tier 1 alone: ${toDecimals((tier1 / rwa) * 100, 2)}%.`, `**Needed at ${need}%:** ${lakh(needed)}. The bank has ${lakh(spare)} more.`, 'Provisions for doubtful advances are not capital, as they are held for losses that are already known.'].join('\n'),
      },
    ],
    guide: [
      step(1, `Assets in the Balance Sheet weighted: ${lakh(onW)}`),
      step(1, 'Undertakings converted and weighted, performance guarantees at 50%'),
      step(0.5, 'Goodwill deducted'),
      step(1, `Tier 1 of ${lakh(tier1)} with the perpetual bonds`),
      step(1, 'General provisions compared with their limit'),
      step(0.5, 'Provisions for doubtful advances left out'),
      step(1, `Ratio of ${toDecimals(ratio, 2)}%`),
      step(1, `Excess of ${lakh(spare)} over ${need}%`),
    ],
    watch: ['A weight of nil means that the asset needs no capital, not that it is left out by mistake.', 'Two kinds of provisions are given. Only the general one can count.', 'Undertakings are converted first and weighted afterwards.'],
  };
}

export const capitalUnit = unitOf(3, 'Capital to risk-weighted assets', 'Tier 1, Tier 2, risk-weighted assets, the ratio and the surplus', {
  build,
  verify(s) {
    const rows = s.prompt.tables?.[1]?.rows ?? [];
    const nums = rows.map((r) => [Number((r[1] ?? '').replace(/,/g, '')), r[2] === 'None' ? 1 : parseInt(r[2] ?? '', 10) / 100, parseInt(r[3] ?? '', 10) / 100] as const);
    const w = nums.map(([a, c, k]) => a * c * k);
    const onW = w.slice(0, 6).reduce((a, b) => a + b, 0);
    const rwa = w.reduce((a, b) => a + b, 0);
    const v = (l: string) => figure(s, l);
    const tier1 = v(F.eq) + v(F.prem) + v(F.res) + v(F.pl) - v(F.good) + v(F.perp);
    const tier2 = v(F.sub) + Math.min(v(F.gen), rwa / 80);
    return agrees(s, { onW, rwa, tier1, tier2, spare: tier1 + tier2 - (rwa * grab(s, /exceed ([\d.]+)%/)) / 100 });
  },
});
