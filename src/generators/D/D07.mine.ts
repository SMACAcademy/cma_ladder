/** D07 templates, second half: association rules (c4), decision trees and neural networks (c5), nearest neighbours and groups (c6). */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import {
  PERCENT_1, PLAIN_1, PLAIN_2, classifyTemplate, computedTextTemplate, count, err, exact, fact, factTemplate, figureTemplate, item, rupees, statementsTemplate, sum, tidy, twoMarks,
  type Fact,
} from './D01.shared';

// ---------------------------------------------------------------- c4

const GOODS = [['tea', 'biscuits'], ['paint', 'brushes'], ['shirts', 'ties'], ['cameras', 'cases'], ['rice', 'lentils'], ['pens', 'notebooks']] as const;
interface Basket { a: string; b: string; all: number; A: number; B: number; both: number }
const print = (x: Basket) => `Of ${count(x.all)} bills, ${count(x.A)} contain ${x.a}, ${count(x.B)} contain ${x.b}, and ${count(x.both)} contain both.`;
const read = (text: string) => [/Of ([\d,]+) bills/, /bills, ([\d,]+) contain/, /, ([\d,]+) contain \w+, and/, /and ([\d,]+) contain both/].map((re) => Number((re.exec(text)?.[1] ?? '').replace(/,/g, ''))) as [number, number, number, number];

const support = figureTemplate({
  id: 'D07.support-of-a-rule',
  conceptId: 'c4',
  difficulty: 'easy',
  format: PERCENT_1,
  build(rng) {
    const [a, b] = rng.pick(GOODS);
    const all = rng.pick([500, 1000, 2000, 4000]);
    const [A, B] = [(all * rng.step(16, 50, 2)) / 100, (all * rng.step(16, 50, 2)) / 100];
    const both = (all * rng.int(4, 24)) / 100;
    if (both > 0.8 * Math.min(A, B) || A === B) return null;
    const x = { a, b, all, A, B, both };
    const ans = (both / all) * 100;
    return {
      text: `${print(x)} What is the support of ${a} together with ${b}? The support is the share of all bills that contain both.`,
      hints: ['A share of all bills.'],
      working: [{ title: 'Support', text: `${count(both)} ÷ ${count(all)} = ${toDecimals(ans, 1)}%` }],
      explanation: `Both goods stand on ${count(both)} of ${count(all)} bills, so the support is ${toDecimals(ans, 1)}%. A rule with a tiny support rests on few cases.`,
      answer: ans,
      errors: [
        err((both / A) * 100, `Divided by the bills with ${a}.`, 'That is the confidence of a rule. The support is a share of all bills.', true),
        err((both / (A + B - both)) * 100, 'Divided by the bills with at least one of the two.', 'Bills with neither of them count as well.'),
        err((both / (all + A + B)) * 100, 'Divided by the sum of all the other numbers.', `The bills with ${a} and with ${b} are already among all bills.`),
        err(((A * B) / (all * all)) * 100, 'Multiplied the shares of the two goods.', 'This would hold only if the two had nothing to do with each other. The number of bills with both is given.'),
        err((A / all) * 100, `Gave the share of bills with ${a}.`, 'The support asked for is that of both together.'),
      ],
    };
  },
  check: (q) => { const [all, , , both] = read(q.prompt.text); return (both * 100) / all; },
});

const confidence = figureTemplate({
  id: 'D07.confidence-of-a-rule',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT_1,
  build(rng) {
    const [a, b] = rng.pick(GOODS);
    const all = rng.pick([1000, 2000, 4000, 5000]);
    const A = (all * rng.step(10, 50, 5)) / 100;
    const conf = rng.step(20, 80, 5);
    const both = (A * conf) / 100;
    const B = (all * rng.step(10, 60, 5)) / 100;
    if (!exact(both) || both > 0.9 * B || A === B) return null;
    return {
      text: `${print({ a, b, all, A, B, both })} What is the confidence of the rule “whoever buys ${a} also buys ${b}”?`,
      hints: [`Look only at the bills with ${a}.`],
      working: [{ title: 'Confidence', text: `${count(both)} ÷ ${count(A)} = ${toDecimals(conf, 1)}%` }],
      explanation: `Of the ${count(A)} bills with ${a}, ${count(both)} also contain ${b}: ${toDecimals(conf, 1)}%.`,
      answer: conf,
      errors: [
        err((both / B) * 100, `Divided by the bills with ${b}.`, `That is the confidence of the opposite rule, from ${b} to ${a}.`, true),
        err((both / all) * 100, 'Divided by all bills.', 'That is the support.'),
        err((B / all) * 100, `Gave the share of all bills with ${b}.`, `The rule looks only at bills with ${a}.`),
        err((A / all) * 100, `Gave the share of all bills with ${a}.`, `The question is how many of them contain ${b} too.`),
        err((both / (A + B - both)) * 100, 'Divided by the bills with at least one of the two.', `The rule starts from the bills with ${a} only.`),
      ],
    };
  },
  check: (q) => { const [, A, , both] = read(q.prompt.text); return (both * 100) / A; },
});

const lift = figureTemplate({
  id: 'D07.lift-of-a-rule',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PLAIN_2,
  build(rng) {
    const [a, b] = rng.pick(GOODS);
    const all = rng.pick([1000, 2000, 5000]);
    const A = (all * rng.pick([10, 20, 25, 30, 40])) / 100;
    const pb = rng.pick([10, 20, 25, 40, 50]);
    const B = (all * pb) / 100;
    const want = rng.pick([0.4, 0.5, 0.6, 0.8, 1.2, 1.4, 1.5, 1.6, 1.8, 2, 2.4]);
    const conf = pb * want;
    const both = (A * conf) / 100;
    if (!exact(both) || conf > 90 || A === B || both > 0.9 * B) return null;
    return {
      text: `${print({ a, b, all, A, B, both })} What is the lift of the rule “whoever buys ${a} also buys ${b}”? The lift is the confidence of the rule divided by the share of ${b} in all bills.`,
      hints: [`First the confidence, from the bills with ${a}.`, `Then compare it with how often ${b} are bought at all.`.replace(/(tea|paint|rice) are/, '$1 is')],
      working: [
        { title: 'Confidence', text: `${count(both)} ÷ ${count(A)} = ${tidy(conf, 2)}%` },
        { title: `Share of ${b} in all bills`, text: `${count(B)} ÷ ${count(all)} = ${pb}%` },
        { title: 'Lift', text: `${tidy(conf, 2)} ÷ ${pb} = ${toDecimals(want, 2)}` },
      ],
      explanation: `The lift is ${toDecimals(want, 2)}. ${want > 1 ? `Buyers of ${a} take ${b} more often than other people do, so the rule tells something.` : `Buyers of ${a} take ${b} less often than people do on average. The rule would mislead, whatever its confidence.`}`,
      answer: want,
      errors: [
        err(conf / 100, 'Stopped at the confidence.', `It has to be compared with the share of ${b} in all bills.`, true),
        err(both / B, `Divided by the bills with ${b}.`, 'That is the confidence of the opposite rule.'),
        err(1 / want, 'Turned the fraction round.', 'The confidence goes above, and the share in all bills below.'),
        err((conf / 100) * (all / A), `Compared with the share of ${a}.`, `The share of ${b} is needed, since ${b} stand at the end of the rule.`.replace(/(tea|paint|rice) stand/, '$1 stands')),
        err(want + 1, 'Added 1 to the ratio.', 'A lift of 1 already means “as often as on average”.'),
        err(want * 2, 'Counted the bills with both goods twice.', 'They count once, in the confidence.'),
      ],
    };
  },
  check: (q) => { const [all, A, B, both] = read(q.prompt.text); return (both * all) / (A * B); },
});

// ---------------------------------------------------------------- c5

const method = classifyTemplate({
  id: 'D07.which-technique',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    rule: { label: 'Association rules', means: 'Association rules tell which things occur together.' },
    tree: { label: 'Decision tree', means: 'A decision tree leads by a chain of questions to a class or a figure.' },
    net: { label: 'Neural network', means: 'A neural network passes weighted inputs through layers of nodes.' },
    near: { label: 'K-nearest neighbour', means: 'K-nearest neighbour gives a new case the class that is most common among the known cases closest to it.' },
    group: { label: 'Clustering', means: 'Clustering forms groups of like cases without any labels given beforehand.' },
  },
  ask: 'Which technique is at work here?',
  hints: ['Things together, a chain of questions, layers of nodes, closest known cases, or groups without labels?'],
  items: [
    item('A chemist’s shop finds that cough syrup and tissues often stand on one bill.', 'rule', 'group', 'It tells which goods occur together.'),
    item('A web shop learns, “Whoever takes a tent also takes a lamp in 60% of cases.”', 'rule', 'tree', 'It is a rule about things that occur together, with its confidence.'),
    item('First the income is asked for. If it is above ₹ 40,000, late payments are asked for next. If there are none, the loan is approved.', 'tree', 'rule', 'A chain of questions leads to a decision.'),
    item('A claim is sorted by three questions in a row, each with two branches.', 'tree', 'near', 'Questions with branches make up a tree.'),
    item('Pictures of cheques pass through many layers of nodes, whose weights are adjusted after each mistake.', 'net', 'tree', 'Layers of nodes with weights that are learnt form a neural network.'),
    item('Each node adds up its weighted inputs, and passes a signal on if the sum is high enough.', 'net', 'near', 'This is how the nodes of a neural network work.'),
    item('A new borrower is rated like most of the seven past borrowers who are most like the new one.', 'near', 'group', 'The class comes from the closest known cases.'),
    item('A flat is valued at the average price of the five most similar flats that were sold.', 'near', 'tree', 'The figure comes from the closest known cases.'),
    item('Customers are divided into four groups by their habits, though nobody has named the groups before.', 'group', 'near', 'Groups are formed without labels given beforehand.'),
    item('Shops with a like course of sales are put together, to see what kinds of shops there are.', 'group', 'rule', 'Like cases are grouped, without known classes.'),
  ],
});

const LEAVES = ['Approve', 'Send to an officer', 'Offer a smaller loan', 'Refuse'] as const;
const tree = computedTextTemplate({
  id: 'D07.follow-the-tree',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const limit = rng.step(30_000, 60_000, 5_000);
    const late = rng.int(1, 3);
    const years = rng.int(2, 5);
    const rich = rng.int(0, 1) === 1;
    const good = rng.int(0, 1) === 1;
    const income = rich ? limit + rng.step(0, 20_000, 2_500) : limit - rng.step(2_500, 15_000, 2_500);
    const lates = rich ? (good ? rng.int(0, late) : late + rng.int(1, 2)) : rng.int(0, late + 2);
    const job = rich ? rng.int(1, 9) : good ? years + rng.int(0, 4) : rng.int(0, years - 1);
    const leaf = rich ? (good ? 0 : 1) : good ? 2 : 3;
    const twin = [1, 0, 3, 2][leaf] as number;
    const second = rich ? `The number of late payments is ${lates}, and the limit is ${late}.` : `The applicant has been in the job for ${job} ${job === 1 ? 'year' : 'years'}, and ${years} are asked for.`;
    return {
      text: `A lender uses this decision tree.\n\n- Question 1: is the monthly income ${rupees(limit)} or more? If yes, go to question 2. If no, go to question 3.\n- Question 2: were there more than ${late} late ${late === 1 ? 'payment' : 'payments'} last year? If no: approve. If yes: send to an officer.\n- Question 3: has the applicant been in the job for ${years} years or more? If yes: offer a smaller loan. If no: refuse.\n\nWhat does the tree say about this applicant?`,
      tables: [table(['Monthly income', 'Late payments last year', 'Years in the job'], [[rupees(income), String(lates), String(job)]])],
      hints: ['Start at question 1. You will need only one of the other two.'],
      working: [{ title: 'Question 1', text: `${rupees(income)} is ${rich ? 'not below' : 'below'} ${rupees(limit)}: go to question ${rich ? 2 : 3}` }, { title: `Question ${rich ? 2 : 3}`, text: `${second} So: ${(LEAVES[leaf] as string).toLowerCase()}` }],
      explanation: `The income leads to question ${rich ? 2 : 3}. ${second}`,
      correct: LEAVES[leaf] as string,
      errors: [0, 1, 2, 3].filter((i) => i !== leaf).map((i) => (i === twin
        ? err(LEAVES[i] as string, `Took the wrong branch at question ${rich ? 2 : 3}.`, second, true)
        : err(LEAVES[i] as string, 'Took the wrong branch at question 1.', `An income of ${rupees(income)} leads to question ${rich ? 2 : 3}.`))),
    };
  },
  check: (q) => {
    const [limit, late, years] = [/income ₹ ([\d,]+) or more/, /more than (\d+) late/, /for (\d+) years or more/].map((re) => Number((re.exec(q.prompt.text)?.[1] ?? '').replace(/,/g, ''))) as [number, number, number];
    const [x, l, y] = (q.prompt.tables?.[0]?.rows[0] ?? []).map((c) => Number(c.replace(/[^\d]/g, ''))) as [number, number, number];
    return (x >= limit ? (l > late ? LEAVES[1] : LEAVES[0]) : y >= years ? LEAVES[2] : LEAVES[3]) as string;
  },
});

const node = figureTemplate({
  id: 'D07.sum-at-a-node',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PLAIN_1,
  build(rng) {
    const x = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 9)];
    const w = rng.shuffle([rng.pick([0.2, 0.3, 0.4]), rng.pick([0.5, 0.6]), rng.pick([0.8, 0.9])]);
    const bias = rng.pick([-3, -2, -1.5, 1, 1.5, 2]);
    const parts = x.map((v, i) => tidy(v * (w[i] as number)));
    const s = tidy(sum(parts));
    const ans = tidy(s + bias);
    if (ans < 1 || new Set(x).size < 3) return null;
    const say = bias < 0 ? `− ${-bias}` : `+ ${bias}`;
    return {
      text: `A node in a neural network multiplies each input by its weight, adds up the results, and then adds the bias of ${bias < 0 ? `−${-bias}` : bias}. What sum does it reach?`,
      tables: [table(['Input', 'Value', 'Weight'], x.map((v, i) => [['First', 'Second', 'Third'][i] as string, String(v), String(w[i])]))],
      hints: ['Three products first, then the bias.'],
      working: [{ title: 'Weighted inputs', text: `${x.map((v, i) => `${v} × ${w[i]}`).join(' + ')} = ${toDecimals(s, 1)}` }, { title: 'With the bias', text: `${toDecimals(s, 1)} ${say} = ${toDecimals(ans, 1)}` }],
      explanation: `The node reaches ${toDecimals(ans, 1)}. Whether it passes a signal on depends on its threshold. While the network learns, weights and bias are adjusted.`,
      answer: ans,
      errors: [
        err(s, 'Forgot the bias.', 'The bias is added after the weighted inputs.', true),
        err(s - bias, 'Gave the bias the wrong sign.', `The bias is ${bias < 0 ? `−${-bias}` : bias}.`),
        err(sum(x) + bias, 'Left out the weights.', 'Each input counts by its weight.'),
        err((sum(x) * sum(w)) / 3 + bias, 'Used the average weight for all inputs.', 'Each input has a weight of its own.'),
        err((parts[0] as number) + (parts[1] as number) + bias, 'Left out the third input.', 'All three inputs count.'),
        err(s / 3 + bias, 'Took the average of the weighted inputs.', 'They are added up and not averaged.'),
      ],
    };
  },
  check: (q) => {
    const b = Number((/bias of ([−\d.]+)\. What/.exec(q.prompt.text)?.[1] ?? '').replace('−', '-'));
    return (q.prompt.tables?.[0]?.rows ?? []).reduce((t, r) => t + Number(r[1]) * Number(r[2]), b);
  },
});

const TECH: Fact[] = [
  fact('The path through a decision tree can be read and explained step by step.', 'Nobody can say how a decision tree has reached its result.', 'Each branch is a question with a plain answer.'),
  fact('It is hard to say in plain words why a large neural network has reached its result.', 'A large neural network gives the reason for each of its results in plain words.', 'The result comes from thousands of weights at once.'),
  fact('A neural network learns by adjusting its weights so that its errors get smaller.', 'A neural network keeps the weights with which it began.', 'After each round the weights are shifted a little in the direction that lowers the error.'),
  fact('Clustering forms groups without labels given beforehand.', 'Clustering needs cases that already carry the name of their group.', 'With names given, it would be classification.'),
  fact('The confidence of a rule changes when the rule is turned round.', 'The confidence of a rule stays the same when the rule is turned round.', 'It is a share of the bills with the first item, and this item is then another one.'),
  fact('A rule with high confidence tells little if the second item is bought by nearly everybody.', 'A rule with high confidence is useful in every case.', 'If 90% of all buyers take a bag, a confidence of 90% for tea buyers tells nothing new. The lift is 1.'),
  fact('A rule tells which things occur together, not why.', 'A rule proves that buying one thing causes the buying of the other.', 'A party may be the reason for both.'),
  fact('A tree with very many branches may fit the old cases and fail on new ones.', 'A tree with more branches does better on new cases, without limit.', 'It then follows chance details of the old cases.'),
];
const techMix = statementsTemplate({ id: 'D07.statements-on-techniques', conceptId: 'c5', difficulty: 'complex', about: 'the techniques of data mining', facts: TECH, hints: ['Rules, trees, networks and groups: what does each need, and what does it give?'] });

// ---------------------------------------------------------------- c6

const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25]] as const;
const distance = figureTemplate({
  id: 'D07.distance-between-two-cases',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PLAIN_1,
  build(rng) {
    const t = rng.pick(TRIPLES);
    const [dx, dy] = rng.shuffle([t[0], t[1]]) as [number, number];
    const d = t[2];
    const a = [rng.int(5, 40), rng.int(26, 60)] as const;
    const b = [a[0] + dx, a[1] - dy] as const;
    return {
      text: 'Two customers are compared by two scores, both on a scale from 0 to 100. What is the Euclidean distance between them, that is, the length of the straight line between their two points?',
      tables: [table(['Customer', 'Income score', 'Payment score'], [['Old customer', String(a[0]), String(a[1])], ['New customer', String(b[0]), String(b[1])]])],
      hints: ['Find the difference for each score.', 'Square both, add them up, and take the root.'],
      working: [{ title: 'Differences', text: `${dx} and ${dy}` }, { title: 'Squares', text: `${dx * dx} + ${dy * dy} = ${d * d}` }, { title: 'Distance', text: `√${d * d} = ${toDecimals(d, 1)}` }],
      explanation: `The differences are ${dx} and ${dy}, so the straight line is ${toDecimals(d, 1)} long. The smaller the distance, the more alike the two customers are.`,
      answer: d,
      errors: [
        err(dx + dy, 'Added the two differences.', 'The straight line is shorter than the way round the corner.', true),
        err(Math.abs(dx - dy), 'Subtracted one difference from the other.', 'The squares of both are added, and the root is taken.'),
        err((dx + dy) / 2, 'Took the average of the two differences.', 'The distance is the root of the sum of the squares.'),
        err(Math.max(dx, dy), 'Took the larger difference only.', 'Both scores count.'),
        err(Math.sqrt(dx + dy), 'Forgot to square the differences.', 'The differences are squared before they are added.'),
        err((d * d) / 2, 'Halved the sum of the squares in place of taking its root.', 'The root is needed.'),
        err(d * 2, 'Counted the line twice, there and back.', 'The distance is the length of the line once.'),
      ],
    };
  },
  check: (q) => { const [a, b] = (q.prompt.tables?.[0]?.rows ?? []).map((r) => [Number(r[1]), Number(r[2])]) as [[number, number], [number, number]]; return Math.hypot(a[0] - b[0], a[1] - b[1]); },
});

const CLASSES = [['Pays on time', 'Pays late', 'Does not pay'], ['Buys often', 'Buys at times', 'Has stopped buying'], ['Low risk', 'Medium risk', 'High risk']] as const;
const TIE = 'No class, as the votes are equal';
const vote = computedTextTemplate({
  id: 'D07.vote-of-the-nearest',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const [x, y, z] = rng.shuffle(rng.pick(CLASSES)) as unknown as [string, string, string];
    const k = rng.pick([3, 5]);
    // The nearest k vote for x; over all eight cases y is the most common; the very nearest is z or y.
    const near = k === 3 ? [z, x, x] : [z, x, x, y, x];
    const far = k === 3 ? [y, y, y, z, y] : [y, y, y];
    const d: number[] = [];
    let at = rng.int(2, 4);
    for (let i = 0; i < 8; i++) { d.push(at); at += rng.int(1, 4); }
    const rows = rng.shuffle([...rng.shuffle(near.slice(1)).map((c, i) => [c, d[i + 1]] as const), [near[0] as string, d[0]] as const, ...far.map((c, i) => [c, d[k + i]] as const)]);
    const first = rows.filter((r) => (r[1] as number) <= (d[k - 1] as number)).sort((p, q) => (p[1] as number) - (q[1] as number));
    const tally = (c: string) => first.filter((r) => r[0] === c).length;
    return {
      text: `A new customer is to get the class that is most common among the ${k} nearest known customers (k = ${k}). The table shows how far each of eight known customers is from the new one. Which class does the new customer get?`,
      tables: [table(['Known customer', 'Distance', 'Class'], rows.map((r, i) => [String.fromCharCode(65 + i), String(r[1]), r[0]]))],
      hints: [`Mark the ${k} smallest distances.`, 'Then count the classes among these only.'],
      working: [{ title: `The ${k} nearest`, text: first.map((r) => `${r[1]}: ${r[0]}`).join('; ') }, { title: 'Votes', text: `${x}: ${tally(x)} of ${k}` }],
      explanation: `Among the ${k} nearest, “${x}” comes up ${tally(x)} times, more than any other class.`,
      correct: x,
      errors: [
        err(y, 'Counted all eight customers.', `Only the ${k} nearest have a vote.`, true),
        err(z, 'Took the class of the single nearest customer.', `With k = ${k}, the ${k} nearest vote.`),
        err(TIE, 'Miscounted the votes.', `“${x}” has ${tally(x)} of ${k} votes.`),
      ],
    };
  },
  check: (q) => {
    const k = Number(/k = (\d)/.exec(q.prompt.text)?.[1]);
    const rows = [...(q.prompt.tables?.[0]?.rows ?? [])].sort((a, b) => Number(a[1]) - Number(b[1])).slice(0, k).map((r) => r[2] as string);
    const by = [...new Set(rows)].map((c) => [c, rows.filter((r) => r === c).length] as const).sort((a, b) => b[1] - a[1]);
    return by[1] !== undefined && by[1][1] === by[0]?.[1] ? TIE : (by[0]?.[0] ?? '');
  },
});

const NEAR: Fact[] = [
  fact('K-nearest neighbour assumes that like cases lie close to each other.', 'K-nearest neighbour assumes that like cases lie far from each other.', 'A new case is treated like those that are closest to it.'),
  fact('In k-nearest neighbour, k is the number of closest cases that are asked.', 'In k-nearest neighbour, k is the number of features of each case.', 'With k = 5, the five closest cases vote.'),
  fact('Features should be brought to a like scale before distances are worked out.', 'Features can go into a distance in any units, such as rupees and years.', 'A gap of ₹ 5,000 would drown a gap of 30 years, only because its number is larger.'),
  fact('With k = 1, a single odd case can settle the result.', 'With k = 1, the result is safest, since the closest case is the best one.', 'If this one case was an error, so is the result. Several votes even such things out.'),
  fact('K-nearest neighbour can also give a figure, such as the average price of the closest cases.', 'K-nearest neighbour can give a class only, and no figure.', 'For a class it takes the most common one, and for a figure the average.'),
  fact('For two classes, an odd number of neighbours avoids a tie.', 'For two classes, an even number of neighbours avoids a tie.', 'With 3 or 5 votes, one class must have more.'),
  fact('K-nearest neighbour needs known cases with their classes to compare with.', 'K-nearest neighbour works without any known cases.', 'The vote comes from cases whose class is known.'),
];
const near = factTemplate({ id: 'D07.true-of-nearest-neighbours', conceptId: 'c6', difficulty: 'medium', about: 'k-nearest neighbour', facts: NEAR, hints: ['Think of asking the closest neighbours what a street is like.'] });

export const mineTemplates: Template[] = [support, confidence, lift, method, tree, node, techMix, distance, vote, near].map((t) => twoMarks(t as Template) as Template);
