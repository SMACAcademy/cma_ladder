/** V06.d3: the UNIDO stages in figures. Who gains, what the gains do to savings, and weights for income. */
import type { Rng } from '@/generators/rng';
import { toDecimals } from '@/engine/math/round';
import { valueOfSaving, weightAdjustment } from '@/engine/investment/social';
import type { DeskSheet } from '../types';
import { at, grab, signed, sum, tidy } from '../P11/finance.kit';
import { amount, patient } from '../P16/K16.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const LAKH = 1_00_000;
const CASTS = [
  { firm: 'Kamadhenu Feeds Ltd', thing: 'a plant for cattle feed', near: 'Families downwind' }, { firm: 'Ikshu Ethanol Ltd', thing: 'a distillery for fuel alcohol', near: 'Farmers along the stream' }, { firm: 'Vanshi Bamboo Ltd', thing: 'a bamboo board plant', near: 'Bamboo cutters who lose their trade' },
  { firm: 'Lavanya Salt Ltd', thing: 'a salt refinery', near: 'Fishing families at the creek' }, { firm: 'Dhruva Lime Ltd', thing: 'a lime kiln', near: 'Families near the kiln' }, { firm: 'Makhana Foods Ltd', thing: 'a food plant in a poor district', near: 'Small sellers in the old market' },
] as const;
/** Yield, share invested again and social rate that give a worth of a rupee saved with two decimals. */
const WORTHS = [[15, 40, 10], [12, 25, 9], [15, 20, 11], [16, 25, 10], [14, 50, 12], [20, 30, 13], [15, 40, 12], [16, 50, 13], [12, 50, 10], [10, 40, 9]] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const [r, a, k] = rng.pick(WORTHS);
  const worth = tidy(valueOfSaving(r, a / 100, k));
  const owners = rng.step(-90, 160, 10) * LAKH;
  const state = rng.step(60, 180, 10) * LAKH;
  const workers = rng.step(50, 200, 10) * LAKH;
  const others = -rng.step(20, 140, 10) * LAKH;
  const groups = [
    { who: 'Owners of the firm', gain: owners, saves: rng.pick([40, 50, 60]), weight: rng.pick([0.6, 0.7, 0.8]) },
    { who: 'The State (taxes and duty)', gain: state, saves: rng.pick([50, 60, 70]), weight: 1 },
    { who: 'Unskilled workers', gain: workers, saves: rng.pick([5, 10]), weight: rng.pick([1.3, 1.4, 1.5]) },
    { who: c.near, gain: others, saves: 10, weight: rng.pick([1.4, 1.5, 1.6]) },
  ];
  const economic = sum(groups.map((g) => g.gain));
  const saved = sum(groups.map((g) => (g.gain * g.saves) / 100));
  const saving = tidy(saved * (worth - 1));
  const income = tidy(weightAdjustment(groups));
  const total = tidy(economic + saving + income);
  if (owners === 0 || Math.abs(economic) < 10 * LAKH || saved < 10 * LAKH || Math.abs(income) < 4 * LAKH || Math.abs(total) < 8 * LAKH || !clean(Math.abs(economic), saved, saving, Math.abs(income), Math.abs(total))) return null;
  // Cases in which the later stages turn the result round are the most telling; the others stay in too.
  if (economic * total > 0 && rng.int(1, 3) > 1) return null;
  const turned = economic * total < 0;
  const good = total > 0;
  const w = (x: number) => toDecimals(x, 2);
  const net = tidy(k - (a * r) / 100);
  return {
    prompt: {
      text: `${c.firm} plans ${c.thing}. The planners appraise it by the UNIDO approach. They have listed what each group gains or loses by the project, as present values at shadow prices. All effects on people in the country are in the table.\n\nIn this country, a rupee invested yields ${r}% a year for good. ${a}% of the yield is invested again, and the rest is consumed. The social rate of discount is ${k}%.\n\n(a) What is the net present value at market prices (first stage) and at shadow prices (second stage)?\n(b) What is a rupee of savings worth in consumption? Find the effect of the project on savings, and the adjustment of the third stage.\n(c) Find the adjustment for the distribution of income (fourth stage) and the value after this stage.\n(d) What do you report to the ministry? Which stage would come next, and does it matter here?`,
      tables: [{ caption: 'Gains and losses by group', head: ['Group', 'Net gain (₹)', 'Part of it that is saved', 'Weight for income'], rows: groups.map((g) => [g.who, g.gain < 0 ? `(${num(-g.gain)})` : num(g.gain), `${g.saves}%`, String(g.weight)]) }],
    },
    conventions: ['The gain of the owners is the net present value of the firm at market prices. Brackets show a loss. A group that loses also saves less, by the same part.', 'Third stage: change in savings × (worth of a rupee saved − 1). Fourth stage: gain of each group × (weight − 1).'],
    checkpoints: [
      amount('economic', 'Size of the net present value at shadow prices (without sign)', Math.abs(economic), 'It is the sum of what all groups gain and lose.'),
      amount('saved', 'Change in savings', saved, 'Gain of each group × the part that it saves. Losses lower savings.'),
      amount('saving', 'Adjustment for savings (third stage)', saving, 'Only the premium above 1 is new.', (o) => tidy((o.saved ?? 0) * (worth - 1))),
      amount('income', 'Size of the adjustment for income (fourth stage, without sign)', Math.abs(income), 'Weights below 1 take value away. For a group that loses, a weight above 1 makes the loss larger.'),
      amount('total', 'Size of the value after the fourth stage (without sign)', Math.abs(total), 'Add the two adjustments to the result at shadow prices, each with its sign.', (o) => Math.abs(tidy(Math.sign(economic) * (o.economic ?? 0) + (o.saving ?? 0) + Math.sign(income) * (o.income ?? 0)))),
    ],
    answer: [
      { text: `**(a) First and second stage**\nFirst stage, at market prices: what the owners gain, **${signed(owners)}**.\nSecond stage, at shadow prices: the sum over all groups, ${groups.map((g, i) => `${g.gain < 0 ? '− ' : i ? '+ ' : ''}${num(Math.abs(g.gain))}`).join(' ')} = **${signed(economic)}**.` },
      {
        text: `**(b) Third stage: savings**\nOf a yield of ${r}%, ${tidy(((100 - a) * r) / 100)}% is consumed, and this flow grows by ${tidy((a * r) / 100)}% a year. Worth of ₹ 1 saved: ${tidy(((100 - a) * r) / 100)} ÷ (${k} − ${tidy((a * r) / 100)}) = ${tidy(((100 - a) * r) / 100)} ÷ ${net} = ₹ ${w(worth)}.`,
        tables: [{ caption: 'Both adjustments (₹)', head: ['Group', 'Net gain', 'Saved', 'Weight − 1', 'Adjustment for income'], rows: [...groups.map((g) => [g.who, bracket(g.gain), bracket(tidy((g.gain * g.saves) / 100)), g.weight === 1 ? '0' : signedDecimal(tidy(g.weight - 1)), bracket(tidy(g.gain * (g.weight - 1)))]), ['**Total**', `**${bracket(economic)}**`, `**${bracket(saved)}**`, '', `**${bracket(income)}**`].map((x) => x || 'n/a')] }],
      },
      { text: `Savings rise by **${inr(saved)}**. Adjustment: ${num(saved)} × (${w(worth)} − 1) = **${inr(saving)}**.` },
      { text: `**(c) Fourth stage: income**\nThe adjustment is **${signed(income)}**. Value after this stage: ${signed(economic)} + ${inr(saving)} ${income < 0 ? '−' : '+'} ${inr(Math.abs(income))} = **${signed(total)}**.` },
      {
        text: [
          '**(d) Report**',
          turned
            ? `**The two later stages turn the result round**, from ${signed(economic)} to ${signed(total)}. The project ${good ? 'is worth doing' : 'is not worth doing'} only if the ministry shares the views behind the premium on savings and the weights. Show both figures and let it decide openly.`
            : `**The project ${good ? 'is worth doing' : 'should be left'}** by the second stage and also after the fourth. The premium and the weights change the size of the result, but not its sign. This makes the advice robust.`,
          `The ministry should also see who loses: ${c.near.charAt(0).toLowerCase()}${c.near.slice(1)}, by ${inr(-others)}. A payment to them could be a condition.`,
          `**Next stage:** merit and demerit goods. The product here is an ordinary good, so there is no reason to value it above or below what buyers pay.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `First stage ${signed(owners)}, second stage ${signed(economic)} as the sum of all groups`),
      step(1, `Worth of a rupee saved: ₹ ${w(worth)}`),
      step(1, `Change in savings of ${inr(saved)}, with losses taken off`),
      step(1, `Third stage with the premium only: ${inr(saving)}`),
      step(1, `Fourth stage: ${signed(income)}, with the right signs`),
      step(0.5, `Value of ${signed(total)} after the fourth stage`),
      step(1, turned ? 'Report says that judgements turn the result, and shows both figures' : 'Report says that the sign holds through the stages'),
      step(0.5, 'Fifth stage named, and why it changes nothing here'),
    ],
    watch: [
      'Savings and gains are in the second stage with a weight of 1. Add only what goes beyond it.',
      'For a group that loses, a high weight makes the result worse.',
      'Do not hide weights in one final figure. The reader should see what each stage does.',
    ],
  };
}
const bracket = (x: number): string => (x < 0 ? `(${num(-x)})` : num(x));
const signedDecimal = (x: number): string => (x < 0 ? `−${-x}` : String(x));

function verify(s: DeskSheet): boolean {
  const read = (x: string | undefined) => { const n = Number((x ?? '').replace(/[(),%]/g, '')); return x?.startsWith('(') ? -n : n; };
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map(read));
  const [r, a, k] = [grab(s, /yields (\d+)% a year/) / 100, grab(s, /good\. (\d+)% of the yield/) / 100, grab(s, /discount is (\d+)%/) / 100];
  const worth = ((1 - a) * r) / (k - a * r);
  const economic = sum(rows.map((x) => at(x, 0)));
  const saved = sum(rows.map((x) => (at(x, 0) * at(x, 1)) / 100));
  const weightedSum = sum(rows.map((x) => at(x, 0) * at(x, 2)));
  const total = weightedSum + saved * (worth - 1);
  return (s.answer[4]?.text ?? '').includes(economic * total < 0 ? 'turn the result round' : 'robust') && agrees(s, { economic: Math.abs(economic), saved, saving: saved * (worth - 1), income: Math.abs(weightedSum - economic), total: Math.abs(total) });
}

export const stagesUnit = unitsFor('V06')(3, 'Who gains, who saves?', 'The stages of the UNIDO approach in figures: shadow prices, savings, income, and a report', { build: patient(build, 1500), verify });
