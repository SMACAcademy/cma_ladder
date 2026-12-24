/**
 * A33 Depreciation and amortisation: the topic pack. Methods that follow use, part years, disposal, exchange
 * and loss, changes under AS 10, funds for replacement, revaluation, and intangible assets under AS 26.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A33';

const concepts: Concept[] = [
  { id: 'c1', title: 'Charges that follow the use', oneLiner: 'Years’ digits, machine hours, units and tonnes spread the cost where time alone does not fit.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Part years, purchases and sales', oneLiner: 'Follow each machine by itself: held all year, bought in the year, or sold in the year.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Sale, exchange and accident', oneLiner: 'Compare the book value on the day the asset leaves with everything that it brings in.', links: ['c2', 'c6'] },
  { id: 'c4', title: 'A new method or a new life', oneLiner: 'Both are changes of estimate under AS 10. They work from now on and leave the past alone.', links: ['c1', 'c6', 'c7'] },
  { id: 'c5', title: 'Money for the replacement', oneLiner: 'Sinking fund, annuity and insurance policy bring interest into the picture.', links: ['c1', 'c3'] },
  { id: 'c6', title: 'Revaluation', oneLiner: 'Loose tools are valued each year. A company may also carry a class of assets at revalued amounts.', links: ['c3', 'c4'] },
  { id: 'c7', title: 'Intangible assets', oneLiner: 'Under AS 26 only a measurable, controlled asset is recorded, and it is amortised over its useful life.', links: ['c4'] },
];

// ---------------------------------------------------------------- the worked example

/** One machine sold and one replaced, on the written down value, in the year ended 31 March 2026. */
export const EX = { opening: 3_00_000, old: 60_000, rate: 20, soldAfter: 6, price: 48_000, next: 90_000, nextMonths: 6 } as const;
export const oldCharge = (EX.old * EX.rate * EX.soldAfter) / 1200;
export const lossOnSale = EX.old - oldCharge - EX.price;
export const keptCharge = ((EX.opening - EX.old) * EX.rate) / 100;
export const nextCharge = (EX.next * EX.rate * EX.nextMonths) / 1200;
export const closing = EX.opening + EX.next - EX.old - keptCharge - nextCharge;
/** A change of method: straight line for two years, then the written down value. */
export const CH = { cost: 4_00_000, slm: 10, years: 2, wdv: 25 } as const;
export const carrying = CH.cost - (CH.cost * CH.slm * CH.years) / 100;
export const newCharge = (carrying * CH.wdv) / 100;

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A machine with a book value of ₹ 40,000 is given in exchange for a new one with a cash price of ₹ 1,50,000. The dealer asks for ₹ 1,14,000 in cash. At what amount is the new machine recorded, and what is the result on the old one?',
    conventions: ['The allowance for the old machine is its fair value.'],
    hints: ['What did the dealer allow for the old machine?'],
    working: 'Allowance: ₹ 1,50,000 − ₹ 1,14,000 = ₹ 36,000. Book value ₹ 40,000. Loss ₹ 4,000.',
    explanation: 'The new machine costs its full price of ₹ 1,50,000, and the old one brings a loss of ₹ 4,000.',
    choices: [
      ['₹ 1,14,000, with no profit or loss', 'Recorded the cash paid only.', 'The old machine is a part of the payment.', 'key'],
      ['₹ 1,54,000, with no profit or loss', 'Moved the book value into the new machine.', 'The new machine is worth its price, and the loss belongs to the old one.'],
      '₹ 1,50,000, with a loss of ₹ 4,000',
      ['₹ 1,50,000, with a profit of ₹ 4,000', 'Turned the comparison round.', 'The allowance of ₹ 36,000 is less than the book value.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'After four years, a company finds that a machine will last six more years, and not two. Its book value is ₹ 1,20,000, with no residual value. What follows for the accounts?',
    hints: ['Is a new life a mistake in the old accounts?'],
    working: 'New charge: ₹ 1,20,000 ÷ 6 = ₹ 20,000 a year from now on.',
    explanation: 'The charge becomes ₹ 20,000 a year. Earlier years are left as they are.',
    choices: [
      ['Depreciation of ₹ 20,000 a year, and earlier years are corrected', 'Treated a new estimate as an error.', 'The old life was a fair estimate when it was made.', 'key'],
      'Depreciation of ₹ 20,000 a year, and earlier years stay as they are',
      ['Depreciation of ₹ 12,000 a year, and earlier years stay as they are', 'Divided by the whole life of ten years.', 'The book value is spread over the six years that remain.'],
      ['Depreciation of ₹ 60,000 a year, as the old plan cannot be changed', 'Kept the old life.', 'The life is reviewed at least at each financial year end.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What you know, and what is new**',
      'The straight-line method charges an equal part of the cost less residual value. The written down value method takes a fixed rate of what is left. Real cases are less tidy. Machines come and go within a year, estimates change, and some assets wear out with use and not with time.',
      '',
      '**Charges that follow the use**',
      '- **Sum of the years’ digits.** For a life of 4 years add 1 + 2 + 3 + 4 = 10. The charges are 4/10, 3/10, 2/10 and 1/10 of the depreciable amount. The largest comes first.',
      '- **Machine hours or units.** Divide the depreciable amount by the hours or units expected in all. Multiply by those of the year.',
      '- **Which life or rate?** Schedule II to the Companies Act lists useful lives for companies. In an exam question the life or the rate is given, so use that one.',
      '- **Depletion.** For a mine or quarry, divide the cost by the tonnes that **can be taken out**. Multiply by the tonnes taken out.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'A year with purchases and sales',
    steps: [
      { title: 'Split the opening balance', md: 'Take out the machine that is sold in the year. The rest carries a full year.' },
      { title: 'Charge the machine sold', md: 'From 1 April to the day of the sale. On the written down value, start from its value on 1 April and not from its cost.' },
      { title: 'Compare', md: 'Book value on that day against what the firm gets: price, trade-in allowance, insurance claim, scrap. More is a profit, less is a loss.' },
      { title: 'Charge the new machine', md: 'From the day it is ready for use. Transport and installation are part of its cost.' },
      { title: 'With a provision account', md: 'The asset account stays at cost. The machine that leaves takes with it **all** depreciation charged on it, this year’s part included.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: one machine out, one in',
    md: [
      `Machinery has a written down value of ${r(EX.opening)} on 1 April 2025, at ${EX.rate}% a year. Machine A, included at ${r(EX.old)}, is sold on 30 September 2025 for ${r(EX.price)}. A new machine for ${r(EX.next)} is ready on 1 October 2025.`,
      '',
      `Machine A: charge for ${EX.soldAfter} months ${r(oldCharge)}, book value ${r(EX.old - oldCharge)}, so there is a **loss of ${r(lossOnSale)}**. The closing balance is **${r(closing)}**.`,
    ].join('\n'),
    table: {
      caption: 'Year ended 31 March 2026 (₹)',
      head: ['Step', 'Machine A', 'Others', 'New machine'],
      rows: [
        ['Value on 1 April, or cost', n(EX.old), n(EX.opening - EX.old), n(EX.next)],
        ['Depreciation', `(${n(oldCharge)})`, `(${n(keptCharge)})`, `(${n(nextCharge)})`],
        ['Sale price', `(${n(EX.price)})`, '—', '—'],
        ['Loss on sale', `(${n(lossOnSale)})`, '—', '—'],
        ['**Balance on 31 March**', '**Nil**', `**${n(EX.opening - EX.old - keptCharge)}**`, `**${n(EX.next - nextCharge)}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**A new method, life or residual value**',
      'Under AS 10 all three are **estimates**, reviewed at least at each financial year end. A change is applied to the present book value, **from now on**. The effect is disclosed if it is material.',
      '',
      `Take a machine that cost ${r(CH.cost)}, with ${CH.slm}% a year on cost for ${CH.years} years. Its book value is ${r(carrying)}. The company now moves to ${CH.wdv}% on the written down value. The charge of this year is ${r(carrying)} × ${CH.wdv}% = **${r(newCharge)}**.`,
      '',
      'Older books work the past years out again by the new method and pass an entry for the difference. That was the rule when the method counted as an accounting **policy**. It is not the rule now. Ind AS 16 agrees with AS 10 on this point. In an exam answer, name AS 10 and work from now on.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why are the past years left alone?**',
      'Depreciation is a forecast. In the first year nobody knows whether a machine will last eight years or eleven. A company uses the best knowledge it has and writes off the cost on that basis. If better knowledge comes later, the old accounts were still fair when they were signed. So the new knowledge is used where it belongs: in this year and the years to come.',
      '',
      'A wrong addition, or a machine left out by mistake, is different. That is an **error**, and it is corrected.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Four ways that also think of the money or the value',
      head: ['Method', 'What happens each year', 'What to watch'],
      rows: [
        ['Sinking fund', 'An equal charge goes to a fund. The same money, with interest, is invested outside.', 'Nothing is invested in the last year, as the cash is needed.'],
        ['Annuity', 'The asset is debited with interest, and an equal charge is credited.', 'Interest falls, so the net charge rises.'],
        ['Insurance policy', 'A premium is paid at the start of each year for a fixed sum.', 'The gain at the end goes to the Depreciation Fund.'],
        ['Revaluation', 'Opening value plus purchases, less sales and closing value.', 'Used for loose tools, crates and livestock.'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Revalued machines and buildings**',
      'A company under AS 10 may carry a **whole class** of assets at revalued amounts. A first rise goes to a revaluation surplus and not to profit. A first fall is an expense. A fall after a rise is set against the surplus of the same asset first. Depreciation is then based on the revalued amount. The part of the surplus that is used up may be moved to revenue reserves each year, without passing through profit.',
      '',
      '**Intangible assets under AS 26**',
      '- Record patents, licences and software at cost, if they can be identified and controlled. Goodwill and brands built up inside the business are not recorded.',
      '- **Research** is an expense. **Development** becomes an asset only from the day on which all the conditions of the standard are met.',
      '- Amortise over the useful life, which may be shorter than the legal life. AS 26 presumes not more than **ten years**, unless there is clear evidence for more.',
      '- The residual value is normally nil.',
      '- Ind AS 38 differs: it has no ten-year presumption, and an asset with an indefinite life is tested for impairment and not amortised.',
      '',
      'AS 10 and AS 26 bind companies that do not follow Ind AS. A sole trader follows the same ideas.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Sum of the years’ digits', 'Depreciable amount × years left at the start ÷ sum of the digits.', 'Life 4 years, ₹ 60,000: first year 4/10 = ₹ 24,000.', 'Giving the first year the smallest digit.'),
  card('c1', 'Machine-hour or units method', 'Depreciable amount ÷ expected hours × hours of the year.', '₹ 2,00,000 over 20,000 hours: 1,500 hours cost ₹ 15,000.', 'Leaving out the residual value.'),
  card('c1', 'Depletion of a mine', 'Cost ÷ tonnes that can be taken out × tonnes taken out.', '₹ 8,00,000 over 1,00,000 tonnes: ₹ 8 a tonne.', 'Dividing by the whole deposit, including what must stay in the ground.'),
  card('c2', 'Three groups in a year', 'Held all year, sold in the year, bought in the year. Charge each for its own months.', 'Sold on 30 June: 3 months.', 'Charging the closing machines only.'),
  card('c2', 'When does depreciation begin and end? (AS 10)', 'It begins when the asset is available for use. It ends when the asset is held for disposal after leaving active use, or leaves the books, whichever is earlier.', 'A machine idle for a month is still depreciated on a time basis.', 'Waiting for the first sale of its product.'),
  card('c3', 'Profit or loss on disposal', 'What the asset brings in, less its book value on that day.', 'Book value ₹ 54,000, price ₹ 48,000: loss ₹ 6,000.', 'Comparing the price with the cost.'),
  card('c3', 'Old machine given in exchange', 'Allowance = cash price of the new machine − cash paid. Compare it with the book value of the old one.', 'Price ₹ 1,50,000, cash ₹ 1,14,000: allowance ₹ 36,000.', 'Recording the new machine at the cash paid.'),
  card('c3', 'Provision account on a disposal', 'Move all depreciation of the asset to the disposal account, with the part of this year.', 'Provision for Depreciation Dr. To Machinery Disposal.', 'Moving only the charges of earlier years.'),
  card('c3', 'Asset destroyed, with insurance', 'Loss = book value on that day − claim admitted − scrap. A replacement is recorded at its own cost.', 'Book value ₹ 3,00,000, claim ₹ 2,40,000, scrap ₹ 15,000: loss ₹ 45,000.', 'Deducting the claim from the cost of the new asset.'),
  card('c4', 'New method under AS 10', 'A change of estimate. Apply the new method to the present book value, from now on.', 'Book value ₹ 3,20,000 at 25%: ₹ 80,000.', 'Working out the past years again.'),
  card('c4', 'New useful life', '(Book value − residual value now expected) ÷ years that remain.', '(₹ 1,20,000 − 0) ÷ 6 = ₹ 20,000.', 'Dividing by the whole life.'),
  card('c5', 'Sinking fund: amount invested each year', 'The equal charge and the interest received in that year. In the last year nothing is invested.', 'Charge ₹ 40,000, interest ₹ 2,000: invest ₹ 42,000.', 'Investing the charge alone.'),
  card('c5', 'Annuity method: effect on profit', 'Equal depreciation less interest credited. It rises from year to year.', '₹ 26,620 − ₹ 6,620 = ₹ 20,000 in the first year.', 'Taking the net charge as equal.'),
  card('c5', 'Insurance policy method', 'Gain at maturity = sum received − all premiums. It goes to the Depreciation Fund.', '₹ 2,20,000 − 5 × ₹ 40,000 = ₹ 20,000.', 'Paying a premium at the end of the last year.'),
  card('c6', 'Revaluation method for loose tools', 'Opening value + bought + made − sold − closing value.', '₹ 30,000 + ₹ 12,000 − ₹ 25,000 = ₹ 17,000.', 'Leaving out tools made in the workshop.'),
  card('c6', 'Fall after an earlier rise (AS 10)', 'First against the revaluation surplus of the same asset, then to profit.', 'Fall ₹ 70,000, surplus ₹ 50,000: expense ₹ 20,000.', 'Charging the whole fall to profit.'),
  card('c7', 'Life of an intangible asset (AS 26)', 'The time in which it brings benefits, up to its legal life. Presumed not above ten years unless there is clear evidence.', 'Patent right 12 years, product 5 years: 5 years.', 'Using the legal life every time.'),
  card('c7', 'Research and development (AS 26)', 'Research is an expense. Development is an asset from the day all conditions are met. Earlier spending is not brought back.', 'Conditions met in October: costs up to then stay expenses.', 'Capitalising the whole project once it succeeds.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Two firms own equal machines with a life of five years. One uses the straight-line method, the other a sinking fund that earns interest. Neither expects a residual value. Which statement about the sinking fund firm is right?',
    hints: ['Where does a part of the money for the new machine come from?'],
    working: 'The fund must reach the cost. Interest supplies a part, so the yearly charge is less than cost ÷ 5.',
    explanation: 'Its yearly charge to profit is lower, because interest on the investments fills the gap.',
    choices: [
      ['Its yearly charge is higher, because money has to be invested', 'Mixed the charge with the investment.', 'The investment uses cash. The charge is set so that the charges and the interest together reach the cost.', 'key'],
      ['Its yearly charge is equal, because the cost is equal', 'Forgot the interest.', 'A part of the cost is covered by interest.'],
      'Its yearly charge is lower, because interest adds to the fund',
      ['Its yearly charge falls each year, because interest grows', 'Let the charge change.', 'The charge to profit is an equal amount. The interest is credited to the fund.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A machine arrives on 1 June 2025, is installed and tested by 31 July, and is ready from 1 August. The first goods are made on 1 October. For how many months is it depreciated in the year ended 31 March 2026 under AS 10?',
    conventions: ['The straight-line method is used, by months.'],
    hints: ['On which day could the machine have been used?'],
    working: 'Available for use from 1 August 2025. August to March: 8 months.',
    explanation: 'Eight months. Depreciation begins when the machine is available for use.',
    choices: [
      ['6 months, from the first goods made', 'Waited for the actual use.', 'The machine could be used from 1 August, and time wears it out as well.', 'key'],
      ['10 months, from its arrival', 'Counted from the delivery.', 'Before installation and tests it could not be used.'],
      '8 months, from the day it is ready',
      ['12 months, as it was bought in the year', 'Charged a full year.', 'The question asks for months in use.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A company paid ₹ 6,00,000 for a licence that runs for 15 years by contract. Demand for the service is secure for the whole time, and reliable studies show this. Over how many years may it be amortised under AS 26?',
    hints: ['Is ten years a limit, or a presumption?'],
    working: 'The presumption of ten years is set aside by clear evidence. The contract gives 15 years, and the demand lasts as long.',
    explanation: 'Fifteen years. The company also estimates the recoverable amount each year and discloses why it does not follow the presumption.',
    choices: [
      ['Ten years, as this is the longest time allowed', 'Took the presumption for a limit.', 'It can be set aside by clear evidence.', 'key'],
      'Fifteen years, as there is clear evidence for it',
      ['No years, as a licence does not wear out', 'Looked for physical wear.', 'The right ends after 15 years, so its cost has to be written off.'],
      ['Five years, as the future is never certain', 'Chose a short time out of caution.', 'The life is the best estimate of the time of use, and not the shortest one.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A company revalues a building upwards for the first time, from ₹ 40 lakh to ₹ 55 lakh. A director wants to show ₹ 15 lakh as income of the year. What does AS 10 say?',
    hints: ['Has anybody bought the building?'],
    working: 'A first increase is credited to a revaluation surplus among the owners’ funds. Buildings of the same class are revalued too.',
    explanation: 'The increase goes to a revaluation surplus, and the whole class of buildings is revalued.',
    choices: [
      ['It is income, as the building is worth more', 'Took a rise in value for a profit earned.', 'There has been no sale. Income arises only so far as an earlier charge is reversed.', 'key'],
      ['It is income, spread over the life of the building', 'Spread an amount that is no income.', 'The surplus may later move to revenue reserves, but not through profit.'],
      ['It is not recorded, as revaluation is not allowed', 'Took cost for the only model.', 'AS 10 allows a class of assets to be carried at revalued amounts.'],
      'It goes to a revaluation surplus, and the whole class is revalued',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A van with a cost of ₹ 5,00,000 and a provision for depreciation of ₹ 3,50,000 is sold for ₹ 1,80,000. All depreciation has been charged. What appears in the Profit and Loss Account?',
    hints: ['First find the book value.'],
    working: '₹ 5,00,000 − ₹ 3,50,000 = ₹ 1,50,000. Price ₹ 1,80,000. Profit ₹ 30,000.',
    explanation: 'A profit of ₹ 30,000, as the price is above the book value.',
    choices: [
      ['A loss of ₹ 3,20,000', 'Compared the price with the cost.', '₹ 3,50,000 of the cost was charged in earlier years.', 'key'],
      ['A profit of ₹ 1,80,000', 'Took the whole price for profit.', 'The van still had a book value.'],
      ['A loss of ₹ 1,70,000', 'Compared the price with the provision.', 'The provision is the part already charged, not the part that is left.'],
      'A profit of ₹ 30,000',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: assets that come, change and go'),
  cardsLevel(T, 2, 'Cards: methods, disposals and changes'),
  questionLevel(T, 3, 'recognition', 'Which method, which entry?', 10, 0.8, {
    templateIds: ['A33.how-the-charge-is-found', 'A33.which-fund-or-method', 'A33.true-disposal', 'A33.tf-when-depreciation-runs', 'A33.match-disposal-entries'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 4, 'practice', 'First charges', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Month by month', 8, 0.7, {
    templateIds: ['A33.charge-with-purchase-and-sale', 'A33.new-life-and-residual', 'A33.truck-lost-in-an-accident', 'A33.first-charge-on-a-patent'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Disposals and estimates', 10, 0.7, {
    templateIds: ['A33.provision-after-a-sale', 'A33.truck-lost-in-an-accident', 'A33.true-changes', 'A33.charge-with-purchase-and-sale'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 7, 'medium', 'Funds, values and rights', 10, 0.7, {
    templateIds: ['A33.amount-invested-from-the-fund', 'A33.surplus-moved-each-year', 'A33.depletion-of-a-quarry', 'A33.true-intangible-assets'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 3) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Depreciable amount', definition: 'Cost of an asset, or the amount put in its place, less its residual value.' },
  { term: 'Carrying amount', definition: 'The amount at which an asset stands in the books after depreciation and impairment. Also called book value.' },
  { term: 'Residual value', definition: 'The amount an asset is expected to bring in at the end of its useful life, after the costs of disposal.' },
  { term: 'Depletion', definition: 'Writing off the cost of a mine or quarry as its contents are taken out.' },
  { term: 'Amortisation', definition: 'Writing off the cost of an intangible asset over its useful life.' },
  { term: 'Change of estimate', definition: 'A new judgement, such as a new life, based on new information. It affects this year and later years.' },
  { term: 'Sinking fund', definition: 'A fund built by equal yearly charges, whose money is invested outside with the interest.' },
  { term: 'Annuity method', definition: 'A method that adds interest to the asset and then writes off an equal amount each year.' },
  { term: 'Revaluation surplus', definition: 'The part of the owners’ funds that holds increases from revaluing assets.' },
  { term: 'Intangible asset', definition: 'An identifiable asset that is neither money nor a physical thing, such as a patent.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M1',
    unitTitle: 'Accounting fundamentals',
    title: 'Depreciation and amortisation: changes, disposals and part years',
    summary:
      'Years’ digits, machine-hour, units and depletion methods; purchases, sales, exchange and accidents within a year; changes of method and life under AS 10, applied from now on; sinking fund, annuity, insurance policy and revaluation methods; revalued assets; and the amortisation of intangible assets under AS 26.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
