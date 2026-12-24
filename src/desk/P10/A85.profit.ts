/** A85.d1: six events between the year-end and the approval: which change the figures, the correct profit, and what is disclosed. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, money, pickCompany, statement } from './company.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const who = pickCompany(rng);
  const draft = 50_000 * rng.int(100, 240);
  const higher = rng.bool();
  const provided = 50_000 * rng.int(8, 20);
  const gap = 10_000 * rng.int(6, 25);
  const damages = higher ? provided + gap : provided - gap;
  const debt = 40_000 * rng.int(10, 40);
  const pays = rng.pick([15, 20, 25, 30, 40]);
  const bad = (debt * (100 - pays)) / 100;
  const first = 40_000 * rng.int(40, 100);
  const extra = 40_000 * rng.int(3, 10);
  const life = rng.pick([5, 8, 10]);
  const dep = extra / life / 2;
  const fire = 50_000 * rng.int(16, 60);
  const n = 1000 * rng.int(4, 12);
  const at = 10 * rng.int(20, 60);
  const later = at - 10 * rng.int(3, 8);
  const fall = n * (at - later);
  const dividend = 50_000 * rng.int(10, 30);
  const effect = higher ? -gap : gap;
  const correct = draft + effect - bad - dep;
  if (!clean(damages, bad, dep, correct) || fire === fall || damages < 100_000) return null;
  return {
    prompt: {
      text: `${who} follows Ind AS. Its draft accounts for the year ended 31 March 2027 show a profit before tax of ${inr(draft)}. The board approved the accounts on 28 May 2027. Up to that day the following happened.\n\n(i) 12 April: a court fixed the damages for an accident of December 2026 at ${inr(damages)}. The draft holds a provision of ${inr(provided)}.\n(ii) 19 April: a fire destroyed a workshop. The loss is ${inr(fire)}, and there is no insurance. The company will go on.\n(iii) 30 April: a customer went bankrupt after a crisis of many months. On 31 March the customer owed ${inr(debt)}, and no allowance had been made. It will pay ${pays}% of the debt.\n(iv) 6 May: the price of a machine that has been in use since 1 October 2026 was finally agreed. It is ${inr(extra)} above the ${inr(first)} taken in the draft.\n(v) 28 May: ${num(n)} listed shares, shown at their fair value of ${inr(at)} each on 31 March, stood at ${inr(later)} each.\n(vi) 28 May: the board recommended a final dividend of ${inr(dividend)}.\n\nSay which events change the figures. Find the correct profit before tax, and say what is disclosed.`,
    },
    conventions: [`The machine is depreciated on the straight line over ${life} years, by the month, with no residual value.`, 'Every event is material. Changes in the fair value of the shares go to profit or loss.'],
    checkpoints: [
      money('gap', `(i) ${higher ? 'Further charge' : 'Income'} for damages`, gap, 'Compare the ruling with the provision in the draft.'),
      money('bad', '(iii) Loss on the customer', bad, 'Take the part of the debt that will not be paid.'),
      money('cost', '(iv) Correct cost of the machine', first + extra, 'The price agreed in May belongs to a purchase of the year.'),
      money('dep', '(iv) Further depreciation', dep, 'The machine costs more, and it has been in use for six months.', (o) => ((o.cost ?? 0) - first) / life / 2),
      money('correct', 'Correct profit before tax', correct, 'Change the draft for the events whose cause lies in the year.', (o) => draft + (higher ? -1 : 1) * (o.gap ?? 0) - (o.bad ?? 0) - (o.dep ?? 0)),
      money('fall', '(v) Fall in the value of the shares, to be disclosed', fall, 'It does not change the figures, but readers should know the effect.'),
    ],
    answer: [
      {
        text: `**1. Adjusting events: the cause existed on 31 March 2027**\n(i) The accident came before the year-end, and the ruling shows what was owed. ${higher ? `${num(damages)} − ${num(provided)}` : `${num(provided)} − ${num(damages)}`} = ${inr(gap)} ${higher ? 'more is charged' : 'of the provision is taken back'}.\n(iii) The customer was in trouble on 31 March. ${num(debt)} × ${100 - pays}% = ${inr(bad)} is charged.\n(iv) The machine was bought in the year. Its cost goes up by ${inr(extra)}, to ${inr(first + extra)}. Further depreciation: ${num(extra)} ÷ ${life} × 6/12 = ${inr(dep)}.`,
      },
      {
        text: '**2. Correct profit**',
        tables: [
          statement(`${who}: profit before tax for 2026-27`, [
            ['Draft profit', draft],
            [`${higher ? 'Less' : 'Add'}: Damages, ${higher ? 'above the provision' : 'provision no longer needed'}`, effect],
            ['Less: Loss on the bankrupt customer', -bad],
            ['Less: Further depreciation on the machine', -dep],
            ['**Correct profit before tax**', correct],
          ]),
        ],
      },
      {
        text: `**3. Non-adjusting events: the cause arose after 31 March 2027**\nThe figures stay, and the notes give the nature and the effect:\n- (ii) Fire in a workshop: ${inr(fire)}.\n- (v) Fall in the price of shares: ${num(n)} × ${num(at - later)} = ${inr(fall)}. The shares stay at ${inr(at)} each.\n- (vi) Final dividend recommended: ${inr(dividend)}. It is no liability on 31 March, as it had not been declared.`,
      },
    ],
    guide: [
      step(1, 'Test stated: did the cause exist on 31 March 2027?'),
      step(1, `Damages: change of ${inr(gap)} against the provision`),
      step(1, `Customer: loss of ${inr(bad)} charged`),
      step(1, `Machine: cost corrected, further depreciation of ${inr(dep)}`),
      step(1, `Correct profit of ${inr(correct)}`),
      step(1, 'Fire and shares left out of the figures and disclosed with their effect'),
      step(1, 'Dividend: no liability, disclosed in the notes'),
    ],
    watch: [
      'The extra price of the machine is an asset. Only the depreciation on it touches profit.',
      higher ? 'Charge only what goes beyond the provision.' : 'Good news counts too. The provision that is not needed goes back to profit.',
      'Say why each event is of its kind. A list of labels without reasons earns little.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const move = g(/provision of ₹ ([\d,]+)/) - g(/December 2026 at ₹ ([\d,]+)/);
  const bad = g(/customer owed ₹ ([\d,]+)/) * (1 - g(/will pay (\d+)% of the debt/) / 100);
  const dep = (g(/It is ₹ ([\d,]+) above/) * 6) / (12 * g(/over (\d+) years/));
  const fall = g(/([\d,]+) listed shares/) * (g(/fair value of ₹ ([\d,]+)/) - g(/stood at ₹ ([\d,]+)/));
  return agrees(s, { gap: Math.abs(move), bad, cost: g(/above the ₹ ([\d,]+)/) + g(/It is ₹ ([\d,]+) above/), dep, correct: g(/before tax of ₹ ([\d,]+)/) + move - bad - dep, fall });
}

export const profitUnit = unitsFor('A85')(1, 'Six events before the approval', 'Kind of each event, the correct profit, and the notes', { build, verify });
