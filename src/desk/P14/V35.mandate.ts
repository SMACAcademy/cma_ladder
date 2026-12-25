/** V35.d2: a trust reviews a manager after six years: leads, tracking error, information ratio, Sortino ratio, and the length of proof. */
import { downside, informationRatio, sortino, spread, yearsOfProof } from '@/engine/investment/performance';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { BP, agrees, at, grab, inPoints, near, patient, plainCheck, rateCheck, points, signedRate, step, sum, unitsFor } from './V25.kit';

const TRUSTS = ['Kalpataru School Trust', 'Shantivan Hospital Trust', 'Vidyaranya Library Trust', 'Godavari Relief Trust', 'Neelkanth Hostel Trust'] as const;
const d1 = (x: number) => toDecimals(x, 1);
const d2 = (x: number) => toDecimals(x, 2);
const d3 = (x: number) => toDecimals(x, 3);
/** Room for a ratio in thousandths that was worked out from a rounded divisor. */
const slack = (ratio: number) => Math.max(1, Math.ceil(ratio * 4));
const mean = (xs: readonly number[]) => sum(xs) / xs.length;

function build(rng: Rng): DeskSheet | null {
  const trust = rng.pick(TRUSTS);
  const index = Array.from({ length: 6 }, () => rng.int(-8, 26));
  const leads = Array.from({ length: 6 }, () => rng.int(-30, 55) / 10);
  const fund = index.map((x, i) => roundTo(x + at(leads, i), 1));
  const target = rng.int(5, 8);
  const wantIr = rng.pick([0.4, 0.5]);
  const wantTe = rng.pick([2, 2.5, 3, 3.5, 4]);
  const lead = mean(leads);
  const te = spread(leads);
  const ir = informationRatio(leads);
  const short = fund.filter((x) => x < target);
  const dd = downside(fund, target);
  const so = sortino(fund, target);
  const avg = mean(fund);
  const proof = yearsOfProof(lead, te);
  if (lead < 0.7 || te < 2.05 || short.length < 1 || short.length > 3 || short.some((x) => target - x < 1.5) || dd < 2.2 || avg < target + 1.5 || proof < 8 || proof > 90 || Math.abs(ir - wantIr) < 0.03 || Math.abs(te - wantTe) < 0.12 || so < 0.12) return null;
  const [okIr, okTe] = [ir > wantIr, te < wantTe];
  const verdict = okIr && okTe ? 'keep' : okIr || okTe ? 'watch' : 'end';
  const head = verdict === 'keep' ? '**(d) The trust should keep the manager.**' : verdict === 'watch' ? '**(d) The trust should keep the manager on watch.**' : '**(d) The trust should end the contract.**';
  const sq = (xs: readonly number[]) => sum(xs.map((x) => (x - mean(xs)) ** 2));
  return {
    prompt: {
      text: `${trust} pays its running costs out of its fund and needs at least ${target}% a year. Six years ago it hired a manager who may stray from the benchmark. The contract asks for an information ratio of at least ${d1(wantIr)} and a tracking error of at most ${d1(wantTe)}%. The table shows the results after costs.\n\n(a) Find the average lead over the benchmark, the tracking error and the information ratio.\n(b) Find the downside deviation and the Sortino ratio of the fund against the need of the trust.\n(c) How many years would such a record have to last until the average lead is twice its standard error?\n(d) Should the trust keep the manager? Use the contract, your answer to (c), and the need of the trust.`,
      tables: [{ head: ['Year', 'Fund', 'Benchmark'], rows: fund.map((x, i) => [String(i + 1), signedRate(x, 1), signedRate(at(index, i), 1)]) }],
    },
    conventions: ['Use plain averages. Treat the six years as a sample for the tracking error (divisor 5). For the downside deviation divide by all six years.', 'Standard error of an average = tracking error ÷ √years.', BP],
    checkpoints: [
      rateCheck('te', 'Tracking error', te, 'Standard deviation of the six leads.'),
      plainCheck('ir', 'Information ratio, in thousandths (0.452 is 452)', near(ir * 1000), 'Average lead by tracking error.', (o) => near((lead * 100_000) / (o.te ?? 1)), slack(ir)),
      rateCheck('down', 'Downside deviation', dd, 'Only years below the need of the trust count, but all six are in the divisor.'),
      plainCheck('sortino', 'Sortino ratio, in thousandths', near(so * 1000), 'Average return less the need, by the downside deviation.', (o) => near(((avg - target) * 100_000) / (o.down ?? 1)), slack(so)),
    ],
    answer: [
      {
        text: '**(a) Leads over the benchmark**',
        tables: [{
          head: ['Year', 'Lead (points)', 'Squared deviation'],
          rows: [...leads.map((x, i) => [String(i + 1), signedRate(x, 1).replace('%', ''), d2((x - lead) ** 2)]), ['**Sum**', `**${signedRate(sum(leads), 1).replace('%', '')}**`, `**${d2(sq(leads))}**`]],
        }],
      },
      { text: `Average lead: ${d1(sum(leads))} ÷ 6 = ${d2(lead)} points a year.\nTracking error: √(${d2(sq(leads))} ÷ 5) = ${inPoints(te)}.\nInformation ratio: ${d2(lead)} ÷ ${d2(te)} = **${d3(ir)}**, or ${near(ir * 1000).toLocaleString('en-IN')} thousandths.` },
      { text: `**(b) Shortfalls below ${target}%**\n${short.map((x) => `${target} − ${x < 0 ? `(${signedRate(x, 1).replace('%', '')})` : d1(x)} = ${d1(target - x)}`).join('; ')} points. All other years count as nil.\nDownside deviation: √(${d2(dd * dd * 6)} ÷ 6) = ${inPoints(dd)}.\nAverage return of the fund: ${d2(avg)}%. Sortino ratio: (${d2(avg)} − ${target}) ÷ ${d2(dd)} = **${d3(so)}**, or ${near(so * 1000).toLocaleString('en-IN')} thousandths.` },
      { text: `**(c) Length of the record**\n${d2(lead)} = 2 × ${d2(te)} ÷ √years, so years = (2 × ${d2(te)} ÷ ${d2(lead)})² = **about ${toDecimals(proof, 0)}**. Six years fall short of a proof.` },
      {
        text: [
          head,
          `- **Information ratio:** ${d3(ir)} against ${d1(wantIr)} asked for: ${okIr ? 'fulfilled' : 'missed'}.`,
          `- **Tracking error:** ${d2(te)}% against ${d1(wantTe)}% allowed: ${okTe ? 'fulfilled' : 'exceeded'}.`,
          verdict === 'keep' ? 'Both terms are met. This is a reason to go on, and not a proof of skill: the lead could still be chance.' : verdict === 'watch' ? `One term is broken. The record is too short to prove skill, but also too short to prove a lack of it. The trust should ask for the reason, set a date, and ${okTe ? 'compare the cost with that of an index fund' : 'have the bets against the benchmark cut down'}.` : 'Both terms are broken. An index fund would have brought nearly the same at a lower cost and without the bets.',
          `- **Need of the trust:** in ${short.length === 1 ? 'one year' : `${short.length === 2 ? 'two' : 'three'} years`} of six the fund brought less than ${target}%. No choice of manager cures this. The trust needs a reserve in bonds or bills for lean years.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Six leads and their average of ${d2(lead)} points`),
      step(1, `Tracking error of ${d2(te)}%, divisor 5`),
      step(1, `Information ratio of ${d3(ir)}`),
      step(1, `Downside deviation of ${d2(dd)}%, divisor 6`),
      step(1, `Sortino ratio of ${d3(so)}`),
      step(1, `About ${toDecimals(proof, 0)} years for a lead of two standard errors`),
      step(1, 'Verdict tied to both terms of the contract, to the short record, and to the need of the trust'),
    ],
    watch: ['The information ratio works on the leads. The standard deviations of fund and benchmark do not help.', 'Two divisors are in play. Say which one you use where.', '“Not proved” does not mean “without skill”.'],
  };
}

function verify(s: DeskSheet): boolean {
  const num1 = (x: string | undefined) => Number((x ?? '').replace('%', '').replace('−', '-'));
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => [num1(r[1]), num1(r[2])] as const);
  const n = rows.length;
  const need = grab(s, /at least (\d+)% a year/);
  const d = rows.map(([a, b]) => a - b);
  const total = sum(d);
  const te = Math.sqrt((n * sum(d.map((x) => x * x)) - total ** 2) / (n * (n - 1)));
  const misses = sum(rows.map(([a]) => (a < need ? (need - a) ** 2 : 0)));
  const dd = Math.sqrt(misses / n);
  const [okIr, okTe] = [total / n / te >= grab(s, /ratio of at least ([\d.]+\d)/), te <= grab(s, /at most ([\d.]+)%/)];
  const say = okIr && okTe ? 'keep the manager.**' : okIr || okTe ? 'on watch.**' : 'end the contract.**';
  return (s.answer[4]?.text.split('\n')[0] ?? '').endsWith(say) && agrees(s, { te: points(te), ir: near((1000 * total) / n / te), down: points(dd), sortino: near((1000 * (sum(rows.map(([a]) => a)) / n - need)) / dd) });
}

export const mandateUnit = unitsFor('V35')(2, 'Should the manager stay?', 'Leads, tracking error, information ratio and Sortino ratio of six years, the length of a convincing record, and a verdict by the terms of a contract', { build: patient(build, 4000), verify });
