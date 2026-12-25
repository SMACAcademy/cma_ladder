/** V35 templates: information ratio (c5), the measure that fits a holder (c6), Fama's split (c7), money or time weighted (c8). */
import { averageMoneyReturn, informationRatio, jensen, ownRisk, split, spread, yearsOfProof } from '@/engine/investment/performance';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import { PERCENT, SIGNED_PERCENT, amounts, at, computedTextTemplate, dec, err, figures, grab, keyed, keyedWords, p2, patiently, percents, pickFund, pickFunds, readSigned, rupees, signedFigures, signedPct, sumOf, twoMarks, type OptionFormat } from './V25.shared';
import { RATIO, SAMPLE, column, markets, meanOf } from './V35.ratio';

const YEARS: OptionFormat = { dp: 1, text: (n) => `${dec(n, 1)} years`, roundingNote: 'Years are rounded to one decimal place.' };

// ---------------------------------------------------------------- c5

const fromLeads = figures({
  id: 'V35.information-ratio-from-yearly-leads',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RATIO,
  build(rng) {
    const index = Array.from({ length: 5 }, () => rng.int(-60, 250) / 10);
    const leads = Array.from({ length: 5 }, () => rng.int(-35, 60) / 10);
    const fund = index.map((x, i) => roundTo(x + at(leads, i), 1));
    const m = meanOf(leads);
    const te = spread(leads);
    if (m < 0.8 || te < 1 || Math.min(...leads) > 0 || spread(index) < 5) return null;
    const answer = informationRatio(leads);
    return {
      text: `The table shows five years of ${pickFund(rng)} and of its benchmark with dividends. What is the information ratio of the fund?`,
      tables: [{ head: ['Year', 'Fund', 'Benchmark'], rows: fund.map((x, i) => [String(i + 1), signedPct(x, 1), signedPct(at(index, i), 1)]) }],
      conventions: ['Use the plain average of the yearly leads over the benchmark.', SAMPLE],
      hints: ['Work out the lead of each year first. Then forget the two columns.', `The average lead is ${dec(m)} points.`],
      working: [
        { title: 'Leads', text: leads.map((x) => signedPct(x, 1).replace('%', '')).join(', ') },
        { title: 'Average lead', text: `${dec(sumOf(leads), 1)} ÷ 5 = ${p2(m)}` },
        { title: 'Tracking error', text: `√(${dec(sumOf(leads.map((x) => (x - m) ** 2)))} ÷ 4) = ${p2(te)}` },
        { title: 'Information ratio', text: `${dec(m)} ÷ ${dec(te)} = ${dec(answer, 3)}` },
      ],
      explanation: 'Above stands what the manager added by leaving the benchmark, below how uneven this was. The rate on bills plays no part.',
      answer,
      errors: keyed(rng, [
        err(m / spread(leads, false), 'Divided the squares by five.', 'The years are to be taken as a sample, so divide by four.'),
        err(m / spread(fund), 'Divided by the standard deviation of the fund.', 'Most of it is the swing of the market. Only the scatter of the leads counts here.'),
        err(m / meanOf(leads.map((x) => Math.abs(x - m))), 'Took the average deviation for the tracking error.', 'Square the deviations first, and take the root at the end.'),
        err(m / Math.abs(spread(fund) - spread(index)), 'Subtracted the two standard deviations.', 'This is not the scatter of the leads.'),
        err(m / (Math.max(...leads) - Math.min(...leads)), 'Took the range of the leads.', 'All five years have to count.'),
      ], 2),
    };
  },
  check(q) {
    const d = column(q, 1).map((x, i) => x - at(column(q, 2), i));
    const s = sumOf(d);
    return s / d.length / Math.sqrt((sumOf(d.map((x) => x * x)) - (s * s) / d.length) / (d.length - 1));
  },
});

const wanted = figures({
  id: 'V35.return-behind-an-information-ratio',
  conceptId: 'c5',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const index = rng.int(90, 160) / 10;
    const ir = rng.int(25, 90) / 100;
    const te = rng.int(20, 75) / 10;
    const answer = index + ir * te;
    if (Math.abs(ir * te - 1) < 0.1) return null;
    return {
      text: `${pickFund(rng)} reports an information ratio of ${dec(ir)} and a tracking error of ${dec(te, 1)}% a year. Its benchmark made ${dec(index, 1)}% a year. What did the fund earn a year on average?`,
      hints: ['Information ratio = average lead ÷ tracking error.'],
      working: [
        { title: 'Average lead', text: `${dec(ir)} × ${dec(te, 1)}% = ${p2(ir * te)}` },
        { title: 'Return', text: `${dec(index, 1)}% + ${p2(ir * te)} = ${p2(answer)}` },
      ],
      explanation: 'The same lead with less tracking error would give a higher ratio, as it would be more reliable.',
      answer,
      errors: keyed(rng, [
        err(index + ir, 'Added the ratio itself.', 'It is a number of points for each point of tracking error.'),
        err(index + te / ir, 'Divided the tracking error by the ratio.', 'The ratio has the lead above the line.'),
        err(index + te, 'Took the tracking error for the lead.', 'It measures how the leads scatter, not how high they are.'),
        err(index - ir * te, 'Took the lead off.', 'The ratio is above nil, so the fund was ahead.'),
        err(index * (1 + (ir * te) / 100), 'Took the lead as a part of the return.', 'It is measured in points and is added.'),
      ], 2),
    };
  },
  check(q) {
    const [te, index] = percents(q) as [number, number];
    return index + grab(q, /ratio of ([\d.]+) and/) * te;
  },
});

const proof = figures({
  id: 'V35.years-until-a-record-proves-skill',
  conceptId: 'c5',
  difficulty: 'complex',
  format: YEARS,
  build(rng) {
    const te = rng.int(20, 80) / 10;
    const lead = rng.int(10, 40) / 10;
    const ratio = te / lead;
    if (ratio < 1.15 || ratio > 3.6 || Math.abs(ratio - 2) < 0.1) return null;
    const answer = yearsOfProof(lead, te);
    return {
      text: `${pickFund(rng)} has beaten its benchmark by ${dec(lead, 1)}% a year on average, with a tracking error of ${dec(te, 1)}% a year. A trust believes in skill only if the average lead is at least twice its standard error. How many years of such a record does it need?`,
      conventions: ['Standard error of an average = tracking error ÷ √years. The years are independent of each other.'],
      hints: ['Set the lead equal to 2 × tracking error ÷ √years, and solve for the years.'],
      working: [
        { title: 'Condition', text: `${dec(lead, 1)} = 2 × ${dec(te, 1)} ÷ √years` },
        { title: 'Root', text: `√years = 2 × ${dec(te, 1)} ÷ ${dec(lead, 1)} = ${dec((2 * te) / lead, 3)}` },
        { title: 'Years', text: `${dec((2 * te) / lead, 3)}² = ${dec(answer, 1)}` },
      ],
      explanation: `The information ratio is ${dec(lead / te)}. A record of three or five years would not be enough: chance has too much room.`,
      answer,
      errors: keyed(rng, [
        err((2 * te) / lead, 'Forgot to square.', 'This is the root of the years.'),
        err((te / lead) ** 2, 'Asked for one standard error only.', 'The trust wants the lead to be twice the standard error.'),
        err(2 * (te / lead) ** 2, 'Squared before doubling.', 'The two stands inside the root as well, so it counts fourfold.'),
        err((4 * te) / lead, 'Squared the two but not the ratio.', 'Both are under the square.'),
        err((3 * te / lead) ** 2, 'Asked for three standard errors.', 'The trust is content with two.'),
      ], 2),
    };
  },
  check(q) {
    const [lead, te] = percents(q) as [number, number];
    // The lead, summed over n years, must reach twice te × √n.
    return (4 * te * te) / (lead * lead);
  },
});

const appraisal = figures({
  id: 'V35.alpha-for-each-point-of-own-risk',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RATIO,
  build(rng) {
    const { free, market, sdMarket } = markets(rng);
    const beta = rng.pick([0.7, 0.75, 0.8, 0.9, 1.1, 1.2, 1.25]);
    const own = rng.int(40, 120) / 10;
    const sd = roundTo(Math.sqrt((beta * sdMarket) ** 2 + own ** 2), 1);
    const r = roundTo(free + beta * (market - free) + rng.int(12, 45) / 10, 1);
    const a = jensen(r, free, beta, market);
    const left = ownRisk(sd, beta, sdMarket);
    const answer = a / left;
    return {
      text: `A pension trust holds an index fund and wants to add a little of ${pickFund(rng)}. This fund earned ${dec(r, 1)}% with a standard deviation of ${dec(sd, 1)}% and a beta of ${dec(beta)}. The index made ${dec(market, 1)}% with ${sdMarket}%, and bills made ${dec(free, 1)}%. How much alpha did the fund bring for each point of its own risk (appraisal ratio)?`,
      hints: ['Own variance = total variance − beta² × variance of the index.'],
      working: [
        { title: 'Alpha', text: `${dec(r, 1)} − [${dec(free, 1)} + ${dec(beta)} × ${dec(market - free, 1)}] = ${p2(a)}` },
        { title: 'Own risk', text: `√(${dec(sd, 1)}² − ${dec(beta)}² × ${sdMarket}²) = √${dec(left ** 2)} = ${p2(left)}` },
        { title: 'Ratio', text: `${dec(a)} ÷ ${dec(left)} = ${dec(answer, 3)}` },
      ],
      explanation: 'For somebody who holds the index already, own risk is what the addition costs, and alpha is what it brings. Added in the best amount, the fund raises the square of the Sharpe ratio of the whole by the square of this ratio.',
      answer,
      errors: keyed(rng, [
        err(a / sd, 'Divided by the total risk.', 'The market part of the risk is paid for by beta. Alpha is set against the rest.'),
        err(a / Math.abs(sd - beta * sdMarket), 'Subtracted standard deviations.', 'Only variances may be subtracted.'),
        err((r - market) / left, 'Took the plain lead over the index for alpha.', `With a beta of ${dec(beta)} the fund should not earn the same as the index.`),
        err((r - free) / left, 'Took the whole extra return.', 'A part of it is pay for market risk.'),
        err(a / (beta * sdMarket), 'Divided by the market part of the risk.', 'The own part is asked for.'),
      ].filter((e) => e.value > 0), 2),
    };
  },
  check(q) {
    const [r, sd, market, sdMarket, free] = percents(q) as [number, number, number, number, number];
    const beta = grab(q, /beta of ([\d.]+\d)/);
    const a = (r - free) - beta * (market - free);
    return Math.sqrt((a * a) / ((sd - beta * sdMarket) * (sd + beta * sdMarket)));
  },
});

// ---------------------------------------------------------------- c6

const first = computedTextTemplate({
  id: 'V35.fund-that-suits-this-holder',
  conceptId: 'c6',
  difficulty: 'complex',
  build: patiently((rng) => {
    const names = pickFunds(rng, 4);
    const { free, market, sdMarket } = markets(rng);
    const rows = names.map(() => ({ r: rng.int(90, 200) / 10, sd: rng.int(12, 30), beta: rng.int(50, 145) / 100 }));
    if (rows.some((x) => x.beta * sdMarket > 0.97 * x.sd || x.r < free + 2)) return null;
    const s = rows.map((x) => (x.r - free) / x.sd);
    const t = rows.map((x) => (x.r - free) / x.beta);
    const top = (xs: readonly number[]) => xs.indexOf(Math.max(...xs));
    const clear = (xs: readonly number[]) => { const y = [...xs].sort((p, q) => q - p); return at(y, 0) > 1.04 * at(y, 1); };
    const only = rng.bool();
    const [win, other, high] = [only ? top(s) : top(t), only ? top(t) : top(s), top(rows.map((x) => x.r))];
    if (win === other || win === high || !clear(s) || !clear(t) || !clear(rows.map((x) => x.r))) return null;
    const order = [other, high, 0, 1, 2, 3].filter((i, k, xs) => i !== win && xs.indexOf(i) === k);
    const val = (i: number) => (only ? dec(at(s, i), 3) : `${dec(at(t, i))} points`);
    const name = only ? 'Sharpe ratio' : 'Treynor ratio';
    return {
      text: only
        ? `A retired sailor wants to put all savings into one of four funds and own nothing else beside. Treasury bills bring ${dec(free, 1)}%, the index made ${dec(market, 1)}% with ${sdMarket}%. Which fund has served such a holder best?`
        : `A large trust already owns shares of three hundred firms and wants to add a small holding in one of four funds. Treasury bills bring ${dec(free, 1)}%, the index made ${dec(market, 1)}% with ${sdMarket}%. Which fund has paid best for the risk that it adds?`,
      tables: [{ head: ['Fund', 'Return a year', 'Standard deviation', 'Beta'], rows: rows.map((x, i) => [at(names, i), `${dec(x.r, 1)}%`, `${x.sd}%`, dec(x.beta)]) }],
      conventions: ['Judge by the ratio of extra return to the risk that counts for this holder.'],
      hints: ['Which risk will the holder feel: the whole of it, or only the part that moves with the market?', only ? 'Nothing else spreads the risk here, so total risk counts.' : 'Own risk is lost among three hundred firms. Beta counts.'],
      working: rows.map((x, i) => ({ title: at(names, i), text: `(${dec(x.r, 1)} − ${dec(free, 1)}) ÷ ${only ? x.sd : dec(x.beta)} = ${val(i)}` })),
      explanation: only ? 'Whoever holds one fund alone bears all of its risk, so the Sharpe ratio decides.' : 'In a wide spread only the market part of the risk is left, so the Treynor ratio decides.',
      correct: at(names, win),
      errors: keyedWords(rng, order.map((i) => err(
        at(names, i),
        i === other ? `Ranked by the ${only ? 'Treynor' : 'Sharpe'} ratio.` : i === high ? 'Took the highest return.' : `Ranked the ${name} wrongly.`,
        i === other ? (only ? 'Beta leaves out the own risk of the fund, and this holder bears it.' : 'Total risk counts own risk as well, which hardly matters in such a wide spread.') : i === high ? 'It was bought with more risk.' : `Its ${name} is only ${val(i)}.`,
      )), 1),
    };
  }, 3000),
  check(q) {
    const free = at(percents(q), 0);
    const col = q.prompt.text.includes('nothing else') ? 2 : 3;
    const v = (q.prompt.tables?.[0]?.rows ?? []).map((r) => [(readSigned(r[1]) - free) / readSigned(r[col]), r[0]] as const);
    return v.sort((a, b) => b[0] - a[0])[0]?.[1] ?? '';
  },
});

// ---------------------------------------------------------------- c7

const forMarket = figures({
  id: 'V35.part-of-the-return-paid-for-market-risk',
  conceptId: 'c7',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const { free, market } = markets(rng);
    const beta = rng.pick([0.65, 0.7, 0.8, 0.9, 1.1, 1.2, 1.3, 1.4]);
    const r = roundTo(free + beta * (market - free) + rng.int(-10, 35) / 10, 1);
    const answer = beta * (market - free);
    if (r < free + 2) return null;
    return {
      text: `${pickFund(rng)} earned ${dec(r, 1)}% with a beta of ${dec(beta)}. The market made ${dec(market, 1)}% and Treasury bills ${dec(free, 1)}%. How much of the fund’s return was pay for market risk alone?`,
      hints: ['An index fund, mixed with bills or a loan to the same beta, would have brought it too.'],
      working: [{ title: 'Pay for market risk', text: `${dec(beta)} × (${dec(market, 1)} − ${dec(free, 1)}) = ${p2(answer)}` }],
      explanation: `Of the ${dec(r, 1)}%, ${dec(free, 1)} points are the risk-free rate and ${dec(answer)} points pay for market risk. The rest, ${signedPct(r - free - answer)}, is alpha.`,
      answer,
      errors: keyed(rng, [
        err(beta * market, 'Multiplied beta by the whole return of the market.', 'The market return holds the risk-free rate, which is no pay for risk.'),
        err(r - free, 'Gave the whole extra return.', 'It also holds what the choice of shares has brought.'),
        err(market - free, 'Took the extra return of the market.', `This would be right for a beta of 1. Here beta is ${dec(beta)}.`),
        err(free + beta * (market - free), 'Included the risk-free rate.', 'This is paid without any risk.'),
        err(beta * (r - free), 'Multiplied the extra return of the fund by beta.', 'Beta has to work on the extra return of the market.'),
      ], 2),
    };
  },
  check(q) {
    const [, market, free] = percents(q) as [number, number, number];
    const beta = grab(q, /beta of ([\d.]+\d)/);
    return beta * market - beta * free;
  },
});

const drawFund = (rng: Parameters<typeof markets>[0]) => {
  const m = markets(rng);
  const beta = rng.int(60, 140) / 100;
  const sd = rng.int(13, 32);
  const r = roundTo(m.free + beta * (m.market - m.free) + rng.int(-15, 55) / 10, 1);
  return { ...m, beta, sd, r };
};

const forSpread = figures({
  id: 'V35.return-asked-for-a-narrow-spread',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const f = drawFund(rng);
    const s = split(f);
    const premium = f.market - f.free;
    if (f.beta * f.sdMarket > 0.9 * f.sd || s.spread < 0.6 || f.r < f.free + 2) return null;
    return {
      text: `${pickFund(rng)} holds only a few shares. It earned ${dec(f.r, 1)}% with a standard deviation of ${f.sd}% and a beta of ${dec(f.beta)}. The market made ${dec(f.market, 1)}% with ${f.sdMarket}%, and Treasury bills made ${dec(f.free, 1)}%. By Fama’s split, how much of the return is needed to pay for the risk that was not spread away?`,
      conventions: ['Do not round before the last step.'],
      hints: ['What would total risk be paid for on the capital market line? What is paid for beta?'],
      working: [
        { title: 'Pay for total risk', text: `${f.sd} ÷ ${f.sdMarket} × ${dec(premium, 1)} = ${p2((f.sd / f.sdMarket) * premium)}` },
        { title: 'Pay for market risk', text: `${dec(f.beta)} × ${dec(premium, 1)} = ${p2(s.market)}` },
        { title: 'For the narrow spread', text: `${dec((f.sd / f.sdMarket) * premium)} − ${dec(s.market)} = ${p2(s.spread)}` },
      ],
      explanation: 'A holder of this fund alone bears this risk and has to be paid for it. A fund that is fully spread has nil here.',
      answer: s.spread,
      errors: keyed(rng, [
        err((f.sd / f.sdMarket) * premium, 'Gave the pay for total risk.', 'The part for beta has to be taken off.'),
        err(s.net + s.spread, 'Gave alpha.', 'Alpha holds two things: this pay, and what the choice of shares brought beyond it.'),
        err((f.sd / f.sdMarket - 1) * premium, 'Took a beta of 1.', `The beta of the fund is ${dec(f.beta)}.`),
        err((f.sd / f.sdMarket - f.beta) * f.market, 'Used the whole return of the market.', 'Only the return above the risk-free rate is pay for risk.'),
        err(s.market, 'Gave the pay for market risk.', 'The question asks for the risk that beta does not cover.'),
      ].filter((e) => e.value > 0), 2),
    };
  },
  check(q) {
    const [, sd, market, sdMarket, free] = percents(q) as [number, number, number, number, number];
    const extraRisk = sd - grab(q, /beta of ([\d.]+\d)/) * sdMarket;
    return (extraRisk * (market - free)) / sdMarket;
  },
});

const net = signedFigures({
  id: 'V35.net-gain-from-the-choice-of-shares',
  conceptId: 'c7',
  difficulty: 'complex',
  format: SIGNED_PERCENT,
  build(rng) {
    const f = drawFund(rng);
    const s = split(f);
    const premium = f.market - f.free;
    if (f.beta * f.sdMarket > 0.92 * f.sd || Math.abs(s.net) < 0.3 || s.spread < 0.5 || f.r < f.free + 2) return null;
    return {
      text: `A family has all its money in ${pickFund(rng)}. The fund earned ${dec(f.r, 1)}% with a standard deviation of ${f.sd}% and a beta of ${dec(f.beta)}. The market made ${dec(f.market, 1)}% with ${f.sdMarket}%, and Treasury bills made ${dec(f.free, 1)}%. By Fama’s split, what is left as the net gain from the choice of shares, after pay for all risk?`,
      conventions: ['Do not round before the last step.'],
      hints: ['Take the pay for total risk off the extra return.', 'Net gain = alpha − pay for the risk that was not spread away.'],
      working: [
        { title: 'Extra return', text: `${dec(f.r, 1)} − ${dec(f.free, 1)} = ${dec(f.r - f.free, 1)} points` },
        { title: 'Pay for total risk', text: `${f.sd} ÷ ${f.sdMarket} × ${dec(premium, 1)} = ${dec(s.market + s.spread)} points` },
        { title: 'Net gain', text: `${dec(f.r - f.free, 1)} − ${dec(s.market + s.spread)} = ${signedPct(s.net)}` },
      ],
      explanation: `Alpha is ${signedPct(s.net + s.spread)}. ${s.net + s.spread > 0 && s.net < 0 ? 'It looks like skill, but it does not pay for the narrow spread.' : s.net > 0 ? 'It pays for the narrow spread, and something is left.' : 'So the fund did not even earn the pay for its market risk, and nothing at all for the narrow spread.'}`,
      answer: s.net,
      errors: keyed(rng, [
        err(s.net + s.spread, 'Stopped at alpha.', 'Alpha pays nothing for the risk that was not spread away, and this family bears it.'),
        err(f.r - f.market, 'Took the plain lead over the market.', 'The fund carried another risk than the market.'),
        err(s.net + 2 * s.spread, 'Added the pay for the narrow spread to alpha.', 'It has to be taken off.'),
        err(f.r - (f.sd / f.sdMarket) * f.market, 'Scaled the whole return of the market.', 'The risk-free rate does not grow with the risk.'),
        err(-s.net, 'Subtracted the wrong way round.', 'What was earned stands first, what had to be earned second.'),
      ], 2),
    };
  },
  check(q) {
    const [r, sd, market, sdMarket, free] = percents(q) as [number, number, number, number, number];
    return r - (free + ((market - free) / sdMarket) * sd);
  },
});

// ---------------------------------------------------------------- c8

const average = figures({
  id: 'V35.gain-on-the-average-money-at-work',
  conceptId: 'c8',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const start = rng.int(20, 90) * 10_000;
    const out = rng.bool(0.4);
    const flow = (out ? -1 : 1) * Math.round((start * rng.int(20, 60)) / 100 / 5000) * 5000;
    const months = rng.pick([2, 3, 4, 8, 9, 10]);
    const r = rng.int(60, 180) / 10;
    const last = Math.round((start + flow + ((start + (flow * (12 - months)) / 12) * r) / 100) / 100) * 100;
    const answer = averageMoneyReturn(start, flow, months, last);
    const gain = last - start - flow;
    const work = start + (flow * (12 - months)) / 12;
    if (gain <= 0) return null;
    return {
      text: `A client’s account stood at ${rupees(start)} at the start of a year. After ${months} months the client ${out ? 'took out' : 'paid in'} ${rupees(Math.abs(flow))}. At the end of the year it stood at ${rupees(last)}. What was the gain on the average money at work?`,
      conventions: ['Weigh the payment by the months in which it was in the account or missing from it. This gives the money weighted return approximately.'],
      hints: [`For how many of the twelve months did the payment change the account? 12 − ${months}.`],
      working: [
        { title: 'Gain', text: `${rupees(last)} − ${rupees(start)} ${out ? '+' : '−'} ${rupees(Math.abs(flow))} = ${rupees(gain)}` },
        { title: 'Average money', text: `${rupees(start)} ${out ? '−' : '+'} ${rupees(Math.abs(flow))} × ${12 - months} ÷ 12 = ${rupees(Math.round(work))}` },
        { title: 'Return', text: `${rupees(gain)} ÷ ${rupees(Math.round(work))} = ${p2(answer)}` },
      ],
      explanation: 'This is the view of the client. It must not be used to judge the manager, who does not decide when money comes and goes.',
      answer,
      errors: keyed(rng, [
        err((gain / start) * 100, 'Divided by the money at the start.', 'The payment changed the sum at work for a part of the year.'),
        err((gain / (start + flow)) * 100, 'Let the payment count for the whole year.', `It came after ${months} months.`),
        err((gain / (start + (flow * months) / 12)) * 100, 'Weighed the payment by the months before it.', 'The months after it count.'),
        err(((last - start) / start) * 100, 'Took the payment for a result.', 'Money that the client moves is neither gain nor loss.'),
      ].filter((e) => e.value > 0), 2),
    };
  },
  check(q) {
    const [start, flow, last] = amounts(q) as [number, number, number];
    const f = q.prompt.text.includes('took out') ? -flow : flow;
    const m = grab(q, /After (\d+) months/);
    return ((last - start - f) * 1200) / (start * m + (start + f) * (12 - m));
  },
});

const managerLead = signedFigures({
  id: 'V35.lead-of-the-manager-when-money-moves',
  conceptId: 'c8',
  difficulty: 'complex',
  format: SIGNED_PERCENT,
  build(rng) {
    const start = rng.int(20, 80) * 10;
    const [g1, g2] = [rng.int(-14, 22), rng.int(-14, 22)];
    const mid = roundTo(start * (1 + g1 / 100), 1);
    const out = rng.bool(0.4);
    const paid = Math.round((start * (out ? rng.int(20, 55) : rng.int(30, 120))) / 100 / 5) * 5;
    const flow = out ? -paid : paid;
    const last = roundTo((mid + flow) * (1 + g2 / 100), 1);
    const i1 = roundTo(100 * (1 + (g1 + rng.int(-5, 5)) / 100), 1);
    const end = roundTo(i1 * (1 + (g2 + rng.int(-5, 5)) / 100), 1);
    const own = ((mid / start) * (last / (mid + flow)) - 1) * 100;
    const answer = own - (end - 100);
    const simple = ((last - start - flow) / start) * 100;
    if (Math.abs(g1 - g2) < 6 || Math.abs(answer) < 0.5) return null;
    const half = averageMoneyReturn(start, flow, 6, last);
    return {
      text: `A manager started a year with ₹ ${dec(start, 0)} crore of a pension trust. After six months the portfolio was worth ₹ ${dec(mid, 1)} crore, and on that day the trust ${out ? 'took out' : 'paid in a further'} ₹ ${dec(paid, 0)} crore. At the end it was worth ₹ ${dec(last, 1)} crore. The index with dividends stood at 100.0, ${dec(i1, 1)} and ${dec(end, 1)} on the three days. By how much did the manager beat the index (+) or fall behind it (−)?`,
      conventions: ['Judge the manager by the time weighted return of the year.'],
      hints: [`Split the year on the day on which the money ${out ? 'left' : 'came'}. Then link the two halves.`],
      working: [
        { title: 'Two halves', text: `${dec(mid, 1)} ÷ ${dec(start, 0)} = ${dec(mid / start, 4)} and ${dec(last, 1)} ÷ (${dec(mid, 1)} ${out ? '−' : '+'} ${dec(paid, 0)}) = ${dec(last / (mid + flow), 4)}` },
        { title: 'Linked', text: `${dec(mid / start, 4)} × ${dec(last / (mid + flow), 4)} − 1 = ${signedPct(own)}` },
        { title: 'Lead', text: `${signedPct(own)} − ${end < 100 ? `(${signedPct(end - 100, 1)})` : signedPct(end - 100, 1)} = ${signedPct(answer)}` },
      ],
      explanation: `On the average money at work the trust earned ${signedPct(half)}. The gap to ${signedPct(own)} comes from the day on which the trust ${out ? 'took money out' : 'paid in'}, and not from the manager.`,
      answer,
      errors: keyed(rng, [
        err(half - (end - 100), 'Used the gain on the average money at work.', `This figure depends on when the trust ${out ? 'took money out' : 'paid in'}. The manager did not decide that.`),
        err(simple - (end - 100), 'Divided the gain by the money at the start.', `${out ? 'Less' : 'More'} than this was at work in the second half.`),
        err((mid / start - 1) * 100 + (last / (mid + flow) - 1) * 100 - (end - 100), 'Added the two halves.', 'The second half works on the result of the first. Multiply the factors.'),
        err(((last / start - 1) * 100) - (end - 100), out ? 'Took the withdrawal for a loss.' : 'Took the payment for a gain.', out ? 'Money that the trust takes back is no result of the manager.' : 'New money is no result of the manager.'),
        err(-answer, 'Subtracted the wrong way round.', 'A plus means that the manager was ahead.'),
      ], 2),
    };
  },
  check(q) {
    const n = [...q.prompt.text.matchAll(/₹ ([\d.]+\d)/g)].map((m) => Number(m[1])) as [number, number, number, number];
    const end = grab(q, /and ([\d.]+) on the three days/);
    const flow = q.prompt.text.includes('took out') ? -n[2] : n[2];
    return ((n[1] * n[3]) / (n[0] * (n[1] + flow))) * 100 - end;
  },
});

export const splitTemplates: Template[] = [fromLeads, wanted, proof, appraisal, first, forMarket, forSpread, net, average, managerLead].map((t) => twoMarks(t as Template));
