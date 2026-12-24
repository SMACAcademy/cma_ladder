/**
 * A60 AS 10, property, plant and equipment: the topic pack. What the standard covers, what goes into cost,
 * deferred payment and exchange, parts and depreciation, revaluation through reserve and profit, the cost of
 * dismantling, disposal, and how Ind AS 16 differs.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A60';

const concepts: Concept[] = [
  { id: 'c1', title: 'What AS 10 covers', oneLiner: 'Tangible things kept for use for more than twelve months, once benefits are probable and cost is reliable.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'What goes into cost', oneLiner: 'The price after discounts, with whatever is directly needed to make the asset ready for use.', links: ['c1', 'c3', 'c6'] },
  { id: 'c3', title: 'Deferred payment and exchange', oneLiner: 'Cost is the cash price. In an exchange it is fair value given up, if the exchange has commercial substance.', links: ['c2'] },
  { id: 'c4', title: 'Parts and depreciation', oneLiner: 'Each significant part has its own life. A replaced part goes out as the new one comes in.', links: ['c1', 'c5'] },
  { id: 'c5', title: 'Revaluation up and down', oneLiner: 'A rise goes to surplus and a fall to profit and loss, but each first undoes the opposite change of that asset.', links: ['c4', 'c7'] },
  { id: 'c6', title: 'Dismantling and restoring the site', oneLiner: 'The present value of the duty is part of cost. The discount unwinds through profit and loss.', links: ['c2', 'c4'] },
  { id: 'c7', title: 'Leaving the books, and Ind AS 16', oneLiner: 'Lower of two amounts when held for disposal. A gain on sale is not revenue.', links: ['c5'] },
];

// ---------------------------------------------------------------- the worked example

/** Mohana Ltd's kiln, ready for use on 1 April 2026. */
export const KILN = { list: 40_00_000, discount: 5, gst: 6_84_000, fitting: 1_60_000, trial: 60_000, samples: 20_000, training: 50_000, clearing: 4_00_000, factor: 0.386, rate: 10, life: 10, lining: 10_00_000, liningLife: 4 } as const;
const price = (KILN.list * (100 - KILN.discount)) / 100;
export const provision = Math.round(KILN.clearing * KILN.factor);
export const kilnCost = price + KILN.fitting + KILN.trial - KILN.samples + provision;
export const kilnDepreciation = KILN.lining / KILN.liningLife + (kilnCost - KILN.lining) / KILN.life;
export const unwinding = (provision * KILN.rate) / 100;

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Mohana Ltd paid ₹ 50,000 to train the workers who run the kiln. Without training they could not use it. Why is this sum not in the cost of the kiln?',
    hints: ['Did the money do something to the kiln?'],
    working: 'Training changes the workers, who may leave. The kiln itself was capable of working without it.',
    explanation: 'The sum was spent on people, not on bringing the kiln to its place and condition. AS 10 names staff training among the costs to be left out.',
    choices: [
      ['Because it was paid after the kiln was installed', 'Looked at the date of payment.', 'It would be left out even if the training came first.', 'key'],
      'Because it does not bring the kiln to working condition',
      ['Because it is too small beside the price of the kiln', 'Looked at size.', 'Small costs are included too, if they are directly attributable.'],
      ['Because training is recovered from the workers later', 'Invented a recovery.', 'Nothing is recovered. It is simply an expense.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A company carries its land at revalued amounts. The land cost ₹ 50,00,000 and was written down to ₹ 44,00,000 in 2024. In 2027 its fair value is ₹ 53,00,000. How is the rise of ₹ 9,00,000 recorded?',
    hints: ['Where did the fall of 2024 go? Undo that first.'],
    working: 'The fall of ₹ 6,00,000 was charged to profit and loss. The rise first reverses it there. The other ₹ 3,00,000 is a rise above cost.',
    explanation: '₹ 6,00,000 is credited to profit and loss, and ₹ 3,00,000 to revaluation surplus.',
    choices: [
      ['₹ 9,00,000 to revaluation surplus', 'Took every rise to surplus.', 'A rise that reverses an earlier charge goes back to profit and loss.', 'key'],
      ['₹ 9,00,000 to profit and loss', 'Took the whole rise as income.', 'Only the part that undoes the earlier charge is income.'],
      ['₹ 3,00,000 to profit and loss and ₹ 6,00,000 to surplus', 'Exchanged the two parts.', 'The part equal to the earlier fall goes to profit and loss.'],
      '₹ 6,00,000 to profit and loss and ₹ 3,00,000 to surplus',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Things a company keeps and uses**',
      'AS 10 deals with **property, plant and equipment**: tangible items held for use in production, for letting out or for administration, and expected to be used for more than twelve months. Goods for sale are stock. Investments, minerals and growing crops are left out. A **bearer plant**, such as a tea bush or a rubber tree, is in, because it yields produce year after year. The leaves on it are not. Livestock kept for use, such as dairy cows, is in as well, until India has an accounting standard on agriculture.',
      '',
      'An item enters the books when two tests are met: benefits from it are **probable**, and its cost can be measured **reliably**. The same tests decide about later spending:',
      '- Oiling, cleaning and small repairs are **expenses**.',
      '- A new part, or a regular major inspection, is **capitalised**, and what is left of the old one is taken out.',
      '- A major spare that will be used for years is an asset of this kind. Small spares are stock.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a kiln, from list price to first-year charge',
    md: [
      `Mohana Ltd installs a kiln, ready on 1 April 2026. Local law requires the site to be cleared after 10 years, at a cost then of ${r(KILN.clearing)}. At 10%, ₹ 1 due after 10 years is worth ₹ 0.386 now, so the duty is worth ${r(provision)} today.`,
      '',
      `The lining makes up ${r(KILN.lining)} of the cost and lasts 4 years. The rest lasts 10 years. Depreciation is ${r(KILN.lining)} ÷ 4 + ${r(kilnCost - KILN.lining)} ÷ 10 = **${r(kilnDepreciation)}**.`,
      '',
      `The provision also grows by 10% in the first year. This **unwinding** of ${r(unwinding)} is an expense, and is not added to the kiln.`,
    ].join('\n'),
    table: {
      caption: 'Cost of the kiln',
      head: ['Item', 'In cost (₹)', 'Left out (₹)', 'Reason'],
      rows: [
        ['List price less 5% trade discount', n(price), '—', 'Price is taken after discount'],
        ['GST, credit available', '—', n(KILN.gst), 'It will be recovered'],
        ['Carriage and installation', n(KILN.fitting), '—', 'Brings the kiln into place'],
        ['Trial runs, less samples sold', n(KILN.trial - KILN.samples), '—', 'Tests whether it works'],
        ['Training of workers', '—', n(KILN.training), 'Not a cost of the kiln'],
        ['Clearing the site, at present value', n(provision), '—', 'The duty exists from the first day'],
        ['Cost', n(kilnCost), '—', '—'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Five cases that need care',
    steps: [
      { title: 'Payment is put off', md: 'Cost is the **cash price**. If ₹ 13,20,000 is payable after two years for a machine that sells for ₹ 11,00,000 cash, the ₹ 2,20,000 is interest over two years. It can go into cost only if AS 16 allows it.' },
      { title: 'One asset is exchanged for another', md: 'Do future cash flows change significantly? Then the exchange has **commercial substance**, and the cost is the **fair value** of what was given, plus any cash paid. The gain or loss on the old asset goes to profit and loss. If the exchange lacks substance, or neither fair value is reliable, carry the **book amount** across and show no gain.' },
      { title: 'A part is replaced', md: 'A lift costing ₹ 20,00,000 with a life of 10 years gets a new motor after 6 years for ₹ 5,00,000. The old motor had cost about ₹ 3,00,000. Take out 4/10 of ₹ 3,00,000 = ₹ 1,20,000, and put in ₹ 5,00,000. The lift goes from ₹ 8,00,000 to ₹ 11,80,000.' },
      { title: 'The estimate for clearing the site changes', md: 'Under the cost model, add the rise in the provision to the asset, or take the fall off it, and spread the new amount over the years left. A fall cannot take the asset below nil. Under the revaluation model, a rise in the provision first uses up the surplus of that asset, and the rest is an expense.' },
      { title: 'The asset is retired or sold', md: 'Held for disposal: show the **lower** of carrying amount and net realisable value. Sold: net proceeds less carrying amount go to profit and loss, but a gain is **not revenue**. A company that lets assets out and then sells them as a routine moves them to stock first, and that sale is revenue.' },
    ],
  },
  {
    type: 'text',
    md: [
      '**Revaluation: follow one asset at a time**',
      'A company may carry a **whole class** of assets at fair value in place of cost. It may not pick single assets. Measure the change against the **carrying amount**, not against original cost.',
      '- **Rise:** credit revaluation surplus. But if the same asset had fallen earlier through profit and loss, credit profit and loss first, up to that fall.',
      '- **Fall:** charge profit and loss. But if the same asset has a surplus, use up that surplus first.',
      '',
      'Depreciation then runs on the new amount. The **extra** depreciation may be moved each year from surplus to revenue reserves. When the asset is sold, whatever is left of its surplus may be moved too. Neither transfer passes through profit and loss.',
      '',
      '**Depreciation: when does it start and stop?** It starts when the asset is **available** for use, even if it waits. It goes on while the asset is idle. It stops when the asset is held for disposal or leaves the books, whichever is earlier. Life, residual value and method are reviewed each year. A change in any of them is a change in an **estimate** and works forward only.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'AS 10 and Ind AS 16',
      head: ['Point', 'AS 10', 'Ind AS 16'],
      rows: [
        ['Rise on revaluation', 'Direct to revaluation surplus', 'Through other comprehensive income to surplus'],
        ['Assets held for disposal', 'In AS 10: lower of carrying amount and net realisable value', 'In Ind AS 105, for assets held for sale'],
        ['Livestock kept for use', 'In AS 10, until there is a standard on agriculture', 'In Ind AS 41'],
        ['Significant parts', 'Depreciated separately', 'The same'],
        ['Exchange with commercial substance', 'Fair value, if reliable', 'The same'],
        ['Dismantling cost', 'Present value in cost; unwinding to profit and loss', 'The same'],
        ['Method of depreciation changed', 'Change in an estimate', 'The same'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why does a rise go to a reserve and a fall to profit?**',
      'Because of **prudence**. A rise in the value of land is only an opinion until the land is sold, so it is kept out of profit. A fall may mean that money already spent will never come back, so it is shown at once.',
      '**Then why does a rise sometimes go to profit?** If a fall was charged last time, and the value has now come back, the earlier charge has proved needless. Undoing it in the same place puts the record straight. Over both years profit is then neither better nor worse, and only the rise above the old amount stands in the reserve.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Property, plant and equipment', 'Tangible items held for production, supply, rental or administration, and expected to be used for more than twelve months.', 'A van used to deliver goods.', 'Including cars that a dealer holds for sale.'),
  card('c1', 'Two tests for recognising an item of plant', 'Future benefits are probable, and the cost can be measured reliably.', 'A pollution control unit passes: the works cannot run without it.', 'Waiting until the item has been paid for.'),
  card('c1', 'Bearer plant', 'A living plant that bears produce for more than twelve months and is hardly ever sold as produce. It is within AS 10.', 'Tea bushes, but not the leaves.', 'Including trees grown for timber.'),
  card('c2', 'Cost of a machine or building under AS 10', 'Price after trade discount, with duties that cannot be recovered + directly attributable costs + present value of dismantling.', '₹ 38,00,000 + ₹ 2,00,000 + ₹ 1,54,400.', 'Adding GST for which credit is available.'),
  card('c2', 'Costs left out of an asset', 'Opening functions, launch of a product, staff training, general administration, early operating losses, moving the works.', 'Training of ₹ 50,000 is an expense.', 'Adding all that was spent before production began.'),
  card('c2', 'Trial runs of a new machine', 'Added to cost after deducting the net sale of samples made.', '₹ 60,000 − ₹ 20,000 = ₹ 40,000.', 'Showing the samples as sales.'),
  card('c2', 'Self-made asset: what stays out?', 'Internal profit and abnormal waste of material, labour or other resources.', 'Waste of ₹ 25,000 above the normal is an expense.', 'Charging the profit usually added on outside jobs.'),
  card('c3', 'Machine bought on long credit', 'Record the cash price. The excess is interest over the period of credit.', 'Cash price ₹ 11,00,000, payable ₹ 13,20,000: interest ₹ 2,20,000.', 'Recording all the payments as cost.'),
  card('c3', 'Asset taken in exchange', 'Fair value given up + cash paid. Carrying amount given up if the exchange lacks commercial substance or no fair value is reliable.', 'Fair value ₹ 8,00,000 + cash ₹ 1,50,000 = ₹ 9,50,000.', 'Always carrying the book amount across.'),
  card('c4', 'Depreciation by parts', 'A part that is significant in cost is depreciated over its own life, and the remainder over its life.', '₹ 10,00,000 ÷ 4 + ₹ 31,54,400 ÷ 10.', 'Using one life for the whole.'),
  card('c4', 'Replacing a part', 'Add the new part. Take out the carrying amount of the old one, estimated if it was never recorded apart.', '₹ 8,00,000 − ₹ 1,20,000 + ₹ 5,00,000.', 'Taking out the original cost of the old part.'),
  card('c4', 'When depreciation starts and stops', 'It starts when the asset is available for use. It stops when held for disposal or derecognised, whichever is earlier.', 'A machine that lies idle is still depreciated.', 'Starting from the first day of actual use.'),
  card('c5', 'Rise on revaluation under AS 10', 'To revaluation surplus, except the part that reverses an earlier fall of the same asset charged to profit and loss.', 'Fall ₹ 6,00,000, later rise ₹ 9,00,000: ₹ 6,00,000 to profit, ₹ 3,00,000 to surplus.', 'Taking the whole rise to surplus.'),
  card('c5', 'Fall on revaluation under AS 10', 'To profit and loss, except the part covered by the surplus of the same asset.', 'Surplus ₹ 4,00,000, fall ₹ 7,00,000: ₹ 3,00,000 to profit and loss.', 'Using the surplus of another asset.'),
  card('c5', 'Yearly transfer from revaluation surplus', 'Depreciation on the revalued amount less depreciation on original cost. Direct to revenue reserves.', '₹ 90,000 − ₹ 60,000 = ₹ 30,000 a year.', 'Crediting it to profit and loss.'),
  card('c6', 'Provision for dismantling', 'Taken into cost at present value when the duty arises. The yearly unwinding of the discount is an expense.', '₹ 1,54,400 at 10%: unwinding of ₹ 15,440 in the first year.', 'Adding the unwinding to the asset.'),
  card('c6', 'Change in the dismantling estimate, cost model', 'Added to or taken off the asset, never below nil. The new amount is spread over the years left.', 'Rise of ₹ 40,000 with 8 years left: ₹ 5,000 more a year.', 'Charging the whole change to this year.'),
  card('c7', 'Asset held for disposal under AS 10', 'Lower of carrying amount and net realisable value. A write-down goes to profit and loss.', '₹ 3,40,000 against ₹ 2,90,000: write down ₹ 50,000.', 'Going on with depreciation.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'While a site waits for its factory to be built, the company lets it out as a car park and earns ₹ 80,000. How is this income treated?',
    hints: ['Was the car park needed to get the factory built?'],
    working: 'Running a car park is incidental. The building would have gone up just the same without it.',
    explanation: 'The income and its expenses go to the statement of profit and loss. They do not touch the cost of the factory.',
    choices: [
      ['It is deducted from the cost of the factory', 'Treated it like samples from a trial run.', 'Trial runs are needed to make an asset ready. A car park is not.', 'key'],
      ['It is deducted from the cost of the land', 'Set the income against the asset that earned it.', 'Rent earned by an asset is income and does not reduce its cost.'],
      'It is taken to the statement of profit and loss as income',
      ['It is carried forward until the factory opens', 'Put off the income.', 'It has been earned in this period and belongs to it.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A ship must be taken into dock for a full inspection every five years. The last inspection cost ₹ 50,00,000 three years ago. After an accident a new inspection is made now for ₹ 65,00,000, good for five years. What happens in the books?',
    conventions: ['Straight-line method. Both inspections meet the tests for recognition.'],
    hints: ['What is left of the last inspection? Is it of any more use?'],
    working: 'Of the last inspection, ₹ 50,00,000 × 2/5 = ₹ 20,00,000 is still carried. It serves no further purpose. The new one is capitalised.',
    explanation: '₹ 65,00,000 is added to the ship and spread over five years, and the remaining ₹ 20,00,000 of the last inspection is charged to profit and loss.',
    choices: [
      'Capitalise ₹ 65,00,000 and write off ₹ 20,00,000',
      ['Capitalise ₹ 65,00,000 and keep the ₹ 20,00,000', 'Left the last inspection in the books.', 'Its remaining amount is derecognised when the new one is made.', 'key'],
      ['Charge ₹ 65,00,000 and keep the ₹ 20,00,000', 'Treated a major inspection as a repair.', 'It serves five years and is capitalised like a replaced part.'],
      ['Capitalise ₹ 45,00,000, the extra over ₹ 20,00,000', 'Set the old balance against the new cost.', 'The new inspection is recorded at its full cost.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A company owns two plots, both carried at fair value. Plot A has a revaluation surplus of ₹ 10,00,000. Plot B has none, and its value falls by ₹ 4,00,000 this year. The accountant debits ₹ 4,00,000 to revaluation surplus. What should have been done?',
    hints: ['Whose surplus is it?'],
    working: 'A decrease is set against surplus only “in respect of that asset”. Plot B has no surplus of its own.',
    explanation: 'The fall of ₹ 4,00,000 on Plot B is an expense of the year. The surplus of Plot A stays at ₹ 10,00,000.',
    choices: [
      ['Nothing else: the two plots are of one class', 'Took the class as the unit.', 'The class decides what must be revalued. The surplus is kept asset by asset.', 'key'],
      ['The fall should be ignored, as land is not depreciated', 'Mixed up depreciation and revaluation.', 'Land carried at fair value must be brought down when fair value falls.'],
      ['The fall should go to the general reserve of the company', 'Found another reserve.', 'A fall not covered by the asset’s own surplus is an expense.'],
      'The fall should be an expense in the statement of profit and loss',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A plant is at the end of its useful life and fully written off. It is still standing. A new estimate raises the present value of the duty to take it down by ₹ 3,00,000. Where does this go?',
    hints: ['Over which years could it be spread?'],
    working: 'A change in the liability is usually added to the asset and spread over the life that is left. Here nothing is left.',
    explanation: 'It is charged to the statement of profit and loss at once. After the end of useful life all changes in the liability are treated so.',
    choices: [
      ['To the cost of the plant, as with every change in the liability', 'Applied the usual rule where it no longer fits.', 'No years of use remain over which to depreciate it.', 'key'],
      'To the statement of profit and loss at once, as no life is left',
      ['To revaluation surplus, as the plant has no book amount', 'Mixed the cost model with revaluation.', 'There is no surplus on an asset carried at cost.'],
      ['Nowhere, until the plant is actually taken down', 'Waited for the payment.', 'The liability exists now and must be shown at its present value.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'easy',
    text: 'Which of these is treated **differently** under AS 10 and Ind AS 16?',
    hints: ['Companies that follow AS do not present other comprehensive income.'],
    working: 'Both ask for depreciation by parts, for dismantling cost in the cost of the asset and for whole classes to be revalued. A rise on revaluation takes a different road.',
    explanation: 'Under AS 10 a first rise goes direct to revaluation surplus. Under Ind AS 16 it is shown in other comprehensive income and gathered in surplus.',
    choices: [
      ['Depreciation of a part that is significant in cost', 'Relied on the former AS 10.', 'The present AS 10 also asks for depreciation by parts.', 'key'],
      ['The first estimate of the cost of dismantling a plant', 'Took one of them to charge it later.', 'Both take it into cost at present value.'],
      'The road by which a rise on revaluation reaches surplus',
      ['Whether a single asset of a class may be revalued alone', 'Took one of them to allow it.', 'Both require the entire class to be revalued.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from purchase to disposal'),
  cardsLevel(T, 2, 'Cards: AS 10 point by point'),
  questionLevel(T, 3, 'recognition', 'What is it, and is it cost?', 10, 0.8, {
    templateIds: ['A60.what-kind-of-item', 'A60.part-of-cost-or-not', 'A60.match-terms', 'A60.tf-revaluation'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Cost step by step', 8, 0.7, {
    templateIds: ['A60.cost-of-a-bought-machine', 'A60.cost-on-deferred-payment', 'A60.cost-of-an-asset-taken-in-exchange', 'A60.cost-with-dismantling'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Parts, estimates and disposal', 10, 0.7, {
    templateIds: ['A60.depreciation-by-parts', 'A60.true-parts', 'A60.depreciation-after-a-new-estimate', 'A60.gain-or-loss-on-disposal', 'A60.retired-lost-or-sold', 'A60.true-scope'],
    handwrittenIds: hwIds(T, 1, 2),
  }),
  questionLevel(T, 7, 'medium', 'Revaluation', 10, 0.7, {
    templateIds: ['A60.surplus-on-revaluing-a-machine', 'A60.second-revaluation-of-land', 'A60.yearly-transfer-from-surplus', 'A60.statements-revaluation'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Property, plant and equipment', definition: 'Tangible items kept for use for more than twelve months.' },
  { term: 'Bearer plant', definition: 'A living plant that yields produce for more than twelve months and is not itself sold as produce, except as scrap.' },
  { term: 'Directly attributable cost', definition: 'A cost needed to bring an asset to its place and to the condition in which it can work as intended.' },
  { term: 'Cash price equivalent', definition: 'What a buyer paying at once would have paid.' },
  { term: 'Commercial substance', definition: 'A quality of an exchange that changes the risk, timing or amount of cash flows significantly.' },
  { term: 'Carrying amount', definition: 'The amount in the books after depreciation and impairment to date.' },
  { term: 'Residual value', definition: 'What the asset would bring today, less cost of disposal, if it were already as old and worn as expected at the end of its life.' },
  { term: 'Revaluation surplus', definition: 'The part of owners’ interests that holds unrealised rises in the value of assets.' },
  { term: 'Class of assets', definition: 'Assets of similar nature and use, such as land, machinery or ships.' },
  { term: 'Derecognition', definition: 'Taking an item out of the balance sheet, on disposal or when no more benefits are expected.' },
  { term: 'Unwinding of the discount', definition: 'The yearly growth of a provision held at present value, as the day of payment comes nearer.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M9',
    unitTitle: 'Accounting standards',
    title: 'AS 10: property, plant and equipment',
    summary:
      'What AS 10 covers and when an item is recognised, what goes into cost and what stays out, deferred payment and exchange, depreciation by parts, revaluation up and down through reserve and profit, the cost of dismantling and its changes, retirement and disposal, and the comparison with Ind AS 16.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
