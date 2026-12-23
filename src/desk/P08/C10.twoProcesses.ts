/** C10.d3: two processes in a row, one with an abnormal loss and the other with an abnormal gain. */
import { normalLossUnits, processResult } from '@/engine/costing/process';
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { RATE_SLACK, UNITS_AND_MONEY, account, agrees, clean, figure, inr, num, pickFirm, pickMonth, printed, slack, step, unitOf, type Entry } from './kit';

function draw(rng: Rng) {
  const input = rng.step(4000, 12_000, 1000);
  const [p1, p2] = rng.pick([[5, 10], [10, 5], [4, 5], [10, 8], [5, 4], [8, 10]] as const);
  const gainFirst = rng.bool();
  const [n1, s1, s2] = [normalLossUnits(input, p1), rng.int(4, 12), rng.int(10, 25)];
  const a1 = 50 * rng.int(1, 4);
  const o1 = input - n1 + (gainFirst ? a1 : -a1);
  const n2 = normalLossUnits(o1, p2);
  const a2 = 10 * rng.int(3, 15);
  const o2 = o1 - n2 + (gainFirst ? -a2 : a2);
  const r1 = rng.int(30, 70);
  const r2 = r1 + rng.int(30, 60);
  const cost1 = r1 * (input - n1) + n1 * s1;
  const cost2 = r2 * (o1 - n2) + n2 * s2;
  const price = Math.floor(r1 * 0.45);
  const split = (rest: number, wageShare: number) => {
    const wages = 100 * Math.round((rest * wageShare) / 100);
    const overheads = 100 * Math.round((rest * 0.35) / 100);
    return { wages, overheads, material: rest - wages - overheads };
  };
  const one = split(cost1 - input * price, 0.4);
  const two = split(cost2 - o1 * r1, 0.4);
  if (a1 >= n1 || a2 >= n2 || !clean(n1, n2, one.material, two.material)) return null;
  return {
    input, p1, p2, s1, s2, n1, n2, price, one, two, gainFirst,
    first: processResult({ input, cost: cost1, normalLoss: n1, scrap: s1, output: o1 }),
    second: processResult({ input: o1, cost: cost2, normalLoss: n2, scrap: s2, output: o2 }),
    o1, o2, cost1, cost2,
  };
}

function build(rng: Rng): DeskSheet | null {
  const c = draw(rng);
  if (!c) return null;
  const [firm, month] = [pickFirm(rng), pickMonth(rng)];
  const { first: f, second: g } = c;
  const [u1, u2] = [f.abnormalLoss + f.abnormalGain, g.abnormalLoss + g.abnormalGain];
  const [k1, k2] = c.gainFirst ? (['gain', 'loss'] as const) : (['loss', 'gain'] as const);

  const process = (caption: string, start: Entry, costs: typeof c.one, normal: number, r: typeof f, units: number, kind: 'gain' | 'loss', to: string, output: number) =>
    account(
      caption,
      UNITS_AND_MONEY,
      [start, ['To Direct material', null, costs.material], ['To Direct wages', null, costs.wages], ['To Production overheads', null, costs.overheads], ...(kind === 'gain' ? [['To Abnormal Gain A/c', units, r.abnormalValue] as const] : [])],
      [['By Normal Loss A/c', normal, r.normalScrap], ...(kind === 'loss' ? [['By Abnormal Loss A/c', units, r.abnormalValue] as const] : []), [to, output, r.outputValue]],
    );
  const abnormalNote = (kind: 'gain' | 'loss', expected: number, output: number, units: number, rate: number, value: number) =>
    `Abnormal ${kind}: ${kind === 'gain' ? `${num(output)} − ${num(expected)}` : `${num(expected)} − ${num(output)}`} = ${num(units)} units × ${inr(rate)} = ${inr(value)}.`;
  const added2 = c.two.material + c.two.wages + c.two.overheads;

  const checkpoints: Checkpoint[] = [
    { id: 'rate1', label: 'Process I: cost per good unit', unit: 'rupees', value: f.unitCost, tolerance: RATE_SLACK, look: `Total cost of Process I less the scrap value of ${num(c.n1)} units, divided by the expected output of ${num(f.expectedOutput)} units.` },
    { id: 'abnormal1', label: `Process I: value of the abnormal ${k1}`, unit: 'rupees', value: f.abnormalValue, tolerance: slack(u1), look: `Compare the output with the expected output, then multiply the ${num(u1)} units by the cost per good unit.`, fromOwn: (own) => u1 * (own.rate1 ?? 0) },
    { id: 'transfer', label: 'Cost transferred to Process II', unit: 'rupees', value: f.outputValue, tolerance: slack(c.o1), look: 'Actual good output of Process I at its cost per good unit.', fromOwn: (own) => c.o1 * (own.rate1 ?? 0) },
    {
      id: 'rate2', label: 'Process II: cost per good unit', unit: 'rupees', value: g.unitCost, tolerance: RATE_SLACK,
      look: `The cost brought from Process I is part of the total. The normal loss is ${c.p2}% of the ${num(c.o1)} units received.`,
      fromOwn: (own) => ((own.transfer ?? 0) + added2 - g.normalScrap) / g.expectedOutput,
    },
    { id: 'abnormal2', label: `Process II: value of the abnormal ${k2}`, unit: 'rupees', value: g.abnormalValue, tolerance: slack(u2), look: `Multiply the ${num(u2)} units by the cost per good unit of Process II.`, fromOwn: (own) => u2 * (own.rate2 ?? 0) },
    { id: 'finished', label: 'Cost transferred to finished stock', unit: 'rupees', value: g.outputValue, tolerance: slack(c.o2), look: 'Actual output of Process II at its own cost per good unit.', fromOwn: (own) => c.o2 * (own.rate2 ?? 0) },
  ];

  return {
    prompt: {
      text: `The product of ${firm} passes through two processes and then goes to finished stock. In ${month}, ${num(c.input)} units were introduced in Process I at ${inr(c.price)} each. The whole good output of Process I was transferred to Process II. Other figures are given below.\n\nPrepare the accounts of Process I and Process II. Show your working notes.`,
      tables: [
        {
          head: ['Particulars', 'Process I', 'Process II'],
          rows: [
            ['Direct material', inr(c.one.material), inr(c.two.material)],
            ['Direct wages', inr(c.one.wages), inr(c.two.wages)],
            ['Production overheads', inr(c.one.overheads), inr(c.two.overheads)],
            ['Normal loss', `${c.p1}%`, `${c.p2}%`],
            ['Scrap value of a lost unit', inr(c.s1), inr(c.s2)],
            ['Good output', `${num(c.o1)} units`, `${num(c.o2)} units`],
          ],
        },
      ],
    },
    conventions: [
      'The normal loss of each process is a percentage of the units that enter it.',
      'Output is transferred at cost.',
      'No work was in progress at the beginning or the end of the month.',
      'The Normal Loss, Abnormal Loss and Abnormal Gain Accounts are not asked for.',
    ],
    checkpoints,
    answer: [
      {
        text: [
          '**Working notes: Process I**',
          `1. Total cost: ${inr(c.input * c.price)} + ${inr(c.one.material)} + ${inr(c.one.wages)} + ${inr(c.one.overheads)} = ${inr(c.cost1)}.`,
          `2. Normal loss: ${num(c.input)} × ${c.p1}% = ${num(c.n1)} units; scrap ${num(c.n1)} × ${inr(c.s1)} = ${inr(f.normalScrap)}.`,
          `3. Cost per good unit: (${inr(c.cost1)} − ${inr(f.normalScrap)}) ÷ ${num(f.expectedOutput)} = ${inr(f.unitCost)}.`,
          `4. ${abnormalNote(k1, f.expectedOutput, c.o1, u1, f.unitCost, f.abnormalValue)}`,
          `5. Transferred to Process II: ${num(c.o1)} × ${inr(f.unitCost)} = ${inr(f.outputValue)}.`,
        ].join('\n'),
        tables: [process('Process I Account', ['To Units introduced', c.input, c.input * c.price], c.one, c.n1, f, u1, k1, 'By Process II A/c', c.o1)],
      },
      {
        text: [
          '**Working notes: Process II**',
          `1. Total cost: ${inr(f.outputValue)} + ${inr(c.two.material)} + ${inr(c.two.wages)} + ${inr(c.two.overheads)} = ${inr(c.cost2)}.`,
          `2. Normal loss: ${num(c.o1)} × ${c.p2}% = ${num(c.n2)} units; scrap ${num(c.n2)} × ${inr(c.s2)} = ${inr(g.normalScrap)}.`,
          `3. Cost per good unit: (${inr(c.cost2)} − ${inr(g.normalScrap)}) ÷ ${num(g.expectedOutput)} = ${inr(g.unitCost)}.`,
          `4. ${abnormalNote(k2, g.expectedOutput, c.o2, u2, g.unitCost, g.abnormalValue)}`,
          `5. Transferred to finished stock: ${num(c.o2)} × ${inr(g.unitCost)} = ${inr(g.outputValue)}.`,
        ].join('\n'),
        tables: [process('Process II Account', ['To Process I A/c', c.o1, f.outputValue], c.two, c.n2, g, u2, k2, 'By Finished Stock A/c', c.o2)],
      },
    ],
    guide: [
      step(0.5, `Process I: units introduced and the three other costs debited, ${inr(c.cost1)} in all`),
      step(0.5, `Process I: normal loss of ${num(c.n1)} units credited at ${inr(f.normalScrap)}`),
      step(1, `Process I: cost per good unit of ${inr(f.unitCost)}, with its working`),
      step(0.5, `Process I: abnormal ${k1} of ${num(u1)} units at ${inr(f.abnormalValue)}, on the ${k1 === 'gain' ? 'debit' : 'credit'} side`),
      step(0.5, `Process I: output of ${num(c.o1)} units transferred at ${inr(f.outputValue)}`),
      step(0.5, 'Process II: the units and cost from Process I debited, with the costs added'),
      step(0.5, `Process II: normal loss worked on the units received, ${num(c.n2)} units at ${inr(g.normalScrap)}`),
      step(1, `Process II: cost per good unit of ${inr(g.unitCost)}, with its working`),
      step(0.5, `Process II: abnormal ${k2} of ${num(u2)} units found`),
      step(0.5, `Process II: that ${k2} valued at ${inr(g.abnormalValue)}, on the ${k2 === 'gain' ? 'debit' : 'credit'} side`),
      step(0.5, `Process II: output transferred to finished stock at ${inr(g.outputValue)}`),
      step(0.5, 'Both accounts totalled, with the two sides agreeing in units and in rupees'),
    ],
    watch: [
      `The normal loss of Process II is worked on the ${num(c.o1)} units it receives, not on the units first introduced.`,
      'Transfer the **actual** output of Process I, not its expected output.',
      'An abnormal loss is credited and an abnormal gain is debited. Both appear in this question.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const start = /([\d,]+) units were introduced in Process I at ₹ ([\d,]+)/.exec(s.prompt.text);
  const n = (x: string | undefined) => Number((x ?? '').replace(/,/g, ''));
  const run = (col: number, units: number, brought: number) => {
    const at = (label: string) => figure(s, label, col);
    const spent = brought + at('Direct material') + at('Direct wages') + at('Production overheads');
    const lost = (units * at('Normal loss')) / 100;
    const [output] = printed(s, 'Good output', col) as [number];
    const net = spent - lost * at('Scrap value of a lost unit');
    const value = (net * output) / (units - lost);
    return { output, value, rate: value / output, abnormal: Math.abs(net - value) };
  };
  const units = n(start?.[1]);
  const one = run(1, units, units * n(start?.[2]));
  const two = run(2, one.output, one.value);
  return agrees(s, { rate1: one.rate, abnormal1: one.abnormal, transfer: one.value, rate2: two.rate, abnormal2: two.abnormal, finished: two.value });
}

export const twoProcessesUnit = unitOf(3, 'Two processes in a row', 'Two process accounts with their working notes', { build, verify });
