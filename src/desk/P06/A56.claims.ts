/** A56.d1 and A56.d2: a full claim with extra running cost, and a claim from quarterly returns cut by the indemnity period. */
import { costOfWorkingAllowed } from '@/engine/accounting/insuranceClaim';
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { cut, pickTrader, policyFor, savingFor, statement } from './A55.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A56');
const RATES = [20, 25, 30] as const;
const moved = (t: number) => `${t > 0 ? 'risen' : 'fallen'} by ${Math.abs(t)}%`;

// ---------------------------------------------------------------- d1: the full claim

const L = {
  turnover: 'Turnover',
  net: 'Net profit',
  rent: 'Rent and rates, insured',
  pay: 'Permanent salaries, insured',
  other: 'Advertising under a yearly contract, not insured',
} as const;
const M = { before: '1 April to 31 July', after: '1 August to 30 November' } as const;

function buildFull(rng: Rng): DeskSheet | null {
  const rate = rng.pick(RATES);
  const t = rng.pick([-10, 5, 10, 15, 20]);
  const [a, b] = rng.pick([[4, 5], [5, 6], [7, 8], [9, 10], [10, 11]] as const);
  const all = b * rng.step(30_000, 90_000, 6000);
  const covered = (all * a) / b;
  const turnover = (covered * 100) / rate;
  const net = 5000 * Math.round((covered * (0.25 + 0.2 * rng.next())) / 5000);
  const rent = 5000 * Math.round(((covered - net) * (0.3 + 0.2 * rng.next())) / 5000);
  const pay = covered - net - rent;
  const other = all - covered;

  const before = 10_000 * Math.round((turnover * (0.2 + 0.08 * rng.next())) / 10_000);
  const last = 10_000 * Math.round((turnover * (0.32 + 0.08 * rng.next())) / 10_000);
  const beforeNow = (before * (100 + t)) / 100;
  const standard = (last * (100 + t)) / 100;
  const spent = b * rng.step(2000, 9000, 500);
  const saved = rng.step(60_000, 3_00_000, 5000);
  const { tests, allowed } = costOfWorkingAllowed({ spent, saved, rate, netProfit: net, insuredCharges: rent + pay, uninsuredCharges: other });

  const annual = turnover - before + beforeNow;
  const needed = (annual * (100 + t) * rate) / 10_000;
  const policy = policyFor(rng, needed);
  if (!policy) return null;
  const { insured, w } = policy;
  const actual = 5000 * Math.round((standard * (0.3 + 0.35 * rng.next())) / 5000);
  const short = standard - actual;
  const lost = (short * rate) / 100;
  const saving = savingFor(rng, lost + allowed, w);
  if (saving === null) return null;
  const gross = lost + allowed - saving;
  const claim = cut(gross, needed, insured);
  if (!clean(turnover, beforeNow, standard, tests[1], tests[2], annual, needed, insured, short, actual, claim)) return null;
  if (turnover > 40_00_000 || saved > 0.7 * actual || spent > 70_000 || tests[1] === tests[2]) return null;
  const firm = pickTrader(rng);

  const checkpoints: Checkpoint[] = [
    { id: 'rate', label: 'Rate of gross profit under the policy', unit: 'percent', value: rate, tolerance: 0.05, look: 'Net profit and the charges that are insured, on turnover.' },
    { id: 'short', label: 'Short sales', unit: 'rupees', value: short, tolerance: 1, look: 'Find the trend from April to July. Apply it to the sales of August to November 2025.' },
    { id: 'allowed', label: 'Extra running cost allowed', unit: 'rupees', value: allowed, tolerance: 1, look: 'Work three figures and take the least.' },
    { id: 'gross', label: 'Claim before average', unit: 'rupees', value: gross, tolerance: 1, look: 'Profit lost on short sales, with the extra cost allowed, less the saving.', fromOwn: (own) => ((own.short ?? 0) * (own.rate ?? 0)) / 100 + (own.allowed ?? 0) - saving },
    { id: 'claim', label: 'Claim to be made', unit: 'rupees', value: claim, tolerance: 1, look: 'Compare the policy with gross profit on the sales of the twelve months before the fire, moved by the trend.', fromOwn: (own) => cut(own.gross ?? 0, (annual * (100 + t) * (own.rate ?? 0)) / 10_000, insured) },
  ];
  const least = tests.indexOf(allowed) + 1;

  return {
    prompt: {
      text: `A fire on 1 August 2026 damaged the shop of ${firm}. Sales were low until 30 November 2026 and then went back to normal. The loss of profit policy is for ${inr(insured)}, with an indemnity period of six months and an average clause.\n\nA stall was hired for ${inr(spent)} to keep sales going, and it saved sales of ${inr(saved)}. Rent, an insured charge, was lower by ${inr(saving)} while the shop was damaged.\n\nPrepare a statement of the claim for loss of profit. Show the rate of gross profit, the short sales, the extra running cost allowed and the effect of the average clause.`,
      tables: [
        { caption: 'Year ended 31 March 2026', head: ['Particulars', '₹'], rows: [[L.turnover, num(turnover)], [L.net, num(net)], [L.rent, num(rent)], [L.pay, num(pay)], [L.other, num(other)]] },
        { caption: 'Sales', head: ['Months', '2025 ₹', '2026 ₹'], rows: [[M.before, num(before), num(beforeNow)], [M.after, num(last), num(actual)]] },
      ],
    },
    conventions: [
      'The trend shown by the months before the fire is applied to standard turnover and to annual turnover.',
      'The insured share of the extra running cost is worked on the figures of the year ended 31 March 2026.',
      'Sales saved by the stall are part of the sales of August to November 2026.',
    ],
    checkpoints,
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Rate of gross profit: (${num(net)} + ${num(rent)} + ${num(pay)}) ÷ ${num(turnover)} = ${rate}%.`,
          `2. Trend: sales of April to July have ${moved(t)}, from ${inr(before)} to ${inr(beforeNow)}.`,
          `3. Annual turnover, 1 August 2025 to 31 July 2026: ${num(turnover)} − ${num(before)} + ${num(beforeNow)} = ${inr(annual)}. Adjusted for the trend: ${inr((annual * (100 + t)) / 100)}.`,
          `4. Sum that should be insured: ${inr((annual * (100 + t)) / 100)} × ${rate}% = ${inr(needed)}.`,
        ].join('\n'),
      },
      {
        text: '**Short sales**',
        tables: [statement('Short sales, 1 August to 30 November 2026', [['Sales of the same months of 2025', last], [`${t > 0 ? 'Add: Upward' : 'Less: Downward'} trend of ${Math.abs(t)}%`, standard - last], ['**Standard turnover, adjusted**', standard], ['Less: Sales after the fire', -actual], ['**Short sales**', short]])],
      },
      {
        text: `**Extra running cost:** the least of three figures, which is test ${least}.`,
        tables: [statement('Tests of the extra running cost', [['1. Sum spent', tests[0]], [`2. Gross profit on sales saved: ${num(saved)} × ${rate}%`, tests[1]], [`3. Insured share: ${num(spent)} × ${num(covered)} ÷ ${num(all)}`, tests[2]], ['**Allowed**', allowed]])],
      },
      {
        text: `**Claim.** The policy is for less than ${inr(needed)}, so average applies: ${inr(gross)} × ${num(insured)} ÷ ${num(needed)} = ${inr(claim)}.`,
        tables: [statement('Statement of claim for loss of profit', [[`Gross profit lost: ${num(short)} × ${rate}%`, lost], ['Add: Extra running cost allowed', allowed], ['Less: Saving in insured rent', -saving], ['**Claim before average**', gross], ['Less: Share not insured', -(gross - claim)], ['**Claim to be made**', claim]])],
      },
    ],
    guide: [
      step(1, `Rate of gross profit of ${rate}%, without the charge that is not insured`),
      step(1, `Trend found, and standard turnover of ${inr(standard)}`),
      step(1, `Short sales of ${inr(short)} and gross profit lost of ${inr(lost)}`),
      step(1, 'Three tests worked for the extra running cost'),
      step(0.5, `Least of the three allowed: ${inr(allowed)}`),
      step(0.5, `Saving deducted: claim before average of ${inr(gross)}`),
      step(1, `Annual turnover of ${inr(annual)} for the twelve months before the fire`),
      step(0.5, `Sum that should be insured of ${inr(needed)}`),
      step(0.5, `Average applied: claim of ${inr(claim)}`),
    ],
    watch: [
      'Leave the charge that is not insured out of the rate, but bring it into the third test.',
      'Annual turnover is not that of the accounting year. Count twelve months back from the fire.',
      'Do not add the sales saved to the short sales. They were made.',
    ],
  };
}

function verifyFull(s: DeskSheet): boolean {
  const [insured, spent, saved, saving] = [...s.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, ''))) as [number, number, number, number];
  const own = figure(s, L.net) + figure(s, L.rent) + figure(s, L.pay);
  const share = own / figure(s, L.turnover);
  const k = figure(s, M.before, 2) / figure(s, M.before);
  const short = figure(s, M.after) * k - figure(s, M.after, 2);
  const allowed = Math.min(spent, saved * share, spent / (1 + figure(s, L.other) / own));
  const gross = short * share + allowed - saving;
  const annual = figure(s, L.turnover) + figure(s, M.before, 2) - figure(s, M.before);
  return agrees(s, { rate: 100 * share, short, allowed, gross, claim: gross * Math.min(1, insured / (annual * k * share)) });
}

export const fullUnit = unitOf(1, 'Claim for loss of profit with extra running cost', 'A statement of claim with the three tests and average', { build: buildFull, verify: verifyFull });

// ---------------------------------------------------------------- d2: quarterly returns

const Q = { q1: 'April to June', q2: 'July to September', q3: 'October to December', q4: 'January to March', july: 'July alone', oct: 'October alone' } as const;

function buildQuarters(rng: Rng): DeskSheet | null {
  const rate = rng.pick(RATES);
  const t = rng.pick([5, 10, 15, 20]);
  const s1 = (lo: number, hi: number) => rng.step(lo, hi, 10_000);
  const y1 = { q1: s1(3_00_000, 5_00_000), july: s1(1_00_000, 1_80_000), rest2: s1(2_40_000, 3_60_000), oct: s1(1_20_000, 2_20_000), rest3: s1(2_00_000, 4_00_000), q4: s1(3_00_000, 6_00_000) };
  const a2 = y1.july + y1.rest2;
  const a3 = y1.oct + y1.rest3;
  const year = y1.q1 + a2 + a3 + y1.q4;
  const up = (x: number) => (x * (100 + t)) / 100;
  const before = y1.q1 + y1.july;
  // The two parts of the months before the fire grew at different rates; together they give the trend.
  const slack = rng.step(-8000, 8000, 2000);
  const now = { q1: up(y1.q1) + slack, july: up(y1.july) - slack };
  const standard = up(y1.rest2 + y1.oct);
  const covered = (year * rate) / 100;
  const net = 5000 * Math.round((covered * (0.35 + 0.2 * rng.next())) / 5000);
  const annual = year - before + up(before);
  const needed = (up(annual) * rate) / 100;
  const policy = policyFor(rng, needed);
  if (!policy) return null;
  const { insured, w } = policy;
  const actual = 2000 * Math.round((standard * (0.3 + 0.35 * rng.next())) / 2000);
  const short = standard - actual;
  const saving = savingFor(rng, (short * rate) / 100, w);
  if (saving === null) return null;
  const gross = (short * rate) / 100 - saving;
  const claim = cut(gross, needed, insured);
  const octNow = 1000 * Math.round((actual * (0.35 + 0.1 * rng.next())) / 1000);
  const q2Now = now.july + actual - octNow;
  const q3Now = octNow + 1000 * Math.round((up(y1.rest3) * (0.75 + 0.1 * rng.next())) / 1000);
  if (!clean(now.q1, now.july, standard, needed, insured, short, actual, q2Now, claim) || slack === 0) return null;
  const firm = pickTrader(rng);

  const checkpoints: Checkpoint[] = [
    { id: 'trend', label: 'Trend: rise in sales', unit: 'percent', value: t, tolerance: 0.05, look: 'Compare all four months before the fire, not one quarter.' },
    { id: 'standard', label: 'Standard turnover for the claim, adjusted', unit: 'rupees', value: standard, tolerance: 1, look: 'Three months count: August, September and October 2025.', fromOwn: (own) => ((y1.rest2 + y1.oct) * (100 + (own.trend ?? 0))) / 100 },
    { id: 'short', label: 'Short sales', unit: 'rupees', value: short, tolerance: 1, look: 'Take July out of the second quarter of 2026, and only October out of the third.', fromOwn: (own) => (own.standard ?? 0) - actual },
    { id: 'gross', label: 'Claim before average', unit: 'rupees', value: gross, tolerance: 1, look: 'The rate comes from net profit and standing charges. Deduct the saving.', fromOwn: (own) => ((own.short ?? 0) * rate) / 100 - saving },
    { id: 'claim', label: 'Claim to be made', unit: 'rupees', value: claim, tolerance: 1, look: 'Use the sales from 1 August 2025 to 31 July 2026, moved by the trend.', fromOwn: (own) => cut(own.gross ?? 0, (annual * (100 + (own.trend ?? 0)) * rate) / 10_000, insured) },
  ];

  return {
    prompt: {
      text: `A fire on the night of 31 July 2026 damaged the works of ${firm}. Sales stayed low until the end of December 2026. The loss of profit policy is for ${inr(insured)}. It has an average clause and an indemnity period of three months.\n\nIn the year ended 31 March 2026 net profit was ${inr(net)} and standing charges were ${inr(covered - net)}, all of them insured. After the fire a saving of ${inr(saving)} was made in standing charges within the indemnity period. There was no extra running cost.\n\nFrom the returns of sales below, prepare a statement of the claim for loss of profit.`,
      tables: [
        {
          caption: 'Sales by quarter',
          head: ['Quarter', '2025-26 ₹', '2026-27 ₹'],
          rows: [[Q.q1, num(y1.q1), num(now.q1)], [Q.q2, num(a2), num(q2Now)], [Q.q3, num(a3), num(q3Now)], [Q.q4, num(y1.q4), 'Not yet known']],
        },
        { caption: 'Of these sales', head: ['Month', '2025-26 ₹', '2026-27 ₹'], rows: [[Q.july, num(y1.july), num(now.july)], [Q.oct, num(y1.oct), num(octNow)]] },
      ],
    },
    conventions: ['The trend is found from all the months from 1 April to the fire. It is applied to standard turnover and to annual turnover.', 'The rate of gross profit is that of the year ended 31 March 2026.'],
    checkpoints,
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Rate of gross profit: (${num(net)} + ${num(covered - net)}) ÷ ${num(year)} = ${rate}%.`,
          `2. Trend, April to July: ${inr(before)} in 2025 and ${inr(up(before))} in 2026, a rise of ${t}%.`,
          '3. Indemnity period: three months from the fire, 1 August to 31 October 2026. Later months are left out.',
          `4. August to October 2025: (${num(a2)} − ${num(y1.july)}) + ${num(y1.oct)} = ${inr(y1.rest2 + y1.oct)}.`,
          `5. August to October 2026: (${num(q2Now)} − ${num(now.july)}) + ${num(octNow)} = ${inr(actual)}.`,
          `6. Annual turnover, 1 August 2025 to 31 July 2026: ${num(year)} − ${num(before)} + ${num(up(before))} = ${inr(annual)}. Raised by ${t}%: ${inr(up(annual))}.`,
          `7. Sum that should be insured: ${inr(up(annual))} × ${rate}% = ${inr(needed)}.`,
        ].join('\n'),
      },
      { text: '**Short sales**', tables: [statement('Short sales, 1 August to 31 October 2026', [['Sales of the same months of 2025', y1.rest2 + y1.oct], [`Add: Upward trend of ${t}%`, standard - y1.rest2 - y1.oct], ['**Standard turnover, adjusted**', standard], ['Less: Sales after the fire', -actual], ['**Short sales**', short]])] },
      {
        text: `**Claim.** Average applies: ${inr(gross)} × ${num(insured)} ÷ ${num(needed)} = ${inr(claim)}.`,
        tables: [statement('Statement of claim for loss of profit', [[`Gross profit lost: ${num(short)} × ${rate}%`, gross + saving], ['Less: Saving in standing charges', -saving], ['**Claim before average**', gross], ['Less: Share not insured', -(gross - claim)], ['**Claim to be made**', claim]])],
      },
    ],
    guide: [
      step(1, `Rate of gross profit of ${rate}%, on turnover of ${inr(year)}`),
      step(1, `Trend of ${t}% from the four months before the fire`),
      step(1, `Three months taken from the quarters of 2025, and raised to ${inr(standard)}`),
      step(1, `Sales of ${inr(actual)} for the same months of 2026, and short sales of ${inr(short)}`),
      step(1, `Saving deducted: claim before average of ${inr(gross)}`),
      step(1, `Annual turnover of ${inr(annual)} before the trend, for the twelve months to the fire`),
      step(1, `Policy compared with ${inr(needed)}: claim of ${inr(claim)}`),
    ],
    watch: [
      'Low sales in November and December fall outside the indemnity period of three months.',
      'The first quarter alone gives another trend. July belongs to the months before the fire as well.',
      'Annual turnover takes four months from 2026-27 and eight from 2025-26.',
    ],
  };
}

function verifyQuarters(s: DeskSheet): boolean {
  const [insured, net, standing, saving] = [...s.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, ''))) as [number, number, number, number];
  const f = (k: keyof typeof Q, col = 1) => figure(s, Q[k], col);
  const year = f('q1') + f('q2') + f('q3') + f('q4');
  const share = (net + standing) / year;
  const k = (f('q1', 2) + f('july', 2)) / (f('q1') + f('july'));
  const standard = (f('q2') - f('july') + f('oct')) * k;
  const short = standard - f('q2', 2) + f('july', 2) - f('oct', 2);
  const gross = short * share - saving;
  const annual = f('q2') - f('july') + f('q3') + f('q4') + f('q1', 2) + f('july', 2);
  return agrees(s, { trend: 100 * (k - 1), standard, short, gross, claim: gross * Math.min(1, insured / (annual * k * share)) });
}

export const quartersUnit = unitOf(2, 'Claim from quarterly returns of sales', 'A statement of claim within the indemnity period', { build: buildQuarters, verify: verifyQuarters });
