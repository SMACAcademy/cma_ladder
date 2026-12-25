/**
 * A02 capital and revenue templates (concepts c1 expenditure, c2 receipts, c9 cost of an asset and c11 effect on
 * profit): pick-the-item MCQs, true/false with a reason, and numeric effects on profit.
 * Verify re-derives every class with the independent keyword classifier in A02.items.
 */
import type { McqQuestion, NumericQuestion, TfQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { withRetries } from '../shared/objective';
import {
  CAPEX,
  CAPREC,
  CLASS_LABEL,
  OTHER,
  REVEX,
  REVREC,
  amountFor,
  classify,
  type Item,
  type ItemClass,
} from './A02.items';
import {
  FY_END,
  MONTHS_IN_USE,
  WHOLE_RUPEES,
  answerText,
  meta,
  byRules,
  err,
  firm,
  firstOf,
  monthIndexIn,
  monthsLeft,
  monthsText,
  near,
  numericBody,
  pickMcq,
  readAmount,
  rupees,
  rupeesIn,
  tf,
  tfTemplate,
  yearEnd,
  type McqBody,
  type NumericBody,
  type Wrong,
} from './A02.shared';

/** Class name as it reads in a sentence: receipts take the article "a". */
const classPhrase = (c: ItemClass) => (c === 'caprec' || c === 'revrec' ? `a ${CLASS_LABEL[c].toLowerCase()}` : CLASS_LABEL[c].toLowerCase());
const asWrong = (it: Item): Wrong => {
  const w = { text: it.text, mistake: it.trap, why: `This item is ${classPhrase(it.cls)}: ${lower(it.reason)}` };
  return it.key ? { ...w, key: true } : w;
};
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** Asked class from a "Which ... is <class>?" prompt. */
function askedClass(prompt: string): ItemClass | undefined {
  const m = /is (capital expenditure|revenue expenditure|a capital receipt|a revenue receipt)\b/i.exec(prompt);
  if (!m) return undefined;
  const s = (m[1] ?? '').toLowerCase();
  return s.includes('expenditure') ? (s.startsWith('capital') ? 'capex' : 'revex') : s.includes('capital') ? 'caprec' : 'revrec';
}

/** True when exactly the answer option belongs to the asked class and every other option to its opposite. */
function verifyPick(q: McqQuestion): boolean {
  const want = askedClass(q.prompt.text);
  if (want === undefined || q.options.length !== 4) return false;
  return q.options.every((o) => {
    const c = classify(o.text);
    return o.id === q.answer ? c === want : c === OTHER[want];
  });
}

function pickTemplate(
  id: string,
  conceptId: string,
  difficulty: Template['difficulty'],
  plan: (rng: Rng) => { correct: Item[]; wrong: Item[]; asked: ItemClass },
  version = 1,
): Template<McqQuestion> {
  return {
    ...meta(id, conceptId, difficulty, 'mcq', 1, version),
    generate(rng): McqBody {
      const { correct, wrong, asked } = plan(rng);
      const right = rng.pick(correct);
      const name = firm(rng);
      const phrase = classPhrase(asked);
      const { options, answer, errors } = pickMcq(rng, right.text, wrong.map(asWrong));
      const kind = asked === 'capex' || asked === 'revex' ? 'expenditure' : 'receipt';
      return {
        prompt: rich(`${name} listed the following items for the year. Which one of them is ${phrase}?`),
        conventions: [],
        hints: [
          kind === 'expenditure'
            ? 'Ask whether the spending buys or improves an asset for future years, or only keeps the business running this year.'
            : 'Ask whether the money is earned in the normal course of business, or comes from selling an asset, borrowing or the owner.',
          kind === 'expenditure'
            ? 'Costs of buying an asset and bringing it into use are part of its cost.'
            : 'An insurance claim follows the item it replaces.',
        ],
        working: [{ title: 'Classify the right option', text: `${right.text}: ${lower(right.reason)}` }],
        explanation: `${right.text}: this is ${phrase}. ${right.reason}`,
        options,
        answer,
        errors,
      };
    },
    verify: verifyPick,
  };
}

export const mcqWhichCapexTemplate = pickTemplate('A02.mcq-which-capital-expenditure', 'c1', 'easy', () => ({
  correct: CAPEX,
  wrong: REVEX,
  asked: 'capex',
}), 2);

export const mcqWhichRevexTemplate = pickTemplate('A02.mcq-which-revenue-expenditure', 'c1', 'medium', () => ({
  correct: REVEX,
  wrong: CAPEX,
  asked: 'revex',
}), 2);

export const mcqWhichReceiptTemplate = pickTemplate('A02.mcq-which-receipt', 'c2', 'easy', (rng) =>
  rng.bool() ? { correct: CAPREC, wrong: REVREC, asked: 'caprec' } : { correct: REVREC, wrong: CAPREC, asked: 'revrec' },
  3,
);

// ---------------------------------------------------------------- tf: expenditure (c1)

const expenditureItems = [
  tf(
    true,
    (n) => `Installation charges paid by ${n} on a new machine are added to the cost of the machine.`,
    'Costs of bringing an asset to working condition are part of its cost, so they are capital expenditure.',
    'Thought installation charges are a running expense.',
    'Without installation the machine cannot be used, so the charge is part of what it costs to acquire it.',
  ),
  tf(
    false,
    (n) => `${n} should charge the full cost of a new delivery van to the Profit and Loss Account, because the van was paid for in cash this year.`,
    'The van serves the business for several years, so its cost is capital expenditure; only the depreciation for the year is charged to profit.',
    'Linked the treatment to the year in which cash was paid.',
    'Capital or revenue depends on how long the benefit lasts, not on when or how the payment is made.',
  ),
  tf(
    true,
    (n) => `Repairs that only restore a machine of ${n} to its earlier working condition are revenue expenditure, however large the bill.`,
    'A repair keeps the asset working as before and adds no new benefit, so it is revenue expenditure whatever its size.',
    'Thought a large bill makes a repair capital.',
    'The test is whether the spending improves the asset or extends its benefit, not how large it is.',
  ),
  tf(
    false,
    (n) => `Because the amount is large, the repainting of the factory walls by ${n} to keep them in their usual condition is capital expenditure.`,
    'Repainting only maintains the building, so it is revenue expenditure; the size of the bill does not change that.',
    'Took a large spend on a building to be capital.',
    'Maintenance keeps an asset in its usual condition; only spending that enlarges or improves it is capital.',
  ),
  tf(
    true,
    (n) => `If ${n} wrongly charges capital expenditure to the Profit and Loss Account, both the profit for the year and the assets in the Balance Sheet are understated.`,
    'The expense side is overstated, so profit is understated, and the asset that should have been recorded is missing from the Balance Sheet.',
    'Thought the error affects only the Balance Sheet.',
    'Charging an asset to profit both lowers the profit and leaves the asset out of the Balance Sheet.',
  ),
  tf(
    false,
    (n) => `If ${n} wrongly treats revenue expenditure as capital expenditure, its profit for the year is understated.`,
    'Treating an expense as an asset leaves it out of the Profit and Loss Account, so profit is overstated, not understated.',
    'Got the direction of the error the wrong way round.',
    'An expense that is capitalised is missing from the expenses, which makes the profit higher than it should be.',
  ),
  tf(
    true,
    (n) => `Spending by ${n} that raises the output capacity of an existing machine is capital expenditure.`,
    'Spending that improves an asset or increases its capacity brings benefit for future years, so it is capital expenditure.',
    'Treated any spending on an existing machine as a repair.',
    'A repair restores; an improvement adds capacity, and that is capital.',
  ),
];

const judgeExpenditure = byRules<boolean>([
  [/Installation charges .* are added to the cost/, true],
  [/full cost of a new delivery van to the Profit and Loss Account/, false],
  [/only restore a machine .* revenue expenditure, however large/, true],
  [/repainting of the factory walls .* is capital expenditure/, false],
  [/wrongly charges capital expenditure .* both the profit .* understated/, true],
  [/wrongly treats revenue expenditure as capital expenditure, its profit for the year is understated/, false],
  [/raises the output capacity of an existing machine is capital expenditure/, true],
]);

export const tfExpenditureTemplate: Template<TfQuestion> = tfTemplate({
  id: 'A02.tf-capital-revenue-expenditure',
  conceptId: 'c1',
  difficulty: 'easy',
  items: expenditureItems,
  hints: ['Does the spending bring benefit beyond this year, or only keep things running as before?', 'The size of the bill does not decide the class.'],
  judge: judgeExpenditure,
});

// ---------------------------------------------------------------- tf: receipts (c2)

const receiptItems = [
  tf(
    true,
    (n) => `The insurance claim ${n} receives for stock destroyed by fire is a revenue receipt.`,
    'Stock is held for sale, so a claim that makes good its loss is a revenue receipt.',
    'Treated every insurance claim as capital.',
    'An insurance claim takes the class of the item it replaces; stock is a revenue item.',
  ),
  tf(
    false,
    (n) => `The insurance claim ${n} receives for a machine destroyed by fire is a revenue receipt.`,
    'The claim makes good part of the value of a fixed asset, so it is a capital receipt.',
    'Treated every insurance claim as revenue.',
    'An insurance claim takes the class of the item it replaces; a machine is a fixed asset.',
  ),
  tf(
    false,
    (n) => `A bank loan received by ${n} is a revenue receipt because it increases the cash balance.`,
    'A loan creates a liability that must be repaid, so it is a capital receipt, not income.',
    'Treated every inflow of cash as income.',
    'Income is earned; a loan is borrowed and has to be paid back.',
  ),
  tf(
    true,
    (n) => `Money ${n} receives from selling an old delivery van is a capital receipt; only the profit or loss on the sale is taken to the Profit and Loss Account.`,
    'The proceeds come from selling a fixed asset, so they are a capital receipt; the profit or loss on the sale is what reaches the Profit and Loss Account.',
    'Thought the whole sale price is income.',
    'The van was a fixed asset; selling it turns the asset back into cash rather than earning income.',
  ),
  tf(
    false,
    (n) => `Dividend ${n} receives on shares held as an investment is a capital receipt, because it comes from an investment.`,
    'A dividend is income earned on the investment, so it is a revenue receipt; the shares themselves remain the investment.',
    'Treated income from an investment as part of the investment.',
    'Selling the shares would give a capital receipt; the dividend they earn is income.',
  ),
  tf(
    true,
    (n) => `Capital receipts of ${n}, such as a loan or the owner’s fresh capital, are not credited to the Profit and Loss Account as income.`,
    'Capital receipts change assets, liabilities or capital in the Balance Sheet; only revenue receipts are credited as income.',
    'Thought every receipt is income for the year.',
    'Only money earned in the normal course of business is income; capital receipts are not earned.',
  ),
];

const judgeReceipts = byRules<boolean>([
  [/claim .* for stock destroyed by fire is a revenue receipt/, true],
  [/claim .* for a machine destroyed by fire is a revenue receipt/, false],
  [/bank loan .* is a revenue receipt/, false],
  [/selling an old delivery van is a capital receipt/, true],
  [/Dividend .* is a capital receipt/, false],
  [/are not credited to the Profit and Loss Account as income/, true],
]);

export const tfReceiptsTemplate: Template<TfQuestion> = tfTemplate({
  id: 'A02.tf-capital-revenue-receipts',
  conceptId: 'c2',
  difficulty: 'medium',
  items: receiptItems,
  hints: ['Is the money earned in the normal course of business?', 'A receipt that replaces or sells a fixed asset, or is borrowed, is capital.'],
  judge: judgeReceipts,
});

// ---------------------------------------------------------------- numeric: capital charged to revenue (c1)

const WRONG_ACCOUNTS = ['Repairs A/c', 'Purchases A/c', 'General Expenses A/c'] as const;
const slmRate = (r: number) => `Depreciation on machinery is charged at ${r}% a year on cost, on the straight-line method.`;
const NONE_CHARGED = 'No depreciation has yet been charged on the amount wrongly debited.';

export const numCapexChargedTemplate: Template<NumericQuestion> = {
  ...meta('A02.num-capex-charged-to-revenue', 'c11', 'medium', 'numeric', 2, 2),
  generate(rng): NumericBody | null {
    const name = firm(rng);
    const y = rng.int(2022, 2025);
    const i = rng.int(0, 11);
    const m = monthsLeft(i);
    const rate = rng.pick([10, 15, 20]);
    const cost = rng.step(120000, 960000, 12000);
    const dep = (cost * rate * m) / 1200;
    const full = (cost * rate) / 100;
    const account = rng.pick(WRONG_ACCOUNTS);
    const answer = cost - dep;
    const date = firstOf(y, i);
    return numericBody({
      prompt: rich(
        `On ${date}, ${name} bought a machine for ${rupees(cost)} and put it to use at once. The accountant debited the amount to the ${account}. By how much is the profit for the year ended ${yearEnd(y)} understated?`,
      ),
      conventions: [slmRate(rate), MONTHS_IN_USE, NONE_CHARGED, FY_END, WHOLE_RUPEES],
      hints: ['The whole cost was charged as an expense; only the depreciation for the months in use should have been.', `Count the months from ${date} to ${yearEnd(y)}.`],
      working: [
        { title: 'Charged to profit', text: `The whole ${rupees(cost)} went to the ${account}.` },
        { title: 'Should have been charged', text: `Depreciation: ${rupees(cost)} × ${rate}% × ${m}/12 = ${rupees(dep)}.` },
        { title: 'Understatement', text: `${rupees(cost)} − ${rupees(dep)} = ${rupees(answer)}.` },
      ],
      explanation: `The machine is capital expenditure. Profit bore ${rupees(cost)} instead of ${rupees(dep)} of depreciation, so it is understated by ${rupees(answer)}.`,
      answer,
      errors: [
        err(cost, 'Forgot the depreciation that should still be charged.', 'Once the machine is capitalised, depreciation for the months in use is an expense, so the understatement is cost less that depreciation.', true),
        err(cost - full, 'Charged a full year’s depreciation.', `The machine was in use for only ${monthsText(m)}, so depreciation is for ${m === 1 ? 'one month' : 'those months'}.`),
        err(dep, 'Gave the depreciation instead of the effect on profit.', 'The question asks how far profit is understated: the expense charged less the depreciation that should have been charged.'),
        err(cost + dep, 'Added the depreciation instead of deducting it.', 'Depreciation is still an expense, so it reduces the amount by which profit is understated.'),
      ],
    });
  },
  verify(q) {
    const [cost] = rupeesIn(q.prompt.text);
    const rate = Number(/charged at (\d+)% a year/.exec(q.conventions.join(' '))?.[1]);
    const i = monthIndexIn(q.prompt.text);
    if (cost === undefined || !rate || i < 0) return false;
    // A different route: the share of a year the machine was not in use, plus the cost not written off.
    const months = 12 - i;
    return near(q.answer, cost * (1 - (rate / 100) * (months / 12)));
  },
};

// ---------------------------------------------------------------- mcq: two errors, net effect on profit (c1)

const effect = (n: number) => (n >= 0 ? `Profit is understated by ${rupees(n)}` : `Profit is overstated by ${rupees(-n)}`);

export const mcqNetProfitEffectTemplate: Template<McqQuestion> = {
  ...meta('A02.mcq-net-profit-effect', 'c11', 'complex', 'mcq', 1, 2),
  generate(rng): McqBody | null {
    const name = firm(rng);
    const y = rng.int(2022, 2025);
    const i = rng.int(0, 11);
    const m = monthsLeft(i);
    const rate = rng.pick([10, 15, 20]);
    const cost = rng.step(120000, 960000, 12000);
    const repairs = rng.step(10000, 90000, 1000);
    const dep = (cost * rate * m) / 1200;
    const full = (cost * rate) / 100;
    const net = cost - dep - repairs;
    if (net <= 10000) return null;
    const correct = effect(net);
    const errors: Wrong[] = [
      { text: effect(cost - repairs), mistake: 'Forgot the depreciation on the machine.', why: 'Once the machine is capitalised, depreciation for its months in use is still an expense.', key: true },
      { text: effect(cost - dep + repairs), mistake: 'Added the repairs instead of deducting them.', why: 'Capitalised repairs are missing from the expenses, which overstates profit and so reduces the understatement.' },
      { text: effect(cost - full - repairs), mistake: 'Charged a full year’s depreciation.', why: `The machine was in use for only ${monthsText(m)}.` },
      { text: effect(-net), mistake: 'Got the direction of the net error the wrong way round.', why: 'Charging the machine to profit lowers profit by more than capitalising the repairs raises it, so profit is understated overall.' },
    ];
    if (new Set(errors.map((e) => e.text).filter((text) => text !== correct)).size < 3) return null;
    const { options, answer, errors: optionErrors } = pickMcq(rng, correct, errors);
    const date = firstOf(y, i);
    return {
      prompt: rich(
        `While checking the books of ${name} for the year ended ${yearEnd(y)}, two errors are found. On ${date} a new machine costing ${rupees(cost)}, put to use at once, was debited to the Repairs A/c. During the year, routine repairs of ${rupees(repairs)} to an old machine were debited to the Machinery A/c. What is the net effect of the two errors on the profit for the year?`,
      ),
      conventions: [slmRate(rate), MONTHS_IN_USE, 'No depreciation has been charged on either amount.', FY_END],
      hints: ['Take each error alone: does it raise or lower the profit, and by how much?', 'The new machine still needs depreciation for its months in use.'],
      working: [
        { title: 'Machine charged to repairs', text: `Profit understated by ${rupees(cost)} − depreciation ${rupees(cost)} × ${rate}% × ${m}/12 = ${rupees(cost - dep)}.` },
        { title: 'Repairs capitalised', text: `Profit overstated by ${rupees(repairs)}.` },
        { title: 'Net', text: `${rupees(cost - dep)} − ${rupees(repairs)} = ${rupees(net)} understated.` },
      ],
      explanation: `Capital expenditure charged to revenue understates profit; revenue expenditure capitalised overstates it. Net, profit is understated by ${rupees(net)}.`,
      options,
      answer,
      errors: optionErrors,
    };
  },
  verify(q) {
    const [cost, repairs] = rupeesIn(q.prompt.text);
    const rate = Number(/charged at (\d+)% a year/.exec(q.conventions.join(' '))?.[1]);
    const i = monthIndexIn(q.prompt.text);
    if (cost === undefined || repairs === undefined || !rate || i < 0) return false;
    const kept = cost * (1 - (rate * (12 - i)) / 1200); // the part of the machine not yet written off
    const shown = answerText(q);
    const amount = rupeesIn(shown)[0] ?? NaN;
    return shown.includes('understated') && near(amount, kept - repairs);
  },
};

// ---------------------------------------------------------------- numeric: repairs or improvements (c1)

interface Job {
  asset: string;
  main: [string, number, number];
  fees: [string, number, number];
  revenue: [string, number, number][];
}

const JOBS: Job[] = [
  {
    asset: 'its factory building',
    main: ['Building an extra storey on the factory', 400000, 1200000],
    fees: ['Architect’s fees for the extra storey', 20000, 60000],
    revenue: [
      ['Repainting the factory walls', 30000, 90000],
      ['Repairing the leaking factory roof', 10000, 50000],
      ['Pest control for the year', 5000, 15000],
    ],
  },
  {
    asset: 'its main machine',
    main: ['Fitting an attachment that raises the machine’s output by a quarter', 100000, 400000],
    fees: ['Installation of the new attachment', 8000, 30000],
    revenue: [
      ['Replacing worn-out belts of the machine', 5000, 20000],
      ['Annual servicing of the machine', 6000, 18000],
      ['Oil and cleaning materials for the machine', 2000, 9000],
    ],
  },
  {
    asset: 'its goods truck',
    main: ['Fitting a refrigerated body to the truck so it can carry frozen food', 200000, 600000],
    fees: ['Fitting charges for the refrigerated body', 10000, 40000],
    revenue: [
      ['Replacing two worn-out tyres of the truck', 12000, 40000],
      ['Engine tuning', 3000, 12000],
      ['Insurance premium on the truck for the year', 15000, 45000],
    ],
  },
];

const JOB_CAPITAL = /extra storey|attachment|refrigerated body/i;
const JOB_REVENUE = /repainting|leaking|pest control|worn-out belts|annual servicing|oil and cleaning|worn-out tyres|engine tuning|insurance premium/i;

export const numRepairImprovementTemplate: Template<NumericQuestion> = {
  ...meta('A02.num-repair-or-improvement', 'c9', 'medium', 'numeric', 2, 2),
  generate: withRetries((rng: Rng): NumericBody | null => {
    const name = firm(rng);
    const y = rng.int(2022, 2025);
    const job = rng.pick(JOBS);
    const amt = (r: [string, number, number]) => rng.step(r[1], r[2], 1000);
    const main = amt(job.main);
    const fees = amt(job.fees);
    const rev = job.revenue.map((r) => ({ text: r[0], amount: amt(r) }));
    const revTotal = rev.reduce((s, r) => s + r.amount, 0);
    const capTotal = main + fees;
    const askRevenue = rng.bool();
    const rows = rng.shuffle([
      { text: job.main[0], amount: main },
      { text: job.fees[0], amount: fees },
      ...rev,
    ]);
    const all = capTotal + revTotal;
    if (all > 9 * revTotal) return null;
    const answer = askRevenue ? revTotal : capTotal;
    const ask = askRevenue
      ? `How much of this spending should be charged to the Profit and Loss Account for the year ended ${yearEnd(y)}?`
      : `How much of this spending should be added to the cost of the asset?`;
    return numericBody({
      prompt: rich(`During the year ended ${yearEnd(y)}, ${name} spent the following amounts on ${job.asset}. ${ask}`, [
        table(['Item', 'Amount'], rows.map((r) => [r.text, rupees(r.amount)])),
      ]),
      conventions: ['Spending that improves the asset or adds to its capacity is capital; spending that keeps it in its usual condition is revenue.', FY_END, WHOLE_RUPEES],
      hints: ['Mark each item as an improvement or as upkeep.', 'Fees paid to carry out an improvement are part of the improvement.'],
      working: [
        { title: 'Capital items', text: `${job.main[0]} ${rupees(main)} + ${job.fees[0]} ${rupees(fees)} = ${rupees(capTotal)}.` },
        { title: 'Revenue items', text: `${rev.map((r) => `${r.text} ${rupees(r.amount)}`).join(' + ')} = ${rupees(revTotal)}.` },
      ],
      explanation: askRevenue
        ? `Only the upkeep items, ${rupees(revTotal)}, are revenue expenditure charged to profit; the improvement and its fees are capitalised.`
        : `The improvement and the fees for carrying it out, ${rupees(capTotal)}, are capital expenditure added to the asset.`,
      answer,
      errors: askRevenue
        ? [
            err(all, 'Charged all spending on the asset to profit.', 'The improvement and its fees bring benefit for future years and are capital expenditure.', true),
            err(capTotal, 'Swapped the capital and revenue items.', 'Upkeep is revenue; the improvement is capital.'),
            err(revTotal + fees, 'Treated the fees for the improvement as revenue.', 'Fees paid to carry out an improvement are part of its cost.'),
            err(revTotal - (rev[0]?.amount ?? 0), `Capitalised one upkeep item (${lower(rev[0]?.text ?? '')}).`, 'It only keeps the asset in its usual condition, so it is revenue expenditure.'),
          ]
        : [
            err(main, 'Left out the fees for carrying out the improvement.', 'Fees paid to carry out an improvement are part of its cost.', true),
            err(all, 'Capitalised the upkeep as well.', 'Spending that only keeps the asset in its usual condition is revenue expenditure.'),
            err(revTotal, 'Swapped the capital and revenue items.', 'Upkeep is revenue; the improvement is capital.'),
            err(capTotal + (rev[0]?.amount ?? 0), `Capitalised one upkeep item (${lower(rev[0]?.text ?? '')}).`, 'It only keeps the asset in its usual condition, so it is revenue expenditure.'),
          ],
    });
  }),
  verify(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    let cap = 0;
    let rev = 0;
    for (const [text, cell] of rows) {
      const isFee = /fees|installation of|fitting charges/i.test(text ?? '');
      if (JOB_CAPITAL.test(text ?? '') || isFee) cap += readAmount(cell);
      else if (JOB_REVENUE.test(text ?? '')) rev += readAmount(cell);
      else return false;
    }
    const wantRevenue = /Profit and Loss Account/.test(q.prompt.text);
    return near(q.answer, wantRevenue ? rev : cap);
  },
};

// ---------------------------------------------------------------- numeric: total revenue receipts (c2)

export const numRevenueReceiptsTemplate: Template<NumericQuestion> = {
  ...meta('A02.num-revenue-receipts', 'c2', 'easy', 'numeric', 2, 2),
  generate: withRetries((rng: Rng): NumericBody | null => {
    const name = firm(rng);
    const y = rng.int(2022, 2025);
    const caps = rng.shuffle(CAPREC).slice(0, 2);
    const revs = rng.shuffle(REVREC).slice(0, 3);
    const priced = (it: Item) => ({ it, amount: amountFor(rng, it) });
    const capRows = caps.map(priced);
    const revRows = revs.map(priced);
    const sum = (rs: { amount: number }[]) => rs.reduce((s, r) => s + r.amount, 0);
    const answer = sum(revRows);
    const trapCap = capRows.find((r) => r.it.key) ?? capRows[0];
    if (sum(capRows) > 8 * answer) return null;
    const trapRev = revRows.find((r) => r.it.key) ?? revRows[0];
    if (!trapCap || !trapRev) return null;
    const rows = rng.shuffle([...capRows, ...revRows]);
    return numericBody({
      prompt: rich(`${name} received the following amounts during the year ended ${yearEnd(y)}. What is the total of its revenue receipts?`, [
        table(['Receipt', 'Amount'], rows.map((r) => [r.it.text, rupees(r.amount)])),
      ]),
      conventions: [FY_END, WHOLE_RUPEES],
      hints: ['A revenue receipt is earned in the normal course of business.', 'Money from selling a fixed asset, borrowing or the owner is a capital receipt; an insurance claim follows the item it replaces.'],
      working: [
        { title: 'Revenue receipts', text: `${revRows.map((r) => `${r.it.text} ${rupees(r.amount)}`).join(' + ')} = ${rupees(answer)}.` },
        { title: 'Capital receipts left out', text: capRows.map((r) => `${r.it.text}: ${lower(r.it.reason)}`).join(' ') },
      ],
      explanation: `Only the receipts earned in the normal course of business are revenue receipts: ${rupees(answer)}.`,
      answer,
      errors: [
        err(answer + trapCap.amount, `Counted a capital receipt (${lower(trapCap.it.text)}) as revenue.`, `That item is a capital receipt: ${lower(trapCap.it.reason)}`, true),
        err(sum(rows), 'Added every receipt.', 'Capital receipts are not income; only revenue receipts are counted.'),
        err(sum(capRows), 'Totalled the capital receipts instead.', 'The question asks for revenue receipts, the ones earned in the normal course of business.'),
        err(answer - trapRev.amount, `Left out a revenue receipt (${lower(trapRev.it.text)}).`, `That item is a revenue receipt: ${lower(trapRev.it.reason)}`),
      ],
    });
  }),
  verify(q) {
    let total = 0;
    for (const [text, cell] of q.prompt.tables?.[0]?.rows ?? []) {
      const c = classify(text ?? '');
      if (c === 'revrec') total += readAmount(cell);
      else if (c !== 'caprec') return false;
    }
    return near(q.answer, total);
  },
};

export const classifyTemplates: Template[] = [
  mcqWhichCapexTemplate,
  mcqWhichRevexTemplate,
  mcqWhichReceiptTemplate,
  tfExpenditureTemplate,
  tfReceiptsTemplate,
  numCapexChargedTemplate,
  mcqNetProfitEffectTemplate,
  numRepairImprovementTemplate,
  numRevenueReceiptsTemplate,
] as Template[];
