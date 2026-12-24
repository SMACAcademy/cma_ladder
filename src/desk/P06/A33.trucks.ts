/** A33.d2: trucks at cost with a provision, one lost in an accident with an insurance claim, and a replacement. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { firstDay, grab, lastDay, line, listed, money, pickTrader, statement, words } from './A29.kit';
import { account, agrees, clean, inr, step, unitsFor } from './kit';

const HELD: Record<string, number> = { '30 June': 3, '30 September': 6, '31 December': 9 };

function build(rng: Rng): DeskSheet | null {
  const rate = rng.pick([10, 15, 20]);
  const count = rng.pick([3, 4, 5]);
  const cost = rng.step(4_00_000, 8_00_000, 40_000);
  const k = rng.pick([3, 6, 9]);
  const years = rng.pick([2, 3]);
  const yearly = (cost * rate) / 100;
  const part = (yearly * k) / 12;
  const opening = count * yearly * years;
  const gone = yearly * years + part;
  const scrap = rng.step(12_000, 40_000, 2000);
  const loss = rng.step(20_000, 80_000, 2000);
  const claim = cost - gone - scrap - loss;
  const next = cost + rng.step(80_000, 1_60_000, 40_000);
  const nextDep = (next * rate * (12 - k)) / 1200;
  const kept = (count - 1) * yearly;
  const charge = kept + part + nextDep;
  const closing = opening + charge - gone;
  if (!clean(yearly, part, nextDep, claim) || claim < 80_000 || new Set([gone, loss, charge, closing, opening]).size < 5) return null;
  const [day, buy] = [lastDay(k, 2025), firstDay(12 - k, 2025)];
  const firm = pickTrader(rng);
  return {
    prompt: {
      text: `${firm} bought ${count} trucks on 1 April ${2025 - years} for ${inr(cost)} each. The Trucks Account is kept at cost, with a Provision for Depreciation Account. The events below belong to the year ended 31 March 2026.\n\nPrepare for this year the Trucks Account, the Provision for Depreciation Account and the Truck Disposal Account.`,
      tables: [
        listed(['Date', 'Event'], [
          [day, `One truck was destroyed in an accident. The wreck was sold for ${inr(scrap)} in cash. The insurance company admitted a claim of ${inr(claim)}.`],
          [buy, `A new truck was bought on credit for ${inr(next)}.`],
        ]),
      ],
    },
    conventions: [`Depreciation is ${rate}% a year on cost, for the months in use. All depreciation passes through the provision. The claim has not been received by the year end.`],
    checkpoints: [
      money('opening', 'Provision on 1 April 2025', opening, `${count} trucks for ${years} full years.`),
      money('gone', 'Depreciation charged on the lost truck in all', gone, `${years} years, and ${k} months of this year.`),
      money('loss', 'Loss on the truck', loss, 'Its cost, less its depreciation, the wreck and the claim.', (o) => cost - (o.gone ?? 0) - scrap - claim),
      money('charge', 'Depreciation of the year', charge, 'The trucks kept, the lost truck until the accident, and the new truck.'),
      money('closing', 'Provision on 31 March 2026', closing, 'Opening provision and the charge, less what belongs to the lost truck.', (o) => (o.opening ?? 0) + (o.charge ?? 0) - (o.gone ?? 0)),
    ],
    answer: [
      {
        text: '**1. Depreciation of the year**',
        tables: [
          statement('Year ended 31 March 2026', [
            [`${count - 1} trucks kept, 12 months`, kept],
            [`Lost truck, ${k} months`, part],
            [`New truck, ${12 - k} months`, nextDep],
            ['**Total**', charge],
          ]),
        ],
      },
      {
        text: '**2. Ledger accounts**',
        tables: [
          account('Trucks Account', ['₹'], [['1 April 2025 To Balance b/d', count * cost], [`${buy} To Supplier of the truck A/c`, next]], [[`${day} By Truck Disposal A/c`, cost], ['31 March 2026 By Balance c/d', (count - 1) * cost + next]]),
          account('Provision for Depreciation Account', ['₹'], [[`${day} To Truck Disposal A/c`, gone], ['31 March 2026 To Balance c/d', closing]], [['1 April 2025 By Balance b/d', opening], [`${day} By Depreciation A/c (lost truck)`, part], ['31 March 2026 By Depreciation A/c', kept + nextDep]]),
          account('Truck Disposal Account', ['₹'], [[`${day} To Trucks A/c`, cost]], [[`${day} By Provision for Depreciation A/c`, gone], [`${day} By Cash A/c (wreck)`, scrap], [`${day} By Insurance Company A/c`, claim], ['31 March 2026 By Profit and Loss A/c (loss)', loss]]),
        ],
      },
      {
        text: `**3. Workings**\n- Provision on 1 April 2025: ${count} × ${inr(cost)} × ${rate}% × ${years} years = ${inr(opening)}.\n- Lost truck: ${years} × ${inr(yearly)} + ${inr(part)} = ${inr(gone)}.\n- The claim of ${inr(claim)} is due from the Insurance Company on 31 March 2026 and is shown among the assets.`,
      },
    ],
    guide: [
      step(1, `Opening provision of ${inr(opening)}`),
      step(1, `Depreciation on the lost truck up to the accident, ${inr(gone)} in all, moved to the disposal account`),
      step(1, `Trucks Account that takes out the lost truck at its cost of ${inr(cost)}`),
      step(1, `Claim and price of the wreck credited to the disposal account`),
      step(1, `Loss of ${inr(loss)} carried to the Profit and Loss Account`),
      step(1, `Depreciation of the year of ${inr(charge)}, with ${12 - k} months on the new truck`),
      step(1, `Closing provision of ${inr(closing)}, and trucks at cost carried down`),
    ],
    watch: [
      'The Trucks Account shows cost only. No depreciation is entered there.',
      'The new truck is recorded at its own price. The claim is not deducted from it.',
      'Record the claim when it is admitted, even if the money comes later.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const count = grab(s, /bought (\d) trucks/);
  const years = 2025 - grab(s, /on 1 April (\d{4}) for/);
  const cost = grab(s, /for ₹ ([\d,]+) each/);
  const f = Number(words(s, /is (\d+)% a year/)) / 100;
  const [first, second] = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r[0] ?? '') as [string, string];
  const held = HELD[first.split(' ').slice(0, 2).join(' ')] as number;
  const [scrap, claim] = line(s, first) as [number, number];
  const next = line(s, second)[0] as number;
  const gone = cost * f * (years + held / 12);
  const nextDep = next * f * (1 - held / 12);
  // At the end the provision belongs to the trucks kept, each one year older, and to the new truck.
  const closing = (count - 1) * cost * f * (years + 1) + nextDep;
  const round = (x: number) => Math.round(x * 100) / 100;
  return agrees(s, { opening: round(count * cost * f * years), gone: round(gone), loss: round(cost - gone - scrap - claim), charge: round((count - 1) * cost * f + (cost * f * held) / 12 + nextDep), closing: round(closing) });
}

export const trucksUnit = unitsFor('A33')(2, 'A truck lost in an accident', 'Asset at cost, provision and disposal accounts, with an insurance claim', { build, verify });
