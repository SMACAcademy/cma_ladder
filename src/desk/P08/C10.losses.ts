/** C10.d1 and C10.d2: one process with a normal loss and scrap, first with an abnormal loss, then with an abnormal gain. */
import { normalLossUnits, processResult } from '@/engine/costing/process';
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { RATE_SLACK, UNITS_AND_MONEY, account, agrees, clean, figure, inr, num, pickFirm, pickMonth, printed, slack, step, unitOf, type Entry } from './kit';

type Kind = 'loss' | 'gain';

function draw(rng: Rng, kind: Kind) {
  const input = rng.step(2000, 9000, 500);
  const pct = rng.pick([4, 5, 8, 10]);
  const normal = normalLossUnits(input, pct);
  const [rate, scrap] = [rng.int(48, 140), rng.int(6, 24)];
  const abnormal = 10 * rng.int(2, Math.max(2, Math.floor(normal / 25)));
  const output = input - normal + (kind === 'gain' ? abnormal : -abnormal);
  const price = Math.floor(rate * (0.4 + 0.1 * rng.next()));
  const cost = rate * (input - normal) + normal * scrap;
  const ohPct = rng.pick([50, 60, 80, 120, 150]);
  // Wages and the overheads on them take most of what is left; other material takes the rest.
  const wages = 500 * Math.floor(((cost - input * price) * 0.8) / (1 + ohPct / 100) / 500);
  const overheads = (wages * ohPct) / 100;
  const material = cost - input * price - wages - overheads;
  if (abnormal >= normal || !clean(normal, wages, overheads, material) || material < 5000) return null;
  return { input, pct, normal, scrap, output, price, cost, ohPct, wages, overheads, material, r: processResult({ input, cost, normalLoss: normal, scrap, output }) };
}

function build(rng: Rng, kind: Kind): DeskSheet | null {
  const c = draw(rng, kind);
  if (!c) return null;
  const { r } = c;
  const [firm, month] = [pickFirm(rng), pickMonth(rng)];
  const gain = kind === 'gain';
  const units = r.abnormalLoss + r.abnormalGain;
  const lost = c.input - c.output;
  const name = gain ? 'abnormal gain' : 'abnormal loss';

  const debit: Entry[] = [
    ['To Units introduced', c.input, c.input * c.price],
    ['To Other material', null, c.material],
    ['To Direct wages', null, c.wages],
    ['To Production overheads', null, c.overheads],
    ...(gain ? [['To Abnormal Gain A/c', units, r.abnormalValue] as const] : []),
  ];
  const credit: Entry[] = [
    ['By Normal Loss A/c', c.normal, r.normalScrap],
    ...(gain ? [] : [['By Abnormal Loss A/c', units, r.abnormalValue] as const]),
    ['By Finished Stock A/c', c.output, r.outputValue],
  ];

  const checkpoints: Checkpoint[] = [
    { id: 'normal', label: 'Normal loss', unit: 'units', value: c.normal, tolerance: 0, look: `Take ${c.pct}% of the units introduced, not of the output.` },
    {
      id: 'rate', label: 'Cost per good unit', unit: 'rupees', value: r.unitCost, tolerance: RATE_SLACK,
      look: 'Take the scrap value of the normal loss off the total cost, then divide by the expected output (units introduced less normal loss). Check that the overheads were worked out from the wages.',
      fromOwn: (own) => (c.cost - (own.normal ?? 0) * c.scrap) / (c.input - (own.normal ?? 0)),
    },
    {
      id: 'units', label: `Units of ${name}`, unit: 'units', value: units, tolerance: 0,
      look: gain ? 'Actual output less expected output.' : 'Expected output less actual output.',
      fromOwn: (own) => Math.abs(c.input - (own.normal ?? 0) - c.output),
    },
    {
      id: 'value', label: `Value of the ${name} in the process account`, unit: 'rupees', value: r.abnormalValue, tolerance: slack(units),
      look: 'Multiply the units by the cost per good unit. Scrap value is not taken off here.',
      fromOwn: (own) => (own.units ?? 0) * (own.rate ?? 0),
    },
    {
      id: 'output', label: 'Value of good output', unit: 'rupees', value: r.outputValue, tolerance: slack(c.output),
      look: 'Multiply the actual output by the cost per good unit.',
      fromOwn: (own) => c.output * (own.rate ?? 0),
    },
    {
      id: 'net', label: `Transferred to the Costing Profit and Loss Account from the ${gain ? 'Abnormal Gain' : 'Abnormal Loss'} Account`, unit: 'rupees', value: r.abnormalNet, tolerance: slack(units),
      look: gain ? 'Take off the scrap sales given up on the units gained.' : 'Take off the scrap money received for the abnormal units.',
      fromOwn: (own) => (own.value ?? 0) - (own.units ?? 0) * c.scrap,
    },
  ];

  const notes = [
    '**Working notes**',
    `1. Production overheads: ${c.ohPct}% of ${inr(c.wages)} = ${inr(c.overheads)}.`,
    `2. Total cost: ${inr(c.input * c.price)} + ${inr(c.material)} + ${inr(c.wages)} + ${inr(c.overheads)} = ${inr(c.cost)}.`,
    `3. Normal loss: ${num(c.input)} × ${c.pct}% = ${num(c.normal)} units. Scrap value: ${num(c.normal)} × ${inr(c.scrap)} = ${inr(r.normalScrap)}.`,
    `4. Cost per good unit: (${inr(c.cost)} − ${inr(r.normalScrap)}) ÷ (${num(c.input)} − ${num(c.normal)}) = ${inr(c.cost - r.normalScrap)} ÷ ${num(r.expectedOutput)} = ${inr(r.unitCost)}.`,
    gain
      ? `5. Abnormal gain: ${num(c.output)} − ${num(r.expectedOutput)} = ${num(units)} units × ${inr(r.unitCost)} = ${inr(r.abnormalValue)}.`
      : `5. Abnormal loss: ${num(r.expectedOutput)} − ${num(c.output)} = ${num(units)} units × ${inr(r.unitCost)} = ${inr(r.abnormalValue)}.`,
    `6. Good output: ${num(c.output)} × ${inr(r.unitCost)} = ${inr(r.outputValue)}.`,
    ...(gain ? [`7. Units really lost and sold: ${num(c.input)} − ${num(c.output)} = ${num(lost)} units × ${inr(c.scrap)} = ${inr(r.scrapReceived)}.`] : []),
  ].join('\n');

  const abnormalAccount = gain
    ? account('Abnormal Gain Account', UNITS_AND_MONEY, [['To Normal Loss A/c (scrap given up)', units, units * c.scrap], ['To Costing Profit and Loss A/c', null, r.abnormalNet]], [['By Process A/c', units, r.abnormalValue]])
    : account('Abnormal Loss Account', UNITS_AND_MONEY, [['To Process A/c', units, r.abnormalValue]], [['By Bank A/c (scrap sold)', units, units * c.scrap], ['By Costing Profit and Loss A/c', null, r.abnormalNet]]);
  const normalAccount = account('Normal Loss Account', UNITS_AND_MONEY, [['To Process A/c', c.normal, r.normalScrap]], [['By Bank A/c (scrap sold)', lost, r.scrapReceived], ['By Abnormal Gain A/c', units, units * c.scrap]]);

  const common = [
    step(0.5, `Overheads worked out as ${inr(c.overheads)}`),
    step(1, `Debit side of the process account: units introduced, other material, wages and overheads, ${inr(c.cost)} in all`),
    step(0.5, `Normal loss of ${num(c.normal)} units in the units column of the credit side`),
    step(0.5, `Normal loss credited at scrap value, ${inr(r.normalScrap)}`),
    step(1, `Cost per good unit of ${inr(r.unitCost)}, with the scrap value taken off and the expected output as divisor`),
    step(0.5, `${gain ? 'Abnormal gain' : 'Abnormal loss'} of ${num(units)} units found`),
    step(0.5, `${gain ? 'Abnormal gain debited' : 'Abnormal loss credited'} to the process account at the cost per good unit, ${inr(r.abnormalValue)}`),
    step(0.5, `Good output credited at the same rate, ${inr(r.outputValue)}`),
    step(0.5, 'Process account totalled, with both sides agreeing in units and in rupees'),
  ];

  return {
    prompt: {
      text: `${firm} makes one product in a single process. The figures for ${month} are given below. All lost units were sold as scrap for cash.\n\nPrepare:\n(a) the Process Account${gain ? ',\n(b) the Normal Loss Account, and\n(c) the Abnormal Gain Account.' : ', and\n(b) the Abnormal Loss Account.'}\nShow your working notes.`,
      tables: [
        {
          head: ['Particulars', 'Details'],
          rows: [
            ['Units introduced', `${num(c.input)} units at ${inr(c.price)} each`],
            ['Other material', inr(c.material)],
            ['Direct wages', inr(c.wages)],
            ['Production overheads', `${c.ohPct}% of direct wages`],
            ['Normal loss', `${c.pct}% of the units introduced`],
            ['Scrap value of a lost unit', inr(c.scrap)],
            ['Good output, sent to finished stock', `${num(c.output)} units`],
          ],
        },
      ],
    },
    conventions: [
      'No work was in progress at the beginning or the end of the month.',
      'Normal and abnormal lost units sell at the same scrap value.',
      'The scrap value of the normal loss is credited to the process account.',
    ],
    checkpoints,
    answer: [
      { text: notes },
      { text: `**(a) Process Account for ${month}**`, tables: [account('Process Account', UNITS_AND_MONEY, debit, credit)] },
      ...(gain ? [{ text: '**(b) Normal Loss Account**', tables: [normalAccount] }, { text: '**(c) Abnormal Gain Account**', tables: [abnormalAccount] }] : [{ text: '**(b) Abnormal Loss Account**', tables: [abnormalAccount] }]),
    ],
    guide: gain
      ? [
          ...common,
          step(0.5, `Normal Loss Account: scrap money taken on the ${num(lost)} units really lost, ${inr(r.scrapReceived)}`),
          step(0.5, `Scrap given up, ${inr(units * c.scrap)}, debited to Abnormal Gain and credited to Normal Loss`),
          step(0.5, `Balance of the Abnormal Gain Account, ${inr(r.abnormalNet)}, taken to the Costing Profit and Loss Account`),
        ]
      : [
          ...common,
          step(0.5, `Abnormal Loss Account debited with ${inr(r.abnormalValue)} from the process account`),
          step(0.5, `Scrap money of ${inr(units * c.scrap)} credited to the Abnormal Loss Account, not to the process`),
          step(0.5, `Balance of ${inr(r.abnormalNet)} taken to the Costing Profit and Loss Account`),
        ],
    watch: gain
      ? [
          'The abnormal gain goes on the **debit** side of the process account, though it is a gain.',
          'The process is credited with the scrap value of the **whole** normal loss, even though fewer units were lost.',
          'The gain is not the full value of the units: the scrap that was never there to sell comes off it.',
        ]
      : [
          'Divide by the **expected** output, not by the actual output.',
          'Value the abnormal loss at the cost per good unit in the process account. Its scrap money belongs in the Abnormal Loss Account.',
          'Total the units column as well as the money column: it shows a wrong loss at once.',
        ],
  };
}

/** Shares the net cost between good output and abnormal units, straight from the printed table. */
function verify(s: DeskSheet, kind: Kind): boolean {
  const [input = NaN, price = NaN] = printed(s, 'Units introduced');
  const wages = figure(s, 'Direct wages');
  const spent = input * price + figure(s, 'Other material') + wages * (1 + figure(s, 'Production overheads') / 100);
  const [normal, scrap, output] = [(input / 100) * figure(s, 'Normal loss'), figure(s, 'Scrap value of a lost unit'), figure(s, 'Good output, sent to finished stock')];
  const net = spent - normal * scrap;
  const value = (net / (input - normal)) * output;
  const difference = net - value;
  const units = input - normal - output;
  if (kind === 'gain' ? units >= 0 : units <= 0) return false;
  const sign = kind === 'gain' ? -1 : 1;
  return agrees(s, { normal, rate: value / output, units: sign * units, value: sign * difference, output: value, net: sign * (difference - units * scrap) });
}

export const abnormalLossUnit = unitOf(1, 'Process account with an abnormal loss', 'A process account, an abnormal loss account and the working notes', {
  build: (rng) => build(rng, 'loss'),
  verify: (s) => verify(s, 'loss'),
});

export const abnormalGainUnit = unitOf(2, 'Process account with an abnormal gain', 'A process account, a normal loss account and an abnormal gain account', {
  build: (rng) => build(rng, 'gain'),
  verify: (s) => verify(s, 'gain'),
});
