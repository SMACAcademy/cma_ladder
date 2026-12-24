/**
 * A53 figure templates: agreeing the two current accounts, dealings between branches, incorporation, combined accounts with goods
 * above cost, and the trial balance of a foreign branch. Each `check` works the figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { costIn, loadIn } from '@/engine/accounting/branch';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import { signedErrors } from '../C/C22.shared';
import { RUPEES, amounts, computedTextTemplate, err, figureTemplate, money, percents, rupees, val } from '../C/costing.shared';
import { drawPrice, loadShare, pickOffice, pickTerms, pickTown, pickTowns, twoMarks, whole } from './A52.shared';

const share = (q: McqQuestion): number => loadShare([q.prompt.text, ...q.conventions].join(' '));
const n4 = (q: McqQuestion) => amounts(q) as [number, number, number, number, number, number];

// ---------------------------------------------------------------- c2: shared items

const branchBalance = figureTemplate({
  id: 'A53.balance-of-the-branch-account',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const open = rng.step(80_000, 1_60_000, 1000);
    const [sent, back, paid, local] = [rng.step(1_50_000, 3_00_000, 1000), rng.step(4000, 14_000, 500), rng.step(12_000, 40_000, 500), rng.step(20_000, 70_000, 500)];
    const remitted = rng.step(1_20_000, 3_20_000, 1000);
    const answer = open + sent - back + paid - remitted;
    if (answer < 60_000) return null;
    return {
      text: `${pickOffice(rng)} has an independent branch in ${pickTown(rng)}. What is the debit balance of the Branch Account in the head office’s books on 31 March 2027?`,
      tables: [money([['Branch Account on 1 April 2026, debit balance', open], ['Goods sent to the branch', sent], ['Goods returned by the branch', back], ['Branch rent paid by the head office', paid], ['Goods bought by the branch from local suppliers', local], ['Cash sent by the branch to the head office', remitted]])],
      conventions: ['Nothing was in transit at the year-end.'],
      hints: ['Debit what the branch has received, and credit what it has given.'],
      working: [
        { title: 'Debits', text: `${rupees(open)} + ${rupees(sent)} + ${rupees(paid)} = ${rupees(open + sent + paid)}` },
        { title: 'Credits', text: `${rupees(back)} + ${rupees(remitted)} = ${rupees(back + remitted)}` },
        { title: 'Balance', text: rupees(answer) },
      ],
      explanation: 'Goods that the branch buys from outsiders are a matter between it and its suppliers. They stay out of the Branch Account.',
      answer,
      errors: [
        err(answer - paid, 'Left out the rent paid for the branch.', 'The branch has had the benefit of this payment.', true),
        err(answer + 2 * back, 'Added the goods returned.', 'The branch has given them back.'),
        err(answer + local, 'Added the goods bought from local suppliers.', 'The head office has taken no part in that purchase.'),
        err(answer - 2 * paid, 'Credited the rent paid for the branch.', 'It is a debit, like cash sent to the branch.'),
        err(answer + back, 'Left out the goods returned.', 'They reduce what the branch has to answer for.'),
      ],
    };
  },
  check: (q) => val(q, 'Branch Account on 1 April 2026, debit balance') + val(q, 'Goods sent to the branch') - val(q, 'Goods returned by the branch') + val(q, 'Branch rent paid by the head office') - val(q, 'Cash sent by the branch to the head office'),
});

const depreciation = figureTemplate({
  id: 'A53.depreciation-passed-on-to-the-branch',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [machines, furniture, added] = [rng.step(80_000, 2_40_000, 4000), rng.step(20_000, 80_000, 4000), rng.step(24_000, 80_000, 4000)];
    const [a, b] = [rng.pick([10, 15, 20]), rng.pick([5, 10, 15])];
    const months = rng.pick([3, 6, 9]);
    const on = { 3: '1 January 2027', 6: '1 October 2026', 9: '1 July 2026' }[months];
    if (a === b) return null;
    const [m, f] = [(machines * a) / 100, (furniture * b) / 100];
    const extra = (added * a * months) / 1200;
    const answer = m + f + extra;
    if (!whole(answer) || !whole(extra)) return null;
    return {
      text: `The head office of ${pickOffice(rng)} keeps the accounts of all fixed assets of its ${pickTown(rng)} branch. On 1 April 2026 branch machinery stood at ${rupees(machines)} and branch furniture at ${rupees(furniture)}. On ${on} the branch bought another machine for ${rupees(added)}. Depreciation is ${a}% a year on machinery and ${b}% a year on furniture. How much is debited to the Branch Account for depreciation of the year ended 31 March 2027?`,
      conventions: ['Depreciation is charged from the day of purchase.'],
      hints: ['Three assets, three periods.'],
      working: [
        { title: 'Machinery of 1 April', text: `${rupees(machines)} × ${a}% = ${rupees(m)}` },
        { title: 'New machine', text: `${rupees(added)} × ${a}% × ${months} ÷ 12 = ${rupees(extra)}` },
        { title: 'Furniture', text: `${rupees(furniture)} × ${b}% = ${rupees(f)}` },
        { title: 'Total', text: rupees(answer) },
      ],
      explanation: 'The assets are written down where they stand, in the head office’s books. The branch uses them, so the whole expense is passed on to it.',
      answer,
      errors: [
        err(m + f, 'Left out the new machine.', 'The branch bought it, but it stands in the same books as the other assets.', true),
        err(m + f + (added * a) / 100, 'Charged a full year on the new machine.', 'It was in use for only a part of the year.'),
        err(m + extra, 'Left out the furniture.', 'The branch uses it as well.'),
        err(((machines + furniture) * a) / 100 + extra, `Charged ${a}% on the furniture.`, 'Furniture has a rate of its own.'),
        err(((machines + furniture) * b) / 100 + (added * b * months) / 1200, `Charged ${b}% on the machinery.`, 'That is the rate for furniture.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check(q) {
    const [machines, furniture, added] = n4(q);
    const [a, b] = percents(q) as [number, number];
    const months = q.prompt.text.includes('1 January 2027') ? 3 : q.prompt.text.includes('1 October 2026') ? 6 : 9;
    return (a / 100) * (machines + (added * months) / 12) + (b / 100) * furniture;
  },
});

const officeCosts = figureTemplate({
  id: 'A53.share-of-head-office-costs',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [p, r] = pickTowns(rng, 2) as [string, string];
    const [a, b, c] = [rng.int(3, 9), rng.int(2, 7), rng.int(2, 7)];
    const lakh = rng.pick([50_000, 1_00_000]);
    const total = a + b + c;
    const shared = total * rng.step(3000, 9000, 500);
    const own = rng.step(8000, 30_000, 1000);
    const answer = (shared * b) / total;
    if (b === c || (shared * b) % (b + c) !== 0) return null;
    return {
      text: `${pickOffice(rng)} has independent branches in ${p} and ${r}. The head office spent ${rupees(shared + own)} on its general office in the year. Of this, ${rupees(own)} was for advertising its own shop. The rest served the whole business and is shared in proportion to sales. How much is the ${p} branch charged?`,
      tables: [money([['Sales of the head office’s own shop', a * lakh], [`Sales of the ${p} branch`, b * lakh], [`Sales of the ${r} branch`, c * lakh]])],
      hints: ['Take out what served one place only. Then share among all the places that were served.'],
      working: [
        { title: 'Costs to share', text: `${rupees(shared + own)} − ${rupees(own)} = ${rupees(shared)}` },
        { title: 'Share', text: `${b} ÷ ${total} of the sales` },
        { title: 'Charge', text: `${rupees(shared)} × ${b} ÷ ${total} = ${rupees(answer)}` },
      ],
      explanation: 'The shop of the head office used the general office as well, so it bears a share too. The Branch Account is debited and the costs are credited.',
      answer,
      errors: [
        err((shared * b) / (b + c), 'Shared the costs between the two branches only.', 'The shop of the head office was served too.', true),
        err(((shared + own) * b) / total, 'Shared the advertising as well.', 'It served only the shop of the head office.'),
        err(shared / 3, 'Split the costs equally.', 'The question gives sales as the basis.'),
        err((shared * c) / total, `Found the share of the ${r} branch.`, 'Read the name again.'),
        err((shared * a) / total, 'Found the share that stays with the head office.', 'That part is not charged to any branch.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check(q) {
    const [all, own] = n4(q);
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((x) => Number((x[1] ?? '').replace(/[₹ ,]/g, '')));
    return ((all - own) * (rows[1] as number)) / rows.reduce((s, x) => s + x, 0);
  },
});

// ---------------------------------------------------------------- c3: agreeing the two accounts

const cashTransit = figureTemplate({
  id: 'A53.cash-in-transit-from-two-balances',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const branch = rng.step(1_20_000, 3_00_000, 500);
    const [goods, answer, got] = [rng.step(8000, 36_000, 500), rng.step(10_000, 45_000, 500), rng.step(4000, 24_000, 500)];
    const office = branch + goods + answer - got;
    if (goods === got || Math.abs(answer - goods) < 1000) return null;
    return {
      text: `On 31 March 2027 the Branch Account in the head office’s books had a debit balance of ${rupees(office)}. The Head Office Account in the branch’s books had a credit balance of ${rupees(branch)}. Goods of ${rupees(goods)} sent by the head office had not reached the branch. The head office had received ${rupees(got)} from a customer of the branch, and the branch had not recorded this. The rest of the difference was a cheque of the branch that was still on its way. What was the amount of the cheque?`,
      hints: ['Correct both balances for what you know. The cheque closes the gap.'],
      working: [
        { title: 'Branch’s books, after the customer’s payment', text: `${rupees(branch)} − ${rupees(got)} = ${rupees(branch - got)}` },
        { title: 'Head office’s books, after the goods in transit', text: `${rupees(office)} − ${rupees(goods)} = ${rupees(office - goods)}` },
        { title: 'Cheque in transit', text: `${rupees(office - goods)} − ${rupees(branch - got)} = ${rupees(answer)}` },
      ],
      explanation: 'Goods and cash in transit make the head office’s figure the higher one. The payment by the customer works the other way, as only the head office has credited it.',
      answer,
      errors: [
        err(office - branch - goods, 'Left out the payment by the customer.', 'The branch still shows a debt that the head office has collected.', true),
        err(answer - 2 * got, 'Moved the customer’s payment the wrong way.', 'It lowers the balance in the branch’s books.'),
        err(answer + goods, 'Left out the goods in transit.', 'The branch has not credited them yet.'),
        err(office - branch, 'Took the whole difference as the cheque.', 'Two other items are part of it.'),
      ],
    };
  },
  check(q) {
    const [office, branch, goods, got] = n4(q);
    return office - goods - (branch - got);
  },
});

const agreed = figureTemplate({
  id: 'A53.head-office-account-after-adjustments',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const start = rng.step(1_40_000, 3_20_000, 500);
    const [dep, charge, got, goods] = [rng.step(6000, 18_000, 500), rng.step(5000, 20_000, 500), rng.step(6000, 26_000, 500), rng.step(8000, 30_000, 500)];
    const answer = start + dep + charge - got;
    if (new Set([dep, charge, got, goods]).size < 4 || Math.abs(dep + charge - got) < 1000) return null;
    return {
      text: `On 31 March 2027 the Head Office Account in the books of the ${pickTown(rng)} branch of ${pickOffice(rng)} has a credit balance of ${rupees(start)}. These items have still to be dealt with: depreciation of ${rupees(dep)} on branch assets that stand in the head office’s books; a share of office costs of ${rupees(charge)} charged by the head office; ${rupees(got)} received by the head office from a customer of the branch; and goods of ${rupees(goods)} sent by the head office that are still on the road. What is the credit balance after the entries of the branch?`,
      conventions: ['Goods in transit are adjusted in the books of the head office.'],
      hints: ['For each item ask whether the branch owes more or less, and whether it is for the branch to enter.'],
      working: [
        { title: 'Added', text: `${rupees(dep)} + ${rupees(charge)} = ${rupees(dep + charge)}` },
        { title: 'Deducted', text: rupees(got) },
        { title: 'Balance', text: `${rupees(start)} + ${rupees(dep + charge)} − ${rupees(got)} = ${rupees(answer)}` },
      ],
      explanation: 'The branch owes more for the depreciation and the charge, and less for the money collected from its customer. The goods are adjusted on the other side.',
      answer,
      errors: [
        err(answer + 2 * got, 'Added the money received from the customer.', 'The head office has collected a debt of the branch, so the branch owes less.', true),
        err(answer - dep, 'Left out the depreciation.', 'The branch uses the assets and bears the expense.'),
        err(answer + goods, 'Added the goods on the road as well.', 'They are adjusted in the other set of books.'),
        err(answer - 2 * charge, 'Deducted the share of office costs.', 'The branch owes more for it.'),
        err(answer - charge, 'Left out the share of office costs.', 'It is due although no money has passed.'),
      ],
    };
  },
  check(q) {
    const [start, dep, charge, got] = n4(q);
    return start - got + charge + dep;
  },
});

const errorsBoth = figureTemplate({
  id: 'A53.branch-balance-before-correction',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const office = rng.step(1_80_000, 3_60_000, 500);
    const [goods, cash, rent] = [rng.step(9000, 32_000, 500), rng.step(8000, 30_000, 500), rng.step(5000, 18_000, 500)];
    const [a, b] = [rng.int(2, 7), rng.int(2, 9)];
    if (a === b) return null;
    const [right, wrong] = [a * 10_000 + b * 1000, b * 10_000 + a * 1000];
    const slip = wrong - right;
    const answer = office - goods - cash - rent + slip;
    if (new Set([goods, cash, rent]).size < 3 || answer < 60_000) return null;
    return {
      text: `On 31 March 2027 the Branch Account in the head office’s books has a debit balance of ${rupees(office)}. This is right but for two items: goods of ${rupees(goods)} sent to the branch and a cheque of ${rupees(cash)} sent by the branch are both in transit. In the branch’s books two entries are wrong or missing: goods received from the head office for ${rupees(right)} were entered as ${rupees(wrong)}, and rent of ${rupees(rent)} paid by the head office for the branch was not entered. What credit balance did the Head Office Account show before any correction?`,
      hints: ['Find the true balance from the head office’s side. Then put the faults of the branch back in.'],
      working: [
        { title: 'True balance', text: `${rupees(office)} − ${rupees(goods)} − ${rupees(cash)} = ${rupees(office - goods - cash)}` },
        { title: 'Rent missing', text: `− ${rupees(rent)}` },
        { title: 'Goods entered wrongly', text: `${slip > 0 ? '+' : '−'} ${rupees(Math.abs(slip))}` },
        { title: 'Balance shown', text: rupees(answer) },
      ],
      explanation: 'The Head Office Account is credited with goods received and with payments made for the branch. An entry that is too large makes the balance too high, and a missing one makes it too low.',
      answer,
      errors: [
        err(answer - 2 * slip, 'Corrected the goods in the wrong direction.', `The entry was too ${slip > 0 ? 'large, so the balance shown was too high' : 'small, so the balance shown was too low'}.`, true),
        err(answer + 2 * rent, 'Added the rent.', 'It was missing on the credit side, so the balance shown was too low.'),
        err(answer - slip, 'Left out the wrong entry for goods.', 'It changed the balance that the branch showed.'),
        err(answer + cash, 'Left out the cheque in transit.', 'The branch had already debited the Head Office Account with it.'),
        err(office - rent + slip, 'Left out both items in transit.', 'They stand in one set of books only.'),
      ],
    };
  },
  check(q) {
    const [office, goods, cash, right, wrong, rent] = n4(q);
    return office - goods - cash - (rent + right - wrong);
  },
});

// ---------------------------------------------------------------- c4: between branches

const monthly = figureTemplate({
  id: 'A53.one-monthly-entry-for-a-branch',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [p, q, r] = pickTowns(rng, 3) as [string, string, string];
    const [a, b, c, d, e] = [rng.step(30_000, 70_000, 500), rng.step(8000, 34_000, 500), rng.step(4000, 14_000, 500), rng.step(5000, 20_000, 500), rng.step(4000, 14_000, 500)];
    const answer = a + c - b - d;
    if (answer < 15_000 || new Set([a, b, c, d, e]).size < 5) return null;
    return {
      text: `The head office of ${pickOffice(rng)} makes one entry at the end of each month for all dealings between its branches. In March 2027 ${p} received goods of ${rupees(a)} from ${q}. ${p} sent goods of ${rupees(b)} to ${r}. ${p} received a cheque of ${rupees(c)} from ${r}. ${q} collected ${rupees(d)} from a customer of ${p}. ${q} sent goods of ${rupees(e)} to ${r}. With what amount is the ${p} branch debited in this entry?`,
      hints: [`Debit ${p} with what it received, and credit it with what it gave or gave up.`],
      working: [
        { title: 'Received', text: `${rupees(a)} + ${rupees(c)} = ${rupees(a + c)}` },
        { title: 'Given or given up', text: `${rupees(b)} + ${rupees(d)} = ${rupees(b + d)}` },
        { title: 'Net debit', text: `${rupees(a + c)} − ${rupees(b + d)} = ${rupees(answer)}` },
      ],
      explanation: `${q} now has the money of the customer, so it owes it to the head office, and ${p} is credited. The dealing between ${q} and ${r} has nothing to do with ${p}.`,
      answer,
      errors: [
        err(answer + 2 * d, 'Debited the money collected from the customer.', `It is with ${q}. ${p} has given up its claim.`, true),
        err(answer + d, 'Left out the money collected from the customer.', `A debt of ${p}’s customer has been paid to another branch.`),
        err(answer - 2 * c, 'Credited the cheque.', `${p} received it.`),
        err(answer - e, `Credited ${p} with the goods that ${q} sent to ${r}.`, `${p} had no part in this dealing.`),
        err(answer - c, 'Left out the cheque.', 'All dealings are taken together, and not only goods.'),
        err(a + c, 'Debited what was received and credited nothing.', 'One net entry is made for the month.'),
      ],
    };
  },
  check(q) {
    const [a, b, c, d] = n4(q);
    return a - b + c - d;
  },
});

const diverted = figureTemplate({
  id: 'A53.freight-lost-on-goods-sent-to-the-wrong-branch',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [p, q] = pickTowns(rng, 2) as [string, string];
    const goods = rng.step(40_000, 1_20_000, 5000);
    const [first, second, direct] = [rng.step(1500, 5000, 100), rng.step(1200, 4500, 100), rng.step(1400, 6500, 100)];
    const answer = first + second - direct;
    if (answer < 500 || new Set([first, second, direct]).size < 3) return null;
    return {
      text: `The head office of ${pickOffice(rng)} sent goods of ${rupees(goods)} to its ${p} branch by mistake. ${p} paid freight of ${rupees(first)} on them. On instructions from the head office, ${p} sent the goods on to the ${q} branch and paid freight of ${rupees(second)}. Freight straight from the head office to ${q} would have been ${rupees(direct)}. How much freight does the head office charge to its own Profit and Loss Account?`,
      conventions: ['The mistake was that of the head office. No branch is to suffer from it.'],
      hints: [`What should ${q} bear, and what should ${p} bear?`],
      working: [
        { title: 'Freight paid', text: `${rupees(first)} + ${rupees(second)} = ${rupees(first + second)}` },
        { title: `Borne by ${q}`, text: rupees(direct) },
        { title: 'Lost by the mistake', text: `${rupees(first + second)} − ${rupees(direct)} = ${rupees(answer)}` },
      ],
      explanation: `${p} is credited with the goods and all the freight it paid. ${q} is debited with the goods and the freight of the direct road. The rest is the price of the mistake.`,
      answer,
      errors: [
        err(first + second, 'Charged all the freight as a loss.', `${q} would have had to pay freight in any case.`, true),
        err(second, `Charged only the freight from ${p} to ${q}.`, 'What counts is the extra over the direct road.'),
        err(first, `Charged only the freight to ${p}.`, 'What counts is the extra over the direct road.'),
        err(direct, `Charged what ${q} has to bear.`, 'This part would have been paid without the mistake.'),
        err(Math.abs(second - direct), 'Left out the freight of the first journey.', `${p} paid it for goods it did not want.`),
      ],
    };
  },
  check(q) {
    const [, first, second, direct] = n4(q);
    return first - direct + second;
  },
});

// ---------------------------------------------------------------- c5: incorporation

const fromAssets = figureTemplate({
  id: 'A53.branch-profit-from-its-net-assets',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [furniture, stock, debtors, bank] = [rng.step(24_000, 70_000, 1000), rng.step(28_000, 90_000, 500), rng.step(30_000, 90_000, 500), rng.step(8000, 40_000, 500)];
    const [creditors, rent] = [rng.step(12_000, 50_000, 500), rng.step(1500, 7000, 500)];
    const cash = rng.step(6000, 24_000, 500);
    const net = furniture + stock + debtors + bank - creditors - rent;
    const answer = rng.step(18_000, 70_000, 500);
    const office = net + cash - answer;
    if (net < 60_000 || office < 40_000) return null;
    const balance = office - cash;
    return {
      text: `Before its trial balance is incorporated, the Account of the ${pickTown(rng)} branch in the head office’s books of ${pickOffice(rng)} has a debit balance of ${rupees(office)}. A remittance of ${rupees(cash)} sent by the branch on 30 March 2027 is in transit and has to be adjusted by the head office. The assets and liabilities of the branch on 31 March 2027 are given below. What is the net profit of the branch for the year?`,
      tables: [money([['Furniture, less depreciation', furniture], ['Closing stock', stock], ['Debtors', debtors], ['Bank', bank], ['Creditors', creditors], ['Rent unpaid', rent]])],
      hints: ['After the profit has been entered, the Branch Account must equal the net assets of the branch.'],
      working: [
        { title: 'Net assets', text: `${rupees(furniture + stock + debtors + bank)} − ${rupees(creditors + rent)} = ${rupees(net)}` },
        { title: 'Branch Account after transit', text: `${rupees(office)} − ${rupees(cash)} = ${rupees(balance)}` },
        { title: 'Net profit', text: `${rupees(net)} − ${rupees(balance)} = ${rupees(answer)}` },
      ],
      explanation: 'This is the short method turned round. The profit is what lifts the Branch Account to the net assets that are at the branch.',
      answer,
      errors: [
        err(net - office, 'Left the cash in transit in the Branch Account.', 'The branch no longer has this money.', true),
        err(answer + rent, 'Left out the unpaid rent.', 'It is a liability of the branch and an expense of the year.'),
        err(answer - 2 * cash, 'Added the cash in transit to the balance.', 'The remittance lowers what the branch has to answer for.'),
        err(answer + creditors + rent, 'Took the assets without the liabilities.', 'Net assets are what is left after the creditors.'),
        err(answer - furniture, 'Left out the furniture.', 'It is an asset of the branch like the others.'),
      ],
    };
  },
  check(q) {
    const [office, cash] = n4(q);
    return ['Furniture, less depreciation', 'Closing stock', 'Debtors', 'Bank'].reduce((s, l) => s + val(q, l), 0) - val(q, 'Creditors') - val(q, 'Rent unpaid') + cash - office;
  },
});

const DR = { stock: 'Stock on 1 April 2026', bought: 'Purchases', goods: 'Goods received from head office', wages: 'Wages', pay: 'Salaries', rent: 'Rent' } as const;
const CR = { sales: 'Sales', discount: 'Discount received' } as const;
const netProfit = figureTemplate({
  id: 'A53.net-profit-of-an-independent-branch',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [stock, bought, goods, wages, pay, rent] = [rng.step(24_000, 60_000, 500), rng.step(60_000, 1_40_000, 1000), rng.step(80_000, 1_80_000, 1000), rng.step(10_000, 24_000, 500), rng.step(24_000, 50_000, 500), rng.step(10_000, 20_000, 500)];
    const [close, dep, charge, due, discount] = [rng.step(24_000, 60_000, 500), rng.step(4000, 14_000, 500), rng.step(5000, 18_000, 500), rng.step(1000, 4000, 500), rng.step(500, 3000, 100)];
    const answer = rng.step(22_000, 70_000, 500);
    const sales = answer + stock + bought + goods + wages + pay + rent + dep + charge + due - close - discount;
    if (new Set([dep, charge, due]).size < 3) return null;
    return {
      text: `The ${pickTown(rng)} branch of ${pickOffice(rng)} keeps its own books. The revenue items of its trial balance of 31 March 2027 are given below. The closing stock is ${rupees(close)}, and rent of ${rupees(due)} is unpaid. The head office keeps the accounts of the branch’s fixed assets. It has advised the branch of depreciation of ${rupees(dep)} and of a charge of ${rupees(charge)} for its services. Neither is in the trial balance. What is the net profit of the branch?`,
      tables: [{ head: ['Account', 'Dr. ₹', 'Cr. ₹'], rows: [...Object.entries(DR).map(([k, l]) => [l, rupees({ stock, bought, goods, wages, pay, rent }[k as keyof typeof DR]).slice(2), '—']), [CR.sales, '—', rupees(sales).slice(2)], [CR.discount, '—', rupees(discount).slice(2)]] }],
      hints: ['Four adjustments come after the trial balance. One of them is credited to the Trading Account.'],
      working: [
        { title: 'Gross profit', text: `${rupees(sales)} + ${rupees(close)} − ${rupees(stock + bought + goods + wages)} = ${rupees(sales + close - stock - bought - goods - wages)}` },
        { title: 'Expenses', text: `Salaries ${rupees(pay)}, rent ${rupees(rent + due)}, depreciation ${rupees(dep)}, service charge ${rupees(charge)}` },
        { title: 'Net profit', text: `Add discount received ${rupees(discount)} and deduct the expenses: ${rupees(answer)}` },
      ],
      explanation: 'The branch bears the depreciation and the charge although it pays nothing for them. Both are credited to the Head Office Account.',
      answer,
      errors: [
        err(answer + dep, 'Left out the depreciation.', 'The asset stands in the other books, but the branch uses it.', true),
        err(answer + charge, 'Left out the charge for services.', 'It is an expense of the branch, credited to the Head Office Account.'),
        err(answer - 2 * discount, 'Charged the discount received.', 'It has a credit balance and is income.'),
        err(answer + due, 'Left out the unpaid rent.', 'It belongs to this year.'),
        err(answer - dep - charge, 'Charged the two items advised by the head office twice.', 'Each is entered once, with a credit to the Head Office Account.'),
        err(answer - discount, 'Left out the discount received.', 'It has a credit balance and is income.'),
      ],
    };
  },
  check(q) {
    const [close, due, dep, charge] = n4(q);
    return val(q, CR.sales, 2) + val(q, CR.discount, 2) + close - Object.values(DR).reduce((s, l) => s + val(q, l), 0) - due - dep - charge;
  },
});

// ---------------------------------------------------------------- c6: combined accounts

const transitReserve = figureTemplate({
  id: 'A53.stock-reserve-with-goods-in-transit',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const t = pickTerms(rng);
    const own = rng.step(40_000, 1_20_000, 1000);
    const [there, road] = [drawPrice(rng, 30_000, 80_000, t), drawPrice(rng, 8000, 36_000, t)];
    const answer = loadIn(there + road, t);
    const slip = t.words.startsWith('cost') ? ((there + road) * t.onCost) / 100 : ((there + road) * t.onPrice) / (100 + t.onPrice);
    return {
      text: `${pickOffice(rng)} invoices goods to its ${pickTown(rng)} branch at ${t.words}. On 31 March 2027 the head office held stock of ${rupees(own)} at cost. The branch held stock of ${rupees(there)}, and goods of ${rupees(road)} were on their way to it, both at invoice price. What stock reserve is needed in the combined accounts?`,
      hints: ['Which goods are recorded above cost?'],
      working: [
        { title: 'Goods above cost', text: `${rupees(there)} + ${rupees(road)} = ${rupees(there + road)}` },
        { title: 'Reserve', text: `${rupees(there + road)} × ${t.price - t.cost} ÷ ${t.price} = ${rupees(answer)}` },
      ],
      explanation: 'Goods on the road were charged to the branch above cost, just like the goods on its shelves. The stock of the head office stands at cost and needs no reserve.',
      answer,
      errors: [
        err(loadIn(there, t), 'Left out the goods in transit.', 'Their load has not been earned either.', true),
        err(slip, t.words.startsWith('cost') ? `Took ${t.onCost}% of the invoice price.` : `Took the load as ${t.onPrice}% of cost.`, t.words.startsWith('cost') ? 'The percentage is on cost.' : 'The percentage is on the invoice price.'),
        err(loadIn(own + there + road, t), 'Took a load out of the head office’s stock as well.', 'That stock is at cost.'),
        err(loadIn(there - road, t), 'Deducted the goods in transit.', 'They belong to the business and are added to the branch stock.'),
        err(costIn(there + road, t), 'Gave the cost of the goods.', 'The reserve is what stands above cost.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => ((amounts(q)[1] as number) + (amounts(q)[2] as number)) * share(q),
});

const combinedStock = figureTemplate({
  id: 'A53.stock-in-the-combined-balance-sheet',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const t = pickTerms(rng);
    const [own, local] = [rng.step(40_000, 1_20_000, 1000), rng.step(12_000, 40_000, 1000)];
    const [there, road] = [drawPrice(rng, 40_000, 90_000, t), drawPrice(rng, 10_000, 36_000, t)];
    const answer = own + local + costIn(there + road, t);
    return {
      text: `${pickOffice(rng)} invoices goods to its ${pickTown(rng)} branch at ${t.words}. The branch also buys from local suppliers. The stocks of 31 March 2027 are given below. At what amount do they stand in the combined Balance Sheet, with goods in transit?`,
      tables: [money([['Stock at the head office, at cost', own], ['Branch stock from the head office, at invoice price', there], ['Branch stock from local suppliers, at cost', local], ['Goods in transit to the branch, at invoice price', road]])],
      hints: ['Bring to cost only what stands above cost.'],
      working: [
        { title: 'Goods at invoice price', text: `${rupees(there + road)} less load ${rupees(loadIn(there + road, t))} = ${rupees(costIn(there + road, t))}` },
        { title: 'Goods at cost', text: `${rupees(own)} + ${rupees(local)} = ${rupees(own + local)}` },
        { title: 'Total', text: rupees(answer) },
      ],
      explanation: 'The combined Balance Sheet is that of one business. All its goods stand at what they cost that business, wherever they are.',
      answer,
      errors: [
        err(answer + loadIn(road, t), 'Left the load in the goods in transit.', 'They were charged above cost too.', true),
        err(own + costIn(there + local + road, t), 'Took a load out of the local goods.', 'The branch bought these from outsiders at their cost.'),
        err(own + local + there + road, 'Added everything as recorded.', 'The load is a profit that no customer has paid yet.'),
        err(answer - costIn(road, t), 'Left out the goods in transit.', 'They belong to the business on the last day.'),
        err(answer - loadIn(there + road, t), 'Deducted the reserve twice.', 'One deduction brings the goods to cost.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => val(q, 'Stock at the head office, at cost') + val(q, 'Branch stock from local suppliers, at cost') + (val(q, 'Branch stock from the head office, at invoice price') + val(q, 'Goods in transit to the branch, at invoice price')) * (1 - share(q)),
});

const C = {
  office: 'Net profit in the head office’s column, before stock reserves', branch: 'Net profit in the branch’s column', open: 'Branch stock on 1 April 2026, at invoice price', close: 'Branch stock on 31 March 2027, at invoice price', road: 'Goods in transit to the branch on 31 March 2027, at invoice price',
} as const;
const combinedProfit = figureTemplate({
  id: 'A53.combined-net-profit',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const t = pickTerms(rng);
    const [office, branch, charge] = [rng.step(60_000, 1_60_000, 500), rng.step(30_000, 90_000, 500), rng.step(4000, 16_000, 500)];
    const [open, close, road] = [drawPrice(rng, 30_000, 70_000, t), drawPrice(rng, 30_000, 70_000, t), drawPrice(rng, 8000, 30_000, t)];
    const [r0, r1] = [loadIn(open, t), loadIn(close + road, t)];
    const answer = office + branch - charge + r0 - r1;
    if (open === close || Math.abs(r0 - r1) < 500) return null;
    return {
      text: `${pickOffice(rng)} invoices goods to its independent branch at ${t.words}. The head office has charged the branch ${rupees(charge)} for its services and taken this to its own income. The branch has not recorded the charge. What is the net profit of the whole business for the year ended 31 March 2027?`,
      tables: [money([[C.office, office], [C.branch, branch], [C.open, open], [C.close, close], [C.road, road]])],
      hints: ['Correct the branch’s column first. Then deal with the load at both ends of the year.'],
      working: [
        { title: 'Branch, after the charge', text: `${rupees(branch)} − ${rupees(charge)} = ${rupees(branch - charge)}` },
        { title: 'Reserves', text: `Opening ${rupees(r0)}, closing on ${rupees(close + road)}: ${rupees(r1)}` },
        { title: 'Whole business', text: `${rupees(office)} + ${rupees(branch - charge)} + ${rupees(r0)} − ${rupees(r1)} = ${rupees(answer)}` },
      ],
      explanation: 'The charge is income in one column and must be an expense in the other. The opening reserve is released, as those goods have been sold, and a new one is made for goods unsold or on the road.',
      answer,
      errors: [
        err(answer + charge, 'Left the charge out of the branch’s column.', 'The business would show an income that nobody has paid.', true),
        err(answer + loadIn(road, t), 'Left the goods in transit out of the closing reserve.', 'They were charged above cost as well.'),
        err(answer - r0, 'Left out the opening reserve.', 'The goods of last year have been sold, and their load is earned.'),
        err(answer - 2 * r0 + 2 * r1, 'Turned the two reserves round.', 'The opening reserve is credited, and the closing one is charged.'),
        err(answer - charge, 'Deducted the charge from both columns.', 'It is rightly income in the head office’s column.'),
      ],
    };
  },
  check: (q) => val(q, C.office) + val(q, C.branch) - (amounts(q)[0] as number) + (val(q, C.open) - val(q, C.close) - val(q, C.road)) * share(q),
});

// ---------------------------------------------------------------- c7 and c8: branches abroad

/** Sums in dollars stay below a lakh, so that their commas read the same in every country. */
const dollars = (rows: readonly (readonly [string, number])[]) => ({ head: ['In the branch’s books', 'US$'], rows: rows.map(([l, x]) => [l, x.toLocaleString('en-IN')]) });
const at = (x: number): string => `₹ ${toDecimals(x, 2)}`;
/** Rates of one year for a dollar: purchase of old assets, purchase of opening and closing stock, average and closing. */
function pickRates(rng: Parameters<Template['generate']>[0]) {
  const up = rng.bool(0.6) ? 1 : -1;
  const open = rng.step(82, 88, 0.5);
  const first = open;
  const avg = open + up * rng.step(1, 2.5, 0.5);
  const last = avg + up * rng.step(0.5, 1.5, 0.5);
  const close = last + up * rng.step(0.5, 1.5, 0.5);
  return { old: rng.step(68, 76, 1), first, avg, last, close };
}

const G = { stock: 'Stock on 1 April 2026', goods: 'Goods from head office', sales: 'Sales', close: 'Stock on 31 March 2027' } as const;
const grossAbroad = figureTemplate({
  id: 'A53.gross-profit-of-a-branch-abroad',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = pickRates(rng);
    const [stock, goods, close] = [rng.step(6000, 16_000, 1000), rng.step(40_000, 60_000, 2000), rng.step(6000, 18_000, 1000)];
    const sales = 1000 * Math.round(((stock + goods - close) * (1.25 + 0.3 * rng.next())) / 1000);
    const sent = 1000 * Math.round((goods * (k.avg + rng.pick([-1, -0.5, 0.5, 1]))) / 1000);
    const answer = sales * k.avg + close * k.last - stock * k.first - sent;
    if (!whole(answer) || stock === close || sales > 99_000) return null;
    return {
      text: `The Dubai branch of ${pickOffice(rng)} only sells goods that the head office sends. It is an **integral** foreign operation and keeps its books in US dollars. Goods Sent to Branch stands at ${rupees(sent)} in the head office’s books for the year. A dollar was worth ${at(k.first)} when the opening stock was bought, ${at(k.last)} when the closing stock was bought, ${at(k.avg)} on the average of the year and ${at(k.close)} on 31 March 2027. What is the gross profit of the branch in rupees for the year ended on that day?`,
      tables: [dollars([[G.stock, stock], [G.goods, goods], [G.sales, sales], [G.close, close]])],
      conventions: ['Stock is carried at cost. Sales were spread evenly over the year.'],
      hints: ['Each stock takes the rate of its own purchase. One item needs no rate at all.'],
      working: [
        { title: 'Sales', text: `${count(sales)} × ${at(k.avg)} = ${rupees(sales * k.avg)}` },
        { title: 'Closing stock', text: `${count(close)} × ${at(k.last)} = ${rupees(close * k.last)}` },
        { title: 'Opening stock', text: `${count(stock)} × ${at(k.first)} = ${rupees(stock * k.first)}` },
        { title: 'Gross profit', text: `${rupees(sales * k.avg + close * k.last)} − ${rupees(stock * k.first)} − ${rupees(sent)} = ${rupees(answer)}` },
      ],
      explanation: 'The branch is an arm of the head office, so its stock is treated like stock that the head office itself had bought. Goods sent are already in rupees in the head office’s ledger.',
      answer,
      errors: [
        err(sales * k.avg + close * k.close - stock * k.first - sent, 'Took the closing stock at the closing rate.', 'Stock at cost is not money. In an integral branch it keeps the rate of its purchase.', true),
        err(sales * k.avg + close * k.last - stock * k.first - goods * k.avg, 'Took the goods sent at the average rate.', 'The head office’s own ledger has their amount in rupees.'),
        err((sales + close - stock - goods) * k.avg, 'Took everything at the average rate.', 'Only the sales arose evenly through the year.'),
        err((sales + close - stock - goods) * k.close, 'Took everything at the closing rate.', 'In an integral branch that rate is for money, debtors and creditors.'),
        err(sales * k.close + close * k.last - stock * k.first - sent, 'Took the sales at the closing rate.', 'They arose through the year.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check(q) {
    const [sent, first, last, avg] = decimals(q) as [number, number, number, number];
    return val(q, G.sales) * avg - (val(q, G.stock) * first + sent - val(q, G.close) * last);
  },
});
const decimals = (q: McqQuestion): number[] => [...q.prompt.text.matchAll(/₹ ([\d,]+(?:\.\d+)?)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
const count = (x: number): string => `US$ ${x.toLocaleString('en-IN')}`;

const E = { furniture: 'Furniture', stock: 'Stock on 1 April 2026', goods: 'Goods from head office', expenses: 'Salaries and rent', debtors: 'Debtors', bank: 'Bank' } as const;
const F = { sales: 'Sales', unpaid: 'Expenses unpaid', office: 'Head Office Account' } as const;
const gain = (x: number): string => (x > 0 ? `A gain of ${rupees(x)}, credited to Profit and Loss` : `A loss of ${rupees(-x)}, charged to Profit and Loss`);
const difference = computedTextTemplate({
  id: 'A53.exchange-difference-of-an-integral-branch',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const k = pickRates(rng);
    const [furniture, stock, rest, goods, expenses, debtors, unpaid] = [rng.step(8000, 20_000, 1000), rng.step(6000, 16_000, 1000), rng.step(6000, 14_000, 1000), rng.step(40_000, 60_000, 2000), rng.step(8000, 16_000, 1000), rng.step(8000, 20_000, 1000), rng.step(1000, 4000, 500)];
    const sales = 1000 * Math.round((goods * (1.3 + 0.3 * rng.next())) / 1000);
    const sent = 1000 * Math.round((goods * (k.avg + rng.pick([-1, -0.5, 0.5, 1]))) / 1000);
    const bank = rng.step(4000, 14_000, 1000);
    const remitted = sales + unpaid + rest - expenses - debtors - bank;
    const office = furniture + stock + rest + goods - remitted;
    const inRupees = furniture * k.old + (stock + rest) * k.first + sent - 1000 * Math.round((remitted * (k.avg + rng.pick([-0.5, 0.5]))) / 1000);
    const debit = furniture * k.old + stock * k.first + sent + expenses * k.avg + (debtors + bank) * k.close;
    const credit = sales * k.avg + unpaid * k.close + inRupees;
    const answer = debit - credit;
    if (office < 15_000 || sales > 99_000 || remitted < 20_000 || !whole(answer) || Math.abs(answer) < 4000) return null;
    const errors = signedErrors(rng, answer, [
      err(answer + inRupees - office * k.close, 'Translated the Head Office Account at the closing rate.', 'It has to cancel with the Branch Account, which stands in rupees.', true),
      err(answer + furniture * (k.close - k.old), 'Took the furniture at the closing rate.', 'In an integral branch, assets at cost keep the rate of their purchase.'),
      err(answer + stock * (k.close - k.first), 'Took the opening stock at the closing rate.', 'It had been bought at the earlier rate.'),
      err(answer + goods * k.avg - sent, 'Took the goods from the head office at the average rate.', 'Goods Sent to Branch stands in rupees in the other ledger.'),
      err(answer + (expenses - sales) * (k.close - k.avg), 'Took income and expenses at the closing rate.', 'They arose through the year.'),
    ], gain, { mistake: 'Read the difference the wrong way round.', why: 'If the credit side is short, the missing amount is a credit, and so a gain.' });
    if (errors === null) return null;
    const row = (l: string, d: number, c: number): string[] => [l, d ? d.toLocaleString('en-IN') : '—', c ? c.toLocaleString('en-IN') : '—'];
    return {
      text: `${pickOffice(rng)} has a branch in Singapore that only sells the head office’s goods. It is an **integral** foreign operation. Its trial balance of 31 March 2027 in US dollars is given below. In the head office’s books, the Branch Account stands at ${rupees(inRupees)} and Goods Sent to Branch at ${rupees(sent)}. A dollar was worth ${at(k.old)} when the furniture was bought, ${at(k.first)} when the opening stock was bought, ${at(k.avg)} on the average of the year and ${at(k.close)} on 31 March 2027. What is the exchange difference for the year, before depreciation is dealt with?`,
      tables: [{ head: ['Account', 'Dr. US$', 'Cr. US$'], rows: [row(E.furniture, furniture, 0), row(E.stock, stock, 0), row(E.goods, goods, 0), row(E.expenses, expenses, 0), row(E.debtors, debtors, 0), row(E.bank, bank, 0), row(F.sales, 0, sales), row(F.unpaid, 0, unpaid), row(F.office, 0, office)] }],
      conventions: ['Nothing is in transit. Sales and expenses arose evenly through the year.'],
      hints: ['Bring each side to rupees. The exchange difference makes the two totals agree.'],
      working: [
        { title: 'Debit side', text: `${rupees(furniture * k.old)} + ${rupees(stock * k.first)} + ${rupees(sent)} + ${rupees(expenses * k.avg)} + ${rupees((debtors + bank) * k.close)} = ${rupees(debit)}` },
        { title: 'Credit side', text: `${rupees(sales * k.avg)} + ${rupees(unpaid * k.close)} + ${rupees(inRupees)} = ${rupees(credit)}` },
        { title: 'Difference', text: `The ${answer > 0 ? 'credit' : 'debit'} side is short by ${rupees(Math.abs(answer))}` },
      ],
      explanation: 'The furniture and the stock keep their purchase rates, and the two accounts with the head office take the rupees of its own ledger. What is missing on the credit side is a gain, and what is missing on the debit side is a loss.',
      correct: gain(answer),
      errors,
    };
  },
  check(q) {
    const [office, sent, old, first, avg, close] = decimals(q) as [number, number, number, number, number, number];
    const d = val(q, E.furniture) * old + val(q, E.stock) * first + sent + val(q, E.expenses) * avg + (val(q, E.debtors) + val(q, E.bank)) * close;
    return gain(d - val(q, F.sales, 2) * avg - val(q, F.unpaid, 2) * close - office);
  },
});

const side = (x: number): string => (x > 0 ? `Credit balance of ${rupees(x)}` : `Debit balance of ${rupees(-x)}`);
const N = { assets: 'Total assets', outside: 'Creditors and loans', office: 'Head Office Account, before the profit', profit: 'Net profit of the year' } as const;
const reserveAbroad = computedTextTemplate({
  id: 'A53.translation-reserve-of-a-branch-in-its-first-year',
  conceptId: 'c8',
  difficulty: 'complex',
  build(rng) {
    const k = pickRates(rng);
    const [office, profit, outside] = [rng.step(36_000, 60_000, 2000), rng.step(8000, 18_000, 1000), rng.step(8000, 20_000, 2000)];
    const assets = office + profit + outside;
    const inRupees = 1000 * Math.round((office * (k.first + rng.pick([0, 0.5]) * Math.sign(k.avg - k.first))) / 1000);
    const answer = (office + profit) * k.close - inRupees - profit * k.avg;
    if (!whole(answer) || Math.abs(answer) < 5000) return null;
    const errors = signedErrors(rng, answer, [
      err(answer - profit * (k.close - k.avg), 'Took the profit at the closing rate.', 'Income and expenses take the rates of the days on which they arose, or an average.', true),
      err(answer + outside * (k.close - k.avg), 'Took the outside liabilities at the average rate.', 'All liabilities of such a branch take the closing rate.'),
      err((office + profit) * k.avg - inRupees - profit * k.avg, 'Took the net assets at the average rate.', 'Assets and liabilities take the closing rate.'),
      err(answer + outside * (k.close - k.avg) - profit * (k.close - k.avg), 'Took both the profit and the liabilities at a wrong rate.', 'Profit takes the average rate, and liabilities the closing rate.'),
      err(profit * (k.close - k.avg), 'Translated the Head Office Account at the closing rate.', 'It has to cancel with the Branch Account, which stands in rupees.'),
    ], side, { mistake: 'Put the reserve on the wrong side.', why: 'If net assets are worth more than capital and profit, the reserve is a credit.' });
    if (errors === null) return null;
    return {
      text: `On 1 April 2026 ${pickOffice(rng)} opened a branch in Toronto that buys, borrows and sells locally, and works with great independence. It is a **non-integral** foreign operation. Its position on 31 March 2027 in US dollars, in which it keeps its books, is given below. Before the profit, the Branch Account in the head office’s books stands at ${rupees(inRupees)}. A dollar was worth ${at(k.avg)} on the average of the year and ${at(k.close)} on 31 March 2027. What foreign currency translation reserve arises?`,
      tables: [dollars([[N.assets, assets], [N.outside, outside], [N.office, office], [N.profit, profit]])],
      conventions: ['Nothing is in transit.'],
      hints: ['Compare the net assets at the closing rate with what the head office’s books explain.'],
      working: [
        { title: 'Net assets', text: `(${count(assets)} − ${count(outside)}) × ${at(k.close)} = ${rupees((office + profit) * k.close)}` },
        { title: 'Explained by', text: `Branch Account ${rupees(inRupees)} and profit ${count(profit)} × ${at(k.avg)} = ${rupees(profit * k.avg)}` },
        { title: 'Reserve', text: `${rupees((office + profit) * k.close)} − ${rupees(inRupees + profit * k.avg)}: ${side(answer).toLowerCase()}` },
      ],
      explanation: 'The reserve holds what a change in the rate has done to the investment in the branch. It is no part of the profit of the year, and stays in the reserve until the branch is disposed of.',
      correct: side(answer),
      errors,
    };
  },
  check(q) {
    const [office, avg, close] = decimals(q) as [number, number, number];
    return side((val(q, N.assets) - val(q, N.outside)) * close - val(q, N.profit) * avg - office);
  },
});

export const figureTemplates: Template[] = [
  branchBalance, depreciation, officeCosts, cashTransit, agreed, errorsBoth, monthly, diverted, fromAssets, netProfit, transitReserve, combinedStock, combinedProfit, grossAbroad, difference, reserveAbroad,
].map(twoMarks);
