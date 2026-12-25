/** V27 ETFs, REITs and InvITs: the topic pack. Rules as in force in December 2026; the figures stand in V27.rules.ts. */
import { toDecimals } from '@/engine/math/round';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { etfDrawing } from './V27.drawing';
import { TRUSTS } from './V27.rules';

const T = 'V27';

const concepts: Concept[] = [
  { id: 'c1', title: 'How an ETF is made and redeemed', oneLiner: 'Large dealers swap baskets of shares for units, in lots.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Price against NAV', oneLiner: 'The exchange sets the price, and dealers pull it back to the NAV.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'Tracking difference and tracking error', oneLiner: 'How far a fund is behind its index, and how unevenly it follows.', links: ['c1', 'c8'] },
  { id: 'c4', title: 'REIT: parties and holdings', oneLiner: 'A listed trust that lives on the rent of finished buildings.', links: ['c5', 'c6'] },
  { id: 'c5', title: 'InvIT: roads, lines and pipelines', oneLiner: 'The same idea for infrastructure, offered to the public or to a few.', links: ['c4', 'c8'] },
  { id: 'c6', title: 'The cash that is handed on', oneLiner: 'At least 90% of the distributable cash goes to the unit holders.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'NAV, debt and price of a trust', oneLiner: 'What the assets are worth, less what the trust owes.', links: ['c2', 'c6'] },
  { id: 'c8', title: 'Choosing between them', oneLiner: 'Ask what earns the money, how long it lasts, and what it costs to leave.', links: ['c3', 'c5'] },
];

// ---------------------------------------------------------------- the worked example, in ₹ crore

export const REIT = { value: 10_000, debt: 3000, units: 25, price: 252, flow: 600, own: 40 } as const;
const share = TRUSTS.handOn / 100;
export const NAV = (REIT.value - REIT.debt) / REIT.units;
export const RATIO = (100 * REIT.debt) / REIT.value;
export const UP = REIT.flow * share;
export const PAID = (UP - REIT.own) * share;
export const UNIT = PAID / REIT.units;
export const YIELD = (100 * UNIT) / REIT.price;
export const BELOW = (100 * (NAV - REIT.price)) / NAV;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const NOW = 'Go by the SEBI rules in force in December 2026.';

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A saver sells 30 units of an ETF on the stock exchange. Who pays for them?',
    hints: ['With whom does the saver make the deal?'],
    working: 'A sale on the exchange is a deal between two investors. The fund is not a party to it.',
    explanation: 'The buyer on the exchange. The fund keeps its shares, and the number of units stays the same.',
    choices: [
      ['The fund, out of its cash', 'Took the sale for a redemption.', 'Only large lots are redeemed at the fund. This saver deals with another investor.', 'key'],
      'Another investor on the exchange',
      ['The fund, by selling some shares', 'Took an ETF for an ordinary open-ended scheme.', 'The shares of the fund are not touched by this sale.'],
      ['The company that makes the index', 'Gave a task to a firm that only works out the index.', 'It neither buys nor sells units.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A REIT has an accounting profit of ₹ 120 crore after depreciation of ₹ 300 crore. Its net distributable cash flows are ₹ 400 crore. What must it distribute at least?',
    conventions: [NOW],
    hints: ['Profit or cash?'],
    working: '₹ 400 crore × 90% = ₹ 360 crore.',
    explanation: '₹ 360 crore, which is three times its profit. The duty is measured by cash. Depreciation lowers the profit, but no money leaves the trust.',
    choices: [
      ['₹ 108 crore', 'Took 90% of the profit.', 'The rule speaks of cash flows and not of profit.', 'key'],
      ['₹ 120 crore', 'Held the profit for the highest payment.', 'A trust may pay out more than its accounting profit.'],
      '₹ 360 crore',
      ['₹ 400 crore', 'Took all of the cash.', 'Up to a tenth may stay in the trust.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**ETF: a fund that trades like a share**',
      'An **exchange traded fund (ETF)** is a scheme of a mutual fund. It follows an index, or the price of gold or silver, and its units trade on the stock exchange all day. An **index fund** follows an index too, but it deals with each investor itself, at the NAV of the day.',
      '',
      '**How are units made?**',
      '- Only large dealers, above all the **market makers** appointed by the fund, and very large investors deal with the fund. They do so in lots called **creation units**.',
      '- To create, a dealer hands over the **basket**: the shares of the index in their weights, and a little cash. In return come new units. To redeem, the dealer hands in units and gets the basket.',
      '- Everybody else buys and sells single units on the exchange and needs a demat account for this.',
      '',
      '**Price and NAV.** The **NAV** is what the shares behind a unit are worth. The price is what buyers pay. A price above the NAV is a **premium**, a price below it a **discount**.',
      '',
      '**Why the two stay close.** Say the NAV is ₹ 120, the price ₹ 122.40, and a lot has 50,000 units. A dealer hands over shares for ₹ 60,00,000 and sells the new units for ₹ 61,20,000. The gain is ₹ 1,20,000 before costs. The new units press the price down until the deal no longer pays. If the units are cheap, the dealer buys and redeems them.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: etfDrawing,
    alt: 'Three boxes in a row: fund, large dealer, investors on the exchange. A basket of shares goes from the dealer to the fund, and units in large lots come back. The dealer passes single units on to investors and gets money. If the units are cheap, all arrows turn round.',
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**How well does a fund follow its index?**',
      '- **Tracking difference:** the return of the index less the return of the fund. It says how much the holder has lost against the index. Expenses, costs of dealing and idle cash cause it.',
      '- **Tracking error:** the standard deviation of the daily differences, turned into a yearly figure. It says how unevenly the fund follows. For funds on a share index, SEBI sets a limit of 2%.',
      '- A fund that is behind by the same small step each day has a tracking difference, but no tracking error.',
      '',
      '**REIT and InvIT: trusts that own real assets**',
      'A **real estate investment trust (REIT)** owns let offices, shopping centres or hotels. An **infrastructure investment trust (InvIT)** owns roads, power lines or pipelines. Both collect money by selling units, both are listed, and both pass most of their cash on.',
      '- The **sponsor** sets the trust up and usually brings in the first assets. With its group it keeps at least 15% of the units for three years.',
      '- The **manager** decides on purchases, loans and payments. An InvIT has a **project manager** as well, who builds and runs the projects.',
      '- The **trustee** holds the assets for the unit holders and watches the manager. An independent **valuer** says what the assets are worth.',
      '- Most buildings and projects lie in **special purpose vehicles (SPVs)**: companies below the trust, each made for one purpose.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Three units on the exchange, by the rules of December 2026',
      head: ['Point', 'ETF', 'REIT', 'InvIT'],
      rows: [
        ['What is in it', 'Shares of an index, bonds, gold or silver', 'Buildings that bring rent', 'Roads, power lines, pipelines'],
        ['Main rule for the assets', '95% in what it follows', '80% finished and earning', '80% finished and earning, if offered to the public'],
        ['Debt', 'Only for a passing need, up to 20%', 'Up to 49%, net of cash', 'Up to 70%, net of cash, beyond 49% on strict terms'],
        ['Cash for holders', 'No duty to pay out', '90% of distributable cash, every half-year at least', 'The same, but once a year is enough if privately placed'],
        ['Way in and out', 'Exchange, large lots at the fund', 'Exchange, single units', 'Exchange, single units or, if privately placed, lots of ₹ 25 lakh'],
        ['Price near the NAV?', 'Mostly, as units can be made and redeemed', 'Often far away, as the number of units is fixed for the time being', 'As with a REIT'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: reading a REIT',
    md: [
      'Palash REIT has 25 crore units, which trade at ₹ 252. Its buildings are valued at ₹ 10,000 crore, and its debts net of cash are ₹ 3,000 crore. The SPVs have net distributable cash flows of ₹ 600 crore. The trust spends ₹ 40 crore on its own running. SPVs and trust hand on only the 90% that they must.',
      '',
      `1. **NAV:** (10,000 - 3,000) ÷ 25 = **₹ ${NAV}** a unit. At ₹ 252 the unit trades at a discount of ${NAV - REIT.price} ÷ ${NAV} = **${toDecimals(BELOW, 0)}%**.`.replace(/ - /g, ' − '),
      `2. **Debt:** 3,000 ÷ 10,000 = **${RATIO}%**. This is within the 49%. But it is above 25%, so a further loan needs a credit rating and the approval of the unit holders.`,
      `3. **Cash from the SPVs:** 600 × 90% = ₹ ${UP} crore.`,
      `4. **Cash for the holders:** (540 − 40) × 90% = ₹ ${PAID} crore, or **₹ ${UNIT}** a unit.`,
      `5. **Yield:** 18 ÷ 252 = **${toDecimals(YIELD, 2)}%** on the price of today. Whoever paid ₹ 300 at the start earns only 6%.`,
      '',
      'The yield is no promise. If a large tenant leaves, both the payment and the value of the buildings fall.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**What a REIT may hold.** At least **80%** of the value lies in finished properties that earn. The other 20% may be buildings under construction, finished ones without tenants, bonds and shares of the real estate sector, Government securities or money market paper. Vacant land, farm land and units of other REITs are barred.',
      '',
      '**Two kinds of InvIT.** One is **offered to the public** and must hold 80% in finished projects that earn, and at most 10% in projects under construction. The other is **privately placed** with large investors, from ₹ 25 lakh each (₹ 1 crore until 2025), and may carry more building risk. Both have to be listed.',
      '',
      '**Small and medium REITs** hold finished buildings of ₹ 50 crore to less than ₹ 500 crore in separate schemes. Each has at least 200 investors, who put in ₹ 10 lakh or more. “Small” means the building and not the investor.',
      '',
      '**Rights that end.** An office can be let again and again. The right to collect tolls ends on a certain day. So the payments of an InvIT may contain a **return of capital**, and its high yield is not all profit.',
      '',
      '**Tax in one line.** Income that such a trust hands on generally keeps its nature in the hands of the holder: interest stays interest, rent stays rent. A part that comes from the repayment of a loan has rules of its own. The trust states the parts for each payment.',
      '',
      '**Older books and the rules in India.** Many books describe the REIT by rules from abroad or of an earlier year.',
      '- **Kinds:** they name equity REITs (own buildings), mortgage REITs (lend on them) and hybrids of both. A REIT in India owns buildings. It may not lend on mortgages, but may hold mortgage backed securities within the 20%.',
      '- **Holders:** not 100, with half of the units as the limit for five of them. In India it is at least 200 from the public at the first offer, and none of them gets more than 25%.',
      '- **Buildings under construction:** the limit of 10% is gone for a REIT, within the 20%. It holds for an InvIT offered to the public.',
      '- **Source of income:** not 75% from rent or interest, but at least 51% from letting property.',
      '- **Payments:** not 90% of the income as a dividend free of tax, but 90% of the distributable cash. The tax depends on the parts of the payment.',
      '',
      '**REIT or real estate mutual fund?** Older books compare the two. The fund holds many securities of the property sector and need not pay anything out. The REIT owns the buildings and has to hand on its cash. The mutual fund regulations of 2026 have no rules for such a fund any more, but a scheme may hold units of REITs.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why must a trust hand on 90% of its cash?**',
      'Without the duty, a manager could keep the rent and buy one building after the other, because a larger trust brings higher fees. The holder of a unit would own a share in a building company. The duty makes the unit a source of income, and it puts each large purchase to the test: the money for it has to be raised from lenders or holders, who will ask questions.',
      '',
      '**Why is debt limited?**',
      'Debt lifts the yield as long as the rents exceed the interest. When buildings lose worth, the whole loss falls on the holders. With 45% debt, a fall of the buildings by a fifth takes 36% off the NAV.',
      '',
      '**Why does an ETF keep to its NAV, and a REIT not?**',
      'A dealer can turn ETF units into shares and back again within a day. Nobody can turn REIT units into a tenth of an office tower. So nothing pulls the price of a REIT to its NAV except the judgement of buyers.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'ETF', 'A mutual fund scheme that follows an index or a metal. Its units trade on the exchange all day.', '40 units bought at 11:20 am, at the price of this minute.', 'Expecting to buy it at the closing NAV.'),
  card('c1', 'Creation unit', 'The large lot in which dealers create and redeem ETF units with the fund.', '50,000 units × ₹ 120 = ₹ 60,00,000.', 'Thinking that each purchase makes new units.'),
  card('c1', 'Creating in kind', 'The dealer hands over the basket of shares and a little cash, and gets units.', 'Basket ₹ 59,40,000 + cash ₹ 60,000.', 'Thinking that the fund must buy the shares itself.'),
  card('c1', 'Market maker', 'A dealer appointed by the fund who stands ready to buy and to sell units all day. Each ETF needs at least two.', 'Bid ₹ 119.90, offer ₹ 120.10.', 'Overlooking a wide gap between bid and offer.'),
  card('c2', 'Premium or discount', '(Price − NAV) ÷ NAV. Above zero it is a premium, below zero a discount.', '(122.40 − 120) ÷ 120 = 2% premium.', 'Dividing by the price.'),
  card('c2', 'When a premium lasts', 'The way to new units is blocked, for example by a limit on foreign shares.', 'Price 9% above the NAV for weeks.', 'Taking the premium for a sign of quality.'),
  card('c3', 'Tracking difference', 'Return of the index less return of the fund.', '12.40% − 12.05% = 0.35%.', 'Taking it for the tracking error.'),
  card('c3', 'Tracking error', 'Standard deviation of the differences between fund and index, turned into a yearly figure.', 'Behind by 0.1% in every quarter: tracking error zero.', 'Taking a low figure for a sign of safety.'),
  card('c4', 'REIT: the 80% rule', 'At least 80% of the value lies in finished properties that bring rent or income.', 'An unfinished tower belongs to the other 20%.', 'Counting a finished tower without tenants within the 80%.'),
  card('c4', 'Sponsor, manager, trustee', 'One founds the trust, one decides, one holds the assets and watches.', 'The manager buys an office park from the sponsor: the trustee looks closely.', 'Thinking that the sponsor owns the buildings.'),
  card('c4', 'Special purpose vehicle (SPV)', 'A company below the trust that holds one or a few buildings or projects.', 'One toll road, one company.', 'Forgetting that it has to hand on its cash as well.'),
  card('c5', 'Two kinds of InvIT', 'Offered to the public: 80% finished and earning. Privately placed: from ₹ 25 lakh, with more building risk.', 'A saver with ₹ 50,000 can buy only the first kind.', 'Thinking that the second kind is not listed.'),
  card('c5', 'Right that ends', 'A toll contract runs out. A part of each payment is then a return of capital.', 'Yield of 10%, contract of ten years: the price just comes back.', 'Comparing the yield with that of a REIT as it stands.'),
  card('c6', 'Duty to distribute', 'At least 90% of the net distributable cash flows, by the SPV and again by the trust.', '600 → 540. Less 40 = 500 → 450.', 'Applying the 90% only once, or to the profit.'),
  card('c6', 'Yield on distributions', 'Payments of a year ÷ price of today.', '18 ÷ 252 = 7.14%.', 'Dividing by the first price of the unit.'),
  card('c7', 'NAV of a trust', '(Value of the assets − debts) ÷ number of units.', '(10,000 − 3,000) ÷ 25 = ₹ 280.', 'Using the cost in the books instead of the value.'),
  card('c7', 'Limits for debt', 'REIT 49%, InvIT 70% of the value of the assets, net of cash. From 25% on: rating and approval.', '₹ 3,000 crore on ₹ 10,000 crore: 30%.', 'Leaving the new asset out when a purchase is tested.'),
  card('c8', 'Small and medium REIT', 'Separate schemes with finished buildings of ₹ 50 crore to less than ₹ 500 crore, from ₹ 10 lakh each.', 'One office building for ₹ 180 crore, 240 investors.', 'Taking it for a product for small savers.'),
  card('c8', 'REIT or building company?', 'A REIT owns let buildings and hands its cash on. A building company builds, sells, and may keep its profit.', 'Rent against the sale of flats.', 'Expecting the steadiness of rent from a builder.'),
  card('c8', 'Equity, mortgage, hybrid REIT', 'An equity REIT owns buildings, a mortgage REIT lends on them, a hybrid does both. In India a REIT may not lend on mortgages.', 'Rent from an office park against interest from borrowers.', 'Looking for a mortgage REIT among the Indian ones.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'The NAV of an ETF unit is ₹ 250. It trades at ₹ 245. What is a large dealer likely to do, if the gap is wider than the costs?',
    hints: ['Where is the unit cheap, and where is it worth more?'],
    working: 'Buy at ₹ 245 on the exchange, redeem at the fund for shares worth ₹ 250: ₹ 5 a unit before costs.',
    explanation: 'Buy units on the exchange and redeem them at the fund. The purchases lift the price towards ₹ 250.',
    choices: [
      ['Hand shares to the fund and sell the new units', 'Turned the deal round.', 'Units that cost ₹ 250 to make would be sold at ₹ 245.', 'key'],
      'Buy units on the exchange and redeem them at the fund',
      ['Wait until the fund lowers its NAV to ₹ 245', 'Thought that the NAV follows the price of the unit.', 'The NAV follows the prices of the shares.'],
      ['Sell the units that it holds at ₹ 245', 'Sold at the wrong price.', 'At the fund the same units bring shares worth ₹ 250.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'An index has returned 14.20% in a year. Fund A returned 13.95%, fund B 13.60%. The tracking error is 0.30% for A and 0.04% for B. What is right?',
    conventions: ['Both funds follow the same index. The dividends are counted in all returns.'],
    hints: ['Which figure is a level, and which one measures how much the gap varies?'],
    working: 'Difference: A 14.20 − 13.95 = 0.25%. B 14.20 − 13.60 = 0.60%.',
    explanation: 'A has cost its holders less, B has followed more evenly. A steady gap of B points to high expenses. The uneven gaps of A point to cash or late dealing.',
    choices: [
      ['B was better in every respect, as its tracking error is lower', 'Judged by the tracking error alone.', 'The holders of B are 0.60% behind the index, those of A only 0.25%.', 'key'],
      ['A holds other shares than its index, so it is not an index fund', 'Read a different portfolio into a small error.', 'An error of 0.30% also arises from cash and the time of deals.'],
      'A was behind by less, but B followed more evenly',
      ['The figures cannot be right, as B has the larger difference', 'Took difference and error for the same thing.', 'A large but steady gap gives a small tracking error.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Amaltas REIT has assets of ₹ 8,000 crore and net debts of ₹ 3,200 crore. A new valuation puts the assets at ₹ 7,200 crore. By how much does the NAV of a unit fall, in per cent?',
    conventions: ['The debts and the number of units stay the same.'],
    hints: ['What belongs to the holders, before and after?'],
    working: 'Before: 8,000 − 3,200 = 4,800. After: 7,200 − 3,200 = 4,000. 800 ÷ 4,800 = 16.67%.',
    explanation: '16.67%. The assets fall by only 10%, but the lenders bear nothing of it.',
    choices: [
      ['10.00%', 'Took the fall of the assets.', 'The debts do not shrink. The whole loss falls on the ₹ 4,800 crore of the holders.', 'key'],
      ['20.00%', 'Divided by the NAV after the fall.', 'A change is measured on the figure from which it starts.'],
      '16.67%',
      ['25.00%', 'Divided the loss by the debts.', 'The loss is borne by the holders. Compare it with their part.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'Jarul InvIT owns one toll road. The contract ends in 12 years. Units trade at ₹ 100 and are expected to bring ₹ 12 a year until then, and nothing after that. A saver says: “12% a year, twice as much as a good bond.” What is the best answer?',
    conventions: ['Annuity factor for 12 years at 6%: 8.3838. At 7%: 7.9427.'],
    hints: ['At which rate are the payments worth ₹ 100?'],
    working: '₹ 12 × 8.3838 = ₹ 100.61 at 6%. ₹ 12 × 7.9427 = ₹ 95.31 at 7%.',
    explanation: 'It earns only a little over 6% a year, as at 6% the payments are worth ₹ 100.61. The rest of each payment gives back the ₹ 100, for the unit is worth nothing in the end.',
    choices: [
      ['The saver is right, as 12 ÷ 100 = 12%', 'Took the yield for the return.', 'At the end of a loan or a bond the money comes back. Here it does not.', 'key'],
      'The return is a little over 6%, as the price is used up',
      ['The return is 3.67%, as (144 − 100) ÷ 12 = 3.67', 'Spread the gain evenly over the price paid.', 'Much of the price comes back early, so less and less of it is at work. The return is higher.'],
      ['The return is 1%, as 144 ÷ 100 ÷ 12 leaves little', 'Divided all payments by the years.', 'Discount the payments to find the return.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'An InvIT that was offered to the public holds finished roads for ₹ 7,000 crore, Government securities for ₹ 600 crore, and a road under construction for ₹ 700 crore. It may add to the unfinished road by using up the securities. May it use all ₹ 600 crore?',
    conventions: [NOW, 'At least 80% must lie in finished projects that earn, and at most 10% in projects under construction.'],
    hints: ['There are two limits. The total stays the same.'],
    working: 'Total ₹ 8,300 crore. Finished: 7,000 ÷ 8,300 = 84.3%. Under construction: at most ₹ 830 crore, so ₹ 130 crore more.',
    explanation: 'No, only ₹ 130 crore. The finished roads still make up more than 80%. But projects under construction have a limit of their own: 10% of ₹ 8,300 crore.',
    choices: [
      ['Yes, as the finished roads make up more than 80%', 'Tested only the first limit.', 'Projects under construction may reach only 10%, which is ₹ 830 crore.', 'key'],
      ['No, it may use nothing, as the public must bear no building risk', 'Took a limit for a ban.', 'Up to a tenth is allowed.'],
      'No, only ₹ 130 crore, up to a tenth of the total',
      ['Yes, if the unit holders are paid 90% of the cash', 'Mixed up two rules.', 'The duty to distribute does not lift the limits for the assets.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The manager of a REIT wants to buy a finished office tower from the sponsor. The price is a fifth of the value of the REIT. Which order of steps fits the rules?',
    conventions: [NOW],
    hints: ['Who could gain from too high a price, and who must watch?'],
    working: 'Independent values first, then the consent of the holders without the sponsor’s side, then the deal.',
    explanation: 'Independent values, the consent of the holders without the votes of the sponsor’s side, and only then the deal. The price is above 10% of the value of the REIT, so the holders must be asked beforehand.',
    choices: [
      ['The deal first, then a report to the holders', 'Let the holders know when it is too late.', 'Large deals with the sponsor’s side need consent before they are made.', 'key'],
      'Independent values, consent of the holders, then the deal',
      ['A vote in which the sponsor’s units decide', 'Let the seller vote on the price.', 'Whoever is a party to the deal does not vote on it.'],
      ['No deal, as a REIT may not buy from its sponsor', 'Took a rule with conditions for a ban.', 'Many REITs grow in this way, under the eyes of the trustee.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: units on shares, buildings and roads'),
  cardsLevel(T, 2, 'Cards: terms, rules and formulas'),
  questionLevel(T, 3, 'recognition', 'Terms, parties and vehicles', 10, 0.8, { templateIds: ['V27.match-term-and-meaning', 'V27.which-vehicle-is-described', 'V27.who-does-this-in-a-trust'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First sums and holdings', 10, 0.7, { templateIds: ['V27.premium-or-discount-to-nav', 'V27.yield-on-the-distributions', 'V27.where-does-this-holding-of-a-reit-count'] }),
  questionLevel(T, 5, 'guided', 'Sums with ETFs and trusts', 8, 0.7, { templateIds: ['V27.cash-beside-the-basket-of-shares', 'V27.tracking-difference-of-a-year', 'V27.least-payment-through-two-layers', 'V27.net-asset-value-of-a-trust-unit'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Tracking, NAV and debt', 10, 0.7, { templateIds: ['V27.three-statements-on-tracking', 'V27.tracking-difference-of-a-year', 'V27.net-asset-value-of-a-trust-unit'], handwrittenIds: hwIds(T, 2, 3) }),
  questionLevel(T, 7, 'medium', 'Buildings, roads and cash', 10, 0.7, { templateIds: ['V27.three-statements-on-invits', 'V27.tf-roads-lines-and-their-trusts', 'V27.tf-cash-handed-on', 'V27.return-of-a-year-from-a-trust', 'V27.least-payment-through-two-layers'], handwrittenIds: hwIds(T, 6) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Exchange traded fund (ETF)', definition: 'A mutual fund scheme that follows an index or a metal, with units that trade on the stock exchange all day.' },
  { term: 'Index fund', definition: 'A mutual fund scheme that copies an index and issues and redeems units itself, at the NAV of the day.' },
  { term: 'Net asset value (NAV)', definition: 'The value of the assets less the debts, divided by the number of units.' },
  { term: 'Indicative NAV', definition: 'An estimate of the worth of an ETF unit that is shown during the trading day.' },
  { term: 'Creation unit', definition: 'The large lot of ETF units that dealers create or redeem with the fund.' },
  { term: 'Basket', definition: 'The securities of an index in their weights, which a dealer exchanges for ETF units.' },
  { term: 'Market maker', definition: 'A dealer who stands ready to buy and to sell units all day, so that others can trade.' },
  { term: 'Tracking difference', definition: 'The return of an index less the return of the fund that follows it.' },
  { term: 'Tracking error', definition: 'The yearly standard deviation of the daily differences between the return of a fund and that of its index.' },
  { term: 'Real estate investment trust (REIT)', definition: 'A listed trust that owns mostly finished, let buildings and hands on at least 90% of its distributable cash.' },
  { term: 'Infrastructure investment trust (InvIT)', definition: 'A listed trust that owns roads, power lines, pipelines or other infrastructure and hands on at least 90% of its distributable cash.' },
  { term: 'Small and medium REIT', definition: 'A REIT with separate schemes for finished buildings of ₹ 50 crore to less than ₹ 500 crore, open from ₹ 10 lakh.' },
  { term: 'Sponsor', definition: 'The firm that sets up a trust, usually brings in the first assets, and has to keep a part of the units.' },
  { term: 'Special purpose vehicle (SPV)', definition: 'A company below a trust that holds one or a few buildings or projects.' },
  { term: 'Net distributable cash flow', definition: 'The cash of a period that is left for the owners after costs, interest and necessary reserves.' },
  { term: 'Leverage', definition: 'Paying for assets partly with loans. It widens gains and losses of the owners.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M7',
    unitTitle: 'Mutual funds',
    title: 'ETFs, REITs and InvITs',
    summary:
      'Three units that trade on the exchange: how dealers create and redeem ETF units and keep the price near the NAV, tracking difference and tracking error, and the trusts that own buildings and infrastructure. Parties, holdings, the duty to hand on 90% of the cash, yield, NAV, limits for debt, small and medium REITs, and how to choose. By the SEBI rules of December 2026.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
