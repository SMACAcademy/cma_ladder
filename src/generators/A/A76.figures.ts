/**
 * A76 figure templates: the parts of interest and tax, leases, insurance claims, spending that is investing, deals partly without cash, a subsidiary bought,
 * foreign currency, borrowings explained under Ind AS 7, and an overdraft within cash. Each `check` works the figure again from the printed question.
 */
import type { Template } from '../api';
import { RUPEES, err, figureTemplate, grab, rupees as r } from '../C/costing.shared';
import { after, line, listTemplate, pickCompany, twoMarks } from './A73.shared';
import { before, now, rise, twoYears } from './A77.shared';
import { nos } from './company.shared';

const usd = (n: number) => `US $ ${n.toLocaleString('en-US')}`;
const rate = (n: number) => `₹ ${n}`;
const readUsd = (s: string | undefined) => Number((s ?? '').replace(/,/g, ''));

// ---------------------------------------------------------------- c2: the group

const investingPayments = listTemplate({
  id: 'A76.payments-that-are-investing',
  conceptId: 'c2',
  difficulty: 'medium',
  ask: (who) => `${who} makes medicines and follows AS 3. These sums were paid in cash in 2026-27. How much of them is shown as **payments** under investing activities?`,
  head: 'Paid for',
  show: 8,
  pool: [
    line('Machine that packs tablets', [8_00_000, 15_00_000, 50_000], 1, 'Left out the machine.', 'It will be used for years.', { always: true }),
    line('Wages of own workers who built a cold store for the company', [1_00_000, 3_00_000, 20_000], 1, 'Took the wages for the cold store as operating.', 'They are part of the cost of a long-term asset.', { always: true, key: true }),
    line('Advance to the maker of a boiler', [2_00_000, 5_00_000, 30_000], 1, 'Took the advance as working capital.', 'It is paid towards a long-term asset.', { key: true }),
    line('Loan given to another company for two years', [3_00_000, 6_00_000, 45_000], 1, 'Took the loan as financing.', 'The company lends here. Lending is not its main business, so it is investing.', { key: true }),
    line('Patent bought from an inventor', [2_50_000, 7_00_000, 25_000], 1, 'Left out the patent.', 'It is an intangible asset that serves for years.'),
    line('Wages of workers who make tablets', [9_00_000, 14_00_000, 60_000], 0, 'Took factory wages as investing.', 'They are a cost of the goods sold.', { always: true }),
    line('Repairs of machines, charged to profit', [80_000, 2_40_000, 15_000], 0, 'Took repairs as investing.', 'They were charged to profit and added nothing to the asset.', { key: true }),
    line('Bank deposit made for 75 days', [2_00_000, 5_00_000, 35_000], 0, 'Took the deposit as an investment.', 'At less than three months it is a cash equivalent.', { key: true }),
    line('Buy-back of own shares', [4_00_000, 8_00_000, 55_000], 0, 'Took the buy-back as an investment.', 'It returns capital to the owners, so it is financing.'),
  ],
  result: 'Payments under investing activities',
  hints: ['Look for long-term assets and for money placed with others for longer than three months.'],
  explanation: 'What was bought and why decides the group. The words advance, wages and loan do not.',
});

// ---------------------------------------------------------------- c3: interest and tax

const interestPaid = twoMarks(
  figureTemplate({
    id: 'A76.total-interest-paid',
    conceptId: 'c3',
    difficulty: 'medium',
    format: RUPEES,
    build(rng) {
      const charged = rng.step(3_00_000, 8_00_000, 20_000);
      const capitalised = rng.step(80_000, 2_60_000, 20_000);
      const [a0, a1] = [rng.step(20_000, 90_000, 5000), rng.step(20_000, 90_000, 5000)];
      if (a0 === a1 || Math.abs(a0 - a1) === capitalised) return null;
      const answer = charged + capitalised + a0 - a1;
      return {
        text: `${pickCompany(rng)} is a manufacturer that follows AS 3. Its finance costs for 2026-27 are ${r(charged)}, all of it interest. Interest of ${r(capitalised)} on a loan for a new factory was added to the cost of the factory and is not in this figure. What does the cash flow statement show as interest paid?`,
        tables: twoYears([['Interest accrued on all loans', a0, a1]]),
        hints: ['Lenders received interest for two purposes. Then allow for what was unpaid at each end.'],
        working: [
          { title: 'Interest of the year', text: `${r(charged)} + ${r(capitalised)} = ${r(charged + capitalised)}` },
          { title: 'Paid', text: `${r(a0)} + ${r(charged + capitalised)} − ${r(a1)} = ${r(answer)}` },
        ],
        explanation: 'AS 3 asks for the total interest paid, whether it was charged to profit or capitalised under AS 16.',
        answer,
        errors: [
          err(answer - capitalised, 'Left out the interest added to the factory.', 'It was paid to a lender like the rest, and the total has to be disclosed.', true),
          err(charged + capitalised, 'Ignored the interest accrued.', 'A part of the interest is paid in another year.'),
          err(answer - 2 * (a0 - a1), 'Turned the two accrued balances round.', 'What was accrued at the start was paid this year.'),
          err(answer - 2 * capitalised, 'Deducted the capitalised interest.', 'It is not inside the finance costs, so it is added.'),
          err(answer + capitalised, 'Added the capitalised interest twice.', 'It was paid once.'),
        ],
      };
    },
    check: (q) => after(q, '2026-27 are') + grab(q, /Interest of ₹ ([\d,]+) on a loan/) - rise(q, 'Interest accrued on all loans'),
  }),
);

const taxSplit = twoMarks(
  figureTemplate({
    id: 'A76.operating-cash-when-tax-is-split',
    conceptId: 'c3',
    difficulty: 'medium',
    format: RUPEES,
    build(rng) {
      const generated = rng.step(20_00_000, 40_00_000, 1_00_000);
      const onLand = rng.step(1_00_000, 3_00_000, 20_000);
      const rest = rng.step(4_00_000, 8_00_000, 50_000);
      const total = onLand + rest;
      const answer = generated - rest;
      return {
        text: `Cash generated from operations of ${pickCompany(rng)} is ${r(generated)}. It paid income tax of ${r(total)} in 2026-27. The assessment shows that ${r(onLand)} of this is tax on the gain from selling land. AS 3 applies. What is the net cash from operating activities?`,
        hints: ['Can a part of the tax be linked to a deal of another group?'],
        working: [
          { title: 'Operating part of the tax', text: `${r(total)} − ${r(onLand)} = ${r(rest)}` },
          { title: 'Net cash', text: `${r(generated)} − ${r(rest)} = ${r(answer)}` },
        ],
        explanation: `The tax of ${r(onLand)} is shown under investing, with the sale of the land. The total tax paid is disclosed as well.`,
        answer,
        errors: [
          err(generated - total, 'Kept all the tax under operating.', 'Tax that can be specifically identified with the sale of land goes with it.', true),
          err(generated - total - onLand, 'Deducted the tax on the land twice.', 'It is a part of the total tax, and it belongs to investing.'),
          err(generated - onLand, 'Deducted the wrong part.', 'This part belongs to investing.'),
          err(generated, 'Left out the tax.', 'Tax on trading profit is an operating payment.'),
          err(answer + 2 * onLand, 'Added the tax on the land.', 'It is a payment, and it belongs to investing.'),
        ],
      };
    },
    check: (q) => grab(q, /is ₹ ([\d,]+)\. It paid/) - (after(q, 'income tax of') - grab(q, /shows that ₹ ([\d,]+)/)),
  }),
);

const landSold = twoMarks(
  figureTemplate({
    id: 'A76.net-receipt-from-land-sold',
    conceptId: 'c4',
    difficulty: 'complex',
    format: RUPEES,
    build(rng) {
      const price = rng.step(40_00_000, 80_00_000, 1_00_000);
      const cost = rng.step(20_00_000, 35_00_000, 1_00_000);
      const due = rng.step(5_00_000, 12_00_000, 50_000);
      const broker = rng.step(40_000, 1_50_000, 10_000);
      const tax = rng.step(1_50_000, 4_00_000, 25_000);
      const answer = price - due - broker - tax;
      if (new Set([due, broker, tax]).size < 3) return null;
      return {
        text: `In 2026-27 ${pickCompany(rng)}, a maker of furniture, sold land for ${r(price)}. The land had cost ${r(cost)}. The buyer still owes ${r(due)} at the year-end. The company paid ${r(broker)} to a broker for this sale, and ${r(tax)} as tax, identified in the assessment as tax on this gain. What is the net cash from this sale, under investing activities?`,
        hints: ['Start with what the buyer has paid. Which two payments belong to the same deal?'],
        working: [
          { title: 'Received from the buyer', text: `${r(price)} − ${r(due)} = ${r(price - due)}` },
          { title: 'Net cash', text: `${r(price - due)} − ${r(broker)} − ${r(tax)} = ${r(answer)}` },
        ],
        explanation: 'The cost of the land and the gain do not matter here. In the statement the receipt and the tax stand on separate lines.',
        answer,
        errors: [
          err(answer + tax, 'Left the tax under operating.', 'It can be linked to this sale, so it is investing.', true),
          err(answer + due, 'Took the whole price as received.', 'The buyer has not paid all of it yet.'),
          err(answer + broker, 'Left out the broker.', 'The payment was made for this sale.'),
          err(price - cost - broker - tax, 'Started from the gain.', 'The flow is the money received and not the profit.'),
          err(answer - due, 'Deducted the sum due twice.', 'It is missing from the receipt once.'),
        ].filter((e) => e.value > 0),
      };
    },
    check: (q) => after(q, 'sold land for') - after(q, 'still owes') - grab(q, /paid ₹ ([\d,]+) to a broker/) - grab(q, /and ₹ ([\d,]+) as tax/),
  }),
);

// ---------------------------------------------------------------- c4: deals that split

const insurance = twoMarks(
  figureTemplate({
    id: 'A76.insurance-claims-after-a-flood',
    conceptId: 'c4',
    difficulty: 'easy',
    format: RUPEES,
    build(rng) {
      const stock = rng.step(3_00_000, 9_00_000, 50_000);
      const shed = rng.step(5_00_000, 12_00_000, 60_000);
      const machine = rng.step(2_00_000, 6_00_000, 40_000);
      const material = rng.step(1_00_000, 3_00_000, 25_000);
      const answer = shed + machine;
      if (new Set([stock, shed, machine, material]).size < 4 || stock + material === answer) return null;
      return {
        text: `A rare flood damaged a factory of ${pickCompany(rng)}. The insurer paid these claims in 2026-27, and the company treats them as extraordinary under AS 3. How much is shown as an extraordinary item under **investing** activities?`,
        tables: [{ head: ['Claim for', 'Received'], rows: [['Finished goods', r(stock)], ['Shed', r(shed)], ['Machines', r(machine)], ['Raw materials', r(material)]] }],
        hints: ['What did each claim replace: goods of trade or long-term assets?'],
        working: [
          { title: 'Long-term assets', text: `${r(shed)} + ${r(machine)} = ${r(answer)}` },
          { title: 'Under operating', text: `Claims for finished goods and raw materials: ${r(stock)} + ${r(material)} = ${r(stock + material)}` },
        ],
        explanation: 'Extraordinary items have no group of their own. Each one is disclosed separately in the group to which it belongs.',
        answer,
        errors: [
          err(answer + stock + material, 'Put all the claims into one group.', 'Claims for goods replace stock in trade, so they are operating.', true),
          err(stock + material, 'Chose the claims for goods.', 'These are operating receipts.'),
          err(shed, 'Left out the machines.', 'Machines are long-term assets as well.'),
          err(machine, 'Left out the shed.', 'A shed is a long-term asset as well.'),
          err(answer + material, 'Added the raw materials.', 'They are bought for use in making goods for sale.'),
        ],
      };
    },
    check: (q) => {
      const g = (label: string) => readUsd(q.prompt.tables?.[0]?.rows.find((x) => x[0] === label)?.[1]?.replace('₹ ', ''));
      return g('Shed') + g('Machines');
    },
  }),
);

const lease = twoMarks(
  figureTemplate({
    id: 'A76.lease-liability-repaid',
    conceptId: 'c4',
    difficulty: 'medium',
    format: RUPEES,
    build(rng) {
      const open = rng.step(20_00_000, 50_00_000, 1_00_000);
      const pct = rng.pick([8, 9, 10, 12]);
      const interest = (open * pct) / 100;
      const principal = rng.step(3_00_000, 7_00_000, 50_000);
      const paid = interest + principal;
      const short = rng.step(60_000, 2_00_000, 10_000);
      if (interest === principal || short === interest) return null;
      return {
        text: `${pickCompany(rng)} makes shoes and follows Ind AS. Its lease liability for a factory was ${r(open)} on 1 April 2026, at ${pct}% interest a year. It paid the year’s instalment of ${r(paid)} on 31 March 2027. It also paid ${r(short)} as rent for a store hired for six months, which is not in the lease liability. How much is shown as **principal** of lease liabilities repaid, under financing activities?`,
        hints: ['Work out the interest of one year on the opening liability. What is left of the instalment?'],
        working: [
          { title: 'Interest', text: `${pct}% of ${r(open)} = ${r(interest)}` },
          { title: 'Principal', text: `${r(paid)} − ${r(interest)} = ${r(principal)}` },
          { title: 'The store', text: `${r(short)}, a short-term lease outside the lease liability: operating` },
        ],
        explanation: 'For this company the interest part is financing too, on a line of its own. Rent of a short-term lease that is charged to profit is operating.',
        answer: principal,
        errors: [
          err(paid, 'Took the whole instalment as principal.', 'A part of it is interest, which is shown separately.', true),
          err(principal + short, 'Added the rent of the store.', 'The store is not in the lease liability, so its rent is operating.'),
          err(interest, 'Gave the interest.', 'It is the other part of the instalment.'),
          err(Math.abs(principal - short), 'Deducted the rent of the store.', 'It is a separate payment and no part of the instalment.'),
          err(Math.abs(principal - interest), 'Deducted the interest twice.', 'It is taken out of the instalment once.'),
        ].filter((e) => e.value > 0),
      };
    },
    check: (q) => after(q, 'instalment of') - (after(q, 'factory was') * grab(q, /at (\d+)% interest/)) / 100,
  }),
);

// ---------------------------------------------------------------- c5: deals partly without cash

const building = twoMarks(
  figureTemplate({
    id: 'A76.building-paid-in-three-ways',
    conceptId: 'c5',
    difficulty: 'easy',
    format: RUPEES,
    build(rng) {
      const cash = rng.step(6_00_000, 15_00_000, 50_000);
      const loan = rng.step(10_00_000, 20_00_000, 1_00_000);
      const shares = 10_000 * rng.int(2, 5);
      const each = rng.pick([12, 15, 18, 20, 25]);
      const price = cash + loan + shares * each;
      const answer = cash;
      if (cash === loan) return null;
      return {
        text: `${pickCompany(rng)} bought a building for ${r(price)}. It took over the seller’s bank loan of ${r(loan)} on the building, issued ${nos(shares)} equity shares of ₹ 10 each at ${rate(each)} a share to the seller, and paid the rest in cash. What payment does its cash flow statement show under investing activities?`,
        hints: ['Which of the three parts left the bank account?'],
        working: [
          { title: 'Paid in shares', text: `${nos(shares)} × ${rate(each)} = ${r(shares * each)}` },
          { title: 'Paid in cash', text: `${r(price)} − ${r(loan)} − ${r(shares * each)} = ${r(answer)}` },
        ],
        explanation: 'The loan taken over and the shares moved no cash. They are described outside the statement.',
        answer,
        errors: [
          err(cash + loan, 'Took the loan taken over as cash paid.', 'The company now owes the bank. It has paid nothing on the loan yet.', true),
          err(price, 'Took the whole price as paid.', 'Only one of the three parts was cash.'),
          err(cash + shares * each, 'Took the shares as cash paid.', 'Shares were given and no money.'),
          err(price - loan - shares * 10, 'Valued the shares at face value.', 'They were issued at a premium, which also paid for the building.'),
          err(Math.max(cash - shares * (each - 10), 1), 'Deducted the premium twice.', 'It is already in the issue price.'),
        ].filter((e) => e.value > 1),
      };
    },
    check: (q) => after(q, 'building for') - after(q, 'bank loan of') - grab(q, /issued ([\d,]+) equity/) * grab(q, /each at ₹ (\d+) a share/),
  }),
);

const subsidiary = twoMarks(
  figureTemplate({
    id: 'A76.subsidiary-bought-net-of-its-cash',
    conceptId: 'c5',
    difficulty: 'complex',
    format: RUPEES,
    build(rng) {
      const cashPart = rng.step(30_00_000, 60_00_000, 2_00_000);
      const shares = rng.step(10_00_000, 25_00_000, 1_00_000);
      const later = rng.step(4_00_000, 9_00_000, 50_000);
      const bank = rng.step(2_00_000, 8_00_000, 40_000);
      const total = cashPart + shares + later;
      const answer = cashPart - bank;
      if (later === bank) return null;
      return {
        text: `${pickCompany(rng)}, which follows Ind AS, gained control of another company in 2026-27 at a price of ${r(total)}. It gave shares worth ${r(shares)}, owes ${r(later)} until June 2027, and paid the rest in cash. The new subsidiary had ${r(bank)} in its bank account on that day. In the **consolidated** cash flow statement, what sum is shown under investing for gaining control?`,
        hints: ['How much cash left the group, and how much came into it on the same day?'],
        working: [
          { title: 'Paid in cash', text: `${r(total)} − ${r(shares)} − ${r(later)} = ${r(cashPart)}` },
          { title: 'Less cash taken over', text: `${r(cashPart)} − ${r(bank)} = ${r(answer)}` },
        ],
        explanation: 'Ind AS 7 shows the payment net of the cash that came with the subsidiary. The notes give the total price and the part paid in cash.',
        answer,
        errors: [
          err(cashPart, 'Overlooked the cash of the subsidiary.', 'It belongs to the group from that day, so the net payment is lower.', true),
          err(answer + later, 'Took the sum still owed as paid.', 'It will be a payment of the next year.'),
          err(answer + shares, 'Took the shares as cash.', 'Shares were given and no money.'),
          err(cashPart + bank, 'Added the cash of the subsidiary.', 'It came into the group and did not leave it.'),
          err(answer - later, 'Deducted the sum still owed twice.', 'It is already left out of the cash paid.'),
        ].filter((e) => e.value > 0),
      };
    },
    check: (q) => after(q, 'price of') - after(q, 'shares worth') - after(q, 'owes') - after(q, 'subsidiary had'),
  }),
);

// ---------------------------------------------------------------- c6: foreign currency

const exportMoney = twoMarks(
  figureTemplate({
    id: 'A76.export-money-received',
    conceptId: 'c6',
    difficulty: 'easy',
    format: RUPEES,
    build(rng) {
      const dollars = 1000 * rng.int(8, 40);
      const [sale, close] = [rng.int(84, 92), rng.int(84, 92)];
      const paid = rng.int(84, 92);
      const part = rng.pick([0.5, 0.6, 0.75, 0.8]);
      const got = dollars * part;
      if (new Set([sale, close, paid]).size < 3) return null;
      const answer = got * paid;
      return {
        text: `In December 2026 ${pickCompany(rng)} exported goods for ${usd(dollars)}, when the rate was ${rate(sale)} a dollar. The customer paid ${usd(got)} in February 2027 at ${rate(paid)}. The rest is still due on 31 March 2027, when the rate is ${rate(close)}. What does the cash flow statement for 2026-27 show as received from this customer?`,
        hints: ['Take the dollars that came in, at the rate of the day on which they came in.'],
        working: [{ title: 'Received', text: `${usd(got)} × ${rate(paid)} = ${r(answer)}` }],
        explanation: 'AS 3 and Ind AS 7 record a flow in foreign currency at the rate of its own day. What is still due has brought no cash.',
        answer,
        errors: [
          err(got * sale, 'Used the rate of the day of sale.', 'Revenue is recorded at that rate, but the money came in later at another one.', true),
          err(got * close, 'Used the closing rate.', 'It serves for the sum still due and not for the receipt.'),
          err(dollars * paid, 'Took the whole invoice as received.', 'A part of it is still due.'),
          err((dollars - got) * close, 'Gave the sum still due.', 'This is a receivable and no receipt.'),
          err(dollars * sale, 'Gave the revenue.', 'Revenue and receipt differ in dollars and in rate.'),
        ],
      };
    },
    check: (q) => readUsd(/paid US \$ ([\d,]+)/.exec(q.prompt.text)?.[1]) * grab(q, /February 2027 at ₹ (\d+)/),
  }),
);

const dollarAccount = twoMarks(
  figureTemplate({
    id: 'A76.effect-of-rates-on-a-dollar-account',
    conceptId: 'c6',
    difficulty: 'complex',
    format: RUPEES,
    build(rng) {
      const [open, came, went] = [1000 * rng.int(10, 30), 1000 * rng.int(10, 40), 1000 * rng.int(5, 30)];
      const up = rng.bool() ? 1 : -1;
      const r0 = rng.int(85, 89);
      const r1 = r0 + up * rng.int(1, 2);
      const r2 = r1 + up * rng.int(1, 2);
      const r3 = r2 + up * rng.int(1, 2);
      const close = open + came - went;
      const effect = close * r3 - (open * r0 + came * r1 - went * r2);
      if (close < 5000 || effect * up < 10_000 || came === went) return null;
      const answer = Math.abs(effect);
      const a = (n: number) => Math.abs(n);
      return {
        text: `${pickCompany(rng)} holds an account in US dollars. On 1 April 2026 it had ${usd(open)}, at ${rate(r0)} a dollar. In August ${usd(came)} came in at ${rate(r1)}, and in December ${usd(went)} went out at ${rate(r2)}. On 31 March 2027 the rate is ${rate(r3)}. By how much did new exchange rates ${up > 0 ? 'raise' : 'lower'} the rupee value of this cash, the figure shown after the three groups?`,
        hints: ['Find the closing dollars at the closing rate. Compare this with opening balance plus receipts less payments, each at its own rate.'],
        working: [
          { title: 'Closing balance', text: `${usd(close)} × ${rate(r3)} = ${r(close * r3)}` },
          { title: 'Explained by flows', text: `${r(open * r0)} + ${r(came * r1)} − ${r(went * r2)} = ${r(open * r0 + came * r1 - went * r2)}` },
          { title: 'Effect of the rates', text: `The ${up > 0 ? 'rise' : 'fall'} is ${r(answer)}` },
        ],
        explanation: 'Receipts and payments stand in their groups at the rates of their own days. What is left is the effect of the rates.',
        answer,
        errors: [
          err(a(open * (r3 - r0)), 'Restated only the opening dollars.', 'Dollars that came in and went out during the year also changed in value while they were held.', true),
          err(a(close * (r3 - r0)), 'Took the whole closing balance as held all year.', 'A part of it came in later, at another rate.'),
          err(a(close * (r3 - r2)), 'Counted only the last change of the rate.', 'The rate changed three times during the year.'),
          err(a(close * r3 - open * r0), 'Took the whole change in the rupee balance.', 'Most of it comes from receipts and payments.'),
          err(a(effect + 2 * went * (r3 - r2)), 'Took the payment the wrong way.', 'Dollars paid out were not held until the year-end.'),
          err(a(effect - came * (r3 - r1)), 'Left out the dollars received in August.', 'They were held while the rate changed.'),
        ].filter((e) => e.value > 0),
      };
    },
    check: (q) => {
      const t = q.prompt.text;
      const d = [...t.matchAll(/US \$ ([\d,]+)/g)].map((m) => readUsd(m[1])) as [number, number, number];
      const x = [...t.matchAll(/₹ (\d+)/g)].map((m) => Number(m[1])) as [number, number, number, number];
      // Dollars held in each stretch, times the change of the rate after it.
      return Math.abs(d[0] * (x[1] - x[0]) + (d[0] + d[1]) * (x[2] - x[1]) + (d[0] + d[1] - d[2]) * (x[3] - x[2]));
    },
  }),
);

const unrealised = twoMarks(
  figureTemplate({
    id: 'A76.profit-cleared-of-exchange-differences',
    conceptId: 'c6',
    difficulty: 'complex',
    format: RUPEES,
    build(rng) {
      const profit = rng.step(15_00_000, 30_00_000, 1_00_000);
      const dep = rng.step(3_00_000, 6_00_000, 30_000);
      const loan = rng.step(80_000, 2_40_000, 20_000);
      const cash = rng.step(20_000, 70_000, 10_000);
      const real = rng.step(30_000, 90_000, 15_000);
      const answer = profit + dep + loan - cash;
      if (new Set([loan, cash, real]).size < 3) return null;
      return {
        text: `Net profit before tax of ${pickCompany(rng)} is ${r(profit)}, after depreciation of ${r(dep)}. It bears a loss of ${r(loan)} from restating a dollar loan at the closing rate. It includes a gain of ${r(cash)} from restating dollars held in the bank, and a gain of ${r(real)} on dollars received from an export customer during the year. What is the operating profit before working capital changes?`,
        hints: ['Which of the three exchange differences came in or went out as cash from customers?'],
        working: [
          { title: 'Added', text: `Depreciation ${r(dep)}, and the unrealised loss on the loan ${r(loan)}` },
          { title: 'Taken off', text: `The gain on dollars held, ${r(cash)}. It is shown after the three groups` },
          { title: 'Left alone', text: `The gain of ${r(real)}, which was received from a customer` },
          { title: 'Result', text: `${r(profit)} + ${r(dep)} + ${r(loan)} − ${r(cash)} = ${r(answer)}` },
        ],
        explanation: 'Unrealised differences are no flows. A gain that was received with the money of a customer is part of operating cash.',
        answer,
        errors: [
          err(answer + cash, 'Left the gain on dollars held in the profit.', 'It would then count twice: here, and on the line for exchange rates after the three groups.', true),
          err(answer - real, 'Took off the gain received from the customer.', 'This gain came in as cash with an operating receipt.'),
          err(answer - loan, 'Left out the loss on the loan.', 'It lowered the profit without any payment.'),
          err(answer - 2 * loan, 'Took off the loss on the loan.', 'A loss has lowered the profit, so it is added back.'),
          err(answer + real, 'Added the gain received from the customer.', 'It is already in the profit.'),
        ],
      };
    },
    check: (q) => grab(q, /is ₹ ([\d,]+), after/) + after(q, 'depreciation of') + after(q, 'loss of') - after(q, 'includes a gain of'),
  }),
);

// ---------------------------------------------------------------- c7: what Ind AS 7 adds

const borrowings = twoMarks(
  figureTemplate({
    id: 'A76.borrowings-explained',
    conceptId: 'c7',
    difficulty: 'medium',
    format: RUPEES,
    build(rng) {
      const open = rng.step(40_00_000, 80_00_000, 1_00_000);
      const taken = rng.step(10_00_000, 25_00_000, 1_00_000);
      const repaid = rng.step(8_00_000, 20_00_000, 50_000);
      const exchange = rng.step(50_000, 2_00_000, 25_000);
      const converted = rng.step(3_00_000, 8_00_000, 50_000);
      const close = open + taken + exchange - converted - repaid;
      if (new Set([taken, repaid, converted]).size < 3 || close === open) return null;
      return {
        text: `${pickCompany(rng)} prepares the note of Ind AS 7 on changes in liabilities from financing. In 2026-27 it took new loans of ${r(taken)} in cash. A lender turned loans of ${r(converted)} into equity shares. A weaker rupee raised its dollar loan by ${r(exchange)}. From the balances below, how much was repaid in cash?`,
        tables: twoYears([['Borrowings', open, close]]),
        hints: ['Go from the opening to the closing balance. Two of the changes moved no cash.'],
        working: [
          { title: 'Without repayment', text: `${r(open)} + ${r(taken)} + ${r(exchange)} − ${r(converted)} = ${r(open + taken + exchange - converted)}` },
          { title: 'Repaid', text: `${r(open + taken + exchange - converted)} − ${r(close)} = ${r(repaid)}` },
        ],
        explanation: 'The note keeps changes from cash flows apart from those without cash, such as conversions and exchange differences.',
        answer: repaid,
        errors: [
          err(repaid + converted, 'Took the converted loans as repaid.', 'The lender received shares and no cash.', true),
          err(repaid - exchange, 'Left out the exchange difference.', 'It raised the balance, so more was repaid than the other figures show.'),
          err(repaid - 2 * exchange, 'Deducted the exchange difference.', 'A weaker rupee makes a dollar loan larger in rupees.'),
          err(Math.abs(repaid - taken), 'Set new loans off against repayments.', 'Both are shown gross in the financing group.'),
          err(repaid + converted - exchange, 'Overlooked both changes without cash.', 'The note is there to show them.'),
        ].filter((e) => e.value > 0),
      };
    },
    check: (q) => after(q, 'new loans of') + after(q, 'dollar loan by') - after(q, 'turned loans of') + before(q, 'Borrowings') - now(q, 'Borrowings'),
  }),
);

const overdraft = twoMarks(
  figureTemplate({
    id: 'A76.rise-in-cash-with-an-overdraft',
    conceptId: 'c7',
    difficulty: 'medium',
    format: RUPEES,
    build(rng) {
      const x = (lo: number, hi: number, st: number) => rng.step(lo, hi, st);
      const [c0, c1] = [x(2_00_000, 5_00_000, 20_000), x(3_00_000, 8_00_000, 20_000)];
      const [b0, b1] = [x(1_00_000, 3_00_000, 25_000), x(1_00_000, 4_00_000, 25_000)];
      const [o0, o1] = [x(1_00_000, 4_00_000, 15_000), x(60_000, 4_00_000, 15_000)];
      const [f0, f1] = [x(2_00_000, 5_00_000, 50_000), x(2_00_000, 7_00_000, 50_000)];
      const answer = c1 - c0 + (b1 - b0) - (o1 - o0);
      const plain = c1 - c0 + b1 - b0;
      if (answer < 60_000 || plain < 40_000 || o0 === o1 || f1 <= f0 || b0 === b1 || c1 - c0 - (o1 - o0) <= 0) return null;
      return {
        text: `${pickCompany(rng)} follows Ind AS 7. Its overdraft is repayable on demand, swings between a credit and a debit balance, and is a regular part of how it manages cash. From the balances below, what is the net **rise** in cash and cash equivalents that its statement for 2026-27 explains?`,
        tables: twoYears([['Balance with bank', c0, c1], ['Treasury bills bought with 60 days to run', b0, b1], ['Bank deposit made for two years', f0, f1], ['Overdraft with another bank', o0, o1]]),
        hints: ['Which of the four lines are cash or cash equivalents for this company? One of them is deducted.'],
        working: [
          { title: '31 March 2026', text: `${r(c0)} + ${r(b0)} − ${r(o0)} = ${c0 + b0 - o0 < 0 ? `− ${r(o0 - c0 - b0)}` : r(c0 + b0 - o0)}` },
          { title: '31 March 2027', text: `${r(c1)} + ${r(b1)} − ${r(o1)} = ${c1 + b1 - o1 < 0 ? `− ${r(o1 - c1 - b1)}` : r(c1 + b1 - o1)}` },
          { title: 'Net rise', text: r(answer) },
        ],
        explanation: 'Under Ind AS 7 such an overdraft is a part of cash and cash equivalents. In the Balance Sheet it stays among current borrowings.',
        answer,
        errors: [
          err(plain, 'Left out the overdraft.', 'For this company it is a part of managing cash, so it is deducted from cash.', true),
          err(answer + f1 - f0, 'Added the deposit for two years.', 'Its maturity is too long for a cash equivalent.'),
          err(answer + 2 * (o1 - o0), 'Took the change in the overdraft the wrong way.', 'A larger overdraft means less cash.'),
          err(answer - (b1 - b0), 'Left out the treasury bills.', 'With 60 days to run when bought, they are cash equivalents.'),
        ].filter((e) => e.value > 0),
      };
    },
    check: (q) => rise(q, 'Balance with bank') + rise(q, 'Treasury bills bought with 60 days to run') - rise(q, 'Overdraft with another bank'),
  }),
);

export const figureTemplates: Template[] = [investingPayments, interestPaid, taxSplit, landSold, insurance, lease, building, subsidiary, exportMoney, dollarAccount, unrealised, borrowings, overdraft];
