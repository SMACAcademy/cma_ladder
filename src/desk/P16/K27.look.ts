/** K27.d2 and K27.d3: which of two variances is worth a look, and ten batches against their control limits. */
import { controlLimits, investigation } from '@/engine/strategic/investigation';
import { isWhole } from '@/engine/math/money';
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, add, agrees, at, clean, eitherWay, grab, inr, num, pickFirm, pickMonth, plainCheck, rupeeCheck, statement, step, towards, unitsFor, way } from './K27.kit';

const unitOf = unitsFor('K27');

// ---------------------------------------------------------------- d2

const PAIRS = [
  { a: 'Dye usage', aLook: 'the dye bath has to be emptied and tested', aFault: 'a dosing pump out of adjustment', b: 'Power cost', bLook: 'an outside engineer checks the air lines', bFault: 'a leak in an air line' },
  { a: 'Glass breakage', aLook: 'the line has to stand still for a shift', aFault: 'a worn conveyor belt', b: 'Packing hours', bLook: 'a work study of the packing hall is made', bFault: 'a poor layout of the hall' },
  { a: 'Steel usage', aLook: 'the press has to be opened', aFault: 'a worn die', b: 'Furnace fuel', bLook: 'a specialist measures the heat loss', bFault: 'a crack in the lining' },
  { a: 'Solvent usage', aLook: 'the tanks have to be drained and weighed', aFault: 'a leaking valve', b: 'Drying hours', bLook: 'an outside firm tests the dryers', bFault: 'a blocked air duct' },
] as const;

function buildLook(rng: Rng): DeskSheet | null {
  const p = rng.pick(PAIRS);
  const [chanceA, even] = [rng.step(30, 60, 5), rng.pick([8, 10, 12, 15, 16, 20])];
  const savingA = rng.step(20_000, 60_000, 5000);
  const repairA = rng.step(4000, 12_000, 1000);
  const A = { chance: chanceA / 100, look: (even * savingA) / 100, repair: repairA, loss: repairA + savingA };
  const found = rng.pick([50, 60, 75, 80]);
  const repairB = rng.step(8000, 20_000, 2000);
  const B = { chance: rng.pick([10, 15, 20, 25]) / 100, found: found / 100, look: rng.step(3000, 12_000, 500), repair: repairB, loss: repairB + rng.step(70_000, 1_40_000, 10_000) };
  const [a, b] = [investigation(A), investigation(B)];
  const other = chanceA / 2;
  const [lookA, leaveA, lookB, leaveB] = [a.looking, a.leaving, b.looking, b.leaving].map(Math.round) as [number, number, number, number];
  const [gainA, gainB] = [leaveA - lookA, leaveB - lookB];
  const again = (other * savingA) / 100 - A.look;
  if (![a.looking, a.leaving, b.looking, b.leaving, again, other].every((x) => isWhole(x)) || gainA < 1000 || Math.abs(gainB) < 500 || Math.abs(gainA - gainB) < 1000 || Math.abs(again) < 300 || Math.abs(again - gainB) < 500) return null;
  const best = gainA > gainB ? p.a : p.b;
  const second = gainB > 0 ? (gainA > gainB ? p.b : p.a) : null;
  const [aName, bName] = [p.a.toLowerCase(), p.b.toLowerCase()];
  const bestAgain = Math.max(again, gainB) <= 0 ? null : again > gainB ? p.a : p.b;
  const found100 = `${toDecimals(B.chance * found, 2).replace(/\.?0+$/, '')}%`;
  const changed = bestAgain === best ? `The advice stays the same: ${best.toLowerCase()}.` : bestAgain === null ? 'Then neither look pays, and both variances are only watched.' : `Then ${bestAgain.toLowerCase()} comes first.`;

  return {
    prompt: {
      text: `Two adverse variances of ${pickFirm(rng)} for ${pickMonth(rng)} wait for a decision, and there are people for one look only.\n- **${p.a}.** For a look, ${p.aLook}. It is sure to find a fault, if there is one: probably ${p.aFault}.\n- **${p.b}.** For a look, ${p.bLook}. It finds a fault, probably ${p.bFault}, in only ${found}% of the cases in which there is one.\n\n(a) Work out the expected cost of looking into the ${p.a.toLowerCase()} variance and of leaving it alone.\n(b) At which chance of a fault would these two be equal?\n(c) Work out what a look into the ${p.b.toLowerCase()} variance can be expected to save or to cost, all in all.\n(d) Which one should be looked into? Would you say the same if the chance of a fault behind the ${p.a.toLowerCase()} variance were only ${other}%?`,
      tables: [
        {
          head: ['Particulars', p.a, p.b],
          rows: [
            ['Chance that there is a fault', `${chanceA}%`, `${Math.round(B.chance * 100)}%`],
            ['Cost of a look', inr(A.look), inr(B.look)],
            ['Cost of putting a fault right', inr(A.repair), inr(B.repair)],
            ['Loss if a fault goes on', inr(A.loss), inr(B.loss)],
          ],
        },
      ],
    },
    conventions: ['A fault that is not found goes on and causes the full loss. Without a fault there is no loss. The firm goes by expected values.'],
    checkpoints: [
      rupeeCheck('lookA', `${p.a}: expected cost of looking`, lookA, 'The look is paid for in any case, and the repair only if there is a fault.'),
      rupeeCheck('gainA', `${p.a}: expected saving from a look`, gainA, 'Chance × loss, less the expected cost of looking.', (own) => leaveA - (own.lookA ?? 0)),
      { id: 'even', label: `${p.a}: break-even chance of a fault, in per cent`, unit: 'percent', value: even, tolerance: 0, look: 'Cost of the look ÷ (loss − cost of putting the fault right).' },
      rupeeCheck('lookB', `${p.b}: expected cost of looking`, lookB, 'Three cases: no fault, a fault that is found, and a fault that is missed.'),
      rupeeCheck('gainB', `${p.b}: expected ${gainB > 0 ? 'saving from' : 'extra cost of'} a look`, Math.abs(gainB), 'Compare the expected cost of looking with chance × loss.', (own) => Math.abs(leaveB - (own.lookB ?? 0))),
    ],
    answer: [
      {
        text: `**(a) ${p.a}**`,
        tables: [
          statement('Pay-off table (₹)', [`No fault (${100 - chanceA}%)`, `Fault (${chanceA}%)`, 'Expected cost'], [
            ['Look into it', A.look, A.look + A.repair, lookA],
            ['Leave it alone', 0, A.loss, leaveA],
          ]),
        ],
      },
      {
        text: `A look can be expected to save ${inr(leaveA)} − ${inr(lookA)} = ${inr(gainA)}.\n\n**(b) Break-even chance**\nTo find the fault saves ${inr(A.loss)} − ${inr(A.repair)} = ${inr(savingA)}. So ${inr(A.look)} ÷ ${inr(savingA)} = ${even}%. The estimate of ${chanceA}% is well above it.`,
      },
      {
        text: `**(c) ${p.b}**\nA fault is there and is found in ${Math.round(B.chance * 100)}% × ${found}% = ${found100} of the cases.`,
        tables: [
          statement('A look that may miss the fault (₹)', ['Working', 'Expected cost'], [
            ['The look', 'In any case', B.look],
            ['Fault found and put right', `${found100} × ${num(B.repair)}`, Math.round(B.chance * B.found * B.repair)],
            ['Fault missed', `${Math.round(B.chance * 100)}% × ${100 - found}% × ${num(B.loss)}`, Math.round(B.chance * (1 - B.found) * B.loss)],
            ['**Look into it**', '', lookB],
            ['**Leave it alone**', `${Math.round(B.chance * 100)}% × ${num(B.loss)}`, leaveB],
          ]),
        ],
      },
      { text: `${gainB > 0 ? `A look can be expected to save ${inr(gainB)}.` : `A look can be expected to cost ${inr(-gainB)} more than it saves.`}` },
      {
        text: [
          '**(d) Advice**',
          `- Look into **${best.toLowerCase()}**. It has the higher expected saving, ${inr(Math.max(gainA, gainB))}. ${second ? `${second} comes second with ${inr(Math.min(gainA, gainB))}.` : `${p.b} is left alone and watched.`}`,
          best === p.a
            ? `- The loss behind the ${bName} variance is the larger one, but a fault is less likely there, and the look may miss it. The size of the loss does not decide by itself.`
            : `- A fault is less likely behind the ${bName} variance, and the look may miss it. But the loss that it can prevent is so much larger that this look saves more all the same.`,
          again > 0
            ? `- With a chance of ${other}%, a look into ${aName} would be expected to save ${other}% × ${inr(savingA)} − ${inr(A.look)} = ${inr(again)}. ${changed}`
            : `- With a chance of ${other}%, a look into ${aName} would be expected to save only ${other}% × ${inr(savingA)} = ${inr((other * savingA) / 100)}. This is ${inr(-again)} less than the ${inr(A.look)} that it costs. ${changed}`,
          bestAgain !== best
            ? '- So the choice hangs on the chance, and the records of past cases should be checked first.'
            : best === p.a
              ? '- So the choice stands, even if the chance has been put at twice its true size.'
              : `- A lower chance behind the ${aName} variance cannot change a choice for ${bName}. Only a higher one could.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `${p.a}: expected cost of looking, ${inr(lookA)}`),
      step(0.5, `${p.a}: expected cost of leaving it alone, ${inr(leaveA)}`),
      step(1, `Break-even chance of ${even}%, with the cost of the repair taken off the loss`),
      step(1, `${p.b}: the case of a fault that is missed taken in`),
      step(1, `${p.b}: ${inr(lookB)} against ${inr(leaveB)}`),
      step(1, `Advice to look into ${best.toLowerCase()} first, from the expected savings`),
      step(1, `The test with a chance of ${other}%, and what it means for the advice`),
      step(0.5, 'A remark on how sure the chances or the losses are'),
    ],
    watch: [
      'The look is paid for in every case. The repair is paid for only when a fault is found.',
      'A look that misses the fault costs the look and the full loss.',
      'Say in words which one to take first. A table alone is no advice.',
    ],
  };
}

function verifyLook(s: DeskSheet): boolean {
  const col = (c: number) => [0, 1, 2, 3].map((r) => at(s, 0, r, c)) as [number, number, number, number];
  const [[pa, la, ra, xa], [pb, lb, rb, xb]] = [col(1), col(2)];
  const found = grab(s, /in only (\d+)% of the cases/) / 100;
  const [a, b] = [pa / 100, pb / 100];
  // Net saving = chance of finding the fault × what that saves, less the look.
  const [gainA, gainB] = [a * (xa - ra) - la, b * found * (xb - rb) - lb];
  const right = gainA > gainB ? s.prompt.tables?.[0]?.head[1] : s.prompt.tables?.[0]?.head[2];
  return s.answer.some((p) => p.text.includes(`Look into **${right?.toLowerCase()}**`)) && agrees(s, {
    lookA: Math.round(la + a * ra), gainA: Math.round(gainA), even: Math.round((100 * la) / (xa - ra)), lookB: Math.round(b * xb - gainB), gainB: Math.round(Math.abs(gainB)),
  });
}
export const lookUnit = unitOf(2, 'One look, two variances', 'Expected costs, a break-even chance and a look that may miss the fault, with advice', { build: buildLook, verify: verifyLook });

// ---------------------------------------------------------------- d3

type Kind = 'drift' | 'jump' | 'low';
const KINDS: readonly Kind[] = ['drift', 'jump', 'low'];
const NOTES: Readonly<Record<Kind, (k: number) => string>> = {
  drift: () => 'The cutting blades were last sharpened before batch 1. Nothing else has changed.',
  jump: (k) => `During batch ${k} a trainee worked alone, as two colleagues were ill. Nothing else has changed.`,
  low: (k) => `For batch ${k} the check of the finished goods was left out, since the lorry was waiting. Nothing else has changed.`,
};

function buildLimits(rng: Rng): DeskSheet | null {
  const kind = rng.pick(KINDS);
  const [mean, spread, wage] = [rng.step(50, 90, 5), rng.int(3, 5), rng.step(60, 120, 10)];
  // With 3 hours two of the drifting batches would take the same time, and the answer says that all of them rise.
  const dev = kind === 'drift' ? Math.max(4, spread) : spread;
  const k = rng.int(4, 7);
  const small = () => eitherWay(rng, [0, 1, 2, dev - 1]);
  const gaps =
    kind === 'drift'
      ? [-1, 2, -2, 0 - Math.abs(eitherWay(rng, [0, 1])), 1, 2, dev - 1, dev, dev + 1, 2 * dev - 1].map((x, i) => (i < 4 ? x : Math.min(x, 2 * dev - 1)))
      : Array.from({ length: 10 }, (_, i) => (i === k - 1 ? (kind === 'jump' ? 1 : -1) * (3 * dev + rng.int(1, 4)) : small()));
  // Outside a drift, no long run on one side.
  const runs = gaps.join(',').split(/,?(?:-\d+|0),?/).concat(gaps.map((x) => -x).join(',').split(/,?(?:-\d+|0),?/));
  if (kind !== 'drift' && runs.some((r) => r.split(',').filter(Boolean).length > 4)) return null;
  // The answer says that the other batches lie on both sides of the average, and after a jump also the later ones.
  const others = kind === 'jump' ? gaps.slice(k) : gaps.filter((_, i) => i !== k - 1);
  if (kind !== 'drift' && !(others.some((x) => x > 0) && others.some((x) => x < 0))) return null;
  const hours = gaps.map((x) => mean + x);
  const [warn, act] = [controlLimits(mean, dev, 2), controlLimits(mean, dev, 3)];
  const total = add(hours);
  const eff = (10 * mean - total) * wage;
  if (Math.abs(eff) < 200 || !clean(act.lower)) return null;
  const last = hours.slice(4);
  const verdict = {
    drift: {
      signal: `No batch lies outside any limit. But batches 5 to 10 all lie above ${mean} hours, and they rise from ${last[0]} to ${last[5]}. Chance would put about half of them below the average. The process is moving away.`,
      act: [
        'Stop before the next batch and sharpen the blades. They have been in use since batch 1, and dull blades fit a slow rise.',
        'Do not wait for a batch outside the limits. Each batch until then takes more hours, and the goods may suffer too.',
        'Set a fixed number of batches after which the blades are sharpened. That is a matter for the maintenance plan, not for the workers.',
      ],
      why: 'Six rising batches are a clear signal, although each one is within the limits',
    },
    jump: {
      signal: `Batch ${k} took ${hours[k - 1]} hours and lies above the upper action limit of ${act.upper}. All the others lie within the warning limits, on both sides of the average, also after batch ${k}.`,
      act: [
        `Ask what happened in batch ${k}. The log gives a likely cause: a trainee worked alone. It was a single event, and the batches after it are normal.`,
        'Leave the process and the standard as they are. There is nothing to adjust.',
        'Let the works manager plan a stand-in for days of illness, so that no trainee is left alone.',
      ],
      why: `Batch ${k} is outside the action limit, and the rest is normal`,
    },
    low: {
      signal: `Batch ${k} took only ${hours[k - 1]} hours and lies below the lower action limit of ${act.lower}. All the others lie within the warning limits, on both sides of the average.`,
      act: [
        `Do not praise batch ${k}. The log says that the check of the finished goods was left out, so the hours were not saved but skipped.`,
        'Check the goods of this batch now, and warn the customer if they have left. A return would cost more than the hours.',
        'Do not lower the standard. Make it a rule that no batch leaves without the check, also when a lorry is waiting.',
      ],
      why: `Batch ${k} is below the lower action limit, and too good a result is a signal too`,
    },
  }[kind];

  return {
    prompt: {
      text: `In normal times a batch at ${pickFirm(rng)} takes ${mean} labour hours on average, which is also the standard, with a standard deviation of ${dev} hours. A control chart has warning limits at two and action limits at three standard deviations. The last ten batches took the hours below, in order of time. The standard wage is ${inr(wage)} an hour. The log says: “${NOTES[kind](k)}”\n\n(a) Work out the warning limits and the action limits.\n(b) Which batches, if any, call for a look, and why?\n(c) Work out the labour efficiency variance of the ten batches together. Would this figure alone have led you to the same place?\n(d) What should be done now?`,
      tables: [{ head: ['Batches', 'First', 'Second', 'Third', 'Fourth', 'Fifth'], rows: [['1 to 5', ...hours.slice(0, 5).map(String)], ['6 to 10', ...hours.slice(5).map(String)]] }],
    },
    conventions: ['There was no idle time.', AMOUNT_ONLY],
    checkpoints: [
      plainCheck('upper', 'Upper action limit, in hours', act.upper, 'Average + three standard deviations.'),
      plainCheck('lower', 'Lower action limit, in hours', act.lower, 'As far below the average as the upper limit is above it.', (own) => 2 * mean - (own.upper ?? 0)),
      plainCheck('warn', 'Upper warning limit, in hours', warn.upper, 'Average + two standard deviations.'),
      plainCheck('total', 'Hours of the ten batches', total, 'Add the hours of the table.'),
      rupeeCheck('eff', towards('Labour efficiency variance of the ten batches', eff), Math.abs(eff), 'Ten times the standard, less the hours worked, at the standard wage.', (own) => Math.abs(10 * mean - (own.total ?? 0)) * wage),
    ],
    answer: [
      {
        text: '**(a) Limits**',
        tables: [
          statement('Limits in hours', ['Working', 'Lower', 'Upper'], [
            ['Warning', `${mean} ± 2 × ${dev}`, warn.lower, warn.upper],
            ['Action', `${mean} ± 3 × ${dev}`, act.lower, act.upper],
          ]),
        ],
      },
      { text: `**(b) Reading the chart**\n${verdict.signal}` },
      {
        text: `**(c) The variance of all ten**\nHours worked: ${num(total)}. Standard: 10 × ${mean} = ${num(10 * mean)}. (${num(10 * mean)} − ${num(total)}) × ${inr(wage)} = ${way(eff)}.\nThis is ${toDecimals((100 * Math.abs(10 * mean - total)) / (10 * mean), 1)}% of the standard cost. It would not have shown the same: a total has no order of time, and it does not say which batch to look at.`,
      },
      { text: `**(d) What to do**\n${verdict.act.map((x) => `- ${x}`).join('\n')}` },
    ],
    guide: [
      step(1, `Action limits of ${act.lower} and ${act.upper} hours`),
      step(0.5, `Warning limits of ${warn.lower} and ${warn.upper} hours`),
      step(1.0, `The signal: ${verdict.why}`),
      step(0.5, 'The other batches read as normal swings, or against what chance would give'),
      step(1, `Efficiency variance of the ten batches: ${way(eff)}`),
      step(1, 'Why a total cannot take the place of the chart'),
      step(1, 'A first action that fits the log'),
      step(1, 'What to leave as it is, or how to keep it from happening again'),
    ],
    watch: [
      'Judge each batch against the limits first, and then look at the order of the batches.',
      'A batch that is too quick may be as bad a sign as one that is too slow.',
      'Use the note in the log. Advice that would fit any firm earns little.',
    ],
  };
}

function verifyLimits(s: DeskSheet): boolean {
  const [mean, dev, wage] = [grab(s, /takes (\d+) labour/), grab(s, /deviation of (\d+) hours/), grab(s, /wage is ₹ (\d+)/)];
  const hours = [0, 1].flatMap((r) => [1, 2, 3, 4, 5].map((c) => at(s, 0, r, c)));
  const outside = hours.map((h, i) => [i + 1, Math.abs(h - mean) > 3 * dev] as const).filter(([, x]) => x);
  const text = s.answer.map((p) => p.text).join('\n');
  const signal = outside.length === 0 ? hours.slice(4).every((h) => h > mean) && text.includes('No batch lies outside') : outside.length === 1 && text.includes(`Batch ${outside[0]![0]} took`);
  return signal && agrees(s, { upper: mean + 3 * dev, lower: mean - 3 * dev, warn: mean + 2 * dev, total: add(hours), eff: Math.abs(add(hours.map((h) => (h - mean) * wage))) });
}
export const limitsUnit = unitOf(3, 'Ten batches on a control chart', 'Warning and action limits, what the order of the batches tells, and what to do', { build: buildLimits, verify: verifyLimits });
