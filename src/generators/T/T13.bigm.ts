/** T13 figure templates on the big M method: the index row with a penalty, and the first turn. */
import { bigIndex, firstBigTable, nextTurn, solveBigM, type Need } from '@/engine/operations/bigm';
import { frac } from '@/engine/operations/simplex';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { computedTextTemplate, count, err } from '../C/costing.shared';
import { X, again, at, bigTableau, ft, needText, objective, penaltyText, readNeeds, twoMarks, weightText } from './T13.shared';

const INDEX = 'The index row is Zj − Cj. M is a figure far above all others.';
const problemText = (cost: readonly number[], needs: readonly Need[]) =>
  `A lowest cost is found by the big M method. The problem is:\n${objective('Minimise', 'C', cost, X)}\nsubject to\n${needs.map(needText).join('\n')}\nx₁, x₂ ≥ 0\n\nWith the signs of the cost turned, the objective is:\n${penaltyText(cost, needs)}`;
function draw(rng: Rng, senses: readonly Need['sense'][]): { cost: number[]; needs: Need[] } {
  return {
    cost: [rng.int(5, 40), rng.int(5, 40)],
    needs: senses.map((sense) => ({ takes: [rng.int(1, 6), rng.int(1, 6)], sense, rhs: rng.step(40, 240, 10) })),
  };
}
const big = (m: number, k: number) => weightText({ m: frac(m), k: frac(k) });

const penaltyIndex = computedTextTemplate({
  id: 'T13.index-with-a-penalty',
  conceptId: 'c2',
  difficulty: 'medium',
  build: again(20, (rng) => {
    const senses = rng.pick([['>=', '>='], ['>=', '='], ['>=', '>=', '<='], ['>=', '=', '<='], ['=', '>=', '<=']] as const);
    const { cost, needs } = draw(rng, senses);
    const j = rng.int(0, 1);
    const name = at(X, j);
    const c = at(cost, j);
    const own = needs.flatMap((n, i) => (n.sense === '<=' ? [] : [{ k: at(n.takes, j), art: `A${'₁₂₃'[i]}` }]));
    const all = own.reduce((s, x) => s + x.k, 0);
    const loose = needs.filter((n) => n.sense === '<=').reduce((s, n) => s + at(n.takes, j), 0);
    // Only problems that have a plan, and where the M add up to more than one for each row.
    if (all === own.length || !solveBigM(cost, needs).feasible) return null;
    return {
      text: `${problemText(cost, needs)}\n\nWhat is Zj − Cj for the column ${name} in the first table?`,
      conventions: [INDEX],
      hints: ['Which variables fill the first basis, and what is their Cb?', `Cj of ${name} is −${c}. What happens when it is taken off?`],
      working: [
        { title: 'Zj', text: `${own.map((x) => `−M × ${x.k}`).join(' + ')}${loose > 0 ? ` + 0 × ${loose}` : ''} = ${big(-all, 0)}` },
        { title: 'Zj − Cj', text: `${big(-all, 0)} − (−${c}) = ${big(-all, c)}` },
      ],
      explanation: `${big(-all, c)}. ${own.map((x) => x.art).join(' and ')} stand in the basis with −M each${loose > 0 ? ', and the slack with nil' : ''}. As M is far above all other figures, this is well below nil: ${name} would drive out the artificial variables.`,
      correct: big(-all, c),
      errors: [
        err(big(all, -c), 'Took Cj − Zj.', 'The question asks for Zj − Cj, so Cj is taken off.', true),
        ...rng.shuffle([
          err(big(-all, -c), 'Took off the cost with the wrong sign.', `Cj is −${c}, and taking off −${c} adds ${c}.`),
          err(count(c), 'Left out the penalty.', 'The artificial variables are in the basis, and each has the Cb −M.'),
          ...(loose > 0 ? [err(big(-all - loose, c), 'Gave the slack a penalty as well.', 'A slack has a contribution of nil. Only artificial variables get −M.')] : []),
          err(big(-own.length, c), 'Counted M once for each artificial variable.', `Each −M is multiplied by the figure in the column of ${name}.`),
          err(big(-at(own, 0).k, c), 'Stopped after the first artificial variable.', 'Every row of the basis counts.'),
        ]),
      ].filter((e, i, xs) => e.value !== big(-all, c) && xs.findIndex((x) => x.value === e.value) === i).slice(0, 3),
    };
  }),
  check(q) {
    const { cost, needs } = readNeeds(q.prompt.text.split('\n\nWith the signs')[0] as string);
    const j = X.indexOf(/column (\S+) in the first/.exec(q.prompt.text)?.[1] ?? '');
    return weightText(at(bigIndex(firstBigTable(cost, needs)), j));
  },
});

const say = (enters: string, leaves: string) => `${enters} enters, ${leaves} leaves`;
const firstTurn = computedTextTemplate({
  id: 'T13.first-turn-with-big-m',
  conceptId: 'c3',
  difficulty: 'complex',
  build: again(60, (rng) => {
    const { cost, needs } = draw(rng, rng.pick([['>=', '>='], ['>=', '>='], ['>=', '='], ['=', '>=']] as const));
    const t = firstBigTable(cost, needs);
    const n = nextTurn(t);
    if (!n || n.tie || !solveBigM(cost, needs).feasible) return null;
    const other = 1 - n.col;
    const index = bigIndex(t);
    // In most questions the dearer material enters, so that the costs alone lead astray.
    if (at(cost, n.col) <= at(cost, other) && rng.bool(0.8)) return null;
    const ratio = (j: number) => needs.map((x) => x.rhs / at(x.takes, j));
    const [r1, r2] = ratio(other);
    if (r1 === r2) return null;
    const wrongRow = (r1 as number) < (r2 as number) ? 0 : 1;
    const art = ['A₁', 'A₂'];
    const [own, not] = [at(X, n.col), at(X, other)];
    const [w1, w2] = [weightText(at(index, n.col)), weightText(at(index, other))];
    const dear = at(cost, n.col) > at(cost, other);
    return {
      text: `${problemText(cost, needs)}\n\nThe first table is given. Which variable enters, and which leaves?`,
      tables: [bigTableau(t)],
      conventions: [INDEX, 'The most negative figure enters.'],
      hints: ['Compare the number of M first. The plain figures decide only if the M are equal.', 'Then divide the quantities by the figures of the entering column.'],
      working: [
        { title: 'Index row', text: `${own}: ${w1}; ${not}: ${w2}` },
        { title: 'Ratios', text: needs.map((x, i) => `${at(art, i)}: ${count(x.rhs)} ÷ ${at(x.takes, n.col)} = ${ft(frac(x.rhs, at(x.takes, n.col)))}`).join('; ') },
      ],
      explanation: `${w1} is the lowest figure, as M outweighs every cost. So ${own} enters. ${at(art, n.row)} has the lowest ratio and leaves.`,
      correct: say(own, at(art, n.row)),
      errors: [
        err(say(not, at(art, wrongRow)), dear ? 'Went by the costs alone.' : 'Entered a figure that is not the lowest.', `${w1} is lower than ${w2}, since M is far above every cost.`, true),
        err(say(own, at(art, 1 - n.row)), 'Let the row with the higher ratio leave.', `Then ${at(art, n.row)} would fall below nil.`),
        err(say(not, at(art, 1 - wrongRow)), 'Mixed up both rules.', `${own} has the lowest index, and the lowest ratio leaves.`),
      ],
    };
  }),
  check(q) {
    const { cost, needs } = readNeeds(q.prompt.text.split('\n\nWith the signs')[0] as string);
    const t = firstBigTable(cost, needs);
    const n = nextTurn(t);
    return n ? say(at(t.names, n.col), at(t.names, at(t.basis, n.row))) : '';
  },
});

export const bigMTemplates: Template[] = [penaltyIndex, firstTurn].map((t) => twoMarks(t));
