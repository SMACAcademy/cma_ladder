/** A56.d3: a claim after a year of net loss, with some charges not insured, a rate and a turnover that are to be changed. */
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { cut, pickTrader, policyFor, savingFor, statement } from './A55.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A56');

const L = {
  turnover: 'Turnover',
  loss: 'Net loss',
  rent: 'Rent, insured',
  pay: 'Permanent salaries, insured',
  interest: 'Interest on loan, not insured',
  tools: 'Hire of machines under a yearly contract, not insured',
} as const;
const D = {
  last: 'Sales, 1 October 2025 to 28 February 2026',
  actual: 'Sales, 1 October 2026 to 28 February 2027',
  annual: 'Sales, 1 October 2025 to 30 September 2026',
  extra: 'Extra running cost allowed after the three tests',
  insuredSaving: 'Saving in rent',
  otherSaving: 'Saving in hire of machines',
  insured: 'Sum insured, with an average clause',
} as const;

function buildLoss(rng: Rng): DeskSheet | null {
  const rate = rng.pick([12, 15, 16, 18, 20]);
  const points = rng.pick([2, 3, 4, 5]);
  const t = rng.pick([-20, -10, -5, 5, 10]);
  const [a, b] = rng.pick([[3, 4], [4, 5], [2, 3], [5, 6], [3, 5]] as const);
  const turnover = rng.step(12_00_000, 34_00_000, 50_000);
  const profit = (turnover * rate) / 100;
  const loss = b * rng.step(5000, 20_000, 1000);
  const shareOfLoss = (loss * a) / b;
  const insuredCharges = profit + shareOfLoss;
  const all = (insuredCharges * b) / a;
  const rent = 2000 * Math.round((insuredCharges * (0.3 + 0.2 * rng.next())) / 2000);
  const interest = 2000 * Math.round(((all - insuredCharges) * (0.4 + 0.2 * rng.next())) / 2000);
  const newRate = rate + points;

  const last = 10_000 * Math.round((turnover * (0.38 + 0.08 * rng.next())) / 10_000);
  const annual = turnover + rng.step(-1_00_000, 1_00_000, 10_000);
  const move = (x: number) => (x * (100 + t)) / 100;
  const needed = (move(annual) * newRate) / 100;
  const policy = policyFor(rng, needed);
  if (!policy) return null;
  const { insured, w } = policy;
  const [extra, otherSaving] = [rng.step(6000, 24_000, 500), rng.step(2000, 9000, 500)];
  const actual = 5000 * Math.round((last * (0.25 + 0.3 * rng.next())) / 5000);
  const short = move(last) - actual;
  const lost = (short * newRate) / 100;
  const saving = savingFor(rng, lost + extra, w);
  if (saving === null) return null;
  const gross = lost + extra - saving;
  const claim = cut(gross, needed, insured);
  if (!clean(all, needed, insured, short, move(last), claim) || all % 100 !== 0) return null;
  if (loss > 0.3 * all || short < 0.25 * last || interest <= 0 || all - insuredCharges - interest <= 0 || rent <= 0 || saving === otherSaving || annual === turnover) return null;
  const firm = pickTrader(rng);

  const checkpoints: Checkpoint[] = [
    { id: 'profit', label: 'Insured gross profit of 2025-26', unit: 'rupees', value: profit, tolerance: 1, look: 'Deduct from the insured charges their share of the net loss.' },
    { id: 'rate', label: 'Rate of gross profit for the claim', unit: 'percent', value: newRate, tolerance: 0.05, look: 'Percentage points are added to the rate of 2025-26.', fromOwn: (own) => ((own.profit ?? 0) / turnover) * 100 + points },
    { id: 'short', label: 'Short sales', unit: 'rupees', value: short, tolerance: 1, look: 'Change the sales of a year ago, not those after the fire.' },
    { id: 'gross', label: 'Claim before average', unit: 'rupees', value: gross, tolerance: 1, look: 'Only one of the two savings concerns the insurer.', fromOwn: (own) => ((own.short ?? 0) * (own.rate ?? 0)) / 100 + extra - saving },
    { id: 'claim', label: 'Claim to be made', unit: 'rupees', value: claim, tolerance: 1, look: 'The new rate and the change in turnover both enter the sum that should be insured.', fromOwn: (own) => cut(own.gross ?? 0, (move(annual) * (own.rate ?? 0)) / 100, insured) },
  ];

  return {
    prompt: {
      text: `${firm} had a net loss in the year ended 31 March 2026. A fire on 1 October 2026 kept sales low until 28 February 2027. The loss of profit policy has an indemnity period of six months. Because of changes in the business since March 2026, the insurer has agreed to raise the rate of gross profit by ${points} percentage points and to ${t > 0 ? 'raise' : 'lower'} the turnover of the earlier period by ${Math.abs(t)}%.\n\nPrepare a statement of the claim for loss of profit. Show how the rate of gross profit is found.`,
      tables: [
        { caption: 'Year ended 31 March 2026', head: ['Particulars', '₹'], rows: [[L.turnover, num(turnover)], [L.loss, num(loss)], [L.rent, num(rent)], [L.pay, num(insuredCharges - rent)], [L.interest, num(interest)], [L.tools, num(all - insuredCharges - interest)]] },
        { caption: 'Other figures', head: ['Particulars of the claim', '₹'], rows: [[D.last, num(last)], [D.actual, num(actual)], [D.annual, num(annual)], [D.extra, num(extra)], [D.insuredSaving, num(saving)], [D.otherSaving, num(otherSaving)], [D.insured, num(insured)]] },
      ],
    },
    conventions: ['The net loss is shared between insured and other standing charges in the ratio of their amounts.', `The change of ${Math.abs(t)}% applies to standard turnover and to annual turnover.`],
    checkpoints,
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Standing charges: insured ${inr(insuredCharges)}, in all ${inr(all)}.`,
          `2. Share of the net loss: ${inr(loss)} × ${num(insuredCharges)} ÷ ${num(all)} = ${inr(shareOfLoss)}.`,
          `3. Rate for 2025-26: ${inr(profit)} ÷ ${inr(turnover)} = ${rate}%. Rate for the claim: ${rate}% + ${points}% = ${newRate}%.`,
          `4. Annual turnover: ${inr(annual)} ${t > 0 ? '+' : '−'} ${Math.abs(t)}% = ${inr(move(annual))}. Sum that should be insured: ${inr(move(annual))} × ${newRate}% = ${inr(needed)}.`,
          '5. Hire of machines is not insured, so the saving in it is left out.',
        ].join('\n'),
      },
      { text: '**Insured gross profit**', tables: [statement('Insured gross profit, year ended 31 March 2026', [['Rent', rent], ['Permanent salaries', insuredCharges - rent], ['Less: Share of net loss', -shareOfLoss], ['**Insured gross profit**', profit]])] },
      { text: '**Short sales**', tables: [statement('Short sales, 1 October 2026 to 28 February 2027', [['Sales of the same months a year ago', last], [`${t > 0 ? 'Add' : 'Less'}: Change of ${Math.abs(t)}%`, move(last) - last], ['**Standard turnover, adjusted**', move(last)], ['Less: Sales after the fire', -actual], ['**Short sales**', short]])] },
      {
        text: `**Claim.** Average applies: ${inr(gross)} × ${num(insured)} ÷ ${num(needed)} = ${inr(claim)}.`,
        tables: [statement('Statement of claim for loss of profit', [[`Gross profit lost: ${num(short)} × ${newRate}%`, lost], ['Add: Extra running cost allowed', extra], ['Less: Saving in rent', -saving], ['**Claim before average**', gross], ['Less: Share not insured', -(gross - claim)], ['**Claim to be made**', claim]])],
      },
    ],
    guide: [
      step(1, `Share of the net loss of ${inr(shareOfLoss)} found and deducted`),
      step(1, `Insured gross profit of ${inr(profit)}, or ${rate}% of turnover`),
      step(0.5, `Rate for the claim of ${newRate}%`),
      step(1, `Standard turnover changed to ${inr(move(last))}`),
      step(1, `Short sales of ${inr(short)} and gross profit lost of ${inr(lost)}`),
      step(1, `Extra cost added and saving in rent deducted: ${inr(gross)}`),
      step(1, `Sum that should be insured of ${inr(needed)}`),
      step(0.5, `Average applied: claim of ${inr(claim)}`),
    ],
    watch: [
      'Do not deduct the whole net loss from the insured charges.',
      'A saving in a charge that is not insured does not lower the claim.',
      'Do not test the extra cost again. The figure given has passed the three tests.',
    ],
  };
}

function verifyLoss(s: DeskSheet): boolean {
  const points = Number(/by (\d+) percentage points/.exec(s.prompt.text)?.[1]);
  const m = /to (raise|lower) the turnover of the earlier period by (\d+)%/.exec(s.prompt.text);
  const k = 1 + ((m?.[1] === 'raise' ? 1 : -1) * Number(m?.[2])) / 100;
  const f = (label: string) => figure(s, label);
  const mine = f(L.rent) + f(L.pay);
  const all = mine + f(L.interest) + f(L.tools);
  const profit = mine * (1 - f(L.loss) / all);
  const share = profit / f(L.turnover) + points / 100;
  const short = f(D.last) * k - f(D.actual);
  const gross = short * share + f(D.extra) - f(D.insuredSaving);
  return agrees(s, { profit, rate: 100 * share, short, gross, claim: gross * Math.min(1, f(D.insured) / (f(D.annual) * k * share)) });
}

export const lossUnit = unitOf(3, 'Claim after a year of net loss', 'Insured gross profit, short sales and a statement of claim', { build: buildLoss, verify: verifyLoss });
