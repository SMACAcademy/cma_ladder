/** R16.d2: a table with gaps, filled by the parities, and a market forward rate that does not agree with them. */
import { paceRate, sameRealAbroad } from '@/engine/markets/parity';
import { realRate } from '@/engine/finance/timeValue';
import { CHF, pct, placeOf } from '@/generators/R/R16.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { EUR, GBP, SGD, USD, agrees, near, p2, patient, priceCheck, r4, rateCheck, step, typed, unitsFor, grab } from './R13.kit';

const ten = (x: number) => Math.round(x * 10_000 + 1e-6);
const hundred = (x: number) => Math.round(x * 100 + 1e-7);
const g = (x: number) => (1 + x / 100).toLocaleString('en-IN', { minimumFractionDigits: 3, maximumFractionDigits: 6 });
const unsure = (x: number) => Math.abs(x * 100 - Math.floor(x * 100) - 0.5) < 0.02;

function build(rng: Rng): DeskSheet | null {
  const [a, b] = rng.shuffle([USD, EUR, GBP, SGD, CHF]).slice(0, 2) as [typeof USD, typeof USD];
  const up = rng.bool();
  const h = rng.int(9, 14) / 2;
  const m = h + rng.int(6, 14) / 4;
  const fa = rng.int(3, 7) / 2;
  const real = realRate(m, h);
  const na = sameRealAbroad(m, h, fa);
  // For the second currency, interest is known and inflation is missing.
  const nb = near(sameRealAbroad(m, h, rng.int(1, 6) / 2) * 10) / 10;
  const fb = ((1 + nb / 100) / (1 + real / 100) - 1) * 100;
  const [sa, sb] = [a, b].map((c) => rng.int(c.mid[0] * 2, c.mid[1] * 2) / 2) as [number, number];
  const [ea, eb] = [paceRate(sa, h, fa), paceRate(sb, m, nb)];
  const market = Math.round((ea * (1 + ((up ? 1 : -1) * rng.int(5, 14)) / 1000)) * 20) / 20;
  if (fb < 0.4 || na < 1 || [real, na, fb].some(unsure) || Math.abs(fa - fb) < 0.3) return null;
  const [pa, pb] = [placeOf(a), placeOf(b)].map((x) => x.replace(/^the /, '').replace(/^./, (y) => y.toUpperCase())) as [string, string];
  return {
    prompt: {
      text: `A research desk assumes that lenders ask for the **same real rate** of interest in all countries, and that all parities hold exactly. Its table for the coming year has gaps.\n\n(a) Which real rate do lenders ask for?\n(b) Fill the two gaps in the table.\n(c) Which spot rates in rupees should be expected in one year? Work out the one for the ${a.one} from prices and the one for the ${b.one} from interest. Would the other way give the same?\n(d) A bank deals in ${a.many} for delivery in one year at **₹ ${r4(market)}**, for purchases and for sales. Which rule is broken? What would a dealer do, if loans and deposits can be had at the rates of the table?\n(e) A colleague says: “Then the dealer must also gain if our forecast of the spot rate is wrong.” Is this so? Explain the difference between a rate that is dealt today and a forecast.`,
      tables: [{ caption: 'Coming year', head: ['Country', 'Interest', 'Expected inflation', 'Spot rate in ₹'], rows: [['India', pct(m), pct(h), '—'], [pa, '?', pct(fa), `${r4(sa)} for ${a.sign}`], [pb, pct(nb), '?', `${r4(sb)} for ${b.sign}`]] }],
    },
    conventions: ['Use the exact forms of the rules, with growth factors. Do not round between the steps.', 'Round rates in per cent to two decimal places and rates of exchange to four.'],
    checkpoints: [
      rateCheck('real', 'Real rate', real, 'Growth of money ÷ growth of prices in India.'),
      rateCheck('interest', `Interest in ${placeOf(a)}`, na, 'The same real rate, with inflation there.', (o) => ((1 + (o.real ?? 0) / 10_000) * (1 + fa / 100) - 1) * 10_000, na > 1.5 ? 1.2 : 0),
      rateCheck('inflation', `Expected inflation in ${placeOf(b)}`, fb, 'Growth of money there ÷ growth of the real gain.', undefined, fb > 1.5 ? 1 : 0),
      priceCheck('one', `Expected rate of the ${a.one}`, ea, 'Indian prices on top.'),
      priceCheck('two', `Expected rate of the ${b.one}`, eb, 'Indian interest on top.'),
      priceCheck('gap', `Distance of the bank’s rate from the fair forward rate of the ${a.one}`, Math.abs(market - ea), 'The fair forward rate is the same as the expected rate here.', (o) => Math.abs(market * 10_000 - (o.one ?? 0))),
    ],
    answer: [
      { text: `**(a) Real rate**\n${g(m)} ÷ ${g(h)} − 1 = **${p2(real)}** ${typed(hundred(real))}` },
      { text: `**(b) Gaps**\nInterest in ${placeOf(a)}: ${g(real)} × ${g(fa)} − 1 = **${p2(na)}** ${typed(hundred(na))}\nInflation in ${placeOf(b)}: ${g(nb)} ÷ ${g(real)} − 1 = **${p2(fb)}** ${typed(hundred(fb))}\nBoth follow from the Fisher effect.` },
      { text: `**(c) Expected rates**\n${a.sign}, from prices: ${r4(sa)} × ${g(h)} ÷ ${g(fa)} = **${r4(ea)}** ${typed(ten(ea))}\n${b.sign}, from interest: ${r4(sb)} × ${g(m)} ÷ ${g(nb)} = **${r4(eb)}** ${typed(ten(eb))}\n**The other way gives the same.** With one real rate everywhere, it stands in both growth factors of interest and drops out. The first way is purchasing power parity, the second the international Fisher effect.` },
      { text: `**(d) The rate of the bank**\nThe fair forward rate follows from interest and is ${r4(ea)} as well. The bank is off by ${r4(Math.abs(market - ea))} ${typed(ten(Math.abs(market - ea)))}. **Interest rate parity** is broken: ${a.many} are ${up ? 'dear' : 'cheap'} forward.\nA dealer would ${up ? `borrow rupees, buy ${a.many} spot, lend them, and sell capital and interest forward to the bank` : `borrow ${a.many}, sell them spot, lend the rupees, and buy forward from the bank what will be owed`}. This is covered interest arbitrage. All four rates are fixed today.` },
      { text: `**(e) Forecast and dealt rate**\n**Yes, the dealer gains whatever the later spot rate is**, since no part of the business is done at this rate. The way back was fixed with the bank on the first day.\nThe colleague is right about the result, but the forecast has nothing to do with it. A rate that is **dealt today** binds a bank, and a gap in it can be used without risk. An **expected rate** binds nobody. Whoever acts on a gap between forward rate and forecast bets on the forecast and may lose. So interest rate parity is enforced within seconds, while purchasing power parity and the international Fisher effect are at best right on average and in the long run.` },
    ],
    guide: [
      step(1, `Real rate of ${p2(real)}, by division`),
      step(1, `Interest in ${placeOf(a)}: ${p2(na)}`),
      step(1, `Inflation in ${placeOf(b)}: ${p2(fb)}`),
      step(1, `Expected rates: ${r4(ea)} and ${r4(eb)}`),
      step(0.5, 'Both ways agree, as the real rate drops out'),
      step(1, `Interest rate parity broken by ${r4(Math.abs(market - ea))}, ${a.many} ${up ? 'dear' : 'cheap'} forward`),
      step(0.5, `Deals: loan in ${up ? 'rupees' : a.many}, with cover`),
      step(1, 'Gain does not depend on the later spot rate; a forecast binds nobody'),
    ],
    watch: [
      'Divide to take inflation out, multiply to put it in.',
      'Use prices with prices and interest with interest. A mix gives nonsense.',
      'Only rates that can be dealt today allow a gain without risk.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const v = (r: number, c: number) => parseFloat(String(rows[r]?.[c]));
  const [m, h, fa, sa, nb, sb] = [v(0, 1), v(0, 2), v(1, 2), v(1, 3), v(2, 1), v(2, 3)] as [number, number, number, number, number, number];
  const q = (100 + m) / (100 + h);
  const one = (sa * (100 + h)) / (100 + fa);
  const market = grab(s, /at \*\*₹ ([\d.]+\d)\*\*/);
  return (s.answer[3]?.text ?? '').includes(market > one ? 'would borrow rupees' : 'sell them spot')
    && agrees(s, { real: near((q - 1) * 10_000), interest: near((q * (100 + fa) - 100) * 100), inflation: near(((100 + nb) / q - 100) * 100), one: near(one * 10_000), two: near(((sb * (100 + m)) / (100 + nb)) * 10_000), gap: near(Math.abs(market - one) * 10_000) });
}

export const gapsUnit = unitsFor('R16')(2, 'A table with gaps', 'Real rate, interest and inflation from the Fisher effect, expected rates by two ways, a forward rate out of line, and the difference between a forecast and a rate that can be dealt', { build: patient(build, 3000), verify });
