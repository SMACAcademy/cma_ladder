/**
 * C10 figure templates on losses, gains, processes in a row and inter-process profit. The options
 * are the exact results of named slips, and each `check` works the figure again from the printed question.
 */
import { table } from '@/content/rich';
import { inputFor, processResult, stockLayers, transferProfit, type ProfitBasis } from '@/engine/costing/process';
import type { Template } from '../api';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, pickFirm, pickMonth, rupees } from './costing.shared';
import { LOSS_ON_EACH, NO_WIP, SAME_SCRAP, lossCase, lossRows, pickGood, readLoss, twoMarks } from './C10.shared';

const HEAD = ['Particulars', 'Details'];

// ---------------------------------------------------------------- c2: normal loss and the cost of a good unit

const unitCostNoScrap = figureTemplate({
  id: 'C10.unit-cost-normal-loss',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, m, g] = [pickFirm(rng), pickMonth(rng), pickGood(rng)];
    const input = rng.step(2000, 9000, 1000);
    const pct = rng.pick([8, 10, 12, 15]);
    const rate = rng.int(140, 320);
    const lost = (input * pct) / 100;
    const good = input - lost;
    const cost = rate * good;
    return {
      text: `In ${m} ${f} put ${count(input)} ${g.many} of material into its ${g.name} process. Material, wages and overheads came to ${rupees(cost)} in all. A loss of ${pct}% of input is normal, and that is just what was lost. The lost material cannot be sold. What is the cost of one good ${g.one}?`,
      conventions: [NO_WIP],
      hints: ['How many good units are there to carry the cost?'],
      working: [
        { title: 'Good output', text: `${count(input)} − ${count(lost)} = ${count(good)} ${g.many}` },
        { title: 'Cost per unit', text: `${rupees(cost)} ÷ ${count(good)} = ${rupees(rate)}` },
      ],
      explanation: `A normal loss gets no cost of its own. The good output of ${count(good)} ${g.many} carries all of it: ${rupees(rate)} each.`,
      answer: rate,
      errors: [
        err(cost / input, 'Divided by the quantity put in.', 'The lost units bear no cost, so the good output alone shares it.', true),
        err(cost / (input + lost), 'Added the loss to the input before dividing.', 'A loss leaves fewer good units, not more.'),
        err(cost / (good - lost), 'Took the normal loss off twice.', 'Input less the loss once gives the good output.'),
        err((cost + (lost * cost) / input) / good, 'Added the cost of the lost units to the total.', 'The total already includes what was spent on them.'),
      ],
    };
  },
  check: (q) => {
    const input = grab(q, /put ([\d,]+)/);
    return (amounts(q)[0] ?? NaN) / (input - (input * (percents(q)[0] ?? NaN)) / 100);
  },
});

const unitCostScrap = figureTemplate({
  id: 'C10.unit-cost-with-scrap',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, m, g] = [pickFirm(rng), pickMonth(rng), pickGood(rng)];
    const c = lossCase(rng, rng.pick([-1, 1]));
    return {
      text: `The ${g.name} process of ${f} shows these figures for ${m}. At what cost per ${g.one} is the good output valued?`,
      tables: [table(HEAD, lossRows(c, g))],
      conventions: [NO_WIP, SAME_SCRAP],
      hints: ['Take the scrap value of the normal loss off the cost first.', 'Divide by the output that was expected, not by the output that came.'],
      working: [
        { title: 'Total cost', text: `${rupees(c.material)} + ${rupees(c.wages)} + ${rupees(c.overheads)} = ${rupees(c.cost)}` },
        { title: 'Normal loss', text: `${count(c.normalLoss)} ${g.many} × ${rupees(c.scrap)} = ${rupees(c.normalScrap)}` },
        { title: 'Cost per good unit', text: `(${rupees(c.cost)} − ${rupees(c.normalScrap)}) ÷ (${count(c.input)} − ${count(c.normalLoss)}) = ${rupees(c.unitCost)}` },
      ],
      explanation: `Cost less the scrap value of the normal loss, divided by the expected output of ${count(c.expectedOutput)} ${g.many}, gives ${rupees(c.unitCost)}. The actual output does not change this rate.`,
      answer: c.unitCost,
      errors: [
        err(c.cost / c.expectedOutput, 'Left out the scrap value of the normal loss.', 'What the normal loss sells for is credited to the process and lowers the cost of good units.', true),
        err((c.cost - c.normalScrap) / c.output, 'Divided by the actual output.', 'That would push an abnormal loss or gain into the cost of good units.'),
        err((c.cost - c.normalScrap) / c.input, 'Divided by the input.', 'Units of normal loss carry no cost, so they are left out of the divisor.'),
        err((c.cost + c.normalScrap) / c.expectedOutput, 'Added the scrap value to the cost.', 'Scrap money comes in; it lowers the cost.'),
        err((c.cost - (c.input - c.output) * c.scrap) / c.output, 'Took off the scrap value of every unit lost and divided by the actual output.', 'Only the normal loss belongs in the rate; the rest is valued at that rate.'),
      ],
    };
  },
  check: (q) => readLoss(q).rate,
});

// ---------------------------------------------------------------- c3: abnormal loss

const abnormalUnits = computedTextTemplate({
  id: 'C10.abnormal-loss-or-gain-units',
  conceptId: 'c3',
  difficulty: 'easy',
  build(rng) {
    const [f, m, g] = [pickFirm(rng), pickMonth(rng), pickGood(rng)];
    const input = rng.step(2000, 9000, 1000);
    const pct = rng.pick([4, 5, 8, 10]);
    const normal = (input * pct) / 100;
    const gain = rng.bool();
    const gap = 10 * rng.int(1, Math.floor(normal / 25));
    const lost = gain ? normal - gap : normal + gap;
    const say = (kind: string, n: number) => `Abnormal ${kind} of ${count(n)} ${g.many}`;
    const [is, isNot] = gain ? ['gain', 'loss'] : ['loss', 'gain'];
    return {
      text: `${f} put ${count(input)} ${g.many} into its ${g.name} process in ${m} and got ${count(input - lost)} ${g.many} of good output. Normal loss is ${pct}% of input. What does the process show?`,
      conventions: [NO_WIP],
      hints: ['Compare what was really lost with what was expected to be lost.'],
      working: [
        { title: 'Actual loss', text: `${count(input)} − ${count(input - lost)} = ${count(lost)} ${g.many}` },
        { title: 'Normal loss', text: `${pct}% of ${count(input)} = ${count(normal)} ${g.many}` },
        { title: 'Difference', text: `The actual loss is ${count(gap)} ${g.many} ${gain ? 'less than' : 'more than'} the normal loss.` },
      ],
      explanation: `${say(is as string, gap)}: the process lost ${gain ? 'less' : 'more'} than it was expected to.`,
      correct: say(is as string, gap),
      errors: [
        err(say(isNot as string, gap), `Read a ${gain ? 'smaller' : 'larger'} loss than normal as an abnormal ${isNot}.`, 'Losing more than normal is an abnormal loss; losing less is an abnormal gain.', true),
        err(say('loss', lost), 'Called the whole loss abnormal.', 'Only the part beyond the normal loss is abnormal.'),
        err(say(is as string, normal), 'Gave the units of normal loss.', 'The normal loss is what was expected; the abnormal part is the difference from it.'),
      ],
    };
  },
  check: (q) => {
    const input = grab(q, /put ([\d,]+)/);
    const difference = input - grab(q, /got ([\d,]+)/) - (input * (percents(q)[0] ?? NaN)) / 100;
    const many = / kg /.test(q.prompt.text) ? 'kg' : 'litres';
    return `Abnormal ${difference > 0 ? 'loss' : 'gain'} of ${count(Math.abs(difference))} ${many}`;
  },
});

/** The value of an abnormal loss or gain in the process account, or what of it reaches the Costing Profit and Loss Account. */
function abnormalFigure(p: { id: string; conceptId: string; difficulty: 'medium' | 'complex'; turn: -1 | 1; net: boolean; ask: string }) {
  const what = p.turn === 1 ? 'abnormal loss' : 'abnormal gain';
  const side = p.turn === 1 ? 'credited' : 'debited';
  return figureTemplate({
    id: p.id,
    conceptId: p.conceptId,
    difficulty: p.difficulty,
    format: RUPEES,
    build(rng) {
      const [f, m, g] = [pickFirm(rng), pickMonth(rng), pickGood(rng)];
      const c = lossCase(rng, p.turn);
      const units = c.abnormalLoss + c.abnormalGain;
      const [value, net] = [c.abnormalValue, c.abnormalNet];
      const scrapMoney = units * c.scrap;
      /** The later step is still taken, so that each wrong figure holds only the mistake it names. */
      const after = p.net ? scrapMoney : 0;
      return {
        text: `The figures below are for the ${g.name} process of ${f} in ${m}. ${p.ask}`,
        tables: [table(HEAD, lossRows(c, g))],
        conventions: [NO_WIP, SAME_SCRAP],
        hints: ['Find the cost of a good unit first.', p.net ? 'What do the scrap sales change for these units?' : 'Abnormal units and good units are valued alike.'],
        working: [
          { title: 'Cost per good unit', text: `(${rupees(c.cost)} − ${count(c.normalLoss)} × ${rupees(c.scrap)}) ÷ ${count(c.expectedOutput)} = ${rupees(c.unitCost)}` },
          { title: `Units of ${what}`, text: p.turn === 1 ? `${count(c.expectedOutput)} − ${count(c.output)} = ${count(units)} ${g.many}` : `${count(c.output)} − ${count(c.expectedOutput)} = ${count(units)} ${g.many}` },
          { title: 'Value in the process account', text: `${count(units)} × ${rupees(c.unitCost)} = ${rupees(value)}` },
          ...(p.net ? [{ title: p.turn === 1 ? 'Less scrap sale of these units' : 'Less scrap sale given up', text: `${rupees(value)} − ${count(units)} × ${rupees(c.scrap)} = ${rupees(net)}` }] : []),
        ],
        explanation: p.net
          ? p.turn === 1
            ? `The abnormal units cost ${rupees(value)} and sell as scrap for ${rupees(scrapMoney)}, so the loss is ${rupees(net)}.`
            : `The extra good units are worth ${rupees(value)}, but ${rupees(scrapMoney)} of scrap sales is given up, so the gain is ${rupees(net)}.`
          : `${count(units)} ${g.many} at ${rupees(c.unitCost)}, the same rate as good output, is ${side} to the process account: ${rupees(value)}.`,
        answer: p.net ? net : value,
        errors: [
          p.net
            ? err(value, `Stopped at the value ${side} to the process account.`, p.turn === 1 ? 'The scrap money from these units comes off before the balance is written off.' : 'The scrap sales given up come off before the balance is a gain.', true)
            : err(net, 'Took scrap value off inside the process account.', 'Scrap value of abnormal units is dealt with in their own account, not in the process account.', true),
          err((units * c.cost) / c.expectedOutput - after, 'Left the scrap value of the normal loss out of the rate.', 'It is credited to the process before the cost per good unit is found.'),
          err((units * (c.cost - c.normalScrap)) / c.input - after, 'Found the rate on the input.', 'Units of normal loss carry no cost, so the rate uses the expected output.'),
          err(scrapMoney, 'Valued the units at scrap value.', 'Abnormal units are valued like good units, at full cost.'),
          err(
            units * (c.unitCost + c.scrap),
            'Added the scrap value to the cost of these units.',
            p.net ? (p.turn === 1 ? 'Scrap money makes the loss smaller.' : 'Scrap sales were given up, which makes the gain smaller.') : 'Scrap value of abnormal units has no place in the process account.',
          ),
          err((c.input - c.output) * (p.net ? c.unitCost - c.scrap : c.unitCost), 'Valued every unit lost.', 'The normal loss carries no cost; only the abnormal units are valued.'),
        ],
      };
    },
    check: (q) => {
      const r = readLoss(q);
      const units = p.turn * (r.lost - r.normal);
      return units * r.rate - (p.net ? units * r.scrap : 0);
    },
  });
}

const abnormalLossValue = abnormalFigure({
  id: 'C10.abnormal-loss-value', conceptId: 'c3', difficulty: 'medium', turn: 1, net: false,
  ask: 'What amount is credited to the process account for the abnormal loss?',
});
const abnormalLossNet = abnormalFigure({
  id: 'C10.abnormal-loss-written-off', conceptId: 'c3', difficulty: 'complex', turn: 1, net: true,
  ask: 'All the scrap was sold for cash. What amount is transferred from the Abnormal Loss Account to the Costing Profit and Loss Account?',
});
const abnormalGainValue = abnormalFigure({
  id: 'C10.abnormal-gain-value', conceptId: 'c4', difficulty: 'medium', turn: -1, net: false,
  ask: 'What amount is debited to the process account for the abnormal gain?',
});
const abnormalGainNet = abnormalFigure({
  id: 'C10.abnormal-gain-to-profit', conceptId: 'c4', difficulty: 'complex', turn: -1, net: true,
  ask: 'All the scrap was sold for cash. What amount is transferred from the Abnormal Gain Account to the Costing Profit and Loss Account?',
});

const scrapReceived = figureTemplate({
  id: 'C10.scrap-money-with-gain',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, m, g] = [pickFirm(rng), pickMonth(rng), pickGood(rng)];
    const c = lossCase(rng, -1);
    const lost = c.input - c.output;
    return {
      text: `${f} put ${count(c.input)} ${g.many} into its ${g.name} process in ${m}. Normal loss is ${c.pct}% of input, and lost material sells at ${rupees(c.scrap)} a ${g.one}. Good output was ${count(c.output)} ${g.many}. How much did the sale of scrap bring in?`,
      conventions: [NO_WIP, 'All the scrap was sold.'],
      hints: ['Only what was really lost can be sold.'],
      working: [
        { title: 'Units really lost', text: `${count(c.input)} − ${count(c.output)} = ${count(lost)} ${g.many}` },
        { title: 'Scrap money', text: `${count(lost)} × ${rupees(c.scrap)} = ${rupees(c.scrapReceived)}` },
      ],
      explanation: `Only ${count(lost)} ${g.many} were lost, so the scrap brings in ${rupees(c.scrapReceived)}. The process account is still credited with ${rupees(c.normalScrap)} for the normal loss; the difference is charged to the Abnormal Gain Account.`,
      answer: c.scrapReceived,
      errors: [
        err(c.normalScrap, 'Took the scrap value of the whole normal loss.', 'Less was lost than expected, so there is less scrap to sell.', true),
        err((c.normalLoss + c.abnormalGain) * c.scrap, 'Added the abnormal gain to the normal loss.', 'A gain means fewer units lost, so it is taken off.'),
        err(c.abnormalGain * c.scrap, 'Took only the units of abnormal gain.', 'That is the scrap money given up, not the money received.'),
        err((c.normalLoss - 2 * c.abnormalGain) * c.scrap, 'Took the abnormal gain off the loss twice.', 'Units put in less good output already gives the units really lost.'),
      ],
    };
  },
  check: (q) => (grab(q, /put ([\d,]+)/) - grab(q, /output was ([\d,]+)/)) * (amounts(q)[0] ?? NaN),
});

// ---------------------------------------------------------------- c5: processes in a row

const outputOfTwo = figureTemplate({
  id: 'C10.output-after-two-processes',
  conceptId: 'c5',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [f, g] = [pickFirm(rng), pickGood(rng)];
    const input = rng.step(4000, 20_000, 2000);
    const [a, b] = rng.shuffle([5, 10, 15, 20, 25]).slice(0, 2) as [number, number];
    const first = (input * (100 - a)) / 100;
    const out = (first * (100 - b)) / 100;
    return {
      text: `At ${f}, ${g.name} passes through Process I and then Process II. The normal loss is ${a}% in Process I and ${b}% in Process II. ${count(input)} ${g.many} are put into Process I, and all its good output goes to Process II. How many ${g.many} of good output should leave Process II?`,
      conventions: [LOSS_ON_EACH, 'There is no abnormal loss or gain and no work in progress.'],
      hints: ['The second process loses a share of what reaches it.'],
      working: [
        { title: 'Out of Process I', text: `${count(input)} less ${a}% = ${count(first)} ${g.many}` },
        { title: 'Out of Process II', text: `${count(first)} less ${b}% = ${count(out)} ${g.many}` },
      ],
      explanation: `Process II receives ${count(first)} ${g.many} and loses ${b}% of that, so ${count(out)} ${g.many} leave it.`,
      answer: out,
      errors: [
        err((input * (100 - a - b)) / 100, 'Took both losses on the first input.', 'Process II can lose only a share of what enters it.', true),
        err(first, 'Stopped after Process I.', 'Process II has a normal loss of its own.'),
        err((out * (100 - b)) / 100, 'Took the loss of Process II off twice.', 'Each process loses its share once.'),
        err((input * (100 - b)) / 100, 'Left out the loss in Process I.', 'Less than the first input reaches Process II.'),
      ],
    };
  },
  check: (q) => percents(q).reduce((units, pct) => units * (1 - pct / 100), grab(q, /process II\. ([\d,]+) (?:kg|litres) are put/i)),
});

const secondProcess = figureTemplate({
  id: 'C10.unit-cost-second-process',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, m, g] = [pickFirm(rng), pickMonth(rng), pickGood(rng)];
    const units = rng.step(2000, 9000, 1000);
    const pct = rng.pick([5, 8, 10, 12]);
    const lost = (units * pct) / 100;
    const good = units - lost;
    const [from, rate] = [rng.int(60, 150), rng.int(160, 320)];
    const scrap = rng.step(20, 60, 5);
    const added = rate * good + lost * scrap - units * from;
    if (added < 20 * units) return null;
    const r = processResult({ input: units, cost: units * from + added, normalLoss: lost, scrap, output: good });
    return {
      text: `In ${m} Process II of ${f} received ${count(units)} ${g.many} of ${g.name} from Process I at ${rupees(from)} a ${g.one} and spent a further ${rupees(added)} on material, wages and overheads. It lost ${count(lost)} ${g.many}, just the normal loss, which sold at ${rupees(scrap)} a ${g.one}. What is the cost of one ${g.one} of its good output?`,
      conventions: [NO_WIP],
      hints: ['What the first process passes on is the main input of the second.'],
      working: [
        { title: 'Total cost', text: `${count(units)} × ${rupees(from)} + ${rupees(added)} = ${rupees(units * from + added)}` },
        { title: 'Less scrap', text: `${count(lost)} × ${rupees(scrap)} = ${rupees(lost * scrap)}` },
        { title: 'Cost per good unit', text: `${rupees(units * from + added - lost * scrap)} ÷ ${count(good)} = ${rupees(rate)}` },
      ],
      explanation: `The cost brought from Process I and the cost added, less scrap money, is shared by the ${count(good)} good ${g.many}: ${rupees(rate)} each.`,
      answer: r.unitCost,
      errors: [
        err((units * from + added - lost * scrap) / units, 'Divided by the quantity received.', 'The units of normal loss carry no cost.', true),
        err((units * from + added) / good, 'Left out the scrap money.', 'It is credited to the process and lowers the cost of good units.'),
        err((added - lost * scrap) / good, 'Left out the cost brought from Process I.', 'The work done in the first process is part of the cost of the goods.'),
        err(from + added / units, 'Added the two costs per unit received and ignored the loss.', 'Fewer units leave than arrive, so each carries more.'),
      ],
    };
  },
  check: (q) => {
    const [from = NaN, added = NaN, scrap = NaN] = amounts(q);
    const [units, lost] = [grab(q, /received ([\d,]+)/), grab(q, /It lost ([\d,]+)/)];
    return (units * from + added - lost * scrap) / (units - lost);
  },
});

const inputNeeded = figureTemplate({
  id: 'C10.input-for-required-output',
  conceptId: 'c5',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const [f, g] = [pickFirm(rng), pickGood(rng)];
    const three = rng.bool(0.4);
    const pcts = rng.shuffle([4, 5, 10, 20, 25]).slice(0, three ? 3 : 2);
    const input = rng.step(4000, 24_000, 2000);
    const out = pcts.reduce((u, p) => (u * (100 - p)) / 100, input);
    if (!Number.isInteger(out) || out % 5 !== 0) return null;
    const names = ['I', 'II', 'III'].slice(0, pcts.length);
    const last = pcts[pcts.length - 1] as number;
    const sum = pcts.reduce((x, y) => x + y, 0);
    const back = [...pcts].reverse();
    return {
      text: `${f} makes ${g.name} in ${three ? 'three' : 'two'} processes, one after the other. The normal loss is ${pcts.map((p, i) => `${p}% in Process ${names[i]}`).join(', ').replace(/, (?=[^,]*$)/, ' and ')}. ${count(out)} ${g.many} of finished ${g.name} are wanted. How many ${g.many} of material must go into Process I?`,
      conventions: [LOSS_ON_EACH, 'There is no abnormal loss or gain and no work in progress.', 'No material is added after Process I.'],
      hints: ['Start with the last process and work backwards.', 'What percentage of its input does each process pass on?'],
      working: back.map((p, i) => ({
        title: `Into Process ${names[names.length - 1 - i]}`,
        text: `${count(inputFor(out, back.slice(0, i)))} ÷ ${100 - p}% = ${count(inputFor(out, back.slice(0, i + 1)))} ${g.many}`,
      })),
      explanation: `Working back, each process needs its output divided by the share it passes on. The first process needs ${count(input)} ${g.many}.`,
      answer: inputFor(out, pcts),
      errors: [
        err((out * (100 + sum)) / 100, 'Added the loss percentages to the output.', 'The losses are percentages of what goes in, not of what comes out.', true),
        err((out * 100) / (100 - sum), 'Added the percentages and worked back once.', 'Each percentage applies to a different, smaller quantity.'),
        err(pcts.reduce((u, p) => (u * (100 + p)) / 100, out), 'Added each loss on the output of its process.', 'Divide by the share passed on; do not multiply the output by the loss.'),
        err((out * 100) / (100 - last), 'Worked back through the last process only.', 'The earlier processes lose material as well.'),
      ],
    };
  },
  check: (q) => grab(q, /\. ([\d,]+) (?:kg|litres) of finished/) / percents(q).reduce((x, p) => x * (1 - p / 100), 1),
});

const twoProcessCost = figureTemplate({
  id: 'C10.final-cost-of-two-processes',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, m, g] = [pickFirm(rng), pickMonth(rng), pickGood(rng)];
    const input = rng.step(4000, 12_000, 2000);
    const [a, b] = rng.shuffle([5, 10, 15, 20]).slice(0, 2) as [number, number];
    const first = (input * (100 - a)) / 100;
    const good = (first * (100 - b)) / 100;
    const rate = rng.int(120, 340);
    const total = rate * good;
    const one = Math.round((total * (0.5 + 0.2 * rng.next())) / 1000) * 1000;
    const two = total - one;
    return {
      text: `${g.name.charAt(0).toUpperCase()}${g.name.slice(1)} at ${f} passes through two processes. In ${m} ${count(input)} ${g.many} went into Process I, and all its good output went on to Process II. Lost material has no value. What is the final cost of one ${g.one} of finished output?`,
      tables: [table(['Particulars', 'Process I', 'Process II'], [['Material, wages and overheads of the process', rupees(one), rupees(two)], ['Normal loss', `${a}%`, `${b}%`]])],
      conventions: [LOSS_ON_EACH, 'Each process lost exactly its normal loss, and there was no work in progress.'],
      hints: ['How many units come out at the very end?', 'All the money spent in both processes rests on those units.'],
      working: [
        { title: 'Output of Process I', text: `${count(input)} less ${a}% = ${count(first)} ${g.many}` },
        { title: 'Output of Process II', text: `${count(first)} less ${b}% = ${count(good)} ${g.many}` },
        { title: 'Cost per unit', text: `(${rupees(one)} + ${rupees(two)}) ÷ ${count(good)} = ${rupees(rate)}` },
      ],
      explanation: `The cost of both processes, ${rupees(total)}, rests on the ${count(good)} ${g.many} that are finished: ${rupees(rate)} each.`,
      answer: rate,
      errors: [
        err(total / ((input * (100 - a - b)) / 100), 'Took both losses on the first input.', 'Process II loses a share of what it receives, which is less than the first input.', true),
        err(total / first, 'Divided by the output of Process I.', 'Process II loses more units, and the rest must carry the cost.'),
        err(total / input, 'Divided by the input.', 'Lost units with no value carry no cost.'),
        err(two / good, 'Took only the cost of Process II.', 'The goods carry the cost of Process I with them.'),
        err((total + ((first - good) * one) / first) / good, 'Added the cost of the units lost in Process II to the total.', 'What was spent on them is already in the total.'),
      ],
    };
  },
  check: (q) => {
    const [cost, loss] = q.prompt.tables?.[0]?.rows ?? [];
    const read = (s: string | undefined) => Number((s ?? '').replace(/[^\d.]/g, ''));
    const kept = (1 - read(loss?.[1]) / 100) * (1 - read(loss?.[2]) / 100);
    return (read(cost?.[1]) + read(cost?.[2])) / (grab(q, /2026 ([\d,]+)/) * kept);
  },
});

// ---------------------------------------------------------------- c8: inter-process profit

const transferPrice = figureTemplate({
  id: 'C10.transfer-price',
  conceptId: 'c8',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, m, g] = [pickFirm(rng), pickMonth(rng), pickGood(rng)];
    const cost = 3600 * rng.int(10, 90);
    const pct = rng.pick([10, 20, 25]);
    const on: ProfitBasis = rng.pick(['cost', 'transfer price'] as const);
    const profit = transferProfit(cost, pct, on);
    const other = transferProfit(cost, pct, on === 'cost' ? 'transfer price' : 'cost');
    return {
      text: `The output of Process I at ${f} in ${m} cost ${rupees(cost)}. Process I passes this ${g.name} on to Process II at a profit of ${pct}% on ${on === 'cost' ? 'cost' : 'the transfer price'}. At what price is the output charged to Process II?`,
      hints: ['Which figure stands for 100 in the percentage?'],
      working: [
        on === 'cost'
          ? { title: 'Profit', text: `${pct}% of ${rupees(cost)} = ${rupees(profit)}` }
          : { title: 'Profit', text: `If the price is 100, cost is ${100 - pct}. Profit = ${rupees(cost)} × ${pct} ÷ ${100 - pct} = ${rupees(profit)}` },
        { title: 'Transfer price', text: `${rupees(cost)} + ${rupees(profit)} = ${rupees(cost + profit)}` },
      ],
      explanation: `With a profit of ${pct}% on ${on === 'cost' ? 'cost, the price is' : 'the transfer price, cost is'} ${on === 'cost' ? 100 + pct : 100 - pct}% of ${on === 'cost' ? 'cost' : 'the price'}, so the price is ${rupees(cost + profit)}.`,
      answer: cost + profit,
      errors: [
        err(cost + other, on === 'cost' ? 'Took the percentage on the transfer price.' : 'Took the percentage on cost.', on === 'cost' ? 'The profit is stated on cost, so cost is 100.' : 'The profit is stated on the price, so the price is 100.', true),
        err(cost - profit, 'Took the profit off the cost.', 'The next process is charged cost and profit together.'),
        err(cost + 2 * profit, 'Added the profit twice.', 'The price holds one profit only.'),
        err(profit, 'Gave the profit alone.', 'The price is cost plus profit.'),
        err(cost, 'Passed the output on at cost.', 'Here the process adds a profit before it passes the goods on.'),
      ],
    };
  },
  check: (q) => {
    const [cost = NaN, pct = NaN] = [amounts(q)[0], percents(q)[0]];
    return / on the transfer price/.test(q.prompt.text) ? cost / (1 - pct / 100) : cost * (1 + pct / 100);
  },
});

const unrealised = figureTemplate({
  id: 'C10.unrealised-profit-in-stock',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, m, g] = [pickFirm(rng), pickMonth(rng), pickGood(rng)];
    const pct = rng.pick([20, 25, 50]);
    const price = 600 * (100 + pct) * rng.int(2, 9);
    const stock = (price * rng.pick([10, 15, 20, 25, 30])) / 100;
    const profit = (price * pct) / (100 + pct);
    const held = stockLayers({ cost: price - profit, profit }, stock);
    return {
      text: `Process I of ${f} charges Process II at cost plus ${pct}%. In ${m} it passed on ${g.name} for ${rupees(price)}. At the end of the month Process II still had ${rupees(stock)} of these goods, at the price charged, with no work done on them. How much unrealised profit is in this stock?`,
      hints: ['If cost is 100, what is the price charged?'],
      working: [
        { title: 'Profit in the price', text: `Cost 100 + profit ${pct} = price ${100 + pct}, so profit is ${pct} parts in ${100 + pct}` },
        { title: 'Profit in the stock', text: `${rupees(stock)} × ${pct} ÷ ${100 + pct} = ${rupees(held.profit)}` },
      ],
      explanation: `The stock cost the business ${rupees(held.cost)}. The other ${rupees(held.profit)} is profit that no outside sale has earned yet.`,
      answer: held.profit,
      errors: [
        err((stock * pct) / 100, 'Took the percentage of the stock value.', 'The percentage is on cost, and the stock is shown at the price charged.', true),
        err(profit, 'Took the profit on everything passed on.', 'Only the goods still in stock hold unrealised profit.'),
        err(held.cost, 'Gave the cost of the stock.', 'The question asks for the profit inside its value.'),
        err((held.cost * pct) / (100 + pct), 'Took the share of profit on the cost of the stock.', `${pct} parts in ${100 + pct} is the share of profit in the price charged, not in the cost.`),
        err(((price - stock) * pct) / (100 + pct), 'Took the profit in the goods that have moved on.', 'It is the stock still held that needs a provision.'),
      ],
    };
  },
  check: (q) => {
    const stock = amounts(q)[1] ?? NaN;
    return stock - stock / (1 + (percents(q)[0] ?? NaN) / 100);
  },
});

const realised = figureTemplate({
  id: 'C10.profit-realised',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, m, g] = [pickFirm(rng), pickMonth(rng), pickGood(rng)];
    const cost = 2000 * rng.int(60, 180);
    const pct = rng.pick([20, 25, 30, 40]);
    const profit = (cost * pct) / 100;
    const price = cost + profit;
    const part = rng.pick([10, 20, 25]);
    const stock = (price * part) / 100;
    const held = stockLayers({ cost, profit }, stock);
    const sales = Math.round(((price - stock) * (1.1 + 0.15 * rng.next())) / 1000) * 1000;
    const answer = sales - (cost - held.cost);
    return {
      text: `The processes of ${f} passed ${g.name} to finished stock in ${m} at ${rupees(price)}. Of this, ${rupees(cost)} is the real cost and ${rupees(profit)} is profit added by the processes. Goods at ${rupees(stock)} of this price are still in finished stock; the rest were sold for ${rupees(sales)}. What profit did the business really earn on the goods sold?`,
      conventions: ['There was no opening stock, and there are no selling expenses.', 'Cost and profit are in the same proportion in every part of the goods.'],
      hints: ['Set aside the prices that processes charge one another. What did the goods sold really cost?'],
      working: [
        { title: 'Real cost of the closing stock', text: `${rupees(stock)} × ${rupees(cost)} ÷ ${rupees(price)} = ${rupees(held.cost)}` },
        { title: 'Real cost of the goods sold', text: `${rupees(cost)} − ${rupees(held.cost)} = ${rupees(cost - held.cost)}` },
        { title: 'Profit', text: `${rupees(sales)} − ${rupees(cost - held.cost)} = ${rupees(answer)}` },
      ],
      explanation: `The goods sold cost the business ${rupees(cost - held.cost)}, so ${rupees(answer)} has been earned. The profit of ${rupees(held.profit)} inside the closing stock must wait for a sale.`,
      answer,
      errors: [
        err(answer + held.profit, 'Counted all the profit added by the processes.', `${rupees(held.profit)} of it sits in goods that are not sold yet.`, true),
        err(sales - (price - stock), 'Took the price charged by the processes as cost.', 'That price holds profit the business added for itself.'),
        err(sales - cost, 'Charged the whole cost against the sales.', 'Part of the cost belongs to the closing stock.'),
        err(sales - held.cost, 'Charged the cost of the unsold goods against the sales.', 'It is the goods sold whose cost is set against the sales.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, cost = NaN, , stock = NaN, sales = NaN] = amounts(q);
    return sales - cost * (1 - stock / price);
  },
});

export const lossTemplates: Template[] = [
  unitCostNoScrap, unitCostScrap, abnormalUnits, abnormalLossValue, abnormalLossNet, abnormalGainValue, abnormalGainNet, scrapReceived,
  outputOfTwo, secondProcess, inputNeeded, twoProcessCost, transferPrice, unrealised, realised,
].map((t) => twoMarks(t));
