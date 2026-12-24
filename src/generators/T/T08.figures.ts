/** T08 figure templates: what a simpler design saves, when its tools are paid for, value by parts, products of different ages, and the price of a late launch. */
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, count, err, figureTemplate, grab, pickFirm, rupees, sum } from '../C/costing.shared';
import { plain, twoMarks, whole } from './T11.shared';

const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const num = (s: string | undefined) => Number((s ?? '').replace(/[^\d.]/g, ''));
export const THINGS = ['table fan', 'mixer', 'desk lamp', 'wall clock', 'water filter', 'toaster', 'stove', 'office chair'] as const;

const simpler = figureTemplate({
  id: 'T08.saving-by-fewer-parts',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [before, after] = [rng.int(24, 48), rng.int(12, 22)];
    const [handling, assembly] = [rng.int(1, 3), rng.int(2, 5)];
    const material = rng.int(4, 18);
    const units = rng.step(6000, 30_000, 1000);
    const parts = before - after;
    const each = parts * (handling + assembly) - material;
    const saving = each * units;
    if (each < 5) return null;
    return {
      text: `${pickFirm(rng)} redesigns a ${rng.pick(THINGS)}: it now has ${after} parts instead of ${before}. Buying and storing a part costs ${rupees(handling)}, and fitting it costs ${rupees(assembly)}. The material of the new version costs ${rupees(material)} **more** a unit. ${count(units)} units are made a year. How much does the new design save in a year?`,
      hints: ['How much does each part cost that is no longer there?'],
      working: [
        { title: 'Parts saved', text: `${before} − ${after} = ${parts}` },
        { title: 'Saving a unit', text: `${parts} × ${rupees(handling + assembly)} − ${rupees(material)} = ${rupees(each)}` },
        { title: 'In a year', text: `${count(units)} × ${rupees(each)} = ${rupees(saving)}` },
      ],
      explanation: `${parts} parts fewer save buying, storing and fitting. After the dearer material, ${rupees(each)} a unit are left, or ${rupees(saving)} a year.`,
      answer: saving,
      errors: [
        err((parts * (handling + assembly) + material) * units, 'Added the dearer material to the saving.', 'It is an extra cost of the new version.'),
        err(parts * (handling + assembly) * units, 'Left out the dearer material.', `Each unit of the new version costs ${rupees(material)} more in material.`, true),
        err((parts * assembly - material) * units, 'Counted the fitting only.', 'A part that is gone need not be bought and stored either.'),
        err((after * (handling + assembly) - material) * units, 'Worked with the parts that are left.', `What saves money is the ${parts} parts that are gone.`),
      ],
    };
  },
  check: (q) => {
    const [after, before] = [grab(q, /has (\d+) parts/), grab(q, /instead of (\d+)/)];
    const cost = (parts: number, more: number) => (parts * (grab(q, /storing a part costs ₹ ([\d.]+)/) + grab(q, /fitting it costs ₹ ([\d.]+)/)) + more) * grab(q, /more\*\* a unit\. ([\d,]+) units/);
    return cost(before, 0) - cost(after, grab(q, /version costs ₹ ([\d.]+)/));
  },
});

const payback = figureTemplate({
  id: 'T08.units-to-pay-for-a-redesign',
  conceptId: 'c4',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [old, saved] = [rng.int(180, 600), rng.pick([12, 15, 16, 20, 24, 25, 30])];
    const units = rng.step(4000, 24_000, 500);
    const [work, share] = [rng.step(40_000, 160_000, 10_000), rng.int(2, 6)];
    const tools = units * saved - work;
    const price = old + rng.step(60, 200, 10);
    if (tools < 60_000) return null;
    return {
      text: `A ${rng.pick(THINGS)} of ${pickFirm(rng)} costs ${rupees(old)} to make and sells for ${rupees(price)}. A new design would lower the cost to ${rupees(old - saved)} at the same price. It needs new tools for ${rupees(tools)} and design work for ${rupees(work)}. How many units must be made before the new design has **paid for itself**?`,
      hints: ['What does each unit save?'],
      working: [
        { title: 'Spent once', text: `${rupees(tools)} + ${rupees(work)} = ${rupees(tools + work)}` },
        { title: 'Saved by each unit', text: `${rupees(old)} − ${rupees(old - saved)} = ${rupees(saved)}` },
        { title: 'Units', text: `${rupees(tools + work)} ÷ ${rupees(saved)} = ${count(units)}` },
      ],
      explanation: `Each unit saves ${rupees(saved)}, so ${count(units)} units pay back the ${rupees(tools + work)}. If fewer are expected before the product ends its life, the old design should stay.`,
      answer: units,
      errors: [
        err(tools / saved, 'Left out the design work.', 'It is spent for the new design as well.', true),
        err((tools + work) / (price - old + saved), 'Divided by the whole margin of the new version.', `The old version earns ${rupees(price - old)} already. Only ${rupees(saved)} a unit come from the new design.`),
        err((tools - work) / saved, 'Took the design work off the tools.', 'Both have to be paid.'),
        err((tools + work * share) / saved, 'Counted the design work more than once.', 'It is done once.'),
        err((tools + work) / (price - old), 'Divided by the margin of the old version.', 'What pays for the new design is the saving that it brings.'),
      ],
    };
  },
  check: (q) => (grab(q, /tools for ₹ ([\d,]+)/) + grab(q, /work for ₹ ([\d,]+)/)) / (grab(q, /costs ₹ ([\d,]+) to make/) - grab(q, /cost to ₹ ([\d,]+)/)),
});

const PARTS = [['Motor', 'Turns the blades'], ['Housing', 'Holds and protects'], ['Name plate', 'Shows the name'], ['Switch', 'Starts and stops'], ['Cover', 'Keeps fingers out'], ['Stand', 'Keeps it upright']] as const;
const valueParts = figureTemplate({
  id: 'T08.saving-by-value-analysis',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const parts = rng.shuffle(PARTS).slice(0, 4);
    const cost = parts.map(() => rng.step(20, 90, 5));
    const offers = cost.map((c) => c - rng.step(5, Math.max(5, Math.round(c / 15) * 5), 5));
    const ok = rng.shuffle([true, true, false, true]);
    const [units, once] = [rng.step(5000, 20_000, 1000), rng.step(20_000, 90_000, 5000)];
    const gain = (keep: (i: number) => boolean) => sum(cost.map((c, i) => (keep(i) ? c - (offers[i] as number) : 0)));
    const good = gain((i) => ok[i] as boolean);
    const saving = good * units - once;
    const bad = ok.indexOf(false);
    if (offers.some((o) => o < 5) || saving < 20_000) return null;
    return {
      text: `In a value analysis at ${pickFirm(rng)}, a cheaper way was found for four parts of a product, of which ${count(units)} units are made a year. Testing and changing over cost ${rupees(once)} once. What does the firm save in the **first year** if it follows the rule of value analysis?`,
      tables: [table(['Part', 'What it does', 'Cost now (₹)', 'Cheaper way (₹)', 'Test of the cheaper way'], parts.map(([p, does], i) => [p, does, String(cost[i]), String(offers[i]), ok[i] ? 'Does the same job' : 'Fails after a year']))],
      hints: ['What must be kept when cost is cut?'],
      working: [
        { title: 'Allowed changes', text: `${parts.filter((_, i) => ok[i]).map(([p], i) => `${p}: ${rupees(cost.filter((_x, j) => ok[j])[i] as number)} − ${rupees(offers.filter((_x, j) => ok[j])[i] as number)}`).join('; ')}. Together ${rupees(good)} a unit` },
        { title: 'In the year', text: `${count(units)} × ${rupees(good)} = ${rupees(good * units)}` },
        { title: 'After the change-over', text: `${rupees(good * units)} − ${rupees(once)} = ${rupees(saving)}` },
      ],
      explanation: `The function has to be kept, so the cheaper way for the part “${parts[bad]?.[0]}” is turned down. The other three save ${rupees(good)} a unit, and ${rupees(saving)} in the first year after the cost of the change.`,
      answer: saving,
      errors: [
        err(gain(() => true) * units - once, 'Took the cheaper way for all four parts.', `The cheaper way for “${parts[bad]?.[0]}” fails after a year. A lower cost at the price of the function is no gain in value.`, true),
        err(good * units, 'Left out the cost of testing and changing over.', `${rupees(once)} have to be paid in the first year.`),
        err(good * units + once, 'Added the cost of the change.', 'It lowers the saving of the first year.'),
        err(gain((i) => !(ok[i] as boolean)) * units, 'Took only the part that failed its test.', 'This is the one change that must not be made.'),
        err(gain((i) => (ok[i] as boolean) && i !== ok.indexOf(true)) * units - once, 'Overlooked one of the allowed changes.', 'Three of the four parts passed the test.'),
      ],
    };
  },
  check: (q) => {
    const each = rows(q).filter((r) => (r[4] ?? '').startsWith('Does')).reduce((a, r) => a + num(r[2]) - num(r[3]), 0);
    return each * grab(q, /which ([\d,]+) units/) - grab(q, /over cost ₹ ([\d,]+)/);
  },
});

const ages = figureTemplate({
  id: 'T08.share-of-mature-products',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const unit = rng.pick([20, 25, 40, 50]);
    // Sales three, two and one year ago for each stage; the last figure is this year's.
    const now = [rng.int(2, 4), rng.int(4, 8), rng.int(5, 12), rng.int(8, 14), rng.int(3, 6)].map((x) => x * unit);
    const [n0, n1, n2, n3, n4] = now as [number, number, number, number, number];
    const lines = [
      { was: [0, 0], is: n0, stage: 'new this year' },
      { was: [Math.round(n1 * 0.35), Math.round(n1 * 0.62)], is: n1, stage: 'growth' },
      { was: [Math.round(n2 * 0.98), Math.round(n2 * 0.99)], is: n2, stage: 'maturity' },
      { was: [Math.round(n3 * 1.01), Math.round(n3 * 0.99)], is: n3, stage: 'maturity' },
      { was: [Math.round(n4 * 1.75), Math.round(n4 * 1.3)], is: n4, stage: 'decline' },
    ];
    const mixed = rng.shuffle(lines).map((l, i) => ({ ...l, name: ['Alpa', 'Bela', 'Chitra', 'Divya', 'Esha'][i] as string }));
    const total = sum(now);
    const share = (100 * (n2 + n3)) / total;
    if (!whole(share * 4)) return null;
    const names = (s: string) => mixed.filter((m) => m.stage === s).map((m) => m.name).join(' and ');
    return {
      text: `The table shows the sales of the five products of ${pickFirm(rng)}. What percentage of **this year’s** sales comes from products in the **maturity** stage?`,
      tables: [table(['Product', 'Two years ago (₹ lakh)', 'Last year (₹ lakh)', 'This year (₹ lakh)'], mixed.map((m) => [m.name, m.was[0] === 0 ? 'not sold' : String(m.was[0]), m.was[1] === 0 ? 'not sold' : String(m.was[1]), String(m.is)]))],
      conventions: ['Sales that change by less than 5% in two years count as level.'],
      hints: ['Whose sales are level?'],
      working: [
        { title: 'Stages', text: `New: ${names('new this year')}. Growth: ${names('growth')}. Maturity: ${names('maturity')}. Decline: ${names('decline')}` },
        { title: 'Maturity', text: `${mixed.filter((m) => m.stage === 'maturity').map((m) => m.is).join(' + ')} = ${n2 + n3}` },
        { title: 'Share', text: `${n2 + n3} ÷ ${total} = ${plain(share)}%` },
      ],
      explanation: `${names('maturity')} sell as much as before, so they are in maturity. They bring ${plain(share)}% of the sales. The firm should ask what will follow them.`,
      answer: share,
      errors: [
        err((100 * (n2 + n3 + n4)) / total, 'Counted the falling product too.', `Sales of ${names('decline')} fall year by year. That is decline.`, true),
        err((100 * (n2 + n3 + n1)) / total, 'Counted the climbing product too.', `Sales of ${names('growth')} rise quickly. That is growth.`),
        err((100 * Math.max(n2, n3)) / total, 'Found only one of the two level products.', `Both ${names('maturity')} are level.`),
        err((100 * (n2 + n3)) / (total - n0), 'Left the new product out of the total.', 'It belongs to this year’s sales too.'),
      ],
    };
  },
  check: (q) => {
    const all = rows(q).map((r) => r.slice(1).map((x) => (x === 'not sold' ? 0 : num(x))) as [number, number, number]);
    const level = all.filter(([a, , c]) => Math.abs(c - a) < 0.05 * c);
    return (100 * level.reduce((s, r) => s + r[2], 0)) / all.reduce((s, r) => s + r[2], 0);
  },
});

const late = figureTemplate({
  id: 'T08.price-of-a-late-launch',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const months = rng.pick([18, 20, 24, 30]);
    const delay = rng.int(3, 6);
    const peak = rng.step(400, 1200, 50);
    const first = rng.pick([6, 8]);
    const [high, low] = [rng.step(500, 900, 20), rng.step(200, 420, 20)];
    const rush = rng.step(300_000, 900_000, 50_000);
    const lost = delay * peak * high;
    const net = lost - rush;
    if (net < 100_000 || delay >= first) return null;
    return {
      text: `${pickFirm(rng)} plans a ${rng.pick(THINGS)} with ${peak} units a month for ${months} months. After that, a new technique will end its sales. In the first ${first} months **after the planned date**, a unit earns ${rupees(high)}. Then rivals arrive, and it earns ${rupees(low)}. The design is ${delay} months late, and these months of sales are lost. For ${rupees(rush)} more, the firm could still launch on the planned date. How much better off would it be by doing so?`,
      conventions: ['The rivals and the end of sales come on the same dates in both cases.'],
      hints: ['Which months are lost: the good ones or the poor ones?'],
      working: [
        { title: 'Lost by the delay', text: `${delay} × ${peak} × ${rupees(high)} = ${rupees(lost)}` },
        { title: 'Less the extra cost', text: `${rupees(lost)} − ${rupees(rush)} = ${rupees(net)}` },
      ],
      explanation: `A late launch loses the first months, when a unit earns ${rupees(high)}. The end of sales does not move. Paying ${rupees(rush)} to be in time leaves the firm ${rupees(net)} better off.`,
      answer: net,
      errors: [
        err(delay * peak * low - rush, 'Took the lost months from the time with rivals.', 'Rivals come on their own date. What the firm loses are its months alone on the market.', true),
        err(lost, 'Left out the extra cost.', `Being in time costs ${rupees(rush)}.`),
        err(first * peak * high - rush, 'Lost all the months before the rivals.', `The delay is ${delay} months, not ${first}.`),
        err(lost + rush, 'Added the extra cost.', 'It has to be paid for the gain, so it is taken off.'),
        err(delay * peak * (high - low) - rush, 'Counted only the difference between the two margins.', 'In the lost months nothing is sold at all, and they are not made up at the end.'),
      ].filter((e) => typeof e.value !== 'number' || e.value > 0),
    };
  },
  check: (q) => {
    const [peak, months, first, high, low, delay] = [grab(q, /with ([\d,]+) units/), grab(q, /for (\d+) months/), grab(q, /first (\d+) months/), grab(q, /unit earns ₹ ([\d,]+)/), grab(q, /it earns ₹ ([\d,]+)/), grab(q, /is (\d+) months late/)];
    const life = (from: number) => peak * (Math.max(0, first - from) * high + (months - Math.max(first, from)) * low);
    return life(0) - life(delay) - grab(q, /For ₹ ([\d,]+) more/);
  },
});

export const figureTemplates: Template[] = [simpler, payback, valueParts, ages, late].map((t) => twoMarks(t));
