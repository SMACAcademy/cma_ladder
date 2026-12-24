/** U15.d1 to U15.d3: the count under SA 501 with cases on ownership; stock put right to the balance sheet date; and the audit of property, plant and equipment with cases. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { inr } from './kit';
import { low, point, sheet, theoryUnit, type Point } from './U01.kit';

const LAKH = 1_00_000;

// ---------------------------------------------------------------- d1

const STAGES: readonly { ask: string; title: string; points: readonly Point[]; more: string }[] = [
  {
    ask: 'State three things that the auditor does **while attending** a stock count.',
    title: 'During the count',
    points: [point('Watch', 'see whether the teams follow the instructions, and whether counted goods are marked.', 'watch whether the instructions are followed'), point('Test counts', 'count some items personally, from the list to the goods and from the goods to the list.', 'test counts in both directions'), point('Condition', 'look for damaged, old and slow-moving goods and note them for the valuation.', 'damaged and old goods')],
    more: 'noting the last goods notes for the cut-off test; seeing that goods do not move or that movements are noted; setting aside goods of others.',
  },
  {
    ask: 'State three things that the auditor does **before** a stock count.',
    title: 'Before the count',
    points: [point('Instructions', 'read the written instructions of the management to the teams and judge whether they are good enough.', 'written instructions of the management'), point('Places and risk', 'find out where stock lies, how much it is worth, and which places are to be visited.', 'places, amounts and risk'), point('Experts', 'decide whether an expert is needed, for instance for jewellery or chemicals.', 'need for an expert')],
    more: 'the date of the count; stock held by third parties; the working papers of the last year.',
  },
  {
    ask: 'State three things that the auditor does **after** a stock count.',
    title: 'After the count',
    points: [point('Final list', 'compare the notes of the test counts and the count sheets with the final stock list.', 'test counts traced to the final list'), point('Cut-off', 'compare the last goods notes with the purchase and sales records.', 'cut-off of purchases and sales'), point('Movements', 'if the count was not on the balance sheet date, test the receipts and issues in between.', 'movements between count and year end')],
    more: 'asking about differences from the stock records; testing prices, additions and net realisable value.',
  },
];
interface Goods { text: string; heading: string; why: string }
const GOODS: readonly Goods[] = [
  { text: 'Goods worth ₹ 4 lakh lie with a consignment agent and are unsold.', heading: 'Include them', why: 'they belong to the client until the agent sells them; the agent confirms them in writing' },
  { text: 'Goods of ₹ 3 lakh were received on 30 March and counted. The purchase was recorded in April.', heading: 'Keep the stock, record the purchase', why: 'the goods belong to the client in March, so purchases and creditors of March are too low' },
  { text: 'Goods of ₹ 2 lakh were sold in March. The customer has accepted and paid for them, and asked that they stay in the store until 10 April. They were counted.', heading: 'Take them out', why: 'the customer owns them and only asked for a later delivery; the sale has been recorded, and otherwise they are counted twice' },
  { text: 'Pulses of ₹ 5 lakh in the store are held on consignment for a grower. They were counted.', heading: 'Take them out', why: 'the grower is the owner, and the client only sells for the grower' },
  { text: 'Yarn of ₹ 6 lakh was sent to a job worker for dyeing and left out of the count.', heading: 'Include them', why: 'the yarn still belongs to the client; the job worker confirms it, or the auditor inspects it' },
  { text: 'Goods costing ₹ 1 lakh were sent to a dealer on approval. The dealer has until 15 April to decide. They were left out.', heading: 'Include them', why: 'there is no sale before the dealer accepts them or the time runs out' },
  { text: 'Goods costing ₹ 2 lakh were handed to a customer on 31 March. The sale was recorded in April.', heading: 'Keep them out, record the sale', why: 'delivery was in March, so the sale belongs to this year' },
];
const ALONE: readonly { ask: string; title: string; point: Point }[] = [
  { ask: 'Who is responsible for the count itself?', title: 'Responsibility', point: point('The management', 'it has to know its stock and to prepare the accounts. The auditor only obtains evidence.', 'the management') },
  { ask: 'When may an auditor stay away from the count of a material stock?', title: 'Staying away', point: point('Only if attendance is impracticable', 'for instance where it is dangerous. Trouble, time or cost are no reasons. Other tests are then needed.', 'only if impracticable; not for trouble or cost') },
];

function buildCount(rng: Rng): DeskSheet {
  const stage = rng.pick(STAGES);
  const goods = rng.shuffle(GOODS).slice(0, 3);
  const last = rng.pick(ALONE);
  return sheet({
    parts: [
      { ask: stage.ask, title: stage.title, points: stage.points, after: `Also accepted: ${stage.more}` },
      { ask: 'How should these goods be treated in the accounts to 31 March? Give the reason.', items: goods.map((g) => g.text), title: 'The goods', points: goods.map((g) => point(g.heading, `${g.why}.`, `${low(g.heading)}, since ${g.why}`)) },
      { ask: last.ask, title: last.title, points: [last.point] },
    ],
    watch: [
      'Ownership decides about stock, not the place where the goods lie.',
      'Goods belong either to stock or to sales. Follow each item through both.',
      'Name the evidence: a confirmation by the holder, an inspection, a goods note.',
    ],
  });
}
const checkCount = (s: DeskSheet): boolean => {
  const asked = GOODS.filter((g) => s.prompt.text.includes(g.text));
  return asked.length === 3 && asked.every((g) => (s.answer[1]?.text ?? '').includes(`**${g.heading}**: ${g.why}.`));
};

// ---------------------------------------------------------------- d2

const COMPANIES = ['Nandini Fabrics Ltd.', 'Tapti Hardware Ltd.', 'Saraswat Toys Ltd.', 'Vindhya Shoes Ltd.'] as const;
const digits = (t: string | undefined): number => Number((t ?? '').replace(/\D/g, ''));

function buildBack(rng: Rng): DeskSheet {
  const pct = rng.pick([20, 25, 30, 40]);
  const day = rng.int(5, 12);
  const counted = rng.int(35, 70) * LAKH;
  const bought = rng.int(4, 9) * LAKH;
  const sold = rng.int(5, 12) * LAKH;
  const cost = (sold * (100 - pct)) / 100;
  const back = counted - bought + cost;
  const units = rng.int(2, 6) * 100;
  const each = rng.int(12, 30) * 100;
  const price = each - rng.int(1, 4) * 100;
  const fee = rng.int(1, 2) * 50;
  const down = units * (each - (price - fee));
  const heavy = rng.bool();
  const limit = heavy ? Math.max(10_000, Math.floor((down * 0.6) / 10_000) * 10_000) : Math.ceil((down * rng.pick([2, 3])) / 50_000) * 50_000;
  return sheet({
    story: `${rng.pick(COMPANIES)} closes its books on 31 March 2026, but counted its stock on ${day} April: ${inr(counted)} at cost. The auditor attended. From 1 to ${day} April goods of ${inr(bought)} (at cost) were received, and goods were sold and sent out for ${inr(sold)}. Gross profit is ${pct}% of the selling price.\nAmong the goods, on 31 March as well, are ${units} old items: cost ${inr(each)} each, selling price ${inr(price)}, cost to sell ${inr(fee)}. Materiality is ${inr(limit)}.`,
    parts: [
      { ask: 'Find the stock at cost on 31 March 2026.', title: 'Stock at cost', points: [point('Goods sent out, at cost', `${100 - pct}% of ${inr(sold)} = ${inr(cost)}.`, `goods sent out at cost: ${inr(cost)}`), point('Direction', 'goods received after 31 March are taken off, and goods sent out after 31 March are added.', 'receipts off, dispatches added'), point('Stock', `${inr(counted)} − ${inr(bought)} + ${inr(cost)} = ${inr(back)}.`, `stock at cost ${inr(back)}`)] },
      { ask: 'By how much must the old items be written down, and what is the stock in the balance sheet?', title: 'The write-down', points: [point('Write-down', `net realisable value is ${inr(price)} − ${inr(fee)} = ${inr(price - fee)}. ${units} × (${inr(each)} − ${inr(price - fee)}) = ${inr(down)}.`, `write-down ${inr(down)}`), point('Balance sheet', `${inr(back)} − ${inr(down)} = ${inr(back - down)}.`, `stock in the balance sheet ${inr(back - down)}`)] },
      { ask: 'The directors refuse the write-down. No other error was found. Does it change the audit opinion?', title: 'The opinion', points: [heavy ? point('Yes', `the error of ${inr(down)} is above the materiality of ${inr(limit)}. It is confined to one item, so the opinion is qualified: “except for the effects” of the matter.`, 'yes: material, one item, so a qualified opinion') : point('No', `the error of ${inr(down)} is below the materiality of ${inr(limit)}. The auditor asks for the correction all the same and adds the amount to the list of uncorrected errors.`, 'no: below materiality; kept on the list of uncorrected errors')] },
      { ask: 'Which assertion does the test of net realisable value serve?', title: 'The assertion', points: [point('Valuation', 'the goods are there and are owned. In doubt is the amount.')] },
    ],
    conventions: ['Ignore tax.'],
    watch: [
      'Go **back** in time: undo each movement after 31 March.',
      'Never add goods sent out at selling price. Take the gross profit off first.',
      'Lower of cost and net realisable value: the cost to sell comes off the price.',
    ],
  });
}
function checkBack(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const get = (re: RegExp) => digits(re.exec(t)?.[1]);
  const cost = (get(/sent out for (₹ [\d,]+)/) * (100 - get(/Gross profit is (\d+)%/))) / 100;
  const back = get(/April: (₹ [\d,]+) at cost/) - get(/goods of (₹ [\d,]+)/) + cost;
  const down = get(/are (\d+) old items/) * (get(/: cost (₹ [\d,]+) each/) - get(/selling price (₹ [\d,]+)/) + get(/cost to sell (₹ [\d,]+)/));
  return (s.answer[0]?.text ?? '').includes(`= ${inr(back)}.`) && (s.answer[1]?.text ?? '').includes(`= ${inr(back - down)}.`) && (s.answer[2]?.text ?? '').includes(down < get(/Materiality is (₹ [\d,]+)/) ? '**No**' : '**Yes**');
}

// ---------------------------------------------------------------- d3

const TESTS: readonly Point[] = [
  point('Existence', 'review the physical check made by the management, and inspect some machines picked from the asset register.'),
  point('Rights', 'read title deeds, invoices and registrations, and ask the bank for a confirmation if it holds the deeds.'),
  point('Completeness', 'look up machines seen in the factory in the register, and search the repairs account for new assets.'),
  point('Valuation', 'check the cost with invoices, recalculate depreciation, and look for signs of impairment.'),
];
interface Slip { text: string; heading: string; why: string }
const SLIPS: readonly Slip[] = [
  { text: 'Training costs of ₹ 80,000 for the workers were added to the cost of a new machine.', heading: 'Expense of the year', why: 'training does not bring the machine into working condition, so AS 10 keeps it out of the cost' },
  { text: 'No depreciation was charged on a new machine that was ready in October, as it was first used in April.', heading: 'Depreciation from October', why: 'it starts when the asset is available for use' },
  { text: 'Only the building whose price has risen was revalued. The other buildings stay at cost.', heading: 'Revalue the whole class', why: 'AS 10 does not allow a company to pick single assets of a class' },
  { text: 'A first increase on the revaluation of land was credited to the statement of profit and loss.', heading: 'Credit revaluation surplus', why: 'the increase has not been earned by a sale' },
  { text: 'An old machine was sold for ₹ 60,000. The amount was credited to other income, and the machine is still in the register.', heading: 'Remove the machine', why: 'its cost and depreciation leave the books, and only the profit or loss on the sale is shown' },
  { text: 'A new roof was added to the cost of the factory. The old roof is still in the books.', heading: 'Remove the old roof', why: 'the carrying amount of a replaced part has to be taken out' },
  { text: 'GST on a machine was added to its cost, although the company has claimed the full credit.', heading: 'Take the GST out', why: 'an amount that comes back as a credit is no cost' },
];
const LAST: readonly { ask: string; title: string; point: Point }[] = [
  { ask: 'What is benami property?', title: 'Benami property', point: point('Meaning', 'property held in the name of one person, while another has paid for it and benefits from it. CARO 2020 asks about pending proceedings.', 'name of one person, paid for and enjoyed by another') },
  { ask: 'What does CARO 2020 ask about title deeds?', title: 'Title deeds', point: point('Name of the company', 'whether the deeds of all immovable properties are held in the company’s name. If not, details and reasons are given. Properly signed leases are left out.', 'held in the company’s name? If not, details and reasons') },
  { ask: 'Why is freehold land not depreciated?', title: 'Land', point: point('No limited life', 'depreciation spreads a cost over a useful life, and the life of freehold land has no end as a rule.', 'its life has no limit') },
];

function buildPlant(rng: Rng): DeskSheet {
  const at = rng.shuffle([0, 1, 2, 3]).slice(0, 3).sort();
  const tests = at.map((i) => TESTS[i] as Point);
  const slips = rng.shuffle(SLIPS).slice(0, 3);
  const last = rng.pick(LAST);
  return sheet({
    parts: [
      { ask: `Name an audit test on property, plant and equipment for each of these assertions: ${tests.map((t) => low(t.head)).join(', ')}.`, title: 'Tests', points: tests },
      { ask: 'What does the auditor say to these entries under AS 10? Give the reason.', items: slips.map((x) => x.text), title: 'The entries', points: slips.map((x) => point(x.heading, `${x.why}.`, `${low(x.heading)}, since ${x.why}`.replace('since gST', 'since GST'))) },
      { ask: last.ask, title: last.title, points: [last.point] },
    ],
    watch: [
      'Say for each test where it starts.',
      'For each entry write the right treatment first, then the reason.',
      'Existence and ownership are two different claims.',
    ],
  });
}
const checkPlant = (s: DeskSheet): boolean => {
  const asked = SLIPS.filter((x) => s.prompt.text.includes(x.text));
  return asked.length === 3 && asked.every((x) => (s.answer[1]?.text ?? '').includes(`**${x.heading}**: ${x.why}.`)) && TESTS.filter((t) => (s.answer[0]?.text ?? '').includes(`**${t.head}**`)).length === 3;
};

export const countUnit = theoryUnit('U15', 1, 'Theory: the stock count and whose goods they are', 'Steps before, during or after a count, three cases on ownership and cut-off, and a point on SA 501', buildCount, checkCount);
export const backUnit = theoryUnit('U15', 2, 'Stock put right to the balance sheet date', 'Work a later count back, write old goods down, and judge the effect on the opinion', buildBack, checkBack);
export const plantUnit = theoryUnit('U15', 3, 'Theory: property, plant and equipment', 'Tests for three assertions, three entries to judge under AS 10, and a point on title', buildPlant, checkPlant);
