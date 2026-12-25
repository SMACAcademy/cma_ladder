/**
 * R10 Caps, floors and collars: the topic pack. A cap as a row of calls and a floor as a row of puts on a rate, setting days
 * and payments, the premium as a yearly rate, collars, the tie to a swap, and the choice of a tool for a given borrower.
 */
import { annuity, capPayment, cappedCost, inBand, premiumRate } from '@/engine/markets/capsFloors';
import { formatRupees } from '@/engine/math/money';
import { roundTo, toDecimals } from '@/engine/math/round';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { pathPicture, toolsPicture } from './R10.drawing';

const T = 'R10';
const CR = 1_00_00_000;
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const rs = (x: number) => formatRupees(roundTo(Math.abs(x), 0));
const n2 = (x: number) => toDecimals(x, 2);

const concepts: Concept[] = [
  { id: 'c1', title: 'Cap: a ceiling for a borrower', oneLiner: 'A row of calls on the rate: it pays what lies above the ceiling.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Floor: a lower limit for an investor', oneLiner: 'A row of puts on the rate: it pays what is missing below the limit.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'Setting day, payment and worth of a part', oneLiner: 'Set at the start, paid at the end, each period on its own.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Premium and true cost of the loan', oneLiner: 'Ceiling + margin + premium spread over the years.', links: ['c3', 'c7'] },
  { id: 'c5', title: 'Collar: a band for the cost', oneLiner: 'Buy a cap, sell a floor. The gain below the floor is the price.', links: ['c1', 'c2'] },
  { id: 'c6', title: 'Cap less floor is a swap', oneLiner: 'At one and the same rate, both together fix the cost.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Choosing between the tools', oneLiner: 'First the limit that must hold, then the view on rates, then the premium.', links: ['c4', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

const SUM = 40 * CR;
const PATH = [7.4, 8.3, 8.9, 7.7] as const;
const MARGIN = 1;
const CAP = 8;
const FLOOR = 6.5;
const SWAP = 7.6;
export const FACTOR = roundTo(annuity(4, 4), 4);
export const PAYS = PATH.map((r) => capPayment(SUM, r, CAP, 0.5));
export const CAP_RATE = premiumRate(28_00_000, SUM, FACTOR, 2);
export const COLLAR_RATE = premiumRate(10_00_000, SUM, FACTOR, 2);
export const costs = (ref: number) => ({
  open: ref + MARGIN,
  swap: SWAP + MARGIN,
  cap: cappedCost(ref, MARGIN, CAP, CAP_RATE),
  collar: inBand(ref, FLOOR, CAP) + MARGIN + COLLAR_RATE,
});

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A cap at 7% covers half-years that begin on 1 April and 1 October. The reference rate is 6.8% on 1 April, 7.6% on 1 July and 7.2% on 1 October. What does the cap pay for the half-year from April to September?',
    hints: ['Which day counts for this half-year?'],
    working: 'Setting day: 1 April. 6.8% is below 7%, so nothing is due.',
    explanation: 'Nothing. The loan costs 6.8% plus margin for the whole half-year as well. The 7.2% of 1 October counts for the next one.',
    choices: [
      ['0.6% for half a year', 'Took the highest rate of the period.', 'Only the setting day counts.', 'key'],
      ['0.2% for half a year', 'Took the rate at the end of the period.', '7.2% belongs to the half-year that begins on 1 October.'],
      'Nothing',
      ['0.6% for three months', 'Let the rate change within the period.', 'The rate stays the same from one setting day to the next.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A borrower has a cap at 9% and has sold a floor at 7%. The reference rate falls to 5.5%. The loan carries a margin of 1%, and there was no net premium. What does the loan cost a year?',
    hints: ['Who has to pay whom when the rate is below 7%?'],
    working: 'Lender: 6.5%. Sold floor: 7% − 5.5% = 1.5%. Together 8%.',
    explanation: '8% a year: the floor of 7% plus the margin. Below 7% the borrower gains nothing from a further fall.',
    choices: [
      ['6.5%, as rates have fallen', 'Forgot the floor.', 'The borrower has sold it and pays 1.5% to the buyer.', 'key'],
      '8%, as the sold floor costs money',
      ['5%, as the floor brings 1.5%', 'Took the side of the buyer.', 'The borrower is the seller of the floor.'],
      ['10%, as the cap fixes the cost', 'Took the cap for a fixed rate.', 'The cap works only above 9%.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A ceiling that leaves the gain**',
      'A swap fixes the cost of a floating rate loan. But whoever fixes the cost also misses a fall in rates. A **cap** is different. The buyer pays a **premium** and gets a payment whenever the **reference rate** is above an agreed **strike rate**. If it is below, nothing happens.',
      '- **Cap:** a row of calls on the rate, one for each period. Each part is called a **caplet**. It helps borrowers.',
      '- **Floor:** a row of puts on the rate. It pays when the rate is **below** the strike, and helps those who lend or place money.',
      '- **Payment for a period:** sum × difference × time. The rate is set at the **start** of the period, and payment is made at its **end**, just as with the loan.',
      '- **No duty for the buyer:** after the premium, only the seller can owe money. So the buyer bears the risk that the seller fails.',
      '',
      '**The premium is a part of the cost**',
      'It is mostly paid at once for all periods. To compare it with rates, divide it by an **annuity factor**. Then:',
      '- **Highest cost of the loan** = strike of the cap + margin of the lender + premium as a yearly rate.',
      '- **Least yield of a deposit** = strike of the floor − what the deposit brings below the reference rate − premium as a yearly rate.',
      '',
      'Pay-off and value of options in general belong to the topic “Options: features, pay-off and value”.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a cap for two years',
    md: [
      'Betwa Cold Stores has a loan of ₹ 40 crore for two years at the reference rate + 1%, with half-yearly interest. It buys a cap at 8% for a premium of ₹ 28,00,000, paid at once. The table shows the rate on each setting day.',
      '',
      `**Premium as a yearly rate**, spread at 4% for a half-year: the annuity factor for four half-years is ${toDecimals(FACTOR, 4)}. ₹ 28,00,000 ÷ ${toDecimals(FACTOR, 4)} = ${rs(28_00_000 / FACTOR)}, which is ${toDecimals(CAP_RATE / 2, 4)}% of the loan. For a year: **${n2(CAP_RATE)}%**.`,
      `**Highest cost:** 8% + 1% + ${n2(CAP_RATE)}% = **${n2(9 + CAP_RATE)}%** a year, whatever happens.`,
    ].join('\n'),
    table: {
      caption: 'Payments under the cap (₹)',
      head: ['Half-year', 'Rate on the setting day', 'Above 8%', 'Paid at the end'],
      rows: PATH.map((r, i) => [String(i + 1), `${toDecimals(r, 1)}%`, r > CAP ? `${toDecimals(r - CAP, 1)}%` : '—', r > CAP ? rs(PAYS[i] as number).slice(2) : '—']),
    },
  },
  { type: 'diagram', svg: pathPicture(PATH, CAP), alt: 'Reference rate of four half-years as steps: 7.4%, 8.3%, 8.9% and 7.7%. A dashed line marks the cap at 8%. In the second and third half-year the steps lie above the cap, and the parts above it are shaded: this is what the cap pays for.' },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Why does a cap bought and a floor sold at the same rate make a swap?**',
      'Take 8% for both, and look at one setting day. If the reference rate is **9%**, the cap brings 1% and the floor is not used. If it is **7%**, the cap is not used, and the sold floor costs 1%.',
      '',
      'So the borrower always gets reference rate − 8%, with its sign. This is just what a swap brings in which 8% is paid. From this follows: **cap − floor = swap**. At the swap rate of today, a new swap is worth nothing, so cap and floor must cost the same there. A collar is the same idea with two different rates and a gap between them.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Collar: pay for the ceiling with a part of the gain**',
      'If the premium of a cap is too high, a borrower can sell a floor at a lower rate at the same time. The reference rate then counts only inside a **band**. If the premium of the floor is as high as that of the cap, it is a **zero-cost collar**. Free it is not: whatever rates do below the floor, the borrower no longer gains.',
      '',
      '**Which tool for which borrower?**',
      '- **Swap:** many periods, fixed income, no money for a premium, no hope for a fall.',
      '- **Forward rate agreement:** the same for a single later period.',
      '- **Cap:** a limit that must hold, together with hope for a fall and money for the premium.',
      '- **Collar:** a limit that must hold, but only a part of the gain is needed.',
      '- **A right to a swap or a cap:** if it is not yet sure that the loan will come at all.',
      'Begin with the limit that must never be broken. Drop each tool that breaks it. Only then compare the costs at the rates that you expect.',
      '',
      '**Who may do what in India?** Under the directions of the Reserve Bank on rupee interest rate derivatives, in force since 1 March 2026, users classed as retail deal only for hedging. They may buy caps and floors, but not sell them on their own. A collar is open to them if they do not receive more premium than they pay.',
    ].join('\n'),
  },
  { type: 'diagram', svg: toolsPicture({ margin: MARGIN, swap: SWAP, cap: CAP, capPremium: CAP_RATE, top: CAP, floor: FLOOR, collarPremium: COLLAR_RATE }), alt: 'Cost of the loan against the reference rate for three tools. With the swap the cost is level at 8.60%. With the cap it rises with the rate up to 9.39% and stays there. With the collar it is level at 7.64% up to a rate of 6.5%, then rises to 9.14% at a rate of 8% and stays there. Left of about 7.2% the cap is cheaper than the swap.' },
  {
    type: 'example',
    title: 'Worked example: cap, collar or swap?',
    md: [
      `Betwa Cold Stores could also sell a floor at 6.5% for ₹ 18,00,000. The net premium is then ₹ 10,00,000, or ${n2(COLLAR_RATE)}% a year. Or it makes a swap at 7.6%.`,
      '',
      `**Cap against swap:** the cap is cheaper if the reference rate stays below 7.60% − ${n2(CAP_RATE)}% = **${n2(SWAP - CAP_RATE)}%**.`,
      '**If the loan must not cost more than 9.25% a year,** the cap drops out, as it can cost 9.39%. The collar can cost 9.14% and the swap 8.60%, so both keep to the limit.',
      '**If rates are expected at 7% then,** the collar costs 8.14% and the swap 8.60%. The collar is the better choice, although it may cost 0.54% more than the swap if rates turn out high.',
    ].join('\n'),
    table: {
      caption: 'Cost of the loan, % a year, if the reference rate stays at',
      head: ['Tool', '6%', '7%', '8%', '9%'],
      rows: ([['No hedge', 'open'], ['Swap', 'swap'], ['Cap', 'cap'], ['Collar', 'collar']] as const).map(([name, k]) => [name, ...[6, 7, 8, 9].map((r) => n2(costs(r)[k]))]),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Cap', 'Row of calls on a reference rate. The seller pays what lies above the strike.', 'Cap 8%, rate 8.9%: 0.9%.', 'Thinking that the lender lowers the rate.'),
  card('c1', 'Who buys a cap?', 'A floating rate borrower who fears a rise but wants to gain from a fall.', 'A bus operator with a floating loan.', 'Buying it to protect a deposit.'),
  card('c1', 'Caplet', 'The part of a cap for a single period. Each looks at its own rate.', 'Two years, half-yearly: four caplets.', 'Taking the average of the year.'),
  card('c1', 'Cap on a part of the loan', 'Only the covered part gets a payment. The rest floats on.', '₹ 30 crore of ₹ 40 crore: three quarters of the shelter.', 'Taking the ceiling for the whole loan.'),
  card('c2', 'Floor', 'Row of puts on a reference rate. The seller pays what is missing below the strike.', 'Floor 6%, rate 5.2%: 0.8%.', 'Taking it for a shelter of borrowers.'),
  card('c2', 'Least yield with a floor', 'Floor − what the deposit brings below the reference rate − premium a year.', '6.0% − 0.2% − 0.4% = 5.4%.', 'Leaving out the premium.'),
  card('c3', 'Payment for a period', 'Sum × (rate − strike) × days ÷ days of the year.', '₹ 40 crore × 0.9% ÷ 2 = ₹ 18,00,000.', 'Taking a full year.'),
  card('c3', 'Set and paid', 'Rate set at the start of the period, payment at its end.', 'Set on 1 April, paid on 30 September.', 'Using the rate at the end of the period.'),
  card('c3', 'Worth of a caplet', 'Weight the payments, not the rates. Then discount.', 'Rates 7%, 8%, 9% and cap 8%: only 9% pays.', 'Comparing the mean rate with the strike.'),
  card('c4', 'Highest cost of a loan with a cap', 'Strike + margin + premium as a yearly rate.', '8% + 1% + 0.39% = 9.39%.', 'Writing 8% into the plan.'),
  card('c4', 'Premium as a yearly rate', 'Premium ÷ annuity factor ÷ loan, times the periods of a year.', '28,00,000 ÷ 3.6299 ÷ 40 crore × 2 = 0.39%.', 'Dividing by the number of years.'),
  card('c4', 'When has a cap paid off?', 'Rate above strike + premium.', '8% + 0.39% = 8.39%.', 'Stopping at the strike.'),
  card('c4', 'What makes a cap dear?', 'A low strike, a long time, and rates that swing widely.', '7.5% costs more than 8.5%.', 'Thinking that a higher ceiling costs more.'),
  card('c4', 'Risk of the seller', 'After the premium only the seller owes money. If it fails, the shelter is gone.', 'A cap from a weak house.', 'Seeing the premium as the only risk.'),
  card('c5', 'Collar of a borrower', 'Cap bought, floor sold at a lower rate.', '8% and 6.5%: a band.', 'Turning the two around.'),
  card('c5', 'Collar of an investor', 'Floor bought, cap sold at a higher rate.', 'A trust with floating rate notes.', 'Using the collar of a borrower.'),
  card('c5', 'Below the floor', 'The borrower pays the difference. Its loan is cheaper by as much.', 'Rate 5.5%, floor 7%: pays 1.5%.', 'Expecting a payment.'),
  card('c5', 'Zero-cost collar', 'Premium of the floor = premium of the cap.', 'Both 0.38%.', 'Calling it free.'),
  card('c6', 'Cap − floor', 'At one strike: a swap in which this rate is paid.', 'Cap and floor at 8%: cost fixed at 8%.', 'Looking for a band.'),
  card('c6', 'Floor premium from cap premium', 'Floor = cap − worth of the swap at the strike.', 'Strike above the swap rate: the floor costs more.', 'Turning the sign round.'),
  card('c7', 'Cap or swap?', 'Cap is cheaper below swap rate − premium.', '7.60% − 0.39% = 7.21%.', 'Comparing the rate with the ceiling.'),
  card('c7', 'Order of the choice', 'Limit first, view on rates second, premium third.', 'Limit 9.25%: a cap at 9.39% drops out.', 'Starting with the forecast.'),
  card('c7', 'Uncertain loan', 'Take a right, such as a swaption or a cap, and no duty.', 'Bid for a road project.', 'A swap that stays when the loan does not come.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'The rate for a loan and its cap is set on 1 January and 1 July. A mill reads on 20 June that rates will jump on 25 June. It wants to buy a cap now for the half-year from January to June. What would such a cap bring?',
    hints: ['Has the rate for this half-year been set already?'],
    working: 'Rate from January to June: set on 1 January and known since. A jump on 25 June counts from 1 July.',
    explanation: 'Nothing that is not known already. The jump hits the loan from July on, so the mill needs a cap for the periods from July.',
    choices: [
      ['A payment for the last days of June', 'Let the rate change within the period.', 'The rate of January holds until the end of June.', 'key'],
      ['A payment for the whole half-year', 'Took the rate at the end of the period.', 'The setting day was 1 January.'],
      'Nothing new, as the rate was set in January',
      ['Its premium back, if rates do not jump', 'Made up a refund.', 'A premium is not paid back.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A loan costs the reference rate + 1.2%. A cap at 8% costs 0.4% a year. The reference rate is 8.2%. What does the cap do for the borrower in this year?',
    hints: ['Compare what the cap brings with what it costs.'],
    working: 'With the cap: 8% + 1.2% + 0.4% = 9.6%. Without it: 8.2% + 1.2% = 9.4%.',
    explanation: 'It pays 0.2% but costs 0.4%. So the year is dearer by 0.2% than without the cap. The borrower has still been safe from much higher rates.',
    choices: [
      ['It makes the loan cheaper by 0.2%', 'Left out the premium.', 'The payment of 0.2% is set against 0.4%.', 'key'],
      'It pays 0.2%, which is less than it costs',
      ['It pays nothing, as 8.2% is below 9.2%', 'Compared the rate with the ceiling plus margin.', 'The cap looks at the reference rate alone: 8.2% is above 8%.'],
      ['It pays 1.4%, as the margin is covered too', 'Added the margin.', 'The margin has nothing to do with the cap.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A borrower holds a zero-cost collar: cap at 9%, floor at 7%. Its bank offers to lift the floor to 7.5% and to pay ₹ 6,00,000 for this at once. What does the borrower give up?',
    hints: ['At which reference rates does the new collar cost more than the old one?'],
    working: 'Rate 8%: no difference. Rate 7.2%: now 7.5%. Rate 6%: now 7.5% in place of 7%.',
    explanation: 'It gives up a further part of the gain from low rates: up to 0.5% a year. Whether ₹ 6,00,000 is enough depends on the sum, the time left and how likely low rates are.',
    choices: [
      ['Nothing, as the band is still open to both sides', 'Overlooked that the band is narrower.', 'The lower edge has moved up by 0.5%.', 'key'],
      ['A part of the shelter, as the cap now starts later', 'Looked at the wrong edge.', 'The cap stays at 9%.'],
      'Up to 0.5% a year, if the rate falls below 7.5%',
      ['Exactly 0.5% a year, whatever the rate will be', 'Took a possible loss for a sure one.', 'If the rate stays above 7.5%, nothing changes.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'For the same dates and sum, a cap at 8% costs 1.1%, a floor at 8% costs 1.7%, and the swap rate is 7.8%. A treasurer says: “The cap is the bargain. The market must be wrong.” What is the better view?',
    hints: ['What would somebody pay or receive for a swap in which 8% is paid?'],
    working: 'Cap − floor = −0.6%. A payer of 8% loses 0.2% a year against the market. Over three to four years this is worth about 0.6%.',
    explanation: 'The market can well be right. A swap at 8% is a burden when new ones cost 7.8%. So the floor at 8% has to be worth more than the cap.',
    choices: [
      ['The cap is a bargain, as both have the same strike', 'Expected equal prices at any strike.', 'They are equal only at the swap rate.', 'key'],
      ['The floor is a bargain, as it costs more than the cap', 'Took a high price for a low one.', 'A higher premium does not make a right cheap.'],
      ['Both are wrong, as rates above 8% are more likely', 'Turned the sign round.', 'With a swap rate of 7.8%, the market sees rates below 8% rather than above it.'],
      'Both may be right, as the strike is above the swap rate',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A loan must not cost more than 9% a year. Margin: 1%. Offers: a swap at 7.7%; a cap at 7.8% for 0.5% a year; a cap at 7.5% for 0.8% a year. The firm hopes for low rates. What is right?',
    hints: ['Work out the highest cost of each offer.'],
    working: 'Swap: 8.7%. Cap 7.8%: 7.8 + 1 + 0.5 = 9.3%. Cap 7.5%: 7.5 + 1 + 0.8 = 9.3%.',
    explanation: 'Only the swap keeps to the limit. To keep the chance of low rates, the firm could ask for a collar, or look for a lower margin.',
    choices: [
      ['Take the cap at 7.8%, as it costs less at low rates', 'Forgot the limit.', 'At high rates the loan would cost 9.3%.', 'key'],
      ['Take the cap at 7.5%, as its ceiling is low enough', 'Left out the premium.', '7.5% + 1% + 0.8% = 9.3%.'],
      'Take the swap, as both caps can break the limit',
      ['Take no hedge, as the firm hopes for low rates', 'Took a hope for a limit.', 'Without a hedge there is no highest cost at all.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A trust places ₹ 10 crore at the reference rate. It buys a floor at 6% for 0.3% a year. The rate is 7% in the first year and 5% in the second. What does it earn in the two years together, with floor and premium?',
    hints: ['Take each year on its own.'],
    working: 'Year 1: 7% − 0.3% = 6.7%. Year 2: 5% + 1% − 0.3% = 5.7%. Together 12.4% of ₹ 10 crore.',
    explanation: '₹ 1,24,00,000. In the first year the floor is not used, in the second it brings 1%.',
    choices: [
      ['₹ 1,14,00,000', 'Forgot the payment of the second year.', 'Below 6% the floor pays 1% on ₹ 10 crore, which is ₹ 10,00,000.', 'key'],
      ['₹ 1,30,00,000', 'Forgot the premium.', 'It costs 0.3% in each of the two years.'],
      '₹ 1,24,00,000',
      ['₹ 1,04,00,000', 'Took the side of the seller.', 'The trust has bought the floor. So in the second year it receives the 1% and does not pay it.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: a limit for the cost, not a fixed rate'),
  cardsLevel(T, 2, 'Cards: caps, floors, collars'),
  questionLevel(T, 3, 'recognition', 'Terms and tools', 10, 0.8, { templateIds: ['R10.match-terms-of-caps-and-floors', 'R10.which-tool-fits-the-need', 'R10.payment-under-a-cap', 'R10.payment-under-a-floor'] }),
  questionLevel(T, 4, 'practice', 'Payments, premiums and bands', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'From the premium to the true cost', 8, 0.7, { templateIds: ['R10.premium-as-a-yearly-rate', 'R10.rate-from-which-a-cap-pays-off', 'R10.yield-of-notes-with-a-floor', 'R10.row-of-payments-under-a-cap'], handwrittenIds: hwIds(T, 2, 6) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Collars and rows of payments', 10, 0.7, { templateIds: ['R10.row-of-payments-under-a-cap', 'R10.zero-cost-collar-from-a-price-list', 'R10.who-pays-under-a-collar', 'R10.three-statements-on-collars', 'R10.three-statements-on-caps-and-floors'] }),
  questionLevel(T, 7, 'medium', 'Swap, cap and floor together', 10, 0.7, { templateIds: ['R10.floor-premium-out-of-cap-and-swap', 'R10.rate-below-which-the-cap-beats-the-swap', 'R10.cheapest-tool-at-a-given-rate', 'R10.tf-collars-and-swaps', 'R10.who-pays-under-a-collar'] }),
  questionLevel(T, 8, 'complex', 'Hard cases', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 3, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Interest rate cap', definition: 'A row of rights that pay the buyer the difference whenever the reference rate of a period is above the strike rate.' },
  { term: 'Caplet', definition: 'The part of a cap that covers one period.' },
  { term: 'Interest rate floor', definition: 'A row of rights that pay the buyer the difference whenever the reference rate of a period is below the strike rate.' },
  { term: 'Strike rate', definition: 'The rate with which the reference rate is compared to see whether a cap or a floor pays.' },
  { term: 'Setting day', definition: 'The day on which the reference rate for the coming period is taken.' },
  { term: 'Premium', definition: 'The price that the buyer pays to the seller for a right.' },
  { term: 'Annuity factor', definition: 'The present value of one rupee paid at the end of each of a number of periods.' },
  { term: 'Collar', definition: 'For a borrower: a cap bought together with a floor sold at a lower rate, so that the cost moves only inside a band.' },
  { term: 'Zero-cost collar', definition: 'A collar in which the premium received is as high as the premium paid.' },
  { term: 'Net premium', definition: 'The premium paid for the right that is bought less the premium received for the one that is sold.' },
  { term: 'Swaption', definition: 'A right to enter into an interest rate swap at a fixed rate agreed today.' },
  { term: 'Highest cost', definition: 'What a loan with a cap can cost at most: strike rate, margin of the lender and premium as a yearly rate.' },
  { term: 'Payer swap', definition: 'An interest rate swap seen from the side that pays the fixed rate and receives the floating one.' },
  { term: 'Retail user', definition: 'In the directions of the Reserve Bank on interest rate derivatives: every user who is not in the class of non-retail users named there, such as financial firms and large companies.' },
  { term: 'Notional amount', definition: 'The sum on which payments under a contract are reckoned, without being lent.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M13',
    unitTitle: 'Financial derivatives for risk management',
    title: 'Caps, floors and collars',
    summary: 'Caps as rows of calls and floors as rows of puts on a reference rate; setting days and payments; the premium as a yearly rate and the true cost of a loan or yield of a deposit; collars with their band, net premium and the zero-cost case; why cap less floor is a swap; and the choice between swap, forward rate agreement, cap and collar for a given borrower.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
