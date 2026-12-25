/** V05 figure templates on whole projects: conditions between them, a year of waiting, several budgets, and the step in the total when a budget grows. */
import type { Template } from '../api';
import type { Rng } from '../rng';
import { feasibleSets, keepsConditions, startsWithin, type Conditions, type Proposal } from '@/engine/investment/rationing';
import {
  LAKH, ONCE, WHOLE, YEARS_NOW, at, byIndex, computedTextTemplate, drawProposals, err, figureTemplate, grab, inOrder, index, keyed, lakh, letter,
  names, pickOwner, proposals, readProposals, same, sum, tidy, twoMarks,
} from './V05.shared';

/** Draws again until the figures fit, so that a narrow condition does not cost a whole attempt. */
const often = <T>(build: (rng: Rng) => T | null) => (rng: Rng): T | null => {
  for (let i = 0; i < 20; i++) {
    const made = build(rng);
    if (made) return made;
  }
  return null;
};
const money = (ps: readonly Proposal[], picks: readonly number[], t = 0) => sum(picks.map((i) => at(at(ps, i).outlays, t)));
const gain = (ps: readonly Proposal[], picks: readonly number[]) => sum(picks.map((i) => at(ps, i).npv));
const added = (ps: readonly Proposal[], picks: readonly number[]) => `${picks.map((i) => at(ps, i).npv).join(' + ')} = ${lakh(gain(ps, picks))}`;

const bestOfFour = figureTemplate({
  id: 'V05.best-set-of-four',
  conceptId: 'c6',
  difficulty: 'easy',
  format: LAKH,
  build: often((rng) => {
    const ps = drawProposals(rng, 4);
    if (!ps) return null;
    const need = money(ps, [0, 1, 2, 3]);
    const budget = Math.round((need * rng.pick([0.5, 0.55, 0.6, 0.65])) / 10) * 10;
    const rules: Conditions = { needs: [[3, 0]] };
    const sets = feasibleSets(ps, [budget], rules);
    const [best, second] = [at(sets, 0), at(sets, 1)];
    const free = at(feasibleSets(ps, [budget]), 0);
    if (best.picks.length < 2 || best.npv - second.npv < 1) return null;
    const greedy = inOrder(ps, byIndex(ps), [budget], (p) => keepsConditions([...p], rules));
    const over = feasibleSets(ps, [1e9], rules).filter((x) => x.npv > best.npv);
    const dear = at(over, over.length - 1);
    return {
      text: `${pickOwner(rng)} can spend ${lakh(budget)} this year. ${WHOLE} Project D is an extension of project A and is possible only if A is carried out. What is the highest total NPV?`,
      tables: [proposals(ps)],
      conventions: ['The limit holds for this year only, and a project that is not taken up now is lost.', ONCE],
      hints: ['Which sets of projects cost no more than the budget?', 'Strike out every set that has D without A.'],
      working: [
        { title: `Best set: ${names(best.picks)}`, text: `Outlay ${best.picks.map((i) => at(at(ps, i).outlays, 0)).join(' + ')} = ${lakh(money(ps, best.picks))}. NPV ${added(ps, best.picks)}` },
        { title: `Next best: ${names(second.picks)}`, text: `Outlay ${lakh(money(ps, second.picks))}. NPV ${added(ps, second.picks)}` },
      ],
      explanation: `${names(best.picks)} add ${lakh(best.npv)}. Every other set within the budget adds less, or has D without A.`,
      answer: best.npv,
      errors: keyed(rng, [
        err(greedy.npv, 'Went down the list by NPV for each rupee.', 'With whole projects this order can leave money unused. Compare the sets.'),
        err(second.npv, 'Stopped at a good set.', `${names(best.picks)} fit the budget as well, and add more.`),
        err(free.npv, 'Overlooked that D needs A.', 'D cannot be carried out alone.'),
        err(at(sets, 2)?.npv ?? NaN, 'Stopped at a set that uses much of the budget.', 'It is the NPV that counts, not the money that is used.'),
        err(dear.npv, 'Took a set that is too dear.', `${names(dear.picks)} need ${lakh(money(ps, dear.picks))}.`),
        err(gain(ps, [0, 1, 2, 3]), 'Added up all four projects.', `They need ${lakh(need)}.`),
      ], 2),
    };
  }),
  check: (q) => at(feasibleSets(readProposals(q), [grab(q, /spend ₹ ([\d,]+) lakh/)], { needs: [[3, 0]] }), 0).npv,
});

const conditions = figureTemplate({
  id: 'V05.best-set-with-conditions',
  conceptId: 'c2',
  difficulty: 'medium',
  format: LAKH,
  build: often((rng) => {
    const ps = drawProposals(rng, 5, 20, 80, 0.02);
    if (!ps) return null;
    const need = money(ps, [0, 1, 2, 3, 4]);
    const budget = Math.round((need * rng.pick([0.5, 0.55, 0.6])) / 10) * 10;
    const rules: Conditions = { clash: [[0, 1]], needs: [[4, 2]] };
    const sets = feasibleSets(ps, [budget], rules);
    const [best, second] = [at(sets, 0), at(sets, 1)];
    const noClash = at(feasibleSets(ps, [budget], { needs: [[4, 2]] }), 0);
    const noNeed = at(feasibleSets(ps, [budget], { clash: [[0, 1]] }), 0);
    const free = at(feasibleSets(ps, [budget]), 0);
    // At least one of the conditions changes the choice.
    if (best.picks.length < 2 || free.npv === best.npv || best.npv - second.npv < 1) return null;
    const greedy = inOrder(ps, byIndex(ps), [budget], (p) => keepsConditions(p, { clash: [[0, 1]] }) && (!p.includes(4) || p.includes(2)));
    return {
      text: `${pickOwner(rng)} has ${lakh(budget)} for projects this year. ${WHOLE} Projects A and B would stand on the same plot, so only one of them is possible. Project E uses the steam that project C gives off, so it cannot run without C. What is the highest total NPV?`,
      tables: [proposals(ps)],
      conventions: ['The limit holds for this year only, and a project that is not taken up now is lost.', ONCE],
      hints: ['Group the sets: with A, with B, or with neither of them.', 'In each group, E may come in only beside C.'],
      working: [
        { title: `Best set: ${names(best.picks)}`, text: `Outlay ${lakh(money(ps, best.picks))}. NPV ${added(ps, best.picks)}` },
        { title: `Next best: ${names(second.picks)}`, text: `Outlay ${lakh(money(ps, second.picks))}. NPV ${added(ps, second.picks)}` },
        { title: `Without the two conditions: ${names(free.picks)}`, text: `NPV ${added(ps, free.picks)}, but this set is not possible` },
      ],
      explanation: `${names(best.picks)} are the best set that keeps to the budget, to the plot and to the need for steam.`,
      answer: best.npv,
      errors: keyed(rng, [
        err(noClash.npv, 'Took both A and B.', 'There is one plot, so they exclude each other.'),
        err(noNeed.npv, 'Took E without C.', 'E has no steam then.'),
        err(greedy.npv, 'Went down the list by NPV for each rupee.', 'With whole projects this order can leave money unused.'),
        err(second.npv, 'Stopped at a good set.', `${names(best.picks)} are possible as well, and add more.`),
        err(free.npv, 'Overlooked both conditions.', 'A and B exclude each other, and E needs C.'),
      ].filter((e) => e.value !== best.npv), 2),
    };
  }),
  check: (q) => at(feasibleSets(readProposals(q), [grab(q, /has ₹ ([\d,]+) lakh/)], { clash: [[0, 1]], needs: [[4, 2]] }), 0).npv,
});

/** Best total when A and B together cost less: the pair is a proposal of its own. */
function withPair(ps: readonly Proposal[], budget: number, off: number) {
  const pair: Proposal = { outlays: [money(ps, [0, 1]) - off], npv: gain(ps, [0, 1]) + off };
  const five = [...ps, pair];
  return feasibleSets(five, [budget], { clash: [[0, 1], [0, 4], [1, 4]] });
}
const jointSaving = figureTemplate({
  id: 'V05.pair-that-costs-less-together',
  conceptId: 'c2',
  difficulty: 'medium',
  format: LAKH,
  build: often((rng) => {
    const ps = drawProposals(rng, 4);
    if (!ps) return null;
    const off = rng.pick([5, 10, 15, 20]);
    const budget = rng.step(90, 180, 10);
    const sets = withPair(ps, budget, off);
    const [best, second] = [at(sets, 0), at(sets, 1)];
    const alone = at(feasibleSets(ps, [budget]), 0);
    if (!best.picks.includes(4) || best.npv - second.npv < 1 || money(ps, [0, 1]) < 5 * off || budget >= money(ps, [0, 1, 2, 3]) - off) return null;
    const others = best.picks.filter((i) => i !== 4);
    const list = names([0, 1, ...others]);
    return {
      text: `${pickOwner(rng)} can spend ${lakh(budget)} this year. ${WHOLE} The projects do not depend on each other. But if A and B are carried out together, they share a site office and a crane, and the two together cost ${lakh(off)} less. What is the highest total NPV?`,
      tables: [proposals(ps)],
      conventions: ['The table shows each project by itself. All outlays are paid now. Ignore tax.', ONCE],
      hints: ['Write A and B together into the list, as a proposal of its own.', 'An outlay that is not paid also raises the NPV.'],
      working: [
        { title: 'A and B together', text: `Outlay ${money(ps, [0, 1])} − ${off} = ${lakh(money(ps, [0, 1]) - off)}. NPV ${gain(ps, [0, 1])} + ${off} = ${lakh(gain(ps, [0, 1]) + off)}` },
        { title: `Best set: ${list}`, text: `Outlay ${lakh(money(ps, [0, 1, ...others]) - off)}. NPV ${lakh(best.npv)}` },
        { title: 'Best without the saving', text: `${names(alone.picks)}: NPV ${lakh(alone.npv)}` },
      ],
      explanation: `The pair needs less money and has a higher NPV than A and B counted one by one. With it, ${list} add ${lakh(best.npv)}.`,
      answer: best.npv,
      errors: keyed(rng, [
        err(best.npv - off, 'Used the saving for the budget only.', 'Money that is not paid out also raises NPV, rupee for rupee.'),
        err(alone.npv, 'Overlooked the saving.', 'Together, A and B cost less than the table shows.'),
        err(best.npv + off, 'Counted the saving for A and once more for B.', 'It is one saving for the pair.'),
        err(second.npv, 'Stopped at a good set.', `${list} fit the budget as well, and add more.`),
        err(gain(ps, [0, 1, 2, 3]) + off, 'Added up all projects.', 'They cost more than there is.'),
      ], 2),
    };
  }),
  check: (q) => at(withPair(readProposals(q), grab(q, /spend ₹ ([\d,]+) lakh/), grab(q, /cost ₹ ([\d,]+) lakh less/)), 0).npv,
});

// ---------------------------------------------------------------- projects that can wait

const FACTORS = [[8, 0.926], [10, 0.909], [12, 0.893], [14, 0.877], [15, 0.87], [16, 0.862]] as const;
const waitLoss = figureTemplate({
  id: 'V05.value-lost-by-waiting-a-year',
  conceptId: 'c3',
  difficulty: 'easy',
  format: LAKH,
  build: often((rng) => {
    const [k, f] = rng.pick(FACTORS);
    const npv = rng.step(20, 90, 5);
    const outlay = npv * rng.pick([2, 3, 4]);
    // A product that ends on a half paisa step, such as 85 × 0.893, would be rounded one way in one line and the other way in the next.
    if (Math.round(npv * f * 1000) % 10 !== 0) return null;
    return {
      text: `Money is short this year, and ${pickOwner(rng)} thinks of starting a project a year later. The project costs ${lakh(outlay)}, and its NPV is ${lakh(npv)} if it starts now. If it starts in a year, all its flows are the same, but each comes a year later. The cost of capital is ${k}%, and the factor for one year is ${f}. How much NPV does the firm lose by waiting, in money of today?`,
      conventions: ['Next year there is enough money.'],
      hints: ['What is an NPV worth today if it is earned a year from now?'],
      working: [
        { title: 'NPV with a start in a year', text: `${npv} × ${f} = ${lakh(npv * f)} in money of today` },
        { title: 'Lost by waiting', text: `${npv} − ${tidy(npv * f)} = ${lakh(npv - npv * f)}` },
      ],
      explanation: `Waiting costs ${lakh(npv - npv * f)}. The outlay is paid a year later too, and this is already in the NPV.`,
      answer: tidy(npv - npv * f),
      errors: keyed(rng, [
        err(tidy(npv * f), 'Gave what is left of the NPV.', 'The question asks for the loss.'),
        err(tidy((npv - npv * f) * f), 'Discounted the loss once more.', 'It is in money of today already.'),
        err(tidy(outlay - outlay * f), 'Discounted the outlay.', 'The outlay is only one of the flows. All of them move by a year, and so does the NPV.'),
        err(tidy(npv - npv * f * f), 'Let the project wait for two years.', 'It waits for one year.'),
        err(tidy((outlay + npv) * (1 - f)), 'Took the loss on the inflows alone.', 'The outlay is paid later as well.'),
      ], 3),
    };
  }),
  check: (q) => tidy(grab(q, /NPV is ₹ ([\d,]+) lakh/) * (1 - grab(q, /one year is ([\d.]+\d)/))),
});

const whoWaits = computedTextTemplate({
  id: 'V05.which-project-waits',
  conceptId: 'c3',
  difficulty: 'medium',
  build: often((rng) => {
    const ps = drawProposals(rng, 4, 20, 90);
    if (!ps) return null;
    const need = money(ps, [0, 1, 2, 3]);
    const short = rng.step(20, 60, 10);
    const [k, f] = rng.pick(FACTORS);
    const able = [0, 1, 2, 3].filter((i) => money(ps, [i]) >= short);
    const wait = [...able].sort((a, b) => at(ps, a).npv - at(ps, b).npv)[0];
    const small = [0, 1, 2, 3].sort((a, b) => at(ps, a).npv - at(ps, b).npv)[0] as number;
    if (wait === undefined || able.length < 2 || able.length > 3 || new Set(ps.map((p) => p.npv)).size < 4) return null;
    const second = [...able].sort((a, b) => at(ps, a).npv - at(ps, b).npv)[1] as number;
    if (at(ps, second).npv - at(ps, wait).npv < 2 || (small === wait && rng.bool(0.6))) return null;
    const lowIndex = at([...byIndex(ps)].reverse(), 0);
    const loss = (i: number) => lakh(at(ps, i).npv * (1 - f));
    const wrong = [0, 1, 2, 3].filter((i) => i !== wait);
    const key = small !== wait ? small : lowIndex !== wait ? lowIndex : second;
    return {
      text: `${pickOwner(rng)} wants to carry out all four projects below. They need ${lakh(need)}, but only ${lakh(need - short)} can be spent this year. Next year there is money enough. A project that waits has the same flows a year later. The board allows only **one** project to wait. Which one should it be?`,
      tables: [proposals(ps)],
      conventions: [WHOLE, `The cost of capital is ${k}%, and the factor for one year is ${f}. The table shows the NPV for a start now.`],
      hints: ['How much money must the project set free?', 'What does each of the projects lose by waiting?'],
      working: [
        { title: 'Money that is short', text: lakh(short) },
        { title: 'Projects that set enough free', text: names(able) },
        { title: 'NPV lost by a year of waiting', text: able.map((i) => `${letter(i)}: ${at(ps, i).npv} × (1 − ${f}) = ${loss(i)}`).join('; ') },
      ],
      explanation: `${letter(wait)} sets enough money free and loses only ${loss(wait)}.`,
      correct: `Project ${letter(wait)}`,
      errors: wrong.map((i) =>
        err(
          `Project ${letter(i)}`,
          !able.includes(i) ? 'Picked a project that is too small.' : i === lowIndex ? 'Picked the project with the lowest NPV for each rupee.' : 'Picked a project that loses more.',
          !able.includes(i) ? `It sets only ${lakh(money(ps, [i]))} free, and ${lakh(short)} is needed.` : `It would lose ${loss(i)}. Only one project waits, so the loss in total counts.`,
          i === key ? true : undefined,
        ),
      ),
    };
  }),
  check(q) {
    const ps = readProposals(q).map((p) => ({ outlay: at(p.outlays, 0), npv: p.npv }));
    const best = startsWithin(ps, grab(q, /only ₹ ([\d,]+) lakh can be spent/), 0.9).find((s) => s.now.length === 3);
    return `Project ${letter([0, 1, 2, 3].find((i) => !best?.now.includes(i)) ?? 0)}`;
  },
});

const delayPlan = figureTemplate({
  id: 'V05.npv-with-a-year-of-delay',
  conceptId: 'c3',
  difficulty: 'complex',
  format: LAKH,
  build: often((rng) => {
    const ps = drawProposals(rng, 4, 20, 90);
    if (!ps) return null;
    const [k, f] = rng.pick(FACTORS);
    const need = money(ps, [0, 1, 2, 3]);
    const budget = Math.round((need * rng.pick([0.5, 0.55, 0.6, 0.65])) / 10) * 10;
    const all = startsWithin(ps.map((p) => ({ outlay: at(p.outlays, 0), npv: p.npv })), budget, f);
    const [best, second] = [at(all, 0), at(all, 1)];
    const greedy = inOrder(ps, byIndex(ps), [budget]);
    const value = (now: readonly number[]) => tidy(gain(ps, now) + f * gain(ps, [0, 1, 2, 3].filter((i) => !now.includes(i))));
    if (best.npv - second.npv < 0.1 || best.now.length < 2 || same(greedy.picks, best.now)) return null;
    const later = [0, 1, 2, 3].filter((i) => !best.now.includes(i));
    return {
      text: `${pickOwner(rng)} may spend ${lakh(budget)} this year. Next year there will be money for everything that is left over. ${WHOLE} A project that waits has the same flows, each a year later. What is the highest total NPV of all four projects, in money of today?`,
      tables: [proposals(ps)],
      conventions: [`The cost of capital is ${k}%, and the factor for one year is ${f}. The table shows the NPV for a start now.`],
      hints: ['No project is lost. A project that waits keeps most of its NPV.', 'So the set that starts now should have as much NPV as possible.'],
      working: [
        { title: `Start now: ${names(best.now)}`, text: `Outlay ${lakh(money(ps, best.now))}. NPV ${added(ps, best.now)}` },
        { title: `Start in a year: ${names(later)}`, text: `NPV (${later.map((i) => at(ps, i).npv).join(' + ')}) × ${f} = ${lakh(gain(ps, later) * f)}` },
        { title: 'Total', text: lakh(best.npv) },
      ],
      explanation: `With ${names(best.now)} now and ${names(later)} next year, the four projects add ${lakh(best.npv)}. Only ${lakh(gain(ps, later) * (1 - f))} is lost by waiting.`,
      answer: tidy(best.npv),
      errors: keyed(rng, [
        err(value(greedy.picks), 'Started projects in the order of NPV for each rupee.', `With whole projects, ${names(best.now)} use this year’s money better.`),
        err(gain(ps, best.now), 'Dropped the projects that do not start now.', 'They start next year and still add NPV.'),
        err(gain(ps, [0, 1, 2, 3]), 'Overlooked the cost of waiting.', 'A later NPV is worth less today.'),
        err(tidy(gain(ps, [0, 1, 2, 3]) * f), 'Discounted the NPV of all projects.', `${names(best.now)} start now.`),
        err(tidy(best.npv - gain(ps, later) * f + gain(ps, later) * f * f), 'Let the other projects wait for two years.', 'They wait for one year.'),
      ], 2),
    };
  }),
  check(q) {
    const f = Number(/one year is (0\.\d+)/.exec(q.conventions.join(' '))?.[1]);
    return tidy(at(startsWithin(readProposals(q).map((p) => ({ outlay: at(p.outlays, 0), npv: p.npv })), grab(q, /spend ₹ ([\d,]+) lakh/), f), 0).npv);
  },
});

// ---------------------------------------------------------------- two budgets and a budget that grows

const twoBudgets = computedTextTemplate({
  id: 'V05.best-set-over-two-budgets',
  conceptId: 'c6',
  difficulty: 'complex',
  build: often((rng) => {
    const first = drawProposals(rng, 5, 20, 70, 0.015);
    if (!first) return null;
    const ps = first.map((p) => ({ outlays: [at(p.outlays, 0), rng.step(0, 50, 10)], npv: p.npv }));
    const budgets = [0, 1].map((t) => Math.round((money(ps, [0, 1, 2, 3, 4], t) * rng.pick([0.5, 0.55, 0.6, 0.65])) / 10) * 10);
    const rules: Conditions = { clash: [[1, 2]] };
    const sets = feasibleSets(ps, budgets, rules);
    const [best, second] = [at(sets, 0), at(sets, 1)];
    if (best.picks.length < 2 || best.npv - second.npv < 1) return null;
    const oneBudget = feasibleSets(ps.map((p) => ({ ...p, outlays: [at(p.outlays, 0)] })), [at(budgets, 0)], rules).find((s) => s.npv > best.npv);
    const clashing = feasibleSets(ps, budgets).find((s) => s.npv > best.npv);
    const tooDear = feasibleSets(ps, [1e9, at(budgets, 1)], rules).find((s) => s.npv > best.npv);
    if (!oneBudget) return null;
    const greedy = inOrder(ps, byIndex(ps), budgets, (p) => keepsConditions(p, rules));
    const set = (p: readonly number[]) => names(p);
    const wrong = [
      err(set(oneBudget.picks), 'Looked at the first budget only.', `In a year, this set needs ${lakh(money(ps, oneBudget.picks, 1))}, and there is ${lakh(at(budgets, 1))}.`, true),
      ...(clashing ? [err(set(clashing.picks), 'Took B and C together.', 'They exclude each other.')] : []),
      ...(!same(greedy.picks, best.picks) ? [err(set(greedy.picks), 'Went down the list by NPV for each rupee of the first outlay.', `This set adds only ${lakh(greedy.npv)}. The order looks at one budget and at single projects.`)] : []),
      ...(tooDear ? [err(set(tooDear.picks), 'Looked at the second budget only.', `This set needs ${lakh(money(ps, tooDear.picks))} now, and there is ${lakh(at(budgets, 0))}.`)] : []),
      err(set(second.picks), 'Stopped at a good set.', `It adds ${lakh(second.npv)}. ${names(best.picks)} add more.`),
    ];
    const kept = wrong.filter((e, i) => wrong.findIndex((x) => x.value === e.value) === i).slice(0, 3);
    if (kept.length < 3) return null;
    return {
      text: `${pickOwner(rng)} plans its investment over two years. It can spend ${lakh(at(budgets, 0))} now and ${lakh(at(budgets, 1))} in a year. ${WHOLE} Projects B and C serve the same market, so at most one of them makes sense. Which projects should it carry out?`,
      tables: [proposals(ps, YEARS_NOW)],
      conventions: ['A project needs both of its outlays. Money that is not spent now cannot be kept for the next year. All starts are now or never.'],
      hints: ['Write down the sets that keep the first budget, then test each with the second.', 'B and C never stand in one set.'],
      working: [
        { title: `Best set: ${names(best.picks)}`, text: `Now ${lakh(money(ps, best.picks))}, in a year ${lakh(money(ps, best.picks, 1))}. NPV ${added(ps, best.picks)}` },
        { title: `Next best: ${names(second.picks)}`, text: `NPV ${added(ps, second.picks)}` },
        { title: `${names(oneBudget.picks)}`, text: `NPV ${lakh(oneBudget.npv)}, but ${lakh(money(ps, oneBudget.picks, 1))} is needed in a year` },
      ],
      explanation: `${names(best.picks)} keep both budgets and add ${lakh(best.npv)}, more than any other set that is possible.`,
      correct: set(best.picks),
      errors: kept,
    };
  }),
  check: (q) => names(at(feasibleSets(readProposals(q), [grab(q, /spend ₹ ([\d,]+) lakh now/), grab(q, /now and ₹ ([\d,]+) lakh/)], { clash: [[1, 2]] }), 0).picks),
});

const budgetStep = figureTemplate({
  id: 'V05.gain-from-a-larger-budget',
  conceptId: 'c7',
  difficulty: 'complex',
  format: LAKH,
  build: often((rng) => {
    const ps = drawProposals(rng, 4);
    if (!ps) return null;
    const need = money(ps, [0, 1, 2, 3]);
    const budget = Math.round((need * rng.pick([0.45, 0.5, 0.55, 0.6])) / 10) * 10;
    const more = rng.pick([10, 20, 30]);
    const [before, after] = [feasibleSets(ps, [budget]), feasibleSets(ps, [budget + more])];
    const [b, a] = [at(before, 0), at(after, 0)];
    const answer = a.npv - b.npv;
    if (answer < 2 || b.npv - at(before, 1).npv < 1 || a.npv - at(after, 1).npv < 1 || budget + more >= need) return null;
    // The dual price of the same budget if projects could be split.
    let left = budget;
    const cut = byIndex(ps).find((i) => (left -= at(at(ps, i).outlays, 0)) < 0) ?? 0;
    const price = index(at(ps, cut));
    const best = at(byIndex(ps), 0);
    const addable = [0, 1, 2, 3].filter((i) => !b.picks.includes(i) && money(ps, [i]) <= more + budget - money(ps, b.picks));
    const addOne = Math.max(0, ...addable.map((i) => at(ps, i).npv));
    return {
      text: `${pickOwner(rng)} has a budget of ${lakh(budget)} for the projects below. ${WHOLE} The board could raise the budget by ${lakh(more)}. By how much would the highest total NPV rise?`,
      tables: [proposals(ps)],
      conventions: ['The limit holds for this year only, and a project that is not taken up now is lost.', ONCE],
      hints: ['Find the best set twice: with the old budget and with the new one.', 'The new set may leave out a project that was in the old one.'],
      working: [
        { title: `Old budget: ${names(b.picks)}`, text: `Outlay ${lakh(money(ps, b.picks))}. NPV ${added(ps, b.picks)}` },
        { title: `New budget: ${names(a.picks)}`, text: `Outlay ${lakh(money(ps, a.picks))}. NPV ${added(ps, a.picks)}` },
        { title: 'Rise', text: `${a.npv} − ${b.npv} = ${lakh(answer)}` },
      ],
      explanation: `The rise is ${lakh(answer)}. With whole projects the total moves in steps. A dual price, read as if projects could be split, would give ${lakh(price * more)}.`,
      answer,
      errors: keyed(rng, [
        err(tidy(price * more), `Used the NPV for each rupee of project ${letter(cut)}, at which the list is cut.`, 'That is the dual price for projects that can be split. Whole projects move in steps.'),
        err(tidy(index(at(ps, best)) * more), 'Used the NPV for each rupee of the best project.', 'That project is in the plan already.'),
        err(addOne, 'Kept the old set and added a project.', 'With more money, a different set may be better.'),
        err(a.npv - at(before, 1).npv, 'Compared with a set that was not the best one before.', `The best set for ${lakh(budget)} is ${names(b.picks)}.`),
        err(at(after, 1).npv - b.npv, 'Overlooked a better set for the new budget.', `${names(a.picks)} add the most.`),
      ].filter((e) => e.value > 0 && Math.abs(e.value - answer) > 1e-6), 2),
    };
  }),
  check(q) {
    const ps = readProposals(q);
    const [b, m] = [grab(q, /budget of ₹ ([\d,]+) lakh/), grab(q, /budget by ₹ ([\d,]+) lakh/)];
    return at(feasibleSets(ps, [b + m]), 0).npv - at(feasibleSets(ps, [b]), 0).npv;
  },
});

export const setTemplates: Template[] = [bestOfFour, conditions, jointSaving, waitLoss, whoWaits, delayPlan, twoBudgets, budgetStep].map((t) => twoMarks(t as Template));
