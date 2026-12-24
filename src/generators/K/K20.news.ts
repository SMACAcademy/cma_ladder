/** K20 figure templates on news: sure news (c3) and reports that may be wrong (c4). */
import { table } from '@/content/rich';
import { bestBlind, knowing, reports, withReport, worthOfKnowing, type Pay } from '@/engine/strategic/planTree';
import type { Template } from '../api';
import { amounts, computedTextTemplate, count, err, figureTemplate, percents, rupees } from '../C/costing.shared';
import { PERCENT, RUPEES, readNumber } from '../shared/objective';
import { at, dec, keyed, pct, tidy, twoMarks, whole } from './K16.shared';
import { LAKH, evenly, patiently, prob, rowsOf, signed } from './K20.shared';

const NEUTRAL = 'The firm goes by expected value.';

const DEALS = [
  { firm: 'Mrigaya Mines', act: 'open a quarry', good: 'the stone is sound', bad: 'the stone is cracked', who: 'a geologist' },
  { firm: 'Swarna Orchards', act: 'plant walnuts on a slope', good: 'the soil is deep', bad: 'the soil is thin', who: 'a soil laboratory' },
  { firm: 'Kavach Alarms', act: 'launch a door alarm', good: 'buyers like it', bad: 'buyers do not want it', who: 'a market researcher' },
  { firm: 'Dhvani Studios', act: 'buy the rights of a musical', good: 'the public loves it', bad: 'the public stays away', who: 'a test audience' },
  { firm: 'Ravi Traders', act: 'buy a used ship', good: 'the hull is sound', bad: 'the hull is worn', who: 'a surveyor' },
  { firm: 'Chirag Lamps', act: 'license a new battery', good: 'it lasts five years', bad: 'it fades after one year', who: 'a testing house' },
] as const;

// ---------------------------------------------------------------- c3

const sureNews = figureTemplate({
  id: 'K20.most-to-pay-for-sure-news',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const d = rng.pick(DEALS);
    const p = rng.pick([30, 40, 50, 60, 70, 80]);
    const [win, lose] = [rng.int(8, 30) * LAKH, rng.int(4, 20) * LAKH];
    const pay: Pay = [[win, -lose], [0, 0]];
    const ps = [p / 100, 1 - p / 100];
    const go = (p * win - (100 - p) * lose) / 100;
    const answer = tidy(worthOfKnowing(pay, ps));
    if (!whole(answer, go) || Math.abs(go) < 0.4 * LAKH) return null;
    const goes = go > 0;
    return {
      text: `${d.firm} can ${d.act}. If ${d.good} (chance ${p}%), this brings a profit of ${rupees(win)}. If ${d.bad}, it brings a loss of ${rupees(lose)}. The firm can also leave it, with no profit and no loss. Suppose somebody could tell for certain which case is true before the firm decides. What is the **most** that this news is worth?`,
      conventions: [NEUTRAL],
      hints: ['What would the firm do without the news?', 'In which case would the news change this, and what would be saved or won?'],
      working: [
        { title: 'Without the news', text: `${p / 100} × ${rupees(win)} − ${(100 - p) / 100} × ${rupees(lose)} = ${signed(go)}, so the firm ${goes ? 'goes ahead' : 'leaves it, for nil'}` },
        { title: 'With sure news', text: `Go ahead only in the good case: ${p / 100} × ${rupees(win)} = ${rupees(tidy((p * win) / 100))}` },
        { title: 'Worth of the news', text: `${rupees(tidy((p * win) / 100))} − ${goes ? rupees(go) : 'nil'} = ${rupees(answer)}` },
      ],
      explanation: goes ? `The news is worth ${rupees(answer)}. This is just the average loss that it avoids: ${(100 - p) / 100} × ${rupees(lose)}.` : `The news is worth ${rupees(answer)}. This is just the average profit that it makes possible: ${p / 100} × ${rupees(win)}. Without it the firm would not dare.`,
      answer,
      errors: keyed(rng, [
        goes ? err(tidy((p * win) / 100), 'Took the whole average with the news.', `Without the news the firm already has ${rupees(go)} on average.`) : err(tidy((p * win) / 100 - go), 'Compared with a plan that the firm would not carry out.', 'Without the news it would leave the deal, for nil.'),
        err(goes ? go : tidy(((100 - p) * lose) / 100), goes ? 'Gave the average without the news.' : 'Gave the average loss of going ahead.', goes ? 'The question asks what the news adds.' : 'The firm would not go ahead without the news.'),
        err(lose, 'Took the loss as if it were certain.', `It comes with a chance of ${100 - p}% only.`),
        err(tidy((p * (100 - p) * (goes ? lose : win)) / 10000), 'Weighed the sum with both chances.', `Only the chance of ${goes ? `the bad case, ${100 - p}%,` : `the good case, ${p}%,`} belongs here.`),
        err(win, 'Took the profit as if it were certain.', 'News shows what is true. It cannot make the good case come.'),
        err(tidy(((100 - p) * win) / 100), 'Exchanged the two chances.', `${p}% belongs to the good case.`),
      ].filter((e) => e.value > 0), 4),
    };
  },
  check(q) {
    const [win = NaN, lose = NaN] = amounts(q);
    const p = at(percents(q), 0) / 100;
    // The saving in the case in which the choice without the news is wrong.
    return tidy(p * win > (1 - p) * lose ? (1 - p) * lose : p * win);
  },
});

const oneDoubt = figureTemplate({
  id: 'K20.news-about-one-of-two-doubts',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build: patiently((rng) => {
    const x = rng.pick([['Vasudha Pots', 'a clay water filter', 'filters'], ['Pavani Toys', 'a wooden train', 'trains'], ['Shikhar Tents', 'a tent for two', 'tents'], ['Mallika Soaps', 'a jasmine soap box', 'boxes'], ['Kedar Stoves', 'a camping stove', 'stoves']] as const);
    const price = rng.pick([400, 500, 600, 800]);
    const [c1, c2] = [0.5 * price, price * rng.pick([0.7, 0.75, 0.8, 0.9])];
    const pc = rng.pick([40, 50, 60, 70]);
    const [d1, d2] = [rng.int(8, 14) * 1000, rng.int(3, 7) * 1000];
    const pd = rng.pick([40, 50, 60]);
    const fixed = rng.step(6, 24, 1) * LAKH;
    const mean = (pd * d1 + (100 - pd) * d2) / 100;
    const [a, b] = [mean * (price - c1) - fixed, mean * (price - c2) - fixed];
    const now = (pc * a + (100 - pc) * b) / 100;
    const news = (pc * Math.max(0, a) + (100 - pc) * Math.max(0, b)) / 100;
    const answer = tidy(news - Math.max(0, now));
    if (!whole(a, b, now, news, answer) || a <= 0 || b >= 0 || now <= 0 || answer < 0.2 * LAKH) return null;
    const best = d1 * (price - c2) - fixed;
    return {
      text: `${x[0]} may launch ${x[1]} at ${rupees(price)}. Fixed cost would be ${rupees(fixed)}. Demand will be ${count(d1)} ${x[2]} (chance ${pd}%) or ${count(d2)}. The variable cost will be ${rupees(c1)} (chance ${pc}%) or ${rupees(c2)}. The two doubts do not influence each other. A supplier offers to name the **cost** for certain before the firm decides. Demand stays unknown. What is this news worth at most?`,
      conventions: [`${NEUTRAL} If it does not launch, it earns nothing and loses nothing.`],
      hints: ['Work with the average demand, since it stays unknown.', 'What would the firm do with each of the two costs?'],
      working: [
        { title: 'Average demand', text: `${pd / 100} × ${count(d1)} + ${(100 - pd) / 100} × ${count(d2)} = ${count(mean)}` },
        { title: `Cost ${rupees(c1)}`, text: `${count(mean)} × ${rupees(price - c1)} − ${rupees(fixed)} = ${signed(a)}: launch` },
        { title: `Cost ${rupees(c2)}`, text: `${count(mean)} × ${rupees(price - c2)} − ${rupees(fixed)} = ${signed(b)}: do not launch` },
        { title: 'Without the news', text: `${pc / 100} × ${rupees(a)} − ${(100 - pc) / 100} × ${rupees(-b)} = ${rupees(now)}: launch` },
        { title: 'With the news', text: `${pc / 100} × ${rupees(a)} = ${rupees(news)}. Gain: ${rupees(answer)}` },
      ],
      explanation: `The news is worth ${rupees(answer)}. It avoids a launch at the high cost. News about one doubt is judged with the other one still open, so its average is used.`,
      answer,
      errors: keyed(rng, [
        err(tidy(news), 'Took the whole average with the news.', `Without it the firm already has ${rupees(now)} on average.`),
        err(now, 'Gave the average without the news.', 'The question asks what the news adds.'),
        err(-b, 'Took the high cost as certain.', `It comes with a chance of ${100 - pc}% only.`),
        err(tidy((pc * -b) / 100), 'Used the chance of the low cost.', `The news saves money when the cost is high, with a chance of ${100 - pc}%.`),
        err(tidy(((100 - pc) * (100 - pd) * (fixed - d2 * (price - c2))) / 10000), 'Took demand for known as well.', `Only the cost becomes known. ${best > 0 ? 'With high demand, even the high cost would bring a profit.' : 'Demand stays open, so its average is needed.'}`),
        err(tidy(a - now), 'Took the low cost for certain.', 'The news may also be bad.'),
      ].filter((e) => e.value > 0), 4),
    };
  }, 25),
  check(q) {
    const [price = NaN, fixed = NaN, c1 = NaN, c2 = NaN] = amounts(q);
    const [pd = NaN, pc = NaN] = percents(q).map((x) => x / 100);
    const m = /will be ([\d,]+) \w+ \(chance \d+%\) or ([\d,]+)\./.exec(q.prompt.text);
    const [d1, d2] = [readNumber(m?.[1]), readNumber(m?.[2])];
    const at2 = (c: number) => pd * (d1 * (price - c) - fixed) + (1 - pd) * (d2 * (price - c) - fixed);
    return tidy(worthOfKnowing([[at2(c1), at2(c2)], [0, 0]], [pc, 1 - pc]));
  },
});

const threeWays = figureTemplate({
  id: 'K20.sure-news-that-costs-time',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build: patiently((rng) => {
    const firm = rng.pick(['Saranya Silks', 'Hemkunt Woollens', 'Ojas Coolers', 'Tarini Umbrellas', 'Indradhanush Kites', 'Badal Raincoats'] as const);
    const ps = rng.pick([[30, 50, 20], [20, 50, 30], [40, 40, 20], [30, 40, 30], [50, 30, 20]] as const);
    const pay = [[rng.int(26, 40), rng.int(8, 16), -rng.int(8, 20)], [rng.int(16, 24), rng.int(12, 20), -rng.int(0, 6)], [rng.int(6, 10), rng.int(6, 10), rng.int(4, 8)]].map((r) => r.map((x) => x * LAKH));
    const p = ps.map((x) => x / 100);
    const late = rng.pick([5, 10, 15]);
    const [blind, full] = [tidy(bestBlind(pay, p)), tidy(knowing(pay, p))];
    const kept = tidy((full * (100 - late)) / 100);
    const answer = tidy(kept - blind);
    if (!whole(blind, full, kept, answer) || answer < 0.3 * LAKH || pay.some((r) => r.includes(0))) return null;
    const tops = [0, 1, 2].map((s) => Math.max(...pay.map((r) => at(r, s))));
    if (new Set(tops.map((t, s) => pay.findIndex((r) => at(r, s) === t))).size < 2) return null;
    const names = ['Large order', 'Middle order', 'Small order'];
    const means = pay.map((r) => tidy(r.reduce((a, x, s) => a + x * at(p, s), 0)));
    const by = [...means].sort((a, b) => b - a);
    return {
      text: `${firm} must order goods for a season that may be strong, normal or weak. The table shows the profit of each choice. If the firm waits, it will know the season for certain before it orders. But goods ordered late sell less well, so that every profit is ${late}% lower. How much more does the firm earn on average if it waits?`,
      tables: [table(['Choice', `Strong (${ps[0]}%)`, `Normal (${ps[1]}%)`, `Weak (${ps[2]}%)`], pay.map((r, i) => [at(names, i), ...r.map((x) => signed(x))]))],
      conventions: [NEUTRAL, 'The profit is lower by this share whatever the season.'],
      hints: ['Which choice is best without waiting?', 'With sure news, take the best choice of each column.'],
      working: [
        { title: 'Without waiting', text: `${names.map((x, i) => `${x}: ${signed(at(means, i))}`).join('; ')}. Best: ${rupees(blind)}` },
        { title: 'Best of each season', text: `${tops.map((t, s) => `${prob(at(p, s))} × ${rupees(t)}`).join(' + ')} = ${rupees(full)}` },
        { title: 'After the loss of time', text: `${rupees(full)} × ${(100 - late) / 100} = ${rupees(kept)}` },
        { title: 'Gain', text: `${rupees(kept)} − ${rupees(blind)} = ${rupees(answer)}` },
      ],
      explanation: `Waiting brings ${rupees(answer)} more. The news alone is worth ${rupees(tidy(full - blind))}, but the late order takes back ${rupees(tidy(full - kept))} of it.`,
      answer,
      errors: keyed(rng, [
        err(tidy(full - blind), 'Left out the price of waiting.', `All profits are ${late}% lower.`),
        err(tidy((full - blind) * (1 - late / 100)), 'Lowered only the gain.', 'The whole profit of a late order is lower.'),
        err(tidy(kept - at(by, 1)), 'Compared with the second-best choice.', `Without the news the firm takes the best average, ${rupees(blind)}.`),
        err(tidy(tops.reduce((a, b) => a + b, 0) / 3 - blind), 'Gave each season the same weight.', 'The three seasons are not equally likely.'),
        err(tidy((blind * late) / 100), 'Gave what the delay costs if the choice stays the same.', 'With the news the choice can change.'),
        err(tidy((kept * (100 - late)) / 100 - blind), 'Lowered the profit twice.', `It is ${late}% lower once.`),
        err(tidy(kept), 'Gave the average with the news.', 'The question asks how much more this is.'),
      ].filter((e) => e.value > 0), 4),
    };
  }, 25),
  check(q) {
    const head = (q.prompt.tables?.[0]?.head ?? []).slice(1).map((h) => Number(/\((\d+)%\)/.exec(h)?.[1]) / 100);
    const pay = rowsOf(q).map((r) => r.slice(1).map((x) => (/^\s*−/.test(x) ? -1 : 1) * readNumber(x.replace('−', ''))));
    const late = Number(/profit is (\d+)% lower/.exec(q.prompt.text)?.[1]) / 100;
    const without = Math.max(...pay.map((r) => r.reduce((a, x, s) => a + x * at(head, s), 0)));
    return tidy(head.reduce((a, p, s) => a + p * (1 - late) * Math.max(...pay.map((r) => at(r, s))), 0) - without);
  },
});

// ---------------------------------------------------------------- c4

const share = figureTemplate({
  id: 'K20.how-near-a-report-comes-to-sure-news',
  conceptId: 'c4',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const d = rng.pick(DEALS);
    const blind = rng.int(20, 90) * 10000;
    const top = rng.int(10, 60) * 10000;
    const gain = Math.round((top * rng.int(20, 80)) / 100000) * 1000;
    const x = (100 * gain) / top;
    if (gain >= top || Math.abs(x - 50) < 1) return null;
    return {
      text: `${d.firm} may ${d.act}. Without news, its best plan is worth ${rupees(blind)} on average. With the report of ${d.who}, which is sometimes wrong, it would be worth ${rupees(blind + gain)}. With news that is always right, it would be worth ${rupees(blind + top)}. All three are before any price for the news. How efficient is the report?`,
      conventions: ['The efficiency of a report is its worth as a share of the worth of sure news. Round to two decimal places.'],
      hints: ['What does each kind of news add?'],
      working: [
        { title: 'The report adds', text: `${rupees(blind + gain)} − ${rupees(blind)} = ${rupees(gain)}` },
        { title: 'Sure news adds', text: `${rupees(blind + top)} − ${rupees(blind)} = ${rupees(top)}` },
        { title: 'Efficiency', text: `${rupees(gain)} ÷ ${rupees(top)} = ${dec(x)}%` },
      ],
      explanation: `The report brings ${dec(x)}% of what sure news would bring. The figure helps to compare reports. Whether to buy one depends on its price: at most ${rupees(gain)} here.`,
      answer: x,
      errors: keyed(rng, [
        err((100 * (blind + gain)) / (blind + top), 'Set the two averages against each other.', 'Part of both is there without any news.'),
        err((100 * gain) / (blind + gain), 'Set the worth of the report against the average with it.', 'It is measured by the worth of sure news.'),
        err((100 * gain) / (blind + top), 'Set the worth of the report against the average with sure news.', 'Only what sure news adds counts.'),
        err(100 - x, 'Gave the share that is missing.', 'The question asks what the report reaches.'),
        err((100 * top) / (blind + top), 'Left out the report.', 'This is the share of sure news in its own average.'),
      ], 4),
    };
  },
  check(q) {
    const [a = NaN, b = NaN, c = NaN] = amounts(q);
    return (100 * (b - a)) / (c - a);
  },
});

const reportWorth = figureTemplate({
  id: 'K20.worth-of-a-report-from-its-record',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build: patiently((rng) => {
    const d = rng.pick(DEALS);
    const p = rng.pick([30, 40, 50, 60]);
    const [h, f] = [rng.pick([70, 80, 90]), rng.pick([10, 20, 30])];
    const [win, lose] = [rng.int(10, 30) * LAKH, rng.int(6, 24) * LAKH];
    const now = (p * win - (100 - p) * lose) / 100;
    const pay: Pay = [[win, -lose], [0, 0]];
    const ps = [p / 100, 1 - p / 100];
    const says: Pay = [[h / 100, f / 100], [1 - h / 100, 1 - f / 100]];
    const good = (p * h * win - (100 - p) * f * lose) / 10000;
    const badGo = (p * (100 - h) * win - (100 - p) * (100 - f) * lose) / 10000;
    const answer = tidy(withReport(pay, ps, says) - bestBlind(pay, ps));
    if (!whole(good, now, answer) || good <= 0 || badGo >= 0 || answer < 0.3 * LAKH || Math.abs(now) < 0.3 * LAKH) return null;
    const goes = now > 0;
    return {
      text: `${d.firm} can ${d.act}. If ${d.good} (chance ${p}%), it gains ${rupees(win)}; if ${d.bad}, it loses ${rupees(lose)}. It can also leave it, for nil. The report of ${d.who} was favourable in ${h}% of the good cases of the past, and also in ${f}% of the bad ones. The firm would go ahead only after a favourable report. What is the most it should pay for the report?`,
      conventions: [NEUTRAL],
      hints: ['Which two paths of the tree end with going ahead?', 'What would the firm have without the report?'],
      working: [
        { title: 'Good case, favourable', text: `${p / 100} × ${h / 100} = ${prob((p * h) / 10000)}, gain ${rupees(win)}` },
        { title: 'Bad case, favourable', text: `${(100 - p) / 100} × ${f / 100} = ${prob(((100 - p) * f) / 10000)}, loss ${rupees(lose)}` },
        { title: 'With the report', text: `${prob((p * h) / 10000)} × ${rupees(win)} − ${prob(((100 - p) * f) / 10000)} × ${rupees(lose)} = ${rupees(good)}` },
        { title: 'Without it', text: `${p / 100} × ${rupees(win)} − ${(100 - p) / 100} × ${rupees(lose)} = ${signed(now)}${goes ? '' : ', so nil'}` },
        { title: 'Difference', text: `${rupees(good)} − ${goes ? rupees(now) : 'nil'} = ${rupees(answer)}` },
      ],
      explanation: `The report is worth ${rupees(answer)} at most. Sure news would be worth ${rupees(tidy(worthOfKnowing(pay, ps)))}. The gap comes from the wrong reports.`,
      answer,
      errors: keyed(rng, [
        goes ? err(good, 'Left out what the firm has without the report.', `Going ahead at once is worth ${rupees(now)} on average.`) : err(tidy(good - now), 'Compared with going ahead at once.', 'Without the report the firm would leave it, for nil.'),
        err(tidy(worthOfKnowing(pay, ps)), 'Took the report for always right.', `It is also favourable in ${f}% of the bad cases.`),
        err(tidy(answer * (goes ? 1 - (p * h + (100 - p) * f) / 10000 : (p * h + (100 - p) * f) / 10000)), 'Weighed the result with the chance of the report once more.', 'The chances along each path already hold it.'),
        err(tidy((p * h * win - 100 * f * lose) / 10000 - Math.max(0, now)), 'Did not weigh the bad cases.', `They come with a chance of ${100 - p}%.`),
        err(tidy((h * win - f * lose) / 100 - Math.max(0, now)), 'Left out how likely the two cases are.', `Good cases have a chance of ${p}%.`),
        err(tidy((p * h * win) / 10000 - Math.max(0, now)), 'Left out the losses after a wrong favourable report.', `They come with a chance of ${prob(((100 - p) * f) / 100)}%.`),
        err(tidy((p * h * win - (100 - p) * (100 - f) * lose) / 10000 - Math.max(0, now)), 'Exchanged right and wrong reports on bad cases.', `Only ${f}% of the bad cases get a favourable report.`),
      ].filter((e) => e.value > 0), 4),
    };
  }, 15),
  check(q) {
    const [win = NaN, lose = NaN] = amounts(q);
    const [p = NaN, h = NaN, f = NaN] = percents(q).map((x) => x / 100);
    // Through the revised chances, report by report.
    const all = reports([[win, -lose], [0, 0]], [p, 1 - p], [[h, f], [1 - h, 1 - f]]);
    return tidy(all.reduce((a, r) => a + r.report * Math.max(...r.averages), 0) - Math.max(0, p * win - (1 - p) * lose));
  },
});

const twoReports = computedTextTemplate({
  id: 'K20.which-of-two-reports-to-buy',
  conceptId: 'c4',
  difficulty: 'complex',
  build: evenly((rng, wanted) => {
    const d = rng.pick(DEALS);
    const p = rng.pick([40, 50, 60]);
    const [win, lose] = [rng.int(12, 30) * LAKH, rng.int(8, 26) * LAKH];
    const ps = [p / 100, 1 - p / 100];
    const pay: Pay = [[win, -lose], [0, 0]];
    const now = tidy(Math.max(0, (p * win - (100 - p) * lose) / 100));
    const one = (h: number, f: number, fee: number) => ({ h, f, fee, gross: tidy(withReport(pay, ps, [[h / 100, f / 100], [1 - h / 100, 1 - f / 100]])), go: (p * h * win - (100 - p) * f * lose) / 10000 });
    // In about one case of five, both fees are higher than what the reports add.
    const dear = rng.int(1, 5) === 1;
    const priced = (h: number, f: number, fee: number) => {
      const r = one(h, f, fee);
      return dear ? { ...r, fee: Math.ceil(tidy(r.gross - now) / 10000) * 10000 + rng.step(10, 80, 10) * 1000 } : r;
    };
    const A = priced(rng.pick([70, 80]), rng.pick([20, 30]), rng.step(20, 120, 10) * 1000);
    const B = priced(rng.pick([90, 95]), rng.pick([5, 10]), rng.step(90, 400, 10) * 1000);
    if (dear !== (Math.max(A.gross - A.fee, B.gross - B.fee) <= now) || Math.min(A.gross, B.gross) - now < 30000 || B.fee <= A.fee) return null;

    const [na, nb] = [tidy(A.gross - A.fee - now), tidy(B.gross - B.fee - now)];
    if (!whole(now, na, nb) || [A, B].some((r) => Math.abs(r.gross - r.go) > 0.5) || Math.abs(na - nb) < 20000 || Math.min(Math.abs(na), Math.abs(nb)) < 10000) return null;
    const say = (n: string, x: number) => `${n}, which adds ${rupees(x)} after its fee`;
    const none = 'Neither report, since each costs more than it adds';
    const top = Math.max(na, nb);
    if (na > nb !== wanted) return null;
    const correct = top <= 0 ? none : na > nb ? say('Report A', na) : say('Report B', nb);
    const freeA = err(say('Report A', tidy(A.gross - now)), 'Left out the fee.', `Report A costs ${rupees(A.fee)}.`);
    const freeB = err(say('Report B', tidy(B.gross - now)), 'Left out the fee.', `Report B costs ${rupees(B.fee)}.`);
    // “Neither” stands among the options in every case, so that its presence gives nothing away.
    const slips = top <= 0 ? [
      freeB,
      freeA,
      err('Report A, since it has the lower fee', 'Looked at the fees only.', `It adds ${rupees(tidy(A.gross - now))} and costs ${rupees(A.fee)}.`),
    ] : [
      ...(na > 0 && correct !== say('Report A', na) ? [err(say('Report A', na), 'Took the cheaper report.', 'The dearer one errs less often, and this is worth more than the difference in the fee.')] : []),
      ...(nb > 0 && correct !== say('Report B', nb) ? [err(say('Report B', nb), 'Took the report that errs less often.', 'Its fee is higher by more than what the better news adds.')] : []),
      ...(Math.min(na, nb) <= 0 ? [na > nb ? freeB : freeA] : []),
      err(none, 'Stopped before the sums were done.', `The better report adds ${rupees(top)} after its fee.`),
      na > nb ? freeA : freeB,
      freeB,
      freeA,
      ...(now > 0 ? [err(say('Report B', tidy(B.gross - B.fee)), 'Left out what the firm has without a report.', `Going ahead at once is already worth ${rupees(now)}.`)] : []),
    ].filter((e, i, xs) => e.value !== correct && !/−/.test(String(e.value)) && xs.findIndex((y) => y.value === e.value) === i).slice(0, 3);
    if (slips.length < 3) return null;
    const line = (n: string, r: typeof A, net: number) => ({ title: n, text: `${prob((p * r.h) / 10000)} × ${rupees(win)} − ${prob(((100 - p) * r.f) / 10000)} × ${rupees(lose)} = ${rupees(r.gross)}. Less fee ${rupees(r.fee)}${now > 0 ? ` and ${rupees(now)} without a report` : ''}: ${signed(net)}` });
    return {
      text: `${d.firm} can ${d.act}. If ${d.good} (chance ${p}%), it gains ${rupees(win)}; if ${d.bad}, it loses ${rupees(lose)}. It can also leave it, for nil. Two reports are on offer, and only one can be bought. After a favourable report the firm goes ahead, after an unfavourable one it does not. Which report should it buy?`,
      tables: [table(['Report', 'Favourable in good cases', 'Favourable in bad cases', 'Fee'], [['A', pct(A.h), pct(A.f), rupees(A.fee)], ['B', pct(B.h), pct(B.f), rupees(B.fee)]])],
      conventions: [NEUTRAL, '“Adds” means: compared with the best choice without any report.'],
      hints: ['For each report, follow the two paths that end with going ahead.', 'What does the firm have without a report?'],
      working: [
        { title: 'No report', text: `${p / 100} × ${rupees(win)} − ${(100 - p) / 100} × ${rupees(lose)} = ${signed(tidy((p * win - (100 - p) * lose) / 100))}${now > 0 ? '' : ', so leave it: nil'}` },
        line('Report A', A, na),
        line('Report B', B, nb),
      ],
      explanation: top <= 0 ? `Neither report earns its fee. The firm should ${now > 0 ? 'go ahead without one' : 'give the plan up'}, or ask for lower fees.` : `${na > nb ? 'Report A' : 'Report B'} adds ${rupees(top)} after its fee. ${na > nb ? 'Better news is not always worth its higher price.' : 'The higher fee is paid back by fewer wrong decisions.'}`,
      correct,
      errors: slips.map((e, i) => ({ value: e.value, mistake: e.mistake, why: e.why, ...(i === 0 ? { key: true as const } : {}) })),
    };
  }),
  check(q) {
    const [win = NaN, lose = NaN] = amounts(q);
    const p = at(percents(q), 0) / 100;
    const now = Math.max(0, p * win - (1 - p) * lose);
    const [a, b] = rowsOf(q).map((r) => {
      const [h, f] = [Number((r[1] ?? '').replace('%', '')) / 100, Number((r[2] ?? '').replace('%', '')) / 100];
      return tidy(p * h * win - (1 - p) * f * lose - readNumber(r[3]) - now);
    }) as [number, number];
    if (Math.max(a, b) <= 0) return 'Neither report, since each costs more than it adds';
    return `Report ${a > b ? 'A' : 'B'}, which adds ${rupees(Math.max(a, b))} after its fee`;
  },
});

export const newsTemplates: Template[] = [sureNews, oneDoubt, threeWays, share, reportWorth, twoReports].map((t) => twoMarks(t as Template));
