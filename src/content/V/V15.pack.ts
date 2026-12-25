/**
 * V15 Cross-border leases, and sale and lease back: the topic pack. Cash and cost of a sale and lease back, the new owner’s
 * depreciation, leases between two countries, rents in dollars, tax at source, and who bears which risk.
 */
import { annuityFactor, pvFactors } from '@/engine/finance/investment';
import { cashFromSale, each, givenUp, rentFor } from '@/engine/investment/leasing';
import { roundTo, toDecimals } from '@/engine/math/round';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { leaseBackPicture } from './V15.drawing';

const T = 'V15';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Sale and lease back: the idea', oneLiner: 'Sell the asset, keep the use, and pay rents.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Cash on the day of the sale', oneLiner: 'Price, less tax on the gain, less the old loan.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'What the money costs', oneLiner: 'Given up: rents after tax, tax saved by depreciation, and the value at the end.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'The new owner’s side', oneLiner: 'It pays the price, but writes off the seller’s written-down value only.', links: ['c3'] },
  { id: 'c5', title: 'Leases between two countries', oneLiner: 'Aims: a tax gain, cheap money, exports, and a strong right to the asset.', links: ['c6', 'c7'] },
  { id: 'c6', title: 'Rents in foreign money', oneLiner: 'Buy dollars at the ask, and reckon with a dearer dollar.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Tax, law and taking the asset back', oneLiner: 'Tax at source, treaties, courts and states can each change what a lease costs.', links: ['c5', 'c6'] },
];

/** The lesson's press hall. */
export const PRICE = 60_00_000;
export const BOOK = 40_00_000;
const YEARS = 4;
const END = 8_00_000;
const END_OWNER = 20_00_000;
const TAX = 25;
const K = 9;
export const RENT = 17_30_000;
export const F9 = pvFactors(K, YEARS, 4);
export const A9 = annuityFactor(K, YEARS, 4);
const F_END = F9[YEARS - 1] as number;
export const CASH = cashFromSale({ price: PRICE, book: BOOK, taxPct: TAX });
export const [RENTS, SHIELD, LAST] = [RENT * 0.75 * A9, (BOOK / YEARS) * 0.25 * A9, END * 0.75 * F_END].map(Math.round) as [number, number, number];
export const GAIN = CASH - RENTS - SHIELD - LAST;
export const CHECKED = givenUp({ rents: each(RENT, YEARS), depreciation: each(BOOK / YEARS, YEARS), taxPct: TAX, factors: F9, end: END });
export const HIGH = Math.round(rentFor(CASH - SHIELD - LAST, A9, TAX));
const [A8, F8] = [annuityFactor(8, YEARS, 4), pvFactors(8, YEARS, 4)[YEARS - 1] as number];
export const [SHIELD_O, LAST_O] = [Math.round((BOOK / YEARS) * 0.3 * A8), Math.round(END_OWNER * 0.7 * F8)];
export const LOW = Math.round(rentFor(PRICE - SHIELD_O - LAST_O, A8, 30));
/** The steps' dollar rent. */
export const ASKS = [1, 2, 3].map((y) => roundTo(92.5 * 1.03 ** y, 2));
const num = (x: number) => x.toLocaleString('en-IN');
const r = (x: number) => `₹ ${num(x)}`;
const lakh = (x: number) => `₹ ${toDecimals(x / 1_00_000, 1)} lakh`;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: `Take the press hall once more. Suppose its written-down value were ${r(PRICE)}, just like the price, with depreciation of ₹ 15,00,000 a year. Rent, tax rate and factors stay the same. How does the gain of Malhar Press change?`,
    hints: ['Two things change: the tax today, and the depreciation that is given up.'],
    working: 'Tax on the sale saved: 5,00,000. More tax saving lost: 5,00,000 × 25% × 3.2397 = 4,04,963. Difference: 95,037.',
    explanation: 'It rises by ₹ 95,037. The tax on the gain falls away, but the firm also gives up more depreciation. In rupees both are ₹ 5,00,000. One comes today and the other over four years, so a difference remains.',
    choices: [
      ['It rises by ₹ 5,00,000', 'Looked at the tax of the sale only.', 'With a higher written-down value, more depreciation is given up as well.', 'key'],
      ['It falls by ₹ 4,04,963', 'Looked at the depreciation only.', 'There is no gain to be taxed any more, which saves ₹ 5,00,000 today.'],
      ['It stays the same', 'Set both off without interest.', 'The sums are equal in rupees, but one of them comes much later.'],
      'It rises by ₹ 95,037',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A lessor abroad must receive US $ 36,000 after tax. The lessee in India has to hold back 10% of the full rent as tax. The bank quotes ₹ per US $: bid 92.30, ask 92.50. What does one rent cost the lessee, tax included?',
    hints: ['US $ 36,000 is 90% of something.'],
    working: '36,000 ÷ 0.90 = 40,000. 40,000 × 92.50 = 37,00,000.',
    explanation: '₹ 37,00,000. The full rent is US $ 40,000. Of this, US $ 4,000 go to the tax office and US $ 36,000 to the lessor.',
    choices: [
      ['₹ 36,63,000', 'Added 10% to the net rent.', 'The tax is 10% of the full rent. 10% of US $ 39,600 is more than what was added.', 'key'],
      '₹ 37,00,000',
      ['₹ 33,30,000', 'Left out the tax.', 'The lessor has to get its sum after tax, so the tax comes on top.'],
      ['₹ 36,92,000', 'Took the bid.', 'The lessee buys dollars, and the bank sells them at the ask.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Sell it, and stay**',
      'A firm owns a building, a machine or a fleet, and needs cash. In a **sale and lease back** it sells the asset to an investor and leases it back at once. The title changes hands. The asset stays where it is.',
      '',
      '- **What it brings:** cash for a better use, also from old assets, and often when banks lend no more.',
      '- **What it costs:** rents for years, tax on a gain, no more depreciation, no part in a rise in value, and the risk of losing the asset if the rents are not paid.',
      '',
      'It is a way of raising money. So compare it with a loan on the same asset. How the sale is shown in the books belongs to Paper 18. A gain in the books does not make a dear rent cheap.',
    ].join('\n'),
  },
  { type: 'diagram', svg: leaseBackPicture(lakh(PRICE), `${lakh(RENT)} a year`), alt: `Two boxes. Today the title goes from the seller to the buyer, and the price of ${lakh(PRICE)} goes from the buyer to the seller. Then, for years, rents of ${lakh(RENT)} a year go from the seller, now the lessee, to the buyer, now the lessor, and the right of use goes the other way. The asset itself does not move.` },
  {
    type: 'example',
    title: 'Worked example: a press hall sold and leased back',
    md: [
      `**Malhar Press** can sell its press hall for ${r(PRICE)} and lease it back for four years at ${r(RENT)}, paid at the end of each year. The written-down value for tax is ${r(BOOK)}, with depreciation of ₹ 10,00,000 a year. If kept, the hall could be sold for ${r(END)} after four years. Tax is ${TAX}%, and a loan costs 12%, or ${K}% after tax.`,
      '',
      `**Cash today:** ${num(PRICE)} − 25% of the gain of 20,00,000 = **${r(CASH)}**.`,
      '**Given up, in money of today:**',
      `- Rents after tax: 12,97,500 × ${toDecimals(A9, 4)} = ${r(RENTS)}`,
      `- Tax saved by depreciation: 2,50,000 × ${toDecimals(A9, 4)} = ${r(SHIELD)}`,
      `- Later sale after tax: 6,00,000 × ${toDecimals(F_END, 4)} = ${r(LAST)}`,
      '',
      `**Gain:** ${num(CASH)} − ${num(RENTS + SHIELD + LAST)} = **${r(GAIN)}**. The deal is a little better than a loan at 12%. The highest rent is ${r(HIGH)}.`,
      '',
      `**The buyer** pays 30% tax and wants 8% after tax. It may write off only the ${r(BOOK)} at which Malhar had the hall. As it deals in such halls, it expects ${r(END_OWNER)} at the end. Its lowest rent is (60,00,000 − ${num(SHIELD_O)} − ${num(LAST_O)}) ÷ ${toDecimals(A8, 4)} ÷ 0.70 = ${r(LOW)}. So there is just enough room for both. If it expected only ${r(END)} as well, there would be none: the tax on the gain is lost to both sides.`,
    ].join('\n'),
    table: {
      head: ['Factors', 'Year 1', 'Year 2', 'Year 3', 'Year 4', 'Sum'],
      rows: [K, 8].map((x) => [`${x}%`, ...pvFactors(x, YEARS, 4).map((f) => toDecimals(f, 4)), toDecimals(annuityFactor(x, YEARS, 4), 4)]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Tax law on lease backs**',
      'In the examples, tax on the gain falls due at once. In India, most business assets sit in a block with others, and the price is taken off the block. Then the tax comes later, through lower depreciation.',
      '',
      'If a seller who has claimed depreciation gets the asset back on lease, the new owner’s cost for tax is the **seller’s written-down value**, and not the price (Income-tax Act, 2025, section 39, in force since 1 April 2026; the older Act had the same rule). So nobody can write an asset off twice by selling it at a high price.',
      '',
      '**Leases across borders**',
      'In a **cross-border lease**, lessor and lessee are in different countries. It serves several aims:',
      '- **Cheaper money.** A lessor in a country with high tax and quick write-offs passes on a part of its tax saving. In a **double dip**, two countries each see another owner, and both allow the write-off. Many countries have closed this gap.',
      '- **Security.** The lessor stays the owner. In some countries an owner gets an asset back more easily than a lender does. For aircraft, a treaty helps. India gave it the force of law in 2025, by the Protection of Interests in Aircraft Objects Act.',
      '- **Exports and large projects.** A maker reaches users abroad. Railways, power plants and telephone networks find finance that they lack at home.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'What a rent in dollars really costs',
    steps: [
      { title: 'Which side of the quote?', md: 'The bank buys low and sells high. Say ₹ per US $ stands at bid 92.30, ask 92.50. A lessee has to buy dollars, so it pays the **ask**. A lessor in India who gets dollars sells them at the bid.' },
      { title: 'Which rate on the day of payment?', md: `Let the dollar rise by 3% a year: ${ASKS.map((x) => toDecimals(x, 2)).join(', ')} at the end of years 1, 2 and 3. The rent stays the same in dollars and grows in rupees.` },
      { title: 'Add the tax held back at source', md: 'If the lessor must get its rent after tax, divide by one less the tax rate: US $ 36,000 ÷ 0.90 = US $ 40,000.' },
      { title: 'Compare in one currency', md: 'Turn all rents into rupees and discount them at the rupee rate. Or compare the rates: 6% in dollars and a rise of 3% make 1.06 × 1.03 = 1.0918, or 9.18% in rupees.' },
      { title: 'Look at the risk', md: 'Who has income in dollars? Then income and rents move together. If not, a forward contract with the bank or a rent in rupees takes the risk away, at a price.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why would anyone sell what they need every day?**',
      'Because owning ties up money. A firm that earns 20% on its own work but only 9% on its building may do better to sell the building and put the cash to work.',
      '',
      'But a weak firm often sells because it must. Then the buyer knows this, the price is low and the rent high. The cash is soon used up, and the rents remain. So ask two questions: What does this money cost? And what will the firm do with it?',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Sale and lease back', 'The owner sells an asset and leases it back at once.', 'Malhar Press and its hall.', 'Thinking that the asset has to leave the firm.'),
  card('c1', 'Good reason for a lease back', 'The cash earns more than it costs, or banks lend no more.', 'Cost 14%, orders that earn 25%.', 'Selling to show a gain in the books.'),
  card('c1', 'What the seller loses', 'Depreciation, the value at the end, and freedom from fixed rents.', 'A rise in value goes to the new owner.', 'Counting the rents only.'),
  card('c2', 'Cash left by a sale', 'Price − tax on the gain − loan on the asset.', '60 lakh − 5 lakh = 55 lakh.', 'Taxing the whole price.'),
  card('c2', 'Gain for tax', 'Price − written-down value for tax.', '60 lakh − 40 lakh = 20 lakh.', 'Taking the loan off the gain.'),
  card('c2', 'Price for a wanted sum of cash', '(Cash + loan − tax rate × written-down value) ÷ (1 − tax rate).', '(26 − 8) ÷ 0.60 = 30 lakh.', 'Adding the tax only once.'),
  card('c3', 'Gain of a lease back', 'Cash after tax − (rents after tax + lost tax savings + lost sale), in money of today.', `55,00,000 − ${num(RENTS + SHIELD + LAST)} = ${num(GAIN)}.`, 'Leaving out the lost depreciation.'),
  card('c3', 'Rate for the comparison', 'What a loan on the same asset costs after tax.', '12% × 0.75 = 9%.', 'The rate that the cash will earn elsewhere.'),
  card('c3', 'Rent quoted per ₹ 1,000', 'Price ÷ 1,000 × quote × number of rents in a year.', '₹ 28 a month on ₹ 50 lakh: ₹ 16,80,000 a year.', 'Overlooking how often it falls due.'),
  card('c4', 'New owner’s cost for tax', 'The written-down value of the seller who claimed depreciation and leases back.', '40 lakh, though it paid 60 lakh.', 'Writing off the price.'),
  card('c4', 'Lowest rent of the new owner', '(Price − tax saved on the seller’s written-down value − sale after tax) ÷ annuity factor ÷ (1 − tax rate).', `${num(LOW)} in the lesson.`, 'Letting the rents cover only the written-down value.'),
  card('c5', 'Cross-border lease', 'Lessor and lessee are in different countries.', 'An airline here, a lessor in Ireland.', 'Thinking of any lease in a foreign currency.'),
  card('c5', 'Double dip', 'Two countries each treat another party as the owner, and both allow the write-off.', 'One looks at the title, the other at the risks.', 'Taking it for safe: laws change.'),
  card('c5', 'Best country for a lessor’s tax saving', 'High tax rate and quick write-off.', '30% over three years beats 35% over seven, at 10%.', 'Looking at the tax rate alone.'),
  card('c6', 'Bid and ask', 'The bank buys at the bid and sells at the ask.', 'Bid 92.30, ask 92.50.', 'Paying a dollar rent at the bid.'),
  card('c6', 'Dollar rate counted in rupees', '(1 + dollar rate) × (1 + rise of the dollar) − 1.', '1.06 × 1.03 − 1 = 9.18%.', 'Comparing 6% with a rupee rate.'),
  card('c6', 'Rise that evens out', '(1 + rupee rate) ÷ (1 + dollar rate) − 1.', '1.11 ÷ 1.06 − 1 = 4.72%.', 'Taking the plain difference.'),
  card('c6', 'Natural cover', 'Income and rents in the same currency.', 'A shipping line paid in dollars leases for dollars.', 'Choosing the home currency by habit.'),
  card('c7', 'Gross-up', 'Net rent ÷ (1 − tax held back).', '36,000 ÷ 0.90 = 40,000.', 'Adding 10% to 36,000.'),
  card('c7', 'Repossession abroad', 'The lessor must know how fast it gets the asset back, and by which law.', 'Aircraft: Act of 2025 in India.', 'Trusting the title alone.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A firm sells a grader for ₹ 30,00,000 and leases it back. The written-down value for tax is ₹ 36,00,000. A loan of ₹ 12,00,000 on it has to be paid back. The tax rate is 25%, and a loss on the sale saves tax on the same day. How much cash is left?',
    hints: ['Is there a gain or a loss?'],
    working: 'Loss 6,00,000, tax saved 1,50,000. 30,00,000 + 1,50,000 − 12,00,000 = 19,50,000.',
    explanation: '₹ 19,50,000. The sale below the written-down value makes a loss, and this brings tax back instead of costing it.',
    choices: [
      ['₹ 16,50,000', 'Took the tax off.', 'A loss saves tax, so ₹ 1,50,000 are added.', 'key'],
      ['₹ 18,00,000', 'Left out the tax.', 'The loss of ₹ 6,00,000 saves 25% of it.'],
      '₹ 19,50,000',
      ['₹ 10,50,000', 'Taxed the whole price.', 'Only a gain is taxed, and there is none.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A lease back runs for 48 months. The rent is ₹ 28 per ₹ 1,000 of the price, paid at the end of each month. Nothing is left at the end. The annuity factors for 48 months are 37.9740 at 1% a month, 35.9315 at 1.25% and 34.0426 at 1.5%. What does this money cost a month, before tax?',
    hints: ['1,000 ÷ 28 gives a factor.'],
    working: '1,000 ÷ 28 = 35.714. This lies between 35.9315 and 34.0426, close to the first.',
    explanation: 'A little above 1.25% a month. The factor falls as the rate rises. 35.714 is a little below 35.9315, so the rate is a little above 1.25%.',
    choices: [
      ['A little below 1.25%', 'Went the wrong way.', 'A smaller factor belongs to a higher rate.', 'key'],
      ['2.8%', 'Took the rent for the interest.', 'Each rent also pays back a part of the price.'],
      ['About 0.72%', 'Spread the extra rents over the months and the full price.', 'The debt falls with every rent, so the true rate is much higher.'],
      'A little above 1.25%',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A tour operator in India pays a rent of US $ 50,000 a month for a ship and gets US $ 30,000 a month from guests abroad. All other income is in rupees. The dollar rises from ₹ 90 to ₹ 94. Leave the spread of the bank out. How much worse off is the operator each month?',
    hints: ['Which part of the rent is not covered by dollars?'],
    working: 'Not covered: 50,000 − 30,000 = 20,000. 20,000 × 4 = 80,000.',
    explanation: '₹ 80,000. The dollars from guests pay for US $ 30,000 of the rent, whatever the rate is. Only the rest has to be bought with rupees.',
    choices: [
      ['₹ 2,00,000', 'Left out the income in dollars.', 'It pays for more than half of the rent.', 'key'],
      '₹ 80,000',
      ['₹ 1,20,000', 'Took the part that is covered.', 'US $ 30,000 come in and go out in the same currency.'],
      ['₹ 3,20,000', 'Added income and rent.', 'They work against each other when the dollar rises.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'The seller in a lease back asks for ₹ 10,00,000 more than agreed and offers a higher rent in return. The new owner may still write off only the seller’s written-down value. It pays tax at 30% and wants 10% after tax. The lease runs for four years, with an annuity factor of 3.1699. By how much must the yearly rent rise at least?',
    hints: ['Does the higher price bring any tax saving?'],
    working: '10,00,000 ÷ 3.1699 ÷ 0.70 = 4,50,667.',
    explanation: '₹ 4,50,667. The extra price brings no depreciation, but the extra rents are taxed in full. So this extra money is dear for the seller.',
    choices: [
      ['₹ 3,43,524', 'Let the new owner write off the extra price.', 'For tax, its cost is the seller’s written-down value, whatever it pays.', 'key'],
      '₹ 4,50,667',
      ['₹ 3,15,467', 'Stopped at the rent after tax.', 'The new owner pays 30% tax on the rents.'],
      ['₹ 2,50,000', 'Spread the sum without interest or tax.', 'The new owner waits for its money, and it is taxed.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Four lessors in four countries offer to lease a tunnel drill at the same price. All discount at 10% and pass on their full tax saving. In which country is the saving worth most? Annuity factors at 10%: 0.9091 for one year, 2.4869 for three, 4.8684 for seven.',
    hints: ['For each country: tax rate ÷ years × annuity factor.'],
    working: '20% × 0.9091 = 18.2%. 30% ÷ 3 × 2.4869 = 24.9%. 35% ÷ 7 × 4.8684 = 24.3%. No tax: 0.',
    explanation: 'In the country with 30% tax and three years. The saving is worth 24.9% of the price there. Both the tax rate and the speed of the write-off count.',
    choices: [
      ['Tax rate 35%, written off evenly over seven years', 'Looked at the tax rate only.', 'It takes seven years, so the saving is worth 24.3% of the price.', 'key'],
      ['Tax rate 20%, written off in full in the first year', 'Looked at the speed only.', 'The saving is worth just 18.2% of the price.'],
      'Tax rate 30%, written off evenly over three years',
      ['No tax at all, so that no write-off is needed', 'Took a low tax for a large saving.', 'Where no tax is paid, depreciation saves none.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: a press hall sold and leased back'),
  cardsLevel(T, 2, 'Cards: lease backs and borders'),
  questionLevel(T, 3, 'recognition', 'Deals, words and first facts', 10, 0.8, { templateIds: ['V15.which-deal-is-it', 'V15.match-cross-border-words', 'V15.true-of-a-lease-back'] }),
  questionLevel(T, 4, 'practice', 'First sums', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Cash, price and hidden rate', 8, 0.7, { templateIds: ['V15.cash-on-the-day-of-the-sale', 'V15.price-that-leaves-a-wanted-sum', 'V15.rate-hidden-in-a-lease-back', 'V15.new-owners-tax-saving'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Dollars, taxes and risks', 10, 0.7, { templateIds: ['V15.rent-after-a-fall-of-the-rupee', 'V15.dollar-rate-and-rupee-rate', 'V15.rent-with-tax-at-source-on-top', 'V15.which-risk-abroad'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Both sides of the deal', 10, 0.7, { templateIds: ['V15.three-statements-on-leases-across-borders', 'V15.tf-new-owner', 'V15.new-owners-tax-saving', 'V15.price-that-leaves-a-wanted-sum'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 8, 'complex', 'Hard cases', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Sale and lease back', definition: 'A deal in which an owner sells an asset and leases it back at once.' },
  { term: 'Written-down value', definition: 'Cost for tax less the depreciation claimed so far.' },
  { term: 'Block of assets', definition: 'Assets with the same rate of depreciation, written off together for tax in India.' },
  { term: 'Cross-border lease', definition: 'A lease whose lessor and lessee are in different countries.' },
  { term: 'Double dip lease', definition: 'A lease in which two countries each allow another party to write off the same asset.' },
  { term: 'Export lease', definition: 'A cross-border lease through which a maker’s goods reach a user abroad.' },
  { term: 'Currency risk', definition: 'The risk that the exchange rate moves before a payment is made.' },
  { term: 'Bid and ask', definition: 'The prices at which a bank buys and sells a foreign currency.' },
  { term: 'Tax held back at source', definition: 'Tax that the payer of a rent takes off and hands to its tax office.' },
  { term: 'Gross-up clause', definition: 'A promise of the lessee to raise the rent so that the lessor gets its full sum after tax.' },
  { term: 'Repossession', definition: 'Taking an asset back from a lessee who breaks the contract.' },
  { term: 'Political risk', definition: 'The risk that a state stops payments or takes property.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M3',
    unitTitle: 'Leasing decisions',
    title: 'Cross-border leases, and sale and lease back',
    summary: 'Sale and lease back: cash after tax and loans, what the money costs, the highest rent of the seller and the lowest of the new owner, who writes off the seller’s value only; leases between two countries: aims, double dip, rents in dollars, tax at source, repossession and other risks.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
