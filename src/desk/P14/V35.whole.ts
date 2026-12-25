/** V35.d1: a whole question. Three funds by four measures, Fama's split of the best alpha, and advice for two holders. */
import { jensen, mSquared, sharpe, split, treynor } from '@/engine/investment/performance';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { BP, agrees, cellOf, inPoints, near, patient, plainCheck, points, rateCheck, signedRate, step, unitsFor } from './V25.kit';

const FUNDS = ['Tara Focus Fund', 'Setu Broad Fund', 'Amrut Value Fund', 'Dhruv Growth Fund', 'Lehar Select Fund', 'Udaan Wide Fund'] as const;
const FAMILIES = ['the Fernandes family', 'the Reddy family', 'the Sangma family', 'the Qureshi family', 'the Bose family'] as const;
const at = <X>(xs: readonly X[], i: number): X => xs[i] as X;
const d1 = (x: number) => toDecimals(x, 1);
const d2 = (x: number) => toDecimals(x, 2);
const d3 = (x: number) => toDecimals(x, 3);
const top = (xs: readonly number[]) => xs.indexOf(Math.max(...xs));

function build(rng: Rng): DeskSheet | null {
  const names = rng.shuffle([...FUNDS]).slice(0, 3);
  const family = rng.pick(FAMILIES);
  const free = rng.int(10, 14) / 2;
  const market = rng.int(22, 30) / 2;
  const sdM = rng.int(14, 19);
  const premium = market - free;
  const fs = rng.shuffle([
    { sd: rng.int(sdM + 7, sdM + 14), beta: rng.int(80, 120) / 100, over: rng.int(20, 45) / 10 },
    { sd: rng.int(sdM + 1, sdM + 4), beta: rng.int(95, 112) / 100, over: rng.int(8, 22) / 10 },
    { sd: rng.int(sdM - 1, sdM + 6), beta: rng.int(75, 110) / 100, over: -rng.int(4, 20) / 10 },
  ]).map((f) => ({ sd: f.sd, beta: f.beta, r: roundTo(free + f.beta * premium + f.over, 1) }));
  if (fs.some((f) => f.beta * sdM > 0.96 * f.sd)) return null;
  const s = fs.map((f) => sharpe(f.r, free, f.sd));
  const t = fs.map((f) => treynor(f.r, free, f.beta));
  const a = fs.map((f) => jensen(f.r, free, f.beta, market));
  const m2 = fs.map((f) => mSquared(f.r, free, f.sd, sdM));
  const [bs, bt] = [top(s), top(t)];
  const best = at(fs, bt);
  const parts = split({ ...best, free, market, sdMarket: sdM });
  const gap = (xs: readonly number[]) => { const y = [...xs].sort((p, q) => q - p); return at(y, 0) / at(y, 1); };
  // One fund for the trust, another for the family, and both clear.
  if (bs === bt || top(a) !== bt || gap(s) < 1.04 || gap(t) < 1.04 || parts.spread < 2.1 || Math.abs(parts.net) < 0.25 || at(a, bt) < 2.1 || at(m2, bs) < market + 0.15 || Math.min(...s) < 0.12) return null;
  const sM = premium / sdM;
  const [one, two] = [at(names, bs), at(names, bt)];
  return {
    prompt: {
      text: `An adviser has the yearly figures of three funds, of the market index with dividends, and of Treasury bills, which brought ${d1(free)}% a year. All figures are averages over the same ten years.\n\n(a) Find the Sharpe ratio, the Treynor ratio and Jensen’s alpha of each fund. Give the ratios of the market as well.\n(b) Find M squared for each fund. Which funds would have beaten the market at its own risk?\n(c) Take the fund with the highest alpha. Split its extra return over bills into pay for market risk, pay for the risk that was not spread away, and the net gain from the choice of shares.\n(d) Two clients ask for advice. ${family[0]?.toUpperCase()}${family.slice(1)} wants to put all savings into one of the funds. A pension trust owns shares of four hundred firms and wants to add a small holding of one fund. Which fund do you name to each, and why are the answers not the same? Which doubts remain?`,
      tables: [{ head: ['Holding', 'Return', 'Standard deviation', 'Beta'], rows: [...fs.map((f, i) => [at(names, i), `${d1(f.r)}%`, `${f.sd}%`, d2(f.beta)]), ['Market index', `${d1(market)}%`, `${sdM}%`, '1.00']] }],
    },
    conventions: ['Round ratios to three decimal places, and points and rates to two.', BP, 'Money can be placed and borrowed at the rate on Treasury bills.'],
    checkpoints: [
      plainCheck('sharpe', `Sharpe ratio of ${one}, in thousandths (0.452 is 452)`, near(at(s, bs) * 1000), 'Extra return over bills by the standard deviation.', undefined, 1),
      plainCheck('treynor', `Treynor ratio of ${two}, in hundredths of a point (8.25 points are 825)`, near(at(t, bt) * 100), 'Extra return over bills by beta.', undefined, 2),
      rateCheck('alpha', `Jensen’s alpha of ${two}`, at(a, bt), 'What should a portfolio with this beta have earned?', (o) => near(best.beta * ((o.treynor ?? 0) - premium * 100))),
      rateCheck('msq', `M squared of ${one}`, at(m2, bs), 'Bring the fund to the risk of the market.', (o) => points(free + ((o.sharpe ?? 0) / 1000) * sdM)),
      rateCheck('spread', `Pay for the risk of ${two} that was not spread away`, parts.spread, 'Pay for total risk less pay for beta.'),
    ],
    answer: [
      {
        text: '**(a) Three measures**',
        tables: [{
          head: ['Holding', 'Extra return (points)', 'Sharpe ratio', 'Treynor ratio (points)', 'Jensen’s alpha'],
          rows: [...fs.map((f, i) => [at(names, i), d1(f.r - free), d3(at(s, i)), d2(at(t, i)), signedRate(at(a, i))]), ['Market index', d1(premium), d3(sM), d2(premium), '0.00%']],
        }],
      },
      { text: `Working for ${two}: extra return ${d1(best.r)} − ${d1(free)} = ${d1(best.r - free)}; Sharpe ratio ${d1(best.r - free)} ÷ ${best.sd} = ${d3(at(s, bt))}; Treynor ratio ${d1(best.r - free)} ÷ ${d2(best.beta)} = ${d2(at(t, bt))} points, or **${near(at(t, bt) * 100).toLocaleString('en-IN')}** hundredths; alpha ${d1(best.r)} − (${d1(free)} + ${d2(best.beta)} × ${d1(premium)}) = ${inPoints(at(a, bt))}.\nThe Sharpe ratio of ${one}, **${d3(at(s, bs))}** (${near(at(s, bs) * 1000)} thousandths), is the highest.` },
      { text: `**(b) M squared**\n${fs.map((f, i) => `- ${at(names, i)}: ${d1(free)} + ${d3(at(s, i))} × ${sdM} = ${i === bs ? inPoints(at(m2, i)) : `${d2(at(m2, i))}%`}, ${at(m2, i) > market ? 'above' : 'below'} the ${d1(market)}% of the market`).join('\n')}` },
      {
        text: `**(c) Split of ${two}**`,
        tables: [{
          head: ['Part', 'Working', 'Points'],
          rows: [
            ['Pay for market risk', `${d2(best.beta)} × ${d1(premium)}`, d2(parts.market)],
            ['Pay for the narrow spread', `(${best.sd} ÷ ${sdM} − ${d2(best.beta)}) × ${d1(premium)}`, d2(parts.spread)],
            ['Net gain from the choice of shares', 'what is left', signedRate(parts.net).replace('%', '')],
            ['**Extra return**', '', `**${d2(best.r - free)}**`],
          ],
        }],
      },
      { text: `The pay for the narrow spread is ${inPoints(parts.spread)}. The last two parts add up to alpha.` },
      {
        text: [
          `**(d) Advice**`,
          `**The family should take ${one}.** It owns nothing else, so it bears the whole risk. ${one} has the highest Sharpe ratio, and at the risk of the market it would have brought ${d2(at(m2, bs))}% against ${d1(market)}%.${parts.net < 0 ? ` ${two} has not even paid for its own risk: ${d2(-parts.net)} points were missing.` : ` ${two} left only ${d2(parts.net)} points after pay for all its risk.`}`,
          `**The trust should add ${two}.** Among four hundred firms its own risk is lost, and only beta counts. For each unit of beta it paid ${d2(at(t, bt))} points, against ${d2(premium)} for the market.`,
          `**Why two answers?** ${two} has much own risk: its standard deviation is ${best.sd}%, but its beta alone would give only ${d1(best.beta * sdM)}%. The rest of the variance is its own. The Sharpe ratio counts this risk, the Treynor ratio does not.`,
          '**Doubts:** ten years are short for a proof of skill, the managers may have changed, and it is not said whether the returns are after all costs and loads.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Extra returns and Sharpe ratios of the three funds and the market'),
      step(1, 'Treynor ratios, set beside the extra return of the market'),
      step(1, 'Jensen’s alphas, with beta on the extra return of the market only'),
      step(1, 'M squared of each fund, set beside the market return'),
      step(1, `Split of ${two}: ${d2(parts.market)}, ${d2(parts.spread)} and ${signedRate(parts.net).replace('%', '')} points`),
      step(1, `${one} for the family, by total risk; ${two} for the trust, by beta`),
      step(1, 'Why the ranks differ, and at least one doubt about the figures'),
    ],
    watch: ['Take bills off before you divide. A ratio on the whole return ranks funds wrongly.', 'Name the holder first and the ratio second.', 'Parts two and three of the split must add up to alpha. Use this as a check.'],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).slice(0, 3).map((r) => r[0] as string);
  const free = Number(/brought ([\d.]+)% a year/.exec(s.prompt.text)?.[1]);
  const [rm, sm] = [cellOf(s, 'Market index', 1), cellOf(s, 'Market index', 2)];
  const list = rows.map((n) => ({ n, x: cellOf(s, n, 1) - free, sd: cellOf(s, n, 2), b: cellOf(s, n, 3) }));
  const one = [...list].sort((p, q) => q.x * p.sd - p.x * q.sd)[0];
  const two = [...list].sort((p, q) => q.x * p.b - p.x * q.b)[0];
  if (!one || !two || one.n === two.n) return false;
  const text = s.answer[5]?.text ?? '';
  return text.includes(`family should take ${one.n}.**`) && text.includes(`trust should add ${two.n}.**`) && agrees(s, {
    sharpe: near((1000 * one.x) / one.sd),
    treynor: near((100 * two.x) / two.b),
    alpha: points(two.x - two.b * (rm - free)),
    msq: points((one.x * sm) / one.sd + free),
    spread: points(((two.sd - two.b * sm) * (rm - free)) / sm),
  });
}

export const wholeUnit = wholeQuestion(unitsFor('V35')(1, 'Three funds, two clients', 'Sharpe, Treynor, Jensen and M squared for three funds, Fama’s split of the best alpha, and a different answer for a family and for a trust', { build: patient(build, 8000), verify }));
