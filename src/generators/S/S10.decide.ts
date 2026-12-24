/** S10 templates, second half: critical success factors (c5), biases (c6), techniques for better decisions and groupthink (c7). */
import { table } from '@/content/rich';
import type { Template } from '../api';
import { count, figureTemplate, pickFirm, type OptionFormat } from '../C/costing.shared';
import { atTwoMarks, classifyTemplate, computedTextTemplate, err, fact, factTemplate, item, matchTemplate, placed, scene, sceneTemplate, sortTemplate, statementsTemplate, tfTemplate, type Fact, type Scene, type Sorted } from './S06.kit';

const CRORE: OptionFormat = { dp: 0, text: (n) => `₹ ${count(n)} crore`, roundingNote: 'Amounts in the options are rounded to the nearest crore.' };
const num = (s: string | undefined) => Number((s ?? '').replace(/[%₹,\s]/g, ''));

// ---------------------------------------------------------------- c5

type Source = 'structure' | 'position' | 'environment' | 'moment';
export const SOURCE_ITEMS = [
  item<Source>('Nobody buys a tractor without a workshop nearby. Every maker of tractors must therefore have a dense net of workshops.', 'structure', 'position', 'It holds for every maker in this trade.'),
  item<Source>('Whoever sells fresh fish, large or small, must keep it cold from the boat to the plate.', 'structure', 'environment', 'The nature of the trade demands it of all sellers.'),
  item<Source>('In the cement trade every producer lives or dies by the cost of fuel and freight.', 'structure', 'moment', 'It lies in the trade and touches each of its firms.'),
  item<Source>('Any firm that carries parcels must be able to say at any time where a parcel is.', 'structure', 'position', 'All buyers in this trade expect it, whichever firm they choose.'),
  item<Source>('As the smallest of nine paint makers, Rangoli must shine with colours mixed to order. The large ones need not do so.', 'position', 'structure', 'It follows from the place of this firm among its rivals.'),
  item<Source>('A call centre lives in a city where many young people speak four languages. To use this skill better than others is what matters for it.', 'position', 'environment', 'The place in which the firm works gives it this key to success.'),
  item<Source>('Kosh Bank has decided to serve only farmers. So its people must understand harvests better than those of any other bank.', 'position', 'structure', 'It follows from the strategy that this bank has chosen.'),
  item<Source>('One airline has chosen to be the cheapest. For it, short stops on the ground are vital. A rival that sells comfort can take more time.', 'position', 'structure', 'The strategy of the firm makes this factor critical.'),
  item<Source>('Since the state has opened the power trade to private firms, whoever obtains a licence early has a great lead.', 'environment', 'moment', 'A change in public policy has made this factor critical.'),
  item<Source>('With interest at its highest for years, sound finances now decide which firms, in whatever trade, can still grow.', 'environment', 'structure', 'The state of the economy brings this about.'),
  item<Source>('All over the country people have begun to care about waste. Firms of every kind now win or lose with their packing.', 'environment', 'structure', 'A change in society touches firms far beyond one trade.'),
  item<Source>('New rules on data hold for all businesses. To keep customer data safe has become vital for them.', 'environment', 'position', 'The law, and not the trade or the place of one firm, demands it.'),
  item<Source>('The well-known founder of a hotel group has died suddenly. For the next months everything depends on finding a head whom people trust.', 'moment', 'position', 'It matters for a time only, until a new head is found.'),
  item<Source>('After a fire, a press must win back the trust of its schools. Once this is done, the matter will be closed.', 'moment', 'environment', 'A passing situation in the firm makes it critical for now.'),
  item<Source>('Two brothers have split their family firm. For this year the greatest task is to show buyers that nothing will change for them.', 'moment', 'position', 'It follows from an event in the firm and will pass.'),
  item<Source>('Half of the welders left last month. Until new ones are trained, keeping the rest is what decides about the firm.', 'moment', 'structure', 'It is critical only for as long as the shortage lasts.'),
];
const source = classifyTemplate<Source>({
  id: 'S10.source-of-the-success-factor', conceptId: 'c5', difficulty: 'medium', items: SOURCE_ITEMS,
  cats: {
    structure: { label: 'Structure of the industry', means: 'Such a factor holds for every firm of the trade.' },
    position: { label: 'Strategy, position or place of the firm', means: 'Such a factor follows from what one firm has chosen, how large it is, or where it works.' },
    environment: { label: 'General environment', means: 'Such a factor comes from the law, the economy or society, far beyond one trade.' },
    moment: { label: 'Passing situation in the firm', means: 'Such a factor counts only for a time, until a problem inside the firm is solved.' },
  },
  ask: 'From which source does this critical success factor come?',
  hints: ['For whom does it hold: for the whole trade, for one firm because of its way, for firms of all kinds, or only for some months?'],
});

export const FACTORS: Fact[] = [
  fact('Critical success factors are points in which a firm must be excellent in order to beat its rivals.', 'Critical success factors are points in which a firm may be poor without harm.', 'They are few, and buyers set great store by them.'),
  fact('Critical success factors are judged from the side of the customers.', 'Critical success factors are judged by what the firm itself likes best.', 'A feature that only the maker admires does not win buyers.'),
  fact('Critical success factors help to cut a long list of alternatives down to the promising ones.', 'Critical success factors make a list of alternatives longer.', 'Options that do nothing for these factors can be dropped early.'),
  fact('Critical success factors can differ from one industry to another.', 'Critical success factors are the same in all industries.', 'A courier must be fast, a jeweller must be trusted.'),
  fact('Two firms in the same industry can have different critical success factors.', 'All firms in an industry have exactly the same critical success factors.', 'A cheap airline and a comfortable one must excel in different things.'),
  fact('Some critical success factors last only for a time.', 'All critical success factors last as long as the firm.', 'After the sudden loss of a head, for example, finding a new one comes before all else.'),
  fact('A change in the law can create a new critical success factor.', 'A change in the law has no effect on critical success factors.', 'When a trade is opened to private firms, a licence may suddenly decide everything.'),
  fact('A firm should measure how well it does in its critical success factors.', 'A firm need not check how it does in its critical success factors.', 'What decides about success should be watched more closely than anything else.'),
  fact('A firm has only a few critical success factors at a time.', 'A firm has as many critical success factors as it has tasks.', 'If everything is critical, nothing is. The word is meant for the points that decide.'),
  fact('A location can be the source of a critical success factor.', 'A location never plays a part in critical success factors.', 'A place with many trained people, for example, can be the key to a trade that needs them.'),
  fact('What every buyer takes for granted is needed, but does not win the customer.', 'What every buyer takes for granted is the best way to win the customer.', 'Clean water in a restaurant is a must. The guest comes for the food.'),
  fact('Success factors help to judge the likely outcome of each option.', 'Success factors are of use only after an option has failed.', 'One asks how far each option would improve what decides in the trade.'),
];
const factors = factTemplate({ id: 'S10.true-of-success-factors', conceptId: 'c5', difficulty: 'medium', about: 'critical success factors', facts: FACTORS, hints: ['Few in number, important to buyers, and decisive against rivals.'] });

const TRAITS = ['Speed of delivery', 'Low price', 'Trust in the brand', 'Service after the sale', 'Fresh goods', 'Choice of models'] as const;
const PLAN = ['Plan A', 'Plan B', 'Plan C', 'Plan D'] as const;
const best = computedTextTemplate({
  id: 'S10.plan-with-the-best-score', conceptId: 'c5', difficulty: 'complex',
  build(rng) {
    const traits = rng.shuffle(TRAITS).slice(0, 3);
    const weights = rng.pick([[60, 30, 10], [50, 40, 10], [60, 25, 15], [70, 20, 10]] as const);
    const marks = PLAN.map(() => traits.map(() => rng.int(2, 9)));
    const score = marks.map((m) => m.reduce((a, x, i) => a + (x * (weights[i] as number)) / 100, 0));
    const plain = marks.map((m) => m.reduce((a, x) => a + x, 0));
    const rank = PLAN.map((_, i) => i).sort((a, b) => (score[b] as number) - (score[a] as number));
    const [top, second, third, last] = rank as [number, number, number, number];
    const byPlain = PLAN.map((_, i) => i).sort((a, b) => (plain[b] as number) - (plain[a] as number)) as [number, number, number, number];
    // The plain total must name another plan than the weighted one, and clearly so.
    if (byPlain[0] === top || plain[byPlain[0]] === plain[byPlain[1]] || (score[top] as number) - (score[second] as number) < 0.35) return null;
    const order = rng.shuffle([0, 1, 2]);
    const f = (x: number) => x.toFixed(2);
    return {
      text: `${pickFirm(rng)} compares four plans by its three critical success factors. Each plan gets marks from 1 to 10 for what it would do for a factor. Which plan has the best **weighted** score?`,
      tables: [table(['Success factor', 'Weight', ...PLAN], order.map((i) => [traits[i] as string, `${weights[i]}%`, ...marks.map((m) => String(m[i]))]))],
      conventions: ['Score = sum of weight × mark.'],
      hints: ['Multiply each mark by the weight of its row before you add.'],
      working: PLAN.map((p, k) => ({ title: p, text: `${order.map((i) => `${weights[i]}% × ${(marks[k] as number[])[i]}`).join(' + ')} = ${f(score[k] as number)}` })),
      explanation: `${PLAN[top]}, with ${f(score[top] as number)}. It is strong where it matters most to buyers.`,
      correct: PLAN[top] as string,
      errors: [second, third, last].map((k) => err(
        PLAN[k] as string,
        k === byPlain[0] ? 'Added the marks without the weights.' : 'Slipped in weighting or adding.',
        k === byPlain[0] ? `It has the highest plain total, ${plain[k]}, but only ${f(score[k] as number)} with weights.` : `Its weighted score is ${f(score[k] as number)}, below ${f(score[top] as number)}.`,
        k === byPlain[0] ? true : undefined,
      )),
    };
  },
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const s = PLAN.map((p, k) => ({ p, v: rows.reduce((a, r) => a + num(r[1]) * num(r[k + 2]), 0) })).sort((a, b) => b.v - a.v);
    return (s[0]?.v ?? 0) > (s[1]?.v ?? 0) ? (s[0]?.p ?? '') : '';
  },
});

// ---------------------------------------------------------------- c6

export type Bias = 'prior' | 'commit' | 'analogy' | 'sample' | 'control';
export const BIAS_ITEMS: Sorted<Bias>[] = [
  placed('prior', 'control', 'The head of sales is sure that discounts bring lasting buyers. Three studies of the firm’s own figures show that the buyers leave after the discount. The head still orders the next one.', 'A firm belief about cause and effect is held against the evidence.'),
  placed('prior', 'commit', '“Older workers learn slowly”, says a manager. Tests in the firm show no difference. The manager calls the tests faulty and hires young people only.', 'The manager keeps an old belief and brushes the facts aside.', 'sample'),
  placed('prior', 'sample', 'A director has always believed that a high price makes people think of quality. Buyers say in every survey that they do not. The price is raised all the same.', 'The belief was there first, and the evidence cannot shake it.'),
  placed('commit', 'control', 'A tunnel has cost ₹ 300 crore, and engineers report that it will never carry traffic. “After so much money we cannot stop now”, says the board, and grants ₹ 80 crore more.', 'Past spending leads to more spending, although the project fails.'),
  placed('commit', 'prior', 'A new soap has lost money for five years. Each year the firm adds a larger campaign, so that the earlier ones “were not for nothing”.', 'Money is thrown after money that is already lost.'),
  placed('commit', 'control', 'The software does not work after four years. The manager who ordered it asks for two more years, because so much has been put into it.', 'The size of the past effort is taken as a reason to go on.'),
  placed('analogy', 'sample', '“A firm is like a family, and a family never sends anyone away. So we shall keep the unit that loses money.”', 'A simple comparison takes the place of an analysis.'),
  placed('analogy', 'prior', '“Business is like cricket: whoever attacks first wins.” With this sentence the chair settles the question whether to enter a new market.', 'A game is no proof for what happens in a market.'),
  placed('analogy', 'sample', '“Our hospital should work like an airport: people arrive, are checked, and leave.” Nobody asks in what ways patients differ from passengers.', 'The comparison is used without a test whether it holds.'),
  placed('sample', 'analogy', 'A director’s neighbour is delighted with an electric car. The director concludes that the whole city will soon drive electric, and buys land for charging points.', 'One vivid case is taken for the behaviour of a whole city.'),
  placed('sample', 'prior', 'Two of the first three buyers of a new tea come from Pune. The firm sends its whole sales team to Pune.', 'Three buyers are far too few to say anything about the market.'),
  placed('sample', 'analogy', 'A manager reads the story of a student who left college and became rich. The manager now hires only people who left college.', 'A single story says nothing about people in general.'),
  placed('control', 'prior', 'The founder is certain to turn round any firm that the group buys, although four out of five such purchases in the trade have failed. “With me it will be different.”', 'The founder overrates the power to steer events.', 'commit'),
  placed('control', 'commit', 'A manager promises that sales will double, whatever rivals, weather and prices may do: “It all depends on me.”', 'The influence of things outside the manager’s hands is overlooked.', 'prior'),
  placed('control', 'commit', 'The board pays twice its market value for a rival, sure that its own people will lead it far better than those who run it now. Nobody has checked this.', 'Such trust in one’s own power is a known reason for paying too much in a takeover.', 'prior'),
];
const bias = sortTemplate<Bias>({
  id: 'S10.which-bias', conceptId: 'c6', difficulty: 'medium', items: BIAS_ITEMS,
  cats: {
    prior: { label: 'Prior hypothesis bias', means: 'In this bias a strong old belief is kept although the evidence speaks against it.' },
    commit: { label: 'Escalating commitment', means: 'Here more is put into a failing project because so much has already been spent on it.' },
    analogy: { label: 'Reasoning by analogy', means: 'Here a simple comparison with something else takes the place of an analysis.' },
    sample: { label: 'Representativeness', means: 'Here a small sample or a single vivid case is taken to stand for all.' },
    control: { label: 'Illusion of control', means: 'Here people overrate their power to steer events.' },
  },
  ask: 'Which bias shows most clearly in this decision?',
  hints: ['What leads the decision astray: an old belief, money already spent, a comparison, a tiny sample, or too much trust in one’s own power?'],
});

const PROJECTS = ['Tunnel', 'Hotel', 'Software', 'New soap', 'Warehouse', 'Film', 'Solar field', 'Ferry', 'Cold store', 'Toy line'] as const;
const goOn = computedTextTemplate({
  id: 'S10.project-worth-finishing', conceptId: 'c6', difficulty: 'complex',
  build(rng) {
    const [right, sunk, nearly, big] = rng.shuffle(PROJECTS).slice(0, 4) as [string, string, string, string];
    // Spent so far, still to be spent, money that will come in once the project is finished.
    const n1 = rng.int(40, 60);
    const n2 = rng.int(50, 80);
    const n3 = rng.int(8, 14);
    const n4 = rng.int(120, 150);
    const rows: Record<string, [number, number, number]> = {
      [right]: [rng.int(60, 90), n1, n1 + rng.int(10, 20)],
      [sunk]: [rng.int(180, 260), n2, n2 - rng.int(8, 20)],
      [nearly]: [rng.int(90, 120), n3, n3 - rng.int(3, 6)],
      [big]: [rng.int(20, 40), n4, n4 - rng.int(5, 15)],
    };
    const row = (x: string) => rows[x] as [number, number, number];
    if (row(right)[2] >= row(right)[0] + row(right)[1]) return null;
    const order = rng.shuffle(Object.keys(rows));
    return {
      text: `${pickFirm(rng)} has four unfinished projects. All of them have cost more than planned. Unfinished, none of them brings in anything. Which **one** should be finished?`,
      tables: [table(['Project', 'Spent so far (₹ crore)', 'Still to be spent (₹ crore)', 'Will bring in (₹ crore)'], order.map((x) => [x, ...row(x).map(String)]))],
      conventions: ['The money comes in soon after the work is finished, so interest is left out.', 'What has been spent cannot be recovered.'],
      hints: ['Which column can no longer be changed by the decision?', 'Compare what is still to be spent with what will come in.'],
      working: order.map((x) => ({ title: x, text: `${row(x)[2]} - ${row(x)[1]} = ${row(x)[2] - row(x)[1] > 0 ? `+${row(x)[2] - row(x)[1]}: go on` : `−${row(x)[1] - row(x)[2]}: stop`}` })),
      explanation: `${right}. It will bring in ₹ ${row(right)[2] - row(right)[1]} crore more than it still costs. The money spent so far is gone in either case. To go on because of it would be escalating commitment.`,
      correct: right,
      errors: [
        err(sunk, 'Went by the money already spent.', `The ₹ ${row(sunk)[0]} crore are gone. From now on the project costs ₹ ${row(sunk)[1]} crore and brings ₹ ${row(sunk)[2]} crore.`, true),
        err(nearly, 'Chose the project that is nearly finished.', `Little is left to spend, ₹ ${row(nearly)[1]} crore, but still less will come in: ₹ ${row(nearly)[2]} crore.`),
        err(big, 'Chose the largest income.', `It brings ₹ ${row(big)[2]} crore but still costs ₹ ${row(big)[1]} crore.`),
      ],
    };
  },
  check(q) {
    const hits = (q.prompt.tables?.[0]?.rows ?? []).filter((r) => num(r[3]) > num(r[2]));
    return hits.length === 1 ? (hits[0]?.[0] ?? '') : '';
  },
});

const words = matchTemplate({
  id: 'S10.match-decision-words', conceptId: 'c6', difficulty: 'easy',
  intro: 'Match each term on decisions with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Prior hypothesis bias', 'Keeping an old belief against the evidence'],
    ['Escalating commitment', 'Putting still more into a failing project'],
    ['Reasoning by analogy', 'Deciding by a simple comparison'],
    ['Representativeness', 'Taking one vivid case for the rule'],
    ['Illusion of control', 'Overrating one’s power over events'],
    ['Devil’s advocacy', 'One member argues against the plan'],
    ['Dialectic inquiry', 'Debate between a plan and a counter-plan'],
    ['Outside view', 'Judging a project by the results of similar past ones'],
    ['Groupthink', 'A close group no longer questions its course'],
    ['Heuristic', 'Rule of thumb that makes decisions easier'],
  ],
  hints: ['Five of the terms name traps, three name ways to avoid them.'],
});

// ---------------------------------------------------------------- c7

type Technique = 'devil' | 'dialectic' | 'outside' | 'group';
export const TECHNIQUE_ITEMS = [
  item<Technique>('Before the vote, one director gets the task of finding every reason why the plan could fail.', 'devil', 'dialectic', 'There is one plan and one critic with an official task.'),
  item<Technique>('“Today you are the opponent”, says the chair to one member. “Take our plan apart, even if you like it.”', 'devil', 'dialectic', 'A member of the group argues against the only plan on the table.'),
  item<Technique>('The plan to buy a mill stands. A manager lists its dangers point by point, and the group answers each of them.', 'devil', 'outside', 'The plan is tested by criticism. No second plan is drawn up.'),
  item<Technique>('At each meeting another member must speak against the proposal, so that its weak points come to light.', 'devil', 'group', 'The role of the critic is given to one member on purpose.'),
  item<Technique>('One team works out how to grow by buying rivals, another how to grow without buying any. Both argue before the board, which forms a third plan from them.', 'dialectic', 'devil', 'Plan and counter-plan meet, and something new comes out of it.'),
  item<Technique>('Plan and opposite plan are defended in a debate. It shows that both rest on the same wrong assumption, and a new plan is made.', 'dialectic', 'devil', 'Two conflicting plans are set against each other.'),
  item<Technique>('Group A is for one large plant, group B for ten small ones. After the debate the managers combine the best of both.', 'dialectic', 'outside', 'Thesis and counter-thesis lead to a joint solution.'),
  item<Technique>('The chair asks two teams for plans that contradict each other, and lets them fight it out in front of all managers.', 'dialectic', 'devil', 'There are two full plans, not one plan and its critic.'),
  item<Technique>('Before a group builds a metro, it looks up how thirty other metros turned out: how late they were and what they really cost.', 'outside', 'devil', 'The project is measured by a class of similar past projects.'),
  item<Technique>('“Of twenty firms like us that went abroad, fourteen came home within five years. Why should we be an exception?”', 'outside', 'devil', 'Past results of similar steps are used to judge the new one.'),
  item<Technique>('The planners expect to be ready in a year. Then they check nine earlier projects of this kind. None took less than two years, and the plan is changed.', 'outside', 'dialectic', 'The own estimate is corrected by experience with similar projects.'),
  item<Technique>('Before a takeover the board has a list made: what became of all takeovers of this size in the trade?', 'outside', 'dialectic', 'It looks at a whole class of cases and not only at its own.'),
  item<Technique>('All seven directors admire the chair. When a figure speaks against the chair’s plan, it is not mentioned, and later each of them finds a reason why it did not matter.', 'group', 'devil', 'A group that has closed ranks filters out what does not fit.'),
  item<Technique>('The team has stood together for years. Nobody asks what the plan rests on, and whoever has doubts keeps silent so as not to spoil the mood.', 'group', 'dialectic', 'Harmony has become more important than the test of the plan.'),
  item<Technique>('The board feels that its great cause cannot fail. A warning from the works is laid aside with a smile.', 'group', 'outside', 'Feeling takes the place of a sober judgement, and warnings are ignored.'),
  item<Technique>('Every plan of this committee is passed in five minutes without a question. Members are proud of never having disagreed.', 'group', 'devil', 'No one questions the assumptions.'),
];
const technique = classifyTemplate<Technique>({
  id: 'S10.technique-or-trap', conceptId: 'c7', difficulty: 'medium', items: TECHNIQUE_ITEMS,
  cats: {
    devil: { label: 'Devil’s advocacy', means: 'In devil’s advocacy there is one plan, and one member has the task of attacking it.' },
    dialectic: { label: 'Dialectic inquiry', means: 'In dialectic inquiry a plan and a counter-plan are debated, and a better plan grows out of both.' },
    outside: { label: 'Outside view', means: 'The outside view judges a project by what became of similar ones in the past.' },
    group: { label: 'Groupthink', means: 'In groupthink a close group no longer questions its assumptions and shuts out warnings.' },
  },
  ask: 'What does this case show?',
  hints: ['One plan with a critic, two plans in a debate, a look at similar projects, or no doubt at all?'],
});

const outsideView = figureTemplate({
  id: 'S10.outside-view-of-the-cost', conceptId: 'c7', difficulty: 'medium', format: CRORE,
  build(rng) {
    const plan = rng.step(80, 400, 20);
    const over = [rng.step(10, 40, 5), rng.step(30, 80, 5), rng.step(20, 90, 5), rng.step(40, 100, 5)];
    const mean = over.reduce((a, x) => a + x, 0) / 4;
    const planned = over.map(() => rng.step(40, 200, 20));
    const actual = planned.map((p, i) => (p * (100 + (over[i] as number))) / 100);
    const answer = (plan * (100 + mean)) / 100;
    const extra = actual.reduce((a, x, i) => a + x - (planned[i] as number), 0) / 4;
    if (!Number.isInteger(mean) || !Number.isInteger(answer) || !actual.every(Number.isInteger) || new Set(over).size < 4) return null;
    return {
      text: `${pickFirm(rng)} plans a new plant for ₹ ${plan} crore. To take the **outside view**, it looks at four similar plants that others have built. What cost should it expect if its plan is exceeded by the **average percentage** of the four?`,
      tables: [table(['Plant', 'Planned (₹ crore)', 'Real cost (₹ crore)'], planned.map((p, i) => [`Plant ${i + 1}`, String(p), String(actual[i])]))],
      conventions: ['Take the plain average of the four percentages by which the plans were exceeded.'],
      hints: ['First the excess of each plant in per cent of its plan, then the average, then apply it to the new plan.'],
      working: [
        ...over.map((x, i) => ({ title: `Plant ${i + 1}`, text: `(${actual[i]} - ${planned[i]}) ÷ ${planned[i]} = ${x}%` })),
        { title: 'Average', text: `(${over.join(' + ')}) ÷ 4 = ${mean}%` },
        { title: 'Expected cost', text: `₹ ${plan} crore × ${100 + mean}% = ₹ ${count(answer)} crore` },
      ],
      explanation: `₹ ${count(answer)} crore. Planners tend to think that their own project will go better than all others. The outside view corrects this.`,
      answer,
      errors: [
        err(plan, 'Trusted the own plan.', 'This is the inside view. All four similar plants cost more than planned.', true),
        err(plan + extra, 'Added the average excess in rupees.', `The four plants cost ₹ ${extra} crore more on average, but they differ in size from the new one. The question asks for the percentage.`),
        err(actual.reduce((a, x) => a + x, 0) / 4, 'Took the average cost of the four plants.', 'They were planned for other sizes. Only the percentage can be carried over.'),
        err((plan * (100 + Math.max(...over))) / 100, 'Took the worst plant.', 'The question asks for the average and not for the worst case.'),
        err((plan * (100 + Math.min(...over))) / 100, 'Took the best plant.', 'The question asks for the average and not for the best case.'),
      ],
    };
  },
  check(q) {
    const plan = Number(/plant for ₹ ([\d,]+) crore/.exec(q.prompt.text)?.[1]?.replace(/,/g, ''));
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    return (plan * rows.reduce((a, r) => a + num(r[2]) / num(r[1]), 0)) / rows.length;
  },
});

export const DECISIONS: Fact[] = [
  fact('People use rules of thumb because their power to work through facts is limited.', 'People use rules of thumb because they can work through any number of facts.', 'Such rules save time, but at times they lead to serious mistakes.'),
  fact('Biases lead to errors that go in the same direction again and again.', 'Biases lead to errors that cancel out in the long run.', 'They are systematic. Careful methods are therefore needed to catch them.'),
  fact('Devil’s advocacy works with one plan and its criticism.', 'Devil’s advocacy works with two plans of equal rank.', 'One member of the group has the task of looking for all that speaks against the plan.'),
  fact('Dialectic inquiry works with a plan and a counter-plan.', 'Dialectic inquiry works with one plan and no debate.', 'The debate brings the assumptions of both to light.'),
  fact('Dialectic inquiry can end in a new plan that joins the best of both sides.', 'Dialectic inquiry must end with the victory of one of the two plans.', 'Thesis and counter-thesis can grow into a synthesis.'),
  fact('Dialectic inquiry takes more effort than devil’s advocacy.', 'Dialectic inquiry takes less effort than devil’s advocacy.', 'A second full plan has to be worked out.'),
  fact('The outside view compares a project with a class of similar past projects.', 'The outside view asks a stranger in the street for an opinion.', 'What became of the others says much about one’s own chances.'),
  fact('Groupthink often gathers round an admired person or a policy.', 'Groupthink arises where members argue openly with one another.', 'The group closes ranks and shuts out what might disturb it.'),
  fact('In groupthink, information that speaks against the plan is ignored.', 'In groupthink, information that speaks against the plan is looked for.', 'Later the group finds reasons why its decision was right after all.'),
  fact('Money that has been spent and cannot be recovered should not decide whether a project goes on.', 'Money that has been spent is the best reason to go on with a project.', 'Only what is still to be spent and what will still come in can be changed.'),
  fact('One striking case is not enough to judge a whole market.', 'One striking case tells more about a market than a large survey.', 'Small samples can look very different from the whole.'),
  fact('A comparison with another field can mislead if the two differ in what matters.', 'A comparison with another field is always a sound proof.', 'An army and a school both have many people, but they serve different ends.'),
];
const statements = statementsTemplate({ id: 'S10.statements-on-decisions', conceptId: 'c7', difficulty: 'complex', about: 'strategic decisions', facts: DECISIONS, hints: ['Which are traps, and how does each remedy work?'] });
const tf = tfTemplate({ id: 'S10.tf-decisions', conceptId: 'c6', difficulty: 'medium', facts: DECISIONS, hints: ['Would a careful board agree?'] });

export const REMEDIES: Scene[] = [
  scene('A board is about to build its first dam. Its engineers promise that it will be ready in four years. They have never built one. Which step helps most against too much optimism?',
    'Look up how long similar dams have taken', 'The outside view replaces hope by experience with a whole class of projects.',
    ['Ask the engineers how sure they are of it', 'Asked the optimists about their optimism.', 'Their own feeling is just what needs to be tested.'],
    ['Let the board vote on the number of years', 'Took a vote for knowledge.', 'The members of the board have not built a dam either.'],
    ['Promise the engineers a prize for four years', 'Took a reward for a forecast.', 'A prize may speed up the work, but it does not show how long it takes.']),
  scene('Five directors, friends since school, agree on every plan within minutes. The last three plans failed for reasons that people in the works had foreseen. Which step helps most?',
    'Give one member the task to argue against each plan', 'A critic with an official task breaks the silence without breaking the friendship.',
    ['Hold the meetings more often, but keep them as short as now', 'Changed the number, not the manner.', 'Quick agreement six times a year is no better than twice.'],
    ['Print each plan on better paper for the directors', 'Cared for the form.', 'The plans failed because nobody questioned them.'],
    ['Add a sixth friend from school to the board', 'Enlarged the same circle.', 'One more like-minded member will not ask harder questions.']),
  scene('A firm has two camps: one wants to buy a rival, the other wants to grow on its own. The chair wants to use the conflict for a better plan. Which step fits best?',
    'Let both sides work out a plan and debate it', 'This is dialectic inquiry: the debate shows the assumptions of both and may lead to a third way.',
    ['Forbid the subject until everyone has calmed down', 'Took conflict for harm.', 'The different views are the raw material for a better plan.'],
    ['Toss a coin, so that neither side is offended', 'Took fairness for reason.', 'A coin knows nothing about the merits of the plans.'],
    ['Carry out half of the purchase and stop there', 'Took the middle for a solution.', 'Half a purchase may have the drawbacks of both ways.']),
  scene('A manager asks for another ₹ 40 crore for a product that has swallowed ₹ 200 crore. It will bring in ₹ 25 crore at best. What is the right question for the board?',
    'Will the ₹ 40 crore bring in more than they cost?', 'Only future money can still be decided on. Here the answer is no.',
    ['How can we save the ₹ 200 crore spent so far?', 'Looked at money that is gone.', 'Nothing can bring it back. To ask so is the way into escalating commitment.'],
    ['Who was it that first asked for this product?', 'Looked for the guilty.', 'It may be worth knowing, but it does not decide what to do now.'],
    ['Can we give ₹ 20 crore, so that both sides win?', 'Split the difference.', 'Half the sum would not finish the product and would be lost too.']),
  scene('A director wants to close all shops in the north, since “a friend of mine there never sees anyone in them”. Which step helps most?',
    'Look at the sales of all shops over two years', 'Figures on all shops take the place of one person’s impression.',
    ['Ask the friend to visit one more shop there', 'Raised the sample from one to two.', 'Two visits by one person still say little about all shops.'],
    ['Find a friend in the south for a comparison', 'Set one impression against another.', 'Two single stories do not make a survey.'],
    ['Close one half of the shops as a first step', 'Acted before knowing.', 'Which half? Nobody knows yet whether any should close.']),
  scene('“We are the lions of this trade, and lions do not make alliances”, says the chair of a small press. A strong partner has made a fair offer. Which question helps most?',
    'In what way is our press really like a lion?', 'It tests whether the comparison holds. In a market, strength lies in other things than teeth.',
    ['Do other animals make alliances in the wild?', 'Stayed within the comparison.', 'Animals of any kind say nothing about the offer.'],
    ['Is the partner a larger lion than we are?', 'Stayed within the comparison.', 'The question is what the alliance would bring to the press.'],
    ['Which animal would our buyers rather see?', 'Turned to advertising.', 'The offer is to be judged by its results and not by its picture.']),
  scene('A manager has believed for twenty years that people buy more in the rain. The till shows the opposite for each of the last six years. What should the firm do?',
    'Plan by the figures of the till, not by the belief', 'Six years of figures weigh more than an old belief, however firmly it is held.',
    ['Wait six more years, as the belief is so old', 'Took the age of a belief for proof.', 'Twenty years of believing are not twenty years of evidence.'],
    ['Leave the figures of the till out of the next report', 'Removed the evidence.', 'This is just how prior beliefs lead firms astray.'],
    ['Ask the manager to explain the belief again', 'Asked for words where figures speak.', 'A better speech would not change what buyers did.']),
  scene('A founder wants to take over three sick mills at once: “I have never failed.” So far the founder has run one healthy mill. Which step helps most?',
    'Check how such takeovers have turned out for others', 'It shows how much lies outside the founder’s power, however able the founder is.',
    ['Buy only two of them, to be on the safe side', 'Cut the size and kept the error.', 'The belief that will alone can cure a mill remains untested.'],
    ['Ask the founder for a written promise of success', 'Took a promise for control.', 'A promise does not give power over markets and debts.'],
    ['Look at the founder’s record at the healthy mill', 'Took one case for proof.', 'A healthy mill does not show what it takes to cure a sick one.']),
  scene('In the meeting everyone praises the plan. Afterwards, in the corridor, four of six managers voice doubts. What should the chair do next time?',
    'Collect doubts in writing before the talk begins', 'Nobody has to break the harmony in front of others, and the doubts come to the table.',
    ['Forbid talks in the corridor after the meeting', 'Fought the sign and not the cause.', 'The doubts would remain, only better hidden.'],
    ['State the chair’s own opinion right at the start', 'Made the pressure stronger.', 'Then still fewer people would dare to disagree.'],
    ['Thank all for their unity and go on as before', 'Took silence for agreement.', 'The corridor shows that there was no unity.']),
  scene('A group has only one plan for the next ten years, worked out by its best team. Time and money for a second full plan are lacking. How can the plan still be tested?',
    'Let one manager search for all that speaks against it', 'Devil’s advocacy needs only one plan and one critic, so it takes little time.',
    ['Let a second team write a full counter-plan', 'Chose the more costly method.', 'This would be dialectic inquiry, for which time and money are lacking.'],
    ['Ask the best team to read its own plan once more', 'Let the authors test themselves.', 'They hold the assumptions that should be questioned.'],
    ['Accept it as it is, since the best team wrote it', 'Trusted the name of the authors.', 'Good people overlook things too, above all in their own work.']),
  scene('After a bold purchase has failed, the board says: “Nobody could have known.” The minutes show that two warnings were laid aside. What does this point to?',
    'Groupthink: warnings are filtered and excused later', 'The group shut out what did not fit and found reasons for its decision afterwards.',
    ['Bad luck, for which no board can be blamed at all', 'Believed the excuse.', 'The warnings were there. Nobody wanted to hear them.'],
    ['Devil’s advocacy, as two people voiced a warning', 'Took any warning for the method.', 'In devil’s advocacy the criticism is asked for and answered. Here it was laid aside.'],
    ['An outside view, as the fault lay outside the firm', 'Went by the word.', 'The outside view means a comparison with similar past projects.']),
  scene('Two teams debate “one large plant” against “ten small ones”. Both turn out to assume that demand will double, for which there is no evidence. What is the best result of this debate?',
    'A new plan that starts from a better forecast', 'The debate has shown a weak assumption in both plans. A joint new plan can now avoid it.',
    ['The large plant, since its team spoke better', 'Took the debate for a contest of speech.', 'Both plans stand on the same weak ground.'],
    ['The ten small plants, as the safe middle way', 'Chose one of two flawed plans.', 'They too rest on demand that may never come.'],
    ['No plan at all, since both of the teams were wrong', 'Threw away what was learnt.', 'The firm now knows what to look into. That is a gain.']),
];
const remedy = sceneTemplate({ id: 'S10.which-remedy', conceptId: 'c7', difficulty: 'complex', scenes: REMEDIES, hints: ['Name the trap first. Then ask which step brings in the missing facts or the missing doubt.'] });

export const decideTemplates: Template[] = atTwoMarks([source, factors, best, bias, goOn, words, technique, outsideView, statements, tf, remedy]);
