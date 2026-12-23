/**
 * A02 templates on what goes into the cost of an asset (c9), capital and revenue profits and losses (c10), the effect
 * of a wrong class on the profit (c11), and the total of capital receipts (c2). Every `verify` works from the printed
 * question with its own rules, not from the banks.
 */
import type { McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import { RUPEES, numericMcq, shows, withRetries } from '../shared/objective';
import { CAPREC, REVREC, amountFor, classify } from './A02.items';
import { FY_END, err, firm, meta, pickMcq, readAmount, rupees, yearEnd, type Wrong } from './A02.shared';

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

// ---------------------------------------------------------------- c9: the same kind of spending, two classes

interface Spending {
  kind: string;
  capital: [text: string, reason: string];
  revenue: [text: string, reason: string][];
}

const SPENDING: Spending[] = [
  {
    kind: 'wages',
    capital: ['Wages of masons building a new store room', 'The store room is a new asset, so the wages are part of its cost.'],
    revenue: [
      ['Wages of the workers who run the machines', 'They earn this year’s sales.'],
      ['Wages of the staff at the sales counter', 'They are a cost of selling this year.'],
      ['Wages of the watch staff on night duty', 'Guarding the premises is a running cost.'],
    ],
  },
  {
    kind: 'repairs',
    capital: ['Repairs to a used van before its first trip', 'They bring a newly bought asset into working order.'],
    revenue: [
      ['Repairs to a van that broke down on its route', 'They only put the van back as it was.'],
      ['Repairs to the shutters after the monsoon', 'They keep the building in its usual state.'],
      ['Repairs to a weighing scale in daily use', 'They keep the scale working as before.'],
    ],
  },
  {
    kind: 'carriage',
    capital: ['Carriage on a new cooling unit for the shop', 'The unit cannot be used until it arrives, so its carriage is part of its cost.'],
    revenue: [
      ['Carriage on goods bought for resale', 'It is a cost of this year’s trading.'],
      ['Carriage on goods sent to customers', 'It is a selling expense of the year.'],
      ['Carriage on goods returned to a supplier', 'It is a running cost of dealing in goods.'],
    ],
  },
  {
    kind: 'legal fees',
    capital: ['Legal fees for the deed when buying an office plot', 'They are paid to acquire the plot.'],
    revenue: [
      ['Legal fees for recovering dues from a customer', 'Collecting debts is part of everyday trade.'],
      ['Legal fees for a dispute over last month’s rent', 'The dispute is about a running cost.'],
      ['Legal fees for staff contracts of the year', 'They relate to running the business.'],
    ],
  },
  {
    kind: 'timber',
    capital: ['Timber used for its own shop counters', 'The counters are assets kept for use.'],
    revenue: [
      ['Timber used to make tables for sale', 'It is material for goods sold.'],
      ['Timber used for crates sent out with orders', 'It is used up in selling goods.'],
      ['Timber used to mend a broken shelf', 'It only restores the shelf.'],
    ],
  },
  {
    kind: 'insurance',
    capital: ['Insurance of a new generator on its way to the shop', 'It is a cost of bringing the generator in.'],
    revenue: [
      ['Insurance of the stock against fire for the year', 'The cover is used up in the year.'],
      ['Insurance of the delivery van for the year', 'It protects the van for one year only.'],
      ['Insurance of goods on their way to customers', 'It is a cost of this year’s sales.'],
    ],
  },
  {
    kind: 'interest',
    capital: ['Interest on a plant loan until the plant is ready', 'Until the plant is ready, the interest is a cost of getting it.'],
    revenue: [
      ['Interest on a plant loan after the plant starts work', 'Once the plant works, interest is a yearly running cost.'],
      ['Interest on the bank overdraft', 'The overdraft pays for day-to-day needs.'],
      ['Interest on a loan taken to buy goods for resale', 'Stock is held for sale, so this is a running cost.'],
    ],
  },
  {
    kind: 'painting',
    capital: ['Painting of a newly built warehouse before use', 'It completes a new asset.'],
    revenue: [
      ['Painting of the shop front, done every year', 'It is routine upkeep.'],
      ['Painting of a wall stained by rain water', 'It puts the wall back as it was.'],
      ['Painting of price boards for a festival sale', 'It is a selling cost of the year.'],
    ],
  },
];

const MAKES_ASSET = /building a new store room|used van before its first|new cooling unit|buying an office plot|own shop counters|new generator on its way|until the plant is ready|newly built/;

export const mcqSameSpendingTemplate: Template<McqQuestion> = {
  ...meta('A02.mcq-same-spending-two-classes', 'c9', 'easy', 'mcq', 1),
  generate(rng) {
    const s = rng.pick(SPENDING);
    const [text, reason] = s.capital;
    const wrong = s.revenue.map(([t, why], i): Wrong => ({ text: t, mistake: 'Put a running cost into the cost of an asset.', why, ...(i === 0 ? { key: true as const } : {}) }));
    return {
      prompt: rich(`${firm(rng)} paid four bills for ${s.kind} this year. Which one is capital expenditure?`),
      conventions: [],
      hints: ['The name of the expense does not decide its class. Ask what it was spent on.', 'Look for spending that creates an asset or brings one into use.'],
      working: [{ title: 'Find the asset', text: `${text}: ${lower(reason)}` }],
      explanation: `${text}. ${reason} The other three keep the business running, so they are revenue expenditure.`,
      ...pickMcq(rng, text, wrong),
    };
  },
  verify: (q) => q.options.length === 4 && q.options.every((o) => MAKES_ASSET.test(o.text) === (o.id === q.answer)),
};

// ---------------------------------------------------------------- c9: the cost of a second-hand machine

const USE_COSTS = ['Insurance for the first year', 'Oil and power for the first month', 'Servicing after three months of use'] as const;

export const mcqCostOfAssetTemplate: Template<McqQuestion> = {
  ...meta('A02.mcq-cost-of-asset', 'c9', 'medium', 'mcq', 1),
  generate: withRetries((rng) => {
    const name = firm(rng);
    const price = rng.step(120000, 600000, 10000);
    const [carriage, overhaul, wages, running] = [rng.step(4000, 18000, 500), rng.step(15000, 60000, 1000), rng.step(3000, 14000, 500), rng.step(5000, 24000, 1000)];
    const runningText = rng.pick(USE_COSTS);
    const answer = price + carriage + overhaul + wages;
    return numericMcq(rng, {
      prompt: rich(`${name} bought a second-hand machine and paid the bills below. At what cost is the machine recorded?`, [
        table(['Bill', 'Amount'], [
          ['Price paid to the seller', rupees(price)],
          ['Carriage to the workshop', rupees(carriage)],
          ['Overhaul before the machine was first used', rupees(overhaul)],
          ['Wages of its own workers for fixing the machine in place', rupees(wages)],
          [runningText, rupees(running)],
        ]),
      ]),
      conventions: [],
      hints: ['Everything spent up to the moment the machine is ready for use is part of its cost.', 'Costs of using the machine are not.'],
      working: [{ title: 'Cost up to first use', text: `${rupees(price)} + ${rupees(carriage)} + ${rupees(overhaul)} + ${rupees(wages)} = ${rupees(answer)}` }],
      explanation: `Repairs and wages are usually revenue items, but here they bring the machine into use, so they are capitalised. The last bill, ${rupees(running)}, is a cost of using it. Cost: ${rupees(answer)}.`,
      answer,
      errors: [
        err(price + carriage, 'Left out the overhaul and the wages.', 'Both were needed before the machine could be used, so they are part of its cost.', true),
        err(answer + running, 'Capitalised every bill.', `“${runningText}” is a cost of using the machine, so it is charged to profit.`),
        err(price, 'Took only the price paid to the seller.', 'Carriage, overhaul and fixing are costs of getting the machine ready.'),
        err(answer - wages, 'Left out the wages because the workers are the firm’s own.', 'It does not matter who does the work; wages spent on fixing an asset are part of its cost.'),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const cost = (q.prompt.tables?.[0]?.rows ?? []).filter((r) => /^(Price|Carriage|Overhaul|Wages)/.test(r[0] ?? '')).reduce((s, r) => s + readAmount(r[1]), 0);
    return shows(q, cost);
  },
};

// ---------------------------------------------------------------- c2: total of the capital receipts

export const mcqCapitalReceiptsTotalTemplate: Template<McqQuestion> = {
  ...meta('A02.mcq-capital-receipts-total', 'c2', 'medium', 'mcq', 1),
  generate: withRetries((rng) => {
    const y = rng.int(2022, 2025);
    const caps = rng.shuffle(CAPREC).slice(0, 2).map((it) => ({ it, amount: amountFor(rng, it) }));
    const revs = rng.shuffle(REVREC).slice(0, 3).map((it) => ({ it, amount: amountFor(rng, it) }));
    const sum = (rs: { amount: number }[]) => rs.reduce((s, r) => s + r.amount, 0);
    const trap = revs.find((r) => r.it.key) ?? revs[0];
    const [first, second] = caps;
    if (!trap || !first || !second) return null;
    const answer = sum(caps);
    const small = first.amount < second.amount ? first : second;
    return numericMcq(rng, {
      prompt: rich(`${firm(rng)} received these amounts during the year ended ${yearEnd(y)}. What is the total of its capital receipts?`, [
        table(['Receipt', 'Amount'], rng.shuffle([...caps, ...revs]).map((r) => [r.it.text, rupees(r.amount)])),
      ]),
      conventions: [FY_END],
      hints: ['A capital receipt comes from selling a fixed asset, borrowing or the owner.', 'An insurance claim follows the item it replaces.'],
      working: [{ title: 'Capital receipts', text: `${caps.map((r) => `${r.it.text} ${rupees(r.amount)}`).join(' + ')} = ${rupees(answer)}` }],
      explanation: `The capital receipts total ${rupees(answer)}. The other three receipts are income of the year.`,
      answer,
      errors: [
        err(answer + trap.amount, `Counted a revenue receipt (${lower(trap.it.text)}) as capital.`, `That item is a revenue receipt: ${lower(trap.it.reason)}`, true),
        err(sum(caps) + sum(revs), 'Added every receipt.', 'Income of the year is not a capital receipt.'),
        err(answer - small.amount, `Left out a capital receipt (${lower(small.it.text)}).`, `That item is a capital receipt: ${lower(small.it.reason)}`),
        err(sum(revs), 'Totalled the revenue receipts instead.', 'The question asks for the receipts that are not income.'),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    return rows.length === 5 && shows(q, rows.filter((r) => classify(r[0] ?? '') === 'caprec').reduce((s, r) => s + readAmount(r[1]), 0));
  },
};

// ---------------------------------------------------------------- c10: capital or revenue, profit or loss

type Result = 'capital profit' | 'revenue profit' | 'capital loss' | 'revenue loss';

const RESULTS: Record<Result, [text: string, reason: string][]> = {
  'capital profit': [
    ['Office land sold for more than its book value', 'Land kept for use is a fixed asset, and selling it is not the firm’s trade.'],
    ['An old machine sold above its book value', 'The gain comes from a fixed asset, not from trading.'],
    ['Shares of a company issued at a premium', 'The extra amount comes from raising capital, not from trading.'],
  ],
  'revenue profit': [
    ['Goods sold for more than they cost', 'Selling goods is the ordinary business.'],
    ['Commission earned on a customer’s order', 'It is earned in the ordinary course of business.'],
    ['Discount received for paying a supplier early', 'It arises from everyday buying.'],
  ],
  'capital loss': [
    ['Shop furniture sold below its book value', 'The loss comes from a fixed asset.'],
    ['An uninsured machine destroyed by a flood', 'A fixed asset is lost other than by use.'],
    ['An old van sold for less than its book value', 'The van was kept for use, not for sale.'],
  ],
  'revenue loss': [
    ['Debts of customers written off as bad', 'Credit sales are part of everyday trade, and so is this loss.'],
    ['Out-of-season goods sold below cost', 'The loss comes from goods held for sale.'],
    ['Discount allowed to customers who pay early', 'It is a cost of everyday selling.'],
  ],
};

const resultOf = (text: string): Result | undefined => {
  const capital = /land|machine|van |furniture|issued at a premium/i.test(text);
  const loss = /below|less than|destroyed|written off|allowed/.test(text);
  const known = Object.values(RESULTS).some((xs) => xs.some(([t]) => t === text));
  return known ? (`${capital ? 'capital' : 'revenue'} ${loss ? 'loss' : 'profit'}` as Result) : undefined;
};

export const mcqProfitOrLossClassTemplate: Template<McqQuestion> = {
  ...meta('A02.mcq-profit-or-loss-class', 'c10', 'easy', 'mcq', 1),
  generate(rng) {
    const all = Object.keys(RESULTS) as Result[];
    const want = rng.pick(all);
    const [text, reason] = rng.pick(RESULTS[want]);
    const other = want.startsWith('capital') ? want.replace('capital', 'revenue') : want.replace('revenue', 'capital');
    const wrong = all.filter((r) => r !== want).map((r): Wrong => {
      const [t, why] = rng.pick(RESULTS[r]);
      return { text: t, mistake: `Took a ${r} for a ${want}.`, why, ...(r === other ? { key: true as const } : {}) };
    });
    return {
      prompt: rich(`Which one of these events is a ${want} for the business concerned?`),
      conventions: [],
      hints: ['First ask whether the event is a gain or a loss.', 'Then ask whether it comes from everyday trade or from a fixed asset or capital.'],
      working: [{ title: 'Classify the event', text: `${text}: ${lower(reason)}` }],
      explanation: `${text}. ${reason} So it is a ${want}.`,
      ...pickMcq(rng, text, wrong),
    };
  },
  verify(q) {
    const want = /is a ((?:capital|revenue) (?:profit|loss)) for/.exec(q.prompt.text)?.[1];
    return want !== undefined && q.options.length === 4 && q.options.every((o) => (resultOf(o.text) === want) === (o.id === q.answer));
  },
};

export const mcqProfitSplitTemplate: Template<McqQuestion> = {
  ...meta('A02.mcq-capital-and-revenue-profit', 'c10', 'complex', 'mcq', 1),
  generate: withRetries((rng) => {
    const wantCapital = rng.bool();
    const [land, van, goods] = [rng.step(400000, 900000, 10000), rng.step(80000, 200000, 5000), rng.step(300000, 800000, 10000)];
    const [gain, loss, margin, bad] = [rng.step(60000, 200000, 5000), rng.step(10000, 40000, 2000), rng.step(80000, 240000, 5000), rng.step(6000, 30000, 1000)];
    const capital = gain - loss;
    const revenue = margin - bad;
    const [answer, other] = wantCapital ? [capital, revenue] : [revenue, capital];
    if (answer <= 0 || other <= 0) return null;
    const asked = wantCapital ? 'capital profit' : 'revenue profit';
    return numericMcq(rng, {
      prompt: rich(`During the year ${firm(rng)} made the sales below. It also wrote off ${rupees(bad)} due from customers as bad debts. After setting off losses of the same kind, what is its ${asked}?`, [
        table(['What was sold', 'Cost or book value', 'Sold for'], [
          ['A plot kept for its own use', rupees(land), rupees(land + gain)],
          ['An old delivery van', rupees(van), rupees(van - loss)],
          ['Goods', rupees(goods), rupees(goods + margin)],
        ]),
      ]),
      conventions: ['Capital losses are set off against capital profits, and revenue losses against revenue profits.'],
      hints: ['Sort the four results into capital and revenue first.', 'The plot and the van were kept for use. Goods and customers belong to trade.'],
      working: [
        { title: 'Capital', text: `Plot ${rupees(gain)} − van ${rupees(loss)} = ${rupees(capital)}` },
        { title: 'Revenue', text: `Goods ${rupees(margin)} − bad debts ${rupees(bad)} = ${rupees(revenue)}` },
      ],
      explanation: `The plot and the van are fixed assets, so their results are capital. Profit on goods and bad debts come from trade. The ${asked} is ${rupees(answer)}.`,
      answer,
      errors: [
        err(capital + revenue, 'Took the whole net gain of the year.', 'Only part of it is of the kind asked for. Results on fixed assets are capital; results of trade are revenue.', true),
        err(wantCapital ? gain : margin, wantCapital ? 'Left out the loss on the van.' : 'Left out the bad debts.', wantCapital ? 'The van was a fixed asset too, so its loss is set off.' : 'Bad debts are a revenue loss, so they are set off.'),
        err(other, 'Gave the other kind of profit.', `The question asks for the ${asked}.`),
        err(wantCapital ? gain - loss - bad : margin - bad - loss, wantCapital ? 'Set off the bad debts as well.' : 'Set off the loss on the van as well.', wantCapital ? 'Bad debts arise from trade, so they are a revenue loss.' : 'The van was a fixed asset, so its loss is a capital loss.'),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const net = (re: RegExp) => (q.prompt.tables?.[0]?.rows ?? []).filter((r) => re.test(r[0] ?? '')).reduce((s, r) => s + readAmount(r[2]) - readAmount(r[1]), 0);
    const bad = readAmount(/wrote off (₹ [\d,]+)/.exec(q.prompt.text)?.[1]);
    return shows(q, /what is its capital profit/.test(q.prompt.text) ? net(/plot|van/) : net(/^Goods/) - bad);
  },
};

// ---------------------------------------------------------------- c11: the profit after three wrong classes are put right

export const mcqCorrectedProfitTemplate: Template<McqQuestion> = {
  ...meta('A02.mcq-corrected-profit', 'c11', 'complex', 'mcq', 1),
  generate: withRetries((rng) => {
    const y = rng.int(2022, 2025);
    const draft = rng.step(300000, 900000, 10000);
    const [extension, servicing, computer] = [rng.step(60000, 200000, 5000), rng.step(8000, 40000, 1000), rng.step(10000, 50000, 2000)];
    const answer = draft + extension - servicing - computer;
    return numericMcq(rng, {
      prompt: rich(`The draft accounts of ${firm(rng)} for the year ended ${yearEnd(y)} show a profit of ${rupees(draft)}. Three entries then turn out to be wrong. What is the correct profit?`, [
        table(['Amount', 'What it was', 'Where it was entered'], [
          [rupees(extension), 'Extension of the store room', 'Debited to Repairs A/c'],
          [rupees(servicing), 'Yearly servicing of machines', 'Debited to Machinery A/c'],
          [rupees(computer), 'Sale of an old computer at its book value', 'Credited to Sales A/c'],
        ]),
      ]),
      conventions: ['Ignore depreciation on the amounts corrected.', FY_END],
      hints: ['Take one entry at a time: does it make the draft profit too high or too low?', 'A sale of a fixed asset at book value gives neither profit nor loss.'],
      working: [
        { title: 'Extension', text: `Capital, but charged as an expense: add back ${rupees(extension)}.` },
        { title: 'Servicing', text: `An expense, but left out of the profit: deduct ${rupees(servicing)}.` },
        { title: 'Old computer', text: `A capital receipt, but counted as sales: deduct ${rupees(computer)}.` },
        { title: 'Correct profit', text: `${rupees(draft)} + ${rupees(extension)} − ${rupees(servicing)} − ${rupees(computer)} = ${rupees(answer)}` },
      ],
      explanation: `The extension is an asset, the servicing is an expense and the sale of the computer is not income, so the profit is ${rupees(answer)}.`,
      answer,
      errors: [
        err(draft + extension - servicing, 'Left the sale of the computer in the profit.', 'The computer was a fixed asset sold at book value, so nothing from it belongs to the profit.', true),
        err(draft - extension + servicing + computer, 'Corrected all three in the wrong direction.', 'An expense wrongly charged is added back; an expense left out and income wrongly counted are deducted.'),
        err(draft + extension - computer, 'Forgot the servicing.', 'Yearly servicing is an expense that never reached the draft profit.'),
        err(draft - servicing - computer, 'Did not add back the extension.', 'The extension is capital expenditure, so it should not have reduced the profit.'),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const at = (re: RegExp) => readAmount((q.prompt.tables?.[0]?.rows ?? []).find((r) => re.test(r[1] ?? ''))?.[0]);
    const draft = readAmount(/profit of (₹ [\d,]+)/.exec(q.prompt.text)?.[1]);
    return shows(q, draft + at(/^Extension/) - at(/servicing/) - at(/old computer/));
  },
};

export const moreTemplates: Template[] = [
  mcqSameSpendingTemplate,
  mcqCostOfAssetTemplate,
  mcqCapitalReceiptsTotalTemplate,
  mcqProfitOrLossClassTemplate,
  mcqProfitSplitTemplate,
  mcqCorrectedProfitTemplate,
] as Template[];
